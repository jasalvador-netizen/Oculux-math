import React, { useState, useEffect, useMemo } from 'react';
import { CompetenciaEspecifica } from '../data/lomloeData';
import {
  ChecklistItem,
  ConfiguracionEvidencia,
  EvaluacionEvidenciaChecklist,
  calcularResultadoChecklist,
  generarRecomendacionesDesdeChecklist,
} from '../types/evidenceChecklist';
import { GradoSemaforo } from '../types/assessment';
import { SemaforoDot } from './SemaforoDot';
import {
  CheckSquare,
  Sparkles,
  Copy,
  Check,
  Lightbulb,
  FileText,
  Loader2,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface AlumnoBasico {
  id: string;
  nombre: string;
}

interface ChecklistEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumnoNombre: string;
  alumnoId: string;
  competencia: CompetenciaEspecifica;
  evidenciaConfig: ConfiguracionEvidencia;
  evaluacionPrevia?: EvaluacionEvidenciaChecklist;
  onGuardarEvaluacion: (evaluacion: EvaluacionEvidenciaChecklist) => void;
  cursoActual: string;
  trimestreActual?: number;
  alumnosLista?: AlumnoBasico[];
  evaluacionesClase?: Record<string, EvaluacionEvidenciaChecklist>;
  onCambiarAlumno?: (alumno: AlumnoBasico) => void;
}

const OPCIONES_SEMAFORO_CHECKLIST: {
  grado: Exclude<GradoSemaforo, null>;
  etiqueta: string;
  rango: string;
  activeClass: string;
  hoverClass: string;
}[] = [
  {
    grado: 'Rojo',
    etiqueta: 'Aún NO',
    rango: '1-4',
    activeClass: 'bg-red-600 text-white border-red-700 shadow-xs',
    hoverClass: 'hover:bg-red-50 hover:border-red-300',
  },
  {
    grado: 'Naranja',
    etiqueta: 'Un POCO',
    rango: '5-6',
    activeClass: 'bg-yellow-400 text-slate-950 border-yellow-500 shadow-xs',
    hoverClass: 'hover:bg-yellow-50 hover:border-yellow-300',
  },
  {
    grado: 'Amarillo',
    etiqueta: 'BASTANTE',
    rango: '7-8',
    activeClass: 'bg-green-300 text-slate-950 border-green-400 shadow-xs',
    hoverClass: 'hover:bg-green-50 hover:border-green-300',
  },
  {
    grado: 'Verde',
    etiqueta: '¡SÍ!',
    rango: '9-10',
    activeClass: 'bg-green-700 text-white border-green-800 shadow-xs',
    hoverClass: 'hover:bg-green-100 hover:border-green-400',
  },
];

export const ChecklistEvaluationModal: React.FC<ChecklistEvaluationModalProps> = ({
  isOpen,
  onClose,
  alumnoNombre,
  alumnoId,
  competencia,
  evidenciaConfig,
  evaluacionPrevia,
  onGuardarEvaluacion,
  cursoActual,
  trimestreActual = 1,
  alumnosLista = [],
  evaluacionesClase,
  onCambiarAlumno,
}) => {
  const evaluacionActiva =
    evaluacionesClase?.[`${alumnoId}_${competencia.id}_${evidenciaConfig.evIndex}`] ||
    evaluacionPrevia;

  const [evaluacionesItems, setEvaluacionesItems] = useState<Record<string, GradoSemaforo>>(() => {
    if (evaluacionActiva?.itemsEvaluados) {
      return { ...evaluacionActiva.itemsEvaluados };
    }
    const init: Record<string, GradoSemaforo> = {};
    evidenciaConfig.itemsChecklist.forEach((it) => {
      init[it.id] = null;
    });
    return init;
  });

  const [accionesMejora, setAccionesMejora] = useState<string>(
    evaluacionActiva?.accionesMejora || ''
  );
  const [observacionesDocente, setObservacionesDocente] = useState<string>(
    evaluacionActiva?.observacionesDocente || ''
  );
  const [mostrarNotas, setMostrarNotas] = useState<boolean>(false);
  const [copiadoBoletin, setCopiadoBoletin] = useState<boolean>(false);
  const [cargandoIa, setCargandoIa] = useState<boolean>(false);

  useEffect(() => {
    if (evaluacionActiva?.itemsEvaluados) {
      setEvaluacionesItems({ ...evaluacionActiva.itemsEvaluados });
      setAccionesMejora(evaluacionActiva.accionesMejora || '');
      setObservacionesDocente(evaluacionActiva.observacionesDocente || '');
    } else {
      const init: Record<string, GradoSemaforo> = {};
      evidenciaConfig.itemsChecklist.forEach((it) => {
        init[it.id] = null;
      });
      setEvaluacionesItems(init);
      setAccionesMejora('');
      setObservacionesDocente('');
    }
  }, [alumnoId, competencia.id, evidenciaConfig.id, evaluacionActiva]);

  const seccionesAgrupadas = useMemo(() => {
    const grupos: { seccion: string; items: { item: ChecklistItem; num: number }[] }[] = [];
    const indexBySeccion = new Map<string, number>();

    evidenciaConfig.itemsChecklist.forEach((item, idx) => {
      const secName = item.seccion || item.categoria || 'Ítems de observación';
      let gIdx = indexBySeccion.get(secName);
      if (gIdx === undefined) {
        gIdx = grupos.length;
        indexBySeccion.set(secName, gIdx);
        grupos.push({ seccion: secName, items: [] });
      }
      grupos[gIdx].items.push({ item, num: idx + 1 });
    });

    return grupos;
  }, [evidenciaConfig.itemsChecklist]);

  if (!isOpen) return null;

  const resultado = calcularResultadoChecklist(
    evidenciaConfig.itemsChecklist,
    evaluacionesItems
  );

  const { recomendacionesAlumno, pautasAulaDocente, comentarioBoletin } =
    generarRecomendacionesDesdeChecklist(
      evidenciaConfig.itemsChecklist,
      evaluacionesItems,
      alumnoNombre,
      cursoActual
    );

  const totalItems = evidenciaConfig.itemsChecklist.length;
  const currentIdx = alumnosLista.findIndex((a) => a.id === alumnoId);
  const hasPrev = Boolean(onCambiarAlumno && currentIdx > 0);
  const hasNext = Boolean(onCambiarAlumno && currentIdx >= 0 && currentIdx < alumnosLista.length - 1);

  const handleMarcarItem = (itemId: string, grado: GradoSemaforo) => {
    setEvaluacionesItems((prev) => ({
      ...prev,
      [itemId]: prev[itemId] === grado ? null : grado,
    }));
  };

  const handleMarcarTodos = (grado: GradoSemaforo) => {
    const nuevo: Record<string, GradoSemaforo> = {};
    evidenciaConfig.itemsChecklist.forEach((it) => {
      nuevo[it.id] = grado;
    });
    setEvaluacionesItems(nuevo);
  };

  const handleCopiarBoletin = () => {
    const extra = [accionesMejora, observacionesDocente].filter(Boolean).join(' · ');
    const texto = extra ? `${comentarioBoletin}\n\nAcciones de mejora: ${extra}` : comentarioBoletin;
    navigator.clipboard.writeText(texto);
    setCopiadoBoletin(true);
    setTimeout(() => setCopiadoBoletin(false), 2000);
  };

  const handleConsultarIaPedagogica = async () => {
    setCargandoIa(true);
    try {
      const res = await fetch('/api/checklist-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alumnoNombre,
          curso: cursoActual,
          competenciaCodigo: competencia.codigo,
          competenciaNombre: competencia.nombre,
          evidenciaTitulo: evidenciaConfig.titulo,
          items: evidenciaConfig.itemsChecklist.map((it) => ({
            criterio: it.criterio,
            grado: evaluacionesItems[it.id] || 'Sin evaluar',
          })),
          notaMedia: resultado.nota,
          gradoFinal: resultado.grado || 'Amarillo',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.observacion) {
          setAccionesMejora((prev) => (prev ? `${prev}\n${data.observacion}` : data.observacion));
        }
      }
    } catch {
      // Mantener notas locales si falla la conexión
    } finally {
      setCargandoIa(false);
    }
  };

  const buildEvaluacionPayload = (): EvaluacionEvidenciaChecklist => ({
    alumnoId,
    compId: competencia.id,
    evIndex: evidenciaConfig.evIndex,
    trimestre: trimestreActual,
    itemsEvaluados: evaluacionesItems,
    notaCalculada: resultado.nota,
    gradoFinal: resultado.grado,
    accionesMejora: accionesMejora.trim() || undefined,
    observacionesDocente: observacionesDocente.trim() || undefined,
    recomendacionesAlumno,
    pautasAulaDocente,
    comentarioBoletin,
    fecha: new Date().toISOString().split('T')[0],
  });

  const handleGuardar = () => {
    onGuardarEvaluacion(buildEvaluacionPayload());
    onClose();
  };

  const handleGuardarYSiguiente = () => {
    onGuardarEvaluacion(buildEvaluacionPayload());
    if (onCambiarAlumno && currentIdx >= 0 && currentIdx < alumnosLista.length - 1) {
      onCambiarAlumno(alumnosLista[currentIdx + 1]);
    }
  };

  const badgeEstado =
    resultado.grado === 'Verde'
      ? 'bg-green-700 text-white'
      : resultado.grado === 'Amarillo'
      ? 'bg-green-300 text-slate-950'
      : resultado.grado === 'Naranja'
      ? 'bg-yellow-400 text-slate-950'
      : resultado.grado === 'Rojo'
      ? 'bg-red-600 text-white'
      : 'bg-slate-700 text-slate-200';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-xs">
      <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 h-[92vh] sm:h-[88vh] flex flex-col overflow-hidden">
        {/* CABECERA COMPACTA (FIJA, ~56px) */}
        <div className="shrink-0 bg-slate-900 text-white px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 text-[11px] font-black shrink-0">
              <CheckSquare className="w-3.5 h-3.5" />
              <span>{competencia.codigo} · E{evidenciaConfig.evIndex + 1}</span>
            </span>

            {onCambiarAlumno && alumnosLista.length > 1 ? (
              <div className="flex items-center gap-1 min-w-0">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={() => hasPrev && onCambiarAlumno(alumnosLista[currentIdx - 1])}
                  aria-label="Alumno anterior"
                  className="min-h-[34px] min-w-[32px] rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer disabled:cursor-default shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <select
                  value={alumnoId}
                  onChange={(e) => {
                    const found = alumnosLista.find((a) => a.id === e.target.value);
                    if (found) onCambiarAlumno(found);
                  }}
                  aria-label="Seleccionar alumno"
                  className="min-h-[34px] max-w-[190px] sm:max-w-[260px] bg-slate-800 text-white border border-slate-700 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-black outline-none cursor-pointer truncate"
                >
                  {alumnosLista.map((al, i) => (
                    <option key={al.id} value={al.id}>
                      {i + 1}. {al.nombre}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!hasNext}
                  onClick={() => hasNext && onCambiarAlumno(alumnosLista[currentIdx + 1])}
                  aria-label="Siguiente alumno"
                  className="min-h-[34px] min-w-[32px] rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer disabled:cursor-default shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <h3 className="text-sm sm:text-base font-black font-['Fredoka'] truncate">
                {alumnoNombre}
              </h3>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-xs font-extrabold tabular-nums">
              {resultado.totalEvaluados}/{totalItems}
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-black tabular-nums inline-flex items-center gap-1.5 ${badgeEstado}`}
            >
              <SemaforoDot grado={resultado.grado} size="xs" />
              <span>{resultado.totalEvaluados > 0 ? resultado.nota : '—'}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar checklist"
              className="min-h-[34px] min-w-[34px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CUERPO PRINCIPAL SCROLLEABLE (OCUPA ~85% DEL MODAL) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3 bg-slate-50">
          {/* Barra compacta dentro del scroll: título + acciones rápidas */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {evidenciaConfig.titulo}
              </div>
              <div className="text-[11px] text-slate-500">
                {cursoActual} · {trimestreActual}º Trimestre · Guardado parcial permitido
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleMarcarTodos('Verde')}
                className="min-h-[34px] px-2.5 py-1 bg-green-100 hover:bg-green-200 text-green-950 rounded-lg font-bold text-xs border border-green-400 cursor-pointer inline-flex items-center gap-1.5"
              >
                <SemaforoDot grado="Verde" size="xs" />
                <span>Todos ¡SÍ!</span>
              </button>
              <button
                type="button"
                onClick={() => handleMarcarTodos('Amarillo')}
                className="min-h-[34px] px-2.5 py-1 bg-green-50 hover:bg-green-100 text-green-950 rounded-lg font-bold text-xs border border-green-300 cursor-pointer inline-flex items-center gap-1.5"
              >
                <SemaforoDot grado="Amarillo" size="xs" />
                <span>Todos BASTANTE</span>
              </button>
              <button
                type="button"
                onClick={() => handleMarcarTodos(null)}
                className="min-h-[34px] px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs cursor-pointer"
              >
                Limpiar
              </button>
            </div>
          </div>

          {/* Lista de ítems agrupados */}
          {seccionesAgrupadas.map((grupo) => (
            <div key={grupo.seccion} className="space-y-2">
              <div className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-extrabold text-[11px] uppercase tracking-wider flex items-center justify-between">
                <span>{grupo.seccion}</span>
                <span className="tabular-nums text-indigo-800">
                  {grupo.items.filter(({ item }) => Boolean(evaluacionesItems[item.id])).length}/{grupo.items.length}
                </span>
              </div>

              <div className="space-y-2">
                {grupo.items.map(({ item, num }) => {
                  const valorActual = evaluacionesItems[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl border transition-colors ${
                        valorActual === 'Verde'
                          ? 'bg-green-100/80 border-green-400'
                          : valorActual === 'Amarillo'
                          ? 'bg-green-50/80 border-green-300'
                          : valorActual === 'Naranja'
                          ? 'bg-yellow-50/80 border-yellow-300'
                          : valorActual === 'Rojo'
                          ? 'bg-red-50/80 border-red-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                        <div className="flex items-start gap-2 flex-1 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-800 font-black text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                            {num}
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                              {item.criterio}
                            </h4>
                            {item.descripcion && (
                              <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                                {item.descripcion}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-1.5 md:w-80 shrink-0">
                          {OPCIONES_SEMAFORO_CHECKLIST.map((op) => {
                            const selected = valorActual === op.grado;
                            return (
                              <button
                                key={op.grado}
                                type="button"
                                onClick={() => handleMarcarItem(item.id, op.grado)}
                                title={`${op.etiqueta} (${op.rango})`}
                                aria-pressed={selected}
                                className={`min-h-[44px] py-1.5 px-1 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${
                                  selected
                                    ? op.activeClass
                                    : `bg-white text-slate-800 border-slate-300 ${op.hoverClass}`
                                }`}
                              >
                                <SemaforoDot grado={op.grado} size="sm" />
                                <span className="text-[10px] font-extrabold leading-tight">
                                  {op.etiqueta}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Bloque plegable de Notas de mejora y Boletín (sin estorbar los ítems arriba) */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setMostrarNotas((v) => !v)}
              className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Acciones de mejora y texto para boletín</span>
                {accionesMejora.trim() && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px]">
                    Con notas
                  </span>
                )}
              </span>
              {mostrarNotas ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>

            {mostrarNotas && (
              <div className="p-4 pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    Observaciones / Refuerzo
                  </span>
                  <button
                    type="button"
                    disabled={cargandoIa}
                    onClick={handleConsultarIaPedagogica}
                    className="min-h-[32px] px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {cargandoIa ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>Sugerir pauta</span>
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={accionesMejora}
                  onChange={(e) => setAccionesMejora(e.target.value)}
                  placeholder="Anota qué aspecto reforzar durante el trimestre..."
                  className="w-full text-xs p-3 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none leading-relaxed"
                />

                {resultado.totalEvaluados > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[11px] font-black text-slate-800 block">
                        Orientaciones ({alumnoNombre})
                      </span>
                      <ul className="space-y-1 text-[11px] text-slate-700">
                        {recomendacionesAlumno.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-slate-800 flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Texto boletín</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleCopiarBoletin}
                          className="text-[11px] font-bold text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          {copiadoBoletin ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span className="text-emerald-700">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-700 italic leading-relaxed">
                        "{comentarioBoletin}"
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* PIE COMPACTO */}
        <div className="shrink-0 px-3 sm:px-5 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            Cancelar
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGuardar}
              className="min-h-[40px] px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {resultado.totalEvaluados > 0
                  ? `Guardar (${resultado.totalEvaluados}/${totalItems})`
                  : 'Guardar'}
              </span>
            </button>

            {hasNext && (
              <button
                type="button"
                onClick={handleGuardarYSiguiente}
                className="min-h-[40px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Guardar y Siguiente</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
