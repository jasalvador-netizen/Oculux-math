import type {
  CursoPrimaria,
  ErrorConceptualTipo,
  GradeMathCurriculum,
  ModuloMatematicasId,
  SalonMision,
  FlashMision,
  LaboratorioIdealMision,
  OidoMatematicoMision,
  MaestroNumeroMision,
  DetectiveImposiblesMision,
} from './types';
import { GRADE_1_MATH } from './grade1';
import { GRADE_2_MATH } from './grade2';
import { GRADE_3_MATH } from './grade3';
import { GRADE_4_MATH } from './grade4';
import { GRADE_5_MATH } from './grade5';
import { GRADE_6_MATH } from './grade6';
import {
  CONCEPTUAL_ERROR_BY_LOCALE,
  getActiveLocale,
  MODULE_TEXTS,
  type SupportedLocale,
} from '../../i18n';
import { applyGradeLocalePatch, type GradeMultiLocalePatch } from './i18n/applyCurriculumI18n';
import { GRADE_1_I18N } from './i18n/grade1I18n';
import { GRADE_2_I18N } from './i18n/grade2I18n';
import { GRADE_3_I18N } from './i18n/grade3I18n';
import { GRADE_4_I18N } from './i18n/grade4I18n';
import { GRADE_5_I18N } from './i18n/grade5I18n';
import { GRADE_6_I18N } from './i18n/grade6I18n';

export * from './types';
export * from './templates';
export * from './gimnasioCatalog';
export * from './workModels';

export const CURSOS_PRIMARIA: CursoPrimaria[] = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

export const MATH_CURRICULA: Record<CursoPrimaria, GradeMathCurriculum> = {
  '1º Primaria': GRADE_1_MATH,
  '2º Primaria': GRADE_2_MATH,
  '3º Primaria': GRADE_3_MATH,
  '4º Primaria': GRADE_4_MATH,
  '5º Primaria': GRADE_5_MATH,
  '6º Primaria': GRADE_6_MATH,
};

const PATCH_BY_COURSE: Record<CursoPrimaria, GradeMultiLocalePatch> = {
  '1º Primaria': GRADE_1_I18N,
  '2º Primaria': GRADE_2_I18N,
  '3º Primaria': GRADE_3_I18N,
  '4º Primaria': GRADE_4_I18N,
  '5º Primaria': GRADE_5_I18N,
  '6º Primaria': GRADE_6_I18N,
};

export function normalizeCursoPrimaria(curso?: string | null): CursoPrimaria {
  if (!curso) return '3º Primaria';
  const found = CURSOS_PRIMARIA.find((c) => c === curso);
  if (found) return found;
  const numMatch = curso.match(/[1-6]/);
  if (numMatch) {
    const idx = Number(numMatch[0]) - 1;
    if (CURSOS_PRIMARIA[idx]) return CURSOS_PRIMARIA[idx];
  }
  return '3º Primaria';
}

export function getGradeMathCurriculum(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): GradeMathCurriculum {
  const normalized = normalizeCursoPrimaria(curso);
  const base = MATH_CURRICULA[normalized];
  if (locale === 'es') return base;
  return applyGradeLocalePatch(base, PATCH_BY_COURSE[normalized], locale);
}

export function getSalonMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): SalonMision[] {
  return getGradeMathCurriculum(curso, locale).salonJuegos;
}

export function getFlashMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): FlashMision[] {
  return getGradeMathCurriculum(curso, locale).flashNumerico;
}

export function getIdealMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): LaboratorioIdealMision[] {
  return getGradeMathCurriculum(curso, locale).laboratorioIdeal;
}

export function getOidoMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): OidoMatematicoMision[] {
  return getGradeMathCurriculum(curso, locale).oidoMatematico;
}

export function getMaestroMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): MaestroNumeroMision[] {
  return getGradeMathCurriculum(curso, locale).maestroNumero;
}

export function getDetectiveMissions(
  curso?: string | null,
  locale: SupportedLocale = getActiveLocale()
): DetectiveImposiblesMision[] {
  return getGradeMathCurriculum(curso, locale).detectiveImposibles;
}

export interface MathModuleMeta {
  id: ModuloMatematicasId;
  nombre: string;
  nombreCorto: string;
  descripcion: string;
  enfoque: string;
  colorHex: string;
}

const MODULE_COLORS: Record<ModuloMatematicasId, string> = {
  gimnasio: '#ca8a04',
  salon_juegos: '#059669',
  flash_numerico: '#0284c7',
  laboratorio_ideal: '#4f46e5',
  oido_matematico: '#7c3aed',
  maestro_numero: '#d97706',
  detective_imposibles: '#e11d48',
};

const MODULE_DESCRIPTIONS_EXTRA: Record<SupportedLocale, Record<ModuloMatematicasId, string>> = {
  es: {
    gimnasio: 'Cálculo y numeración en 8 escalones con retirada progresiva CPA.',
    salon_juegos: 'Shut the Box, El 99, Sudokus, Tangram y Clasificación en 12 misiones.',
    flash_numerico: 'Subitización visual (1-3 s) y cálculo relámpago mental.',
    laboratorio_ideal: 'Resolución guiada en 5 fases sin trucos de palabras clave.',
    oido_matematico: 'Comprensión matemática auditiva sin texto inicial y bloc digital.',
    maestro_numero: 'Cápsula visual interactiva CPA + retos prácticos graduados.',
    detective_imposibles: 'Herramientas de verificación para detectar casos posibles e imposibles.',
  },
  eu: {
    gimnasio: 'Kalkulua eta zenbaketa 8 mailatan CPA laguntzaren erretiratze progresiboarekin.',
    salon_juegos: 'Itxi Kutxa, 99a, Sudokuak, Tangrama eta Sailkapena 12 misiotan.',
    flash_numerico: 'Ikusizko subitizazioa (1-3 s) eta buruzko tximista-kalkulua.',
    laboratorio_ideal: 'Gako-hitzen trikimailurik gabe 5 fasetan gidatutako ebazpena.',
    oido_matematico: 'Hasierako testurik gabeko entzumen-ulermen matematikoa eta ohar-blok digitala.',
    maestro_numero: 'CPA kapsula bisual interaktiboa + erronka praktiko mailakatuak.',
    detective_imposibles: 'Kasu posibleak eta ezinezkoak antzemateko egiaztapen-tresnak.',
  },
  ca: {
    gimnasio: 'Càlcul i numeració en 8 esglaons amb retirada progressiva CPA.',
    salon_juegos: 'Tanca la Caixa, El 99, Sudokus, Tangram i Classificació en 12 missions.',
    flash_numerico: 'Subitització visual (1-3 s) i càlcul llampec mental.',
    laboratorio_ideal: 'Resolució guiada en 5 fases sense trucs de paraules clau.',
    oido_matematico: 'Comprensió matemàtica auditiva sense text inicial i bloc digital.',
    maestro_numero: 'Càpsula visual interactiva CPA + reptes pràctics graduats.',
    detective_imposibles: 'Eines de verificació per detectar casos possibles i impossibles.',
  },
  gl: {
    gimnasio: 'Cálculo e numeración en 8 chanzos con retirada progresiva CPA.',
    salon_juegos: 'Pecha a Caixa, O 99, Sudokus, Tangram e Clasificación en 12 misións.',
    flash_numerico: 'Subitización visual (1-3 s) e cálculo lóstrego mental.',
    laboratorio_ideal: 'Resolución guiada en 5 fases sen trucos de palabras clave.',
    oido_matematico: 'Comprensión matemática auditiva sen texto inicial e bloc dixital.',
    maestro_numero: 'Cápsula visual interactiva CPA + retos prácticos graduados.',
    detective_imposibles: 'Ferramentas de verificación para detectar casos posibles e imposibles.',
  },
};

export function getMathModulesMeta(locale: SupportedLocale = getActiveLocale()): MathModuleMeta[] {
  const texts = MODULE_TEXTS[locale] || MODULE_TEXTS.es;
  const descs = MODULE_DESCRIPTIONS_EXTRA[locale] || MODULE_DESCRIPTIONS_EXTRA.es;
  const order: ModuloMatematicasId[] = [
    'gimnasio',
    'salon_juegos',
    'flash_numerico',
    'laboratorio_ideal',
    'oido_matematico',
    'maestro_numero',
    'detective_imposibles',
  ];
  return order.map((id) => ({
    id,
    nombre: texts[id].titulo,
    nombreCorto: texts[id].shortLabel,
    descripcion: descs[id] || texts[id].subtitulo,
    enfoque: texts[id].enfoque,
    colorHex: MODULE_COLORS[id],
  }));
}

export const MATH_MODULES_META: MathModuleMeta[] = getMathModulesMeta('es');

export interface HeuristicBadge {
  id: string;
  titulo: string;
  descripcion: string;
  estrategia: string;
  criterio: string;
}

const HEURISTIC_BADGES_BY_LOCALE: Record<SupportedLocale, HeuristicBadge[]> = {
  es: [
    {
      id: 'primera_travesia',
      titulo: 'Brújula Despierta',
      descripcion: 'Completa tu primera misión matemática en cualquier módulo.',
      estrategia: 'Arranque autónomo',
      criterio: '1+ misión completada',
    },
    {
      id: 'cazador_intrusos',
      titulo: 'Cazador de Datos Intrusos',
      descripcion: 'Supera 2 misiones en el Laboratorio IDEAL descartando distractores.',
      estrategia: 'Identificación y selección de datos relevantes',
      criterio: '2+ misiones IDEAL',
    },
    {
      id: 'ojo_aguila_cpa',
      titulo: 'Ojo de Subitización',
      descripcion: 'Completa 2 misiones de Flash Numérico con alta precisión.',
      estrategia: 'Agrupación visual y cálculo mental rápido',
      criterio: '2+ misiones Flash',
    },
    {
      id: 'estratega_salon',
      titulo: 'Estratega del Salón',
      descripcion: 'Supera 3 juegos distintos en el Salón de Juegos Matemáticos.',
      estrategia: 'Ensayo-error controlado y lógica espacial',
      criterio: '3+ misiones Salón',
    },
    {
      id: 'detector_imposibles',
      titulo: 'Inspector de Magnitudes',
      descripcion: 'Resuelve 2 casos en Detective de Imposibles usando herramientas de medida.',
      estrategia: 'Estimación crítica y verificación inversa',
      criterio: '2+ misiones Detective',
    },
    {
      id: 'escucha_analitica',
      titulo: 'Oído de Capitán',
      descripcion: 'Completa 2 crónicas en Oído Matemático tomando notas en el bloc.',
      estrategia: 'Registro simbólico durante escucha activa',
      criterio: '2+ misiones Oído',
    },
    {
      id: 'maestro_cpa',
      titulo: 'Arquitecto CPA',
      descripcion: 'Domina 2 cápsulas visuales en Maestro del Número.',
      estrategia: 'Conexión Concreto-Pictórico-Abstracto',
      criterio: '2+ misiones Maestro',
    },
    {
      id: 'piloto_cooperativo',
      titulo: 'Tripulación Copiloto',
      descripcion: 'Registra al menos una sesión trabajada en equipo cooperativo.',
      estrategia: 'Co-regulación y roles matemáticos en papel',
      criterio: '1+ partida en Modo Copiloto',
    },
    {
      id: 'dominio_rapido',
      titulo: 'Dominio Rápido',
      descripcion: 'Mantén el Modo Capitán (Nivel 3) durante 4 retos seguidos y completa la misión en 10 retos.',
      estrategia: 'Alta fluidez, extensión y metacognición sin ayudas',
      criterio: '4 retos seguidos en Nivel 3 (10 retos)',
    },
  ],
  eu: [
    {
      id: 'primera_travesia',
      titulo: 'Iparrorratz Ernea',
      descripcion: 'Osatu zure lehen misio matematikoa edozein modulutan.',
      estrategia: 'Hasiera autonomoa',
      criterio: 'Misio 1+ osatuta',
    },
    {
      id: 'cazador_intrusos',
      titulo: 'Datu Intrusen Ehiztaria',
      descripcion: 'Gainditu 2 misio IDEAL Laborategian distraktoreak baztertuz.',
      estrategia: 'Datu garrantzitsuak identifikatzea eta hautatzea',
      criterio: '2+ IDEAL misio',
    },
    {
      id: 'ojo_aguila_cpa',
      titulo: 'Subitizazio Begia',
      descripcion: 'Osatu Zenbaki Flashako 2 misio zehaztasun handiz.',
      estrategia: 'Ikusizko taldekatzea eta buruzko kalkulu azkarra',
      criterio: '2+ Flash misio',
    },
    {
      id: 'estratega_salon',
      titulo: 'Aretoko Estratega',
      descripcion: 'Gainditu 3 joko desberdin Matematika Joko Aretoan.',
      estrategia: 'Saiakuntza-errore kontrolatua eta logika espaziala',
      criterio: '3+ Areto misio',
    },
    {
      id: 'detector_imposibles',
      titulo: 'Magnitudeen Ikuskatzailea',
      descripcion: 'Ebatzi 2 kasu Ezinezkoen Detektibean neurketa-tresnak erabiliz.',
      estrategia: 'Estimazio kritikoa eta alderantzizko egiaztapena',
      criterio: '2+ Detektibe misio',
    },
    {
      id: 'escucha_analitica',
      titulo: 'Kapitainaren Belarria',
      descripcion: 'Osatu 2 kronika Belarri Matematikoan ohar-blokean oharrak hartuz.',
      estrategia: 'Entzute aktiboan erregistro sinbolikoa',
      criterio: '2+ Belarri misio',
    },
    {
      id: 'maestro_cpa',
      titulo: 'CPA Arkitektoa',
      descripcion: 'Menderatu 2 kapsula bisual Zenbakiaren Maisuan.',
      estrategia: 'Zehatza-Piktorikoa-Abstraktua lotura',
      criterio: '2+ Maisu misio',
    },
    {
      id: 'piloto_cooperativo',
      titulo: 'Kopilotu Tripulazioa',
      descripcion: 'Erregistratu gutxienez talde kooperatiboan landutako saio bat.',
      estrategia: 'Ko-erregulazioa eta paperezko rol matematikoak',
      criterio: 'Saio 1+ Kopilotu moduan',
    },
    {
      id: 'dominio_rapido',
      titulo: 'Domeinu Azkarra',
      descripcion: 'Mantendu Kapitain Modua (3. Maila) 4 erronkaz jarraian eta osatu misioa 10 erronkatan.',
      estrategia: 'Arintasun handia, hedapena eta metakognizioa laguntzarik gabe',
      criterio: '4 erronka jarraian 3. Mailan (10 erronka)',
    },
  ],
  ca: [
    {
      id: 'primera_travesia',
      titulo: 'Brúixola Desperta',
      descripcion: 'Completa la teva primera missió matemàtica en qualsevol mòdul.',
      estrategia: 'Arrencada autònoma',
      criterio: '1+ missió completada',
    },
    {
      id: 'cazador_intrusos',
      titulo: 'Caçador de Dades Intruses',
      descripcion: 'Supera 2 missions al Laboratori IDEAL descartant distractors.',
      estrategia: 'Identificació i selecció de dades rellevants',
      criterio: '2+ missions IDEAL',
    },
    {
      id: 'ojo_aguila_cpa',
      titulo: 'Ull de Subitització',
      descripcion: 'Completa 2 missions de Flaix Numèric amb alta precisió.',
      estrategia: 'Agrupació visual i càlcul mental ràpid',
      criterio: '2+ missions Flaix',
    },
    {
      id: 'estratega_salon',
      titulo: 'Estrateg del Saló',
      descripcion: 'Supera 3 jocs diferents al Saló de Jocs Matemàtics.',
      estrategia: 'Assaig-error controlat i lògica espacial',
      criterio: '3+ missions Saló',
    },
    {
      id: 'detector_imposibles',
      titulo: 'Inspector de Magnituds',
      descripcion: 'Resol 2 casos a Detectiu d’Impossibles fent servir eines de mesura.',
      estrategia: 'Estimació crítica i verificació inversa',
      criterio: '2+ missions Detectiu',
    },
    {
      id: 'escucha_analitica',
      titulo: 'Oïda de Capità',
      descripcion: 'Completa 2 cròniques a Oïda Matemàtica prenent notes al bloc.',
      estrategia: 'Registre simbòlic durant l’escolta activa',
      criterio: '2+ missions Oïda',
    },
    {
      id: 'maestro_cpa',
      titulo: 'Arquitecte CPA',
      descripcion: 'Domina 2 càpsules visuals a Mestre del Nombre.',
      estrategia: 'Connexió Concret-Pictòric-Abstracte',
      criterio: '2+ missions Mestre',
    },
    {
      id: 'piloto_cooperativo',
      titulo: 'Tripulació Copilota',
      descripcion: 'Registra almenys una sessió treballada en equip cooperatiu.',
      estrategia: 'Corregulació i rols matemàtics en paper',
      criterio: '1+ partida en Mode Copilot',
    },
    {
      id: 'dominio_rapido',
      titulo: 'Domini Ràpid',
      descripcion: 'Mantén el Mode Capità (Nivell 3) durant 4 reptes seguits i completa la missió en 10 reptes.',
      estrategia: 'Alta fluïdesa, extensió i metacognició sense ajuts',
      criterio: '4 reptes seguits al Nivell 3 (10 reptes)',
    },
  ],
  gl: [
    {
      id: 'primera_travesia',
      titulo: 'Compás Esperto',
      descripcion: 'Completa a túa primeira misión matemática en calquera módulo.',
      estrategia: 'Arranque autónomo',
      criterio: '1+ misión completada',
    },
    {
      id: 'cazador_intrusos',
      titulo: 'Cazador de Datos Intrusos',
      descripcion: 'Supera 2 misións no Laboratorio IDEAL descartando distractores.',
      estrategia: 'Identificación e selección de datos relevantes',
      criterio: '2+ misións IDEAL',
    },
    {
      id: 'ojo_aguila_cpa',
      titulo: 'Ollo de Subitización',
      descripcion: 'Completa 2 misións de Flash Numérico con alta precisión.',
      estrategia: 'Agrupación visual e cálculo mental rápido',
      criterio: '2+ misións Flash',
    },
    {
      id: 'estratega_salon',
      titulo: 'Estratega do Salón',
      descripcion: 'Supera 3 xogos distintos no Salón de Xogos Matemáticos.',
      estrategia: 'Ensaio-erro controlado e lóxica espacial',
      criterio: '3+ misións Salón',
    },
    {
      id: 'detector_imposibles',
      titulo: 'Inspector de Magnitudes',
      descripcion: 'Resolve 2 casos en Detective de Imposibles usando ferramentas de medida.',
      estrategia: 'Estimación crítica e verificación inversa',
      criterio: '2+ misións Detective',
    },
    {
      id: 'escucha_analitica',
      titulo: 'Oído de Capitán',
      descripcion: 'Completa 2 crónicas en Oído Matemático tomando notas no bloc.',
      estrategia: 'Rexistro simbólico durante a escoita activa',
      criterio: '2+ misións Oído',
    },
    {
      id: 'maestro_cpa',
      titulo: 'Arquitecto CPA',
      descripcion: 'Domina 2 cápsulas visuais en Mestre do Número.',
      estrategia: 'Conexión Concreto-Pictórico-Abstracto',
      criterio: '2+ misións Mestre',
    },
    {
      id: 'piloto_cooperativo',
      titulo: 'Tripulación Copiloto',
      descripcion: 'Rexistra polo menos unha sesión traballada en equipo cooperativo.',
      estrategia: 'Corregulación e roles matemáticos en papel',
      criterio: '1+ partida en Modo Copiloto',
    },
    {
      id: 'dominio_rapido',
      titulo: 'Dominio Rápido',
      descripcion: 'Mantén o Modo Capitán (Nivel 3) durante 4 retos seguidos e completa a misión en 10 retos.',
      estrategia: 'Alta fluidez, extensión e metacognición sen axudas',
      criterio: '4 retos seguidos no Nivel 3 (10 retos)',
    },
  ],
};

export function getMathHeuristicBadges(locale: SupportedLocale = getActiveLocale()): HeuristicBadge[] {
  return HEURISTIC_BADGES_BY_LOCALE[locale] || HEURISTIC_BADGES_BY_LOCALE.es;
}

export const MATH_HEURISTIC_BADGES: HeuristicBadge[] = getMathHeuristicBadges('es');

export function getConceptualErrorLabels(
  locale: SupportedLocale = getActiveLocale()
): Record<ErrorConceptualTipo, { nombre: string; recomendacionDocente: string }> {
  const localized = CONCEPTUAL_ERROR_BY_LOCALE[locale] || CONCEPTUAL_ERROR_BY_LOCALE.es;
  return {
    canjes: {
      nombre: localized.canjes.etiqueta,
      recomendacionDocente: localized.canjes.consejo,
    },
    unidades: {
      nombre: localized.unidades.etiqueta,
      recomendacionDocente: localized.unidades.consejo,
    },
    datos_intrusos: {
      nombre: localized.datos_intrusos.etiqueta,
      recomendacionDocente: localized.datos_intrusos.consejo,
    },
    datos_faltantes: {
      nombre: localized.datos_faltantes.etiqueta,
      recomendacionDocente: localized.datos_faltantes.consejo,
    },
    palabra_clave: {
      nombre: localized.palabra_clave.etiqueta,
      recomendacionDocente: localized.palabra_clave.consejo,
    },
    valor_posicional: {
      nombre: localized.valor_posicional.etiqueta,
      recomendacionDocente: localized.valor_posicional.consejo,
    },
    estimacion: {
      nombre: localized.estimacion.etiqueta,
      recomendacionDocente: localized.estimacion.consejo,
    },
  };
}

export const MATH_CONCEPTUAL_ERROR_LABELS: Record<
  ErrorConceptualTipo,
  { nombre: string; recomendacionDocente: string }
> = getConceptualErrorLabels('es');
