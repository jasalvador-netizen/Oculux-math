// src/components/SilabasDragAndDropGame.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Award,
  ChevronRight,
  RotateCcw,
  Volume2,
  ArrowRight,
  GripHorizontal,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import {
  SilabaPalabra,
  desordenarSilabasGarantizado,
  obtenerSilabasEnriquecidas,
} from '../utils/estrategiasMinijuegosHelper';

interface SilabasDragAndDropGameProps {
  silabasBase?: SilabaPalabra[];
  curso: string;
  preservarOriginales?: boolean;
  onPalabraCompletada?: (palabra: string, puntos: number) => void;
  onJuegoCompletado?: (puntosTotales: number) => void;
}

interface ChipSilaba {
  id: string;
  silaba: string;
  slotIndex: number | null; // null si está en el banco
}

export const SilabasDragAndDropGame: React.FC<SilabasDragAndDropGameProps> = ({
  silabasBase,
  curso,
  preservarOriginales = false,
  onPalabraCompletada,
  onJuegoCompletado,
}) => {
  // Lista de palabras (preserva exactas si preservarOriginales está activo)
  const listaPalabras = useMemo(() => {
    if (preservarOriginales && silabasBase && silabasBase.length > 0) {
      return silabasBase;
    }
    return obtenerSilabasEnriquecidas(silabasBase, curso);
  }, [silabasBase, curso, preservarOriginales]);

  // Índice de palabra actual (0 a N-1)
  const [palabraIndex, setPalabraIndex] = useState<number>(0);
  const palabraActual = listaPalabras[palabraIndex] || listaPalabras[0];

  // Chips con IDs únicos para arrastrar y soltar
  const [chips, setChips] = useState<ChipSilaba[]>([]);

  // Estado de validación
  const [estadoValidacion, setEstadoValidacion] = useState<'jugando' | 'acierto' | 'error'>('jugando');
  const [palabrasSuperadas, setPalabrasSuperadas] = useState<number[]>([]);
  const [palabrasFalladasIndices, setPalabrasFalladasIndices] = useState<number[]>([]);
  const [puntosAcumulados, setPuntosAcumulados] = useState<number>(0);

  // Inicializar o cambiar de palabra
  useEffect(() => {
    if (!palabraActual) return;

    // Desordenar las sílabas de forma estricta (NUNCA en el orden correcto)
    const silabasDesordenadas = desordenarSilabasGarantizado(
      palabraActual.silabas,
      palabraActual.palabraCompleta
    );

    const chipsIniciales: ChipSilaba[] = silabasDesordenadas.map((s, idx) => ({
      id: `chip_${palabraIndex}_${idx}_${s}`,
      silaba: s,
      slotIndex: null,
    }));

    setChips(chipsIniciales);
    setEstadoValidacion('jugando');
  }, [palabraIndex, palabraActual]);

  const totalSlots = palabraActual ? palabraActual.silabas.length : 3;

  // Sílabas asignadas a cada ranura (0 a totalSlots - 1)
  const slotsContenido: (ChipSilaba | null)[] = useMemo(() => {
    const arr: (ChipSilaba | null)[] = Array(totalSlots).fill(null);
    chips.forEach((ch) => {
      if (ch.slotIndex !== null && ch.slotIndex < totalSlots) {
        arr[ch.slotIndex] = ch;
      }
    });
    return arr;
  }, [chips, totalSlots]);

  // Sílabas disponibles en el banco (sin ranura asignada)
  const chipsEnBanco = useMemo(() => {
    return chips.filter((ch) => ch.slotIndex === null);
  }, [chips]);

  // Drag & Drop con HTML5
  const handleDragStart = (e: React.DragEvent, chipId: string) => {
    e.dataTransfer.setData('text/plain', chipId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropOnSlot = (e: React.DragEvent, targetSlotIdx: number) => {
    e.preventDefault();
    const chipId = e.dataTransfer.getData('text/plain');
    if (!chipId) return;

    asignarChipASlot(chipId, targetSlotIdx);
  };

  const handleDropOnBank = (e: React.DragEvent) => {
    e.preventDefault();
    const chipId = e.dataTransfer.getData('text/plain');
    if (!chipId) return;

    removerChipDeSlot(chipId);
  };

  // Asignar chip a un slot (desplaza o intercambia si ya está ocupado)
  const asignarChipASlot = (chipId: string, targetSlotIdx: number) => {
    setChips((prev) => {
      const chipAMover = prev.find((c) => c.id === chipId);
      if (!chipAMover) return prev;

      const chipExistenteEnSlot = prev.find((c) => c.slotIndex === targetSlotIdx);

      return prev.map((c) => {
        if (c.id === chipId) {
          return { ...c, slotIndex: targetSlotIdx };
        }
        // Si ya había otro chip en esa ranura, devolverlo al slot de origen o al banco
        if (chipExistenteEnSlot && c.id === chipExistenteEnSlot.id) {
          return { ...c, slotIndex: chipAMover.slotIndex };
        }
        return c;
      });
    });
    setEstadoValidacion('jugando');
  };

  // Remover chip de su ranura y devolver al banco
  const removerChipDeSlot = (chipId: string) => {
    setChips((prev) =>
      prev.map((c) => (c.id === chipId ? { ...c, slotIndex: null } : c))
    );
    setEstadoValidacion('jugando');
  };

  // Interacción táctil / Click-to-place (óptimo para tablets y pizarras digitales)
  const handleTocarChipBanco = (chipId: string) => {
    // Buscar la primera ranura libre
    const primerSlotLibre = slotsContenido.findIndex((s) => s === null);
    if (primerSlotLibre !== -1) {
      asignarChipASlot(chipId, primerSlotLibre);
    }
  };

  const handleTocarSlotOcupado = (slotIdx: number) => {
    const chip = slotsContenido[slotIdx];
    if (chip) {
      removerChipDeSlot(chip.id);
    }
  };

  const handleLimpiarSlots = () => {
    setChips((prev) => prev.map((c) => ({ ...c, slotIndex: null })));
    setEstadoValidacion('jugando');
  };

  // Comprobar si la palabra ordenada es correcta
  const handleComprobar = () => {
    const slotsLlenos = slotsContenido.every((s) => s !== null);
    if (!slotsLlenos) {
      return;
    }

    const palabraFormada = slotsContenido.map((s) => s!.silaba).join('').toUpperCase();
    const palabraObjetivo = palabraActual.palabraCompleta.replace(/[\s-]/g, '').toUpperCase();

    if (palabraFormada === palabraObjetivo) {
      setEstadoValidacion('acierto');
      const yaHabiaFallado = palabrasFalladasIndices.includes(palabraIndex);
      if (!palabrasSuperadas.includes(palabraIndex)) {
        setPalabrasSuperadas((prev) => [...prev, palabraIndex]);
        if (!yaHabiaFallado) {
          setPuntosAcumulados((p) => p + 25);
          if (onPalabraCompletada) {
            onPalabraCompletada(palabraActual.palabraCompleta, 25);
          }
        } else {
          // Corregida tras fallo: recompensa mínima pero no cuenta como acierto limpio
          if (onPalabraCompletada) {
            onPalabraCompletada(palabraActual.palabraCompleta, 5);
          }
        }
      }
    } else {
      setEstadoValidacion('error');
      if (!palabrasFalladasIndices.includes(palabraIndex)) {
        setPalabrasFalladasIndices((prev) => [...prev, palabraIndex]);
      }
    }
  };

  const aciertosLimpios = useMemo(() => {
    return palabrasSuperadas.filter((idx) => !palabrasFalladasIndices.includes(idx)).length;
  }, [palabrasSuperadas, palabrasFalladasIndices]);

  // Auto-comprobar cuando se llenan todos los slots
  useEffect(() => {
    const todosLlenos = slotsContenido.length > 0 && slotsContenido.every((s) => s !== null);
    if (todosLlenos && estadoValidacion === 'jugando') {
      handleComprobar();
    }
  }, [slotsContenido]);

  const handleSiguientePalabra = () => {
    if (palabraIndex < listaPalabras.length - 1) {
      setPalabraIndex((i) => i + 1);
    } else {
      if (onJuegoCompletado) {
        onJuegoCompletado(puntosAcumulados);
      }
    }
  };

  const todosCompletados = palabrasSuperadas.length === listaPalabras.length;

  return (
    <div className="bg-slate-50 text-slate-900 border border-slate-200/90 rounded-3xl p-5 sm:p-7 shadow-sm space-y-6">
      {/* Cabecera del Minijuego */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-600 text-white flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              Taller de Sílabas Interactivas
            </span>
            <span className="text-xs font-black text-indigo-700 bg-indigo-100/70 px-2.5 py-0.5 rounded-full">
              Arrastra o Pulsa
            </span>
          </div>
          <h4 className="text-xl font-black text-slate-900 font-['Fredoka'] mt-1">
            Reconstruye las palabras desordenadas
          </h4>
          <p className="text-xs text-slate-600 font-medium">
            Coloca cada sílaba en su casilla para armar la palabra correcta del texto.
          </p>
        </div>

        {/* Marcador de Progreso y Puntos */}
        <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-xs self-start sm:self-auto">
          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Aciertos Limpios</span>
            <span className={`text-xs font-black flex items-center gap-1 ${
              palabrasFalladasIndices.length === 0 ? 'text-emerald-700' : 'text-amber-700'
            }`}>
              {aciertosLimpios} / {listaPalabras.length} {palabrasFalladasIndices.length > 0 ? '⚠️' : '✓'}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Progreso</span>
            <span className="text-xs font-black text-slate-800">
              Palabra {palabraIndex + 1} de {listaPalabras.length}
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Puntos</span>
            <span className="text-xs font-black text-emerald-600 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> {puntosAcumulados} pts
            </span>
          </div>
        </div>
      </div>

      {/* Selector de palabras (pildoras de progreso 1..N) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {listaPalabras.map((p, idx) => {
          const esSuperada = palabrasSuperadas.includes(idx);
          const esActiva = idx === palabraIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPalabraIndex(idx);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                esActiva
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-105'
                  : esSuperada
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {esSuperada ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <span>#{idx + 1}</span>
              )}
              <span>{esSuperada ? p.palabraCompleta : `Palabra ${idx + 1}`}</span>
            </button>
          );
        })}
      </div>

      {/* Pista de la palabra actual */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center font-black text-lg shrink-0 shadow-xs">
          💡
        </div>
        <div>
          <span className="text-[11px] font-black text-amber-800 uppercase tracking-wider block">
            Pista pedagógica:
          </span>
          <p className="text-sm font-bold text-slate-800 leading-snug">
            {palabraActual.pista}
          </p>
        </div>
      </div>

      {/* ZONA DE CASILLAS OBJETIVO (DROP TARGETS) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <GripHorizontal className="w-4 h-4 text-indigo-500" />
            Casillas ordenadas de la palabra ({totalSlots} sílabas):
          </span>
          {slotsContenido.some((s) => s !== null) && (
            <button
              type="button"
              onClick={handleLimpiarSlots}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar casillas</span>
            </button>
          )}
        </div>

        {/* Las ranuras (slots) */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 py-3">
          {slotsContenido.map((chip, slotIdx) => {
            const estaLleno = chip !== null;

            return (
              <div
                key={slotIdx}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDropOnSlot(e, slotIdx)}
                onClick={() => estaLleno && handleTocarSlotOcupado(slotIdx)}
                className={`relative min-w-[85px] sm:min-w-[105px] h-[75px] sm:h-[85px] rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                  estaLleno
                    ? estadoValidacion === 'acierto'
                      ? 'bg-emerald-50 border-emerald-500 shadow-md shadow-emerald-100 scale-102 ring-2 ring-emerald-300'
                      : estadoValidacion === 'error'
                      ? 'bg-rose-50 border-rose-400 shadow-md shadow-rose-100'
                      : 'bg-indigo-50/70 border-indigo-400 shadow-xs'
                    : 'bg-slate-50 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/30'
                }`}
                title={estaLleno ? 'Pulsa para quitar esta sílaba' : 'Arrastra una sílaba aquí'}
              >
                <span className="absolute top-1.5 left-2 text-[10px] font-bold text-slate-400">
                  {slotIdx + 1}ª sílaba
                </span>

                {chip ? (
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, chip.id)}
                    className="font-black font-['Fredoka'] text-2xl sm:text-3xl text-indigo-950 tracking-wider flex items-center gap-1 animate-in zoom-in-75 duration-150"
                  >
                    <span>{chip.silaba}</span>
                  </div>
                ) : (
                  <span className="text-xs font-bold text-slate-300">Vacío</span>
                )}

                {estaLleno && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-300 hover:bg-rose-500 text-slate-700 hover:text-white text-[10px] font-black flex items-center justify-center transition-colors shadow-xs">
                    ✕
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* FEEDBACK DE VALIDACIÓN */}
        {estadoValidacion === 'acierto' && (
          <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-xl shadow-sm">
                ✓
              </div>
              <div>
                <h5 className="font-black text-emerald-950 text-sm font-['Fredoka']">
                  ¡Maravilloso! Reconstruiste "{palabraActual.palabraCompleta}" 🎉
                </h5>
                <p className="text-xs text-emerald-800 font-medium">
                  +25 Puntos de Agilidad Ocular sumados a tu récord lector.
                </p>
              </div>
            </div>

            {palabraIndex < listaPalabras.length - 1 ? (
              <button
                type="button"
                onClick={handleSiguientePalabra}
                className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 shadow-md cursor-pointer"
              >
                <span>Siguiente Palabra</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-black text-xs">
                <Trophy className="w-4 h-4 text-amber-300" />
                <span>¡Todas las palabras completadas!</span>
              </div>
            )}
          </div>
        )}

        {estadoValidacion === 'error' && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3 animate-in shake duration-200">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">⚠️</span>
              <p className="text-xs text-rose-800 font-bold">
                ¡Casi! El orden de las sílabas no coincide con la palabra. Recuerda pronunciarlas en voz alta para notar cuál suena primero.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLimpiarSlots}
              className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-xs font-black hover:bg-rose-500 transition-all shrink-0 cursor-pointer"
            >
              Probar de nuevo
            </button>
          </div>
        )}
      </div>

      {/* BANCO DE SÍLABAS DISPONIBLES (DRAGGABLE CHIPS) */}
      <div
        onDragOver={handleDragOver}
        onDrop={handleDropOnBank}
        className="bg-indigo-50/60 border border-indigo-200 rounded-3xl p-5 sm:p-6 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
            <span>📦</span>
            Banco de sílabas por colocar ({chipsEnBanco.length} restantes):
          </span>
          <span className="text-[11px] font-bold text-indigo-600 hidden sm:inline">
            Toca una sílaba para colocarla automáticamente
          </span>
        </div>

        {chipsEnBanco.length > 0 ? (
          <div className="flex flex-wrap items-center justify-center gap-3 py-2">
            {chipsEnBanco.map((chip) => (
              <div
                key={chip.id}
                draggable
                onDragStart={(e) => handleDragStart(e, chip.id)}
                onClick={() => handleTocarChipBanco(chip.id)}
                className="group px-5 sm:px-6 py-3.5 sm:py-4 rounded-2xl bg-white hover:bg-indigo-600 text-indigo-950 hover:text-white border-2 border-indigo-200 hover:border-indigo-600 shadow-sm hover:shadow-md transition-all transform hover:-translate-y-1 active:scale-95 cursor-grab active:cursor-grabbing font-black font-['Fredoka'] text-2xl sm:text-3xl tracking-wider select-none flex items-center gap-2"
                title="Arrastra esta sílaba hacia una casilla o pulsa sobre ella"
              >
                <span>{chip.silaba}</span>
                <span className="text-xs opacity-40 group-hover:opacity-100 transition-opacity">
                  ⠿
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-3 text-xs font-bold text-indigo-700 bg-white/60 rounded-2xl border border-indigo-100">
            {estadoValidacion === 'acierto'
              ? '✨ ¡Excelente! Todas las sílabas están en su sitio.'
              : 'Todas las sílabas están colocadas en las casillas.'}
          </div>
        )}
      </div>

      {/* RESUMEN FINAL SI SE COMPLETARON TODAS LAS PALABRAS */}
      {todosCompletados && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-3xl p-6 text-white text-center shadow-lg space-y-3 animate-in zoom-in-95 duration-300">
          <div className="w-14 h-14 rounded-full bg-white/20 mx-auto flex items-center justify-center text-3xl shadow-inner">
            🏆
          </div>
          <h4 className="text-2xl font-black font-['Fredoka']">
            ¡Misión de Sílabas Superada con Éxito!
          </h4>
          <p className="text-sm text-emerald-100 max-w-lg mx-auto font-medium">
            Has ordenado correctamente las {listaPalabras.length} palabras del reto. Tu agilidad visual y conciencia fonológica están al máximo nivel.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setPalabrasSuperadas([]);
                setPalabraIndex(0);
                setPuntosAcumulados(0);
              }}
              className="bg-white text-slate-900 hover:bg-emerald-50 font-black px-5 py-2.5 rounded-2xl text-xs transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-emerald-700" />
              <span>Practicar de Nuevo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
