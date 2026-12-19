import { GradoSemaforo } from './assessment';

export interface ChecklistItem {
  id: string;
  seccion?: string;
  criterio: string;
  descripcion: string;
  categoria?:
    | 'Comprensión'
    | 'Modelado CPA'
    | 'Cálculo'
    | 'Razonamiento'
    | 'Geometría'
    | 'Medida'
    | 'Presentación'
    | 'Estructura'
    | 'Cohesión'
    | 'Ortografía'
    | 'Léxico'
    | 'Oralidad';
  recomendacionRojoNaranja?: string;
  recomendacionAmarilloVerde?: string;
}

export interface ConfiguracionDiarioCriterio {
  umbralVerde: number;
  umbralAmarillo: number;
  umbralNaranja: number;
}

export interface RubricaCriterio {
  id: string;
  criterio: string;
  niveles: {
    1: string; // Rojo (1-4 · No Iniciado)
    2: string; // Naranja (5-6 · Iniciado)
    3: string; // Amarillo (7-8 · En Proceso)
    4: string; // Verde (9-10 · Adquirida)
  };
}

export interface ConfiguracionEvidencia {
  id: string; // ej: "lengua_ce4_1"
  compId: string; // ej: "lengua_ce4"
  evIndex: number;
  titulo: string;
  contextoUso?: string;
  tipoInstrumento: 'semáforo_directo' | 'checklist' | 'diario_lector' | 'rubrica';
  cursoAplicado: string;
  itemsChecklist: ChecklistItem[];
  criteriosRubrica?: RubricaCriterio[];
  configuracionDiario?: ConfiguracionDiarioCriterio;
}

export interface EvaluacionEvidenciaChecklist {
  alumnoId: string;
  compId: string;
  evIndex: number;
  trimestre?: number;
  itemsEvaluados: Record<string, GradoSemaforo>;
  notaCalculada: number;
  gradoFinal: GradoSemaforo;
  accionesMejora?: string;
  observacionesDocente?: string;
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
  fecha: string;
}

export interface PlantillaChecklist {
  tituloSugerido: string;
  contextoUso?: string;
  evIndexSugerido?: number;
  items: ChecklistItem[];
}

// Checklists oficiales digitalizadas de Matemáticas (Oculux Math · Enfoque CPA e IDEAL)
// Escala de realización: Aún NO (Rojo 1-4) · Un POCO (Naranja 5-6) · BASTANTE (Amarillo 7-8) · ¡SÍ! (Verde 9-10)
export const CHECKLISTS_DIARIO_APRENDIZAJE: Record<string, PlantillaChecklist> = {
  lengua_ce1: {
    tituloSugerido: 'Resolución de Problemas IDEAL (Cuaderno y Aula)',
    contextoUso:
      'Para evaluar en sesiones del Laboratorio IDEAL, talleres de problemas, trabajo manipulativo CPA y retos cotidianos.',
    evIndexSugerido: 1, // E2 (E1 puede vincularse a Laboratorio IDEAL)
    items: [
      {
        id: 'ce1_pr_1',
        seccion: 'I · Identificar la situación',
        categoria: 'Comprensión',
        criterio: 'Extraigo los datos útiles y descarto los datos intrusos.',
        descripcion: 'Distingue las cantidades necesarias de la información sobrante en el enunciado.',
        recomendacionRojoNaranja: 'Subrayar con dos colores: datos necesarios en azul y pregunta en rojo.',
        recomendacionAmarilloVerde: 'Detectar con rapidez si sobra o falta algún dato antes de calcular.',
      },
      {
        id: 'ce1_pr_2',
        seccion: 'D · Definir y modelar (CPA)',
        categoria: 'Modelado CPA',
        criterio: 'Represento el problema con material, barras o recta numérica.',
        descripcion: 'Plasma las relaciones parte-todo o comparación de forma visual antes de operar.',
        recomendacionRojoNaranja: 'Usar bloques Base 10 o el esquema de barras antes de escribir la operación.',
        recomendacionAmarilloVerde: 'Elegir el modelo pictórico más claro según la estructura del problema.',
      },
      {
        id: 'ce1_pr_3',
        seccion: 'E · Estrategia de resolución',
        categoria: 'Cálculo',
        criterio: 'Elijo las operaciones coherentes con el esquema planteado.',
        descripcion: 'Decide si unir, separar, comparar, repartir o reiterar sin guiarse solo por palabras clave.',
        recomendacionRojoNaranja: 'Explicar en voz alta al copiloto qué acción ocurre en la historia matemática.',
        recomendacionAmarilloVerde: 'Encadenar problemas de dos pasos justificando cada operación.',
      },
      {
        id: 'ce1_pr_4',
        seccion: 'A · Actuar y calcular',
        categoria: 'Cálculo',
        criterio: 'Ejecuto los cálculos con orden e indico las unidades.',
        descripcion: 'Opera correctamente y acompaña el resultado con la magnitud correspondiente (€, cm, kg...).',
        recomendacionRojoNaranja: 'Anotar siempre la etiqueta de unidad al lado de cada número parcial y final.',
        recomendacionAmarilloVerde: 'Comprobar la operación aplicando un cálculo mental aproximado.',
      },
      {
        id: 'ce1_pr_5',
        seccion: 'L · Logros y verificación',
        categoria: 'Razonamiento',
        criterio: 'Compruebo si mi solución tiene sentido en la realidad.',
        descripcion: 'Relee la pregunta final para confirmar coherencia y orden de magnitud.',
        recomendacionRojoNaranja: 'Preguntarse al acabar: "¿Este resultado podría ocurrir en la vida real?".',
        recomendacionAmarilloVerde: 'Proponer una comprobación inversa para validar la respuesta.',
      },
    ],
  },

  lengua_ce2: {
    tituloSugerido: 'Comprensión Matemática Auditiva y Registro',
    contextoUso:
      'Para utilizar en retos de Oído Matemático, problemas dictados, explicaciones orales de clase y puestas en común.',
    evIndexSugerido: 1, // E2 (E1 es evolución trimestral de Oído Matemático)
    items: [
      {
        id: 'ce2_om_1',
        seccion: 'Escucha y atención',
        categoria: 'Comprensión',
        criterio: 'Mantengo la atención durante todo el enunciado oral.',
        descripcion: 'Escucha el problema completo sin adelantarse a operar antes de oír la pregunta.',
        recomendacionRojoNaranja: 'Escuchar una primera vez sin lápiz para imaginar la situación.',
        recomendacionAmarilloVerde: 'Retener los datos esenciales desde la primera escucha.',
      },
      {
        id: 'ce2_om_2',
        seccion: 'Toma de notas simbólicas',
        categoria: 'Modelado CPA',
        criterio: 'Anoto cifras, magnitudes y relaciones en el bloc.',
        descripcion: 'Registra cantidades con su unidad sin perder qué representa cada número.',
        recomendacionRojoNaranja: 'Usar abreviaturas y flechas simples en el bloc para etiquetar cada dato.',
        recomendacionAmarilloVerde: 'Estructurar notas esquemáticas claras durante la audición.',
      },
      {
        id: 'ce2_om_3',
        seccion: 'Discriminación de datos',
        categoria: 'Razonamiento',
        criterio: 'Identifico datos superfluos escuchados en la crónica.',
        descripcion: 'Separa los detalles ambientales de los valores útiles para resolver la pregunta.',
        recomendacionRojoNaranja: 'Tachar en el bloc los datos que no responden a la pregunta final.',
        recomendacionAmarilloVerde: 'Explicar verbalmente qué dato se descartó y por qué.',
      },
      {
        id: 'ce2_om_4',
        seccion: 'Verbalización matemática',
        categoria: 'Oralidad',
        criterio: 'Explico con lenguaje matemático los pasos seguidos.',
        descripcion: 'Justifica oralmente la operación y el resultado final con precisión.',
        recomendacionRojoNaranja: 'Apoyarse en frases guía: "Primero junté..., después resté...".',
        recomendacionAmarilloVerde: 'Exponer estrategias alternativas con vocabulario geométrico y numérico.',
      },
    ],
  },

  lengua_ce3: {
    tituloSugerido: 'Sentido Numérico y Cálculo CPA (Aula)',
    contextoUso:
      'Para evaluar manipulación con Base 10, subitización, cálculo mental reflexivo, algoritmos abiertos y fichas del Salón.',
    evIndexSugerido: 2, // E3 (E1 es Laboratorio IDEAL, E2 es Salón de Juegos)
    items: [
      {
        id: 'ce3_cn_1',
        seccion: 'Subitización y valor posicional',
        categoria: 'Modelado CPA',
        criterio: 'Reconozco cantidades agrupadas y valor posicional (U, D, C, UM).',
        descripcion: 'Identifica agrupamientos de 5, 10 y 100 sin contar de uno en uno y descompone números.',
        recomendacionRojoNaranja: 'Practicar en Flash Numérico y con marcos de 10 y cubos Base 10.',
        recomendacionAmarilloVerde: 'Realizar descomposiciones aditivas y multiplicativas variadas con agilidad.',
      },
      {
        id: 'ce3_cn_2',
        seccion: 'Cálculo mental flexible',
        categoria: 'Cálculo',
        criterio: 'Uso estrategias mentales (amigos del 10/100, dobles, compensación).',
        descripcion: 'Aplica atajos de cálculo reflexivo adaptados al curso en sumas, restas, productos o divisiones.',
        recomendacionRojoNaranja: 'Apoyarse en parejas del 10 y saltos en la recta numérica vacía.',
        recomendacionAmarilloVerde: 'Elegir la estrategia mental más económica según los números dados.',
      },
      {
        id: 'ce3_cn_3',
        seccion: 'Conexión Concreto-Pictórico-Abstracto',
        categoria: 'Modelado CPA',
        criterio: 'Comprendo el algoritmo conectándolo con el modelo visual.',
        descripcion: 'Justifica llevadas, préstamos, repartos, fracciones o decimales desde su representación CPA.',
        recomendacionRojoNaranja: 'Representar los canjes con fichas de colores o cuadrículas antes de pasar a cifras.',
        recomendacionAmarilloVerde: 'Explicar por qué funciona el algoritmo usando el valor posicional.',
      },
      {
        id: 'ce3_cn_4',
        seccion: 'Precisión y estimación',
        categoria: 'Cálculo',
        criterio: 'Estimo antes de operar y reviso errores de cálculo.',
        descripcion: 'Anticipa un orden de resultado por redondeo y corrige errores mecánicos.',
        recomendacionRojoNaranja: 'Redondear a la decena o centena más cercana antes de empezar la cuenta.',
        recomendacionAmarilloVerde: 'Detectar desviaciones al instante comparando con su estimación inicial.',
      },
    ],
  },

  lengua_ce4: {
    tituloSugerido: 'Razonamiento Lógico y Cuaderno de Matemáticas',
    contextoUso:
      'Para evaluar el cuaderno de matemáticas, resolución paso a paso en papel, sudokus, secuencias, patrones y trabajo manuscrito.',
    evIndexSugerido: 1, // E2
    items: [
      {
        id: 'ce4_rl_1',
        seccion: 'Orden y claridad del cuaderno',
        categoria: 'Presentación',
        criterio: 'Presento el cuaderno limpio, con fecha, márgenes y cifras alineadas.',
        descripcion: 'Alinea unidades, decenas, comas decimales o fracciones y separa visualmente cada apartado.',
        recomendacionRojoNaranja: 'Usar cuadrícula como guía dejando al menos dos cuadros entre operaciones.',
        recomendacionAmarilloVerde: 'Organizar el cuaderno con encabezados, recuadros de solución y limpieza ejemplar.',
      },
      {
        id: 'ce4_rl_2',
        seccion: 'Registro del proceso',
        categoria: 'Modelado CPA',
        criterio: 'Dejo constancia de los pasos intermedios, dibujos o esquemas.',
        descripcion: 'Muestra cómo ha pensado el reto en lugar de escribir únicamente un número suelto.',
        recomendacionRojoNaranja: 'Escribir "Datos · Dibujo/Operación · Solución" en cada problema del cuaderno.',
        recomendacionAmarilloVerde: 'Acompañar la resolución con explicaciones breves y claras del razonamiento.',
      },
      {
        id: 'ce4_rl_3',
        seccion: 'Patrones, lógica y regularidades',
        categoria: 'Razonamiento',
        criterio: 'Detecto patrones y aplico descarte lógico sin probar al azar.',
        descripcion: 'Identifica reglas en series numéricas, sudokus, cuadrados mágicos o juegos estratégicos.',
        recomendacionRojoNaranja: 'Verbalizar la regla que cambia de un término al siguiente antes de completar.',
        recomendacionAmarilloVerde: 'Anticipar jugadas o generalizar la regla de formación de la serie.',
      },
      {
        id: 'ce4_rl_4',
        seccion: 'Revisión y autocorrección',
        categoria: 'Razonamiento',
        criterio: 'Reviso mis pasos, detecto fallos y me autocorrijo en el cuaderno.',
        descripcion: 'Tacha ordenadamente o rectifica errores tras comprobar restricciones y operaciones.',
        recomendacionRojoNaranja: 'Hacer una pausa de comprobación antes de dar el ejercicio por terminado.',
        recomendacionAmarilloVerde: 'Valorar sus autocorrecciones explicando dónde estuvo el despiste inicial.',
      },
    ],
  },

  lengua_ce5: {
    tituloSugerido: 'Geometría, Espacialidad y Medida',
    contextoUso:
      'Para evaluar composiciones de Tangram, clasificación de polígonos y cuerpos, lectura del reloj y conversiones de medida.',
    evIndexSugerido: 1, // E2 (E1 es Maestro del Número)
    items: [
      {
        id: 'ce5_gm_1',
        seccion: 'Orientación y geometría',
        categoria: 'Geometría',
        criterio: 'Identifico figuras, ángulos y transformaciones (giros y simetrías).',
        descripcion: 'Reconoce propiedades de polígonos/cuerpos y orienta piezas espaciales en el plano.',
        recomendacionRojoNaranja: 'Manipular piezas físicas o Tangram rotando paso a paso con plantillas guía.',
        recomendacionAmarilloVerde: 'Describir propiedades geométricas con precisión (vértices, lados paralelos, ángulos).',
      },
      {
        id: 'ce5_gm_2',
        seccion: 'Medida y estimación de magnitudes',
        categoria: 'Medida',
        criterio: 'Estimo y mido longitud, masa, capacidad, dinero o tiempo con las unidades adecuadas.',
        descripcion: 'Elige el instrumento y unidad pertinentes y lee correctamente relojes, reglas y balanzas.',
        recomendacionRojoNaranja: 'Asociar unidades reales a objetos cotidianos del aula antes de calcular.',
        recomendacionAmarilloVerde: 'Realizar estimaciones ajustadas y conversiones entre unidades con seguridad.',
      },
      {
        id: 'ce5_gm_3',
        seccion: 'Perímetro y área',
        categoria: 'Geometría',
        criterio: 'Calculo perímetros, áreas y fracciones visuales sin confundir conceptos.',
        descripcion: 'Diferencia contorno (perímetro) de superficie (área) y representa fracciones de figura.',
        recomendacionRojoNaranja: 'Repasar el contorno con un color y colorear el interior con otro sobre cuadrícula.',
        recomendacionAmarilloVerde: 'Descomponer figuras compuestas en rectángulos o triángulos para hallar su área.',
      },
    ],
  },
};

// Mapeo oficial de evidencias automáticas conectadas a módulos de Oculux Math
export const ORIGEN_MODULO_EVIDENCIAS: Record<
  string,
  Partial<Record<number, { modulo: string; etiquetaCorta: string; esTrimestral?: boolean }>>
> = {
  lengua_ce1: {
    0: { modulo: 'Laboratorio IDEAL', etiquetaCorta: 'Laboratorio IDEAL' },
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Problemas IDEAL' },
  },
  lengua_ce2: {
    0: { modulo: 'Oído Matemático', etiquetaCorta: 'Oído Matemático (trimestral)', esTrimestral: true },
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Comprensión Oral Mat.' },
  },
  lengua_ce3: {
    0: { modulo: 'Laboratorio IDEAL', etiquetaCorta: 'Laboratorio IDEAL' },
    1: { modulo: 'Salón de Juegos', etiquetaCorta: 'Salón Juegos / Misión 0' },
    2: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Cálculo CPA' },
  },
  lengua_ce4: {
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Lógica y Cuaderno' },
  },
  lengua_ce5: {
    0: { modulo: 'Maestro del Número', etiquetaCorta: 'Maestro del Número' },
    1: { modulo: 'Checklist PDF', etiquetaCorta: 'Checklist Geometría y Medida' },
  },
  lengua_ce6: {
    0: { modulo: 'Flash Numérico', etiquetaCorta: 'Flash Numérico' },
    1: { modulo: 'Detective de Imposibles', etiquetaCorta: 'Detective de Imposibles' },
  },
  lengua_ce7: {
    0: { modulo: 'Bitácora de Misiones', etiquetaCorta: 'Bitácora y Copiloto' },
  },
};

// Plantillas agrupadas por competencia (compatibilidad + selector en configuración)
export const PLANTILLAS_CHECKLIST_CURRICULARES: Record<
  string,
  Record<string, PlantillaChecklist>
> = {
  lengua_ce1: {
    'Oculux Math · Problemas IDEAL': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce1,
  },
  lengua_ce2: {
    'Oculux Math · Oído Matemático': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce2,
  },
  lengua_ce3: {
    'Oculux Math · Sentido Numérico y CPA': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce3,
  },
  lengua_ce4: {
    'Oculux Math · Lógica y Cuaderno': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce4,
  },
  lengua_ce5: {
    'Oculux Math · Geometría y Medida': CHECKLISTS_DIARIO_APRENDIZAJE.lengua_ce5,
  },
};

export function getDefaultConfiguracionesEvidencias(
  cursoActual: string
): Record<string, ConfiguracionEvidencia> {
  const res: Record<string, ConfiguracionEvidencia> = {};

  (['lengua_ce1', 'lengua_ce2', 'lengua_ce3', 'lengua_ce4', 'lengua_ce5'] as const).forEach((compId) => {
    const p = CHECKLISTS_DIARIO_APRENDIZAJE[compId];
    const evIndex = p.evIndexSugerido ?? 1;
    const key = `${compId}_${evIndex}`;
    res[key] = {
      id: key,
      compId,
      evIndex,
      titulo: p.tituloSugerido,
      contextoUso: p.contextoUso,
      tipoInstrumento: 'checklist',
      cursoAplicado: cursoActual,
      itemsChecklist: p.items,
    };
  });

  res['lengua_ce7_0'] = {
    id: 'lengua_ce7_0',
    compId: 'lengua_ce7',
    evIndex: 0,
    titulo: 'E1: Bitácora de Misiones y Copiloto',
    tipoInstrumento: 'diario_lector',
    cursoAplicado: cursoActual,
    itemsChecklist: [],
    configuracionDiario: {
      umbralVerde: cursoActual.includes('1º') ? 3 : 4,
      umbralAmarillo: 2,
      umbralNaranja: 1,
    },
  };

  return res;
}

// Conversión de grado semáforo a valor numérico estándar
export function gradoSemaforoANumero(g: GradoSemaforo): number {
  switch (g) {
    case 'Rojo':
      return 3.5;
    case 'Naranja':
      return 5.5;
    case 'Amarillo':
      return 7.5;
    case 'Verde':
      return 9.5;
    default:
      return 0;
  }
}

// Conversión de valor numérico a grado semáforo estándar
export function numeroAGradoSemaforo(n: number): GradoSemaforo {
  if (n < 5) return 'Rojo';
  if (n < 7) return 'Naranja';
  if (n < 9) return 'Amarillo';
  return 'Verde';
}

// Cálculo automático sobre los ítems valorados hasta el momento (permite guardado parcial durante el trimestre)
export function calcularResultadoChecklist(
  items: ChecklistItem[],
  evaluaciones: Record<string, GradoSemaforo>
): {
  nota: number;
  grado: GradoSemaforo;
  conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number>;
  totalEvaluados: number;
} {
  let suma = 0;
  let count = 0;
  const conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number> = {
    Rojo: 0,
    Naranja: 0,
    Amarillo: 0,
    Verde: 0,
  };

  items.forEach((it) => {
    const g = evaluaciones[it.id];
    if (g) {
      suma += gradoSemaforoANumero(g);
      count++;
      conteo[g]++;
    }
  });

  if (count === 0) {
    return { nota: 0, grado: null, conteo, totalEvaluados: 0 };
  }

  const media = parseFloat((suma / count).toFixed(1));
  return {
    nota: media,
    grado: numeroAGradoSemaforo(media),
    conteo,
    totalEvaluados: count,
  };
}

// Generador de recomendaciones pedagógicas automáticas inmediatas según los ítems marcados
export function generarRecomendacionesDesdeChecklist(
  items: ChecklistItem[],
  evaluaciones: Record<string, GradoSemaforo>,
  alumnoNombre: string,
  curso: string
): {
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
} {
  const evaluados = items.filter((it) => Boolean(evaluaciones[it.id]));
  const itemsEnRojoONaranja = evaluados.filter(
    (it) => evaluaciones[it.id] === 'Rojo' || evaluaciones[it.id] === 'Naranja'
  );
  const itemsEnAmarillo = evaluados.filter((it) => evaluaciones[it.id] === 'Amarillo');

  const recsAlumno: string[] = [];
  const pautasDocente: string[] = [];

  if (evaluados.length === 0) {
    return {
      recomendacionesAlumno: [
        'Checklist iniciada: marca los ítems que vayas observando a lo largo del trimestre.',
      ],
      pautasAulaDocente: [
        'Puedes guardar observaciones y acciones de mejora en cualquier momento sin completar todos los ítems.',
      ],
      comentarioBoletin: `${alumnoNombre} se encuentra en seguimiento trimestral continuo en ${curso}.`,
    };
  }

  if (itemsEnRojoONaranja.length > 0) {
    itemsEnRojoONaranja.forEach((it) => {
      recsAlumno.push(
        it.recomendacionRojoNaranja
          ? `${it.criterio} — ${it.recomendacionRojoNaranja}`
          : `${it.criterio} — Reforzar con ejemplos visuales y práctica guiada.`
      );
      pautasDocente.push(`Reforzar "${it.criterio}" con apoyo visual y práctica guiada.`);
    });
  } else if (itemsEnAmarillo.length > 0) {
    itemsEnAmarillo.forEach((it) => {
      if (it.recomendacionAmarilloVerde) {
        recsAlumno.push(`${it.criterio} — ${it.recomendacionAmarilloVerde}`);
      }
    });
    pautasDocente.push('Fomentar la autonomía y la revisión previa en los ítems en proceso.');
  } else {
    recsAlumno.push('Excelente evolución en los ítems observados hasta el momento.');
    pautasDocente.push('Proponer retos de ampliación o ayuda entre iguales.');
  }

  let comentarioBoletin = '';
  if (itemsEnRojoONaranja.length > 0) {
    const nombresCriterios = itemsEnRojoONaranja
      .slice(0, 2)
      .map((i) => i.criterio.replace(/\.$/, '').toLowerCase())
      .join(' y ');
    comentarioBoletin = `${alumnoNombre} progresa en ${curso}; como acción de mejora prioritaria seguiremos reforzando ${nombresCriterios}.`;
  } else if (itemsEnAmarillo.length > 0) {
    comentarioBoletin = `${alumnoNombre} muestra un buen desempeño en ${curso}, consolidando con constancia los objetivos trabajados.`;
  } else {
    comentarioBoletin = `Excelente desempeño de ${alumnoNombre} en los indicadores observados hasta el momento en ${curso}.`;
  }

  return {
    recomendacionesAlumno: recsAlumno.slice(0, 4),
    pautasAulaDocente: pautasDocente.slice(0, 3),
    comentarioBoletin,
  };
}

// ============================================================================
// RÚBRICAS PREDETERMINADAS OFICIALES (Oculux Math · LOMLOE Primaria)
// Escala 1-4 equivalente a Semáforo: 1=Rojo (1-4), 2=Naranja (5-6), 3=Amarillo (7-8), 4=Verde (9-10)
// ============================================================================

export interface PlantillaRubrica {
  id: string;
  compId: string;
  tituloSugerido: string;
  etiquetaCorta: string;
  contextoUso: string;
  criterios: RubricaCriterio[];
}

export const RUBRICAS_PREDETERMINADAS: Record<string, PlantillaRubrica> = {
  lengua_ce1: {
    id: 'rubrica_ideal_problemas',
    compId: 'lengua_ce1',
    tituloSugerido: 'Rúbrica Resolución de Problemas (IDEAL)',
    etiquetaCorta: 'Problemas IDEAL',
    contextoUso: 'Evaluación criterial de comprensión de enunciados, modelado CPA, estrategia de cálculo y verificación.',
    criterios: [
      {
        id: 'rub_id_1',
        criterio: 'COMPRENSIÓN DE DATOS E INTRUSOS',
        niveles: {
          1: 'Opera de forma mecánica guiándose por palabras clave sin comprender el enunciado ni detectar datos sobrantes.',
          2: 'Identifica los datos numéricos principales con ayuda, pero incluye datos intrusos o no percibe cuando falta un dato.',
          3: 'Diferencia datos relevantes e intrusos y formula claramente qué pide la pregunta del problema.',
          4: 'Analiza con autonomía enunciados complejos, filtra datos irrelevantes y plantea el objetivo matemático con exactitud.',
        },
      },
      {
        id: 'rub_id_2',
        criterio: 'MODELADO VISUAL (CPA / BARRAS)',
        niveles: {
          1: 'No logra representar la situación ni con material manipulativo ni mediante dibujo o esquema.',
          2: 'Representa cantidades aisladas con apoyo visual, pero sin reflejar la relación parte-todo o comparación.',
          3: 'Dibuja un esquema de barras o recta numérica coherente antes de elegir la operación.',
          4: 'Modeliza con fluidez en esquemas visuales y conecta directamente la representación pictórica con las operaciones.',
        },
      },
      {
        id: 'rub_id_3',
        criterio: 'ESTRATEGIA Y VERIFICACIÓN FINAL',
        niveles: {
          1: 'Elige operaciones al azar y acepta resultados absurdos sin revisar las unidades ni la pregunta.',
          2: 'Aplica una estrategia válida en problemas de un paso con guía, pero olvida comprobar si el resultado tiene sentido.',
          3: 'Resuelve problemas de uno o dos pasos e indica las unidades y una comprobación básica al final.',
          4: 'Justifica cada paso IDEAL, estima el orden de magnitud previo y valida su solución con una estrategia inversa.',
        },
      },
    ],
  },

  lengua_ce2: {
    id: 'rubrica_oido_matematico',
    compId: 'lengua_ce2',
    tituloSugerido: 'Rúbrica Oído Matemático y Registro',
    etiquetaCorta: 'Oído Matemático',
    contextoUso: 'Evaluación de escucha matemática activa, registro simbólico en el bloc, descarte de intrusos y verbalización.',
    criterios: [
      {
        id: 'rub_om_1',
        criterio: 'ESCUCHA ACTIVA Y RETENCIÓN',
        niveles: {
          1: 'Pierde el hilo del enunciado oral y no logra retener las magnitudes principales ni la pregunta.',
          2: 'Retiene cifras sueltas si se repite el audio, pero confunde a qué magnitud o unidad pertenece cada número.',
          3: 'Mantiene la atención durante la crónica oral y capta los datos esenciales y la pregunta planteada.',
          4: 'Comprende con agilidad problemas orales complejos al primer intento reteniendo relaciones y condiciones.',
        },
      },
      {
        id: 'rub_om_2',
        criterio: 'REGISTRO SIMBÓLICO EN EL BLOC',
        niveles: {
          1: 'No toma notas o escribe números aislados sin orden ni relación.',
          2: 'Anota algunas cantidades de forma desordenada, mezclando datos útiles e intrusos.',
          3: 'Organiza datos relevantes con etiquetas claras en el bloc digital o en papel.',
          4: 'Sintetiza datos, unidades y relaciones en esquemas breves y limpios que guían inmediatamente la resolución.',
        },
      },
      {
        id: 'rub_om_3',
        criterio: 'JUSTIFICACIÓN ORAL DEL PROCESO',
        niveles: {
          1: 'Dice únicamente un número final sin poder explicar qué operación usó ni por qué.',
          2: 'Explica parcialmente qué sumó o restó con preguntas guía del docente o compañero.',
          3: 'Expresa con claridad la estrategia empleada y qué datos fueron necesarios.',
          4: 'Argumenta con vocabulario matemático preciso cada paso, incluyendo por qué descartó los datos superfluos.',
        },
      },
    ],
  },

  lengua_ce3: {
    id: 'rubrica_calculo_cpa',
    compId: 'lengua_ce3',
    tituloSugerido: 'Rúbrica Sentido Numérico y Cálculo (CPA)',
    etiquetaCorta: 'Cálculo CPA',
    contextoUso: 'Evaluación criterial de subitización, valor posicional, cálculo mental reflexivo, operaciones y estimación.',
    criterios: [
      {
        id: 'rub_cp_1',
        criterio: 'SUBITIZACIÓN Y VALOR POSICIONAL',
        niveles: {
          1: 'Cuenta siempre de uno en uno y confunde el valor posicional de unidades, decenas, centenas o decimales.',
          2: 'Reconoce agrupamientos pequeños visualmente, pero necesita apoyo en descomposiciones y canjes.',
          3: 'Subitiza marcos y bloques Base 10 con soltura y descompone números según su valor posicional.',
          4: 'Domina equivalencias, composiciones variadas y órdenes de magnitud con gran rapidez y seguridad.',
        },
      },
      {
        id: 'rub_cp_2',
        criterio: 'CÁLCULO MENTAL Y ESTRATEGIAS FLEXIBLES',
        niveles: {
          1: 'Depende del conteo con dedos o de memoria rígida y se bloquea en cálculos mentales sencillos.',
          2: 'Utiliza estrategias básicas como amigos del 10 con lentitud o fallos puntuales en llevadas.',
          3: 'Aplica con eficacia dobles, redondeo, compensación y tablas conocidas según el reto.',
          4: 'Selecciona de forma óptima distintas estrategias de cálculo mental relámpago con muy alta precisión.',
        },
      },
      {
        id: 'rub_cp_3',
        criterio: 'ALGORITMOS, FRACCIONES Y ESTIMACIÓN',
        niveles: {
          1: 'Comete errores frecuentes en la colocación de cifras o aplica algoritmos sin comprender su sentido.',
          2: 'Resuelve operaciones directas con apoyo visual, pero presenta errores al cambiar de formato o en canjes.',
          3: 'Opera con corrección conectando el modelo concreto/pictórico con el símbolo y estima el resultado aproximado.',
          4: 'Opera con precisión en distintos registros (enteros, fracciones, decimales) y detecta desviaciones al instante.',
        },
      },
    ],
  },

  lengua_ce4: {
    id: 'rubrica_razonamiento_cuaderno',
    compId: 'lengua_ce4',
    tituloSugerido: 'Rúbrica Razonamiento Lógico y Cuaderno',
    etiquetaCorta: 'Lógica y Cuaderno',
    contextoUso: 'Evaluación del cuaderno de matemáticas, resolución paso a paso en papel, patrones, sudokus y autorregulación.',
    criterios: [
      {
        id: 'rub_rl_1',
        criterio: 'PRESENTACIÓN, ORDEN Y ALINEACIÓN',
        niveles: {
          1: 'Presenta el cuaderno desordenado, sin alineación por valor posicional y con trazos difíciles de leer.',
          2: 'Mantiene cierta legibilidad en operaciones sueltas, pero mezcla apartados o descuida la limpieza y márgenes.',
          3: 'Cuaderno ordenado y legible, con cifras bien alineadas y separación clara entre datos, operaciones y solución.',
          4: 'Presentación ejemplar con títulos, esquemas visuales limpios, unidades indicadas y estructura impecable.',
        },
      },
      {
        id: 'rub_rl_2',
        criterio: 'PROCESO PASO A PASO Y MODELADO',
        niveles: {
          1: 'Escribe solo respuestas sueltas sin mostrar cálculos, dibujos ni razonamiento intermedio.',
          2: 'Anota operaciones incompletas o sin explicar de dónde salen los números utilizados.',
          3: 'Registra de forma ordenada datos, dibujo o esquema CPA y las operaciones completas.',
          4: 'Documenta con total claridad el camino lógico seguido, justificando cada paso intermedio y la respuesta.',
        },
      },
      {
        id: 'rub_rl_3',
        criterio: 'PATRONES, LÓGICA Y ESTRATEGIA',
        niveles: {
          1: 'Prueba valores al azar en series, sudokus o retos lógicos sin comprobar las condiciones.',
          2: 'Identifica regularidades muy simples con ayuda, pero se bloquea ante pautas con dos criterios.',
          3: 'Aplica el descarte lógico y detecta regularidades numéricas o geométricas anticipando pasos.',
          4: 'Formula estrategias óptimas, generaliza reglas de formación y resuelve retos lógicos con rigor.',
        },
      },
      {
        id: 'rub_rl_4',
        criterio: 'VERIFICACIÓN Y AUTOCORRECCIÓN',
        niveles: {
          1: 'No revisa su trabajo tras escribirlo y repite errores evidentes sin advertirlos.',
          2: 'Localiza algún fallo únicamente cuando el docente o compañero le señala dónde mirar.',
          3: 'Revisa unidades, operaciones y sentido de la solución detectando errores antes de entregar.',
          4: 'Se autocorrije de forma autónoma y reflexiva, contrastando su resultado con estimaciones previas.',
        },
      },
    ],
  },

  lengua_ce5: {
    id: 'rubrica_geometria_medida',
    compId: 'lengua_ce5',
    tituloSugerido: 'Rúbrica Geometría y Medida Aplicada',
    etiquetaCorta: 'Geometría y Medida',
    contextoUso: 'Evaluación criterial de orientación espacial, Tangram, propiedades geométricas, unidades de medida, áreas y tiempo.',
    criterios: [
      {
        id: 'rub_gm_1',
        criterio: 'SENTIDO ESPACIAL Y GEOMETRÍA',
        niveles: {
          1: 'Presenta dificultad para orientar piezas, reconocer polígonos básicos o diferenciar giros y simetrías.',
          2: 'Completa figuras con guías internas marcadas y nombra formas elementales con apoyo.',
          3: 'Compone siluetas rotando piezas, clasifica polígonos/cuerpos por lados, vértices y ángulos.',
          4: 'Visualiza giros, simetrías y composiciones complejas sin guías y argumenta propiedades geométricas.',
        },
      },
      {
        id: 'rub_gm_2',
        criterio: 'MAGNITUDES, EQUIVALENCIAS Y TIEMPO',
        niveles: {
          1: 'Confunde magnitudes (longitud, masa, capacidad, dinero o tiempo) y no domina conversiones simples.',
          2: 'Realiza medidas directas con instrumentos, pero falla al transformar unidades equivalentes.',
          3: 'Lee relojes, mide con precisión y aplica equivalencias métricas y monetarias del curso.',
          4: 'Estima con gran ajuste y convierte con fluidez unidades métricas, sexagesimales y compuestas.',
        },
      },
      {
        id: 'rub_gm_3',
        criterio: 'PERÍMETROS, ÁREAS Y REPRESENTACIÓN',
        niveles: {
          1: 'Confunde perímetro con área o suma longitudes sin relación con la figura.',
          2: 'Calcula perímetros sencillos contando unidades en cuadrícula con apoyo visual.',
          3: 'Diferencia con claridad contorno y superficie y calcula perímetros y áreas básicas.',
          4: 'Resuelve problemas geométricos con áreas compuestas y justifica sus cálculos espaciales.',
        },
      },
    ],
  },
};

export const PLANTILLAS_RUBRICA_DISPONIBLES: PlantillaRubrica[] = [
  RUBRICAS_PREDETERMINADAS.lengua_ce1,
  RUBRICAS_PREDETERMINADAS.lengua_ce2,
  RUBRICAS_PREDETERMINADAS.lengua_ce3,
  RUBRICAS_PREDETERMINADAS.lengua_ce4,
  RUBRICAS_PREDETERMINADAS.lengua_ce5,
];

export function gradoSemaforoANivelRubrica(g: GradoSemaforo): 1 | 2 | 3 | 4 | null {
  switch (g) {
    case 'Rojo':
      return 1;
    case 'Naranja':
      return 2;
    case 'Amarillo':
      return 3;
    case 'Verde':
      return 4;
    default:
      return null;
  }
}

export function calcularResultadoRubrica(
  criterios: RubricaCriterio[],
  evaluaciones: Record<string, GradoSemaforo>
): {
  nota: number;
  grado: GradoSemaforo;
  conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number>;
  totalEvaluados: number;
} {
  let suma = 0;
  let count = 0;
  const conteo: Record<'Rojo' | 'Naranja' | 'Amarillo' | 'Verde', number> = {
    Rojo: 0,
    Naranja: 0,
    Amarillo: 0,
    Verde: 0,
  };

  criterios.forEach((cr) => {
    const g = evaluaciones[cr.id];
    if (g) {
      suma += gradoSemaforoANumero(g);
      count++;
      conteo[g]++;
    }
  });

  if (count === 0) {
    return { nota: 0, grado: null, conteo, totalEvaluados: 0 };
  }

  const media = parseFloat((suma / count).toFixed(1));
  return {
    nota: media,
    grado: numeroAGradoSemaforo(media),
    conteo,
    totalEvaluados: count,
  };
}

export function generarRecomendacionesDesdeRubrica(
  criterios: RubricaCriterio[],
  evaluaciones: Record<string, GradoSemaforo>,
  alumnoNombre: string,
  curso: string
): {
  recomendacionesAlumno: string[];
  pautasAulaDocente: string[];
  comentarioBoletin: string;
} {
  const evaluados = criterios.filter((c) => Boolean(evaluaciones[c.id]));
  const enRefuerzo = evaluados.filter(
    (c) => evaluaciones[c.id] === 'Rojo' || evaluaciones[c.id] === 'Naranja'
  );
  const enProceso = evaluados.filter((c) => evaluaciones[c.id] === 'Amarillo');

  if (evaluados.length === 0) {
    return {
      recomendacionesAlumno: [
        'Rúbrica preparada: selecciona el nivel (1 a 4) observado en cada criterio.',
      ],
      pautasAulaDocente: [
        'Puedes guardar valoraciones parciales de la rúbrica y completarlas durante el trimestre.',
      ],
      comentarioBoletin: `${alumnoNombre} se encuentra en evaluación continua mediante rúbrica en ${curso}.`,
    };
  }

  const recsAlumno: string[] = [];
  const pautasDocente: string[] = [];

  if (enRefuerzo.length > 0) {
    enRefuerzo.forEach((c) => {
      recsAlumno.push(`${c.criterio}: avanzar hacia «${c.niveles[3]}»`);
      pautasDocente.push(`Reforzar el criterio "${c.criterio}" con práctica guiada y modelado.`);
    });
  } else if (enProceso.length > 0) {
    enProceso.forEach((c) => {
      recsAlumno.push(`${c.criterio}: consolidar hacia nivel 4 («${c.niveles[4]}»)`);
    });
    pautasDocente.push('Promover la autoevaluación con los descriptores del nivel 4 de la rúbrica.');
  } else {
    recsAlumno.push('Desempeño sobresaliente en todos los criterios evaluados de la rúbrica.');
    pautasDocente.push('Proponer tareas de ampliación y tutoría entre iguales.');
  }

  let comentarioBoletin = '';
  if (enRefuerzo.length > 0) {
    const nombres = enRefuerzo
      .slice(0, 2)
      .map((c) => c.criterio.toLowerCase())
      .join(' y ');
    comentarioBoletin = `${alumnoNombre} progresa en ${curso}; según la rúbrica, priorizaremos el refuerzo en ${nombres}.`;
  } else if (enProceso.length > 0) {
    comentarioBoletin = `${alumnoNombre} muestra un desarrollo adecuado en los criterios de la rúbrica en ${curso}, consolidando los niveles superiores.`;
  } else {
    comentarioBoletin = `Excelente desempeño de ${alumnoNombre} en todos los criterios evaluados mediante rúbrica en ${curso}.`;
  }

  return {
    recomendacionesAlumno: recsAlumno.slice(0, 4),
    pautasAulaDocente: pautasDocente.slice(0, 3),
    comentarioBoletin,
  };
}

