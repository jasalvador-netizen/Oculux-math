import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import type { ManipulativeSyncSnapshot, Tabla100Config } from '../../utils/gimnasioAlgorithms';
import { useTranslation } from '../../i18n';

interface JumpSegment {
  from: number;
  to: number;
  kind: 'ten' | 'one';
}

interface Tabla100SvgWidgetProps {
  config: Tabla100Config;
  isDarkStage: boolean;
  resetKey: string;
  locked: boolean;
  errorHighlight?: boolean;
  onAddSubSync?: (syncedValue: number) => void;
  onSnapshotChange?: (snapshot: ManipulativeSyncSnapshot) => void;
}

function getCellCenter(n: number): { x: number; y: number; row: number; col: number } {
  const safe = Math.max(1, Math.min(100, n));
  const row = Math.floor((safe - 1) / 10);
  const col = (safe - 1) % 10;
  return {
    row,
    col,
    x: 14 + col * 40 + 18,
    y: 14 + row * 40 + 18,
  };
}

function decomposeJumps(from: number, to: number): JumpSegment[] {
  const segments: JumpSegment[] = [];
  let cur = from;
  const fromRow = Math.floor((from - 1) / 10);
  const toRow = Math.floor((to - 1) / 10);

  // Primero saltos verticales de ±10 por filas
  const rowStep = toRow > fromRow ? 10 : -10;
  while (Math.floor((cur - 1) / 10) !== toRow) {
    const next = cur + rowStep;
    if (next < 1 || next > 100) break;
    segments.push({ from: cur, to: next, kind: 'ten' });
    cur = next;
  }

  // Luego saltos horizontales de ±1
  const unitStep = to > cur ? 1 : -1;
  while (cur !== to) {
    const next = cur + unitStep;
    if (next < 1 || next > 100) break;
    segments.push({ from: cur, to: next, kind: 'one' });
    cur = next;
  }

  return segments;
}

export const Tabla100SvgWidget: React.FC<Tabla100SvgWidgetProps> = ({
  config,
  isDarkStage,
  resetKey,
  locked,
  errorHighlight = false,
  onAddSubSync,
  onSnapshotChange,
}) => {
  const { pick } = useTranslation();

  // Estado para modo add_sub
  const startVal = config.mode === 'add_sub' ? config.startVal : 1;
  const [cursor, setCursor] = useState<number>(startVal);
  const [jumps, setJumps] = useState<JumpSegment[]>([]);

  // Estado para modo mult_patterns
  const [selectedMultiples, setSelectedMultiples] = useState<number[]>([]);
  const [wrongFlashCell, setWrongFlashCell] = useState<number | null>(null);

  useEffect(() => {
    setCursor(config.mode === 'add_sub' ? config.startVal : 1);
    setJumps([]);
    setSelectedMultiples([]);
    setWrongFlashCell(null);
  }, [config, resetKey]);

  const expectedMultiples = useMemo(() => {
    if (config.mode !== 'mult_patterns') return [];
    return Array.from({ length: config.count }, (_, idx) => (idx + 1) * config.step);
  }, [config]);

  useEffect(() => {
    if (!onSnapshotChange) return;
    if (config.mode === 'add_sub') {
      onSnapshotChange({
        kind: 'tabla100_add_sub',
        cursor,
        expectedTarget: config.expectedTarget,
        hasMoved: jumps.length > 0,
      });
    } else {
      onSnapshotChange({
        kind: 'tabla100_mult',
        selectedMultiples,
        expectedMultiples,
      });
    }
  }, [config, cursor, expectedMultiples, jumps.length, onSnapshotChange, selectedMultiples]);

  const applyJumpDelta = (delta: number) => {
    if (locked || config.mode !== 'add_sub') return;
    const next = cursor + delta;
    if (next < 1 || next > 100) return;
    const seg: JumpSegment = {
      from: cursor,
      to: next,
      kind: Math.abs(delta) === 10 ? 'ten' : 'one',
    };
    setCursor(next);
    setJumps((prev) => [...prev.slice(-24), seg]);
    const syncedVal = config.syncMode === 'distance' ? Math.abs(next - config.startVal) : next;
    onAddSubSync?.(syncedVal);
  };

  const handleCellClickAddSub = (targetCell: number) => {
    if (locked || config.mode !== 'add_sub' || targetCell === cursor) return;
    const newSegs = decomposeJumps(cursor, targetCell);
    if (newSegs.length === 0) return;
    setCursor(targetCell);
    setJumps((prev) => [...prev.slice(-20), ...newSegs]);
    const syncedVal =
      config.syncMode === 'distance' ? Math.abs(targetCell - config.startVal) : targetCell;
    onAddSubSync?.(syncedVal);
  };

  const handleCellClickMult = (cellNum: number) => {
    if (locked || config.mode !== 'mult_patterns') return;
    if (expectedMultiples.includes(cellNum)) {
      setWrongFlashCell(null);
      setSelectedMultiples((prev) =>
        prev.includes(cellNum)
          ? prev.filter((x) => x !== cellNum)
          : [...prev, cellNum].sort((a, b) => a - b)
      );
    } else {
      setWrongFlashCell(cellNum);
      window.setTimeout(() => {
        setWrongFlashCell((cur) => (cur === cellNum ? null : cur));
      }, 900);
    }
  };

  const handleReset = () => {
    if (locked) return;
    if (config.mode === 'add_sub') {
      setCursor(config.startVal);
      setJumps([]);
    } else {
      setSelectedMultiples([]);
      setWrongFlashCell(null);
    }
  };

  const visitedSet = useMemo(() => {
    const s = new Set<number>();
    jumps.forEach((j) => {
      s.add(j.from);
      s.add(j.to);
    });
    return s;
  }, [jumps]);

  const arrivedAtTarget =
    config.mode === 'add_sub' && jumps.length > 0 && cursor === config.expectedTarget;

  return (
    <div className="space-y-2">
      {/* Barra superior de controles según modo */}
      {config.mode === 'add_sub' ? (
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              disabled={locked || cursor - 10 < 1}
              onClick={() => applyJumpDelta(-10)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-black font-mono tabular-nums inline-flex items-center gap-1 disabled:opacity-40 oculux-stage-option cursor-pointer"
            >
              <span>−10</span>
              <ArrowUp className="w-3.5 h-3.5 text-violet-500" />
            </button>
            <button
              type="button"
              disabled={locked || cursor + 10 > 100}
              onClick={() => applyJumpDelta(10)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-black font-mono tabular-nums inline-flex items-center gap-1 disabled:opacity-40 oculux-stage-option cursor-pointer"
            >
              <span>+10</span>
              <ArrowDown className="w-3.5 h-3.5 text-violet-500" />
            </button>
            <button
              type="button"
              disabled={locked || cursor - 1 < 1}
              onClick={() => applyJumpDelta(-1)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-black font-mono tabular-nums inline-flex items-center gap-1 disabled:opacity-40 oculux-stage-option cursor-pointer"
            >
              <span>−1</span>
              <ArrowLeft className="w-3.5 h-3.5 text-orange-500" />
            </button>
            <button
              type="button"
              disabled={locked || cursor + 1 > 100}
              onClick={() => applyJumpDelta(1)}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-black font-mono tabular-nums inline-flex items-center gap-1 disabled:opacity-40 oculux-stage-option cursor-pointer"
            >
              <span>+1</span>
              <ArrowRight className="w-3.5 h-3.5 text-orange-500" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono font-black tabular-nums" style={{ color: 'var(--stage-muted)' }}>
              {config.startVal} → <strong className="text-amber-600 dark:text-amber-300">{cursor}</strong>
            </span>
            <button
              type="button"
              disabled={locked}
              onClick={handleReset}
              aria-label="Reiniciar tabla del 100"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold" style={{ color: 'var(--stage-muted)' }}>
            {config.hideTimesBadge
              ? pick({
                  es: `Marca los saltos de ${config.step} en ${config.step} (${config.count} grupos):`,
                  eu: `Markatu ${config.step}etik ${config.step}erako jauziak (${config.count} talde):`,
                  ca: `Marca els salts de ${config.step} en ${config.step} (${config.count} grups):`,
                  gl: `Marca os saltos de ${config.step} en ${config.step} (${config.count} grupos):`,
                })
              : pick({
                  es: `Marca los saltos de ${config.step} en ${config.step} (${config.count} veces):`,
                  eu: `Markatu ${config.step}etik ${config.step}erako jauziak (${config.count} aldiz):`,
                  ca: `Marca els salts de ${config.step} en ${config.step} (${config.count} vegades):`,
                  gl: `Marca os saltos de ${config.step} en ${config.step} (${config.count} veces):`,
                })}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-black tabular-nums text-sky-600 dark:text-sky-300">
              {selectedMultiples.length} / {config.count}
            </span>
            <button
              type="button"
              disabled={locked}
              onClick={handleReset}
              aria-label="Reiniciar tabla del 100"
              className="p-1.5 rounded-lg border cursor-pointer"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Cuadrícula SVG 10×10 del 1 al 100 */}
      <div
        className={`rounded-xl p-1 transition-all ${
          errorHighlight ? 'ring-2 ring-rose-500 bg-rose-500/10' : ''
        }`}
      >
        <svg
          viewBox="0 0 424 424"
          className="w-full max-w-[340px] mx-auto h-auto select-none block"
          role="img"
          aria-label="Tabla interactiva del 1 al 100"
        >
          <defs>
            <marker
              id="t100-arrow-ten"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#8b5cf6" />
            </marker>
            <marker
              id="t100-arrow-one"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#f97316" />
            </marker>
          </defs>

          {/* Celdas 1..100 */}
          {Array.from({ length: 100 }, (_, i) => i + 1).map((n) => {
            const row = Math.floor((n - 1) / 10);
            const col = (n - 1) % 10;
            const x = 14 + col * 40;
            const y = 14 + row * 40;

            let fill = isDarkStage ? '#1e293b' : '#f8fafc';
            let stroke = isDarkStage ? '#334155' : '#cbd5e1';
            let strokeWidth = 1.25;
            let textFill = isDarkStage ? '#cbd5e1' : '#334155';
            let cornerTag: string | null = null;

            if (config.mode === 'add_sub') {
              const isStart = n === config.startVal;
              const isCursor = n === cursor;
              const isVisited = visitedSet.has(n);

              if (isCursor && jumps.length > 0) {
                fill = arrivedAtTarget ? '#10b981' : '#f59e0b';
                stroke = arrivedAtTarget ? '#047857' : '#b45309';
                strokeWidth = 2.5;
                textFill = arrivedAtTarget ? '#ffffff' : '#0f172a';
              } else if (isStart) {
                fill = isDarkStage ? '#0c4a6e' : '#e0f2fe';
                stroke = '#0284c7';
                strokeWidth = 2.5;
                textFill = isDarkStage ? '#bae6fd' : '#0369a1';
              } else if (isVisited) {
                fill = isDarkStage ? '#312e81' : '#ede9fe';
                stroke = isDarkStage ? '#6366f1' : '#a78bfa';
                textFill = isDarkStage ? '#e0e7ff' : '#4c1d95';
              }
            } else {
              const multIdx = selectedMultiples.indexOf(n);
              const isSelected = multIdx >= 0;
              const isWrong = wrongFlashCell === n;

              if (isWrong) {
                fill = isDarkStage ? '#7f1d1d' : '#fee2e2';
                stroke = '#ef4444';
                strokeWidth = 2;
                textFill = isDarkStage ? '#fecaca' : '#991b1b';
              } else if (isSelected) {
                const factor = n / config.step;
                fill = '#0284c7';
                stroke = '#0369a1';
                strokeWidth = 2;
                textFill = '#ffffff';
                cornerTag = config.hideTimesBadge ? `${factor}.º` : `×${factor}`;
              }
            }

            return (
              <g
                key={n}
                onClick={() =>
                  config.mode === 'add_sub' ? handleCellClickAddSub(n) : handleCellClickMult(n)
                }
                style={{ cursor: locked ? 'default' : 'pointer' }}
              >
                <rect
                  x={x}
                  y={y}
                  width="36"
                  height="36"
                  rx="7"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                />
                <text
                  x={x + 18}
                  y={cornerTag ? y + 23 : y + 22.5}
                  textAnchor="middle"
                  fontSize={cornerTag ? '12.5' : '13'}
                  fontWeight="800"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill={textFill}
                >
                  {n}
                </text>
                {cornerTag && (
                  <text
                    x={x + 32}
                    y={y + 10}
                    textAnchor="end"
                    fontSize="8.5"
                    fontWeight="900"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fill="#fde047"
                  >
                    {cornerTag}
                  </text>
                )}
              </g>
            );
          })}

          {/* Arcos / flechas SVG suaves en modo suma/resta */}
          {config.mode === 'add_sub' && (
            <g pointerEvents="none">
              {jumps.map((seg, idx) => {
                const p1 = getCellCenter(seg.from);
                const p2 = getCellCenter(seg.to);

                if (seg.kind === 'ten') {
                  const mx = (p1.x + p2.x) / 2 + 13;
                  const my = (p1.y + p2.y) / 2;
                  return (
                    <path
                      key={`${idx}_${seg.from}_${seg.to}`}
                      d={`M ${p1.x + 6} ${p1.y} Q ${mx} ${my} ${p2.x + 6} ${p2.y}`}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      markerEnd="url(#t100-arrow-ten)"
                      opacity="0.9"
                    />
                  );
                }

                const sameRow = p1.row === p2.row;
                const mx = (p1.x + p2.x) / 2;
                const my = sameRow ? (p1.y + p2.y) / 2 - 14 : (p1.y + p2.y) / 2;
                return (
                  <path
                    key={`${idx}_${seg.from}_${seg.to}`}
                    d={`M ${p1.x} ${p1.y - 4} Q ${mx} ${my} ${p2.x} ${p2.y - 4}`}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="2.2"
                    strokeDasharray={sameRow ? undefined : '4 3'}
                    strokeLinecap="round"
                    markerEnd="url(#t100-arrow-one)"
                    opacity="0.9"
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Leyenda limpia en texto (sin pills) */}
      {config.mode === 'add_sub' ? (
        <div
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-bold"
          style={{ color: 'var(--stage-muted)' }}
        >
          <span className="text-sky-600 dark:text-sky-300">
            ■ {pick({ es: 'Inicio', eu: 'Hasiera', ca: 'Inici', gl: 'Inicio' })}
          </span>
          <span className="text-violet-600 dark:text-violet-300">
            ↝ {pick({ es: 'Saltos ±10', eu: '±10 jauziak', ca: 'Salts ±10', gl: 'Saltos ±10' })}
          </span>
          <span className="text-orange-600 dark:text-orange-300">
            ↝ {pick({ es: 'Saltos ±1', eu: '±1 jauziak', ca: 'Salts ±1', gl: 'Saltos ±1' })}
          </span>
        </div>
      ) : wrongFlashCell !== null ? (
        <div className="text-[11px] font-bold text-center text-rose-600 dark:text-rose-300">
          {pick({
            es: `${wrongFlashCell} no es un salto de ${config.step} en ${config.step}.`,
            eu: `${wrongFlashCell} ez da ${config.step}etik ${config.step}erako jauzia.`,
            ca: `${wrongFlashCell} no és un salt de ${config.step} en ${config.step}.`,
            gl: `${wrongFlashCell} non é un salto de ${config.step} en ${config.step}.`,
          })}
        </div>
      ) : null}
    </div>
  );
};
