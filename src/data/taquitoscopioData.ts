// Banco de palabras enriquecido, categorizado y graduado para el Taquitoscopio de Oculux
// Diseñado con fundamentación psicolingüística rigurosa (LOMLOE - Educación Primaria)
// Progresión foveal: De sílabas directas (1º) a densidad léxica y parónimos críticos (6º)

export type CategoriaFonologica =
  | 'todas'
  | 'directas'
  | 'inversas'
  | 'trabadas'
  | 'mixtas_complejas'
  | 'paronimas_vecinos';

export interface PalabraEstimulo {
  palabra: string;
  categoria: 'directas' | 'inversas' | 'trabadas' | 'mixtas_complejas' | 'paronimas_vecinos';
  subgrupo?: string; // ej. 'CV-CV', 'CVC', 'CCV-tr', 'diptongo', 'parónimo'
  cursoRecomendado: string;
  dificultad: 1 | 2 | 3 | 4 | 5;
  longitud: number;
  explicacion?: string;
}

export const BANCO_PALABRAS_CATEGORIZADAS: PalabraEstimulo[] = [
  // =========================================================================
  // 1º DE PRIMARIA (28 palabras: 2-5 letras, fóvea inicial)
  // PRINCIPIO: Empieza OBLIGATORIAMENTE por sílabas directas simples (CV) y monosílabos básicos.
  // Cero trabadas al inicio. Las inversas son cotidianas y las trabadas solo aparecen al final de forma suave.
  // =========================================================================
  // Monosílabos y bisílabos directos de máxima frecuencia (16 palabras)
  { palabra: 'sol', categoria: 'directas', subgrupo: 'CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 3, explicacion: 'Monosílabo transparente' },
  { palabra: 'pan', categoria: 'directas', subgrupo: 'CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 3, explicacion: 'Monosílabo transparente' },
  { palabra: 'pie', categoria: 'directas', subgrupo: 'CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 3, explicacion: 'Monosílabo transparente' },
  { palabra: 'mar', categoria: 'directas', subgrupo: 'CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 3, explicacion: 'Monosílabo transparente' },
  { palabra: 'casa', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'luna', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'mesa', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'pato', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'mano', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'sopa', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'dedo', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'gato', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'boca', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'nube', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'vaso', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'pera', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'lobo', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  { palabra: 'taza', categoria: 'directas', subgrupo: 'CV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba directa simple' },
  // Inversas y mixtas básicas cotidianas (8 palabras)
  { palabra: 'alto', categoria: 'inversas', subgrupo: 'VC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba inversa al-' },
  { palabra: 'isla', categoria: 'inversas', subgrupo: 'VC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba inversa is-' },
  { palabra: 'arco', categoria: 'inversas', subgrupo: 'VC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba inversa ar-' },
  { palabra: 'azul', categoria: 'inversas', subgrupo: 'V-CVC', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Sílaba mixta -zul' },
  { palabra: 'barco', categoria: 'inversas', subgrupo: 'CVC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Sílaba mixta bar-' },
  { palabra: 'árbol', categoria: 'inversas', subgrupo: 'VC-CVC', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Inversa y mixta' },
  { palabra: 'verde', categoria: 'inversas', subgrupo: 'CVC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Sílaba mixta ver-' },
  { palabra: 'dulce', categoria: 'inversas', subgrupo: 'CVC-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Sílaba mixta dul-' },
  // Primeras trabadas familiares (sólo 4 palabras, fase final de 1º)
  { palabra: 'tren', categoria: 'trabadas', subgrupo: 'CCVC', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Monosílabo trabado tr-' },
  { palabra: 'flor', categoria: 'trabadas', subgrupo: 'CCVC', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 4, explicacion: 'Monosílabo trabado fl-' },
  { palabra: 'playa', categoria: 'trabadas', subgrupo: 'CCV-V', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Trabada inicial pl-' },
  { palabra: 'plato', categoria: 'trabadas', subgrupo: 'CCV-CV', cursoRecomendado: '1º Primaria', dificultad: 1, longitud: 5, explicacion: 'Trabada inicial pl-' },

  // =========================================================================
  // 2º DE PRIMARIA (28 palabras: 4-6 letras, consolidación)
  // PRINCIPIO: Consolidación de inversas y trabadas sistemáticas con r y l + trisílabas cotidianas.
  // =========================================================================
  // Inversas consolidadas (8 palabras)
  { palabra: 'puerta', categoria: 'inversas', subgrupo: 'er', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'bosque', categoria: 'inversas', subgrupo: 'os', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'puente', categoria: 'inversas', subgrupo: 'en', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'carta', categoria: 'inversas', subgrupo: 'ar', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'circo', categoria: 'inversas', subgrupo: 'ir', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'calma', categoria: 'inversas', subgrupo: 'al', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'castillo', categoria: 'inversas', subgrupo: 'as', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 8 },
  { palabra: 'tortuga', categoria: 'inversas', subgrupo: 'or', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 7 },
  // Trabadas familiares con r y l (12 palabras)
  { palabra: 'globo', categoria: 'trabadas', subgrupo: 'gl', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'fresa', categoria: 'trabadas', subgrupo: 'fr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'clase', categoria: 'trabadas', subgrupo: 'cl', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'brazo', categoria: 'trabadas', subgrupo: 'br', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'blanco', categoria: 'trabadas', subgrupo: 'bl', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'flecha', categoria: 'trabadas', subgrupo: 'fl', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'fruta', categoria: 'trabadas', subgrupo: 'fr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'bruja', categoria: 'trabadas', subgrupo: 'br', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  { palabra: 'piedra', categoria: 'trabadas', subgrupo: 'dr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'cuadro', categoria: 'trabadas', subgrupo: 'dr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'dragón', categoria: 'trabadas', subgrupo: 'dr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'crema', categoria: 'trabadas', subgrupo: 'cr', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 5 },
  // Directas trisílabas cotidianas (8 palabras)
  { palabra: 'camisa', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'zapato', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'cometa', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'tesoro', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'paloma', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'pelota', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'maceta', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },
  { palabra: 'corona', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '2º Primaria', dificultad: 2, longitud: 6 },

  // =========================================================================
  // 3º DE PRIMARIA (26 palabras: 5-7 letras, trabadas complejas y diptongos)
  // PRINCIPIO: Trabadas intermedias, diptongos, hiatos y primeras reglas ortográficas.
  // =========================================================================
  // Trabadas complejas (10 palabras)
  { palabra: 'estrella', categoria: 'trabadas', subgrupo: 'tr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'trompeta', categoria: 'trabadas', subgrupo: 'tr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'cristal', categoria: 'trabadas', subgrupo: 'cr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'princesa', categoria: 'trabadas', subgrupo: 'pr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'flamenco', categoria: 'trabadas', subgrupo: 'fl', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'disfraz', categoria: 'trabadas', subgrupo: 'fr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'frontera', categoria: 'trabadas', subgrupo: 'fr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'cocodrilo', categoria: 'trabadas', subgrupo: 'dr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 9 },
  { palabra: 'escorpión', categoria: 'trabadas', subgrupo: 'pr', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 9 },
  { palabra: 'sombrilla', categoria: 'trabadas', subgrupo: 'br', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 9 },
  // Diptongos y grafías críticas (10 palabras)
  { palabra: 'viento', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'hierba', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'ciudad', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'tiempo', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'fuego', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 5 },
  { palabra: 'suelo', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 5 },
  { palabra: 'reina', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 5 },
  { palabra: 'bailar', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'huerto', categoria: 'mixtas_complejas', subgrupo: 'diptongo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },
  { palabra: 'guitarra', categoria: 'mixtas_complejas', subgrupo: 'digrafo', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  // Inversas dobles y vocabulario narrativo (6 palabras)
  { palabra: 'artista', categoria: 'inversas', subgrupo: 'ar', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'espiral', categoria: 'inversas', subgrupo: 'es', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'insecto', categoria: 'inversas', subgrupo: 'in', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'invierno', categoria: 'inversas', subgrupo: 'in', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 8 },
  { palabra: 'carpeta', categoria: 'inversas', subgrupo: 'ar', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 7 },
  { palabra: 'último', categoria: 'inversas', subgrupo: 'ul', cursoRecomendado: '3º Primaria', dificultad: 3, longitud: 6 },

  // =========================================================================
  // 4º DE PRIMARIA (26 palabras: 6-8 letras, vocabulario curricular)
  // PRINCIPIO: Términos de Ciencias, morfología derivativa (prefijos) y ortografía dudosa.
  // =========================================================================
  // Vocabulario curricular (12 palabras)
  { palabra: 'planeta', categoria: 'trabadas', subgrupo: 'pl', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'volcán', categoria: 'inversas', subgrupo: 'ol', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  { palabra: 'oxígeno', categoria: 'mixtas_complejas', subgrupo: 'grafia_x', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'relieve', categoria: 'mixtas_complejas', subgrupo: 'b_v', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'brújula', categoria: 'trabadas', subgrupo: 'br', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'mineral', categoria: 'inversas', subgrupo: 'al', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'máquina', categoria: 'mixtas_complejas', subgrupo: 'qu', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'energía', categoria: 'mixtas_complejas', subgrupo: 'hiato', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'fósil', categoria: 'directas', subgrupo: 'tilde', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 5 },
  { palabra: 'cálculo', categoria: 'inversas', subgrupo: 'al', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'glaciar', categoria: 'trabadas', subgrupo: 'gl', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'cráter', categoria: 'trabadas', subgrupo: 'cr', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  // Morfología derivativa y ortografía reglada (10 palabras)
  { palabra: 'deshacer', categoria: 'mixtas_complejas', subgrupo: 'prefijo_des', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 8 },
  { palabra: 'invisible', categoria: 'inversas', subgrupo: 'prefijo_in', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 9 },
  { palabra: 'marítimo', categoria: 'directas', subgrupo: 'sufijo_imo', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 8 },
  { palabra: 'terrestre', categoria: 'trabadas', subgrupo: 'tr', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 9 },
  { palabra: 'cohete', categoria: 'mixtas_complejas', subgrupo: 'h_intercalada', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  { palabra: 'vehículo', categoria: 'mixtas_complejas', subgrupo: 'h_intercalada', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 8 },
  { palabra: 'ahorro', categoria: 'mixtas_complejas', subgrupo: 'h_intercalada', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  { palabra: 'huella', categoria: 'mixtas_complejas', subgrupo: 'diptongo_ue', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  { palabra: 'alcancía', categoria: 'inversas', subgrupo: 'al', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 8 },
  { palabra: 'hábito', categoria: 'mixtas_complejas', subgrupo: 'h_inicial', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 6 },
  // Estructuras de Ciencias (4 palabras)
  { palabra: 'atmósfera', categoria: 'mixtas_complejas', subgrupo: 'tm', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 9 },
  { palabra: 'triángulo', categoria: 'trabadas', subgrupo: 'tr', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 9 },
  { palabra: 'estrato', categoria: 'trabadas', subgrupo: 'tr', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 7 },
  { palabra: 'cordillera', categoria: 'inversas', subgrupo: 'or', cursoRecomendado: '4º Primaria', dificultad: 4, longitud: 10 },

  // =========================================================================
  // 5º DE PRIMARIA (26 palabras: 6-9 letras, vocabulario conceptual)
  // PRINCIPIO: Densidad léxica, términos abstractos, morfología culta y parónimos.
  // LA COMPLEJIDAD NO ES LA LONGITUD: Todas se ajustan al span foveal (6-9 letras).
  // =========================================================================
  // Vocabulario conceptual y abstracto (12 palabras)
  { palabra: 'criterio', categoria: 'trabadas', subgrupo: 'cr', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Término conceptual de precisión' },
  { palabra: 'síntesis', categoria: 'inversas', subgrupo: 'in', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Procesamiento foveal fino' },
  { palabra: 'análisis', categoria: 'directas', subgrupo: 'esdrujula', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Discriminación de acento' },
  { palabra: 'magnitud', categoria: 'mixtas_complejas', subgrupo: 'gn', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Grupo gn interno' },
  { palabra: 'dimensión', categoria: 'mixtas_complejas', subgrupo: 'diptongo_io', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Término de física' },
  { palabra: 'velocidad', categoria: 'directas', subgrupo: 'terminacion_ad', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Concepto abstracto' },
  { palabra: 'acústica', categoria: 'inversas', subgrupo: 'us', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Discriminación c/s' },
  { palabra: 'horizonte', categoria: 'inversas', subgrupo: 'or', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'H inicial con z central' },
  { palabra: 'precipicio', categoria: 'directas', subgrupo: 'c_intermedia', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 10, explicacion: 'Doble c con diptongo' },
  { palabra: 'secuencia', categoria: 'mixtas_complejas', subgrupo: 'cu_ia', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Doble diptongo' },
  { palabra: 'propiedad', categoria: 'trabadas', subgrupo: 'pr', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Doble trabada pr' },
  { palabra: 'materia', categoria: 'mixtas_complejas', subgrupo: 'ia', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7, explicacion: 'Concepto científico' },
  // Morfología culta y Ciencias de la Naturaleza (6 palabras)
  { palabra: 'térmico', categoria: 'inversas', subgrupo: 'er', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7 },
  { palabra: 'fórmula', categoria: 'inversas', subgrupo: 'or', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7 },
  { palabra: 'química', categoria: 'directas', subgrupo: 'qu', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7 },
  { palabra: 'célula', categoria: 'directas', subgrupo: 'esdrujula', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 6 },
  { palabra: 'órgano', categoria: 'inversas', subgrupo: 'or', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 6 },
  { palabra: 'tejido', categoria: 'directas', subgrupo: 'j', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 6 },
  // Parónimos y vecinos ortográficos críticos en 5º (8 palabras)
  { palabra: 'especie', categoria: 'paronimas_vecinos', subgrupo: 'paronimo_especia', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7, explicacion: 'Confusión con especia' },
  { palabra: 'adoptar', categoria: 'paronimas_vecinos', subgrupo: 'paronimo_adaptar', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7, explicacion: 'Confusión con adaptar' },
  { palabra: 'absorber', categoria: 'paronimas_vecinos', subgrupo: 'paronimo_absolver', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 8, explicacion: 'Confusión con absolver' },
  { palabra: 'prever', categoria: 'paronimas_vecinos', subgrupo: 'paronimo_proveer', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 6, explicacion: 'Confusión con proveer' },
  { palabra: 'infección', categoria: 'paronimas_vecinos', subgrupo: 'paronimo_inflexion', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Doble cc con tilde' },
  { palabra: 'exhalar', categoria: 'mixtas_complejas', subgrupo: 'xh', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7, explicacion: 'Complejo xh' },
  { palabra: 'asfixia', categoria: 'mixtas_complejas', subgrupo: 'sfx', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 7, explicacion: 'Complejo sf y x' },
  { palabra: 'exquisito', categoria: 'mixtas_complejas', subgrupo: 'xqu', cursoRecomendado: '5º Primaria', dificultad: 5, longitud: 9, explicacion: 'Complejo xqu' },

  // =========================================================================
  // 6º DE PRIMARIA (26 palabras: 6-10 letras, alta densidad léxica)
  // PRINCIPIO: Máxima agudeza visual foveal y discriminación de parónimos donde una sola
  // letra cambia radicalmente el significado. ¡CERO palabras kilométricas de 17 letras!
  // =========================================================================
  // Términos de precisión conceptual y formal (14 palabras)
  { palabra: 'perspicaz', categoria: 'inversas', subgrupo: 'sp_z', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 9, explicacion: 'Alta densidad consonántica' },
  { palabra: 'paradigma', categoria: 'mixtas_complejas', subgrupo: 'gm', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 9, explicacion: 'Grupo culto gm' },
  { palabra: 'esquema', categoria: 'mixtas_complejas', subgrupo: 'qu', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Estructura cognitiva' },
  { palabra: 'vínculo', categoria: 'inversas', subgrupo: 'in', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Discriminación v y tilde' },
  { palabra: 'flexible', categoria: 'trabadas', subgrupo: 'bl', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Grupo x con trabada bl' },
  { palabra: 'vértice', categoria: 'inversas', subgrupo: 'er', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Discriminación v/b y c/z' },
  { palabra: 'trayecto', categoria: 'trabadas', subgrupo: 'tr_ct', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Trabada tr con grupo ct' },
  { palabra: 'dilema', categoria: 'directas', subgrupo: 'CV-CV-CV', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 6, explicacion: 'Léxico abstracto' },
  { palabra: 'efímero', categoria: 'directas', subgrupo: 'esdrujula', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Vocabulario formal' },
  { palabra: 'pragmático', categoria: 'trabadas', subgrupo: 'pr_gm', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 10, explicacion: 'Doble grupo culto pr y gm' },
  { palabra: 'intrínseco', categoria: 'inversas', subgrupo: 'in_tr', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 10, explicacion: 'Trabada con nasal' },
  { palabra: 'metáfora', categoria: 'directas', subgrupo: 'figura', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Léxico literario' },
  { palabra: 'paradoja', categoria: 'directas', subgrupo: 'j', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Concepto filosófico' },
  { palabra: 'ambiguo', categoria: 'mixtas_complejas', subgrupo: 'mb_gu', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Diptongo uo con mb' },
  // Parónimos y pares de alta exigencia discriminativa (12 palabras)
  { palabra: 'aptitud', categoria: 'paronimas_vecinos', subgrupo: 'pt', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Parónimo crítico de actitud' },
  { palabra: 'actitud', categoria: 'paronimas_vecinos', subgrupo: 'ct', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Parónimo crítico de aptitud' },
  { palabra: 'apertura', categoria: 'paronimas_vecinos', subgrupo: 'p', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Parónimo de abertura' },
  { palabra: 'abertura', categoria: 'paronimas_vecinos', subgrupo: 'b', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Parónimo de apertura' },
  { palabra: 'aflicción', categoria: 'paronimas_vecinos', subgrupo: 'fl_cc', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 9, explicacion: 'Parónimo de afición' },
  { palabra: 'afición', categoria: 'paronimas_vecinos', subgrupo: 'c', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Parónimo de aflicción' },
  { palabra: 'sesión', categoria: 'paronimas_vecinos', subgrupo: 's_s', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 6, explicacion: 'Parónimo de sección' },
  { palabra: 'sección', categoria: 'paronimas_vecinos', subgrupo: 'cc', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Parónimo de sesión' },
  { palabra: 'contexto', categoria: 'paronimas_vecinos', subgrupo: 'x', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 8, explicacion: 'Parónimo de contesto' },
  { palabra: 'expirar', categoria: 'paronimas_vecinos', subgrupo: 'x', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 7, explicacion: 'Parónimo de espirar' },
  { palabra: 'perjuicio', categoria: 'paronimas_vecinos', subgrupo: 'j', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 9, explicacion: 'Parónimo de prejuicio' },
  { palabra: 'prejuicio', categoria: 'paronimas_vecinos', subgrupo: 'pr_j', cursoRecomendado: '6º Primaria', dificultad: 5, longitud: 9, explicacion: 'Parónimo de perjuicio' },
];

// Pares mínimos y confusiones grafofonémicas graduadas pedagógicamente (8 pares por curso)
export interface ParMinimo {
  correcta: string;
  distractor: string;
  tipoConfusion: 'b_d' | 'p_q' | 'trabada' | 'inversion' | 'ortografica' | 'paronima';
  curso: string;
  focoDiscriminacion: string;
}

export const PARES_MINIMOS_AMPLIADOS: ParMinimo[] = [
  // --- 1º DE PRIMARIA: Confusiones visuales directas y rotaciones espaciales en palabras cotidianas ---
  { correcta: 'dedo', distractor: 'debo', tipoConfusion: 'b_d', curso: '1º Primaria', focoDiscriminacion: 'Orientación de d vs b' },
  { correcta: 'pato', distractor: 'bato', tipoConfusion: 'p_q', curso: '1º Primaria', focoDiscriminacion: 'Rasgo descendente p vs b' },
  { correcta: 'bola', distractor: 'dola', tipoConfusion: 'b_d', curso: '1º Primaria', focoDiscriminacion: 'Orientación de b vs d inicial' },
  { correcta: 'peso', distractor: 'queso', tipoConfusion: 'p_q', curso: '1º Primaria', focoDiscriminacion: 'Grafía p vs qu' },
  { correcta: 'pala', distractor: 'bala', tipoConfusion: 'p_q', curso: '1º Primaria', focoDiscriminacion: 'Oclusiva sorda p vs sonora b' },
  { correcta: 'casa', distractor: 'caza', tipoConfusion: 'ortografica', curso: '1º Primaria', focoDiscriminacion: 'Seseo s vs z' },
  { correcta: 'cuna', distractor: 'cuba', tipoConfusion: 'b_d', curso: '1º Primaria', focoDiscriminacion: 'Grafema n vs b' },
  { correcta: 'mico', distractor: 'pico', tipoConfusion: 'p_q', curso: '1º Primaria', focoDiscriminacion: 'Rasgo superior m vs descendente p' },

  // --- 2º DE PRIMARIA: Inversiones fonológicas, orden interno de trabada (r/l) ---
  { correcta: 'brazo', distractor: 'barzo', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de trabada bra- por mixta bar-' },
  { correcta: 'blanco', distractor: 'balnco', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de trabada bla- por bal-' },
  { correcta: 'flecha', distractor: 'felcha', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de trabada fle- por fel-' },
  { correcta: 'dragón', distractor: 'dardón', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de dra- por dar-' },
  { correcta: 'crema', distractor: 'cerma', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de cre- por cer-' },
  { correcta: 'prado', distractor: 'pardo', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de pra- por par-' },
  { correcta: 'clavo', distractor: 'calvo', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de cla- por cal-' },
  { correcta: 'pluma', distractor: 'pulma', tipoConfusion: 'inversion', curso: '2º Primaria', focoDiscriminacion: 'Inversión de plu- por pul-' },

  // --- 3º DE PRIMARIA: Discriminación en trabadas complejas, diptongos y grafías críticas (b/v, c/z) ---
  { correcta: 'cuadro', distractor: 'cuarto', tipoConfusion: 'trabada', curso: '3º Primaria', focoDiscriminacion: 'Trabada dro vs mixta rto' },
  { correcta: 'cristal', distractor: 'cristla', tipoConfusion: 'inversion', curso: '3º Primaria', focoDiscriminacion: 'Posición de l final' },
  { correcta: 'hierba', distractor: 'hierva', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Ortografía natural b vs v' },
  { correcta: 'viento', distractor: 'biento', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Ortografía de v inicial' },
  { correcta: 'cereza', distractor: 'seresa', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Diferenciación c inicial vs s' },
  { correcta: 'cabeza', distractor: 'caveda', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Grafía b y z' },
  { correcta: 'gemelo', distractor: 'jemelo', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Sonido j con grafema g' },
  { correcta: 'guitarra', distractor: 'gitarra', tipoConfusion: 'ortografica', curso: '3º Primaria', focoDiscriminacion: 'Dígrafo gu mudo ante i' },

  // --- 4º DE PRIMARIA: Ortografía reglada, haches intercaladas, tildes y términos curriculares ---
  { correcta: 'cohete', distractor: 'coete', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Hache intercalada' },
  { correcta: 'vehículo', distractor: 'veículo', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Hache intercalada con tilde' },
  { correcta: 'oxígeno', distractor: 'ocsígeno', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Grafema x vs cs' },
  { correcta: 'fósil', distractor: 'fócil', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Grafía s vs c en palabra llana' },
  { correcta: 'relieve', distractor: 'reliebe', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Terminación en -eve con v' },
  { correcta: 'energía', distractor: 'enerjía', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Grafema g con sonido j' },
  { correcta: 'alcancía', distractor: 'alcansía', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Grafía c vs s en hiato' },
  { correcta: 'hábito', distractor: 'ábito', tipoConfusion: 'ortografica', curso: '4º Primaria', focoDiscriminacion: 'Hache etimológica con tilde' },

  // --- 5º DE PRIMARIA: Parónimos léxicos y pares de alta densidad ortográfica ---
  { correcta: 'especie', distractor: 'especia', tipoConfusion: 'paronima', curso: '5º Primaria', focoDiscriminacion: 'Parónimo: tipo biológico vs condimento' },
  { correcta: 'adoptar', distractor: 'adaptar', tipoConfusion: 'paronima', curso: '5º Primaria', focoDiscriminacion: 'Parónimo: acoger vs ajustar' },
  { correcta: 'absorber', distractor: 'absolver', tipoConfusion: 'paronima', curso: '5º Primaria', focoDiscriminacion: 'Parónimo: retener líquido vs perdonar' },
  { correcta: 'prever', distractor: 'proveer', tipoConfusion: 'paronima', curso: '5º Primaria', focoDiscriminacion: 'Parónimo: anticipar vs abastecer' },
  { correcta: 'infección', distractor: 'inflexión', tipoConfusion: 'paronima', curso: '5º Primaria', focoDiscriminacion: 'Parónimo: enfermedad vs cambio de tono' },
  { correcta: 'exhalar', distractor: 'exalar', tipoConfusion: 'ortografica', curso: '5º Primaria', focoDiscriminacion: 'Grupo xh etimológico' },
  { correcta: 'asfixia', distractor: 'asfisia', tipoConfusion: 'ortografica', curso: '5º Primaria', focoDiscriminacion: 'Grafema x pronunciado ks' },
  { correcta: 'exquisito', distractor: 'esquisito', tipoConfusion: 'ortografica', curso: '5º Primaria', focoDiscriminacion: 'Grupo xqu en palabra culta' },

  // --- 6º DE PRIMARIA: Parónimos de alta demanda discriminativa y precisión foveal ---
  { correcta: 'aptitud', distractor: 'actitud', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: capacidad (pt) vs disposición (ct)' },
  { correcta: 'apertura', distractor: 'abertura', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: inauguración (p) vs grieta/hueco (b)' },
  { correcta: 'aflicción', distractor: 'afición', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: pena/dolor (fl) vs gusto/hobby (f)' },
  { correcta: 'sesión', distractor: 'sección', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: reunión (s) vs parte/área (cc)' },
  { correcta: 'contexto', distractor: 'contesto', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: entorno (x) vs responder (s)' },
  { correcta: 'expirar', distractor: 'espirar', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: caducar/morir (x) vs soltar aire (s)' },
  { correcta: 'perjuicio', distractor: 'prejuicio', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: daño material (per-) vs juicio previo (pre-)' },
  { correcta: 'accesible', distractor: 'asequible', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: que se puede acceder vs que se puede comprar' },
  { correcta: 'flagrante', distractor: 'fragante', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: evidente en el acto vs oloroso' },
  { correcta: 'esotérico', distractor: 'exotérico', tipoConfusion: 'paronima', curso: '6º Primaria', focoDiscriminacion: 'Parónimo: oculto/reservado (s) vs público/accesible (x)' },
];

// Generador de racimos para Ampliación de Campo Visual Periférico
// Diseñados estrictamente con fonotáctica legal en español:
// 1º Primaria: Sílabas directas simples pronunciables (CV/VC). ¡NO consonantes ilegales!
// 2º Primaria: Trigramas pronunciables (CVC/CCV).
// 3º Primaria: Tetragramas pronunciables.
// 4º Primaria: Palabras y pseudopalabras de 5 letras con morfemas españoles.
// 5º Primaria: Pseudopalabras de 6 letras que respetan las reglas silábicas.
// 6º Primaria: Pseudopalabras de 7-8 letras con control de orden interno.
export const RACIMOS_PSEUDO_POR_NIVEL: Record<number, { target: string; distractores: string[] }[]> = {
  // Nivel 1 (1º Primaria: Sílabas y bigramas transparentes pronunciables)
  1: [
    { target: 'ma', distractores: ['am', 'pa', 'mo'] },
    { target: 'so', distractores: ['os', 'se', 'sa'] },
    { target: 'pa', distractores: ['ap', 'ba', 'po'] },
    { target: 'lu', distractores: ['ul', 'li', 'la'] },
    { target: 'te', distractores: ['et', 'ta', 'to'] },
    { target: 'no', distractores: ['on', 'na', 'nu'] },
    { target: 'de', distractores: ['ed', 'do', 'da'] },
    { target: 'la', distractores: ['al', 'lo', 'le'] },
  ],
  // Nivel 2 (2º Primaria: Trigramas pronunciables CVC y CCV)
  2: [
    { target: 'pan', distractores: ['nap', 'pen', 'pon'] },
    { target: 'sol', distractores: ['los', 'sal', 'sel'] },
    { target: 'tra', distractores: ['tar', 'rta', 'tro'] },
    { target: 'fla', distractores: ['fal', 'lfa', 'flo'] },
    { target: 'blo', distractores: ['bol', 'lbo', 'bla'] },
    { target: 'mar', distractores: ['ram', 'mor', 'mer'] },
    { target: 'cru', distractores: ['cur', 'rcu', 'cra'] },
    { target: 'pla', distractores: ['pal', 'lpa', 'plo'] },
  ],
  // Nivel 3 (3º Primaria: Tetragramas y pseudopalabras de 4 letras legales)
  3: [
    { target: 'briel', distractores: ['breil', 'brile', 'biel'] },
    { target: 'claro', distractores: ['calro', 'clora', 'cralo'] },
    { target: 'fruto', distractores: ['furto', 'fruto', 'fruot'] },
    { target: 'plata', distractores: ['palta', 'plata', 'plato'] },
    { target: 'broma', distractores: ['borma', 'bramo', 'broam'] },
    { target: 'globo', distractores: ['golbo', 'globa', 'glboo'] },
    { target: 'cesta', distractores: ['cetsa', 'casta', 'cetas'] },
    { target: 'dulce', distractores: ['ducle', 'dulce', 'dlcue'] },
  ],
  // Nivel 4 (4º Primaria: Estructuras de 5 letras con morfemas)
  4: [
    { target: 'plano', distractores: ['palno', 'plona', 'polan'] },
    { target: 'fósil', distractores: ['fócil', 'fsoli', 'fislo'] },
    { target: 'bruma', distractores: ['burma', 'bruma', 'brmua'] },
    { target: 'clima', distractores: ['calmi', 'cliam', 'clim'] },
    { target: 'drofa', distractores: ['dorfa', 'droaf', 'droba'] },
    { target: 'treno', distractores: ['terno', 'trneo', 'trano'] },
    { target: 'ganso', distractores: ['gasno', 'ganos', 'gason'] },
    { target: 'selva', distractores: ['sevla', 'selav', 'slaev'] },
  ],
  // Nivel 5 (5º Primaria: Pseudopalabras de 6 letras que respetan la fonotáctica)
  5: [
    { target: 'clartín', distractores: ['clratín', 'cartlín', 'clartni'] },
    { target: 'dresta', distractores: ['dersta', 'dretas', 'draste'] },
    { target: 'trapiol', distractores: ['tarpiol', 'trapoil', 'traplio'] },
    { target: 'priste', distractores: ['pirste', 'pritse', 'pratse'] },
    { target: 'glendar', distractores: ['glenadr', 'glendar', 'glendro'] },
    { target: 'frintal', distractores: ['fritnal', 'frantli', 'frintla'] },
    { target: 'brolma', distractores: ['borlma', 'bromla', 'brolam'] },
    { target: 'crexil', distractores: ['cerxil', 'crexli', 'croxil'] },
  ],
  // Nivel 6 (6º Primaria: Pseudopalabras de 7-8 letras con control de orden interno)
  6: [
    { target: 'plestoral', distractores: ['pelstoral', 'plestroal', 'plestorla'] },
    { target: 'crispando', distractores: ['cricsando', 'crispadno', 'crinpando'] },
    { target: 'frascante', distractores: ['farsacante', 'frascatne', 'frascante'] },
    { target: 'blentura', distractores: ['beltnura', 'blentuar', 'blentrua'] },
    { target: 'transfil', distractores: ['trnasfil', 'transfli', 'trasnfil'] },
    { target: 'clondela', distractores: ['colndela', 'clondeal', 'clodnela'] },
    { target: 'prasmico', distractores: ['parsmico', 'prasmioc', 'pramsico'] },
    { target: 'flexando', distractores: ['felxando', 'flexadno', 'flexnaod'] },
  ],
};

// Puntos periféricos para el Ejercicio 3 (Campo Visual)
export const POSICIONES_CAMPO_VISUAL = [
  { nombre: 'Arriba Izquierda', claseCss: 'top-6 left-6', descripcion: 'Zona periférica superior izquierda' },
  { nombre: 'Arriba Centro', claseCss: 'top-6 left-1/2 -translate-x-1/2', descripcion: 'Zona periférica superior' },
  { nombre: 'Arriba Derecha', claseCss: 'top-6 right-6', descripcion: 'Zona periférica superior derecha' },
  { nombre: 'Medio Izquierda', claseCss: 'top-1/2 left-8 -translate-y-1/2', descripcion: 'Zona periférica lateral izquierda' },
  { nombre: 'Medio Derecha', claseCss: 'top-1/2 right-8 -translate-y-1/2', descripcion: 'Zona periférica lateral derecha' },
  { nombre: 'Abajo Izquierda', claseCss: 'bottom-6 left-6', descripcion: 'Zona periférica inferior izquierda' },
  { nombre: 'Abajo Centro', claseCss: 'bottom-6 left-1/2 -translate-x-1/2', descripcion: 'Zona periférica inferior' },
  { nombre: 'Abajo Derecha', claseCss: 'bottom-6 right-6', descripcion: 'Zona periférica inferior derecha' },
];

// Puntos de fijación dinámicos para el Ejercicio 5 (Movimientos Sacádicos)
export interface PatronSacadas {
  nombre: string;
  descripcion: string;
  puntos: { xPercent: number; yPercent: number; label: string }[];
}

export const PATRONES_SACADAS: PatronSacadas[] = [
  {
    nombre: 'Barrido Lectura Tradicional',
    descripcion: 'Saltos de línea superior e inferior con retorno fluido',
    puntos: [
      { xPercent: 15, yPercent: 25, label: '1' },
      { xPercent: 50, yPercent: 25, label: '2' },
      { xPercent: 85, yPercent: 25, label: '3' },
      { xPercent: 15, yPercent: 75, label: '4' },
      { xPercent: 50, yPercent: 75, label: '5' },
      { xPercent: 85, yPercent: 75, label: '6' },
    ],
  },
  {
    nombre: 'Saltos en Zig-Zag Periférico',
    descripcion: 'Movimientos diagonales de amplio campo visual',
    puntos: [
      { xPercent: 15, yPercent: 20, label: '1' },
      { xPercent: 85, yPercent: 35, label: '2' },
      { xPercent: 20, yPercent: 65, label: '3' },
      { xPercent: 80, yPercent: 80, label: '4' },
    ],
  },
  {
    nombre: 'Rombo de Agilidad Ocular',
    descripcion: 'Exploración de los 4 cuadrantes sin girar la cabeza',
    puntos: [
      { xPercent: 50, yPercent: 15, label: '1' },
      { xPercent: 85, yPercent: 50, label: '2' },
      { xPercent: 50, yPercent: 85, label: '3' },
      { xPercent: 15, yPercent: 50, label: '4' },
    ],
  },
];

// =========================================================================
// MISIONES DEL TAQUITOSCOPIO GRADUADAS POR CURSO (20 MISIONES POR CURSO)
// Vinculadas estrictamente al vocabulario y textos de ESTRATEGIAS LECTORAS
// =========================================================================

export interface MisionTaquito {
  id: string;
  nivel: number;
  curso: string;
  titulo: string;
  origenLectura: string;
  icono: string;
  palabras: string[];
  distractores: Record<string, string[]>;
  velocidadSugeridaMs: number;
  descripcion: string;
}

// Generador inteligente de distractores visuales y fonológicos si no están predefinidos
export function generarDistractoresPalabra(palabra: string): string[] {
  const p = palabra.trim();
  const res: string[] = [];

  // 1. Plural / Singular
  if (p.endsWith('s')) {
    res.push(p.slice(0, -1));
  } else {
    res.push(p + 's');
  }

  // 2. Par mínimo de consonante
  const sustituciones: Record<string, string[]> = {
    b: ['v', 'd', 'p'],
    v: ['b', 'u'],
    d: ['b', 't'],
    p: ['b', 'q'],
    m: ['n'],
    n: ['m', 'ñ'],
    r: ['l', 'rr'],
    l: ['r'],
    c: ['s', 'z', 'k'],
    s: ['c', 'z'],
    g: ['j'],
    j: ['g'],
  };

  let sustituida = '';
  for (let i = 0; i < p.length; i++) {
    const char = p[i].toLowerCase();
    if (sustituciones[char]) {
      const alt = sustituciones[char][0];
      sustituida = p.slice(0, i) + (p[i] === p[i].toUpperCase() ? alt.toUpperCase() : alt) + p.slice(i + 1);
      break;
    }
  }
  if (sustituida && sustituida !== p && !res.includes(sustituida)) {
    res.push(sustituida);
  }

  // 3. Inversión o transposición de letras adyacentes
  if (p.length >= 4) {
    const chars = p.split('');
    const temp = chars[1];
    chars[1] = chars[2];
    chars[2] = temp;
    const invertida = chars.join('');
    if (invertida !== p && !res.includes(invertida)) {
      res.push(invertida);
    }
  }

  // Si faltan distractores, añadir variantes seguras
  while (res.length < 3) {
    if (!res.includes(p + 'es')) res.push(p + 'es');
    else if (!res.includes('el ' + p)) res.push('el ' + p);
    else res.push(p.slice(0, -1) + 'a');
  }

  return res.slice(0, 3);
}

// 20 Misiones oficiales de 2º de Primaria vinculadas a Estrategias Lectoras
const MISIONES_CURSO_2: MisionTaquito[] = [
  {
    id: 'taqui_2p_01',
    nivel: 1,
    curso: '2º Primaria',
    titulo: 'El dragón Bruno y las estrellas',
    origenLectura: 'Estrategias Lectoras - Actividad 1 (Relato de Bruno)',
    icono: '🐉',
    velocidadSugeridaMs: 520,
    descripcion: 'Caza visual de las palabras clave del dragón bondadoso de las montañas.',
    palabras: ['Bruno', 'dragón', 'estrella', 'roca', 'cueva', 'lupa', 'cristal', 'ramas', 'frasco', 'noche'],
    distractores: {
      Bruno: ['Brumo', 'Bluno', 'Bravo'],
      dragón: ['dragones', 'bragón', 'tragón'],
      estrella: ['estrellas', 'estela', 'estrecha'],
      roca: ['rosa', 'foca', 'boca'],
      cueva: ['cuerva', 'cuerda', 'nueva'],
      lupa: ['luna', 'lapa', 'mupa'],
      cristal: ['cristales', 'costal', 'cristalino'],
      ramas: ['ranas', 'damas', 'camas'],
      frasco: ['fresco', 'frascos', 'franco'],
      noche: ['coche', 'noches', 'leche'],
    },
  },
  {
    id: 'taqui_2p_02',
    nivel: 2,
    curso: '2º Primaria',
    titulo: 'El viejo molino del arroyo Clara',
    origenLectura: 'Estrategias Lectoras - Actividad 2 (Molino de don Blas)',
    icono: '🌾',
    velocidadSugeridaMs: 500,
    descripcion: 'Palabras del molino hidráulico, la harina y la rueda de madera.',
    palabras: ['molino', 'arroyo', 'harina', 'trigo', 'rueda', 'roble', 'piedra', 'cauce', 'pan', 'leña'],
    distractores: {
      molino: ['molinero', 'molinos', 'motino'],
      arroyo: ['arroyos', 'apoyo', 'arrollo'],
      harina: ['marina', 'harinas', 'hielina'],
      trigo: ['amigo', 'trigos', 'tregua'],
      rueda: ['ruedas', 'ruda', 'cueda'],
      roble: ['doble', 'robles', 'noble'],
      piedra: ['pierna', 'piedras', 'hiedra'],
      cauce: ['sauce', 'cruces', 'cauce'],
      pan: ['van', 'paz', 'tan'],
      leña: ['seña', 'peña', 'leñas'],
    },
  },
  {
    id: 'taqui_2p_03',
    nivel: 3,
    curso: '2º Primaria',
    titulo: 'El tren de la mañana',
    origenLectura: 'Estrategias Lectoras - Actividad 3 (Poema del tren)',
    icono: '🚂',
    velocidadSugeridaMs: 480,
    descripcion: 'Destellos de los vagones, la estación y los pasajeros del tren.',
    palabras: ['tren', 'andén', 'vagón', 'cobre', 'loro', 'tutú', 'puente', 'túnel', 'viajero', 'estación'],
    distractores: {
      tren: ['tres', 'trenes', 'trena'],
      andén: ['andenes', 'orden', 'ardén'],
      vagón: ['vagones', 'varón', 'balón'],
      cobre: ['sobre', 'pobre', 'cobres'],
      loro: ['toro', 'coro', 'loros'],
      tutú: ['tute', 'tutús', 'tucán'],
      puente: ['fuente', 'puentes', 'punte'],
      túnel: ['túneles', 'tonel', 'tóner'],
      viajero: ['viajeros', 'velero', 'viajera'],
      estación: ['estaciones', 'estadio', 'estuche'],
    },
  },
  {
    id: 'taqui_2p_04',
    nivel: 4,
    curso: '2º Primaria',
    titulo: 'El erizo Pipo y las castañas',
    origenLectura: 'Estrategias Lectoras - Actividad 4 (Otoño en el bosque)',
    icono: '🦔',
    velocidadSugeridaMs: 350,
    descripcion: 'Palabras otoñales del bosque y las espinas del erizo Pipo.',
    palabras: ['erizo', 'castaña', 'bosque', 'hojas', 'espinas', 'cesta', 'ardilla', 'camino', 'otoño', 'suelo'],
    distractores: {
      erizo: ['erizos', 'erizo', 'hechizo'],
      castaña: ['pestaña', 'castañas', 'campana'],
      bosque: ['bosques', 'bote', 'boteque'],
      hojas: ['rojas', 'hojitas', 'hoyas'],
      espinas: ['esquinas', 'espinacas', 'espinas'],
      cesta: ['fiesta', 'siesta', 'cestas'],
      ardilla: ['arcilla', 'ardillas', 'anilla'],
      camino: ['comino', 'caminos', 'cariño'],
      otoño: ['otoños', 'antojo', 'mono'],
      suelo: ['cielo', 'suelos', 'vuelo'],
    },
  },
  {
    id: 'taqui_2p_05',
    nivel: 5,
    curso: '2º Primaria',
    titulo: 'La ardilla saltarina y las nueces',
    origenLectura: 'Estrategias Lectoras - Actividad 5 (Ardillas del pinar)',
    icono: '🐿️',
    velocidadSugeridaMs: 340,
    descripcion: 'Saltos foveales con las nueces y ramas del pinar.',
    palabras: ['ardilla', 'nueces', 'saltar', 'rama', 'pino', 'piña', 'madriguera', 'cola', 'veloz', 'tronco'],
    distractores: {
      ardilla: ['anilla', 'arcilla', 'ardillas'],
      nueces: ['luces', 'jueces', 'nuez'],
      saltar: ['salvar', 'saltan', 'soldar'],
      rama: ['cama', 'rana', 'ramas'],
      pino: ['vino', 'tino', 'pinos'],
      piña: ['niña', 'viña', 'piñas'],
      madriguera: ['madrigueras', 'madera', 'margarita'],
      cola: ['sola', 'bola', 'colas'],
      veloz: ['feroz', 'arroz', 'veloces'],
      tronco: ['bronco', 'troncos', 'toco'],
    },
  },
  {
    id: 'taqui_2p_06',
    nivel: 6,
    curso: '2º Primaria',
    titulo: 'El barco de papel de Lucas',
    origenLectura: 'Estrategias Lectoras - Actividad 6 (Charcos y lluvia)',
    icono: '⛵',
    velocidadSugeridaMs: 330,
    descripcion: 'Palabras acuáticas del arroyo y la navegación en miniatura.',
    palabras: ['barco', 'papel', 'charco', 'lluvia', 'arroyo', 'vela', 'navegar', 'viento', 'agua', 'viaje'],
    distractores: {
      barco: ['barcos', 'banco', 'marco'],
      papel: ['panel', 'pastel', 'papeles'],
      charco: ['churco', 'charcos', 'chasco'],
      lluvia: ['rubia', 'lluvias', 'furvia'],
      arroyo: ['apoyo', 'arroyos', 'arrollo'],
      vela: ['vuela', 'sela', 'velas'],
      navegar: ['manejar', 'navegan', 'navegador'],
      viento: ['vientos', 'siento', 'miento'],
      agua: ['aguas', 'aguja', 'yegua'],
      viaje: ['viejo', 'traje', 'viajes'],
    },
  },
  {
    id: 'taqui_2p_07',
    nivel: 7,
    curso: '2º Primaria',
    titulo: 'El castillo de arena en la playa',
    origenLectura: 'Estrategias Lectoras - Actividad 7 (Torres y conchas)',
    icono: '🏖️',
    velocidadSugeridaMs: 320,
    descripcion: 'Velocidad de reconocimiento con cubos, palas y olas marinas.',
    palabras: ['castillo', 'arena', 'playa', 'olas', 'cubo', 'pala', 'concha', 'torre', 'bandera', 'mar'],
    distractores: {
      castillo: ['castillos', 'pastillo', 'rastrillo'],
      arena: ['avena', 'amena', 'arenas'],
      playa: ['playas', 'plana', 'plata'],
      olas: ['alas', 'olas', 'solas'],
      cubo: ['tubo', 'cubos', 'cumo'],
      pala: ['mala', 'pala', 'palas'],
      concha: ['poncha', 'conchas', 'cosecha'],
      torre: ['corre', 'torres', 'torpe'],
      bandera: ['barrera', 'banderas', 'bandolera'],
      mar: ['mas', 'mar', 'mal'],
    },
  },
  {
    id: 'taqui_2p_08',
    nivel: 8,
    curso: '2º Primaria',
    titulo: 'El oso Goloso y el panal',
    origenLectura: 'Estrategias Lectoras - Actividad 8 (Miel de la colmena)',
    icono: '🐻',
    velocidadSugeridaMs: 310,
    descripcion: 'Caza de palabras dulces y garras del oso en el bosque.',
    palabras: ['oso', 'miel', 'colmena', 'bosque', 'abeja', 'dulce', 'cueva', 'río', 'garras', 'árbol'],
    distractores: {
      oso: ['ojo', 'osos', 'oído'],
      miel: ['piel', 'mieles', 'fiel'],
      colmena: ['colmenas', 'condena', 'colmena'],
      bosque: ['bosques', 'toque', 'bloque'],
      abeja: ['oveja', 'abejas', 'aguja'],
      dulce: ['dulces', 'duce', 'duende'],
      cueva: ['nueva', 'cuevas', 'cuerva'],
      río: ['ríos', 'tío', 'mío'],
      garras: ['barras', 'garras', 'garzas'],
      árbol: ['árboles', 'trébol', 'fútbol'],
    },
  },
  {
    id: 'taqui_2p_09',
    nivel: 9,
    curso: '2º Primaria',
    titulo: 'La luna de queso y el ratón',
    origenLectura: 'Estrategias Lectoras - Actividad 9 (Fantasía lunar)',
    icono: '🧀',
    velocidadSugeridaMs: 300,
    descripcion: 'Destellos cósmicos de ratones, estrellas y naves espaciales.',
    palabras: ['luna', 'queso', 'ratón', 'cohete', 'plata', 'estrellas', 'brillar', 'noche', 'nave', 'cielo'],
    distractores: {
      luna: ['cuna', 'lunas', 'lupa'],
      queso: ['hueso', 'quesos', 'yeso'],
      ratón: ['ratones', 'ramón', 'botón'],
      cohete: ['cohetes', 'chupete', 'jinete'],
      plata: ['platas', 'plaza', 'planta'],
      estrellas: ['botellas', 'estrellitas', 'estelas'],
      brillar: ['chillar', 'brillan', 'brillante'],
      noche: ['coche', 'noches', 'leche'],
      nave: ['nube', 'naves', 'nieve'],
      cielo: ['hielo', 'cielos', 'suelo'],
    },
  },
  {
    id: 'taqui_2p_10',
    nivel: 10,
    curso: '2º Primaria',
    titulo: 'El jardín de las mariposas',
    origenLectura: 'Estrategias Lectoras - Actividad 10 (Flores y primavera)',
    icono: '🦋',
    velocidadSugeridaMs: 290,
    descripcion: 'Palabras de colores, pétalos y polen a gran velocidad.',
    palabras: ['mariposa', 'flores', 'alas', 'jardín', 'polen', 'colores', 'volar', 'sol', 'pétalo', 'primavera'],
    distractores: {
      mariposa: ['mariposas', 'margarita', 'mariquita'],
      flores: ['olores', 'flores', 'florecitas'],
      alas: ['olas', 'altas', 'almas'],
      jardín: ['jardines', 'patín', 'jazmín'],
      polen: ['orden', 'polvo', 'polo'],
      colores: ['dolores', 'valores', 'colores'],
      volar: ['votar', 'volán', 'volante'],
      sol: ['sal', 'soles', 'son'],
      pétalo: ['pétalos', 'pégalo', 'pásalo'],
      primavera: ['primaveras', 'primera', 'pradera'],
    },
  },
  {
    id: 'taqui_2p_11',
    nivel: 11,
    curso: '2º Primaria',
    titulo: 'El robot Chispas y sus inventos',
    origenLectura: 'Estrategias Lectoras - Actividad 11 (Taller de máquinas)',
    icono: '🤖',
    velocidadSugeridaMs: 280,
    descripcion: 'Tuercas, cables y botones del robot inventor.',
    palabras: ['robot', 'chispas', 'tuerca', 'cable', 'metal', 'botón', 'luces', 'invento', 'rueda', 'taller'],
    distractores: {
      robot: ['robots', 'rubor', 'robor'],
      chispas: ['chismes', 'chispitas', 'avispas'],
      tuerca: ['puerca', 'tuercas', 'terca'],
      cable: ['sable', 'cables', 'roble'],
      metal: ['metales', 'mortal', 'postal'],
      botón: ['botones', 'ratón', 'bastón'],
      luces: ['cruces', 'luces', 'nueces'],
      invento: ['intento', 'inventos', 'evento'],
      rueda: ['cueda', 'ruedas', 'ruda'],
      taller: ['talleres', 'talla', 'táper'],
    },
  },
  {
    id: 'taqui_2p_12',
    nivel: 12,
    curso: '2º Primaria',
    titulo: 'El león valiente de la sabana',
    origenLectura: 'Estrategias Lectoras - Actividad 12 (El rey de la selva)',
    icono: '🦁',
    velocidadSugeridaMs: 270,
    descripcion: 'Rugidos, melenas y velocidad africana en la sabana.',
    palabras: ['león', 'selva', 'melena', 'rugido', 'rey', 'sabana', 'sombra', 'sol', 'correr', 'fuerte'],
    distractores: {
      león: ['peón', 'leones', 'legón'],
      selva: ['salva', 'selvas', 'serva'],
      melena: ['cadena', 'melenas', 'morena'],
      rugido: ['ruido', 'rugidos', 'tejido'],
      rey: ['ley', 'reyes', 'buey'],
      sabana: ['sábana', 'sabanas', 'semana'],
      sombra: ['alfombra', 'sombras', 'sobra'],
      sol: ['sal', 'son', 'soles'],
      correr: ['coser', 'comer', 'corren'],
      fuerte: ['muerte', 'fuertes', 'fuente'],
    },
  },
  {
    id: 'taqui_2p_13',
    nivel: 13,
    curso: '2º Primaria',
    titulo: 'El misterio de la cueva azul',
    origenLectura: 'Estrategias Lectoras - Actividad 13 (Antorchas y secretos)',
    icono: '🔦',
    velocidadSugeridaMs: 260,
    descripcion: 'Ecos y tesoros escondidos en la oscuridad de la gruta.',
    palabras: ['cueva', 'antorcha', 'eco', 'mapa', 'huella', 'piedra', 'secreto', 'tesoro', 'sombra', 'camino'],
    distractores: {
      cueva: ['nueva', 'cuerva', 'cuevas'],
      antorcha: ['antorchas', 'alforja', 'anchoa'],
      eco: ['ecos', 'seco', 'peco'],
      mapa: ['tapa', 'mapas', 'capa'],
      huella: ['cuella', 'huellas', 'estrella'],
      piedra: ['pierna', 'piedras', 'hiedra'],
      secreto: ['secretos', 'decreto', 'concreto'],
      tesoro: ['tesoros', 'decoro', 'beso'],
      sombra: ['sobra', 'sombras', 'hombra'],
      camino: ['comino', 'caminos', 'cariño'],
    },
  },
  {
    id: 'taqui_2p_14',
    nivel: 14,
    curso: '2º Primaria',
    titulo: 'La fiesta de los animales',
    origenLectura: 'Estrategias Lectoras - Actividad 14 (Música en el claro)',
    icono: '🪅',
    velocidadSugeridaMs: 250,
    descripcion: 'Instrumentos, canciones y bailes entre los amigos del bosque.',
    palabras: ['fiesta', 'música', 'baile', 'amigos', 'pájaros', 'tarta', 'frutos', 'tambor', 'cantar', 'noche'],
    distractores: {
      fiesta: ['siesta', 'fiestas', 'cesta'],
      música: ['física', 'músicas', 'músico'],
      baile: ['fraile', 'bailes', 'valle'],
      amigos: ['amigas', 'abrigos', 'amiguitos'],
      pájaros: ['pajaritos', 'pájaras', 'pasajes'],
      tarta: ['carta', 'tartas', 'torta'],
      frutos: ['frutas', 'brutos', 'frotos'],
      tambor: ['tambores', 'temblor', 'tractor'],
      cantar: ['contar', 'cantan', 'cortar'],
      noche: ['coche', 'noches', 'leche'],
    },
  },
  {
    id: 'taqui_2p_15',
    nivel: 15,
    curso: '2º Primaria',
    titulo: 'El gran viaje en globo',
    origenLectura: 'Estrategias Lectoras - Actividad 15 (Cielo y montañas)',
    icono: '🎈',
    velocidadSugeridaMs: 240,
    descripcion: 'Vistas panorámicas y altura foveal desde la barquilla.',
    palabras: ['globo', 'cesta', 'aire', 'nubes', 'volar', 'paisaje', 'montaña', 'viento', 'cielo', 'altura'],
    distractores: {
      globo: ['globos', 'lobo', 'plomo'],
      cesta: ['fiesta', 'cestas', 'siesta'],
      aire: ['airo', 'aires', 'agre'],
      nubes: ['luces', 'nubes', 'nueces'],
      volar: ['votar', 'volán', 'volar'],
      paisaje: ['pasaje', 'paisajes', 'mensaje'],
      montaña: ['montañas', 'campana', 'pestaña'],
      viento: ['siento', 'vientos', 'miento'],
      cielo: ['hielo', 'cielos', 'suelo'],
      altura: ['anchura', 'alturas', 'pintura'],
    },
  },
  {
    id: 'taqui_2p_16',
    nivel: 16,
    curso: '2º Primaria',
    titulo: 'Una lista de la compra en la nevera',
    origenLectura: 'Estrategias Lectoras - Actividad 16 (CAST.01.2.S.16.A)',
    icono: '🛒',
    velocidadSugeridaMs: 230,
    descripcion: 'Palabras de la lista de alimentos saludables pegada en el frigorífico.',
    palabras: ['nevera', 'yogur', 'huevos', 'harina', 'lechuga', 'tomates', 'aceite', 'fruta', 'verdura', 'compra'],
    distractores: {
      nevera: ['nevada', 'neveras', 'severa'],
      yogur: ['yogures', 'yogurt', 'yugur'],
      huevos: ['huesos', 'huevas', 'nuevos'],
      harina: ['marina', 'harinas', 'arena'],
      lechuga: ['pechuga', 'lechugas', 'lechuza'],
      tomates: ['remates', 'tomate', 'combates'],
      aceite: ['afeite', 'aceites', 'acierto'],
      fruta: ['trufa', 'frutas', 'flauta'],
      verdura: ['cordura', 'verduras', 'verduritas'],
      compra: ['comba', 'compras', 'copra'],
    },
  },
  {
    id: 'taqui_2p_17',
    nivel: 17,
    curso: '2º Primaria',
    titulo: 'Desafío de frutas de temporada',
    origenLectura: 'Estrategias Lectoras - Actividad 16 (Pág. 7 y 8 PDF)',
    icono: '🍊',
    velocidadSugeridaMs: 220,
    descripcion: 'Agilidad foveal con frutas, legumbres y productos del mercado.',
    palabras: ['plátano', 'manzana', 'naranja', 'mejillones', 'pescado', 'legumbres', 'ensalada', 'mercado', 'tienda', 'fresco'],
    distractores: {
      plátano: ['plátanos', 'pantano', 'plató'],
      manzana: ['mañana', 'manzanas', 'campana'],
      naranja: ['toronja', 'naranjas', 'granja'],
      mejillones: ['millones', 'mejillón', 'melones'],
      pescado: ['pecado', 'pescados', 'pescante'],
      legumbres: ['costumbres', 'legumbre', 'lumbres'],
      ensalada: ['escalada', 'ensaladas', 'soleada'],
      mercado: ['marcado', 'mercados', 'cercado'],
      tienda: ['rienda', 'tiendas', 'merienda'],
      fresco: ['frasco', 'frescos', 'franco'],
    },
  },
  {
    id: 'taqui_2p_18',
    nivel: 18,
    curso: '2º Primaria',
    titulo: 'La despensa saludable',
    origenLectura: 'Estrategias Lectoras - Reto Curricular 2º',
    icono: '🥛',
    velocidadSugeridaMs: 210,
    descripcion: 'Alimentos del estante superior e inferior a gran velocidad visual.',
    palabras: ['despensa', 'estante', 'huevera', 'alimento', 'receta', 'cocina', 'cuchara', 'plato', 'cena', 'salud'],
    distractores: {
      despensa: ['defensa', 'despensas', 'dispersa'],
      estante: ['estantes', 'instante', 'espante'],
      huevera: ['hueveras', 'mueblera', 'hielera'],
      alimento: ['elemento', 'alimentos', 'aliento'],
      receta: ['maceta', 'recetas', 'veleta'],
      cocina: ['colina', 'cocinas', 'bocina'],
      cuchara: ['cucharas', 'cuchilla', 'cucharón'],
      plato: ['pato', 'platos', 'plano'],
      cena: ['pena', 'cenas', 'vena'],
      salud: ['talud', 'saludos', 'solud'],
    },
  },
  {
    id: 'taqui_2p_19',
    nivel: 19,
    curso: '2º Primaria',
    titulo: 'Gran torneo de velocidad foveal',
    origenLectura: 'Estrategias Lectoras - Campeones de 2º',
    icono: '⚡',
    velocidadSugeridaMs: 200,
    descripcion: 'Velocidad relámpago con las palabras más representativas de todo el curso.',
    palabras: ['cristal', 'frasco', 'harina', 'molino', 'estrella', 'nevera', 'yogur', 'dragón', 'castillo', 'tren'],
    distractores: {
      cristal: ['costal', 'cristales', 'cristalino'],
      frasco: ['fresco', 'frascos', 'franco'],
      harina: ['marina', 'harinas', 'arena'],
      molino: ['motino', 'molinos', 'molinero'],
      estrella: ['estela', 'estrellas', 'estrecha'],
      nevera: ['nevada', 'neveras', 'severa'],
      yogur: ['yugur', 'yogures', 'yogurt'],
      dragón: ['bragón', 'dragones', 'tragón'],
      castillo: ['pastillo', 'castillos', 'rastrillo'],
      tren: ['tres', 'trenes', 'trena'],
    },
  },
  {
    id: 'taqui_2p_20',
    nivel: 20,
    curso: '2º Primaria',
    titulo: 'Copa de campeones del Taquitoscopio',
    origenLectura: 'Estrategias Lectoras - Maestro del Destello',
    icono: '🏆',
    velocidadSugeridaMs: 180,
    descripcion: 'Desafío final para obtener la medalla de oro y pasar a 3º de Primaria.',
    palabras: ['bondadoso', 'tamizar', 'esmeralda', 'castaña', 'lechuga', 'chimenea', 'constelación', 'granito', 'verduras', 'temporada'],
    distractores: {
      bondadoso: ['bondadosos', 'bodadoso', 'bondadosa'],
      tamizar: ['tapizar', 'tamizan', 'tamiz'],
      esmeralda: ['esmeraldas', 'esperalda', 'esmerada'],
      castaña: ['campana', 'castañas', 'pestaña'],
      lechuga: ['pechuga', 'lechugas', 'lechuza'],
      chimenea: ['chimeneas', 'chismosa', 'chilena'],
      constelación: ['constelaciones', 'consolidación', 'instalación'],
      granito: ['granitos', 'granuja', 'gravilla'],
      verduras: ['corduras', 'verdura', 'verduritas'],
      temporada: ['temporadas', 'templada', 'temporales'],
    },
  },
];

// Generador de las 20 misiones para los demás cursos (1º, 3º, 4º, 5º, 6º)
function crearMisionesCurso(cursoNum: number): MisionTaquito[] {
  if (cursoNum === 2) return MISIONES_CURSO_2;

  const titulosCurso1 = [
    { t: 'El topo Simón y su linterna', icon: '🔦', w: ['Simón', 'topo', 'linterna', 'prado', 'cerezo', 'luz', 'roble', 'lombriz', 'túnel', 'tesoro'] },
    { t: 'Mi gato Peluso', icon: '🐱', w: ['Peluso', 'gato', 'blanco', 'lomo', 'esmeralda', 'collar', 'cascabel', 'lana', 'ronronear', 'cojín'] },
    { t: 'El ratón de campo', icon: '🐭', w: ['ratón', 'campo', 'queso', 'trigo', 'madriguera', 'paja', 'grano', 'sol', 'nieve', 'amigo'] },
    { t: 'La ardilla Berta', icon: '🐿️', w: ['Berta', 'ardilla', 'piña', 'salto', 'rama', 'bosque', 'árbol', 'nuez', 'cola', 'rápido'] },
    { t: 'El perro Canelo', icon: '🐶', w: ['Canelo', 'perro', 'hueso', 'patas', 'pelota', 'jardín', 'correr', 'cola', 'orejas', 'casa'] },
    { t: 'El caracol Tomás', icon: '🐌', w: ['Tomás', 'caracol', 'hoja', 'lluvia', 'concha', 'camino', 'verde', 'despacio', 'baba', 'rocío'] },
    { t: 'El patito amarillento', icon: '🦆', w: ['pato', 'estanque', 'agua', 'plumas', 'pico', 'nadar', 'orilla', 'pez', 'nido', 'sol'] },
    { t: 'La oveja Blanquita', icon: '🐑', w: ['oveja', 'lana', 'hierba', 'campo', 'prado', 'blanco', 'pastor', 'monte', 'leche', 'valle'] },
    { t: 'El oso pardo', icon: '🐻', w: ['oso', 'pardo', 'río', 'cueva', 'miel', 'pescado', 'fuerte', 'garras', 'bosque', 'árbol'] },
    { t: 'La mariposa azul', icon: '🦋', w: ['mariposa', 'azul', 'flores', 'alas', 'polen', 'volar', 'cielo', 'sol', 'rosa', 'jardín'] },
    { t: 'El pájaro cantor', icon: '🐦', w: ['pájaro', 'nido', 'canto', 'plumas', 'rama', 'volar', 'cielo', 'árbol', 'fruto', 'mañana'] },
    { t: 'La rana saltarina', icon: '🐸', w: ['rana', 'charca', 'verde', 'salto', 'agua', 'mosca', 'lirio', 'noche', 'croar', 'piedra'] },
    { t: 'El pez de colores', icon: '🐠', w: ['pez', 'mar', 'escama', 'colores', 'coral', 'nadar', 'arena', 'agua', 'ola', 'azul'] },
    { t: 'El león dormilón', icon: '🦁', w: ['león', 'selva', 'siesta', 'melena', 'sol', 'sombra', 'sabana', 'rey', 'pata', 'fuerte'] },
    { t: 'La tortuga veloz', icon: '🐢', w: ['tortuga', 'caparazón', 'paso', 'mar', 'arena', 'lento', 'verde', 'orilla', 'sol', 'camino'] },
    { t: 'La cometa en el cielo', icon: '🪁', w: ['cometa', 'hilo', 'viento', 'cielo', 'parque', 'volar', 'colores', 'alta', 'nube', 'jugar'] },
    { t: 'El tren de madera', icon: '🚂', w: ['tren', 'vía', 'vagón', 'madera', 'rueda', 'juguete', 'estación', 'humo', 'pitar', 'niño'] },
    { t: 'La barca en el lago', icon: '🚣', w: ['barca', 'remo', 'lago', 'agua', 'orilla', 'madera', 'peces', 'sol', 'viaje', 'calma'] },
    { t: 'Gran torneo de palabras de 1º', icon: '⚡', w: ['Simón', 'Peluso', 'Tomás', 'ratón', 'gato', 'topo', 'ardilla', 'mariposa', 'cometa', 'barca'] },
    { t: 'Copa de campeones del Taquitoscopio de 1º', icon: '🏆', w: ['linterna', 'esmeralda', 'concha', 'caracol', 'madriguera', 'cascabel', 'caparazón', 'estanque', 'cerezo', 'prado'] },
  ];

  // Tiempos de exposición graduados pedagógicamente:
  // 1º Primaria empieza con 850ms (~0.85s) hasta 470ms para evitar frustración en lectores emergentes
  const velocidadBase = cursoNum === 1 ? 850 : cursoNum === 3 ? 420 : cursoNum === 4 ? 340 : cursoNum === 5 ? 280 : 240;
  const pasoPorNivel = cursoNum === 1 ? 20 : cursoNum === 3 ? 12 : cursoNum === 4 ? 9 : cursoNum === 5 ? 7 : 6;

  return Array.from({ length: 20 }, (_, i) => {
    const nivel = i + 1;
    const velocidad = Math.max(cursoNum === 1 ? 450 : 100, Math.round(velocidadBase - i * pasoPorNivel));
    const datos1 = titulosCurso1[i] || { t: `Misión ${nivel} de ${cursoNum}º`, icon: '🎯', w: ['palabra', 'lectura', 'destello', 'velocidad', 'atención', 'camino', 'fóvea', 'tiempo', 'acierto', 'meta'] };

    const distractoresMap: Record<string, string[]> = {};
    datos1.w.forEach((word) => {
      distractoresMap[word] = generarDistractoresPalabra(word);
    });

    return {
      id: `taqui_${cursoNum}p_${nivel < 10 ? '0' : ''}${nivel}`,
      nivel,
      curso: `${cursoNum}º Primaria`,
      titulo: datos1.t,
      origenLectura: `Estrategias Lectoras ${cursoNum}º Primaria - Nivel ${nivel}`,
      icono: datos1.icon,
      velocidadSugeridaMs: velocidad,
      descripcion: `Entrenamiento foveal a ${velocidad}ms con el léxico de "${datos1.t}".`,
      palabras: datos1.w,
      distractores: distractoresMap,
    };
  });
}

export function getMisionesTaquitoscopioPorCurso(curso: string | number): MisionTaquito[] {
  let cursoNum = 2;
  let cursoStr = '2º Primaria';
  if (typeof curso === 'number') {
    cursoNum = curso;
    cursoStr = `${cursoNum}º Primaria`;
  } else if (typeof curso === 'string') {
    cursoStr = curso;
    const parsed = parseInt(curso.charAt(0), 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 6) cursoNum = parsed;
  }

  const baseMisiones = crearMisionesCurso(cursoNum);
  const poolBanco = BANCO_PALABRAS_CATEGORIZADAS
    .filter((item) => item.cursoRecomendado === cursoStr || item.cursoRecomendado.startsWith(`${cursoNum}º`))
    .map((item) => item.palabra);

  return baseMisiones.map((mision, idx) => {
    const palabrasMision = [...mision.palabras];
    let poolIndex = idx * 3;
    while (palabrasMision.length < 24 && poolBanco.length > 0) {
      const palabraExtra = poolBanco[poolIndex % poolBanco.length];
      poolIndex++;
      if (!palabrasMision.includes(palabraExtra)) {
        palabrasMision.push(palabraExtra);
      }
      if (poolIndex > poolBanco.length * 3) break;
    }

    const distractoresMap: Record<string, string[]> = { ...mision.distractores };
    palabrasMision.forEach((p) => {
      if (!distractoresMap[p]) {
        distractoresMap[p] = generarDistractoresPalabra(p);
      }
    });

    return {
      ...mision,
      palabras: palabrasMision,
      distractores: distractoresMap,
    };
  });
}

// =========================================================================
// BAREMO Y VALORACIÓN DEL TIEMPO DE REACCIÓN POR CURSO (LOMLOE + DUA)
// =========================================================================
export interface BaremoReaccionTaquitoscopio {
  cursoNum: number;
  agilMs: number;
  adecuadoMs: number;
  pausadoMs: number;
}

export function getBaremoReaccionPorCurso(curso: string | number): BaremoReaccionTaquitoscopio {
  let cursoNum = 2;
  if (typeof curso === 'number') {
    cursoNum = curso;
  } else if (typeof curso === 'string') {
    const parsed = parseInt(curso.charAt(0), 10);
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 6) cursoNum = parsed;
  }

  switch (cursoNum) {
    case 1:
      return { cursoNum: 1, agilMs: 2600, adecuadoMs: 4500, pausadoMs: 6500 };
    case 2:
      return { cursoNum: 2, agilMs: 2200, adecuadoMs: 3800, pausadoMs: 5500 };
    case 3:
      return { cursoNum: 3, agilMs: 1900, adecuadoMs: 3300, pausadoMs: 4800 };
    case 4:
      return { cursoNum: 4, agilMs: 1700, adecuadoMs: 3000, pausadoMs: 4400 };
    case 5:
      return { cursoNum: 5, agilMs: 1500, adecuadoMs: 2700, pausadoMs: 4000 };
    default:
      return { cursoNum: 6, agilMs: 1400, adecuadoMs: 2500, pausadoMs: 3800 };
  }
}

export interface EvaluacionTiempoReaccion {
  categoria: 'agil' | 'adecuado' | 'pausado';
  etiqueta: string;
  emoji: string;
  bonusPuntos: number;
  puntuacionAgilidad: number; // 0-100
}

export function evaluarTiempoReaccionTaquitoscopio(
  tiempoMs: number,
  curso: string | number
): EvaluacionTiempoReaccion {
  const baremo = getBaremoReaccionPorCurso(curso);
  const t = Math.max(250, Math.round(tiempoMs));

  if (t <= baremo.agilMs) {
    return {
      categoria: 'agil',
      etiqueta: 'Reflejo Relámpago',
      emoji: '⚡',
      bonusPuntos: 60,
      puntuacionAgilidad: 100,
    };
  }
  if (t <= baremo.adecuadoMs) {
    const ratio = (t - baremo.agilMs) / Math.max(1, baremo.adecuadoMs - baremo.agilMs);
    return {
      categoria: 'adecuado',
      etiqueta: 'Buen Ritmo',
      emoji: '👍',
      bonusPuntos: 30,
      puntuacionAgilidad: Math.round(92 - ratio * 17), // 92 -> 75
    };
  }

  const ratioPausado = Math.min(1, (t - baremo.adecuadoMs) / Math.max(1, baremo.pausadoMs - baremo.adecuadoMs));
  return {
    categoria: 'pausado',
    etiqueta: 'Reflexivo / Pausado',
    emoji: '🐢',
    bonusPuntos: 0,
    puntuacionAgilidad: Math.max(35, Math.round(70 - ratioPausado * 35)), // 70 -> 35
  };
}

export interface ValoracionCombinadaTaquitoscopio {
  puntuacionAgilidad: number; // 0-100
  puntuacionCombinada: number; // 70% precisión + 30% agilidad reacción
  calificacion: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
  etiqueta: string;
  recomendacion: string;
  bonusFinalPuntos: number;
  categoriaReaccion: 'agil' | 'adecuado' | 'pausado';
  esLecturaImpulsiva: boolean;
}

export function calcularValoracionCombinadaTaquitoscopio(params: {
  porcentajeAcierto: number;
  tiempoMedianoMs: number;
  curso: string | number;
}): ValoracionCombinadaTaquitoscopio {
  const { porcentajeAcierto, tiempoMedianoMs, curso } = params;
  const baremo = getBaremoReaccionPorCurso(curso);
  const evalReaccion = evaluarTiempoReaccionTaquitoscopio(tiempoMedianoMs, curso);

  const puntuacionCombinada = Math.round(
    porcentajeAcierto * 0.7 + evalReaccion.puntuacionAgilidad * 0.3
  );

  // Detección de impulsividad: responde muy rápido pero con baja precisión
  const esLecturaImpulsiva =
    porcentajeAcierto < 75 && tiempoMedianoMs <= Math.round(baremo.agilMs * 0.85);

  let calificacion: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
  let etiqueta: string;
  let recomendacion: string;

  if (porcentajeAcierto >= 90) {
    if (evalReaccion.categoria === 'agil') {
      calificacion = 'Verde';
      etiqueta = 'Dominio Fluido (Precisión + Rapidez)';
      recomendacion =
        '¡Reconocimiento visual automatizado! Alta precisión acompañada de reflejos muy ágiles.';
    } else if (evalReaccion.categoria === 'adecuado') {
      calificacion = 'Verde';
      etiqueta = 'Competencia Consolidada (Ritmo Adecuado)';
      recomendacion =
        'Excelente equilibrio entre seguridad lectora y velocidad de respuesta dentro del baremo del curso.';
    } else {
      calificacion = 'Amarillo';
      etiqueta = 'Alta Precisión · Reacción Pausada';
      recomendacion = `Has acertado prácticamente todo (${porcentajeAcierto}%), pero tardaste algo más en decidir (${(
        tiempoMedianoMs / 1000
      ).toFixed(2)}s vs ≤ ${(baremo.adecuadoMs / 1000).toFixed(
        1
      )}s). Sigue practicando para automatizar tu rapidez.`;
    }
  } else if (porcentajeAcierto >= 70) {
    calificacion = evalReaccion.categoria === 'pausado' ? 'Naranja' : 'Amarillo';
    etiqueta = esLecturaImpulsiva
      ? 'Ágil pero Precipitado'
      : evalReaccion.categoria === 'pausado'
      ? 'En Proceso · Ritmo Lento'
      : 'En Proceso de Consolidación';
    recomendacion = esLecturaImpulsiva
      ? 'Respondes muy rápido, pero conviene observar toda la palabra antes de pulsar para evitar errores.'
      : 'Buen progreso; intenta asegurar el 90% de aciertos manteniendo un tiempo de respuesta estable.';
  } else if (porcentajeAcierto >= 50) {
    calificacion = 'Naranja';
    etiqueta = esLecturaImpulsiva
      ? 'Respuesta Impulsiva'
      : 'Iniciado · Necesita Más Exposición';
    recomendacion = esLecturaImpulsiva
      ? 'Tómate un segundo extra para comprobar las letras antes de elegir.'
      : 'Activa el modo Apoyo DUA (+tiempo de exposición) para afianzar la lectura sin prisas.';
  } else {
    calificacion = 'Rojo';
    etiqueta = 'Requiere Refuerzo DUA';
    recomendacion =
      'Recomendamos activar el Ritmo Pausado / Apoyo DUA para ampliar el tiempo de exposición del destello.';
  }

  const bonusFinalPuntos =
    porcentajeAcierto >= 80
      ? evalReaccion.categoria === 'agil'
        ? 150
        : evalReaccion.categoria === 'adecuado'
        ? 75
        : 0
      : 0;

  return {
    puntuacionAgilidad: evalReaccion.puntuacionAgilidad,
    puntuacionCombinada,
    calificacion,
    etiqueta,
    recomendacion,
    bonusFinalPuntos,
    categoriaReaccion: evalReaccion.categoria,
    esLecturaImpulsiva,
  };
}



