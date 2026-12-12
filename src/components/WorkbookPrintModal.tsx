import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Info,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CURSOS_PRIMARIA,
  getMathModulesMeta,
  normalizeCursoPrimaria,
  type ModuloMatematicasId,
} from '../data/math';
import { formatCursoLabel, useTranslation } from '../i18n';
import type { ModuloAlumnoId, Usuario } from '../types/assessment';
import { useOculuxBridgeOptional } from '../context/OculuxContextBridge';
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
  type WorkbookScope,
} from '../utils/workbookPrintBuilder';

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
}

const EXERCISE_COUNTS: ExercisesPerMissionCount[] = [3, 5, 8];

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
  const [selectedModulo, setSelectedModulo] = useState<ModuloMatematicasId>(initialModulo);
  const [selectedMissionNum, setSelectedMissionNum] = useState<number>(defaultMissionNumber || 1);
  const [exercisesPerMission, setExercisesPerMission] = useState<ExercisesPerMissionCount>(5);
  const [includeCover, setIncludeCover] = useState<boolean>(true);
  const [includeAnswerKey, setIncludeAnswerKey] = useState<boolean>(() => !isStudent);
  const [statusNotice, setStatusNotice] = useState<{
    kind: 'success' | 'popup_blocked';
    message: string;
  } | null>(null);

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

  const stats = useMemo(
    () =>
      estimateWorkbookStats({
        curso: selectedCurso,
        scope,
        moduloId: selectedModulo,
        exercisesPerMission,
        includeCover,
        includeAnswerKey,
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
      authorizedModules,
      locale,
    ]
  );

  if (!isOpen) return null;

  const studentFullName =
    isStudent && currentUser
      ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
      : '';

  const buildCurrentWorkbook = () =>
    buildWorkbookHtml({
      curso: selectedCurso,
      locale,
      scope,
      moduloId: selectedModulo,
      missionNumber: selectedMissionNum,
      exercisesPerMission,
      includeCover,
      includeAnswerKey,
      authorizedModules,
      studentName: studentFullName || undefined,
      classroomName: classroomName || undefined,
      schoolName: schoolName || undefined,
      seedOffset: Date.now() % 997,
    });

  const handlePrintWorkbook = () => {
    if (authorizedModules.length === 0) return;
    const built = buildCurrentWorkbook();
    const res = openWorkbookPrintWindow(built.htmlStandalone);
    if (res.popupBlocked) {
      printWorkbookViaHiddenIframe(built.htmlStandalone);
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
    if (authorizedModules.length === 0) return;
    const built = buildCurrentWorkbook();
    downloadWorkbookHtml(built.htmlWithToolbar, built.fileNameBase);
    setStatusNotice({
      kind: 'success',
      message: pick({
        es: 'Archivo descargado. Ábrelo en tu navegador y pulsa «Imprimir / Guardar PDF».',
        eu: 'Fitxategia deskargatu da. Ireki nabigatzailean eta sakatu «Inprimatu / Gorde PDF».',
        ca: 'Fitxer descarregat. Obre’l al navegador i prem «Imprimir / Desar PDF».',
        gl: 'Arquivo descargado. Ábreo no navegador e preme «Imprimir / Gardar PDF».',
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
        es: 'Una ficha enfocada en una sola misión paso a paso.',
        eu: 'Misio bakar batean oinarritutako fitxa pausoz pauso.',
        ca: 'Una fitxa centrada en una sola missió pas a pas.',
        gl: 'Unha ficha enfocada nunha soa misión paso a paso.',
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
        es: 'Curso completo (Todos los módulos habilitados)',
        eu: 'Ikasturte osoa (Gaitutako modulu guztiak)',
        ca: 'Curs complet (Tots els mòduls habilitats)',
        gl: 'Curso completo (Todos os módulos habilitados)',
      }),
      desc: pick({
        es: 'Cuaderno editorial completo ordenado secuencialmente por bloques.',
        eu: 'Blokeka sekuentziatutako koaderno editorial osoa.',
        ca: 'Quadern editorial complet ordenat seqüencialment per blocs.',
        gl: 'Caderno editorial completo ordenado secuencialmente por bloques.',
      }),
    },
  ];

  const isRestrictedByGovernance = authorizedModules.length < ALL_MATH_MODULES.length;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="workbook-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white text-slate-900 rounded-2xl border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera limpia del modal */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="workbook-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 font-['Fredoka'] truncate"
              >
                {pick({
                  es: 'Generador de Cuaderno de Trabajo Imprimible',
                  eu: 'Lan-koaderno Inprimagarriaren Sortzailea',
                  ca: 'Generador de Quadern de Treball Imprimible',
                  gl: 'Xerador de Caderno de Traballo Imprimible',
                })}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {pick({
                  es: 'Formato A4 papel y lápiz con ilustraciones vectoriales y cuadrícula',
                  eu: 'A4 paper eta arkatz formatua, ilustrazio bektorialekin eta lauki-sarearekin',
                  ca: 'Format A4 paper i llapis amb il·lustracions vectorials i quadrícula',
                  gl: 'Formato A4 papel e lapis con ilustracións vectoriais e cuadrícula',
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={pick({ es: 'Cerrar', eu: 'Itxi', ca: 'Tancar', gl: 'Pechar' })}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo scrollable */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {authorizedModules.length === 0 ? (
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
          ) : (
            <>
              {/* Fila 1: Curso y Ejercicios por misión */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wb-course-select"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wide"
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
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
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

                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    {pick({
                      es: 'Ejercicios por misión',
                      eu: 'Ariketak misioko',
                      ca: 'Exercicis per missió',
                      gl: 'Exercicios por misión',
                    })}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {EXERCISE_COUNTS.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setExercisesPerMission(cnt)}
                        className={`min-h-[42px] rounded-xl border text-sm font-extrabold font-mono tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                          exercisesPerMission === cnt
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Alcance del contenido (Radio buttons) */}
              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  {pick({
                    es: 'Alcance del cuaderno',
                    eu: 'Koadernoaren irismena',
                    ca: 'Abast del quadern',
                    gl: 'Alcance do caderno',
                  })}
                </span>
                <div className="grid grid-cols-1 gap-2" role="radiogroup">
                  {scopeItems.map((item) => {
                    const checked = scope === item.id;
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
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
                          onChange={() => setScope(item.id)}
                          className="mt-1 h-4 w-4 accent-emerald-600 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900">{item.title}</div>
                          <div className="text-xs text-slate-600">{item.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Selectores condicionales de Módulo y Misión */}
              {scope !== 'curso_completo' && (
                <div
                  className={`grid grid-cols-1 ${
                    scope === 'mision' ? 'sm:grid-cols-2' : ''
                  } gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5`}
                >
                  <div className="space-y-1.5">
                    <label
                      htmlFor="wb-module-select"
                      className="block text-xs font-bold text-slate-700"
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
                      className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    >
                      {authorizedModulesMeta.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {scope === 'mision' && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="wb-mission-select"
                        className="block text-xs font-bold text-slate-700"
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
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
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

              {/* Aviso de gobernanza si hay módulos filtrados por clase/colegio o classPolicy */}
              {isRestrictedByGovernance && (
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="block">
                      {pick({
                        es: `Módulos habilitados para tu clase (${authorizedModulesMeta.length} de ${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        eu: `Zure gelan gaitutako moduluak (${authorizedModulesMeta.length}/${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        ca: `Mòduls habilitats per a la teva classe (${authorizedModulesMeta.length} de ${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                        gl: `Módulos habilitados para a túa clase (${authorizedModulesMeta.length} de ${ALL_MATH_MODULES.length}): ${authorizedModulesMeta
                          .map((m) => m.nombreCorto)
                          .join(', ')}.`,
                      })}
                    </span>
                    {lockedModulesMeta.length > 0 && (
                      <span className="block text-[11px] font-semibold text-amber-800">
                        🔒{' '}
                        {pick({
                          es: `Bloqueados por política de clase: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          eu: `Gelako politikak blokeatuta: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          ca: `Bloquejats per política de classe: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                          gl: `Bloqueados por política de clase: ${lockedModulesMeta.map((m) => m.nombreCorto).join(', ')}`,
                        })}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Opciones extra (Portada y Solucionario) */}
              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                  {pick({
                    es: 'Opciones de edición',
                    eu: 'Edizio-aukerak',
                    ca: 'Opcions d’edició',
                    gl: 'Opcións de edición',
                  })}
                </span>
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={includeCover}
                    onChange={(e) => setIncludeCover(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    {pick({
                      es: 'Incluir portada personalizada (Nombre del alumno/a, Curso, Clase y Colegio)',
                      eu: 'Gehitu azal pertsonalizatua (Ikaslearen izena, Maila, Gela eta Ikastetxea)',
                      ca: 'Inclou portada personalitzada (Nom de l’alumne/a, Curs, Classe i Escola)',
                      gl: 'Incluír portada personalizada (Nome do alumno/a, Curso, Clase e Colexio)',
                    })}
                  </span>
                </label>
                <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={includeAnswerKey}
                    onChange={(e) => setIncludeAnswerKey(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-sm font-medium text-slate-800">
                    {pick({
                      es: 'Incluir solucionario para el docente al final del cuaderno',
                      eu: 'Gehitu irakasleentzako erantzun-gida koadernoaren amaieran',
                      ca: 'Inclou solucionari per al docent al final del quadern',
                      gl: 'Incluír solucionario para o docente ao final do caderno',
                    })}
                  </span>
                </label>
              </div>

              {/* Resumen previo de extensión */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>
                    {pick({
                      es: 'Resumen del documento:',
                      eu: 'Dokumentuaren laburpena:',
                      ca: 'Resum del document:',
                      gl: 'Resumo do documento:',
                    })}
                  </span>
                </div>
                <div className="font-mono tabular-nums font-bold text-slate-900">
                  {stats.modulesCount}{' '}
                  {pick({ es: 'mód.', eu: 'mod.', ca: 'mòd.', gl: 'mód.' })} ·{' '}
                  {stats.missionsCount}{' '}
                  {pick({ es: 'mis.', eu: 'mis.', ca: 'mis.', gl: 'mis.' })} ·{' '}
                  {stats.exercisesCount}{' '}
                  {pick({ es: 'ejercicios', eu: 'ariketa', ca: 'exercicis', gl: 'exercicios' })} · ~
                  {stats.estimatedPages}{' '}
                  {pick({ es: 'págs. A4', eu: 'A4 orr.', ca: 'pàgs. A4', gl: 'páxs. A4' })}
                </div>
              </div>

              {statusNotice && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${
                    statusNotice.kind === 'popup_blocked'
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  }`}
                >
                  {statusNotice.kind === 'popup_blocked' ? (
                    <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  )}
                  <span>{statusNotice.message}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Pie de acciones */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
          >
            {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·lar', gl: 'Cancelar' })}
          </button>

          {authorizedModules.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleDownloadWorkbook}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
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
  );
};
