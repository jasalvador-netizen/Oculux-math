import React, { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Sparkles, HelpCircle, RotateCcw, X } from 'lucide-react';
import {
  BloqueContarCuadricula,
  CeldaSeleccionMultiple,
  ElegirEnParrafoComprensionItem,
  EtiquetaImagenZona,
  ObjetivoHotspotVisual,
  OracionUsoItem,
  PalabraIntrusaGrupo,
  PalabraRelacionadaSemanticaItem,
  RelacionarParejasComprensionItem,
} from '../data/estrategias/types';
import { gameAudio } from '../utils/gameAudioAndEffects';

interface CommonCallbacks {
  vidas: number;
  onAcierto: (puntos: number) => void;
  onFallo: (mensaje: string, pista: string) => void;
  onCompletado: (aciertosLimpios: number, total: number, fallos: number) => void;
}

function normalizarTexto(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,;:¡!¿?«»"()]/g, '');
}

function barajarArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function barajarDerangement<T>(items: T[], sameItem: (a: T, b: T) => boolean): T[] {
  if (items.length <= 1) return [...items];
  for (let attempt = 0; attempt < 40; attempt++) {
    const cand = barajarArray(items);
    if (cand.every((el, idx) => !sameItem(el, items[idx]))) {
      return cand;
    }
  }
  return [...items.slice(1), items[0]];
}

// ============================================================================
// 1. USO EN ORACIÓN (01 Termómetro, 03 Sultán, 12 Incendio)
// ============================================================================
export const UsoEnOracionGame: React.FC<
  { items: OracionUsoItem[] } & CommonCallbacks
> = ({ items, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resueltas, setResueltas] = useState<Record<string, number>>({});
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const frasesBarajadasPorItem = useMemo(() => {
    const mapa: Record<string, { texto: string; origIdx: 0 | 1 }[]> = {};
    items.forEach((it) => {
      mapa[it.id] = barajarArray(
        it.frases.map((texto, origIdx) => ({ texto, origIdx: origIdx as 0 | 1 }))
      );
    });
    return mapa;
  }, [items]);

  const aciertosLimpios = items.filter(
    (it) => resueltas[it.id] === it.correctaIndex && !falladas.includes(it.id)
  ).length;
  const totalResueltas = items.filter((it) => resueltas[it.id] === it.correctaIndex).length;

  useEffect(() => {
    if (!notificado && items.length > 0 && totalResueltas === items.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, items.length, falladas.length);
    }
  }, [totalResueltas, items.length, aciertosLimpios, falladas.length, notificado, onCompletado]);

  const handleElegir = (item: OracionUsoItem, idx: 0 | 1) => {
    if (vidas <= 0 || resueltas[item.id] === item.correctaIndex) return;
    if (idx === item.correctaIndex) {
      const yaFallo = falladas.includes(item.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltas((prev) => ({ ...prev, [item.id]: idx }));
    } else {
      if (!falladas.includes(item.id)) {
        setFalladas((prev) => [...prev, item.id]);
        onFallo(
          `En «${item.palabra}», esa frase no utiliza correctamente su significado.`,
          item.explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950">
        <span>Selecciona en cada palabra la oración donde esté empleada correctamente:</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {aciertosLimpios} / {items.length} Aciertos
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => {
          const ok = resueltas[item.id] === item.correctaIndex;
          const conFallo = falladas.includes(item.id);
          const frasesBarajadas = frasesBarajadasPorItem[item.id] || item.frases.map((texto, origIdx) => ({ texto, origIdx: origIdx as 0 | 1 }));
          return (
            <div
              key={item.id}
              className={`rounded-2xl border-2 p-4 space-y-2.5 transition-all text-slate-900 ${
                ok
                  ? conFallo
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-emerald-50 border-emerald-400'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black font-['Fredoka'] text-slate-900">
                  {idx + 1}. {item.palabra}
                </span>
                {ok && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    ✓ Correcta
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {frasesBarajadas.map(({ texto, origIdx }) => {
                  const esEstaCorrecta = ok && origIdx === item.correctaIndex;
                  return (
                    <button
                      key={origIdx}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => handleElegir(item, origIdx)}
                      className={`w-full text-left p-3 rounded-xl border-2 text-xs font-semibold transition-all cursor-pointer ${
                        esEstaCorrecta
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                          : ok
                          ? 'bg-slate-100 text-slate-400 border-slate-200'
                          : 'bg-slate-50 hover:bg-amber-50 hover:border-amber-400 text-slate-800 border-slate-200'
                      }`}
                    >
                      {texto}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 2. PALABRA INTRUSA (02 Receta, 08 Burros, 09 Leo, 10 Barco, 11 Daniel)
// ============================================================================
export const PalabraIntrusaGame: React.FC<
  { grupos: PalabraIntrusaGrupo[] } & CommonCallbacks
> = ({ grupos, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resueltos, setResueltos] = useState<Record<string, boolean>>({});
  const [fallados, setFallados] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const palabrasBarajadasPorGrupo = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    grupos.forEach((g) => {
      mapa[g.id] = barajarArray(g.palabras);
    });
    return mapa;
  }, [grupos]);

  const aciertosLimpios = grupos.filter((g) => resueltos[g.id] && !fallados.includes(g.id)).length;
  const totalResueltos = grupos.filter((g) => resueltos[g.id]).length;

  useEffect(() => {
    if (!notificado && grupos.length > 0 && totalResueltos === grupos.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, grupos.length, fallados.length);
    }
  }, [totalResueltos, grupos.length, aciertosLimpios, fallados.length, notificado, onCompletado]);

  const handleTap = (grupo: PalabraIntrusaGrupo, palabra: string) => {
    if (vidas <= 0 || resueltos[grupo.id]) return;
    if (normalizarTexto(palabra) === normalizarTexto(grupo.intrusa)) {
      const yaFallo = fallados.includes(grupo.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltos((prev) => ({ ...prev, [grupo.id]: true }));
    } else {
      if (!fallados.includes(grupo.id)) {
        setFallados((prev) => [...prev, grupo.id]);
        onFallo(
          `«${palabra}» sí pertenece al significado o grupo común de esta tarjeta.`,
          grupo.explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950">
        <span>Toca en cada recuadro la palabra INTRUSA (la que sobra y no guarda relación):</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {aciertosLimpios} / {grupos.length} Aciertos
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {grupos.map((grupo, idx) => {
          const ok = Boolean(resueltos[grupo.id]);
          const palabrasBarajadas = palabrasBarajadasPorGrupo[grupo.id] || grupo.palabras;
          return (
            <div
              key={grupo.id}
              className={`rounded-2xl border-2 p-4 space-y-3 transition-all ${
                ok
                  ? fallados.includes(grupo.id)
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-emerald-50 border-emerald-400'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Recuadro #{idx + 1}
                  {grupo.enunciado ? ` • ${grupo.enunciado}` : ''}
                </span>
                {ok && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    ✓ Intrusa: {grupo.intrusa}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {palabrasBarajadas.map((pal, pIdx) => {
                  const esIntrusa = normalizarTexto(pal) === normalizarTexto(grupo.intrusa);
                  return (
                    <button
                      key={pIdx}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => handleTap(grupo, pal)}
                      className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-black border-2 transition-all cursor-pointer ${
                        ok && esIntrusa
                          ? 'bg-rose-600 text-white border-rose-700 line-through shadow-sm'
                          : ok
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                          : 'bg-slate-50 hover:bg-amber-100 text-slate-800 border-slate-300 hover:scale-102'
                      }`}
                    >
                      {pal}
                    </button>
                  );
                })}
              </div>

              {ok && (
                <p className="text-xs font-semibold text-emerald-900 bg-white/80 rounded-xl p-2.5 border border-emerald-200">
                  💡 {grupo.explicacion}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 3. ETIQUETAR PARTES DE UNA IMAGEN (07 Cupón ONCE)
// ============================================================================
export const EtiquetarImagenGame: React.FC<
  {
    imagenSrc: string;
    imagenAlt: string;
    puntos: EtiquetaImagenZona[];
  } & CommonCallbacks
> = ({ imagenSrc, imagenAlt, puntos, vidas, onAcierto, onFallo, onCompletado }) => {
  const puntosBarajados = useMemo(
    () => barajarDerangement(puntos, (a, b) => a.id === b.id),
    [puntos]
  );

  const [etiquetaActivaId, setEtiquetaActivaId] = useState<string | null>(
    puntosBarajados[0]?.id || null
  );
  const [resueltas, setResueltas] = useState<string[]>([]);
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  useEffect(() => {
    setEtiquetaActivaId(puntosBarajados[0]?.id || null);
  }, [puntosBarajados]);

  const aciertosLimpios = resueltas.filter((id) => !falladas.includes(id)).length;

  useEffect(() => {
    if (!notificado && puntos.length > 0 && resueltas.length === puntos.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, puntos.length, falladas.length);
    }
  }, [resueltas.length, puntos.length, aciertosLimpios, falladas.length, notificado, onCompletado]);

  const handleZonaClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (vidas <= 0 || !etiquetaActivaId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const puntoObjetivo = puntos.find((p) => p.id === etiquetaActivaId);
    if (!puntoObjetivo) return;

    const dentro = puntoObjetivo.zonas.some(
      (z) => xPct >= z.x - z.rx && xPct <= z.x + z.rx && yPct >= z.y - z.ry && yPct <= z.y + z.ry
    );

    if (dentro) {
      const yaFallo = falladas.includes(puntoObjetivo.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      const nuevas = [...resueltas, puntoObjetivo.id];
      setResueltas(nuevas);
      const siguiente = puntosBarajados.find((p) => !nuevas.includes(p.id));
      setEtiquetaActivaId(siguiente ? siguiente.id : null);
    } else {
      if (!falladas.includes(puntoObjetivo.id)) {
        setFalladas((prev) => [...prev, puntoObjetivo.id]);
        onFallo(
          `Esa zona no corresponde a «${puntoObjetivo.etiqueta}».`,
          'Observa los recuadros punteados y busca el dato exacto impreso en el documento.'
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950">
        <span>1. Elige una etiqueta abajo y 2. Toca sobre la imagen dónde se encuentra:</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {resueltas.length} / {puntos.length} Etiquetadas
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {puntosBarajados.map((p) => {
          const ok = resueltas.includes(p.id);
          const activa = etiquetaActivaId === p.id;
          return (
            <button
              key={p.id}
              type="button"
              disabled={ok}
              onClick={() => {
                gameAudio.playPop();
                setEtiquetaActivaId(p.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                ok
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : activa
                  ? 'bg-amber-400 text-slate-950 border-slate-900 ring-2 ring-amber-300 scale-105'
                  : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-300'
              }`}
            >
              {ok && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              <span>{p.etiqueta}</span>
            </button>
          );
        })}
      </div>

      <div className="relative rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-sm max-w-3xl mx-auto">
        <img src={imagenSrc} alt={imagenAlt} className="w-full h-auto block select-none" />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          onClick={handleZonaClick}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        >
          {puntos.map((p) =>
            p.zonas.map((z, zIdx) => {
              const ok = resueltas.includes(p.id);
              return (
                <rect
                  key={`${p.id}_${zIdx}`}
                  x={z.x - z.rx}
                  y={z.y - z.ry}
                  width={z.rx * 2}
                  height={z.ry * 2}
                  rx="2"
                  fill={ok ? 'rgba(16, 185, 129, 0.28)' : 'rgba(245, 158, 11, 0.08)'}
                  stroke={ok ? '#059669' : '#f59e0b'}
                  strokeWidth="0.6"
                  strokeDasharray={ok ? undefined : '1.5 1'}
                />
              );
            })
          )}
        </svg>
      </div>
    </div>
  );
};

// ============================================================================
// 4. CONTAR EN CUADRÍCULA / LISTAS / BALONES (01, 03, 04, 10, 11)
// ============================================================================
export const ContarEnCuadriculaGame: React.FC<
  { bloques: BloqueContarCuadricula[] } & CommonCallbacks
> = ({ bloques, vidas, onAcierto, onFallo, onCompletado }) => {
  const [conteosTexto, setConteosTexto] = useState<Record<string, string>>({});
  const [objetivosCorrectos, setObjetivosCorrectos] = useState<Record<string, boolean>>({});
  const [objetivosConErrorVisual, setObjetivosConErrorVisual] = useState<Record<string, boolean>>({});
  const [objetivosFallados, setObjetivosFallados] = useState<string[]>([]);
  const [bloquesResueltos, setBloquesResueltos] = useState<string[]>([]);
  const [avisoIncompletoPorBloque, setAvisoIncompletoPorBloque] = useState<Record<string, boolean>>({});
  const [notificado, setNotificado] = useState(false);

  const totalObjetivos = useMemo(
    () => bloques.reduce((acc, b) => acc + b.objetivos.length, 0),
    [bloques]
  );

  const aciertosLimpiosObjetivos = useMemo(() => {
    let limpios = 0;
    bloques.forEach((b) => {
      b.objetivos.forEach((obj) => {
        const key = `${b.id}_${obj.etiqueta}`;
        if (objetivosCorrectos[key] && !objetivosFallados.includes(key)) {
          limpios += 1;
        }
      });
    });
    return limpios;
  }, [bloques, objetivosCorrectos, objetivosFallados]);

  useEffect(() => {
    if (!notificado && bloques.length > 0 && bloquesResueltos.length === bloques.length) {
      setNotificado(true);
      onCompletado(aciertosLimpiosObjetivos, totalObjetivos, objetivosFallados.length);
    }
  }, [
    bloquesResueltos.length,
    bloques.length,
    aciertosLimpiosObjetivos,
    totalObjetivos,
    objetivosFallados.length,
    notificado,
    onCompletado,
  ]);

  const comprobarBloque = (b: BloqueContarCuadricula) => {
    if (vidas <= 0 || bloquesResueltos.includes(b.id)) return;

    const vacios: string[] = [];
    const incorrectos: string[] = [];
    const nuevosCorrectos: Record<string, boolean> = { ...objetivosCorrectos };
    const nuevosErroresVisuales: Record<string, boolean> = { ...objetivosConErrorVisual };
    const nuevosFallados = [...objetivosFallados];

    b.objetivos.forEach((obj) => {
      const key = `${b.id}_${obj.etiqueta}`;
      const raw = (conteosTexto[key] ?? '').trim();
      if (raw === '' || Number.isNaN(Number(raw))) {
        vacios.push(obj.etiqueta);
        nuevosErroresVisuales[key] = true;
        return;
      }
      const val = Number.parseInt(raw, 10);
      if (val === obj.totalCorrecto) {
        nuevosCorrectos[key] = true;
        nuevosErroresVisuales[key] = false;
      } else {
        incorrectos.push(obj.etiqueta);
        nuevosCorrectos[key] = false;
        nuevosErroresVisuales[key] = true;
        if (!nuevosFallados.includes(key)) {
          nuevosFallados.push(key);
        }
      }
    });

    setObjetivosCorrectos(nuevosCorrectos);
    setObjetivosConErrorVisual(nuevosErroresVisuales);

    if (vacios.length > 0) {
      setAvisoIncompletoPorBloque((prev) => ({ ...prev, [b.id]: true }));
      gameAudio.playError();
      return;
    }

    setAvisoIncompletoPorBloque((prev) => ({ ...prev, [b.id]: false }));

    if (incorrectos.length === 0) {
      const bloqueTuvoFallo = b.objetivos.some((obj) =>
        nuevosFallados.includes(`${b.id}_${obj.etiqueta}`)
      );
      gameAudio.playSuccess();
      onAcierto(bloqueTuvoFallo ? 50 : 120);
      setBloquesResueltos((prev) => [...prev, b.id]);
    } else {
      const huboFalloNuevo = nuevosFallados.length > objetivosFallados.length;
      setObjetivosFallados(nuevosFallados);
      if (huboFalloNuevo) {
        onFallo(
          `Revisa con la vista el recuento de: ${incorrectos.join(', ')}.`,
          'Recorre cada fila de izquierda a derecha solo con los ojos, sin señalar con el dedo, y escribe el número exacto.'
        );
      } else {
        gameAudio.playError();
        onFallo(
          `Todavía no coincide el número escrito en: ${incorrectos.join(', ')}.`,
          'Repasa despacio cada fila de izquierda a derecha y corrige solo las casillas marcadas en rojo.'
        );
      }
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {bloques.map((b) => {
        const resuelto = bloquesResueltos.includes(b.id);
        const faltaRellenar = Boolean(avisoIncompletoPorBloque[b.id]);
        return (
          <div
            key={b.id}
            className={`rounded-3xl border-2 p-5 space-y-4 transition-all ${
              resuelto
                ? 'bg-emerald-50/70 border-emerald-400'
                : 'bg-white border-indigo-200 shadow-xs'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h4 className="font-black text-base text-slate-900 font-['Fredoka']">{b.titulo}</h4>
              {resuelto ? (
                <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">
                  ✓ ¡Bloque completado!
                </span>
              ) : (
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                  👁️ Cuenta solo con la vista y escribe el número en cada casilla
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
              {/* Visualización limpia y estática: Imagen, Cuadrícula 6x6 o Lista de palabras */}
              <div className="flex justify-center">
                {b.tipoVisual === 'imagen_matriz' && b.imagenSrc && (
                  <img
                    src={b.imagenSrc}
                    alt={b.imagenAlt || b.titulo}
                    className="w-full max-w-md mx-auto rounded-2xl border-2 border-slate-200 shadow-xs select-none"
                  />
                )}

                {b.tipoVisual === 'matriz_caracteres' && b.filas && (
                  <div className="inline-block mx-auto bg-slate-900 p-4 rounded-2xl border-2 border-indigo-400/60 space-y-1.5 select-none shadow-sm">
                    {b.filas.map((fila, rIdx) => (
                      <div key={rIdx} className="flex gap-1.5 justify-center">
                        {fila.map((celda, cIdx) => (
                          <div
                            key={cIdx}
                            className="min-w-9 sm:min-w-10 h-9 sm:h-10 px-1.5 rounded-lg font-mono font-black text-base sm:text-lg bg-white/10 text-white flex items-center justify-center border border-white/10"
                          >
                            {celda}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {b.tipoVisual === 'lista_palabras' && b.listaPalabras && (
                  <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-50 p-4 rounded-2xl border-2 border-slate-200 select-none">
                    {b.listaPalabras.map((pal, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border bg-white text-slate-800 border-slate-200 text-center"
                      >
                        {pal}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Casillas para escribir el número contado */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {b.objetivos.map((obj) => {
                    const key = `${b.id}_${obj.etiqueta}`;
                    const valorTexto = conteosTexto[key] ?? '';
                    const esOk = Boolean(objetivosCorrectos[key]);
                    const conError = Boolean(objetivosConErrorVisual[key]);

                    return (
                      <label
                        key={obj.etiqueta}
                        className={`p-3 rounded-2xl border-2 text-center space-y-2 block transition-all ${
                          resuelto || esOk
                            ? 'bg-emerald-100 border-emerald-400'
                            : conError
                            ? 'bg-rose-50 border-rose-400'
                            : 'bg-slate-50 border-slate-200 focus-within:border-indigo-500 focus-within:bg-indigo-50/40'
                        }`}
                      >
                        <div className="font-black text-sm text-slate-900 flex items-center justify-center gap-1.5">
                          {obj.icono && <span className="text-xl">{obj.icono}</span>}
                          <span>{obj.etiqueta}</span>
                          {esOk && <span className="text-emerald-700 text-xs">✓</span>}
                        </div>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={99}
                          disabled={resuelto || esOk || vidas <= 0}
                          placeholder="?"
                          value={valorTexto}
                          onChange={(e) => {
                            const limpio = e.target.value.replace(/[^0-9]/g, '').slice(0, 2);
                            setConteosTexto((prev) => ({ ...prev, [key]: limpio }));
                            if (objetivosConErrorVisual[key]) {
                              setObjetivosConErrorVisual((prev) => ({ ...prev, [key]: false }));
                            }
                            if (faltaRellenar) {
                              setAvisoIncompletoPorBloque((prev) => ({ ...prev, [b.id]: false }));
                            }
                          }}
                          className={`w-20 mx-auto block text-center text-lg font-mono font-black py-1.5 rounded-xl border-2 outline-none transition-all ${
                            resuelto || esOk
                              ? 'bg-white border-emerald-500 text-emerald-900'
                              : conError
                              ? 'bg-white border-rose-500 text-rose-900'
                              : 'bg-white border-slate-300 focus:border-indigo-600 text-indigo-950'
                          }`}
                        />
                      </label>
                    );
                  })}
                </div>

                {faltaRellenar && !resuelto && (
                  <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-center">
                    Escribe un número en todas las casillas marcadas antes de comprobar.
                  </p>
                )}

                {!resuelto && (
                  <button
                    type="button"
                    disabled={vidas <= 0}
                    onClick={() => comprobarBloque(b)}
                    className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-black text-sm shadow-md cursor-pointer transition-all"
                  >
                    ✓ Comprobar Recuento de este Bloque
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 5. BUSCAR OBJETOS O DIFERENCIAS SOBRE ILUSTRACIONES (02, 05, 08)
// ============================================================================
export const BuscarHotspotsGame: React.FC<
  {
    modo: 'objetos' | 'diferencias';
    imagenReferenciaSrc?: string;
    imagenReferenciaAlt?: string;
    imagenInteractivaSrc: string;
    imagenInteractivaAlt: string;
    objetivos: ObjetivoHotspotVisual[];
  } & CommonCallbacks
> = ({
  modo,
  imagenReferenciaSrc,
  imagenReferenciaAlt,
  imagenInteractivaSrc,
  imagenInteractivaAlt,
  objetivos,
  vidas,
  onAcierto,
  onFallo,
  onCompletado,
}) => {
  const [encontrados, setEncontrados] = useState<string[]>([]);
  const [errores, setErrores] = useState(0);
  const [ultimoToque, setUltimoToque] = useState<{ x: number; y: number; ok: boolean } | null>(null);
  const [pistaActivaId, setPistaActivaId] = useState<string | null>(null);
  const [notificado, setNotificado] = useState(false);

  useEffect(() => {
    if (!notificado && objetivos.length > 0 && encontrados.length === objetivos.length) {
      setNotificado(true);
      const limpios = Math.max(1, objetivos.length - errores);
      onCompletado(limpios, objetivos.length, errores);
    }
  }, [encontrados.length, objetivos.length, errores, notificado, onCompletado]);

  const handleClickImagen = (e: React.MouseEvent<SVGSVGElement>) => {
    if (vidas <= 0 || encontrados.length >= objetivos.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;

    const match = objetivos.find(
      (obj) =>
        !encontrados.includes(obj.id) &&
        obj.zonas.some(
          (z) => xPct >= z.x - z.rx && xPct <= z.x + z.rx && yPct >= z.y - z.ry && yPct <= z.y + z.ry
        )
    );

    if (match) {
      gameAudio.playSuccess();
      onAcierto(100);
      setEncontrados((prev) => [...prev, match.id]);
      setPistaActivaId(null);
      setUltimoToque({ x: xPct, y: yPct, ok: true });
    } else {
      const yaEncontrado = objetivos.find(
        (obj) =>
          encontrados.includes(obj.id) &&
          obj.zonas.some(
            (z) => xPct >= z.x - z.rx && xPct <= z.x + z.rx && yPct >= z.y - z.ry && yPct <= z.y + z.ry
          )
      );
      if (yaEncontrado) return;

      setErrores((n) => n + 1);
      setUltimoToque({ x: xPct, y: yPct, ok: false });
      onFallo(
        modo === 'diferencias'
          ? 'En ese punto ambas imágenes son iguales.'
          : 'Ahí no está ninguno de los objetos pendientes de la lista.',
        modo === 'diferencias'
          ? 'Compara por zonas (cielo, bordes, objetos, ropa) de izquierda a derecha.'
          : 'Revisa los nombres que faltan en la lista inferior.'
      );
    }
  };

  const darPistaVisual = () => {
    const pendiente = objetivos.find((o) => !encontrados.includes(o.id));
    if (pendiente) {
      gameAudio.playPop();
      setPistaActivaId(pendiente.id);
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-2.5 text-xs font-black text-indigo-950">
        <span>
          {modo === 'diferencias'
            ? 'Toca en la imagen de la derecha las diferencias respecto a la original:'
            : 'Toca en la ilustración cada uno de los objetos de la lista:'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={encontrados.length >= objetivos.length}
            onClick={darPistaVisual}
            className="px-3 py-1 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Pista visual</span>
          </button>
          <span className="px-3 py-1 rounded-full bg-indigo-600 text-white">
            {encontrados.length} / {objetivos.length} Encontrados
          </span>
        </div>
      </div>

      <div
        className={`grid gap-4 items-start ${
          imagenReferenciaSrc ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'
        }`}
      >
        {imagenReferenciaSrc && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block text-center">
              Imagen Original (Referencia)
            </span>
            <div className="rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-xs">
              <img
                src={imagenReferenciaSrc}
                alt={imagenReferenciaAlt || 'Original'}
                className="w-full h-auto block select-none"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          {imagenReferenciaSrc && (
            <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 block text-center">
              👆 Toca aquí las {objetivos.length} diferencias
            </span>
          )}
          <div className="relative rounded-2xl overflow-hidden border-3 border-indigo-400 bg-white shadow-md">
            <img
              src={imagenInteractivaSrc}
              alt={imagenInteractivaAlt}
              className="w-full h-auto block select-none"
            />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              onClick={handleClickImagen}
              className="absolute inset-0 w-full h-full cursor-crosshair"
            >
              {objetivos.map((obj) => {
                const ok = encontrados.includes(obj.id);
                const esPista = pistaActivaId === obj.id;
                if (!ok && !esPista) return null;
                const z = obj.zonas[0];
                return (
                  <ellipse
                    key={obj.id}
                    cx={z.x}
                    cy={z.y}
                    rx={Math.max(4.5, z.rx * 0.9)}
                    ry={Math.max(4.5, z.ry * 0.9)}
                    fill={ok ? 'rgba(16, 185, 129, 0.22)' : 'rgba(250, 204, 21, 0.25)'}
                    stroke={ok ? '#059669' : '#f59e0b'}
                    strokeWidth="1.2"
                    strokeDasharray={esPista ? '2 1.2' : undefined}
                  />
                );
              })}
              {ultimoToque && !ultimoToque.ok && (
                <circle
                  cx={ultimoToque.x}
                  cy={ultimoToque.y}
                  r="3.2"
                  fill="rgba(225, 29, 72, 0.25)"
                  stroke="#e11d48"
                  strokeWidth="0.9"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Checklist visual */}
      <div className="flex flex-wrap gap-2 justify-center">
        {objetivos.map((obj, idx) => {
          const ok = encontrados.includes(obj.id);
          return (
            <span
              key={obj.id}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border flex items-center gap-1.5 ${
                ok
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              <span>{ok ? '✓' : `${idx + 1}.`}</span>
              <span>{modo === 'diferencias' ? (ok ? obj.etiqueta : `Diferencia #${idx + 1}`) : obj.etiqueta}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 6. PALABRA ÚNICA QUE NO SE REPITE (06 Catálogo)
// ============================================================================
export const PalabraUnicaGame: React.FC<
  {
    celdas: { texto: string; estiloClass: string }[][];
    palabraCorrecta: string;
    explicacion: string;
  } & CommonCallbacks
> = ({ celdas, palabraCorrecta, explicacion, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resuelta, setResuelta] = useState(false);
  const [fallos, setFallos] = useState(0);

  const handleClick = (texto: string) => {
    if (resuelta || vidas <= 0) return;
    if (normalizarTexto(texto) === normalizarTexto(palabraCorrecta)) {
      gameAudio.playSuccess();
      onAcierto(150);
      setResuelta(true);
      onCompletado(fallos === 0 ? 1 : 0, 1, fallos);
    } else {
      setFallos((f) => f + 1);
      onFallo(
        `La palabra «${texto}» aparece repetida en la tabla.`,
        'Busca una palabra que solo esté escrita UNA única vez en toda la cuadrícula.'
      );
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950 flex items-center justify-between">
        <span>Encuentra y pulsa la ÚNICA palabra del cuadro que NO se repite:</span>
        {resuelta && (
          <span className="px-3 py-1 rounded-full bg-emerald-600 text-white">
            ✓ {palabraCorrecta}
          </span>
        )}
      </div>

      <div className="max-w-2xl mx-auto border-2 border-slate-800 rounded-2xl overflow-hidden bg-white text-slate-900 shadow-sm">
        <div className="grid grid-cols-3 divide-x divide-y divide-slate-400">
          {celdas.flat().map((c, idx) => {
            const esOk = resuelta && normalizarTexto(c.texto) === normalizarTexto(palabraCorrecta);
            return (
              <button
                key={idx}
                type="button"
                disabled={resuelta || vidas <= 0}
                onClick={() => handleClick(c.texto)}
                className={`p-4 text-center text-slate-900 transition-all cursor-pointer ${
                  esOk
                    ? 'bg-emerald-200 ring-4 ring-inset ring-emerald-600 scale-102'
                    : 'hover:bg-amber-50'
                }`}
              >
                <span className={c.estiloClass}>{c.texto}</span>
              </button>
            );
          })}
        </div>
      </div>

      {resuelta && (
        <div className="p-3 bg-emerald-100 border border-emerald-400 rounded-2xl text-xs font-bold text-emerald-950 text-center">
          🎉 ¡Exacto! {explicacion}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. EMPAREJAR PALABRAS EN ESPEJO / REFLEJO (07 Cupón ONCE)
// ============================================================================
export const EmparejarReflejosGame: React.FC<
  { parejas: { derecha: string; invertida: string }[] } & CommonCallbacks
> = ({ parejas, vidas, onAcierto, onFallo, onCompletado }) => {
  const [selIzq, setSelIzq] = useState<string | null>(null);
  const [resueltas, setResueltas] = useState<string[]>([]);
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const parejasIzqBarajadas = useMemo(() => barajarArray(parejas), [parejas]);

  const invertidasBarajadas = useMemo(
    () => barajarDerangement(parejasIzqBarajadas, (a, b) => a.derecha === b.derecha),
    [parejasIzqBarajadas]
  );

  const aciertosLimpios = resueltas.filter((d) => !falladas.includes(d)).length;

  useEffect(() => {
    if (!notificado && parejas.length > 0 && resueltas.length === parejas.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, parejas.length, falladas.length);
    }
  }, [resueltas.length, parejas.length, aciertosLimpios, falladas.length, notificado, onCompletado]);

  const handleDer = (item: { derecha: string; invertida: string }) => {
    if (!selIzq || vidas <= 0 || resueltas.includes(item.derecha)) return;
    if (selIzq === item.derecha) {
      const yaFallo = falladas.includes(selIzq);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltas((prev) => [...prev, selIzq]);
      setSelIzq(null);
    } else {
      if (!falladas.includes(selIzq)) {
        setFalladas((prev) => [...prev, selIzq]);
        onFallo(
          `«${item.invertida}» no es el reflejo exacto de «${selIzq}».`,
          'Léela empezando por la última letra desde la derecha hacia la izquierda.'
        );
      } else {
        gameAudio.playError();
      }
      setSelIzq(null);
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-2.5 text-xs font-black text-indigo-950 flex items-center justify-between">
        <span>1. Toca una palabra de la izquierda y 2. Únela con su reflejo al revés:</span>
        <span className="px-3 py-1 rounded-full bg-indigo-200">
          {resueltas.length} / {parejas.length} Parejas
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          {parejasIzqBarajadas.map((p) => {
            const ok = resueltas.includes(p.derecha);
            const activa = selIzq === p.derecha;
            return (
              <button
                key={p.derecha}
                type="button"
                disabled={ok || vidas <= 0}
                onClick={() => {
                  gameAudio.playPop();
                  setSelIzq(p.derecha);
                }}
                className={`w-full p-3.5 rounded-2xl border-2 font-black text-sm text-left flex items-center justify-between cursor-pointer ${
                  ok
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                    : activa
                    ? 'bg-amber-300 text-slate-950 border-slate-900 ring-2 ring-amber-200'
                    : 'bg-white hover:bg-indigo-50 text-slate-800 border-slate-200'
                }`}
              >
                <span>{p.derecha}</span>
                {ok && <Check className="w-4 h-4 stroke-[3]" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {invertidasBarajadas.map((p) => {
            const ok = resueltas.includes(p.derecha);
            return (
              <button
                key={p.invertida}
                type="button"
                disabled={ok || !selIzq || vidas <= 0}
                onClick={() => handleDer(p)}
                className={`w-full p-3.5 rounded-2xl border-2 font-mono font-black text-sm text-right flex items-center justify-between cursor-pointer ${
                  ok
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : selIzq
                    ? 'bg-white hover:bg-indigo-50 text-indigo-950 border-indigo-300'
                    : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                }`}
              >
                {ok ? <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> : <span />}
                <span>{p.invertida}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. OBSERVACIÓN DE IMAGEN + PREGUNTAS (09 Letras de madera)
// ============================================================================
export const ObservacionImagenGame: React.FC<
  {
    imagenSrc: string;
    imagenAlt: string;
    preguntas: {
      id: string;
      pregunta: string;
      opciones?: string[];
      respuestasAceptadas: string[];
      explicacion: string;
    }[];
  } & CommonCallbacks
> = ({ imagenSrc, imagenAlt, preguntas, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resueltas, setResueltas] = useState<Record<string, string>>({});
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const opcionesPorPregunta = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    preguntas.forEach((q) => {
      mapa[q.id] = barajarArray(q.opciones || q.respuestasAceptadas);
    });
    return mapa;
  }, [preguntas]);

  const aciertosLimpios = preguntas.filter(
    (q) => Boolean(resueltas[q.id]) && !falladas.includes(q.id)
  ).length;
  const totalResueltas = Object.keys(resueltas).length;

  useEffect(() => {
    if (!notificado && preguntas.length > 0 && totalResueltas === preguntas.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, preguntas.length, falladas.length);
    }
  }, [totalResueltas, preguntas.length, aciertosLimpios, falladas.length, notificado, onCompletado]);

  const handleElegir = (q: (typeof preguntas)[number], opcion: string) => {
    if (vidas <= 0 || resueltas[q.id]) return;
    const ok = q.respuestasAceptadas.some(
      (acc) => normalizarTexto(acc) === normalizarTexto(opcion)
    );
    if (ok) {
      const yaFallo = falladas.includes(q.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltas((prev) => ({ ...prev, [q.id]: opcion }));
    } else {
      if (!falladas.includes(q.id)) {
        setFalladas((prev) => [...prev, q.id]);
        onFallo(`«${opcion}» no coincide con lo que se observa en las fichas de madera.`, q.explicacion);
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start text-slate-900">
      <div className="rounded-2xl overflow-hidden border-2 border-amber-300 bg-white p-2 shadow-sm">
        <img src={imagenSrc} alt={imagenAlt} className="w-full h-auto rounded-xl" />
      </div>

      <div className="space-y-3">
        {preguntas.map((q, idx) => {
          const resp = resueltas[q.id];
          const opcionesBarajadas = opcionesPorPregunta[q.id] || q.opciones || q.respuestasAceptadas;
          return (
            <div
              key={q.id}
              className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                resp ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-slate-900 font-['Fredoka']">
                  {idx + 1}. {q.pregunta}
                </p>
                {resp && <Check className="w-4 h-4 text-emerald-600 stroke-[3] shrink-0" />}
              </div>

              <div className="flex flex-wrap gap-2">
                {opcionesBarajadas.map((opc) => (
                  <button
                    key={opc}
                    type="button"
                    disabled={Boolean(resp) || vidas <= 0}
                    onClick={() => handleElegir(q, opc)}
                    className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                      resp === opc
                        ? 'bg-emerald-600 text-white border-emerald-700'
                        : resp
                        ? 'bg-slate-100 text-slate-400 border-slate-200'
                        : 'bg-amber-50 hover:bg-amber-100 text-slate-900 border-amber-300'
                    }`}
                  >
                    {opc}
                  </button>
                ))}
              </div>
              {resp && <p className="text-xs font-medium text-emerald-900">{q.explicacion}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 9. TEXTO CON HUECOS Y BANCO NUMERADO (04 Discurso entrenador)
// ============================================================================
export const TextoHuecosBancoGame: React.FC<
  {
    textoConSlots: string;
    banco: { num: string; palabra: string }[];
    solucionesNum: string[];
    explicacion: string;
  } & CommonCallbacks
> = ({ textoConSlots, banco, solucionesNum, explicacion, vidas, onAcierto, onFallo, onCompletado }) => {
  const [slotActivo, setSlotActivo] = useState<number>(0);
  const [colocados, setColocados] = useState<Record<number, string>>({});
  const [fallados, setFallados] = useState<number[]>([]);
  const [notificado, setNotificado] = useState(false);

  const aciertosLimpios = solucionesNum.filter(
    (sol, idx) => colocados[idx] === sol && !fallados.includes(idx)
  ).length;
  const totalResueltos = Object.keys(colocados).length;

  useEffect(() => {
    if (!notificado && solucionesNum.length > 0 && totalResueltos === solucionesNum.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, solucionesNum.length, fallados.length);
    }
  }, [totalResueltos, solucionesNum.length, aciertosLimpios, fallados.length, notificado, onCompletado]);

  const handleElegirPalabra = (item: { num: string; palabra: string }) => {
    if (vidas <= 0 || totalResueltos >= solucionesNum.length) return;
    if (colocados[slotActivo]) return;

    if (item.num === solucionesNum[slotActivo]) {
      const yaFallo = fallados.includes(slotActivo);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      const nuevos = { ...colocados, [slotActivo]: item.num };
      setColocados(nuevos);
      const nextIdx = solucionesNum.findIndex((_, i) => !nuevos[i]);
      if (nextIdx !== -1) setSlotActivo(nextIdx);
    } else {
      if (!fallados.includes(slotActivo)) {
        setFallados((prev) => [...prev, slotActivo]);
        onFallo(
          `«${item.palabra}» no encaja en el hueco #${slotActivo + 1}.`,
          explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  const partes = textoConSlots.split(/(\{\{\d+\}\})/g);

  return (
    <div className="space-y-5 text-slate-900">
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-black text-emerald-950">
          <span>Banco de palabras numerado (toca un hueco y luego su palabra):</span>
          <span>
            {totalResueltos} / {solucionesNum.length} Huecos
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {banco.map((b) => {
            const usada = Object.values(colocados).includes(b.num);
            return (
              <button
                key={b.num}
                type="button"
                disabled={usada || vidas <= 0}
                onClick={() => handleElegirPalabra(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                  usada
                    ? 'bg-emerald-600 text-white border-emerald-700 opacity-60'
                    : 'bg-white hover:bg-amber-100 text-slate-900 border-emerald-300 shadow-2xs'
                }`}
              >
                {b.num}. {b.palabra}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-slate-50 rounded-2xl border-2 border-slate-200 text-sm sm:text-base leading-loose font-['Fredoka'] text-slate-900">
        {partes.map((part, idx) => {
          const m = part.match(/^\{\{(\d+)\}\}$/);
          if (!m) return <span key={idx}>{part}</span>;
          const sIdx = Number(m[1]);
          const numPuesto = colocados[sIdx];
          const palabra = banco.find((b) => b.num === numPuesto)?.palabra;
          const esActivo = slotActivo === sIdx && !numPuesto;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => !numPuesto && setSlotActivo(sIdx)}
              className={`mx-1 px-3 py-0.5 rounded-xl font-black text-xs sm:text-sm border-2 transition-all cursor-pointer inline-flex items-center gap-1 ${
                palabra
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : esActivo
                  ? 'bg-amber-300 text-slate-950 border-slate-900 animate-pulse'
                  : 'bg-white text-indigo-700 border-dashed border-indigo-400'
              }`}
            >
              {palabra ? `${numPuesto}. ${palabra}` : `[ Hueco ${sIdx + 1} ]`}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 10. TACHA LA PALABRA QUE SOBRA (06 Catálogo)
// ============================================================================
export const PalabraSobranteGame: React.FC<
  {
    items: {
      id: string;
      antes: string;
      opcionA: string;
      opcionB: string;
      despues: string;
      sobrante: string;
      explicacion: string;
    }[];
  } & CommonCallbacks
> = ({ items, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resueltos, setResueltos] = useState<string[]>([]);
  const [fallados, setFallados] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const opcionesPorItem = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    items.forEach((it) => {
      mapa[it.id] = barajarArray([it.opcionA, it.opcionB]);
    });
    return mapa;
  }, [items]);

  const aciertosLimpios = resueltos.filter((id) => !fallados.includes(id)).length;

  useEffect(() => {
    if (!notificado && items.length > 0 && resueltos.length === items.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, items.length, fallados.length);
    }
  }, [resueltos.length, items.length, aciertosLimpios, fallados.length, notificado, onCompletado]);

  const handleTap = (item: (typeof items)[number], elegida: string) => {
    if (vidas <= 0 || resueltos.includes(item.id)) return;
    if (elegida === item.sobrante) {
      const yaFallo = fallados.includes(item.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltos((prev) => [...prev, item.id]);
    } else {
      if (!fallados.includes(item.id)) {
        setFallados((prev) => [...prev, item.id]);
        onFallo(
          `«${elegida}» sí es la palabra correcta en la oración; debes tachar la que SOBRA.`,
          item.explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950 flex items-center justify-between">
        <span>Toca y TACHA la palabra INCORRECTA (la que sobra) dentro de cada pareja [A / B]:</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {resueltos.length} / {items.length} Tachadas
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const ok = resueltos.includes(item.id);
          const opcionesBarajadas = opcionesPorItem[item.id] || [item.opcionA, item.opcionB];
          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border-2 text-sm font-medium leading-relaxed text-slate-900 ${
                ok ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200'
              }`}
            >
              <span className="font-black text-indigo-800 mr-2">{idx + 1}.</span>
              <span>{item.antes} </span>
              <span className="inline-flex items-center gap-1.5 mx-1 bg-slate-100 px-2 py-1 rounded-xl border border-slate-300">
                {opcionesBarajadas.map((op) => {
                  const esSobrante = op === item.sobrante;
                  return (
                    <button
                      key={op}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => handleTap(item, op)}
                      className={`px-2.5 py-0.5 rounded-lg font-black text-xs transition-all cursor-pointer ${
                        ok
                          ? esSobrante
                            ? 'bg-rose-600 text-white line-through'
                            : 'bg-emerald-600 text-white'
                          : 'bg-white hover:bg-rose-100 text-slate-900 border border-slate-300'
                      }`}
                    >
                      {op}
                    </button>
                  );
                })}
              </span>
              <span> {item.despues}</span>
              {ok && (
                <p className="mt-2 text-xs font-semibold text-emerald-900">💡 {item.explicacion}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 11. COMPARAR DOS TEXTOS Y SEÑALAR PALABRAS CAMBIADAS (07 ONCE, 12 Incendio)
// ============================================================================
export const CompararTextosDiffGame: React.FC<
  {
    subtituloTiempo?: string;
    textoOriginal: string;
    textoModificado: string;
    palabrasDiferentes: string[];
    explicacion: string;
  } & CommonCallbacks
> = ({
  subtituloTiempo,
  textoOriginal,
  textoModificado,
  palabrasDiferentes,
  explicacion,
  vidas,
  onAcierto,
  onFallo,
  onCompletado,
}) => {
  const [segundos, setSegundos] = useState(0);
  const [encontradas, setEncontradas] = useState<string[]>([]);
  const [fallos, setFallos] = useState(0);
  const [notificado, setNotificado] = useState(false);

  const objetivosNorm = useMemo(
    () => palabrasDiferentes.map((w) => normalizarTexto(w)),
    [palabrasDiferentes]
  );

  useEffect(() => {
    if (encontradas.length >= objetivosNorm.length) return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [encontradas.length, objetivosNorm.length]);

  useEffect(() => {
    if (!notificado && objetivosNorm.length > 0 && encontradas.length === objetivosNorm.length) {
      setNotificado(true);
      onCompletado(Math.max(1, objetivosNorm.length - fallos), objetivosNorm.length, fallos);
    }
  }, [encontradas.length, objetivosNorm.length, fallos, notificado, onCompletado]);

  const tokens = useMemo(() => textoModificado.split(/\s+/), [textoModificado]);

  const handleClickToken = (tok: string) => {
    if (vidas <= 0 || encontradas.length >= objetivosNorm.length) return;
    const norm = normalizarTexto(tok);
    if (encontradas.includes(norm)) return;
    if (objetivosNorm.includes(norm)) {
      gameAudio.playSuccess();
      onAcierto(100);
      setEncontradas((prev) => [...prev, norm]);
    } else {
      setFallos((f) => f + 1);
      onFallo(
        `La palabra «${tok}» es exactamente igual en el texto de la izquierda.`,
        'Compara frase por frase buscando sinónimos o palabras sustituidas.'
      );
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-2.5 text-xs font-black text-indigo-950">
        <span>{subtituloTiempo || 'Encuentra y pulsa en el texto derecho las palabras diferentes:'}</span>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span>{segundos}s</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-indigo-600 text-white">
            {encontradas.length} / {objetivosNorm.length} Cambiadas
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
            Texto Original (Referencia)
          </span>
          <p className="text-sm sm:text-base leading-relaxed font-['Fredoka'] text-slate-800">
            {textoOriginal}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white border-3 border-indigo-300 space-y-2 shadow-xs">
          <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 block">
            👆 Toca aquí las {objetivosNorm.length} palabras cambiadas
          </span>
          <div className="text-sm sm:text-base leading-relaxed font-['Fredoka'] text-slate-900 flex flex-wrap gap-x-1.5 gap-y-1">
            {tokens.map((tok, idx) => {
              const norm = normalizarTexto(tok);
              const marcada = encontradas.includes(norm);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={vidas <= 0 || marcada}
                  onClick={() => handleClickToken(tok)}
                  className={`px-1.5 py-0.5 rounded-lg transition-all cursor-pointer ${
                    marcada
                      ? 'bg-emerald-600 text-white font-black shadow-xs'
                      : 'text-slate-900 hover:bg-amber-100'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {encontradas.length === objetivosNorm.length && (
        <div className="p-3 bg-emerald-100 border border-emerald-400 rounded-2xl text-xs font-bold text-emerald-950 text-center">
          🎉 ¡Todas las diferencias localizadas en {segundos}s! {explicacion}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 12. LOCALIZAR NÚMERO DE LÍNEA DE CADA PALABRA (08 Burros)
// ============================================================================
export const BuscarEnLineasGame: React.FC<
  {
    subtituloTiempo?: string;
    lineas: string[];
    objetivos: { id: string; palabra: string; lineasCorrectas: number[] }[];
  } & CommonCallbacks
> = ({ subtituloTiempo, lineas, objetivos, vidas, onAcierto, onFallo, onCompletado }) => {
  const [segundos, setSegundos] = useState(0);
  const [selecciones, setSelecciones] = useState<Record<string, number[]>>({});
  const [resueltos, setResueltos] = useState<string[]>([]);
  const [fallados, setFallados] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const aciertosLimpios = resueltos.filter((id) => !fallados.includes(id)).length;

  useEffect(() => {
    if (resueltos.length >= objetivos.length) return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [resueltos.length, objetivos.length]);

  useEffect(() => {
    if (!notificado && objetivos.length > 0 && resueltos.length === objetivos.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, objetivos.length, fallados.length);
    }
  }, [resueltos.length, objetivos.length, aciertosLimpios, fallados.length, notificado, onCompletado]);

  const toggleLinea = (objId: string, numLinea: number) => {
    if (resueltos.includes(objId) || vidas <= 0) return;
    setSelecciones((prev) => {
      const actual = prev[objId] || [];
      const nuevo = actual.includes(numLinea)
        ? actual.filter((n) => n !== numLinea)
        : [...actual, numLinea].sort((a, b) => a - b);
      return { ...prev, [objId]: nuevo };
    });
  };

  const validarObjetivo = (obj: (typeof objetivos)[number]) => {
    const sel = (selecciones[obj.id] || []).slice().sort((a, b) => a - b);
    const corr = obj.lineasCorrectas.slice().sort((a, b) => a - b);
    const exacto = sel.length === corr.length && sel.every((v, i) => v === corr[i]);

    if (exacto) {
      const yaFallo = fallados.includes(obj.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltos((prev) => [...prev, obj.id]);
    } else {
      if (!fallados.includes(obj.id)) {
        setFallados((prev) => [...prev, obj.id]);
      }
      onFallo(
        `Las líneas seleccionadas para «${obj.palabra}» no coinciden todavía.`,
        obj.lineasCorrectas.length > 1
          ? `¡Pista! La palabra «${obj.palabra}» aparece en ${obj.lineasCorrectas.length} líneas distintas.`
          : `Revisa despacio línea 1 a línea ${lineas.length}.`
      );
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-2.5 text-xs font-black text-indigo-950">
        <span>{subtituloTiempo || 'Localiza lo más rápido posible en qué línea(s) aparece cada palabra:'}</span>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-indigo-600" />
            <span>{segundos}s</span>
          </span>
          <span className="px-3 py-1 rounded-full bg-indigo-600 text-white">
            {resueltos.length} / {objetivos.length} Completadas
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-slate-300 p-4 sm:p-5 space-y-1.5">
        {lineas.map((lin, idx) => (
          <div key={idx} className="flex items-start gap-3 text-sm sm:text-base font-['Fredoka'] text-slate-800">
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-900 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
              {idx + 1}
            </span>
            <span>{lin}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {objetivos.map((obj) => {
          const ok = resueltos.includes(obj.id);
          const sel = selecciones[obj.id] || [];
          return (
            <div
              key={obj.id}
              className={`p-4 rounded-2xl border-2 space-y-2.5 ${
                ok ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <strong className="text-sm font-black text-slate-900 font-['Fredoka']">
                  {obj.palabra}
                </strong>
                {ok && <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lineas.map((_, lIdx) => {
                  const num = lIdx + 1;
                  const activa = sel.includes(num);
                  return (
                    <button
                      key={num}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => toggleLinea(obj.id, num)}
                      className={`w-8 h-8 rounded-lg font-black text-xs border transition-all cursor-pointer ${
                        activa
                          ? ok
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-indigo-600 text-white border-indigo-700'
                          : 'bg-slate-50 hover:bg-indigo-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>
              {!ok && (
                <button
                  type="button"
                  disabled={sel.length === 0 || vidas <= 0}
                  onClick={() => validarObjetivo(obj)}
                  className="w-full py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-black text-xs cursor-pointer"
                >
                  Comprobar
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 13. CONSTRUCTOR DE ORACIONES POR COLUMNAS (10 Barco, 11 Daniel)
// ============================================================================
export const ConstructorColumnasGame: React.FC<
  {
    columnas: string[][];
    ejemploFijo?: string;
    oracionesCorrectas: string[];
  } & CommonCallbacks
> = ({ columnas, ejemploFijo, oracionesCorrectas, vidas, onAcierto, onFallo, onCompletado }) => {
  const [seleccionActual, setSeleccionActual] = useState<Record<number, string>>({});
  const [construidas, setConstruidas] = useState<string[]>([]);
  const [fallos, setFallos] = useState(0);
  const [notificado, setNotificado] = useState(false);

  const columnasBarajadas = useMemo(
    () => columnas.map((col) => barajarArray(col)),
    [columnas]
  );

  const objetivos = useMemo(() => {
    const ejLimpio = ejemploFijo ? ejemploFijo.replace(/^\s*\d+[.)]\s*/, '') : '';
    const ejNorm = ejLimpio ? normalizarTexto(ejLimpio) : null;
    return oracionesCorrectas.filter((o) => normalizarTexto(o) !== ejNorm);
  }, [oracionesCorrectas, ejemploFijo]);

  useEffect(() => {
    if (!notificado && objetivos.length > 0 && construidas.length === objetivos.length) {
      setNotificado(true);
      onCompletado(Math.max(0, objetivos.length - fallos), objetivos.length, fallos);
    }
  }, [construidas.length, objetivos.length, fallos, notificado, onCompletado]);

  const fraseArmada = columnas
    .map((_, cIdx) => seleccionActual[cIdx] || '___')
    .join(' ');
  const todasColumnasElegidas = columnas.every((_, cIdx) => Boolean(seleccionActual[cIdx]));

  const comprobarOracion = () => {
    if (!todasColumnasElegidas || vidas <= 0) return;
    const armadaNorm = normalizarTexto(fraseArmada);
    const match = objetivos.find((o) => normalizarTexto(o) === armadaNorm);

    if (match) {
      if (construidas.includes(match)) {
        setSeleccionActual({});
        return;
      }
      gameAudio.playSuccess();
      onAcierto(120);
      setConstruidas((prev) => [...prev, match]);
      setSeleccionActual({});
    } else {
      setFallos((f) => f + 1);
      onFallo(
        `«${fraseArmada}» no forma una oración completa con sentido del texto.`,
        'Elige exactamente una palabra o grupo de palabras de cada columna siguiendo la concordancia.'
      );
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950">
        <span>Toca 1 casilla de cada columna para formar las oraciones completas:</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {construidas.length} / {objetivos.length} Oraciones
        </span>
      </div>

      {ejemploFijo && (
        <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950">
          💡 <strong>Ejemplo:</strong> {ejemploFijo}
        </div>
      )}

      <div className="overflow-x-auto">
        <div
          className={`grid gap-2 min-w-[600px] ${
            columnas.length >= 6 ? 'grid-cols-6' : 'grid-cols-5'
          }`}
        >
          {columnasBarajadas.map((col, cIdx) => (
            <div key={cIdx} className="space-y-1.5">
              <div className="text-[10px] font-black uppercase text-center text-slate-500 bg-slate-100 py-1 rounded-lg">
                Col. {cIdx + 1}
              </div>
              {col.map((celda, rIdx) => {
                const activa = seleccionActual[cIdx] === celda;
                return (
                  <button
                    key={rIdx}
                    type="button"
                    disabled={construidas.length >= objetivos.length || vidas <= 0}
                    onClick={() => {
                      gameAudio.playPop();
                      setSeleccionActual((prev) => ({ ...prev, [cIdx]: celda }));
                    }}
                    className={`w-full p-2.5 rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                      activa
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm scale-102'
                        : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-200'
                    }`}
                  >
                    {celda}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-sm sm:text-base font-['Fredoka'] font-bold text-amber-300">
          {fraseArmada}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSeleccionActual({})}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpiar</span>
          </button>
          <button
            type="button"
            disabled={!todasColumnasElegidas || vidas <= 0}
            onClick={comprobarOracion}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs cursor-pointer flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Validar Oración</span>
          </button>
        </div>
      </div>

      {construidas.length > 0 && (
        <div className="space-y-1.5 bg-emerald-50 border border-emerald-300 rounded-2xl p-4">
          <span className="text-xs font-black text-emerald-900 block">Oraciones formadas:</span>
          {construidas.map((o, i) => (
            <div key={i} className="text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{o}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 14. SELECCIÓN MÚLTIPLE DE CELDAS (2º Primaria NCA: palabras / grupos inversos)
// ============================================================================
export const SeleccionMultipleCeldasGame: React.FC<
  {
    subtitulo?: string;
    columnas?: number;
    imagenSrc?: string;
    imagenAlt?: string;
    ilustracionTipo?: 'frigorifico_compra_2p_01';
    celdas: CeldaSeleccionMultiple[];
    explicacion: string;
  } & CommonCallbacks
> = ({
  subtitulo,
  columnas = 4,
  imagenSrc,
  imagenAlt,
  ilustracionTipo,
  celdas,
  explicacion,
  vidas,
  onAcierto,
  onFallo,
  onCompletado,
}) => {
  const [acertadasIds, setAcertadasIds] = useState<string[]>([]);
  const [fallosIds, setFallosIds] = useState<string[]>([]);
  const [ultimoErrorId, setUltimoErrorId] = useState<string | null>(null);
  const [notificado, setNotificado] = useState(false);

  const celdasBarajadas = useMemo(() => barajarArray(celdas), [celdas]);

  const totalCorrectas = useMemo(
    () => celdas.filter((c) => c.esCorrecta).length,
    [celdas]
  );

  useEffect(() => {
    if (!notificado && totalCorrectas > 0 && acertadasIds.length === totalCorrectas) {
      setNotificado(true);
      onCompletado(
        Math.max(0, totalCorrectas - fallosIds.length),
        totalCorrectas,
        fallosIds.length
      );
    }
  }, [notificado, totalCorrectas, acertadasIds.length, fallosIds.length, onCompletado]);

  const pulsarCelda = (celda: CeldaSeleccionMultiple) => {
    if (vidas <= 0 || acertadasIds.includes(celda.id) || notificado) return;

    if (celda.esCorrecta) {
      setUltimoErrorId(null);
      gameAudio.playSuccess();
      onAcierto(80);
      setAcertadasIds((prev) => [...prev, celda.id]);
    } else {
      setUltimoErrorId(celda.id);
      if (!fallosIds.includes(celda.id)) {
        setFallosIds((prev) => [...prev, celda.id]);
        onFallo(
          `«${celda.texto}${celda.subtexto ? ` / ${celda.subtexto}` : ''}» no cumple la condición buscada.`,
          subtitulo || 'Observa cada letra y su orden con atención antes de pulsar.'
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  const gridColsClass =
    columnas === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columnas === 3
      ? 'grid-cols-2 sm:grid-cols-3'
      : columnas === 5
      ? 'grid-cols-2 sm:grid-cols-5'
      : 'grid-cols-2 sm:grid-cols-4';

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border border-indigo-200 rounded-2xl px-4 py-2.5 text-xs font-black text-indigo-950">
        <span>{subtitulo || 'Toca todas las tarjetas que cumplen la regla indicada:'}</span>
        <span className="px-3 py-1 rounded-full bg-indigo-600 text-white">
          {acertadasIds.length} / {totalCorrectas} Encontradas
        </span>
      </div>

      {imagenSrc && (
        <div className="max-w-md mx-auto rounded-2xl overflow-hidden border-2 border-slate-300 bg-white shadow-xs">
          <img src={imagenSrc} alt={imagenAlt || 'Ilustración de observación'} className="w-full h-auto block select-none" />
        </div>
      )}

      {ilustracionTipo === 'frigorifico_compra_2p_01' && (
        <div className="max-w-lg mx-auto rounded-3xl border-4 border-sky-300 bg-gradient-to-b from-sky-100 to-white p-4 shadow-md">
          <div className="text-[11px] font-black uppercase tracking-wider text-sky-900 text-center mb-3">
            ❄️ Observa atentamente el interior de este frigorífico
          </div>
          <div className="grid grid-cols-12 gap-3">
            {/* Cuerpo principal del frigorífico */}
            <div className="col-span-8 bg-white rounded-2xl border-2 border-sky-200 divide-y-2 divide-sky-100 p-2 space-y-2 shadow-inner">
              <div className="pb-2 flex items-center justify-around text-center">
                <div className="px-2 py-1 rounded-xl bg-sky-50 border border-sky-200">
                  <span className="text-2xl block">🧊</span>
                  <span className="text-[10px] font-bold text-sky-800">Hielo</span>
                </div>
                <div className="px-2 py-1 rounded-xl bg-pink-50 border border-pink-200">
                  <span className="text-2xl block">🥛🥛</span>
                  <span className="text-[10px] font-bold text-pink-900">Yogures</span>
                </div>
              </div>
              <div className="py-2 flex items-center justify-around text-center">
                <div className="px-2 py-1 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-2xl block">🍗</span>
                  <span className="text-[10px] font-bold text-amber-900">Pollo asado</span>
                </div>
                <div className="px-2 py-1 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-2xl block">🍎 🍏</span>
                  <span className="text-[10px] font-bold text-rose-900">Manzanas</span>
                </div>
              </div>
              <div className="pt-2 flex items-center justify-around text-center">
                <div className="px-2 py-1 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-2xl block">🍌 🍉 🍊</span>
                  <span className="text-[10px] font-bold text-emerald-900">Fruta</span>
                </div>
                <div className="px-2 py-1 rounded-xl bg-lime-50 border border-lime-200">
                  <span className="text-2xl block">🍆 🍅 🫑</span>
                  <span className="text-[10px] font-bold text-lime-900">Verduras</span>
                </div>
              </div>
            </div>
            {/* Puerta abierta del frigorífico */}
            <div className="col-span-4 bg-sky-50 rounded-2xl border-2 border-sky-200 divide-y-2 divide-sky-100 p-2 flex flex-col justify-between text-center shadow-inner">
              <div className="pb-2">
                <span className="text-2xl block">🥚🥚🥚</span>
                <span className="text-[10px] font-bold text-amber-900">Huevos</span>
              </div>
              <div className="py-2">
                <span className="text-2xl block">🫒🍶</span>
                <span className="text-[10px] font-bold text-olive-900 text-emerald-900">Aceite</span>
              </div>
              <div className="pt-2">
                <span className="text-2xl block">🧃🥛</span>
                <span className="text-[10px] font-bold text-sky-900">Bebidas</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`grid gap-2.5 sm:gap-3 ${gridColsClass}`}>
        {celdasBarajadas.map((celda) => {
          const acertada = acertadasIds.includes(celda.id);
          const fallada = fallosIds.includes(celda.id);
          const recienFallada = ultimoErrorId === celda.id;

          return (
            <button
              key={celda.id}
              type="button"
              disabled={acertada || vidas <= 0 || notificado}
              onClick={() => pulsarCelda(celda)}
              className={`min-h-[56px] p-3 rounded-2xl border-2 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 ${
                acertada
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : recienFallada
                  ? 'bg-rose-100 text-rose-950 border-rose-500 ring-2 ring-rose-300'
                  : fallada
                  ? 'bg-rose-50 text-rose-800 border-rose-300 opacity-75'
                  : 'bg-white hover:bg-indigo-50 text-slate-900 border-slate-300 hover:border-indigo-400 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5 font-['Fredoka'] font-black text-base sm:text-lg tracking-wide">
                {acertada && <Check className="w-4 h-4 shrink-0 stroke-[3]" />}
                {fallada && !acertada && <X className="w-4 h-4 shrink-0 text-rose-600 stroke-[3]" />}
                <span>{celda.texto}</span>
              </div>
              {celda.subtexto && (
                <span
                  className={`text-xs sm:text-sm font-bold tracking-wider ${
                    acertada ? 'text-emerald-100' : fallada ? 'text-rose-700' : 'text-slate-600'
                  }`}
                >
                  {celda.subtexto}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {notificado && (
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-xs font-bold flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-black text-emerald-900">
              ¡Reto de atención visual completado! ({Math.max(0, totalCorrectas - fallosIds.length)} / {totalCorrectas} sin fallo)
            </strong>
            <span>{explicacion}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 15. PALABRAS RELACIONADAS (2º NCA 04: Semántica, 3 opciones por palabra)
// ============================================================================
export const PalabrasRelacionadasGame: React.FC<
  { items: PalabraRelacionadaSemanticaItem[] } & CommonCallbacks
> = ({ items, vidas, onAcierto, onFallo, onCompletado }) => {
  const [resueltas, setResueltas] = useState<Record<string, string>>({});
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const opcionesPorItem = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    items.forEach((it) => {
      mapa[it.id] = barajarArray(it.opciones);
    });
    return mapa;
  }, [items]);

  const aciertosLimpios = items.filter(
    (it) => resueltas[it.id] === it.correcta && !falladas.includes(it.id)
  ).length;
  const totalResueltas = items.filter((it) => resueltas[it.id] === it.correcta).length;

  useEffect(() => {
    if (!notificado && items.length > 0 && totalResueltas === items.length) {
      setNotificado(true);
      onCompletado(aciertosLimpios, items.length, falladas.length);
    }
  }, [totalResueltas, items.length, aciertosLimpios, falladas.length, notificado, onCompletado]);

  const handleElegir = (item: PalabraRelacionadaSemanticaItem, opcion: string) => {
    if (vidas <= 0 || resueltas[item.id] === item.correcta) return;
    if (normalizarTexto(opcion) === normalizarTexto(item.correcta)) {
      const yaFallo = falladas.includes(item.id);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 100);
      setResueltas((prev) => ({ ...prev, [item.id]: item.correcta }));
    } else {
      if (!falladas.includes(item.id)) {
        setFalladas((prev) => [...prev, item.id]);
        onFallo(
          `«${opcion}» no es la palabra más relacionada con «${item.palabraBase}».`,
          item.explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5 text-xs font-black text-amber-950">
        <span>Señala en cada recuadro la palabra que tiene relación o significado parecido:</span>
        <span className="px-3 py-1 rounded-full bg-amber-200">
          {aciertosLimpios} / {items.length} Aciertos
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item, idx) => {
          const ok = resueltas[item.id] === item.correcta;
          const conFallo = falladas.includes(item.id);
          const opcionesBarajadas = opcionesPorItem[item.id] || item.opciones;
          return (
            <div
              key={item.id}
              className={`rounded-2xl border-2 p-4 space-y-3 transition-all ${
                ok
                  ? conFallo
                    ? 'bg-amber-50 border-amber-300'
                    : 'bg-emerald-50 border-emerald-400'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-black font-['Fredoka'] text-slate-900">
                  {idx + 1}. {item.palabraBase}
                </span>
                {ok && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                    ✓ {item.correcta}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {opcionesBarajadas.map((opc) => {
                  const esCorrecta = ok && normalizarTexto(opc) === normalizarTexto(item.correcta);
                  return (
                    <button
                      key={opc}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => handleElegir(item, opc)}
                      className={`px-3 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-black transition-all cursor-pointer ${
                        esCorrecta
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                          : ok
                          ? 'bg-slate-100 text-slate-400 border-slate-200'
                          : 'bg-slate-50 hover:bg-amber-50 hover:border-amber-400 text-slate-800 border-slate-200'
                      }`}
                    >
                      {opc}
                    </button>
                  );
                })}
              </div>

              {ok && (
                <p className="text-xs font-semibold text-emerald-900 bg-white/80 rounded-xl p-2 border border-emerald-200">
                  💡 {item.explicacion}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 16. RODEAR / ELEGIR EN PÁRRAFO DE COMPRENSIÓN (PDF 02 Act 5, PDF 04 Act 2, PDF 07 Act 4)
// ============================================================================
export const ElegirEnParrafoComprensionGame: React.FC<
  { items: ElegirEnParrafoComprensionItem[] } & CommonCallbacks
> = ({ items, vidas, onAcierto, onFallo, onCompletado }) => {
  const [elecciones, setElecciones] = useState<Record<string, string>>({});
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const opcionesPorHueco = useMemo(() => {
    const mapa: Record<string, string[]> = {};
    items.forEach((it) => {
      it.partes.forEach((parte, pIdx) => {
        mapa[`${it.id}_${pIdx}`] = barajarArray(parte.opciones);
      });
    });
    return mapa;
  }, [items]);

  const totalHuecos = useMemo(
    () => items.reduce((acc, it) => acc + it.partes.length, 0),
    [items]
  );

  const totalResueltos = useMemo(() => {
    let n = 0;
    items.forEach((it) => {
      it.partes.forEach((p, idx) => {
        const key = `${it.id}_${idx}`;
        if (elecciones[key] && normalizarTexto(elecciones[key]) === normalizarTexto(p.correcta)) {
          n += 1;
        }
      });
    });
    return n;
  }, [items, elecciones]);

  const aciertosLimpios = useMemo(() => {
    let n = 0;
    items.forEach((it) => {
      it.partes.forEach((p, idx) => {
        const key = `${it.id}_${idx}`;
        if (
          elecciones[key] &&
          normalizarTexto(elecciones[key]) === normalizarTexto(p.correcta) &&
          !falladas.includes(key)
        ) {
          n += 1;
        }
      });
    });
    return n;
  }, [items, elecciones, falladas]);

  useEffect(() => {
    if (!notificado && totalHuecos > 0 && totalResueltos === totalHuecos) {
      setNotificado(true);
      onCompletado(aciertosLimpios, totalHuecos, falladas.length);
    }
  }, [notificado, totalHuecos, totalResueltos, aciertosLimpios, falladas.length, onCompletado]);

  const pulsarOpcion = (item: ElegirEnParrafoComprensionItem, pIdx: number, opcion: string) => {
    const parte = item.partes[pIdx];
    const key = `${item.id}_${pIdx}`;
    if (vidas <= 0 || normalizarTexto(elecciones[key] || '') === normalizarTexto(parte.correcta)) {
      return;
    }

    if (normalizarTexto(opcion) === normalizarTexto(parte.correcta)) {
      const yaFallo = falladas.includes(key);
      gameAudio.playSuccess();
      onAcierto(yaFallo ? 25 : 80);
      setElecciones((prev) => ({ ...prev, [key]: parte.correcta }));
    } else {
      if (!falladas.includes(key)) {
        setFalladas((prev) => [...prev, key]);
        onFallo(
          `«${opcion}» no corresponde a lo que dice la lectura.`,
          item.explicacion
        );
      } else {
        gameAudio.playError();
      }
    }
  };

  return (
    <div className="space-y-4 text-slate-900">
      {items.map((item) => {
        const completadoItem = item.partes.every(
          (p, idx) =>
            normalizarTexto(elecciones[`${item.id}_${idx}`] || '') === normalizarTexto(p.correcta)
        );
        return (
          <div
            key={item.id}
            className={`rounded-3xl border-2 p-5 sm:p-6 space-y-4 transition-all ${
              completadoItem
                ? 'bg-emerald-50/70 border-emerald-400'
                : 'bg-gradient-to-br from-violet-50 to-indigo-50 border-violet-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-200/80 pb-3">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-600 text-white">
                  Actividad Oficial • Elige en el texto
                </span>
                <h4 className="text-lg font-black text-slate-900 font-['Fredoka'] mt-1">
                  {item.titulo}
                </h4>
                {item.instrucciones && (
                  <p className="text-xs font-semibold text-slate-600">{item.instrucciones}</p>
                )}
              </div>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-white border border-violet-200 text-violet-950">
                {aciertosLimpios} / {totalHuecos} Aciertos limpios
              </span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 text-sm sm:text-base leading-loose font-medium text-slate-900 shadow-2xs">
              {item.partes.map((parte, pIdx) => {
                const key = `${item.id}_${pIdx}`;
                const elegida = elecciones[key];
                const resuelta = Boolean(
                  elegida && normalizarTexto(elegida) === normalizarTexto(parte.correcta)
                );
                return (
                  <React.Fragment key={key}>
                    {parte.antes && <span>{parte.antes}</span>}
                    <span className="inline-flex flex-wrap items-center gap-1 mx-1 px-2 py-0.5 rounded-xl bg-violet-50 border border-violet-200 align-baseline">
                      {(opcionesPorHueco[key] || parte.opciones).map((opc, oIdx) => {
                        const esEstaCorrecta =
                          resuelta && normalizarTexto(opc) === normalizarTexto(parte.correcta);
                        return (
                          <React.Fragment key={opc}>
                            {oIdx > 0 && <span className="text-slate-400 font-bold">/</span>}
                            <button
                              type="button"
                              disabled={resuelta || vidas <= 0}
                              onClick={() => pulsarOpcion(item, pIdx, opc)}
                              className={`px-2 py-0.5 rounded-lg font-black text-xs sm:text-sm transition-all cursor-pointer ${
                                esEstaCorrecta
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : resuelta
                                  ? 'text-slate-400 line-through'
                                  : 'bg-white hover:bg-violet-600 hover:text-white text-violet-950 border border-violet-300'
                              }`}
                            >
                              {opc}
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </span>
                    {parte.despues && <span>{parte.despues}</span>}
                  </React.Fragment>
                );
              })}
            </div>

            {completadoItem && (
              <div className="p-3 rounded-2xl bg-emerald-100 border border-emerald-300 text-xs font-bold text-emerald-950">
                ✓ ¡Texto completado! {item.explicacion}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 17. RELACIONAR PAREJAS EN COMPRENSIÓN (PDF 04 Act 1)
// ============================================================================
export const RelacionarParejasComprensionGame: React.FC<
  { items: RelacionarParejasComprensionItem[] } & CommonCallbacks
> = ({ items, vidas, onAcierto, onFallo, onCompletado }) => {
  const [selIzq, setSelIzq] = useState<Record<string, string | null>>({});
  const [resueltas, setResueltas] = useState<Record<string, string[]>>({});
  const [falladas, setFalladas] = useState<string[]>([]);
  const [notificado, setNotificado] = useState(false);

  const parejasBarajadasPorItem = useMemo(() => {
    const mapa: Record<
      string,
      {
        izquierdas: { izquierda: string; derecha: string }[];
        derechas: { izquierda: string; derecha: string }[];
      }
    > = {};
    items.forEach((it) => {
      const izquierdas = barajarArray(it.parejas);
      const derechas = barajarDerangement(izquierdas, (a, b) => a.izquierda === b.izquierda);
      mapa[it.id] = { izquierdas, derechas };
    });
    return mapa;
  }, [items]);

  const totalParejas = useMemo(
    () => items.reduce((acc, it) => acc + it.parejas.length, 0),
    [items]
  );

  const totalResueltas = useMemo(
    () => items.reduce((acc, it) => acc + (resueltas[it.id]?.length || 0), 0),
    [items, resueltas]
  );

  const aciertosLimpios = useMemo(() => {
    let n = 0;
    items.forEach((it) => {
      (resueltas[it.id] || []).forEach((izq) => {
        if (!falladas.includes(`${it.id}_${izq}`)) n += 1;
      });
    });
    return n;
  }, [items, resueltas, falladas]);

  useEffect(() => {
    if (!notificado && totalParejas > 0 && totalResueltas === totalParejas) {
      setNotificado(true);
      onCompletado(aciertosLimpios, totalParejas, falladas.length);
    }
  }, [notificado, totalParejas, totalResueltas, aciertosLimpios, falladas.length, onCompletado]);

  return (
    <div className="space-y-4 text-slate-900">
      {items.map((item) => {
        const barajadas = parejasBarajadasPorItem[item.id] || {
          izquierdas: item.parejas,
          derechas: item.parejas,
        };
        const izquierdasBarajadas = barajadas.izquierdas;
        const derechasBarajadas = barajadas.derechas;
        const resueltasItem = resueltas[item.id] || [];
        const activa = selIzq[item.id] || null;
        const completadoItem = resueltasItem.length === item.parejas.length;

        const handleDer = (parejaDer: { izquierda: string; derecha: string }) => {
          if (!activa || vidas <= 0 || resueltasItem.includes(parejaDer.izquierda)) return;
          const keyFallo = `${item.id}_${activa}`;
          if (activa === parejaDer.izquierda) {
            const yaFallo = falladas.includes(keyFallo);
            gameAudio.playSuccess();
            onAcierto(yaFallo ? 25 : 100);
            setResueltas((prev) => ({
              ...prev,
              [item.id]: [...(prev[item.id] || []), activa],
            }));
            setSelIzq((prev) => ({ ...prev, [item.id]: null }));
          } else {
            if (!falladas.includes(keyFallo)) {
              setFalladas((prev) => [...prev, keyFallo]);
              onFallo(
                `«${activa}» no aparece junto a «${parejaDer.derecha}» en la lectura.`,
                item.explicacion || 'Busca en el texto cómo aparece escrita esa pareja de palabras.'
              );
            } else {
              gameAudio.playError();
            }
            setSelIzq((prev) => ({ ...prev, [item.id]: null }));
          }
        };

        return (
          <div
            key={item.id}
            className={`rounded-3xl border-2 p-5 sm:p-6 space-y-4 transition-all ${
              completadoItem
                ? 'bg-emerald-50/70 border-emerald-400'
                : 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-600 text-white">
                  Actividad Oficial • Relacionar Parejas
                </span>
                <h4 className="text-lg font-black text-slate-900 font-['Fredoka'] mt-1">
                  {item.titulo}
                </h4>
                <p className="text-xs font-semibold text-slate-600">{item.instrucciones}</p>
              </div>
              <span className="text-xs font-black px-3 py-1 rounded-full bg-white border border-amber-200 text-amber-950">
                {resueltasItem.length} / {item.parejas.length} Parejas
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                {izquierdasBarajadas.map((p) => {
                  const ok = resueltasItem.includes(p.izquierda);
                  const isActiva = activa === p.izquierda;
                  return (
                    <button
                      key={p.izquierda}
                      type="button"
                      disabled={ok || vidas <= 0}
                      onClick={() => {
                        gameAudio.playPop();
                        setSelIzq((prev) => ({ ...prev, [item.id]: p.izquierda }));
                      }}
                      className={`w-full p-3.5 rounded-2xl border-2 font-black text-sm text-left flex items-center justify-between cursor-pointer transition-all ${
                        ok
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : isActiva
                          ? 'bg-amber-300 text-slate-950 border-slate-900 ring-2 ring-amber-200'
                          : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-200'
                      }`}
                    >
                      <span>{p.izquierda}</span>
                      {ok && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                {derechasBarajadas.map((p) => {
                  const ok = resueltasItem.includes(p.izquierda);
                  return (
                    <button
                      key={p.derecha}
                      type="button"
                      disabled={ok || !activa || vidas <= 0}
                      onClick={() => handleDer(p)}
                      className={`w-full p-3.5 rounded-2xl border-2 font-black text-sm text-right flex items-center justify-between cursor-pointer transition-all ${
                        ok
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : activa
                          ? 'bg-white hover:bg-amber-50 text-slate-900 border-amber-300'
                          : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                      }`}
                    >
                      {ok ? <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> : <span />}
                      <span>{p.derecha}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};


