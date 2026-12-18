import React, { useState } from 'react';
import { Dices, RotateCcw, CheckCircle2, Sparkles, AlertTriangle, Trophy } from 'lucide-react';
import type { ShutTheBoxConfig, ErrorConceptualTipo } from '../../../data/math/types';
import {
  SHUT_THE_BOX_TILES,
  getShutTheBoxValidMoves,
  findMatchingShutTheBoxMove,
  formatShutBoxMoveText,
  type ShutBoxOp,
  type ShutBoxValidMove,
} from '../../../engine/shutTheBoxRules';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';

interface ShutTheBoxGameProps {
  config: ShutTheBoxConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

type BoxFeedback =
  | { kind: 'start' }
  | { kind: 'rolled'; d1: number; d2: number; movesCount: number }
  | { kind: 'moved'; move: ShutBoxValidMove; remaining: number }
  | { kind: 'invalid'; selected: number[]; d1: number; d2: number }
  | { kind: 'lost'; d1: number; d2: number; openList: number[] }
  | { kind: 'won_round'; round: number; totalRounds: number }
  | { kind: 'won_all' }
  | { kind: 'reset' };

const DiceFace: React.FC<{ value: number }> = ({ value }) => {
  const pips: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const active = pips[value] || [4];
  return (
    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-xl sm:rounded-2xl border-2 border-slate-300 shadow-lg p-1.5 sm:p-2.5 grid grid-cols-3 grid-rows-3 gap-0.5 sm:gap-1 shrink-0">
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="flex items-center justify-center">
          {active.includes(i) && <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-900" />}
        </div>
      ))}
    </div>
  );
};

export const ShutTheBoxGame: React.FC<ShutTheBoxGameProps> = ({ config, titulo, onComplete }) => {
  const { locale, t, pick } = useTranslation();
  const allTiles = [...SHUT_THE_BOX_TILES];
  const totalRounds = Math.max(1, config.rondasObjetivo || 1);

  const [ronda, setRonda] = useState(1);
  const [intentos, setIntentos] = useState(1);
  const [closedTiles, setClosedTiles] = useState<number[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [dice, setDice] = useState<[number, number] | null>(null);
  const [helperOp, setHelperOp] = useState<'auto' | ShutBoxOp>('auto');
  const [rondasCompletadas, setRondasCompletadas] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [lostRoll, setLostRoll] = useState(false);
  const [boxWon, setBoxWon] = useState(false);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<BoxFeedback>({ kind: 'start' });

  const openTiles = allTiles.filter((num) => !closedTiles.includes(num));
  const allowedArithOps =
    config.permitirOperaciones && config.permitirOperaciones.length > 0
      ? config.permitirOperaciones
      : (['+', '-', '×', '÷'] as const);
  const allowedMovesOps: ShutBoxOp[] = ['nada', ...allowedArithOps];
  const hasMultDiv = allowedArithOps.includes('×') || allowedArithOps.includes('÷');
  const opsCompact = allowedArithOps.map((op) => (op === '-' ? '−' : op)).join(', ');

  const renderFeedback = (): string => {
    switch (feedback.kind) {
      case 'start':
        return pick({
          es: `Tira los 2 dados e intenta cerrar todos los números del 1 al 9 usando ${hasMultDiv ? 'suma (+), resta (−), multiplicación (×), división (÷)' : 'suma (+), resta (−)'} o los dos dados sin operar.`,
          eu: `Bota 2 dadoak eta saiatu 1etik 9ra bitarteko zenbaki guztiak ixten (${opsCompact} edo bi dadoak eragiketarik gabe erabiliz).`,
          ca: `Llança els 2 daus i intenta tancar tots els números de l’1 al 9 fent servir ${hasMultDiv ? 'suma (+), resta (−), multiplicació (×), divisió (÷)' : 'suma (+), resta (−)'} o els dos daus sense operar.`,
          gl: `Lanza os 2 dados e intenta pechar todos os números do 1 ao 9 usando ${hasMultDiv ? 'suma (+), resta (−), multiplicación (×), división (÷)' : 'suma (+), resta (−)'} ou os dous dados sen operar.`,
        });
      case 'rolled':
        return pick({
          es: `Has sacado ${feedback.d1} y ${feedback.d2}. Selecciona en el tablero lo que quieras cerrar (los dos dados sueltos o el resultado de ${opsCompact}).`,
          eu: `${feedback.d1} eta ${feedback.d2} atera dituzu. Hautatu taulan itxi nahi duzuna (bi dadoak soltean edo ${opsCompact} eragiketen emaitza).`,
          ca: `Has tret ${feedback.d1} i ${feedback.d2}. Selecciona al tauler el que vulguis tancar (els dos daus sols o el resultat de ${opsCompact}).`,
          gl: `Sacaches ${feedback.d1} e ${feedback.d2}. Selecciona no taboleiro o que queiras pechar (os dous dados soltos ou o resultado de ${opsCompact}).`,
        });
      case 'moved': {
        const moveText = formatShutBoxMoveText(feedback.move, locale);
        return pick({
          es: `¡Bien! Has cerrado ${moveText}. Quedan ${feedback.remaining} números abiertos. Tira los dados otra vez.`,
          eu: `Ondo! ${moveText} itxi duzu. ${feedback.remaining} zenbaki ireki geratzen dira. Bota dadoak berriro.`,
          ca: `Molt bé! Has tancat ${moveText}. Queden ${feedback.remaining} números oberts. Torna a llançar els daus.`,
          gl: `Ben! Pechaches ${moveText}. Quedan ${feedback.remaining} números abertos. Tira os dados outra vez.`,
        });
      }
      case 'invalid':
        return pick({
          es: `Con los dados ${feedback.d1} y ${feedback.d2} no puedes cerrar [${feedback.selected.join(', ')}]. Prueba con ${opsCompact} o cerrando ambos dados si están abiertos.`,
          eu: `${feedback.d1} eta ${feedback.d2} dadoekin ezin duzu [${feedback.selected.join(', ')}] itxi. Saiatu ${opsCompact} edo bi dadoak irekita badaude biak ixten.`,
          ca: `Amb els daus ${feedback.d1} i ${feedback.d2} no pots tancar [${feedback.selected.join(', ')}]. Prova amb ${opsCompact} o tancant tots dos daus si són oberts.`,
          gl: `Cos dados ${feedback.d1} e ${feedback.d2} non podes pechar [${feedback.selected.join(', ')}]. Proba con ${opsCompact} ou pechando ambos dados se están abertos.`,
        });
      case 'lost':
        return pick({
          es: `¡Tirada imposible! Con ${feedback.d1} y ${feedback.d2} no puedes cerrar ninguno de los números abiertos (${feedback.openList.join(', ')}). Pierdes la partida y vuelves a empezar.`,
          eu: `Jaurtiketa ezinezkoa! ${feedback.d1} eta ${feedback.d2} dadoekin ezin duzu irekitako zenbakietako bat bera ere itxi (${feedback.openList.join(', ')}). Partida galdu duzu eta berriro hasiko zara.`,
          ca: `Tirada impossible! Amb ${feedback.d1} i ${feedback.d2} no pots tancar cap dels números oberts (${feedback.openList.join(', ')}). Perds la partida i tornes a començar.`,
          gl: `Tirada imposible! Con ${feedback.d1} e ${feedback.d2} non podes pechar ningún dos números abertos (${feedback.openList.join(', ')}). Perdes a partida e volves comezar.`,
        });
      case 'won_round':
        return pick({
          es: `¡Caja cerrada! Has cerrado todos los números del 1 al 9 (ronda ${feedback.round} de ${feedback.totalRounds}).`,
          eu: `Kutxa itxita! 1etik 9ra bitarteko zenbaki guztiak itxi dituzu (${feedback.round}/${feedback.totalRounds}. txanda).`,
          ca: `Caixa tancada! Has tancat tots els números de l’1 al 9 (ronda ${feedback.round} de ${feedback.totalRounds}).`,
          gl: `Caixa pechada! Pechaches todos os números do 1 ao 9 (rolda ${feedback.round} de ${feedback.totalRounds}).`,
        });
      case 'won_all':
        return t('games.shutTheBox.won');
      case 'reset':
        return pick({
          es: 'Caja reiniciada del 1 al 9. Tira los dados para empezar.',
          eu: 'Kutxa 1etik 9ra berrabiarazita. Bota dadoak hasteko.',
          ca: 'Caixa reiniciada de l’1 al 9. Llança els daus per començar.',
          gl: 'Caixa reiniciada do 1 ao 9. Lanza os dados para comezar.',
        });
    }
  };

  const rollDice = () => {
    if (finished || boxWon || lostRoll) return;
    gameAudio.playPop();
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const nextDice: [number, number] = [d1, d2];
    setDice(nextDice);
    setSelectedTiles([]);
    setHelperOp('auto');

    const validMoves = getShutTheBoxValidMoves(nextDice, openTiles, allowedMovesOps);
    if (validMoves.length === 0) {
      gameAudio.playError();
      setLostRoll(true);
      setFallos((f) => f + 1);
      setFeedback({ kind: 'lost', d1, d2, openList: openTiles });
    } else {
      setLostRoll(false);
      setFeedback({ kind: 'rolled', d1, d2, movesCount: validMoves.length });
    }
  };

  const toggleTile = (num: number) => {
    if (closedTiles.includes(num) || !dice || lostRoll || boxWon || finished) return;
    gameAudio.playPop();
    setSelectedTiles((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
  };

  const handleConfirmSelection = () => {
    if (!dice || selectedTiles.length === 0 || lostRoll || boxWon || finished) return;
    const matched = findMatchingShutTheBoxMove(selectedTiles, dice, openTiles, allowedMovesOps);

    if (matched) {
      gameAudio.playSuccess();
      const nextClosed = [...closedTiles, ...matched.tiles];
      setClosedTiles(nextClosed);
      setSelectedTiles([]);
      setDice(null);
      setHelperOp('auto');

      if (nextClosed.length === allTiles.length) {
        lanzarConfeti();
        const nextRondasOk = rondasCompletadas + 1;
        setRondasCompletadas(nextRondasOk);
        setBoxWon(true);

        if (ronda >= totalRounds) {
          setFinished(true);
          setFeedback({ kind: 'won_all' });
          onComplete({
            aciertos: Math.max(1, totalRounds * 3 - Math.min(totalRounds * 2, fallos)),
            total: totalRounds * 3,
            errores: fallos > 1 ? ['canjes'] : [],
          });
        } else {
          setFeedback({ kind: 'won_round', round: ronda, totalRounds });
        }
      } else {
        setFeedback({
          kind: 'moved',
          move: matched,
          remaining: allTiles.length - nextClosed.length,
        });
      }
    } else {
      gameAudio.playError();
      setFallos((f) => f + 1);
      setFeedback({
        kind: 'invalid',
        selected: [...selectedTiles].sort((a, b) => a - b),
        d1: dice[0],
        d2: dice[1],
      });
    }
  };

  const handleRestartCurrentGame = () => {
    gameAudio.playPop();
    setClosedTiles([]);
    setSelectedTiles([]);
    setDice(null);
    setHelperOp('auto');
    setLostRoll(false);
    setBoxWon(false);
    setIntentos((n) => n + 1);
    setFeedback({ kind: 'reset' });
  };

  const handleNextRound = () => {
    gameAudio.playPop();
    setRonda((r) => r + 1);
    setClosedTiles([]);
    setSelectedTiles([]);
    setDice(null);
    setHelperOp('auto');
    setLostRoll(false);
    setBoxWon(false);
    setFeedback({ kind: 'start' });
  };

  const handleFullReset = () => {
    gameAudio.playPop();
    setRonda(1);
    setIntentos(1);
    setClosedTiles([]);
    setSelectedTiles([]);
    setDice(null);
    setHelperOp('auto');
    setRondasCompletadas(0);
    setFallos(0);
    setLostRoll(false);
    setBoxWon(false);
    setFinished(false);
    setFeedback({ kind: 'reset' });
  };

  const sortedSelected = [...selectedTiles].sort((a, b) => a - b);

  const getHelperPreview = (): string | null => {
    if (!dice || helperOp === 'auto') return null;
    const [d1, d2] = dice;
    const a = Math.max(d1, d2);
    const b = Math.min(d1, d2);
    switch (helperOp) {
      case 'nada':
        return d1 === d2
          ? pick({
              es: `Dados iguales (${d1} y ${d2}): no hay dos fichas iguales en la caja.`,
              eu: `Dado berdinak (${d1} eta ${d2}): kutxan ez dago bi fitxa berdinik.`,
              ca: `Daus iguals (${d1} i ${d2}): no hi ha dues fitxes iguals a la caixa.`,
              gl: `Dados iguais (${d1} e ${d2}): non hai dúas fichas iguais na caixa.`,
            })
          : pick({
              es: `Sin operar: selecciona los dos dados (${b} y ${a}).`,
              eu: `Eragiketarik gabe: hautatu bi dadoak (${b} eta ${a}).`,
              ca: `Sense operar: selecciona els dos daus (${b} i ${a}).`,
              gl: `Sen operar: selecciona os dous dados (${b} e ${a}).`,
            });
      case '+':
        return `${a} + ${b} = ?`;
      case '-':
        return `${a} − ${b} = ?`;
      case '×':
        return `${a} × ${b} = ?`;
      case '÷':
        return a % b === 0
          ? `${a} ÷ ${b} = ?`
          : pick({
              es: `${a} ÷ ${b} no es una división exacta.`,
              eu: `${a} ÷ ${b} ez da zatiketa zehatza.`,
              ca: `${a} ÷ ${b} no és una divisió exacta.`,
              gl: `${a} ÷ ${b} non é unha división exacta.`,
            });
    }
  };

  const helperPreview = getHelperPreview();

  const opButtons: { id: 'auto' | ShutBoxOp; label: string }[] = (
    [
      { id: 'nada', label: pick({ es: 'Nada (2 dados)', eu: 'Ezer ez (2 dado)', ca: 'Res (2 daus)', gl: 'Nada (2 dados)' }) },
      { id: '+', label: '+' },
      { id: '-', label: '−' },
      { id: '×', label: '×' },
      { id: '÷', label: '÷' },
    ] as { id: 'auto' | ShutBoxOp; label: string }[]
  ).filter((b) => b.id === 'nada' || allowedMovesOps.includes(b.id as ShutBoxOp));

  return (
    <div className="flex-1 min-h-0 h-full bg-slate-900 border border-emerald-500/40 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 text-white flex flex-col justify-between gap-2 sm:gap-4 shadow-xl">
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-emerald-300 block truncate">
            {pick({
              es: `Cierra la Caja (1–9) · Partida ${ronda}/${totalRounds} · Intento ${intentos}`,
              eu: `Itxi Kutxa (1–9) · ${ronda}/${totalRounds}. partida · ${intentos}. saiakera`,
              ca: `Tanca la Caixa (1–9) · Partida ${ronda}/${totalRounds} · Intent ${intentos}`,
              gl: `Pecha a Caixa (1–9) · Partida ${ronda}/${totalRounds} · Intento ${intentos}`,
            })}
          </span>
          <h3 className="hidden sm:block text-lg font-black font-['Fredoka'] text-white truncate">{titulo}</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-[11px] sm:text-xs font-bold tabular-nums whitespace-nowrap">
            {t('games.shutTheBox.remainingTiles')}: <strong className="text-amber-300">{openTiles.length}</strong>/9
          </span>
          <button
            type="button"
            onClick={handleFullReset}
            title={pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}
            aria-label={pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}
            className="min-h-[36px] min-w-[36px] px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
          </button>
        </div>
      </div>

      {/* Tablero del 1 al 9 */}
      <div className="flex-1 min-h-0 flex flex-col justify-center bg-gradient-to-b from-amber-950/60 to-slate-950 border-2 border-amber-500/40 rounded-2xl p-2.5 sm:p-4">
        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2 sm:gap-2.5">
          {allTiles.map((num) => {
            const isClosed = closedTiles.includes(num);
            const isSelected = selectedTiles.includes(num);
            return (
              <button
                key={num}
                type="button"
                disabled={isClosed || !dice || lostRoll || boxWon || finished}
                onClick={() => toggleTile(num)}
                className={`h-12 sm:min-h-[68px] rounded-xl font-black text-xl sm:text-2xl font-mono tabular-nums transition-all border-2 flex flex-col items-center justify-center relative ${
                  isClosed
                    ? 'bg-slate-950/90 border-slate-800 text-slate-500 translate-y-0.5 cursor-not-allowed'
                    : isSelected
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950 -translate-y-0.5 shadow-lg shadow-emerald-500/30 cursor-pointer'
                    : 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-950 shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed'
                }`}
              >
                {isClosed ? (
                  <>
                    <span className="line-through opacity-60">{num}</span>
                    <span className="text-[9px] leading-none text-emerald-400 font-black">✓</span>
                  </>
                ) : (
                  <span>{num}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Banner compacto de victoria/derrota o zona de dados + acciones */}
      {lostRoll ? (
        <div className="shrink-0 bg-rose-950/75 border-2 border-rose-500/70 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm font-black text-rose-200">
                {pick({
                  es: '¡Has perdido! Tirada sin jugada posible',
                  eu: 'Galdu duzu! Aukerarik gabeko jaurtiketa',
                  ca: 'Has perdut! Tirada sense jugada possible',
                  gl: 'Perdiches! Tirada sen xogada posible',
                })}
              </p>
              <p className="text-[11px] sm:text-xs text-rose-100/90 mt-0.5 leading-snug">
                {pick({
                  es: `Ninguna operación (${opsCompact}) ni los dados coinciden con las fichas abiertas.`,
                  eu: `Eragiketarik (${opsCompact}) edo dadoek ez dute bat egiten irekitako fitxekin.`,
                  ca: `Cap operació (${opsCompact}) ni els daus coincideixen amb les fitxes obertes.`,
                  gl: `Ningunha operación (${opsCompact}) nin os dados coinciden coas fichas abertas.`,
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRestartCurrentGame}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {pick({
                es: 'Volver a empezar (1–9)',
                eu: 'Berriro hasi (1–9)',
                ca: 'Tornar a començar (1–9)',
                gl: 'Volver comezar (1–9)',
              })}
            </span>
          </button>
        </div>
      ) : boxWon ? (
        <div className="shrink-0 bg-emerald-950/75 border-2 border-emerald-400/70 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-300 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-black text-emerald-200">
                {pick({
                  es: '¡Enhorabuena! Caja cerrada (1–9)',
                  eu: 'Zorionak! Kutxa osoa itxita (1–9)',
                  ca: 'Enhorabona! Caixa tancada (1–9)',
                  gl: 'Parabéns! Caixa pechada (1–9)',
                })}
              </p>
              <p className="text-[11px] sm:text-xs text-emerald-100/80">
                {finished
                  ? pick({
                      es: 'Has completado todas las partidas de esta misión.',
                      eu: 'Misio honetako partida guztiak osatu dituzu.',
                      ca: 'Has completat totes les partides d’aquesta missió.',
                      gl: 'Completaches todas as partidas desta misión.',
                    })
                  : pick({
                      es: `Ronda ${ronda} ganada. ¡Prepara la siguiente!`,
                      eu: `${ronda}. txanda irabazita. Prestatu hurrengoa!`,
                      ca: `Ronda ${ronda} guanyada. Prepara la següent!`,
                      gl: `Rolda ${ronda} gañada. Prepara a seguinte!`,
                    })}
              </p>
            </div>
          </div>
          {!finished ? (
            <button
              type="button"
              onClick={handleNextRound}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap"
            >
              {pick({
                es: `Siguiente caja (${ronda + 1}/${totalRounds})`,
                eu: `Hurrengo kutxa (${ronda + 1}/${totalRounds})`,
                ca: `Següent caixa (${ronda + 1}/${totalRounds})`,
                gl: `Seguinte caixa (${ronda + 1}/${totalRounds})`,
              })}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFullReset}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap"
            >
              {pick({
                es: 'Jugar otra vez',
                eu: 'Jokatu berriro',
                ca: 'Jugar una altra vegada',
                gl: 'Xogar outra vez',
              })}
            </button>
          )}
        </div>
      ) : (
        /* Zona de dados y manipulación compacta */
        <div className="shrink-0 bg-slate-950/75 border border-slate-800 rounded-2xl p-2.5 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2.5">
            {dice ? (
              <div className="flex items-center gap-2 shrink-0">
                <DiceFace value={dice[0]} />
                <DiceFace value={dice[1]} />
              </div>
            ) : (
              <div className="w-28 sm:w-36 h-12 sm:h-16 rounded-xl sm:rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center text-[11px] sm:text-xs font-bold text-slate-400 shrink-0 text-center px-1">
                {pick({
                  es: 'Listo para tirar',
                  eu: 'Botatzeko prest',
                  ca: 'Llest per llançar',
                  gl: 'Listo para lanzar',
                })}
              </div>
            )}

            <div className="flex-1 flex flex-wrap items-center justify-end gap-2">
              {!dice ? (
                <button
                  type="button"
                  disabled={finished || boxWon}
                  onClick={rollDice}
                  className="w-full sm:w-auto min-h-[46px] px-5 py-2 rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <Dices className="w-5 h-5 shrink-0" />
                  <span>{t('games.shutTheBox.rollDice')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleConfirmSelection}
                  disabled={selectedTiles.length === 0}
                  className="w-full sm:w-auto min-h-[46px] px-4 sm:px-5 py-2 rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {pick({
                      es: `Cerrar (${sortedSelected.length > 0 ? sortedSelected.join(' & ') : '—'})`,
                      eu: `Itxi (${sortedSelected.length > 0 ? sortedSelected.join(' & ') : '—'})`,
                      ca: `Tancar (${sortedSelected.length > 0 ? sortedSelected.join(' & ') : '—'})`,
                      gl: `Pechar (${sortedSelected.length > 0 ? sortedSelected.join(' & ') : '—'})`,
                    })}
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <div className={`grid gap-1.5 ${opButtons.length === 3 ? 'grid-cols-3' : 'grid-cols-5'}`}>
              {opButtons.map((op) => {
                const active = helperOp === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    disabled={!dice || lostRoll || boxWon || finished}
                    onClick={() => setHelperOp(active ? 'auto' : op.id)}
                    className={`min-h-[36px] px-1.5 rounded-xl font-black text-[11px] sm:text-sm border cursor-pointer disabled:opacity-45 truncate ${
                      active
                        ? 'bg-indigo-600 border-indigo-300 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    {op.id === 'nada' ? (
                      <>
                        <span className="sm:hidden">2 dados</span>
                        <span className="hidden sm:inline">{op.label}</span>
                      </>
                    ) : (
                      op.label
                    )}
                  </button>
                );
              })}
            </div>
            {helperPreview && (
              <p className="text-[11px] sm:text-xs font-bold text-indigo-300 leading-snug">{helperPreview}</p>
            )}
          </div>
        </div>
      )}

      <div className="shrink-0 flex items-start gap-2 text-[11px] sm:text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2">
        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0 mt-0.5" />
        <span className="line-clamp-2 leading-snug">{renderFeedback()}</span>
      </div>
    </div>
  );
};
