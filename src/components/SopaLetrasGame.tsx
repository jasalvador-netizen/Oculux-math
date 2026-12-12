import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, Trophy, Heart, RotateCcw, Check, HelpCircle, AlertCircle } from 'lucide-react';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';

export interface SopaLetrasConfig {
  filas?: number;
  columnas?: number;
  tematica: string;
  palabrasOcultas: string[];
  matriz: string[][];
}

interface SopaLetrasGameProps {
  config: SopaLetrasConfig;
  vidas: number;
  onPerderVida: (mensajeError: string) => void;
  onPalabraAcertada: (palabra: string, puntos: number) => void;
  onJuegoCompletado?: () => void;
  palabrasYaEncontradas?: string[];
  disabled?: boolean;
}

interface CellPos {
  r: number;
  c: number;
}

// Colores vivos para cada palabra descubierta (al menos 12 colores para soportar minijuegos de 10+ palabras)
const PALABRA_COLORES = [
  { bg: 'bg-emerald-500/45', border: 'border-emerald-400', text: 'text-white', badge: 'bg-emerald-500 text-white' },
  { bg: 'bg-sky-500/45', border: 'border-sky-400', text: 'text-white', badge: 'bg-sky-500 text-white' },
  { bg: 'bg-purple-500/45', border: 'border-purple-400', text: 'text-white', badge: 'bg-purple-500 text-white' },
  { bg: 'bg-amber-500/50', border: 'border-amber-400', text: 'text-white', badge: 'bg-amber-500 text-slate-950' },
  { bg: 'bg-rose-500/45', border: 'border-rose-400', text: 'text-white', badge: 'bg-rose-500 text-white' },
  { bg: 'bg-indigo-500/45', border: 'border-indigo-400', text: 'text-white', badge: 'bg-indigo-500 text-white' },
  { bg: 'bg-teal-500/45', border: 'border-teal-400', text: 'text-white', badge: 'bg-teal-500 text-white' },
  { bg: 'bg-orange-500/45', border: 'border-orange-400', text: 'text-white', badge: 'bg-orange-500 text-white' },
  { bg: 'bg-fuchsia-500/45', border: 'border-fuchsia-400', text: 'text-white', badge: 'bg-fuchsia-500 text-white' },
  { bg: 'bg-cyan-500/45', border: 'border-cyan-400', text: 'text-white', badge: 'bg-cyan-500 text-slate-950' },
  { bg: 'bg-lime-500/45', border: 'border-lime-400', text: 'text-white', badge: 'bg-lime-500 text-slate-950' },
  { bg: 'bg-violet-500/45', border: 'border-violet-400', text: 'text-white', badge: 'bg-violet-500 text-white' },
];

export const SopaLetrasGame: React.FC<SopaLetrasGameProps> = ({
  config,
  vidas,
  onPerderVida,
  onPalabraAcertada,
  onJuegoCompletado,
  palabrasYaEncontradas = [],
  disabled = false,
}) => {
  const { matriz, palabrasOcultas, tematica } = config;

  // Palabras encontradas localmente
  const [encontradas, setEncontradas] = useState<string[]>(palabrasYaEncontradas);
  // Celdas resueltas mapeadas con su color
  const [celdasResueltas, setCeldasResueltas] = useState<Record<string, number>>({});

  // Estado del arrastre (pointer drag)
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [startCell, setStartCell] = useState<CellPos | null>(null);
  const [hoverCell, setHoverCell] = useState<CellPos | null>(null);
  const [currentLineCells, setCurrentLineCells] = useState<CellPos[]>([]);
  const [currentWordAttempt, setCurrentWordAttempt] = useState<string>('');

  // Feedback de error visual en la cuadrícula
  const [errorFlash, setErrorFlash] = useState<boolean>(false);
  const [feedbackMensaje, setFeedbackMensaje] = useState<{ tipo: 'ok' | 'error' | 'info'; texto: string } | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);

  // Sincronizar palabrasYaEncontradas si cambian desde fuera
  useEffect(() => {
    setEncontradas(palabrasYaEncontradas);
  }, [palabrasYaEncontradas]);

  // Normalizador para comparar palabras ignorando tildes y mayúsculas
  const normalizar = (txt: string) =>
    txt
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

  // Calcular las celdas en línea recta entre start y end (horizontal, vertical o diagonal)
  const calcularLinea = useCallback((start: CellPos, end: CellPos): CellPos[] => {
    const dr = end.r - start.r;
    const dc = end.c - start.c;
    const absDr = Math.abs(dr);
    const absDc = Math.abs(dc);

    // Si es la misma celda
    if (absDr === 0 && absDc === 0) return [start];

    // Verificar si es horizontal, vertical o diagonal a 45 grados
    const isHorizontal = dr === 0;
    const isVertical = dc === 0;
    const isDiagonal = absDr === absDc;

    if (!isHorizontal && !isVertical && !isDiagonal) {
      // Línea no válida en sopa de letras clásica: proyectamos a la dirección más cercana
      if (absDr > absDc * 1.5) {
        // Forzar vertical
        const stepR = dr > 0 ? 1 : -1;
        const line: CellPos[] = [];
        for (let r = start.r; r !== end.r + stepR; r += stepR) {
          line.push({ r, c: start.c });
        }
        return line;
      } else if (absDc > absDr * 1.5) {
        // Forzar horizontal
        const stepC = dc > 0 ? 1 : -1;
        const line: CellPos[] = [];
        for (let c = start.c; c !== end.c + stepC; c += stepC) {
          line.push({ r: start.r, c });
        }
        return line;
      }
      return [start];
    }

    const steps = Math.max(absDr, absDc);
    const stepR = dr === 0 ? 0 : dr / steps;
    const stepC = dc === 0 ? 0 : dc / steps;

    const line: CellPos[] = [];
    for (let i = 0; i <= steps; i++) {
      const r = Math.round(start.r + i * stepR);
      const c = Math.round(start.c + i * stepC);
      if (r >= 0 && r < matriz.length && c >= 0 && c < matriz[0].length) {
        line.push({ r, c });
      }
    }
    return line;
  }, [matriz]);

  // Actualizar la palabra construida durante el arrastre
  useEffect(() => {
    if (currentLineCells.length > 0) {
      const palabra = currentLineCells
        .map((cell) => matriz[cell.r]?.[cell.c] || '')
        .join('');
      setCurrentWordAttempt(palabra);
    } else {
      setCurrentWordAttempt('');
    }
  }, [currentLineCells, matriz]);

  // Obtener celda a partir de coordenadas de pantalla (imprescindible para touch screens)
  const getCellFromCoords = (clientX: number, clientY: number): CellPos | null => {
    if (!gridRef.current) return null;
    const element = document.elementFromPoint(clientX, clientY);
    if (!element) return null;
    const cellElement = element.closest('[data-cell-pos]');
    if (!cellElement) return null;

    const pos = cellElement.getAttribute('data-cell-pos');
    if (!pos) return null;
    const [rStr, cStr] = pos.split(',');
    const r = parseInt(rStr, 10);
    const c = parseInt(cStr, 10);
    if (isNaN(r) || isNaN(c)) return null;
    return { r, c };
  };

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (disabled || vidas <= 0) return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    setStartCell({ r, c });
    setHoverCell({ r, c });
    setCurrentLineCells([{ r, c }]);
    gameAudio.playPop();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !startCell || disabled || vidas <= 0) return;
    const cell = getCellFromCoords(e.clientX, e.clientY);
    if (cell && (!hoverCell || cell.r !== hoverCell.r || cell.c !== hoverCell.c)) {
      setHoverCell(cell);
      const line = calcularLinea(startCell, cell);
      setCurrentLineCells(line);
    }
  };

  const finalizarSeleccion = () => {
    if (!isDragging || currentLineCells.length === 0 || disabled || vidas <= 0) {
      setIsDragging(false);
      setStartCell(null);
      setHoverCell(null);
      setCurrentLineCells([]);
      setCurrentWordAttempt('');
      return;
    }

    const palabraNormal = currentWordAttempt.toUpperCase();
    const palabraInvertida = currentWordAttempt.split('').reverse().join('').toUpperCase();

    // Buscar si coincide con alguna palabra oculta
    const palabraEncontrada = palabrasOcultas.find((p) => {
      const pNorm = normalizar(p);
      return pNorm === normalizar(palabraNormal) || pNorm === normalizar(palabraInvertida);
    });

    if (palabraEncontrada) {
      if (encontradas.includes(palabraEncontrada)) {
        setFeedbackMensaje({
          tipo: 'info',
          texto: `¡Ya habías encontrado «${palabraEncontrada}»! Busca las que faltan.`,
        });
        gameAudio.playPop();
      } else {
        // ¡Palabra acertada!
        const nuevasEncontradas = [...encontradas, palabraEncontrada];
        setEncontradas(nuevasEncontradas);

        // Asignar color de palabra a las celdas
        const colorIdx = nuevasEncontradas.length % PALABRA_COLORES.length;
        const nuevasCeldas = { ...celdasResueltas };
        currentLineCells.forEach((c) => {
          nuevasCeldas[`${c.r},${c.c}`] = colorIdx;
        });
        setCeldasResueltas(nuevasCeldas);

        gameAudio.playSuccess();
        onPalabraAcertada(palabraEncontrada, 150);

        setFeedbackMensaje({
          tipo: 'ok',
          texto: `¡GENIAL! Has encontrado «${palabraEncontrada}» (+150 pts) 🌟`,
        });

        if (nuevasEncontradas.length === palabrasOcultas.length) {
          gameAudio.playFanfare();
          lanzarConfeti();
          onJuegoCompletado?.();
        }
      }
    } else if (currentLineCells.length >= 3) {
      // Intento fallido con al menos 3 letras: marcar error y restar vida
      setErrorFlash(true);
      gameAudio.playError();

      const mensaje = `«${palabraNormal}» no está en la lista de palabras secretas. ¡Fíjate bien en la lista!`;
      setFeedbackMensaje({
        tipo: 'error',
        texto: `¡Casi! ${mensaje} (-20 pts y pierdes 1 ❤️)`,
      });
      onPerderVida(mensaje);

      setTimeout(() => {
        setErrorFlash(false);
      }, 700);
    }

    // Resetear selección
    setIsDragging(false);
    setStartCell(null);
    setHoverCell(null);
    setCurrentLineCells([]);
    setCurrentWordAttempt('');
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    try {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {}
    finalizarSeleccion();
  };

  const handlePointerCancel = () => {
    finalizarSeleccion();
  };

  const isCellInCurrentLine = (r: number, c: number) => {
    return currentLineCells.some((cell) => cell.r === r && cell.c === c);
  };

  return (
    <div className="bg-gradient-to-b from-indigo-900 via-slate-900 to-purple-950 text-white rounded-3xl p-5 sm:p-7 shadow-2xl border-4 border-indigo-500/40 space-y-5 select-none">
      {/* Cabecera del Minijuego */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 text-xs font-black uppercase tracking-wider border border-indigo-400/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Sopa de Letras Táctil Interactiva</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black font-['Fredoka'] mt-1 text-white">
            {tematica}
          </h3>
          <p className="text-xs text-indigo-200 mt-0.5">
            Toca la primera letra y arrastra con el dedo o ratón hasta la última letra para encerrarla.
          </p>
        </div>

        {/* Marcador de palabras encontradas */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-2xl font-black text-xs sm:text-sm shadow-md flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            <span>
              {encontradas.length} / {palabrasOcultas.length} Encontradas
            </span>
          </div>
        </div>
      </div>

      {/* Lista de Palabras Ocultas a encontrar (Gamificada) */}
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-2">
        <span className="text-[11px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
          Palabras secretas por descubrir:
        </span>
        <div className="flex flex-wrap gap-2">
          {palabrasOcultas.map((pal, idx) => {
            const yaHallada = encontradas.some((p) => normalizar(p) === normalizar(pal));
            const color = PALABRA_COLORES[idx % PALABRA_COLORES.length];

            return (
              <div
                key={idx}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-1.5 transition-all shadow-sm ${
                  yaHallada
                    ? `${color.badge} line-through scale-95 opacity-90`
                    : 'bg-white/20 text-white border border-white/30 hover:bg-white/30'
                }`}
              >
                {yaHallada ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <span className="text-amber-300">🔍</span>}
                <span>{pal}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visualizador de la palabra que se está arrastrando en vivo */}
      <div className="min-h-10 flex items-center justify-center">
        {currentWordAttempt ? (
          <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 px-5 py-2 rounded-2xl font-black text-base tracking-widest shadow-lg animate-pulse flex items-center gap-2">
            <span>Arrastrando:</span>
            <span className="font-mono text-lg">{currentWordAttempt}</span>
          </div>
        ) : feedbackMensaje ? (
          <div
            className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
              feedbackMensaje.tipo === 'ok'
                ? 'bg-emerald-500 text-white shadow-md'
                : feedbackMensaje.tipo === 'error'
                ? 'bg-rose-500 text-white shadow-md animate-shake'
                : 'bg-indigo-500/60 text-white'
            }`}
          >
            {feedbackMensaje.tipo === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
            {feedbackMensaje.tipo === 'ok' && <Check className="w-4 h-4 shrink-0" />}
            <span>{feedbackMensaje.texto}</span>
          </div>
        ) : (
          <div className="text-xs text-indigo-300 italic">
            👉 Desliza desde la primera hasta la última letra en horizontal, vertical o diagonal
          </div>
        )}
      </div>

      {/* Cuadrícula Táctil de la Sopa de Letras */}
      <div
        ref={gridRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={`mx-auto max-w-fit p-4 sm:p-6 bg-slate-950/80 rounded-3xl border-4 shadow-2xl touch-none transition-all ${
          errorFlash ? 'border-rose-500 ring-4 ring-rose-500/50 bg-rose-950/30' : 'border-indigo-400/40'
        }`}
        style={{ touchAction: 'none' }}
      >
        <div className="flex flex-col gap-1.5 sm:gap-2">
          {matriz.map((fila, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1.5 sm:gap-2">
              {fila.map((letra, cIdx) => {
                const enLineaActual = isCellInCurrentLine(rIdx, cIdx);
                const colorResueltoIdx = celdasResueltas[`${rIdx},${cIdx}`];
                const estaResuelta = colorResueltoIdx !== undefined;
                const estiloResuelto = estaResuelta
                  ? PALABRA_COLORES[colorResueltoIdx % PALABRA_COLORES.length]
                  : null;

                return (
                  <button
                    key={cIdx}
                    type="button"
                    data-cell-pos={`${rIdx},${cIdx}`}
                    onPointerDown={(e) => handlePointerDown(rIdx, cIdx, e)}
                    className={`w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center font-mono font-black text-base sm:text-xl transition-all cursor-pointer ${
                      enLineaActual
                        ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 shadow-lg scale-110 ring-2 ring-white z-10'
                        : estaResuelta && estiloResuelto
                        ? `${estiloResuelto.bg} ${estiloResuelto.border} border-2 ${estiloResuelto.text} font-black shadow-xs`
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/10 active:scale-95'
                    }`}
                  >
                    {letra}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Pantalla de Victoria del Minijuego */}
      {encontradas.length === palabrasOcultas.length && palabrasOcultas.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl p-5 text-center space-y-2 border-2 border-emerald-300 shadow-xl animate-in zoom-in-95">
          <div className="text-3xl">🎉 🌟 🏆</div>
          <h4 className="text-xl font-extrabold font-['Fredoka']">
            ¡SOPA DE LETRAS COMPLETADA CON ÉXITO!
          </h4>
          <p className="text-xs text-emerald-100 max-w-md mx-auto">
            ¡Has localizado las {palabrasOcultas.length} palabras ocultas con tu agilidad ocular de detective!
          </p>
        </div>
      )}
    </div>
  );
};
