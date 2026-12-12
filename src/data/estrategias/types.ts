// src/data/estrategias/types.ts
import { ModoTrabajo } from '../../types/assessment';

export type TipologiaTexto =
  | 'lineal_narrativo'
  | 'lineal_descriptivo'
  | 'lineal_expositivo'
  | 'lineal_poetico'
  | 'lineal_instructivo'
  | 'lineal_teatral'
  | 'lineal_biografico'
  | 'lineal_periodistico'
  | 'no_lineal_infografia'
  | 'no_lineal_tabla_horario'
  | 'no_lineal_esquema_mapa'
  | 'no_lineal_cartel_folleto'
  | 'no_lineal_formulario_ficha';

export type CategoriaTipologia = 'lineal' | 'no_lineal';

export interface PreguntaComprensionDiez {
  id: string;
  tipo: 'literal' | 'inferencial' | 'global_causal';
  numero: number; // 1 a 10
  enunciado: string;
  opciones: string[];
  opcionCorrectaIndex: number;
  explicacion: string;
}

export interface PreguntaMultiSelect {
  id: string;
  enunciado: string;
  opciones: string[];
  indicesCorrectos: number[];
  explicacion: string;
}

// Estructura visual para textos no lineales
export interface ElementoInfografia {
  seccion: string;
  icono?: string;
  titulo: string;
  contenido: string;
  datoDestacado?: string;
}

export interface FilaTablaHorario {
  columna1: string;
  columna2: string;
  columna3: string;
  columna4?: string;
  nota?: string;
}

export interface NodoEsquema {
  paso: number;
  etiqueta: string;
  descripcion: string;
  conexion?: string;
}

export interface CartelFolletoData {
  encabezado: string;
  lema: string;
  detalles: { etiqueta: string; valor: string }[];
  avisoImportante: string;
}

export interface FormularioFichaData {
  tituloFicha: string;
  campos: { campo: string; valor: string }[];
  instruccionesRelleno: string;
}

export interface OracionUsoItem {
  id: string;
  palabra: string;
  frases: [string, string];
  correctaIndex: 0 | 1;
  explicacion: string;
}

export interface PalabraIntrusaGrupo {
  id: string;
  enunciado?: string;
  palabras: string[];
  intrusa: string;
  explicacion: string;
}

export interface EtiquetaImagenZona {
  id: string;
  etiqueta: string;
  zonas: { x: number; y: number; rx: number; ry: number }[];
}

export interface PalabraRelacionadaSemanticaItem {
  id: string;
  palabraBase: string;
  opciones: string[];
  correcta: string;
  explicacion: string;
}

// Minijuegos relacionados directamente con el texto
export interface MinijuegoSemantica {
  tipo:
    | 'emparejar_significados'
    | 'crucigrama'
    | 'uso_en_oracion'
    | 'palabra_intrusa'
    | 'etiquetar_imagen'
    | 'palabras_relacionadas';
  titulo: string;
  instrucciones: string;
  parejas?: { palabra: string; definicion: string }[]; // Para emparejar
  oracionesUso?: OracionUsoItem[];
  palabrasIntrusas?: PalabraIntrusaGrupo[];
  palabrasRelacionadas?: PalabraRelacionadaSemanticaItem[];
  etiquetarImagen?: {
    imagenSrc: string;
    imagenAlt: string;
    puntos: EtiquetaImagenZona[];
  };
  crucigrama?: {
    filas: number;
    columnas: number;
    pistasHorizontales: { numero: number; fila: number; columna: number; palabra: string; pista: string }[];
    pistasVerticales: { numero: number; fila: number; columna: number; palabra: string; pista: string }[];
  };
}

export interface PreguntaVerdaderoFalso {
  id: string;
  afirmacion: string;
  esVerdadero: boolean;
  explicacion: string;
}

export interface OrdenarSentenciaEjercicio {
  id?: string;
  tipo?: 'palabras_en_oracion' | 'secuencia_oraciones';
  titulo?: string;
  instruccion?: string;
  fragmentosDesordenados: string[];
  ordenCorrecto: string[];
  pista?: string;
}

export interface ElegirEnParrafoParte {
  antes?: string;
  opciones: string[];
  correcta: string;
  despues?: string;
}

export interface ElegirEnParrafoComprensionItem {
  id: string;
  titulo: string;
  instrucciones?: string;
  partes: ElegirEnParrafoParte[];
  explicacion: string;
}

export interface RelacionarParejasComprensionItem {
  id: string;
  titulo: string;
  instrucciones: string;
  parejas: { izquierda: string; derecha: string }[];
  explicacion?: string;
}

export interface BloqueContarCuadricula {
  id: string;
  titulo: string;
  tipoVisual: 'matriz_caracteres' | 'lista_palabras' | 'imagen_matriz';
  imagenSrc?: string;
  imagenAlt?: string;
  filas?: string[][];
  listaPalabras?: string[];
  objetivos: {
    etiqueta: string;
    icono?: string;
    totalCorrecto: number;
  }[];
}

export interface ObjetivoHotspotVisual {
  id: string;
  etiqueta: string;
  zonas: { x: number; y: number; rx: number; ry: number }[];
}

export interface CeldaSeleccionMultiple {
  id: string;
  texto: string;
  subtexto?: string;
  esCorrecta: boolean;
}

export interface MinijuegoAgilidadOcular {
  tipo:
    | 'palabras_al_reves'
    | 'ordenar_silabas'
    | 'sopa_letras'
    | 'lectura_espiral'
    | 'ordenar_sentencias'
    | 'contar_en_cuadricula'
    | 'buscar_visual_hotspots'
    | 'buscar_diferencias'
    | 'palabra_unica'
    | 'emparejar_reflejos'
    | 'observacion_imagen_preguntas'
    | 'seleccion_multiple_celdas';
  titulo: string;
  instrucciones: string;
  // Palabras al revés (Cazador de palabras invertidas en el texto)
  palabrasAlReves?: { invertida: string; correcta: string; pista: string }[];
  // Ordenar sílabas
  silabasDesordenadas?: { silabas: string[]; palabraCompleta: string; pista: string }[];
  // Ordenar sentencias / frases o secuencias de texto
  ordenarSentencias?: OrdenarSentenciaEjercicio[];
  // Sopa de letras
  sopaLetras?: {
    filas: number;
    columnas: number;
    matriz: string[][];
    palabrasOcultas: string[];
    tematica: string;
  };
  // Lectura en espiral / laberinto de texto continuo
  lecturaEspiral?: {
    frasesContinuas: string[];
    preguntaReto: string;
    opciones: string[];
    correcta: string;
  };
  // Contar letras, números, palabras o iconos en cuadrículas/listas/imágenes
  contarEnCuadricula?: {
    bloques: BloqueContarCuadricula[];
  };
  // Buscar objetos o diferencias sobre ilustraciones oficiales
  buscarHotspots?: {
    modo: 'objetos' | 'diferencias';
    imagenReferenciaSrc?: string;
    imagenReferenciaAlt?: string;
    imagenInteractivaSrc: string;
    imagenInteractivaAlt: string;
    objetivos: ObjetivoHotspotVisual[];
  };
  // Encontrar la palabra única en cuadrícula tipográfica
  palabraUnica?: {
    celdas: { texto: string; estiloClass: string }[][];
    palabraCorrecta: string;
    explicacion: string;
  };
  // Emparejar palabras en espejo
  emparejarReflejos?: {
    parejas: { derecha: string; invertida: string }[];
  };
  // Observación visual de imagen con preguntas
  observacionImagen?: {
    imagenSrc: string;
    imagenAlt: string;
    preguntas: {
      id: string;
      pregunta: string;
      opciones?: string[];
      respuestasAceptadas: string[];
      explicacion: string;
    }[];
  };
  // Selección múltiple de celdas / tarjetas (p.ej. grupos de letras inversos o palabras clave)
  seleccionMultipleCeldas?: {
    subtitulo?: string;
    columnas?: number;
    imagenSrc?: string;
    imagenAlt?: string;
    ilustracionTipo?: 'frigorifico_compra_2p_01';
    celdas: CeldaSeleccionMultiple[];
    explicacion: string;
  };
}

export interface MinijuegoOrtografiaVocabulario {
  tipo:
    | 'completar_regla_ortografica'
    | 'homofonas_en_contexto'
    | 'sinonimos_antonimos'
    | 'palabra_precisa'
    | 'texto_huecos_banco'
    | 'palabra_sobrante'
    | 'comparar_textos_diferencias'
    | 'buscar_en_lineas'
    | 'constructor_columnas'
    | 'ordenar_sentencias_texto'
    | 'lectura_espiral_texto'
    | 'sopa_letras';
  titulo: string;
  instrucciones: string;
  reglaExplicada: string; // Recordatorio constructivo de la regla
  ejerciciosHuecos?: {
    fraseConHueco: string; // ej: "El explorador preparó su ___aque para el viaje."
    opciones: string[]; // ['b', 'v']
    opcionCorrecta: string;
    palabraCompleta: string;
    explicacionRegla: string;
  }[];
  homofonas?: {
    contextoFrase: string;
    pareja: [string, string]; // ej: ['echo', 'hecho']
    opcionCorrecta: string;
    significadoCorrecta: string;
  }[];
  sinonimosAntonimos?: {
    palabraBase: string;
    esSinonimo: boolean; // true para sinónimo, false para antónimo
    opciones: string[];
    correcta: string;
  }[];
  textoHuecosBanco?: {
    textoConSlots: string; // Marcado con {{0}}, {{1}}, ...
    banco: { num: string; palabra: string }[];
    solucionesNum: string[]; // En orden de {{0}}, {{1}}, ...
    explicacion: string;
  };
  palabrasSobrantes?: {
    id: string;
    antes: string;
    opcionA: string;
    opcionB: string;
    despues: string;
    sobrante: string;
    explicacion: string;
  }[];
  compararTextos?: {
    subtituloTiempo?: string;
    textoOriginal: string;
    textoModificado: string;
    palabrasDiferentes: string[];
    explicacion: string;
  };
  buscarEnLineas?: {
    subtituloTiempo?: string;
    lineas: string[];
    objetivos: { id: string; palabra: string; lineasCorrectas: number[] }[];
  };
  constructorColumnas?: {
    columnas: string[][];
    ejemploFijo?: string;
    oracionesCorrectas: string[];
  };
  ordenarSentencias?: OrdenarSentenciaEjercicio[];
  lecturaEspiral?: {
    frasesContinuas: string[];
    preguntaReto: string;
    opciones: string[];
    correcta: string;
  };
  sopaLetras?: {
    filas: number;
    columnas: number;
    matriz: string[][];
    palabrasOcultas: string[];
    tematica: string;
  };
}

export interface MinijuegosTexto {
  semantica: MinijuegoSemantica;
  agilidadOcular: MinijuegoAgilidadOcular;
  ortografiaVocabulario: MinijuegoOrtografiaVocabulario;
}

export interface ActividadEstrategiasLectura {
  id: string;
  numero: number; // 1 a 15
  curso: string; // "1º Primaria" ... "6º Primaria"
  titulo: string;
  tipologia: TipologiaTexto;
  categoriaTipologia: CategoriaTipologia; // 'lineal' | 'no_lineal'
  obraReferencia: string;
  autor: string;
  totalPalabras: number;
  textoCompleto: string; // Para lectura y recuento

  // Imágenes complementarias que forman parte inseparable de la lectura (ej. pasos gráficos del avión)
  imagenLectura?: string;
  imagenLecturaAlt?: string;
  imagenLecturaPie?: string;
  imagenesLectura?: { src: string; alt: string; pie?: string }[];

  // Datos de formato no lineal (si aplica)
  infografiaData?: ElementoInfografia[];
  tablaData?: { encabezados: string[]; filas: FilaTablaHorario[] };
  esquemaData?: NodoEsquema[];
  cartelData?: CartelFolletoData;
  formularioData?: FormularioFichaData;

  // Cuestionario de 10 preguntas
  preguntasDiez: PreguntaComprensionDiez[]; // 4 Literales, 4 Inferenciales, 2 Globales

  // Actividades complementarias fieles a los PDFs oficiales (Verdadero/Falso, Selección Múltiple, Ordenar, Relacionar, Elegir en texto y Etiquetar imagen)
  verdaderoFalso?: PreguntaVerdaderoFalso[];
  multiSelectComprension?: PreguntaMultiSelect[];
  ordenarSentencias?: OrdenarSentenciaEjercicio[];
  elegirEnParrafoComprension?: ElegirEnParrafoComprensionItem[];
  relacionarParejasComprension?: RelacionarParejasComprensionItem[];
  etiquetarImagenComprension?: {
    titulo: string;
    instrucciones: string;
    imagenSrc: string;
    imagenAlt: string;
    puntos: EtiquetaImagenZona[];
  };

  // Si es true (o isOfficialNca), no se diluyen ni sustituyen los juegos originales con bancos genéricos
  preservarEjerciciosOriginales?: boolean;

  // Minijuegos vinculados al texto
  minijuegos: MinijuegosTexto;

  // Campos opcionales para Itinerario Oficial NCA
  isOfficialNca?: boolean;
  ncaOrder?: number;
  ncaCompetencia?: string;
  arcadeConfig?: { theme: string; targetScore: number; bossQuestionIndex?: number };
}
