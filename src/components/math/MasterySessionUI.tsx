import React from 'react';
import {
  CheckCircle2,
  RotateCcw,
  XCircle,
  Flame,
  Trophy,
  AlertTriangle,
  ArrowRight,
  Target,
  Sparkles,
  Compass,
  Eye,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type {
  CpaScaffoldSpec,
  MissionMasterySummary,
  MissionSessionState,
} from '../../engine/MissionEngine';
import { getAdaptiveLevelMeta } from '../../engine/AdaptiveEngine';
import { getConceptualErrorLabels } from '../../data/math';
import { formatNumberLocale, getMathGlossary, useTranslation } from '../../i18n';
import { getTangramPiecePoints } from './games/TangramGame';

// ============================================================================
// 1. BARRA DE PROGRESO Y RACHA DE DOMINIO (Verde / Ámbar / Rojo)
// ============================================================================
export const MasteryProgressBar: React.FC<{
  session: MissionSessionState<unknown>;
  accentClass?: string;
}> = ({ session }) => {
  const { locale, pick, t } = useTranslation();
  const resolvedCount = session.baseSlots.filter(
    (s) => s === 'acierto_primera' || s === 'corregido'
  ).length;
  const pendingRetries = Math.max(
    0,
    session.queue.slice(session.currentIndex + 1).filter((q) => q.isRetry).length
  );
  const accuracyPct =
    session.totalAttempts > 0
      ? Math.round((session.totalCorrect / session.totalAttempts) * 100)
      : 100;

  const level = session.adaptive.scaffoldingLevel;
  const levelMeta = getAdaptiveLevelMeta(locale)[level];
  const levelCls =
    level === 1
      ? 'bg-amber-950/50 border-amber-400/50 text-amber-200'
      : level === 3
      ? 'bg-violet-950/50 border-violet-400/50 text-violet-200'
      : 'bg-cyan-950/45 border-cyan-500/40 text-cyan-200';

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl sm:rounded-2xl p-2 sm:p-3.5 space-y-1.5 sm:space-y-2.5 shrink-0">
      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          {/* Indicador discreto y motivador de modo adaptativo */}
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg border font-bold ${levelCls}`}
            title={levelMeta.description}
          >
            {level === 1 ? (
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300" />
            ) : level === 3 ? (
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-violet-300" />
            ) : (
              <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-300" />
            )}
            <span className="truncate max-w-[110px] sm:max-w-none">{levelMeta.label}</span>
          </span>

          <span className="font-mono tabular-nums font-black text-white">
            {t('mastery.challengeCounter', {
              current: Math.min(session.currentIndex + 1, session.queue.length),
              total: session.queue.length,
            })}
          </span>
          <span className="hidden sm:inline text-slate-500" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline font-mono tabular-nums text-slate-300 font-bold">
            {pick({
              es: 'Consolidados:',
              eu: 'Finkatuak:',
              ca: 'Consolidats:',
              gl: 'Consolidados:',
            })}{' '}
            <strong className="text-emerald-300">{resolvedCount}</strong>/{session.baseCount}
          </span>
          {pendingRetries > 0 && (
            <>
              <span className="text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="font-bold text-amber-300 font-mono tabular-nums">
                {t('mastery.reviewQueue', { count: pendingRetries })}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {level === 3 && (
            <span className="hidden sm:inline font-mono tabular-nums font-black text-violet-300">
              {pick({
                es: 'Dominio Rápido:',
                eu: 'Domeinu Azkarra:',
                ca: 'Domini Ràpid:',
                gl: 'Dominio Rápido:',
              })}{' '}
              {Math.min(4, session.adaptive.level3CorrectStreak)}/4
            </span>
          )}
          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-black text-amber-300">
            <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
            <span>{t('mastery.streak', { count: session.streak })}</span>
          </span>
          <span className="text-slate-500" aria-hidden="true">
            ·
          </span>
          <span
            className={`font-mono tabular-nums font-black ${
              accuracyPct >= session.minMasteryPct ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {accuracyPct}%
            <span className="hidden sm:inline">
              {' '}
              ({pick({
                es: `meta ${session.minMasteryPct}%`,
                eu: `helb. %${session.minMasteryPct}`,
                ca: `meta ${session.minMasteryPct}%`,
                gl: `meta ${session.minMasteryPct}%`,
              })})
            </span>
          </span>
        </div>
      </div>

      {session.adaptive.lastTransitionMessage && (
        <div className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-cyan-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="line-clamp-1">{session.adaptive.lastTransitionMessage}</span>
        </div>
      )}

      {/* Segmentos de progreso con codificación dual color + icono */}
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${session.baseCount}, minmax(0, 1fr))` }}
        role="progressbar"
        aria-valuenow={resolvedCount}
        aria-valuemin={0}
        aria-valuemax={session.baseCount}
      >
        {session.baseSlots.map((status, idx) => {
          const isCurrent =
            !session.completed && session.queue[session.currentIndex]?.originBaseIndex === idx;
          let cls = 'bg-slate-800 border-slate-700 text-slate-500';
          let symbol = '·';
          const title = `${t('common.challenge')} ${idx + 1}`;
          if (status === 'acierto_primera') {
            cls = 'bg-emerald-500/85 border-emerald-300 text-slate-950';
            symbol = '✓';
          } else if (status === 'corregido') {
            cls = 'bg-amber-400 border-amber-200 text-slate-950';
            symbol = '↻';
          } else if (status === 'fallo') {
            cls = 'bg-rose-500/90 border-rose-300 text-white';
            symbol = '✕';
          }

          return (
            <div
              key={idx}
              title={title}
              className={`h-4 sm:h-6 rounded-md border text-[9px] sm:text-[10px] font-mono font-black flex items-center justify-center transition-all ${cls} ${
                isCurrent ? 'ring-2 ring-cyan-300 ring-offset-1 ring-offset-slate-950' : ''
              }`}
            >
              <span>{symbol}</span>
            </div>
          );
        })}
      </div>

      {/* Leyenda accesible (oculta en móvil muy compacto para ganar altura útil) */}
      <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>
            {pick({
              es: 'Verde (✓) Acierto 1.ª',
              eu: 'Berdea (✓) 1.ean asmatua',
              ca: 'Verd (✓) Encert a la 1a',
              gl: 'Verde (✓) Acerto á 1.ª',
            })}
          </span>
        </span>
        <span className="inline-flex items-center gap-1">
          <RotateCcw className="w-3 h-3 text-amber-400" />
          <span>
            {pick({
              es: 'Ámbar (↻) Corregido',
              eu: 'Anbar (↻) Zuzendua',
              ca: 'Ambre (↻) Corregit',
              gl: 'Ámbar (↻) Corrixido',
            })}
          </span>
        </span>
        <span className="inline-flex items-center gap-1">
          <XCircle className="w-3 h-3 text-rose-400" />
          <span>
            {pick({
              es: 'Rojo (✕) Fallo / Refuerzo',
              eu: 'Gorria (✕) Akatsa / Errefortzua',
              ca: 'Vermell (✕) Error / Reforç',
              gl: 'Vermello (✕) Fallo / Reforzo',
            })}
          </span>
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 2. ANDAMIAJE VISUAL CPA INMEDIATO ANTE UN ERROR
// ============================================================================
export const CpaMiniSvg: React.FC<{ scaffold: CpaScaffoldSpec; concealAnswer?: boolean }> = ({
  scaffold,
  concealAnswer = false,
}) => {
  const { locale, pick, t } = useTranslation();
  const g = getMathGlossary(locale);

  if (scaffold.kind === 'numeracion') {
    if (concealAnswer && scaffold.concealBreakdown) {
      return (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 font-mono text-[10px] font-black">
            {['CM', 'DM', 'UM', 'C', 'D', 'U'].map((col, idx) => (
              <span
                key={col}
                className={`px-1.5 py-1 rounded border ${
                  idx < 3
                    ? 'bg-violet-950/70 border-violet-500/40 text-violet-200'
                    : 'bg-slate-900 border-slate-700 text-cyan-200'
                }`}
              >
                {col}
              </span>
            ))}
          </div>
          <span className="font-mono text-xs font-black text-amber-300">
            {scaffold.label || `${g.valorPosicional.centenas} · ${g.valorPosicional.decenas} · ${g.valorPosicional.unidades}`}
          </span>
        </div>
      );
    }

    const num = Math.max(0, Math.min(9999, Math.round(scaffold.numero)));
    const um = Math.floor(num / 1000);
    const c = Math.floor((num % 1000) / 100);
    const d = Math.floor((num % 100) / 10);
    const u = num % 10;
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-end gap-2">
          {Array.from({ length: Math.min(9, um) }).map((_, i) => (
            <div
              key={`um-${i}`}
              className="w-8 h-8 rounded-lg bg-violet-500 border border-violet-200 flex items-center justify-center text-[9px] font-black text-white"
            >
              1000
            </div>
          ))}
          {Array.from({ length: Math.min(9, c) }).map((_, i) => (
            <div
              key={`c-${i}`}
              className="w-7 h-7 rounded bg-emerald-500 border border-emerald-200 flex items-center justify-center text-[9px] font-black text-slate-950"
            >
              100
            </div>
          ))}
          {Array.from({ length: Math.min(9, d) }).map((_, i) => (
            <div key={`d-${i}`} className="w-2.5 h-7 rounded bg-cyan-400 border border-cyan-100" />
          ))}
          {Array.from({ length: Math.min(9, u) }).map((_, i) => (
            <div key={`u-${i}`} className="w-2.5 h-2.5 rounded bg-amber-400 border border-amber-100" />
          ))}
        </div>
        <div className="font-mono tabular-nums text-xs font-black text-white">
          {concealAnswer ? (
            <span className="text-amber-300">
              {scaffold.label ||
                `${g.valorPosicional.centenas} (100) + ${g.valorPosicional.decenas} (10) + ${g.valorPosicional.unidades} (1) → ?`}
            </span>
          ) : (
            <>
              {um > 0 ? `${um} ${g.valorPosicional.abreviaturaUM} + ` : ''}
              {c} {g.valorPosicional.abreviaturaC} + {d} {g.valorPosicional.abreviaturaD} + {u} {g.valorPosicional.abreviaturaU} ={' '}
              <span className="text-amber-300">{formatNumberLocale(num, locale)}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'recta_salto') {
    const ocultar = scaffold.ocultar || 'fin';
    const fin = scaffold.op === 'suma' ? scaffold.inicio + scaffold.salto : scaffold.inicio - scaffold.salto;
    const isComp = typeof scaffold.ajuste === 'number' && scaffold.ajuste !== 0 && !(concealAnswer && ocultar === 'salto');
    const saltoRedondo = scaffold.salto + (scaffold.ajuste || 0);
    const intermedio =
      scaffold.op === 'suma' ? scaffold.inicio + saltoRedondo : scaffold.inicio - saltoRedondo;

    const step1Delta =
      scaffold.op === 'suma'
        ? isComp
          ? saltoRedondo
          : scaffold.salto
        : -(isComp ? saltoRedondo : scaffold.salto);
    const step2Delta = isComp ? fin - intermedio : 0;

    let xInicio = 64;
    let xInter = 276;
    let xFin = 276;

    if (!isComp) {
      if (scaffold.op === 'suma') {
        xInicio = 64;
        xFin = 276;
      } else {
        xFin = 64;
        xInicio = 276;
      }
    } else {
      const rawPts: { role: 'inicio' | 'inter' | 'fin'; val: number }[] = [
        { role: 'inicio', val: scaffold.inicio },
        { role: 'inter', val: intermedio },
        { role: 'fin', val: fin },
      ];
      const pts = [...rawPts].sort((a, b) => a.val - b.val);

      const slotCoords =
        pts[1].role === 'fin'
          ? pts[0].role === 'inter'
            ? [52, 138, 288]
            : [52, 202, 288]
          : [52, 170, 288];

      const posMap: Record<'inicio' | 'inter' | 'fin', number> = {
        inicio: 52,
        inter: 170,
        fin: 288,
      };
      pts.forEach((p, idx) => {
        posMap[p.role] = slotCoords[idx];
      });
      xInicio = posMap.inicio;
      xInter = posMap.inter;
      xFin = posMap.fin;
    }

    const buildArrowArc = (
      x1: number,
      y1: number,
      cx: number,
      cy: number,
      x2: number,
      y2: number,
      size = 6.5
    ) => {
      const dx = x2 - cx;
      const dy = y2 - cy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const px = -uy;
      const py = ux;
      const halfW = size * 0.56;
      const bx = x2 - ux * size;
      const by = y2 - uy * size;
      const endX = x2 - ux * (size * 0.65);
      const endY = y2 - uy * (size * 0.65);
      return {
        pathD: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
        points: `${x2.toFixed(1)},${y2.toFixed(1)} ${(bx + px * halfW).toFixed(1)},${(by + py * halfW).toFixed(1)} ${(bx - px * halfW).toFixed(1)},${(by - py * halfW).toFixed(1)}`,
      };
    };

    const axisY = 52;
    const xTarget1 = isComp ? xInter : xFin;
    const cx1 = (xInicio + xTarget1) / 2;
    const arc1Color = scaffold.op === 'suma' ? '#38bdf8' : '#fb7185';
    const arc1LabelColor = scaffold.op === 'suma' ? '#7dd3fc' : '#fda4af';
    const arc1 = buildArrowArc(xInicio, axisY - 5, cx1, 4, xTarget1, axisY - 5, 6.5);
    const defaultStep1Label = `${step1Delta >= 0 ? '+' : '−'}${formatNumberLocale(Math.abs(step1Delta), locale)}`;
    const step1Label =
      concealAnswer && ocultar === 'salto'
        ? scaffold.etiquetaSalto || (scaffold.op === 'suma' ? '+ ?' : '− ?')
        : scaffold.etiquetaSalto && !concealAnswer
        ? scaffold.etiquetaSalto
        : !isComp && scaffold.etiquetaSalto
        ? scaffold.etiquetaSalto
        : defaultStep1Label;

    const cx2 = (xInter + xFin) / 2;
    const arc2 = isComp ? buildArrowArc(xInter, axisY + 5, cx2, 74, xFin, axisY + 5, 6) : null;
    const step2Label = `${step2Delta >= 0 ? '+' : '−'}${formatNumberLocale(Math.abs(step2Delta), locale)}`;

    const inicioText =
      concealAnswer && ocultar === 'inicio'
        ? '?'
        : scaffold.etiquetaInicio || formatNumberLocale(scaffold.inicio, locale);
    const finText =
      concealAnswer && ocultar === 'fin'
        ? '?'
        : scaffold.etiquetaFin || formatNumberLocale(fin, locale);

    return (
      <svg viewBox="0 0 340 96" className="w-full h-24 bg-slate-950 rounded-xl border border-slate-800">
        <line x1={18} y1={axisY} x2={322} y2={axisY} stroke="#64748b" strokeWidth={2} />
        <polygon points={`12,${axisY} 20,${axisY - 4} 20,${axisY + 4}`} fill="#64748b" />
        <polygon points={`328,${axisY} 320,${axisY - 4} 320,${axisY + 4}`} fill="#64748b" />

        <path d={arc1.pathD} fill="none" stroke={arc1Color} strokeWidth={2.2} />
        <polygon points={arc1.points} fill={arc1Color} />
        <text x={cx1} y={18} textAnchor="middle" fill={arc1LabelColor} fontSize={10.5} fontWeight="bold">
          {step1Label}
        </text>

        {isComp && arc2 && (
          <>
            <path d={arc2.pathD} fill="none" stroke="#fbbf24" strokeWidth={2} strokeDasharray="3 2" />
            <polygon points={arc2.points} fill="#fbbf24" />
            <text x={cx2} y={89} textAnchor="middle" fill="#fde68a" fontSize={10} fontWeight="bold">
              {step2Label}
            </text>
            <circle cx={xInter} cy={axisY} r={4.5} fill="#fbbf24" />
            <text x={xInter} y={76} textAnchor="middle" fill="#fde68a" fontSize={10} fontWeight="bold">
              {formatNumberLocale(intermedio, locale)}
            </text>
          </>
        )}

        <circle cx={xInicio} cy={axisY} r={4.5} fill="#38bdf8" />
        <text x={xInicio} y={76} textAnchor="middle" fill="#cbd5e1" fontSize={10} fontWeight="bold">
          {inicioText}
        </text>

        <circle cx={xFin} cy={axisY} r={4.5} fill="#34d399" />
        <text x={xFin} y={76} textAnchor="middle" fill="#6ee7b7" fontSize={10.5} fontWeight="bold">
          {finText}
        </text>
      </svg>
    );
  }

  if (scaffold.kind === 'fraccion') {
    const den = Math.max(2, scaffold.denominador);
    const num = Math.max(0, Math.min(den, scaffold.numerador));
    const pct = Math.round((num / den) * 100);
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
        <div className="flex gap-1 h-7">
          {Array.from({ length: den }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 rounded border ${
                i < num ? 'bg-amber-400 border-amber-200' : 'bg-slate-900 border-slate-700'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs font-mono tabular-nums font-bold text-slate-200">
          {concealAnswer ? (
            scaffold.ocultarEtiquetas ? (
              <span className="text-amber-300">
                {scaffold.etiqueta || `${t('cpa.fractions.numerator')} / ${t('cpa.fractions.denominator')} → ?`}
              </span>
            ) : (
              <>
                <span>{t('cpa.fractions.denominator')}: <strong className="text-cyan-300">{den}</strong></span>
                <span className="text-amber-300">{scaffold.etiqueta || `${t('cpa.fractions.numerator')}: ${num}`}</span>
              </>
            )
          ) : (
            <>
              <span>
                {g.rectaOperaciones.fraccion}: <strong className="text-amber-300">{num}/{den}</strong>
              </span>
              <span>{g.rectaOperaciones.decimal}: {formatNumberLocale(Number((num / den).toFixed(2)), locale, 2)}</span>
              <span className="text-emerald-300">{pct}%</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'reloj') {
    const minAngle = (scaffold.minuto / 60) * 360;
    const hourAngle = ((scaffold.hora % 12) / 12) * 360 + (scaffold.minuto / 60) * 30;
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-center gap-4">
        <svg viewBox="0 0 100 100" className="w-16 h-16 shrink-0">
          <circle cx={50} cy={50} r={44} fill="#0f172a" stroke="#fbbf24" strokeWidth={3} />
          {Array.from({ length: 12 }).map((_, idx) => {
            const ang = (idx * 30 * Math.PI) / 180;
            const x1 = 50 + 36 * Math.sin(ang);
            const y1 = 50 - 36 * Math.cos(ang);
            const x2 = 50 + 41 * Math.sin(ang);
            const y2 = 50 - 41 * Math.cos(ang);
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={idx % 3 === 0 ? '#fde68a' : '#64748b'}
                strokeWidth={idx % 3 === 0 ? 2 : 1.2}
                strokeLinecap="round"
              />
            );
          })}
          {!scaffold.ocultarManecillas && (
            <>
              <line
                x1={50}
                y1={50}
                x2={50 + 22 * Math.sin((hourAngle * Math.PI) / 180)}
                y2={50 - 22 * Math.cos((hourAngle * Math.PI) / 180)}
                stroke="#fbbf24"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <line
                x1={50}
                y1={50}
                x2={50 + 32 * Math.sin((minAngle * Math.PI) / 180)}
                y2={50 - 32 * Math.cos((minAngle * Math.PI) / 180)}
                stroke="#38bdf8"
                strokeWidth={2}
                strokeLinecap="round"
              />
            </>
          )}
          <circle cx={50} cy={50} r={3} fill="#ffffff" />
        </svg>
        <div className="font-mono tabular-nums text-xs sm:text-sm font-black text-cyan-300">
          {concealAnswer
            ? scaffold.etiquetaPista || `${t('cpa.clock.hours')} · ${t('cpa.clock.minutes')}`
            : scaffold.textoHora ||
              `${String(scaffold.hora).padStart(2, '0')}:${String(scaffold.minuto).padStart(2, '0')}`}
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'geometria_grid') {
    const figura = scaffold.figura || 'rectangulo';
    const bVal = Math.max(1, scaffold.base);
    const hVal = Math.max(1, scaffold.altura);
    const canGrid = figura === 'rectangulo' && Number.isInteger(bVal) && Number.isInteger(hVal) && bVal <= 10 && hVal <= 10;

    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        {figura === 'prisma' ? (
          <svg viewBox="0 0 116 74" className="w-24 h-16 shrink-0" aria-hidden="true">
            <polygon points="18,22 68,22 88,10 38,10" fill="#10b981" fillOpacity={0.35} stroke="#34d399" strokeWidth={1.8} />
            <polygon points="68,22 88,10 88,46 68,58" fill="#059669" fillOpacity={0.55} stroke="#34d399" strokeWidth={1.8} />
            <rect x={18} y={22} width={50} height={36} fill="#34d399" fillOpacity={0.28} stroke="#38bdf8" strokeWidth={2} />
            <text x={43} y={69} textAnchor="middle" fill="#cbd5e1" fontSize={8} fontWeight="bold">{bVal} {scaffold.unidad}</text>
            <text x={96} y={36} fill="#6ee7b7" fontSize={8} fontWeight="bold">{hVal}</text>
            {typeof scaffold.fondo === 'number' && (
              <text x={82} y={14} fill="#7dd3fc" fontSize={8} fontWeight="bold">{scaffold.fondo}</text>
            )}
          </svg>
        ) : figura === 'triangulo' ? (
          <svg viewBox="0 0 120 74" className="w-24 h-16 shrink-0" aria-hidden="true">
            <rect x={14} y={10} width={76} height={46} fill="none" stroke="#334155" strokeDasharray="3 2" strokeWidth={1.2} />
            <polygon points="14,56 90,56 52,10" fill="#10b981" fillOpacity={0.45} stroke="#38bdf8" strokeWidth={2} />
            <line x1={52} y1={10} x2={52} y2={56} stroke="#fbbf24" strokeDasharray="3 2" strokeWidth={1.6} />
            <text x={52} y={68} textAnchor="middle" fill="#cbd5e1" fontSize={8.5} fontWeight="bold">{bVal} {scaffold.unidad}</text>
            <text x={96} y={36} fill="#fde68a" fontSize={8.5} fontWeight="bold">h:{hVal}</text>
          </svg>
        ) : canGrid ? (
          <div
            className="grid gap-0.5 p-1 rounded border-2 border-cyan-400"
            style={{ gridTemplateColumns: `repeat(${bVal}, ${bVal > 7 || hVal > 7 ? 10 : 13}px)` }}
          >
            {Array.from({ length: bVal * hVal }).map((_, i) => (
              <div
                key={i}
                className={`${bVal > 7 || hVal > 7 ? 'w-2.5 h-2.5' : 'w-3 h-3'} rounded-xs ${
                  scaffold.esPerimetro ? 'bg-emerald-500/35 border border-emerald-400/45' : 'bg-emerald-500/80 border border-emerald-200/70'
                }`}
              />
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 124 72" className="w-24 h-16 shrink-0" aria-hidden="true">
            {(() => {
              const maxSide = Math.max(bVal, hVal);
              const rw = Math.max(24, Math.round((bVal / maxSide) * 76));
              const rh = Math.max(20, Math.round((hVal / maxSide) * 44));
              const rx = 14 + (76 - rw) / 2;
              const ry = 8 + (44 - rh) / 2;
              return (
                <>
                  <rect
                    x={rx}
                    y={ry}
                    width={rw}
                    height={rh}
                    fill={scaffold.esPerimetro ? 'rgba(16,185,129,0.18)' : 'rgba(16,185,129,0.45)'}
                    stroke="#38bdf8"
                    strokeWidth={2.2}
                    rx={2}
                  />
                  <text x={rx + rw / 2} y={ry + rh + 12} textAnchor="middle" fill="#cbd5e1" fontSize={8.5} fontWeight="bold">
                    {bVal} {scaffold.unidad}
                  </text>
                  <text x={rx + rw + 5} y={ry + rh / 2 + 3} fill="#7dd3fc" fontSize={8.5} fontWeight="bold">
                    {hVal}
                  </text>
                </>
              );
            })()}
          </svg>
        )}

        <div className="text-xs font-mono tabular-nums space-y-0.5 text-slate-200">
          {concealAnswer ? (
            figura === 'prisma' ? (
              <div>
                <strong className="text-cyan-300">
                  {bVal} {scaffold.unidad} · {hVal} {scaffold.unidad}
                  {typeof scaffold.fondo === 'number' ? ` · ${scaffold.fondo} ${scaffold.unidad}` : ''}
                </strong>
              </div>
            ) : figura === 'triangulo' ? (
              <div>
                <strong className="text-cyan-300">
                  {t('cpa.geometry.base')}: {bVal} {scaffold.unidad} · {t('cpa.geometry.height')}: {hVal} {scaffold.unidad}
                </strong>{' '}
                ({g.geometriaMedida.area})
              </div>
            ) : (
              <div>
                <strong className="text-cyan-300">
                  {bVal} {scaffold.unidad} · {hVal} {scaffold.unidad}
                </strong>{' '}
                ({scaffold.esPerimetro ? g.geometriaMedida.perimetro : `${g.geometriaMedida.area} · ${g.geometriaMedida.perimetro}`})
              </div>
            )
          ) : figura === 'prisma' ? (
            <div>
              Vol: <strong className="text-emerald-300">{bVal * hVal * (scaffold.fondo ?? 1)} {scaffold.unidad}³</strong>
            </div>
          ) : figura === 'triangulo' ? (
            <div>
              {g.geometriaMedida.area}: <strong className="text-emerald-300">{(bVal * hVal) / 2} {scaffold.unidad}²</strong>
            </div>
          ) : (
            <>
              <div>
                {g.geometriaMedida.area}: <strong className="text-emerald-300">{bVal * hVal} {scaffold.unidad}²</strong>
              </div>
              <div>
                {g.geometriaMedida.perimetro}: <strong className="text-cyan-300">{2 * (bVal + hVal)} {scaffold.unidad}</strong>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'cuadricula_100') {
    const total = Math.max(0, Math.min(100, Math.round(scaffold.cantidad)));
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3">
        <svg viewBox="0 0 110 110" className="w-16 h-16 shrink-0 rounded border border-slate-700" aria-hidden="true">
          {Array.from({ length: 100 }).map((_, idx) => {
            const col = idx % 10;
            const row = Math.floor(idx / 10);
            const filled = idx < total;
            return (
              <rect
                key={idx}
                x={col * 11}
                y={row * 11}
                width={10}
                height={10}
                rx={1}
                fill={filled ? '#38bdf8' : '#0f172a'}
                stroke={filled ? '#7dd3fc' : '#334155'}
                strokeWidth={0.7}
              />
            );
          })}
        </svg>
        <div className="text-xs font-mono tabular-nums font-bold text-slate-200 space-y-1">
          {concealAnswer ? (
            <span className="text-amber-300">{scaffold.etiqueta || '10 × 10 = 100'}</span>
          ) : (
            <>
              <div className="text-cyan-300">{total} / 100</div>
              <div className="text-emerald-300">
                {formatNumberLocale(Number((total / 100).toFixed(2)), locale, 2)} · {total}%
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'tangram') {
    const pts = getTangramPiecePoints(scaffold.formaTipo, 0.72);
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 shrink-0">
          <svg viewBox="-42 -42 84 84" className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700" aria-hidden="true">
            <polygon
              points={pts}
              transform={`rotate(${scaffold.rotacionObjetivo})`}
              fill="rgba(255,255,255,0.14)"
              stroke="#fbbf24"
              strokeWidth={2}
              strokeDasharray="4 2"
            />
          </svg>
          <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
          <svg viewBox="-42 -42 84 84" className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700" aria-hidden="true">
            <polygon
              points={pts}
              transform={`rotate(${scaffold.rotacionInicial})`}
              fill={scaffold.formaColor || '#3b82f6'}
              fillOpacity={0.9}
              stroke="#ffffff"
              strokeWidth={1.8}
            />
          </svg>
        </div>
        <div className="text-[11px] font-mono font-bold text-slate-200 leading-snug">
          <div className="text-amber-300">{scaffold.formaNombre}</div>
          <div className="text-cyan-300">
            {scaffold.hideDegrees
              ? pick({
                  es: 'Gira hasta encajar con la silueta',
                  eu: 'Biratu siluetan ahokatu arte',
                  ca: 'Gira fins encaixar amb la silueta',
                  gl: 'Xira ata encaixar coa silueta',
                })
              : `${scaffold.rotacionInicial}° → ${scaffold.rotacionObjetivo}°`}
          </div>
        </div>
      </div>
    );
  }

  if (scaffold.kind === 'medida_equivalencia') {
    const izqText = concealAnswer && scaffold.ocultarIzq ? '?' : scaffold.valIzq;
    const derText = concealAnswer && !scaffold.ocultarIzq ? '?' : scaffold.valDer;
    return (
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-3 text-xs font-mono tabular-nums">
        <span className="text-slate-400">{scaffold.etiqueta}</span>
        <span className="font-black text-white">
          <span className={concealAnswer && scaffold.ocultarIzq ? 'text-amber-300' : 'text-cyan-300'}>{izqText}</span> ={' '}
          <span className={concealAnswer && !scaffold.ocultarIzq ? 'text-amber-300' : 'text-emerald-300'}>{derText}</span>
        </span>
      </div>
    );
  }

  if (scaffold.kind === 'ideal_diagram') {
    const et = scaffold.etiquetas;
    if (scaffold.esquema === 'barras_grupos_iguales' && typeof et.gruposCount === 'number' && et.gruposCount >= 2) {
      const count = Math.min(12, Math.round(et.gruposCount));
      const boxLabel = et.parteB || et.parteA || '1 grupo';
      const rows = count <= 5 ? 1 : 2;
      const cols = rows === 1 ? count : Math.ceil(count / 2);
      const gapX = cols >= 5 ? 4 : 5;
      const gapY = 4;
      const boxW = (252 - (cols - 1) * gapX) / cols;
      const boxH = rows === 1 ? 30 : 18;
      const startY = rows === 1 ? 37 : 34;
      const words = boxLabel.includes(' ') && boxW < 62 ? boxLabel.split(' ') : null;
      const line1 = words ? words[0] : boxLabel;
      const line2 = words ? words.slice(1).join(' ') : null;
      return (
        <svg viewBox="0 0 280 78" className="w-full h-22 bg-slate-950 rounded-xl border border-slate-800 p-1">
          <rect x={14} y={6} width={252} height={22} rx={5} fill="#312e81" stroke="#818cf8" strokeWidth={1.5} />
          <text x={140} y={21} textAnchor="middle" fill="#e0e7ff" fontSize={9.5} fontWeight="bold">
            {et.total || 'Total'}
          </text>
          {Array.from({ length: count }).map((_, idx) => {
            const row = rows === 1 ? 0 : Math.floor(idx / cols);
            const col = rows === 1 ? idx : idx % cols;
            const itemsInThisRow = rows === 1 ? count : row === 0 ? cols : count - cols;
            const rowW = itemsInThisRow * boxW + (itemsInThisRow - 1) * gapX;
            const rowStartX = 14 + (252 - rowW) / 2;
            const bx = rowStartX + col * (boxW + gapX);
            const by = startY + row * (boxH + gapY);
            const cx = bx + boxW / 2;
            return (
              <g key={idx}>
                <rect x={bx} y={by} width={boxW} height={boxH} rx={4} fill="#4c1d95" stroke="#c084fc" strokeWidth={1.2} />
                {line2 ? (
                  <>
                    <text x={cx} y={by + (rows === 1 ? 13 : 8.5)} textAnchor="middle" fill="#f3e8ff" fontSize={rows === 1 ? 8 : 6.8} fontWeight="bold">
                      {line1}
                    </text>
                    <text x={cx} y={by + (rows === 1 ? 23 : 15)} textAnchor="middle" fill="#e9d5ff" fontSize={rows === 1 ? 7 : 6} fontWeight="bold">
                      {line2}
                    </text>
                  </>
                ) : (
                  <text x={cx} y={by + boxH / 2 + 3} textAnchor="middle" fill="#f3e8ff" fontSize={rows === 1 ? 8.5 : 7} fontWeight="bold">
                    {line1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 280 76" className="w-full h-20 bg-slate-950 rounded-xl border border-slate-800 p-1">
        <rect x={14} y={10} width={252} height={22} rx={5} fill="#312e81" stroke="#818cf8" strokeWidth={1.5} />
        <text x={140} y={24} textAnchor="middle" fill="#e0e7ff" fontSize={9.5} fontWeight="bold">
          {et.total || 'Total'}
        </text>
        <rect x={14} y={40} width={122} height={24} rx={5} fill="#065f46" stroke="#34d399" strokeWidth={1.5} />
        <text x={75} y={55} textAnchor="middle" fill="#d1fae5" fontSize={9} fontWeight="bold">
          {et.parteA || 'Parte A'}
        </text>
        <rect x={144} y={40} width={122} height={24} rx={5} fill="#78350f" stroke="#fbbf24" strokeWidth={1.5} />
        <text x={205} y={55} textAnchor="middle" fill="#fef3c7" fontSize={9} fontWeight="bold">
          {et.parteB || 'Parte B'}
        </text>
      </svg>
    );
  }

  const displayText = concealAnswer
    ? scaffold.pista || `${scaffold.resumen.split(/[=→]/)[0].trim()} = ?`
    : scaffold.resumen;

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-cyan-200 font-bold">
      {displayText}
    </div>
  );
};

export const AdaptiveScaffoldPanel: React.FC<{
  session: MissionSessionState<unknown>;
  scaffold?: CpaScaffoldSpec;
  onRequestHint?: () => void;
}> = ({ session, scaffold, onRequestHint }) => {
  const { locale, pick, t } = useTranslation();
  if (!scaffold) return null;
  const level = session.adaptive.scaffoldingLevel;
  const levelMeta = getAdaptiveLevelMeta(locale);

  // Nivel 1 (o pista recién activada): muestra automáticamente el apoyo visual CPA integrado
  if (level === 1 || session.adaptive.currentHintUsed) {
    return (
      <div className="rounded-xl sm:rounded-2xl border border-amber-400/40 bg-amber-950/25 p-2 sm:p-3.5 space-y-1.5 sm:space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-black text-amber-200">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
            <span>{t('mastery.visualHintActive')} · {levelMeta[1].label}</span>
          </span>
          <span className="hidden sm:inline text-[11px] font-mono text-amber-300/80">
            {pick({
              es: '2 aciertos para subir a Nivel 2',
              eu: '2 asmatze 2. mailara igotzeko',
              ca: '2 encerts per pujar a Nivell 2',
              gl: '2 acertos para subir a Nivel 2',
            })}
          </span>
        </div>
        <CpaMiniSvg scaffold={scaffold} concealAnswer />
      </div>
    );
  }

  // Nivel 2: el apoyo visual permanece oculto tras botón opcional
  if (level === 2 && onRequestHint) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 shrink-0">
        <span className="text-[11px] text-slate-400 truncate">
          {pick({
            es: '¿Necesitas una pista visual?',
            eu: 'Pista bisuala behar duzu?',
            ca: 'Necessites una pista visual?',
            gl: 'Necesitas unha pista visual?',
          })}
        </span>
        <button
          type="button"
          onClick={onRequestHint}
          className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5 text-cyan-300" />
          <span>{t('mastery.showVisualHint')}</span>
        </button>
      </div>
    );
  }

  // Nivel 3: aviso motivador hacia Dominio Rápido
  if (level === 3) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-violet-500/35 bg-violet-950/25 px-2.5 py-1.5 text-[11px] sm:text-xs shrink-0">
        <span className="inline-flex items-center gap-1.5 font-bold text-violet-200 truncate">
          <Zap className="w-3.5 h-3.5 text-violet-300 shrink-0" />
          <span className="truncate">{levelMeta[3].label} · {levelMeta[3].sublabel}</span>
        </span>
        <span className="font-mono tabular-nums text-[11px] font-black text-violet-300 shrink-0">
          {Math.min(4, session.adaptive.level3CorrectStreak)}/4
        </span>
      </div>
    );
  }

  return null;
};

export const CpaErrorScaffoldCard: React.FC<{
  isCorrect: boolean;
  explanation: string;
  scaffold?: CpaScaffoldSpec;
  requeuedVariant: boolean;
  onNext: () => void;
  nextLabel: string;
  compact?: boolean;
}> = ({ isCorrect, explanation, scaffold, requeuedVariant, onNext, nextLabel, compact = false }) => {
  const { pick, t } = useTranslation();
  return (
    <div
      className={`rounded-2xl border-2 p-2.5 sm:p-3.5 space-y-2 shrink-0 ${
        isCorrect
          ? 'oculux-success-flash bg-emerald-500/12 border-emerald-500/60'
          : 'oculux-error-shake bg-rose-500/12 border-rose-500/65'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-black">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-emerald-600">{t('common.correct')}</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="text-rose-500">
                  {pick({
                    es: 'Revisa el esquema visual',
                    eu: 'Berrikusi eskema bisuala',
                    ca: 'Revisa l’esquema visual',
                    gl: 'Revisa o esquema visual',
                  })}
                </span>
              </>
            )}
          </div>
          <p
            className={`leading-snug font-semibold ${compact ? 'text-xs line-clamp-2' : 'text-xs sm:text-sm'}`}
            style={{ color: 'var(--stage-text, #f8fafc)' }}
          >
            {explanation}
          </p>
        </div>
        <button
          type="button"
          onClick={onNext}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 active:translate-y-0.5 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap transition-transform"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {!isCorrect && !compact && scaffold && <CpaMiniSvg scaffold={scaffold} />}

      {!isCorrect && requeuedVariant && (
        <div
          className="flex items-center gap-1.5 text-[11px] font-bold rounded-xl px-2.5 py-1 bg-amber-500/15 border border-amber-500/40"
          style={{ color: 'var(--stage-text, #fef3c7)' }}
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="line-clamp-1">
            {pick({
              es: 'Se añadirá una variante de refuerzo más adelante.',
              eu: 'Indartze-aldaera bat gehituko da aurrerago.',
              ca: 'S’afegirà una variant de reforç més endavant.',
              gl: 'Engadirase unha variante de reforzo máis adiante.',
            })}
          </span>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 3. RESUMEN DE CONSOLIDACIÓN Y CRITERIO DE DOMINIO
// ============================================================================
export const MasterySummaryCard: React.FC<{
  summary: MissionMasterySummary;
  tituloMision: string;
  hasNextMission: boolean;
  onPracticeFocused: (focusErrors: MissionMasterySummary['errorsDetected']) => void;
  onReplayFresh: () => void;
  onNextMission?: () => void;
  onBackToMap: () => void;
}> = ({
  summary,
  tituloMision,
  hasNextMission,
  onPracticeFocused,
  onReplayFresh,
  onNextMission,
  onBackToMap,
}) => {
  const { locale, pick, t } = useTranslation();
  const { mastered } = summary;
  const levelMeta = getAdaptiveLevelMeta(locale);
  const errorLabels = getConceptualErrorLabels(locale);

  return (
    <div className="oculux-challenge-enter py-2 sm:py-4 space-y-3 sm:space-y-4 max-w-3xl mx-auto text-center w-full overflow-y-auto max-h-full pr-1">
      <div
        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl mx-auto flex items-center justify-center border-2 ${
          mastered
            ? 'bg-amber-400/20 border-amber-400 text-amber-500'
            : 'bg-sky-500/15 border-sky-400 text-sky-500'
        }`}
      >
        {mastered ? <Trophy className="w-6 h-6 sm:w-7 sm:h-7" /> : <Target className="w-6 h-6 sm:w-7 sm:h-7" />}
      </div>

      <div className="space-y-1">
        <span
          className={`text-xs font-black uppercase tracking-wider ${
            mastered ? 'text-amber-500' : 'text-sky-500'
          }`}
        >
          {mastered
            ? t('mastery.completedTitle')
            : pick({
                es: 'En Progreso · Necesita Consolidación',
                eu: 'Garapenean · Finkatzea Behar Du',
                ca: 'En Progrés · Necessita Consolidació',
                gl: 'En Progreso · Necesita Consolidación',
              })}
        </span>
        <h4
          className="text-xl sm:text-2xl font-black"
          style={{ color: 'var(--stage-text, #ffffff)' }}
        >
          {mastered ? `${t('mastery.completedTitle')} (${tituloMision})` : `${tituloMision}`}
        </h4>
        <p
          className="text-xs sm:text-sm max-w-lg mx-auto"
          style={{ color: 'var(--stage-muted, #cbd5e1)' }}
        >
          {mastered
            ? pick({
                es: `Has superado el objetivo del ${summary.minMasteryPct}% sin errores pendientes al finalizar.`,
                eu: `%${summary.minMasteryPct}(e)ko helburua gainditu duzu amaieran akatsik gabe.`,
                ca: `Has superat l’objectiu del ${summary.minMasteryPct}% sense errors pendents en acabar.`,
                gl: `Superaches o obxectivo do ${summary.minMasteryPct}% sen erros pendentes ao rematar.`,
              })
            : pick({
                es: `Para dominar la misión necesitas al menos un ${summary.minMasteryPct}% de precisión y 0 errores sin corregir.`,
                eu: `Misioa menderatzeko gutxienez %${summary.minMasteryPct}(e)ko zehaztasuna eta 0 akats behar dituzu.`,
                ca: `Per dominar la missió necessites com a mínim un ${summary.minMasteryPct}% de precisió i 0 errors pendents.`,
                gl: `Para dominar a misión necesitas polo menos un ${summary.minMasteryPct}% de precisión e 0 erros sen corrixir.`,
              })}
        </p>
      </div>

      {/* KPIs numéricos tabulares */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-left">
        <div className="oculux-stage-card p-2.5 sm:p-3">
          <span className="text-[11px] block" style={{ color: 'var(--stage-muted, #94a3b8)' }}>
            {pick({ es: 'Acierto 1.ª', eu: '1.ean asmatuak', ca: 'Encert 1a', gl: 'Acerto 1.ª' })}
          </span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-emerald-500">
            {summary.firstTryCorrect}/{summary.baseCount}
          </span>
        </div>
        <div className="oculux-stage-card p-2.5 sm:p-3">
          <span className="text-[11px] block" style={{ color: 'var(--stage-muted, #94a3b8)' }}>
            {pick({ es: 'Corregidos', eu: 'Zuzenduak', ca: 'Corregits', gl: 'Corrixidos' })}
          </span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-amber-500">
            {summary.correctedCount}
          </span>
        </div>
        <div className="oculux-stage-card p-2.5 sm:p-3">
          <span className="text-[11px] block" style={{ color: 'var(--stage-muted, #94a3b8)' }}>
            {t('mastery.accuracyLabel')}
          </span>
          <span
            className={`text-lg sm:text-xl font-black font-mono tabular-nums ${
              summary.accuracyPct >= summary.minMasteryPct ? 'text-emerald-500' : 'text-rose-500'
            }`}
          >
            {summary.accuracyPct}%
          </span>
        </div>
        <div className="oculux-stage-card p-2.5 sm:p-3">
          <span className="text-[11px] block" style={{ color: 'var(--stage-muted, #94a3b8)' }}>
            {pick({ es: 'Mejor Racha', eu: 'Bolada Onena', ca: 'Millor Ratxa', gl: 'Mellor Racha' })}
          </span>
          <span className="text-lg sm:text-xl font-black font-mono tabular-nums text-sky-500">
            {summary.bestStreak}
          </span>
        </div>
      </div>

      {/* Desglose adaptativo Nivel 1 / 2 / 3 */}
      <div className="oculux-stage-card p-3 sm:p-4 text-left space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black" style={{ color: 'var(--stage-text, #e2e8f0)' }}>
            {pick({
              es: 'Trayectoria Adaptativa en la Misión',
              eu: 'Misioaren Ibilbide Moldagarria',
              ca: 'Trajectòria Adaptativa en la Missió',
              gl: 'Traxectoria Adaptativa na Misión',
            })}
          </span>
          {summary.fastMasteryEarned && (
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-500">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{t('mastery.fastMasteryBadge')} ({summary.baseCount})</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
          <div className="oculux-stage-subcard rounded-xl p-2">
            <span className="text-[10px] text-amber-500 font-bold block">{levelMeta[1].label}</span>
            <strong className="text-sm sm:text-base">{summary.adaptiveBreakdown.nivel1Pct}%</strong>
          </div>
          <div className="oculux-stage-subcard rounded-xl p-2">
            <span className="text-[10px] text-sky-500 font-bold block">{levelMeta[2].label}</span>
            <strong className="text-sm sm:text-base">{summary.adaptiveBreakdown.nivel2Pct}%</strong>
          </div>
          <div className="oculux-stage-subcard rounded-xl p-2">
            <span className="text-[10px] text-indigo-500 font-bold block">{levelMeta[3].label}</span>
            <strong className="text-sm sm:text-base">{summary.adaptiveBreakdown.nivel3Pct}%</strong>
          </div>
        </div>
      </div>

      {!mastered && summary.errorsDetected.length > 0 && (
        <div className="oculux-stage-card p-3 text-left space-y-1.5">
          <span className="text-xs font-black text-amber-500 block">
            {pick({
              es: 'Focos detectados para consolidar:',
              eu: 'Finkatzeko antzemandako puntuak:',
              ca: 'Focus detectats per consolidar:',
              gl: 'Focos detectados para consolidar:',
            })}
          </span>
          <div className="space-y-1">
            {summary.errorsDetected.map((err) => {
              const info = errorLabels[err];
              return (
                <div key={err} className="text-xs" style={{ color: 'var(--stage-text, #e2e8f0)' }}>
                  <strong>{info.nombre}:</strong> {info.recomendacionDocente}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {mastered && summary.adaptiveGrading.notaCriterial < 8.0 && (
        <div className="rounded-2xl bg-amber-500/15 border border-amber-500/40 p-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-left">
          <div className="space-y-0.5">
            <span className="text-xs font-black text-amber-500 block">
              {t('mastery.completedExplorerTitle')}
            </span>
            <p className="text-xs" style={{ color: 'var(--stage-muted, #cbd5e1)' }}>
              {t('mastery.completedExplorerSub')}
            </p>
          </div>
          <button
            type="button"
            onClick={onReplayFresh}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>{t('mastery.autonomousButton')}</span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        {!mastered && (
          <button
            type="button"
            onClick={() => onPracticeFocused(summary.errorsDetected)}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Target className="w-4 h-4" />
            <span>
              {pick({
                es: 'Practicar tanda enfocada en fallos',
                eu: 'Landu akatsetan zentratutako txanda',
                ca: 'Practicar tanda enfocada en errors',
                gl: 'Practicar quenda enfocada en fallos',
              })}
            </span>
          </button>
        )}

        {mastered && hasNextMission && onNextMission && (
          <button
            type="button"
            onClick={onNextMission}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 border border-emerald-700 border-b-4 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>{t('mastery.nextMission')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onReplayFresh}
          className="oculux-stage-option min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t('common.replay')}</span>
        </button>

        <button
          type="button"
          onClick={onBackToMap}
          className="oculux-stage-option min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('mastery.backToMap')}</span>
        </button>
      </div>
    </div>
  );
};
