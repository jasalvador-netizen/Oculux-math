import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Headphones,
  Play,
  Square,
  Star,
  CheckCircle2,
  ChevronLeft,
  Volume2,
  Eye,
  EyeOff,
  FileText,
  Trash2,
  Lock,
} from 'lucide-react';
import { useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { WorkbookPrintModal } from './WorkbookPrintModal';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import {
  MasteryProgressBar,
  AdaptiveScaffoldPanel,
  CpaErrorScaffoldCard,
  MasterySummaryCard,
} from './math/MasterySessionUI';
import {
  getOidoMissions,
  normalizeCursoPrimaria,
  OidoMatematicoMision,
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
  createOidoChallengeGenerator,
  type OidoChallengePayload,
} from '../engine/ChallengeGenerator';
import { shuffleOptionsWithIndex } from '../utils/mathOptionShuffler';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { startBrowserSpeech, stopBrowserSpeech } from '../utils/browserSpeechPlayer';
import { useTranslation } from '../i18n/I18nContext';
import { LOCALE_NATIVE_NAMES } from '../i18n/types';
import { formatCursoLabel } from '../i18n/mathGlossary';
import type { Usuario, GradoSemaforo, ModuloAlumnoId } from '../types/assessment';

interface OidoMaestroViewProps {
  cursoActual: string;
  trimestreActual?: number;
  currentUser?: Usuario;
  availableStudents?: Usuario[];
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  schoolName?: string;
  classroomName?: string;
  onRegistrarEvidenciaOido?: (
    alumnoNombre: string,
    misionId: string,
    nota: number,
    grado: GradoSemaforo,
    criterioId?: string
  ) => void;
}

const SYMBOL_BUTTONS = ['+', '−', '×', '÷', '=', '€', 'cm', 'm', 'kg', 'L', '%'];

export const OidoMaestroView: React.FC<OidoMaestroViewProps> = ({
  cursoActual,
  currentUser,
  availableStudents = [],
  allowedStudentModules,
  allowedCourses,
  schoolName,
  classroomName,
  onRegistrarEvidenciaOido,
}) => {
  const { locale, bcp47, t, pick } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser?.curso);
  const isDocente = Boolean(currentUser && currentUser.rol !== 'alumno');
  const studentKey = normalizeStudentKey(currentUser?.id, currentUser?.nombre);

  const misiones = useMemo(() => getOidoMissions(cursoNorm, locale), [cursoNorm, locale]);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [vista, setVista] = useState<'mapa' | 'consola'>('mapa');

  const [masterySettings, setMasterySettings] = useState(() => getMasterySettings(cursoNorm));
  useEffect(() => {
    setMasterySettings(getMasterySettings(cursoNorm));
    return subscribeToMasterySettings(() => setMasterySettings(getMasterySettings(cursoNorm)));
  }, [cursoNorm]);

  // Audio synthesis state
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [speechEngine, setSpeechEngine] = useState<'web-speech' | 'server-tts' | null>(null);
  const [audioErrorMsg, setAudioErrorMsg] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState<0.85 | 1.0 | 1.15>(1.0);
  const [playCount, setPlayCount] = useState<number>(0);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);
  const [blocNotas, setBlocNotas] = useState<string>('');

  const [session, setSession] = useState<MissionSessionState<OidoChallengePayload> | null>(null);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [qAnswered, setQAnswered] = useState<boolean>(false);

  const [vistaDocente, setVistaDocente] = useState<boolean>(false);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

  const defaultPilotName = pick({
    es: 'Explorador',
    eu: 'Esploratzailea',
    ca: 'Explorador',
    gl: 'Explorador',
  });

  const [workModeConfig, setWorkModeConfig] = useState<WorkModeConfig>(() => ({
    modo: 'individual',
    pilotoId: currentUser?.id || 'alum_local',
    pilotoNombre: currentUser ? getPublicStudentAlias(currentUser) : defaultPilotName,
  }));

  const studentProgress = useMemo(
    () => getStudentMathProgress(studentKey, cursoNorm),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [studentKey, cursoNorm, progressTick]
  );

  const activeMission: OidoMatematicoMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createOidoChallengeGenerator(activeMission),
    [activeMission]
  );

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocente,
    onToggleTeacherView: () => setVistaDocente((v) => !v),
    canPrint: true,
    printTooltip: t('oido.printSheet'),
    onOpenPrint: () => setShowPrintModal(true),
  });

  const stopSpeech = () => {
    stopBrowserSpeech();
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    stopSpeech();
    setSpeechEngine(null);
    setAudioErrorMsg(null);
  }, [locale]);

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const activePayload: OidoChallengePayload = currentEntry?.challenge.payload || {
    tematica: activeMission.tematica,
    tituloCaso: activeMission.titulo,
    guionAudio: activeMission.guionAudio,
    pistasBlocNotas: activeMission.pistasBlocNotas,
    pregunta: activeMission.preguntas[0],
  };

  const handlePlayAudio = () => {
    setAudioErrorMsg(null);
    setPlayCount((c) => c + 1);
    startBrowserSpeech(activePayload.guionAudio, {
      lang: bcp47,
      rate: speechRate,
      onStart: () => {
        setIsSpeaking(true);
        setIsLoadingAudio(false);
        setAudioErrorMsg(null);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
      },
      onError: (msg) => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        setAudioErrorMsg(msg);
      },
      onLoadingChange: (loading) => {
        setIsLoadingAudio(loading);
      },
      onEngineSelected: (engine) => {
        setSpeechEngine(engine);
      },
    });
  };

  const launchSession = (m: OidoMatematicoMision, focusErrors?: ErrorConceptualTipo[]) => {
    stopSpeech();
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createOidoChallengeGenerator(m);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(m.numero);
    setSession(
      createMissionSession(gen, {
        retosPorMision: settings.retosPorMision,
        porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
        focusErrors,
        seedOffset: nextAttempt * 17,
      })
    );
    setVista('consola');
    setBlocNotas('');
    setPlayCount(0);
    setAudioErrorMsg(null);
    setShowTranscript(false);
    setSelectedOpt(null);
    setQAnswered(false);
    recordedRef.current = false;
    startTimeRef.current = Date.now();
  };

  const handleRequestHint = () => {
    setSession((prev) => (prev ? requestMissionVisualHint(prev) : prev));
  };

  const appendToBloc = (text: string) => {
    gameAudio.playPop();
    setBlocNotas((prev) => (prev ? `${prev} ${text}` : text));
  };

  const currentQuestion = activePayload.pregunta;

  const shuffledQuestion = useMemo(
    () =>
      shuffleOptionsWithIndex(
        currentQuestion.opciones,
        currentQuestion.correctaIndex,
        `${studentKey}_${activeMission.id}_${currentEntry?.entryId || currentQuestion.id}_${attemptCount}`
      ),
    [currentQuestion, studentKey, activeMission.id, currentEntry?.entryId, attemptCount]
  );

  const handleSelectOption = (idx: number) => {
    if (qAnswered || !session || !currentEntry) return;
    const isCorrect = idx === shuffledQuestion.correctIndex;
    setSelectedOpt(idx);
    setQAnswered(true);

    if (isCorrect) {
      gameAudio.playSuccess();
    } else {
      gameAudio.playError();
    }

    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, isCorrect, currentQuestion.errorSiFalla) : prev
    );
  };

  const handleNextQuestion = () => {
    if (!session) return;
    stopSpeech();
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedOpt(null);
    setQAnswered(false);
    setShowTranscript(false);
    setBlocNotas('');

    if (nextState.completed && !recordedRef.current) {
      recordedRef.current = true;
      const summary = getMissionMasterySummary(nextState);
      const duracionSegundos = Math.max(15, Math.round((Date.now() - startTimeRef.current) / 1000));

      recordMathMissionResult({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser ? getPublicStudentAlias(currentUser) : 'Explorador',
        colegioId: currentUser?.colegioId,
        aulaId: currentUser?.aulaId,
        curso: cursoNorm,
        modulo: 'oido_matematico',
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

      if (onRegistrarEvidenciaOido) {
        const grado: GradoSemaforo = summary.mastered
          ? 'Verde'
          : summary.accuracyPct >= 60
          ? 'Amarillo'
          : summary.accuracyPct >= 40
          ? 'Naranja'
          : 'Rojo';
        onRegistrarEvidenciaOido(
          currentUser ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim() : 'Alumno',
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

  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <WorkModeSelector
        currentModeConfig={workModeConfig}
        onModeConfigChange={setWorkModeConfig}
        availableStudents={availableStudents}
        hideStudentPii={currentUser?.rol === 'alumno'}
        onOpenCoEvaluation={() => setShowCoEvalModal(true)}
      />

      {vistaDocente && isDocente && (
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      )}

      {vista === 'mapa' ? (
        <div className="space-y-5">
          <div className="bg-slate-900 border border-violet-500/40 rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-violet-300">
                <Headphones className="w-4 h-4" />
                <span>
                  {pick({
                    es: `Oído Matemático · Comprensión Auditiva (${formatCursoLabel(cursoNorm, locale)})`,
                    eu: `Belarri Matematikoa · Entzumen-ulermena (${formatCursoLabel(cursoNorm, locale)})`,
                    ca: `Oïda Matemàtica · Comprensió Auditiva (${formatCursoLabel(cursoNorm, locale)})`,
                    gl: `Oído Matemático · Comprensión Auditiva (${formatCursoLabel(cursoNorm, locale)})`,
                  })}
                </span>
              </div>
              <h2 className="text-2xl font-black font-['Fredoka']">
                {pick({
                  es: '12 Crónicas Sonoras',
                  eu: '12 entzun-kronika',
                  ca: '12 Cròniques Sonores',
                  gl: '12 Crónicas Sonoras',
                })}
              </h2>
            </div>
            <div className="bg-slate-950/80 border border-violet-400/30 rounded-2xl px-4 py-3 text-right">
              <span className="text-[11px] font-bold text-slate-400 block">
                {pick({ es: 'Dominadas', eu: 'Menderatuak', ca: 'Dominades', gl: 'Dominadas' })}
              </span>
              <span className="text-2xl font-black font-mono tabular-nums text-violet-300">
                {studentProgress.completedByModule.oido_matematico.length} / 12
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {misiones.map((m) => {
              const mKey = `oido_matematico_${m.numero}`;
              const stars = studentProgress.starsByMissionKey[mKey] || 0;
              const status = getMissionMasteryStatus(studentProgress, 'oido_matematico', m.numero);
              const unlocked = isMissionUnlocked(studentProgress, 'oido_matematico', m.numero, isDocente);

              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && launchSession(m)}
                  className={`group text-left rounded-3xl p-4 border-2 transition-all flex flex-col justify-between gap-3 shadow-lg ${
                    !unlocked
                      ? 'bg-slate-950/70 border-slate-800/80 opacity-60 cursor-not-allowed'
                      : status === 'dominada'
                      ? 'bg-slate-900/95 hover:bg-slate-900 border-violet-400/60 hover:border-violet-300 cursor-pointer'
                      : status === 'en_progreso'
                      ? 'bg-slate-900/95 hover:bg-slate-900 border-cyan-500/50 cursor-pointer'
                      : 'bg-slate-900/95 hover:bg-slate-900 border-slate-800 hover:border-violet-400/70 cursor-pointer'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wide text-violet-300">
                        {m.tematica}
                      </span>
                      <span className="text-xs font-mono font-black text-slate-400 tabular-nums">
                        M{m.numero}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-white group-hover:text-violet-300">
                      {m.titulo}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {pick({
                        es: `${masterySettings.retosPorMision} audios dinámicos · Bloc guiado`,
                        eu: `${masterySettings.retosPorMision} audio dinamiko · Ohar-blok gidatua`,
                        ca: `${masterySettings.retosPorMision} àudios dinàmics · Bloc guiat`,
                        gl: `${masterySettings.retosPorMision} audios dinámicos · Bloc guiado`,
                      })}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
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
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black ${
                          status === 'dominada'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-violet-600 group-hover:bg-violet-500 text-white'
                        }`}
                      >
                        <Headphones className="w-3.5 h-3.5" />
                        <span>
                          {status === 'dominada'
                            ? pick({ es: 'Dominada', eu: 'Menderatua', ca: 'Dominada', gl: 'Dominada' })
                            : status === 'en_progreso'
                            ? pick({ es: 'En progreso', eu: 'Martxan', ca: 'En progrés', gl: 'En progreso' })
                            : pick({ es: 'Escuchar', eu: 'Entzun', ca: 'Escoltar', gl: 'Escoitar' })}
                        </span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 border border-violet-500/40 rounded-3xl p-5 sm:p-7 text-white shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setVista('mapa');
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Mapa Oído',
                  eu: 'Belarri Mapa',
                  ca: 'Mapa Oïda',
                  gl: 'Mapa Oído',
                })}
              </span>
            </button>

            <div className="text-center">
              <span className="text-[11px] font-black uppercase tracking-wider text-violet-300 block">
                {t('common.mission')} {activeMission.numero} / 12 · {activePayload.tematica}
              </span>
              <h3 className="text-lg font-black font-['Fredoka'] text-white">
                {activeMission.titulo}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {speechEngine === 'server-tts' && (
                <span className="px-2.5 py-1 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                  {t('oido.cloudVoiceActive', { lang: LOCALE_NATIVE_NAMES[locale] })}
                </span>
              )}
              <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-violet-300 tabular-nums whitespace-nowrap">
                {t('oido.listensCount', { count: playCount })}
              </span>
            </div>
          </div>

          {session && <MasteryProgressBar session={session} />}

          {session && !session.completed && currentEntry ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Reproductor + Bloc de Notas Digital */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-slate-900 border border-violet-500/30 rounded-2xl p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-black text-violet-300 uppercase">
                      <Volume2 className="w-4 h-4" />
                      <span>
                        {pick({
                          es: 'Audio sin texto inicial',
                          eu: 'Hasierako testurik gabeko audioa',
                          ca: 'Àudio sense text inicial',
                          gl: 'Audio sen texto inicial',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1" title={t('oido.speedLabel')}>
                      {([0.85, 1.0, 1.15] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setSpeechRate(r)}
                          className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                            speechRate === r
                              ? 'bg-violet-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {r}x
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isLoadingAudio}
                      onClick={handlePlayAudio}
                      className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 text-white text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4" />
                      <span>
                        {isLoadingAudio
                          ? t('oido.loadingAudio')
                          : isSpeaking
                          ? pick({
                              es: 'Reiniciar Audio',
                              eu: 'Audioa berrabiarazi',
                              ca: 'Reiniciar Àudio',
                              gl: 'Reiniciar Audio',
                            })
                          : playCount > 0
                          ? t('oido.replayBtn')
                          : t('oido.listenBtn')}
                      </span>
                    </button>
                    {(isSpeaking || isLoadingAudio) && (
                      <button
                        type="button"
                        onClick={stopSpeech}
                        className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Square className="w-4 h-4" />
                        <span>{t('common.stop')}</span>
                      </button>
                    )}
                  </div>

                  {audioErrorMsg && (
                    <p className="text-[11px] text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-3 py-2">
                      {audioErrorMsg}
                    </p>
                  )}

                  {(isDocente || qAnswered) && (
                    <div className="pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => setShowTranscript((v) => !v)}
                        className="text-xs font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{showTranscript ? t('oido.hideTranscript') : t('oido.showTranscript')}</span>
                      </button>
                      {showTranscript && (
                        <p className="mt-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed">
                          {activePayload.guionAudio}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase">
                      <FileText className="w-4 h-4" />
                      <span>{t('oido.notepadTitle')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBlocNotas('')}
                      className="text-[11px] text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('oido.clearNotes')}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activePayload.pistasBlocNotas.map((pista) => (
                      <button
                        key={pista}
                        type="button"
                        onClick={() => appendToBloc(`${pista} · `)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-cyan-200 cursor-pointer"
                      >
                        + {pista}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {SYMBOL_BUTTONS.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => appendToBloc(sym)}
                        className="min-w-[30px] h-7 px-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-amber-300 cursor-pointer"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>

                  <textarea
                    value={blocNotas}
                    onChange={(e) => setBlocNotas(e.target.value)}
                    rows={4}
                    placeholder={t('oido.notepadPlaceholder')}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-sm font-mono text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </div>

              {/* Panel Derecho */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-violet-300">
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Variante de Refuerzo Auditivo',
                            eu: 'Entzumen-indartze aldaera',
                            ca: 'Variant de Reforç Auditiu',
                            gl: 'Variante de Reforzo Auditivo',
                          })
                        : activePayload.tituloCaso}
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-white leading-snug">
                    {currentQuestion.enunciado}
                  </h4>

                  <AdaptiveScaffoldPanel
                    session={session}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    onRequestHint={!qAnswered ? handleRequestHint : undefined}
                  />

                  <div className="grid grid-cols-1 gap-2.5">
                    {shuffledQuestion.options.map((opt, idx) => {
                      const isCorrect = idx === shuffledQuestion.correctIndex;
                      const isPicked = selectedOpt === idx;
                      let cls = 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-slate-100';
                      if (qAnswered) {
                        if (isCorrect) cls = 'bg-emerald-600/30 border-emerald-400 text-emerald-100';
                        else if (isPicked) cls = 'bg-rose-600/30 border-rose-400 text-rose-100';
                        else cls = 'bg-slate-950/60 border-slate-800 text-slate-500';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={qAnswered}
                          onClick={() => handleSelectOption(idx)}
                          className={`min-h-[50px] p-4 rounded-2xl border-2 text-left text-sm font-bold transition-all flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <span>{opt}</span>
                          {qAnswered && isCorrect && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {qAnswered && (
                  <CpaErrorScaffoldCard
                    isCorrect={Boolean(session.lastAnswerCorrect)}
                    explanation={currentQuestion.explicacion}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    requeuedVariant={session.lastRequeuedVariant}
                    onNext={handleNextQuestion}
                    nextLabel={
                      session.currentIndex + 1 < session.queue.length
                        ? pick({
                            es: 'Siguiente reto sonoro',
                            eu: 'Hurrengo entzumen-erronka',
                            ca: 'Següent repte sonor',
                            gl: 'Seguinte reto sonoro',
                          })
                        : pick({
                            es: 'Ver balance de dominio',
                            eu: 'Menderatze-balantzea ikusi',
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
        </div>
      )}

      <WorkbookPrintModal
        isOpen={showPrintModal}
        onClose={() => setShowPrintModal(false)}
        cursoActual={cursoNorm}
        defaultModulo="oido_matematico"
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
