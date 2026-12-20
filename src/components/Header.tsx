import React, { useState, useRef } from 'react';
import {
  Eye,
  Home,
  Award,
  FileCode,
  Users,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  TrendingUp,
  Sparkles,
  Zap,
  Dices,
  Map,
  Calculator,
  BarChart2,
  UserCheck,
  Bell,
  LogOut,
  Volume2,
  VolumeX,
  Search,
  Headphones,
  Lock,
  Sun,
  Moon,
  Dumbbell,
} from 'lucide-react';
import { ModuloAlumnoId, Usuario, Aula } from '../types/assessment';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { isSuperAdminEmail } from '../config/superAdmins';
import { LanguageSwitcher } from './LanguageSwitcher';
import { formatCursoLabel, formatTrimestreLabel, useTranslation } from '../i18n';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

export type MainTabType =
  | 'inicio'
  | 'evaluador'
  | 'taquitoscopio'
  | 'estrategias'
  | 'oido_maestro'
  | 'eleva'
  | 'subo_nivel'
  | 'analiticas'
  | 'analitica_alumno'
  | 'cuaderno'
  | 'diario'
  | 'avances'
  | 'gestion'
  | 'json'
  | 'detective'
  | 'propuestas_curriculares'
  | 'brujula'
  | 'gimnasio';

interface HeaderProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  cursoActual: string;
  onCursoChange: (curso: string) => void;
  trimestreActual: number;
  onTrimestreChange: (trimestre: number) => void;
  currentUser: Usuario;
  onUserChange: (user: Usuario) => void;
  availableUsers: Usuario[];
  alertasCount?: number;
  onAbrirAlertasModal?: () => void;
  onOpenLoginModal?: () => void;
  onLogout?: () => void;
  impersonationStack?: Usuario[];
  onRevertImpersonation?: () => void;
  onResetToOriginalUser?: () => void;
  allowedStudentModules?: ModuloAlumnoId[];
  accessibleClassrooms?: Aula[];
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  cursoActual,
  onCursoChange,
  trimestreActual,
  onTrimestreChange,
  currentUser,
  onUserChange,
  availableUsers,
  alertasCount = 0,
  onAbrirAlertasModal,
  onOpenLoginModal,
  onLogout,
  impersonationStack = [],
  onRevertImpersonation,
  onResetToOriginalUser,
  allowedStudentModules = ALL_STUDENT_MODULES,
  accessibleClassrooms,
}) => {
  const { locale, t, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const isGoverned = Boolean(bridge?.isGoverned);
  const [mostrarSelectorRoles, setMostrarSelectorRoles] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => gameAudio.isEnabled());
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editNombre, setEditNombre] = useState(currentUser.nombre || '');
  const [editApellidos, setEditApellidos] = useState(currentUser.apellidos || '');
  const [editEmail, setEditEmail] = useState(currentUser.email || '');
  const [editPin, setEditPin] = useState(currentUser.codigoPin || '');
  const isAlumno = currentUser.rol === 'alumno';
  const isTranslator = currentUser.rol === 'translator';
  const allowedStudentSet = new Set<ModuloAlumnoId>(allowedStudentModules);
  const isLockedMod = (id: ModuloAlumnoId) =>
    isGoverned && bridge ? !bridge.isModuleAuthorized(id) : false;
  const showStudentMod = (id: ModuloAlumnoId) =>
    isGoverned ? true : allowedStudentSet.has(id);
  const lockTooltip = pick({
    es: 'Bloqueado por la política de tu clase',
    eu: 'Gelako politikak blokeatuta',
    ca: 'Bloquejat per la política de la classe',
    gl: 'Bloqueado pola política da clase',
  });
  const isSuperAdmin = isSuperAdminEmail(currentUser.email) || currentUser.rol === 'super_admin' || (currentUser.rol as any) === 'superadmin';

  React.useEffect(() => {
    return gameAudio.subscribe(setSoundEnabled);
  }, []);

  const scrollNavRef = useRef<HTMLDivElement>(null);

  const scrollNav = (direccion: 'izq' | 'der') => {
    if (scrollNavRef.current) {
      const amount = direccion === 'izq' ? -220 : 220;
      scrollNavRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const handleNavWheel = (e: React.WheelEvent) => {
    if (scrollNavRef.current && e.deltaY !== 0) {
      scrollNavRef.current.scrollLeft += e.deltaY;
    }
  };

  const roleLabels: Record<string, { label: string; bg: string; icon: string }> = {
    alumno: { label: t('header.roles.alumno'), bg: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: '🎮' },
    profesor: { label: t('header.roles.profesor'), bg: 'bg-blue-100 text-blue-800 border-blue-300', icon: '👩‍🏫' },
    translator: { label: t('header.roles.translator'), bg: 'bg-teal-100 text-teal-900 border-teal-300', icon: '🌐' },
    coordinador_etapa: { label: t('header.roles.coordinador_etapa'), bg: 'bg-indigo-100 text-indigo-800 border-indigo-300', icon: '🏫' },
    responsable_institucion: { label: t('header.roles.responsable_institucion'), bg: 'bg-purple-100 text-purple-800 border-purple-300', icon: '🏛️' },
    super_admin: { label: t('header.roles.super_admin'), bg: 'bg-slate-900 text-amber-300 border-amber-400', icon: '⚡' },
    superadmin: { label: t('header.roles.super_admin'), bg: 'bg-slate-900 text-amber-300 border-amber-400', icon: '⚡' },
  };
  const rolMeta = isSuperAdmin ? roleLabels.super_admin : (roleLabels[currentUser.rol] || roleLabels.alumno);

  const activeCycle = bridge?.activeCycle ?? 2;
  const isDarkCycle3 = activeCycle === 3 && bridge?.cycleTheme === 'dark';

  return (
    <header className={`border-b sticky top-0 z-30 shadow-xs transition-colors ${
      isDarkCycle3 ? 'bg-[#1E293B] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          {/* Brand Logo (ir al Menú Principal o Traducciones para traductor) */}
          <button
            type="button"
            onClick={() => onTabChange(isTranslator ? 'propuestas_curriculares' : 'inicio')}
            title={isTranslator ? t('header.tabs.propuestas_curriculares') : t('header.goHome')}
            className="flex items-center gap-3 text-left cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-md ${
              activeCycle === 1
                ? 'bg-[#FF6B6B] shadow-rose-200'
                : activeCycle === 3
                ? 'bg-[#06B6D4] text-slate-950 shadow-cyan-900/35 font-bold'
                : 'bg-gradient-to-tr from-cyan-600 via-indigo-600 to-violet-600 shadow-indigo-200'
            }`}>
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={`font-extrabold text-2xl tracking-tight ${activeCycle === 1 ? 'font-[\'Nunito\']' : 'font-[\'Fredoka\']'}`}>
                  {t('app.name')}
                </h1>
                {isAlumno && activeCycle === 1 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-[#FFD93D] text-slate-950 border border-amber-400 shadow-xs">
                    ⭐ {pick({ es: 'Isla Mágica', eu: 'Uharte Magikoa', ca: 'Illa Màgica', gl: 'Illas Máxicas' })}
                  </span>
                )}
                {isAlumno && activeCycle !== 1 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-300">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    {t('app.tagline')}
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Selectores de control: Estáticos para alumnos/traductores, selectores para docentes */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto touch-pan-x no-scrollbar max-w-full min-w-0 justify-start md:justify-end pb-0.5 md:pb-0">
            {!isAlumno && !isTranslator && (
              <>
                {/* Selector Curso */}
                <div className={`flex items-center px-2.5 py-1 rounded-2xl text-xs font-medium border shrink-0 whitespace-nowrap ${
                  isDarkCycle3 ? 'bg-slate-900/80 border-slate-700 text-slate-200' : 'bg-slate-100/80 border-slate-200 text-slate-800'
                }`}>
                  <span className="pr-1.5 opacity-80 font-bold">{t('common.course')}:</span>
                  <select
                    value={cursoActual}
                    onChange={(e) => onCursoChange(e.target.value)}
                    aria-label={t('common.course')}
                    className={`rounded-xl px-2.5 py-1 font-black border shadow-2xs focus:outline-none cursor-pointer ${
                      isDarkCycle3 ? 'bg-slate-800 text-cyan-300 border-slate-700' : 'bg-white text-slate-900 border-slate-200'
                    }`}
                  >
                    {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => (
                      <option key={c} value={c}>{formatCursoLabel(c, locale)}</option>
                    ))}
                  </select>
                </div>

                {/* Selector Trimestre */}
                <div className={`flex items-center px-2 py-1 rounded-2xl text-xs font-medium border shrink-0 whitespace-nowrap ${
                  isDarkCycle3 ? 'bg-slate-900/80 border-slate-700 text-slate-200' : 'bg-slate-100/80 border-slate-200 text-slate-800'
                }`}>
                  <span className="pr-1.5 opacity-80 font-bold">{t('common.trimester')}:</span>
                  <div className="flex gap-1 shrink-0">
                    {[1, 2, 3].map((tri) => (
                      <button
                        key={tri}
                        onClick={() => onTrimestreChange(tri)}
                        className={`px-2 h-6 rounded-lg text-xs font-black transition-all flex items-center justify-center cursor-pointer whitespace-nowrap shrink-0 ${
                          trimestreActual === tri
                            ? isDarkCycle3 ? 'bg-[#06B6D4] text-slate-950 shadow-xs' : 'bg-indigo-600 text-white shadow-xs'
                            : isDarkCycle3 ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {formatTrimestreLabel(tri, locale, true)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Botón Centro de Alertas Tempranas DUA */}
                {onAbrirAlertasModal && (
                  <button
                    type="button"
                    onClick={onAbrirAlertasModal}
                    className="p-2.5 rounded-2xl transition-all cursor-pointer border bg-rose-50/90 hover:bg-rose-100 text-rose-800 border-rose-200 shadow-2xs relative flex items-center justify-center shrink-0"
                    title={t('header.alertsTooltip')}
                    aria-label={t('header.alertsTooltip')}
                  >
                    <Bell className="w-4 h-4 text-rose-600" />
                    {alertasCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] w-4 h-4 rounded-full font-black flex items-center justify-center shadow-xs">
                        {alertasCount}
                      </span>
                    )}
                  </button>
                )}
              </>
            )}

            {/* Selector de Idioma ES | EU | CA | GL */}
            <LanguageSwitcher variant={isDarkCycle3 ? 'dark' : 'light'} />

            {/* Ciclo 3 Dark/Light toggle en Header */}
            {activeCycle === 3 && bridge && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  bridge.toggleCycleTheme();
                }}
                title={
                  isDarkCycle3
                    ? pick({ es: 'Modo claro', eu: 'Modu argia', ca: 'Mode clar', gl: 'Modo claro' })
                    : pick({ es: 'Modo oscuro', eu: 'Modu iluna', ca: 'Mode fosc', gl: 'Modo escuro' })
                }
                aria-label={
                  isDarkCycle3
                    ? pick({ es: 'Modo claro', eu: 'Modu argia', ca: 'Mode clar', gl: 'Modo claro' })
                    : pick({ es: 'Modo oscuro', eu: 'Modu iluna', ca: 'Mode fosc', gl: 'Modo escuro' })
                }
                className={`p-2.5 rounded-2xl flex items-center justify-center border transition-all cursor-pointer shadow-2xs shrink-0 ${
                  isDarkCycle3
                    ? 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isDarkCycle3 ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            {/* Control Global de Sonido / Silenciar Efectos (Accesibilidad Primaria) */}
            <button
              type="button"
              onClick={() => gameAudio.toggle()}
              aria-label={soundEnabled ? t('header.soundMute') : t('header.soundEnable')}
              title={soundEnabled ? t('header.soundMute') : t('header.soundEnable')}
              className={`p-2.5 rounded-2xl flex items-center justify-center border transition-all cursor-pointer shadow-2xs shrink-0 ${
                soundEnabled
                  ? isDarkCycle3 ? 'bg-slate-900 border-slate-700 text-emerald-400' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
                  : isDarkCycle3 ? 'bg-slate-900 border-slate-700 text-slate-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </button>

            {/* Selector de Usuario / Rol (solo badge estático en modo Portal/LTI) */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!isGoverned) {
                      setMostrarSelectorRoles(!mostrarSelectorRoles);
                    }
                  }}
                  className={`flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-2.5 py-1 transition-all text-xs shadow-2xs shrink-0 whitespace-nowrap ${
                    isGoverned ? 'cursor-default' : 'hover:bg-slate-50 cursor-pointer'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center shrink-0 shadow-2xs">
                    {isAlumno && currentUser.avatar
                      ? currentUser.avatar
                      : currentUser.nombre?.charAt(0) || 'U'}
                  </span>
                  <div className="text-left">
                    <div className="font-black text-slate-900 leading-tight truncate max-w-[110px]">
                      {isAlumno
                        ? currentUser.nombre?.trim().split(/\s+/)[0] || 'Explorador'
                        : `${currentUser.nombre} ${currentUser.apellidos?.charAt(0) ? `${currentUser.apellidos.charAt(0)}.` : ''}`}
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-blue-50 text-blue-800 border border-blue-200 inline-block">
                      {rolMeta.label}
                    </span>
                  </div>
                  {!isGoverned && <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                </button>
                {!isGoverned && mostrarSelectorRoles && (
                  <>
                    {/* Fondo translúcido en móvil para cerrar al hacer tap fuera */}
                    <div
                      className="fixed inset-0 bg-slate-900/30 backdrop-blur-2xs z-40 sm:hidden"
                      onClick={() => setMostrarSelectorRoles(false)}
                    />
                    <div className="fixed top-16 left-3 right-3 max-w-sm mx-auto sm:left-auto sm:right-6 sm:w-80 bg-white rounded-3xl sm:rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-3.5 z-50 animate-in fade-in space-y-3 max-h-[calc(100dvh-4.5rem)] sm:max-h-[80vh] overflow-y-auto overscroll-contain pb-6 sm:pb-3.5">
                    {/* Tarjeta de Sesión Activa */}
                    <div className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-950">{t('header.activeSession')}</span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border ${rolMeta.bg}`}>
                          {rolMeta.icon} {rolMeta.label}
                        </span>
                      </div>
                      <p className="font-extrabold text-slate-900 mt-1 truncate">
                        {isAlumno
                          ? `${currentUser.avatar ? `${currentUser.avatar} ` : ''}${currentUser.nombre?.trim().split(/\s+/)[0] || t('common.student')}`
                          : `${currentUser.nombre} ${currentUser.apellidos || ''}`}
                      </p>
                      {!isAlumno && (
                        <p className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</p>
                      )}
                      {isTranslator && currentUser.assignedLanguages && currentUser.assignedLanguages.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                          {currentUser.assignedLanguages.map((lg) => (
                            <span
                              key={lg}
                              className="px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-900 border border-teal-300 text-[10px] font-black uppercase"
                            >
                              {lg}
                            </span>
                          ))}
                        </div>
                      )}
                      {currentUser.codigoPin && (
                        <div className="mt-1.5 pt-1.5 border-t border-indigo-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-600 font-medium">{t('header.copilotPin')}:</span>
                          <span className="font-mono font-black text-indigo-900 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                            {currentUser.codigoPin}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* TARJETA DE REVERSIÓN DE SIMULACIÓN / MODO "ENTRAR COMO" */}
                    {impersonationStack && impersonationStack.length > 0 && (
                      <div className="p-3 rounded-2xl border-2 border-amber-400 bg-amber-50/90 text-xs space-y-2 shadow-xs">
                        <div className="flex items-center gap-1.5 font-extrabold text-amber-950">
                          <span className="text-sm">🎭</span>
                          <span>{t('header.simulationActive')}</span>
                        </div>
                        <p className="text-[11px] text-amber-900 font-medium leading-tight">
                          {t('header.browsingAs')} <strong>{currentUser.nombre}</strong>.
                        </p>
                        <div className="space-y-1.5 pt-1">
                          {onRevertImpersonation && (
                            <button
                              type="button"
                              onClick={() => {
                                onRevertImpersonation();
                                setMostrarSelectorRoles(false);
                              }}
                              className="w-full py-2 px-3 bg-amber-400 hover:bg-amber-300 active:scale-98 text-slate-950 font-black text-xs rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <span>↩ {t('header.returnTo')} {impersonationStack[impersonationStack.length - 1].nombre}</span>
                            </button>
                          )}
                          {onResetToOriginalUser && impersonationStack.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                onResetToOriginalUser();
                                setMostrarSelectorRoles(false);
                              }}
                              className="w-full py-1.5 px-3 bg-slate-900 hover:bg-slate-800 active:scale-98 text-amber-300 font-extrabold text-[11px] rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer border border-amber-400/30"
                            >
                              <span>🏠 {t('header.resetInitialUser')} ({impersonationStack[0].nombre})</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* SECCIÓN: CAMBIAR DE ROL (Solo roles iguales o inferiores al rango máximo del usuario) */}
                    {(() => {
                      const getRoleRank = (roleStr?: string, emailStr?: string): number => {
                        if (isSuperAdminEmail(emailStr)) return 5;
                        if (!roleStr) return 1;
                        const n = roleStr.toLowerCase();
                        if (n === 'super_admin' || n === 'superadmin') return 5;
                        if (n === 'responsable_institucion' || n === 'responsable') return 4;
                        if (n === 'coordinador_etapa' || n === 'coordinador') return 3;
                        if (n === 'profesor' || n === 'docente' || n === 'tutor') return 2;
                        return 1;
                      };

                      const matchedUser = availableUsers?.find(
                        (u) => u.id === currentUser.id || (u.email && u.email.toLowerCase() === currentUser.email?.toLowerCase())
                      );
                      const baseRank = matchedUser
                        ? getRoleRank(matchedUser.rol, matchedUser.email)
                        : getRoleRank(currentUser.rol, currentUser.email);
                      const maxUserRank = Math.max(baseRank, getRoleRank(currentUser.rol, currentUser.email));

                      const rolesDef = [
                        { key: 'super_admin', label: t('header.roles.super_admin'), icon: '⚡', rank: 5 },
                        { key: 'responsable_institucion', label: t('header.roles.responsable_institucion'), icon: '🏛️', rank: 4 },
                        { key: 'coordinador_etapa', label: t('header.roles.coordinador_etapa'), icon: '🏫', rank: 3 },
                        { key: 'profesor', label: t('header.roles.profesor'), icon: '👩‍🏫', rank: 2 },
                        { key: 'translator', label: t('header.roles.translator'), icon: '🌐', rank: 1 },
                        { key: 'alumno', label: t('header.roles.alumno'), icon: '🎮', rank: 1 },
                      ];

                      const rolesPermitidos = rolesDef.filter((r) => {
                        if (r.key === 'translator') {
                          return maxUserRank >= 5 || currentUser.rol === 'translator';
                        }
                        return r.rank <= maxUserRank;
                      });

                      const isImmediateInferiorUser = (curUser: Usuario, target: Usuario): boolean => {
                        if (!curUser || !target || curUser.id === target.id) return false;

                        const curEmail = curUser.email?.toLowerCase() || '';
                        const curRole = (curUser.rol || '').toLowerCase();
                        const targetRole = (target.rol || '').toLowerCase();

                        const getLevel = (rStr: string, eStr?: string): number => {
                          if (isSuperAdminEmail(eStr)) return 5;
                          if (rStr === 'super_admin' || rStr === 'superadmin') return 5;
                          if (rStr === 'responsable_institucion' || rStr === 'responsable') return 4;
                          if (rStr === 'coordinador_etapa' || rStr === 'coordinador') return 3;
                          if (rStr === 'profesor' || rStr === 'docente' || rStr === 'tutor') return 2;
                          return 1;
                        };

                        const curLevel = getLevel(curRole, curEmail);
                        const targetLevel = getLevel(targetRole, target.email);

                        // 1. Super Admin (Nivel 5): Acceso a nivel 4 (Responsable), nivel 3 (Directores/Coordinadores) y traductores
                        if (curLevel === 5) {
                          return targetLevel === 4 || targetLevel === 3 || targetRole === 'translator';
                        }

                        // 2. Responsable de Institución (Nivel 4): Nivel inmediatamente inferior = 3 (Directores/Coordinadores de su institución)
                        if (curLevel === 4) {
                          if (targetLevel !== 3) return false;
                          const matchInst = curUser.institucionId && target.institucionId ? curUser.institucionId === target.institucionId : true;
                          const matchCol = curUser.colegioId && target.colegioId ? curUser.colegioId === target.colegioId : true;
                          return matchInst || matchCol;
                        }

                        // 3. Coordinador de Etapa / Director (Nivel 3): Nivel inmediatamente inferior = 2 (Docentes / Profesores de su colegio)
                        if (curLevel === 3) {
                          if (targetLevel !== 2) return false;
                          return Boolean(curUser.colegioId && target.colegioId && curUser.colegioId === target.colegioId);
                        }

                        // 4. Docente / Profesor / Tutor (Nivel 2): Nivel inmediatamente inferior = 1 (Alumnos de su aula / clase asignada)
                        if (curLevel === 2) {
                          if (targetLevel !== 1) return false;
                          if (accessibleClassrooms && accessibleClassrooms.length === 0) return false;
                          const allowedAulaIds = new Set<string>(
                            (accessibleClassrooms || [])
                              .map((a) => a.id)
                              .concat(curUser.aulaId ? [curUser.aulaId] : [])
                          );
                          if (allowedAulaIds.size === 0) return false;
                          const inAssignedAula =
                            (target.aulaId && allowedAulaIds.has(target.aulaId)) ||
                            (accessibleClassrooms || []).some(
                              (a) => Array.isArray(a.alumnosIds) && a.alumnosIds.includes(target.id)
                            );
                          return Boolean(inAssignedAula);
                        }

                        // 5. Alumno (Nivel 1): Sin nivel inferior
                        return false;
                      };

                      const usuariosPermitidos = (availableUsers || []).filter((u) => isImmediateInferiorUser(currentUser, u));

                      return (
                        <>
                          <div className="space-y-1.5 pt-1 border-t border-slate-100">
                            <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center justify-between">
                              <span className="flex items-center gap-1">
                                <Users className="w-3.5 h-3.5 text-indigo-600" />
                                <span>{t('header.changeRole')}:</span>
                              </span>
                              <span className="text-[9px] font-semibold text-slate-400">
                                ({t('header.upTo')} {rolesDef.find((r) => r.rank === maxUserRank)?.label})
                              </span>
                            </label>
                            <div className="grid grid-cols-1 gap-1">
                              {rolesPermitidos.map((r) => {
                                const esActivo = currentUser.rol === r.key;
                                return (
                                  <button
                                    key={r.key}
                                    type="button"
                                      onClick={() => {
                                        const nuevoRol = r.key as any;
                                        onUserChange({ ...currentUser, rol: nuevoRol });
                                        if (nuevoRol === 'translator') {
                                          onTabChange('propuestas_curriculares');
                                        } else if (nuevoRol === 'alumno' && ['cuaderno', 'gestion', 'json', 'analiticas', 'analitica_alumno', 'propuestas_curriculares'].includes(currentTab)) {
                                          onTabChange('inicio');
                                        }
                                        setMostrarSelectorRoles(false);
                                      }}
                                      className={`w-full px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                                        esActivo
                                          ? 'bg-indigo-600 text-white shadow-2xs font-extrabold ring-2 ring-indigo-300'
                                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm">{r.icon}</span>
                                        <span>{r.label}</span>
                                      </div>
                                      {esActivo && <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded-md font-extrabold">{t('header.activeTag')}</span>}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* SECCIÓN: CAMBIAR DE USUARIO DEMO / REGISTRADO (Solo usuarios dependientes directamente) */}
                            {usuariosPermitidos.length > 0 && (
                              <div className="space-y-1.5 pt-1 border-t border-slate-100">
                                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider flex items-center justify-between">
                                  <span className="flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>{t('header.changeUser')}:</span>
                                  </span>
                                  <span className="text-[9px] font-medium text-slate-400">
                                    ({t('header.directDependents')})
                                  </span>
                                </label>
                                <select
                                  value={currentUser.id}
                                  onChange={(e) => {
                                    const found = usuariosPermitidos.find((u) => u.id === e.target.value);
                                    if (found) {
                                      onUserChange(found);
                                      if (found.rol === 'translator') {
                                        onTabChange('propuestas_curriculares');
                                      } else if (found.rol === 'alumno' && ['cuaderno', 'gestion', 'json', 'analiticas', 'analitica_alumno', 'propuestas_curriculares'].includes(currentTab)) {
                                        onTabChange('inicio');
                                      }
                                      setMostrarSelectorRoles(false);
                                    }
                                  }}
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
                              >
                                <option value="" disabled>{t('header.selectUser')}</option>
                                {usuariosPermitidos.map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.nombre} {u.apellidos || ''} ({u.rol === 'alumno' ? t('common.student') : u.rol})
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </>
                      );
                    })()}

                    {/* Botón Editar Perfil y Contraseña / PIN */}
                    <div className="pt-1 border-t border-slate-100 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditNombre(currentUser.nombre || '');
                          setEditApellidos(currentUser.apellidos || '');
                          setEditEmail(currentUser.email || '');
                          setEditPin(currentUser.codigoPin || '');
                          setShowProfileModal(true);
                          setMostrarSelectorRoles(false);
                        }}
                        className="flex-1 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl shadow-2xs transition-all flex items-center justify-center cursor-pointer active:scale-98"
                        title={t('header.editProfile')}
                        aria-label={t('header.editProfile')}
                      >
                        <span className="text-base">⚙️</span>
                      </button>

                      {/* Botón Cerrar Sesión */}
                      {onLogout && (
                        <button
                          type="button"
                          onClick={() => {
                            setMostrarSelectorRoles(false);
                            onLogout();
                          }}
                          className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl shadow-2xs transition-all flex items-center justify-center cursor-pointer active:scale-98"
                          title={t('header.logout')}
                          aria-label={t('header.logout')}
                        >
                          <LogOut className="w-4 h-4 text-rose-600" />
                        </button>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* MODAL DE EDICIÓN DE PERFIL Y CONTRASEÑA */}
            {showProfileModal && (
              <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-lg font-black text-slate-900 font-['Fredoka']">
                      {t('header.editProfile')}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(false)}
                      className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        {isAlumno ? `${t('header.aliasOrName')}:` : `${t('header.firstName')}:`}
                      </label>
                      <input
                        type="text"
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    {!isAlumno && (
                      <>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t('header.lastName')}:</label>
                          <input
                            type="text"
                            value={editApellidos}
                            onChange={(e) => setEditApellidos(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t('header.email')}:</label>
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                      </>
                    )}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">{t('header.pinLabel')}:</label>
                      <input
                        type="text"
                        maxLength={6}
                        value={editPin}
                        onChange={(e) => setEditPin(e.target.value)}
                        placeholder="1234"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <p className="text-[11px] text-slate-500 mt-1">
                        {t('header.pinHelper')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      {t('common.cancel')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUserChange({
                          ...currentUser,
                          nombre: editNombre || currentUser.nombre,
                          apellidos: editApellidos,
                          email: editEmail || currentUser.email,
                          codigoPin: editPin,
                        });
                        setShowProfileModal(false);
                        gameAudio.playSuccess();
                      }}
                      className="px-5 py-2 rounded-xl text-xs font-black bg-indigo-600 hover:bg-indigo-500 text-white shadow-md cursor-pointer"
                    >
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              </div>
            )}

              {/* Botón directo de Cerrar Sesión en la barra superior */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="p-2.5 rounded-2xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all cursor-pointer shadow-2xs hover:scale-102 active:scale-98 flex items-center justify-center shrink-0"
                  title={t('header.logout')}
                  aria-label={t('header.logout')}
                >
                  <LogOut className="w-4 h-4 text-rose-600" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* NAVEGACIÓN PRINCIPAL: Solo visible en consolas si no estamos en inicio */}
        {currentTab !== 'inicio' && (
          <div className="relative border-t border-slate-100 pt-1.5 pb-2">
          {/* Botón flecha izquierda para pantallas sin rueda táctil */}
          <button
            type="button"
            onClick={() => scrollNav('izq')}
            aria-label="Desplazar menú a la izquierda"
            className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-md border border-slate-200 items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Contenedor scrolleable con rueda de ratón activada */}
          <div
            ref={scrollNavRef}
            onWheel={handleNavWheel}
            className="flex items-center flex-nowrap justify-start sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto touch-pan-x no-scrollbar px-1 sm:px-8 scroll-smooth"
          >
            {isAlumno ? (
              /* VISTA JUGADOR (ALUMNO): Botones compactos con ICONO EN GRANDE filtrados por permisos */
              <>
                <button
                  type="button"
                  onClick={() => onTabChange('inicio')}
                  title={t('header.goHome')}
                  className="flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[64px] sm:min-w-[76px] text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Home className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] text-amber-500" />
                  <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 truncate max-w-[76px]">
                    {t('header.tabs.inicio')}
                  </span>
                </button>

                {showStudentMod('gimnasio') && (
                  <button
                    type="button"
                    disabled={isLockedMod('gimnasio')}
                    onClick={() => !isLockedMod('gimnasio') && onTabChange('gimnasio')}
                    title={
                      isLockedMod('gimnasio')
                        ? `${pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })} · 🔒 ${lockTooltip}`
                        : pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })
                    }
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('gimnasio')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'gimnasio'
                        ? 'text-white shadow-md scale-105 font-black cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                    style={
                      !isLockedMod('gimnasio') && currentTab === 'gimnasio'
                        ? { backgroundColor: 'var(--primary)' }
                        : undefined
                    }
                  >
                    {isLockedMod('gimnasio') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Dumbbell
                      className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4]"
                      style={{ color: isLockedMod('gimnasio') ? undefined : currentTab === 'gimnasio' ? '#FFFFFF' : 'var(--primary)' }}
                    />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {pick({ es: 'Gimnasio', eu: 'Gimnasioa', ca: 'Gimnàs', gl: 'Ximnasio' })}
                    </span>
                  </button>
                )}

                {showStudentMod('eleva') && (
                  <button
                    type="button"
                    disabled={isLockedMod('eleva')}
                    onClick={() => !isLockedMod('eleva') && onTabChange('eleva')}
                    title={isLockedMod('eleva') ? `${t('header.tabs.eleva')} · 🔒 ${lockTooltip}` : t('header.tabs.eleva')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('eleva')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'eleva' || currentTab === 'evaluador'
                        ? 'bg-emerald-600 text-white shadow-md scale-105 font-black ring-2 ring-emerald-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('eleva') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Dices className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'eleva' || currentTab === 'evaluador' ? 'text-emerald-100' : 'text-emerald-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.eleva')}
                    </span>
                  </button>
                )}

                {showStudentMod('taquitoscopio') && (
                  <button
                    type="button"
                    disabled={isLockedMod('taquitoscopio')}
                    onClick={() => !isLockedMod('taquitoscopio') && onTabChange('taquitoscopio')}
                    title={isLockedMod('taquitoscopio') ? `${t('header.tabs.taquitoscopio')} · 🔒 ${lockTooltip}` : t('header.tabs.taquitoscopio')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('taquitoscopio')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'taquitoscopio'
                        ? 'bg-blue-600 text-white shadow-md scale-105 font-black ring-2 ring-blue-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('taquitoscopio') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Zap className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'taquitoscopio' ? 'text-white' : 'text-blue-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.taquitoscopio')}
                    </span>
                  </button>
                )}

                {showStudentMod('estrategias') && (
                  <button
                    type="button"
                    disabled={isLockedMod('estrategias')}
                    onClick={() => !isLockedMod('estrategias') && onTabChange('estrategias')}
                    title={isLockedMod('estrategias') ? `${t('header.tabs.estrategias')} · 🔒 ${lockTooltip}` : t('header.tabs.estrategias')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('estrategias')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'estrategias'
                        ? 'bg-purple-600 text-white shadow-md scale-105 font-black ring-2 ring-purple-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('estrategias') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Compass className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'estrategias' ? 'text-purple-100' : 'text-purple-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.estrategias')}
                    </span>
                  </button>
                )}

                {showStudentMod('oido_maestro') && (
                  <button
                    type="button"
                    disabled={isLockedMod('oido_maestro')}
                    onClick={() => !isLockedMod('oido_maestro') && onTabChange('oido_maestro')}
                    title={isLockedMod('oido_maestro') ? `${t('header.tabs.oido_maestro')} · 🔒 ${lockTooltip}` : t('header.tabs.oido_maestro')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('oido_maestro')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'oido_maestro'
                        ? 'bg-indigo-600 text-white shadow-md scale-105 font-black ring-2 ring-indigo-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('oido_maestro') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Headphones className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'oido_maestro' ? 'text-indigo-100' : 'text-indigo-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.oido_maestro')}
                    </span>
                  </button>
                )}

                {showStudentMod('subo_nivel') && (
                  <button
                    type="button"
                    disabled={isLockedMod('subo_nivel')}
                    onClick={() => !isLockedMod('subo_nivel') && onTabChange('subo_nivel')}
                    title={isLockedMod('subo_nivel') ? `${t('header.tabs.subo_nivel')} · 🔒 ${lockTooltip}` : t('header.tabs.subo_nivel')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('subo_nivel')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'subo_nivel'
                        ? 'bg-amber-400 text-slate-950 shadow-md scale-105 font-black ring-2 ring-amber-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('subo_nivel') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Calculator className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'subo_nivel' ? 'text-slate-950' : 'text-amber-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.subo_nivel')}
                    </span>
                  </button>
                )}

                {showStudentMod('detective') && (
                  <button
                    type="button"
                    disabled={isLockedMod('detective')}
                    onClick={() => !isLockedMod('detective') && onTabChange('detective')}
                    title={isLockedMod('detective') ? `${t('header.tabs.detective')} · 🔒 ${lockTooltip}` : t('header.tabs.detective')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('detective')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'detective'
                        ? 'bg-rose-600 text-white shadow-md scale-105 font-black ring-2 ring-rose-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('detective') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Search className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'detective' ? 'text-rose-100' : 'text-rose-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.detective')}
                    </span>
                  </button>
                )}

                {showStudentMod('diario') && (
                  <button
                    type="button"
                    disabled={isLockedMod('diario')}
                    onClick={() => !isLockedMod('diario') && onTabChange('diario')}
                    title={isLockedMod('diario') ? `${t('header.tabs.diario')} · 🔒 ${lockTooltip}` : t('header.tabs.diario')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('diario')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'diario'
                        ? 'bg-teal-600 text-white shadow-md scale-105 font-black ring-2 ring-teal-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('diario') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <Map className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'diario' ? 'text-teal-100' : 'text-teal-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.diario')}
                    </span>
                  </button>
                )}

                {showStudentMod('avances') && (
                  <button
                    type="button"
                    disabled={isLockedMod('avances')}
                    onClick={() => !isLockedMod('avances') && onTabChange('avances')}
                    title={isLockedMod('avances') ? `${t('header.tabs.avances')} · 🔒 ${lockTooltip}` : t('header.tabs.avances')}
                    className={`relative flex flex-col items-center justify-center py-1.5 px-2.5 sm:px-3 rounded-2xl transition-all shrink-0 min-w-[64px] sm:min-w-[76px] ${
                      isLockedMod('avances')
                        ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                        : currentTab === 'avances'
                        ? 'bg-blue-600 text-white shadow-md scale-105 font-black ring-2 ring-blue-300 cursor-pointer'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                    }`}
                  >
                    {isLockedMod('avances') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1.5" />}
                    <TrendingUp className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.4] ${currentTab === 'avances' ? 'text-blue-100' : 'text-blue-600'}`} />
                    <span className="text-[10px] sm:text-[11px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.avances')}
                    </span>
                  </button>
                )}
              </>
            ) : isTranslator ? (
              /* VISTA TRADUCTOR: Solo acceso al editor de Propuestas Curriculares y Traducciones */
              <>
                <button
                  type="button"
                  onClick={() => onTabChange('propuestas_curriculares')}
                  title={t('header.tabs.propuestas_curriculares')}
                  className="flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[76px] bg-purple-600 text-white shadow-md font-black ring-2 ring-purple-300"
                >
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] text-purple-200" />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.propuestas_curriculares')}
                  </span>
                </button>
              </>
            ) : (
              /* VISTA DOCENTE / ADMINISTRADOR: Iconos grandes, compacto y accesible */
              <>
                <button
                  type="button"
                  onClick={() => onTabChange('inicio')}
                  title={t('header.goHome')}
                  className="flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[60px] sm:min-w-[68px] text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Home className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4] text-amber-500" />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.inicio')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('gimnasio')}
                  onClick={() => !isLockedMod('gimnasio') && onTabChange('gimnasio')}
                  title={
                    isLockedMod('gimnasio')
                      ? `${pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })} · 🔒 ${lockTooltip}`
                      : pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })
                  }
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('gimnasio')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'gimnasio'
                      ? 'text-white shadow-md scale-105 font-black cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                  style={
                    !isLockedMod('gimnasio') && currentTab === 'gimnasio'
                      ? { backgroundColor: 'var(--primary)' }
                      : undefined
                  }
                >
                  {isLockedMod('gimnasio') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Dumbbell
                    className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3]"
                    style={{ color: isLockedMod('gimnasio') ? undefined : currentTab === 'gimnasio' ? '#FFFFFF' : 'var(--primary)' }}
                  />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {pick({ es: 'Gimnasio', eu: 'Gimnasioa', ca: 'Gimnàs', gl: 'Ximnasio' })}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('eleva')}
                  onClick={() => !isLockedMod('eleva') && onTabChange('eleva')}
                  title={isLockedMod('eleva') ? `${t('header.tabs.eleva')} · 🔒 ${lockTooltip}` : t('header.tabs.eleva')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('eleva')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'eleva' || currentTab === 'evaluador'
                      ? 'bg-emerald-600 text-white shadow-md scale-105 font-black ring-2 ring-emerald-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('eleva') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Dices className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'eleva' || currentTab === 'evaluador' ? 'text-emerald-100' : 'text-emerald-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.eleva')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('taquitoscopio')}
                  onClick={() => !isLockedMod('taquitoscopio') && onTabChange('taquitoscopio')}
                  title={isLockedMod('taquitoscopio') ? `${t('header.tabs.taquitoscopio')} · 🔒 ${lockTooltip}` : t('header.tabs.taquitoscopio')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('taquitoscopio')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'taquitoscopio'
                      ? 'bg-blue-600 text-white shadow-md scale-105 font-black ring-2 ring-blue-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('taquitoscopio') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Zap className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'taquitoscopio' ? 'text-white' : 'text-blue-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.taquitoscopio')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('estrategias')}
                  onClick={() => !isLockedMod('estrategias') && onTabChange('estrategias')}
                  title={isLockedMod('estrategias') ? `${t('header.tabs.estrategias')} · 🔒 ${lockTooltip}` : t('header.tabs.estrategias')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('estrategias')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'estrategias'
                      ? 'bg-purple-600 text-white shadow-md scale-105 font-black ring-2 ring-purple-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('estrategias') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Compass className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'estrategias' ? 'text-purple-100' : 'text-purple-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.estrategias')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('oido_maestro')}
                  onClick={() => !isLockedMod('oido_maestro') && onTabChange('oido_maestro')}
                  title={isLockedMod('oido_maestro') ? `${t('header.tabs.oido_maestro')} · 🔒 ${lockTooltip}` : t('header.tabs.oido_maestro')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('oido_maestro')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'oido_maestro'
                      ? 'bg-indigo-600 text-white shadow-md scale-105 font-black ring-2 ring-indigo-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('oido_maestro') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Headphones className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'oido_maestro' ? 'text-indigo-100' : 'text-indigo-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.oido_maestro')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('subo_nivel')}
                  onClick={() => !isLockedMod('subo_nivel') && onTabChange('subo_nivel')}
                  title={isLockedMod('subo_nivel') ? `${t('header.tabs.subo_nivel')} · 🔒 ${lockTooltip}` : t('header.tabs.subo_nivel')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('subo_nivel')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'subo_nivel'
                      ? 'bg-amber-400 text-slate-950 shadow-md scale-105 font-black ring-2 ring-amber-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('subo_nivel') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Calculator className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'subo_nivel' ? 'text-slate-950' : 'text-amber-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.subo_nivel')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('detective')}
                  onClick={() => !isLockedMod('detective') && onTabChange('detective')}
                  title={isLockedMod('detective') ? `${t('header.tabs.detective')} · 🔒 ${lockTooltip}` : t('header.tabs.detective')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('detective')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'detective'
                      ? 'bg-rose-600 text-white shadow-md scale-105 font-black ring-2 ring-rose-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('detective') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Search className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'detective' ? 'text-rose-100' : 'text-rose-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.detective')}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isLockedMod('diario')}
                  onClick={() => !isLockedMod('diario') && onTabChange('diario')}
                  title={isLockedMod('diario') ? `${t('header.tabs.diario')} · 🔒 ${lockTooltip}` : t('header.tabs.diario')}
                  className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    isLockedMod('diario')
                      ? 'opacity-45 cursor-not-allowed text-slate-400 bg-slate-100'
                      : currentTab === 'diario'
                      ? 'bg-teal-600 text-white shadow-md scale-105 font-black ring-2 ring-teal-300 cursor-pointer'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer'
                  }`}
                >
                  {isLockedMod('diario') && <Lock className="w-3 h-3 text-amber-600 absolute top-1 right-1" />}
                  <Map className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'diario' ? 'text-teal-100' : 'text-teal-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.diario')}
                  </span>
                </button>

                {/* Separador entre aplicaciones de juego/alumno y herramientas docentes */}
                <div className="hidden sm:block h-8 w-px bg-slate-300/80 mx-1 shrink-0" />

                <button
                  type="button"
                  onClick={() => onTabChange('analiticas')}
                  title={t('header.tabs.analiticas')}
                  className={`flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[60px] sm:min-w-[74px] ${
                    currentTab === 'analiticas' || currentTab === 'analitica_alumno'
                      ? 'bg-violet-600 text-white shadow-md scale-105 font-black ring-2 ring-violet-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <BarChart2 className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'analiticas' || currentTab === 'analitica_alumno' ? 'text-violet-200' : 'text-violet-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.analiticas')}
                  </span>
                </button>

                {(() => {
                  const isSuperAdminOrAdmin = currentUser.rol === 'super_admin' || currentUser.rol === 'superadmin' || currentUser.rol === 'responsable_institucion' || currentUser.rol === 'coordinador_etapa' || isSuperAdminEmail(currentUser.email);
                  const isTeacherWithPermission = currentUser.rol === 'profesor' && (currentUser.permitirProponerMejoras || currentUser.esColaborador);
                  const canSeeProposals = isGoverned
                    ? Boolean(bridge?.canAccessProposals(currentUser))
                    : isSuperAdminOrAdmin || isTeacherWithPermission;
                  if (!canSeeProposals) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => onTabChange('propuestas_curriculares')}
                      title={t('header.tabs.propuestas_curriculares')}
                      className={`flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[60px] sm:min-w-[68px] ${
                        currentTab === 'propuestas_curriculares'
                          ? 'bg-purple-600 text-white shadow-md scale-105 font-black ring-2 ring-purple-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Sparkles className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'propuestas_curriculares' ? 'text-purple-200' : 'text-purple-600'}`} />
                      <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                        {t('header.tabs.propuestas_curriculares')}
                      </span>
                    </button>
                  );
                })()}

                <button
                  type="button"
                  onClick={() => onTabChange('cuaderno')}
                  title={t('header.tabs.cuaderno')}
                  className={`flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[60px] sm:min-w-[68px] ${
                    currentTab === 'cuaderno'
                      ? 'bg-indigo-600 text-white shadow-md scale-105 font-black ring-2 ring-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Award className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'cuaderno' ? 'text-amber-300' : 'text-indigo-600'}`} />
                  <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                    {t('header.tabs.cuaderno')}
                  </span>
                </button>

                {!isGoverned && (
                  <button
                    type="button"
                    onClick={() => onTabChange('gestion')}
                    title={t('header.tabs.gestion')}
                    className={`flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-2xl transition-all cursor-pointer shrink-0 min-w-[60px] sm:min-w-[68px] ${
                      currentTab === 'gestion'
                        ? 'bg-slate-900 text-white shadow-md scale-105 font-black ring-2 ring-slate-400'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Users className={`w-5 h-5 sm:w-6 sm:h-6 stroke-[2.3] ${currentTab === 'gestion' ? 'text-slate-200' : 'text-slate-700'}`} />
                    <span className="text-[10px] font-black tracking-tight mt-1 whitespace-nowrap">
                      {t('header.tabs.gestion')}
                    </span>
                  </button>
                )}
              </>
            )}
          </div>

          {/* Botón flecha derecha para pantallas sin rueda táctil */}
          <button
            type="button"
            onClick={() => scrollNav('der')}
            aria-label="Desplazar menú a la derecha"
            className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white/95 hover:bg-white text-slate-700 shadow-md border border-slate-200 items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-all"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
        )}
      </div>
    </header>
  );
};
