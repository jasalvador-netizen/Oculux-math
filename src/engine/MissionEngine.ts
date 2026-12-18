import type {
  AdaptiveGradingSummary,
  AdaptiveLevelBreakdown,
  ErrorConceptualTipo,
  EsquemaVisualTipo,
  ScaffoldingLevel,
} from '../data/math/types';
import type {
  ChallengesPerMissionOption,
  MinMasteryPctOption,
} from '../utils/mathProgressStore';
import {
  type AdaptiveEngineState,
  buildAdaptiveBreakdown,
  clearAdaptiveCurrentHint,
  createInitialAdaptiveState,
  requestVisualHint,
  resolveChallengeResolutionMode,
  stepAdaptiveState,
} from './AdaptiveEngine';
import {
  calculateAdaptiveGradingFromSlots,
  getResolutionModeWeight,
  type SlotGradingRecord,
} from './AdaptiveGradingEngine';

export type CpaScaffoldSpec =
  | { kind: 'numeracion'; numero: number; label?: string; concealBreakdown?: boolean }
  | {
      kind: 'recta_salto';
      inicio: number;
      salto: number;
      op: 'suma' | 'resta';
      ajuste?: number;
      ocultar?: 'fin' | 'salto' | 'inicio';
      etiquetaInicio?: string;
      etiquetaSalto?: string;
      etiquetaFin?: string;
    }
  | {
      kind: 'fraccion';
      numerador: number;
      denominador: number;
      ocultarEtiquetas?: boolean;
      etiqueta?: string;
    }
  | {
      kind: 'reloj';
      hora: number;
      minuto: number;
      textoHora?: string;
      ocultarManecillas?: boolean;
      etiquetaPista?: string;
    }
  | {
      kind: 'medida_equivalencia';
      valIzq: string;
      valDer: string;
      etiqueta: string;
      ocultarIzq?: boolean;
    }
  | {
      kind: 'geometria_grid';
      base: number;
      altura: number;
      unidad: string;
      figura?: 'rectangulo' | 'triangulo' | 'prisma';
      fondo?: number;
      esPerimetro?: boolean;
    }
  | {
      kind: 'cuadricula_100';
      cantidad: number;
      modo?: 'entero' | 'decimal' | 'porcentaje' | 'complemento';
      etiqueta?: string;
    }
  | {
      kind: 'tangram';
      formaTipo: 'triangulo_grande' | 'triangulo_mediano' | 'triangulo_pequeno' | 'cuadrado' | 'romboide';
      formaNombre: string;
      formaColor?: string;
      rotacionInicial: number;
      rotacionObjetivo: number;
      hideDegrees?: boolean;
    }
  | {
      kind: 'ideal_diagram';
      esquema: EsquemaVisualTipo;
      etiquetas: { total?: string; parteA?: string; parteB?: string; salto?: string; gruposCount?: number };
    }
  | { kind: 'flash_patron'; resumen: string; pista?: string };

export interface GeneratedChallenge<T = unknown> {
  instanceId: string;
  signature: string;
  templateId: string;
  errorSiFalla: ErrorConceptualTipo;
  explicacionCpa: string;
  cpaScaffold?: CpaScaffoldSpec;
  scaffoldingLevel?: ScaffoldingLevel;
  payload: T;
}

export interface ChallengeGeneratorOptions {
  count: ChallengesPerMissionOption | number;
  focusErrors?: ErrorConceptualTipo[];
  seedOffset?: number;
  scaffoldingLevel?: ScaffoldingLevel;
}

export interface ChallengeGenerator<T = unknown> {
  generateSession: (options: ChallengeGeneratorOptions) => GeneratedChallenge<T>[];
  generateVariant: (
    failedChallenge: GeneratedChallenge<T>,
    usedSignatures: Set<string>,
    scaffoldingLevel?: ScaffoldingLevel
  ) => GeneratedChallenge<T>;
  generateForLevel?: (options: {
    scaffoldingLevel: ScaffoldingLevel;
    slotIndex: number;
    usedSignatures: Set<string>;
    focusErrors?: ErrorConceptualTipo[];
  }) => GeneratedChallenge<T>;
}

export type SessionSlotStatus = 'pendiente' | 'acierto_primera' | 'corregido' | 'fallo';

export interface MissionQueueEntry<T = unknown> {
  entryId: string;
  challenge: GeneratedChallenge<T>;
  originBaseIndex: number;
  retryDepth: number;
  isRetry: boolean;
  scaffoldingLevel: ScaffoldingLevel;
}

export interface MissionSessionState<T = unknown> {
  baseCount: number;
  minMasteryPct: MinMasteryPctOption;
  maxRetriesPerSlot: number;
  focusErrors?: ErrorConceptualTipo[];
  queue: MissionQueueEntry<T>[];
  currentIndex: number;
  baseSlots: SessionSlotStatus[];
  uncorrectedBaseIndices: number[];
  usedSignatures: string[];
  streak: number;
  bestStreak: number;
  totalAttempts: number;
  totalCorrect: number;
  errorsDetected: ErrorConceptualTipo[];
  lastAnswerCorrect: boolean | null;
  lastRequeuedVariant: boolean;
  lastErrorCountByType: Partial<Record<ErrorConceptualTipo, number>>;
  adaptive: AdaptiveEngineState;
  slotGrading: (SlotGradingRecord | null)[];
  fastMasteryCompleted: boolean;
  completed: boolean;
}

export interface MissionMasterySummary {
  baseCount: number;
  totalAttempts: number;
  totalCorrect: number;
  firstTryCorrect: number;
  correctedCount: number;
  uncorrectedErrors: number;
  accuracyPct: number;
  minMasteryPct: MinMasteryPctOption;
  bestStreak: number;
  mastered: boolean;
  estadoDominio: 'en_progreso' | 'dominada';
  errorsDetected: ErrorConceptualTipo[];
  adaptiveBreakdown: AdaptiveLevelBreakdown;
  adaptiveGrading: AdaptiveGradingSummary;
  fastMasteryEarned: boolean;
  stuckInLevel1: boolean;
  endedAtLevel: ScaffoldingLevel;
}

export function createMissionSession<T>(
  generator: ChallengeGenerator<T>,
  config: {
    retosPorMision: ChallengesPerMissionOption | number;
    porcentajeMinimoDesbloqueo: MinMasteryPctOption;
    focusErrors?: ErrorConceptualTipo[];
    seedOffset?: number;
    initialScaffoldingLevel?: ScaffoldingLevel;
  }
): MissionSessionState<T> {
  // Toda misión arranca en Nivel 2 (Estándar) salvo indicación explícita
  const initialLevel: ScaffoldingLevel = config.initialScaffoldingLevel ?? 2;

  const rawChallenges = generator.generateSession({
    count: config.retosPorMision,
    focusErrors: config.focusErrors,
    seedOffset: config.seedOffset,
    scaffoldingLevel: initialLevel,
  });

  // Garantía estricta de no duplicados en la sesión inicial
  const seen = new Set<string>();
  const uniqueChallenges: GeneratedChallenge<T>[] = [];
  for (const ch of rawChallenges) {
    if (!seen.has(ch.signature)) {
      seen.add(ch.signature);
      uniqueChallenges.push({
        ...ch,
        scaffoldingLevel: ch.scaffoldingLevel ?? initialLevel,
      });
    }
  }

  let safety = 0;
  while (uniqueChallenges.length < rawChallenges.length && safety < 30 && uniqueChallenges.length > 0) {
    safety += 1;
    const baseTemplate = uniqueChallenges[safety % uniqueChallenges.length];
    const extra = generator.generateVariant(baseTemplate, seen, initialLevel);
    if (!seen.has(extra.signature)) {
      seen.add(extra.signature);
      uniqueChallenges.push({
        ...extra,
        scaffoldingLevel: extra.scaffoldingLevel ?? initialLevel,
      });
    }
  }

  const queue: MissionQueueEntry<T>[] = uniqueChallenges.map((challenge, idx) => ({
    entryId: `q_${idx}_${challenge.instanceId}`,
    challenge,
    originBaseIndex: idx,
    retryDepth: 0,
    isRetry: false,
    scaffoldingLevel: challenge.scaffoldingLevel ?? initialLevel,
  }));

  return {
    baseCount: queue.length,
    minMasteryPct: config.porcentajeMinimoDesbloqueo,
    maxRetriesPerSlot: 2,
    focusErrors: config.focusErrors,
    queue,
    currentIndex: 0,
    baseSlots: Array.from({ length: queue.length }, () => 'pendiente'),
    uncorrectedBaseIndices: [],
    usedSignatures: Array.from(seen),
    streak: 0,
    bestStreak: 0,
    totalAttempts: 0,
    totalCorrect: 0,
    errorsDetected: [],
    lastAnswerCorrect: null,
    lastRequeuedVariant: false,
    lastErrorCountByType: {},
    adaptive: createInitialAdaptiveState(initialLevel),
    slotGrading: Array.from({ length: queue.length }, () => null),
    fastMasteryCompleted: false,
    completed: queue.length === 0,
  };
}

export function requestMissionVisualHint<T>(
  state: MissionSessionState<T>
): MissionSessionState<T> {
  if (state.completed) return state;
  return {
    ...state,
    adaptive: requestVisualHint(state.adaptive),
  };
}

export function submitMissionAnswer<T>(
  state: MissionSessionState<T>,
  generator: ChallengeGenerator<T>,
  isCorrect: boolean,
  overrideError?: ErrorConceptualTipo
): MissionSessionState<T> {
  if (state.completed || state.currentIndex >= state.queue.length) {
    return state;
  }

  const entry = state.queue[state.currentIndex];
  const origin = entry.originBaseIndex;
  const nextSlots = [...state.baseSlots];
  const nextQueue = [...state.queue];
  const usedSet = new Set(state.usedSignatures);
  const nextUncorrected = new Set(state.uncorrectedBaseIndices);
  const nextErrors = [...state.errorsDetected];
  const nextErrorCounts = { ...state.lastErrorCountByType };

  const resolutionMode = resolveChallengeResolutionMode(state.adaptive);
  const nextAdaptive = stepAdaptiveState(state.adaptive, isCorrect);
  const nextSlotGrading = [...state.slotGrading];

  let nextStreak = state.streak;
  let nextBestStreak = state.bestStreak;
  let nextCorrect = state.totalCorrect;
  let requeuedVariant = false;

  if (isCorrect) {
    nextCorrect += 1;
    nextStreak += 1;
    nextBestStreak = Math.max(nextBestStreak, nextStreak);
    nextUncorrected.delete(origin);
    nextSlots[origin] = entry.isRetry ? 'corregido' : 'acierto_primera';
    nextSlotGrading[origin] = {
      mode: resolutionMode,
      corrected: entry.isRetry,
      resolved: true,
      points: getResolutionModeWeight(resolutionMode, entry.isRetry),
    };
  } else {
    nextStreak = 0;
    const errType = overrideError ?? entry.challenge.errorSiFalla;
    nextErrors.push(errType);
    nextErrorCounts[errType] = (nextErrorCounts[errType] || 0) + 1;
    nextUncorrected.add(origin);
    nextSlots[origin] = 'fallo';
    nextSlotGrading[origin] = {
      mode: resolutionMode,
      corrected: false,
      resolved: false,
      points: 0,
    };

    // Reinsertar una variante de ese mismo tipo 3 posiciones más adelante, adaptada al nuevo nivel
    if (entry.retryDepth < state.maxRetriesPerSlot) {
      const variantRaw = generator.generateVariant(
        entry.challenge,
        usedSet,
        nextAdaptive.scaffoldingLevel
      );
      const variant: GeneratedChallenge<T> = {
        ...variantRaw,
        scaffoldingLevel: variantRaw.scaffoldingLevel ?? nextAdaptive.scaffoldingLevel,
      };
      usedSet.add(variant.signature);
      const insertAt = Math.min(nextQueue.length, state.currentIndex + 3);
      nextQueue.splice(insertAt, 0, {
        entryId: `retry_${origin}_${entry.retryDepth + 1}_${variant.instanceId}`,
        challenge: variant,
        originBaseIndex: origin,
        retryDepth: entry.retryDepth + 1,
        isRetry: true,
        scaffoldingLevel: variant.scaffoldingLevel ?? nextAdaptive.scaffoldingLevel,
      });
      requeuedVariant = true;
    }
  }

  const nextAttempts = state.totalAttempts + 1;
  const nextAccuracy = Math.round((nextCorrect / Math.max(1, nextAttempts)) * 100);
  const resolvedCount = nextSlots.filter((s) => s === 'acierto_primera' || s === 'corregido').length;

  // Aceleración por dominio: si mantiene Nivel 3 durante 4 retos seguidos y lleva >= 10 retos consolidados sin errores pendientes
  const canFastComplete =
    nextAdaptive.level3CorrectStreak >= 4 &&
    resolvedCount >= 10 &&
    nextUncorrected.size === 0 &&
    nextAccuracy >= state.minMasteryPct;

  return {
    ...state,
    queue: nextQueue,
    baseSlots: nextSlots,
    uncorrectedBaseIndices: Array.from(nextUncorrected),
    usedSignatures: Array.from(usedSet),
    streak: nextStreak,
    bestStreak: nextBestStreak,
    totalAttempts: nextAttempts,
    totalCorrect: nextCorrect,
    errorsDetected: nextErrors,
    lastAnswerCorrect: isCorrect,
    lastRequeuedVariant: requeuedVariant,
    lastErrorCountByType: nextErrorCounts,
    adaptive: nextAdaptive,
    slotGrading: nextSlotGrading,
    fastMasteryCompleted: state.fastMasteryCompleted || canFastComplete,
  };
}

export function advanceMissionQueue<T>(
  state: MissionSessionState<T>,
  generator?: ChallengeGenerator<T>
): MissionSessionState<T> {
  const nextAdaptive = clearAdaptiveCurrentHint(state.adaptive);

  // Aceleración por dominio: completar misión en 10 retos (en lugar de 12/15/20) cuando mantiene Nivel 3 durante 4 retos seguidos
  const resolvedCount = state.baseSlots.filter(
    (s) => s === 'acierto_primera' || s === 'corregido'
  ).length;
  if (
    state.fastMasteryCompleted &&
    resolvedCount >= 10 &&
    state.uncorrectedBaseIndices.length === 0
  ) {
    const trimmedLen = Math.max(10, resolvedCount);
    const trimmedSlots = state.baseSlots.slice(0, trimmedLen);
    const trimmedGrading = state.slotGrading.slice(0, trimmedLen);
    return {
      ...state,
      baseCount: trimmedSlots.length,
      baseSlots: trimmedSlots,
      slotGrading: trimmedGrading,
      completed: true,
      lastAnswerCorrect: null,
      lastRequeuedVariant: false,
      adaptive: { ...nextAdaptive, fastMasteryTriggered: true },
    };
  }

  if (state.currentIndex + 1 < state.queue.length) {
    const nextIdx = state.currentIndex + 1;
    const nextQueue = [...state.queue];
    const usedSet = new Set(state.usedSignatures);
    const upcoming = nextQueue[nextIdx];

    // Regenerar dinámicamente el siguiente reto si cambió el nivel adaptativo
    if (generator && !upcoming.isRetry && upcoming.scaffoldingLevel !== nextAdaptive.scaffoldingLevel) {
      let adapted: GeneratedChallenge<T> | null = null;
      if (generator.generateForLevel) {
        adapted = generator.generateForLevel({
          scaffoldingLevel: nextAdaptive.scaffoldingLevel,
          slotIndex: upcoming.originBaseIndex,
          usedSignatures: usedSet,
          focusErrors: state.focusErrors,
        });
      } else {
        const batch = generator.generateSession({
          count: 1,
          focusErrors: state.focusErrors,
          seedOffset: upcoming.originBaseIndex + 71,
          scaffoldingLevel: nextAdaptive.scaffoldingLevel,
        });
        if (batch[0]) adapted = batch[0];
      }

      if (adapted) {
        let finalChallenge = adapted;
        if (usedSet.has(finalChallenge.signature)) {
          finalChallenge = {
            ...finalChallenge,
            signature: `${finalChallenge.signature}_lvl${nextAdaptive.scaffoldingLevel}_${nextIdx}`,
          };
        }
        usedSet.add(finalChallenge.signature);
        nextQueue[nextIdx] = {
          ...upcoming,
          entryId: `q_${nextIdx}_${finalChallenge.instanceId}`,
          challenge: {
            ...finalChallenge,
            scaffoldingLevel: nextAdaptive.scaffoldingLevel,
          },
          scaffoldingLevel: nextAdaptive.scaffoldingLevel,
        };
      }
    }

    return {
      ...state,
      queue: nextQueue,
      usedSignatures: Array.from(usedSet),
      currentIndex: nextIdx,
      lastAnswerCorrect: null,
      lastRequeuedVariant: false,
      adaptive: nextAdaptive,
    };
  }

  return {
    ...state,
    completed: true,
    lastAnswerCorrect: null,
    lastRequeuedVariant: false,
    adaptive: nextAdaptive,
  };
}

export function getMissionMasterySummary<T>(state: MissionSessionState<T>): MissionMasterySummary {
  const firstTryCorrect = state.baseSlots.filter((s) => s === 'acierto_primera').length;
  const correctedCount = state.baseSlots.filter((s) => s === 'corregido').length;
  const uncorrectedErrors = state.uncorrectedBaseIndices.length;
  const accuracyPct =
    state.totalAttempts > 0 ? Math.round((state.totalCorrect / state.totalAttempts) * 100) : 0;
  const mastered = accuracyPct >= state.minMasteryPct && uncorrectedErrors === 0;
  const adaptiveBreakdown = buildAdaptiveBreakdown(state.adaptive);
  const fastMasteryEarned =
    mastered && (state.fastMasteryCompleted || state.adaptive.maxLevel3Streak >= 4);
  const stuckInLevel1 =
    !mastered &&
    (state.adaptive.scaffoldingLevel === 1 ||
      adaptiveBreakdown.nivel1Pct >= 50 ||
      state.adaptive.consecutiveLevel1Events >= 3);
  const uniqueErrors = Array.from(new Set(state.errorsDetected));
  const adaptiveGrading = calculateAdaptiveGradingFromSlots({
    slotRecords: state.slotGrading,
    totalBaseCount: state.baseCount,
    aciertosBrutosPct: accuracyPct,
    erroresConceptuales: uniqueErrors,
  });

  return {
    baseCount: state.baseCount,
    totalAttempts: state.totalAttempts,
    totalCorrect: state.totalCorrect,
    firstTryCorrect,
    correctedCount,
    uncorrectedErrors,
    accuracyPct,
    minMasteryPct: state.minMasteryPct,
    bestStreak: state.bestStreak,
    mastered,
    estadoDominio: mastered ? 'dominada' : 'en_progreso',
    errorsDetected: uniqueErrors,
    adaptiveBreakdown,
    adaptiveGrading,
    fastMasteryEarned,
    stuckInLevel1,
    endedAtLevel: state.adaptive.scaffoldingLevel,
  };
}
