import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Dumbbell,
  BookOpen,
  Gamepad2,
  Blocks,
  Headphones,
  Search,
  Sparkles,
  CheckCircle2,
  Clock,
  XCircle,
  X,
  Plus,
  Trash2,
  Send,
  Play,
  RotateCcw,
  Eye,
  Edit3,
  AlertCircle,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Layers,
  Lightbulb,
  ListChecks,
  Hash,
  Scale,
  ArrowUpDown,
  Globe,
  Lock,
  Check,
  FileText,
} from 'lucide-react';
import type {
  Usuario,
  CurriculumProposal,
  ProposalStatus,
} from '../types/assessment';
import { isSuperAdminEmail } from '../config/superAdmins';
import {
  MODULOS_MATEMATICAS_PROPUESTAS,
  type MathActivityCatalogItem,
  type MathLaunchTabId,
  type MathProposalDifficulty,
  type MathProposalModuleId,
  extractActivityPayload,
  getMathCatalogActivities,
  getModuleMetaById,
  getProposalsForActivity,
  resolveProposalModuleLabel,
} from '../utils/curriculumCatalogRegistry';
import {
  deleteActivityPatchRemote,
  isProposalApproved,
  normalizeCustomActivityClient,
  notifyCurriculumProposalsUpdated,
  parseLocaleNumber,
  requestAiBridgeDraft,
  saveActivityPatchRemote,
  saveCustomActivityTranslationRemote,
  saveLocalProposalBackup,
  useActivityPatches,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import {
  resolveCicloForCurso,
  resolveManipulativeForOperation,
  saveLocalCustomGimnasioMission,
  type GimnasioCustomMissionParams,
  type GimnasioOperationType,
  type LocalizedGimnasioStep,
} from '../data/math/gimnasioCatalog';
import type {
  ActivityLocalePatch,
  CursoPrimaria,
  CustomActivityItem,
  CustomActivityModule,
  CustomFlashPayload,
  CustomGimnasioPayload,
  CustomMaestroPayload,
  CustomManipulativosPayload,
  CustomOidoMaestroPayload,
  CustomSalonPayload,
  LocalizedActivityContent,
  ResponseFormatPayload,
  ResponseFormatType,
  SupportedLang,
  TranslationStatus,
} from '../data/math/types';
import {
  generateCustomGimnasioSession,
  type GimnasioChallenge,
} from '../engine/generators/gimnasioGenerators';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel } from '../i18n/mathGlossary';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';
import { WorkModelPickerField, WorkModelStudentCard } from './math/WorkModelComponents';
import {
  WORK_MODEL_NONE_ID,
  buildAttachedWorkModel,
  type AttachedWorkModel,
} from '../data/math/workModels';
import { UnifiedCustomActivityPanel } from './UnifiedCustomActivityPanel';
import { ResponseFormatWidget } from './math/ResponseFormatWidget';

interface PropuestasCurricularesViewProps {
  currentUser: Usuario;
  onUpdateUser?: (updated: Usuario) => void;
  onLaunchTab?: (tab: MathLaunchTabId) => void;
}

type SupportedContentLocale = 'es' | 'ca' | 'eu' | 'gl';

const CURSOS_DISPONIBLES = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

const LOCALE_OPTIONS: { id: SupportedContentLocale; label: string; name: string }[] = [
  { id: 'es', label: 'ES', name: 'Castellano' },
  { id: 'ca', label: 'CA', name: 'Català' },
  { id: 'eu', label: 'EU', name: 'Euskara' },
  { id: 'gl', label: 'GL', name: 'Galego' },
];

const DIFFICULTY_OPTIONS: { id: MathProposalDifficulty; label: string }[] = [
  { id: 'inicial', label: 'Inicial' },
  { id: 'intermedio', label: 'Intermedio' },
  { id: 'avanzado', label: 'Avanzado' },
];

const MAX_OPTIONS = 6;
const MIN_OPTIONS = 2;
const MAX_ORDER_ITEMS = 8;

const RESPONSE_FORMAT_OPTIONS: {
  id: ResponseFormatType;
  label: string;
  shortLabel: string;
  icon: 'mc' | 'num' | 'bool' | 'order';
}[] = [
  { id: 'multiple_choice', label: 'Opción múltiple', shortLabel: 'Múltiple', icon: 'mc' },
  { id: 'numeric_input', label: 'Numérica exacta', shortLabel: 'Numérica', icon: 'num' },
  { id: 'boolean', label: 'Verdadero / Falso', shortLabel: 'V / F', icon: 'bool' },
  { id: 'ordering', label: 'Ordenar / Clasificar', shortLabel: 'Ordenar', icon: 'order' },
];

function renderModuleIcon(moduleId: MathProposalModuleId, className = 'w-5 h-5') {
  switch (moduleId) {
    case 'gimnasio':
      return <Dumbbell className={className} />;
    case 'curriculo_maestro':
      return <BookOpen className={className} />;
    case 'juegos_logica':
      return <Gamepad2 className={className} />;
    case 'manipulativos_cpa':
      return <Blocks className={className} />;
    case 'oido_maestro':
      return <Headphones className={className} />;
    default:
      return <Layers className={className} />;
  }
}

function mapDifficultyToLogicLevel(
  diff: MathProposalDifficulty
): 'aprendiz' | 'explorador' | 'experto' {
  if (diff === 'inicial') return 'aprendiz';
  if (diff === 'avanzado') return 'experto';
  return 'explorador';
}

function buildProposalJsonPayload(params: {
  item: MathActivityCatalogItem | null;
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  responseFormat?: ResponseFormatPayload;
  hint: string;
  explanation: string;
  dificultad: MathProposalDifficulty;
  locale: SupportedContentLocale;
  notasPedagogicas: string;
  workModel?: AttachedWorkModel | null;
}): string {
  const {
    item,
    title,
    prompt,
    options,
    correctIndex,
    responseFormat,
    hint,
    explanation,
    dificultad,
    locale,
    notasPedagogicas,
    workModel,
  } = params;

  const trimmedTitle = title.trim();
  const trimmedPrompt = prompt.trim();
  const trimmedHint = hint.trim();
  const trimmedExplanation = explanation.trim();
  const trimmedNotes = notasPedagogicas.trim();

  // Preserve valid option indices when trimming blanks
  const cleanedOptions: string[] = [];
  let remappedCorrectIndex = -1;
  options.forEach((raw, idx) => {
    const t = raw.trim();
    if (!t) return;
    if (idx === correctIndex) remappedCorrectIndex = cleanedOptions.length;
    cleanedOptions.push(t);
  });

  // Derive backward-compatible options/correctIndex aliases when another format is active
  let compatOptions = cleanedOptions;
  let compatCorrectIndex = remappedCorrectIndex >= 0 ? remappedCorrectIndex : 0;
  let resolvedFormat: ResponseFormatPayload | undefined = responseFormat;

  if (!resolvedFormat && cleanedOptions.length >= MIN_OPTIONS) {
    resolvedFormat = {
      format: 'multiple_choice',
      options: cleanedOptions,
      correctIndex: compatCorrectIndex,
    };
  }

  if (resolvedFormat?.format === 'boolean') {
    compatOptions = ['Verdadero', 'Falso'];
    compatCorrectIndex = resolvedFormat.isTrue ? 0 : 1;
  } else if (resolvedFormat?.format === 'numeric_input') {
    const v = resolvedFormat.exactValue;
    const u = resolvedFormat.unit ? ` ${resolvedFormat.unit}` : '';
    compatOptions = [`${v}${u}`, `${v + 1}${u}`, `${Math.max(0, v - 1)}${u}`];
    compatCorrectIndex = 0;
  } else if (resolvedFormat?.format === 'ordering') {
    compatOptions = [...resolvedFormat.items];
    compatCorrectIndex = 0;
  } else if (resolvedFormat?.format === 'multiple_choice') {
    compatOptions = [...resolvedFormat.options];
    compatCorrectIndex = resolvedFormat.correctIndex;
  }

  const baseStructured = {
    title: trimmedTitle,
    prompt: trimmedPrompt,
    format: resolvedFormat?.format || 'multiple_choice',
    ...(resolvedFormat ? { responseFormat: resolvedFormat } : {}),
    options: compatOptions,
    correctIndex: compatCorrectIndex,
    hint: trimmedHint,
    explanation: trimmedExplanation,
    dificultad,
    locale,
    notasPedagogicas: trimmedNotes,
    ...(workModel !== undefined ? { workModel } : {}),
    // Compatibility aliases for earlier overlays/views
    enunciado: trimmedPrompt,
    pistas: trimmedHint ? [trimmedHint] : [],
  };

  const lc = item?.logicChallenge;
  if (lc) {
    const level = mapDifficultyToLogicLevel(dificultad);
    const hintLevel1 = trimmedHint || lc.hintLevel1;
    const hintLevel2 = lc.hintLevel2;

    if (lc.kind === 'venn') {
      return JSON.stringify(
        {
          ...baseStructured,
          level,
          variant: lc.variant,
          outsideLabel: lc.outsideLabel || 'Fuera',
          sets: lc.sets.map((s) => ({
            id: s.id,
            label: s.label,
            ruleDesc: s.ruleDesc,
            color: s.color,
          })),
          items: lc.items.map((it) => ({
            id: it.id,
            label: it.label,
            targetRegion: it.targetRegion,
            hintText: it.hintText || '',
          })),
          hintLevel1,
          hintLevel2,
        },
        null,
        2
      );
    }

    if (lc.kind === 'mindmap') {
      return JSON.stringify(
        {
          ...baseStructured,
          level,
          centralLabel: lc.centralNode.label,
          centralIcon: lc.centralNode.icon || '🧠',
          branches: lc.branches.map((b) => ({
            id: b.id,
            connectorLabel: b.connectorLabel || '',
            nodeLabel: b.nodeLabel,
            correctTokenId: b.correctTokenId || '',
            clue: b.attributeClue || '',
          })),
          tokens: lc.tokens.map((t) => ({
            id: t.id,
            label: t.label,
            explanation: t.explanation,
          })),
          hintLevel1,
          hintLevel2,
        },
        null,
        2
      );
    }

    if (lc.kind === 'carroll') {
      return JSON.stringify(
        {
          ...baseStructured,
          level,
          row0: lc.rowHeaders[0]?.label || '',
          row1: lc.rowHeaders[1]?.label || '',
          col0: lc.colHeaders[0]?.label || '',
          col1: lc.colHeaders[1]?.label || '',
          items: lc.items.map((it) => ({
            id: it.id,
            label: it.label,
            targetCell: it.targetCell,
          })),
          hintLevel1,
          hintLevel2,
        },
        null,
        2
      );
    }
  }

  return JSON.stringify(
    {
      ...baseStructured,
      componente: item?.componenteLabel || 'Actividad personalizada',
      nivel: item?.nivel || dificultad,
      competenciaLomloe: item?.competenciaLomloe || 'Personalizada docente',
    },
    null,
    2
  );
}

const CUSTOM_MODULE_LABELS: Record<CustomActivityModule, string> = {
  gimnasio: 'Gimnasio',
  maestro: 'Maestro / IDEAL',
  flash: 'Cálculo Flash',
  salon: 'Salón y Lógica',
  manipulativos: 'Manipulativos CPA',
  oido_maestro: 'Oído Maestro',
};

function extractLocalizedContentFromActivity(
  act: CustomActivityItem,
  lang: SupportedLang
): LocalizedActivityContent {
  const refLang = act.referenceLanguage || act.language || 'es';
  if (lang === refLang) {
    const base: LocalizedActivityContent = {
      title: act.title || '',
      description: act.description || '',
    };
    if (act.module === 'maestro') {
      const p = act.payload as CustomMaestroPayload;
      base.prompt = p.prompt || '';
      if (p.format === 'multiple_choice' || !p.format) {
        base.options = Array.isArray(p.options) ? [...p.options] : [];
      } else if (p.format === 'ordering') {
        base.orderingItems = Array.isArray(p.orderingItems) ? [...p.orderingItems] : [];
        base.orderingDirection = p.orderingDirection || '';
      } else if (p.format === 'numeric_input') {
        base.unit = p.unit || '';
      }
      base.hint = p.hint || '';
      base.explanation = p.explanation || '';
    } else if (act.module === 'gimnasio') {
      const p = act.payload as CustomGimnasioPayload;
      base.hint = p.hint || '';
    } else if (act.module === 'flash') {
      const p = act.payload as CustomFlashPayload;
      base.hint = p.hint || '';
    } else if (act.module === 'salon') {
      const p = act.payload as CustomSalonPayload;
      base.prompt = p.prompt || '';
      if (p.template === 'venn_carroll') {
        base.setLabels = p.setLabels ? [p.setLabels[0] || '', p.setLabels[1] || ''] : ['', ''];
      }
      base.hint = p.hint || '';
    } else if (act.module === 'manipulativos') {
      const p = act.payload as CustomManipulativosPayload;
      base.prompt = p.prompt || '';
      base.unit = p.unit || '';
      base.hint = p.hint || '';
      base.explanation = p.explanation || '';
    } else if (act.module === 'oido_maestro') {
      const p = act.payload as CustomOidoMaestroPayload;
      base.ttsText = p.ttsText || '';
      base.hint = p.hint || '';
      base.questions = Array.isArray(p.questions)
        ? p.questions.map((q) => ({
            prompt: q.prompt || '',
            options: Array.isArray(q.options) ? [...q.options] : [],
            explanation: q.explanation || '',
          }))
        : [];
    }
    return base;
  }

  const refContent = extractLocalizedContentFromActivity(act, refLang);
  const existing = act.translations?.[lang];
  if (!existing) {
    return {
      title: '',
      description: '',
      ...(refContent.prompt !== undefined ? { prompt: '' } : {}),
      ...(refContent.options ? { options: refContent.options.map(() => '') } : {}),
      ...(refContent.orderingItems ? { orderingItems: refContent.orderingItems.map(() => '') } : {}),
      ...(refContent.orderingDirection !== undefined ? { orderingDirection: '' } : {}),
      ...(refContent.unit !== undefined ? { unit: '' } : {}),
      ...(refContent.hint !== undefined ? { hint: '' } : {}),
      ...(refContent.explanation !== undefined ? { explanation: '' } : {}),
      ...(refContent.ttsText !== undefined ? { ttsText: '' } : {}),
      ...(refContent.setLabels ? { setLabels: ['', ''] as [string, string] } : {}),
      ...(refContent.questions
        ? {
            questions: refContent.questions.map((q) => ({
              prompt: '',
              options: q.options.map(() => ''),
              explanation: '',
            })),
          }
        : {}),
    };
  }

  return {
    title: existing.title || '',
    description: existing.description || '',
    ...(refContent.prompt !== undefined ? { prompt: existing.prompt ?? '' } : {}),
    ...(refContent.options
      ? {
          options: refContent.options.map((_, i) => existing.options?.[i] ?? ''),
        }
      : {}),
    ...(refContent.orderingItems
      ? {
          orderingItems: refContent.orderingItems.map(
            (_, i) => existing.orderingItems?.[i] ?? ''
          ),
        }
      : {}),
    ...(refContent.orderingDirection !== undefined
      ? { orderingDirection: existing.orderingDirection ?? '' }
      : {}),
    ...(refContent.unit !== undefined ? { unit: existing.unit ?? '' } : {}),
    ...(refContent.hint !== undefined ? { hint: existing.hint ?? '' } : {}),
    ...(refContent.explanation !== undefined ? { explanation: existing.explanation ?? '' } : {}),
    ...(refContent.ttsText !== undefined ? { ttsText: existing.ttsText ?? '' } : {}),
    ...(refContent.setLabels
      ? {
          setLabels: [
            existing.setLabels?.[0] ?? '',
            existing.setLabels?.[1] ?? '',
          ] as [string, string],
        }
      : {}),
    ...(refContent.questions
      ? {
          questions: refContent.questions.map((q, idx) => ({
            prompt: existing.questions?.[idx]?.prompt ?? '',
            options: q.options.map((_, oi) => existing.questions?.[idx]?.options?.[oi] ?? ''),
            explanation: existing.questions?.[idx]?.explanation ?? '',
          })),
        }
      : {}),
    aiSuggested: existing.aiSuggested,
  };
}

export const PropuestasCurricularesView: React.FC<PropuestasCurricularesViewProps> = ({
  currentUser,
  onLaunchTab,
}) => {
  const { locale: appLocale, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();

  const normalizedAppLocale: SupportedContentLocale =
    appLocale === 'ca' || appLocale === 'eu' || appLocale === 'gl' ? appLocale : 'es';

  const { activityPatches, refresh: refreshActivityPatches } = useActivityPatches();
  const { customActivities, refresh: refreshCustomActivities } = useCustomActivities(
    undefined,
    undefined,
    false
  );

  const isTranslator = currentUser.rol === 'translator';
  const translatorLangs = useMemo<SupportedLang[]>(() => {
    const raw = Array.isArray(currentUser.assignedLanguages)
      ? currentUser.assignedLanguages
      : [];
    return raw.filter(
      (l): l is SupportedLang => l === 'es' || l === 'ca' || l === 'eu' || l === 'gl'
    );
  }, [currentUser.assignedLanguages]);

  const [proposals, setProposals] = useState<CurriculumProposal[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Vista principal vs seguimiento vs matriz global de traducciones
  const [viewMode, setViewMode] = useState<'catalogo' | 'seguimiento' | 'traducciones'>(
    currentUser.rol === 'translator' ? 'traducciones' : 'catalogo'
  );

  // Filtros de matriz global de traducciones
  const [matrixModuleFilter, setMatrixModuleFilter] = useState<CustomActivityModule | 'todos'>('todos');
  const [matrixLangPendingFilter, setMatrixLangPendingFilter] = useState<SupportedLang | 'all'>('all');
  const [matrixOnlyPending, setMatrixOnlyPending] = useState<boolean>(false);
  const [matrixMissingEsBridgeOnly, setMatrixMissingEsBridgeOnly] = useState<boolean>(false);

  // Editor paralelo de traducciones
  const [translationEditorTarget, setTranslationEditorTarget] = useState<{
    activity: CustomActivityItem;
    targetLang: SupportedLang;
  } | null>(null);
  const [sideSourceLang, setSideSourceLang] = useState<SupportedLang>('es');
  const [sideDraft, setSideDraft] = useState<LocalizedActivityContent>({
    title: '',
    description: '',
  });
  const [sideAiLoading, setSideAiLoading] = useState(false);
  const [sideSaving, setSideSaving] = useState(false);
  const [sideError, setSideError] = useState<string | null>(null);
  const [sideFeedback, setSideFeedback] = useState<string | null>(null);

  // Paso 1: 3 controles limpios
  const [curso, setCurso] = useState<string>(
    CURSOS_DISPONIBLES.includes(currentUser.curso || '') ? String(currentUser.curso) : '3º Primaria'
  );
  const [moduloFiltro, setModuloFiltro] = useState<MathProposalModuleId | 'todos'>('todos');
  const [busqueda, setBusqueda] = useState<string>('');

  // Paso 3: Panel lateral enfocado (modo crear o editar)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unifiedModalOpen, setUnifiedModalOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'crear' | 'editar'>('editar');
  const [selectedActivity, setSelectedActivity] = useState<MathActivityCatalogItem | null>(null);
  const [drawerTab, setDrawerTab] = useState<'editar' | 'vista_previa'>('editar');

  // Campos estructurados del formulario completo
  const [formTitle, setFormTitle] = useState('');
  const [formCurso, setFormCurso] = useState<string>('3º Primaria');
  const [formModulo, setFormModulo] = useState<MathProposalModuleId>('oido_maestro');
  const [formLocale, setFormLocale] = useState<SupportedContentLocale>(normalizedAppLocale);
  const [formDificultad, setFormDificultad] = useState<MathProposalDifficulty>('intermedio');
  const [formPrompt, setFormPrompt] = useState('');
  const [formResponseFormat, setFormResponseFormat] =
    useState<ResponseFormatType>('multiple_choice');
  const [formOptions, setFormOptions] = useState<string[]>(['', '', '']);
  const [formCorrectIndex, setFormCorrectIndex] = useState<number | null>(0);
  const [formExactValue, setFormExactValue] = useState<string>('');
  const [formTolerance, setFormTolerance] = useState<string>('');
  const [formUnit, setFormUnit] = useState<string>('');
  const [formBooleanValue, setFormBooleanValue] = useState<boolean | null>(true);
  const [formOrderingItems, setFormOrderingItems] = useState<string[]>(['', '', '']);
  const [formOrderingDirection, setFormOrderingDirection] = useState<string>('');
  const [formHint, setFormHint] = useState('');
  const [formExplanation, setFormExplanation] = useState('');
  const [formNotas, setFormNotas] = useState('');
  const [formWorkModelId, setFormWorkModelId] = useState<string>(WORK_MODEL_NONE_ID);
  const [formWorkModelNote, setFormWorkModelNote] = useState<string>('');

  // Estado interactivo de "Vista previa como alumno"
  const [previewSelectedOpt, setPreviewSelectedOpt] = useState<number | null>(null);
  const [previewShowHint, setPreviewShowHint] = useState<boolean>(false);

  // Modo específico "Misión de cálculo parametrizada" para crear misiones de Gimnasio
  const [gimCreateMode, setGimCreateMode] = useState<'parametrica' | 'multiple_choice'>('parametrica');
  const [gimOperation, setGimOperation] = useState<GimnasioOperationType>('division');
  const [gimDivMin, setGimDivMin] = useState<number>(10);
  const [gimDivMax, setGimDivMax] = useState<number>(99);
  const [gimDsrMin, setGimDsrMin] = useState<number>(1.2);
  const [gimDsrMax, setGimDsrMax] = useState<number>(6.5);
  const [gimDividendDec, setGimDividendDec] = useState<0 | 1 | 2>(1);
  const [gimDivisorDec, setGimDivisorDec] = useState<0 | 1 | 2>(1);
  const [gimRoundTo, setGimRoundTo] = useState<0 | 1 | 2>(2);
  const [gimSampleExamples, setGimSampleExamples] = useState<GimnasioChallenge[]>([]);

  const isSuperAdmin =
    currentUser.rol === 'super_admin' ||
    currentUser.rol === 'superadmin' ||
    isSuperAdminEmail(currentUser.email) ||
    currentUser.rol === 'responsable_institucion' ||
    currentUser.rol === 'coordinador_etapa';

  const isColaboradorStaff = bridge?.isGoverned
    ? bridge.canAccessProposals(currentUser)
    : Boolean(currentUser.esColaborador || currentUser.permitirProponerMejoras || isSuperAdmin);

  const isColaboradorHabilitado = isColaboradorStaff || isTranslator;
  const canCreateActivities = !isTranslator && isColaboradorStaff;
  const canEditActivePatchLocale = isTranslator
    ? translatorLangs.includes(formLocale)
    : isColaboradorStaff;
  const canViewTranslationMatrix = isSuperAdmin || isTranslator;

  useEffect(() => {
    if (isTranslator && viewMode === 'seguimiento') {
      setViewMode('traducciones');
    }
    if (!canViewTranslationMatrix && viewMode === 'traducciones') {
      setViewMode('catalogo');
    }
  }, [isTranslator, canViewTranslationMatrix, viewMode]);

  const showFeedback = useCallback((type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      window.setTimeout(() => {
        setFeedback((prev) => (prev?.text === text ? null : prev));
      }, 5000);
    }
  }, []);

  const fetchProposals = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/curriculum-proposals');
      const data = await res.json();
      if (data?.success && Array.isArray(data.proposals)) {
        setProposals(data.proposals);
      }
    } catch (e) {
      console.error('Error fetching proposals:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals, currentUser.id]);

  // Cerrar panel lateral o editor paralelo con Escape
  useEffect(() => {
    if (!drawerOpen && !translationEditorTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (translationEditorTarget) setTranslationEditorTarget(null);
        else setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, translationEditorTarget]);

  // Resetear respuesta seleccionada cuando cambia el contenido o la pestaña de vista previa
  useEffect(() => {
    setPreviewSelectedOpt(null);
    setPreviewShowHint(false);
  }, [drawerTab, formPrompt, formResponseFormat, formOptions.length, formOrderingItems.length, selectedActivity?.id, editorMode]);

  // Actividades reales de Matemáticas + parches aislados por idioma
  const actividadesCatalogo = useMemo(
    () => getMathCatalogActivities(curso, moduloFiltro, appLocale, proposals, activityPatches),
    [curso, moduloFiltro, appLocale, proposals, activityPatches]
  );

  // Filtrado por buscador rápido
  const actividadesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return actividadesCatalogo;
    return actividadesCatalogo.filter(
      (item) =>
        item.titulo.toLowerCase().includes(q) ||
        item.subtitulo.toLowerCase().includes(q) ||
        item.competenciaLomloe.toLowerCase().includes(q) ||
        item.nivel.toLowerCase().includes(q) ||
        item.componenteLabel.toLowerCase().includes(q) ||
        item.moduloNombre.toLowerCase().includes(q)
    );
  }, [actividadesCatalogo, busqueda]);

  const proposalsSummaryById = useMemo(() => {
    const map = new Map<
      string,
      {
        activeProposal: CurriculumProposal | null;
        pendingProposal: CurriculumProposal | null;
        hasLocalePatch: boolean;
      }
    >();
    actividadesCatalogo.forEach((item) => {
      const info = getProposalsForActivity(item, proposals, normalizedAppLocale);
      const hasLocalePatch = Boolean(activityPatches[item.id]?.[normalizedAppLocale]);
      map.set(item.id, {
        activeProposal: info.activeProposal,
        pendingProposal: info.pendingProposal,
        hasLocalePatch,
      });
    });
    return map;
  }, [actividadesCatalogo, proposals, activityPatches, normalizedAppLocale]);

  const activasCount = useMemo(() => {
    let count = 0;
    proposalsSummaryById.forEach((v) => {
      if (v.activeProposal || v.hasLocalePatch) count += 1;
    });
    return count;
  }, [proposalsSummaryById]);

  const pendientesRevision = useMemo(
    () =>
      proposals.filter(
        (p) => p.estado === 'pendiente_revision' || p.estado === 'pendiente_ia'
      ),
    [proposals]
  );

  const misPropuestas = useMemo(
    () =>
      isSuperAdmin
        ? proposals
        : proposals.filter((p) => p.docenteId === currentUser.id),
    [proposals, isSuperAdmin, currentUser.id]
  );

  // Datos y métricas para la matriz "Estado Global de Traducciones"
  const visibleMatrixLangs = useMemo(
    () =>
      isTranslator
        ? LOCALE_OPTIONS.filter((l) => translatorLangs.includes(l.id))
        : LOCALE_OPTIONS,
    [isTranslator, translatorLangs]
  );

  const globalCustomActivities = useMemo(
    () =>
      customActivities
        .map(normalizeCustomActivityClient)
        .filter((a) => a.scope === 'global'),
    [customActivities]
  );

  const pendingCountsByLang = useMemo(() => {
    const counts: Record<SupportedLang, number> = { es: 0, ca: 0, eu: 0, gl: 0 };
    globalCustomActivities.forEach((act) => {
      const refLang = act.referenceLanguage || 'es';
      (['es', 'ca', 'eu', 'gl'] as SupportedLang[]).forEach((l) => {
        if (l === refLang) return;
        const st = act.translationStatus?.[l] || 'missing';
        if (st !== 'published') counts[l] += 1;
      });
    });
    return counts;
  }, [globalCustomActivities]);

  const totalPendingVisibleCount = useMemo(
    () =>
      visibleMatrixLangs.reduce(
        (sum, l) => sum + (pendingCountsByLang[l.id] || 0),
        0
      ),
    [visibleMatrixLangs, pendingCountsByLang]
  );

  const filteredGlobalActivities = useMemo(() => {
    return globalCustomActivities.filter((act) => {
      if (matrixModuleFilter !== 'todos' && act.module !== matrixModuleFilter) {
        return false;
      }
      const refLang = act.referenceLanguage || 'es';
      if (matrixMissingEsBridgeOnly) {
        const hasEsBridge =
          refLang === 'es' ||
          Boolean(act.translations?.es?.title) ||
          act.translationStatus?.es === 'published';
        if (hasEsBridge) return false;
      }
      if (matrixLangPendingFilter !== 'all') {
        if (refLang === matrixLangPendingFilter) return false;
        const st = act.translationStatus?.[matrixLangPendingFilter] || 'missing';
        if (st === 'published') return false;
      }
      if (matrixOnlyPending) {
        const hasAnyPending = visibleMatrixLangs.some((l) => {
          if (l.id === refLang) return false;
          const st = act.translationStatus?.[l.id] || 'missing';
          return st !== 'published';
        });
        if (!hasAnyPending) return false;
      }
      return true;
    });
  }, [
    globalCustomActivities,
    matrixModuleFilter,
    matrixMissingEsBridgeOnly,
    matrixLangPendingFilter,
    matrixOnlyPending,
    visibleMatrixLangs,
  ]);

  const loadCatalogItemLanguageFields = useCallback(
    (item: MathActivityCatalogItem, lang: SupportedContentLocale, useBaselineOnly = false) => {
      const baselineList = getMathCatalogActivities(item.curso, item.moduloId, lang);
      const baseItem = baselineList.find((x) => x.id === item.id) || item;

      const localePatch: ActivityLocalePatch | undefined = useBaselineOnly
        ? undefined
        : activityPatches[item.id]?.[lang];

      const { activeProposal, pendingProposal } = useBaselineOnly
        ? { activeProposal: null, pendingProposal: null }
        : getProposalsForActivity(baseItem, proposals, lang);

      setFormTitle(localePatch?.title || baseItem.titulo);
      setFormCurso(baseItem.curso);
      setFormModulo(baseItem.moduloId);
      setFormLocale(lang);

      if (localePatch) {
        setFormDificultad(localePatch.dificultad || baseItem.dificultadOriginal);
        setFormPrompt(localePatch.prompt || baseItem.enunciadoOriginal);
        const rf = localePatch.responseFormat;
        if (rf?.format === 'numeric_input') {
          setFormResponseFormat('numeric_input');
          setFormExactValue(String(rf.exactValue));
          setFormTolerance(rf.tolerance !== undefined ? String(rf.tolerance) : '');
          setFormUnit(rf.unit || '');
          setFormBooleanValue(true);
          setFormOrderingItems(['', '', '']);
          setFormOrderingDirection('');
          setFormOptions(
            localePatch.options && localePatch.options.length >= MIN_OPTIONS
              ? [...localePatch.options]
              : baseItem.opcionesOriginales.length >= MIN_OPTIONS
              ? [...baseItem.opcionesOriginales]
              : ['', '']
          );
          setFormCorrectIndex(0);
        } else if (rf?.format === 'boolean') {
          setFormResponseFormat('boolean');
          setFormBooleanValue(rf.isTrue);
          setFormExactValue('');
          setFormTolerance('');
          setFormUnit('');
          setFormOrderingItems(['', '', '']);
          setFormOrderingDirection('');
          setFormOptions(['Verdadero', 'Falso']);
          setFormCorrectIndex(rf.isTrue ? 0 : 1);
        } else if (rf?.format === 'ordering') {
          setFormResponseFormat('ordering');
          setFormOrderingItems(rf.items.length >= MIN_OPTIONS ? [...rf.items] : ['', '']);
          setFormOrderingDirection(rf.directionLabel || '');
          setFormExactValue('');
          setFormTolerance('');
          setFormUnit('');
          setFormBooleanValue(true);
          setFormOptions(
            localePatch.options && localePatch.options.length >= MIN_OPTIONS
              ? [...localePatch.options]
              : ['', '']
          );
          setFormCorrectIndex(0);
        } else {
          const opts =
            localePatch.options && localePatch.options.length >= MIN_OPTIONS
              ? [...localePatch.options]
              : baseItem.opcionesOriginales.length >= MIN_OPTIONS
              ? [...baseItem.opcionesOriginales]
              : ['', ''];
          const cIdx =
            typeof localePatch.correctIndex === 'number' &&
            localePatch.correctIndex >= 0 &&
            localePatch.correctIndex < opts.length
              ? localePatch.correctIndex
              : baseItem.correctaIndexOriginal >= 0 && baseItem.correctaIndexOriginal < opts.length
              ? baseItem.correctaIndexOriginal
              : 0;
          setFormResponseFormat('multiple_choice');
          setFormOptions(opts);
          setFormCorrectIndex(cIdx);
          setFormExactValue('');
          setFormTolerance('');
          setFormUnit('');
          setFormBooleanValue(true);
          setFormOrderingItems(['', '', '']);
          setFormOrderingDirection('');
        }
        setFormHint(localePatch.hint ?? (baseItem.pistasOriginales[0] || ''));
        setFormExplanation(localePatch.explanation ?? (baseItem.explicacionOriginal || ''));
        setFormNotas(localePatch.notasPedagogicas || '');
        setFormWorkModelId(localePatch.workModel?.id || baseItem.workModel?.id || WORK_MODEL_NONE_ID);
        setFormWorkModelNote(localePatch.workModel?.teacherNote || baseItem.workModel?.teacherNote || '');
        return;
      }

      const seed = extractActivityPayload(activeProposal || pendingProposal, baseItem, lang);
      setFormTitle(seed.title || baseItem.titulo);
      setFormDificultad(seed.dificultad);
      setFormPrompt(seed.prompt);

      const rf = seed.responseFormat;
      if (rf?.format === 'numeric_input') {
        setFormResponseFormat('numeric_input');
        setFormExactValue(String(rf.exactValue));
        setFormTolerance(rf.tolerance !== undefined ? String(rf.tolerance) : '');
        setFormUnit(rf.unit || '');
        setFormBooleanValue(true);
        setFormOrderingItems(['', '', '']);
        setFormOrderingDirection('');
        setFormOptions(seed.options.length >= MIN_OPTIONS ? [...seed.options] : ['', '']);
        setFormCorrectIndex(0);
      } else if (rf?.format === 'boolean') {
        setFormResponseFormat('boolean');
        setFormBooleanValue(rf.isTrue);
        setFormExactValue('');
        setFormTolerance('');
        setFormUnit('');
        setFormOrderingItems(['', '', '']);
        setFormOrderingDirection('');
        setFormOptions(['Verdadero', 'Falso']);
        setFormCorrectIndex(rf.isTrue ? 0 : 1);
      } else if (rf?.format === 'ordering') {
        setFormResponseFormat('ordering');
        setFormOrderingItems(rf.items.length >= MIN_OPTIONS ? [...rf.items] : ['', '']);
        setFormOrderingDirection(rf.directionLabel || '');
        setFormExactValue('');
        setFormTolerance('');
        setFormUnit('');
        setFormBooleanValue(true);
        setFormOptions(seed.options.length >= MIN_OPTIONS ? [...seed.options] : ['', '']);
        setFormCorrectIndex(0);
      } else {
        setFormResponseFormat('multiple_choice');
        setFormOptions(seed.options.length >= MIN_OPTIONS ? [...seed.options] : ['', '']);
        setFormCorrectIndex(
          seed.correctIndex >= 0 && seed.correctIndex < Math.max(MIN_OPTIONS, seed.options.length)
            ? seed.correctIndex
            : 0
        );
        setFormExactValue('');
        setFormTolerance('');
        setFormUnit('');
        setFormBooleanValue(true);
        setFormOrderingItems(['', '', '']);
        setFormOrderingDirection('');
      }

      setFormHint(seed.hint || '');
      setFormExplanation(seed.explanation || '');
      setFormNotas(activeProposal || pendingProposal ? seed.notasPedagogicas : '');
      setFormWorkModelId(seed.workModel?.id || WORK_MODEL_NONE_ID);
      setFormWorkModelNote(seed.workModel?.teacherNote || '');
    },
    [activityPatches, proposals]
  );

  const openSideBySideEditor = (actRaw: CustomActivityItem, targetLang: SupportedLang) => {
    const act = normalizeCustomActivityClient(actRaw);
    const refLang = act.referenceLanguage || 'es';
    if (targetLang === refLang) return;
    if (isTranslator && !translatorLangs.includes(targetLang)) return;

    gameAudio.playPop();
    const hasEsBridge = refLang !== 'es' && Boolean(act.translations?.es?.title);
    const defaultSrc: SupportedLang = hasEsBridge && targetLang !== 'es' ? 'es' : refLang;

    setTranslationEditorTarget({ activity: act, targetLang });
    setSideSourceLang(defaultSrc);
    setSideDraft(extractLocalizedContentFromActivity(act, targetLang));
    setSideError(null);
    setSideFeedback(null);
  };

  const handleRequestAiSideDraft = async () => {
    if (!translationEditorTarget) return;
    const { activity, targetLang } = translationEditorTarget;
    const sourceContent = extractLocalizedContentFromActivity(activity, sideSourceLang);
    if (!sourceContent.title?.trim()) {
      setSideError('El texto fuente seleccionado no tiene contenido suficiente para traducir.');
      return;
    }
    setSideAiLoading(true);
    setSideError(null);
    setSideFeedback(null);
    const res = await requestAiBridgeDraft({
      sourceLang: sideSourceLang,
      targetLang,
      grade: activity.grade,
      module: activity.module,
      sourceContent,
    });
    setSideAiLoading(false);
    if (res.success && res.draft) {
      setSideDraft({ ...res.draft, aiSuggested: true });
      gameAudio.playSuccess();
    } else {
      setSideError(res.error || 'No se pudo generar el borrador con IA.');
    }
  };

  const handleSaveSideTranslation = async (status: 'draft' | 'published') => {
    if (!translationEditorTarget) return;
    const { activity, targetLang } = translationEditorTarget;
    if (!sideDraft.title?.trim()) {
      setSideError('El título traducido no puede estar vacío.');
      return;
    }
    setSideSaving(true);
    setSideError(null);
    setSideFeedback(null);
    const res = await saveCustomActivityTranslationRemote(
      activity.id,
      targetLang,
      sideDraft,
      status
    );
    setSideSaving(false);
    if (!res.success) {
      setSideError(res.error || 'No se pudo guardar la traducción.');
      return;
    }
    await refreshCustomActivities();
    gameAudio.playSuccess();
    if (status === 'published') {
      setTranslationEditorTarget(null);
      showFeedback(
        'success',
        `Traducción a ${targetLang.toUpperCase()} publicada y activada para esa lengua.`
      );
    } else {
      setSideFeedback(`Borrador en ${targetLang.toUpperCase()} guardado correctamente.`);
      if (res.activity) {
        setTranslationEditorTarget({
          activity: normalizeCustomActivityClient(res.activity),
          targetLang,
        });
      }
    }
  };

  const abrirCrearNuevaActividad = () => {
    if (!canCreateActivities) return;
    gameAudio.playPop();
    setEditorMode('crear');
    setSelectedActivity(null);
    setFormTitle('');
    setFormCurso(curso);
    setFormModulo(moduloFiltro === 'todos' ? 'oido_maestro' : moduloFiltro);
    setFormLocale(normalizedAppLocale);
    setFormDificultad('intermedio');
    setFormPrompt('');
    setFormResponseFormat('multiple_choice');
    setFormOptions(['', '', '']);
    setFormCorrectIndex(0);
    setFormExactValue('');
    setFormTolerance('');
    setFormUnit('');
    setFormBooleanValue(true);
    setFormOrderingItems(['', '', '']);
    setFormOrderingDirection('');
    setFormHint('');
    setFormExplanation('');
    setFormNotas('');
    setFormWorkModelId(WORK_MODEL_NONE_ID);
    setFormWorkModelNote('');
    setGimCreateMode('parametrica');
    setGimOperation('division');
    setGimDivMin(10);
    setGimDivMax(99);
    setGimDsrMin(1.2);
    setGimDsrMax(6.5);
    setGimDividendDec(1);
    setGimDivisorDec(1);
    setGimRoundTo(2);
    setGimSampleExamples([]);
    setDrawerTab('editar');
    setFeedback(null);
    setDrawerOpen(true);
  };

  const abrirEditorActividad = (
    item: MathActivityCatalogItem,
    initialTab: 'editar' | 'vista_previa' = 'editar'
  ) => {
    gameAudio.playPop();
    const initialLang: SupportedContentLocale =
      isTranslator && translatorLangs.length > 0 && !translatorLangs.includes(normalizedAppLocale)
        ? translatorLangs[0]
        : normalizedAppLocale;

    setEditorMode('editar');
    setSelectedActivity(item);
    loadCatalogItemLanguageFields(item, initialLang, false);
    setDrawerTab(initialTab);
    setFeedback(null);
    setDrawerOpen(true);
  };

  const restaurarOriginalEnFormulario = async () => {
    if (!selectedActivity || !canEditActivePatchLocale) return;
    gameAudio.playPop();
    setSubmitting(true);
    const res = await deleteActivityPatchRemote(selectedActivity.id, formLocale);
    setSubmitting(false);
    if (!res.success) {
      showFeedback('error', res.error || 'No se pudo restaurar este idioma.');
      return;
    }
    await refreshActivityPatches();
    notifyCurriculumProposalsUpdated();
    loadCatalogItemLanguageFields(selectedActivity, formLocale, true);
    gameAudio.playSuccess();
    showFeedback(
      'success',
      `Idioma ${formLocale.toUpperCase()} restaurado a su versión original sin afectar a los demás idiomas.`
    );
  };

  // Gestión de opciones Multiple Choice (añadir, eliminar, reordenar manteniendo correctIndex)
  const handleAddOption = () => {
    if (formOptions.length >= MAX_OPTIONS) return;
    gameAudio.playPop();
    setFormOptions((prev) => [...prev, '']);
  };

  const handleRemoveOption = (idx: number) => {
    if (formOptions.length <= MIN_OPTIONS) return;
    gameAudio.playPop();
    setFormOptions((prev) => prev.filter((_, i) => i !== idx));
    setFormCorrectIndex((prev) => {
      if (prev === null) return null;
      if (prev === idx) return null;
      if (prev > idx) return prev - 1;
      return prev;
    });
  };

  const handleMoveOption = (idx: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= formOptions.length) return;
    gameAudio.playPop();
    setFormOptions((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
    setFormCorrectIndex((prev) => {
      if (prev === idx) return target;
      if (prev === target) return idx;
      return prev;
    });
  };

  // Gestión de elementos para formato "Ordenar / Clasificar" (orden correcto)
  const handleAddOrderItem = () => {
    if (formOrderingItems.length >= MAX_ORDER_ITEMS) return;
    gameAudio.playPop();
    setFormOrderingItems((prev) => [...prev, '']);
  };

  const handleRemoveOrderItem = (idx: number) => {
    if (formOrderingItems.length <= MIN_OPTIONS) return;
    gameAudio.playPop();
    setFormOrderingItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMoveOrderItem = (idx: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= formOrderingItems.length) return;
    gameAudio.playPop();
    setFormOrderingItems((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleGuardarPropuesta = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isColaboradorHabilitado) {
      showFeedback(
        'error',
        'Tu cuenta puede explorar y previsualizar actividades, pero no tiene habilitado el envío de propuestas.'
      );
      return;
    }

    if (!formTitle.trim()) {
      showFeedback('error', 'Indica un título claro para la actividad.');
      return;
    }

    const isParametricGimnasio =
      editorMode === 'crear' && formModulo === 'gimnasio' && gimCreateMode === 'parametrica';

    let validatedResponseFormat: ResponseFormatPayload | undefined;

    if (isParametricGimnasio) {
      if (gimDivMin <= 0 || gimDivMax < gimDivMin) {
        showFeedback('error', 'Revisa el rango mínimo y máximo del dividendo / operando A.');
        return;
      }
      if (gimDsrMin <= 0 || gimDsrMax < gimDsrMin) {
        showFeedback('error', 'Revisa el rango mínimo y máximo del divisor / operando B.');
        return;
      }
    } else {
      if (!formPrompt.trim()) {
        showFeedback('error', 'Escribe el enunciado o pregunta del problema.');
        return;
      }

      if (formResponseFormat === 'multiple_choice') {
        const cleanedOpts: string[] = [];
        let remappedCorrect = -1;
        formOptions.forEach((opt, idx) => {
          const t = opt.trim();
          if (!t) return;
          if (idx === formCorrectIndex) remappedCorrect = cleanedOpts.length;
          cleanedOpts.push(t);
        });

        if (cleanedOpts.length < MIN_OPTIONS) {
          showFeedback(
            'error',
            'Debes rellenar al menos 2 opciones de respuesta antes de guardar.'
          );
          return;
        }
        if (remappedCorrect < 0) {
          showFeedback(
            'error',
            'Marca una de las opciones rellenas como respuesta correcta.'
          );
          return;
        }
        validatedResponseFormat = {
          format: 'multiple_choice',
          options: cleanedOpts,
          correctIndex: remappedCorrect,
        };
      } else if (formResponseFormat === 'numeric_input') {
        const exact = parseLocaleNumber(formExactValue);
        if (exact === null) {
          showFeedback('error', 'Introduce un número válido en la respuesta numérica exacta.');
          return;
        }
        const tolRaw = formTolerance.trim();
        let tolerance: number | undefined;
        if (tolRaw) {
          const tolParsed = parseLocaleNumber(tolRaw);
          if (tolParsed === null || tolParsed < 0) {
            showFeedback('error', 'La tolerancia decimal debe ser un número mayor o igual a 0.');
            return;
          }
          tolerance = tolParsed;
        }
        validatedResponseFormat = {
          format: 'numeric_input',
          exactValue: exact,
          ...(tolerance !== undefined ? { tolerance } : {}),
          ...(formUnit.trim() ? { unit: formUnit.trim() } : {}),
        };
      } else if (formResponseFormat === 'boolean') {
        if (formBooleanValue === null) {
          showFeedback('error', 'Selecciona si la afirmación es Verdadera o Falsa.');
          return;
        }
        validatedResponseFormat = {
          format: 'boolean',
          isTrue: formBooleanValue,
        };
      } else if (formResponseFormat === 'ordering') {
        const items = formOrderingItems.map((it) => it.trim()).filter(Boolean);
        if (items.length < MIN_OPTIONS) {
          showFeedback('error', 'Añade al menos 2 elementos no vacíos en la lista para ordenar.');
          return;
        }
        validatedResponseFormat = {
          format: 'ordering',
          items,
          ...(formOrderingDirection.trim()
            ? { directionLabel: formOrderingDirection.trim() }
            : {}),
        };
      }
    }

    const justification =
      formNotas.trim() ||
      formExplanation.trim() ||
      (editorMode === 'crear'
        ? 'Nueva actividad creada por el docente.'
        : `Actualización de pregunta (${formResponseFormat}).`);

    try {
      setSubmitting(true);
      setFeedback(null);

      const isCreating = editorMode === 'crear' || !selectedActivity;
      const attachedWorkModel = buildAttachedWorkModel({
        modelId: formWorkModelId,
        moduleId: isCreating ? formModulo : selectedActivity!.moduloId,
        subModuleOrHint: isCreating ? undefined : selectedActivity!.id,
        teacherNote: formWorkModelNote,
      });

      // Modo edición de actividad del catálogo: guardar parche aislado por idioma (sin afectar a los demás idiomas)
      if (!isCreating && selectedActivity) {
        if (!canEditActivePatchLocale) {
          showFeedback(
            'error',
            `No tienes permiso asignado para modificar el idioma ${formLocale.toUpperCase()}.`
          );
          setSubmitting(false);
          return;
        }
        const patch: ActivityLocalePatch = {
          title: formTitle.trim(),
          prompt: formPrompt.trim(),
          options:
            validatedResponseFormat?.format === 'multiple_choice'
              ? validatedResponseFormat.options
              : formOptions.map((o) => o.trim()).filter(Boolean),
          correctIndex:
            validatedResponseFormat?.format === 'multiple_choice'
              ? validatedResponseFormat.correctIndex
              : formCorrectIndex ?? 0,
          responseFormat: validatedResponseFormat,
          hint: formHint.trim(),
          explanation: formExplanation.trim(),
          dificultad: formDificultad,
          notasPedagogicas: formNotas.trim(),
          workModel: attachedWorkModel,
          updatedBy: currentUser.email || currentUser.nombre,
        };
        const res = await saveActivityPatchRemote(selectedActivity.id, formLocale, patch);
        if (!res.success) {
          showFeedback('error', res.error || 'No se pudo guardar la corrección.');
          return;
        }
        await refreshActivityPatches();
        notifyCurriculumProposalsUpdated();
        gameAudio.playSuccess();
        showFeedback(
          'success',
          `Corrección guardada únicamente para ${formLocale.toUpperCase()} (los demás idiomas se mantienen intactos).`
        );
        return;
      }

      if (!canCreateActivities) {
        showFeedback('error', 'Tu perfil no puede crear actividades nuevas.');
        return;
      }

      const targetModuloKey: CurriculumProposal['modulo'] = isCreating
        ? formModulo
        : selectedActivity!.proposalModuloKey;

      const targetGroup = isCreating
        ? formModulo === 'curriculo_maestro'
          ? 'maestro_numero'
          : formModulo === 'oido_maestro'
          ? 'oido_audio'
          : formModulo === 'juegos_logica'
          ? 'card_games_arena'
          : formModulo === 'manipulativos_cpa'
          ? 'detective_casos'
          : 'gimnasio_mision_0'
        : selectedActivity!.grupoCategoria;

      const datosOriginalesJson = !isCreating && selectedActivity
        ? buildProposalJsonPayload({
            item: selectedActivity,
            title: selectedActivity.titulo,
            prompt: selectedActivity.enunciadoOriginal,
            options:
              selectedActivity.opcionesOriginales.length >= MIN_OPTIONS
                ? selectedActivity.opcionesOriginales
                : [],
            correctIndex: selectedActivity.correctaIndexOriginal,
            hint: selectedActivity.pistasOriginales[0] || '',
            explanation: selectedActivity.explicacionOriginal || '',
            dificultad: selectedActivity.dificultadOriginal,
            locale: formLocale,
            notasPedagogicas: selectedActivity.notasPedagogicasOriginales,
          })
        : undefined;

      const customMissionId = isParametricGimnasio
        ? `gim_custom_${Date.now()}_${Math.floor(Math.random() * 1000)}`
        : undefined;

      const customParams: GimnasioCustomMissionParams | undefined = isParametricGimnasio
        ? {
            operation: gimOperation,
            dividendRange: [Number(gimDivMin) || 10, Math.max(Number(gimDivMin) || 10, Number(gimDivMax) || 99)],
            divisorRange: [Number(gimDsrMin) || 1, Math.max(Number(gimDsrMin) || 1, Number(gimDsrMax) || 10)],
            dividendDecimals: gimDividendDec,
            divisorDecimals: gimDivisorDec,
            roundTo: gimRoundTo,
          }
        : undefined;

      const localGimMission: LocalizedGimnasioStep | null =
        isParametricGimnasio && customParams && customMissionId
          ? {
              id: customMissionId,
              curso: formCurso as CursoPrimaria,
              escalon: 9,
              ciclo: resolveCicloForCurso(formCurso as CursoPrimaria),
              manipulativo: resolveManipulativeForOperation(
                customParams.operation,
                customParams.dividendDecimals,
                customParams.divisorDecimals
              ),
              topicIcon:
                customParams.operation === 'division' &&
                (customParams.dividendDecimals > 0 || customParams.divisorDecimals > 0)
                  ? 'lightning'
                  : customParams.operation === 'division'
                  ? 'sort'
                  : customParams.operation === 'multiplicacion'
                  ? 'geometry'
                  : 'blocks',
              competenciaLomloe: `CE.MAT.2 · ${
                customParams.operation === 'division'
                  ? 'División'
                  : customParams.operation === 'multiplicacion'
                  ? 'Multiplicación'
                  : customParams.operation === 'resta'
                  ? 'Resta'
                  : 'Suma'
              } parametrizada`,
              titulo: formTitle.trim(),
              subtitulo:
                formPrompt.trim() ||
                justification ||
                'Misión personalizada creada por el profesor.',
              pistaCpa:
                formHint.trim() ||
                (customParams.divisorDecimals > 0 || customParams.dividendDecimals > 0
                  ? 'Multiplica dividendo y divisor por 10 o 100 para eliminar la coma del divisor.'
                  : 'Opera paso a paso cuidando el valor posicional.'),
              isCustomMission: true,
              customParams,
              workModel: attachedWorkModel,
            }
          : null;

      const datosActividadJson =
        isParametricGimnasio && customParams && customMissionId
          ? JSON.stringify(
              {
                mode: 'gimnasio_parametrico',
                customMissionId,
                customParams,
                title: formTitle.trim(),
                prompt: formPrompt.trim() || justification,
                descripcion: formPrompt.trim() || justification,
                hint: localGimMission?.pistaCpa || '',
                explanation: formExplanation.trim() || justification,
                dificultad: formDificultad,
                locale: formLocale,
                notasPedagogicas: justification,
                workModel: attachedWorkModel,
              },
              null,
              2
            )
          : buildProposalJsonPayload({
              item: isCreating ? null : selectedActivity,
              title: formTitle,
              prompt: formPrompt,
              options: formOptions,
              correctIndex: formCorrectIndex ?? 0,
              responseFormat: validatedResponseFormat,
              hint: formHint,
              explanation: formExplanation,
              dificultad: formDificultad,
              locale: formLocale,
              notasPedagogicas: justification,
              workModel: attachedWorkModel,
            });

      const proposalTipologia = isParametricGimnasio
        ? 'gimnasio_escalon_parametrico'
        : isCreating
        ? formResponseFormat === 'numeric_input'
          ? 'pregunta_numerica_exacta'
          : formResponseFormat === 'boolean'
          ? 'pregunta_verdadero_falso'
          : formResponseFormat === 'ordering'
          ? 'pregunta_ordenar_clasificar'
          : 'pregunta_multiple_choice'
        : selectedActivity!.tipologia;

      const proposalBody = {
        docenteId: currentUser.id,
        docenteNombre: `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim(),
        colegioId: currentUser.colegioId,
        curso: formCurso,
        modulo: targetModuloKey,
        tipoAccion: (isCreating ? 'crear' : 'editar') as 'crear' | 'editar',
        tipologia: proposalTipologia,
        actividadOrigenId: isCreating ? undefined : selectedActivity!.id,
        grupoCategoria: targetGroup,
        tituloActividad: formTitle.trim(),
        descripcionDetallada: justification,
        datosActividadJson,
        datosOriginalesJson,
      };

      // Guardado inmediato en localStorage como respaldo para que aparezca al instante en Gimnasio
      if (localGimMission) {
        saveLocalCustomGimnasioMission(localGimMission);
      }

      let data: { success?: boolean; proposal?: CurriculumProposal; error?: string };
      if (bridge?.isGoverned) {
        data = await bridge.submitProposalToHub(proposalBody);
      } else {
        const res = await fetch('/api/curriculum-proposals', {
          method: 'POST',
          headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(proposalBody),
        });
        data = await res.json();
      }

      if (data.success && data.proposal) {
        const created = data.proposal;
        saveLocalProposalBackup(created.id, {
          title: formTitle.trim(),
          prompt: formPrompt.trim(),
          responseFormat: validatedResponseFormat,
          hint: formHint.trim(),
          explanation: formExplanation.trim(),
          workModel: attachedWorkModel,
          curso: formCurso,
          modulo: targetModuloKey,
        });
        if (localGimMission) {
          saveLocalCustomGimnasioMission({
            ...localGimMission,
            sourceProposalId: created.id,
          });
        }
        setProposals((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
        if (bridge?.mode !== 'portal') {
          await fetchProposals();
        }
        notifyCurriculumProposalsUpdated();
        gameAudio.playSuccess();
        showFeedback(
          'success',
          localGimMission
            ? 'Misión añadida al Gimnasio (disponible de inmediato).'
            : isProposalApproved(created)
            ? isCreating
              ? 'Nueva actividad creada y activada en el módulo.'
              : 'Cambios guardados y aplicados al instante.'
            : isCreating
            ? 'Nueva actividad enviada y pendiente de revisión.'
            : 'Propuesta enviada y pendiente de revisión.'
        );
      } else if (localGimMission) {
        notifyCurriculumProposalsUpdated();
        gameAudio.playSuccess();
        showFeedback(
          'success',
          'Guardada en local en el Gimnasio (el servidor no respondió).'
        );
      } else {
        showFeedback('error', data.error || 'No se pudo guardar la propuesta.');
      }
    } catch (err: any) {
      if (editorMode === 'crear' && formModulo === 'gimnasio' && gimCreateMode === 'parametrica') {
        notifyCurriculumProposalsUpdated();
        gameAudio.playSuccess();
        showFeedback(
          'success',
          'Misión guardada localmente en el Gimnasio (sin conexión con el servidor).'
        );
      } else {
        showFeedback('error', `Error de conexión: ${err?.message || 'inténtalo de nuevo.'}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewProposal = async (id: string, estado: ProposalStatus) => {
    try {
      setSubmitting(true);
      const res = await fetch(`/api/curriculum-proposals/${id}`, {
        method: 'PATCH',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          estado,
          observaciones:
            estado === 'aprobada'
              ? 'Propuesta aprobada desde el panel de Matemáticas.'
              : 'Propuesta rechazada desde el panel de Matemáticas.',
        }),
      });
      const data = await res.json();
      if (data?.success) {
        await fetchProposals();
        notifyCurriculumProposalsUpdated();
        gameAudio.playSuccess();
        showFeedback(
          'success',
          estado === 'aprobada' ? 'Propuesta aprobada y activada.' : 'Propuesta rechazada.'
        );
      } else {
        showFeedback('error', data?.error || 'No se pudo actualizar el estado.');
      }
    } catch (err: any) {
      showFeedback('error', `Error al revisar: ${err?.message || 'inténtalo de nuevo.'}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLaunchActivity = (tab: MathLaunchTabId) => {
    gameAudio.playPop();
    setDrawerOpen(false);
    if (onLaunchTab) {
      onLaunchTab(tab);
    }
  };

  const selectedInfo = useMemo(() => {
    if (!selectedActivity || editorMode === 'crear') return null;
    return getProposalsForActivity(selectedActivity, proposals);
  }, [selectedActivity, proposals, editorMode]);

  // Opciones limpias y ResponseFormatPayload para la vista previa interactiva como alumno
  const previewOptions = useMemo(() => {
    const out: { text: string; isCorrect: boolean }[] = [];
    formOptions.forEach((raw, idx) => {
      const t = raw.trim();
      if (!t) return;
      out.push({ text: t, isCorrect: idx === formCorrectIndex });
    });
    return out;
  }, [formOptions, formCorrectIndex]);

  const filledOptionsCount = previewOptions.length;
  const hasValidCorrectSelection =
    formCorrectIndex !== null &&
    formCorrectIndex >= 0 &&
    formCorrectIndex < formOptions.length &&
    Boolean(formOptions[formCorrectIndex]?.trim());

  const parsedExactNumeric = parseLocaleNumber(formExactValue);
  const parsedTolerance = formTolerance.trim() ? parseLocaleNumber(formTolerance) : 0;
  const hasValidNumeric =
    parsedExactNumeric !== null && parsedTolerance !== null && parsedTolerance >= 0;

  const cleanedOrderingItems = useMemo(
    () => formOrderingItems.map((it) => it.trim()).filter(Boolean),
    [formOrderingItems]
  );

  const isAnswerFormatValid =
    formResponseFormat === 'multiple_choice'
      ? filledOptionsCount >= MIN_OPTIONS && hasValidCorrectSelection
      : formResponseFormat === 'numeric_input'
      ? hasValidNumeric
      : formResponseFormat === 'boolean'
      ? formBooleanValue !== null
      : cleanedOrderingItems.length >= MIN_OPTIONS;

  const previewResponseFormat = useMemo<ResponseFormatPayload | null>(() => {
    if (formResponseFormat === 'multiple_choice') {
      if (previewOptions.length < MIN_OPTIONS) return null;
      const correctIdx = previewOptions.findIndex((o) => o.isCorrect);
      return {
        format: 'multiple_choice',
        options: previewOptions.map((o) => o.text),
        correctIndex: correctIdx >= 0 ? correctIdx : 0,
      };
    }
    if (formResponseFormat === 'numeric_input') {
      if (parsedExactNumeric === null) return null;
      const tol =
        formTolerance.trim() && parsedTolerance !== null && parsedTolerance >= 0
          ? parsedTolerance
          : undefined;
      return {
        format: 'numeric_input',
        exactValue: parsedExactNumeric,
        ...(tol !== undefined ? { tolerance: tol } : {}),
        ...(formUnit.trim() ? { unit: formUnit.trim() } : {}),
      };
    }
    if (formResponseFormat === 'boolean') {
      if (formBooleanValue === null) return null;
      return { format: 'boolean', isTrue: formBooleanValue };
    }
    if (cleanedOrderingItems.length < MIN_OPTIONS) return null;
    return {
      format: 'ordering',
      items: cleanedOrderingItems,
      ...(formOrderingDirection.trim()
        ? { directionLabel: formOrderingDirection.trim() }
        : {}),
    };
  }, [
    formResponseFormat,
    previewOptions,
    parsedExactNumeric,
    parsedTolerance,
    formTolerance,
    formUnit,
    formBooleanValue,
    cleanedOrderingItems,
    formOrderingDirection,
  ]);

  const targetLaunchTab: MathLaunchTabId =
    editorMode === 'crear'
      ? getModuleMetaById(formModulo).targetTab
      : selectedActivity?.targetTab || getModuleMetaById(formModulo).targetTab;

  const targetModuleName =
    editorMode === 'crear'
      ? getModuleMetaById(formModulo).nombre
      : selectedActivity?.moduloNombre || getModuleMetaById(formModulo).nombre;

  const getStatusLabelBadge = (estado: ProposalStatus) => {
    if (estado === 'aprobada' || estado === 'aprobada_ia') {
      return (
        <span
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
            color: 'var(--text-main)',
            border: '1px solid color-mix(in srgb, var(--secondary) 38%, transparent)',
          }}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--secondary)' }} />
          {estado === 'aprobada_ia' ? 'Activa (IA)' : 'Activa'}
        </span>
      );
    }
    if (estado === 'rechazada') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/30 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          Rechazada
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Pendiente
      </span>
    );
  };

  return (
    <div
      className="max-w-7xl mx-auto px-3 sm:px-6 py-5 space-y-5"
      style={{ fontFamily: 'var(--font-display)', color: 'var(--text-main)' }}
    >
      {/* CABECERA COMPACTA */}
      <div className="oculux-cycle-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--primary) 14%, transparent)',
              color: 'var(--primary)',
            }}
          >
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold leading-tight">
              {pick({
                es: 'Propuestas de Mejora y Contenidos Interactivos',
                eu: 'Hobekuntza Proposamenak eta Eduki Interaktiboak',
                ca: 'Propostes de Millora i Continguts Interactius',
                gl: 'Propostas de Mellora e Contidos Interactivos',
              })}
            </h1>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {pick({
                es: 'Crea o edita preguntas completas con opciones múltiples, pistas CPA y retroalimentación al instante.',
                eu: 'Sortu edo editatu galdera osoak aukera anitzekin, CPA pistekin eta berehalako feedbackarekin.',
                ca: 'Crea o edita preguntes completes amb opcions múltiples, pistes CPA i retroalimentació a l’instant.',
                gl: 'Crea ou edita preguntas completas con opcións múltiples, pistas CPA e retroalimentación ao instante.',
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canCreateActivities && (
            <button
              type="button"
              onClick={() => {
                gameAudio.playPop();
                setUnifiedModalOpen(true);
              }}
              className="oculux-cycle-btn px-4 py-2 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
              }}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              Crear nueva actividad
            </button>
          )}

          {/* Selector de vista limpio */}
          <div
            className="inline-flex flex-wrap p-1 rounded-xl shrink-0"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--text-muted) 10%, transparent)',
              border: '1px solid var(--border-card)',
            }}
          >
            {canViewTranslationMatrix && (
              <button
                type="button"
                onClick={() => setViewMode('traducciones')}
                className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                style={
                  viewMode === 'traducciones'
                    ? {
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-main)',
                        boxShadow: 'var(--btn-shadow)',
                      }
                    : { color: 'var(--text-muted)' }
                }
              >
                <Globe className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                <span>Estado Global de Traducciones</span>
                {totalPendingVisibleCount > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[11px] font-bold"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 16%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    {totalPendingVisibleCount}
                  </span>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => setViewMode('catalogo')}
              className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap"
              style={
                viewMode === 'catalogo'
                  ? {
                      backgroundColor: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      boxShadow: 'var(--btn-shadow)',
                    }
                  : { color: 'var(--text-muted)' }
              }
            >
              Catálogo ({actividadesFiltradas.length})
            </button>
            {!isTranslator && (
              <button
                type="button"
                onClick={() => setViewMode('seguimiento')}
                className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5"
                style={
                  viewMode === 'seguimiento'
                    ? {
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-main)',
                        boxShadow: 'var(--btn-shadow)',
                      }
                    : { color: 'var(--text-muted)' }
                }
              >
                <span>{isSuperAdmin ? 'Revisión y propuestas' : 'Mis propuestas'}</span>
                {pendientesRevision.length > 0 && isSuperAdmin && (
                  <span
                    className="px-1.5 py-0.5 rounded text-[11px] font-bold"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 16%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    {pendientesRevision.length}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Aviso global de estado */}
      {feedback && !drawerOpen && !translationEditorTarget && (
        <div
          className="oculux-cycle-card px-4 py-3 flex items-center justify-between gap-3 text-sm"
          style={{
            borderColor:
              feedback.type === 'success'
                ? 'color-mix(in srgb, var(--secondary) 45%, transparent)'
                : 'rgba(225, 29, 72, 0.45)',
          }}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--secondary)' }} />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            )}
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isTranslator && viewMode !== 'traducciones' && (
        <UnifiedCustomActivityPanel
          defaultGrade={(Math.max(1, Math.min(6, Number(String(curso).match(/[1-6]/)?.[0] || 2))) as 1 | 2 | 3 | 4 | 5 | 6)}
          defaultLanguage={
            appLocale === 'ca' || appLocale === 'eu' || appLocale === 'gl' ? appLocale : 'es'
          }
          teacherId={currentUser?.id}
          teacherName={currentUser?.nombre}
          canEdit={canCreateActivities}
          isModalOpen={unifiedModalOpen}
          onCloseModal={() => setUnifiedModalOpen(false)}
        />
      )}

      {viewMode === 'traducciones' && canViewTranslationMatrix ? (
        <div className="space-y-4">
          {/* Cabecera con contadores interactivos y filtros rápidos */}
          <div className="oculux-cycle-card p-4 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
                  <Globe className="w-5 h-5" style={{ color: 'var(--primary)' }} />
                  Estado Global de Traducciones (Actividades compartidas Global)
                </h2>
                <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {isTranslator
                    ? `Tus idiomas asignados: ${translatorLangs.map((l) => l.toUpperCase()).join(' · ') || 'Ninguno'}. Pulsa cualquier celda pendiente o en borrador para traducir en paralelo.`
                    : 'Pulsa cualquier celda para abrir el editor en paralelo con idioma puente en Castellano (ES) y borrador asistido por IA.'}
                </p>
              </div>

              {/* Contadores clicables de pendientes por idioma */}
              <div className="flex flex-wrap items-center gap-2">
                {visibleMatrixLangs.map((loc) => {
                  const count = pendingCountsByLang[loc.id] || 0;
                  const active = matrixLangPendingFilter === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        gameAudio.playPop();
                        setMatrixLangPendingFilter((prev) => (prev === loc.id ? 'all' : loc.id));
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--primary)',
                              color: '#FFFFFF',
                              border: '1px solid var(--primary)',
                            }
                          : {
                              backgroundColor: 'var(--bg-canvas)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }
                      }
                      title={`Filtrar pendientes en ${loc.name}`}
                    >
                      <span>{loc.label}</span>
                      <span
                        className="px-1.5 py-0.5 rounded-md text-[11px] font-black"
                        style={
                          active
                            ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                            : count > 0
                            ? { backgroundColor: 'rgba(245, 158, 11, 0.16)', color: '#b45309' }
                            : { backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#047857' }
                        }
                      >
                        {count} pend.
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Barra de filtros */}
            <div
              className="pt-3 flex flex-wrap items-center gap-2.5"
              style={{ borderTop: '1px solid var(--border-card)' }}
            >
              <select
                value={matrixModuleFilter}
                onChange={(e) =>
                  setMatrixModuleFilter(e.target.value as CustomActivityModule | 'todos')
                }
                className="h-9 px-3 rounded-xl text-xs font-bold cursor-pointer focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-card)',
                }}
              >
                <option value="todos">Todos los módulos</option>
                {(Object.keys(CUSTOM_MODULE_LABELS) as CustomActivityModule[]).map((mKey) => (
                  <option key={mKey} value={mKey}>
                    {CUSTOM_MODULE_LABELS[mKey]}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setMatrixOnlyPending((v) => !v);
                }}
                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                style={
                  matrixOnlyPending
                    ? {
                        backgroundColor: 'color-mix(in srgb, var(--primary) 15%, transparent)',
                        color: 'var(--primary)',
                        border: '1px solid var(--primary)',
                      }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }
                }
              >
                {matrixOnlyPending && <Check className="w-3.5 h-3.5" />}
                Solo con idiomas pendientes
              </button>

              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setMatrixMissingEsBridgeOnly((v) => !v);
                }}
                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
                style={
                  matrixMissingEsBridgeOnly
                    ? {
                        backgroundColor: 'rgba(245, 158, 11, 0.16)',
                        color: '#b45309',
                        border: '1px solid rgba(245, 158, 11, 0.6)',
                      }
                    : {
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }
                }
              >
                {matrixMissingEsBridgeOnly && <Check className="w-3.5 h-3.5" />}
                Sin puente ES
              </button>

              {(matrixModuleFilter !== 'todos' ||
                matrixLangPendingFilter !== 'all' ||
                matrixOnlyPending ||
                matrixMissingEsBridgeOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setMatrixModuleFilter('todos');
                    setMatrixLangPendingFilter('all');
                    setMatrixOnlyPending(false);
                    setMatrixMissingEsBridgeOnly(false);
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-bold cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {/* Tabla compacta 1 fila por actividad Global */}
          {filteredGlobalActivities.length === 0 ? (
            <div className="oculux-cycle-card p-10 text-center space-y-2">
              <p className="font-bold text-sm">
                {globalCustomActivities.length === 0
                  ? 'Aún no hay actividades compartidas globalmente (alcance Global).'
                  : 'Ninguna actividad global coincide con los filtros seleccionados.'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Cuando un docente cree una actividad marcando "Compartir con todos los colegios (Global)", aparecerá aquí para su traducción a los idiomas disponibles.
              </p>
            </div>
          ) : (
            <div className="oculux-cycle-card overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className="text-[11px] uppercase tracking-wider font-extrabold"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border-card)',
                    }}
                  >
                    <th className="py-3 px-4">Actividad / Módulo / Curso</th>
                    <th className="py-3 px-3 text-center">Ref.</th>
                    {visibleMatrixLangs.map((l) => (
                      <th key={l.id} className="py-3 px-3 text-center">
                        {l.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredGlobalActivities.map((act) => {
                    const refLang = act.referenceLanguage || 'es';
                    const hasEsBridge =
                      refLang === 'es' ||
                      Boolean(act.translations?.es?.title) ||
                      act.translationStatus?.es === 'published';
                    return (
                      <tr
                        key={act.id}
                        className="text-xs sm:text-sm transition hover:bg-black/2 dark:hover:bg-white/3"
                        style={{ borderBottom: '1px solid var(--border-card)' }}
                      >
                        <td className="py-3 px-4">
                          <div className="font-extrabold leading-snug">{act.title}</div>
                          <div
                            className="flex flex-wrap items-center gap-1.5 text-[11px] mt-0.5"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <span
                              className="px-1.5 py-0.5 rounded font-bold"
                              style={{
                                backgroundColor:
                                  'color-mix(in srgb, var(--primary) 12%, transparent)',
                                color: 'var(--primary)',
                              }}
                            >
                              {CUSTOM_MODULE_LABELS[act.module]}
                            </span>
                            <span>{act.grade}.º Primaria</span>
                            {act.createdBy && <span>· {act.createdBy}</span>}
                            {!hasEsBridge && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold">
                                Sin puente ES
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-center">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-black"
                            style={{
                              backgroundColor: 'var(--bg-canvas)',
                              border: '1px solid var(--border-card)',
                            }}
                          >
                            ★ {refLang.toUpperCase()}
                          </span>
                        </td>

                        {visibleMatrixLangs.map((loc) => {
                          const isRef = loc.id === refLang;
                          const st: TranslationStatus = isRef
                            ? 'published'
                            : act.translationStatus?.[loc.id] || 'missing';
                          const canOpenCell =
                            !isRef && (!isTranslator || translatorLangs.includes(loc.id));

                          if (isRef) {
                            return (
                              <td key={loc.id} className="py-3 px-3 text-center">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                  Publicada ★
                                </span>
                              </td>
                            );
                          }

                          const badgeStyle =
                            st === 'published'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25'
                              : st === 'draft'
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40 hover:bg-amber-500/25'
                              : 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/25 hover:bg-slate-500/20';

                          const label =
                            st === 'published'
                              ? 'Publicada'
                              : st === 'draft'
                              ? 'Borrador'
                              : 'Pendiente';

                          return (
                            <td key={loc.id} className="py-3 px-3 text-center">
                              <button
                                type="button"
                                disabled={!canOpenCell}
                                onClick={() => openSideBySideEditor(act, loc.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${badgeStyle}`}
                                title={`Traducir a ${loc.name}`}
                              >
                                {label}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : viewMode === 'catalogo' ? (
        <>
          {/* PASO 1: SELECTOR SUPERIOR LIMPIO (3 CONTROLES EN LÍNEA) */}
          <div className="oculux-cycle-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <span
                className="text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                  color: 'var(--primary)',
                }}
              >
                Paso 1
              </span>
              <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-muted)' }}>
                Selecciona curso, módulo y busca una actividad
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="block">
                <span className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Curso (1.º–6.º)
                </span>
                <select
                  value={curso}
                  onChange={(e) => {
                    gameAudio.playPop();
                    setCurso(e.target.value);
                  }}
                  className="w-full h-11 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  {CURSOS_DISPONIBLES.map((c) => (
                    <option key={c} value={c}>
                      {formatCursoLabel(c, appLocale)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Módulo de Matemáticas
                </span>
                <select
                  value={moduloFiltro}
                  onChange={(e) => {
                    gameAudio.playPop();
                    setModuloFiltro(e.target.value as MathProposalModuleId | 'todos');
                  }}
                  className="w-full h-11 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <option value="todos">Todos los módulos (5)</option>
                  {MODULOS_MATEMATICAS_PROPUESTAS.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.nombre}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Buscador rápido
                </span>
                <div className="relative">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Ej. fracciones, tangram, Base 10..."
                    className="w-full h-11 pl-9 pr-9 rounded-xl text-sm font-medium focus:outline-none focus:ring-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-card)',
                    }}
                  />
                  {busqueda && (
                    <button
                      type="button"
                      onClick={() => setBusqueda('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md opacity-70 hover:opacity-100 cursor-pointer"
                      aria-label="Limpiar búsqueda"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* PASO 2: TARJETAS DE ACTIVIDAD CLARAS */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span
                  className="text-xs font-extrabold uppercase tracking-wider px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--secondary) 14%, transparent)',
                    color: 'var(--text-main)',
                  }}
                >
                  Paso 2
                </span>
                <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-muted)' }}>
                  Pulsa una actividad para editar su pregunta y opciones
                </span>
              </div>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {actividadesFiltradas.length} actividades · {activasCount} con propuesta activa
              </span>
            </div>

            {loading && actividadesFiltradas.length === 0 ? (
              <div className="oculux-cycle-card p-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                Cargando actividades...
              </div>
            ) : actividadesFiltradas.length === 0 ? (
              <div className="oculux-cycle-card p-10 text-center space-y-2">
                <p className="font-bold text-sm">No hay actividades que coincidan con la búsqueda.</p>
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda('');
                    setModuloFiltro('todos');
                  }}
                  className="oculux-cycle-btn px-4 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-main)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Mostrar todas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {actividadesFiltradas.map((item) => {
                  const summary = proposalsSummaryById.get(item.id);
                  const hasLocalePatch = Boolean(summary?.hasLocalePatch);
                  const hasActive = Boolean(
                    hasLocalePatch || summary?.activeProposal || item.isCustomNew
                  );
                  const badgeText = hasLocalePatch
                    ? `Corregida (${normalizedAppLocale.toUpperCase()})`
                    : summary?.activeProposal || item.isCustomNew
                    ? 'Con propuesta activa'
                    : 'Original';
                  const accentVar =
                    item.moduloId === 'curriculo_maestro' || item.moduloId === 'manipulativos_cpa'
                      ? '--secondary'
                      : '--primary';

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => abrirEditorActividad(item, 'editar')}
                      className="oculux-cycle-card p-4 text-left flex flex-col gap-3 transition hover:-translate-y-0.5 cursor-pointer group focus:outline-none focus:ring-2"
                      style={
                        selectedActivity?.id === item.id && drawerOpen
                          ? { borderColor: 'var(--primary)' }
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-3 w-full">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `color-mix(in srgb, var(${accentVar}) 13%, transparent)`,
                            color: `var(${accentVar})`,
                          }}
                        >
                          {renderModuleIcon(item.moduloId, 'w-5 h-5')}
                        </div>

                        <span
                          className="px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0"
                          style={
                            hasActive
                              ? {
                                  backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                                  color: 'var(--text-main)',
                                  border: '1px solid color-mix(in srgb, var(--secondary) 40%, transparent)',
                                }
                              : {
                                  backgroundColor: 'color-mix(in srgb, var(--text-muted) 10%, transparent)',
                                  color: 'var(--text-muted)',
                                  border: '1px solid var(--border-card)',
                                }
                          }
                        >
                          {badgeText}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-extrabold text-sm sm:text-base leading-snug line-clamp-2">
                          {item.titulo}
                        </h3>
                        <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                          {formatCursoLabel(item.curso, appLocale)} · {item.nivel}
                        </p>
                      </div>

                      <div
                        className="pt-2.5 flex items-center justify-between gap-2 w-full"
                        style={{ borderTop: '1px solid var(--border-card)' }}
                      >
                        <span
                          className="text-xs font-semibold truncate"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {item.competenciaLomloe || item.moduloNombre}
                        </span>
                        <ChevronRight
                          className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                          style={{ color: 'var(--text-muted)' }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        /* VISTA SECUNDARIA: SEGUIMIENTO Y REVISIÓN DE PROPUESTAS */
        <div className="space-y-4">
          {misPropuestas.length === 0 ? (
            <div className="oculux-cycle-card p-10 text-center space-y-3">
              <p className="font-bold text-sm">Aún no hay propuestas registradas.</p>
              <button
                type="button"
                onClick={() => setViewMode('catalogo')}
                className="oculux-cycle-btn px-4 py-2 text-xs sm:text-sm font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                }}
              >
                Ir al catálogo de actividades
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {misPropuestas.map((prop) => {
                const isPending =
                  prop.estado === 'pendiente_revision' || prop.estado === 'pendiente_ia';
                return (
                  <div
                    key={prop.id}
                    className="oculux-cycle-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm sm:text-base truncate">
                          {prop.tituloActividad}
                        </span>
                        {getStatusLabelBadge(prop.estado)}
                        {prop.tipoAccion === 'crear' && (
                          <span
                            className="px-2 py-0.5 rounded text-[11px] font-bold"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                              color: 'var(--primary)',
                            }}
                          >
                            Nueva
                          </span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {formatCursoLabel(prop.curso, appLocale)} · {resolveProposalModuleLabel(prop.modulo)} · {prop.docenteNombre}
                      </p>
                      <p className="text-xs sm:text-sm mt-1 line-clamp-2">
                        {prop.descripcionDetallada}
                      </p>
                    </div>

                    {isSuperAdmin && isPending && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleReviewProposal(prop.id, 'aprobada')}
                          className="oculux-cycle-btn px-3.5 py-2 text-xs font-bold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--secondary)',
                            color: '#FFFFFF',
                          }}
                        >
                          Aprobar
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleReviewProposal(prop.id, 'rechazada')}
                          className="oculux-cycle-btn px-3.5 py-2 text-xs font-bold cursor-pointer bg-rose-500/12 text-rose-600 dark:text-rose-300"
                        >
                          Rechazar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PASO 3: PANEL LATERAL ENFOCADO (CREAR / EDITAR PREGUNTA COMPLETA + VISTA PREVIA COMO ALUMNO) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-activity-title"
        >
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />

          <aside
            className="relative w-full max-w-2xl h-full flex flex-col shadow-2xl overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-main)',
              borderLeft: '1px solid var(--border-card)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {/* Cabecera del panel */}
            <div
              className="px-5 py-4 flex items-start justify-between gap-3 shrink-0"
              style={{ borderBottom: '1px solid var(--border-card)' }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                      color: 'var(--primary)',
                    }}
                  >
                    {editorMode === 'crear' ? 'Nueva actividad' : 'Paso 3 · Editar'}
                  </span>
                  <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-muted)' }}>
                    {targetModuleName}
                  </span>
                </div>
                <h2
                  id="drawer-activity-title"
                  className="text-base sm:text-lg font-extrabold leading-snug truncate"
                >
                  {formTitle.trim() || (editorMode === 'crear' ? 'Pregunta de opción múltiple' : selectedActivity?.titulo)}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {formatCursoLabel(formCurso, appLocale)} · Idioma: {formLocale.toUpperCase()}
                  {selectedActivity?.competenciaLomloe ? ` · ${selectedActivity.competenciaLomloe}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl cursor-pointer transition shrink-0"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--text-muted) 10%, transparent)',
                  color: 'var(--text-main)',
                }}
                aria-label="Cerrar panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2 pestañas claras */}
            <div
              className="px-5 pt-2 pb-0 flex gap-2 shrink-0 overflow-x-auto no-scrollbar"
              style={{ borderBottom: '1px solid var(--border-card)' }}
            >
              <button
                type="button"
                onClick={() => setDrawerTab('editar')}
                className="px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer whitespace-nowrap"
                style={
                  drawerTab === 'editar'
                    ? { borderColor: 'var(--primary)', color: 'var(--primary)' }
                    : { borderColor: 'transparent', color: 'var(--text-muted)' }
                }
              >
                <Edit3 className="w-4 h-4" />
                {editorMode === 'crear' ? 'Diseñar pregunta' : 'Proponer mejora / Editar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playPop();
                  setDrawerTab('vista_previa');
                }}
                className="px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-1.5 border-b-2 transition cursor-pointer whitespace-nowrap"
                style={
                  drawerTab === 'vista_previa'
                    ? { borderColor: 'var(--primary)', color: 'var(--primary)' }
                    : { borderColor: 'transparent', color: 'var(--text-muted)' }
                }
              >
                <Eye className="w-4 h-4" />
                Vista previa como alumno
              </button>
            </div>

            {/* Cuerpo deslizable */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {feedback && (
                <div
                  className="p-3 rounded-xl flex items-start gap-2 text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor:
                      feedback.type === 'success'
                        ? 'color-mix(in srgb, var(--secondary) 14%, transparent)'
                        : 'rgba(225, 29, 72, 0.12)',
                    border:
                      feedback.type === 'success'
                        ? '1px solid color-mix(in srgb, var(--secondary) 40%, transparent)'
                        : '1px solid rgba(225, 29, 72, 0.35)',
                  }}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--secondary)' }} />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {drawerTab === 'editar' ? (
                <form onSubmit={handleGuardarPropuesta} className="space-y-5">
                  {!isColaboradorHabilitado && (
                    <div
                      className="p-3 rounded-xl text-xs font-semibold flex items-start gap-2"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                        border: '1px solid color-mix(in srgb, var(--accent) 45%, transparent)',
                      }}
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Modo solo lectura: puedes previsualizar la pregunta como alumno, pero no enviar cambios.
                      </span>
                    </div>
                  )}

                  {/* Revisión pendiente rápida para coordinación/admin */}
                  {isSuperAdmin && selectedInfo?.pendingProposal && (
                    <div
                      className="p-3.5 rounded-xl space-y-2.5"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--accent) 14%, transparent)',
                        border: '1px solid color-mix(in srgb, var(--accent) 40%, transparent)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold">
                          Propuesta pendiente de revisión
                        </span>
                        {getStatusLabelBadge(selectedInfo.pendingProposal.estado)}
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {selectedInfo.pendingProposal.docenteNombre}: {selectedInfo.pendingProposal.descripcionDetallada}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleReviewProposal(selectedInfo.pendingProposal!.id, 'aprobada')}
                          className="oculux-cycle-btn px-3 py-1.5 text-xs font-bold cursor-pointer"
                          style={{ backgroundColor: 'var(--secondary)', color: '#FFFFFF' }}
                        >
                          Aprobar propuesta
                        </button>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleReviewProposal(selectedInfo.pendingProposal!.id, 'rechazada')}
                          className="oculux-cycle-btn px-3 py-1.5 text-xs font-bold cursor-pointer bg-rose-500/12 text-rose-600 dark:text-rose-300"
                        >
                          Rechazar
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Metadatos básicos */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className="block text-xs font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Curso
                      </span>
                      <select
                        value={formCurso}
                        disabled={!isColaboradorHabilitado || editorMode === 'editar'}
                        onChange={(e) => setFormCurso(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none disabled:opacity-65"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          color: 'var(--text-main)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        {CURSOS_DISPONIBLES.map((c) => (
                          <option key={c} value={c}>
                            {formatCursoLabel(c, appLocale)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="block text-xs font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                        Módulo de destino
                      </span>
                      <select
                        value={formModulo}
                        disabled={!isColaboradorHabilitado || editorMode === 'editar'}
                        onChange={(e) => setFormModulo(e.target.value as MathProposalModuleId)}
                        className="w-full h-10 px-3 rounded-xl text-xs sm:text-sm font-semibold focus:outline-none disabled:opacity-65"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          color: 'var(--text-main)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        {MODULOS_MATEMATICAS_PROPUESTAS.map((mod) => (
                          <option key={mod.id} value={mod.id}>
                            {mod.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Selector de modo al crear en Gimnasio */}
                  {editorMode === 'crear' && formModulo === 'gimnasio' && (
                    <div
                      className="grid grid-cols-2 gap-1.5 p-1 rounded-xl"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        border: '1px solid var(--border-card)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setGimCreateMode('parametrica');
                        }}
                        className="py-2 px-3 rounded-lg text-xs font-extrabold transition cursor-pointer"
                        style={
                          gimCreateMode === 'parametrica'
                            ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                            : { color: 'var(--text-muted)' }
                        }
                      >
                        Misión de cálculo parametrizada
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setGimCreateMode('multiple_choice');
                        }}
                        className="py-2 px-3 rounded-lg text-xs font-extrabold transition cursor-pointer"
                        style={
                          gimCreateMode === 'multiple_choice'
                            ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                            : { color: 'var(--text-muted)' }
                        }
                      >
                        Pregunta clásica (tipo test)
                      </button>
                    </div>
                  )}

                  {/* Título + Pestañas de idioma aisladas (ES | CA | EU | GL) */}
                  <div className="space-y-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                          Idioma de la corrección (aislado por lengua)
                        </span>
                        {editorMode === 'editar' && selectedActivity && (
                          <span
                            className="px-2 py-0.5 rounded-md text-[11px] font-extrabold"
                            style={
                              activityPatches[selectedActivity.id]?.[formLocale]
                                ? {
                                    backgroundColor:
                                      'color-mix(in srgb, var(--secondary) 16%, transparent)',
                                    color: 'var(--secondary)',
                                  }
                                : {
                                    backgroundColor: 'var(--bg-canvas)',
                                    color: 'var(--text-muted)',
                                    border: '1px solid var(--border-card)',
                                  }
                            }
                          >
                            {activityPatches[selectedActivity.id]?.[formLocale]
                              ? `Corregida (${formLocale.toUpperCase()})`
                              : `Original (${formLocale.toUpperCase()})`}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {LOCALE_OPTIONS.map((loc) => {
                          const active = formLocale === loc.id;
                          const hasPatch = Boolean(
                            editorMode === 'editar' &&
                              selectedActivity &&
                              activityPatches[selectedActivity.id]?.[loc.id]
                          );
                          const langAllowed = !isTranslator || translatorLangs.includes(loc.id);
                          return (
                            <button
                              key={loc.id}
                              type="button"
                              disabled={!isColaboradorHabilitado || !langAllowed}
                              onClick={() => {
                                gameAudio.playPop();
                                if (editorMode === 'editar' && selectedActivity) {
                                  loadCatalogItemLanguageFields(selectedActivity, loc.id, false);
                                } else {
                                  setFormLocale(loc.id);
                                }
                              }}
                              title={
                                !langAllowed
                                  ? `${loc.name} · No asignado a tu perfil`
                                  : `${loc.name} (${hasPatch ? 'Corregida' : 'Original'})`
                              }
                              className="h-10 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                              style={
                                active
                                  ? {
                                      backgroundColor: 'var(--primary)',
                                      color: '#FFFFFF',
                                      border: '1px solid var(--primary)',
                                    }
                                  : {
                                      backgroundColor: 'var(--bg-canvas)',
                                      color: 'var(--text-main)',
                                      border: '1px solid var(--border-card)',
                                    }
                              }
                            >
                              {!langAllowed && <Lock className="w-3 h-3 shrink-0" />}
                              <span>{loc.label}</span>
                              {hasPatch && (
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{
                                    backgroundColor: active ? '#FFFFFF' : 'var(--secondary)',
                                  }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="block">
                      <span className="block text-xs font-bold mb-1.5">
                        Título de la actividad ({formLocale.toUpperCase()})
                      </span>
                      <input
                        type="text"
                        value={formTitle}
                        disabled={!canEditActivePatchLocale}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="Ej. Compras en el mercado con decimales"
                        className="w-full h-10 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 disabled:opacity-60"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          color: 'var(--text-main)',
                          border: '1px solid var(--border-card)',
                        }}
                      />
                    </label>
                  </div>

                  {/* Descripción o enunciado */}
                  {editorMode === 'crear' && formModulo === 'gimnasio' && gimCreateMode === 'parametrica' ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold mb-1.5">
                          Descripción de la misión
                        </label>
                        <textarea
                          rows={2}
                          value={formPrompt}
                          disabled={!isColaboradorHabilitado}
                          onChange={(e) => setFormPrompt(e.target.value)}
                          placeholder="Ej. Divisiones con decimales en dividendo y divisor (multiplicando por 10 o 100)."
                          className="w-full p-3 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 resize-y"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-card)',
                          }}
                        />
                      </div>

                      {/* Configuración parametrizada de cálculo */}
                      <div
                        className="p-4 rounded-2xl space-y-4"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-xs sm:text-sm font-extrabold">
                              Parámetros de generación automática
                            </h3>
                            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              Define operación, rangos y decimales. El Gimnasio creará retos infinitos.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              gameAudio.playPop();
                              const tempMission: LocalizedGimnasioStep = {
                                id: 'preview_tmp',
                                curso: formCurso as CursoPrimaria,
                                escalon: 9,
                                ciclo: resolveCicloForCurso(formCurso as CursoPrimaria),
                                manipulativo: resolveManipulativeForOperation(
                                  gimOperation,
                                  gimDividendDec,
                                  gimDivisorDec
                                ),
                                topicIcon: gimOperation === 'division' ? 'lightning' : 'blocks',
                                competenciaLomloe: 'CE.MAT.2 · Vista previa',
                                titulo: formTitle.trim() || 'Misión de prueba',
                                subtitulo: formPrompt.trim(),
                                pistaCpa: formHint.trim(),
                                isCustomMission: true,
                                customParams: {
                                  operation: gimOperation,
                                  dividendRange: [Number(gimDivMin) || 10, Math.max(Number(gimDivMin) || 10, Number(gimDivMax) || 99)],
                                  divisorRange: [Number(gimDsrMin) || 1, Math.max(Number(gimDsrMin) || 1, Number(gimDsrMax) || 10)],
                                  dividendDecimals: gimDividendDec,
                                  divisorDecimals: gimDivisorDec,
                                  roundTo: gimRoundTo,
                                },
                              };
                              setGimSampleExamples(
                                generateCustomGimnasioSession(tempMission, 3, formLocale)
                              );
                            }}
                            className="oculux-cycle-btn px-3.5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                              color: 'var(--text-main)',
                              borderColor: 'color-mix(in srgb, var(--secondary) 45%, transparent)',
                            }}
                          >
                            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--secondary)' }} />
                            Probar 3 ejemplos
                          </button>
                        </div>

                        {/* Tipo de operación */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(
                            [
                              { id: 'suma', label: 'Suma (+)' },
                              { id: 'resta', label: 'Resta (−)' },
                              { id: 'multiplicacion', label: 'Multiplicación (×)' },
                              { id: 'division', label: 'División (÷)' },
                            ] as { id: GimnasioOperationType; label: string }[]
                          ).map((op) => {
                            const active = gimOperation === op.id;
                            return (
                              <button
                                key={op.id}
                                type="button"
                                disabled={!isColaboradorHabilitado}
                                onClick={() => {
                                  gameAudio.playPop();
                                  setGimOperation(op.id);
                                  setGimSampleExamples([]);
                                }}
                                className="h-10 rounded-xl text-xs font-extrabold transition cursor-pointer"
                                style={
                                  active
                                    ? {
                                        backgroundColor: 'var(--primary)',
                                        color: '#FFFFFF',
                                        border: '1px solid var(--primary)',
                                      }
                                    : {
                                        backgroundColor: 'var(--bg-card)',
                                        color: 'var(--text-main)',
                                        border: '1px solid var(--border-card)',
                                      }
                                }
                              >
                                {op.label}
                              </button>
                            );
                          })}
                        </div>

                        {(gimOperation === 'resta' || gimOperation === 'suma') && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                              Tramos rápidos:
                            </span>
                            {[
                              { label: 'Hasta C (999)', min: 100, max: 999 },
                              { label: 'Hasta UM (9.999)', min: 1000, max: 9999 },
                              { label: 'Hasta DM (99.999)', min: 10000, max: 99999 },
                              { label: 'Hasta CM (999.999)', min: 100000, max: 999999 },
                            ].map((preset) => (
                              <button
                                key={preset.label}
                                type="button"
                                disabled={!isColaboradorHabilitado}
                                onClick={() => {
                                  gameAudio.playPop();
                                  setGimDivMin(preset.min);
                                  setGimDivMax(preset.max);
                                  setGimDsrMin(preset.min);
                                  setGimDsrMax(preset.max);
                                  setGimDividendDec(0);
                                  setGimDivisorDec(0);
                                  setGimSampleExamples([]);
                                }}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer hover:opacity-85"
                                style={{
                                  backgroundColor: 'var(--bg-card)',
                                  color: 'var(--text-main)',
                                  borderColor: 'var(--border-card)',
                                }}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Rangos */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Dividendo mín.' : 'Operando A mín.'}
                            </span>
                            <input
                              type="number"
                              step="any"
                              min={0.01}
                              value={gimDivMin}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDivMin(Number(e.target.value))}
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono font-bold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </label>
                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Dividendo máx.' : 'Operando A máx.'}
                            </span>
                            <input
                              type="number"
                              step="any"
                              min={0.01}
                              value={gimDivMax}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDivMax(Number(e.target.value))}
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono font-bold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </label>
                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Divisor mín.' : 'Operando B mín.'}
                            </span>
                            <input
                              type="number"
                              step="any"
                              min={0.01}
                              value={gimDsrMin}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDsrMin(Number(e.target.value))}
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono font-bold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </label>
                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Divisor máx.' : 'Operando B máx.'}
                            </span>
                            <input
                              type="number"
                              step="any"
                              min={0.01}
                              value={gimDsrMax}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDsrMax(Number(e.target.value))}
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono font-bold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </label>
                        </div>

                        {/* Decimales y redondeo */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Decimales dividendo' : 'Decimales operando A'}
                            </span>
                            <select
                              value={gimDividendDec}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDividendDec(Number(e.target.value) as 0 | 1 | 2)}
                              className="w-full h-10 px-3 rounded-xl text-sm font-semibold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            >
                              <option value={0}>0 (entero)</option>
                              <option value={1}>1 decimal (décimas)</option>
                              <option value={2}>2 decimales (centésimas)</option>
                            </select>
                          </label>

                          <label className="block">
                            <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                              {gimOperation === 'division' ? 'Decimales divisor' : 'Decimales operando B'}
                            </span>
                            <select
                              value={gimDivisorDec}
                              disabled={!isColaboradorHabilitado}
                              onChange={(e) => setGimDivisorDec(Number(e.target.value) as 0 | 1 | 2)}
                              className="w-full h-10 px-3 rounded-xl text-sm font-semibold focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            >
                              <option value={0}>0 (entero)</option>
                              <option value={1}>1 decimal (décimas)</option>
                              <option value={2}>2 decimales (centésimas)</option>
                            </select>
                          </label>

                          {gimOperation === 'division' && (
                            <label className="block">
                              <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                                Redondear cociente a
                              </span>
                              <select
                                value={gimRoundTo}
                                disabled={!isColaboradorHabilitado}
                                onChange={(e) => setGimRoundTo(Number(e.target.value) as 0 | 1 | 2)}
                                className="w-full h-10 px-3 rounded-xl text-sm font-semibold focus:outline-none"
                                style={{
                                  backgroundColor: 'var(--bg-card)',
                                  color: 'var(--text-main)',
                                  border: '1px solid var(--border-card)',
                                }}
                              >
                                <option value={0}>0 (entero exacto)</option>
                                <option value={1}>1 decimal</option>
                                <option value={2}>2 decimales</option>
                              </select>
                            </label>
                          )}
                        </div>

                        {/* Vista previa en vivo de 3 ejemplos */}
                        {gimSampleExamples.length > 0 && (
                          <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-card)' }}>
                            <div className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                              3 ejemplos generados en vivo
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                              {gimSampleExamples.map((ex, idx) => (
                                <div
                                  key={ex.id}
                                  className="p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs"
                                  style={{
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-card)',
                                  }}
                                >
                                  <div className="space-y-0.5 min-w-0">
                                    <div className="font-extrabold">
                                      {idx + 1}. {ex.prompt}
                                    </div>
                                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                      {ex.explanation}
                                    </div>
                                  </div>
                                  <span
                                    className="px-2.5 py-1 rounded-lg font-mono font-black text-xs shrink-0"
                                    style={{
                                      backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                                      color: 'var(--secondary)',
                                    }}
                                  >
                                    = {ex.answerText}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                  <>
                  {/* Enunciado (prompt) */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      Enunciado del problema ({formLocale.toUpperCase()})
                    </label>
                    <textarea
                      rows={3}
                      value={formPrompt}
                      disabled={!isColaboradorHabilitado}
                      onChange={(e) => setFormPrompt(e.target.value)}
                      placeholder="Escribe la pregunta o consigna completa que verá el alumno..."
                      className="w-full p-3 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 resize-y"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }}
                    />
                  </div>

                  {/* Selector segmentado de Formato de respuesta (4 formatos) */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold">
                      Formato de respuesta
                    </label>
                    <div
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                      role="radiogroup"
                      aria-label="Formato de respuesta"
                    >
                      {RESPONSE_FORMAT_OPTIONS.map((fmtOpt) => {
                        const active = formResponseFormat === fmtOpt.id;
                        return (
                          <button
                            key={fmtOpt.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={!isColaboradorHabilitado}
                            onClick={() => {
                              gameAudio.playPop();
                              setFormResponseFormat(fmtOpt.id);
                              setPreviewSelectedOpt(null);
                            }}
                            className="oculux-cycle-btn px-2.5 py-2.5 text-[11px] sm:text-xs font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer transition disabled:opacity-50"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--primary)',
                                    color: '#FFFFFF',
                                    borderColor: 'var(--primary)',
                                  }
                                : {
                                    backgroundColor: 'var(--bg-canvas)',
                                    color: 'var(--text-main)',
                                    borderColor: 'var(--border-card)',
                                  }
                            }
                          >
                            {fmtOpt.icon === 'mc' && <ListChecks className="w-4 h-4" />}
                            {fmtOpt.icon === 'num' && <Hash className="w-4 h-4" />}
                            {fmtOpt.icon === 'bool' && <Scale className="w-4 h-4" />}
                            {fmtOpt.icon === 'order' && <ArrowUpDown className="w-4 h-4" />}
                            <span className="leading-tight text-center">{fmtOpt.shortLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Campos dinámicos según el Formato de respuesta seleccionado */}
                  <div
                    className="p-4 rounded-2xl space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    {formResponseFormat === 'multiple_choice' && (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-xs sm:text-sm font-extrabold">
                              Opciones de respuesta (Opción múltiple)
                            </h3>
                            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              Marca la respuesta correcta, añade distractores o reordena las filas.
                            </p>
                          </div>
                          {isColaboradorHabilitado && formOptions.length < MAX_OPTIONS && (
                            <button
                              type="button"
                              onClick={handleAddOption}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition"
                              style={{
                                backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                                color: 'var(--primary)',
                              }}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Añadir opción
                            </button>
                          )}
                        </div>

                        <div className="space-y-2">
                          {formOptions.map((optText, idx) => {
                            const isCorrect = formCorrectIndex === idx;
                            return (
                              <div
                                key={idx}
                                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2 rounded-xl transition"
                                style={{
                                  backgroundColor: 'var(--bg-card)',
                                  border: isCorrect
                                    ? '1.5px solid var(--secondary)'
                                    : '1px solid var(--border-card)',
                                }}
                              >
                                <label
                                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg cursor-pointer shrink-0 select-none text-xs font-bold"
                                  style={
                                    isCorrect
                                      ? {
                                          backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                                          color: 'var(--text-main)',
                                        }
                                      : { color: 'var(--text-muted)' }
                                  }
                                >
                                  <input
                                    type="radio"
                                    name="correct-option-radio"
                                    disabled={!isColaboradorHabilitado}
                                    checked={isCorrect}
                                    onChange={() => setFormCorrectIndex(idx)}
                                    className="accent-emerald-600 cursor-pointer"
                                  />
                                  <span className="hidden sm:inline">Correcta</span>
                                </label>

                                <input
                                  type="text"
                                  value={optText}
                                  disabled={!isColaboradorHabilitado}
                                  onChange={(e) => {
                                    const next = [...formOptions];
                                    next[idx] = e.target.value;
                                    setFormOptions(next);
                                  }}
                                  placeholder={
                                    isCorrect
                                      ? `Opción ${idx + 1} (respuesta correcta)`
                                      : `Opción ${idx + 1} (distractor)`
                                  }
                                  className="flex-1 min-w-[140px] h-9 px-2.5 rounded-lg text-sm font-medium focus:outline-none"
                                  style={{
                                    backgroundColor: 'transparent',
                                    color: 'var(--text-main)',
                                  }}
                                />

                                {isColaboradorHabilitado && (
                                  <div className="flex items-center gap-1 shrink-0 ml-auto">
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => handleMoveOption(idx, 'up')}
                                      className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                      aria-label="Subir opción"
                                      title="Subir"
                                    >
                                      <ChevronUp className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === formOptions.length - 1}
                                      onClick={() => handleMoveOption(idx, 'down')}
                                      className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                      aria-label="Bajar opción"
                                      title="Bajar"
                                    >
                                      <ChevronDown className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={formOptions.length <= MIN_OPTIONS}
                                      onClick={() => handleRemoveOption(idx)}
                                      className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                      aria-label="Eliminar opción"
                                      title="Eliminar"
                                    >
                                      <Trash2 className="w-4 h-4 text-rose-500" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {(filledOptionsCount < MIN_OPTIONS || !hasValidCorrectSelection) && (
                          <p className="text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {filledOptionsCount < MIN_OPTIONS
                              ? 'Completa al menos 2 opciones de respuesta.'
                              : 'Marca una opción rellena como respuesta correcta.'}
                          </p>
                        )}
                      </>
                    )}

                    {formResponseFormat === 'numeric_input' && (
                      <>
                        <div>
                          <h3 className="text-xs sm:text-sm font-extrabold">
                            Respuesta numérica exacta
                          </h3>
                          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            El alumno escribirá un número. Puedes indicar margen decimal y unidad.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="sm:col-span-1">
                            <label className="block text-[11px] font-bold mb-1">
                              Valor exacto *
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              disabled={!isColaboradorHabilitado}
                              value={formExactValue}
                              onChange={(e) => setFormExactValue(e.target.value)}
                              placeholder="Ej. 12,5 o 42"
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono font-bold focus:outline-none focus:ring-2"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1">
                              Tolerancia <span style={{ color: 'var(--text-muted)' }}>(opc.)</span>
                            </label>
                            <input
                              type="text"
                              inputMode="decimal"
                              disabled={!isColaboradorHabilitado}
                              value={formTolerance}
                              onChange={(e) => setFormTolerance(e.target.value)}
                              placeholder="Ej. 0.01 o 0.1"
                              className="w-full h-10 px-3 rounded-xl text-sm font-mono focus:outline-none focus:ring-2"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1">
                              Unidad <span style={{ color: 'var(--text-muted)' }}>(opc.)</span>
                            </label>
                            <input
                              type="text"
                              disabled={!isColaboradorHabilitado}
                              value={formUnit}
                              onChange={(e) => setFormUnit(e.target.value)}
                              placeholder="Ej. cm, €, kg"
                              className="w-full h-10 px-3 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          </div>
                        </div>
                        {!hasValidNumeric && (
                          <p className="text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {parsedExactNumeric === null
                              ? 'Introduce un número válido como respuesta exacta.'
                              : 'La tolerancia decimal debe ser mayor o igual que 0.'}
                          </p>
                        )}
                      </>
                    )}

                    {formResponseFormat === 'boolean' && (
                      <>
                        <div>
                          <h3 className="text-xs sm:text-sm font-extrabold">
                            Afirmación Verdadero / Falso
                          </h3>
                          <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            Elige la respuesta correcta y justifica el porqué en la explicación de abajo.
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { val: true, label: 'Verdadera' },
                            { val: false, label: 'Falsa' },
                          ].map(({ val, label }) => {
                            const selected = formBooleanValue === val;
                            return (
                              <button
                                key={String(val)}
                                type="button"
                                disabled={!isColaboradorHabilitado}
                                onClick={() => {
                                  gameAudio.playPop();
                                  setFormBooleanValue(val);
                                }}
                                className="oculux-cycle-btn min-h-[54px] px-4 py-3 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                                style={
                                  selected
                                    ? {
                                        backgroundColor: val
                                          ? 'var(--secondary)'
                                          : '#E11D48',
                                        color: '#FFFFFF',
                                        borderColor: val
                                          ? 'var(--secondary)'
                                          : '#E11D48',
                                      }
                                    : {
                                        backgroundColor: 'var(--bg-card)',
                                        color: 'var(--text-main)',
                                        borderColor: 'var(--border-card)',
                                      }
                                }
                              >
                                {selected && <CheckCircle2 className="w-4 h-4" />}
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                        {formBooleanValue === null && (
                          <p className="text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            Marca si la afirmación es Verdadera o Falsa.
                          </p>
                        )}
                      </>
                    )}

                    {formResponseFormat === 'ordering' && (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="text-xs sm:text-sm font-extrabold">
                              Ordenar / Clasificar (orden correcto)
                            </h3>
                            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              Escribe los elementos ya ordenados; al alumno se le mostrarán barajados.
                            </p>
                          </div>
                          {isColaboradorHabilitado && formOrderingItems.length < MAX_ORDER_ITEMS && (
                            <button
                              type="button"
                              onClick={handleAddOrderItem}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition"
                              style={{
                                backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                                color: 'var(--primary)',
                              }}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Añadir elemento
                            </button>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold mb-1">
                            Indicación de criterio <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
                          </label>
                          <input
                            type="text"
                            disabled={!isColaboradorHabilitado}
                            value={formOrderingDirection}
                            onChange={(e) => setFormOrderingDirection(e.target.value)}
                            placeholder="Ej. De menor a mayor, o Del primero al último"
                            className="w-full h-9 px-3 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </div>

                        <div className="space-y-2">
                          {formOrderingItems.map((itemText, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 p-2 rounded-xl"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                border: '1px solid var(--border-card)',
                              }}
                            >
                              <span
                                className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums"
                                style={{
                                  backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                                  color: 'var(--primary)',
                                }}
                              >
                                {idx + 1}
                              </span>
                              <input
                                type="text"
                                value={itemText}
                                disabled={!isColaboradorHabilitado}
                                onChange={(e) => {
                                  const next = [...formOrderingItems];
                                  next[idx] = e.target.value;
                                  setFormOrderingItems(next);
                                }}
                                placeholder={`Elemento en posición ${idx + 1}`}
                                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg text-sm font-medium focus:outline-none"
                                style={{
                                  backgroundColor: 'transparent',
                                  color: 'var(--text-main)',
                                }}
                              />
                              {isColaboradorHabilitado && (
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveOrderItem(idx, 'up')}
                                    className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                    aria-label="Subir elemento"
                                  >
                                    <ChevronUp className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === formOrderingItems.length - 1}
                                    onClick={() => handleMoveOrderItem(idx, 'down')}
                                    className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                    aria-label="Bajar elemento"
                                  >
                                    <ChevronDown className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={formOrderingItems.length <= MIN_OPTIONS}
                                    onClick={() => handleRemoveOrderItem(idx)}
                                    className="p-1.5 rounded-lg opacity-70 hover:opacity-100 disabled:opacity-25 cursor-pointer"
                                    aria-label="Eliminar elemento"
                                  >
                                    <Trash2 className="w-4 h-4 text-rose-500" />
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {cleanedOrderingItems.length < MIN_OPTIONS && (
                          <p className="text-xs font-semibold text-amber-600 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            Escribe al menos 2 elementos para ordenar.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                  </>
                  )}

                  {/* Pista (CPA) */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      Pista / Ayuda CPA <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={formHint}
                      disabled={!isColaboradorHabilitado}
                      onChange={(e) => setFormHint(e.target.value)}
                      placeholder="Ej. Separa primero las decenas y luego las unidades."
                      className="w-full h-10 px-3 rounded-xl text-sm focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }}
                    />
                  </div>

                  {/* Explicación / Retroalimentación */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      {formResponseFormat === 'boolean'
                        ? 'Justificación de por qué es verdadera o falsa'
                        : 'Explicación / Retroalimentación tras responder'}
                    </label>
                    <textarea
                      rows={2}
                      value={formExplanation}
                      disabled={!isColaboradorHabilitado}
                      onChange={(e) => setFormExplanation(e.target.value)}
                      placeholder={
                        formResponseFormat === 'boolean'
                          ? 'Ej. Es falsa porque un cuadrado siempre tiene los 4 lados iguales.'
                          : 'Ej. Como 6 + 4 = 10, al sumar un 3 más llegamos a 13.'
                      }
                      className="w-full p-3 rounded-xl text-sm leading-relaxed focus:outline-none focus:ring-2 resize-y"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }}
                    />
                  </div>

                  {/* Dificultad */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">Dificultad</label>
                    <div className="grid grid-cols-3 gap-2">
                      {DIFFICULTY_OPTIONS.map((opt) => {
                        const active = formDificultad === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!isColaboradorHabilitado}
                            onClick={() => setFormDificultad(opt.id)}
                            className="h-10 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--primary)',
                                    color: '#FFFFFF',
                                    border: '1px solid var(--primary)',
                                  }
                                : {
                                    backgroundColor: 'var(--bg-canvas)',
                                    color: 'var(--text-main)',
                                    border: '1px solid var(--border-card)',
                                  }
                            }
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Modelo o esquema de trabajo unificado */}
                  <WorkModelPickerField
                    rawModule={editorMode === 'crear' ? formModulo : selectedActivity?.moduloId || formModulo}
                    subModuleOrHint={editorMode === 'editar' ? selectedActivity?.id : undefined}
                    selectedModelId={formWorkModelId}
                    teacherNote={formWorkModelNote}
                    onChangeModelId={setFormWorkModelId}
                    onChangeTeacherNote={setFormWorkModelNote}
                    compact
                  />

                  {/* Nota pedagógica opcional */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      Nota pedagógica interna <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={formNotas}
                      disabled={!isColaboradorHabilitado}
                      onChange={(e) => setFormNotas(e.target.value)}
                      placeholder="Ej. Simplificado para reforzar el paso por la decena."
                      className="w-full h-10 px-3 rounded-xl text-sm focus:outline-none focus:ring-2"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                        border: '1px solid var(--border-card)',
                      }}
                    />
                  </div>

                  {/* Acciones del formulario */}
                  <div
                    className="pt-3 flex flex-wrap items-center justify-between gap-2.5"
                    style={{ borderTop: '1px solid var(--border-card)' }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {editorMode === 'editar' && selectedActivity && (
                        <button
                          type="button"
                          disabled={submitting || !canEditActivePatchLocale}
                          onClick={restaurarOriginalEnFormulario}
                          className="oculux-cycle-btn px-3 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--text-main)',
                          }}
                          title={`Restaurar solo el idioma ${formLocale.toUpperCase()}`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restaurar ({formLocale.toUpperCase()})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          gameAudio.playPop();
                          setDrawerTab('vista_previa');
                        }}
                        className="oculux-cycle-btn px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--secondary) 14%, transparent)',
                          color: 'var(--text-main)',
                          borderColor: 'color-mix(in srgb, var(--secondary) 35%, transparent)',
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" style={{ color: 'var(--secondary)' }} />
                        Vista previa como alumno
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        !(editorMode === 'crear' ? canCreateActivities : canEditActivePatchLocale) ||
                        (!(editorMode === 'crear' && formModulo === 'gimnasio' && gimCreateMode === 'parametrica') &&
                          !isAnswerFormatValid)
                      }
                      className="oculux-cycle-btn px-5 py-2.5 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: 'var(--primary)',
                        color: '#FFFFFF',
                      }}
                    >
                      <Send className="w-4 h-4" />
                      {submitting
                        ? 'Guardando...'
                        : editorMode === 'crear'
                        ? 'Crear actividad'
                        : `Guardar cambios (${formLocale.toUpperCase()})`}
                    </button>
                  </div>
                </form>
              ) : (
                /* PESTAÑA 2: VISTA PREVIA INTERACTIVA COMO ALUMNO */
                <div className="space-y-4">
                  <div
                    className="p-5 rounded-2xl space-y-4"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                        {formatCursoLabel(formCurso, appLocale)} · {formLocale.toUpperCase()} ·{' '}
                        {DIFFICULTY_OPTIONS.find((o) => o.id === formDificultad)?.label}
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-bold"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                          color: 'var(--primary)',
                        }}
                      >
                        Simulación de alumno
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base font-extrabold">
                        {formTitle.trim() || 'Actividad sin título'}
                      </h3>
                      <p className="text-sm sm:text-base leading-relaxed">
                        {formPrompt.trim() || 'Escribe un enunciado en el editor para probarlo aquí.'}
                      </p>
                    </div>

                    <WorkModelStudentCard
                      workModel={buildAttachedWorkModel({
                        modelId: formWorkModelId,
                        moduleId: editorMode === 'crear' ? formModulo : selectedActivity?.moduloId || formModulo,
                        subModuleOrHint: editorMode === 'editar' ? selectedActivity?.id : undefined,
                        teacherNote: formWorkModelNote,
                      })}
                      compact
                    />

                    {/* Pista CPA desplegable */}
                    {formHint.trim() && (
                      <div>
                        <button
                          type="button"
                          onClick={() => setPreviewShowHint((v) => !v)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--accent) 22%, transparent)',
                            color: 'var(--text-main)',
                          }}
                        >
                          <Lightbulb className="w-3.5 h-3.5" />
                          {previewShowHint ? 'Ocultar pista' : 'Ver pista (CPA)'}
                        </button>
                        {previewShowHint && (
                          <div
                            className="mt-2 p-3 rounded-xl text-xs sm:text-sm"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              border: '1px solid color-mix(in srgb, var(--accent) 50%, transparent)',
                            }}
                          >
                            {formHint.trim()}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Widget real interactivo según el Formato de respuesta elegido */}
                    <div className="pt-1">
                      {!previewResponseFormat ? (
                        <div className="p-3 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/12 border border-amber-500/30">
                          {formResponseFormat === 'multiple_choice'
                            ? 'Añade al menos 2 opciones rellenas en el editor para probar la pregunta.'
                            : formResponseFormat === 'numeric_input'
                            ? 'Introduce un número válido en el editor para probar la respuesta numérica.'
                            : formResponseFormat === 'boolean'
                            ? 'Elige Verdadera o Falsa en el editor para probar esta afirmación.'
                            : 'Añade al menos 2 elementos en el editor para probar el reto de ordenar.'}
                        </div>
                      ) : (
                        <ResponseFormatWidget
                          key={`${selectedActivity?.id || 'new'}_${formResponseFormat}_${formExactValue}_${formTolerance}_${formUnit}_${String(formBooleanValue)}_${cleanedOrderingItems.join('|')}_${previewOptions.map((o) => o.text).join('|')}`}
                          responseFormat={previewResponseFormat}
                          seed={`preview_${selectedActivity?.id || 'new'}_${formTitle}`}
                          explanation={formExplanation}
                          showFeedbackBanner
                        />
                      )}
                    </div>
                  </div>

                  {/* Acciones inferiores de la vista previa */}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setDrawerTab('editar')}
                      className="oculux-cycle-btn flex-1 py-3 px-4 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        color: 'var(--text-main)',
                      }}
                    >
                      <Edit3 className="w-4 h-4" />
                      Volver al editor
                    </button>

                    {!isTranslator && onLaunchTab && (
                      <button
                        type="button"
                        onClick={() => handleLaunchActivity(targetLaunchTab)}
                        className="oculux-cycle-btn flex-1 py-3 px-4 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--primary)',
                          color: '#FFFFFF',
                        }}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Probar en el módulo real
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* MODAL EDITOR EN PARALELO DE TRADUCCIONES (PUENTE ES + IA) */}
      {translationEditorTarget && (() => {
        const { activity: act, targetLang } = translationEditorTarget;
        const refLang = act.referenceLanguage || 'es';
        const hasEsBridge = refLang !== 'es' && Boolean(act.translations?.es?.title);
        const leftContent = extractLocalizedContentFromActivity(act, sideSourceLang);
        const currentStatus: TranslationStatus =
          act.translationStatus?.[targetLang] || 'missing';

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Editor paralelo de traducción"
          >
            <div
              className="oculux-cycle-card w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-main)',
              }}
            >
              {/* Cabecera del editor paralelo */}
              <div
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0"
                style={{ borderBottom: '1px solid var(--border-card)' }}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-black uppercase"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                        color: 'var(--primary)',
                      }}
                    >
                      {CUSTOM_MODULE_LABELS[act.module]} · {act.grade}.º Primaria
                    </span>
                    <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                      Referencia: {refLang.toUpperCase()} → Traduciendo a {targetLang.toUpperCase()}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                        currentStatus === 'published'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : currentStatus === 'draft'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {currentStatus === 'published'
                        ? 'Publicada'
                        : currentStatus === 'draft'
                        ? 'Borrador'
                        : 'Pendiente'}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold truncate">
                    {act.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setTranslationEditorTarget(null)}
                  className="p-2 rounded-xl cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--text-muted) 10%, transparent)',
                    color: 'var(--text-main)',
                  }}
                  aria-label="Cerrar editor de traducción"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cuerpo en 2 columnas */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {sideError && (
                  <div className="p-3 rounded-xl text-xs sm:text-sm font-semibold bg-rose-500/12 text-rose-600 dark:text-rose-300 border border-rose-500/35 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{sideError}</span>
                  </div>
                )}
                {sideFeedback && (
                  <div
                    className="p-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--secondary) 14%, transparent)',
                      border: '1px solid color-mix(in srgb, var(--secondary) 40%, transparent)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--secondary)' }} />
                    <span>{sideFeedback}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Columna izquierda: Texto fuente (solo lectura) */}
                  <div
                    className="p-4 rounded-2xl space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                        Fuente de consulta (solo lectura)
                      </span>
                      <div className="inline-flex p-0.5 rounded-lg" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <button
                          type="button"
                          onClick={() => setSideSourceLang(refLang)}
                          className="px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition"
                          style={
                            sideSourceLang === refLang
                              ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                              : { color: 'var(--text-muted)' }
                          }
                        >
                          Original ({refLang.toUpperCase()})
                        </button>
                        {hasEsBridge && (
                          <button
                            type="button"
                            onClick={() => setSideSourceLang('es')}
                            className="px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition"
                            style={
                              sideSourceLang === 'es'
                                ? { backgroundColor: 'var(--secondary)', color: '#FFFFFF' }
                                : { color: 'var(--text-muted)' }
                            }
                          >
                            ES (puente)
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 text-xs sm:text-sm">
                      <div>
                        <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Título
                        </span>
                        <div className="p-2.5 rounded-xl font-bold" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                          {leftContent.title || '—'}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                          Descripción
                        </span>
                        <div className="p-2.5 rounded-xl whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                          {leftContent.description || '—'}
                        </div>
                      </div>

                      {leftContent.prompt !== undefined && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Enunciado / Pregunta
                          </span>
                          <div className="p-2.5 rounded-xl whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.prompt || '—'}
                          </div>
                        </div>
                      )}

                      {leftContent.ttsText !== undefined && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Guion de locución (audio)
                          </span>
                          <div className="p-2.5 rounded-xl whitespace-pre-wrap" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.ttsText || '—'}
                          </div>
                        </div>
                      )}

                      {Array.isArray(leftContent.options) && leftContent.options.length > 0 && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Opciones de respuesta
                          </span>
                          <ul className="space-y-1">
                            {leftContent.options.map((opt, idx) => (
                              <li
                                key={idx}
                                className="px-2.5 py-1.5 rounded-lg text-xs"
                                style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                              >
                                {idx + 1}. {opt}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {Array.isArray(leftContent.orderingItems) && leftContent.orderingItems.length > 0 && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Elementos a ordenar {leftContent.orderingDirection ? `(${leftContent.orderingDirection})` : ''}
                          </span>
                          <ul className="space-y-1">
                            {leftContent.orderingItems.map((it, idx) => (
                              <li
                                key={idx}
                                className="px-2.5 py-1.5 rounded-lg text-xs"
                                style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                              >
                                {idx + 1}. {it}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {Array.isArray(leftContent.setLabels) && leftContent.setLabels.length === 2 && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Etiquetas de conjuntos (A / B)
                          </span>
                          <div className="p-2.5 rounded-xl text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.setLabels[0]} · {leftContent.setLabels[1]}
                          </div>
                        </div>
                      )}

                      {leftContent.unit !== undefined && leftContent.unit !== '' && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Unidad
                          </span>
                          <div className="p-2.5 rounded-xl text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.unit}
                          </div>
                        </div>
                      )}

                      {leftContent.hint !== undefined && leftContent.hint !== '' && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Pista CPA
                          </span>
                          <div className="p-2.5 rounded-xl text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.hint}
                          </div>
                        </div>
                      )}

                      {leftContent.explanation !== undefined && leftContent.explanation !== '' && (
                        <div>
                          <span className="block text-[11px] font-bold mb-1" style={{ color: 'var(--text-muted)' }}>
                            Explicación
                          </span>
                          <div className="p-2.5 rounded-xl text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                            {leftContent.explanation}
                          </div>
                        </div>
                      )}

                      {Array.isArray(leftContent.questions) && leftContent.questions.length > 0 && (
                        <div className="space-y-2">
                          <span className="block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                            Preguntas ({leftContent.questions.length})
                          </span>
                          {leftContent.questions.map((q, qi) => (
                            <div
                              key={qi}
                              className="p-2.5 rounded-xl space-y-1 text-xs"
                              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                            >
                              <div className="font-bold">{qi + 1}. {q.prompt}</div>
                              {q.options?.length > 0 && (
                                <div style={{ color: 'var(--text-muted)' }}>
                                  Opciones: {q.options.join(' | ')}
                                </div>
                              )}
                              {q.explanation && (
                                <div style={{ color: 'var(--text-muted)' }}>
                                  Explicación: {q.explanation}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Columna derecha: Traducción editable al idioma objetivo */}
                  <div
                    className="p-4 rounded-2xl space-y-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1.5px solid color-mix(in srgb, var(--primary) 35%, var(--border-card))',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--primary)' }}>
                        Traducción en {targetLang.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        disabled={sideAiLoading}
                        onClick={handleRequestAiSideDraft}
                        className="px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                        style={{
                          backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                          color: 'var(--primary)',
                          border: '1px solid color-mix(in srgb, var(--primary) 35%, transparent)',
                        }}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {sideAiLoading
                          ? 'Generando borrador...'
                          : '✨ Sugerir borrador con IA'}
                      </button>
                    </div>

                    {sideDraft.aiSuggested && (
                      <div className="p-2.5 rounded-xl text-xs font-bold bg-amber-500/14 text-amber-800 dark:text-amber-200 border border-amber-500/35 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>Traducción sugerida por IA — revísala antes de publicar</span>
                      </div>
                    )}

                    <div className="space-y-3 text-xs sm:text-sm">
                      <label className="block">
                        <span className="block text-[11px] font-bold mb-1">
                          Título ({targetLang.toUpperCase()}) *
                        </span>
                        <input
                          type="text"
                          value={sideDraft.title}
                          onChange={(e) =>
                            setSideDraft((prev) => ({ ...prev, title: e.target.value }))
                          }
                          className="w-full h-10 px-3 rounded-xl font-semibold focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-card)',
                          }}
                        />
                      </label>

                      <label className="block">
                        <span className="block text-[11px] font-bold mb-1">
                          Descripción ({targetLang.toUpperCase()})
                        </span>
                        <textarea
                          rows={2}
                          value={sideDraft.description || ''}
                          onChange={(e) =>
                            setSideDraft((prev) => ({ ...prev, description: e.target.value }))
                          }
                          className="w-full p-2.5 rounded-xl resize-y focus:outline-none"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-card)',
                          }}
                        />
                      </label>

                      {leftContent.prompt !== undefined && (
                        <label className="block">
                          <span className="block text-[11px] font-bold mb-1">
                            Enunciado / Pregunta ({targetLang.toUpperCase()})
                          </span>
                          <textarea
                            rows={2}
                            value={sideDraft.prompt ?? ''}
                            onChange={(e) =>
                              setSideDraft((prev) => ({ ...prev, prompt: e.target.value }))
                            }
                            className="w-full p-2.5 rounded-xl resize-y focus:outline-none"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </label>
                      )}

                      {leftContent.ttsText !== undefined && (
                        <label className="block">
                          <span className="block text-[11px] font-bold mb-1">
                            Guion de locución (audio) ({targetLang.toUpperCase()})
                          </span>
                          <textarea
                            rows={3}
                            value={sideDraft.ttsText ?? ''}
                            onChange={(e) =>
                              setSideDraft((prev) => ({ ...prev, ttsText: e.target.value }))
                            }
                            className="w-full p-2.5 rounded-xl resize-y focus:outline-none"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </label>
                      )}

                      {Array.isArray(leftContent.options) && leftContent.options.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-bold">
                            Opciones de respuesta ({targetLang.toUpperCase()})
                          </span>
                          {leftContent.options.map((_, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={sideDraft.options?.[idx] ?? ''}
                              onChange={(e) =>
                                setSideDraft((prev) => {
                                  const nextOpts = leftContent.options!.map(
                                    (__, i) => prev.options?.[i] ?? ''
                                  );
                                  nextOpts[idx] = e.target.value;
                                  return { ...prev, options: nextOpts };
                                })
                              }
                              placeholder={`Opción ${idx + 1}`}
                              className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {Array.isArray(leftContent.orderingItems) && leftContent.orderingItems.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-bold">
                            Elementos a ordenar ({targetLang.toUpperCase()})
                          </span>
                          {leftContent.orderingDirection !== undefined && (
                            <input
                              type="text"
                              value={sideDraft.orderingDirection ?? ''}
                              onChange={(e) =>
                                setSideDraft((prev) => ({
                                  ...prev,
                                  orderingDirection: e.target.value,
                                }))
                              }
                              placeholder="Criterio de ordenación"
                              className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          )}
                          {leftContent.orderingItems.map((_, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={sideDraft.orderingItems?.[idx] ?? ''}
                              onChange={(e) =>
                                setSideDraft((prev) => {
                                  const nextItems = leftContent.orderingItems!.map(
                                    (__, i) => prev.orderingItems?.[i] ?? ''
                                  );
                                  nextItems[idx] = e.target.value;
                                  return { ...prev, orderingItems: nextItems };
                                })
                              }
                              placeholder={`Elemento ${idx + 1}`}
                              className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {Array.isArray(leftContent.setLabels) && leftContent.setLabels.length === 2 && (
                        <div className="grid grid-cols-2 gap-2">
                          {[0, 1].map((idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={sideDraft.setLabels?.[idx] ?? ''}
                              onChange={(e) =>
                                setSideDraft((prev) => {
                                  const pair: [string, string] = [
                                    prev.setLabels?.[0] ?? '',
                                    prev.setLabels?.[1] ?? '',
                                  ];
                                  pair[idx as 0 | 1] = e.target.value;
                                  return { ...prev, setLabels: pair };
                                })
                              }
                              placeholder={`Conjunto ${idx === 0 ? 'A' : 'B'}`}
                              className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                              style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-main)',
                                border: '1px solid var(--border-card)',
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {leftContent.unit !== undefined && leftContent.unit !== '' && (
                        <label className="block">
                          <span className="block text-[11px] font-bold mb-1">
                            Unidad ({targetLang.toUpperCase()})
                          </span>
                          <input
                            type="text"
                            value={sideDraft.unit ?? ''}
                            onChange={(e) =>
                              setSideDraft((prev) => ({ ...prev, unit: e.target.value }))
                            }
                            className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </label>
                      )}

                      {leftContent.hint !== undefined && leftContent.hint !== '' && (
                        <label className="block">
                          <span className="block text-[11px] font-bold mb-1">
                            Pista CPA ({targetLang.toUpperCase()})
                          </span>
                          <input
                            type="text"
                            value={sideDraft.hint ?? ''}
                            onChange={(e) =>
                              setSideDraft((prev) => ({ ...prev, hint: e.target.value }))
                            }
                            className="w-full h-9 px-3 rounded-lg text-xs focus:outline-none"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </label>
                      )}

                      {leftContent.explanation !== undefined && leftContent.explanation !== '' && (
                        <label className="block">
                          <span className="block text-[11px] font-bold mb-1">
                            Explicación ({targetLang.toUpperCase()})
                          </span>
                          <textarea
                            rows={2}
                            value={sideDraft.explanation ?? ''}
                            onChange={(e) =>
                              setSideDraft((prev) => ({ ...prev, explanation: e.target.value }))
                            }
                            className="w-full p-2.5 rounded-xl text-xs resize-y focus:outline-none"
                            style={{
                              backgroundColor: 'var(--bg-card)',
                              color: 'var(--text-main)',
                              border: '1px solid var(--border-card)',
                            }}
                          />
                        </label>
                      )}

                      {Array.isArray(leftContent.questions) && leftContent.questions.length > 0 && (
                        <div className="space-y-2.5">
                          <span className="block text-[11px] font-bold">
                            Preguntas traducidas ({targetLang.toUpperCase()})
                          </span>
                          {leftContent.questions.map((lq, qi) => {
                            const tq = sideDraft.questions?.[qi] || {
                              prompt: '',
                              options: lq.options.map(() => ''),
                              explanation: '',
                            };
                            return (
                              <div
                                key={qi}
                                className="p-3 rounded-xl space-y-2"
                                style={{
                                  backgroundColor: 'var(--bg-card)',
                                  border: '1px solid var(--border-card)',
                                }}
                              >
                                <input
                                  type="text"
                                  value={tq.prompt}
                                  onChange={(e) =>
                                    setSideDraft((prev) => {
                                      const nextQs = leftContent.questions!.map((baseQ, idx) =>
                                        prev.questions?.[idx] || {
                                          prompt: '',
                                          options: baseQ.options.map(() => ''),
                                          explanation: '',
                                        }
                                      );
                                      nextQs[qi] = { ...nextQs[qi], prompt: e.target.value };
                                      return { ...prev, questions: nextQs };
                                    })
                                  }
                                  placeholder={`Pregunta ${qi + 1}`}
                                  className="w-full h-9 px-2.5 rounded-lg text-xs font-bold focus:outline-none"
                                  style={{
                                    backgroundColor: 'var(--bg-canvas)',
                                    border: '1px solid var(--border-card)',
                                  }}
                                />
                                {lq.options.map((_, oi) => (
                                  <input
                                    key={oi}
                                    type="text"
                                    value={tq.options?.[oi] ?? ''}
                                    onChange={(e) =>
                                      setSideDraft((prev) => {
                                        const nextQs = leftContent.questions!.map((baseQ, idx) =>
                                          prev.questions?.[idx] || {
                                            prompt: '',
                                            options: baseQ.options.map(() => ''),
                                            explanation: '',
                                          }
                                        );
                                        const nextOpts = lq.options.map(
                                          (__, oIdx) => nextQs[qi].options?.[oIdx] ?? ''
                                        );
                                        nextOpts[oi] = e.target.value;
                                        nextQs[qi] = { ...nextQs[qi], options: nextOpts };
                                        return { ...prev, questions: nextQs };
                                      })
                                    }
                                    placeholder={`Opción ${oi + 1}`}
                                    className="w-full h-8 px-2.5 rounded-lg text-xs focus:outline-none"
                                    style={{
                                      backgroundColor: 'var(--bg-canvas)',
                                      border: '1px solid var(--border-card)',
                                    }}
                                  />
                                ))}
                                {lq.explanation !== undefined && lq.explanation !== '' && (
                                  <input
                                    type="text"
                                    value={tq.explanation ?? ''}
                                    onChange={(e) =>
                                      setSideDraft((prev) => {
                                        const nextQs = leftContent.questions!.map((baseQ, idx) =>
                                          prev.questions?.[idx] || {
                                            prompt: '',
                                            options: baseQ.options.map(() => ''),
                                            explanation: '',
                                          }
                                        );
                                        nextQs[qi] = {
                                          ...nextQs[qi],
                                          explanation: e.target.value,
                                        };
                                        return { ...prev, questions: nextQs };
                                      })
                                    }
                                    placeholder="Explicación de la pregunta"
                                    className="w-full h-8 px-2.5 rounded-lg text-xs focus:outline-none"
                                    style={{
                                      backgroundColor: 'var(--bg-canvas)',
                                      border: '1px solid var(--border-card)',
                                    }}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Pie de acciones */}
              <div
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0"
                style={{ borderTop: '1px solid var(--border-card)' }}
              >
                <button
                  type="button"
                  onClick={() => setTranslationEditorTarget(null)}
                  className="oculux-cycle-btn px-4 py-2 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-main)',
                  }}
                >
                  Cancelar
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={sideSaving}
                    onClick={() => handleSaveSideTranslation('draft')}
                    className="oculux-cycle-btn px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.14)',
                      color: '#b45309',
                      borderColor: 'rgba(245, 158, 11, 0.45)',
                    }}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Guardar borrador (draft)
                  </button>
                  <button
                    type="button"
                    disabled={sideSaving || !sideDraft.title?.trim()}
                    onClick={() => handleSaveSideTranslation('published')}
                    className="oculux-cycle-btn px-4 py-2 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                    style={{
                      backgroundColor: 'var(--secondary)',
                      color: '#FFFFFF',
                    }}
                  >
                    <Check className="w-4 h-4" />
                    Publicar traducción (published)
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
