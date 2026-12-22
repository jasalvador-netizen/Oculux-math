import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Dumbbell,
  Flame,
  GraduationCap,
  Lock,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useConsoleFullscreen } from '../context/ConsoleHeaderContext';
import {
  getGimnasioBaseStepCount,
  getGimnasioSteps,
  getImmediatePrerequisite,
  normalizeCursoPrimaria,
  resolveCicloForCurso,
  resolvePrerequisiteKeyForStep,
  SUBTRACTION_TIER_RANGES,
  type GimnasioPrerequisiteKey,
  type LocalizedGimnasioStep,
  type SubtractionDigitTier,
} from '../data/math';
import {
  generateGimnasioSession,
  generatePrerequisiteBoosterSession,
  type GimnasioChallenge,
} from '../engine/generators/gimnasioGenerators';
import {
  activateGimnasioBooster,
  completeGimnasioBooster,
  getGimnasioProgress,
  recordGimnasioActivityError,
  recordGimnasioSession,
  saveGimnasioStepAndamiaje,
  setGimnasioCurrentStep,
  type GimnasioActiveBooster,
  type GimnasioAndamiajePhase,
  type GimnasioCourseState,
} from '../utils/mathProgressStore';
import {
  buildAlgorithmModel,
  getTabla100Config,
  syncNumberToAlgorithmCells,
  validateAlgorithmAndManipulative,
  type ManipulativeSyncSnapshot,
} from '../utils/gimnasioAlgorithms';
import {
  CUSTOM_ACTIVITY_BADGE_LABEL,
  applyMathOverlaysToGimnasioSteps,
  getGradeNumberFromCurso,
  mergeCustomActivitiesIntoGimnasioSteps,
  useActivityPatches,
  useApprovedCurriculumProposals,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import { useMissionAccess } from '../utils/missionAccessHelper';
import { isTeacherOrAdminRole } from '../utils/gameStateGuard';
import { isSuperAdminEmail } from '../config/superAdmins';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { useTranslation } from '../i18n';
import type { Usuario } from '../types/assessment';
import { useStageTheme } from './math/ChallengeArenaShell';
import { ExerciseLayout } from './math/ExerciseLayout';
import {
  ActionButton,
  InGameHelpBubble,
  MissionCard,
  MissionTopicIcon,
  ModuleHeader,
} from './math/MissionCardChrome';
import { GimnasioManipulativeWidget } from './math/GimnasioManipulatives';
import {
  GimnasioAlgorithmBoard,
  getInitialActiveCellId,
  getOrderedCellIds,
  isSingleDigitCell,
} from './math/GimnasioAlgorithmBoard';
import { GimnasioKeypad } from './math/GimnasioKeypad';

interface GimnasioViewProps {
  cursoActual: string;
  currentUser: Usuario;
  onExitToHub: () => void;
}

interface AnswerOutcome {
  challengeId: string;
  escalon: number;
  isSpiralReview: boolean;
  isCorrect: boolean;
  usedVisual: boolean;
  phase: GimnasioAndamiajePhase;
  manipulativo: GimnasioChallenge['manipulativo'];
}

export const GimnasioView: React.FC<GimnasioViewProps> = ({
  cursoActual,
  currentUser,
  onExitToHub,
}) => {
  const { locale, pick } = useTranslation();
  const cursoNorm = normalizeCursoPrimaria(cursoActual || currentUser?.curso);
  const isDocente =
    isTeacherOrAdminRole(currentUser?.rol) ||
    isSuperAdminEmail(currentUser?.email) ||
    Boolean(currentUser?.rol && currentUser.rol !== 'alumno' && currentUser.rol !== 'translator');
  const { activeCycle, isDarkStage } = useStageTheme(cursoNorm);
  const { approvedProposals: gimnasioProposals } =
    useApprovedCurriculumProposals('gimnasio');
  const { activityPatches } = useActivityPatches();
  const { customActivities: customGimnasio } = useCustomActivities(
    'gimnasio',
    getGradeNumberFromCurso(cursoNorm),
    true
  );
  const { getAvailability: getMissionAvailability } = useMissionAccess({
    classId: currentUser?.aulaId,
    grade: getGradeNumberFromCurso(cursoNorm),
  });
  const stepsMeta = useMemo(
    () =>
      mergeCustomActivitiesIntoGimnasioSteps(
        applyMathOverlaysToGimnasioSteps(
          getGimnasioSteps(cursoNorm, locale),
          cursoNorm,
          gimnasioProposals,
          activityPatches,
          locale
        ),
        cursoNorm,
        customGimnasio,
        { currentLang: locale }
      ),
    [cursoNorm, locale, gimnasioProposals, activityPatches, customGimnasio]
  );

  const [gState, setGState] = useState<GimnasioCourseState>(() =>
    getGimnasioProgress({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      curso: cursoNorm,
    })
  );

  const [phase, setPhase] = useState<'menu' | 'session' | 'summary'>(() =>
    isDocente ? 'menu' : 'session'
  );
  const [challenges, setChallenges] = useState<GimnasioChallenge[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answered, setAnswered] = useState<boolean>(false);
  const [outcomes, setOutcomes] = useState<AnswerOutcome[]>([]);

  // Estado sincronizado del algoritmo + manipulativo (CERO multiple choice)
  const [cells, setCells] = useState<Record<string, string>>({});
  const [activeCellId, setActiveCellId] = useState<string | null>(null);
  const [errorCells, setErrorCells] = useState<Record<string, boolean>>({});
  const [correctCells, setCorrectCells] = useState<Record<string, boolean>>({});
  const [fractionInlineHint, setFractionInlineHint] = useState<string | null>(null);
  const [unlockedBorrowCols, setUnlockedBorrowCols] = useState<Record<string, boolean>>({});
  const [errorSubAreas, setErrorSubAreas] = useState<Record<string, boolean>>({});
  const [errorBlocks, setErrorBlocks] = useState<
    Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean>
  >({
    C: false,
    D: false,
    U: false,
    trays: false,
    tabla_100: false,
    tabla_decimal: false,
  });
  const [activeManipTab, setActiveManipTab] = useState<string>('base_10');
  const [decimalShifted, setDecimalShifted] = useState<boolean>(false);
  const [validationBanner, setValidationBanner] = useState<{
    tone: 'error' | 'info' | 'success';
    message: string;
  } | null>(null);
  const [hadErrorThisChallenge, setHadErrorThisChallenge] = useState<boolean>(false);
  const manipSnapshotRef = useRef<ManipulativeSyncSnapshot | null>(null);

  // Retirada progresiva del apoyo visual en 3 fases: concreto -> pictorico -> abstracto
  const [activeCustomMission, setActiveCustomMission] = useState<LocalizedGimnasioStep | null>(null);
  const [subZeroChain, setSubZeroChain] = useState<boolean>(true);
  const [andamiaje, setAndamiaje] = useState<GimnasioAndamiajePhase>('concreto');
  const [concretoStreak, setConcretoStreak] = useState<number>(0);
  const [pictoricoStreak, setPictoricoStreak] = useState<number>(0);
  const [pendingNextAndamiaje, setPendingNextAndamiaje] = useState<GimnasioAndamiajePhase | null>(null);
  const [manualVisualOpen, setManualVisualOpen] = useState<boolean>(false);
  const [mobileVisualOpen, setMobileVisualOpen] = useState<boolean>(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [usedVisualHelpThisChallenge, setUsedVisualHelpThisChallenge] = useState<boolean>(false);
  const [consecutiveErrors, setConsecutiveErrors] = useState<number>(0);
  const [autoScaffoldNotice, setAutoScaffoldNotice] = useState<
    'concreto' | 'pictorico' | 'abstracto' | null
  >(null);

  const [summaryMeta, setSummaryMeta] = useState<{
    aciertos: number;
    total: number;
    abstractHits: number;
    promotedFrom: number | null;
    promotedTo: number | null;
    courseCompletedAll8: boolean;
  } | null>(null);

  const [boosterPrompt, setBoosterPrompt] = useState<{
    prereqKey: GimnasioPrerequisiteKey;
    prereqLabel: string;
    returnToActivityId: string;
    returnToStep: number;
  } | null>(null);
  const [activeBooster, setActiveBooster] = useState<GimnasioActiveBooster | null>(null);
  const [boosterReturnBanner, setBoosterReturnBanner] = useState<string | null>(null);
  const savedMainSessionRef = useRef<{
    challenges: GimnasioChallenge[];
    currentIdx: number;
    outcomes: AnswerOutcome[];
    step: number;
    customMission: LocalizedGimnasioStep | null;
    andamiaje: GimnasioAndamiajePhase;
    concretoStreak: number;
    pictoricoStreak: number;
    conceptKey: string;
  } | null>(null);

  const sessionStartRef = useRef<number>(Date.now());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useConsoleFullscreen(phase === 'session');

  const currentChallenge = challenges[currentIdx] || null;
  const activeVisual = andamiaje !== 'abstracto' || manualVisualOpen;
  const isVisualVisibleOnScreen = isDesktopViewport ? activeVisual : mobileVisualOpen;
  const activeStepForWorkModel =
    activeCustomMission || stepsMeta.find((s) => s.escalon === gState.currentStep) || null;
  const activeWorkModel = activeStepForWorkModel?.workModel ?? null;

  const algorithmModel = useMemo(
    () => (currentChallenge ? buildAlgorithmModel(currentChallenge) : null),
    [currentChallenge]
  );

  const tabla100Config = useMemo(
    () => (currentChallenge ? getTabla100Config(currentChallenge) : null),
    [currentChallenge]
  );

  const resetChallengeWorkspace = useCallback((ch: GimnasioChallenge | null) => {
    const m = ch ? buildAlgorithmModel(ch) : null;
    const t100 = ch ? getTabla100Config(ch) : null;
    setCells({});
    setActiveCellId(m ? getInitialActiveCellId(m) : null);
    setErrorCells({});
    setCorrectCells({});
    setFractionInlineHint(null);
    setUnlockedBorrowCols({});
    setErrorSubAreas({});
    setErrorBlocks({
      C: false,
      D: false,
      U: false,
      trays: false,
      tabla_100: false,
      tabla_decimal: false,
    });
    setActiveManipTab(t100?.primaryTab ?? ch?.manipulativeSpec.kind ?? 'base_10');
    setDecimalShifted(false);
    setValidationBanner(null);
    setHadErrorThisChallenge(false);
    setMobileVisualOpen(false);
    manipSnapshotRef.current = null;
  }, []);

  const startNewSession = useCallback(
    (overrideStep?: number, overrideMission?: LocalizedGimnasioStep | null) => {
      const latest = getGimnasioProgress({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser?.nombre,
        curso: cursoNorm,
      });
      const maxStep = Math.max(8, stepsMeta.length);
      const targetStep = Math.max(1, Math.min(maxStep, overrideStep ?? latest.currentStep));
      const targetStepMeta =
        overrideMission !== undefined
          ? overrideMission
          : stepsMeta.find((s) => s.escalon === targetStep) || null;
      const stepStats = latest.steps[targetStep];
      const isFreshStep = !stepStats || (stepStats.attempts === 0 && stepStats.sessionsCount === 0);
      const initPhase: GimnasioAndamiajePhase = overrideMission
        ? 'concreto'
        : isFreshStep
        ? 'concreto'
        : stepStats.andamiaje || 'concreto';

      setActiveCustomMission(overrideMission ?? null);
      const generated = generateGimnasioSession(cursoNorm, targetStep, locale, targetStepMeta);
      setGState(latest);
      setChallenges(generated);
      setCurrentIdx(0);
      setAnswered(false);
      setOutcomes([]);
      setAndamiaje(initPhase);
      setConcretoStreak(isFreshStep ? 0 : stepStats.concretoStreak || 0);
      setPictoricoStreak(isFreshStep ? 0 : stepStats.pictoricoStreak || 0);
      setPendingNextAndamiaje(null);
      setManualVisualOpen(false);
      setMobileVisualOpen(false);
      setUsedVisualHelpThisChallenge(false);
      setConsecutiveErrors(isFreshStep ? 0 : stepStats.consecutiveErrors || 0);
      setAutoScaffoldNotice(null);
      setBoosterPrompt(null);
      setActiveBooster(null);
      setBoosterReturnBanner(null);
      savedMainSessionRef.current = null;
      setSummaryMeta(null);
      resetChallengeWorkspace(generated[0] || null);
      sessionStartRef.current = Date.now();
      setPhase('session');
    },
    [currentUser?.id, currentUser?.nombre, cursoNorm, locale, resetChallengeWorkspace, stepsMeta]
  );

  const handleStartSubtractionTier = useCallback(
    (tier: SubtractionDigitTier) => {
      gameAudio.playPop();
      const meta = SUBTRACTION_TIER_RANGES[tier];
      const mission: LocalizedGimnasioStep = {
        id: `gim_sub_${tier}_${subZeroChain ? 'z' : 'mix'}`,
        curso: cursoNorm,
        escalon: 9,
        ciclo: resolveCicloForCurso(cursoNorm),
        manipulativo: 'base_10',
        topicIcon: 'blocks',
        competenciaLomloe: `CE.MAT.2 · Restas hasta ${tier}`,
        titulo: `Restas en columna · ${meta.label}`,
        subtitulo: subZeroChain
          ? 'Restas con llevadas y préstamos en cadena con ceros intermedios.'
          : 'Restas con llevadas en columna.',
        pistaCpa:
          'Alinea a la derecha hasta U. Si la cifra superior es menor o 0, pide prestado a la columna de la izquierda (0 → 10 → 9).',
        isCustomMission: true,
        customParams: {
          operation: 'resta',
          dividendRange: [meta.min, meta.max],
          divisorRange: [meta.subMin, meta.subMax],
          dividendDecimals: 0,
          divisorDecimals: 0,
          roundTo: 0,
          subtractionTier: tier,
          withCarries: true,
          includeIntermediateZeros: subZeroChain,
        },
      };
      startNewSession(gState.currentStep, mission);
    },
    [cursoNorm, gState.currentStep, startNewSession, subZeroChain]
  );

  const handleStartBooster = useCallback(() => {
    if (!boosterPrompt) return;
    gameAudio.playPop();
    const activeStepMeta =
      activeCustomMission || stepsMeta.find((s) => s.escalon === gState.currentStep) || null;
    const conceptKey = activeStepMeta?.id || boosterPrompt.returnToActivityId;

    // Guardar el reto principal exacto para volver automáticamente al acabar los 3 retos
    savedMainSessionRef.current = {
      challenges,
      currentIdx,
      outcomes,
      step: gState.currentStep,
      customMission: activeCustomMission,
      andamiaje,
      concretoStreak,
      pictoricoStreak,
      conceptKey,
    };

    const booster: GimnasioActiveBooster = {
      prereqKey: boosterPrompt.prereqKey,
      prereqLabel: boosterPrompt.prereqLabel,
      returnToActivityId: boosterPrompt.returnToActivityId,
      returnToStep: boosterPrompt.returnToStep,
      activatedAtIso: new Date().toISOString(),
    };

    const updated = activateGimnasioBooster({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      curso: cursoNorm,
      booster,
    });
    setGState(updated);
    setActiveBooster(booster);
    setBoosterPrompt(null);
    setBoosterReturnBanner(null);

    const warmupChallenges = generatePrerequisiteBoosterSession(boosterPrompt.prereqKey, locale, 3);
    setChallenges(warmupChallenges);
    setCurrentIdx(0);
    setAnswered(false);
    setOutcomes([]);
    setAndamiaje('concreto');
    setManualVisualOpen(false);
    setMobileVisualOpen(false);
    setUsedVisualHelpThisChallenge(false);
    setConsecutiveErrors(0);
    setAutoScaffoldNotice(null);
    resetChallengeWorkspace(warmupChallenges[0] || null);
    setPhase('session');
  }, [
    activeCustomMission,
    andamiaje,
    boosterPrompt,
    challenges,
    concretoStreak,
    currentIdx,
    currentUser?.id,
    currentUser?.nombre,
    cursoNorm,
    gState.currentStep,
    locale,
    outcomes,
    pictoricoStreak,
    resetChallengeWorkspace,
    stepsMeta,
  ]);

  const handleDismissBoosterPrompt = useCallback(() => {
    gameAudio.playPop();
    setBoosterPrompt(null);
    setBoosterReturnBanner(null);
  }, []);

  useEffect(() => {
    if (!isDocente) return;
    const latest = getGimnasioProgress({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      curso: cursoNorm,
    });
    setGState(latest);
    setPhase('menu');
  }, [isDocente, currentUser?.id, currentUser?.nombre, cursoNorm]);

  useEffect(() => {
    if (isDocente) return;
    startNewSession();
  }, [isDocente, startNewSession]);

  const orderedCellIds = useMemo(
    () => (algorithmModel ? getOrderedCellIds(algorithmModel, isVisualVisibleOnScreen) : []),
    [algorithmModel, isVisualVisibleOnScreen]
  );

  const subAreaValues = useMemo(() => {
    const out: Record<string, string> = {};
    Object.entries(cells).forEach(([k, v]) => {
      if (k.startsWith('subarea_')) {
        out[k.replace('subarea_', '')] = v;
      }
    });
    return out;
  }, [cells]);

  const handleSelectCell = useCallback((cellId: string) => {
    setActiveCellId(cellId);
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      if (answered || !algorithmModel) return;
      const targetId = activeCellId || getInitialActiveCellId(algorithmModel);

      if (digit === ',') {
        const canUseComma =
          algorithmModel.kind === 'direct_numeric' && algorithmModel.allowComma && targetId === 'direct';
        if (!canUseComma) return;
      }

      // Limpiar error solo en la casilla que se está corrigiendo
      if (targetId.startsWith('subarea_')) {
        const key = targetId.replace('subarea_', '');
        setErrorSubAreas((prev) => ({ ...prev, [key]: false }));
      } else {
        setErrorCells((prev) => ({ ...prev, [targetId]: false }));
        setCorrectCells((prev) => {
          if (!prev[targetId]) return prev;
          const next = { ...prev };
          delete next[targetId];
          return next;
        });
      }

      if (algorithmModel.kind === 'fraction_input' && targetId.startsWith('frac_')) {
        let expectedLen = 1;
        if (algorithmModel.needsCommonDenominatorSteps && algorithmModel.formulaOperands) {
          const ops = algorithmModel.formulaOperands;
          const common = algorithmModel.lcmDen ?? Math.max(ops.d1, ops.d2);
          const d1Input = Number(cells['frac_eq1_d'] || 0);
          const d2Input = Number(cells['frac_eq2_d'] || 0);
          const validCustomDen =
            d1Input > 0 && d1Input % ops.d1 === 0 && d1Input % ops.d2 === 0
              ? d1Input
              : d2Input > 0 && d2Input % ops.d1 === 0 && d2Input % ops.d2 === 0
              ? d2Input
              : common;
          const eq1Exp = ops.n1 * (validCustomDen / ops.d1);
          const eq2Exp = ops.n2 * (validCustomDen / ops.d2);
          const resExp = ops.op === '-' ? eq1Exp - eq2Exp : eq1Exp + eq2Exp;

          if (targetId === 'frac_eq1_n') {
            expectedLen = Math.max(1, String(eq1Exp).length);
          } else if (targetId === 'frac_eq2_n') {
            expectedLen = Math.max(1, String(eq2Exp).length);
          } else if (targetId === 'frac_eq1_d' || targetId === 'frac_eq2_d') {
            expectedLen = Math.max(1, String(validCustomDen).length);
          } else if (targetId === 'frac_raw_n') {
            expectedLen = Math.max(1, String(resExp).length);
          } else if (targetId === 'frac_raw_d') {
            expectedLen = Math.max(1, String(validCustomDen).length);
          } else if (targetId === 'frac_n') {
            const targetN = algorithmModel.needsTwoStepSimplification
              ? algorithmModel.expectedNum
              : resExp;
            expectedLen = Math.max(1, String(targetN).length);
          } else if (targetId === 'frac_d') {
            const targetD = algorithmModel.needsTwoStepSimplification
              ? algorithmModel.expectedDen
              : validCustomDen;
            expectedLen = Math.max(1, String(targetD).length);
          }
        } else {
          if (targetId === 'frac_raw_n' && algorithmModel.rawNum !== undefined) {
            expectedLen = Math.max(1, String(algorithmModel.rawNum).length);
          } else if (targetId === 'frac_raw_d' && algorithmModel.rawDen !== undefined) {
            expectedLen = Math.max(1, String(algorithmModel.rawDen).length);
          } else if (targetId === 'frac_n') {
            expectedLen = Math.max(1, String(algorithmModel.expectedNum).length);
          } else if (targetId === 'frac_d') {
            expectedLen = Math.max(1, String(algorithmModel.expectedDen).length);
          }
        }

        const cur = cells[targetId] || '';
        const nextVal = cur.length >= expectedLen ? digit : cur + digit;
        setCells((prev) => ({ ...prev, [targetId]: nextVal }));
        if (nextVal.length >= expectedLen) {
          const pos = orderedCellIds.indexOf(targetId);
          if (pos >= 0 && pos + 1 < orderedCellIds.length) {
            setActiveCellId(orderedCellIds[pos + 1]);
          }
        }
        return;
      }

      if (
        algorithmModel.kind === 'hierarchy' &&
        targetId.startsWith('jer_') &&
        algorithmModel.lines &&
        algorithmModel.lines.length > 0
      ) {
        let expectedVal: number | undefined;
        for (const line of algorithmModel.lines) {
          const found = line.tokens.find((t) => t.inputId === targetId);
          if (found && typeof found.expected === 'number') {
            expectedVal = found.expected;
            break;
          }
        }
        const expectedLen =
          expectedVal !== undefined ? Math.max(1, String(Math.abs(expectedVal)).length) : 3;
        const cur = cells[targetId] || '';
        const nextVal = cur.length >= expectedLen ? digit : cur + digit;
        setCells((prev) => ({ ...prev, [targetId]: nextVal }));
        if (nextVal.length >= expectedLen) {
          const pos = orderedCellIds.indexOf(targetId);
          if (pos >= 0 && pos + 1 < orderedCellIds.length) {
            setActiveCellId(orderedCellIds[pos + 1]);
          }
        }
        return;
      }

      if (targetId.startsWith('carry_')) {
        if (algorithmModel.kind === 'vertical_add_sub' && algorithmModel.op === '+') {
          setCells((prev) => ({ ...prev, [targetId]: digit }));
          return;
        }
        const cur = cells[targetId] || '';
        let nextVal = digit;
        if (cur === '1') {
          nextVal = `1${digit}`;
        } else if (cur.length === 1 && cur !== '0' && Number(`${cur}${digit}`) <= 19) {
          nextVal = `${cur}${digit}`;
        }
        setCells((prev) => ({ ...prev, [targetId]: nextVal }));
        return;
      }

      if (isSingleDigitCell(targetId)) {
        setCells((prev) => ({ ...prev, [targetId]: digit }));
        const pos = orderedCellIds.indexOf(targetId);
        if (pos >= 0 && pos + 1 < orderedCellIds.length) {
          setActiveCellId(orderedCellIds[pos + 1]);
        }
      } else {
        setCells((prev) => {
          const cur = prev[targetId] || '';
          if (digit === ',' && cur.includes(',')) return prev;
          if (cur.length >= 7) return prev;
          return { ...prev, [targetId]: cur + digit };
        });
      }
    },
    [activeCellId, algorithmModel, answered, cells, orderedCellIds]
  );

  const handleBackspace = useCallback(() => {
    if (answered || !algorithmModel) return;
    const targetId = activeCellId || getInitialActiveCellId(algorithmModel);

    if (targetId.startsWith('subarea_')) {
      const key = targetId.replace('subarea_', '');
      setErrorSubAreas((prev) => ({ ...prev, [key]: false }));
    } else {
      setErrorCells((prev) => ({ ...prev, [targetId]: false }));
      setCorrectCells((prev) => {
        if (!prev[targetId]) return prev;
        const next = { ...prev };
        delete next[targetId];
        return next;
      });
    }

    if (algorithmModel.kind === 'fraction_input' && targetId.startsWith('frac_')) {
      const curVal = cells[targetId] || '';
      if (curVal !== '') {
        setCells((prev) => ({ ...prev, [targetId]: curVal.slice(0, -1) }));
      } else {
        const pos = orderedCellIds.indexOf(targetId);
        if (pos > 0) {
          const prevId = orderedCellIds[pos - 1];
          setActiveCellId(prevId);
          setCells((prev) => ({ ...prev, [prevId]: (prev[prevId] || '').slice(0, -1) }));
        }
      }
      return;
    }

    if (isSingleDigitCell(targetId)) {
      const curVal = cells[targetId] || '';
      if (curVal !== '') {
        setCells((prev) => ({ ...prev, [targetId]: '' }));
      } else {
        const pos = orderedCellIds.indexOf(targetId);
        if (pos > 0) {
          const prevId = orderedCellIds[pos - 1];
          setActiveCellId(prevId);
          setCells((prev) => ({ ...prev, [prevId]: '' }));
        }
      }
    } else {
      setCells((prev) => ({
        ...prev,
        [targetId]: (prev[targetId] || '').slice(0, -1),
      }));
    }
  }, [activeCellId, algorithmModel, answered, cells, orderedCellIds]);

  const handleNavigateCell = useCallback(
    (dir: 'prev' | 'next') => {
      if (answered || orderedCellIds.length === 0) return;
      const curIdx = activeCellId ? orderedCellIds.indexOf(activeCellId) : 0;
      const safeIdx = curIdx < 0 ? 0 : curIdx;
      const nextIdx =
        dir === 'next'
          ? (safeIdx + 1) % orderedCellIds.length
          : (safeIdx - 1 + orderedCellIds.length) % orderedCellIds.length;
      setActiveCellId(orderedCellIds[nextIdx]);
    },
    [activeCellId, answered, orderedCellIds]
  );

  const handleSnapshotChange = useCallback((snapshot: ManipulativeSyncSnapshot) => {
    manipSnapshotRef.current = snapshot;
    setErrorBlocks({
      C: false,
      D: false,
      U: false,
      trays: false,
      tabla_100: false,
      tabla_decimal: false,
    });
  }, []);

  const handleTabChange = useCallback((nextTab: string) => {
    setActiveManipTab(nextTab);
    setErrorBlocks({
      C: false,
      D: false,
      U: false,
      trays: false,
      tabla_100: false,
      tabla_decimal: false,
    });
    manipSnapshotRef.current = null;
    setValidationBanner((prev) => (prev?.tone === 'success' ? prev : null));
  }, []);

  const handleToggleDecimalShift = useCallback(() => {
    if (answered) return;
    gameAudio.playPop();
    setDecimalShifted((prev) => !prev);
    setCells({});
    setErrorCells({});
    setCorrectCells({});
    setFractionInlineHint(null);
    setUnlockedBorrowCols({});
    setErrorBlocks((prev) => ({ ...prev, tabla_decimal: false }));
    setValidationBanner((prev) => (prev?.tone === 'success' ? prev : null));
    if (algorithmModel) {
      setActiveCellId(getInitialActiveCellId(algorithmModel));
    }
  }, [algorithmModel, answered]);

  const handleTabla100Sync = useCallback(
    (syncedVal: number) => {
      if (answered || !algorithmModel) return;
      setCells((prev) => syncNumberToAlgorithmCells(algorithmModel, syncedVal, prev));
      setErrorCells((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((k) => {
          if (k.startsWith('res_') || k === 'direct') delete next[k];
        });
        return next;
      });
      setErrorBlocks((prev) => (prev.tabla_100 ? { ...prev, tabla_100: false } : prev));
    },
    [algorithmModel, answered]
  );

  const handleBase10CarrySync = useCallback(
    (targetCol: 'D' | 'C', carryValue: number) => {
      if (answered || !algorithmModel || algorithmModel.kind !== 'vertical_add_sub') return;
      const colIdx = algorithmModel.colLabels.indexOf(targetCol);
      if (colIdx < 0) return;
      gameAudio.playPop();
      setCells((prev) => ({
        ...prev,
        [`carry_${colIdx}`]: carryValue > 0 ? String(carryValue) : '',
      }));
      setErrorCells((prev) => {
        const next = { ...prev };
        delete next[`carry_${colIdx}`];
        return next;
      });
      setErrorBlocks((prev) => ({ ...prev, C: false, D: false, U: false, trays: false }));
      setValidationBanner((prev) => (prev?.tone === 'success' ? prev : null));
    },
    [algorithmModel, answered]
  );

  const handleBase10ResetCarries = useCallback(() => {
    if (answered || !algorithmModel || algorithmModel.kind !== 'vertical_add_sub') return;
    setCells((prev) => {
      const next = { ...prev };
      algorithmModel.colLabels.forEach((_, idx) => {
        delete next[`carry_${idx}`];
      });
      return next;
    });
    setUnlockedBorrowCols({});
    setErrorBlocks((prev) => ({ ...prev, C: false, D: false, U: false, trays: false }));
    setValidationBanner((prev) => (prev?.tone === 'success' ? prev : null));
  }, [algorithmModel, answered]);

  const handleBase10BorrowBreak = useCallback(
    (fromCol: 'C' | 'D', toCol: 'D' | 'U') => {
      if (answered || !algorithmModel || algorithmModel.kind !== 'vertical_add_sub') return;
      const fromIdx = algorithmModel.colLabels.indexOf(fromCol);
      const toIdx = algorithmModel.colLabels.indexOf(toCol);
      gameAudio.playPop();
      setUnlockedBorrowCols((prev) => ({
        ...prev,
        [fromCol]: true,
        [toCol]: true,
      }));
      setErrorCells((prev) => {
        const next = { ...prev };
        if (fromIdx >= 0) delete next[`carry_${fromIdx}`];
        if (toIdx >= 0) delete next[`carry_${toIdx}`];
        return next;
      });
      setErrorBlocks((prev) => ({ ...prev, C: false, D: false, U: false, trays: false }));
      setValidationBanner((prev) => (prev?.tone === 'success' ? prev : null));
      if (toIdx >= 0 && !(cells[`carry_${toIdx}`] || '').trim()) {
        setActiveCellId(`carry_${toIdx}`);
      } else if (fromIdx >= 0) {
        setActiveCellId(`carry_${fromIdx}`);
      }
    },
    [algorithmModel, answered, cells]
  );

  const handleCheckSubmit = useCallback(() => {
    if (answered || !currentChallenge || !algorithmModel) return;

    let effectiveSnapshot = manipSnapshotRef.current;
    if (algorithmModel.kind === 'vertical_mult' && algorithmModel.subAreas.length > 0) {
      effectiveSnapshot = {
        kind: 'modelo_area',
        subAreaInputs: subAreaValues,
      };
    }

    const res = validateAlgorithmAndManipulative(
      currentChallenge,
      algorithmModel,
      { cells },
      isVisualVisibleOnScreen,
      effectiveSnapshot,
      locale
    );

    if (res.isValid) {
      setAnswered(true);
      setErrorCells({});
      setCorrectCells(res.correctCells || {});
      setFractionInlineHint(null);
      setErrorSubAreas({});
      setErrorBlocks({
        C: false,
        D: false,
        U: false,
        trays: false,
        tabla_100: false,
        tabla_decimal: false,
      });
      setValidationBanner({
        tone: 'success',
        message: res.feedbackMessage || currentChallenge.explanation,
      });
      gameAudio.playSuccess();

      const firstTryCorrect = !hadErrorThisChallenge;
      const countedAsAbstract =
        andamiaje === 'abstracto' && !usedVisualHelpThisChallenge && !manualVisualOpen;
      const usedVisual = !countedAsAbstract;
      const nextErrors = firstTryCorrect ? 0 : consecutiveErrors;

      let nextPhaseToPersist: GimnasioAndamiajePhase = pendingNextAndamiaje ?? andamiaje;
      let nextConcreto = concretoStreak;
      let nextPictorico = pictoricoStreak;
      let nextPending: GimnasioAndamiajePhase | null = pendingNextAndamiaje;
      let nextNotice: 'concreto' | 'pictorico' | 'abstracto' | null =
        pendingNextAndamiaje === 'concreto' ? 'concreto' : null;

      if (!nextPending) {
        if (andamiaje === 'concreto') {
          if (firstTryCorrect) {
            nextConcreto += 1;
            if (nextConcreto >= 2) {
              nextPending = 'pictorico';
              nextPhaseToPersist = 'pictorico';
              nextConcreto = 0;
              nextPictorico = 0;
              nextNotice = 'pictorico';
            }
          } else {
            nextConcreto = 0;
          }
        } else if (andamiaje === 'pictorico') {
          if (firstTryCorrect) {
            nextPictorico += 1;
            if (nextPictorico >= 3) {
              nextPending = 'abstracto';
              nextPhaseToPersist = 'abstracto';
              nextPictorico = 0;
              nextConcreto = 0;
              nextNotice = 'abstracto';
            }
          } else {
            nextPictorico = 0;
          }
        }
      }

      const persistedErrors =
        nextPending === 'concreto' && nextPhaseToPersist === 'concreto' ? 0 : nextErrors;

      setConsecutiveErrors(nextErrors);
      setConcretoStreak(nextConcreto);
      setPictoricoStreak(nextPictorico);
      setPendingNextAndamiaje(nextPending);
      setAutoScaffoldNotice(nextNotice);

      saveGimnasioStepAndamiaje({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser?.nombre,
        curso: cursoNorm,
        step: gState.currentStep,
        andamiaje: nextPhaseToPersist,
        concretoStreak: nextConcreto,
        pictoricoStreak: nextPictorico,
        consecutiveErrors: persistedErrors,
      });

      if (!activeBooster && firstTryCorrect) {
        const curStepMeta =
          activeCustomMission || stepsMeta.find((s) => s.escalon === gState.currentStep) || null;
        const conceptKey = curStepMeta?.id || currentChallenge.id;
        recordGimnasioActivityError({
          alumnoId: currentUser?.id,
          alumnoNombre: currentUser?.nombre,
          curso: cursoNorm,
          activityId: conceptKey,
          mode: 'reset',
        });
      }

      setOutcomes((prev) => [
        ...prev,
        {
          challengeId: currentChallenge.id,
          escalon: currentChallenge.escalon,
          isSpiralReview: currentChallenge.isSpiralReview,
          isCorrect: firstTryCorrect,
          usedVisual,
          phase: andamiaje,
          manipulativo: currentChallenge.manipulativo,
        },
      ]);
      return;
    }

    // Error parcial o manipulativo pendiente: resaltamos SOLO la columna/casilla errónea sin borrar trabajo
    setErrorCells(res.errorCells);
    setCorrectCells(res.correctCells || {});
    setFractionInlineHint(res.inlineBlock2Hint ?? null);
    setErrorSubAreas(res.errorSubAreas);
    setErrorBlocks(res.errorBlocks);

    // Enfocar la primera casilla errónea para facilitar corrección inmediata
    const firstErrCell = Object.keys(res.errorCells).find((k) => res.errorCells[k]);
    const firstErrSub = Object.keys(res.errorSubAreas).find((k) => res.errorSubAreas[k]);
    if (firstErrSub && isVisualVisibleOnScreen) {
      setActiveCellId(`subarea_${firstErrSub}`);
    } else if (firstErrCell) {
      setActiveCellId(firstErrCell);
    } else if (res.nextFocusCellId) {
      setActiveCellId(res.nextFocusCellId);
    } else if (
      algorithmModel.kind === 'fraction_input' &&
      algorithmModel.needsTwoStepSimplification &&
      res.feedbackTone === 'info'
    ) {
      setActiveCellId((cells['frac_n'] || '').trim() === '' ? 'frac_n' : 'frac_d');
    }

    if (res.manipulativePendingOnly) {
      gameAudio.playPop();
      setValidationBanner({
        tone: 'info',
        message:
          res.feedbackMessage ||
          pick({
            es: 'Completa también los bloques visuales para comprobar la operación.',
            eu: 'Osatu bloke bisualak ere eragiketa egiaztatzeko.',
            ca: 'Completa també els blocs visuals per comprovar l’operació.',
            gl: 'Completa tamén os bloques visuais para comprobar a operación.',
          }),
      });
      return;
    }

    if (res.feedbackTone === 'info') {
      const stepIsEmptyOnly =
        Boolean(res.isStepPromptOnly) ||
        ((cells['frac_n'] || '').trim() === '' && (cells['frac_d'] || '').trim() === '');
      if (stepIsEmptyOnly) {
        gameAudio.playPop();
      } else {
        gameAudio.playError();
      }
      setValidationBanner({
        tone: 'info',
        message: res.feedbackMessage || '',
      });
      if (stepIsEmptyOnly) return;
    } else {
      gameAudio.playError();
      setValidationBanner({
        tone: 'error',
        message:
          res.feedbackMessage ||
          pick({
            es: 'Revisa las casillas marcadas en rojo.',
            eu: 'Berrikusi gorriz markatutako laukiak.',
            ca: 'Revisa les caselles marcades en vermell.',
            gl: 'Revisa as casas marcadas en vermello.',
          }),
      });
    }

    if (!hadErrorThisChallenge) {
      setHadErrorThisChallenge(true);
      const nextErrors = consecutiveErrors + 1;
      setConsecutiveErrors(nextErrors);
      setConcretoStreak(0);
      setPictoricoStreak(0);

      if ((andamiaje === 'abstracto' || andamiaje === 'pictorico') && nextErrors >= 2) {
        setPendingNextAndamiaje('concreto');
        setAutoScaffoldNotice('concreto');
        saveGimnasioStepAndamiaje({
          alumnoId: currentUser?.id,
          alumnoNombre: currentUser?.nombre,
          curso: cursoNorm,
          step: gState.currentStep,
          andamiaje: 'concreto',
          concretoStreak: 0,
          pictoricoStreak: 0,
          consecutiveErrors: 0,
        });
      } else {
        saveGimnasioStepAndamiaje({
          alumnoId: currentUser?.id,
          alumnoNombre: currentUser?.nombre,
          curso: cursoNorm,
          step: gState.currentStep,
          andamiaje,
          concretoStreak: 0,
          pictoricoStreak: 0,
          consecutiveErrors: nextErrors,
        });
      }
      if (!activeBooster) {
        const curStepMeta =
          activeCustomMission || stepsMeta.find((s) => s.escalon === gState.currentStep) || null;
        const conceptKey = curStepMeta?.id || currentChallenge.id;
        const errRes = recordGimnasioActivityError({
          alumnoId: currentUser?.id,
          alumnoNombre: currentUser?.nombre,
          curso: cursoNorm,
          activityId: conceptKey,
          mode: 'inc',
        });
        const prereqKey = resolvePrerequisiteKeyForStep(
          curStepMeta?.id,
          curStepMeta?.customParams
        );
        const immediate = getImmediatePrerequisite(prereqKey, locale, currentChallenge.prompt);
        if (immediate && Math.max(nextErrors, errRes.count) >= immediate.threshold) {
          setBoosterPrompt({
            prereqKey: immediate.key,
            prereqLabel: immediate.label,
            returnToActivityId: currentChallenge.id,
            returnToStep: gState.currentStep,
          });
        }
      }
    }
  }, [
    activeBooster,
    activeCustomMission,
    isVisualVisibleOnScreen,
    algorithmModel,
    andamiaje,
    answered,
    cells,
    concretoStreak,
    consecutiveErrors,
    currentChallenge,
    currentUser?.id,
    currentUser?.nombre,
    cursoNorm,
    gState.currentStep,
    hadErrorThisChallenge,
    locale,
    manualVisualOpen,
    pendingNextAndamiaje,
    pick,
    pictoricoStreak,
    stepsMeta,
    subAreaValues,
    usedVisualHelpThisChallenge,
  ]);

  const handleNext = useCallback(() => {
    if (!answered) return;
    gameAudio.playPop();

    const nextPhaseToApply = pendingNextAndamiaje ?? andamiaje;

    if (currentIdx + 1 < challenges.length) {
      const nextCh = challenges[currentIdx + 1] || null;
      setCurrentIdx((i) => i + 1);
      setAnswered(false);
      setManualVisualOpen(false);
      setMobileVisualOpen(false);
      setUsedVisualHelpThisChallenge(false);
      if (pendingNextAndamiaje) {
        setAndamiaje(pendingNextAndamiaje);
        if (pendingNextAndamiaje === 'concreto') {
          setConsecutiveErrors(0);
        }
        setPendingNextAndamiaje(null);
      } else {
        setAutoScaffoldNotice(null);
      }
      resetChallengeWorkspace(nextCh);
      return;
    }

    // Si acaba de completar los 3 retos cortos de refuerzo, volver automáticamente al reto original
    if (activeBooster) {
      const saved = savedMainSessionRef.current;
      const updated = completeGimnasioBooster({
        alumnoId: currentUser?.id,
        alumnoNombre: currentUser?.nombre,
        curso: cursoNorm,
        returnToActivityId: activeBooster.returnToActivityId,
        returnToStep: activeBooster.returnToStep,
        resetConceptKey: saved?.conceptKey || null,
      });
      setGState(updated);
      setActiveBooster(null);
      lanzarConfeti();
      setBoosterReturnBanner(
        pick({
          es: '¡Genial! Ya tienes el truco dominado. Volvemos al reto principal.',
          eu: 'Bikain! Trikimailua menderatu duzu. Erronka nagusira itzultzen gara.',
          ca: 'Genial! Ja domines el truc. Tornem al repte principal.',
          gl: 'Xenial! Xa dominas o truco. Volvemos ao reto principal.',
        })
      );

      if (saved && saved.challenges.length > 0) {
        const returnIdx = Math.max(
          0,
          saved.challenges.findIndex((ch) => ch.id === activeBooster.returnToActivityId)
        );
        const returnChallenge = saved.challenges[returnIdx] || saved.challenges[0];
        setChallenges(saved.challenges);
        setCurrentIdx(returnIdx);
        setOutcomes(saved.outcomes);
        setActiveCustomMission(saved.customMission);
        setAndamiaje('concreto');
        setConcretoStreak(0);
        setPictoricoStreak(0);
        setPendingNextAndamiaje(null);
        setConsecutiveErrors(0);
        setAnswered(false);
        setAutoScaffoldNotice(null);
        resetChallengeWorkspace(returnChallenge);
        savedMainSessionRef.current = null;
        return;
      }

      startNewSession(activeBooster.returnToStep);
      return;
    }

    // Fin de la micro-sesión de 5 retos
    const aciertos = outcomes.filter((o) => o.isCorrect).length;
    const abstractHits = outcomes.filter((o) => o.isCorrect && !o.usedVisual && !o.isSpiralReview).length;
    const durationSec = Math.max(5, Math.round((Date.now() - sessionStartRef.current) / 1000));
    const currentStepMeta = stepsMeta.find((s) => s.escalon === gState.currentStep);

    const nivel1Count = outcomes.filter((o) => o.phase === 'concreto').length;
    const nivel2Count = outcomes.filter(
      (o) => o.phase === 'pictorico' || (o.phase === 'abstracto' && o.usedVisual)
    ).length;
    const nivel3Count = outcomes.filter((o) => o.phase === 'abstracto' && !o.usedVisual).length;
    const totalLevels = Math.max(1, nivel1Count + nivel2Count + nivel3Count);
    const nivel1Pct = Math.round((nivel1Count / totalLevels) * 100);
    const nivel2Pct = Math.round((nivel2Count / totalLevels) * 100);
    const nivel3Pct = Math.max(0, 100 - nivel1Pct - nivel2Pct);
    const hintsUsed = outcomes.filter((o) => o.usedVisual).length;
    const erroresConceptuales = outcomes
      .filter((o) => !o.isCorrect)
      .map((o) =>
        o.manipulativo === 'base_10' ||
        o.manipulativo === 'modelo_area' ||
        o.manipulativo === 'division_cdu'
          ? ('canjes' as const)
          : ('valor_posicional' as const)
      );

    const res = recordGimnasioSession({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      colegioId: currentUser?.colegioId,
      aulaId: currentUser?.aulaId,
      curso: cursoNorm,
      step: gState.currentStep,
      aciertos,
      total: challenges.length || 5,
      abstractHits,
      duracionSegundos: durationSec,
      consecutiveErrors:
        nextPhaseToApply === 'concreto' && pendingNextAndamiaje === 'concreto'
          ? 0
          : consecutiveErrors,
      consecutiveNoHintHits: pictoricoStreak,
      visualModeActive: nextPhaseToApply !== 'abstracto',
      andamiaje: nextPhaseToApply,
      concretoStreak,
      pictoricoStreak,
      isDocente,
      stepTitle: currentStepMeta ? `Misión 0 · ${currentStepMeta.titulo}` : `Misión 0 · Escalón ${gState.currentStep}`,
      adaptiveBreakdown: {
        nivel1Count,
        nivel2Count,
        nivel3Count,
        nivel1Pct,
        nivel2Pct,
        nivel3Pct,
        hintsUsed,
      },
      erroresConceptuales,
    });

    setGState(res.state);
    setSummaryMeta({
      aciertos,
      total: challenges.length || 5,
      abstractHits,
      promotedFrom: res.promotedFrom,
      promotedTo: res.promotedTo,
      courseCompletedAll8: res.courseCompletedAll8,
    });
    setPhase('summary');
    if (res.promotedTo || res.courseCompletedAll8 || aciertos >= 4) {
      lanzarConfeti();
    }
  }, [
    activeBooster,
    andamiaje,
    answered,
    challenges,
    concretoStreak,
    consecutiveErrors,
    currentIdx,
    currentUser?.aulaId,
    currentUser?.colegioId,
    currentUser?.id,
    currentUser?.nombre,
    cursoNorm,
    gState.currentStep,
    isDocente,
    outcomes,
    pendingNextAndamiaje,
    pick,
    pictoricoStreak,
    resetChallengeWorkspace,
    startNewSession,
    stepsMeta,
  ]);

  const handleToggleVisualHelp = () => {
    if (isDesktopViewport) {
      if (manualVisualOpen) {
        setManualVisualOpen(false);
      } else {
        setManualVisualOpen(true);
        setUsedVisualHelpThisChallenge(true);
      }
      return;
    }
    setMobileVisualOpen((prev) => {
      const next = !prev;
      if (next && andamiaje === 'abstracto') {
        setUsedVisualHelpThisChallenge(true);
      }
      return next;
    });
  };

  const handleJumpStep = (stepNum: number) => {
    const targetMeta = stepsMeta.find((s) => s.escalon === stepNum);
    if (targetMeta && !isDocente && getMissionAvailability('gimnasio', targetMeta.id).status !== 'open') {
      return;
    }
    if (!isDocente && !targetMeta?.isCustomMission && stepNum > gState.unlockedStep) return;
    gameAudio.playPop();
    const updated = setGimnasioCurrentStep({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      curso: cursoNorm,
      step: stepNum,
      isDocente: isDocente || Boolean(targetMeta?.isCustomMission),
    });
    setGState(updated);
    startNewSession(stepNum, null);
  };

  const allowComma = Boolean(algorithmModel?.kind === 'direct_numeric' && algorithmModel.allowComma);

  const baseStepsCount = getGimnasioBaseStepCount(cursoNorm);
  const menuCurrentStepMeta = stepsMeta.find((s) => s.escalon === gState.currentStep) || stepsMeta[0];
  const currentStepMeta = activeCustomMission || menuCurrentStepMeta;
  const progressPct = Math.round((gState.unlockedStep / baseStepsCount) * 100);

  const annualProgressRightSlot = (
    <div className="flex items-center gap-2 shrink-0">
      {gState.streakDays > 0 && (
        <div className="oculux-stage-subcard rounded-xl px-2.5 py-1.5 flex items-center gap-1 text-xs font-black font-mono tabular-nums text-orange-600 dark:text-orange-400">
          <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500 shrink-0" />
          <span>{gState.streakDays}d</span>
        </div>
      )}
      <div className="oculux-stage-subcard rounded-xl px-3 py-1.5 flex items-center gap-2 shrink-0">
        <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
        <span className="text-xs sm:text-sm font-black font-mono tabular-nums">
          {pick({
            es: `Nivel ${gState.unlockedStep} de ${baseStepsCount}`,
            eu: `${gState.unlockedStep}. maila / ${baseStepsCount}`,
            ca: `Nivell ${gState.unlockedStep} de ${baseStepsCount}`,
            gl: `Nivel ${gState.unlockedStep} de ${baseStepsCount}`,
          })}
        </span>
      </div>
    </div>
  );

  // =========================================================================
  // FASE MENÚ / SELECTOR DIRECTO (MODO PROFE / SUPERADMIN)
  // =========================================================================
  if (phase === 'menu') {
    const completedCount = Object.values(gState.steps).filter((s) => s?.completed).length;

    return (
      <div className="max-w-6xl mx-auto w-full space-y-4 py-2">
        <ModuleHeader
          title={pick({
            es: 'Gimnasio',
            eu: 'Gimnasioa',
            ca: 'Gimnàs',
            gl: 'Ximnasio',
          })}
          icon={<Dumbbell className="w-5 h-5" />}
          accent="yellow"
          completedCount={completedCount}
          totalCount={stepsMeta.length}
          isDarkStage={isDarkStage}
          rightSlot={
            <div className="flex items-center gap-2 shrink-0">
              <div className="oculux-stage-subcard rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-black text-sky-600 dark:text-sky-300">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>
                  {pick({
                    es: 'Modo Profe · Acceso libre',
                    eu: 'Irakasle modua · Sarbide librea',
                    ca: 'Mode Profe · Accés lliure',
                    gl: 'Modo Profe · Acceso libre',
                  })}
                </span>
              </div>
              {annualProgressRightSlot}
            </div>
          }
        />

        <div className="oculux-stage-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-300">
              {pick({
                es: `Selector de escalones · ${cursoNorm}`,
                eu: `Mailen hautatzailea · ${cursoNorm}`,
                ca: `Selector d’esglaons · ${cursoNorm}`,
                gl: `Selector de chanzos · ${cursoNorm}`,
              })}
            </div>
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--stage-muted)' }}>
              {pick({
                es: 'Elige cualquier nivel o misión para abrirlo directamente. Puedes volver a este menú en cualquier momento.',
                eu: 'Aukeratu edozein maila edo misio zuzenean irekitzeko. Edozein unetan itzul zaitezke menu honetara.',
                ca: 'Tria qualsevol nivell o missió per obrir-lo directament. Pots tornar a aquest menú en qualsevol moment.',
                gl: 'Elixe calquera nivel ou misión para abrilo directamente. Podes volver a este menú en calquera momento.',
              })}
            </p>
          </div>

          <ActionButton
            activeCycle={activeCycle}
            accent="yellow"
            size="md"
            label={pick({
              es: `Abrir N${menuCurrentStepMeta?.escalon ?? gState.currentStep}`,
              eu: `Ireki N${menuCurrentStepMeta?.escalon ?? gState.currentStep}`,
              ca: `Obrir N${menuCurrentStepMeta?.escalon ?? gState.currentStep}`,
              gl: `Abrir N${menuCurrentStepMeta?.escalon ?? gState.currentStep}`,
            })}
            onClick={() => handleJumpStep(menuCurrentStepMeta?.escalon ?? gState.currentStep)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stepsMeta.map((st) => {
            const stStats = gState.steps[st.escalon];
            const access = getMissionAvailability('gimnasio', st.id);
            const completed = Boolean(stStats?.completed);
            const inProgress = Boolean(!completed && stStats && stStats.sessionsCount > 0);

            return (
              <MissionCard
                key={st.id}
                badge={`N${st.escalon}`}
                title={st.titulo}
                subtitle={st.subtitulo}
                customBadge={st.isCustomMission ? CUSTOM_ACTIVITY_BADGE_LABEL : undefined}
                spiralBadge={st.spiralTag}
                availabilityStatus={access.status}
                accessLockLabel={access.lockLabel}
                teacherPreview={isDocente}
                topicIcon={
                  <MissionTopicIcon topic={st.topicIcon} isDarkStage={isDarkStage} size="sm" />
                }
                stars={completed ? 3 : inProgress ? 1 : 0}
                status={completed ? 'dominada' : inProgress ? 'en_progreso' : 'sin_empezar'}
                unlocked
                activeCycle={activeCycle}
                isDarkStage={isDarkStage}
                accent="yellow"
                actionLabel={pick({
                  es: 'Entrar',
                  eu: 'Sartu',
                  ca: 'Entrar',
                  gl: 'Entrar',
                })}
                onClick={() => handleJumpStep(st.escalon)}
              />
            );
          })}
        </div>

        <div className="oculux-stage-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-300">
                {pick({
                  es: 'Práctica por rango · Restas en columna hasta CM (6 cifras)',
                  eu: 'Tarteka praktikatu · Kenketak zutabean CM arte (6 zifra)',
                  ca: 'Pràctica per rang · Restes en columna fins a CM (6 xifres)',
                  gl: 'Práctica por rango · Restas en columna ata CM (6 cifras)',
                })}
              </div>
              <p className="text-xs" style={{ color: 'var(--stage-muted)' }}>
                {pick({
                  es: 'Genera restas con llevadas y préstamos en cadena respetando siempre minuendo ≥ sustraendo.',
                  eu: 'Sortu kenketak bururakoekin eta kate-maileguekin (minuendo ≥ sustraendo).',
                  ca: 'Genera restes portant-ne i préstecs en cadena respectant sempre minuend ≥ subtrahend.',
                  gl: 'Xera restas con levadas e préstamos en cadea respectando sempre minuendo ≥ sustraendo.',
                })}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={subZeroChain}
                onChange={(e) => setSubZeroChain(e.target.checked)}
                className="w-4 h-4 accent-amber-500 cursor-pointer"
              />
              <span>
                {pick({
                  es: 'Ceros intermedios (0 → 9 / 10)',
                  eu: 'Tarteko zeroak (0 → 9 / 10)',
                  ca: 'Zeros intermedis (0 → 9 / 10)',
                  gl: 'Ceros intermedios (0 → 9 / 10)',
                })}
              </span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['UM', 'DM', 'CM'] as SubtractionDigitTier[]).map((tier) => {
              const info = SUBTRACTION_TIER_RANGES[tier];
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => handleStartSubtractionTier(tier)}
                  className="oculux-stage-option text-left p-3 rounded-xl border cursor-pointer transition-all hover:border-amber-400"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black font-mono text-amber-600 dark:text-amber-300">
                      {info.label}
                    </span>
                    <span className="text-[10px] font-mono font-bold opacity-70">
                      {info.min.toLocaleString('es-ES')} – {info.max.toLocaleString('es-ES')}
                    </span>
                  </div>
                  <div className="text-[11px] mt-1 font-semibold" style={{ color: 'var(--stage-muted)' }}>
                    {tier === 'UM'
                      ? 'UM | C | D | U'
                      : tier === 'DM'
                      ? 'DM | UM | C | D | U'
                      : 'CM | DM | UM | C | D | U'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FASE RESUMEN + ESCALERA DE 8 ESCALONES
  // =========================================================================
  if (phase === 'summary' && summaryMeta) {
    const pct = Math.round((summaryMeta.aciertos / Math.max(1, summaryMeta.total)) * 100);
    const activeStats = gState.steps[gState.currentStep];

    return (
      <div className="max-w-5xl mx-auto w-full space-y-4 py-2">
        <ModuleHeader
          title={pick({
            es: 'Gimnasio',
            eu: 'Gimnasioa',
            ca: 'Gimnàs',
            gl: 'Ximnasio',
          })}
          icon={<Dumbbell className="w-5 h-5" />}
          accent="yellow"
          completedCount={gState.unlockedStep}
          totalCount={baseStepsCount}
          isDarkStage={isDarkStage}
          rightSlot={annualProgressRightSlot}
        />

        {(summaryMeta.promotedTo || summaryMeta.courseCompletedAll8) && (
          <div
            className={`rounded-2xl border p-4 flex items-center gap-3 animate-in zoom-in-95 duration-200 ${
              isDarkStage
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                : 'bg-emerald-50 border-emerald-300 text-emerald-950'
            }`}
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-black">
                {summaryMeta.courseCompletedAll8
                  ? pick({
                      es: `¡Curso dominado! Has completado los ${baseStepsCount} escalones del Gimnasio.`,
                      eu: `Maila menderatuta! Gimnasioko ${baseStepsCount} mailak osatu dituzu.`,
                      ca: `Curs dominat! Has completat els ${baseStepsCount} esglaons del Gimnàs.`,
                      gl: `Curso dominado! Completaches os ${baseStepsCount} chanzos do Ximnasio.`,
                    })
                  : pick({
                      es: `¡Nuevo escalón desbloqueado! Subes al Nivel ${summaryMeta.promotedTo} de ${baseStepsCount}`,
                      eu: `Maila berria desblokeatuta! ${summaryMeta.promotedTo}/${baseStepsCount} mailara igo zara`,
                      ca: `Nou esglaó desbloquejat! Puges al Nivell ${summaryMeta.promotedTo} de ${baseStepsCount}`,
                      gl: `Novo chanzo desbloqueado! Subes ao Nivel ${summaryMeta.promotedTo} de ${baseStepsCount}`,
                    })}
              </div>
              <p className="text-xs opacity-85 mt-0.5">
                {pick({
                  es: 'Al comenzar un escalón nuevo activamos el taller visual interactivo para ayudarte a comprenderlo.',
                  eu: 'Maila berria hastean tailer bisual interaktiboa aktibatzen dugu hobeto ulertzeko.',
                  ca: 'En començar un esglaó nou activem el taller visual interactiu per ajudar-te a entendre’l.',
                  gl: 'Ao comezar un chanzo novo activamos o obradoiro visual interactivo para axudarte a comprendelo.',
                })}
              </p>
            </div>
          </div>
        )}

        <div className="oculux-stage-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                {pick({
                  es: 'Micro-sesión completada',
                  eu: 'Mikro-saioa osatuta',
                  ca: 'Micro-sessió completada',
                  gl: 'Micro-sesión completada',
                })}
              </span>
              <h3 className="text-lg sm:text-xl font-black mt-0.5">
                {currentStepMeta?.titulo}
              </h3>
            </div>

            <div className="flex items-center gap-3 font-mono tabular-nums">
              <div className="oculux-stage-subcard px-3.5 py-2 rounded-xl text-center">
                <div className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
                  {pick({ es: 'A la primera', eu: 'Lehenengoan', ca: 'A la primera', gl: 'Á primeira' })}
                </div>
                <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                  {summaryMeta.aciertos} / {summaryMeta.total} ({pct}%)
                </div>
              </div>
              <div className="oculux-stage-subcard px-3.5 py-2 rounded-xl text-center">
                <div className="text-[11px] font-bold" style={{ color: 'var(--stage-muted)' }}>
                  {pick({ es: 'Racha', eu: 'Bolada', ca: 'Ratxa', gl: 'Racha' })}
                </div>
                <div className="text-lg font-black text-orange-500">
                  {gState.streakDays}{' '}
                  {pick({
                    es: gState.streakDays === 1 ? 'día' : 'días',
                    eu: 'egun',
                    ca: gState.streakDays === 1 ? 'dia' : 'dies',
                    gl: gState.streakDays === 1 ? 'día' : 'días',
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>
                {pick({
                  es: `Progreso anual en ${cursoNorm}: Nivel ${gState.unlockedStep} de ${baseStepsCount}`,
                  eu: `Urteko aurrerapena (${cursoNorm}): ${gState.unlockedStep}. maila / ${baseStepsCount}`,
                  ca: `Progrés anual a ${cursoNorm}: Nivell ${gState.unlockedStep} de ${baseStepsCount}`,
                  gl: `Progreso anual en ${cursoNorm}: Nivel ${gState.unlockedStep} de ${baseStepsCount}`,
                })}
              </span>
              <span className="font-mono tabular-nums">{progressPct}%</span>
            </div>
            <div className={`w-full h-3 rounded-full overflow-hidden ${isDarkStage ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-300"
                style={{ width: `${Math.max(10, progressPct)}%` }}
              />
            </div>
            {activeStats && !activeStats.completed && (
              <p className="text-xs" style={{ color: 'var(--stage-muted)' }}>
                {pick({
                  es: `Para subir al siguiente escalón: 2 sesiones seguidas con ≥80% (${activeStats.consecutivePass80}/2) o 8 aciertos en «¡Tú solo!» (${activeStats.abstractCorrectCount}/8).`,
                  eu: `Hurrengo mailara igotzeko: 2 saio jarraian ≥%80rekin (${activeStats.consecutivePass80}/2) edo 8 asmatze «Zeu bakarrik!» moduan (${activeStats.abstractCorrectCount}/8).`,
                  ca: `Per pujar al següent esglaó: 2 sessions seguides amb ≥80% (${activeStats.consecutivePass80}/2) o 8 encerts en «Tu sol!» (${activeStats.abstractCorrectCount}/8).`,
                  gl: `Para subir ao seguinte chanzo: 2 sesións seguidas con ≥80% (${activeStats.consecutivePass80}/2) ou 8 acertos en «Ti só!» (${activeStats.abstractCorrectCount}/8).`,
                })}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={isDocente ? () => setPhase('menu') : onExitToHub}
              className="min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-extrabold oculux-stage-option cursor-pointer"
            >
              {pick({ es: 'Volver al menú', eu: 'Itzuli menura', ca: 'Torna al menú', gl: 'Volver ao menú' })}
            </button>

            <ActionButton
              activeCycle={activeCycle}
              accent="yellow"
              size="lg"
              label={pick({
                es: activeCycle === 3 ? 'Siguiente micro-sesión (5 retos)' : '¡Otra micro-sesión!',
                eu: 'Beste mikro-saio bat!',
                ca: activeCycle === 3 ? 'Següent micro-sessió (5 reptes)' : 'Una altra micro-sessió!',
                gl: activeCycle === 3 ? 'Seguinte micro-sesión (5 retos)' : 'Outra micro-sesión!',
              })}
              onClick={() => startNewSession(gState.currentStep, activeCustomMission)}
            />
          </div>
        </div>

        <div className="oculux-stage-card p-4 space-y-2.5">
          <div className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--stage-muted)' }}>
            {pick({
              es: `Ruta de ${stepsMeta.length} escalones · ${cursoNorm}`,
              eu: `${stepsMeta.length} mailako ibilbidea · ${cursoNorm}`,
              ca: `Ruta de ${stepsMeta.length} esglaons · ${cursoNorm}`,
              gl: `Ruta de ${stepsMeta.length} chanzos · ${cursoNorm}`,
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {stepsMeta.map((st) => {
              const stStats = gState.steps[st.escalon];
              const access = getMissionAvailability('gimnasio', st.id);
              const isAccessBlocked = access.status !== 'open';
              const isStudentAccessLocked = isAccessBlocked && !isDocente;
              const unlocked =
                !isStudentAccessLocked &&
                (isDocente || Boolean(st.isCustomMission) || st.escalon <= gState.unlockedStep);
              const isCurrent = st.escalon === gState.currentStep;
              const completed = Boolean(stStats?.completed);
              const teacherPill =
                isDocente && isAccessBlocked
                  ? access.status === 'closed_manual'
                    ? {
                        label: pick({ es: 'Cerrada', eu: 'Itxita', ca: 'Tancada', gl: 'Pechada' }),
                        cls: isDarkStage
                          ? 'bg-slate-800 text-slate-300 border border-slate-600'
                          : 'bg-slate-200 text-slate-700 border border-slate-300',
                      }
                    : access.status === 'scheduled'
                    ? {
                        label: pick({ es: 'Programada', eu: 'Programatua', ca: 'Programada', gl: 'Programada' }),
                        cls: isDarkStage
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                          : 'bg-sky-100 text-sky-800 border border-sky-300',
                      }
                    : {
                        label: pick({ es: 'Finalizada', eu: 'Amaitua', ca: 'Finalitzada', gl: 'Finalizada' }),
                        cls: isDarkStage
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                          : 'bg-amber-100 text-amber-800 border border-amber-300',
                      }
                  : null;
              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!unlocked}
                  aria-disabled={!unlocked}
                  onClick={() => unlocked && handleJumpStep(st.escalon)}
                  className={`text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                    isStudentAccessLocked
                      ? 'oculux-stage-subcard opacity-60 pointer-events-none cursor-not-allowed'
                      : !unlocked
                      ? 'oculux-stage-subcard opacity-55 cursor-not-allowed'
                      : isCurrent
                      ? 'oculux-stage-option !border-amber-400 ring-2 ring-amber-400/30 cursor-pointer'
                      : 'oculux-stage-option cursor-pointer'
                  }`}
                >
                  <MissionTopicIcon topic={st.topicIcon} isDarkStage={isDarkStage} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-[11px] font-mono font-black text-amber-600 dark:text-amber-300">
                        N{st.escalon}
                      </span>
                      {st.spiralTag && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wide whitespace-nowrap border ${
                            st.spiralTag === 'repaso'
                              ? isDarkStage
                                ? 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                                : 'bg-sky-100 text-sky-800 border-sky-300'
                              : isDarkStage
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          {st.spiralTag === 'repaso'
                            ? pick({ es: 'Repaso', eu: 'Errepasoa', ca: 'Repàs', gl: 'Repaso' })
                            : pick({ es: 'Nuevo', eu: 'Berria', ca: 'Nou', gl: 'Novo' })}
                        </span>
                      )}
                      {st.isCustomMission && (
                        <span
                          className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-tight whitespace-nowrap"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                            color: 'var(--primary)',
                            border: '1px solid color-mix(in srgb, var(--primary) 26%, transparent)',
                          }}
                        >
                          {CUSTOM_ACTIVITY_BADGE_LABEL}
                        </span>
                      )}
                      {teacherPill && (
                        <span
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold whitespace-nowrap ${teacherPill.cls}`}
                        >
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          <span>{teacherPill.label}</span>
                        </span>
                      )}
                      {!unlocked ? (
                        <Lock className="w-3.5 h-3.5 opacity-60 shrink-0" />
                      ) : completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : null}
                    </div>
                    <div className="text-xs font-extrabold leading-snug line-clamp-2 mt-0.5">
                      {st.titulo}
                    </div>
                    {isStudentAccessLocked && access.lockLabel && (
                      <div
                        className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold"
                        style={{ color: 'var(--stage-muted)' }}
                      >
                        <Lock className="w-3 h-3 shrink-0" />
                        <span>{access.lockLabel}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const phaseLabel =
    andamiaje === 'concreto'
      ? pick({ es: 'Con bloques', eu: 'Blokeekin', ca: 'Amb blocs', gl: 'Con bloques' })
      : andamiaje === 'pictorico' || manualVisualOpen
      ? pick({
          es: 'Con menos pistas',
          eu: 'Pista gutxiagorekin',
          ca: 'Amb menys pistes',
          gl: 'Con menos pistas',
        })
      : pick({ es: '¡Tú solo!', eu: 'Zeu bakarrik!', ca: 'Tu sol!', gl: 'Ti só!' });

  const phaseBadgeTone =
    andamiaje === 'concreto'
      ? isDarkStage
        ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
        : 'bg-sky-50 border-sky-300 text-sky-900'
      : andamiaje === 'pictorico' || manualVisualOpen
      ? isDarkStage
        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
        : 'bg-amber-50 border-amber-300 text-amber-900'
      : isDarkStage
      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
      : 'bg-emerald-50 border-emerald-300 text-emerald-900';

  const renderNoticeBanner = () => {
    if (boosterReturnBanner) {
      return (
        <div className="text-xs font-extrabold px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-center flex items-center justify-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{boosterReturnBanner}</span>
        </div>
      );
    }
    if (!autoScaffoldNotice) return null;
    if (autoScaffoldNotice === 'concreto') {
      return (
        <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-400/20 border border-amber-500/40 text-amber-900 dark:text-amber-200 text-center">
          {andamiaje === 'concreto'
            ? pick({
                es: 'Volvemos a usar los bloques para ayudarte a verlo claro.',
                eu: 'Blokeak erabiliko ditugu berriro argiago ikusteko.',
                ca: 'Tornem a fer servir els blocs per ajudar-te a veure-ho clar.',
                gl: 'Volvemos usar os bloques para axudarte a velo claro.',
              })
            : pick({
                es: 'En el siguiente reto volvemos a usar los bloques para ayudarte.',
                eu: 'Hurrengo erronkan blokeak erabiliko ditugu berriro laguntzeko.',
                ca: 'Al següent repte tornem a fer servir els blocs per ajudar-te.',
                gl: 'No seguinte reto volvemos usar os bloques para axudarte.',
              })}
        </div>
      );
    }
    if (autoScaffoldNotice === 'pictorico') {
      return (
        <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-900 dark:text-sky-200 text-center">
          {andamiaje === 'pictorico'
            ? pick({
                es: '¡Muy bien! Ahora sigues «Con menos pistas»: decide tú cuándo agrupar o canjear.',
                eu: 'Oso ondo! Orain «Pista gutxiagorekin» zaude: erabaki zeuk noiz bildu edo trukatu.',
                ca: 'Molt bé! Ara continues «Amb menys pistes»: decideix tu quan agrupar o bescanviar.',
                gl: 'Moi ben! Agora segues «Con menos pistas»: decide ti cando agrupar ou trocar.',
              })
            : pick({
                es: '¡2 aciertos seguidos! En el siguiente reto pasas a «Con menos pistas».',
                eu: '2 asmatze jarraian! Hurrengo erronkan «Pista gutxiagorekin» arituko zara.',
                ca: '2 encerts seguits! Al següent repte passes a «Amb menys pistes».',
                gl: '2 acertos seguidos! No seguinte reto pasas a «Con menos pistas».',
              })}
        </div>
      );
    }
    return (
      <div className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-center">
        {andamiaje === 'abstracto'
          ? pick({
              es: '¡3 aciertos seguidos sin fallos! Ahora resuelves «¡Tú solo!».',
              eu: '3 asmatze jarraian akatsik gabe! Orain «Zeu bakarrik!» egingo duzu.',
              ca: '3 encerts seguits sense errors! Ara resols «Tu sol!».',
              gl: '3 acertos seguidos sen fallos! Agora resolves «Ti só!».',
            })
          : pick({
              es: '¡3 aciertos seguidos sin fallos! En el siguiente reto vas «¡Tú solo!».',
              eu: '3 asmatze jarraian akatsik gabe! Hurrengo erronkan «Zeu bakarrik!» arituko zara.',
              ca: '3 encerts seguits sense errors! Al següent repte vas «Tu sol!».',
              gl: '3 acertos seguidos sen fallos! No seguinte reto vas «Ti só!».',
            })}
      </div>
    );
  };

  // =========================================================================
  // ARENA ACTIVA: MANIPULATIVO SINCRONIZADO + ALGORITMO + TECLADO PROPIO
  // =========================================================================
  const challengeCounterLabel = pick({
    es: `Reto ${currentIdx + 1} de ${challenges.length}`,
    eu: `${currentIdx + 1}. erronka / ${challenges.length}`,
    ca: `Repte ${currentIdx + 1} de ${challenges.length}`,
    gl: `Reto ${currentIdx + 1} de ${challenges.length}`,
  });

  const competencyLabel = currentChallenge
    ? currentChallenge.isSpiralReview
      ? pick({
          es: `Repaso en espiral · Escalón ${currentChallenge.escalon}`,
          eu: `Errepaso kiribila · ${currentChallenge.escalon}. maila`,
          ca: `Repàs en espiral · Esglaó ${currentChallenge.escalon}`,
          gl: `Repaso en espiral · Chanzo ${currentChallenge.escalon}`,
        })
      : currentChallenge.competenciaLomloe
    : undefined;

  const teacherStepControls = isDocente ? (
    <div className="flex items-center gap-1 flex-wrap">
      {stepsMeta.map((st) => (
        <button
          key={st.id}
          type="button"
          onClick={() => handleJumpStep(st.escalon)}
          title={st.titulo}
          className={`w-6 h-6 rounded-md text-[11px] font-mono font-black border cursor-pointer ${
            st.escalon === gState.currentStep
              ? 'bg-amber-400 border-amber-600 text-slate-950'
              : st.isCustomMission
              ? 'bg-sky-500/15 border-sky-400/60 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25'
              : isDarkStage
              ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
          }`}
        >
          {st.escalon}
        </button>
      ))}
    </div>
  ) : undefined;

  const validationBannerNode = validationBanner ? (
    <div
      className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold flex items-start gap-1.5 ${
        validationBanner.tone === 'success'
          ? isDarkStage
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            : 'bg-emerald-50 border-emerald-300 text-emerald-900'
          : validationBanner.tone === 'info'
          ? isDarkStage
            ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
            : 'bg-amber-50 border-amber-300 text-amber-950'
          : isDarkStage
          ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
          : 'bg-rose-50 border-rose-300 text-rose-900'
      }`}
    >
      {validationBanner.tone === 'success' ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
      ) : (
        <AlertCircle
          className={`w-4 h-4 shrink-0 mt-0.5 ${
            validationBanner.tone === 'info' ? 'text-amber-500' : 'text-rose-500'
          }`}
        />
      )}
      <span>{validationBanner.message}</span>
    </div>
  ) : undefined;

  const isMcmBoosterChallenge = Boolean(currentChallenge?.id.startsWith('booster_mcm_'));

  const visualPanelNode = currentChallenge ? (
    isMcmBoosterChallenge ? (
      <InGameHelpBubble
        tip={currentChallenge.hint}
        cycle={activeCycle}
        isDarkStage={isDarkStage}
      />
    ) : (
      <>
        <div className="oculux-stage-subcard rounded-2xl p-2.5 sm:p-3">
          <GimnasioManipulativeWidget
            spec={currentChallenge.manipulativeSpec}
            cycle={resolveCicloForCurso(cursoNorm)}
            isDarkStage={isDarkStage}
            resetKey={currentChallenge.id}
            locked={answered}
            activeCellId={activeCellId}
            onSelectCell={handleSelectCell}
            subAreaValues={subAreaValues}
            errorSubAreas={errorSubAreas}
            errorBlocks={errorBlocks}
            onSnapshotChange={handleSnapshotChange}
            tabla100Config={tabla100Config}
            activeTab={activeManipTab}
            onTabChange={handleTabChange}
            onTabla100Sync={handleTabla100Sync}
            onBase10CarrySync={handleBase10CarrySync}
            onBase10ResetCarries={handleBase10ResetCarries}
            onBase10BorrowBreak={handleBase10BorrowBreak}
            decimalShifted={decimalShifted}
            onToggleDecimalShift={handleToggleDecimalShift}
            silentMode={andamiaje === 'pictorico'}
          />
        </div>
        {andamiaje === 'concreto' && (
          <InGameHelpBubble
            tip={currentChallenge.hint}
            cycle={activeCycle}
            isDarkStage={isDarkStage}
            compact
          />
        )}
      </>
    )
  ) : null;

  return (
    <>
      {boosterPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booster-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div
            className={`w-full max-w-md rounded-2xl border p-5 sm:p-6 shadow-2xl space-y-4 ${
              isDarkStage
                ? 'bg-slate-900 border-amber-400/50 text-slate-100'
                : 'bg-white border-amber-300 text-slate-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <h3 id="booster-dialog-title" className="text-base sm:text-lg font-black leading-tight">
                  {pick({
                    es: '¡Hagamos un calentamiento rápido!',
                    eu: 'Egin dezagun beroketa azkar bat!',
                    ca: 'Fem un escalfament ràpid!',
                    gl: 'Fagamos un quecemento rápido!',
                  })}
                </h3>
                <p className="text-xs sm:text-sm leading-snug" style={{ color: 'var(--stage-muted)' }}>
                  {pick({
                    es: `Para dominar este reto, te vendrá genial repasar primero «${boosterPrompt.prereqLabel}».`,
                    eu: `Erronka hau menderatzeko, oso ondo etorriko zaizu lehenik «${boosterPrompt.prereqLabel}» errepasatzea.`,
                    ca: `Per dominar aquest repte, t’anirà genial repassar primer «${boosterPrompt.prereqLabel}».`,
                    gl: `Para dominar este reto, virache xenial repasar primeiro «${boosterPrompt.prereqLabel}».`,
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleStartBooster}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border border-b-2 border-amber-600 text-slate-950 font-black text-xs sm:text-sm cursor-pointer transition-colors"
              >
                {pick({
                  es: 'Ir al refuerzo (3 retos)',
                  eu: 'Joan indartzera (3 erronka)',
                  ca: 'Anar al reforç (3 reptes)',
                  gl: 'Ir ao reforzo (3 retos)',
                })}
              </button>
              <button
                type="button"
                onClick={handleDismissBoosterPrompt}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl border font-bold text-xs sm:text-sm cursor-pointer transition-colors ${
                  isDarkStage
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-slate-200'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                }`}
              >
                {pick({
                  es: 'Intentarlo de nuevo aquí',
                  eu: 'Saiatu berriro hemen',
                  ca: 'Tornar-ho a intentar aquí',
                  gl: 'Intentalo de novo aquí',
                })}
              </button>
            </div>
          </div>
        </div>
      )}
    <ExerciseLayout
      curso={cursoNorm}
      backLabel={
        isDocente
          ? pick({ es: 'Menú', eu: 'Menua', ca: 'Menú', gl: 'Menú' })
          : pick({ es: 'Salir', eu: 'Irten', ca: 'Sortir', gl: 'Saír' })
      }
      onBack={isDocente ? () => setPhase('menu') : onExitToHub}
      modeLabel={phaseLabel}
      isDarkStage={isDarkStage}
      extraHudLeft={
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span
            className={`px-2 py-0.5 rounded-lg font-mono text-[11px] font-black whitespace-nowrap ${
              activeBooster
                ? 'bg-sky-500 text-white'
                : 'bg-amber-400 text-slate-950'
            }`}
          >
            {activeBooster
              ? pick({
                  es: 'Calentamiento · Refuerzo',
                  eu: 'Beroketa · Indartzea',
                  ca: 'Escalfament · Reforç',
                  gl: 'Quecemento · Reforzo',
                })
              : `M0 · N${gState.currentStep}/${stepsMeta.length}`}
          </span>
          <span
            className={`hidden sm:inline-flex md:hidden px-2 py-0.5 rounded-lg border text-[11px] font-extrabold whitespace-nowrap ${phaseBadgeTone}`}
          >
            {phaseLabel}
          </span>
          <div className="flex items-center gap-1">
            {challenges.map((ch, idx) => {
              const out = outcomes[idx];
              const isCur = idx === currentIdx;
              const cls = out
                ? out.isCorrect
                  ? 'bg-emerald-500 border-emerald-600 text-white'
                  : 'bg-rose-500 border-rose-600 text-white'
                : isCur
                ? 'bg-amber-400 border-amber-600 text-slate-950 ring-2 ring-amber-400/50'
                : isDarkStage
                ? 'bg-slate-800 border-slate-600 text-slate-400'
                : 'bg-slate-200 border-slate-300 text-slate-600';
              return (
                <span
                  key={ch.id}
                  title={ch.isSpiralReview ? `Repaso N${ch.escalon}` : `Reto ${idx + 1}`}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border text-[10px] font-mono font-black flex items-center justify-center ${cls}`}
                >
                  {out ? (out.isCorrect ? '✓' : '✕') : idx + 1}
                </span>
              );
            })}
          </div>
        </div>
      }
      extraHudRight={
        gState.streakDays > 0 ? (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300 font-mono text-xs font-black tabular-nums">
            <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500" />
            {gState.streakDays}d
          </span>
        ) : undefined
      }
      competencyLabel={competencyLabel}
      challengeCounterLabel={challengeCounterLabel}
      teacherStepControls={teacherStepControls}
      onResetSession={!answered ? () => startNewSession(gState.currentStep) : undefined}
      resetLabel={pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reinicia', gl: 'Reiniciar' })}
      prompt={currentChallenge?.prompt || ''}
      noticeBanner={renderNoticeBanner()}
      validationBanner={validationBannerNode}
      hasVisualHelp={Boolean(currentChallenge) && (!isDesktopViewport || andamiaje === 'abstracto')}
      showDesktopVisual={activeVisual}
      isMobileVisualOpen={mobileVisualOpen}
      onToggleVisualHelp={handleToggleVisualHelp}
      onCloseMobileVisual={() => setMobileVisualOpen(false)}
      isVisualButtonActive={isDesktopViewport ? manualVisualOpen : mobileVisualOpen}
      visualPanel={visualPanelNode}
      workModel={activeWorkModel}
      operationSlot={
        currentChallenge && algorithmModel ? (
          <GimnasioAlgorithmBoard
            model={algorithmModel}
            cells={cells}
            errorCells={errorCells}
            correctCells={correctCells}
            fractionInlineHint={fractionInlineHint}
            unlockedBorrowCols={unlockedBorrowCols}
            activeCellId={activeCellId}
            onSelectCell={handleSelectCell}
            answered={answered}
            isDarkStage={isDarkStage}
            activeVisual={isVisualVisibleOnScreen}
            decimalShifted={decimalShifted}
            andamiajePhase={andamiaje}
          />
        ) : null
      }
      mobileKeypadSlot={
        <GimnasioKeypad
          variant="mobile"
          onDigit={handleDigit}
          onBackspace={handleBackspace}
          onSubmit={handleCheckSubmit}
          onNext={handleNext}
          onNavigate={handleNavigateCell}
          answered={answered}
          allowComma={allowComma}
          isDarkStage={isDarkStage}
          isLastChallenge={currentIdx + 1 >= challenges.length}
        />
      }
      desktopKeypadSlot={
        <GimnasioKeypad
          variant="desktop"
          compactDesktop={activeVisual}
          onDigit={handleDigit}
          onBackspace={handleBackspace}
          onSubmit={handleCheckSubmit}
          onNext={handleNext}
          onNavigate={handleNavigateCell}
          answered={answered}
          allowComma={allowComma}
          isDarkStage={isDarkStage}
          isLastChallenge={currentIdx + 1 >= challenges.length}
          listenKeyboard
        />
      }
    />
    </>
  );
};
