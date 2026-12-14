import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';
import { useOculuxBridgeOptional } from '../../../context/OculuxContextBridge';
import type { GradoSemaforo } from '../../../types/assessment';
import { PlayingCard } from './cards/PlayingCard';
import {
  SPANISH_SUITS,
  SUIT_META,
  type CardRank,
  type CardSuit,
  type DeckStyle,
} from './cards/cardTypes';

export type CardArenaMode = 'suma_objetivo' | 'series' | 'probabilidad' | 'enteros';

export interface CardArenaSessionResult {
  mode: CardArenaMode;
  grade: number;
  aciertos: number;
  total: number;
  scorePct: number;
  gradoSemaforo: GradoSemaforo;
  duracionSegundos: number;
}

interface CardGamesArenaProps {
  cursoActual: string;
  onSessionComplete?: (result: CardArenaSessionResult) => void;
}

interface TableCardSpec {
  id: string;
  suit: CardSuit;
  rank: CardRank;
  value: number; // valor numérico (con signo en enteros)
  customCornerLabel?: string;
}

interface SumaRound {
  targetSum: number;
  handCard: TableCardSpec;
  tableCards: TableCardSpec[];
}

interface SeriesRound {
  sequence: (TableCardSpec | null)[]; // null es el hueco boca abajo
  missingIndex: number;
  correctCard: TableCardSpec;
  choices: TableCardSpec[];
  stepLabel: string;
}

interface ProbRound {
  urnCards: TableCardSpec[];
  mysteryCard: TableCardSpec;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface EnterosRound {
  target: number;
  handCards: TableCardSpec[];
}

const TOTAL_ROUNDS = 5;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function parseGradeNum(curso: string): number {
  const m = String(curso || '').match(/[1-6]/);
  return m ? Number(m[0]) : 3;
}

function buildSumaRound(cycle: 1 | 2 | 3): SumaRound {
  const targetSum = cycle === 1 ? 10 : 15;
  const maxCardVal = cycle === 1 ? 9 : 12;
  const handVal = cycle === 1 ? randInt(1, 8) : randInt(2, 9);
  const needed = targetSum - handVal;

  const suits = SPANISH_SUITS;
  const handCard: TableCardSpec = {
    id: `hand_${Date.now()}_${Math.random()}`,
    suit: pickRandom(suits),
    rank: handVal as CardRank,
    value: handVal,
  };

  // Garantizar al menos 1 solución (1 carta o pareja de cartas en mesa)
  const tableValues: number[] = [];
  if (needed <= maxCardVal && needed >= 1 && (cycle === 1 || Math.random() < 0.55)) {
    tableValues.push(needed);
  } else {
    const partA = Math.max(1, Math.min(maxCardVal, Math.floor(needed / 2)));
    const partB = needed - partA;
    if (partB >= 1 && partB <= maxCardVal) {
      tableValues.push(partA, partB);
    } else {
      tableValues.push(Math.min(maxCardVal, needed));
    }
  }

  while (tableValues.length < 5) {
    const cand = randInt(1, maxCardVal);
    if (cand <= 9 || cand >= 10) {
      tableValues.push(cand);
    }
  }

  const tableCards: TableCardSpec[] = shuffle(tableValues).map((v, idx) => ({
    id: `tbl_${idx}_${v}_${Math.random()}`,
    suit: suits[idx % suits.length],
    rank: v as CardRank,
    value: v,
  }));

  return { targetSum, handCard, tableCards };
}

function buildSeriesRound(cycle: 1 | 2 | 3): SeriesRound {
  const stepOptions = cycle === 1 ? [1, 2] : cycle === 2 ? [1, 2, 3] : [2, 3];
  const step = pickRandom(stepOptions);
  const validRanks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const maxStart = Math.max(1, 12 - step * 4);
  const start = randInt(1, maxStart);
  const seqVals = [0, 1, 2, 3, 4].map((i) => start + i * step).filter((v) => validRanks.includes(v));

  // Fallback seguro si no llegan 5 valores válidos
  const safeVals = seqVals.length === 5 ? seqVals : [2, 4, 6, 8, 10];
  const suit = pickRandom(SPANISH_SUITS);
  const missingIndex = randInt(1, 3);
  const correctVal = safeVals[missingIndex];

  const sequence = safeVals.map((val, idx) =>
    idx === missingIndex
      ? null
      : {
          id: `seq_${idx}_${val}`,
          suit,
          rank: val as CardRank,
          value: val,
        }
  );

  const correctCard: TableCardSpec = {
    id: `seq_ok_${correctVal}`,
    suit,
    rank: correctVal as CardRank,
    value: correctVal,
  };

  const distractors = new Set<number>();
  for (const offset of [-step, step, -1, 1, 2, -2, 3]) {
    const candidate = correctVal + offset;
    if (candidate >= 1 && candidate <= 12 && candidate !== correctVal && !safeVals.includes(candidate)) {
      distractors.add(candidate);
    }
    if (distractors.size >= 3) break;
  }
  while (distractors.size < 3) {
    const candidate = randInt(1, 12);
    if (candidate !== correctVal) distractors.add(candidate);
  }

  const choices = shuffle([
    correctCard,
    ...Array.from(distractors)
      .slice(0, 3)
      .map((val, i) => ({
        id: `seq_d_${i}_${val}`,
        suit,
        rank: val as CardRank,
        value: val,
      })),
  ]);

  return {
    sequence,
    missingIndex,
    correctCard,
    choices,
    stepLabel: `+${step}`,
  };
}

function buildProbRound(cycle: 1 | 2 | 3, deckStyle: DeckStyle): ProbRound {
  const redSuits: CardSuit[] = deckStyle === 'francesa' ? ['corazones', 'diamantes'] : ['oros', 'copas'];
  const darkSuits: CardSuit[] = deckStyle === 'francesa' ? ['picas', 'treboles'] : ['espadas', 'bastos'];
  const ranksPool: CardRank[] = deckStyle === 'francesa' ? ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'] : [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];

  const totalCount = cycle === 1 ? 4 : 6;
  const redCount = pickRandom(cycle === 1 ? [0, 1, 3, 4] : [1, 2, 3, 4, 5]);
  const urnCards: TableCardSpec[] = [];

  for (let i = 0; i < totalCount; i++) {
    const isRed = i < redCount;
    const suit = isRed ? pickRandom(redSuits) : pickRandom(darkSuits);
    const rank = pickRandom(ranksPool);
    urnCards.push({
      id: `urn_${i}_${suit}_${rank}`,
      suit,
      rank,
      value: typeof rank === 'number' ? rank : 10,
    });
  }

  const shuffledUrn = shuffle(urnCards);
  const mysteryCard = shuffledUrn[0];

  if (cycle === 1 || cycle === 2) {
    const labelRed = deckStyle === 'francesa' ? 'carta ROJA (♥ o ♦)' : 'carta de OROS o COPAS';
    const ratio = redCount / totalCount;
    const correctLabel =
      ratio === 1
        ? 'Seguro'
        : ratio === 0
        ? 'Imposible'
        : ratio > 0.5
        ? 'Muy probable'
        : 'Poco probable';

    return {
      urnCards: shuffledUrn,
      mysteryCard,
      question: `Si sacamos un naipe al azar de estas ${totalCount} cartas, sacar una ${labelRed} es:`,
      options: ['Seguro', 'Muy probable', 'Poco probable', 'Imposible'],
      correctIndex: ['Seguro', 'Muy probable', 'Poco probable', 'Imposible'].indexOf(correctLabel),
      explanation: `Hay ${redCount} de ${totalCount} cartas en ese grupo (${redCount}/${totalCount}).`,
    };
  }

  // Ciclo 3: fracción exacta
  const targetSuitMeta = deckStyle === 'francesa' ? 'carta ROJA (♥ / ♦)' : 'carta cálida (Oros / Copas)';
  const correctFraction = `${redCount}/${totalCount}`;
  const optionSet = new Set<string>([correctFraction]);
  for (let c = 0; c <= totalCount; c++) {
    if (optionSet.size < 4 && c !== redCount) {
      optionSet.add(`${c}/${totalCount}`);
    }
  }
  const options = shuffle(Array.from(optionSet));
  return {
    urnCards: shuffledUrn,
    mysteryCard,
    question: `Observa las ${totalCount} cartas del mazo visible. ¿Cuál es la probabilidad exacta de sacar una ${targetSuitMeta}?`,
    options,
    correctIndex: options.indexOf(correctFraction),
    explanation: `Casos favorables: ${redCount}. Casos totales: ${totalCount} → ${redCount}/${totalCount}.`,
  };
}

function buildEnterosRound(cycle: 1 | 2 | 3, deckStyle: DeckStyle): EnterosRound {
  const redSuits: CardSuit[] = deckStyle === 'francesa' ? ['corazones', 'diamantes'] : ['oros', 'copas'];
  const darkSuits: CardSuit[] = deckStyle === 'francesa' ? ['picas', 'treboles'] : ['espadas', 'bastos'];
  const maxMag = cycle === 1 ? 6 : 9;

  const cards: TableCardSpec[] = [];
  for (let i = 0; i < 4; i++) {
    const isPos = i < 2;
    const mag = randInt(1, maxMag);
    const val = isPos ? mag : -mag;
    const suit = isPos ? redSuits[i % 2] : darkSuits[i % 2];
    cards.push({
      id: `ent_${i}_${val}_${Math.random()}`,
      suit,
      rank: mag as CardRank,
      value: val,
      customCornerLabel: `${val > 0 ? '+' : '−'}${mag}`,
    });
  }

  const shuffled = shuffle(cards);
  const target = shuffled[0].value + shuffled[1].value;
  return {
    target,
    handCards: shuffled,
  };
}

export const CardGamesArena: React.FC<CardGamesArenaProps> = ({
  cursoActual,
  onSessionComplete,
}) => {
  const { pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const activeCycle = bridge?.activeCycle ?? (parseGradeNum(cursoActual) <= 2 ? 1 : parseGradeNum(cursoActual) <= 4 ? 2 : 3);
  const gradeNum = parseGradeNum(cursoActual);

  const [mode, setMode] = useState<CardArenaMode>(gradeNum >= 5 ? 'enteros' : 'suma_objetivo');
  const [deckStyle, setDeckStyle] = useState<DeckStyle>(
    mode === 'probabilidad' || mode === 'enteros' ? 'francesa' : 'espanola'
  );
  const [feltTheme, setFeltTheme] = useState<'green' | 'blue'>(activeCycle === 3 ? 'blue' : 'green');

  const [roundIdx, setRoundIdx] = useState(1);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [roundChecked, setRoundChecked] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Estados específicos de cada modo
  const [sumaRound, setSumaRound] = useState<SumaRound>(() => buildSumaRound(activeCycle));
  const [selectedTableIds, setSelectedTableIds] = useState<string[]>([]);

  const [seriesRound, setSeriesRound] = useState<SeriesRound>(() => buildSeriesRound(activeCycle));
  const [pickedSeriesId, setPickedSeriesId] = useState<string | null>(null);

  const [probRound, setProbRound] = useState<ProbRound>(() => buildProbRound(activeCycle, 'francesa'));
  const [pickedProbIdx, setPickedProbIdx] = useState<number | null>(null);
  const [mysteryFlipped, setMysteryFlipped] = useState(false);

  const [enterosRound, setEnterosRound] = useState<EnterosRound>(() => buildEnterosRound(activeCycle, 'francesa'));
  const [pickedEnteroIds, setPickedEnteroIds] = useState<string[]>([]);

  const loadNewRoundForMode = (targetMode: CardArenaMode, targetDeck: DeckStyle) => {
    setRoundChecked(false);
    setFeedback(null);
    setSelectedTableIds([]);
    setPickedSeriesId(null);
    setPickedProbIdx(null);
    setMysteryFlipped(false);
    setPickedEnteroIds([]);

    if (targetMode === 'suma_objetivo') setSumaRound(buildSumaRound(activeCycle));
    if (targetMode === 'series') setSeriesRound(buildSeriesRound(activeCycle));
    if (targetMode === 'probabilidad') setProbRound(buildProbRound(activeCycle, targetDeck));
    if (targetMode === 'enteros') setEnterosRound(buildEnterosRound(activeCycle, targetDeck));
  };

  const handleModeSwitch = (nextMode: CardArenaMode) => {
    gameAudio.playPop();
    const nextDefaultDeck: DeckStyle =
      nextMode === 'probabilidad' || nextMode === 'enteros' ? 'francesa' : 'espanola';
    setMode(nextMode);
    setDeckStyle(nextDefaultDeck);
    setRoundIdx(1);
    setScore(0);
    setFinished(false);
    setStartedAt(Date.now());
    loadNewRoundForMode(nextMode, nextDefaultDeck);
  };

  useEffect(() => {
    loadNewRoundForMode(mode, deckStyle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCycle]);

  const recordOutcome = (ok: boolean, msg: string) => {
    setRoundChecked(true);
    setFeedback({ ok, msg });
    const nextScore = ok ? score + 1 : score;
    if (ok) {
      setScore(nextScore);
      gameAudio.playSuccess();
      lanzarConfeti();
    } else {
      gameAudio.playError();
    }

    if (roundIdx >= TOTAL_ROUNDS) {
      setFinished(true);
      const pct = Math.round((nextScore / TOTAL_ROUNDS) * 100);
      const gradoSemaforo: GradoSemaforo =
        pct >= 85 ? 'Verde' : pct >= 65 ? 'Amarillo' : pct >= 45 ? 'Naranja' : 'Rojo';
      onSessionComplete?.({
        mode,
        grade: gradeNum,
        aciertos: nextScore,
        total: TOTAL_ROUNDS,
        scorePct: pct,
        gradoSemaforo,
        duracionSegundos: Math.max(10, Math.round((Date.now() - startedAt) / 1000)),
      });
    }
  };

  const handleNextRound = () => {
    gameAudio.playPop();
    const next = roundIdx + 1;
    setRoundIdx(next);
    loadNewRoundForMode(mode, deckStyle);
  };

  const handleResetSession = () => {
    gameAudio.playPop();
    setRoundIdx(1);
    setScore(0);
    setFinished(false);
    setStartedAt(Date.now());
    loadNewRoundForMode(mode, deckStyle);
  };

  // --- Handlers por juego ---
  const currentSumaTotal = useMemo(() => {
    const tblSum = sumaRound.tableCards
      .filter((c) => selectedTableIds.includes(c.id))
      .reduce((acc, c) => acc + c.value, 0);
    return sumaRound.handCard.value + tblSum;
  }, [sumaRound, selectedTableIds]);

  const checkSuma = () => {
    if (roundChecked || selectedTableIds.length === 0) return;
    const ok = currentSumaTotal === sumaRound.targetSum;
    recordOutcome(
      ok,
      ok
        ? `¡Baza conseguida! La suma exacta es ${sumaRound.targetSum}.`
        : `Tu suma dio ${currentSumaTotal}, pero el objetivo era ${sumaRound.targetSum}.`
    );
  };

  const handlePickSeries = (card: TableCardSpec) => {
    if (roundChecked) return;
    gameAudio.playPop();
    setPickedSeriesId(card.id);
    const ok = card.value === seriesRound.correctCard.value;
    recordOutcome(
      ok,
      ok
        ? `¡Correcto! La serie avanza de ${seriesRound.stepLabel} en ${seriesRound.stepLabel} → ${seriesRound.correctCard.value}.`
        : `Elegiste ${card.value}, pero en la serie (${seriesRound.stepLabel}) faltaba el ${seriesRound.correctCard.value}.`
    );
  };

  const handlePickProb = (idx: number) => {
    if (roundChecked) return;
    gameAudio.playPop();
    setPickedProbIdx(idx);
    setMysteryFlipped(true);
    const ok = idx === probRound.correctIndex;
    recordOutcome(
      ok,
      ok
        ? `¡Exacto! ${probRound.explanation}`
        : `La respuesta correcta era "${probRound.options[probRound.correctIndex]}". ${probRound.explanation}`
    );
  };

  const currentEnterosSum = useMemo(() => {
    return enterosRound.handCards
      .filter((c) => pickedEnteroIds.includes(c.id))
      .reduce((acc, c) => acc + c.value, 0);
  }, [enterosRound, pickedEnteroIds]);

  const toggleEnteroCard = (cardId: string) => {
    if (roundChecked) return;
    gameAudio.playPop();
    setPickedEnteroIds((prev) => {
      if (prev.includes(cardId)) return prev.filter((id) => id !== cardId);
      if (prev.length >= 2) return [prev[1], cardId];
      return [...prev, cardId];
    });
  };

  const checkEnteros = () => {
    if (roundChecked || pickedEnteroIds.length !== 2) return;
    const ok = currentEnterosSum === enterosRound.target;
    const targetFmt = enterosRound.target > 0 ? `+${enterosRound.target}` : `${enterosRound.target}`;
    const sumFmt = currentEnterosSum > 0 ? `+${currentEnterosSum}` : `${currentEnterosSum}`;
    recordOutcome(
      ok,
      ok
        ? `¡Combinación exacta! Las dos cartas suman ${targetFmt}.`
        : `Tus cartas sumaron ${sumFmt}, y la meta era ${targetFmt}.`
    );
  };

  const cardSize = activeCycle === 1 ? 'lg' : 'md';

  const modeTabs: { id: CardArenaMode; label: string }[] = [
    {
      id: 'suma_objetivo',
      label: activeCycle === 1 ? 'Suma 10' : 'Suma 15',
    },
    { id: 'series', label: 'Series' },
    { id: 'probabilidad', label: 'Probabilidad' },
    { id: 'enteros', label: 'Rojo / Negro (+ / −)' },
  ];

  return (
    <div
      className={`flex-1 min-h-0 h-full rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 text-white flex flex-col justify-between gap-2 sm:gap-3.5 border-2 sm:border-4 border-[#5C3A21]/80 ${
        feltTheme === 'green' ? 'oculux-felt-green' : 'oculux-felt-blue'
      }`}
    >
      {/* Barra superior compacta del tapete */}
      <div className="shrink-0 space-y-2 pb-2 border-b border-white/15">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] sm:text-xs font-black text-amber-200 whitespace-nowrap tabular-nums">
              {pick({
                es: `Reto ${roundIdx}/${TOTAL_ROUNDS}`,
                eu: `Erronka ${roundIdx}/${TOTAL_ROUNDS}`,
                ca: `Repte ${roundIdx}/${TOTAL_ROUNDS}`,
                gl: `Reto ${roundIdx}/${TOTAL_ROUNDS}`,
              })}
            </span>
            <h3 className="hidden sm:block text-lg font-black font-['Fredoka'] text-white truncate">
              {pick({
                es: 'Mesa de Naipes',
                eu: 'Karta Mahaia',
                ca: 'Taula de Cartes',
                gl: 'Mesa de Naipes',
              })}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Selector de baraja */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-black/35 border border-white/15">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setDeckStyle('espanola');
                  if (mode === 'probabilidad' || mode === 'enteros') {
                    loadNewRoundForMode(mode, 'espanola');
                  }
                }}
                className={`min-h-[32px] px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer ${
                  deckStyle === 'espanola' ? 'bg-amber-400 text-slate-950' : 'text-white/80 hover:text-white'
                }`}
              >
                <span className="sm:hidden">Esp</span>
                <span className="hidden sm:inline">Baraja Española</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setDeckStyle('francesa');
                  if (mode === 'probabilidad' || mode === 'enteros') {
                    loadNewRoundForMode(mode, 'francesa');
                  }
                }}
                className={`min-h-[32px] px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer ${
                  deckStyle === 'francesa' ? 'bg-amber-400 text-slate-950' : 'text-white/80 hover:text-white'
                }`}
              >
                <span className="sm:hidden">Fra</span>
                <span className="hidden sm:inline">Baraja Francesa</span>
              </button>
            </div>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-black/35 border border-white/15">
              <button
                type="button"
                onClick={() => setFeltTheme('green')}
                aria-label="Tapete verde"
                className={`min-h-[32px] px-2 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer ${
                  feltTheme === 'green' ? 'bg-emerald-500 text-slate-950' : 'text-white/75 hover:text-white'
                }`}
              >
                <span className="sm:hidden">V</span>
                <span className="hidden sm:inline">Verde</span>
              </button>
              <button
                type="button"
                onClick={() => setFeltTheme('blue')}
                aria-label="Tapete azul"
                className={`min-h-[32px] px-2 py-1 rounded-md text-[11px] sm:text-xs font-bold whitespace-nowrap cursor-pointer ${
                  feltTheme === 'blue' ? 'bg-sky-400 text-slate-950' : 'text-white/75 hover:text-white'
                }`}
              >
                <span className="sm:hidden">A</span>
                <span className="hidden sm:inline">Azul</span>
              </button>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-black/30 border border-white/15 text-[11px] sm:text-xs font-black font-mono tabular-nums whitespace-nowrap">
              {score}/{TOTAL_ROUNDS}
            </div>

            <button
              type="button"
              onClick={handleResetSession}
              title="Reiniciar"
              aria-label="Reiniciar"
              className="min-h-[34px] min-w-[34px] px-2 sm:px-3 py-1 rounded-lg bg-black/35 hover:bg-black/55 border border-white/20 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          </div>
        </div>

        {/* Selector de modalidad en 1 sola línea */}
        <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/15 w-full sm:w-fit">
          {modeTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleModeSwitch(tab.id)}
              className={`min-h-[34px] px-1.5 sm:px-3.5 py-1 rounded-lg text-[11px] sm:text-xs font-black transition-colors whitespace-nowrap truncate cursor-pointer ${
                mode === tab.id
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab.id === 'enteros' ? (
                <>
                  <span className="sm:hidden">+/−</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : tab.id === 'probabilidad' ? (
                <>
                  <span className="sm:hidden">Prob.</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              ) : (
                tab.label
              )}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENIDO CENTRAL ADAPTADO AL VIEWPORT */}
      <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 sm:gap-4">
        {mode === 'suma_objetivo' && (
          <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 sm:gap-4">
            <div className="flex items-center justify-between gap-2.5 bg-black/25 rounded-2xl p-2.5 sm:p-4 border border-white/10">
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-wider">
                  Escoba · Meta {sumaRound.targetSum}
                </div>
                <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                  Tu carta (<strong className="font-mono text-amber-300">{sumaRound.handCard.value}</strong>) + tapete ={' '}
                  <strong className="font-mono text-emerald-300">{sumaRound.targetSum}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <PlayingCard
                  deckStyle={deckStyle}
                  suit={sumaRound.handCard.suit}
                  rank={sumaRound.handCard.rank}
                  size="sm"
                  selected={true}
                />
                <div className="px-2.5 py-1.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-black/40 border border-amber-300/40 text-center min-w-[66px] sm:min-w-[96px]">
                  <span className="text-[10px] sm:text-[11px] font-bold text-amber-200 block">Suma</span>
                  <span
                    className={`text-xl sm:text-3xl font-black font-mono tabular-nums ${
                      currentSumaTotal === sumaRound.targetSum
                        ? 'text-emerald-300'
                        : currentSumaTotal > sumaRound.targetSum
                        ? 'text-rose-300'
                        : 'text-white'
                    }`}
                  >
                    {currentSumaTotal}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-nowrap sm:flex-wrap items-center justify-center gap-1.5 sm:gap-5 py-1">
              {sumaRound.tableCards.map((card, idx) => {
                const isSel = selectedTableIds.includes(card.id);
                return (
                  <PlayingCard
                    key={card.id}
                    deckStyle={deckStyle}
                    suit={card.suit}
                    rank={card.rank}
                    size={cardSize}
                    selected={isSel}
                    disabled={roundChecked}
                    dealDelayMs={idx * 50}
                    onClick={() => {
                      gameAudio.playPop();
                      setSelectedTableIds((prev) =>
                        prev.includes(card.id) ? prev.filter((id) => id !== card.id) : [...prev, card.id]
                      );
                    }}
                  />
                );
              })}
            </div>

            {!roundChecked && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={selectedTableIds.length === 0}
                  onClick={checkSuma}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-2 rounded-xl sm:rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Comprobar Baza ({currentSumaTotal} / {sumaRound.targetSum})</span>
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'series' && (
          <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 sm:gap-4">
            <div className="bg-black/25 rounded-xl sm:rounded-2xl px-3 py-2 sm:p-4 border border-white/10">
              <div className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-wider">
                Escalera Numérica ({seriesRound.stepLabel})
              </div>
              <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                Elige en tu mano el naipe que falta boca abajo en la serie:
              </p>
            </div>

            {/* Serie sobre el tapete en 1 fila */}
            <div className="flex flex-nowrap sm:flex-wrap items-center justify-center gap-1.5 sm:gap-4 py-1">
              {seriesRound.sequence.map((card, idx) => {
                if (!card) {
                  return (
                    <PlayingCard
                      key={`hole_${idx}`}
                      deckStyle={deckStyle}
                      suit={seriesRound.correctCard.suit}
                      rank={seriesRound.correctCard.rank}
                      faceDown={!roundChecked}
                      size="md"
                      selected={roundChecked}
                      ariaLabel={roundChecked ? `Carta revelada ${seriesRound.correctCard.value}` : 'Carta oculta de la serie'}
                    />
                  );
                }
                return (
                  <PlayingCard
                    key={card.id}
                    deckStyle={deckStyle}
                    suit={card.suit}
                    rank={card.rank}
                    size="md"
                    dealDelayMs={idx * 45}
                  />
                );
              })}
            </div>

            {/* Opciones en la mano del alumno en 1 fila */}
            <div className="space-y-1.5 pt-1.5 border-t border-white/15">
              <span className="text-[11px] sm:text-xs font-bold text-white/85 block text-center">
                Tu mano · Toca la carta correcta:
              </span>
              <div className="flex flex-nowrap sm:flex-wrap items-end justify-center gap-2 sm:gap-5 pt-1">
                {seriesRound.choices.map((card, idx) => (
                  <PlayingCard
                    key={card.id}
                    deckStyle={deckStyle}
                    suit={card.suit}
                    rank={card.rank}
                    size={cardSize}
                    selected={pickedSeriesId === card.id}
                    disabled={roundChecked}
                    dealDelayMs={idx * 50}
                    fanAngleDeg={activeCycle === 1 ? 0 : (idx - 1.5) * 4}
                    onClick={() => handlePickSeries(card)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === 'probabilidad' && (
          <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 sm:gap-4">
            <div className="bg-black/25 rounded-xl sm:rounded-2xl px-3 py-2 sm:p-4 border border-white/10">
              <div className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-wider">
                Probabilidad con Mazo Visible
              </div>
              <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug mt-0.5">{probRound.question}</p>
            </div>

            <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-6 py-1">
              {/* Cartas visibles en el mazo/urna */}
              <div className="flex-1 min-w-0 space-y-1 text-center">
                <span className="text-[10px] sm:text-xs font-bold text-white/80 block">
                  Mazo ({probRound.urnCards.length})
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
                  {probRound.urnCards.map((c, idx) => (
                    <PlayingCard
                      key={c.id}
                      deckStyle={deckStyle}
                      suit={c.suit}
                      rank={c.rank}
                      size="sm"
                      dealDelayMs={idx * 40}
                    />
                  ))}
                </div>
              </div>

              {/* Carta misteriosa boca abajo */}
              <div className="flex flex-col items-center gap-1 bg-black/25 px-2.5 py-2 sm:px-5 sm:py-4 rounded-xl sm:rounded-2xl border border-white/15 shrink-0">
                <span className="text-[10px] sm:text-xs font-bold text-amber-200">Extraída</span>
                <PlayingCard
                  deckStyle={deckStyle}
                  suit={probRound.mysteryCard.suit}
                  rank={probRound.mysteryCard.rank}
                  faceDown={!mysteryFlipped}
                  size="sm"
                  selected={mysteryFlipped}
                />
                <span className="text-[10px] font-bold text-white/75 text-center max-w-[76px] sm:max-w-none truncate">
                  {mysteryFlipped
                    ? `${probRound.mysteryCard.rank} ${SUIT_META[probRound.mysteryCard.suit].labelEs}`
                    : 'Voltea'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto w-full">
              {probRound.options.map((opt, idx) => {
                const isCorrect = idx === probRound.correctIndex;
                const isPicked = pickedProbIdx === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={roundChecked}
                    onClick={() => handlePickProb(idx)}
                    className={`min-h-[44px] sm:min-h-[48px] px-3 py-2 rounded-xl sm:rounded-2xl border-2 text-xs sm:text-sm font-black transition-all cursor-pointer ${
                      roundChecked
                        ? isCorrect
                          ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                          : isPicked
                          ? 'bg-rose-500 text-white border-rose-200'
                          : 'bg-black/30 text-white/50 border-white/10'
                        : 'bg-white text-slate-950 border-slate-200 hover:bg-amber-300'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {mode === 'enteros' && (
          <div className="flex-1 min-h-0 flex flex-col justify-evenly gap-2 sm:gap-4">
            <div className="flex items-center justify-between gap-2.5 bg-black/25 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 border border-white/10">
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-wider">
                  Enteros · Rojo (+) · Negro (−)
                </div>
                <p className="text-xs sm:text-sm font-semibold text-white/95 leading-snug">
                  Elige <strong className="text-amber-300">2 naipes</strong> que sumen{' '}
                  <strong className="font-mono text-emerald-300 text-sm sm:text-base">
                    {enterosRound.target > 0 ? `+${enterosRound.target}` : enterosRound.target}
                  </strong>
                </p>
              </div>
              <div className="px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-black/40 border border-amber-300/40 text-center shrink-0 min-w-[78px] sm:min-w-[110px]">
                <span className="text-[10px] sm:text-[11px] font-bold text-amber-200 block">
                  Suma ({pickedEnteroIds.length}/2)
                </span>
                <span className="text-xl sm:text-2xl font-black font-mono tabular-nums text-white">
                  {pickedEnteroIds.length === 0
                    ? '—'
                    : currentEnterosSum > 0
                    ? `+${currentEnterosSum}`
                    : currentEnterosSum}
                </span>
              </div>
            </div>

            <div className="flex flex-nowrap sm:flex-wrap items-end justify-center gap-2 sm:gap-5 py-1">
              {enterosRound.handCards.map((card, idx) => (
                <PlayingCard
                  key={card.id}
                  deckStyle={deckStyle}
                  suit={card.suit}
                  rank={card.rank}
                  customCornerLabel={card.customCornerLabel}
                  size={cardSize}
                  selected={pickedEnteroIds.includes(card.id)}
                  disabled={roundChecked}
                  dealDelayMs={idx * 50}
                  fanAngleDeg={activeCycle === 1 ? 0 : (idx - 1.5) * 4}
                  onClick={() => toggleEnteroCard(card.id)}
                />
              ))}
            </div>

            {!roundChecked && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={pickedEnteroIds.length !== 2}
                  onClick={checkEnteros}
                  className="w-full sm:w-auto min-h-[44px] px-6 py-2 rounded-xl sm:rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Comprobar Pareja</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Feedback y avance de ronda compacto */}
      {feedback && (
        <div
          className={`shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-xl sm:rounded-2xl px-3 py-2 border text-xs sm:text-sm font-bold ${
            feedback.ok
              ? 'bg-emerald-500/20 border-emerald-300/60 text-emerald-100'
              : 'bg-rose-500/20 border-rose-300/60 text-rose-100'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="leading-snug">{feedback.msg}</span>
          </div>
          {!finished ? (
            <button
              type="button"
              onClick={handleNextRound}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shrink-0 whitespace-nowrap"
            >
              Siguiente →
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 text-amber-200 font-black shrink-0">
              <Trophy className="w-4 h-4" />
              <span>{score}/{TOTAL_ROUNDS}</span>
              <button
                type="button"
                onClick={handleResetSession}
                className="min-h-[36px] px-3 py-1 rounded-xl bg-white text-slate-950 text-xs font-black cursor-pointer whitespace-nowrap"
              >
                Repetir
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
