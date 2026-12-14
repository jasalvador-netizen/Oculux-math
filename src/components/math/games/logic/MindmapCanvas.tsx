import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type {
  MindmapChallengeSpec,
  MindmapTokenSpec,
} from '../../../../data/math/logicVisualData';
import { LogicTokenVisual } from './LogicTokenVisual';

interface MindmapCanvasProps {
  challenge: MindmapChallengeSpec;
  slotPlacements: Record<string, string>; // slotId -> tokenId
  selectedTokenId: string | null;
  checkedSlots: Record<string, 'correct' | 'wrong'>;
  onAssignSlot: (slotId: string) => void;
  onClearSlot: (slotId: string) => void;
  disabled?: boolean;
}

export const MindmapCanvas: React.FC<MindmapCanvasProps> = ({
  challenge,
  slotPlacements,
  selectedTokenId,
  checkedSlots,
  onAssignSlot,
  onClearSlot,
  disabled = false,
}) => {
  const [hoverSlotId, setHoverSlotId] = useState<string | null>(null);

  const tokenMap = new Map<string, MindmapTokenSpec>();
  challenge.tokens.forEach((t) => tokenMap.set(t.id, t));

  return (
    <div className="rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-5 space-y-2 sm:space-y-4 shadow-sm">
      {/* Central Concept Node */}
      <div className="flex flex-col items-center">
        <div className="px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-xl sm:rounded-2xl border-2 border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--text-main)] flex items-center gap-2 shadow-sm">
          <span className="text-lg sm:text-2xl" aria-hidden="true">
            {challenge.centralNode.icon}
          </span>
          <span className="text-sm sm:text-lg font-black">{challenge.centralNode.label}</span>
        </div>

        {/* Visual SVG Connector Trunk */}
        <svg
          viewBox="0 0 400 32"
          className="w-full max-w-md h-4 sm:h-7 text-[var(--border-card)]"
          aria-hidden="true"
        >
          <line x1="200" y1="0" x2="200" y2="16" stroke="currentColor" strokeWidth="2.5" />
          <path
            d="M 55 32 C 55 16, 200 16, 200 16 C 200 16, 345 16, 345 32"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          {challenge.branches.length >= 3 && (
            <line x1="200" y1="16" x2="200" y2="32" stroke="currentColor" strokeWidth="2.5" />
          )}
        </svg>
      </div>

      {/* Branches Grid */}
      <div
        className={`grid gap-2 sm:gap-4 ${
          challenge.branches.length === 2
            ? 'grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {challenge.branches.map((branch) => {
          const children = branch.children || [];
          return (
            <div
              key={branch.id}
              className="rounded-xl sm:rounded-2xl border-2 p-2 sm:p-3.5 space-y-1.5 sm:space-y-2.5 flex flex-col justify-between bg-[var(--bg-canvas)]"
              style={{ borderColor: branch.color }}
            >
              <div className="space-y-1">
                {branch.connectorLabel && (
                  <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-wide text-[var(--text-muted)] leading-tight">
                    ↳ {branch.connectorLabel}
                  </div>
                )}
                <div
                  className="px-2.5 py-1 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black text-white shadow-sm"
                  style={{ backgroundColor: branch.color }}
                >
                  {branch.nodeLabel}
                </div>
              </div>

              {/* Subnodes / Fillable Slots */}
              <div className="space-y-1.5 sm:space-y-2 pl-1.5 sm:pl-2 border-l-2 border-dashed border-[var(--border-card)]">
                {children.map((sub) => {
                  const placedTokenId = slotPlacements[sub.id];
                  const placedToken = placedTokenId ? tokenMap.get(placedTokenId) : undefined;
                  const status = checkedSlots[sub.id];
                  const isHover = hoverSlotId === sub.id;

                  return (
                    <div key={sub.id} className="space-y-0.5 sm:space-y-1">
                      {sub.connectorLabel && (
                        <span className="block text-[10px] sm:text-[11px] font-bold text-[var(--text-muted)] leading-tight">
                          ↳ {sub.connectorLabel}
                        </span>
                      )}

                      {sub.isSlot ? (
                        <button
                          type="button"
                          disabled={disabled}
                          onDragOver={(e) => {
                            if (disabled) return;
                            e.preventDefault();
                            setHoverSlotId(sub.id);
                          }}
                          onDragLeave={() => setHoverSlotId(null)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setHoverSlotId(null);
                            if (!disabled) onAssignSlot(sub.id);
                          }}
                          onClick={() => {
                            if (disabled) return;
                            if (selectedTokenId) {
                              onAssignSlot(sub.id);
                            } else if (placedToken) {
                              onClearSlot(sub.id);
                            }
                          }}
                          className={`w-full min-h-[40px] sm:min-h-[54px] p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl border-2 text-left flex items-center justify-between gap-1.5 transition-all ${
                            status === 'correct'
                              ? 'border-emerald-500 bg-emerald-500/15 text-[var(--text-main)]'
                              : status === 'wrong'
                              ? 'border-rose-500 bg-rose-500/15 text-[var(--text-main)]'
                              : isHover || (selectedTokenId && !placedToken)
                              ? 'border-[var(--primary)] bg-[var(--primary)]/10 ring-2 ring-[var(--primary)]/25 cursor-pointer'
                              : placedToken
                              ? 'border-[var(--secondary)] bg-[var(--bg-card)] text-[var(--text-main)] cursor-pointer'
                              : 'border-dashed border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] cursor-pointer'
                          }`}
                        >
                          {placedToken ? (
                            placedToken.visual ? (
                              <div className="flex items-center justify-center flex-1">
                                <LogicTokenVisual visual={placedToken.visual} sizePx={26} />
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="text-[11px] sm:text-sm font-extrabold truncate">
                                  {placedToken.label}
                                </span>
                              </div>
                            )
                          ) : (
                            <span className="text-[11px] sm:text-xs font-bold leading-tight">
                              {selectedTokenId
                                ? `Colocar en «${sub.nodeLabel}»`
                                : `${sub.nodeLabel}`}
                            </span>
                          )}

                          {status === 'correct' && (
                            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                          )}
                          {status === 'wrong' && (
                            <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-500 shrink-0" />
                          )}
                        </button>
                      ) : (
                        <div className="px-2 py-1 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-[11px] sm:text-xs font-bold text-[var(--text-main)]">
                          {sub.nodeLabel}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
