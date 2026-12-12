import type {
  AdaptiveLevelBreakdown,
  AdaptiveResolutionMode,
  ScaffoldingLevel,
} from '../data/math/types';
import { getActiveLocale, type SupportedLocale } from '../i18n';

export interface AdaptiveEngineState {
  scaffoldingLevel: ScaffoldingLevel;
  errorsSinceRecovery: number;
  level1CorrectStreak: number;
  level2NoHintStreak: number;
  level3CorrectStreak: number;
  maxLevel3Streak: number;
  consecutiveLevel1Events: number;
  hintsUsed: number;
  currentHintUsed: boolean;
  levelBeforeHint: ScaffoldingLevel | null;
  levelAttempts: Record<ScaffoldingLevel, number>;
  levelCorrect: Record<ScaffoldingLevel, number>;
  fastMasteryTriggered: boolean;
  lastTransitionMessage: string | null;
}

export type AdaptiveLevelMetaEntry = {
  label: string;
  sublabel: string;
  badgeTone: string;
  description: string;
};

const ADAPTIVE_LEVEL_META_BY_LOCALE: Record<
  SupportedLocale,
  Record<ScaffoldingLevel, AdaptiveLevelMetaEntry>
> = {
  es: {
    1: {
      label: 'Modo Explorador',
      sublabel: 'Con ayuda visual CPA',
      badgeTone: 'amber',
      description: 'Números simplificados y esquema CPA visible para afianzar la estrategia.',
    },
    2: {
      label: 'Modo Navegante',
      sublabel: 'Nivel estándar',
      badgeTone: 'cyan',
      description: 'Objetivos del curso con botón opcional "Ver esquema / pista".',
    },
    3: {
      label: 'Modo Capitán',
      sublabel: 'Desafío / Extensión',
      badgeTone: 'violet',
      description: 'Preguntas inversas, distractores extra o mayor velocidad y complejidad.',
    },
  },
  eu: {
    1: {
      label: 'Esploratzaile Modua',
      sublabel: 'CPA laguntza bisualarekin',
      badgeTone: 'amber',
      description: 'Zenbaki sinplifikatuak eta CPA eskema ikusgai estrategia finkatzeko.',
    },
    2: {
      label: 'Nabigatzaile Modua',
      sublabel: 'Maila estandarra',
      badgeTone: 'cyan',
      description: 'Ikasturteko helburuak "Ikusi eskema / pista" aukerako botoiarekin.',
    },
    3: {
      label: 'Kapitain Modua',
      sublabel: 'Erronka / Hedapena',
      badgeTone: 'violet',
      description: 'Alderantzizko galderak, distraktore gehigarriak edo abiadura eta konplexutasun handiagoa.',
    },
  },
  ca: {
    1: {
      label: 'Mode Explorador',
      sublabel: 'Amb ajuda visual CPA',
      badgeTone: 'amber',
      description: 'Nombres simplificats i esquema CPA visible per refermar l’estratègia.',
    },
    2: {
      label: 'Mode Navegant',
      sublabel: 'Nivell estàndard',
      badgeTone: 'cyan',
      description: 'Objectius del curs amb el botó opcional «Veure esquema / pista».',
    },
    3: {
      label: 'Mode Capità',
      sublabel: 'Repte / Extensió',
      badgeTone: 'violet',
      description: 'Preguntes inverses, distractors extra o més velocitat i complexitat.',
    },
  },
  gl: {
    1: {
      label: 'Modo Explorador',
      sublabel: 'Con axuda visual CPA',
      badgeTone: 'amber',
      description: 'Números simplificados e esquema CPA visible para afianzar a estratexia.',
    },
    2: {
      label: 'Modo Navegante',
      sublabel: 'Nivel estándar',
      badgeTone: 'cyan',
      description: 'Obxectivos do curso co botón opcional «Ver esquema / pista».',
    },
    3: {
      label: 'Modo Capitán',
      sublabel: 'Desafío / Extensión',
      badgeTone: 'violet',
      description: 'Preguntas inversas, distractores extra ou maior velocidade e complexidade.',
    },
  },
};

export function getAdaptiveLevelMeta(
  locale: SupportedLocale = getActiveLocale()
): Record<ScaffoldingLevel, AdaptiveLevelMetaEntry> {
  return ADAPTIVE_LEVEL_META_BY_LOCALE[locale] || ADAPTIVE_LEVEL_META_BY_LOCALE.es;
}

export const ADAPTIVE_LEVEL_META: Record<ScaffoldingLevel, AdaptiveLevelMetaEntry> =
  ADAPTIVE_LEVEL_META_BY_LOCALE.es;

const TRANSITION_TEXTS: Record<
  SupportedLocale,
  {
    hintDrop: string;
    hintOn: string;
    upTo2: string;
    upTo3: string;
    fastMastery: string;
    downFrom3: string;
    downFrom2: string;
  }
> = {
  es: {
    hintDrop: 'Ayuda visual activada → pasas a Modo Explorador (Nivel 1) con esquema CPA.',
    hintOn: 'Esquema visual CPA activado.',
    upTo2: '¡2 aciertos seguidos! Asciendes a Modo Navegante (Nivel 2 Estándar).',
    upTo3: '¡4 aciertos seguidos sin pistas! Asciendes a Modo Capitán (Nivel 3 Desafío).',
    fastMastery: '¡4 retos seguidos en Modo Capitán! Dominio Rápido activado.',
    downFrom3: 'Fallo en Desafío: vuelves a Modo Navegante (Nivel 2) para afianzar.',
    downFrom2: '2 fallos acumulados: activamos Modo Explorador (Nivel 1 con ayuda visual CPA).',
  },
  eu: {
    hintDrop: 'Laguntza bisuala aktibatuta → Esploratzaile Modura (1. maila) pasatu zara CPA eskemarekin.',
    hintOn: 'CPA eskema bisuala aktibatuta.',
    upTo2: '2 asmatze jarraian! Nabigatzaile Modura (2. maila estandarra) igo zara.',
    upTo3: '4 asmatze jarraian pistarik gabe! Kapitain Modura (3. maila erronka) igo zara.',
    fastMastery: '4 erronka jarraian Kapitain Moduan! Domeinu Azkarra aktibatuta.',
    downFrom3: 'Akatsa Erronkan: Nabigatzaile Modura (2. maila) itzuli zara finkatzeko.',
    downFrom2: '2 akats pilatuta: Esploratzaile Modua aktibatu dugu (1. maila CPA laguntza bisualarekin).',
  },
  ca: {
    hintDrop: 'Ajuda visual activada → passes a Mode Explorador (Nivell 1) amb esquema CPA.',
    hintOn: 'Esquema visual CPA activat.',
    upTo2: '2 encerts seguits! Puges a Mode Navegant (Nivell 2 Estàndard).',
    upTo3: '4 encerts seguits sense pistes! Puges a Mode Capità (Nivell 3 Repte).',
    fastMastery: '4 reptes seguits en Mode Capità! Domini Ràpid activat.',
    downFrom3: 'Error en Repte: tornes a Mode Navegant (Nivell 2) per refermar.',
    downFrom2: '2 errors acumulats: activem el Mode Explorador (Nivell 1 amb ajuda visual CPA).',
  },
  gl: {
    hintDrop: 'Axuda visual activada → pasas a Modo Explorador (Nivel 1) con esquema CPA.',
    hintOn: 'Esquema visual CPA activado.',
    upTo2: '2 acertos seguidos! Ascendes a Modo Navegante (Nivel 2 Estándar).',
    upTo3: '4 acertos seguidos sen pistas! Ascendes a Modo Capitán (Nivel 3 Desafío).',
    fastMastery: '4 retos seguidos en Modo Capitán! Dominio Rápido activado.',
    downFrom3: 'Fallo en Desafío: volves a Modo Navegante (Nivel 2) para afianzar.',
    downFrom2: '2 fallos acumulados: activamos o Modo Explorador (Nivel 1 con axuda visual CPA).',
  },
};

export function createInitialAdaptiveState(
  initialLevel: ScaffoldingLevel = 2
): AdaptiveEngineState {
  return {
    scaffoldingLevel: initialLevel,
    errorsSinceRecovery: 0,
    level1CorrectStreak: 0,
    level2NoHintStreak: 0,
    level3CorrectStreak: 0,
    maxLevel3Streak: 0,
    consecutiveLevel1Events: initialLevel === 1 ? 1 : 0,
    hintsUsed: 0,
    currentHintUsed: false,
    levelBeforeHint: null,
    levelAttempts: { 1: 0, 2: 0, 3: 0 },
    levelCorrect: { 1: 0, 2: 0, 3: 0 },
    fastMasteryTriggered: false,
    lastTransitionMessage: null,
  };
}

export function resolveChallengeResolutionMode(
  state: AdaptiveEngineState
): AdaptiveResolutionMode {
  if (state.currentHintUsed && (state.levelBeforeHint === 2 || state.levelBeforeHint === 3)) {
    return 'n2_pista';
  }
  if (state.scaffoldingLevel === 1) return 'n1';
  if (state.scaffoldingLevel === 2) return 'n2_solo';
  return 'n3';
}

/**
 * Solicita apoyo visual ("Ver esquema / pista"):
 * - Activa el andamiaje CPA inmediato (Nivel 1).
 * - Cuenta la resolución posterior como acierto con apoyo (no como fallo).
 */
export function requestVisualHint(
  state: AdaptiveEngineState,
  locale: SupportedLocale = getActiveLocale()
): AdaptiveEngineState {
  if (state.currentHintUsed) return state;

  const msgs = TRANSITION_TEXTS[locale] || TRANSITION_TEXTS.es;
  const droppedFromHigher = state.scaffoldingLevel > 1;
  return {
    ...state,
    scaffoldingLevel: 1,
    currentHintUsed: true,
    levelBeforeHint: state.scaffoldingLevel,
    hintsUsed: state.hintsUsed + 1,
    level1CorrectStreak: 0,
    level2NoHintStreak: 0,
    level3CorrectStreak: 0,
    consecutiveLevel1Events: state.consecutiveLevel1Events + 1,
    lastTransitionMessage: droppedFromHigher ? msgs.hintDrop : msgs.hintOn,
  };
}

/**
 * Actualiza el estado adaptativo en tiempo real tras cada respuesta.
 */
export function stepAdaptiveState(
  state: AdaptiveEngineState,
  isCorrect: boolean,
  locale: SupportedLocale = getActiveLocale()
): AdaptiveEngineState {
  const msgs = TRANSITION_TEXTS[locale] || TRANSITION_TEXTS.es;
  // Si usó pista visual en este reto, se contabiliza en Nivel 1 (con andamiaje)
  const effectiveLevel: ScaffoldingLevel = state.currentHintUsed ? 1 : state.scaffoldingLevel;

  const nextAttempts: Record<ScaffoldingLevel, number> = {
    ...state.levelAttempts,
    [effectiveLevel]: state.levelAttempts[effectiveLevel] + 1,
  };
  const nextCorrect: Record<ScaffoldingLevel, number> = {
    ...state.levelCorrect,
    [effectiveLevel]: state.levelCorrect[effectiveLevel] + (isCorrect ? 1 : 0),
  };

  let nextLevel: ScaffoldingLevel = state.scaffoldingLevel;
  let nextErrorsSinceRecovery = state.errorsSinceRecovery;
  let nextL1Streak = state.level1CorrectStreak;
  let nextL2Streak = state.level2NoHintStreak;
  let nextL3Streak = state.level3CorrectStreak;
  let nextMaxL3Streak = state.maxLevel3Streak;
  let nextL1Events = state.consecutiveLevel1Events;
  let transitionMsg: string | null = null;

  if (isCorrect) {
    if (effectiveLevel === 1) {
      nextL1Streak += 1;
      nextL2Streak = 0;
      nextL3Streak = 0;
      if (nextL1Streak >= 2) {
        nextLevel = 2;
        nextL1Streak = 0;
        nextErrorsSinceRecovery = 0;
        nextL1Events = 0;
        transitionMsg = msgs.upTo2;
      }
    } else if (effectiveLevel === 2) {
      nextL2Streak += 1;
      nextL3Streak = 0;
      if (nextL2Streak >= 4) {
        nextLevel = 3;
        nextL2Streak = 0;
        nextL3Streak = 0;
        nextErrorsSinceRecovery = 0;
        transitionMsg = msgs.upTo3;
      }
    } else {
      // Nivel 3 sin pistas
      nextL3Streak += 1;
      nextMaxL3Streak = Math.max(nextMaxL3Streak, nextL3Streak);
      if (nextL3Streak === 4) {
        transitionMsg = msgs.fastMastery;
      }
    }
  } else {
    nextL1Streak = 0;
    nextL2Streak = 0;
    nextL3Streak = 0;

    if (state.scaffoldingLevel === 3) {
      nextLevel = 2;
      nextErrorsSinceRecovery = 1;
      transitionMsg = msgs.downFrom3;
    } else if (state.scaffoldingLevel === 2) {
      nextErrorsSinceRecovery += 1;
      if (nextErrorsSinceRecovery >= 2) {
        nextLevel = 1;
        nextL1Events += 1;
        transitionMsg = msgs.downFrom2;
      }
    } else {
      nextL1Events += 1;
    }
  }

  return {
    scaffoldingLevel: nextLevel,
    errorsSinceRecovery: nextErrorsSinceRecovery,
    level1CorrectStreak: nextL1Streak,
    level2NoHintStreak: nextL2Streak,
    level3CorrectStreak: nextL3Streak,
    maxLevel3Streak: nextMaxL3Streak,
    consecutiveLevel1Events: nextL1Events,
    hintsUsed: state.hintsUsed,
    currentHintUsed: false,
    levelBeforeHint: null,
    levelAttempts: nextAttempts,
    levelCorrect: nextCorrect,
    fastMasteryTriggered: state.fastMasteryTriggered || nextMaxL3Streak >= 4,
    lastTransitionMessage: transitionMsg,
  };
}

export function clearAdaptiveCurrentHint(state: AdaptiveEngineState): AdaptiveEngineState {
  return {
    ...state,
    currentHintUsed: false,
    levelBeforeHint: null,
    lastTransitionMessage: null,
  };
}

export function buildAdaptiveBreakdown(state: AdaptiveEngineState): AdaptiveLevelBreakdown {
  const n1 = state.levelAttempts[1];
  const n2 = state.levelAttempts[2];
  const n3 = state.levelAttempts[3];
  const total = n1 + n2 + n3;
  if (total === 0) {
    return {
      nivel1Pct: 0,
      nivel2Pct: 100,
      nivel3Pct: 0,
      nivel1Count: 0,
      nivel2Count: 0,
      nivel3Count: 0,
      hintsUsed: state.hintsUsed,
    };
  }
  const nivel1Pct = Math.round((n1 / total) * 100);
  const nivel2Pct = Math.round((n2 / total) * 100);
  const nivel3Pct = Math.max(0, 100 - nivel1Pct - nivel2Pct);
  return {
    nivel1Pct,
    nivel2Pct,
    nivel3Pct,
    nivel1Count: n1,
    nivel2Count: n2,
    nivel3Count: n3,
    hintsUsed: state.hintsUsed,
  };
}
