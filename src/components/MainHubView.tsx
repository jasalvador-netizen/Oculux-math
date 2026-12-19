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
  QrCode,
  Lock,
  Volume2,
  Flame,
  Target,
  Trophy,
  Sun,
  Moon,
  Eye,
  Dumbbell,
} from 'lucide-react';
import { MainTabType } from './Header';
import { ModuloAlumnoId, Usuario } from '../types/assessment';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { isSuperAdminEmail } from '../config/superAdmins';
import {
  getGimnasioStep,
  getMathModulesMeta,
  type ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../data/math';
import {
  getGimnasioProgress,
  getStudentMathProgress,
  normalizeStudentKey,
  subscribeToMasterySettings,
} from '../utils/mathProgressStore';
import { MissionCard, MissionTopicIcon, ModuleHeader } from './math/MissionCardChrome';
import { BrujulaInicialModal } from './math/BrujulaInicialModal';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import {
  WorkbookQrAssistantModal,
  type WorkbookAssistantSyncPayload,
} from './WorkbookQrAssistantModal';
import { ALL_MATH_MODULES, getAuthorizedMathModules } from '../utils/workbookPrintBuilder';
import { formatCursoLabel, MODULE_TEXTS, useTranslation, type SupportedLocale } from '../i18n';
import {
  resolveCycleFromGrade,
  useOculuxBridgeOptional,
  type PrimaryCycle,
} from '../context/OculuxContextBridge';
import { startBrowserSpeech, stopBrowserSpeech } from '../utils/browserSpeechPlayer';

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
  availableStudents?: Usuario[];
  activeAulaId?: string;
  onSyncWorkbookResult?: (params: WorkbookAssistantSyncPayload) => void;
}

interface ModuleCardDef {
  id: MainTabType;
  mathId?: ModuloMatematicasId;
  titulo: string;
  subtitulo?: string;
  categoria?: string;
  icono: React.ElementType;
  gradient: string;
  shadowColor: string;
  cycle1Surface: string;
  cycle1Border: string;
  cycle1IconBg: string;
  cycle1BtnBg: string;
  cycle2Accent: string;
  cycle3Accent: string;
  esDocente?: boolean;
  customAction?: () => void;
}

const MODULE_TO_TAB: Record<ModuloMatematicasId, MainTabType> = {
  gimnasio: 'gimnasio',
  salon_juegos: 'eleva',
  flash_numerico: 'taquitoscopio',
  laboratorio_ideal: 'estrategias',
  oido_matematico: 'oido_maestro',
  maestro_numero: 'subo_nivel',
  detective_imposibles: 'detective',
};

const SPEECH_LANG_MAP: Record<SupportedLocale, string> = {
  es: 'es-ES',
  eu: 'eu-ES',
  ca: 'ca-ES',
  gl: 'gl-ES',
};

export const MainHubView: React.FC<MainHubViewProps> = ({
  currentUser,
  cursoActual,
  trimestreActual,
  onSelectTab,
  allowedStudentModules = ALL_STUDENT_MODULES,
  allowedCourses,
  schoolName,
  classroomName,
  availableStudents = [],
  activeAulaId,
  onSyncWorkbookResult,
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
  const [showQrAssistant, setShowQrAssistant] = useState(false);
  const [diagTick, setDiagTick] = useState(0);
  const [speakingModuleId, setSpeakingModuleId] = useState<MainTabType | null>(null);

  useEffect(() => {
    bridge?.setActiveGrade(cursoNorm);
  }, [bridge, cursoNorm]);

  useEffect(() => {
    return () => {
      stopBrowserSpeech();
    };
  }, []);

  const activeCycle: PrimaryCycle = bridge?.activeCycle ?? resolveCycleFromGrade(cursoNorm);
  const isDarkCycle3 = activeCycle === 3 && bridge?.cycleTheme === 'dark';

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
  const gimnasioProgress = useMemo(
    () =>
      getGimnasioProgress({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser?.nombre,
        curso: cursoNorm,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser?.id, currentUser?.nombre, cursoNorm, diagTick]
  );
  const gimnasioStepMeta = useMemo(
    () => getGimnasioStep(cursoNorm, gimnasioProgress.currentStep, locale),
    [cursoNorm, gimnasioProgress.currentStep, locale]
  );
  const diagnostic = studentProgress.diagnosticResult;
  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const recommendedMeta = diagnostic
    ? modulesMeta.find((m) => m.id === diagnostic.moduloRecomendado)
    : undefined;
  const modTexts = MODULE_TEXTS[locale];

  const handleSpeakModuleTitle = (e: React.MouseEvent, mod: ModuleCardDef) => {
    e.stopPropagation();
    gameAudio.playPop();
    if (speakingModuleId === mod.id) {
      stopBrowserSpeech();
      setSpeakingModuleId(null);
      return;
    }
    setSpeakingModuleId(mod.id);
    startBrowserSpeech(mod.titulo, {
      lang: SPEECH_LANG_MAP[locale] || 'es-ES',
      rate: 0.95,
      onEnd: () => setSpeakingModuleId((cur) => (cur === mod.id ? null : cur)),
      onError: () => setSpeakingModuleId((cur) => (cur === mod.id ? null : cur)),
    });
  };

  const handleCardClick = (mod: ModuleCardDef) => {
    gameAudio.playPop();
    if (mod.customAction) {
      mod.customAction();
    } else {
      onSelectTab(mod.id);
    }
  };

  const progressMetrics = useMemo(() => {
    const byMod = {} as Record<
      ModuloMatematicasId,
      { completed: number; total: number; stars: number; xp: number; avgPct: number | null }
    >;

    let totalCompleted = 0;
    let totalStars = 0;
    let totalXp = (studentProgress.earnedBadgeIds?.length || 0) * 150;

    ALL_MATH_MODULES.forEach((modId) => {
      const completed = studentProgress.completedByModule?.[modId]?.length || 0;
      let stars = 0;
      Object.entries(studentProgress.starsByMissionKey || {}).forEach(([k, val]) => {
        if (k.startsWith(`${modId}_`)) {
          stars += Number(val) || 0;
        }
      });
      const modLogs = (studentProgress.matchLogs || []).filter((l) => l.modulo === modId);
      const avgPct =
        modLogs.length > 0
          ? Math.round(modLogs.reduce((acc, l) => acc + (l.porcentaje || 0), 0) / modLogs.length)
          : null;
      const xp = completed * 100 + stars * 25;
      totalCompleted += completed;
      totalStars += stars;
      totalXp += xp;
      byMod[modId] = { completed, total: 12, stars, xp, avgPct };
    });

    const allLogs = [...(studentProgress.matchLogs || [])].sort((a, b) =>
      String(b.fechaIso || '').localeCompare(String(a.fechaIso || ''))
    );
    let streak = 0;
    for (const log of allLogs) {
      if ((log.porcentaje || 0) >= 80) {
        streak += 1;
      } else {
        break;
      }
    }

    const avgPrecision =
      allLogs.length > 0
        ? Math.round(allLogs.reduce((acc, l) => acc + (l.porcentaje || 0), 0) / allLogs.length)
        : null;

    return {
      byMod,
      totalCompleted,
      totalMissions: 72,
      totalStars,
      totalXp,
      badgesCount: studentProgress.earnedBadgeIds?.length || 0,
      streak,
      avgPrecision,
    };
  }, [studentProgress]);

  const modulosAlumno: ModuleCardDef[] = [
    {
      id: 'eleva',
      mathId: 'salon_juegos',
      titulo: modTexts.salon_juegos.shortLabel,
      subtitulo: modTexts.salon_juegos.subtitulo,
      categoria: pick({
        es: 'Estrategia · Juego',
        eu: 'Estrategia · Jokoa',
        ca: 'Estratègia · Joc',
        gl: 'Estratexia · Xogo',
      }),
      icono: Dices,
      gradient: 'from-[#10b981] via-[#059669] to-[#047857]',
      shadowColor: 'shadow-emerald-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#4ECDC4]',
      cycle1Border: 'border-b-[#2BB3A9]',
      cycle1IconBg: 'bg-[#4ECDC4]/20 text-[#0F766E]',
      cycle1BtnBg: 'bg-[#4ECDC4] hover:bg-[#38BDB4] text-slate-900 border-[#289E96]',
      cycle2Accent: '#10B981',
      cycle3Accent: '#06B6D4',
    },
    {
      id: 'taquitoscopio',
      mathId: 'flash_numerico',
      titulo: modTexts.flash_numerico.titulo,
      subtitulo: modTexts.flash_numerico.subtitulo,
      categoria: pick({
        es: 'Cálculo Mental · Flash',
        eu: 'Buruzko Kalkulua · Flash',
        ca: 'Càlcul Mental · Flaix',
        gl: 'Cálculo Mental · Flash',
      }),
      icono: Zap,
      gradient: 'from-[#3b82f6] via-[#2563eb] to-[#1d4ed8]',
      shadowColor: 'shadow-blue-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#FFD93D]',
      cycle1Border: 'border-b-[#EAB308]',
      cycle1IconBg: 'bg-[#FFD93D]/30 text-[#92400E]',
      cycle1BtnBg: 'bg-[#FFD93D] hover:bg-[#FACC15] text-slate-900 border-[#CA8A04]',
      cycle2Accent: '#2563EB',
      cycle3Accent: '#06B6D4',
    },
    {
      id: 'estrategias',
      mathId: 'laboratorio_ideal',
      titulo: modTexts.laboratorio_ideal.titulo,
      subtitulo: modTexts.laboratorio_ideal.subtitulo,
      categoria: pick({
        es: 'Resolución · IDEAL',
        eu: 'Ebazpena · IDEAL',
        ca: 'Resolució · IDEAL',
        gl: 'Resolución · IDEAL',
      }),
      icono: Compass,
      gradient: 'from-[#a855f7] via-[#9333ea] to-[#7e22ce]',
      shadowColor: 'shadow-purple-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#FF6B6B]',
      cycle1Border: 'border-b-[#E04848]',
      cycle1IconBg: 'bg-[#FF6B6B]/15 text-[#BE123C]',
      cycle1BtnBg: 'bg-[#FF6B6B] hover:bg-[#FA5252] text-white border-[#C92A2A]',
      cycle2Accent: '#9333EA',
      cycle3Accent: '#A855F7',
    },
    {
      id: 'oido_maestro',
      mathId: 'oido_matematico',
      titulo: modTexts.oido_matematico.titulo,
      subtitulo: modTexts.oido_matematico.subtitulo,
      categoria: pick({
        es: 'Escucha · Bloc',
        eu: 'Entzumena · Bloka',
        ca: 'Escolta · Bloc',
        gl: 'Escoita · Bloc',
      }),
      icono: Headphones,
      gradient: 'from-[#6366f1] via-[#4f46e5] to-[#4338ca]',
      shadowColor: 'shadow-indigo-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#A78BFA]',
      cycle1Border: 'border-b-[#7C3AED]',
      cycle1IconBg: 'bg-[#A78BFA]/20 text-[#5B21B6]',
      cycle1BtnBg: 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white border-[#6D28D9]',
      cycle2Accent: '#4F46E5',
      cycle3Accent: '#6366F1',
    },
    {
      id: 'subo_nivel',
      mathId: 'maestro_numero',
      titulo: modTexts.maestro_numero.titulo,
      subtitulo: modTexts.maestro_numero.subtitulo,
      categoria: pick({
        es: 'Numeración · Bloques',
        eu: 'Zenbakikuntza · Blokeak',
        ca: 'Numeració · Blocs',
        gl: 'Numeración · Bloques',
      }),
      icono: Calculator,
      gradient: 'from-[#fbbf24] via-[#f59e0b] to-[#d97706]',
      shadowColor: 'shadow-amber-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#F59E0B]',
      cycle1Border: 'border-b-[#D97706]',
      cycle1IconBg: 'bg-[#F59E0B]/20 text-[#92400E]',
      cycle1BtnBg: 'bg-[#F59E0B] hover:bg-[#D97706] text-slate-950 border-[#B45309]',
      cycle2Accent: '#F59E0B',
      cycle3Accent: '#84CC16',
    },
    {
      id: 'detective',
      mathId: 'detective_imposibles',
      titulo: modTexts.detective_imposibles.titulo,
      subtitulo: modTexts.detective_imposibles.subtitulo,
      categoria: pick({
        es: 'Lógica · Medidas',
        eu: 'Logika · Neurriak',
        ca: 'Lògica · Mesures',
        gl: 'Lóxica · Medidas',
      }),
      icono: Search,
      gradient: 'from-[#fb7185] via-[#f43f5e] to-[#e11d48]',
      shadowColor: 'shadow-rose-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#FF6B6B]',
      cycle1Border: 'border-b-[#E11D48]',
      cycle1IconBg: 'bg-[#FB7185]/20 text-[#9F1239]',
      cycle1BtnBg: 'bg-[#FF6B6B] hover:bg-[#F43F5E] text-white border-[#BE123C]',
      cycle2Accent: '#2563EB',
      cycle3Accent: '#06B6D4',
    },
    {
      id: 'diario',
      titulo: t('header.tabs.diario'),
      subtitulo: t('hub.diaryDesc'),
      categoria: pick({
        es: 'Bitácora · Diario',
        eu: 'Bitakora · Egunerokoa',
        ca: 'Bitàcola · Diari',
        gl: 'Bitácora · Diario',
      }),
      icono: Map,
      gradient: 'from-[#14b8a6] via-[#0d9488] to-[#0f766e]',
      shadowColor: 'shadow-teal-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#4ECDC4]',
      cycle1Border: 'border-b-[#0D9488]',
      cycle1IconBg: 'bg-[#4ECDC4]/20 text-[#115E59]',
      cycle1BtnBg: 'bg-[#4ECDC4] hover:bg-[#2DD4BF] text-slate-900 border-[#0F766E]',
      cycle2Accent: '#10B981',
      cycle3Accent: '#84CC16',
    },
    {
      id: 'avances',
      titulo: t('header.tabs.avances'),
      subtitulo: t('hub.trophiesDesc'),
      categoria: pick({
        es: 'Trofeos · Progreso',
        eu: 'Garaikurrak · Aurrerapena',
        ca: 'Trofeus · Progrés',
        gl: 'Trofeos · Progreso',
      }),
      icono: Brain,
      gradient: 'from-[#06b6d4] via-[#0284c7] to-[#1d4ed8]',
      shadowColor: 'shadow-cyan-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#FFD93D]',
      cycle1Border: 'border-b-[#D97706]',
      cycle1IconBg: 'bg-[#FFD93D]/30 text-[#854D0E]',
      cycle1BtnBg: 'bg-[#FFD93D] hover:bg-[#FACC15] text-slate-900 border-[#CA8A04]',
      cycle2Accent: '#F59E0B',
      cycle3Accent: '#6366F1',
    },
    {
      id: 'brujula',
      titulo: pick({
        es: 'Brújula Inicial',
        eu: 'Hasierako Iparrorratza',
        ca: 'Brúixola Inicial',
        gl: 'Compás Inicial',
      }),
      subtitulo: diagnostic ? diagnostic.resumenAlumno : t('hub.diagnosticBannerDesc'),
      categoria: pick({
        es: 'Diagnóstico · Nivel',
        eu: 'Diagnostikoa · Maila',
        ca: 'Diagnòstic · Nivell',
        gl: 'Diagnóstico · Nivel',
      }),
      icono: diagnostic ? RotateCcw : Compass,
      gradient: 'from-[#06b6d4] via-[#0284c7] to-[#0e7490]',
      shadowColor: 'shadow-cyan-500/20',
      cycle1Surface: 'bg-[#FFFFFF] border-[#06B6D4]',
      cycle1Border: 'border-b-[#0891B2]',
      cycle1IconBg: 'bg-[#06B6D4]/20 text-[#0E7490]',
      cycle1BtnBg: 'bg-[#06B6D4] hover:bg-[#0891B2] text-white border-[#0E7490]',
      cycle2Accent: '#06B6D4',
      cycle3Accent: '#22D3EE',
      customAction: () => setShowBrujula(true),
    },
  ];

  const modulosDocentes: ModuleCardDef[] = [
    {
      id: 'cuaderno',
      titulo: t('header.tabs.cuaderno'),
      icono: Award,
      gradient: 'from-[#818cf8] via-[#6366f1] to-[#4f46e5]',
      shadowColor: 'shadow-indigo-500/20',
      cycle1Surface: 'bg-white border-indigo-200',
      cycle1Border: 'border-b-indigo-400',
      cycle1IconBg: 'bg-indigo-100 text-indigo-700',
      cycle1BtnBg: 'bg-indigo-600 text-white border-indigo-800',
      cycle2Accent: '#2563EB',
      cycle3Accent: '#6366F1',
      esDocente: true,
    },
    {
      id: 'analiticas',
      titulo: t('header.tabs.analiticas'),
      icono: BarChart2,
      gradient: 'from-[#c084fc] via-[#a855f7] to-[#9333ea]',
      shadowColor: 'shadow-purple-500/20',
      cycle1Surface: 'bg-white border-purple-200',
      cycle1Border: 'border-b-purple-400',
      cycle1IconBg: 'bg-purple-100 text-purple-700',
      cycle1BtnBg: 'bg-purple-600 text-white border-purple-800',
      cycle2Accent: '#2563EB',
      cycle3Accent: '#06B6D4',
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
            cycle1Surface: 'bg-white border-slate-300',
            cycle1Border: 'border-b-slate-400',
            cycle1IconBg: 'bg-slate-100 text-slate-700',
            cycle1BtnBg: 'bg-slate-700 text-white border-slate-900',
            cycle2Accent: '#10B981',
            cycle3Accent: '#84CC16',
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
            cycle1Surface: 'bg-white border-pink-200',
            cycle1Border: 'border-b-pink-400',
            cycle1IconBg: 'bg-pink-100 text-pink-700',
            cycle1BtnBg: 'bg-pink-600 text-white border-pink-800',
            cycle2Accent: '#F59E0B',
            cycle3Accent: '#6366F1',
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

  const cycleLabel =
    activeCycle === 1
      ? pick({
          es: '1º Ciclo · Taller Mágico',
          eu: '1. Zikloa · Tailer Magikoa',
          ca: '1r Cicle · Taller Màgic',
          gl: '1º Ciclo · Obradoiro Máxico',
        })
      : activeCycle === 2
      ? pick({
          es: '2º Ciclo · Academia de Aventureros',
          eu: '2. Zikloa · Abenturazaleen Akademia',
          ca: '2n Cicle · Acadèmia d’Aventurers',
          gl: '2º Ciclo · Academia de Aventureros',
        })
      : pick({
          es: '3º Ciclo · Laboratorio Cyber-Tech',
          eu: '3. Zikloa · Cyber-Tech Laborategia',
          ca: '3r Cicle · Laboratori Cyber-Tech',
          gl: '3º Ciclo · Laboratorio Cyber-Tech',
        });

  const analyticsTargetTab: MainTabType = isAlumno ? 'avances' : 'analitica_alumno';
  const analyticsShortcutLabel = isAlumno
    ? pick({
        es: 'Mis Analíticas',
        eu: 'Nire Analitikak',
        ca: 'Les Meves Analítiques',
        gl: 'As Miñas Analíticas',
      })
    : pick({
        es: 'Ver Analítica Alumno',
        eu: 'Ikusi Ikaslearen Analitika',
        ca: 'Veure Analítica Alumne',
        gl: 'Ver Analítica Alumno',
      });

  return (
    <div
      className={`oculux-cycle-canvas w-full max-w-6xl mx-auto p-3.5 sm:p-5 space-y-4 animate-in fade-in duration-200 transition-colors ${
        activeCycle === 3 ? 'oculux-blueprint-grid' : ''
      }`}
    >
      {/* MODO DOCENTE: PREVISUALIZACIÓN DE CICLO SIN CAMBIAR DE USUARIO */}
      {!isAlumno && bridge && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 border text-xs ${
            isDarkCycle3
              ? 'bg-slate-800/90 border-slate-700 text-slate-200 rounded-xl'
              : activeCycle === 1
              ? 'bg-white border-amber-200 text-slate-700 rounded-2xl shadow-xs'
              : activeCycle === 2
              ? 'bg-white border-blue-200/70 text-slate-700 rounded-2xl shadow-xs'
              : 'bg-white border-slate-200 text-slate-700 rounded-xl'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            <Eye className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              {pick({
                es: 'Vista por ciclo (Docente):',
                eu: 'Zikloko ikuspegia (Irakaslea):',
                ca: 'Vista per cicle (Docent):',
                gl: 'Vista por ciclo (Docente):',
              })}
            </span>
            <span className="font-bold">{cycleLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: null, label: pick({ es: 'Auto', eu: 'Auto', ca: 'Auto', gl: 'Auto' }) },
                { value: 1 as PrimaryCycle, label: '1º (1º-2º)' },
                { value: 2 as PrimaryCycle, label: '2º (3º-4º)' },
                { value: 3 as PrimaryCycle, label: '3º (5º-6º)' },
              ] as const
            ).map((opt) => {
              const isSelected = bridge.previewCycleOverride === opt.value;
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    bridge.setPreviewCycleOverride(opt.value);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? isDarkCycle3
                        ? 'bg-[#06B6D4] text-slate-950'
                        : 'bg-[#2563EB] text-white'
                      : isDarkCycle3
                      ? 'bg-slate-900 text-slate-300 hover:bg-slate-700 border border-slate-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}

            {activeCycle === 3 && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  bridge.toggleCycleTheme();
                }}
                aria-label={
                  isDarkCycle3
                    ? pick({ es: 'Cambiar a modo claro', eu: 'Modu argira aldatu', ca: 'Canviar a mode clar', gl: 'Cambiar a modo claro' })
                    : pick({ es: 'Cambiar a modo oscuro', eu: 'Modu ilunera aldatu', ca: 'Canviar a mode fosc', gl: 'Cambiar a modo escuro' })
                }
                className={`ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                  isDarkCycle3
                    ? 'bg-slate-900 border-slate-600 text-amber-300 hover:bg-slate-700'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isDarkCycle3 ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{isDarkCycle3 ? 'Claro' : 'Oscuro'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* CICLO 3: BARRA SUPERIOR COMPACTA DE KPIs + ACCESO ANALÍTICA */}
      {activeCycle === 3 && (
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-3 p-3 rounded-[12px] border ${
            isDarkCycle3
              ? 'bg-[#1E293B] border-slate-400/25 text-slate-100'
              : 'bg-white border-slate-400/25 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-9 h-9 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4] shrink-0">
              <Flame className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className={`text-[11px] font-medium truncate ${isDarkCycle3 ? 'text-slate-400' : 'text-slate-500'}`}>
                {pick({ es: 'Racha ≥80%', eu: 'Bolada ≥%80', ca: 'Ratxa ≥80%', gl: 'Racha ≥80%' })}
              </div>
              <div className="oculux-mono text-base font-extrabold leading-tight">
                {progressMetrics.streak}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-9 h-9 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/30 flex items-center justify-center text-[#6366F1] shrink-0">
              <Target className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className={`text-[11px] font-medium truncate ${isDarkCycle3 ? 'text-slate-400' : 'text-slate-500'}`}>
                {pick({ es: 'Precisión media', eu: 'Batez besteko zehaztasuna', ca: 'Precisió mitjana', gl: 'Precisión media' })}
              </div>
              <div className="oculux-mono text-base font-extrabold leading-tight">
                {progressMetrics.avgPrecision !== null ? `${progressMetrics.avgPrecision}%` : '—'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2 py-1">
            <div className="w-9 h-9 rounded-lg bg-[#84CC16]/15 border border-[#84CC16]/35 flex items-center justify-center text-[#65A30D] shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className={`text-[11px] font-medium truncate ${isDarkCycle3 ? 'text-slate-400' : 'text-slate-500'}`}>
                {pick({ es: 'Misiones dominadas', eu: 'Menderatutako misioak', ca: 'Missions dominades', gl: 'Misións dominadas' })}
              </div>
              <div className="oculux-mono text-base font-extrabold leading-tight">
                {progressMetrics.totalCompleted}/{progressMetrics.totalMissions}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 px-1">
            {isAlumno && bridge && (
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
                className={`min-h-[40px] w-10 rounded-[10px] border inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                  isDarkCycle3
                    ? 'bg-slate-900 border-slate-400/25 text-amber-300 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-400/25 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {isDarkCycle3 ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                onSelectTab(analyticsTargetTab);
              }}
              className={`min-h-[40px] px-3 py-2 rounded-[10px] border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                isDarkCycle3
                  ? 'bg-[#06B6D4]/15 hover:bg-[#06B6D4]/25 text-[#22D3EE] border-[#06B6D4]/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 shrink-0" />
              <span>{analyticsShortcutLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      )}



      {/* SECCIÓN 1: MISIONES Y MÓDULOS DEL ALUMNO */}
      <div className="space-y-3">
        {authorizedMathModules.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span
              className={`text-xs font-extrabold uppercase tracking-wider ${
                isDarkCycle3
                  ? 'text-slate-300 oculux-mono'
                  : activeCycle === 3
                  ? 'text-slate-600 oculux-mono'
                  : 'text-slate-500'
              }`}
            >
              {cursoDisplay}
              {classroomName ? ` · ${classroomName}` : ''}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setShowQrAssistant(true);
                }}
                title={pick({
                  es: 'Asistente de Cuaderno Impreso (Vincular Cuaderno A4)',
                  eu: 'Inprimatutako Koadernoaren Laguntzailea (A4 lotu)',
                  ca: 'Assistent de Quadern Imprès (Vincular Quadern A4)',
                  gl: 'Asistente de Caderno Impreso (Vincular Caderno A4)',
                })}
                aria-label={pick({
                  es: 'Asistente de Cuaderno Impreso',
                  eu: 'Inprimatutako Koadernoaren Laguntzailea',
                  ca: 'Assistent de Quadern Imprès',
                  gl: 'Asistente de Caderno Impreso',
                })}
                className={`inline-flex items-center justify-center gap-1.5 font-extrabold text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  activeCycle === 1
                    ? 'min-h-[56px] px-4 rounded-2xl bg-white hover:bg-teal-50 text-teal-800 border-2 border-b-4 border-slate-300 shadow-[0_5px_0_rgba(0,0,0,0.08)]'
                    : activeCycle === 2
                    ? 'min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-teal-50 text-teal-800 border border-teal-200 shadow-xs'
                    : isDarkCycle3
                    ? 'min-h-[40px] px-3 rounded-[10px] bg-[#1E293B] hover:bg-slate-800 text-teal-300 border border-slate-400/25'
                    : 'min-h-[40px] px-3 rounded-[10px] bg-white hover:bg-slate-100 text-teal-800 border border-slate-400/25'
                }`}
              >
                <QrCode className="w-4 h-4 shrink-0" />
                <span>
                  {pick({
                    es: 'Asistente de Cuaderno',
                    eu: 'Koadernoaren Laguntzailea',
                    ca: 'Assistent de Quadern',
                    gl: 'Asistente de Caderno',
                  })}
                </span>
              </button>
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
                className={`inline-flex items-center justify-center transition-colors cursor-pointer ${
                  activeCycle === 1
                    ? 'min-h-[56px] min-w-[56px] px-4 rounded-2xl bg-white hover:bg-amber-50 text-slate-800 border-2 border-b-4 border-slate-300 shadow-[0_5px_0_rgba(0,0,0,0.08)]'
                    : activeCycle === 2
                    ? 'min-h-[42px] w-11 p-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#2563EB] border border-blue-200 shadow-xs'
                    : isDarkCycle3
                    ? 'min-h-[40px] w-10 p-2 rounded-[10px] bg-[#1E293B] hover:bg-slate-800 text-[#06B6D4] border border-slate-400/25'
                    : 'min-h-[40px] w-10 p-2 rounded-[10px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-400/25'
                }`}
              >
                <Printer className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* MISIÓN 0: GIMNASIO ADAPTATIVO CPA (Integrado arriba del selector de módulos) */}
        {(isGoverned || !isAlumno || allowedSet.has('gimnasio')) && (() => {
          const gimnasioLocked = isModuleLockedByPolicy('gimnasio');
          return (
            <div
              data-stage-cycle={activeCycle}
              data-stage-light={activeCycle === 3 && !isDarkCycle3 ? 'true' : undefined}
              className={`space-y-2.5 ${gimnasioLocked ? 'opacity-60' : ''}`}
            >
              <ModuleHeader
                title={pick({
                  es: 'Misión 0 · Gimnasio Adaptativo CPA',
                  eu: '0. Misioa · CPA Gimnasio Egokitua',
                  ca: 'Missió 0 · Gimnàs Adaptatiu CPA',
                  gl: 'Misión 0 · Ximnasio Adaptativo CPA',
                })}
                icon={<Dumbbell className="w-5 h-5" />}
                accent="yellow"
                completedCount={gimnasioProgress.unlockedStep}
                totalCount={8}
                isDarkStage={isDarkCycle3}
                rightSlot={
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="oculux-stage-subcard rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs font-black font-mono tabular-nums text-orange-600 dark:text-orange-400">
                      <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500 shrink-0" />
                      <span>
                        {gimnasioProgress.streakDays}{' '}
                        {pick({
                          es: gimnasioProgress.streakDays === 1 ? 'día' : 'días',
                          eu: 'egun',
                          ca: gimnasioProgress.streakDays === 1 ? 'dia' : 'dies',
                          gl: gimnasioProgress.streakDays === 1 ? 'día' : 'días',
                        })}
                      </span>
                    </div>
                    <div className="oculux-stage-subcard rounded-xl px-3 py-1.5 flex items-center gap-2 shrink-0">
                      <span className="text-xs sm:text-sm font-black font-mono tabular-nums">
                        {pick({
                          es: `Nivel ${gimnasioProgress.unlockedStep} de 8`,
                          eu: `${gimnasioProgress.unlockedStep}. maila / 8`,
                          ca: `Nivell ${gimnasioProgress.unlockedStep} de 8`,
                          gl: `Nivel ${gimnasioProgress.unlockedStep} de 8`,
                        })}
                      </span>
                    </div>
                  </div>
                }
              />

              <MissionCard
                badge="M0"
                title={gimnasioStepMeta.titulo}
                subtitle={gimnasioStepMeta.subtitulo}
                topicIcon={
                  <MissionTopicIcon topic={gimnasioStepMeta.topicIcon} isDarkStage={isDarkCycle3} />
                }
                stars={0}
                status={gimnasioProgress.steps[gimnasioProgress.currentStep]?.completed ? 'dominada' : 'en_progreso'}
                unlocked={!gimnasioLocked}
                activeCycle={activeCycle}
                isDarkStage={isDarkCycle3}
                accent="yellow"
                streakDays={gimnasioProgress.streakDays}
                progressBar={{
                  value: gimnasioProgress.unlockedStep,
                  max: 8,
                  label: pick({
                    es: `Nivel ${gimnasioProgress.unlockedStep} de 8`,
                    eu: `${gimnasioProgress.unlockedStep}. maila / 8`,
                    ca: `Nivell ${gimnasioProgress.unlockedStep} de 8`,
                    gl: `Nivel ${gimnasioProgress.unlockedStep} de 8`,
                  }),
                }}
                onClick={() => {
                  if (gimnasioLocked) return;
                  gameAudio.playPop();
                  onSelectTab('gimnasio');
                }}
              />
            </div>
          );
        })()}

        {visibleModulosAlumno.length === 0 ? (
          <div className="oculux-cycle-card p-6 text-center">
            <p className="text-sm font-bold">
              {pick({
                es: 'No hay módulos habilitados actualmente para tu curso o clase.',
                eu: 'Une honetan ez dago modulurik gaituta zure mailarako edo gelarako.',
                ca: 'Actualment no hi ha mòduls habilitats per al teu curs o classe.',
                gl: 'Actualmente non hai módulos habilitados para o teu curso ou clase.',
              })}
            </p>
            <p
              className={`text-xs mt-1 ${
                isDarkCycle3 ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {pick({
                es: 'Consulta con tu profesor o con la coordinación de etapa para habilitar tus actividades.',
                eu: 'Kontsultatu zure irakaslearekin edo etapa-koordinazioarekin zure jarduerak gaitzeko.',
                ca: 'Consulta amb el teu professorat o amb la coordinació d’etapa per habilitar les teves activitats.',
                gl: 'Consulta co teu profesorado ou coa coordinación de etapa para habilitar as túas actividades.',
              })}
            </p>
          </div>
        ) : activeCycle === 1 ? (
          /* ================================================================
             CICLO 1 (1º y 2º Primaria): Taller Mágico / Isla Exploradora
             Grid máx. 3 columnas, tarjetas muy redondeadas, icono grande,
             título corto en negrita, borde inferior grueso, botón de audio
             grande (browserSpeechPlayer) y SIN estadísticas numéricas complejas.
             ================================================================ */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleModulosAlumno.map((mod) => {
              const IconComponent = mod.icono;
              const locked = isModuleLockedByPolicy(mod.id);
              const isSpeaking = speakingModuleId === mod.id;
              const lockTooltip = pick({
                es: 'Módulo bloqueado por la política de tu clase',
                eu: 'Zure gelako politikak blokeatutako modulua',
                ca: 'Mòdul bloquejat per la classe',
                gl: 'Módulo bloqueado pola clase',
              });
              const audioLabel = pick({
                es: `Escuchar ${mod.titulo}`,
                eu: `Entzun ${mod.titulo}`,
                ca: `Escoltar ${mod.titulo}`,
                gl: `Escoitar ${mod.titulo}`,
              });

              return (
                <div
                  key={mod.id}
                  role="button"
                  tabIndex={locked ? -1 : 0}
                  aria-disabled={locked}
                  onClick={() => handleCardClick(mod)}
                  onKeyDown={(e) => {
                    if (locked) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(mod);
                    }
                  }}
                  title={locked ? `${mod.titulo} · 🔒 ${lockTooltip}` : mod.titulo}
                  className={`group relative rounded-[28px] border-2 border-b-4 p-5 flex flex-col items-center justify-between gap-4 min-h-[210px] transition-transform duration-150 select-none ${
                    locked
                      ? 'bg-slate-200 border-slate-300 border-b-slate-400 text-slate-500 cursor-not-allowed opacity-75'
                      : `${mod.cycle1Surface} ${mod.cycle1Border} shadow-[0_5px_0_rgba(0,0,0,0.12)] hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer`
                  }`}
                >
                  {locked && (
                    <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-800 text-amber-300 text-xs font-bold">
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {pick({ es: 'Bloqueado', eu: 'Blokeatuta', ca: 'Bloquejat', gl: 'Bloqueado' })}
                      </span>
                    </div>
                  )}

                  <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center pt-1">
                    <div
                      className={`w-20 h-20 rounded-[22px] flex items-center justify-center transition-transform duration-200 ${
                        locked ? 'bg-slate-300 text-slate-500' : `${mod.cycle1IconBg} group-hover:scale-105`
                      }`}
                    >
                      <IconComponent className="w-11 h-11" strokeWidth={2.3} />
                    </div>
                    <span className="text-xl font-black tracking-tight text-slate-900 leading-tight px-1">
                      {mod.titulo}
                    </span>
                  </div>

                  <div className="w-full flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleSpeakModuleTitle(e, mod)}
                      aria-label={audioLabel}
                      title={audioLabel}
                      className={`min-h-[56px] min-w-[56px] px-4 rounded-[20px] border-2 border-b-4 inline-flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isSpeaking
                          ? 'bg-[#FF6B6B] text-white border-[#C92A2A] scale-105'
                          : 'bg-[#FFFDF7] hover:bg-amber-50 text-slate-800 border-slate-300 border-b-slate-400'
                      }`}
                    >
                      <Volume2 className="w-6 h-6" />
                    </button>

                    <div
                      className={`flex-1 min-h-[56px] rounded-[20px] border-2 border-b-4 px-4 font-black text-base inline-flex items-center justify-center gap-2 transition-colors ${
                        locked
                          ? 'bg-slate-300 text-slate-500 border-slate-400'
                          : mod.cycle1BtnBg
                      }`}
                    >
                      <span>
                        {pick({
                          es: 'Entrar',
                          eu: 'Sartu',
                          ca: 'Entrar',
                          gl: 'Entrar',
                        })}
                      </span>
                      {!locked && <ArrowRight className="w-5 h-5" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : activeCycle === 2 ? (
          /* ================================================================
             CICLO 2 (3º y 4º Primaria): Academia de Detectives y Aventureros
             Grid de 3-4 tarjetas de misión con etiqueta de categoría,
             barra de progreso visual de dominio y distintivo de XP/insignia.
             ================================================================ */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleModulosAlumno.map((mod) => {
              const IconComponent = mod.icono;
              const locked = isModuleLockedByPolicy(mod.id);
              const stats = mod.mathId ? progressMetrics.byMod[mod.mathId] : null;
              const doneCount = stats ? stats.completed : progressMetrics.totalCompleted;
              const totalTarget = stats ? stats.total : progressMetrics.totalMissions;
              const pct = Math.min(100, Math.round((doneCount / Math.max(1, totalTarget)) * 100));
              const xpAmount = stats ? stats.xp : progressMetrics.totalXp;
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
                  onClick={() => handleCardClick(mod)}
                  title={locked ? `${mod.titulo} · 🔒 ${lockTooltip}` : mod.titulo}
                  className={`group text-left rounded-[20px] p-4 flex flex-col justify-between gap-3.5 transition-all duration-150 border ${
                    locked
                      ? 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed opacity-75'
                      : 'bg-white border-blue-200/70 shadow-[0_4px_12px_rgba(37,99,235,0.12)] hover:-translate-y-0.5 hover:border-[#2563EB]/60 cursor-pointer'
                  }`}
                >
                  <div className="space-y-2.5 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-wide text-[#2563EB]">
                        {mod.categoria}
                      </span>
                      {locked ? (
                        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <span className="oculux-mono text-[11px] font-extrabold text-[#B45309] inline-flex items-center gap-1 shrink-0">
                          <Award className="w-3.5 h-3.5 text-[#F59E0B]" />
                          +{xpAmount} XP
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 bg-gradient-to-br ${
                          locked ? 'from-slate-300 to-slate-400' : mod.gradient
                        }`}
                      >
                        <IconComponent className="w-6 h-6" strokeWidth={2.2} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900 leading-snug group-hover:text-[#2563EB] transition-colors">
                          {mod.titulo}
                        </h3>
                        {mod.subtitulo && (
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-snug">
                            {mod.subtitulo}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="w-full space-y-1.5 pt-1 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                      <span>
                        {pick({
                          es: 'Dominio',
                          eu: 'Domeinua',
                          ca: 'Domini',
                          gl: 'Dominio',
                        })}
                      </span>
                      <span className="oculux-mono text-slate-900">
                        {doneCount}/{totalTarget}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(pct, doneCount > 0 ? 8 : 0)}%`,
                          backgroundColor: pct >= 80 ? '#10B981' : '#2563EB',
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* ================================================================
             CICLO 3 (5º y 6º Primaria): Laboratorio Cyber-Tech / E-Sports
             Grid compacto tipo panel de control (grid-cols-2 lg:grid-cols-4 gap-4)
             con estética HUD/Tech, bordes finos y tipografía monoespaciada.
             ================================================================ */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleModulosAlumno.map((mod) => {
              const IconComponent = mod.icono;
              const locked = isModuleLockedByPolicy(mod.id);
              const stats = mod.mathId ? progressMetrics.byMod[mod.mathId] : null;
              const doneCount = stats ? stats.completed : progressMetrics.totalCompleted;
              const totalTarget = stats ? stats.total : progressMetrics.totalMissions;
              const pct = Math.min(100, Math.round((doneCount / Math.max(1, totalTarget)) * 100));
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
                  onClick={() => handleCardClick(mod)}
                  title={locked ? `${mod.titulo} · 🔒 ${lockTooltip}` : mod.titulo}
                  className={`group text-left rounded-[12px] p-3.5 flex flex-col justify-between gap-3 border transition-colors cursor-pointer ${
                    locked
                      ? isDarkCycle3
                        ? 'bg-slate-900/50 border-slate-700 text-slate-500 cursor-not-allowed opacity-70'
                        : 'bg-slate-100 border-slate-300 text-slate-400 cursor-not-allowed opacity-70'
                      : isDarkCycle3
                      ? 'bg-[#1E293B] border-slate-400/25 hover:border-[#06B6D4] text-slate-100'
                      : 'bg-white border-slate-400/25 hover:border-[#06B6D4] text-slate-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${
                        locked
                          ? 'bg-slate-700/20 border-slate-500/20 text-slate-400'
                          : isDarkCycle3
                          ? 'bg-[#06B6D4]/15 border-[#06B6D4]/30 text-[#22D3EE]'
                          : 'bg-[#06B6D4]/10 border-[#06B6D4]/30 text-[#0891B2]'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" strokeWidth={2} />
                    </div>
                    {locked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <span
                        className={`oculux-mono text-[11px] font-bold ${
                          pct >= 80
                            ? 'text-[#84CC16]'
                            : isDarkCycle3
                            ? 'text-[#22D3EE]'
                            : 'text-[#0284C7]'
                        }`}
                      >
                        {String(doneCount).padStart(2, '0')}/{String(totalTarget).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full">
                    <div
                      className={`text-[11px] font-medium truncate ${
                        isDarkCycle3 ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {mod.categoria}
                    </div>
                    <h3 className="text-sm font-bold leading-snug group-hover:text-[#06B6D4] transition-colors">
                      {mod.titulo}
                    </h3>
                  </div>

                  <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-400/20">
                    <div className="flex-1 h-1.5 rounded-sm bg-slate-400/20 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.max(pct, doneCount > 0 ? 6 : 0)}%`,
                          backgroundColor: pct >= 80 ? '#84CC16' : '#06B6D4',
                        }}
                      />
                    </div>
                    <span className="oculux-mono text-[11px] font-bold text-slate-400">
                      {stats?.avgPct !== null && stats?.avgPct !== undefined ? `${stats.avgPct}%` : `${pct}%`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SECCIÓN 2: HERRAMIENTAS DEL PROFESORADO & GESTIÓN (Compactas abajo) */}
      {!isAlumno && modulosDocentes.length > 0 && (
        <div
          className={`space-y-2 pt-3 border-t ${
            isDarkCycle3 ? 'border-slate-700/80' : 'border-slate-200/80'
          }`}
        >
          <div className="flex items-center gap-2 px-1">
            <h2
              className={`text-xs font-black uppercase tracking-wider ${
                isDarkCycle3 ? 'text-slate-300 oculux-mono' : 'text-slate-700'
              }`}
            >
              {t('hub.teacherPanelBtn')}
            </h2>
          </div>

          <div
            className={`grid gap-3 ${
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
                  className={`group flex flex-col items-center justify-center p-3 gap-2 transition-all duration-150 cursor-pointer text-center ${
                    activeCycle === 1
                      ? 'rounded-[24px] min-h-[112px] bg-white border-2 border-b-4 border-indigo-200 border-b-indigo-400 text-slate-900 shadow-[0_4px_0_rgba(0,0,0,0.08)] hover:-translate-y-0.5'
                      : activeCycle === 2
                      ? 'rounded-[20px] min-h-[106px] bg-white border border-blue-200/70 text-slate-900 shadow-[0_4px_12px_rgba(37,99,235,0.10)] hover:border-[#2563EB]'
                      : isDarkCycle3
                      ? 'rounded-[12px] min-h-[96px] bg-[#1E293B] border border-slate-400/25 text-slate-100 hover:border-[#6366F1]'
                      : 'rounded-[12px] min-h-[96px] bg-white border border-slate-400/25 text-slate-900 hover:border-[#6366F1]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      activeCycle === 3
                        ? 'bg-[#6366F1]/15 text-[#6366F1]'
                        : `bg-gradient-to-br ${mod.gradient} text-white`
                    }`}
                  >
                    <IconComponent className="w-5 h-5" strokeWidth={2.2} />
                  </div>

                  <span className="text-xs sm:text-sm font-bold tracking-tight leading-snug px-1">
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
        availableStudents={availableStudents}
        trimestreActual={trimestreActual}
        activeAulaId={activeAulaId}
        onSyncWorkbookResult={onSyncWorkbookResult}
      />

      <WorkbookQrAssistantModal
        isOpen={showQrAssistant}
        onClose={() => setShowQrAssistant(false)}
        defaultCurso={cursoNorm}
        defaultModulo={authorizedMathModules[0] || 'maestro_numero'}
        defaultMissionNumber={1}
        authorizedModules={authorizedMathModules}
        currentUser={currentUser}
        availableStudents={availableStudents}
        trimestreActual={trimestreActual}
        activeAulaId={activeAulaId}
        onSyncWorkbookResult={onSyncWorkbookResult}
      />
    </div>
  );
};
