import type { CursoPrimaria, ModuloMatematicasId } from './types';

export type WorkModelModuleKey = 'gimnasio' | 'oido_maestro' | 'maestro_numero' | 'ideal';

export const WORK_MODEL_NONE_ID = 'libre';

export interface WorkModelCatalogItem {
  id: string;
  moduleId: WorkModelModuleKey;
  category: string;
  label: string;
  summary: string;
  steps: string[];
  operationTags?: string[];
  visualHint?: string;
}

export interface AttachedWorkModel {
  id: string;
  moduleId: WorkModelModuleKey;
  category?: string;
  label: string;
  steps: string[];
  teacherNote?: string;
}

export interface PaperWorksheetSession {
  id: string;
  qrShortCode: string;
  moduleId: ModuloMatematicasId;
  curso: CursoPrimaria;
  title: string;
  missionId?: string;
  groupMode?: 'individual' | 'parejas_cooperativas' | 'trio_cooperativo';
  workModel?: AttachedWorkModel | null;
  createdAt: string;
}

export const WORK_MODEL_MODULE_LABELS: Record<WorkModelModuleKey, string> = {
  gimnasio: 'Gimnasio Matemático',
  oido_maestro: 'Oído Maestro',
  maestro_numero: 'Maestro del Número',
  ideal: 'Laboratorio IDEAL',
};

export const WORK_MODELS_BY_MODULE: Record<WorkModelModuleKey, WorkModelCatalogItem[]> = {
  gimnasio: [
    // Multiplicación
    {
      id: 'gim_mult_estandar',
      moduleId: 'gimnasio',
      category: 'Multiplicación',
      label: 'Algoritmo estándar (U, D, C...)',
      summary: 'Coloca cada cifra en su columna y alinea los productos parciales.',
      steps: [
        'Multiplica primero por las Unidades (U) de derecha a izquierda.',
        'Al pasar a las Decenas (D), coloca un punto o cero debajo de las U.',
        'Suma los productos parciales respetando las columnas U, D, C, UM, DM, CM.',
      ],
      operationTags: ['multiplicacion', 'mult', '2_cifras', '3_cifras', 'tabla'],
      visualHint: 'U → D (·) → C (··)',
    },
    {
      id: 'gim_mult_area',
      moduleId: 'gimnasio',
      category: 'Multiplicación',
      label: 'Modelo de área (2×2)',
      summary: 'Divide el rectángulo en partes (decenas y unidades) y suma las áreas.',
      steps: [
        'Descompón cada factor en decenas y unidades (ej. 36 = 30 + 6).',
        'Multiplica cada fila por cada columna dentro de las 4 cajas.',
        'Suma los 4 resultados parciales para obtener el producto total.',
      ],
      operationTags: ['multiplicacion', 'mult', '2_cifras'],
      visualHint: 'Caja (D+U) × (D+U)',
    },
    {
      id: 'gim_mult_descomposicion',
      moduleId: 'gimnasio',
      category: 'Multiplicación',
      label: 'Descomposición',
      summary: 'Separa un factor por su valor posicional, multiplica por partes y suma.',
      steps: [
        'Descompón el número en centenas, decenas y unidades.',
        'Multiplica cada parte por el otro factor por separado.',
        'Suma todos los resultados parciales al final.',
      ],
      operationTags: ['multiplicacion', 'mult', '1_cifra', '2_cifras', '3_cifras'],
      visualHint: 'a × (b1 + b2) = a×b1 + a×b2',
    },
    // Resta con llevadas
    {
      id: 'gim_resta_tachado',
      moduleId: 'gimnasio',
      category: 'Resta con llevadas',
      label: 'Algoritmo con tachado y reagrupación',
      summary: 'Si arriba es menor, tacha el vecino, baja 1 y suma +10 arriba.',
      steps: [
        'Empieza por las Unidades: compara la cifra de arriba con la de abajo.',
        'Si arriba es menor, tacha la columna de la izquierda, réstale 1 y pon +10 arriba.',
        'Resta cada columna con los nuevos números escritos arriba.',
      ],
      operationTags: ['resta', 'llevadas', 'canjes'],
      visualHint: 'Tachar → −1 vecino / +10 aquí',
    },
    {
      id: 'gim_resta_bloques',
      moduleId: 'gimnasio',
      category: 'Resta con llevadas',
      label: 'Bloques manipulativos (Base 10)',
      summary: 'Cambia 1 decena por 10 unidades (o 1 centena por 10 decenas) antes de quitar.',
      steps: [
        'Representa el número mayor con placas (C), barras (D) y cubos (U).',
        'Si faltan cubos o barras para quitar, canjea 1 pieza grande por 10 menores.',
        'Retira la cantidad del sustraendo y cuenta las piezas que quedan.',
      ],
      operationTags: ['resta', 'llevadas', 'canjes'],
      visualHint: '1 D ⇄ 10 U',
    },
    {
      id: 'gim_resta_recta',
      moduleId: 'gimnasio',
      category: 'Resta con llevadas',
      label: 'Recta numérica / saltos',
      summary: 'Da saltos desde el sustraendo hasta llegar al minuendo (o retrocede).',
      steps: [
        'Sitúa el número pequeño en la recta y busca la decena o centena más cercana.',
        'Da saltos cómodos (+10, +100 o completando decenas) hasta llegar al mayor.',
        'Suma la longitud de todos los saltos dados.',
      ],
      operationTags: ['resta', 'llevadas', 'canjes'],
      visualHint: 'Saltos +1 / +10 / +100',
    },
    // Sumas de 3 sumandos
    {
      id: 'gim_suma3_columna',
      moduleId: 'gimnasio',
      category: 'Sumas de 3 sumandos',
      label: 'Columna con llevadas',
      summary: 'Alinea los 3 sumandos y apunta arriba las decenas que te llevas.',
      steps: [
        'Alinea U, D y C de los tres sumandos en la misma cuadrícula.',
        'Suma primero las 3 cifras de las Unidades y anota la llevada arriba.',
        'Suma cada columna siguiente sin olvidar la llevada acumulada.',
      ],
      operationTags: ['suma', '3_sumandos', 'llevadas'],
      visualHint: 'U + U + U → llevada arriba',
    },
    {
      id: 'gim_suma3_parejas10',
      moduleId: 'gimnasio',
      category: 'Sumas de 3 sumandos',
      label: 'Agrupar parejas de 10',
      summary: 'Busca en la columna dos cifras que sumen 10 antes de añadir la tercera.',
      steps: [
        'Mira las tres cifras de la columna y busca si dos forman 10 (ej. 7 + 3).',
        'Añade la tercera cifra y la llevada si la hubiera.',
        'Escribe las unidades abajo y sube las decenas a la columna siguiente.',
      ],
      operationTags: ['suma', '3_sumandos'],
      visualHint: '(a + b = 10) + c',
    },
    // Fracciones heterogéneas
    {
      id: 'gim_frac_mcm',
      moduleId: 'gimnasio',
      category: 'Fracciones heterogéneas',
      label: 'Fracciones equivalentes (mcm)',
      summary: 'Halla un denominador común y transforma ambas fracciones antes de operar.',
      steps: [
        'Busca un múltiplo común de ambos denominadores (denominador común).',
        'Multiplica numerador y denominador de cada fracción para obtener sus equivalentes.',
        'Suma o resta solo los numeradores y simplifica el resultado si se puede.',
      ],
      operationTags: ['fracciones', 'heterogeneas', 'mcm'],
      visualHint: 'a/b ± c/d → eq1 ± eq2 = res',
    },
    {
      id: 'gim_frac_tiras',
      moduleId: 'gimnasio',
      category: 'Fracciones heterogéneas',
      label: 'Tiras visuales de fracciones',
      summary: 'Dibuja barras del mismo tamaño divididas en partes iguales para compararlas.',
      steps: [
        'Imagina o dibuja dos tiras iguales para representar cada fracción.',
        'Subdivide ambas tiras en trozos del mismo tamaño.',
        'Cuenta cuántos trozos iguales tienes al juntar o quitar.',
      ],
      operationTags: ['fracciones', 'heterogeneas', 'equivalentes'],
      visualHint: 'Tiras divididas iguales',
    },
    // Operaciones combinadas
    {
      id: 'gim_comb_jerarquia',
      moduleId: 'gimnasio',
      category: 'Operaciones combinadas',
      label: 'Jerarquía paso a paso (1.º Paréntesis → 2.º ×/÷ → 3.º +/−)',
      summary: 'Respeta siempre el orden de prioridad antes de sumar o restar.',
      steps: [
        '1.º Resuelve lo que está dentro de los paréntesis ( ).',
        '2.º Calcula multiplicaciones (×) y divisiones (÷) de izquierda a derecha.',
        '3.º Por último, haz las sumas (+) y restas (−) de izquierda a derecha.',
      ],
      operationTags: ['combinadas', 'jerarquia', 'parentesis'],
      visualHint: '1.º ( ) → 2.º ×/÷ → 3.º +/−',
    },
  ],

  oido_maestro: [
    {
      id: 'oido_dos_tiempos',
      moduleId: 'oido_maestro',
      category: 'Comprensión auditiva',
      label: 'Escucha en 2 tiempos',
      summary: '1.º Retén el primer número → 2.º Aplica la operación mentalmente.',
      steps: [
        '1.º Escucha y retén el primer número clave (anótalo en el bloc si lo necesitas).',
        '2.º Identifica el cambio o acción y aplica la operación mentalmente.',
        'Repite el audio una segunda vez solo para comprobar tu resultado.',
      ],
      visualHint: 'Retener 1.º → Operar 2.º',
    },
    {
      id: 'oido_redondeo',
      moduleId: 'oido_maestro',
      category: 'Cálculo mental',
      label: 'Redondeo y compensación',
      summary: 'Ajusta al 10/100 más cercano y luego corrige.',
      steps: [
        'Redondea el número difícil a la decena o centena exacta más cercana.',
        'Haz la operación mental con el número redondeado.',
        'Compensa al final sumando o restando lo que ajustaste al principio.',
      ],
      visualHint: 'Ajusta a 10/100 → Corrige',
    },
    {
      id: 'oido_palabras_clave',
      moduleId: 'oido_maestro',
      category: 'Comprensión de enunciados',
      label: 'Palabras clave',
      summary: 'Detecta si pide juntar, quitar, repetir o repartir.',
      steps: [
        'Escucha con atención qué acción ocurre en la historia.',
        'Decide si la acción pide juntar (+), quitar (−), repetir grupos (×) o repartir (÷).',
        'Comprueba que la respuesta tenga sentido con la historia oída.',
      ],
      visualHint: '¿Juntar, quitar, repetir o repartir?',
    },
    {
      id: 'oido_visualizacion',
      moduleId: 'oido_maestro',
      category: 'Representación mental',
      label: 'Cierre de ojos / visualización',
      summary: 'Imagina las fichas o la recta numérica en tu mente.',
      steps: [
        'Cierra los ojos mientras escuchas e imagina la escena real.',
        'Visualiza las fichas Base 10 o los saltos en una recta numérica mental.',
        'Apunta solo los datos imprescindibles antes de elegir tu respuesta.',
      ],
      visualHint: 'Imagina fichas o recta',
    },
  ],

  maestro_numero: [
    {
      id: 'maestro_tabla_vp',
      moduleId: 'maestro_numero',
      category: 'Numeración',
      label: 'Tabla de valor posicional',
      summary: 'CM | DM | UM | C | D | U.',
      steps: [
        'Sitúa cada dígito en su casilla correcta: CM | DM | UM | C | D | U.',
        'Recuerda que cada paso a la izquierda multiplica el valor por 10.',
        'Usa ceros para completar las posiciones vacías cuando sea necesario.',
      ],
      visualHint: 'CM | DM | UM | C | D | U',
    },
    {
      id: 'maestro_arbol',
      moduleId: 'maestro_numero',
      category: 'Descomposición',
      label: 'Árbol / casita de descomposición',
      summary: 'Parte-todo.',
      steps: [
        'Coloca el número total (el TODO) en la cima de la casita o árbol.',
        'Divide el total en dos o más PARTES equivalentes que sumen lo mismo.',
        'Comprueba que al volver a juntar las partes recuperas el todo.',
      ],
      visualHint: 'TODO ⇄ Parte A + Parte B',
    },
    {
      id: 'maestro_recta_vacia',
      moduleId: 'maestro_numero',
      category: 'Cálculo y orden',
      label: 'Recta numérica vacía / saltos',
      summary: 'Avanzar o retroceder en saltos de 10 y 100.',
      steps: [
        'Dibuja una línea y marca tu número de partida.',
        'Avanza hacia la derecha o retrocede hacia la izquierda con saltos de 100, 10 y 1.',
        'Lee el punto final donde aterrizas.',
      ],
      visualHint: '+100 → +10 → +1',
    },
    {
      id: 'maestro_amigos_10',
      moduleId: 'maestro_numero',
      category: 'Cálculo flexible',
      label: 'Amigos del 10 / 100 / 1000',
      summary: 'Buscar parejas que completen la decena/centena.',
      steps: [
        'Busca qué número falta para completar la decena (10), centena (100) o millar (1000).',
        'Agrupa primero las parejas amigas para simplificar el cálculo.',
        'Suma después el resto que ha quedado suelto.',
      ],
      visualHint: 'Parejas → 10 / 100 / 1000',
    },
  ],

  ideal: [
    {
      id: 'ideal_4_pasos',
      moduleId: 'ideal',
      category: 'Resolución guiada',
      label: 'Rutina de 4 pasos',
      summary: '1.º Datos → 2.º Pregunta → 3.º Plan / Esquema → 4.º Comprobación.',
      steps: [
        '1.º Datos: selecciona los números útiles y descarta los datos intrusos.',
        '2.º Pregunta: identifica qué te piden averiguar exactamente.',
        '3.º Plan / Esquema: elige el dibujo o esquema y haz la operación.',
        '4.º Comprobación: revisa si el resultado y su unidad son lógicos.',
      ],
      visualHint: 'Datos → Pregunta → Plan → Comprobar',
    },
    {
      id: 'ideal_barras_singapur',
      moduleId: 'ideal',
      category: 'Modelización visual',
      label: 'Modelo de barras (Singapur)',
      summary: 'Dibuja las partes y el total antes de operar.',
      steps: [
        'Dibuja una barra para cada cantidad del problema (partes o comparación).',
        'Marca con una llave dónde está el Total y dónde está la Incógnita (?).',
        'Observa las barras para decidir si debes juntar (+), comparar (−) o repetir (×/÷).',
      ],
      visualHint: '[ Parte A | Parte B ] = Total',
    },
    {
      id: 'ideal_subrayado',
      moduleId: 'ideal',
      category: 'Lectura comprensiva',
      label: 'Subrayado de datos',
      summary: 'Marca en azul los datos y en rojo la pregunta.',
      steps: [
        'Subraya en AZUL únicamente los datos numéricos necesarios.',
        'Subraya en ROJO la pregunta final del problema.',
        'Tacha con suavidad cualquier dato que no necesites para responder.',
      ],
      visualHint: 'Azul = Datos · Rojo = Pregunta',
    },
  ],
};

export const ALL_WORK_MODELS: WorkModelCatalogItem[] = [
  ...WORK_MODELS_BY_MODULE.gimnasio,
  ...WORK_MODELS_BY_MODULE.oido_maestro,
  ...WORK_MODELS_BY_MODULE.maestro_numero,
  ...WORK_MODELS_BY_MODULE.ideal,
];

export function resolveWorkModelModuleKey(
  rawModule?: string | null,
  subModuleOrHint?: string | null
): WorkModelModuleKey {
  const hint = (subModuleOrHint || '').toLowerCase();
  const mod = (rawModule || '').toLowerCase();

  if (hint === 'ideal' || mod === 'laboratorio_ideal' || mod === 'ideal' || hint.startsWith('ideal_')) {
    return 'ideal';
  }
  if (
    mod === 'oido_maestro' ||
    mod === 'oido_matematico' ||
    hint.startsWith('oido_')
  ) {
    return 'oido_maestro';
  }
  if (
    mod === 'maestro_numero' ||
    mod === 'maestro' ||
    mod === 'curriculo_maestro' ||
    mod === 'manipulativos' ||
    mod === 'manipulativos_cpa' ||
    mod === 'detective_imposibles' ||
    hint.startsWith('maestro_')
  ) {
    return 'maestro_numero';
  }
  return 'gimnasio';
}

export function getWorkModelsForModule(
  rawModule?: string | null,
  subModuleOrHint?: string | null
): WorkModelCatalogItem[] {
  const key = resolveWorkModelModuleKey(rawModule, subModuleOrHint);
  return WORK_MODELS_BY_MODULE[key] || WORK_MODELS_BY_MODULE.gimnasio;
}

export function findWorkModelById(id?: string | null): WorkModelCatalogItem | null {
  if (!id || id === WORK_MODEL_NONE_ID) return null;
  return ALL_WORK_MODELS.find((m) => m.id === id) || null;
}

export function buildAttachedWorkModel(params: {
  modelId?: string | null;
  moduleId?: string | null;
  subModuleOrHint?: string | null;
  teacherNote?: string | null;
}): AttachedWorkModel | null {
  const cleanNote = (params.teacherNote || '').trim();
  const moduleKey = resolveWorkModelModuleKey(params.moduleId, params.subModuleOrHint);
  const found = findWorkModelById(params.modelId);

  if (!found && !cleanNote) return null;

  if (!found && cleanNote) {
    return {
      id: WORK_MODEL_NONE_ID,
      moduleId: moduleKey,
      category: 'Orientación del profe',
      label: 'Sin esquema fijo (libre)',
      steps: [],
      teacherNote: cleanNote,
    };
  }

  if (!found) return null;

  return {
    id: found.id,
    moduleId: found.moduleId,
    category: found.category,
    label: found.label,
    steps: [...found.steps],
    ...(cleanNote ? { teacherNote: cleanNote } : {}),
  };
}

export function getWorkModelPayloadHint(workModel?: AttachedWorkModel | null): string | null {
  if (!workModel) return null;
  if (workModel.id === WORK_MODEL_NONE_ID) {
    return workModel.teacherNote ? `Nota del profe: ${workModel.teacherNote}` : null;
  }
  const prefix = `Modelo: ${workModel.label}`;
  return workModel.teacherNote ? `${prefix} · ${workModel.teacherNote}` : prefix;
}

const PAPER_SESSIONS_STORAGE_KEY = 'oculux_paper_worksheet_sessions_v1';

export function savePaperWorksheetSession(session: PaperWorksheetSession): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(PAPER_SESSIONS_STORAGE_KEY);
    const parsed: PaperWorksheetSession[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed : [];
    const filtered = list.filter(
      (s) => s.id !== session.id && s.qrShortCode !== session.qrShortCode
    );
    const next = [session, ...filtered].slice(0, 60);
    window.localStorage.setItem(PAPER_SESSIONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage failures
  }
}

export function getPaperWorksheetSessions(): PaperWorksheetSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PAPER_SESSIONS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function findPaperWorksheetSessionByToken(
  tokenOrCode?: string | null
): PaperWorksheetSession | null {
  if (!tokenOrCode) return null;
  const clean = tokenOrCode.trim().toUpperCase();
  const list = getPaperWorksheetSessions();
  return (
    list.find(
      (s) =>
        s.qrShortCode.trim().toUpperCase() === clean ||
        s.id.trim().toUpperCase() === clean
    ) || null
  );
}
