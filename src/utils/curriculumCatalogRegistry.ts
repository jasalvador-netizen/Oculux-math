import type { CurriculumProposal } from '../types/assessment';
import {
  CURATED_LOGIC_CHALLENGES,
  type LogicVisualChallenge,
} from '../data/math/logicVisualData';
import { getGimnasioSteps } from '../data/math/gimnasioCatalog';
import {
  getDetectiveMissions,
  getFlashMissions,
  getMaestroMissions,
  getOidoMissions,
  getSalonMissions,
  normalizeCursoPrimaria,
  type CursoPrimaria,
} from '../data/math';
import { buildStaticIdealMissions } from '../data/math/idealThemes';
import type { SupportedLocale } from '../i18n/types';
import type {
  ActivityLanguagePatchesMap,
  ActivityLocalePatch,
  ResponseFormatPayload,
  SupportedLang,
} from '../data/math/types';
import {
  extractMathOverlayPatch,
  isProposalApproved,
  normalizeAttachedWorkModel,
  normalizeCursoKey,
  type MathQuestionOverlayPatch,
} from './curriculumOverlayHelper';
import type { AttachedWorkModel } from '../data/math/workModels';

export type MathProposalModuleId =
  | 'gimnasio'
  | 'curriculo_maestro'
  | 'juegos_logica'
  | 'manipulativos_cpa'
  | 'oido_maestro';

export type MathProposalDifficulty = 'inicial' | 'intermedio' | 'avanzado';

export type MathLaunchTabId =
  | 'gimnasio'
  | 'eleva'
  | 'estrategias'
  | 'subo_nivel'
  | 'oido_maestro'
  | 'detective'
  | 'taquitoscopio';

export interface MathProposalModuleMeta {
  id: MathProposalModuleId;
  nombre: string;
  nombreCorto: string;
  descripcion: string;
  targetTab: MathLaunchTabId;
  accentVar: '--primary' | '--secondary' | '--accent';
  fuentes: string;
}

export const MODULOS_MATEMATICAS_PROPUESTAS: MathProposalModuleMeta[] = [
  {
    id: 'gimnasio',
    nombre: 'Gimnasio Adaptativo (Misión 0)',
    nombreCorto: 'Gimnasio (M0)',
    descripcion: 'Los 8 escalones progresivos de cálculo y numeración con apoyo CPA.',
    targetTab: 'gimnasio',
    accentVar: '--primary',
    fuentes: 'GimnasioView · gimnasioCatalog.ts',
  },
  {
    id: 'curriculo_maestro',
    nombre: 'Currículo, Temas Ideales y Maestro',
    nombreCorto: 'Currículo y Maestro',
    descripcion: 'Maestro del Número, Laboratorio IDEAL y Flash Numérico de 1.º a 6.º.',
    targetTab: 'subo_nivel',
    accentVar: '--secondary',
    fuentes: 'maestroCatalog.ts · idealThemes.ts · grade1–6.ts',
  },
  {
    id: 'juegos_logica',
    nombre: 'Juegos del Salón y Lógica',
    nombreCorto: 'Juegos y Lógica',
    descripcion: 'Cartas, El 99, Cierra la Caja, Tangram, Sudokus, Clasificación y Conjuntos.',
    targetTab: 'eleva',
    accentVar: '--primary',
    fuentes: 'CardGamesArena · El99 · ShutTheBox · Tangram · LogicVisual',
  },
  {
    id: 'manipulativos_cpa',
    nombre: 'Manipulativos CPA',
    nombreCorto: 'Manipulativos CPA',
    descripcion: 'Bancos Base 10, Recta Numérica, Espacio y Geometría, y casos de verificación.',
    targetTab: 'detective',
    accentVar: '--secondary',
    fuentes: 'Base10Workbench · NumberLineWorkbench · GeometrySpaceWorkbench',
  },
  {
    id: 'oido_maestro',
    nombre: 'Oído Maestro (Matemático)',
    nombreCorto: 'Oído Maestro',
    descripcion: 'Retos de comprensión auditiva matemática con pistas de bloc de notas.',
    targetTab: 'oido_maestro',
    accentVar: '--primary',
    fuentes: 'OidoMaestroView · oidoMatematico (grade1–6.ts)',
  },
];

export interface MathActivityCatalogItem {
  id: string;
  moduloId: MathProposalModuleId;
  moduloNombre: string;
  componenteLabel: string;
  targetTab: MathLaunchTabId;
  titulo: string;
  subtitulo: string;
  curso: CursoPrimaria;
  nivel: string;
  competenciaLomloe: string;
  enunciadoOriginal: string;
  opcionesOriginales: string[];
  correctaIndexOriginal: number;
  pistasOriginales: string[];
  explicacionOriginal: string;
  dificultadOriginal: MathProposalDifficulty;
  notasPedagogicasOriginales: string;
  tipologia: string;
  proposalModuloKey: CurriculumProposal['modulo'];
  grupoCategoria: string;
  isCustomNew?: boolean;
  workModel?: AttachedWorkModel | null;
  /** Optional raw reference when editing a Logic Visual challenge */
  logicChallenge?: LogicVisualChallenge;
}

export interface ActivityProposalPayload {
  title: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  responseFormat?: ResponseFormatPayload;
  hint: string;
  explanation: string;
  dificultad: MathProposalDifficulty;
  locale: 'es' | 'ca' | 'eu' | 'gl';
  notasPedagogicas: string;
  workModel?: AttachedWorkModel | null;
  // Aliases for convenience
  enunciado: string;
  pistas: string[];
}

const MAESTRO_TOPIC_LOMLOE: Record<string, string> = {
  numeracion: 'CE.MAT.1 · Sentido numérico',
  calculo: 'CE.MAT.2 · Cálculo flexible',
  fracciones: 'CE.MAT.1 · Fracciones y decimales',
  tiempo: 'CE.MAT.3 · Magnitudes y tiempo',
  longitud_masa_capacidad: 'CE.MAT.3 · Medida y unidades',
  geometria: 'CE.MAT.4 · Sentido espacial',
};

const SALON_MECANICA_META: Record<
  string,
  { component: string; lomloe: string; diff: MathProposalDifficulty }
> = {
  shut_the_box: {
    component: 'ShutTheBoxGame',
    lomloe: 'CE.MAT.2 · Cálculo mental',
    diff: 'inicial',
  },
  el_99: {
    component: 'El99CardGame',
    lomloe: 'CE.MAT.2 · Estrategia numérica',
    diff: 'intermedio',
  },
  sudoku_magico: {
    component: 'SudokuMagicSquareGame',
    lomloe: 'CE.MAT.5 · Razonamiento lógico',
    diff: 'avanzado',
  },
  tangram: {
    component: 'TangramGame',
    lomloe: 'CE.MAT.4 · Geometría espacial',
    diff: 'intermedio',
  },
  clasificacion_orden: {
    component: 'ClassifyOrderGame',
    lomloe: 'CE.MAT.1 · Orden y clasificación',
    diff: 'inicial',
  },
};

function getGradeNum(curso: string): number {
  const m = (curso || '').match(/[1-6]/);
  return m ? parseInt(m[0], 10) : 2;
}

function getCycleForGrade(grade: number): 1 | 2 | 3 {
  if (grade <= 2) return 1;
  if (grade <= 4) return 2;
  return 3;
}

function difficultyFromStep(n: number, total: number): MathProposalDifficulty {
  const ratio = n / Math.max(1, total);
  if (ratio <= 0.35) return 'inicial';
  if (ratio <= 0.72) return 'intermedio';
  return 'avanzado';
}

function buildGimnasioItems(
  curso: CursoPrimaria,
  locale: SupportedLocale
): MathActivityCatalogItem[] {
  const steps = getGimnasioSteps(curso, locale);
  return steps.map((step) => ({
    id: `gim_${step.id}`,
    moduloId: 'gimnasio',
    moduloNombre: 'Gimnasio Adaptativo (Misión 0)',
    componenteLabel: `GimnasioView · ${step.manipulativo.replace(/_/g, ' ')}`,
    targetTab: 'gimnasio',
    titulo: `Escalón ${step.escalon}: ${step.titulo}`,
    subtitulo: step.subtitulo,
    curso,
    nivel: `Escalón ${step.escalon} de ${steps.length}`,
    competenciaLomloe: step.competenciaLomloe,
    enunciadoOriginal: step.subtitulo,
    opcionesOriginales: [],
    correctaIndexOriginal: 0,
    pistasOriginales: [step.pistaCpa].filter(Boolean),
    explicacionOriginal: step.pistaCpa || '',
    dificultadOriginal: difficultyFromStep(step.escalon, steps.length),
    notasPedagogicasOriginales: `Recurso manipulativo principal: ${step.manipulativo.replace(/_/g, ' ')}. Ciclo ${step.ciclo}.`,
    tipologia: 'gimnasio_escalon',
    proposalModuloKey: 'gimnasio',
    grupoCategoria: 'gimnasio_mision_0',
  }));
}

function buildCurriculoMaestroItems(
  curso: CursoPrimaria,
  locale: SupportedLocale
): MathActivityCatalogItem[] {
  const items: MathActivityCatalogItem[] = [];

  // Maestro del Número
  const maestroMissions = getMaestroMissions(curso, locale);
  maestroMissions.forEach((m) => {
    const firstReto = m.retos[0];
    items.push({
      id: `maestro_${m.id}`,
      moduloId: 'curriculo_maestro',
      moduloNombre: 'Currículo, Temas Ideales y Maestro',
      componenteLabel: 'Maestro del Número',
      targetTab: 'subo_nivel',
      titulo: m.titulo,
      subtitulo: m.capsulaCpa.ideaClave,
      curso,
      nivel: `Misión ${m.numero} · ${m.bloqueCurricular}`,
      competenciaLomloe: MAESTRO_TOPIC_LOMLOE[m.topic] || 'CE.MAT.1 · Sentido numérico',
      enunciadoOriginal: firstReto?.enunciado || m.capsulaCpa.consignaExploracion,
      opcionesOriginales: firstReto?.opciones ? [...firstReto.opciones] : [],
      correctaIndexOriginal: firstReto?.correctaIndex ?? 0,
      pistasOriginales: [
        m.capsulaCpa.ideaClave,
        m.capsulaCpa.consignaExploracion,
      ].filter(Boolean),
      explicacionOriginal: firstReto?.explicacion || m.capsulaCpa.ideaClave,
      dificultadOriginal: difficultyFromStep(m.numero, maestroMissions.length),
      notasPedagogicasOriginales: `Cápsula CPA "${m.capsulaCpa.titulo}" con ${m.retos.length} retos escalonados.`,
      tipologia: 'maestro_capsula',
      proposalModuloKey: 'curriculo_maestro',
      grupoCategoria: 'maestro_numero',
    });
  });

  // Temas Ideales / Laboratorio IDEAL
  const idealLocale = (['es', 'eu', 'ca', 'gl'].includes(locale) ? locale : 'es') as
    | 'es'
    | 'eu'
    | 'ca'
    | 'gl';
  const idealMissions = buildStaticIdealMissions(curso, idealLocale);
  idealMissions.forEach((m) => {
    const diff: MathProposalDifficulty =
      m.nivelEtiqueta === 'repaso' || m.nivelEtiqueta === 'inicial'
        ? 'inicial'
        : m.nivelEtiqueta === 'intermedio'
        ? 'intermedio'
        : 'avanzado';
    items.push({
      id: `ideal_${m.id}`,
      moduloId: 'curriculo_maestro',
      moduloNombre: 'Currículo, Temas Ideales y Maestro',
      componenteLabel: 'Laboratorio IDEAL',
      targetTab: 'estrategias',
      titulo: m.titulo,
      subtitulo: m.teaser || m.contexto,
      curso,
      nivel: `Tema ${m.numero} · ${m.nivelEtiqueta}`,
      competenciaLomloe: 'CE.MAT.2 · Resolución de problemas',
      enunciadoOriginal: m.enunciado,
      opcionesOriginales: m.operacionOpciones ? [...m.operacionOpciones] : [],
      correctaIndexOriginal: m.operacionCorrectaIndex ?? 0,
      pistasOriginales: [m.alertaPalabraClave, m.preguntaVerificacion].filter(
        (x): x is string => Boolean(x)
      ),
      explicacionOriginal: m.alertaPalabraClave || '',
      dificultadOriginal: diff,
      notasPedagogicasOriginales: `Entorno: ${m.entorno}. Esquema visual: ${m.esquemaCorrecto.replace(/_/g, ' ')}.`,
      tipologia: 'tema_ideal',
      proposalModuloKey: 'curriculo_maestro',
      grupoCategoria: 'temas_ideales',
    });
  });

  // Flash Numérico
  const flashMissions = getFlashMissions(curso, locale);
  flashMissions.forEach((m) => {
    const firstItem = m.items[0];
    items.push({
      id: `flash_${m.id}`,
      moduloId: 'curriculo_maestro',
      moduloNombre: 'Currículo, Temas Ideales y Maestro',
      componenteLabel: 'Flash Numérico',
      targetTab: 'taquitoscopio',
      titulo: m.titulo,
      subtitulo: m.objetivoCurricular,
      curso,
      nivel: `Reto ${m.numero} · ${(m.exposicionDefaultMs / 1000).toFixed(1)} s`,
      competenciaLomloe: 'CE.MAT.1 · Subitización y cálculo',
      enunciadoOriginal: firstItem?.consigna || m.objetivoCurricular,
      opcionesOriginales: firstItem?.opciones ? [...firstItem.opciones] : [],
      correctaIndexOriginal: firstItem?.correctaIndex ?? 0,
      pistasOriginales: [m.objetivoCurricular].filter(Boolean),
      explicacionOriginal: firstItem?.explicacion || m.objetivoCurricular,
      dificultadOriginal: difficultyFromStep(m.numero, flashMissions.length),
      notasPedagogicasOriginales: `Categoría: ${m.categoria.replace(/_/g, ' ')}. ${m.items.length} estímulos por sesión.`,
      tipologia: 'flash_numerico',
      proposalModuloKey: 'curriculo_maestro',
      grupoCategoria: 'flash_numerico',
    });
  });

  return items;
}

function buildJuegosLogicaItems(
  curso: CursoPrimaria,
  locale: SupportedLocale
): MathActivityCatalogItem[] {
  const items: MathActivityCatalogItem[] = [];
  const grade = getGradeNum(curso);
  const cycle = getCycleForGrade(grade);

  // CardGamesArena
  const cardModes: {
    key: string;
    title: string;
    subtitle: string;
    prompt: string;
    options: string[];
    correctIndex: number;
    hints: string[];
    explanation: string;
    diff: MathProposalDifficulty;
    lomloe: string;
  }[] = [
    {
      key: 'suma_objetivo',
      title: 'Baraja: Suma Objetivo',
      subtitle: 'Combina cartas rojas y negras para alcanzar el valor diana.',
      prompt: '¿Qué pareja de cartas suma exactamente 10?',
      options: ['6 y 4', '5 y 3', '7 y 4'],
      correctIndex: 0,
      hints: ['Busca parejas que completen la decena exacta.'],
      explanation: '6 + 4 = 10; son amigos del 10.',
      diff: grade <= 2 ? 'inicial' : 'intermedio',
      lomloe: 'CE.MAT.2 · Cálculo mental',
    },
    {
      key: 'series',
      title: 'Baraja: Series y Patrones',
      subtitle: 'Descubre la regla que ordena la secuencia de naipes.',
      prompt: 'En la serie 2, 5, 8, ___, ¿qué carta continúa el patrón?',
      options: ['10', '11', '12'],
      correctIndex: 1,
      hints: ['Cuenta el salto constante entre dos cartas seguidas.'],
      explanation: 'La serie suma +3 cada vez: 8 + 3 = 11.',
      diff: 'intermedio',
      lomloe: 'CE.MAT.5 · Patrones numéricos',
    },
    {
      key: 'probabilidad',
      title: 'Baraja: Probabilidad (Rojas vs. Negras)',
      subtitle: 'Calcula sucesos con corazones (♥), diamantes (♦), picas (♠) y tréboles (♣).',
      prompt: 'En una baraja completa de 52 cartas, ¿qué probabilidad hay de sacar una carta roja (♥ o ♦)?',
      options: ['1 de cada 4', 'La mitad (26 de 52)', '3 de cada 4'],
      correctIndex: 1,
      hints: ['Corazones y diamantes son rojas; picas y tréboles son negras.'],
      explanation: 'Hay 26 cartas rojas y 26 cartas negras: la probabilidad es 1/2 (50 %).',
      diff: grade >= 4 ? 'avanzado' : 'intermedio',
      lomloe: 'CE.MAT.6 · Azar y probabilidad',
    },
    {
      key: 'enteros',
      title: 'Baraja: Enteros y Saldo',
      subtitle: 'Usa cartas rojas y negras para equilibrar cantidades positivas y negativas.',
      prompt: 'Si tienes +7 y añades una carta de −5, ¿cuál es el saldo final?',
      options: ['+2', '−2', '+12'],
      correctIndex: 0,
      hints: ['Resta el valor menor al mayor y conserva el signo del mayor.'],
      explanation: '+7 + (−5) = +2.',
      diff: 'avanzado',
      lomloe: 'CE.MAT.1 · Números enteros',
    },
  ];
  cardModes.forEach((mode) => {
    items.push({
      id: `cards_arena_${mode.key}`,
      moduloId: 'juegos_logica',
      moduloNombre: 'Juegos del Salón y Lógica',
      componenteLabel: 'CardGamesArena',
      targetTab: 'eleva',
      titulo: mode.title,
      subtitulo: mode.subtitle,
      curso,
      nivel: `Ciclo ${cycle} · Baraja francesa`,
      competenciaLomloe: mode.lomloe,
      enunciadoOriginal: mode.prompt,
      opcionesOriginales: mode.options,
      correctaIndexOriginal: mode.correctIndex,
      pistasOriginales: mode.hints,
      explicacionOriginal: mode.explanation,
      dificultadOriginal: mode.diff,
      notasPedagogicasOriginales: 'Módulo de naipes modernos con palos rojos (♥♦) y negros (♠♣) estandarizados.',
      tipologia: 'juego_cartas',
      proposalModuloKey: 'juegos_logica',
      grupoCategoria: 'card_games_arena',
    });
  });

  // salonJuegos
  const salonMissions = getSalonMissions(curso, locale);
  salonMissions.forEach((m) => {
    const meta = SALON_MECANICA_META[m.mecanica] || {
      component: m.mecanica,
      lomloe: 'CE.MAT.5 · Pensamiento lógico',
      diff: 'intermedio' as MathProposalDifficulty,
    };
    items.push({
      id: `salon_${m.id}`,
      moduloId: 'juegos_logica',
      moduloNombre: 'Juegos del Salón y Lógica',
      componenteLabel: meta.component,
      targetTab: 'eleva',
      titulo: m.titulo,
      subtitulo: m.subtitulo,
      curso,
      nivel: `Misión ${m.numero} · ${meta.component.replace('Game', '')}`,
      competenciaLomloe: meta.lomloe,
      enunciadoOriginal: m.objetivoCurricular,
      opcionesOriginales: [],
      correctaIndexOriginal: 0,
      pistasOriginales: [m.reglaCopiloto].filter(Boolean),
      explicacionOriginal: m.reglaCopiloto || '',
      dificultadOriginal: meta.diff,
      notasPedagogicasOriginales: `Mecánica interactiva: ${meta.component}. Regla cooperativa incluida.`,
      tipologia: `juego_${m.mecanica}`,
      proposalModuloKey: 'juegos_logica',
      grupoCategoria: m.mecanica,
    });
  });

  // LogicVisualSetsGame
  const logicForCycle = CURATED_LOGIC_CHALLENGES.filter(
    (ch) => getCycleForGrade(ch.grade) === cycle
  );
  logicForCycle.forEach((ch) => {
    const organizerLabel =
      ch.kind === 'venn'
        ? 'Diagrama de Venn'
        : ch.kind === 'mindmap'
        ? 'Mapa Mental'
        : 'Tabla de Carroll';
    const diff: MathProposalDifficulty =
      ch.level === 'aprendiz'
        ? 'inicial'
        : ch.level === 'explorador'
        ? 'intermedio'
        : 'avanzado';
    items.push({
      id: ch.id,
      moduloId: 'juegos_logica',
      moduloNombre: 'Juegos del Salón y Lógica',
      componenteLabel: `LogicVisualSetsGame · ${organizerLabel}`,
      targetTab: 'eleva',
      titulo: ch.title,
      subtitulo: ch.prompt,
      curso,
      nivel: `${organizerLabel} · ${ch.level}`,
      competenciaLomloe: ch.lomloeCriterion || 'CE.MAT.5 · Clasificación y lógica',
      enunciadoOriginal: ch.prompt,
      opcionesOriginales: [],
      correctaIndexOriginal: 0,
      pistasOriginales: [ch.hintLevel1, ch.hintLevel2].filter(Boolean),
      explicacionOriginal: ch.explanationSuccess,
      dificultadOriginal: diff,
      notasPedagogicasOriginales: ch.explanationSuccess,
      tipologia: `${ch.kind}_logica`,
      proposalModuloKey: 'logica_conjuntos',
      grupoCategoria: ch.kind,
      logicChallenge: ch,
    });
  });

  return items;
}

function buildManipulativosCpaItems(
  curso: CursoPrimaria,
  locale: SupportedLocale
): MathActivityCatalogItem[] {
  const grade = getGradeNum(curso);
  const workbenches: MathActivityCatalogItem[] = [
    {
      id: `cpa_base10_g${grade}`,
      moduloId: 'manipulativos_cpa',
      moduloNombre: 'Manipulativos CPA',
      componenteLabel: 'Base10Workbench',
      targetTab: 'detective',
      titulo: 'Banco de Bloques Base 10',
      subtitulo:
        grade <= 2
          ? 'Representa unidades, decenas y centenas manipulando bloques.'
          : 'Comprende valor posicional, canjes y decimales con bloques multibase.',
      curso,
      nivel: grade <= 2 ? 'Inicial · Hasta 999' : grade <= 4 ? 'Intermedio · Millares' : 'Avanzado · Decimales',
      competenciaLomloe: 'CE.MAT.1 · Valor posicional',
      enunciadoOriginal:
        'Construye y descompón la cantidad propuesta agrupando 10 unidades en 1 decena y 10 decenas en 1 centena.',
      opcionesOriginales: [],
      correctaIndexOriginal: 0,
      pistasOriginales: [
        'Cada barra azul equivale a 10 cubitos amarillos.',
        'Comprueba siempre el lugar de las cifras antes de realizar un canje.',
      ],
      explicacionOriginal: 'El sistema decimal agrupa de 10 en 10 en cada orden.',
      dificultadOriginal: grade <= 2 ? 'inicial' : grade <= 4 ? 'intermedio' : 'avanzado',
      notasPedagogicasOriginales: 'Mesa manipulativa CPA reutilizada en Maestro del Número y Detective de Imposibles.',
      tipologia: 'manipulativo_base10',
      proposalModuloKey: 'manipulativos_cpa',
      grupoCategoria: 'base10',
    },
    {
      id: `cpa_numberline_g${grade}`,
      moduloId: 'manipulativos_cpa',
      moduloNombre: 'Manipulativos CPA',
      componenteLabel: 'NumberLineWorkbench',
      targetTab: 'detective',
      titulo: 'Recta Numérica Dinámica',
      subtitulo: 'Visualiza saltos de suma, resta, compensación y aproximación.',
      curso,
      nivel: grade <= 2 ? 'Inicial · Saltos de 1 y 10' : 'Intermedio · Compensación y redondeo',
      competenciaLomloe: 'CE.MAT.2 · Cálculo flexible',
      enunciadoOriginal:
        'Desplaza los saltos sobre la recta numérica para resolver la operación sin recurrir a un algoritmo rígido.',
      opcionesOriginales: [],
      correctaIndexOriginal: 0,
      pistasOriginales: [
        'Apóyate primero en la decena o centena limpia más cercana.',
        'En las restas, recuerda que los saltos retroceden hacia la izquierda.',
      ],
      explicacionOriginal: 'Los saltos en la recta ayudan a comprender la descomposición aditiva.',
      dificultadOriginal: grade <= 2 ? 'inicial' : 'intermedio',
      notasPedagogicasOriginales: 'Facilita el cálculo mental por descomposición y el redondeo visual.',
      tipologia: 'manipulativo_recta',
      proposalModuloKey: 'manipulativos_cpa',
      grupoCategoria: 'number_line',
    },
    {
      id: `cpa_geometry_g${grade}`,
      moduloId: 'manipulativos_cpa',
      moduloNombre: 'Manipulativos CPA',
      componenteLabel: 'GeometrySpaceWorkbench',
      targetTab: 'detective',
      titulo: 'Espacio y Geometría Interactiva',
      subtitulo: 'Explora perímetro, área, lados y vértices sobre geoplano interactivo.',
      curso,
      nivel: grade <= 2 ? 'Inicial · Formas y bordes' : 'Intermedio · Área y perímetro',
      competenciaLomloe: 'CE.MAT.4 · Sentido espacial',
      enunciadoOriginal:
        'Ajusta la base y la altura en la cuadrícula para comparar el contorno exterior y la superficie interior.',
      opcionesOriginales: [],
      correctaIndexOriginal: 0,
      pistasOriginales: [
        'El perímetro suma la longitud de todos los lados exteriores.',
        'El área cuenta los cuadrados interiores que cubre la figura.',
      ],
      explicacionOriginal: 'Perímetro mide el borde (longitud) y área mide la superficie interior.',
      dificultadOriginal: grade <= 2 ? 'inicial' : grade <= 4 ? 'intermedio' : 'avanzado',
      notasPedagogicasOriginales: 'Geoplano CPA para diferenciar magnitud lineal (cm/m) y superficial (cm²/m²).',
      tipologia: 'manipulativo_geometria',
      proposalModuloKey: 'manipulativos_cpa',
      grupoCategoria: 'geometry_space',
    },
  ];

  // Casos de Detective de Imposibles
  const detectiveCases = getDetectiveMissions(curso, locale).slice(0, 6);
  const caseItems: MathActivityCatalogItem[] = detectiveCases.map((c) => ({
    id: `detective_${c.id}`,
    moduloId: 'manipulativos_cpa',
    moduloNombre: 'Manipulativos CPA',
    componenteLabel: `Detective · ${c.herramientaRecomendada.replace(/_/g, ' ')}`,
    targetTab: 'detective',
    titulo: c.titulo,
    subtitulo: c.textoCaso,
    curso,
    nivel: `Caso ${c.numero} · ${c.esPosible ? 'Verificación posible' : 'Detectar imposible'}`,
    competenciaLomloe: 'CE.MAT.3 · Estimación y medida',
    enunciadoOriginal: c.textoCaso,
    opcionesOriginales: c.justificacionOpciones ? [...c.justificacionOpciones] : [],
    correctaIndexOriginal: c.justificacionCorrectaIndex ?? 0,
    pistasOriginales: [c.datosParaHerramienta?.referenciaReal || ''].filter(Boolean),
    explicacionOriginal: c.explicacionExperta || '',
    dificultadOriginal: difficultyFromStep(c.numero, 6),
    notasPedagogicasOriginales: `Herramienta CPA sugerida: ${c.herramientaRecomendada.replace(/_/g, ' ')}.`,
    tipologia: 'detective_caso',
    proposalModuloKey: 'manipulativos_cpa',
    grupoCategoria: 'detective_casos',
  }));

  return [...workbenches, ...caseItems];
}

function buildOidoMaestroItems(
  curso: CursoPrimaria,
  locale: SupportedLocale
): MathActivityCatalogItem[] {
  const oidoMissions = getOidoMissions(curso, locale);
  return oidoMissions.map((m) => {
    const firstQ = m.preguntas[0];
    return {
      id: `oido_${m.id}`,
      moduloId: 'oido_maestro',
      moduloNombre: 'Oído Maestro (Matemático)',
      componenteLabel: 'OidoMaestroView · Audio + Bloc',
      targetTab: 'oido_maestro',
      titulo: m.titulo,
      subtitulo: m.tematica,
      curso,
      nivel: `Episodio ${m.numero} · ${m.preguntas.length} preguntas`,
      competenciaLomloe: 'CE.MAT.8 · Comunicación matemática',
      enunciadoOriginal: firstQ?.enunciado || m.guionAudio,
      opcionesOriginales: firstQ?.opciones ? [...firstQ.opciones] : [],
      correctaIndexOriginal: firstQ?.correctaIndex ?? 0,
      pistasOriginales: [...(m.pistasBlocNotas || [])],
      explicacionOriginal: firstQ?.explicacion || '',
      dificultadOriginal: difficultyFromStep(m.numero, oidoMissions.length),
      notasPedagogicasOriginales: `Guion de audio: "${m.guionAudio.slice(0, 120)}${m.guionAudio.length > 120 ? '...' : ''}"`,
      tipologia: 'oido_matematico',
      proposalModuloKey: 'oido_maestro',
      grupoCategoria: 'oido_audio',
    };
  });
}

function buildCustomCreatedItems(
  curso: CursoPrimaria,
  moduloFilter: MathProposalModuleId | 'todos',
  proposals: CurriculumProposal[]
): MathActivityCatalogItem[] {
  const cursoKey = normalizeCursoKey(curso);
  const items: MathActivityCatalogItem[] = [];

  proposals.forEach((prop) => {
    if (prop.tipoAccion !== 'crear') return;
    if (normalizeCursoKey(prop.curso) !== cursoKey) return;
    const modId: MathProposalModuleId =
      prop.modulo === 'gimnasio' ||
      prop.modulo === 'curriculo_maestro' ||
      prop.modulo === 'juegos_logica' ||
      prop.modulo === 'manipulativos_cpa' ||
      prop.modulo === 'oido_maestro'
        ? prop.modulo
        : prop.modulo === 'logica_conjuntos'
        ? 'juegos_logica'
        : 'curriculo_maestro';
    if (moduloFilter !== 'todos' && modId !== moduloFilter) return;

    const meta = getModuleMetaById(modId);
    const patch = extractMathOverlayPatch(prop);
    if (!patch) return;

    items.push({
      id: prop.actividadOrigenId || prop.id,
      moduloId: modId,
      moduloNombre: meta.nombre,
      componenteLabel: 'Actividad creada por docente',
      targetTab: meta.targetTab,
      titulo: patch.title || prop.tituloActividad,
      subtitulo: patch.prompt || prop.descripcionDetallada,
      curso,
      nivel: `Nueva · ${patch.dificultad || 'intermedio'}`,
      competenciaLomloe: 'Personalizada docente',
      enunciadoOriginal: patch.prompt || prop.tituloActividad,
      opcionesOriginales: patch.options || [],
      correctaIndexOriginal: patch.correctIndex ?? 0,
      pistasOriginales: patch.hint ? [patch.hint] : [],
      explicacionOriginal: patch.explanation || prop.descripcionDetallada || '',
      dificultadOriginal: patch.dificultad || 'intermedio',
      notasPedagogicasOriginales: patch.notasPedagogicas || prop.descripcionDetallada || '',
      tipologia: prop.tipologia || 'pregunta_multiple_choice',
      proposalModuloKey: prop.modulo,
      grupoCategoria: prop.grupoCategoria || 'custom',
      isCustomNew: true,
      workModel: patch.workModel ?? null,
    });
  });

  return items;
}

export function getMathCatalogActivities(
  curso: string,
  moduloFilter: MathProposalModuleId | 'todos' = 'todos',
  locale: SupportedLocale = 'es',
  proposals: CurriculumProposal[] = [],
  activityPatches?: ActivityLanguagePatchesMap
): MathActivityCatalogItem[] {
  const cursoNorm = normalizeCursoPrimaria(curso);
  const lang: SupportedLang =
    locale === 'ca' || locale === 'eu' || locale === 'gl' ? locale : 'es';
  let items: MathActivityCatalogItem[] = [];

  if (proposals.length > 0) {
    items = items.concat(
      buildCustomCreatedItems(
        cursoNorm,
        moduloFilter,
        proposals.filter((p) => {
          const patch = extractMathOverlayPatch(p);
          return !patch?.locale || patch.locale === lang;
        })
      )
    );
  }
  if (moduloFilter === 'todos' || moduloFilter === 'gimnasio') {
    items = items.concat(buildGimnasioItems(cursoNorm, locale));
  }
  if (moduloFilter === 'todos' || moduloFilter === 'curriculo_maestro') {
    items = items.concat(buildCurriculoMaestroItems(cursoNorm, locale));
  }
  if (moduloFilter === 'todos' || moduloFilter === 'juegos_logica') {
    items = items.concat(buildJuegosLogicaItems(cursoNorm, locale));
  }
  if (moduloFilter === 'todos' || moduloFilter === 'manipulativos_cpa') {
    items = items.concat(buildManipulativosCpaItems(cursoNorm, locale));
  }
  if (moduloFilter === 'todos' || moduloFilter === 'oido_maestro') {
    items = items.concat(buildOidoMaestroItems(cursoNorm, locale));
  }

  if (activityPatches && Object.keys(activityPatches).length > 0) {
    items = items.map((item) => {
      const lp: ActivityLocalePatch | undefined = activityPatches[item.id]?.[lang];
      if (!lp) return item;
      return {
        ...item,
        titulo: lp.title || item.titulo,
        subtitulo: lp.description || lp.prompt || item.subtitulo,
        enunciadoOriginal: lp.prompt || item.enunciadoOriginal,
        opcionesOriginales:
          Array.isArray(lp.options) && lp.options.length >= 2
            ? [...lp.options]
            : item.opcionesOriginales,
        correctaIndexOriginal:
          typeof lp.correctIndex === 'number' ? lp.correctIndex : item.correctaIndexOriginal,
        pistasOriginales: lp.hint ? [lp.hint] : item.pistasOriginales,
        explicacionOriginal: lp.explanation ?? item.explicacionOriginal,
        dificultadOriginal: lp.dificultad || item.dificultadOriginal,
        notasPedagogicasOriginales: lp.notasPedagogicas ?? item.notasPedagogicasOriginales,
        workModel:
          lp.workModel !== undefined
            ? normalizeAttachedWorkModel(lp.workModel)
            : item.workModel,
      };
    });
  }

  return items;
}

export function getProposalsForActivity(
  activity: MathActivityCatalogItem,
  proposals: CurriculumProposal[],
  localeFilter?: SupportedLang
): {
  activeProposal: CurriculumProposal | null;
  pendingProposal: CurriculumProposal | null;
  history: CurriculumProposal[];
} {
  const targetCursoKey = normalizeCursoKey(activity.curso);
  const matching = proposals
    .filter((p) => {
      const sameId =
        p.actividadOrigenId === activity.id || (activity.isCustomNew && p.id === activity.id);
      if (!sameId) return false;
      const pCursoKey = normalizeCursoKey(p.curso);
      if (pCursoKey !== targetCursoKey) return false;
      if (localeFilter) {
        const patch = extractMathOverlayPatch(p);
        const pLang = patch?.locale || 'es';
        if (pLang !== localeFilter) return false;
      }
      return true;
    })
    .sort((a, b) => (b.fechaCreacion || '').localeCompare(a.fechaCreacion || ''));

  const activeProposal = matching.find((p) => isProposalApproved(p)) || null;
  const pendingProposal =
    matching.find((p) => p.estado === 'pendiente_revision' || p.estado === 'pendiente_ia') || null;

  return { activeProposal, pendingProposal, history: matching };
}

export function extractActivityPayload(
  proposal: CurriculumProposal | null,
  fallback: MathActivityCatalogItem,
  defaultLocale: 'es' | 'ca' | 'eu' | 'gl' = 'es'
): ActivityProposalPayload {
  const defaultOpts =
    fallback.opcionesOriginales.length >= 2
      ? [...fallback.opcionesOriginales]
      : ['', ''];
  const defaultCorrect =
    fallback.correctaIndexOriginal >= 0 && fallback.correctaIndexOriginal < defaultOpts.length
      ? fallback.correctaIndexOriginal
      : 0;

  if (!proposal) {
    return {
      title: fallback.titulo,
      prompt: fallback.enunciadoOriginal,
      options: defaultOpts,
      correctIndex: defaultCorrect,
      hint: fallback.pistasOriginales[0] || '',
      explanation: fallback.explicacionOriginal || '',
      dificultad: fallback.dificultadOriginal,
      locale: defaultLocale,
      notasPedagogicas: fallback.notasPedagogicasOriginales,
      workModel: fallback.workModel ?? null,
      enunciado: fallback.enunciadoOriginal,
      pistas: [...fallback.pistasOriginales],
    };
  }

  const patch: MathQuestionOverlayPatch | null = extractMathOverlayPatch(proposal);
  const title = patch?.title || fallback.titulo;
  const prompt = patch?.prompt || fallback.enunciadoOriginal;
  const options =
    patch?.options && patch.options.length >= 2 ? [...patch.options] : defaultOpts;
  const correctIndex =
    typeof patch?.correctIndex === 'number' &&
    patch.correctIndex >= 0 &&
    patch.correctIndex < options.length
      ? patch.correctIndex
      : defaultCorrect;
  const hint = patch?.hint ?? (fallback.pistasOriginales[0] || '');
  const explanation = patch?.explanation ?? (fallback.explicacionOriginal || '');
  const dificultad = patch?.dificultad || fallback.dificultadOriginal;
  const locale = patch?.locale || defaultLocale;
  const notasPedagogicas =
    patch?.notasPedagogicas || proposal.descripcionDetallada || fallback.notasPedagogicasOriginales;
  const workModel =
    patch?.workModel !== undefined ? patch.workModel : fallback.workModel ?? null;

  return {
    title,
    prompt,
    options,
    correctIndex,
    responseFormat: patch?.responseFormat,
    hint,
    explanation,
    dificultad,
    locale,
    notasPedagogicas,
    workModel,
    enunciado: prompt,
    pistas: hint ? [hint] : [],
  };
}

export function getModuleMetaById(id: MathProposalModuleId): MathProposalModuleMeta {
  return (
    MODULOS_MATEMATICAS_PROPUESTAS.find((m) => m.id === id) ||
    MODULOS_MATEMATICAS_PROPUESTAS[0]
  );
}

export function resolveProposalModuleLabel(modulo: string): string {
  const found = MODULOS_MATEMATICAS_PROPUESTAS.find((m) => m.id === modulo);
  if (found) return found.nombreCorto;
  if (modulo === 'logica_conjuntos') return 'Juegos y Lógica';
  return modulo;
}
