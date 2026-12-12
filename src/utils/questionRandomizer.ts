// src/utils/questionRandomizer.ts
// Sistema de barajeo aleatorio y equilibrado de longitud para ejercicios de elección múltiple.
// Evita que los alumnos puedan copiarse (presentación diferente por alumno)
// y destruye el sesgo de "la opción más larga siempre es la correcta".

import { PreguntaMultipleChoice, PreguntaDiezComprension } from '../types/assessment';

/**
 * Generador de números pseudoaleatorios con semilla (Mulberry32)
 * Permite que cada alumno obtenga un orden único y reproducible durante su sesión,
 * diferente al del compañero que esté a su lado en el aula o en modo copiloto.
 */
export function crearGeneradorPRNG(semilla: string): () => number {
  let h = 0x811c9dc5;
  for (let i = 0; i < semilla.length; i++) {
    h ^= semilla.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  let s = h >>> 0;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Expansiones plausibles y pedagógicas para equilibrar distractores cortos,
 * evitando que el alumno elija la respuesta correcta por mera extensión de caracteres.
 */
const EXPANSIONES_LUGAR = [
  'en el patio exterior junto a la zona arbolada',
  'en el rincón más tranquilo y soleado del lugar',
  'cerca de la entrada principal donde no hay ruido',
  'junto al camino de piedras rodeado de arbustos',
  'en la parte alta bajo la protección del tejado',
  'alrededor de la cerca de madera entre las flores',
];

const EXPANSIONES_CAUSA = [
  'tras haber esperado pacientemente durante largo rato',
  'para intentar resolver la situación sin perder la calma',
  'porque consideraba que era la decisión más prudente',
  'con el propósito de descubrir qué ocurría en realidad',
  'para comprobar si todo continuaba en perfecto orden',
  'al notar que se producía un cambio repentino a su alrededor',
];

const EXPANSIONES_DESCRIPTIVAS = [
  'elaborado con materiales tradicionales de gran resistencia',
  'diseñado especialmente para durar con el paso de los años',
  'con acabados rústicos muy llamativos y bien conservados',
  'decorado con tonalidades naturales muy características',
  'preparado minuciosamente para cumplir su función específica',
];

const EXPANSIONES_GENERALES = [
  'según se aprecia en distintos momentos del relato',
  'con gran dedicación y prestando constante atención',
  'de forma progresiva a lo largo de toda la narración',
  'teniendo en cuenta todos los detalles del entorno',
  'siguiendo las indicaciones habituales de la historia',
];

/**
 * Enriquece un distractor corto para que alcance una longitud creíble y equilibrada.
 */
function enriquecerDistractor(distractor: string, prng: () => number, objetivoCaracteres: number): string {
  let texto = distractor.trim();
  // Quitar punto final si lo tiene para anexar limpiamente
  if (texto.endsWith('.')) {
    texto = texto.slice(0, -1);
  }

  const minuscula = texto.toLowerCase();

  let banco = EXPANSIONES_GENERALES;
  if (
    minuscula.startsWith('en ') ||
    minuscula.startsWith('bajo ') ||
    minuscula.startsWith('junto ') ||
    minuscula.startsWith('sobre ') ||
    minuscula.startsWith('hacia ')
  ) {
    banco = EXPANSIONES_LUGAR;
  } else if (
    minuscula.startsWith('porque ') ||
    minuscula.startsWith('para ') ||
    minuscula.startsWith('ya que ') ||
    minuscula.startsWith('al ')
  ) {
    banco = EXPANSIONES_CAUSA;
  } else if (
    minuscula.startsWith('de ') ||
    minuscula.startsWith('con ') ||
    minuscula.startsWith('un ') ||
    minuscula.startsWith('una ')
  ) {
    banco = EXPANSIONES_DESCRIPTIVAS;
  }

  const indiceExpansion = Math.floor(prng() * banco.length);
  const complemento = banco[indiceExpansion];

  // Si aún queda corto con respecto al objetivo, anexar de forma gramaticalmente natural
  if (texto.length + complemento.length + 3 <= objetivoCaracteres + 30) {
    if (texto.endsWith(',') || texto.endsWith(' y')) {
      return `${texto} ${complemento}`;
    }
    return `${texto} (${complemento})`;
  }

  return `${texto}, ${complemento}`;
}

/**
 * Equilibra las longitudes de las opciones para que la correcta NO sea sistemáticamente la más extensa.
 * En aproximadamente el 50%-60% de los casos, uno de los distractores será más largo que la correcta.
 */
export function equilibrarLongitudesOpciones(
  opciones: string[],
  opcionCorrectaIndex: number,
  prng: () => number = Math.random
): { opciones: string[]; opcionCorrectaIndex: number } {
  if (!opciones || opciones.length === 0) {
    return { opciones: [], opcionCorrectaIndex: 0 };
  }

  const opcionCorrecta = opciones[opcionCorrectaIndex] || opciones[0];
  const longitudCorrecta = opcionCorrecta.length;

  // Medir longitud media de los distractores
  const distractores = opciones.filter((_, idx) => idx !== opcionCorrectaIndex);
  if (distractores.length === 0) {
    return { opciones: [...opciones], opcionCorrectaIndex };
  }

  const sumaLongitudes = distractores.reduce((acc, d) => acc + d.length, 0);
  const mediaLongitudDistractores = sumaLongitudes / distractores.length;

  // Si solo hay 2 opciones (p. ej. Verdadero/Falso) o las diferencias son mínimas, no deformar los textos
  if (opciones.length <= 2) {
    return { opciones: [...opciones], opcionCorrectaIndex };
  }

  // Si la correcta es claramente más larga que los distractores (más del 35% más larga y extensa)
  const sesgoLongitudDetectado =
    (longitudCorrecta > mediaLongitudDistractores * 1.35 && longitudCorrecta > 35) ||
    longitudCorrecta > 75;

  if (!sesgoLongitudDetectado) {
    return { opciones: [...opciones], opcionCorrectaIndex };
  }

  // Índice del distractor que deliberadamente haremos MÁS LARGO que la correcta (anti-heurística de copia)
  const distractorMasLargoOffset = Math.floor(prng() * distractores.length);
  let distractorCounter = 0;

  const nuevasOpciones = opciones.map((opc, idx) => {
    if (idx === opcionCorrectaIndex) {
      return opc;
    }

    const esElDesignadoParaSerMasLargo = distractorCounter === distractorMasLargoOffset;
    distractorCounter++;

    // Si el distractor ya es largo, dejarlo o ajustarlo
    if (opc.length >= longitudCorrecta * 0.95 && !esElDesignadoParaSerMasLargo) {
      return opc;
    }

    const objetivoChars = esElDesignadoParaSerMasLargo
      ? Math.round(longitudCorrecta * 1.15) // ¡15% MÁS LARGO que la respuesta correcta!
      : Math.round(longitudCorrecta * 0.92); // Longitud similar

    return enriquecerDistractor(opc, prng, objetivoChars);
  });

  return {
    opciones: nuevasOpciones,
    opcionCorrectaIndex,
  };
}

/**
 * Baraja un array de elementos con un generador PRNG o Math.random
 * y devuelve el nuevo array junto a una función para mapear índices antiguos a nuevos.
 */
export function barajarArrayConMapeo<T>(
  elementos: T[],
  prng: () => number = Math.random
): {
  elementos: T[];
  mapaIndicesOriginalANuevo: number[];
  nuevoIndiceDe: (indiceOriginal: number) => number;
} {
  const n = elementos.length;
  const pares: { valor: T; indiceOriginal: number }[] = elementos.map((valor, indiceOriginal) => ({
    valor,
    indiceOriginal,
  }));

  // Algoritmo Fisher-Yates
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [pares[i], pares[j]] = [pares[j], pares[i]];
  }

  const mapaIndicesOriginalANuevo = new Array<number>(n);
  pares.forEach((p, nuevoIdx) => {
    mapaIndicesOriginalANuevo[p.indiceOriginal] = nuevoIdx;
  });

  return {
    elementos: pares.map((p) => p.valor),
    mapaIndicesOriginalANuevo,
    nuevoIndiceDe: (idxOrig: number) => mapaIndicesOriginalANuevo[idxOrig] ?? idxOrig,
  };
}

/**
 * Baraja las opciones de una pregunta PreguntaMultipleChoice de Mis Misiones
 * equilibrando las longitudes para que no se acierte por longitud y garantizando
 * orden aleatorio exclusivo por alumno.
 */
export function barajarPreguntaMultipleChoice(
  pregunta: PreguntaMultipleChoice,
  alumnoId: string = 'alumno_default',
  preguntaIdOIndex: string | number = 0,
  intentoToken: string = 'intento_1'
): PreguntaMultipleChoice {
  const seedStr = `${alumnoId}_mision_${pregunta.enunciado.slice(0, 15)}_${preguntaIdOIndex}_${intentoToken}`;
  const prng = crearGeneradorPRNG(seedStr);

  // 1. Equilibrar longitudes primero
  const { opciones: opcionesEquilibradas } = equilibrarLongitudesOpciones(
    pregunta.opciones,
    pregunta.opcion_correcta_index,
    prng
  );

  // 2. Barajar las opciones
  const { elementos: opcionesBarajadas, nuevoIndiceDe } = barajarArrayConMapeo(opcionesEquilibradas, prng);

  const nuevoIndiceCorrecto = nuevoIndiceDe(pregunta.opcion_correcta_index);

  return {
    ...pregunta,
    opciones: opcionesBarajadas,
    opcion_correcta_index: nuevoIndiceCorrecto,
  };
}

/**
 * Baraja y equilibra el cuestionario completo de 6 preguntas de una Misión Oculux.
 */
export function barajarCuestionarioMisiones(
  preguntas: PreguntaMultipleChoice[],
  alumnoId: string = 'alumno_default',
  misionId: string = 'mis_1',
  intentoToken: string = 'intento_1'
): PreguntaMultipleChoice[] {
  if (!preguntas || preguntas.length === 0) return [];

  return preguntas.map((p, idx) =>
    barajarPreguntaMultipleChoice(p, alumnoId, `${misionId}_${idx}`, intentoToken)
  );
}

/**
 * Baraja las opciones de una pregunta PreguntaDiezComprension de Estrategias Lectoras
 * garantizando que opcionCorrectaIndex se actualice y que las opciones no revelen
 * la respuesta por su longitud.
 */
export function barajarPreguntaDiez(
  pregunta: PreguntaDiezComprension,
  alumnoId: string = 'alumno_default',
  actividadId: string = 'act_1',
  intentoToken: string = 'intento_1'
): PreguntaDiezComprension {
  const seedStr = `${alumnoId}_estrategias_${actividadId}_${pregunta.id || pregunta.numero}_${intentoToken}`;
  const prng = crearGeneradorPRNG(seedStr);

  // 1. Equilibrar longitudes
  const { opciones: opcionesEquilibradas } = equilibrarLongitudesOpciones(
    pregunta.opciones,
    pregunta.opcionCorrectaIndex,
    prng
  );

  // 2. Barajar opciones
  const { elementos: opcionesBarajadas, nuevoIndiceDe } = barajarArrayConMapeo(opcionesEquilibradas, prng);

  const nuevoIndiceCorrecto = nuevoIndiceDe(pregunta.opcionCorrectaIndex);

  return {
    ...pregunta,
    opciones: opcionesBarajadas,
    opcionCorrectaIndex: nuevoIndiceCorrecto,
  };
}

/**
 * Baraja y equilibra las 10 preguntas de una actividad de Estrategias Lectoras.
 */
export function barajarCuestionarioDiez(
  preguntas: PreguntaDiezComprension[],
  alumnoId: string = 'alumno_default',
  actividadId: string = 'act_1',
  intentoToken: string = 'intento_1'
): PreguntaDiezComprension[] {
  if (!preguntas || preguntas.length === 0) return [];

  return preguntas.map((p) =>
    barajarPreguntaDiez(p, alumnoId, actividadId, intentoToken)
  );
}

/**
 * Baraja opciones genéricas de un minijuego (ej. homófonas, huecos ortográficos, sinónimos).
 */
export function barajarOpcionesGenericas(
  opciones: string[],
  opcionCorrecta: string,
  alumnoId: string = 'alumno',
  contextoId: string = 'contexto',
  intentoToken: string = 'intento_1'
): { opciones: string[]; opcionCorrecta: string } {
  if (!opciones || opciones.length <= 1) {
    return { opciones: [...opciones], opcionCorrecta };
  }

  const seedStr = `${alumnoId}_gen_${contextoId}_${opcionCorrecta}_${intentoToken}`;
  const prng = crearGeneradorPRNG(seedStr);

  const { elementos: barajadas } = barajarArrayConMapeo(opciones, prng);

  return {
    opciones: barajadas,
    opcionCorrecta,
  };
}
