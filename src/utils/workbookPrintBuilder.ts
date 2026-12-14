import {
  CURSOS_PRIMARIA,
  getDetectiveMissions,
  getFlashMissions,
  getIdealMissions,
  getMaestroMissions,
  getMathModulesMeta,
  getOidoMissions,
  getSalonMissions,
  normalizeCursoPrimaria,
  type CursoPrimaria,
  type ModuloMatematicasId,
} from '../data/math';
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

export type WorkbookScope = 'mision' | 'modulo' | 'curso_completo';
export type ExercisesPerMissionCount = 3 | 5 | 8;

export interface WorkbookBuildConfig {
  curso: string;
  locale: SupportedLocale;
  scope: WorkbookScope;
  moduloId: ModuloMatematicasId;
  missionNumber: number;
  exercisesPerMission: ExercisesPerMissionCount;
  includeCover: boolean;
  includeAnswerKey: boolean;
  authorizedModules: ModuloMatematicasId[];
  studentName?: string;
  classroomName?: string;
  schoolName?: string;
  seedOffset?: number;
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
  estimatedPages: number;
}

export interface BuiltWorkbookResult {
  htmlStandalone: string;
  htmlWithToolbar: string;
  documentTitle: string;
  fileNameBase: string;
  stats: WorkbookStats;
}

export const ALL_MATH_MODULES: ModuloMatematicasId[] = [
  'flash_numerico',
  'laboratorio_ideal',
  'oido_matematico',
  'maestro_numero',
  'detective_imposibles',
];

const STUDENT_TO_MATH_MODULE: Partial<Record<ModuloAlumnoId, ModuloMatematicasId>> = {
  taquitoscopio: 'flash_numerico',
  estrategias: 'laboratorio_ideal',
  oido_maestro: 'oido_matematico',
  subo_nivel: 'maestro_numero',
  detective: 'detective_imposibles',
};

const MATH_TO_STUDENT_MODULE: Record<ModuloMatematicasId, ModuloAlumnoId> = {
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
      return getSalonMissions(norm, locale).map((m) => ({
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
    case 'oido_matematico':
      return getOidoMissions(norm, locale).map((m) => ({
        numero: m.numero,
        titulo: m.titulo,
        subtitulo: m.tematica,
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
  }
}

interface WorkbookLabels {
  brandTitle: string;
  adventureTitle: string;
  subtitleCourse: string;
  coverTagline: string;
  fieldStudent: string;
  fieldClass: string;
  fieldSchool: string;
  fieldDate: string;
  indexHeading: string;
  indexHint: string;
  moduleWord: string;
  missionWord: string;
  exerciseWord: string;
  rememberTip: string;
  workAreaLabel: string;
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
  optionsHeading: string;
  tilesAvailableLabel: string;
  poolLabel: string;
  limitLabel: string;
  targetCellLabel: string;
  classifyLabel: string;
  shapeLabel: string;
  rotationLabel: string;
  schemeDrawingLabel: string;
}

const WORKBOOK_LABELS: Record<SupportedLocale, WorkbookLabels> = {
  es: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Cuaderno de Aventuras Matemáticas',
    subtitleCourse: 'Actividades manipulativas, cálculo mental y resolución de problemas',
    coverTagline: 'Edición imprimible en papel · Aprende pensando paso a paso',
    fieldStudent: 'Nombre y apellidos',
    fieldClass: 'Curso y grupo',
    fieldSchool: 'Colegio',
    fieldDate: 'Fecha',
    indexHeading: 'Índice de Misiones',
    indexHint: 'Marca cada casilla cuando completes la misión:',
    moduleWord: 'Módulo',
    missionWord: 'Misión',
    exerciseWord: 'Ejercicio',
    rememberTip: 'Recuerda el truco',
    workAreaLabel: 'Operaciones y dibujo (espacio para lápiz)',
    solutionLabel: 'Solución:',
    selfAssessLabel: '¿Cómo me ha salido?',
    answerKeyTitle: 'Solucionario para el docente',
    answerKeySubtitle: 'Respuestas verificadas y pautas de razonamiento CPA',
    pageWord: 'Página',
    ofWord: 'de',
    readAloudLabel: 'Lectura en voz alta (Copiloto / Docente)',
    notesKeywordsLabel: 'Datos clave para anotar:',
    idealGuideLabel: 'Pasos IDEAL: I (Identificar) · D (Definir) · E (Explorar) · A (Actuar) · L (Logros / Evaluar)',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSIBLE',
    toolbarHint: 'Vista previa A4 lista para imprimir o guardar como PDF desde tu navegador.',
    toolbarPrintBtn: 'Imprimir / Guardar PDF',
    optionsHeading: 'Elige la respuesta correcta:',
    tilesAvailableLabel: 'Fichas libres para tachar:',
    poolLabel: 'Pozo actual',
    limitLabel: 'Límite',
    targetCellLabel: 'Completa la casilla «?»',
    classifyLabel: 'Elemento a clasificar:',
    shapeLabel: 'Pieza:',
    rotationLabel: 'Giro objetivo:',
    schemeDrawingLabel: 'Dibuja aquí tu esquema (Paso E)',
  },
  eu: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Matematika Abenturen Koadernoa',
    subtitleCourse: 'Jarduera manipulatiboak, buruzko kalkulua eta problemen ebazpena',
    coverTagline: 'Paperean inprimatzeko edizioa · Ikasi pausoz pauso pentsatuz',
    fieldStudent: 'Izen-abizenak',
    fieldClass: 'Maila eta taldea',
    fieldSchool: 'Ikastetxea',
    fieldDate: 'Data',
    indexHeading: 'Misioen Aurkibidea',
    indexHint: 'Markatu lauki bakoitza misioa amaitzen duzunean:',
    moduleWord: 'Modulua',
    missionWord: 'Misioa',
    exerciseWord: 'Ariketa',
    rememberTip: 'Gogoratu gakoa',
    workAreaLabel: 'Eragiketak eta marrazkia (arkatzarentzako lekua)',
    solutionLabel: 'Emaitza:',
    selfAssessLabel: 'Nola atera zait?',
    answerKeyTitle: 'Irakasleentzako Erantzun-gida',
    answerKeySubtitle: 'Egiaztatutako erantzunak eta CPA arrazoibide-jarraibideak',
    pageWord: 'Orrialdea',
    ofWord: '/',
    readAloudLabel: 'Ozenki irakurtzeko (Kopilotua / Irakaslea)',
    notesKeywordsLabel: 'Idazteko datu gakoak:',
    idealGuideLabel: 'IDEAL pausoak: I (Identifikatu) · D (Definitu) · E (Arakatu) · A (Jardun) · L (Lorpenak / Ebaluatu)',
    verdictPossible: 'POSIBLEA',
    verdictImpossible: 'EZINEZKOA',
    toolbarHint: 'A4 aurrebista inprimatzeko edo nabigatzailetik PDF gisa gordetzeko prest.',
    toolbarPrintBtn: 'Inprimatu / Gorde PDF',
    optionsHeading: 'Aukeratu erantzun zuzena:',
    tilesAvailableLabel: 'Tatzatzeko fitxa libreak:',
    poolLabel: 'Uneko piloa',
    limitLabel: 'Muga',
    targetCellLabel: 'Osatu «?» laukia',
    classifyLabel: 'Sailkatzeko elementua:',
    shapeLabel: 'Pieza:',
    rotationLabel: 'Helburuko bira:',
    schemeDrawingLabel: 'Marraztu hemen zure eskema (E Pausua)',
  },
  ca: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Quadern d’Aventures Matemàtiques',
    subtitleCourse: 'Activitats manipulatives, càlcul mental i resolució de problemes',
    coverTagline: 'Edició imprimible en paper · Aprèn pensant pas a pas',
    fieldStudent: 'Nom i cognoms',
    fieldClass: 'Curs i grup',
    fieldSchool: 'Escola',
    fieldDate: 'Data',
    indexHeading: 'Índex de Missions',
    indexHint: 'Marca cada casella quan completis la missió:',
    moduleWord: 'Mòdul',
    missionWord: 'Missió',
    exerciseWord: 'Exercici',
    rememberTip: 'Recorda el truc',
    workAreaLabel: 'Operacions i dibuix (espai per a llapis)',
    solutionLabel: 'Solució:',
    selfAssessLabel: 'Com m’ha sortit?',
    answerKeyTitle: 'Solucionari per al docent',
    answerKeySubtitle: 'Respostes verificades i pautes de raonament CPA',
    pageWord: 'Pàgina',
    ofWord: 'de',
    readAloudLabel: 'Lectura en veu alta (Copilot / Docent)',
    notesKeywordsLabel: 'Dades clau per anotar:',
    idealGuideLabel: 'Passos IDEAL: I (Identificar) · D (Definir) · E (Explorar) · A (Actuar) · L (Logros / Avaluar)',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSSIBLE',
    toolbarHint: 'Vista prèvia A4 llesta per imprimir o desar com a PDF des del navegador.',
    toolbarPrintBtn: 'Imprimir / Desar PDF',
    optionsHeading: 'Tria la resposta correcta:',
    tilesAvailableLabel: 'Fitxes lliures per ratllar:',
    poolLabel: 'Pou actual',
    limitLabel: 'Límit',
    targetCellLabel: 'Completa la casella «?»',
    classifyLabel: 'Element a classificar:',
    shapeLabel: 'Peça:',
    rotationLabel: 'Gir objectiu:',
    schemeDrawingLabel: 'Dibuixa aquí el teu esquema (Pas E)',
  },
  gl: {
    brandTitle: 'OCULUX MATH',
    adventureTitle: 'Caderno de Aventuras Matemáticas',
    subtitleCourse: 'Actividades manipulativas, cálculo mental e resolución de problemas',
    coverTagline: 'Edición imprimible en papel · Aprende pensando paso a paso',
    fieldStudent: 'Nome e apelidos',
    fieldClass: 'Curso e grupo',
    fieldSchool: 'Colexio',
    fieldDate: 'Data',
    indexHeading: 'Índice de Misións',
    indexHint: 'Marca cada casa cando completes a misión:',
    moduleWord: 'Módulo',
    missionWord: 'Misión',
    exerciseWord: 'Exercicio',
    rememberTip: 'Lembra o truco',
    workAreaLabel: 'Operacións e debuxo (espazo para lapis)',
    solutionLabel: 'Solución:',
    selfAssessLabel: 'Como me saíu?',
    answerKeyTitle: 'Solucionario para o docente',
    answerKeySubtitle: 'Respostas verificadas e pautas de razoamento CPA',
    pageWord: 'Páxina',
    ofWord: 'de',
    readAloudLabel: 'Lectura en voz alta (Copiloto / Docente)',
    notesKeywordsLabel: 'Datos clave para anotar:',
    idealGuideLabel: 'Pasos IDEAL: I (Identificar) · D (Definir) · E (Explorar) · A (Actuar) · L (Logros / Avaliar)',
    verdictPossible: 'POSIBLE',
    verdictImpossible: 'IMPOSIBLE',
    toolbarHint: 'Vista previa A4 lista para imprimir ou gardar como PDF dende o navegador.',
    toolbarPrintBtn: 'Imprimir / Gardar PDF',
    optionsHeading: 'Escolle a resposta correcta:',
    tilesAvailableLabel: 'Fichas libres para riscar:',
    poolLabel: 'Pozo actual',
    limitLabel: 'Límite',
    targetCellLabel: 'Completa a casa «?»',
    classifyLabel: 'Elemento para clasificar:',
    shapeLabel: 'Peza:',
    rotationLabel: 'Xiro obxectivo:',
    schemeDrawingLabel: 'Debuxa aquí o teu esquema (Paso E)',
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// ============================================================================
// GENERADORES DE ILUSTRACIONES VECTORIALES PARA PAPEL (INLINE SVG)
// ============================================================================

function renderCoverIllustrationSvg(): string {
  return `<svg viewBox="0 0 540 165" width="540" height="165" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="8" width="524" height="149" rx="18" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
    <!-- Cuadricula suave decorativa -->
    <g stroke="#E2E8F0" stroke-width="0.7">
      <line x1="28" y1="30" x2="512" y2="30"/><line x1="28" y1="60" x2="512" y2="60"/>
      <line x1="28" y1="90" x2="512" y2="90"/><line x1="28" y1="120" x2="512" y2="120"/>
      <line x1="120" y1="18" x2="120" y2="148"/><line x1="270" y1="18" x2="270" y2="148"/><line x1="420" y1="18" x2="420" y2="148"/>
    </g>
    <!-- Regla escolar -->
    <g transform="translate(36, 98) rotate(-10)">
      <rect x="0" y="0" width="130" height="28" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
      <line x1="15" y1="0" x2="15" y2="11" stroke="#B45309" stroke-width="1.5"/>
      <line x1="30" y1="0" x2="30" y2="8" stroke="#B45309" stroke-width="1.2"/>
      <line x1="45" y1="0" x2="45" y2="11" stroke="#B45309" stroke-width="1.5"/>
      <line x1="60" y1="0" x2="60" y2="8" stroke="#B45309" stroke-width="1.2"/>
      <line x1="75" y1="0" x2="75" y2="11" stroke="#B45309" stroke-width="1.5"/>
      <line x1="90" y1="0" x2="90" y2="8" stroke="#B45309" stroke-width="1.2"/>
      <line x1="105" y1="0" x2="105" y2="11" stroke="#B45309" stroke-width="1.5"/>
      <text x="12" y="22" font-size="9" font-weight="700" fill="#92400E" font-family="monospace">0   1   2   3   4   5 cm</text>
    </g>
    <!-- Pizza de fracciones -->
    <g transform="translate(222, 82)">
      <circle cx="0" cy="0" r="44" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
      <path d="M0,0 L0,-44 A44,44 0 0,1 44,0 Z" fill="#FDE68A" stroke="#0F172A" stroke-width="1.8"/>
      <path d="M0,0 L44,0 A44,44 0 0,1 0,44 Z" fill="#A7F3D0" stroke="#0F172A" stroke-width="1.8"/>
      <path d="M0,0 L0,44 A44,44 0 0,1 -44,0 Z" fill="#BFDBFE" stroke="#0F172A" stroke-width="1.8"/>
      <line x1="0" y1="-44" x2="0" y2="44" stroke="#0F172A" stroke-width="1.5"/>
      <line x1="-44" y1="0" x2="44" y2="0" stroke="#0F172A" stroke-width="1.5"/>
      <text x="16" y="-14" font-size="11" font-weight="800" fill="#0F172A" font-family="sans-serif">1/4</text>
    </g>
    <!-- Escuadra y cuerpo geométrico -->
    <g transform="translate(310, 34)">
      <polygon points="0,95 95,95 0,10" fill="#E0E7FF" stroke="#4338CA" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="18,79 58,79 18,44" fill="#FFFFFF" stroke="#4338CA" stroke-width="1.5" stroke-linejoin="round"/>
    </g>
    <!-- Bloques Base 10 y Brujula -->
    <g transform="translate(425, 32)">
      <rect x="0" y="18" width="54" height="54" rx="4" fill="#D1FAE5" stroke="#047857" stroke-width="2"/>
      <line x1="18" y1="18" x2="18" y2="72" stroke="#047857" stroke-width="1"/>
      <line x1="36" y1="18" x2="36" y2="72" stroke="#047857" stroke-width="1"/>
      <line x1="0" y1="36" x2="54" y2="36" stroke="#047857" stroke-width="1"/>
      <line x1="0" y1="54" x2="54" y2="54" stroke="#047857" stroke-width="1"/>
      <rect x="64" y="18" width="12" height="54" rx="3" fill="#BAE6FD" stroke="#0369A1" stroke-width="1.8"/>
      <rect x="64" y="84" width="14" height="14" rx="3" fill="#FDE68A" stroke="#B45309" stroke-width="1.8"/>
      <text x="16" y="96" font-size="11" font-weight="800" fill="#0F172A" font-family="monospace">100 · 10 · 1</text>
    </g>
    <!-- Estrellas decorativas -->
    <polygon points="100,26 104,35 114,36 107,43 109,52 100,47 91,52 93,43 86,36 96,35" fill="#FBBF24" stroke="#B45309" stroke-width="1.2"/>
    <polygon points="390,26 393,33 401,34 395,39 397,47 390,43 383,47 385,39 379,34 387,33" fill="#FDE68A" stroke="#D97706" stroke-width="1.2"/>
  </svg>`;
}

function renderGraphPaperSvg(compact = false): string {
  const height = compact ? 64 : 84;
  const cols = 30;
  const rows = compact ? 4 : 5;
  const step = 18;
  const w = cols * step;
  const h = rows * step;
  const lines: string[] = [];
  for (let c = 1; c < cols; c += 1) {
    const x = c * step;
    lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#CBD5E1" stroke-width="0.7"/>`);
  }
  for (let r = 1; r < rows; r += 1) {
    const y = r * step;
    lines.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#CBD5E1" stroke-width="0.7"/>`);
  }
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${height}px;display:block;border:1px solid #94A3B8;border-radius:6px;background:#FFFFFF;" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="${w}" height="${h}" fill="#FFFFFF"/>
    ${lines.join('')}
  </svg>`;
}

function renderStarSvg(size = 15): string {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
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
  return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;">
    <rect x="2" y="2" width="32" height="32" rx="7" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
    ${pips.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="3" fill="#0F172A"/>`).join('')}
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
      slices.push(
        `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${fill}" stroke="#0F172A" stroke-width="1.4"/>`
      );
    }
    piesSvg.push(slices.join(''));
  }

  const barStartX = piesCount * 84 + 12;
  const barW = 148;
  const cellW = barW / den;
  const barRects = Array.from({ length: den }).map((_, i) => {
    const filled = i < Math.min(den, num);
    return `<rect x="${(barStartX + i * cellW).toFixed(1)}" y="28" width="${cellW.toFixed(1)}" height="28" fill="${filled ? '#FBBF24' : '#FFFFFF'}" stroke="#0F172A" stroke-width="1.4"/>`;
  });

  const totalW = barStartX + barW + 10;
  return `<svg viewBox="0 0 ${totalW} 84" style="max-width:${Math.min(420, totalW)}px;width:100%;height:72px;display:block;" xmlns="http://www.w3.org/2000/svg">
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
  return `<svg viewBox="0 0 100 100" width="76" height="76" xmlns="http://www.w3.org/2000/svg" style="display:block;">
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

  for (let i = 0; i < umC; i += 1) {
    parts.push(`<rect x="${x}" y="8" width="32" height="32" rx="3" fill="#DDD6FE" stroke="#5B21B6" stroke-width="1.5"/>`);
    parts.push(`<text x="${x + 16}" y="27" text-anchor="middle" font-size="8.5" font-weight="700" fill="#4C1D95" font-family="monospace">1000</text>`);
    x += 36;
  }
  for (let i = 0; i < cC; i += 1) {
    parts.push(`<rect x="${x}" y="12" width="24" height="24" rx="2" fill="#A7F3D0" stroke="#047857" stroke-width="1.4"/>`);
    parts.push(`<text x="${x + 12}" y="27" text-anchor="middle" font-size="8" font-weight="700" fill="#064E3B" font-family="monospace">100</text>`);
    x += 28;
  }
  for (let i = 0; i < dC; i += 1) {
    parts.push(`<rect x="${x}" y="12" width="8" height="24" rx="1.5" fill="#BAE6FD" stroke="#0369A1" stroke-width="1.2"/>`);
    x += 12;
  }
  for (let i = 0; i < uC; i += 1) {
    parts.push(`<rect x="${x}" y="24" width="10" height="10" rx="1.5" fill="#FDE68A" stroke="#B45309" stroke-width="1.2"/>`);
    x += 13;
  }
  const w = Math.max(180, x + 8);
  return `<svg viewBox="0 0 ${w} 46" style="max-width:100%;height:44px;display:block;" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

function renderTenFrameSvg(cantidad: number): string {
  const total = Math.max(0, Math.min(20, Math.round(cantidad)));
  const frames = total > 10 ? 2 : 1;
  const cells: string[] = [];
  for (let f = 0; f < frames; f += 1) {
    const ox = 4 + f * 136;
    for (let i = 0; i < 10; i += 1) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const cx = ox + col * 24;
      const cy = 4 + row * 24;
      const dotIdx = f * 10 + i;
      cells.push(`<rect x="${cx}" y="${cy}" width="24" height="24" fill="#FFFFFF" stroke="#334155" stroke-width="1.4"/>`);
      if (dotIdx < total) {
        cells.push(`<circle cx="${cx + 12}" cy="${cy + 12}" r="7.5" fill="#0284C7" stroke="#0F172A" stroke-width="1"/>`);
      }
    }
  }
  const w = frames * 136 + 4;
  return `<svg viewBox="0 0 ${w} 56" style="max-width:${w}px;width:100%;height:52px;display:block;" xmlns="http://www.w3.org/2000/svg">${cells.join('')}</svg>`;
}

function renderGrid100Svg(cantidad: number): string {
  const total = Math.max(0, Math.min(100, Math.round(cantidad)));
  const cells: string[] = [];
  const step = 11;
  for (let i = 0; i < 100; i += 1) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const fill = i < total ? '#38BDF8' : '#FFFFFF';
    cells.push(`<rect x="${2 + col * step}" y="${2 + row * step}" width="${step}" height="${step}" fill="${fill}" stroke="#475569" stroke-width="0.7"/>`);
  }
  return `<svg viewBox="0 0 114 114" width="96" height="96" xmlns="http://www.w3.org/2000/svg" style="display:block;">${cells.join('')}</svg>`;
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

function renderNumberLineSvg(inicio: number, salto: number, op: 'suma' | 'resta', ajuste: number | undefined, locale: SupportedLocale): string {
  const isComp = typeof ajuste === 'number' && ajuste !== 0;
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
  const step1Label = `${step1Sign}${formatNumberLocale(Math.abs(step1Delta), locale)}`;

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

  return `<svg viewBox="0 0 340 94" style="width:100%;max-width:340px;height:86px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <line x1="18" y1="${axisY}" x2="322" y2="${axisY}" stroke="#334155" stroke-width="2"/>
    <polygon points="12,${axisY} 20,${axisY - 4} 20,${axisY + 4}" fill="#475569"/>
    <polygon points="328,${axisY} 320,${axisY - 4} 320,${axisY + 4}" fill="#475569"/>
    <path d="${arc1.pathD}" fill="none" stroke="${arc1Color}" stroke-width="2.1"/>
    ${arc1.arrowPoly}
    <text x="${cx1.toFixed(1)}" y="17" text-anchor="middle" font-size="10.5" font-weight="800" fill="${arc1LabelColor}" font-family="monospace">${step1Label}</text>
    ${compHtml}
    <circle cx="${xInicio}" cy="${axisY}" r="4.5" fill="#0284C7"/>
    <text x="${xInicio}" y="75" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0F172A" font-family="monospace">${formatNumberLocale(inicio, locale)}</text>
    <circle cx="${xFin}" cy="${axisY}" r="4.5" fill="#059669"/>
    <text x="${xFin}" y="75" text-anchor="middle" font-size="11" font-weight="800" fill="#059669" font-family="monospace">?</text>
  </svg>`;
}

function renderGeometryGridSvg(base: number, altura: number, unidad: string): string {
  const cols = Math.max(1, Math.min(10, Math.round(base)));
  const rows = Math.max(1, Math.min(6, Math.round(altura)));
  const step = 15;
  const cells: string[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      cells.push(`<rect x="${10 + c * step}" y="${10 + r * step}" width="${step}" height="${step}" fill="#D1FAE5" stroke="#047857" stroke-width="1"/>`);
    }
  }
  const w = cols * step + 55;
  const h = rows * step + 30;
  return `<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px;height:${Math.min(100, h)}px;display:block;" xmlns="http://www.w3.org/2000/svg">
    ${cells.join('')}
    <text x="${10 + (cols * step) / 2}" y="${23 + rows * step}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${base} ${esc(unidad)}</text>
    <text x="${16 + cols * step}" y="${14 + (rows * step) / 2}" font-size="9.5" font-weight="700" fill="#0F172A" font-family="monospace">${altura} ${esc(unidad)}</text>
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

function renderScaleSvg(valIzq: string, etiqueta: string): string {
  return `<svg viewBox="0 0 280 56" style="width:100%;max-width:280px;height:52px;display:block;" xmlns="http://www.w3.org/2000/svg">
    <line x1="140" y1="48" x2="140" y2="16" stroke="#334155" stroke-width="2.5"/>
    <polygon points="124,50 156,50 140,40" fill="#334155"/>
    <line x1="56" y1="16" x2="224" y2="16" stroke="#0F172A" stroke-width="2.5"/>
    <rect x="12" y="20" width="96" height="22" rx="4" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.5"/>
    <text x="60" y="35" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0C4A6E" font-family="monospace">${esc(valIzq)}</text>
    <rect x="172" y="20" width="96" height="22" rx="4" fill="#FEF3C7" stroke="#B45309" stroke-width="1.5"/>
    <text x="220" y="35" text-anchor="middle" font-size="10" font-weight="800" fill="#78350F" font-family="monospace">?</text>
    <text x="140" y="11" text-anchor="middle" font-size="8.5" font-weight="700" fill="#475569" font-family="sans-serif">${esc(etiqueta)}</text>
  </svg>`;
}

function renderCpaPrintVisual(scaffold: CpaScaffoldSpec | undefined, locale: SupportedLocale): string {
  if (!scaffold) return '';
  switch (scaffold.kind) {
    case 'numeracion': {
      const n = Math.max(0, Math.min(9999, Math.round(scaffold.numero)));
      const um = Math.floor(n / 1000);
      const c = Math.floor((n % 1000) / 100);
      const d = Math.floor((n % 100) / 10);
      const u = n % 10;
      return `<div class="visual-box">${renderBase10Svg(um, c, d, u)}</div>`;
    }
    case 'recta_salto':
      return `<div class="visual-box">${renderNumberLineSvg(scaffold.inicio, scaffold.salto, scaffold.op, scaffold.ajuste, locale)}</div>`;
    case 'fraccion':
      return `<div class="visual-box">${renderFractionPieAndBarSvg(scaffold.numerador, scaffold.denominador)}</div>`;
    case 'reloj':
      return `<div class="visual-box">${renderClockSvg(scaffold.hora, scaffold.minuto)}</div>`;
    case 'geometria_grid':
      return `<div class="visual-box">${renderGeometryGridSvg(scaffold.base, scaffold.altura, scaffold.unidad)}</div>`;
    case 'medida_equivalencia':
      return `<div class="visual-box">${renderScaleSvg(scaffold.valIzq, scaffold.etiqueta)}</div>`;
    case 'ideal_diagram':
      return `<div class="visual-box">${renderIdealBarModelSvg(scaffold.etiquetas, scaffold.esquema)}</div>`;
    case 'flash_patron':
      return '';
  }
}

function renderSalonVisualHtml(payload: SalonChallengePayload, labels: WorkbookLabels): string {
  if (payload.shutBox) {
    const dice = payload.shutBox.dados.map((d) => renderDieSvg(d, 32)).join(' ');
    const tiles = payload.shutBox.fichasDisponibles
      .map((t) => `<span class="tile-chip">${t}</span>`)
      .join('');
    return `<div class="visual-box">
      <div class="visual-row">${dice} <span class="op-badge">${esc(payload.shutBox.operacionesPermitidas.join('  '))}</span></div>
      <div class="visual-row" style="margin-top:6px;"><span class="micro-label">${esc(labels.tilesAvailableLabel)}</span> ${tiles}</div>
    </div>`;
  }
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
  if (payload.tangram) {
    const t = payload.tangram;
    const shapeSvg =
      t.formaTipo === 'cuadrado'
        ? `<rect x="14" y="14" width="36" height="36" fill="${t.visualOnly ? 'none' : '#FDE68A'}" stroke="#0F172A" stroke-width="2"${t.visualOnly ? ' stroke-dasharray="4 3"' : ''} transform="rotate(${t.rotacionObjetivo} 32 32)"/>`
        : t.formaTipo === 'romboide'
        ? `<polygon points="16,46 44,46 54,18 26,18" fill="${t.visualOnly ? 'none' : '#A7F3D0'}" stroke="#0F172A" stroke-width="2"${t.visualOnly ? ' stroke-dasharray="4 3"' : ''} transform="rotate(${t.rotacionObjetivo} 32 32)"/>`
        : `<polygon points="12,48 52,48 12,12" fill="${t.visualOnly ? 'none' : '#BFDBFE'}" stroke="#0F172A" stroke-width="2"${t.visualOnly ? ' stroke-dasharray="4 3"' : ''} transform="rotate(${t.rotacionObjetivo} 32 32)"/>`;
    return `<div class="visual-box">
      <div class="visual-row">
        <svg viewBox="0 0 64 64" width="54" height="54" xmlns="http://www.w3.org/2000/svg">${shapeSvg}</svg>
        <div class="micro-meta">
          <div><strong>${esc(t.siluetaNombre)}</strong></div>
          <div>${esc(labels.shapeLabel)} ${esc(t.formaNombre)}${t.visualOnly ? '' : ` · ${esc(labels.rotationLabel)} ${t.rotacionObjetivo}°`}</div>
        </div>
      </div>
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

function renderMcqOptionsHtml(opciones: string[], labels: WorkbookLabels): string {
  if (!opciones || opciones.length === 0) return '';
  const items = opciones
    .map(
      (opt, idx) =>
        `<div class="mcq-item"><span class="mcq-circle">${OPTION_LETTERS[idx] || idx + 1}</span><span>${esc(opt)}</span></div>`
    )
    .join('');
  return `<div class="mcq-wrap">
    <div class="mcq-title">${esc(labels.optionsHeading)}</div>
    <div class="mcq-grid">${items}</div>
  </div>`;
}

// ============================================================================
// CONSTRUCCIÓN DE CONTENIDO POR MÓDULO
// ============================================================================

interface AnswerKeyEntry {
  exerciseNumber: number;
  answer: string;
  explanation: string;
}

interface MissionRenderResult {
  missionNumber: number;
  missionTitle: string;
  html: string;
  exercisesCount: number;
  answers: AnswerKeyEntry[];
}

function renderSingleMission(
  moduloId: ModuloMatematicasId,
  curso: CursoPrimaria,
  missionNumber: number,
  exercisesCount: ExercisesPerMissionCount,
  locale: SupportedLocale,
  labels: WorkbookLabels,
  accentHex: string,
  seedOffset: number
): MissionRenderResult | null {
  const glossary = getMathGlossary(locale);

  if (moduloId === 'salon_juegos') {
    const missions = getSalonMissions(curso, locale);
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const gen = createSalonChallengeGenerator(m);
    const challenges = gen.generateSession({
      count: exercisesCount,
      seedOffset,
      scaffoldingLevel: 2,
    });
    const answers: AnswerKeyEntry[] = [];
    const cardsHtml = challenges
      .map((ch, idx) => {
        const p = ch.payload;
        let optsHtml = '';
        let ansText = '';
        if (p.shutBox) {
          ansText = p.shutBox.solucionEjemplo;
        } else if (p.el99) {
          const safe = p.el99.manoCartas.find((c) => c.esSeguro) || p.el99.manoCartas[0];
          optsHtml = renderMcqOptionsHtml(
            p.el99.manoCartas.map((c) => c.etiqueta),
            labels
          );
          ansText = safe ? safe.etiqueta : '';
        } else if (p.sudokuCell) {
          optsHtml = renderMcqOptionsHtml(p.sudokuCell.opciones, labels);
          ansText = p.sudokuCell.opciones[p.sudokuCell.correctaIndex] || '';
        } else if (p.tangram) {
          if (p.tangram.visualOnly && p.tangram.opcionesRotacion) {
            const t = p.tangram;
            const letters = ['A', 'B', 'C', 'D'];
            optsHtml = `<div class="mcq-grid">${t.opciones
              .map((opt, oIdx) => {
                const r = t.opcionesRotacion?.[oIdx] ?? 0;
                const miniSvg =
                  t.formaTipo === 'cuadrado'
                    ? `<rect x="14" y="14" width="36" height="36" fill="#FDE68A" stroke="#0F172A" stroke-width="2" transform="rotate(${r} 32 32)"/>`
                    : t.formaTipo === 'romboide'
                    ? `<polygon points="16,46 44,46 54,18 26,18" fill="#A7F3D0" stroke="#0F172A" stroke-width="2" transform="rotate(${r} 32 32)"/>`
                    : `<polygon points="12,48 52,48 12,12" fill="#BFDBFE" stroke="#0F172A" stroke-width="2" transform="rotate(${r} 32 32)"/>`;
                return `<div class="mcq-opt"><span class="mcq-letter">${letters[oIdx] || oIdx + 1}</span><svg viewBox="0 0 64 64" width="34" height="34" xmlns="http://www.w3.org/2000/svg">${miniSvg}</svg><span>${esc(opt)}</span></div>`;
              })
              .join('')}</div>`;
          } else {
            optsHtml = renderMcqOptionsHtml(p.tangram.opciones, labels);
          }
          ansText = p.tangram.opciones[p.tangram.correctaIndex] || '';
        } else if (p.classify) {
          optsHtml = renderMcqOptionsHtml(p.classify.opciones, labels);
          ansText =
            p.classify.multiSelect && p.classify.correctaIndices?.length
              ? p.classify.correctaIndices
                  .map((i) => p.classify!.opciones[i])
                  .filter(Boolean)
                  .join(' + ')
              : p.classify.opciones[p.classify.correctaIndex] || '';
        }
        answers.push({
          exerciseNumber: idx + 1,
          answer: ansText,
          explanation: ch.explicacionCpa,
        });
        return `<article class="exercise-card">
          <div class="exercise-head">
            <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
            <span class="ex-title">${esc(p.tituloReto)}</span>
          </div>
          <p class="ex-statement">${esc(p.enunciado)}</p>
          ${renderSalonVisualHtml(p, labels)}
          ${optsHtml}
          <div class="work-area">
            <div class="work-label">${esc(labels.workAreaLabel)}</div>
            ${renderGraphPaperSvg(true)}
          </div>
          <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span></div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section">
        <div class="mission-header" style="border-color:${accentHex};">
          <div class="mission-header-top">
            <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
            <h3 class="mission-title">${esc(m.titulo)}</h3>
            <span class="mission-sub">${esc(m.subtitulo)}</span>
          </div>
          <div class="tip-box">
            <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.objetivoCurricular)} · ${esc(m.reglaCopiloto)}
          </div>
        </div>
        ${cardsHtml}
        <div class="mission-footer">
          <span>${esc(labels.selfAssessLabel)}</span>
          <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
        </div>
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
        answers.push({
          exerciseNumber: idx + 1,
          answer: ans,
          explanation: it.explicacion || ch.explicacionCpa,
        });
        return `<article class="exercise-card">
          <div class="exercise-head">
            <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
            <span class="ex-title">${esc(m.titulo)}</span>
          </div>
          <p class="ex-statement">${esc(it.consigna)}</p>
          ${renderFlashVisualHtml(ch, locale)}
          ${renderMcqOptionsHtml(it.opciones, labels)}
          <div class="work-area">
            <div class="work-label">${esc(labels.workAreaLabel)}</div>
            ${renderGraphPaperSvg(true)}
          </div>
          <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span></div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section">
        <div class="mission-header" style="border-color:${accentHex};">
          <div class="mission-header-top">
            <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
            <h3 class="mission-title">${esc(m.titulo)}</h3>
          </div>
          <div class="tip-box">
            <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.objetivoCurricular)} (${esc(glossary.calculo.estimacion)} / ${esc(glossary.calculo.descomposicion)}).
          </div>
        </div>
        ${cardsHtml}
        <div class="mission-footer">
          <span>${esc(labels.selfAssessLabel)}</span>
          <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
        </div>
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
    const cardsHtml = challenges
      .map((ch, idx) => {
        const prob = ch.payload.problema;
        const ans = `${prob.resultadoNumerico} ${prob.unidadResultado}`.trim();
        answers.push({
          exerciseNumber: idx + 1,
          answer: ans,
          explanation: prob.operacionOpciones[prob.operacionCorrectaIndex] || ch.explicacionCpa,
        });
        return `<article class="exercise-card">
          <div class="exercise-head">
            <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
            <span class="ex-title">${esc(prob.titulo)}</span>
            <span class="ex-tag">${esc(prob.contexto)}</span>
          </div>
          <p class="ex-statement">${esc(prob.enunciado)}</p>
          <div class="ideal-strip">${esc(labels.idealGuideLabel)}</div>
          <div class="work-area" style="margin-bottom:8px;">
            <div class="work-label">${esc(labels.schemeDrawingLabel)}</div>
            ${renderGraphPaperSvg(true)}
          </div>
          ${renderMcqOptionsHtml(prob.operacionOpciones, labels)}
          <div class="work-area">
            <div class="work-label">${esc(labels.workAreaLabel)}</div>
            ${renderGraphPaperSvg(false)}
          </div>
          <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span><span class="unit-hint">${esc(prob.unidadResultado)}</span></div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section">
        <div class="mission-header" style="border-color:${accentHex};">
          <div class="mission-header-top">
            <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
            <h3 class="mission-title">${esc(m.titulo)}</h3>
            <span class="mission-sub">${esc(m.contexto)}</span>
          </div>
          <div class="tip-box">
            <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.alertaPalabraClave || m.incognitaCorrecta)}
          </div>
        </div>
        ${cardsHtml}
        <div class="mission-footer">
          <span>${esc(labels.selfAssessLabel)}</span>
          <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
        </div>
      </section>`,
    };
  }

  if (moduloId === 'oido_matematico') {
    const missions = getOidoMissions(curso, locale);
    const m = missions.find((x) => x.numero === missionNumber) || missions[0];
    if (!m) return null;
    const gen = createOidoChallengeGenerator(m);
    const challenges = gen.generateSession({
      count: exercisesCount,
      seedOffset,
      scaffoldingLevel: 2,
    });
    const answers: AnswerKeyEntry[] = [];
    let lastScript = '';
    const cardsHtml = challenges
      .map((ch, idx) => {
        const p = ch.payload;
        const q = p.pregunta;
        const ans = q.opciones[q.correctaIndex] || '';
        answers.push({
          exerciseNumber: idx + 1,
          answer: ans,
          explanation: q.explicacion || ch.explicacionCpa,
        });
        const showFullScript = p.guionAudio && p.guionAudio !== lastScript;
        lastScript = p.guionAudio;
        const chipsHtml = p.pistasBlocNotas
          .map((chip) => `<span class="note-chip">${esc(chip)}</span>`)
          .join('');
        return `<article class="exercise-card">
          <div class="exercise-head">
            <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
            <span class="ex-title">${esc(p.tituloCaso)}</span>
            <span class="ex-tag">${esc(p.tematica)}</span>
          </div>
          ${
            showFullScript
              ? `<div class="audio-script-box">
                  <div class="micro-label">${esc(labels.readAloudLabel)}</div>
                  <p class="audio-script-text">«${esc(p.guionAudio)}»</p>
                </div>`
              : ''
          }
          ${
            chipsHtml
              ? `<div class="notes-row"><span class="micro-label">${esc(labels.notesKeywordsLabel)}</span> ${chipsHtml}</div>`
              : ''
          }
          <p class="ex-statement">${esc(q.enunciado)}</p>
          ${renderCpaPrintVisual(ch.cpaScaffold, locale)}
          ${renderMcqOptionsHtml(q.opciones, labels)}
          <div class="work-area">
            <div class="work-label">${esc(labels.workAreaLabel)}</div>
            ${renderGraphPaperSvg(true)}
          </div>
          <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span></div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section">
        <div class="mission-header" style="border-color:${accentHex};">
          <div class="mission-header-top">
            <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
            <h3 class="mission-title">${esc(m.titulo)}</h3>
            <span class="mission-sub">${esc(m.tematica)}</span>
          </div>
          <div class="tip-box">
            <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.pistasBlocNotas.join(' · '))}
          </div>
        </div>
        ${cardsHtml}
        <div class="mission-footer">
          <span>${esc(labels.selfAssessLabel)}</span>
          <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
        </div>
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
    const cardsHtml = challenges
      .map((ch, idx) => {
        const r = ch.payload.reto;
        const ans = r.opciones[r.correctaIndex] || '';
        answers.push({
          exerciseNumber: idx + 1,
          answer: ans,
          explanation: r.explicacion || ch.explicacionCpa,
        });
        return `<article class="exercise-card">
          <div class="exercise-head">
            <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
            <span class="ex-title">${esc(m.bloqueCurricular)}</span>
          </div>
          <p class="ex-statement">${esc(r.enunciado)}</p>
          ${renderCpaPrintVisual(ch.cpaScaffold, locale)}
          ${renderMcqOptionsHtml(r.opciones, labels)}
          <div class="work-area">
            <div class="work-label">${esc(labels.workAreaLabel)}</div>
            ${renderGraphPaperSvg(true)}
          </div>
          <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span></div>
        </article>`;
      })
      .join('');

    return {
      missionNumber: m.numero,
      missionTitle: m.titulo,
      exercisesCount: challenges.length,
      answers,
      html: `<section class="mission-section">
        <div class="mission-header" style="border-color:${accentHex};">
          <div class="mission-header-top">
            <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
            <h3 class="mission-title">${esc(m.titulo)}</h3>
            <span class="mission-sub">${esc(m.bloqueCurricular)}</span>
          </div>
          <div class="tip-box">
            <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.capsulaCpa.ideaClave)}
          </div>
        </div>
        ${cardsHtml}
        <div class="mission-footer">
          <span>${esc(labels.selfAssessLabel)}</span>
          <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
        </div>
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
      answers.push({
        exerciseNumber: idx + 1,
        answer: `${verdictText} — ${justText}`,
        explanation: caso.explicacionExperta || ch.explicacionCpa,
      });
      return `<article class="exercise-card">
        <div class="exercise-head">
          <span class="ex-num" style="background:${accentHex};">${idx + 1}</span>
          <span class="ex-title">${esc(caso.titulo)}</span>
        </div>
        <p class="ex-statement">${esc(caso.textoCaso)}</p>
        ${renderCpaPrintVisual(ch.cpaScaffold, locale)}
        <div class="verdict-row">
          <span class="verdict-box">☐ ${esc(labels.verdictPossible)}</span>
          <span class="verdict-box">☐ ${esc(labels.verdictImpossible)}</span>
        </div>
        ${renderMcqOptionsHtml(caso.justificacionOpciones, labels)}
        <div class="work-area">
          <div class="work-label">${esc(labels.workAreaLabel)}</div>
          ${renderGraphPaperSvg(true)}
        </div>
        <div class="solution-line"><strong>${esc(labels.solutionLabel)}</strong><span class="write-line"></span></div>
      </article>`;
    })
    .join('');

  return {
    missionNumber: m.numero,
    missionTitle: m.titulo,
    exercisesCount: challenges.length,
    answers,
    html: `<section class="mission-section">
      <div class="mission-header" style="border-color:${accentHex};">
        <div class="mission-header-top">
          <span class="mission-badge" style="background:${accentHex};">${esc(labels.missionWord)} ${m.numero}</span>
          <h3 class="mission-title">${esc(m.titulo)}</h3>
        </div>
        <div class="tip-box">
          <strong>${esc(labels.rememberTip)}:</strong> ${esc(m.explicacionExperta)}
        </div>
      </div>
      ${cardsHtml}
      <div class="mission-footer">
        <span>${esc(labels.selfAssessLabel)}</span>
        <span class="stars-row">${renderStarSvg()} ${renderStarSvg()} ${renderStarSvg()}</span>
      </div>
    </section>`,
  };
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
  authorizedModules: ModuloMatematicasId[];
  locale: SupportedLocale;
}): WorkbookStats {
  const norm = normalizeCursoPrimaria(config.curso);
  const auth = getAuthorizedMathModules(config.authorizedModules);
  let modulesCount = 0;
  let missionsCount = 0;

  if (auth.length === 0) {
    return { modulesCount: 0, missionsCount: 0, exercisesCount: 0, estimatedPages: 0 };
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

  const exercisesCount = missionsCount * config.exercisesPerMission;
  const contentPages = Math.max(1, Math.ceil(exercisesCount / 2.6));
  const coverPages = config.includeCover ? 1 : 0;
  const answerPages = config.includeAnswerKey ? Math.max(1, Math.ceil(exercisesCount / 18)) : 0;
  return {
    modulesCount,
    missionsCount,
    exercisesCount,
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
  const labels = WORKBOOK_LABELS[locale] || WORKBOOK_LABELS.es;
  const modulesMeta = getMathModulesMeta(locale);

  const authorized = getAuthorizedMathModules(config.authorizedModules);
  const targetModules: ModuloMatematicasId[] =
    config.scope === 'curso_completo'
      ? authorized
      : [authorized.includes(config.moduloId) ? config.moduloId : authorized[0]].filter(Boolean);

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
          (config.seedOffset ?? 7) + modIdx * 101 + optIdx * 17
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
    const scopeLabel =
      config.scope === 'mision' && renderedModules[0]?.missions[0]
        ? `${renderedModules[0].modTitle} · ${labels.missionWord} ${renderedModules[0].missions[0].missionNumber}`
        : config.scope === 'modulo' && renderedModules[0]
        ? renderedModules[0].modTitle
        : cursoLabel;
    const documentTitle = `${labels.brandTitle} — ${labels.adventureTitle} (${scopeLabel})`;

    const indexChecklistHtml = renderedModules
      .map(
        (mod) => `<div class="cover-index-group">
          <div class="cover-index-mod" style="color:${mod.accentHex};">${esc(mod.modTitle)}</div>
          <div class="cover-index-items">
            ${mod.missions
              .map(
                (m) => `<div class="cover-index-item"><span class="check-sq">☐</span><span>${esc(labels.missionWord)} ${m.missionNumber}: ${esc(m.missionTitle)}</span></div>`
              )
              .join('')}
          </div>
        </div>`
      )
      .join('');

    const coverHtml = config.includeCover
      ? `<section class="cover-page">
          <div class="cover-top-bar">
            <span class="cover-brand">${esc(labels.brandTitle)}</span>
            <span class="cover-course-badge">${esc(cursoLabel)}</span>
          </div>
          <div class="cover-hero">
            <h1 class="cover-title">${esc(labels.adventureTitle)}</h1>
            <p class="cover-subtitle">${esc(labels.subtitleCourse)}</p>
            <p class="cover-tagline">${esc(labels.coverTagline)}</p>
          </div>
          <div class="cover-art">
            ${renderCoverIllustrationSvg()}
          </div>
          <div class="cover-fields">
            <div class="cover-field"><span class="field-label">${esc(labels.fieldStudent)}:</span><span class="field-line">${esc(config.studentName || '')}</span></div>
            <div class="cover-field"><span class="field-label">${esc(labels.fieldClass)}:</span><span class="field-line">${esc(config.classroomName ? `${cursoLabel} · ${config.classroomName}` : cursoLabel)}</span></div>
            <div class="cover-field"><span class="field-label">${esc(labels.fieldSchool)}:</span><span class="field-line">${esc(config.schoolName || '')}</span></div>
            <div class="cover-field"><span class="field-label">${esc(labels.fieldDate)}:</span><span class="field-line"></span></div>
          </div>
          <div class="cover-index">
            <div class="cover-index-title">${esc(labels.indexHeading)}</div>
            <div class="cover-index-hint">${esc(labels.indexHint)}</div>
            <div class="cover-index-grid">${indexChecklistHtml}</div>
          </div>
        </section>`
      : '';

    const modulesBodyHtml = renderedModules
      .map(
        (mod, idx) => `<div class="module-block ${idx > 0 ? 'module-break' : ''}">
          <div class="module-banner" style="border-color:${mod.accentHex};">
            <div class="module-banner-tag" style="color:${mod.accentHex};">${esc(labels.moduleWord)} · ${esc(cursoLabel)}</div>
            <h2 class="module-banner-title">${esc(mod.modTitle)}</h2>
            <p class="module-banner-desc">${esc(mod.modDesc)}</p>
          </div>
          ${mod.missions.map((m) => m.html).join('')}
        </div>`
      )
      .join('');

    const answerKeyHtml = config.includeAnswerKey
      ? `<section class="answer-key-section">
          <div class="answer-key-header">
            <h2>${esc(labels.answerKeyTitle)}</h2>
            <p>${esc(labels.answerKeySubtitle)} · ${esc(cursoLabel)}</p>
          </div>
          <div class="answer-key-grid">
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
                              (a) => `<li><strong>${esc(a.answer)}</strong> — <span>${esc(a.explanation)}</span></li>`
                            )
                            .join('')}
                        </ol>
                      </div>`
                    )
                    .join('')}
                </div>`
              )
              .join('')}
          </div>
        </section>`
      : '';

    const stats: WorkbookStats = {
      modulesCount: renderedModules.length,
      missionsCount: totalMissions,
      exercisesCount: totalExercises,
      estimatedPages:
        (config.includeCover ? 1 : 0) +
        Math.max(1, Math.ceil(totalExercises / 2.6)) +
        (config.includeAnswerKey ? Math.max(1, Math.ceil(totalExercises / 18)) : 0),
    };

    const buildHtmlDoc = (withToolbar: boolean): string => {
      const htmlLang = LOCALE_BCP47[locale] || 'es-ES';
      const toolbarMarkup = withToolbar
        ? `<div class="print-toolbar no-print">
            <div class="toolbar-info">
              <strong>${esc(documentTitle)}</strong>
              <span>${esc(labels.toolbarHint)}</span>
            </div>
            <button type="button" class="toolbar-btn" onclick="window.print()">${esc(labels.toolbarPrintBtn)}</button>
          </div>`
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
      margin: 15mm 14mm 17mm 14mm;
      @top-right {
        content: "${esc(labels.brandTitle)} · ${esc(cursoLabel)}";
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 8.5pt;
        font-weight: 600;
        color: #64748b;
      }
      @bottom-center {
        content: "${esc(labels.pageWord)} " counter(page) " ${esc(labels.ofWord)} " counter(pages);
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
        font-size: 9pt;
        font-weight: 700;
        color: #475569;
      }
    }
    @page :first {
      @top-right { content: normal; }
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: ${withToolbar ? '#e2e8f0' : '#ffffff'};
      color: #0f172a;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 10.5pt;
      line-height: 1.45;
    }
    .sheet-root {
      max-width: 210mm;
      margin: ${withToolbar ? '14px auto 32px auto' : '0 auto'};
      background: #ffffff;
      padding: ${withToolbar ? '15mm 14mm' : '0'};
      ${withToolbar ? 'box-shadow: 0 10px 30px rgba(15,23,42,0.14); border-radius: 8px;' : ''}
    }
    .print-toolbar {
      max-width: 210mm;
      margin: 14px auto 0 auto;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .toolbar-info strong {
      display: block;
      font-family: 'Fredoka', sans-serif;
      font-size: 14px;
    }
    .toolbar-info span {
      font-size: 12px;
      color: #cbd5e1;
    }
    .toolbar-btn {
      background: #10b981;
      color: #022c22;
      border: none;
      padding: 9px 16px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
      white-space: nowrap;
    }
    /* PORTADA */
    .cover-page {
      break-after: page;
      page-break-after: always;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-bottom: 6mm;
    }
    .cover-top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 8px;
    }
    .cover-brand {
      font-family: 'Fredoka', sans-serif;
      font-weight: 700;
      font-size: 13pt;
      letter-spacing: 0.04em;
      color: #0f172a;
    }
    .cover-course-badge {
      font-weight: 800;
      font-size: 11pt;
      padding: 4px 12px;
      border: 1.5px solid #0f172a;
      border-radius: 6px;
      background: #fef3c7;
      color: #0f172a;
    }
    .cover-hero {
      text-align: center;
      padding: 6px 0 2px 0;
    }
    .cover-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 24pt;
      line-height: 1.15;
      margin: 0 0 6px 0;
      color: #0f172a;
    }
    .cover-subtitle {
      font-size: 11pt;
      font-weight: 600;
      color: #334155;
      margin: 0 0 4px 0;
    }
    .cover-tagline {
      font-size: 9.5pt;
      color: #64748b;
      margin: 0;
    }
    .cover-fields {
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 14px;
      background: #f8fafc;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px 18px;
    }
    .cover-field {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 10pt;
    }
    .field-label {
      font-weight: 700;
      color: #334155;
      white-space: nowrap;
    }
    .field-line {
      flex: 1;
      border-bottom: 1.4px solid #64748b;
      min-height: 16px;
      font-weight: 700;
      color: #0f172a;
      padding-left: 4px;
    }
    .cover-index {
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 14px;
    }
    .cover-index-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 12pt;
      font-weight: 700;
      margin-bottom: 2px;
    }
    .cover-index-hint {
      font-size: 9pt;
      color: #64748b;
      margin-bottom: 8px;
    }
    .cover-index-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 14px;
    }
    .cover-index-mod {
      font-weight: 800;
      font-size: 9.5pt;
      margin-bottom: 3px;
    }
    .cover-index-item {
      display: flex;
      align-items: flex-start;
      gap: 5px;
      font-size: 8.5pt;
      color: #334155;
      line-height: 1.3;
      margin-bottom: 2px;
    }
    .check-sq {
      font-size: 9.5pt;
      line-height: 1.1;
    }
    /* MÓDULOS Y MISIONES */
    .module-break {
      break-before: page;
      page-break-before: always;
    }
    .module-banner {
      border: 1.5px solid #334155;
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 12px;
      background: #f8fafc;
      break-after: avoid;
      page-break-after: avoid;
    }
    .module-banner-tag {
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .module-banner-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 16pt;
      margin: 2px 0 3px 0;
      color: #0f172a;
    }
    .module-banner-desc {
      font-size: 9.5pt;
      color: #475569;
      margin: 0;
    }
    .mission-section {
      margin-bottom: 14px;
    }
    .mission-header {
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      padding: 9px 12px;
      margin-bottom: 10px;
      background: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
      break-after: avoid;
      page-break-after: avoid;
    }
    .mission-header-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }
    .mission-badge {
      color: #ffffff;
      font-size: 8.5pt;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 5px;
      text-transform: uppercase;
    }
    .mission-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 12.5pt;
      margin: 0;
      color: #0f172a;
    }
    .mission-sub {
      font-size: 9pt;
      color: #64748b;
      font-weight: 600;
    }
    .tip-box {
      background: #fffbeb;
      border: 1px solid #fcd34d;
      border-radius: 6px;
      padding: 6px 9px;
      font-size: 9pt;
      color: #78350f;
    }
    /* TARJETA DE EJERCICIO */
    .exercise-card {
      border: 1.3px solid #cbd5e1;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 10px;
      background: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .exercise-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }
    .ex-num {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      color: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 10pt;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .ex-title {
      font-weight: 800;
      font-size: 10pt;
      color: #1e293b;
    }
    .ex-tag {
      margin-left: auto;
      font-size: 8.5pt;
      color: #64748b;
      font-weight: 600;
    }
    .ex-statement {
      font-size: 10.5pt;
      font-weight: 600;
      color: #0f172a;
      margin: 0 0 8px 0;
    }
    .ideal-strip {
      font-size: 8.5pt;
      font-weight: 700;
      color: #3730a3;
      background: #eef2ff;
      border: 1px solid #c7d2fe;
      border-radius: 6px;
      padding: 4px 8px;
      margin-bottom: 8px;
    }
    .audio-script-box {
      background: #f5f3ff;
      border: 1px solid #ddd6fe;
      border-radius: 7px;
      padding: 6px 9px;
      margin-bottom: 7px;
    }
    .audio-script-text {
      margin: 2px 0 0 0;
      font-size: 9.5pt;
      font-style: italic;
      color: #2e1065;
    }
    .notes-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      margin-bottom: 7px;
    }
    .note-chip {
      font-size: 8.5pt;
      font-weight: 700;
      padding: 2px 7px;
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      background: #f8fafc;
    }
    .visual-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 7px 10px;
      margin-bottom: 8px;
    }
    .visual-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .micro-label {
      font-size: 8.5pt;
      font-weight: 700;
      color: #475569;
    }
    .micro-meta {
      font-size: 9pt;
      color: #1e293b;
    }
    .tile-chip, .card-chip, .op-badge, .meta-kv, .highlight-token {
      display: inline-block;
      padding: 2px 7px;
      border: 1px solid #94a3b8;
      border-radius: 5px;
      background: #ffffff;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 9.5pt;
    }
    .highlight-token {
      background: #fef3c7;
      border-color: #d97706;
    }
    .flash-expr {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 13pt;
      font-weight: 700;
      color: #0f172a;
    }
    .sudoku-table {
      border-collapse: collapse;
      margin-top: 4px;
    }
    .sudoku-table td {
      width: 24px;
      height: 24px;
      border: 1px solid #334155;
      text-align: center;
      font-family: 'IBM Plex Mono', monospace;
      font-weight: 700;
      font-size: 9.5pt;
    }
    .sudoku-table td.sudoku-target {
      background: #fef3c7;
      color: #b45309;
      border: 2px solid #b45309;
    }
    .verdict-row {
      display: flex;
      gap: 14px;
      margin-bottom: 7px;
    }
    .verdict-box {
      padding: 4px 10px;
      border: 1.3px solid #475569;
      border-radius: 6px;
      font-weight: 800;
      font-size: 9pt;
    }
    .mcq-wrap {
      margin-bottom: 7px;
    }
    .mcq-title {
      font-size: 8.5pt;
      font-weight: 700;
      color: #475569;
      margin-bottom: 4px;
    }
    .mcq-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 5px 12px;
    }
    .mcq-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 9.5pt;
      color: #0f172a;
    }
    .mcq-circle {
      width: 18px;
      height: 18px;
      border-radius: 999px;
      border: 1.4px solid #334155;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 8.5pt;
      font-weight: 800;
      flex-shrink: 0;
    }
    .work-area {
      margin-bottom: 7px;
    }
    .work-label {
      font-size: 8pt;
      font-weight: 700;
      color: #64748b;
      margin-bottom: 3px;
    }
    .solution-line {
      display: flex;
      align-items: baseline;
      gap: 8px;
      background: #fffbeb;
      border: 1.2px solid #fbbf24;
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 9.5pt;
    }
    .write-line {
      flex: 1;
      border-bottom: 1.3px dashed #78350f;
      min-height: 15px;
    }
    .unit-hint {
      font-weight: 700;
      color: #475569;
      font-size: 9pt;
    }
    .mission-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
      padding: 6px 10px;
      border-top: 1px dashed #cbd5e1;
      font-size: 9.5pt;
      font-weight: 700;
      color: #334155;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .stars-row {
      display: inline-flex;
      gap: 6px;
      align-items: center;
    }
    /* SOLUCIONARIO */
    .answer-key-section {
      break-before: page;
      page-break-before: always;
    }
    .answer-key-header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 6px;
      margin-bottom: 10px;
    }
    .answer-key-header h2 {
      font-family: 'Fredoka', sans-serif;
      font-size: 16pt;
      margin: 0;
    }
    .answer-key-header p {
      margin: 2px 0 0 0;
      font-size: 9.5pt;
      color: #475569;
    }
    .ak-module {
      margin-bottom: 10px;
    }
    .ak-mod-title {
      font-family: 'Fredoka', sans-serif;
      font-size: 11.5pt;
      font-weight: 700;
      border-bottom: 1.5px solid;
      padding-bottom: 2px;
      margin-bottom: 6px;
    }
    .ak-mission {
      margin-bottom: 7px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .ak-mission-title {
      font-weight: 800;
      font-size: 9.5pt;
      color: #0f172a;
      margin-bottom: 2px;
    }
    .ak-list {
      margin: 0 0 0 18px;
      padding: 0;
      font-size: 8.8pt;
      color: #334155;
    }
    .ak-list li {
      margin-bottom: 2px;
    }
    @media print {
      html, body {
        background: #ffffff !important;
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
<body>
  ${toolbarMarkup}
  <main class="sheet-root">
    ${coverHtml}
    ${modulesBodyHtml}
    ${answerKeyHtml}
  </main>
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
