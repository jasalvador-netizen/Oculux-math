import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Trophy, Cpu } from 'lucide-react';
import type { El99Config, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { formatNumberLocale, useTranslation } from '../../../i18n';
import { useOculuxBridgeOptional } from '../../../context/OculuxContextBridge';
import { PlayingCard } from './cards/PlayingCard';
import {
  SPANISH_SUITS,
  type CardRank,
  type CardSuit,
  type DeckStyle,
} from './cards/cardTypes';

interface El99CardGameProps {
  config: El99Config;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

interface CardItem {
  id: string;
  rawNumber?: number;
  delta: number; // suma al pozo (0 si es pasar/invertir)
  kind: 'numero' | 'especial';
  special?: 'invertir' | 'pasar';
  suit: CardSuit;
  rank: CardRank;
}

type El99LogState =
  | { kind: 'dealing' }
  | { kind: 'roundStart'; round: number; limit: number }
  | { kind: 'playerBust'; cardLabel: CardItem; nextPool: number; limit: number }
  | { kind: 'playerPlay'; cardLabel: CardItem; nextPool: number; isSpecial: boolean }
  | { kind: 'botBust'; cardLabel: CardItem; nextPool: number; limit: number }
  | { kind: 'botPlay'; cardLabel: CardItem; nextPool: number; isSpecial: boolean };

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function createDeck(config: El99Config): CardItem[] {
  const deck: CardItem[] = [];
  const baseNums =
    config.metaLimite <= 20
      ? [1, 2, 3, 4, 5, 6]
      : [1, 2, 3, 4, 5, 6, 7, 8, 9];

  let uid = 0;
  for (let rep = 0; rep < 4; rep++) {
    const suit = SPANISH_SUITS[rep % SPANISH_SUITS.length];
    for (const n of baseNums) {
      deck.push({
        id: `c_${uid++}`,
        rawNumber: n,
        delta: n,
        kind: 'numero',
        suit,
        rank: n as CardRank,
      });
    }
  }

  for (let rep = 0; rep < 2; rep++) {
    const positiveSuit: CardSuit = rep === 0 ? 'oros' : 'copas';
    const negativeSuit: CardSuit = rep === 0 ? 'espadas' : 'bastos';
    for (const esp of config.cartasEspeciales) {
      if (esp === '+10') {
        deck.push({
          id: `c_${uid++}`,
          rawNumber: 10,
          delta: 10,
          kind: 'especial',
          suit: positiveSuit,
          rank: 10,
        });
      }
      if (esp === '-10') {
        deck.push({
          id: `c_${uid++}`,
          rawNumber: -10,
          delta: -10,
          kind: 'especial',
          suit: negativeSuit,
          rank: 12,
        });
      }
      if (esp === '-5') {
        deck.push({
          id: `c_${uid++}`,
          rawNumber: -5,
          delta: -5,
          kind: 'especial',
          suit: negativeSuit,
          rank: 5,
        });
      }
      if (esp === '+2.5') {
        deck.push({
          id: `c_${uid++}`,
          rawNumber: 2.5,
          delta: 2.5,
          kind: 'especial',
          suit: positiveSuit,
          rank: 2,
        });
      }
      if (esp === '-1.5') {
        deck.push({
          id: `c_${uid++}`,
          rawNumber: -1.5,
          delta: -1.5,
          kind: 'especial',
          suit: negativeSuit,
          rank: 1,
        });
      }
      if (esp === 'invertir') {
        deck.push({
          id: `c_${uid++}`,
          delta: 0,
          kind: 'especial',
          special: 'invertir',
          suit: rep === 0 ? 'oros' : 'espadas',
          rank: 11,
        });
      }
      if (esp === 'pasar') {
        deck.push({
          id: `c_${uid++}`,
          delta: 0,
          kind: 'especial',
          special: 'pasar',
          suit: rep === 0 ? 'copas' : 'bastos',
          rank: 12,
        });
      }
    }
  }

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const El99CardGame: React.FC<El99CardGameProps> = ({ config, titulo, onComplete }) => {
  const { locale, t, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const activeCycle = bridge?.activeCycle ?? 2;

  const defaultDeckStyle: DeckStyle = config.modoAvanzado === 'negativos' ? 'francesa' : 'espanola';
  const [deckStyle, setDeckStyle] = useState<DeckStyle>(defaultDeckStyle);
  const [feltTheme, setFeltTheme] = useState<'green' | 'blue'>(activeCycle === 3 ? 'blue' : 'green');

  const [ronda, setRonda] = useState(1);
  const [winsPlayer, setWinsPlayer] = useState(0);
  const [winsBot, setWinsBot] = useState(0);
  const [pool, setPool] = useState(0);
  const [deck, setDeck] = useState<CardItem[]>(() => createDeck(config));
  const [playerHand, setPlayerHand] = useState<CardItem[]>([]);
  const [botHand, setBotHand] = useState<CardItem[]>([]);
  const [lastPlayed, setLastPlayed] = useState<{ card: CardItem; by: 'player' | 'bot' } | null>(null);
  const [turn, setTurn] = useState<'player' | 'bot'>('player');
  const [logState, setLogState] = useState<El99LogState>({ kind: 'dealing' });
  const [roundResult, setRoundResult] = useState<'playing' | 'player_won' | 'bot_won'>('playing');
  const [matchFinished, setMatchFinished] = useState(false);

  useEffect(() => {
    setDeckStyle(config.modoAvanzado === 'negativos' ? 'francesa' : 'espanola');
  }, [config.modoAvanzado]);

  const formatCardLabel = (card: CardItem): string => {
    if (card.special === 'invertir') {
      return pick({ es: 'Invertir', eu: 'Alderantzikatu', ca: 'Invertir', gl: 'Inverter' });
    }
    if (card.special === 'pasar') {
      return pick({ es: 'Pasar', eu: 'Pasatu', ca: 'Passar', gl: 'Pasar' });
    }
    const val = card.rawNumber ?? card.delta;
    const prefix = val > 0 ? '+' : '';
    return `${prefix}${formatNumberLocale(val, locale)}`;
  };

  const getCardVisualProps = (card: CardItem) => {
    if (card.special === 'invertir') {
      return {
        actionBadge: pick({ es: 'Invertir', eu: 'Alderantz.', ca: 'Invertir', gl: 'Inverter' }),
        customCornerLabel: undefined,
      };
    }
    if (card.special === 'pasar') {
      return {
        actionBadge: pick({ es: 'Pasar', eu: 'Pasatu', ca: 'Passar', gl: 'Pasar' }),
        customCornerLabel: undefined,
      };
    }
    if (card.kind === 'especial') {
      const lbl = formatCardLabel(card);
      const isDecimal = !Number.isInteger(card.delta);
      return {
        actionBadge: isDecimal ? undefined : lbl,
        customCornerLabel: isDecimal ? lbl : undefined,
      };
    }
    return {
      actionBadge: undefined,
      customCornerLabel: undefined,
    };
  };

  const renderLog = (): string => {
    switch (logState.kind) {
      case 'dealing':
        return pick({
          es: 'Repartiendo cartas iniciales...',
          eu: 'Hasierako kartak banatzen...',
          ca: 'Repartint cartes inicials...',
          gl: 'Repartindo cartas iniciais...',
        });
      case 'roundStart': {
        const lim = formatNumberLocale(logState.limit, locale);
        return pick({
          es: `Ronda ${logState.round}: empieza tu equipo. Meta sin pasarse: ${lim}.`,
          eu: `${logState.round}. txanda: zure taldea hasten da. Muga pasatu gabe: ${lim}.`,
          ca: `Ronda ${logState.round}: comença el teu equip. Límit sense passar-se: ${lim}.`,
          gl: `Rolda ${logState.round}: comeza o teu equipo. Meta sen pasarse: ${lim}.`,
        });
      }
      case 'playerBust': {
        const lbl = formatCardLabel(logState.cardLabel);
        const np = formatNumberLocale(logState.nextPool, locale);
        const lim = formatNumberLocale(logState.limit, locale);
        return pick({
          es: `Jugaste ${lbl} y el pozo subió a ${np} (> ${lim}). ¡Gana la IA esta ronda!`,
          eu: `${lbl} jokatu zenuen eta potoa ${np}(e)ra igo zen (> ${lim}). AAk irabazi du txanda hau!`,
          ca: `Vas jugar ${lbl} i el pot va pujar a ${np} (> ${lim}). Guanya la IA aquesta ronda!`,
          gl: `Xogaches ${lbl} e o bote subiu a ${np} (> ${lim}). Gaña a IA esta rolda!`,
        });
      }
      case 'playerPlay': {
        const lbl = formatCardLabel(logState.cardLabel);
        const np = formatNumberLocale(logState.nextPool, locale);
        if (logState.isSpecial) {
          return pick({
            es: `Jugaste ${lbl} (pozo se mantiene en ${np}). Turno de la IA.`,
            eu: `${lbl} jokatu zenuen (potoa ${np}(e)an mantentzen da). AAren txanda.`,
            ca: `Vas jugar ${lbl} (el pot es manté en ${np}). Torn de la IA.`,
            gl: `Xogaches ${lbl} (o bote mantense en ${np}). Quenda da IA.`,
          });
        }
        return pick({
          es: `Jugaste ${lbl} → Pozo en ${np}. Turno de la IA.`,
          eu: `${lbl} jokatu zenuen → Potoa ${np}. AAren txanda.`,
          ca: `Vas jugar ${lbl} → Pot a ${np}. Torn de la IA.`,
          gl: `Xogaches ${lbl} → Bote en ${np}. Quenda da IA.`,
        });
      }
      case 'botBust': {
        const lbl = formatCardLabel(logState.cardLabel);
        const np = formatNumberLocale(logState.nextPool, locale);
        const lim = formatNumberLocale(logState.limit, locale);
        return pick({
          es: `La IA jugó ${lbl} y se pasó (${np} > ${lim}). ¡Punto para tu equipo!`,
          eu: `AAk ${lbl} jokatu zuen eta pasatu egin zen (${np} > ${lim}). Puntua zure taldearentzat!`,
          ca: `La IA va jugar ${lbl} i es va passar (${np} > ${lim}). Punt per al teu equip!`,
          gl: `A IA xogou ${lbl} e pasouse (${np} > ${lim}). Punto para o teu equipo!`,
        });
      }
      case 'botPlay': {
        const lbl = formatCardLabel(logState.cardLabel);
        const np = formatNumberLocale(logState.nextPool, locale);
        if (logState.isSpecial) {
          return pick({
            es: `La IA jugó ${lbl} (pozo en ${np}). ¡Tu turno!`,
            eu: `AAk ${lbl} jokatu zuen (potoa ${np}). Zure txanda!`,
            ca: `La IA va jugar ${lbl} (pot a ${np}). El teu torn!`,
            gl: `A IA xogou ${lbl} (bote en ${np}). A túa quenda!`,
          });
        }
        return pick({
          es: `La IA jugó ${lbl} → Pozo en ${np}. ¡Tu turno!`,
          eu: `AAk ${lbl} jokatu zuen → Potoa ${np}. Zure txanda!`,
          ca: `La IA va jugar ${lbl} → Pot a ${np}. El teu torn!`,
          gl: `A IA xogou ${lbl} → Bote en ${np}. A túa quenda!`,
        });
      }
    }
  };

  const dealRound = (nextRoundNum: number) => {
    const fresh = createDeck(config);
    setPlayerHand(fresh.slice(0, 4));
    setBotHand(fresh.slice(4, 8));
    setDeck(fresh.slice(8));
    setLastPlayed(null);
    setPool(0);
    setTurn('player');
    setRoundResult('playing');
    setRonda(nextRoundNum);
    setLogState({ kind: 'roundStart', round: nextRoundNum, limit: config.metaLimite });
  };

  useEffect(() => {
    dealRound(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.metaLimite, titulo]);

  const drawOne = (currentDeck: CardItem[]): { card: CardItem; nextDeck: CardItem[] } => {
    if (currentDeck.length === 0) {
      const reshuffled = createDeck(config);
      return { card: reshuffled[0], nextDeck: reshuffled.slice(1) };
    }
    return { card: currentDeck[0], nextDeck: currentDeck.slice(1) };
  };

  const concludeRound = (winner: 'player' | 'bot', nextLog: El99LogState) => {
    setRoundResult(winner === 'player' ? 'player_won' : 'bot_won');
    setLogState(nextLog);
    const nextP = winner === 'player' ? winsPlayer + 1 : winsPlayer;
    const nextB = winner === 'bot' ? winsBot + 1 : winsBot;
    setWinsPlayer(nextP);
    setWinsBot(nextB);

    if (winner === 'player') {
      gameAudio.playSuccess();
      lanzarConfeti();
    } else {
      gameAudio.playError();
    }

    if (nextP >= config.rondasParaGanar || nextB >= config.rondasParaGanar || ronda >= config.rondasParaGanar * 2 - 1) {
      setMatchFinished(true);
      onComplete({
        aciertos: Math.max(1, nextP * 2 + (nextP >= nextB ? 1 : 0)),
        total: config.rondasParaGanar * 2 + 1,
        errores: nextP < nextB ? ['canjes'] : [],
      });
    }
  };

  const handlePlayerCard = (card: CardItem) => {
    if (turn !== 'player' || roundResult !== 'playing' || matchFinished) return;
    gameAudio.playPop();

    setLastPlayed({ card, by: 'player' });
    const nextPool = round1(pool + card.delta);
    const remainingHand = playerHand.filter((c) => c.id !== card.id);
    const { card: drawn, nextDeck } = drawOne(deck);
    setPlayerHand([...remainingHand, drawn]);
    setDeck(nextDeck);

    if (nextPool > config.metaLimite) {
      concludeRound('bot', { kind: 'playerBust', cardLabel: card, nextPool, limit: config.metaLimite });
      return;
    }

    setPool(nextPool);
    setLogState({
      kind: 'playerPlay',
      cardLabel: card,
      nextPool,
      isSpecial: Boolean(card.special),
    });
    setTurn('bot');
  };

  useEffect(() => {
    if (turn !== 'bot' || roundResult !== 'playing' || matchFinished) return;
    const timer = window.setTimeout(() => {
      if (botHand.length === 0) return;
      const safeCards = botHand.filter((c) => round1(pool + c.delta) <= config.metaLimite);
      let chosen: CardItem;
      if (safeCards.length > 0) {
        const numericPositive = safeCards
          .filter((c) => c.delta > 0)
          .sort((a, b) => b.delta - a.delta);
        if (numericPositive.length > 0 && pool < config.metaLimite - 12) {
          chosen = numericPositive[0];
        } else {
          chosen = safeCards[0];
        }
      } else {
        chosen = botHand[0];
      }

      setLastPlayed({ card: chosen, by: 'bot' });
      const nextPool = round1(pool + chosen.delta);
      const remaining = botHand.filter((c) => c.id !== chosen.id);
      const { card: drawn, nextDeck } = drawOne(deck);
      setBotHand([...remaining, drawn]);
      setDeck(nextDeck);

      if (nextPool > config.metaLimite) {
        concludeRound('player', { kind: 'botBust', cardLabel: chosen, nextPool, limit: config.metaLimite });
        return;
      }

      setPool(nextPool);
      setLogState({
        kind: 'botPlay',
        cardLabel: chosen,
        nextPool,
        isSpecial: Boolean(chosen.special),
      });
      setTurn('player');
    }, 680);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, roundResult, matchFinished, pool, botHand]);

  const poolRatio = Math.max(0, Math.min(100, (pool / config.metaLimite) * 100));
  const fanAngles = [-6, -2, 2, 6];

  return (
    <div
      className={`flex-1 min-h-0 h-full rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 text-white flex flex-col justify-between gap-2 sm:gap-4 border-2 sm:border-4 border-[#5C3A21]/80 ${
        feltTheme === 'green' ? 'oculux-felt-green' : 'oculux-felt-blue'
      }`}
    >
      {/* Cabecera compacta de Mesa y Controles */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-white/15">
        <div className="min-w-0">
          <div className="text-[11px] sm:text-xs font-bold text-amber-200/95 truncate">
            {pick({
              es: `El ${config.metaLimite} · Ronda ${ronda}/${config.rondasParaGanar * 2 - 1}`,
              eu: `${config.metaLimite} jokoa · ${ronda}. txanda`,
              ca: `El ${config.metaLimite} · Ronda ${ronda}`,
              gl: `O ${config.metaLimite} · Rolda ${ronda}`,
            })}
          </div>
          <h3 className="hidden sm:block text-lg font-black font-['Fredoka'] text-white leading-tight truncate">{titulo}</h3>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Selector de Baraja */}
          <div
            role="group"
            aria-label={pick({
              es: 'Tipo de baraja',
              eu: 'Karta sorta mota',
              ca: 'Tipus de baralla',
              gl: 'Tipo de baralla',
            })}
            className="inline-flex items-center p-0.5 rounded-lg bg-black/35 border border-white/15"
          >
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setDeckStyle('espanola');
              }}
              className={`min-h-[32px] px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                deckStyle === 'espanola'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="sm:hidden">Esp</span>
              <span className="hidden sm:inline">
                {pick({ es: 'Baraja Española', eu: 'Espainiarra', ca: 'Baralla Espanyola', gl: 'Baralla Española' })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setDeckStyle('francesa');
              }}
              className={`min-h-[32px] px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                deckStyle === 'francesa'
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="sm:hidden">Fra</span>
              <span className="hidden sm:inline">
                {pick({ es: 'Baraja Francesa', eu: 'Frantsesa', ca: 'Baralla Francesa', gl: 'Baralla Francesa' })}
              </span>
            </button>
          </div>

          {/* Selector de Tapete */}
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

          {/* Marcador limpio y Reiniciar */}
          <div className="px-2.5 py-1 rounded-lg bg-black/30 border border-white/15 text-[11px] sm:text-xs font-black font-mono tabular-nums whitespace-nowrap">
            <span className="text-emerald-300">
              {pick({ es: 'Tú', eu: 'Zu', ca: 'Tu', gl: 'Ti' })} {winsPlayer}
            </span>
            <span className="mx-1 text-white/40">·</span>
            <span className="text-rose-300">
              {pick({ es: 'IA', eu: 'AA', ca: 'IA', gl: 'IA' })} {winsBot}
            </span>
          </div>

          <button
            type="button"
            title={pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}
            aria-label={pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}
            onClick={() => {
              setWinsPlayer(0);
              setWinsBot(0);
              setMatchFinished(false);
              dealRound(1);
            }}
            className="min-h-[34px] min-w-[34px] px-2 sm:px-3 py-1 rounded-lg bg-black/35 hover:bg-black/55 border border-white/20 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
          </button>
        </div>
      </div>

      {/* ZONA RIVAL (Siempre en 1 línea horizontal compacta) */}
      <div className="shrink-0 flex items-center justify-between gap-2 bg-black/20 rounded-xl sm:rounded-2xl px-3 py-1.5 sm:py-2.5 border border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] sm:text-xs font-bold text-white/75 truncate">
              {pick({
                es: `Rival IA · ${botHand.length} cartas`,
                eu: `AA aurkaria · ${botHand.length} karta`,
                ca: `Rival IA · ${botHand.length} cartes`,
                gl: `Rival IA · ${botHand.length} cartas`,
              })}
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate">
              {turn === 'bot' && roundResult === 'playing'
                ? pick({
                    es: 'Eligiendo naipe...',
                    eu: 'Karta aukeratzen...',
                    ca: 'Triant carta...',
                    gl: 'Elixindo naipe...',
                  })
                : pick({
                    es: 'Tu turno en la mesa',
                    eu: 'Zure txanda mahaian',
                    ca: 'El teu torn a la taula',
                    gl: 'A túa quenda na mesa',
                  })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center -space-x-3 py-0.5 shrink-0">
          {botHand.map((card, i) => (
            <PlayingCard
              key={card.id}
              deckStyle={deckStyle}
              suit={card.suit}
              rank={card.rank}
              faceDown={true}
              size="xs"
              fanAngleDeg={(i - 1.5) * 4}
            />
          ))}
        </div>
      </div>

      {/* ZONA CENTRAL: MAZO + POZO + ÚLTIMA CARTA (3 columnas incluso en móvil) */}
      <div className="flex-1 min-h-0 grid grid-cols-3 gap-2 sm:gap-5 items-center py-1">
        {/* Mazo de robo apilado */}
        <div className="flex flex-col items-center gap-1">
          <div className="relative">
            {deck.length > 4 && (
              <div className="absolute top-1 left-1 w-[52px] sm:w-20 md:w-24 aspect-[5/7] rounded-[10px] sm:rounded-[12px] bg-[#0B1D39] border border-amber-300/40 shadow-md pointer-events-none" />
            )}
            {deck.length > 1 && (
              <div className="absolute top-0.5 left-0.5 w-[52px] sm:w-20 md:w-24 aspect-[5/7] rounded-[10px] sm:rounded-[12px] bg-[#132C57] border border-amber-300/50 shadow-md pointer-events-none" />
            )}
            <PlayingCard
              deckStyle={deckStyle}
              suit="oros"
              rank={1}
              faceDown={true}
              size="sm"
              ariaLabel={`Mazo de robo con ${deck.length} cartas`}
            />
          </div>
          <span className="text-[10px] sm:text-xs font-bold text-white/85 font-mono tabular-nums">
            {pick({ es: 'Mazo', eu: 'Sorta', ca: 'Pila', gl: 'Mazo' })}: {deck.length}
          </span>
        </div>

        {/* Marcador central del pozo */}
        <div className="flex flex-col items-center justify-center text-center bg-black/30 border-2 border-amber-300/45 rounded-xl sm:rounded-2xl px-2 py-2.5 sm:px-5 sm:py-4 shadow-inner">
          <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-200 leading-tight">
            {t('games.el99.total')} · {config.metaLimite}
          </span>
          <div
            className={`text-3xl sm:text-5xl font-black font-mono tabular-nums mt-0.5 leading-none ${
              pool >= config.metaLimite - 10 ? 'text-amber-300' : 'text-white'
            }`}
          >
            {formatNumberLocale(pool, locale)}
          </div>
          <div className="w-full h-1.5 sm:h-2 rounded-full bg-black/40 overflow-hidden mt-2 border border-white/10">
            <div
              className={`h-full transition-all duration-300 ${
                poolRatio >= 88 ? 'bg-rose-400' : poolRatio >= 65 ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${poolRatio}%` }}
            />
          </div>
          {roundResult !== 'playing' && !matchFinished && (
            <button
              type="button"
              onClick={() => dealRound(ronda + 1)}
              className="mt-2 min-h-[36px] px-2.5 sm:px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] sm:text-xs cursor-pointer shadow whitespace-nowrap"
            >
              {pick({
                es: 'Siguiente →',
                eu: 'Hurrengoa →',
                ca: 'Següent →',
                gl: 'Seguinte →',
              })}
            </button>
          )}
          {matchFinished && (
            <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-400/20 border border-emerald-300/50 text-emerald-100 text-[10px] sm:text-xs font-black">
              <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>
                {winsPlayer >= winsBot
                  ? pick({
                      es: '¡Ganada!',
                      eu: 'Irabazita!',
                      ca: 'Guanyada!',
                      gl: 'Gañada!',
                    })
                  : pick({
                      es: 'Completada',
                      eu: 'Osatuta',
                      ca: 'Completada',
                      gl: 'Completada',
                    })}
              </span>
            </div>
          )}
        </div>

        {/* Carta jugada en el centro */}
        <div className="flex flex-col items-center gap-1">
          {lastPlayed ? (
            <>
              <PlayingCard
                key={`${lastPlayed.card.id}_${pool}_${ronda}`}
                deckStyle={deckStyle}
                suit={lastPlayed.card.suit}
                rank={lastPlayed.card.rank}
                size="sm"
                {...getCardVisualProps(lastPlayed.card)}
              />
              <span className="text-[10px] sm:text-xs font-bold text-white/90 text-center">
                {lastPlayed.by === 'player'
                  ? pick({ es: 'Tuya', eu: 'Zurea', ca: 'Teva', gl: 'Túa' })
                  : pick({ es: 'De la IA', eu: 'AArena', ca: 'De la IA', gl: 'Da IA' })}
              </span>
            </>
          ) : (
            <div className="w-[52px] sm:w-20 md:w-24 aspect-[5/7] rounded-[10px] sm:rounded-[14px] border-2 border-dashed border-white/25 bg-black/15 flex items-center justify-center text-center p-1">
              <span className="text-[9px] sm:text-[11px] font-bold text-white/65">
                {pick({ es: 'Vacía', eu: 'Hutsa', ca: 'Buida', gl: 'Baleira' })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MANO DEL ALUMNO SOBRE EL TAPETE (1 fila horizontal) */}
      <div className="shrink-0 space-y-1.5 pt-1.5 border-t border-white/15">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs font-bold text-white/90">
          <span className="truncate">
            {t('games.el99.yourHand')} ·{' '}
            {pick({
              es: `sin pasar de ${config.metaLimite}`,
              eu: `${config.metaLimite} gainditu gabe`,
              ca: `sense passar de ${config.metaLimite}`,
              gl: `sen pasar de ${config.metaLimite}`,
            })}
          </span>
          {config.modoAvanzado === 'negativos' && deckStyle === 'francesa' && (
            <span className="text-amber-200 text-[10px] sm:text-xs">
              {pick({
                es: 'Rojo + · Negro −',
                eu: 'Gorria + · Beltza −',
                ca: 'Vermell + · Negre −',
                gl: 'Vermello + · Negro −',
              })}
            </span>
          )}
        </div>

        <div className="flex flex-nowrap sm:flex-wrap items-end justify-center gap-1.5 sm:gap-4 pt-1 pb-0.5">
          {playerHand.map((card, idx) => {
            const predicted = round1(pool + card.delta);
            const wouldBust = predicted > config.metaLimite;
            const visualProps = getCardVisualProps(card);
            return (
              <PlayingCard
                key={card.id}
                deckStyle={deckStyle}
                suit={card.suit}
                rank={card.rank}
                size={activeCycle === 1 ? 'lg' : 'md'}
                disabled={turn !== 'player' || roundResult !== 'playing' || matchFinished}
                dimmed={wouldBust}
                warningLabel={
                  wouldBust
                    ? pick({ es: 'Se pasa', eu: 'Pasatzen da', ca: 'Es passa', gl: 'Pásase' })
                    : undefined
                }
                subLabel={`→ ${formatNumberLocale(predicted, locale)}`}
                dealDelayMs={idx * 55}
                fanAngleDeg={activeCycle === 1 ? 0 : fanAngles[idx] ?? 0}
                onClick={() => handlePlayerCard(card)}
                ariaLabel={`${formatCardLabel(card)} — pozo resultante ${formatNumberLocale(predicted, locale)}`}
                {...visualProps}
              />
            );
          })}
        </div>
      </div>

      {/* Registro claro de la jugada */}
      <div className="shrink-0 flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-white bg-black/30 border border-white/15 rounded-xl px-3 py-2">
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
        <span className="line-clamp-2 leading-snug">{renderLog()}</span>
      </div>
    </div>
  );
};
