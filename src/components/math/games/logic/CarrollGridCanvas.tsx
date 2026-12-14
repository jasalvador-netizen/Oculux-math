import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type {
  CarrollCellId,
  CarrollChallengeSpec,
  CarrollItemSpec,
} from '../../../../data/math/logicVisualData';
import { LogicTokenVisual } from './LogicTokenVisual';

interface CarrollGridCanvasProps {
  challenge: CarrollChallengeSpec;
  placements: Record<string, CarrollCellId>; // itemId -> cellId
  selectedTokenId: string | null;
  checkedResult: Record<string, 'correct' | 'wrong'>;
  onDropOrTapCell: (cellId: CarrollCellId) => void;
  onRemoveToken: (itemId: string) => void;
  disabled?: boolean;
}

const CELL_IDS: CarrollCellId[][] = [
  ['r0c0', 'r0c1'],
  ['r1c0', 'r1c1'],
];

export const CarrollGridCanvas: React.FC<CarrollGridCanvasProps> = ({
  challenge,
  placements,
  selectedTokenId,
  checkedResult,
  onDropOrTapCell,
  onRemoveToken,
  disabled = false,
}) => {
  const [hoverCell, setHoverCell] = useState<CarrollCellId | null>(null);

  const itemsInCell = (cellId: CarrollCellId): CarrollItemSpec[] =>
    challenge.items.filter((it) => placements[it.id] === cellId);

  return (
    <div className="rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-2 sm:p-5 shadow-sm">
      <div className="grid grid-cols-[86px_1fr_1fr] sm:grid-cols-[150px_1fr_1fr] gap-1.5 sm:gap-2.5 items-stretch">
        {/* Top-left corner */}
        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-card)] p-1.5 sm:p-2.5 flex items-center justify-center text-center">
          <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider text-[var(--text-muted)] leading-tight">
            Doble Entrada
          </span>
        </div>

        {/* Column Headers */}
        {challenge.colHeaders.map((col, cIdx) => (
          <div
            key={cIdx}
            className="rounded-xl bg-[var(--primary)]/12 border-2 border-[var(--primary)]/40 p-1.5 sm:p-2.5 text-center flex flex-col justify-center"
          >
            <span className="text-[11px] sm:text-sm font-black text-[var(--text-main)] leading-tight">
              {col.label}
            </span>
            <span className="hidden sm:block text-[11px] text-[var(--text-muted)] mt-0.5 leading-tight">
              {col.ruleDesc}
            </span>
          </div>
        ))}

        {/* Rows */}
        {challenge.rowHeaders.map((row, rIdx) => (
          <React.Fragment key={rIdx}>
            <div className="rounded-xl bg-[var(--secondary)]/12 border-2 border-[var(--secondary)]/40 p-1.5 sm:p-2.5 flex flex-col justify-center">
              <span className="text-[11px] sm:text-sm font-black text-[var(--text-main)] leading-tight">
                {row.label}
              </span>
              <span className="hidden sm:block text-[11px] text-[var(--text-muted)] mt-0.5 leading-tight">
                {row.ruleDesc}
              </span>
            </div>

            {CELL_IDS[rIdx].map((cellId) => {
              const placed = itemsInCell(cellId);
              const isHover = hoverCell === cellId;
              return (
                <div
                  key={cellId}
                  onDragOver={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    setHoverCell(cellId);
                  }}
                  onDragLeave={() => setHoverCell(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setHoverCell(null);
                    if (!disabled) onDropOrTapCell(cellId);
                  }}
                  onClick={() => {
                    if (!disabled && selectedTokenId) {
                      onDropOrTapCell(cellId);
                    }
                  }}
                  className={`min-h-[76px] sm:min-h-[116px] rounded-xl sm:rounded-2xl border-2 p-1.5 sm:p-2.5 flex flex-wrap content-start gap-1 sm:gap-1.5 transition-all ${
                    isHover || (selectedTokenId && !disabled)
                      ? 'border-[var(--primary)] bg-[var(--primary)]/8 cursor-pointer'
                      : 'border-dashed border-[var(--border-card)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  {placed.length === 0 && (
                    <span className="w-full h-full flex items-center justify-center text-[10px] sm:text-[11px] font-bold text-[var(--text-muted)] text-center px-1">
                      {selectedTokenId ? 'Toca aquí' : 'Suelta aquí'}
                    </span>
                  )}
                  {placed.map((it) => {
                    const st = checkedResult[it.id];
                    const hasVisual = Boolean(it.visual);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        disabled={disabled}
                        title={hasVisual ? 'Quitar ficha' : `Quitar ${it.label}`}
                        aria-label={hasVisual ? 'Quitar ficha' : `Quitar ${it.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!disabled) onRemoveToken(it.id);
                        }}
                        className={`min-h-[34px] sm:min-h-[42px] inline-flex items-center justify-center gap-1 rounded-lg sm:rounded-xl border-2 text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                          hasVisual ? 'p-1 sm:p-1.5' : 'px-1.5 sm:px-2.5 py-0.5 sm:py-1'
                        } ${
                          st === 'correct'
                            ? 'border-emerald-500 bg-emerald-500/15 text-[var(--text-main)]'
                            : st === 'wrong'
                            ? 'border-rose-500 bg-rose-500/15 text-[var(--text-main)]'
                            : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] hover:border-rose-400'
                        }`}
                      >
                        {hasVisual ? (
                          <LogicTokenVisual visual={it.visual} sizePx={24} />
                        ) : (
                          <span className="tabular-nums">{it.label}</span>
                        )}
                        {st === 'correct' && (
                          <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500 shrink-0" />
                        )}
                        {st === 'wrong' && (
                          <XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
