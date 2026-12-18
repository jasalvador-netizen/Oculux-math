import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Upload,
  Crop,
  Eraser,
  Undo2,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  X,
  Loader2,
  Eye,
  CheckSquare,
  Award,
  CircleDot,
  RefreshCw,
  FileText,
  Info,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Quote,
  Check,
  Edit3,
} from 'lucide-react';
import { GradoSemaforo } from '../types/assessment';
import {
  ChecklistItem,
  EvaluacionEvidenciaChecklist,
  RubricaCriterio,
  calcularResultadoChecklist,
  calcularResultadoRubrica,
} from '../types/evidenceChecklist';
import { SemaforoDot } from './SemaforoDot';
import { getOculuxAuthHeaders } from '../utils/authHeaders';

export type InstrumentoEvaluacionCE4 = 'rubrica' | 'checklist' | 'semaforo';
export type FaseEscrituraCE4 = 'borrador' | 'version_final';

export interface EvidenciaCriterioRubrica {
  criterio_id: string;
  datos_objetivos_observados: string;
  fragmentos_ejemplo: string[];
}

export interface EvidenciaChecklistItem {
  item_id: string;
  evidencia_detectada: string;
}

export interface CorreccionParaLimpio {
  error_original: string;
  tipo_error: string;
  pista_mejora: string;
}

export interface HandwrittenAnalysisResult {
  confianza_lectura: 'alta' | 'media' | 'baja';
  fase_analizada: FaseEscrituraCE4;
  paginas_procesadas: number;
  transcripcion_literal: string;
  autocorrecciones_detectadas_borrador: string[];
  lista_correcciones_para_limpio: CorreccionParaLimpio[];
  evidencias_por_criterio_rubrica: EvidenciaCriterioRubrica[];
  evidencias_checklist_cargado: EvidenciaChecklistItem[];
  orientacion_semaforo: {
    color_orientativo: 'verde' | 'ambar' | 'rojo';
    motivo_objetivo: string;
  };
  feedback_alumnado: {
    mensaje_motivador: string;
    logros: string[];
    retos_mejora: string[];
  };
  recomendaciones_docente: string[];
  alertas_observacion_lectoescritura: string[];
}

export interface AlumnoOptionBasic {
  id: string;
  nombre: string;
}

interface EditablePageItem {
  id: string;
  dataUrl: string; // Máximo 1600px, JPEG 80%
  anonymized: boolean;
  history: ImageData[];
}

interface ResultThumbnailItem {
  pageNumber: number;
  thumbUrl: string; // Miniatura compacta en memoria solo mientras está abierto el panel
}

interface HandwrittenTextAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoActual: string;
  aulaId?: string;
  alumnos: AlumnoOptionBasic[];
  initialAlumnoId?: string;
  initialEvIndex?: number;
  initialInstrumento?: InstrumentoEvaluacionCE4;
  numEvidenciasCE4: number;
  rubricaCriterios: RubricaCriterio[];
  checklistItems: ChecklistItem[];
  evaluacionExistente?: EvaluacionEvidenciaChecklist;
  onCambiarContexto?: (alumnoId: string, evIndex: number) => void;
  onGuardarEvaluacionManual: (payload: {
    alumnoId: string;
    evIndex: number;
    instrumento: InstrumentoEvaluacionCE4;
    itemsEvaluados: Record<string, GradoSemaforo>;
    gradoSemaforoDirecto: GradoSemaforo;
    observacionesDocente: string;
    accionesMejora: string;
    recomendacionesAlumno: string[];
    pautasAulaDocente: string[];
  }) => void;
}

type AnalyzerStep = 'capture' | 'analyzing' | 'results';
type EditorTool = 'brush' | 'crop';

const NIVELES_RUBRICA_UI: {
  nivel: 1 | 2 | 3 | 4;
  grado: Exclude<GradoSemaforo, null>;
  etiqueta: string;
  clsSelected: string;
}[] = [
  {
    nivel: 1,
    grado: 'Rojo',
    etiqueta: 'N1 · No Iniciado',
    clsSelected: 'bg-red-50 border-red-600 ring-2 ring-red-500 text-red-950',
  },
  {
    nivel: 2,
    grado: 'Naranja',
    etiqueta: 'N2 · Iniciado',
    clsSelected: 'bg-yellow-50 border-yellow-500 ring-2 ring-yellow-400 text-slate-950',
  },
  {
    nivel: 3,
    grado: 'Amarillo',
    etiqueta: 'N3 · En Proceso',
    clsSelected: 'bg-green-50 border-green-500 ring-2 ring-green-400 text-green-950',
  },
  {
    nivel: 4,
    grado: 'Verde',
    etiqueta: 'N4 · Adquirida',
    clsSelected: 'bg-green-100 border-green-700 ring-2 ring-green-600 text-green-950',
  },
];

const OPCIONES_CHECKLIST_UI: {
  grado: Exclude<GradoSemaforo, null>;
  etiqueta: string;
  activeCls: string;
}[] = [
  { grado: 'Rojo', etiqueta: 'Aún NO', activeCls: 'bg-red-600 text-white border-red-700' },
  { grado: 'Naranja', etiqueta: 'Un POCO', activeCls: 'bg-yellow-400 text-slate-950 border-yellow-500' },
  { grado: 'Amarillo', etiqueta: 'BASTANTE', activeCls: 'bg-green-300 text-slate-950 border-green-400' },
  { grado: 'Verde', etiqueta: '¡SÍ!', activeCls: 'bg-green-700 text-white border-green-800' },
];

function generateAnonymousSessionToken(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `sess_${crypto.randomUUID().replace(/-/g, '')}`;
    }
  } catch {}
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

async function compressFileToCanvasJpeg(
  file: File,
  maxSide = 1600,
  quality = 0.8
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo decodificar la imagen'));
      el.src = objectUrl;
    });
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    let targetW = natW;
    let targetH = natH;
    if (natW > maxSide || natH > maxSide) {
      const scale = maxSide / Math.max(natW, natH);
      targetW = Math.round(natW * scale);
      targetH = Math.round(natH * scale);
    }
    const offCanvas = document.createElement('canvas');
    offCanvas.width = targetW;
    offCanvas.height = targetH;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) throw new Error('Contexto 2D no disponible');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return offCanvas.toDataURL('image/jpeg', quality);
  } finally {
    // Liberación inmediata del ObjectURL tras volcarlo al canvas comprimido
    URL.revokeObjectURL(objectUrl);
  }
}

async function createCompactThumbnail(dataUrl: string, maxSide = 360): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      let tw = w;
      let th = h;
      if (w > maxSide || h > maxSide) {
        const s = maxSide / Math.max(w, h);
        tw = Math.round(w * s);
        th = Math.round(h * s);
      }
      const c = document.createElement('canvas');
      c.width = tw;
      c.height = th;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, 0, 0, tw, th);
        resolve(c.toDataURL('image/jpeg', 0.65));
      } else {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

export const HandwrittenTextAnalyzerModal: React.FC<HandwrittenTextAnalyzerModalProps> = ({
  isOpen,
  onClose,
  cursoActual,
  aulaId,
  alumnos,
  initialAlumnoId,
  initialEvIndex = 1,
  initialInstrumento = 'rubrica',
  numEvidenciasCE4,
  rubricaCriterios,
  checklistItems,
  evaluacionExistente,
  onCambiarContexto,
  onGuardarEvaluacionManual,
}) => {
  const [selectedAlumnoId, setSelectedAlumnoId] = useState<string>(
    initialAlumnoId || alumnos[0]?.id || ''
  );
  const [selectedEvIndex, setSelectedEvIndex] = useState<number>(initialEvIndex);
  const [activeInstrumentoTab, setActiveInstrumentoTab] =
    useState<InstrumentoEvaluacionCE4>(initialInstrumento);

  // Selector obligatorio de fase del documento
  const [faseEscritura, setFaseEscritura] = useState<FaseEscrituraCE4>('borrador');

  const [step, setStep] = useState<AnalyzerStep>('capture');
  const [editorTool, setEditorTool] = useState<EditorTool>('brush');
  const [brushRadius, setBrushRadius] = useState<number>(24);
  const [privacyConfirmed, setPrivacyConfirmed] = useState<boolean>(false);

  // Páginas secuenciales en edición (se destruyen inmediatamente tras recibir JSON)
  const [pages, setPages] = useState<EditablePageItem[]>([]);
  const [activePageIndex, setActivePageIndex] = useState<number>(0);

  // Miniaturas ligeras efímeras para navegar en vista de resultados (se limpian al cerrar/desmontar)
  const [resultThumbnails, setResultThumbnails] = useState<ResultThumbnailItem[]>([]);
  const [selectedResultPageIdx, setSelectedResultPageIdx] = useState<number>(0);

  const [analysisResult, setAnalysisResult] = useState<HandwrittenAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Estados de evaluación MANUAL del docente (NUNCA rellenados automáticamente por IA)
  const [manualItemsEvaluados, setManualItemsEvaluados] = useState<Record<string, GradoSemaforo>>(
    {}
  );
  const [manualSemaforoDirecto, setManualSemaforoDirecto] = useState<GradoSemaforo>(null);
  const [manualNotasDocente, setManualNotasDocente] = useState<string>('');

  // Canvas refs e interacción
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const cropStartRef = useRef<{ x: number; y: number } | null>(null);
  const [cropRect, setCropRect] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const revokeAllMemoryImages = useCallback(() => {
    objectUrlsRef.current.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {}
    });
    objectUrlsRef.current = [];
    setPages([]);
    setResultThumbnails([]);
  }, []);

  const clearAllEphemeralState = useCallback(() => {
    revokeAllMemoryImages();
    setStep('capture');
    setActivePageIndex(0);
    setSelectedResultPageIdx(0);
    setAnalysisResult(null);
    setErrorMessage(null);
    setPrivacyConfirmed(false);
    setCropRect(null);
    isDrawingRef.current = false;
    lastPointRef.current = null;
    cropStartRef.current = null;
  }, [revokeAllMemoryImages]);

  const wasOpenRef = useRef<boolean>(false);
  const lastLoadedContextRef = useRef<string>('');

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      const initAlumno = initialAlumnoId || alumnos[0]?.id || '';
      setSelectedAlumnoId(initAlumno);
      setSelectedEvIndex(initialEvIndex);
      setActiveInstrumentoTab(initialInstrumento);
      setFaseEscritura('borrador');
      setManualItemsEvaluados(
        evaluacionExistente?.itemsEvaluados ? { ...evaluacionExistente.itemsEvaluados } : {}
      );
      setManualSemaforoDirecto(evaluacionExistente?.gradoFinal ?? null);
      setManualNotasDocente(evaluacionExistente?.observacionesDocente || '');
      lastLoadedContextRef.current = `${initAlumno}_${initialEvIndex}`;
      clearAllEphemeralState();
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      lastLoadedContextRef.current = '';
      clearAllEphemeralState();
    }
  }, [
    isOpen,
    initialAlumnoId,
    initialEvIndex,
    initialInstrumento,
    alumnos,
    evaluacionExistente,
    clearAllEphemeralState,
  ]);

  // Sincronizar marcas manuales existentes al cambiar de alumno o evidencia sin borrar capturas ni análisis
  useEffect(() => {
    if (!isOpen) return;
    const ctxKey = `${selectedAlumnoId}_${selectedEvIndex}`;
    if (ctxKey !== lastLoadedContextRef.current) {
      lastLoadedContextRef.current = ctxKey;
      setManualItemsEvaluados(
        evaluacionExistente?.itemsEvaluados ? { ...evaluacionExistente.itemsEvaluados } : {}
      );
      setManualSemaforoDirecto(evaluacionExistente?.gradoFinal ?? null);
      setManualNotasDocente(evaluacionExistente?.observacionesDocente || '');
    }
  }, [isOpen, selectedAlumnoId, selectedEvIndex, evaluacionExistente]);

  // Garantizar limpieza al desmontar
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      objectUrlsRef.current = [];
    };
  }, []);

  const activePage = pages[activePageIndex] || null;

  const renderPageToCanvas = useCallback((dataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setCropRect(null);
    };
    img.src = dataUrl;
  }, []);

  useEffect(() => {
    if (step === 'capture' && activePage?.dataUrl) {
      const timer = setTimeout(() => {
        renderPageToCanvas(activePage.dataUrl);
      }, 15);
      return () => clearTimeout(timer);
    }
  }, [step, activePage?.id, activePage?.dataUrl, renderPageToCanvas]);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = '';
    if (files.length === 0) return;

    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setErrorMessage('Por favor selecciona archivos de imagen válidos (JPG, PNG o WEBP).');
      return;
    }

    setErrorMessage(null);
    try {
      const availableSlots = Math.max(0, 8 - pages.length);
      const batch = imageFiles.slice(0, availableSlots);
      if (batch.length === 0) {
        setErrorMessage('Has alcanzado el máximo de 8 páginas por redacción.');
        return;
      }

      const compressedItems: EditablePageItem[] = [];
      for (const file of batch) {
        // Redimensionar en canvas a máx 1600px y JPEG 80% liberando ObjectURL inmediatamente
        const compressedUrl = await compressFileToCanvasJpeg(file, 1600, 0.8);
        compressedItems.push({
          id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          dataUrl: compressedUrl,
          anonymized: false,
          history: [],
        });
      }

      setPages((prev) => {
        const next = [...prev, ...compressedItems];
        setActivePageIndex(prev.length);
        return next;
      });
      setPrivacyConfirmed(false);
    } catch {
      setErrorMessage('No se pudo procesar alguna de las imágenes seleccionadas.');
    }
  };

  const commitCanvasToActivePage = (markAnonymized = true) => {
    const canvas = canvasRef.current;
    if (!canvas || !activePage) return;
    const updatedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === activePageIndex
          ? {
              ...p,
              dataUrl: updatedDataUrl,
              anonymized: markAnonymized ? true : p.anonymized,
            }
          : p
      )
    );
  };

  const pushSnapshotToActivePage = () => {
    const canvas = canvasRef.current;
    if (!canvas || !activePage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === activePageIndex
          ? { ...p, history: [...p.history.slice(-9), snap] }
          : p
      )
    );
  };

  const handleUndoActivePage = () => {
    const canvas = canvasRef.current;
    if (!canvas || !activePage || activePage.history.length === 0) return;
    const prevSnap = activePage.history[activePage.history.length - 1];
    canvas.width = prevSnap.width;
    canvas.height = prevSnap.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.putImageData(prevSnap, 0, 0);
    }
    const restoredUrl = canvas.toDataURL('image/jpeg', 0.8);
    setPages((prev) =>
      prev.map((p, idx) =>
        idx === activePageIndex
          ? {
              ...p,
              dataUrl: restoredUrl,
              history: p.history.slice(0, -1),
            }
          : p
      )
    );
    setCropRect(null);
  };

  const handleMovePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
    setActivePageIndex(target);
  };

  const handleRemovePage = (idx: number) => {
    setPages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setActivePageIndex(Math.max(0, Math.min(activePageIndex, next.length - 1)));
      return next;
    });
  };

  const getCanvasCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: Math.max(0, Math.min(canvas.width, (clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (clientY - rect.top) * scaleY)),
    };
  };

  const drawBrushStroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const scaledRadius = Math.max(10, brushRadius * (canvas.width / 900));
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#0f172a';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = scaledRadius * 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasCoords(e.clientX, e.clientY);

    if (editorTool === 'brush') {
      pushSnapshotToActivePage();
      isDrawingRef.current = true;
      lastPointRef.current = pt;
      drawBrushStroke(pt, pt);
    } else {
      cropStartRef.current = pt;
      setCropRect({ x: pt.x, y: pt.y, w: 0, h: 0 });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoords(e.clientX, e.clientY);
    if (editorTool === 'brush') {
      if (!isDrawingRef.current || !lastPointRef.current) return;
      drawBrushStroke(lastPointRef.current, pt);
      lastPointRef.current = pt;
    } else if (cropStartRef.current) {
      const sx = cropStartRef.current.x;
      const sy = cropStartRef.current.y;
      setCropRect({
        x: Math.min(sx, pt.x),
        y: Math.min(sy, pt.y),
        w: Math.abs(pt.x - sx),
        h: Math.abs(pt.y - sy),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    if (editorTool === 'brush') {
      if (isDrawingRef.current) {
        isDrawingRef.current = false;
        lastPointRef.current = null;
        commitCanvasToActivePage(true);
      }
    } else {
      cropStartRef.current = null;
    }
  };

  const handleApplyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas || !cropRect || cropRect.w < 30 || cropRect.h < 30) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    pushSnapshotToActivePage();
    const sx = Math.max(0, Math.round(cropRect.x));
    const sy = Math.max(0, Math.round(cropRect.y));
    const sw = Math.min(canvas.width - sx, Math.round(cropRect.w));
    const sh = Math.min(canvas.height - sy, Math.round(cropRect.h));
    if (sw < 20 || sh < 20) return;

    const croppedData = ctx.getImageData(sx, sy, sw, sh);
    canvas.width = sw;
    canvas.height = sh;
    ctx.putImageData(croppedData, 0, 0);
    setCropRect(null);
    commitCanvasToActivePage(true);
    setEditorTool('brush');
  };

  const handleAnalyzePages = async () => {
    if (pages.length === 0) {
      setErrorMessage('Añade al menos una página del cuaderno o resolución manuscrita antes de analizar.');
      return;
    }
    if (!privacyConfirmed) {
      setErrorMessage(
        'Por favor confirma que has recortado u ocultado el nombre del alumno en todas las páginas.'
      );
      return;
    }

    // Asegurar que la página activa en canvas quede volcada comprimida (máx 1600px, JPEG 80%)
    let workingPages = [...pages];
    if (canvasRef.current && workingPages[activePageIndex]) {
      const freshUrl = canvasRef.current.toDataURL('image/jpeg', 0.8);
      workingPages = workingPages.map((p, i) =>
        i === activePageIndex ? { ...p, dataUrl: freshUrl } : p
      );
    }

    setErrorMessage(null);
    setStep('analyzing');

    // Generar miniaturas compactas efímeras para navegación en resultados (sin guardar en storage)
    const compactThumbs: ResultThumbnailItem[] = await Promise.all(
      workingPages.map(async (p, idx) => ({
        pageNumber: idx + 1,
        thumbUrl: await createCompactThumbnail(p.dataUrl, 380),
      }))
    );

    const payloadPages = workingPages.map((p, idx) => ({
      pageNumber: idx + 1,
      mimeType: 'image/jpeg',
      imageBase64: p.dataUrl,
    }));

    const studentSessionToken = generateAnonymousSessionToken();

    try {
      const res = await fetch('/api/evaluate-handwritten-text', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          pages: payloadPages,
          curso_escolar: cursoActual,
          fase_escritura: faseEscritura,
          student_session_token: studentSessionToken,
          rubrica_docente: rubricaCriterios.map((c) => ({
            id: c.id,
            criterio: c.criterio,
            niveles: c.niveles,
          })),
          checklist_docente: checklistItems.map((it) => ({
            id: it.id,
            seccion: it.seccion,
            categoria: it.categoria,
            criterio: it.criterio,
            descripcion: it.descripcion,
          })),
          aulaId,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.analysis) {
        // Mantener páginas en editor para permitir reintento o corrección si hubo error de red
        setErrorMessage(
          data?.error ||
            'No se pudo analizar el documento. Revisa tu conexión o repite la fotografía.'
        );
        setStep('capture');
        return;
      }

      // RGPD: destruir inmediatamente las referencias de imágenes de alta resolución en memoria al recibir el JSON
      objectUrlsRef.current.forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {}
      });
      objectUrlsRef.current = [];
      setPages([]);
      setResultThumbnails(compactThumbs);
      setSelectedResultPageIdx(0);
      setAnalysisResult(data.analysis as HandwrittenAnalysisResult);
      setStep('results');
    } catch {
      setErrorMessage(
        'Error de conexión al enviar las páginas. Comprueba tu red e inténtalo de nuevo.'
      );
      setStep('capture');
    }
  };

  const handleToggleManualRubrica = (criterioId: string, grado: Exclude<GradoSemaforo, null>) => {
    setManualItemsEvaluados((prev) => ({
      ...prev,
      [criterioId]: prev[criterioId] === grado ? null : grado,
    }));
  };

  const handleToggleManualChecklist = (itemId: string, grado: Exclude<GradoSemaforo, null>) => {
    setManualItemsEvaluados((prev) => ({
      ...prev,
      [itemId]: prev[itemId] === grado ? null : grado,
    }));
  };

  const handleGuardarEvaluacionFinal = () => {
    if (!selectedAlumnoId || !analysisResult) return;

    const resumenBorrador =
      analysisResult.fase_analizada === 'borrador' &&
      analysisResult.lista_correcciones_para_limpio.length > 0
        ? analysisResult.lista_correcciones_para_limpio
            .slice(0, 6)
            .map((e) => `• "${e.error_original}" (${e.tipo_error}): ${e.pista_mejora}`)
            .join('\n')
        : '';

    const obsTexto = [
      manualNotasDocente.trim(),
      `Fase: ${
        analysisResult.fase_analizada === 'borrador' ? 'Borrador' : 'Versión Final'
      } (${analysisResult.paginas_procesadas} pág.)`,
      `Transcripción literal:\n${analysisResult.transcripcion_literal}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const recomendacionesAlumno = [
      analysisResult.feedback_alumnado.mensaje_motivador,
      analysisResult.feedback_alumnado.logros.length > 0
        ? `Logros: ${analysisResult.feedback_alumnado.logros.join(' · ')}`
        : '',
      analysisResult.feedback_alumnado.retos_mejora.length > 0
        ? `Retos: ${analysisResult.feedback_alumnado.retos_mejora.join(' · ')}`
        : '',
    ].filter(Boolean);

    const pautasAulaDocente = [
      ...analysisResult.recomendaciones_docente,
      ...analysisResult.alertas_observacion_lectoescritura,
    ].filter(Boolean);

    onGuardarEvaluacionManual({
      alumnoId: selectedAlumnoId,
      evIndex: selectedEvIndex,
      instrumento: activeInstrumentoTab,
      itemsEvaluados: manualItemsEvaluados,
      gradoSemaforoDirecto: manualSemaforoDirecto,
      observacionesDocente: obsTexto,
      accionesMejora: resumenBorrador,
      recomendacionesAlumno,
      pautasAulaDocente,
    });
    clearAllEphemeralState();
    onClose();
  };

  if (!isOpen) return null;

  const selectedAlumno = alumnos.find((a) => a.id === selectedAlumnoId);

  const manualRubricaResumen = calcularResultadoRubrica(rubricaCriterios, manualItemsEvaluados);
  const manualChecklistResumen = calcularResultadoChecklist(checklistItems, manualItemsEvaluados);

  const orientacionColorBadge =
    analysisResult?.orientacion_semaforo.color_orientativo === 'verde'
      ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
      : analysisResult?.orientacion_semaforo.color_orientativo === 'rojo'
      ? 'bg-rose-100 text-rose-950 border-rose-300'
      : 'bg-amber-100 text-amber-950 border-amber-300';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white text-slate-900 rounded-3xl max-w-6xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">
        {/* Cabecera */}
        <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-sm sm:text-base font-['Fredoka'] truncate">
                  Asistente de Cuaderno y Resoluciones Manuscritas · CE 4 (Lógica y Cuaderno)
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" /> RGPD · Sin notas automáticas
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                Calibrado para <strong>{cursoActual}</strong>
                {selectedAlumno ? ` · Cuaderno local: ${selectedAlumno.nombre}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              clearAllEphemeralState();
              onClose();
            }}
            aria-label="Cerrar analizador"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra superior de selección local y fase */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <label htmlFor="hw-alumno" className="font-bold text-slate-700">
                Alumno/a (solo local):
              </label>
              <select
                id="hw-alumno"
                value={selectedAlumnoId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedAlumnoId(nextId);
                  onCambiarContexto?.(nextId, selectedEvIndex);
                }}
                disabled={step === 'analyzing'}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 text-xs max-w-[200px]"
              >
                {alumnos.map((al) => (
                  <option key={al.id} value={al.id}>
                    {al.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="hw-evidencia" className="font-bold text-slate-700">
                Evidencia:
              </label>
              <select
                id="hw-evidencia"
                value={selectedEvIndex}
                onChange={(e) => {
                  const nextEv = Number(e.target.value);
                  setSelectedEvIndex(nextEv);
                  onCambiarContexto?.(selectedAlumnoId, nextEv);
                }}
                disabled={step === 'analyzing'}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 text-xs"
              >
                {Array.from({ length: numEvidenciasCE4 }, (_, idx) => (
                  <option key={idx} value={idx}>
                    E{idx + 1}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Selector obligatorio de Fase de la resolución */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">Fase de la resolución:</span>
            <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5">
              <button
                type="button"
                disabled={step !== 'capture'}
                onClick={() => setFaseEscritura('borrador')}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors disabled:opacity-60 ${
                  faseEscritura === 'borrador'
                    ? 'bg-amber-500 text-slate-950 shadow-2xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Borrador (revisión)
              </button>
              <button
                type="button"
                disabled={step !== 'capture'}
                onClick={() => setFaseEscritura('version_final')}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors disabled:opacity-60 ${
                  faseEscritura === 'version_final'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Versión final (limpio)
              </button>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-4">
          {errorMessage && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-rose-950 text-xs">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-extrabold">Aviso sobre la lectura del manuscrito</p>
                  <p className="text-rose-800 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                Entendido
              </button>
            </div>
          )}

          {/* PASO 1: CAPTURA MULTIPÁGINA + ANONIMIZACIÓN POR PÁGINA */}
          {step === 'capture' && (
            <div className="space-y-4">
              {/* Explicación de la fase activa + RGPD */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-black">
                      Asegúrate de recortar u ocultar el nombre y apellidos del alumno en cada página antes de analizar
                    </p>
                    <p className="text-amber-900 mt-0.5">
                      Las imágenes se comprimen en tu navegador y se destruyen de la memoria al terminar.
                    </p>
                  </div>
                </div>

                <div
                  className={`border rounded-2xl p-3 flex items-start gap-2.5 text-xs ${
                    faseEscritura === 'borrador'
                      ? 'bg-amber-50/60 border-amber-200 text-amber-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <Edit3 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-extrabold">
                      {faseEscritura === 'borrador'
                        ? 'Modo Borrador: radiografía de proceso sin penalizar rectificaciones'
                        : 'Modo Versión Final: valoración de resolución limpia y justificada'}
                    </p>
                    <p className="mt-0.5 opacity-90">
                      {faseEscritura === 'borrador'
                        ? 'Detecta errores de planteamiento o cálculo sin corregir y distingue las autocorrecciones del alumno como evidencia positiva de verificación.'
                        : 'Analiza orden visual, alineación de operaciones, esquemas gráficos/CPA, unidades de medida y justificación final según el curso.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Botones para añadir páginas */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={pages.length >= 8}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>
                    {pages.length === 0 ? 'Tomar foto (Página 1)' : `Añadir Página ${pages.length + 1} con cámara`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={pages.length >= 8}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  {pages.length === 0 ? <Upload className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>
                    {pages.length === 0
                      ? 'Subir imágenes (una o varias páginas)'
                      : 'Subir otra(s) página(s)'}
                  </span>
                </button>

                {pages.length > 0 && (
                  <span className="text-xs font-bold text-slate-600">
                    {pages.length} página(s) añadida(s) · máx. 8
                  </span>
                )}
              </div>

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFilesSelected}
                className="hidden"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />

              {/* Si hay páginas añadidas: selector secuencial + canvas de anonimización */}
              {pages.length > 0 && activePage && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Lista ordenada de páginas */}
                  <div className="lg:col-span-3 space-y-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 block">
                      Orden de páginas ({pages.length})
                    </span>
                    <div className="space-y-2 max-h-[48vh] overflow-y-auto pr-1">
                      {pages.map((pg, idx) => {
                        const isActive = idx === activePageIndex;
                        return (
                          <div
                            key={pg.id}
                            className={`rounded-2xl border p-2 transition-all ${
                              isActive
                                ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/30'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1.5">
                              <button
                                type="button"
                                onClick={() => setActivePageIndex(idx)}
                                className="text-xs font-extrabold text-slate-900 text-left flex-1 cursor-pointer"
                              >
                                Página {idx + 1}
                              </button>
                              <div className="flex items-center gap-0.5">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMovePage(idx, -1)}
                                  title="Subir página"
                                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === pages.length - 1}
                                  onClick={() => handleMovePage(idx, 1)}
                                  title="Bajar página"
                                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePage(idx)}
                                  title="Eliminar página"
                                  className="p-1 rounded bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setActivePageIndex(idx)}
                              className="w-full block rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer"
                            >
                              <img
                                src={pg.dataUrl}
                                alt={`Página ${idx + 1}`}
                                className="w-full h-24 object-cover"
                              />
                            </button>

                            <div className="mt-1.5 flex items-center justify-between text-[10px]">
                              <span
                                className={`font-bold px-1.5 py-0.5 rounded ${
                                  pg.anonymized
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {pg.anonymized ? 'Editada / Censurada' : 'Pendiente revisar'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Editor de anonimización para la página seleccionada */}
                  <div className="lg:col-span-9 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-2.5 rounded-2xl border border-slate-200">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-black text-slate-800 px-1">
                          Editando Página {activePageIndex + 1}:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditorTool('brush');
                            setCropRect(null);
                          }}
                          className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border ${
                            editorTool === 'brush'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-800 border-slate-300'
                          }`}
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>Pincel censura</span>
                        </button>

                        {editorTool === 'brush' && (
                          <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-xl border border-slate-300 text-[11px] font-bold">
                            {[
                              { label: 'S', size: 12 },
                              { label: 'M', size: 24 },
                              { label: 'L', size: 38 },
                            ].map((b) => (
                              <button
                                key={b.label}
                                type="button"
                                onClick={() => setBrushRadius(b.size)}
                                className={`px-2 py-0.5 rounded cursor-pointer ${
                                  brushRadius === b.size
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {b.label}
                              </button>
                            ))}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => setEditorTool('crop')}
                          className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border ${
                            editorTool === 'crop'
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-white text-slate-800 border-slate-300'
                          }`}
                        >
                          <Crop className="w-3.5 h-3.5" />
                          <span>Recortar</span>
                        </button>

                        {editorTool === 'crop' && cropRect && cropRect.w >= 30 && cropRect.h >= 30 && (
                          <button
                            type="button"
                            onClick={handleApplyCrop}
                            className="min-h-[34px] px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                          >
                            Aplicar recorte
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleUndoActivePage}
                        disabled={activePage.history.length === 0}
                        className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        <span>Deshacer</span>
                      </button>
                    </div>

                    <div className="relative bg-slate-900 rounded-2xl p-2 flex items-center justify-center overflow-hidden border border-slate-300">
                      <div className="relative inline-block max-w-full">
                        <canvas
                          ref={canvasRef}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          className={`max-h-[44vh] max-w-full w-auto h-auto rounded-xl touch-none select-none ${
                            editorTool === 'brush' ? 'cursor-crosshair' : 'cursor-cell'
                          }`}
                        />
                        {editorTool === 'crop' &&
                          cropRect &&
                          cropRect.w > 4 &&
                          cropRect.h > 4 &&
                          canvasRef.current && (
                            <div
                              className="absolute border-2 border-dashed border-emerald-400 bg-emerald-400/15 pointer-events-none"
                              style={{
                                left: `${(cropRect.x / canvasRef.current.width) * 100}%`,
                                top: `${(cropRect.y / canvasRef.current.height) * 100}%`,
                                width: `${(cropRect.w / canvasRef.current.width) * 100}%`,
                                height: `${(cropRect.h / canvasRef.current.height) * 100}%`,
                              }}
                            />
                          )}
                      </div>
                    </div>

                    {/* Confirmación RGPD + Botón Lanzar Análisis */}
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={privacyConfirmed}
                          onChange={(e) => setPrivacyConfirmed(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 cursor-pointer"
                        />
                        <span>
                          <strong className="text-slate-950">
                            Confirmo que todas las páginas ({pages.length}) están anonimizadas
                          </strong>{' '}
                          (sin nombre ni apellidos visibles) para extraer evidencias de{' '}
                          <strong>{cursoActual}</strong> en fase{' '}
                          <strong>{faseEscritura === 'borrador' ? 'Borrador' : 'Versión Final'}</strong>.
                        </span>
                      </label>

                      <button
                        type="button"
                        disabled={!privacyConfirmed}
                        onClick={handleAnalyzePages}
                        className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Extraer evidencias ({pages.length} pág.)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PASO 2: ANALIZANDO */}
          {step === 'analyzing' && (
            <div className="py-14 text-center space-y-3">
              <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mx-auto" />
              <h4 className="font-extrabold text-base text-slate-900 font-['Fredoka']">
                Extrayendo evidencias del cuaderno ({faseEscritura === 'borrador' ? 'Borrador' : 'Versión Final'} · {cursoActual})...
              </h4>
              <p className="text-xs text-slate-600 max-w-lg mx-auto">
                Analizando planteamiento, operaciones, esquemas CPA y autocorrecciones bajo tu rúbrica y checklist cargados. No se asignan notas automáticas ni se guardan fotografías.
              </p>
            </div>
          )}

          {/* PASO 3: VISTA DIVIDIDA DE EVIDENCIAS Y EVALUACIÓN MANUAL DEL DOCENTE */}
          {step === 'results' && analysisResult && (
            <div className="space-y-4">
              {/* Cabecera de estado: Fase, Páginas y Confianza de lectura */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg font-black ${
                      analysisResult.fase_analizada === 'borrador'
                        ? 'bg-amber-200 text-amber-950'
                        : 'bg-emerald-200 text-emerald-950'
                    }`}
                  >
                    {analysisResult.fase_analizada === 'borrador'
                      ? 'Fase: BORRADOR (Revisión)'
                      : 'Fase: VERSIÓN FINAL'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold text-slate-800">
                    {analysisResult.paginas_procesadas} página(s)
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-bold border ${
                      analysisResult.confianza_lectura === 'alta'
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                        : analysisResult.confianza_lectura === 'media'
                        ? 'bg-amber-50 text-amber-900 border-amber-300'
                        : 'bg-rose-100 text-rose-900 border-rose-300'
                    }`}
                  >
                    Confianza OCR: {analysisResult.confianza_lectura.toUpperCase()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => clearAllEphemeralState()}
                  className="px-3 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Capturar de nuevo</span>
                </button>
              </div>

              {/* Aviso obligatorio si confianza_lectura === 'baja' */}
              {analysisResult.confianza_lectura === 'baja' && (
                <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-xs text-rose-950">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-black">Baja legibilidad en la captura</p>
                      <p className="text-rose-900 mt-0.5">
                        La imagen presenta zonas borrosas, oscuras o poco nítidas (marcadas como <code>[ilegible]</code>). Repite la fotografía con mejor iluminación y enfoque para obtener evidencias más precisas.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => clearAllEphemeralState()}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shrink-0 cursor-pointer"
                  >
                    Repetir foto
                  </button>
                </div>
              )}

              {/* Disclaimer de supervisión humana */}
              <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl px-3.5 py-2 flex items-center gap-2 text-[11px] text-indigo-950">
                <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>
                  <strong>Panel de apoyo docente (sin autorrelleno):</strong> Las citas y datos son orientativos. Marca manualmente las casillas de tu rúbrica, checklist o semáforo en la columna derecha antes de guardar.
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* COLUMNA IZQUIERDA: Miniaturas navegables + Transcripción literal */}
                <div className="lg:col-span-5 space-y-3">
                  {resultThumbnails.length > 0 && (
                    <div className="bg-slate-900 rounded-2xl p-3 space-y-2.5 border border-slate-700">
                      <div className="flex items-center justify-between text-[11px] text-slate-300">
                        <span className="font-bold flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          Página {selectedResultPageIdx + 1} de {resultThumbnails.length} (anonimizada)
                        </span>
                      </div>

                      <img
                        src={resultThumbnails[selectedResultPageIdx]?.thumbUrl}
                        alt={`Página ${selectedResultPageIdx + 1}`}
                        className="w-full max-h-56 object-contain rounded-xl bg-slate-950"
                      />

                      {resultThumbnails.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                          {resultThumbnails.map((th, idx) => (
                            <button
                              key={th.pageNumber}
                              type="button"
                              onClick={() => setSelectedResultPageIdx(idx)}
                              className={`shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                                idx === selectedResultPageIdx
                                  ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                                  : 'border-slate-600 opacity-75 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={th.thumbUrl}
                                alt={`Miniatura ${th.pageNumber}`}
                                className="w-14 h-16 object-cover"
                              />
                              <span className="block text-[9px] font-bold text-center text-white bg-slate-800 py-0.5">
                                Pág. {th.pageNumber}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Transcripción literal carácter a carácter */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-600" />
                      Transcripción literal (sin autocorrección)
                    </span>
                    <div className="text-xs text-slate-900 bg-white border border-slate-200 rounded-xl p-3 leading-relaxed whitespace-pre-wrap font-mono max-h-64 overflow-y-auto">
                      {analysisResult.transcripcion_literal || '—'}
                    </div>
                  </div>

                  {/* Orientación semafórica cualitativa (referencia, nunca nota automática) */}
                  <div className={`border rounded-2xl p-3 space-y-1 text-xs ${orientacionColorBadge}`}>
                    <span className="font-black uppercase tracking-wider text-[10px] block">
                      Referencia cualitativa ({analysisResult.orientacion_semaforo.color_orientativo.toUpperCase()})
                    </span>
                    <p className="leading-relaxed">
                      {analysisResult.orientacion_semaforo.motivo_objetivo}
                    </p>
                  </div>

                  {/* Feedback alumnado y Recomendaciones docente */}
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-3 text-[11px] space-y-1.5">
                    <span className="font-black uppercase tracking-wider text-emerald-950 block">
                      Feedback para el alumnado
                    </span>
                    <p className="text-emerald-950 font-medium">
                      {analysisResult.feedback_alumnado.mensaje_motivador}
                    </p>
                    <div>
                      <strong className="text-emerald-900">Logros observados:</strong>
                      <ul className="list-disc pl-4 text-emerald-900">
                        {analysisResult.feedback_alumnado.logros.map((l, i) => (
                          <li key={i}>{l}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <strong className="text-amber-900">
                        {analysisResult.fase_analizada === 'borrador'
                          ? 'Guía antes de pasar a limpio:'
                          : 'Retos de mejora:'}
                      </strong>
                      <ul className="list-disc pl-4 text-amber-900">
                        {analysisResult.feedback_alumnado.retos_mejora.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-[11px] space-y-1">
                    <span className="font-black uppercase tracking-wider text-slate-800 block">
                      Estrategias didácticas de aula
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {analysisResult.recomendaciones_docente.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  {analysisResult.alertas_observacion_lectoescritura.length > 0 && (
                    <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 text-[11px] space-y-1">
                      <span className="font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                        Indicadores observables (no diagnóstico clínico)
                      </span>
                      <ul className="list-disc pl-4 space-y-0.5 text-amber-950">
                        {analysisResult.alertas_observacion_lectoescritura.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* COLUMNA DERECHA: Evidencias de Borrador + Rúbrica/Checklist interactivo MANUAL */}
                <div className="lg:col-span-7 space-y-3">
                  {/* Bloque especial Borrador: Autocorrecciones positivas + Lista exhaustiva para pasar a limpio */}
                  {(analysisResult.autocorrecciones_detectadas_borrador.length > 0 ||
                    analysisResult.lista_correcciones_para_limpio.length > 0) && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-3">
                      {analysisResult.autocorrecciones_detectadas_borrador.length > 0 && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[11px] space-y-1">
                          <span className="font-black text-emerald-950 uppercase tracking-wider text-[10px] block">
                            Autorregulación positiva en borrador (sin penalización)
                          </span>
                          <ul className="list-disc pl-4 text-emerald-900 space-y-0.5">
                            {analysisResult.autocorrecciones_detectadas_borrador.map((ac, i) => (
                              <li key={i}>{ac}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {analysisResult.lista_correcciones_para_limpio.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="font-black text-amber-950 uppercase tracking-wider text-[10px] block">
                            Errores sin corregir detectados ({analysisResult.lista_correcciones_para_limpio.length}) · Puntos para pasar a limpio
                          </span>
                          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                            {analysisResult.lista_correcciones_para_limpio.map((err, i) => (
                              <div
                                key={i}
                                className="bg-amber-50/60 border border-amber-200 rounded-xl px-2.5 py-1.5 text-[11px] flex flex-col gap-0.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono font-bold text-rose-800">
                                    "{err.error_original}"
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-950 font-bold text-[10px] shrink-0">
                                    {err.tipo_error}
                                  </span>
                                </div>
                                <span className="text-slate-700">{err.pista_mejora}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selector de Instrumento del Docente para evaluación MANUAL */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl border border-slate-300 bg-slate-50 p-0.5">
                      {(
                        [
                          { id: 'rubrica', label: `Rúbrica (${rubricaCriterios.length})`, Icon: Award },
                          { id: 'checklist', label: `Checklist (${checklistItems.length})`, Icon: CheckSquare },
                          { id: 'semaforo', label: 'Semáforo directo', Icon: CircleDot },
                        ] as const
                      ).map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setActiveInstrumentoTab(id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            activeInstrumentoTab === id
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    <span className="text-[11px] font-bold text-slate-600 tabular-nums">
                      {activeInstrumentoTab === 'rubrica'
                        ? `Marcados manualmente: ${manualRubricaResumen.totalEvaluados}/${rubricaCriterios.length} (${manualRubricaResumen.totalEvaluados > 0 ? manualRubricaResumen.nota : '—'})`
                        : activeInstrumentoTab === 'checklist'
                        ? `Marcados manualmente: ${manualChecklistResumen.totalEvaluados}/${checklistItems.length} (${manualChecklistResumen.totalEvaluados > 0 ? manualChecklistResumen.nota : '—'})`
                        : `Semáforo manual: ${manualSemaforoDirecto || 'Sin marcar'}`}
                    </span>
                  </div>

                  {/* PANEL DE RÚBRICA MANUAL CON EVIDENCIAS OBJETIVAS */}
                  {activeInstrumentoTab === 'rubrica' && (
                    <div className="space-y-3 max-h-[54vh] overflow-y-auto pr-1">
                      {rubricaCriterios.map((criterio, idx) => {
                        const evidencia = analysisResult.evidencias_por_criterio_rubrica.find(
                          (ev) =>
                            ev.criterio_id === criterio.id ||
                            ev.criterio_id.toLowerCase() === criterio.criterio.toLowerCase()
                        );
                        const valorManual = manualItemsEvaluados[criterio.id] ?? null;

                        return (
                          <div
                            key={criterio.id}
                            className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-black text-slate-900">
                                {idx + 1}. {criterio.criterio}
                              </span>
                              {valorManual ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">
                                  <SemaforoDot grado={valorManual} size="xs" />
                                  <span>{valorManual}</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-500">
                                  Sin marcar
                                </span>
                              )}
                            </div>

                            {/* Evidencias objetivas extraídas para este criterio */}
                            {evidencia && (
                              <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 text-[11px] space-y-1.5">
                                <p className="text-indigo-950 font-medium leading-relaxed">
                                  <strong>Evidencia observada:</strong>{' '}
                                  {evidencia.datos_objetivos_observados}
                                </p>
                                {evidencia.fragmentos_ejemplo.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {evidencia.fragmentos_ejemplo.map((frag, fIdx) => (
                                      <span
                                        key={fIdx}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-slate-800 font-mono text-[10px]"
                                      >
                                        <Quote className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                                        {frag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Botones manuales de los 4 niveles de la rúbrica */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {NIVELES_RUBRICA_UI.map((niv) => {
                                const selected = valorManual === niv.grado;
                                return (
                                  <button
                                    key={niv.nivel}
                                    type="button"
                                    onClick={() => handleToggleManualRubrica(criterio.id, niv.grado)}
                                    className={`p-2 rounded-xl border text-left text-[10px] leading-snug transition-all cursor-pointer flex flex-col gap-1 ${
                                      selected
                                        ? niv.clsSelected
                                        : 'bg-slate-50/60 border-slate-200 text-slate-700 hover:bg-slate-100'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between font-black">
                                      <span className="inline-flex items-center gap-1">
                                        <SemaforoDot grado={niv.grado} size="xs" />
                                        <span>{niv.etiqueta}</span>
                                      </span>
                                      {selected && <Check className="w-3 h-3" />}
                                    </div>
                                    <span className="line-clamp-3">{criterio.niveles[niv.nivel]}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* PANEL DE CHECKLIST MANUAL CON EVIDENCIAS OBJETIVAS */}
                  {activeInstrumentoTab === 'checklist' && (
                    <div className="space-y-2 max-h-[54vh] overflow-y-auto pr-1">
                      {checklistItems.map((it, idx) => {
                        const evidencia = analysisResult.evidencias_checklist_cargado.find(
                          (ev) => ev.item_id === it.id
                        );
                        const valorManual = manualItemsEvaluados[it.id] ?? null;

                        return (
                          <div
                            key={it.id}
                            className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="text-xs font-bold text-slate-900">
                                <span className="text-slate-500 mr-1">{idx + 1}.</span>
                                {it.criterio}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {OPCIONES_CHECKLIST_UI.map((opt) => {
                                  const active = valorManual === opt.grado;
                                  return (
                                    <button
                                      key={opt.grado}
                                      type="button"
                                      onClick={() => handleToggleManualChecklist(it.id, opt.grado)}
                                      className={`px-2 py-1 rounded-lg border text-[10px] font-black cursor-pointer inline-flex items-center gap-1 ${
                                        active
                                          ? opt.activeCls
                                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                      }`}
                                    >
                                      <SemaforoDot grado={opt.grado} size="xs" />
                                      <span>{opt.etiqueta}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {evidencia && (
                              <p className="text-[11px] text-indigo-950 bg-indigo-50/70 border border-indigo-200 rounded-xl px-2.5 py-1.5 leading-snug">
                                <strong>Evidencia observada:</strong> {evidencia.evidencia_detectada}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* PANEL DE SEMÁFORO DIRECTO MANUAL */}
                  {activeInstrumentoTab === 'semaforo' && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                      <span className="text-xs font-black text-slate-900 block">
                        Selecciona manualmente el grado semafórico para E{selectedEvIndex + 1}
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(
                          [
                            { grado: 'Rojo', rango: '1-4', label: 'No Iniciado', cls: 'bg-red-600 text-white border-red-700' },
                            { grado: 'Naranja', rango: '5-6', label: 'Iniciado', cls: 'bg-yellow-400 text-slate-950 border-yellow-500' },
                            { grado: 'Amarillo', rango: '7-8', label: 'En Proceso', cls: 'bg-green-300 text-slate-950 border-green-400' },
                            { grado: 'Verde', rango: '9-10', label: 'Adquirida', cls: 'bg-green-700 text-white border-green-800' },
                          ] as const
                        ).map((opt) => {
                          const selected = manualSemaforoDirecto === opt.grado;
                          return (
                            <button
                              key={opt.grado}
                              type="button"
                              onClick={() =>
                                setManualSemaforoDirecto((prev) =>
                                  prev === opt.grado ? null : opt.grado
                                )
                              }
                              className={`p-3 rounded-xl border font-black text-xs flex flex-col items-center gap-1 cursor-pointer transition-all ${
                                selected
                                  ? `${opt.cls} ring-2 ring-slate-900`
                                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              <SemaforoDot grado={opt.grado} size="sm" />
                              <span>{opt.label}</span>
                              <span className="text-[10px] opacity-80">{opt.rango}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="hw-manual-notes"
                          className="text-[11px] font-bold text-slate-700 block"
                        >
                          Observaciones del docente (opcional):
                        </label>
                        <textarea
                          id="hw-manual-notes"
                          rows={3}
                          value={manualNotasDocente}
                          onChange={(e) => setManualNotasDocente(e.target.value)}
                          placeholder="Anota tus observaciones pedagógicas..."
                          className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              clearAllEphemeralState();
              onClose();
            }}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs cursor-pointer"
          >
            Cerrar
          </button>

          {step === 'results' && analysisResult && selectedAlumnoId && (
            <button
              type="button"
              onClick={handleGuardarEvaluacionFinal}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar evaluación manual en el Cuaderno (E{selectedEvIndex + 1})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
