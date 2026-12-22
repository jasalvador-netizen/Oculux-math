import React, { useEffect, useMemo, useState } from 'react';
import {
  AlignJustify,
  BookOpen,
  CheckCircle2,
  Columns2,
  Download,
  Eye,
  FileText,
  Info,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CURSOS_PRIMARIA,
  WORK_MODEL_NONE_ID,
  buildAttachedWorkModel,
  getGimnasioBaseStepCount,
  getGimnasioStep,
  getMathModulesMeta,
  normalizeCursoPrimaria,
  savePaperWorksheetSession,
  type ModuloMatematicasId,
} from '../data/math';
import { formatCursoLabel, useTranslation } from '../i18n';
import { WorkModelPickerField } from './math/WorkModelComponents';
import type { ModuloAlumnoId, Usuario } from '../types/assessment';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';
import { getGimnasioProgress } from '../utils/mathProgressStore';
import {
  ALL_MATH_MODULES,
  buildWorkbookHtml,
  downloadWorkbookHtml,
  estimateWorkbookStats,
  getAuthorizedMathModules,
  getMissionOptionsForModule,
  openWorkbookPrintWindow,
  printWorkbookViaHiddenIframe,
  type ExercisesPerMissionCount,
  type IngenioCount,
  type IngenioPlacement,
  type WorkbookGimnasioMode,
  type WorkbookInkMode,
  type WorkbookLayoutMode,
  type WorkbookOrderMode,
  type WorkbookScope,
} from '../utils/workbookPrintBuilder';
import {
  WorkbookQrAssistantModal,
  type WorkbookAssistantSyncPayload,
} from './WorkbookQrAssistantModal';

export interface WorkbookPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoActual?: string;
  defaultModulo?: ModuloMatematicasId;
  defaultMissionNumber?: number;
  currentUser?: Usuario | null;
  allowedStudentModules?: ModuloAlumnoId[];
  allowedCourses?: string[];
  classroomName?: string;
  schoolName?: string;
  availableStudents?: Usuario[];
  trimestreActual?: number;
  activeAulaId?: string;
  onSyncWorkbookResult?: (params: WorkbookAssistantSyncPayload) => void;
}

const EXERCISE_COUNTS: ExercisesPerMissionCount[] = [6, 12];

export const WorkbookPrintModal: React.FC<WorkbookPrintModalProps> = ({
  isOpen,
  onClose,
  cursoActual,
  defaultModulo = 'maestro_numero',
  defaultMissionNumber = 1,
  currentUser,
  allowedStudentModules,
  allowedCourses,
  classroomName,
  schoolName,
  availableStudents = [],
  trimestreActual = 1,
  activeAulaId,
  onSyncWorkbookResult,
}) => {
  const { locale, pick } = useTranslation();
  const bridge = useOculuxBridgeOptional();
  const isStudent = currentUser?.rol === 'alumno';

  const effectiveAllowedStudentModules = useMemo(() => {
    const policyList = bridge?.isGoverned ? bridge.classPolicy.authorizedModules : undefined;
    if (!policyList) return allowedStudentModules;
    if (!allowedStudentModules) return policyList;
    const policySet = new Set(policyList);
    return allowedStudentModules.filter((m) => policySet.has(m));
  }, [bridge?.isGoverned, bridge?.classPolicy.authorizedModules, allowedStudentModules]);

  const authorizedModules = useMemo(
    () => getAuthorizedMathModules(ALL_MATH_MODULES, effectiveAllowedStudentModules),
    [effectiveAllowedStudentModules]
  );

  const courseOptions = useMemo(() => {
    const valid = (allowedCourses || CURSOS_PRIMARIA).filter((c) =>
      CURSOS_PRIMARIA.includes(normalizeCursoPrimaria(c))
    );
    return valid.length > 0 ? valid : CURSOS_PRIMARIA;
  }, [allowedCourses]);

  const initialModulo = authorizedModules.includes(defaultModulo)
    ? defaultModulo
    : authorizedModules[0] || defaultModulo;

  const [selectedCurso, setSelectedCurso] = useState<string>(() =>
    normalizeCursoPrimaria(cursoActual || currentUser?.curso)
  );
  const [scope, setScope] = useState<WorkbookScope>('mision');
  const [orderMode, setOrderMode] = useState<WorkbookOrderMode>('modules');
  const [selectedModulo, setSelectedModulo] = useState<ModuloMatematicasId>(initialModulo);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(defaultMissionNumber || 1);
  const [exercisesPerMission, setExercisesPerMission] = useState<ExercisesPerMissionCount>(12);
  const [includeCover, setIncludeCover] = useState<boolean>(false);
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(() => !isStudent);
  const [includeIngenio, setIncludeIngenio] = useState<boolean>(false);
  const [ingenioCount, setIngenioCount] = useState<IngenioCount>(4);
  const [ingenioPlacement, setIngenioPlacement] = useState<IngenioPlacement>('workbook_end');
  const [includeGimnasio, setIncludeGimnasio] = useState<boolean>(false);
  const [gimnasioMode, setGimnasioMode] = useState<WorkbookGimnasioMode>('current_step');
  const [showQrAssistant, setShowQrAssistant] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<WorkbookLayoutMode>('double');
  const [inkMode, setInkMode] = useState<WorkbookInkMode>('color');
  const [seedOffset, setSeedOffset] = useState<number>(() => Date.now() % 997);
  const [workModelId, setWorkModelId] = useState<string>(WORK_MODEL_NONE_ID);
  const [workModelNote, setWorkModelNote] = useState<string>('');
  const [mobileTab, setMobileTab] = useState<'config' | 'preview'>('preview');
  const [statusNotice, setStatusNotice] = useState<{
    kind: 'success' | 'popup_blocked';
    message: string;
  } | null>(null);

  const handleScopeChange = (nextScope: WorkbookScope) => {
    setScope(nextScope);
    setIncludeIngenio(nextScope === 'modulo' || nextScope === 'curso_completo');
  };

  useEffect(() => {
    if (!isOpen) return;
    setSelectedCurso(normalizeCursoPrimaria(cursoActual || currentUser?.curso));
    setSelectedModulo(
      authorizedModules.includes(defaultModulo)
        ? defaultModulo
        : authorizedModules[0] || defaultModulo
    );
    setSelectedMissionNum(defaultMissionNumber || 1);
    setIncludeAnswerKey(!isStudent);
    setSeedOffset(Date.now() % 997);
    setStatusNotice(null);
  }, [
    isOpen,
    cursoActual,
    currentUser?.curso,
    defaultModulo,
    defaultMissionNumber,
    authorizedModules,
    isStudent,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const modulesMeta = useMemo(() => getMathModulesMeta(locale), [locale]);
  const authorizedModulesMeta = useMemo(
    () => modulesMeta.filter((m) => authorizedModules.includes(m.id)),
    [modulesMeta, authorizedModules]
  );
  const lockedModulesMeta = useMemo(
    () =>
      modulesMeta.filter(
        (m) => ALL_MATH_MODULES.includes(m.id) && !authorizedModules.includes(m.id)
      ),
    [modulesMeta, authorizedModules]
  );

  const missionOptions = useMemo(
    () => getMissionOptionsForModule(selectedCurso, selectedModulo, locale),
    [selectedCurso, selectedModulo, locale]
  );

  useEffect(() => {
    if (
      missionOptions.length > 0 &&
      !missionOptions.some((m) => m.numero === selectedMissionNum)
    ) {
      setSelectedMissionNum(missionOptions[0].numero);
    }
  }, [missionOptions, selectedMissionNum]);

  const gimnasioCurrentStepMeta = useMemo(() => {
    const norm = normalizeCursoPrimaria(selectedCurso);
    const prog = getGimnasioProgress({
      alumnoId: currentUser?.id,
      alumnoNombre: currentUser?.nombre,
      curso: norm,
    });
    return getGimnasioStep(norm, prog.currentStep, locale);
  }, [selectedCurso, currentUser?.id, currentUser?.nombre, locale]);

  const gimnasioBaseStepCount = useMemo(
    () => getGimnasioBaseStepCount(normalizeCursoPrimaria(selectedCurso)),
    [selectedCurso]
  );

  const stats = useMemo(
    () =>
      estimateWorkbookStats({
        curso: selectedCurso,
        scope,
        moduloId: selectedModulo,
        exercisesPerMission,
        includeCover,
        includeAnswerKey,
        includeIngenio,
        ingenioCount,
        ingenioPlacement,
        includeGimnasio,
        gimnasioMode,
        gimnasioCurrentStep: gimnasioCurrentStepMeta.escalon,
        orderMode,
        layoutMode,
        authorizedModules,
        locale,
      }),
    [
      selectedCurso,
      scope,
      selectedModulo,
      exercisesPerMission,
      includeCover,
      includeAnswerKey,
      includeIngenio,
      ingenioCount,
      ingenioPlacement,
      includeGimnasio,
      gimnasioMode,
      gimnasioCurrentStepMeta.escalon,
      orderMode,
      layoutMode,
      authorizedModules,
      locale,
    ]
  );

  const studentFullName =
    isStudent && currentUser
      ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
      : '';

  const effectiveWorkModelModule = includeGimnasio && scope === 'mision' ? 'gimnasio' : selectedModulo;

  const attachedWorkModel = useMemo(
    () =>
      buildAttachedWorkModel({
        modelId: workModelId,
        moduleId: effectiveWorkModelModule,
        teacherNote: workModelNote,
      }),
    [workModelId, effectiveWorkModelModule, workModelNote]
  );

  const builtWorkbook = useMemo(() => {
    if (!isOpen || authorizedModules.length === 0) return null;
    return buildWorkbookHtml({
      curso: selectedCurso,
      locale,
      scope,
      orderMode,
      moduloId: selectedModulo,
      missionNumber: selectedMissionNum,
      exercisesPerMission,
      includeCover,
      includeAnswerKey,
      includeIngenio,
      ingenioCount,
      ingenioPlacement,
      includeGimnasio,
      gimnasioMode,
      gimnasioCurrentStep: gimnasioCurrentStepMeta.escalon,
      layoutMode,
      inkMode,
      authorizedModules,
      studentName: studentFullName || undefined,
      classroomName: classroomName || undefined,
      schoolName: schoolName || undefined,
      seedOffset,
      workModel: attachedWorkModel,
      baseAppUrl: typeof window !== 'undefined' ? `${window.location.origin}/` : undefined,
    });
  }, [
    isOpen,
    authorizedModules,
    selectedCurso,
    locale,
    scope,
    orderMode,
    selectedModulo,
    selectedMissionNum,
    exercisesPerMission,
    includeCover,
    includeAnswerKey,
    includeIngenio,
    ingenioCount,
    ingenioPlacement,
    includeGimnasio,
    gimnasioMode,
    gimnasioCurrentStepMeta.escalon,
    layoutMode,
    inkMode,
    studentFullName,
    classroomName,
    schoolName,
    seedOffset,
    attachedWorkModel,
  ]);

  useEffect(() => {
    if (!isOpen || !builtWorkbook?.qrShortCode) return;
    savePaperWorksheetSession({
      id: `pws_${builtWorkbook.qrShortCode}`,
      qrShortCode: builtWorkbook.qrShortCode,
      moduleId: selectedModulo,
      curso: normalizeCursoPrimaria(selectedCurso),
      title: builtWorkbook.documentTitle,
      missionId: String(selectedMissionNum),
      workModel: attachedWorkModel,
      createdAt: new Date().toISOString(),
    });
  }, [
    isOpen,
    builtWorkbook?.qrShortCode,
    builtWorkbook?.documentTitle,
    selectedModulo,
    selectedCurso,
    selectedMissionNum,
    attachedWorkModel,
  ]);

  if (!isOpen) return null;

  const handlePrintWorkbook = () => {
    if (!builtWorkbook) return;
    const res = openWorkbookPrintWindow(builtWorkbook.htmlStandalone);
    if (res.popupBlocked) {
      printWorkbookViaHiddenIframe(builtWorkbook.htmlStandalone);
      setStatusNotice({
        kind: 'popup_blocked',
        message: pick({
          es: 'Tu navegador bloqueó la ventana emergente de impresión. Hemos lanzado la impresión alternativa o puedes usar «Descargar PDF / Guardar vista».',
          eu: 'Nabigatzaileak inprimatzeko leiho gainerakorra blokeatu du. Ordezko inprimaketa abiarazi dugu edo «Deskargatu PDF / Gorde ikuspegia» erabil dezakezu.',
          ca: 'El navegador ha bloquejat la finestra emergent d’impressió. Hem iniciat la impressió alternativa o pots fer servir «Descarregar PDF / Desar vista».',
          gl: 'O navegador bloqueou a xanela emerxente de impresión. Lanzamos a impresión alternativa ou podes usar «Descargar PDF / Gardar vista».',
        }),
      });
    } else {
      setStatusNotice({
        kind: 'success',
        message: pick({
          es: 'Cuaderno A4 generado en una nueva ventana lista para imprimir.',
          eu: 'A4 koadernoa sortu da inprimatzeko prest dagoen leiho berri batean.',
          ca: 'Quadern A4 generat en una nova finestra llesta per imprimir.',
          gl: 'Caderno A4 xerado nunha nova xanela lista para imprimir.',
        }),
      });
    }
  };

  const handleDownloadWorkbook = () => {
    if (!builtWorkbook) return;
    downloadWorkbookHtml(builtWorkbook.htmlWithToolbar, builtWorkbook.fileNameBase);
    setStatusNotice({
      kind: 'success',
      message: pick({
        es: 'Archivo descargado. Ábrelo en tu navegador y pulsa «Imprimir / PDF».',
        eu: 'Fitxategia deskargatu da. Ireki nabigatzailean eta sakatu «Inprimatu / PDF».',
        ca: 'Fitxer descarregat. Obre’l al navegador i prem «Imprimir / PDF».',
        gl: 'Arquivo descargado. Ábreo no navegador e preme «Imprimir / PDF».',
      }),
    });
  };

  const scopeItems: { id: WorkbookScope; title: string; desc: string }[] = [
    {
      id: 'mision',
      title: pick({
        es: 'Misión concreta',
        eu: 'Misio jakin bat',
        ca: 'Missió concreta',
        gl: 'Misión concreta',
      }),
      desc: pick({
        es: 'Ficha compacta centrada en una sola misión.',
        eu: 'Misio bakar batean oinarritutako fitxa trinkoa.',
        ca: 'Fitxa compacta centrada en una sola missió.',
        gl: 'Ficha compacta enfocada nunha soa misión.',
      }),
    },
    {
      id: 'modulo',
      title: pick({
        es: 'Módulo / Bloque completo',
        eu: 'Modulu / Bloke osoa',
        ca: 'Mòdul / Bloc complet',
        gl: 'Módulo / Bloque completo',
      }),
      desc: pick({
        es: 'Las 12 misiones completas de un bloque temático.',
        eu: 'Bloke tematiko bateko 12 misio osoak.',
        ca: 'Les 12 missions completes d’un bloc temàtic.',
        gl: 'As 12 misións completas dun bloque temático.',
      }),
    },
    {
      id: 'curso_completo',
      title: pick({
        es: 'Curso completo (Módulos habilitados)',
        eu: 'Ikasturte osoa (Gaitutako moduluak)',
        ca: 'Curs complet (Mòduls habilitats)',
        gl: 'Curso completo (Módulos habilitados)',
      }),
      desc: pick({
        es: 'Cuaderno editorial completo ordenado por bloques.',
        eu: 'Blokeka ordenatutako koaderno editorial osoa.',
        ca: 'Quadern editorial complet ordenat per blocs.',
        gl: 'Caderno editorial completo ordenado por bloques.',
      }),
    },
  ];

  const isRestrictedByGovernance = authorizedModules.length < ALL_MATH_MODULES.length;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbook-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-2xl border border-slate-200 max-w-6xl w-full shadow-2xl overflow-hidden flex flex-col h-[95vh] sm:h-[92vh] max-h-[96vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera limpia del modal */}
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="workbook-modal-title"
                className="text-sm sm:text-base font-extrabold text-slate-900 font-['Fredoka'] truncate"
              >
                {pick({
                  es: 'Generador de Cuadernos Imprimibles (A4)',
                  eu: 'Lan-koaderno Inprimagarrien Sortzailea (A4)',
                  ca: 'Generador de Quaderns Imprimibles (A4)',
                  gl: 'Xerador de Cadernos Imprimibles (A4)',
                })}
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                {pick({
                  es: 'Maquetación editorial en doble columna · Cuadrícula de libreta 5mm / 7mm',
                  eu: 'Bi zutabeko edizio-maketazioa · 5mm / 7mm koaderno-sareta',
                  ca: 'Maquetació editorial en doble columna · Quadrícula de llibreta 5mm / 7mm',
                  gl: 'Maquetación editorial en doble columna · Cuadrícula de libreta 5mm / 7mm',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authorizedModules.length > 0 && (
              <div className="flex lg:hidden rounded-xl border border-slate-200 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setMobileTab('config')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mobileTab === 'config'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{pick({ es: 'Ajustes', eu: 'Ezarpenak', ca: 'Ajustos', gl: 'Axustes' })}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('preview')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mobileTab === 'preview'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{pick({ es: 'Vista A4', eu: 'A4 ikuspegia', ca: 'Vista A4', gl: 'Vista A4' })}</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label={pick({ es: 'Cerrar', eu: 'Itxi', ca: 'Tancar', gl: 'Pechar' })}
              className="min-h-[38px] min-w-[38px] rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cuerpo principal: Configuración izquierda + Vista previa A4 derecha */}
        {authorizedModules.length === 0 ? (
          <div className="p-6 flex-1 overflow-y-auto">
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">
                  {pick({
                    es: 'No tienes módulos matemáticos habilitados para imprimir.',
                    eu: 'Ez duzu matematika-modulurik gaituta inprimatzeko.',
                    ca: 'No tens mòduls matemàtics habilitats per imprimir.',
                    gl: 'Non tes módulos matemáticos habilitados para imprimir.',
                  })}
                </p>
                <p className="text-xs mt-1 text-amber-800">
                  {pick({
                    es: 'Contacta con tu profesorado para habilitar al menos un módulo en tu clase.',
                    eu: 'Jarri harremanetan zure irakaslearekin gelan gutxienez modulu bat gaitzeko.',
                    ca: 'Contacta amb el teu professorat per habilitar almenys un mòdul a la teva classe.',
                    gl: 'Contacta co teu profesorado para habilitar polo menos un módulo na túa clase.',
                  })}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
            {/* Panel izquierdo de configuración */}
            <aside
              className={`${
                mobileTab === 'config' ? 'flex' : 'hidden'
              } lg:flex lg:w-[335px] xl:w-[360px] shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-slate-200 bg-white overflow-y-auto flex-1 min-h-0 p-4 space-y-4 print:hidden`}
            >
              {/* Curso y Ejercicios por misión */}
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="wb-course-select"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide"
                  >
                    {pick({
                      es: 'Curso (1.º a 6.º EP)',
                      eu: 'Maila (LH 1 - LH 6)',
                      ca: 'Curs (1r a 6è EP)',
                      gl: 'Curso (1.º a 6.º EP)',
                    })}
                  </label>
                  <select
                    id="wb-course-select"
                    value={selectedCurso}
                    onChange={(e) => setSelectedCurso(e.target.value)}
                    className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    {courseOptions.map((c) => {
                      const norm = normalizeCursoPrimaria(c);
                      return (
                        <option key={norm} value={norm}>
                          {formatCursoLabel(norm, locale)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                    {pick({
                      es: 'Ejercicios por misión',
                      eu: 'Ariketak misioko',
                      ca: 'Exercicis per missió',
                      gl: 'Exercicios por misión',
                    })}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {EXERCISE_COUNTS.map((cnt) => {
                      const label = cnt === 6 
                        ? pick({ es: '6 act. (Ficha rápida)', eu: '6 ar. (Fitxa azkarra)', ca: '6 act. (Fitxa ràpida)', gl: '6 act. (Ficha rápida)' })
                        : pick({ es: '12 act. (Misión completa)', eu: '12 ar. (Misio osoa)', ca: '12 act. (Missió completa)', gl: '12 act. (Misión completa)' });
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setExercisesPerMission(cnt)}
                          className={`min-h-[40px] px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-all ${
                            exercisesPerMission === cnt
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                              : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Alcance del contenido */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  {pick({
                    es: 'Alcance del cuaderno',
                    eu: 'Koadernoaren irismena',
                    ca: 'Abast del quadern',
                    gl: 'Alcance do caderno',
                  })}
                </span>
                <div className="grid grid-cols-1 gap-1.5" role="radiogroup">
                  {scopeItems.map((item) => {
                    const checked = scope === item.id;
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition-colors ${
                          checked
                            ? 'border-emerald-600 bg-emerald-50/70'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="workbook-scope"
                          value={item.id}
                          checked={checked}
                          onChange={() => handleScopeChange(item.id)}
                          className="mt-0.5 h-4 w-4 accent-emerald-600 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900">{item.title}</div>
                          <div className="text-[11px] text-slate-600 leading-snug">{item.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Organización del cuaderno completo: Por Módulos vs. En Espiral */}
              {scope === 'curso_completo' && (
                <div className="space-y-1.5 rounded-xl border border-teal-200 bg-teal-50/50 p-3">
                  <span className="block text-[11px] font-bold text-teal-900 uppercase tracking-wide">
                    {pick({
                      es: 'Organización del cuaderno completo',
                      eu: 'Koaderno osoaren antolaketa',
                      ca: 'Organització del quadern complet',
                      gl: 'Organización do caderno completo',
                    })}
                  </span>
                  <div className="grid grid-cols-1 gap-1.5" role="radiogroup">
                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition-colors ${
                        orderMode === 'modules'
                          ? 'border-teal-600 bg-white shadow-xs'
                          : 'border-slate-200 bg-white/70 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="workbook-order-mode"
                        value="modules"
                        checked={orderMode === 'modules'}
                        onChange={() => setOrderMode('modules')}
                        className="mt-0.5 h-4 w-4 accent-teal-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          📚{' '}
                          {pick({
                            es: 'Por Módulos (Temático)',
                            eu: 'Moduluka (Tematikoa)',
                            ca: 'Per Mòduls (Temàtic)',
                            gl: 'Por Módulos (Temático)',
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-snug">
                          {pick({
                            es: 'Todas las misiones de cada módulo seguidas (Módulo 1 → Módulo 2…).',
                            eu: 'Modulu bakoitzeko misio guztiak jarraian (1. modulua → 2. modulua…).',
                            ca: 'Totes les missions de cada mòdul seguides (Mòdul 1 → Mòdul 2…).',
                            gl: 'Todas as misións de cada módulo seguidas (Módulo 1 → Módulo 2…).',
                          })}
                        </div>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2.5 rounded-xl border p-2 cursor-pointer transition-colors ${
                        orderMode === 'spiral'
                          ? 'border-teal-600 bg-white shadow-xs'
                          : 'border-slate-200 bg-white/70 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="workbook-order-mode"
                        value="spiral"
                        checked={orderMode === 'spiral'}
                        onChange={() => setOrderMode('spiral')}
                        className="mt-0.5 h-4 w-4 accent-teal-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          🌀{' '}
                          {pick({
                            es: 'Por Misiones en Espiral (Transversal)',
                            eu: 'Misioka Espiralean (Zeharkakoa)',
                            ca: 'Per Missions en Espiral (Transversal)',
                            gl: 'Por Misións en Espiral (Transversal)',
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-snug">
                          {pick({
                            es: 'Bloques equilibrados por nivel (Misión 1 de todos los módulos, luego Misión 2…).',
                            eu: 'Mailaka orekatutako blokeak (modulu guztietako 1. misioa, gero 2. misioa…).',
                            ca: 'Blocs equilibrats per nivell (Missió 1 de tots els mòduls, després Missió 2…).',
                            gl: 'Bloques equilibrados por nivel (Misión 1 de todos os módulos, despois Misión 2…).',
                          })}
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* Selectores condicionales de Módulo y Misión */}
              {scope !== 'curso_completo' && (
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="wb-module-select"
                      className="block text-[11px] font-bold text-slate-700"
                    >
                      {pick({
                        es: 'Módulo / Bloque temático',
                        eu: 'Modulua / Bloke tematikoa',
                        ca: 'Mòdul / Bloc temàtic',
                        gl: 'Módulo / Bloque temático',
                      })}
                    </label>
                    <select
                      id="wb-module-select"
                      value={selectedModulo}
                      onChange={(e) => setSelectedModulo(e.target.value as ModuloMatematicasId)}
                      className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    >
                      {authorizedModulesMeta.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {scope === 'mision' && (
                    <div className="space-y-1">
                      <label
                        htmlFor="wb-mission-select"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        {pick({
                          es: 'Misión concreta',
                          eu: 'Misio zehatza',
                          ca: 'Missió concreta',
                          gl: 'Misión concreta',
                        })}
                      </label>
                      <select
                        id="wb-mission-select"
                        value={selectedMissionNum}
                        onChange={(e) => setSelectedMissionNum(Number(e.target.value))}
                        className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                      >
                        {missionOptions.map((opt) => (
                          <option key={opt.numero} value={opt.numero}>
                            {opt.numero}. {opt.titulo}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Aviso de gobernanza */}
              {isRestrictedByGovernance && (
                <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="block">
                      {pick({
                        es: `Módulos habilitados (${authorizedModulesMeta.length}/${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        eu: `Gaitutako moduluak (${authorizedModulesMeta.length}/${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        ca: `Mòduls habilitats (${authorizedModulesMeta.length}/${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        gl: `Módulos habilitados (${authorizedModulesMeta.length}/${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                      })}
                    </span>
                    {lockedModulesMeta.length > 0 && (
                      <span className="block font-semibold text-amber-800">
                        🔒{' '}
                        {pick({
                          es: `Bloqueados: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          eu: `Blokeatuta: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          ca: `Bloquejats: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          gl: `Bloqueados: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                        })}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Misión 0: Taller de Algoritmos (Gimnasio Adaptativo CPA) */}
              <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeGimnasio}
                    onChange={(e) => setIncludeGimnasio(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-emerald-600 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">
                      <span className="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-emerald-700 text-white text-[10px] font-black tracking-tight">
                        M0
                      </span>
                      {pick({
                        es: 'Incluir Misión 0 (Taller de Algoritmos)',
                        eu: 'Sartu 0. Misioa (Algoritmo Tailerra)',
                        ca: 'Inclou Missió 0 (Taller d’Algoritmes)',
                        gl: 'Incluír Misión 0 (Taller de Algoritmos)',
                      })}
                    </div>
                    <div className="text-[11px] text-slate-600 leading-snug mt-0.5">
                      {pick({
                        es: 'Práctica CPA progresiva en 8 escalones con esquemas manipulativos SVG listos para imprimir.',
                        eu: '8 mailako CPA praktika progresiboa inprimatzeko prest dauden SVG eskema manipulatiboekin.',
                        ca: 'Pràctica CPA progressiva en 8 esglaons amb esquemes manipulatius SVG llestos per imprimir.',
                        gl: 'Práctica CPA progresiva en 8 chanzos con esquemas manipulativos SVG listos para imprimir.',
                      })}
                    </div>
                  </div>
                </label>

                {includeGimnasio && (
                  <div className="space-y-1.5 pt-2 border-t border-emerald-200/80" role="radiogroup">
                    <label
                      className={`flex items-start gap-2 rounded-lg border p-2 cursor-pointer transition-colors ${
                        gimnasioMode === 'current_step'
                          ? 'border-emerald-600 bg-white shadow-xs'
                          : 'border-slate-200 bg-white/75 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="wb-gimnasio-mode"
                        value="current_step"
                        checked={gimnasioMode === 'current_step'}
                        onChange={() => setGimnasioMode('current_step')}
                        className="mt-0.5 h-3.5 w-3.5 accent-emerald-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          {pick({
                            es: 'Nivel actual del alumno',
                            eu: 'Ikaslearen uneko maila',
                            ca: 'Nivell actual de l’alumne',
                            gl: 'Nivel actual do alumno',
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-snug">
                          {pick({
                            es: `Escalón ${gimnasioCurrentStepMeta.escalon} de ${gimnasioBaseStepCount}: ${gimnasioCurrentStepMeta.titulo}`,
                            eu: `${gimnasioCurrentStepMeta.escalon}. maila (${gimnasioBaseStepCount}tik): ${gimnasioCurrentStepMeta.titulo}`,
                            ca: `Esglaó ${gimnasioCurrentStepMeta.escalon} de ${gimnasioBaseStepCount}: ${gimnasioCurrentStepMeta.titulo}`,
                            gl: `Chanzo ${gimnasioCurrentStepMeta.escalon} de ${gimnasioBaseStepCount}: ${gimnasioCurrentStepMeta.titulo}`,
                          })}
                        </div>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-2 rounded-lg border p-2 cursor-pointer transition-colors ${
                        gimnasioMode === 'progressive_review'
                          ? 'border-emerald-600 bg-white shadow-xs'
                          : 'border-slate-200 bg-white/75 hover:bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="wb-gimnasio-mode"
                        value="progressive_review"
                        checked={gimnasioMode === 'progressive_review'}
                        onChange={() => setGimnasioMode('progressive_review')}
                        className="mt-0.5 h-3.5 w-3.5 accent-emerald-600 cursor-pointer"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900">
                          {pick({
                            es: 'Hoja de repaso progresivo',
                            eu: 'Berrikuspen progresiboko orria',
                            ca: 'Full de repàs progressiu',
                            gl: 'Folla de repaso progresivo',
                          })}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-snug">
                          {pick({
                            es: '4 retos × 8 escalones del curso (32 retos en rejilla compacta de 2 columnas).',
                            eu: 'Ikasturteko 8 mailetako 4 erronka (32 erronka 2 zutabeko sareta trinkoan).',
                            ca: '4 reptes × 8 esglaons del curs (32 reptes en graella compacta de 2 columnes).',
                            gl: '4 retos × 8 chanzos do curso (32 retos en grella compacta de 2 columnas).',
                          })}
                        </div>
                      </div>
                    </label>
                  </div>
                )}
              </div>

              {/* Rincón de Ingenio (Salón de Juegos Matemáticos) */}
              <div className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/50 p-3">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeIngenio}
                    onChange={(e) => setIncludeIngenio(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-teal-600 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">
                      🎲{' '}
                      {pick({
                        es: 'Incluir Rincón de Ingenio (Juegos Matemáticos)',
                        eu: 'Sartu Asmamena Txokoa (Matematika Jokoak)',
                        ca: 'Inclou Racó d’Enginy (Jocs Matemàtics)',
                        gl: 'Incluír Recanto de Enxeño (Xogos Matemáticos)',
                      })}
                    </div>
                    <div className="text-[11px] text-slate-600 leading-snug">
                      {pick({
                        es: 'Pirámides, cuadrados mágicos, Sudoku/KenKen, dados estratégicos, balanzas y simetrías en SVG + código QR.',
                        eu: 'Piramideak, karratu magikoak, Sudoku/KenKen, dado estrategikoak, balantzak eta simetriak SVGn + QR kodea.',
                        ca: 'Piràmides, quadrats màgics, Sudoku/KenKen, daus estratègics, balances i simetries en SVG + codi QR.',
                        gl: 'Pirámides, cadrados máxicos, Sudoku/KenKen, dados estratéxicos, balanzas e simetrías en SVG + código QR.',
                      })}
                    </div>
                  </div>
                </label>

                {includeIngenio && (
                  <div className="space-y-2 pt-1.5 border-t border-teal-200/80">
                    <div className="grid grid-cols-4 gap-1.5">
                      {([2, 3, 4, 6] as IngenioCount[]).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setIngenioCount(cnt)}
                          className={`min-h-[38px] px-1.5 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                            ingenioCount === cnt
                              ? 'bg-teal-700 text-white border-teal-800'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span className="font-mono tabular-nums">{cnt}</span>{' '}
                          {pick({
                            es: 'retos',
                            eu: 'erronka',
                            ca: 'reptes',
                            gl: 'retos',
                          })}
                        </button>
                      ))}
                    </div>

                    {scope === 'curso_completo' && orderMode === 'modules' && (
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIngenioPlacement('workbook_end')}
                          className={`min-h-[36px] px-2 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                            ingenioPlacement === 'workbook_end'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {pick({
                            es: 'Bloque de cierre',
                            eu: 'Amaierako blokea',
                            ca: 'Bloc de tancament',
                            gl: 'Bloque de peche',
                          })}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIngenioPlacement('module_end')}
                          className={`min-h-[36px] px-2 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                            ingenioPlacement === 'module_end'
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {pick({
                            es: 'Fin de cada módulo',
                            eu: 'Modulu bakoitzean',
                            ca: 'Final de cada mòdul',
                            gl: 'Fin de cada módulo',
                          })}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modelo o esquema de trabajo para la hoja impresa */}
              {!isStudent && (
                <WorkModelPickerField
                  rawModule={effectiveWorkModelModule}
                  selectedModelId={workModelId}
                  teacherNote={workModelNote}
                  onChangeModelId={setWorkModelId}
                  onChangeTeacherNote={setWorkModelNote}
                  compact
                />
              )}

              {/* Portada opcional y variante */}
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={includeCover}
                    onChange={(e) => setIncludeCover(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-800">
                    {pick({
                      es: 'Añadir página de portada e índice',
                      eu: 'Gehitu azala eta aurkibide-orria',
                      ca: 'Afegeix pàgina de portada i índex',
                      gl: 'Engadir páxina de portada e índice',
                    })}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setSeedOffset((prev) => (prev + 37) % 997)}
                  className="w-full min-h-[36px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                  <span>
                    {pick({
                      es: 'Generar nueva variante de números',
                      eu: 'Sortu zenbaki-aldaera berria',
                      ca: 'Genera una nova variant de nombres',
                      gl: 'Xerar nova variante de números',
                    })}
                  </span>
                </button>
              </div>
            </aside>

            {/* Panel derecho: Barra compacta docente + Vista previa A4 en vivo */}
            <section
              className={`${
                mobileTab === 'preview' ? 'flex' : 'hidden'
              } lg:flex flex-1 min-w-0 min-h-0 flex-col bg-slate-200/80`}
            >
              {/* Barra superior compacta de vista previa (oculta al imprimir) */}
              <div className="print:hidden bg-slate-900 text-white px-3 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {/* 1. Diseño */}
                  <div className="inline-flex items-center gap-1 bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                    <span className="text-[11px] font-bold text-slate-400 px-1.5">
                      {pick({ es: 'Diseño:', eu: 'Diseinua:', ca: 'Disseny:', gl: 'Deseño:' })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLayoutMode('double')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        layoutMode === 'double'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {pick({
                          es: 'Doble columna (Ahorro papel)',
                          eu: 'Bi zutabe (Papera aurreztu)',
                          ca: 'Doble columna (Estalvi paper)',
                          gl: 'Doble columna (Aforro papel)',
                        })}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayoutMode('single')}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        layoutMode === 'single'
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <AlignJustify className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {pick({
                          es: '1 columna (Letra grande)',
                          eu: 'Zutabe 1 (Letra handia)',
                          ca: '1 columna (Lletra gran)',
                          gl: '1 columna (Letra grande)',
                        })}
                      </span>
                    </button>
                  </div>

                  {/* 2. Modo de tinta */}
                  <div className="inline-flex items-center gap-1 bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                    <span className="text-[11px] font-bold text-slate-400 px-1.5">
                      {pick({ es: 'Tinta:', eu: 'Tinta:', ca: 'Tinta:', gl: 'Tinta:' })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInkMode('color')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        inkMode === 'color'
                          ? 'bg-sky-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {pick({ es: 'Color', eu: 'Kolorea', ca: 'Color', gl: 'Cor' })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInkMode('bw')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                        inkMode === 'bw'
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {pick({
                        es: 'Ahorro tinta / B&N',
                        eu: 'Tinta aurreztu / Z-B',
                        ca: 'Estalvi tinta / B i N',
                        gl: 'Aforro tinta / B&N',
                      })}
                    </button>
                  </div>

                  {/* 3. Solucionario docente */}
                  <label className="inline-flex items-center gap-2 bg-slate-800 rounded-lg px-2.5 py-1 border border-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeAnswerKey}
                      onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                      className="h-3.5 w-3.5 accent-emerald-400 cursor-pointer"
                    />
                    <span className="text-[11px] font-bold text-slate-100 whitespace-nowrap">
                      {pick({
                        es: 'Incluir hoja de soluciones al final',
                        eu: 'Erantzun-orria amaieran sartu',
                        ca: 'Inclou full de solucions al final',
                        gl: 'Incluír folla de solucións ao final',
                      })}
                    </span>
                  </label>
                </div>
              </div>

              {/* Visor A4 en tiempo real */}
              <div className="flex-1 min-h-0 p-2 sm:p-3 flex flex-col">
                {builtWorkbook && (
                  <iframe
                    title={builtWorkbook.documentTitle}
                    srcDoc={builtWorkbook.htmlStandalone}
                    className="w-full flex-1 rounded-lg border border-slate-300 bg-slate-200 shadow-inner"
                  />
                )}
              </div>
            </section>
          </div>
        )}

        {/* Pie de acciones y resumen */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5 shrink-0 print:hidden">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {authorizedModules.length > 0 && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-mono tabular-nums font-bold text-slate-900">
                  {stats.modulesCount} {pick({ es: 'mód.', eu: 'mod.', ca: 'mòd.', gl: 'mód.' })} ·{' '}
                  {stats.missionsCount} {pick({ es: 'mis.', eu: 'mis.', ca: 'mis.', gl: 'mis.' })} ·{' '}
                  {stats.exercisesCount}{' '}
                  {pick({ es: 'ejercicios', eu: 'ariketa', ca: 'exercicis', gl: 'exercicios' })}
                  {stats.ingenioCount ? ` · 🎲 ${stats.ingenioCount}` : ''} · ~
                  {stats.estimatedPages}{' '}
                  {pick({ es: 'págs. A4', eu: 'A4 orr.', ca: 'pàgs. A4', gl: 'páxs. A4' })}
                </span>
              </div>
            )}

            {statusNotice && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                  statusNotice.kind === 'popup_blocked'
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                }`}
              >
                {statusNotice.kind === 'popup_blocked' ? (
                  <Info className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                )}
                <span>{statusNotice.message}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·lar', gl: 'Cancelar' })}
            </button>

            {authorizedModules.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setShowQrAssistant(true)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-xs font-extrabold text-teal-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <QrCode className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    {pick({
                      es: 'Asistente QR',
                      eu: 'QR Laguntzailea',
                      ca: 'Assistent QR',
                      gl: 'Asistente QR',
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadWorkbook}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>
                    {pick({
                      es: 'Descargar PDF / Guardar vista',
                      eu: 'Deskargatu PDF / Gorde ikuspegia',
                      ca: 'Descarregar PDF / Desar vista',
                      gl: 'Descargar PDF / Gardar vista',
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintWorkbook}
                  className="min-h-[38px] px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Printer className="w-4 h-4 shrink-0" />
                  <span>
                    {pick({
                      es: 'Generar / Imprimir Cuaderno',
                      eu: 'Sortu / Inprimatu Koadernoa',
                      ca: 'Generar / Imprimir Quadern',
                      gl: 'Xerar / Imprimir Caderno',
                    })}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <WorkbookQrAssistantModal
        isOpen={showQrAssistant}
        onClose={() => setShowQrAssistant(false)}
        initialToken={builtWorkbook?.qrToken}
        defaultCurso={selectedCurso}
        defaultModulo={selectedModulo}
        defaultMissionNumber={selectedMissionNum}
        authorizedModules={authorizedModules}
        currentUser={currentUser}
        availableStudents={availableStudents}
        trimestreActual={trimestreActual}
        activeAulaId={activeAulaId}
        onSyncWorkbookResult={onSyncWorkbookResult}
      />
    </div>
  );
};
