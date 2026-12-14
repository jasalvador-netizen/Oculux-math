import React from 'react';
import {
  Home,
  ChevronDown,
  Bell,
  Volume2,
  VolumeX,
  Gamepad2,
  GraduationCap,
  Printer,
  Users,
  Sliders,
  X,
} from 'lucide-react';
import { MiniNavIcons } from './MiniNavIcons';
import { MainTabType } from './Header';
import { ModuloAlumnoId, Usuario } from '../types/assessment';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { ConsoleHeaderProvider, useConsoleHeader } from '../context/ConsoleHeaderContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { formatCursoLabel, formatTrimestreLabel, useTranslation } from '../i18n';

interface DedicatedConsoleLayoutProps {
  currentTab: MainTabType;
  title: string;
  subtitle?: string;
  emoji: string;
  theme?: 'arcade' | 'pedagogico' | 'diario' | 'default';
  onVolverAlMenuPrincipal: () => void;
  onTabChange: (tab: MainTabType) => void;
  currentUser: Usuario | null;
  cursoActual?: string;
  onCursoChange?: (curso: string) => void;
  trimestreActual?: number;
  onTrimestreChange?: (trimestre: number) => void;
  alertasCount?: number;
  onAbrirAlertasModal?: () => void;
  extraHeaderActions?: React.ReactNode;
  allowedStudentModules?: ModuloAlumnoId[];
  children: React.ReactNode;
}

const DedicatedConsoleLayoutInner: React.FC<DedicatedConsoleLayoutProps> = ({
  currentTab,
  title,
  emoji,
  theme = 'default',
  onVolverAlMenuPrincipal,
  onTabChange,
  currentUser,
  cursoActual,
  onCursoChange,
  trimestreActual,
  onTrimestreChange,
  alertasCount = 0,
  onAbrirAlertasModal,
  extraHeaderActions,
  allowedStudentModules,
  children,
}) => {
  const { locale, t } = useTranslation();
  const isAlumno = currentUser?.rol === 'alumno';
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(() => gameAudio.isEnabled());
  const consoleCtx = useConsoleHeader();

  React.useEffect(() => {
    return gameAudio.subscribe(setSoundEnabled);
  }, []);

  // Configuración de paleta visual según temática
  const getThemeStyles = () => {
    switch (theme) {
      case 'arcade':
        return {
          wrapperBg: 'bg-slate-950 text-white',
          headerBg: 'bg-slate-950/95 border-indigo-500/40 text-white',
          badgeBg: 'from-indigo-600 via-purple-600 to-pink-600 text-white',
          badgeText: 'text-indigo-300',
          miniNavVariant: 'dark' as const,
        };
      case 'pedagogico':
        return {
          wrapperBg: 'bg-slate-900 text-slate-100',
          headerBg: 'bg-slate-900/95 border-emerald-500/40 text-white',
          badgeBg: 'from-emerald-600 via-teal-600 to-cyan-600 text-white',
          badgeText: 'text-emerald-300',
          miniNavVariant: 'dark' as const,
        };
      case 'diario':
        return {
          wrapperBg: 'bg-slate-950 text-white',
          headerBg: 'bg-slate-950/95 border-amber-500/40 text-white',
          badgeBg: 'from-amber-500 via-orange-500 to-yellow-600 text-slate-950',
          badgeText: 'text-amber-300',
          miniNavVariant: 'dark' as const,
        };
      default:
        return {
          wrapperBg: 'bg-slate-950 text-white',
          headerBg: 'bg-slate-950/95 border-indigo-500/40 text-white',
          badgeBg: 'from-blue-600 via-indigo-600 to-purple-600 text-white',
          badgeText: 'text-cyan-300',
          miniNavVariant: 'dark' as const,
        };
    }
  };

  const currentTheme = getThemeStyles();
  const workModeMeta = consoleCtx?.workModeMeta;
  const workModeVisible = Boolean(consoleCtx?.workModeVisible);
  const teacherViewMeta = consoleCtx?.teacherViewMeta;
  const printMeta = consoleCtx?.printMeta;
  const customActionMeta = consoleCtx?.customActionMeta;
  const speedControlMeta = consoleCtx?.speedControlMeta;
  const isFullscreenGame = Boolean(consoleCtx?.fullscreenGame);

  return (
    <div
      className={`fixed inset-0 z-50 ${currentTheme.wrapperBg} overflow-hidden flex flex-col animate-in fade-in duration-200`}
    >
      {/* BARRA SUPERIOR DE CONSOLA DEDICADA (se oculta en juego a pantalla completa) */}
      {!isFullscreenGame && (
      <header
        className={`sticky top-0 z-50 backdrop-blur-md border-b-2 ${currentTheme.headerBg} px-2.5 py-1.5 sm:px-4 sm:py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-1.5 sm:gap-2 shadow-2xl shrink-0`}
      >
        {/* Lado izquierdo: Botón Menú Principal + Título de la Consola */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 order-1">
          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              onVolverAlMenuPrincipal();
            }}
            title={t('console.menuPrincipal')}
            aria-label={t('console.menuPrincipal')}
            className="min-h-[38px] min-w-[38px] p-2 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black rounded-xl flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105 active:scale-95 border-2 border-amber-500 shrink-0"
          >
            <Home className="w-4 h-4 stroke-[2.75]" />
          </button>

          <div className="h-6 w-px bg-white/20 hidden md:block" />

          {/* Badge del módulo dedicado */}
          <div className="flex items-center gap-2">
            <span
              className={`w-8 h-8 rounded-xl bg-gradient-to-br ${currentTheme.badgeBg} flex items-center justify-center text-base shadow-sm shrink-0`}
            >
              {emoji}
            </span>
            <div className="hidden sm:block">
              <h2 className="text-xs sm:text-sm font-black font-['Fredoka'] text-white truncate max-w-[160px] lg:max-w-xs">
                {title}
              </h2>
            </div>
          </div>
        </div>

        {/* Centro: Menú de iconos en pequeño para saltar entre módulos */}
        <div className="order-3 w-full md:order-2 md:w-auto md:flex-1 md:min-w-[200px] md:max-w-xl px-0.5 md:px-1">
          <MiniNavIcons
            currentTab={currentTab}
            onTabChange={(tab) => {
              gameAudio.playPop();
              if (tab === 'inicio') {
                onVolverAlMenuPrincipal();
              } else {
                onTabChange(tab);
              }
            }}
            currentUser={currentUser || undefined}
            variant={currentTheme.miniNavVariant}
            showHomeButton={false}
            allowedStudentModules={allowedStudentModules}
          />
        </div>

        {/* Lado derecho: Controles rápidos de Consola + Curso/Trimestre + Usuario + Salir */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 justify-end order-2 md:order-3">
          {/* 1. Botón Modalidad de Aula (Videojuego 1P/2P/3P/4P) */}
          {workModeMeta?.active && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                consoleCtx?.toggleWorkModeVisible();
              }}
              title={
                workModeVisible
                  ? t('console.workModeHide')
                  : t('console.workModeShow')
              }
              aria-pressed={workModeVisible}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                workModeVisible
                  ? 'bg-indigo-600 text-white border-indigo-300 shadow-md ring-2 ring-indigo-400/50'
                  : workModeMeta.isTeam
                  ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white border-emerald-400/60 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              <Gamepad2 className={`w-4 h-4 shrink-0 ${workModeVisible || workModeMeta.isTeam ? 'text-amber-300' : 'text-indigo-400'}`} />
              <span className="font-mono tabular-nums">{workModeMeta.code}</span>
            </button>
          )}

          {/* 2. Botón Alternar Visión Alumno / Profe */}
          {!isAlumno && teacherViewMeta?.active && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                consoleCtx?.triggerTeacherViewToggle();
              }}
              title={
                teacherViewMeta.isTeacherView
                  ? t('console.switchToStudent')
                  : t('console.switchToTeacher')
              }
              aria-pressed={teacherViewMeta.isTeacherView}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                teacherViewMeta.isTeacherView
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 border-sky-300 shadow-md ring-2 ring-sky-300/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              {teacherViewMeta.isTeacherView ? (
                <>
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t('console.profe')}</span>
                </>
              ) : (
                <>
                  <Gamepad2 className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="hidden sm:inline">{t('console.alumno')}</span>
                </>
              )}
            </button>
          )}

          {/* 3. Botón de Acción Personalizada (ej. Copiloto en Oído Maestro) */}
          {customActionMeta?.active && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                customActionMeta.onClick?.();
              }}
              title={customActionMeta.tooltip || customActionMeta.label}
              aria-pressed={customActionMeta.isAlternate}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                customActionMeta.isAlternate
                  ? 'bg-emerald-600/90 hover:bg-emerald-500 text-white border-emerald-400/60 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              <Users className={`w-4 h-4 shrink-0 ${customActionMeta.isAlternate ? 'text-amber-300' : 'text-indigo-400'}`} />
              <span className="hidden sm:inline">{customActionMeta.label}</span>
            </button>
          )}

          {/* 4. Icono de Impresora para Imprimir Fichas */}
          {printMeta?.active && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                consoleCtx?.triggerPrint();
              }}
              title={printMeta.tooltip || t('common.print')}
              aria-label={printMeta.tooltip || t('common.print')}
              className="min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-500 hover:text-slate-950 text-emerald-300 border border-emerald-500/40 flex items-center justify-center cursor-pointer transition-all shrink-0"
            >
              <Printer className="w-4 h-4 shrink-0" />
            </button>
          )}

          {/* 4b. Control de Ritmo de Exposición (Taquitoscopio: Normal -> Rayo -> Tortuga -> Configuración) */}
          {speedControlMeta?.active && (
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => consoleCtx?.triggerSpeedCycle()}
                title={
                  speedControlMeta.mode === 'curso'
                    ? `Ritmo: Velocidad Normal (${speedControlMeta.effectiveMs}ms) — Haz clic para cambiar a Rayo`
                    : speedControlMeta.mode === 'reto'
                    ? `Ritmo: Rayo (${speedControlMeta.effectiveMs}ms) — Haz clic para cambiar a Tortuga`
                    : speedControlMeta.mode === 'apoyo_dua'
                    ? `Ritmo: Tortuga (${speedControlMeta.effectiveMs}ms) — Haz clic para Configuración`
                    : `Ritmo: Configuración (${speedControlMeta.effectiveMs}ms) — Haz clic para volver a Normal`
                }
                aria-label="Cambiar ritmo de exposición"
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border cursor-pointer transition-all shrink-0 whitespace-nowrap ${
                  speedControlMeta.mode === 'curso'
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300 shadow-sm'
                    : speedControlMeta.mode === 'reto'
                    ? 'bg-purple-600 hover:bg-purple-500 text-white border-purple-300 shadow-md'
                    : speedControlMeta.mode === 'apoyo_dua'
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300 shadow-md'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300 shadow-md ring-2 ring-cyan-300/40'
                }`}
              >
                {speedControlMeta.mode === 'personalizado' ? (
                  <Sliders className="w-4 h-4 shrink-0" />
                ) : (
                  <span className="text-sm leading-none">
                    {speedControlMeta.mode === 'curso'
                      ? '🎯'
                      : speedControlMeta.mode === 'reto'
                      ? '⚡'
                      : '🐢'}
                  </span>
                )}
                <span className="font-mono tabular-nums text-[11px]">
                  {speedControlMeta.effectiveMs}ms
                </span>
              </button>

              {speedControlMeta.isConfigOpen && (
                <div className="fixed top-24 right-3 sm:absolute sm:top-full sm:right-0 sm:mt-2 z-[70] w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] bg-slate-900/95 backdrop-blur-md border-2 border-cyan-400/60 rounded-2xl p-3.5 shadow-2xl text-white space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{t('console.rhythmConfig')}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        consoleCtx?.triggerSpeedCloseConfig();
                      }}
                      aria-label={t('common.close')}
                      className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs bg-black/40 px-2.5 py-1.5 rounded-xl border border-white/10">
                    <span className="text-cyan-200 font-bold">{t('console.exposureTime')}:</span>
                    <span className="font-mono font-black text-amber-300">
                      {speedControlMeta.customMs ?? speedControlMeta.baseMs} ms
                    </span>
                  </div>

                  <input
                    type="range"
                    min={150}
                    max={1500}
                    step={50}
                    value={speedControlMeta.customMs ?? speedControlMeta.baseMs}
                    onChange={(e) =>
                      consoleCtx?.triggerSpeedCustomMs(parseInt(e.target.value, 10))
                    }
                    className="w-full accent-cyan-400 cursor-pointer"
                  />

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                    <span>{t('console.veryFast')}</span>
                    <span>{t('console.slow')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Selector de Trimestre (si aplica: botones en desktop, compacto en móvil/tablet) */}
          {trimestreActual && onTrimestreChange && (
            <>
              <div className="flex lg:hidden items-center gap-0.5 bg-slate-900 border border-slate-700 rounded-xl p-0.5">
                {[1, 2, 3].map((tri) => (
                  <button
                    key={tri}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      onTrimestreChange(tri);
                    }}
                    className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all whitespace-nowrap ${
                      trimestreActual === tri
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {formatTrimestreLabel(tri, locale, true)}
                  </button>
                ))}
              </div>
              <div className="hidden lg:flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-xl p-0.5">
                {[1, 2, 3].map((tri) => (
                  <button
                    key={tri}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      onTrimestreChange(tri);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-all whitespace-nowrap ${
                      trimestreActual === tri
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {formatTrimestreLabel(tri, locale, true)}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Selector de Curso (solo para docentes) */}
          {cursoActual && onCursoChange && !isAlumno && (
            <div className="relative inline-block">
              <select
                value={cursoActual}
                onChange={(e) => {
                  gameAudio.playPop();
                  onCursoChange(e.target.value);
                }}
                aria-label={t('common.course')}
                className="bg-slate-900 border border-indigo-500/40 text-amber-300 font-bold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer appearance-none pr-7 shadow-xs"
              >
                {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => (
                  <option key={c} value={c}>{formatCursoLabel(c, locale)}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-amber-300 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

          {/* Selector de Idioma ES | EU | CA | GL */}
          <LanguageSwitcher variant="dark" compact />

          {/* Botón Centro de Alertas DUA (para docentes) */}
          {!isAlumno && alertasCount > 0 && onAbrirAlertasModal && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                onAbrirAlertasModal();
              }}
              title={t('header.alertsTooltip')}
              className="relative p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-black text-[10px] rounded-full flex items-center justify-center animate-pulse">
                {alertasCount}
              </span>
            </button>
          )}

          {/* Badge del Usuario Activo */}
          {currentUser && (
            <div className="hidden xl:flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs">
              <span className="text-sm">
                {isAlumno ? '🎮' : '👩‍🏫'}
              </span>
              <span className="font-bold text-slate-200 truncate max-w-[100px]">
                {currentUser.nombre}
              </span>
            </div>
          )}

          {/* Control Global de Sonido / Silenciar */}
          <button
            type="button"
            onClick={() => gameAudio.toggle()}
            aria-label={soundEnabled ? t('header.soundMute') : t('header.soundEnable')}
            title={soundEnabled ? t('header.soundMute') : t('header.soundEnable')}
            className={`min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 border cursor-pointer transition-all shrink-0 ${
              soundEnabled
                ? 'bg-slate-900 hover:bg-slate-800 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
          </button>

          {/* Acciones extra específicas de la consola */}
          {extraHeaderActions}
        </div>
      </header>
      )}

      {/* CUERPO PRINCIPAL DE LA CONSOLA (SCROLLABLE EN LOBBY, PANTALLA COMPLETA EN JUEGO) */}
      <main
        className={
          isFullscreenGame
            ? 'flex-1 min-h-0 overflow-hidden p-0 w-full flex flex-col'
            : 'flex-1 min-h-0 overflow-y-auto overscroll-contain p-2 sm:p-4 lg:p-6 w-full'
        }
      >
        <div
          className={
            isFullscreenGame
              ? 'w-full h-full flex-1 min-h-0 flex flex-col'
              : 'w-full max-w-[1700px] mx-auto pb-12'
          }
        >
          {children}
        </div>
      </main>
    </div>
  );
};

export const DedicatedConsoleLayout: React.FC<DedicatedConsoleLayoutProps> = (props) => {
  return (
    <ConsoleHeaderProvider>
      <DedicatedConsoleLayoutInner {...props} />
    </ConsoleHeaderProvider>
  );
};
