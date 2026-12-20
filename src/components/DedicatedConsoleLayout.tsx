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
  Sun,
  Moon,
} from 'lucide-react';
import { MiniNavIcons } from './MiniNavIcons';
import { MainTabType } from './Header';
import { ModuloAlumnoId, Usuario } from '../types/assessment';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { ConsoleHeaderProvider, useConsoleHeader } from '../context/ConsoleHeaderContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { formatCursoLabel, formatTrimestreLabel, useTranslation } from '../i18n';
import { useStageTheme } from './math/ChallengeArenaShell';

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
  const { locale, t, pick } = useTranslation();
  const isAlumno = currentUser?.rol === 'alumno';
  const isTranslator = currentUser?.rol === 'translator';
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(() => gameAudio.isEnabled());
  const consoleCtx = useConsoleHeader();
  const { activeCycle, studioLight, isDarkStage, toggleStudioLight } = useStageTheme(
    cursoActual || currentUser?.curso
  );

  React.useEffect(() => {
    return gameAudio.subscribe(setSoundEnabled);
  }, []);

  // Configuración de paleta del icono de módulo según temática
  const getThemeStyles = () => {
    switch (theme) {
      case 'arcade':
        return {
          badgeBg: 'from-indigo-600 via-purple-600 to-pink-600 text-white',
        };
      case 'pedagogico':
        return {
          badgeBg: 'from-emerald-600 via-teal-600 to-cyan-600 text-white',
        };
      case 'diario':
        return {
          badgeBg: 'from-amber-500 via-orange-500 to-yellow-600 text-slate-950',
        };
      default:
        return {
          badgeBg: 'from-blue-600 via-indigo-600 to-purple-600 text-white',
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

  const neutralHeaderBtnCls = isDarkStage
    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
    : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300 shadow-2xs';

  return (
    <div
      data-stage-cycle={activeCycle}
      data-stage-light={activeCycle === 3 && studioLight ? 'true' : undefined}
      className="fixed inset-0 z-50 oculux-stage-root overflow-hidden flex flex-col animate-in fade-in duration-200"
    >
      {/* BARRA SUPERIOR DE CONSOLA DEDICADA (se oculta en juego a pantalla completa) */}
      {!isFullscreenGame && (
      <header className="sticky top-0 z-50 oculux-stage-hud px-2.5 py-1.5 sm:px-4 sm:py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-1.5 sm:gap-2 shadow-sm shrink-0">
        {/* Lado izquierdo: Botón Menú Principal + Título de la Consola */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 order-1">
          {!isTranslator && (
            <>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  onVolverAlMenuPrincipal();
                }}
                title={t('console.menuPrincipal')}
                aria-label={t('console.menuPrincipal')}
                className="min-h-[38px] min-w-[38px] p-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl flex items-center justify-center shadow-sm cursor-pointer transition-transform hover:scale-105 active:translate-y-0.5 border border-amber-600 border-b-4 shrink-0"
              >
                <Home className="w-4 h-4 stroke-[2.75]" />
              </button>

              <div className={`h-6 w-px hidden md:block ${isDarkStage ? 'bg-white/20' : 'bg-slate-300/80'}`} />
            </>
          )}

          {/* Badge del módulo dedicado */}
          <div className="flex items-center gap-2">
            <span
              className={`w-8 h-8 rounded-xl bg-gradient-to-br ${currentTheme.badgeBg} flex items-center justify-center text-base shadow-sm shrink-0`}
            >
              {emoji}
            </span>
            <div className="hidden sm:block">
              <h2
                className={`text-xs sm:text-sm font-black font-['Fredoka'] truncate max-w-[160px] lg:max-w-xs ${
                  isDarkStage ? 'text-white' : 'text-slate-900'
                }`}
              >
                {title}
              </h2>
            </div>
          </div>
        </div>

        {/* Centro: Menú de iconos en pequeño para saltar entre módulos (oculto para traductores) */}
        {!isTranslator && (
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
              variant={isDarkStage ? 'dark' : 'light'}
              showHomeButton={false}
              allowedStudentModules={allowedStudentModules}
            />
          </div>
        )}

        {/* Lado derecho: Controles rápidos de Consola + Curso/Trimestre + Usuario + Salir */}
        <div className="flex-1 md:flex-initial min-w-0 flex items-center gap-1.5 sm:gap-2 justify-start sm:justify-end flex-nowrap overflow-x-auto touch-pan-x no-scrollbar order-2 md:order-3">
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
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-400/50'
                  : workModeMeta.isTeam
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700 shadow-sm'
                  : neutralHeaderBtnCls
              }`}
            >
              <Gamepad2
                className={`w-4 h-4 shrink-0 ${
                  workModeVisible || workModeMeta.isTeam
                    ? 'text-amber-300'
                    : isDarkStage
                    ? 'text-indigo-400'
                    : 'text-indigo-600'
                }`}
              />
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
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 border-sky-600 shadow-md ring-2 ring-sky-300/40'
                  : neutralHeaderBtnCls
              }`}
            >
              {teacherViewMeta.isTeacherView ? (
                <>
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t('console.profe')}</span>
                </>
              ) : (
                <>
                  <Gamepad2
                    className={`w-4 h-4 shrink-0 ${isDarkStage ? 'text-amber-300' : 'text-amber-600'}`}
                  />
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
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700 shadow-sm'
                  : neutralHeaderBtnCls
              }`}
            >
              <Users
                className={`w-4 h-4 shrink-0 ${
                  customActionMeta.isAlternate
                    ? 'text-amber-300'
                    : isDarkStage
                    ? 'text-indigo-400'
                    : 'text-indigo-600'
                }`}
              />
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
              className={`min-h-[38px] min-w-[38px] px-2.5 py-1.5 rounded-xl border flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                isDarkStage
                  ? 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-emerald-300 border-emerald-500/40'
                  : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-300 shadow-2xs'
              }`}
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
                <div className="fixed top-16 right-3 sm:right-4 z-[70] w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] oculux-stage-card p-3.5 shadow-2xl space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5"
                      style={{ color: 'var(--stage-accent)' }}
                    >
                      <Sliders className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('console.rhythmConfig')}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        consoleCtx?.triggerSpeedCloseConfig();
                      }}
                      aria-label={t('common.close')}
                      className="oculux-stage-subcard p-1 rounded-lg cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="oculux-stage-subcard flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl">
                    <span className="font-bold">{t('console.exposureTime')}:</span>
                    <span
                      className="font-mono font-black tabular-nums"
                      style={{ color: 'var(--stage-accent)' }}
                    >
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
                    className="w-full accent-sky-500 cursor-pointer"
                  />

                  <div
                    className="flex items-center justify-between text-[10px] font-bold"
                    style={{ color: 'var(--stage-muted)' }}
                  >
                    <span>{t('console.veryFast')}</span>
                    <span>{t('console.slow')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Selector de Trimestre (si aplica: botones en desktop, compacto en móvil/tablet; oculto para traductores) */}
          {!isTranslator && trimestreActual && onTrimestreChange && (
            <>
              <div
                className={`flex lg:hidden items-center gap-0.5 border rounded-xl p-0.5 shrink-0 ${
                  isDarkStage ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
                }`}
              >
                {[1, 2, 3].map((tri) => (
                  <button
                    key={tri}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      onTrimestreChange(tri);
                    }}
                    className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-black cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                      trimestreActual === tri
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : isDarkStage
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    {formatTrimestreLabel(tri, locale, true)}
                  </button>
                ))}
              </div>
              <div
                className={`hidden lg:flex items-center gap-1 border rounded-xl p-0.5 shrink-0 ${
                  isDarkStage ? 'bg-slate-900 border-slate-700' : 'bg-slate-100 border-slate-200'
                }`}
              >
                {[1, 2, 3].map((tri) => (
                  <button
                    key={tri}
                    type="button"
                    onClick={() => {
                      gameAudio.playPop();
                      onTrimestreChange(tri);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                      trimestreActual === tri
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : isDarkStage
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-700 hover:text-slate-950 hover:bg-white/80'
                    }`}
                  >
                    {formatTrimestreLabel(tri, locale, true)}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Selector de Curso (solo para docentes) */}
          {cursoActual && onCursoChange && !isAlumno && !isTranslator && (
            <div className="relative inline-block shrink-0">
              <select
                value={cursoActual}
                onChange={(e) => {
                  gameAudio.playPop();
                  onCursoChange(e.target.value);
                }}
                aria-label={t('common.course')}
                className={`border font-bold text-xs rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer appearance-none pr-7 shadow-2xs ${
                  isDarkStage
                    ? 'bg-slate-900 border-indigo-500/40 text-amber-300'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => (
                  <option key={c} value={c}>{formatCursoLabel(c, locale)}</option>
                ))}
              </select>
              <ChevronDown
                className={`w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isDarkStage ? 'text-amber-300' : 'text-slate-600'
                }`}
              />
            </div>
          )}

          {/* Selector de Idioma ES | EU | CA | GL */}
          <LanguageSwitcher variant={isDarkStage ? 'dark' : 'light'} compact />

          {/* Interruptor Claro / Pizarra Oscura para 5.º y 6.º EP (Estudio Pro) */}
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
              className={`min-h-[38px] w-[38px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                studioLight
                  ? 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 shadow-2xs'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-sky-300'
              }`}
            >
              {studioLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          )}

          {/* Botón Centro de Alertas DUA (para docentes) */}
          {!isAlumno && !isTranslator && alertasCount > 0 && onAbrirAlertasModal && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                onAbrirAlertasModal();
              }}
              title={t('header.alertsTooltip')}
              className={`relative p-1.5 rounded-xl border flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95 shrink-0 ${
                isDarkStage
                  ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border-rose-500/40'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-black text-[10px] rounded-full flex items-center justify-center animate-pulse">
                {alertasCount}
              </span>
            </button>
          )}

          {/* Badge del Usuario Activo */}
          {currentUser && (
            <div
              className={`hidden xl:flex items-center gap-1.5 border rounded-xl px-2.5 py-1 text-xs shrink-0 ${
                isDarkStage
                  ? 'bg-slate-900 border-slate-700 text-slate-200'
                  : 'bg-white border-slate-200 text-slate-800 shadow-2xs'
              }`}
            >
              <span className="text-sm">
                {isAlumno ? '🎮' : isTranslator ? '🌐' : '👩‍🏫'}
              </span>
              <span className="font-bold truncate max-w-[100px]">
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
                ? isDarkStage
                  ? 'bg-slate-800 hover:bg-slate-700 text-emerald-300 border-emerald-500/40'
                  : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-300 shadow-2xs'
                : isDarkStage
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-600'
                : 'bg-white hover:bg-slate-100 text-slate-500 border-slate-300 shadow-2xs'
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
