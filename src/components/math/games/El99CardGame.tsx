import React, { useState, useEffect } from 'react';
import { RotateCcw, Sparkles, Trophy, Cpu } from 'lucide-react';
import type { El99Config, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { formatNumberLocale, useTranslation } from '../../../i18n';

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
    for (const n of baseNums) {
      deck.push({ id: `c_${uid++}`, rawNumber: n, delta: n, kind: 'numero' });
    }
  }

  for (let rep = 0; rep < 2; rep++) {
    for (const esp of config.cartasEspeciales) {
      if (esp === '+10') deck.push({ id: `c_${uid++}`, rawNumber: 10, delta: 10, kind: 'especial' });
      if (esp === '-10') deck.push({ id: `c_${uid++}`, rawNumber: -10, delta: -10, kind: 'especial' });
      if (esp === '-5') deck.push({ id: `c_${uid++}`, rawNumber: -5, delta: -5, kind: 'especial' });
      if (esp === '+2.5') deck.push({ id: `c_${uid++}`, rawNumber: 2.5, delta: 2.5, kind: 'especial' });
      if (esp === '-1.5') deck.push({ id: `c_${uid++}`, rawNumber: -1.5, delta: -1.5, kind: 'especial' });
      if (esp === 'invertir')
        deck.push({ id: `c_${uid++}`, delta: 0, kind: 'especial', special: 'invertir' });
      if (esp === 'pasar')
        deck.push({ id: `c_${uid++}`, delta: 0, kind: 'especial', special: 'pasar' });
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
  const [ronda, setRonda] = useState(1);
  const [winsPlayer, setWinsPlayer] = useState(0);
  const [winsBot, setWinsBot] = useState(0);
  const [pool, setPool] = useState(0);
  const [deck, setDeck] = useState<CardItem[]>(() => createDeck(config));
  const [playerHand, setPlayerHand] = useState<CardItem[]>([]);
  const [botHand, setBotHand] = useState<CardItem[]>([]);
  const [turn, setTurn] = useState<'player' | 'bot'>('player');
  const [logState, setLogState] = useState<El99LogState>({ kind: 'dealing' });
  const [roundResult, setRoundResult] = useState<'playing' | 'player_won' | 'bot_won'>('playing');
  const [matchFinished, setMatchFinished] = useState(false);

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
    }, 620);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, roundResult, matchFinished, pool, botHand]);

  return (
    <div className="bg-slate-900 border border-indigo-500/40 rounded-3xl p-5 sm:p-6 text-white space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-indigo-300">
            {pick({
              es: `El ${config.metaLimite} · Ronda ${ronda} (A ganar ${config.rondasParaGanar})`,
              eu: `${config.metaLimite} jokoa · ${ronda}. txanda (${config.rondasParaGanar} irabaztera)`,
              ca: `El ${config.metaLimite} · Ronda ${ronda} (A guanyar ${config.rondasParaGanar})`,
              gl: `O ${config.metaLimite} · Rolda ${ronda} (A gañar ${config.rondasParaGanar})`,
            })}
          </span>
          <h3 className="text-xl font-black font-['Fredoka'] text-white">{titulo}</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-black tabular-nums text-emerald-200">
            {pick({ es: 'Tú', eu: 'Zu', ca: 'Tu', gl: 'Ti' })}: {winsPlayer}
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs font-black tabular-nums text-rose-200">
            {pick({ es: 'IA', eu: 'AA', ca: 'IA', gl: 'IA' })}: {winsBot}
          </div>
          <button
            type="button"
            onClick={() => {
              setWinsPlayer(0);
              setWinsBot(0);
              setMatchFinished(false);
              dealRound(1);
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
          </button>
        </div>
      </div>

      {/* Zona central: Pozo acumulado y rival IA */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-950/80 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center">
            <Cpu className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400">
              {pick({
                es: `Rival IA (${botHand.length} cartas)`,
                eu: `AA aurkaria (${botHand.length} karta)`,
                ca: `Rival IA (${botHand.length} cartes)`,
                gl: `Rival IA (${botHand.length} cartas)`,
              })}
            </div>
            <div className="text-sm font-black text-white">
              {turn === 'bot' && roundResult === 'playing'
                ? pick({
                    es: 'Calculando jugada...',
                    eu: 'Jokaldia kalkulatzen...',
                    ca: 'Calculant jugada...',
                    gl: 'Calculando xogada...',
                  })
                : pick({
                    es: 'Esperando tu turno',
                    eu: 'Zure txandaren zain',
                    ca: 'Esperant el teu torn',
                    gl: 'Agardando a túa quenda',
                  })}
            </div>
          </div>
        </div>

        <div className="text-center py-2 px-4 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-400/50">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
            {t('games.el99.total')} ({pick({ es: `Límite ${config.metaLimite}`, eu: `Muga ${config.metaLimite}`, ca: `Límit ${config.metaLimite}`, gl: `Límite ${config.metaLimite}` })})
          </span>
          <div
            className={`text-4xl font-black font-mono tabular-nums mt-1 ${
              pool >= config.metaLimite - 10 ? 'text-rose-400' : 'text-white'
            }`}
          >
            {formatNumberLocale(pool, locale)}
          </div>
        </div>

        <div className="text-right">
          {roundResult !== 'playing' && !matchFinished && (
            <button
              type="button"
              onClick={() => dealRound(ronda + 1)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
            >
              {pick({
                es: 'Siguiente Ronda →',
                eu: 'Hurrengo txanda →',
                ca: 'Següent ronda →',
                gl: 'Seguinte rolda →',
              })}
            </button>
          )}
          {matchFinished && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span>
                {winsPlayer >= winsBot
                  ? pick({
                      es: '¡Partida ganada!',
                      eu: 'Partida irabazita!',
                      ca: 'Partida guanyada!',
                      gl: 'Partida gañada!',
                    })
                  : pick({
                      es: 'Partida completada',
                      eu: 'Partida osatuta',
                      ca: 'Partida completada',
                      gl: 'Partida completada',
                    })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Cartas del alumno */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-300 block">
          {t('games.el99.yourHand')} —{' '}
          {pick({
            es: `elige una carta para sumar al pozo sin superar ${config.metaLimite}:`,
            eu: `aukeratu karta bat potoari gehitzeko ${config.metaLimite} gainditu gabe:`,
            ca: `tria una carta per sumar al pot sense superar ${config.metaLimite}:`,
            gl: `elixe unha carta para sumar ao bote sen superar ${config.metaLimite}:`,
          })}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {playerHand.map((card) => {
            const predicted = round1(pool + card.delta);
            const wouldBust = predicted > config.metaLimite;
            return (
              <button
                key={card.id}
                type="button"
                disabled={turn !== 'player' || roundResult !== 'playing' || matchFinished}
                onClick={() => handlePlayerCard(card)}
                className={`min-h-[92px] rounded-2xl p-3 border-2 text-left transition-all flex flex-col justify-between cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  card.kind === 'especial'
                    ? 'bg-gradient-to-br from-violet-600 to-indigo-700 border-violet-300 hover:scale-[1.03]'
                    : wouldBust
                    ? 'bg-rose-950/60 border-rose-500/50 hover:border-rose-400'
                    : 'bg-white text-slate-950 border-slate-200 hover:border-emerald-400 hover:scale-[1.03]'
                }`}
              >
                <span
                  className={`text-[10px] font-black uppercase ${
                    card.kind === 'especial' ? 'text-violet-200' : wouldBust ? 'text-rose-300' : 'text-slate-500'
                  }`}
                >
                  {card.kind === 'especial'
                    ? pick({ es: 'Especial', eu: 'Berezia', ca: 'Especial', gl: 'Especial' })
                    : pick({ es: 'Numérica', eu: 'Zenbakizkoa', ca: 'Numèrica', gl: 'Numérica' })}
                </span>
                <span className="text-2xl font-black font-mono tabular-nums">{formatCardLabel(card)}</span>
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    card.kind === 'especial' ? 'text-white/80' : wouldBust ? 'text-rose-300' : 'text-slate-600'
                  }`}
                >
                  {pick({ es: 'Pozo', eu: 'Potoa', ca: 'Pot', gl: 'Bote' })} → {formatNumberLocale(predicted, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>{renderLog()}</span>
      </div>
    </div>
  );
};
