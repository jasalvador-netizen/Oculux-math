import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type {
  CustomManipulativoTool,
  CustomManipulativosPayload,
} from '../../data/math/types';
import {
  CUSTOM_ACTIVITY_BADGE_LABEL,
  useCustomActivities,
} from '../../utils/curriculumOverlayHelper';

interface CustomWorkbenchPromptBarProps {
  tool: CustomManipulativoTool;
  guidedPrompt?: string;
  guidedTarget?: number | string;
  guidedUnit?: string;
  guidedHint?: string;
}

export const CustomWorkbenchPromptBar: React.FC<CustomWorkbenchPromptBarProps> = ({
  tool,
  guidedPrompt,
  guidedTarget,
  guidedUnit,
  guidedHint,
}) => {
  const { customActivities } = useCustomActivities('manipulativos', undefined, true);
  const matching = useMemo(
    () =>
      customActivities.filter((a) => {
        const p = (a.payload || {}) as CustomManipulativosPayload;
        return p.tool === tool;
      }),
    [customActivities, tool]
  );

  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [expanded, setExpanded] = useState<boolean>(false);

  const hasExplicit = Boolean(guidedPrompt);
  if (!hasExplicit && matching.length === 0) return null;

  const activeRemote = matching[selectedIdx % Math.max(1, matching.length)];
  const remotePayload = (activeRemote?.payload || {}) as CustomManipulativosPayload;

  const promptText = hasExplicit ? guidedPrompt! : remotePayload.prompt || activeRemote.title;
  const targetText = hasExplicit
    ? guidedTarget !== undefined && String(guidedTarget).trim()
      ? `${guidedTarget}${guidedUnit ? ` ${guidedUnit}` : ''}`
      : ''
    : remotePayload.targetValue !== undefined && String(remotePayload.targetValue).trim()
    ? `${remotePayload.targetValue}${remotePayload.unit ? ` ${remotePayload.unit}` : ''}`
    : '';
  const hintText = hasExplicit ? guidedHint : remotePayload.hint;

  return (
    <div
      className="rounded-xl p-2.5 sm:p-3 space-y-1.5"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--primary) 10%, rgba(15, 23, 42, 0.72))',
        border: '1px solid color-mix(in srgb, var(--primary) 34%, transparent)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold tracking-tight whitespace-nowrap"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--primary) 22%, transparent)',
              color: '#FFFFFF',
            }}
          >
            <Sparkles className="w-3 h-3" />
            {CUSTOM_ACTIVITY_BADGE_LABEL}
          </span>
          {!hasExplicit && activeRemote && (
            <span className="text-[11px] font-extrabold text-slate-100 truncate">
              {activeRemote.title} ({activeRemote.grade}.º)
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {!hasExplicit && matching.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedIdx((prev) => (prev + 1) % matching.length)}
              className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-800/90 text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Reto {(selectedIdx % matching.length) + 1}/{matching.length}
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1 rounded-md bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            aria-label={expanded ? 'Ocultar consigna' : 'Ver consigna'}
          >
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-100 leading-snug">{promptText}</p>

      {(expanded || hasExplicit) && (targetText || hintText) && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
          {targetText && (
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 font-mono font-bold">
              Objetivo: {targetText}
            </span>
          )}
          {hintText && <span className="text-slate-300 italic">{hintText}</span>}
        </div>
      )}
    </div>
  );
};
