import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  Compass,
  Flame,
  HelpCircle,
  Lightbulb,
  Moon,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { CpaScaffoldSpec, MissionSessionState } from '../../engine/MissionEngine';
import type { AttachedWorkModel } from '../../data/math/workModels';
import { getAdaptiveLevelMeta } from '../../engine/AdaptiveEngine';
import { useOculuxBridgeOptional, type PrimaryCycle } from '../../context/OculuxContextBridge';
import { gameAudio } from '../../utils/gameAudioAndEffects';
import { useTranslation } from '../../i18n';
import { CpaMiniSvg } from './MasterySessionUI';
import { WorkModelMobileModal } from './WorkModelComponents';

export function resolveCycleNumber(curso?: string, bridgeCycle?: PrimaryCycle): 1 | 2 | 3 {
  if (bridgeCycle === 1 || bridgeCycle === 2 || bridgeCycle === 3) {
    return bridgeCycle;
  }
  const s = String(curso || '');
  if (s.includes('1') || s.includes('2')) return 1;
  if (s.includes('5') || s.includes('6')) return 3;
  return 2;
}

export const STAGE_LIGHT_EVENT = 'oculux-stage-light-change';

export function getStoredStudioLight(): boolean {
  try {
    return localStorage.getItem('oculux_studio_pro_light') === '1';
  } catch {
    return false;
  }
}

export function useStageTheme(curso?: string) {
  const bridge = useOculuxBridgeOptional();
  const activeCycle = resolveCycleNumber(curso, bridge?.activeCycle);
  const [studioLight, setStudioLight] = useState<boolean>(() => getStoredStudioLight());

  useEffect(() => {
    const sync = () => setStudioLight(getStoredStudioLight());
    window.addEventListener(STAGE_LIGHT_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STAGE_LIGHT_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleStudioLight = () => {
    gameAudio.playPop();
    const next = !getStoredStudioLight();
    try {
      localStorage.setItem('oculux_studio_pro_light', next ? '1' : '0');
    } catch {}
    setStudioLight(next);
    window.dispatchEvent(new Event(STAGE_LIGHT_EVENT));
  };

  return {
    activeCycle,
    studioLight,
    isDarkStage: activeCycle === 3 && !studioLight,
    toggleStudioLight,
  };
}

export function useCycle3KeyboardShortcuts(params: {
  enabled: boolean;
  optionCount: number;
  answered: boolean;
  onSelectOption: (idx: number) => void;
  onNext?: () => void;
}) {
  const { enabled, optionCount, answered, onSelectOption, onNext } = params;
  useEffect(() => {
    if (!enabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < optionCount) {
          e.preventDefault();
          onSelectOption(idx);
        }
      } else if (answered && e.key === 'Enter' && onNext) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, optionCount, answered, onSelectOption, onNext]);
}

interface ChallengeArenaShellProps {
  curso?: string;
  backLabel: string;
  onBack: () => void;
  session?: MissionSessionState<unknown> | null;
  modeLabel?: string;
  extraHudLeft?: React.ReactNode;
  extraHudRight?: React.ReactNode;
  hasVisualHint?: boolean;
  isVisualHintOpen?: boolean;
  onToggleVisualHint?: () => void;
  visualHintLabel?: string;
  workModel?: AttachedWorkModel | null;
  flushMain?: boolean;
  children: React.ReactNode;
}

export const ChallengeArenaShell: React.FC<ChallengeArenaShellProps> = ({
  curso,
  backLabel,
  onBack,
  session,
  modeLabel,
  extraHudLeft,
  extraHudRight,
  hasVisualHint = false,
  isVisualHintOpen = false,
  onToggleVisualHint,
  visualHintLabel,
  workModel,
  flushMain = false,
  children,
}) => {
  const { locale, pick } = useTranslation();
  const { activeCycle, studioLight, toggleStudioLight } = useStageTheme(curso);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => gameAudio.isEnabled());
  const [workModelModalOpen, setWorkModelModalOpen] = useState<boolean>(false);

  const hasWorkModel = Boolean(
    workModel &&
      ((Array.isArray(workModel.steps) && workModel.steps.length > 0) ||
        (workModel.teacherNote && workModel.teacherNote.trim().length > 0))
  );

  useEffect(() => {
    setWorkModelModalOpen(false);
  }, [workModel?.id, workModel?.teacherNote]);

  useEffect(() => gameAudio.subscribe(setSoundEnabled), []);

  const level = session?.adaptive.scaffoldingLevel ?? 2;
  const levelMeta = getAdaptiveLevelMeta(locale)[level];
  const resolvedModeLabel = modeLabel || levelMeta.label;
  const slots = session?.baseSlots ?? [];
  const currentOriginIdx =
    session && !session.completed ? session.queue[session.currentIndex]?.originBaseIndex ?? -1 : -1;

  const cycleAccentBtn =
    activeCycle === 1
      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-600'
      : activeCycle === 2
      ? 'bg-blue-600 hover:bg-blue-500 text-white border-blue-800'
      : 'bg-sky-500 hover:bg-sky-400 text-slate-950 border-sky-700';

  return (
    <div
      data-stage-cycle={activeCycle}
      data-stage-light={activeCycle === 3 && studioLight ? 'true' : undefined}
      className="oculux-stage-root h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex flex-col"
    >
      {/* CABECERA HUD COMPACTA EN UNA SOLA FILA */}
      <header className="oculux-stage-hud min-h-[44px] py-1.5 px-3 flex items-center justify-between gap-2 shrink-0 z-20">
        {/* Izquierda: Volver + Modo (Navegante/Explorador...) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              onBack();
            }}
            aria-label={backLabel}
            className={`min-h-[32px] h-8 px-2 sm:px-2.5 rounded-xl border border-b-2 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-transform active:translate-y-0.5 shrink-0 ${
              activeCycle === 3 && !studioLight
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-100'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-800 shadow-xs'
            }`}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">{backLabel}</span>
          </button>

          <span
            className="hidden md:inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap"
            style={{ color: 'var(--stage-muted)' }}
            title={levelMeta.description}
          >
            {level === 1 ? (
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            ) : level === 3 ? (
              <Zap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            ) : (
              <Compass className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            )}
            <span>{resolvedModeLabel}</span>
          </span>

          {extraHudLeft}
        </div>

        {/* Centro: 12 indicadores circulares compactos de progreso (Verde / Ámbar / Rojo) */}
        {slots.length > 0 && (
          <div
            className="flex items-center justify-center gap-1 sm:gap-1.5 min-w-0"
            role="progressbar"
            aria-valuenow={
              slots.filter((s) => s === 'acierto_primera' || s === 'corregido').length
            }
            aria-valuemin={0}
            aria-valuemax={slots.length}
          >
            {slots.map((status, idx) => {
              const isCurrent = idx === currentOriginIdx;
              let dotCls =
                activeCycle === 3 && !studioLight
                  ? 'bg-slate-800 border-slate-600 text-slate-500'
                  : 'bg-slate-200/80 border-slate-300 text-slate-500';
              let symbol = '';

              if (status === 'acierto_primera') {
                dotCls = 'bg-emerald-500 border-emerald-600 text-white';
                symbol = '✓';
              } else if (status === 'corregido') {
                dotCls = 'bg-amber-400 border-amber-500 text-slate-950';
                symbol = '↻';
              } else if (status === 'fallo') {
                dotCls = 'bg-rose-500 border-rose-600 text-white';
                symbol = '✕';
              }

              return (
                <div
                  key={idx}
                  title={`#${idx + 1}`}
                  className={`w-2.5 h-2.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 rounded-full border flex items-center justify-center text-[8px] sm:text-[9px] font-mono font-black transition-transform shrink-0 ${dotCls} ${
                    isCurrent
                      ? 'ring-2 ring-sky-500 ring-offset-1 scale-125'
                      : ''
                  }`}
                >
                  <span className="hidden sm:inline leading-none">{symbol}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Derecha: Racha 🔥 X + controles opcionales + ? Pista visual */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {session && (
            <span
              className="inline-flex items-center gap-0.5 sm:gap-1 font-mono tabular-nums font-black text-xs sm:text-sm whitespace-nowrap"
              title={pick({
                es: 'Racha de aciertos',
                eu: 'Asmatze-bolada',
                ca: 'Ratxa d’encerts',
                gl: 'Racha de acertos',
              })}
            >
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500 fill-orange-400 shrink-0" />
              <span>{session.streak}</span>
            </span>
          )}

          {extraHudRight}

          {hasWorkModel && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setWorkModelModalOpen(true);
              }}
              title="Ver esquema o modelo de trabajo"
              className={`md:hidden min-h-[32px] h-8 px-2 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 whitespace-nowrap ${
                activeCycle === 3 && !studioLight
                  ? 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-400/60 text-amber-200'
                  : 'bg-amber-50 hover:bg-amber-100 border-amber-400 text-amber-900'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Modelo</span>
            </button>
          )}

          {activeCycle === 3 && (
            <button
              type="button"
              onClick={toggleStudioLight}
              title={
                studioLight
                  ? pick({
                      es: 'Cambiar a pizarra oscura',
                      eu: 'Aldatu arbel ilunera',
                      ca: 'Canviar a pissarra fosca',
                      gl: 'Cambiar a lousa escura',
                    })
                  : pick({
                      es: 'Cambiar a modo claro',
                      eu: 'Aldatu modu argira',
                      ca: 'Canviar a mode clar',
                      gl: 'Cambiar a modo claro',
                    })
              }
              aria-label={studioLight ? 'Modo oscuro' : 'Modo claro'}
              className={`min-h-[32px] h-8 w-8 rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                studioLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-sky-300'
              }`}
            >
              {studioLight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => gameAudio.toggle()}
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            className={`flex min-h-[32px] h-8 w-8 rounded-xl border items-center justify-center cursor-pointer transition-colors shrink-0 ${
              activeCycle === 3 && !studioLight
                ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 opacity-50" />
            )}
          </button>

          {hasVisualHint && onToggleVisualHint && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                onToggleVisualHint();
              }}
              aria-pressed={isVisualHintOpen}
              className={`min-h-[32px] h-8 px-2 sm:px-2.5 rounded-xl border border-b-2 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all active:translate-y-0.5 shrink-0 whitespace-nowrap ${
                isVisualHintOpen
                  ? cycleAccentBtn
                  : activeCycle === 3 && !studioLight
                  ? 'bg-slate-800 hover:bg-slate-700 border-sky-400/60 text-sky-300'
                  : 'bg-white hover:bg-amber-50 border-amber-400 text-amber-800'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {visualHintLabel ||
                  pick({
                    es: 'Pista visual',
                    eu: 'Laguntza bisuala',
                    ca: 'Pista visual',
                    gl: 'Pista visual',
                  })}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* CUERPO PRINCIPAL SIN SCROLL VERTICAL */}
      <main
        className={
          flushMain
            ? 'flex-1 min-h-0 overflow-hidden w-full flex flex-col'
            : 'flex-1 min-h-0 overflow-hidden w-full max-w-[1440px] mx-auto p-1.5 sm:p-3 lg:p-3.5 flex flex-col'
        }
      >
        {children}
      </main>

      <WorkModelMobileModal
        open={workModelModalOpen}
        onClose={() => setWorkModelModalOpen(false)}
        workModel={workModel}
      />
    </div>
  );
};

/**
 * Esquema gráfico desplegable dentro de la Zona Izquierda sin desplazar las opciones de la Zona Derecha.
 */
export const InlineVisualHintCard: React.FC<{
  open: boolean;
  scaffold?: CpaScaffoldSpec;
  onClose?: () => void;
}> = ({ open, scaffold, onClose }) => {
  const { t } = useTranslation();
  if (!open || !scaffold) return null;

  return (
    <div className="oculux-challenge-enter rounded-xl border border-amber-400/60 bg-amber-500/10 p-2 sm:p-2.5 space-y-1.5 shrink-0">
      <div
        className="flex items-center justify-between gap-2 text-[11px] font-extrabold"
        style={{ color: 'var(--stage-accent)' }}
      >
        <span className="inline-flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('mastery.visualHintActive')}</span>
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            {t('common.close')}
          </button>
        )}
      </div>
      <CpaMiniSvg scaffold={scaffold} concealAnswer />
    </div>
  );
};
