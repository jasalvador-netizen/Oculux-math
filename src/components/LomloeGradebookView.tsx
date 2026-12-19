import React, { useState, useEffect, useRef } from 'react';
import {
  AREAS_CURRICULARES_PRIMARIA,
  CompetenciaEspecifica,
} from '../data/lomloeData';
import {
  Users,
  Download,
  Percent,
  Sparkles,
  Printer,
  ChevronDown,
  ChevronRight,
  Sliders,
  BarChart2,
  FileText,
  FileSpreadsheet,
  CheckSquare,
  ShieldAlert,
  Bot,
  X,
  Search,
  Minus,
  Plus,
  HelpCircle,
  GraduationCap,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  GradoSemaforo,
  Usuario,
  SesionEquipoCooperativo,
  AlertaDificultadDocente,
  Aula,
  RegistroProgresoAlumno,
  LibroLeido,
} from '../types/assessment';
import {
  exportarCalificacionesCSV,
  exportarCalificacionesMoodleCSV,
} from '../utils/pedagogicalEngine';
import { LomloeRubricModal } from './LomloeRubricModal';
import { StudentReportCardModal } from './StudentReportCardModal';
import { ClassReportModal } from './ClassReportModal';
import { EvidenceChecklistConfigModal } from './EvidenceChecklistConfigModal';
import { ChecklistEvaluationModal } from './ChecklistEvaluationModal';
import { RubricaEvaluationModal } from './RubricaEvaluationModal';
import { SemaforoDot } from './SemaforoDot';
import { CooperativeGradebookModal } from './CooperativeGradebookModal';
import {
  HandwrittenTextAnalyzerModal,
  InstrumentoEvaluacionCE4,
} from './HandwrittenTextAnalyzerModal';
import {
  ConfiguracionEvidencia,
  EvaluacionEvidenciaChecklist,
  ORIGEN_MODULO_EVIDENCIAS,
  RUBRICAS_PREDETERMINADAS,
  CHECKLISTS_DIARIO_APRENDIZAJE,
  calcularResultadoChecklist,
  calcularResultadoRubrica,
  generarRecomendacionesDesdeChecklist,
  generarRecomendacionesDesdeRubrica,
  getDefaultConfiguracionesEvidencias,
} from '../types/evidenceChecklist';
import { getCE2QuarterlyEvolution, loadCE2Evidences } from '../utils/ce2FormativeStore';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { useTranslation } from '../i18n/I18nContext';
import {
  formatCursoLabel,
  formatSemaforoLabel,
  formatTrimestreLabel,
} from '../i18n/mathGlossary';
import {
  useOculuxBridgeOptional,
  recordGradebookEvidenceMeta,
} from '../context/OculuxContextBridge';

export interface AlumnoFila {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

interface LomloeGradebookViewProps {
  cursoActual: string;
  trimestreActual: number;
  onTrimestreChange?: (trimestre: number) => void;
  alumnosRegistrados: AlumnoFila[];
  onActualizarAlumnos: (alumnos: AlumnoFila[]) => void;
  onEvaluarLecturaDirecta?: (alumnoNombre: string) => void;
  onAbrirDuaAlumno?: (alumnoNombre: string) => void;
  currentUser?: Usuario;
  onIrAlDiarioLector?: () => void;
  alertas?: AlertaDificultadDocente[];
  onAbrirAlertasModal?: () => void;
  onVerAnaliticaAlumno?: (alumnoNombre: string, alumnoId: string) => void;
  aulasDisponibles?: Aula[];
  aulaSeleccionadaId?: string;
  onSeleccionarAula?: (aulaId: string) => void;
}

const SHORT_COMP_LABELS: Record<string, string> = {
  lengua_ce1: 'Problemas IDEAL',
  lengua_ce2: 'Oído Matemático',
  lengua_ce3: 'Cálculo CPA',
  lengua_ce4: 'Lógica y Cuaderno',
  lengua_ce5: 'Geom. y Medida',
  lengua_ce6: 'Sentido Crítico',
  lengua_ce7: 'Bitácora Math',
};

const NOMBRES_EVIDENCIAS_STD: [string, string, string] = [
  'Evidencia 1',
  'Evidencia 2',
  'Evidencia 3',
];

const SEMAFORO_OPCIONES: {
  grado: Exclude<GradoSemaforo, null>;
  rango: string;
  etiqueta: string;
  btnCls: string;
  chipCls: string;
}[] = [
  {
    grado: 'Rojo',
    rango: '1-4',
    etiqueta: 'No Iniciado',
    btnCls: 'bg-red-600 hover:bg-red-700 text-white border-red-700',
    chipCls: 'bg-red-100 text-red-900 border-red-300',
  },
  {
    grado: 'Naranja',
    rango: '5-6',
    etiqueta: 'Iniciado',
    btnCls: 'bg-yellow-400 hover:bg-yellow-500 text-slate-950 border-yellow-500',
    chipCls: 'bg-yellow-100 text-yellow-950 border-yellow-400',
  },
  {
    grado: 'Amarillo',
    rango: '7-8',
    etiqueta: 'En Proceso',
    btnCls: 'bg-green-300 hover:bg-green-400 text-slate-950 border-green-400',
    chipCls: 'bg-green-50 text-green-950 border-green-300',
  },
  {
    grado: 'Verde',
    rango: '9-10',
    etiqueta: 'Adquirida',
    btnCls: 'bg-green-700 hover:bg-green-800 text-white border-green-800',
    chipCls: 'bg-green-100 text-green-950 border-green-400',
  },
];

type FiltroNivel = 'todos' | 'refuerzo' | 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';

function readChecklistTriStorage(tri: number): Record<string, EvaluacionEvidenciaChecklist> {
  try {
    const key = `oculux_evaluaciones_checklist_t${tri}`;
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
    if (tri === 1) {
      const legacy = localStorage.getItem('oculux_evaluaciones_checklist');
      if (legacy) return JSON.parse(legacy);
    }
  } catch {}
  return {};
}

export const LomloeGradebookView: React.FC<LomloeGradebookViewProps> = ({
  cursoActual,
  trimestreActual,
  onTrimestreChange,
  alumnosRegistrados,
  onActualizarAlumnos,
  onEvaluarLecturaDirecta: _onEvaluarLecturaDirecta,
  onAbrirDuaAlumno,
  currentUser: _currentUser,
  onIrAlDiarioLector: _onIrAlDiarioLector,
  alertas = [],
  onAbrirAlertasModal,
  onVerAnaliticaAlumno,
  aulasDisponibles = [],
  aulaSeleccionadaId,
  onSeleccionarAula,
}) => {
  const { locale, pick, t } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const activeAula =
    aulasDisponibles.find((a) => a.id === aulaSeleccionadaId) || aulasDisponibles[0];
  const currentAulaId = activeAula?.id || aulaSeleccionadaId || 'aula_1';
  const [manualSyncBusy, setManualSyncBusy] = useState<boolean>(false);
  const currentArea =
    AREAS_CURRICULARES_PRIMARIA.find((a) => a.id === 'matematicas') || AREAS_CURRICULARES_PRIMARIA[0];

  const [showConfigPonderaciones, setShowConfigPonderaciones] = useState<boolean>(false);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [showLeyendaModal, setShowLeyendaModal] = useState<boolean>(false);
  const [filtroNivel, setFiltroNivel] = useState<FiltroNivel>('todos');
  const [busquedaAlumno, setBusquedaAlumno] = useState<string>('');
  const [progressLogs, setProgressLogs] = useState<RegistroProgresoAlumno[]>([]);
  const [booksLogs, setBooksLogs] = useState<LibroLeido[]>([]);

  // Tick para refrescar la evolución trimestral de Oído Maestro (CE2 · E1)
  const [ce2Tick, setCe2Tick] = useState<number>(0);
  useEffect(() => {
    const handler = () => setCe2Tick((t) => t + 1);
    window.addEventListener('oculux-ce2-updated', handler);
    return () => window.removeEventListener('oculux-ce2-updated', handler);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const loadAutomaticSources = async () => {
      try {
        const [progRes, booksRes] = await Promise.all([
          fetch('/api/progress', { headers: getOculuxAuthHeaders() }).catch(() => null),
          fetch('/api/books', { headers: getOculuxAuthHeaders() }).catch(() => null),
        ]);
        if (cancelled) return;
        if (progRes && progRes.ok) {
          const data = await progRes.json();
          if (Array.isArray(data?.progress)) setProgressLogs(data.progress);
        }
        if (booksRes && booksRes.ok) {
          const data = await booksRes.json();
          if (Array.isArray(data?.books)) setBooksLogs(data.books);
        }
      } catch {
        // Silenciar si está offline
      }
    };
    loadAutomaticSources();
    return () => {
      cancelled = true;
    };
  }, [ce2Tick, aulaSeleccionadaId]);

  // Modales principales
  const [rubricaModalComp, setRubricaModalComp] = useState<CompetenciaEspecifica | null>(null);
  const [reportCardAlumno, setReportCardAlumno] = useState<AlumnoFila | null>(null);
  const [showClassReport, setShowClassReport] = useState<boolean>(false);
  const [showCooperativeModal, setShowCooperativeModal] = useState<boolean>(false);
  const [showEvidenceConfigModal, setShowEvidenceConfigModal] = useState<boolean>(false);
  const [configInitialCompId, setConfigInitialCompId] = useState<string | undefined>(undefined);
  const [handwrittenModalState, setHandwrittenModalState] = useState<{
    isOpen: boolean;
    alumnoId?: string;
    evIndex: number;
    instrumento: InstrumentoEvaluacionCE4;
  } | null>(null);

  // Asistente de observación para boletines
  const [showAiAdvisor, setShowAiAdvisor] = useState<boolean>(false);
  const [alumnoSeleccionadoAdvisor, setAlumnoSeleccionadoAdvisor] = useState<string>('');
  const [aiAdviceResult, setAiAdviceResult] = useState<{
    comentario_boletin: string;
    pautas_aula?: string[];
    pautas_familia?: string[];
  } | null>(null);
  const [loadingAiAdvice, setLoadingAiAdvice] = useState<boolean>(false);

  // Selector semafórico rápido 1-clic en desktop
  const [desktopSlotOpen, setDesktopSlotOpen] = useState<{
    alumnoId: string;
    compId: string;
    evIndex: number;
  } | null>(null);

  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const desktopPopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showExportMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showExportMenu]);

  useEffect(() => {
    if (!desktopSlotOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (desktopPopoverRef.current && !desktopPopoverRef.current.contains(e.target as Node)) {
        setDesktopSlotOpen(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDesktopSlotOpen(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [desktopSlotOpen]);

  // Estado móvil ergonómico: 2 modos ("Por Competencia" rápido vs "Por Alumno")
  const [mobileMode, setMobileMode] = useState<'competencia' | 'alumno'>('competencia');
  const [mobileCompId, setMobileCompId] = useState<string>(
    currentArea.competencias[0]?.id || 'lengua_ce1'
  );
  const [mobileExpandedStudentId, setMobileExpandedStudentId] = useState<string | null>(null);
  const [mobileSelectedSlot, setMobileSelectedSlot] = useState<{
    alumnoId: string;
    compId: string;
    evIndex: number;
  } | null>(null);

  useEffect(() => {
    setDesktopSlotOpen(null);
    setMobileSelectedSlot(null);
    setMobileExpandedStudentId(null);
    setReportCardAlumno(null);
  }, [aulaSeleccionadaId]);

  // Número dinámico de evidencias por competencia (3 predeterminadas, ampliables hasta 10)
  const [numEvidenciasPorComp, setNumEvidenciasPorComp] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem('oculux_num_evidencias_por_comp');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem('oculux_num_evidencias_por_comp', JSON.stringify(numEvidenciasPorComp));
    } catch {}
  }, [numEvidenciasPorComp]);

  const getNumEvidencias = (compId: string): number => {
    const configured = numEvidenciasPorComp[compId] ?? 3;
    let maxEnAlumnos = 3;
    for (const al of alumnosRegistrados) {
      const len = al.calificaciones[compId]?.length || 0;
      if (len > maxEnAlumnos) maxEnAlumnos = len;
    }
    return Math.min(10, Math.max(3, configured, maxEnAlumnos));
  };

  const effectiveNumEvidenciasMap: Record<string, number> = {};
  currentArea.competencias.forEach((c) => {
    effectiveNumEvidenciasMap[c.id] = getNumEvidencias(c.id);
  });

  const handleAddEvidenciaToComp = (compId: string): number => {
    const current = getNumEvidencias(compId);
    const next = Math.min(10, current + 1);
    setNumEvidenciasPorComp((prev) => ({
      ...prev,
      [compId]: next,
    }));
    return next - 1;
  };

  const handleRemoveLastEvidenciaFromComp = (compId: string) => {
    const current = getNumEvidencias(compId);
    if (current <= 3) return;
    const next = current - 1;
    setNumEvidenciasPorComp((prev) => ({
      ...prev,
      [compId]: next,
    }));
    const actualizados = alumnosRegistrados.map((al) => {
      const arr = al.calificaciones[compId];
      if (!arr || arr.length <= next) return al;
      return {
        ...al,
        calificaciones: {
          ...al.calificaciones,
          [compId]: arr.slice(0, next),
        },
      };
    });
    onActualizarAlumnos(actualizados);
  };

  // Configuración de evidencias y checklists oficiales
  const [configuracionesEvidencias, setConfiguracionesEvidencias] = useState<
    Record<string, ConfiguracionEvidencia>
  >(() => {
    const defaults = getDefaultConfiguracionesEvidencias(cursoActual);
    try {
      const raw = localStorage.getItem('oculux_configuraciones_evidencias');
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, ConfiguracionEvidencia>;
        const merged: Record<string, ConfiguracionEvidencia> = { ...defaults, ...parsed };
        const legacyDefaultTitles = new Set([
          'E1: Lectura oral, fluidez y prosodia',
          'E1: Expresión Escrita (Cuento o Texto Narrativo)',
          'Expresión Oral (Diario de aprendizaje)',
          'Comprensión Oral (Diario de aprendizaje)',
          'Comprensión Escrita (Diario de aprendizaje)',
          'Expresión Escrita (Diario de aprendizaje)',
          'E1: Diario Lector (Hábito lector)',
        ]);
        Object.keys(merged).forEach((k) => {
          if (merged[k] && legacyDefaultTitles.has(merged[k].titulo)) {
            delete merged[k];
          }
        });
        Object.keys(defaults).forEach((k) => {
          if (!merged[k]) merged[k] = defaults[k];
        });
        return merged;
      }
    } catch {}
    return defaults;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'oculux_configuraciones_evidencias',
        JSON.stringify(configuracionesEvidencias)
      );
    } catch {}
  }, [configuracionesEvidencias]);

  // Evaluaciones de checklist por trimestre
  const [evaluacionesPorTrimestre, setEvaluacionesPorTrimestre] = useState<
    Record<number, Record<string, EvaluacionEvidenciaChecklist>>
  >(() => ({
    1: readChecklistTriStorage(1),
    2: readChecklistTriStorage(2),
    3: readChecklistTriStorage(3),
  }));

  const evaluacionesChecklist = evaluacionesPorTrimestre[trimestreActual] || {};

  useEffect(() => {
    try {
      ([1, 2, 3] as const).forEach((tri) => {
        localStorage.setItem(
          `oculux_evaluaciones_checklist_t${tri}`,
          JSON.stringify(evaluacionesPorTrimestre[tri] || {})
        );
      });
    } catch {}
  }, [evaluacionesPorTrimestre]);

  const [checklistModalState, setChecklistModalState] = useState<{
    isOpen: boolean;
    alumnoId: string;
    alumnoNombre: string;
    competencia: CompetenciaEspecifica;
    evidenciaConfig: ConfiguracionEvidencia;
  } | null>(null);

  const [rubricaModalState, setRubricaModalState] = useState<{
    isOpen: boolean;
    alumnoId: string;
    alumnoNombre: string;
    competencia: CompetenciaEspecifica;
    evidenciaConfig: ConfiguracionEvidencia;
  } | null>(null);

  // Ponderaciones de competencias específicas (%)
  const [ponderaciones, setPonderaciones] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    currentArea.competencias.forEach((c) => {
      init[c.id] = c.ponderacionSugerida;
    });
    return init;
  });

  const sumaPonderaciones = currentArea.competencias.reduce(
    (sum, c) => sum + (ponderaciones[c.id] ?? c.ponderacionSugerida),
    0
  );

  const handlePonderacionChange = (compKey: string, val: number) => {
    const sanitized = Number.isNaN(val) ? 0 : val;
    setPonderaciones((prev) => ({
      ...prev,
      [compKey]: Math.max(0, Math.min(100, sanitized)),
    }));
  };

  const handleRepartirEquitativamente = () => {
    const total = currentArea.competencias.length;
    const base = Math.floor(100 / total);
    const resto = 100 - base * total;
    const nuevo: Record<string, number> = {};
    currentArea.competencias.forEach((c, idx) => {
      nuevo[c.id] = base + (idx < resto ? 1 : 0);
    });
    setPonderaciones(nuevo);
  };

  const gradoANumero = (grado: GradoSemaforo): number | null => {
    switch (grado) {
      case 'Rojo':
        return 3.5;
      case 'Naranja':
        return 5.5;
      case 'Amarillo':
        return 7.5;
      case 'Verde':
        return 9.5;
      default:
        return null;
    }
  };

  const numeroAGrado = (num: number): GradoSemaforo => {
    if (num < 5) return 'Rojo';
    if (num < 7) return 'Naranja';
    if (num < 9) return 'Amarillo';
    return 'Verde';
  };

  const handleSetEvidencia = (
    alumnoId: string,
    compId: string,
    evidenciaIndex: number,
    gradoDirecto: GradoSemaforo
  ) => {
    const numSlots = Math.max(3, getNumEvidencias(compId), evidenciaIndex + 1);
    const actualizados = alumnosRegistrados.map((alumno) => {
      if (alumno.id !== alumnoId) return alumno;
      const califsActuales = alumno.calificaciones[compId] || [];
      const nuevasEvidencias: GradoSemaforo[] = Array.from(
        { length: numSlots },
        (_, i) => califsActuales[i] ?? null
      );
      nuevasEvidencias[evidenciaIndex] = gradoDirecto;

      return {
        ...alumno,
        calificaciones: {
          ...alumno.calificaciones,
          [compId]: nuevasEvidencias,
        },
      };
    });

    recordGradebookEvidenceMeta({
      aulaId: currentAulaId,
      trimestre: trimestreActual,
      studentId: alumnoId,
      compId,
      evIndex: evidenciaIndex,
      source: 'manual',
    });

    onActualizarAlumnos(actualizados);

    const updatedStudent = actualizados.find((a) => a.id === alumnoId);
    if (updatedStudent && bridge) {
      void bridge.syncGradebookToHub({
        student: updatedStudent,
        grade: cursoActual,
        aulaId: currentAulaId,
        trimestre: trimestreActual,
      });
    }
  };

  const handleAplicarCalificacionGrupal = (
    alumnosIds: string[],
    competenciaId: string,
    evIndex: number,
    grado: GradoSemaforo,
    _sesionData: SesionEquipoCooperativo
  ) => {
    const numSlots = Math.max(3, getNumEvidencias(competenciaId), evIndex + 1);
    const actualizados = alumnosRegistrados.map((al) => {
      if (!alumnosIds.includes(al.id)) return al;
      const raw = al.calificaciones[competenciaId] || [];
      const prevCalifs: GradoSemaforo[] = Array.from(
        { length: numSlots },
        (_, i) => raw[i] ?? null
      );
      prevCalifs[evIndex] = grado;
      recordGradebookEvidenceMeta({
        aulaId: currentAulaId,
        trimestre: trimestreActual,
        studentId: al.id,
        compId: competenciaId,
        evIndex,
        source: 'manual',
      });
      return {
        ...al,
        calificaciones: {
          ...al.calificaciones,
          [competenciaId]: prevCalifs,
        },
      };
    });
    onActualizarAlumnos(actualizados);
    if (bridge) {
      const updatedTargets = actualizados.filter((a) => alumnosIds.includes(a.id));
      void bridge.syncClassGradebookToHub({
        students: updatedTargets,
        grade: cursoActual,
        aulaId: currentAulaId,
        trimestre: trimestreActual,
      });
    }
  };

  const handleGuardarConfiguracionEvidencia = (config: ConfiguracionEvidencia) => {
    setConfiguracionesEvidencias((prev) => ({
      ...prev,
      [config.id]: config,
    }));
  };

  const handleAbrirEvaluacionChecklist = (
    alumnoId: string,
    alumnoNombre: string,
    comp: CompetenciaEspecifica,
    evIndex: number
  ) => {
    const key = `${comp.id}_${evIndex}`;
    const defaults = getDefaultConfiguracionesEvidencias(cursoActual);
    const config: ConfiguracionEvidencia = configuracionesEvidencias[key] ||
      defaults[key] || {
        id: key,
        compId: comp.id,
        evIndex,
        titulo: `E${evIndex + 1}: Checklist de ${comp.codigo}`,
        tipoInstrumento: 'checklist',
        cursoAplicado: cursoActual,
        itemsChecklist: [
          {
            id: 'item_1',
            criterio: 'Comprensión y desarrollo de la tarea',
            descripcion: 'Cumple con los aspectos principales trabajados en clase.',
          },
          {
            id: 'item_2',
            criterio: 'Orden, claridad y revisión',
            descripcion: 'Revisa y presenta su trabajo con cuidado.',
          },
        ],
      };

    setChecklistModalState({
      isOpen: true,
      alumnoId,
      alumnoNombre,
      competencia: comp,
      evidenciaConfig: config,
    });
  };

  const handleAbrirEvaluacionRubrica = (
    alumnoId: string,
    alumnoNombre: string,
    comp: CompetenciaEspecifica,
    evIndex: number
  ) => {
    const key = `${comp.id}_${evIndex}`;
    const existing = configuracionesEvidencias[key];
    const plantillaDefault = RUBRICAS_PREDETERMINADAS[comp.id];
    const config: ConfiguracionEvidencia = existing
      ? {
          ...existing,
          criteriosRubrica:
            existing.criteriosRubrica && existing.criteriosRubrica.length > 0
              ? existing.criteriosRubrica
              : plantillaDefault?.criterios || [],
        }
      : {
          id: key,
          compId: comp.id,
          evIndex,
          titulo: `E${evIndex + 1}: ${plantillaDefault?.tituloSugerido || `Rúbrica de ${comp.codigo}`}`,
          tipoInstrumento: 'rubrica',
          cursoAplicado: cursoActual,
          itemsChecklist: [],
          criteriosRubrica: plantillaDefault?.criterios || [],
        };

    setRubricaModalState({
      isOpen: true,
      alumnoId,
      alumnoNombre,
      competencia: comp,
      evidenciaConfig: config,
    });
  };

  const handleGuardarEvaluacionChecklist = (evaluacion: EvaluacionEvidenciaChecklist) => {
    const key = `${evaluacion.alumnoId}_${evaluacion.compId}_${evaluacion.evIndex}`;
    setEvaluacionesPorTrimestre((prev) => ({
      ...prev,
      [trimestreActual]: {
        ...(prev[trimestreActual] || {}),
        [key]: evaluacion,
      },
    }));

    const noteText = (evaluacion.observacionesDocente || evaluacion.comentarioBoletin || '').trim();
    recordGradebookEvidenceMeta({
      aulaId: currentAulaId,
      trimestre: trimestreActual,
      studentId: evaluacion.alumnoId,
      compId: evaluacion.compId,
      evIndex: evaluacion.evIndex,
      source: 'manual',
      teacherNote: noteText,
      updatedAt: evaluacion.fecha,
    });

    if (evaluacion.gradoFinal !== null) {
      handleSetEvidencia(
        evaluacion.alumnoId,
        evaluacion.compId,
        evaluacion.evIndex,
        evaluacion.gradoFinal
      );
    } else if (bridge) {
      const targetStudent = alumnosRegistrados.find((a) => a.id === evaluacion.alumnoId);
      if (targetStudent) {
        void bridge.syncGradebookToHub({
          student: targetStudent,
          grade: cursoActual,
          aulaId: currentAulaId,
          trimestre: trimestreActual,
        });
      }
    }
  };

  const resolveInstrumentoCE4 = (evIndex: number): InstrumentoEvaluacionCE4 => {
    const cfg = configuracionesEvidencias[`lengua_ce4_${evIndex}`];
    if (cfg?.tipoInstrumento === 'rubrica') return 'rubrica';
    if (cfg?.tipoInstrumento === 'checklist') return 'checklist';
    return 'semaforo';
  };

  const handleAbrirAnalizadorManuscrito = (alumnoId?: string, evIndex = 1) => {
    setHandwrittenModalState({
      isOpen: true,
      alumnoId: alumnoId || alumnosFiltrados[0]?.id || alumnosRegistrados[0]?.id,
      evIndex,
      instrumento: resolveInstrumentoCE4(evIndex),
    });
  };

  const resolveCE4Instruments = (evIndex: number) => {
    const keyEv = `lengua_ce4_${evIndex}`;
    const defaults = getDefaultConfiguracionesEvidencias(cursoActual);
    const existingCfg = configuracionesEvidencias[keyEv] || defaults[keyEv];
    const rubricaCriterios =
      existingCfg?.criteriosRubrica && existingCfg.criteriosRubrica.length > 0
        ? existingCfg.criteriosRubrica
        : RUBRICAS_PREDETERMINADAS.lengua_ce4?.criterios || [];
    const checklistItems =
      existingCfg?.itemsChecklist && existingCfg.itemsChecklist.length > 0
        ? existingCfg.itemsChecklist
        : CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce4.items;
    return { keyEv, existingCfg, rubricaCriterios, checklistItems };
  };

  const handleGuardarEvaluacionManualManuscrito = ({
    alumnoId,
    evIndex,
    instrumento,
    itemsEvaluados,
    gradoSemaforoDirecto,
    observacionesDocente,
    accionesMejora,
    recomendacionesAlumno,
    pautasAulaDocente,
  }: {
    alumnoId: string;
    evIndex: number;
    instrumento: InstrumentoEvaluacionCE4;
    itemsEvaluados: Record<string, GradoSemaforo>;
    gradoSemaforoDirecto: GradoSemaforo;
    observacionesDocente: string;
    accionesMejora: string;
    recomendacionesAlumno: string[];
    pautasAulaDocente: string[];
  }) => {
    const alumnoObj =
      alumnosRegistrados.find((a) => a.id === alumnoId) ||
      alumnosFiltrados.find((a) => a.id === alumnoId);
    if (!alumnoObj) {
      setHandwrittenModalState(null);
      return;
    }

    const { keyEv, existingCfg, rubricaCriterios, checklistItems } =
      resolveCE4Instruments(evIndex);

    if (instrumento === 'rubrica') {
      const resRub = calcularResultadoRubrica(rubricaCriterios, itemsEvaluados);
      const recs = generarRecomendacionesDesdeRubrica(
        rubricaCriterios,
        itemsEvaluados,
        alumnoObj.nombre,
        cursoActual
      );

      const nuevaEval: EvaluacionEvidenciaChecklist = {
        alumnoId,
        compId: 'lengua_ce4',
        evIndex,
        itemsEvaluados,
        notaCalculada: resRub.totalEvaluados > 0 ? resRub.nota : 0,
        gradoFinal: resRub.totalEvaluados > 0 ? resRub.grado : null,
        accionesMejora,
        observacionesDocente,
        recomendacionesAlumno:
          recomendacionesAlumno.length > 0 ? recomendacionesAlumno : recs.recomendacionesAlumno,
        pautasAulaDocente:
          pautasAulaDocente.length > 0 ? pautasAulaDocente : recs.pautasAulaDocente,
        comentarioBoletin: recs.comentarioBoletin,
        fecha: new Date().toISOString(),
      };

      const rubricaCfg: ConfiguracionEvidencia = {
        ...(existingCfg || {
          id: keyEv,
          compId: 'lengua_ce4',
          evIndex,
          titulo: `E${evIndex + 1}: ${
            RUBRICAS_PREDETERMINADAS.lengua_ce4?.tituloSugerido || 'Rúbrica Lógica y Cuaderno'
          }`,
          cursoAplicado: cursoActual,
          itemsChecklist: [],
        }),
        tipoInstrumento: 'rubrica',
        criteriosRubrica: rubricaCriterios,
      };

      setConfiguracionesEvidencias((prev) => ({ ...prev, [keyEv]: rubricaCfg }));
      handleGuardarEvaluacionChecklist(nuevaEval);
      setHandwrittenModalState(null);
      return;
    }

    if (instrumento === 'checklist') {
      const resChk = calcularResultadoChecklist(checklistItems, itemsEvaluados);
      const recs = generarRecomendacionesDesdeChecklist(
        checklistItems,
        itemsEvaluados,
        alumnoObj.nombre,
        cursoActual
      );

      const nuevaEval: EvaluacionEvidenciaChecklist = {
        alumnoId,
        compId: 'lengua_ce4',
        evIndex,
        itemsEvaluados,
        notaCalculada: resChk.totalEvaluados > 0 ? resChk.nota : 0,
        gradoFinal: resChk.totalEvaluados > 0 ? resChk.grado : null,
        accionesMejora,
        observacionesDocente,
        recomendacionesAlumno:
          recomendacionesAlumno.length > 0 ? recomendacionesAlumno : recs.recomendacionesAlumno,
        pautasAulaDocente:
          pautasAulaDocente.length > 0 ? pautasAulaDocente : recs.pautasAulaDocente,
        comentarioBoletin: recs.comentarioBoletin,
        fecha: new Date().toISOString(),
      };

      const checklistCfg: ConfiguracionEvidencia = {
        ...(existingCfg || {
          id: keyEv,
          compId: 'lengua_ce4',
          evIndex,
          titulo: CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce4.tituloSugerido,
          contextoUso: CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce4.contextoUso,
          cursoAplicado: cursoActual,
        }),
        tipoInstrumento: 'checklist',
        itemsChecklist: checklistItems,
      };

      setConfiguracionesEvidencias((prev) => ({ ...prev, [keyEv]: checklistCfg }));
      handleGuardarEvaluacionChecklist(nuevaEval);
      setHandwrittenModalState(null);
      return;
    }

    const notaSem =
      gradoSemaforoDirecto === 'Verde'
        ? 9.5
        : gradoSemaforoDirecto === 'Amarillo'
        ? 7.5
        : gradoSemaforoDirecto === 'Naranja'
        ? 5.5
        : gradoSemaforoDirecto === 'Rojo'
        ? 3.0
        : 0;

    const evalSemaforo: EvaluacionEvidenciaChecklist = {
      alumnoId,
      compId: 'lengua_ce4',
      evIndex,
      itemsEvaluados: {},
      notaCalculada: notaSem,
      gradoFinal: gradoSemaforoDirecto,
      accionesMejora,
      observacionesDocente,
      recomendacionesAlumno,
      pautasAulaDocente,
      comentarioBoletin: observacionesDocente.split('\n')[0] || '',
      fecha: new Date().toISOString(),
    };

    handleGuardarEvaluacionChecklist(evalSemaforo);
    setHandwrittenModalState(null);
  };



  const calcularMediaCompetencia = (
    alumno: AlumnoFila,
    compId: string
  ): { media: number | null; grado: GradoSemaforo } => {
    const califs = alumno.calificaciones[compId];
    if (!califs) return { media: null, grado: null };
    const limit = getNumEvidencias(compId);
    const valores = califs.slice(0, limit).map(gradoANumero).filter((v): v is number => v !== null);
    if (valores.length === 0) return { media: null, grado: null };
    const media = valores.reduce((a, b) => a + b, 0) / valores.length;
    return { media, grado: numeroAGrado(media) };
  };

  const calcularNotaFinalAlumno = (
    alumno: AlumnoFila
  ): { notaFinal: number | null; gradoFinal: GradoSemaforo } => {
    let sumaPonderada = 0;
    let pesoTotalAplicado = 0;

    currentArea.competencias.forEach((comp) => {
      const { media } = calcularMediaCompetencia(alumno, comp.id);
      const peso = ponderaciones[comp.id] ?? comp.ponderacionSugerida;
      if (media !== null && peso > 0) {
        sumaPonderada += media * peso;
        pesoTotalAplicado += peso;
      }
    });

    if (pesoTotalAplicado === 0) return { notaFinal: null, gradoFinal: null };
    const notaFinal = sumaPonderada / pesoTotalAplicado;
    return { notaFinal, gradoFinal: numeroAGrado(notaFinal) };
  };

  const handleExportarCSV = () => {
    const dataAlumnos = alumnosRegistrados.map((al) => ({
      nombre: al.nombre,
      curso: activeAula ? `${activeAula.nombre} (${cursoActual})` : cursoActual,
      evaluaciones: currentArea.competencias.map((comp) => {
        const numEv = getNumEvidencias(comp.id);
        const califs = al.calificaciones[comp.id] || [];
        const { media } = calcularMediaCompetencia(al, comp.id);
        return {
          competenciaNombre: comp.codigo,
          evidencias: Array.from({ length: numEv }, (_, idx) => ({ grado: califs[idx] ?? null })),
          media,
        };
      }),
    }));

    const csvContent = exportarCalificacionesCSV(dataAlumnos, currentArea.nombre);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Calificaciones_${currentArea.id}_${cursoActual.replace(/\s+/g, '_')}_Trimestre_${trimestreActual}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportarMoodleCSV = () => {
    const comps = currentArea.competencias.map((c) => ({ id: c.id, codigo: c.codigo }));
    const csvContent = exportarCalificacionesMoodleCSV(
      alumnosRegistrados,
      currentArea.nombre,
      trimestreActual,
      comps,
      (al, compId) => calcularMediaCompetencia(al, compId),
      (al) => calcularNotaFinalAlumno(al)
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Moodle_Gradebook_${currentArea.id}_${cursoActual.replace(/\s+/g, '_')}_T${trimestreActual}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePedirConsejoPedagogico = async (alumnoObj: AlumnoFila) => {
    const { gradoFinal } = calcularNotaFinalAlumno(alumnoObj);
    setLoadingAiAdvice(true);
    setAlumnoSeleccionadoAdvisor(alumnoObj.nombre);
    setShowAiAdvisor(true);

    try {
      const res = await fetch('/api/pedagogical-advice', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          area: currentArea.nombre,
          curso: cursoActual,
          trimestre: trimestreActual,
          gradoSemaforo: gradoFinal || 'Amarillo',
          nombreAlumno: alumnoObj.nombre,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiAdviceResult(data.advice);
      } else {
        throw new Error('Fallback');
      }
    } catch {
      setAiAdviceResult({
        comentario_boletin: `${alumnoObj.nombre} muestra una evolución positiva en ${currentArea.nombre}, consolidando las destrezas básicas del curso.`,
        pautas_aula: ['Brindar refuerzo visual y modelado.', 'Fomentar la cooperación por parejas.'],
        pautas_familia: ['Retos matemáticos breves y cálculo lúdico en casa 10 minutos.', 'Reforzar positivamente sus logros.'],
      });
    } finally {
      setLoadingAiAdvice(false);
    }
  };

  // Estadísticas del aula
  let countVerdes = 0;
  let countAmarillos = 0;
  let countNaranjas = 0;
  let countRojos = 0;
  let totalEvaluados = 0;
  let sumaMedias = 0;

  alumnosRegistrados.forEach((al) => {
    const { notaFinal, gradoFinal } = calcularNotaFinalAlumno(al);
    if (notaFinal !== null && gradoFinal) {
      totalEvaluados++;
      sumaMedias += notaFinal;
      if (gradoFinal === 'Verde') countVerdes++;
      else if (gradoFinal === 'Amarillo') countAmarillos++;
      else if (gradoFinal === 'Naranja') countNaranjas++;
      else if (gradoFinal === 'Rojo') countRojos++;
    }
  });

  const mediaGlobalAula = totalEvaluados > 0 ? (sumaMedias / totalEvaluados).toFixed(1) : '—';

  const queryNormalizado = busquedaAlumno.trim().toLowerCase();
  const alumnosFiltrados = alumnosRegistrados.filter((al) => {
    if (queryNormalizado && !al.nombre.toLowerCase().includes(queryNormalizado)) {
      return false;
    }
    if (filtroNivel === 'todos') return true;
    const { gradoFinal } = calcularNotaFinalAlumno(al);
    if (filtroNivel === 'refuerzo') return gradoFinal === 'Rojo' || gradoFinal === 'Naranja';
    return gradoFinal === filtroNivel;
  });

  const getResumenEvaluacionAutomatica = (
    alumno: AlumnoFila,
    compId: string,
    evIndex: number,
    gradoActual: GradoSemaforo
  ): { titulo: string; criterio: string; detalle: string } | null => {
    const configEv = configuracionesEvidencias[`${compId}_${evIndex}`];
    const origenAuto = ORIGEN_MODULO_EVIDENCIAS[compId]?.[evIndex];
    const isChecklist = configEv?.tipoInstrumento === 'checklist';
    const isRubrica = configEv?.tipoInstrumento === 'rubrica';
    const isDiarioLector =
      configEv?.tipoInstrumento === 'diario_lector' || (compId === 'lengua_ce7' && evIndex === 0);
    const isAuto =
      !isChecklist &&
      !isRubrica &&
      (isDiarioLector || Boolean(origenAuto && origenAuto.modulo !== 'Checklist PDF'));

    if (!isAuto) return null;

    const norm = (s?: string) =>
      (s || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    const targetName = norm(alumno.nombre);
    const matchesStudent = (itemId?: string, itemName?: string) => {
      if (itemId && itemId === alumno.id) return true;
      const n = norm(itemName);
      if (!n || !targetName) return false;
      return n === targetName || n.startsWith(targetName) || targetName.startsWith(n);
    };

    const sortNewest = (a: RegistroProgresoAlumno, b: RegistroProgresoAlumno) => {
      const ta = new Date(a.fechaHora || a.fecha || 0).getTime();
      const tb = new Date(b.fechaHora || b.fecha || 0).getTime();
      return tb - ta;
    };

    const studentSessions = progressLogs
      .filter((p) => matchesStudent(p.alumnoId, p.alumnoNombre))
      .sort(sortNewest);

    const notaManualMsg = gradoActual
      ? ` Nota actual (${gradoActual}) introducida manualmente o desde sesión previa.`
      : '';

    if (
      isDiarioLector ||
      origenAuto?.modulo === 'Bitácora de Misiones' ||
      origenAuto?.modulo === 'Diario Lector'
    ) {
      const uVerde = configEv?.configuracionDiario?.umbralVerde ?? (cursoActual.includes('1º') ? 3 : 4);
      const uAmarillo = configEv?.configuracionDiario?.umbralAmarillo ?? 2;
      const uNaranja = configEv?.configuracionDiario?.umbralNaranja ?? 1;
      const studentBooks = booksLogs.filter((b) => matchesStudent(b.alumnoId, b.alumnoNombre));
      const diarioSessions = studentSessions.filter((s) => s.tipoSesion === 'diario_lector');
      const validados = studentBooks.filter((b) => b.validado).length;
      const criterio = `Nº de misiones o registros validados en la Bitácora durante el trimestre (Verde ≥ ${uVerde}, En proceso ≥ ${uAmarillo}, Iniciado ≥ ${uNaranja}).`;

      if (studentBooks.length > 0) {
        const ultimo = studentBooks[studentBooks.length - 1];
        return {
          titulo: 'Automático · Bitácora de Misiones',
          criterio,
          detalle: `${studentBooks.length} registro(s) en Bitácora (${validados} validado(s)). Último: «${ultimo.tituloCanonico || ultimo.tituloOriginal}».`,
        };
      }
      if (diarioSessions.length > 0) {
        return {
          titulo: 'Automático · Bitácora de Misiones',
          criterio,
          detalle: `${diarioSessions.length} entrada(s) validada(s) en Bitácora. Última: «${diarioSessions[0].tituloActividad}».`,
        };
      }
      if (studentSessions.length > 0) {
        return {
          titulo: 'Automático · Bitácora de Misiones',
          criterio,
          detalle: `${studentSessions.length} misión(es) matemática(s) completada(s). Última: «${studentSessions[0].tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Bitácora de Misiones',
        criterio,
        detalle: `Sin registros validados en Bitácora todavía.${notaManualMsg}`,
      };
    }

    const modulo = origenAuto?.modulo || '';

    if (modulo === 'Oído Matemático' || modulo === 'Oído Maestro') {
      const criterio =
        'Comprensión matemática auditiva y registro simbólico: evolución entre el inicio y las últimas sesiones del trimestre (individual y copiloto).';
      const oidoEvo = getCE2QuarterlyEvolution(
        alumno.id,
        (trimestreActual as 1 | 2 | 3) || 1,
        alumno.nombre
      );
      const allCe2 = loadCE2Evidences().filter((r) => {
        const matchName =
          Boolean(r.studentName) && norm(r.studentName) === targetName;
        return r.studentId === alumno.id.toLowerCase() || matchName;
      });
      const oidoSessions = studentSessions.filter(
        (s) => s.tipoSesion === 'oido_matematico' || s.tipoSesion === 'oido_maestro'
      );

      if (oidoEvo) {
        const indCount = allCe2.filter((r) => r.modality === 'INDIVIDUAL').length;
        const copCount = allCe2.filter((r) => r.modality === 'COPILOTO').length;
        const modTxt =
          allCe2.length > 0 ? ` · Modalidad: ${indCount} indiv. / ${copCount} copiloto` : '';
        return {
          titulo: 'Automático · Oído Matemático',
          criterio,
          detalle: `${oidoEvo.summaryLabel}${modTxt}. Puntuación evolución: ${oidoEvo.evolutionScorePct}%.`,
        };
      }
      if (oidoSessions.length > 0) {
        const last = oidoSessions[0];
        const avg = Math.round(
          oidoSessions.reduce((acc, s) => acc + (s.puntuacionComprension ?? 0), 0) /
            oidoSessions.length
        );
        return {
          titulo: 'Automático · Oído Matemático',
          criterio,
          detalle: `${oidoSessions.length} sesión(es) · Media comprensión: ${avg}% · Última: «${last.tituloActividad}» (${last.puntuacionComprension ?? '—'}%).`,
        };
      }
      return {
        titulo: 'Automático · Oído Matemático',
        criterio,
        detalle: `Sin sesiones registradas en el ${trimestreActual}º trimestre.${notaManualMsg}`,
      };
    }

    if (modulo === 'Laboratorio IDEAL' || modulo === 'Estrategias Lectoras') {
      const criterio =
        'Comprensión de situaciones problemáticas (IDEAL), descarte de datos intrusos, modelado CPA y resolución paso a paso.';
      const sessions = studentSessions.filter(
        (s) =>
          s.tipoSesion === 'laboratorio_ideal' ||
          s.tipoSesion === 'estrategias_lectoras' ||
          s.tipoSesion === 'minijuego_silencioso' ||
          (s.tipoSesion as string) === 'minijuego_semantica'
      );
      if (sessions.length > 0) {
        const mainSessions = sessions.filter(
          (s) => s.tipoSesion === 'laboratorio_ideal' || s.tipoSesion === 'estrategias_lectoras'
        );
        const last = mainSessions[0] || sessions[0];
        const parts: string[] = [`${sessions.length} sesión(es)`];
        if (typeof last.puntuacionComprension === 'number') {
          const acTxt =
            typeof last.preguntasAcertadas === 'number' && typeof last.preguntasTotales === 'number'
              ? ` (${last.preguntasAcertadas}/${last.preguntasTotales})`
              : '';
          parts.push(`Acierto: ${last.puntuacionComprension}%${acTxt}`);
        }
        if (last.desgloseComprension) {
          const d = last.desgloseComprension;
          parts.push(
            `Lit ${d.literalesAcertadas}/${d.literalesTotales} · Inf ${d.inferencialesAcertadas}/${d.inferencialesTotales} · Glob ${d.globalesAcertadas}/${d.globalesTotales}`
          );
        }
        return {
          titulo: 'Automático · Laboratorio IDEAL',
          criterio,
          detalle: `${parts.join(' · ')}. Última: «${last.tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Laboratorio IDEAL',
        criterio,
        detalle: `Sin sesiones registradas todavía.${notaManualMsg}`,
      };
    }

    if (modulo === 'Misión 0 · Gimnasio' || modulo === 'Gimnasio') {
      const criterio =
        'Dominio progresivo CPA (concreto → pictórico → abstracto), cálculo base y canjes por escalones.';
      const sessions = studentSessions.filter((s) => s.tipoSesion === 'gimnasio');
      if (sessions.length > 0) {
        const last = sessions[0];
        const parts: string[] = [`${sessions.length} sesión(es)`];
        if (typeof last.precisionLectura === 'number') {
          parts.push(`Precisión: ${last.precisionLectura}%`);
        }
        return {
          titulo: 'Automático · Misión 0 Gimnasio',
          criterio,
          detalle: `${parts.join(' · ')}. Última: «${last.tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Misión 0 Gimnasio',
        criterio,
        detalle: `Sin sesiones registradas todavía.${notaManualMsg}`,
      };
    }

    if (modulo === 'Salón de Juegos' || modulo === 'ELEVA') {
      const criterio =
        'Sentido numérico, cálculo mental flexible, estrategias CPA y precisión operativa en misiones.';
      const sessions = studentSessions.filter(
        (s) =>
          s.tipoSesion === 'salon_juegos' ||
          s.tipoSesion === 'gimnasio' ||
          s.tipoSesion === 'eleva' ||
          s.tipoSesion === 'evaluacion_oral' ||
          s.tipoSesion === 'lectura_adaptativa'
      );
      if (sessions.length > 0) {
        const last = sessions[0];
        const parts: string[] = [`${sessions.length} sesión(es)`];
        if (typeof last.precisionLectura === 'number') {
          parts.push(`Precisión: ${last.precisionLectura}%`);
        }
        if (typeof last.puntuacionComprension === 'number') {
          parts.push(`Acierto: ${last.puntuacionComprension}%`);
        }
        return {
          titulo: 'Automático · Salón Juegos / Misión 0',
          criterio,
          detalle: `${parts.join(' · ')}. Última: «${last.tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Salón Juegos / Misión 0',
        criterio,
        detalle: `Sin sesiones registradas todavía.${notaManualMsg}`,
      };
    }

    if (modulo === 'Maestro del Número' || modulo === 'Subo de Nivel') {
      const criterio =
        'Sentido espacial, geometría, valor posicional y medida aplicada según porcentaje de aciertos del bloque.';
      const sessions = studentSessions.filter(
        (s) => s.tipoSesion === 'maestro_numero' || s.tipoSesion === 'subo_nivel'
      );
      if (sessions.length > 0) {
        const last = sessions[0];
        const aciertos = last.preguntasAcertadas;
        const totales = last.preguntasTotales;
        const pct =
          typeof last.puntuacionComprension === 'number'
            ? last.puntuacionComprension
            : typeof aciertos === 'number' && typeof totales === 'number' && totales > 0
            ? Math.round((aciertos / totales) * 100)
            : null;
        const scoreTxt =
          typeof aciertos === 'number' && typeof totales === 'number'
            ? `${aciertos}/${totales} aciertos${pct !== null ? ` (${pct}%)` : ''}`
            : pct !== null
            ? `${pct}% de acierto`
            : 'Completado';
        return {
          titulo: 'Automático · Maestro del Número',
          criterio,
          detalle: `${sessions.length} bloque(s) · ${scoreTxt} · Último: «${last.tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Maestro del Número',
        criterio,
        detalle: `Sin sesiones registradas todavía.${notaManualMsg}`,
      };
    }

    if (modulo === 'Flash Numérico' || modulo === 'Taquitoscopio') {
      const criterio =
        'Subitización rápida, precisión de reconocimiento numérico (%) y tiempo de reacción visual.';
      const sessions = studentSessions.filter(
        (s) => s.tipoSesion === 'flash_numerico' || s.tipoSesion === 'taquitoscopio'
      );
      if (sessions.length > 0) {
        const last = sessions[0];
        const parts: string[] = [`${sessions.length} sesión(es)`];
        if (typeof last.puntuacionComprension === 'number') {
          parts.push(`Acierto: ${last.puntuacionComprension}%`);
        }
        if (typeof last.puntuacionAgilidadOcular === 'number') {
          parts.push(`Agilidad: ${last.puntuacionAgilidadOcular} pts`);
        }
        const reactMs = last.tiempoReaccionMedianaMs ?? last.tiempoReaccionMedioMs;
        if (typeof reactMs === 'number' && reactMs > 0) {
          parts.push(`Reacción: ${(reactMs / 1000).toFixed(1)}s`);
        }
        return {
          titulo: 'Automático · Flash Numérico',
          criterio,
          detalle: `${parts.join(' · ')}. Última: «${last.tituloActividad}».`,
        };
      }
      return {
        titulo: 'Automático · Flash Numérico',
        criterio,
        detalle: `Sin sesiones registradas todavía.${notaManualMsg}`,
      };
    }

    if (modulo === 'Detective de Imposibles' || modulo === 'Detective') {
      const criterio =
        'Sentido crítico, estimación de magnitudes y detección de imposibles matemáticos (puntuación sobre 10).';
      const sessions = studentSessions.filter(
        (s) => s.tipoSesion === 'detective_imposibles' || s.tipoSesion === 'detective'
      );
      if (sessions.length > 0) {
        const last = sessions[0];
        const ptsTxt =
          typeof last.preguntasAcertadas === 'number'
            ? `${last.preguntasAcertadas}/${last.preguntasTotales || 10} pts`
            : `${last.puntuacionComprension ?? '—'}%`;
        return {
          titulo: 'Automático · Detective de Imposibles',
          criterio,
          detalle: `${sessions.length} expediente(s) · Último: «${last.tituloActividad}» (${ptsTxt}).`,
        };
      }
      return {
        titulo: 'Automático · Detective de Imposibles',
        criterio,
        detalle: `Sin expedientes registrados todavía.${notaManualMsg}`,
      };
    }

    return {
      titulo: `Automático · ${modulo}`,
      criterio: `Evaluación automática vinculada al módulo ${modulo}.`,
      detalle: notaManualMsg || 'Sin sesiones registradas todavía.',
    };
  };

  const getShortCompName = (comp: CompetenciaEspecifica): string =>
    SHORT_COMP_LABELS[comp.id] || comp.nombre;

  const mobileActiveComp =
    currentArea.competencias.find((c) => c.id === mobileCompId) || currentArea.competencias[0];

  const renderGradeBadge = (notaFinal: number | null, gradoFinal: GradoSemaforo) => {
    if (notaFinal === null) {
      return (
        <span className="text-xs font-bold text-slate-400 px-2 py-1 rounded-lg bg-slate-100">
          —
        </span>
      );
    }
    const opt = SEMAFORO_OPCIONES.find((o) => o.grado === gradoFinal);
    return (
      <span
        className={`px-2.5 py-1 rounded-xl font-black text-xs inline-flex items-center gap-1.5 border tabular-nums ${
          opt?.chipCls || 'bg-slate-100 text-slate-800 border-slate-300'
        }`}
      >
        <SemaforoDot grado={gradoFinal} size="xs" />
        <span>{notaFinal.toFixed(1)}</span>
      </span>
    );
  };

  return (
    <div className="space-y-3 sm:space-y-4 text-slate-900">
      {/* ======================================================== */}
      {/* 1. CABECERA COMPACTA BASADA EN BOTONES                   */}
      {/* ======================================================== */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Título + curso + trimestre + métricas esenciales */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-['Fredoka'] tracking-tight">
              {pick({
                es: 'Cuaderno del Profesorado',
                eu: 'Irakaslearen Koadernoa',
                ca: 'Quadern del Professorat',
                gl: 'Caderno do Profesorado',
              })}
            </h2>

            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-extrabold border border-slate-200">
              {formatCursoLabel(cursoActual, locale)}
            </span>

            {onTrimestreChange ? (
              <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-xl p-0.5">
                {[1, 2, 3].map((tri) => (
                  <button
                    key={tri}
                    type="button"
                    onClick={() => onTrimestreChange(tri)}
                    className={`min-h-[30px] px-2.5 py-0.5 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                      trimestreActual === tri
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    {formatTrimestreLabel(tri, locale, true)}
                  </button>
                ))}
              </div>
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-extrabold">
                {formatTrimestreLabel(trimestreActual, locale)}
              </span>
            )}

            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-extrabold tabular-nums">
              {pick({ es: 'Media:', eu: 'Batez bestekoa:', ca: 'Mitjana:', gl: 'Media:' })} {mediaGlobalAula} / 10
            </span>

            <button
              type="button"
              onClick={() => setShowLeyendaModal(true)}
              title={pick({ es: 'Guía rápida', eu: 'Gida azkarra', ca: 'Guia ràpida', gl: 'Guía rápida' })}
              className="min-h-[40px] w-10 px-2 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-slate-700 shrink-0" />
            </button>
          </div>

          {/* Botonera principal */}
          <div className="flex flex-wrap items-center gap-2">
            {bridge && (
              <div className="flex items-center gap-1.5">
                {bridge.syncStatus === 'synced' && (() => {
                  const syncedLabel = pick({
                    es: 'Sincronizado ✓',
                    eu: 'Sinkronizatua ✓',
                    ca: 'Sincronitzat ✓',
                    gl: 'Sincronizado ✓',
                  });
                  return (
                    <span
                      title={syncedLabel}
                      aria-label={syncedLabel}
                      className="min-h-[40px] w-10 px-2 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </span>
                  );
                })()}
                {bridge.syncStatus === 'error' && (() => {
                  const errorLabel = pick({
                    es: 'Error al sincronizar',
                    eu: 'Errorea sinkronizatzean',
                    ca: 'Error en sincronitzar',
                    gl: 'Erro ao sincronizar',
                  });
                  return (
                    <span
                      title={errorLabel}
                      aria-label={errorLabel}
                      className="min-h-[40px] w-10 px-2 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center justify-center"
                    >
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    </span>
                  );
                })()}
                {(() => {
                  const syncNowLabel = pick({
                    es: 'Sincronizar ahora',
                    eu: 'Sinkronizatu orain',
                    ca: 'Sincronitza ara',
                    gl: 'Sincronizar agora',
                  });
                  return (
                    <button
                      type="button"
                      disabled={manualSyncBusy || bridge.syncStatus === 'syncing'}
                      title={syncNowLabel}
                      aria-label={syncNowLabel}
                      onClick={async () => {
                        setManualSyncBusy(true);
                        try {
                          await bridge.syncClassGradebookToHub({
                            students: alumnosRegistrados,
                            grade: cursoActual,
                            aulaId: currentAulaId,
                            trimestre: trimestreActual,
                          });
                        } finally {
                          setManualSyncBusy(false);
                        }
                      }}
                      className="min-h-[40px] w-10 px-2 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700 inline-flex items-center justify-center cursor-pointer transition-colors disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-4 h-4 shrink-0 ${
                          manualSyncBusy || bridge.syncStatus === 'syncing' ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                  );
                })()}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowConfigPonderaciones((v) => !v)}
              aria-expanded={showConfigPonderaciones}
              title={pick({
                es: `Configurar pesos (${sumaPonderaciones}%)`,
                eu: `Konfiguratu pisuak (${sumaPonderaciones}%)`,
                ca: `Configura pesos (${sumaPonderaciones}%)`,
                gl: `Configurar pesos (${sumaPonderaciones}%)`,
              })}
              className={`min-h-[40px] w-10 px-2 py-2 rounded-xl text-xs font-bold flex items-center justify-center border cursor-pointer transition-colors ${
                showConfigPonderaciones
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : sumaPonderaciones !== 100
                  ? 'bg-amber-50 text-amber-950 border-amber-400'
                  : 'bg-white hover:bg-slate-100 text-slate-900 border-slate-300'
              }`}
            >
              <Percent
                className={`w-4 h-4 shrink-0 ${
                  showConfigPonderaciones ? 'text-white' : 'text-emerald-600'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowCooperativeModal(true)}
              title={pick({
                es: 'Equipos de trabajo',
                eu: 'Lan-taldeak',
                ca: 'Equips de treball',
                gl: 'Equipos de traballo',
              })}
              className="min-h-[40px] w-10 px-2 py-2 rounded-xl text-xs font-bold bg-purple-50 hover:bg-purple-100 text-purple-950 border border-purple-200 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Users className="w-4 h-4 text-purple-700 shrink-0" />
            </button>

            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setShowExportMenu((v) => !v)}
                title={pick({
                  es: 'Exportar calificaciones y actas',
                  eu: 'Esportatu kalifikazioak eta aktak',
                  ca: 'Exporta qualificacions i actes',
                  gl: 'Exportar cualificacións e actas',
                })}
                className="min-h-[40px] w-10 px-2 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-amber-300 shrink-0" />
                <ChevronDown className="w-3 h-3 text-slate-300" />
              </button>

              {showExportMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-xl py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      setShowClassReport(true);
                    }}
                    className="w-full min-h-[40px] px-4 py-2 text-left text-xs font-bold text-slate-900 hover:bg-slate-100 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-slate-700" />
                    <span>{pick({ es: 'Acta Oficial (PDF)', eu: 'Akta Ofiziala (PDF)', ca: 'Acta Oficial (PDF)', gl: 'Acta Oficial (PDF)' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      handleExportarCSV();
                    }}
                    className="w-full min-h-[40px] px-4 py-2 text-left text-xs font-bold text-slate-900 hover:bg-slate-100 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Excel / CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExportMenu(false);
                      handleExportarMoodleCSV();
                    }}
                    className="w-full min-h-[40px] px-4 py-2 text-left text-xs font-bold text-slate-900 hover:bg-slate-100 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-indigo-600" />
                    <span>Moodle (CSV)</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BARRA EXPLÍCITA DE SELECCIÓN DE CLASE ACTIVA */}
        {_currentUser?.rol === 'profesor' && aulasDisponibles.length === 0 ? (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 text-xs font-bold text-amber-950">
            {pick({
              es: 'No tienes ninguna clase asignada todavía. Solicita a coordinación que te asigne un aula para ver y evaluar a tus alumnos.',
              eu: 'Oraindik ez duzu esleitutako gelarik. Eskatu koordinazioari gela bat esleitzeko zure ikasleak ikusi eta ebaluatzeko.',
              ca: 'Encara no tens cap classe assignada. Sol·licita a coordinació que t’assigni una aula per veure i avaluar els teus alumnes.',
              gl: 'Aínda non tes ningunha clase asignada. Solicita a coordinación que che asigne unha aula para ver e avaliar o teu alumnado.',
            })}
          </div>
        ) : aulasDisponibles.length > 0 && (
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="p-1.5 rounded-xl bg-emerald-600 text-white shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 block leading-tight">
                  {aulasDisponibles.length > 1
                    ? pick({
                        es: `Clase en evaluación (${aulasDisponibles.length} clases disponibles)`,
                        eu: `Ebaluazioko gela (${aulasDisponibles.length} gela erabilgarri)`,
                        ca: `Classe en avaluació (${aulasDisponibles.length} classes disponibles)`,
                        gl: `Clase en avaliación (${aulasDisponibles.length} clases dispoñibles)`,
                      })
                    : pick({
                        es: 'Clase activa',
                        eu: 'Gela aktiboa',
                        ca: 'Classe activa',
                        gl: 'Clase activa',
                      })}
                </span>
                <span className="text-xs font-extrabold text-slate-900 truncate block">
                  {activeAula?.nombre || formatCursoLabel(cursoActual, locale)}
                  {activeAula?.tutorNombre ? ` · ${activeAula.tutorNombre}` : ''}
                </span>
              </div>
            </div>

            {aulasDisponibles.length > 1 && onSeleccionarAula && (
              <div className="flex flex-wrap items-center gap-1.5">
                {aulasDisponibles.length <= 4 ? (
                  aulasDisponibles.map((aula) => {
                    const isSelected = activeAula?.id === aula.id;
                    return (
                      <button
                        key={aula.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSeleccionarAula(aula.id)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                            : 'bg-white text-slate-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        <span>{aula.nombre}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {formatCursoLabel(aula.curso, locale)}
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <label
                      htmlFor="cuaderno-selector-clase"
                      className="text-xs font-extrabold text-emerald-950 whitespace-nowrap"
                    >
                      {pick({ es: 'Cambiar clase:', eu: 'Aldatu gela:', ca: 'Canvia classe:', gl: 'Cambiar clase:' })}
                    </label>
                    <select
                      id="cuaderno-selector-clase"
                      value={activeAula?.id || ''}
                      onChange={(e) => onSeleccionarAula(e.target.value)}
                      className="min-h-[38px] flex-1 sm:w-64 px-3 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-extrabold text-slate-900 cursor-pointer outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {aulasDisponibles.map((aula) => (
                        <option key={aula.id} value={aula.id}>
                          {aula.nombre} · {formatCursoLabel(aula.curso, locale)}
                          {aula.tutorNombre ? ` (${aula.tutorNombre})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PANEL PLEGABLE DE PONDERACIONES */}
      {showConfigPonderaciones && (
        <div className="bg-white text-slate-900 border-2 border-emerald-300 rounded-2xl p-3.5 sm:p-5 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-extrabold text-sm text-slate-900">
                {pick({ es: 'Ponderación (%)', eu: 'Ponderazioa (%)', ca: 'Ponderació (%)', gl: 'Ponderación (%)' })}
              </h4>
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-black border tabular-nums ${
                  sumaPonderaciones === 100
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    : 'bg-amber-100 text-amber-950 border-amber-400'
                }`}
              >
                Total: {sumaPonderaciones}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRepartirEquitativamente}
                className="min-h-[36px] px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                {pick({ es: 'Equilibrar 100%', eu: 'Orekatu % 100', ca: 'Equilibra 100%', gl: 'Equilibrar 100%' })}
              </button>
              <button
                type="button"
                onClick={() => setShowConfigPonderaciones(false)}
                className="min-h-[36px] px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold cursor-pointer"
              >
                {pick({ es: 'Listo', eu: 'Prest', ca: 'Fet', gl: 'Listo' })}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {currentArea.competencias.map((comp) => {
              const valor = ponderaciones[comp.id] ?? comp.ponderacionSugerida;
              return (
                <div
                  key={comp.id}
                  className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-black text-xs text-slate-900 block">
                      {comp.codigo}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600 block truncate">
                      {getShortCompName(comp)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePonderacionChange(comp.id, valor - 5)}
                      aria-label={`Restar 5% a ${comp.codigo}`}
                      className="min-h-[36px] min-w-[32px] px-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={valor}
                      onChange={(e) =>
                        handlePonderacionChange(comp.id, parseInt(e.target.value, 10))
                      }
                      aria-label={`Porcentaje de ${comp.codigo}`}
                      className="w-14 min-h-[36px] px-1.5 py-1 text-sm font-black text-center rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-700 font-black">%</span>
                    <button
                      type="button"
                      onClick={() => handlePonderacionChange(comp.id, valor + 5)}
                      aria-label={`Sumar 5% a ${comp.codigo}`}
                      className="min-h-[36px] min-w-[32px] px-1.5 rounded-lg bg-white hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. ESTADO VACÍO SI NO HAY ALUMNOS                        */}
      {/* ======================================================== */}
      {alumnosRegistrados.length === 0 ? (
        <div className="bg-white text-slate-900 rounded-3xl p-8 border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
            <Users className="w-6 h-6" />
          </div>
          <div className="max-w-sm mx-auto space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900 font-['Fredoka']">
              {pick({
                es: 'Sin alumnos en esta clase',
                eu: 'Ikaslerik gabe gela honetan',
                ca: 'Sense alumnes en aquesta classe',
                gl: 'Sen alumnos nesta clase',
              })}
            </h3>
            <p className="text-xs text-slate-600">
              {pick({
                es: 'Asigna alumnos a esta aula desde Gestión de Usuarios y Aulas para empezar a calificar.',
                eu: 'Esleitu ikasleak gela honetara Erabiltzaileen Kudeaketatik kalifikatzen hasteko.',
                ca: 'Assigna alumnes a aquesta aula des de Gestió d’Usuaris i Aules per començar a qualificar.',
                gl: 'Asigna alumnos a esta aula desde Xestión de Usuarios e Aulas para comezar a cualificar.',
              })}
            </p>
          </div>
        </div>
      ) : (
        /* CUADERNO DE EVALUACIÓN */
        <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Barra unificada: buscador + filtros semafóricos interactivos */}
          <div className="px-3 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            {/* Buscador */}
            <div className="relative w-full lg:w-64 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={busquedaAlumno}
                onChange={(e) => setBusquedaAlumno(e.target.value)}
                placeholder={pick({
                  es: 'Buscar alumno...',
                  eu: 'Bilatu ikaslea...',
                  ca: 'Cerca alumne...',
                  gl: 'Buscar alumno...',
                })}
                className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {busquedaAlumno && (
                <button
                  type="button"
                  onClick={() => setBusquedaAlumno('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Botones de filtro semafórico */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
              <button
                type="button"
                onClick={() => setFiltroNivel('todos')}
                aria-pressed={filtroNivel === 'todos'}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border cursor-pointer transition-colors tabular-nums ${
                  filtroNivel === 'todos'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {t('common.all')} ({alumnosRegistrados.length})
              </button>

              <button
                type="button"
                onClick={() => setFiltroNivel(filtroNivel === 'refuerzo' ? 'todos' : 'refuerzo')}
                aria-pressed={filtroNivel === 'refuerzo'}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border cursor-pointer transition-colors tabular-nums ${
                  filtroNivel === 'refuerzo'
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50'
                }`}
              >
                {pick({ es: 'Refuerzo', eu: 'Errefortzua', ca: 'Reforç', gl: 'Reforzo' })} ({countRojos + countNaranjas})
              </button>

              {SEMAFORO_OPCIONES.map((op) => {
                const count =
                  op.grado === 'Verde'
                    ? countVerdes
                    : op.grado === 'Amarillo'
                    ? countAmarillos
                    : op.grado === 'Naranja'
                    ? countNaranjas
                    : countRojos;
                const active = filtroNivel === op.grado;
                return (
                  <button
                    key={op.grado}
                    type="button"
                    onClick={() => setFiltroNivel(active ? 'todos' : op.grado)}
                    aria-pressed={active}
                    title={`${formatSemaforoLabel(op.grado, locale)} (${op.rango})`}
                    className={`min-h-[36px] px-2.5 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap border cursor-pointer transition-colors tabular-nums flex items-center gap-1.5 ${
                      active ? op.btnCls : `bg-white text-slate-800 border-slate-200 hover:bg-slate-100`
                    }`}
                  >
                    <SemaforoDot grado={op.grado} size="xs" />
                    <span>{op.rango}</span>
                    <span className="opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* VISTA MÓVIL (<768px) */}
          <div className="md:hidden">
            {/* Switch Modo Móvil */}
            <div className="p-3 bg-white border-b border-slate-200 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMode('competencia');
                  setMobileSelectedSlot(null);
                }}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                  mobileMode === 'competencia'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                    : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {pick({ es: 'Por Competencia', eu: 'Konpetentziaka', ca: 'Per Competència', gl: 'Por Competencia' })}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMode('alumno');
                  setMobileSelectedSlot(null);
                }}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-colors ${
                  mobileMode === 'alumno'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                    : 'bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                {pick({ es: 'Por Alumno', eu: 'Ikasleka', ca: 'Per Alumne', gl: 'Por Alumno' })}
              </button>
            </div>

            {alumnosFiltrados.length === 0 ? (
              <div className="p-6 text-center text-xs font-bold text-slate-500">
                {pick({
                  es: 'No hay alumnos con este filtro.',
                  eu: 'Ez dago ikaslerik iragazki honekin.',
                  ca: 'No hi ha alumnes amb aquest filtre.',
                  gl: 'Non hai alumnos con este filtro.',
                })}
              </div>
            ) : mobileMode === 'competencia' && mobileActiveComp ? (
              /* MODO MÓVIL 1: POR COMPETENCIA (EVALUAR TODA LA CLASE RÁPIDO) */
              <div>
                {/* Pestañas horizontales CE1..CE7 */}
                <div className="px-3 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
                  {currentArea.competencias.map((comp) => {
                    const active = comp.id === mobileActiveComp.id;
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          setMobileCompId(comp.id);
                          setMobileSelectedSlot(null);
                        }}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap border cursor-pointer transition-colors ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {comp.codigo} · {getShortCompName(comp)}
                      </button>
                    );
                  })}
                </div>

                {/* Barra de competencia seleccionada */}
                <div className="px-3 py-2.5 bg-emerald-50/70 border-b border-emerald-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => setShowConfigPonderaciones(true)}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white text-slate-900 border border-slate-300 text-xs font-black tabular-nums cursor-pointer shrink-0"
                    >
                      {ponderaciones[mobileActiveComp.id] ?? mobileActiveComp.ponderacionSugerida}%
                    </button>
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      {mobileActiveComp.nombre}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {mobileActiveComp.id === 'lengua_ce4' && (
                      <button
                        type="button"
                        onClick={() => handleAbrirAnalizadorManuscrito(undefined, 1)}
                        className="min-h-[36px] min-w-[36px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center cursor-pointer"
                        title="Analizar cuaderno o resolución manuscrita con foto"
                        aria-label="Analizar cuaderno o resolución manuscrita con foto"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAddEvidenciaToComp(mobileActiveComp.id)}
                      title={`Añadir evidencia E${getNumEvidencias(mobileActiveComp.id) + 1}`}
                      className="min-h-[36px] px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>E{getNumEvidencias(mobileActiveComp.id) + 1}</span>
                    </button>
                    {getNumEvidencias(mobileActiveComp.id) > 3 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLastEvidenciaFromComp(mobileActiveComp.id)}
                        title={`Quitar E${getNumEvidencias(mobileActiveComp.id)}`}
                        aria-label={`Quitar E${getNumEvidencias(mobileActiveComp.id)}`}
                        className="min-h-[36px] px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setConfigInitialCompId(mobileActiveComp.id);
                        setShowEvidenceConfigModal(true);
                      }}
                      aria-label={`Configurar ${mobileActiveComp.codigo}`}
                      title={`Configurar evidencias, checklist y rúbrica de ${mobileActiveComp.codigo}`}
                      className="min-h-[36px] min-w-[36px] rounded-lg bg-white text-slate-700 border border-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Lista scrolleable de alumnos para esa competencia */}
                <div className="divide-y divide-slate-200 max-h-[65vh] overflow-y-auto">
                  {alumnosFiltrados.map((alumno) => {
                    const numEvMob = getNumEvidencias(mobileActiveComp.id);
                    const califs = alumno.calificaciones[mobileActiveComp.id] || [];
                    const { media } = calcularMediaCompetencia(alumno, mobileActiveComp.id);
                    const isEditingThisRow =
                      mobileSelectedSlot?.alumnoId === alumno.id &&
                      mobileSelectedSlot?.compId === mobileActiveComp.id;

                    const selectedMobConfig = mobileSelectedSlot
                      ? configuracionesEvidencias[`${mobileActiveComp.id}_${mobileSelectedSlot.evIndex}`]
                      : undefined;
                    const selectedMobIsChecklist = selectedMobConfig?.tipoInstrumento === 'checklist';
                    const selectedMobIsRubrica = selectedMobConfig?.tipoInstrumento === 'rubrica';
                    const selectedMobEval = mobileSelectedSlot
                      ? evaluacionesChecklist[
                          `${alumno.id}_${mobileActiveComp.id}_${mobileSelectedSlot.evIndex}`
                        ]
                      : undefined;
                    const selectedMobTotalItems = selectedMobConfig?.itemsChecklist?.length || 0;
                    const selectedMobTotalRubrica =
                      selectedMobConfig?.criteriosRubrica?.length ||
                      RUBRICAS_PREDETERMINADAS[mobileActiveComp.id]?.criterios.length ||
                      0;
                    const selectedMobMarcados = selectedMobEval
                      ? Object.values(selectedMobEval.itemsEvaluados).filter(Boolean).length
                      : 0;
                    const selectedMobAutoResumen =
                      isEditingThisRow && mobileSelectedSlot
                        ? getResumenEvaluacionAutomatica(
                            alumno,
                            mobileActiveComp.id,
                            mobileSelectedSlot.evIndex,
                            califs[mobileSelectedSlot.evIndex] ?? null
                          )
                        : null;

                    return (
                      <div key={`mc-${alumno.id}`} className="p-3 bg-white space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setReportCardAlumno(alumno)}
                            className="font-extrabold text-sm text-slate-900 truncate text-left hover:underline cursor-pointer"
                          >
                            {alumno.nombre}
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {media !== null && (
                              <span className="text-xs font-black text-slate-900 bg-slate-100 px-2 py-0.5 rounded-md tabular-nums">
                                {media.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {Array.from({ length: numEvMob }, (_, evIndex) => {
                            const g = califs[evIndex] ?? null;
                            const origenAuto = ORIGEN_MODULO_EVIDENCIAS[mobileActiveComp.id]?.[evIndex];
                            const configEv = configuracionesEvidencias[`${mobileActiveComp.id}_${evIndex}`];
                            const isChecklistSlot = configEv?.tipoInstrumento === 'checklist';
                            const isRubricaSlot = configEv?.tipoInstrumento === 'rubrica';
                            const isDiarioSlot =
                              configEv?.tipoInstrumento === 'diario_lector' ||
                              (mobileActiveComp.id === 'lengua_ce7' && evIndex === 0);
                            const isAutoSlot =
                              !isChecklistSlot &&
                              !isRubricaSlot &&
                              !isDiarioSlot &&
                              Boolean(origenAuto && origenAuto.modulo !== 'Checklist PDF');
                            const evalSlot =
                              evaluacionesChecklist[`${alumno.id}_${mobileActiveComp.id}_${evIndex}`];
                            const totalItSlot = configEv?.itemsChecklist?.length || 0;
                            const totalRubSlot =
                              configEv?.criteriosRubrica?.length ||
                              RUBRICAS_PREDETERMINADAS[mobileActiveComp.id]?.criterios.length ||
                              0;
                            const marcSlot = evalSlot
                              ? Object.values(evalSlot.itemsEvaluados).filter(Boolean).length
                              : 0;

                            const tag = isRubricaSlot
                              ? marcSlot > 0
                                ? `Rúbr. ${marcSlot}/${totalRubSlot}`
                                : 'Rúbrica'
                              : isChecklistSlot
                              ? marcSlot > 0
                                ? `Ítems ${marcSlot}/${totalItSlot}`
                                : 'Checklist'
                              : isDiarioSlot
                              ? 'Bitácora Math'
                              : origenAuto?.modulo || `Evid. ${evIndex + 1}`;
                            const selected = isEditingThisRow && mobileSelectedSlot?.evIndex === evIndex;

                            return (
                              <button
                                key={evIndex}
                                type="button"
                                onClick={() =>
                                  setMobileSelectedSlot(
                                    selected
                                      ? null
                                      : { alumnoId: alumno.id, compId: mobileActiveComp.id, evIndex }
                                  )
                                }
                                className={`relative min-h-[46px] px-2 py-1.5 rounded-xl border text-center flex flex-col items-center justify-center cursor-pointer ${
                                  selected ? 'ring-2 ring-indigo-500 border-indigo-500' : ''
                                } ${
                                  g === 'Verde'
                                    ? 'bg-green-700 text-white border-green-800'
                                    : g === 'Amarillo'
                                    ? 'bg-green-300 text-slate-950 border-green-400'
                                    : g === 'Naranja'
                                    ? 'bg-yellow-400 text-slate-950 border-yellow-500'
                                    : g === 'Rojo'
                                    ? 'bg-red-600 text-white border-red-700'
                                    : 'bg-slate-50 text-slate-800 border-slate-300'
                                }`}
                              >
                                <span className="text-xs font-black leading-none flex items-center gap-1.5">
                                  <SemaforoDot grado={g} size="xs" />
                                  <span>E{evIndex + 1}</span>
                                </span>
                                <span
                                  className={`text-[10px] font-bold truncate max-w-full mt-0.5 ${
                                    g === 'Verde' || g === 'Rojo' ? 'text-white/90' : 'text-slate-700'
                                  }`}
                                >
                                  {tag}
                                </span>
                                {isChecklistSlot && (
                                  <span
                                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center border border-white"
                                    title={`Checklist (${marcSlot}/${totalItSlot} ítems)`}
                                  >
                                    <CheckSquare className="w-2.5 h-2.5" />
                                  </span>
                                )}
                                {isRubricaSlot && (
                                  <span
                                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center border border-white"
                                    title={`Rúbrica (${marcSlot}/${totalRubSlot} criterios)`}
                                  >
                                    <Award className="w-2.5 h-2.5" />
                                  </span>
                                )}
                                {isDiarioSlot && !isChecklistSlot && !isRubricaSlot && (
                                  <span
                                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-600 text-white flex items-center justify-center border border-white"
                                    title="Bitácora de Misiones (Automático)"
                                  >
                                    <BookOpen className="w-2.5 h-2.5" />
                                  </span>
                                )}
                                {isAutoSlot && (
                                  <span
                                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-800 text-white flex items-center justify-center border border-white"
                                    title={`Automático: ${origenAuto?.modulo}`}
                                  >
                                    <Bot className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {isEditingThisRow && mobileSelectedSlot && (
                          <div className="bg-slate-900 rounded-xl p-2 space-y-2">
                            <div className="flex items-center gap-1.5">
                              {SEMAFORO_OPCIONES.map((opt) => (
                                <button
                                  key={opt.grado}
                                  type="button"
                                  onClick={() => {
                                    handleSetEvidencia(
                                      alumno.id,
                                      mobileActiveComp.id,
                                      mobileSelectedSlot.evIndex,
                                      opt.grado
                                    );
                                    setMobileSelectedSlot(null);
                                  }}
                                  className={`flex-1 min-h-[42px] rounded-lg font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${opt.btnCls}`}
                                >
                                  <SemaforoDot grado={opt.grado} size="xs" />
                                  <span className="text-[10px] tabular-nums">{opt.rango}</span>
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  handleSetEvidencia(
                                    alumno.id,
                                    mobileActiveComp.id,
                                    mobileSelectedSlot.evIndex,
                                    null
                                  );
                                  setMobileSelectedSlot(null);
                                }}
                                aria-label="Borrar nota"
                                className="min-h-[42px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs flex items-center justify-center cursor-pointer"
                              >
                                ✕
                              </button>
                            </div>

                            {selectedMobAutoResumen && (
                              <div className="bg-slate-800/90 border border-slate-700 rounded-lg p-2 space-y-1 text-left">
                                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300">
                                  <Bot className="w-3.5 h-3.5 shrink-0" />
                                  <span>{selectedMobAutoResumen.titulo}</span>
                                </div>
                                <p className="text-[11px] text-slate-300 leading-snug">
                                  <strong className="text-white">Criterios:</strong>{' '}
                                  {selectedMobAutoResumen.criterio}
                                </p>
                                <p className="text-[11px] text-emerald-100 leading-snug">
                                  {selectedMobAutoResumen.detalle}
                                </p>
                              </div>
                            )}

                            {selectedMobIsChecklist && (
                              <button
                                type="button"
                                onClick={() => {
                                  const idx = mobileSelectedSlot.evIndex;
                                  setMobileSelectedSlot(null);
                                  handleAbrirEvaluacionChecklist(
                                    alumno.id,
                                    alumno.nombre,
                                    mobileActiveComp,
                                    idx
                                  );
                                }}
                                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <CheckSquare className="w-4 h-4" />
                                <span>
                                  Checklist ({selectedMobMarcados}/{selectedMobTotalItems} ítems)
                                </span>
                              </button>
                            )}

                            {selectedMobIsRubrica && (
                              <button
                                type="button"
                                onClick={() => {
                                  const idx = mobileSelectedSlot.evIndex;
                                  setMobileSelectedSlot(null);
                                  handleAbrirEvaluacionRubrica(
                                    alumno.id,
                                    alumno.nombre,
                                    mobileActiveComp,
                                    idx
                                  );
                                }}
                                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Award className="w-4 h-4" />
                                <span>
                                  Rúbrica ({selectedMobMarcados}/{selectedMobTotalRubrica} criterios)
                                </span>
                              </button>
                            )}

                            {mobileActiveComp.id === 'lengua_ce4' && (
                              <button
                                type="button"
                                onClick={() => {
                                  const idx = mobileSelectedSlot.evIndex;
                                  setMobileSelectedSlot(null);
                                  handleAbrirAnalizadorManuscrito(alumno.id, idx);
                                }}
                                title="Analizar cuaderno o resolución manuscrita con foto"
                                aria-label="Analizar cuaderno o resolución manuscrita con foto"
                                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer"
                              >
                                <Camera className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* MODO MÓVIL 2: POR ALUMNO (ACORDEÓN COMPACTO Y SCROLLEABLE) */
              <div className="divide-y divide-slate-200 max-h-[70vh] overflow-y-auto">
                {alumnosFiltrados.map((alumno) => {
                  const { notaFinal, gradoFinal } = calcularNotaFinalAlumno(alumno);
                  const isExpanded = mobileExpandedStudentId === alumno.id;
                  const alertasAlumno = (alertas || []).filter(
                    (a) =>
                      !a.atendida &&
                      (a.alumnoNombre.toLowerCase().includes(alumno.nombre.toLowerCase()) ||
                        alumno.nombre.toLowerCase().includes(a.alumnoNombre.toLowerCase()))
                  );

                  return (
                    <div key={`mob-${alumno.id}`} className="bg-white">
                      <button
                        type="button"
                        onClick={() => {
                          setMobileExpandedStudentId(isExpanded ? null : alumno.id);
                          setMobileSelectedSlot(null);
                        }}
                        className="w-full min-h-[54px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 active:bg-slate-100 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                              isExpanded
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </span>
                          <span className="font-extrabold text-sm text-slate-900 truncate">
                            {alumno.nombre}
                          </span>
                          {alertasAlumno.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-100 text-rose-900 font-bold text-[10px] shrink-0">
                              <ShieldAlert className="w-3 h-3" /> {alertasAlumno.length}
                            </span>
                          )}
                        </div>

                        <div className="shrink-0">
                          {renderGradeBadge(notaFinal, gradoFinal)}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="px-3.5 pb-4 pt-2 bg-slate-50 space-y-3 border-t border-slate-200">
                          {/* Botones de acción rápida del alumno */}
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setReportCardAlumno(alumno)}
                              title={`Boletín individual de ${alumno.nombre}`}
                              aria-label={`Boletín individual de ${alumno.nombre}`}
                              className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-bold flex items-center justify-center cursor-pointer"
                            >
                              <FileText className="w-4 h-4 text-slate-700 shrink-0" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handlePedirConsejoPedagogico(alumno)}
                              className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                              <span>Observación</span>
                            </button>
                            {onAbrirDuaAlumno && (
                              <button
                                type="button"
                                onClick={() => onAbrirDuaAlumno(alumno.nombre)}
                                className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-purple-200 text-purple-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Sliders className="w-4 h-4 text-purple-700 shrink-0" />
                                <span>Ajustes DUA</span>
                              </button>
                            )}
                            {onVerAnaliticaAlumno && (
                              <button
                                type="button"
                                onClick={() => onVerAnaliticaAlumno(alumno.nombre, alumno.id)}
                                className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-indigo-200 text-indigo-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <BarChart2 className="w-4 h-4 shrink-0" />
                                <span>Analítica</span>
                              </button>
                            )}
                          </div>

                          {/* Competencias C.E. 1 - 7 */}
                          <div className="space-y-2.5">
                            {currentArea.competencias.map((comp) => {
                              const peso = ponderaciones[comp.id] ?? comp.ponderacionSugerida;
                              const numEvMob = getNumEvidencias(comp.id);
                              const califs = alumno.calificaciones[comp.id] || [];
                              const { media } = calcularMediaCompetencia(alumno, comp.id);
                              const isSlotInCompOpen =
                                mobileSelectedSlot?.alumnoId === alumno.id &&
                                mobileSelectedSlot?.compId === comp.id;
                              const mobOpenCfg = isSlotInCompOpen && mobileSelectedSlot
                                ? configuracionesEvidencias[`${comp.id}_${mobileSelectedSlot.evIndex}`]
                                : undefined;
                              const mobOpenIsChecklist = mobOpenCfg?.tipoInstrumento === 'checklist';
                              const mobOpenIsRubrica = mobOpenCfg?.tipoInstrumento === 'rubrica';
                              const mobOpenEval = isSlotInCompOpen && mobileSelectedSlot
                                ? evaluacionesChecklist[
                                    `${alumno.id}_${comp.id}_${mobileSelectedSlot.evIndex}`
                                  ]
                                : undefined;
                              const mobOpenTotalIt = mobOpenCfg?.itemsChecklist?.length || 0;
                              const mobOpenTotalRubrica =
                                mobOpenCfg?.criteriosRubrica?.length ||
                                RUBRICAS_PREDETERMINADAS[comp.id]?.criterios.length ||
                                0;
                              const mobOpenMarc = mobOpenEval
                                ? Object.values(mobOpenEval.itemsEvaluados).filter(Boolean).length
                                : 0;
                              const mobOpenAutoResumen =
                                isSlotInCompOpen && mobileSelectedSlot
                                  ? getResumenEvaluacionAutomatica(
                                      alumno,
                                      comp.id,
                                      mobileSelectedSlot.evIndex,
                                      califs[mobileSelectedSlot.evIndex] ?? null
                                    )
                                  : null;

                              return (
                                <div
                                  key={`mob-${alumno.id}-${comp.id}`}
                                  className="bg-white rounded-2xl border border-slate-200 p-3 space-y-2.5"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <span className="bg-emerald-100 text-emerald-950 font-black px-2 py-0.5 rounded-md text-xs shrink-0">
                                        {comp.codigo}
                                      </span>
                                      <span className="text-xs font-extrabold text-slate-900 truncate">
                                        {getShortCompName(comp)}
                                      </span>
                                      <span className="text-xs font-bold text-slate-500 tabular-nums shrink-0">
                                        {peso}%
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {media !== null && (
                                        <span className="text-xs font-black text-slate-900 tabular-nums bg-slate-100 px-2 py-0.5 rounded-md">
                                          {media.toFixed(1)}
                                        </span>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleAddEvidenciaToComp(comp.id)}
                                        title={`Añadir evidencia E${numEvMob + 1}`}
                                        className="min-h-[34px] px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-0.5 cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                        <span>E{numEvMob + 1}</span>
                                      </button>
                                      {numEvMob > 3 && (
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveLastEvidenciaFromComp(comp.id)}
                                          title={`Quitar E${numEvMob}`}
                                          aria-label={`Quitar E${numEvMob} de ${comp.codigo}`}
                                          className="min-h-[34px] px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-extrabold flex items-center justify-center cursor-pointer"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfigInitialCompId(comp.id);
                                          setShowEvidenceConfigModal(true);
                                        }}
                                        aria-label={`Configurar ${comp.codigo}`}
                                        title={`Configurar evidencias, checklist y rúbrica de ${comp.codigo}`}
                                        className="min-h-[34px] min-w-[34px] rounded-lg bg-white text-slate-700 border border-slate-300 flex items-center justify-center cursor-pointer"
                                      >
                                        <Sliders className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-3 gap-2">
                                    {Array.from({ length: numEvMob }, (_, evIndex) => {
                                      const g = califs[evIndex] ?? null;
                                      const origenAuto = ORIGEN_MODULO_EVIDENCIAS[comp.id]?.[evIndex];
                                      const configEv = configuracionesEvidencias[`${comp.id}_${evIndex}`];
                                      const isChecklistSlot = configEv?.tipoInstrumento === 'checklist';
                                      const isRubricaSlot = configEv?.tipoInstrumento === 'rubrica';
                                      const isDiarioSlot =
                                        configEv?.tipoInstrumento === 'diario_lector' ||
                                        (comp.id === 'lengua_ce7' && evIndex === 0);
                                      const isAutoSlot =
                                        !isChecklistSlot &&
                                        !isRubricaSlot &&
                                        !isDiarioSlot &&
                                        Boolean(origenAuto && origenAuto.modulo !== 'Checklist PDF');
                                      const evalSlot =
                                        evaluacionesChecklist[`${alumno.id}_${comp.id}_${evIndex}`];
                                      const totalItSlot = configEv?.itemsChecklist?.length || 0;
                                      const totalRubSlot =
                                        configEv?.criteriosRubrica?.length ||
                                        RUBRICAS_PREDETERMINADAS[comp.id]?.criterios.length ||
                                        0;
                                      const marcSlot = evalSlot
                                        ? Object.values(evalSlot.itemsEvaluados).filter(Boolean).length
                                        : 0;
                                      const isSlotOpen =
                                        isSlotInCompOpen && mobileSelectedSlot?.evIndex === evIndex;

                                      const shortTag = isRubricaSlot
                                        ? marcSlot > 0
                                          ? `Rúbr. ${marcSlot}/${totalRubSlot}`
                                          : 'Rúbrica'
                                        : isChecklistSlot
                                        ? marcSlot > 0
                                          ? `Ítems ${marcSlot}/${totalItSlot}`
                                          : 'Checklist'
                                        : isDiarioSlot
                                        ? 'Bitácora Math'
                                        : origenAuto?.modulo || `Evid. ${evIndex + 1}`;

                                      return (
                                        <button
                                          key={evIndex}
                                          type="button"
                                          onClick={() =>
                                            setMobileSelectedSlot(
                                              isSlotOpen
                                                ? null
                                                : { alumnoId: alumno.id, compId: comp.id, evIndex }
                                            )
                                          }
                                          className={`relative min-h-[48px] px-2 py-1.5 rounded-xl border text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                            isSlotOpen ? 'ring-2 ring-indigo-500 border-indigo-500' : ''
                                          } ${
                                            g === 'Verde'
                                              ? 'bg-green-700 text-white border-green-800'
                                              : g === 'Amarillo'
                                              ? 'bg-green-300 text-slate-950 border-green-400'
                                              : g === 'Naranja'
                                              ? 'bg-yellow-400 text-slate-950 border-yellow-500'
                                              : g === 'Rojo'
                                              ? 'bg-red-600 text-white border-red-700'
                                              : 'bg-slate-50 text-slate-800 border-slate-300'
                                          }`}
                                        >
                                          <span className="text-xs font-black leading-none flex items-center gap-1.5">
                                            <SemaforoDot grado={g} size="xs" />
                                            <span>E{evIndex + 1}</span>
                                          </span>
                                          <span
                                            className={`text-[10px] font-bold truncate max-w-full ${
                                              g === 'Verde' || g === 'Rojo' ? 'text-white/90' : 'text-slate-700'
                                            }`}
                                          >
                                            {shortTag}
                                          </span>
                                          {isChecklistSlot && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center border border-white"
                                              title={`Checklist (${marcSlot}/${totalItSlot} ítems)`}
                                            >
                                              <CheckSquare className="w-2.5 h-2.5" />
                                            </span>
                                          )}
                                          {isRubricaSlot && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center border border-white"
                                              title={`Rúbrica (${marcSlot}/${totalRubSlot} criterios)`}
                                            >
                                              <Award className="w-2.5 h-2.5" />
                                            </span>
                                          )}
                                          {isDiarioSlot && !isChecklistSlot && !isRubricaSlot && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-600 text-white flex items-center justify-center border border-white"
                                              title="Bitácora de Misiones (Automático)"
                                            >
                                              <BookOpen className="w-2.5 h-2.5" />
                                            </span>
                                          )}
                                          {isAutoSlot && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-800 text-white flex items-center justify-center border border-white"
                                              title={`Automático: ${origenAuto?.modulo}`}
                                            >
                                              <Bot className="w-2.5 h-2.5" />
                                            </span>
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {isSlotInCompOpen && mobileSelectedSlot && (
                                    <div className="bg-slate-900 rounded-xl p-2 space-y-2">
                                      <div className="flex items-center gap-1.5">
                                        {SEMAFORO_OPCIONES.map((opt) => (
                                          <button
                                            key={opt.grado}
                                            type="button"
                                            onClick={() => {
                                              handleSetEvidencia(
                                                alumno.id,
                                                comp.id,
                                                mobileSelectedSlot.evIndex,
                                                opt.grado
                                              );
                                              setMobileSelectedSlot(null);
                                            }}
                                            className={`flex-1 min-h-[42px] rounded-lg font-black text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${opt.btnCls}`}
                                          >
                                            <SemaforoDot grado={opt.grado} size="xs" />
                                            <span className="text-[10px] tabular-nums">{opt.rango}</span>
                                          </button>
                                        ))}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            handleSetEvidencia(
                                              alumno.id,
                                              comp.id,
                                              mobileSelectedSlot.evIndex,
                                              null
                                            );
                                            setMobileSelectedSlot(null);
                                          }}
                                          aria-label="Borrar nota"
                                          className="min-h-[42px] min-w-[40px] rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-black text-xs flex items-center justify-center cursor-pointer"
                                        >
                                          ✕
                                        </button>
                                      </div>

                                      {mobOpenAutoResumen && (
                                        <div className="bg-slate-800/90 border border-slate-700 rounded-lg p-2 space-y-1 text-left">
                                          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-300">
                                            <Bot className="w-3.5 h-3.5 shrink-0" />
                                            <span>{mobOpenAutoResumen.titulo}</span>
                                          </div>
                                          <p className="text-[11px] text-slate-300 leading-snug">
                                            <strong className="text-white">Criterios:</strong>{' '}
                                            {mobOpenAutoResumen.criterio}
                                          </p>
                                          <p className="text-[11px] text-emerald-100 leading-snug">
                                            {mobOpenAutoResumen.detalle}
                                          </p>
                                        </div>
                                      )}

                                      {mobOpenIsChecklist && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const idx = mobileSelectedSlot.evIndex;
                                            setMobileSelectedSlot(null);
                                            handleAbrirEvaluacionChecklist(
                                              alumno.id,
                                              alumno.nombre,
                                              comp,
                                              idx
                                            );
                                          }}
                                          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                          <CheckSquare className="w-4 h-4" />
                                          <span>
                                            Checklist ({mobOpenMarc}/{mobOpenTotalIt} ítems)
                                          </span>
                                        </button>
                                      )}

                                      {mobOpenIsRubrica && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const idx = mobileSelectedSlot.evIndex;
                                            setMobileSelectedSlot(null);
                                            handleAbrirEvaluacionRubrica(
                                              alumno.id,
                                              alumno.nombre,
                                              comp,
                                              idx
                                            );
                                          }}
                                          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                                        >
                                          <Award className="w-4 h-4" />
                                          <span>
                                            Rúbrica ({mobOpenMarc}/{mobOpenTotalRubrica} criterios)
                                          </span>
                                        </button>
                                      )}

                                      {comp.id === 'lengua_ce4' && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const idx = mobileSelectedSlot.evIndex;
                                            setMobileSelectedSlot(null);
                                            handleAbrirAnalizadorManuscrito(alumno.id, idx);
                                          }}
                                          title="Analizar cuaderno o resolución manuscrita con foto"
                                          aria-label="Analizar cuaderno o resolución manuscrita con foto"
                                          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer"
                                        >
                                          <Camera className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* TABLA PRINCIPAL DESKTOP (>=768px) CON SCROLL 2-EJES      */}
          {/* ======================================================== */}
          <div className="hidden md:block overflow-x-auto overflow-y-auto max-h-[64vh] min-h-[300px] overscroll-contain">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-900">
                  <th className="p-3 font-black sticky top-0 left-0 bg-slate-100 z-30 min-w-[175px] max-w-[195px] border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
                    <div className="flex items-center justify-between gap-1">
                      <span>{pick({ es: 'Alumnado', eu: 'Ikasleria', ca: 'Alumnat', gl: 'Alumnado' })}</span>
                      <span className="text-[11px] text-slate-600 font-bold tabular-nums">
                        {alumnosFiltrados.length}
                      </span>
                    </div>
                  </th>

                  {currentArea.competencias.map((comp) => {
                    const peso = ponderaciones[comp.id] ?? comp.ponderacionSugerida;
                    const numEvComp = getNumEvidencias(comp.id);

                    return (
                      <th
                        key={comp.id}
                        className={`p-2.5 border-l border-slate-200 ${
                          numEvComp > 3 ? 'min-w-[172px]' : 'min-w-[152px]'
                        } font-bold text-center align-top sticky top-0 z-20 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]`}
                      >
                        <div className="space-y-1.5">
                          {/* Código + Botón de peso */}
                          <div className="flex items-center justify-center gap-1.5">
                            <span
                              title={`${comp.codigo}: ${comp.nombre}\n${comp.descripcion}`}
                              className="bg-emerald-100 text-emerald-950 font-black px-2 py-0.5 rounded-md text-xs cursor-help"
                            >
                              {comp.codigo}
                            </span>
                            <button
                              type="button"
                              onClick={() => setShowConfigPonderaciones((v) => !v)}
                              title="Ajustar porcentaje de ponderación"
                              className="px-1.5 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-slate-800 hover:text-emerald-900 font-extrabold text-[11px] tabular-nums border border-slate-200 cursor-pointer transition-colors"
                            >
                              {peso}%
                            </button>
                          </div>

                          {/* Título corto escaneable */}
                          <div
                            className="text-[11px] font-bold text-slate-800 truncate cursor-help"
                            title={`${comp.codigo}: ${comp.nombre}`}
                          >
                            {getShortCompName(comp)}
                          </div>

                          {/* Botones de Config y +Evidencia */}
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() => {
                                setConfigInitialCompId(comp.id);
                                setShowEvidenceConfigModal(true);
                              }}
                              className="min-h-[26px] min-w-[26px] p-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-md transition-colors flex items-center justify-center cursor-pointer"
                              title={`Configurar evidencias, checklist y rúbrica de ${comp.codigo}`}
                            >
                              <Sliders className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleAddEvidenciaToComp(comp.id)}
                              disabled={numEvComp >= 10}
                              title={`Añadir evidencia E${numEvComp + 1} a ${comp.codigo}`}
                              className="min-h-[26px] text-[10px] bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-900 border border-emerald-200 px-1.5 py-0.5 rounded-md font-black transition-colors flex items-center gap-0.5 cursor-pointer disabled:opacity-40"
                            >
                              <Plus className="w-2.5 h-2.5" />
                              <span>E{numEvComp + 1}</span>
                            </button>

                            {numEvComp > 3 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveLastEvidenciaFromComp(comp.id)}
                                title={`Quitar última evidencia extra (E${numEvComp})`}
                                aria-label={`Quitar E${numEvComp} de ${comp.codigo}`}
                                className="min-h-[26px] min-w-[22px] text-[10px] bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 px-1 py-0.5 rounded-md font-black transition-colors flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                            )}

                            {comp.id === 'lengua_ce4' && (
                              <button
                                type="button"
                                onClick={() => handleAbrirAnalizadorManuscrito(undefined, 1)}
                                title="Analizar cuaderno o resolución manuscrita con foto (privacidad RGPD)"
                                aria-label="Analizar cuaderno o resolución manuscrita con foto"
                                className="min-h-[26px] min-w-[26px] p-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center cursor-pointer shadow-2xs transition-colors"
                              >
                                <Camera className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </th>
                    );
                  })}

                  <th className="p-2.5 border-l-2 border-slate-300 min-w-[98px] font-black text-center sticky top-0 z-20 bg-slate-100">
                    <span className="text-xs font-black text-slate-900 block">
                      {pick({ es: 'Final', eu: 'Amaiera', ca: 'Final', gl: 'Final' })}
                    </span>
                    <span className="text-[10px] text-slate-600 font-bold block">
                      {formatTrimestreLabel(trimestreActual, locale, true)}
                    </span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {alumnosFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={currentArea.competencias.length + 2}
                      className="p-8 text-center text-xs font-bold text-slate-500"
                    >
                      {pick({
                        es: 'No hay alumnos que coincidan con el filtro actual.',
                        eu: 'Ez dago uneko iragazkiarekin bat datorren ikaslerik.',
                        ca: 'No hi ha alumnes que coincideixin amb el filtre actual.',
                        gl: 'Non hai alumnos que coincidan co filtro actual.',
                      })}
                    </td>
                  </tr>
                ) : (
                  alumnosFiltrados.map((alumno, rowIdx) => {
                    const { notaFinal, gradoFinal } = calcularNotaFinalAlumno(alumno);
                    const openUpward = alumnosFiltrados.length >= 4 && rowIdx >= alumnosFiltrados.length - 2;

                    const alertasAlumno = (alertas || []).filter(
                      (a) =>
                        !a.atendida &&
                        (a.alumnoNombre.toLowerCase().includes(alumno.nombre.toLowerCase()) ||
                          alumno.nombre.toLowerCase().includes(a.alumnoNombre.toLowerCase()))
                    );

                    return (
                      <tr key={alumno.id} className="hover:bg-slate-50/90 transition-colors">
                        {/* Alumno */}
                        <td className="p-2.5 font-bold text-slate-900 sticky left-0 bg-white z-10 border-r border-slate-200 min-w-[175px] max-w-[195px]">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              {onVerAnaliticaAlumno ? (
                                <button
                                  type="button"
                                  onClick={() => onVerAnaliticaAlumno(alumno.nombre, alumno.id)}
                                  title={`Ver analítica de ${alumno.nombre}`}
                                  className="truncate text-left font-extrabold text-slate-900 hover:text-indigo-700 hover:underline cursor-pointer"
                                >
                                  {alumno.nombre}
                                </button>
                              ) : (
                                <span className="truncate font-extrabold text-slate-900" title={alumno.nombre}>
                                  {alumno.nombre}
                                </span>
                              )}

                              {alertasAlumno.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onAbrirAlertasModal
                                      ? onAbrirAlertasModal()
                                      : onAbrirDuaAlumno?.(alumno.nombre)
                                  }
                                  title={`${alertasAlumno.length} alerta(s)`}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-900 hover:bg-rose-200 text-[10px] font-bold border border-rose-200 cursor-pointer shrink-0 tabular-nums"
                                >
                                  <ShieldAlert className="w-3 h-3 text-rose-600" />
                                  <span>{alertasAlumno.length}</span>
                                </button>
                              )}
                            </div>

                            {/* Botones de acción por alumno */}
                            <div className="flex items-center gap-1 flex-wrap">
                              <button
                                type="button"
                                onClick={() => setReportCardAlumno(alumno)}
                                title={`Boletín individual de ${alumno.nombre}`}
                                aria-label={`Boletín individual de ${alumno.nombre}`}
                                className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                              >
                                <FileText className="w-3 h-3" />
                              </button>
                              {onVerAnaliticaAlumno && (
                                <button
                                  type="button"
                                  onClick={() => onVerAnaliticaAlumno(alumno.nombre, alumno.id)}
                                  title={`Analítica de ${alumno.nombre}`}
                                  className="p-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-800 cursor-pointer"
                                >
                                  <BarChart2 className="w-3 h-3" />
                                </button>
                              )}
                              {onAbrirDuaAlumno && (
                                <button
                                  type="button"
                                  onClick={() => onAbrirDuaAlumno(alumno.nombre)}
                                  title={`Ajustes DUA de ${alumno.nombre}`}
                                  className="p-1 rounded-md bg-purple-50 hover:bg-purple-100 text-purple-800 cursor-pointer"
                                >
                                  <Sliders className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Celdas de Competencias (E1..EN dinámicas) */}
                        {currentArea.competencias.map((comp, compIdx) => {
                          const numEvComp = getNumEvidencias(comp.id);
                          const califs = alumno.calificaciones[comp.id] || [];
                          const { media } = calcularMediaCompetencia(alumno, comp.id);
                          const alignLeft = compIdx <= 1;
                          const alignRight = compIdx >= currentArea.competencias.length - 2;

                          return (
                            <td
                              key={comp.id}
                              className="p-2 border-l border-slate-100 text-center align-middle"
                            >
                              <div className="flex flex-col items-center gap-1">
                                <div className="flex flex-wrap items-start justify-center gap-1 max-w-[164px]">
                                  {Array.from({ length: numEvComp }, (_, evIndex) => {
                                    const g = califs[evIndex] ?? null;
                                    const configKey = `${comp.id}_${evIndex}`;
                                    const configEv = configuracionesEvidencias[configKey];
                                    const origenAuto = ORIGEN_MODULO_EVIDENCIAS[comp.id]?.[evIndex];
                                    const isAutoModule = Boolean(
                                      origenAuto && origenAuto.modulo !== 'Checklist PDF'
                                    );
                                    const isChecklist = configEv?.tipoInstrumento === 'checklist';
                                    const isRubrica = configEv?.tipoInstrumento === 'rubrica';
                                    const isDiarioLector =
                                      configEv?.tipoInstrumento === 'diario_lector' ||
                                      (comp.id === 'lengua_ce7' && evIndex === 0);

                                    const evalChecklistKey = `${alumno.id}_${comp.id}_${evIndex}`;
                                    const evalChecklistRealizada = evaluacionesChecklist[evalChecklistKey];
                                    const totalItemsChecklist = configEv?.itemsChecklist?.length || 0;
                                    const totalCriteriosRubrica =
                                      configEv?.criteriosRubrica?.length ||
                                      RUBRICAS_PREDETERMINADAS[comp.id]?.criterios.length ||
                                      0;
                                    const marcadosCount = evalChecklistRealizada
                                      ? Object.values(evalChecklistRealizada.itemsEvaluados).filter(Boolean).length
                                      : 0;

                                    void ce2Tick;
                                    const oidoEvo =
                                      comp.id === 'lengua_ce2' && evIndex === 0
                                        ? getCE2QuarterlyEvolution(
                                            alumno.id,
                                            (trimestreActual as 1 | 2 | 3) || 1,
                                            alumno.nombre
                                          )
                                        : null;

                                    const isPopoverOpen =
                                      desktopSlotOpen?.alumnoId === alumno.id &&
                                      desktopSlotOpen?.compId === comp.id &&
                                      desktopSlotOpen?.evIndex === evIndex;

                                    const autoResumen = isPopoverOpen
                                      ? getResumenEvaluacionAutomatica(alumno, comp.id, evIndex, g)
                                      : null;

                                    const tooltipTitle = [
                                      configEv?.titulo ||
                                        (origenAuto ? `E${evIndex + 1}: ${origenAuto.etiquetaCorta}` : `E${evIndex + 1}`),
                                      isChecklist
                                        ? `Ítems: ${marcadosCount}/${totalItemsChecklist}`
                                        : isRubrica
                                        ? `Rúbrica: ${marcadosCount}/${totalCriteriosRubrica}`
                                        : null,
                                      oidoEvo ? oidoEvo.summaryLabel : null,
                                      `Nota: ${g || 'Sin calificar'} (Clic para elegir o teclas 1-4)`,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ');

                                    return (
                                      <div
                                        key={evIndex}
                                        className="relative flex flex-col items-center gap-1"
                                        ref={isPopoverOpen ? desktopPopoverRef : undefined}
                                      >
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setDesktopSlotOpen(
                                              isPopoverOpen
                                                ? null
                                                : { alumnoId: alumno.id, compId: comp.id, evIndex }
                                            )
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === '1')
                                              handleSetEvidencia(alumno.id, comp.id, evIndex, 'Rojo');
                                            else if (e.key === '2')
                                              handleSetEvidencia(alumno.id, comp.id, evIndex, 'Naranja');
                                            else if (e.key === '3')
                                              handleSetEvidencia(alumno.id, comp.id, evIndex, 'Amarillo');
                                            else if (e.key === '4')
                                              handleSetEvidencia(alumno.id, comp.id, evIndex, 'Verde');
                                            else if (e.key === 'Delete' || e.key === 'Backspace')
                                              handleSetEvidencia(alumno.id, comp.id, evIndex, null);
                                          }}
                                          title={tooltipTitle}
                                          aria-expanded={isPopoverOpen}
                                          className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs transition-all border cursor-pointer relative select-none outline-none focus:ring-2 focus:ring-indigo-500 ${
                                            isPopoverOpen ? 'ring-2 ring-indigo-500' : ''
                                          } ${
                                            g === 'Verde'
                                              ? 'bg-green-700 text-white border-green-800'
                                              : g === 'Amarillo'
                                              ? 'bg-green-300 text-slate-950 border-green-400'
                                              : g === 'Naranja'
                                              ? 'bg-yellow-400 text-slate-950 border-yellow-500'
                                              : g === 'Rojo'
                                              ? 'bg-red-600 text-white border-red-700'
                                              : 'bg-slate-50 text-slate-500 border-dashed border-slate-300 hover:border-slate-400'
                                          }`}
                                        >
                                          {g ? (
                                            <SemaforoDot
                                              grado={g}
                                              size="sm"
                                              className={g === 'Verde' || g === 'Rojo' ? 'border-white/80' : ''}
                                            />
                                          ) : (
                                            <span className="text-[10px] font-extrabold text-slate-500 tabular-nums">
                                              E{evIndex + 1}
                                            </span>
                                          )}

                                          {isChecklist && (
                                            <span
                                              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center border border-white ${
                                                marcadosCount > 0 || evalChecklistRealizada?.accionesMejora
                                                  ? 'bg-indigo-600'
                                                  : 'bg-slate-700'
                                              }`}
                                              title={`Ítems (${marcadosCount}/${totalItemsChecklist})`}
                                            >
                                              <CheckSquare className="w-2 h-2" />
                                            </span>
                                          )}

                                          {isRubrica && (
                                            <span
                                              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center border border-white ${
                                                marcadosCount > 0 || evalChecklistRealizada?.accionesMejora
                                                  ? 'bg-purple-600'
                                                  : 'bg-slate-700'
                                              }`}
                                              title={`Rúbrica (${marcadosCount}/${totalCriteriosRubrica} criterios)`}
                                            >
                                              <Award className="w-2 h-2" />
                                            </span>
                                          )}

                                          {isDiarioLector && !isChecklist && !isRubrica && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-600 text-white flex items-center justify-center border border-white"
                                              title="Bitácora de Misiones (Automático)"
                                            >
                                              <BookOpen className="w-2 h-2" />
                                            </span>
                                          )}

                                          {isAutoModule && !isDiarioLector && !isChecklist && !isRubrica && (
                                            <span
                                              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-slate-800 text-white flex items-center justify-center border border-white"
                                              title={`Automático: ${origenAuto?.modulo}`}
                                            >
                                              <Bot className="w-2 h-2" />
                                            </span>
                                          )}
                                        </button>

                                        {/* Popover 1-clic de Semáforo + Resumen automático + Acceso directo Checklist */}
                                        {isPopoverOpen && (
                                          <div
                                            className={`absolute ${
                                              openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                                            } ${
                                              alignRight ? 'right-0' : alignLeft ? 'left-0' : 'left-1/2 -translate-x-1/2'
                                            } z-40 bg-slate-900 text-white p-2.5 rounded-2xl shadow-2xl border border-slate-700 ${
                                              autoResumen ? 'w-72' : 'w-52'
                                            } space-y-2 text-left`}
                                          >
                                            <div className="flex items-center justify-between text-[10px] font-bold text-slate-300 px-0.5">
                                              <span>
                                                {comp.codigo} · E{evIndex + 1}
                                              </span>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  handleSetEvidencia(alumno.id, comp.id, evIndex, null);
                                                  setDesktopSlotOpen(null);
                                                }}
                                                className="text-slate-300 hover:text-white underline cursor-pointer"
                                              >
                                                Borrar
                                              </button>
                                            </div>
                                            <div className="grid grid-cols-4 gap-1">
                                              {SEMAFORO_OPCIONES.map((opt) => (
                                                <button
                                                  key={opt.grado}
                                                  type="button"
                                                  onClick={() => {
                                                    handleSetEvidencia(
                                                      alumno.id,
                                                      comp.id,
                                                      evIndex,
                                                      opt.grado
                                                    );
                                                    setDesktopSlotOpen(null);
                                                  }}
                                                  className={`min-h-[38px] rounded-lg font-black text-[10px] flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${opt.btnCls}`}
                                                >
                                                  <SemaforoDot grado={opt.grado} size="xs" />
                                                  <span className="tabular-nums">{opt.rango}</span>
                                                </button>
                                              ))}
                                            </div>

                                            {autoResumen && (
                                              <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-2 space-y-1">
                                                <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-300">
                                                  <Bot className="w-3 h-3 shrink-0" />
                                                  <span>{autoResumen.titulo}</span>
                                                </div>
                                                <p className="text-[10px] text-slate-300 leading-snug">
                                                  <strong className="text-white">Criterios:</strong>{' '}
                                                  {autoResumen.criterio}
                                                </p>
                                                <p className="text-[10px] text-emerald-100 leading-snug">
                                                  {autoResumen.detalle}
                                                </p>
                                              </div>
                                            )}

                                            {isChecklist && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setDesktopSlotOpen(null);
                                                  handleAbrirEvaluacionChecklist(
                                                    alumno.id,
                                                    alumno.nombre,
                                                    comp,
                                                    evIndex
                                                  );
                                                }}
                                                className="w-full min-h-[32px] px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                                              >
                                                <CheckSquare className="w-3.5 h-3.5" />
                                                <span>
                                                  Checklist ({marcadosCount}/{totalItemsChecklist})
                                                </span>
                                              </button>
                                            )}

                                            {isRubrica && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setDesktopSlotOpen(null);
                                                  handleAbrirEvaluacionRubrica(
                                                    alumno.id,
                                                    alumno.nombre,
                                                    comp,
                                                    evIndex
                                                  );
                                                }}
                                                className="w-full min-h-[32px] px-2 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                                              >
                                                <Award className="w-3.5 h-3.5" />
                                                <span>
                                                  Rúbrica ({marcadosCount}/{totalCriteriosRubrica})
                                                </span>
                                              </button>
                                            )}

                                            {comp.id === 'lengua_ce4' && (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setDesktopSlotOpen(null);
                                                  handleAbrirAnalizadorManuscrito(alumno.id, evIndex);
                                                }}
                                                title="Analizar cuaderno o resolución manuscrita con foto"
                                                aria-label="Analizar cuaderno o resolución manuscrita con foto"
                                                className="w-full min-h-[32px] px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer"
                                              >
                                                <Camera className="w-4 h-4 shrink-0" />
                                              </button>
                                            )}
                                          </div>
                                        )}

                                        {oidoEvo && (
                                          <span
                                            className="text-[10px] font-semibold text-slate-500 tabular-nums"
                                            title={oidoEvo.summaryLabel}
                                          >
                                            {oidoEvo.sessionCount} ses.
                                          </span>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>

                                {media !== null && (
                                  <div className="text-[10px] font-bold text-slate-600 tabular-nums">
                                    Media: <strong className="text-slate-900">{media.toFixed(1)}</strong>
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        })}

                        {/* Nota Final */}
                        <td className="p-2.5 border-l-2 border-slate-300 text-center bg-slate-50/70 align-middle">
                          <div className="flex flex-col items-center gap-1.5">
                            {renderGradeBadge(notaFinal, gradoFinal)}
                            <button
                              type="button"
                              onClick={() => handlePedirConsejoPedagogico(alumno)}
                              className="px-2 py-0.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>Nota</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pie compacto con acciones */}
          <div className="px-3.5 sm:px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-700 tabular-nums">
              <span>
                {pick({ es: 'Evaluados:', eu: 'Ebaluatuak:', ca: 'Avaluats:', gl: 'Avaliados:' })}{' '}
                {totalEvaluados}/{alumnosRegistrados.length}
              </span>
              <span className="text-slate-300">•</span>
              <span>
                {pick({ es: 'Media aula:', eu: 'Gelako batez bestekoa:', ca: 'Mitjana aula:', gl: 'Media aula:' })}{' '}
                {mediaGlobalAula}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCooperativeModal(true)}
                className="min-h-[38px] px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-purple-600" />
                <span>{pick({ es: 'Equipos Kagan', eu: 'Kagan Taldeak', ca: 'Equips Kagan', gl: 'Equipos Kagan' })}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowClassReport(true)}
                className="min-h-[38px] px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-amber-300" />
                <span>{pick({ es: 'Imprimir Acta', eu: 'Inprimatu Akta', ca: 'Imprimeix Acta', gl: 'Imprimir Acta' })}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE GUÍA RÁPIDA */}
      {showLeyendaModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900 font-['Fredoka']">
                {pick({
                  es: 'Guía Rápida del Cuaderno',
                  eu: 'Koadernoaren Gida Azkarra',
                  ca: 'Guia Ràpida del Quadern',
                  gl: 'Guía Rápida do Caderno',
                })}
              </h3>
              <button
                type="button"
                onClick={() => setShowLeyendaModal(false)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
                <strong className="text-indigo-950 block mb-0.5">
                  {pick({
                    es: 'Configuración por competencia',
                    eu: 'Konpetentziaren araberako konfigurazioa',
                    ca: 'Configuració per competència',
                    gl: 'Configuración por competencia',
                  })}
                </strong>
                {pick({
                  es: 'Desde el botón Configurar de cada criterio puedes ajustar sus evidencias, personalizar su checklist o consultar la rúbrica oficial.',
                  eu: 'Irizpide bakoitzeko Konfiguratu botoitik ebidentziak doitu, checklist-a pertsonalizatu edo errubrika ofiziala kontsulta dezakezu.',
                  ca: 'Des del botó Configura de cada criteri pots ajustar les evidències, personalitzar el checklist o consultar la rúbrica oficial.',
                  gl: 'Desde o botón Configurar de cada criterio podes axustar as súas evidencias, personalizar a checklist ou consultar a rúbrica oficial.',
                })}
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <strong className="text-emerald-950 block mb-0.5">Checklist (📋) · Rúbrica (🏆)</strong>
                {pick({
                  es: 'Ítems concretos o rúbricas por niveles (1–4) con cálculo automático de semáforo y guardado parcial durante el trimestre.',
                  eu: 'Elementu zehatzak edo mailakako errubrikak (1–4), semaforoaren kalkulu automatikoarekin eta hiruhilekoan gordetze partzialarekin.',
                  ca: 'Ítems concrets o rúbriques per nivells (1–4) amb càlcul automàtic de semàfor i desat parcial durant el trimestre.',
                  gl: 'Ítems concretos ou rúbricas por niveis (1–4) con cálculo automático de semáforo e gardado parcial durante o trimestre.',
                })}
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1">
                <strong className="text-slate-900 block">
                  {pick({
                    es: 'Escala semafórica (clic o teclas 1–4)',
                    eu: 'Semaforo-eskala (klik edo 1–4 teklak)',
                    ca: 'Escala semafòrica (clic o tecles 1–4)',
                    gl: 'Escala semafórica (clic ou teclas 1–4)',
                  })}
                </strong>
                <div className="grid grid-cols-2 gap-2 pt-1 font-bold">
                  <span className="inline-flex items-center gap-1.5"><SemaforoDot grado="Rojo" size="sm" /> 1-4 {formatSemaforoLabel('Rojo', locale)}</span>
                  <span className="inline-flex items-center gap-1.5"><SemaforoDot grado="Naranja" size="sm" /> 5-6 {formatSemaforoLabel('Naranja', locale)}</span>
                  <span className="inline-flex items-center gap-1.5"><SemaforoDot grado="Amarillo" size="sm" /> 7-8 {formatSemaforoLabel('Amarillo', locale)}</span>
                  <span className="inline-flex items-center gap-1.5"><SemaforoDot grado="Verde" size="sm" /> 9-10 {formatSemaforoLabel('Verde', locale)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowLeyendaModal(false)}
              className="w-full min-h-[40px] bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              {pick({ es: 'Entendido', eu: 'Ulertuta', ca: 'Entès', gl: 'Entendido' })}
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE ORIENTACIÓN PARA BOLETINES */}
      {showAiAdvisor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
          <div className="bg-white text-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-300" />
                <h3 className="font-extrabold text-base font-['Fredoka']">
                  {pick({ es: 'Observación', eu: 'Oharra', ca: 'Observació', gl: 'Observación' })} · {alumnoSeleccionadoAdvisor}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAiAdvisor(false)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-4 text-xs text-slate-900">
              {loadingAiAdvice ? (
                <div className="text-center py-8 space-y-2">
                  <div className="w-7 h-7 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="font-bold text-slate-700">{t('common.loading')}</p>
                </div>
              ) : aiAdviceResult ? (
                <div className="space-y-3">
                  <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-1">
                    <span className="font-black text-indigo-950 uppercase tracking-wider text-[10px] block">
                      {t('teacher.tableObservation')}
                    </span>
                    <p className="text-xs text-slate-900 leading-relaxed font-medium">
                      "{aiAdviceResult.comentario_boletin}"
                    </p>
                  </div>

                  {aiAdviceResult.pautas_aula && aiAdviceResult.pautas_aula.length > 0 && (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                      <span className="font-black text-slate-800 uppercase tracking-wider text-[10px] block">
                        {pick({ es: 'Pautas de Aula', eu: 'Gelako Jarraibideak', ca: 'Pautes d’Aula', gl: 'Pautas de Aula' })}
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {aiAdviceResult.pautas_aula.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiAdviceResult.pautas_familia && aiAdviceResult.pautas_familia.length > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1">
                      <span className="font-black text-amber-950 uppercase tracking-wider text-[10px] block">
                        {pick({ es: 'Pautas para Casa', eu: 'Etxerako Jarraibideak', ca: 'Pautes per a Casa', gl: 'Pautas para Casa' })}
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-amber-900">
                        {aiAdviceResult.pautas_familia.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : null}

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAiAdvisor(false)}
                  className="min-h-[38px] px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 cursor-pointer"
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE BOLETÍN INDIVIDUAL */}
      <StudentReportCardModal
        isOpen={!!reportCardAlumno}
        onClose={() => setReportCardAlumno(null)}
        alumno={reportCardAlumno}
        area={currentArea}
        cursoActual={cursoActual}
        claseNombre={activeAula?.nombre}
        trimestreActual={trimestreActual}
        ponderaciones={ponderaciones}
        nombresEvidencias={NOMBRES_EVIDENCIAS_STD}
        numEvidenciasPorComp={effectiveNumEvidenciasMap}
        alertas={alertas}
      />

      {/* MODAL DE ACTA OFICIAL DE LA CLASE */}
      <ClassReportModal
        isOpen={showClassReport}
        onClose={() => setShowClassReport(false)}
        alumnos={alumnosRegistrados}
        area={currentArea}
        cursoActual={cursoActual}
        claseNombre={activeAula?.nombre}
        trimestreActual={trimestreActual}
        ponderaciones={ponderaciones}
        numEvidenciasPorComp={effectiveNumEvidenciasMap}
        onExportarCSV={handleExportarCSV}
      />

      {/* MODAL DE EQUIPOS COOPERATIVOS */}
      <CooperativeGradebookModal
        isOpen={showCooperativeModal}
        onClose={() => setShowCooperativeModal(false)}
        alumnosRegistrados={alumnosRegistrados}
        area={currentArea}
        cursoActual={cursoActual}
        trimestreActual={trimestreActual}
        nombresEvidencias={NOMBRES_EVIDENCIAS_STD}
        numEvidenciasPorComp={effectiveNumEvidenciasMap}
        onAplicarCalificacionGrupal={handleAplicarCalificacionGrupal}
      />

      {/* MODAL DE CONFIGURACIÓN DE EVIDENCIAS Y CHECKLISTS */}
      <EvidenceChecklistConfigModal
        isOpen={showEvidenceConfigModal}
        onClose={() => setShowEvidenceConfigModal(false)}
        competencias={currentArea.competencias}
        configuraciones={configuracionesEvidencias}
        onGuardarConfiguracion={handleGuardarConfiguracionEvidencia}
        cursoActual={cursoActual}
        initialCompId={configInitialCompId}
        numEvidenciasPorComp={effectiveNumEvidenciasMap}
        onAddEvidencia={handleAddEvidenciaToComp}
        onRemoveLastEvidencia={handleRemoveLastEvidenciaFromComp}
        onVerRubrica={(comp) => setRubricaModalComp(comp)}
      />

      {/* MODAL DE RÚBRICA (accesible desde Configuración) */}
      <LomloeRubricModal
        isOpen={!!rubricaModalComp}
        onClose={() => setRubricaModalComp(null)}
        competencia={rubricaModalComp}
        area={currentArea}
      />

      {/* MODAL DE EVALUACIÓN DE CHECKLIST */}
      {checklistModalState?.isOpen && (
        <ChecklistEvaluationModal
          isOpen={checklistModalState.isOpen}
          onClose={() => setChecklistModalState(null)}
          alumnoId={checklistModalState.alumnoId}
          alumnoNombre={checklistModalState.alumnoNombre}
          competencia={checklistModalState.competencia}
          evidenciaConfig={checklistModalState.evidenciaConfig}
          evaluacionPrevia={
            evaluacionesChecklist[
              `${checklistModalState.alumnoId}_${checklistModalState.competencia.id}_${checklistModalState.evidenciaConfig.evIndex}`
            ]
          }
          onGuardarEvaluacion={handleGuardarEvaluacionChecklist}
          cursoActual={cursoActual}
          trimestreActual={trimestreActual}
          alumnosLista={alumnosFiltrados.map((a) => ({ id: a.id, nombre: a.nombre }))}
          evaluacionesClase={evaluacionesChecklist}
          onCambiarAlumno={(al) =>
            setChecklistModalState((prev) =>
              prev ? { ...prev, alumnoId: al.id, alumnoNombre: al.nombre } : null
            )
          }
        />
      )}

      {/* MODAL DE EVALUACIÓN DE RÚBRICA */}
      {rubricaModalState?.isOpen && (
        <RubricaEvaluationModal
          isOpen={rubricaModalState.isOpen}
          onClose={() => setRubricaModalState(null)}
          alumnoId={rubricaModalState.alumnoId}
          alumnoNombre={rubricaModalState.alumnoNombre}
          competencia={rubricaModalState.competencia}
          evidenciaConfig={rubricaModalState.evidenciaConfig}
          evaluacionPrevia={
            evaluacionesChecklist[
              `${rubricaModalState.alumnoId}_${rubricaModalState.competencia.id}_${rubricaModalState.evidenciaConfig.evIndex}`
            ]
          }
          onGuardarEvaluacion={handleGuardarEvaluacionChecklist}
          cursoActual={cursoActual}
          trimestreActual={trimestreActual}
          alumnosLista={alumnosFiltrados.map((a) => ({ id: a.id, nombre: a.nombre }))}
          evaluacionesClase={evaluacionesChecklist}
          onCambiarAlumno={(al) =>
            setRubricaModalState((prev) =>
              prev ? { ...prev, alumnoId: al.id, alumnoNombre: al.nombre } : null
            )
          }
        />
      )}

      {/* MODAL DE ANÁLISIS DE TEXTO MANUSCRITO CON IA (CE 4 · RGPD) */}
      {handwrittenModalState?.isOpen && (() => {
        const { rubricaCriterios, checklistItems } = resolveCE4Instruments(
          handwrittenModalState.evIndex
        );
        const evalKey = handwrittenModalState.alumnoId
          ? `${handwrittenModalState.alumnoId}_lengua_ce4_${handwrittenModalState.evIndex}`
          : '';
        return (
          <HandwrittenTextAnalyzerModal
            isOpen={handwrittenModalState.isOpen}
            onClose={() => setHandwrittenModalState(null)}
            cursoActual={cursoActual}
            aulaId={aulaSeleccionadaId || activeAula?.id}
            alumnos={alumnosRegistrados.map((a) => ({ id: a.id, nombre: a.nombre }))}
            initialAlumnoId={handwrittenModalState.alumnoId}
            initialEvIndex={handwrittenModalState.evIndex}
            initialInstrumento={handwrittenModalState.instrumento}
            numEvidenciasCE4={getNumEvidencias('lengua_ce4')}
            rubricaCriterios={rubricaCriterios}
            checklistItems={checklistItems}
            evaluacionExistente={evalKey ? evaluacionesChecklist[evalKey] : undefined}
            onCambiarContexto={(alumnoId, evIndex) =>
              setHandwrittenModalState((prev) =>
                prev
                  ? {
                      ...prev,
                      alumnoId,
                      evIndex,
                      instrumento: resolveInstrumentoCE4(evIndex),
                    }
                  : null
              )
            }
            onGuardarEvaluacionManual={handleGuardarEvaluacionManualManuscrito}
          />
        );
      })()}
    </div>
  );
};
