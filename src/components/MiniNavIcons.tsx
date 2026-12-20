import React, { useRef } from 'react';
import {
  Home,
  Zap,
  Compass,
  Headphones,
  Dices,
  Map,
  TrendingUp,
  Calculator,
  Award,
  BarChart2,
  Users,
  ChevronLeft,
  ChevronRight,
  Search,
  Lock,
  Dumbbell,
} from 'lucide-react';
import { MainTabType } from './Header';
import { ModuloAlumnoId, Usuario } from '../types/assessment';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';
import { useTranslation } from '../i18n';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

interface MiniNavIconsProps {
  currentTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  currentUser?: Usuario;
  variant?: 'light' | 'dark';
  showHomeButton?: boolean;
  allowedStudentModules?: ModuloAlumnoId[];
}

export const MiniNavIcons: React.FC<MiniNavIconsProps> = ({
  currentTab,
  onTabChange,
  currentUser,
  variant = 'light',
  showHomeButton = true,
  allowedStudentModules = ALL_STUDENT_MODULES,
}) => {
  const { t, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const isGoverned = Boolean(bridge?.isGoverned);
  const isAlumno = currentUser?.rol === 'alumno';
  const allowedSet = new Set<ModuloAlumnoId>(allowedStudentModules);
  const isLockedMod = (id: ModuloAlumnoId) =>
    isGoverned && bridge ? !bridge.isModuleAuthorized(id) : false;
  const showModule = (id: ModuloAlumnoId) =>
    isGoverned ? true : !isAlumno || allowedSet.has(id);
  const lockMsg = pick({
    es: 'Bloqueado por la política de tu clase',
    eu: 'Gelako politikak blokeatuta',
    ca: 'Bloquejat per la política de la classe',
    gl: 'Bloqueado pola política da clase',
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'izq' | 'der') => {
    if (scrollRef.current) {
      const delta = dir === 'izq' ? -180 : 180;
      scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  const isDark = variant === 'dark';

  return (
    <div className="relative flex items-center w-full">
      {/* Flecha izquierda */}
      <button
        type="button"
        onClick={() => scroll('izq')}
        aria-label="Desplazar a la izquierda"
        className={`hidden sm:flex z-10 w-6 h-6 rounded-full items-center justify-center cursor-pointer transition-all shrink-0 ${
          isDark
            ? 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700'
            : 'bg-white/90 hover:bg-white text-slate-600 border border-slate-200 shadow-2xs'
        }`}
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      {/* Contenedor scrolleable */}
      <div
        ref={scrollRef}
        className="flex items-center flex-nowrap justify-start gap-1 sm:gap-1.5 overflow-x-auto touch-pan-x no-scrollbar px-1 sm:px-2 scroll-smooth py-1 w-full"
      >
        {/* BOTÓN IR AL MENÚ PRINCIPAL (PÁGINA PRINCIPAL / HOME) */}
        {showHomeButton && (
          <button
            type="button"
            onClick={() => onTabChange('inicio')}
            title={t('header.goHome')}
            className={`flex items-center justify-center p-2 rounded-xl transition-all cursor-pointer shrink-0 border ${
              currentTab === 'inicio'
                ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-md scale-102 ring-2 ring-amber-300'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-amber-300 border-slate-700'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-200 shadow-2xs'
            }`}
          >
            <Home className="w-4 h-4 stroke-[2.8]" />
          </button>
        )}

        {/* Separador sutil */}
        {showHomeButton && (
          <div
            className={`h-5 w-px mx-0.5 shrink-0 ${
              isDark ? 'bg-slate-700' : 'bg-slate-200'
            }`}
          />
        )}

        {/* 0. Misión 0: Gimnasio */}
        {showModule('gimnasio') && (
          <button
            type="button"
            disabled={isLockedMod('gimnasio')}
            onClick={() => !isLockedMod('gimnasio') && onTabChange('gimnasio')}
            title={
              isLockedMod('gimnasio')
                ? `${pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })} · 🔒 ${lockMsg}`
                : pick({ es: 'Misión 0 · Gimnasio', eu: '0. Misioa · Gimnasioa', ca: 'Missió 0 · Gimnàs', gl: 'Misión 0 · Ximnasio' })
            }
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('gimnasio')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'gimnasio'
                ? 'text-white shadow-xs scale-102 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
            style={
              !isLockedMod('gimnasio') && currentTab === 'gimnasio'
                ? { backgroundColor: 'var(--primary)', borderColor: 'var(--primary)' }
                : undefined
            }
          >
            <Dumbbell
              className="w-4 h-4"
              style={{ color: isLockedMod('gimnasio') ? undefined : currentTab === 'gimnasio' ? '#FFFFFF' : 'var(--primary)' }}
            />
            {isLockedMod('gimnasio') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 1. Salón de Juegos */}
        {showModule('eleva') && (
          <button
            type="button"
            disabled={isLockedMod('eleva')}
            onClick={() => !isLockedMod('eleva') && onTabChange('eleva')}
            title={isLockedMod('eleva') ? `${t('header.tabs.eleva')} · 🔒 ${lockMsg}` : t('header.tabs.eleva')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('eleva')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'eleva' || currentTab === 'evaluador'
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs scale-102 ring-2 ring-emerald-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Dices className={`w-4 h-4 ${currentTab === 'eleva' || currentTab === 'evaluador' ? 'text-white' : 'text-emerald-500'}`} />
            {isLockedMod('eleva') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 2. Flash Numérico */}
        {showModule('taquitoscopio') && (
          <button
            type="button"
            disabled={isLockedMod('taquitoscopio')}
            onClick={() => !isLockedMod('taquitoscopio') && onTabChange('taquitoscopio')}
            title={isLockedMod('taquitoscopio') ? `${t('header.tabs.taquitoscopio')} · 🔒 ${lockMsg}` : t('header.tabs.taquitoscopio')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('taquitoscopio')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'taquitoscopio'
                ? 'bg-blue-600 text-white border-blue-700 shadow-md scale-102 ring-2 ring-blue-300 font-extrabold cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Zap className={`w-4 h-4 stroke-[2.5] ${currentTab === 'taquitoscopio' ? 'text-white fill-white' : 'text-blue-500'}`} />
            {isLockedMod('taquitoscopio') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 3. Laboratorio IDEAL */}
        {showModule('estrategias') && (
          <button
            type="button"
            disabled={isLockedMod('estrategias')}
            onClick={() => !isLockedMod('estrategias') && onTabChange('estrategias')}
            title={isLockedMod('estrategias') ? `${t('header.tabs.estrategias')} · 🔒 ${lockMsg}` : t('header.tabs.estrategias')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('estrategias')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'estrategias'
                ? 'bg-purple-600 text-white border-purple-700 shadow-xs scale-102 ring-2 ring-purple-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Compass className={`w-4 h-4 ${currentTab === 'estrategias' ? 'text-white' : 'text-purple-500'}`} />
            {isLockedMod('estrategias') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 4. Oído Matemático */}
        {showModule('oido_maestro') && (
          <button
            type="button"
            disabled={isLockedMod('oido_maestro')}
            onClick={() => !isLockedMod('oido_maestro') && onTabChange('oido_maestro')}
            title={isLockedMod('oido_maestro') ? `${t('header.tabs.oido_maestro')} · 🔒 ${lockMsg}` : t('header.tabs.oido_maestro')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('oido_maestro')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'oido_maestro'
                ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs scale-102 ring-2 ring-indigo-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Headphones className={`w-4 h-4 ${currentTab === 'oido_maestro' ? 'text-white' : 'text-indigo-500'}`} />
            {isLockedMod('oido_maestro') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 5. Maestro del Número */}
        {showModule('subo_nivel') && (
          <button
            type="button"
            disabled={isLockedMod('subo_nivel')}
            onClick={() => !isLockedMod('subo_nivel') && onTabChange('subo_nivel')}
            title={isLockedMod('subo_nivel') ? `${t('header.tabs.subo_nivel')} · 🔒 ${lockMsg}` : t('header.tabs.subo_nivel')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('subo_nivel')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'subo_nivel'
                ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs scale-102 ring-2 ring-amber-300 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Calculator className={`w-4 h-4 ${currentTab === 'subo_nivel' ? 'text-slate-950' : 'text-amber-500'}`} />
            {isLockedMod('subo_nivel') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 6. Detective de Imposibles */}
        {showModule('detective') && (
          <button
            type="button"
            disabled={isLockedMod('detective')}
            onClick={() => !isLockedMod('detective') && onTabChange('detective')}
            title={isLockedMod('detective') ? `${t('header.tabs.detective')} · 🔒 ${lockMsg}` : t('header.tabs.detective')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('detective')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'detective'
                ? 'bg-rose-600 text-white border-rose-500 shadow-xs scale-102 ring-2 ring-rose-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Search className={`w-4 h-4 ${currentTab === 'detective' ? 'text-white' : 'text-rose-500'}`} />
            {isLockedMod('detective') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 7. Bitácora de Navegación */}
        {showModule('diario') && (
          <button
            type="button"
            disabled={isLockedMod('diario')}
            onClick={() => !isLockedMod('diario') && onTabChange('diario')}
            title={isLockedMod('diario') ? `${t('header.tabs.diario')} · 🔒 ${lockMsg}` : t('header.tabs.diario')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('diario')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'diario'
                ? 'bg-teal-600 text-white border-teal-700 shadow-xs scale-102 ring-2 ring-teal-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <Map className={`w-4 h-4 ${currentTab === 'diario' ? 'text-white' : 'text-teal-500'}`} />
            {isLockedMod('diario') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* 8. Avances */}
        {showModule('avances') && (
          <button
            type="button"
            disabled={isLockedMod('avances')}
            onClick={() => !isLockedMod('avances') && onTabChange('avances')}
            title={isLockedMod('avances') ? `${t('header.tabs.avances')} · 🔒 ${lockMsg}` : t('header.tabs.avances')}
            className={`relative flex items-center justify-center p-2 rounded-xl transition-all shrink-0 border ${
              isLockedMod('avances')
                ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
                : currentTab === 'avances'
                ? 'bg-cyan-600 text-white border-cyan-700 shadow-xs scale-102 ring-2 ring-cyan-400 cursor-pointer'
                : isDark
                ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700 cursor-pointer'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs cursor-pointer'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-cyan-500" />
            {isLockedMod('avances') && <Lock className="w-2.5 h-2.5 text-amber-600 absolute -top-1 -right-1" />}
          </button>
        )}

        {/* HERRAMIENTAS DOCENTES */}
        {!isAlumno && (
          <>
            <div
              className={`h-5 w-px mx-0.5 shrink-0 ${
                isDark ? 'bg-slate-700' : 'bg-slate-200'
              }`}
            />

            {/* 8. Cuaderno */}
            <button
              type="button"
              onClick={() => onTabChange('cuaderno')}
              title={t('header.tabs.cuaderno')}
              className={`flex items-center justify-center p-2 rounded-xl transition-all cursor-pointer shrink-0 border ${
                currentTab === 'cuaderno'
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs scale-102 ring-2 ring-indigo-400'
                  : isDark
                  ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs'
              }`}
            >
              <Award className="w-4 h-4 text-amber-500" />
            </button>

            {/* 9. Cuadro de Mando */}
            <button
              type="button"
              onClick={() => onTabChange('analiticas')}
              title={t('header.tabs.analiticas')}
              className={`flex items-center justify-center p-2 rounded-xl transition-all cursor-pointer shrink-0 border ${
                currentTab === 'analiticas' || currentTab === 'analitica_alumno'
                  ? 'bg-violet-600 text-white border-violet-700 shadow-xs scale-102 ring-2 ring-violet-400'
                  : isDark
                  ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs'
              }`}
            >
              <BarChart2 className="w-4 h-4 text-violet-500" />
            </button>

            {/* 10. Gestión (oculta en modo Portal/LTI) */}
            {!isGoverned && (
              <button
                type="button"
                onClick={() => onTabChange('gestion')}
                title={t('header.tabs.gestion')}
                className={`flex items-center justify-center p-2 rounded-xl transition-all cursor-pointer shrink-0 border ${
                  currentTab === 'gestion'
                    ? 'bg-slate-800 text-white border-slate-900 shadow-xs scale-102 ring-2 ring-slate-500'
                    : isDark
                    ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 shadow-2xs'
                }`}
              >
                <Users className="w-4 h-4 text-slate-500" />
              </button>
            )}
          </>
        )}
      </div>

      {/* Flecha derecha */}
      <button
        type="button"
        onClick={() => scroll('der')}
        aria-label="Desplazar a la derecha"
        className={`hidden sm:flex z-10 w-6 h-6 rounded-full items-center justify-center cursor-pointer transition-all shrink-0 ${
          isDark
            ? 'bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700'
            : 'bg-white/90 hover:bg-white text-slate-600 border border-slate-200 shadow-2xs'
        }`}
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
