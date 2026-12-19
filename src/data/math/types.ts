// Tipos modulares para la plataforma gamificada de Matemáticas (1.º a 6.º de Primaria)
// Enfoque socioconstructivista, CPA (Concreto-Pictórico-Abstracto) y Método IDEAL ("Carta Náutica")

export type CursoPrimaria =
  | '1º Primaria'
  | '2º Primaria'
  | '3º Primaria'
  | '4º Primaria'
  | '5º Primaria'
  | '6º Primaria';

export type ModuloMatematicasId =
  | 'gimnasio'
  | 'salon_juegos'
  | 'flash_numerico'
  | 'laboratorio_ideal'
  | 'oido_matematico'
  | 'maestro_numero'
  | 'detective_imposibles';

export type ScaffoldingLevel = 1 | 2 | 3;

export interface AdaptiveLevelBreakdown {
  nivel1Pct: number;
  nivel2Pct: number;
  nivel3Pct: number;
  nivel1Count: number;
  nivel2Count: number;
  nivel3Count: number;
  hintsUsed: number;
}

export type AdaptiveResolutionMode = 'n1' | 'n2_pista' | 'n2_solo' | 'n3';

export type PredominantAutonomyLevel = 'N1' | 'N2' | 'N3';

export interface AdaptiveGradingCounts {
  n1Count: number;
  n2HintCount: number;
  n2SoloCount: number;
  n3Count: number;
  correctedCount: number;
  uncorrectedCount: number;
}

export interface AdaptiveGradingSummary {
  notaCriterial: number; // 0.0 a 10.0 con 1 decimal
  puntosObtenidos: number;
  totalRetos: number;
  predominantLevel: PredominantAutonomyLevel;
  predominantTag: 'Guiado' | 'Autónomo' | 'Extensión';
  counts: AdaptiveGradingCounts;
  aciertosBrutosPct: number;
  observacionBoletin: string;
}

export type ErrorConceptualTipo =
  | 'canjes'
  | 'unidades'
  | 'datos_intrusos'
  | 'datos_faltantes'
  | 'palabra_clave'
  | 'valor_posicional'
  | 'estimacion';

// ---------------------------------------------------------------------------
// 1. SALÓN DE JUEGOS (5 mecánicas rotando en 12 misiones por curso)
// ---------------------------------------------------------------------------
export type MecanicaSalonJuegos =
  | 'shut_the_box'
  | 'el_99'
  | 'sudoku_magico'
  | 'tangram'
  | 'clasificacion_orden';

export interface ShutTheBoxConfig {
  maxFicha: 9 | 10 | 12;
  numDados: 1 | 2;
  permitirOperaciones?: ('+' | '-' | '×' | '÷')[];
  rondasObjetivo: number;
}

export interface El99Config {
  metaLimite: number; // 20, 50, 99
  rondasParaGanar: number;
  modoAvanzado?: 'naturales' | 'decimales' | 'negativos';
  cartasEspeciales: ('+10' | '-10' | 'invertir' | 'pasar' | '+2.5' | '-1.5' | '-5')[];
}

export interface SudokuMagicoConfig {
  variante: 'sudoku_4x4' | 'sudoku_6x6' | 'sudoku_9x9' | 'cuadrado_magico_3x3' | 'cuadrado_magico_4x4';
  sumaObjetivo?: number; // para cuadrados mágicos
  tableroInicial: (number | null)[][];
  solucion: number[][];
  pistaVisual: string;
}

export interface TangramPieza {
  id: string;
  forma: 'triangulo_grande' | 'triangulo_mediano' | 'triangulo_pequeno' | 'cuadrado' | 'romboide';
  color: string;
  targetX: number; // 0..300 canvas space
  targetY: number; // 0..300 canvas space
  targetRot: number; // grados 0, 45, 90, ...
  escala?: number;
}

export interface TangramConfig {
  siluetaNombre: string;
  mostrarGuiasInternas: boolean; // true en 1º-2º/3º, false en 4º-6º
  piezas: TangramPieza[];
}

export interface ClasificacionOrdenConfig {
  subtipo: 'clasificar_contenedores' | 'ordenar_recta';
  // Si clasificar_contenedores:
  contenedores?: { id: string; etiqueta: string; descripcion: string }[];
  elementos?: {
    id: string;
    texto: string;
    valor?: number;
    contenedorCorrectoId: string;
    contenedoresCorrectosIds?: string[];
  }[];
  // Si ordenar_recta:
  rectaMin?: number;
  rectaMax?: number;
  etiquetaMin?: string;
  etiquetaMax?: string;
  elementosOrdenar?: { id: string; etiqueta: string; valorNumerico: number }[];
}

export interface SalonMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  titulo: string;
  subtitulo: string;
  mecanica: MecanicaSalonJuegos;
  objetivoCurricular: string;
  reglaCopiloto: string;
  shutTheBox?: ShutTheBoxConfig;
  el99?: El99Config;
  sudokuMagico?: SudokuMagicoConfig;
  tangram?: TangramConfig;
  clasificacionOrden?: ClasificacionOrdenConfig;
}

// ---------------------------------------------------------------------------
// 2. FLASH NUMÉRICO (Subitización visual + Cálculo relámpago)
// ---------------------------------------------------------------------------
export type TipoEstimuloFlash =
  | 'marco_10'
  | 'dados'
  | 'base_10'
  | 'cuadricula_100'
  | 'amigos_10_100'
  | 'dobles_mitades'
  | 'redondeo_estimacion';

export interface FlashItem {
  id: string;
  tipo: TipoEstimuloFlash;
  consigna: string;
  // Datos visuales para subitización:
  cantidad?: number; // para marco_10 (0-20), cuadricula_100 (1-100)
  dadosValores?: number[]; // ej [4, 5]
  base10?: { centenas: number; decenas: number; unidades: number };
  // Datos para cálculo relámpago:
  expresionFlash?: string;
  subtextoFlash?: string;
  opciones: string[];
  correctaIndex: number;
  explicacion: string;
}

export interface FlashMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  titulo: string;
  categoria: 'subitizacion' | 'calculo_relampago';
  tipoPredominante: TipoEstimuloFlash;
  exposicionDefaultMs: number; // 1000 a 3000 ms
  objetivoCurricular: string;
  items: FlashItem[]; // 5 ítems por misión
}

// ---------------------------------------------------------------------------
// 3. LABORATORIO IDEAL (Método IDEAL paso a paso sin trucos de palabras clave)
// ---------------------------------------------------------------------------
export type EsquemaVisualTipo =
  | 'barras_parte_todo'
  | 'barras_comparacion'
  | 'barras_grupos_iguales'
  | 'recta_numerica_vacia';

export type ProblemDrawingSceneId =
  | 'g1_canicas'
  | 'g1_conchas'
  | 'g1_autobus'
  | 'g1_manzanas'
  | 'g2_libros'
  | 'g2_galletas'
  | 'g2_sellos'
  | 'g3_cromos'
  | 'g3_sendero'
  | 'g3_barcos';

export interface ProblemDrawingParams {
  a?: number;
  b?: number;
  total?: number;
  diff?: number;
  inicial?: number;
  cajas?: number;
  porCaja?: number;
  grupos?: number;
  nombre1?: string;
  nombre2?: string;
}

export type IdealEntornoTipo = 'familia' | 'colegio' | 'social';

export type IdealNivelEtiqueta = 'repaso' | 'inicial' | 'intermedio' | 'avanzado';

export type IdealThemeIconKey =
  | 'backpack'
  | 'marbles'
  | 'apple'
  | 'shell'
  | 'bus'
  | 'toy'
  | 'book'
  | 'cake'
  | 'garden'
  | 'craft'
  | 'cart'
  | 'party'
  | 'soccer'
  | 'medal'
  | 'origami'
  | 'zoo'
  | 'juice'
  | 'farm'
  | 'fair'
  | 'cinema'
  | 'basket'
  | 'robot'
  | 'pizza'
  | 'tent'
  | 'music'
  | 'bike'
  | 'science'
  | 'blueprint'
  | 'trophy'
  | 'compass'
  | 'sale'
  | 'triangle'
  | 'box'
  | 'comic'
  | 'bottle'
  | 'swim'
  | 'newspaper'
  | 'chess'
  | 'train'
  | 'weather'
  | 'fish'
  | 'recycle'
  | 'plane'
  | 'telescope';

export interface LaboratorioIdealMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  titulo: string;
  contexto: string;
  teaser?: string;
  entorno?: IdealEntornoTipo;
  nivelEtiqueta?: IdealNivelEtiqueta;
  themeIcon?: IdealThemeIconKey;
  enunciado: string;
  dibujoEscenaId?: ProblemDrawingSceneId;
  dibujoParams?: ProblemDrawingParams;
  // I - Identificar
  datosReales: string[];
  datosIntrusos: string[]; // datos sobrantes que el alumno debe descartar
  faltaDato: boolean; // si es true, falta un dato clave antes de resolver
  datoFaltanteDescripcion?: string;
  datoFaltanteOpciones?: string[];
  datoFaltanteCorrectoIndex?: number;
  incognitaCorrecta: string;
  incognitaOpciones: string[];
  // D - Definir (anti-trampa de palabra clave)
  alertaPalabraClave?: string; // ej. "Aunque aparece 'más', estamos comparando..."
  estructuraOpciones: string[];
  estructuraCorrectaIndex: number;
  // E - Explorar (modelo visual)
  esquemaCorrecto: EsquemaVisualTipo;
  esquemaEtiquetas: {
    total?: string;
    parteA?: string;
    parteB?: string;
    salto?: string;
    gruposCount?: number;
  };
  // A - Actuar
  operacionOpciones: string[];
  operacionCorrectaIndex: number;
  resultadoNumerico: number;
  unidadResultado: string;
  // L - Lograr (verificación)
  preguntaVerificacion: string;
  verificacionOpciones: string[];
  verificacionCorrectaIndex: number;
  errorAsociado: ErrorConceptualTipo;
}

export type IdealLocaleKey = 'es' | 'eu' | 'ca' | 'gl';

export interface IdealThemeLocaleCopy {
  titulo: string;
  contexto: string;
  teaser: string;
  lugar: string;
  objSingular: string;
  objPlural: string;
  objEuStem: string;
  qHowMany: string;
  contSingular: string;
  contPlural: string;
  contEuStem: string;
  itemA: string;
  itemB: string;
  medidaCtx: string;
  intrusos: [string, string, string];
  intrusoOraciones: [string, string, string];
}

export interface IdealMissionTheme {
  curso: CursoPrimaria;
  numero: number;
  entorno: IdealEntornoTipo;
  nivelEtiqueta: IdealNivelEtiqueta;
  themeIcon: IdealThemeIconKey;
  sceneKey?: ProblemDrawingSceneId;
  locales: Record<IdealLocaleKey, IdealThemeLocaleCopy>;
}

// ---------------------------------------------------------------------------
// 4. OÍDO MATEMÁTICO (Comprensión auditiva sin texto inicial + bloc digital)
// ---------------------------------------------------------------------------
export interface OidoPregunta {
  id: string;
  enunciado: string;
  opciones: string[];
  correctaIndex: number;
  explicacion: string;
  errorSiFalla: ErrorConceptualTipo;
}

export interface OidoMatematicoMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  titulo: string;
  tematica: string;
  guionAudio: string; // Se lee con Web Speech API, oculto al inicio
  pistasBlocNotas: string[]; // Etiquetas sugeridas para el bloc digital
  preguntas: OidoPregunta[]; // 3 preguntas escalonadas por misión
}

// ---------------------------------------------------------------------------
// 5. MAESTRO DEL NÚMERO (6 visualizadores CPA puros + retos coherentes)
// ---------------------------------------------------------------------------
export type MaestroTopic =
  | 'numeracion'
  | 'calculo'
  | 'fracciones'
  | 'tiempo'
  | 'longitud_masa_capacidad'
  | 'geometria';

export type CapsulaCpaConfig =
  | {
      topic: 'numeracion';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      maxMillares: number;
      maxCentenas: number;
      maxDecenas: number;
      maxUnidades: number;
      inicial: {
        millares: number;
        centenas: number;
        decenas: number;
        unidades: number;
      };
    }
  | {
      topic: 'calculo';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      operacionTipo: 'suma' | 'resta';
      estrategia: 'pasar_por_10' | 'decenas_y_unidades' | 'compensacion';
      inicioMin: number;
      inicioMax: number;
      inicioInicial: number;
      saltoMin: number;
      saltoMax: number;
      saltoInicial: number;
      etiquetaInicio: string;
      etiquetaSalto: string;
    }
  | {
      topic: 'fracciones';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      numeradorInicial: number;
      denominadorInicial: number;
      denominadorMin: number;
      denominadorMax: number;
      mostrarEquivalencias: boolean;
    }
  | {
      topic: 'tiempo';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      horaInicial: number; // 1..12
      minutoInicial: number; // 0..59
      pasoMinutos: 1 | 5;
    }
  | {
      topic: 'longitud_masa_capacidad';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      magnitud: 'longitud' | 'masa' | 'capacidad';
      unidadPrincipal: 'cm' | 'm' | 'km' | 'kg' | 'L';
      min: number;
      max: number;
      step: number;
      valorInicial: number;
      etiquetaControl: string;
    }
  | {
      topic: 'geometria';
      titulo: string;
      ideaClave: string;
      consignaExploracion: string;
      baseInicial: number;
      alturaInicial: number;
      maxLado: number;
      unidad: 'u' | 'cm';
      enfocarPerimetroSolo?: boolean;
    };

export interface MaestroReto {
  id: string;
  enunciado: string;
  opciones: string[];
  correctaIndex: number;
  explicacion: string;
  errorSiFalla: ErrorConceptualTipo;
}

export interface MaestroNumeroMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  topic: MaestroTopic;
  titulo: string;
  bloqueCurricular:
    | 'Numeración'
    | 'Valor Posicional'
    | 'Cálculo Flexible'
    | 'Medida'
    | 'Fracciones y Decimales'
    | 'Geometría';
  capsulaCpa: CapsulaCpaConfig;
  retos: MaestroReto[]; // 3 retos prácticos por misión
}

// ---------------------------------------------------------------------------
// 6. DETECTIVE DE IMPOSIBLES (Sentido crítico, estimación y herramientas)
// ---------------------------------------------------------------------------
export interface DetectiveImposiblesMision {
  id: string;
  curso: CursoPrimaria;
  numero: number; // 1 a 12
  titulo: string;
  tipoCaso: 'problema_resuelto' | 'noticia_datos' | 'afirmacion_medida' | 'factura_ticket';
  textoCaso: string;
  herramientaRecomendada: 'balanza_logica' | 'conversor_unidades' | 'comprobador_magnitudes';
  datosParaHerramienta: {
    ladoIzq?: number;
    ladoIzqLabel?: string;
    ladoDer?: number;
    ladoDerLabel?: string;
    valorOriginal?: number;
    unidadOriginal?: string;
    unidadDestino?: string;
    referenciaReal?: string;
  };
  esPosible: boolean;
  justificacionOpciones: string[];
  justificacionCorrectaIndex: number;
  explicacionExperta: string;
  errorAsociado: ErrorConceptualTipo;
}

// ---------------------------------------------------------------------------
// Contenedor completo de un curso (72 misiones = 6 módulos x 12 misiones)
// ---------------------------------------------------------------------------
export interface GradeMathCurriculum {
  curso: CursoPrimaria;
  salonJuegos: SalonMision[]; // 12
  flashNumerico: FlashMision[]; // 12
  laboratorioIdeal: LaboratorioIdealMision[]; // 12
  oidoMatematico: OidoMatematicoMision[]; // 12
  maestroNumero: MaestroNumeroMision[]; // 12
  detectiveImposibles: DetectiveImposiblesMision[]; // 12
}
