import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Layers, Minus, Plus, RotateCcw } from 'lucide-react';
import type { GimnasioManipulativeSpec } from '../../engine/generators/gimnasioGenerators';
import { formatCleanEsDecimal, formatEsNumber } from '../../engine/generators/sharedRandom';
import type { ManipulativeSyncSnapshot, Tabla100Config } from '../../utils/gimnasioAlgorithms';
import { buildIntegerColLabels, computeSubBorrowDetail } from '../../utils/gimnasioAlgorithms';
import { useTranslation } from '../../i18n';
import { Tabla100SvgWidget } from './Tabla100SvgWidget';

interface ManipulativeProps {
  spec: GimnasioManipulativeSpec;
  cycle: 1 | 2 | 3;
  isDarkStage?: boolean;
  resetKey: string;
  locked?: boolean;
  activeCellId?: string | null;
  onSelectCell?: (cellId: string) => void;
  subAreaValues?: Record<string, string>;
  errorSubAreas?: Record<string, boolean>;
  errorBlocks?: Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean>;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
  tabla100Config?: Tabla100Config | null;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  onTabla100Sync?: (syncedValue: number) => void;
  onBase10CarrySync?: (targetCol: 'D' | 'C', carryValue: number) => void;
  onBase10ResetCarries?: () => void;
  onBase10BorrowBreak?: (fromCol: 'C' | 'D', toCol: 'D' | 'U') => void;
  decimalShifted?: boolean;
  onToggleDecimalShift?: () => void;
  silentMode?: boolean;
}

export const GimnasioManipulativeWidget: React.FC<ManipulativeProps> = ({
  spec,
  isDarkStage = false,
  resetKey,
  locked = false,
  activeCellId = null,
  onSelectCell,
  subAreaValues = {},
  errorSubAreas = {},
  errorBlocks = { C: false, D: false, U: false, trays: false, tabla_100: false, tabla_decimal: false },
  onSnapshotChange,
  tabla100Config = null,
  activeTab,
  onTabChange,
  onTabla100Sync,
  onBase10CarrySync,
  onBase10ResetCarries,
  onBase10BorrowBreak,
  decimalShifted = false,
  onToggleDecimalShift,
  silentMode = false,
}) => {
  const { pick } = useTranslation();

  const effectiveTab = activeTab || tabla100Config?.primaryTab || spec.kind;

  const getPrimaryTabLabel = (cfg: Tabla100Config): string => {
    if (cfg.primaryTab === 'tabla_100') {
      return pick({
        es: 'Bloques Base 10',
        eu: '10 Oinarriko Blokeak',
        ca: 'Blocs Base 10',
        gl: 'Bloques Base 10',
      });
    }
    if (cfg.primaryTabLabelEs === 'Grupos') {
      return pick({
        es: 'Grupos',
        eu: 'Taldeak',
        ca: 'Grups',
        gl: 'Grupos',
      });
    }
    if (cfg.primaryTabLabelEs === 'Tabla Pitagórica') {
      return pick({
        es: 'Tabla Pitagórica',
        eu: 'Taula Pitagorikoa',
        ca: 'Taula Pitagòrica',
        gl: 'Táboa Pitagórica',
      });
    }
    if (cfg.primaryTabLabelEs === 'Marcos de 10') {
      return pick({
        es: 'Marcos de 10',
        eu: '10eko Markoak',
        ca: 'Marcs de 10',
        gl: 'Marcos de 10',
      });
    }
    return pick({
      es: 'Bloques Base 10',
      eu: '10 Oinarriko Blokeak',
      ca: 'Blocs Base 10',
      gl: 'Bloques Base 10',
    });
  };

  const tabla100TabLabel = pick({
    es: 'Tabla del 100',
    eu: '100eko Taula',
    ca: 'Taula del 100',
    gl: 'Táboa do 100',
  });

  const tabs: { id: string; label: string }[] =
    tabla100Config && tabla100Config.canSwitch
      ? tabla100Config.primaryTab === 'tabla_100'
        ? [
            { id: 'tabla_100', label: tabla100TabLabel },
            { id: 'base_10', label: getPrimaryTabLabel(tabla100Config) },
          ]
        : [
            { id: tabla100Config.primaryTab, label: getPrimaryTabLabel(tabla100Config) },
            { id: 'tabla_100', label: tabla100TabLabel },
          ]
      : [];

  const renderBody = () => {
    if (tabla100Config && effectiveTab === 'tabla_100') {
      return (
        <Tabla100SvgWidget
          config={tabla100Config}
          isDarkStage={isDarkStage}
          resetKey={resetKey}
          locked={locked}
          errorHighlight={errorBlocks.tabla_100}
          onAddSubSync={onTabla100Sync}
          onSnapshotChange={onSnapshotChange}
        />
      );
    }

    if (spec.kind === 'tabla_100' && effectiveTab === 'base_10') {
      const synthSpec: Extract<GimnasioManipulativeSpec, { kind: 'base_10' }> =
        spec.mode === 'decenas'
          ? {
              kind: 'base_10',
              mode: (spec.deltas[0] || 0) >= 0 ? 'add' : 'sub',
              a: spec.start,
              b: Math.abs(spec.deltas[0] || 0),
            }
          : {
              kind: 'base_10',
              mode: 'cdu_zeros',
              a: spec.start,
              b: 0,
            };
      return (
        <Base10Widget
          spec={synthSpec}
          isDarkStage={isDarkStage}
          resetKey={resetKey}
          locked={locked}
          errorBlocks={errorBlocks}
          onSnapshotChange={onSnapshotChange}
          onCarrySync={onBase10CarrySync}
          onResetCarries={onBase10ResetCarries}
          onBorrowBreak={onBase10BorrowBreak}
          silentMode={silentMode}
        />
      );
    }

    switch (spec.kind) {
      case 'ten_frames':
        return (
          <TenFramesWidget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            onSnapshotChange={onSnapshotChange}
          />
        );
      case 'tabla_100':
        return <Tabla100Widget spec={spec} isDarkStage={isDarkStage} resetKey={resetKey} />;
      case 'base_10':
        return (
          <Base10Widget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            locked={locked}
            errorBlocks={errorBlocks}
            onSnapshotChange={onSnapshotChange}
            onCarrySync={onBase10CarrySync}
            onResetCarries={onBase10ResetCarries}
            onBorrowBreak={onBase10BorrowBreak}
            silentMode={silentMode}
          />
        );
      case 'tabla_pitagorica':
        return (
          <TablaPitagoricaWidget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            onSnapshotChange={onSnapshotChange}
          />
        );
      case 'modelo_area':
        return (
          <ModeloAreaWidget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            locked={locked}
            activeCellId={activeCellId}
            onSelectCell={onSelectCell}
            subAreaValues={subAreaValues}
            errorSubAreas={errorSubAreas}
          />
        );
      case 'division_cdu':
        return (
          <DivisionCduWidget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            locked={locked}
            errorTrays={errorBlocks.trays}
            onSnapshotChange={onSnapshotChange}
          />
        );
      case 'tiras_fracciones':
        return <TirasFraccionesWidget spec={spec} isDarkStage={isDarkStage} resetKey={resetKey} />;
      case 'tabla_decimal':
        return (
          <TablaDecimalWidget
            spec={spec}
            isDarkStage={isDarkStage}
            resetKey={resetKey}
            locked={locked}
            decimalShifted={decimalShifted}
            onToggleDecimalShift={onToggleDecimalShift}
            errorHighlight={errorBlocks.tabla_decimal}
            onSnapshotChange={onSnapshotChange}
          />
        );
      case 'cuadricula_10x10':
        return <Cuadricula10x10Widget spec={spec} isDarkStage={isDarkStage} resetKey={resetKey} />;
      case 'jerarquia':
        return <JerarquiaWidget spec={spec} isDarkStage={isDarkStage} resetKey={resetKey} />;
    }
  };

  if (tabs.length === 0) {
    return renderBody();
  }

  return (
    <div className="space-y-2.5">
      <div
        role="tablist"
        aria-label={pick({
          es: 'Cambiar herramienta visual',
          eu: 'Aldatu tresna bisuala',
          ca: 'Canvia l’eina visual',
          gl: 'Cambiar ferramenta visual',
        })}
        className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
          isDarkStage ? 'bg-slate-900/90 border-slate-700' : 'bg-slate-100 border-slate-200'
        }`}
      >
        {tabs.map((tab) => {
          const isActive = effectiveTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange?.(tab.id)}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                isActive
                  ? isDarkStage
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-300/80'
                  : isDarkStage
                  ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {renderBody()}
    </div>
  );
};

/* ============================================================================
 * SVG BLOQUES BASE 10 COMPARTIDOS (Placa 100, Barra 10, Cubo 1 + Cruz Roja X)
 * ========================================================================== */
type BlockTint = 'default' | 'amber' | 'orange' | 'sky' | 'emerald';

function resolveBlockPalette(
  tint: BlockTint,
  defaultFill: string,
  defaultStroke: string
): { fill: string; stroke: string } {
  switch (tint) {
    case 'orange':
      return { fill: '#f97316', stroke: '#c2410c' };
    case 'sky':
      return { fill: '#0ea5e9', stroke: '#0369a1' };
    case 'emerald':
      return { fill: '#10b981', stroke: '#047857' };
    case 'amber':
      return { fill: '#f59e0b', stroke: '#b45309' };
    default:
      return { fill: defaultFill, stroke: defaultStroke };
  }
}

const SvgFlat100: React.FC<{ crossed?: boolean; size?: number; tint?: BlockTint }> = ({
  crossed = false,
  size = 32,
  tint = 'default',
}) => {
  const { fill, stroke } = resolveBlockPalette(tint, '#10b981', '#047857');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0 select-none">
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="4"
        fill={crossed ? '#64748b' : fill}
        fillOpacity={crossed ? 0.28 : 1}
        stroke={crossed ? '#94a3b8' : stroke}
        strokeWidth="2"
      />
      {[8, 14.5, 21, 27.5].map((p) => (
        <g key={p} stroke="#ffffff" strokeOpacity={crossed ? 0.25 : 0.35} strokeWidth="1">
          <line x1={p} y1="3" x2={p} y2="33" />
          <line x1="3" y1={p} x2="33" y2={p} />
        </g>
      ))}
      {crossed && (
        <g stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round">
          <line x1="6" y1="6" x2="30" y2="30" />
          <line x1="30" y1="6" x2="6" y2="30" />
        </g>
      )}
    </svg>
  );
};

const SvgRod10: React.FC<{ crossed?: boolean; height?: number; tint?: BlockTint }> = ({
  crossed = false,
  height = 38,
  tint = 'default',
}) => {
  const { fill, stroke } = resolveBlockPalette(tint, '#0ea5e9', '#0369a1');
  return (
    <svg width={13} height={height} viewBox="0 0 14 42" className="shrink-0 select-none">
      <rect
        x="1.5"
        y="1.5"
        width="11"
        height="39"
        rx="3"
        fill={crossed ? '#64748b' : fill}
        fillOpacity={crossed ? 0.28 : 1}
        stroke={crossed ? '#94a3b8' : stroke}
        strokeWidth="1.5"
      />
      {[9, 17, 25, 33].map((y) => (
        <line
          key={y}
          x1="2.5"
          y1={y}
          x2="11.5"
          y2={y}
          stroke="#ffffff"
          strokeOpacity={crossed ? 0.25 : 0.4}
          strokeWidth="1"
        />
      ))}
      {crossed && (
        <g stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round">
          <line x1="2.5" y1="6" x2="11.5" y2="36" />
          <line x1="11.5" y1="6" x2="2.5" y2="36" />
        </g>
      )}
    </svg>
  );
};

const SvgUnit1: React.FC<{ crossed?: boolean; size?: number; tint?: BlockTint }> = ({
  crossed = false,
  size = 18,
  tint = 'amber',
}) => {
  const { fill, stroke } = resolveBlockPalette(tint, '#f59e0b', '#b45309');
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className="shrink-0 select-none">
      <rect
        x="1.5"
        y="1.5"
        width="17"
        height="17"
        rx="3.5"
        fill={crossed ? '#64748b' : fill}
        fillOpacity={crossed ? 0.28 : 1}
        stroke={crossed ? '#94a3b8' : stroke}
        strokeWidth="1.8"
      />
      {crossed && (
        <g stroke="#ef4444" strokeWidth="2.8" strokeLinecap="round">
          <line x1="4" y1="4" x2="16" y2="16" />
          <line x1="16" y1="4" x2="4" y2="16" />
        </g>
      )}
    </svg>
  );
};

const SvgMiniTransform: React.FC<{
  kind: 'group_ud' | 'group_dc' | 'break_du' | 'break_cd';
}> = ({ kind }) => {
  const isGroup = kind === 'group_ud' || kind === 'group_dc';
  const isUnits = kind === 'group_ud' || kind === 'break_du';
  const arrowStroke = kind === 'group_ud' ? '#0f172a' : '#ffffff';

  const render10Cubes = (x0: number, y0: number, fill: string, stroke: string) =>
    Array.from({ length: 10 }).map((_, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      return (
        <rect
          key={idx}
          x={x0 + col * 4.4}
          y={y0 + row * 4.4}
          width="3.4"
          height="3.4"
          rx="0.8"
          fill={fill}
          stroke={stroke}
          strokeWidth="0.6"
        />
      );
    });

  const render10Rods = (x0: number, y0: number, fill: string, stroke: string) =>
    Array.from({ length: 10 }).map((_, idx) => {
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      return (
        <rect
          key={idx}
          x={x0 + col * 4.2}
          y={y0 + row * 8}
          width="2.6"
          height="6.8"
          rx="0.7"
          fill={fill}
          stroke={stroke}
          strokeWidth="0.5"
        />
      );
    });

  const render1Rod = (x0: number, y0: number, fill: string, stroke: string) => (
    <g>
      <rect x={x0} y={y0} width="5" height="16" rx="1.4" fill={fill} stroke={stroke} strokeWidth="0.9" />
      {[4, 8, 12].map((dy) => (
        <line
          key={dy}
          x1={x0 + 0.8}
          y1={y0 + dy}
          x2={x0 + 4.2}
          y2={y0 + dy}
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />
      ))}
    </g>
  );

  const render1Flat = (x0: number, y0: number, fill: string, stroke: string) => (
    <g>
      <rect x={x0} y={y0} width="15" height="15" rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
      {[5, 10].map((d) => (
        <g key={d} stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.6">
          <line x1={x0 + d} y1={y0 + 1} x2={x0 + d} y2={y0 + 14} />
          <line x1={x0 + 1} y1={y0 + d} x2={x0 + 14} y2={y0 + d} />
        </g>
      ))}
    </g>
  );

  return (
    <svg width="58" height="18" viewBox="0 0 60 18" className="shrink-0 select-none" aria-hidden="true">
      {isGroup ? (
        <>
          {/* Left: resulting 1 larger block */}
          {isUnits
            ? render1Rod(6, 1, '#10b981', '#047857')
            : render1Flat(2, 1.5, '#047857', '#ecfdf5')}
          {/* Center: ← arrow */}
          <path
            d="M31 9 H21 M24.5 5.5 L20.5 9 L24.5 12.5"
            fill="none"
            stroke={arrowStroke}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right: 10 smaller blocks */}
          {isUnits
            ? render10Cubes(35, 5, '#f97316', '#9a3412')
            : render10Rods(35, 1, '#0ea5e9', '#075985')}
        </>
      ) : (
        <>
          {/* Left: 1 larger block */}
          {isUnits
            ? render1Rod(5, 1, '#ffffff', '#0369a1')
            : render1Flat(2, 1.5, '#a7f3d0', '#065f46')}
          {/* Center: → arrow */}
          <path
            d="M21 9 H31 M27.5 5.5 L31.5 9 L27.5 12.5"
            fill="none"
            stroke={arrowStroke}
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right: 10 smaller blocks */}
          {isUnits
            ? render10Cubes(35, 5, '#fbbf24', '#92400e')
            : render10Rods(35, 1, '#bae6fd', '#0369a1')}
        </>
      )}
    </svg>
  );
};

/* ============================================================================
 * 1. TEN-FRAMES (1º EP)
 * ========================================================================== */
const TenFramesWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'ten_frames' }>;
  isDarkStage: boolean;
  resetKey: string;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
}> = ({ spec, isDarkStage, resetKey, onSnapshotChange }) => {
  const { pick } = useTranslation();
  const needsTwoFrames =
    spec.mode === 'add20' ||
    spec.mode === 'sub_cross' ||
    spec.mode === 'double_near' ||
    spec.mode === 'three_addends';
  const frameCount = needsTwoFrames ? 2 : 1;

  const buildInitialCells = (): number[] => {
    const arr = Array(frameCount * 10).fill(0);
    if (spec.mode === 'count') {
      for (let i = 0; i < Math.min(10, spec.a); i += 1) arr[i] = 1;
    } else if (spec.mode === 'make10') {
      for (let i = 0; i < Math.min(10, spec.a); i += 1) arr[i] = 1;
    } else if (spec.mode === 'add20' || spec.mode === 'double_near') {
      for (let i = 0; i < Math.min(20, spec.a); i += 1) arr[i] = 1;
    } else if (spec.mode === 'sub_cross') {
      for (let i = 0; i < Math.min(20, spec.a); i += 1) arr[i] = 1;
    } else if (spec.mode === 'three_addends') {
      for (let i = 0; i < Math.min(10, spec.a); i += 1) arr[i] = 1;
      for (let i = 10; i < Math.min(20, 10 + (spec.c || 0)); i += 1) arr[i] = 2;
    }
    return arr;
  };

  const [cells, setCells] = useState<number[]>(buildInitialCells);

  useEffect(() => {
    setCells(buildInitialCells());
    onSnapshotChange?.({ kind: 'other' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const toggleCell = (idx: number) => {
    setCells((prev) => {
      const next = [...prev];
      if (spec.mode === 'sub_cross') {
        if (next[idx] === 1) next[idx] = 3;
        else if (next[idx] === 3) next[idx] = 1;
      } else {
        if (next[idx] === 0) next[idx] = 2;
        else if (next[idx] === 2) next[idx] = 0;
      }
      return next;
    });
  };

  const hintLabel =
    spec.mode === 'sub_cross'
      ? pick({
          es: 'Toca las fichas para tacharlas',
          eu: 'Ukitu fitxak tatxatzeko',
          ca: 'Toca les fitxes per ratllar-les',
          gl: 'Toca as fichas para tachalos',
        })
      : pick({
          es: 'Toca las casillas vacías para poner fichas',
          eu: 'Ukitu hutsuneak fitxak jartzeko',
          ca: 'Toca les caselles buides per posar fitxes',
          gl: 'Toca as casas baleiras para poñer fichas',
        });

  const activeCount = cells.filter((c) => c === 1 || c === 2).length;
  const crossedCount = cells.filter((c) => c === 3).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span style={{ color: 'var(--stage-muted)' }}>{hintLabel}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono tabular-nums px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-300">
            {spec.mode === 'sub_cross' ? `${activeCount} (−${crossedCount})` : `${activeCount}`}
          </span>
          <button
            type="button"
            onClick={() => setCells(buildInitialCells())}
            aria-label="Reiniciar marco"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold hover:opacity-80 cursor-pointer"
            style={{ borderColor: 'var(--stage-border-subtle)' }}
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className={`grid gap-2.5 ${frameCount === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-xs mx-auto'}`}>
        {Array.from({ length: frameCount }).map((_, fIdx) => (
          <svg
            key={fIdx}
            viewBox="0 0 260 110"
            className="w-full h-auto max-h-[120px] select-none"
            role="img"
            aria-label={`Marco de 10 número ${fIdx + 1}`}
          >
            <rect
              x="4"
              y="4"
              width="252"
              height="102"
              rx="12"
              fill={isDarkStage ? '#0f172a' : '#f8fafc'}
              stroke={isDarkStage ? '#334155' : '#cbd5e1'}
              strokeWidth="2"
            />
            {Array.from({ length: 10 }).map((__, cIdx) => {
              const globalIdx = fIdx * 10 + cIdx;
              const val = cells[globalIdx] || 0;
              const row = Math.floor(cIdx / 5);
              const col = cIdx % 5;
              const x = 10 + col * 48.5;
              const y = 10 + row * 46;
              return (
                <g key={cIdx} onClick={() => toggleCell(globalIdx)} style={{ cursor: 'pointer' }}>
                  <rect
                    x={x}
                    y={y}
                    width="44"
                    height="41"
                    rx="8"
                    fill={isDarkStage ? '#1e293b' : '#ffffff'}
                    stroke={isDarkStage ? '#475569' : '#cbd5e1'}
                    strokeWidth="1.5"
                  />
                  {val === 1 && <circle cx={x + 22} cy={y + 20.5} r="13" fill="#0284c7" />}
                  {val === 2 && <circle cx={x + 22} cy={y + 20.5} r="13" fill="#f59e0b" />}
                  {val === 3 && (
                    <g>
                      <circle cx={x + 22} cy={y + 20.5} r="13" fill="#94a3b8" fillOpacity="0.4" />
                      <line x1={x + 11} y1={y + 10} x2={x + 33} y2={y + 31} stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
                      <line x1={x + 33} y1={y + 10} x2={x + 11} y2={y + 31} stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. TABLA DEL 100 (1º-2º EP)
 * ========================================================================== */
const Tabla100Widget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'tabla_100' }>;
  isDarkStage: boolean;
  resetKey: string;
}> = ({ spec, isDarkStage, resetKey }) => {
  const { pick } = useTranslation();
  const [cursor, setCursor] = useState<number>(spec.start);
  const [trail, setTrail] = useState<number[]>([spec.start]);

  useEffect(() => {
    setCursor(spec.start);
    setTrail([spec.start]);
  }, [resetKey, spec.start]);

  const moveCursor = (delta: number) => {
    setCursor((prev) => {
      const next = Math.max(1, Math.min(100, prev + delta));
      setTrail((t) => [...t.slice(-6), next]);
      return next;
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[-10, -1, 1, 10].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => moveCursor(d)}
              className="min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-black font-mono tabular-nums oculux-stage-option cursor-pointer"
            >
              {d > 0 ? `+${d}` : d}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-black font-mono tabular-nums px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300">
            {pick({ es: 'Casilla', eu: 'Laukitxoa', ca: 'Casella', gl: 'Casa' })}: {cursor}
          </span>
          <button
            type="button"
            onClick={() => {
              setCursor(spec.start);
              setTrail([spec.start]);
            }}
            aria-label="Reiniciar tabla"
            className="p-1.5 rounded-lg border text-xs cursor-pointer"
            style={{ borderColor: 'var(--stage-border-subtle)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-10 gap-0.5 max-w-[330px] mx-auto select-none">
        {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
          const isCurrent = n === cursor;
          const isStart = n === spec.start;
          const inTrail = trail.includes(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => {
                setCursor(n);
                setTrail((t) => [...t.slice(-6), n]);
              }}
              className={`h-6 text-[10px] font-bold font-mono tabular-nums rounded transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-amber-400 text-slate-950 font-black ring-2 ring-amber-600'
                  : isStart
                  ? 'bg-sky-500 text-white font-black'
                  : inTrail
                  ? isDarkStage
                    ? 'bg-sky-900/60 text-sky-200'
                    : 'bg-sky-100 text-sky-900'
                  : isDarkStage
                  ? 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. BLOQUES BASE 10 SINCRONIZADOS (SUMA, RESTA CON TACHADO, GRUPOS IGUALES)
 * ========================================================================== */
interface Base10BlockItem {
  id: string;
  source: 'a' | 'b' | 'exchanged';
  crossed: boolean;
}

interface CduCounts {
  c: number;
  d: number;
  u: number;
}

const Base10Widget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'base_10' }>;
  isDarkStage: boolean;
  resetKey: string;
  locked: boolean;
  errorBlocks: Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean>;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
  onCarrySync?: (targetCol: 'D' | 'C', carryValue: number) => void;
  onResetCarries?: () => void;
  onBorrowBreak?: (fromCol: 'C' | 'D', toCol: 'D' | 'U') => void;
  silentMode?: boolean;
}> = ({
  spec,
  isDarkStage,
  resetKey,
  locked,
  errorBlocks,
  onSnapshotChange,
  onCarrySync,
  onResetCarries,
  onBorrowBreak,
  silentMode = false,
}) => {
  const { pick } = useTranslation();
  const isLargeBase10 =
    spec.mode !== 'repeated_add' &&
    (spec.c !== undefined || Math.max(spec.a, spec.b) >= 1000);

  const buildInitialItems = () => {
    const cItems: Base10BlockItem[] = [];
    const dItems: Base10BlockItem[] = [];
    const uItems: Base10BlockItem[] = [];

    if (spec.mode !== 'add' && !isLargeBase10) {
      const aC = Math.floor(spec.a / 100);
      const aD = Math.floor((spec.a % 100) / 10);
      const aU = spec.a % 10;

      for (let i = 0; i < aC; i += 1) cItems.push({ id: `ac_${i}`, source: 'a', crossed: false });
      for (let i = 0; i < aD; i += 1) dItems.push({ id: `ad_${i}`, source: 'a', crossed: false });
      for (let i = 0; i < aU; i += 1) uItems.push({ id: `au_${i}`, source: 'a', crossed: false });
    }

    return { cItems, dItems, uItems };
  };

  const [blocks, setBlocks] = useState(buildInitialItems);
  const [addPhase, setAddPhase] = useState<'build' | 'joined'>('build');
  const [sum1, setSum1] = useState<CduCounts>({ c: 0, d: 0, u: 0 });
  const [sum2, setSum2] = useState<CduCounts>({ c: 0, d: 0, u: 0 });
  const [groupCounts, setGroupCounts] = useState<number[]>(() =>
    Array(spec.groups || 3).fill(0)
  );

  useEffect(() => {
    setBlocks(buildInitialItems());
    setAddPhase('build');
    setSum1({ c: 0, d: 0, u: 0 });
    setSum2({ c: 0, d: 0, u: 0 });
    setGroupCounts(Array(spec.groups || 3).fill(0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const exp1: CduCounts = isLargeBase10
    ? { c: 0, d: 0, u: 0 }
    : {
        c: Math.floor(spec.a / 100),
        d: Math.floor((spec.a % 100) / 10),
        u: spec.a % 10,
      };
  const exp2: CduCounts = isLargeBase10
    ? { c: 0, d: 0, u: 0 }
    : {
        c: Math.floor(spec.b / 100),
        d: Math.floor((spec.b % 100) / 10),
        u: spec.b % 10,
      };
  const sum1Ok = sum1.c === exp1.c && sum1.d === exp1.d && sum1.u === exp1.u;
  const sum2Ok = sum2.c === exp2.c && sum2.d === exp2.d && sum2.u === exp2.u;
  const bothSummandsReady = sum1Ok && sum2Ok;
  const untouchedAdd =
    sum1.c === 0 && sum1.d === 0 && sum1.u === 0 && sum2.c === 0 && sum2.d === 0 && sum2.u === 0;

  // Emit snapshot to parent for validation
  useEffect(() => {
    if (!onSnapshotChange) return;
    if (isLargeBase10) {
      onSnapshotChange({ kind: 'other' });
      return;
    }
    if (spec.mode === 'repeated_add') {
      onSnapshotChange({
        kind: 'repeated_add',
        groupCounts,
      });
    } else if (spec.mode === 'sub') {
      onSnapshotChange({
        kind: 'base10_sub',
        crossedC: blocks.cItems.filter((b) => b.crossed).length,
        crossedD: blocks.dItems.filter((b) => b.crossed).length,
        crossedU: blocks.uItems.filter((b) => b.crossed).length,
      });
    } else if (spec.mode === 'add') {
      if (addPhase === 'build') {
        onSnapshotChange({
          kind: 'base10_add',
          phase: 'build',
          sum1Ok,
          sum2Ok,
          untouched: untouchedAdd,
          colC: sum1.c + sum2.c,
          colD: sum1.d + sum2.d,
          colU: sum1.u + sum2.u,
        });
      } else {
        onSnapshotChange({
          kind: 'base10_add',
          phase: 'joined',
          sum1Ok: true,
          sum2Ok: true,
          untouched: false,
          colC: blocks.cItems.length,
          colD: blocks.dItems.length,
          colU: blocks.uItems.length,
        });
      }
    } else {
      onSnapshotChange({ kind: 'other' });
    }
  }, [
    addPhase,
    blocks,
    groupCounts,
    isLargeBase10,
    onSnapshotChange,
    spec.mode,
    sum1,
    sum1Ok,
    sum2,
    sum2Ok,
    untouchedAdd,
  ]);

  if (isLargeBase10) {
    return (
      <LargePlaceValueBorrowWidget
        spec={spec}
        isDarkStage={isDarkStage}
        resetKey={resetKey}
        locked={locked}
        silentMode={silentMode}
      />
    );
  }

  // MODO GRUPOS IGUALES (2º EP Escalón 8: suma repetida, sin ×)
  if (spec.mode === 'repeated_add') {
    const groups = spec.groups || 3;
    const perGroup = spec.perGroup || 5;
    const totalPlaced = groupCounts.reduce((acc, n) => acc + n, 0);

    const adjustTray = (idx: number, delta: number) => {
      if (locked) return;
      setGroupCounts((prev) =>
        prev.map((val, i) => (i === idx ? Math.max(0, Math.min(perGroup + 3, val + delta)) : val))
      );
    };

    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: `Toca cada bandeja para colocar ${perGroup} cubos iguales en cada una:`,
              eu: `Ukitu erretilu bakoitza ${perGroup} kubo berdin jartzeko:`,
              ca: `Toca cada safata per col·locar ${perGroup} cubs iguals a cadascuna:`,
              gl: `Toca cada bandexa para colocar ${perGroup} cubos iguais en cada unha:`,
            })}
          </span>
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-700 dark:text-amber-300">
              {totalPlaced}
            </span>
            <button
              type="button"
              disabled={locked}
              onClick={() => setGroupCounts(Array(groups).fill(0))}
              aria-label="Vaciar bandejas"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div
          className={`grid grid-cols-2 sm:grid-cols-3 gap-2 p-1 rounded-2xl ${
            errorBlocks.trays ? 'ring-2 ring-rose-500 bg-rose-500/10' : ''
          }`}
        >
          {groupCounts.map((count, gIdx) => {
            const matches = count === perGroup;
            return (
              <div
                key={gIdx}
                className={`p-2 rounded-xl border flex flex-col justify-between gap-1.5 min-h-[72px] transition-all ${
                  matches
                    ? isDarkStage
                      ? 'bg-emerald-500/15 border-emerald-500/60'
                      : 'bg-emerald-50 border-emerald-400'
                    : isDarkStage
                    ? 'bg-slate-900 border-slate-700'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-black font-mono tabular-nums">
                  <span style={{ color: 'var(--stage-muted)' }}>#{gIdx + 1}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={locked || count === 0}
                      onClick={() => adjustTray(gIdx, -1)}
                      aria-label={`Quitar uno del grupo ${gIdx + 1}`}
                      className="w-6 h-6 rounded-md border flex items-center justify-center disabled:opacity-35 oculux-stage-option cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="min-w-[18px] text-center">{count}</span>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => adjustTray(gIdx, 1)}
                      aria-label={`Añadir uno al grupo ${gIdx + 1}`}
                      className="w-6 h-6 rounded-md border flex items-center justify-center bg-amber-400 border-amber-600 text-slate-950 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => adjustTray(gIdx, 1)}
                  className="flex flex-wrap items-center justify-center gap-1 min-h-[28px] cursor-pointer"
                >
                  {count === 0 ? (
                    <span className="text-[11px] font-bold opacity-55">+1</span>
                  ) : (
                    Array.from({ length: count }).map((__, i) => (
                      <SvgUnit1 key={i} size={15} />
                    ))
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MODO SUMA EN 2 FASES (Construir Sumando 1 Naranja + Sumando 2 Azul -> Juntar y Agrupar)
  // =========================================================================
  if (spec.mode === 'add') {
    const adjustSummand = (which: 1 | 2, unit: keyof CduCounts, delta: 1 | -1) => {
      if (locked) return;
      const setter = which === 1 ? setSum1 : setSum2;
      setter((prev) => ({
        ...prev,
        [unit]: Math.max(0, Math.min(12, prev[unit] + delta)),
      }));
    };

    const handleMontarPorMi = () => {
      if (locked) return;
      setSum1(exp1);
      setSum2(exp2);
    };

    const handleJoinSummands = () => {
      if (locked || !bothSummandsReady) return;
      const cItems: Base10BlockItem[] = [
        ...Array.from({ length: sum1.c }, (_, i) => ({ id: `ac_${i}`, source: 'a' as const, crossed: false })),
        ...Array.from({ length: sum2.c }, (_, i) => ({ id: `bc_${i}`, source: 'b' as const, crossed: false })),
      ];
      const dItems: Base10BlockItem[] = [
        ...Array.from({ length: sum1.d }, (_, i) => ({ id: `ad_${i}`, source: 'a' as const, crossed: false })),
        ...Array.from({ length: sum2.d }, (_, i) => ({ id: `bd_${i}`, source: 'b' as const, crossed: false })),
      ];
      const uItems: Base10BlockItem[] = [
        ...Array.from({ length: sum1.u }, (_, i) => ({ id: `au_${i}`, source: 'a' as const, crossed: false })),
        ...Array.from({ length: sum2.u }, (_, i) => ({ id: `bu_${i}`, source: 'b' as const, crossed: false })),
      ];
      setBlocks({ cItems, dItems, uItems });
      setAddPhase('joined');
    };

    const handleResetAdd = () => {
      if (locked) return;
      setAddPhase('build');
      setSum1({ c: 0, d: 0, u: 0 });
      setSum2({ c: 0, d: 0, u: 0 });
      setBlocks({ cItems: [], dItems: [], uItems: [] });
      onResetCarries?.();
    };

    const tintForSource = (src: Base10BlockItem['source']): BlockTint =>
      src === 'a' ? 'orange' : src === 'b' ? 'sky' : 'emerald';

    // FASE 1: CONSTRUIR CADA SUMANDO POR SEPARADO
    if (addPhase === 'build') {
      const renderSummandZone = (
        which: 1 | 2,
        targetNum: number,
        counts: CduCounts,
        isReady: boolean
      ) => {
        const isOrange = which === 1;
        const blockTint: BlockTint = isOrange ? 'orange' : 'sky';
        const builtTotal = counts.c * 100 + counts.d * 10 + counts.u;
        const showErrorRing = errorBlocks.trays && !isReady;

        const boxClass = showErrorRing
          ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
          : isReady
          ? isDarkStage
            ? 'bg-emerald-500/10 border-emerald-500/60'
            : 'bg-emerald-50/75 border-emerald-400'
          : isOrange
          ? isDarkStage
            ? 'bg-orange-950/25 border-orange-500/45'
            : 'bg-orange-50/75 border-orange-300'
          : isDarkStage
          ? 'bg-sky-950/25 border-sky-500/45'
          : 'bg-sky-50/75 border-sky-300';

        const headerAccent = isOrange
          ? 'text-orange-700 dark:text-orange-300'
          : 'text-sky-700 dark:text-sky-300';

        const swatchBg = isOrange ? 'bg-orange-500' : 'bg-sky-500';
        const plusBtnCls = isOrange
          ? 'bg-orange-500 hover:bg-orange-400 border-orange-700 text-white'
          : 'bg-sky-500 hover:bg-sky-400 border-sky-700 text-white';

        const columns: { key: keyof CduCounts; label: string; btnLabel: string }[] = [
          { key: 'c', label: 'C', btnLabel: '+1C' },
          { key: 'd', label: 'D', btnLabel: '+1D' },
          { key: 'u', label: 'U', btnLabel: '+1U' },
        ];

        return (
          <div className={`rounded-xl border p-2 space-y-1.5 transition-all ${boxClass}`}>
            <div className="flex items-center justify-between gap-2 text-xs font-black">
              <div className={`flex items-center gap-1.5 ${headerAccent}`}>
                <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${swatchBg}`} />
                <span>
                  {pick({
                    es: `Sumando ${which}:`,
                    eu: `${which}. batugaia:`,
                    ca: `Sumand ${which}:`,
                    gl: `Sumando ${which}:`,
                  })}{' '}
                  <span className="font-mono tabular-nums text-sm">{formatEsNumber(targetNum)}</span>
                </span>
              </div>

              <div className="flex items-center gap-1.5 font-mono tabular-nums text-[11px]">
                <span style={{ color: 'var(--stage-muted)' }}>
                  {formatEsNumber(builtTotal)} / {formatEsNumber(targetNum)}
                </span>
                {isReady && (
                  <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-300 font-black">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{pick({ es: 'Listo', eu: 'Prest', ca: 'Llest', gl: 'Listo' })}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {columns.map((col) => {
                const count = counts[col.key];
                return (
                  <div
                    key={col.key}
                    className={`rounded-lg border p-1.5 flex flex-col justify-between gap-1 ${
                      isDarkStage ? 'bg-slate-900/90 border-slate-700/80' : 'bg-white/90 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-black font-mono tabular-nums">
                      <span className={headerAccent}>{col.label}</span>
                      <span style={{ color: 'var(--stage-muted)' }}>{count}</span>
                    </div>

                    <div className="min-h-[34px] flex flex-wrap items-center justify-center gap-0.5 content-center">
                      {count === 0 ? (
                        <span className="text-[10px] opacity-30 font-mono">0</span>
                      ) : col.key === 'c' ? (
                        Array.from({ length: count }).map((_, i) => (
                          <SvgFlat100 key={i} size={20} tint={blockTint} />
                        ))
                      ) : col.key === 'd' ? (
                        Array.from({ length: count }).map((_, i) => (
                          <SvgRod10 key={i} height={28} tint={blockTint} />
                        ))
                      ) : (
                        Array.from({ length: count }).map((_, i) => (
                          <SvgUnit1 key={i} size={13} tint={blockTint} />
                        ))
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={locked || count === 0}
                        onClick={() => adjustSummand(which, col.key, -1)}
                        aria-label={`Quitar 1 ${col.label} del sumando ${which}`}
                        className={`h-7 px-1.5 rounded-md border text-xs font-black flex items-center justify-center disabled:opacity-35 cursor-pointer ${
                          isDarkStage
                            ? 'bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700'
                            : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        −
                      </button>
                      <button
                        type="button"
                        disabled={locked || count >= 12}
                        onClick={() => adjustSummand(which, col.key, 1)}
                        aria-label={`Añadir 1 ${col.label} al sumando ${which}`}
                        className={`flex-1 h-7 px-1 rounded-md border text-[11px] font-black font-mono flex items-center justify-center disabled:opacity-40 cursor-pointer transition-colors ${plusBtnCls}`}
                      >
                        {col.btnLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      };

      return (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: '1. Coloca los bloques de cada sumando y luego júntalos:',
                eu: '1. Jarri batugai bakoitzaren blokeak eta gero elkartu:',
                ca: '1. Col·loca els blocs de cada sumand i després ajunta’ls:',
                gl: '1. Coloca os bloques de cada sumando e despois xúntaos:',
              })}
            </span>
            <div className="flex items-center gap-1.5">
              {!bothSummandsReady && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={handleMontarPorMi}
                  className="px-2 py-1 rounded-lg border text-[11px] font-bold hover:opacity-85 cursor-pointer"
                  style={{ borderColor: 'var(--stage-border-subtle)', color: 'var(--stage-muted)' }}
                >
                  {pick({
                    es: 'Montar por mí',
                    eu: 'Osatu nire ordez',
                    ca: 'Munta per mi',
                    gl: 'Montar por min',
                  })}
                </button>
              )}
              <button
                type="button"
                disabled={locked}
                onClick={handleResetAdd}
                aria-label="Reiniciar bloques"
                className="p-1.5 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--stage-border-subtle)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {renderSummandZone(1, spec.a, sum1, sum1Ok)}
          {renderSummandZone(2, spec.b, sum2, sum2Ok)}

          <button
            type="button"
            disabled={locked || !bothSummandsReady}
            onClick={handleJoinSummands}
            className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition-all ${
              bothSummandsReady
                ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 text-white shadow-sm cursor-pointer'
                : isDarkStage
                ? 'bg-slate-800/70 border-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>
              {pick({
                es: 'Juntar sumandos',
                eu: 'Batugaiak elkartu',
                ca: 'Ajuntar sumands',
                gl: 'Xuntar sumandos',
              })}
            </span>
          </button>
        </div>
      );
    }

    // FASE 2: BLOQUES UNIDOS EN C | D | U Y AGRUPACIÓN (CANJE +1)
    const canGroupUD = blocks.uItems.length >= 10;
    const canGroupDC = blocks.dItems.length >= 10;
    const hasExchanged =
      blocks.cItems.some((b) => b.source === 'exchanged') ||
      blocks.dItems.some((b) => b.source === 'exchanged');

    const handleGroupUD = () => {
      if (!canGroupUD || locked) return;
      setBlocks((prev) => ({
        ...prev,
        uItems: prev.uItems.slice(10),
        dItems: [
          ...prev.dItems,
          { id: `gd_${Date.now()}_${prev.dItems.length}`, source: 'exchanged', crossed: false },
        ],
      }));
      if (!silentMode) {
        onCarrySync?.('D', 1);
      }
    };

    const handleGroupDC = () => {
      if (!canGroupDC || locked) return;
      setBlocks((prev) => ({
        ...prev,
        dItems: prev.dItems.slice(10),
        cItems: [
          ...prev.cItems,
          { id: `gc_${Date.now()}_${prev.cItems.length}`, source: 'exchanged', crossed: false },
        ],
      }));
      if (!silentMode) {
        onCarrySync?.('C', 1);
      }
    };

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            {(canGroupUD || canGroupDC) && !silentMode ? (
              <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                {pick({
                  es: '2. Pulsa el botón debajo de la columna con 10 o más bloques para agrupar:',
                  eu: '2. Sakatu 10 bloke edo gehiago dituen zutabearen azpiko botoia:',
                  ca: '2. Prem el botó sota la columna amb 10 o més blocs per agrupar:',
                  gl: '2. Preme o botón baixo a columna con 10 ou máis bloques para agrupar:',
                })}
              </span>
            ) : silentMode ? (
              <span className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
                {pick({
                  es: '2. Decide si necesitas agrupar antes de escribir el resultado.',
                  eu: '2. Erabaki bildu behar duzun emaitza idatzi aurretik.',
                  ca: '2. Decideix si cal agrupar abans d’escriure el resultat.',
                  gl: '2. Decide se necesitas agrupar antes de escribir o resultado.',
                })}
              </span>
            ) : (
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                <span>
                  {pick({
                    es: '2. Bloques unidos. Escribe el resultado en el algoritmo.',
                    eu: '2. Blokeak bilduta. Idatzi emaitza algoritmoan.',
                    ca: '2. Blocs units. Escriu el resultat a l’algoritme.',
                    gl: '2. Bloques unidos. Escribe o resultado no algoritmo.',
                  })}
                </span>
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={locked}
            onClick={handleResetAdd}
            aria-label="Volver a construir"
            className="p-1.5 rounded-lg border text-xs cursor-pointer shrink-0"
            style={{ borderColor: 'var(--stage-border-subtle)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Leyenda coherente por sumando */}
        <div
          className="flex flex-wrap items-center gap-3 text-[11px] font-bold"
          style={{ color: 'var(--stage-muted)' }}
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" />
            <span className="font-mono tabular-nums">{formatEsNumber(spec.a)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" />
            <span className="font-mono tabular-nums">{formatEsNumber(spec.b)}</span>
          </span>
          {hasExchanged && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                <span>
                  {silentMode
                    ? pick({ es: 'Canje', eu: 'Trukaketa', ca: 'Bescanvi', gl: 'Troco' })
                    : pick({
                        es: 'Canje (+1 llevada)',
                        eu: 'Trukaketa (+1 bururako)',
                        ca: 'Bescanvi (+1 portada)',
                        gl: 'Troco (+1 levada)',
                      })}
                </span>
              </span>
            </>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 items-start">
          {/* Columna Centenas (100) — sin botón debajo */}
          <div className="flex flex-col gap-1.5">
            <div
              className={`p-2 rounded-xl border transition-all ${
                errorBlocks.C
                  ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700'
                  : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="text-[11px] font-black mb-1.5 flex items-center justify-between font-mono tabular-nums">
                <span style={{ color: 'var(--stage-muted)' }}>C (100)</span>
                <span>{blocks.cItems.length}</span>
              </div>
              <div className="flex flex-wrap gap-1 min-h-[54px] items-start content-start">
                {blocks.cItems.map((item) => (
                  <span
                    key={item.id}
                    className={item.source === 'exchanged' ? 'oculux-jump-from-right inline-block' : 'inline-block'}
                  >
                    <SvgFlat100 size={28} tint={tintForSource(item.source)} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Columna Decenas (10) — botón ← Agrupar 10 D en 1 C debajo si hay >= 10 */}
          <div className="flex flex-col gap-1.5">
            <div
              className={`p-2 rounded-xl border transition-all ${
                errorBlocks.D
                  ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700'
                  : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="text-[11px] font-black mb-1.5 flex items-center justify-between font-mono tabular-nums">
                <span style={{ color: 'var(--stage-muted)' }}>D (10)</span>
                <span>{blocks.dItems.length}</span>
              </div>
              <div className="flex flex-wrap gap-1 min-h-[54px] items-end content-start">
                {blocks.dItems.map((item) => (
                  <span
                    key={item.id}
                    className={item.source === 'exchanged' ? 'oculux-jump-from-right inline-block' : 'inline-block'}
                  >
                    <SvgRod10 height={36} tint={tintForSource(item.source)} />
                  </span>
                ))}
              </div>
            </div>
            {canGroupDC && (
              <button
                type="button"
                disabled={locked}
                onClick={handleGroupDC}
                className={`w-full min-h-[46px] px-1.5 py-1.5 rounded-xl border-2 border-emerald-700 bg-emerald-500 hover:bg-emerald-400 text-white shadow-md flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors ${
                  silentMode ? '' : 'oculux-regroup-pulse'
                }`}
              >
                <SvgMiniTransform kind="group_dc" />
                <span className="text-[10.5px] sm:text-[11px] font-black leading-tight">
                  {pick({
                    es: '← Agrupar 10 D en 1 C',
                    eu: '← Bildu 10 H → 1 E',
                    ca: '← Agrupar 10 D en 1 C',
                    gl: '← Agrupar 10 D en 1 C',
                  })}
                </span>
              </button>
            )}
          </div>

          {/* Columna Unidades (1) — botón ← Agrupar 10 U en 1 D debajo si hay >= 10 */}
          <div className="flex flex-col gap-1.5">
            <div
              className={`p-2 rounded-xl border transition-all ${
                errorBlocks.U
                  ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700'
                  : 'bg-slate-50/80 border-slate-200'
              }`}
            >
              <div className="text-[11px] font-black mb-1.5 flex items-center justify-between font-mono tabular-nums">
                <span style={{ color: 'var(--stage-muted)' }}>U (1)</span>
                <span>{blocks.uItems.length}</span>
              </div>
              <div className="flex flex-wrap gap-1 min-h-[54px] items-start content-start">
                {blocks.uItems.map((item) => (
                  <SvgUnit1 key={item.id} size={18} tint={tintForSource(item.source)} />
                ))}
              </div>
            </div>
            {canGroupUD && (
              <button
                type="button"
                disabled={locked}
                onClick={handleGroupUD}
                className={`w-full min-h-[46px] px-1.5 py-1.5 rounded-xl border-2 border-amber-600 bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors ${
                  silentMode ? '' : 'oculux-regroup-pulse'
                }`}
              >
                <SvgMiniTransform kind="group_ud" />
                <span className="text-[10.5px] sm:text-[11px] font-black leading-tight">
                  {pick({
                    es: '← Agrupar 10 U en 1 D',
                    eu: '← Bildu 10 B → 1 H',
                    ca: '← Agrupar 10 U en 1 D',
                    gl: '← Agrupar 10 U en 1 D',
                  })}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // MODO C-D-U ZEROS (2º EP Escalón 2) y MODO RESTA CON TACHADO Y CANJE
  const isPlaceValueDemo = spec.mode === 'cdu_zeros';
  const isSub = spec.mode === 'sub';

  const uncrossedC = blocks.cItems.filter((b) => !b.crossed).length;
  const uncrossedD = blocks.dItems.filter((b) => !b.crossed).length;
  const crossedC = blocks.cItems.filter((b) => b.crossed).length;
  const crossedD = blocks.dItems.filter((b) => b.crossed).length;
  const crossedU = blocks.uItems.filter((b) => b.crossed).length;

  const subC = Math.floor(spec.b / 100);
  const subD = Math.floor((spec.b % 100) / 10);
  const subU = spec.b % 10;

  const canOpenDU = isSub && uncrossedD >= 1;
  const canOpenCD = isSub && uncrossedC >= 1;

  const toggleCross = (col: 'cItems' | 'dItems' | 'uItems', idx: number) => {
    if (!isSub || locked) return;
    setBlocks((prev) => ({
      ...prev,
      [col]: prev[col].map((item, i) => (i === idx ? { ...item, crossed: !item.crossed } : item)),
    }));
  };

  const handleOpenDU = () => {
    if (!canOpenDU || locked) return;
    setBlocks((prev) => {
      const idx = prev.dItems.findIndex((b) => !b.crossed);
      if (idx < 0) return prev;
      const nextD = [...prev.dItems.slice(0, idx), ...prev.dItems.slice(idx + 1)];
      const extraU: Base10BlockItem[] = Array.from({ length: 10 }, (_, k) => ({
        id: `ou_${Date.now()}_${k}`,
        source: 'exchanged',
        crossed: false,
      }));
      return { ...prev, dItems: nextD, uItems: [...prev.uItems, ...extraU] };
    });
    onBorrowBreak?.('D', 'U');
  };

  const handleOpenCD = () => {
    if (!canOpenCD || locked) return;
    setBlocks((prev) => {
      const idx = prev.cItems.findIndex((b) => !b.crossed);
      if (idx < 0) return prev;
      const nextC = [...prev.cItems.slice(0, idx), ...prev.cItems.slice(idx + 1)];
      const extraD: Base10BlockItem[] = Array.from({ length: 10 }, (_, k) => ({
        id: `od_${Date.now()}_${k}`,
        source: 'exchanged',
        crossed: false,
      }));
      return { ...prev, cItems: nextC, dItems: [...prev.dItems, ...extraD] };
    });
    onBorrowBreak?.('C', 'D');
  };

  const uncrossedU = blocks.uItems.filter((b) => !b.crossed).length;
  const needsBorrowDU = isSub && uncrossedU < subU && canOpenDU;
  const needsBorrowCD = isSub && uncrossedD < subD && canOpenCD;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isSub ? (
          <div className="flex-1 min-w-0 text-[11px] font-bold flex flex-wrap items-center gap-2" style={{ color: 'var(--stage-muted)' }}>
            <span>
              {pick({
                es: `Toca los bloques para tachar ${subC > 0 ? `${subC} C, ` : ''}${subD} D y ${subU} U:`,
                eu: `Ukitu blokeak ${subC > 0 ? `${subC} E, ` : ''}${subD} H eta ${subU} B tatxatzeko:`,
                ca: `Toca els blocs per ratllar ${subC > 0 ? `${subC} C, ` : ''}${subD} D i ${subU} U:`,
                gl: `Toca os bloques para tachar ${subC > 0 ? `${subC} C, ` : ''}${subD} D e ${subU} U:`,
              })}
            </span>
            <span className="font-mono tabular-nums px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300">
              ✕ {crossedC}C · {crossedD}D · {crossedU}U
            </span>
          </div>
        ) : (
          <div className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
            C · D · U
          </div>
        )}

        <button
          type="button"
          disabled={locked}
          onClick={() => setBlocks(buildInitialItems())}
          aria-label="Reiniciar bloques"
          className="p-1.5 rounded-lg border text-xs cursor-pointer shrink-0"
          style={{ borderColor: 'var(--stage-border-subtle)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 items-start">
        {/* Columna Centenas (100) — botón Romper 1 C en 10 D → debajo si hay >= 1 C */}
        <div className="flex flex-col gap-1.5">
          <div
            className={`p-2 rounded-xl border transition-all ${
              errorBlocks.C
                ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                : isDarkStage
                ? 'bg-slate-900 border-slate-700'
                : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <div className="text-[11px] font-black text-emerald-700 dark:text-emerald-300 mb-1.5 flex items-center justify-between font-mono tabular-nums">
              <span>C (100)</span>
              {!isPlaceValueDemo && (
                <span>{isSub ? `${crossedC}/${subC}` : blocks.cItems.length}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1 min-h-[48px] items-start content-start">
              {blocks.cItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!isSub || locked}
                  onClick={() => toggleCross('cItems', idx)}
                  className={isSub ? 'cursor-pointer transition-transform active:scale-90' : 'cursor-default'}
                >
                  <SvgFlat100 crossed={item.crossed} size={28} />
                </button>
              ))}
            </div>
          </div>
          {canOpenCD && (
            <button
              type="button"
              disabled={locked}
              onClick={(e) => {
                e.currentTarget.blur();
                handleOpenCD();
              }}
              className={`w-full min-h-[46px] px-1.5 py-1.5 rounded-xl border-2 border-emerald-800 bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors ${
                needsBorrowCD && !silentMode ? 'oculux-regroup-pulse shadow-md' : ''
              }`}
            >
              <SvgMiniTransform kind="break_cd" />
              <span className="text-[10.5px] sm:text-[11px] font-black leading-tight">
                {pick({
                  es: 'Romper 1 C en 10 D →',
                  eu: 'Hautsi 1 E → 10 H →',
                  ca: 'Trenca 1 C en 10 D →',
                  gl: 'Romper 1 C en 10 D →',
                })}
              </span>
            </button>
          )}
        </div>

        {/* Columna Decenas (10) — botón Romper 1 D en 10 U → debajo si hay >= 1 D */}
        <div className="flex flex-col gap-1.5">
          <div
            className={`p-2 rounded-xl border transition-all ${
              errorBlocks.D
                ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                : isDarkStage
                ? 'bg-slate-900 border-slate-700'
                : 'bg-sky-50/70 border-sky-200'
            }`}
          >
            <div className="text-[11px] font-black text-sky-700 dark:text-sky-300 mb-1.5 flex items-center justify-between font-mono tabular-nums">
              <span>D (10)</span>
              {!isPlaceValueDemo && (
                <span>{isSub ? `${crossedD}/${subD}` : blocks.dItems.length}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1 min-h-[48px] items-end content-start">
              {blocks.dItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!isSub || locked}
                  onClick={() => toggleCross('dItems', idx)}
                  style={
                    item.source === 'exchanged'
                      ? { animationDelay: `${(idx % 10) * 18}ms` }
                      : undefined
                  }
                  className={`${
                    item.source === 'exchanged' ? 'oculux-jump-from-left ' : ''
                  }${isSub ? 'cursor-pointer transition-transform active:scale-90' : 'cursor-default'}`}
                >
                  <SvgRod10 crossed={item.crossed} height={36} />
                </button>
              ))}
            </div>
          </div>
          {canOpenDU && (
            <button
              type="button"
              disabled={locked}
              onClick={(e) => {
                e.currentTarget.blur();
                handleOpenDU();
              }}
              className={`w-full min-h-[46px] px-1.5 py-1.5 rounded-xl border-2 border-sky-700 bg-sky-500 hover:bg-sky-400 text-white shadow-sm flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors ${
                needsBorrowDU && !silentMode ? 'oculux-regroup-pulse shadow-md' : ''
              }`}
            >
              <SvgMiniTransform kind="break_du" />
              <span className="text-[10.5px] sm:text-[11px] font-black leading-tight">
                {pick({
                  es: 'Romper 1 D en 10 U →',
                  eu: 'Hautsi 1 H → 10 B →',
                  ca: 'Trenca 1 D en 10 U →',
                  gl: 'Romper 1 D en 10 U →',
                })}
              </span>
            </button>
          )}
        </div>

        {/* Columna Unidades (1) — sin botón debajo */}
        <div className="flex flex-col gap-1.5">
          <div
            className={`p-2 rounded-xl border transition-all ${
              errorBlocks.U
                ? 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/10'
                : isDarkStage
                ? 'bg-slate-900 border-slate-700'
                : 'bg-amber-50/70 border-amber-200'
            }`}
          >
            <div className="text-[11px] font-black text-amber-700 dark:text-amber-300 mb-1.5 flex items-center justify-between font-mono tabular-nums">
              <span>U (1)</span>
              {!isPlaceValueDemo && (
                <span>{isSub ? `${crossedU}/${subU}` : blocks.uItems.length}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1 min-h-[48px] items-start content-start">
              {blocks.uItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!isSub || locked}
                  onClick={() => toggleCross('uItems', idx)}
                  style={
                    item.source === 'exchanged'
                      ? { animationDelay: `${(idx % 10) * 18}ms` }
                      : undefined
                  }
                  className={`${
                    item.source === 'exchanged' ? 'oculux-jump-from-left ' : ''
                  }${isSub ? 'cursor-pointer transition-transform active:scale-90' : 'cursor-default'}`}
                >
                  <SvgUnit1
                    crossed={item.crossed}
                    size={18}
                    tint="amber"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LargePlaceValueBorrowWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'base_10' }>;
  isDarkStage: boolean;
  resetKey: string;
  locked: boolean;
  silentMode?: boolean;
}> = ({ spec, isDarkStage, resetKey, locked, silentMode = false }) => {
  const { pick } = useTranslation();
  const isSub = spec.mode === 'sub';
  const hasThird = !isSub && typeof spec.c === 'number';
  const cVal = hasThird ? spec.c! : 0;
  const ans = isSub ? Math.max(0, spec.a - spec.b) : spec.a + spec.b + cVal;
  const totalCols = Math.min(
    6,
    Math.max(
      hasThird ? 3 : 4,
      String(Math.floor(spec.a)).length,
      String(Math.floor(spec.b)).length,
      hasThird ? String(Math.floor(cVal)).length : 0,
      String(Math.floor(ans)).length
    )
  );
  const colLabels = buildIntegerColLabels(totalCols);

  const aDigitsStr = String(Math.floor(spec.a)).padStart(totalCols, '0').slice(-totalCols).split('');
  const cDigitsStr = hasThird ? String(Math.floor(cVal)).padStart(totalCols, '0').slice(-totalCols).split('') : [];
  const bDigitsStr = String(Math.floor(spec.b)).padStart(totalCols, '0').slice(-totalCols).split('');
  const origTop = aDigitsStr.map(Number);
  const middleDigits = hasThird ? cDigitsStr.map(Number) : [];
  const bottomDigits = bDigitsStr.map(Number);

  const [availTop, setAvailTop] = useState<number[]>(origTop);
  const [lentFlags, setLentFlags] = useState<boolean[]>(() => Array(totalCols).fill(false));
  const [receivedFlags, setReceivedFlags] = useState<boolean[]>(() => Array(totalCols).fill(false));

  useEffect(() => {
    const freshTop = String(Math.floor(spec.a)).padStart(totalCols, '0').slice(-totalCols).split('').map(Number);
    setAvailTop(freshTop);
    setLentFlags(Array(totalCols).fill(false));
    setReceivedFlags(Array(totalCols).fill(false));
  }, [resetKey, spec.a, totalCols]);

  const handleLendOne = (colIdx: number) => {
    if (locked || !isSub || colIdx < 0 || colIdx >= totalCols - 1) return;
    if (availTop[colIdx] < 1) return;
    setAvailTop((prev) => prev.map((v, i) => (i === colIdx ? v - 1 : i === colIdx + 1 ? v + 10 : v)));
    setLentFlags((prev) => prev.map((f, i) => (i === colIdx ? true : f)));
    setReceivedFlags((prev) => prev.map((f, i) => (i === colIdx + 1 ? true : f)));
  };

  const handleShowFullBorrowChain = () => {
    if (locked || !isSub) return;
    const { chain } = computeSubBorrowDetail(aDigitsStr, bDigitsStr, colLabels);
    setAvailTop(chain.map((st, idx) => st?.effectiveTop ?? origTop[idx]));
    setLentFlags(chain.map((st) => Boolean(st?.lentToRight)));
    setReceivedFlags(chain.map((st) => Boolean(st?.borrowedFromLeft)));
  };

  const handleReset = () => {
    if (locked) return;
    setAvailTop(origTop);
    setLentFlags(Array(totalCols).fill(false));
    setReceivedFlags(Array(totalCols).fill(false));
  };

  const gridColsCls =
    totalCols >= 6
      ? 'grid-cols-3 sm:grid-cols-6'
      : totalCols === 5
      ? 'grid-cols-3 sm:grid-cols-5'
      : 'grid-cols-2 sm:grid-cols-4';

  const headerTone = (lbl: string) => {
    if (lbl === 'CM') return 'text-fuchsia-700 dark:text-fuchsia-300';
    if (lbl === 'DM') return 'text-violet-700 dark:text-violet-300';
    if (lbl === 'UM') return 'text-purple-700 dark:text-purple-300';
    if (lbl === 'C') return 'text-emerald-700 dark:text-emerald-300';
    if (lbl === 'D') return 'text-sky-700 dark:text-sky-300';
    return 'text-amber-700 dark:text-amber-300';
  };

  const anyNeedsBorrow = isSub && availTop.some((v, i) => v < bottomDigits[i]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold flex-1 min-w-0" style={{ color: 'var(--stage-muted)' }}>
          {isSub
            ? pick({
                es: 'Tabla posicional de préstamos (toca «Prestar 1 →» cuando la cifra de arriba sea menor):',
                eu: 'Maileguen posizio-taula (sakatu «Eman 1 →» goiko zifra txikiagoa denean):',
                ca: 'Taula posicional de préstecs (toca «Prestar 1 →» quan la xifra de dalt sigui menor):',
                gl: 'Táboa posicional de préstamos (toca «Prestar 1 →» cando a cifra de arriba sexa menor):',
              })
            : pick({
                es: 'Descomposición posicional para operar con llevadas:',
                eu: 'Posizio-deskonposaketa bururakoekin kalkulatzeko:',
                ca: 'Descomposició posicional per operar portant-ne:',
                gl: 'Descomposición posicional para operar con levadas:',
              })}
        </div>

        {isSub && (
          <div className="flex items-center gap-1.5 shrink-0">
            {!silentMode && anyNeedsBorrow && (
              <button
                type="button"
                disabled={locked}
                onClick={handleShowFullBorrowChain}
                className="px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer hover:opacity-85"
                style={{ borderColor: 'var(--stage-border-subtle)', color: 'var(--stage-muted)' }}
              >
                {pick({
                  es: 'Ver cadena',
                  eu: 'Ikusi katea',
                  ca: 'Veure cadena',
                  gl: 'Ver cadea',
                })}
              </button>
            )}
            <button
              type="button"
              disabled={locked}
              onClick={handleReset}
              aria-label="Reiniciar préstamos"
              className="p-1.5 rounded-lg border text-xs cursor-pointer"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className={`grid ${gridColsCls} gap-1.5`}>
        {colLabels.map((lbl, i) => {
          const orig = origTop[i];
          const cur = availTop[i];
          const subVal = bottomDigits[i];
          const needsBorrow = isSub && cur < subVal;
          const modified = lentFlags[i] || receivedFlags[i];
          const canLend = isSub && i < totalCols - 1 && cur >= 1;
          const rightNeedsHelp = isSub && i < totalCols - 1 && availTop[i + 1] < bottomDigits[i + 1];

          return (
            <div
              key={`${lbl}_${i}`}
              className={`rounded-xl border p-2 flex flex-col justify-between gap-1.5 transition-all ${
                needsBorrow
                  ? isDarkStage
                    ? 'bg-rose-950/35 border-rose-500/60'
                    : 'bg-rose-50/90 border-rose-300'
                  : modified
                  ? isDarkStage
                    ? 'bg-amber-950/25 border-amber-500/50'
                    : 'bg-amber-50/80 border-amber-300'
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700'
                  : 'bg-slate-50/90 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black font-mono">
                <span className={headerTone(lbl)}>{lbl}</span>
                {modified && (
                  <span className="text-[10px] opacity-65 line-through tabular-nums">{orig}</span>
                )}
              </div>

              <div className="text-center font-mono tabular-nums space-y-0.5">
                <div className="text-lg font-black leading-none">
                  {cur}
                  {receivedFlags[i] && lentFlags[i] && orig === 0 && (
                    <span className="block text-[9px] font-bold text-amber-600 dark:text-amber-300 mt-0.5">
                      0→10→9
                    </span>
                  )}
                </div>
                {hasThird && (
                  <div className="text-xs font-bold opacity-75">
                    + {middleDigits[i]}
                  </div>
                )}
                <div className="text-xs font-bold opacity-75">
                  {isSub ? `− ${subVal}` : `+ ${subVal}`}
                </div>
              </div>

              {canLend && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => handleLendOne(i)}
                  className={`w-full py-1 px-1 rounded-lg border text-[10px] font-black leading-tight cursor-pointer transition-colors ${
                    rightNeedsHelp && !silentMode
                      ? 'bg-amber-400 hover:bg-amber-300 border-amber-600 text-slate-950 oculux-regroup-pulse'
                      : isDarkStage
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                      : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  {pick({
                    es: 'Prestar 1 →',
                    eu: 'Eman 1 →',
                    ca: 'Prestar 1 →',
                    gl: 'Prestar 1 →',
                  })}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-[11px] font-mono font-bold text-center opacity-75 tabular-nums">
        {formatEsNumber(spec.a)} {isSub ? '−' : '+'} {hasThird ? `${formatEsNumber(cVal)} + ` : ''}{formatEsNumber(spec.b)}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. TABLA PITAGÓRICA INTERACTIVA (3º EP)
 * ========================================================================== */
const TablaPitagoricaWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'tabla_pitagorica' }>;
  isDarkStage: boolean;
  resetKey: string;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
}> = ({ spec, isDarkStage, resetKey, onSnapshotChange }) => {
  const { pick } = useTranslation();
  const [swapped, setSwapped] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);

  useEffect(() => {
    setSwapped(false);
    setHoveredCell(null);
    onSnapshotChange?.({ kind: 'other' });
  }, [onSnapshotChange, resetKey]);

  const rows = swapped ? spec.b : spec.a;
  const cols = swapped ? spec.a : spec.b;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span style={{ color: 'var(--stage-muted)' }}>
          {spec.mode === 'div_inverse'
            ? pick({
                es: `Recorre la fila del ${spec.a} en el rectángulo`,
                eu: `Jarraitu ${spec.a}ren errenkada laukizuzenean`,
                ca: `Recorre la fila del ${spec.a} al rectangle`,
                gl: `Percorre a fila do ${spec.a} no rectángulo`,
              })
            : pick({
                es: 'Toca la rejilla para explorar filas y columnas',
                eu: 'Ukitu sareta errenkadak eta zutabeak esploratzeko',
                ca: 'Toca la graella per explorar files i columnes',
                gl: 'Toca a grella para explorar filas e columnas',
              })}
        </span>
        <button
          type="button"
          onClick={() => setSwapped((s) => !s)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-black oculux-stage-option cursor-pointer"
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span>{rows} × {cols}</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="grid grid-cols-11 gap-0.5 max-w-[330px] mx-auto text-[10px] font-mono tabular-nums select-none">
          <div className="h-5 flex items-center justify-center font-black opacity-60">×</div>
          {Array.from({ length: 10 }, (_, c) => c + 1).map((c) => (
            <div
              key={`hc_${c}`}
              className={`h-5 flex items-center justify-center rounded font-black ${
                c <= cols ? 'bg-sky-500/25 text-sky-700 dark:text-sky-300' : 'opacity-60'
              }`}
            >
              {c}
            </div>
          ))}
          {Array.from({ length: 10 }, (_, r) => r + 1).map((r) => (
            <React.Fragment key={`row_${r}`}>
              <div
                className={`h-5 flex items-center justify-center rounded font-black ${
                  r <= rows ? 'bg-amber-400/30 text-amber-800 dark:text-amber-300' : 'opacity-60'
                }`}
              >
                {r}
              </div>
              {Array.from({ length: 10 }, (_, c) => c + 1).map((c) => {
                const insideTarget = r <= rows && c <= cols;
                const isCorner = hoveredCell ? hoveredCell.r === r && hoveredCell.c === c : false;
                return (
                  <button
                    key={`${r}_${c}`}
                    type="button"
                    onClick={() => setHoveredCell({ r, c })}
                    className={`h-5 rounded flex items-center justify-center transition-colors cursor-pointer ${
                      isCorner
                        ? 'bg-emerald-500 text-white font-black'
                        : insideTarget
                        ? isDarkStage
                          ? 'bg-sky-600/45 text-sky-100'
                          : 'bg-sky-200 text-sky-950'
                        : isDarkStage
                        ? 'bg-slate-800/70 text-slate-500'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isCorner ? r * c : ''}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. MODELO DE ÁREA SVG INTERACTIVO EDITABLE (3º-4º EP)
 * ========================================================================== */
const ModeloAreaWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'modelo_area' }>;
  isDarkStage: boolean;
  resetKey: string;
  locked: boolean;
  activeCellId: string | null;
  onSelectCell?: (cellId: string) => void;
  subAreaValues: Record<string, string>;
  errorSubAreas: Record<string, boolean>;
}> = ({
  spec,
  isDarkStage,
  locked,
  activeCellId,
  onSelectCell,
  subAreaValues,
  errorSubAreas,
}) => {
  const { pick } = useTranslation();
  const nonZeroA = spec.splitA.filter((x) => x > 0);
  const nonZeroB = spec.splitB.filter((x) => x > 0);

  return (
    <div className="space-y-2">
      <div className="text-xs font-bold" style={{ color: 'var(--stage-muted)' }}>
        {pick({
          es: 'Toca cada rectángulo parcial y escribe su resultado con el teclado:',
          eu: 'Ukitu laukizuzen partzial bakoitza eta idatzi bere emaitza teklatuarekin:',
          ca: 'Toca cada rectangle parcial i escriu el seu resultat amb el teclat:',
          gl: 'Toca cada rectángulo parcial e escribe o seu resultado co teclado:',
        })}
      </div>

      {/* Rectángulo de Área SVG + cajas interactivas sincronizadas */}
      <div className="relative w-full max-w-md mx-auto">
        <div
          className="grid gap-1 items-center mb-1"
          style={{ gridTemplateColumns: `46px repeat(${nonZeroA.length}, minmax(0, 1fr))` }}
        >
          <div />
          {nonZeroA.map((valA, i) => (
            <div
              key={i}
              className="text-center text-xs font-black font-mono tabular-nums text-sky-600 dark:text-sky-300"
            >
              {valA}
            </div>
          ))}
        </div>

        <div
          className={`rounded-2xl border-2 p-1.5 ${
            isDarkStage ? 'bg-slate-950/70 border-slate-700' : 'bg-white border-slate-300'
          }`}
        >
          <div className="space-y-1">
            {nonZeroB.map((valB, rIdx) => (
              <div
                key={rIdx}
                className="grid gap-1 items-stretch"
                style={{ gridTemplateColumns: `42px repeat(${nonZeroA.length}, minmax(0, 1fr))` }}
              >
                <div className="flex items-center justify-center text-xs font-black font-mono tabular-nums text-amber-600 dark:text-amber-300">
                  ×{valB}
                </div>
                {nonZeroA.map((valA, cIdx) => {
                  const key = `${rIdx}_${cIdx}`;
                  const cellId = `subarea_${key}`;
                  const isActive = activeCellId === cellId;
                  const hasErr = Boolean(errorSubAreas[key]);
                  const val = subAreaValues[key] || '';

                  return (
                    <button
                      key={cIdx}
                      type="button"
                      disabled={locked}
                      onClick={() => onSelectCell?.(cellId)}
                      className={`min-h-[54px] rounded-xl border-2 px-2 py-1 flex flex-col items-center justify-center font-mono tabular-nums transition-all cursor-pointer ${
                        hasErr
                          ? isDarkStage
                            ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                            : 'bg-rose-50 border-rose-500 text-rose-900'
                          : isActive
                          ? isDarkStage
                            ? 'bg-amber-400/20 border-amber-400 text-amber-200 ring-2 ring-amber-400/40'
                            : 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-400/40'
                          : val !== ''
                          ? isDarkStage
                            ? 'bg-sky-500/15 border-sky-500/50 text-sky-200'
                            : 'bg-sky-50 border-sky-400 text-sky-950'
                          : isDarkStage
                          ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400'
                          : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-sky-500'
                      }`}
                    >
                      <span className="text-[11px] font-bold opacity-75">
                        {valA} × {valB}
                      </span>
                      <span className="text-base font-black min-h-[22px]">
                        {val || '·'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. TALLER DE DIVISIÓN CON BLOQUES BASE 10 Y CANJE (4º-5º EP)
 * ========================================================================== */
const DivisionCduWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'division_cdu' }>;
  isDarkStage: boolean;
  resetKey: string;
  locked: boolean;
  errorTrays: boolean;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
}> = ({ spec, isDarkStage, resetKey, locked, errorTrays, onSnapshotChange }) => {
  const { pick } = useTranslation();

  const buildInitPool = () => ({
    c: Math.floor(spec.dividend / 100),
    d: Math.floor((spec.dividend % 100) / 10),
    u: spec.dividend % 10,
  });

  const [pool, setPool] = useState(buildInitPool);
  const [trayPerGroup, setTrayPerGroup] = useState<{ c: number; d: number; u: number }>({
    c: 0,
    d: 0,
    u: 0,
  });
  const [remainderPool, setRemainderPool] = useState<number>(0);

  useEffect(() => {
    setPool(buildInitPool());
    setTrayPerGroup({ c: 0, d: 0, u: 0 });
    setRemainderPool(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const unsharedTotal = pool.c * 100 + pool.d * 10 + pool.u;
  const perTrayTotal = trayPerGroup.c * 100 + trayPerGroup.d * 10 + trayPerGroup.u;

  useEffect(() => {
    if (!onSnapshotChange) return;
    if (spec.mode === 'proof') {
      onSnapshotChange({ kind: 'other' });
      return;
    }
    onSnapshotChange({
      kind: 'division_cdu',
      unsharedTotal,
      perTrayTotal,
      remainderPool,
    });
  }, [onSnapshotChange, perTrayTotal, remainderPool, spec.mode, unsharedTotal]);

  if (spec.mode === 'proof') {
    return (
      <div className="space-y-2 text-center">
        <div className="text-xs font-bold" style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: `Visualiza ${spec.divisor} grupos iguales de ${spec.quotient} más ${spec.remainder} sueltos:`,
            eu: `Ikusi ${spec.quotient}eko ${spec.divisor} talde berdin eta ${spec.remainder} solte:`,
            ca: `Visualitza ${spec.divisor} grups iguals de ${spec.quotient} més ${spec.remainder} solts:`,
            gl: `Visualiza ${spec.divisor} grupos iguais de ${spec.quotient} máis ${spec.remainder} soltos:`,
          })}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {Array.from({ length: Math.min(spec.divisor, 6) }).map((_, i) => (
            <div
              key={i}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-black ${
                isDarkStage ? 'bg-slate-900 border-slate-700 text-sky-300' : 'bg-sky-50 border-sky-300 text-sky-900'
              }`}
            >
              {spec.quotient}
            </div>
          ))}
          {spec.divisor > 6 && (
            <span className="text-xs font-bold opacity-70">× {spec.divisor}</span>
          )}
          <span className="text-sm font-black px-1">+</span>
          <div
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-black ${
              isDarkStage ? 'bg-amber-500/20 border-amber-400 text-amber-200' : 'bg-amber-50 border-amber-400 text-amber-900'
            }`}
          >
            Resto: {spec.remainder}
          </div>
        </div>
      </div>
    );
  }

  const canShareC = pool.c >= spec.divisor;
  const canShareD = pool.d >= spec.divisor;
  const canShareU = pool.u >= spec.divisor;
  const canExchangeCD = pool.c >= 1 && pool.c < spec.divisor;
  const canExchangeDU = pool.d >= 1 && pool.d < spec.divisor;
  const canMoveToRemainder = pool.c === 0 && pool.d === 0 && pool.u > 0 && pool.u < spec.divisor;

  const shareBlock = (unit: 'c' | 'd' | 'u') => {
    if (locked || pool[unit] < spec.divisor) return;
    setPool((p) => ({ ...p, [unit]: p[unit] - spec.divisor }));
    setTrayPerGroup((t) => ({ ...t, [unit]: t[unit] + 1 }));
  };

  const exchangeCD = () => {
    if (locked || pool.c < 1) return;
    setPool((p) => ({ ...p, c: p.c - 1, d: p.d + 10 }));
  };

  const exchangeDU = () => {
    if (locked || pool.d < 1) return;
    setPool((p) => ({ ...p, d: p.d - 1, u: p.u + 10 }));
  };

  const moveLeftoverToResto = () => {
    if (locked || !canMoveToRemainder) return;
    setRemainderPool((r) => r + pool.u);
    setPool((p) => ({ ...p, u: 0 }));
  };

  const resetPool = () => {
    setPool(buildInitPool());
    setTrayPerGroup({ c: 0, d: 0, u: 0 });
    setRemainderPool(0);
  };

  const visibleTrays = Math.min(spec.divisor, 6);

  return (
    <div className="space-y-2.5">
      {/* Mesa superior: bloques del dividendo por repartir */}
      <div
        className={`rounded-xl border p-2.5 space-y-2 ${
          isDarkStage ? 'bg-slate-900/90 border-slate-700' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <span className="text-[11px] font-black uppercase tracking-wider" style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: `Por repartir entre ${spec.divisor} bandejas:`,
              eu: `${spec.divisor} erretilutan banatzeke:`,
              ca: `Per repartir entre ${spec.divisor} safates:`,
              gl: `Por repartir entre ${spec.divisor} bandexas:`,
            })}{' '}
            <strong className="font-mono text-amber-600 dark:text-amber-300">{formatEsNumber(unsharedTotal)}</strong>
          </span>

          <button
            type="button"
            disabled={locked}
            onClick={resetPool}
            aria-label="Reiniciar reparto"
            className="p-1 rounded-lg border text-xs cursor-pointer"
            style={{ borderColor: 'var(--stage-border-subtle)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Visualización SVG compacta por tipo de bloque + botones táctiles de reparto/canje */}
        <div className="grid grid-cols-3 gap-1.5 text-center">
          {/* Centenas */}
          <div className={`p-1.5 rounded-lg border ${isDarkStage ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-emerald-200'}`}>
            <div className="flex items-center justify-center gap-1 min-h-[30px]">
              {pool.c > 0 ? (
                <>
                  <SvgFlat100 size={22} />
                  <span className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-300">×{pool.c}</span>
                </>
              ) : (
                <span className="text-[11px] font-mono opacity-40">0 C</span>
              )}
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {canShareC && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => shareBlock('c')}
                  className="w-full py-1 px-1 rounded bg-emerald-500 hover:bg-emerald-400 text-white text-[10px] font-black cursor-pointer"
                >
                  Repartir 1C c/u
                </button>
              )}
              {canExchangeCD && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={exchangeCD}
                  className="w-full py-1 px-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-black cursor-pointer"
                >
                  1C → 10D
                </button>
              )}
            </div>
          </div>

          {/* Decenas */}
          <div className={`p-1.5 rounded-lg border ${isDarkStage ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-sky-200'}`}>
            <div className="flex items-center justify-center gap-1 min-h-[30px]">
              {pool.d > 0 ? (
                <>
                  <SvgRod10 height={26} />
                  <span className="font-mono text-xs font-black text-sky-600 dark:text-sky-300">×{pool.d}</span>
                </>
              ) : (
                <span className="text-[11px] font-mono opacity-40">0 D</span>
              )}
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {canShareD && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => shareBlock('d')}
                  className="w-full py-1 px-1 rounded bg-sky-500 hover:bg-sky-400 text-white text-[10px] font-black cursor-pointer"
                >
                  Repartir 1D c/u
                </button>
              )}
              {canExchangeDU && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={exchangeDU}
                  className="w-full py-1 px-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 text-[10px] font-black cursor-pointer"
                >
                  1D → 10U
                </button>
              )}
            </div>
          </div>

          {/* Unidades */}
          <div className={`p-1.5 rounded-lg border ${isDarkStage ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-amber-200'}`}>
            <div className="flex items-center justify-center gap-1 min-h-[30px]">
              {pool.u > 0 ? (
                <>
                  <SvgUnit1 size={16} />
                  <span className="font-mono text-xs font-black text-amber-600 dark:text-amber-300">×{pool.u}</span>
                </>
              ) : (
                <span className="text-[11px] font-mono opacity-40">0 U</span>
              )}
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {canShareU && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => shareBlock('u')}
                  className="w-full py-1 px-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black cursor-pointer"
                >
                  Repartir 1U c/u
                </button>
              )}
              {canMoveToRemainder && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={moveLeftoverToResto}
                  className="w-full py-1 px-1 rounded bg-rose-500 hover:bg-rose-400 text-white text-[10px] font-black cursor-pointer"
                >
                  Al Resto ({pool.u})
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zona inferior: Bandejas del divisor + Bandeja lateral de Resto */}
      <div
        className={`flex flex-col sm:flex-row gap-2 p-1 rounded-xl ${
          errorTrays ? 'ring-2 ring-rose-500 bg-rose-500/10' : ''
        }`}
      >
        <div className="flex-1 grid grid-cols-3 gap-1.5">
          {Array.from({ length: visibleTrays }).map((_, idx) => (
            <div
              key={idx}
              className={`p-1.5 rounded-xl border text-center ${
                isDarkStage ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
              }`}
            >
              <div className="text-[10px] font-bold opacity-60">#{idx + 1}</div>
              <div className="text-xs font-black font-mono tabular-nums text-sky-600 dark:text-sky-300">
                {perTrayTotal}
              </div>
              <div className="flex items-center justify-center gap-0.5 mt-0.5 min-h-[14px]">
                {trayPerGroup.c > 0 && <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />}
                {trayPerGroup.d > 0 && <span className="w-1.5 h-3 rounded-xs bg-sky-500 inline-block" />}
                {trayPerGroup.u > 0 && <span className="w-2 h-2 rounded-xs bg-amber-400 inline-block" />}
              </div>
            </div>
          ))}
        </div>

        {/* Bandeja de Resto */}
        <div
          className={`sm:w-24 p-2 rounded-xl border flex flex-col items-center justify-center text-center shrink-0 ${
            remainderPool > 0
              ? isDarkStage
                ? 'bg-rose-500/15 border-rose-400 text-rose-200'
                : 'bg-rose-50 border-rose-300 text-rose-900'
              : isDarkStage
              ? 'bg-slate-900/60 border-slate-700 text-slate-400'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
        >
          <span className="text-[10px] font-black uppercase">Resto</span>
          <span className="text-sm font-black font-mono tabular-nums">{remainderPool}</span>
        </div>
      </div>

      {spec.divisor > visibleTrays && (
        <div className="text-[11px] font-medium text-center" style={{ color: 'var(--stage-muted)' }}>
          ({spec.divisor} {pick({ es: 'bandejas iguales en total', eu: 'erretilu berdin guztira', ca: 'safates iguals en total', gl: 'bandexas iguais en total' })})
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 7. TIRAS DE FRACCIONES (4º-6º EP)
 * ========================================================================== */
const TirasFraccionesWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'tiras_fracciones' }>;
  isDarkStage: boolean;
  resetKey: string;
}> = ({ spec, isDarkStage, resetKey }) => {
  const { pick } = useTranslation();
  const [shadedA, setShadedA] = useState<number>(spec.n1);
  const [shadedB, setShadedB] = useState<number>(spec.n2 || 0);

  useEffect(() => {
    setShadedA(spec.n1);
    setShadedB(spec.n2 || 0);
  }, [resetKey, spec.n1, spec.n2]);

  const renderStrip = (
    denom: number,
    filled: number,
    onToggle: (idx: number) => void,
    colorClass: string,
    label: string
  ) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-bold">
        <span>{label}</span>
        <span className="font-mono tabular-nums">{filled}/{denom}</span>
      </div>
      <div
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, denom)}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: denom }).map((_, idx) => {
          const active = idx < filled;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onToggle(idx + 1)}
              className={`h-8 rounded-lg border text-[11px] font-black transition-all cursor-pointer ${
                active
                  ? `${colorClass} text-white border-transparent`
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700 text-slate-400'
                  : 'bg-slate-100 border-slate-300 text-slate-500'
              }`}
            >
              1/{denom}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
        {pick({
          es: 'Toca las piezas de cada tira para sombrear o comparar:',
          eu: 'Ukitu zintaren zatiak itzaleztatzeko edo alderatzeko:',
          ca: 'Toca les peces de cada tira per ombrejar o comparar:',
          gl: 'Toca as pezas de cada tira para sombrear ou comparar:',
        })}
      </div>
      {renderStrip(
        spec.d1,
        shadedA,
        (v) => setShadedA((p) => (p === v ? v - 1 : v)),
        'bg-sky-500',
        `${spec.n1}/${spec.d1}`
      )}
      {spec.d2 &&
        renderStrip(
          spec.d2,
          shadedB,
          (v) => setShadedB((p) => (p === v ? v - 1 : v)),
          'bg-amber-500',
          spec.mode === 'equiv'
            ? pick({ es: 'Tira equivalente', eu: 'Zinta baliokidea', ca: 'Tira equivalent', gl: 'Tira equivalente' })
            : `${spec.n2 ?? 0}/${spec.d2}`
        )}
      {spec.quantityTotal && (
        <div className="text-xs font-mono tabular-nums text-center pt-1 font-bold" style={{ color: 'var(--stage-muted)' }}>
          {spec.quantityTotal} ÷ {spec.d1} partes iguales
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 8. TABLA POSICIONAL DECIMAL C D U , d c (4º-6º EP)
 * ========================================================================== */
const TablaDecimalWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'tabla_decimal' }>;
  isDarkStage: boolean;
  resetKey: string;
  locked?: boolean;
  decimalShifted?: boolean;
  onToggleDecimalShift?: () => void;
  errorHighlight?: boolean;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
}> = ({
  spec,
  isDarkStage,
  resetKey,
  locked = false,
  decimalShifted = false,
  onToggleDecimalShift,
  errorHighlight = false,
  onSnapshotChange,
}) => {
  const { pick } = useTranslation();
  const scaleFactor: 10 | 100 =
    spec.scalePow10 === 100 ||
    Math.max(spec.dividendDecimals ?? 0, spec.divisorDecimals ?? 0) >= 2 ||
    (spec.mode === 'div_dec' &&
      (!Number.isInteger(spec.a * 10) || !Number.isInteger((spec.b || 1) * 10)))
      ? 100
      : 10;
  const shiftPow10 = spec.mode === 'div_dec' && decimalShifted;

  useEffect(() => {
    if (!onSnapshotChange) return;
    if (spec.mode === 'div_dec') {
      onSnapshotChange({ kind: 'tabla_decimal_div', shifted: shiftPow10 });
    } else {
      onSnapshotChange({ kind: 'other' });
    }
  }, [onSnapshotChange, resetKey, shiftPow10, spec.mode]);

  const aVal = shiftPow10 ? Math.round(spec.a * scaleFactor) : spec.a;
  const bVal = shiftPow10 && spec.b !== undefined ? Math.round(spec.b * scaleFactor) : spec.b;

  const maxAny = Math.max(
    Math.abs(aVal),
    Math.abs(bVal ?? 0),
    spec.mode === 'div_dec' ? Math.round(spec.a * scaleFactor) : 0
  );
  const hasThousands = maxAny >= 1000;
  const hasHundreds = hasThousands || maxAny >= 100;
  const colHeaders: readonly ('UM' | 'C' | 'D' | 'U' | ',' | 'd' | 'c')[] = hasThousands
    ? ['UM', 'C', 'D', 'U', ',', 'd', 'c']
    : hasHundreds
    ? ['C', 'D', 'U', ',', 'd', 'c']
    : ['D', 'U', ',', 'd', 'c'];

  const toCleanCells = (num: number): string[] => {
    const rounded = Math.round(num * 100) / 100;
    const rawStr = Number.isInteger(rounded)
      ? String(rounded)
      : rounded.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    const [intStr, fracStr = ''] = rawStr.split('.');
    const intLen = intStr.length;
    const um = hasThousands ? (intLen >= 4 ? intStr[intLen - 4] : '') : '';
    const cen = hasHundreds ? (intLen >= 3 ? intStr[intLen - 3] : '') : '';
    const dec = intLen >= 2 ? intStr[intLen - 2] : '';
    const uni = intLen >= 1 ? intStr[intLen - 1] : '0';
    const comma = fracStr.length > 0 ? ',' : '';
    const dec1 = fracStr[0] ?? '';
    const dec2 = fracStr[1] ?? '';
    if (hasThousands) return [um, cen, dec, uni, comma, dec1, dec2];
    return hasHundreds ? [cen, dec, uni, comma, dec1, dec2] : [dec, uni, comma, dec1, dec2];
  };

  const rowA = toCleanCells(aVal);
  const rowB = bVal !== undefined ? toCleanCells(bVal) : null;

  // Para hundredths_table no mostrar las cifras resueltas directamente en la ayuda para evitar spoilers
  const maskAnswer = spec.mode === 'hundredths_table';

  const cleanA = formatCleanEsDecimal(aVal, 2);
  const cleanB = bVal !== undefined ? formatCleanEsDecimal(bVal, 2) : null;
  const cleanEquation = `${cleanA}${cleanB !== null ? ` ${spec.op || ''} ${cleanB}` : ''}`;

  return (
    <div className="space-y-2.5">
      {spec.mode === 'div_dec' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
            {shiftPow10
              ? pick({
                  es:
                    scaleFactor === 100
                      ? 'Cifras desplazadas 2 columnas a la izquierda (×100):'
                      : 'Cifras desplazadas 1 columna a la izquierda (×10):',
                  eu:
                    scaleFactor === 100
                      ? 'Zifrak 2 zutabe ezkerrera mugituta (×100):'
                      : 'Zifrak zutabe bat ezkerrera mugituta (×10):',
                  ca:
                    scaleFactor === 100
                      ? 'Xifres desplaçades 2 columnes a l’esquerra (×100):'
                      : 'Xifres desplaçades 1 columna a l’esquerra (×10):',
                  gl:
                    scaleFactor === 100
                      ? 'Cifras desprazadas 2 columnas á esquerda (×100):'
                      : 'Cifras desprazadas 1 columna á esquerda (×10):',
                })
              : pick({
                  es: `Multiplica dividendo y divisor por ${scaleFactor} para quitar la coma del divisor:`,
                  eu: `Biderkatu zatikizuna eta zatitzailea ${scaleFactor}ez koma kentzeko:`,
                  ca: `Multiplica dividend i divisor per ${scaleFactor} per treure la coma del divisor:`,
                  gl: `Multiplica dividendo e divisor por ${scaleFactor} para quitar a coma do divisor:`,
                })}
          </span>
          <button
            type="button"
            disabled={locked}
            onClick={() => onToggleDecimalShift?.()}
            className={`min-h-[36px] px-3 py-1 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              shiftPow10
                ? isDarkStage
                  ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-emerald-50 border-emerald-500 text-emerald-800 hover:bg-emerald-100'
                : errorHighlight
                ? 'bg-amber-400 border-amber-600 text-slate-950 ring-2 ring-amber-400/60'
                : 'bg-sky-500 hover:bg-sky-400 border-sky-700 text-white shadow-xs'
            }`}
          >
            {shiftPow10 && <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />}
            <span>
              {shiftPow10
                ? pick({
                    es: `Comas eliminadas (×${scaleFactor})`,
                    eu: `Komak kenduta (×${scaleFactor})`,
                    ca: `Comes eliminades (×${scaleFactor})`,
                    gl: `Comas eliminadas (×${scaleFactor})`,
                  })
                : pick({
                    es: `× ${scaleFactor} (quitar comas)`,
                    eu: `× ${scaleFactor} (komak kendu)`,
                    ca: `× ${scaleFactor} (treure comes)`,
                    gl: `× ${scaleFactor} (quitar comas)`,
                  })}
            </span>
          </button>
        </div>
      )}

      <div
        className={`grid gap-1 max-w-sm mx-auto text-center font-mono tabular-nums ${
          hasThousands ? 'grid-cols-7' : hasHundreds ? 'grid-cols-6' : 'grid-cols-5'
        }`}
      >
        {colHeaders.map((col, idx) => {
          const commaIdx = colHeaders.indexOf(',');
          return (
            <div
              key={idx}
              className={`py-1 rounded-t-lg text-[11px] font-black ${
                col === ','
                  ? 'text-rose-500'
                  : idx < commaIdx
                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                  : 'bg-amber-400/20 text-amber-800 dark:text-amber-300'
              }`}
            >
              {col}
            </div>
          );
        })}
        {!maskAnswer &&
          rowA.map((cell, idx) => (
            <div
              key={`a_${idx}`}
              className={`h-9 rounded-lg border text-sm font-black flex items-center justify-center ${
                colHeaders[idx] === ',' && cell === ','
                  ? 'text-rose-500 border-dashed'
                  : ''
              } ${isDarkStage ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}
            >
              {cell !== '' && (
                <span
                  key={`sa_${idx}_${cell}_${shiftPow10 ? '1' : '0'}`}
                  className={shiftPow10 ? 'oculux-shift-left inline-block' : 'inline-block'}
                >
                  {cell}
                </span>
              )}
            </div>
          ))}
        {rowB &&
          (spec.mode === 'add_sub' || spec.mode === 'div_dec') &&
          rowB.map((cell, idx) => (
            <div
              key={`b_${idx}`}
              className={`h-9 rounded-lg border text-sm font-black flex items-center justify-center ${
                colHeaders[idx] === ',' && cell === ','
                  ? 'text-rose-500 border-dashed'
                  : ''
              } ${isDarkStage ? 'bg-slate-900/70 border-slate-700' : 'bg-slate-50 border-slate-200'}`}
            >
              {cell !== '' && (
                <span
                  key={`sb_${idx}_${cell}_${shiftPow10 ? '1' : '0'}`}
                  className={shiftPow10 ? 'oculux-shift-left inline-block' : 'inline-block'}
                >
                  {cell}
                </span>
              )}
            </div>
          ))}
      </div>
      <div className="text-[11px] text-center font-medium font-mono tabular-nums" style={{ color: 'var(--stage-muted)' }}>
        {maskAnswer
          ? pick({
              es: 'Coloca U antes de la coma, décimas (d) después y centésimas (c) al final.',
              eu: 'Jarri U komaren aurretik, hamarrenak (d) ondoren eta ehunenak (c) amaieran.',
              ca: 'Col·loca U abans de la coma, dècimes (d) després i centèsimes (c) al final.',
              gl: 'Coloca U antes da coma, décimas (d) despois e centésimas (c) ao final.',
            })
          : pick({
              es: `Alineación posicional: ${cleanEquation}`,
              eu: `Posizio-lerrokapena: ${cleanEquation}`,
              ca: `Alineació posicional: ${cleanEquation}`,
              gl: `Aliñación posicional: ${cleanEquation}`,
            })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. CUADRÍCULA 10×10 (6º EP: % / fracciones / potencias / raíces)
 * ========================================================================== */
const Cuadricula10x10Widget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'cuadricula_10x10' }>;
  isDarkStage: boolean;
  resetKey: string;
}> = ({ spec, isDarkStage, resetKey }) => {
  const { pick } = useTranslation();
  const [shadedCols, setShadedCols] = useState<number>(
    spec.mode === 'calc_pct' ? Math.round((spec.pct || 0) / 10) : 0
  );
  const [sidePreview, setSidePreview] = useState<number>(4);

  useEffect(() => {
    setShadedCols(spec.mode === 'calc_pct' ? Math.round((spec.pct || 0) / 10) : 0);
    setSidePreview(spec.mode === 'power' ? spec.powerBase || 4 : 4);
  }, [resetKey, spec.mode, spec.pct, spec.powerBase]);

  if (spec.mode === 'frac_mult') {
    const d1 = spec.d1 || 3;
    const d2 = spec.d2 || 4;
    const n1 = spec.n1 || 1;
    const n2 = spec.n2 || 1;
    return (
      <div className="space-y-1.5">
        <div className="text-[11px] font-bold text-center" style={{ color: 'var(--stage-muted)' }}>
          {n1}/{d1} (filas) ∩ {n2}/{d2} (columnas)
        </div>
        <div
          className="grid gap-1 max-w-[220px] mx-auto"
          style={{ gridTemplateColumns: `repeat(${d2}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: d1 * d2 }).map((_, idx) => {
            const r = Math.floor(idx / d2);
            const c = idx % d2;
            const inA = r < n1;
            const inB = c < n2;
            const both = inA && inB;
            return (
              <div
                key={idx}
                className={`h-7 rounded border ${
                  both
                    ? 'bg-emerald-500 border-emerald-700'
                    : inA
                    ? 'bg-sky-400/45 border-sky-500'
                    : inB
                    ? 'bg-amber-400/45 border-amber-500'
                    : isDarkStage
                    ? 'bg-slate-900 border-slate-700'
                    : 'bg-slate-100 border-slate-300'
                }`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  if (spec.mode === 'power' || spec.mode === 'sqrt') {
    const maxN = 12;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: 'Prueba el lado del cuadrado:',
              eu: 'Probatu karratuaren aldea:',
              ca: 'Prova el costat del quadrat:',
              gl: 'Proba o lado do cadrado:',
            })}
          </span>
          <div className="flex items-center gap-1.5 font-mono tabular-nums">
            <button
              type="button"
              onClick={() => setSidePreview((s) => Math.max(2, s - 1))}
              className="w-7 h-7 rounded-lg border font-black oculux-stage-option cursor-pointer"
            >
              −
            </button>
            <span className="px-2">{sidePreview} × {sidePreview} = {sidePreview * sidePreview}</span>
            <button
              type="button"
              onClick={() => setSidePreview((s) => Math.min(maxN, s + 1))}
              className="w-7 h-7 rounded-lg border font-black oculux-stage-option cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
        <div
          className="grid gap-0.5 max-w-[180px] mx-auto"
          style={{ gridTemplateColumns: `repeat(${sidePreview}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: sidePreview * sidePreview }).map((_, idx) => (
            <div key={idx} className="aspect-square rounded-[2px] bg-indigo-500/80 border border-indigo-700/40" />
          ))}
        </div>
      </div>
    );
  }

  // equiv_pct / calc_pct
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span style={{ color: 'var(--stage-muted)' }}>
          {pick({
            es: 'Toca las columnas de 10% en la cuadrícula 10×10:',
            eu: 'Ukitu %10eko zutabeak 10×10 saretan:',
            ca: 'Toca les columnes de 10% a la quadrícula 10×10:',
            gl: 'Toca as columnas de 10% na cuadrícula 10×10:',
          })}
        </span>
        <span className="font-mono tabular-nums text-sky-600 dark:text-sky-300">{shadedCols * 10}%</span>
      </div>
      <div className="grid grid-cols-10 gap-0.5 max-w-[220px] mx-auto">
        {Array.from({ length: 100 }).map((_, idx) => {
          const col = idx % 10;
          const active = col < shadedCols;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setShadedCols(col + 1)}
              className={`h-3.5 rounded-[2px] transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-500'
                  : isDarkStage
                  ? 'bg-slate-800 hover:bg-slate-700'
                  : 'bg-slate-200 hover:bg-slate-300'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 10. JERARQUÍA DE OPERACIONES (5º EP)
 * ========================================================================== */
const JerarquiaWidget: React.FC<{
  spec: Extract<GimnasioManipulativeSpec, { kind: 'jerarquia' }>;
  isDarkStage: boolean;
  resetKey: string;
}> = ({ spec, isDarkStage, resetKey }) => {
  const { pick } = useTranslation();
  const noParens = spec.hasParens === false;
  const [stepIndex, setStepIndex] = useState<0 | 1 | 2>(noParens ? 1 : 0);

  useEffect(() => {
    setStepIndex(noParens ? 1 : 0);
  }, [resetKey, noParens]);

  return (
    <div className="space-y-2 text-center">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {[
          pick({ es: '1.º Paréntesis ( )', eu: '1. Parentesiak ( )', ca: '1r Parèntesis ( )', gl: '1.º Parénteses ( )' }),
          pick({ es: '2.º × y ÷', eu: '2. × eta ÷', ca: '2n × i ÷', gl: '2.º × e ÷' }),
          pick({ es: '3.º + y −', eu: '3. + eta −', ca: '3r + i −', gl: '3.º + e −' }),
        ].map((label, idx) => {
          const isDimmed = noParens && idx === 0;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setStepIndex(idx as 0 | 1 | 2)}
              className={`px-2.5 py-1 rounded-lg border text-xs font-black transition-all cursor-pointer ${
                isDimmed ? 'opacity-45 line-through' : ''
              } ${
                stepIndex === idx
                  ? 'bg-amber-400 text-slate-950 border-amber-600'
                  : isDarkStage
                  ? 'bg-slate-900 border-slate-700 text-slate-300'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div
        className={`rounded-xl border px-3 py-2 text-sm font-mono font-black ${
          isDarkStage ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900'
        }`}
      >
        {stepIndex === 0 && (
          <span>
            {noParens
              ? pick({
                  es: 'No hay paréntesis: pasa directamente a × y ÷.',
                  eu: 'Ez dago parentesirik: joan zuzenean × eta ÷ eragiketetara.',
                  ca: 'No hi ha parèntesis: passa directament a × i ÷.',
                  gl: 'Non hai parénteses: pasa directamente a × e ÷.',
                })
              : (
                <>
                  {pick({ es: 'Empieza aquí:', eu: 'Hasi hemen:', ca: 'Comença aquí:', gl: 'Comeza aquí:' })}{' '}
                  <span className="text-amber-500 underline">{spec.firstStepLabel}</span>
                </>
              )}
          </span>
        )}
        {stepIndex === 1 && (
          <span>
            {noParens ? (
              <>
                {pick({ es: 'Empieza aquí:', eu: 'Hasi hemen:', ca: 'Comença aquí:', gl: 'Comeza aquí:' })}{' '}
                <span className="text-amber-500 underline">{spec.firstStepLabel}</span>
              </>
            ) : (
              pick({ es: 'Luego multiplica o divide', eu: 'Ondoren biderkatu edo zatitu', ca: 'Després multiplica o divideix', gl: 'Despois multiplica ou divide' })
            )}
          </span>
        )}
        {stepIndex === 2 && (
          <span>
            {pick({ es: 'Por último suma o resta de izquierda a derecha', eu: 'Azkenik batu edo kendu ezkerretik eskuinera', ca: 'Finalment suma o resta d’esquerra a dreta', gl: 'Por último suma ou resta de esquerda a dereita' })}
          </span>
        )}
      </div>
    </div>
  );
};
