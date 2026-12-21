import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Scale,
  ArrowLeftRight,
  Ruler,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ShieldCheck,
  PieChart,
  Clock,
  RotateCcw,
  Blocks,
  MoveHorizontal,
  Grid,
} from 'lucide-react';
import { useConsoleFullscreen, useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import { Base10Workbench } from './math/Base10Workbench';
import { NumberLineWorkbench } from './math/NumberLineWorkbench';
import { GeometrySpaceWorkbench } from './math/GeometrySpaceWorkbench';
import {
  MasteryProgressBar,
  AdaptiveScaffoldPanel,
  CpaErrorScaffoldCard,
  MasterySummaryCard,
} from './math/MasterySessionUI';
import {
  ChallengeArenaShell,
  InlineVisualHintCard,
  useCycle3KeyboardShortcuts,
  useStageTheme,
} from './math/ChallengeArenaShell';
import { ResponseFormatWidget } from './math/ResponseFormatWidget';
import {
  InGameHelpBubble,
  MissionCard,
  MissionTopicIcon,
  ModuleHeader,
  resolveDetectiveTopicIcon,
} from './math/MissionCardChrome';
import {
  getDetectiveMissions,
  normalizeCursoPrimaria,
  DetectiveImposiblesMision,
  ErrorConceptualTipo,
} from '../data/math';
import {
  getMasterySettings,
  getMissionMasteryStatus,
  getStudentMathProgress,
  isMissionUnlocked,
  normalizeStudentKey,
  recordMathMissionResult,
} from '../utils/mathProgressStore';
import {
  advanceMissionQueue,
  createMissionSession,
  getMissionMasterySummary,
  requestMissionVisualHint,
  submitMissionAnswer,
  type MissionSessionState,
} from '../engine/MissionEngine';
import {
  createDetectiveChallengeGenerator,
  type DetectiveChallengePayload,
} from '../engine/ChallengeGenerator';
import { shuffleOptionsWithIndex } from '../utils/mathOptionShuffler';
import {
  applyMathOverlaysToDetectiveMissions,
  getGradeNumberFromCurso,
  mergeCustomActivitiesIntoDetectiveMissions,
  useActivityPatches,
  useApprovedCurriculumProposals,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import { useMissionAccess } from '../utils/missionAccessHelper';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { useTranslation } from '../i18n/I18nContext';
import type { SupportedLocale } from '../i18n/types';
import {
  describeClockTime,
  formatNumberLocale,
  getFractionReading,
  getMathGlossary,
} from '../i18n/mathGlossary';
import type { Usuario, GradoSemaforo, ModuloAlumnoId } from '../types/assessment';

interface DetectiveMainViewProps {
  currentUser: Usuario;
  cursoActual: string;
  availableStudents?: Usuario[];
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
  onRegistrarEvidenciaDetective?: (
    alumnoNombre: string,
    expedienteId: string,
    nota: number,
    grado: GradoSemaforo
  ) => void;
}

const TIPO_CASO_LABELS_BY_LOCALE: Record<
  SupportedLocale,
  Record<DetectiveImposiblesMision['tipoCaso'], string>
> = {
  es: {
    problema_resuelto: 'Problema Resuelto',
    noticia_datos: 'Noticia con Datos',
    afirmacion_medida: 'Afirmación de Medida',
    factura_ticket: 'Factura / Ticket',
  },
  eu: {
    problema_resuelto: 'Ebatzitako problema',
    noticia_datos: 'Datudun albistea',
    afirmacion_medida: 'Neurri-baieztapena',
    factura_ticket: 'Faktura / Tiketa',
  },
  ca: {
    problema_resuelto: 'Problema Resolt',
    noticia_datos: 'Notícia amb Dades',
    afirmacion_medida: 'Afirmació de Mesura',
    factura_ticket: 'Factura / Tiquet',
  },
  gl: {
    problema_resuelto: 'Problema Resolto',
    noticia_datos: 'Noticia con Datos',
    afirmacion_medida: 'Afirmación de Medida',
    factura_ticket: 'Factura / Tícket',
  },
};

function convertUnitsValue(value: number, fromUnit: string, toUnit: string): number | null {
  const f = fromUnit.toLowerCase();
  const t = toUnit.toLowerCase();
  if (f === t) return value;
  const factors: Record<string, number> = {
    mm: 0.001,
    cm: 0.01,
    m: 1,
    km: 1000,
    g: 1,
    kg: 1000,
    ml: 1,
    l: 1000,
    'cm³': 1,
    cm3: 1,
    min: 1,
    h: 60,
  };
  const group = (u: string) =>
    ['mm', 'cm', 'm', 'km'].includes(u)
      ? 'len'
      : ['g', 'kg'].includes(u)
      ? 'mass'
      : ['ml', 'l', 'cm³', 'cm3'].includes(u)
      ? 'vol'
      : ['min', 'h'].includes(u)
      ? 'time'
      : null;

  const g1 = group(f);
  const g2 = group(t);
  if (!g1 || g1 !== g2) return null;
  return (value * factors[f]) / factors[t];
}

export const DetectiveMainView: React.FC<DetectiveMainViewProps> = ({
  currentUser,
  cursoActual,
  availableStudents = [],
  allowedStudentModules,
  allowedCourses,
  schoolName,
  classroomName,
  onRegistrarEvidenciaDetective,
}) => {
  const { locale, t, pick } = useTranslation();
  const glossary = useMemo(() => getMathGlossary(locale), [locale]);
  const tipoCasoLabels = TIPO_CASO_LABELS_BY_LOCALE[locale] || TIPO_CASO_LABELS_BY_LOCALE.es;

  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser.curso);
  const isDocente = currentUser.rol !== 'alumno';
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);

  const { approvedProposals: detectiveProposals } =
    useApprovedCurriculumProposals('manipulativos_cpa');
  const { activityPatches } = useActivityPatches();
  const { customActivities: customManipulativos } = useCustomActivities(
    'manipulativos',
    getGradeNumberFromCurso(cursoNorm),
    true
  );
  const { getAvailability: getMissionAvailability } = useMissionAccess({
    classId: currentUser?.aulaId,
    grade: getGradeNumberFromCurso(cursoNorm),
  });
  const misiones = useMemo(
    () =>
      mergeCustomActivitiesIntoDetectiveMissions(
        applyMathOverlaysToDetectiveMissions(
          getDetectiveMissions(cursoNorm, locale),
          cursoNorm,
          detectiveProposals,
          activityPatches,
          locale
        ),
        cursoNorm,
        customManipulativos,
        { currentLang: locale }
      ),
    [cursoNorm, locale, detectiveProposals, activityPatches, customManipulativos]
  );
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [vista, setVista] = useState<'mapa' | 'investigacion'>('mapa');

  const [session, setSession] = useState<MissionSessionState<DetectiveChallengePayload> | null>(null);

  // Herramientas de verificación en pantalla (construidas por el alumno, sin penalización)
  const [activeTool, setActiveTool] = useState<
    | 'balanza_logica'
    | 'conversor_unidades'
    | 'comprobador_magnitudes'
    | 'fracciones_pizzas'
    | 'reloj_tiempo'
    | 'bloques_base10'
    | 'recta_numerica'
    | 'plano_espacio'
  >('balanza_logica');
  const [balanzaTestVal, setBalanzaTestVal] = useState<number>(0);
  const [convValue, setConvValue] = useState<number>(100);
  const [convFrom, setConvFrom] = useState<string>('cm');
  const [convTo, setConvTo] = useState<string>('m');
  // Constructor libre de fracciones y números mixtos (pizzas)
  const [fracDen, setFracDen] = useState<number>(4);
  const [fracEnteros, setFracEnteros] = useState<number>(0);
  const [fracNumA, setFracNumA] = useState<number>(0);
  const [fracNumB, setFracNumB] = useState<number>(0);
  // Constructor libre de reloj e intervalos de tiempo
  const [clockStartH, setClockStartH] = useState<number>(10);
  const [clockStartM, setClockStartM] = useState<number>(0);
  const [clockDurMin, setClockDurMin] = useState<number>(30);

  // Dictamen del alumno
  const [verdictChoice, setVerdictChoice] = useState<boolean | null>(null);
  const [justifIdx, setJustifIdx] = useState<number | null>(null);
  const [structuredJustifCorrect, setStructuredJustifCorrect] = useState<boolean | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  const [vistaDocente, setVistaDocente] = useState<boolean>(false);
  const [visualHintManual, setVisualHintManual] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  const { activeCycle, isDarkStage } = useStageTheme(cursoNorm);
  const inExecution = vista === 'investigacion' && !(vistaDocente && isDocente);
  useConsoleFullscreen(inExecution);

  const [workModeConfig, setWorkModeConfig] = useState<WorkModeConfig>(() => ({
    modo: 'individual',
    pilotoId: currentUser.id,
    pilotoNombre: getPublicStudentAlias(currentUser),
  }));

  const studentProgress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, progressTick]
  );

  const activeMission: DetectiveImposiblesMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createDetectiveChallengeGenerator(activeMission),
    [activeMission]
  );

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const activeCaso = currentEntry?.challenge.payload.caso || activeMission;

  const detectiveTip = useMemo(() => {
    switch (activeCaso.herramientaRecomendada) {
      case 'balanza_logica':
        return pick({
          es: 'Comprueba en la Balanza Lógica si ambos lados coinciden con los números del caso.',
          eu: 'Egiaztatu Balantza Logikoan bi aldeak kasuko zenbakiekin bat datozen.',
          ca: 'Comprova a la Balança Lògica si tots dos costats coincideixen amb les dades del cas.',
          gl: 'Comproba na Balanza Lóxica se ambos lados coinciden cos datos do caso.',
        });
      case 'conversor_unidades':
        return pick({
          es: 'Pasa todas las cantidades a la misma unidad en el Conversor antes de decidir.',
          eu: 'Bihurtu neurri guztiak unitate berera Bihurtzailean erabaki aurretik.',
          ca: 'Passa totes les quantitats a la mateixa unitat al Conversor abans de decidir.',
          gl: 'Pasa todas as cantidades á mesma unidade no Conversor antes de decidir.',
        });
      case 'comprobador_magnitudes':
        return pick({
          es: 'Compara esta medida con objetos reales que conoces (puerta, botella, mano…).',
          eu: 'Alderatu neurri hau ezagutzen dituzun objektu errealekin (atea, botila, eskua…).',
          ca: 'Compara aquesta mesura amb objectes reals coneguts (porta, ampolla, mà…).',
          gl: 'Compara esta medida con obxectos reais coñecidos (porta, botella, man…).',
        });
      default:
        return pick({
          es: 'Fíjate bien en los números y unidades: ¿podría ocurrir en la vida real?',
          eu: 'Begiratu arretaz zenbaki eta unitateei: gerta al daiteke bizitza errealean?',
          ca: 'Fixa’t bé en els números i les unitats: podria passar a la vida real?',
          gl: 'Fíxate ben nos números e nas unidades: podería ocorrer na vida real?',
        });
    }
  }, [activeCaso.herramientaRecomendada, pick]);

  const syncToolsToCase = (caso: DetectiveImposiblesMision) => {
    setActiveTool(caso.herramientaRecomendada);
    setBalanzaTestVal(caso.datosParaHerramienta.ladoIzq ?? 10);
    setConvValue(caso.datosParaHerramienta.valorOriginal ?? 100);
    setConvFrom(caso.datosParaHerramienta.unidadOriginal || 'cm');
    setConvTo(caso.datosParaHerramienta.unidadDestino || 'm');
    // Reiniciar constructores libres en estado neutro para que el alumno cree su apoyo visual
    setFracDen(4);
    setFracEnteros(0);
    setFracNumA(0);
    setFracNumB(0);
    setClockStartH(10);
    setClockStartM(0);
    setClockDurMin(30);
    setVerdictChoice(null);
    setJustifIdx(null);
    setStructuredJustifCorrect(null);
    setVisualHintManual(false);
    setSubmitted(false);
  };

  const shuffledJustif = useMemo(
    () =>
      shuffleOptionsWithIndex(
        activeCaso.justificacionOpciones,
        activeCaso.justificacionCorrectaIndex,
        `${studentKey}_${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`
      ),
    [activeCaso, studentKey, activeMission.id, currentEntry?.entryId, attemptCount]
  );

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocente,
    onToggleTeacherView: () => setVistaDocente((v) => !v),
    canPrint: true,
    printTooltip: pick({
      es: 'Imprimir informe de investigación de Detective de Imposibles',
      eu: 'Ezinezkoen Detektibearen ikerketa-txostena inprimatu',
      ca: 'Imprimir informe d’investigació de Detectiu d’Impossibles',
      gl: 'Imprimir informe de investigación de Detective de Imposibles',
    }),
    onOpenPrint: () => setShowPrintModal(true),
  });

  const launchSession = (m: DetectiveImposiblesMision, focusErrors?: ErrorConceptualTipo[]) => {
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createDetectiveChallengeGenerator(m);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(m.numero);
    const newSession = createMissionSession(gen, {
      retosPorMision: settings.retosPorMision,
      porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
      focusErrors,
      seedOffset: nextAttempt * 19,
    });
    setSession(newSession);
    setVista('investigacion');
    recordedRef.current = false;
    startTimeRef.current = Date.now();
    if (newSession.queue[0]) {
      syncToolsToCase(newSession.queue[0].challenge.payload.caso);
    }
  };

  const handleRequestHint = () => {
    setSession((prev) => (prev ? requestMissionVisualHint(prev) : prev));
  };

  const isVisualHintOpen = Boolean(
    session &&
      !session.completed &&
      (visualHintManual ||
        session.adaptive.scaffoldingLevel === 1 ||
        session.adaptive.currentHintUsed)
  );

  const handleToggleVisualHint = () => {
    if (!session || session.completed) return;
    if (!session.adaptive.currentHintUsed && session.adaptive.scaffoldingLevel !== 1 && !submitted) {
      handleRequestHint();
    }
    setVisualHintManual((v) => !v);
  };

  const activeDetectiveFormat = activeCaso.overlayPatch?.responseFormat;
  const usesDetectiveStructured = Boolean(
    activeDetectiveFormat &&
      activeDetectiveFormat.format !== 'multiple_choice' &&
      !currentEntry?.isRetry
  );

  const handleSubmitVerdict = () => {
    const justifReady = usesDetectiveStructured
      ? structuredJustifCorrect !== null
      : justifIdx !== null;
    if (verdictChoice === null || !justifReady || !session || !currentEntry) return;
    const okVerdict = verdictChoice === activeCaso.esPosible;
    const okJustif = usesDetectiveStructured
      ? Boolean(structuredJustifCorrect)
      : justifIdx === shuffledJustif.correctIndex;
    const fullOk = okVerdict && okJustif;

    setSubmitted(true);
    if (fullOk) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, fullOk, activeCaso.errorAsociado) : prev
    );
  };

  const handleNextCase = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);

    if (!nextState.completed && nextState.queue[nextState.currentIndex]) {
      syncToolsToCase(nextState.queue[nextState.currentIndex].challenge.payload.caso);
      return;
    }

    if (nextState.completed && !recordedRef.current) {
      recordedRef.current = true;
      const summary = getMissionMasterySummary(nextState);
      const duracionSegundos = Math.max(15, Math.round((Date.now() - startTimeRef.current) / 1000));

      recordMathMissionResult({
        alumnoId: currentUser.id,
        alumnoNombre: getPublicStudentAlias(currentUser),
        colegioId: currentUser.colegioId,
        aulaId: currentUser.aulaId,
        curso: cursoNorm,
        modulo: 'detective_imposibles',
        misionNumero: activeMission.numero,
        tituloMision: activeMission.titulo,
        modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
        aciertos: summary.totalCorrect,
        total: Math.max(1, summary.totalAttempts),
        duracionSegundos,
        erroresConceptuales: summary.errorsDetected,
        erroresSinCorregir: summary.uncorrectedErrors,
        estadoDominio: summary.estadoDominio,
        adaptiveBreakdown: summary.adaptiveBreakdown,
        adaptiveGrading: summary.adaptiveGrading,
        fastMasteryEarned: summary.fastMasteryEarned,
        stuckInLevel1: summary.stuckInLevel1,
      });
      setProgressTick((t) => t + 1);

      if (onRegistrarEvidenciaDetective) {
        const grado: GradoSemaforo = summary.mastered
          ? 'Verde'
          : summary.accuracyPct >= 60
          ? 'Amarillo'
          : summary.accuracyPct >= 40
          ? 'Naranja'
          : 'Rojo';
        onRegistrarEvidenciaDetective(
          `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
          activeMission.id,
          Math.round((summary.accuracyPct / 100) * 10),
          grado
        );
      }

      if (summary.mastered) {
        gameAudio.playFanfare();
        lanzarConfeti();
      }
    }
  };

  const convertedResult = convertUnitsValue(convValue, convFrom, convTo);
  const balanzaRight = activeCaso.datosParaHerramienta.ladoDer ?? 10;
  const balanzaDiff = balanzaTestVal - balanzaRight;
  const tiltDeg = Math.max(-14, Math.min(14, balanzaDiff === 0 ? 0 : balanzaDiff > 0 ? -10 : 10));

  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  useCycle3KeyboardShortcuts({
    enabled: Boolean(
      inExecution && session && !session.completed && activeCycle === 3
    ),
    optionCount: shuffledJustif.options.length,
    answered: submitted,
    onSelectOption: (idx) => {
      if (submitted) return;
      gameAudio.playPop();
      setJustifIdx(idx);
    },
    onNext: handleNextCase,
  });

  const renderToolWorkbench = () => (
    <div className="rounded-2xl bg-slate-950 border border-slate-800 p-3 text-white space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-300">
          {pick({
            es: 'Mesa de Herramientas Propias',
            eu: 'Tresna propioen mahaia',
            ca: 'Taula d’Eines Pròpies',
            gl: 'Mesa de Ferramentas Propias',
          })}
        </span>
        <span className="text-[10px] text-emerald-300 font-semibold">
          {t('mastery.selfToolHint')}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          {
            id: 'balanza_logica',
            label: pick({
              es: 'Balanza Lógica',
              eu: 'Balantza Logikoa',
              ca: 'Balança Lògica',
              gl: 'Balaza Lóxica',
            }),
            icon: Scale,
          },
          {
            id: 'conversor_unidades',
            label: pick({
              es: 'Conversor',
              eu: 'Bihurtzailea',
              ca: 'Conversor',
              gl: 'Conversor',
            }),
            icon: ArrowLeftRight,
          },
          {
            id: 'comprobador_magnitudes',
            label: t('mastery.tools.magnitudes'),
            icon: Ruler,
          },
          {
            id: 'fracciones_pizzas',
            label: t('mastery.tools.fractions'),
            icon: PieChart,
          },
          {
            id: 'bloques_base10',
            label: t('mastery.tools.base10'),
            icon: Blocks,
          },
          {
            id: 'recta_numerica',
            label: glossary.rectaOperaciones.rectaNumerica,
            icon: MoveHorizontal,
          },
          {
            id: 'plano_espacio',
            label: t('mastery.tools.geometrySpace'),
            icon: Grid,
          },
          {
            id: 'reloj_tiempo',
            label: pick({
              es: 'Reloj / Tiempo',
              eu: 'Erlojua / Denbora',
              ca: 'Rellotge / Temps',
              gl: 'Reloxo / Tempo',
            }),
            icon: Clock,
          },
        ].map((tool) => {
          const Icon = tool.icon;
          const active = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id as typeof activeTool)}
              title={tool.label}
              aria-label={tool.label}
              className={`min-h-[34px] min-w-[38px] px-2.5 py-1.5 rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                active
                  ? 'bg-rose-600 border-rose-400 text-white shadow'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      {activeTool === 'balanza_logica' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-cyan-300">
              {activeCaso.datosParaHerramienta.ladoIzqLabel ||
                pick({ es: 'Lado A', eu: 'A aldea', ca: 'Costat A', gl: 'Lado A' })}
              : {formatNumberLocale(balanzaTestVal, locale)}
            </span>
            <span className="text-amber-300">
              {activeCaso.datosParaHerramienta.ladoDerLabel ||
                pick({ es: 'Lado B', eu: 'B aldea', ca: 'Costat B', gl: 'Lado B' })}
              : {formatNumberLocale(balanzaRight, locale)}
            </span>
          </div>
          <svg viewBox="0 0 260 95" className="w-full h-20">
            <polygon points="130,85 116,95 144,95" fill="#475569" />
            <line x1={130} y1={42} x2={130} y2={85} stroke="#64748b" strokeWidth={4} />
            <g transform={`rotate(${tiltDeg} 130 42)`}>
              <line x1={35} y1={42} x2={225} y2={42} stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" />
              <rect x={22} y={18} width={54} height={22} rx={6} fill="#0284c7" />
              <text x={49} y={33} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                {balanzaTestVal}
              </text>
              <rect x={184} y={18} width={54} height={22} rx={6} fill="#d97706" />
              <text x={211} y={33} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                {balanzaRight}
              </text>
            </g>
          </svg>
          <input
            type="range"
            min={0}
            max={Math.max(20, (activeCaso.datosParaHerramienta.ladoIzq ?? 10) * 2)}
            step={0.5}
            value={balanzaTestVal}
            onChange={(e) => setBalanzaTestVal(Number(e.target.value))}
            aria-label={pick({
              es: 'Ajusta la cantidad de prueba en la balanza',
              eu: 'Doitu balantzako proba-kopurua',
              ca: 'Ajusta la quantitat de prova a la balança',
              gl: 'Axusta a cantidade de proba na balanza',
            })}
            className="w-full accent-rose-500"
          />
          <div className="text-xs font-bold text-center text-slate-200">
            {Math.abs(balanzaDiff) < 0.01
              ? pick({
                  es: 'Equilibrio exacto: ambos lados coinciden.',
                  eu: 'Oreka zehatza: bi aldeak bat datoz.',
                  ca: 'Equilibri exacte: tots dos costats coincideixen.',
                  gl: 'Equilibrio exacto: ambos lados coinciden.',
                })
              : balanzaDiff > 0
              ? pick({
                  es: `El lado izquierdo supera al derecho por ${formatNumberLocale(balanzaDiff, locale)}.`,
                  eu: `Ezkerreko aldea eskuinekoa baino ${formatNumberLocale(balanzaDiff, locale)} handiagoa da.`,
                  ca: `El costat esquerre supera el dret per ${formatNumberLocale(balanzaDiff, locale)}.`,
                  gl: `O lado esquerdo supera o dereito por ${formatNumberLocale(balanzaDiff, locale)}.`,
                })
              : pick({
                  es: `Faltan ${formatNumberLocale(Math.abs(balanzaDiff), locale)} para equilibrar.`,
                  eu: `${formatNumberLocale(Math.abs(balanzaDiff), locale)} falta dira orekatzeko.`,
                  ca: `Falten ${formatNumberLocale(Math.abs(balanzaDiff), locale)} per equilibrar.`,
                  gl: `Faltan ${formatNumberLocale(Math.abs(balanzaDiff), locale)} para equilibrar.`,
                })}
          </div>
        </div>
      )}

      {activeTool === 'conversor_unidades' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {pick({ es: 'Cantidad', eu: 'Kopurua', ca: 'Quantitat', gl: 'Cantidade' })}
              </label>
              <input
                type="number"
                value={convValue}
                onChange={(e) => setConvValue(Number(e.target.value) || 0)}
                className="w-full min-h-[34px] px-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {pick({ es: 'De', eu: 'Nondik', ca: 'De', gl: 'De' })}
              </label>
              <select
                value={convFrom}
                onChange={(e) => setConvFrom(e.target.value)}
                className="w-full min-h-[34px] px-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white"
              >
                {['mm', 'cm', 'm', 'km', 'g', 'kg', 'mL', 'L', 'cm³', 'min', 'h'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block mb-0.5">
                {pick({ es: 'A', eu: 'Nora', ca: 'A', gl: 'A' })}
              </label>
              <select
                value={convTo}
                onChange={(e) => setConvTo(e.target.value)}
                className="w-full min-h-[34px] px-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white"
              >
                {['mm', 'cm', 'm', 'km', 'g', 'kg', 'mL', 'L', 'cm³', 'min', 'h'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-center font-mono font-black text-xs text-cyan-300">
            {convertedResult !== null
              ? `${formatNumberLocale(convValue, locale)} ${convFrom} = ${formatNumberLocale(convertedResult, locale, 4)} ${convTo}`
              : pick({
                  es: 'Selecciona dos unidades de la misma magnitud.',
                  eu: 'Aukeratu magnitude bereko bi unitate.',
                  ca: 'Selecciona dues unitats de la mateixa magnitud.',
                  gl: 'Selecciona dúas unidades da mesma magnitude.',
                })}
          </div>
        </div>
      )}

      {activeTool === 'comprobador_magnitudes' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-1.5">
          <div className="text-[11px] font-black uppercase text-emerald-300">
            {pick({
              es: 'Referente Real de Contraste',
              eu: 'Benetako erreferentea',
              ca: 'Referent Real de Contrast',
              gl: 'Referente Real de Contraste',
            })}
          </div>
          <p className="text-xs font-bold text-white">
            {activeCaso.datosParaHerramienta.referenciaReal ||
              pick({
                es: 'Contrasta el orden de magnitud con referentes cotidianos (una puerta ≈ 2 m, 1 L agua ≈ 1 kg).',
                eu: 'Alderatu neurriaren tamaina eguneroko erreferenteekin (ate bat ≈ 2 m, 1 L ur ≈ 1 kg).',
                ca: 'Contrasta l’ordre de magnitud amb referents quotidians (una porta ≈ 2 m, 1 L d’aigua ≈ 1 kg).',
                gl: 'Contrasta a orde de magnitude con referentes cotiáns (unha porta ≈ 2 m, 1 L de auga ≈ 1 kg).',
              })}
          </p>
        </div>
      )}

      {activeTool === 'fracciones_pizzas' && (() => {
        const enterosSlices = fracEnteros * fracDen;
        const totalShaded = enterosSlices + fracNumA + fracNumB;
        const pizzasCount = Math.max(1, Math.min(4, Math.ceil(Math.max(1, totalShaded) / fracDen)));
        const wholeCount = Math.floor(totalShaded / fracDen);
        const remainder = totalShaded % fracDen;
        const pct = Math.round((totalShaded / fracDen) * 1000) / 10;

        return (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300">
                {glossary.rectaOperaciones.fraccion} · {totalShaded}/{fracDen} ({formatNumberLocale(pct, locale, 1)}%)
              </span>
              <button
                type="button"
                onClick={() => {
                  setFracEnteros(0);
                  setFracNumA(0);
                  setFracNumB(0);
                }}
                aria-label={pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}
                className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono font-black">
              <div className="bg-slate-950 rounded-lg p-1.5 text-center">
                <span className="text-[9px] text-slate-400 block">Den</span>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setFracDen((d) => Math.max(2, d - 1))} className="px-1 cursor-pointer">−</button>
                  <span>{fracDen}</span>
                  <button type="button" onClick={() => setFracDen((d) => Math.min(12, d + 1))} className="px-1 cursor-pointer">+</button>
                </div>
              </div>
              <div className="bg-slate-950 rounded-lg p-1.5 text-center">
                <span className="text-[9px] text-emerald-300 block">Ent</span>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setFracEnteros((e) => Math.max(0, e - 1))} className="px-1 cursor-pointer">−</button>
                  <span className="text-emerald-300">{fracEnteros}</span>
                  <button type="button" onClick={() => setFracEnteros((e) => Math.min(4, e + 1))} className="px-1 cursor-pointer">+</button>
                </div>
              </div>
              <div className="bg-slate-950 rounded-lg p-1.5 text-center">
                <span className="text-[9px] text-cyan-300 block">Num A</span>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setFracNumA((a) => Math.max(0, a - 1))} className="px-1 cursor-pointer">−</button>
                  <span className="text-cyan-300">{fracNumA}</span>
                  <button type="button" onClick={() => setFracNumA((a) => Math.min(24, a + 1))} className="px-1 cursor-pointer">+</button>
                </div>
              </div>
              <div className="bg-slate-950 rounded-lg p-1.5 text-center">
                <span className="text-[9px] text-amber-300 block">Num B</span>
                <div className="flex items-center justify-between">
                  <button type="button" onClick={() => setFracNumB((b) => Math.max(0, b - 1))} className="px-1 cursor-pointer">−</button>
                  <span className="text-amber-300">{fracNumB}</span>
                  <button type="button" onClick={() => setFracNumB((b) => Math.min(16, b + 1))} className="px-1 cursor-pointer">+</button>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {Array.from({ length: pizzasCount }).map((_, pIdx) => (
                <svg key={pIdx} viewBox="0 0 100 100" className="w-16 h-16">
                  {Array.from({ length: fracDen }).map((__, sIdx) => {
                    const globalIdx = pIdx * fracDen + sIdx;
                    const startA = (sIdx / fracDen) * 2 * Math.PI - Math.PI / 2;
                    const endA = ((sIdx + 1) / fracDen) * 2 * Math.PI - Math.PI / 2;
                    const x1 = 50 + 44 * Math.cos(startA);
                    const y1 = 50 + 44 * Math.sin(startA);
                    const x2 = 50 + 44 * Math.cos(endA);
                    const y2 = 50 + 44 * Math.sin(endA);
                    const largeArc = endA - startA > Math.PI ? 1 : 0;
                    const dPath = `M 50 50 L ${x1} ${y1} A 44 44 0 ${largeArc} 1 ${x2} ${y2} Z`;
                    let fill = '#0f172a';
                    if (globalIdx < enterosSlices) fill = '#10b981';
                    else if (globalIdx < enterosSlices + fracNumA) fill = '#0ea5e9';
                    else if (globalIdx < totalShaded) fill = '#f59e0b';
                    return (
                      <path
                        key={sIdx}
                        d={dPath}
                        fill={fill}
                        stroke="#334155"
                        strokeWidth={1.6}
                        className="cursor-pointer"
                        onClick={() => {
                          if (globalIdx >= totalShaded) setFracNumA((a) => Math.min(24, a + 1));
                          else if (globalIdx >= enterosSlices && fracNumA > 0) setFracNumA((a) => Math.max(0, a - 1));
                        }}
                      />
                    );
                  })}
                  <circle cx={50} cy={50} r={44} fill="none" stroke="#64748b" strokeWidth={2} />
                </svg>
              ))}
            </div>
            <div className="text-[11px] font-mono text-center text-cyan-300">
              {getFractionReading(totalShaded, fracDen, locale)} ·{' '}
              {wholeCount > 0 && remainder > 0
                ? t('cpa.fractions.improperNote', { whole: wholeCount, num: remainder, den: fracDen })
                : `${wholeCount} ${pick({ es: 'enteros', eu: 'oso', ca: 'sencers', gl: 'enteiros' })}`}
            </div>
          </div>
        );
      })()}

      {activeTool === 'reloj_tiempo' && (() => {
        const totalMin = clockStartH * 60 + clockStartM + clockDurMin;
        const endH = Math.floor(totalMin / 60) % 24;
        const endM = totalMin % 60;
        const startLabel = `${String(clockStartH).padStart(2, '0')}:${String(clockStartM).padStart(2, '0')}`;
        const endLabel = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
        const minAngle = (endM / 60) * 360;
        const hourAngle = ((endH % 12) / 12) * 360 + (endM / 60) * 30;
        return (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 block">{t('cpa.clock.hours')}</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={clockStartH}
                  onChange={(e) => setClockStartH(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
                  className="w-full min-h-[32px] px-2 rounded-lg bg-slate-950 border border-slate-700 font-mono font-bold text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">{t('cpa.clock.minutes')}</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  step={5}
                  value={clockStartM}
                  onChange={(e) => setClockStartM(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                  className="w-full min-h-[32px] px-2 rounded-lg bg-slate-950 border border-slate-700 font-mono font-bold text-white"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">+ min</label>
                <input
                  type="number"
                  min={0}
                  max={360}
                  step={5}
                  value={clockDurMin}
                  onChange={(e) => setClockDurMin(Math.max(0, Math.min(360, Number(e.target.value) || 0)))}
                  className="w-full min-h-[32px] px-2 rounded-lg bg-slate-950 border border-slate-700 font-mono font-bold text-white"
                />
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
              <svg viewBox="0 0 100 100" className="w-12 h-12 shrink-0">
                <circle cx={50} cy={50} r={44} fill="#0f172a" stroke="#38bdf8" strokeWidth={3} />
                <line x1={50} y1={50} x2={50 + 23 * Math.sin((hourAngle * Math.PI) / 180)} y2={50 - 23 * Math.cos((hourAngle * Math.PI) / 180)} stroke="#fbbf24" strokeWidth={3.5} strokeLinecap="round" />
                <line x1={50} y1={50} x2={50 + 34 * Math.sin((minAngle * Math.PI) / 180)} y2={50 - 34 * Math.cos((minAngle * Math.PI) / 180)} stroke="#38bdf8" strokeWidth={2} strokeLinecap="round" />
                <circle cx={50} cy={50} r={3} fill="#ffffff" />
              </svg>
              <div className="font-mono text-xs">
                <div className="text-slate-300">{startLabel} + {clockDurMin} min</div>
                <div className="text-sm font-black text-emerald-300">
                  {endLabel} ({describeClockTime(endH % 12 || 12, endM, locale)})
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {activeTool === 'bloques_base10' && (
        <Base10Workbench
          resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
          iconOnlyActions
        />
      )}
      {activeTool === 'recta_numerica' && (
        <NumberLineWorkbench
          resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
          iconOnlyActions
        />
      )}
      {activeTool === 'plano_espacio' && (
        <GeometrySpaceWorkbench
          resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
          iconOnlyActions
        />
      )}
    </div>
  );

  if (inExecution) {
    return (
      <>
        <ChallengeArenaShell
          curso={cursoNorm}
          backLabel={pick({
            es: 'Tablón de Casos',
            eu: 'Kasu-ohola',
            ca: 'Tauler de Casos',
            gl: 'Taboleiro de Casos',
          })}
          onBack={() => setVista('mapa')}
          session={session}
          extraHudLeft={
            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold truncate max-w-[200px]"
              style={{ color: 'var(--stage-text)' }}
            >
              <span>
                M{activeMission.numero} · {activeCaso.titulo}
              </span>
            </span>
          }
          hasVisualHint={Boolean(
            session && !session.completed && currentEntry?.challenge.cpaScaffold
          )}
          isVisualHintOpen={isVisualHintOpen}
          onToggleVisualHint={handleToggleVisualHint}
        >
          {session && !session.completed && currentEntry ? (
            <div className="flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 flex-1 min-h-0 overflow-hidden">
              {/* ZONA IZQUIERDA: Declaración del caso + Apoyo visual + Mesa de herramientas */}
              <div className="md:col-span-6 oculux-stage-card p-3 sm:p-4 flex flex-col justify-between gap-2 min-h-0 overflow-y-auto max-h-[36dvh] md:max-h-full shrink-0 md:shrink">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-black uppercase tracking-wider"
                      style={{ color: 'var(--stage-accent)' }}
                    >
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Caso de Refuerzo Forense',
                            eu: 'Indartze-kasu forentsea',
                            ca: 'Cas de Reforç Forense',
                            gl: 'Caso de Reforzo Forense',
                          })
                        : `${tipoCasoLabels[activeCaso.tipoCaso]} · M${activeMission.numero}/12`}
                    </span>
                    <span
                      className="text-[11px] font-mono font-bold"
                      style={{ color: 'var(--stage-muted)' }}
                    >
                      #{session.currentIndex + 1}
                    </span>
                  </div>

                  <p
                    className="font-extrabold leading-snug"
                    style={{ fontSize: 'clamp(0.95rem, 1.55vw, 1.18rem)' }}
                  >
                    {activeCaso.textoCaso}
                  </p>

                  <InGameHelpBubble
                    tip={detectiveTip}
                    cycle={activeCycle}
                    isDarkStage={isDarkStage}
                    compact
                  />

                  {renderToolWorkbench()}
                </div>

                <InlineVisualHintCard
                  open={isVisualHintOpen}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  onClose={() => setVisualHintManual(false)}
                />
              </div>

              {/* ZONA DERECHA: Dictamen POSIBLE / IMPOSIBLE + Justificación + Feedback */}
              <div className="md:col-span-6 oculux-stage-card p-3 sm:p-4 flex-1 md:flex-initial flex flex-col justify-between gap-2 min-h-0 overflow-hidden">
                {!submitted ? (
                  <>
                    <div className="space-y-2 shrink-0">
                      <span
                        className="text-xs font-black uppercase tracking-wider block"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        1. {t('detective.verdictQuestion')}
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setVerdictChoice(true);
                          }}
                          className={`oculux-stage-option min-h-[50px] rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer ${
                            verdictChoice === true
                              ? 'bg-emerald-500/20 border-emerald-500 ring-2 ring-emerald-500 text-emerald-500'
                              : ''
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{pick({ es: 'POSIBLE', eu: 'POSIBLEA', ca: 'POSSIBLE', gl: 'POSIBLE' })}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setVerdictChoice(false);
                          }}
                          className={`oculux-stage-option min-h-[50px] rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer ${
                            verdictChoice === false
                              ? 'bg-rose-500/20 border-rose-500 ring-2 ring-rose-500 text-rose-500'
                              : ''
                          }`}
                        >
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>{pick({ es: 'IMPOSIBLE', eu: 'EZINEZKOA', ca: 'IMPOSSIBLE', gl: 'IMPOSIBLE' })}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2 flex flex-col justify-center">
                      <span
                        className="text-xs font-black uppercase tracking-wider block"
                        style={{ color: 'var(--stage-accent)' }}
                      >
                        2. {t('detective.justifyPrompt')}
                      </span>
                      {usesDetectiveStructured && activeDetectiveFormat ? (
                        <ResponseFormatWidget
                          key={`${activeCaso.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                          responseFormat={activeDetectiveFormat}
                          seed={`${studentKey}_${activeCaso.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                          answered={submitted}
                          onAnswer={(ok) => {
                            setStructuredJustifCorrect(ok);
                            setJustifIdx(0);
                          }}
                          compact
                        />
                      ) : (
                      <div className="grid grid-cols-1 gap-2">
                        {shuffledJustif.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              gameAudio.playPop();
                              setJustifIdx(idx);
                            }}
                            className={`oculux-stage-option min-h-[44px] px-3.5 py-2.5 rounded-2xl text-left text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-between gap-2 ${
                              justifIdx === idx
                                ? 'bg-indigo-500/20 border-indigo-500 ring-2 ring-indigo-500'
                                : ''
                            }`}
                          >
                            <span>{opt}</span>
                            {activeCycle === 3 && (
                              <span
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-current opacity-60 shrink-0"
                                aria-hidden="true"
                              >
                                {idx + 1}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                      )}
                    </div>

                    <div className="flex justify-end shrink-0">
                      <button
                        type="button"
                        disabled={
                          verdictChoice === null ||
                          (usesDetectiveStructured ? structuredJustifCorrect === null : justifIdx === null)
                        }
                        onClick={handleSubmitVerdict}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 active:translate-y-0.5 disabled:opacity-40 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-transform"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {pick({
                            es: 'Firmar Dictamen',
                            eu: 'Ebazpena sinatu',
                            ca: 'Signar Dictamen',
                            gl: 'Asinar Ditame',
                          })}
                        </span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="my-auto">
                    <CpaErrorScaffoldCard
                      compact
                      isCorrect={Boolean(session.lastAnswerCorrect)}
                      explanation={`${pick({
                        es: 'Dictamen oficial',
                        eu: 'Ebazpen ofiziala',
                        ca: 'Dictamen oficial',
                        gl: 'Ditame oficial',
                      })}: ${
                        activeCaso.esPosible
                          ? pick({ es: 'POSIBLE', eu: 'POSIBLEA', ca: 'POSSIBLE', gl: 'POSIBLE' })
                          : pick({ es: 'IMPOSIBLE', eu: 'EZINEZKOA', ca: 'IMPOSSIBLE', gl: 'IMPOSIBLE' })
                      }. ${activeCaso.explicacionExperta}`}
                      scaffold={currentEntry.challenge.cpaScaffold}
                      requeuedVariant={session.lastRequeuedVariant}
                      onNext={handleNextCase}
                      nextLabel={
                        session.currentIndex + 1 < session.queue.length
                          ? pick({
                              es: 'Siguiente caso',
                              eu: 'Hurrengo kasua',
                              ca: 'Següent cas',
                              gl: 'Seguinte caso',
                            })
                          : pick({
                              es: 'Ver balance forense',
                              eu: 'Balantze forentsea ikusi',
                              ca: 'Veure balanç forense',
                              gl: 'Ver balance forense',
                            })
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            summary && (
              <MasterySummaryCard
                summary={summary}
                tituloMision={activeMission.titulo}
                hasNextMission={Boolean(nextMissionObj)}
                onPracticeFocused={(errs) => launchSession(activeMission, errs)}
                onReplayFresh={() => launchSession(activeMission)}
                onNextMission={
                  nextMissionObj ? () => launchSession(nextMissionObj) : undefined
                }
                onBackToMap={() => setVista('mapa')}
              />
            )
          )}
        </ChallengeArenaShell>

        <CoEvaluationModal
          isOpen={showCoEvalModal}
          onClose={() => setShowCoEvalModal(false)}
          pilotoNombre={workModeConfig.pilotoNombre}
          copilotoNombre={
            workModeConfig.copilotoNombre ||
            pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
          }
          miembros={workModeConfig.miembros}
          onConfirmEvaluation={() => {
            gameAudio.playFanfare();
          }}
        />
      </>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <WorkModeSelector
        currentModeConfig={workModeConfig}
        onModeConfigChange={setWorkModeConfig}
        availableStudents={availableStudents}
        hideStudentPii={currentUser.rol === 'alumno'}
        onOpenCoEvaluation={() => setShowCoEvalModal(true)}
      />

      {vistaDocente && isDocente && (
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      )}

      {vista === 'mapa' ? (
        <div className="space-y-4">
          <ModuleHeader
            title={pick({
              es: 'Detective de Imposibles',
              eu: 'Ezinezkoen Detektibea',
              ca: 'Detectiu d’Impossibles',
              gl: 'Detective de Imposibles',
            })}
            icon={<Search className="w-5 h-5" />}
            accent="red"
            completedCount={studentProgress.completedByModule.detective_imposibles.length}
            isDarkStage={isDarkStage}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {misiones.map((m) => {
              const mKey = `detective_imposibles_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const status = getMissionMasteryStatus(studentProgress, 'detective_imposibles', m.numero);
              const unlocked =
                Boolean(m.isCustomActivity) ||
                isMissionUnlocked(studentProgress, 'detective_imposibles', m.numero, isDocente);
              const access = getMissionAvailability('manipulativos', m.id);

              return (
                <MissionCard
                  key={m.id}
                  badge={`M${m.numero}`}
                  lockLabel={`M${m.numero - 1}`}
                  availabilityStatus={access.status}
                  accessLockLabel={access.lockLabel}
                  teacherPreview={isDocente}
                  title={m.titulo}
                  customBadge={m.customBadge}
                  topicIcon={
                    <MissionTopicIcon
                      topic={resolveDetectiveTopicIcon(m)}
                      isDarkStage={isDarkStage}
                      size="sm"
                    />
                  }
                  stars={stars}
                  status={status}
                  unlocked={unlocked}
                  activeCycle={activeCycle}
                  isDarkStage={isDarkStage}
                  accent="red"
                  onClick={() => launchSession(m)}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-rose-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => setVista('mapa')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Tablón de Casos',
                  eu: 'Kasu-ohola',
                  ca: 'Tauler de Casos',
                  gl: 'Taboleiro de Casos',
                })}
              </span>
            </button>
            <div className="text-center">
              <span className="text-[11px] font-black uppercase tracking-wider text-rose-300 block">
                {pick({
                  es: `Expediente ${activeMission.numero} de 12`,
                  eu: `${activeMission.numero}/12 espedientea`,
                  ca: `Expedient ${activeMission.numero} de 12`,
                  gl: `Expediente ${activeMission.numero} de 12`,
                })}
              </span>
              <h3 className="text-lg font-black font-['Fredoka'] text-white">
                {activeCaso.titulo}
              </h3>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300">
              {pick({
                es: '¿Posible o Imposible?',
                eu: 'Posiblea ala Ezinezkoa?',
                ca: 'Possible o Impossible?',
                gl: 'Posible ou Imposible?',
              })}
            </span>
          </div>

          {session && <MasteryProgressBar session={session} />}

          {session && !session.completed && currentEntry ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Caso + Herramientas de verificación */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 space-y-2">
                  <span className="text-[11px] font-black uppercase text-amber-300">
                    {currentEntry.isRetry
                      ? pick({
                          es: 'Caso de Refuerzo Forense · Verificación',
                          eu: 'Indartze-kasu forentsea · Egiaztapena',
                          ca: 'Cas de Reforç Forense · Verificació',
                          gl: 'Caso de Reforzo Forense · Verificación',
                        })
                      : pick({
                          es: 'Declaración / Dato bajo investigación',
                          eu: 'Ikertzen ari den adierazpena / datua',
                          ca: 'Declaració / Dada sota investigació',
                          gl: 'Declaración / Dato baixo investigación',
                        })}
                  </span>
                  <p className="text-base font-bold text-white leading-relaxed">
                    {activeCaso.textoCaso}
                  </p>
                </div>

                <InGameHelpBubble tip={detectiveTip} cycle={activeCycle} isDarkStage={true} />

                <AdaptiveScaffoldPanel
                  session={session}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  onRequestHint={!submitted ? handleRequestHint : undefined}
                />

                {/* Caja de Herramientas */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-300">
                      {pick({
                        es: 'Mesa de Herramientas Propias',
                        eu: 'Tresna propioen mahaia',
                        ca: 'Taula d’Eines Pròpies',
                        gl: 'Mesa de Ferramentas Propias',
                      })}
                    </span>
                    <span className="text-[11px] text-emerald-300 font-semibold">
                      {t('mastery.selfToolHint')}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        id: 'balanza_logica',
                        label: pick({
                          es: 'Balanza Lógica',
                          eu: 'Balantza Logikoa',
                          ca: 'Balança Lògica',
                          gl: 'Balaza Lóxica',
                        }),
                        icon: Scale,
                      },
                      {
                        id: 'conversor_unidades',
                        label: pick({
                          es: 'Conversor',
                          eu: 'Bihurtzailea',
                          ca: 'Conversor',
                          gl: 'Conversor',
                        }),
                        icon: ArrowLeftRight,
                      },
                      {
                        id: 'comprobador_magnitudes',
                        label: t('mastery.tools.magnitudes'),
                        icon: Ruler,
                      },
                      {
                        id: 'fracciones_pizzas',
                        label: t('mastery.tools.fractions'),
                        icon: PieChart,
                      },
                      {
                        id: 'bloques_base10',
                        label: t('mastery.tools.base10'),
                        icon: Blocks,
                      },
                      {
                        id: 'recta_numerica',
                        label: glossary.rectaOperaciones.rectaNumerica,
                        icon: MoveHorizontal,
                      },
                      {
                        id: 'plano_espacio',
                        label: t('mastery.tools.geometrySpace'),
                        icon: Grid,
                      },
                      {
                        id: 'reloj_tiempo',
                        label: pick({
                          es: 'Reloj / Tiempo',
                          eu: 'Erlojua / Denbora',
                          ca: 'Rellotge / Temps',
                          gl: 'Reloxo / Tempo',
                        }),
                        icon: Clock,
                      },
                    ].map((tool) => {
                      const Icon = tool.icon;
                      const active = activeTool === tool.id;
                      return (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => setActiveTool(tool.id as typeof activeTool)}
                          title={tool.label}
                          aria-label={tool.label}
                          className={`min-h-[40px] min-w-[44px] px-3 py-2 rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                            active
                              ? 'bg-rose-600 border-rose-400 text-white shadow'
                              : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </button>
                      );
                    })}
                  </div>

                  {activeTool === 'balanza_logica' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-cyan-300">
                          {activeCaso.datosParaHerramienta.ladoIzqLabel ||
                            pick({ es: 'Lado A', eu: 'A aldea', ca: 'Costat A', gl: 'Lado A' })}
                          : {formatNumberLocale(balanzaTestVal, locale)}
                        </span>
                        <span className="text-amber-300">
                          {activeCaso.datosParaHerramienta.ladoDerLabel ||
                            pick({ es: 'Lado B', eu: 'B aldea', ca: 'Costat B', gl: 'Lado B' })}
                          : {formatNumberLocale(balanzaRight, locale)}
                        </span>
                      </div>
                      <svg viewBox="0 0 260 110" className="w-full h-28">
                        <polygon points="130,98 116,108 144,108" fill="#475569" />
                        <line x1={130} y1={48} x2={130} y2={98} stroke="#64748b" strokeWidth={4} />
                        <g transform={`rotate(${tiltDeg} 130 48)`}>
                          <line x1={35} y1={48} x2={225} y2={48} stroke="#fbbf24" strokeWidth={4} strokeLinecap="round" />
                          <rect x={22} y={24} width={54} height={22} rx={6} fill="#0284c7" />
                          <text x={49} y={39} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                            {balanzaTestVal}
                          </text>
                          <rect x={184} y={24} width={54} height={22} rx={6} fill="#d97706" />
                          <text x={211} y={39} textAnchor="middle" fill="#ffffff" fontSize={11} fontWeight="bold">
                            {balanzaRight}
                          </text>
                        </g>
                      </svg>
                      <label className="block text-[11px] font-bold text-slate-400">
                        {pick({
                          es: 'Ajusta la cantidad de prueba en la balanza:',
                          eu: 'Doitu balantzako proba-kopurua:',
                          ca: 'Ajusta la quantitat de prova a la balança:',
                          gl: 'Axusta a cantidade de proba na balanza:',
                        })}
                        <input
                          type="range"
                          min={0}
                          max={Math.max(20, (activeCaso.datosParaHerramienta.ladoIzq ?? 10) * 2)}
                          step={0.5}
                          value={balanzaTestVal}
                          onChange={(e) => setBalanzaTestVal(Number(e.target.value))}
                          className="w-full accent-rose-500 mt-1"
                        />
                      </label>
                      <div className="text-xs font-bold text-center text-slate-200">
                        {Math.abs(balanzaDiff) < 0.01
                          ? pick({
                              es: 'Equilibrio exacto: ambos lados coinciden.',
                              eu: 'Oreka zehatza: bi aldeak bat datoz.',
                              ca: 'Equilibri exacte: tots dos costats coincideixen.',
                              gl: 'Equilibrio exacto: ambos lados coinciden.',
                            })
                          : balanzaDiff > 0
                          ? pick({
                              es: `El lado izquierdo supera al derecho por ${formatNumberLocale(balanzaDiff, locale)}.`,
                              eu: `Ezkerreko aldea eskuinekoa baino ${formatNumberLocale(balanzaDiff, locale)} handiagoa da.`,
                              ca: `El costat esquerre supera el dret per ${formatNumberLocale(balanzaDiff, locale)}.`,
                              gl: `O lado esquerdo supera o dereito por ${formatNumberLocale(balanzaDiff, locale)}.`,
                            })
                          : pick({
                              es: `Faltan ${formatNumberLocale(Math.abs(balanzaDiff), locale)} para equilibrar.`,
                              eu: `${formatNumberLocale(Math.abs(balanzaDiff), locale)} falta dira orekatzeko.`,
                              ca: `Falten ${formatNumberLocale(Math.abs(balanzaDiff), locale)} per equilibrar.`,
                              gl: `Faltan ${formatNumberLocale(Math.abs(balanzaDiff), locale)} para equilibrar.`,
                            })}
                      </div>
                    </div>
                  )}

                  {activeTool === 'conversor_unidades' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">
                            {pick({ es: 'Cantidad', eu: 'Kopurua', ca: 'Quantitat', gl: 'Cantidade' })}
                          </label>
                          <input
                            type="number"
                            value={convValue}
                            onChange={(e) => setConvValue(Number(e.target.value) || 0)}
                            className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-mono font-bold text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">
                            {pick({ es: 'De', eu: 'Nondik', ca: 'De', gl: 'De' })}
                          </label>
                          <select
                            value={convFrom}
                            onChange={(e) => setConvFrom(e.target.value)}
                            className="w-full min-h-[38px] px-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white"
                          >
                            {['mm', 'cm', 'm', 'km', 'g', 'kg', 'mL', 'L', 'cm³', 'min', 'h'].map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">
                            {pick({ es: 'A', eu: 'Nora', ca: 'A', gl: 'A' })}
                          </label>
                          <select
                            value={convTo}
                            onChange={(e) => setConvTo(e.target.value)}
                            className="w-full min-h-[38px] px-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white"
                          >
                            {['mm', 'cm', 'm', 'km', 'g', 'kg', 'mL', 'L', 'cm³', 'min', 'h'].map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-center font-mono font-black text-sm text-cyan-300">
                        {convertedResult !== null
                          ? `${formatNumberLocale(convValue, locale)} ${convFrom} = ${formatNumberLocale(convertedResult, locale, 4)} ${convTo}`
                          : pick({
                              es: 'Selecciona dos unidades de la misma magnitud.',
                              eu: 'Aukeratu magnitude bereko bi unitate.',
                              ca: 'Selecciona dues unitats de la mateixa magnitud.',
                              gl: 'Selecciona dúas unidades da mesma magnitude.',
                            })}
                      </div>
                    </div>
                  )}

                  {activeTool === 'comprobador_magnitudes' && (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
                      <div className="text-xs font-black uppercase text-emerald-300">
                        {pick({
                          es: 'Referente Real de Contraste',
                          eu: 'Benetako erreferentea',
                          ca: 'Referent Real de Contrast',
                          gl: 'Referente Real de Contraste',
                        })}
                      </div>
                      <p className="text-sm font-bold text-white">
                        {activeCaso.datosParaHerramienta.referenciaReal ||
                          pick({
                            es: 'Contrasta el orden de magnitud con referentes cotidianos (una puerta ≈ 2 m, 1 L agua ≈ 1 kg).',
                            eu: 'Alderatu neurriaren tamaina eguneroko erreferenteekin (ate bat ≈ 2 m, 1 L ur ≈ 1 kg).',
                            ca: 'Contrasta l’ordre de magnitud amb referents quotidians (una porta ≈ 2 m, 1 L d’aigua ≈ 1 kg).',
                            gl: 'Contrasta a orde de magnitude con referentes cotiáns (unha porta ≈ 2 m, 1 L de auga ≈ 1 kg).',
                          })}
                      </p>
                    </div>
                  )}

                  {activeTool === 'fracciones_pizzas' && (() => {
                    const enterosSlices = fracEnteros * fracDen;
                    const totalShaded = enterosSlices + fracNumA + fracNumB;
                    const pizzasCount = Math.max(
                      1,
                      Math.min(6, Math.ceil(Math.max(1, totalShaded) / fracDen))
                    );
                    const wholeCount = Math.floor(totalShaded / fracDen);
                    const remainder = totalShaded % fracDen;
                    const pct = Math.round((totalShaded / fracDen) * 1000) / 10;

                    return (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-black text-amber-300">
                            {pick({
                              es: `Constructor de Pizzas (${glossary.rectaOperaciones.fraccion} y ${glossary.rectaOperaciones.numeroMixto})`,
                              eu: `Pizza Eraikitzailea (${glossary.rectaOperaciones.fraccion} eta ${glossary.rectaOperaciones.numeroMixto})`,
                              ca: `Constructor de Pizzes (${glossary.rectaOperaciones.fraccion} i ${glossary.rectaOperaciones.numeroMixto})`,
                              gl: `Construtor de Pizzas (${glossary.rectaOperaciones.fraccion} e ${glossary.rectaOperaciones.numeroMixto})`,
                            })}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setFracEnteros(0);
                              setFracNumA(0);
                              setFracNumB(0);
                            }}
                            title={pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}
                            aria-label={pick({ es: 'Vaciar', eu: 'Hustu', ca: 'Buidar', gl: 'Baleirar' })}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Controles: Denominador, Enteros (Mixtos), Porciones A y B */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 space-y-1">
                            <span className="text-[10px] text-slate-400 font-bold block">
                              {glossary.rectaOperaciones.denominador}
                            </span>
                            <div className="flex items-center justify-between gap-1 font-mono font-black">
                              <button
                                type="button"
                                onClick={() => setFracDen((d) => Math.max(2, d - 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                −
                              </button>
                              <span className="text-sm text-white tabular-nums">{fracDen}</span>
                              <button
                                type="button"
                                onClick={() => setFracDen((d) => Math.min(12, d + 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-2 space-y-1">
                            <span className="text-[10px] text-emerald-300 font-bold block">
                              {t('cpa.fractions.wholeParts')}
                            </span>
                            <div className="flex items-center justify-between gap-1 font-mono font-black">
                              <button
                                type="button"
                                onClick={() => setFracEnteros((e) => Math.max(0, e - 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                −
                              </button>
                              <span className="text-sm text-emerald-300 tabular-nums">{fracEnteros}</span>
                              <button
                                type="button"
                                onClick={() => setFracEnteros((e) => Math.min(4, e + 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-2 space-y-1">
                            <span className="text-[10px] text-cyan-300 font-bold block">
                              {glossary.rectaOperaciones.numerador} A
                            </span>
                            <div className="flex items-center justify-between gap-1 font-mono font-black">
                              <button
                                type="button"
                                onClick={() => setFracNumA((a) => Math.max(0, a - 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                −
                              </button>
                              <span className="text-sm text-cyan-300 tabular-nums">{fracNumA}</span>
                              <button
                                type="button"
                                onClick={() => setFracNumA((a) => Math.min(24, a + 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-2 space-y-1">
                            <span className="text-[10px] text-amber-300 font-bold block">
                              {glossary.rectaOperaciones.numerador} B (+)
                            </span>
                            <div className="flex items-center justify-between gap-1 font-mono font-black">
                              <button
                                type="button"
                                onClick={() => setFracNumB((b) => Math.max(0, b - 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                −
                              </button>
                              <span className="text-sm text-amber-300 tabular-nums">{fracNumB}</span>
                              <button
                                type="button"
                                onClick={() => setFracNumB((b) => Math.min(16, b + 1))}
                                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Denominadores rápidos */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="text-slate-400 font-bold mr-1">
                            {pick({ es: 'Cortar en:', eu: 'Zati kop.:', ca: 'Tallar en:', gl: 'Cortar en:' })}
                          </span>
                          {[2, 3, 4, 5, 6, 8, 10, 12].map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setFracDen(d)}
                              className={`px-2 py-0.5 rounded-md font-mono font-black border cursor-pointer ${
                                fracDen === d
                                  ? 'bg-rose-600 border-rose-400 text-white'
                                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>

                        {/* Pizzas SVG Interactivas */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                          {Array.from({ length: pizzasCount }).map((_, pIdx) => {
                            const isOverflowPizza = pIdx >= 1 && totalShaded > fracDen;
                            return (
                              <div
                                key={pIdx}
                                className={`rounded-xl p-2 flex flex-col items-center gap-1 border ${
                                  isOverflowPizza
                                    ? 'bg-amber-950/20 border-dashed border-amber-400/60'
                                    : 'bg-slate-900/90 border-slate-800'
                                }`}
                              >
                                <span className="text-[10px] font-bold text-slate-300">
                                  Pizza {pIdx + 1}
                                  {isOverflowPizza
                                    ? pick({ es: ' (Exceso)', eu: ' (Gainezka)', ca: ' (Excés)', gl: ' (Exceso)' })
                                    : ''}
                                </span>
                                <svg viewBox="0 0 100 100" className="w-24 h-24">
                                  {Array.from({ length: fracDen }).map((__, sIdx) => {
                                    const globalIdx = pIdx * fracDen + sIdx;
                                    const startA = (sIdx / fracDen) * 2 * Math.PI - Math.PI / 2;
                                    const endA = ((sIdx + 1) / fracDen) * 2 * Math.PI - Math.PI / 2;
                                    const x1 = 50 + 44 * Math.cos(startA);
                                    const y1 = 50 + 44 * Math.sin(startA);
                                    const x2 = 50 + 44 * Math.cos(endA);
                                    const y2 = 50 + 44 * Math.sin(endA);
                                    const largeArc = endA - startA > Math.PI ? 1 : 0;
                                    const dPath = `M 50 50 L ${x1} ${y1} A 44 44 0 ${largeArc} 1 ${x2} ${y2} Z`;

                                    let fill = '#0f172a';
                                    if (globalIdx < enterosSlices) {
                                      fill = '#10b981';
                                    } else if (globalIdx < enterosSlices + fracNumA) {
                                      fill = '#0ea5e9';
                                    } else if (globalIdx < totalShaded) {
                                      fill = '#f59e0b';
                                    }

                                    return (
                                      <path
                                        key={sIdx}
                                        d={dPath}
                                        fill={fill}
                                        stroke="#334155"
                                        strokeWidth={1.6}
                                        className="cursor-pointer hover:opacity-85 transition-opacity"
                                        onClick={() => {
                                          if (globalIdx >= totalShaded) {
                                            setFracNumA((a) => Math.min(24, a + 1));
                                          } else if (globalIdx >= enterosSlices && fracNumA > 0) {
                                            setFracNumA((a) => Math.max(0, a - 1));
                                          }
                                        }}
                                      />
                                    );
                                  })}
                                  <circle
                                    cx={50}
                                    cy={50}
                                    r={44}
                                    fill="none"
                                    stroke={isOverflowPizza ? '#fbbf24' : '#64748b'}
                                    strokeWidth={2}
                                  />
                                </svg>
                              </div>
                            );
                          })}
                        </div>

                        {/* Lectura matemática resultante de lo construido por el alumno */}
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                          <span className="text-white font-black">
                            {glossary.rectaOperaciones.fraccion}:{' '}
                            <strong className="text-cyan-300">
                              {totalShaded}/{fracDen} ({getFractionReading(totalShaded, fracDen, locale)})
                            </strong>
                          </span>
                          <span className="text-amber-300 font-black">
                            {wholeCount > 0
                              ? remainder > 0
                                ? t('cpa.fractions.improperNote', {
                                    whole: wholeCount,
                                    num: remainder,
                                    den: fracDen,
                                  })
                                : `${glossary.rectaOperaciones.numeroMixto}: ${wholeCount}`
                              : pick({
                                  es: 'Propia (< 1 pizza)',
                                  eu: 'Propioa (< pizza 1)',
                                  ca: 'Pròpia (< 1 pizza)',
                                  gl: 'Propia (< 1 pizza)',
                                })}
                          </span>
                          <span className="text-emerald-300 font-bold">
                            {formatNumberLocale(pct, locale, 1)}%
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {activeTool === 'reloj_tiempo' && (() => {
                    const totalMin = clockStartH * 60 + clockStartM + clockDurMin;
                    const endH = Math.floor(totalMin / 60) % 24;
                    const endM = totalMin % 60;
                    const startLabel = `${String(clockStartH).padStart(2, '0')}:${String(clockStartM).padStart(2, '0')}`;
                    const endLabel = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
                    const minAngle = (endM / 60) * 360;
                    const hourAngle = ((endH % 12) / 12) * 360 + (endM / 60) * 30;

                    return (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-black text-cyan-300">
                            {pick({
                              es: 'Comprobador Libre de Horarios',
                              eu: 'Ordutegien egiaztatzaile librea',
                              ca: 'Comprovador Lliure d’Horaris',
                              gl: 'Comprobador Libre de Horarios',
                            })}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {pick({
                              es: 'Salida + Duración = Llegada',
                              eu: 'Irteera + Iraupena = Iritsiera',
                              ca: 'Sortida + Durada = Arribada',
                              gl: 'Saída + Duración = Chegada',
                            })}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">
                              {t('cpa.clock.hours')}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={23}
                              value={clockStartH}
                              onChange={(e) => setClockStartH(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
                              className="w-full min-h-[36px] px-2 rounded-xl bg-slate-900 border border-slate-700 font-mono font-bold text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">
                              {t('cpa.clock.minutes')}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={59}
                              step={5}
                              value={clockStartM}
                              onChange={(e) => setClockStartM(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                              className="w-full min-h-[36px] px-2 rounded-xl bg-slate-900 border border-slate-700 font-mono font-bold text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-slate-400 block mb-1">
                              {pick({ es: 'Duración (min)', eu: 'Iraupena (min)', ca: 'Durada (min)', gl: 'Duración (min)' })}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={360}
                              step={5}
                              value={clockDurMin}
                              onChange={(e) => setClockDurMin(Math.max(0, Math.min(360, Number(e.target.value) || 0)))}
                              className="w-full min-h-[36px] px-2 rounded-xl bg-slate-900 border border-slate-700 font-mono font-bold text-white"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-center gap-5 p-3 rounded-xl bg-slate-900 border border-slate-800">
                          <svg viewBox="0 0 100 100" className="w-16 h-16 shrink-0">
                            <circle cx={50} cy={50} r={44} fill="#0f172a" stroke="#38bdf8" strokeWidth={3} />
                            <line
                              x1={50}
                              y1={50}
                              x2={50 + 23 * Math.sin((hourAngle * Math.PI) / 180)}
                              y2={50 - 23 * Math.cos((hourAngle * Math.PI) / 180)}
                              stroke="#fbbf24"
                              strokeWidth={3.5}
                              strokeLinecap="round"
                            />
                            <line
                              x1={50}
                              y1={50}
                              x2={50 + 34 * Math.sin((minAngle * Math.PI) / 180)}
                              y2={50 - 34 * Math.cos((minAngle * Math.PI) / 180)}
                              stroke="#38bdf8"
                              strokeWidth={2}
                              strokeLinecap="round"
                            />
                            <circle cx={50} cy={50} r={3} fill="#ffffff" />
                          </svg>
                          <div className="font-mono tabular-nums text-xs space-y-1">
                            <div className="text-slate-300">
                              {startLabel} + {clockDurMin} min
                            </div>
                            <div className="text-base font-black text-emerald-300">
                              {endLabel} ({describeClockTime(endH % 12 || 12, endM, locale)})
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {activeTool === 'bloques_base10' && (
                    <Base10Workbench
                      resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                      iconOnlyActions
                    />
                  )}

                  {activeTool === 'recta_numerica' && (
                    <NumberLineWorkbench
                      resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                      iconOnlyActions
                    />
                  )}

                  {activeTool === 'plano_espacio' && (
                    <GeometrySpaceWorkbench
                      resetKey={`${activeMission.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                      iconOnlyActions
                    />
                  )}
                </div>
              </div>

              {/* Dictamen y Justificación */}
              <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-5">
                {!submitted ? (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <span className="text-xs font-black uppercase tracking-wider text-rose-300 block">
                        1. {t('detective.verdictQuestion')}
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setVerdictChoice(true);
                          }}
                          className={`min-h-[60px] rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            verdictChoice === true
                              ? 'bg-emerald-600 border-emerald-300 text-white shadow-lg'
                              : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          <span>{pick({ es: 'POSIBLE', eu: 'POSIBLEA', ca: 'POSSIBLE', gl: 'POSIBLE' })}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            gameAudio.playPop();
                            setVerdictChoice(false);
                          }}
                          className={`min-h-[60px] rounded-2xl border-2 font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all ${
                            verdictChoice === false
                              ? 'bg-rose-600 border-rose-300 text-white shadow-lg'
                              : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <XCircle className="w-5 h-5" />
                          <span>{pick({ es: 'IMPOSIBLE', eu: 'EZINEZKOA', ca: 'IMPOSSIBLE', gl: 'IMPOSIBLE' })}</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-black uppercase tracking-wider text-rose-300 block">
                        2. {t('detective.justifyPrompt')}
                      </span>
                      {usesDetectiveStructured && activeDetectiveFormat ? (
                        <ResponseFormatWidget
                          key={`${activeCaso.id}_${currentEntry?.entryId || 'case'}_${attemptCount}_inline`}
                          responseFormat={activeDetectiveFormat}
                          seed={`${studentKey}_${activeCaso.id}_${currentEntry?.entryId || 'case'}_${attemptCount}`}
                          answered={submitted}
                          onAnswer={(ok) => {
                            setStructuredJustifCorrect(ok);
                            setJustifIdx(0);
                          }}
                          compact
                        />
                      ) : (
                      <div className="grid grid-cols-1 gap-2.5">
                        {shuffledJustif.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              gameAudio.playPop();
                              setJustifIdx(idx);
                            }}
                            className={`min-h-[48px] p-3.5 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
                              justifIdx === idx
                                ? 'bg-indigo-600 border-indigo-300 text-white'
                                : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-slate-800'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={
                          verdictChoice === null ||
                          (usesDetectiveStructured ? structuredJustifCorrect === null : justifIdx === null)
                        }
                        onClick={handleSubmitVerdict}
                        className="min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-black inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {pick({
                            es: 'Firmar Dictamen',
                            eu: 'Ebazpena sinatu',
                            ca: 'Signar Dictamen',
                            gl: 'Asinar Ditame',
                          })}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="my-auto">
                    <CpaErrorScaffoldCard
                      isCorrect={Boolean(session.lastAnswerCorrect)}
                      explanation={`${pick({
                        es: 'Dictamen oficial',
                        eu: 'Ebazpen ofiziala',
                        ca: 'Dictamen oficial',
                        gl: 'Ditame oficial',
                      })}: ${
                        activeCaso.esPosible
                          ? pick({ es: 'POSIBLE', eu: 'POSIBLEA', ca: 'POSSIBLE', gl: 'POSIBLE' })
                          : pick({ es: 'IMPOSIBLE', eu: 'EZINEZKOA', ca: 'IMPOSSIBLE', gl: 'IMPOSIBLE' })
                      }. ${activeCaso.explicacionExperta}`}
                      scaffold={currentEntry.challenge.cpaScaffold}
                      requeuedVariant={session.lastRequeuedVariant}
                      onNext={handleNextCase}
                      nextLabel={
                        session.currentIndex + 1 < session.queue.length
                          ? pick({
                              es: 'Siguiente caso',
                              eu: 'Hurrengo kasua',
                              ca: 'Següent cas',
                              gl: 'Seguinte caso',
                            })
                          : pick({
                              es: 'Ver balance forense',
                              eu: 'Balantze forentsea ikusi',
                              ca: 'Veure balanç forense',
                              gl: 'Ver balance forense',
                            })
                      }
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            summary && (
              <MasterySummaryCard
                summary={summary}
                tituloMision={activeMission.titulo}
                hasNextMission={Boolean(nextMissionObj)}
                onPracticeFocused={(errs) => launchSession(activeMission, errs)}
                onReplayFresh={() => launchSession(activeMission)}
                onNextMission={
                  nextMissionObj ? () => launchSession(nextMissionObj) : undefined
                }
                onBackToMap={() => setVista('mapa')}
              />
            )
          )}
        </div>
      )}

      <WorkbookPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        cursoActual={cursoNorm}
        defaultModulo="detective_imposibles"
        defaultMissionNumber={activeMission.numero}
        currentUser={currentUser}
        allowedStudentModules={allowedStudentModules}
        allowedCourses={allowedCourses}
        schoolName={schoolName}
        classroomName={classroomName}
      />

      <CoEvaluationModal
        isOpen={showCoEvalModal}
        onClose={() => setShowCoEvalModal(false)}
        pilotoNombre={workModeConfig.pilotoNombre}
        copilotoNombre={
          workModeConfig.copilotoNombre ||
          pick({ es: 'Copiloto', eu: 'Kopilotua', ca: 'Copilot', gl: 'Copiloto' })
        }
        miembros={workModeConfig.miembros}
        onConfirmEvaluation={() => {
          gameAudio.playFanfare();
        }}
      />
    </div>
  );
};
