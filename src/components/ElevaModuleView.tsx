import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Dices,
  Trophy,
  CheckCircle2,
  ChevronLeft,
  Star,
  Sparkles,
  Layers,
  Lock,
  Gamepad2,
} from 'lucide-react';
import { useRegisterConsoleControls } from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { ShutTheBoxGame } from './math/games/ShutTheBoxGame';
import { El99CardGame } from './math/games/El99CardGame';
import { SudokuMagicSquareGame } from './math/games/SudokuMagicSquareGame';
import { TangramGame } from './math/games/TangramGame';
import { ClassifyOrderGame } from './math/games/ClassifyOrderGame';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import {
  MasteryProgressBar,
  AdaptiveScaffoldPanel,
  CpaErrorScaffoldCard,
  MasterySummaryCard,
} from './math/MasterySessionUI';
import {
  getSalonMissions,
  normalizeCursoPrimaria,
  SalonMision,
  MecanicaSalonJuegos,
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
  createSalonChallengeGenerator,
  type SalonChallengePayload,
} from '../engine/ChallengeGenerator';
import { getPublicStudentAlias } from '../utils/elevaProgressPersistence';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { formatCursoLabel, formatNumberLocale, useTranslation } from '../i18n';
import type {
  Usuario,
  Aula,
  EvaluacionLecturaCompleta,
  GradoSemaforo,
  TipoHabilidadEleva,
} from '../types/assessment';

export type ElevaSectionMode = TipoHabilidadEleva | 'misiones';

interface ElevaModuleViewProps {
  cursoActual: string;
  currentUser: Usuario;
  availableStudents?: Usuario[];
  availableClassrooms?: Aula[];
  onCompleteActivity?: (actId: string) => void;
  initialSection?: ElevaSectionMode;
  sectionRequestKey?: number;
  alumnoObjetivoNombre?: string | null;
  evaluacionActual?: EvaluacionLecturaCompleta | null;
  alumnoEvaluadoInfo?: {
    nombre: string;
    curso: string;
    edad: number;
    textoTitulo: string;
  } | null;
  onAssessmentCompleted?: (
    evaluacion: EvaluacionLecturaCompleta,
    alumnoInfo: { nombre: string; curso: string; edad: number; textoTitulo: string }
  ) => void;
  onRegistrarTresEvidencias?: (
    alumnoNombre: string,
    evidencias: [GradoSemaforo, GradoSemaforo, GradoSemaforo]
  ) => void;
  onRegistrarEvidenciaEleva?: (
    alumnoNombre: string,
    grado: GradoSemaforo,
    detalle?: string
  ) => void;
  onIrATaquitoscopio?: (palabras: string[], distractoras?: string[]) => void;
  onGuardarEnCuaderno?: (notaLomloe: {
    grado: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
    nota: number;
  }) => void;
  onNuevaLectura?: () => void;
}

function isValidShutTheBoxSelection(
  selectedTiles: number[],
  dados: number[],
  ops: ('+' | '-' | '×')[]
): boolean {
  if (selectedTiles.length === 0 || dados.length < 2) return false;
  const sumTiles = selectedTiles.reduce((a, b) => a + b, 0);
  const [d1, d2] = dados;
  const targets = new Set<number>();
  if (ops.includes('+')) targets.add(d1 + d2);
  if (ops.includes('-')) targets.add(Math.abs(d1 - d2));
  if (ops.includes('×')) targets.add(d1 * d2);
  if (targets.has(sumTiles)) return true;
  if (selectedTiles.length === 2 && ops.includes('-')) {
    const diffTiles = Math.abs(selectedTiles[0] - selectedTiles[1]);
    if (targets.has(diffTiles)) return true;
  }
  return false;
}

export const ElevaModuleView: React.FC<ElevaModuleViewProps> = ({
  cursoActual,
  currentUser,
  availableStudents = [],
  onCompleteActivity,
  onRegistrarEvidenciaEleva,
}) => {
  const { locale, t, pick } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual);
  const isDocente = currentUser.rol !== 'alumno';
  const studentKey = normalizeStudentKey(currentUser.id, currentUser.nombre);

  const mecanicaLabels: Record<MecanicaSalonJuegos, { label: string; color: string; icono: string }> =
    useMemo(
      () => ({
        shut_the_box: {
          label: 'Shut the Box',
          color: 'text-emerald-300',
          icono: '🎲',
        },
        el_99: {
          label: pick({
            es: 'El 99 (Cartas)',
            eu: '99a (Kartak)',
            ca: 'El 99 (Cartes)',
            gl: 'O 99 (Cartas)',
          }),
          color: 'text-indigo-300',
          icono: '🃏',
        },
        sudoku_magico: {
          label: pick({
            es: 'Sudoku / Mágico',
            eu: 'Sudokua / Magikoa',
            ca: 'Sudoku / Màgic',
            gl: 'Sudoku / Máxico',
          }),
          color: 'text-cyan-300',
          icono: '🔢',
        },
        tangram: {
          label: pick({
            es: 'Tangram / Mosaico',
            eu: 'Tangrama / Mosaikoa',
            ca: 'Tangram / Mosaic',
            gl: 'Tangram / Mosaico',
          }),
          color: 'text-amber-300',
          icono: '🔺',
        },
        clasificacion_orden: {
          label: pick({
            es: 'Clasifica y Ordena',
            eu: 'Sailkatu eta Ordenatu',
            ca: 'Classifica i Ordena',
            gl: 'Clasifica e Ordena',
          }),
          color: 'text-violet-300',
          icono: '📊',
        },
      }),
      [pick]
    );

  const misiones = useMemo(() => getSalonMissions(cursoNorm, locale), [cursoNorm, locale]);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playTab, setPlayTab] = useState<'retos' | 'tablero'>('retos');

  const [masterySettings, setMasterySettings] = useState(() => getMasterySettings(cursoNorm));
  useEffect(() => {
    setMasterySettings(getMasterySettings(cursoNorm));
    return subscribeToMasterySettings(() => setMasterySettings(getMasterySettings(cursoNorm)));
  }, [cursoNorm]);

  const [session, setSession] = useState<MissionSessionState<SalonChallengePayload> | null>(null);
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState<boolean>(false);
  const [feedbackText, setFeedbackText] = useState<string>('');

  const [vistaDocentePanel, setVistaDocentePanel] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [progressTick, setProgressTick] = useState<number>(0);
  const [lastCompletionInfo, setLastCompletionInfo] = useState<{ pct: number; stars: number } | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const recordedRef = useRef<boolean>(false);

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

  const activeMission: SalonMision = useMemo(
    () => misiones.find((m) => m.numero === selectedMissionNum) || misiones[0],
    [misiones, selectedMissionNum]
  );

  const activeGenerator = useMemo(
    () => createSalonChallengeGenerator(activeMission),
    [activeMission]
  );

  useRegisterConsoleControls({
    canToggleTeacherView: isDocente,
    isTeacherView: vistaDocentePanel,
    onToggleTeacherView: () => setVistaDocentePanel((v) => !v),
  });

  const launchSession = (mision: SalonMision, focusErrors?: ErrorConceptualTipo[]) => {
    gameAudio.playPop();
    const settings = getMasterySettings(cursoNorm);
    const gen = createSalonChallengeGenerator(mision);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    setSelectedMissionNum(mision.numero);
    setSession(
      createMissionSession(gen, {
        retosPorMision: settings.retosPorMision,
        porcentajeMinimoDesbloqueo: settings.porcentajeMinimoDesbloqueo,
        focusErrors,
        seedOffset: nextAttempt * 31,
      })
    );
    setPlayTab('retos');
    setIsPlaying(true);
    setSelectedTiles([]);
    setSelectedChoiceIdx(null);
    setAnswered(false);
    setFeedbackText('');
    setLastCompletionInfo(null);
    recordedRef.current = false;
    startTimeRef.current = Date.now();
  };

  const handleRequestHint = () => {
    setSession((prev) => (prev ? requestMissionVisualHint(prev) : prev));
  };

  const currentEntry = session && !session.completed ? session.queue[session.currentIndex] : null;
  const payload = currentEntry?.challenge.payload;

  const submitResult = (isCorrect: boolean, customExplain?: string) => {
    if (!session || !currentEntry || answered) return;
    setAnswered(true);
    setFeedbackText(customExplain || currentEntry.challenge.explicacionCpa);
    if (isCorrect) gameAudio.playSuccess();
    else gameAudio.playError();
    setSession((prev) =>
      prev ? submitMissionAnswer(prev, activeGenerator, isCorrect) : prev
    );
  };

  const handleConfirmShutBox = () => {
    if (!payload?.shutBox) return;
    const ok = isValidShutTheBoxSelection(
      selectedTiles,
      payload.shutBox.dados,
      payload.shutBox.operacionesPermitidas
    );
    const totalSum = selectedTiles.reduce((a, b) => a + b, 0);
    submitResult(
      ok,
      ok
        ? pick({
            es: `¡Exacto! Combinación válida (${selectedTiles.join(' + ')} = ${totalSum}).`,
            eu: `Zehatza! Konbinazio egokia (${selectedTiles.join(' + ')} = ${totalSum}).`,
            ca: `Exacte! Combinació vàlida (${selectedTiles.join(' + ')} = ${totalSum}).`,
            gl: `Exacto! Combinación válida (${selectedTiles.join(' + ')} = ${totalSum}).`,
          })
        : pick({
            es: `Combinación no válida para estos dados. ${payload.shutBox.solucionEjemplo}.`,
            eu: `Konbinazioa ez da baliozkoa dado hauetarako. ${payload.shutBox.solucionEjemplo}.`,
            ca: `Combinació no vàlida per a aquests daus. ${payload.shutBox.solucionEjemplo}.`,
            gl: `Combinación non válida para estes dados. ${payload.shutBox.solucionEjemplo}.`,
          })
    );
  };

  const handlePickEl99Card = (idx: number) => {
    if (!payload?.el99 || answered) return;
    const card = payload.el99.manoCartas[idx];
    setSelectedChoiceIdx(idx);
    submitResult(card.esSeguro, card.explicacion);
  };

  const handlePickMcq = (idx: number, correctIdx: number) => {
    if (answered) return;
    setSelectedChoiceIdx(idx);
    submitResult(idx === correctIdx);
  };

  const handleNextChallenge = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedTiles([]);
    setSelectedChoiceIdx(null);
    setAnswered(false);
    setFeedbackText('');

    if (nextState.completed && !recordedRef.current) {
      recordedRef.current = true;
      const summary = getMissionMasterySummary(nextState);
      const duracionSegundos = Math.max(12, Math.round((Date.now() - startTimeRef.current) / 1000));

      const { log } = recordMathMissionResult({
        alumnoId: currentUser.id,
        alumnoNombre: getPublicStudentAlias(currentUser),
        colegioId: currentUser.colegioId,
        aulaId: currentUser.aulaId,
        curso: cursoNorm,
        modulo: 'salon_juegos',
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
      onCompleteActivity?.(activeMission.id);
      const grado: GradoSemaforo = summary.mastered
        ? 'Verde'
        : log.porcentaje >= 65
        ? 'Amarillo'
        : 'Naranja';
      onRegistrarEvidenciaEleva?.(getPublicStudentAlias(currentUser), grado, activeMission.titulo);

      if (summary.mastered) {
        gameAudio.playFanfare();
        lanzarConfeti();
      }
    }
  };

  const handleSandboxCompleted = (res: {
    aciertos: number;
    total: number;
    errores: ErrorConceptualTipo[];
  }) => {
    const duracionSegundos = Math.max(8, Math.round((Date.now() - startTimeRef.current) / 1000));
    const { log } = recordMathMissionResult({
      alumnoId: currentUser.id,
      alumnoNombre: getPublicStudentAlias(currentUser),
      colegioId: currentUser.colegioId,
      aulaId: currentUser.aulaId,
      curso: cursoNorm,
      modulo: 'salon_juegos',
      misionNumero: activeMission.numero,
      tituloMision: activeMission.titulo,
      modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
      aciertos: res.aciertos,
      total: res.total,
      duracionSegundos,
      erroresConceptuales: res.errores,
    });
    setProgressTick((tick) => tick + 1);
    onCompleteActivity?.(activeMission.id);
    setLastCompletionInfo({ pct: log.porcentaje, stars: log.estrellas });
    lanzarConfeti();
  };

  if (vistaDocentePanel && isDocente) {
    return (
      <div className="space-y-4">
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      </div>
    );
  }

  const completedNums = studentProgress.completedByModule.salon_juegos || [];
  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  return (
    <div className="space-y-5">
      <WorkModeSelector
        currentModeConfig={workModeConfig}
        onModeConfigChange={setWorkModeConfig}
        availableStudents={availableStudents}
        hideStudentPii={currentUser.rol === 'alumno'}
        onOpenCoEvaluation={() => setShowCoEvalModal(true)}
      />

      {/* Cabecera */}
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-lg">
            <Dices className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
              {t('app.name')} · {formatCursoLabel(cursoNorm, locale)} ·{' '}
              {pick({
                es: `${masterySettings.retosPorMision} Retos por Misión`,
                eu: `${masterySettings.retosPorMision} erronka misioko`,
                ca: `${masterySettings.retosPorMision} reptes per missió`,
                gl: `${masterySettings.retosPorMision} retos por misión`,
              })}
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-['Fredoka'] text-white">
              {pick({
                es: 'Salón de Juegos Matemáticos',
                eu: 'Matematika Jokoen Aretoa',
                ca: 'Saló de Jocs Matemàtics',
                gl: 'Salón de Xogos Matemáticos',
              })}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="px-3.5 py-2 rounded-2xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-2 font-mono tabular-nums">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>
              {pick({ es: 'Dominadas', eu: 'Menderatuak', ca: 'Dominades', gl: 'Dominadas' })}:{' '}
              <strong className="text-emerald-300">{completedNums.length}</strong> / 12
            </span>
          </div>
          {isPlaying && (
            <button
              type="button"
              onClick={() => setIsPlaying(false)}
              className="min-h-[40px] px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>
                {pick({
                  es: 'Ver las 12 Misiones',
                  eu: 'Ikusi 12 misioak',
                  ca: 'Veure les 12 missions',
                  gl: 'Ver as 12 misións',
                })}
              </span>
            </button>
          )}
        </div>
      </div>

      {isPlaying && activeMission ? (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase text-emerald-300">
                  {t('common.mission')} {activeMission.numero} / 12 · {activeMission.titulo}
                </span>
              </div>
              <p className="text-xs text-amber-200 font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {pick({
                    es: 'Pauta Copiloto en papel',
                    eu: 'Kopilotuaren paperezko jarraibidea',
                    ca: 'Pauta Copiloto en paper',
                    gl: 'Pauta Copiloto en papel',
                  })}
                  : {activeMission.reglaCopiloto}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-700">
                <button
                  type="button"
                  onClick={() => setPlayTab('retos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer ${
                    playTab === 'retos'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {pick({
                    es: `Sesión de Dominio (${masterySettings.retosPorMision})`,
                    eu: `Menderatze saioa (${masterySettings.retosPorMision})`,
                    ca: `Sessió de Domini (${masterySettings.retosPorMision})`,
                    gl: `Sesión de Dominio (${masterySettings.retosPorMision})`,
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => setPlayTab('tablero')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black inline-flex items-center gap-1 cursor-pointer ${
                    playTab === 'tablero'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>
                    {pick({
                      es: 'Tablero Completo',
                      eu: 'Taula Osoa',
                      ca: 'Tauler Complet',
                      gl: 'Taboleiro Completo',
                    })}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {playTab === 'retos' ? (
            <div className="bg-slate-950 border border-emerald-500/40 rounded-3xl p-5 sm:p-7 text-white space-y-5">
              {session && <MasteryProgressBar session={session} />}

              {session && !session.completed && currentEntry && payload ? (
                <div className="space-y-5">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-300 block">
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Variante de Refuerzo Lúdico',
                            eu: 'Jolas-indartzeko aldaera',
                            ca: 'Variant de Reforç Lúdic',
                            gl: 'Variante de Reforzo Lúdico',
                          })
                        : payload.tituloReto}
                    </span>
                    <h3 className="text-lg font-black text-white mt-1">{payload.enunciado}</h3>
                  </div>

                  <AdaptiveScaffoldPanel
                    session={session}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    onRequestHint={!answered ? handleRequestHint : undefined}
                  />

                  {/* 1. SHUT THE BOX INTERACTIVO */}
                  {payload.kind === 'shut_the_box_round' && payload.shutBox && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-center gap-4">
                        {payload.shutBox.dados.map((d, i) => (
                          <div
                            key={i}
                            className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-950 font-black font-mono text-3xl flex items-center justify-center shadow-lg border-2 border-slate-300"
                          >
                            {d}
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        {payload.shutBox.fichasDisponibles.map((tile) => {
                          const active = selectedTiles.includes(tile);
                          return (
                            <button
                              key={tile}
                              type="button"
                              disabled={answered}
                              onClick={() => {
                                gameAudio.playPop();
                                setSelectedTiles((prev) =>
                                  prev.includes(tile)
                                    ? prev.filter((x) => x !== tile)
                                    : [...prev, tile]
                                );
                              }}
                              className={`w-12 h-14 rounded-xl border-2 font-mono font-black text-lg cursor-pointer transition-all ${
                                active
                                  ? 'bg-emerald-500 border-emerald-200 text-slate-950 -translate-y-1'
                                  : 'bg-slate-950 border-slate-700 text-white hover:border-emerald-400'
                              }`}
                            >
                              {tile}
                            </button>
                          );
                        })}
                      </div>
                      {!answered && (
                        <div className="flex justify-center">
                          <button
                            type="button"
                            disabled={selectedTiles.length === 0}
                            onClick={handleConfirmShutBox}
                            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-black cursor-pointer"
                          >
                            {pick({
                              es: `Cerrar Fichas (${selectedTiles.reduce((a, b) => a + b, 0)})`,
                              eu: `Fitxak Itxi (${selectedTiles.reduce((a, b) => a + b, 0)})`,
                              ca: `Tancar Fitxes (${selectedTiles.reduce((a, b) => a + b, 0)})`,
                              gl: `Pechar Fichas (${selectedTiles.reduce((a, b) => a + b, 0)})`,
                            })}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. EL 99 INTERACTIVO */}
                  {payload.kind === 'el_99_turn' && payload.el99 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                      <div className="flex items-center justify-center gap-6 text-center">
                        <div className="bg-slate-950 border border-indigo-400/50 rounded-2xl px-6 py-3">
                          <span className="text-[11px] text-slate-400 block">{t('games.el99.total')}</span>
                          <span className="text-3xl font-black font-mono tabular-nums text-indigo-300">
                            {formatNumberLocale(payload.el99.pozoActual, locale)}
                          </span>
                        </div>
                        <div className="bg-slate-950 border border-amber-400/40 rounded-2xl px-6 py-3">
                          <span className="text-[11px] text-slate-400 block">
                            {pick({ es: 'Límite', eu: 'Muga', ca: 'Límit', gl: 'Límite' })}
                          </span>
                          <span className="text-3xl font-black font-mono tabular-nums text-amber-300">
                            {formatNumberLocale(payload.el99.metaLimite, locale)}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {payload.el99.manoCartas.map((card, idx) => (
                          <button
                            key={card.id}
                            type="button"
                            disabled={answered}
                            onClick={() => handlePickEl99Card(idx)}
                            className={`min-h-[78px] rounded-2xl border-2 font-mono font-black text-2xl cursor-pointer transition-all ${
                              answered && card.esSeguro
                                ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                : answered && selectedChoiceIdx === idx && !card.esSeguro
                                ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                : 'bg-slate-950 border-slate-700 hover:border-indigo-400 text-white'
                            }`}
                          >
                            {card.etiqueta}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. SUDOKU / CUADRADO MÁGICO */}
                  {payload.kind === 'sudoku_cell' && payload.sudokuCell && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-center overflow-x-auto">
                        <div
                          className="grid gap-1"
                          style={{
                            gridTemplateColumns: `repeat(${payload.sudokuCell.tableroPreview.length}, minmax(26px, 34px))`,
                          }}
                        >
                          {payload.sudokuCell.tableroPreview.map((row, rIdx) =>
                            row.map((val, cIdx) => {
                              const isTarget =
                                rIdx === payload.sudokuCell!.targetRow &&
                                cIdx === payload.sudokuCell!.targetCol;
                              return (
                                <div
                                  key={`${rIdx}-${cIdx}`}
                                  className={`h-8 rounded flex items-center justify-center text-xs font-mono font-black border ${
                                    isTarget
                                      ? 'bg-amber-400 border-amber-200 text-slate-950 ring-2 ring-amber-300'
                                      : val === null
                                      ? 'bg-slate-950 border-slate-800 text-slate-600'
                                      : 'bg-slate-800 border-slate-700 text-white'
                                  }`}
                                >
                                  {isTarget ? '?' : val ?? '·'}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {payload.sudokuCell.opciones.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              handlePickMcq(idx, payload.sudokuCell!.correctaIndex)
                            }
                            className={`min-h-[54px] rounded-2xl border-2 font-mono font-black text-xl cursor-pointer ${
                              answered && idx === payload.sudokuCell!.correctaIndex
                                ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                : answered && selectedChoiceIdx === idx
                                ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-white'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. TANGRAM / 5. CLASIFICACIÓN Y ORDEN */}
                  {(payload.kind === 'tangram_match' || payload.kind === 'classify_set') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(payload.tangram?.opciones || payload.classify?.opciones || []).map(
                        (opt, idx) => {
                          const cIdx =
                            payload.tangram?.correctaIndex ??
                            payload.classify?.correctaIndex ??
                            0;
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => handlePickMcq(idx, cIdx)}
                              className={`min-h-[52px] p-4 rounded-2xl border-2 text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                                answered && idx === cIdx
                                  ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                  : answered && selectedChoiceIdx === idx
                                  ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                  : 'bg-slate-900 border-slate-700 hover:border-violet-400 text-white'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && idx === cIdx && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        }
                      )}
                    </div>
                  )}

                  {answered && (
                    <CpaErrorScaffoldCard
                      isCorrect={Boolean(session.lastAnswerCorrect)}
                      explanation={feedbackText || currentEntry.challenge.explicacionCpa}
                      scaffold={currentEntry.challenge.cpaScaffold}
                      requeuedVariant={session.lastRequeuedVariant}
                      onNext={handleNextChallenge}
                      nextLabel={
                        session.currentIndex + 1 < session.queue.length
                          ? pick({
                              es: 'Siguiente reto lúdico',
                              eu: 'Hurrengo jolas-erronka',
                              ca: 'Següent repte lúdic',
                              gl: 'Seguinte reto lúdico',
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
                    onBackToMap={() => setIsPlaying(false)}
                  />
                )
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {activeMission.mecanica === 'shut_the_box' && activeMission.shutTheBox && (
                <ShutTheBoxGame
                  config={activeMission.shutTheBox}
                  titulo={activeMission.titulo}
                  onComplete={handleSandboxCompleted}
                />
              )}
              {activeMission.mecanica === 'el_99' && activeMission.el99 && (
                <El99CardGame
                  config={activeMission.el99}
                  titulo={activeMission.titulo}
                  onComplete={handleSandboxCompleted}
                />
              )}
              {activeMission.mecanica === 'sudoku_magico' && activeMission.sudokuMagico && (
                <SudokuMagicSquareGame
                  config={activeMission.sudokuMagico}
                  titulo={activeMission.titulo}
                  onComplete={handleSandboxCompleted}
                />
              )}
              {activeMission.mecanica === 'tangram' && activeMission.tangram && (
                <TangramGame
                  config={activeMission.tangram}
                  titulo={activeMission.titulo}
                  onComplete={handleSandboxCompleted}
                />
              )}
              {activeMission.mecanica === 'clasificacion_orden' &&
                activeMission.clasificacionOrden && (
                  <ClassifyOrderGame
                    config={activeMission.clasificacionOrden}
                    titulo={activeMission.titulo}
                    onComplete={handleSandboxCompleted}
                  />
                )}
              {lastCompletionInfo && (
                <div className="bg-emerald-950/70 border-2 border-emerald-400/60 rounded-2xl p-4 text-sm font-black text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    {pick({
                      es: `Tablero libre completado con ${lastCompletionInfo.pct}% (${lastCompletionInfo.stars} estrellas).`,
                      eu: `Taula librea %${lastCompletionInfo.pct}(e)kin osatuta (${lastCompletionInfo.stars} izar).`,
                      ca: `Tauler lliure completat amb ${lastCompletionInfo.pct}% (${lastCompletionInfo.stars} estrelles).`,
                      gl: `Taboleiro libre completado con ${lastCompletionInfo.pct}% (${lastCompletionInfo.stars} estrelas).`,
                    })}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {misiones.map((m) => {
            const meta = mecanicaLabels[m.mecanica];
            const status = getMissionMasteryStatus(studentProgress, 'salon_juegos', m.numero);
            const unlocked = isMissionUnlocked(studentProgress, 'salon_juegos', m.numero, isDocente);
            const stars = studentProgress.starsByMissionKey[`salon_juegos_${m.numero}`] || 0;

            return (
              <button
                key={m.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && launchSession(m)}
                className={`group text-left rounded-3xl p-4 border-2 transition-all flex flex-col justify-between min-h-[168px] ${
                  !unlocked
                    ? 'bg-slate-950/70 border-slate-800/80 opacity-60 cursor-not-allowed'
                    : status === 'dominada'
                    ? 'bg-slate-900 border-emerald-500/60 hover:border-emerald-400 shadow-md cursor-pointer'
                    : status === 'en_progreso'
                    ? 'bg-slate-900 border-cyan-500/50 cursor-pointer'
                    : 'bg-slate-900/85 border-slate-700/80 hover:border-amber-400 hover:bg-slate-800/90 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-black uppercase tracking-wide ${meta.color}`}>
                    {meta.icono} {meta.label}
                  </span>
                  <span className="text-xs font-mono font-black text-slate-400 tabular-nums">
                    M{m.numero}
                  </span>
                </div>

                <div className="my-2.5">
                  <h3 className="text-base font-black font-['Fredoka'] text-white group-hover:text-amber-300 leading-snug">
                    {m.titulo}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{m.subtitulo}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  {!unlocked ? (
                    <span className="inline-flex items-center gap-1 font-bold text-slate-400">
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
                      className={`font-black ${
                        status === 'dominada'
                          ? 'text-amber-300'
                          : status === 'en_progreso'
                          ? 'text-cyan-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {status === 'dominada'
                        ? pick({ es: 'Dominada →', eu: 'Menderatuta →', ca: 'Dominada →', gl: 'Dominada →' })
                        : status === 'en_progreso'
                        ? pick({ es: 'En progreso →', eu: 'Abian →', ca: 'En progrés →', gl: 'En progreso →' })
                        : `${t('common.play')} →`}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <CoEvaluationModal
        isOpen={showCoEvalModal}
        onClose={() => setShowCoEvalModal(false)}
        pilotoNombre={workModeConfig.pilotoNombre}
        copilotoNombre={
          workModeConfig.copilotoNombre ||
          pick({ es: 'Equipo', eu: 'Taldea', ca: 'Equip', gl: 'Equipo' })
        }
        miembros={workModeConfig.miembros}
        onConfirmEvaluation={() => {
          gameAudio.playSuccess();
          lanzarConfeti();
        }}
      />
    </div>
  );
};
