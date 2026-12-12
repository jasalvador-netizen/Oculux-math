import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { OrdenarSentenciaEjercicio } from '../data/estrategias/types';
import { gameAudio } from '../utils/gameAudioAndEffects';

interface OrdenarSentenciasGameProps {
  ejercicios: OrdenarSentenciaEjercicio[];
  vidas: number;
  onEjercicioSuperado?: (index: number, fueLimpio: boolean, puntos: number) => void;
  onError?: (mensaje: string, pista: string) => void;
  onJuegoCompletado?: (aciertosLimpios: number, total: number, fallos: number) => void;
}

interface FragmentoItem {
  id: string;
  texto: string;
}

export const OrdenarSentenciasGame: React.FC<OrdenarSentenciasGameProps> = ({
  ejercicios,
  vidas,
  onEjercicioSuperado,
  onError,
  onJuegoCompletado,
}) => {
  const [indiceActual, setIndiceActual] = useState<number>(0);
  const [seleccionados, setSeleccionados] = useState<FragmentoItem[]>([]);
  const [superados, setSuperados] = useState<number[]>([]);
  const [fallados, setFallados] = useState<number[]>([]);
  const [estado, setEstado] = useState<'jugando' | 'acierto' | 'error'>('jugando');
  const [notificadoFin, setNotificadoFin] = useState<boolean>(false);

  const ejercicioActual = ejercicios[indiceActual] || ejercicios[0];

  // Resetear si cambia el conjunto de ejercicios (cambio de misión)
  useEffect(() => {
    setIndiceActual(0);
    setSeleccionados([]);
    setSuperados([]);
    setFallados([]);
    setEstado('jugando');
    setNotificadoFin(false);
  }, [ejercicios]);

  // Preparar fragmentos disponibles barajados aleatoriamente y garantizando orden distinto al correcto
  const todosFragmentos: FragmentoItem[] = useMemo(() => {
    if (!ejercicioActual) return [];
    const origen =
      ejercicioActual.fragmentosDesordenados && ejercicioActual.fragmentosDesordenados.length > 0
        ? [...ejercicioActual.fragmentosDesordenados]
        : [...ejercicioActual.ordenCorrecto];

    const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
    const objetivo = ejercicioActual.ordenCorrecto.map(norm);
    const barajar = (arr: string[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    let elegido = origen;
    if (origen.length > 1) {
      let hallado = false;
      for (let t = 0; t < 40; t++) {
        const cand = barajar(origen);
        const candNorm = cand.map(norm);
        const sinPuntosFijos = candNorm.every((v, idx) => v !== objetivo[idx]);
        if (sinPuntosFijos) {
          elegido = cand;
          hallado = true;
          break;
        }
      }
      if (!hallado) {
        for (let t = 0; t < 20; t++) {
          const cand = barajar(origen);
          if (cand.map(norm).join('||') !== objetivo.join('||')) {
            elegido = cand;
            hallado = true;
            break;
          }
        }
      }
      if (!hallado) {
        elegido = [...origen.slice(1), origen[0]];
      }
    }

    return elegido.map((txt, idx) => ({
      id: `frag_${indiceActual}_${idx}_${txt}`,
      texto: txt,
    }));
  }, [ejercicioActual, indiceActual]);

  useEffect(() => {
    setSeleccionados([]);
    setEstado('jugando');
  }, [indiceActual, ejercicios]);

  if (!ejercicioActual || ejercicios.length === 0) {
    return null;
  }

  const esSecuencia =
    ejercicioActual.tipo === 'secuencia_oraciones' ||
    ejercicioActual.ordenCorrecto.some((f) => f.trim().split(/\s+/).length > 3);

  const disponibles = todosFragmentos.filter(
    (frag) => !seleccionados.some((s) => s.id === frag.id)
  );

  const yaSuperado = superados.includes(indiceActual);

  const handleAgregarFragmento = (frag: FragmentoItem) => {
    if (vidas <= 0 || yaSuperado) return;
    gameAudio.playPop();
    setSeleccionados((prev) => [...prev, frag]);
    setEstado('jugando');
  };

  const handleQuitarFragmento = (fragId: string) => {
    if (vidas <= 0 || yaSuperado) return;
    gameAudio.playPop();
    setSeleccionados((prev) => prev.filter((f) => f.id !== fragId));
    setEstado('jugando');
  };

  const handleMover = (pos: number, dir: -1 | 1) => {
    if (vidas <= 0 || yaSuperado) return;
    const destino = pos + dir;
    if (destino < 0 || destino >= seleccionados.length) return;
    gameAudio.playPop();
    setSeleccionados((prev) => {
      const copia = [...prev];
      [copia[pos], copia[destino]] = [copia[destino], copia[pos]];
      return copia;
    });
    setEstado('jugando');
  };

  const handleComprobar = () => {
    if (vidas <= 0 || !ejercicioActual) return;
    if (seleccionados.length < ejercicioActual.ordenCorrecto.length) return;

    const normalizar = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
    const esCorrecto = seleccionados.every(
      (item, idx) => normalizar(item.texto) === normalizar(ejercicioActual.ordenCorrecto[idx] || '')
    );

    if (esCorrecto) {
      gameAudio.playSuccess();
      setEstado('acierto');
      const yaHabiaFallado = fallados.includes(indiceActual);
      const fueLimpio = !yaHabiaFallado;

      if (!superados.includes(indiceActual)) {
        const nuevosSuperados = [...superados, indiceActual];
        setSuperados(nuevosSuperados);
        onEjercicioSuperado?.(indiceActual, fueLimpio, fueLimpio ? 100 : 25);

        if (nuevosSuperados.length === ejercicios.length && !notificadoFin) {
          setNotificadoFin(true);
          const limpios = nuevosSuperados.filter((i) => !fallados.includes(i)).length;
          onJuegoCompletado?.(limpios, ejercicios.length, fallados.length);
        }
      }
    } else {
      setEstado('error');
      const yaHabiaFallado = fallados.includes(indiceActual);
      if (!yaHabiaFallado) {
        setFallados((prev) => [...prev, indiceActual]);
      }
      const fraseObjetivo = esSecuencia
        ? `Paso 1: "${ejercicioActual.ordenCorrecto[0]}"...`
        : `Orden esperado empieza por: "${ejercicioActual.ordenCorrecto.slice(0, 2).join(' ')}..."`;
      onError?.(
        'El orden de la sentencia todavía no es correcto. Revisa la secuencia y vuelve a intentarlo.',
        ejercicioActual.pista || fraseObjetivo
      );
    }
  };

  const todosCompletados = superados.length >= ejercicios.length;

  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-sky-50 text-slate-900 border-2 border-indigo-200 rounded-3xl p-5 sm:p-7 space-y-5 shadow-xs">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-3">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
            🧩 Ordenar Sentencias ({superados.length} / {ejercicios.length})
          </span>
          <h4 className="text-lg font-black text-indigo-950 font-['Fredoka'] mt-1">
            {ejercicioActual.titulo || 'Construye y ordena las sentencias correctamente'}
          </h4>
          {ejercicioActual.instruccion && (
            <p className="text-xs text-slate-600 font-medium">{ejercicioActual.instruccion}</p>
          )}
        </div>

        {/* Navegador de ejercicios */}
        {ejercicios.length > 1 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {ejercicios.map((_, idx) => {
              const ok = superados.includes(idx);
              const fail = fallados.includes(idx);
              const activo = idx === indiceActual;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    gameAudio.playPop();
                    setIndiceActual(idx);
                  }}
                  className={`w-8 h-8 rounded-xl text-xs font-black transition-all cursor-pointer border-2 ${
                    activo
                      ? 'bg-indigo-600 text-white border-indigo-800 scale-105 shadow-sm'
                      : ok
                      ? fail
                        ? 'bg-amber-100 text-amber-900 border-amber-400'
                        : 'bg-emerald-100 text-emerald-900 border-emerald-400'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {ok ? '✓' : idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Pista opcional */}
      {ejercicioActual.pista && (
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-900 bg-indigo-100/70 px-3.5 py-2 rounded-xl border border-indigo-200">
          <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Pista: {ejercicioActual.pista}</span>
        </div>
      )}

      {/* Zona de construcción ordenada */}
      <div className="space-y-2">
        <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
          1. Tu respuesta ordenada ({seleccionados.length} / {ejercicioActual.ordenCorrecto.length}):
        </span>

        {yaSuperado ? (
          <div className="p-4 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 space-y-2">
            <div className="flex items-center gap-2 font-black text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              <span>¡Sentencia ordenada correctamente!</span>
            </div>
            {esSecuencia ? (
              <ol className="list-decimal list-inside space-y-1 text-xs font-bold">
                {ejercicioActual.ordenCorrecto.map((txt, i) => (
                  <li key={i}>{txt}</li>
                ))}
              </ol>
            ) : (
              <p className="text-base font-black font-['Fredoka']">
                «{ejercicioActual.ordenCorrecto.join(' ')}»
              </p>
            )}
          </div>
        ) : (
          <div
            className={`min-h-[84px] p-4 rounded-2xl border-2 border-dashed transition-all ${
              estado === 'error'
                ? 'bg-rose-50 border-rose-400'
                : 'bg-white border-indigo-300'
            }`}
          >
            {seleccionados.length === 0 ? (
              <p className="text-xs text-slate-400 font-bold text-center py-4">
                Toca los bloques de abajo en el orden correcto para construir la sentencia...
              </p>
            ) : esSecuencia ? (
              <div className="space-y-2">
                {seleccionados.map((frag, idx) => (
                  <div
                    key={frag.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{frag.texto}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMover(idx, -1)}
                        className="px-2 py-1 rounded bg-white text-slate-800 border border-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Subir"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === seleccionados.length - 1}
                        onClick={() => handleMover(idx, 1)}
                        className="px-2 py-1 rounded bg-white text-slate-800 border border-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Bajar"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuitarFragmento(frag.id)}
                        className="px-2 py-1 rounded bg-rose-100 text-rose-700 font-black cursor-pointer"
                        title="Quitar"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {seleccionados.map((frag, idx) => (
                  <button
                    key={frag.id}
                    type="button"
                    onClick={() => handleQuitarFragmento(frag.id)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-rose-600 text-white font-black text-sm shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 font-['Fredoka']"
                    title="Toca para devolver al banco"
                  >
                    <span className="text-[10px] opacity-75">{idx + 1}.</span>
                    <span>{frag.texto}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Banco de bloques disponibles */}
      {!yaSuperado && disponibles.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-black text-slate-500 uppercase tracking-wider block">
            2. Toca cada bloque en orden:
          </span>
          <div className={esSecuencia ? 'grid grid-cols-1 gap-2' : 'flex flex-wrap gap-2'}>
            {disponibles.map((frag) => (
              <button
                key={frag.id}
                type="button"
                disabled={vidas <= 0}
                onClick={() => handleAgregarFragmento(frag)}
                className={`px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 border-2 border-slate-200 hover:border-amber-400 text-slate-900 font-bold shadow-xs transition-all cursor-pointer text-left ${
                  esSecuencia ? 'text-xs' : "text-sm font-black font-['Fredoka']"
                }`}
              >
                + {frag.texto}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Botones de acción */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-indigo-100">
        {!yaSuperado ? (
          <>
            <button
              type="button"
              disabled={seleccionados.length === 0}
              onClick={() => {
                gameAudio.playPop();
                setSeleccionados([]);
                setEstado('jugando');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>

            <button
              type="button"
              disabled={seleccionados.length < ejercicioActual.ordenCorrecto.length || vidas <= 0}
              onClick={handleComprobar}
              className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-black text-sm shadow-md flex items-center gap-2 cursor-pointer transition-all"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Comprobar Sentencia</span>
            </button>
          </>
        ) : (
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs font-black text-emerald-700 flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              {todosCompletados
                ? '¡Has completado todas las sentencias!'
                : 'Pulsa en la siguiente sentencia para continuar'}
            </span>
            {indiceActual < ejercicios.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setIndiceActual((i) => i + 1);
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span>Siguiente Sentencia</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {todosCompletados && (
        <div className="p-3.5 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-950 text-xs font-black flex items-center justify-center gap-2">
          <Trophy className="w-5 h-5 text-emerald-700" />
          <span>
            ¡Reto de Ordenar Sentencias superado! ({superados.filter((i) => !fallados.includes(i)).length} /{' '}
            {ejercicios.length} aciertos al primer intento)
          </span>
        </div>
      )}
    </div>
  );
};
