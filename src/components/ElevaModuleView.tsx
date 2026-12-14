import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Dices,
  Trophy,
  CheckCircle2,
  Star,
  Sparkles,
  Layers,
  Lock,
  Gamepad2,
  RotateCcw,
  RotateCw,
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
  VisualContainerBoard,
  type PlacedMiniItem,
} from './math/games/VisualContainerBoard';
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
import { MathTeacherPanel } from './math/MathTeacherPanel';
import {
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

  const { activeCycle, isDarkStage } = useStageTheme(cursoNorm);

  const mecanicaLabels: Record<MecanicaSalonJuegos, { label: string; color: string; icono: string }> =
    useMemo(
      () => ({
        shut_the_box: {
          label: 'Shut the Box',
          color: isDarkStage ? 'text-emerald-300' : 'text-emerald-700',
          icono: '🎲',
        },
        el_99: {
          label: pick({
            es: 'El 99 (Cartas)',
            eu: '99a (Kartak)',
            ca: 'El 99 (Cartes)',
            gl: 'O 99 (Cartas)',
          }),
          color: isDarkStage ? 'text-indigo-300' : 'text-indigo-700',
          icono: '🃏',
        },
        sudoku_magico: {
          label: pick({
            es: 'Sudoku / Mágico',
            eu: 'Sudokua / Magikoa',
            ca: 'Sudoku / Màgic',
            gl: 'Sudoku / Máxico',
          }),
          color: isDarkStage ? 'text-cyan-300' : 'text-sky-700',
          icono: '🔢',
        },
        tangram: {
          label: pick({
            es: 'Tangram / Mosaico',
            eu: 'Tangrama / Mosaikoa',
            ca: 'Tangram / Mosaic',
            gl: 'Tangram / Mosaico',
          }),
          color: isDarkStage ? 'text-amber-300' : 'text-amber-700',
          icono: '🔺',
        },
        clasificacion_orden: {
          label: pick({
            es: 'Clasifica y Ordena',
            eu: 'Sailkatu eta Ordenatu',
            ca: 'Classifica i Ordena',
            gl: 'Clasifica e Ordena',
          }),
          color: isDarkStage ? 'text-violet-300' : 'text-violet-700',
          icono: '📊',
        },
      }),
      [isDarkStage, pick]
    );

  const misiones = useMemo(() => getSalonMissions(cursoNorm, locale), [cursoNorm, locale]);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(1);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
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
  const [classifyContainerHistory, setClassifyContainerHistory] = useState<Record<string, PlacedMiniItem[]>>({});
  const [isVisualHintOpen, setIsVisualHintOpen] = useState<boolean>(false);

  const [vistaDocentePanel, setVistaDocentePanel] = useState<boolean>(false);
  const [showCoEvalModal, setShowCoEvalModal] = useState<boolean>(false);
  const [showWorkModeModal, setShowWorkModeModal] = useState<boolean>(false);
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
    setClassifyContainerHistory({});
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

  useEffect(() => {
    if (!session || session.completed || !currentEntry) {
      setIsVisualHintOpen(false);
      return;
    }
    setIsVisualHintOpen(
      session.adaptive.scaffoldingLevel === 1 || session.adaptive.currentHintUsed
    );
  }, [
    currentEntry?.challenge.instanceId,
    session?.completed,
    session?.adaptive.scaffoldingLevel,
    session?.adaptive.currentHintUsed,
  ]);

  const handleToggleVisualHint = () => {
    setIsVisualHintOpen((prev) => {
      const next = !prev;
      if (next && session && !answered && !session.adaptive.currentHintUsed) {
        handleRequestHint();
      }
      return next;
    });
  };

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

  const recordSessionCompletion = (nextState: MissionSessionState<SalonChallengePayload>) => {
    if (!nextState.completed || recordedRef.current) return;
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
  };

  const handleVisualClassifyCompleted = (firstTry: boolean) => {
    if (!session) return;
    const submitted = submitMissionAnswer(session, activeGenerator, firstTry);
    const nextState = advanceMissionQueue(submitted, activeGenerator);
    setSession(nextState);
    setSelectedTiles([]);
    setSelectedChoiceIdx(null);
    setSelectedChoiceIndices([]);
    setAnswered(false);
    setFeedbackText('');
    recordSessionCompletion(nextState);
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

    recordSessionCompletion(nextState);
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

  const shortcutOptionsCount =
    payload?.kind === 'sudoku_cell' && payload.sudokuCell
      ? payload.sudokuCell.opciones.length
      : payload?.kind === 'tangram_match' && payload.tangram
      ? payload.tangram.opciones.length
      : payload?.kind === 'el_99_turn' && payload.el99
      ? payload.el99.manoCartas.length
      : payload?.kind === 'classify_set' &&
        payload.classify &&
        payload.classify.subtipo !== 'clasificar_contenedores' &&
        !payload.classify.multiSelect
      ? payload.classify.opciones.length
      : 0;

  useCycle3KeyboardShortcuts({
    enabled:
      inGameFullscreen &&
      isPlaying &&
      playTab === 'retos' &&
      !showLogicArena &&
      !showCardsArena &&
      !session?.completed &&
      activeCycle === 3 &&
      shortcutOptionsCount > 0,
    optionCount: shortcutOptionsCount,
    answered,
    onSelectOption: (idx) => {
      if (!payload) return;
      if (payload.kind === 'sudoku_cell' && payload.sudokuCell) {
        handlePickMcq(idx, payload.sudokuCell.correctaIndex);
      } else if (payload.kind === 'tangram_match' && payload.tangram) {
        handlePickMcq(idx, payload.tangram.correctaIndex);
      } else if (payload.kind === 'el_99_turn' && payload.el99) {
        handlePickEl99Card(idx);
      } else if (
        payload.kind === 'classify_set' &&
        payload.classify &&
        payload.classify.subtipo !== 'clasificar_contenedores' &&
        !payload.classify.multiSelect
      ) {
        handlePickMcq(idx, payload.classify.correctaIndex);
      }
    },
    onNext: handleNextChallenge,
  });

  const salonBackLabel = pick({ es: 'Salón', eu: 'Aretoa', ca: 'Saló', gl: 'Salón' });

  const renderExecutionContent = () => {
    if (showCardsArena) {
      return (
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
          <CardGamesArena
            cursoActual={cursoNorm}
            onSessionComplete={handleCardArenaComplete}
          />
        </div>
      );
    }

    if (showLogicArena) {
      return (
        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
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
        </div>
      );
    }

    if (isPlaying && activeMission) {
      if (playTab === 'tablero') {
        return (
          <div className="flex-1 min-h-0 h-full flex flex-col gap-2 overflow-hidden">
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
              <div className="oculux-success-flash rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/60 p-2.5 sm:p-3 text-xs sm:text-sm font-black text-emerald-500 flex items-center gap-2 shrink-0">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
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
        );
      }

      if (session && !session.completed && currentEntry && payload) {
        const promptTitle = currentEntry.isRetry
          ? pick({
              es: 'Variante de Refuerzo Lúdico',
              eu: 'Jolas-indartzeko aldaera',
              ca: 'Variant de Reforç Lúdic',
              gl: 'Variante de Reforzo Lúdico',
            })
          : payload.tituloReto;

        const promptText =
          payload.kind === 'shut_the_box_round' && activeShutBoxDice
            ? pick({
                es: `Dados [${activeShutBoxDice[0]}] y [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) o usa ambos para cerrar fichas (1–9).`,
                eu: `Dadoak [${activeShutBoxDice[0]}] eta [${activeShutBoxDice[1]}]: konbinatu (+, −, ×, ÷) edo erabili biak fitxak ixteko (1–9).`,
                ca: `Daus [${activeShutBoxDice[0]}] i [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) o usa tots dos per tancar fitxes (1–9).`,
                gl: `Dados [${activeShutBoxDice[0]}] e [${activeShutBoxDice[1]}]: combina (+, −, ×, ÷) ou usa ambos para pechar fichas (1–9).`,
              })
            : payload.enunciado;

        // Modo clasificación visual por contenedores: 2 columnas propias dentro de 100dvh
        if (
          payload.kind === 'classify_set' &&
          payload.classify?.subtipo === 'clasificar_contenedores' &&
          payload.classify.containerMetas
        ) {
          return (
            <VisualContainerBoard
              challengeId={currentEntry.challenge.instanceId}
              itemTexto={payload.classify.itemTexto}
              visualKey={payload.classify.visualKey}
              isVisualOnly={payload.classify.isVisualOnly}
              containers={payload.classify.containerMetas}
              correctContainerIds={
                payload.classify.correctaContainerIds &&
                payload.classify.correctaContainerIds.length > 0
                  ? payload.classify.correctaContainerIds
                  : [
                      payload.classify.containerMetas[payload.classify.correctaIndex]?.id ??
                        payload.classify.containerMetas[0].id,
                    ]
              }
              multiSelect={Boolean(payload.classify.multiSelect)}
              placedHistory={classifyContainerHistory}
              headerPrompt={
                <div>
                  <span
                    className="text-[11px] font-black uppercase tracking-wider block"
                    style={{ color: 'var(--stage-accent)' }}
                  >
                    {promptTitle}
                  </span>
                  <h3 className="text-[clamp(0.95rem,2.3vw,1.25rem)] font-black leading-snug mt-0.5">
                    {promptText}
                  </h3>
                </div>
              }
              inlineHint={
                <InlineVisualHintCard
                  open={isVisualHintOpen}
                  scaffold={currentEntry.challenge.cpaScaffold}
                  onClose={() => setIsVisualHintOpen(false)}
                />
              }
              onCorrectDrop={(containerId, item) => {
                setClassifyContainerHistory((prev) => {
                  const existing = prev[containerId] || [];
                  if (existing.some((x) => x.id === item.id)) return prev;
                  return {
                    ...prev,
                    [containerId]: [...existing, item],
                  };
                });
              }}
              onChallengeCompleted={handleVisualClassifyCompleted}
            />
          );
        }

        // Resto de retos: Distribución adaptativa en 2 columnas (Horizontal) / Apilada compacta (Vertical)
        return (
          <div
            key={currentEntry.challenge.instanceId}
            className="oculux-challenge-enter flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-4 items-stretch"
          >
            {/* ZONA IZQUIERDA: Planteamiento + Elemento gráfico/manipulativo + Pista inline */}
            <div className="md:col-span-5 oculux-stage-card p-3 sm:p-5 flex flex-col justify-between gap-2.5 min-h-0 overflow-y-auto">
              <div className="shrink-0">
                <span
                  className="text-[11px] font-black uppercase tracking-wider block"
                  style={{ color: 'var(--stage-accent)' }}
                >
                  {promptTitle}
                </span>
                <h3 className="text-[clamp(0.95rem,2.3vw,1.3rem)] font-black leading-snug mt-0.5">
                  {promptText}
                </h3>
              </div>

              {/* Elemento gráfico según mecánica */}
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center">
                {payload.kind === 'shut_the_box_round' && activeShutBoxDice && (
                  <div className="oculux-stage-subcard w-full rounded-2xl p-3 sm:p-5 flex flex-col items-center justify-center gap-2">
                    <div className="flex items-center justify-center gap-4">
                      {activeShutBoxDice.map((d, i) => (
                        <div
                          key={i}
                          className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-white text-slate-950 font-black font-mono text-2xl sm:text-4xl flex items-center justify-center shadow-lg border-2 border-b-4 border-slate-300"
                        >
                          {d}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {payload.kind === 'el_99_turn' && payload.el99 && (
                  <div className="oculux-felt-green w-full border-2 sm:border-4 border-[#5C3A21]/85 rounded-2xl p-3 sm:p-4 space-y-2.5 text-white">
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-black/35 border border-amber-300/45 rounded-xl px-3 py-2">
                        <span className="text-[10px] text-amber-200 font-bold block">
                          {t('games.el99.total')}
                        </span>
                        <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-white">
                          {formatNumberLocale(payload.el99.pozoActual, locale)}
                        </span>
                      </div>
                      <div className="bg-black/35 border border-white/20 rounded-xl px-3 py-2">
                        <span className="text-[10px] text-white/75 font-bold block">
                          {pick({ es: 'Límite', eu: 'Muga', ca: 'Límit', gl: 'Límite' })}
                        </span>
                        <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-amber-300">
                          {formatNumberLocale(payload.el99.metaLimite, locale)}
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <div className="inline-flex items-center p-0.5 rounded-xl bg-black/35 border border-white/15">
                        <button
                          type="button"
                          onClick={() => setEl99RetoDeck('espanola')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            el99RetoDeck === 'espanola'
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          Baraja Española
                        </button>
                        <button
                          type="button"
                          onClick={() => setEl99RetoDeck('francesa')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            el99RetoDeck === 'francesa'
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-white/80 hover:text-white'
                          }`}
                        >
                          Baraja Francesa
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {payload.kind === 'sudoku_cell' && payload.sudokuCell && (
                  <div className="oculux-stage-subcard w-full rounded-2xl p-3 sm:p-4 flex justify-center">
                    <div
                      className="grid gap-1.5"
                      style={{
                        gridTemplateColumns: `repeat(${payload.sudokuCell.tableroPreview.length}, minmax(28px, 38px))`,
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
                              className={`h-8 sm:h-10 rounded-lg flex items-center justify-center text-sm font-mono font-black border-2 ${
                                isTarget
                                  ? 'bg-amber-400 border-amber-600 text-slate-950 ring-2 ring-amber-300'
                                  : val === null
                                  ? 'bg-slate-950/60 border-slate-700/50 text-slate-500'
                                  : 'bg-slate-900 border-slate-700 text-white'
                              }`}
                            >
                              {isTarget ? '?' : val ?? '·'}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {payload.kind === 'tangram_match' &&
                  payload.tangram?.visualOnly &&
                  payload.tangram.opcionesRotacion && (
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <div className="oculux-stage-subcard rounded-2xl p-2 sm:p-3 flex flex-col items-center justify-center gap-1">
                        <span
                          className="text-[10px] font-black uppercase tracking-wider text-center"
                          style={{ color: 'var(--stage-accent)' }}
                        >
                          {pick({
                            es: 'Hueco silueta',
                            eu: 'Hutsunea',
                            ca: 'Buit silueta',
                            gl: 'Oco silueta',
                          })}
                        </span>
                        <svg
                          viewBox="-55 -55 110 110"
                          className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-950 rounded-xl border border-slate-800"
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
                        <span
                          className="text-[11px] font-bold truncate max-w-full"
                          style={{ color: 'var(--stage-muted)' }}
                        >
                          {payload.tangram.formaNombre}
                        </span>
                      </div>

                      <div className="oculux-stage-subcard rounded-2xl p-2 sm:p-3 flex flex-col items-center justify-center gap-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-sky-500 text-center">
                          {pick({
                            es: 'Tu pieza',
                            eu: 'Zure pieza',
                            ca: 'La teva peça',
                            gl: 'A túa peza',
                          })}
                        </span>
                        <svg
                          viewBox="-55 -55 110 110"
                          className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-950 rounded-xl border border-slate-800"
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
                        <div className="flex gap-1 w-full">
                          <button
                            type="button"
                            onClick={() => {
                              gameAudio.playPop();
                              setTangramProbeRot((r) => ((r - 45) % 360 + 360) % 360);
                            }}
                            className="oculux-stage-option flex-1 min-h-[30px] px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>
                              {pick({ es: 'Izq.', eu: 'Ezk.', ca: 'Esq.', gl: 'Esq.' })}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              gameAudio.playPop();
                              setTangramProbeRot((r) => (r + 45) % 360);
                            }}
                            className="flex-1 min-h-[30px] px-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-2 text-slate-950 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>
                              {pick({ es: 'Der.', eu: 'Esk.', ca: 'Dreta', gl: 'Der.' })}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
              </div>

              <InlineVisualHintCard
                open={isVisualHintOpen}
                scaffold={currentEntry.challenge.cpaScaffold}
                onClose={() => setIsVisualHintOpen(false)}
              />
            </div>

            {/* ZONA DERECHA: Acción y Respuesta centradas verticalmente */}
            <div className="md:col-span-7 oculux-stage-card p-3 sm:p-5 flex flex-col justify-center gap-2.5 sm:gap-3 min-h-0">
              <div className="flex-1 min-h-0 flex flex-col justify-center gap-2.5">
                {/* 1. SHUT THE BOX */}
                {payload.kind === 'shut_the_box_round' && payload.shutBox && activeShutBoxDice && (
                  <>
                    <div className="grid grid-cols-3 gap-2 sm:gap-2.5 max-w-md w-full mx-auto">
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
                            className={`oculux-stage-option h-12 sm:h-14 rounded-xl font-mono font-black text-lg sm:text-xl flex flex-col items-center justify-center ${
                              isClosed
                                ? 'opacity-40 cursor-not-allowed'
                                : active
                                ? '!bg-emerald-500 !border-emerald-700 !text-white -translate-y-0.5 cursor-pointer'
                                : 'cursor-pointer'
                            }`}
                          >
                            {isClosed ? (
                              <>
                                <span className="line-through opacity-70">{tile}</span>
                                <span className="text-[10px] leading-none text-emerald-500">✓</span>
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
                          className="w-full sm:w-auto min-h-[44px] px-6 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border border-amber-600 border-b-4 active:translate-y-0.5 disabled:opacity-40 text-slate-950 text-xs sm:text-sm font-black cursor-pointer transition-transform"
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
                  </>
                )}

                {/* 2. EL 99 CARTAS */}
                {payload.kind === 'el_99_turn' && payload.el99 && (
                  <div className="oculux-felt-green border-2 sm:border-4 border-[#5C3A21]/85 rounded-2xl p-3 sm:p-5 text-white flex flex-nowrap sm:flex-wrap items-end justify-center gap-2 sm:gap-4">
                    {payload.el99.manoCartas.map((card, idx) => {
                      const absVal = Math.abs(card.delta);
                      const isSpecial =
                        card.delta < 0 || absVal >= 10 || !Number.isInteger(card.delta);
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
                            customCornerLabel={
                              !Number.isInteger(card.delta) ? card.etiqueta : undefined
                            }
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
                            <span className="text-[10px] font-black text-emerald-200">Válida</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 3. SUDOKU / CUADRADO MÁGICO */}
                {payload.kind === 'sudoku_cell' && payload.sudokuCell && (
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    {payload.sudokuCell.opciones.map((opt, idx) => {
                      const cIdx = payload.sudokuCell!.correctaIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => handlePickMcq(idx, cIdx)}
                          className={`oculux-stage-option min-h-[54px] sm:min-h-[68px] rounded-2xl font-mono font-black text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer ${
                            answered && idx === cIdx
                              ? 'oculux-success-flash !bg-emerald-500/20 !border-emerald-500 !text-emerald-600'
                              : answered && selectedChoiceIdx === idx
                              ? 'oculux-error-shake !bg-rose-500/20 !border-rose-500 !text-rose-500'
                              : ''
                          }`}
                        >
                          {activeCycle === 3 && (
                            <span className="text-[11px] font-mono opacity-60">[{idx + 1}]</span>
                          )}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 4. TANGRAM VISUAL */}
                {payload.kind === 'tangram_match' &&
                  payload.tangram?.visualOnly &&
                  payload.tangram.opcionesRotacion && (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      {payload.tangram.opciones.map((opt, idx) => {
                        const cIdx = payload.tangram!.correctaIndex;
                        const rot = payload.tangram!.opcionesRotacion![idx] ?? 0;
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={answered}
                            onClick={() => handlePickMcq(idx, cIdx)}
                            className={`oculux-stage-option p-2.5 sm:p-3 rounded-2xl flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                              answered && idx === cIdx
                                ? 'oculux-success-flash !bg-emerald-500/20 !border-emerald-500'
                                : answered && selectedChoiceIdx === idx
                                ? 'oculux-error-shake !bg-rose-500/20 !border-rose-500'
                                : ''
                            }`}
                          >
                            <svg
                              viewBox="-50 -50 100 100"
                              className="w-14 h-14 sm:w-20 sm:h-20"
                              aria-hidden="true"
                            >
                              <polygon
                                points={getTangramPiecePoints(payload.tangram!.formaTipo, 0.9)}
                                transform={`rotate(${rot})`}
                                fill={payload.tangram!.formaColor || '#3b82f6'}
                                fillOpacity={0.9}
                                stroke="#0f172a"
                                strokeWidth={2}
                              />
                            </svg>
                            <span className="text-xs font-black flex items-center gap-1">
                              {activeCycle === 3 && (
                                <span className="text-[10px] font-mono opacity-60">
                                  [{idx + 1}]
                                </span>
                              )}
                              <span>{opt}</span>
                              {answered && idx === cIdx && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                {/* 5. MULTI-SELECT CLASSIFY */}
                {payload.kind === 'classify_set' &&
                  payload.classify?.multiSelect &&
                  payload.classify.correctaIndices && (
                    <div className="space-y-2.5">
                      <div
                        className="text-xs font-bold"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        {pick({
                          es: 'Marca todos los contenedores correctos y pulsa Comprobar:',
                          eu: 'Markatu edukiontzi zuzen guztiak eta sakatu Egiaztatu:',
                          ca: 'Marca tots els contenidors correctes i prem Comprovar:',
                          gl: 'Marca todos os contedores correctos e preme Comprobar:',
                        })}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {payload.classify.opciones.map((opt, idx) => {
                          const isSelected = selectedChoiceIndices.includes(idx);
                          const isExpected = payload.classify!.correctaIndices!.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={answered}
                              onClick={() => handleToggleMultiChoice(idx)}
                              className={`oculux-stage-option min-h-[48px] sm:min-h-[56px] p-3 rounded-2xl text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                                answered
                                  ? isExpected && isSelected
                                    ? 'oculux-success-flash !bg-emerald-500/20 !border-emerald-500'
                                    : isExpected && !isSelected
                                    ? '!bg-amber-500/20 !border-amber-500'
                                    : !isExpected && isSelected
                                    ? 'oculux-error-shake !bg-rose-500/20 !border-rose-500'
                                    : 'opacity-50'
                                  : isSelected
                                  ? '!bg-amber-400 !border-amber-600 !text-slate-950'
                                  : ''
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isExpected && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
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
                          className="w-full min-h-[44px] rounded-2xl bg-emerald-500 hover:bg-emerald-400 border border-emerald-700 border-b-4 active:translate-y-0.5 text-white font-black text-xs sm:text-sm disabled:opacity-40 cursor-pointer transition-transform"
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
                  )}

                {/* 6. MCQ TEXTUAL FALLBACK */}
                {((payload.kind === 'tangram_match' &&
                  (!payload.tangram?.visualOnly || !payload.tangram.opcionesRotacion)) ||
                  (payload.kind === 'classify_set' &&
                    payload.classify?.subtipo !== 'clasificar_contenedores' &&
                    !payload.classify?.multiSelect)) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                            className={`oculux-stage-option min-h-[48px] sm:min-h-[56px] p-3 sm:p-4 rounded-2xl text-left text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                              answered && idx === cIdx
                                ? 'oculux-success-flash !bg-emerald-500/20 !border-emerald-500'
                                : answered && selectedChoiceIdx === idx
                                ? 'oculux-error-shake !bg-rose-500/20 !border-rose-500'
                                : ''
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              {activeCycle === 3 && (
                                <span className="text-[11px] font-mono opacity-60">
                                  [{idx + 1}]
                                </span>
                              )}
                              <span>{opt}</span>
                            </span>
                            {answered && idx === cIdx && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </div>

              {answered && (
                <CpaErrorScaffoldCard
                  compact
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
          </div>
        );
      }

      if (summary) {
        return (
          <MasterySummaryCard
            summary={summary}
            tituloMision={activeMission.titulo}
            hasNextMission={Boolean(nextMissionObj)}
            onPracticeFocused={(errs) => launchSession(activeMission, errs)}
            onReplayFresh={() => launchSession(activeMission)}
            onNextMission={nextMissionObj ? () => launchSession(nextMissionObj) : undefined}
            onBackToMap={() => setIsPlaying(false)}
          />
        );
      }
    }

    return null;
  };

  return (
    <div className={inGameFullscreen ? 'flex-1 min-h-0 h-full flex flex-col' : 'space-y-5'}>
      {inGameFullscreen ? (
        <ChallengeArenaShell
          curso={cursoNorm}
          backLabel={salonBackLabel}
          onBack={exitFullscreenGame}
          session={isPlaying && playTab === 'retos' ? session : null}
          modeLabel={
            showCardsArena || showLogicArena || playTab === 'tablero'
              ? fullscreenGameTitle
              : undefined
          }
          extraHudLeft={
            isPlaying && !showLogicArena && !showCardsArena ? (
              <div className="inline-flex rounded-xl p-0.5 border border-slate-300/60 bg-slate-500/10">
                <button
                  type="button"
                  onClick={() => setPlayTab('retos')}
                  className={`min-h-[28px] px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] font-black cursor-pointer ${
                    playTab === 'retos'
                      ? 'bg-emerald-500 text-white'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {pick({ es: 'Retos', eu: 'Erronkak', ca: 'Reptes', gl: 'Retos' })}
                </button>
                <button
                  type="button"
                  onClick={() => setPlayTab('tablero')}
                  className={`min-h-[28px] px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] font-black inline-flex items-center gap-1 cursor-pointer ${
                    playTab === 'tablero'
                      ? 'bg-amber-400 text-slate-950'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <Gamepad2 className="w-3 h-3 hidden sm:inline" />
                  <span>{pick({ es: 'Tablero', eu: 'Taula', ca: 'Tauler', gl: 'Taboleiro' })}</span>
                </button>
              </div>
            ) : null
          }
          extraHudRight={
            <button
              type="button"
              onClick={() => setShowWorkModeModal(true)}
              className="min-h-[34px] px-2 rounded-xl border border-slate-300/50 bg-slate-500/10 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              title={pick({
                es: 'Modo de trabajo',
                eu: 'Lan modua',
                ca: 'Mode de treball',
                gl: 'Modo de traballo',
              })}
            >
              {workModeConfig.modo === 'individual' ? (
                <User className="w-3.5 h-3.5 text-sky-500" />
              ) : (
                <Users className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span className="hidden sm:inline">
                {workModeConfig.modo === 'individual' ? '1P' : 'Equipo'}
              </span>
            </button>
          }
          hasVisualHint={Boolean(
            isPlaying &&
              playTab === 'retos' &&
              !showLogicArena &&
              !showCardsArena &&
              !session?.completed &&
              currentEntry?.challenge.cpaScaffold
          )}
          isVisualHintOpen={isVisualHintOpen}
          onToggleVisualHint={handleToggleVisualHint}
        >
          {renderExecutionContent()}
        </ChallengeArenaShell>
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
          <div className="oculux-stage-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-sm shrink-0">
                <Dices className="w-6 h-6" />
              </div>
              <div>
                <span
                  className={`text-xs font-black uppercase tracking-wider ${
                    isDarkStage ? 'text-emerald-300' : 'text-emerald-700'
                  }`}
                >
                  {t('app.name')} · {formatCursoLabel(cursoNorm, locale)} ·{' '}
                  {pick({
                    es: `${masterySettings.retosPorMision} Retos por Misión`,
                    eu: `${masterySettings.retosPorMision} erronka misioko`,
                    ca: `${masterySettings.retosPorMision} reptes per missió`,
                    gl: `${masterySettings.retosPorMision} retos por misión`,
                  })}
                </span>
                <h2 className="text-xl sm:text-2xl font-black">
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
              <div className="oculux-stage-subcard px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 font-mono tabular-nums">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>
                  {pick({ es: 'Dominadas', eu: 'Menderatuak', ca: 'Dominades', gl: 'Dominadas' })}:{' '}
                  <strong className={isDarkStage ? 'text-emerald-300' : 'text-emerald-700'}>
                    {completedNums.length}
                  </strong>{' '}
                  / 12
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {!inGameFullscreen && (
        <div className="space-y-4">
          {/* Arenas destacadas: Lógica Visual y Mesa de Naipes */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="oculux-stage-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Layers className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div
                    className={`text-xs font-extrabold ${
                      isDarkStage ? 'text-sky-300' : 'text-indigo-700'
                    }`}
                  >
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
                  <p className="text-xs" style={{ color: 'var(--stage-muted)' }}>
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
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-800 border-b-4 active:translate-y-0.5 text-white font-black text-sm shrink-0 whitespace-nowrap cursor-pointer transition-transform shadow-sm"
              >
                {pick({
                  es: 'Abrir Lógica →',
                  eu: 'Ireki Logika →',
                  ca: 'Obrir Lògica →',
                  gl: 'Abrir Lóxica →',
                })}
              </button>
            </div>

            <div className="oculux-stage-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#0F5132] text-amber-300 border border-amber-300/40 flex items-center justify-center shrink-0 shadow-sm font-black text-xl">
                  ♠
                </div>
                <div className="space-y-1">
                  <div
                    className={`text-xs font-extrabold ${
                      isDarkStage ? 'text-emerald-300' : 'text-emerald-700'
                    }`}
                  >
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
                  <p className="text-xs" style={{ color: 'var(--stage-muted)' }}>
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
                className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-600 border border-emerald-900 border-b-4 active:translate-y-0.5 text-white font-black text-sm shrink-0 whitespace-nowrap cursor-pointer transition-transform shadow-sm"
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
                style={{ borderRadius: 'var(--stage-radius)' }}
                className={`group text-left p-4 sm:p-5 flex flex-col justify-between min-h-[180px] ${
                  !unlocked
                    ? 'oculux-stage-subcard opacity-60 cursor-not-allowed'
                    : status === 'dominada'
                    ? 'oculux-stage-option !border-emerald-500 cursor-pointer'
                    : status === 'en_progreso'
                    ? 'oculux-stage-option !border-cyan-500 cursor-pointer'
                    : 'oculux-stage-option cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-[#0F5132] text-amber-300 border border-amber-300/40 flex items-center justify-center text-sm font-black shadow-2xs shrink-0">
                      {meta.icono}
                    </span>
                    <span className={`text-xs font-black uppercase tracking-wide truncate ${meta.color}`}>
                      {meta.label}
                    </span>
                  </div>
                  <span
                    className="text-xs font-mono font-black tabular-nums shrink-0"
                    style={{ color: 'var(--stage-muted)' }}
                  >
                    M{m.numero}
                  </span>
                </div>

                <div className="my-3">
                  <h3
                    className={`text-base sm:text-lg font-black leading-snug transition-colors ${
                      isDarkStage ? 'group-hover:text-emerald-300' : 'group-hover:text-emerald-700'
                    }`}
                  >
                    {m.titulo}
                  </h3>
                  <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--stage-muted)' }}>
                    {m.subtitulo}
                  </p>
                </div>

                <div
                  className="flex items-center justify-between pt-2.5 border-t text-xs"
                  style={{ borderColor: 'var(--stage-border-subtle)' }}
                >
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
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
                      className="inline-flex items-center gap-1 font-bold"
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
                      className={`px-3 py-1.5 rounded-xl border border-b-2 font-black text-xs transition-colors ${
                        status === 'dominada'
                          ? 'bg-amber-400 border-amber-600 text-slate-950'
                          : status === 'en_progreso'
                          ? 'bg-cyan-600 border-cyan-800 text-white'
                          : 'bg-emerald-600 group-hover:bg-emerald-500 border-emerald-800 text-white'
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

      {showWorkModeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={() => setShowWorkModeModal(false)}
        >
          <div
            className="w-full max-w-2xl oculux-stage-card p-4 space-y-3 shadow-2xl max-h-[88dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black">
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
                className="oculux-stage-option w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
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
