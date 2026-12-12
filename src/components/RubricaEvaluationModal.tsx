import React, { useState, useEffect } from 'react';
import { CompetenciaEspecifica } from '../data/lomloeData';
import {
  ConfiguracionEvidencia,
  EvaluacionEvidenciaChecklist,
  RubricaCriterio,
  RUBRICAS_PREDETERMINADAS,
  calcularResultadoRubrica,
  generarRecomendacionesDesdeRubrica,
} from '../types/evidenceChecklist';
import { GradoSemaforo } from '../types/assessment';
import { SemaforoDot } from './SemaforoDot';
import {
  Award,
  Copy,
  Check,
  Lightbulb,
  FileText,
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

interface RubricaEvaluationModalProps {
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

const NIVELES_RUBRICA: {
  nivel: 1 | 2 | 3 | 4;
  grado: Exclude<GradoSemaforo, null>;
  etiqueta: string;
  rango: string;
  headerCls: string;
  selectedCellCls: string;
  hoverCellCls: string;
}[] = [
  {
    nivel: 1,
    grado: 'Rojo',
    etiqueta: 'Nivel 1 · No Iniciado',
    rango: '1-4',
    headerCls: 'bg-red-50 text-red-900 border-red-200',
    selectedCellCls: 'bg-red-50 border-red-600 ring-2 ring-red-500 text-red-950 shadow-xs',
    hoverCellCls: 'hover:bg-red-50/60 hover:border-red-300',
  },
  {
    nivel: 2,
    grado: 'Naranja',
    etiqueta: 'Nivel 2 · Iniciado',
    rango: '5-6',
    headerCls: 'bg-yellow-50 text-yellow-950 border-yellow-300',
    selectedCellCls: 'bg-yellow-50 border-yellow-500 ring-2 ring-yellow-400 text-slate-950 shadow-xs',
    hoverCellCls: 'hover:bg-yellow-50/70 hover:border-yellow-300',
  },
  {
    nivel: 3,
    grado: 'Amarillo',
    etiqueta: 'Nivel 3 · En Proceso',
    rango: '7-8',
    headerCls: 'bg-green-50 text-green-950 border-green-300',
    selectedCellCls: 'bg-green-50 border-green-500 ring-2 ring-green-400 text-green-950 shadow-xs',
    hoverCellCls: 'hover:bg-green-50/70 hover:border-green-300',
  },
  {
    nivel: 4,
    grado: 'Verde',
    etiqueta: 'Nivel 4 · Adquirida',
    rango: '9-10',
    headerCls: 'bg-green-100 text-green-950 border-green-400',
    selectedCellCls: 'bg-green-100 border-green-700 ring-2 ring-green-600 text-green-950 shadow-xs',
    hoverCellCls: 'hover:bg-green-100/60 hover:border-green-400',
  },
];

export const RubricaEvaluationModal: React.FC<RubricaEvaluationModalProps> = ({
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
  const criteriosRubrica: RubricaCriterio[] =
    evidenciaConfig.criteriosRubrica && evidenciaConfig.criteriosRubrica.length > 0
      ? evidenciaConfig.criteriosRubrica
      : RUBRICAS_PREDETERMINADAS[competencia.id]?.criterios || [];

  const evaluacionActiva =
    evaluacionesClase?.[`${alumnoId}_${competencia.id}_${evidenciaConfig.evIndex}`] ||
    evaluacionPrevia;

  const [evaluacionesCriterios, setEvaluacionesCriterios] = useState<Record<string, GradoSemaforo>>(
    () => {
      if (evaluacionActiva?.itemsEvaluados) {
        return { ...evaluacionActiva.itemsEvaluados };
      }
      const init: Record<string, GradoSemaforo> = {};
      criteriosRubrica.forEach((c) => {
        init[c.id] = null;
      });
      return init;
    }
  );

  const [accionesMejora, setAccionesMejora] = useState<string>(
    evaluacionActiva?.accionesMejora || ''
  );
  const [observacionesDocente, setObservacionesDocente] = useState<string>(
    evaluacionActiva?.observacionesDocente || ''
  );
  const [mostrarNotas, setMostrarNotas] = useState<boolean>(false);
  const [copiadoBoletin, setCopiadoBoletin] = useState<boolean>(false);

  useEffect(() => {
    if (evaluacionActiva?.itemsEvaluados) {
      setEvaluacionesCriterios({ ...evaluacionActiva.itemsEvaluados });
      setAccionesMejora(evaluacionActiva.accionesMejora || '');
      setObservacionesDocente(evaluacionActiva.observacionesDocente || '');
    } else {
      const init: Record<string, GradoSemaforo> = {};
      criteriosRubrica.forEach((c) => {
        init[c.id] = null;
      });
      setEvaluacionesCriterios(init);
      setAccionesMejora('');
      setObservacionesDocente('');
    }
  }, [alumnoId, competencia.id, evidenciaConfig.id, evaluacionActiva]);

  if (!isOpen) return null;

  const resultado = calcularResultadoRubrica(criteriosRubrica, evaluacionesCriterios);

  const { recomendacionesAlumno, pautasAulaDocente, comentarioBoletin } =
    generarRecomendacionesDesdeRubrica(
      criteriosRubrica,
      evaluacionesCriterios,
      alumnoNombre,
      cursoActual
    );

  const totalCriterios = criteriosRubrica.length;
  const currentIdx = alumnosLista.findIndex((a) => a.id === alumnoId);
  const hasPrev = Boolean(onCambiarAlumno && currentIdx > 0);
  const hasNext = Boolean(
    onCambiarAlumno && currentIdx >= 0 && currentIdx < alumnosLista.length - 1
  );

  const handleMarcarCriterio = (criterioId: string, grado: GradoSemaforo) => {
    setEvaluacionesCriterios((prev) => ({
      ...prev,
      [criterioId]: prev[criterioId] === grado ? null : grado,
    }));
  };

  const handleMarcarTodos = (grado: GradoSemaforo) => {
    const nuevo: Record<string, GradoSemaforo> = {};
    criteriosRubrica.forEach((c) => {
      nuevo[c.id] = grado;
    });
    setEvaluacionesCriterios(nuevo);
  };

  const handleCopiarBoletin = () => {
    const extra = [accionesMejora, observacionesDocente].filter(Boolean).join(' · ');
    const texto = extra ? `${comentarioBoletin}\n\nAcciones de mejora: ${extra}` : comentarioBoletin;
    navigator.clipboard.writeText(texto);
    setCopiadoBoletin(true);
    setTimeout(() => setCopiadoBoletin(false), 2000);
  };

  const buildEvaluacionPayload = (): EvaluacionEvidenciaChecklist => ({
    alumnoId,
    compId: competencia.id,
    evIndex: evidenciaConfig.evIndex,
    trimestre: trimestreActual,
    itemsEvaluados: evaluacionesCriterios,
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
      <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-200 h-[94vh] sm:h-[90vh] flex flex-col overflow-hidden">
        {/* Cabecera fija */}
        <div className="shrink-0 bg-slate-900 text-white px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-500/20 text-purple-200 border border-purple-400/30 text-[11px] font-black shrink-0">
              <Award className="w-3.5 h-3.5" />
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
              {resultado.totalEvaluados}/{totalCriterios}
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
              aria-label="Cerrar rúbrica"
              className="min-h-[34px] min-w-[34px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3 bg-slate-50">
          {/* Barra de acciones rápidas */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {evidenciaConfig.titulo}
              </div>
              <div className="text-[11px] text-slate-500">
                {cursoActual} · {trimestreActual}º Trimestre · Selecciona el nivel (1–4) de cada criterio
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => handleMarcarTodos('Verde')}
                className="min-h-[34px] px-2.5 py-1 bg-green-100 hover:bg-green-200 text-green-950 rounded-lg font-bold text-xs border border-green-400 cursor-pointer inline-flex items-center gap-1.5"
              >
                <SemaforoDot grado="Verde" size="xs" />
                <span>Todos Nivel 4</span>
              </button>
              <button
                type="button"
                onClick={() => handleMarcarTodos('Amarillo')}
                className="min-h-[34px] px-2.5 py-1 bg-green-50 hover:bg-green-100 text-green-950 rounded-lg font-bold text-xs border border-green-300 cursor-pointer inline-flex items-center gap-1.5"
              >
                <SemaforoDot grado="Amarillo" size="xs" />
                <span>Todos Nivel 3</span>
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

          {criteriosRubrica.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs font-bold text-slate-500">
              Esta rúbrica aún no tiene criterios configurados. Añádelos desde Configuración de Evidencias.
            </div>
          ) : (
            <>
              {/* VISTA DESKTOP: Matriz interactiva 4 columnas */}
              <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                <div className="grid grid-cols-[200px_1fr_1fr_1fr_1fr] border-b border-slate-200 bg-slate-100">
                  <div className="p-3 text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center">
                    Criterio / Dimensión
                  </div>
                  {NIVELES_RUBRICA.map((niv) => (
                    <div
                      key={niv.nivel}
                      className={`p-2.5 border-l border-slate-200 flex items-center justify-between gap-1 text-[11px] font-black ${niv.headerCls}`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <SemaforoDot grado={niv.grado} size="xs" />
                        <span>{niv.etiqueta}</span>
                      </span>
                      <span className="tabular-nums opacity-75">{niv.rango}</span>
                    </div>
                  ))}
                </div>

                <div className="divide-y divide-slate-200">
                  {criteriosRubrica.map((item, idx) => {
                    const valorActual = evaluacionesCriterios[item.id] ?? null;
                    return (
                      <div
                        key={item.id}
                        className="grid grid-cols-[200px_1fr_1fr_1fr_1fr] items-stretch"
                      >
                        <div className="p-3 bg-slate-50/70 flex flex-col justify-center gap-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-slate-900 leading-snug">
                            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-900 text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                              {idx + 1}
                            </span>
                            <span>{item.criterio}</span>
                          </span>
                        </div>

                        {NIVELES_RUBRICA.map((niv) => {
                          const isSelected = valorActual === niv.grado;
                          return (
                            <button
                              key={niv.nivel}
                              type="button"
                              onClick={() => handleMarcarCriterio(item.id, niv.grado)}
                              aria-pressed={isSelected}
                              className={`p-3 border-l border-slate-200 text-left text-[11px] leading-relaxed transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isSelected
                                  ? niv.selectedCellCls
                                  : `bg-white text-slate-700 ${niv.hoverCellCls}`
                              }`}
                            >
                              <span>{item.niveles[niv.nivel]}</span>
                              <span className="flex items-center justify-between pt-1 border-t border-black/5">
                                <span className="inline-flex items-center gap-1 font-extrabold text-[10px]">
                                  <SemaforoDot grado={niv.grado} size="xs" />
                                  <span>Nivel {niv.nivel}</span>
                                </span>
                                {isSelected && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-black">
                                    <Check className="w-3 h-3" /> Seleccionado
                                  </span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* VISTA MÓVIL: Tarjetas apiladas por criterio */}
              <div className="md:hidden space-y-3">
                {criteriosRubrica.map((item, idx) => {
                  const valorActual = evaluacionesCriterios[item.id] ?? null;
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-900 font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                        <h4 className="font-black text-xs text-slate-900 leading-snug">
                          {item.criterio}
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5">
                        {NIVELES_RUBRICA.map((niv) => {
                          const isSelected = valorActual === niv.grado;
                          return (
                            <button
                              key={niv.nivel}
                              type="button"
                              onClick={() => handleMarcarCriterio(item.id, niv.grado)}
                              aria-pressed={isSelected}
                              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                                isSelected
                                  ? niv.selectedCellCls
                                  : `bg-slate-50/70 text-slate-700 border-slate-200 ${niv.hoverCellCls}`
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px] font-black">
                                <span className="inline-flex items-center gap-1.5">
                                  <SemaforoDot grado={niv.grado} size="xs" />
                                  <span>{niv.etiqueta}</span>
                                </span>
                                <span className="tabular-nums opacity-75">{niv.rango}</span>
                              </div>
                              <p className="text-[11px] leading-snug">{item.niveles[niv.nivel]}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Bloque plegable de Notas de mejora y Boletín */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setMostrarNotas((v) => !v)}
              className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Observaciones y texto para boletín</span>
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
                <textarea
                  rows={2}
                  value={accionesMejora}
                  onChange={(e) => setAccionesMejora(e.target.value)}
                  placeholder="Anota evidencias o aspectos concretos a reforzar durante el trimestre..."
                  className="w-full text-xs p-3 bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none leading-relaxed"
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
                          <FileText className="w-3.5 h-3.5 text-purple-600" />
                          <span>Texto boletín</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleCopiarBoletin}
                          className="text-[11px] font-bold text-purple-700 hover:underline flex items-center gap-1 cursor-pointer"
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

        {/* Pie compacto */}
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
              className="min-h-[40px] px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs sm:text-sm rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {resultado.totalEvaluados > 0
                  ? `Guardar (${resultado.totalEvaluados}/${totalCriterios})`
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
