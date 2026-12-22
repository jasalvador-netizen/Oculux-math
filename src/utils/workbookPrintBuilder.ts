import {
  CURSOS_PRIMARIA,
  getDetectiveMissions,
  getFlashMissions,
  getGimnasioBaseStepCount,
  getGimnasioStep,
  getGimnasioSteps,
  getIdealMissions,
  getMaestroMissions,
  getMathModulesMeta,
  getOidoMissions,
  getSalonMissions,
  normalizeCursoPrimaria,
  WORK_MODEL_NONE_ID,
  type AttachedWorkModel,
  type CursoPrimaria,
  type ModuloMatematicasId,
} from '../data/math';
import { generateGimnasioStepExamples } from '../engine/generators/gimnasioGenerators';
import { buildGimnasioPrintSvg } from './gimnasioPrintSvg';
import type { CpaScaffoldSpec, GeneratedChallenge } from '../engine/MissionEngine';
import {
  createFlashChallengeGenerator,
  type FlashChallengePayload,
} from '../engine/generators/flashGenerators';
import {
  createMaestroChallengeGenerator,
  type MaestroChallengePayload,
} from '../engine/generators/maestroGenerators';
import {
  createDetectiveChallengeGenerator,
  createIdealChallengeGenerator,
  createOidoChallengeGenerator,
  type DetectiveChallengePayload,
  type IdealChallengePayload,
  type OidoChallengePayload,
} from '../engine/generators/problemsGenerators';
import {
  createSalonChallengeGenerator,
  type SalonChallengePayload,
} from '../engine/generators/salonGenerators';
import {
  formatCursoLabel,
  formatNumberLocale,
  getActiveLocale,
  getMathGlossary,
  LOCALE_BCP47,
  setActiveLocale,
  type SupportedLocale,
} from '../i18n';
import type { ModuloAlumnoId } from '../types/assessment';

import qrcode from 'qrcode-generator';
import {
  buildIngenioPuzzles,
  type IngenioCount,
  type IngenioPlacement,
  type IngenioPuzzle,
} from './ingenioPuzzles';

export type { IngenioCount, IngenioPlacement, IngenioPuzzle };

export type WorkbookScope = 'mision' | 'modulo' | 'curso_completo';
export type WorkbookOrderMode = 'modules' | 'spiral';
export type ExercisesPerMissionCount = 6 | 12;
export type WorkbookLayoutMode = 'double' | 'single';
export type WorkbookInkMode = 'color' | 'bw';
export type PrimaryCycleId = 'ciclo1' | 'ciclo2' | 'ciclo3';
export type WorkbookGimnasioMode = 'current_step' | 'progressive_review';

export interface WorkbookBuildConfig {
  curso: string;
  locale: SupportedLocale;
  scope: WorkbookScope;
  orderMode?: WorkbookOrderMode;
  moduloId: ModuloMatematicasId;
  missionNumber: number;
  exercisesPerMission: ExercisesPerMissionCount;
  includeCover: boolean;
  includeAnswerKey: boolean;
  includeIngenio?: boolean;
  ingenioCount?: IngenioCount;
  ingenioPlacement?: IngenioPlacement;
  includeGimnasio?: boolean;
  gimnasioMode?: WorkbookGimnasioMode;
  gimnasioCurrentStep?: number;
  baseAppUrl?: string;
  layoutMode?: WorkbookLayoutMode;
  inkMode?: WorkbookInkMode;
  authorizedModules: ModuloMatematicasId[];
  studentName?: string;
  classroomName?: string;
  schoolName?: string;
  seedOffset?: number;
  workModel?: AttachedWorkModel | null;
}

export interface WorkbookMissionOption {
  numero: number;
  titulo: string;
  subtitulo?: string;
}

export interface WorkbookStats {
  modulesCount: number;
  missionsCount: number;
  exercisesCount: number;
  ingenioCount?: number;
  estimatedPages: number;
}

export interface BuiltWorkbookResult {
  htmlStandalone: string;
  htmlWithToolbar: string;
  documentTitle: string;
  fileNameBase: string;
  qrToken: string;
  qrShortCode: string;
  stats: WorkbookStats;
}

export const ALL_MATH_MODULES: ModuloMatematicasId[] = [
  'flash_numerico',
  'laboratorio_ideal',
  'maestro_numero',
  'detective_imposibles',
];

const STUDENT_TO_MATH_MODULE: Partial<Record<ModuloAlumnoId, ModuloMatematicasId>> = {
  gimnasio: 'gimnasio',
  taquitoscopio: 'flash_numerico',
  estrategias: 'laboratorio_ideal',
  oido_maestro: 'oido_matematico',
  subo_nivel: 'maestro_numero',
  detective: 'detective_imposibles',
};

const MATH_TO_STUDENT_MODULE: Record<ModuloMatematicasId, ModuloAlumnoId> = {
  gimnasio: 'gimnasio',
  salon_juegos: 'eleva',
  flash_numerico: 'taquitoscopio',
  laboratorio_ideal: 'estrategias',
  oido_matematico: 'oido_maestro',
  maestro_numero: 'subo_nivel',
  detective_imposibles: 'detective',
};

export function mapAllowedStudentModulesToMath(
  allowedStudentModules?: ModuloAlumnoId[] | null
): ModuloMatematicasId[] {
  if (!allowedStudentModules) return [...ALL_MATH_MODULES];
  const allowedSet = new Set<ModuloAlumnoId>(allowedStudentModules);
  return ALL_MATH_MODULES.filter((mathMod) =>
    allowedSet.has(MATH_TO_STUDENT_MODULE[mathMod])
  );
}

export function isStudentModuleAllowedForMath(
  mathMod: ModuloMatematicasId,
  allowedStudentModules?: ModuloAlumnoId[] | null
): boolean {
  if (!allowedStudentModules) return true;
  const mapped = MATH_TO_STUDENT_MODULE[mathMod];
  return allowedStudentModules.includes(mapped);
}

export function getAuthorizedMathModules(
  candidate?: ModuloMatematicasId[] | null,
  allowedStudentModules?: ModuloAlumnoId[] | null
): ModuloMatematicasId[] {
  const fromStudent = mapAllowedStudentModulesToMath(allowedStudentModules);
  if (!candidate || candidate.length === 0) return fromStudent;
  const candSet = new Set(candidate);
  return fromStudent.filter((m) => candSet.has(m));
}

export function studentTabToMathModule(tab?: string | null): ModuloMatematicasId | null {
  if (!tab) return null;
  return STUDENT_TO_MATH_MODULE[tab as ModuloAlumnoId] || null;
}

export function getMissionOptionsForModule(
  curso: string,
  moduloId: ModuloMatematicasId,
  locale: SupportedLocale
): WorkbookMissionOption[] {
  const norm = normalizeCursoPrimaria(curso);
  switch (moduloId) {
    case 'salon_juegos':
      return getSalonMissions(norm, locale)
        .filter((m) => m.mecanica !== 'shut_the_box' && m.mecanica !== 'tangram')
        .map((m) => ({
          numero: m.numero,
          titulo: m.titulo,
          subtitulo: m.subtitulo,
        }));
    case 'flash_numerico':
      return getFlashMissions(norm, locale).map((m) => ({
        numero: m.numero,
        titulo: m.titulo,
      }));
    case 'laboratorio_ideal':
      return getIdealMissions(norm, locale).map((m) => ({
        numero: m.numero,
        titulo: m.titulo,
        subtitulo: m.contexto,
      }));

    case 'maestro_numero':
      return getMaestroMissions(norm, locale).map((m) => ({
        numero: m.numero,
        titulo: m.titulo,
        subtitulo: m.bloqueCurricular,
      }));
    case 'detective_imposibles':
      return getDetectiveMissions(norm, locale).map((m) => ({
        numero: m.numero,
        titulo: m.titulo,
      }));
    default:
      return [];
  }
}

interface WorkbookLabels {
  brandTitle: string;
  adventureTitle: string;
  subtitleCourse: string;
  coverTagline: string;
  fieldStudent: string;
  fieldClass: string;
  fieldCourseShort: string;
  fieldSchool: string;
  fieldDate: string;
  fieldScore: string;
  indexHeading: string;
  indexHint: string;
  moduleWord: string;
  missionWord: string;
  exerciseWord: string;
  rememberTip: string;
  workAreaLabel: string;
  dataBoxLabel: string;
  opsBoxLabel: string;
  solutionLabel: string;
  selfAssessLabel: string;
  answerKeyTitle: string;
  answerKeySubtitle: string;
  pageWord: string;
  ofWord: string;
  readAloudLabel: string;
  notesKeywordsLabel: string;
  idealGuideLabel: string;
  verdictPossible: string;
  verdictImpossible: string;
  toolbarHint: string;
  toolbarPrintBtn: string;
  toolbarLayoutLabel: string;
  layoutDoubleLabel: string;
  layoutSingleLabel: string;
  toolbarInkLabel: string;
  inkColorLabel: string;
  inkBwLabel: string;
  toolbarAnswersLabel: string;
  optionsHeading: string;
  tilesAvailableLabel: string;
  poolLabel: string;
  limitLabel: string;
  targetCellLabel: string;
  classifyLabel: string;
  shapeLabel: string;
  rotationLabel: string;
  schemeDrawingLabel: string;
  idealStepI: string;
  idealDataLabel: string;
  idealQuestionLabel: string;
  idealStepD: string;
  idealDrawPrompt: string;
  idealStepE: string;
  idealPlanLabel: string;
  idealStepA: string;
  idealOpsLabel: string;
  idealStepL: string;
  idealFullSolLabel: string;
  idealCheckLabel: string;
  idealYesLabel: string;
  answerKeyDataPrefix: string;
  answerKeyOpPrefix: string;
  timeTrialLabel: string;
  flashTrainingHint: string;
  flashTotalLabel: string;
  flashMissingLabel: string;
  flashResultLabel: string;
  flashWhitePartHint: string;
  missionEndLabel: string;
  assessGreatLabel: string;
  assessGoodLabel: string;
  assessReviewLabel: string;
  spiralBlockLabel: string;
  spiralBlockSub: string;
  ingenioBadge: string;
  ingenioTitle: string;
  ingenioSubtitle: string;
  ingenioClosingLabel: string;
  ingenioQrTitle: string;
  ingenioQrHint: string;
  ingenioAnswerKeyTitle: string;
  editionCiclo1: string;
  editionCiclo2: string;
  editionCiclo3: string;
  passportTitle: string;
  passportAvatarPrompt: string;
}

const WORKBOOK_LABELS: Record<SupportedLocale, WorkbookLabels> = {
  es: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Cuaderno de Aventuras Matemáticas',
    subtitleCourse: 'Actividades manipulativas, cálculo mental y resolución de problemas',
    coverTagline: 'Edición imprimible en papel · Aprende pensando paso a paso',
    fieldStudent: 'Nombre y apellidos',
    fieldClass: 'Curso y grupo',
    fieldCourseShort: 'Curso',
    fieldSchool: 'Colegio',
    fieldDate: 'Fecha',
    fieldScore: 'Puntuación',
    indexHeading: 'Índice de Misiones',
    indexHint: 'Marca cada casilla cuando completes la misión:',
    moduleWord: 'Módulo',
    missionWord: 'Misión',
    exerciseWord: 'Ejercicio',
    rememberTip: 'Recuerda el truco',
    workAreaLabel: 'Espacio de trabajo',
    dataBoxLabel: 'Datos',
    opsBoxLabel: 'Operaciones',
    solutionLabel: 'Solución:',
    selfAssessLabel: '¿Cómo me ha salido?',
    answerKeyTitle: 'Solucionario para el docente',
    answerKeySubtitle: 'Respuestas verificadas y pautas de razonamiento CPA',
    pageWord: 'Página',
    ofWord: 'de',
    readAloudLabel: 'Lectura en voz alta (Docente)',
    notesKeywordsLabel: 'Datos clave:',
    idealGuideLabel: 'Pasos IDEAL: Identificar · Definir · Explorar · Actuar · Logros',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSIBLE',
    toolbarHint: 'Vista previa A4 lista para imprimir o guardar como PDF.',
    toolbarPrintBtn: 'Imprimir / PDF',
    toolbarLayoutLabel: 'Diseño',
    layoutDoubleLabel: 'Doble columna (Ahorro papel)',
    layoutSingleLabel: '1 columna (Letra grande)',
    toolbarInkLabel: 'Tinta',
    inkColorLabel: 'Color',
    inkBwLabel: 'Ahorro tinta / B&N',
    toolbarAnswersLabel: 'Solucionario al final',
    optionsHeading: 'Elige la respuesta correcta:',
    tilesAvailableLabel: 'Fichas libres:',
    poolLabel: 'Pozo actual',
    limitLabel: 'Límite',
    targetCellLabel: 'Completa la casilla «?»',
    classifyLabel: 'Elemento:',
    shapeLabel: 'Pieza:',
    rotationLabel: 'Giro objetivo:',
    schemeDrawingLabel: 'Esquema y operaciones',
    idealStepI: 'Identificar',
    idealDataLabel: 'Datos importantes:',
    idealQuestionLabel: '¿Qué me preguntan?:',
    idealStepD: 'Definir',
    idealDrawPrompt: 'Haz un dibujo, esquema o tabla del problema',
    idealStepE: 'Explorar',
    idealPlanLabel: 'Mi plan para resolverlo:',
    idealStepA: 'Actuar',
    idealOpsLabel: 'Operaciones:',
    idealStepL: 'Lograr',
    idealFullSolLabel: 'Solución completa:',
    idealCheckLabel: 'Comprobación: ¿Es lógico el resultado?',
    idealYesLabel: 'Sí',
    answerKeyDataPrefix: 'Datos',
    answerKeyOpPrefix: 'Planteamiento',
    timeTrialLabel: '⏱ Tiempo: ___ min · Aciertos: ___ / ___',
    flashTrainingHint: '👁️ Mira un instante y anota · Aciertos: ___ /',
    flashTotalLabel: 'Total:',
    flashMissingLabel: 'Faltan:',
    flashResultLabel: 'Resp.:',
    flashWhitePartHint: 'Parte blanca',
    missionEndLabel: 'Fin de Misión · Mi valoración:',
    assessGreatLabel: 'Genial',
    assessGoodLabel: 'Bien',
    assessReviewLabel: 'Necesito repasar',
    spiralBlockLabel: 'Bloque de Misiones',
    spiralBlockSub: 'Recorrido transversal en espiral',
    ingenioBadge: '🎲 Rincón de Ingenio',
    ingenioTitle: 'Salón de Juegos Matemáticos',
    ingenioSubtitle: 'Retos visuales y de lógica para resolver pensando paso a paso',
    ingenioClosingLabel: 'Bloque de cierre del cuaderno',
    ingenioQrTitle: 'Asistente QR',
    ingenioQrHint: 'Escanea o introduce el código para pistas y comprobación',
    ingenioAnswerKeyTitle: '🎲 Rincón de Ingenio — Soluciones',
    editionCiclo1: 'Edición Aventuras',
    editionCiclo2: 'Edición Exploradores',
    editionCiclo3: 'Edición Pro-Studio',
    passportTitle: 'Pasaporte de Explorador',
    passportAvatarPrompt: 'Mi avatar',
  },
  eu: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Matematika Abenturen Koadernoa',
    subtitleCourse: 'Jarduera manipulatiboak, buruzko kalkulua eta problemen ebazpena',
    coverTagline: 'Paperean inprimatzeko edizioa · Ikasi pausoz pauso pentsatuz',
    fieldStudent: 'Izen-abizenak',
    fieldClass: 'Maila eta taldea',
    fieldCourseShort: 'Maila',
    fieldSchool: 'Ikastetxea',
    fieldDate: 'Data',
    fieldScore: 'Puntuazioa',
    indexHeading: 'Misioen Aurkibidea',
    indexHint: 'Markatu lauki bakoitza misioa amaitzen duzunean:',
    moduleWord: 'Modulua',
    missionWord: 'Misioa',
    exerciseWord: 'Ariketa',
    rememberTip: 'Gogoratu gakoa',
    workAreaLabel: 'Lan-eremua',
    dataBoxLabel: 'Datuak',
    opsBoxLabel: 'Eragiketak',
    solutionLabel: 'Emaitza:',
    selfAssessLabel: 'Nola atera zait?',
    answerKeyTitle: 'Irakasleentzako Erantzun-gida',
    answerKeySubtitle: 'Egiaztatutako erantzunak eta CPA arrazoibide-jarraibideak',
    pageWord: 'Orrialdea',
    ofWord: '/',
    readAloudLabel: 'Ozenki irakurtzeko (Irakaslea)',
    notesKeywordsLabel: 'Datu gakoak:',
    idealGuideLabel: 'IDEAL pausoak: Identifikatu · Definitu · Arakatu · Jardun · Lorpenak',
    verdictPossible: 'POSIBLEA',
    verdictImpossible: 'EZINEZKOA',
    toolbarHint: 'A4 aurrebista inprimatzeko edo PDF gisa gordetzeko prest.',
    toolbarPrintBtn: 'Inprimatu / PDF',
    toolbarLayoutLabel: 'Diseinua',
    layoutDoubleLabel: 'Bi zutabe (Papera aurreztu)',
    layoutSingleLabel: 'Zutabe 1 (Letra handia)',
    toolbarInkLabel: 'Tinta',
    inkColorLabel: 'Kolorea',
    inkBwLabel: 'Tinta aurreztu / Z-B',
    toolbarAnswersLabel: 'Erantzun-gida amaieran',
    optionsHeading: 'Aukeratu erantzun zuzena:',
    tilesAvailableLabel: 'Fitxa libreak:',
    poolLabel: 'Uneko piloa',
    limitLabel: 'Muga',
    targetCellLabel: 'Osatu «?» laukia',
    classifyLabel: 'Elementua:',
    shapeLabel: 'Pieza:',
    rotationLabel: 'Helburuko bira:',
    schemeDrawingLabel: 'Eskema eta eragiketak',
    idealStepI: 'Identifikatu',
    idealDataLabel: 'Datu garrantzitsuak:',
    idealQuestionLabel: 'Zer galdetzen didate?:',
    idealStepD: 'Definitu',
    idealDrawPrompt: 'Egin problemaren marrazki, eskema edo taula bat',
    idealStepE: 'Arakatu',
    idealPlanLabel: 'Ebazteko nire plana:',
    idealStepA: 'Jardun',
    idealOpsLabel: 'Eragiketak:',
    idealStepL: 'Lortu',
    idealFullSolLabel: 'Emaitza osoa:',
    idealCheckLabel: 'Egiaztapena: Zentzuzkoa al da emaitza?',
    idealYesLabel: 'Bai',
    answerKeyDataPrefix: 'Datuak',
    answerKeyOpPrefix: 'Planteamendua',
    timeTrialLabel: '⏱ Denbora: ___ min · Asmatuak: ___ / ___',
    flashTrainingHint: '👁️ Begiratu une batez eta idatzi · Asmatuak: ___ /',
    flashTotalLabel: 'Guztira:',
    flashMissingLabel: 'Falta:',
    flashResultLabel: 'Emaitza:',
    flashWhitePartHint: 'Zati zuria',
    missionEndLabel: 'Misioaren amaiera · Nire balorazioa:',
    assessGreatLabel: 'Bikain',
    assessGoodLabel: 'Ondo',
    assessReviewLabel: 'Berrikusi behar dut',
    spiralBlockLabel: 'Misioen Blokea',
    spiralBlockSub: 'Zeharkako ibilbide espirala',
    ingenioBadge: '🎲 Asmamena Txokoa',
    ingenioTitle: 'Matematika Jokoen Aretoa',
    ingenioSubtitle: 'Pentsatuz eta pausoz pauso ebazteko erronka bisual eta logikoak',
    ingenioClosingLabel: 'Koadernoaren amaierako blokea',
    ingenioQrTitle: 'QR Laguntzailea',
    ingenioQrHint: 'Eskaneatu edo sartu kodea pistak eta egiaztapena jasotzeko',
    ingenioAnswerKeyTitle: '🎲 Asmamena Txokoa — Erantzunak',
    editionCiclo1: 'Abenturak Edizioa',
    editionCiclo2: 'Esploratzaileak Edizioa',
    editionCiclo3: 'Pro-Studio Edizioa',
    passportTitle: 'Esploratzaile Pasaportea',
    passportAvatarPrompt: 'Nire avatarra',
  },
  ca: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Quadern d’Aventures Matemàtiques',
    subtitleCourse: 'Activitats manipulatives, càlcul mental i resolució de problemes',
    coverTagline: 'Edició imprimible en paper · Aprèn pensant pas a pas',
    fieldStudent: 'Nom i cognoms',
    fieldClass: 'Curs i grup',
    fieldCourseShort: 'Curs',
    fieldSchool: 'Escola',
    fieldDate: 'Data',
    fieldScore: 'Puntuació',
    indexHeading: 'Índex de Missions',
    indexHint: 'Marca cada casella quan completis la missió:',
    moduleWord: 'Mòdul',
    missionWord: 'Missió',
    exerciseWord: 'Exercici',
    rememberTip: 'Recorda el truc',
    workAreaLabel: 'Espai de treball',
    dataBoxLabel: 'Dades',
    opsBoxLabel: 'Operacions',
    solutionLabel: 'Solució:',
    selfAssessLabel: 'Com m’ha sortit?',
    answerKeyTitle: 'Solucionari per al docent',
    answerKeySubtitle: 'Respostes verificades i pautes de raonament CPA',
    pageWord: 'Pàgina',
    ofWord: 'de',
    readAloudLabel: 'Lectura en veu alta (Docent)',
    notesKeywordsLabel: 'Dades clau:',
    idealGuideLabel: 'Passos IDEAL: Identificar · Definir · Explorar · Actuar · Logros',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSSIBLE',
    toolbarHint: 'Vista prèvia A4 llesta per imprimir o desar com a PDF.',
    toolbarPrintBtn: 'Imprimir / PDF',
    toolbarLayoutLabel: 'Disseny',
    layoutDoubleLabel: 'Doble columna (Estalvi paper)',
    layoutSingleLabel: '1 columna (Lletra gran)',
    toolbarInkLabel: 'Tinta',
    inkColorLabel: 'Color',
    inkBwLabel: 'Estalvi tinta / B i N',
    toolbarAnswersLabel: 'Solucionari al final',
    optionsHeading: 'Tria la resposta correcta:',
    tilesAvailableLabel: 'Fitxes lliures:',
    poolLabel: 'Pou actual',
    limitLabel: 'Límit',
    targetCellLabel: 'Completa la casella «?»',
    classifyLabel: 'Element:',
    shapeLabel: 'Peça:',
    rotationLabel: 'Gir objectiu:',
    schemeDrawingLabel: 'Esquema i operacions',
    idealStepI: 'Identificar',
    idealDataLabel: 'Dades importants:',
    idealQuestionLabel: 'Què em pregunten?:',
    idealStepD: 'Definir',
    idealDrawPrompt: 'Fes un dibuix, esquema o taula del problema',
    idealStepE: 'Explorar',
    idealPlanLabel: 'El meu pla per resoldre’l:',
    idealStepA: 'Actuar',
    idealOpsLabel: 'Operacions:',
    idealStepL: 'Aconseguir',
    idealFullSolLabel: 'Solució completa:',
    idealCheckLabel: 'Comprovació: És lògic el resultat?',
    idealYesLabel: 'Sí',
    answerKeyDataPrefix: 'Dades',
    answerKeyOpPrefix: 'Plantejament',
    timeTrialLabel: '⏱ Temps: ___ min · Encerts: ___ / ___',
    flashTrainingHint: '👁️ Mira un instant i anota · Encerts: ___ /',
    flashTotalLabel: 'Total:',
    flashMissingLabel: 'Falten:',
    flashResultLabel: 'Resp.:',
    flashWhitePartHint: 'Part blanca',
    missionEndLabel: 'Fi de Missió · La meva valoració:',
    assessGreatLabel: 'Genial',
    assessGoodLabel: 'Bé',
    assessReviewLabel: 'Necessito repassar',
    spiralBlockLabel: 'Bloc de Missions',
    spiralBlockSub: 'Recorregut transversal en espiral',
    ingenioBadge: '🎲 Racó d’Enginy',
    ingenioTitle: 'Saló de Jocs Matemàtics',
    ingenioSubtitle: 'Reptes visuals i de lògica per resoldre pensant pas a pas',
    ingenioClosingLabel: 'Bloc de tancament del quadern',
    ingenioQrTitle: 'Assistent QR',
    ingenioQrHint: 'Escaneja o introdueix el codi per a pistes i comprovació',
    ingenioAnswerKeyTitle: '🎲 Racó d’Enginy — Solucions',
    editionCiclo1: 'Edició Aventures',
    editionCiclo2: 'Edició Exploradors',
    editionCiclo3: 'Edició Pro-Studio',
    passportTitle: 'Passaport d’Explorador',
    passportAvatarPrompt: 'El meu avatar',
  },
  gl: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Caderno de Aventuras Matemáticas',
    subtitleCourse: 'Actividades manipulativas, cálculo mental e resolución de problemas',
    coverTagline: 'Edición imprimible en papel · Aprende pensando paso a paso',
    fieldStudent: 'Nome e apelidos',
    fieldClass: 'Curso e grupo',
    fieldCourseShort: 'Curso',
    fieldSchool: 'Colexio',
    fieldDate: 'Data',
    fieldScore: 'Puntuación',
    indexHeading: 'Índice de Misións',
    indexHint: 'Marca cada casa cando completes a misión:',
    moduleWord: 'Módulo',
    missionWord: 'Misión',
    exerciseWord: 'Exercicio',
    rememberTip: 'Lembra o truco',
    workAreaLabel: 'Espazo de traballo',
    dataBoxLabel: 'Datos',
    opsBoxLabel: 'Operacións',
    solutionLabel: 'Solución:',
    selfAssessLabel: 'Como me saíu?',
    answerKeyTitle: 'Solucionario para o docente',
    answerKeySubtitle: 'Respostas verificadas e pautas de razoamento CPA',
    pageWord: 'Páxina',
    ofWord: 'de',
    readAloudLabel: 'Lectura en voz alta (Docente)',
    notesKeywordsLabel: 'Datos clave:',
    idealGuideLabel: 'Pasos IDEAL: Identificar · Definir · Explorar · Actuar · Logros',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSSIBLE',
    toolbarHint: 'Vista previa A4 lista para imprimir ou gardar como PDF.',
    toolbarPrintBtn: 'Imprimir / PDF',
    toolbarLayoutLabel: 'Deseño',
    layoutDoubleLabel: 'Doble columna (Ahorro papel)',
    layoutSingleLabel: '1 columna (Letra grande)',
    toolbarInkLabel: 'Tinta',
    inkColorLabel: 'Cor',
    inkBwLabel: 'Aforro tinta / B&N',
    toolbarAnswersLabel: 'Solucionario ao final',
    optionsHeading: 'Escolle a resposta correcta:',
    tilesAvailableLabel: 'Fichas libres:',
    poolLabel: 'Pozo actual',
    limitLabel: 'Límite',
    targetCellLabel: 'Completa a casa «?»',
    classifyLabel: 'Elemento:',
    shapeLabel: 'Peza:',
    rotationLabel: 'Xiro obxectivo:',
    schemeDrawingLabel: 'Esquema e operacións',
    idealStepI: 'Identificar',
    idealDataLabel: 'Datos importantes:',
    idealQuestionLabel: 'Que me preguntan?:',
    idealStepD: 'Definir',
    idealDrawPrompt: 'Fai un debuxo, esquema ou táboa do problema',
    idealStepE: 'Explorar',
    idealPlanLabel: 'O meu plan para resolvelo:',
    idealStepA: 'Actuar',
    idealOpsLabel: 'Operacións:',
    idealStepL: 'Lograr',
    idealFullSolLabel: 'Solución completa:',
    idealCheckLabel: 'Comprobación: É lóxico o resultado?',
    idealYesLabel: 'Si',
    answerKeyDataPrefix: 'Datos',
    answerKeyOpPrefix: 'Planteamento',
    timeTrialLabel: '⏱ Tempo: ___ min · Acertos: ___ / ___',
    flashTrainingHint: '👁️ Mira un instante e anota · Acertos: ___ /',
    flashTotalLabel: 'Total:',
    flashMissingLabel: 'Faltan:',
    flashResultLabel: 'Resp.:',
    flashWhitePartHint: 'Parte branca',
    missionEndLabel: 'Fin da Misión · A miña valoración:',
    assessGreatLabel: 'Xenial',
    assessGoodLabel: 'Ben',
    assessReviewLabel: 'Preciso repasar',
    spiralBlockLabel: 'Bloque de Misións',
    spiralBlockSub: 'Percorrido transversal en espiral',
    ingenioBadge: '🎲 Recanto de Enxeño',
    ingenioTitle: 'Salón de Xogos Matemáticos',
    ingenioSubtitle: 'Retos visuais e de lóxica para resolver pensando paso a paso',
    ingenioClosingLabel: 'Bloque de peche do caderno',
    ingenioQrTitle: 'Asistente QR',
    ingenioQrHint: 'Escanea ou introduce o código para pistas e comprobación',
    ingenioAnswerKeyTitle: '🎲 Recanto de Enxeño — Solucións',
    editionCiclo1: 'Edición Aventuras',
    editionCiclo2: 'Edición Exploradores',
    editionCiclo3: 'Edición Pro-Studio',
    passportTitle: 'Pasaporte de Explorador',
    passportAvatarPrompt: 'O meu avatar',
  },
};

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderWorkModelPrintBox(workModel?: AttachedWorkModel | null): string {
  if (!workModel) return '';
  const steps = Array.isArray(workModel.steps) ? workModel.steps.filter(Boolean) : [];
  const note = workModel.teacherNote ? workModel.teacherNote.trim() : '';
  if (steps.length === 0 && !note) return '';
  const titleText =
    workModel.id !== WORK_MODEL_NONE_ID
      ? workModel.label
      : 'Orientación de trabajo';
  const stepsHtml =
    steps.length > 0
      ? `<ol class="work-model-print-steps">${steps
          .map((st, idx) => `<li><span class="wm-step-num">${idx + 1}</span><span>${esc(st)}</span></li>`)
          .join('')}</ol>`
      : '';
  const noteHtml = note
    ? `<div class="work-model-print-note"><strong>Consejo de tu profe:</strong> ${esc(note)}</div>`
    : '';
  return `<aside class="work-model-print-box" aria-label="Esquema de trabajo">
    <div class="work-model-print-head">
      <span class="wm-badge">💡 Modelo de trabajo</span>
      <strong class="wm-title">${esc(titleText)}</strong>
    </div>
    ${stepsHtml}
    ${noteHtml}
  </aside>`;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// ============================================================================
// GENERADORES DE ILUSTRACIONES VECTORIALES PARA PAPEL (INLINE SVG)
// ============================================================================

function renderCoverIllustrationSvg(cycle: PrimaryCycleId): string {
  if (cycle === 'ciclo1') {
    const coverFlatLines: string[] = [];
    for (let k = 1; k < 10; k += 1) {
      const p = k * 5;
      coverFlatLines.push(`<line x1="${p}" y1="0" x2="${p}" y2="50" stroke="#0F172A" stroke-width="0.65"/>`);
      coverFlatLines.push(`<line x1="0" y1="${p}" x2="50" y2="${p}" stroke="#0F172A" stroke-width="0.65"/>`);
    }
    const coverRodLines: string[] = [];
    for (let k = 1; k < 10; k += 1) {
      const p = k * 5;
      coverRodLines.push(`<line x1="0" y1="${p}" x2="7" y2="${p}" stroke="#0F172A" stroke-width="0.7"/>`);
    }
    return `<svg viewBox="0 0 540 192" width="540" height="192" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="528" height="180" rx="24" class="svg-illus-paper" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.2"/>
      <!-- Estrellas decorativas coloreables -->
      <polygon points="40,34 44,42 53,43 46,49 48,58 40,54 32,58 34,49 27,43 36,42" class="svg-illus-accent" fill="#FDE047" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="295,28 298,34 305,35 300,40 301,47 295,44 289,47 290,40 285,35 292,34" class="svg-illus-accent" fill="#FDE047" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="496,34 500,42 509,43 502,49 504,58 496,54 488,58 490,49 483,43 492,42" class="svg-illus-soft" fill="#FED7AA" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Mascota Robot-Búho Explorador con brújula y visor -->
      <g transform="translate(52, 42)">
        <!-- Orejas de búho / antenas -->
        <polygon points="18,22 10,6 28,16" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="62,22 70,6 52,16" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <!-- Gorra de explorador -->
        <path d="M16,22 Q40,2 64,22 Z" class="svg-illus-soft" fill="#A7F3D0" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <line x1="12" y1="22" x2="68" y2="22" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Cuerpo redondeado -->
        <rect x="14" y="22" width="52" height="66" rx="22" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2"/>
        <!-- Ojos grandes expresivos -->
        <circle cx="29" cy="44" r="10" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
        <circle cx="51" cy="44" r="10" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
        <circle cx="30" cy="44" r="4" fill="#0F172A"/>
        <circle cx="52" cy="44" r="4" fill="#0F172A"/>
        <circle cx="32" cy="42" r="1.4" fill="#FFFFFF"/>
        <circle cx="54" cy="42" r="1.4" fill="#FFFFFF"/>
        <!-- Pico / sonrisa -->
        <polygon points="36,52 44,52 40,59" class="svg-illus-accent" fill="#FDBA74" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Insignia numérica en pecho -->
        <rect x="26" y="65" width="28" height="16" rx="6" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="1.6"/>
        <text x="40" y="76.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0F172A" font-family="sans-serif">+ ×</text>
        <!-- Brújula sostenida a la derecha -->
        <circle cx="76" cy="68" r="14" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
        <circle cx="76" cy="68" r="10" class="svg-illus-soft" fill="#DBEAFE" stroke="#0F172A" stroke-width="1.2"/>
        <polygon points="76,59 79,68 76,77 73,68" class="svg-illus-accent" fill="#F97316" stroke="#0F172A" stroke-width="1.2"/>
        <circle cx="76" cy="68" r="2" fill="#0F172A"/>
        <!-- Patitas -->
        <path d="M26,88 L26,97 M21,97 L31,97" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M54,88 L54,97 M49,97 L59,97" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <!-- Cohete Numérico en órbita punteada -->
      <path d="M168,140 Q218,88 265,58" fill="none" stroke="#F97316" stroke-width="2.2" stroke-dasharray="5 4"/>
      <g transform="translate(245, 36) rotate(28)">
        <path d="M14,0 C22,12 24,28 22,42 L6,42 C4,28 6,12 14,0 Z" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="6,32 0,44 8,40" class="svg-illus-accent" fill="#FB923C" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="22,32 28,44 20,40" class="svg-illus-accent" fill="#FB923C" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="14" cy="20" r="5.5" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.7"/>
        <path d="M9,42 L14,52 L19,42 Z" class="svg-illus-accent" fill="#FDE047" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      </g>
      <!-- Bloques Base 10 proporcionales con rejilla real 10x10 -->
      <g transform="translate(342, 46)">
        <rect x="0" y="0" width="50" height="50" rx="2" class="svg-illus-soft" fill="#A7F3D0" stroke="#0F172A" stroke-width="2"/>
        ${coverFlatLines.join('')}
        <g transform="translate(60, 0)">
          <rect x="0" y="0" width="7" height="50" rx="1" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.6"/>
          ${coverRodLines.join('')}
        </g>
        <g transform="translate(72, 0)">
          <rect x="0" y="0" width="7" height="50" rx="1" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.6"/>
          ${coverRodLines.join('')}
        </g>
        <rect x="86" y="42" width="8" height="8" rx="1" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5"/>
        <rect x="98" y="42" width="8" height="8" rx="1" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5"/>
        <rect x="110" y="42" width="8" height="8" rx="1" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5"/>
      </g>
      <!-- Camino numérico inferior de aventura -->
      <line x1="158" y1="156" x2="504" y2="156" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M180,156 Q230,126 280,156" fill="none" stroke="#F97316" stroke-width="2.1" stroke-dasharray="4 3"/>
      <path d="M280,156 Q335,126 390,156" fill="none" stroke="#10B981" stroke-width="2.1" stroke-dasharray="4 3"/>
      <circle cx="180" cy="156" r="10" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.8"/>
      <text x="180" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A" font-family="sans-serif">1</text>
      <circle cx="280" cy="156" r="10" class="svg-illus-soft" fill="#FED7AA" stroke="#0F172A" stroke-width="1.8"/>
      <text x="280" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A" font-family="sans-serif">5</text>
      <circle cx="390" cy="156" r="10" class="svg-illus-soft" fill="#A7F3D0" stroke="#0F172A" stroke-width="1.8"/>
      <text x="390" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A" font-family="sans-serif">10</text>
      <circle cx="482" cy="156" r="10" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>
      <text x="482" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A" font-family="sans-serif">20</text>
    </svg>`;
  }

  if (cycle === 'ciclo3') {
    return `<svg viewBox="0 0 540 165" width="540" height="165" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="524" height="149" rx="8" class="svg-illus-paper" fill="#F8FAFC" stroke="#1E1B4B" stroke-width="2"/>
      <!-- Rejilla cartesiana técnica -->
      <g stroke="#CBD5E1" stroke-width="0.7">
        <line x1="28" y1="32" x2="512" y2="32"/><line x1="28" y1="60" x2="512" y2="60"/>
        <line x1="28" y1="88" x2="512" y2="88"/><line x1="28" y1="116" x2="512" y2="116"/>
        <line x1="110" y1="18" x2="110" y2="148"/><line x1="210" y1="18" x2="210" y2="148"/>
        <line x1="310" y1="18" x2="310" y2="148"/><line x1="410" y1="18" x2="410" y2="148"/>
      </g>
      <!-- Ejes y gráfica proporcional -->
      <g transform="translate(36, 26)">
        <line x1="12" y1="104" x2="152" y2="104" stroke="#1E1B4B" stroke-width="2"/>
        <line x1="12" y1="104" x2="12" y2="8" stroke="#1E1B4B" stroke-width="2"/>
        <polyline points="12,104 52,78 96,52 142,22" fill="none" stroke="#059669" stroke-width="2.4"/>
        <circle cx="52" cy="78" r="4" fill="#1E1B4B"/>
        <circle cx="96" cy="52" r="4" fill="#1E1B4B"/>
        <circle cx="142" cy="22" r="4" fill="#059669"/>
        <text x="108" y="96" font-size="9" font-weight="800" fill="#334155" font-family="monospace">f(x) · %</text>
      </g>
      <!-- Prisma isométrico -->
      <g transform="translate(228, 28)">
        <polygon points="48,8 92,30 48,52 4,30" class="svg-illus-soft" fill="#E0E7FF" stroke="#1E1B4B" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="4,30 48,52 48,104 4,82" class="svg-illus-paper" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="48,52 92,30 92,82 48,104" class="svg-illus-accent" fill="#C7D2FE" stroke="#1E1B4B" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="48" y="118" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1E1B4B" font-family="monospace">V = a × b × h</text>
      </g>
      <!-- Transportador técnico y escala -->
      <g transform="translate(365, 32)">
        <path d="M12,86 A64,64 0 0,1 140,86 Z" class="svg-illus-paper" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="2"/>
        <path d="M36,86 A40,40 0 0,1 116,86 Z" class="svg-illus-soft" fill="#D1FAE5" stroke="#059669" stroke-width="1.4"/>
        <line x1="76" y1="86" x2="112" y2="40" stroke="#059669" stroke-width="2"/>
        <text x="76" y="106" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155" font-family="monospace">1:100 · 90° · 3/4</text>
      </g>
    </svg>`;
  }

  return `<svg viewBox="0 0 540 165" width="540" height="165" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="524" height="149" rx="14" class="svg-illus-paper" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
    <g stroke="#DBEAFE" stroke-width="0.7">
      <line x1="28" y1="30" x2="512" y2="30"/><line x1="28" y1="60" x2="512" y2="60"/>
      <line x1="28" y1="90" x2="512" y2="90"/><line x1="28" y1="120" x2="512" y2="120"/>
      <line x1="120" y1="18" x2="120" y2="148"/><line x1="270" y1="18" x2="270" y2="148"/><line x1="420" y1="18" x2="420" y2="148"/>
    </g>
    <g transform="translate(36, 98) rotate(-10)">
      <rect x="0" y="0" width="130" height="28" rx="4" class="svg-illus-accent" fill="#FEF3C7" stroke="#EA580C" stroke-width="2"/>
      <line x1="15" y1="0" x2="15" y2="11" stroke="#EA580C" stroke-width="1.5"/>
      <line x1="45" y1="0" x2="45" y2="11" stroke="#EA580C" stroke-width="1.5"/>
      <line x1="75" y1="0" x2="75" y2="11" stroke="#EA580C" stroke-width="1.5"/>
      <line x1="105" y1="0" x2="105" y2="11" stroke="#EA580C" stroke-width="1.5"/>
      <text x="12" y="22" font-size="9" font-weight="700" fill="#9A3412" font-family="monospace">0   1   2   3   4   5 cm</text>
    </g>
    <g transform="translate(222, 82)">
      <circle cx="0" cy="0" r="44" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
      <path d="M0,0 L0,-44 A44,44 0 0,1 44,0 Z" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.8"/>
      <path d="M0,0 L44,0 A44,44 0 0,1 0,44 Z" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.8"/>
      <path d="M0,0 L0,44 A44,44 0 0,1 -44,0 Z" class="svg-illus-soft" fill="#BFDBFE" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="0" y1="-44" x2="0" y2="44" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="-44" y1="0" x2="44" y2="0" stroke="#0F172A" stroke-width="1.5"/>
      <text x="16" y="-14" font-size="11" font-weight="800" fill="#0F172A" font-family="sans-serif">1/4</text>
    </g>
    <g transform="translate(310, 34)">
      <polygon points="0,95 95,95 0,10" class="svg-illus-soft" fill="#DBEAFE" stroke="#2563EB" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="18,79 58,79 18,44" class="svg-illus-paper" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.5" stroke-linejoin="round"/>
    </g>
    <g transform="translate(425, 32)">
      <rect x="0" y="18" width="54" height="54" rx="4" class="svg-illus-soft" fill="#CFFAFE" stroke="#0891B2" stroke-width="2"/>
      <line x1="18" y1="18" x2="18" y2="72" stroke="#0891B2" stroke-width="1"/>
      <line x1="36" y1="18" x2="36" y2="72" stroke="#0891B2" stroke-width="1"/>
      <line x1="0" y1="36" x2="54" y2="36" stroke="#0891B2" stroke-width="1"/>
      <line x1="0" y1="54" x2="54" y2="54" stroke="#0891B2" stroke-width="1"/>
      <rect x="64" y="18" width="12" height="54" rx="3" class="svg-illus-soft" fill="#BAE6FD" stroke="#2563EB" stroke-width="1.8"/>
      <rect x="64" y="84" width="14" height="14" rx="3" class="svg-illus-accent" fill="#FED7AA" stroke="#EA580C" stroke-width="1.8"/>
      <text x="16" y="96" font-size="11" font-weight="800" fill="#0F172A" font-family="monospace">100 · 10 · 1</text>
    </g>
  </svg>`;
}

function getCycleFromCurso(curso: CursoPrimaria): PrimaryCycleId {
  if (curso === '1º Primaria' || curso === '2º Primaria') return 'ciclo1';
  if (curso === '3º Primaria' || curso === '4º Primaria') return 'ciclo2';
  return 'ciclo3';
}

function renderNotebookGridSvg(
  stepMm: 5 | 7,
  rowsCount: number,
  isCycle1: boolean,
  withDivider = true
): string {
  // SVG user unit = 1mm exact when height = rowsCount * stepMm and preserveAspectRatio = xMinYMin slice
  const hMm = rowsCount * stepMm;
  const maxWidthMm = 182;
  const colsCount = Math.floor(maxWidthMm / stepMm);
  const wMm = colsCount * stepMm;
  const lines: string[] = [];

  for (let c = 1; c < colsCount; c += 1) {
    const x = c * stepMm;
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${hMm}" stroke="#E2E8F0" stroke-width="0.42"/>`);
  }
  for (let r = 1; r < rowsCount; r += 1) {
    const y = r * stepMm;
    lines.push(`<line x1="0" y1="${y}" x2="${wMm}" y2="${y}" stroke="#E2E8F0" stroke-width="0.42"/>`);
  }
  if (!isCycle1 && withDivider) {
    // Subtle vertical compartment guide at ~34% for Datos | Operaciones
    const divX = Math.round(6 * stepMm);
    lines.push(
      `<line x1="${divX}" y1="0" x2="${divX}" y2="${hMm}" stroke="#CBD5E1" stroke-width="0.55" stroke-dasharray="1.4 1.2"/>`
    );
  }

  return `<svg viewBox="0 0 ${wMm} ${hMm}" preserveAspectRatio="xMinYMin slice" class="notebook-grid-svg" style="width:100%;height:${hMm}mm;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${wMm}" height="${hMm}" fill="#FFFFFF"/>
    ${lines.join('')}
  </svg>`;
}

function renderNotebookWorkBoxHtml(
  cycle: PrimaryCycleId,
  labels: WorkbookLabels,
  options?: { unitHint?: string; isProblem?: boolean; isWide?: boolean }
): string {
  const isCycle1 = cycle === 'ciclo1';
  const stepMm: 5 | 7 = isCycle1 ? 7 : 5;
  const rowsCount = isCycle1
    ? options?.isProblem
      ? 4
      : 3
    : options?.isProblem
      ? 5
      : 4;
  const unitMarkup = options?.unitHint
    ? `<span class="unit-hint">${esc(options.unitHint)}</span>`
    : '';

  if (isCycle1) {
    return `<div class="work-area work-area-c1">
      <div class="notebook-box notebook-box-7mm">
        ${renderNotebookGridSvg(stepMm, rowsCount, true)}
      </div>
      <div class="solution-line solution-line-c1">
        <strong>${esc(labels.solutionLabel)}</strong>
        <span class="write-line"></span>
        ${unitMarkup}
      </div>
    </div>`;
  }

  return `<div class="work-area work-area-c23">
    <div class="notebook-box notebook-box-5mm">
      <div class="notebook-zones-head">
        <span class="nz-datos">${esc(labels.dataBoxLabel)}</span>
        <span class="nz-ops">${esc(labels.opsBoxLabel)}</span>
      </div>
      ${renderNotebookGridSvg(stepMm, rowsCount, false)}
    </div>
    <div class="solution-line solution-line-c23">
      <strong>${esc(labels.solutionLabel)}</strong>
      <span class="write-line"></span>
      ${unitMarkup}
    </div>
  </div>`;
}

function renderIdealStepIconSvg(step: 'I' | 'D' | 'E' | 'A' | 'L'): string {
  switch (step) {
    case 'I':
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
    case 'D':
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/></svg>`;
    case 'E':
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`;
    case 'A':
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/></svg>`;
    case 'L':
      return `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
  }
}

function renderWritingLinesHtml(linesCount: number, isCycle1: boolean): string {
  return Array.from({ length: linesCount })
    .map(() =>
      isCycle1
        ? `<div class="ideal-write-row ideal-write-double"><span class="ideal-double-band"></span></div>`
        : `<div class="ideal-write-row ideal-write-single"></div>`
    )
    .join('');
}

function renderIdealFiveStepsHtml(
  cycle: PrimaryCycleId,
  labels: WorkbookLabels,
  unitHint: string,
  accentHex: string
): string {
  const isCycle1 = cycle === 'ciclo1';
  const stepMm: 5 | 7 = isCycle1 ? 7 : 5;
  const gridRows = isCycle1 ? 3 : 4;
  const badgeTag = (letter: 'I' | 'D' | 'E' | 'A' | 'L', title: string) =>
    `<div class="ideal-step-head">
      <span class="ideal-step-badge" style="background:${accentHex};">${letter}</span>
      <span class="ideal-step-title">${esc(title)}</span>
    </div>`;

  return `<div class="ideal-compact-grid ${isCycle1 ? 'ideal-cycle-1' : 'ideal-cycle-23'}">
    <!-- Row 1: I (Identificar) + D (Definir) in parallel columns -->
    <div class="ideal-row-2col">
      <div class="ideal-step-box ideal-step-i">
        ${badgeTag('I', labels.idealStepI)}
        <div class="ideal-field-label">${esc(labels.idealDataLabel)}</div>
        <div class="ideal-lines-group">${renderWritingLinesHtml(1, isCycle1)}</div>
        <div class="ideal-field-label" style="margin-top:2px;">${esc(labels.idealQuestionLabel)}</div>
        <div class="ideal-lines-group">${renderWritingLinesHtml(1, isCycle1)}</div>
      </div>
      <div class="ideal-step-box ideal-step-d">
        ${badgeTag('D', labels.idealStepD)}
        <div class="ideal-draw-box-compact">
          <span class="ideal-draw-label">${esc(labels.idealDrawPrompt)}</span>
        </div>
      </div>
    </div>

    <!-- Row 2: E (Explorar) + A (Actuar) in parallel columns (40% / 60%) -->
    <div class="ideal-row-2col-ea">
      <div class="ideal-step-box ideal-step-e">
        ${badgeTag('E', labels.idealStepE)}
        <div class="ideal-field-label">${esc(labels.idealPlanLabel)}</div>
        <div class="ideal-lines-group">${renderWritingLinesHtml(2, isCycle1)}</div>
      </div>
      <div class="ideal-step-box ideal-step-a">
        ${badgeTag('A', labels.idealStepA)}
        <div class="ideal-field-label">${esc(labels.idealOpsLabel)}</div>
        <div class="notebook-box ${isCycle1 ? 'notebook-box-7mm' : 'notebook-box-5mm'}" style="margin-bottom:0;">
          ${renderNotebookGridSvg(stepMm, gridRows, isCycle1, false)}
        </div>
      </div>
    </div>

    <!-- Row 3: L (Lograr - Bottom strip) -->
    <div class="ideal-step-box ideal-step-l">
      <div class="ideal-l-strip">
        <div class="ideal-l-sol">
          <span class="ideal-l-badge" style="background:${accentHex};">L</span>
          <strong>${esc(labels.idealFullSolLabel)}</strong>
          ${
            isCycle1
              ? `<span class="ideal-sol-double"><span class="ideal-double-band"></span></span>`
              : `<span class="write-line"></span>`
          }
          ${unitHint ? `<span class="unit-hint">${esc(unitHint)}</span>` : ''}
        </div>
        <div class="ideal-l-check">
          <span>${esc(labels.idealCheckLabel)}</span>
          <span class="ideal-check-box">☐ ${esc(labels.idealYesLabel)}</span>
        </div>
      </div>
    </div>
  </div>`;
}

type MissionVisualTheme = 'numeracion' | 'calculo' | 'geometria' | 'medida' | 'ideal';

function resolveMissionVisualTheme(moduloId: ModuloMatematicasId, hintText = ''): MissionVisualTheme {
  const txt = hintText.toLowerCase();
  if (moduloId === 'laboratorio_ideal') return 'ideal';
  if (moduloId === 'maestro_numero') {
    if (/geometr|polígon|poligon|triáng|triang|ángulo|angelu|perím|perim|área|area|simetr/.test(txt)) return 'geometria';
    if (/medida|neurri|mesura|reloj|erloju|rellotge|hora|masa|capacidad|longitud|moneda|euro|litro|gramo/.test(txt)) return 'medida';
    if (/numerac|zenbak|valor posicional|descompos|centen|decen|millar/.test(txt)) return 'numeracion';
    return 'calculo';
  }
  if (moduloId === 'flash_numerico') {
    if (/reloj|hora|medida|balanza|kg|cm|litro/.test(txt)) return 'medida';
    if (/marco|base_10|cuadricula|cuadrícula|placa/.test(txt)) return 'numeracion';
    return 'calculo';
  }
  if (moduloId === 'detective_imposibles') {
    if (/geometr|polígon|triáng|ángulo|figura|plano/.test(txt)) return 'geometria';
    if (/reloj|hora|medida|peso|kilo|litro|metro|balanza|euro|compra|temperatura/.test(txt)) return 'medida';
    return 'ideal';
  }
  if (/tangram|geometr|polígon|simetr/.test(txt)) return 'geometria';
  return 'calculo';
}

function renderMissionThemeIllustrationSvg(
  theme: MissionVisualTheme,
  cycle: PrimaryCycleId,
  accentHex: string
): string {
  // Ciclo 1: trazos cálidos, formas abiertas coloreables y expresivas
  // Ciclo 2: laboratorio dinámico de exploración con arcos de medida
  // Ciclo 3: estética geométrica/isométrica técnica y moderna
  if (theme === 'numeracion') {
    if (cycle === 'ciclo1') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="7" width="48" height="30" rx="6" class="svg-illus-paper" fill="#FFFBEB" stroke="#0F172A" stroke-width="2"/>
        <line x1="10" y1="16" x2="50" y2="16" stroke="#0F172A" stroke-width="1.6"/>
        <line x1="10" y1="28" x2="50" y2="28" stroke="#0F172A" stroke-width="1.6"/>
        <circle cx="18" cy="16" r="4.5" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="29" cy="16" r="4.5" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="42" cy="16" r="4.5" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="18" cy="28" r="4.5" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="31" cy="28" r="4.5" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="42" cy="28" r="4.5" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.7"/>
      </svg>`;
    }
    if (cycle === 'ciclo2') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="14" cy="30" r="5" class="svg-illus-soft" fill="#DBEAFE" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="29" cy="12" r="5.5" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.7"/>
        <circle cx="46" cy="26" r="5" class="svg-illus-soft" fill="#A7F3D0" stroke="#0F172A" stroke-width="1.7"/>
        <line x1="18" y1="26" x2="25" y2="16" stroke="${accentHex}" stroke-width="1.8" stroke-dasharray="2.5 2"/>
        <line x1="34" y1="15" x2="42" y2="22" stroke="${accentHex}" stroke-width="1.8" stroke-dasharray="2.5 2"/>
        <line x1="19" y1="30" x2="41" y2="27" stroke="#64748B" stroke-width="1.3"/>
        <text x="29" y="14.5" text-anchor="middle" font-size="6.5" font-weight="800" fill="#0F172A" font-family="monospace">10</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <polygon points="10,22 24,10 46,10 32,22" class="svg-illus-soft" fill="#E0E7FF" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="10,22 32,22 32,36 10,36" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="32,22 46,10 46,24 32,36" class="svg-illus-accent" fill="#C7D2FE" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <line x1="16" y1="29" x2="26" y2="29" stroke="${accentHex}" stroke-width="1.6"/>
      <line x1="21" y1="24" x2="21" y2="34" stroke="${accentHex}" stroke-width="1.6"/>
    </svg>`;
  }

  if (theme === 'calculo') {
    if (cycle === 'ciclo1') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="22" cy="24" r="11" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="2"/>
        <circle cx="22" cy="24" r="4" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
        <polygon points="44,6 35,22 42,22 38,38 51,19 43,19" class="svg-illus-soft" fill="#FDE047" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
      </svg>`;
    }
    if (cycle === 'ciclo2') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="25" r="10" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8"/>
        <circle cx="20" cy="25" r="3.5" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.5"/>
        <path d="M20,12 L20,15 M20,35 L20,38 M7,25 L10,25 M30,25 L33,25 M11,16 L13,18 M27,32 L29,34 M29,16 L27,18 M13,32 L11,34" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
        <polygon points="45,7 36,21 43,21 39,37 52,18 44,18" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.7" stroke-linejoin="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="21" cy="23" r="11" fill="none" stroke="#0F172A" stroke-width="1.5" stroke-dasharray="3 2"/>
      <circle cx="21" cy="23" r="6" class="svg-illus-soft" fill="#E0E7FF" stroke="#0F172A" stroke-width="1.5"/>
      <polygon points="43,7 35,21 42,21 38,37 51,18 43,18" class="svg-illus-accent" fill="#DDD6FE" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <line x1="6" y1="38" x2="54" y2="38" stroke="${accentHex}" stroke-width="1.2"/>
    </svg>`;
  }

  if (theme === 'geometria') {
    if (cycle === 'ciclo1') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <polygon points="8,36 24,10 40,36" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>
        <rect x="33" y="17" width="19" height="19" rx="2" class="svg-illus-soft" fill="#BFDBFE" stroke="#0F172A" stroke-width="2"/>
        <circle cx="24" cy="26" r="2.2" fill="#0F172A"/>
      </svg>`;
    }
    if (cycle === 'ciclo2') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <polygon points="10,36 46,36 10,8" class="svg-illus-soft" fill="#D1FAE5" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="16,30 30,30 16,19" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.4" stroke-linejoin="round"/>
        <circle cx="44" cy="17" r="9" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="1.6"/>
        <line x1="44" y1="8" x2="44" y2="26" stroke="${accentHex}" stroke-width="1.2"/>
        <line x1="35" y1="17" x2="53" y2="17" stroke="${accentHex}" stroke-width="1.2"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <polygon points="30,6 48,15 48,31 30,40 12,31 12,15" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="30" y1="6" x2="30" y2="23" stroke="#0F172A" stroke-width="1.4"/>
      <line x1="30" y1="23" x2="48" y2="15" stroke="#0F172A" stroke-width="1.4"/>
      <line x1="30" y1="23" x2="12" y2="15" stroke="#0F172A" stroke-width="1.4"/>
      <line x1="30" y1="23" x2="30" y2="40" stroke="${accentHex}" stroke-width="1.5" stroke-dasharray="2.5 2"/>
    </svg>`;
  }

  if (theme === 'medida') {
    if (cycle === 'ciclo1') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <circle cx="22" cy="22" r="14" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
        <line x1="22" y1="22" x2="22" y2="13" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
        <line x1="22" y1="22" x2="29" y2="22" stroke="${accentHex}" stroke-width="2" stroke-linecap="round"/>
        <rect x="40" y="10" width="13" height="26" rx="2" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="1.8"/>
        <line x1="40" y1="17" x2="46" y2="17" stroke="#0F172A" stroke-width="1.4"/>
        <line x1="40" y1="23" x2="45" y2="23" stroke="#0F172A" stroke-width="1.4"/>
        <line x1="40" y1="29" x2="46" y2="29" stroke="#0F172A" stroke-width="1.4"/>
      </svg>`;
    }
    if (cycle === 'ciclo2') {
      return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
        <line x1="30" y1="8" x2="30" y2="36" stroke="#0F172A" stroke-width="2"/>
        <line x1="18" y1="36" x2="42" y2="36" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
        <line x1="12" y1="15" x2="48" y2="15" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
        <path d="M8,28 L16,28 L12,15 Z" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M44,28 L52,28 L48,15 Z" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <path d="M12,10 L26,10 L26,34 Q26,38 22,38 L16,38 Q12,38 12,34 Z" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
      <rect x="13" y="23" width="12" height="14" class="svg-illus-soft" fill="#BAE6FD"/>
      <line x1="12" y1="16" x2="18" y2="16" stroke="#0F172A" stroke-width="1.2"/>
      <line x1="12" y1="22" x2="19" y2="22" stroke="#0F172A" stroke-width="1.2"/>
      <line x1="12" y1="28" x2="18" y2="28" stroke="#0F172A" stroke-width="1.2"/>
      <circle cx="42" cy="24" r="11" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
      <line x1="42" y1="24" x2="42" y2="17" stroke="#0F172A" stroke-width="1.6"/>
      <line x1="42" y1="24" x2="48" y2="26" stroke="${accentHex}" stroke-width="1.6"/>
    </svg>`;
  }

  // ideal (lupa / bombilla / esquema)
  if (cycle === 'ciclo1') {
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="21" cy="20" r="11" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
      <line x1="29" y1="28" x2="38" y2="37" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
      <circle cx="46" cy="17" r="7.5" class="svg-illus-accent" fill="#FEF08A" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="43" y1="27" x2="49" y2="27" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  if (cycle === 'ciclo2') {
    return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="19" r="10.5" class="svg-illus-soft" fill="#E0E7FF" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="28" y1="27" x2="36" y2="36" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="37" y="10" width="17" height="9" rx="2" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5"/>
      <rect x="37" y="22" width="10" height="8" rx="2" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
      <rect x="49" y="22" width="5" height="8" rx="1.5" class="svg-illus-soft" fill="#A7F3D0" stroke="#0F172A" stroke-width="1.4"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 60 44" width="54" height="40" xmlns="http://www.w3.org/2000/svg">
    <rect x="7" y="8" width="26" height="28" rx="3" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>
    <rect x="11" y="13" width="18" height="5" rx="1" class="svg-illus-soft" fill="#DBEAFE" stroke="#0F172A" stroke-width="1.2"/>
    <rect x="11" y="22" width="8" height="9" rx="1" class="svg-illus-accent" fill="#E0E7FF" stroke="#0F172A" stroke-width="1.2"/>
    <rect x="21" y="22" width="8" height="9" rx="1" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.2"/>
    <circle cx="44" cy="20" r="8.5" class="svg-illus-paper" fill="#FFFFFF" stroke="${accentHex}" stroke-width="1.8"/>
    <line x1="50" y1="26" x2="56" y2="34" stroke="#0F172A" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

function renderProblemMiniVignetteSvg(contexto: string, cycle: PrimaryCycleId, accentHex: string): string {
  const txt = contexto.toLowerCase();
  const theme: MissionVisualTheme = /geometr|plano|figura|triáng|cuadr/.test(txt)
    ? 'geometria'
    : /reloj|hora|mercado|compra|litro|kilo|metro|distancia|viaje|peso|precio|euro/.test(txt)
      ? 'medida'
      : 'ideal';
  const svg = renderMissionThemeIllustrationSvg(theme, cycle, accentHex);
  return `<span class="problem-mini-vignette" aria-hidden="true">${svg}</span>`;
}

function renderMascotTipGuideSvg(cycle: PrimaryCycleId, accentHex: string): string {
  if (cycle === 'ciclo1') {
    return `<svg viewBox="0 0 38 38" width="32" height="32" class="mascot-tip-svg" xmlns="http://www.w3.org/2000/svg">
      <polygon points="10,12 6,3 15,8" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <polygon points="26,12 30,3 21,8" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="6" y="9" width="24" height="25" rx="10" class="svg-illus-paper" fill="#FFFBEB" stroke="#0F172A" stroke-width="1.6"/>
      <circle cx="14" cy="19" r="4" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.4"/>
      <circle cx="22" cy="19" r="4" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.4"/>
      <circle cx="14.5" cy="19" r="1.6" fill="#0F172A"/>
      <circle cx="22.5" cy="19" r="1.6" fill="#0F172A"/>
      <polygon points="16,24 20,24 18,28" class="svg-illus-accent" fill="#FB923C" stroke="#0F172A" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- Bombilla de idea -->
      <circle cx="32" cy="10" r="4.5" class="svg-illus-accent" fill="#FDE047" stroke="#0F172A" stroke-width="1.3"/>
      <line x1="30.5" y1="15.5" x2="33.5" y2="15.5" stroke="#0F172A" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 34 34" width="26" height="26" class="mascot-tip-svg" xmlns="http://www.w3.org/2000/svg">
    <circle cx="17" cy="15" r="9.5" class="svg-illus-accent" fill="#FEF08A" stroke="#0F172A" stroke-width="1.6"/>
    <path d="M13,25 L21,25 M14,28 L20,28" stroke="#0F172A" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M14,15 L17,18 L21,12" fill="none" stroke="${accentHex}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function renderMissionHeaderHtml(params: {
  badgeText: string;
  title: string;
  subText?: string;
  tipLabel: string;
  tipText: string;
  extraBadgeHtml?: string;
  accentHex: string;
  theme: MissionVisualTheme;
  cycle: PrimaryCycleId;
}): string {
  return `<div class="mission-header" style="border-top:3.5px solid ${params.accentHex};border-color:${params.accentHex};">
    <div class="mission-header-main">
      <div class="mission-header-top">
        <span class="mission-badge" style="background:${params.accentHex};">${esc(params.badgeText)}</span>
        <h3 class="mission-title">${esc(params.title)}</h3>
        ${params.subText ? `<span class="mission-sub">${esc(params.subText)}</span>` : ''}
        ${params.extraBadgeHtml || ''}
      </div>
      <div class="tip-speech-wrap">
        <span class="tip-mascot-icon" aria-hidden="true">${renderMascotTipGuideSvg(params.cycle, params.accentHex)}</span>
        <div class="tip-box">
          <strong>${esc(params.tipLabel)}:</strong> ${esc(params.tipText)}
        </div>
      </div>
    </div>
    <div class="mission-header-illus" aria-hidden="true">
      ${renderMissionThemeIllustrationSvg(params.theme, params.cycle, params.accentHex)}
    </div>
  </div>`;
}

function renderMissionFooterHtml(labels: WorkbookLabels): string {
  const starSvg = `<svg class="mf-star-svg" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><polygon points="12,2 15,8.6 22,9.3 16.8,14 18.2,21 12,17.4 5.8,21 7.2,14 2,9.3 9,8.6" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
  const trophySvg = `<svg class="mf-trophy-svg" width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M7,4 H17 V10 C17,13 14.8,15.5 12,15.5 C9.2,15.5 7,13 7,10 Z" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.7" stroke-linejoin="round"/><path d="M7,6 H4 C3.2,6 3,9.5 6.8,10.5 M17,6 H20 C20.8,6 21,9.5 17.2,10.5" fill="none" stroke="#0F172A" stroke-width="1.5" stroke-linecap="round"/><line x1="12" y1="15.5" x2="12" y2="19.5" stroke="#0F172A" stroke-width="1.8"/><rect x="8" y="19.5" width="8" height="2.5" rx="1" fill="#0F172A"/></svg>`;
  const faceGreat = `<svg class="mf-face-svg" width="17" height="17" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="12" r="9.5" class="svg-illus-soft" fill="#D1FAE5" stroke="#0F172A" stroke-width="1.6"/><circle cx="9" cy="10" r="1.3" fill="#0F172A"/><circle cx="15" cy="10" r="1.3" fill="#0F172A"/><path d="M8,14 Q12,18.2 16,14" fill="none" stroke="#0F172A" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  const faceGood = `<svg class="mf-face-svg" width="17" height="17" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="12" r="9.5" class="svg-illus-accent" fill="#FEF3C7" stroke="#0F172A" stroke-width="1.6"/><circle cx="9" cy="10" r="1.3" fill="#0F172A"/><circle cx="15" cy="10" r="1.3" fill="#0F172A"/><path d="M8.5,14.8 Q12,16.8 15.5,14.8" fill="none" stroke="#0F172A" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  const faceReview = `<svg class="mf-face-svg" width="17" height="17" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="12" r="9.5" class="svg-illus-soft" fill="#FFEDD5" stroke="#0F172A" stroke-width="1.6"/><circle cx="9" cy="10" r="1.3" fill="#0F172A"/><circle cx="15" cy="10" r="1.3" fill="#0F172A"/><path d="M8.5,15.8 Q10.5,14 12,15.5 Q13.5,17 15.5,15" fill="none" stroke="#0F172A" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  return `<div class="mission-footer">
    <span class="mf-left">
      ${trophySvg}
      <span class="mf-title">${esc(labels.missionEndLabel)}</span>
      <span class="mf-stars" aria-label="3 stars">${starSvg}${starSvg}${starSvg}</span>
    </span>
    <span class="mf-checks">
      <span class="mf-opt">☐ ${faceGreat} ${esc(labels.assessGreatLabel)}</span>
      <span class="mf-opt">☐ ${faceGood} ${esc(labels.assessGoodLabel)}</span>
      <span class="mf-opt">☐ ${faceReview} ${esc(labels.assessReviewLabel)}</span>
    </span>
  </div>`;
}

function renderDiceEquationSvg(dice: number[], ops: string[]): string {
  const dieSize = dice.length >= 3 ? 30 : 34;
  const opW = 16;
  const padX = 4;
  const dotsMap: Record<number, [number, number][]> = {
    1: [[18, 18]],
    2: [[10, 10], [26, 26]],
    3: [[10, 10], [18, 18], [26, 26]],
    4: [[10, 10], [26, 10], [10, 26], [26, 26]],
    5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
    6: [[10, 9], [26, 9], [10, 18], [26, 18], [10, 27], [26, 27]],
  };
  const nodes: string[] = [];
  let x = padX;
  const h = dieSize + 8;
  const cy = h / 2;

  dice.forEach((val, idx) => {
    if (idx > 0) {
      const op = ops[idx - 1] || '+';
      const ox = x + opW / 2;
      if (op === '+') {
        nodes.push(
          `<line x1="${ox - 4.5}" y1="${cy}" x2="${ox + 4.5}" y2="${cy}" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>` +
            `<line x1="${ox}" y1="${cy - 4.5}" x2="${ox}" y2="${cy + 4.5}" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>`
        );
      } else {
        nodes.push(
          `<line x1="${ox - 3.8}" y1="${cy - 3.8}" x2="${ox + 3.8}" y2="${cy + 3.8}" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>` +
            `<line x1="${ox + 3.8}" y1="${cy - 3.8}" x2="${ox - 3.8}" y2="${cy + 3.8}" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>`
        );
      }
      x += opW;
    }
    const pips = dotsMap[Math.max(1, Math.min(6, Math.round(val)))] || dotsMap[1];
    const scale = dieSize / 36;
    const pipSvg = pips
      .map(([px, py]) => `<circle cx="${px}" cy="${py}" r="3.2" fill="#000000"/>`)
      .join('');
    nodes.push(
      `<g transform="translate(${x}, 4) scale(${scale.toFixed(3)})">
        <rect x="1.5" y="1.5" width="33" height="33" rx="6.5" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2"/>
        ${pipSvg}
      </g>`
    );
    x += dieSize;
  });

  const totalW = x + padX;
  return `<svg viewBox="0 0 ${totalW} ${h}" width="${totalW}" height="${h}" style="width:100%;max-width:${totalW}px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${nodes.join('')}</svg>`;
}

function renderDieSvg(val: number, size = 34): string {
  const dotsMap: Record<number, [number, number][]> = {
    1: [[18, 18]],
    2: [[10, 10], [26, 26]],
    3: [[10, 10], [18, 18], [26, 26]],
    4: [[10, 10], [26, 10], [10, 26], [26, 26]],
    5: [[10, 10], [26, 10], [18, 18], [10, 26], [26, 26]],
    6: [[10, 9], [26, 9], [10, 18], [26, 18], [10, 27], [26, 27]],
  };
  const pips = dotsMap[Math.max(1, Math.min(6, Math.round(val)))] || dotsMap[1];
  return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;flex-shrink:0;">
    <rect x="2" y="2" width="32" height="32" rx="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
    ${pips.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3.1" fill="#000000"/>`).join('')}
  </svg>`;
}

function renderFractionPieAndBarSvg(numerador: number, denominador: number): string {
  const den = Math.max(2, Math.min(12, Math.round(denominador)));
  const num = Math.max(0, Math.round(numerador));
  const wholes = Math.floor(num / den);
  const rem = num % den;
  const piesCount = num > den ? Math.min(3, wholes + (rem > 0 ? 1 : 0)) : 1;

  const piesSvg: string[] = [];
  for (let p = 0; p < piesCount; p += 1) {
    const filledSlices = num > den ? (p < wholes ? den : rem) : Math.min(den, num);
    const cx = 42 + p * 84;
    const cy = 42;
    const r = 34;
    const slices: string[] = [];
    for (let i = 0; i < den; i += 1) {
      const a0 = ((i / den) * 2 * Math.PI) - Math.PI / 2;
      const a1 = (((i + 1) / den) * 2 * Math.PI) - Math.PI / 2;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const largeArc = (a1 - a0) > Math.PI ? 1 : 0;
      const fill = i < filledSlices ? '#FCD34D' : '#FFFFFF';
      const fillClass = i < filledSlices ? ' class="svg-data-fill"' : '';
      slices.push(
        `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z"${fillClass} fill="${fill}" stroke="#0F172A" stroke-width="1.4"/>`
      );
    }
    piesSvg.push(slices.join(''));
  }

  const barStartX = piesCount * 84 + 12;
  const barW = 148;
  const cellW = barW / den;
  const barRects = Array.from({ length: den }).map((_, i) => {
    const filled = i < Math.min(den, num);
    const fillClass = filled ? ' class="svg-data-fill"' : '';
    return `<rect x="${(barStartX + i * cellW).toFixed(1)}" y="28" width="${cellW.toFixed(1)}" height="28"${fillClass} fill="${filled ? '#FBBF24' : '#FFFFFF'}" stroke="#0F172A" stroke-width="1.4"/>`;
  });

  const totalW = barStartX + barW + 10;
  return `<svg viewBox="0 0 ${totalW} 84" width="${totalW}" height="84" style="max-width:${Math.min(360, totalW)}px;width:100%;height:54px;display:block;" xmlns="http://www.w3.org/2000/svg">
    ${piesSvg.join('')}
    ${barRects.join('')}
  </svg>`;
}

function renderClockSvg(hora: number, minuto: number): string {
  const minAngle = (minuto / 60) * 360;
  const hourAngle = ((hora % 12) / 12) * 360 + (minuto / 60) * 30;
  const ticks = Array.from({ length: 12 }).map((_, idx) => {
    const ang = (idx * 30 * Math.PI) / 180;
    const x1 = 50 + 36 * Math.sin(ang);
    const y1 = 50 - 36 * Math.cos(ang);
    const x2 = 50 + 42 * Math.sin(ang);
    const y2 = 50 - 42 * Math.cos(ang);
    const label = idx === 0 ? 12 : idx;
    const tx = 50 + 29 * Math.sin(ang);
    const ty = 50 - 29 * Math.cos(ang) + 3;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#334155" stroke-width="1.6"/>
      ${idx % 3 === 0 ? `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0F172A" font-family="sans-serif">${label}</text>` : ''}`;
  });
  return `<svg viewBox="0 0 100 100" width="62" height="62" xmlns="http://www.w3.org/2000/svg" style="display:block;">
    <circle cx="50" cy="50" r="45" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    ${ticks.join('')}
    <line x1="50" y1="50" x2="${(50 + 21 * Math.sin((hourAngle * Math.PI) / 180)).toFixed(1)}" y2="${(50 - 21 * Math.cos((hourAngle * Math.PI) / 180)).toFixed(1)}" stroke="#0F172A" stroke-width="3.6" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="${(50 + 32 * Math.sin((minAngle * Math.PI) / 180)).toFixed(1)}" y2="${(50 - 32 * Math.cos((minAngle * Math.PI) / 180)).toFixed(1)}" stroke="#0284C7" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="3" fill="#0F172A"/>
  </svg>`;
}

function renderBase10Svg(um: number, c: number, d: number, u: number): string {
  const parts: string[] = [];
  let x = 6;
  const umC = Math.min(4, Math.max(0, um));
  const cC = Math.min(9, Math.max(0, c));
  const dC = Math.min(9, Math.max(0, d));
  const uC = Math.min(9, Math.max(0, u));
  const unitPx = 3; // 10x10 flat = 30x30, 10 rod = 5.5x30, unit cube = 5.5x5.5

  for (let i = 0; i < umC; i += 1) {
    parts.push(`<polygon points="${x},14 ${x + 28},14 ${x + 34},8 ${x + 6},8" class="svg-data-light" fill="#EDE9FE" stroke="#0F172A" stroke-width="1.2" stroke-linejoin="round"/>`);
    parts.push(`<polygon points="${x + 28},14 ${x + 34},8 ${x + 34},36 ${x + 28},42" class="svg-data-fill" fill="#C4B5FD" stroke="#0F172A" stroke-width="1.2" stroke-linejoin="round"/>`);
    parts.push(`<rect x="${x}" y="14" width="28" height="28" class="svg-data-light" fill="#DDD6FE" stroke="#0F172A" stroke-width="1.4"/>`);
    x += 40;
  }

  for (let i = 0; i < cC; i += 1) {
    const size = 30;
    const step = unitPx;
    parts.push(`<rect x="${x}" y="10" width="${size}" height="${size}" class="svg-data-light" fill="#A7F3D0" stroke="#0F172A" stroke-width="1.5"/>`);
    for (let k = 1; k < 10; k += 1) {
      parts.push(`<line x1="${x + k * step}" y1="10" x2="${x + k * step}" y2="40" stroke="#0F172A" stroke-width="0.55"/>`);
      parts.push(`<line x1="${x}" y1="${10 + k * step}" x2="${x + size}" y2="${10 + k * step}" stroke="#0F172A" stroke-width="0.55"/>`);
    }
    x += 34;
  }

  for (let i = 0; i < dC; i += 1) {
    const rodW = 6;
    const rodH = 30;
    parts.push(`<rect x="${x}" y="10" width="${rodW}" height="${rodH}" class="svg-data-fill" fill="#7DD3FC" stroke="#0F172A" stroke-width="1.3"/>`);
    for (let k = 1; k < 10; k += 1) {
      parts.push(`<line x1="${x}" y1="${10 + k * unitPx}" x2="${x + rodW}" y2="${10 + k * unitPx}" stroke="#0F172A" stroke-width="0.65"/>`);
    }
    x += 9.5;
  }

  for (let i = 0; i < uC; i += 1) {
    const col = i >= 5 ? 1 : 0;
    const row = i % 5;
    const ux = x + col * 9;
    const uy = 34 - row * 6.2;
    parts.push(`<rect x="${ux}" y="${uy.toFixed(1)}" width="6" height="6" rx="0.8" class="svg-data-fill" fill="#FDE047" stroke="#0F172A" stroke-width="1.2"/>`);
  }
  if (uC > 0) {
    x += (uC > 5 ? 2 : 1) * 9 + 2;
  }

  const w = Math.max(132, x + 6);
  return `<svg viewBox="0 0 ${w} 48" width="${w}" height="48" style="width:100%;max-width:${w}px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

function renderTenFrameSvg(cantidad: number): string {
  const total = Math.max(0, Math.min(20, Math.round(cantidad)));
  const frames = total > 10 ? 2 : 1;
  const cells: string[] = [];
  for (let f = 0; f < frames; f += 1) {
    const ox = 4 + f * 134;
    for (let i = 0; i < 10; i += 1) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const cx = ox + col * 24;
      const cy = 4 + row * 24;
      const dotIdx = f * 10 + i;
      cells.push(`<rect x="${cx}" y="${cy}" width="24" height="24" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.5"/>`);
      if (dotIdx < total) {
        cells.push(`<circle cx="${cx + 12}" cy="${cy + 12}" r="7.5" class="svg-data-dot" fill="#F59E0B" stroke="#0F172A" stroke-width="1.4"/>`);
      }
    }
    cells.push(`<rect x="${ox}" y="4" width="120" height="48" fill="none" stroke="#0F172A" stroke-width="2"/>`);
  }
  const w = frames * 134 + 2;
  return `<svg viewBox="0 0 ${w} 56" width="${w}" height="56" style="max-width:${w}px;width:100%;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
}

function renderGrid100Svg(cantidad: number): string {
  const total = Math.max(0, Math.min(100, Math.round(cantidad)));
  const cells: string[] = [];
  const step = 11;
  for (let i = 0; i < 100; i += 1) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const filled = i < total;
    const fill = filled ? '#0EA5E9' : '#FFFFFF';
    const fillClass = filled ? ' class="svg-data-fill"' : '';
    cells.push(`<rect x="${2 + col * step}" y="${2 + row * step}" width="${step}" height="${step}"${fillClass} fill="${fill}" stroke="#334155" stroke-width="0.8"/>`);
  }
  cells.push(`<rect x="2" y="2" width="110" height="110" fill="none" stroke="#0F172A" stroke-width="1.8"/>`);
  return `<svg viewBox="0 0 114 114" width="76" height="76" xmlns="http://www.w3.org/2000/svg" style="width:76px;height:76px;display:block;margin:0 auto;">${cells.join('')}</svg>`;
}

function buildArcArrowHead(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  color: string,
  size = 6.5
): { pathD: string; arrowPoly: string } {
  const dx = x2 - cx;
  const dy = y2 - cy;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const halfW = size * 0.56;
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const lx = bx + px * halfW;
  const ly = by + py * halfW;
  const rx = bx - px * halfW;
  const ry = by - py * halfW;
  const endX = x2 - ux * (size * 0.65);
  const endY = y2 - uy * (size * 0.65);
  return {
    pathD: `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`,
    arrowPoly: `<polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}" fill="${color}"/>`,
  };
}

function renderNumberLineSvg(
  inicio: number,
  salto: number,
  op: 'suma' | 'resta',
  ajuste: number | undefined,
  locale: SupportedLocale,
  ocultar: 'fin' | 'salto' | 'inicio' = 'fin',
  etiquetaInicio?: string,
  etiquetaSalto?: string,
  etiquetaFin?: string
): string {
  const isComp = typeof ajuste === 'number' && ajuste !== 0 && ocultar !== 'salto';
  const saltoRedondo = salto + (ajuste || 0);
  const fin = op === 'suma' ? inicio + salto : inicio - salto;
  const intermedio = op === 'suma' ? inicio + saltoRedondo : inicio - saltoRedondo;

  const step1Delta = op === 'suma' ? (isComp ? saltoRedondo : salto) : -(isComp ? saltoRedondo : salto);
  const step2Delta = isComp ? fin - intermedio : 0;

  let xInicio = 64;
  let xInter = 276;
  let xFin = 276;

  if (!isComp) {
    if (op === 'suma') {
      xInicio = 64;
      xFin = 276;
    } else {
      xFin = 64;
      xInicio = 276;
    }
  } else {
    const rawPts: { role: 'inicio' | 'inter' | 'fin'; val: number }[] = [
      { role: 'inicio', val: inicio },
      { role: 'inter', val: intermedio },
      { role: 'fin', val: fin },
    ];
    const pts = [...rawPts].sort((a, b) => a.val - b.val);

    const slotCoords =
      pts[1].role === 'fin'
        ? pts[0].role === 'inter'
          ? [52, 138, 288]
          : [52, 202, 288]
        : [52, 170, 288];

    const posMap: Record<'inicio' | 'inter' | 'fin', number> = {
      inicio: 52,
      inter: 170,
      fin: 288,
    };
    pts.forEach((p, idx) => {
      posMap[p.role] = slotCoords[idx];
    });
    xInicio = posMap.inicio;
    xInter = posMap.inter;
    xFin = posMap.fin;
  }

  const axisY = 50;
  const xTarget1 = isComp ? xInter : xFin;
  const cx1 = (xInicio + xTarget1) / 2;
  const cy1 = 3;
  const arc1Color = op === 'suma' ? '#0284C7' : '#DC2626';
  const arc1LabelColor = op === 'suma' ? '#0369A1' : '#B91C1C';
  const arc1 = buildArcArrowHead(xInicio, axisY - 5, cx1, cy1, xTarget1, axisY - 5, arc1Color, 6.5);
  const step1Sign = step1Delta >= 0 ? '+' : '−';
  const step1Label =
    ocultar === 'salto'
      ? esc(etiquetaSalto || (op === 'suma' ? '+ ?' : '− ?'))
      : esc((!isComp && etiquetaSalto) || `${step1Sign}${formatNumberLocale(Math.abs(step1Delta), locale)}`);

  let compHtml = '';
  if (isComp) {
    const cx2 = (xInter + xFin) / 2;
    const cy2 = 72;
    const arc2 = buildArcArrowHead(xInter, axisY + 5, cx2, cy2, xFin, axisY + 5, '#D97706', 6);
    const step2Sign = step2Delta >= 0 ? '+' : '−';
    const step2Label = `${step2Sign}${formatNumberLocale(Math.abs(step2Delta), locale)}`;
    compHtml = `
      <path d="${arc2.pathD}" fill="none" stroke="#D97706" stroke-width="1.9" stroke-dasharray="4 2"/>
      ${arc2.arrowPoly}
      <text x="${cx2.toFixed(1)}" y="87" text-anchor="middle" font-size="10" font-weight="800" fill="#B45309" font-family="monospace">${step2Label}</text>
      <circle cx="${xInter}" cy="${axisY}" r="4.5" fill="#D97706"/>
      <text x="${xInter}" y="75" text-anchor="middle" font-size="10" font-weight="700" fill="#B45309" font-family="monospace">${formatNumberLocale(intermedio, locale)}</text>
    `;
  }

  const startText = ocultar === 'inicio' ? '?' : esc(etiquetaInicio || formatNumberLocale(inicio, locale));
  const finText = ocultar === 'fin' ? '?' : esc(etiquetaFin || formatNumberLocale(fin, locale));

  return `<svg viewBox="0 0 340 94" style="width:100%;max-width:340px;height:86px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <line x1="18" y1="${axisY}" x2="322" y2="${axisY}" stroke="#334155" stroke-width="2"/>
    <polygon points="12,${axisY} 20,${axisY - 4} 20,${axisY + 4}" fill="#475569"/>
    <polygon points="328,${axisY} 320,${axisY - 4} 320,${axisY + 4}" fill="#475569"/>
    <path d="${arc1.pathD}" fill="none" stroke="${arc1Color}" stroke-width="2.1"/>
    ${arc1.arrowPoly}
    <text x="${cx1.toFixed(1)}" y="17" text-anchor="middle" font-size="10.5" font-weight="800" fill="${arc1LabelColor}" font-family="monospace">${step1Label}</text>
    ${compHtml}
    <circle cx="${xInicio}" cy="${axisY}" r="4.5" fill="#0284C7"/>
    <text x="${xInicio}" y="75" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0F172A" font-family="monospace">${startText}</text>
    <circle cx="${xFin}" cy="${axisY}" r="4.5" fill="#059669"/>
    <text x="${xFin}" y="75" text-anchor="middle" font-size="11" font-weight="800" fill="#059669" font-family="monospace">${finText}</text>
  </svg>`;
}

function renderGeometryGridSvg(
  base: number,
  altura: number,
  unidad: string,
  figura: 'rectangulo' | 'triangulo' | 'prisma' = 'rectangulo',
  fondo?: number
): string {
  if (figura === 'prisma') {
    return `<svg viewBox="0 0 130 78" style="max-width:130px;height:74px;display:block;" xmlns="http://www.w3.org/2000/svg">
      <polygon points="18,22 72,22 94,10 40,10" fill="#D1FAE5" stroke="#047857" stroke-width="1.5"/>
      <polygon points="72,22 94,10 94,48 72,60" fill="#A7F3D0" stroke="#047857" stroke-width="1.5"/>
      <rect x="18" y="22" width="54" height="38" fill="#ECFDF5" stroke="#047857" stroke-width="1.8"/>
      <text x="45" y="72" text-anchor="middle" font-size="9" font-weight="700" fill="#0F172A" font-family="monospace">${base} ${esc(unidad)}</text>
      <text x="100" y="37" font-size="9" font-weight="700" fill="#0F172A" font-family="monospace">${altura}</text>
      ${typeof fondo === 'number' ? `<text x="86" y="13" font-size="8.5" font-weight="700" fill="#047857" font-family="monospace">${fondo}</text>` : ''}
    </svg>`;
  }
  if (figura === 'triangulo') {
    return `<svg viewBox="0 0 130 76" style="max-width:130px;height:72px;display:block;" xmlns="http://www.w3.org/2000/svg">
      <rect x="16" y="10" width="76" height="46" fill="none" stroke="#94A3B8" stroke-dasharray="3 2" stroke-width="1"/>
      <polygon points="16,56 92,56 54,10" fill="#D1FAE5" stroke="#047857" stroke-width="1.8"/>
      <line x1="54" y1="10" x2="54" y2="56" stroke="#B45309" stroke-dasharray="3 2" stroke-width="1.4"/>
      <text x="54" y="69" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${base} ${esc(unidad)}</text>
      <text x="98" y="36" font-size="9.5" font-weight="700" fill="#B45309" font-family="monospace">h:${altura}</text>
    </svg>`;
  }
  if (Number.isInteger(base) && Number.isInteger(altura) && base >= 1 && base <= 10 && altura >= 1 && altura <= 10) {
    const step = base > 7 || altura > 7 ? 10 : 14;
    const cells: string[] = [];
    for (let r = 0; r < altura; r += 1) {
      for (let c = 0; c < base; c += 1) {
        cells.push(`<rect x="${10 + c * step}" y="${10 + r * step}" width="${step}" height="${step}" fill="#D1FAE5" stroke="#047857" stroke-width="1"/>`);
      }
    }
    const w = base * step + 58;
    const h = altura * step + 30;
    return `<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px;height:${Math.min(110, h)}px;display:block;" xmlns="http://www.w3.org/2000/svg">
      ${cells.join('')}
      <text x="${10 + (base * step) / 2}" y="${23 + altura * step}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${base} ${esc(unidad)}</text>
      <text x="${16 + base * step}" y="${14 + (altura * step) / 2}" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${altura} ${esc(unidad)}</text>
    </svg>`;
  }
  const maxSide = Math.max(1, base, altura);
  const rw = Math.max(26, Math.round((base / maxSide) * 78));
  const rh = Math.max(22, Math.round((altura / maxSide) * 46));
  const rx = 14 + (78 - rw) / 2;
  const ry = 8 + (46 - rh) / 2;
  return `<svg viewBox="0 0 132 76" style="max-width:132px;height:72px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#D1FAE5" stroke="#047857" stroke-width="1.8" rx="2"/>
    <text x="${rx + rw / 2}" y="${ry + rh + 13}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${base} ${esc(unidad)}</text>
    <text x="${rx + rw + 6}" y="${ry + rh / 2 + 3}" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${altura} ${esc(unidad)}</text>
  </svg>`;
}

function renderIdealBarModelSvg(
  etiquetas: { total?: string; parteA?: string; parteB?: string; salto?: string; gruposCount?: number },
  esquema?: string
): string {
  const clean = (txt?: string) => {
    if (!txt) return '?';
    return esc(txt.length > 26 ? `${txt.slice(0, 24)}…` : txt);
  };
  if (esquema === 'barras_grupos_iguales' && typeof etiquetas.gruposCount === 'number' && etiquetas.gruposCount >= 2) {
    const count = Math.min(12, Math.round(etiquetas.gruposCount));
    const boxLabel = etiquetas.parteB || etiquetas.parteA || '1';
    const rows = count <= 5 ? 1 : 2;
    const cols = rows === 1 ? count : Math.ceil(count / 2);
    const gapX = cols >= 5 ? 4 : 5;
    const gapY = 4;
    const boxW = (288 - (cols - 1) * gapX) / cols;
    const boxH = rows === 1 ? 26 : 16;
    const startY = rows === 1 ? 33 : 30;
    const words = boxLabel.includes(' ') && boxW < 62 ? boxLabel.split(' ') : null;
    const line1 = esc(words ? words[0] : boxLabel);
    const line2 = words ? esc(words.slice(1).join(' ')) : null;
    const boxes: string[] = [];
    for (let idx = 0; idx < count; idx += 1) {
      const row = rows === 1 ? 0 : Math.floor(idx / cols);
      const col = rows === 1 ? idx : idx % cols;
      const itemsInRow = rows === 1 ? count : row === 0 ? cols : count - cols;
      const rowW = itemsInRow * boxW + (itemsInRow - 1) * gapX;
      const rowStartX = 6 + (288 - rowW) / 2;
      const bx = rowStartX + col * (boxW + gapX);
      const by = startY + row * (boxH + gapY);
      const cx = bx + boxW / 2;
      boxes.push(`<rect x="${bx}" y="${by}" width="${boxW}" height="${boxH}" rx="4" fill="#F3E8FF" stroke="#7E22CE" stroke-width="1.2"/>`);
      if (line2) {
        boxes.push(`<text x="${cx}" y="${by + (rows === 1 ? 11 : 7)}" text-anchor="middle" font-size="${rows === 1 ? 7.8 : 6.5}" font-weight="700" fill="#581C87" font-family="sans-serif">${line1}</text>`);
        boxes.push(`<text x="${cx}" y="${by + (rows === 1 ? 20 : 13.5)}" text-anchor="middle" font-size="${rows === 1 ? 6.8 : 5.8}" font-weight="700" fill="#6B21A8" font-family="sans-serif">${line2}</text>`);
      } else {
        boxes.push(`<text x="${cx}" y="${by + boxH / 2 + 3}" text-anchor="middle" font-size="${rows === 1 ? 8.2 : 6.8}" font-weight="700" fill="#581C87" font-family="sans-serif">${line1}</text>`);
      }
    }
    return `<svg viewBox="0 0 300 68" style="width:100%;max-width:310px;height:66px;display:block;" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="4" width="288" height="20" rx="4" fill="#EEF2FF" stroke="#4338CA" stroke-width="1.5"/>
      <text x="150" y="17" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1E1B4B" font-family="sans-serif">${clean(etiquetas.total || 'Total / ?')}</text>
      ${boxes.join('')}
    </svg>`;
  }
  return `<svg viewBox="0 0 300 66" style="width:100%;max-width:310px;height:62px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="4" width="288" height="22" rx="4" fill="#EEF2FF" stroke="#4338CA" stroke-width="1.5"/>
    <text x="150" y="18" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1E1B4B" font-family="sans-serif">${clean(etiquetas.total || 'Total / ?')}</text>
    <rect x="6" y="34" width="140" height="24" rx="4" fill="#ECFDF5" stroke="#047857" stroke-width="1.5"/>
    <text x="76" y="49" text-anchor="middle" font-size="9" font-weight="700" fill="#064E3B" font-family="sans-serif">${clean(etiquetas.parteA || 'Parte A')}</text>
    <rect x="154" y="34" width="140" height="24" rx="4" fill="#FFFBEB" stroke="#B45309" stroke-width="1.5"/>
    <text x="224" y="49" text-anchor="middle" font-size="9" font-weight="700" fill="#78350F" font-family="sans-serif">${clean(etiquetas.parteB || etiquetas.salto || 'Parte B')}</text>
  </svg>`;
}

function renderScaleSvg(valIzq: string, etiqueta: string, valDer = '?', ocultarIzq = false): string {
  const izq = ocultarIzq ? '?' : valIzq;
  const der = ocultarIzq ? valDer : '?';
  return `<svg viewBox="0 0 280 56" style="width:100%;max-width:280px;height:52px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <line x1="140" y1="48" x2="140" y2="16" stroke="#334155" stroke-width="2.5"/>
    <polygon points="124,50 156,50 140,40" fill="#334155"/>
    <line x1="56" y1="16" x2="224" y2="16" stroke="#0F172A" stroke-width="2.5"/>
    <rect x="12" y="20" width="96" height="22" rx="4" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.5"/>
    <text x="60" y="35" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0C4A6E" font-family="monospace">${esc(izq)}</text>
    <rect x="172" y="20" width="96" height="22" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="1.5"/>
    <text x="220" y="35" text-anchor="middle" font-size="10" font-weight="800" fill="#78350F" font-family="monospace">${esc(der)}</text>
    <text x="140" y="11" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569" font-family="sans-serif">${esc(etiqueta)}</text>
  </svg>`;
}

function getTangramPrintPoints(formaTipo: string): string {
  const s = 22;
  switch (formaTipo) {
    case 'cuadrado':
      return `${-s},${-s} ${s},${-s} ${s},${s} ${-s},${s}`;
    case 'triangulo_grande':
      return `0,${-s * 1.15} ${s * 1.15},${s * 0.8} ${-s * 1.15},${s * 0.8}`;
    case 'triangulo_mediano':
      return `0,${-s} ${s},${s * 0.75} ${-s},${s * 0.75}`;
    case 'triangulo_pequeno':
      return `0,${-s * 0.85} ${s * 0.85},${s * 0.65} ${-s * 0.85},${s * 0.65}`;
    default:
      return `${-s * 1.1},${-s * 0.65} ${s * 0.6},${-s * 0.65} ${s * 1.1},${s * 0.65} ${-s * 0.6},${s * 0.65}`;
  }
}

function renderTangramPrintSvg(
  formaTipo: string,
  rotacionInicial: number,
  rotacionObjetivo: number,
  hideDegrees?: boolean
): string {
  const pts = getTangramPrintPoints(formaTipo);
  const label = hideDegrees ? '→' : `${rotacionInicial}° → ${rotacionObjetivo}°`;
  return `<svg viewBox="0 0 180 68" style="max-width:180px;height:64px;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(38,34)">
      <polygon points="${pts}" transform="rotate(${rotacionObjetivo})" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8" stroke-dasharray="4 2"/>
    </g>
    <text x="90" y="37" text-anchor="middle" font-size="9" font-weight="800" fill="#0F172A" font-family="monospace">${esc(label)}</text>
    <g transform="translate(142,34)">
      <polygon points="${pts}" transform="rotate(${rotacionInicial})" fill="#38BDF8" stroke="#0F172A" stroke-width="1.6"/>
    </g>
  </svg>`;
}

function renderCpaPrintVisual(scaffold: CpaScaffoldSpec | undefined, locale: SupportedLocale): string {
  if (!scaffold) return '';
  switch (scaffold.kind) {
    case 'numeracion': {
      if (scaffold.concealBreakdown) return '';
      const n = Math.max(0, Math.min(9999, Math.round(scaffold.numero)));
      const um = Math.floor(n / 1000);
      const c = Math.floor((n % 1000) / 100);
      const d = Math.floor((n % 100) / 10);
      const u = n % 10;
      return `<div class="visual-box">${renderBase10Svg(um, c, d, u)}</div>`;
    }
    case 'recta_salto':
      return `<div class="visual-box">${renderNumberLineSvg(scaffold.inicio, scaffold.salto, scaffold.op, scaffold.ajuste, locale, scaffold.ocultar || 'fin', scaffold.etiquetaInicio, scaffold.etiquetaSalto, scaffold.etiquetaFin)}</div>`;
    case 'fraccion':
      return `<div class="visual-box">${renderFractionPieAndBarSvg(scaffold.numerador, scaffold.denominador)}</div>`;
    case 'reloj':
      return `<div class="visual-box">${renderClockSvg(scaffold.hora, scaffold.minuto)}</div>`;
    case 'geometria_grid':
      return `<div class="visual-box">${renderGeometryGridSvg(scaffold.base, scaffold.altura, scaffold.unidad, scaffold.figura || 'rectangulo', scaffold.fondo)}</div>`;
    case 'cuadricula_100':
      return `<div class="visual-box">${renderGrid100Svg(scaffold.cantidad)}</div>`;
    case 'tangram':
      return `<div class="visual-box">${renderTangramPrintSvg(scaffold.formaTipo, scaffold.rotacionInicial, scaffold.rotacionObjetivo, scaffold.hideDegrees)}</div>`;
    case 'medida_equivalencia':
      return `<div class="visual-box">${renderScaleSvg(scaffold.valIzq, scaffold.etiqueta, scaffold.valDer, Boolean(scaffold.ocultarIzq))}</div>`;
    case 'ideal_diagram':
      return `<div class="visual-box">${renderIdealBarModelSvg(scaffold.etiquetas, scaffold.esquema)}</div>`;
    case 'flash_patron':
      return '';
  }
}

function renderSalonVisualHtml(payload: SalonChallengePayload, labels: WorkbookLabels): string {
  if (payload.el99) {
    const cards = payload.el99.manoCartas
      .map((c) => `<span class="card-chip">${esc(c.etiqueta)}</span>`)
      .join('');
    return `<div class="visual-box">
      <div class="visual-row">
        <span class="meta-kv">${esc(labels.poolLabel)}: <strong>${esc(payload.el99.pozoActual)}</strong></span>
        <span class="meta-kv">${esc(labels.limitLabel)}: <strong>${esc(payload.el99.metaLimite)}</strong></span>
      </div>
      <div class="visual-row" style="margin-top:6px;">${cards}</div>
    </div>`;
  }
  if (payload.sudokuCell) {
    const s = payload.sudokuCell;
    const rowsHtml = s.tableroPreview
      .map((row, rIdx) => {
        const tds = row
          .map((cell, cIdx) => {
            const isTarget = rIdx === s.targetRow && cIdx === s.targetCol;
            const text = isTarget ? '?' : cell === null ? '' : String(cell);
            return `<td class="${isTarget ? 'sudoku-target' : ''}">${esc(text)}</td>`;
          })
          .join('');
        return `<tr>${tds}</tr>`;
      })
      .join('');
    return `<div class="visual-box">
      <div class="micro-label">${esc(s.varianteLabel)} · ${esc(labels.targetCellLabel)}</div>
      <table class="sudoku-table">${rowsHtml}</table>
    </div>`;
  }
  if (payload.classify) {
    return `<div class="visual-box">
      <div class="visual-row">
        <span class="micro-label">${esc(labels.classifyLabel)}</span>
        <span class="highlight-token">${esc(payload.classify.itemTexto)}</span>
      </div>
    </div>`;
  }
  return '';
}

function renderFlashVisualHtml(
  ch: GeneratedChallenge<FlashChallengePayload>,
  locale: SupportedLocale
): string {
  const it = ch.payload.item;
  if (it.tipo === 'marco_10' && typeof it.cantidad === 'number') {
    return `<div class="visual-box">${renderTenFrameSvg(it.cantidad)}</div>`;
  }
  if (it.tipo === 'dados' && Array.isArray(it.dadosValores) && it.dadosValores.length > 0) {
    return `<div class="visual-box"><div class="visual-row">${it.dadosValores.map((d) => renderDieSvg(d, 34)).join(' ')}</div></div>`;
  }
  if (it.tipo === 'base_10' && it.base10) {
    return `<div class="visual-box">${renderBase10Svg(0, it.base10.centenas, it.base10.decenas, it.base10.unidades)}</div>`;
  }
  if (it.tipo === 'cuadricula_100' && typeof it.cantidad === 'number') {
    return `<div class="visual-box">${renderGrid100Svg(it.cantidad)}</div>`;
  }
  if (it.expresionFlash) {
    return `<div class="visual-box">
      <div class="flash-expr">${esc(it.expresionFlash)}</div>
      ${it.subtextoFlash ? `<div class="micro-label">${esc(it.subtextoFlash)}</div>` : ''}
    </div>`;
  }
  return renderCpaPrintVisual(ch.cpaScaffold, locale);
}

function renderFlashCompactCardVisual(
  ch: GeneratedChallenge<FlashChallengePayload>,
  ans: string,
  labels: WorkbookLabels,
  locale: SupportedLocale
): { visualHtml: string; unitSuffix: string; ansLabel: string; hasFallbackText: boolean } {
  const it = ch.payload.item;
  let unitSuffix = '';
  const asksMissing = /falta|osatzeko|falten|llegar a|iristeko|arribar a|chegar a/i.test(it.consigna || '');
  const ansLabel = asksMissing
    ? labels.flashMissingLabel
    : it.expresionFlash
      ? labels.flashResultLabel
      : labels.flashTotalLabel;

  if (it.tipo === 'marco_10' && typeof it.cantidad === 'number') {
    return {
      visualHtml: `<div class="flash-svg-wrap">${renderTenFrameSvg(it.cantidad)}</div>`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  if (it.tipo === 'dados' && Array.isArray(it.dadosValores) && it.dadosValores.length > 0) {
    const dice = it.dadosValores;
    const isMult = /multiplica|biderkatu|×/i.test(it.consigna);
    const hasMixedPlus = dice.length === 3 && isMult && /\+/.test(it.explicacion || '');
    const ops = dice.slice(1).map((_, i) => (!isMult ? '+' : hasMixedPlus && i + 1 === 2 ? '+' : '×'));
    return {
      visualHtml: `<div class="flash-svg-wrap">${renderDiceEquationSvg(dice, ops)}</div>`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  if (it.tipo === 'base_10' && it.base10) {
    return {
      visualHtml: `<div class="flash-svg-wrap">${renderBase10Svg(0, it.base10.centenas, it.base10.decenas, it.base10.unidades)}</div>`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  if (it.tipo === 'cuadricula_100' && typeof it.cantidad === 'number') {
    const isPct = ans.trim().endsWith('%');
    const isWhite = /blanca|zuri|branca/i.test(it.consigna);
    const isDecimal = !isPct && (ans.includes(',') || /decimal|hamartar/i.test(it.consigna));
    if (isPct) unitSuffix = '%';
    const microTag = isWhite
      ? `<div class="flash-micro-tag">${esc(labels.flashWhitePartHint)} (0,__)</div>`
      : isDecimal
        ? `<div class="flash-micro-tag">0,__</div>`
        : '';
    return {
      visualHtml: `<div class="flash-svg-wrap">${renderGrid100Svg(it.cantidad)}</div>${microTag}`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  if (it.expresionFlash) {
    const shortSub =
      it.subtextoFlash && it.subtextoFlash.length <= 44
        ? `<div class="flash-micro-tag">${esc(it.subtextoFlash)}</div>`
        : '';
    return {
      visualHtml: `<div class="flash-expr-card">${esc(it.expresionFlash)}</div>${shortSub}`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  const cpa = renderCpaPrintVisual(ch.cpaScaffold, locale);
  if (cpa) {
    return {
      visualHtml: `<div class="flash-svg-wrap">${cpa}</div>`,
      unitSuffix,
      ansLabel,
      hasFallbackText: false,
    };
  }

  return {
    visualHtml: `<div class="flash-expr-fallback">${esc(it.consigna)}</div>`,
    unitSuffix,
    ansLabel: labels.flashResultLabel,
    hasFallbackText: true,
  };
}

function renderMcqOptionsHtml(opciones: string[], labels: WorkbookLabels): string {
  if (!opciones || opciones.length === 0) return '';
  const hasLongOption = opciones.some((o) => String(o || '').length > 26);
  const items = opciones
    .map(
      (opt, idx) =>
        `<div class="mcq-item"><span class="mcq-circle">${OPTION_LETTERS[idx] || idx + 1}</span><span>${esc(opt)}</span></div>`
    )
    .join('');
  return `<div class="mcq-wrap">
    <div class="mcq-title">${esc(labels.optionsHeading)}</div>
    <div class="mcq-grid${hasLongOption ? ' mcq-grid-1col' : ''}">${items}</div>
  </div>`;
}

// ============================================================================
// CONSTRUCCIÓN DE CONTENIDO POR MÓDULO
// ============================================================================

interface AnswerKeyEntry {
  exerciseNumber: number;
  answer: string;
  explanation: string;
  title?: string;
  statement?: string;
  stimulusHtml?: string;
  visualHintHtml?: string;
  visualHintCaption?: string;
  isDetective?: boolean;
}

interface MissionRenderResult {
  missionNumber: number;
  missionTitle: string;
  html: string;
  exercisesCount: number;
  answers: AnswerKeyEntry[];
}

function buildPlaceValueColumnsSvg(locale: SupportedLocale): string {
  const labels =
    locale === 'eu'
      ? ['M', 'E', 'H', 'B']
      : locale === 'ca'
        ? ['UM', 'C', 'D', 'U']
        : locale === 'gl'
          ? ['UM', 'C', 'D', 'U']
          : ['UM', 'C', 'D', 'U'];
  return `<svg viewBox="0 0 280 62" style="width:100%;max-width:280px;height:58px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="60" height="46" rx="6" fill="#EDE9FE" stroke="#6D28D9" stroke-width="1.5"/>
    <text x="38" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#4C1D95" font-family="sans-serif">${labels[0]}</text>
    <text x="38" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#5B21B6" font-family="monospace">×1000</text>
    <rect x="76" y="8" width="60" height="46" rx="6" fill="#D1FAE5" stroke="#047857" stroke-width="1.5"/>
    <text x="106" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#064E3B" font-family="sans-serif">${labels[1]}</text>
    <text x="106" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#047857" font-family="monospace">×100</text>
    <rect x="144" y="8" width="60" height="46" rx="6" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.5"/>
    <text x="174" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#0C4A6E" font-family="sans-serif">${labels[2]}</text>
    <text x="174" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#0369A1" font-family="monospace">×10</text>
    <rect x="212" y="8" width="60" height="46" rx="6" fill="#FEF3C7" stroke="#B45309" stroke-width="1.5"/>
    <text x="242" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#78350F" font-family="sans-serif">${labels[3]}</text>
    <text x="242" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#B45309" font-family="monospace">×1</text>
  </svg>`;
}

function buildDetectiveChecklistSvg(locale: SupportedLocale): string {
  const txt =
    locale === 'eu'
      ? ['1. Datuak osorik?', '2. Unitate berdinak?', '3. Zentzuzko neurria?']
      : locale === 'ca'
        ? ['1. Hi són totes les dades?', '2. Unitats compatibles?', '3. Mida lògica?']
        : locale === 'gl'
          ? ['1. Están todos os datos?', '2. Unidades iguais?', '3. Tamaño lóxico?']
          : ['1. ¿Están todos los datos?', '2. ¿Unidades iguales?', '3. ¿Tamaño lógico?'];
  return `<svg viewBox="0 0 300 64" style="width:100%;max-width:300px;height:62px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="6" width="92" height="52" rx="7" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.4"/>
    <text x="50" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#1E40AF">🔍</text>
    <text x="50" y="45" text-anchor="middle" font-size="7.5" font-weight="700" fill="#1E3A8A" font-family="sans-serif">${esc(txt[0])}</text>
    <rect x="104" y="6" width="92" height="52" rx="7" fill="#FEF3C7" stroke="#B45309" stroke-width="1.4"/>
    <text x="150" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#92400E">⚖️</text>
    <text x="150" y="45" text-anchor="middle" font-size="7.5" font-weight="700" fill="#78350F" font-family="sans-serif">${esc(txt[1])}</text>
    <rect x="204" y="6" width="92" height="52" rx="7" fill="#ECFDF5" stroke="#047857" stroke-width="1.4"/>
    <text x="250" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#065F46">🧭</text>
    <text x="250" y="45" text-anchor="middle" font-size="7.5" font-weight="700" fill="#064E3B" font-family="sans-serif">${esc(txt[2])}</text>
  </svg>`;
}

function buildFlashStrategyHintSvg(tipo: string, locale: SupportedLocale): string {
  const caption =
    tipo === 'marco_10'
      ? locale === 'eu'
        ? '5eko lerroak (5 + ?)'
        : locale === 'ca'
          ? 'Files de 5 (5 + ?)'
          : locale === 'gl'
            ? 'Filas de 5 (5 + ?)'
            : 'Filas de 5 (5 + ?)'
      : tipo === 'cuadricula_100'
        ? locale === 'eu'
          ? 'Lerro osoa = 10'
          : locale === 'ca'
            ? 'Fila completa = 10'
            : locale === 'gl'
              ? 'Fila completa = 10'
              : 'Cada fila completa = 10'
        : tipo === 'dados'
          ? locale === 'eu'
            ? 'Bilatu bikoitzak edo 10eko lagunak'
            : locale === 'ca'
              ? 'Cerca dobles o amics del 10'
              : locale === 'gl'
                ? 'Busca dobres ou amigos do 10'
                : 'Busca dobles o amigos del 10'
          : locale === 'eu'
            ? '100 · 10 · 1 blokeak'
            : '100 · 10 · 1';

  return `<svg viewBox="0 0 280 54" style="width:100%;max-width:280px;height:52px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="268" height="42" rx="8" fill="#F0F9FF" stroke="#0284C7" stroke-width="1.5"/>
    <circle cx="28" cy="27" r="12" fill="#BAE6FD" stroke="#0369A1" stroke-width="1.5"/>
    <text x="28" y="31" text-anchor="middle" font-size="11" font-weight="800" fill="#0C4A6E">👁️</text>
    <text x="154" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0C4A6E" font-family="sans-serif">${esc(caption)}</text>
  </svg>`;
}

function buildMaestroFallbackVisualHtml(statement: string, locale: SupportedLocale): { html: string; caption: string } {
  const cleanStmt = statement.replace(/\./g, '').replace(/,/g, '.');
  const addMatch = cleanStmt.match(/(\d+(?:\.\d+)?)\s*\+\s*(\d+(?:\.\d+)?)/);
  if (addMatch) {
    const a = Number(addMatch[1]);
    const b = Number(addMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && b > 0 && b < 10000) {
      const tens = Math.floor(b / 10) * 10;
      const units = b - tens;
      return {
        html: renderNumberLineSvg(a, b, 'suma', tens > 0 && units > 0 ? -units : 0, locale),
        caption:
          locale === 'eu'
            ? 'Saltoak zenbaki-zuzenean: lehenik hamarreko osoak, gero batekoak.'
            : locale === 'ca'
              ? 'Salts a la recta numèrica: primer desenes senceres i després unitats.'
              : locale === 'gl'
                ? 'Saltos na recta numérica: primeiro decenas enteiras e despois unidades.'
                : 'Saltos en la recta numérica: avanza primero decenas redondas y luego las unidades.',
      };
    }
  }
  const subMatch = cleanStmt.match(/(\d+(?:\.\d+)?)\s*[-−]\s*(\d+(?:\.\d+)?)/);
  if (subMatch) {
    const a = Number(subMatch[1]);
    const b = Number(subMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && b > 0 && b < 10000) {
      return {
        html: renderNumberLineSvg(a, b, 'resta', 0, locale),
        caption:
          locale === 'eu'
            ? 'Atzerako saltoa zenbaki-zuzenean: zatitu kendura zati errazetan.'
            : locale === 'ca'
              ? 'Salt enrere a la recta numèrica: descompon el que restes en parts fàcils.'
              : locale === 'gl'
                ? 'Salto cara atrás na recta numérica: descompón o que restas en partes fáciles.'
                : 'Salto atrás en la recta numérica: descompón la resta en pasos cómodos.',
      };
    }
  }
  return {
    html: buildPlaceValueColumnsSvg(locale),
    caption:
      locale === 'eu'
        ? 'Deskonposatu zenbakia balio posizionaleko zutabeetan (M · E · H · B).'
        : locale === 'ca'
          ? 'Descompon el nombre en columnes de valor posicional (UM · C · D · U).'
          : locale === 'gl'
            ? 'Descompón o número en columnas de valor posicional (UM · C · D · U).'
            : 'Descompón cada número por columnas de valor posicional (UM · C · D · U).',
  };
}

function buildNonSpoilingVisualHint(
  modId: ModuloMatematicasId,
  ch: GeneratedChallenge<any>,
  locale: SupportedLocale
): { visualHintHtml: string; visualHintCaption: string } {
  if (modId === 'flash_numerico') {
    const it = (ch.payload as FlashChallengePayload).item;
    if (it.tipo === 'marco_10' && typeof it.cantidad === 'number') {
      return {
        visualHintHtml: buildFlashStrategyHintSvg('marco_10', locale),
        visualHintCaption:
          locale === 'eu'
            ? 'Begiratu betetako 5eko errenkadak eta zenbat hutsune geratzen diren.'
            : locale === 'ca'
              ? 'Observa les files de 5 completes i quants buits queden per completar el 10.'
              : locale === 'gl'
                ? 'Observa as filas de 5 completas e cantos ocos quedan por encher.'
                : 'Fíjate en las filas completas de 5 puntos y cuántos huecos quedan vacíos para llegar a 10.',
      };
    }
    if (it.tipo === 'cuadricula_100') {
      return {
        visualHintHtml: buildFlashStrategyHintSvg('cuadricula_100', locale),
        visualHintCaption:
          locale === 'eu'
            ? 'Errenkada oso bakoitza 10 da; zenbatu errenkada osoak eta gero karratu solteak.'
            : locale === 'ca'
              ? 'Cada fila completa val 10; compta les files senceres i afegeix els quadrets solts.'
              : locale === 'gl'
                ? 'Cada fila completa vale 10; conta as filas enteiras e engade os cadros soltos.'
                : 'Cada fila completa vale 10 (o 10 %). Cuenta filas enteras y añade las casillas sueltas.',
      };
    }
    if (it.tipo === 'base_10') {
      return {
        visualHintHtml: buildPlaceValueColumnsSvg(locale),
        visualHintCaption:
          locale === 'eu'
            ? 'Elkartu plaka berdeak (100), barra urdinak (10) eta kubo horiak (1).'
            : locale === 'ca'
              ? 'Agrupa plaques verdes (100), barres blaves (10) i cubs grocs (1).'
              : locale === 'gl'
                ? 'Agrupa placas verdes (100), barras azuis (10) e cubos amarelos (1).'
                : 'Cuenta por grupos: placas grandes (100), barras (10) y cubitos sueltos (1).',
      };
    }
    return {
      visualHintHtml: buildFlashStrategyHintSvg(it.tipo, locale),
      visualHintCaption:
        locale === 'eu'
          ? 'Bilatu patroi bisualak (bikoitzak edo 10 osatzen dutenak) banan-banan zenbatu gabe.'
          : locale === 'ca'
            ? 'Cerca patrons visuals (dobles o parelles que sumen 10) sense comptar d’un en un.'
            : locale === 'gl'
              ? 'Busca patróns visuais (dobres ou parellas que sumen 10) sen contar un a un.'
              : 'Agrupa de un vistazo buscando dobles o parejas que sumen 10 antes de calcular.',
    };
  }

  if (modId === 'laboratorio_ideal') {
    const prob = (ch.payload as IdealChallengePayload).problema;
    const scaffold = ch.cpaScaffold;
    if (scaffold && scaffold.kind === 'ideal_diagram') {
      return {
        visualHintHtml: renderIdealBarModelSvg(scaffold.etiquetas, scaffold.esquema),
        visualHintCaption:
          locale === 'eu'
            ? `Datu erabilgarriak: ${(prob.datosReales || []).slice(0, 3).join(' · ')}. Egiaztatu zatiak eta osotasuna barretan.`
            : locale === 'ca'
              ? `Dades reals: ${(prob.datosReales || []).slice(0, 3).join(' · ')}. Situa les parts i el total al diagrama de barres.`
              : locale === 'gl'
                ? `Datos reais: ${(prob.datosReales || []).slice(0, 3).join(' · ')}. Sitúa as partes e o total no diagrama de barras.`
                : `Datos reales: ${(prob.datosReales || []).slice(0, 3).join(' · ')}. Coloca cada parte y la incógnita (?) en el diagrama de barras.`,
      };
    }
    return {
      visualHintHtml: renderIdealBarModelSvg({
        total: `${prob.incognitaCorrecta || '?'}`,
        parteA: (prob.datosReales || [])[0] || 'Dato 1',
        parteB: (prob.datosReales || [])[1] || 'Dato 2',
      }),
      visualHintCaption:
        locale === 'eu'
          ? 'Marraztu zatiak eta osotasuna zinta-diagraman eragiketa aukeratu aurretik.'
          : locale === 'ca'
            ? 'Dibuixa les parts i el total en un diagrama de barres abans de triar l’operació.'
            : locale === 'gl'
              ? 'Debuxa as partes e o total nun diagrama de barras antes de elixir a operación.'
              : 'Representa las partes y el total en el diagrama de barras antes de operar.',
    };
  }

  if (modId === 'detective_imposibles') {
    const cpaHtml = renderCpaPrintVisual(ch.cpaScaffold, locale);
    return {
      visualHintHtml: cpaHtml || buildDetectiveChecklistSvg(locale),
      visualHintCaption:
        locale === 'eu'
          ? 'Ikertu datu guztiak: falta al da daturik? Kontraesankorrak dira? Unitateak berdinak dira?'
          : locale === 'ca'
            ? 'Investiga les pistes: falta alguna dada? Hi ha contradiccions o unitats incompatibles?'
            : locale === 'gl'
              ? 'Investiga as pistas: falta algún dato? Hai contradicións ou unidades incompatibles?'
              : 'Revisa las 3 pistas clave: ¿falta algún dato necesario, chocan las unidades o el resultado sería absurdo?',
    };
  }

  if (modId === 'maestro_numero') {
    const r = (ch.payload as MaestroChallengePayload).reto;
    if (ch.cpaScaffold && ch.cpaScaffold.kind !== 'numeracion') {
      const cpa = renderCpaPrintVisual(ch.cpaScaffold, locale);
      if (cpa) {
        return {
          visualHintHtml: cpa,
          visualHintCaption:
            locale === 'eu'
              ? 'Erabili irudi manipulatiboa kalkulua buruz egiaztatzeko.'
              : locale === 'ca'
                ? 'Fes servir el model visual per comprovar el càlcul mental pas a pas.'
                : locale === 'gl'
                  ? 'Usa o modelo visual para comprobar o cálculo mental paso a paso.'
                  : 'Apóyate en el esquema visual paso a paso antes de anotar tu resultado.',
        };
      }
    }
    const fb = buildMaestroFallbackVisualHtml(r.enunciado, locale);
    return {
      visualHintHtml: fb.html,
      visualHintCaption: fb.caption,
    };
  }

  const cpa = renderCpaPrintVisual(ch.cpaScaffold, locale);
  return {
    visualHintHtml: cpa || buildPlaceValueColumnsSvg(locale),
    visualHintCaption: ch.explicacionCpa || '',
  };
}

function renderSingleMission(
  moduloId: ModuloMatematicasId,
  curso: CursoPrimaria,
  missionNumber: number,
  exercisesCount: ExercisesPerMissionCount,
  locale: SupportedLocale,
  labels: WorkbookLabels,
  accentHex: string,
  seedOffset: number,
  modTitle?: string,
  includeModuleLabelInHeader = false
): MissionRenderResult | null {
  const glossary = getMathGlossary(locale);
  const cycle = getCycleFromCurso(curso);
  const badgePrefix =
    includeModuleLabelInHeader && modTitle
      ? `${modTitle} · ${labels.missionWord}`
      : labels.missionWord;

  if (moduloId === 'salon_juegos') {
    const missions = getSalonMissions(curso, locale).filter(
      (x) => x.mecanica !== 'shut_the_box' && x.mecanica !== 'tangram'
    );
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const puzzles = buildIngenioPuzzles({
      curso,
      locale,
      count: exercisesCount,
      seed: seedOffset + m.numero * 31 + 17,
    });
    const answers: AnswerKeyEntry[] = puzzles.map((pz, idx) => ({
      exerciseNumber: idx + 1,
      title: pz.title,
      statement: `${pz.title}: ${pz.instruction}`,
      stimulusHtml: pz.svgHtml,
      answer: pz.solutionSummary,
      explanation: pz.solutionDetail,
      visualHintHtml: pz.svgHtml,
      visualHintCaption: pz.hint,
    }));
    const cardsHtml = puzzles
      .map(
        (pz, idx) => `<article class="ingenio-card">
          <div class="ingenio-card-head">
            <span class="ingenio-num">${idx + 1}</span>
            <span class="ingenio-card-title">${esc(pz.title)}</span>
          </div>
          <p class="ingenio-inst">${esc(pz.instruction)}</p>
          <div class="ingenio-svg-wrap">${pz.svgHtml}</div>
          ${pz.extraFooterHtml || ''}
        </article>`
      )
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: puzzles.length,
      answers,
      html: `<section class="mission-section">
        ${renderMissionHeaderHtml({
          badgeText: `${badgePrefix} ${m.numero}`,
          title: m.titulo,
          subText: m.subtitulo,
          tipLabel: labels.rememberTip,
          tipText: `${m.objetivoCurricular} · ${m.reglaCopiloto}`,
          accentHex,
          theme: resolveMissionVisualTheme('salon_juegos', `${m.titulo} ${m.subtitulo}`),
          cycle,
        })}
        <div class="ingenio-grid ingenio-cols-3">${cardsHtml}</div>
        ${renderMissionFooterHtml(labels)}
      </section>`,
    };
  }

  if (moduloId === 'flash_numerico') {
    const missions = getFlashMissions(curso, locale);
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const gen = createFlashChallengeGenerator(m);
    const challenges = gen.generateSession({
      count: exercisesCount,
      seedOffset,
      scaffoldingLevel: 2,
    });
    const answers: AnswerKeyEntry[] = [];
    const cardsHtml = challenges
      .map((ch, idx) => {
        const it = ch.payload.item;
        const ans = it.opciones[it.correctaIndex] || '';
        const { visualHtml, unitSuffix, ansLabel, hasFallbackText } = renderFlashCompactCardVisual(ch, ans, labels, locale);
        const hint = buildNonSpoilingVisualHint('flash_numerico', ch, locale);
        answers.push({
          exerciseNumber: idx + 1,
          title: m.titulo,
          statement: it.consigna,
          stimulusHtml: visualHtml,
          answer: ans,
          explanation: it.explicacion || ch.explicacionCpa,
          visualHintHtml: hint.visualHintHtml,
          visualHintCaption: hint.visualHintCaption,
        });
        const promptHtml =
          !hasFallbackText && it.consigna
            ? `<div class="flash-card-prompt">${esc(it.consigna)}</div>`
            : '';
        return `<article class="flash-card">
          <div class="flash-card-top">
            <span class="flash-card-num" style="color:${accentHex};">${idx + 1}.</span>
            ${promptHtml}
          </div>
          <div class="flash-card-stimulus">${visualHtml}</div>
          <div class="flash-card-answer">
            <span class="flash-ans-label">${esc(ansLabel)}</span>
            <span class="flash-ans-box"></span>
            ${unitSuffix ? `<span class="flash-ans-unit">${esc(unitSuffix)}</span>` : ''}
          </div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section flash-section-block">
        ${renderMissionHeaderHtml({
          badgeText: `${badgePrefix} ${m.numero}`,
          title: m.titulo,
          tipLabel: labels.rememberTip,
          tipText: `${m.objetivoCurricular} (${glossary.calculo.estimacion} / ${glossary.calculo.descomposicion}).`,
          extraBadgeHtml: `<div class="flash-training-badge">${esc(labels.flashTrainingHint)} ${challenges.length}</div>`,
          accentHex,
          theme: resolveMissionVisualTheme('flash_numerico', `${m.tipoPredominante} ${m.titulo}`),
          cycle,
        })}
        <div class="flash-cards-grid">${cardsHtml}</div>
        ${renderMissionFooterHtml(labels)}
      </section>`,
    };
  }

  if (moduloId === 'laboratorio_ideal') {
    const missions = getIdealMissions(curso, locale);
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const gen = createIdealChallengeGenerator(m);
    const challenges = gen.generateSession({
      count: exercisesCount,
      seedOffset,
      scaffoldingLevel: 2,
    });
    const answers: AnswerKeyEntry[] = [];
    const cardItems: string[] = challenges.map((ch, idx) => {
      const prob = ch.payload.problema;
      const ans = `${prob.resultadoNumerico} ${prob.unidadResultado}`.trim();
      const opCorrecta = prob.operacionOpciones[prob.operacionCorrectaIndex] || '';
      const datosResumen = (prob.datosReales || []).slice(0, 3).join('; ');
      const estructuraResumen = prob.estructuraOpciones?.[prob.estructuraCorrectaIndex] || '';
      const summaryParts: string[] = [];
      if (datosResumen) summaryParts.push(`${labels.answerKeyDataPrefix}: ${datosResumen}`);
      if (opCorrecta) summaryParts.push(`${labels.answerKeyOpPrefix}: ${opCorrecta}`);
      else if (estructuraResumen) summaryParts.push(estructuraResumen);
      const hint = buildNonSpoilingVisualHint('laboratorio_ideal', ch, locale);
      answers.push({
        exerciseNumber: idx + 1,
        title: prob.titulo,
        statement: prob.enunciado,
        answer: ans,
        explanation: summaryParts.join(' · ') || ch.explicacionCpa,
        visualHintHtml: hint.visualHintHtml,
        visualHintCaption: hint.visualHintCaption,
      });
      return `<article class="exercise-card ideal-problem-card">
        <div class="exercise-head">
          <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
          <span class="ex-title">${esc(prob.titulo)}</span>
          <span class="ex-tag">${esc(prob.contexto)}</span>
          ${renderProblemMiniVignetteSvg(`${prob.contexto} ${prob.titulo}`, cycle, accentHex)}
        </div>
        <p class="ex-statement">${esc(prob.enunciado)}</p>
        ${renderIdealFiveStepsHtml(cycle, labels, prob.unidadResultado, accentHex)}
      </article>`;
    });

    const headerHtml = renderMissionHeaderHtml({
      badgeText: `${badgePrefix} ${m.numero}`,
      title: m.titulo,
      subText: m.contexto,
      tipLabel: labels.rememberTip,
      tipText: `${m.alertaPalabraClave || m.incognitaCorrecta} · ${labels.idealGuideLabel}`,
      accentHex,
      theme: resolveMissionVisualTheme('laboratorio_ideal', `${m.titulo} ${m.contexto}`),
      cycle,
    });
    const footerHtml = renderMissionFooterHtml(labels);
    const pairTotal = Math.ceil(cardItems.length / 2);
    const pairBlocks: string[] = [];
    for (let pIdx = 0; pIdx < pairTotal; pIdx += 1) {
      const pairCards = cardItems.slice(pIdx * 2, pIdx * 2 + 2).join('');
      const isFirst = pIdx === 0;
      const isLast = pIdx === pairTotal - 1;
      pairBlocks.push(`<div class="ideal-page-pair${isFirst ? ' ideal-pair-first' : ''}${isLast ? ' ideal-pair-last' : ''}">
        ${isFirst ? headerHtml : ''}
        <div class="ideal-pair-stack">${pairCards}</div>
        ${isLast ? footerHtml : ''}
      </div>`);
    }

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section ideal-mission-section">
        ${pairBlocks.join('')}
      </section>`,
    };
  }



  if (moduloId === 'maestro_numero') {
    const missions = getMaestroMissions(curso, locale);
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const gen = createMaestroChallengeGenerator(m);
    const challenges = gen.generateSession({
      count: exercisesCount,
      seedOffset,
      scaffoldingLevel: 2,
    });
    const answers: AnswerKeyEntry[] = [];
    const itemsHtml = challenges
      .map((ch, idx) => {
        const r = ch.payload.reto;
        const ans = r.opciones[r.correctaIndex] || '';
        const hint = buildNonSpoilingVisualHint('maestro_numero', ch, locale);
        answers.push({
          exerciseNumber: idx + 1,
          title: m.titulo,
          statement: r.enunciado,
          answer: ans,
          explanation: r.explicacion || ch.explicacionCpa,
          visualHintHtml: hint.visualHintHtml,
          visualHintCaption: hint.visualHintCaption,
        });
        return `<div class="maestro-item">
          <span class="mi-num" style="background:${accentHex};">${idx + 1}</span>
          <span class="mi-statement">${esc(r.enunciado)}</span>
          <span class="mi-box"></span>
        </div>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section maestro-section-block">
        ${renderMissionHeaderHtml({
          badgeText: `${badgePrefix} ${m.numero}`,
          title: m.titulo,
          subText: m.bloqueCurricular,
          tipLabel: labels.rememberTip,
          tipText: m.capsulaCpa.ideaClave,
          extraBadgeHtml: `<div class="time-trial-badge">${esc(labels.timeTrialLabel)}</div>`,
          accentHex,
          theme: resolveMissionVisualTheme('maestro_numero', `${m.topic} ${m.bloqueCurricular} ${m.titulo}`),
          cycle,
        })}
        <div class="maestro-quick-grid">${itemsHtml}</div>
        ${renderMissionFooterHtml(labels)}
      </section>`,
    };
  }

  // detective_imposibles
  const missions = getDetectiveMissions(curso, locale);
  const m = missions.find((x) => x.numero === missionNumber) || missions[0];
  if (!m) return null;
  const gen = createDetectiveChallengeGenerator(m);
  const challenges = gen.generateSession({
    count: exercisesCount,
    seedOffset,
    scaffoldingLevel: 2,
  });
  const answers: AnswerKeyEntry[] = [];
  const cardsHtml = challenges
    .map((ch, idx) => {
      const caso = ch.payload.caso;
      const verdictText = caso.esPosible ? labels.verdictPossible : labels.verdictImpossible;
      const justText = caso.justificacionOpciones[caso.justificacionCorrectaIndex] || '';
      const hint = buildNonSpoilingVisualHint('detective_imposibles', ch, locale);
      answers.push({
        exerciseNumber: idx + 1,
        title: caso.titulo,
        statement: caso.textoCaso,
        answer: `${verdictText} — ${justText}`,
        explanation: caso.explicacionExperta || ch.explicacionCpa,
        visualHintHtml: hint.visualHintHtml,
        visualHintCaption: hint.visualHintCaption,
        isDetective: true,
      });
      const isCycle1 = cycle === 'ciclo1';
      return `<article class="exercise-card detective-problem-card">
        <div class="exercise-head">
          <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
          <span class="ex-title">${esc(caso.titulo)}</span>
          <span class="problem-mini-vignette" aria-hidden="true">
            <svg width="20" height="16" viewBox="0 0 24 24" fill="none" stroke="${accentHex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </span>
        </div>
        <p class="ex-statement">${esc(caso.textoCaso)}</p>
        ${renderCpaPrintVisual(ch.cpaScaffold, locale)}
        <div class="detective-verdict-box">
          <span class="detective-v-label"><strong>Veredicto:</strong></span>
          <span class="verdict-option">☐ ${esc(labels.verdictPossible)}</span>
          <span class="verdict-sep">·</span>
          <span class="verdict-option">☐ ${esc(labels.verdictImpossible)}</span>
        </div>
        <div class="detective-reason-box">
          <div class="ideal-field-label">¿Por qué? (Explica la pista falsa, el dato que falta o calcúlalo si es posible):</div>
          <div class="ideal-lines-group">${renderWritingLinesHtml(2, isCycle1)}</div>
        </div>
      </article>`;
    })
    .join('');

  return {
    missionNumber: m.numero,
    missionTitle: m.titulo,
    exercisesCount: challenges.length,
    answers,
    html: `<section class="mission-section">
      ${renderMissionHeaderHtml({
        badgeText: `${badgePrefix} ${m.numero}`,
        title: m.titulo,
        tipLabel: labels.rememberTip,
        tipText: m.explicacionExperta,
        accentHex,
        theme: resolveMissionVisualTheme('detective_imposibles', `${m.tipoCaso} ${m.titulo} ${m.textoCaso}`),
        cycle,
      })}
      <div class="wb-cards-grid">${cardsHtml}</div>
      ${renderMissionFooterHtml(labels)}
    </section>`,
  };
}

function buildGimnasioWorkbookSections(params: {
  curso: CursoPrimaria;
  locale: SupportedLocale;
  cycle: PrimaryCycleId;
  mode: WorkbookGimnasioMode;
  currentStep: number;
  exercisesPerMission: ExercisesPerMissionCount;
  labels: WorkbookLabels;
  layoutMode: WorkbookLayoutMode;
  startPage: number;
}): {
  bodyHtml: string;
  indexGroupHtml: string;
  answerKeyHtml: string;
  missionsCount: number;
  exercisesCount: number;
  pagesConsumed: number;
  moduleTitle: string;
} {
  const { curso, locale, cycle, mode, currentStep, exercisesPerMission, labels, layoutMode } = params;
  const accentHex = '#059669';
  const cursoLabel = formatCursoLabel(curso, locale);

  const m0Copy =
    locale === 'eu'
      ? {
          moduleTitle: '0. Misioa · Algoritmo Tailerra (CPA Gimnasioa)',
          moduleDesc: 'Praktika egokitua 8 maila progresibotan euskarri bisualarekin.',
          levelWord: 'Maila',
          progressiveTitle: 'Berrikuspen progresiboko orria (8 maila · 32 erronka)',
          progressiveSub: 'Ikasturteko 8 mailetako bakoitzeko 4 erronka adierazgarri CPA laguntzarekin.',
        }
      : locale === 'ca'
        ? {
            moduleTitle: 'Missió 0 · Taller d’Algoritmes (Gimnàs CPA)',
            moduleDesc: 'Pràctica progressiva en 8 esglaons amb suport manipulatiu visual.',
            levelWord: 'Esglaó',
            progressiveTitle: 'Full de repàs progressiu (8 esglaons · 32 reptes)',
            progressiveSub: '4 reptes representatius de cada un dels 8 esglaons del curs amb suport CPA.',
          }
        : locale === 'gl'
          ? {
              moduleTitle: 'Misión 0 · Taller de Algoritmos (Ximnasio CPA)',
              moduleDesc: 'Práctica progresiva en 8 chanzos con apoio manipulativo visual.',
              levelWord: 'Chanzo',
              progressiveTitle: 'Folla de repaso progresivo (8 chanzos · 32 retos)',
              progressiveSub: '4 retos representativos de cada un dos 8 chanzos do curso con apoio CPA.',
            }
          : {
              moduleTitle: 'Misión 0 · Taller de Algoritmos (Gimnasio CPA)',
              moduleDesc: 'Práctica progresiva en 8 escalones con esquema manipulativo visual.',
              levelWord: 'Escalón',
              progressiveTitle: 'Hoja de repaso progresivo (8 escalones · 32 retos)',
              progressiveSub: '4 retos representativos de cada uno de los 8 escalones del curso con apoyo CPA.',
            };

  const renderVerticalWorkspaceHtml = (spec: any): string => {
    if (spec.kind === 'base_10' && (spec.mode === 'add' || spec.mode === 'sub' || spec.mode === 'cdu_zeros')) {
      const isAdd = spec.mode === 'add' || spec.mode === 'cdu_zeros';
      const op = spec.mode === 'sub' ? '−' : '+';
      const a = spec.a || 0;
      const b = spec.b || 0;
      if (b === 0 && spec.mode === 'cdu_zeros') return '';
      const aStr = String(a);
      const bStr = String(b);
      const ansStr = String(isAdd ? a + b : Math.max(0, a - b));
      const totalCols = Math.min(6, Math.max(2, aStr.length, bStr.length, ansStr.length));
      const allCols = ['CM', 'DM', 'UM', 'C', 'D', 'U'];
      const cols = allCols.slice(allCols.length - totalCols);
      const padDigits = (str: string) => {
        const padded = str.padStart(totalCols, ' ').slice(-totalCols);
        return padded.split('').map((ch) => (ch === ' ' ? '' : ch));
      };
      const aDigits = padDigits(aStr);
      const bDigits = padDigits(bStr);

      return `<div class="gimnasio-vertical-box">
        <div class="gv-title">Cálculo vertical (coloca y opera):</div>
        <div class="gv-grid gv-grid-${cols.length}">
          <div class="gv-row gv-headers">${cols.map((c) => `<span>${c}</span>`).join('')}</div>
          <div class="gv-row gv-carries">${cols.map(() => '<span></span>').join('')}</div>
          <div class="gv-row gv-op1">${aDigits.map((d) => `<span>${d}</span>`).join('')}</div>
          <div class="gv-row gv-op2">
            <span class="gv-op-sign">${op}</span>
            ${bDigits.map((d) => `<span>${d}</span>`).join('')}
          </div>
          <div class="gv-divider"></div>
          <div class="gv-row gv-result">
            ${cols.map(() => `<span></span>`).join('')}
          </div>
        </div>
      </div>`;
    }
    if (spec.kind === 'division_cdu') {
      return `<div class="gimnasio-vertical-box">
        <div class="gv-title">Cajita de división:</div>
        <div class="gv-cajita">
          <span class="gv-div-d">${spec.dividend}</span>
          <span class="gv-div-v"></span>
          <span class="gv-div-div">${spec.divisor}</span>
          <span class="gv-div-h"></span>
        </div>
      </div>`;
    }
    return '';
  };

  const renderChallengeCard = (
    ch: ReturnType<typeof generateGimnasioStepExamples>[number],
    idx: number
  ): string => {
    const svgHtml = buildGimnasioPrintSvg(ch.manipulativeSpec);
    const verticalWs = renderVerticalWorkspaceHtml(ch.manipulativeSpec);
    const hasVertical = Boolean(verticalWs);
    return `<article class="exercise-card gimnasio-exercise-card">
      <div class="exercise-head">
        <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
        <span class="ex-title">${esc(ch.stepTitle)}</span>
        <span class="ex-tag">${esc(ch.competenciaLomloe)}</span>
      </div>
      <p class="ex-statement">${esc(ch.prompt)}</p>
      <div class="visual-box gimnasio-visual-box">${svgHtml}</div>
      ${verticalWs}
      ${hasVertical ? '' : `<div class="solution-line${cycle === 'ciclo1' ? ' solution-line-c1' : ''}">
        <strong>${esc(labels.solutionLabel)}</strong>
        <span class="write-line"></span>
      </div>`}
    </article>`;
  };

  let cursor = params.startPage;
  const renderIdxLine = (title: string, p: number) =>
    `<div class="cover-index-item"><span class="check-sq">☐</span><span class="idx-title">${esc(title)}</span><span class="idx-dots"></span><span class="idx-page">${esc(labels.pageWord)} ${p}</span></div>`;

  if (mode === 'progressive_review') {
    const allSteps = getGimnasioSteps(curso, locale);
    let totalChallenges = 0;
    const pagePairsHtml: string[] = [];
    const indexLines: string[] = [];
    const answerMissionsHtml: string[] = [];

    for (let i = 0; i < allSteps.length; i += 2) {
      const stepPair = allSteps.slice(i, i + 2);
      const pageNum = cursor;
      cursor += 1;

      let pairStepsHtml = '';
      stepPair.forEach((stepMeta) => {
        const challenges = generateGimnasioStepExamples(curso, stepMeta.escalon, 4, locale);
        totalChallenges += challenges.length;

        indexLines.push(
          renderIdxLine(`${m0Copy.levelWord} ${stepMeta.escalon}/${allSteps.length}: ${stepMeta.titulo}`, pageNum)
        );

        const cardsHtml = challenges.map((ch, idx) => renderChallengeCard(ch, idx)).join('');
        pairStepsHtml += `<section class="mission-section gimnasio-step-block">
          ${renderMissionHeaderHtml({
            badgeText: `M0 · ${m0Copy.levelWord} ${stepMeta.escalon}/${allSteps.length}`,
            title: stepMeta.titulo,
            subText: stepMeta.competenciaLomloe,
            tipLabel: labels.rememberTip,
            tipText: stepMeta.pistaCpa,
            accentHex,
            theme: resolveMissionVisualTheme('maestro_numero', stepMeta.titulo),
            cycle,
          })}
          <div class="wb-cards-grid">${cardsHtml}</div>
        </section>`;

        const ansItems = challenges
          .map(
            (ch) =>
              `<li><strong>${esc(ch.answerText)}</strong>${ch.explanation ? ` <span class="ak-exp">— ${esc(ch.explanation)}</span>` : ''}</li>`
          )
          .join('');
        answerMissionsHtml.push(`<div class="ak-mission">
          <div class="ak-mission-title">${esc(m0Copy.levelWord)} ${stepMeta.escalon}/${allSteps.length}: ${esc(stepMeta.titulo)}</div>
          <ol class="ak-list">${ansItems}</ol>
        </div>`);
      });

      pagePairsHtml.push(`<div class="gimnasio-page-pair">
        ${pairStepsHtml}
      </div>`);
    }

    const pagesConsumed = Math.max(4, cursor - params.startPage);
    const bodyHtml = `<div class="module-block gimnasio-module-block">
      <div class="module-banner" style="border-color:${accentHex};">
        <span class="module-banner-tag" style="color:${accentHex};">${esc(m0Copy.moduleTitle)} · ${esc(cursoLabel)}</span>
        <h2 class="module-banner-title">${esc(m0Copy.progressiveTitle)}</h2>
        <span class="module-banner-desc">${esc(m0Copy.progressiveSub)}</span>
      </div>
      ${pagePairsHtml.join('')}
      ${renderMissionFooterHtml(labels)}
    </div>`;

    const indexGroupHtml = `<div class="cover-index-group">
      <div class="cover-index-mod" style="color:${accentHex};">${esc(m0Copy.moduleTitle)}</div>
      <div class="cover-index-items">${indexLines.join('')}</div>
    </div>`;

    const answerKeyHtml = `<div class="ak-module">
      <div class="ak-mod-title" style="color:${accentHex};border-color:${accentHex};">${esc(m0Copy.moduleTitle)}</div>
      ${answerMissionsHtml.join('')}
    </div>`;

    return {
      bodyHtml,
      indexGroupHtml,
      answerKeyHtml,
      missionsCount: allSteps.length,
      exercisesCount: totalChallenges,
      pagesConsumed,
      moduleTitle: m0Copy.moduleTitle,
    };
  }

  // Modo: Nivel actual del alumno
  const totalBaseSteps = getGimnasioBaseStepCount(curso);
  const stepMeta = getGimnasioStep(curso, currentStep, locale);
  const challenges = generateGimnasioStepExamples(curso, stepMeta.escalon, exercisesPerMission, locale);
  const cardsHtml = challenges.map((ch, i) => renderChallengeCard(ch, i)).join('');
  const pagesConsumed = layoutMode === 'single' ? Math.ceil(challenges.length / 3) : Math.ceil(challenges.length / 6);

  const bodyHtml = `<div class="module-block gimnasio-module-block">
    <div class="module-banner" style="border-color:${accentHex};">
      <span class="module-banner-tag" style="color:${accentHex};">${esc(m0Copy.moduleTitle)} · ${esc(cursoLabel)}</span>
      <h2 class="module-banner-title">${esc(`${m0Copy.levelWord} ${stepMeta.escalon} / ${totalBaseSteps}: ${stepMeta.titulo}`)}</h2>
      <span class="module-banner-desc">${esc(stepMeta.subtitulo)}</span>
    </div>
    <section class="mission-section gimnasio-step-block">
      ${renderMissionHeaderHtml({
        badgeText: `M0 · ${m0Copy.levelWord} ${stepMeta.escalon}/${totalBaseSteps}`,
        title: stepMeta.titulo,
        subText: stepMeta.competenciaLomloe,
        tipLabel: labels.rememberTip,
        tipText: stepMeta.pistaCpa,
        accentHex,
        theme: resolveMissionVisualTheme('maestro_numero', stepMeta.titulo),
        cycle,
      })}
      <div class="wb-cards-grid">${cardsHtml}</div>
      ${renderMissionFooterHtml(labels)}
    </section>
  </div>`;

  const indexGroupHtml = `<div class="cover-index-group">
    <div class="cover-index-mod" style="color:${accentHex};">${esc(m0Copy.moduleTitle)}</div>
    <div class="cover-index-items">${renderIdxLine(
      `${m0Copy.levelWord} ${stepMeta.escalon}/${totalBaseSteps}: ${stepMeta.titulo}`,
      params.startPage
    )}</div>
  </div>`;

  const ansItems = challenges
    .map(
      (ch) =>
        `<li><strong>${esc(ch.answerText)}</strong>${ch.explanation ? ` <span class="ak-exp">— ${esc(ch.explanation)}</span>` : ''}</li>`
    )
    .join('');
  const answerKeyHtml = `<div class="ak-module">
    <div class="ak-mod-title" style="color:${accentHex};border-color:${accentHex};">${esc(m0Copy.moduleTitle)}</div>
    <div class="ak-mission">
      <div class="ak-mission-title">${esc(m0Copy.levelWord)} ${stepMeta.escalon}/${totalBaseSteps}: ${esc(stepMeta.titulo)}</div>
      <ol class="ak-list">${ansItems}</ol>
    </div>
  </div>`;

  return {
    bodyHtml,
    indexGroupHtml,
    answerKeyHtml,
    missionsCount: 1,
    exercisesCount: challenges.length,
    pagesConsumed: Math.max(1, pagesConsumed),
    moduleTitle: m0Copy.moduleTitle,
  };
}

// ============================================================================
// CÓDEC DE QR / CÓDIGO CORTO Y CATÁLOGO PARA ASISTENTE DE CUADERNO
// ============================================================================

const QR_MODULES_INDEX_LIST: ModuloMatematicasId[] = [
  'flash_numerico',
  'laboratorio_ideal',
  'maestro_numero',
  'detective_imposibles',
  'salon_juegos',
];

export interface WorkbookQrPayload {
  v: 1;
  c: CursoPrimaria;
  sc: WorkbookScope;
  om: WorkbookOrderMode;
  m: ModuloMatematicasId;
  mn: number;
  ex: ExercisesPerMissionCount;
  s: number;
  ii: boolean;
  ic: IngenioCount;
  ip: IngenioPlacement;
  auth: ModuloMatematicasId[];
}

function getCourseDigit(curso: CursoPrimaria): string {
  const m = curso.match(/[1-6]/);
  return m ? m[0] : '2';
}

function courseFromDigit(digit: string): CursoPrimaria {
  const idx = Number(digit) - 1;
  return CURSOS_PRIMARIA[idx] || CURSOS_PRIMARIA[1];
}

const MOD_SHORT_CHAR: Record<ModuloMatematicasId, string> = {
  gimnasio: 'G',
  flash_numerico: 'F',
  laboratorio_ideal: 'I',
  maestro_numero: 'M',
  detective_imposibles: 'D',
  salon_juegos: 'S',
  oido_matematico: 'O',
};

const SHORT_CHAR_TO_MOD: Record<string, ModuloMatematicasId> = {
  G: 'gimnasio',
  F: 'flash_numerico',
  I: 'laboratorio_ideal',
  M: 'maestro_numero',
  D: 'detective_imposibles',
  S: 'salon_juegos',
};

function encodeAuthMask(auth: ModuloMatematicasId[]): string {
  const set = new Set(auth);
  let mask = 0;
  ALL_MATH_MODULES.forEach((m, i) => {
    if (set.has(m)) mask |= 1 << i;
  });
  return (mask || 15).toString(16).toUpperCase();
}

function decodeAuthMask(hex: string): ModuloMatematicasId[] {
  const mask = parseInt(hex, 16) || 15;
  const list = ALL_MATH_MODULES.filter((_, i) => (mask & (1 << i)) !== 0);
  return list.length > 0 ? list : [...ALL_MATH_MODULES];
}

export function encodeWorkbookQrToken(payload: WorkbookQrPayload): string {
  const cDigit = getCourseDigit(payload.c);
  const topicChar =
    payload.sc === 'curso_completo'
      ? payload.om === 'spiral'
        ? 'P'
        : 'C'
      : MOD_SHORT_CHAR[payload.m] || 'M';
  const ingCode = !payload.ii
    ? 0
    : payload.ic === 2
      ? payload.ip === 'module_end'
        ? 2
        : 1
      : payload.ic === 3
        ? payload.ip === 'module_end'
          ? 4
          : 3
        : payload.ic === 4
          ? payload.ip === 'module_end'
            ? 6
            : 5
          : payload.ip === 'module_end'
            ? 8
            : 7;
  const exBit = payload.ex === 12 ? 1 : 0;
  const mnClamped = Math.max(1, Math.min(12, Math.round(payload.mn))) - 1;
  const subCode =
    payload.sc === 'curso_completo'
      ? exBit * 9 + ingCode
      : (payload.sc === 'modulo' ? 216 : 0) + mnClamped * 18 + exBit * 9 + ingCode;
  const subStr = subCode.toString(36).toUpperCase().padStart(2, '0');
  const maskHex = encodeAuthMask(payload.auth);
  const maskSuffix = maskHex === 'F' ? '' : maskHex;
  const seedStr = String(Math.abs(Math.round(payload.s)) % 1000).padStart(3, '0');
  return `OCX-${cDigit}${topicChar}${subStr}${maskSuffix}-${seedStr}`;
}

export function decodeWorkbookQrToken(rawInput: string): WorkbookQrPayload | null {
  let clean = String(rawInput || '').trim();
  if (!clean) return null;

  // Support pasting/scanning full URL containing ?workbook=... or ?wb_qr=...
  const urlMatch = clean.match(/[?&#](?:workbook|wb_qr)=([^&#\s]+)/i);
  if (urlMatch && urlMatch[1]) {
    clean = decodeURIComponent(urlMatch[1]).trim();
  }

  const upper = clean.toUpperCase();

  // Format 1 (primary compact): OCX-3M0F-492 (or OCX-3M0F7-492 with custom module mask)
  const mCompact = upper.match(
    /^OCX-([1-6])([FIMDSCP])([0-9A-Z]{2})([0-9A-F])?-(\d{1,4})$/
  );
  if (mCompact) {
    const [, cDigit, topicChar, subStr, maskHex, seedStr] = mCompact;
    const subCode = parseInt(subStr, 36);
    if (!Number.isFinite(subCode)) return null;
    const isCourse = topicChar === 'C' || topicChar === 'P';
    const scope: WorkbookScope = isCourse
      ? 'curso_completo'
      : subCode >= 216
        ? 'modulo'
        : 'mision';
    const orderMode: WorkbookOrderMode = topicChar === 'P' ? 'spiral' : 'modules';
    const modId: ModuloMatematicasId = isCourse
      ? 'flash_numerico'
      : SHORT_CHAR_TO_MOD[topicChar] || 'maestro_numero';
    const rem = isCourse ? subCode : subCode % 216;
    const mn = isCourse ? 1 : Math.floor(rem / 18) + 1;
    const rem2 = rem % 18;
    const ex: ExercisesPerMissionCount = rem2 >= 9 ? 12 : 6;
    const ingCode = rem2 % 9;
    const ii = ingCode !== 0;
    const ic: IngenioCount =
      ingCode === 0
        ? 4
        : ingCode <= 2
          ? 2
          : ingCode <= 4
            ? 3
            : ingCode <= 6
              ? 4
              : 6;
    const ip: IngenioPlacement =
      ingCode > 0 && ingCode % 2 === 0 ? 'module_end' : 'workbook_end';
    return {
      v: 1,
      c: courseFromDigit(cDigit),
      sc: scope,
      om: orderMode,
      m: modId,
      mn: Math.max(1, Math.min(12, mn)),
      ex,
      s: Number(seedStr) || 7,
      ii,
      ic,
      ip,
      auth: decodeAuthMask(maskHex || 'F'),
    };
  }

  // Format 2 (human shorthand): OCX-3M-492
  const mSimple = upper.match(/^OCX-([1-6])([FIMDSCP])-(\d{1,4})$/);
  if (mSimple) {
    const [, cDigit, topicChar, seedStr] = mSimple;
    const isCourse = topicChar === 'C' || topicChar === 'P';
    return {
      v: 1,
      c: courseFromDigit(cDigit),
      sc: isCourse ? 'curso_completo' : 'mision',
      om: topicChar === 'P' ? 'spiral' : 'modules',
      m: isCourse ? 'flash_numerico' : SHORT_CHAR_TO_MOD[topicChar] || 'maestro_numero',
      mn: 1,
      ex: 12,
      s: Number(seedStr) || 7,
      ii: isCourse,
      ic: 4,
      ip: 'workbook_end',
      auth: [...ALL_MATH_MODULES],
    };
  }

  // Format 3 (legacy): OCX1-2BM01C-F-4W-007
  const m = upper.match(
    /^OCX1-([1-6])([MBC])([MS])([0-4])(\d{2})([6C])-([0-9A-F])-((?:00|[24][MW]))-(\d{1,4})$/
  );
  if (!m) return null;

  const [, cDigit, scChar, omChar, modIdxStr, mnStr, exChar, maskHex, ingStr, seedStr] = m;
  const modIdx = Number(modIdxStr);
  const modId = QR_MODULES_INDEX_LIST[modIdx] || 'maestro_numero';
  const scope: WorkbookScope =
    scChar === 'M' ? 'mision' : scChar === 'B' ? 'modulo' : 'curso_completo';
  const orderMode: WorkbookOrderMode = omChar === 'S' ? 'spiral' : 'modules';
  const ii = ingStr !== '00';
  const ic: IngenioCount = ingStr.startsWith('2') ? 2 : 4;
  const ip: IngenioPlacement = ingStr.endsWith('M') ? 'module_end' : 'workbook_end';

  return {
    v: 1,
    c: courseFromDigit(cDigit),
    sc: scope,
    om: orderMode,
    m: modId,
    mn: Math.max(1, Number(mnStr) || 1),
    ex: exChar === '6' ? 6 : 12,
    s: Number(seedStr) || 7,
    ii,
    ic,
    ip,
    auth: decodeAuthMask(maskHex),
  };
}

export function generateWorkbookQrSvg(data: string, sizePx = 56): string {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(data);
    qr.make();
    const rawSvg = qr.createSvgTag({ cellSize: 2, margin: 1, scalable: true });
    return rawSvg
      .replace(/fill="white"/g, 'fill="#FFFFFF"')
      .replace(/fill="black"/g, 'fill="#000000"')
      .replace(
        '<svg ',
        `<svg width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" style="width:${sizePx}px;height:${sizePx}px;display:block;background:#FFFFFF;" aria-label="QR" `
      );
  } catch {
    return '';
  }
}

export type WorkbookQrExerciseItem = AnswerKeyEntry;

export interface WorkbookQrMissionCatalogItem {
  key: string;
  modId: ModuloMatematicasId;
  modTitle: string;
  missionNumber: number;
  missionTitle: string;
  answers: AnswerKeyEntry[];
}

export interface WorkbookQrIngenioGroup {
  id: string;
  label: string;
  puzzles: IngenioPuzzle[];
}

export interface WorkbookQrCatalog {
  payload: WorkbookQrPayload;
  token: string;
  missions: WorkbookQrMissionCatalogItem[];
  ingenioGroups: WorkbookQrIngenioGroup[];
}

export function buildWorkbookQrCatalog(
  payload: WorkbookQrPayload,
  locale: SupportedLocale
): WorkbookQrCatalog {
  const previousLocale = getActiveLocale();
  const labels = WORKBOOK_LABELS[locale] || WORKBOOK_LABELS.es;
  const modulesMeta = getMathModulesMeta(locale);
  const cursoNorm = normalizeCursoPrimaria(payload.c);
  const authorized = getAuthorizedMathModules(payload.auth);
  const targetModules: ModuloMatematicasId[] =
    payload.sc === 'curso_completo'
      ? authorized
      : [authorized.includes(payload.m) ? payload.m : authorized[0]].filter(Boolean);

  setActiveLocale(locale);
  try {
    const missions: WorkbookQrMissionCatalogItem[] = [];
    const ingenioGroups: WorkbookQrIngenioGroup[] = [];

    targetModules.forEach((modId, modIdx) => {
      const meta = modulesMeta.find((m) => m.id === modId) || {
        id: modId,
        nombre: modId,
        nombreCorto: modId,
        descripcion: '',
        enfoque: '',
        colorHex: '#4F46E5',
      };
      const allOptions = getMissionOptionsForModule(cursoNorm, modId, locale);
      const selectedOptions =
        payload.sc === 'mision'
          ? [allOptions.find((o) => o.numero === payload.mn) || allOptions[0]].filter(Boolean)
          : allOptions;

      selectedOptions.forEach((opt, optIdx) => {
        const res = renderSingleMission(
          modId,
          cursoNorm,
          opt.numero,
          payload.ex,
          locale,
          labels,
          meta.colorHex,
          payload.s + modIdx * 101 + optIdx * 17,
          meta.nombre,
          false
        );
        if (res) {
          missions.push({
            key: `${modId}_${res.missionNumber}`,
            modId,
            modTitle: meta.nombre,
            missionNumber: res.missionNumber,
            missionTitle: res.missionTitle,
            answers: res.answers,
          });
        }
      });

      if (payload.ii && payload.sc === 'curso_completo' && payload.om === 'modules' && payload.ip === 'module_end') {
        const puzzles = buildIngenioPuzzles({
          curso: cursoNorm,
          locale,
          count: payload.ic,
          seed: payload.s + 500 + modIdx * 131,
        });
        ingenioGroups.push({
          id: `ing_mod_${modId}`,
          label: `${meta.nombre} · ${labels.ingenioBadge}`,
          puzzles,
        });
      }
    });

    if (
      payload.ii &&
      !(payload.sc === 'curso_completo' && payload.om === 'modules' && payload.ip === 'module_end')
    ) {
      const puzzles = buildIngenioPuzzles({
        curso: cursoNorm,
        locale,
        count: payload.ic,
        seed: payload.s + 909,
      });
      ingenioGroups.push({
        id: 'ing_closing',
        label:
          payload.sc === 'modulo' && targetModules[0]
            ? `${modulesMeta.find((m) => m.id === targetModules[0])?.nombre || ''} · ${labels.ingenioBadge}`
            : `${labels.ingenioBadge} · ${labels.ingenioClosingLabel}`,
        puzzles,
      });
    }

    return {
      payload,
      token: encodeWorkbookQrToken(payload),
      missions,
      ingenioGroups,
    };
  } finally {
    setActiveLocale(previousLocale);
  }
}

export function generateTwinWorkbookExercise(params: {
  modId: ModuloMatematicasId;
  curso: string;
  missionNumber: number;
  locale: SupportedLocale;
  exerciseIndex: number;
  attemptSeed: number;
  avoidStatement?: string;
}): AnswerKeyEntry | null {
  const previousLocale = getActiveLocale();
  const labels = WORKBOOK_LABELS[params.locale] || WORKBOOK_LABELS.es;
  const cursoNorm = normalizeCursoPrimaria(params.curso);
  setActiveLocale(params.locale);
  try {
    for (let retry = 0; retry < 4; retry += 1) {
      const seed = params.attemptSeed + retry * 41 + params.exerciseIndex * 19;
      const res = renderSingleMission(
        params.modId,
        cursoNorm,
        params.missionNumber,
        6,
        params.locale,
        labels,
        '#0F766E',
        seed
      );
      if (!res || res.answers.length === 0) continue;
      const picked =
        res.answers.find(
          (a) =>
            !params.avoidStatement ||
            (a.statement || '').trim() !== params.avoidStatement.trim()
        ) || res.answers[0];
      if (picked) {
        return {
          ...picked,
          exerciseNumber: params.exerciseIndex,
        };
      }
    }
    return null;
  } finally {
    setActiveLocale(previousLocale);
  }
}

function renderIngenioSectionHtml(params: {
  puzzles: IngenioPuzzle[];
  contextLabel: string;
  cursoLabel: string;
  qrSvg: string;
  qrShortCode: string;
  labels: WorkbookLabels;
}): string {
  const { puzzles, contextLabel, cursoLabel, qrSvg, qrShortCode, labels } = params;
  const colClass = puzzles.length === 3 || puzzles.length >= 6 ? ' ingenio-cols-3' : '';
  const cardsHtml = puzzles
    .map(
      (pz, idx) => `<article class="ingenio-card">
        <div class="ingenio-card-head">
          <span class="ingenio-num">${idx + 1}</span>
          <span class="ingenio-card-title">${esc(pz.title)}</span>
        </div>
        <p class="ingenio-inst">${esc(pz.instruction)}</p>
        <div class="ingenio-svg-wrap">${pz.svgHtml}</div>
        ${pz.extraFooterHtml || ''}
      </article>`
    )
    .join('');

  return `<section class="ingenio-section">
    <div class="ingenio-header">
      <div class="ingenio-header-main">
        <div class="ingenio-header-top">
          <span class="ingenio-badge">${esc(labels.ingenioBadge)}</span>
          <h3 class="ingenio-title">${esc(labels.ingenioTitle)}</h3>
        </div>
        <p class="ingenio-sub">${esc(contextLabel)} · ${esc(cursoLabel)} · ${esc(labels.ingenioSubtitle)}</p>
      </div>
      <div class="ingenio-qr-strip">
        ${qrSvg ? `<div class="ingenio-qr-svg">${qrSvg}</div>` : ''}
        <div class="ingenio-qr-meta">
          <strong>${esc(labels.ingenioQrTitle)}</strong>
          <span>${esc(labels.ingenioQrHint)}</span>
          <code class="ingenio-qr-code">${esc(qrShortCode)}</code>
        </div>
      </div>
    </div>
    <div class="ingenio-grid${colClass}">${cardsHtml}</div>
  </section>`;
}

// ============================================================================
// ESTIMACIÓN SIN GENERAR HTML COMPLETO
// ============================================================================

export function estimateWorkbookStats(config: {
  curso: string;
  scope: WorkbookScope;
  moduloId: ModuloMatematicasId;
  exercisesPerMission: ExercisesPerMissionCount;
  includeCover: boolean;
  includeAnswerKey: boolean;
  includeIngenio?: boolean;
  ingenioCount?: IngenioCount;
  ingenioPlacement?: IngenioPlacement;
  includeGimnasio?: boolean;
  gimnasioMode?: WorkbookGimnasioMode;
  gimnasioCurrentStep?: number;
  orderMode?: WorkbookOrderMode;
  layoutMode?: WorkbookLayoutMode;
  authorizedModules: ModuloMatematicasId[];
  locale: SupportedLocale;
}): WorkbookStats {
  const norm = normalizeCursoPrimaria(config.curso);
  const auth = getAuthorizedMathModules(config.authorizedModules);
  let modulesCount = 0;
  let missionsCount = 0;

  if (auth.length === 0) {
    return { modulesCount: 0, missionsCount: 0, exercisesCount: 0, ingenioCount: 0, estimatedPages: 0 };
  }

  if (config.scope === 'mision') {
    modulesCount = 1;
    missionsCount = 1;
  } else if (config.scope === 'modulo') {
    const targetMod = auth.includes(config.moduloId) ? config.moduloId : auth[0];
    modulesCount = 1;
    missionsCount = getMissionOptionsForModule(norm, targetMod, config.locale).length;
  } else {
    modulesCount = auth.length;
    for (const mod of auth) {
      missionsCount += getMissionOptionsForModule(norm, mod, config.locale).length;
    }
  }

  const baseExercisesCount = missionsCount * config.exercisesPerMission;
  const includeGimnasio = Boolean(config.includeGimnasio);
  const gimnasioMode: WorkbookGimnasioMode = config.gimnasioMode || 'current_step';
  const gimnasioMissions = includeGimnasio ? (gimnasioMode === 'progressive_review' ? 8 : 1) : 0;
  const gimnasioExercises = includeGimnasio
    ? gimnasioMode === 'progressive_review'
      ? 32
      : config.exercisesPerMission
    : 0;
  const gimnasioPages = includeGimnasio
    ? gimnasioMode === 'progressive_review'
      ? config.layoutMode === 'single'
        ? 8
        : 5
      : config.layoutMode === 'single'
        ? Math.ceil(config.exercisesPerMission / 3)
        : Math.ceil(config.exercisesPerMission / 6)
    : 0;

  const exercisesCount = baseExercisesCount + gimnasioExercises;
  const perPage =
    config.scope !== 'curso_completo' && config.moduloId === 'laboratorio_ideal'
      ? 2
      : config.scope !== 'curso_completo' && config.moduloId === 'flash_numerico'
        ? config.layoutMode === 'single'
          ? 8
          : 12
        : config.scope !== 'curso_completo' && config.moduloId === 'maestro_numero'
          ? 12
          : config.scope === 'curso_completo'
            ? config.layoutMode === 'single'
              ? 3
              : 5
            : config.layoutMode === 'single'
              ? 3.5
              : 6.5;

  const includeIngenio =
    config.includeIngenio !== undefined
      ? config.includeIngenio
      : config.scope === 'modulo' || config.scope === 'curso_completo';
  const ingCountPerBlock: IngenioCount =
    config.ingenioCount === 2 ||
    config.ingenioCount === 3 ||
    config.ingenioCount === 4 ||
    config.ingenioCount === 6
      ? config.ingenioCount
      : 4;
  const ingPlacement: IngenioPlacement =
    config.scope === 'curso_completo' ? config.ingenioPlacement || 'workbook_end' : 'workbook_end';
  const ingBlocksCount = includeIngenio
    ? config.scope === 'curso_completo' && config.orderMode !== 'spiral' && ingPlacement === 'module_end'
      ? modulesCount
      : 1
    : 0;
  const ingenioTotalCount = ingBlocksCount * ingCountPerBlock;
  const ingenioPages = ingBlocksCount * (ingCountPerBlock >= 4 ? 1 : 0.5);

  const contentPages = Math.max(
    1,
    Math.ceil(baseExercisesCount / perPage) + gimnasioPages + Math.ceil(ingenioPages)
  );
  const coverPages = config.includeCover ? 2 : 0;
  const answerPages = config.includeAnswerKey
    ? Math.max(1, Math.ceil((exercisesCount + ingenioTotalCount) / 28))
    : 0;
  return {
    modulesCount: modulesCount + (includeGimnasio ? 1 : 0),
    missionsCount: missionsCount + gimnasioMissions,
    exercisesCount,
    ingenioCount: ingenioTotalCount,
    estimatedPages: coverPages + contentPages + answerPages,
  };
}

// ============================================================================
// BUILDER PRINCIPAL DEL CUADERNO IMPRIMIBLE A4
// ============================================================================

export function buildWorkbookHtml(config: WorkbookBuildConfig): BuiltWorkbookResult {
  const previousLocale = getActiveLocale();
  const locale = config.locale || previousLocale;
  const cursoNorm = normalizeCursoPrimaria(config.curso);
  const cycle = getCycleFromCurso(cursoNorm);
  const layoutMode: WorkbookLayoutMode = config.layoutMode || 'double';
  const inkMode: WorkbookInkMode = config.inkMode || 'color';
  const orderMode: WorkbookOrderMode = config.orderMode || 'modules';
  const isSpiralOrder = config.scope === 'curso_completo' && orderMode === 'spiral';
  const includeIngenio =
    config.includeIngenio !== undefined
      ? config.includeIngenio
      : config.scope === 'modulo' || config.scope === 'curso_completo';
  const ingenioCount: IngenioCount =
    config.ingenioCount === 2 ||
    config.ingenioCount === 3 ||
    config.ingenioCount === 4 ||
    config.ingenioCount === 6
      ? config.ingenioCount
      : 4;
  const ingenioPlacement: IngenioPlacement =
    config.scope === 'curso_completo' ? config.ingenioPlacement || 'workbook_end' : 'workbook_end';
  const effectiveSeedOffset = config.seedOffset ?? 7;

  const labels = WORKBOOK_LABELS[locale] || WORKBOOK_LABELS.es;
  const modulesMeta = getMathModulesMeta(locale);

  const authorized = getAuthorizedMathModules(config.authorizedModules);
  const targetModules: ModuloMatematicasId[] =
    config.scope === 'curso_completo'
      ? authorized
      : [authorized.includes(config.moduloId) ? config.moduloId : authorized[0]].filter(Boolean);

  const qrPayload: WorkbookQrPayload = {
    v: 1,
    c: cursoNorm,
    sc: config.scope,
    om: orderMode,
    m: targetModules[0] || config.moduloId,
    mn: config.missionNumber || 1,
    ex: config.exercisesPerMission,
    s: effectiveSeedOffset,
    ii: includeIngenio,
    ic: ingenioCount,
    ip: ingenioPlacement,
    auth: authorized,
  };
  const qrShortCode = encodeWorkbookQrToken(qrPayload);
  const baseUrlClean =
    config.baseAppUrl ||
    (typeof window !== 'undefined' && window.location
      ? `${window.location.origin}/`
      : 'https://oculuxmath.app/');
  const qrJoiner = baseUrlClean.includes('?') ? '&' : '?';
  const wmParam =
    config.workModel && config.workModel.id && config.workModel.id !== WORK_MODEL_NONE_ID
      ? `&wm=${encodeURIComponent(config.workModel.id)}`
      : '';
  const qrFullUrl = `${baseUrlClean}${qrJoiner}workbook=${encodeURIComponent(qrShortCode)}${wmParam}`;
  const qrSvgTopRight = generateWorkbookQrSvg(qrFullUrl, 56);
  const qrSvgLarge = generateWorkbookQrSvg(qrFullUrl, 56);
  const qrSvgCompact = generateWorkbookQrSvg(qrFullUrl, 44);

  setActiveLocale(locale);
  try {
    const renderedModules: {
      modId: ModuloMatematicasId;
      modTitle: string;
      modDesc: string;
      accentHex: string;
      missions: MissionRenderResult[];
    }[] = [];

    let totalExercises = 0;
    let totalMissions = 0;

    targetModules.forEach((modId, modIdx) => {
      const meta = modulesMeta.find((m) => m.id === modId) || {
        id: modId,
        nombre: modId,
        nombreCorto: modId,
        descripcion: '',
        enfoque: '',
        colorHex: '#4F46E5',
      };
      const allOptions = getMissionOptionsForModule(cursoNorm, modId, locale);
      const selectedOptions =
        config.scope === 'mision'
          ? [allOptions.find((o) => o.numero === config.missionNumber) || allOptions[0]].filter(Boolean)
          : allOptions;

      const missionResults: MissionRenderResult[] = [];
      selectedOptions.forEach((opt, optIdx) => {
        const res = renderSingleMission(
          modId,
          cursoNorm,
          opt.numero,
          config.exercisesPerMission,
          locale,
          labels,
          meta.colorHex,
          effectiveSeedOffset + modIdx * 101 + optIdx * 17,
          meta.nombre,
          config.scope === 'mision' || isSpiralOrder
        );
        if (res) {
          missionResults.push(res);
          totalExercises += res.exercisesCount;
          totalMissions += 1;
        }
      });

      renderedModules.push({
        modId,
        modTitle: meta.nombre,
        modDesc: meta.descripcion,
        accentHex: meta.colorHex,
        missions: missionResults,
      });
    });

    const cursoLabel = formatCursoLabel(cursoNorm, locale);
    const editionLabel =
      cycle === 'ciclo1'
        ? labels.editionCiclo1
        : cycle === 'ciclo2'
          ? labels.editionCiclo2
          : labels.editionCiclo3;
    const scopeLabel =
      config.scope === 'mision' && renderedModules[0]?.missions[0]
        ? `${renderedModules[0].modTitle} · ${labels.missionWord} ${renderedModules[0].missions[0].missionNumber}`
        : config.scope === 'modulo' && renderedModules[0]
        ? renderedModules[0].modTitle
        : editionLabel;
    const documentTitle = `${labels.brandTitle} — ${labels.adventureTitle} (${config.scope === 'curso_completo' ? cursoLabel : scopeLabel})`;

    const estimateMissionPages = (modId: ModuloMatematicasId, count: number): number => {
      if (modId === 'gimnasio') return Math.max(1, Math.ceil(count / 2));
      if (modId === 'laboratorio_ideal') return Math.max(1, Math.ceil(count / 2));
      if (modId === 'detective_imposibles') return Math.max(1, Math.ceil(count / (layoutMode === 'single' ? 2 : 4)));
      if (modId === 'flash_numerico') return Math.max(1, Math.ceil(count / (layoutMode === 'single' ? 8 : 12)));
      if (modId === 'maestro_numero') return Math.max(1, Math.ceil(count / (layoutMode === 'single' ? 8 : 12)));
      return Math.max(1, Math.ceil(count / 6));
    };

    // Rincón de Ingenio blocks
    const isPerModuleIngenio =
      includeIngenio &&
      config.scope === 'curso_completo' &&
      !isSpiralOrder &&
      ingenioPlacement === 'module_end';

    const ingenioByModuleMap = new Map<
      ModuloMatematicasId,
      { html: string; label: string; puzzles: IngenioPuzzle[] }
    >();
    let closingIngenioBlock: { html: string; label: string; puzzles: IngenioPuzzle[] } | null = null;
    let totalIngenioPuzzles = 0;

    if (includeIngenio) {
      if (isPerModuleIngenio) {
        renderedModules.forEach((mod, modIdx) => {
          const puzzles = buildIngenioPuzzles({
            curso: cursoNorm,
            locale,
            count: ingenioCount,
            seed: effectiveSeedOffset + 500 + modIdx * 131,
          });
          totalIngenioPuzzles += puzzles.length;
          ingenioByModuleMap.set(mod.modId, {
            label: `${mod.modTitle} · ${labels.ingenioBadge}`,
            puzzles,
            html: renderIngenioSectionHtml({
              puzzles,
              contextLabel: mod.modTitle,
              cursoLabel,
              qrSvg: qrSvgLarge,
              qrShortCode,
              labels,
            }),
          });
        });
      } else {
        const puzzles = buildIngenioPuzzles({
          curso: cursoNorm,
          locale,
          count: ingenioCount,
          seed: effectiveSeedOffset + 909,
        });
        totalIngenioPuzzles += puzzles.length;
        const contextLabel =
          config.scope === 'modulo' && renderedModules[0]
            ? renderedModules[0].modTitle
            : labels.ingenioClosingLabel;
        closingIngenioBlock = {
          label: `${contextLabel} · ${labels.ingenioBadge}`,
          puzzles,
          html: renderIngenioSectionHtml({
            puzzles,
            contextLabel,
            cursoLabel,
            qrSvg: qrSvgLarge,
            qrShortCode,
            labels,
          }),
        };
      }
    }

    const spiralMissionNums = Array.from(
      new Set(renderedModules.flatMap((mod) => mod.missions.map((m) => m.missionNumber)))
    ).sort((a, b) => a - b);

    const spiralBlocks = isSpiralOrder
      ? spiralMissionNums.map((num) => ({
          missionNumber: num,
          entries: renderedModules
            .map((mod) => {
              const found = mod.missions.find((m) => m.missionNumber === num);
              return found
                ? {
                    modId: mod.modId,
                    modTitle: mod.modTitle,
                    accentHex: mod.accentHex,
                    mission: found,
                  }
                : null;
            })
            .filter(
              (
                entry
              ): entry is {
                modId: ModuloMatematicasId;
                modTitle: string;
                accentHex: string;
                mission: MissionRenderResult;
              } => entry !== null
            ),
        }))
      : [];

    // Cálculo determinista de páginas para el índice (Portada = p.1, Índice = p.2, contenido desde p.3)
    let pageCursor = config.includeCover ? 3 : 1;
    const includeGimnasio = Boolean(config.includeGimnasio);
    const gimnasioMode: WorkbookGimnasioMode = config.gimnasioMode || 'current_step';
    const gimnasioCurrentStep = Math.max(1, Math.min(8, Math.round(config.gimnasioCurrentStep || 1)));
    const gimnasioBlock = includeGimnasio
      ? buildGimnasioWorkbookSections({
          curso: cursoNorm,
          locale,
          cycle,
          mode: gimnasioMode,
          currentStep: gimnasioCurrentStep,
          exercisesPerMission: config.exercisesPerMission,
          labels,
          layoutMode,
          startPage: pageCursor,
        })
      : null;
    if (gimnasioBlock) {
      pageCursor += gimnasioBlock.pagesConsumed;
      totalExercises += gimnasioBlock.exercisesCount;
      totalMissions += gimnasioBlock.missionsCount;
    }

    const renderIndexLine = (title: string, startPage: number) =>
      `<div class="cover-index-item"><span class="check-sq">☐</span><span class="idx-title">${esc(title)}</span><span class="idx-dots"></span><span class="idx-page">${esc(labels.pageWord)} ${startPage}</span></div>`;

    let indexChecklistHtml = gimnasioBlock ? gimnasioBlock.indexGroupHtml : '';
    if (isSpiralOrder) {
      indexChecklistHtml += spiralBlocks
        .map((blk) => {
          const items = blk.entries
            .map((e) => {
              const startP = pageCursor;
              pageCursor += estimateMissionPages(e.modId, e.mission.exercisesCount);
              return renderIndexLine(`${e.modTitle}: ${e.mission.missionTitle}`, startP);
            })
            .join('');
          return `<div class="cover-index-group">
            <div class="cover-index-mod" style="color:#0F172A;">🌀 ${esc(labels.spiralBlockLabel)} ${blk.missionNumber}</div>
            <div class="cover-index-items">${items}</div>
          </div>`;
        })
        .join('');
    } else {
      indexChecklistHtml += renderedModules
        .map((mod) => {
          const missionLines = mod.missions
            .map((m) => {
              const startP = pageCursor;
              pageCursor += estimateMissionPages(mod.modId, m.exercisesCount);
              return renderIndexLine(`${labels.missionWord} ${m.missionNumber}: ${m.missionTitle}`, startP);
            })
            .join('');
          let ingLine = '';
          if (ingenioByModuleMap.has(mod.modId)) {
            const ingStart = pageCursor;
            pageCursor += 1;
            ingLine = renderIndexLine(labels.ingenioBadge, ingStart);
          }
          return `<div class="cover-index-group">
            <div class="cover-index-mod" style="color:${mod.accentHex};">${esc(mod.modTitle)}</div>
            <div class="cover-index-items">${missionLines}${ingLine}</div>
          </div>`;
        })
        .join('');
    }

    let closingIndexItemHtml = '';
    if (closingIngenioBlock) {
      const closingStart = pageCursor;
      pageCursor += 1;
      closingIndexItemHtml = `<div class="cover-index-group"><div class="cover-index-mod" style="color:#0F172A;">${esc(labels.ingenioBadge)}</div><div class="cover-index-items">${renderIndexLine(`${labels.ingenioTitle} (${closingIngenioBlock.puzzles.length})`, closingStart)}</div></div>`;
    }
    if (config.includeAnswerKey) {
      closingIndexItemHtml += `<div class="cover-index-group"><div class="cover-index-mod" style="color:#334155;">${esc(labels.answerKeyTitle)}</div><div class="cover-index-items">${renderIndexLine(labels.answerKeySubtitle, pageCursor)}</div></div>`;
    }

    const coverHtml = config.includeCover
      ? `<section class="cover-page">
          <div class="cover-top-bar">
            <div class="cover-brand-group">
              <span class="cover-brand">${esc(labels.brandTitle)}</span>
              <span class="cover-course-badge">${esc(cursoLabel)} · ${esc(editionLabel)}</span>
            </div>
            <div class="cover-top-right-qr" title="${esc(labels.ingenioQrTitle)}">
              ${qrSvgTopRight ? `<div class="top-right-qr-frame">${qrSvgTopRight}</div>` : ''}
              <code class="top-right-qr-code">${esc(qrShortCode)}</code>
            </div>
          </div>
          <div class="cover-hero">
            <h1 class="cover-title">${esc(labels.adventureTitle)}</h1>
            <p class="cover-subtitle">${esc(labels.subtitleCourse)}</p>
            <p class="cover-tagline">${esc(labels.coverTagline)}</p>
          </div>
          <div class="cover-art">
            ${renderCoverIllustrationSvg(cycle)}
          </div>
          ${
            cycle === 'ciclo1'
              ? `<div class="cover-passport-card">
                  <div class="passport-head">
                    <span class="passport-title">🧭 ${esc(labels.passportTitle)}</span>
                    <span class="passport-course">${esc(cursoLabel)}</span>
                  </div>
                  <div class="passport-body">
                    <div class="passport-fields">
                      <div class="cover-field"><span class="field-label">${esc(labels.fieldStudent)}:</span><span class="field-line">${esc(config.studentName || '')}</span></div>
                      <div class="cover-field"><span class="field-label">${esc(labels.fieldClass)}:</span><span class="field-line">${esc(config.classroomName ? `${cursoLabel} · ${config.classroomName}` : cursoLabel)}</span></div>
                      <div class="cover-field"><span class="field-label">${esc(labels.fieldSchool)}:</span><span class="field-line">${esc(config.schoolName || '')}</span></div>
                      <div class="cover-field"><span class="field-label">${esc(labels.fieldDate)}:</span><span class="field-line"></span></div>
                    </div>
                    <div class="passport-avatar-box">
                      <div class="passport-avatar-frame">
                        <svg viewBox="0 0 60 60" width="46" height="46" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                          <circle cx="30" cy="23" r="11" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="3 3"/>
                          <path d="M12,52 C14,40 46,40 48,52" fill="none" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="3 3"/>
                        </svg>
                      </div>
                      <span class="passport-avatar-label">${esc(labels.passportAvatarPrompt)}</span>
                    </div>
                  </div>
                </div>`
              : `<div class="cover-fields">
                  <div class="cover-field"><span class="field-label">${esc(labels.fieldStudent)}:</span><span class="field-line">${esc(config.studentName || '')}</span></div>
                  <div class="cover-field"><span class="field-label">${esc(labels.fieldClass)}:</span><span class="field-line">${esc(config.classroomName ? `${cursoLabel} · ${config.classroomName}` : cursoLabel)}</span></div>
                  <div class="cover-field"><span class="field-label">${esc(labels.fieldSchool)}:</span><span class="field-line">${esc(config.schoolName || '')}</span></div>
                  <div class="cover-field"><span class="field-label">${esc(labels.fieldDate)}:</span><span class="field-line"></span></div>
                </div>`
          }
          <div class="cover-qr-box">
            ${qrSvgCompact ? `<div class="cover-qr-svg">${qrSvgCompact}</div>` : ''}
            <div class="cover-qr-text">
              <strong>${esc(labels.ingenioQrTitle)}</strong>
              <span>${esc(labels.ingenioQrHint)} · <code>${esc(qrShortCode)}</code></span>
            </div>
          </div>
        </section>
        <section class="index-page">
          <div class="cover-index-head">
            <div>
              <div class="cover-index-title">${esc(labels.indexHeading)}</div>
              <div class="cover-index-hint">${esc(labels.indexHint)}</div>
            </div>
            <span class="cover-index-edition">${esc(cursoLabel)} · ${esc(editionLabel)}</span>
          </div>
          <div class="cover-index-grid">${indexChecklistHtml}${closingIndexItemHtml}</div>
        </section>`
      : '';

    // Cabecera editorial de una sola franja en la primera página de ejercicios (QR 56x56 arriba a la derecha)
    const scoreDenom = config.scope === 'mision' ? String(totalExercises) : '___';
    const firstSheetHeaderHtml = `<header class="sheet-first-header">
      <div class="sfh-fields-wrap">
        <div class="sfh-cell sfh-name">
          <span class="sfh-label">${esc(labels.fieldStudent)}:</span>
          <span class="sfh-line">${esc(config.studentName || '')}</span>
        </div>
        <div class="sfh-cell sfh-course">
          <span class="sfh-label">${esc(labels.fieldCourseShort)}:</span>
          <span class="sfh-val">${esc(config.classroomName ? `${cursoLabel} (${config.classroomName})` : cursoLabel)}</span>
        </div>
        <div class="sfh-cell sfh-date">
          <span class="sfh-label">${esc(labels.fieldDate)}:</span>
          <span class="sfh-line"></span>
        </div>
        <div class="sfh-cell sfh-score">
          <span class="sfh-label">${esc(labels.fieldScore)}:</span>
          <span class="sfh-score-val">___ / ${esc(scoreDenom)}</span>
        </div>
      </div>
      <div class="sfh-qr" title="${esc(labels.ingenioQrTitle)}">
        ${qrSvgTopRight ? `<span class="sfh-qr-mini">${qrSvgTopRight}</span>` : ''}
        <span class="sfh-qr-code">${esc(qrShortCode)}</span>
      </div>
    </header>
    ${renderWorkModelPrintBox(config.workModel)}`;

    const regularBodyHtml = isSpiralOrder
      ? spiralBlocks
          .map(
            (blk, idx) => `<div class="module-block spiral-block ${idx > 0 || gimnasioBlock ? 'module-break' : ''}">
              <div class="module-banner spiral-banner">
                <span class="module-banner-tag" style="color:#0F766E;">🌀 ${esc(labels.spiralBlockLabel)} ${blk.missionNumber} · ${esc(cursoLabel)}</span>
                <h2 class="module-banner-title">${esc(labels.missionWord)} ${blk.missionNumber}</h2>
                <span class="module-banner-desc">${esc(labels.spiralBlockSub)}</span>
              </div>
              ${blk.entries.map((e) => e.mission.html).join('')}
            </div>`
          )
          .join('') + (closingIngenioBlock ? closingIngenioBlock.html : '')
      : renderedModules
          .map(
            (mod, idx) => `<div class="module-block ${idx > 0 || gimnasioBlock ? 'module-break' : ''}">
              ${
                config.scope !== 'mision'
                  ? `<div class="module-banner" style="border-color:${mod.accentHex};">
                      <span class="module-banner-tag" style="color:${mod.accentHex};">${esc(labels.moduleWord)} · ${esc(cursoLabel)}</span>
                      <h2 class="module-banner-title">${esc(mod.modTitle)}</h2>
                      <span class="module-banner-desc">${esc(mod.modDesc)}</span>
                    </div>`
                  : ''
              }
              ${mod.missions.map((m) => m.html).join('')}
              ${ingenioByModuleMap.get(mod.modId)?.html || ''}
            </div>`
          )
          .join('') + (closingIngenioBlock ? closingIngenioBlock.html : '');

    const modulesBodyHtml = `${gimnasioBlock ? gimnasioBlock.bodyHtml : ''}${regularBodyHtml}`;

    const compactExplain = (txt: string) => {
      const cleanTxt = String(txt || '').trim();
      return cleanTxt.length > 155 ? `${cleanTxt.slice(0, 152)}…` : cleanTxt;
    };

    const renderIngenioAnswerBlock = (
      title: string,
      puzzles: IngenioPuzzle[]
    ): string => `<div class="ak-ingenio-block">
      <div class="ak-mod-title" style="color:#0F172A;border-color:#0F172A;">${esc(title)}</div>
      <ol class="ak-list ak-ingenio-list">
        ${puzzles
          .map(
            (pz) => `<li>
              <strong>${esc(pz.title)}:</strong> ${esc(pz.solutionSummary)}
              <span class="ak-exp">— ${esc(pz.solutionDetail)}</span>
              ${pz.solutionSvgHtml ? `<div class="ak-ingenio-mini-svg">${pz.solutionSvgHtml}</div>` : ''}
            </li>`
          )
          .join('')}
      </ol>
    </div>`;

    const ingenioAnswerKeySections: string[] = [];
    if (isPerModuleIngenio) {
      renderedModules.forEach((mod) => {
        const blk = ingenioByModuleMap.get(mod.modId);
        if (blk) {
          ingenioAnswerKeySections.push(renderIngenioAnswerBlock(blk.label, blk.puzzles));
        }
      });
    } else if (closingIngenioBlock) {
      ingenioAnswerKeySections.push(
        renderIngenioAnswerBlock(labels.ingenioAnswerKeyTitle, closingIngenioBlock.puzzles)
      );
    }

    const isSingleMissionKey = !gimnasioBlock && totalMissions === 1 && renderedModules[0]?.missions[0];
    const answerKeyHtml = config.includeAnswerKey
      ? `<section class="answer-key-section">
          <div class="answer-key-header">
            <h2>${esc(labels.answerKeyTitle)}</h2>
            <p>${esc(labels.answerKeySubtitle)} · ${esc(scopeLabel)} · ${esc(cursoLabel)}</p>
          </div>
          ${
            isSingleMissionKey
              ? `<div class="ak-single-mission">
                  <div class="ak-mission-title">${esc(renderedModules[0].modTitle)} · ${esc(labels.missionWord)} ${renderedModules[0].missions[0].missionNumber}: ${esc(renderedModules[0].missions[0].missionTitle)}</div>
                  <ol class="ak-list ak-list-3col">
                    ${renderedModules[0].missions[0].answers
                      .map(
                        (a) => `<li><strong>${esc(a.answer)}</strong>${a.explanation ? ` <span class="ak-exp">— ${esc(compactExplain(a.explanation))}</span>` : ''}</li>`
                      )
                      .join('')}
                  </ol>
                </div>`
              : isSpiralOrder
              ? `<div class="answer-key-cols">
                  ${gimnasioBlock ? gimnasioBlock.answerKeyHtml : ''}
                  ${spiralBlocks
                    .map(
                      (blk) => `<div class="ak-module">
                        <div class="ak-mod-title" style="color:#0F766E;border-color:#0F766E;">🌀 ${esc(labels.spiralBlockLabel)} ${blk.missionNumber}</div>
                        ${blk.entries
                          .map(
                            (e) => `<div class="ak-mission">
                              <div class="ak-mission-title">${esc(e.modTitle)} · ${esc(e.mission.missionTitle)}</div>
                              <ol class="ak-list">
                                ${e.mission.answers
                                  .map(
                                    (a) => `<li><strong>${esc(a.answer)}</strong>${a.explanation ? ` <span class="ak-exp">— ${esc(compactExplain(a.explanation))}</span>` : ''}</li>`
                                  )
                                  .join('')}
                              </ol>
                            </div>`
                          )
                          .join('')}
                      </div>`
                    )
                    .join('')}
                </div>`
              : `<div class="answer-key-cols">
                  ${gimnasioBlock ? gimnasioBlock.answerKeyHtml : ''}
                  ${renderedModules
                    .map(
                      (mod) => `<div class="ak-module">
                        <div class="ak-mod-title" style="color:${mod.accentHex};border-color:${mod.accentHex};">${esc(mod.modTitle)}</div>
                        ${mod.missions
                          .map(
                            (m) => `<div class="ak-mission">
                              <div class="ak-mission-title">${esc(labels.missionWord)} ${m.missionNumber}: ${esc(m.missionTitle)}</div>
                              <ol class="ak-list">
                                ${m.answers
                                  .map(
                                    (a) => `<li><strong>${esc(a.answer)}</strong>${a.explanation ? ` <span class="ak-exp">— ${esc(compactExplain(a.explanation))}</span>` : ''}</li>`
                                  )
                                  .join('')}
                              </ol>
                            </div>`
                          )
                          .join('')}
                      </div>`
                    )
                    .join('')}
                </div>`
          }
          ${ingenioAnswerKeySections.join('')}
        </section>`
      : '';

    const perPage =
      config.scope !== 'curso_completo' && config.moduloId === 'laboratorio_ideal'
        ? 2
        : config.scope !== 'curso_completo' && config.moduloId === 'flash_numerico'
          ? layoutMode === 'single'
            ? 8
            : 12
          : config.scope !== 'curso_completo' && config.moduloId === 'maestro_numero'
            ? 12
            : config.scope === 'curso_completo'
              ? layoutMode === 'single'
                ? 3
                : 5
              : layoutMode === 'single'
                ? 3.5
                : 6.5;
    const ingBlocksCount =
      (isPerModuleIngenio ? renderedModules.length : 0) + (closingIngenioBlock ? 1 : 0);
    const ingPages = ingBlocksCount * (ingenioCount >= 4 ? 1 : 0.5);
    const baseExercisesCount = totalExercises - (gimnasioBlock ? gimnasioBlock.exercisesCount : 0);
    const stats: WorkbookStats = {
      modulesCount: renderedModules.length + (gimnasioBlock ? 1 : 0),
      missionsCount: totalMissions,
      exercisesCount: totalExercises,
      ingenioCount: totalIngenioPuzzles,
      estimatedPages:
        (config.includeCover ? 2 : 0) +
        Math.max(
          1,
          Math.ceil(baseExercisesCount / perPage) +
            (gimnasioBlock ? gimnasioBlock.pagesConsumed : 0) +
            Math.ceil(ingPages)
        ) +
        (config.includeAnswerKey
          ? Math.max(1, Math.ceil((totalExercises + totalIngenioPuzzles) / 28))
          : 0),
    };

    const buildHtmlDoc = (withToolbar: boolean): string => {
      const htmlLang = LOCALE_BCP47[locale] || 'es-ES';
      const toolbarMarkup = withToolbar
        ? `<div class="print-toolbar no-print">
            <div class="toolbar-brand">
              <strong>${esc(documentTitle)}</strong>
              <span>${esc(labels.toolbarHint)}</span>
            </div>
            <div class="toolbar-controls">
              <div class="tb-group">
                <span class="tb-label">${esc(labels.toolbarLayoutLabel)}:</span>
                <button type="button" class="tb-seg" data-set-layout="double">${esc(labels.layoutDoubleLabel)}</button>
                <button type="button" class="tb-seg" data-set-layout="single">${esc(labels.layoutSingleLabel)}</button>
              </div>
              <div class="tb-group">
                <span class="tb-label">${esc(labels.toolbarInkLabel)}:</span>
                <button type="button" class="tb-seg" data-set-ink="color">${esc(labels.inkColorLabel)}</button>
                <button type="button" class="tb-seg" data-set-ink="bw">${esc(labels.inkBwLabel)}</button>
              </div>
              ${
                config.includeAnswerKey
                  ? `<label class="tb-check">
                      <input type="checkbox" id="wb-toggle-ak" checked />
                      <span>${esc(labels.toolbarAnswersLabel)}</span>
                    </label>`
                  : ''
              }
              <button type="button" class="toolbar-btn" onclick="window.print()">${esc(labels.toolbarPrintBtn)}</button>
            </div>
          </div>`
        : '';

      const toolbarScript = withToolbar
        ? `<script>
            (function(){
              var body = document.body;
              function syncButtons(){
                var curLayout = body.getAttribute('data-wb-layout') || 'double';
                var curInk = body.getAttribute('data-wb-ink') || 'color';
                document.querySelectorAll('[data-set-layout]').forEach(function(btn){
                  btn.classList.toggle('is-active', btn.getAttribute('data-set-layout') === curLayout);
                });
                document.querySelectorAll('[data-set-ink]').forEach(function(btn){
                  btn.classList.toggle('is-active', btn.getAttribute('data-set-ink') === curInk);
                });
              }
              document.querySelectorAll('[data-set-layout]').forEach(function(btn){
                btn.addEventListener('click', function(){
                  body.setAttribute('data-wb-layout', btn.getAttribute('data-set-layout'));
                  syncButtons();
                });
              });
              document.querySelectorAll('[data-set-ink]').forEach(function(btn){
                btn.addEventListener('click', function(){
                  body.setAttribute('data-wb-ink', btn.getAttribute('data-set-ink'));
                  syncButtons();
                });
              });
              var akChk = document.getElementById('wb-toggle-ak');
              if(akChk){
                akChk.addEventListener('change', function(){
                  body.setAttribute('data-wb-answers', akChk.checked ? 'show' : 'hide');
                });
              }
              syncButtons();
            })();
          </script>`
        : '';

      return `<!DOCTYPE html>
<html lang="${esc(htmlLang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(documentTitle)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=IBM+Plex+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm 12mm;
      @top-left {
        content: "${esc(labels.brandTitle)} · ${esc(cursoLabel)}";
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 7.5pt;
        font-weight: 700;
        color: #64748b;
      }
      @top-right {
        content: "${esc(labels.pageWord)} " counter(page) " ${esc(labels.ofWord)} " counter(pages);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 7.5pt;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: #64748b;
      }
      @bottom-center {
        content: normal;
      }
    }
    @page :first {
      @top-left { content: normal; }
      @top-right { content: normal; }
      @bottom-center { content: normal; }
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body[data-cycle="ciclo1"] {
      --wb-primary: #F59E0B;
      --wb-secondary: #F97316;
      --wb-accent: #10B981;
      --wb-ink-accent: #B45309;
      --wb-soft-bg: #FFFBEB;
      --wb-soft-border: #FCD34D;
      --wb-card-radius: 14px;
      --wb-box-radius: 8px;
      --wb-base-size: 10.8pt;
      --wb-heading-font: 'Fredoka', 'Plus Jakarta Sans', sans-serif;
      --wb-heading-weight: 700;
    }
    body[data-cycle="ciclo2"] {
      --wb-primary: #2563EB;
      --wb-secondary: #0891B2;
      --wb-accent: #EA580C;
      --wb-ink-accent: #1D4ED8;
      --wb-soft-bg: #EFF6FF;
      --wb-soft-border: #93C5FD;
      --wb-card-radius: 10px;
      --wb-box-radius: 6px;
      --wb-base-size: 10pt;
      --wb-heading-font: 'Fredoka', 'Plus Jakarta Sans', sans-serif;
      --wb-heading-weight: 700;
    }
    body[data-cycle="ciclo3"] {
      --wb-primary: #1E1B4B;
      --wb-secondary: #334155;
      --wb-accent: #059669;
      --wb-ink-accent: #1E1B4B;
      --wb-soft-bg: #F8FAFC;
      --wb-soft-border: #94A3B8;
      --wb-card-radius: 6px;
      --wb-box-radius: 4px;
      --wb-base-size: 9.5pt;
      --wb-heading-font: 'Plus Jakarta Sans', system-ui, sans-serif;
      --wb-heading-weight: 800;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      color: #0f172a;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: var(--wb-base-size, 9.5pt);
      line-height: 1.35;
    }
    .sheet-root {
      max-width: 210mm;
      margin: ${withToolbar ? '12px auto 28px auto' : '10px auto 20px auto'};
      background: #ffffff;
      padding: 10mm 12mm;
      box-shadow: 0 8px 26px rgba(15,23,42,0.14);
      border-radius: 6px;
    }
    .print-toolbar {
      max-width: 210mm;
      margin: 12px auto 0 auto;
      background: #0f172a;
      color: #ffffff;
      padding: 10px 14px;
      border-radius: 10px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .toolbar-brand strong {
      display: block;
      font-family: 'Fredoka', sans-serif;
      font-size: 13px;
    }
    .toolbar-brand span {
      font-size: 11px;
      color: #cbd5e1;
    }
    .toolbar-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .tb-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #1e293b;
      padding: 3px 5px;
      border-radius: 7px;
      border: 1px solid #334155;
    }
    .tb-label {
      font-size: 11px;
      font-weight: 700;
      color: #94a3b8;
      padding: 0 4px;
    }
    .tb-seg {
      border: none;
      background: transparent;
      color: #cbd5e1;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 5px;
      cursor: pointer;
    }
    .tb-seg.is-active {
      background: #10b981;
      color: #022c22;
    }
    .tb-check {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
      color: #e2e8f0;
      background: #1e293b;
      padding: 5px 9px;
      border-radius: 7px;
      border: 1px solid #334155;
      cursor: pointer;
    }
    .toolbar-btn {
      background: #10b981;
      color: #022c22;
      border: none;
      padding: 7px 13px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
    }
    /* CABECERA EDITORIAL PRIMERA PÁGINA (CON QR 56x56 ARRIBA A LA DERECHA) */
    .sheet-first-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border: 1.5px solid #0f172a;
      border-radius: 7px;
      padding: 5px 8px;
      margin-bottom: 6px;
      background: #f8fafc;
      font-size: 8.2pt;
    }
    .sfh-fields-wrap {
      flex: 1;
      min-width: 0;
      display: grid;
      grid-template-columns: 1.65fr 1.05fr;
      gap: 6px 10px;
      align-items: baseline;
    }
    .sfh-cell {
      display: flex;
      align-items: baseline;
      gap: 4px;
      min-width: 0;
    }
    .sfh-qr {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding-left: 8px;
      border-left: 1px dashed #94a3b8;
      flex-shrink: 0;
    }
    .sfh-qr-mini,
    .top-right-qr-frame {
      display: inline-flex;
      background: #ffffff;
      border: 1px solid #000000;
      border-radius: 3px;
      padding: 2px;
    }
    .sfh-qr-mini svg,
    .top-right-qr-frame svg {
      width: 56px !important;
      height: 56px !important;
      display: block;
    }
    .sfh-qr-code,
    .top-right-qr-code {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 6.7pt;
      font-weight: 800;
      color: #000000;
      white-space: nowrap;
      letter-spacing: 0.02em;
    }
    .work-model-print-box {
      border: 1.2px solid #cbd5e1;
      border-left: 3.5px solid #f59e0b;
      border-radius: 7px;
      background: #fffbeb;
      padding: 6px 9px;
      margin-bottom: 7px;
      font-size: 8pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .work-model-print-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 3px;
    }
    .wm-badge {
      font-size: 7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #fcd34d;
      border-radius: 4px;
      padding: 1px 6px;
    }
    .wm-title {
      font-size: 8.6pt;
      color: #0f172a;
    }
    .work-model-print-steps {
      list-style: none;
      margin: 2px 0 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 3px 10px;
      color: #334155;
      font-size: 7.6pt;
    }
    .work-model-print-steps li {
      display: flex;
      align-items: flex-start;
      gap: 4px;
    }
    .wm-step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 13px;
      height: 13px;
      border-radius: 999px;
      background: #e0e7ff;
      color: #3730a3;
      font-weight: 800;
      font-size: 6.8pt;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .work-model-print-note {
      margin-top: 4px;
      padding-top: 3px;
      border-top: 1px dashed #fcd34d;
      font-size: 7.7pt;
      color: #78350f;
    }
    .cover-brand-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cover-top-right-qr {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .sfh-label {
      font-weight: 800;
      color: #334155;
      white-space: nowrap;
    }
    .sfh-line {
      flex: 1;
      border-bottom: 1.2px solid #64748b;
      min-height: 13px;
      font-weight: 700;
      color: #0f172a;
      padding-left: 3px;
    }
    .sfh-val {
      font-weight: 800;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sfh-score-val {
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      color: #0f172a;
      white-space: nowrap;
    }
    .cover-qr-box {
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1.3px solid #cbd5e1;
      border-radius: 8px;
      padding: 6px 10px;
      background: #ffffff;
    }
    .cover-qr-svg {
      flex-shrink: 0;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 2px;
      background: #ffffff;
    }
    .cover-qr-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 8.2pt;
      color: #334155;
    }
    .cover-qr-text strong {
      font-size: 9pt;
      color: #0f172a;
    }
    .cover-qr-text code {
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      color: #0f172a;
    }
    /* PORTADA OPCIONAL ADAPTADA POR CICLO */
    .cover-page {
      break-after: page;
      page-break-after: always;
      break-inside: avoid;
      page-break-inside: avoid;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 7mm 8mm;
      border: 2.2px solid var(--wb-primary, #0f172a);
      border-radius: var(--wb-card-radius, 10px);
      background: #ffffff;
    }
    .cover-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--wb-primary, #0f172a);
      padding-bottom: 6px;
    }
    .cover-brand {
      font-family: var(--wb-heading-font, 'Fredoka', sans-serif);
      font-weight: var(--wb-heading-weight, 700);
      font-size: 13pt;
      letter-spacing: 0.04em;
      color: var(--wb-ink-accent, #0f172a);
    }
    .cover-course-badge {
      font-weight: 800;
      font-size: 9.5pt;
      padding: 3px 10px;
      border: 1.5px solid var(--wb-primary, #0f172a);
      border-radius: var(--wb-box-radius, 6px);
      background: var(--wb-soft-bg, #fef3c7);
      color: #0f172a;
    }
    .cover-hero {
      text-align: center;
      padding: 4px 0 0 0;
    }
    .cover-title {
      font-family: var(--wb-heading-font, 'Fredoka', sans-serif);
      font-weight: var(--wb-heading-weight, 700);
      font-size: 22pt;
      line-height: 1.14;
      margin: 0 0 4px 0;
      color: #0f172a;
    }
    body[data-cycle="ciclo3"] .cover-title {
      letter-spacing: -0.025em;
      font-size: 20.5pt;
    }
    .cover-subtitle {
      font-size: 10.5pt;
      font-weight: 600;
      color: #334155;
      margin: 0 0 3px 0;
    }
    .cover-tagline {
      font-size: 9pt;
      color: #64748b;
      margin: 0;
    }
    .cover-fields {
      border: 1.5px solid var(--wb-soft-border, #cbd5e1);
      border-radius: var(--wb-box-radius, 9px);
      padding: 9px 12px;
      background: var(--wb-soft-bg, #f8fafc);
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px 16px;
    }
    .cover-passport-card {
      border: 2px solid var(--wb-primary, #f59e0b);
      border-radius: 14px;
      overflow: hidden;
      background: #fffbeb;
    }
    .passport-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 12px;
      background: #fef3c7;
      border-bottom: 1.5px solid #fcd34d;
    }
    .passport-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 10.5pt;
      font-weight: 700;
      color: #92400e;
    }
    .passport-course {
      font-size: 8.5pt;
      font-weight: 800;
      color: #b45309;
    }
    .passport-body {
      display: flex;
      align-items: stretch;
      gap: 12px;
      padding: 9px 12px;
      background: #ffffff;
    }
    .passport-fields {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 7px;
    }
    .passport-avatar-box {
      width: 96px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      border: 1.6px dashed #f59e0b;
      border-radius: 11px;
      padding: 5px;
      background: #fffbeb;
    }
    .passport-avatar-frame {
      width: 64px;
      height: 64px;
      border-radius: 10px;
      background: #ffffff;
      border: 1.2px solid #fcd34d;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .passport-avatar-label {
      font-size: 7.5pt;
      font-weight: 800;
      color: #92400e;
      text-align: center;
    }
    .cover-field {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 9.5pt;
    }
    .field-label {
      font-weight: 700;
      color: #334155;
      white-space: nowrap;
    }
    .field-line {
      flex: 1;
      border-bottom: 1.3px solid #64748b;
      min-height: 15px;
      font-weight: 700;
      color: #0f172a;
      padding-left: 4px;
    }
    .cover-index {
      border: 1.5px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 9px);
      padding: 9px 12px;
    }
    /* ÍNDICE COMPLETO EN 1 SOLA PÁGINA A4 (2 COLUMNAS CON LÍDER DE PUNTOS Y PÁGINA) */
    .index-page {
      width: 100%;
      max-height: 270mm;
      padding: 4mm 5mm;
      box-sizing: border-box;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      break-after: page;
      page-break-after: always;
      break-inside: avoid;
      page-break-inside: avoid;
      overflow: hidden;
    }
    .cover-index-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 2px solid var(--wb-primary, #0f172a);
      padding-bottom: 4px;
      margin-bottom: 6px;
    }
    .cover-index-edition {
      font-size: 7.6pt;
      font-weight: 800;
      color: var(--wb-ink-accent, #334155);
      background: var(--wb-soft-bg, #f8fafc);
      border: 1px solid var(--wb-soft-border, #cbd5e1);
      border-radius: var(--wb-box-radius, 4px);
      padding: 2px 7px;
      white-space: nowrap;
    }
    .cover-index-title {
      font-family: var(--wb-heading-font, 'Fredoka', sans-serif);
      font-size: 12.5pt;
      font-weight: var(--wb-heading-weight, 700);
      margin-bottom: 1px;
      color: #0f172a;
    }
    .cover-index-hint {
      font-size: 8pt;
      color: #64748b;
      margin-bottom: 0;
    }
    .cover-index-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px 16px;
      align-items: start;
    }
    .cover-index-group {
      break-inside: avoid;
      margin-bottom: 2px;
    }
    .cover-index-mod {
      font-weight: 800;
      font-size: 8.4pt;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 1px;
      margin-bottom: 2px;
    }
    .cover-index-item {
      display: flex;
      align-items: baseline;
      gap: 4px;
      font-size: 7.6pt;
      color: #334155;
      line-height: 1.24;
      padding: 1px 0;
    }
    .idx-title {
      flex: 0 1 auto;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .idx-dots {
      flex: 1 1 10px;
      border-bottom: 1px dotted #94a3b8;
      min-width: 8px;
      height: 0.7em;
    }
    .idx-page {
      flex-shrink: 0;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 7.2pt;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #475569;
    }
    .check-sq {
      font-size: 8.2pt;
      line-height: 1.05;
      flex-shrink: 0;
    }
    /* MÓDULOS Y MISIONES COMPACTOS */
    .module-break {
      break-before: page;
      page-break-before: always;
    }
    .module-banner {
      border: 1.4px solid var(--wb-primary, #334155);
      border-radius: var(--wb-box-radius, 7px);
      padding: 4px 9px;
      margin-bottom: 5px;
      background: var(--wb-soft-bg, #f8fafc);
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 10px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .module-banner-tag {
      font-size: 7.8pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .module-banner-title {
      font-family: var(--wb-heading-font, 'Fredoka', sans-serif);
      font-weight: var(--wb-heading-weight, 700);
      font-size: 12pt;
      margin: 0;
      color: #0f172a;
    }
    .module-banner-desc {
      font-size: 8.2pt;
      color: #475569;
    }
    .spiral-banner {
      border-color: #0f766e !important;
      border-top: 3.5px solid #0f766e !important;
      background: #f0fdfa !important;
    }
    .mission-section {
      margin-top: 4px;
      margin-bottom: 8px;
    }
    .mission-section + .mission-section {
      break-before: page;
      page-break-before: always;
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }
    .mission-header {
      border: 1.3px solid #cbd5e1;
      border-radius: var(--wb-card-radius, 8px);
      padding: 5px 9px;
      margin-bottom: 5px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      break-inside: avoid;
      page-break-inside: avoid;
      break-after: avoid;
      page-break-after: avoid;
    }
    .mission-header-main {
      flex: 1;
      min-width: 0;
    }
    .mission-header-illus {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px 4px;
      border-radius: var(--wb-box-radius, 6px);
      background: var(--wb-soft-bg, #f8fafc);
      border: 1px solid #e2e8f0;
    }
    .problem-mini-vignette {
      display: inline-flex;
      align-items: center;
      margin-left: auto;
      flex-shrink: 0;
    }
    .problem-mini-vignette svg {
      width: 20px;
      height: 16px;
    }
    .wb-cards-grid > .exercise-card:first-child,
    .flash-cards-grid > .flash-card:first-child,
    .maestro-quick-grid > .maestro-item:first-child {
      break-before: avoid;
      page-break-before: avoid;
    }
    .mission-header-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 3px;
    }
    .mission-badge {
      color: #ffffff;
      font-size: 7.4pt;
      font-weight: 800;
      padding: 1.5px 7px;
      border-radius: var(--wb-box-radius, 4px);
      text-transform: uppercase;
    }
    .mission-title {
      font-family: var(--wb-heading-font, 'Fredoka', sans-serif);
      font-weight: var(--wb-heading-weight, 700);
      font-size: 10.8pt;
      margin: 0;
      color: #0f172a;
    }
    body[data-cycle="ciclo3"] .mission-title,
    body[data-cycle="ciclo3"] .module-banner-title {
      letter-spacing: -0.015em;
    }
    .mission-sub {
      font-size: 8pt;
      color: #64748b;
      font-weight: 600;
    }
    .time-trial-badge {
      display: inline-flex;
      align-items: center;
      background: var(--wb-soft-bg, #f1f5f9);
      border: 1px solid var(--wb-soft-border, #cbd5e1);
      color: #334155;
      padding: 2px 7px;
      border-radius: var(--wb-box-radius, 5px);
      font-size: 7.4pt;
      font-weight: 700;
      margin-left: auto;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .maestro-quick-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px 12px;
      margin: 7px 0;
      page-break-inside: avoid;
    }
    @media print {
      .maestro-quick-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    .maestro-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 6px);
      padding: 5px 9px;
      font-size: 9.2pt;
      break-inside: avoid;
    }
    .mi-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: var(--wb-box-radius, 5px);
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 8pt;
      font-variant-numeric: tabular-nums;
      margin-right: 7px;
      flex-shrink: 0;
    }
    .mi-statement {
      flex-grow: 1;
      font-weight: 600;
      color: #0f172a;
      margin-right: 8px;
      word-break: break-word;
    }
    .mi-box {
      width: 46px;
      height: 22px;
      background: #ffffff;
      border: 1.5px solid #64748b;
      border-radius: var(--wb-box-radius, 4px);
      flex-shrink: 0;
    }
    body[data-wb-ink="bw"] .maestro-item {
      background: #ffffff !important;
      border-color: #000000 !important;
    }
    body[data-wb-ink="bw"] .mi-box {
      border-color: #000000 !important;
      background: #ffffff !important;
    }
    body[data-wb-ink="bw"] .mi-num {
      background: #ffffff !important;
      color: #0f172a !important;
      border: 1.4px solid #0f172a !important;
    }
    body[data-wb-ink="bw"] .time-trial-badge {
      background: #ffffff !important;
      border-color: #000000 !important;
      color: #000000 !important;
    }
    /* FLASH NUMÉRICO: REJILLA COMPACTA 3 COLUMNAS */
    .flash-training-badge {
      display: inline-flex;
      align-items: center;
      background: var(--wb-soft-bg, #eff6ff);
      border: 1px solid var(--wb-soft-border, #bfdbfe);
      color: #1e3a8a;
      padding: 2px 7px;
      border-radius: var(--wb-box-radius, 5px);
      font-size: 7.4pt;
      font-weight: 700;
      margin-left: auto;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    }
    .flash-cards-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 2.6mm;
      margin: 4px 0 6px 0;
    }
    @media print {
      .flash-cards-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      }
      body[data-wb-layout="single"] .flash-cards-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }
    }
    body[data-wb-layout="single"] .flash-cards-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3.4mm;
    }
    .flash-card {
      background: #ffffff;
      border: 1.3px solid #cbd5e1;
      border-radius: var(--wb-card-radius, 7px);
      padding: 5px 7px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .flash-card-top {
      width: 100%;
      display: flex;
      align-items: flex-start;
      gap: 4px;
    }
    .flash-card-num {
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 800;
      font-size: 8.5pt;
      font-variant-numeric: tabular-nums;
      line-height: 1.15;
      flex-shrink: 0;
    }
    .flash-card-prompt {
      font-size: 7.2pt;
      font-weight: 600;
      color: #334155;
      line-height: 1.18;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .flash-card-stimulus {
      width: 100%;
      min-height: 46px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
    }
    .flash-svg-wrap {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .flash-svg-wrap svg {
      max-width: 100%;
      height: auto;
      max-height: 78px;
      margin: 0 auto;
      display: block;
    }
    .flash-dice-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
      flex-wrap: wrap;
    }
    .flash-dice-op {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 10pt;
      font-weight: 800;
      color: #334155;
      padding: 0 1px;
    }
    .flash-expr-card {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 12pt;
      font-weight: 800;
      color: #0f172a;
      background: #f8fafc;
      border: 1.2px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 6px);
      padding: 5px 8px;
      text-align: center;
      line-height: 1.2;
    }
    .flash-expr-fallback {
      font-size: 8pt;
      font-weight: 600;
      color: #0f172a;
      text-align: center;
      line-height: 1.22;
    }
    .flash-micro-tag {
      font-size: 7.1pt;
      font-weight: 700;
      color: #475569;
      text-align: center;
    }
    .flash-card-answer {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding-top: 3px;
      border-top: 1px dashed #e2e8f0;
    }
    .flash-ans-label {
      font-size: 7.6pt;
      font-weight: 700;
      color: #475569;
    }
    .flash-ans-box {
      width: 48px;
      height: 20px;
      background: #ffffff;
      border: 1.5px solid #334155;
      border-radius: var(--wb-box-radius, 4px);
      flex-shrink: 0;
    }
    .flash-ans-unit {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 8.8pt;
      font-weight: 800;
      color: #0f172a;
    }
    .tip-speech-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
    }
    .tip-mascot-icon {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .tip-box {
      position: relative;
      flex: 1;
      background: var(--wb-soft-bg, #fffbeb);
      border: 1.2px solid var(--wb-soft-border, #fcd34d);
      border-radius: var(--wb-box-radius, 8px);
      padding: 4px 8px;
      font-size: 7.9pt;
      color: #1e293b;
      line-height: 1.28;
    }
    /* REJILLA INTELIGENTE EN DOBLE COLUMNA vs 1 COLUMNA */
    .wb-cards-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 2.8mm;
      align-items: stretch;
    }
    .wb-card-wide {
      grid-column: span 2 / span 2;
    }
    body[data-wb-layout="single"] .wb-cards-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 3.5mm;
    }
    body[data-wb-layout="single"] .wb-card-wide {
      grid-column: span 1 / span 1;
    }
    body[data-wb-layout="single"] .exercise-card {
      padding: 8px 11px;
    }
    body[data-wb-layout="single"] .ex-statement {
      font-size: 11pt;
    }
    body[data-wb-layout="single"] .mcq-item {
      font-size: 10pt;
    }
    /* TARJETA DE EJERCICIO COMPACTA ADAPTADA POR EDADES */
    .exercise-card {
      border: 1.25px solid #cbd5e1;
      border-radius: var(--wb-card-radius, 8px);
      padding: 6px 8px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .exercise-head {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-bottom: 3px;
    }
    .ex-num {
      width: 18px;
      height: 18px;
      border-radius: var(--wb-box-radius, 5px);
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 8.5pt;
      font-variant-numeric: tabular-nums;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ex-title {
      font-weight: 800;
      font-size: 8.5pt;
      color: #1e293b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ex-tag {
      margin-left: auto;
      font-size: 7.4pt;
      color: #64748b;
      font-weight: 600;
      white-space: nowrap;
    }
    .ex-statement {
      font-size: 9.2pt;
      font-weight: 600;
      color: #0f172a;
      margin: 0 0 3px 0;
      line-height: 1.3;
    }
    body[data-cycle="ciclo1"] .ex-statement {
      font-size: 10.2pt;
      line-height: 1.32;
    }
    body[data-cycle="ciclo2"] .ex-statement {
      font-size: 9.4pt;
      line-height: 1.3;
    }
    body[data-cycle="ciclo3"] .ex-statement {
      font-size: 9pt;
      line-height: 1.28;
    }
    .audio-script-box {
      background: #f5f3ff;
      border: 1px solid #ddd6fe;
      border-radius: 5px;
      padding: 4px 7px;
      margin-bottom: 4px;
    }
    .audio-script-text {
      margin: 1px 0 0 0;
      font-size: 8.3pt;
      font-style: italic;
      color: #2e1065;
      line-height: 1.3;
    }
    .notes-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      margin-bottom: 4px;
    }
    .note-chip {
      font-size: 7.8pt;
      font-weight: 700;
      padding: 1px 5px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
    }
    .visual-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 4px 6px;
      margin-bottom: 4px;
    }
    .visual-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .micro-label {
      font-size: 7.8pt;
      font-weight: 700;
      color: #475569;
    }
    .micro-meta {
      font-size: 8.2pt;
      color: #1e293b;
    }
    .tile-chip, .card-chip, .op-badge, .meta-kv, .highlight-token {
      display: inline-block;
      padding: 1px 5px;
      border: 1px solid #94a3b8;
      border-radius: 4px;
      background: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 8.5pt;
    }
    .highlight-token {
      background: #fef3c7;
      border-color: #d97706;
    }
    .flash-expr {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11.5pt;
      font-weight: 700;
      color: #0f172a;
    }
    .sudoku-table {
      border-collapse: collapse;
      margin-top: 3px;
    }
    .sudoku-table td {
      width: 20px;
      height: 20px;
      border: 1px solid #334155;
      text-align: center;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 8.5pt;
    }
    .sudoku-table td.sudoku-target {
      background: #fef3c7;
      color: #b45309;
      border: 1.6px solid #b45309;
    }
    .verdict-row {
      display: flex;
      gap: 8px;
      margin-bottom: 4px;
    }
    .verdict-box {
      padding: 2px 7px;
      border: 1.2px solid #475569;
      border-radius: 5px;
      font-weight: 800;
      font-size: 8pt;
    }
    .mcq-wrap {
      margin-bottom: 4px;
    }
    .mcq-title {
      font-size: 7.5pt;
      font-weight: 700;
      color: #64748b;
      margin-bottom: 2px;
    }
    .mcq-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3px 8px;
    }
    .mcq-grid.mcq-grid-1col {
      grid-template-columns: minmax(0, 1fr);
      gap: 2.5px;
    }
    .mcq-item {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 8.5pt;
      color: #0f172a;
      line-height: 1.25;
    }
    .mcq-circle {
      width: 15px;
      height: 15px;
      border-radius: 999px;
      border: 1.2px solid #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 7.5pt;
      font-weight: 800;
      flex-shrink: 0;
    }
    /* CAJAS DE RESOLUCIÓN CON CUADRÍCULA DE LIBRETA (7mm Ciclo 1 / 5mm Ciclos 2-3) */
    .work-area {
      margin-top: auto;
      padding-top: 2px;
    }
    .notebook-box {
      border: 1px solid #94a3b8;
      border-radius: 5px;
      overflow: hidden;
      background: #ffffff;
      margin-bottom: 4px;
    }
    .notebook-zones-head {
      display: grid;
      grid-template-columns: 34% 66%;
      background: #f8fafc;
      border-bottom: 1px solid #cbd5e1;
      font-size: 7pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #475569;
    }
    .notebook-zones-head span {
      padding: 1.5px 5px;
    }
    .nz-datos {
      border-right: 1px dashed #cbd5e1;
    }
    .solution-line {
      display: flex;
      align-items: baseline;
      gap: 6px;
      background: #fffbeb;
      border: 1px solid #fbbf24;
      border-radius: 5px;
      padding: 3px 7px;
      font-size: 8.5pt;
    }
    .solution-line-c1 {
      border-width: 1.3px;
      padding: 4px 8px;
      font-size: 9pt;
    }
    .write-line {
      flex: 1;
      border-bottom: 1.2px dashed #78350f;
      min-height: 12px;
    }
    .unit-hint {
      font-weight: 700;
      color: #475569;
      font-size: 8pt;
    }
    /* DETECTIVE DE IMPOSIBLES */
    .detective-problem-card {
      padding: 6px 8px;
      gap: 4px;
    }
    .detective-verdict-box {
      border: 1.2px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 6px);
      padding: 4px 7px;
      background: var(--wb-soft-bg, #f8fafc);
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 8.2pt;
    }
    .detective-reason-box {
      border: 1.2px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 6px);
      padding: 4px 7px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: auto;
    }
    /* MISIÓN 0: GIMNASIO ADAPTATIVO CPA */
    .gimnasio-page-pair {
      display: flex;
      flex-direction: column;
      gap: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .gimnasio-page-pair:not(:last-child) {
      break-after: page;
      page-break-after: always;
    }
    .gimnasio-step-block {
      margin-bottom: 4px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .gimnasio-visual-box {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px 4px;
    }
    .gimnasio-visual-box svg {
      max-width: 100%;
      height: auto;
      max-height: 54px;
      display: block;
      margin: 0 auto;
    }
    .gimnasio-exercise-card {
      gap: 2px;
      padding: 3px 6px;
    }
    .gimnasio-vertical-box {
      margin: 1px 0;
      padding: 2px 4px;
      border: 1px dashed #cbd5e1;
      border-radius: 4px;
      background: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
    }
    .gv-title {
      font-size: 6pt;
      font-weight: 700;
      color: #475569;
    }
    .gv-grid {
      display: flex;
      flex-direction: column;
      gap: 1px;
      font-family: monospace;
      font-size: 8pt;
      font-weight: 800;
      color: #0f172a;
    }
    .gv-row {
      display: flex;
      gap: 4px;
      align-items: center;
      justify-content: flex-end;
    }
    .gv-headers span, .gv-carries span, .gv-op1 span, .gv-op2 span, .gv-result span {
      width: 14px;
      height: 12px;
      text-align: center;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .gv-headers span {
      font-size: 5.5pt;
      font-weight: 800;
      color: #059669;
    }
    .gv-carries span {
      border: 0.5px dashed #94a3b8;
      border-radius: 2px;
      height: 9px;
    }
    .gv-op2 {
      position: relative;
    }
    .gv-op-sign {
      position: absolute;
      left: -12px;
      font-size: 7.5pt;
      color: #d97706;
    }
    .gv-divider {
      height: 1px;
      background: #0f172a;
      width: 100%;
      margin: 1px 0;
    }
    .gv-result span {
      border-bottom: 1.5px solid #0f172a;
    }
    .gv-cajita {
      display: inline-flex;
      align-items: center;
      position: relative;
      padding: 2px 8px;
      font-size: 8.5pt;
      font-weight: 800;
      font-family: monospace;
    }
    .gv-div-v {
      width: 1.5px;
      height: 18px;
      background: #0f172a;
      margin: 0 4px;
    }
    .gv-div-h {
      position: absolute;
      top: 9px;
      left: 28px;
      right: 4px;
      height: 1.5px;
      background: #0f172a;
    }

    /* PLANTILLA ESTRUCTURADA 5 MOMENTOS LABORATORIO IDEAL (2 PROBLEMAS POR CARA A4) */
    .ideal-page-pair {
      display: flex;
      flex-direction: column;
      gap: 3mm;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ideal-page-pair:not(.ideal-pair-last) {
      break-after: page;
      page-break-after: always;
    }
    .ideal-pair-stack {
      display: flex;
      flex-direction: column;
      gap: 3mm;
    }
    .ideal-problem-card {
      padding: 5px 8px;
      gap: 3px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ideal-compact-grid {
      display: flex;
      flex-direction: column;
      gap: 3px;
      margin-top: 1px;
    }
    .ideal-step-box {
      border: 1px solid #cbd5e1;
      border-radius: var(--wb-box-radius, 5px);
      padding: 3.5px 6px;
      background: #ffffff;
    }
    .ideal-step-head {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-bottom: 2px;
    }
    .ideal-step-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 7.4pt;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 3px;
      line-height: 1.2;
    }
    .ideal-step-title {
      font-size: 7.8pt;
      font-weight: 800;
      color: #1e293b;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .ideal-row-2col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
    }
    .ideal-row-2col-ea {
      display: grid;
      grid-template-columns: 4fr 6fr;
      gap: 4px;
    }
    .ideal-field-label {
      font-size: 7.5pt;
      font-weight: 700;
      color: #334155;
      margin-bottom: 1px;
    }
    .ideal-draw-box-compact {
      min-height: 44px;
      border: 1.2px dashed #94a3b8;
      border-radius: 4px;
      background: #f8fafc;
      padding: 3px 5px;
      display: flex;
      align-items: flex-start;
    }
    .ideal-l-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 16px;
      height: 16px;
      border-radius: 3px;
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 7.5pt;
      font-weight: 800;
    }

    .ideal-lines-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .ideal-write-row {
      width: 100%;
    }
    .ideal-write-single {
      height: 12px;
      border-bottom: 1px solid #94a3b8;
    }
    .ideal-write-double {
      height: 15px;
      border-bottom: 1px solid #64748b;
      display: flex;
      align-items: flex-end;
    }
    .ideal-double-band {
      display: block;
      width: 100%;
      height: 6px;
      border-top: 0.8px solid #cbd5e1;
      margin-bottom: 2.5px;
    }
    .ideal-draw-box {
      min-height: 76px;
      border: 1.3px dashed #94a3b8;
      border-radius: 5px;
      background: #f8fafc;
      padding: 4px 7px;
      display: flex;
      align-items: flex-start;
    }
    .ideal-cycle-23 .ideal-draw-box {
      min-height: 75px;
    }
    .ideal-draw-label {
      font-size: 7.8pt;
      font-weight: 700;
      color: #64748b;
    }
    .ideal-step-l {
      background: #fffbeb;
      border-color: #fcd34d;
    }
    .ideal-l-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
    }
    .ideal-l-sol {
      flex: 1 1 220px;
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 8.5pt;
      color: #0f172a;
    }
    .ideal-sol-double {
      flex: 1;
      height: 16px;
      border-bottom: 1.1px solid #78350f;
      display: inline-flex;
      align-items: flex-end;
    }
    .ideal-l-check {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 8pt;
      font-weight: 700;
      color: #334155;
      white-space: nowrap;
    }
    .ideal-check-box {
      display: inline-block;
      padding: 1.5px 6px;
      border: 1.1px solid #475569;
      border-radius: 4px;
      background: #ffffff;
      font-weight: 800;
      color: #0f172a;
    }
    .mission-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px 12px;
      padding: 5px 9px;
      margin-top: 6px;
      background: var(--wb-soft-bg, #f8fafc);
      border: 1.3px solid var(--wb-soft-border, #cbd5e1);
      border-radius: var(--wb-card-radius, 8px);
      font-size: 8.2pt;
      font-weight: 700;
      color: #1e293b;
      break-before: avoid;
      page-break-before: avoid;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .mf-left {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .mf-stars {
      display: inline-flex;
      align-items: center;
      gap: 2px;
    }
    .mf-title {
      font-weight: 800;
      color: #0f172a;
    }
    .mf-checks {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .mf-opt {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-weight: 700;
      color: #0f172a;
      white-space: nowrap;
    }
    /* SOLUCIONARIO DOCENTE COMPACTO EN 3 COLUMNAS */
    .answer-key-section {
      break-before: page;
      page-break-before: always;
    }
    body[data-wb-answers="hide"] .answer-key-section {
      display: none !important;
    }
    .answer-key-header {
      border-bottom: 1.8px solid #0f172a;
      padding-bottom: 4px;
      margin-bottom: 8px;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .answer-key-header h2 {
      font-family: 'Fredoka', sans-serif;
      font-size: 13.5pt;
      margin: 0;
    }
    .answer-key-header p {
      margin: 0;
      font-size: 8.5pt;
      color: #475569;
      font-weight: 600;
    }
    .answer-key-cols {
      column-count: 3;
      column-gap: 4mm;
    }
    .ak-single-mission {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 6px 8px;
      background: #f8fafc;
    }
    .ak-module {
      margin-bottom: 7px;
    }
    .ak-mod-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 9.5pt;
      font-weight: 700;
      border-bottom: 1.4px solid;
      padding-bottom: 2px;
      margin-bottom: 4px;
      break-after: avoid;
    }
    .ak-mission {
      margin-bottom: 5px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ak-mission-title {
      font-weight: 800;
      font-size: 8pt;
      color: #0f172a;
      margin-bottom: 3px;
    }
    .ak-list {
      margin: 0 0 0 15px;
      padding: 0;
      font-size: 7.8pt;
      color: #1e293b;
      line-height: 1.3;
    }
    .ak-list-3col {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 3px 16px;
      margin-left: 16px;
    }
    .ak-list li {
      margin-bottom: 2px;
    }
    .ak-exp {
      color: #475569;
    }
    .ak-ingenio-block {
      margin-top: 10px;
      border: 1.2px solid #cbd5e1;
      border-radius: 7px;
      padding: 6px 9px;
      background: #f8fafc;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ak-ingenio-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px 14px;
    }
    .ak-ingenio-mini-svg {
      margin-top: 3px;
      max-width: 90px;
    }
    /* RINCÓN DE INGENIO (SALÓN DE JUEGOS MATEMÁTICOS) */
    .ingenio-section {
      margin-top: 12px;
      padding-top: 8px;
      border-top: 2px dashed #94a3b8;
      break-inside: avoid;
    }
    .ingenio-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border: 1.5px solid #0f172a;
      border-radius: 8px;
      padding: 6px 10px;
      margin-bottom: 7px;
      background: #f0fdfa;
      break-inside: avoid;
      break-after: avoid;
    }
    .ingenio-header-main {
      flex: 1;
      min-width: 0;
    }
    .ingenio-header-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin-bottom: 2px;
    }
    .ingenio-badge {
      background: #0f766e;
      color: #ffffff;
      font-size: 7.8pt;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .ingenio-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 11.5pt;
      margin: 0;
      color: #0f172a;
    }
    .ingenio-sub {
      margin: 0;
      font-size: 8pt;
      color: #334155;
      font-weight: 600;
    }
    .ingenio-qr-strip {
      display: flex;
      align-items: center;
      gap: 7px;
      background: #ffffff;
      border: 1.2px solid #0f766e;
      border-radius: 6px;
      padding: 4px 7px;
      flex-shrink: 0;
    }
    .ingenio-qr-svg svg {
      display: block;
    }
    .ingenio-qr-meta {
      display: flex;
      flex-direction: column;
      gap: 1px;
      max-width: 125px;
    }
    .ingenio-qr-meta strong {
      font-size: 7.8pt;
      color: #0f172a;
    }
    .ingenio-qr-meta span {
      font-size: 6.8pt;
      color: #475569;
      line-height: 1.2;
    }
    .ingenio-qr-code {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 7pt;
      font-weight: 800;
      color: #0f766e;
    }
    .ingenio-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3.5mm;
      align-items: stretch;
    }
    .ingenio-grid.ingenio-cols-3 {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 2.8mm;
    }
    @media print {
      .ingenio-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      }
      .ingenio-grid.ingenio-cols-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
      }
    }
    .ingenio-card {
      border: 1.4px solid #334155;
      border-radius: 7px;
      padding: 5px 7px;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      gap: 3px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ingenio-card-head {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .ingenio-num {
      width: 17px;
      height: 17px;
      border-radius: 4px;
      background: #0f766e;
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 800;
      font-size: 8pt;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ingenio-card-title {
      font-weight: 800;
      font-size: 8.4pt;
      color: #0f172a;
      line-height: 1.15;
    }
    .ingenio-inst {
      margin: 0;
      font-size: 7.4pt;
      font-weight: 600;
      color: #334155;
      line-height: 1.2;
    }
    .ingenio-grid.ingenio-cols-3 .ingenio-inst {
      font-size: 7pt;
    }
    .ingenio-svg-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2px 0;
    }
    .ingenio-grid.ingenio-cols-3 .ingenio-svg-wrap svg {
      max-width: 100% !important;
      max-height: 145px;
      width: 100% !important;
      height: auto !important;
    }
    .ingenio-symbol-inputs {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding-top: 2px;
    }
    .ing-sym-slot {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 800;
      font-size: 8.5pt;
      color: #0f172a;
    }
    .ing-blank-box {
      display: inline-block;
      width: 24px;
      height: 17px;
      border: 1.4px solid #0f172a;
      border-radius: 3px;
      background: #ffffff;
    }
    /* MODO AHORRO DE TINTA / FOTOCOPIA B&N */
    body[data-wb-ink="bw"] .cover-page,
    body[data-wb-ink="bw"] .cover-top-bar,
    body[data-wb-ink="bw"] .cover-index-head,
    body[data-wb-ink="bw"] .cover-index-edition,
    body[data-wb-ink="bw"] .sheet-first-header,
    body[data-wb-ink="bw"] .work-model-print-box,
    body[data-wb-ink="bw"] .wm-badge,
    body[data-wb-ink="bw"] .wm-step-num,
    body[data-wb-ink="bw"] .cover-course-badge,
    body[data-wb-ink="bw"] .cover-fields,
    body[data-wb-ink="bw"] .cover-passport-card,
    body[data-wb-ink="bw"] .passport-head,
    body[data-wb-ink="bw"] .passport-body,
    body[data-wb-ink="bw"] .passport-avatar-box,
    body[data-wb-ink="bw"] .passport-avatar-frame,
    body[data-wb-ink="bw"] .cover-qr-box,
    body[data-wb-ink="bw"] .module-banner,
    body[data-wb-ink="bw"] .mission-header,
    body[data-wb-ink="bw"] .tip-box,
    body[data-wb-ink="bw"] .exercise-card,
    body[data-wb-ink="bw"] .audio-script-box,
    body[data-wb-ink="bw"] .note-chip,
    body[data-wb-ink="bw"] .visual-box,
    body[data-wb-ink="bw"] .highlight-token,
    body[data-wb-ink="bw"] .sudoku-table td.sudoku-target,
    body[data-wb-ink="bw"] .notebook-zones-head,
    body[data-wb-ink="bw"] .solution-line,
    body[data-wb-ink="bw"] .ideal-step-box,
    body[data-wb-ink="bw"] .ideal-draw-box,
    body[data-wb-ink="bw"] .ideal-draw-box-compact,
    body[data-wb-ink="bw"] .ideal-step-l,
    body[data-wb-ink="bw"] .detective-verdict-box,
    body[data-wb-ink="bw"] .detective-reason-box,
    body[data-wb-ink="bw"] .ak-single-mission,
    body[data-wb-ink="bw"] .ak-ingenio-block,
    body[data-wb-ink="bw"] .flash-training-badge,
    body[data-wb-ink="bw"] .flash-card,
    body[data-wb-ink="bw"] .flash-expr-card,
    body[data-wb-ink="bw"] .flash-ans-box,
    body[data-wb-ink="bw"] .mission-footer,
    body[data-wb-ink="bw"] .mission-header-illus,
    body[data-wb-ink="bw"] .spiral-banner,
    body[data-wb-ink="bw"] .ingenio-header,
    body[data-wb-ink="bw"] .ingenio-qr-strip,
    body[data-wb-ink="bw"] .ingenio-card,
    body[data-wb-ink="bw"] .ing-blank-box {
      background: #ffffff !important;
      color: #0f172a !important;
      border-color: #0f172a !important;
    }
    body[data-wb-ink="bw"] .passport-title,
    body[data-wb-ink="bw"] .passport-course,
    body[data-wb-ink="bw"] .passport-avatar-label {
      color: #0f172a !important;
    }
    body[data-wb-ink="bw"] .svg-illus-paper {
      fill: #ffffff !important;
      stroke: #0f172a !important;
    }
    body[data-wb-ink="bw"] .svg-illus-accent,
    body[data-wb-ink="bw"] .svg-illus-soft {
      fill: #ffffff !important;
      stroke: #0f172a !important;
    }
    body[data-wb-ink="bw"] .flash-card-num,
    body[data-wb-ink="bw"] .ingenio-qr-code {
      color: #0f172a !important;
    }
    body[data-wb-ink="bw"] .ex-num,
    body[data-wb-ink="bw"] .mission-badge,
    body[data-wb-ink="bw"] .ideal-step-badge,
    body[data-wb-ink="bw"] .ideal-l-badge,
    body[data-wb-ink="bw"] .ingenio-badge,
    body[data-wb-ink="bw"] .ingenio-num {
      background: #ffffff !important;
      color: #0f172a !important;
      border: 1.4px solid #0f172a !important;
    }
    body[data-wb-ink="bw"] .module-banner-tag,
    body[data-wb-ink="bw"] .cover-index-mod,
    body[data-wb-ink="bw"] .ak-mod-title {
      color: #0f172a !important;
      border-color: #0f172a !important;
    }
    body[data-wb-ink="bw"] .svg-data-fill {
      fill: #64748b !important;
      stroke: #0f172a !important;
    }
    body[data-wb-ink="bw"] .svg-data-light {
      fill: #e2e8f0 !important;
      stroke: #0f172a !important;
    }
    body[data-wb-ink="bw"] .svg-data-dot {
      fill: #0f172a !important;
    }
    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .no-print {
        display: none !important;
      }
      .sheet-root {
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        max-width: 100% !important;
      }
    }
  </style>
</head>
<body data-wb-layout="${layoutMode}" data-wb-ink="${inkMode}" data-wb-answers="show" data-cycle="${cycle}">
  ${toolbarMarkup}
  <main class="sheet-root">
    ${coverHtml}
    ${firstSheetHeaderHtml}
    ${modulesBodyHtml}
    ${answerKeyHtml}
  </main>
  ${toolbarScript}
</body>
</html>`;
    };

    const safeCourseSlug = cursoNorm
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const fileNameBase = `cuaderno_oculux_math_${safeCourseSlug}_${locale}`;

    return {
      htmlStandalone: buildHtmlDoc(false),
      htmlWithToolbar: buildHtmlDoc(true),
      documentTitle,
      fileNameBase,
      qrToken: qrShortCode,
      qrShortCode,
      stats,
    };
  } finally {
    setActiveLocale(previousLocale);
  }
}

// ============================================================================
// EJECUCIÓN DE IMPRESIÓN SEGURA EN IFRAME / POPUP Y DESCARGA HTML/PDF
// ============================================================================

export function openWorkbookPrintWindow(htmlStandalone: string): {
  ok: boolean;
  popupBlocked: boolean;
} {
  if (typeof window === 'undefined') {
    return { ok: false, popupBlocked: false };
  }
  const printWin = window.open('', '_blank');
  if (!printWin) {
    return { ok: false, popupBlocked: true };
  }

  try {
    printWin.document.open();
    printWin.document.write(htmlStandalone);
    printWin.document.close();

    let triggered = false;
    const triggerPrint = () => {
      if (triggered) return;
      triggered = true;
      try {
        printWin.focus();
        printWin.print();
      } catch (err) {
        console.warn('Error invoking printWin.print():', err);
      }
    };

    const waitFontsAndPrint = () => {
      const fontsReady = (printWin.document as Document & { fonts?: { ready: Promise<unknown> } }).fonts?.ready;
      if (fontsReady && typeof fontsReady.then === 'function') {
        Promise.race([
          fontsReady,
          new Promise((resolve) => setTimeout(resolve, 900)),
        ]).finally(() => setTimeout(triggerPrint, 120));
      } else {
        setTimeout(triggerPrint, 250);
      }
    };

    if (printWin.document.readyState === 'complete') {
      waitFontsAndPrint();
    } else {
      printWin.addEventListener('load', waitFontsAndPrint, { once: true });
      setTimeout(waitFontsAndPrint, 1100);
    }

    return { ok: true, popupBlocked: false };
  } catch (err) {
    console.warn('Failed writing workbook print window:', err);
    return { ok: false, popupBlocked: true };
  }
}

export function printWorkbookViaHiddenIframe(htmlStandalone: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const iframeId = 'oculux-workbook-fallback-iframe';
    const existing = document.getElementById(iframeId);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    const iframe = document.createElement('iframe');
    iframe.id = iframeId;
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    const win = iframe.contentWindow;
    if (!doc || !win) return false;

    let printed = false;
    const runPrint = () => {
      if (printed) return;
      printed = true;
      try {
        win.focus();
        win.print();
      } catch {
        // ignore
      }
    };
    iframe.onload = () => setTimeout(runPrint, 200);
    doc.open();
    doc.write(htmlStandalone);
    doc.close();
    setTimeout(runPrint, 900);
    return true;
  } catch {
    return false;
  }
}

export function downloadWorkbookHtml(htmlWithToolbar: string, fileNameBase: string): void {
  if (typeof document === 'undefined') return;
  try {
    const blob = new Blob([htmlWithToolbar], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileNameBase}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
  } catch (err) {
    console.error('Error downloading workbook HTML:', err);
  }
}

export { CURSOS_PRIMARIA };
