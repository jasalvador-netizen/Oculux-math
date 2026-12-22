import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { handleFirestoreError, FirestoreOperationType } from './elevaProgressPersistence';
import { getOculuxAuthHeaders } from './authHeaders';
import {
  AdaptiveGradingSummary,
  AdaptiveLevelBreakdown,
  CursoPrimaria,
  ErrorConceptualTipo,
  getGimnasioBaseStepCount,
  getMathModulesMeta,
  type GimnasioPrerequisiteKey,
  MATH_HEURISTIC_BADGES,
  MATH_MODULES_META,
  ModuloMatematicasId,
  normalizeCursoPrimaria,
  PredominantAutonomyLevel,
  ScaffoldingLevel,
} from '../data/math';
import {
  buildReportCardObservation,
  computeFallbackAdaptiveGrading,
  PREDOMINANT_LEVEL_META,
} from '../engine/AdaptiveGradingEngine';
import { getActiveLocale, type SupportedLocale } from '../i18n';

export type ChallengesPerMissionOption = 10 | 12 | 15 | 20;
export type MinMasteryPctOption = 70 | 80 | 90;
export type MissionMasteryStatus = 'sin_empezar' | 'en_progreso' | 'dominada';

export interface MasterySettings {
  retosPorMision: ChallengesPerMissionOption;
  porcentajeMinimoDesbloqueo: MinMasteryPctOption;
}

export const DEFAULT_MASTERY_SETTINGS: MasterySettings = {
  retosPorMision: 12,
  porcentajeMinimoDesbloqueo: 80,
};

export interface DiagnosticPillarScore {
  id: 'numeracion' | 'calculo' | 'problemas' | 'logica_medida';
  nombre: string;
  aciertos: number;
  total: number;
  porcentaje: number;
}

export interface DiagnosticResult {
  curso: CursoPrimaria;
  fechaIso: string;
  aciertos: number;
  total: number;
  porcentaje: number;
  grupoSugerido: 'Autónomo' | 'Preferente';
  nivelInicialSugerido: ScaffoldingLevel;
  moduloRecomendado: ModuloMatematicasId;
  misionRecomendada: number;
  resumenDocente: string;
  resumenAlumno: string;
  pilares: DiagnosticPillarScore[];
}

export interface MathMatchLog {
  id: string;
  alumnoKey: string;
  alumnoNombre: string;
  curso: CursoPrimaria;
  modulo: ModuloMatematicasId;
  misionNumero: number; // 1..12
  tituloMision: string;
  modo: 'individual' | 'copiloto';
  aciertos: number;
  total: number;
  porcentaje: number;
  estrellas: 1 | 2 | 3;
  estadoDominio?: MissionMasteryStatus;
  erroresSinCorregir?: number;
  duracionSegundos: number;
  erroresConceptuales: ErrorConceptualTipo[];
  adaptiveBreakdown?: AdaptiveLevelBreakdown;
  adaptiveGrading?: AdaptiveGradingSummary;
  notaCriterial?: number;
  predominantLevel?: PredominantAutonomyLevel;
  fastMasteryEarned?: boolean;
  stuckInLevel1?: boolean;
  fechaIso: string;
}

export interface StudentCourseProgress {
  completedByModule: Record<ModuloMatematicasId, number[]>;
  inProgressByModule: Record<ModuloMatematicasId, number[]>;
  missionStatusByKey: Record<string, MissionMasteryStatus>; // `${modulo}_${numero}`
  starsByMissionKey: Record<string, 1 | 2 | 3>; // `${modulo}_${numero}`
  bestScoreByMissionKey: Record<string, number>;
  errorCounts: Record<ErrorConceptualTipo, number>;
  matchLogs: MathMatchLog[];
  earnedBadgeIds: string[];
  diagnosticResult?: DiagnosticResult;
  fastMasteryMissions?: string[];
  stuckLevel1Missions?: string[];
  gimnasio?: GimnasioCourseState;
}

export type GimnasioAndamiajePhase = 'concreto' | 'pictorico' | 'abstracto';

export interface GimnasioStepStats {
  escalon: number;
  attempts: number;
  sessionsCount: number;
  consecutivePass80: number;
  abstractCorrectCount: number;
  bestPct: number;
  unlocked: boolean;
  completed: boolean;
  andamiaje: GimnasioAndamiajePhase;
  concretoStreak: number;
  pictoricoStreak: number;
  consecutiveErrors: number;
}

export interface GimnasioSessionLog {
  id: string;
  escalon: number;
  aciertos: number;
  total: number;
  porcentaje: number;
  abstractHits: number;
  duracionSegundos: number;
  fechaIso: string;
}

export interface GimnasioActiveBooster {
  prereqKey: GimnasioPrerequisiteKey;
  prereqLabel: string;
  returnToActivityId: string;
  returnToStep: number;
  activatedAtIso: string;
}

export interface GimnasioCourseState {
  currentStep: number;
  unlockedStep: number;
  streakDays: number;
  lastPracticeDate: string | null; // YYYY-MM-DD local
  consecutiveErrors: number;
  consecutiveNoHintHits: number;
  visualModeActive: boolean;
  steps: Record<number, GimnasioStepStats>;
  recentSessions: GimnasioSessionLog[];
  activeBooster?: GimnasioActiveBooster | null;
  consecutiveErrorsByActivity?: Record<string, number>;
}

export interface MathStoreState {
  version: number;
  byStudentAndCourse: Record<string, StudentCourseProgress>;
  allLogs: MathMatchLog[];
  globalMasterySettings?: MasterySettings;
  courseMasterySettings?: Partial<Record<CursoPrimaria, MasterySettings>>;
}

const STORAGE_KEY = 'oculux_carta_nautica_math_v1';
const SETTINGS_EVENT_NAME = 'oculux_math_mastery_settings_updated';

const EMPTY_COMPLETED = (): Record<ModuloMatematicasId, number[]> => ({
  gimnasio: [],
  salon_juegos: [],
  flash_numerico: [],
  laboratorio_ideal: [],
  oido_matematico: [],
  maestro_numero: [],
  detective_imposibles: [],
});

const EMPTY_ERRORS = (): Record<ErrorConceptualTipo, number> => ({
  canjes: 0,
  unidades: 0,
  datos_intrusos: 0,
  datos_faltantes: 0,
  palabra_clave: 0,
  valor_posicional: 0,
  estimacion: 0,
});

function sanitizeAndamiaje(raw: unknown): GimnasioAndamiajePhase {
  if (raw === 'pictorico' || raw === 'abstracto') return raw;
  return 'concreto';
}

function createEmptyGimnasioSteps(maxSteps = 10): Record<number, GimnasioStepStats> {
  const steps: Record<number, GimnasioStepStats> = {};
  for (let i = 1; i <= maxSteps; i += 1) {
    steps[i] = {
      escalon: i,
      attempts: 0,
      sessionsCount: 0,
      consecutivePass80: 0,
      abstractCorrectCount: 0,
      bestPct: 0,
      unlocked: i === 1,
      completed: false,
      andamiaje: 'concreto',
      concretoStreak: 0,
      pictoricoStreak: 0,
      consecutiveErrors: 0,
    };
  }
  return steps;
}

export function createEmptyGimnasioState(maxSteps = 10): GimnasioCourseState {
  return {
    currentStep: 1,
    unlockedStep: 1,
    streakDays: 0,
    lastPracticeDate: null,
    consecutiveErrors: 0,
    consecutiveNoHintHits: 0,
    visualModeActive: true,
    steps: createEmptyGimnasioSteps(maxSteps),
    recentSessions: [],
    activeBooster: null,
    consecutiveErrorsByActivity: {},
  };
}

function normalizeGimnasioState(
  raw?: Partial<GimnasioCourseState> | null,
  maxSteps = 10
): GimnasioCourseState {
  const base = createEmptyGimnasioState(maxSteps);
  if (!raw || typeof raw !== 'object') return base;
  const unlockedStep = Math.max(1, Math.min(maxSteps, Math.round(raw.unlockedStep || 1)));
  const currentStep = Math.max(1, Math.min(maxSteps, Math.round(raw.currentStep || unlockedStep)));
  const mergedSteps: Record<number, GimnasioStepStats> = {};
  for (let i = 1; i <= maxSteps; i += 1) {
    const prev = raw.steps?.[i];
    mergedSteps[i] = {
      escalon: i,
      attempts: Math.max(0, prev?.attempts || 0),
      sessionsCount: Math.max(0, prev?.sessionsCount || 0),
      consecutivePass80: Math.max(0, prev?.consecutivePass80 || 0),
      abstractCorrectCount: Math.max(0, prev?.abstractCorrectCount || 0),
      bestPct: Math.max(0, Math.min(100, prev?.bestPct || 0)),
      unlocked: Boolean(prev?.unlocked) || i <= unlockedStep,
      completed: Boolean(prev?.completed),
      andamiaje: sanitizeAndamiaje(prev?.andamiaje),
      concretoStreak: Math.max(0, prev?.concretoStreak || 0),
      pictoricoStreak: Math.max(0, prev?.pictoricoStreak || 0),
      consecutiveErrors: Math.max(0, prev?.consecutiveErrors || 0),
    };
  }
  return {
    currentStep,
    unlockedStep,
    streakDays: Math.max(0, raw.streakDays || 0),
    lastPracticeDate: typeof raw.lastPracticeDate === 'string' ? raw.lastPracticeDate : null,
    consecutiveErrors: Math.max(0, raw.consecutiveErrors || 0),
    consecutiveNoHintHits: Math.max(0, raw.consecutiveNoHintHits || 0),
    visualModeActive: typeof raw.visualModeActive === 'boolean' ? raw.visualModeActive : true,
    steps: mergedSteps,
    recentSessions: Array.isArray(raw.recentSessions) ? raw.recentSessions.slice(0, 30) : [],
    activeBooster: raw.activeBooster && raw.activeBooster.prereqKey ? raw.activeBooster : null,
    consecutiveErrorsByActivity:
      raw.consecutiveErrorsByActivity && typeof raw.consecutiveErrorsByActivity === 'object'
        ? raw.consecutiveErrorsByActivity
        : {},
  };
}

function createEmptyCourseProgress(curso: CursoPrimaria = '3º Primaria'): StudentCourseProgress {
  return {
    completedByModule: EMPTY_COMPLETED(),
    inProgressByModule: EMPTY_COMPLETED(),
    missionStatusByKey: {},
    starsByMissionKey: {},
    bestScoreByMissionKey: {},
    errorCounts: EMPTY_ERRORS(),
    matchLogs: [],
    earnedBadgeIds: [],
    fastMasteryMissions: [],
    stuckLevel1Missions: [],
    gimnasio: createEmptyGimnasioState(getGimnasioBaseStepCount(curso)),
  };
}

export function normalizeStudentKey(alumnoId?: string | null, alumnoNombre?: string | null): string {
  const raw = (alumnoId || alumnoNombre || 'explorador_local').trim().toLowerCase();
  return raw.replace(/[^a-z0-9_-]/g, '_') || 'explorador_local';
}

function getBucketKey(alumnoKey: string, curso: CursoPrimaria): string {
  return `${alumnoKey}::${curso}`;
}

function sanitizeMasterySettings(raw?: Partial<MasterySettings> | null): MasterySettings {
  const retosValid: ChallengesPerMissionOption[] = [10, 12, 15, 20];
  const pctValid: MinMasteryPctOption[] = [70, 80, 90];
  const retos = retosValid.includes(raw?.retosPorMision as ChallengesPerMissionOption)
    ? (raw!.retosPorMision as ChallengesPerMissionOption)
    : DEFAULT_MASTERY_SETTINGS.retosPorMision;
  const pct = pctValid.includes(raw?.porcentajeMinimoDesbloqueo as MinMasteryPctOption)
    ? (raw!.porcentajeMinimoDesbloqueo as MinMasteryPctOption)
    : DEFAULT_MASTERY_SETTINGS.porcentajeMinimoDesbloqueo;
  return { retosPorMision: retos, porcentajeMinimoDesbloqueo: pct };
}

export function loadMathStore(): MathStoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MathStoreState;
      if (parsed && typeof parsed === 'object' && parsed.byStudentAndCourse) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupted cache
  }
  return {
    version: 2,
    byStudentAndCourse: {},
    allLogs: [],
    globalMasterySettings: { ...DEFAULT_MASTERY_SETTINGS },
    courseMasterySettings: {},
  };
}

function saveMathStore(state: MathStoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function getMasterySettings(cursoInput?: string | null): MasterySettings {
  const store = loadMathStore();
  if (cursoInput) {
    const curso = normalizeCursoPrimaria(cursoInput);
    const courseSpecific = store.courseMasterySettings?.[curso];
    if (courseSpecific) return sanitizeMasterySettings(courseSpecific);
  }
  return sanitizeMasterySettings(store.globalMasterySettings);
}

export function getCourseOverrideSettings(cursoInput: string): MasterySettings | null {
  const curso = normalizeCursoPrimaria(cursoInput);
  const store = loadMathStore();
  const specific = store.courseMasterySettings?.[curso];
  return specific ? sanitizeMasterySettings(specific) : null;
}

export function updateMasterySettings(params: {
  scope: 'global' | CursoPrimaria;
  settings: MasterySettings;
  clearCourseOverride?: boolean;
}): void {
  const store = loadMathStore();
  const clean = sanitizeMasterySettings(params.settings);
  if (params.scope === 'global') {
    store.globalMasterySettings = clean;
  } else {
    const nextOverrides = { ...(store.courseMasterySettings || {}) };
    if (params.clearCourseOverride) {
      delete nextOverrides[params.scope];
    } else {
      nextOverrides[params.scope] = clean;
    }
    store.courseMasterySettings = nextOverrides;
  }
  saveMathStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }
}

export function subscribeToMasterySettings(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => onChange();
  window.addEventListener(SETTINGS_EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SETTINGS_EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

export function getStudentMathProgress(
  alumnoKey: string,
  cursoInput?: string | null
): StudentCourseProgress {
  const curso = normalizeCursoPrimaria(cursoInput);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucket = store.byStudentAndCourse[getBucketKey(alumnoKey, curso)];
  if (!bucket) return createEmptyCourseProgress(curso);
  return {
    completedByModule: { ...EMPTY_COMPLETED(), ...bucket.completedByModule },
    inProgressByModule: { ...EMPTY_COMPLETED(), ...(bucket.inProgressByModule || {}) },
    missionStatusByKey: { ...(bucket.missionStatusByKey || {}) },
    starsByMissionKey: { ...bucket.starsByMissionKey },
    bestScoreByMissionKey: { ...bucket.bestScoreByMissionKey },
    errorCounts: { ...EMPTY_ERRORS(), ...bucket.errorCounts },
    matchLogs: [...(bucket.matchLogs || [])],
    earnedBadgeIds: [...(bucket.earnedBadgeIds || [])],
    diagnosticResult: bucket.diagnosticResult,
    fastMasteryMissions: [...(bucket.fastMasteryMissions || [])],
    stuckLevel1Missions: [...(bucket.stuckLevel1Missions || [])],
    gimnasio: normalizeGimnasioState(bucket.gimnasio, maxSteps),
  };
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousLocalDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

export function getGimnasioProgress(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
}): GimnasioCourseState {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const progress = getStudentMathProgress(alumnoKey, curso);
  return normalizeGimnasioState(progress.gimnasio, getGimnasioBaseStepCount(curso));
}

export function setGimnasioCurrentStep(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  step: number;
  isDocente?: boolean;
}): GimnasioCourseState {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);
  const target = Math.max(1, Math.min(50, Math.round(params.step)));
  if (!params.isDocente && target <= maxSteps && target > gState.unlockedStep) {
    return gState;
  }
  const stepStats = gState.steps[target];
  const isFreshStep = !stepStats || (stepStats.attempts === 0 && stepStats.sessionsCount === 0);
  const stepAndamiaje: GimnasioAndamiajePhase = isFreshStep
    ? 'concreto'
    : sanitizeAndamiaje(stepStats.andamiaje);
  const nextState: GimnasioCourseState = {
    ...gState,
    currentStep: target,
    consecutiveErrors: isFreshStep ? 0 : stepStats.consecutiveErrors || 0,
    consecutiveNoHintHits: isFreshStep ? 0 : stepStats.pictoricoStreak || 0,
    visualModeActive: stepAndamiaje !== 'abstracto',
  };
  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }
  return nextState;
}

export function saveGimnasioStepAndamiaje(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  step: number;
  andamiaje: GimnasioAndamiajePhase;
  concretoStreak: number;
  pictoricoStreak: number;
  consecutiveErrors: number;
}): GimnasioCourseState {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);
  const step = Math.max(1, Math.min(50, Math.round(params.step)));
  const prevStep = gState.steps[step];
  const cleanPhase = sanitizeAndamiaje(params.andamiaje);

  const nextState: GimnasioCourseState = {
    ...gState,
    consecutiveErrors: Math.max(0, params.consecutiveErrors),
    consecutiveNoHintHits: Math.max(0, params.pictoricoStreak),
    visualModeActive: cleanPhase !== 'abstracto',
    steps: {
      ...gState.steps,
      [step]: {
        ...prevStep,
        andamiaje: cleanPhase,
        concretoStreak: Math.max(0, params.concretoStreak),
        pictoricoStreak: Math.max(0, params.pictoricoStreak),
        consecutiveErrors: Math.max(0, params.consecutiveErrors),
      },
    },
  };
  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  return nextState;
}

export function recordGimnasioSession(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  colegioId?: string;
  aulaId?: string;
  curso?: string | null;
  step: number;
  aciertos: number;
  total: number;
  abstractHits: number;
  duracionSegundos: number;
  consecutiveErrors: number;
  consecutiveNoHintHits: number;
  visualModeActive: boolean;
  andamiaje?: GimnasioAndamiajePhase;
  concretoStreak?: number;
  pictoricoStreak?: number;
  isDocente?: boolean;
  stepTitle?: string;
  adaptiveBreakdown?: AdaptiveLevelBreakdown;
  erroresConceptuales?: ErrorConceptualTipo[];
}): {
  state: GimnasioCourseState;
  promotedFrom: number | null;
  promotedTo: number | null;
  courseCompletedAll8: boolean;
} {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const alumnoNombre = (params.alumnoNombre || 'Explorador').trim() || 'Explorador';
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);

  const step = Math.max(1, Math.min(50, Math.round(params.step)));
  const total = Math.max(1, params.total);
  const aciertos = Math.max(0, Math.min(total, params.aciertos));
  const porcentaje = Math.round((aciertos / total) * 100);
  const abstractHits = Math.max(0, Math.min(total, params.abstractHits));

  const todayKey = getLocalDateKey();
  const yesterdayKey = getPreviousLocalDateKey();
  let nextStreak = gState.streakDays;
  if (gState.lastPracticeDate === todayKey) {
    nextStreak = Math.max(1, gState.streakDays);
  } else if (gState.lastPracticeDate === yesterdayKey) {
    nextStreak = gState.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  const prevStepStats = gState.steps[step] || {
    escalon: step,
    attempts: 0,
    sessionsCount: 0,
    consecutivePass80: 0,
    abstractCorrectCount: 0,
    bestPct: 0,
    unlocked: true,
    completed: false,
    andamiaje: 'concreto' as GimnasioAndamiajePhase,
    concretoStreak: 0,
    pictoricoStreak: 0,
    consecutiveErrors: 0,
  };

  const stepPhase = sanitizeAndamiaje(params.andamiaje ?? prevStepStats.andamiaje);
  const stepConcretoStreak = Math.max(0, params.concretoStreak ?? prevStepStats.concretoStreak);
  const stepPictoricoStreak = Math.max(0, params.pictoricoStreak ?? prevStepStats.pictoricoStreak);

  const passed80 = porcentaje >= 80;
  const nextConsecutivePass80 = passed80 ? prevStepStats.consecutivePass80 + 1 : 0;
  const nextAbstractCorrect = prevStepStats.abstractCorrectCount + abstractHits;
  const stepPromotes = nextConsecutivePass80 >= 2 || nextAbstractCorrect >= 8;

  const nextSteps: Record<number, GimnasioStepStats> = {
    ...gState.steps,
    [step]: {
      ...prevStepStats,
      escalon: step,
      attempts: prevStepStats.attempts + total,
      sessionsCount: prevStepStats.sessionsCount + 1,
      consecutivePass80: nextConsecutivePass80,
      abstractCorrectCount: nextAbstractCorrect,
      bestPct: Math.max(prevStepStats.bestPct, porcentaje),
      unlocked: true,
      completed: prevStepStats.completed || stepPromotes,
      andamiaje: stepPhase,
      concretoStreak: stepConcretoStreak,
      pictoricoStreak: stepPictoricoStreak,
      consecutiveErrors: Math.max(0, params.consecutiveErrors),
    },
  };

  let promotedFrom: number | null = null;
  let promotedTo: number | null = null;
  let nextUnlockedStep = gState.unlockedStep;
  let nextCurrentStep = step;
  let courseCompletedAll8 = false;
  let nextVisualMode = stepPhase !== 'abstracto';
  let nextConsecutiveErrors = params.consecutiveErrors;
  let nextConsecutiveNoHintHits = stepPictoricoStreak;

  if (stepPromotes) {
    if (step < maxSteps) {
      const targetNext = step + 1;
      if (targetNext > nextUnlockedStep) {
        nextUnlockedStep = targetNext;
        promotedFrom = step;
        promotedTo = targetNext;
      } else if (gState.currentStep === step) {
        promotedFrom = step;
        promotedTo = targetNext;
      }
      const targetStats = nextSteps[targetNext];
      const isTargetFresh = !targetStats || targetStats.sessionsCount === 0;
      nextSteps[targetNext] = {
        ...targetStats,
        unlocked: true,
        ...(isTargetFresh
          ? {
              andamiaje: 'concreto',
              concretoStreak: 0,
              pictoricoStreak: 0,
              consecutiveErrors: 0,
            }
          : {}),
      };
      nextCurrentStep = targetNext;
      // Al entrar en un escalón nuevo, activar fase concreto (Con bloques) por defecto
      if (isTargetFresh) {
        nextVisualMode = true;
        nextConsecutiveErrors = 0;
        nextConsecutiveNoHintHits = 0;
      } else {
        nextVisualMode = nextSteps[targetNext].andamiaje !== 'abstracto';
        nextConsecutiveErrors = nextSteps[targetNext].consecutiveErrors || 0;
        nextConsecutiveNoHintHits = nextSteps[targetNext].pictoricoStreak || 0;
      }
    } else if (!prevStepStats.completed) {
      courseCompletedAll8 = true;
    }
  }

  const sessionLog: GimnasioSessionLog = {
    id: `gim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    escalon: step,
    aciertos,
    total,
    porcentaje,
    abstractHits,
    duracionSegundos: Math.max(5, Math.round(params.duracionSegundos || 20)),
    fechaIso: new Date().toISOString(),
  };

  const nextState: GimnasioCourseState = {
    currentStep: nextCurrentStep,
    unlockedStep: nextUnlockedStep,
    streakDays: nextStreak,
    lastPracticeDate: todayKey,
    consecutiveErrors: nextConsecutiveErrors,
    consecutiveNoHintHits: nextConsecutiveNoHintHits,
    visualModeActive: nextVisualMode,
    steps: nextSteps,
    recentSessions: [sessionLog, ...gState.recentSessions].slice(0, 30),
    activeBooster: gState.activeBooster ?? null,
    consecutiveErrorsByActivity: gState.consecutiveErrorsByActivity || {},
  };

  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);

  // Registrar también en el historial canónico de matemáticas (cuaderno, analítica y backend/Firestore)
  recordMathMissionResult({
    alumnoId: params.alumnoId || alumnoKey,
    alumnoNombre,
    colegioId: params.colegioId,
    aulaId: params.aulaId,
    curso,
    modulo: 'gimnasio',
    misionNumero: step,
    tituloMision: params.stepTitle || `Misión 0 · Escalón ${step}`,
    modo: 'individual',
    aciertos,
    total,
    duracionSegundos: sessionLog.duracionSegundos,
    erroresConceptuales: params.erroresConceptuales,
    erroresSinCorregir: 0,
    estadoDominio: stepPromotes || prevStepStats.completed ? 'dominada' : 'en_progreso',
    adaptiveBreakdown: params.adaptiveBreakdown,
    fastMasteryEarned: stepPromotes && stepPhase === 'abstracto',
  });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }

  return {
    state: nextState,
    promotedFrom,
    promotedTo,
    courseCompletedAll8,
  };
}

export function recordGimnasioActivityError(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  activityId: string;
  mode: 'inc' | 'reset';
}): { count: number; state: GimnasioCourseState } {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);
  const map = { ...(gState.consecutiveErrorsByActivity || {}) };
  const nextCount = params.mode === 'reset' ? 0 : (map[params.activityId] || 0) + 1;
  map[params.activityId] = nextCount;
  const nextState: GimnasioCourseState = {
    ...gState,
    consecutiveErrorsByActivity: map,
  };
  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  return { count: nextCount, state: nextState };
}

export function activateGimnasioBooster(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  booster: GimnasioActiveBooster;
}): GimnasioCourseState {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);
  const nextState: GimnasioCourseState = {
    ...gState,
    activeBooster: params.booster,
  };
  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }
  return nextState;
}

export function completeGimnasioBooster(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  returnToActivityId: string;
  returnToStep: number;
  resetConceptKey?: string | null;
}): GimnasioCourseState {
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const curso = normalizeCursoPrimaria(params.curso);
  const maxSteps = getGimnasioBaseStepCount(curso);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const gState = normalizeGimnasioState(current.gimnasio, maxSteps);
  const map = { ...(gState.consecutiveErrorsByActivity || {}) };
  map[params.returnToActivityId] = 0;
  if (params.resetConceptKey) {
    map[params.resetConceptKey] = 0;
  }
  const prevStepStats = gState.steps[params.returnToStep];
  const nextSteps = prevStepStats
    ? {
        ...gState.steps,
        [params.returnToStep]: {
          ...prevStepStats,
          consecutiveErrors: 0,
        },
      }
    : gState.steps;
  const nextState: GimnasioCourseState = {
    ...gState,
    consecutiveErrors: 0,
    activeBooster: null,
    consecutiveErrorsByActivity: map,
    steps: nextSteps,
  };
  current.gimnasio = nextState;
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }
  return nextState;
}

export function saveDiagnosticResult(params: {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  curso?: string | null;
  result: DiagnosticResult;
}): StudentCourseProgress {
  const curso = normalizeCursoPrimaria(params.curso || params.result.curso);
  const alumnoKey = normalizeStudentKey(params.alumnoId, params.alumnoNombre);
  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  current.diagnosticResult = {
    ...params.result,
    curso,
    fechaIso: params.result.fechaIso || new Date().toISOString(),
  };
  store.byStudentAndCourse[bucketKey] = current;
  saveMathStore(store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME));
  }
  return current;
}

export function getMissionMasteryStatus(
  progress: StudentCourseProgress,
  modulo: ModuloMatematicasId,
  misionNumero: number
): MissionMasteryStatus {
  const mKey = `${modulo}_${misionNumero}`;
  const explicit = progress.missionStatusByKey?.[mKey];
  if (explicit) return explicit;
  if ((progress.completedByModule[modulo] || []).includes(misionNumero)) {
    return 'dominada';
  }
  if ((progress.inProgressByModule?.[modulo] || []).includes(misionNumero)) {
    return 'en_progreso';
  }
  return 'sin_empezar';
}

export function isMissionUnlocked(
  progress: StudentCourseProgress,
  modulo: ModuloMatematicasId,
  misionNumero: number,
  isDocente = false
): boolean {
  if (isDocente || misionNumero <= 1) return true;
  const prevStatus = getMissionMasteryStatus(progress, modulo, misionNumero - 1);
  if (prevStatus === 'dominada') return true;
  // Si ya empezó esta misión anteriormente, permitir continuar
  const curStatus = getMissionMasteryStatus(progress, modulo, misionNumero);
  return curStatus !== 'sin_empezar';
}

function evaluateEarnedBadges(progress: StudentCourseProgress): string[] {
  const totalCompleted = MATH_MODULES_META.reduce(
    (sum, m) => sum + (progress.completedByModule[m.id]?.length || 0),
    0
  );
  const earned = new Set<string>(progress.earnedBadgeIds || []);
  if (totalCompleted >= 1) earned.add('primera_travesia');
  if ((progress.completedByModule.laboratorio_ideal?.length || 0) >= 2) earned.add('cazador_intrusos');
  if ((progress.completedByModule.flash_numerico?.length || 0) >= 2) earned.add('ojo_aguila_cpa');
  if ((progress.completedByModule.salon_juegos?.length || 0) >= 3) earned.add('estratega_salon');
  if ((progress.completedByModule.detective_imposibles?.length || 0) >= 2) earned.add('detector_imposibles');
  if ((progress.completedByModule.oido_matematico?.length || 0) >= 2) earned.add('escucha_analitica');
  if ((progress.completedByModule.maestro_numero?.length || 0) >= 2) earned.add('maestro_cpa');
  if (progress.matchLogs.some((l) => l.modo === 'copiloto')) earned.add('piloto_cooperativo');
  if (
    progress.matchLogs.some((l) => l.fastMasteryEarned) ||
    (progress.fastMasteryMissions && progress.fastMasteryMissions.length > 0)
  ) {
    earned.add('dominio_rapido');
  }

  return MATH_HEURISTIC_BADGES.map((b) => b.id).filter((id) => earned.has(id));
}

export interface RecordMathResultInput {
  alumnoId?: string | null;
  alumnoNombre?: string | null;
  colegioId?: string;
  aulaId?: string;
  curso?: string | null;
  modulo: ModuloMatematicasId;
  misionNumero: number;
  tituloMision: string;
  modo?: 'individual' | 'copiloto';
  aciertos: number;
  total: number;
  duracionSegundos: number;
  erroresConceptuales?: ErrorConceptualTipo[];
  erroresSinCorregir?: number;
  estadoDominio?: 'dominada' | 'en_progreso';
  adaptiveBreakdown?: AdaptiveLevelBreakdown;
  adaptiveGrading?: AdaptiveGradingSummary;
  fastMasteryEarned?: boolean;
  stuckInLevel1?: boolean;
  skipMissionCount?: boolean;
}

export function recordMathMissionResult(input: RecordMathResultInput): {
  progress: StudentCourseProgress;
  log: MathMatchLog;
  newlyUnlockedBadges: string[];
  mastered: boolean;
} {
  const curso = normalizeCursoPrimaria(input.curso);
  const settings = getMasterySettings(curso);
  const alumnoKey = normalizeStudentKey(input.alumnoId, input.alumnoNombre);
  const alumnoNombre = (input.alumnoNombre || 'Explorador').trim() || 'Explorador';
  const total = Math.max(1, input.total);
  const aciertos = Math.max(0, Math.min(total, input.aciertos));
  const porcentaje = Math.round((aciertos / total) * 100);
  const erroresSinCorregir = Math.max(0, input.erroresSinCorregir ?? 0);
  const mastered =
    input.estadoDominio !== undefined
      ? input.estadoDominio === 'dominada'
      : porcentaje >= settings.porcentajeMinimoDesbloqueo && erroresSinCorregir === 0;
  const estadoDominio: 'dominada' | 'en_progreso' = mastered ? 'dominada' : 'en_progreso';
  const estrellas: 1 | 2 | 3 = mastered && porcentaje >= 90 ? 3 : mastered ? 2 : 1;
  const erroresConceptuales = input.erroresConceptuales || [];

  const resolvedGrading: AdaptiveGradingSummary = input.adaptiveGrading
    ? {
        ...input.adaptiveGrading,
        observacionBoletin: buildReportCardObservation({
          alumnoNombre,
          tituloMision: input.tituloMision,
          curso,
          notaCriterial: input.adaptiveGrading.notaCriterial,
          predominantLevel: input.adaptiveGrading.predominantLevel,
          counts: input.adaptiveGrading.counts,
          aciertosBrutosPct: input.adaptiveGrading.aciertosBrutosPct,
          erroresDetectuales: erroresConceptuales,
        }),
      }
    : computeFallbackAdaptiveGrading({
        aciertos,
        total,
        adaptiveBreakdown: input.adaptiveBreakdown,
        erroresConceptuales,
        tituloMision: input.tituloMision,
        curso,
        alumnoNombre,
      });

  const log: MathMatchLog = {
    id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    alumnoKey,
    alumnoNombre,
    curso,
    modulo: input.modulo,
    misionNumero: input.misionNumero,
    tituloMision: input.tituloMision,
    modo: input.modo || 'individual',
    aciertos,
    total,
    porcentaje,
    estrellas,
    estadoDominio,
    erroresSinCorregir,
    duracionSegundos: Math.max(3, Math.round(input.duracionSegundos || 15)),
    erroresConceptuales,
    adaptiveBreakdown: input.adaptiveBreakdown,
    adaptiveGrading: resolvedGrading,
    notaCriterial: resolvedGrading.notaCriterial,
    predominantLevel: resolvedGrading.predominantLevel,
    fastMasteryEarned: Boolean(input.fastMasteryEarned),
    stuckInLevel1: Boolean(input.stuckInLevel1),
    fechaIso: new Date().toISOString(),
  };

  const store = loadMathStore();
  const bucketKey = getBucketKey(alumnoKey, curso);
  const current = getStudentMathProgress(alumnoKey, curso);
  const prevBadges = new Set(current.earnedBadgeIds);
  const mKey = `${input.modulo}_${input.misionNumero}`;

  const prevStatus = current.missionStatusByKey[mKey];
  if (!input.skipMissionCount) {
    if (mastered || prevStatus === 'dominada') {
      const completedSet = new Set(current.completedByModule[input.modulo] || []);
      completedSet.add(input.misionNumero);
      current.completedByModule[input.modulo] = Array.from(completedSet).sort((a, b) => a - b);
      current.inProgressByModule[input.modulo] = (current.inProgressByModule[input.modulo] || []).filter(
        (n) => n !== input.misionNumero
      );
      current.missionStatusByKey[mKey] = 'dominada';
      // Si logra dominar la misión, retirarla de alertas de bloqueo en Nivel 1
      current.stuckLevel1Missions = (current.stuckLevel1Missions || []).filter((k) => k !== mKey);
    } else {
      const inProgSet = new Set(current.inProgressByModule[input.modulo] || []);
      inProgSet.add(input.misionNumero);
      current.inProgressByModule[input.modulo] = Array.from(inProgSet).sort((a, b) => a - b);
      current.missionStatusByKey[mKey] = 'en_progreso';
      if (input.stuckInLevel1) {
        const stuckSet = new Set(current.stuckLevel1Missions || []);
        stuckSet.add(mKey);
        current.stuckLevel1Missions = Array.from(stuckSet);
      }
    }
  }

  if (input.fastMasteryEarned) {
    const fastSet = new Set(current.fastMasteryMissions || []);
    fastSet.add(mKey);
    current.fastMasteryMissions = Array.from(fastSet);
  }

  current.starsByMissionKey[mKey] = Math.max(current.starsByMissionKey[mKey] || 0, estrellas) as 1 | 2 | 3;
  current.bestScoreByMissionKey[mKey] = Math.max(current.bestScoreByMissionKey[mKey] || 0, porcentaje);

  erroresConceptuales.forEach((err) => {
    current.errorCounts[err] = (current.errorCounts[err] || 0) + 1;
  });

  current.matchLogs = [log, ...current.matchLogs].slice(0, 80);
  current.earnedBadgeIds = evaluateEarnedBadges(current);

  const newlyUnlockedBadges = current.earnedBadgeIds.filter((b) => !prevBadges.has(b));

  store.byStudentAndCourse[bucketKey] = current;
  store.allLogs = [log, ...(store.allLogs || [])].slice(0, 200);
  saveMathStore(store);

  // Notificar en segundo plano a la API local y Firestore si existe sesión
  void syncMathResultToBackend(input, log, curso);

  return { progress: current, log, newlyUnlockedBadges, mastered };
}

async function syncMathResultToBackend(
  input: RecordMathResultInput,
  log: MathMatchLog,
  curso: CursoPrimaria
): Promise<void> {
  const calificacionCurricular =
    log.porcentaje >= 85
      ? 'Verde'
      : log.porcentaje >= 65
      ? 'Amarillo'
      : log.porcentaje >= 45
      ? 'Naranja'
      : 'Rojo';

  // Local Express API
  try {
    await fetch('/api/progress', {
      method: 'POST',
      headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        alumnoId: input.alumnoId || log.alumnoKey,
        alumnoNombre: log.alumnoNombre,
        colegioId: input.colegioId || 'col_1',
        aulaId: input.aulaId || 'aula_1',
        curso,
        tipoSesion: input.modulo,
        actividadId: `${input.modulo}_m${log.misionNumero}`,
        tituloActividad: `${log.tituloMision} (M${log.misionNumero})`,
        precisionLectura: log.porcentaje,
        puntuacionComprension: log.porcentaje,
        preguntasAcertadas: log.aciertos,
        preguntasTotales: log.total,
        tiempoEntrenadoSegundos: log.duracionSegundos,
        totalFallos: Math.max(0, log.total - log.aciertos),
        scoreFinal: Math.min(5000, log.aciertos * 120 + log.estrellas * 50),
        calificacionCurricular,
        observaciones: `Oculux Math · ${log.modulo} · Modo ${log.modo}`,
      }),
    });
  } catch {
    // offline fallback ok
  }

  // Firestore si hay sesión Firebase Auth activa
  const fbUser = auth.currentUser;
  if (fbUser && fbUser.uid) {
    const docId = `math_${log.id}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    const path = `progress/${docId}`;
    const courseNum = Math.max(1, Math.min(6, parseInt(String(curso), 10) || 1));
    const safeAlumnoNombre = (log.alumnoNombre || 'Explorador').trim().slice(0, 80) || 'Explorador';
    const safeActividadId = `${input.modulo}_m${log.misionNumero}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || 'math_reto';
    const safeTitulo = (log.tituloMision || `${input.modulo} M${log.misionNumero}`).trim().slice(0, 160) || 'Reto Matemático';
    try {
      await setDoc(doc(db, 'progress', docId), {
        alumnoId: fbUser.uid,
        alumnoNombre: safeAlumnoNombre,
        colegioId: String(input.colegioId || 'col_1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'col_1',
        aulaId: String(input.aulaId || 'aula_1').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'aula_1',
        curso: String(curso).slice(0, 40),
        course: courseNum,
        tipoSesion: input.modulo,
        actividadId: safeActividadId,
        tituloActividad: safeTitulo,
        precisionLectura: Math.max(0, Math.min(100, Math.round(log.porcentaje))),
        scoreFinal: Math.max(0, Math.min(5000, Math.round(log.aciertos * 120))),
        tiempoEntrenadoSegundos: Math.max(1, Math.min(3600, Math.round(log.duracionSegundos || 5))),
        calificacionCurricular,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, FirestoreOperationType.CREATE, path);
      } catch {
        // non-blocking
      }
    }
  }
}

export interface MissionGradeSummaryCell {
  missionKey: string;
  modulo: ModuloMatematicasId;
  misionNumero: number;
  tituloMision: string;
  notaCriterial: number;
  predominantLevel: PredominantAutonomyLevel;
  predominantTag: 'Guiado' | 'Autónomo' | 'Extensión';
  aciertosBrutosPct: number;
  erroresDetectados: ErrorConceptualTipo[];
  adaptiveGrading: AdaptiveGradingSummary;
  fechaIso: string;
}

export interface StudentAnalyticsSummary {
  alumnoKey: string;
  alumnoNombre: string;
  cursoGrupoClase: CursoPrimaria;
  cursoAsignado: CursoPrimaria;
  esAdaptacionCurricular: boolean;
  misionesCompletadas: number;
  porcentajeCartaNautica: number;
  mediaAciertos: number;
  mediaNotaCriterial: number | null;
  erroresPrincipales: ErrorConceptualTipo[];
  porcentajeNivel1: number;
  porcentajeNivel2: number;
  porcentajeNivel3: number;
  alertaBloqueoNivel1: boolean;
  misionesBloqueadasNivel1: string[];
  diagnosticResult?: DiagnosticResult;
  fastMasteryCount: number;
  calificacionesPorMision: Record<string, MissionGradeSummaryCell>;
  grupoSugerido: 'Autónomo' | 'Preferente';
  motivoAgrupamiento: string;
  activeBoosterLabel?: string | null;
}

export interface CourseTeacherAnalytics {
  curso: CursoPrimaria;
  totalMisionesCurso: number;
  misionesCompletadasPorModulo: Record<ModuloMatematicasId, number[]>; // count per step/mission
  erroresFrecuentes: { tipo: ErrorConceptualTipo; cantidad: number }[];
  alumnosResumen: StudentAnalyticsSummary[];
  gruposAutonomos: StudentAnalyticsSummary[];
  grupoPreferente: StudentAnalyticsSummary[];
  alertasBloqueoNivel1: { alumnoNombre: string; misiones: string[]; porcentajeNivel1: number }[];
  totalPartidasRegistradas: number;
}

export function getCourseTeacherAnalytics(
  cursoInput?: string | null,
  knownStudents?: { id?: string; nombre: string; curso?: string; cursoMisionesAsignado?: string }[],
  locale: SupportedLocale = getActiveLocale()
): CourseTeacherAnalytics {
  const curso = normalizeCursoPrimaria(cursoInput);
  const store = loadMathStore();
  const modulesMeta = getMathModulesMeta(locale);

  const missionMatrix: Record<ModuloMatematicasId, number[]> = {
    gimnasio: Array(8).fill(0),
    salon_juegos: Array(12).fill(0),
    flash_numerico: Array(12).fill(0),
    laboratorio_ideal: Array(12).fill(0),
    oido_matematico: Array(12).fill(0),
    maestro_numero: Array(12).fill(0),
    detective_imposibles: Array(12).fill(0),
  };

  const errorTotals: Record<ErrorConceptualTipo, number> = EMPTY_ERRORS();
  const studentBuckets: {
    key: string;
    nombre: string;
    cursoGrupoClase: CursoPrimaria;
    cursoAsignado: CursoPrimaria;
    esAdaptacionCurricular: boolean;
    progress: StudentCourseProgress;
  }[] = [];

  const knownMetaByKey = new Map<
    string,
    {
      nombre: string;
      cursoGrupoClase: CursoPrimaria;
      cursoAsignado: CursoPrimaria;
      esAdaptacionCurricular: boolean;
    }
  >();

  (knownStudents || []).forEach((st) => {
    const grupoCurso = normalizeCursoPrimaria(st.curso || curso);
    const asignadoCurso = normalizeCursoPrimaria(st.cursoMisionesAsignado || st.curso || curso);
    const sKey = normalizeStudentKey(st.id, st.nombre);
    knownMetaByKey.set(sKey, {
      nombre: st.nombre,
      cursoGrupoClase: grupoCurso,
      cursoAsignado: asignadoCurso,
      esAdaptacionCurricular: Boolean(st.curso && st.cursoMisionesAsignado && grupoCurso !== asignadoCurso),
    });
  });

  Object.entries(store.byStudentAndCourse).forEach(([bucketKey, prog]) => {
    const [sKey, sCurso] = bucketKey.split('::');
    const knownMeta = knownMetaByKey.get(sKey);
    const belongsViaKnownGroup =
      knownMeta && knownMeta.cursoGrupoClase === curso && knownMeta.cursoAsignado === sCurso;
    if (sCurso !== curso && !belongsViaKnownGroup) return;

    const displayName = knownMeta?.nombre || prog.matchLogs[0]?.alumnoNombre || sKey;
    const cursoGrupoClase = knownMeta?.cursoGrupoClase || normalizeCursoPrimaria(sCurso);
    const cursoAsignado = knownMeta?.cursoAsignado || normalizeCursoPrimaria(sCurso);
    const esAdaptacionCurricular = cursoGrupoClase !== cursoAsignado;

    if (!studentBuckets.some((b) => b.key === sKey)) {
      studentBuckets.push({
        key: sKey,
        nombre: displayName,
        cursoGrupoClase,
        cursoAsignado,
        esAdaptacionCurricular,
        progress: prog,
      });

      MATH_MODULES_META.forEach((mod) => {
        (prog.completedByModule[mod.id] || []).forEach((num) => {
          if (num >= 1 && num <= 12) {
            missionMatrix[mod.id][num - 1] += 1;
          }
        });
      });

      (Object.keys(errorTotals) as ErrorConceptualTipo[]).forEach((errKey) => {
        errorTotals[errKey] += prog.errorCounts?.[errKey] || 0;
      });
    }
  });

  // Incluir alumnos conocidos del curso (por clase o por adaptación al curso) aunque aún tengan 0 misiones registradas
  (knownStudents || []).forEach((st) => {
    const grupoCurso = normalizeCursoPrimaria(st.curso || curso);
    const asignadoCurso = normalizeCursoPrimaria(st.cursoMisionesAsignado || st.curso || curso);
    if (grupoCurso !== curso && asignadoCurso !== curso) return;
    const sKey = normalizeStudentKey(st.id, st.nombre);
    if (!studentBuckets.some((b) => b.key === sKey)) {
      studentBuckets.push({
        key: sKey,
        nombre: st.nombre,
        cursoGrupoClase: grupoCurso,
        cursoAsignado: asignadoCurso,
        esAdaptacionCurricular: grupoCurso !== asignadoCurso,
        progress: getStudentMathProgress(sKey, asignadoCurso),
      });
    }
  });

  const alumnosResumen: StudentAnalyticsSummary[] = studentBuckets.map((st) => {
    const completedCount = MATH_MODULES_META.reduce(
      (acc, mod) => acc + (st.progress.completedByModule[mod.id]?.length || 0),
      0
    );
    const logs = st.progress.matchLogs || [];
    const mediaAciertos =
      logs.length > 0
        ? Math.round(logs.reduce((acc, l) => acc + l.porcentaje, 0) / logs.length)
        : st.progress.diagnosticResult
        ? st.progress.diagnosticResult.porcentaje
        : 0;

    // Construir calificaciones criteriales por misión (conservando el intento más reciente por misión)
    const calificacionesPorMision: Record<string, MissionGradeSummaryCell> = {};
    logs.forEach((l) => {
      const mKey = `${l.modulo}_${l.misionNumero}`;
      if (calificacionesPorMision[mKey]) return; // logs están ordenados más reciente primero
      const baseGrading: AdaptiveGradingSummary =
        l.adaptiveGrading ||
        computeFallbackAdaptiveGrading({
          aciertos: l.aciertos,
          total: l.total,
          adaptiveBreakdown: l.adaptiveBreakdown,
          erroresConceptuales: l.erroresConceptuales,
          tituloMision: l.tituloMision,
          curso: st.cursoAsignado,
          alumnoNombre: st.nombre,
          locale,
        });
      const grading: AdaptiveGradingSummary = {
        ...baseGrading,
        observacionBoletin: buildReportCardObservation({
          alumnoNombre: st.nombre,
          tituloMision: l.tituloMision,
          curso: st.cursoAsignado,
          notaCriterial: baseGrading.notaCriterial,
          predominantLevel: baseGrading.predominantLevel,
          counts: baseGrading.counts,
          aciertosBrutosPct: baseGrading.aciertosBrutosPct,
          erroresDetectuales: l.erroresConceptuales,
          locale,
        }),
      };
      const meta = PREDOMINANT_LEVEL_META[grading.predominantLevel];
      calificacionesPorMision[mKey] = {
        missionKey: mKey,
        modulo: l.modulo,
        misionNumero: l.misionNumero,
        tituloMision: l.tituloMision,
        notaCriterial: grading.notaCriterial,
        predominantLevel: grading.predominantLevel,
        predominantTag: meta.tag,
        aciertosBrutosPct: grading.aciertosBrutosPct,
        erroresDetectados: Array.from(new Set(l.erroresConceptuales || [])),
        adaptiveGrading: grading,
        fechaIso: l.fechaIso,
      };
    });

    const gradeValues = Object.values(calificacionesPorMision);
    const mediaNotaCriterial =
      gradeValues.length > 0
        ? Math.round(
            (gradeValues.reduce((acc, c) => acc + c.notaCriterial, 0) / gradeValues.length) * 10
          ) / 10
        : null;

    const erroresSorted = (Object.entries(st.progress.errorCounts || {}) as [ErrorConceptualTipo, number][])
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([tipo]) => tipo);

    // Calcular porcentajes adaptativos en Nivel 1 / 2 / 3
    let c1 = 0;
    let c2 = 0;
    let c3 = 0;
    logs.forEach((l) => {
      if (l.adaptiveBreakdown) {
        c1 += l.adaptiveBreakdown.nivel1Count;
        c2 += l.adaptiveBreakdown.nivel2Count;
        c3 += l.adaptiveBreakdown.nivel3Count;
      } else {
        c2 += Math.max(1, l.total);
      }
    });
    const totalLvl = c1 + c2 + c3;
    const porcentajeNivel1 = totalLvl > 0 ? Math.round((c1 / totalLvl) * 100) : 0;
    const porcentajeNivel2 = totalLvl > 0 ? Math.round((c2 / totalLvl) * 100) : logs.length > 0 ? 100 : 0;
    const porcentajeNivel3 = totalLvl > 0 ? Math.max(0, 100 - porcentajeNivel1 - porcentajeNivel2) : 0;

    const stuckKeys = st.progress.stuckLevel1Missions || [];
    const misionesBloqueadasNivel1 = stuckKeys.map((k) => {
      const lastIdx = k.lastIndexOf('_');
      const modId = k.slice(0, lastIdx);
      const mNum = k.slice(lastIdx + 1);
      const modMeta = modulesMeta.find((m) => m.id === modId);
      return `${modMeta?.nombreCorto || modId} M${mNum}`;
    });

    const alertaBloqueoNivel1 = misionesBloqueadasNivel1.length > 0;
    const diagnosticPreferente = st.progress.diagnosticResult?.grupoSugerido === 'Preferente';
    const totalErrores = Object.values(st.progress.errorCounts || {}).reduce((a, b) => a + b, 0);

    const esPreferente =
      alertaBloqueoNivel1 ||
      diagnosticPreferente ||
      (logs.length > 0 && mediaAciertos < 70) ||
      totalErrores >= 3;

    let motivoAgrupamiento =
      locale === 'eu'
        ? 'Aurreko gorabeherarik gabe; bikoteka modu autonomoan hasteko prest.'
        : locale === 'ca'
        ? 'Sense incidències prèvies; apte per a inici autònom en parelles.'
        : locale === 'gl'
        ? 'Sen incidencias previas; apto para inicio autónomo en parellas.'
        : 'Sin incidencias previas; apto para inicio autónomo en parejas.';

    if (alertaBloqueoNivel1) {
      motivoAgrupamiento =
        locale === 'eu'
          ? `Alerta: 1. mailako blokeoa (laguntza handia) hemen: ${misionesBloqueadasNivel1.join(', ')}.`
          : locale === 'ca'
          ? `Alerta: bloqueig al Nivell 1 (bastida alta) a ${misionesBloqueadasNivel1.join(', ')}.`
          : locale === 'gl'
          ? `Alerta: bloqueo no Nivel 1 (estada alta) en ${misionesBloqueadasNivel1.join(', ')}.`
          : `Alerta: bloqueo en Nivel 1 (andamiaje alto) en ${misionesBloqueadasNivel1.join(', ')}.`;
    } else if (diagnosticPreferente && logs.length === 0) {
      motivoAgrupamiento =
        locale === 'eu'
          ? `Hasierako Iparrorratza (%${st.progress.diagnosticResult?.porcentaje}): hasierako CPA laguntza behar du.`
          : locale === 'ca'
          ? `Brúixola Inicial (${st.progress.diagnosticResult?.porcentaje}%): requereix suport CPA inicial.`
          : locale === 'gl'
          ? `Compás Inicial (${st.progress.diagnosticResult?.porcentaje}%): require apoio CPA inicial.`
          : `Brújula Inicial (${st.progress.diagnosticResult?.porcentaje}%): requiere apoyo CPA inicial.`;
    } else if (esPreferente) {
      motivoAgrupamiento =
        mediaAciertos > 0 && mediaAciertos < 70
          ? locale === 'eu'
            ? `Batez besteko zehaztasuna %${mediaAciertos} (%${porcentajeNivel1} 1. mailan): CPA mahai gidatua behar du.`
            : locale === 'ca'
            ? `Precisió mitjana ${mediaAciertos}% (${porcentajeNivel1}% al Nivell 1): requereix taula guiada CPA.`
            : locale === 'gl'
            ? `Precisión media ${mediaAciertos}% (${porcentajeNivel1}% no Nivel 1): require mesa guiada CPA.`
            : `Precisión media ${mediaAciertos}% (${porcentajeNivel1}% en Nivel 1): requiere mesa guiada CPA.`
          : locale === 'eu'
          ? `Errore kontzeptual errepikakorrak pilatzen ditu (${totalErrores}).`
          : locale === 'ca'
          ? `Acumula ${totalErrores} errors conceptuals recurrents.`
          : locale === 'gl'
          ? `Acumula ${totalErrores} erros conceptuais recorrentes.`
          : `Acumula ${totalErrores} errores conceptuales recurrentes.`;
    } else if (logs.length > 0) {
      motivoAgrupamiento =
        locale === 'eu'
          ? `Batez bestekoa %${mediaAciertos} · 3. maila: %${porcentajeNivel3}, 2. maila: %${porcentajeNivel2}.`
          : locale === 'ca'
          ? `Mitjana del ${mediaAciertos}% · Nivell 3: ${porcentajeNivel3}%, Nivell 2: ${porcentajeNivel2}%.`
          : locale === 'gl'
          ? `Media do ${mediaAciertos}% · Nivel 3: ${porcentajeNivel3}%, Nivel 2: ${porcentajeNivel2}%.`
          : `Media del ${mediaAciertos}% · Nivel 3: ${porcentajeNivel3}%, Nivel 2: ${porcentajeNivel2}%.`;
    } else if (st.progress.diagnosticResult) {
      motivoAgrupamiento =
        locale === 'eu'
          ? `Hasierako Iparrorratza (%${st.progress.diagnosticResult.porcentaje}): hasiera autonomoa gomendatua.`
          : locale === 'ca'
          ? `Brúixola Inicial (${st.progress.diagnosticResult.porcentaje}%): inici autònom recomanat.`
          : locale === 'gl'
          ? `Compás Inicial (${st.progress.diagnosticResult.porcentaje}%): inicio autónomo recomendado.`
          : `Brújula Inicial (${st.progress.diagnosticResult.porcentaje}%): inicio autónomo recomendado.`;
    }

    return {
      alumnoKey: st.key,
      alumnoNombre: st.nombre,
      cursoGrupoClase: st.cursoGrupoClase,
      cursoAsignado: st.cursoAsignado,
      esAdaptacionCurricular: st.esAdaptacionCurricular,
      misionesCompletadas: completedCount,
      porcentajeCartaNautica: Math.round((completedCount / 80) * 100),
      mediaAciertos,
      mediaNotaCriterial,
      erroresPrincipales: erroresSorted.slice(0, 2),
      porcentajeNivel1,
      porcentajeNivel2,
      porcentajeNivel3,
      alertaBloqueoNivel1,
      misionesBloqueadasNivel1,
      diagnosticResult: st.progress.diagnosticResult,
      fastMasteryCount: (st.progress.fastMasteryMissions || []).length,
      calificacionesPorMision,
      grupoSugerido: esPreferente ? 'Preferente' : 'Autónomo',
      motivoAgrupamiento,
      activeBoosterLabel: st.progress.gimnasio?.activeBooster?.prereqLabel || null,
    };
  });

  const erroresFrecuentes = (Object.entries(errorTotals) as [ErrorConceptualTipo, number][])
    .map(([tipo, cantidad]) => ({ tipo, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);

  const courseLogs = (store.allLogs || []).filter((l) => l.curso === curso);
  const alertasBloqueoNivel1 = alumnosResumen
    .filter((a) => a.alertaBloqueoNivel1)
    .map((a) => ({
      alumnoNombre: a.alumnoNombre,
      misiones: a.misionesBloqueadasNivel1,
      porcentajeNivel1: a.porcentajeNivel1,
    }));

  return {
    curso,
    totalMisionesCurso: 80,
    misionesCompletadasPorModulo: missionMatrix,
    erroresFrecuentes,
    alumnosResumen,
    gruposAutonomos: alumnosResumen.filter((a) => a.grupoSugerido === 'Autónomo'),
    grupoPreferente: alumnosResumen.filter((a) => a.grupoSugerido === 'Preferente'),
    alertasBloqueoNivel1,
    totalPartidasRegistradas: courseLogs.length,
  };
}
