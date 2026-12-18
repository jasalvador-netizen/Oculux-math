import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  ArrowRight,
  Layers,
  GitBranch,
  Grid2x2,
  CircleDot,
} from 'lucide-react';
import {
  LOGIC_DIFFICULTY_META,
  type CarrollCellId,
  type LogicDifficultyLevel,
  type LogicOrganizerKind,
  type LogicVisualChallenge,
  type VennRegionId,
} from '../../../data/math/logicVisualData';
import {
  buildLogicVisualSession,
  cursoToGrade,
  explainCarrollPlacementError,
  explainVennPlacementError,
} from '../../../engine/logicVisualGenerator';
import { useApprovedCurriculumProposals } from '../../../utils/curriculumOverlayHelper';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { formatCursoLabel, useTranslation } from '../../../i18n';
import type { GradoSemaforo } from '../../../types/assessment';
import { LogicTokenVisual } from './logic/LogicTokenVisual';
import { VennDiagramCanvas } from './logic/VennDiagramCanvas';
import { MindmapCanvas } from './logic/MindmapCanvas';
import { CarrollGridCanvas } from './logic/CarrollGridCanvas';

export interface LogicVisualSessionResult {
  grade: number;
  level: LogicDifficultyLevel;
  organizerFilter: 'all' | LogicOrganizerKind;
  correctFirstTry: number;
  totalChallenges: number;
  scorePct: number;
  notaCriterial: number;
  gradoSemaforo: GradoSemaforo;
  lomloeCriterion: string;
  hintsUsed: number;
  duracionSegundos: number;
}

interface LogicVisualSetsGameProps {
  cursoActual: string;
  studentKey: string;
  modoLabel?: string;
  onSessionComplete?: (result: LogicVisualSessionResult) => void;
}

const SESSION_LENGTH = 5;

function loadLocalLevelStars(studentKey: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(`oculux_logic_visual_stars_${studentKey}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalLevelStar(studentKey: string, key: string, stars: number) {
  try {
    const prev = loadLocalLevelStars(studentKey);
    prev[key] = Math.max(prev[key] || 0, stars);
    localStorage.setItem(`oculux_logic_visual_stars_${studentKey}`, JSON.stringify(prev));
  } catch {}
}

export const LogicVisualSetsGame: React.FC<LogicVisualSetsGameProps> = ({
  cursoActual,
  studentKey,
  modoLabel,
  onSessionComplete,
}) => {
  const { locale, pick } = useTranslation();
  const { approvedProposals } = useApprovedCurriculumProposals('logica_conjuntos');

  const [selectedGrade, setSelectedGrade] = useState<number>(() => cursoToGrade(cursoActual));
  const [level, setLevel] = useState<LogicDifficultyLevel>('aprendiz');
  const [organizerFilter, setOrganizerFilter] = useState<'all' | LogicOrganizerKind>('all');
  const [sessionSeed, setSessionSeed] = useState<number>(1);
  const [levelStarsMap, setLevelStarsMap] = useState<Record<string, number>>(() =>
    loadLocalLevelStars(studentKey)
  );

  // Sync initial grade when parent course changes
  useEffect(() => {
    setSelectedGrade(cursoToGrade(cursoActual));
  }, [cursoActual]);

  const challenges = useMemo<LogicVisualChallenge[]>(
    () =>
      buildLogicVisualSession({
        grade: selectedGrade,
        level,
        organizerFilter,
        count: SESSION_LENGTH,
        customProposals: approvedProposals,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedGrade, level, organizerFilter, sessionSeed, approvedProposals]
  );

  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [dragTokenId, setDragTokenId] = useState<string | null>(null);

  // Per-organizer state
  const [vennPlacements, setVennPlacements] = useState<Record<string, VennRegionId>>({});
  const [discoverChoiceIdx, setDiscoverChoiceIdx] = useState<number | null>(null);
  const [cardinalityInputs, setCardinalityInputs] = useState<
    Partial<Record<VennRegionId, number | null>>
  >({});
  const [selectedCardinalityChip, setSelectedCardinalityChip] = useState<number | null>(null);
  const [mindmapSlots, setMindmapSlots] = useState<Record<string, string>>({});
  const [carrollPlacements, setCarrollPlacements] = useState<Record<string, CarrollCellId>>({});

  // Validation & feedback
  const [checkedStatus, setCheckedStatus] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [attemptInChallenge, setAttemptInChallenge] = useState<number>(0);
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [totalHintsUsed, setTotalHintsUsed] = useState<number>(0);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [challengeSolved, setChallengeSolved] = useState<boolean>(false);

  // Session summary metrics
  const [firstTryWins, setFirstTryWins] = useState<number>(0);
  const [solvedCount, setSolvedCount] = useState<number>(0);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);
  const startTimeRef = useRef<number>(Date.now());
  const reportedRef = useRef<boolean>(false);

  const currentChallenge = challenges[challengeIdx];
  const cycleNum = selectedGrade <= 2 ? 1 : selectedGrade <= 4 ? 2 : 3;

  const resetChallengeLocalState = useCallback(() => {
    setSelectedTokenId(null);
    setDragTokenId(null);
    setVennPlacements({});
    setDiscoverChoiceIdx(null);
    setCardinalityInputs({});
    setSelectedCardinalityChip(null);
    setMindmapSlots({});
    setCarrollPlacements({});
    setCheckedStatus({});
    setAttemptInChallenge(0);
    setHintTier(0);
    setFeedbackBanner(null);
    setChallengeSolved(false);
  }, []);

  const restartSession = useCallback(
    (nextGrade = selectedGrade, nextLevel = level, nextFilter = organizerFilter) => {
      gameAudio.playPop();
      setSelectedGrade(nextGrade);
      setLevel(nextLevel);
      setOrganizerFilter(nextFilter);
      setSessionSeed((s) => s + 1);
      setChallengeIdx(0);
      setFirstTryWins(0);
      setSolvedCount(0);
      setTotalHintsUsed(0);
      setSessionCompleted(false);
      reportedRef.current = false;
      startTimeRef.current = Date.now();
      resetChallengeLocalState();
    },
    [selectedGrade, level, organizerFilter, resetChallengeLocalState]
  );

  const activeTokenId = dragTokenId || selectedTokenId;

  // -------------------------------------------------------------------------
  // PLACEMENT HANDLERS
  // -------------------------------------------------------------------------
  const handleVennRegionDropOrTap = (region: VennRegionId) => {
    if (challengeSolved || !activeTokenId || currentChallenge?.kind !== 'venn') return;
    gameAudio.playPop();
    setVennPlacements((prev) => ({ ...prev, [activeTokenId]: region }));
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[activeTokenId];
      return copy;
    });
    setSelectedTokenId(null);
    setDragTokenId(null);
  };

  const handleVennRemoveToken = (itemId: string) => {
    if (challengeSolved) return;
    gameAudio.playPop();
    setVennPlacements((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  const handleCardinalityZoneClick = (region: VennRegionId) => {
    if (challengeSolved || currentChallenge?.kind !== 'venn') return;
    if (selectedCardinalityChip !== null) {
      gameAudio.playPop();
      setCardinalityInputs((prev) => ({ ...prev, [region]: selectedCardinalityChip }));
      setSelectedCardinalityChip(null);
      setCheckedStatus((prev) => {
        const copy = { ...prev };
        delete copy[region];
        return copy;
      });
    } else if (cardinalityInputs[region] !== null && cardinalityInputs[region] !== undefined) {
      gameAudio.playPop();
      setCardinalityInputs((prev) => ({ ...prev, [region]: null }));
    }
  };

  const handleMindmapAssignSlot = (slotId: string) => {
    if (challengeSolved || !activeTokenId || currentChallenge?.kind !== 'mindmap') return;
    gameAudio.playPop();
    setMindmapSlots((prev) => {
      const next = { ...prev };
      // If token was already in another slot, free that slot first
      Object.keys(next).forEach((k) => {
        if (next[k] === activeTokenId) delete next[k];
      });
      next[slotId] = activeTokenId;
      return next;
    });
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[slotId];
      return copy;
    });
    setSelectedTokenId(null);
    setDragTokenId(null);
  };

  const handleMindmapClearSlot = (slotId: string) => {
    if (challengeSolved) return;
    gameAudio.playPop();
    setMindmapSlots((prev) => {
      const copy = { ...prev };
      delete copy[slotId];
      return copy;
    });
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[slotId];
      return copy;
    });
  };

  const handleCarrollCellDropOrTap = (cellId: CarrollCellId) => {
    if (challengeSolved || !activeTokenId || currentChallenge?.kind !== 'carroll') return;
    gameAudio.playPop();
    setCarrollPlacements((prev) => ({ ...prev, [activeTokenId]: cellId }));
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[activeTokenId];
      return copy;
    });
    setSelectedTokenId(null);
    setDragTokenId(null);
  };

  const handleCarrollRemoveToken = (itemId: string) => {
    if (challengeSolved) return;
    gameAudio.playPop();
    setCarrollPlacements((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setCheckedStatus((prev) => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  // -------------------------------------------------------------------------
  // TIERED HINTS & EXPLANATORY VALIDATION
  // -------------------------------------------------------------------------
  const handleRequestHint = () => {
    if (!currentChallenge || hintTier >= 2) return;
    gameAudio.playPop();
    const nextTier = (hintTier + 1) as 1 | 2;
    setHintTier(nextTier);
    setTotalHintsUsed((h) => h + 1);
    setFeedbackBanner({
      type: 'info',
      text:
        nextTier === 1
          ? `Pista 1: ${currentChallenge.hintLevel1}`
          : `Pista 2: ${currentChallenge.hintLevel2}`,
    });
  };

  const markSolved = (wasFirstTry: boolean) => {
    if (!currentChallenge) return;
    gameAudio.playSuccess();
    setChallengeSolved(true);
    setSolvedCount((c) => c + 1);
    if (wasFirstTry) setFirstTryWins((w) => w + 1);
    setFeedbackBanner({
      type: 'success',
      text: currentChallenge.explanationSuccess,
    });
  };

  const handleVerifyChallenge = () => {
    if (!currentChallenge || challengeSolved) return;
    const nextAttempt = attemptInChallenge + 1;
    setAttemptInChallenge(nextAttempt);

    if (currentChallenge.kind === 'venn') {
      if (currentChallenge.variant === 'discover_label') {
        if (discoverChoiceIdx === null) return;
        const ok = discoverChoiceIdx === (currentChallenge.discoverCorrectIndex ?? 0);
        if (ok) {
          markSolved(nextAttempt === 1);
        } else {
          gameAudio.playError();
          setFeedbackBanner({
            type: 'error',
            text:
              nextAttempt === 1
                ? `No coincide con todos los elementos del aro. Pista: ${currentChallenge.hintLevel1}`
                : `Sigue sin encajar con los elementos de fuera. Pista: ${currentChallenge.hintLevel2}`,
          });
        }
        return;
      }

      if (currentChallenge.variant === 'cardinality') {
        const zones = currentChallenge.cardinalityZones || [];
        const missing = zones.some(
          (z) =>
            cardinalityInputs[z.region] === null || cardinalityInputs[z.region] === undefined
        );
        if (missing) {
          setFeedbackBanner({
            type: 'info',
            text: 'Completa todas las zonas numéricas del diagrama antes de comprobar.',
          });
          return;
        }
        const status: Record<string, 'correct' | 'wrong'> = {};
        let firstWrongZone: (typeof zones)[number] | null = null;
        zones.forEach((z) => {
          const isOk = Number(cardinalityInputs[z.region]) === z.expectedValue;
          status[z.region] = isOk ? 'correct' : 'wrong';
          if (!isOk && !firstWrongZone) firstWrongZone = z;
        });
        setCheckedStatus(status);
        if (!firstWrongZone) {
          markSolved(nextAttempt === 1);
        } else {
          gameAudio.playError();
          const fz = firstWrongZone as (typeof zones)[number];
          setFeedbackBanner({
            type: 'error',
            text:
              nextAttempt === 1
                ? `Revisa «${fz.label}»: asegúrate de no contar dos veces a quienes participan en ambos.`
                : `Pista para «${fz.label}»: ${fz.hint}`,
          });
        }
        return;
      }

      // Standard Venn item placement
      const unplaced = currentChallenge.items.filter((it) => !vennPlacements[it.id]);
      if (unplaced.length > 0) {
        setFeedbackBanner({
          type: 'info',
          text: `Faltan ${unplaced.length} ficha(s) por ubicar en el diagrama (recuerda que algunas pueden ir en "Fuera").`,
        });
        return;
      }

      const status: Record<string, 'correct' | 'wrong'> = {};
      let firstWrong: { item: (typeof currentChallenge.items)[number]; chosen: VennRegionId } | null =
        null;

      currentChallenge.items.forEach((it) => {
        const chosen = vennPlacements[it.id];
        const ok = chosen === it.targetRegion;
        status[it.id] = ok ? 'correct' : 'wrong';
        if (!ok && !firstWrong) firstWrong = { item: it, chosen };
      });
      setCheckedStatus(status);

      if (!firstWrong) {
        markSolved(nextAttempt === 1);
      } else {
        gameAudio.playError();
        const fw = firstWrong as {
          item: (typeof currentChallenge.items)[number];
          chosen: VennRegionId;
        };
        setFeedbackBanner({
          type: 'error',
          text: explainVennPlacementError(
            currentChallenge,
            fw.item,
            fw.chosen,
            nextAttempt
          ),
        });
      }
      return;
    }

    if (currentChallenge.kind === 'mindmap') {
      const slots = currentChallenge.branches.flatMap((b) =>
        (b.children || []).filter((c) => c.isSlot)
      );
      const missing = slots.filter((s) => !mindmapSlots[s.id]);
      if (missing.length > 0) {
        setFeedbackBanner({
          type: 'info',
          text: `Completa los ${missing.length} hueco(s) vacíos del mapa antes de comprobar.`,
        });
        return;
      }

      const status: Record<string, 'correct' | 'wrong'> = {};
      let wrongSlot: (typeof slots)[number] | null = null;

      slots.forEach((s) => {
        const ok = mindmapSlots[s.id] === s.correctTokenId;
        status[s.id] = ok ? 'correct' : 'wrong';
        if (!ok && !wrongSlot) wrongSlot = s;
      });
      setCheckedStatus(status);

      if (!wrongSlot) {
        markSolved(nextAttempt === 1);
      } else {
        gameAudio.playError();
        const ws = wrongSlot as (typeof slots)[number];
        const chosenTok = currentChallenge.tokens.find((t) => t.id === mindmapSlots[ws.id]);
        setFeedbackBanner({
          type: 'error',
          text:
            nextAttempt === 1
              ? `Revisa el hueco «${ws.nodeLabel}»: ${chosenTok?.explanation || 'Esa ficha no encaja con el conector de esa rama.'}`
              : `Pista para «${ws.nodeLabel}»: ${ws.attributeClue || currentChallenge.hintLevel2}`,
        });
      }
      return;
    }

    if (currentChallenge.kind === 'carroll') {
      const unplaced = currentChallenge.items.filter((it) => !carrollPlacements[it.id]);
      if (unplaced.length > 0) {
        setFeedbackBanner({
          type: 'info',
          text: `Coloca las ${unplaced.length} ficha(s) restantes dentro de la tabla de Carroll.`,
        });
        return;
      }

      const status: Record<string, 'correct' | 'wrong'> = {};
      let firstWrong: {
        item: (typeof currentChallenge.items)[number];
        chosen: CarrollCellId;
      } | null = null;

      currentChallenge.items.forEach((it) => {
        const chosen = carrollPlacements[it.id];
        const ok = chosen === it.targetCell;
        status[it.id] = ok ? 'correct' : 'wrong';
        if (!ok && !firstWrong) firstWrong = { item: it, chosen };
      });
      setCheckedStatus(status);

      if (!firstWrong) {
        markSolved(nextAttempt === 1);
      } else {
        gameAudio.playError();
        const fw = firstWrong as {
          item: (typeof currentChallenge.items)[number];
          chosen: CarrollCellId;
        };
        setFeedbackBanner({
          type: 'error',
          text: explainCarrollPlacementError(currentChallenge, fw.item, fw.chosen),
        });
      }
    }
  };

  const handleNextChallenge = () => {
    if (challengeIdx + 1 < challenges.length) {
      gameAudio.playPop();
      setChallengeIdx((i) => i + 1);
      resetChallengeLocalState();
      return;
    }

    // Complete session
    setSessionCompleted(true);
    if (!reportedRef.current) {
      reportedRef.current = true;
      const total = Math.max(1, challenges.length);
      const scorePct = Math.round(((firstTryWins + solvedCount * 0.5) / (total * 1.5)) * 100);
      const boundedPct = Math.max(40, Math.min(100, scorePct));
      const notaCriterial = Number(
        Math.max(4, Math.min(10, (firstTryWins * 2 + (solvedCount - firstTryWins) * 1.3 - totalHintsUsed * 0.25) * (10 / (total * 2)))).toFixed(1)
      );
      const gradoSemaforo: GradoSemaforo =
        notaCriterial >= 8.5
          ? 'Verde'
          : notaCriterial >= 6.5
          ? 'Amarillo'
          : notaCriterial >= 5
          ? 'Naranja'
          : 'Rojo';
      const stars = notaCriterial >= 8.5 ? 3 : notaCriterial >= 6.5 ? 2 : 1;
      saveLocalLevelStar(studentKey, `${selectedGrade}_${level}`, stars);
      setLevelStarsMap(loadLocalLevelStars(studentKey));

      if (gradoSemaforo === 'Verde' || gradoSemaforo === 'Amarillo') {
        gameAudio.playFanfare();
        lanzarConfeti();
      }

      const duracionSegundos = Math.max(
        10,
        Math.round((Date.now() - startTimeRef.current) / 1000)
      );
      const lomloeCriterion = selectedGrade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2';

      onSessionComplete?.({
        grade: selectedGrade,
        level,
        organizerFilter,
        correctFirstTry: firstTryWins,
        totalChallenges: total,
        scorePct: boundedPct,
        notaCriterial,
        gradoSemaforo,
        lomloeCriterion,
        hintsUsed: totalHintsUsed,
        duracionSegundos,
      });
    }
  };

  // Unplaced tray items for current challenge
  const unplacedVennItems =
    currentChallenge?.kind === 'venn' &&
    currentChallenge.variant !== 'discover_label' &&
    currentChallenge.variant !== 'cardinality'
      ? currentChallenge.items.filter((it) => !vennPlacements[it.id])
      : [];

  const assignedMindmapIds = new Set(Object.values(mindmapSlots));
  const unplacedMindmapTokens =
    currentChallenge?.kind === 'mindmap'
      ? currentChallenge.tokens.filter((t) => !assignedMindmapIds.has(t.id))
      : [];

  const unplacedCarrollItems =
    currentChallenge?.kind === 'carroll'
      ? currentChallenge.items.filter((it) => !carrollPlacements[it.id])
      : [];

  return (
    <div
      className="rounded-2xl sm:rounded-[var(--radius-card)] border-2 border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-main)] p-2.5 sm:p-4 flex-1 min-h-0 h-full flex flex-col gap-2 sm:gap-3 shadow-md overflow-hidden"
      style={{ fontFamily: 'var(--font-display)' }}
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-1.5 sm:gap-2 pb-1.5 sm:pb-2.5 border-b border-[var(--border-card)] shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="hidden sm:flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shadow-sm shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold text-[var(--primary)] leading-tight">
                <span>
                  {cycleNum === 1
                    ? 'Bloques Lógicos · Taller Visual'
                    : cycleNum === 2
                    ? 'Laboratorio de Conjuntos'
                    : 'Estudio Analítico de Lógica'}
                </span>
                <span className="opacity-50">·</span>
                <span>{selectedGrade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2'}</span>
                {modoLabel && (
                  <>
                    <span className="opacity-50">·</span>
                    <span>{modoLabel}</span>
                  </>
                )}
              </div>
              <h3 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                {pick({
                  es: 'Lógica Visual y Conjuntos',
                  eu: 'Ikus-Logika eta Multzoak',
                  ca: 'Lògica Visual i Conjunts',
                  gl: 'Lóxica Visual e Conxuntos',
                })}
              </h3>
            </div>
          </div>

          {/* Grade & Organizer Filter Controls */}
          <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto">
            <label className="sr-only" htmlFor="logic-grade-select">
              Curso
            </label>
            <select
              id="logic-grade-select"
              value={selectedGrade}
              onChange={(e) => restartSession(Number(e.target.value), level, organizerFilter)}
              className="min-h-[34px] sm:min-h-[36px] px-2 sm:px-3 py-1 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-[11px] sm:text-xs font-extrabold text-[var(--text-main)] cursor-pointer shrink-0"
            >
              {[1, 2, 3, 4, 5, 6].map((g) => (
                <option key={g} value={g}>
                  {formatCursoLabel(`${g}º Primaria`, locale)}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-0.5 gap-0.5">
              {(
                [
                  { id: 'all', label: 'Mixto', Icon: Sparkles },
                  { id: 'venn', label: 'Venn', Icon: CircleDot },
                  { id: 'mindmap', label: 'Mapa', Icon: GitBranch },
                  { id: 'carroll', label: 'Carroll', Icon: Grid2x2 },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = organizerFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => restartSession(selectedGrade, level, id)}
                    className={`min-h-[30px] sm:min-h-[32px] px-2 sm:px-2.5 py-0.5 rounded-lg text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--primary)] text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Difficulty Levels Selector */}
        <div className="grid grid-cols-4 gap-1 sm:gap-2">
          {(['aprendiz', 'explorador', 'experto', 'maestro'] as LogicDifficultyLevel[]).map(
            (lvl) => {
              const meta = LOGIC_DIFFICULTY_META[lvl];
              const active = level === lvl;
              const stars = levelStarsMap[`${selectedGrade}_${lvl}`] || 0;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => restartSession(selectedGrade, lvl, organizerFilter)}
                  className={`min-h-[34px] sm:min-h-[40px] px-1.5 py-1 sm:px-2.5 sm:py-1 rounded-xl border-2 text-center sm:text-left transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2 ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)]/10 shadow-sm'
                      : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--primary)]/50'
                  }`}
                >
                  <div className="min-w-0 w-full flex items-center gap-1.5">
                    <span className="hidden md:inline text-[10px] font-bold text-[var(--text-muted)] shrink-0">
                      {meta.badge}
                    </span>
                    <span className="text-[11px] sm:text-xs font-black truncate">{meta.label}</span>
                  </div>
                  <div className="text-[10px] sm:text-xs font-bold text-amber-500 tabular-nums shrink-0 leading-none">
                    {stars > 0 ? '★'.repeat(stars) : '☆☆☆'}
                  </div>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Session Completed View vs Active Challenge */}
      {sessionCompleted ? (
        <div className="rounded-[var(--radius-card)] border-2 border-[var(--secondary)] bg-[var(--bg-card)] p-5 sm:p-8 text-center space-y-4 shadow-sm my-auto overflow-y-auto">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[var(--secondary)]/15 text-[var(--secondary)] flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xl sm:text-2xl font-black">
              {pick({
                es: '¡Sesión de Lógica Completada!',
                eu: 'Logika Saioa Osatuta!',
                ca: 'Sessió de Lògica Completada!',
                gl: 'Sesión de Lóxica Completada!',
              })}
            </h4>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Progreso sincronizado con el Cuaderno de Evaluación ({selectedGrade <= 2 ? 'CE.MAT.2.1' : 'CE.MAT.4.2'}).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-lg mx-auto">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-card)]">
              <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-bold">A la primera</div>
              <div className="text-lg sm:text-xl font-black tabular-nums">
                {firstTryWins} / {challenges.length}
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-card)]">
              <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-bold">Resueltos</div>
              <div className="text-lg sm:text-xl font-black tabular-nums">
                {solvedCount} / {challenges.length}
              </div>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-card)]">
              <div className="text-[11px] sm:text-xs text-[var(--text-muted)] font-bold">Pistas usadas</div>
              <div className="text-lg sm:text-xl font-black tabular-nums">{totalHintsUsed}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={() => restartSession(selectedGrade, level, organizerFilter)}
              className="oculux-cycle-btn px-4 sm:px-5 py-2.5 sm:py-3 bg-[var(--primary)] text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Nuevos retos aleatorios</span>
            </button>
            {level !== 'maestro' && (
              <button
                type="button"
                onClick={() => {
                  const order: LogicDifficultyLevel[] = [
                    'aprendiz',
                    'explorador',
                    'experto',
                    'maestro',
                  ];
                  const nextLvl = order[Math.min(3, order.indexOf(level) + 1)];
                  restartSession(selectedGrade, nextLvl, organizerFilter);
                }}
                className="oculux-cycle-btn px-4 sm:px-5 py-2.5 sm:py-3 bg-[var(--secondary)] text-white font-black text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Subir a {LOGIC_DIFFICULTY_META[(['aprendiz', 'explorador', 'experto', 'maestro'] as LogicDifficultyLevel[])[Math.min(3, (['aprendiz', 'explorador', 'experto', 'maestro'] as LogicDifficultyLevel[]).indexOf(level) + 1)]].label}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        currentChallenge && (
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_minmax(0,1fr)] gap-2.5 sm:gap-3.5 overflow-y-auto lg:overflow-hidden">
            {/* 1. Problem Prompt & Progress Card (Top-Left on Desktop, 1st on Mobile) */}
            <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 rounded-xl sm:rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-3.5 space-y-1.5 sm:space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)] tabular-nums min-w-0">
                  <span className="shrink-0">
                    Reto {challengeIdx + 1}/{challenges.length}
                  </span>
                  <span>·</span>
                  <span className="text-[var(--primary)] truncate">{currentChallenge.title}</span>
                  {currentChallenge.isCustomProposal && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[var(--accent)]/20 text-[var(--text-main)] text-[10px] shrink-0">
                      Docente
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={hintTier >= 2 || challengeSolved}
                  onClick={handleRequestHint}
                  className="min-h-[30px] sm:min-h-[34px] px-2.5 py-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] disabled:opacity-45 text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  <span>
                    {hintTier === 0
                      ? 'Pista 1'
                      : hintTier === 1
                      ? 'Pista 2'
                      : 'Vistas'}
                  </span>
                </button>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                <div
                  className="h-full bg-[var(--primary)] transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      ((challengeIdx + (challengeSolved ? 1 : 0)) / challenges.length) * 100
                    )}%`,
                  }}
                />
              </div>

              <p className="text-xs sm:text-[15px] font-bold leading-snug text-[var(--text-main)]">
                {currentChallenge.prompt}
              </p>
            </div>

            {/* 2. Interactive Diagram Stage (Right Column spanning full height on Desktop, 2nd on Mobile) */}
            <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-2 min-h-0 flex flex-col lg:overflow-y-auto">
              <div className="my-auto w-full">
                {currentChallenge.kind === 'venn' && (
                  <VennDiagramCanvas
                    challenge={currentChallenge}
                    placements={vennPlacements}
                    selectedTokenId={selectedTokenId}
                    checkedResult={checkedStatus}
                    cardinalityInputs={cardinalityInputs}
                    selectedCardinalityChip={selectedCardinalityChip}
                    onDropOrTapRegion={handleVennRegionDropOrTap}
                    onRemoveToken={handleVennRemoveToken}
                    onCardinalityClickZone={handleCardinalityZoneClick}
                    disabled={challengeSolved}
                  />
                )}

                {currentChallenge.kind === 'mindmap' && (
                  <MindmapCanvas
                    challenge={currentChallenge}
                    slotPlacements={mindmapSlots}
                    selectedTokenId={selectedTokenId}
                    checkedSlots={checkedStatus}
                    onAssignSlot={handleMindmapAssignSlot}
                    onClearSlot={handleMindmapClearSlot}
                    disabled={challengeSolved}
                  />
                )}

                {currentChallenge.kind === 'carroll' && (
                  <CarrollGridCanvas
                    challenge={currentChallenge}
                    placements={carrollPlacements}
                    selectedTokenId={selectedTokenId}
                    checkedResult={checkedStatus}
                    onDropOrTapCell={handleCarrollCellDropOrTap}
                    onRemoveToken={handleCarrollRemoveToken}
                    disabled={challengeSolved}
                  />
                )}
              </div>
            </div>

            {/* 3. Interactive Tray / Choices + Feedback + Action Bar (Bottom-Left on Desktop, 3rd on Mobile) */}
            <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2 min-h-0 flex flex-col justify-between gap-2 sm:gap-2.5 lg:overflow-y-auto">
              <div className="space-y-2">
                {/* Venn Variant: Discover Hidden Label MCQ */}
                {currentChallenge.kind === 'venn' &&
                  currentChallenge.variant === 'discover_label' &&
                  currentChallenge.discoverOptions && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentChallenge.discoverOptions.map((opt, idx) => {
                        const selected = discoverChoiceIdx === idx;
                        const isRight =
                          challengeSolved && idx === currentChallenge.discoverCorrectIndex;
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={challengeSolved}
                            onClick={() => {
                              gameAudio.playPop();
                              setDiscoverChoiceIdx(idx);
                            }}
                            className={`min-h-[42px] sm:min-h-[50px] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border-2 text-left text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-all ${
                              isRight
                                ? 'border-emerald-500 bg-emerald-500/15'
                                : selected
                                ? 'border-[var(--primary)] bg-[var(--primary)]/12'
                                : 'border-[var(--border-card)] bg-[var(--bg-card)] hover:border-[var(--primary)]/50'
                            }`}
                          >
                            <span>{opt}</span>
                            {isRight && (
                              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                {/* Venn Variant: Cardinality Number Chips Tray */}
                {currentChallenge.kind === 'venn' &&
                  currentChallenge.variant === 'cardinality' &&
                  currentChallenge.cardinalityOptions && (
                    <div className="rounded-xl sm:rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-3.5 space-y-2">
                      <div className="text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)]">
                        Toca número + zona (Total:{' '}
                        <span className="tabular-nums text-[var(--text-main)]">
                          {currentChallenge.cardinalityTotal}
                        </span>
                        ):
                      </div>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {currentChallenge.cardinalityOptions.map((num) => {
                          const isSelected = selectedCardinalityChip === num;
                          return (
                            <button
                              key={num}
                              type="button"
                              disabled={challengeSolved}
                              onClick={() => {
                                gameAudio.playPop();
                                setSelectedCardinalityChip(isSelected ? null : num);
                              }}
                              className={`min-w-[44px] sm:min-w-[52px] min-h-[40px] sm:min-h-[46px] px-3 sm:px-3.5 rounded-xl border-2 font-black text-sm sm:text-base tabular-nums cursor-pointer transition-all ${
                                isSelected
                                  ? 'border-[var(--primary)] bg-[var(--primary)] text-white scale-105'
                                  : 'border-[var(--border-card)] bg-[var(--bg-canvas)] text-[var(--text-main)] hover:border-[var(--primary)]'
                              }`}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Placement Tray for standard Venn */}
                {currentChallenge.kind === 'venn' &&
                  currentChallenge.variant !== 'discover_label' &&
                  currentChallenge.variant !== 'cardinality' && (
                    <div className="rounded-xl sm:rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)]">
                        <span>
                          Fichas ({unplacedVennItems.length}) · Toca ficha + zona:
                        </span>
                        {Object.keys(vennPlacements).length > 0 && !challengeSolved && (
                          <span className="hidden sm:inline text-[var(--primary)]">
                            Toca ficha colocada para quitar
                          </span>
                        )}
                      </div>
                      {unplacedVennItems.length === 0 ? (
                        <p className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          ✓ Todas colocadas. Pulsa «Comprobar solución».
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                          {unplacedVennItems.map((it) => {
                            const selected = selectedTokenId === it.id;
                            const hasVisual = Boolean(it.visual);
                            return (
                              <button
                                key={it.id}
                                type="button"
                                draggable={!challengeSolved}
                                aria-label={hasVisual ? 'Ficha visual' : it.label}
                                onDragStart={() => {
                                  setDragTokenId(it.id);
                                  setSelectedTokenId(it.id);
                                }}
                                onDragEnd={() => setDragTokenId(null)}
                                onClick={() => {
                                  gameAudio.playPop();
                                  setSelectedTokenId(selected ? null : it.id);
                                }}
                                className={`min-h-[38px] sm:min-h-[44px] rounded-xl sm:rounded-2xl border-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-grab active:cursor-grabbing transition-all ${
                                  hasVisual ? 'p-1.5 sm:p-2 min-w-[46px] sm:min-w-[54px]' : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2'
                                } ${
                                  selected
                                    ? 'border-[var(--primary)] bg-[var(--primary)]/15 ring-2 ring-[var(--primary)]/30 -translate-y-0.5'
                                    : 'border-[var(--border-card)] bg-[var(--bg-canvas)] hover:border-[var(--primary)]'
                                }`}
                              >
                                {hasVisual ? (
                                  <LogicTokenVisual visual={it.visual} sizePx={28} />
                                ) : (
                                  <span>{it.label}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                {/* Mindmap Tokens Tray */}
                {currentChallenge.kind === 'mindmap' && (
                  <div className="rounded-xl sm:rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-3.5 space-y-2">
                    <span className="block text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)]">
                      Tarjetas ({unplacedMindmapTokens.length}) · Toca tarjeta + nodo vacío:
                    </span>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      {unplacedMindmapTokens.map((tok) => {
                        const selected = selectedTokenId === tok.id;
                        const hasVisual = Boolean(tok.visual);
                        return (
                          <button
                            key={tok.id}
                            type="button"
                            draggable={!challengeSolved}
                            aria-label={hasVisual ? 'Ficha visual' : tok.label}
                            onDragStart={() => {
                              setDragTokenId(tok.id);
                              setSelectedTokenId(tok.id);
                            }}
                            onDragEnd={() => setDragTokenId(null)}
                            onClick={() => {
                              gameAudio.playPop();
                              setSelectedTokenId(selected ? null : tok.id);
                            }}
                            className={`min-h-[38px] sm:min-h-[44px] rounded-xl sm:rounded-2xl border-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-grab active:cursor-grabbing transition-all ${
                              hasVisual ? 'p-1.5 sm:p-2 min-w-[46px] sm:min-w-[54px]' : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2'
                            } ${
                              selected
                                ? 'border-[var(--primary)] bg-[var(--primary)]/15 ring-2 ring-[var(--primary)]/30 -translate-y-0.5'
                                : 'border-[var(--border-card)] bg-[var(--bg-canvas)] hover:border-[var(--primary)]'
                            }`}
                          >
                            {hasVisual ? (
                              <LogicTokenVisual visual={tok.visual} sizePx={28} />
                            ) : (
                              <span>{tok.label}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Carroll Tokens Tray */}
                {currentChallenge.kind === 'carroll' && (
                  <div className="rounded-xl sm:rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 sm:p-3.5 space-y-2">
                    <span className="block text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)]">
                      Elementos ({unplacedCarrollItems.length}) · Toca ficha + casilla:
                    </span>
                    {unplacedCarrollItems.length === 0 ? (
                      <p className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ✓ Todos en la tabla. Pulsa «Comprobar solución».
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {unplacedCarrollItems.map((it) => {
                          const selected = selectedTokenId === it.id;
                          const hasVisual = Boolean(it.visual);
                          return (
                            <button
                              key={it.id}
                              type="button"
                              draggable={!challengeSolved}
                              aria-label={hasVisual ? 'Ficha visual' : it.label}
                              onDragStart={() => {
                                setDragTokenId(it.id);
                                setSelectedTokenId(it.id);
                              }}
                              onDragEnd={() => setDragTokenId(null)}
                              onClick={() => {
                                gameAudio.playPop();
                                setSelectedTokenId(selected ? null : it.id);
                              }}
                              className={`min-h-[38px] sm:min-h-[44px] rounded-xl sm:rounded-2xl border-2 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-grab active:cursor-grabbing transition-all ${
                                hasVisual ? 'p-1.5 sm:p-2 min-w-[46px] sm:min-w-[54px]' : 'px-2.5 sm:px-3.5 py-1.5 sm:py-2'
                              } ${
                                selected
                                  ? 'border-[var(--primary)] bg-[var(--primary)]/15 ring-2 ring-[var(--primary)]/30 -translate-y-0.5'
                                  : 'border-[var(--border-card)] bg-[var(--bg-canvas)] hover:border-[var(--primary)]'
                              }`}
                            >
                              {hasVisual ? (
                                <LogicTokenVisual visual={it.visual} sizePx={28} />
                              ) : (
                                <span className="tabular-nums">{it.label}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Explanatory Feedback & Action Bar */}
              <div className="space-y-2 pt-0.5 shrink-0">
                {feedbackBanner && (
                  <div
                    role="status"
                    className={`rounded-xl sm:rounded-2xl border-2 px-3 py-2 sm:p-3 flex items-start gap-2 text-xs sm:text-sm font-bold ${
                      feedbackBanner.type === 'success'
                        ? 'border-emerald-500 bg-emerald-500/12 text-[var(--text-main)]'
                        : feedbackBanner.type === 'error'
                        ? 'border-rose-500 bg-rose-500/12 text-[var(--text-main)]'
                        : 'border-amber-500 bg-amber-500/12 text-[var(--text-main)]'
                    }`}
                  >
                    {feedbackBanner.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : feedbackBanner.type === 'error' ? (
                      <HelpCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    ) : (
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    )}
                    <span>{feedbackBanner.text}</span>
                  </div>
                )}

                {!challengeSolved ? (
                  <button
                    type="button"
                    onClick={handleVerifyChallenge}
                    className="oculux-cycle-btn w-full min-h-[42px] sm:min-h-[46px] px-5 py-2 bg-[var(--primary)] text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Comprobar solución</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextChallenge}
                    className="oculux-cycle-btn w-full min-h-[42px] sm:min-h-[46px] px-5 py-2 bg-[var(--secondary)] text-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {challengeIdx + 1 < challenges.length
                        ? 'Siguiente reto'
                        : 'Ver balance final'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
};
