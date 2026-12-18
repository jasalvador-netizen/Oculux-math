import React, { useState } from 'react';
import {
  CompetenciaEspecifica,
} from '../data/lomloeData';
import {
  ConfiguracionEvidencia,
  ChecklistItem,
  RubricaCriterio,
  PlantillaRubrica,
  PLANTILLAS_CHECKLIST_CURRICULARES,
  CHECKLISTS_DIARIO_APRENDIZAJE,
  ORIGEN_MODULO_EVIDENCIAS,
  RUBRICAS_PREDETERMINADAS,
  PLANTILLAS_RUBRICA_DISPONIBLES,
} from '../types/evidenceChecklist';
import {
  Sliders,
  CheckSquare,
  Plus,
  Trash2,
  Check,
  Info,
  BookOpen,
  Award,
} from 'lucide-react';
import { SemaforoDot } from './SemaforoDot';

interface EvidenceChecklistConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  competencias: CompetenciaEspecifica[];
  configuraciones: Record<string, ConfiguracionEvidencia>; // clave: "compId_evIndex" ej: "lengua_ce4_1"
  onGuardarConfiguracion: (config: ConfiguracionEvidencia) => void;
  cursoActual: string;
  initialCompId?: string;
  numEvidenciasPorComp?: Record<string, number>;
  onAddEvidencia?: (compId: string) => number;
  onRemoveLastEvidencia?: (compId: string) => void;
  onVerRubrica?: (comp: CompetenciaEspecifica) => void;
}

export const EvidenceChecklistConfigModal: React.FC<EvidenceChecklistConfigModalProps> = ({
  isOpen,
  onClose,
  competencias,
  configuraciones,
  onGuardarConfiguracion,
  cursoActual,
  initialCompId,
  numEvidenciasPorComp = {},
  onAddEvidencia,
  onRemoveLastEvidencia,
  onVerRubrica,
}) => {
  const defaultComp =
    (initialCompId && competencias.find((c) => c.id === initialCompId)) ||
    competencias.find((c) => c.id === 'lengua_ce4') ||
    competencias[0];
  const defaultEvIndex: number =
    CHECKLISTS_DIARIO_APRENDIZAJE[defaultComp?.id || '']?.evIndexSugerido ??
    (defaultComp?.id === 'lengua_ce7' ? 0 : 1);

  const [selectedCompId, setSelectedCompId] = useState<string>(defaultComp?.id || 'lengua_ce4');
  const [selectedEvIndex, setSelectedEvIndex] = useState<number>(defaultEvIndex);

  const activeComp = competencias.find((c) => c.id === selectedCompId) || competencias[0];
  const configKey = `${selectedCompId}_${selectedEvIndex}`;
  const origenAuto = ORIGEN_MODULO_EVIDENCIAS[selectedCompId]?.[selectedEvIndex];

  // Obtener la configuración existente o crear una por defecto
  const existingConfig = configuraciones[configKey];

  // Estado del formulario de configuración de la evidencia seleccionada
  const [tituloEvidencia, setTituloEvidencia] = useState<string>(() => {
    if (existingConfig) return existingConfig.titulo;
    const p = CHECKLISTS_DIARIO_APRENDIZAJE[selectedCompId];
    if (p && p.evIndexSugerido === selectedEvIndex) return p.tituloSugerido;
    return `E${selectedEvIndex + 1}: Evaluación de ${activeComp?.codigo || 'Competencia'}`;
  });

  const [tipoInstrumento, setTipoInstrumento] = useState<
    'semáforo_directo' | 'checklist' | 'diario_lector' | 'rubrica'
  >(() => {
    if (existingConfig) return existingConfig.tipoInstrumento;
    if (selectedCompId === 'lengua_ce7' && selectedEvIndex === 0) return 'diario_lector';
    if (CHECKLISTS_DIARIO_APRENDIZAJE[selectedCompId]?.evIndexSugerido === selectedEvIndex) return 'checklist';
    return 'semáforo_directo';
  });

  const [umbralVerde, setUmbralVerde] = useState<number>(() => {
    return existingConfig?.configuracionDiario?.umbralVerde ?? (cursoActual.includes('1º') ? 3 : 4);
  });
  const [umbralAmarillo, setUmbralAmarillo] = useState<number>(() => {
    return existingConfig?.configuracionDiario?.umbralAmarillo ?? 2;
  });
  const [umbralNaranja, setUmbralNaranja] = useState<number>(() => {
    return existingConfig?.configuracionDiario?.umbralNaranja ?? 1;
  });

  const [itemsChecklist, setItemsChecklist] = useState<ChecklistItem[]>(() => {
    if (existingConfig && existingConfig.itemsChecklist.length > 0) {
      return existingConfig.itemsChecklist;
    }
    const p = CHECKLISTS_DIARIO_APRENDIZAJE[selectedCompId];
    if (p) return p.items;
    return [];
  });

  const [criteriosRubrica, setCriteriosRubrica] = useState<RubricaCriterio[]>(() => {
    if (existingConfig?.criteriosRubrica && existingConfig.criteriosRubrica.length > 0) {
      return existingConfig.criteriosRubrica;
    }
    return RUBRICAS_PREDETERMINADAS[selectedCompId]?.criterios || [];
  });

  // Al cambiar de competencia o evidencia, sincronizar formulario
  const handleCambioSeleccion = (compId: string, evIdx: number) => {
    const totalComp = Math.max(3, numEvidenciasPorComp[compId] ?? 3);
    const safeEvIdx = evIdx >= totalComp ? 0 : evIdx;
    setSelectedCompId(compId);
    setSelectedEvIndex(safeEvIdx);

    const k = `${compId}_${safeEvIdx}`;
    const cfg = configuraciones[k];
    const comp = competencias.find((c) => c.id === compId) || competencias[0];
    const rubricaDefault = RUBRICAS_PREDETERMINADAS[compId]?.criterios || [];

    if (cfg) {
      setTituloEvidencia(cfg.titulo);
      setTipoInstrumento(cfg.tipoInstrumento);
      setItemsChecklist(cfg.itemsChecklist);
      setCriteriosRubrica(
        cfg.criteriosRubrica && cfg.criteriosRubrica.length > 0
          ? cfg.criteriosRubrica
          : rubricaDefault
      );
      if (cfg.configuracionDiario) {
        setUmbralVerde(cfg.configuracionDiario.umbralVerde);
        setUmbralAmarillo(cfg.configuracionDiario.umbralAmarillo);
        setUmbralNaranja(cfg.configuracionDiario.umbralNaranja);
      }
    } else if (compId === 'lengua_ce7' && safeEvIdx === 0) {
      setTituloEvidencia('E1: Bitácora de Misiones y Copiloto');
      setTipoInstrumento('diario_lector');
      setItemsChecklist([]);
      setCriteriosRubrica(rubricaDefault);
      setUmbralVerde(cursoActual.includes('1º') ? 3 : 4);
      setUmbralAmarillo(2);
      setUmbralNaranja(1);
    } else {
      const p = CHECKLISTS_DIARIO_APRENDIZAJE[compId];
      if (p && p.evIndexSugerido === safeEvIdx) {
        setTituloEvidencia(p.tituloSugerido);
        setTipoInstrumento('checklist');
        setItemsChecklist(p.items);
        setCriteriosRubrica(rubricaDefault);
      } else {
        const auto = ORIGEN_MODULO_EVIDENCIAS[compId]?.[safeEvIdx];
        setTituloEvidencia(auto ? `E${safeEvIdx + 1}: ${auto.etiquetaCorta}` : `E${safeEvIdx + 1}: Evaluación de ${comp?.codigo}`);
        setTipoInstrumento('semáforo_directo');
        setItemsChecklist(p ? p.items : []);
        setCriteriosRubrica(rubricaDefault);
      }
    }
  };

  React.useEffect(() => {
    if (!isOpen || !initialCompId) return;
    const suggestedIdx: number =
      CHECKLISTS_DIARIO_APRENDIZAJE[initialCompId]?.evIndexSugerido ??
      (initialCompId === 'lengua_ce7' ? 0 : 0);
    handleCambioSeleccion(initialCompId, suggestedIdx);
  }, [isOpen, initialCompId]);

  // Cargar una plantilla predefinida de checklist
  const handleCargarPlantilla = (nombrePlantilla: string) => {
    const plantillasComp = PLANTILLAS_CHECKLIST_CURRICULARES[selectedCompId];
    if (plantillasComp && plantillasComp[nombrePlantilla]) {
      const p = plantillasComp[nombrePlantilla];
      setTituloEvidencia(p.tituloSugerido);
      setItemsChecklist([...p.items]);
      setTipoInstrumento('checklist');
    }
  };

  const handleSeleccionarModalidadRubrica = () => {
    setTipoInstrumento('rubrica');
    const rubricaPredet = RUBRICAS_PREDETERMINADAS[selectedCompId];
    if (criteriosRubrica.length === 0) {
      if (rubricaPredet) {
        setCriteriosRubrica(rubricaPredet.criterios.map((c) => ({ ...c, niveles: { ...c.niveles } })));
      } else {
        setCriteriosRubrica([
          {
            id: `rub_custom_${Date.now()}`,
            criterio: 'CRITERIO PRINCIPAL',
            niveles: {
              1: 'Presenta dificultades importantes para alcanzar el criterio.',
              2: 'Alcanza el criterio de manera básica con apoyo ocasional.',
              3: 'Alcanza el criterio de forma adecuada y autónoma.',
              4: 'Domina el criterio de manera sobresaliente y precisa.',
            },
          },
        ]);
      }
    }
    if (
      rubricaPredet &&
      (!tituloEvidencia ||
        tituloEvidencia.includes('Evaluación de') ||
        tituloEvidencia.startsWith(`E${selectedEvIndex + 1}: Evidencia`))
    ) {
      setTituloEvidencia(`E${selectedEvIndex + 1}: ${rubricaPredet.tituloSugerido}`);
    }
  };

  const handleCargarPlantillaRubrica = (plantilla: PlantillaRubrica) => {
    setCriteriosRubrica(
      plantilla.criterios.map((c) => ({ ...c, niveles: { ...c.niveles } }))
    );
    setTituloEvidencia(`E${selectedEvIndex + 1}: ${plantilla.tituloSugerido}`);
    setTipoInstrumento('rubrica');
  };

  const handleAgregarCriterioRubrica = () => {
    const nuevo: RubricaCriterio = {
      id: `rub_${Date.now()}`,
      criterio: 'NUEVO CRITERIO',
      niveles: {
        1: 'Nivel inicial (1-4): requiere apoyo continuo para desarrollar este aspecto.',
        2: 'Nivel básico (5-6): lo aplica parcialmente con ayuda o inconsistencias.',
        3: 'Nivel adecuado (7-8): lo aplica de forma correcta y autónoma en la mayoría de ocasiones.',
        4: 'Nivel excelente (9-10): lo domina con precisión, eficacia y profundidad.',
      },
    };
    setCriteriosRubrica([...criteriosRubrica, nuevo]);
  };

  const handleEliminarCriterioRubrica = (id: string) => {
    setCriteriosRubrica(criteriosRubrica.filter((c) => c.id !== id));
  };

  const handleActualizarCriterioRubrica = (id: string, criterio: string) => {
    setCriteriosRubrica(
      criteriosRubrica.map((c) => (c.id === id ? { ...c, criterio } : c))
    );
  };

  const handleActualizarNivelRubrica = (
    id: string,
    nivel: 1 | 2 | 3 | 4,
    texto: string
  ) => {
    setCriteriosRubrica(
      criteriosRubrica.map((c) =>
        c.id === id ? { ...c, niveles: { ...c.niveles, [nivel]: texto } } : c
      )
    );
  };

  // Añadir un nuevo ítem personalizado
  const handleAgregarItem = () => {
    const nuevo: ChecklistItem = {
      id: `item_${Date.now()}`,
      criterio: 'Nuevo criterio de evaluación',
      descripcion: 'Describe qué debe cumplir el alumno en esta evidencia para estar adquirido.',
      categoria: 'Estructura',
      recomendacionRojoNaranja: 'Pauta de refuerzo específica para alumnos que estén iniciando.',
      recomendacionAmarilloVerde: 'Pauta de ampliación y enriquecimiento.',
    };
    setItemsChecklist([...itemsChecklist, nuevo]);
  };

  const handleEliminarItem = (itemId: string) => {
    setItemsChecklist(itemsChecklist.filter((it) => it.id !== itemId));
  };

  const handleActualizarItem = (itemId: string, patch: Partial<ChecklistItem>) => {
    setItemsChecklist(
      itemsChecklist.map((it) => (it.id === itemId ? { ...it, ...patch } : it))
    );
  };

  const handleGuardar = () => {
    const configFinal: ConfiguracionEvidencia = {
      id: configKey,
      compId: selectedCompId,
      evIndex: selectedEvIndex,
      titulo: tituloEvidencia.trim() || `Evidencia ${selectedEvIndex + 1}`,
      tipoInstrumento,
      cursoAplicado: cursoActual,
      itemsChecklist: tipoInstrumento === 'checklist' ? itemsChecklist : [],
      criteriosRubrica: tipoInstrumento === 'rubrica' ? criteriosRubrica : undefined,
      configuracionDiario:
        tipoInstrumento === 'diario_lector'
          ? {
              umbralVerde: Math.max(1, Number(umbralVerde) || 4),
              umbralAmarillo: Math.max(1, Number(umbralAmarillo) || 2),
              umbralNaranja: Math.max(1, Number(umbralNaranja) || 1),
            }
          : undefined,
    };

    onGuardarConfiguracion(configFinal);
    onClose();
  };

  if (!isOpen) return null;

  const plantillasDisponibles = PLANTILLAS_CHECKLIST_CURRICULARES[selectedCompId] || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 relative h-[92vh] sm:h-[88vh] flex flex-col overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between bg-slate-900 text-white px-4 sm:px-6 py-3 shrink-0 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30 shrink-0">
              <Sliders className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-lg font-black text-white font-['Fredoka'] truncate">
                Configuración de Evidencias, Checklists y Rúbricas · {cursoActual}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración"
            className="min-h-[34px] min-w-[34px] text-slate-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Contenido scrolleable */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
          {/* PASO 1: Selector de Competencia Específica y Evidencia */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  1. Selecciona la Competencia Específica:
                </label>
                {onVerRubrica && activeComp && (
                  <button
                    type="button"
                    onClick={() => onVerRubrica(activeComp)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Ver Rúbrica {activeComp.codigo}</span>
                  </button>
                )}
              </div>
              <select
                value={selectedCompId}
                onChange={(e) => handleCambioSeleccion(e.target.value, selectedEvIndex)}
                className="w-full bg-white p-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {competencias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.codigo}: {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  2. Selecciona la Evidencia a Configurar ({Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3)}):
                </label>
                {onAddEvidencia && Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3) < 10 && (
                  <button
                    type="button"
                    onClick={() => {
                      const newIdx = onAddEvidencia(selectedCompId);
                      setSelectedEvIndex(newIdx);
                      const comp = competencias.find((c) => c.id === selectedCompId) || competencias[0];
                      const p = CHECKLISTS_DIARIO_APRENDIZAJE[selectedCompId];
                      setTituloEvidencia(`E${newIdx + 1}: Evaluación de ${comp?.codigo}`);
                      setTipoInstrumento('semáforo_directo');
                      setItemsChecklist(p ? p.items : []);
                      setCriteriosRubrica(RUBRICAS_PREDETERMINADAS[selectedCompId]?.criterios || []);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir E{Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3) + 1}</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {Array.from(
                  { length: Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3) },
                  (_, idx) => {
                    const totalEv = Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3);
                    const isSelected = selectedEvIndex === idx;
                    const cfg = configuraciones[`${selectedCompId}_${idx}`];
                    const auto = ORIGEN_MODULO_EVIDENCIAS[selectedCompId]?.[idx];
                    const hasChecklist = cfg?.tipoInstrumento === 'checklist';
                    const hasRubrica = cfg?.tipoInstrumento === 'rubrica';
                    const hasDiario = cfg?.tipoInstrumento === 'diario_lector';
                    const canRemove = Boolean(onRemoveLastEvidencia && idx >= 3 && idx === totalEv - 1);

                    return (
                      <div key={idx} className="relative">
                        <button
                          type="button"
                          onClick={() => handleCambioSeleccion(selectedCompId, idx)}
                          className={`w-full p-2 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center gap-1 transition-all border cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>Evidencia {idx + 1}</span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-md truncate max-w-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : hasRubrica
                                ? 'bg-purple-100 text-purple-900'
                                : hasChecklist
                                ? 'bg-indigo-100 text-indigo-800'
                                : hasDiario
                                ? 'bg-amber-100 text-amber-900'
                                : auto
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {hasRubrica
                              ? '🏆 Rúbrica'
                              : hasChecklist
                              ? '📋 Checklist'
                              : hasDiario
                              ? '🧭 Bitácora Math'
                              : auto
                              ? auto.modulo
                              : '🟢 Semáforo'}
                          </span>
                        </button>
                        {canRemove && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveLastEvidencia?.(selectedCompId);
                              if (selectedEvIndex >= idx) {
                                handleCambioSeleccion(selectedCompId, idx - 1);
                              }
                            }}
                            title={`Quitar Evidencia ${idx + 1}`}
                            aria-label={`Quitar Evidencia ${idx + 1}`}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-xs cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>

          {origenAuto && origenAuto.modulo !== 'Checklist PDF' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-emerald-950">
              <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  Evidencia conectada automáticamente con {origenAuto.modulo}
                  {origenAuto.esTrimestral ? ' (evolución trimestral)' : ''}
                </p>
                <p className="text-emerald-800 mt-0.5">
                  Las actividades que realice el alumnado en este módulo actualizarán esta casilla automáticamente.
                </p>
              </div>
            </div>
          )}

          {/* PASO 2: Título e Instrumento de Evaluación */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Nombre del instrumento / Tarea evaluada:
                </label>
                <input
                  type="text"
                  value={tituloEvidencia}
                  onChange={(e) => setTituloEvidencia(e.target.value)}
                  placeholder="ej. E1: Resolución de Problemas o Cálculo CPA"
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="lg:col-span-7 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Modalidad de Calificación:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setTipoInstrumento('semáforo_directo')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      tipoInstrumento === 'semáforo_directo'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    🟢 Semáforo Rápido
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoInstrumento('checklist')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      tipoInstrumento === 'checklist'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    📋 Checklist
                  </button>
                  <button
                    type="button"
                    onClick={handleSeleccionarModalidadRubrica}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      tipoInstrumento === 'rubrica'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    🏆 Rúbrica
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoInstrumento('diario_lector');
                      if (!tituloEvidencia || tituloEvidencia.includes('Evidencia')) {
                        setTituloEvidencia(`E${selectedEvIndex + 1}: Bitácora de misiones y trabajo cooperativo`);
                      }
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      tipoInstrumento === 'diario_lector'
                        ? 'bg-amber-500 text-slate-950 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                    title="Asigna automáticamente la nota de la evidencia a partir del número de misiones o fichas completadas en Bitácora"
                  >
                    🧭 Bitácora Math
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* PASO 3: BITÁCORA DE MISIONES, RÚBRICA, CHECKLIST O SEMÁFORO RÁPIDO */}
          {tipoInstrumento === 'diario_lector' ? (
            <div className="space-y-4 border-t border-slate-200 pt-4 bg-amber-50/60 p-5 rounded-2xl border border-amber-200">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-amber-400 text-slate-950 rounded-xl font-black text-xl shrink-0">
                  🧭
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <span>Vinculación Automática con la Bitácora de Misiones (Criterio 7)</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-200 text-amber-900">
                      Modo Inteligente
                    </span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    El sistema calculará automáticamente el grado semafórico de esta evidencia para cada alumno según el <strong>número de misiones, retos o registros completados durante el trimestre</strong>.
                  </p>
                </div>
              </div>

              {/* Configuración de Umbrales de Misiones */}
              <div className="space-y-3 pt-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  ⚙️ Configura cuántas misiones o registros determinan cada grado semafórico:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Umbral Verde (Verde potente) */}
                  <div className="bg-white p-3.5 rounded-2xl border-2 border-green-700 shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-green-900 flex items-center gap-1.5">
                        <SemaforoDot grado="Verde" size="sm" />
                        <span>Totalmente Adquirida</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">9 - 10</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Mínimo de misiones o registros:
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={umbralVerde}
                        onChange={(e) => setUmbralVerde(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 p-2 bg-green-100 border border-green-400 rounded-xl font-black text-green-950 text-center text-sm focus:outline-none"
                      />
                      <span className="text-xs font-bold text-slate-600">misiones o más</span>
                    </div>
                  </div>

                  {/* Umbral Verde claro (clave interna Amarillo) */}
                  <div className="bg-white p-3.5 rounded-2xl border-2 border-green-400 shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-green-900 flex items-center gap-1.5">
                        <SemaforoDot grado="Amarillo" size="sm" />
                        <span>En Proceso</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">7 - 8</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Mínimo de misiones o registros:
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={1}
                        max={umbralVerde}
                        value={umbralAmarillo}
                        onChange={(e) => setUmbralAmarillo(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 p-2 bg-green-50 border border-green-300 rounded-xl font-black text-green-950 text-center text-sm focus:outline-none"
                      />
                      <span className="text-xs font-bold text-slate-600">misiones o más</span>
                    </div>
                  </div>

                  {/* Umbral Amarillo (clave interna Naranja) */}
                  <div className="bg-white p-3.5 rounded-2xl border-2 border-yellow-400 shadow-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-yellow-950 flex items-center gap-1.5">
                        <SemaforoDot grado="Naranja" size="sm" />
                        <span>Iniciado</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">5 - 6</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Mínimo de misiones o registros:
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        min={1}
                        max={umbralAmarillo}
                        value={umbralNaranja}
                        onChange={(e) => setUmbralNaranja(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 p-2 bg-yellow-50 border border-yellow-300 rounded-xl font-black text-yellow-950 text-center text-sm focus:outline-none"
                      />
                      <span className="text-xs font-bold text-slate-600">misiones o más</span>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-900 flex items-center gap-2">
                  <SemaforoDot grado="Rojo" size="md" />
                  <span>
                    <strong>No Iniciado (1 - 4):</strong> Menos de {umbralNaranja} {umbralNaranja === 1 ? 'misión completada' : 'misiones completadas'} durante el trimestre.
                  </span>
                </div>
              </div>
            </div>
          ) : tipoInstrumento === 'checklist' ? (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-600" />
                    <span>Ítems concretos de la Checklist para {activeComp.codigo} ({itemsChecklist.length} ítems)</span>
                  </h4>
                  <p className="text-[11px] text-slate-600 flex items-center gap-2 flex-wrap mt-0.5">
                    <span>Escala de realización:</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Rojo" size="xs" /> Aún NO (1-4)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Naranja" size="xs" /> Un POCO (5-6)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Amarillo" size="xs" /> BASTANTE (7-8)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Verde" size="xs" /> ¡SÍ! (9-10)</span>
                    <span>· Guardado parcial permitido.</span>
                  </p>
                </div>

                {/* Plantillas rápidas para cargar */}
                {Object.keys(plantillasDisponibles).length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold text-slate-400">Cargar plantilla:</span>
                    {Object.keys(plantillasDisponibles).map((plantillaNombre) => (
                      <button
                        key={plantillaNombre}
                        type="button"
                        onClick={() => handleCargarPlantilla(plantillaNombre)}
                        className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer"
                      >
                        ⚡ {plantillaNombre}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Lista editable de ítems */}
              <div className="space-y-3">
                {itemsChecklist.map((item, index) => (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 hover:bg-slate-50/80 border border-slate-200 rounded-2xl space-y-2.5 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <input
                          type="text"
                          value={item.seccion || ''}
                          onChange={(e) => handleActualizarItem(item.id, { seccion: e.target.value })}
                          placeholder="Bloque / sección"
                          className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-2 py-1 w-40 outline-none"
                        />
                        <input
                          type="text"
                          value={item.criterio}
                          onChange={(e) => handleActualizarItem(item.id, { criterio: e.target.value })}
                          placeholder="Ítem observable"
                          className="font-bold text-xs text-slate-900 bg-white border border-slate-200 rounded-lg px-2 py-1 w-full sm:w-64 focus:ring-1 focus:ring-emerald-500 outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={item.categoria || 'Comprensión'}
                          onChange={(e) => handleActualizarItem(item.id, { categoria: e.target.value as any })}
                          className="text-[10px] bg-white border border-slate-200 font-bold text-slate-800 rounded-lg px-2 py-1 outline-none"
                        >
                          <option value="Comprensión">Comprensión</option>
                          <option value="Modelado CPA">Modelado CPA</option>
                          <option value="Cálculo">Cálculo</option>
                          <option value="Razonamiento">Razonamiento</option>
                          <option value="Geometría">Geometría</option>
                          <option value="Medida">Medida</option>
                          <option value="Presentación">Presentación</option>
                          <option value="Estructura">Estructura</option>
                          <option value="Cohesión">Cohesión</option>
                          <option value="Ortografía">Ortografía</option>
                          <option value="Léxico">Léxico</option>
                          <option value="Oralidad">Oralidad</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleEliminarItem(item.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar este ítem"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                      <div className="md:col-span-1 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">
                          Descripción esperada:
                        </label>
                        <textarea
                          rows={2}
                          value={item.descripcion}
                          onChange={(e) => handleActualizarItem(item.id, { descripcion: e.target.value })}
                          placeholder="Qué debe realizar el alumno..."
                          className="w-full text-[11px] p-2 bg-white border border-slate-200 rounded-lg font-medium text-slate-700 outline-none resize-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-700 uppercase flex items-center gap-1.5">
                          <SemaforoDot grado="Rojo" size="xs" />
                          <span>/</span>
                          <SemaforoDot grado="Naranja" size="xs" />
                          <span>Recomendación de Refuerzo:</span>
                        </label>
                        <textarea
                          rows={2}
                          value={item.recomendacionRojoNaranja || ''}
                          onChange={(e) => handleActualizarItem(item.id, { recomendacionRojoNaranja: e.target.value })}
                          placeholder="Pauta constructiva para el alumno si está no iniciado o iniciado..."
                          className="w-full text-[11px] p-2 bg-white border border-red-200 rounded-lg font-medium text-slate-900 outline-none resize-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-green-900 uppercase flex items-center gap-1.5">
                          <SemaforoDot grado="Amarillo" size="xs" />
                          <span>/</span>
                          <SemaforoDot grado="Verde" size="xs" />
                          <span>Pauta de Consolidación:</span>
                        </label>
                        <textarea
                          rows={2}
                          value={item.recomendacionAmarilloVerde || ''}
                          onChange={(e) => handleActualizarItem(item.id, { recomendacionAmarilloVerde: e.target.value })}
                          placeholder="Pauta de ampliación para alumnos en proceso o adquiridos..."
                          className="w-full text-[11px] p-2 bg-white border border-green-300 rounded-lg font-medium text-green-950 outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAgregarItem}
                  className="w-full py-2.5 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir Nuevo Criterio a la Checklist</span>
                </button>
              </div>
            </div>
          ) : tipoInstrumento === 'rubrica' ? (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-600" />
                    <span>
                      Rúbrica de Evaluación para {activeComp.codigo} ({criteriosRubrica.length} criterios)
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 flex items-center gap-2 flex-wrap mt-0.5">
                    <span>Niveles de desempeño:</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Rojo" size="xs" /> Nivel 1 (1-4)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Naranja" size="xs" /> Nivel 2 (5-6)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Amarillo" size="xs" /> Nivel 3 (7-8)</span>
                    <span className="inline-flex items-center gap-1"><SemaforoDot grado="Verde" size="xs" /> Nivel 4 (9-10)</span>
                  </p>
                </div>

                {/* Plantillas predeterminadas oficiales */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-slate-500">Rúbrica predeterminada:</span>
                  {PLANTILLAS_RUBRICA_DISPONIBLES.map((plantilla) => {
                    const esSugerida = plantilla.compId === selectedCompId;
                    return (
                      <button
                        key={plantilla.id}
                        type="button"
                        onClick={() => handleCargarPlantillaRubrica(plantilla)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer border ${
                          esSugerida
                            ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-700 shadow-2xs'
                            : 'bg-purple-50 hover:bg-purple-100 text-purple-900 border-purple-200'
                        }`}
                      >
                        {esSugerida ? `⭐ ${plantilla.etiquetaCorta}` : plantilla.etiquetaCorta}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lista editable de criterios de rúbrica y sus 4 niveles */}
              <div className="space-y-3">
                {criteriosRubrica.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-900 font-black text-xs flex items-center justify-center shrink-0 tabular-nums">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={item.criterio}
                          onChange={(e) => handleActualizarCriterioRubrica(item.id, e.target.value)}
                          placeholder="Nombre del criterio o dimensión"
                          className="font-extrabold text-xs text-slate-900 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 w-full focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleEliminarCriterioRubrica(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Eliminar criterio de la rúbrica"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {([
                        { nivel: 1 as const, grado: 'Rojo' as const, label: 'Nivel 1 · No Iniciado (1-4)', borderCls: 'border-red-200 focus:ring-red-400' },
                        { nivel: 2 as const, grado: 'Naranja' as const, label: 'Nivel 2 · Iniciado (5-6)', borderCls: 'border-yellow-300 focus:ring-yellow-400' },
                        { nivel: 3 as const, grado: 'Amarillo' as const, label: 'Nivel 3 · En Proceso (7-8)', borderCls: 'border-green-300 focus:ring-green-400' },
                        { nivel: 4 as const, grado: 'Verde' as const, label: 'Nivel 4 · Adquirida (9-10)', borderCls: 'border-green-500 focus:ring-green-600' },
                      ]).map((lv) => (
                        <div key={lv.nivel} className="space-y-1">
                          <label className="text-[10px] font-extrabold text-slate-700 flex items-center gap-1.5">
                            <SemaforoDot grado={lv.grado} size="xs" />
                            <span>{lv.label}</span>
                          </label>
                          <textarea
                            rows={3}
                            value={item.niveles[lv.nivel]}
                            onChange={(e) =>
                              handleActualizarNivelRubrica(item.id, lv.nivel, e.target.value)
                            }
                            placeholder={`Descriptor nivel ${lv.nivel}...`}
                            className={`w-full text-[11px] p-2 bg-white border rounded-xl font-medium text-slate-800 outline-none focus:ring-1 leading-snug ${lv.borderCls}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleAgregarCriterioRubrica}
                  className="w-full py-2.5 border-2 border-dashed border-purple-300 hover:border-purple-500 bg-purple-50/50 hover:bg-purple-50 text-purple-800 font-extrabold text-xs rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Añadir Nuevo Criterio a la Rúbrica</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-2">
              <div className="flex items-center justify-center gap-2">
                <SemaforoDot grado="Rojo" size="md" />
                <SemaforoDot grado="Naranja" size="md" />
                <SemaforoDot grado="Amarillo" size="md" />
                <SemaforoDot grado="Verde" size="md" />
              </div>
              <h5 className="font-extrabold text-slate-800 text-sm">
                Modalidad de Semáforo Rápido Directo
              </h5>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Para esta evidencia se asignará directamente el grado semafórico (Verde potente Adquirida, Verde claro En proceso, Amarillo Iniciada, Rojo No iniciada) con un solo clic en la celda del cuaderno.
              </p>
            </div>
          )}
        </div>

        {/* Pie de acciones */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleGuardar}
            className="min-h-[38px] px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Guardar Configuración</span>
          </button>
        </div>
      </div>
    </div>
  );
};
