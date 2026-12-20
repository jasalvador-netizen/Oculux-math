import React, { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  Undo2,
  Eye,
  EyeOff,
  Flag,
  ArrowLeft,
  ArrowRight,
  Check,
  MoveHorizontal,
  Scissors,
  Rows2,
} from 'lucide-react';
import { formatNumberLocale, getMathGlossary, useTranslation } from '../../i18n';
import { gameAudio } from '../../utils/gameAudioAndEffects';
import { CustomWorkbenchPromptBar } from './CustomWorkbenchPromptBar';

interface NumberLineJump {
  id: number;
  delta: number;
  from: number;
  to: number;
}

interface NumberLineWorkbenchProps {
  resetKey?: string | number;
  iconOnlyActions?: boolean;
  initialMode?: 'saltos' | 'fracciones';
  guidedPrompt?: string;
  guidedTarget?: number | string;
  guidedUnit?: string;
  guidedHint?: string;
}

const BACKWARD_STEPS = [-100, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1];
const FORWARD_STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 100];
const QUICK_DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];

export const NumberLineWorkbench: React.FC<NumberLineWorkbenchProps> = ({
  resetKey,
  iconOnlyActions = false,
  initialMode = 'saltos',
  guidedPrompt,
  guidedTarget,
  guidedUnit,
  guidedHint,
}) => {
  const { locale, pick } = useTranslation();
  const glossary = getMathGlossary(locale);

  const [mode, setMode] = useState<'saltos' | 'fracciones'>(initialMode);

  // Estado Modo Saltos (Enteros) - Recta A y Recta B (comparador)
  const [startNum, setStartNum] = useState<number>(0);
  const [jumps, setJumps] = useState<NumberLineJump[]>([]);
  const [nextJumpId, setNextJumpId] = useState<number>(1);

  const [compareSaltos, setCompareSaltos] = useState<boolean>(false);
  const [activeJumpTrack, setActiveJumpTrack] = useState<'A' | 'B'>('A');
  const [startNumB, setStartNumB] = useState<number>(0);
  const [jumpsB, setJumpsB] = useState<NumberLineJump[]>([]);
  const [nextJumpIdB, setNextJumpIdB] = useState<number>(1);

  const [goalEnabled, setGoalEnabled] = useState<boolean>(false);
  const [goalNum, setGoalNum] = useState<number>(10);
  const [showNumbers, setShowNumbers] = useState<boolean>(false);

  // Estado Modo Fracciones (Dividir en trozos y comparar)
  const [maxUnits, setMaxUnits] = useState<1 | 2 | 3>(1);
  const [denA, setDenA] = useState<number>(4);
  const [numA, setNumA] = useState<number>(1);
  const [compareEnabled, setCompareEnabled] = useState<boolean>(true);
  const [denB, setDenB] = useState<number>(2);
  const [numB, setNumB] = useState<number>(1);
  const [showFracTicks, setShowFracTicks] = useState<boolean>(true);

  useEffect(() => {
    setMode(initialMode);
    setStartNum(0);
    setJumps([]);
    setNextJumpId(1);
    setCompareSaltos(false);
    setActiveJumpTrack('A');
    setStartNumB(0);
    setJumpsB([]);
    setNextJumpIdB(1);
    setGoalEnabled(false);
    setGoalNum(10);
    setShowNumbers(false);
    setMaxUnits(1);
    setDenA(4);
    setNumA(1);
    setCompareEnabled(true);
    setDenB(2);
    setNumB(1);
    setShowFracTicks(true);
  }, [resetKey, initialMode]);

  const currentPos = jumps.length > 0 ? jumps[jumps.length - 1].to : startNum;
  const currentPosB = jumpsB.length > 0 ? jumpsB[jumpsB.length - 1].to : startNumB;

  const handleStartChange = (nextStart: number) => {
    const clamped = Math.max(-999, Math.min(9999, Math.round(nextStart || 0)));
    setStartNum(clamped);
    // Recalcular secuencia de saltos desde el nuevo inicio
    let cursor = clamped;
    setJumps((prev) =>
      prev.map((j) => {
        const from = cursor;
        const to = cursor + j.delta;
        cursor = to;
        return { ...j, from, to };
      })
    );
  };

  const handleStartBChange = (nextStart: number) => {
    const clamped = Math.max(-999, Math.min(9999, Math.round(nextStart || 0)));
    setStartNumB(clamped);
    let cursor = clamped;
    setJumpsB((prev) =>
      prev.map((j) => {
        const from = cursor;
        const to = cursor + j.delta;
        cursor = to;
        return { ...j, from, to };
      })
    );
  };

  const handleAddJump = (delta: number) => {
    if (compareSaltos && activeJumpTrack === 'B') {
      if (jumpsB.length >= 20) return;
      gameAudio.playPop();
      const from = currentPosB;
      const to = from + delta;
      setJumpsB((prev) => [...prev, { id: nextJumpIdB, delta, from, to }]);
      setNextJumpIdB((n) => n + 1);
      return;
    }
    if (jumps.length >= 20) return;
    gameAudio.playPop();
    const from = currentPos;
    const to = from + delta;
    setJumps((prev) => [...prev, { id: nextJumpId, delta, from, to }]);
    setNextJumpId((n) => n + 1);
  };

  const handleUndo = () => {
    if (compareSaltos) {
      if (activeJumpTrack === 'B') {
        if (jumpsB.length > 0) {
          gameAudio.playPop();
          setJumpsB((prev) => prev.slice(0, -1));
          return;
        }
        if (jumps.length > 0) {
          gameAudio.playPop();
          setJumps((prev) => prev.slice(0, -1));
          return;
        }
      } else {
        if (jumps.length > 0) {
          gameAudio.playPop();
          setJumps((prev) => prev.slice(0, -1));
          return;
        }
        if (jumpsB.length > 0) {
          gameAudio.playPop();
          setJumpsB((prev) => prev.slice(0, -1));
          return;
        }
      }
      return;
    }
    if (jumps.length === 0) return;
    gameAudio.playPop();
    setJumps((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    gameAudio.playPop();
    if (mode === 'fracciones') {
      setNumA(0);
      setNumB(0);
    } else {
      setJumps([]);
      setJumpsB([]);
      setShowNumbers(false);
    }
  };

  const handleUnitsChange = (nextUnits: 1 | 2 | 3) => {
    gameAudio.playPop();
    setMaxUnits(nextUnits);
    setNumA((prev) => Math.min(prev, nextUnits * denA));
    setNumB((prev) => Math.min(prev, nextUnits * denB));
  };

  const handleDenAChange = (nextDen: number) => {
    const clamped = Math.max(1, Math.min(12, nextDen));
    gameAudio.playPop();
    setDenA(clamped);
    setNumA((prev) => Math.min(prev, maxUnits * clamped));
  };

  const handleDenBChange = (nextDen: number) => {
    const clamped = Math.max(1, Math.min(12, nextDen));
    gameAudio.playPop();
    setDenB(clamped);
    setNumB((prev) => Math.min(prev, maxUnits * clamped));
  };

  // Cálculo del rango visual (siempre menor a la izquierda, mayor a la derecha)
  const { minVal, maxVal } = useMemo(() => {
    const vals: number[] = [startNum, currentPos];
    jumps.forEach((j) => {
      vals.push(j.from, j.to);
    });
    if (compareSaltos) {
      vals.push(startNumB, currentPosB);
      jumpsB.forEach((j) => {
        vals.push(j.from, j.to);
      });
    }
    if (goalEnabled) {
      vals.push(goalNum);
    }
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    if (rawMin === rawMax) {
      return { minVal: Math.max(0, rawMin - 2), maxVal: rawMax + 10 };
    }
    const span = rawMax - rawMin;
    const pad = span <= 15 ? 2 : Math.max(2, Math.ceil(span * 0.08));
    return {
      minVal: rawMin >= 0 ? Math.max(0, rawMin - Math.min(2, pad)) : rawMin - pad,
      maxVal: rawMax + pad,
    };
  }, [startNum, currentPos, jumps, compareSaltos, startNumB, currentPosB, jumpsB, goalEnabled, goalNum]);

  const span = Math.max(1, maxVal - minVal);
  const toX = (val: number) => 44 + ((val - minVal) / span) * 472;

  const showUnitTicks = span <= 32;
  const tickValues = useMemo(() => {
    if (showUnitTicks) {
      return Array.from({ length: span + 1 }, (_, i) => minVal + i);
    }
    const step = span <= 80 ? 5 : span <= 200 ? 10 : span <= 600 ? 50 : 100;
    const first = Math.ceil(minVal / step) * step;
    const list: number[] = [];
    for (let v = first; v <= maxVal; v += step) {
      list.push(v);
    }
    return list;
  }, [showUnitTicks, span, minVal, maxVal]);

  const computeUniquePoints = (trackStart: number, trackJumps: NumberLineJump[]) => {
    const pts = new Set<number>([trackStart]);
    trackJumps.forEach((j) => {
      pts.add(j.from);
      pts.add(j.to);
    });
    if (goalEnabled) pts.add(goalNum);
    return Array.from(pts).sort((a, b) => a - b);
  };

  const uniquePoints = useMemo(
    () => computeUniquePoints(startNum, jumps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [startNum, jumps, goalEnabled, goalNum]
  );

  const uniquePointsB = useMemo(
    () => computeUniquePoints(startNumB, jumpsB),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [startNumB, jumpsB, goalEnabled, goalNum]
  );

  const reachedGoal = goalEnabled && jumps.length > 0 && currentPos === goalNum;
  const isCompareActive = mode === 'fracciones' ? compareEnabled : compareSaltos;
  const hasAnyJumps = jumps.length > 0 || (compareSaltos && jumpsB.length > 0);

  // Geometría compartida del modo Fracciones
  const fracLeftX = 40;
  const fracPlotW = 480;
  const fracToX = (num: number, den: number) =>
    fracLeftX + (num / den / maxUnits) * fracPlotW;
  const xFracA = fracToX(numA, denA);
  const xFracB = fracToX(numB, denB);
  const cmpCross = numA * denB - numB * denA;
  const cmpSymbol = cmpCross < 0 ? '<' : cmpCross > 0 ? '>' : '=';
  const areEquivalent = compareEnabled && cmpCross === 0;

  const formatMixedNote = (num: number, den: number) => {
    if (num <= den || den <= 1) return null;
    const whole = Math.floor(num / den);
    const rem = num % den;
    return rem === 0 ? `${whole}` : `${whole} + ${rem}/${den}`;
  };

  const jumpsTabLabel = pick({
    es: 'Saltos',
    eu: 'Jauziak',
    ca: 'Salts',
    gl: 'Saltos',
  });
  const fractionsTabLabel = pick({
    es: 'Fracciones',
    eu: 'Zatikiak',
    ca: 'Fraccions',
    gl: 'Fraccións',
  });

  const eyeActive = mode === 'fracciones' ? showFracTicks : showNumbers;
  const toggleLabel = eyeActive
    ? pick({
        es: mode === 'fracciones' ? 'Ocultar fracciones' : 'Ocultar llegadas',
        eu: mode === 'fracciones' ? 'Zatikiak ezkutatu' : 'Helmuga ezkutatu',
        ca: mode === 'fracciones' ? 'Amagar fraccions' : 'Amagar arribades',
        gl: mode === 'fracciones' ? 'Ocultar fraccións' : 'Ocultar chegadas',
      })
    : pick({
        es: 'Ver números',
        eu: 'Zenbakiak ikusi',
        ca: 'Veure nombres',
        gl: 'Ver números',
      });
  const undoLabel = pick({
    es: 'Deshacer salto',
    eu: 'Jauzia desegin',
    ca: 'Desfer salt',
    gl: 'Desfacer salto',
  });
  const resetLabel = pick({
    es: 'Vaciar',
    eu: 'Hustu',
    ca: 'Buidar',
    gl: 'Baleirar',
  });
  const compareLabel = pick({
    es: 'Comparar 2 rectas',
    eu: '2 zuzen alderatu',
    ca: 'Comparar 2 rectes',
    gl: 'Comparar 2 rectas',
  });

  const renderFractionTrack = (opts: {
    trackTag: 'A' | 'B';
    num: number;
    den: number;
    onSetNum: (n: number) => void;
    stripY: number;
    axisY: number;
    badgeY: number;
    tickLabelY: number;
    accentHex: string;
    fillRgba: string;
  }) => {
    const totalSegs = maxUnits * opts.den;
    const segW = fracPlotW / totalSegs;
    const activeX = fracToX(opts.num, opts.den);
    const clampedBadgeX = Math.max(fracLeftX + 18, Math.min(fracLeftX + fracPlotW - 18, activeX));
    const labelStep = totalSegs <= 14 ? 1 : totalSegs <= 24 ? 2 : 3;

    return (
      <g>
        {/* Etiqueta lateral A / B */}
        <text
          x={18}
          y={opts.stripY + 14}
          textAnchor="middle"
          fill={opts.accentHex}
          fontSize={12}
          fontWeight="bold"
          fontFamily="monospace"
        >
          {opts.trackTag}
        </text>

        {/* Etiqueta flotante de la fracción activa */}
        <rect
          x={clampedBadgeX - 18}
          y={opts.badgeY - 12}
          width={36}
          height={15}
          rx={4}
          fill="#0f172a"
          stroke={opts.accentHex}
          strokeWidth={1.2}
        />
        <text
          x={clampedBadgeX}
          y={opts.badgeY - 1}
          textAnchor="middle"
          fill={opts.accentHex}
          fontSize={10}
          fontWeight="bold"
          fontFamily="monospace"
        >
          {opts.num}/{opts.den}
        </text>

        {/* Segmentos clicables (trozos iguales) */}
        {Array.from({ length: totalSegs }).map((_, idx) => {
          const sx = fracLeftX + idx * segW;
          const isFilled = idx < opts.num;
          const isLastFilled = idx === opts.num - 1;
          return (
            <rect
              key={`${opts.trackTag}-seg-${idx}`}
              x={sx}
              y={opts.stripY}
              width={segW}
              height={20}
              fill={isFilled ? opts.fillRgba : '#0f172a'}
              stroke={isFilled ? opts.accentHex : '#334155'}
              strokeWidth={1}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onClick={() => {
                gameAudio.playPop();
                opts.onSetNum(isLastFilled ? idx : idx + 1);
              }}
            />
          );
        })}

        {/* Eje horizontal */}
        <line
          x1={fracLeftX - 8}
          y1={opts.axisY}
          x2={fracLeftX + fracPlotW + 10}
          y2={opts.axisY}
          stroke="#64748b"
          strokeWidth={2}
        />
        <polygon
          points={`${fracLeftX + fracPlotW + 16},${opts.axisY} ${fracLeftX + fracPlotW + 8},${opts.axisY - 4} ${fracLeftX + fracPlotW + 8},${opts.axisY + 4}`}
          fill="#64748b"
        />

        {/* Marcas de corte y clics directos */}
        {Array.from({ length: totalSegs + 1 }).map((_, idx) => {
          const tx = fracLeftX + idx * segW;
          const isWhole = idx % opts.den === 0;
          const isActiveTick = idx === opts.num;
          const nearActive = !isActiveTick && Math.abs(tx - activeX) < 22;
          const showLabel =
            showFracTicks &&
            !isWhole &&
            !nearActive &&
            (idx % labelStep === 0 || isActiveTick);
          return (
            <g
              key={`${opts.trackTag}-tick-${idx}`}
              className="cursor-pointer"
              onClick={() => {
                gameAudio.playPop();
                opts.onSetNum(idx);
              }}
            >
              <line
                x1={tx}
                y1={isWhole ? opts.axisY - 6 : opts.axisY - 4}
                x2={tx}
                y2={isWhole ? opts.axisY + 6 : opts.axisY + 4}
                stroke={isWhole ? '#cbd5e1' : '#64748b'}
                strokeWidth={isWhole ? 1.8 : 1.1}
              />
              {/* Área táctil amplia invisible sobre cada marca */}
              <circle cx={tx} cy={opts.axisY} r={Math.min(11, Math.max(6, segW * 0.4))} fill="transparent" />
              {showLabel && (
                <text
                  x={tx}
                  y={opts.tickLabelY}
                  textAnchor="middle"
                  fill={isActiveTick ? opts.accentHex : '#94a3b8'}
                  fontSize={totalSegs > 12 ? 8 : 9}
                  fontWeight={isActiveTick ? 'bold' : 'normal'}
                  fontFamily="monospace"
                >
                  {idx}/{opts.den}
                </text>
              )}
            </g>
          );
        })}

        {/* Punto indicador activo */}
        <circle
          cx={activeX}
          cy={opts.axisY}
          r={5.5}
          fill={opts.accentHex}
          stroke="#020617"
          strokeWidth={1.6}
        />
      </g>
    );
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5">
      <CustomWorkbenchPromptBar
        tool="NumberLineWorkbench"
        guidedPrompt={guidedPrompt}
        guidedTarget={guidedTarget}
        guidedUnit={guidedUnit}
        guidedHint={guidedHint}
      />
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-indigo-300">
            {glossary.rectaOperaciones.rectaNumerica}
          </span>
          {/* Selector de modo: Saltos vs Fracciones */}
          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setMode('saltos');
              }}
              title={jumpsTabLabel}
              aria-label={jumpsTabLabel}
              className={`${
                iconOnlyActions ? 'p-1.5' : 'px-2.5 py-1 gap-1'
              } rounded-md text-[11px] font-bold inline-flex items-center justify-center cursor-pointer transition-colors ${
                mode === 'saltos'
                  ? 'bg-indigo-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              {!iconOnlyActions && <span>{jumpsTabLabel}</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setMode('fracciones');
              }}
              title={fractionsTabLabel}
              aria-label={fractionsTabLabel}
              className={`${
                iconOnlyActions ? 'p-1.5' : 'px-2.5 py-1 gap-1'
              } rounded-md text-[11px] font-bold inline-flex items-center justify-center cursor-pointer transition-colors ${
                mode === 'fracciones'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              {!iconOnlyActions && <span>{fractionsTabLabel}</span>}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              if (mode === 'fracciones') {
                setCompareEnabled((v) => !v);
              } else {
                setCompareSaltos((v) => !v);
              }
            }}
            title={compareLabel}
            aria-label={compareLabel}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg text-[11px] font-bold border inline-flex items-center justify-center cursor-pointer transition-all ${
              isCompareActive
                ? 'bg-amber-400 border-amber-300 text-slate-950'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Rows2 className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            {!iconOnlyActions && <span>{compareLabel}</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              if (mode === 'fracciones') {
                setShowFracTicks((v) => !v);
              } else {
                setShowNumbers((v) => !v);
              }
            }}
            title={toggleLabel}
            aria-label={toggleLabel}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg text-[11px] font-bold border inline-flex items-center justify-center cursor-pointer transition-all ${
              eyeActive
                ? 'bg-amber-400 border-amber-300 text-slate-950'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {eyeActive ? (
              <EyeOff className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            ) : (
              <Eye className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            )}
            {!iconOnlyActions && <span>{toggleLabel}</span>}
          </button>

          {mode === 'saltos' && hasAnyJumps && (
            <button
              type="button"
              onClick={handleUndo}
              title={undoLabel}
              aria-label={undoLabel}
              className={`${
                iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
              } rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center justify-center cursor-pointer`}
            >
              <Undo2 className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
              {!iconOnlyActions && <span>{undoLabel}</span>}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            title={resetLabel}
            aria-label={resetLabel}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center justify-center cursor-pointer`}
          >
            <RotateCcw className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            {!iconOnlyActions && <span>{resetLabel}</span>}
          </button>
        </div>
      </div>

      {mode === 'saltos' ? (
        <>
          {/* Controles Inicio (Recta A / Recta B) y Meta opcional */}
          <div className={`grid grid-cols-1 ${compareSaltos ? 'lg:grid-cols-2' : 'md:grid-cols-2'} gap-2.5 text-xs`}>
            {/* Salida Recta A */}
            <div
              className={`bg-slate-900 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 border transition-colors ${
                compareSaltos && activeJumpTrack === 'A'
                  ? 'border-cyan-400 ring-1 ring-cyan-400/50'
                  : 'border-cyan-500/35'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {compareSaltos && (
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setActiveJumpTrack('A');
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer transition-colors ${
                      activeJumpTrack === 'A'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-800 text-cyan-300 hover:bg-slate-700'
                    }`}
                  >
                    A {activeJumpTrack === 'A' ? '●' : ''}
                  </button>
                )}
                <span className="text-[11px] font-black text-cyan-300">
                  {compareSaltos
                    ? pick({
                        es: 'Salida A:',
                        eu: 'A irteera:',
                        ca: 'Sortida A:',
                        gl: 'Saída A:',
                      })
                    : pick({
                        es: 'Salida (Inicio):',
                        eu: 'Irteera (Hasiera):',
                        ca: 'Sortida (Inici):',
                        gl: 'Saída (Inicio):',
                      })}
                </span>
              </div>
              <div className="flex items-center gap-1 font-mono font-black">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    handleStartChange(startNum - 10);
                  }}
                  className="px-2 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                >
                  −10
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    handleStartChange(startNum - 1);
                  }}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                >
                  −
                </button>
                <input
                  type="number"
                  value={startNum}
                  onChange={(e) => handleStartChange(Number(e.target.value))}
                  aria-label={pick({
                    es: 'Número de inicio A',
                    eu: 'A hasierako zenbakia',
                    ca: 'Nombre d’inici A',
                    gl: 'Número de inicio A',
                  })}
                  className="w-16 h-7 text-center rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 text-xs font-mono font-black focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    handleStartChange(startNum + 1);
                  }}
                  className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    handleStartChange(startNum + 10);
                  }}
                  className="px-2 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                >
                  +10
                </button>
              </div>
            </div>

            {compareSaltos ? (
              /* Salida Recta B (cuando comparamos 2 rectas de saltos) */
              <div
                className={`bg-slate-900 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 border transition-colors ${
                  activeJumpTrack === 'B'
                    ? 'border-amber-400 ring-1 ring-amber-400/50'
                    : 'border-amber-500/35'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setActiveJumpTrack('B');
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black cursor-pointer transition-colors ${
                      activeJumpTrack === 'B'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                    }`}
                  >
                    B {activeJumpTrack === 'B' ? '●' : ''}
                  </button>
                  <span className="text-[11px] font-black text-amber-300">
                    {pick({
                      es: 'Salida B:',
                      eu: 'B irteera:',
                      ca: 'Sortida B:',
                      gl: 'Saída B:',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-1 font-mono font-black">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      handleStartBChange(startNumB - 10);
                    }}
                    className="px-2 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                  >
                    −10
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      handleStartBChange(startNumB - 1);
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={startNumB}
                    onChange={(e) => handleStartBChange(Number(e.target.value))}
                    aria-label={pick({
                      es: 'Número de inicio B',
                      eu: 'B hasierako zenbakia',
                      ca: 'Nombre d’inici B',
                      gl: 'Número de inicio B',
                    })}
                    className="w-16 h-7 text-center rounded-lg bg-slate-950 border border-slate-700 text-amber-300 text-xs font-mono font-black focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      handleStartBChange(startNumB + 1);
                    }}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      handleStartBChange(startNumB + 10);
                    }}
                    className="px-2 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] cursor-pointer"
                  >
                    +10
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-900 border border-amber-500/35 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setGoalEnabled((v) => !v);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer border transition-all ${
                    goalEnabled
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  <span>
                    {pick({
                      es: 'Marcar meta (Cuánto falta)',
                      eu: 'Helmuga jarri (Zenbat falta)',
                      ca: 'Marcar meta (Quant falta)',
                      gl: 'Marcar meta (Canto falta)',
                    })}
                  </span>
                </button>

                {goalEnabled && (
                  <div className="flex items-center gap-1 font-mono font-black">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setGoalNum((v) => Math.max(-999, v - 1));
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={goalNum}
                      onChange={(e) =>
                        setGoalNum(Math.max(-999, Math.min(9999, Math.round(Number(e.target.value) || 0))))
                      }
                      aria-label={pick({
                        es: 'Número meta',
                        eu: 'Helmuga zenbakia',
                        ca: 'Nombre meta',
                        gl: 'Número meta',
                      })}
                      className="w-16 h-7 text-center rounded-lg bg-slate-950 border border-slate-700 text-amber-300 text-xs font-mono font-black focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setGoalNum((v) => Math.min(9999, v + 1));
                      }}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selector de recta activa + meta opcional en modo comparador */}
          {compareSaltos && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-300">
                  {pick({
                    es: 'Saltar en:',
                    eu: 'Jauzi hemen:',
                    ca: 'Saltar a:',
                    gl: 'Saltar en:',
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setActiveJumpTrack('A');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition-colors ${
                    activeJumpTrack === 'A'
                      ? 'bg-cyan-500 border-cyan-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-cyan-300 hover:bg-slate-800'
                  }`}
                >
                  {pick({ es: 'Recta A', eu: 'A zuzena', ca: 'Recta A', gl: 'Recta A' })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setActiveJumpTrack('B');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition-colors ${
                    activeJumpTrack === 'B'
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-amber-300 hover:bg-slate-800'
                  }`}
                >
                  {pick({ es: 'Recta B', eu: 'B zuzena', ca: 'Recta B', gl: 'Recta B' })}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setGoalEnabled((v) => !v);
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-black inline-flex items-center gap-1 cursor-pointer border transition-all ${
                    goalEnabled
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  <span>{pick({ es: 'Meta', eu: 'Helmuga', ca: 'Meta', gl: 'Meta' })}</span>
                </button>
                {goalEnabled && (
                  <input
                    type="number"
                    value={goalNum}
                    onChange={(e) =>
                      setGoalNum(Math.max(-999, Math.min(9999, Math.round(Number(e.target.value) || 0))))
                    }
                    aria-label={pick({
                      es: 'Número meta',
                      eu: 'Helmuga zenbakia',
                      ca: 'Nombre meta',
                      gl: 'Número meta',
                    })}
                    className="w-16 h-7 text-center rounded-lg bg-slate-950 border border-slate-700 text-amber-300 text-xs font-mono font-black focus:outline-none focus:border-amber-400"
                  />
                )}
              </div>
            </div>
          )}

          {/* Botonera de saltos: Retroceder (←) y Avanzar (→) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="bg-slate-900/90 border border-rose-500/35 rounded-xl p-2 flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[10px] font-black uppercase text-rose-300 inline-flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" />
                {pick({
                  es: 'Restar (Izquierda)',
                  eu: 'Kendu (Ezkerrera)',
                  ca: 'Restar (Esquerra)',
                  gl: 'Restar (Esquerda)',
                })}
              </span>
              <div className="flex flex-wrap gap-1">
                {BACKWARD_STEPS.map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => handleAddJump(step)}
                    className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-mono text-[11px] font-black cursor-pointer active:scale-95"
                  >
                    {step}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/90 border border-emerald-500/35 rounded-xl p-2 flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[10px] font-black uppercase text-emerald-300 inline-flex items-center gap-1">
                {pick({
                  es: 'Sumar / Avanzar (Derecha)',
                  eu: 'Batu / Aurrera (Eskuinera)',
                  ca: 'Sumar / Avançar (Dreta)',
                  gl: 'Sumar / Avanzar (Dereita)',
                })}
                <ArrowRight className="w-3 h-3" />
              </span>
              <div className="flex flex-wrap gap-1">
                {FORWARD_STEPS.map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => handleAddJump(step)}
                    className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 font-mono text-[11px] font-black cursor-pointer active:scale-95"
                  >
                    +{step}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recta Numérica SVG (Saltos - 1 o 2 rectas comparables) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
            {(() => {
              const renderJumpTrack = (opts: {
                tag: 'A' | 'B';
                axisY: number;
                trackStart: number;
                trackJumps: NumberLineJump[];
                trackPos: number;
                trackPoints: number[];
                accentHex: string;
                fwdHex: string;
                maxArcH: number;
              }) => (
                <g>
                  {compareSaltos && (
                    <text
                      x={10}
                      y={opts.axisY + 4}
                      textAnchor="middle"
                      fill={opts.accentHex}
                      fontSize={12}
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {opts.tag}
                    </text>
                  )}

                  {/* Eje principal */}
                  <line
                    x1={22}
                    y1={opts.axisY}
                    x2={538}
                    y2={opts.axisY}
                    stroke={compareSaltos && activeJumpTrack === opts.tag ? opts.accentHex : '#64748b'}
                    strokeOpacity={compareSaltos && activeJumpTrack === opts.tag ? 0.75 : 1}
                    strokeWidth={2.5}
                  />
                  <polygon
                    points={`544,${opts.axisY} 534,${opts.axisY - 5} 534,${opts.axisY + 5}`}
                    fill="#64748b"
                  />
                  <polygon
                    points={`16,${opts.axisY} 26,${opts.axisY - 5} 26,${opts.axisY + 5}`}
                    fill="#64748b"
                  />

                  {/* Marcas de graduación */}
                  {tickValues.map((tv) => {
                    const tx = toX(tv);
                    const isMajor =
                      tv % 10 === 0 || tv === opts.trackStart || (goalEnabled && tv === goalNum);
                    return (
                      <g key={`${opts.tag}-tick-${tv}`}>
                        <line
                          x1={tx}
                          y1={isMajor ? opts.axisY - 6 : opts.axisY - 3}
                          x2={tx}
                          y2={isMajor ? opts.axisY + 6 : opts.axisY + 3}
                          stroke={isMajor ? '#94a3b8' : '#475569'}
                          strokeWidth={isMajor ? 1.5 : 1}
                        />
                        {showUnitTicks &&
                          showNumbers &&
                          tv !== opts.trackStart &&
                          (!goalEnabled || tv !== goalNum) &&
                          tv !== opts.trackPos && (
                            <text
                              x={tx}
                              y={opts.axisY + 17}
                              textAnchor="middle"
                              fill="#64748b"
                              fontSize={8}
                              fontFamily="monospace"
                            >
                              {tv}
                            </text>
                          )}
                      </g>
                    );
                  })}

                  {/* Arcos de cada salto */}
                  {opts.trackJumps.map((st, idx) => {
                    const x1 = toX(st.from);
                    const x2 = toX(st.to);
                    const isBackward = st.delta < 0;
                    const color = isBackward ? '#fb7185' : opts.fwdHex;
                    const midX = (x1 + x2) / 2;
                    const dist = Math.abs(x2 - x1);
                    const arcHeight = Math.min(opts.maxArcH, Math.max(20, dist * 0.36));
                    const startY = opts.axisY - 5;
                    const peakY = startY - arcHeight;
                    const minLabelY = compareSaltos && opts.tag === 'B' ? opts.axisY - opts.maxArcH - 12 : 13;
                    const labelY = Math.max(minLabelY, peakY - 4);

                    const dx = x2 - midX;
                    const dy = startY - peakY;
                    const len = Math.hypot(dx, dy) || 1;
                    const ux = dx / len;
                    const uy = dy / len;
                    const px = -uy;
                    const py = ux;
                    const arrowSize = 6.2;
                    const halfW = arrowSize * 0.56;
                    const bx = x2 - ux * arrowSize;
                    const by = startY - uy * arrowSize;
                    const endX = x2 - ux * (arrowSize * 0.6);
                    const endY = startY - uy * (arrowSize * 0.6);

                    return (
                      <g key={`${opts.tag}-j-${st.id}`}>
                        <path
                          d={`M ${x1} ${startY} Q ${midX} ${peakY} ${endX} ${endY}`}
                          fill="none"
                          stroke={color}
                          strokeWidth={2.4}
                        />
                        <polygon
                          points={`${x2},${startY} ${bx + px * halfW},${by + py * halfW} ${bx - px * halfW},${by - py * halfW}`}
                          fill={color}
                        />
                        <text
                          x={midX}
                          y={idx % 2 === 1 && dist < 34 ? Math.max(minLabelY, labelY - 9) : labelY}
                          textAnchor="middle"
                          fill={color}
                          fontSize={10}
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {st.delta > 0 ? `+${st.delta}` : st.delta}
                        </text>
                      </g>
                    );
                  })}

                  {/* Puntos clave */}
                  {opts.trackPoints.map((val, idx) => {
                    const cx = toX(val);
                    const prevCx = idx > 0 ? toX(opts.trackPoints[idx - 1]) : -Infinity;
                    const isClose = cx - prevCx < 30;
                    const labelY = isClose ? opts.axisY + 38 : opts.axisY + 24;

                    const isStart = val === opts.trackStart;
                    const isGoal = goalEnabled && val === goalNum;
                    const isCurrent = opts.trackJumps.length > 0 && val === opts.trackPos;

                    let dotFill = '#64748b';
                    let textFill = '#cbd5e1';
                    let displayLabel = '?';

                    if (isStart) {
                      dotFill = opts.accentHex;
                      textFill = opts.tag === 'B' ? '#fde68a' : '#7dd3fc';
                      displayLabel = formatNumberLocale(val, locale);
                    }
                    if (isGoal) {
                      dotFill = '#fbbf24';
                      textFill = '#fde68a';
                      displayLabel = formatNumberLocale(val, locale);
                    }
                    if (isCurrent && !isStart && !isGoal) {
                      dotFill = opts.fwdHex;
                      textFill = opts.tag === 'B' ? '#fcd34d' : '#6ee7b7';
                      displayLabel = showNumbers ? formatNumberLocale(val, locale) : '?';
                    } else if (!isStart && !isGoal && !isCurrent) {
                      displayLabel = showNumbers ? formatNumberLocale(val, locale) : '·';
                    }

                    return (
                      <g key={`${opts.tag}-pt-${val}`}>
                        <circle
                          cx={cx}
                          cy={opts.axisY}
                          r={isStart || isGoal || isCurrent ? 5.5 : 3.5}
                          fill={dotFill}
                          stroke="#020617"
                          strokeWidth={1.5}
                        />
                        <text
                          x={cx}
                          y={labelY}
                          textAnchor="middle"
                          fill={textFill}
                          fontSize={isStart || isGoal || isCurrent ? 11.5 : 10}
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {displayLabel}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );

              const xPosA = toX(currentPos);
              const xPosB = toX(currentPosB);
              const equalLanding = compareSaltos && currentPos === currentPosB;

              return (
                <svg
                  viewBox={compareSaltos ? '0 0 560 264' : '0 0 560 156'}
                  className={`w-full ${compareSaltos ? 'h-60 sm:h-64' : 'h-40'} bg-slate-950 rounded-xl border border-slate-800`}
                  role="img"
                  aria-label={glossary.rectaOperaciones.rectaNumerica}
                >
                  {/* Guías verticales de comparación entre Recta A y Recta B */}
                  {compareSaltos && (
                    <>
                      {goalEnabled && (
                        <line
                          x1={toX(goalNum)}
                          y1={24}
                          x2={toX(goalNum)}
                          y2={244}
                          stroke="#fbbf24"
                          strokeOpacity={0.28}
                          strokeWidth={1.4}
                          strokeDasharray="4 4"
                        />
                      )}
                      {equalLanding ? (
                        <line
                          x1={xPosA}
                          y1={86}
                          x2={xPosB}
                          y2={214}
                          stroke="#34d399"
                          strokeWidth={2.2}
                          strokeDasharray="4 2"
                        />
                      ) : (
                        <>
                          <line
                            x1={xPosA}
                            y1={86}
                            x2={xPosA}
                            y2={214}
                            stroke="#38bdf8"
                            strokeOpacity={0.42}
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                          <line
                            x1={xPosB}
                            y1={86}
                            x2={xPosB}
                            y2={214}
                            stroke="#fbbf24"
                            strokeOpacity={0.42}
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                        </>
                      )}
                    </>
                  )}

                  {renderJumpTrack({
                    tag: 'A',
                    axisY: compareSaltos ? 86 : 100,
                    trackStart: startNum,
                    trackJumps: jumps,
                    trackPos: currentPos,
                    trackPoints: uniquePoints,
                    accentHex: '#38bdf8',
                    fwdHex: '#34d399',
                    maxArcH: compareSaltos ? 42 : 58,
                  })}

                  {compareSaltos &&
                    renderJumpTrack({
                      tag: 'B',
                      axisY: 214,
                      trackStart: startNumB,
                      trackJumps: jumpsB,
                      trackPos: currentPosB,
                      trackPoints: uniquePointsB,
                      accentHex: '#fbbf24',
                      fwdHex: '#f59e0b',
                      maxArcH: 42,
                    })}
                </svg>
              );
            })()}
          </div>

          {/* Pie informativo */}
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            {compareSaltos ? (
              <>
                <div className="flex flex-col gap-1 text-slate-300">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-black text-cyan-300">A:</span>
                    <span className="font-mono font-bold text-cyan-200">
                      {jumps.length === 0
                        ? formatNumberLocale(startNum, locale)
                        : `${formatNumberLocale(startNum, locale)} (${jumps.map((j) => (j.delta > 0 ? `+${j.delta}` : `${j.delta}`)).join(', ')})`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-black text-amber-300">B:</span>
                    <span className="font-mono font-bold text-amber-200">
                      {jumpsB.length === 0
                        ? formatNumberLocale(startNumB, locale)
                        : `${formatNumberLocale(startNumB, locale)} (${jumpsB.map((j) => (j.delta > 0 ? `+${j.delta}` : `${j.delta}`)).join(', ')})`}
                    </span>
                  </div>
                </div>

                {(() => {
                  const saltosCmp = currentPos < currentPosB ? '<' : currentPos > currentPosB ? '>' : '=';
                  const diffVal = Math.abs(currentPos - currentPosB);
                  return (
                    <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                      <span className="font-black text-cyan-300">
                        {showNumbers ? formatNumberLocale(currentPos, locale) : 'A (?)'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-black text-sm ${
                          currentPos === currentPosB
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-950 border border-slate-700 text-white'
                        }`}
                      >
                        {saltosCmp}
                      </span>
                      <span className="font-black text-amber-300">
                        {showNumbers ? formatNumberLocale(currentPosB, locale) : 'B (?)'}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-[11px] font-bold">
                        {pick({
                          es: `Dif: ${showNumbers ? formatNumberLocale(diffVal, locale) : '?'}`,
                          eu: `Aldea: ${showNumbers ? formatNumberLocale(diffVal, locale) : '?'}`,
                          ca: `Dif: ${showNumbers ? formatNumberLocale(diffVal, locale) : '?'}`,
                          gl: `Dif: ${showNumbers ? formatNumberLocale(diffVal, locale) : '?'}`,
                        })}
                      </span>
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <span className="font-semibold">
                    {jumps.length === 0
                      ? pick({
                          es: 'Elige un número de salida y da saltos hacia la derecha (+) o izquierda (−).',
                          eu: 'Aukeratu irteera-zenbaki bat eta eman jauziak eskuinera (+) edo ezkerrera (−).',
                          ca: 'Tria un nombre de sortida i fes salts cap a la dreta (+) o l’esquerra (−).',
                          gl: 'Elixe un número de saída e dá saltos cara á dereita (+) ou á esquerda (−).',
                        })
                      : pick({
                          es: 'Saltos dados:',
                          eu: 'Emandako jauziak:',
                          ca: 'Salts fets:',
                          gl: 'Saltos dados:',
                        })}
                  </span>
                  {jumps.length > 0 && (
                    <span className="font-mono font-bold text-cyan-300">
                      {jumps.map((j) => (j.delta > 0 ? `+${j.delta}` : `${j.delta}`)).join(', ')}
                    </span>
                  )}
                </div>

                {reachedGoal ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px]">
                    <Check className="w-3.5 h-3.5" />
                    {pick({
                      es: '¡Llegaste a la meta! Cuenta los saltos',
                      eu: 'Helmugara iritsi zara! Zenbatu jauziak',
                      ca: 'Has arribat a la meta! Compta els salts',
                      gl: 'Chegaches á meta! Conta os saltos',
                    })}
                  </span>
                ) : (
                  <span className="font-mono text-sm font-black text-amber-300 px-2.5 py-0.5 rounded-lg bg-slate-950 border border-amber-400/40">
                    {goalEnabled
                      ? pick({
                          es: '¿Cuánto falta?: ?',
                          eu: 'Zenbat falta da?: ?',
                          ca: 'Quant falta?: ?',
                          gl: 'Canto falta?: ?',
                        })
                      : showNumbers && jumps.length > 0
                      ? pick({
                          es: `Llegada: ${formatNumberLocale(currentPos, locale)}`,
                          eu: `Helmuga: ${formatNumberLocale(currentPos, locale)}`,
                          ca: `Arribada: ${formatNumberLocale(currentPos, locale)}`,
                          gl: `Chegada: ${formatNumberLocale(currentPos, locale)}`,
                        })
                      : pick({
                          es: 'Llegada: ?',
                          eu: 'Helmuga: ?',
                          ca: 'Arribada: ?',
                          gl: 'Chegada: ?',
                        })}
                  </span>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Barra de rango de unidades (0–1, 0–2, 0–3) */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs">
            <span className="text-[11px] font-bold text-slate-300">
              {pick({
                es: 'Toca los trozos de la recta para colorear y comparar:',
                eu: 'Sakatu zuzeneko zatiak margotu eta alderatzeko:',
                ca: 'Toca els trossos de la recta per acolorir i comparar:',
                gl: 'Toca os anacos da recta para colorear e comparar:',
              })}
            </span>
            <div className="inline-flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400">
                {pick({
                  es: 'Unidades:',
                  eu: 'Unitateak:',
                  ca: 'Unitats:',
                  gl: 'Unidades:',
                })}
              </span>
              {([1, 2, 3] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleUnitsChange(u)}
                  className={`px-2 py-0.5 rounded-md font-mono tabular-nums text-[11px] font-black border cursor-pointer ${
                    maxUnits === u
                      ? 'bg-indigo-500 border-indigo-300 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  0–{u}
                </button>
              ))}
            </div>
          </div>

          {/* Controles Recta A y Recta B */}
          <div className={`grid grid-cols-1 ${compareEnabled ? 'lg:grid-cols-2' : ''} gap-2.5 text-xs`}>
            {/* Control Recta A */}
            <div className="bg-slate-900 border border-cyan-500/35 rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-cyan-300">
                  {pick({
                    es: 'Recta A',
                    eu: 'A zuzena',
                    ca: 'Recta A',
                    gl: 'Recta A',
                  })}
                </span>
                <div className="flex items-center gap-1 font-mono tabular-nums">
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setNumA((n) => Math.max(0, n - 1));
                    }}
                    aria-label={`${glossary.rectaOperaciones.numerador} A −`}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer"
                  >
                    −
                  </button>
                  <span className="px-2 h-7 inline-flex items-center justify-center rounded-lg bg-slate-950 border border-slate-700 text-cyan-300 font-black text-xs min-w-[54px]">
                    {numA}/{denA}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      setNumA((n) => Math.min(maxUnits * denA, n + 1));
                    }}
                    aria-label={`${glossary.rectaOperaciones.numerador} A +`}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400 mr-1">
                  {pick({
                    es: 'Dividir unidad en:',
                    eu: 'Zatitu unitatea:',
                    ca: 'Dividir unitat en:',
                    gl: 'Dividir unidade en:',
                  })}
                </span>
                {QUICK_DENOMINATORS.map((d) => (
                  <button
                    key={`denA-${d}`}
                    type="button"
                    onClick={() => handleDenAChange(d)}
                    className={`px-2 py-0.5 rounded-md font-mono tabular-nums text-[11px] font-black border cursor-pointer ${
                      denA === d
                        ? 'bg-cyan-500 border-cyan-300 text-slate-950'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleDenAChange(denA - 1)}
                  aria-label={`${glossary.rectaOperaciones.denominador} A −`}
                  className="px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] font-black cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => handleDenAChange(denA + 1)}
                  aria-label={`${glossary.rectaOperaciones.denominador} A +`}
                  className="px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] font-black cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Control Recta B */}
            {compareEnabled && (
              <div className="bg-slate-900 border border-amber-500/35 rounded-xl p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-amber-300">
                    {pick({
                      es: 'Recta B',
                      eu: 'B zuzena',
                      ca: 'Recta B',
                      gl: 'Recta B',
                    })}
                  </span>
                  <div className="flex items-center gap-1 font-mono tabular-nums">
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setNumB((n) => Math.max(0, n - 1));
                      }}
                      aria-label={`${glossary.rectaOperaciones.numerador} B −`}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-2 h-7 inline-flex items-center justify-center rounded-lg bg-slate-950 border border-slate-700 text-amber-300 font-black text-xs min-w-[54px]">
                      {numB}/{denB}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setNumB((n) => Math.min(maxUnits * denB, n + 1));
                      }}
                      aria-label={`${glossary.rectaOperaciones.numerador} B +`}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400 mr-1">
                    {pick({
                      es: 'Dividir unidad en:',
                      eu: 'Zatitu unitatea:',
                      ca: 'Dividir unitat en:',
                      gl: 'Dividir unidade en:',
                    })}
                  </span>
                  {QUICK_DENOMINATORS.map((d) => (
                    <button
                      key={`denB-${d}`}
                      type="button"
                      onClick={() => handleDenBChange(d)}
                      className={`px-2 py-0.5 rounded-md font-mono tabular-nums text-[11px] font-black border cursor-pointer ${
                        denB === d
                          ? 'bg-amber-400 border-amber-300 text-slate-950'
                          : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleDenBChange(denB - 1)}
                    aria-label={`${glossary.rectaOperaciones.denominador} B −`}
                    className="px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] font-black cursor-pointer"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDenBChange(denB + 1)}
                    aria-label={`${glossary.rectaOperaciones.denominador} B +`}
                    className="px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] font-black cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SVG Fracciones alineadas */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5">
            <svg
              viewBox={compareEnabled ? '0 0 560 198' : '0 0 560 112'}
              className={`w-full ${compareEnabled ? 'h-52' : 'h-32'} bg-slate-950 rounded-xl border border-slate-800`}
              role="img"
              aria-label={glossary.rectaOperaciones.rectaNumerica}
            >
              {/* Guías verticales de números enteros (0, 1, 2, 3) */}
              {Array.from({ length: maxUnits + 1 }).map((_, u) => {
                const ux = fracLeftX + (u / maxUnits) * fracPlotW;
                const bottomY = compareEnabled ? 170 : 86;
                const labelY = compareEnabled ? 186 : 102;
                return (
                  <g key={`whole-${u}`}>
                    <line
                      x1={ux}
                      y1={18}
                      x2={ux}
                      y2={bottomY}
                      stroke="#475569"
                      strokeWidth={1.4}
                      strokeDasharray="4 3"
                    />
                    <text
                      x={ux}
                      y={labelY}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize={12}
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {u}
                    </text>
                  </g>
                );
              })}

              {/* Guías verticales de comparación entre A y B */}
              {compareEnabled && (
                areEquivalent ? (
                  <line
                    x1={xFracA}
                    y1={50}
                    x2={xFracB}
                    y2={134}
                    stroke="#34d399"
                    strokeWidth={2.5}
                    strokeDasharray="4 2"
                  />
                ) : (
                  <>
                    <line
                      x1={xFracA}
                      y1={50}
                      x2={xFracA}
                      y2={134}
                      stroke="#22d3ee"
                      strokeOpacity={0.45}
                      strokeWidth={1.6}
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={xFracB}
                      y1={50}
                      x2={xFracB}
                      y2={134}
                      stroke="#fbbf24"
                      strokeOpacity={0.45}
                      strokeWidth={1.6}
                      strokeDasharray="3 3"
                    />
                  </>
                )
              )}

              {/* Recta A */}
              {renderFractionTrack({
                trackTag: 'A',
                num: numA,
                den: denA,
                onSetNum: setNumA,
                stripY: 26,
                axisY: 50,
                badgeY: 18,
                tickLabelY: 69,
                accentHex: '#22d3ee',
                fillRgba: 'rgba(34, 211, 238, 0.35)',
              })}

              {/* Recta B (cuando se comparan 2 rectas) */}
              {compareEnabled &&
                renderFractionTrack({
                  trackTag: 'B',
                  num: numB,
                  den: denB,
                  onSetNum: setNumB,
                  stripY: 110,
                  axisY: 134,
                  badgeY: 102,
                  tickLabelY: 153,
                  accentHex: '#fbbf24',
                  fillRgba: 'rgba(251, 191, 36, 0.35)',
                })}
            </svg>
          </div>

          {/* Pie comparador de fracciones */}
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-300 font-mono tabular-nums">
              {compareEnabled ? (
                <>
                  <span className="font-black text-cyan-300">{numA}/{denA}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-black text-sm ${
                      areEquivalent
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-950 border border-slate-700 text-white'
                    }`}
                  >
                    {cmpSymbol}
                  </span>
                  <span className="font-black text-amber-300">{numB}/{denB}</span>
                  {areEquivalent && (
                    <span className="text-emerald-300 font-sans font-bold text-[11px]">
                      {pick({
                        es: 'Fracciones equivalentes (mismo punto en la recta)',
                        eu: 'Zatiki baliokideak (zuzeneko puntu bera)',
                        ca: 'Fraccions equivalents (mateix punt a la recta)',
                        gl: 'Fraccións equivalentes (mesmo punto na recta)',
                      })}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="font-black text-cyan-300">{numA}/{denA}</span>
                  {formatMixedNote(numA, denA) && (
                    <span className="text-amber-300 font-bold">
                      = {formatMixedNote(numA, denA)}
                    </span>
                  )}
                </>
              )}
            </div>

            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {compareEnabled
                ? pick({
                    es: `Cada trozo: A = 1/${denA} · B = 1/${denB}`,
                    eu: `Zati bakoitza: A = 1/${denA} · B = 1/${denB}`,
                    ca: `Cada tros: A = 1/${denA} · B = 1/${denB}`,
                    gl: `Cada anaco: A = 1/${denA} · B = 1/${denB}`,
                  })
                : pick({
                    es: `Cada trozo mide 1/${denA}`,
                    eu: `Zati bakoitzak 1/${denA} balio du`,
                    ca: `Cada tros mesura 1/${denA}`,
                    gl: `Cada anaco mide 1/${denA}`,
                  })}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

