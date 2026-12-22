import React from 'react';
import { Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import type { MissionSessionState } from '../../engine/MissionEngine';
import type { AttachedWorkModel } from '../../data/math/workModels';
import { useTranslation } from '../../i18n';
import { gameAudio } from '../../utils/gameAudioAndEffects';
import { ChallengeArenaShell } from './ChallengeArenaShell';
import { WorkModelStudentCard } from './WorkModelComponents';

export interface ExerciseLayoutProps {
  curso?: string;
  backLabel: string;
  onBack: () => void;
  session?: MissionSessionState<unknown> | null;
  modeLabel?: string;
  extraHudLeft?: React.ReactNode;
  extraHudRight?: React.ReactNode;
  isDarkStage?: boolean;

  /** Etiqueta de competencia o paso actual */
  competencyLabel?: string;
  /** Indicador de reto actual (ej. "Reto 1 de 5") */
  challengeCounterLabel?: string;
  /** Selector opcional de escalones/pasos para modo Profe */
  teacherStepControls?: React.ReactNode;
  /** Acción opcional de reinicio de sesión */
  onResetSession?: () => void;
  resetLabel?: string;

  /** Enunciado compacto del reto */
  prompt: string;
  /** Aviso compacto de cambio de fase CPA / andamiaje */
  noticeBanner?: React.ReactNode;
  /** Banner de validación / feedback */
  validationBanner?: React.ReactNode;

  /** Zona central: operación o cuadrícula interactiva */
  operationSlot: React.ReactNode;
  /** Teclado móvil (2x6 fijo abajo) */
  mobileKeypadSlot: React.ReactNode;
  /** Teclado escritorio/tablet horizontal (3 cols + Comprobar) */
  desktopKeypadSlot: React.ReactNode;

  /** Ayuda visual (Bloques Base 10, Modelo de Área, Tiras de Fracciones, etc.) */
  hasVisualHelp?: boolean;
  /** En tablet/escritorio: si la ayuda visual está desplegada en el panel izquierdo */
  showDesktopVisual?: boolean;
  /** En móvil: si el modal superpuesto de ayuda visual está abierto */
  isMobileVisualOpen?: boolean;
  /** Toggle unificado al pulsar "Ver ayuda visual" / "Ocultar ayuda" */
  onToggleVisualHelp?: () => void;
  /** Cierre explícito del modal móvil */
  onCloseMobileVisual?: () => void;
  /** Contenido de la ayuda visual */
  visualPanel?: React.ReactNode;
  /** Estado booleano para resaltar el botón de ayuda visual */
  isVisualButtonActive?: boolean;
  /** Modelo o esquema de trabajo asignado por el docente */
  workModel?: AttachedWorkModel | null;
}

export const ExerciseLayout: React.FC<ExerciseLayoutProps> = ({
  curso,
  backLabel,
  onBack,
  session,
  modeLabel,
  extraHudLeft,
  extraHudRight,
  isDarkStage = false,
  competencyLabel,
  challengeCounterLabel,
  teacherStepControls,
  onResetSession,
  resetLabel,
  prompt,
  noticeBanner,
  validationBanner,
  operationSlot,
  mobileKeypadSlot,
  desktopKeypadSlot,
  hasVisualHelp = false,
  showDesktopVisual = false,
  isMobileVisualOpen = false,
  onToggleVisualHelp,
  onCloseMobileVisual,
  visualPanel,
  isVisualButtonActive = false,
  workModel,
}) => {
  const { pick } = useTranslation();

  const viewHelpLabel = pick({
    es: 'Ver ayuda visual',
    eu: 'Ikusi laguntza bisuala',
    ca: 'Veure ajuda visual',
    gl: 'Ver axuda visual',
  });
  const hideHelpLabel = pick({
    es: 'Ocultar ayuda',
    eu: 'Ezkutatu laguntza',
    ca: 'Amaga ajuda',
    gl: 'Ocultar axuda',
  });
  const closeHelpLabel = pick({
    es: 'Volver al ejercicio',
    eu: 'Itzuli ariketara',
    ca: 'Torna a l’exercici',
    gl: 'Volver ao exercicio',
  });

  const visualHudBtn =
    hasVisualHelp && onToggleVisualHelp ? (
      <button
        type="button"
        onClick={() => {
          gameAudio.playPop();
          onToggleVisualHelp();
        }}
        aria-pressed={isVisualButtonActive}
        title={isVisualButtonActive ? hideHelpLabel : viewHelpLabel}
        className={`min-h-[32px] h-8 px-2 sm:px-2.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
          isVisualButtonActive
            ? 'bg-amber-400/20 border-amber-500/60 text-amber-800 dark:text-amber-300'
            : isDarkStage
            ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
            : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
        }`}
      >
        {isVisualButtonActive ? (
          <EyeOff className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Eye className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className="hidden sm:inline">
          {isVisualButtonActive ? hideHelpLabel : viewHelpLabel}
        </span>
        <span className="sm:hidden">
          {isVisualButtonActive
            ? pick({ es: 'Ocultar', eu: 'Ezkutatu', ca: 'Amaga', gl: 'Ocultar' })
            : pick({ es: 'Ayuda', eu: 'Laguntza', ca: 'Ajuda', gl: 'Axuda' })}
        </span>
      </button>
    ) : null;

  const composedHudRight = (
    <div className="flex items-center gap-1 sm:gap-1.5">
      {extraHudRight}
      {visualHudBtn}
    </div>
  );

  return (
    <ChallengeArenaShell
      curso={curso}
      backLabel={backLabel}
      onBack={onBack}
      session={session}
      modeLabel={modeLabel}
      extraHudLeft={extraHudLeft}
      extraHudRight={composedHudRight}
      workModel={workModel}
      flushMain
    >
      {/* =================================================================== */}
      {/* MÓVIL (< md): 3 BLOQUES EN 100dvh SIN SCROLL Y TECLADO FIJO ABAJO   */}
      {/* =================================================================== */}
      <div className="flex md:hidden flex-1 min-h-0 flex-col overflow-hidden">
        {/* 1. Enunciado compacto */}
        <div className="shrink-0 px-3 pt-1 space-y-0.5 text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold" style={{ color: 'var(--stage-muted)' }}>
            {competencyLabel && (
              <span className="font-black uppercase tracking-wider text-amber-600 dark:text-amber-300 truncate max-w-[65%]">
                {competencyLabel}
              </span>
            )}
            {challengeCounterLabel && <span className="shrink-0">{challengeCounterLabel}</span>}
          </div>
          <h2
            title={prompt}
            className="text-sm font-semibold leading-tight line-clamp-2 text-center"
          >
            {prompt}
          </h2>
          {noticeBanner && <div className="pt-0.5">{noticeBanner}</div>}
        </div>

        {/* 2. Zona central flexible */}
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center overflow-hidden p-2 gap-1.5">
          <div className="w-full max-w-full flex items-center justify-center overflow-hidden">
            {operationSlot}
          </div>
          {validationBanner && <div className="w-full max-w-sm shrink-0">{validationBanner}</div>}
        </div>

        {/* 3. Teclado numérico inferior fijo */}
        <div
          className="shrink-0 px-2 pb-safe pt-1.5 border-t"
          style={{
            borderColor: 'var(--stage-border-subtle)',
            backgroundColor: 'var(--stage-card-bg)',
          }}
        >
          {mobileKeypadSlot}
        </div>

        {/* Modal superpuesto de Ayuda Visual en móvil */}
        {isMobileVisualOpen && visualPanel && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={viewHelpLabel}
            className="fixed inset-0 z-50 md:hidden bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3"
          >
            <div className="oculux-stage-card w-full max-w-md max-h-[88dvh] flex flex-col overflow-hidden p-3.5 gap-2.5">
              <div className="flex items-center justify-between gap-2 shrink-0">
                <span className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-300 truncate">
                  {viewHelpLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    onCloseMobileVisual?.();
                  }}
                  aria-label={closeHelpLabel}
                  className={`min-h-[32px] w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer ${
                    isDarkStage
                      ? 'bg-slate-800 border-slate-600 text-slate-200'
                      : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs font-bold leading-snug shrink-0" style={{ color: 'var(--stage-muted)' }}>
                {prompt}
              </p>

              <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2">
                {visualPanel}
              </div>

              {validationBanner && <div className="shrink-0">{validationBanner}</div>}

              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  onCloseMobileVisual?.();
                }}
                className="shrink-0 w-full min-h-[42px] h-10 rounded-xl border border-b-2 bg-amber-400 hover:bg-amber-300 border-amber-600 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
              >
                {closeHelpLabel}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* TABLET HORIZONTAL Y ESCRITORIO (md+): DOS COLUMNAS SIN SCROLL GLOBAL*/}
      {/* =================================================================== */}
      {!showDesktopVisual || !visualPanel ? (
        <div className="hidden md:grid grid-cols-[1fr_320px] gap-6 max-w-5xl w-full mx-auto h-full items-center p-4 lg:p-5 min-h-0 overflow-hidden">
          {/* Izquierda: Enunciado compacto + operación centrada */}
          <section className="oculux-stage-card p-4 lg:p-5 flex flex-col justify-between gap-3 min-h-0 max-h-full overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0 text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
                {competencyLabel && (
                  <span className="font-black uppercase tracking-wider text-amber-600 dark:text-amber-300 truncate">
                    {competencyLabel}
                  </span>
                )}
                {challengeCounterLabel && <span className="shrink-0">{challengeCounterLabel}</span>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {teacherStepControls}
                {onResetSession && (
                  <button
                    type="button"
                    onClick={onResetSession}
                    className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline cursor-pointer"
                    style={{ color: 'var(--stage-muted)' }}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{resetLabel || 'Reiniciar'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5 text-center shrink-0">
              <h2 className="text-base lg:text-lg font-extrabold leading-snug">{prompt}</h2>
              {noticeBanner}
            </div>

            {workModel && (
              <div className="shrink-0">
                <WorkModelStudentCard workModel={workModel} dark={isDarkStage} compact />
              </div>
            )}

            <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden py-1">
              {operationSlot}
            </div>

            {validationBanner && <div className="shrink-0">{validationBanner}</div>}
          </section>

          {/* Derecha: Teclado numérico completo + Comprobar debajo */}
          <aside className="oculux-stage-card p-4 flex flex-col justify-center gap-2 shrink-0">
            {desktopKeypadSlot}
          </aside>
        </div>
      ) : (
        <div className="hidden md:grid grid-cols-[1fr_1fr] gap-5 max-w-6xl w-full mx-auto h-full items-stretch p-4 lg:p-5 min-h-0 overflow-hidden">
          {/* Panel izquierdo: Ayuda visual (scroll interno únicamente si es alto) */}
          <section className="oculux-stage-card p-3 sm:p-4 flex flex-col gap-2 min-h-0 overflow-hidden">
            <div className="space-y-1.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {competencyLabel && (
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-300 truncate">
                    {competencyLabel}
                  </span>
                )}
                {teacherStepControls}
              </div>

              <h2 className="text-base lg:text-lg font-black leading-snug">{prompt}</h2>
              {noticeBanner}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 flex flex-col justify-start gap-2">
              {workModel && (
                <WorkModelStudentCard workModel={workModel} dark={isDarkStage} compact />
              )}
              {visualPanel}
            </div>
          </section>

          {/* Panel derecho: Operación arriba/centro + teclado compacto abajo */}
          <section className="oculux-stage-card p-3 sm:p-4 flex flex-col min-h-0 justify-between gap-2 overflow-hidden">
            <div
              className="flex items-center justify-between gap-2 text-[11px] font-bold shrink-0"
              style={{ color: 'var(--stage-muted)' }}
            >
              <span>{challengeCounterLabel}</span>
              {onResetSession && (
                <button
                  type="button"
                  onClick={onResetSession}
                  className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{resetLabel || 'Reiniciar'}</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0 flex flex-col items-center justify-center overflow-hidden">
              {operationSlot}
            </div>

            {validationBanner && <div className="shrink-0">{validationBanner}</div>}

            <div
              className="shrink-0 pt-2 border-t"
              style={{ borderColor: 'var(--stage-border-subtle)' }}
            >
              {desktopKeypadSlot}
            </div>
          </section>
        </div>
      )}
    </ChallengeArenaShell>
  );
};
