import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  Compass,
  Headphones,
  Dices,
  Map,
  Brain,
  Calculator,
  Award,
  BarChart2,
  Users,
  Sparkles,
  Search,
  ArrowRight,
  RotateCcw,
  Printer,
  Lock,
} from 'lucide-react';
import { MainTabType } from './Header';
import { ModuloAlumnoId, Usuario } from '../types/assessment';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { isSuperAdminEmail } from '../config/superAdmins';
import {
  getMathModulesMeta,
  type ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../data/math';
import {
  getStudentMathProgress,
  normalizeStudentKey,
  subscribeToMasterySettings,
} from '../utils/mathProgressStore';
import { BrujulaInicialModal } from './math/BrujulaInicialModal';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { ALL_MATH_MODULES, getAuthorizedMathModules } from '../utils/workbookPrintBuilder';
import { formatCursoLabel, MODULE_TEXTS, useTranslation } from '../i18n';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';

interface MainHubViewProps {
  currentUser: Usuario;
  cursoActual: string;
  onCursoChange: (curso: string) => void;
  trimestreActual: number;
  onTrimestreChange: (trimestre: number) => void;
  onSelectTab: (tab: MainTabType) => void;
  alertasCount?: number;
  onAbrirAlertasModal?: () => void;
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
}

interface ModuleCardDef {
  id: MainTabType;
  titulo: string;
  icono: React.ElementType;
  gradient: string;
  shadowColor: string;
  esDocente?: boolean;
}

const MODULE_TO_TAB: Record<ModuloMatematicasId, MainTabType> = {
  salon_juegos: 'eleva',
  flash_numerico: 'taquitoscopio',
  laboratorio_ideal: 'estrategias',
  oido_matematico: 'oido_maestro',
  maestro_numero: 'subo_nivel',
  detective_imposibles: 'detective',
};

export const MainHubView: React.FC<MainHubViewProps> = ({
  currentUser,
  cursoActual,
  onSelectTab,
  allowedStudentModules = ALL_STUDENT_MODULES,
  allowedCourses,
  schoolName,
  classroomName,
}) => {
  const { locale, t, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const isGoverned = Boolean(bridge?.isGoverned);
  const isAlumno = currentUser?.rol === 'alumno';
  const allowedSet = new Set<ModuloAlumnoId>(allowedStudentModules);
  const isSuperAdminOrAdmin =
    currentUser?.rol === 'super_admin' ||
    currentUser?.rol === 'superadmin' ||
    currentUser?.rol === 'responsable_institucion' ||
    currentUser?.rol === 'coordinador_etapa' ||
    isSuperAdminEmail(currentUser?.email);
  const isTeacherWithPermission =
    currentUser?.rol === 'profesor' &&
    (currentUser?.permitirProponerMejoras || currentUser?.esColaborador);
  const canSeeProposals = isGoverned
    ? Boolean(bridge?.canAccessProposals(currentUser))
    : isSuperAdminOrAdmin || isTeacherWithPermission;

  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser?.curso);
  const cursoDisplay = formatCursoLabel(cursoNorm, locale);
  const studentKey = normalizeStudentKey(currentUser?.id, currentUser?.nombre);
  const [showBrujula, setShowBrujula] = useState(false);
  const [showWorkbookPrint, setShowWorkbookPrint] = useState(false);
  const [diagTick, setDiagTick] = useState(0);

  const authorizedMathModules = useMemo(
    () => getAuthorizedMathModules(ALL_MATH_MODULES, allowedStudentModules),
    [allowedStudentModules]
  );

  useEffect(() => {
    return subscribeToMasterySettings(() => setDiagTick((t) => t + 1));
  }, []);

  const studentProgress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, diagTick]
  );
  const diagnostic = studentProgress.diagnosticResult;
  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const recommendedMeta = diagnostic
    ? modulesMeta.find((m) => m.id === diagnostic.moduloRecomendado)
    : undefined;
  const modTexts = MODULE_TEXTS[locale];

  const modulosAlumno: ModuleCardDef[] = [
    {
      id: 'eleva',
      titulo: modTexts.salon_juegos.shortLabel,
      icono: Dices,
      gradient: 'from-[#10b981] via-[#059669] to-[#047857]',
      shadowColor: 'shadow-emerald-500/20',
    },
    {
      id: 'taquitoscopio',
      titulo: modTexts.flash_numerico.titulo,
      icono: Zap,
      gradient: 'from-[#38bdf8] via-[#0ea5e9] to-[#0284c7]',
      shadowColor: 'shadow-sky-500/20',
    },
    {
      id: 'estrategias',
      titulo: modTexts.laboratorio_ideal.titulo,
      icono: Compass,
      gradient: 'from-[#6366f1] via-[#4f46e5] to-[#4338ca]',
      shadowColor: 'shadow-indigo-500/20',
    },
    {
      id: 'oido_maestro',
      titulo: modTexts.oido_matematico.titulo,
      icono: Headphones,
      gradient: 'from-[#a78bfa] via-[#8b5cf6] to-[#7c3aed]',
      shadowColor: 'shadow-violet-500/20',
    },
    {
      id: 'subo_nivel',
      titulo: modTexts.maestro_numero.titulo,
      icono: Calculator,
      gradient: 'from-[#fbbf24] via-[#f59e0b] to-[#d97706]',
      shadowColor: 'shadow-amber-500/20',
    },
    {
      id: 'detective',
      titulo: modTexts.detective_imposibles.titulo,
      icono: Search,
      gradient: 'from-[#fb7185] via-[#f43f5e] to-[#e11d48]',
      shadowColor: 'shadow-rose-500/20',
    },
    {
      id: 'diario',
      titulo: t('header.tabs.diario'),
      icono: Map,
      gradient: 'from-[#14b8a6] via-[#0d9488] to-[#0f766e]',
      shadowColor: 'shadow-teal-500/20',
    },
    {
      id: 'avances',
      titulo: t('header.tabs.avances'),
      icono: Brain,
      gradient: 'from-[#06b6d4] via-[#0284c7] to-[#1d4ed8]',
      shadowColor: 'shadow-cyan-500/20',
    },
  ];

  const modulosDocentes: ModuleCardDef[] = [
    {
      id: 'cuaderno',
      titulo: t('header.tabs.cuaderno'),
      icono: Award,
      gradient: 'from-[#818cf8] via-[#6366f1] to-[#4f46e5]',
      shadowColor: 'shadow-indigo-500/20',
      esDocente: true,
    },
    {
      id: 'analiticas',
      titulo: t('header.tabs.analiticas'),
      icono: BarChart2,
      gradient: 'from-[#c084fc] via-[#a855f7] to-[#9333ea]',
      shadowColor: 'shadow-purple-500/20',
      esDocente: true,
    },
    ...(!isGoverned
      ? [
          {
            id: 'gestion' as MainTabType,
            titulo: t('header.tabs.gestion'),
            icono: Users,
            gradient: 'from-[#94a3b8] via-[#64748b] to-[#475569]',
            shadowColor: 'shadow-slate-500/20',
            esDocente: true,
          },
        ]
      : []),
    ...(canSeeProposals
      ? [
          {
            id: 'propuestas_curriculares' as MainTabType,
            titulo: t('header.tabs.propuestas_curriculares'),
            icono: Sparkles,
            gradient: 'from-[#ec4899] via-[#d946ef] to-[#9333ea]',
            shadowColor: 'shadow-fuchsia-500/20',
            esDocente: true,
          },
        ]
      : []),
  ];

  const isModuleLockedByPolicy = (tabId: MainTabType): boolean => {
    if (!isGoverned || !bridge) return false;
    return !bridge.isModuleAuthorized(tabId as ModuloAlumnoId);
  };

  const visibleModulosAlumno = isGoverned
    ? modulosAlumno
    : isAlumno
    ? modulosAlumno.filter((mod) => allowedSet.has(mod.id as ModuloAlumnoId))
    : modulosAlumno;

  return (
    <div className="w-full max-w-5xl mx-auto px-3 py-2 space-y-3 animate-in fade-in duration-200">
      {/* BRÚJULA INICIAL (DIAGNÓSTICO OPCIONAL TRANSVERSAL) */}
      <div className="bg-slate-900 border border-amber-500/35 rounded-2xl p-3.5 sm:p-4 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                {t('hub.diagnosticBannerTitle')} · {cursoDisplay}
              </span>
              {diagnostic && (
                <span className="font-mono tabular-nums text-[11px] font-black text-emerald-300">
                  {diagnostic.aciertos}/{diagnostic.total} ({diagnostic.porcentaje}%) ·{' '}
                  {pick({ es: 'Grupo', eu: 'Taldea', ca: 'Grup', gl: 'Grupo' })}{' '}
                  {diagnostic.grupoSugerido}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 leading-snug">
              {diagnostic
                ? diagnostic.resumenAlumno
                : t('hub.diagnosticBannerDesc')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {diagnostic && recommendedMeta && (() => {
            const recTab = MODULE_TO_TAB[diagnostic.moduloRecomendado];
            const recLocked = isModuleLockedByPolicy(recTab);
            return (
              <button
                type="button"
                disabled={recLocked}
                onClick={() => {
                  if (recLocked) return;
                  gameAudio.playPop();
                  onSelectTab(recTab);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1.5 ${
                  recLocked
                    ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                }`}
              >
                {recLocked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                <span>
                  {recommendedMeta.nombreCorto} (M{diagnostic.misionRecomendada})
                </span>
                {!recLocked && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            );
          })()}
          <button
            type="button"
            onClick={() => {
              gameAudio.playPop();
              setShowBrujula(true);
            }}
            title={
              diagnostic
                ? t('common.replay')
                : pick({
                    es: 'Iniciar Brújula Inicial',
                    eu: 'Hasierako Iparrorratza Hasi',
                    ca: 'Iniciar Brúixola Inicial',
                    gl: 'Iniciar Compás Inicial',
                  })
            }
            aria-label={
              diagnostic
                ? t('common.replay')
                : pick({
                    es: 'Iniciar Brújula Inicial',
                    eu: 'Hasierako Iparrorratza Hasi',
                    ca: 'Iniciar Brúixola Inicial',
                    gl: 'Iniciar Compás Inicial',
                  })
            }
            className={`min-h-[38px] w-10 p-2 rounded-xl inline-flex items-center justify-center cursor-pointer ${
              diagnostic
                ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
            }`}
          >
            {diagnostic ? (
              <RotateCcw className="w-4 h-4" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* SECCIÓN 1: MISIONES Y MÓDULOS DEL ALUMNO */}
      <div className="space-y-2">
        {authorizedMathModules.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-black uppercase tracking-wider text-slate-500 font-['Fredoka']">
              {cursoDisplay}
              {classroomName ? ` · ${classroomName}` : ''}
            </span>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setShowWorkbookPrint(true);
              }}
              title={pick({
                es: 'Imprimir Cuaderno',
                eu: 'Koadernoa Inprimatu',
                ca: 'Imprimir Quadern',
                gl: 'Imprimir Caderno',
              })}
              aria-label={pick({
                es: 'Imprimir Cuaderno',
                eu: 'Koadernoa Inprimatu',
                ca: 'Imprimir Quadern',
                gl: 'Imprimir Caderno',
              })}
              className="min-h-[42px] w-11 p-2.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
        {visibleModulosAlumno.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 text-center shadow-xs">
            <p className="text-sm font-bold text-slate-700">
              {pick({
                es: 'No hay módulos habilitados actualmente para tu curso o clase.',
                eu: 'Une honetan ez dago modulurik gaituta zure mailarako edo gelarako.',
                ca: 'Actualment no hi ha mòduls habilitats per al teu curs o classe.',
                gl: 'Actualmente non hai módulos habilitados para o teu curso ou clase.',
              })}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {pick({
                es: 'Consulta con tu profesor o con la coordinación de etapa para habilitar tus actividades.',
                eu: 'Kontsultatu zure irakaslearekin edo etapa-koordinazioarekin zure jarduerak gaitzeko.',
                ca: 'Consulta amb el teu professorat o amb la coordinació d’etapa per habilitar les teves activitats.',
                gl: 'Consulta co teu profesorado ou coa coordinación de etapa para habilitar as túas actividades.',
              })}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            {visibleModulosAlumno.map((mod) => {
              const IconComponent = mod.icono;
              const locked = isModuleLockedByPolicy(mod.id);
              const lockTooltip = pick({
                es: 'Módulo bloqueado por la política de tu clase',
                eu: 'Zure gelako politikak blokeatutako modulua',
                ca: 'Mòdul bloquejat per la política de la classe',
                gl: 'Módulo bloqueado pola política da clase',
              });
              return (
                <button
                  key={mod.id}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    if (locked) return;
                    gameAudio.playPop();
                    onSelectTab(mod.id);
                  }}
                  title={
                    locked
                      ? `${mod.titulo} · 🔒 ${lockTooltip}`
                      : mod.id === 'eleva'
                      ? 'Acceder al Salón de Juegos Matemáticos'
                      : `Acceder a ${mod.titulo}`
                  }
                  className={`group relative aspect-square min-h-[100px] sm:min-h-[110px] lg:min-h-[120px] flex-col p-2.5 sm:p-3 gap-1.5 sm:gap-2 rounded-2xl sm:rounded-3xl flex items-center justify-center transition-all duration-200 overflow-hidden border select-none text-center ${
                    locked
                      ? 'bg-slate-200 border-slate-300 text-slate-500 cursor-not-allowed opacity-75'
                      : `bg-gradient-to-b ${mod.gradient} shadow-md ${mod.shadowColor} hover:shadow-lg hover:scale-[1.03] active:scale-[0.97] cursor-pointer border-white/25`
                  }`}
                >
                  {!locked && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/20 pointer-events-none rounded-2xl sm:rounded-3xl" />
                  )}

                  {locked && (
                    <div className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-800/90 text-amber-300 text-[10px] font-black shadow-xs">
                      <Lock className="w-3 h-3" />
                      <span>{pick({ es: 'Bloqueado', eu: 'Blokeatuta', ca: 'Bloquejat', gl: 'Bloqueado' })}</span>
                    </div>
                  )}

                  <div className={`relative z-10 flex items-center justify-center transition-transform duration-200 ${locked ? 'opacity-50' : 'group-hover:scale-110'}`}>
                    <IconComponent
                      className={`w-12 h-12 sm:w-14 sm:h-14 stroke-[2.2] ${locked ? 'text-slate-500' : 'text-white drop-shadow-md'}`}
                      strokeWidth={2.2}
                    />
                  </div>

                  <div className="relative z-10 flex flex-col items-center">
                    <span className={`text-sm sm:text-base font-black font-['Fredoka'] tracking-tight text-center leading-snug px-1 ${locked ? 'text-slate-700' : 'text-white drop-shadow-xs'}`}>
                      {mod.titulo}
                    </span>
                    {locked && (
                      <span className="text-[10px] font-semibold text-slate-500 leading-tight mt-0.5 px-1">
                        {pick({
                          es: 'Política de clase',
                          eu: 'Gelako politika',
                          ca: 'Política de classe',
                          gl: 'Política de clase',
                        })}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SECCIÓN 2: HERRAMIENTAS DEL PROFESORADO & GESTIÓN (Compactas abajo) */}
      {!isAlumno && modulosDocentes.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-slate-200/80">
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-2 rounded-full bg-indigo-600" />
            <h2 className="text-xs font-black text-slate-700 uppercase tracking-wider font-['Fredoka']">
              {t('hub.teacherPanelBtn')}
            </h2>
          </div>

          <div
            className={`grid gap-2.5 sm:gap-3 ${
              modulosDocentes.length <= 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
            }`}
          >
            {modulosDocentes.map((mod) => {
              const IconComponent = mod.icono;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    onSelectTab(mod.id);
                  }}
                  title={`Acceder a ${mod.titulo}`}
                  className={`group relative aspect-square min-h-[100px] sm:min-h-[110px] rounded-2xl sm:rounded-3xl bg-gradient-to-b ${mod.gradient} shadow-md ${mod.shadowColor} hover:shadow-lg flex flex-col items-center justify-center p-2.5 sm:p-3 gap-1.5 sm:gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer overflow-hidden border border-white/25 select-none text-center`}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/20 pointer-events-none rounded-2xl sm:rounded-3xl" />

                  <div className="relative z-10 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                    <IconComponent
                      className="w-10 h-10 sm:w-12 sm:h-12 text-white stroke-[2.2] drop-shadow-md"
                      strokeWidth={2.2}
                    />
                  </div>

                  <span className="relative z-10 text-xs sm:text-sm font-black text-white font-['Fredoka'] tracking-tight drop-shadow-xs text-center leading-snug px-1">
                    {mod.titulo}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <BrujulaInicialModal
        isOpen={showBrujula}
        onClose={() => setShowBrujula(false)}
        curso={cursoNorm}
        alumnoId={currentUser?.id}
        alumnoNombre={currentUser?.nombre}
        existingResult={diagnostic}
        onSaved={() => setDiagTick((t) => t + 1)}
        onLaunchModule={(modulo) => {
          onSelectTab(MODULE_TO_TAB[modulo]);
        }}
      />

      <WorkbookPrintModal
        isOpen={showWorkbookPrint}
        onClose={() => setShowWorkbookPrint(false)}
        cursoActual={cursoNorm}
        defaultModulo={authorizedMathModules[0] || 'maestro_numero'}
        defaultMissionNumber={1}
        currentUser={currentUser}
        allowedStudentModules={allowedStudentModules}
        allowedCourses={allowedCourses}
        classroomName={classroomName}
        schoolName={schoolName}
      />
    </div>
  );
};
