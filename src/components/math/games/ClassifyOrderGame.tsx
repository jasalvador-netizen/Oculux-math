import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  ArrowLeftRight,
  Sparkles,
  Move,
  Hand,
} from 'lucide-react';
import type { ClasificacionOrdenConfig, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';
import {
  ClassifyVisualToken,
  ContainerHeaderIcon,
  resolveClassifyVisual,
} from './ClassifyVisualToken';

interface ClassifyOrderGameProps {
  config: ClasificacionOrdenConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

type ClassifyFeedbackState =
  | { kind: 'introClassify' }
  | { kind: 'wrongDrop' }
  | { kind: 'introOrder' }
  | { kind: 'perfectClassify'; ok: number; total: number }
  | { kind: 'partialClassify'; ok: number; total: number }
  | { kind: 'perfectOrder'; ok: number; total: number }
  | { kind: 'partialOrder'; ok: number; total: number };

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const ClassifyOrderGame: React.FC<ClassifyOrderGameProps> = ({
  config,
  titulo,
  onComplete,
}) => {
  const { t, pick } = useTranslation();
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string[]>>({});
  const [erroredIds, setErroredIds] = useState<string[]>([]);
  const [shakeElId, setShakeElId] = useState<string | null>(null);
  const [justDroppedBoxId, setJustDroppedBoxId] = useState<string | null>(null);
  const [hoveredBoxId, setHoveredBoxId] = useState<string | null>(null);
  const [dragInfo, setDragInfo] = useState<{ elId: string; x: number; y: number } | null>(null);
  const [checked, setChecked] = useState(false);

  const dragStartRef = useRef<{
    elId: string;
    x: number;
    y: number;
    active: boolean;
  } | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const dropBoxTimerRef = useRef<number | null>(null);

  const hasMultiContainer = (config.elementos || []).some(
    (el) => (el.contenedoresCorrectosIds?.length ?? 0) > 1
  );

  const [orderedList, setOrderedList] = useState<
    { id: string; etiqueta: string; valorNumerico: number }[]
  >([]);
  const [swapFirstIdx, setSwapFirstIdx] = useState<number | null>(null);

  const [feedbackState, setFeedbackState] = useState<ClassifyFeedbackState>({
    kind: config.subtipo === 'clasificar_contenedores' ? 'introClassify' : 'introOrder',
  });

  const renderFeedback = (): string => {
    switch (feedbackState.kind) {
      case 'introClassify':
        return hasMultiContainer
          ? pick({
              es: 'Una ficha puede encajar en más de un contenedor. Arrástrala o tócala y elige cada caja.',
              eu: 'Fitxa bat edukiontzi batean baino gehiagotan sar daiteke. Arrastatu edo ukitu eta aukeratu kutxa bakoitza.',
              ca: 'Una fitxa pot encaixar en més d’un contenidor. Arrossega-la o toca-la i tria cada caixa.',
              gl: 'Unha ficha pode encaixar en máis dun contedor. Arrástraa ou tócaa e elixe cada caixa.',
            })
          : pick({
              es: 'Arrastra cada figura a su contenedor o tócala y elige la caja destino.',
              eu: 'Arrastatu irudi bakoitza bere edukiontzira edo ukitu eta aukeratu kutxa.',
              ca: 'Arrossega cada figura al seu contenidor o toca-la i tria la caixa destí.',
              gl: 'Arrastra cada figura ao seu contedor ou tócaa e elixe a caixa destino.',
            });
      case 'wrongDrop':
        return pick({
          es: 'Ese contenedor no coincide. ¡Prueba en otra caja!',
          eu: 'Edukiontzi hori ez dator bat. Probatu beste kutxa batean!',
          ca: 'Aquest contenidor no coincideix. Prova en una altra caixa!',
          gl: 'Ese contedor non coincide. Proba noutra caixa!',
        });
      case 'introOrder':
        return pick({
          es: 'Ordena los elementos de MENOR (izquierda) a MAYOR (derecha) tocando dos tarjetas para intercambiarlas.',
          eu: 'Ordenatu elementuak TXIKIETIK (ezkerrean) HANDIAGORA (eskuinean) bi txartel ukituz trukatzeko.',
          ca: 'Ordena els elements de MENOR (esquerra) a MAJOR (dreta) tocant dues targetes per intercanviar-les.',
          gl: 'Ordena os elementos de MENOR (esquerda) a MAIOR (dereita) tocando dúas tarxetas para intercambialas.',
        });
      case 'perfectClassify':
        return pick({
          es: `¡Clasificación perfecta a la primera (${feedbackState.ok}/${feedbackState.total})!`,
          eu: `Sailkapen bikaina lehenengoan (${feedbackState.ok}/${feedbackState.total})!`,
          ca: `Classificació perfecta a la primera (${feedbackState.ok}/${feedbackState.total})!`,
          gl: `Clasificación perfecta á primeira (${feedbackState.ok}/${feedbackState.total})!`,
        });
      case 'partialClassify':
        return pick({
          es: `¡Completado! Acertaste ${feedbackState.ok} de ${feedbackState.total} al primer intento.`,
          eu: `Osatuta! ${feedbackState.ok}/${feedbackState.total} asmatu dituzu lehen saiakeran.`,
          ca: `Completat! Has encertat ${feedbackState.ok} de ${feedbackState.total} al primer intent.`,
          gl: `Completado! Acertaches ${feedbackState.ok} de ${feedbackState.total} ao primeiro intento.`,
        });
      case 'perfectOrder':
        return pick({
          es: `¡Recta numérica ordenada a la perfección (${feedbackState.ok}/${feedbackState.total})!`,
          eu: `Zenbaki-zuzena ezin hobeto ordenatuta (${feedbackState.ok}/${feedbackState.total})!`,
          ca: `Recta numèrica ordenada a la perfecció (${feedbackState.ok}/${feedbackState.total})!`,
          gl: `Recta numérica ordenada á perfección (${feedbackState.ok}/${feedbackState.total})!`,
        });
      case 'partialOrder':
        return pick({
          es: `Has colocado ${feedbackState.ok} de ${feedbackState.total} en su posición exacta. Observa los valores en rojo.`,
          eu: `${feedbackState.ok}/${feedbackState.total} jarri dituzu posizio egokian. Begiratu gorriz dauden balioak.`,
          ca: `Has col·locat ${feedbackState.ok} de ${feedbackState.total} a la seva posició exacta. Observa els valors en vermell.`,
          gl: `Colocaches ${feedbackState.ok} de ${feedbackState.total} na súa posición exacta. Observa os valores en vermello.`,
        });
    }
  };

  const initGame = () => {
    setChecked(false);
    setSelectedElementId(null);
    setAssignments({});
    setErroredIds([]);
    setShakeElId(null);
    setJustDroppedBoxId(null);
    setHoveredBoxId(null);
    setDragInfo(null);
    dragStartRef.current = null;
    setSwapFirstIdx(null);
    if (config.subtipo === 'clasificar_contenedores') {
      setFeedbackState({ kind: 'introClassify' });
    } else {
      const shuffled = shuffleArray(config.elementosOrdenar || []);
      setOrderedList(shuffled);
      setFeedbackState({ kind: 'introOrder' });
    }
  };

  useEffect(() => {
    initGame();
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (dropBoxTimerRef.current) window.clearTimeout(dropBoxTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titulo, config]);

  const handleDropIntoContainer = (elId: string, containerId: string) => {
    if (checked) return;
    const elements = config.elementos || [];
    const el = elements.find((item) => item.id === elId);
    if (!el) return;

    const expectedIds =
      el.contenedoresCorrectosIds && el.contenedoresCorrectosIds.length > 0
        ? el.contenedoresCorrectosIds
        : [el.contenedorCorrectoId];

    if (!expectedIds.includes(containerId)) {
      gameAudio.playError();
      setErroredIds((prev) => (prev.includes(elId) ? prev : [...prev, elId]));
      setShakeElId(elId);
      setFeedbackState({ kind: 'wrongDrop' });
      setSelectedElementId(null);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeElId((cur) => (cur === elId ? null : cur));
      }, 480);
      return;
    }

    const existingForEl = assignments[elId] || [];
    if (existingForEl.includes(containerId)) {
      gameAudio.playPop();
      setSelectedElementId(null);
      return;
    }

    const nextAssignments: Record<string, string[]> = {
      ...assignments,
      [elId]: [...existingForEl, containerId],
    };
    setAssignments(nextAssignments);
    setSelectedElementId(null);
    setJustDroppedBoxId(containerId);
    if (dropBoxTimerRef.current) window.clearTimeout(dropBoxTimerRef.current);
    dropBoxTimerRef.current = window.setTimeout(() => {
      setJustDroppedBoxId((cur) => (cur === containerId ? null : cur));
    }, 450);

    const allPlaced = elements.every((item) => {
      const exp =
        item.contenedoresCorrectosIds && item.contenedoresCorrectosIds.length > 0
          ? item.contenedoresCorrectosIds
          : [item.contenedorCorrectoId];
      const cur = nextAssignments[item.id] || [];
      return exp.every((cid) => cur.includes(cid));
    });

    if (allPlaced) {
      gameAudio.playSuccess();
      lanzarConfeti();
      setChecked(true);
      const okCount = elements.filter((item) => !erroredIds.includes(item.id)).length;
      setFeedbackState({
        kind: okCount === elements.length ? 'perfectClassify' : 'partialClassify',
        ok: okCount,
        total: elements.length,
      });
      onComplete({
        aciertos: okCount,
        total: Math.max(1, elements.length),
        errores: okCount < elements.length ? ['estimacion'] : [],
      });
    } else {
      gameAudio.playPop();
      setFeedbackState({ kind: 'introClassify' });
    }
  };

  // Pointer drag lifecycle for smooth touch/tablet/PDI & mouse drag
  useEffect(() => {
    if (config.subtipo !== 'clasificar_contenedores') return;

    const findDropContainerAt = (clientX: number, clientY: number): string | null => {
      const elements = document.elementsFromPoint(clientX, clientY);
      for (const node of elements) {
        const boxId = (node as HTMLElement).dataset?.sandboxBoxId;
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
        setDragInfo({ elId: start.elId, x: e.clientX, y: e.clientY });
        setHoveredBoxId(findDropContainerAt(e.clientX, e.clientY));
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const { elId, active: wasDragging } = start;
      dragStartRef.current = null;
      setDragInfo(null);

      if (wasDragging) {
        const targetId = findDropContainerAt(e.clientX, e.clientY);
        setHoveredBoxId(null);
        if (targetId) {
          handleDropIntoContainer(elId, targetId);
        }
      } else if (!checked) {
        gameAudio.playPop();
        setSelectedElementId((prev) => (prev === elId ? null : elId));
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

  const handleTapSlot = (idx: number) => {
    if (checked) return;
    gameAudio.playPop();
    if (swapFirstIdx === null) {
      setSwapFirstIdx(idx);
    } else if (swapFirstIdx === idx) {
      setSwapFirstIdx(null);
    } else {
      setOrderedList((prev) => {
        const next = [...prev];
        [next[swapFirstIdx], next[idx]] = [next[idx], next[swapFirstIdx]];
        return next;
      });
      setSwapFirstIdx(null);
    }
  };

  const handleCheckOrder = () => {
    const expected = [...(config.elementosOrdenar || [])].sort(
      (a, b) => a.valorNumerico - b.valorNumerico
    );
    let ok = 0;
    orderedList.forEach((item, idx) => {
      if (item.id === expected[idx]?.id) ok++;
    });
    setChecked(true);
    if (ok === expected.length) {
      gameAudio.playSuccess();
      lanzarConfeti();
      setFeedbackState({ kind: 'perfectOrder', ok, total: expected.length });
    } else {
      gameAudio.playError();
      setFeedbackState({ kind: 'partialOrder', ok, total: expected.length });
    }
    onComplete({
      aciertos: ok,
      total: Math.max(1, expected.length),
      errores: ok < expected.length ? ['valor_posicional'] : [],
    });
  };

  const remainingItems = (config.elementos || []).filter((el) => {
    const expected =
      el.contenedoresCorrectosIds && el.contenedoresCorrectosIds.length > 0
        ? el.contenedoresCorrectosIds
        : [el.contenedorCorrectoId];
    const placed = assignments[el.id] || [];
    return !expected.every((cid) => placed.includes(cid));
  });

  const activeDragItem = dragInfo
    ? (config.elementos || []).find((el) => el.id === dragInfo.elId)
    : null;

  return (
    <div className="oculux-stage-card p-2.5 sm:p-5 flex-1 min-h-0 h-full flex flex-col justify-between gap-2 sm:gap-4 select-none overflow-hidden">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <span
            className="text-[11px] sm:text-xs font-black uppercase tracking-wider block truncate"
            style={{ color: 'var(--stage-accent)' }}
          >
            {config.subtipo === 'clasificar_contenedores'
              ? pick({
                  es: 'Clasificación Visual por Contenedores',
                  eu: 'Edukiontzietan Sailkapen Bisuala',
                  ca: 'Classificació Visual per Contenidors',
                  gl: 'Clasificación Visual por Contedores',
                })
              : pick({
                  es: 'Ordenación en la Recta Numérica',
                  eu: 'Zenbaki-zuzenean ordenatzea',
                  ca: 'Ordenació a la recta numèrica',
                  gl: 'Ordenación na recta numérica',
                })}
          </span>
          <h3 className="hidden sm:block text-xl font-black truncate" style={{ color: 'var(--stage-text)' }}>
            {titulo}
          </h3>
        </div>
        <button
          type="button"
          onClick={initGame}
          className="oculux-stage-option min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}
          </span>
        </button>
      </div>

      {config.subtipo === 'clasificar_contenedores' ? (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 sm:gap-4">
          {/* Banco superior de fichas manipulativas 100% visuales */}
          <div className="oculux-stage-subcard rounded-2xl p-2.5 sm:p-4 shrink-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className="text-[11px] sm:text-xs font-bold flex items-center gap-1.5"
                style={{ color: 'var(--stage-muted)' }}
              >
                {selectedElementId ? (
                  <>
                    <Hand className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-amber-500">
                      {pick({
                        es: 'Ahora toca el contenedor donde encaja',
                        eu: 'Orain ukitu dagokion edukiontzia',
                        ca: 'Ara toca el contenidor on encaixa',
                        gl: 'Agora toca o contedor onde encaixa',
                      })}
                    </span>
                  </>
                ) : (
                  <>
                    <Move className="w-3.5 h-3.5" style={{ color: 'var(--stage-accent)' }} />
                    <span>
                      {pick({
                        es: 'Arrastra cada ficha a su contenedor',
                        eu: 'Arrastatu fitxa bakoitza bere edukiontzira',
                        ca: 'Arrossega cada fitxa al seu contenidor',
                        gl: 'Arrastra cada ficha ao seu contedor',
                      })}
                    </span>
                  </>
                )}
              </span>
              <span
                className="text-[11px] font-mono font-bold tabular-nums"
                style={{ color: 'var(--stage-muted)' }}
              >
                {(config.elementos?.length ?? 0) - remainingItems.length}/{config.elementos?.length ?? 0}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
              {remainingItems.map((el) => {
                const isSel = selectedElementId === el.id;
                const isShaking = shakeElId === el.id;
                const isBeingDragged = dragInfo?.elId === el.id;
                const resolved = resolveClassifyVisual(el.texto);
                const expectedCount =
                  el.contenedoresCorrectosIds && el.contenedoresCorrectosIds.length > 0
                    ? el.contenedoresCorrectosIds.length
                    : 1;
                const placedCount = assignments[el.id]?.length ?? 0;

                return (
                  <button
                    key={el.id}
                    type="button"
                    aria-label={
                      resolved.isPureVisual
                        ? pick({
                            es: 'Figura visual para clasificar',
                            eu: 'Sailkatzeko irudi bisuala',
                            ca: 'Figura visual per classificar',
                            gl: 'Figura visual para clasificar',
                          })
                        : el.texto
                    }
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !checked) {
                        e.preventDefault();
                        gameAudio.playPop();
                        setSelectedElementId(isSel ? null : el.id);
                      }
                    }}
                    onPointerDown={(e) => {
                      if (checked) return;
                      dragStartRef.current = {
                        elId: el.id,
                        x: e.clientX,
                        y: e.clientY,
                        active: false,
                      };
                    }}
                    className={`oculux-stage-option touch-none min-h-[68px] min-w-[74px] sm:min-h-[82px] sm:min-w-[88px] px-3 py-2 rounded-2xl cursor-grab active:cursor-grabbing flex flex-col items-center justify-center gap-1 ${
                      isShaking
                        ? 'oculux-error-shake !border-rose-500 ring-4 ring-rose-500/30'
                        : isSel
                        ? '!border-amber-400 ring-4 ring-amber-400/35 scale-105'
                        : isBeingDragged
                        ? 'opacity-30 border-dashed'
                        : ''
                    }`}
                  >
                    <ClassifyVisualToken itemTexto={el.texto} size="md" />
                    {hasMultiContainer && expectedCount > 1 && (
                      <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-500 border border-amber-500/40">
                        {placedCount}/{expectedCount}
                      </span>
                    )}
                  </button>
                );
              })}

              {remainingItems.length === 0 && (
                <div className="w-full py-2 flex items-center justify-center gap-2 text-emerald-500 font-black text-xs sm:text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {pick({
                      es: '¡Todas las fichas clasificadas en sus contenedores!',
                      eu: 'Fitxa guztiak beren edukiontzietan sailkatuta!',
                      ca: 'Totes les fitxes classificades als seus contenidors!',
                      gl: 'Todas as fichas clasificadas nos seus contedores!',
                    })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Zona inferior: Contenedores reales con borde discontinuo y miniaturas apiladas */}
          <div
            className={`grid gap-2.5 sm:gap-3.5 flex-1 min-h-0 ${
              (config.contenedores?.length ?? 0) === 2
                ? 'grid-cols-2'
                : (config.contenedores?.length ?? 0) === 4
                ? 'grid-cols-2 lg:grid-cols-4'
                : 'grid-cols-1 sm:grid-cols-3'
            }`}
          >
            {(config.contenedores || []).map((cont) => {
              const itemsHere = (config.elementos || []).filter((el) =>
                (assignments[el.id] || []).includes(cont.id)
              );
              const isHovered = hoveredBoxId === cont.id;
              const isJustDropped = justDroppedBoxId === cont.id;

              return (
                <button
                  key={cont.id}
                  type="button"
                  data-sandbox-box-id={cont.id}
                  onClick={() => {
                    if (dragInfo || checked) return;
                    if (selectedElementId) {
                      handleDropIntoContainer(selectedElementId, cont.id);
                    } else if (!hasMultiContainer && remainingItems.length === 1) {
                      handleDropIntoContainer(remainingItems[0].id, cont.id);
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
                    const elId = e.dataTransfer.getData('text/plain');
                    if (elId) handleDropIntoContainer(elId, cont.id);
                  }}
                  className={`oculux-stage-subcard text-left rounded-2xl p-3 sm:p-4 border-2 border-dashed transition-all duration-150 flex flex-col justify-between min-h-[100px] sm:min-h-[148px] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                    isJustDropped
                      ? 'oculux-success-flash !border-solid !border-emerald-500 bg-emerald-500/12 scale-[1.02]'
                      : isHovered
                      ? '!border-emerald-500 bg-emerald-500/12 scale-[1.03]'
                      : selectedElementId
                      ? '!border-amber-400 hover:scale-[1.01]'
                      : 'hover:!border-sky-400'
                  }`}
                >
                  <div className="flex items-start gap-2.5 w-full pointer-events-none">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                      <ContainerHeaderIcon
                        containerId={cont.id}
                        label={cont.etiqueta}
                        className="w-6 h-6"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-black text-xs sm:text-sm leading-tight" style={{ color: 'var(--stage-text)' }}>
                        {cont.etiqueta}
                      </div>
                      {cont.descripcion && (
                        <div className="hidden sm:block text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--stage-muted)' }}>
                          {cont.descripcion}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pila visual interior de figuras acertadas */}
                  <div
                    className="mt-2.5 pt-2 border-t w-full flex flex-wrap items-center gap-1.5 min-h-[42px] pointer-events-none"
                    style={{ borderColor: 'var(--stage-border-subtle)' }}
                  >
                    {itemsHere.length === 0 ? (
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--stage-muted)' }}>
                        {pick({
                          es: 'Suelta aquí',
                          eu: 'Askatu hemen',
                          ca: 'Deixa anar aquí',
                          gl: 'Solta aquí',
                        })}
                      </span>
                    ) : (
                      itemsHere.map((item) => (
                        <div
                          key={item.id}
                          className="oculux-drop-pop rounded-lg bg-emerald-500/12 border border-emerald-500/45 p-1 flex items-center justify-center"
                        >
                          <ClassifyVisualToken itemTexto={item.texto} size="mini" />
                        </div>
                      ))
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-4">
          {/* Recta numérica interactiva */}
          <div className="oculux-stage-subcard rounded-2xl p-3 sm:p-5 space-y-2.5 sm:space-y-4">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-black tabular-nums gap-2" style={{ color: 'var(--stage-accent)' }}>
              <span>
                ◀ {pick({ es: 'Menor', eu: 'Txikiena', ca: 'Menor', gl: 'Menor' })} (
                {config.etiquetaMin ?? config.rectaMin})
              </span>
              <span className="hidden sm:flex font-semibold items-center gap-1" style={{ color: 'var(--stage-muted)' }}>
                <ArrowLeftRight className="w-3.5 h-3.5" />{' '}
                {pick({
                  es: 'Toca dos fichas para intercambiar su posición',
                  eu: 'Ukitu bi fitxa posizioa trukatzeko',
                  ca: 'Toca dues fitxes per intercanviar la posició',
                  gl: 'Toca dúas fichas para intercambiar a súa posición',
                })}
              </span>
              <span>
                {pick({ es: 'Mayor', eu: 'Handiena', ca: 'Major', gl: 'Maior' })} (
                {config.etiquetaMax ?? config.rectaMax}) ▶
              </span>
            </div>

            <div className="relative pt-1.5 sm:pt-3 pb-1">
              <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-emerald-400 to-amber-400 rounded-full" />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 mt-2.5 sm:mt-4">
                {orderedList.map((item, idx) => {
                  const expected = [...(config.elementosOrdenar || [])].sort(
                    (a, b) => a.valorNumerico - b.valorNumerico
                  );
                  const isOk = checked && expected[idx]?.id === item.id;
                  const isSelected = swapFirstIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={checked}
                      onClick={() => handleTapSlot(idx)}
                      className={`oculux-stage-option min-h-[50px] sm:min-h-[68px] p-2 sm:p-3 rounded-xl sm:rounded-2xl font-black text-sm sm:text-base font-mono tabular-nums flex flex-col items-center justify-center cursor-pointer ${
                        checked
                          ? isOk
                            ? 'oculux-success-flash !bg-emerald-500/20 !border-emerald-500 !text-emerald-600'
                            : 'oculux-error-shake !bg-rose-500/20 !border-rose-500 !text-rose-500'
                          : isSelected
                          ? '!bg-amber-400 !border-amber-600 !text-slate-950 scale-105'
                          : ''
                      }`}
                    >
                      <span className="text-[10px] font-bold opacity-70 mb-0.5">
                        #{idx + 1}
                      </span>
                      <span>{item.etiqueta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={checked}
            onClick={handleCheckOrder}
            className="w-full min-h-[44px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-400 border border-emerald-700 border-b-4 active:translate-y-0.5 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0 transition-transform"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('games.classify.checkOrder')}</span>
          </button>
        </div>
      )}

      <div className="oculux-stage-subcard flex items-center gap-2 text-[11px] sm:text-xs font-semibold rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 shrink-0">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
        <span className="line-clamp-2">{renderFeedback()}</span>
      </div>

      {/* Fantasma flotante al arrastrar con ratón/dedo/stylus */}
      {dragInfo && activeDragItem && (
        <div
          className="oculux-stage-card fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 border-2 border-sky-400 p-2.5 scale-105"
          style={{ left: dragInfo.x, top: dragInfo.y }}
        >
          <ClassifyVisualToken itemTexto={activeDragItem.texto} size="md" />
        </div>
      )}
    </div>
  );
};
