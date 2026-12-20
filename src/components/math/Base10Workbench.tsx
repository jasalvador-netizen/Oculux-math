import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Minus,
  RotateCcw,
  Trash2,
  Sparkles,
  ArrowRightLeft,
  Check,
} from 'lucide-react';
import { formatNumberLocale, getMathGlossary, useTranslation } from '../../i18n';
import { gameAudio } from '../../utils/gameAudioAndEffects';
import { CustomWorkbenchPromptBar } from './CustomWorkbenchPromptBar';

type BlockKind = 'um' | 'c' | 'd' | 'u';
type WorkbenchMode = 'suma' | 'resta' | 'cuanto_falta';

interface PlaceCounts {
  um: number;
  c: number;
  d: number;
  u: number;
}

interface SumandoGroup extends PlaceCounts {
  id: number;
}

interface RestaBlock {
  id: string;
  kind: BlockKind;
  crossed: boolean;
}

interface Base10WorkbenchProps {
  resetKey?: string | number;
  iconOnlyActions?: boolean;
  guidedPrompt?: string;
  guidedTarget?: number | string;
  guidedUnit?: string;
  guidedHint?: string;
}

const EMPTY_COUNTS: PlaceCounts = { um: 0, c: 0, d: 0, u: 0 };

const SUMANDO_STYLES = [
  {
    border: 'border-cyan-400/60',
    bg: 'bg-cyan-950/35',
    badge: 'bg-cyan-500 text-slate-950',
    text: 'text-cyan-300',
    ring: 'ring-2 ring-cyan-300',
    tagBg: 'bg-cyan-400 text-slate-950',
  },
  {
    border: 'border-amber-400/60',
    bg: 'bg-amber-950/30',
    badge: 'bg-amber-400 text-slate-950',
    text: 'text-amber-300',
    ring: 'ring-2 ring-amber-300',
    tagBg: 'bg-amber-300 text-slate-950',
  },
  {
    border: 'border-rose-400/60',
    bg: 'bg-rose-950/30',
    badge: 'bg-rose-400 text-slate-950',
    text: 'text-rose-300',
    ring: 'ring-2 ring-rose-300',
    tagBg: 'bg-rose-300 text-slate-950',
  },
  {
    border: 'border-emerald-400/60',
    bg: 'bg-emerald-950/30',
    badge: 'bg-emerald-400 text-slate-950',
    text: 'text-emerald-300',
    ring: 'ring-2 ring-emerald-300',
    tagBg: 'bg-emerald-300 text-slate-950',
  },
];

const KIND_ORDER: Record<BlockKind, number> = {
  um: 0,
  c: 1,
  d: 2,
  u: 3,
};

function totalValueOf(counts: PlaceCounts): number {
  return counts.um * 1000 + counts.c * 100 + counts.d * 10 + counts.u;
}

function hasAnyBlocks(counts: PlaceCounts): boolean {
  return counts.um + counts.c + counts.d + counts.u > 0;
}

function regroupStepInCounts(
  counts: PlaceCounts,
  fromKind: 'c' | 'd' | 'u'
): PlaceCounts {
  if (counts[fromKind] < 10) return counts;
  const toKind: BlockKind = fromKind === 'u' ? 'd' : fromKind === 'd' ? 'c' : 'um';
  return {
    ...counts,
    [fromKind]: counts[fromKind] - 10,
    [toKind]: counts[toKind] + 1,
  };
}

function ungroupStepInCounts(
  counts: PlaceCounts,
  fromKind: 'um' | 'c' | 'd'
): PlaceCounts {
  if (counts[fromKind] < 1) return counts;
  const toKind: BlockKind = fromKind === 'um' ? 'c' : fromKind === 'c' ? 'd' : 'u';
  return {
    ...counts,
    [fromKind]: counts[fromKind] - 1,
    [toKind]: counts[toKind] + 10,
  };
}

export const Base10Workbench: React.FC<Base10WorkbenchProps> = ({
  resetKey,
  iconOnlyActions = false,
  guidedPrompt,
  guidedTarget,
  guidedUnit,
  guidedHint,
}) => {
  const { locale, t, pick } = useTranslation();
  const glossary = getMathGlossary(locale);

  const [mode, setMode] = useState<WorkbenchMode>('suma');

  // Modo Suma
  const [addends, setAddends] = useState<SumandoGroup[]>([
    { id: 1, ...EMPTY_COUNTS },
    { id: 2, ...EMPTY_COUNTS },
  ]);
  const [showRegrouped, setShowRegrouped] = useState<boolean>(false);
  const nextGroupIdRef = useRef<number>(3);

  // Modo Resta / Tachar
  const [restaBlocks, setRestaBlocks] = useState<RestaBlock[]>([]);
  const nextBlockUidRef = useRef<number>(1);

  // Modo Resta / Cuánto falta (Comparación)
  const [cmpHave, setCmpHave] = useState<PlaceCounts>({ ...EMPTY_COUNTS });
  const [cmpGoal, setCmpGoal] = useState<PlaceCounts>({ ...EMPTY_COUNTS });
  const [cmpAdd, setCmpAdd] = useState<PlaceCounts>({ ...EMPTY_COUNTS });

  useEffect(() => {
    setAddends([
      { id: 1, ...EMPTY_COUNTS },
      { id: 2, ...EMPTY_COUNTS },
    ]);
    setShowRegrouped(false);
    nextGroupIdRef.current = 3;
    setRestaBlocks([]);
    nextBlockUidRef.current = 1;
    setCmpHave({ ...EMPTY_COUNTS });
    setCmpGoal({ ...EMPTY_COUNTS });
    setCmpAdd({ ...EMPTY_COUNTS });
  }, [resetKey]);

  const kindMeta = useMemo(
    () => [
      {
        kind: 'um' as BlockKind,
        label: t('cpa.base10.thousands'),
        short: glossary.valorPosicional.abreviaturaUM,
        valLabel: formatNumberLocale(1000, locale),
        cardCls: 'border-violet-500/40',
        titleCls: 'text-violet-300',
      },
      {
        kind: 'c' as BlockKind,
        label: t('cpa.base10.hundreds'),
        short: glossary.valorPosicional.abreviaturaC,
        valLabel: '100',
        cardCls: 'border-emerald-500/40',
        titleCls: 'text-emerald-300',
      },
      {
        kind: 'd' as BlockKind,
        label: t('cpa.base10.tens'),
        short: glossary.valorPosicional.abreviaturaD,
        valLabel: '10',
        cardCls: 'border-cyan-500/40',
        titleCls: 'text-cyan-300',
      },
      {
        kind: 'u' as BlockKind,
        label: t('cpa.base10.units'),
        short: glossary.valorPosicional.abreviaturaU,
        valLabel: '1',
        cardCls: 'border-amber-500/40',
        titleCls: 'text-amber-300',
      },
    ],
    [t, glossary.valorPosicional, locale]
  );

  // ---------------- ACCIONES SUMA ----------------
  const updateAddend = (groupId: number, kind: BlockKind, delta: number) => {
    gameAudio.playPop();
    setShowRegrouped(false);
    const maxCap = kind === 'um' ? 9 : kind === 'c' ? 25 : 40;
    setAddends((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const nextVal = Math.max(0, Math.min(maxCap, g[kind] + delta));
        return { ...g, [kind]: nextVal };
      })
    );
  };

  const handleRegroupAddend = (groupId: number, fromKind: 'c' | 'd' | 'u') => {
    gameAudio.playPop();
    setShowRegrouped(false);
    setAddends((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...regroupStepInCounts(g, fromKind) } : g))
    );
  };

  const handleAddSumando = () => {
    if (addends.length >= 4) return;
    gameAudio.playPop();
    setShowRegrouped(false);
    const newId = nextGroupIdRef.current++;
    setAddends((prev) => [...prev, { id: newId, ...EMPTY_COUNTS }]);
  };

  const handleRemoveSumando = (groupId: number) => {
    if (addends.length <= 2) return;
    gameAudio.playPop();
    setShowRegrouped(false);
    setAddends((prev) => prev.filter((g) => g.id !== groupId));
  };

  // ---------------- ACCIONES RESTA (TACHAR) ----------------
  const addRestaBlock = (kind: BlockKind, count = 1) => {
    gameAudio.playPop();
    setRestaBlocks((prev) => {
      const existingCount = prev.filter((b) => b.kind === kind).length;
      const maxCap = kind === 'um' ? 9 : kind === 'c' ? 25 : 40;
      const toAdd = Math.max(0, Math.min(count, maxCap - existingCount));
      if (toAdd <= 0) return prev;
      const created: RestaBlock[] = Array.from({ length: toAdd }, () => ({
        id: `rb_${nextBlockUidRef.current++}`,
        kind,
        crossed: false,
      }));
      return [...prev, ...created];
    });
  };

  const removeRestaBlock = (kind: BlockKind) => {
    gameAudio.playPop();
    setRestaBlocks((prev) => {
      let removeIdx = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].kind === kind && !prev[i].crossed) {
          removeIdx = i;
          break;
        }
      }
      if (removeIdx === -1) {
        for (let i = prev.length - 1; i >= 0; i--) {
          if (prev[i].kind === kind) {
            removeIdx = i;
            break;
          }
        }
      }
      if (removeIdx === -1) return prev;
      return prev.filter((_, idx) => idx !== removeIdx);
    });
  };

  const toggleCrossRestaBlock = (blockId: string) => {
    gameAudio.playPop();
    setRestaBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, crossed: !b.crossed } : b))
    );
  };

  const uncrossAllResta = () => {
    gameAudio.playPop();
    setRestaBlocks((prev) => prev.map((b) => ({ ...b, crossed: false })));
  };

  const handleBorrowResta = (fromKind: 'um' | 'c' | 'd') => {
    const toKind: BlockKind = fromKind === 'um' ? 'c' : fromKind === 'c' ? 'd' : 'u';
    gameAudio.playPop();
    setRestaBlocks((prev) => {
      const targetIdx = prev.findIndex((b) => b.kind === fromKind && !b.crossed);
      if (targetIdx === -1) return prev;
      const expanded: RestaBlock[] = Array.from({ length: 10 }, () => ({
        id: `rb_${nextBlockUidRef.current++}`,
        kind: toKind,
        crossed: false,
      }));
      return [...prev.slice(0, targetIdx), ...prev.slice(targetIdx + 1), ...expanded];
    });
  };

  const handleRegroupResta = (fromKind: 'c' | 'd' | 'u') => {
    const toKind: BlockKind = fromKind === 'u' ? 'd' : fromKind === 'd' ? 'c' : 'um';
    gameAudio.playPop();
    setRestaBlocks((prev) => {
      const uncrossedIndices: number[] = [];
      prev.forEach((b, idx) => {
        if (b.kind === fromKind && !b.crossed && uncrossedIndices.length < 10) {
          uncrossedIndices.push(idx);
        }
      });
      if (uncrossedIndices.length < 10) return prev;
      const toRemove = new Set(uncrossedIndices);
      const remaining = prev.filter((_, idx) => !toRemove.has(idx));
      return [
        ...remaining,
        {
          id: `rb_${nextBlockUidRef.current++}`,
          kind: toKind,
          crossed: false,
        },
      ];
    });
  };

  // ---------------- ACCIONES CUÁNTO FALTA ----------------
  const updateCompareCounts = (
    setter: React.Dispatch<React.SetStateAction<PlaceCounts>>,
    kind: BlockKind,
    delta: number
  ) => {
    gameAudio.playPop();
    const maxCap = kind === 'um' ? 9 : kind === 'c' ? 25 : 40;
    setter((prev) => ({
      ...prev,
      [kind]: Math.max(0, Math.min(maxCap, prev[kind] + delta)),
    }));
  };

  const handleReset = () => {
    gameAudio.playPop();
    if (mode === 'suma') {
      setAddends([
        { id: 1, ...EMPTY_COUNTS },
        { id: 2, ...EMPTY_COUNTS },
      ]);
      setShowRegrouped(false);
      nextGroupIdRef.current = 3;
    } else if (mode === 'resta') {
      setRestaBlocks([]);
    } else {
      setCmpHave({ ...EMPTY_COUNTS });
      setCmpGoal({ ...EMPTY_COUNTS });
      setCmpAdd({ ...EMPTY_COUNTS });
    }
  };

  // Estado Suma (sin revelar respuestas numéricas formadas)
  const sumRawUm = addends.reduce((acc, g) => acc + g.um, 0);
  const sumRawC = addends.reduce((acc, g) => acc + g.c, 0);
  const sumRawD = addends.reduce((acc, g) => acc + g.d, 0);
  const sumRawU = addends.reduce((acc, g) => acc + g.u, 0);
  const hasSumaBlocks = sumRawUm + sumRawC + sumRawD + sumRawU > 0;
  const canRegroupSuma = sumRawU >= 10 || sumRawD >= 10 || sumRawC >= 10;

  const regroupedCounts = useMemo(() => {
    let u = sumRawU;
    let d = sumRawD;
    let c = sumRawC;
    let um = sumRawUm;
    if (u >= 10) {
      d += Math.floor(u / 10);
      u = u % 10;
    }
    if (d >= 10) {
      c += Math.floor(d / 10);
      d = d % 10;
    }
    if (c >= 10) {
      um += Math.floor(c / 10);
      c = c % 10;
    }
    return { um, c, d, u };
  }, [sumRawUm, sumRawC, sumRawD, sumRawU]);

  // Estado Resta (Tachar)
  const sortedRestaBlocks = useMemo(
    () =>
      [...restaBlocks].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]),
    [restaBlocks]
  );

  const restaStats = useMemo(() => {
    const uncrossedCounts: Record<BlockKind, number> = { um: 0, c: 0, d: 0, u: 0 };
    const totalCounts: Record<BlockKind, number> = { um: 0, c: 0, d: 0, u: 0 };
    let hasCrossed = false;

    for (const b of restaBlocks) {
      totalCounts[b.kind] += 1;
      if (b.crossed) {
        hasCrossed = true;
      } else {
        uncrossedCounts[b.kind] += 1;
      }
    }
    return {
      uncrossedCounts,
      totalCounts,
      hasCrossed,
      canRegroup:
        uncrossedCounts.u >= 10 ||
        uncrossedCounts.d >= 10 ||
        uncrossedCounts.c >= 10,
      canBorrow:
        uncrossedCounts.um > 0 ||
        uncrossedCounts.c > 0 ||
        uncrossedCounts.d > 0,
    };
  }, [restaBlocks]);

  // Estado Cuánto Falta
  const cmpHaveVal = totalValueOf(cmpHave);
  const cmpGoalVal = totalValueOf(cmpGoal);
  const cmpAddVal = totalValueOf(cmpAdd);
  const cmpMatchedExact = cmpGoalVal > 0 && cmpHaveVal + cmpAddVal === cmpGoalVal;
  const cmpOverGoal = cmpGoalVal > 0 && cmpHaveVal + cmpAddVal > cmpGoalVal;
  const needsGoalBorrowHint =
    cmpGoalVal > cmpHaveVal &&
    (['um', 'c', 'd', 'u'] as BlockKind[]).some(
      (k) => cmpGoal[k] < cmpHave[k]
    );

  const renderBlockShape = (
    kind: BlockKind,
    options?: {
      ringCls?: string;
      crossed?: boolean;
      dimmed?: boolean;
      overhang?: boolean;
      compact?: boolean;
      tagText?: string;
      tagCls?: string;
    }
  ) => {
    const crossed = Boolean(options?.crossed);
    const dimmed = Boolean(options?.dimmed);
    const overhang = Boolean(options?.overhang);
    const compact = Boolean(options?.compact);
    const ringCls = options?.ringCls || '';

    const crossedOverlay = crossed ? (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <svg viewBox="0 0 24 24" className="w-full h-full p-0.5 drop-shadow">
          <line x1="3" y1="3" x2="21" y2="21" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="21" y1="3" x2="3" y2="21" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </div>
    ) : null;

    const tagBadge = options?.tagText ? (
      <span
        className={`absolute -top-1.5 -right-1.5 px-1 rounded-full text-[8px] font-black leading-tight shadow ${
          options.tagCls || 'bg-slate-200 text-slate-950'
        }`}
      >
        {options.tagText}
      </span>
    ) : null;

    const extraVisual = dimmed
      ? 'opacity-45 grayscale-[35%]'
      : overhang
      ? 'ring-2 ring-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.45)]'
      : '';

    if (kind === 'um') {
      return (
        <div
          className={`relative ${
            compact ? 'w-8 h-8 text-[9px]' : 'w-11 h-11 text-[10px]'
          } rounded-lg flex items-center justify-center font-mono font-black shadow transition-all ${
            crossed
              ? 'bg-slate-800/70 border-2 border-dashed border-rose-500/80 text-slate-400 opacity-60'
              : `bg-violet-500 border border-violet-200 text-white ${ringCls} ${extraVisual}`
          }`}
        >
          <span>{formatNumberLocale(1000, locale)}</span>
          {crossedOverlay}
          {tagBadge}
        </div>
      );
    }
    if (kind === 'c') {
      return (
        <div
          className={`relative ${
            compact ? 'w-7 h-7 text-[9px]' : 'w-9 h-9 text-[10px]'
          } rounded flex items-center justify-center font-mono font-black shadow transition-all ${
            crossed
              ? 'bg-slate-800/70 border-2 border-dashed border-rose-500/80 text-slate-400 opacity-60'
              : `bg-emerald-500 border border-emerald-200 text-slate-950 ${ringCls} ${extraVisual}`
          }`}
        >
          <span>100</span>
          {crossedOverlay}
          {tagBadge}
        </div>
      );
    }
    if (kind === 'd') {
      return (
        <div
          className={`relative ${
            compact ? 'w-3 h-7' : 'w-4 h-10'
          } rounded flex flex-col justify-evenly items-center py-0.5 shadow transition-all ${
            crossed
              ? 'bg-slate-800/70 border-2 border-dashed border-rose-500/80 opacity-60'
              : `bg-cyan-400 border border-cyan-100 ${ringCls} ${extraVisual}`
          }`}
          title={`${glossary.valorPosicional.decenas} (10)`}
        >
          {!compact && (
            <span className="text-[8px] font-mono font-black text-slate-950 leading-none">10</span>
          )}
          {crossedOverlay}
          {tagBadge}
        </div>
      );
    }
    return (
      <div
        className={`relative ${
          compact ? 'w-4 h-4 text-[8px]' : 'w-6 h-6 text-[10px]'
        } rounded flex items-center justify-center font-mono font-black shadow transition-all ${
          crossed
            ? 'bg-slate-800/70 border-2 border-dashed border-rose-500/80 text-slate-400 opacity-60'
            : `bg-amber-400 border border-amber-100 text-slate-950 ${ringCls} ${extraVisual}`
        }`}
        title={`${glossary.valorPosicional.unidades} (1)`}
      >
        <span>1</span>
        {crossedOverlay}
        {tagBadge}
      </div>
    );
  };

  const renderRegroupAndBorrowRow = (
    counts: PlaceCounts,
    onRegroup: (from: 'c' | 'd' | 'u') => void,
    onBorrow: (from: 'um' | 'c' | 'd') => void
  ) => {
    const canRegroup = counts.u >= 10 || counts.d >= 10 || counts.c >= 10;
    const canBorrow = counts.um > 0 || counts.c > 0 || counts.d > 0;
    if (!canRegroup && !canBorrow) return null;

    return (
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {counts.u >= 10 && (
          <button
            type="button"
            onClick={() => onRegroup('u')}
            className="px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[10px] font-black cursor-pointer"
          >
            10 {glossary.valorPosicional.abreviaturaU} → 1 {glossary.valorPosicional.abreviaturaD}
          </button>
        )}
        {counts.d >= 10 && (
          <button
            type="button"
            onClick={() => onRegroup('d')}
            className="px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[10px] font-black cursor-pointer"
          >
            10 {glossary.valorPosicional.abreviaturaD} → 1 {glossary.valorPosicional.abreviaturaC}
          </button>
        )}
        {counts.c >= 10 && (
          <button
            type="button"
            onClick={() => onRegroup('c')}
            className="px-2 py-0.5 rounded-md bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[10px] font-black cursor-pointer"
          >
            10 {glossary.valorPosicional.abreviaturaC} → 1 {glossary.valorPosicional.abreviaturaUM}
          </button>
        )}
        {counts.d > 0 && (
          <button
            type="button"
            onClick={() => onBorrow('d')}
            className="px-2 py-0.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200 text-[10px] font-black cursor-pointer"
          >
            1 {glossary.valorPosicional.abreviaturaD} → 10 {glossary.valorPosicional.abreviaturaU}
          </button>
        )}
        {counts.c > 0 && (
          <button
            type="button"
            onClick={() => onBorrow('c')}
            className="px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-[10px] font-black cursor-pointer"
          >
            1 {glossary.valorPosicional.abreviaturaC} → 10 {glossary.valorPosicional.abreviaturaD}
          </button>
        )}
        {counts.um > 0 && (
          <button
            type="button"
            onClick={() => onBorrow('um')}
            className="px-2 py-0.5 rounded-md bg-violet-500/15 hover:bg-violet-500/30 border border-violet-400/50 text-violet-200 text-[10px] font-black cursor-pointer"
          >
            1 {glossary.valorPosicional.abreviaturaUM} → 10 {glossary.valorPosicional.abreviaturaC}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5">
      <CustomWorkbenchPromptBar
        tool="Base10Workbench"
        guidedPrompt={guidedPrompt}
        guidedTarget={guidedTarget}
        guidedUnit={guidedUnit}
        guidedHint={guidedHint}
      />
      {/* Cabecera con selector: Suma | Resta Tachar | Resta Cuánto falta */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black text-cyan-300">
            {t('mastery.tools.base10')}
          </span>
          <div className="inline-flex flex-wrap rounded-xl bg-slate-900 border border-slate-700 p-0.5 gap-1">
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setMode('suma');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                mode === 'suma'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              + {glossary.calculo.suma} /{' '}
              {pick({ es: 'Juntar', eu: 'Elkartu', ca: 'Ajuntar', gl: 'Xuntar' })}
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setMode('resta');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                mode === 'resta'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              − {glossary.calculo.resta} /{' '}
              {pick({ es: 'Tachar', eu: 'Marratu', ca: 'Ratllar', gl: 'Riscar' })}
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setMode('cuanto_falta');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all ${
                mode === 'cuanto_falta'
                  ? 'bg-emerald-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ↔ {glossary.calculo.resta} /{' '}
              {pick({
                es: 'Cuánto falta',
                eu: 'Zenbat falta da',
                ca: 'Quant falta',
                gl: 'Canto falta',
              })}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'suma' && canRegroupSuma && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setShowRegrouped((v) => !v);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer inline-flex items-center gap-1 transition-all ${
                showRegrouped
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>
                {showRegrouped
                  ? pick({
                      es: 'Ver sin agrupar',
                      eu: 'Ikusi batu gabe',
                      ca: 'Veure sense agrupar',
                      gl: 'Ver sen agrupar',
                    })
                  : `${glossary.calculo.llevadasCanjes}: 10 → 1`}
              </span>
            </button>
          )}
          {mode === 'resta' && restaStats.hasCrossed && (
            <button
              type="button"
              onClick={uncrossAllResta}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-rose-500/40 text-[11px] font-bold text-rose-200 cursor-pointer"
            >
              {pick({
                es: 'Destachar todo',
                eu: 'Marrak kendu',
                ca: 'Desratllar tot',
                gl: 'Desriscar todo',
              })}
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            title={pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}
            aria-label={pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}
            className={`${
              iconOnlyActions ? 'p-2' : 'px-2.5 py-1 gap-1'
            } rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-300 inline-flex items-center justify-center cursor-pointer`}
          >
            <RotateCcw className={iconOnlyActions ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
            {!iconOnlyActions && (
              <span>{pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}</span>
            )}
          </button>
        </div>
      </div>

      {/* ================= MODO SUMA: MÚLTIPLES SUMANDOS ================= */}
      {mode === 'suma' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {addends.map((grp, idx) => {
              const style = SUMANDO_STYLES[idx % SUMANDO_STYLES.length];
              const grpHasBlocks = hasAnyBlocks(grp);

              return (
                <div
                  key={grp.id}
                  className={`rounded-xl border ${style.border} ${style.bg} p-3 space-y-2.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${style.badge}`}
                    >
                      {glossary.rectaOperaciones.sumando} {idx + 1}
                    </span>
                    {addends.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSumando(grp.id)}
                        title={pick({
                          es: 'Quitar sumando',
                          eu: 'Batugaia kendu',
                          ca: 'Treure sumand',
                          gl: 'Quitar sumando',
                        })}
                        className="p-1 rounded-lg bg-slate-900/80 hover:bg-rose-900/60 text-slate-400 hover:text-rose-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Controles UM, C, D, U para este sumando */}
                  <div className="grid grid-cols-4 gap-1.5 text-xs">
                    {kindMeta.map((km) => {
                      const count = grp[km.kind];
                      return (
                        <div
                          key={km.kind}
                          className={`bg-slate-950/90 border ${km.cardCls} rounded-lg p-1.5 space-y-1`}
                        >
                          <button
                            type="button"
                            onClick={() => updateAddend(grp.id, km.kind, 1)}
                            title={pick({
                              es: `Añadir ${km.valLabel}`,
                              eu: `${km.valLabel} gehitu`,
                              ca: `Afegir ${km.valLabel}`,
                              gl: `Engadir ${km.valLabel}`,
                            })}
                            className={`w-full text-[10px] font-black ${km.titleCls} hover:underline cursor-pointer flex items-center justify-between px-0.5`}
                          >
                            <span>{km.short}</span>
                            <span className="opacity-80">({km.valLabel})</span>
                          </button>
                          <div className="flex items-center justify-between gap-0.5 font-mono font-black">
                            <button
                              type="button"
                              onClick={() => updateAddend(grp.id, km.kind, -1)}
                              aria-label={`-${km.short}`}
                              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className={`text-xs tabular-nums ${km.titleCls}`}>{count}</span>
                            <button
                              type="button"
                              onClick={() => updateAddend(grp.id, km.kind, 1)}
                              aria-label={`+${km.short}`}
                              className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {renderRegroupAndBorrowRow(
                    grp,
                    (fromKind) => handleRegroupAddend(grp.id, fromKind),
                    (fromKind) => {
                      gameAudio.playPop();
                      setShowRegrouped(false);
                      setAddends((prev) =>
                        prev.map((g) =>
                          g.id === grp.id ? { ...g, ...ungroupStepInCounts(g, fromKind) } : g
                        )
                      );
                    }
                  )}

                  {/* Mini vista de las piezas de este sumando */}
                  <div className="min-h-[38px] px-2.5 py-2 rounded-lg bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-end gap-1.5">
                    {!grpHasBlocks ? (
                      <span className="text-[11px] text-slate-500">
                        {pick({
                          es: 'Añade bloques para este número',
                          eu: 'Gehitu blokeak zenbaki honetarako',
                          ca: 'Afegeix blocs per a aquest nombre',
                          gl: 'Engade bloques para este número',
                        })}
                      </span>
                    ) : (
                      <>
                        {Array.from({ length: grp.um }).map((_, i) => (
                          <React.Fragment key={`um-${i}`}>
                            {renderBlockShape('um', { compact: true, ringCls: style.ring })}
                          </React.Fragment>
                        ))}
                        {Array.from({ length: grp.c }).map((_, i) => (
                          <React.Fragment key={`c-${i}`}>
                            {renderBlockShape('c', { compact: true, ringCls: style.ring })}
                          </React.Fragment>
                        ))}
                        {Array.from({ length: grp.d }).map((_, i) => (
                          <React.Fragment key={`d-${i}`}>
                            {renderBlockShape('d', { compact: true, ringCls: style.ring })}
                          </React.Fragment>
                        ))}
                        {Array.from({ length: grp.u }).map((_, i) => (
                          <React.Fragment key={`u-${i}`}>
                            {renderBlockShape('u', { compact: true, ringCls: style.ring })}
                          </React.Fragment>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {addends.length < 4 && (
            <button
              type="button"
              onClick={handleAddSumando}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-dashed border-cyan-500/50 text-cyan-300 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {pick({
                  es: 'Añadir otro sumando',
                  eu: 'Beste batugai bat gehitu',
                  ca: 'Afegir un altre sumand',
                  gl: 'Engadir outro sumando',
                })}
              </span>
            </button>
          )}

          {/* Zona combinada: ver cómo aumentan juntos */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                {showRegrouped
                  ? pick({
                      es: 'Agrupados de 10 en 10 (Canje 10 → 1)',
                      eu: '10eko taldeetan elkartuta (10 → 1 aldaketa)',
                      ca: 'Agrupats de 10 en 10 (Canvi 10 → 1)',
                      gl: 'Agrupados de 10 en 10 (Troco 10 → 1)',
                    })
                  : pick({
                      es: 'Todos juntos (visualiza cómo aumenta)',
                      eu: 'Denak batera (ikusi nola handitzen den)',
                      ca: 'Tots junts (visualitza com augmenta)',
                      gl: 'Todos xuntos (visualiza como aumenta)',
                    })}
              </span>
              {hasSumaBlocks && (
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  {addends.map((grp, idx) => {
                    const style = SUMANDO_STYLES[idx % SUMANDO_STYLES.length];
                    if (!hasAnyBlocks(grp)) return null;
                    return (
                      <span
                        key={grp.id}
                        className={`px-2 py-0.5 rounded-full ${style.badge}`}
                      >
                        {glossary.rectaOperaciones.sumando} {idx + 1}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="min-h-[82px] p-3 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap items-end gap-2.5">
              {!hasSumaBlocks ? (
                <span className="text-xs text-slate-500 m-auto">
                  {pick({
                    es: 'Pon bloques en el Sumando 1 y en el Sumando 2 para juntarlos aquí y ver cuánto aumenta.',
                    eu: 'Jarri blokeak 1. batugaian eta 2. batugaian hemen elkartzeko eta zenbat handitzen den ikusteko.',
                    ca: 'Posa blocs al Sumand 1 i al Sumand 2 per ajuntar-los aquí i veure quant augmenta.',
                    gl: 'Pon bloques no Sumando 1 e no Sumando 2 para xuntalos aquí e ver canto aumenta.',
                  })}
                </span>
              ) : showRegrouped ? (
                <>
                  {Array.from({ length: regroupedCounts.um }).map((_, i) => (
                    <React.Fragment key={`reg-um-${i}`}>
                      {renderBlockShape('um')}
                    </React.Fragment>
                  ))}
                  {Array.from({ length: regroupedCounts.c }).map((_, i) => (
                    <React.Fragment key={`reg-c-${i}`}>
                      {renderBlockShape('c')}
                    </React.Fragment>
                  ))}
                  {Array.from({ length: regroupedCounts.d }).map((_, i) => (
                    <React.Fragment key={`reg-d-${i}`}>
                      {renderBlockShape('d')}
                    </React.Fragment>
                  ))}
                  {Array.from({ length: regroupedCounts.u }).map((_, i) => (
                    <React.Fragment key={`reg-u-${i}`}>
                      {renderBlockShape('u')}
                    </React.Fragment>
                  ))}
                </>
              ) : (
                <>
                  {(['um', 'c', 'd', 'u'] as BlockKind[]).map((kind) =>
                    addends.map((grp, gIdx) => {
                      const style = SUMANDO_STYLES[gIdx % SUMANDO_STYLES.length];
                      const count = grp[kind];
                      return Array.from({ length: count }).map((_, i) => (
                        <React.Fragment key={`comb-${kind}-${grp.id}-${i}`}>
                          {renderBlockShape(kind, {
                            ringCls: style.ring,
                            tagText: `S${gIdx + 1}`,
                            tagCls: style.tagBg,
                          })}
                        </React.Fragment>
                      ));
                    })
                  )}
                </>
              )}
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 font-semibold">
                {pick({
                  es: 'Cuenta todos los bloques juntos para descubrir el número final.',
                  eu: 'Zenbatu bloke guztiak batera azken zenbakia aurkitzeko.',
                  ca: 'Compta tots els blocs junts per descobrir el nombre final.',
                  gl: 'Conta todos os bloques xuntos para descubrir o número final.',
                })}
              </span>
              <span className="font-mono text-sm font-black text-amber-300 px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-400/40">
                {t('cpa.base10.total')}: ?
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODO RESTA: PONER BLOQUES Y TOCAR PARA TACHAR ================= */}
      {mode === 'resta' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {kindMeta.map((km) => {
              const count = restaStats.totalCounts[km.kind];
              return (
                <div
                  key={km.kind}
                  className={`bg-slate-900 border ${km.cardCls} rounded-xl p-2 space-y-1`}
                >
                  <button
                    type="button"
                    onClick={() => addRestaBlock(km.kind, 1)}
                    className={`text-[10px] ${km.titleCls} font-bold flex items-center justify-between w-full hover:underline cursor-pointer`}
                  >
                    <span>{km.label}</span>
                    <span>+{km.valLabel}</span>
                  </button>
                  <div className="flex items-center justify-between gap-1 font-mono font-black">
                    <button
                      type="button"
                      onClick={() => removeRestaBlock(km.kind)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    >
                      −
                    </button>
                    <span className={`text-sm ${km.titleCls} tabular-nums`}>{count}</span>
                    <button
                      type="button"
                      onClick={() => addRestaBlock(km.kind, 1)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Agrupar (10 -> 1) y Desagrupar (1 -> 10) */}
          {(restaStats.canRegroup || restaStats.canBorrow) && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
              <span className="text-[11px] font-bold text-slate-300 inline-flex items-center gap-1">
                <ArrowRightLeft className="w-3.5 h-3.5 text-amber-300" />
                {pick({
                  es: 'Agrupar / Desagrupar:',
                  eu: 'Elkartu / Desegin:',
                  ca: 'Agrupar / Desagrupar:',
                  gl: 'Agrupar / Desagrupar:',
                })}
              </span>
              {restaStats.uncrossedCounts.u >= 10 && (
                <button
                  type="button"
                  onClick={() => handleRegroupResta('u')}
                  className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer"
                >
                  10 {glossary.valorPosicional.abreviaturaU} → 1 {glossary.valorPosicional.abreviaturaD}
                </button>
              )}
              {restaStats.uncrossedCounts.d >= 10 && (
                <button
                  type="button"
                  onClick={() => handleRegroupResta('d')}
                  className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer"
                >
                  10 {glossary.valorPosicional.abreviaturaD} → 1 {glossary.valorPosicional.abreviaturaC}
                </button>
              )}
              {restaStats.uncrossedCounts.c >= 10 && (
                <button
                  type="button"
                  onClick={() => handleRegroupResta('c')}
                  className="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer"
                >
                  10 {glossary.valorPosicional.abreviaturaC} → 1 {glossary.valorPosicional.abreviaturaUM}
                </button>
              )}
              {restaStats.uncrossedCounts.d > 0 && (
                <button
                  type="button"
                  onClick={() => handleBorrowResta('d')}
                  className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-200 text-[11px] font-black cursor-pointer"
                >
                  1 {glossary.valorPosicional.abreviaturaD} → 10 {glossary.valorPosicional.abreviaturaU}
                </button>
              )}
              {restaStats.uncrossedCounts.c > 0 && (
                <button
                  type="button"
                  onClick={() => handleBorrowResta('c')}
                  className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-200 text-[11px] font-black cursor-pointer"
                >
                  1 {glossary.valorPosicional.abreviaturaC} → 10 {glossary.valorPosicional.abreviaturaD}
                </button>
              )}
              {restaStats.uncrossedCounts.um > 0 && (
                <button
                  type="button"
                  onClick={() => handleBorrowResta('um')}
                  className="px-2 py-1 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/50 text-violet-200 text-[11px] font-black cursor-pointer"
                >
                  1 {glossary.valorPosicional.abreviaturaUM} → 10 {glossary.valorPosicional.abreviaturaC}
                </button>
              )}
            </div>
          )}

          {/* Tablero interactivo */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-rose-200 flex items-center justify-between gap-2 px-1">
              <span>
                {pick({
                  es: 'Toca los bloques que quieras quitar para tacharlos (✕):',
                  eu: 'Ukitu kendu nahi dituzun blokeak marratzeko (✕):',
                  ca: 'Toca els blocs que vulguis treure per ratllar-los (✕):',
                  gl: 'Toca os bloques que queiras quitar para riscalos (✕):',
                })}
              </span>
              {restaBlocks.length > 0 && (
                <span className="text-slate-400 text-[10px]">
                  {pick({
                    es: 'Pulsa de nuevo para destachar',
                    eu: 'Sakatu berriro marra kentzeko',
                    ca: 'Prem de nou per desratllar',
                    gl: 'Preme de novo para desriscar',
                  })}
                </span>
              )}
            </div>

            <div className="min-h-[96px] p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-end gap-2.5">
              {sortedRestaBlocks.length === 0 ? (
                <span className="text-xs text-slate-500 m-auto">
                  {pick({
                    es: 'Pulsa + para poner los bloques del número inicial y luego tócalos para tachar los que restas.',
                    eu: 'Sakatu + hasierako zenbakiaren blokeak jartzeko eta gero ukitu kentzen dituzunak marratzeko.',
                    ca: 'Prem + per posar els blocs del nombre inicial i després toca’ls per ratllar els que restes.',
                    gl: 'Preme + para poñer os bloques do número inicial e despois tócaos para riscar os que restas.',
                  })}
                </span>
              ) : (
                sortedRestaBlocks.map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => toggleCrossRestaBlock(block.id)}
                    aria-pressed={block.crossed}
                    title={
                      block.crossed
                        ? pick({
                            es: 'Destachar bloque',
                            eu: 'Blokeari marra kendu',
                            ca: 'Desratllar bloc',
                            gl: 'Desriscar bloque',
                          })
                        : pick({
                            es: 'Tachar bloque',
                            eu: 'Blokea marratu',
                            ca: 'Ratllar bloc',
                            gl: 'Riscar bloque',
                          })
                    }
                    className="cursor-pointer transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-rose-400 rounded-lg p-0.5"
                  >
                    {renderBlockShape(block.kind, { crossed: block.crossed })}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 font-semibold">
              {pick({
                es: 'Cuenta los bloques que quedan sin tachar para descubrir el resultado.',
                eu: 'Zenbatu marratu gabe geratzen diren blokeak emaitza aurkitzeko.',
                ca: 'Compta els blocs que queden sense ratllar per descobrir el resultat.',
                gl: 'Conta os bloques que quedan sen riscar para descubrir o resultado.',
              })}
            </span>
            <span className="font-mono text-sm font-black text-amber-300 px-2.5 py-0.5 rounded-lg bg-slate-950 border border-amber-400/40">
              {pick({ es: 'Quedan:', eu: 'Geratzen dira:', ca: 'Queden:', gl: 'Quedan:' })} ?
            </span>
          </div>
        </div>
      )}

      {/* ================= MODO RESTA: CUÁNTO FALTA / COMPARAR ================= */}
      {mode === 'cuanto_falta' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {/* Cantidad 1: Lo que ya tengo (ej. 5) */}
            <div className="rounded-xl border border-cyan-400/60 bg-cyan-950/30 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-cyan-500 text-slate-950">
                  {pick({
                    es: 'Lo que ya tengo (Inicio)',
                    eu: 'Daukadana (Hasiera)',
                    ca: 'El que ja tinc (Inici)',
                    gl: 'O que xa teño (Inicio)',
                  })}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-xs">
                {kindMeta.map((km) => (
                  <div
                    key={km.kind}
                    className={`bg-slate-950/90 border ${km.cardCls} rounded-lg p-1.5 space-y-1`}
                  >
                    <button
                      type="button"
                      onClick={() => updateCompareCounts(setCmpHave, km.kind, 1)}
                      className={`w-full text-[10px] font-black ${km.titleCls} hover:underline cursor-pointer flex items-center justify-between px-0.5`}
                    >
                      <span>{km.short}</span>
                      <span className="opacity-80">({km.valLabel})</span>
                    </button>
                    <div className="flex items-center justify-between gap-0.5 font-mono font-black">
                      <button
                        type="button"
                        onClick={() => updateCompareCounts(setCmpHave, km.kind, -1)}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className={`text-xs tabular-nums ${km.titleCls}`}>
                        {cmpHave[km.kind]}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCompareCounts(setCmpHave, km.kind, 1)}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {renderRegroupAndBorrowRow(
                cmpHave,
                (from) => {
                  gameAudio.playPop();
                  setCmpHave((prev) => regroupStepInCounts(prev, from));
                },
                (from) => {
                  gameAudio.playPop();
                  setCmpHave((prev) => ungroupStepInCounts(prev, from));
                }
              )}
            </div>

            {/* Cantidad 2: Hasta dónde quiero llegar (ej. 8) */}
            <div className="rounded-xl border border-amber-400/60 bg-amber-950/25 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-amber-400 text-slate-950">
                  {pick({
                    es: 'Hasta dónde llegar (Mayor)',
                    eu: 'Noraino iritsi (Handiena)',
                    ca: 'Fins on arribar (Major)',
                    gl: 'Ata onde chegar (Maior)',
                  })}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-xs">
                {kindMeta.map((km) => (
                  <div
                    key={km.kind}
                    className={`bg-slate-950/90 border ${km.cardCls} rounded-lg p-1.5 space-y-1`}
                  >
                    <button
                      type="button"
                      onClick={() => updateCompareCounts(setCmpGoal, km.kind, 1)}
                      className={`w-full text-[10px] font-black ${km.titleCls} hover:underline cursor-pointer flex items-center justify-between px-0.5`}
                    >
                      <span>{km.short}</span>
                      <span className="opacity-80">({km.valLabel})</span>
                    </button>
                    <div className="flex items-center justify-between gap-0.5 font-mono font-black">
                      <button
                        type="button"
                        onClick={() => updateCompareCounts(setCmpGoal, km.kind, -1)}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className={`text-xs tabular-nums ${km.titleCls}`}>
                        {cmpGoal[km.kind]}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCompareCounts(setCmpGoal, km.kind, 1)}
                        className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {renderRegroupAndBorrowRow(
                cmpGoal,
                (from) => {
                  gameAudio.playPop();
                  setCmpGoal((prev) => regroupStepInCounts(prev, from));
                },
                (from) => {
                  gameAudio.playPop();
                  setCmpGoal((prev) => ungroupStepInCounts(prev, from));
                }
              )}
            </div>
          </div>

          {/* Añadir bloques que faltan para alcanzar la meta */}
          <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/20 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-emerald-400 text-slate-950">
                {pick({
                  es: 'Lo que añado para llegar (Lo que falta)',
                  eu: 'Iristeko gehitzen dudana (Falta dena)',
                  ca: 'El que afegeixo per arribar (El que falta)',
                  gl: 'O que engado para chegar (O que falta)',
                })}
              </span>
              {cmpMatchedExact && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-black">
                  <Check className="w-3.5 h-3.5" />
                  {pick({
                    es: '¡Ya son iguales! Cuenta los bloques verdes',
                    eu: 'Berdinak dira jada! Zenbatu bloke berdeak',
                    ca: 'Ja són iguals! Compta els blocs verds',
                    gl: 'Xa son iguais! Conta os bloques verdes',
                  })}
                </span>
              )}
              {cmpOverGoal && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-400 text-rose-200 text-[10px] font-bold">
                  {pick({
                    es: 'Te pasaste de la meta: quita algún bloque añadido',
                    eu: 'Helmugatik pasatu zara: kendu gehitutako blokeren bat',
                    ca: 'T’has passat de la meta: treu algun bloc afegit',
                    gl: 'Pasácheste da meta: quita algún bloque engadido',
                  })}
                </span>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-xs">
              {kindMeta.map((km) => (
                <div
                  key={km.kind}
                  className={`bg-slate-950/90 border ${km.cardCls} rounded-lg p-1.5 space-y-1`}
                >
                  <button
                    type="button"
                    onClick={() => updateCompareCounts(setCmpAdd, km.kind, 1)}
                    className={`w-full text-[10px] font-black ${km.titleCls} hover:underline cursor-pointer flex items-center justify-between px-0.5`}
                  >
                    <span>{km.short}</span>
                    <span className="opacity-80">({km.valLabel})</span>
                  </button>
                  <div className="flex items-center justify-between gap-0.5 font-mono font-black">
                    <button
                      type="button"
                      onClick={() => updateCompareCounts(setCmpAdd, km.kind, -1)}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className={`text-xs tabular-nums ${km.titleCls}`}>
                      {cmpAdd[km.kind]}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCompareCounts(setCmpAdd, km.kind, 1)}
                      className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {renderRegroupAndBorrowRow(
              cmpAdd,
              (from) => {
                gameAudio.playPop();
                setCmpAdd((prev) => regroupStepInCounts(prev, from));
              },
              (from) => {
                gameAudio.playPop();
                setCmpAdd((prev) => ungroupStepInCounts(prev, from));
              }
            )}
          </div>

          {/* Comparación visual alineada: Fila Mayor vs Fila Inicio + Falta */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                {pick({
                  es: 'Comparación frente a frente (cuánto más grande es el mayor)',
                  eu: 'Aurrez aurreko konparazioa (zenbat handiagoa den handiena)',
                  ca: 'Comparació cara a cara (quant més gran és el major)',
                  gl: 'Comparación fronte a fronte (canto máis grande é o maior)',
                })}
              </span>
              {needsGoalBorrowHint && (
                <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-400/40 px-2 py-0.5 rounded-full">
                  {pick({
                    es: 'Truco: usa 1 D → 10 U en el Mayor para comparar cubo a cubo',
                    eu: 'Trikimailua: erabili 1 H → 10 B Handienean banan-banan konparatzeko',
                    ca: 'Truc: fes servir 1 D → 10 U al Major per comparar cub a cub',
                    gl: 'Truco: usa 1 D → 10 U no Maior para comparar cubo a cubo',
                  })}
                </span>
              )}
            </div>

            {/* Fila 1: Número Mayor (Meta) destacando lo que sobresale */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-amber-300">
                {pick({
                  es: 'Número mayor (lo brillante es cuánto sobresale)',
                  eu: 'Zenbaki handiena (distiratsua zenbat nabarmentzen den da)',
                  ca: 'Nombre major (el brillant és quant sobresurt)',
                  gl: 'Número maior (o brillante é canto sobresae)',
                })}
              </span>
              <div className="min-h-[56px] p-2.5 rounded-xl bg-slate-950 border border-amber-500/35 flex flex-wrap items-end gap-2">
                {!hasAnyBlocks(cmpGoal) ? (
                  <span className="text-xs text-slate-500 m-auto">
                    {pick({
                      es: 'Coloca arriba los bloques del número mayor.',
                      eu: 'Jarri goian zenbaki handienaren blokeak.',
                      ca: 'Col·loca a dalt els blocs del nombre major.',
                      gl: 'Coloca arriba os bloques do número maior.',
                    })}
                  </span>
                ) : (
                  (['um', 'c', 'd', 'u'] as BlockKind[]).map((kind) => {
                    const goalCount = cmpGoal[kind];
                    const coveredByHave = Math.min(goalCount, cmpHave[kind]);
                    const coveredByAdd = Math.min(
                      Math.max(0, goalCount - coveredByHave),
                      cmpAdd[kind]
                    );
                    return Array.from({ length: goalCount }).map((_, idx) => {
                      const isCoveredByHave = idx < coveredByHave;
                      const isCoveredByAdd =
                        !isCoveredByHave && idx < coveredByHave + coveredByAdd;
                      const isOverhang = !isCoveredByHave && !isCoveredByAdd;
                      return (
                        <React.Fragment key={`goal-${kind}-${idx}`}>
                          {renderBlockShape(kind, {
                            dimmed: isCoveredByHave,
                            ringCls: isCoveredByAdd ? 'ring-2 ring-emerald-300' : undefined,
                            overhang: isOverhang,
                            tagText: isCoveredByHave ? '=' : isOverhang ? '+' : '✓',
                            tagCls: isCoveredByHave
                              ? 'bg-slate-600 text-white'
                              : isOverhang
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-emerald-300 text-slate-950',
                          })}
                        </React.Fragment>
                      );
                    });
                  })
                )}
              </div>
            </div>

            {/* Fila 2: Lo que tengo + Lo que añado */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-cyan-300">
                {pick({
                  es: 'Lo que tengo (azul) + lo que añado para llegar (verde)',
                  eu: 'Daukadana (urdina) + iristeko gehitzen dudana (berdea)',
                  ca: 'El que tinc (blau) + el que afegeixo per arribar (verd)',
                  gl: 'O que teño (azul) + o que engado para chegar (verde)',
                })}
              </span>
              <div className="min-h-[56px] p-2.5 rounded-xl bg-slate-950 border border-cyan-500/35 flex flex-wrap items-end gap-2">
                {!hasAnyBlocks(cmpHave) && !hasAnyBlocks(cmpAdd) ? (
                  <span className="text-xs text-slate-500 m-auto">
                    {pick({
                      es: 'Coloca lo que ya tienes y añade bloques verdes hasta igualar al mayor.',
                      eu: 'Jarri daukazuna eta gehitu bloke berdeak handiena berdindu arte.',
                      ca: 'Col·loca el que ja tens i afegeix blocs verds fins igualar el major.',
                      gl: 'Coloca o que xa tes e engade bloques verdes ata igualar o maior.',
                    })}
                  </span>
                ) : (
                  <>
                    {(['um', 'c', 'd', 'u'] as BlockKind[]).map((kind) =>
                      Array.from({ length: cmpHave[kind] }).map((_, idx) => (
                        <React.Fragment key={`have-${kind}-${idx}`}>
                          {renderBlockShape(kind, {
                            ringCls: 'ring-2 ring-cyan-300',
                            tagText: '=',
                            tagCls: 'bg-cyan-400 text-slate-950',
                          })}
                        </React.Fragment>
                      ))
                    )}
                    {(['um', 'c', 'd', 'u'] as BlockKind[]).map((kind) =>
                      Array.from({ length: cmpAdd[kind] }).map((_, idx) => (
                        <React.Fragment key={`add-${kind}-${idx}`}>
                          {renderBlockShape(kind, {
                            overhang: true,
                            tagText: '+',
                            tagCls: 'bg-emerald-400 text-slate-950',
                          })}
                        </React.Fragment>
                      ))
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-300 font-semibold">
                {pick({
                  es: 'Cuenta los bloques que sobresalen (+) o los bloques verdes añadidos para saber cuánto falta.',
                  eu: 'Zenbatu nabarmentzen diren blokeak (+) edo gehitutako bloke berdeak zenbat falta den jakiteko.',
                  ca: 'Compta els blocs que sobresurten (+) o els blocs verds afegits per saber quant falta.',
                  gl: 'Conta os bloques que sobresalen (+) ou os bloques verdes engadidos para saber canto falta.',
                })}
              </span>
              <span className="font-mono text-sm font-black text-amber-300 px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-400/40">
                {pick({ es: 'Faltan:', eu: 'Falta dira:', ca: 'Falten:', gl: 'Faltan:' })} ?
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
