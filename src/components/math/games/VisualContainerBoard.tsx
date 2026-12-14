import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Hand, Move, XCircle } from 'lucide-react';
import { gameAudio } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';
import { ClassifyVisualToken, ContainerHeaderIcon } from './ClassifyVisualToken';

export interface ContainerMeta {
  id: string;
  etiqueta: string;
  descripcion: string;
}

export interface PlacedMiniItem {
  id: string;
  itemTexto: string;
  visualKey?: string;
}

interface VisualContainerBoardProps {
  challengeId: string;
  itemTexto: string;
  visualKey?: string;
  isVisualOnly?: boolean;
  containers: ContainerMeta[];
  correctContainerIds: string[];
  multiSelect?: boolean;
  /** Elementos ya acertados en retos anteriores de esta misma misión para apilarlos visualmente */
  placedHistory: Record<string, PlacedMiniItem[]>;
  headerPrompt?: React.ReactNode;
  inlineHint?: React.ReactNode;
  onCorrectDrop: (containerId: string, item: PlacedMiniItem) => void;
  onChallengeCompleted: (firstTry: boolean) => void;
}

export const VisualContainerBoard: React.FC<VisualContainerBoardProps> = ({
  challengeId,
  itemTexto,
  visualKey,
  isVisualOnly = false,
  containers,
  correctContainerIds,
  multiSelect = false,
  placedHistory,
  headerPrompt,
  inlineHint,
  onCorrectDrop,
  onChallengeCompleted,
}) => {
  const { pick } = useTranslation();
  const [selectedForTap, setSelectedForTap] = useState<boolean>(false);
  const [hoveredBoxId, setHoveredBoxId] = useState<string | null>(null);
  const [matchedMultiIds, setMatchedMultiIds] = useState<string[]>([]);
  const [hadError, setHadError] = useState<boolean>(false);
  const [feedbackKind, setFeedbackKind] = useState<'idle' | 'error' | 'success'>('idle');
  const [successBoxId, setSuccessBoxId] = useState<string | null>(null);
  const [resolving, setResolving] = useState<boolean>(false);

  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedForTap(false);
    setHoveredBoxId(null);
    setMatchedMultiIds([]);
    setHadError(false);
    setFeedbackKind('idle');
    setSuccessBoxId(null);
    setResolving(false);
    setDragPos(null);
    dragStartRef.current = null;
    return () => {
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, [challengeId]);

  const attemptDrop = (containerId: string) => {
    if (resolving) return;
    const isExpected = correctContainerIds.includes(containerId);

    if (!isExpected) {
      gameAudio.playError();
      setHadError(true);
      setFeedbackKind('error');
      setSelectedForTap(false);
      if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = window.setTimeout(() => {
        setFeedbackKind('idle');
      }, 460);
      return;
    }

    if (multiSelect) {
      if (matchedMultiIds.includes(containerId)) {
        gameAudio.playPop();
        setSelectedForTap(false);
        return;
      }
      const nextMatched = [...matchedMultiIds, containerId];
      setMatchedMultiIds(nextMatched);
      onCorrectDrop(containerId, {
        id: `${challengeId}_${containerId}`,
        itemTexto,
        visualKey,
      });
      setSuccessBoxId(containerId);
      setSelectedForTap(false);

      const allDone = correctContainerIds.every((cid) => nextMatched.includes(cid));
      if (allDone) {
        gameAudio.playSuccess();
        setFeedbackKind('success');
        setResolving(true);
        advanceTimerRef.current = window.setTimeout(() => {
          onChallengeCompleted(!hadError);
        }, 560);
      } else {
        gameAudio.playPop();
        window.setTimeout(() => setSuccessBoxId(null), 350);
      }
      return;
    }

    gameAudio.playSuccess();
    setFeedbackKind('success');
    setSuccessBoxId(containerId);
    setResolving(true);
    setSelectedForTap(false);
    onCorrectDrop(containerId, {
      id: challengeId,
      itemTexto,
      visualKey,
    });

    advanceTimerRef.current = window.setTimeout(() => {
      onChallengeCompleted(!hadError);
    }, 560);
  };

  useEffect(() => {
    const findDropContainerAt = (clientX: number, clientY: number): string | null => {
      const elements = document.elementsFromPoint(clientX, clientY);
      for (const el of elements) {
        const boxId = (el as HTMLElement).dataset?.dropBoxId;
        if (boxId) return boxId;
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const dist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (!start.active && dist > 8) {
        start.active = true;
      }
      if (start.active) {
        setDragPos({ x: e.clientX, y: e.clientY });
        setHoveredBoxId(findDropContainerAt(e.clientX, e.clientY));
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const wasDragging = start.active;
      dragStartRef.current = null;
      setDragPos(null);

      if (wasDragging) {
        const targetId = findDropContainerAt(e.clientX, e.clientY);
        setHoveredBoxId(null);
        if (targetId) {
          attemptDrop(targetId);
        }
      } else {
        if (!resolving) {
          gameAudio.playPop();
          setSelectedForTap((prev) => !prev);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  });

  return (
    <div
      key={challengeId}
      className="oculux-challenge-enter flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 items-stretch select-none"
    >
      {/* ZONA IZQUIERDA: Planteamiento + Ficha manipulativa grande 100% visual + Pista */}
      <div className="md:col-span-5 oculux-stage-card p-3 sm:p-5 flex flex-col justify-between gap-2 min-h-0 overflow-y-auto">
        {headerPrompt && <div className="shrink-0">{headerPrompt}</div>}

        <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 py-1">
          {!resolving && (
            <div
              className="flex items-center justify-center gap-2.5 text-[11px] font-bold"
              style={{ color: 'var(--stage-muted)' }}
            >
              <span className="inline-flex items-center gap-1">
                <Move className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--stage-accent)' }} />
                <span>
                  {pick({
                    es: 'Arrastra o toca para colocar',
                    eu: 'Arrastatu edo ukitu kokatzeko',
                    ca: 'Arrossega o toca per col·locar',
                    gl: 'Arrastra ou toca para colocar',
                  })}
                </span>
              </span>
              {multiSelect && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className="font-mono tabular-nums font-black"
                    style={{ color: 'var(--stage-accent)' }}
                  >
                    {matchedMultiIds.length}/{correctContainerIds.length}
                  </span>
                </>
              )}
            </div>
          )}

          <div
            role="button"
            tabIndex={0}
            aria-label={
              isVisualOnly
                ? pick({
                    es: 'Figura visual para clasificar',
                    eu: 'Sailkatzeko irudi bisuala',
                    ca: 'Figura visual per classificar',
                    gl: 'Figura visual para clasificar',
                  })
                : itemTexto
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!resolving) {
                  gameAudio.playPop();
                  setSelectedForTap((prev) => !prev);
                }
              }
            }}
            onPointerDown={(e) => {
              if (resolving) return;
              dragStartRef.current = { x: e.clientX, y: e.clientY, active: false };
            }}
            className={`oculux-stage-option touch-none cursor-grab active:cursor-grabbing rounded-2xl px-6 py-3 sm:px-8 sm:py-5 flex items-center justify-center min-w-[116px] min-h-[100px] sm:min-w-[144px] sm:min-h-[132px] ${
              feedbackKind === 'error'
                ? 'oculux-error-shake !border-rose-500 ring-4 ring-rose-500/30'
                : feedbackKind === 'success'
                ? 'oculux-success-flash !border-emerald-500 scale-95 opacity-70'
                : selectedForTap
                ? '!border-amber-400 ring-4 ring-amber-400/35 scale-105'
                : dragPos
                ? 'opacity-30 border-dashed'
                : ''
            }`}
          >
            <ClassifyVisualToken itemTexto={itemTexto} visualKey={visualKey} size="lg" />
          </div>

          {feedbackKind === 'error' && (
            <div className="flex items-center gap-1.5 text-xs font-black text-rose-500">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>
                {pick({
                  es: 'Prueba en otro contenedor',
                  eu: 'Probatu beste edukiontzi batean',
                  ca: 'Prova en un altre contenidor',
                  gl: 'Proba noutro contedor',
                })}
              </span>
            </div>
          )}
          {selectedForTap && feedbackKind === 'idle' && (
            <div
              className="flex items-center gap-1.5 text-xs font-black"
              style={{ color: 'var(--stage-accent)' }}
            >
              <Hand className="w-3.5 h-3.5 shrink-0" />
              <span>
                {pick({
                  es: 'Toca ahora el contenedor destino',
                  eu: 'Ukitu orain edukiontzia',
                  ca: 'Toca ara el contenidor destí',
                  gl: 'Toca agora o contedor destino',
                })}
              </span>
            </div>
          )}
        </div>

        {inlineHint}
      </div>

      {/* ZONA DERECHA: Contenedores visuales reales (cajas con marco discontinuo y pila de miniaturas) */}
      <div className="md:col-span-7 oculux-stage-card p-2.5 sm:p-4 flex flex-col justify-center min-h-0">
        <div
          className={`grid gap-2 sm:gap-3 flex-1 min-h-0 ${
            containers.length === 2
              ? 'grid-cols-2'
              : containers.length === 4
              ? 'grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {containers.map((cont) => {
            const isHovered = hoveredBoxId === cont.id;
            const isJustSucceeded = successBoxId === cont.id;
            const isMultiMatched = matchedMultiIds.includes(cont.id);
            const stackedItems = placedHistory[cont.id] || [];

            return (
              <button
                key={cont.id}
                type="button"
                data-drop-box-id={cont.id}
                onClick={() => {
                  if (!dragPos && !resolving) {
                    attemptDrop(cont.id);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoveredBoxId(cont.id);
                }}
                onDragLeave={() => {
                  setHoveredBoxId((prev) => (prev === cont.id ? null : prev));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setHoveredBoxId(null);
                  attemptDrop(cont.id);
                }}
                className={`oculux-stage-subcard text-left rounded-2xl p-2.5 sm:p-4 border-2 border-dashed transition-all duration-150 flex flex-col justify-between min-h-[84px] sm:min-h-[120px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                  isJustSucceeded || isMultiMatched
                    ? 'oculux-success-flash !border-solid !border-emerald-500 bg-emerald-500/12 scale-[1.02]'
                    : isHovered
                    ? '!border-emerald-500 bg-emerald-500/12 scale-[1.03]'
                    : selectedForTap
                    ? '!border-amber-400 hover:scale-[1.02]'
                    : 'hover:!border-sky-400'
                }`}
              >
                <div className="flex items-start gap-2 w-full pointer-events-none">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                    <ContainerHeaderIcon
                      containerId={cont.id}
                      label={cont.etiqueta}
                      className="w-5 h-5 sm:w-6 sm:h-6"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-black text-xs sm:text-sm leading-tight"
                        style={{ color: 'var(--stage-text)' }}
                      >
                        {cont.etiqueta}
                      </span>
                      {(isJustSucceeded || isMultiMatched) && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    {cont.descripcion && (
                      <span
                        className="hidden sm:block text-[11px] mt-0.5 leading-snug"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        {cont.descripcion}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bandeja interior con apilado visual en miniatura */}
                <div
                  className="mt-2 pt-1.5 border-t w-full flex flex-wrap items-center gap-1.5 min-h-[32px] pointer-events-none"
                  style={{ borderColor: 'var(--stage-border-subtle)' }}
                >
                  {stackedItems.length === 0 ? (
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: 'var(--stage-muted)' }}
                    >
                      {pick({
                        es: 'Suelta aquí',
                        eu: 'Askatu hemen',
                        ca: 'Deixa anar aquí',
                        gl: 'Solta aquí',
                      })}
                    </span>
                  ) : (
                    stackedItems.map((mini) => (
                      <div
                        key={mini.id}
                        className="oculux-drop-pop rounded-lg bg-emerald-500/12 border border-emerald-500/45 p-1 flex items-center justify-center"
                      >
                        <ClassifyVisualToken
                          itemTexto={mini.itemTexto}
                          visualKey={mini.visualKey}
                          size="mini"
                        />
                      </div>
                    ))
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fantasma flotante al arrastrar con ratón/dedo/stylus */}
      {dragPos && (
        <div
          className="oculux-stage-card fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 border-2 border-sky-400 p-3 scale-105"
          style={{ left: dragPos.x, top: dragPos.y }}
        >
          <ClassifyVisualToken itemTexto={itemTexto} visualKey={visualKey} size="md" />
        </div>
      )}
    </div>
  );
};
