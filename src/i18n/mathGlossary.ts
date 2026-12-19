import type { SupportedLocale } from './types';
import { LOCALE_BCP47 } from './types';
import type { CursoPrimaria, ErrorConceptualTipo, ModuloMatematicasId } from '../data/math/types';
import type { GradoSemaforo } from '../types/assessment';

/**
 * GLOSARIO MATEMÁTICO ESCOLAR OFICIAL (Única Fuente de Verdad para ES | EU | CA | GL).
 * Basado en terminología curricular oficial de Educación Primaria (LOMLOE).
 * Prohibida la traducción libre o generación de textos matemáticos mediante IA.
 */
export interface OfficialMathGlossary {
  valorPosicional: {
    unidades: string;
    decenas: string;
    centenas: string;
    unidadesDeMillar: string;
    decimas: string;
    centesimas: string;
    abreviaturaU: string;
    abreviaturaD: string;
    abreviaturaC: string;
    abreviaturaUM: string;
  };
  calculo: {
    llevadasCanjes: string;
    descomposicion: string;
    redondeo: string;
    estimacion: string;
    suma: string;
    resta: string;
    multiplicacion: string;
    division: string;
    igual: string;
    doble: string;
    mitad: string;
    triple: string;
    tercio: string;
  };
  rectaOperaciones: {
    rectaNumerica: string;
    dividendo: string;
    divisor: string;
    cociente: string;
    resto: string;
    sumando: string;
    minuendo: string;
    sustraendo: string;
    factor: string;
    producto: string;
    fraccion: string;
    numerador: string;
    denominador: string;
    numeroMixto: string;
    porcentaje: string;
    decimal: string;
  };
  geometriaMedida: {
    perimetro: string;
    area: string;
    vertice: string;
    arista: string;
    masa: string;
    capacidad: string;
    longitud: string;
    base: string;
    altura: string;
    angulo: string;
    cara: string;
    volumen: string;
    tiempo: string;
    hora: string;
    minuto: string;
    segundo: string;
  };
}

export const MATH_GLOSSARY: Record<SupportedLocale, OfficialMathGlossary> = {
  es: {
    valorPosicional: {
      unidades: 'Unidades',
      decenas: 'Decenas',
      centenas: 'Centenas',
      unidadesDeMillar: 'Unidades de millar',
      decimas: 'Décimas',
      centesimas: 'Centésimas',
      abreviaturaU: 'U',
      abreviaturaD: 'D',
      abreviaturaC: 'C',
      abreviaturaUM: 'UM',
    },
    calculo: {
      llevadasCanjes: 'Llevadas / Canjes',
      descomposicion: 'Descomposición',
      redondeo: 'Redondeo',
      estimacion: 'Estimación',
      suma: 'Suma',
      resta: 'Resta',
      multiplicacion: 'Multiplicación',
      division: 'División',
      igual: 'Igual',
      doble: 'Doble',
      mitad: 'Mitad',
      triple: 'Triple',
      tercio: 'Tercio',
    },
    rectaOperaciones: {
      rectaNumerica: 'Recta numérica',
      dividendo: 'Dividendo',
      divisor: 'Divisor',
      cociente: 'Cociente',
      resto: 'Resto',
      sumando: 'Sumando',
      minuendo: 'Minuendo',
      sustraendo: 'Sustraendo',
      factor: 'Factor',
      producto: 'Producto',
      fraccion: 'Fracción',
      numerador: 'Numerador',
      denominador: 'Denominador',
      numeroMixto: 'Número mixto',
      porcentaje: 'Porcentaje',
      decimal: 'Decimal',
    },
    geometriaMedida: {
      perimetro: 'Perímetro',
      area: 'Área',
      vertice: 'Vértice',
      arista: 'Arista',
      masa: 'Masa',
      capacidad: 'Capacidad',
      longitud: 'Longitud',
      base: 'Base',
      altura: 'Altura',
      angulo: 'Ángulo',
      cara: 'Cara',
      volumen: 'Volumen',
      tiempo: 'Tiempo',
      hora: 'Hora',
      minuto: 'Minuto',
      segundo: 'Segundo',
    },
  },
  eu: {
    valorPosicional: {
      unidades: 'Batekoak',
      decenas: 'Hamarrekoak',
      centenas: 'Ehunekoak',
      unidadesDeMillar: 'Milakoak',
      decimas: 'Hamarrenak',
      centesimas: 'Ehunenak',
      abreviaturaU: 'B',
      abreviaturaD: 'H',
      abreviaturaC: 'E',
      abreviaturaUM: 'M',
    },
    calculo: {
      llevadasCanjes: 'Bururakoak / Aldaketak',
      descomposicion: 'Deskonposizioa',
      redondeo: 'Biribiltzea',
      estimacion: 'Estimazioa',
      suma: 'Batuketa',
      resta: 'Kenketa',
      multiplicacion: 'Biderketa',
      division: 'Zatiketa',
      igual: 'Berdin',
      doble: 'Bikoitza',
      mitad: 'Erdia',
      triple: 'Hirukoitza',
      tercio: 'Heren',
    },
    rectaOperaciones: {
      rectaNumerica: 'Zenbaki-zuzena',
      dividendo: 'Zatikizuna',
      divisor: 'Zatitzailea',
      cociente: 'Zatidura',
      resto: 'Hondarra',
      sumando: 'Batugaia',
      minuendo: 'Kenkizuna',
      sustraendo: 'Kentzailea',
      factor: 'Biderkagaia',
      producto: 'Biderkadura',
      fraccion: 'Zatikia',
      numerador: 'Zenbakitzailea',
      denominador: 'Izendatzailea',
      numeroMixto: 'Zenbaki mistoa',
      porcentaje: 'Ehunekoa',
      decimal: 'Hamartarra',
    },
    geometriaMedida: {
      perimetro: 'Perimetroa',
      area: 'Azalera',
      vertice: 'Erpina',
      arista: 'Ertza',
      masa: 'Masa',
      capacidad: 'Edukiera',
      longitud: 'Luzera',
      base: 'Oinarria',
      altura: 'Altuera',
      angulo: 'Angelua',
      cara: 'Aurpegia',
      volumen: 'Bolumena',
      tiempo: 'Denbora',
      hora: 'Ordua',
      minuto: 'Minutua',
      segundo: 'Segundoa',
    },
  },
  ca: {
    valorPosicional: {
      unidades: 'Unitats',
      decenas: 'Desenes',
      centenas: 'Centenes',
      unidadesDeMillar: 'Unitats de miler',
      decimas: 'Dècimes',
      centesimas: 'Centèsimes',
      abreviaturaU: 'U',
      abreviaturaD: 'D',
      abreviaturaC: 'C',
      abreviaturaUM: 'UM',
    },
    calculo: {
      llevadasCanjes: 'Portar-ne / Canvis',
      descomposicion: 'Descomposició',
      redondeo: 'Arrodoniment',
      estimacion: 'Estimació',
      suma: 'Suma',
      resta: 'Resta',
      multiplicacion: 'Multiplicació',
      division: 'Divisió',
      igual: 'Igual',
      doble: 'Doble',
      mitad: 'Meitat',
      triple: 'Triple',
      tercio: 'Terç',
    },
    rectaOperaciones: {
      rectaNumerica: 'Recta numèrica',
      dividendo: 'Dividend',
      divisor: 'Divisor',
      cociente: 'Quocient',
      resto: 'Residu',
      sumando: 'Sumand',
      minuendo: 'Minuend',
      sustraendo: 'Substrahend',
      factor: 'Factor',
      producto: 'Producte',
      fraccion: 'Fracció',
      numerador: 'Numerador',
      denominador: 'Denominador',
      numeroMixto: 'Nombre mixt',
      porcentaje: 'Percentatge',
      decimal: 'Decimal',
    },
    geometriaMedida: {
      perimetro: 'Perímetre',
      area: 'Àrea',
      vertice: 'Vèrtex',
      arista: 'Aresta',
      masa: 'Massa',
      capacidad: 'Capacitat',
      longitud: 'Longitud',
      base: 'Base',
      altura: 'Altura',
      angulo: 'Àngul',
      cara: 'Cara',
      volumen: 'Volum',
      tiempo: 'Temps',
      hora: 'Hora',
      minuto: 'Minut',
      segundo: 'Segon',
    },
  },
  gl: {
    valorPosicional: {
      unidades: 'Unidades',
      decenas: 'Decenas',
      centenas: 'Centenas',
      unidadesDeMillar: 'Unidades de milleiro',
      decimas: 'Décimas',
      centesimas: 'Centésimas',
      abreviaturaU: 'U',
      abreviaturaD: 'D',
      abreviaturaC: 'C',
      abreviaturaUM: 'UM',
    },
    calculo: {
      llevadasCanjes: 'Levadas / Trocos',
      descomposicion: 'Descomposición',
      redondeo: 'Redondeo',
      estimacion: 'Estimación',
      suma: 'Suma',
      resta: 'Resta',
      multiplicacion: 'Multiplicación',
      division: 'División',
      igual: 'Igual',
      doble: 'Dobre',
      mitad: 'Metade',
      triple: 'Triplo',
      tercio: 'Terzo',
    },
    rectaOperaciones: {
      rectaNumerica: 'Recta numérica',
      dividendo: 'Dividendo',
      divisor: 'Divisor',
      cociente: 'Cociente',
      resto: 'Resto',
      sumando: 'Sumando',
      minuendo: 'Minuendo',
      sustraendo: 'Subtraendo',
      factor: 'Factor',
      producto: 'Produto',
      fraccion: 'Fracción',
      numerador: 'Numerador',
      denominador: 'Denominador',
      numeroMixto: 'Número mixto',
      porcentaje: 'Porcentaxe',
      decimal: 'Decimal',
    },
    geometriaMedida: {
      perimetro: 'Perímetro',
      area: 'Área',
      vertice: 'Vértice',
      arista: 'Aresta',
      masa: 'Masa',
      capacidad: 'Capacidade',
      longitud: 'Lonxitude',
      base: 'Base',
      altura: 'Altura',
      angulo: 'Ángulo',
      cara: 'Cara',
      volumen: 'Volume',
      tiempo: 'Tempo',
      hora: 'Hora',
      minuto: 'Minuto',
      segundo: 'Segundo',
    },
  },
};

export function getMathGlossary(locale: SupportedLocale): OfficialMathGlossary {
  return MATH_GLOSSARY[locale] || MATH_GLOSSARY.es;
}

/**
 * Reglas morfológicas para Euskara:
 * - Tras un número > 1, el sustantivo va SIEMPRE en singular indeterminado (ej. "5 sagar", nunca "5 sagarrak").
 * - Para n === 1, forma natural escolar: "sagar bat" (no "1 sagar").
 */
export function formatBasqueNoun(n: number | string, singularNoun: string): string {
  const numeric = typeof n === 'number' ? n : Number(String(n).replace(',', '.'));
  if (numeric === 1) {
    return `${singularNoun} bat`;
  }
  return `${n} ${singularNoun}`;
}

/**
 * Regla de elisión en Catalán:
 * "de" pasa a "d'" ante vocal (a, e, i, o, u, à, è, é, í, ò, ó, ú) o "h" muda seguida de vocal.
 */
export function formatCatalanDe(nounPhrase: string): string {
  const trimmed = nounPhrase.trim();
  if (/^(?:h)?[aeiouàèéíòóúüï]/i.test(trimmed)) {
    return `d'${trimmed}`;
  }
  return `de ${trimmed}`;
}

export function formatNumberLocale(
  value: number,
  locale: SupportedLocale,
  maxFractionDigits = 2
): string {
  if (!Number.isFinite(value)) return String(value);
  return value.toLocaleString(LOCALE_BCP47[locale] || 'es-ES', {
    maximumFractionDigits: maxFractionDigits,
  });
}

const CURSO_LABELS: Record<SupportedLocale, Record<CursoPrimaria, string>> = {
  es: {
    '1º Primaria': '1.º Primaria',
    '2º Primaria': '2.º Primaria',
    '3º Primaria': '3.º Primaria',
    '4º Primaria': '4.º Primaria',
    '5º Primaria': '5.º Primaria',
    '6º Primaria': '6.º Primaria',
  },
  eu: {
    '1º Primaria': 'LH 1',
    '2º Primaria': 'LH 2',
    '3º Primaria': 'LH 3',
    '4º Primaria': 'LH 4',
    '5º Primaria': 'LH 5',
    '6º Primaria': 'LH 6',
  },
  ca: {
    '1º Primaria': '1r de Primària',
    '2º Primaria': '2n de Primària',
    '3º Primaria': '3r de Primària',
    '4º Primaria': '4t de Primària',
    '5º Primaria': '5è de Primària',
    '6º Primaria': '6è de Primària',
  },
  gl: {
    '1º Primaria': '1.º de Primaria',
    '2º Primaria': '2.º de Primaria',
    '3º Primaria': '3.º de Primaria',
    '4º Primaria': '4.º de Primaria',
    '5º Primaria': '5.º de Primaria',
    '6º Primaria': '6.º de Primaria',
  },
};

export function formatCursoLabel(
  curso: string | null | undefined,
  locale: SupportedLocale
): string {
  if (!curso) return '';
  const dict = CURSO_LABELS[locale] || CURSO_LABELS.es;
  return (dict as Record<string, string>)[curso] || curso;
}

export function formatTrimestreLabel(
  tri: number,
  locale: SupportedLocale,
  short = false
): string {
  if (locale === 'eu') {
    return short ? `${tri}. hir.` : `${tri}. hiruhilekoa`;
  }
  if (locale === 'ca') {
    const ord = tri === 1 ? '1r' : tri === 2 ? '2n' : '3r';
    return short ? `${ord} T` : `${ord} Trimestre`;
  }
  if (locale === 'gl') {
    return short ? `${tri}.º T` : `${tri}.º Trimestre`;
  }
  return short ? `${tri}.º T` : `${tri}.º Trimestre`;
}

const SEMAFORO_LABELS: Record<SupportedLocale, Record<Exclude<GradoSemaforo, null>, string>> = {
  es: {
    Rojo: 'No Iniciado',
    Naranja: 'Iniciado',
    Amarillo: 'En Proceso',
    Verde: 'Totalmente Adquirida',
  },
  eu: {
    Rojo: 'Hasi gabe',
    Naranja: 'Hasita',
    Amarillo: 'Prozesuan',
    Verde: 'Erabat lortuta',
  },
  ca: {
    Rojo: 'No iniciat',
    Naranja: 'Iniciat',
    Amarillo: 'En procés',
    Verde: 'Totalment assolit',
  },
  gl: {
    Rojo: 'Non iniciado',
    Naranja: 'Iniciado',
    Amarillo: 'En proceso',
    Verde: 'Totalmente acadado',
  },
};

export function formatSemaforoLabel(grado: GradoSemaforo, locale: SupportedLocale): string {
  if (!grado) return '';
  return (SEMAFORO_LABELS[locale] || SEMAFORO_LABELS.es)[grado] || grado;
}

export const MODULE_TEXTS: Record<
  SupportedLocale,
  Record<
    ModuloMatematicasId,
    { titulo: string; shortLabel: string; subtitulo: string; enfoque: string; badge: string }
  >
> = {
  es: {
    gimnasio: {
      titulo: 'Misión 0 · Gimnasio',
      shortLabel: 'Misión 0',
      subtitulo: 'Entrenamiento diario CPA en 8 escalones progresivos',
      enfoque: 'Cimientos CPA',
      badge: '8 Escalones',
    },
    salon_juegos: {
      titulo: 'Salón de Juegos Matemáticos',
      shortLabel: 'Salón Juegos',
      subtitulo: 'Estrategias lúdicas y cálculo manipulativo en equipo',
      enfoque: 'Juego y cálculo',
      badge: '12 Misiones',
    },
    flash_numerico: {
      titulo: 'Flash Numérico',
      shortLabel: 'Flash Núm.',
      subtitulo: 'Retos rápidos de observación, patrones y cálculo mental',
      enfoque: 'Agilidad visual',
      badge: '12 Misiones',
    },
    laboratorio_ideal: {
      titulo: 'Laboratorio IDEAL',
      shortLabel: 'Lab. IDEAL',
      subtitulo: 'Resolución de problemas paso a paso con esquemas visuales',
      enfoque: 'Método IDEAL',
      badge: '12 Misiones',
    },
    oido_matematico: {
      titulo: 'Oído Matemático',
      shortLabel: 'Oído Mat.',
      subtitulo: 'Comprensión auditiva de situaciones reales con bloc de notas',
      enfoque: 'Escucha activa',
      badge: '12 Misiones',
    },
    maestro_numero: {
      titulo: 'Maestro del Número',
      shortLabel: 'Maestro Núm.',
      subtitulo: 'Bloques, recta numérica, relojes y geometría interactiva',
      enfoque: 'Taller visual',
      badge: '12 Misiones',
    },
    detective_imposibles: {
      titulo: 'Detective de Imposibles',
      shortLabel: 'Detective',
      subtitulo: 'Pensamiento crítico: detecta datos ocultos, sobrantes o absurdos',
      enfoque: 'Lógica crítica',
      badge: '12 Misiones',
    },
  },
  eu: {
    gimnasio: {
      titulo: '0. Misioa · Gimnasioa',
      shortLabel: '0. Misioa',
      subtitulo: 'Eguneroko CPA entrenamendua 8 maila progresibotan',
      enfoque: 'CPA oinarriak',
      badge: '8 Maila',
    },
    salon_juegos: {
      titulo: 'Matematika Joko Aretoa',
      shortLabel: 'Joko Aretoa',
      subtitulo: 'Estrategia ludikoak eta taldeko kalkulu manipulatiboa',
      enfoque: 'Jolasa eta kalkulua',
      badge: '12 Misio',
    },
    flash_numerico: {
      titulo: 'Zenbaki Flasha',
      shortLabel: 'Zenb. Flasha',
      subtitulo: 'Behaketa, ereduak eta kalkulu azkarreko erronkak',
      enfoque: 'Arintasun bisuala',
      badge: '12 Misio',
    },
    laboratorio_ideal: {
      titulo: 'IDEAL Laborategia',
      shortLabel: 'IDEAL Lab.',
      subtitulo: 'Problemak urratsez urrats ebazteko gida bisuala',
      enfoque: 'IDEAL metodoa',
      badge: '12 Misio',
    },
    oido_matematico: {
      titulo: 'Belarri Matematikoa',
      shortLabel: 'Belarri Mat.',
      subtitulo: 'Eguneroko egoeren entzumen-ulermena eta ohar-bloka',
      enfoque: 'Entzute aktiboa',
      badge: '12 Misio',
    },
    maestro_numero: {
      titulo: 'Zenbakiaren Maisua',
      shortLabel: 'Zenb. Maisua',
      subtitulo: 'Blokeak, zenbaki-zuzena, erlojuak eta geometria interaktiboa',
      enfoque: 'Tailer bisuala',
      badge: '12 Misio',
    },
    detective_imposibles: {
      titulo: 'Ezinezkoen Detektibea',
      shortLabel: 'Detektibea',
      subtitulo: 'Pentsamendu kritikoa: datu falta, soberan edo zentzugabeak antzeman',
      enfoque: 'Logika kritikoa',
      badge: '12 Misio',
    },
  },
  ca: {
    gimnasio: {
      titulo: 'Missió 0 · Gimnàs',
      shortLabel: 'Missió 0',
      subtitulo: 'Entrenament diari CPA en 8 esglaons progressius',
      enfoque: 'Fonaments CPA',
      badge: '8 Esglaons',
    },
    salon_juegos: {
      titulo: 'Saló de Jocs Matemàtics',
      shortLabel: 'Saló Jocs',
      subtitulo: 'Estratègies lúdiques i càlcul manipulatiu en equip',
      enfoque: 'Joc i càlcul',
      badge: '12 Missions',
    },
    flash_numerico: {
      titulo: 'Flaix Numèric',
      shortLabel: 'Flaix Núm.',
      subtitulo: 'Reptes ràpids d’observació, patrons i càlcul mental',
      enfoque: 'Agilitat visual',
      badge: '12 Missions',
    },
    laboratorio_ideal: {
      titulo: 'Laboratori IDEAL',
      shortLabel: 'Lab. IDEAL',
      subtitulo: 'Resolució de problemes pas a pas amb esquemes visuals',
      enfoque: 'Mètode IDEAL',
      badge: '12 Missions',
    },
    oido_matematico: {
      titulo: 'Oïda Matemàtica',
      shortLabel: 'Oïda Mat.',
      subtitulo: 'Comprensió auditiva de situacions reals amb bloc de notes',
      enfoque: 'Escolta activa',
      badge: '12 Missions',
    },
    maestro_numero: {
      titulo: 'Mestre del Nombre',
      shortLabel: 'Mestre Núm.',
      subtitulo: 'Blocs, recta numèrica, rellotges i geometria interactiva',
      enfoque: 'Taller visual',
      badge: '12 Missions',
    },
    detective_imposibles: {
      titulo: 'Detectiu d’Impossibles',
      shortLabel: 'Detectiu',
      subtitulo: 'Pensament crític: detecta dades ocultes, sobrants o absurdes',
      enfoque: 'Lògica crítica',
      badge: '12 Missions',
    },
  },
  gl: {
    gimnasio: {
      titulo: 'Misión 0 · Ximnasio',
      shortLabel: 'Misión 0',
      subtitulo: 'Adestramento diario CPA en 8 chanzos progresivos',
      enfoque: 'Cimentos CPA',
      badge: '8 Chanzos',
    },
    salon_juegos: {
      titulo: 'Salón de Xogos Matemáticos',
      shortLabel: 'Salón Xogos',
      subtitulo: 'Estratexias lúdicas e cálculo manipulativo en equipo',
      enfoque: 'Xogo e cálculo',
      badge: '12 Misións',
    },
    flash_numerico: {
      titulo: 'Flash Numérico',
      shortLabel: 'Flash Núm.',
      subtitulo: 'Retos rápidos de observación, patróns e cálculo mental',
      enfoque: 'Axilidade visual',
      badge: '12 Misións',
    },
    laboratorio_ideal: {
      titulo: 'Laboratorio IDEAL',
      shortLabel: 'Lab. IDEAL',
      subtitulo: 'Resolución de problemas paso a paso con esquemas visuais',
      enfoque: 'Método IDEAL',
      badge: '12 Misións',
    },
    oido_matematico: {
      titulo: 'Oído Matemático',
      shortLabel: 'Oído Mat.',
      subtitulo: 'Comprensión auditiva de situacións reais con bloc de notas',
      enfoque: 'Escoita activa',
      badge: '12 Misións',
    },
    maestro_numero: {
      titulo: 'Mestre do Número',
      shortLabel: 'Mestre Núm.',
      subtitulo: 'Bloques, recta numérica, reloxos e xeometría interactiva',
      enfoque: 'Obradoiro visual',
      badge: '12 Misións',
    },
    detective_imposibles: {
      titulo: 'Detective de Imposibles',
      shortLabel: 'Detective',
      subtitulo: 'Pensamento crítico: detecta datos ocultos, sobrantes ou absurdos',
      enfoque: 'Lóxica crítica',
      badge: '12 Misións',
    },
  },
};

export const HEURISTIC_BADGES_BY_LOCALE: Record<
  SupportedLocale,
  Record<string, { nombre: string; desc: string }>
> = {
  es: {
    salto_10: { nombre: 'Maestro del Salto', desc: 'Calcula con saltos de 10 y 100 con fluidez' },
    ojo_lince: { nombre: 'Ojo de Lince', desc: 'Subitiza grupos al instante sin contar uno a uno' },
    detective_pro: { nombre: 'Detective Crítico', desc: 'Detecta trampas y absurdos matemáticos' },
    oido_oro: { nombre: 'Oído de Oro', desc: 'Extrae datos de audios sin apoyo visual' },
    arquitecto_cpa: { nombre: 'Arquitecto Visual', desc: 'Visualiza fracciones, áreas y medidas' },
    estratega_ideal: { nombre: 'Estratega IDEAL', desc: 'Planifica y comprueba antes de responder' },
  },
  eu: {
    salto_10: { nombre: 'Jauziaren Maisua', desc: '10eko eta 100eko jauziekin arintasunez kalkulatzen du' },
    ojo_lince: { nombre: 'Katamotz Begi', desc: 'Taldeak berehala subitizatzen ditu banaka zenbatu gabe' },
    detective_pro: { nombre: 'Detektibe Kritikoa', desc: 'Tranpa eta zentzugabekeria matematikoak antzematen ditu' },
    oido_oro: { nombre: 'Urrezko Belarria', desc: 'Audioetatik datuak ateratzen ditu laguntza bisualik gabe' },
    arquitecto_cpa: { nombre: 'Ikus-Arkitektoa', desc: 'Zatikiak, azalerak eta neurriak ikusarazten ditu' },
    estratega_ideal: { nombre: 'IDEAL Estratega', desc: 'Erantzun aurretik planifikatu eta egiaztatzen du' },
  },
  ca: {
    salto_10: { nombre: 'Mestre del Salt', desc: 'Calcula amb salts de 10 i 100 amb fluïdesa' },
    ojo_lince: { nombre: 'Ull de Linx', desc: 'Subititza grups a l’instant sense comptar d’un en un' },
    detective_pro: { nombre: 'Detectiu Crític', desc: 'Detecta trampes i absurds matemàtics' },
    oido_oro: { nombre: 'Oïda d’Or', desc: 'Extreu dades d’àudios sense suport visual' },
    arquitecto_cpa: { nombre: 'Arquitecte Visual', desc: 'Visualitza fraccions, àrees i mesures' },
    estratega_ideal: { nombre: 'Estrateg IDEAL', desc: 'Planifica i comprova abans de respondre' },
  },
  gl: {
    salto_10: { nombre: 'Mestre do Salto', desc: 'Calcula con saltos de 10 e 100 con fluidez' },
    ojo_lince: { nombre: 'Ollo de Lince', desc: 'Subitiza grupos ao instante sen contar un a un' },
    detective_pro: { nombre: 'Detective Crítico', desc: 'Detecta trampas e absurdos matemáticos' },
    oido_oro: { nombre: 'Oído de Ouro', desc: 'Extrae datos de audios sen apoio visual' },
    arquitecto_cpa: { nombre: 'Arquitecto Visual', desc: 'Visualiza fraccións, áreas e medidas' },
    estratega_ideal: { nombre: 'Estratega IDEAL', desc: 'Planifica e comproba antes de responder' },
  },
};

export const CONCEPTUAL_ERROR_BY_LOCALE: Record<
  SupportedLocale,
  Record<ErrorConceptualTipo, { etiqueta: string; consejo: string }>
> = {
  es: {
    canjes: {
      etiqueta: 'Llevadas / Canjes de decena',
      consejo: 'Agrupa en decenas con regletas o suma por salto al 10 antes de calcular.',
    },
    unidades: {
      etiqueta: 'Conversión o mezcla de unidades',
      consejo: 'Convierte todos los datos a la misma unidad (cm, g, ml, min) antes de operar.',
    },
    datos_intrusos: {
      etiqueta: 'Distractor / Dato sobrante',
      consejo: 'Subraya la pregunta y descarta cualquier dato numérico que no responda a lo que pide.',
    },
    datos_faltantes: {
      etiqueta: 'Información incompleta o imposible',
      consejo: 'Comprueba si dispones de todos los datos necesarios antes de intentar operar.',
    },
    palabra_clave: {
      etiqueta: 'Trampa de palabra clave',
      consejo: 'No elijas la operación por una palabra aislada («más», «menos»); dibuja la relación.',
    },
    valor_posicional: {
      etiqueta: 'Valor posicional (U, D, C, UM)',
      consejo: 'Representa el número en su tabla posicional para ver cuánto vale cada cifra.',
    },
    estimacion: {
      etiqueta: 'Estimación y redondeo',
      consejo: 'Redondea a la decena o centena más cercana para anticipar el orden de magnitud.',
    },
  },
  eu: {
    canjes: {
      etiqueta: 'Bururakoak / Hamarreko aldaketak',
      consejo: 'Bildu hamarrekoetan erregeletekin edo egin jauzia 10era kalkulatu aurretik.',
    },
    unidades: {
      etiqueta: 'Unitate-bihurketa edo nahasketa',
      consejo: 'Bihurtu datu guztiak unitate berera (cm, g, ml, min) eragiketa egin aurretik.',
    },
    datos_intrusos: {
      etiqueta: 'Datu soberakina / Distraktorea',
      consejo: 'Azpimarratu galdera eta baztertu eskatzen denari erantzuten ez dion zenbakia.',
    },
    datos_faltantes: {
      etiqueta: 'Informazio osatugabea edo ezinezkoa',
      consejo: 'Egiaztatu beharrezko datu guztiak dituzun eragiketa egiten saiatu aurretik.',
    },
    palabra_clave: {
      etiqueta: 'Gako-hitzaren tranpa',
      consejo: 'Ez aukeratu eragiketa hitz bakar bategatik («gehiago», «gutxiago»); marraztu erlazioa.',
    },
    valor_posicional: {
      etiqueta: 'Leku-balioa (B, H, E, M)',
      consejo: 'Irudikatu zenbakia leku-taulan zifra bakoitzak zenbat balio duen ikusteko.',
    },
    estimacion: {
      etiqueta: 'Estimazioa eta biribiltzea',
      consejo: 'Biribildu hurbileneko hamarrekora edo ehunekora emaitza gutxi gorabehera aurreikusteko.',
    },
  },
  ca: {
    canjes: {
      etiqueta: 'Portar-ne / Canvis de desena',
      consejo: 'Agrupa en desenes amb reglets o suma per salt al 10 abans de calcular.',
    },
    unidades: {
      etiqueta: 'Conversió o barreja d’unitats',
      consejo: 'Converteix totes les dades a la mateixa unitat (cm, g, ml, min) abans d’operar.',
    },
    datos_intrusos: {
      etiqueta: 'Distractor / Dada sobrant',
      consejo: 'Subratlla la pregunta i descarta qualsevol dada numèrica que no hi respongui.',
    },
    datos_faltantes: {
      etiqueta: 'Informació incompleta o impossible',
      consejo: 'Comprova si disposes de totes les dades necessàries abans d’intentar operar.',
    },
    palabra_clave: {
      etiqueta: 'Trampa de paraula clau',
      consejo: 'No triïs l’operació per una paraula aïllada («més», «menys»); dibuixa la relació.',
    },
    valor_posicional: {
      etiqueta: 'Valor posicional (U, D, C, UM)',
      consejo: 'Representa el nombre a la taula posicional per veure quant val cada xifra.',
    },
    estimacion: {
      etiqueta: 'Estimació i arrodoniment',
      consejo: 'Arrodoneix a la desena o centena més propera per anticipar l’ordre de magnitud.',
    },
  },
  gl: {
    canjes: {
      etiqueta: 'Levadas / Trocos de decena',
      consejo: 'Agrupa en decenas con regletas ou suma por salto ao 10 antes de calcular.',
    },
    unidades: {
      etiqueta: 'Conversión ou mestura de unidades',
      consejo: 'Converte todos os datos á mesma unidade (cm, g, ml, min) antes de operar.',
    },
    datos_intrusos: {
      etiqueta: 'Distractor / Dato sobrante',
      consejo: 'Subliña a pregunta e descarta calquera dato numérico que non responda ao que pide.',
    },
    datos_faltantes: {
      etiqueta: 'Información incompleta ou imposible',
      consejo: 'Comproba se tes todos os datos necesarios antes de intentar operar.',
    },
    palabra_clave: {
      etiqueta: 'Trampa de palabra clave',
      consejo: 'Non escollas a operación por unha palabra illada («máis», «menos»); debuxa a relación.',
    },
    valor_posicional: {
      etiqueta: 'Valor posicional (U, D, C, UM)',
      consejo: 'Representa o número na táboa posicional para ver canto vale cada cifra.',
    },
    estimacion: {
      etiqueta: 'Estimación e redondeo',
      consejo: 'Redondea á decena ou centena máis próxima para anticipar a orde de magnitude.',
    },
  },
};

export function describeClockTime(hour12: number, minute: number, locale: SupportedLocale): string {
  const h = ((hour12 - 1 + 12) % 12) + 1;
  const nextH = (h % 12) + 1;
  const m = ((minute % 60) + 60) % 60;

  if (locale === 'eu') {
    const hNames: Record<number, string> = {
      1: 'ordubata',
      2: 'ordu biak',
      3: 'hirurak',
      4: 'laurak',
      5: 'bostak',
      6: 'seiak',
      7: 'zazpiak',
      8: 'zortziak',
      9: 'bederatziak',
      10: 'hamarrak',
      11: 'hamaikak',
      12: 'hamabiak',
    };
    if (m === 0) return `${hNames[h]} puntuan`;
    if (m === 15) return `${hNames[h]} eta laurden`;
    if (m === 30) return `${hNames[h]} eta erdiak`;
    if (m === 45) return `${hNames[nextH]} laurden gutxi`;
    if (m > 30) {
      const rem = 60 - m;
      return `${hNames[nextH]} ${rem} minutu gutxi`;
    }
    return `${hNames[h]} eta ${m} minutu`;
  }

  if (locale === 'ca') {
    const hCap: Record<number, string> = {
      1: "d'una",
      2: 'de dues',
      3: 'de tres',
      4: 'de quatre',
      5: 'de cinc',
      6: 'de sis',
      7: 'de set',
      8: 'de vuit',
      9: 'de nou',
      10: 'de deu',
      11: "d'onze",
      12: 'de dotze',
    };
    const hExact: Record<number, string> = {
      1: 'la una',
      2: 'les dues',
      3: 'les tres',
      4: 'les quatre',
      5: 'les cinc',
      6: 'les sis',
      7: 'les set',
      8: 'les vuit',
      9: 'les nou',
      10: 'les deu',
      11: 'les onze',
      12: 'les dotze',
    };
    if (m === 0) return `${hExact[h]} en punt`;
    if (m === 15) return `un quart ${hCap[nextH]}`;
    if (m === 30) return `dos quarts ${hCap[nextH]}`;
    if (m === 45) return `tres quarts ${hCap[nextH]}`;
    if (m < 15) return `${hExact[h]} i ${m} minuts`;
    if (m < 30) return `un quart i ${m - 15} ${hCap[nextH]}`;
    if (m < 45) return `dos quarts i ${m - 30} ${hCap[nextH]}`;
    return `tres quarts i ${m - 45} ${hCap[nextH]}`;
  }

  if (locale === 'gl') {
    const hNames: Record<number, string> = {
      1: 'a unha',
      2: 'as dúas',
      3: 'as tres',
      4: 'as catro',
      5: 'as cinco',
      6: 'as seis',
      7: 'as sete',
      8: 'as oito',
      9: 'as nove',
      10: 'as dez',
      11: 'as once',
      12: 'as doce',
    };
    if (m === 0) return `${hNames[h]} en punto`;
    if (m === 15) return `${hNames[h]} e cuarto`;
    if (m === 30) return `${hNames[h]} e media`;
    if (m === 45) return `${hNames[nextH]} menos cuarto`;
    if (m > 30) return `${hNames[nextH]} menos ${60 - m}`;
    return `${hNames[h]} e ${m}`;
  }

  // Castellano (es)
  const hNames: Record<number, string> = {
    1: 'la una',
    2: 'las dos',
    3: 'las tres',
    4: 'las cuatro',
    5: 'las cinco',
    6: 'las seis',
    7: 'las siete',
    8: 'las ocho',
    9: 'las nueve',
    10: 'las diez',
    11: 'las once',
    12: 'las doce',
  };
  if (m === 0) return `${hNames[h]} en punto`;
  if (m === 15) return `${hNames[h]} y cuarto`;
  if (m === 30) return `${hNames[h]} y media`;
  if (m === 45) return `${hNames[nextH]} menos cuarto`;
  if (m > 30) return `${hNames[nextH]} menos ${60 - m}`;
  return `${hNames[h]} y ${m}`;
}

export function getFractionReading(num: number, den: number, locale: SupportedLocale): string {
  const safeDen = Math.max(2, Math.min(12, den));
  if (locale === 'eu') {
    const denStem: Record<number, string> = {
      2: 'erdi',
      3: 'heren',
      4: 'laurden',
      5: 'bosten',
      6: 'seiren',
      7: 'zazpiren',
      8: 'zortziren',
      9: 'bederatziren',
      10: 'hamarren',
      11: 'hamaikaren',
      12: 'hamabiren',
    };
    const stem = denStem[safeDen] || `${safeDen}ren`;
    return num === 1 ? `${stem} bat` : `${num} ${stem}`;
  }
  if (locale === 'ca') {
    const sing: Record<number, string> = {
      2: 'mig',
      3: 'terç',
      4: 'quart',
      5: 'cinquè',
      6: 'sisè',
      7: 'setè',
      8: 'vuitè',
      9: 'novè',
      10: 'desè',
      11: 'onzè',
      12: 'dotzè',
    };
    const plur: Record<number, string> = {
      2: 'meitats',
      3: 'terços',
      4: 'quarts',
      5: 'cinquens',
      6: 'sisens',
      7: 'setens',
      8: 'vuitens',
      9: 'novens',
      10: 'desens',
      11: 'onzens',
      12: 'dotzens',
    };
    const word = num === 1 ? sing[safeDen] || `${safeDen}è` : plur[safeDen] || `${safeDen}ns`;
    return `${num} ${word}`;
  }
  if (locale === 'gl') {
    const sing: Record<number, string> = {
      2: 'medio',
      3: 'terzo',
      4: 'cuarto',
      5: 'quinto',
      6: 'sexto',
      7: 'sétimo',
      8: 'oitavo',
      9: 'noveno',
      10: 'décimo',
      11: 'onceavo',
      12: 'doceavo',
    };
    const plur: Record<number, string> = {
      2: 'medios',
      3: 'terzos',
      4: 'cuartos',
      5: 'quintos',
      6: 'sextos',
      7: 'sétimos',
      8: 'oitavos',
      9: 'novenos',
      10: 'décimos',
      11: 'onceavos',
      12: 'doceavos',
    };
    const word = num === 1 ? sing[safeDen] || `${safeDen}avo` : plur[safeDen] || `${safeDen}avos`;
    return `${num} ${word}`;
  }
  const sing: Record<number, string> = {
    2: 'medio',
    3: 'tercio',
    4: 'cuarto',
    5: 'quinto',
    6: 'sexto',
    7: 'séptimo',
    8: 'octavo',
    9: 'noveno',
    10: 'décimo',
    11: 'onceavo',
    12: 'doceavo',
  };
  const plur: Record<number, string> = {
    2: 'medios',
    3: 'tercios',
    4: 'cuartos',
    5: 'quintos',
    6: 'sextos',
    7: 'séptimos',
    8: 'octavos',
    9: 'novenos',
    10: 'décimos',
    11: 'onceavos',
    12: 'doceavos',
  };
  const word = num === 1 ? sing[safeDen] || `${safeDen}avo` : plur[safeDen] || `${safeDen}avos`;
  return `${num} ${word}`;
}
