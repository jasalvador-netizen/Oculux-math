import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, Minus, Plus, RotateCcw, Sliders } from 'lucide-react';
import type { CapsulaCpaConfig, MaestroNumeroMision } from '../../data/math/types';
import {
  describeClockTime,
  formatCursoLabel,
  formatNumberLocale,
  getFractionReading,
  getMathGlossary,
  useTranslation,
} from '../../i18n';

type NumeracionCfg = Extract<CapsulaCpaConfig, { topic: 'numeracion' }>;
type CalculoCfg = Extract<CapsulaCpaConfig, { topic: 'calculo' }>;
type FraccionesCfg = Extract<CapsulaCpaConfig, { topic: 'fracciones' }>;
type TiempoCfg = Extract<CapsulaCpaConfig, { topic: 'tiempo' }>;
type MedidaCfg = Extract<CapsulaCpaConfig, { topic: 'longitud_masa_capacidad' }>;
type GeometriaCfg = Extract<CapsulaCpaConfig, { topic: 'geometria' }>;

export interface NumeracionFeedbackState {
  submitted: boolean;
  isBlockCorrect: boolean;
  placedTotal: number;
  expectedTotal?: number;
}

// ============================================================================
// 1. NUMERACIÓN: Bloques Base 10 y Valor Posicional
// ============================================================================
const NumeracionBase10Visualizer: React.FC<{
  cfg: NumeracionCfg;
  missionId: string;
  challengeKey?: string | number;
  startEmpty?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onValueChange?: (
    total: number,
    parts: { um: number; c: number; d: number; u: number }
  ) => void;
  feedback?: NumeracionFeedbackState | null;
  requirePrompt?: boolean;
}> = ({
  cfg,
  missionId,
  challengeKey,
  startEmpty = false,
  disabled = false,
  compact = false,
  onValueChange,
  feedback = null,
  requirePrompt = false,
}) => {
  const { locale, pick } = useTranslation();
  const g = getMathGlossary(locale);
  const [um, setUm] = useState(startEmpty ? 0 : cfg.inicial.millares);
  const [c, setC] = useState(startEmpty ? 0 : cfg.inicial.centenas);
  const [d, setD] = useState(startEmpty ? 0 : cfg.inicial.decenas);
  const [u, setU] = useState(startEmpty ? 0 : cfg.inicial.unidades);

  const onValueChangeRef = useRef(onValueChange);
  useEffect(() => {
    onValueChangeRef.current = onValueChange;
  }, [onValueChange]);

  useEffect(() => {
    setUm(startEmpty ? 0 : cfg.inicial.millares);
    setC(startEmpty ? 0 : cfg.inicial.centenas);
    setD(startEmpty ? 0 : cfg.inicial.decenas);
    setU(startEmpty ? 0 : cfg.inicial.unidades);
  }, [
    missionId,
    challengeKey,
    startEmpty,
    cfg.inicial.millares,
    cfg.inicial.centenas,
    cfg.inicial.decenas,
    cfg.inicial.unidades,
  ]);

  const total = um * 1000 + c * 100 + d * 10 + u;

  useEffect(() => {
    onValueChangeRef.current?.(total, { um, c, d, u });
  }, [total, um, c, d, u]);

  const isLocked = disabled || Boolean(feedback?.submitted);

  const parts: string[] = [];
  if (cfg.maxMillares > 0) parts.push(formatNumberLocale(um * 1000, locale));
  if (cfg.maxCentenas > 0) parts.push(formatNumberLocale(c * 100, locale));
  parts.push(formatNumberLocale(d * 10, locale));
  parts.push(formatNumberLocale(u, locale));

  const sliderGridCols =
    cfg.maxMillares > 0
      ? 'grid-cols-2 sm:grid-cols-4'
      : cfg.maxCentenas > 0
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-2';
  const sliderBoxCls = compact
    ? 'bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-bold text-slate-200 block space-y-1'
    : 'bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-bold text-slate-200 block space-y-1.5';

  const stepperBtnCls =
    'w-5 h-5 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-default border border-slate-700 text-slate-200 inline-flex items-center justify-center cursor-pointer transition-colors shrink-0';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <div className={`grid ${sliderGridCols} ${compact ? 'gap-2' : 'gap-3'}`}>
        {cfg.maxMillares > 0 && (
          <div className={sliderBoxCls}>
            <div className="flex items-center justify-between gap-1">
              <span className="truncate">
                {g.valorPosicional.unidadesDeMillar} ({formatNumberLocale(1000, locale)})
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={isLocked || um <= 0}
                  onClick={() => setUm((v) => Math.max(0, v - 1))}
                  aria-label={`${g.valorPosicional.unidadesDeMillar} -1`}
                  className={stepperBtnCls}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono tabular-nums text-violet-300 font-black w-4 text-center">
                  {um}
                </span>
                <button
                  type="button"
                  disabled={isLocked || um >= cfg.maxMillares}
                  onClick={() => setUm((v) => Math.min(cfg.maxMillares, v + 1))}
                  aria-label={`${g.valorPosicional.unidadesDeMillar} +1`}
                  className={stepperBtnCls}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={cfg.maxMillares}
              value={um}
              disabled={isLocked}
              onChange={(e) => setUm(Number(e.target.value))}
              aria-label={g.valorPosicional.unidadesDeMillar}
              className="w-full accent-violet-400 cursor-pointer disabled:cursor-default disabled:opacity-60"
            />
          </div>
        )}

        {cfg.maxCentenas > 0 && (
          <div className={sliderBoxCls}>
            <div className="flex items-center justify-between gap-1">
              <span className="truncate">{g.valorPosicional.centenas} (100)</span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={isLocked || c <= 0}
                  onClick={() => setC((v) => Math.max(0, v - 1))}
                  aria-label={`${g.valorPosicional.centenas} -1`}
                  className={stepperBtnCls}
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="font-mono tabular-nums text-emerald-300 font-black w-4 text-center">
                  {c}
                </span>
                <button
                  type="button"
                  disabled={isLocked || c >= cfg.maxCentenas}
                  onClick={() => setC((v) => Math.min(cfg.maxCentenas, v + 1))}
                  aria-label={`${g.valorPosicional.centenas} +1`}
                  className={stepperBtnCls}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={cfg.maxCentenas}
              value={c}
              disabled={isLocked}
              onChange={(e) => setC(Number(e.target.value))}
              aria-label={g.valorPosicional.centenas}
              className="w-full accent-emerald-400 cursor-pointer disabled:cursor-default disabled:opacity-60"
            />
          </div>
        )}

        <div className={sliderBoxCls}>
          <div className="flex items-center justify-between gap-1">
            <span className="truncate">{g.valorPosicional.decenas} (10)</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isLocked || d <= 0}
                onClick={() => setD((v) => Math.max(0, v - 1))}
                aria-label={`${g.valorPosicional.decenas} -1`}
                className={stepperBtnCls}
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-mono tabular-nums text-cyan-300 font-black w-4 text-center">
                {d}
              </span>
              <button
                type="button"
                disabled={isLocked || d >= cfg.maxDecenas}
                onClick={() => setD((v) => Math.min(cfg.maxDecenas, v + 1))}
                aria-label={`${g.valorPosicional.decenas} +1`}
                className={stepperBtnCls}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={cfg.maxDecenas}
            value={d}
            disabled={isLocked}
            onChange={(e) => setD(Number(e.target.value))}
            aria-label={g.valorPosicional.decenas}
            className="w-full accent-cyan-400 cursor-pointer disabled:cursor-default disabled:opacity-60"
          />
        </div>

        <div className={sliderBoxCls}>
          <div className="flex items-center justify-between gap-1">
            <span className="truncate">{g.valorPosicional.unidades} (1)</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={isLocked || u <= 0}
                onClick={() => setU((v) => Math.max(0, v - 1))}
                aria-label={`${g.valorPosicional.unidades} -1`}
                className={stepperBtnCls}
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-mono tabular-nums text-amber-300 font-black w-4 text-center">
                {u}
              </span>
              <button
                type="button"
                disabled={isLocked || u >= cfg.maxUnidades}
                onClick={() => setU((v) => Math.min(cfg.maxUnidades, v + 1))}
                aria-label={`${g.valorPosicional.unidades} +1`}
                className={stepperBtnCls}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={cfg.maxUnidades}
            value={u}
            disabled={isLocked}
            onChange={(e) => setU(Number(e.target.value))}
            aria-label={g.valorPosicional.unidades}
            className="w-full accent-amber-400 cursor-pointer disabled:cursor-default disabled:opacity-60"
          />
        </div>
      </div>

      {/* Escenario SVG de Bloques Base 10 reales */}
      <div
        className={`bg-slate-950 border border-slate-800 ${
          compact ? 'rounded-xl p-2.5 space-y-2' : 'rounded-2xl p-4 space-y-4'
        }`}
      >
        <svg
          viewBox="0 0 640 160"
          className={`w-full ${
            compact ? 'h-28 sm:h-32' : 'h-44'
          } bg-slate-900/70 rounded-xl border border-slate-800`}
          role="img"
          aria-label={`Base 10: ${formatNumberLocale(total, locale)}`}
        >
          {/* Cubos de Millar (1.000) */}
          {um > 0 && (
            <g transform="translate(18, 18)">
              <text x={0} y={10} fill="#c4b5fd" fontSize={10} fontWeight="bold">
                {g.valorPosicional.unidadesDeMillar.toUpperCase()} ({um})
              </text>
              {Array.from({ length: um }).map((_, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const x = col * 42;
                const y = 20 + row * 42;
                return (
                  <g key={`um-${idx}`} transform={`translate(${x}, ${y})`}>
                    <rect x={0} y={8} width={28} height={28} rx={2} fill="#7c3aed" stroke="#ddd6fe" strokeWidth={1.2} />
                    <polygon points="0,8 8,0 36,0 28,8" fill="#a78bfa" stroke="#ddd6fe" strokeWidth={1.2} />
                    <polygon points="28,8 36,0 36,28 28,36" fill="#5b21b6" stroke="#ddd6fe" strokeWidth={1.2} />
                    <text x={14} y={26} textAnchor="middle" fill="#ffffff" fontSize={8} fontWeight="bold">
                      1000
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Placas de Centena (100) */}
          {cfg.maxCentenas > 0 && (
            <g transform={`translate(${cfg.maxMillares > 0 ? 168 : 20}, 18)`}>
              <text x={0} y={10} fill="#6ee7b7" fontSize={10} fontWeight="bold">
                {g.valorPosicional.centenas.toUpperCase()} ({c})
              </text>
              {c === 0 && (
                <text x={0} y={62} fill="#475569" fontSize={11} fontWeight="bold">
                  {pick({ es: '0 placas', eu: '0 xafla', ca: '0 plaques', gl: '0 placas' })}
                </text>
              )}
              {Array.from({ length: c }).map((_, idx) => {
                const col = idx % 3;
                const row = Math.floor(idx / 3);
                const x = col * 44;
                const y = 18 + row * 44;
                return (
                  <g key={`c-${idx}`} transform={`translate(${x}, ${y})`}>
                    <rect x={0} y={0} width={38} height={38} rx={3} fill="#059669" stroke="#a7f3d0" strokeWidth={1.3} />
                    {[9.5, 19, 28.5].map((p) => (
                      <React.Fragment key={p}>
                        <line x1={2} y1={p} x2={36} y2={p} stroke="#064e3b" strokeWidth={0.8} />
                        <line x1={p} y1={2} x2={p} y2={36} stroke="#064e3b" strokeWidth={0.8} />
                      </React.Fragment>
                    ))}
                  </g>
                );
              })}
            </g>
          )}

          {/* Barras de Decena (10) */}
          <g transform={`translate(${cfg.maxMillares > 0 ? 328 : cfg.maxCentenas > 0 ? 225 : 40}, 18)`}>
            <text x={0} y={10} fill="#67e8f9" fontSize={10} fontWeight="bold">
              {g.valorPosicional.decenas.toUpperCase()} ({d})
            </text>
            {d === 0 && (
              <text x={0} y={62} fill="#475569" fontSize={11} fontWeight="bold">
                {pick({ es: '0 barras', eu: '0 barra', ca: '0 barres', gl: '0 barras' })}
              </text>
            )}
            {Array.from({ length: d }).map((_, idx) => {
              const x = idx * 17;
              return (
                <g key={`d-${idx}`} transform={`translate(${x}, 22)`}>
                  <rect x={0} y={0} width={12} height={110} rx={2} fill="#0891b2" stroke="#cffafe" strokeWidth={1.2} />
                  {Array.from({ length: 9 }).map((__, seg) => (
                    <line
                      key={seg}
                      x1={1}
                      y1={(seg + 1) * 11}
                      x2={11}
                      y2={(seg + 1) * 11}
                      stroke="#164e63"
                      strokeWidth={0.9}
                    />
                  ))}
                </g>
              );
            })}
          </g>

          {/* Cubitos de Unidad (1) */}
          <g transform={`translate(${cfg.maxMillares > 0 ? 500 : cfg.maxCentenas > 0 ? 430 : 320}, 18)`}>
            <text x={0} y={10} fill="#fcd34d" fontSize={10} fontWeight="bold">
              {g.valorPosicional.unidades.toUpperCase()} ({u})
            </text>
            {u === 0 && (
              <text x={0} y={62} fill="#475569" fontSize={11} fontWeight="bold">
                {pick({ es: '0 cubos', eu: '0 kubo', ca: '0 cubs', gl: '0 cubos' })}
              </text>
            )}
            {Array.from({ length: u }).map((_, idx) => {
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const x = col * 28;
              const y = 26 + row * 28;
              return (
                <rect
                  key={`u-${idx}`}
                  x={x}
                  y={y}
                  width={20}
                  height={20}
                  rx={3}
                  fill="#f59e0b"
                  stroke="#fef3c7"
                  strokeWidth={1.3}
                />
              );
            })}
          </g>
        </svg>

        {/* Descomposición aditiva y tabla posicional */}
        <div className={`flex flex-wrap items-center justify-between ${compact ? 'gap-2 pt-0' : 'gap-4 pt-1'}`}>
          <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs">
            {cfg.maxMillares > 0 && (
              <div className={`${compact ? 'px-2.5 py-1 rounded-lg' : 'px-3 py-1.5 rounded-xl'} bg-slate-900 border border-slate-700 text-center`}>
                <span className="block text-[10px] text-violet-300 font-bold">{g.valorPosicional.abreviaturaUM}</span>
                <span className={`${compact ? 'text-sm' : 'text-base'} font-black text-white`}>{um}</span>
              </div>
            )}
            {cfg.maxCentenas > 0 && (
              <div className={`${compact ? 'px-2.5 py-1 rounded-lg' : 'px-3 py-1.5 rounded-xl'} bg-slate-900 border border-slate-700 text-center`}>
                <span className="block text-[10px] text-emerald-300 font-bold">{g.valorPosicional.abreviaturaC}</span>
                <span className={`${compact ? 'text-sm' : 'text-base'} font-black text-white`}>{c}</span>
              </div>
            )}
            <div className={`${compact ? 'px-2.5 py-1 rounded-lg' : 'px-3 py-1.5 rounded-xl'} bg-slate-900 border border-slate-700 text-center`}>
              <span className="block text-[10px] text-cyan-300 font-bold">{g.valorPosicional.abreviaturaD}</span>
              <span className={`${compact ? 'text-sm' : 'text-base'} font-black text-white`}>{d}</span>
            </div>
            <div className={`${compact ? 'px-2.5 py-1 rounded-lg' : 'px-3 py-1.5 rounded-xl'} bg-slate-900 border border-slate-700 text-center`}>
              <span className="block text-[10px] text-amber-300 font-bold">{g.valorPosicional.abreviaturaU}</span>
              <span className={`${compact ? 'text-sm' : 'text-base'} font-black text-white`}>{u}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`font-mono tabular-nums font-black text-white bg-slate-900 border ${
                feedback?.submitted
                  ? feedback.isBlockCorrect
                    ? 'border-emerald-400/70'
                    : 'border-rose-400/70'
                  : 'border-slate-700'
              } ${
                compact ? 'text-xs sm:text-sm px-3 py-1.5 rounded-lg' : 'text-sm sm:text-base px-4 py-2.5 rounded-xl'
              }`}
            >
              {parts.join(' + ')} ={' '}
              <span className={`text-amber-300 ${compact ? 'text-sm sm:text-base' : 'text-lg'}`}>
                {formatNumberLocale(total, locale)}
              </span>
            </div>

            {feedback?.submitted ? (
              feedback.isBlockCorrect ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-[11px] font-black">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {pick({
                      es: 'Bloques correctos',
                      eu: 'Blokeak zuzen',
                      ca: 'Blocs correctes',
                      gl: 'Bloques correctos',
                    })}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/65 text-rose-200 text-[11px] font-black font-mono tabular-nums">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>
                    {pick({
                      es: `Colocaste ${formatNumberLocale(feedback.placedTotal, locale)}${
                        typeof feedback.expectedTotal === 'number'
                          ? ` · Debía ser ${formatNumberLocale(feedback.expectedTotal, locale)}`
                          : ''
                      }`,
                      eu: `${formatNumberLocale(feedback.placedTotal, locale)} jarri duzu${
                        typeof feedback.expectedTotal === 'number'
                          ? ` · ${formatNumberLocale(feedback.expectedTotal, locale)} behar zen`
                          : ''
                      }`,
                      ca: `Has col·locat ${formatNumberLocale(feedback.placedTotal, locale)}${
                        typeof feedback.expectedTotal === 'number'
                          ? ` · Havia de ser ${formatNumberLocale(feedback.expectedTotal, locale)}`
                          : ''
                      }`,
                      gl: `Colocaches ${formatNumberLocale(feedback.placedTotal, locale)}${
                        typeof feedback.expectedTotal === 'number'
                          ? ` · Debía ser ${formatNumberLocale(feedback.expectedTotal, locale)}`
                          : ''
                      }`,
                    })}
                  </span>
                </span>
              )
            ) : (
              requirePrompt && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-amber-200 text-[11px] font-bold">
                  {total === 0
                    ? pick({
                        es: 'Paso 1: coloca el número',
                        eu: '1. pausoa: jarri zenbakia',
                        ca: 'Pas 1: col·loca el nombre',
                        gl: 'Paso 1: coloca o número',
                      })
                    : pick({
                        es: 'Paso 2: elige la opción',
                        eu: '2. pausoa: aukeratu erantzuna',
                        ca: 'Pas 2: tria l’opció',
                        gl: 'Paso 2: elixe a opción',
                      })}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CÁLCULO: Recta Numérica Vacía Interactiva
// ============================================================================
const CalculoRectaVisualizer: React.FC<{
  cfg: CalculoCfg;
  missionId: string;
  compact?: boolean;
}> = ({ cfg, missionId, compact = false }) => {
  const { locale, pick } = useTranslation();
  const [inicio, setInicio] = useState(cfg.inicioInicial);
  const [salto, setSalto] = useState(cfg.saltoInicial);

  useEffect(() => {
    setInicio(cfg.inicioInicial);
    setSalto(cfg.saltoInicial);
  }, [missionId, cfg.inicioInicial, cfg.saltoInicial]);

  const isResta = cfg.operacionTipo === 'resta';
  const fin = isResta ? inicio - salto : inicio + salto;

  // Descomposición pedagógica real de los saltos
  type JumpStep = { label: string; from: number; to: number; color: string; isCompensation?: boolean };
  const steps: JumpStep[] = [];

  if (!isResta) {
    if (cfg.estrategia === 'pasar_por_10') {
      const nextTen = Math.ceil((inicio + 0.001) / 10) * 10;
      const toTen = Math.min(salto, Math.max(0, nextTen - inicio));
      if (toTen > 0 && toTen < salto) {
        steps.push({ label: `+${toTen}`, from: inicio, to: inicio + toTen, color: '#38bdf8' });
        steps.push({ label: `+${salto - toTen}`, from: inicio + toTen, to: fin, color: '#34d399' });
      } else {
        steps.push({ label: `+${salto}`, from: inicio, to: fin, color: '#38bdf8' });
      }
    } else if (cfg.estrategia === 'compensacion' && salto % 10 >= 7) {
      const rounded = Math.ceil(salto / 10) * 10;
      const diff = rounded - salto;
      const mid = inicio + rounded;
      steps.push({ label: `+${rounded}`, from: inicio, to: mid, color: '#38bdf8' });
      steps.push({ label: `-${diff}`, from: mid, to: fin, color: '#fbbf24', isCompensation: true });
    } else {
      const tens = Math.floor(salto / 10) * 10;
      const ones = salto - tens;
      if (tens > 0 && ones > 0) {
        if (tens >= 20) {
          const halfTen = Math.floor(tens / 20) * 10;
          const restTen = tens - halfTen;
          steps.push({ label: `+${halfTen}`, from: inicio, to: inicio + halfTen, color: '#38bdf8' });
          steps.push({
            label: `+${restTen}`,
            from: inicio + halfTen,
            to: inicio + tens,
            color: '#60a5fa',
          });
        } else {
          steps.push({ label: `+${tens}`, from: inicio, to: inicio + tens, color: '#38bdf8' });
        }
        steps.push({ label: `+${ones}`, from: inicio + tens, to: fin, color: '#34d399' });
      } else {
        steps.push({ label: `+${salto}`, from: inicio, to: fin, color: '#38bdf8' });
      }
    }
  } else {
    if (cfg.estrategia === 'compensacion' && salto % 10 >= 7) {
      const rounded = Math.ceil(salto / 10) * 10;
      const diff = rounded - salto;
      const mid = inicio - rounded;
      steps.push({ label: `-${rounded}`, from: inicio, to: mid, color: '#fb7185' });
      steps.push({ label: `+${diff}`, from: mid, to: fin, color: '#34d399', isCompensation: true });
    } else {
      const tens = Math.floor(salto / 10) * 10;
      const ones = salto - tens;
      if (tens > 0 && ones > 0) {
        steps.push({ label: `-${tens}`, from: inicio, to: inicio - tens, color: '#fb7185' });
        steps.push({ label: `-${ones}`, from: inicio - tens, to: fin, color: '#fbbf24' });
      } else {
        steps.push({ label: `-${salto}`, from: inicio, to: fin, color: '#fb7185' });
      }
    }
  }

  const allValues = [inicio, fin, ...steps.map((s) => s.from), ...steps.map((s) => s.to)];
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const span = Math.max(1, maxVal - minVal);
  const toX = (val: number) => 52 + ((val - minVal) / span) * 456;

  // Puntos únicos para etiquetar en la recta
  const keyPoints = Array.from(new Set(allValues)).sort((a, b) => a - b);

  const sliderBoxCls = compact
    ? 'bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-bold text-slate-200 block space-y-1'
    : 'bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-bold text-slate-200 block space-y-1.5';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-3'}`}>
        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{cfg.etiquetaInicio}</span>
            <span className="font-mono tabular-nums text-cyan-300 font-black">
              {formatNumberLocale(inicio, locale)}
            </span>
          </div>
          <input
            type="range"
            min={cfg.inicioMin}
            max={cfg.inicioMax}
            value={inicio}
            onChange={(e) => setInicio(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </label>

        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{cfg.etiquetaSalto}</span>
            <span
              className={`font-mono tabular-nums font-black ${
                isResta ? 'text-rose-300' : 'text-emerald-300'
              }`}
            >
              {isResta ? `-${salto}` : `+${salto}`}
            </span>
          </div>
          <input
            type="range"
            min={cfg.saltoMin}
            max={cfg.saltoMax}
            value={salto}
            onChange={(e) => setSalto(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </label>
      </div>

      <div
        className={`bg-slate-950 border border-slate-800 ${
          compact ? 'rounded-xl p-2.5 space-y-2' : 'rounded-2xl p-4 space-y-3'
        }`}
      >
        <svg
          viewBox="0 0 560 150"
          className={`w-full ${
            compact ? 'h-28 sm:h-32' : 'h-38'
          } bg-slate-900/70 rounded-xl border border-slate-800`}
          role="img"
          aria-label={`Recta numérica vacía: ${inicio} ${isResta ? '-' : '+'} ${salto} = ${fin}`}
        >
          {/* Eje principal */}
          <line x1={26} y1={94} x2={534} y2={94} stroke="#64748b" strokeWidth={2.5} />
          <polygon points="538,94 528,89 528,99" fill="#64748b" />
          <polygon points="22,94 32,89 32,99" fill="#64748b" />

          {/* Arcos de salto con punta de flecha direccional */}
          {steps.map((st, idx) => {
            const x1 = toX(st.from);
            const x2 = toX(st.to);
            const midX = (x1 + x2) / 2;
            const arcHeight = st.isCompensation ? 26 : Math.min(54, Math.max(28, Math.abs(x2 - x1) * 0.36));
            const startY = st.isCompensation ? 98 : 90;
            const peakY = st.isCompensation ? 94 + 26 : 94 - arcHeight;
            const labelY = st.isCompensation ? 142 : peakY - 4;

            const dx = x2 - midX;
            const dy = startY - peakY;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            const px = -uy;
            const py = ux;
            const arrowSize = 6.5;
            const halfW = arrowSize * 0.56;
            const bx = x2 - ux * arrowSize;
            const by = startY - uy * arrowSize;
            const endX = x2 - ux * (arrowSize * 0.65);
            const endY = startY - uy * (arrowSize * 0.65);

            return (
              <g key={`${st.from}-${st.to}-${idx}`}>
                <path
                  d={`M ${x1} ${startY} Q ${midX} ${peakY} ${endX} ${endY}`}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={2.6}
                  strokeDasharray={st.isCompensation ? '4 2' : undefined}
                />
                <polygon
                  points={`${x2},${startY} ${bx + px * halfW},${by + py * halfW} ${bx - px * halfW},${by - py * halfW}`}
                  fill={st.color}
                />
                <text
                  x={midX}
                  y={labelY}
                  textAnchor="middle"
                  fill={st.color}
                  fontSize={11}
                  fontWeight="bold"
                >
                  {st.label}
                </text>
              </g>
            );
          })}

          {/* Nodos en la recta (escalonado vertical si dos nodos quedan muy próximos) */}
          {keyPoints.map((val, idx) => {
            const cx = toX(val);
            const prevCx = idx > 0 ? toX(keyPoints[idx - 1]) : -Infinity;
            const isCloseToPrev = cx - prevCx < 28;
            const labelY = isCloseToPrev ? 127 : 113;
            const isStart = val === inicio;
            const isEnd = val === fin;
            return (
              <g key={val}>
                {isCloseToPrev && (
                  <line x1={cx} y1={98} x2={cx} y2={116} stroke="#475569" strokeWidth={1} strokeDasharray="2 2" />
                )}
                <circle
                  cx={cx}
                  cy={94}
                  r={isStart || isEnd ? 5.5 : 4}
                  fill={isEnd ? '#34d399' : isStart ? '#38bdf8' : '#fbbf24'}
                  stroke="#0f172a"
                  strokeWidth={1.5}
                />
                <text
                  x={cx}
                  y={labelY}
                  textAnchor="middle"
                  fill={isEnd ? '#6ee7b7' : isStart ? '#7dd3fc' : '#fde68a'}
                  fontSize={11}
                  fontWeight="bold"
                >
                  {formatNumberLocale(val, locale)}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums font-black">
          <div className="text-slate-300">
            {pick({ es: 'Saltos:', eu: 'Jauziak:', ca: 'Salts:', gl: 'Saltos:' })}{' '}
            {steps.map((s) => s.label).join(' → ')}
          </div>
          <div
            className={`bg-slate-900 border border-slate-700 text-white ${
              compact ? 'rounded-lg px-2.5 py-1 text-xs sm:text-sm' : 'rounded-xl px-3.5 py-2 text-sm'
            }`}
          >
            {formatNumberLocale(inicio, locale)} {isResta ? '−' : '+'} {formatNumberLocale(salto, locale)} ={' '}
            <span className={`text-emerald-300 ${compact ? 'text-sm' : 'text-base'}`}>
              {formatNumberLocale(fin, locale)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. FRACCIONES: Barras de Fracciones y Círculos Partidos
// ============================================================================
const FraccionesVisualizer: React.FC<{
  cfg: FraccionesCfg;
  missionId: string;
  compact?: boolean;
}> = ({ cfg, missionId, compact = false }) => {
  const { locale, pick, t } = useTranslation();
  const g = getMathGlossary(locale);
  const [den, setDen] = useState(cfg.denominadorInicial);
  const [num, setNum] = useState(Math.min(cfg.numeradorInicial, cfg.denominadorInicial));

  useEffect(() => {
    setDen(cfg.denominadorInicial);
    setNum(Math.min(cfg.numeradorInicial, cfg.denominadorInicial));
  }, [missionId, cfg.denominadorInicial, cfg.numeradorInicial]);

  const handleChangeDen = (newDen: number) => {
    setDen(newDen);
    if (num > newDen) setNum(newDen);
  };

  const pct = Math.round((num / den) * 100);
  const dec = formatNumberLocale(Number((num / den).toFixed(2)), locale, 2);
  const reading = getFractionReading(num, den, locale);

  // Sectores para el círculo partido
  const cx = 65;
  const cy = 65;
  const r = 54;
  const sliderBoxCls = compact
    ? 'bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-bold text-slate-200 block space-y-1'
    : 'bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-bold text-slate-200 block space-y-1.5';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-3'}`}>
        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{t('cpa.fractions.numerator')}</span>
            <span className="font-mono tabular-nums text-amber-300 font-black">{num}</span>
          </div>
          <input
            type="range"
            min={1}
            max={den}
            value={num}
            onChange={(e) => setNum(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </label>

        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{t('cpa.fractions.denominator')}</span>
            <span className="font-mono tabular-nums text-cyan-300 font-black">{den}</span>
          </div>
          <input
            type="range"
            min={cfg.denominadorMin}
            max={cfg.denominadorMax}
            value={den}
            onChange={(e) => handleChangeDen(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </label>
      </div>

      <div
        className={`bg-slate-950 border border-slate-800 grid grid-cols-1 md:grid-cols-12 items-center ${
          compact ? 'rounded-xl p-2.5 gap-3' : 'rounded-2xl p-4 gap-4'
        }`}
      >
        {/* Barra de fracciones + lectura */}
        <div className={`md:col-span-7 ${compact ? 'space-y-2' : 'space-y-3'}`}>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            {pick({
              es: `Barra de Fracciones (1 entero dividido en ${den} partes iguales)`,
              eu: `Zatiki-barra (oso bat ${den} zati berdinetan zatitua)`,
              ca: `Barra de Fraccions (1 sencer dividit en ${den} parts iguals)`,
              gl: `Barra de Fraccións (1 enteiro dividido en ${den} partes iguais)`,
            })}
          </div>
          <div className={`flex gap-1 ${compact ? 'h-9 p-1' : 'h-12 p-1.5'} bg-slate-900 rounded-xl border border-slate-800`}>
            {Array.from({ length: den }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 rounded-lg border transition-colors ${
                  i < num
                    ? 'bg-amber-400 border-amber-200'
                    : 'bg-slate-950 border-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums font-black">
            <div className="text-white text-sm">
              {g.rectaOperaciones.fraccion}:{' '}
              <span className="text-amber-300 text-base">
                {num}/{den}
              </span>{' '}
              <span className="text-slate-300 font-sans text-xs">
                ({reading})
              </span>
            </div>
            {cfg.mostrarEquivalencias && (
              <div className="flex items-center gap-3">
                <span className="text-cyan-300">{g.rectaOperaciones.decimal}: {dec}</span>
                <span className="text-emerald-300">{g.rectaOperaciones.porcentaje}: {pct}%</span>
              </div>
            )}
          </div>
        </div>

        {/* Círculo partido */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 130 130"
            className={compact ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-32 h-32'}
            role="img"
            aria-label={`${g.rectaOperaciones.fraccion} ${num}/${den}`}
          >
            {num === den ? (
              <g>
                <circle cx={cx} cy={cy} r={r} fill="#fbbf24" stroke="#0f172a" strokeWidth={2} />
                {Array.from({ length: den }).map((_, idx) => {
                  const angle = (-90 + (idx * 360) / den) * (Math.PI / 180);
                  return (
                    <line
                      key={idx}
                      x1={cx}
                      y1={cy}
                      x2={cx + r * Math.cos(angle)}
                      y2={cy + r * Math.sin(angle)}
                      stroke="#0f172a"
                      strokeWidth={1.8}
                    />
                  );
                })}
              </g>
            ) : (
              Array.from({ length: den }).map((_, idx) => {
                const a0 = (-90 + (idx * 360) / den) * (Math.PI / 180);
                const a1 = (-90 + ((idx + 1) * 360) / den) * (Math.PI / 180);
                const x0 = cx + r * Math.cos(a0);
                const y0 = cy + r * Math.sin(a0);
                const x1 = cx + r * Math.cos(a1);
                const y1 = cy + r * Math.sin(a1);
                const largeArc = 360 / den > 180 ? 1 : 0;
                const dPath = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${largeArc} 1 ${x1} ${y1} Z`;
                return (
                  <path
                    key={idx}
                    d={dPath}
                    fill={idx < num ? '#fbbf24' : '#1e293b'}
                    stroke="#0f172a"
                    strokeWidth={1.8}
                  />
                );
              })
            )}
          </svg>
          <span className="text-[11px] font-bold text-slate-400">
            {pick({
              es: `Círculo Partido (${num}/${den})`,
              eu: `Zirkulu Zatitua (${num}/${den})`,
              ca: `Cercle Partit (${num}/${den})`,
              gl: `Círculo Partido (${num}/${den})`,
            })}
          </span>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. TIEMPO: Reloj Analógico y Digital Exclusivo
// ============================================================================

const TiempoRelojVisualizer: React.FC<{
  cfg: TiempoCfg;
  missionId: string;
  compact?: boolean;
}> = ({ cfg, missionId, compact = false }) => {
  const { locale, pick, t } = useTranslation();
  const [horas, setHoras] = useState(cfg.horaInicial);
  const [mins, setMins] = useState(cfg.minutoInicial);

  useEffect(() => {
    setHoras(cfg.horaInicial);
    setMins(cfg.minutoInicial);
  }, [missionId, cfg.horaInicial, cfg.minutoInicial]);

  const minAngle = (mins / 60) * 360;
  const hourAngle = ((horas % 12) / 12) * 360 + (mins / 60) * 30;
  const lecturaEscrita = describeClockTime(horas, mins, locale);
  const sliderBoxCls = compact
    ? 'bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-bold text-slate-200 block space-y-1'
    : 'bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-bold text-slate-200 block space-y-1.5';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-3'}`}>
        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>
              {t('cpa.clock.hours')} (
              {pick({ es: 'aguja corta', eu: 'orratz motza', ca: 'busca curta', gl: 'agulla curta' })})
            </span>
            <span className="font-mono tabular-nums text-amber-300 font-black">{horas}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={horas}
            onChange={(e) => setHoras(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </label>

        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>
              {t('cpa.clock.minutes')} (
              {pick({ es: 'aguja larga', eu: 'orratz luzea', ca: 'busca llarga', gl: 'agulla longa' })})
            </span>
            <span className="font-mono tabular-nums text-cyan-300 font-black">
              {String(mins).padStart(2, '0')} min
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={59}
            step={cfg.pasoMinutos}
            value={mins}
            onChange={(e) => setMins(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </label>
      </div>

      <div
        className={`bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-around ${
          compact ? 'rounded-xl p-2.5 gap-3' : 'rounded-2xl p-4 gap-5'
        }`}
      >
        {/* Reloj Analógico SVG con los 12 números y 60 marcas de minutos */}
        <svg
          viewBox="0 0 180 180"
          className={`${compact ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-44 h-44'} shrink-0`}
          role="img"
          aria-label={`Reloj analógico marcando ${horas}:${String(mins).padStart(2, '0')}`}
        >
          <circle cx={90} cy={90} r={82} fill="#0f172a" stroke="#fbbf24" strokeWidth={3} />
          <circle cx={90} cy={90} r={74} fill="none" stroke="#1e293b" strokeWidth={1} />

          {/* 60 marcas de minutos */}
          {Array.from({ length: 60 }).map((_, idx) => {
            const ang = (idx * 6 * Math.PI) / 180;
            const isHourMark = idx % 5 === 0;
            const rOuter = 78;
            const rInner = isHourMark ? 70 : 74;
            return (
              <line
                key={idx}
                x1={90 + rInner * Math.sin(ang)}
                y1={90 - rInner * Math.cos(ang)}
                x2={90 + rOuter * Math.sin(ang)}
                y2={90 - rOuter * Math.cos(ang)}
                stroke={isHourMark ? '#94a3b8' : '#334155'}
                strokeWidth={isHourMark ? 2 : 1}
              />
            );
          })}

          {/* Los 12 números */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const num = idx + 1;
            const ang = ((num * 30) * Math.PI) / 180;
            const tx = 90 + 57 * Math.sin(ang);
            const ty = 90 - 57 * Math.cos(ang) + 4;
            return (
              <text
                key={num}
                x={tx}
                y={ty}
                textAnchor="middle"
                fill="#f8fafc"
                fontSize={12}
                fontWeight="bold"
              >
                {num}
              </text>
            );
          })}

          {/* Aguja horaria (corta, ámbar) */}
          <line
            x1={90}
            y1={90}
            x2={90 + 36 * Math.sin((hourAngle * Math.PI) / 180)}
            y2={90 - 36 * Math.cos((hourAngle * Math.PI) / 180)}
            stroke="#fbbf24"
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Aguja minutero (larga, cian) */}
          <line
            x1={90}
            y1={90}
            x2={90 + 58 * Math.sin((minAngle * Math.PI) / 180)}
            y2={90 - 58 * Math.cos((minAngle * Math.PI) / 180)}
            stroke="#38bdf8"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={90} cy={90} r={4.5} fill="#ffffff" />
        </svg>

        {/* Reloj Digital y Lectura Escrita */}
        <div className={`${compact ? 'space-y-1.5' : 'space-y-3'} text-center sm:text-left`}>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              {t('cpa.clock.digital')}
            </span>
            <div
              className={`mt-1 inline-block bg-slate-900 border border-slate-700 font-mono tabular-nums font-black text-cyan-300 ${
                compact ? 'px-4 py-1.5 rounded-xl text-2xl' : 'px-5 py-2.5 rounded-2xl text-3xl'
              }`}
            >
              {String(horas).padStart(2, '0')}:{String(mins).padStart(2, '0')}
            </div>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              {t('cpa.clock.reading')}
            </span>
            <p className={`${compact ? 'text-base' : 'text-lg'} font-black text-amber-300 capitalize`}>
              {lecturaEscrita}
            </p>
          </div>
          <p className="text-xs text-slate-400">
            {pick({
              es: '1 hora = 60 minutos · Cada número del reloj avanza 5 minutos.',
              eu: 'Ordu 1 = 60 minutu · Erlojuko zenbaki bakoitzak 5 minutu aurreratzen du.',
              ca: '1 hora = 60 minuts · Cada número del rellotge avança 5 minuts.',
              gl: '1 hora = 60 minutos · Cada número do reloxo avanza 5 minutos.',
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. LONGITUD / MASA / CAPACIDAD: Un único instrumento por misión
// ============================================================================
const MedidaMagnitudVisualizer: React.FC<{
  cfg: MedidaCfg;
  missionId: string;
  compact?: boolean;
}> = ({ cfg, missionId, compact = false }) => {
  const { locale, pick, t } = useTranslation();
  const [valor, setValor] = useState(cfg.valorInicial);

  useEffect(() => {
    setValor(cfg.valorInicial);
  }, [missionId, cfg.valorInicial]);

  const pct = Math.max(0, Math.min(100, ((valor - cfg.min) / Math.max(0.001, cfg.max - cfg.min)) * 100));

  let equivalencia = '';
  if (cfg.magnitud === 'longitud') {
    if (cfg.unidadPrincipal === 'cm') {
      equivalencia = `${formatNumberLocale(valor, locale)} cm = ${formatNumberLocale(Math.round(valor * 10), locale)} mm`;
    } else if (cfg.unidadPrincipal === 'm') {
      equivalencia = `${formatNumberLocale(valor, locale)} m = ${formatNumberLocale(Math.round(valor * 100), locale)} cm`;
    } else {
      equivalencia = `${formatNumberLocale(valor, locale)} km = ${formatNumberLocale(Math.round(valor * 1000), locale)} m`;
    }
  } else if (cfg.magnitud === 'masa') {
    equivalencia = `${formatNumberLocale(valor, locale)} kg = ${formatNumberLocale(Math.round(valor * 1000), locale)} g`;
  } else {
    const ml = Math.round(valor * 1000);
    equivalencia = `${formatNumberLocale(valor, locale)} L = ${formatNumberLocale(ml, locale)} mL (${formatNumberLocale(valor, locale)} dm³)`;
  }

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <label
        className={`bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 block ${
          compact ? 'rounded-xl p-2 space-y-1' : 'rounded-2xl p-3.5 space-y-2'
        }`}
      >
        <div className="flex items-center justify-between">
          <span>{cfg.etiquetaControl}</span>
          <span className="font-mono tabular-nums text-amber-300 font-black text-sm">
            {formatNumberLocale(valor, locale)} {cfg.unidadPrincipal}
          </span>
        </div>
        <input
          type="range"
          min={cfg.min}
          max={cfg.max}
          step={cfg.step}
          value={valor}
          onChange={(e) => setValor(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </label>

      <div
        className={`bg-slate-950 border border-slate-800 ${
          compact ? 'rounded-xl p-2.5 space-y-2' : 'rounded-2xl p-4 space-y-3'
        }`}
      >
        {cfg.magnitud === 'longitud' && (
          <svg
            viewBox="0 0 560 115"
            className={`w-full ${
              compact ? 'h-24 sm:h-28' : 'h-32'
            } bg-slate-900/70 rounded-xl border border-slate-800`}
            role="img"
            aria-label={`Cinta métrica marcando ${valor} ${cfg.unidadPrincipal}`}
          >
            {/* Cinta amarilla */}
            <rect x={24} y={42} width={512} height={44} rx={6} fill="#fef08a" stroke="#eab308" strokeWidth={2} />
            {/* Marcas de graduación */}
            {Array.from({ length: 21 }).map((_, idx) => {
              const x = 32 + (idx * 496) / 20;
              const isMajor = idx % 2 === 0;
              const tickVal = Number((cfg.min + ((cfg.max - cfg.min) * idx) / 20).toFixed(2));
              return (
                <g key={idx}>
                  <line
                    x1={x}
                    y1={42}
                    x2={x}
                    y2={isMajor ? 62 : 53}
                    stroke="#0f172a"
                    strokeWidth={isMajor ? 1.8 : 1}
                  />
                  {isMajor && (
                    <text x={x} y={77} textAnchor="middle" fill="#0f172a" fontSize={9.5} fontWeight="bold">
                      {String(tickVal).replace('.', ',')}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Barra medida hasta el cursor */}
            <rect
              x={32}
              y={18}
              width={(pct / 100) * 496}
              height={14}
              rx={4}
              fill="#0284c7"
              stroke="#7dd3fc"
              strokeWidth={1.2}
            />
            <polygon
              points={`${32 + (pct / 100) * 496},40 ${26 + (pct / 100) * 496},30 ${38 + (pct / 100) * 496},30`}
              fill="#f43f5e"
            />
          </svg>
        )}

        {cfg.magnitud === 'masa' && (() => {
          const gramos = Math.round(valor * 1000);
          const tilt = Math.max(-10, Math.min(10, (pct - 50) * 0.16));
          return (
            <svg
              viewBox="0 0 420 140"
              className={`w-full ${
                compact ? 'h-24 sm:h-28' : 'h-36'
              } bg-slate-900/70 rounded-xl border border-slate-800`}
              role="img"
              aria-label={`Balanza marcando ${gramos} gramos`}
            >
              {/* Base */}
              <polygon points="210,122 184,134 236,134" fill="#475569" />
              <line x1={210} y1={42} x2={210} y2={122} stroke="#94a3b8" strokeWidth={5} />
              {/* Brazo equilibrado */}
              <g transform={`rotate(${tilt} 210 42)`}>
                <line x1={75} y1={42} x2={345} y2={42} stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" />
                {/* Platillo izquierdo (kg) */}
                <line x1={75} y1={42} x2={75} y2={76} stroke="#cbd5e1" strokeWidth={1.5} />
                <rect x={40} y={76} width={70} height={10} rx={4} fill="#38bdf8" />
                <rect x={48} y={50} width={54} height={26} rx={4} fill="#0284c7" stroke="#bae6fd" strokeWidth={1.5} />
                <text x={75} y={67} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                  {String(valor).replace('.', ',')} kg
                </text>
                {/* Platillo derecho (g) */}
                <line x1={345} y1={42} x2={345} y2={76} stroke="#cbd5e1" strokeWidth={1.5} />
                <rect x={310} y={76} width={70} height={10} rx={4} fill="#34d399" />
                <rect x={314} y={50} width={62} height={26} rx={4} fill="#059669" stroke="#a7f3d0" strokeWidth={1.5} />
                <text x={345} y={67} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                  {formatNumberLocale(gramos, locale)} g
                </text>
              </g>
            </svg>
          );
        })()}

        {cfg.magnitud === 'capacidad' && (() => {
          const fillH = Math.max(4, (pct / 100) * 102);
          const yTop = 122 - fillH;
          return (
            <svg
              viewBox="0 0 360 150"
              className={`w-full ${
                compact ? 'h-24 sm:h-28' : 'h-36'
              } bg-slate-900/70 rounded-xl border border-slate-800`}
              role="img"
              aria-label={`${t('cpa.measure.capacity')}: ${valor} L`}
            >
              {/* Base probeta */}
              <rect x={115} y={124} width={90} height={12} rx={4} fill="#475569" />
              {/* Cuerpo de vidrio */}
              <rect x={130} y={18} width={60} height={106} rx={4} fill="#0f172a" stroke="#94a3b8" strokeWidth={2.2} />
              {/* Líquido */}
              <rect x={132} y={yTop} width={56} height={fillH} fill="#0ea5e9" fillOpacity={0.78} />
              <line x1={132} y1={yTop} x2={188} y2={yTop} stroke="#bae6fd" strokeWidth={2} />
              {/* Graduaciones */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                const y = 122 - frac * 102;
                const labelVal = Number((cfg.min + (cfg.max - cfg.min) * frac).toFixed(2));
                return (
                  <g key={idx}>
                    <line x1={130} y1={y} x2={146} y2={y} stroke="#e2e8f0" strokeWidth={1.5} />
                    <text x={198} y={y + 3} fill="#cbd5e1" fontSize={10} fontWeight="bold">
                      {formatNumberLocale(labelVal, locale)} L ({formatNumberLocale(Math.round(labelVal * 1000), locale)} mL)
                    </text>
                  </g>
                );
              })}
            </svg>
          );
        })()}

        <div
          className={`bg-slate-900 border border-slate-700 text-center font-mono tabular-nums font-black text-emerald-300 ${
            compact ? 'rounded-lg px-3 py-1.5 text-xs sm:text-sm' : 'rounded-xl px-4 py-2.5 text-sm'
          }`}
        >
          {t('cpa.measure.equivalence')}: {equivalencia}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. GEOMETRÍA: Geoplano / Cuadrícula de Área y Perímetro
// ============================================================================
const GeometriaGeoplanoVisualizer: React.FC<{
  cfg: GeometriaCfg;
  missionId: string;
  compact?: boolean;
}> = ({ cfg, missionId, compact = false }) => {
  const { locale, pick, t } = useTranslation();
  const g = getMathGlossary(locale);
  const [base, setBase] = useState(cfg.baseInicial);
  const [altura, setAltura] = useState(cfg.alturaInicial);
  const [resaltar, setResaltar] = useState<'ambos' | 'area' | 'perimetro'>(
    cfg.enfocarPerimetroSolo ? 'perimetro' : 'ambos'
  );

  useEffect(() => {
    setBase(cfg.baseInicial);
    setAltura(cfg.alturaInicial);
    setResaltar(cfg.enfocarPerimetroSolo ? 'perimetro' : 'ambos');
  }, [missionId, cfg.baseInicial, cfg.alturaInicial, cfg.enfocarPerimetroSolo]);

  const nombreFigura =
    base === altura
      ? pick({ es: 'Cuadrado', eu: 'Karratua', ca: 'Quadrat', gl: 'Cadrado' })
      : pick({ es: 'Rectángulo', eu: 'Laukizuzena', ca: 'Rectangle', gl: 'Rectángulo' });

  const cellSize = 26;
  const gridCols = cfg.maxLado + 2;
  const gridRows = Math.max(6, cfg.maxLado + 2);
  const pad = 20;
  const svgW = pad * 2 + gridCols * cellSize;
  const svgH = pad * 2 + gridRows * cellSize;
  const sliderBoxCls = compact
    ? 'bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs font-bold text-slate-200 block space-y-1'
    : 'bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-bold text-slate-200 block space-y-1.5';

  return (
    <div className={compact ? 'space-y-2' : 'space-y-4'}>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'gap-2' : 'gap-3'}`}>
        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{t('cpa.geometry.base')} ({cfg.unidad})</span>
            <span className="font-mono tabular-nums text-amber-300 font-black">
              {base} {cfg.unidad}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={cfg.maxLado}
            value={base}
            onChange={(e) => setBase(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </label>

        <label className={sliderBoxCls}>
          <div className="flex items-center justify-between">
            <span>{t('cpa.geometry.height')} ({cfg.unidad})</span>
            <span className="font-mono tabular-nums text-cyan-300 font-black">
              {altura} {cfg.unidad}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={cfg.maxLado}
            value={altura}
            onChange={(e) => setAltura(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
        </label>
      </div>

      <div
        className={`bg-slate-950 border border-slate-800 ${
          compact ? 'rounded-xl p-2.5 space-y-2' : 'rounded-2xl p-4 space-y-3'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-300">
            {pick({ es: 'Figura:', eu: 'Irudia:', ca: 'Figura:', gl: 'Figura:' })}{' '}
            <strong className="text-white">{nombreFigura}</strong> ({base} {cfg.unidad} · {altura} {cfg.unidad})
          </span>
          {!cfg.enfocarPerimetroSolo && (
            <div className="inline-flex bg-slate-900 p-1 rounded-xl border border-slate-800 gap-1">
              {[
                { id: 'ambos' as const, label: `${g.geometriaMedida.area} & ${g.geometriaMedida.perimetro}` },
                { id: 'area' as const, label: g.geometriaMedida.area },
                { id: 'perimetro' as const, label: g.geometriaMedida.perimetro },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setResaltar(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    resaltar === tab.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-12 ${compact ? 'gap-3' : 'gap-4'} items-center`}>
          <div className="md:col-span-7 flex justify-center">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className={`w-full ${
                compact ? 'max-w-[260px] max-h-[165px]' : 'max-w-sm h-auto'
              } bg-slate-900/70 rounded-xl border border-slate-800`}
              role="img"
              aria-label={`Geoplano con ${nombreFigura} de base ${base} y altura ${altura}`}
            >
              {/* Cuadrícula de fondo y pivotes */}
              {Array.from({ length: gridRows + 1 }).map((_, r) =>
                Array.from({ length: gridCols + 1 }).map((__, col) => (
                  <circle
                    key={`p-${r}-${col}`}
                    cx={pad + col * cellSize}
                    cy={pad + r * cellSize}
                    r={1.6}
                    fill="#334155"
                  />
                ))
              )}

              {/* Cuadritos interiores (Área) */}
              {Array.from({ length: altura }).map((_, r) =>
                Array.from({ length: base }).map((__, col) => (
                  <rect
                    key={`sq-${r}-${col}`}
                    x={pad + cellSize + col * cellSize + 1}
                    y={pad + cellSize + r * cellSize + 1}
                    width={cellSize - 2}
                    height={cellSize - 2}
                    rx={3}
                    fill="#10b981"
                    fillOpacity={resaltar === 'perimetro' ? 0.14 : 0.72}
                    stroke="#34d399"
                    strokeOpacity={resaltar === 'perimetro' ? 0.2 : 0.9}
                    strokeWidth={1}
                  />
                ))
              )}

              {/* Contorno exterior (Perímetro) */}
              <rect
                x={pad + cellSize}
                y={pad + cellSize}
                width={base * cellSize}
                height={altura * cellSize}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={resaltar === 'area' ? 1.5 : 3.5}
              />

              {/* Pivotes activos del contorno para visualizar cada unidad de borde */}
              {resaltar !== 'area' &&
                Array.from({ length: base + 1 }).map((_, idx) => (
                  <g key={`edge-x-${idx}`}>
                    <circle
                      cx={pad + cellSize + idx * cellSize}
                      cy={pad + cellSize}
                      r={2.5}
                      fill="#bae6fd"
                    />
                    <circle
                      cx={pad + cellSize + idx * cellSize}
                      cy={pad + cellSize + altura * cellSize}
                      r={2.5}
                      fill="#bae6fd"
                    />
                  </g>
                ))}
              {resaltar !== 'area' &&
                Array.from({ length: Math.max(0, altura - 1) }).map((_, idx) => (
                  <g key={`edge-y-${idx}`}>
                    <circle
                      cx={pad + cellSize}
                      cy={pad + cellSize + (idx + 1) * cellSize}
                      r={2.5}
                      fill="#bae6fd"
                    />
                    <circle
                      cx={pad + cellSize + base * cellSize}
                      cy={pad + cellSize + (idx + 1) * cellSize}
                      r={2.5}
                      fill="#bae6fd"
                    />
                  </g>
                ))}

              {/* Etiquetas de lados */}
              <text
                x={pad + cellSize + (base * cellSize) / 2}
                y={pad + cellSize - 6}
                textAnchor="middle"
                fill="#fcd34d"
                fontSize={11}
                fontWeight="bold"
              >
                {base} {cfg.unidad}
              </text>
              <text
                x={pad + cellSize - 8}
                y={pad + cellSize + (altura * cellSize) / 2 + 4}
                textAnchor="end"
                fill="#7dd3fc"
                fontSize={11}
                fontWeight="bold"
              >
                {altura} {cfg.unidad}
              </text>
            </svg>
          </div>

          <div className={`md:col-span-5 ${compact ? 'space-y-2' : 'space-y-2.5'}`}>
            <div className={`bg-slate-900 border border-cyan-500/35 rounded-xl ${compact ? 'p-2.5' : 'p-3'}`}>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-1 rounded-full bg-sky-400 shrink-0" aria-hidden="true" />
                <span className="text-xs font-black text-cyan-300">
                  {t('cpa.geometry.perimeter')}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-snug">
                {pick({
                  es: `Línea azul exterior: observa los 4 lados y calcula cuántos ${cfg.unidad} mide el contorno.`,
                  eu: `Kanpoko marra urdina: begiratu 4 aldeak eta kalkulatu zenbat ${cfg.unidad} dituen inguruak.`,
                  ca: `Línia blava exterior: observa els 4 costats i calcula quants ${cfg.unidad} mesura el contorn.`,
                  gl: `Liña azul exterior: observa os 4 lados e calcula cantos ${cfg.unidad} mide o contorno.`,
                })}
              </p>
            </div>
            {!cfg.enfocarPerimetroSolo && (
              <div className={`bg-slate-900 border border-emerald-500/35 rounded-xl ${compact ? 'p-2.5' : 'p-3'}`}>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-xs bg-emerald-400 border border-emerald-200 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-black text-emerald-300">
                    {t('cpa.geometry.area')}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-snug">
                  {pick({
                    es: `Interior verde: cada cuadrito mide 1 ${cfg.unidad}². ¡Piensa cuántos caben dentro!`,
                    eu: `Barruko berdea: laukitxo bakoitzak ${cfg.unidad}² 1 neurtzen du. Pentsatu zenbat sartzen diren!`,
                    ca: `Interior verd: cada quadret mesura 1 ${cfg.unidad}². Pensa quants n’hi caben dins!`,
                    gl: `Interior verde: cada cadriño mide 1 ${cfg.unidad}². Pensa cantos caben dentro!`,
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// CONTENEDOR PRINCIPAL DE LA CÁPSULA CPA (ENRUTADOR ESTRICTO POR TOPIC)
// ============================================================================
export const CpaInteractiveCapsule: React.FC<{
  mision: MaestroNumeroMision;
  compact?: boolean;
  challengeKey?: string | number;
  startEmptyNumeracion?: boolean;
  onNumeracionValueChange?: (
    total: number,
    parts: { um: number; c: number; d: number; u: number }
  ) => void;
  numeracionFeedback?: NumeracionFeedbackState | null;
  numeracionRequirePrompt?: boolean;
}> = ({
  mision,
  compact = false,
  challengeKey,
  startEmptyNumeracion = false,
  onNumeracionValueChange,
  numeracionFeedback = null,
  numeracionRequirePrompt = false,
}) => {
  const { locale, pick } = useTranslation();
  const [resetKey, setResetKey] = useState(0);
  const { capsulaCpa } = mision;
  const isNumeracionLocked = Boolean(
    capsulaCpa.topic === 'numeracion' && numeracionFeedback?.submitted
  );

  return (
    <div
      className={
        compact
          ? 'bg-slate-900 border border-slate-700/90 rounded-2xl p-2.5 sm:p-3 space-y-2 text-white'
          : 'bg-slate-900 border border-amber-500/35 rounded-3xl p-4 sm:p-6 space-y-4 text-white'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          {!compact && (
            <div className="text-xs font-bold text-amber-300">
              {mision.bloqueCurricular} · {formatCursoLabel(mision.curso, locale)}
            </div>
          )}
          <h4 className={compact ? 'text-xs sm:text-sm font-black text-white truncate' : 'text-base sm:text-lg font-black text-white'}>
            {capsulaCpa.titulo}
          </h4>
        </div>

        <button
          type="button"
          disabled={isNumeracionLocked}
          onClick={() => setResetKey((k) => k + 1)}
          className={
            compact
              ? 'min-h-[28px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-default border border-slate-700 text-[11px] font-bold text-slate-200 inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap'
              : 'min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-default border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap'
          }
        >
          <RotateCcw className="w-3 h-3" />
          <span>
            {pick({
              es: 'Reiniciar modelo',
              eu: 'Berrabiarazi eredua',
              ca: 'Reinicia el model',
              gl: 'Reiniciar modelo',
            })}
          </span>
        </button>
      </div>

      {capsulaCpa.topic === 'numeracion' && (
        <NumeracionBase10Visualizer
          cfg={capsulaCpa}
          missionId={`${mision.id}_${resetKey}`}
          challengeKey={challengeKey}
          startEmpty={startEmptyNumeracion}
          onValueChange={onNumeracionValueChange}
          feedback={numeracionFeedback}
          requirePrompt={numeracionRequirePrompt}
          compact={compact}
        />
      )}
      {capsulaCpa.topic === 'calculo' && (
        <CalculoRectaVisualizer cfg={capsulaCpa} missionId={`${mision.id}_${resetKey}`} compact={compact} />
      )}
      {capsulaCpa.topic === 'fracciones' && (
        <FraccionesVisualizer cfg={capsulaCpa} missionId={`${mision.id}_${resetKey}`} compact={compact} />
      )}
      {capsulaCpa.topic === 'tiempo' && (
        <TiempoRelojVisualizer cfg={capsulaCpa} missionId={`${mision.id}_${resetKey}`} compact={compact} />
      )}
      {capsulaCpa.topic === 'longitud_masa_capacidad' && (
        <MedidaMagnitudVisualizer cfg={capsulaCpa} missionId={`${mision.id}_${resetKey}`} compact={compact} />
      )}
      {capsulaCpa.topic === 'geometria' && (
        <GeometriaGeoplanoVisualizer cfg={capsulaCpa} missionId={`${mision.id}_${resetKey}`} compact={compact} />
      )}

      <div
        className={`flex items-center gap-1.5 font-bold text-amber-200/90 ${
          compact ? 'text-[11px] leading-tight pt-0' : 'text-xs pt-1'
        }`}
      >
        <Sliders className="w-3.5 h-3.5 shrink-0" />
        <span>
          {numeracionRequirePrompt
            ? pick({
                es: 'Construye el número en las placas, barras y cubos y elige la opción correcta.',
                eu: 'Eraiki zenbakia xafla, barra eta kuboekin eta aukeratu erantzun zuzena.',
                ca: 'Construeix el nombre amb les plaques, barres i cubs i tria l’opció correcta.',
                gl: 'Constrúe o número coas placas, barras e cubos e elixe a opción correcta.',
              })
            : capsulaCpa.consignaExploracion}
        </span>
      </div>
    </div>
  );
};
