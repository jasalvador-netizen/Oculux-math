import React, { useState } from 'react';
import { Dices, RotateCcw, CheckCircle2, Sparkles } from 'lucide-react';
import type { ShutTheBoxConfig, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { formatNumberLocale, useTranslation } from '../../../i18n';

interface ShutTheBoxGameProps {
  config: ShutTheBoxConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

type BoxFeedback =
  | { kind: 'start' }
  | { kind: 'rolled'; target: number }
  | { kind: 'perfect' }
  | { kind: 'roundClosed'; round: number; nextRound: number; totalRounds: number }
  | { kind: 'good'; remaining: number }
  | { kind: 'mismatch'; selectedSum: number; target: number }
  | { kind: 'roundEnded'; round: number; remaining: number; nextRound: number }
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
    <div className="w-16 h-16 bg-white rounded-2xl border-2 border-slate-300 shadow-lg p-2.5 grid grid-cols-3 grid-rows-3 gap-1">
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="flex items-center justify-center">
          {active.includes(i) && <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />}
        </div>
      ))}
    </div>
  );
};

export const ShutTheBoxGame: React.FC<ShutTheBoxGameProps> = ({ config, titulo, onComplete }) => {
  const { locale, t, pick } = useTranslation();
  const allTiles = Array.from({ length: config.maxFicha }, (_, i) => i + 1);
  const ops = config.permitirOperaciones && config.permitirOperaciones.length > 0 ? config.permitirOperaciones : (['+'] as ('+' | '-' | '×')[]);

  const [ronda, setRonda] = useState(1);
  const [closedTiles, setClosedTiles] = useState<number[]>([]);
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [dice, setDice] = useState<number[]>([]);
  const [opActiva, setOpActiva] = useState<'+' | '-' | '×'>(ops[0]);
  const [rondasCompletadas, setRondasCompletadas] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [feedback, setFeedback] = useState<BoxFeedback>({ kind: 'start' });
  const [finished, setFinished] = useState(false);

  const openTiles = allTiles.filter((tItem) => !closedTiles.includes(tItem));

  const computeTarget = (d: number[], op: '+' | '-' | '×'): number | null => {
    if (d.length === 0) return null;
    if (d.length === 1) return d[0];
    if (op === '+') return d[0] + d[1];
    if (op === '-') return Math.abs(d[0] - d[1]);
    return d[0] * d[1];
  };

  const targetValue = computeTarget(dice, opActiva);
  const selectedSum = selectedTiles.reduce((a, b) => a + b, 0);

  const renderFeedback = (): string => {
    switch (feedback.kind) {
      case 'start':
        return pick({
          es: 'Lanza los dados para empezar la ronda.',
          eu: 'Bota dadoak txanda hasteko.',
          ca: 'Llança els daus per començar la ronda.',
          gl: 'Lanza os dados para comezar a rolda.',
        });
      case 'rolled': {
        const val = formatNumberLocale(feedback.target, locale);
        return pick({
          es: `Objetivo actual: ${val}. Selecciona una o varias fichas abiertas que sumen ${val}.`,
          eu: `Oraingo helburua: ${val}. Hautatu batura ${val} duten fitxa ireki bat edo gehiago.`,
          ca: `Objectiu actual: ${val}. Selecciona una o més fitxes obertes que sumin ${val}.`,
          gl: `Obxectivo actual: ${val}. Selecciona unha ou varias fichas abertas que sumen ${val}.`,
        });
      }
      case 'perfect':
        return t('games.shutTheBox.won');
      case 'roundClosed':
        return pick({
          es: `¡Ronda ${feedback.round} cerrada! Vamos con la ronda ${feedback.nextRound} de ${feedback.totalRounds}.`,
          eu: `${feedback.round}. txanda itxita! Goazen ${feedback.nextRound}/${feedback.totalRounds}. txandara.`,
          ca: `Ronda ${feedback.round} tancada! Anem amb la ronda ${feedback.nextRound} de ${feedback.totalRounds}.`,
          gl: `Rolda ${feedback.round} pechada! Imos coa rolda ${feedback.nextRound} de ${feedback.totalRounds}.`,
        });
      case 'good':
        return pick({
          es: `¡Bien! Quedan ${feedback.remaining} fichas abiertas. Lanza los dados.`,
          eu: `Ondo! ${feedback.remaining} fitxa ireki geratzen dira. Bota dadoak.`,
          ca: `Molt bé! Queden ${feedback.remaining} fitxes obertes. Llança els daus.`,
          gl: `Ben! Quedan ${feedback.remaining} fichas abertas. Lanza os dados.`,
        });
      case 'mismatch':
        return pick({
          es: `Tus fichas suman ${feedback.selectedSum}, pero necesitas sumar ${feedback.target}. Revisa tu cálculo.`,
          eu: `Zure fitxek ${feedback.selectedSum} batzen dute, baina ${feedback.target} lortu behar duzu. Berrikusi kalkulua.`,
          ca: `Les teves fitxes sumen ${feedback.selectedSum}, però necessites sumar ${feedback.target}. Revisa el càlcul.`,
          gl: `As túas fichas suman ${feedback.selectedSum}, pero necesitas sumar ${feedback.target}. Revisa o teu cálculo.`,
        });
      case 'roundEnded':
        return pick({
          es: `Ronda ${feedback.round} finalizada (${feedback.remaining} fichas abiertas). Empieza la ronda ${feedback.nextRound}.`,
          eu: `${feedback.round}. txanda amaituta (${feedback.remaining} fitxa ireki). ${feedback.nextRound}. txanda hasten da.`,
          ca: `Ronda ${feedback.round} finalitzada (${feedback.remaining} fitxes obertes). Comença la ronda ${feedback.nextRound}.`,
          gl: `Rolda ${feedback.round} rematada (${feedback.remaining} fichas abertas). Comeza a rolda ${feedback.nextRound}.`,
        });
      case 'reset':
        return pick({
          es: 'Tablero reiniciado. Lanza los dados para empezar.',
          eu: 'Taula berrabiarazita. Bota dadoak hasteko.',
          ca: 'Tauler reiniciat. Llança els daus per començar.',
          gl: 'Taboleiro reiniciado. Lanza os dados para comezar.',
        });
    }
  };

  const rollDice = () => {
    gameAudio.playPop();
    const nextDice = Array.from({ length: config.numDados }, () => Math.floor(Math.random() * 6) + 1);
    setDice(nextDice);
    setSelectedTiles([]);
    const target = computeTarget(nextDice, opActiva);
    if (target !== null) {
      setFeedback({ kind: 'rolled', target });
    }
  };

  const toggleTile = (num: number) => {
    if (closedTiles.includes(num) || dice.length === 0 || finished) return;
    gameAudio.playPop();
    setSelectedTiles((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]
    );
  };

  const handleConfirmSelection = () => {
    if (targetValue === null || selectedTiles.length === 0) return;
    if (selectedSum === targetValue) {
      gameAudio.playSuccess();
      const nextClosed = [...closedTiles, ...selectedTiles];
      setClosedTiles(nextClosed);
      setSelectedTiles([]);
      setDice([]);

      if (nextClosed.length === config.maxFicha) {
        lanzarConfeti();
        const nextRondasOk = rondasCompletadas + 1;
        setRondasCompletadas(nextRondasOk);
        if (ronda >= config.rondasObjetivo) {
          setFinished(true);
          setFeedback({ kind: 'perfect' });
          onComplete({
            aciertos: Math.max(1, config.rondasObjetivo * 3 - fallos),
            total: config.rondasObjetivo * 3,
            errores: fallos > 0 ? ['canjes'] : [],
          });
        } else {
          setRonda((r) => r + 1);
          setClosedTiles([]);
          setFeedback({
            kind: 'roundClosed',
            round: ronda,
            nextRound: ronda + 1,
            totalRounds: config.rondasObjetivo,
          });
        }
      } else {
        setFeedback({ kind: 'good', remaining: config.maxFicha - nextClosed.length });
      }
    } else {
      gameAudio.playError();
      setFallos((f) => f + 1);
      setFeedback({ kind: 'mismatch', selectedSum, target: targetValue });
    }
  };

  const handleCloseRound = () => {
    const remaining = allTiles.length - closedTiles.length;
    const roundPassed = remaining <= Math.ceil(config.maxFicha / 3);
    const nextRondasOk = roundPassed ? rondasCompletadas + 1 : rondasCompletadas;
    setRondasCompletadas(nextRondasOk);

    if (ronda < config.rondasObjetivo) {
      setRonda((r) => r + 1);
      setClosedTiles([]);
      setSelectedTiles([]);
      setDice([]);
      setFeedback({
        kind: 'roundEnded',
        round: ronda,
        remaining,
        nextRound: ronda + 1,
      });
    } else {
      setFinished(true);
      const totalPuntos = config.rondasObjetivo * 3;
      const aciertos = Math.max(1, totalPuntos - Math.min(totalPuntos - 1, Math.ceil(remaining / 2) + fallos));
      if (nextRondasOk > 0) lanzarConfeti();
      onComplete({
        aciertos,
        total: totalPuntos,
        errores: fallos > 1 || remaining > 4 ? ['canjes'] : [],
      });
    }
  };

  const handleReset = () => {
    setRonda(1);
    setClosedTiles([]);
    setSelectedTiles([]);
    setDice([]);
    setRondasCompletadas(0);
    setFallos(0);
    setFinished(false);
    setFeedback({ kind: 'reset' });
  };

  return (
    <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-5 sm:p-6 text-white space-y-5 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-emerald-300">
            {pick({
              es: `Shut the Box · Ronda ${ronda} de ${config.rondasObjetivo}`,
              eu: `Shut the Box · ${ronda}/${config.rondasObjetivo}. txanda`,
              ca: `Shut the Box · Ronda ${ronda} de ${config.rondasObjetivo}`,
              gl: `Shut the Box · Rolda ${ronda} de ${config.rondasObjetivo}`,
            })}
          </span>
          <h3 className="text-xl font-black font-['Fredoka'] text-white">{titulo}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold tabular-nums">
            {t('games.shutTheBox.remainingTiles')}: <strong className="text-amber-300">{openTiles.length}</strong>/{config.maxFicha}
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
          </button>
        </div>
      </div>

      {/* Tablero de fichas */}
      <div className="bg-gradient-to-b from-amber-950/60 to-slate-950 border-2 border-amber-500/40 rounded-2xl p-4">
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-12 gap-2">
          {allTiles.map((num) => {
            const isClosed = closedTiles.includes(num);
            const isSelected = selectedTiles.includes(num);
            return (
              <button
                key={num}
                type="button"
                disabled={isClosed || dice.length === 0 || finished}
                onClick={() => toggleTile(num)}
                className={`min-h-[60px] rounded-xl font-black text-xl font-mono tabular-nums transition-all border-2 flex flex-col items-center justify-center ${
                  isClosed
                    ? 'bg-slate-950/90 border-slate-800 text-slate-600 translate-y-1 cursor-not-allowed'
                    : isSelected
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950 scale-105 shadow-lg shadow-emerald-500/30 cursor-pointer'
                    : 'bg-amber-400 hover:bg-amber-300 border-amber-200 text-slate-950 shadow-md cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed'
                }`}
              >
                <span>{isClosed ? '✓' : num}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Zona de dados y operaciones */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-4">
          {dice.length > 0 ? (
            <div className="flex items-center gap-3">
              {dice.map((d, i) => (
                <DiceFace key={i} value={d} />
              ))}
            </div>
          ) : (
            <div className="w-36 h-16 rounded-2xl border-2 border-dashed border-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">
              {pick({
                es: 'Sin tirada activa',
                eu: 'Jaurtiketa aktiborik gabe',
                ca: 'Sense tirada activa',
                gl: 'Sen tirada activa',
              })}
            </div>
          )}

          {config.numDados === 2 && ops.length > 1 && (
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-slate-400 block">
                {pick({
                  es: 'Operación permitida:',
                  eu: 'Baimendutako eragiketa:',
                  ca: 'Operació permesa:',
                  gl: 'Operación permitida:',
                })}
              </span>
              <div className="flex gap-1.5">
                {ops.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOpActiva(op)}
                    className={`min-w-[42px] min-h-[40px] rounded-xl font-black text-base border cursor-pointer ${
                      opActiva === op
                        ? 'bg-indigo-600 border-indigo-300 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {dice.length === 0 ? (
            <button
              type="button"
              disabled={finished}
              onClick={rollDice}
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-40"
            >
              <Dices className="w-5 h-5" />
              <span>
                {config.numDados === 1
                  ? pick({ es: 'Lanzar Dado', eu: 'Dadoa Bota', ca: 'Llançar Dau', gl: 'Lanzar Dado' })
                  : t('games.shutTheBox.rollDice')}
              </span>
            </button>
          ) : (
            <>
              <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold tabular-nums">
                {t('games.shutTheBox.targetSum')}: <span className="text-emerald-300 text-sm">{selectedSum}</span> /{' '}
                <span className="text-amber-300 text-sm">{targetValue}</span>
              </div>
              <button
                type="button"
                onClick={handleConfirmSelection}
                disabled={selectedTiles.length === 0}
                className="min-h-[44px] px-4 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{pick({ es: 'Cerrar fichas', eu: 'Fitxak itxi', ca: 'Tancar fitxes', gl: 'Pechar fichas' })}</span>
              </button>
              <button
                type="button"
                onClick={handleCloseRound}
                className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-bold text-xs cursor-pointer"
              >
                {pick({
                  es: 'Plantarse / Fin ronda',
                  eu: 'Plantatu / Txanda amaitu',
                  ca: 'Plantar-se / Fi ronda',
                  gl: 'Plantarse / Fin rolda',
                })}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-4 py-3">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        <span>{renderFeedback()}</span>
      </div>
    </div>
  );
};
