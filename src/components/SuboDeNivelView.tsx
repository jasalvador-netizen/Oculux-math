import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  Layers,
} from 'lucide-react';
import { useConsoleFullscreen, useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import { CpaInteractiveCapsule, type NumeracionFeedbackState } from './math/CpaVisualizers';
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
import { WorkModelStudentCard } from './math/WorkModelComponents';
import { ResponseFormatWidget } from './math/ResponseFormatWidget';
import {
  InGameHelpBubble,
  MissionCard,
  MissionTopicIcon,
  ModuleHeader,
  resolveMaestroTopicIcon,
} from './math/MissionCardChrome';
import {
  getMaestroMissions,
  normalizeCursoPrimaria,
  MaestroNumeroMision,
  ErrorConceptualTipo,
} from '../data/math';
import {
  getMasterySettings,
  getMissionMasteryStatus,
  getStudentMathProgress,
  isMissionUnlocked,
  normalizeStudentKey,
  recordMathMissionResult,
  subscribeToMasterySettings,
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
  createMaestroChallengeGenerator,
  type MaestroChallengePayload,
} from '../engine/ChallengeGenerator';
import { shuffleOptionsWithIndex } from '../utils/mathOptionShuffler';
import {
  applyMathOverlaysToMaestroMissions,
  getGradeNumberFromCurso,
  mergeCustomActivitiesIntoMaestroMissions,
  useActivityPatches,
  useApprovedCurriculumProposals,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import { useMissionAccess } from '../utils/missionAccessHelper';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { formatNumberLocale, useTranslation } from '../i18n';
import type { Usuario, Aula, ModuloAlumnoId } from '../types/assessment';

interface SuboDeNivelViewProps {
  cursoActual: string;
  onCursoChange?: (curso: string) => void;
  currentUser: Usuario;
  onGuardarProgreso?: (resultado: any) => void;
  availableStudents?: Usuario[];
  availableClassrooms?: Aula[];
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
}

export const SuboDeNivelView: React.FC<SuboDeNivelViewProps> = ({
  cursoActual,
  currentUser,
  onGuardarProgreso,
  availableStudents = [],
  allowedStudentModules,
  allowedCourses,
  schoolName,
  classroomName,
}) => {
  const { locale, t, pick } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser.curso);
  const isDocente = currentUser.rol !== 'alumno';
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);

  const { approvedProposals: maestroProposals } =
    useApprovedCurriculumProposals('curriculo_maestro');
  const { activityPatches } = useActivityPatches();
  const { customActivities: customMaestro } = useCustomActivities(
    'maestro',
    getGradeNumberFromCurso(cursoNorm),
    true
  );
  const { getAvailability: getMissionAvailability } = useMissionAccess({
    classId: currentUser?.aulaId,
    grade: getGradeNumberFromCurso(cursoNorm),
  });
  const misiones = useMemo(
    () =>
      mergeCustomActivitiesIntoMaestroMissions(
        applyMathOverlaysToMaestroMissions(
          getMaestroMissions(cursoNorm, locale),
          cursoNorm,
          maestroProposals,
          activityPatches,
          locale
        ),
        cursoNorm,
        customMaestro,
        { currentLang: locale }
      ),
    [cursoNorm, locale, maestroProposals, activityPatches, customMaestro]
  );
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [vista, setVista] = useState<'mapa' | 'seminario'>('mapa');

  const [masterySettings, setMasterySettings] = useState(() => getMasterySettings(cursoNorm));
  useEffect(() => {
    setMasterySettings(getMasterySettings(cursoNorm));
    return subscribeToMasterySettings(() => setMasterySettings(getMasterySettings(cursoNorm)));
  }, [cursoNorm]);

  const [session, setSession] = useState<MissionSessionState<MaestroChallengePayload> | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [answered, setAnswered] = useState<boolean>(false);

  const [base10Total, setBase10Total] = useState<number>(0);
  const [blocksHintWarning, setBlocksHintWarning] = useState<boolean>(false);
  const [submittedBlocksResult, setSubmittedBlocksResult] = useState<{
    isBlockCorrect: boolean;
    placedTotal: number;
    expectedTotal: number;
  } | null>(null);

  const [vistaDocente, setVistaDocente] = useState<boolean>(false);
  const [visualHintManual, setVisualHintManual] = useState<boolean>(false);
  const [showCpaLab, setShowCpaLab] = useState<boolean>(true);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  const { activeCycle, isDarkStage } = useStageTheme(cursoNorm);
  const inExecution = vista === 'seminario' && !(vistaDocente && isDocente);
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

  const activeMission: MaestroNumeroMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createMaestroChallengeGenerator(activeMission),
    [activeMission]
  );

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocente,
    onToggleTeacherView: () => setVistaDocente((v) => !v),
    canPrint: true,
    printTooltip: pick({
      es: 'Imprimir ficha y retos para equipo cooperativo',
      eu: 'Inprimatu fitxa eta erronkak talde kooperatiborako',
      ca: 'Imprimir fitxa i reptes per a equip cooperatiu',
      gl: 'Imprimir ficha e retos para equipo cooperativo',
    }),
    onOpenPrint: () => setShowPrintModal(true),
  });

  const launchSession = (m: MaestroNumeroMision, focusErrors?: ErrorConceptualTipo[]) => {
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createMaestroChallengeGenerator(m);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(m.numero);
    setSession(
      createMissionSession(gen, {
        retosPorMision: settings.retosPorMision,
        porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
        focusErrors,
        seedOffset: nextAttempt * 13,
      })
    );
    setVista('seminario');
    setSelectedOpt(null);
    setAnswered(false);
    setBase10Total(0);
    setBlocksHintWarning(false);
    setSubmittedBlocksResult(null);
    setVisualHintManual(false);
    recordedRef.current = false;
    startTimeRef.current = Date.now();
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
    if (!session.adaptive.currentHintUsed && session.adaptive.scaffoldingLevel !== 1 && !answered) {
      handleRequestHint();
    }
    setVisualHintManual((v) => !v);
  };

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const currentReto = currentEntry?.challenge.payload.reto || activeMission.retos[0];

  const numeracionTargetInfo = useMemo(() => {
    if (
      !currentEntry ||
      activeMission.capsulaCpa.topic !== 'numeracion' ||
      currentEntry.challenge.cpaScaffold?.kind !== 'numeracion' ||
      currentEntry.challenge.templateId === 'num_6cifras'
    ) {
      return { required: false as const, target: 0 };
    }
    const target = Math.max(0, Math.round(currentEntry.challenge.cpaScaffold.numero));
    const cfg = activeMission.capsulaCpa;
    const um = Math.floor(target / 1000);
    const c = Math.floor((target % 1000) / 100);
    const d = Math.floor((target % 100) / 10);
    const u = target % 10;
    const fits =
      target > 0 &&
      um <= cfg.maxMillares &&
      c <= cfg.maxCentenas &&
      d <= cfg.maxDecenas &&
      u <= cfg.maxUnidades;
    return fits ? { required: true as const, target } : { required: false as const, target: 0 };
  }, [currentEntry, activeMission.capsulaCpa]);

  useEffect(() => {
    setBase10Total(0);
    setBlocksHintWarning(false);
    setSubmittedBlocksResult(null);
  }, [currentEntry?.entryId, attemptCount]);

  const handleBase10ValueChange = useCallback((total: number) => {
    setBase10Total(total);
    if (total > 0) {
      setBlocksHintWarning(false);
    }
  }, []);

  const shuffledReto = useMemo(
    () =>
      shuffleOptionsWithIndex(
        currentReto.opciones,
        currentReto.correctaIndex,
        `${studentKey}_${activeMission.id}_${currentEntry?.entryId || currentReto.id}_${attemptCount}`
      ),
    [currentReto, studentKey, activeMission.id, currentEntry?.entryId, attemptCount]
  );

  const handleSelectOption = (idx: number) => {
    if (answered || !session || !currentEntry) return;
    if (numeracionTargetInfo.required && base10Total === 0) {
      gameAudio.playPop();
      setBlocksHintWarning(true);
      return;
    }

    const isOptionCorrect = idx === shuffledReto.correctIndex;
    const isBlockCorrect = !numeracionTargetInfo.required || base10Total === numeracionTargetInfo.target;
    const isCorrect = isOptionCorrect && isBlockCorrect;

    if (numeracionTargetInfo.required) {
      setSubmittedBlocksResult({
        isBlockCorrect,
        placedTotal: base10Total,
        expectedTotal: numeracionTargetInfo.target,
      });
    } else {
      setSubmittedBlocksResult(null);
    }

    setBlocksHintWarning(false);
    setSelectedOpt(idx);
    setAnswered(true);

    if (isCorrect) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, isCorrect, currentReto.errorSiFalla) : prev
    );
  };

  const activeResponseFormat =
    activeMission.customResponseFormat || activeMission.overlayPatch?.responseFormat;
  const usesStructuredWidget = Boolean(
    activeResponseFormat &&
      activeResponseFormat.format !== 'multiple_choice' &&
      !currentEntry?.isRetry
  );

  const handleSubmitStructuredAnswer = (isOptionCorrect: boolean) => {
    if (answered || !session || !currentEntry) return;
    if (numeracionTargetInfo.required && base10Total === 0) {
      gameAudio.playPop();
      setBlocksHintWarning(true);
      return;
    }

    const isBlockCorrect = !numeracionTargetInfo.required || base10Total === numeracionTargetInfo.target;
    const isCorrect = isOptionCorrect && isBlockCorrect;

    if (numeracionTargetInfo.required) {
      setSubmittedBlocksResult({
        isBlockCorrect,
        placedTotal: base10Total,
        expectedTotal: numeracionTargetInfo.target,
      });
    } else {
      setSubmittedBlocksResult(null);
    }

    setBlocksHintWarning(false);
    setSelectedOpt(0);
    setAnswered(true);

    if (isCorrect) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, isCorrect, currentReto.errorSiFalla) : prev
    );
  };

  const numeracionFeedback: NumeracionFeedbackState | null =
    answered && numeracionTargetInfo.required && submittedBlocksResult
      ? {
          submitted: true,
          isBlockCorrect: submittedBlocksResult.isBlockCorrect,
          placedTotal: submittedBlocksResult.placedTotal,
          expectedTotal: submittedBlocksResult.expectedTotal,
        }
      : null;

  const feedbackExplanation = useMemo(() => {
    if (!answered || !numeracionTargetInfo.required || !submittedBlocksResult) {
      return currentReto.explicacion;
    }
    const placedStr = formatNumberLocale(submittedBlocksResult.placedTotal, locale);
    const expectedStr = formatNumberLocale(submittedBlocksResult.expectedTotal, locale);
    const optionWasRight = selectedOpt === shuffledReto.correctIndex;

    if (!submittedBlocksResult.isBlockCorrect) {
      if (optionWasRight) {
        return pick({
          es: `Elegiste la opción correcta, pero en los bloques colocaste ${placedStr} en lugar de ${expectedStr}.`,
          eu: `Aukera zuzena hautatu duzu, baina blokeetan ${placedStr} jarri duzu ${expectedStr} beharrean.`,
          ca: `Has triat l’opció correcta, però als blocs has col·locat ${placedStr} en lloc de ${expectedStr}.`,
          gl: `Elixiches a opción correcta, pero nos bloques colocaches ${placedStr} en lugar de ${expectedStr}.`,
        });
      }
      return pick({
        es: `Bloques: ${placedStr} (era ${expectedStr}). ${currentReto.explicacion}`,
        eu: `Blokeak: ${placedStr} (${expectedStr} zen). ${currentReto.explicacion}`,
        ca: `Blocs: ${placedStr} (era ${expectedStr}). ${currentReto.explicacion}`,
        gl: `Bloques: ${placedStr} (era ${expectedStr}). ${currentReto.explicacion}`,
      });
    }

    if (!optionWasRight) {
      return pick({
        es: `¡Bloques correctos (${placedStr})! ${currentReto.explicacion}`,
        eu: `Blokeak zuzen (${placedStr})! ${currentReto.explicacion}`,
        ca: `Blocs correctes (${placedStr})! ${currentReto.explicacion}`,
        gl: `Bloques correctos (${placedStr})! ${currentReto.explicacion}`,
      });
    }

    return currentReto.explicacion;
  }, [
    answered,
    numeracionTargetInfo.required,
    submittedBlocksResult,
    currentReto.explicacion,
    locale,
    selectedOpt,
    shuffledReto.correctIndex,
    pick,
  ]);

  const handleNextReto = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedOpt(null);
    setAnswered(false);
    setVisualHintManual(false);
    setBlocksHintWarning(false);
    setSubmittedBlocksResult(null);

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
        modulo: 'maestro_numero',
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
      setProgressTick((tick) => tick + 1);

      if (onGuardarProgreso) {
        onGuardarProgreso({
          alumnoNombre: `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
          tituloActividad: activeMission.titulo,
          calificacionCurricular: summary.mastered
            ? 'Verde'
            : summary.accuracyPct >= 60
            ? 'Amarillo'
            : summary.accuracyPct >= 40
            ? 'Naranja'
            : 'Rojo',
        });
      }

      if (summary.mastered) {
        gameAudio.playFanfare();
        lanzarConfeti();
      }
    }
  };

  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  useCycle3KeyboardShortcuts({
    enabled: Boolean(
      inExecution && session && !session.completed && activeCycle === 3
    ),
    optionCount: shuffledReto.options.length,
    answered,
    onSelectOption: handleSelectOption,
    onNext: handleNextReto,
  });

  const activeWorkModel = activeMission.workModel || activeMission.overlayPatch?.workModel || null;

  if (inExecution) {
    return (
      <>
        <ChallengeArenaShell
          curso={cursoNorm}
          backLabel={pick({
            es: 'Mapa Maestro',
            eu: 'Maisu Mapa',
            ca: 'Mapa Mestre',
            gl: 'Mapa Mestre',
          })}
          onBack={() => setVista('mapa')}
          session={session}
          extraHudLeft={
            <span
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-extrabold truncate max-w-[200px]"
              style={{ color: 'var(--stage-text)' }}
            >
              <span>
                M{activeMission.numero} · {activeMission.titulo}
              </span>
            </span>
          }
          hasVisualHint={Boolean(
            session && !session.completed && currentEntry?.challenge.cpaScaffold
          )}
          isVisualHintOpen={isVisualHintOpen}
          onToggleVisualHint={handleToggleVisualHint}
          workModel={activeWorkModel}
        >
          {session && !session.completed && currentEntry ? (
            <div className="flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 flex-1 min-h-0 overflow-hidden">
              {/* ZONA IZQUIERDA (~67%): Planteamiento + Ayuda + Taller interactivo sin scroll */}
              <div className="md:col-span-7 lg:col-span-8 oculux-stage-card p-3 sm:p-3.5 flex flex-col justify-between gap-2 min-h-0 max-h-[38dvh] md:max-h-none shrink-0 md:shrink overflow-y-auto">
                <div className="space-y-2 flex-1 min-h-0 flex flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <span
                      className="text-[11px] font-black uppercase tracking-wider"
                      style={{ color: 'var(--stage-accent)' }}
                    >
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Reto de Refuerzo',
                            eu: 'Indartze-erronka',
                            ca: 'Repte de Reforç',
                            gl: 'Reto de Reforzo',
                          })
                        : `${activeMission.bloqueCurricular} · #${session.currentIndex + 1}`}
                    </span>
                    {numeracionTargetInfo.required ? (
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/45 text-[11px] font-extrabold shrink-0 whitespace-nowrap"
                        style={{ color: isDarkStage ? '#fcd34d' : '#b45309' }}
                      >
                        <Layers className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>
                          {pick({
                            es: '1.º Bloques · 2.º Opción',
                            eu: '1. Blokeak · 2. Aukera',
                            ca: '1r Blocs · 2n Opció',
                            gl: '1.º Bloques · 2.º Opción',
                          })}
                        </span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setShowCpaLab((v) => !v);
                        }}
                        className="oculux-stage-option min-h-[28px] px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Layers className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>
                          {showCpaLab
                            ? pick({ es: 'Ocultar taller', eu: 'Ezkutatu tailerra', ca: 'Amagar taller', gl: 'Ocultar obradoiro' })
                            : pick({ es: 'Taller visual', eu: 'Ikus-tailerra', ca: 'Taller visual', gl: 'Obradoiro visual' })}
                        </span>
                      </button>
                    )}
                  </div>

                  <h4
                    className="font-black leading-snug shrink-0"
                    style={{ fontSize: 'clamp(1rem, 1.55vw, 1.25rem)' }}
                  >
                    {currentReto.enunciado}
                  </h4>

                  <InGameHelpBubble
                    tip={activeMission.capsulaCpa.ideaClave}
                    cycle={activeCycle}
                    isDarkStage={isDarkStage}
                    compact
                  />

                  <InlineVisualHintCard
                    open={isVisualHintOpen}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    onClose={() => setVisualHintManual(false)}
                  />

                  <WorkModelStudentCard
                    workModel={activeWorkModel}
                    dark={isDarkStage}
                    compact
                    className="hidden md:block shrink-0"
                  />

                  {(numeracionTargetInfo.required || showCpaLab) && (
                    <CpaInteractiveCapsule
                      mision={activeMission}
                      compact
                      challengeKey={`${currentEntry.entryId}_${attemptCount}`}
                      startEmptyNumeracion={numeracionTargetInfo.required}
                      onNumeracionValueChange={handleBase10ValueChange}
                      numeracionFeedback={numeracionFeedback}
                      numeracionRequirePrompt={numeracionTargetInfo.required}
                    />
                  )}
                </div>
              </div>

              {/* ZONA DERECHA (~33%): Opciones táctiles proporcionales + Feedback */}
              <div className="md:col-span-5 lg:col-span-4 oculux-stage-card p-3 sm:p-3.5 flex-1 md:flex-initial flex flex-col justify-between gap-2 min-h-0 overflow-y-auto md:overflow-visible">
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <span
                    className="text-[11px] font-black uppercase tracking-wider"
                    style={{ color: 'var(--stage-accent)' }}
                  >
                    {pick({
                      es: 'Elige tu respuesta',
                      eu: 'Aukeratu zure erantzuna',
                      ca: 'Tria la teva resposta',
                      gl: 'Elixe a túa resposta',
                    })}
                  </span>
                  {activeCycle === 3 && !answered && (
                    <span
                      className="text-[10px] font-mono opacity-65"
                      style={{ color: 'var(--stage-muted)' }}
                    >
                      1–{shuffledReto.options.length}
                    </span>
                  )}
                </div>

                {blocksHintWarning && !answered && (
                  <div
                    role="status"
                    className="oculux-error-shake rounded-xl border border-amber-500/60 bg-amber-500/15 px-3 py-2 text-xs font-extrabold flex items-center gap-2 shrink-0"
                    style={{ color: isDarkStage ? '#fde68a' : '#92400e' }}
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>
                      {pick({
                        es: 'Primero coloca el número en las Placas, Barras y Cubos.',
                        eu: 'Lehenik jarri zenbakia xafla, barra eta kuboetan.',
                        ca: 'Primer col·loca el nombre a les Plaques, Barres i Cubs.',
                        gl: 'Primeiro coloca o número nas Placas, Barras e Cubos.',
                      })}
                    </span>
                  </div>
                )}

                {usesStructuredWidget && activeResponseFormat ? (
                  <div className="flex-1 min-h-0 flex flex-col justify-center">
                    <ResponseFormatWidget
                      key={`${activeMission.id}_${currentEntry?.entryId || currentReto.id}_${attemptCount}`}
                      responseFormat={activeResponseFormat}
                      seed={`${studentKey}_${activeMission.id}_${currentEntry?.entryId || currentReto.id}_${attemptCount}`}
                      answered={answered}
                      onAnswer={(ok) => handleSubmitStructuredAnswer(ok)}
                    />
                  </div>
                ) : (() => {
                  const useCompactTileGrid =
                    shuffledReto.options.length === 4 &&
                    shuffledReto.options.every((o) => String(o).trim().length <= 12);
                  const optionLetters = ['A', 'B', 'C', 'D'];

                  return (
                    <div className="flex-1 min-h-0 flex flex-col justify-center">
                      <div
                        className={
                          useCompactTileGrid
                            ? 'grid grid-cols-2 gap-2.5 sm:gap-3'
                            : 'grid grid-cols-1 gap-2.5'
                        }
                      >
                        {shuffledReto.options.map((opt, idx) => {
                          const isCorrect = idx === shuffledReto.correctIndex;
                          const isPicked = selectedOpt === idx;
                          let stateCls = '';
                          if (answered) {
                            if (isCorrect) {
                              stateCls =
                                'oculux-success-flash bg-emerald-500/20 border-emerald-500 ring-2 ring-emerald-500';
                            } else if (isPicked) {
                              stateCls =
                                'oculux-error-shake bg-rose-500/20 border-rose-500 ring-2 ring-rose-500';
                            } else {
                              stateCls = 'opacity-45';
                            }
                          }

                          if (useCompactTileGrid) {
                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={answered}
                                onClick={() => handleSelectOption(idx)}
                                className={`oculux-stage-option relative min-h-[72px] sm:min-h-[86px] px-3 py-3 rounded-2xl text-center font-black text-lg sm:text-2xl font-mono tabular-nums flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-default ${stateCls}`}
                              >
                                <span
                                  className="absolute top-2 left-2.5 text-[10px] font-mono font-bold opacity-50"
                                  aria-hidden="true"
                                >
                                  {activeCycle === 3 ? idx + 1 : optionLetters[idx]}
                                </span>
                                <span className="leading-none">{opt}</span>
                                {answered && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute top-2 right-2" />
                                )}
                              </button>
                            );
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleSelectOption(idx)}
                              className={`oculux-stage-option min-h-[50px] px-3.5 py-2.5 rounded-2xl text-left text-sm sm:text-base font-extrabold flex items-center justify-between gap-2.5 cursor-pointer disabled:cursor-default ${stateCls}`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className="w-6 h-6 rounded-lg border border-current/25 text-[11px] font-mono font-black flex items-center justify-center shrink-0 opacity-70"
                                  aria-hidden="true"
                                >
                                  {activeCycle === 3 ? idx + 1 : optionLetters[idx]}
                                </span>
                                <span className="leading-snug">{opt}</span>
                              </span>
                              {answered && isCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {answered && (
                  <CpaErrorScaffoldCard
                    compact
                    isCorrect={Boolean(session.lastAnswerCorrect)}
                    explanation={feedbackExplanation}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    requeuedVariant={session.lastRequeuedVariant}
                    onNext={handleNextReto}
                    nextLabel={
                      session.currentIndex + 1 < session.queue.length
                        ? pick({
                            es: 'Siguiente reto',
                            eu: 'Hurrengo erronka',
                            ca: 'Següent repte',
                            gl: 'Seguinte reto',
                          })
                        : pick({
                            es: 'Ver balance de dominio',
                            eu: 'Ikusi menderatze-balantzea',
                            ca: 'Veure balanç de domini',
                            gl: 'Ver balance de dominio',
                          })
                    }
                  />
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
              es: 'Maestro del Número',
              eu: 'Zenbakiaren Maisua',
              ca: 'Mestre del Nombre',
              gl: 'Mestre do Número',
            })}
            icon={<Calculator className="w-5 h-5" />}
            accent="yellow"
            completedCount={studentProgress.completedByModule.maestro_numero.length}
            isDarkStage={isDarkStage}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {misiones.map((m) => {
              const mKey = `maestro_numero_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const status = getMissionMasteryStatus(studentProgress, 'maestro_numero', m.numero);
              const unlocked =
                Boolean(m.isCustomActivity) ||
                isMissionUnlocked(studentProgress, 'maestro_numero', m.numero, isDocente);
              const access = getMissionAvailability('maestro', m.id);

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
                      topic={resolveMaestroTopicIcon(m)}
                      isDarkStage={isDarkStage}
                      size="sm"
                    />
                  }
                  stars={stars}
                  status={status}
                  unlocked={unlocked}
                  activeCycle={activeCycle}
                  isDarkStage={isDarkStage}
                  accent="yellow"
                  onClick={() => launchSession(m)}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-amber-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => setVista('mapa')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Mapa Maestro',
                  eu: 'Maisu Mapa',
                  ca: 'Mapa Mestre',
                  gl: 'Mapa Mestre',
                })}
              </span>
            </button>
            <div className="text-center">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 block">
                {t('common.mission')} {activeMission.numero} / 12 · {activeMission.bloqueCurricular}
              </span>
              <h3 className="text-lg font-black font-['Fredoka'] text-white">
                {activeMission.titulo}
              </h3>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-black text-amber-300 tabular-nums">
              {pick({ es: 'Meta:', eu: 'Helburua:', ca: 'Meta:', gl: 'Meta:' })}{' '}
              {masterySettings.porcentajeMinimoDesbloqueo}%
            </span>
          </div>

          {session && <MasteryProgressBar session={session} />}

          <InGameHelpBubble
            tip={activeMission.capsulaCpa.ideaClave}
            cycle={activeCycle}
            isDarkStage
          />

          <CpaInteractiveCapsule
            mision={activeMission}
            challengeKey={currentEntry ? `${currentEntry.entryId}_${attemptCount}` : undefined}
            startEmptyNumeracion={numeracionTargetInfo.required}
            onNumeracionValueChange={handleBase10ValueChange}
            numeracionFeedback={numeracionFeedback}
            numeracionRequirePrompt={numeracionTargetInfo.required}
          />

          {session && !session.completed && currentEntry ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                  {currentEntry.isRetry
                    ? pick({
                        es: 'Reto de Refuerzo (misma estrategia, nuevos números)',
                        eu: 'Indartze-erronka (estrategia bera, zenbaki berriak)',
                        ca: 'Repte de Reforç (mateixa estratègia, nous nombres)',
                        gl: 'Reto de Reforzo (mesma estratexia, novos números)',
                      })
                    : pick({
                        es: `Reto práctico #${session.currentIndex + 1}`,
                        eu: `#${session.currentIndex + 1} erronka praktikoa`,
                        ca: `Repte pràctic #${session.currentIndex + 1}`,
                        gl: `Reto práctico #${session.currentIndex + 1}`,
                      })}
                </span>
              </div>

              <h4 className="text-lg font-black text-white">{currentReto.enunciado}</h4>

              <AdaptiveScaffoldPanel
                session={session}
                scaffold={currentEntry.challenge.cpaScaffold}
                onRequestHint={!answered ? handleRequestHint : undefined}
              />

              {blocksHintWarning && !answered && (
                <div
                  role="status"
                  className="rounded-xl border border-amber-400/60 bg-amber-500/15 px-3.5 py-2.5 text-xs font-extrabold text-amber-200 flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>
                    {pick({
                      es: 'Primero coloca el número en las Placas, Barras y Cubos.',
                      eu: 'Lehenik jarri zenbakia xafla, barra eta kuboetan.',
                      ca: 'Primer col·loca el nombre a les Plaques, Barres i Cubs.',
                      gl: 'Primeiro coloca o número nas Placas, Barras e Cubos.',
                    })}
                  </span>
                </div>
              )}

              {usesStructuredWidget && activeResponseFormat ? (
                <ResponseFormatWidget
                  key={`${activeMission.id}_${currentEntry?.entryId || currentReto.id}_${attemptCount}_inline`}
                  responseFormat={activeResponseFormat}
                  seed={`${studentKey}_${activeMission.id}_${currentEntry?.entryId || currentReto.id}_${attemptCount}`}
                  answered={answered}
                  onAnswer={(ok) => handleSubmitStructuredAnswer(ok)}
                />
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledReto.options.map((opt, idx) => {
                  const isCorrect = idx === shuffledReto.correctIndex;
                  const isPicked = selectedOpt === idx;
                  let cls = 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-100';
                  if (answered) {
                    if (isCorrect) cls = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                    else if (isPicked) cls = 'bg-rose-600/30 border-rose-400 text-rose-100';
                    else cls = 'bg-slate-950/60 border-slate-800 text-slate-500';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                      className={`min-h-[52px] p-4 rounded-2xl border-2 text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
              )}

              {answered && (
                <CpaErrorScaffoldCard
                  isCorrect={Boolean(session.lastAnswerCorrect)}
                  explanation={feedbackExplanation}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  requeuedVariant={session.lastRequeuedVariant}
                  onNext={handleNextReto}
                  nextLabel={
                    session.currentIndex + 1 < session.queue.length
                      ? pick({
                          es: 'Siguiente reto',
                          eu: 'Hurrengo erronka',
                          ca: 'Següent repte',
                          gl: 'Seguinte reto',
                        })
                      : pick({
                          es: 'Ver balance de dominio',
                          eu: 'Ikusi menderatze-balantzea',
                          ca: 'Veure balanç de domini',
                          gl: 'Ver balance de dominio',
                        })
                  }
                />
              )}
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
        defaultModulo="maestro_numero"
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
