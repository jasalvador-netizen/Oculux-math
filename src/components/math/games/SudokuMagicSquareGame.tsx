import React, { useState, useEffect } from 'react';
import { CheckCircle2, RotateCcw, Lightbulb } from 'lucide-react';
import type { SudokuMagicoConfig, ErrorConceptualTipo } from '../../../data/math/types';
import { gameAudio, lanzarConfeti } from '../../../utils/gameAudioAndEffects';
import { useTranslation } from '../../../i18n';

interface SudokuMagicSquareGameProps {
  config: SudokuMagicoConfig;
  titulo: string;
  onComplete: (result: { aciertos: number; total: number; errores: ErrorConceptualTipo[] }) => void;
}

type SudokuFeedbackState =
  | { kind: 'hint' }
  | { kind: 'empty'; count: number }
  | { kind: 'verified' }
  | { kind: 'wrongMagic'; count: number }
  | { kind: 'wrongSudoku'; count: number };

export const SudokuMagicSquareGame: React.FC<SudokuMagicSquareGameProps> = ({
  config,
  titulo,
  onComplete,
}) => {
  const { t, pick } = useTranslation();
  const size = config.tableroInicial.length;
  const isMagicSquare = config.variante.startsWith('cuadrado_magico');

  const [grid, setGrid] = useState<(number | null)[][]>(() =>
    config.tableroInicial.map((row) => [...row])
  );
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [feedbackState, setFeedbackState] = useState<SudokuFeedbackState>({ kind: 'hint' });
  const [erroresCount, setErroresCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setGrid(config.tableroInicial.map((row) => [...row]));
    setSelectedCell(null);
    setFeedbackState({ kind: 'hint' });
    setErroresCount(0);
    setCompleted(false);
  }, [config]);

  const maxAllowedNum = isMagicSquare
    ? Math.max(...config.solucion.flat())
    : size;
  const numberChoices = Array.from({ length: maxAllowedNum }, (_, i) => i + 1);

  const renderFeedback = (): string => {
    switch (feedbackState.kind) {
      case 'hint':
        return config.pistaVisual;
      case 'empty':
        return pick({
          es: `Aún quedan ${feedbackState.count} casillas vacías por completar.`,
          eu: `Oraindik ${feedbackState.count} lauki huts geratzen dira betetzeko.`,
          ca: `Encara queden ${feedbackState.count} caselles buides per completar.`,
          gl: `Aínda quedan ${feedbackState.count} casas baleiras por completar.`,
        });
      case 'verified':
        return pick({
          es: '¡Tablero verificado al 100%! Todas las restricciones se cumplen.',
          eu: 'Taula %100 egiaztatuta! Baldintza guztiak betetzen dira.',
          ca: 'Tauler verificat al 100%! Totes les restriccions es compleixen.',
          gl: 'Taboleiro verificado ao 100%! Cúmprense todas as restricións.',
        });
      case 'wrongMagic':
        return pick({
          es: `Hay ${feedbackState.count} casilla(s) que desajustan la suma mágica de ${config.sumaObjetivo}.`,
          eu: `${feedbackState.count} laukik ${config.sumaObjetivo} batura magikoa desorekatzen dute.`,
          ca: `Hi ha ${feedbackState.count} casella/es que desajusten la suma màgica de ${config.sumaObjetivo}.`,
          gl: `Hai ${feedbackState.count} casa(s) que desaxustan a suma máxica de ${config.sumaObjetivo}.`,
        });
      case 'wrongSudoku':
        return pick({
          es: `Hay ${feedbackState.count} casilla(s) que repiten número en fila, columna o bloque.`,
          eu: `${feedbackState.count} laukik zenbakia errepikatzen dute errenkadan, zutabean edo blokean.`,
          ca: `Hi ha ${feedbackState.count} casella/es que repeteixen número en fila, columna o bloc.`,
          gl: `Hai ${feedbackState.count} casa(s) que repiten número en fila, columna ou bloque.`,
        });
    }
  };

  const handleSetNumber = (num: number | null) => {
    if (!selectedCell || completed) return;
    const [r, c] = selectedCell;
    if (config.tableroInicial[r][c] !== null) return;
    gameAudio.playPop();
    setGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((val, ci) => (ci === c ? num : val)) : row))
    );
  };

  const handleVerify = () => {
    let emptyCells = 0;
    let wrongCells = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === null) emptyCells++;
        else if (grid[r][c] !== config.solucion[r][c]) wrongCells++;
      }
    }

    if (emptyCells > 0) {
      gameAudio.playError();
      setFeedbackState({ kind: 'empty', count: emptyCells });
      return;
    }

    if (wrongCells === 0) {
      gameAudio.playSuccess();
      lanzarConfeti();
      setCompleted(true);
      setFeedbackState({ kind: 'verified' });
      const totalEditable = config.tableroInicial.flat().filter((v) => v === null).length;
      onComplete({
        aciertos: Math.max(1, totalEditable - erroresCount),
        total: Math.max(1, totalEditable),
        errores: erroresCount > 0 ? ['estimacion'] : [],
      });
    } else {
      gameAudio.playError();
      setErroresCount((e) => e + 1);
      setFeedbackState(
        isMagicSquare
          ? { kind: 'wrongMagic', count: wrongCells }
          : { kind: 'wrongSudoku', count: wrongCells }
      );
    }
  };

  const handleReset = () => {
    setGrid(config.tableroInicial.map((row) => [...row]));
    setSelectedCell(null);
    setFeedbackState({ kind: 'hint' });
    setCompleted(false);
  };

  const cellSizeClass =
    size >= 9
      ? 'w-[30px] h-[30px] sm:w-11 sm:h-11 text-xs sm:text-base'
      : size >= 6
      ? 'w-10 h-10 sm:w-12 sm:h-12 text-sm sm:text-base'
      : 'w-12 h-12 sm:w-16 sm:h-16 text-lg sm:text-xl';

  return (
    <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 text-white flex-1 min-h-0 h-full flex flex-col justify-between gap-2 sm:gap-4 shadow-xl">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-cyan-300 block truncate">
            {isMagicSquare
              ? pick({
                  es: `Cuadrado Mágico (${t('games.sudoku.magicSum')} ${config.sumaObjetivo})`,
                  eu: `Karratu Magikoa (${t('games.sudoku.magicSum')}: ${config.sumaObjetivo})`,
                  ca: `Quadrat Màgic (${t('games.sudoku.magicSum')} ${config.sumaObjetivo})`,
                  gl: `Cadrado Máxico (${t('games.sudoku.magicSum')} ${config.sumaObjetivo})`,
                })
              : `Sudoku ${size}×${size}`}
          </span>
          <h3 className="hidden sm:block text-xl font-black font-['Fredoka'] text-white truncate">{titulo}</h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] sm:text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{pick({ es: 'Reiniciar', eu: 'Berrabiarazi', ca: 'Reiniciar', gl: 'Reiniciar' })}</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-2.5 sm:gap-5 flex-1 min-h-0">
        {/* Cuadrícula */}
        <div className="flex flex-col items-center max-w-full shrink-0">
          <div
            className="inline-grid gap-1 p-1.5 sm:p-2.5 bg-slate-950 rounded-2xl border-2 border-slate-700"
            style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          >
            {grid.map((row, r) =>
              row.map((val, c) => {
                const isFixed = config.tableroInicial[r][c] !== null;
                const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
                const borderRight =
                  !isMagicSquare &&
                  ((size === 4 && c === 1) || (size === 6 && c === 2) || (size === 9 && (c === 2 || c === 5)))
                    ? 'mr-1 sm:mr-1.5'
                    : '';
                const borderBottom =
                  !isMagicSquare &&
                  ((size === 4 && r === 1) || (size === 6 && (r === 1 || r === 3)) || (size === 9 && (r === 2 || r === 5)))
                    ? 'mb-1 sm:mb-1.5'
                    : '';

                return (
                  <button
                    key={`${r}_${c}`}
                    type="button"
                    disabled={isFixed || completed}
                    onClick={() => {
                      gameAudio.playPop();
                      setSelectedCell([r, c]);
                    }}
                    className={`${cellSizeClass} ${borderRight} ${borderBottom} rounded-lg sm:rounded-xl font-black font-mono tabular-nums flex items-center justify-center transition-all border-2 ${
                      isFixed
                        ? 'bg-slate-800 border-slate-700 text-amber-300 cursor-default'
                        : isSelected
                        ? 'bg-cyan-500 border-white text-slate-950 scale-105 shadow-lg cursor-pointer'
                        : val !== null
                        ? 'bg-indigo-600/30 border-indigo-400/50 text-white hover:bg-indigo-600/50 cursor-pointer'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-cyan-400 cursor-pointer'
                    }`}
                  >
                    {val ?? ''}
                  </button>
                );
              })
            )}
          </div>

          {isMagicSquare && (
            <div className="mt-1.5 sm:mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-300">
              {grid.map((row, idx) => {
                const sum = row.reduce<number>((a, b) => a + (b || 0), 0);
                return (
                  <span
                    key={idx}
                    className={`px-2 py-0.5 rounded-lg border tabular-nums ${
                      sum === config.sumaObjetivo
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {pick({
                      es: `F${idx + 1}: ${sum}`,
                      eu: `${idx + 1}. e: ${sum}`,
                      ca: `F${idx + 1}: ${sum}`,
                      gl: `F${idx + 1}: ${sum}`,
                    })}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Teclado numérico */}
        <div className="w-full max-w-md lg:max-w-xs bg-slate-950/80 border border-slate-800 rounded-2xl p-2.5 sm:p-4 space-y-2 sm:space-y-3">
          <div className="text-[11px] sm:text-xs font-bold text-slate-300 truncate">
            {selectedCell
              ? pick({
                  es: `Casilla: F${selectedCell[0] + 1} · C${selectedCell[1] + 1}`,
                  eu: `Laukia: ${selectedCell[0] + 1}. e · ${selectedCell[1] + 1}. z`,
                  ca: `Casella: F${selectedCell[0] + 1} · C${selectedCell[1] + 1}`,
                  gl: `Casa: F${selectedCell[0] + 1} · C${selectedCell[1] + 1}`,
                })
              : pick({
                  es: 'Toca una casilla vacía y elige número:',
                  eu: 'Ukitu lauki huts bat eta aukeratu zenbakia:',
                  ca: 'Toca una casella buida i tria número:',
                  gl: 'Toca unha casa baleira e elixe número:',
                })}
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {numberChoices.map((num) => (
              <button
                key={num}
                type="button"
                disabled={!selectedCell || completed}
                onClick={() => handleSetNumber(num)}
                className="min-h-[38px] sm:min-h-[44px] rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 border border-slate-600 font-black text-sm sm:text-base font-mono tabular-nums cursor-pointer disabled:opacity-40"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={!selectedCell || completed}
              onClick={() => handleSetNumber(null)}
              className="col-span-2 min-h-[38px] sm:min-h-[44px] rounded-xl bg-slate-800 hover:bg-rose-500/30 border border-slate-600 text-[11px] sm:text-xs font-bold text-rose-200 cursor-pointer disabled:opacity-40"
            >
              {t('games.sudoku.clearCell')}
            </button>
          </div>

          <button
            type="button"
            disabled={completed}
            onClick={handleVerify}
            className="w-full min-h-[40px] sm:min-h-[46px] rounded-xl sm:rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t('games.sudoku.checkBoard')}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-slate-200 bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-2 sm:px-4 sm:py-3 shrink-0">
        <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
        <span className="line-clamp-2">{renderFeedback()}</span>
      </div>
    </div>
  );
};
