import React, { useState, useRef, useEffect } from 'react';
import { RotateCw, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import type { TangramConfig, TangramPieza, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';

interface TangramGameProps {
  config: TangramConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

interface PlacedPiece {
  id: string;
  x: number;
  y: number;
  rot: number;
  placed: boolean;
}

type TangramMessageState =
  | { kind: 'intro' }
  | { kind: 'snapped'; forma: TangramPieza['forma'] }
  | { kind: 'rotateNeeded' }
  | { kind: 'completed' }
  | { kind: 'progress'; placedCount: number; total: number };

function getPiecePoints(forma: TangramPieza['forma'], escala = 1): string {
  const s = 32 * escala;
  switch (forma) {
    case 'cuadrado':
      return `${-s},${-s} ${s},${-s} ${s},${s} ${-s},${s}`;
    case 'triangulo_grande':
      return `0,${-s * 1.15} ${s * 1.15},${s * 0.8} ${-s * 1.15},${s * 0.8}`;
    case 'triangulo_mediano':
      return `0,${-s} ${s},${s * 0.75} ${-s},${s * 0.75}`;
    case 'triangulo_pequeno':
      return `0,${-s * 0.85} ${s * 0.85},${s * 0.65} ${-s * 0.85},${s * 0.65}`;
    case 'romboide':
      return `${-s * 1.1},${-s * 0.65} ${s * 0.6},${-s * 0.65} ${s * 1.1},${s * 0.65} ${-s * 0.6},${s * 0.65}`;
  }
}

function rotationMatches(forma: TangramPieza['forma'], currentRot: number, targetRot: number): boolean {
  const norm = (deg: number) => ((deg % 360) + 360) % 360;
  const a = norm(currentRot);
  const b = norm(targetRot);
  if (forma === 'cuadrado') return a % 90 === b % 90;
  if (forma === 'romboide') return a % 180 === b % 180;
  return a === b;
}

export const TangramGame: React.FC<TangramGameProps> = ({ config, titulo, onComplete }) => {
  const { pick } = useTranslation();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [piecesState, setPiecesState] = useState<Record<string, PlacedPiece>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [messageState, setMessageState] = useState<TangramMessageState>({ kind: 'intro' });
  const [completed, setCompleted] = useState(false);

  const getFormaLabel = (forma: TangramPieza['forma']): string => {
    switch (forma) {
      case 'cuadrado':
        return pick({ es: 'cuadrado', eu: 'karratu', ca: 'quadrat', gl: 'cadrado' });
      case 'triangulo_grande':
        return pick({ es: 'triángulo grande', eu: 'triangelu handi', ca: 'triangle gran', gl: 'triángulo grande' });
      case 'triangulo_mediano':
        return pick({ es: 'triángulo mediano', eu: 'triangelu ertain', ca: 'triangle mitjà', gl: 'triángulo mediano' });
      case 'triangulo_pequeno':
        return pick({ es: 'triángulo pequeño', eu: 'triangelu txiki', ca: 'triangle petit', gl: 'triángulo pequeno' });
      case 'romboide':
        return pick({ es: 'romboide', eu: 'erronboide', ca: 'romboide', gl: 'romboide' });
    }
  };

  const renderMessage = (): string => {
    switch (messageState.kind) {
      case 'intro':
        return config.mostrarGuiasInternas
          ? pick({
              es: 'Arrastra cada pieza o selecciona y pulsa dentro de la silueta con guías.',
              eu: 'Arrastatu pieza bakoitza edo hautatu eta sakatu gidak dituen siluetaren barruan.',
              ca: 'Arrossega cada peça o selecciona-la i prem dins la silueta amb guies.',
              gl: 'Arrastra cada peza ou selecciona e preme dentro da silueta con guías.',
            })
          : pick({
              es: 'Modo contorno sin guías: visualiza dónde encaja cada figura y rótala de 45° en 45°.',
              eu: 'Gidarik gabeko inguru-modua: irudikatu non egokitzen den pieza bakoitza eta biratu 45°-ka.',
              ca: 'Mode contorn sense guies: visualitza on encaixa cada figura i gira-la de 45° en 45°.',
              gl: 'Modo contorno sen guías: visualiza onde encaixa cada figura e rótaa de 45° en 45°.',
            });
      case 'snapped': {
        const fName = getFormaLabel(messageState.forma);
        return pick({
          es: `¡Encaje perfecto de ${fName}!`,
          eu: `${fName} ezin hobeto ahokatu da!`,
          ca: `Encaix perfecte de ${fName}!`,
          gl: `Encaixe perfecto de ${fName}!`,
        });
      }
      case 'rotateNeeded':
        return pick({
          es: 'Estás en el sitio correcto, pero gira la pieza (+45°) hasta que coincida su orientación.',
          eu: 'Leku egokian zaude, baina biratu pieza (+45°) orientazioarekin bat etorri arte.',
          ca: 'Ets al lloc correcte, però gira la peça (+45°) fins que coincideixi l’orientació.',
          gl: 'Estás no sitio correcto, pero xira a peza (+45°) ata que coincida a súa orientación.',
        });
      case 'completed':
        return pick({
          es: `¡Silueta "${config.siluetaNombre}" completada!`,
          eu: `"${config.siluetaNombre}" silueta osatuta!`,
          ca: `Silueta "${config.siluetaNombre}" completada!`,
          gl: `Silueta "${config.siluetaNombre}" completada!`,
        });
      case 'progress':
        return pick({
          es: `Llevas ${messageState.placedCount} de ${messageState.total} piezas encajadas. Arrastra las piezas restantes hacia el contorno.`,
          eu: `${messageState.placedCount}/${messageState.total} pieza ahokatu dituzu. Arrastatu gainerakoak ingurura.`,
          ca: `Portes ${messageState.placedCount} de ${messageState.total} peces encaixades. Arrossega les restants cap al contorn.`,
          gl: `Levas ${messageState.placedCount} de ${messageState.total} pezas encaixadas. Arrastra as pezas restantes cara ao contorno.`,
        });
    }
  };

  const initPieces = () => {
    const map: Record<string, PlacedPiece> = {};
    config.piezas.forEach((p, idx) => {
      map[p.id] = {
        id: p.id,
        x: 50 + (idx % 3) * 100,
        y: 265,
        rot: p.targetRot,
        placed: false,
      };
    });
    setPiecesState(map);
    setSelectedId(config.piezas[0]?.id || null);
    setCompleted(false);
    setMessageState({ kind: 'intro' });
  };

  useEffect(() => {
    initPieces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.siluetaNombre, titulo]);

  const toSvgCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    const svg = svgRef.current;
    if (!svg) return { x: 150, y: 150 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 300;
    const y = ((clientY - rect.top) / rect.height) * 300;
    return {
      x: Math.max(20, Math.min(280, Math.round(x))),
      y: Math.max(20, Math.min(280, Math.round(y))),
    };
  };

  const trySnapPiece = (id: string, x: number, y: number) => {
    const def = config.piezas.find((p) => p.id === id);
    const st = piecesState[id];
    if (!def || !st) return;

    const dist = Math.hypot(x - def.targetX, y - def.targetY);
    const rotOk = rotationMatches(def.forma, st.rot, def.targetRot);

    if (dist <= 28 && rotOk) {
      gameAudio.playSuccess();
      setPiecesState((prev) => ({
        ...prev,
        [id]: { ...prev[id], x: def.targetX, y: def.targetY, rot: def.targetRot, placed: true },
      }));
      setMessageState({ kind: 'snapped', forma: def.forma });
    } else {
      setPiecesState((prev) => ({
        ...prev,
        [id]: { ...prev[id], x, y, placed: false },
      }));
      if (dist <= 28 && !rotOk) {
        setMessageState({ kind: 'rotateNeeded' });
      }
    }
  };

  const rotateSelected = (delta: number) => {
    if (!selectedId || completed) return;
    const current = piecesState[selectedId];
    if (!current || current.placed) return;
    gameAudio.playPop();
    const nextRot = ((current.rot + delta) % 360 + 360) % 360;
    setPiecesState((prev) => ({
      ...prev,
      [selectedId]: { ...prev[selectedId], rot: nextRot },
    }));
  };

  const placedCount = Object.values(piecesState).filter((p) => p.placed).length;

  useEffect(() => {
    if (config.piezas.length > 0 && placedCount === config.piezas.length && !completed) {
      setCompleted(true);
      lanzarConfeti();
      setMessageState({ kind: 'completed' });
      onComplete({
        aciertos: config.piezas.length,
        total: config.piezas.length,
        errores: [],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [placedCount, config.piezas.length]);

  const handleVerifyManual = () => {
    if (placedCount === config.piezas.length) return;
    gameAudio.playPop();
    setMessageState({ kind: 'progress', placedCount, total: config.piezas.length });
  };

  return (
    <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-5 sm:p-6 text-white space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-amber-300">
            {pick({
              es: `Tangram y Geomosaico · ${config.mostrarGuiasInternas ? 'Con guías internas' : 'Solo contorno'}`,
              eu: `Tangrama eta Geomosaikoa · ${config.mostrarGuiasInternas ? 'Barne-gidekin' : 'Ingurua bakarrik'}`,
              ca: `Tangram i Geomosaic · ${config.mostrarGuiasInternas ? 'Amb guies internes' : 'Només contorn'}`,
              gl: `Tangram e Xeomosaico · ${config.mostrarGuiasInternas ? 'Con guías internas' : 'Só contorno'}`,
            })}
          </span>
          <h3 className="text-xl font-black font-['Fredoka'] text-white">
            {titulo} ({config.siluetaNombre})
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-black tabular-nums">
            {pick({ es: 'Encajadas', eu: 'Ahokatuak', ca: 'Encaixades', gl: 'Encaixadas' })}:{' '}
            <span className="text-emerald-300">{placedCount}</span>/{config.piezas.length}
          </span>
          <button
            type="button"
            onClick={initPieces}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Lienzo SVG Interactivo */}
        <div className="lg:col-span-7 flex justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 300 300"
            className="w-full max-w-[380px] aspect-square bg-slate-950 rounded-2xl border-2 border-slate-700 touch-none select-none shadow-inner"
            onPointerMove={(e) => {
              if (!draggingId || completed) return;
              const { x, y } = toSvgCoords(e.clientX, e.clientY);
              setPiecesState((prev) => ({
                ...prev,
                [draggingId]: { ...prev[draggingId], x, y },
              }));
            }}
            onPointerUp={(e) => {
              if (!draggingId) return;
              const { x, y } = toSvgCoords(e.clientX, e.clientY);
              trySnapPiece(draggingId, x, y);
              setDraggingId(null);
            }}
            onClick={(e) => {
              if (draggingId || !selectedId || completed) return;
              if (e.target === svgRef.current || (e.target as SVGElement).dataset.silhouette === 'true') {
                const { x, y } = toSvgCoords(e.clientX, e.clientY);
                trySnapPiece(selectedId, x, y);
              }
            }}
          >
            <defs>
              <pattern id="tangramGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="300" height="300" fill="url(#tangramGrid)" />

            {/* Silueta destino */}
            <g>
              {config.piezas.map((p) => (
                <polygon
                  key={`sil_${p.id}`}
                  data-silhouette="true"
                  points={getPiecePoints(p.forma, p.escala)}
                  transform={`translate(${p.targetX}, ${p.targetY}) rotate(${p.targetRot})`}
                  fill="rgba(255,255,255,0.12)"
                  stroke={config.mostrarGuiasInternas ? 'rgba(250,204,21,0.7)' : 'rgba(255,255,255,0.18)'}
                  strokeWidth={config.mostrarGuiasInternas ? 1.8 : 1}
                  strokeDasharray={config.mostrarGuiasInternas ? '4 3' : undefined}
                />
              ))}
            </g>

            {/* Piezas manipulables */}
            {config.piezas.map((p) => {
              const st = piecesState[p.id];
              if (!st) return null;
              const isSelected = selectedId === p.id;
              return (
                <g
                  key={p.id}
                  transform={`translate(${st.x}, ${st.y}) rotate(${st.rot})`}
                  className={st.placed ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    if (st.placed || completed) return;
                    setSelectedId(p.id);
                    setDraggingId(p.id);
                  }}
                >
                  <polygon
                    points={getPiecePoints(p.forma, p.escala)}
                    fill={p.color}
                    fillOpacity={st.placed ? 0.95 : 0.85}
                    stroke={isSelected ? '#ffffff' : '#0f172a'}
                    strokeWidth={isSelected ? 3 : 1.5}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Panel de rotación y piezas */}
        <div className="lg:col-span-5 space-y-4 bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
          <div className="text-xs font-bold text-slate-300">
            {pick({
              es: '1. Toca una pieza en el tablero (o abajo) y arrástrala al contorno.',
              eu: '1. Ukitu pieza bat taulan (edo behean) eta arrastatu ingurura.',
              ca: '1. Toca una peça al tauler (o a sota) i arrossega-la al contorn.',
              gl: '1. Toca unha peza no taboleiro (ou abaixo) e arrástraa ao contorno.',
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {config.piezas.map((p, idx) => {
              const st = piecesState[p.id];
              const isSel = selectedId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setSelectedId(p.id);
                  }}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-bold flex items-center justify-between cursor-pointer ${
                    st?.placed
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : isSel
                      ? 'bg-indigo-600 border-indigo-300 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: p.color }} />
                    <span>
                      {pick({
                        es: `Pieza ${idx + 1}`,
                        eu: `${idx + 1}. pieza`,
                        ca: `Peça ${idx + 1}`,
                        gl: `Peza ${idx + 1}`,
                      })}
                    </span>
                  </span>
                  <span>{st?.placed ? '✓' : `${st?.rot ?? 0}°`}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!selectedId || piecesState[selectedId]?.placed || completed}
              onClick={() => rotateSelected(-45)}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{pick({ es: 'Girar -45°', eu: 'Biratu -45°', ca: 'Girar -45°', gl: 'Xirar -45°' })}</span>
            </button>
            <button
              type="button"
              disabled={!selectedId || piecesState[selectedId]?.placed || completed}
              onClick={() => rotateSelected(45)}
              className="flex-1 min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <RotateCw className="w-4 h-4" />
              <span>{pick({ es: 'Girar +45°', eu: 'Biratu +45°', ca: 'Girar +45°', gl: 'Xirar +45°' })}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleVerifyManual}
            className="w-full min-h-[44px] rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {pick({
                es: 'Comprobar Silueta',
                eu: 'Egiaztatu silueta',
                ca: 'Comprovar silueta',
                gl: 'Comprobar silueta',
              })}
            </span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>{renderMessage()}</span>
      </div>
    </div>
  );
};
