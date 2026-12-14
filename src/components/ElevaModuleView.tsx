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
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  useConsoleFullscreen,
  useRegisterConsoleControls,
} from '../context/ConsoleHeaderContext';
import { WorkModeSelector, WorkModeConfig, CoEvaluationModal } from './WorkModeSelector';
import { ShutTheBoxGame } from './math/games/ShutTheBoxGame';
import { El99CardGame } from './math/games/El99CardGame';
import { SudokuMagicSquareGame } from './math/games/SudokuMagicSquareGame';
import { TangramGame, getTangramPiecePoints } from './math/games/TangramGame';
import { ClassifyOrderGame } from './math/games/ClassifyOrderGame';
import {
  LogicVisualSetsGame,
  type LogicVisualSessionResult,
} from './math/games/LogicVisualSetsGame';
import {
  CardGamesArena,
  type CardArenaSessionResult,
} from './math/games/CardGamesArena';
import { PlayingCard } from './math/games/cards/PlayingCard';
import {
  SPANISH_SUITS,
  type CardRank,
  type CardSuit,
  type DeckStyle,
} from './math/games/cards/cardTypes';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';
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
import {
  SHUT_THE_BOX_TILES,
  findMatchingShutTheBoxMove,
  formatShutBoxMoveText,
  getShutTheBoxValidMoves,
} from '../engine/shutTheBoxRules';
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
    detalle?: string,
    compIdOverride?: string
  ) => void;
  onIrATaquitoscopio?: (palabras: string[], distractoras?: string[]) => void;
  onGuardarEnCuaderno?: (notaLomloe: {
    grado: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
    nota: number;
  }) => void;
  onNuevaLectura?: () => void;
}

// Validación de Cierra la Caja delegada a findMatchingShutTheBoxMove (1..9, +, -, ×, ÷, o dados sueltos)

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
  const bridge = useOculuxBridgeOptional();
  const activeCycle = bridge?.activeCycle ?? 2;
  const [showLogicArena, setShowLogicArena] = useState<boolean>(false);
  const [showCardsArena, setShowCardsArena] = useState<boolean>(false);
  const [el99RetoDeck, setEl99RetoDeck] = useState<DeckStyle>('espanola');
  const [playTab, setPlayTab] = useState<'retos' | 'tablero'>('retos');

  const [masterySettings, setMasterySettings] = useState(() => getMasterySettings(cursoNorm));
  useEffect(() => {
    setMasterySettings(getMasterySettings(cursoNorm));
    return subscribeToMasterySettings(() => setMasterySettings(getMasterySettings(cursoNorm)));
  }, [cursoNorm]);

  const [session, setSession] = useState<MissionSessionState<SalonChallengePayload> | null>(null);
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [shutBoxClosedTiles, setShutBoxClosedTiles] = useState<number[]>([]);
  const [shutBoxDiceOverride, setShutBoxDiceOverride] = useState<[number, number] | null>(null);
  const [tangramProbeRot, setTangramProbeRot] = useState<number>(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [selectedChoiceIndices, setSelectedChoiceIndices] = useState<number[]>([]);
  const [answered, setAnswered] = useState<boolean>(false);
  const [feedbackText, setFeedbackText] = useState<string>('');

  const [vistaDocentePanel, setVistaDocentePanel] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [showWorkModeModal, setShowWorkModeModal] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => gameAudio.isEnabled());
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

  const inGameFullscreen =
    !(vistaDocentePanel && isDocente) && (isPlaying || showLogicArena || showCardsArena);

  useConsoleFullscreen(inGameFullscreen);

  useEffect(() => {
    return gameAudio.subscribe(setSoundEnabled);
  }, []);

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
    setPlayTab(mision.mecanica === 'shut_the_box' ? 'tablero' : 'retos');
    setIsPlaying(true);
    setSelectedTiles([]);
    setShutBoxClosedTiles([]);
    setShutBoxDiceOverride(null);
    setSelectedChoiceIdx(null);
    setSelectedChoiceIndices([]);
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

  useEffect(() => {
    setTangramProbeRot(currentEntry?.challenge.payload.tangram?.rotacionInicial ?? 0);
  }, [currentEntry?.challenge.instanceId, currentEntry?.challenge.payload.tangram?.rotacionInicial]);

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

  const pickPlayableDiceForOpenTiles = (
    openTiles: number[],
    preferred?: [number, number]
  ): [number, number] => {
    if (preferred && getShutTheBoxValidMoves(preferred, openTiles).length > 0) {
      return preferred;
    }
    const candidates: [number, number][] = [];
    for (let a = 1; a <= 6; a += 1) {
      for (let b = 1; b <= 6; b += 1) {
        if (getShutTheBoxValidMoves([a, b], openTiles).length > 0) {
          candidates.push([a, b]);
        }
      }
    }
    if (candidates.length === 0) return preferred || [1, 2];
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  const activeShutBoxDice: [number, number] | null =
    payload?.kind === 'shut_the_box_round' && payload.shutBox
      ? shutBoxDiceOverride || [payload.shutBox.dados[0], payload.shutBox.dados[1]]
      : null;

  const openShutBoxTiles = SHUT_THE_BOX_TILES.filter(
    (num) => !shutBoxClosedTiles.includes(num)
  );

  const handleConfirmShutBox = () => {
    if (!payload?.shutBox || !activeShutBoxDice) return;
    const [d1, d2] = activeShutBoxDice;
    const matched = findMatchingShutTheBoxMove(
      selectedTiles,
      [d1, d2],
      openShutBoxTiles
    );
    const ok = matched !== null;
    const moveText = matched ? formatShutBoxMoveText(matched, locale) : '';
    const fallbackMoves = getShutTheBoxValidMoves([d1, d2], openShutBoxTiles);
    const exampleText =
      fallbackMoves.length > 0
        ? formatShutBoxMoveText(fallbackMoves[0], locale)
        : payload.shutBox.solucionEjemplo;

    if (ok && matched) {
      setShutBoxClosedTiles((prev) =>
        Array.from(new Set([...prev, ...matched.tiles]))
      );
    }

    submitResult(
      ok,
      ok
        ? pick({
            es: `¡Exacto! Jugada válida: ${moveText}.`,
            eu: `Zehatza! Jokaldi egokia: ${moveText}.`,
            ca: `Exacte! Jugada vàlida: ${moveText}.`,
            gl: `Exacto! Xogada válida: ${moveText}.`,
          })
        : pick({
            es: `Jugada no válida para estos dados. Ejemplo válido: ${exampleText}.`,
            eu: `Jokaldi hau ez da baliozkoa dado hauetarako. Adibide egokia: ${exampleText}.`,
            ca: `Jugada no vàlida per a aquests daus. Exemple vàlid: ${exampleText}.`,
            gl: `Xogada non válida para estes dados. Exemplo válido: ${exampleText}.`,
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

  const handleToggleMultiChoice = (idx: number) => {
    if (answered) return;
    gameAudio.playPop();
    setSelectedChoiceIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const handleConfirmMultiClassify = () => {
    if (answered || !payload?.classify?.correctaIndices) return;
    const expected = [...payload.classify.correctaIndices].sort((a, b) => a - b);
    const chosen = [...selectedChoiceIndices].sort((a, b) => a - b);
    const isOk =
      expected.length === chosen.length && expected.every((val, i) => val === chosen[i]);
    submitResult(isOk);
  };

  const handleNextChallenge = () => {
    if (!session) return;
    const nextState = advanceMissionQueue(session, activeGenerator);
    setSession(nextState);
    setSelectedTiles([]);
    setSelectedChoiceIdx(null);
    setSelectedChoiceIndices([]);
    setAnswered(false);
    setFeedbackText('');

    const nextEntry = !nextState.completed ? nextState.queue[nextState.currentIndex] : null;
    const nextPayload = nextEntry?.challenge.payload;
    if (nextPayload?.kind === 'shut_the_box_round' && nextPayload.shutBox) {
      let currentClosed = shutBoxClosedTiles;
      if (currentClosed.length >= SHUT_THE_BOX_TILES.length) {
        currentClosed = [];
        setShutBoxClosedTiles([]);
      }
      const nextOpen = SHUT_THE_BOX_TILES.filter((n) => !currentClosed.includes(n));
      const [nd1, nd2] = nextPayload.shutBox.dados;
      setShutBoxDiceOverride(pickPlayableDiceForOpenTiles(nextOpen, [nd1, nd2]));
    } else {
      setShutBoxDiceOverride(null);
    }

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

  const handleLogicVisualComplete = (result: LogicVisualSessionResult) => {
    const titulo = `Lógica Visual y Conjuntos · ${result.grade}º EP (${result.level})`;
    recordMathMissionResult({
      alumnoId: currentUser.id,
      alumnoNombre: getPublicStudentAlias(currentUser),
      colegioId: currentUser.colegioId,
      aulaId: currentUser.aulaId,
      curso: `${result.grade}º Primaria`,
      modulo: 'salon_juegos',
      misionNumero: 13,
      tituloMision: titulo,
      modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
      aciertos: result.correctFirstTry,
      total: result.totalChallenges,
      duracionSegundos: result.duracionSegundos,
      estadoDominio: result.scorePct >= 75 ? 'dominada' : 'en_progreso',
      skipMissionCount: true,
    });
    setProgressTick((tick) => tick + 1);
    onCompleteActivity?.(`logica_visual_${result.grade}_${result.level}`);
    onRegistrarEvidenciaEleva?.(
      getPublicStudentAlias(currentUser),
      result.gradoSemaforo,
      `${titulo} · ${result.lomloeCriterion}`,
      'lengua_ce4'
    );
  };

  const handleCardArenaComplete = (result: CardArenaSessionResult) => {
    const modeLabel =
      result.mode === 'suma_objetivo'
        ? 'Suma con Naipes'
        : result.mode === 'series'
        ? 'Series de Naipes'
        : result.mode === 'probabilidad'
        ? 'Probabilidad con Naipes'
        : 'Enteros Rojo/Negro';
    const titulo = `Mesa de Naipes · ${modeLabel} (${result.grade}º EP)`;
    recordMathMissionResult({
      alumnoId: currentUser.id,
      alumnoNombre: getPublicStudentAlias(currentUser),
      colegioId: currentUser.colegioId,
      aulaId: currentUser.aulaId,
      curso: `${result.grade}º Primaria`,
      modulo: 'salon_juegos',
      misionNumero: 14,
      tituloMision: titulo,
      modo: workModeConfig.modo === 'individual' ? 'individual' : 'copiloto',
      aciertos: result.aciertos,
      total: result.total,
      duracionSegundos: result.duracionSegundos,
      estadoDominio: result.scorePct >= 75 ? 'dominada' : 'en_progreso',
      skipMissionCount: true,
    });
    setProgressTick((tick) => tick + 1);
    onCompleteActivity?.(`naipes_${result.mode}_${result.grade}`);
    onRegistrarEvidenciaEleva?.(
      getPublicStudentAlias(currentUser),
      result.gradoSemaforo,
      titulo,
      'lengua_ce4'
    );
  };

  if (vistaDocentePanel && isDocente) {
    return (
      <div className="space-y-4">
        <MathTeacherPanel cursoInicial={cursoNorm} availableStudents={availableStudents} />
      </div>
    );
  }

  const completedNums = (studentProgress.completedByModule.salon_juegos || []).filter(
    (n) => n >= 1 && n <= 12
  );
  const summary = session?.completed ? getMissionMasterySummary(session) : null;
  const nextMissionObj = misiones.find((m) => m.numero === activeMission.numero + 1);

  const exitFullscreenGame = () => {
    setIsPlaying(false);
    setShowLogicArena(false);
    setShowCardsArena(false);
    setShowWorkModeModal(false);
  };

  const fullscreenGameTitle = showCardsArena
    ? pick({
        es: 'Mesa de Naipes',
        eu: 'Karta Mahaia',
        ca: 'Taula de Cartes',
        gl: 'Mesa de Naipes',
      })
    : showLogicArena
    ? pick({
        es: 'Lógica Visual',
        eu: 'Ikus-Logika',
        ca: 'Lògica Visual',
        gl: 'Lóxica Visual',
      })
    : activeMission
    ? `M${activeMission.numero} · ${activeMission.titulo}`
    : '';

  return (
    <div
      className={
        inGameFullscreen
          ? 'flex-1 min-h-0 h-full flex flex-col bg-slate-950/50'
          : 'space-y-5'
      }
    >
      {inGameFullscreen ? (
        <div className="h-12 px-2.5 sm:px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={exitFullscreenGame}
            className="min-h-[34px] px-2.5 sm:px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white flex items-center gap-1 cursor-pointer shrink-0"
            aria-label={pick({
              es: 'Volver al Salón de Juegos',
              eu: 'Itzuli Jokoen Aretora',
              ca: 'Tornar al Saló de Jocs',
              gl: 'Volver ao Salón de Xogos',
            })}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">
              {pick({ es: 'Salón', eu: 'Aretoa', ca: 'Saló', gl: 'Salón' })}
            </span>
          </button>

          <div className="min-w-0 flex-1 text-center sm:text-left px-1">
            <h2 className="text-xs sm:text-sm font-black font-['Fredoka'] text-white truncate">
              {fullscreenGameTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isPlaying && !showLogicArena && !showCardsArena && (
              <div className="inline-flex rounded-xl bg-slate-950 p-0.5 border border-slate-700">
                <button
                  type="button"
                  onClick={() => setPlayTab('retos')}
                  className={`min-h-[30px] px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] font-black cursor-pointer ${
                    playTab === 'retos'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {pick({ es: 'Retos', eu: 'Erronkak', ca: 'Reptes', gl: 'Retos' })}
                </button>
                <button
                  type="button"
                  onClick={() => setPlayTab('tablero')}
                  className={`min-h-[30px] px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] font-black inline-flex items-center gap-1 cursor-pointer ${
                    playTab === 'tablero'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Gamepad2 className="w-3 h-3 hidden sm:inline" />
                  <span>{pick({ es: 'Tablero', eu: 'Taula', ca: 'Tauler', gl: 'Taboleiro' })}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowWorkModeModal(true)}
              className="min-h-[34px] px-2 sm:px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
              title={pick({
                es: 'Modo de trabajo',
                eu: 'Lan modua',
                ca: 'Mode de treball',
                gl: 'Modo de traballo',
              })}
            >
              {workModeConfig.modo === 'individual' ? (
                <User className="w-3.5 h-3.5 text-cyan-300" />
              ) : (
                <Users className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span className="hidden sm:inline">
                {workModeConfig.modo === 'individual' ? '1P' : 'Equipo'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => gameAudio.toggle()}
              className="min-h-[34px] w-[34px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>
        </div>
      ) : (
        <>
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
            </div>
          </div>
        </>
      )}

      <div
        className={
          inGameFullscreen
            ? 'flex-1 min-h-0 w-full max-w-[1400px] mx-auto px-2 py-1.5 sm:p-3 lg:p-4 flex flex-col overflow-y-auto'
            : ''
        }
      >
      {showCardsArena ? (
        <CardGamesArena
          cursoActual={cursoNorm}
          onSessionComplete={handleCardArenaComplete}
        />
      ) : showLogicArena ? (
        <LogicVisualSetsGame
          cursoActual={cursoNorm}
          studentKey={studentKey}
          modoLabel={
            workModeConfig.modo === 'individual'
              ? pick({ es: 'Individual', eu: 'Banakakoa', ca: 'Individual', gl: 'Individual' })
              : pick({ es: 'Cooperativo', eu: 'Taldekoa', ca: 'Cooperatiu', gl: 'Cooperativo' })
          }
          onSessionComplete={handleLogicVisualComplete}
        />
      ) : isPlaying && activeMission ? (
        <div className="flex-1 min-h-0 h-full flex flex-col gap-2 sm:gap-3">
          {playTab === 'retos' ? (
            <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl sm:rounded-3xl p-2.5 sm:p-6 text-white flex-1 min-h-0 h-full flex flex-col justify-between gap-2 sm:gap-4">
              {session && <MasteryProgressBar session={session} />}

              {session && !session.completed && currentEntry && payload ? (
                <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-4">
                  <div className="shrink-0">
                    <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-emerald-300 block">
                      {currentEntry.isRetry
                        ? pick({
                            es: 'Variante de Refuerzo Lúdico',
                            eu: 'Jolas-indartzeko aldaera',
                            ca: 'Variant de Reforç Lúdic',
                            gl: 'Variante de Reforzo Lúdico',
                          })
                        : payload.tituloReto}
                    </span>
                    <h3 className="text-xs sm:text-lg font-black text-white mt-0.5 leading-snug">
                      {payload.kind === 'shut_the_box_round' && activeShutBoxDice
                        ? pick({
                            es: `Dados [${activeShutBoxDice[0]}] y [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) o usa ambos para cerrar fichas (1–9).`,
                            eu: `Dadoak [${activeShutBoxDice[0]}] eta [${activeShutBoxDice[1]}]: konbinatu (+, −, ×, ÷) edo erabili biak fitxak ixteko (1–9).`,
                            ca: `Daus [${activeShutBoxDice[0]}] i [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) o usa tots dos per tancar fitxes (1–9).`,
                            gl: `Dados [${activeShutBoxDice[0]}] e [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) ou usa ambos para pechar fichas (1–9).`,
                          })
                        : payload.enunciado}
                    </h3>
                  </div>

                  <AdaptiveScaffoldPanel
                    session={session}
                    scaffold={currentEntry.challenge.cpaScaffold}
                    onRequestHint={!answered ? handleRequestHint : undefined}
                  />

                  {/* 1. SHUT THE BOX INTERACTIVO */}
                  {payload.kind === 'shut_the_box_round' && payload.shutBox && activeShutBoxDice && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2.5 sm:p-4 space-y-2.5 sm:space-y-4">
                      <div className="flex items-center justify-center gap-3 sm:gap-4">
                        {activeShutBoxDice.map((d, i) => (
                          <div
                            key={i}
                            className="w-11 h-11 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-slate-100 text-slate-950 font-black font-mono text-xl sm:text-3xl flex items-center justify-center shadow-lg border-2 border-slate-300"
                          >
                            {d}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5 sm:gap-2 max-w-2xl mx-auto">
                        {SHUT_THE_BOX_TILES.map((tile) => {
                          const isClosed = shutBoxClosedTiles.includes(tile);
                          const active = selectedTiles.includes(tile);
                          return (
                            <button
                              key={tile}
                              type="button"
                              disabled={answered || isClosed}
                              onClick={() => {
                                if (isClosed) return;
                                gameAudio.playPop();
                                setSelectedTiles((prev) =>
                                  prev.includes(tile)
                                    ? prev.filter((x) => x !== tile)
                                    : [...prev, tile]
                                );
                              }}
                              className={`h-11 sm:h-14 rounded-xl border-2 font-mono font-black text-base sm:text-lg transition-all flex flex-col items-center justify-center ${
                                isClosed
                                  ? 'bg-slate-950/90 border-slate-800 text-slate-500 cursor-not-allowed'
                                  : active
                                  ? 'bg-emerald-500 border-emerald-200 text-slate-950 -translate-y-0.5 cursor-pointer'
                                  : 'bg-slate-950 border-slate-700 text-white hover:border-emerald-400 cursor-pointer'
                              }`}
                            >
                              {isClosed ? (
                                <>
                                  <span className="line-through opacity-60">{tile}</span>
                                  <span className="text-[10px] leading-none text-emerald-400">✓</span>
                                </>
                              ) : (
                                <span>{tile}</span>
                              )}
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
                            className="w-full sm:w-auto min-h-[40px] sm:min-h-[44px] px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-black cursor-pointer"
                          >
                            {pick({
                              es: `Cerrar Fichas (${[...selectedTiles].sort((a, b) => a - b).join(', ')})`,
                              eu: `Fitxak Itxi (${[...selectedTiles].sort((a, b) => a - b).join(', ')})`,
                              ca: `Tancar Fitxes (${[...selectedTiles].sort((a, b) => a - b).join(', ')})`,
                              gl: `Pechar Fichas (${[...selectedTiles].sort((a, b) => a - b).join(', ')})`,
                            })}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. EL 99 INTERACTIVO CON NAIPES REALISTAS */}
                  {payload.kind === 'el_99_turn' && payload.el99 && (
                    <div className="oculux-felt-green border-2 sm:border-4 border-[#5C3A21]/80 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 space-y-2.5 sm:space-y-4 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-center">
                          <div className="bg-black/35 border border-amber-300/45 rounded-xl sm:rounded-2xl px-3 py-1 sm:px-5 sm:py-2">
                            <span className="text-[10px] sm:text-[11px] text-amber-200 font-bold block">{t('games.el99.total')}</span>
                            <span className="text-xl sm:text-3xl font-black font-mono tabular-nums text-white">
                              {formatNumberLocale(payload.el99.pozoActual, locale)}
                            </span>
                          </div>
                          <div className="bg-black/35 border border-white/20 rounded-xl sm:rounded-2xl px-3 py-1 sm:px-5 sm:py-2">
                            <span className="text-[10px] sm:text-[11px] text-white/75 font-bold block">
                              {pick({ es: 'Límite', eu: 'Muga', ca: 'Límit', gl: 'Límite' })}
                            </span>
                            <span className="text-xl sm:text-3xl font-black font-mono tabular-nums text-amber-300">
                              {formatNumberLocale(payload.el99.metaLimite, locale)}
                            </span>
                          </div>
                        </div>

                        <div className="inline-flex items-center p-0.5 sm:p-1 rounded-xl bg-black/35 border border-white/15 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEl99RetoDeck('espanola')}
                            className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer ${
                              el99RetoDeck === 'espanola'
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-white/80 hover:text-white'
                            }`}
                          >
                            <span className="sm:hidden">Esp</span>
                            <span className="hidden sm:inline">Baraja Española</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEl99RetoDeck('francesa')}
                            className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold cursor-pointer ${
                              el99RetoDeck === 'francesa'
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-white/80 hover:text-white'
                            }`}
                          >
                            <span className="sm:hidden">Fra</span>
                            <span className="hidden sm:inline">Baraja Francesa</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-nowrap sm:flex-wrap items-end justify-center gap-1.5 sm:gap-5 pt-1 pb-0.5">
                        {payload.el99.manoCartas.map((card, idx) => {
                          const absVal = Math.abs(card.delta);
                          const isSpecial = card.delta < 0 || absVal >= 10 || !Number.isInteger(card.delta);
                          const suit: CardSuit =
                            card.delta < 0
                              ? idx % 2 === 0
                                ? 'espadas'
                                : 'bastos'
                              : SPANISH_SUITS[idx % SPANISH_SUITS.length];
                          const rank: CardRank =
                            absVal >= 1 && absVal <= 9 && Number.isInteger(absVal)
                              ? (absVal as CardRank)
                              : card.delta === -10
                              ? 12
                              : 10;
                          const resulting = Number((payload.el99!.pozoActual + card.delta).toFixed(1));
                          const isSelected = selectedChoiceIdx === idx;
                          const badgeText = isSpecial ? card.etiqueta : undefined;
                          const showWarn = answered && !card.esSeguro && isSelected;
                          const showValid = answered && card.esSeguro;
                          return (
                            <div key={card.id} className="flex flex-col items-center gap-1">
                              <PlayingCard
                                deckStyle={el99RetoDeck}
                                suit={suit}
                                rank={rank}
                                actionBadge={badgeText}
                                customCornerLabel={!Number.isInteger(card.delta) ? card.etiqueta : undefined}
                                size={activeCycle === 1 ? 'md' : 'sm'}
                                selected={isSelected || showValid}
                                disabled={answered}
                                dimmed={answered && !card.esSeguro && !isSelected}
                                warningLabel={showWarn ? 'Se pasa' : undefined}
                                subLabel={
                                  answered
                                    ? `→ ${formatNumberLocale(resulting, locale)}`
                                    : card.etiqueta
                                }
                                dealDelayMs={idx * 50}
                                fanAngleDeg={activeCycle === 1 ? 0 : (idx - 1.5) * 3}
                                onClick={() => handlePickEl99Card(idx)}
                                ariaLabel={`Carta ${card.etiqueta}`}
                              />
                              {answered && card.esSeguro && (
                                <span className="text-[10px] sm:text-[11px] font-black text-emerald-200">
                                  Válida
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 3. SUDOKU / CUADRADO MÁGICO */}
                  {payload.kind === 'sudoku_cell' && payload.sudokuCell && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 items-center">
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2.5 sm:p-4 flex justify-center">
                        <div
                          className="grid gap-1"
                          style={{
                            gridTemplateColumns: `repeat(${payload.sudokuCell.tableroPreview.length}, minmax(24px, 32px))`,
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
                                  className={`h-7 sm:h-8 rounded flex items-center justify-center text-xs font-mono font-black border ${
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
                      <div className="grid grid-cols-2 gap-2">
                        {payload.sudokuCell.opciones.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              handlePickMcq(idx, payload.sudokuCell!.correctaIndex)
                            }
                            className={`min-h-[42px] sm:min-h-[54px] rounded-xl sm:rounded-2xl border-2 font-mono font-black text-base sm:text-xl cursor-pointer ${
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

                  {/* 4. TANGRAM VISUAL Y MANIPULATIVO (1º-4º) O POR ÁNGULOS (5º-6º) */}
                  {payload.kind === 'tangram_match' &&
                  payload.tangram?.visualOnly &&
                  payload.tangram.opcionesRotacion ? (
                    <div className="space-y-2 sm:space-y-3">
                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-4 flex flex-col items-center justify-center gap-1 sm:gap-2">
                          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-300 text-center">
                            {pick({
                              es: 'Hueco silueta',
                              eu: 'Hutsunea',
                              ca: 'Buit silueta',
                              gl: 'Oco silueta',
                            })}
                          </span>
                          <svg
                            viewBox="-55 -55 110 110"
                            className="w-20 h-20 sm:w-28 sm:h-28 bg-slate-950 rounded-xl border border-slate-800"
                            aria-hidden="true"
                          >
                            <polygon
                              points={getTangramPiecePoints(payload.tangram.formaTipo, 1)}
                              transform={`rotate(${payload.tangram.rotacionObjetivo})`}
                              fill="rgba(255,255,255,0.14)"
                              stroke="rgba(250,204,21,0.85)"
                              strokeWidth={2.5}
                              strokeDasharray="5 3"
                            />
                          </svg>
                          <span className="text-[11px] sm:text-xs font-bold text-slate-300 truncate max-w-full">
                            {payload.tangram.formaNombre}
                          </span>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 sm:p-4 flex flex-col items-center justify-center gap-1 sm:gap-2">
                          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-cyan-300 text-center">
                            {pick({
                              es: 'Tu pieza',
                              eu: 'Zure pieza',
                              ca: 'La teva peça',
                              gl: 'A túa peza',
                            })}
                          </span>
                          <svg
                            viewBox="-55 -55 110 110"
                            className="w-20 h-20 sm:w-28 sm:h-28 bg-slate-950 rounded-xl border border-slate-800"
                            aria-hidden="true"
                          >
                            <polygon
                              points={getTangramPiecePoints(payload.tangram.formaTipo, 1)}
                              transform={`rotate(${tangramProbeRot})`}
                              fill={payload.tangram.formaColor || '#3b82f6'}
                              fillOpacity={0.9}
                              stroke="#ffffff"
                              strokeWidth={2}
                            />
                          </svg>
                          <div className="flex gap-1.5 w-full">
                            <button
                              type="button"
                              onClick={() => {
                                gameAudio.playPop();
                                setTangramProbeRot((r) => ((r - 45) % 360 + 360) % 360);
                              }}
                              className="flex-1 min-h-[32px] sm:min-h-[38px] px-1.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] sm:text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span>
                                {pick({
                                  es: 'Izq.',
                                  eu: 'Ezk.',
                                  ca: 'Esq.',
                                  gl: 'Esq.',
                                })}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                gameAudio.playPop();
                                setTangramProbeRot((r) => (r + 45) % 360);
                              }}
                              className="flex-1 min-h-[32px] sm:min-h-[38px] px-1.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <RotateCw className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span>
                                {pick({
                                  es: 'Der.',
                                  eu: 'Esk.',
                                  ca: 'Dreta',
                                  gl: 'Der.',
                                })}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                        {payload.tangram.opciones.map((opt, idx) => {
                          const cIdx = payload.tangram!.correctaIndex;
                          const rot = payload.tangram!.opcionesRotacion![idx] ?? 0;
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => handlePickMcq(idx, cIdx)}
                              className={`p-2 sm:p-3 rounded-xl sm:rounded-2xl border-2 flex flex-col items-center justify-center gap-1 sm:gap-2 cursor-pointer transition-all ${
                                answered && idx === cIdx
                                  ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                  : answered && selectedChoiceIdx === idx
                                  ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                  : 'bg-slate-900 border-slate-700 hover:border-amber-400 text-white'
                              }`}
                            >
                              <svg viewBox="-50 -50 100 100" className="w-14 h-14 sm:w-20 sm:h-20" aria-hidden="true">
                                <polygon
                                  points={getTangramPiecePoints(payload.tangram!.formaTipo, 0.9)}
                                  transform={`rotate(${rot})`}
                                  fill={payload.tangram!.formaColor || '#3b82f6'}
                                  fillOpacity={0.9}
                                  stroke="#ffffff"
                                  strokeWidth={2}
                                />
                              </svg>
                              <span className="text-[11px] sm:text-xs font-black flex items-center gap-1">
                                <span>{opt}</span>
                                {answered && idx === cIdx && (
                                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : payload.kind === 'classify_set' &&
                    payload.classify?.multiSelect &&
                    payload.classify.correctaIndices ? (
                    <div className="space-y-2 sm:space-y-3">
                      <div className="text-[11px] sm:text-xs font-bold text-amber-200/90">
                        {pick({
                          es: 'Marca todos los contenedores correctos y pulsa Comprobar:',
                          eu: 'Markatu edukiontzi zuzen guztiak eta sakatu Egiaztatu:',
                          ca: 'Marca tots els contenidors correctes i prem Comprovar:',
                          gl: 'Marca todos os contedores correctos e preme Comprobar:',
                        })}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                        {payload.classify.opciones.map((opt, idx) => {
                          const isSelected = selectedChoiceIndices.includes(idx);
                          const isExpected = payload.classify!.correctaIndices!.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleToggleMultiChoice(idx)}
                              className={`min-h-[44px] sm:min-h-[56px] p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-all ${
                                answered
                                  ? isExpected && isSelected
                                    ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                    : isExpected && !isSelected
                                    ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                                    : !isExpected && isSelected
                                    ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                  : isSelected
                                  ? 'bg-amber-400 border-white text-slate-950 shadow-md'
                                  : 'bg-slate-900 border-slate-700 hover:border-violet-400 text-white'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isExpected && (
                                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {!answered && (
                        <button
                          type="button"
                          disabled={selectedChoiceIndices.length === 0}
                          onClick={handleConfirmMultiClassify}
                          className="w-full min-h-[42px] sm:min-h-[48px] rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
                        >
                          {pick({
                            es: 'Comprobar contenedores',
                            eu: 'Edukiontziak egiaztatu',
                            ca: 'Comprovar contenidors',
                            gl: 'Comprobar contedores',
                          })}
                        </button>
                      )}
                    </div>
                  ) : (
                    (payload.kind === 'tangram_match' || payload.kind === 'classify_set') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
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
                                className={`min-h-[44px] sm:min-h-[52px] p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                                  answered && idx === cIdx
                                    ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                                    : answered && selectedChoiceIdx === idx
                                    ? 'bg-rose-600/30 border-rose-400 text-rose-100'
                                    : 'bg-slate-900 border-slate-700 hover:border-violet-400 text-white'
                                }`}
                              >
                                <span>{opt}</span>
                                {answered && idx === cIdx && (
                                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    )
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
            <div className="flex-1 min-h-0 h-full flex flex-col gap-2">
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
                  curso={activeMission.curso}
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
                <div className="bg-emerald-950/70 border-2 border-emerald-400/60 rounded-2xl p-2.5 sm:p-4 text-xs sm:text-sm font-black text-emerald-200 flex items-center gap-2 shrink-0">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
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
        <div className="space-y-4">
          {/* Arenas destacadas: Lógica Visual y Mesa de Naipes */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="rounded-[var(--radius-card)] border-2 border-[var(--primary)]/50 bg-[var(--bg-card)] text-[var(--text-main)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-[var(--primary)]">
                    {pick({
                      es: 'Juego manipulativo · Venn · Mapas Mentales · Carroll',
                      eu: 'Joko manipulatiboa · Venn · Buru-mapak · Carroll',
                      ca: 'Joc manipulatiu · Venn · Mapes Mentals · Carroll',
                      gl: 'Xogo manipulativo · Venn · Mapas Mentais · Carroll',
                    })}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">
                    {pick({
                      es: 'Lógica Visual y Conjuntos',
                      eu: 'Ikus-Logika eta Multzoak',
                      ca: 'Lògica Visual i Conjunts',
                      gl: 'Lóxica Visual e Conxuntos',
                    })}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {pick({
                      es: 'Clasifica bloques lógicos, propiedades numéricas y cardinalidad en 4 niveles.',
                      eu: 'Sailkatu bloke logikoak eta propietate matematikoak 4 mailatan.',
                      ca: 'Classifica blocs lògics, propietats numèriques i cardinalitat en 4 nivells.',
                      gl: 'Clasifica bloques lóxicos e propiedades numéricas en 4 niveis.',
                    })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setIsPlaying(false);
                  setShowCardsArena(false);
                  setShowLogicArena(true);
                }}
                className="oculux-cycle-btn px-5 py-3 bg-[var(--primary)] text-white font-black text-sm shrink-0 whitespace-nowrap cursor-pointer"
              >
                {pick({
                  es: 'Abrir Lógica →',
                  eu: 'Ireki Logika →',
                  ca: 'Obrir Lògica →',
                  gl: 'Abrir Lóxica →',
                })}
              </button>
            </div>

            <div className="rounded-[var(--radius-card)] border-2 border-emerald-600/45 bg-[var(--bg-card)] text-[var(--text-main)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#0F5132] text-amber-300 border border-amber-300/40 flex items-center justify-center shrink-0 shadow-sm font-black text-xl">
                  ♠
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    {pick({
                      es: 'Baraja Española y Francesa · Suma 10/15 · Series · Probabilidad',
                      eu: 'Karta Espainiarra eta Frantsesa · Batura 10/15 · Serieak',
                      ca: 'Baralla Espanyola i Francesa · Suma 10/15 · Sèries · Probabilitat',
                      gl: 'Baralla Española e Francesa · Suma 10/15 · Series · Probabilidade',
                    })}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black">
                    {pick({
                      es: 'Mesa de Naipes Matemáticos',
                      eu: 'Karta Matematikoen Mahaia',
                      ca: 'Taula de Cartes Matemàtiques',
                      gl: 'Mesa de Naipes Matemáticos',
                    })}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {pick({
                      es: 'Naipes físicos sobre tapete: escoba del 10/15, escaleras numéricas, probabilidad y enteros rojo/negro.',
                      eu: 'Karta fisikoak tapetean: 10/15eko batura, serieak, probabilitatea eta osoak.',
                      ca: 'Cartes físiques sobre tapet: suma 10/15, sèries numèriques, probabilitat i enters.',
                      gl: 'Naipes físicos sobre tapete: suma 10/15, series numéricas, probabilidade e enteiros.',
                    })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setIsPlaying(false);
                  setShowLogicArena(false);
                  setShowCardsArena(true);
                }}
                className="oculux-cycle-btn px-5 py-3 bg-[#0F5132] hover:bg-[#146c43] text-white font-black text-sm shrink-0 whitespace-nowrap cursor-pointer"
              >
                {pick({
                  es: 'Abrir Naipes →',
                  eu: 'Ireki Kartak →',
                  ca: 'Obrir Cartes →',
                  gl: 'Abrir Naipes →',
                })}
              </button>
            </div>
          </div>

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
                className={`group text-left rounded-2xl sm:rounded-3xl p-4 sm:p-5 border-2 transition-all flex flex-col justify-between min-h-[180px] shadow-md ${
                  !unlocked
                    ? 'bg-slate-950/70 border-slate-800/80 opacity-60 cursor-not-allowed'
                    : status === 'dominada'
                    ? 'bg-gradient-to-br from-emerald-950/90 via-[#0F1D36] to-slate-900 border-emerald-500/60 hover:border-amber-400 shadow-[0_8px_20px_rgba(16,185,129,0.2)] cursor-pointer'
                    : status === 'en_progreso'
                    ? 'bg-gradient-to-br from-cyan-950/90 via-[#0F1D36] to-slate-900 border-cyan-500/60 hover:border-amber-400 shadow-[0_8px_20px_rgba(6,182,212,0.2)] cursor-pointer'
                    : 'bg-gradient-to-br from-[#0F274A]/90 via-[#0B1D39] to-slate-900 border-emerald-600/40 hover:border-amber-400 hover:shadow-[0_8px_24px_rgba(251,191,36,0.25)] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#0F5132] text-amber-300 border border-amber-300/40 flex items-center justify-center text-sm font-black shadow-sm">
                      {meta.icono}
                    </span>
                    <span className={`text-xs font-black uppercase tracking-wide ${meta.color}`}>
                      {meta.label}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-black text-amber-300/80 bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 rounded-full tabular-nums">
                    M{m.numero}
                  </span>
                </div>

                <div className="my-3">
                  <h3 className="text-base sm:text-lg font-black font-['Fredoka'] text-white group-hover:text-amber-300 leading-snug">
                    {m.titulo}
                  </h3>
                  <p className="text-xs text-slate-300/80 mt-1 line-clamp-2">{m.subtitulo}</p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-emerald-500/20 text-xs">
                  <div className="flex items-center gap-1">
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
                      className={`oculux-cycle-btn px-3 py-1.5 rounded-xl font-black text-xs ${
                        status === 'dominada'
                          ? 'bg-[#0F5132] text-amber-200 border border-amber-300/40'
                          : status === 'en_progreso'
                          ? 'bg-cyan-700 text-white'
                          : 'bg-[#0F5132] hover:bg-[#146c43] text-white'
                      }`}
                    >
                      {status === 'dominada'
                        ? pick({ es: 'Dominada ✓', eu: 'Menderatuta ✓', ca: 'Dominada ✓', gl: 'Dominada ✓' })
                        : status === 'en_progreso'
                        ? pick({ es: 'Continuar →', eu: 'Jarraitu →', ca: 'Continuar →', gl: 'Continuar →' })
                        : pick({ es: 'Jugar Misión →', eu: 'Jolastu →', ca: 'Jugar →', gl: 'Xogar →' })}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
          </div>
        </div>
      )}
      </div>

      {showWorkModeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={() => setShowWorkModeModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-4 space-y-3 shadow-2xl max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-white">
                {pick({
                  es: 'Modo de Trabajo en Equipo',
                  eu: 'Taldeko Lan Modua',
                  ca: 'Mode de Treball en Equip',
                  gl: 'Modo de Traballo en Equipo',
                })}
              </span>
              <button
                type="button"
                onClick={() => setShowWorkModeModal(false)}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <WorkModeSelector
              currentModeConfig={workModeConfig}
              onModeConfigChange={setWorkModeConfig}
              availableStudents={availableStudents}
              hideStudentPii={currentUser.rol === 'alumno'}
              onOpenCoEvaluation={() => {
                setShowWorkModeModal(false);
                setShowCoEvalModal(true);
              }}
            />
          </div>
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
