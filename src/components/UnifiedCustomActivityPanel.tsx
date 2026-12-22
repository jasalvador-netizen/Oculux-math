import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type {
  CursoPrimaria,
  CustomActivityItem,
  CustomActivityLanguage,
  CustomActivityModule,
  CustomActivityOperation,
  CustomFlashPayload,
  CustomGimnasioPayload,
  CustomMaestroFormat,
  CustomMaestroPayload,
  CustomManipulativoTool,
  CustomManipulativosPayload,
  CustomOidoMaestroPayload,
  CustomOidoMaestroQuestion,
  CustomSalonPayload,
  CustomSalonTemplate,
  LocalizedActivityContent,
  SupportedLang,
} from '../data/math/types';
import {
  generateCustomGimnasioChallenge,
  type GimnasioChallenge,
} from '../engine/generators/gimnasioGenerators';
import {
  CUSTOM_ACTIVITY_BADGE_LABEL,
  createCustomActivityRemote,
  deleteCustomActivityRemote,
  normalizeCustomActivityClient,
  requestAiBridgeDraft,
  updateCustomActivityRemote,
  useCustomActivities,
} from '../utils/curriculumOverlayHelper';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { WorkModelPickerField } from './math/WorkModelComponents';
import { WORK_MODEL_NONE_ID, buildAttachedWorkModel } from '../data/math/workModels';

const MODULE_META: Record<
  CustomActivityModule,
  { label: string; short: string; desc: string }
> = {
  gimnasio: {
    label: 'Gimnasio (Cálculo parametrizado)',
    short: 'Gimnasio',
    desc: 'Operaciones con rangos, decimales y paso CPA con vista previa.',
  },
  maestro: {
    label: 'Problemas / Maestro / Temas Ideales',
    short: 'Maestro / IDEAL',
    desc: 'Opción múltiple, respuesta numérica o verdadero/falso.',
  },
  flash: {
    label: 'Cálculo Flash',
    short: 'Flash',
    desc: 'Rondas cronometradas de cálculo mental y decimales.',
  },
  salon: {
    label: 'Juegos de Salón y Lógica',
    short: 'Salón',
    desc: 'Plantillas de Venn/Carroll, Sudoku/Cuadrado mágico o Cartas/El 99.',
  },
  manipulativos: {
    label: 'Manipulativos CPA',
    short: 'Manipulativos',
    desc: 'Reto guiado en Base 10, Recta Numérica o Espacio y Geometría.',
  },
  oido_maestro: {
    label: 'Oído Maestro',
    short: 'Oído Maestro',
    desc: 'Texto en voz alta (TTS) con preguntas de opción múltiple.',
  },
};

const OP_LABELS: Record<CustomActivityOperation, string> = {
  suma: 'Suma (+)',
  resta: 'Resta (−)',
  multiplicacion: 'Multiplicación (×)',
  division: 'División (÷)',
};

const SALON_TEMPLATES: Array<{ id: CustomSalonTemplate; label: string }> = [
  { id: 'venn_carroll', label: 'Venn / Carroll (Clasificar)' },
  { id: 'sudoku_magico', label: 'Sudoku / Cuadrado mágico' },
  { id: 'cartas_el99', label: 'Cartas / El 99' },
];

const WORKBENCH_TOOLS: Array<{ id: CustomManipulativoTool; label: string }> = [
  { id: 'Base10Workbench', label: 'Base 10 (Bloques multibase)' },
  { id: 'NumberLineWorkbench', label: 'Recta Numérica' },
  { id: 'GeometrySpaceWorkbench', label: 'Espacio y Geometría' },
];

const GRADES: Array<1 | 2 | 3 | 4 | 5 | 6> = [1, 2, 3, 4, 5, 6];
const LANGS: CustomActivityLanguage[] = ['es', 'ca', 'eu', 'gl'];

interface UnifiedCustomActivityPanelProps {
  defaultGrade: 1 | 2 | 3 | 4 | 5 | 6;
  defaultLanguage?: CustomActivityLanguage;
  teacherId?: string;
  teacherName?: string;
  canEdit: boolean;
  isModalOpen: boolean;
  onCloseModal: () => void;
  onSaved?: (item: CustomActivityItem) => void;
}

export const UnifiedCustomActivityPanel: React.FC<UnifiedCustomActivityPanelProps> = ({
  defaultGrade,
  defaultLanguage = 'es',
  teacherId,
  teacherName,
  canEdit,
  isModalOpen,
  onCloseModal,
  onSaved,
}) => {
  const { customActivities, refresh } = useCustomActivities(undefined, undefined, false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [moduleKey, setModuleKey] = useState<CustomActivityModule>('gimnasio');
  const [grade, setGrade] = useState<1 | 2 | 3 | 4 | 5 | 6>(defaultGrade);
  const [language, setLanguage] = useState<CustomActivityLanguage>(defaultLanguage);
  const [onlyRefLang, setOnlyRefLang] = useState<boolean>(true);
  const [selectedEnabledLangs, setSelectedEnabledLangs] = useState<SupportedLang[]>([defaultLanguage]);
  const [scope, setScope] = useState<'school' | 'global'>('school');
  const [existingTranslations, setExistingTranslations] = useState<
    Partial<Record<SupportedLang, LocalizedActivityContent>>
  >({});
  const [esBridgeOpen, setEsBridgeOpen] = useState<boolean>(true);
  const [esBridgeTitle, setEsBridgeTitle] = useState<string>('');
  const [esBridgeDescription, setEsBridgeDescription] = useState<string>('');
  const [esBridgePrompt, setEsBridgePrompt] = useState<string>('');
  const [esBridgeOptions, setEsBridgeOptions] = useState<string[]>([]);
  const [esBridgeHint, setEsBridgeHint] = useState<string>('');
  const [esBridgeExplanation, setEsBridgeExplanation] = useState<string>('');
  const [esBridgeUnit, setEsBridgeUnit] = useState<string>('');
  const [esBridgeTtsText, setEsBridgeTtsText] = useState<string>('');
  const [esBridgeQuestions, setEsBridgeQuestions] = useState<
    Array<{ prompt: string; options: string[]; explanation?: string }>
  >([]);
  const [esBridgeSetLabels, setEsBridgeSetLabels] = useState<[string, string]>(['', '']);
  const [esBridgeAiSuggested, setEsBridgeAiSuggested] = useState<boolean>(false);
  const [publishEsBridge, setPublishEsBridge] = useState<boolean>(false);
  const [aiBridgeLoading, setAiBridgeLoading] = useState<boolean>(false);
  const [aiBridgeError, setAiBridgeError] = useState<string | null>(null);

  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [listFilterMod, setListFilterMod] = useState<CustomActivityModule | 'all'>('all');

  // Gimnasio
  const [gimOp, setGimOp] = useState<CustomActivityOperation>('division');
  const [gimAMin, setGimAMin] = useState<number>(10);
  const [gimAMax, setGimAMax] = useState<number>(99);
  const [gimBMin, setGimBMin] = useState<number>(2);
  const [gimBMax, setGimBMax] = useState<number>(9);
  const [gimDivDec, setGimDivDec] = useState<0 | 1 | 2>(1);
  const [gimDsrDec, setGimDsrDec] = useState<0 | 1 | 2>(1);
  const [gimRoundTo, setGimRoundTo] = useState<0 | 1 | 2>(1);
  const [gimCount, setGimCount] = useState<number>(5);
  const [gimHint, setGimHint] = useState<string>('');
  const [gimSamples, setGimSamples] = useState<GimnasioChallenge[]>([]);

  // Maestro / IDEAL
  const [mTarget, setMTarget] = useState<'maestro' | 'ideal'>('maestro');
  const [mPrompt, setMPrompt] = useState<string>('');
  const [mFormat, setMFormat] = useState<CustomMaestroFormat>('multiple_choice');
  const [mOptions, setMOptions] = useState<string[]>(['', '', '']);
  const [mCorrectIdx, setMCorrectIdx] = useState<number>(0);
  const [mNumeric, setMNumeric] = useState<string>('');
  const [mBoolean, setMBoolean] = useState<boolean>(true);
  const [mHint, setMHint] = useState<string>('');
  const [mExplanation, setMExplanation] = useState<string>('');

  // Flash
  const [fOp, setFOp] = useState<CustomActivityOperation>('multiplicacion');
  const [fMin, setFMin] = useState<number>(2);
  const [fMax, setFMax] = useState<number>(12);
  const [fDecimals, setFDecimals] = useState<boolean>(false);
  const [fDecPlaces, setFDecPlaces] = useState<1 | 2>(1);
  const [fTimeSec, setFTimeSec] = useState<number>(3);
  const [fTotalQ, setFTotalQ] = useState<number>(8);
  const [fHint, setFHint] = useState<string>('');

  // Salón
  const [sTemplate, setSTemplate] = useState<CustomSalonTemplate>('venn_carroll');
  const [sPrompt, setSPrompt] = useState<string>('');
  const [sDiff, setSDiff] = useState<'inicial' | 'intermedio' | 'avanzado'>('intermedio');
  const [sTargetNum, setSTargetNum] = useState<number>(15);
  const [sLabelA, setSLabelA] = useState<string>('Múltiplos de 2');
  const [sLabelB, setSLabelB] = useState<string>('Impares');
  const [sGridSize, setSGridSize] = useState<3 | 4 | 6>(3);
  const [sHint, setSHint] = useState<string>('');

  // Manipulativos
  const [manTool, setManTool] = useState<CustomManipulativoTool>('Base10Workbench');
  const [manPrompt, setManPrompt] = useState<string>('');
  const [manTarget, setManTarget] = useState<string>('');
  const [manUnit, setManUnit] = useState<string>('');
  const [manHint, setManHint] = useState<string>('');

  // Oído Maestro
  const [oTtsText, setOTtsText] = useState<string>('');
  const [oHint, setOHint] = useState<string>('');
  const [oQuestions, setOQuestions] = useState<CustomOidoMaestroQuestion[]>([
    { prompt: '', options: ['', '', ''], correctIndex: 0, explanation: '' },
  ]);

  // Unified Work Model / Schema
  const [workModelId, setWorkModelId] = useState<string>(WORK_MODEL_NONE_ID);
  const [workModelNote, setWorkModelNote] = useState<string>('');

  const resetEsBridgeFields = () => {
    setEsBridgeTitle('');
    setEsBridgeDescription('');
    setEsBridgePrompt('');
    setEsBridgeOptions([]);
    setEsBridgeHint('');
    setEsBridgeExplanation('');
    setEsBridgeUnit('');
    setEsBridgeTtsText('');
    setEsBridgeQuestions([]);
    setEsBridgeSetLabels(['', '']);
    setEsBridgeAiSuggested(false);
    setPublishEsBridge(false);
    setAiBridgeError(null);
  };

  const resetForm = (nextMod?: CustomActivityModule) => {
    setEditingId(null);
    setModuleKey(nextMod || 'gimnasio');
    setGrade(defaultGrade);
    setLanguage(defaultLanguage);
    setOnlyRefLang(true);
    setSelectedEnabledLangs([defaultLanguage]);
    setScope('school');
    setExistingTranslations({});
    resetEsBridgeFields();
    setTitle('');
    setDescription('');
    setStatusMsg(null);
    setGimSamples([]);
    setGimHint('');
    setMPrompt('');
    setMFormat('multiple_choice');
    setMOptions(['', '', '']);
    setMCorrectIdx(0);
    setMNumeric('');
    setMBoolean(true);
    setMHint('');
    setMExplanation('');
    setFHint('');
    setSPrompt('');
    setSHint('');
    setManPrompt('');
    setManTarget('');
    setManUnit('');
    setManHint('');
    setOTtsText('');
    setOHint('');
    setOQuestions([{ prompt: '', options: ['', '', ''], correctIndex: 0, explanation: '' }]);
    setWorkModelId(WORK_MODEL_NONE_ID);
    setWorkModelNote('');
  };

  const loadForEdit = (rawItem: CustomActivityItem) => {
    const item = normalizeCustomActivityClient(rawItem);
    const refLang = item.referenceLanguage || item.language;
    const enabled = item.enabledLanguages || [refLang];
    setEditingId(item.id);
    setModuleKey(item.module);
    setGrade(item.grade);
    setLanguage(refLang);
    setOnlyRefLang(enabled.length === 1 && enabled[0] === refLang);
    setSelectedEnabledLangs(enabled);
    setScope(item.scope || 'school');
    setExistingTranslations(item.translations || {});

    const esTr = item.translations?.es;
    if (esTr && refLang !== 'es') {
      setEsBridgeTitle(esTr.title || '');
      setEsBridgeDescription(esTr.description || '');
      setEsBridgePrompt(esTr.prompt || '');
      setEsBridgeOptions(Array.isArray(esTr.options) ? [...esTr.options] : []);
      setEsBridgeHint(esTr.hint || '');
      setEsBridgeExplanation(esTr.explanation || '');
      setEsBridgeUnit(esTr.unit || '');
      setEsBridgeTtsText(esTr.ttsText || '');
      setEsBridgeQuestions(
        Array.isArray(esTr.questions)
          ? esTr.questions.map((q) => ({
              prompt: q.prompt || '',
              options: Array.isArray(q.options) ? [...q.options] : [],
              explanation: q.explanation || '',
            }))
          : []
      );
      setEsBridgeSetLabels(
        Array.isArray(esTr.setLabels) && esTr.setLabels.length === 2
          ? [esTr.setLabels[0], esTr.setLabels[1]]
          : ['', '']
      );
      setEsBridgeAiSuggested(Boolean(esTr.aiSuggested));
      setPublishEsBridge(item.translationStatus?.es === 'published' || enabled.includes('es'));
      setAiBridgeError(null);
      setEsBridgeOpen(true);
    } else {
      resetEsBridgeFields();
    }

    setTitle(item.title);
    setDescription(item.description || '');
    setStatusMsg(null);
    const existingWm = item.workModel || (item.payload as any)?.workModel || null;
    setWorkModelId(existingWm?.id || WORK_MODEL_NONE_ID);
    setWorkModelNote(existingWm?.teacherNote || '');

    if (item.module === 'gimnasio') {
      const p = item.payload as CustomGimnasioPayload;
      setGimOp(p.operation || 'division');
      setGimAMin(p.operandARange?.[0] ?? 10);
      setGimAMax(p.operandARange?.[1] ?? 99);
      setGimBMin(p.operandBRange?.[0] ?? 2);
      setGimBMax(p.operandBRange?.[1] ?? 9);
      setGimDivDec(p.dividendDecimals ?? 0);
      setGimDsrDec(p.divisorDecimals ?? 0);
      setGimRoundTo(p.roundTo ?? 0);
      setGimCount(p.exerciseCount ?? 5);
      setGimHint(p.hint || '');
      setGimSamples([]);
    } else if (item.module === 'maestro') {
      const p = item.payload as CustomMaestroPayload;
      setMTarget(p.targetSubmodule || 'maestro');
      setMPrompt(p.prompt || '');
      setMFormat(p.format || 'multiple_choice');
      setMOptions(
        Array.isArray(p.options) && p.options.length >= 2 ? [...p.options] : ['', '', '']
      );
      setMCorrectIdx(p.correctIndex ?? 0);
      setMNumeric(
        p.correctNumericAnswer !== undefined ? String(p.correctNumericAnswer) : ''
      );
      setMBoolean(p.correctBoolean !== false);
      setMHint(p.hint || '');
      setMExplanation(p.explanation || '');
    } else if (item.module === 'flash') {
      const p = item.payload as CustomFlashPayload;
      setFOp(p.operation || 'multiplicacion');
      setFMin(p.minVal ?? 2);
      setFMax(p.maxVal ?? 12);
      setFDecimals(Boolean(p.allowDecimals));
      setFDecPlaces(p.decimalPlaces === 2 ? 2 : 1);
      setFTimeSec(p.timeLimitSec ?? 3);
      setFTotalQ(p.totalQuestions ?? 8);
      setFHint(p.hint || '');
    } else if (item.module === 'salon') {
      const p = item.payload as CustomSalonPayload;
      setSTemplate(p.template || 'venn_carroll');
      setSPrompt(p.prompt || '');
      setSDiff(p.difficulty || 'intermedio');
      setSTargetNum(p.targetSumOrLimit ?? 15);
      setSLabelA(p.setLabels?.[0] || 'Grupo A');
      setSLabelB(p.setLabels?.[1] || 'Grupo B');
      setSGridSize(p.gridSize || 3);
      setSHint(p.hint || '');
    } else if (item.module === 'manipulativos') {
      const p = item.payload as CustomManipulativosPayload;
      setManTool(p.tool || 'Base10Workbench');
      setManPrompt(p.prompt || '');
      setManTarget(String(p.targetValue ?? ''));
      setManUnit(p.unit || '');
      setManHint(p.hint || '');
    } else if (item.module === 'oido_maestro') {
      const p = item.payload as CustomOidoMaestroPayload;
      setOTtsText(p.ttsText || '');
      setOHint(p.hint || '');
      setOQuestions(
        Array.isArray(p.questions) && p.questions.length > 0
          ? p.questions.map((q) => ({
              prompt: q.prompt || '',
              options: q.options?.length >= 2 ? [...q.options] : ['', ''],
              correctIndex: q.correctIndex ?? 0,
              explanation: q.explanation || '',
            }))
          : [{ prompt: '', options: ['', '', ''], correctIndex: 0, explanation: '' }]
      );
    }
  };

  const buildCurrentSourceContentForAi = (): LocalizedActivityContent => {
    const base: LocalizedActivityContent = {
      title: title.trim() || 'Actividad personalizada',
      description: description.trim(),
    };
    if (moduleKey === 'gimnasio') {
      if (gimHint.trim()) base.hint = gimHint.trim();
    } else if (moduleKey === 'maestro') {
      if (mPrompt.trim()) base.prompt = mPrompt.trim();
      if (mFormat === 'multiple_choice') {
        const cleanOpts = mOptions.map((o) => o.trim()).filter(Boolean);
        if (cleanOpts.length > 0) base.options = cleanOpts;
      }
      if (mHint.trim()) base.hint = mHint.trim();
      if (mExplanation.trim()) base.explanation = mExplanation.trim();
    } else if (moduleKey === 'flash') {
      if (fHint.trim()) base.hint = fHint.trim();
    } else if (moduleKey === 'salon') {
      if (sPrompt.trim()) base.prompt = sPrompt.trim();
      if (sTemplate === 'venn_carroll') {
        base.setLabels = [sLabelA.trim() || 'Grupo A', sLabelB.trim() || 'Grupo B'];
      }
      if (sHint.trim()) base.hint = sHint.trim();
    } else if (moduleKey === 'manipulativos') {
      if (manPrompt.trim()) base.prompt = manPrompt.trim();
      if (manUnit.trim()) base.unit = manUnit.trim();
      if (manHint.trim()) base.hint = manHint.trim();
    } else if (moduleKey === 'oido_maestro') {
      if (oTtsText.trim()) base.ttsText = oTtsText.trim();
      if (oHint.trim()) base.hint = oHint.trim();
      const qs = oQuestions
        .map((q) => ({
          prompt: q.prompt.trim(),
          options: q.options.map((o) => o.trim()).filter(Boolean),
          ...(q.explanation?.trim() ? { explanation: q.explanation.trim() } : {}),
        }))
        .filter((q) => q.prompt);
      if (qs.length > 0) base.questions = qs;
    }
    return base;
  };

  const handleSuggestEsBridgeWithAi = async () => {
    if (!title.trim()) {
      setAiBridgeError('Escribe al menos el título en el idioma de referencia antes de sugerir el borrador en ES.');
      return;
    }
    setAiBridgeLoading(true);
    setAiBridgeError(null);
    setEsBridgeOpen(true);
    try {
      const result = await requestAiBridgeDraft({
        sourceLang: language,
        targetLang: 'es',
        grade,
        module: moduleKey,
        sourceContent: buildCurrentSourceContentForAi(),
      });
      if (!result.success || !result.draft) {
        setAiBridgeError(result.error || 'No se pudo generar el borrador en Castellano.');
        return;
      }
      const d = result.draft;
      setEsBridgeTitle(d.title || '');
      setEsBridgeDescription(d.description || '');
      setEsBridgePrompt(d.prompt || '');
      setEsBridgeOptions(Array.isArray(d.options) ? [...d.options] : []);
      setEsBridgeHint(d.hint || '');
      setEsBridgeExplanation(d.explanation || '');
      setEsBridgeUnit(d.unit || '');
      setEsBridgeTtsText(d.ttsText || '');
      setEsBridgeQuestions(
        Array.isArray(d.questions)
          ? d.questions.map((q) => ({
              prompt: q.prompt || '',
              options: Array.isArray(q.options) ? [...q.options] : [],
              explanation: q.explanation || '',
            }))
          : []
      );
      if (Array.isArray(d.setLabels) && d.setLabels.length === 2) {
        setEsBridgeSetLabels([d.setLabels[0], d.setLabels[1]]);
      }
      setEsBridgeAiSuggested(true);
      setPublishEsBridge(false);
      gameAudio.playSuccess();
    } finally {
      setAiBridgeLoading(false);
    }
  };

  const handleTestGimnasio = () => {
    const cursoStr = `${grade}º Primaria` as CursoPrimaria;
    const minA = Math.min(gimAMin, gimAMax);
    const maxA = Math.max(gimAMin, gimAMax);
    const minB = Math.min(gimBMin, gimBMax);
    const maxB = Math.max(gimBMin, gimBMax);
    const samples: GimnasioChallenge[] = [];
    for (let i = 0; i < 3; i += 1) {
      samples.push(
        generateCustomGimnasioChallenge(
          {
            operation: gimOp,
            dividendRange: [Math.max(1, minA), Math.max(1, maxA)],
            divisorRange: [Math.max(1, minB), Math.max(1, maxB)],
            dividendDecimals: gimDivDec,
            divisorDecimals: gimDsrDec,
            roundTo: gimRoundTo,
          },
          {
            curso: cursoStr,
            escalon: 9,
            stepTitle: title.trim() || 'Misión personalizada',
            hint: gimHint.trim() || undefined,
            locale: language,
          }
        )
      );
    }
    setGimSamples(samples);
    gameAudio.playPop();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    setStatusMsg(null);
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setStatusMsg({ kind: 'err', text: 'Escribe un título claro para la actividad.' });
      return;
    }

    let payload: CustomActivityItem['payload'];
    if (moduleKey === 'gimnasio') {
      if (gimAMin <= 0 || gimAMax < gimAMin || gimBMin <= 0 || gimBMax < gimBMin) {
        setStatusMsg({ kind: 'err', text: 'Revisa los rangos mínimo y máximo de los operandos.' });
        return;
      }
      payload = {
        operation: gimOp,
        operandARange: [gimAMin, gimAMax],
        operandBRange: [gimBMin, gimBMax],
        dividendDecimals: gimDivDec,
        divisorDecimals: gimDsrDec,
        roundTo: gimRoundTo,
        exerciseCount: Math.max(1, Math.min(20, Math.round(gimCount) || 5)),
        hint: gimHint.trim() || undefined,
      } satisfies CustomGimnasioPayload;
    } else if (moduleKey === 'maestro') {
      if (!mPrompt.trim()) {
        setStatusMsg({ kind: 'err', text: 'Escribe el enunciado del problema o reto.' });
        return;
      }
      if (mFormat === 'multiple_choice') {
        const cleanOpts = mOptions.map((o) => o.trim()).filter(Boolean);
        if (cleanOpts.length < 2) {
          setStatusMsg({ kind: 'err', text: 'Añade al menos 2 opciones de respuesta.' });
          return;
        }
        const safeIdx = Math.max(0, Math.min(cleanOpts.length - 1, mCorrectIdx));
        payload = {
          prompt: mPrompt.trim(),
          format: 'multiple_choice',
          options: cleanOpts,
          correctIndex: safeIdx,
          hint: mHint.trim() || undefined,
          explanation: mExplanation.trim() || undefined,
          targetSubmodule: mTarget,
        } satisfies CustomMaestroPayload;
      } else if (mFormat === 'numeric_input') {
        const numVal = Number(mNumeric.replace(',', '.'));
        if (!Number.isFinite(numVal)) {
          setStatusMsg({ kind: 'err', text: 'Introduce un número válido como respuesta correcta.' });
          return;
        }
        payload = {
          prompt: mPrompt.trim(),
          format: 'numeric_input',
          correctNumericAnswer: numVal,
          hint: mHint.trim() || undefined,
          explanation: mExplanation.trim() || undefined,
          targetSubmodule: mTarget,
        } satisfies CustomMaestroPayload;
      } else {
        payload = {
          prompt: mPrompt.trim(),
          format: 'boolean',
          correctBoolean: mBoolean,
          hint: mHint.trim() || undefined,
          explanation: mExplanation.trim() || undefined,
          targetSubmodule: mTarget,
        } satisfies CustomMaestroPayload;
      }
    } else if (moduleKey === 'flash') {
      if (fMax < fMin) {
        setStatusMsg({ kind: 'err', text: 'El valor máximo debe ser mayor o igual que el mínimo.' });
        return;
      }
      payload = {
        operation: fOp,
        minVal: fMin,
        maxVal: fMax,
        allowDecimals: fDecimals,
        decimalPlaces: fDecPlaces,
        timeLimitSec: Math.max(1, Math.min(15, Number(fTimeSec) || 3)),
        totalQuestions: Math.max(2, Math.min(20, Math.round(fTotalQ) || 8)),
        hint: fHint.trim() || undefined,
      } satisfies CustomFlashPayload;
    } else if (moduleKey === 'salon') {
      if (!sPrompt.trim()) {
        setStatusMsg({ kind: 'err', text: 'Escribe la consigna del reto de salón.' });
        return;
      }
      payload = {
        template: sTemplate,
        prompt: sPrompt.trim(),
        difficulty: sDiff,
        targetSumOrLimit: Number(sTargetNum) || 15,
        setLabels: [sLabelA.trim() || 'Grupo A', sLabelB.trim() || 'Grupo B'],
        gridSize: sGridSize,
        hint: sHint.trim() || undefined,
      } satisfies CustomSalonPayload;
    } else if (moduleKey === 'manipulativos') {
      if (!manPrompt.trim() || !manTarget.trim()) {
        setStatusMsg({ kind: 'err', text: 'Completa la consigna y el valor objetivo esperado.' });
        return;
      }
      const asNum = Number(manTarget.replace(',', '.'));
      payload = {
        tool: manTool,
        prompt: manPrompt.trim(),
        targetValue: Number.isFinite(asNum) && manTarget.trim() !== '' ? asNum : manTarget.trim(),
        unit: manUnit.trim() || undefined,
        hint: manHint.trim() || undefined,
      } satisfies CustomManipulativosPayload;
    } else {
      if (!oTtsText.trim()) {
        setStatusMsg({ kind: 'err', text: 'Escribe el texto que se leerá en voz alta (TTS).' });
        return;
      }
      const cleanedQs = oQuestions
        .map((q) => {
          const opts = q.options.map((o) => o.trim()).filter(Boolean);
          return {
            prompt: q.prompt.trim(),
            options: opts,
            correctIndex: Math.max(0, Math.min(Math.max(0, opts.length - 1), q.correctIndex)),
            explanation: q.explanation?.trim() || undefined,
          };
        })
        .filter((q) => q.prompt && q.options.length >= 2);
      if (cleanedQs.length === 0) {
        setStatusMsg({
          kind: 'err',
          text: 'Añade al menos 1 pregunta completa con enunciado y 2 opciones.',
        });
        return;
      }
      payload = {
        ttsText: oTtsText.trim(),
        questions: cleanedQs,
        hint: oHint.trim() || undefined,
      } satisfies CustomOidoMaestroPayload;
    }

    const attachedWorkModel = buildAttachedWorkModel({
      modelId: workModelId,
      moduleId: moduleKey,
      subModuleOrHint: moduleKey === 'maestro' ? mTarget : undefined,
      teacherNote: workModelNote,
    });
    payload = { ...payload, workModel: attachedWorkModel };

    const finalEnabledLangs: SupportedLang[] = onlyRefLang
      ? [language]
      : Array.from(new Set([language, ...selectedEnabledLangs]));

    const nextTranslations: Partial<Record<SupportedLang, LocalizedActivityContent>> = {
      ...existingTranslations,
    };
    const hasEsBridgeDraft =
      language !== 'es' &&
      scope === 'global' &&
      Boolean(
        esBridgeTitle.trim() ||
          esBridgePrompt.trim() ||
          esBridgeTtsText.trim() ||
          esBridgeDescription.trim()
      );
    if (hasEsBridgeDraft) {
      nextTranslations.es = {
        title: esBridgeTitle.trim() || cleanTitle,
        description: esBridgeDescription.trim(),
        ...(esBridgePrompt.trim() ? { prompt: esBridgePrompt.trim() } : {}),
        ...(esBridgeOptions.length > 0 ? { options: esBridgeOptions.map((o) => o.trim()).filter(Boolean) } : {}),
        ...(esBridgeHint.trim() ? { hint: esBridgeHint.trim() } : {}),
        ...(esBridgeExplanation.trim() ? { explanation: esBridgeExplanation.trim() } : {}),
        ...(esBridgeUnit.trim() ? { unit: esBridgeUnit.trim() } : {}),
        ...(esBridgeTtsText.trim() ? { ttsText: esBridgeTtsText.trim() } : {}),
        ...(esBridgeQuestions.length > 0 ? { questions: esBridgeQuestions } : {}),
        ...(moduleKey === 'salon' && sTemplate === 'venn_carroll' && (esBridgeSetLabels[0].trim() || esBridgeSetLabels[1].trim())
          ? { setLabels: [esBridgeSetLabels[0].trim(), esBridgeSetLabels[1].trim()] }
          : {}),
        aiSuggested: esBridgeAiSuggested,
      };
      if (publishEsBridge && !finalEnabledLangs.includes('es')) {
        finalEnabledLangs.push('es');
      } else if (!publishEsBridge) {
        const esIdx = finalEnabledLangs.indexOf('es');
        if (esIdx >= 0) finalEnabledLangs.splice(esIdx, 1);
      }
    }

    setSaving(true);
    try {
      if (editingId) {
        const editingStatus = {
          es: 'missing' as const,
          ca: 'missing' as const,
          eu: 'missing' as const,
          gl: 'missing' as const,
          ...((customActivities.find((c) => c.id === editingId)?.translationStatus) || {}),
          [language]: 'published' as const,
          ...(hasEsBridgeDraft
            ? { es: (publishEsBridge ? 'published' : 'draft') as 'published' | 'draft' }
            : {}),
        };
        const { activity, persistedRemote } = await updateCustomActivityRemote(editingId, {
          module: moduleKey,
          grade,
          language,
          referenceLanguage: language,
          scope,
          enabledLanguages: finalEnabledLangs,
          translationStatus: editingStatus,
          translations: nextTranslations,
          title: cleanTitle,
          description: description.trim(),
          payload,
          workModel: attachedWorkModel,
        });
        if (activity) {
          gameAudio.playSuccess();
          setStatusMsg({
            kind: 'ok',
            text: persistedRemote
              ? 'Actividad actualizada y disponible en el módulo del alumnado.'
              : 'Actividad actualizada localmente (sin conexión con el servidor).',
          });
          await refresh();
          onSaved?.(activity);
          resetForm(moduleKey);
        }
      } else {
        const initialStatus = {
          es: 'missing' as const,
          ca: 'missing' as const,
          eu: 'missing' as const,
          gl: 'missing' as const,
          [language]: 'published' as const,
          ...(hasEsBridgeDraft
            ? { es: (publishEsBridge ? 'published' : 'draft') as 'published' | 'draft' }
            : {}),
        };
        const { activity, persistedRemote } = await createCustomActivityRemote({
          module: moduleKey,
          grade,
          language,
          referenceLanguage: language,
          scope,
          enabledLanguages: finalEnabledLangs,
          translationStatus: initialStatus,
          translations: nextTranslations,
          ...(hasEsBridgeDraft ? { publishEsBridge } : {}),
          title: cleanTitle,
          description: description.trim(),
          payload,
          workModel: attachedWorkModel,
          createdBy: teacherId,
          createdByName: teacherName || 'Docente',
          isActive: true,
        } as any);
        gameAudio.playSuccess();
        setStatusMsg({
          kind: 'ok',
          text: persistedRemote
            ? `Guardada en ${MODULE_META[moduleKey].short} (${grade}.º · Ref. ${language.toUpperCase()}). Ya aparece con el sello «${CUSTOM_ACTIVITY_BADGE_LABEL}».`
            : `Guardada en caché local para ${MODULE_META[moduleKey].short} (${grade}.º).`,
        });
        await refresh();
        onSaved?.(activity);
        resetForm(moduleKey);
      }
    } finally {
      setSaving(false);
    }
  };

  const filteredList = useMemo(
    () =>
      listFilterMod === 'all'
        ? customActivities
        : customActivities.filter((a) => a.module === listFilterMod),
    [customActivities, listFilterMod]
  );

  const handleToggleActive = async (item: CustomActivityItem) => {
    await updateCustomActivityRemote(item.id, { isActive: !item.isActive });
    await refresh();
    gameAudio.playPop();
  };

  const handleDelete = async (id: string) => {
    await deleteCustomActivityRemote(id);
    await refresh();
    gameAudio.playPop();
  };

  return (
    <div className="space-y-4">
      {/* Compact management list of unified custom activities */}
      <section
        className="oculux-cycle-card p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-card)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--primary)' }} />
              Actividades personalizadas activas en los módulos ({customActivities.length})
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Se fusionan automáticamente en cada vista del alumnado con la etiqueta «{CUSTOM_ACTIVITY_BADGE_LABEL}».
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setListFilterMod('all')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
              style={
                listFilterMod === 'all'
                  ? { backgroundColor: 'var(--primary)', color: '#fff' }
                  : { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-muted)' }
              }
            >
              Todas
            </button>
            {(Object.keys(MODULE_META) as CustomActivityModule[]).map((mk) => (
              <button
                key={mk}
                type="button"
                onClick={() => setListFilterMod(mk)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                style={
                  listFilterMod === mk
                    ? { backgroundColor: 'var(--primary)', color: '#fff' }
                    : { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-muted)' }
                }
              >
                {MODULE_META[mk].short}
              </button>
            ))}
          </div>
        </div>

        {filteredList.length === 0 ? (
          <div
            className="p-4 rounded-xl text-xs sm:text-sm text-center"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-muted)',
              border: '1px dashed var(--border-card)',
            }}
          >
            Todavía no hay actividades personalizadas en esta categoría. Pulsa{' '}
            <strong>«+ Crear nueva actividad»</strong> para añadir la primera.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredList.map((act) => (
              <div
                key={act.id}
                className={`p-3 rounded-xl flex flex-col justify-between gap-2 transition ${
                  act.isActive ? '' : 'opacity-55'
                }`}
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-card)',
                }}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--primary) 12%, transparent)',
                        color: 'var(--primary)',
                      }}
                    >
                      {MODULE_META[act.module].short} · {act.grade}.º
                    </span>
                    <div className="flex items-center gap-1">
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor:
                            act.scope === 'global'
                              ? 'color-mix(in srgb, var(--secondary) 16%, transparent)'
                              : 'color-mix(in srgb, var(--text-muted) 12%, transparent)',
                          color: 'var(--text-main)',
                        }}
                      >
                        {act.scope === 'global' ? 'Global' : 'Centro'}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
                        style={{ color: 'var(--text-muted)' }}
                        title="Idioma de referencia"
                      >
                        Ref. {(act.referenceLanguage || act.language).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm font-extrabold leading-snug line-clamp-1">
                    {act.title}
                  </div>
                  {act.description && (
                    <p
                      className="text-xs line-clamp-2"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {act.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {LANGS.map((l) => {
                      const norm = normalizeCustomActivityClient(act);
                      const st = norm.translationStatus?.[l] || 'missing';
                      const isRef = norm.referenceLanguage === l;
                      return (
                        <span
                          key={l}
                          className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase"
                          style={
                            st === 'published'
                              ? {
                                  backgroundColor: 'color-mix(in srgb, var(--secondary) 16%, transparent)',
                                  color: 'var(--text-main)',
                                }
                              : st === 'draft'
                              ? {
                                  backgroundColor: 'rgba(245, 158, 11, 0.16)',
                                  color: 'var(--text-main)',
                                }
                              : {
                                  backgroundColor: 'color-mix(in srgb, var(--text-muted) 10%, transparent)',
                                  color: 'var(--text-muted)',
                                }
                          }
                        >
                          {l}
                          {isRef ? '★' : ''}
                        </span>
                      );
                    })}
                  </div>
                </div>
                {canEdit && (
                  <div className="flex items-center justify-end gap-1 pt-1.5 border-t" style={{ borderColor: 'var(--border-card)' }}>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(act)}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--text-muted)' }}
                      title={act.isActive ? 'Ocultar al alumnado' : 'Activar para alumnado'}
                    >
                      {act.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {act.isActive ? 'Activa' : 'Oculta'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        loadForEdit(act);
                      }}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--primary)' }}
                      title="Editar"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(act.id)}
                      className="px-2 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer text-rose-500"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal / Drawer for unified creation & editing */}
      {(isModalOpen || editingId) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-[2px]"
          onClick={() => {
            setEditingId(null);
            onCloseModal();
          }}
        >
          <div
            className="w-full max-w-2xl h-full overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-main)',
              borderLeft: '1px solid var(--border-card)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black">
                  {editingId ? 'Editar actividad personalizada' : 'Crear nueva actividad personalizada'}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                  Elige el módulo de destino; se integrará automáticamente con su tarjeta nativa.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  onCloseModal();
                }}
                className="p-2 rounded-xl cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-card)',
                }}
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 ${
                  statusMsg.kind === 'ok'
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {/* Selector de módulo de destino */}
              <div>
                <label className="block text-xs font-bold mb-1.5">Módulo de destino</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(MODULE_META) as CustomActivityModule[]).map((mk) => {
                    const active = moduleKey === mk;
                    return (
                      <button
                        key={mk}
                        type="button"
                        onClick={() => {
                          setModuleKey(mk);
                          setStatusMsg(null);
                        }}
                        className="p-2.5 rounded-xl text-left transition cursor-pointer"
                        style={
                          active
                            ? {
                                backgroundColor: 'color-mix(in srgb, var(--primary) 13%, transparent)',
                                border: '1.5px solid var(--primary)',
                                color: 'var(--text-main)',
                              }
                            : {
                                backgroundColor: 'var(--bg-canvas)',
                                border: '1px solid var(--border-card)',
                                color: 'var(--text-muted)',
                              }
                        }
                      >
                        <div className="text-xs font-extrabold">{MODULE_META[mk].short}</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>
                  {MODULE_META[moduleKey].desc}
                </p>
              </div>

              {/* Curso, idioma de referencia y metadatos comunes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Título de la actividad ({language.toUpperCase()})</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Divisiones con decimales en dividendo y divisor"
                    className="w-full h-10 px-3 rounded-xl text-sm"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-card)',
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Curso</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6)}
                    className="w-full h-10 px-2 rounded-xl text-sm"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-card)',
                    }}
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}.º Primaria
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Descripción breve ({language.toUpperCase()})</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Subtítulo que verá el alumnado en la tarjeta del módulo."
                  className="w-full h-10 px-3 rounded-xl text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-card)',
                  }}
                />
              </div>

              {/* Idioma de referencia, visibilidad y alcance Global / Centro */}
              <div
                className="p-3.5 rounded-2xl space-y-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-card)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-extrabold">
                      Idioma de referencia (ES | CA | EU | GL)
                    </label>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Crea directamente en tu idioma habitual sin obligación de redactar primero en castellano.
                    </p>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {LANGS.map((l) => {
                      const active = language === l;
                      return (
                        <button
                          key={l}
                          type="button"
                          onClick={() => {
                            setLanguage(l);
                            setSelectedEnabledLangs((prev) =>
                              prev.includes(l) ? prev : [l, ...prev]
                            );
                          }}
                          className="px-2.5 h-8 rounded-lg text-xs font-extrabold uppercase cursor-pointer transition"
                          style={
                            active
                              ? { backgroundColor: 'var(--primary)', color: '#FFFFFF' }
                              : {
                                  backgroundColor: 'var(--bg-card)',
                                  color: 'var(--text-main)',
                                  border: '1px solid var(--border-card)',
                                }
                          }
                        >
                          {l}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t" style={{ borderColor: 'var(--border-card)' }}>
                  <label className="flex items-start gap-2 text-xs cursor-pointer p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-card)' }}>
                    <input
                      type="checkbox"
                      checked={onlyRefLang}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setOnlyRefLang(checked);
                        if (checked) {
                          setSelectedEnabledLangs([language]);
                        } else {
                          setSelectedEnabledLangs((prev) => (prev.includes(language) ? prev : [language, ...prev]));
                        }
                      }}
                      className="mt-0.5 accent-indigo-600 cursor-pointer"
                    />
                    <div>
                      <span className="font-extrabold block">Mostrar solo en el idioma seleccionado ({language.toUpperCase()})</span>
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Si la app cambia a otro idioma sin traducción publicada, la actividad no se mostrará.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-start gap-2 text-xs cursor-pointer p-2 rounded-xl" style={{ backgroundColor: 'var(--bg-card)' }}>
                    <input
                      type="checkbox"
                      checked={scope === 'global'}
                      onChange={(e) => setScope(e.target.checked ? 'global' : 'school')}
                      className="mt-0.5 accent-emerald-600 cursor-pointer"
                    />
                    <div>
                      <span className="font-extrabold block">Compartir con todos los colegios (Global)</span>
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {scope === 'global'
                          ? 'Visible en la matriz global para traducir a los 4 idiomas.'
                          : 'Actividad privada de tu centro escolar.'}
                      </span>
                    </div>
                  </label>
                </div>

                {!onlyRefLang && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    <span className="font-bold" style={{ color: 'var(--text-muted)' }}>Idiomas habilitados:</span>
                    {LANGS.map((l) => {
                      const isRef = l === language;
                      const checked = isRef || selectedEnabledLangs.includes(l);
                      return (
                        <label key={l} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold uppercase cursor-pointer" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                          <input
                            type="checkbox"
                            disabled={isRef}
                            checked={checked}
                            onChange={(e) => {
                              if (isRef) return;
                              setSelectedEnabledLangs((prev) =>
                                e.target.checked
                                  ? Array.from(new Set([...prev, l]))
                                  : prev.filter((x) => x !== l)
                              );
                            }}
                          />
                          <span>{l}{isRef ? ' ★' : ''}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ---------------- FORMULARIO GIMNASIO ---------------- */}
              {moduleKey === 'gimnasio' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">Operación</label>
                      <select
                        value={gimOp}
                        onChange={(e) => setGimOp(e.target.value as CustomActivityOperation)}
                        className="w-full h-9 px-2 rounded-lg text-xs font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        {(Object.keys(OP_LABELS) as CustomActivityOperation[]).map((op) => (
                          <option key={op} value={op}>
                            {OP_LABELS[op]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Nº ejercicios</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={gimCount}
                        onChange={(e) => setGimCount(Number(e.target.value))}
                        className="w-full h-9 px-2 rounded-lg text-xs"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-card)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Redondeo cociente</label>
                      <select
                        value={gimRoundTo}
                        onChange={(e) => setGimRoundTo(Number(e.target.value) as 0 | 1 | 2)}
                        className="w-full h-9 px-2 rounded-lg text-xs"
                        style={{
                          backgroundColor: 'var(--bg-card)',
                          border: '1px solid var(--border-card)',
                        }}
                      >
                        <option value={0}>0 decimales</option>
                        <option value={1}>1 decimal</option>
                        <option value={2}>2 decimales</option>
                      </select>
                    </div>
                  </div>
                  {(gimOp === 'resta' || gimOp === 'suma') && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold opacity-75 mr-1">Tramos rápidos:</span>
                      {[
                        { label: 'Hasta C (999)', min: 100, max: 999 },
                        { label: 'Hasta UM (9.999)', min: 1000, max: 9999 },
                        { label: 'Hasta DM (99.999)', min: 10000, max: 99999 },
                        { label: 'Hasta CM (999.999)', min: 100000, max: 999999 },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setGimAMin(preset.min);
                            setGimAMax(preset.max);
                            setGimBMin(preset.min);
                            setGimBMax(preset.max);
                            setGimDivDec(0);
                            setGimDsrDec(0);
                            setGimSamples([]);
                            gameAudio.playPop();
                          }}
                          className="px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer hover:opacity-85"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            borderColor: 'var(--border-card)',
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Op. A mín</label>
                      <input type="number" value={gimAMin} onChange={(e) => setGimAMin(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Op. A máx</label>
                      <input type="number" value={gimAMax} onChange={(e) => setGimAMax(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Op. B mín</label>
                      <input type="number" value={gimBMin} onChange={(e) => setGimBMin(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Op. B máx</label>
                      <input type="number" value={gimBMax} onChange={(e) => setGimBMax(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Decimales dividendo</label>
                      <select value={gimDivDec} onChange={(e) => setGimDivDec(Number(e.target.value) as 0 | 1 | 2)} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value={0}>0 (entero)</option>
                        <option value={1}>1 decimal</option>
                        <option value={2}>2 decimales</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Decimales divisor</label>
                      <select value={gimDsrDec} onChange={(e) => setGimDsrDec(Number(e.target.value) as 0 | 1 | 2)} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value={0}>0 (entero)</option>
                        <option value={1}>1 decimal</option>
                        <option value={2}>2 decimales</option>
                      </select>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={gimHint}
                    onChange={(e) => setGimHint(e.target.value)}
                    placeholder="Pista CPA opcional (ej. Multiplica ambos por 10 o 100 antes de dividir)."
                    className="w-full h-9 px-3 rounded-lg text-xs"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                  />
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleTestGimnasio}
                      className="oculux-cycle-btn px-3 py-1.5 text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--secondary) 14%, transparent)',
                        color: 'var(--text-main)',
                      }}
                    >
                      Probar 3 ejemplos
                    </button>
                  </div>
                  {gimSamples.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      {gimSamples.map((s, i) => (
                        <div
                          key={i}
                          className="px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-xs"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-card)',
                          }}
                        >
                          <span className="font-bold">{s.prompt}</span>
                          <span className="font-mono font-black shrink-0" style={{ color: 'var(--secondary)' }}>
                            = {s.answerText}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ---------------- FORMULARIO MAESTRO / PROBLEMAS ---------------- */}
              {moduleKey === 'maestro' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold mb-1">Submódulo</label>
                      <select value={mTarget} onChange={(e) => setMTarget(e.target.value as 'maestro' | 'ideal')} className="w-full h-9 px-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value="maestro">Maestro del Número</option>
                        <option value="ideal">Problemas / Laboratorio IDEAL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Formato de respuesta</label>
                      <select value={mFormat} onChange={(e) => setMFormat(e.target.value as CustomMaestroFormat)} className="w-full h-9 px-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value="multiple_choice">Opción múltiple</option>
                        <option value="numeric_input">Respuesta numérica</option>
                        <option value="boolean">Verdadero / Falso</option>
                      </select>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={mPrompt}
                    onChange={(e) => setMPrompt(e.target.value)}
                    placeholder="Enunciado completo del problema o pregunta..."
                    className="w-full p-2.5 rounded-lg text-xs sm:text-sm"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                  />
                  {mFormat === 'multiple_choice' && (
                    <div className="space-y-2">
                      {mOptions.map((opt, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            checked={mCorrectIdx === idx}
                            onChange={() => setMCorrectIdx(idx)}
                            className="accent-emerald-600 cursor-pointer"
                            title="Marcar como correcta"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const next = [...mOptions];
                              next[idx] = e.target.value;
                              setMOptions(next);
                            }}
                            placeholder={`Opción ${idx + 1}`}
                            className="flex-1 h-9 px-2.5 rounded-lg text-xs"
                            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                          />
                          {mOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = mOptions.filter((_, i) => i !== idx);
                                setMOptions(next);
                                if (mCorrectIdx >= next.length) setMCorrectIdx(0);
                              }}
                              className="p-1.5 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      {mOptions.length < 5 && (
                        <button
                          type="button"
                          onClick={() => setMOptions([...mOptions, ''])}
                          className="text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          style={{ color: 'var(--primary)' }}
                        >
                          <Plus className="w-3.5 h-3.5" /> Añadir opción
                        </button>
                      )}
                    </div>
                  )}
                  {mFormat === 'numeric_input' && (
                    <input
                      type="text"
                      value={mNumeric}
                      onChange={(e) => setMNumeric(e.target.value)}
                      placeholder="Respuesta numérica correcta (ej. 42 o 3,5)"
                      className="w-full h-9 px-3 rounded-lg text-xs"
                      style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                    />
                  )}
                  {mFormat === 'boolean' && (
                    <div className="flex gap-2">
                      {[true, false].map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          onClick={() => setMBoolean(val)}
                          className="flex-1 h-9 rounded-lg text-xs font-bold cursor-pointer"
                          style={
                            mBoolean === val
                              ? { backgroundColor: 'var(--primary)', color: '#fff' }
                              : { backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }
                          }
                        >
                          {val ? 'Verdadero' : 'Falso'}
                        </button>
                      ))}
                    </div>
                  )}
                  <input
                    type="text"
                    value={mHint}
                    onChange={(e) => setMHint(e.target.value)}
                    placeholder="Pista CPA opcional..."
                    className="w-full h-9 px-3 rounded-lg text-xs"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                  />
                  <input
                    type="text"
                    value={mExplanation}
                    onChange={(e) => setMExplanation(e.target.value)}
                    placeholder="Explicación / retroalimentación tras responder..."
                    className="w-full h-9 px-3 rounded-lg text-xs"
                    style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                  />
                </div>
              )}

              {/* ---------------- FORMULARIO FLASH ---------------- */}
              {moduleKey === 'flash' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Operación</label>
                      <select value={fOp} onChange={(e) => setFOp(e.target.value as CustomActivityOperation)} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        {(Object.keys(OP_LABELS) as CustomActivityOperation[]).map((op) => (
                          <option key={op} value={op}>{OP_LABELS[op]}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Tiempo (seg)</label>
                      <input type="number" min={1} max={15} step={0.5} value={fTimeSec} onChange={(e) => setFTimeSec(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Preguntas ronda</label>
                      <input type="number" min={2} max={20} value={fTotalQ} onChange={(e) => setFTotalQ(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Mínimo</label>
                      <input type="number" value={fMin} onChange={(e) => setFMin(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Máximo</label>
                      <input type="number" value={fMax} onChange={(e) => setFMax(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                    <label className="flex items-center gap-1.5 h-9 text-xs font-bold cursor-pointer">
                      <input type="checkbox" checked={fDecimals} onChange={(e) => setFDecimals(e.target.checked)} />
                      Decimales
                    </label>
                    {fDecimals && (
                      <select value={fDecPlaces} onChange={(e) => setFDecPlaces(Number(e.target.value) as 1 | 2)} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value={1}>1 decimal</option>
                        <option value={2}>2 decimales</option>
                      </select>
                    )}
                  </div>
                  <input type="text" value={fHint} onChange={(e) => setFHint(e.target.value)} placeholder="Pista opcional de estrategia mental..." className="w-full h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                </div>
              )}

              {/* ---------------- FORMULARIO SALÓN ---------------- */}
              {moduleKey === 'salon' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Plantilla de juego</label>
                      <select value={sTemplate} onChange={(e) => setSTemplate(e.target.value as CustomSalonTemplate)} className="w-full h-9 px-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        {SALON_TEMPLATES.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>{tpl.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Dificultad</label>
                      <select value={sDiff} onChange={(e) => setSDiff(e.target.value as 'inicial' | 'intermedio' | 'avanzado')} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <option value="inicial">Inicial</option>
                        <option value="intermedio">Intermedio</option>
                        <option value="avanzado">Avanzado</option>
                      </select>
                    </div>
                  </div>
                  <textarea rows={2} value={sPrompt} onChange={(e) => setSPrompt(e.target.value)} placeholder="Consigna o regla principal del reto..." className="w-full p-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                  {sTemplate === 'venn_carroll' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" value={sLabelA} onChange={(e) => setSLabelA(e.target.value)} placeholder="Etiqueta grupo A" className="h-9 px-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                      <input type="text" value={sLabelB} onChange={(e) => setSLabelB(e.target.value)} placeholder="Etiqueta grupo B" className="h-9 px-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                  ) : sTemplate === 'sudoku_magico' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Tamaño</label>
                        <select value={sGridSize} onChange={(e) => setSGridSize(Number(e.target.value) as 3 | 4 | 6)} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                          <option value={3}>Cuadrado mágico 3×3</option>
                          <option value={4}>Sudoku 4×4</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold mb-1">Suma objetivo</label>
                        <input type="number" value={sTargetNum} onChange={(e) => setSTargetNum(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Meta límite (El 99)</label>
                      <input type="number" min={10} max={199} value={sTargetNum} onChange={(e) => setSTargetNum(Number(e.target.value))} className="w-full h-9 px-2 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    </div>
                  )}
                  <input type="text" value={sHint} onChange={(e) => setSHint(e.target.value)} placeholder="Pista cooperativa opcional..." className="w-full h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                </div>
              )}

              {/* ---------------- FORMULARIO MANIPULATIVOS CPA ---------------- */}
              {moduleKey === 'manipulativos' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div>
                    <label className="block text-[11px] font-bold mb-1">Herramienta manipulativa</label>
                    <select value={manTool} onChange={(e) => setManTool(e.target.value as CustomManipulativoTool)} className="w-full h-9 px-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                      {WORKBENCH_TOOLS.map((w) => (
                        <option key={w.id} value={w.id}>{w.label}</option>
                      ))}
                    </select>
                  </div>
                  <textarea rows={2} value={manPrompt} onChange={(e) => setManPrompt(e.target.value)} placeholder="Consigna guiada (ej. Construye el número 345 agrupando centenas, decenas y unidades)." className="w-full p-2.5 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={manTarget} onChange={(e) => setManTarget(e.target.value)} placeholder="Valor u objetivo (ej. 345)" className="h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                    <input type="text" value={manUnit} onChange={(e) => setManUnit(e.target.value)} placeholder="Unidad opcional (cm, €...)" className="h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                  </div>
                  <input type="text" value={manHint} onChange={(e) => setManHint(e.target.value)} placeholder="Pista CPA opcional..." className="w-full h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                </div>
              )}

              {/* ---------------- FORMULARIO OÍDO MAESTRO ---------------- */}
              {moduleKey === 'oido_maestro' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    border: '1px solid var(--border-card)',
                  }}
                >
                  <div>
                    <label className="block text-[11px] font-bold mb-1 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--primary)' }} />
                      Texto que se leerá en voz alta (TTS)
                    </label>
                    <textarea rows={3} value={oTtsText} onChange={(e) => setOTtsText(e.target.value)} placeholder="Escribe el problema o relato que escuchará el alumno antes de responder..." className="w-full p-2.5 rounded-lg text-xs sm:text-sm" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                  </div>
                  <input type="text" value={oHint} onChange={(e) => setOHint(e.target.value)} placeholder="Pista para el bloc de notas (ej. Anota el total y los grupos)..." className="w-full h-9 px-3 rounded-lg text-xs" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }} />
                  <div className="space-y-3">
                    {oQuestions.map((q, qi) => (
                      <div key={qi} className="p-3 rounded-xl space-y-2" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold">Pregunta {qi + 1}</span>
                          {oQuestions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setOQuestions(oQuestions.filter((_, i) => i !== qi))}
                              className="text-rose-500 text-xs font-bold cursor-pointer"
                            >
                              Quitar
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={q.prompt}
                          onChange={(e) => {
                            const next = [...oQuestions];
                            next[qi] = { ...next[qi], prompt: e.target.value };
                            setOQuestions(next);
                          }}
                          placeholder="Enunciado de la pregunta..."
                          className="w-full h-9 px-2.5 rounded-lg text-xs"
                          style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-card)' }}
                        />
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2">
                            <input
                              type="radio"
                              checked={q.correctIndex === oi}
                              onChange={() => {
                                const next = [...oQuestions];
                                next[qi] = { ...next[qi], correctIndex: oi };
                                setOQuestions(next);
                              }}
                              className="accent-emerald-600 cursor-pointer"
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const next = [...oQuestions];
                                const opts = [...next[qi].options];
                                opts[oi] = e.target.value;
                                next[qi] = { ...next[qi], options: opts };
                                setOQuestions(next);
                              }}
                              placeholder={`Opción ${oi + 1}`}
                              className="flex-1 h-8 px-2.5 rounded-lg text-xs"
                              style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-card)' }}
                            />
                          </div>
                        ))}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setOQuestions([
                          ...oQuestions,
                          { prompt: '', options: ['', '', ''], correctIndex: 0, explanation: '' },
                        ])
                      }
                      className="text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--primary)' }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Añadir pregunta
                    </button>
                  </div>
                </div>
              )}

              {/* ---------------- MODELO / ESQUEMA DE TRABAJO ---------------- */}
              <WorkModelPickerField
                rawModule={moduleKey}
                subModuleOrHint={moduleKey === 'maestro' ? mTarget : undefined}
                selectedModelId={workModelId}
                teacherNote={workModelNote}
                onChangeModelId={setWorkModelId}
                onChangeTeacherNote={setWorkModelNote}
                compact
              />

              {/* ---------------- VERSIÓN PUENTE EN CASTELLANO (ES) ---------------- */}
              {language !== 'es' && scope === 'global' && (
                <div
                  className="p-4 rounded-2xl space-y-3"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--secondary) 8%, var(--bg-canvas))',
                    border: '1px solid color-mix(in srgb, var(--secondary) 35%, var(--border-card))',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => setEsBridgeOpen((v) => !v)}
                        className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Versión puente en Castellano (ES)</span>
                        <span className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                          {esBridgeOpen ? '▾' : '▸'}
                        </span>
                      </button>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Facilita que los traductores de otros idiomas partan de un texto común en castellano.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={aiBridgeLoading}
                      onClick={handleSuggestEsBridgeWithAi}
                      className="oculux-cycle-btn px-3 py-1.5 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--secondary)',
                        color: '#FFFFFF',
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {aiBridgeLoading ? 'Generando...' : '✨ Sugerir borrador en ES con IA'}
                    </button>
                  </div>

                  {aiBridgeError && (
                    <div className="p-2.5 rounded-xl text-xs font-bold bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      {aiBridgeError}
                    </div>
                  )}

                  {esBridgeAiSuggested && (
                    <div className="p-2.5 rounded-xl text-xs font-bold bg-amber-500/14 text-amber-800 dark:text-amber-300 border border-amber-500/35">
                      Traducción sugerida por IA — revísala antes de publicar
                    </div>
                  )}

                  {esBridgeOpen && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={esBridgeTitle}
                        onChange={(e) => setEsBridgeTitle(e.target.value)}
                        placeholder="Título en Castellano (ES)..."
                        className="w-full h-9 px-3 rounded-lg text-xs font-semibold"
                        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                      />
                      <input
                        type="text"
                        value={esBridgeDescription}
                        onChange={(e) => setEsBridgeDescription(e.target.value)}
                        placeholder="Descripción breve en Castellano (ES)..."
                        className="w-full h-9 px-3 rounded-lg text-xs"
                        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                      />

                      {(moduleKey === 'maestro' || moduleKey === 'salon' || moduleKey === 'manipulativos') && (
                        <textarea
                          rows={2}
                          value={esBridgePrompt}
                          onChange={(e) => setEsBridgePrompt(e.target.value)}
                          placeholder="Enunciado o consigna en Castellano (ES)..."
                          className="w-full p-2.5 rounded-lg text-xs"
                          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                        />
                      )}

                      {moduleKey === 'maestro' && mFormat === 'multiple_choice' && (
                        <div className="space-y-1.5">
                          <span className="block text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                            Opciones en ES:
                          </span>
                          {mOptions.map((_, idx) => (
                            <input
                              key={idx}
                              type="text"
                              value={esBridgeOptions[idx] ?? ''}
                              onChange={(e) => {
                                const next = [...mOptions.map((__, j) => esBridgeOptions[j] ?? '')];
                                next[idx] = e.target.value;
                                setEsBridgeOptions(next);
                              }}
                              placeholder={`Opción ${idx + 1} en ES`}
                              className="w-full h-8 px-2.5 rounded-lg text-xs"
                              style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                            />
                          ))}
                        </div>
                      )}

                      {moduleKey === 'salon' && sTemplate === 'venn_carroll' && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={esBridgeSetLabels[0]}
                            onChange={(e) => setEsBridgeSetLabels([e.target.value, esBridgeSetLabels[1]])}
                            placeholder="Etiqueta A en ES"
                            className="h-8 px-2.5 rounded-lg text-xs"
                            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                          />
                          <input
                            type="text"
                            value={esBridgeSetLabels[1]}
                            onChange={(e) => setEsBridgeSetLabels([esBridgeSetLabels[0], e.target.value])}
                            placeholder="Etiqueta B en ES"
                            className="h-8 px-2.5 rounded-lg text-xs"
                            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                          />
                        </div>
                      )}

                      {moduleKey === 'manipulativos' && (
                        <input
                          type="text"
                          value={esBridgeUnit}
                          onChange={(e) => setEsBridgeUnit(e.target.value)}
                          placeholder="Unidad en ES (opcional)"
                          className="w-full h-8 px-2.5 rounded-lg text-xs"
                          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                        />
                      )}

                      {moduleKey === 'oido_maestro' && (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={esBridgeTtsText}
                            onChange={(e) => setEsBridgeTtsText(e.target.value)}
                            placeholder="Guion de audio (TTS) en Castellano (ES)..."
                            className="w-full p-2.5 rounded-lg text-xs"
                            style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                          />
                          {oQuestions.map((_, qi) => {
                            const bq = esBridgeQuestions[qi] || { prompt: '', options: ['', '', ''], explanation: '' };
                            return (
                              <div key={qi} className="p-2.5 rounded-xl space-y-1.5" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                                <span className="text-[11px] font-bold">Pregunta {qi + 1} (ES)</span>
                                <input
                                  type="text"
                                  value={bq.prompt}
                                  onChange={(e) => {
                                    const next = [...oQuestions.map((__, j) => esBridgeQuestions[j] || { prompt: '', options: ['', '', ''], explanation: '' })];
                                    next[qi] = { ...next[qi], prompt: e.target.value };
                                    setEsBridgeQuestions(next);
                                  }}
                                  placeholder="Enunciado en ES..."
                                  className="w-full h-8 px-2 rounded-lg text-xs"
                                  style={{ backgroundColor: 'var(--bg-canvas)', border: '1px solid var(--border-card)' }}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <input
                        type="text"
                        value={esBridgeHint}
                        onChange={(e) => setEsBridgeHint(e.target.value)}
                        placeholder="Pista CPA en Castellano (ES, opcional)..."
                        className="w-full h-8 px-3 rounded-lg text-xs"
                        style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                      />

                      {moduleKey === 'maestro' && (
                        <input
                          type="text"
                          value={esBridgeExplanation}
                          onChange={(e) => setEsBridgeExplanation(e.target.value)}
                          placeholder="Explicación en Castellano (ES, opcional)..."
                          className="w-full h-8 px-3 rounded-lg text-xs"
                          style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                        />
                      )}

                      <label className="flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={publishEsBridge}
                          onChange={(e) => setPublishEsBridge(e.target.checked)}
                          className="accent-emerald-600"
                        />
                        <span>Publicar versión ES inmediatamente (si no, quedará guardada como borrador puente)</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-card)' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    onCloseModal();
                  }}
                  className="oculux-cycle-btn px-4 py-2 text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || !canEdit}
                  className="oculux-cycle-btn px-5 py-2 text-xs sm:text-sm font-extrabold cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: 'var(--primary)', color: '#FFFFFF' }}
                >
                  {saving ? 'Guardando...' : editingId ? 'Guardar cambios' : 'Guardar y activar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
