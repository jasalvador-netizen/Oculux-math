import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  Star,
  Lock,
  Layers,
} from 'lucide-react';
import { useConsoleFullscreen, useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import { CpaInteractiveCapsule } from './math/CpaVisualizers';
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
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { formatCursoLabel, useTranslation } from '../i18n';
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

  const misiones = useMemo(() => getMaestroMissions(cursoNorm, locale), [cursoNorm, locale]);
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
      es: 'Imprimir cápsula CPA y retos para equipo cooperativo',
      eu: 'Inprimatu CPA kapsula eta erronkak talde kooperatiborako',
      ca: 'Imprimir càpsula CPA i reptes per a equip cooperatiu',
      gl: 'Imprimir cápsula CPA e retos para equipo cooperativo',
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
    const isCorrect = idx === shuffledReto.correctIndex;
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

  const handleNextReto = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedOpt(null);
    setAnswered(false);
    setVisualHintManual(false);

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
        >
          {session && !session.completed && currentEntry ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 flex-1 min-h-0">
              {/* ZONA IZQUIERDA: Planteamiento + Cápsula CPA + Apoyo visual */}
              <div className="md:col-span-6 oculux-stage-card p-3 sm:p-4 flex flex-col justify-between gap-2.5 min-h-0 overflow-y-auto max-h-[44dvh] md:max-h-full">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-black uppercase tracking-wider"
                      style={{ color: 'var(--stage-accent)' }}
                    >
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Variante de Refuerzo CPA',
                            eu: 'CPA Indartze-aldaera',
                            ca: 'Variant de Reforç CPA',
                            gl: 'Variante de Reforzo CPA',
                          })
                        : `${activeMission.bloqueCurricular} · #${session.currentIndex + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setShowCpaLab((v) => !v);
                      }}
                      className="oculux-stage-option min-h-[28px] px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Layers className="w-3 h-3 text-amber-500 shrink-0" />
                      <span>
                        {showCpaLab
                          ? pick({ es: 'Ocultar CPA', eu: 'Ezkutatu CPA', ca: 'Amagar CPA', gl: 'Ocultar CPA' })
                          : pick({ es: 'Laboratorio CPA', eu: 'CPA Laborategia', ca: 'Laboratori CPA', gl: 'Laboratorio CPA' })}
                      </span>
                    </button>
                  </div>

                  <h4
                    className="font-black leading-snug"
                    style={{ fontSize: 'clamp(1rem, 1.75vw, 1.35rem)' }}
                  >
                    {currentReto.enunciado}
                  </h4>

                  <InlineVisualHintCard
                    open={isVisualHintOpen}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    onClose={() => setVisualHintManual(false)}
                  />

                  {showCpaLab && (
                    <div className="rounded-2xl bg-slate-950 p-2 border border-slate-800 text-white">
                      <CpaInteractiveCapsule mision={activeMission} />
                    </div>
                  )}
                </div>
              </div>

              {/* ZONA DERECHA: Opciones de respuesta + Feedback */}
              <div className="md:col-span-6 oculux-stage-card p-3 sm:p-4 flex flex-col justify-between gap-2.5 min-h-0">
                <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 flex flex-col justify-center">
                  <div className="grid grid-cols-1 gap-2.5">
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

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handleSelectOption(idx)}
                          className={`oculux-stage-option min-h-[52px] px-4 py-3 rounded-2xl text-left text-sm sm:text-base font-extrabold flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${stateCls}`}
                        >
                          <span>{opt}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            {activeCycle === 3 && !answered && (
                              <span
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-current opacity-60"
                                aria-hidden="true"
                              >
                                {idx + 1}
                              </span>
                            )}
                            {answered && isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {answered && (
                  <CpaErrorScaffoldCard
                    compact
                    isCorrect={Boolean(session.lastAnswerCorrect)}
                    explanation={currentReto.explicacion}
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
        <div className="space-y-5">
          <div className="oculux-stage-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div
                className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider ${
                  isDarkStage ? 'text-amber-300' : 'text-amber-700'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>
                  {pick({
                    es: `Maestro del Número · Enfoque CPA (${formatCursoLabel(cursoNorm, locale)})`,
                    eu: `Zenbakiaren Maisua · CPA Ikuspegia (${formatCursoLabel(cursoNorm, locale)})`,
                    ca: `Mestre del Nombre · Enfocament CPA (${formatCursoLabel(cursoNorm, locale)})`,
                    gl: `Mestre do Número · Enfoque CPA (${formatCursoLabel(cursoNorm, locale)})`,
                  })}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">
                {pick({
                  es: '12 Seminarios de Numeración, Cálculo Flexible, Medida y Geometría',
                  eu: 'Zenbakikuntza, Kalkulu Malgua, Neurria eta Geometriako 12 Mintegi',
                  ca: '12 Seminaris de Numeració, Càlcul Flexible, Mesura i Geometria',
                  gl: '12 Seminarios de Numeración, Cálculo Flexible, Medida e Xeometría',
                })}
              </h2>
            </div>
            <div className="oculux-stage-subcard rounded-2xl px-4 py-3 text-right">
              <span
                className="text-[11px] font-bold block"
                style={{ color: 'var(--stage-muted)' }}
              >
                {pick({ es: 'Dominadas', eu: 'Menderatuak', ca: 'Dominades', gl: 'Dominadas' })}
              </span>
              <span
                className={`text-2xl font-black font-mono tabular-nums ${
                  isDarkStage ? 'text-amber-300' : 'text-amber-700'
                }`}
              >
                {studentProgress.completedByModule.maestro_numero.length} / 12
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {misiones.map((m) => {
              const mKey = `maestro_numero_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const status = getMissionMasteryStatus(studentProgress, 'maestro_numero', m.numero);
              const unlocked = isMissionUnlocked(studentProgress, 'maestro_numero', m.numero, isDocente);

              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && launchSession(m)}
                  style={{ borderRadius: 'var(--stage-radius)' }}
                  className={`group text-left p-4 flex flex-col justify-between gap-3 ${
                    !unlocked
                      ? 'oculux-stage-subcard opacity-60 cursor-not-allowed'
                      : status === 'dominada'
                      ? 'oculux-stage-option !border-amber-400 cursor-pointer'
                      : status === 'en_progreso'
                      ? 'oculux-stage-option !border-cyan-500 cursor-pointer'
                      : 'oculux-stage-option cursor-pointer'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-black uppercase tracking-wide ${
                          isDarkStage ? 'text-amber-300' : 'text-amber-700'
                        }`}
                      >
                        {m.bloqueCurricular}
                      </span>
                      <span
                        className="text-xs font-mono font-black tabular-nums"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        M{m.numero}
                      </span>
                    </div>
                    <h3
                      className={`text-base font-black transition-colors ${
                        isDarkStage ? 'group-hover:text-amber-300' : 'group-hover:text-amber-700'
                      }`}
                    >
                      {m.titulo}
                    </h3>
                    <p className="text-xs line-clamp-2" style={{ color: 'var(--stage-muted)' }}>
                      {m.capsulaCpa.ideaClave}
                    </p>
                  </div>

                  <div
                    className="flex items-center justify-between pt-3 border-t"
                    style={{ borderColor: 'var(--stage-border-subtle)' }}
                  >
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= stars
                              ? 'text-amber-400 fill-amber-400'
                              : isDarkStage
                              ? 'text-slate-700'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    {!unlocked ? (
                      <span
                        className="inline-flex items-center gap-1 text-xs font-bold"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: `Domina M${m.numero - 1}`,
                            eu: `Menderatu M${m.numero - 1}`,
                            ca: `Domina M${m.numero - 1}`,
                            gl: `Domina M${m.numero - 1}`,
                          })}
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`px-3 py-1.5 rounded-xl border border-b-2 text-xs font-black transition-colors ${
                          status === 'dominada'
                            ? 'bg-amber-400 border-amber-600 text-slate-950'
                            : status === 'en_progreso'
                            ? 'bg-cyan-500 border-cyan-700 text-slate-950'
                            : 'bg-amber-400 group-hover:bg-amber-300 border-amber-600 text-slate-950'
                        }`}
                      >
                        {status === 'dominada'
                          ? pick({
                              es: 'Dominada · Rejugar',
                              eu: 'Menderatuta · Berriro jokatu',
                              ca: 'Dominada · Tornar a jugar',
                              gl: 'Dominada · Volver xogar',
                            })
                          : status === 'en_progreso'
                          ? pick({ es: 'En progreso', eu: 'Abian', ca: 'En progrés', gl: 'En progreso' })
                          : pick({
                              es: 'Explorar CPA',
                              eu: 'CPA Esploratu',
                              ca: 'Explorar CPA',
                              gl: 'Explorar CPA',
                            })}
                      </span>
                    )}
                  </div>
                </button>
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

          <CpaInteractiveCapsule mision={activeMission} />

          {session && !session.completed && currentEntry ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-cyan-300">
                  {currentEntry.isRetry
                    ? pick({
                        es: 'Variante de Refuerzo CPA (misma estrategia, nuevos números)',
                        eu: 'CPA Indartze-aldaera (estrategia bera, zenbaki berriak)',
                        ca: 'Variant de Reforç CPA (mateixa estratègia, nous nombres)',
                        gl: 'Variante de Reforzo CPA (mesma estratexia, novos números)',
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

              {answered && (
                <CpaErrorScaffoldCard
                  isCorrect={Boolean(session.lastAnswerCorrect)}
                  explanation={currentReto.explicacion}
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
