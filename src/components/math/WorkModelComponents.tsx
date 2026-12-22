import React, { useMemo, useEffect } from 'react';
import { Lightbulb, Sparkles, MessageSquareHeart, CheckCircle2, X, Layers } from 'lucide-react';
import {
  WORK_MODEL_MODULE_LABELS,
  WORK_MODEL_NONE_ID,
  buildAttachedWorkModel,
  findWorkModelById,
  getWorkModelsForModule,
  resolveWorkModelModuleKey,
  type AttachedWorkModel,
  type WorkModelCatalogItem,
} from '../../data/math/workModels';

export interface WorkModelPickerFieldProps {
  rawModule?: string | null;
  subModuleOrHint?: string | null;
  selectedModelId: string;
  teacherNote: string;
  onChangeModelId: (modelId: string) => void;
  onChangeTeacherNote: (note: string) => void;
  compact?: boolean;
  accentColor?: 'indigo' | 'amber' | 'sky' | 'violet';
}

export const WorkModelPickerField: React.FC<WorkModelPickerFieldProps> = ({
  rawModule,
  subModuleOrHint,
  selectedModelId,
  teacherNote,
  onChangeModelId,
  onChangeTeacherNote,
  compact = false,
  accentColor = 'indigo',
}) => {
  const moduleKey = useMemo(
    () => resolveWorkModelModuleKey(rawModule, subModuleOrHint),
    [rawModule, subModuleOrHint]
  );

  const models = useMemo(
    () => getWorkModelsForModule(rawModule, subModuleOrHint),
    [rawModule, subModuleOrHint]
  );

  // Group models by category so teacher finds them quickly
  const grouped = useMemo(() => {
    const map = new Map<string, WorkModelCatalogItem[]>();
    for (const m of models) {
      const list = map.get(m.category) || [];
      list.push(m);
      map.set(m.category, list);
    }
    return Array.from(map.entries());
  }, [models]);

  const effectiveSelectedId = useMemo(() => {
    if (!selectedModelId || selectedModelId === WORK_MODEL_NONE_ID) return WORK_MODEL_NONE_ID;
    const belongs = models.some((m) => m.id === selectedModelId);
    return belongs ? selectedModelId : WORK_MODEL_NONE_ID;
  }, [models, selectedModelId]);

  const activeCatalogItem = useMemo(
    () => findWorkModelById(effectiveSelectedId),
    [effectiveSelectedId]
  );

  const previewAttached = useMemo(
    () =>
      buildAttachedWorkModel({
        modelId: effectiveSelectedId,
        moduleId: rawModule,
        subModuleOrHint,
        teacherNote,
      }),
    [effectiveSelectedId, rawModule, subModuleOrHint, teacherNote]
  );

  const borderTheme =
    accentColor === 'amber'
      ? 'border-amber-200 bg-amber-50/50'
      : accentColor === 'sky'
        ? 'border-sky-200 bg-sky-50/50'
        : accentColor === 'violet'
          ? 'border-violet-200 bg-violet-50/50'
          : 'border-indigo-200 bg-indigo-50/50';

  const badgeTheme =
    accentColor === 'amber'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : accentColor === 'sky'
        ? 'bg-sky-100 text-sky-800 border-sky-200'
        : accentColor === 'violet'
          ? 'bg-violet-100 text-violet-800 border-violet-200'
          : 'bg-indigo-100 text-indigo-800 border-indigo-200';

  return (
    <div className={`rounded-2xl border ${borderTheme} ${compact ? 'p-3' : 'p-4'} space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-indigo-600" />
          Modelo o esquema de trabajo
        </label>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeTheme}`}>
          {WORK_MODEL_MODULE_LABELS[moduleKey]}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 mb-1">
            Esquema sugerido para el alumno
          </label>
          <select
            value={effectiveSelectedId}
            onChange={(e) => onChangeModelId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-400 outline-none"
          >
            <option value={WORK_MODEL_NONE_ID}>Sin esquema (libre)</option>
            {grouped.map(([category, items]) => (
              <optgroup key={category} label={category}>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 mb-1">
            Nota personalizada del profe (opcional)
          </label>
          <input
            type="text"
            value={teacherNote}
            maxLength={140}
            onChange={(e) => onChangeTeacherNote(e.target.value)}
            placeholder="Ej. Hacedlo en pareja comprobando con bloques"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:ring-2 focus:ring-indigo-400 outline-none"
          />
        </div>
      </div>

      {previewAttached && (
        <div className="rounded-xl bg-white border border-slate-200 p-2.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              Vista previa: {previewAttached.label}
            </span>
            {activeCatalogItem?.visualHint && (
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                {activeCatalogItem.visualHint}
              </span>
            )}
          </div>
          {previewAttached.steps.length > 0 && (
            <ol className="space-y-1 text-[11px] text-slate-600 font-medium pl-1">
              {previewAttached.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-indigo-100 text-indigo-700 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
          {previewAttached.teacherNote && (
            <div className="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-bold text-amber-900 flex items-start gap-1.5">
              <MessageSquareHeart className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>Consejo de tu profe: {previewAttached.teacherNote}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface WorkModelStudentCardProps {
  workModel?: AttachedWorkModel | null;
  dark?: boolean;
  compact?: boolean;
  className?: string;
}

export const WorkModelStudentCard: React.FC<WorkModelStudentCardProps> = ({
  workModel,
  dark = false,
  compact = false,
  className = '',
}) => {
  if (!workModel) return null;
  const hasSteps = Array.isArray(workModel.steps) && workModel.steps.length > 0;
  const hasNote = Boolean(workModel.teacherNote && workModel.teacherNote.trim().length > 0);
  if (!hasSteps && !hasNote) return null;

  const containerCls = dark
    ? 'bg-slate-900/90 border-amber-400/35 text-slate-100 shadow-lg'
    : 'bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/70 border-amber-200 text-slate-800 shadow-sm';

  const stepBadgeCls = dark
    ? 'bg-amber-400/20 text-amber-200 border border-amber-400/30'
    : 'bg-indigo-100 text-indigo-700';

  const noteCls = dark
    ? 'bg-amber-500/15 border-amber-400/40 text-amber-100'
    : 'bg-amber-100/80 border-amber-300 text-amber-950';

  return (
    <div
      className={`rounded-2xl border ${containerCls} ${compact ? 'p-2.5' : 'p-3.5'} text-left ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider ${
            dark ? 'text-amber-300' : 'text-indigo-700'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          Esquema de trabajo
        </span>
        {workModel.category && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              dark ? 'bg-white/10 text-slate-200' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {workModel.category}
          </span>
        )}
      </div>

      {workModel.id !== WORK_MODEL_NONE_ID && (
        <p
          className={`${compact ? 'text-xs' : 'text-sm'} font-black leading-snug mb-2 ${
            dark ? 'text-white' : 'text-slate-900'
          }`}
        >
          {workModel.label}
        </p>
      )}

      {hasSteps && (
        <ol className={`space-y-1.5 ${compact ? 'text-[11px]' : 'text-xs'} leading-snug`}>
          {workModel.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span
                className={`w-4 h-4 rounded-full font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 ${stepBadgeCls}`}
              >
                {idx + 1}
              </span>
              <span className={dark ? 'text-slate-200 font-medium' : 'text-slate-700 font-medium'}>
                {step}
              </span>
            </li>
          ))}
        </ol>
      )}

      {hasNote && (
        <div
          className={`mt-2.5 rounded-xl border px-2.5 py-2 ${compact ? 'text-[11px]' : 'text-xs'} font-bold flex items-start gap-2 ${noteCls}`}
        >
          <MessageSquareHeart className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <span className="uppercase text-[9px] font-black tracking-wider block opacity-80">
              Consejo de tu profe
            </span>
            <span>{workModel.teacherNote}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export interface WorkModelMobileModalProps {
  open: boolean;
  onClose: () => void;
  workModel?: AttachedWorkModel | null;
}

export const WorkModelMobileModal: React.FC<WorkModelMobileModalProps> = ({
  open,
  onClose,
  workModel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !workModel) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Modelo de trabajo del ejercicio"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-4 max-h-[82dvh] flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Lightbulb className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-black text-slate-900">Modelo de trabajo</h3>
              <p className="text-[11px] font-semibold text-slate-500">
                Guía paso a paso de tu profe
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modelo"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto pr-1">
          <WorkModelStudentCard workModel={workModel} />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          ¡Entendido, volvamos al reto!
        </button>
      </div>
    </div>
  );
};
