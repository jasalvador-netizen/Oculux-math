import React, { useId, useRef, useState } from 'react';
import type {
  VennChallengeSpec,
  VennItemSpec,
  VennRegionId,
} from '../../../../data/math/logicVisualData';
import { LogicTokenVisual } from './LogicTokenVisual';

interface VennDiagramCanvasProps {
  challenge: VennChallengeSpec;
  placements: Record<string, VennRegionId>;
  selectedTokenId: string | null;
  checkedResult: Record<string, 'correct' | 'wrong'>;
  // For cardinality variant
  cardinalityInputs?: Partial<Record<VennRegionId, number | null>>;
  selectedCardinalityChip?: number | null;
  onDropOrTapRegion: (region: VennRegionId) => void;
  onRemoveToken?: (itemId: string) => void;
  onCardinalityClickZone?: (region: VennRegionId) => void;
  disabled?: boolean;
}

interface CircleGeom {
  id: 'A' | 'B' | 'C';
  cx: number;
  cy: number;
  r: number;
}

const VIEW_W = 600;
const VIEW_H = 360;

function getCircleGeoms(variant: VennChallengeSpec['variant']): CircleGeom[] {
  switch (variant) {
    case 'single':
    case 'discover_label':
      return [{ id: 'A', cx: 265, cy: 185, r: 120 }];
    case 'disjoint':
      return [
        { id: 'A', cx: 170, cy: 185, r: 102 },
        { id: 'B', cx: 430, cy: 185, r: 102 },
      ];
    case 'subset':
      return [
        { id: 'A', cx: 270, cy: 185, r: 132 },
        { id: 'B', cx: 270, cy: 204, r: 74 },
      ];
    case 'intersect_3':
      return [
        { id: 'A', cx: 242, cy: 145, r: 96 },
        { id: 'B', cx: 358, cy: 145, r: 96 },
        { id: 'C', cx: 300, cy: 238, r: 96 },
      ];
    case 'intersect_2':
    case 'cardinality':
    default:
      return [
        { id: 'A', cx: 225, cy: 185, r: 114 },
        { id: 'B', cx: 375, cy: 185, r: 114 },
      ];
  }
}

function getRegionAnchors(
  variant: VennChallengeSpec['variant']
): { region: VennRegionId; xPct: number; yPct: number; label: string }[] {
  switch (variant) {
    case 'single':
    case 'discover_label':
      return [
        { region: 'A', xPct: 44, yPct: 52, label: 'Dentro (A)' },
        { region: 'OUT', xPct: 84, yPct: 52, label: 'Fuera' },
      ];
    case 'disjoint':
      return [
        { region: 'A', xPct: 28, yPct: 52, label: 'Solo A' },
        { region: 'B', xPct: 72, yPct: 52, label: 'Solo B' },
        { region: 'OUT', xPct: 50, yPct: 84, label: 'Fuera' },
      ];
    case 'subset':
      return [
        { region: 'A', xPct: 45, yPct: 24, label: 'Solo A' },
        { region: 'B', xPct: 45, yPct: 58, label: 'B (dentro de A)' },
        { region: 'OUT', xPct: 85, yPct: 52, label: 'Fuera' },
      ];
    case 'intersect_3':
      return [
        { region: 'A', xPct: 31, yPct: 33, label: 'Solo A' },
        { region: 'B', xPct: 69, yPct: 33, label: 'Solo B' },
        { region: 'C', xPct: 50, yPct: 77, label: 'Solo C' },
        { region: 'AB', xPct: 50, yPct: 32, label: 'A ∩ B' },
        { region: 'AC', xPct: 38, yPct: 56, label: 'A ∩ C' },
        { region: 'BC', xPct: 62, yPct: 56, label: 'B ∩ C' },
        { region: 'ABC', xPct: 50, yPct: 49, label: 'A ∩ B ∩ C' },
        { region: 'OUT', xPct: 88, yPct: 78, label: 'Fuera' },
      ];
    case 'intersect_2':
    case 'cardinality':
    default:
      return [
        { region: 'A', xPct: 27, yPct: 52, label: 'Solo A' },
        { region: 'AB', xPct: 50, yPct: 52, label: 'A ∩ B' },
        { region: 'B', xPct: 73, yPct: 52, label: 'Solo B' },
        { region: 'OUT', xPct: 88, yPct: 83, label: 'Fuera' },
      ];
  }
}

export const VennDiagramCanvas: React.FC<VennDiagramCanvasProps> = ({
  challenge,
  placements,
  selectedTokenId,
  checkedResult,
  cardinalityInputs,
  selectedCardinalityChip,
  onDropOrTapRegion,
  onRemoveToken,
  onCardinalityClickZone,
  disabled = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverRegion, setHoverRegion] = useState<VennRegionId | null>(null);

  const geoms = getCircleGeoms(challenge.variant);
  const anchors = getRegionAnchors(challenge.variant);
  const setA = challenge.sets.find((s) => s.id === 'A');
  const setB = challenge.sets.find((s) => s.id === 'B');
  const setC = challenge.sets.find((s) => s.id === 'C');

  const isInteractivePlacement =
    !disabled &&
    challenge.variant !== 'discover_label' &&
    challenge.variant !== 'cardinality';

  const detectRegionAtClientPoint = (clientX: number, clientY: number): VennRegionId => {
    const svg = svgRef.current;
    if (!svg) return 'OUT';
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return 'OUT';
    const sx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEW_H;

    const inside = new Set<'A' | 'B' | 'C'>();
    for (const g of geoms) {
      const dx = sx - g.cx;
      const dy = sy - g.cy;
      if (dx * dx + dy * dy <= g.r * g.r) {
        inside.add(g.id);
      }
    }

    if (challenge.variant === 'subset') {
      if (inside.has('B')) return 'B';
      if (inside.has('A')) return 'A';
      return 'OUT';
    }

    if (inside.has('A') && inside.has('B') && inside.has('C')) return 'ABC';
    if (inside.has('A') && inside.has('B')) return 'AB';
    if (inside.has('A') && inside.has('C')) return 'AC';
    if (inside.has('B') && inside.has('C')) return 'BC';
    if (inside.has('A')) return 'A';
    if (inside.has('B')) return 'B';
    if (inside.has('C')) return 'C';
    return 'OUT';
  };

  const handlePointerOrDragMove = (clientX: number, clientY: number) => {
    if (disabled || challenge.variant === 'discover_label') return;
    setHoverRegion(detectRegionAtClientPoint(clientX, clientY));
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (disabled || challenge.variant === 'discover_label') return;
    const reg = detectRegionAtClientPoint(e.clientX, e.clientY);
    if (challenge.variant === 'cardinality') {
      onCardinalityClickZone?.(reg);
      return;
    }
    if (selectedTokenId) {
      onDropOrTapRegion(reg);
    }
  };

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    if (disabled || challenge.variant === 'discover_label') return;
    const reg = detectRegionAtClientPoint(e.clientX, e.clientY);
    setHoverRegion(null);
    if (challenge.variant === 'cardinality') {
      onCardinalityClickZone?.(reg);
      return;
    }
    onDropOrTapRegion(reg);
  };

  // Group placed items by region (for discover_label, show pre-populated items directly!)
  const itemsByRegion: Record<VennRegionId, VennItemSpec[]> = {
    A: [],
    B: [],
    C: [],
    AB: [],
    AC: [],
    BC: [],
    ABC: [],
    OUT: [],
  };

  challenge.items.forEach((it) => {
    const reg =
      challenge.variant === 'discover_label' ? it.targetRegion : placements[it.id];
    if (reg) itemsByRegion[reg].push(it);
  });

  const cA = geoms.find((g) => g.id === 'A');
  const cB = geoms.find((g) => g.id === 'B');
  const cC = geoms.find((g) => g.id === 'C');

  const activeHighlight =
    hoverRegion && (selectedTokenId || selectedCardinalityChip !== null || isInteractivePlacement)
      ? hoverRegion
      : null;

  return (
    <div className="w-full space-y-1.5 sm:space-y-2.5">
      <div className="relative w-full max-w-[min(640px,calc(38dvh*1.666))] lg:max-w-[min(680px,calc((100dvh-250px)*1.666))] min-w-[240px] aspect-[5/3] mx-auto select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-full rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] shadow-sm touch-manipulation"
          onMouseMove={(e) => handlePointerOrDragMove(e.clientX, e.clientY)}
          onMouseLeave={() => setHoverRegion(null)}
          onDragOver={(e) => {
            e.preventDefault();
            handlePointerOrDragMove(e.clientX, e.clientY);
          }}
          onDragLeave={() => setHoverRegion(null)}
          onDrop={handleDrop}
          onClick={handleCanvasClick}
          role="img"
          aria-label={challenge.title}
        >
          <defs>
            {/* Mask for highlighting exact Venn regions cleanly */}
            <mask id={`mask_out_${uid}`}>
              <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="white" />
              {geoms.map((g) => (
                <circle key={g.id} cx={g.cx} cy={g.cy} r={g.r} fill="black" />
              ))}
            </mask>

            {cA && (
              <mask id={`mask_only_a_${uid}`}>
                <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="white" />
                {cB && <circle cx={cB.cx} cy={cB.cy} r={cB.r} fill="black" />}
                {cC && <circle cx={cC.cx} cy={cC.cy} r={cC.r} fill="black" />}
              </mask>
            )}
            {cB && (
              <mask id={`mask_only_b_${uid}`}>
                <circle cx={cB.cx} cy={cB.cy} r={cB.r} fill="white" />
                {challenge.variant !== 'subset' && cA && (
                  <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="black" />
                )}
                {cC && <circle cx={cC.cx} cy={cC.cy} r={cC.r} fill="black" />}
              </mask>
            )}
            {cC && (
              <mask id={`mask_only_c_${uid}`}>
                <circle cx={cC.cx} cy={cC.cy} r={cC.r} fill="white" />
                {cA && <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="black" />}
                {cB && <circle cx={cB.cx} cy={cB.cy} r={cB.r} fill="black" />}
              </mask>
            )}
            {cA && cB && (
              <mask id={`mask_ab_${uid}`}>
                <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="white" />
                {cC && <circle cx={cC.cx} cy={cC.cy} r={cC.r} fill="black" />}
              </mask>
            )}
            {cA && cC && (
              <mask id={`mask_ac_${uid}`}>
                <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="white" />
                {cB && <circle cx={cB.cx} cy={cB.cy} r={cB.r} fill="black" />}
              </mask>
            )}
            {cB && cC && (
              <mask id={`mask_bc_${uid}`}>
                <circle cx={cB.cx} cy={cB.cy} r={cB.r} fill="white" />
                {cA && <circle cx={cA.cx} cy={cA.cy} r={cA.r} fill="black" />}
              </mask>
            )}
            {cA && cB && cC && (
              <clipPath id={`clip_b_${uid}`}>
                <circle cx={cB.cx} cy={cB.cy} r={cB.r} />
              </clipPath>
            )}
            {cA && cB && cC && (
              <clipPath id={`clip_c_${uid}`}>
                <circle cx={cC.cx} cy={cC.cy} r={cC.r} />
              </clipPath>
            )}
          </defs>

          {/* Outer Universe Frame */}
          <rect
            x="14"
            y="14"
            width={VIEW_W - 28}
            height={VIEW_H - 28}
            rx="22"
            fill="transparent"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeDasharray="6 4"
          />

          {/* Dynamic Region Highlight Layer */}
          {activeHighlight === 'OUT' && (
            <rect
              x="14"
              y="14"
              width={VIEW_W - 28}
              height={VIEW_H - 28}
              rx="22"
              fill="#F59E0B"
              fillOpacity="0.16"
              mask={`url(#mask_out_${uid})`}
            />
          )}
          {activeHighlight === 'A' && cA && (
            <circle
              cx={cA.cx}
              cy={cA.cy}
              r={cA.r}
              fill={setA?.color || '#3B82F6'}
              fillOpacity="0.26"
              mask={`url(#mask_only_a_${uid})`}
            />
          )}
          {activeHighlight === 'B' && cB && (
            <circle
              cx={cB.cx}
              cy={cB.cy}
              r={cB.r}
              fill={setB?.color || '#10B981'}
              fillOpacity="0.28"
              mask={`url(#mask_only_b_${uid})`}
            />
          )}
          {activeHighlight === 'C' && cC && (
            <circle
              cx={cC.cx}
              cy={cC.cy}
              r={cC.r}
              fill={setC?.color || '#84CC16'}
              fillOpacity="0.26"
              mask={`url(#mask_only_c_${uid})`}
            />
          )}
          {activeHighlight === 'AB' && cA && cB && (
            <circle
              cx={cB.cx}
              cy={cB.cy}
              r={cB.r}
              fill="#A855F7"
              fillOpacity="0.30"
              mask={`url(#mask_ab_${uid})`}
            />
          )}
          {activeHighlight === 'AC' && cA && cC && (
            <circle
              cx={cC.cx}
              cy={cC.cy}
              r={cC.r}
              fill="#06B6D4"
              fillOpacity="0.30"
              mask={`url(#mask_ac_${uid})`}
            />
          )}
          {activeHighlight === 'BC' && cB && cC && (
            <circle
              cx={cC.cx}
              cy={cC.cy}
              r={cC.r}
              fill="#F59E0B"
              fillOpacity="0.30"
              mask={`url(#mask_bc_${uid})`}
            />
          )}
          {activeHighlight === 'ABC' && cA && cB && cC && (
            <g clipPath={`url(#clip_b_${uid})`}>
              <g clipPath={`url(#clip_c_${uid})`}>
                <circle
                  cx={cA.cx}
                  cy={cA.cy}
                  r={cA.r}
                  fill="#F59E0B"
                  fillOpacity="0.38"
                />
              </g>
            </g>
          )}

          {/* Circles */}
          {geoms.map((g) => {
            const def = challenge.sets.find((s) => s.id === g.id);
            const color = def?.color || '#3B82F6';
            return (
              <circle
                key={g.id}
                cx={g.cx}
                cy={g.cy}
                r={g.r}
                fill={color}
                fillOpacity="0.11"
                stroke={color}
                strokeWidth="3.5"
                strokeDasharray={def?.negRule ? '8 5' : undefined}
              />
            );
          })}

          {/* Set Titles */}
          {setA && cA && (
            <text
              x={cA.cx}
              y={Math.max(36, cA.cy - cA.r - 10)}
              textAnchor="middle"
              fill={setA.color}
              fontSize="14"
              fontWeight="800"
            >
              {setA.label}
            </text>
          )}
          {setB && cB && (
            <text
              x={cB.cx}
              y={
                challenge.variant === 'subset'
                  ? cB.cy - cB.r + 18
                  : Math.max(36, cB.cy - cB.r - 10)
              }
              textAnchor="middle"
              fill={setB.color}
              fontSize="13.5"
              fontWeight="800"
            >
              {setB.label}
            </text>
          )}
          {setC && cC && (
            <text
              x={cC.cx}
              y={Math.min(VIEW_H - 22, cC.cy + cC.r + 16)}
              textAnchor="middle"
              fill={setC.color}
              fontSize="14"
              fontWeight="800"
            >
              {setC.label}
            </text>
          )}

          {/* Outside Label */}
          <text
            x={VIEW_W - 26}
            y="34"
            textAnchor="end"
            fill="currentColor"
            fillOpacity="0.65"
            fontSize="12"
            fontWeight="700"
          >
            {challenge.outsideLabel || 'Fuera'}
          </text>
        </svg>

        {/* HTML Overlay Layer for Placed Chips or Cardinality Inputs */}
        <div className="pointer-events-none absolute inset-0">
          {challenge.variant === 'cardinality'
            ? (challenge.cardinalityZones || []).map((zone) => {
                const anchor = anchors.find((a) => a.region === zone.region);
                if (!anchor) return null;
                const val = cardinalityInputs?.[zone.region];
                const isHover = activeHighlight === zone.region;
                return (
                  <button
                    key={zone.region}
                    type="button"
                    disabled={disabled}
                    onClick={() => onCardinalityClickZone?.(zone.region)}
                    style={{
                      left: `${anchor.xPct}%`,
                      top: `${anchor.yPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`pointer-events-auto absolute min-w-[56px] sm:min-w-[68px] min-h-[42px] sm:min-h-[54px] px-1.5 sm:px-2.5 py-1 rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer shadow-sm ${
                      isHover
                        ? 'border-[var(--primary)] bg-[var(--bg-card)] scale-105 ring-2 ring-[var(--primary)]/40'
                        : val !== null && val !== undefined
                        ? 'border-[var(--secondary)] bg-[var(--bg-card)] text-[var(--text-main)]'
                        : 'border-dashed border-[var(--border-card)] bg-[var(--bg-card)]/90 text-[var(--text-muted)]'
                    }`}
                  >
                    <span className="text-[9px] sm:text-[10px] font-bold leading-tight opacity-80">
                      {zone.label}
                    </span>
                    <span className="text-sm sm:text-lg font-black tabular-nums">
                      {val !== null && val !== undefined ? val : '?'}
                    </span>
                  </button>
                );
              })
            : anchors.map((anchor) => {
                const regionItems = itemsByRegion[anchor.region] || [];
                if (regionItems.length === 0 && !selectedTokenId) return null;
                return (
                  <div
                    key={anchor.region}
                    style={{
                      left: `${anchor.xPct}%`,
                      top: `${anchor.yPct}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute flex flex-wrap items-center justify-center gap-1 max-w-[120px] sm:max-w-[140px]"
                  >
                    {regionItems.length === 0 && selectedTokenId && !disabled && (
                      <button
                        type="button"
                        onClick={() => onDropOrTapRegion(anchor.region)}
                        className="pointer-events-auto px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-xl border border-dashed border-[var(--primary)] bg-[var(--bg-card)]/90 text-[10px] font-black text-[var(--primary)] hover:scale-105 transition-transform cursor-pointer shadow-sm"
                      >
                        + {anchor.label}
                      </button>
                    )}
                    {regionItems.map((it) => {
                      const st = checkedResult[it.id];
                      const hasVisual = Boolean(it.visual);
                      return (
                        <button
                          key={it.id}
                          type="button"
                          disabled={disabled || challenge.variant === 'discover_label'}
                          onClick={() => onRemoveToken?.(it.id)}
                          title={
                            challenge.variant === 'discover_label'
                              ? undefined
                              : hasVisual
                              ? 'Quitar ficha'
                              : `Quitar ${it.label}`
                          }
                          aria-label={
                            challenge.variant === 'discover_label'
                              ? 'Elemento del conjunto'
                              : hasVisual
                              ? 'Quitar ficha'
                              : `Quitar ${it.label}`
                          }
                          className={`pointer-events-auto inline-flex items-center justify-center gap-1 rounded-lg sm:rounded-xl border-2 text-[11px] sm:text-xs font-extrabold shadow-sm transition-transform ${
                            hasVisual ? 'p-1 sm:p-1.5' : 'px-1.5 sm:px-2 py-0.5 sm:py-1'
                          } ${
                            st === 'correct'
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-200'
                              : st === 'wrong'
                              ? 'bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-200'
                              : 'bg-[var(--bg-card)] border-[var(--border-card)] text-[var(--text-main)] hover:border-rose-400'
                          } ${
                            challenge.variant === 'discover_label'
                              ? 'cursor-default'
                              : 'cursor-pointer'
                          }`}
                        >
                          {hasVisual ? (
                            <LogicTokenVisual visual={it.visual} sizePx={24} />
                          ) : (
                            <span className="truncate max-w-[82px] sm:max-w-[92px]">{it.label}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
        </div>
      </div>

      {/* Explicit Tablet/Keyboard Quick-Zone Tap Bar when a token is selected */}
      {isInteractivePlacement && selectedTokenId && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5">
          <span className="hidden sm:inline text-xs font-bold text-[var(--text-muted)]">
            Toca una zona del diagrama o elige destino rápido:
          </span>
          {anchors.map((anchor) => (
            <button
              key={anchor.region}
              type="button"
              onClick={() => onDropOrTapRegion(anchor.region)}
              className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--primary)] text-[11px] sm:text-xs font-extrabold text-[var(--text-main)] cursor-pointer transition-colors"
            >
              {anchor.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
