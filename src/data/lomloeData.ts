import { PreguntaMultipleChoice } from '../types/assessment';

export interface RubricaNivel {
  rojo: string; // 1 - 4 (No Iniciado)
  naranja: string; // 5 - 6 (Iniciado)
  amarillo: string; // 7 - 8 (En Proceso)
  verde: string; // 9 - 10 (Totalmente Adquirida)
}

export interface CompetenciaEspecifica {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  descriptores: string[]; // ej. ['CCL1', 'CCL2', 'CD1']
  ponderacionSugerida: number; // Porcentaje por defecto (la suma del área debe ser 100%)
  rubrica?: RubricaNivel;
}

export interface AreaCurricular {
  id: string;
  nombre: string;
  icono: string;
  color: string;
  competencias: CompetenciaEspecifica[];
}

export interface InfoCompetenciaClave {
  codigo: string;
  nombre: string;
  descripcion: string;
  color: string;
  badgeBg: string;
}

export const COMPETENCIAS_CLAVE_CURRICULARES: Record<string, InfoCompetenciaClave> = {
  CCL: {
    codigo: 'CCL',
    nombre: 'Comunicación Lingüística',
    descripcion: 'Comprender, interpretar y expresar oralmente y por escrito mensajes coherentes y respetuosos.',
    color: '#059669',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  CP: {
    codigo: 'CP',
    nombre: 'Competencia Plurilingüe',
    descripcion: 'Utilizar distintas lenguas y valorar la diversidad lingüística del aula y el entorno.',
    color: '#0d9488',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-300',
  },
  STEM: {
    codigo: 'STEM',
    nombre: 'Matemática, Ciencia y Tecnología',
    descripcion: 'Aplicar el razonamiento lógico, métodos inductivos y resolución de problemas cotidianos.',
    color: '#2563eb',
    badgeBg: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  CD: {
    codigo: 'CD',
    nombre: 'Competencia Digital',
    descripcion: 'Uso creativo, seguro, crítico y responsable de las tecnologías y fuentes de información.',
    color: '#0891b2',
    badgeBg: 'bg-cyan-100 text-cyan-800 border-cyan-300',
  },
  CPSAA: {
    codigo: 'CPSAA',
    nombre: 'Personal, Social y Aprender a Aprender',
    descripcion: 'Autorregular las emociones, organizar el tiempo, colaborar en equipo y perseverar en el esfuerzo.',
    color: '#d97706',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  CC: {
    codigo: 'CC',
    nombre: 'Competencia Ciudadana',
    descripcion: 'Convivencia pacífica democrática, igualdad, empatía social y cuidado de los bienes comunes.',
    color: '#7c3aed',
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-300',
  },
  CE: {
    codigo: 'CE',
    nombre: 'Competencia Emprendedora',
    descripcion: 'Iniciativa para planificar tareas, tomar decisiones creativas y resolver retos con autonomía.',
    color: '#e11d48',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  CCEC: {
    codigo: 'CCEC',
    nombre: 'Conciencia y Expresión Culturales',
    descripcion: 'Apreciar y experimentar las manifestaciones artísticas, estéticas y patrimoniales.',
    color: '#4f46e5',
    badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  },
};

export const COMPETENCIAS_CLAVE_LOMLOE = COMPETENCIAS_CLAVE_CURRICULARES;

export interface BaremoLectura {
  curso: string;
  edadAproximada: number;
  pcpmMin: number;
  pcpmMax: number;
  descripcion: string;
}

export interface TextoLectura {
  id: string;
  titulo: string;
  curso: string;
  edad: number;
  texto: string;
  preguntaComprension: string;
  respuestaEsperada: string;
  dificultadesPrincipales: string[];
  totalPalabras: number;
  preguntasMultiChoice?: PreguntaMultipleChoice[];
  palabrasTaquitoscopio?: string[];
  palabrasDistractoras?: string[];
}

export interface AlumnoDemo {
  id: string;
  nombre: string;
  curso: string;
  edad: number;
  textoId: string;
  simulacionTipo: 'dificultades_trabadas' | 'fluida_excelente' | 'silabeo_vacilaciones';
  descripcionPerfil: string;
  transcripcionObservada: string;
  duracionEstimadaSegundos: number;
  respuestaOralAlumno: string;
}

export const BAREMOS_LECTURA_PRIMARIA: Record<string, BaremoLectura> = {
  '1º Primaria': {
    curso: '1º de Primaria',
    edadAproximada: 6,
    pcpmMin: 35,
    pcpmMax: 59,
    descripcion: '35 - 59 palabras correctas por minuto (Etapa inicial de decodificación fonológica).',
  },
  '2º Primaria': {
    curso: '2º de Primaria',
    edadAproximada: 7,
    pcpmMin: 60,
    pcpmMax: 84,
    descripcion: '60 - 84 palabras correctas por minuto (Automatización de sílabas trabadas y entonación básica).',
  },
  '3º Primaria': {
    curso: '3º de Primaria',
    edadAproximada: 8,
    pcpmMin: 85,
    pcpmMax: 99,
    descripcion: '85 - 99 palabras correctas por minuto (Lectura guiada expresiva y comprensión literal/inferencial).',
  },
  '4º Primaria': {
    curso: '4º de Primaria',
    edadAproximada: 9,
    pcpmMin: 100,
    pcpmMax: 114,
    descripcion: '100 - 114 palabras correctas por minuto (Consolidación de fluidez, ritmo prosódico y autonomía).',
  },
  '5º Primaria': {
    curso: '5º de Primaria',
    edadAproximada: 10,
    pcpmMin: 115,
    pcpmMax: 124,
    descripcion: '115 - 124 palabras correctas por minuto (Lectura crítica, expresiva y comprensión global).',
  },
  '6º Primaria': {
    curso: '6º de Primaria',
    edadAproximada: 11,
    pcpmMin: 125,
    pcpmMax: 140,
    descripcion: '125 - 140 palabras correctas por minuto (Dominio lector de textos complejos y multimodales).',
  },
};

export const GRADOS_SEMAFORO_CURRICULAR = {
  ROJO: {
    clave: 'Rojo',
    etiqueta: 'No Iniciado',
    rangoNota: '1 - 4',
    colorHex: '#dc2626',
    bgClass: 'bg-red-600',
    lightBgClass: 'bg-red-50 text-red-900 border-red-300',
    textOnBgClass: 'text-white',
    emoji: '🔴',
    notaMediaSugerida: 3.5,
  },
  NARANJA: {
    clave: 'Naranja',
    etiqueta: 'Iniciado',
    rangoNota: '5 - 6',
    colorHex: '#facc15',
    bgClass: 'bg-yellow-400',
    lightBgClass: 'bg-yellow-50 text-yellow-950 border-yellow-300',
    textOnBgClass: 'text-slate-950',
    emoji: '🟡',
    notaMediaSugerida: 5.5,
  },
  AMARILLO: {
    clave: 'Amarillo',
    etiqueta: 'En Proceso',
    rangoNota: '7 - 8',
    colorHex: '#86efac',
    bgClass: 'bg-green-300',
    lightBgClass: 'bg-green-50 text-green-950 border-green-300',
    textOnBgClass: 'text-slate-950',
    emoji: '🟢',
    notaMediaSugerida: 7.5,
  },
  VERDE: {
    clave: 'Verde',
    etiqueta: 'Totalmente Adquirida',
    rangoNota: '9 - 10',
    colorHex: '#15803d',
    bgClass: 'bg-green-700',
    lightBgClass: 'bg-green-100 text-green-950 border-green-400',
    textOnBgClass: 'text-white',
    emoji: '🟢',
    notaMediaSugerida: 9.5,
  },
};

export const GRADOS_SEMAFORO_LOMLOE = GRADOS_SEMAFORO_CURRICULAR;

export const AREAS_CURRICULARES_PRIMARIA: AreaCurricular[] = [
  {
    id: 'matematicas',
    nombre: 'Matemáticas · Oculux Math (Enfoque CPA y Método IDEAL)',
    icono: 'Compass',
    color: 'emerald',
    competencias: [
      {
        id: 'lengua_ce1',
        codigo: 'CE 1',
        nombre: 'Comprensión e interpretación de situaciones problemáticas (IDEAL)',
        descripcion: 'Interpretar situaciones de la vida cotidiana identificando datos reales, descartando datos intrusos y formulando preguntas matemáticas.',
        descriptores: ['STEM1', 'STEM2', 'CCL2', 'CPSAA4'],
        ponderacionSugerida: 15,
        rubrica: {
          rojo: 'Aplica operaciones mecánicas guiándose por palabras clave sin comprender el enunciado ni detectar datos sobrantes.',
          naranja: 'Identifica los datos numéricos principales con guía, pero incluye datos intrusos o no percibe cuando falta un dato.',
          amarillo: 'Diferencia datos relevantes e intrusos y representa la situación mediante un esquema visual antes de operar.',
          verde: 'Modeliza con autonomía problemas complejos en esquemas de barras o rectas numéricas y explica la estrategia IDEAL.',
        },
      },
      {
        id: 'lengua_ce2',
        codigo: 'CE 2',
        nombre: 'Comprensión matemática auditiva y registro simbólico',
        descripcion: 'Escuchar enunciados orales tomando notas estructuradas para extraer relaciones numéricas y magnitudes sin apoyo textual previo.',
        descriptores: ['CCL2', 'STEM1', 'STEM4', 'CPSAA4'],
        ponderacionSugerida: 15,
        rubrica: {
          rojo: 'No logra retener magnitudes escuchadas ni organizar datos básicos en el bloc de notas.',
          naranja: 'Anota cifras aisladas de forma oral, pero confunde las unidades o la pregunta final.',
          amarillo: 'Registra correctamente los datos relevantes en el bloc digital y resuelve los retos orales propuestos.',
          verde: 'Sintetiza con agilidad crónicas matemáticas orales, detecta datos superfluos y justifica cada paso.',
        },
      },
      {
        id: 'lengua_ce3',
        codigo: 'CE 3',
        nombre: 'Sentido numérico, subitización y cálculo flexible (CPA)',
        descripcion: 'Utilizar estrategias de subitización, valor posicional, descomposición y cálculo mental reflexivo para operar con fluidez.',
        descriptores: ['STEM1', 'STEM3', 'CD1', 'CPSAA5'],
        ponderacionSugerida: 20,
        rubrica: {
          rojo: 'Cuenta de uno en uno con dificultad y comete errores frecuentes en canjes y valor posicional.',
          naranja: 'Reconoce cantidades pequeñas visualmente, pero duda en amigos del 10/100 y llevadas.',
          amarillo: 'Subitiza marcos y bloques Base 10 con rapidez y aplica estrategias flexibles de suma, resta, multiplicación o fracción.',
          verde: 'Domina el cálculo relámpago, redondeo y estimación con precisión y conecta modelos concretos, pictóricos y simbólicos.',
        },
      },
      {
        id: 'lengua_ce4',
        codigo: 'CE 4',
        nombre: 'Razonamiento lógico, patrones y pensamiento computacional',
        descripcion: 'Resolver desafíos lógicos, sudokus, cuadrados mágicos y juegos estratégicos anticipando jugadas y detectando regularidades.',
        descriptores: ['STEM1', 'STEM3', 'CD2', 'CE1'],
        ponderacionSugerida: 15,
        rubrica: {
          rojo: 'Prueba números al azar sin comprobar restricciones de fila, columna o suma acumulada.',
          naranja: 'Resuelve pautas sencillas con apoyo visual, pero se bloquea ante cambios de estrategia.',
          amarillo: 'Aplica el descarte lógico en sudokus, El 99 y Shut the Box anticipando resultados.',
          verde: 'Formula estrategias óptimas de juego, explica sus heurísticos y valida soluciones con rigor.',
        },
      },
      {
        id: 'lengua_ce5',
        codigo: 'CE 5',
        nombre: 'Sentido espacial, geometría y medida aplicada',
        descripcion: 'Componer figuras mediante giros y traslaciones, clasificar polígonos y medir longitudes, masas, capacidades, tiempo y áreas.',
        descriptores: ['STEM1', 'STEM2', 'CCEC4', 'CPSAA4'],
        ponderacionSugerida: 15,
        rubrica: {
          rojo: 'Confunde magnitudes básicas o no logra orientar piezas geométricas sencillas.',
          naranja: 'Completa composiciones con guías internas y realiza conversiones simples con apoyo.',
          amarillo: 'Compone siluetas de Tangram rotando piezas, ordena fracciones/medidas y calcula perímetros y áreas básicas.',
          verde: 'Visualiza transformaciones geométricas sin guías y domina equivalencias métricas y sexagesimales.',
        },
      },
      {
        id: 'lengua_ce6',
        codigo: 'CE 6',
        nombre: 'Sentido crítico, estimación y verificación de magnitudes',
        descripcion: 'Evaluar la plausibilidad de resultados y afirmaciones usando herramientas de comprobación para detectar imposibles matemáticos.',
        descriptores: ['STEM2', 'STEM5', 'CCL3', 'CC3'],
        ponderacionSugerida: 10,
        rubrica: {
          rojo: 'Acepta cualquier resultado numérico aunque sea absurdo respecto a la realidad.',
          naranja: 'Sospecha errores evidentes con guía docente, pero no logra justificarlos matemáticamente.',
          amarillo: 'Usa la balanza lógica y el conversor de unidades para distinguir casos posibles e imposibles.',
          verde: 'Argumenta con precisión por qué una afirmación es imposible comparando órdenes de magnitud y proporciones.',
        },
      },
      {
        id: 'lengua_ce7',
        codigo: 'CE 7',
        nombre: 'Trabajo cooperativo (Copiloto) y Bitácora de estrategias',
        descripcion: 'Colaborar activamente asumiendo roles en equipo sobre ficha de papel y reflexionar sobre las estrategias heurísticas empleadas.',
        descriptores: ['CPSAA1', 'CPSAA3', 'CC1', 'CE3'],
        ponderacionSugerida: 10,
        rubrica: {
          rojo: 'Trabaja de forma aislada o monopoliza las decisiones sin consultar al equipo.',
          naranja: 'Participa en Modo Copiloto cuando se le recuerda su rol y registra avances de forma irregular.',
          amarillo: 'Desempeña con responsabilidad los roles de Lector, Modelizador, Calculista y Verificador.',
          verde: 'Lidera el diálogo matemático en equipo, argumenta en la Bitácora y ayuda a validar cada misión.',
        },
      },
    ],
  },
];

export const AREAS_LOMLOE_PRIMARIA = AREAS_CURRICULARES_PRIMARIA;

export const TEXTOS_LECTURA_DEFAULT: TextoLectura[] = [
  {
    id: 'texto_1_primaria',
    titulo: 'El gato Miko y la mariposa amarilla',
    curso: '1º Primaria',
    edad: 6,
    texto:
      'Miko es un gato blanco de cola larga. Un día de primavera vio una mariposa amarilla que volaba sobre las flores del jardín. Miko saltó muy alto para jugar con ella, pero la mariposa subió hasta la rama de un pino verde. El gato se quedó sentado maullando feliz.',
    preguntaComprension: '¿De qué color era la mariposa y a qué árbol subió?',
    respuestaEsperada: 'La mariposa era amarilla y subió a la rama de un pino verde.',
    dificultadesPrincipales: ['Fonemas directos', 'Sílabas simples', 'Puntuación básica (. y ,)'],
    totalPalabras: 49,
    palabrasTaquitoscopio: ['Miko', 'blanco', 'primavera', 'mariposa', 'amarilla', 'flores', 'jardín', 'pino', 'verde', 'feliz'],
    palabrasDistractoras: ['blaco', 'primavela', 'maliposa', 'amarila', 'jadín', 'floles'],
    preguntasMultiChoice: [
      {
        tipo: 'literal',
        enunciado: '¿A qué lugar subió la mariposa amarilla para escapar del salto de Miko?',
        opciones: [
          'Al tejado de la casa',
          'A la rama de un pino verde',
          'A una valla de madera',
          'A una maceta de geranios',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Exacto! El texto dice claramente que la mariposa subió a la rama de un pino verde.',
      },
      {
        tipo: 'literal',
        enunciado: '¿De qué color es el gato Miko según el cuento?',
        opciones: ['Negro azabache', 'Blanco de cola larga', 'Gris atigrado', 'Naranja y marrón'],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Muy bien! Miko es un gato blanco de cola larga.',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿Por qué Miko no pudo seguir a la mariposa hasta el pino?',
        opciones: [
          'Porque la mariposa voló más alto de lo que el gato podía saltar',
          'Porque a Miko no le gustaban los árboles',
          'Porque se puso a llover de repente',
          'Porque tenía sueño y se fue a dormir',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Gran deducción! La mariposa vuela alto y el gato solo podía saltar desde el suelo.',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿En qué época del año se desarrolla esta historia?',
        opciones: ['En pleno invierno', 'En un día de primavera', 'En otoño con hojas secas', 'En una noche de verano'],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Exacto! El texto menciona que era un día de primavera con flores en el jardín.',
      },
      {
        tipo: 'global',
        enunciado: '¿Cómo termina el cuento y qué estado de ánimo muestra Miko?',
        opciones: [
          'Enfadado y arañando el árbol',
          'Asustado por el viento de primavera',
          'Sentado en el jardín maullando feliz',
          'Buscando a su dueño por la casa',
        ],
        opcion_correcta_index: 2,
        retroalimentacion: '¡Muy bien! A pesar de no cogerla, Miko se queda contento contemplando la primavera.',
      },
      {
        tipo: 'global',
        enunciado: '¿Qué cualidad de los gatos pequeños refleja este relato?',
        opciones: [
          'La curiosidad juguetona y pacífica ante la naturaleza',
          'La agresividad y el enfado constante',
          'El miedo a salir de casa',
          'La pereza para moverse',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Brillante! Muestra la tierna curiosidad natural de los felinos con las mariposas.',
      },
    ],
  },
  {
    id: 'texto_2_primaria',
    titulo: 'El dragón Bruno y el tesoro de cristal',
    curso: '2º Primaria',
    edad: 7,
    texto:
      'En lo alto de una montaña brillante vivía Bruno, un dragón pequeño que tenía miedo a la oscuridad. Cada noche encendía una antorcha de chispas plateadas para leer sus cuentos preferidos. Una tarde encontró un frasco de cristal transparente lleno de luciérnagas traviesas. Bruno sonrió aliviado: ¡al fin podría dormir sin temor alguno!',
    preguntaComprension: '¿A qué le tenía miedo Bruno y qué encontró para solucionarlo?',
    respuestaEsperada: 'Le tenía miedo a la oscuridad y encontró un frasco de cristal con luciérnagas para iluminar su cueva.',
    dificultadesPrincipales: [
      'Consonantes trabadas (br, dr, cr, tr, pl)',
      'Signos de exclamación (¡!)',
      'Signos de puntuación (. y ,)',
      'Inversiones gráficas b/d (Bruno, oscuridad, dormir)',
    ],
    totalPalabras: 64,
    palabrasTaquitoscopio: ['montaña', 'brillante', 'Bruno', 'dragón', 'oscuridad', 'antorcha', 'plateadas', 'cristal', 'transparente', 'luciérnagas', 'traviesas', 'aliviado'],
    palabrasDistractoras: ['Druno', 'dagón', 'brilante', 'bormir', 'cristla', 'flasco', 'plareadas'],
    preguntasMultiChoice: [
      {
        tipo: 'literal',
        enunciado: '¿Qué tenía dentro el frasco de cristal transparente que encontró Bruno?',
        opciones: [
          'Monedas de oro antiguo',
          'Luciérnagas traviesas que daban luz',
          'Piedras de colores de la montaña',
          'Agua de manantial fresca',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Excelente! El texto señala que estaba lleno de luciérnagas traviesas.',
      },
      {
        tipo: 'literal',
        enunciado: '¿Qué encendía Bruno cada noche antes de encontrar el frasco?',
        opciones: [
          'Una gran fogata de leña',
          'Una antorcha de chispas plateadas',
          'Una vela de cera amarilla',
          'Una linterna moderna',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Correcto! Encendía una antorcha de chispas plateadas.',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿Por qué las luciérnagas eran mejores que la antorcha para dormir?',
        opciones: [
          'Porque las luciérnagas brillan suavemente sin riesgo de quemar la cueva ni apagarse con chispas',
          'Porque hacían música relajante',
          'Porque a Bruno no le gustaba el fuego',
          'Porque las luciérnagas sabían leer cuentos',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Muy buena inferencia! Un frasco con luciérnagas da una luz segura y constante para conciliar el sueño.',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿Qué afición tranquila practicaba Bruno por las noches?',
        opciones: [
          'Trepar por los riscos escarpados',
          'Leer sus cuentos preferidos',
          'Contar piedras de oro',
          'Volar con otros dragones veloces',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Muy bien observado! El texto cuenta que leía sus cuentos preferidos.',
      },
      {
        tipo: 'global',
        enunciado: '¿Cuál es la idea principal o mensaje de este cuento?',
        opciones: [
          'Los dragones feroces nunca deben acercarse a las aldeas habitadas por personas pacíficas',
          'Es normal tener temores, pero con imaginación podemos hallar soluciones para sentirnos seguros',
          'Es peligroso ascender a las altas cumbres montañosas cuando empieza a atardecer en el bosque',
          'Conviene evitar la lectura de cuentos antes de dormir para no tener pesadillas nocturnas',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Brillante! Todos podemos superar nuestros miedos encontrando aquello que nos dé tranquilidad.',
      },
      {
        tipo: 'global',
        enunciado: '¿Cómo cambia el estado de ánimo de Bruno entre el inicio y el desenlace?',
        opciones: [
          'Pasa de estar asustado por la noche a sentirse aliviado y tranquilo',
          'Pasa de encontrarse muy alegre a lamentarse y llorar desconsolado',
          'Pasa de un profundo aburrimiento a enojarse con todo su vecindario',
          'Conserva exactamente la misma actitud indiferente de principio a fin',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Excelente análisis global de la evolución del protagonista!',
      },
    ],
  },
  {
    id: 'texto_3_primaria',
    titulo: 'El misterio de las tres llaves de plata',
    curso: '3º Primaria',
    edad: 8,
    texto:
      'Clara descubrió una vieja caja de madera debajo de la alfombra de su habitación. Tenía tres cerraduras pequeñas y una nota que decía: "¿Serás capaz de resolver el acertijo del viejo capitán?". Para abrir la primera puerta debía contar las estrellas de la ventana; para la segunda, encontrar una pluma azul en el desván. ¿Dónde estaría la tercera llave mágica? Clara respiró hondo, tomó su linterna y empezó la gran aventura con entusiasmo.',
    preguntaComprension: '¿Qué tenía que hacer Clara para abrir la primera y la segunda cerradura?',
    respuestaEsperada: 'Contar las estrellas de la ventana para la primera y encontrar una pluma azul en el desván para la segunda.',
    dificultadesPrincipales: [
      'Entonación en preguntas directas (¿?)',
      'Párrafos articulados y comas de pausa media',
      'Grupos consonánticos (cl, tr, pl, br)',
    ],
    totalPalabras: 80,
    palabrasTaquitoscopio: ['Clara', 'descubrió', 'alfombra', 'habitación', 'cerraduras', 'acertijo', 'capitán', 'estrellas', 'desván', 'mágica', 'linterna', 'entusiasmo'],
    palabrasDistractoras: ['Calra', 'decubrió', 'asertijo', 'capitna', 'alfromba', 'desvan', 'linterna', 'entusiamo'],
    preguntasMultiChoice: [
      {
        tipo: 'literal',
        enunciado: '¿Dónde encontró Clara la pluma azul necesaria para la segunda cerradura?',
        opciones: [
          'En el jardín de la entrada junto al banco de madera',
          'Debajo de su almohada entre las sábanas limpias',
          'En el desván de la casa entre baúles antiguos',
          'Dentro de un libro de cuentos en la estantería alta',
        ],
        opcion_correcta_index: 2,
        retroalimentacion: '¡Correcto! El texto dice expresamente: "encontrar una pluma azul en el desván".',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿Por qué tomó Clara su linterna antes de empezar a buscar?',
        opciones: [
          'Porque el desván y los rincones de búsqueda probablemente estaban oscuros',
          'Porque la linterna tenía poderes mágicos especiales para abrir candados viejos',
          'Porque un apagón repentino había dejado sin electricidad a todo el vecindario',
          'Porque deseaba emitir señales luminosas en clave hacia las ventanas cercanas',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Excelente inferencia! Los desvanes suelen ser oscuros y una linterna es la herramienta perfecta.',
      },
      {
        tipo: 'global',
        enunciado: '¿Qué actitud demuestra Clara ante el misterio que se le presenta?',
        opciones: [
          'Un profundo temor y la firme intención de devolver la caja a su dueño',
          'Curiosidad despierta, valentía serena y gran entusiasmo por resolver el reto',
          'Un desinterés total y aburrimiento porque prefería videojuegos de acción',
          'Dudas e inseguridad constante que le impiden dar el primer paso adelante',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Muy bien! Clara respira hondo y comienza la aventura con curiosidad y entusiasmo.',
      },
    ],
  },
  {
    id: 'texto_4_primaria',
    titulo: 'La asombrosa vida secreta de los delfines de río',
    curso: '4º Primaria',
    edad: 9,
    texto:
      'Los delfines rosados viven en los caudales caudalosos del río Amazonas. A diferencia de sus parientes marinos, tienen la capacidad de girar el cuello casi noventa grados, lo que les permite cazar peces entre las raíces sumergidas de los árboles. Además, cuando nadan con rapidez, su piel adquiere un tono rosado muy intenso debido a la circulación sanguínea. Los científicos trabajan sin descanso para proteger este ecosistema amenazado por la contaminación.',
    preguntaComprension: '¿Qué habilidad especial tienen en el cuello y por qué cambia de intensidad su color rosado?',
    respuestaEsperada: 'Pueden girar el cuello casi noventa grados para cazar entre raíces, y su piel se vuelve más rosada al nadar rápido por la circulación sanguínea.',
    dificultadesPrincipales: [
      'Vocabulario formal y científico',
      'Cláusulas subordinadas largas',
      'Puntuación compleja (comas y puntos seguidos)',
    ],
    totalPalabras: 86,
    palabrasTaquitoscopio: ['delfines', 'rosados', 'caudales', 'Amazonas', 'capacidad', 'noventa', 'sumergidas', 'circulación', 'sanguínea', 'científicos', 'ecosistema', 'contaminación'],
    palabrasDistractoras: ['delfnes', 'Amazonas', 'sumerjidas', 'circulasión', 'cientificos', 'contaminasion', 'caudalosos'],
    preguntasMultiChoice: [
      {
        tipo: 'literal',
        enunciado: '¿Cuántos grados son capaces de girar el cuello los delfines rosados?',
        opciones: [
          'Exactamente treinta grados',
          'Casi noventa grados',
          'Ciento ochenta grados en círculo',
          'Trescientos sesenta grados completos',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Muy bien! En el texto se afirma que giran el cuello casi noventa grados.',
      },
      {
        tipo: 'inferencial',
        enunciado: '¿Por qué la capacidad de girar el cuello es tan ventajosa en el río Amazonas en comparación con el mar abierto?',
        opciones: [
          'Porque en el río hay troncos y raíces intrincadas donde maniobrar para cazar',
          'Porque así pueden observar a los barcos de turistas que navegan lentamente',
          'Porque en las profundidades de la selva los peces nadan mucho más rápido que en mar abierto',
          'Porque necesitan alzar la vista hacia la superficie para orientarse con la luz solar',
        ],
        opcion_correcta_index: 0,
        retroalimentacion: '¡Fantástica deducción! Los ríos selváticos tienen raíces sumergidas que exigen gran flexibilidad.',
      },
      {
        tipo: 'global',
        enunciado: '¿Cuál es el propósito comunicativo principal de este texto divulgativo?',
        opciones: [
          'Narrar leyendas mitológicas fantásticas sobre seres misteriosos que pueblan los grandes ríos tropicales',
          'Informar sobre las adaptaciones únicas de los delfines rosados y alertar sobre la necesidad de proteger su hábitat',
          'Promocionar expediciones turísticas comerciales y vender billetes para cruceros acuáticos por el Amazonas',
          'Describir técnicas deportivas de natación sincronizada y consejos de buceo profesional para biólogos marinos',
        ],
        opcion_correcta_index: 1,
        retroalimentacion: '¡Exacto! El texto combina divulgación científica sobre sus adaptaciones con una llamada ecológica a proteger el Amazonas.',
      },
    ],
  },
];

export const ALUMNOS_DEMO: AlumnoDemo[] = [
  {
    id: 'demo_lucas',
    nombre: 'Lucas Mateo',
    curso: '2º Primaria',
    edad: 7,
    textoId: 'texto_2_primaria',
    simulacionTipo: 'dificultades_trabadas',
    descripcionPerfil: 'Lucas tiene 7 años. Vacila en consonantes trabadas (br, dr, cr) y confunde de vez en cuando la b con la d.',
    transcripcionObservada:
      'En lo alto de una montaña... bir-llante vivía... Duno... no, Bruno, un dagón pequeño que tenía miedo a la... oscu-ri-dad. Cada noche encendía una antorcha de chispas... plateadas para leer sus cuentos preferidos. Una tarde encontró un frasco de... cris-tal transparente lleno de luciérnagas... traviesas. Bruno sonrió aliviado: ¡al fin... podrá... podría dormir sin... temor... alguno!',
    duracionEstimadaSegundos: 62,
    respuestaOralAlumno: 'Bruno tenía mucho miedo a la noche oscura y encontró un bote con luciérnagas que daban luz.',
  },
  {
    id: 'demo_sofia',
    nombre: 'Sofía Navarro',
    curso: '3º Primaria',
    edad: 8,
    textoId: 'texto_3_primaria',
    simulacionTipo: 'fluida_excelente',
    descripcionPerfil: 'Sofía tiene 8 años. Lectura natural, prosodia viva, modula con expresividad las preguntas y respeta todas las comas.',
    transcripcionObservada:
      'Clara descubrió una vieja caja de madera debajo de la alfombra de su habitación. Tenía tres cerraduras pequeñas y una nota que decía: ¿Serás capaz de resolver el acertijo del viejo capitán? Para abrir la primera puerta debía contar las estrellas de la ventana; para la segunda, encontrar una pluma azul en el desván. ¿Dónde estaría la tercera llave mágica? Clara respiró hondo, tomó su linterna y empezó la gran aventura con entusiasmo.',
    duracionEstimadaSegundos: 48,
    respuestaOralAlumno: 'Clara debía contar las estrellas que se veían por la ventana y luego buscar una pluma azul en el desván de arriba.',
  },
  {
    id: 'demo_martin',
    nombre: 'Martín Vega',
    curso: '1º Primaria',
    edad: 6,
    textoId: 'texto_1_primaria',
    simulacionTipo: 'silabeo_vacilaciones',
    descripcionPerfil: 'Martín está en 1º de Primaria. Lectura silábica inicial, omite alguna palabra corta y titubea en palabras largas.',
    transcripcionObservada:
      'Mi-ko es un gato... blanco de cola larga. Un día de... pri-ma-ve-ra... vio una mariposa amarilla que volaba... flores del jardín. Miko saltó muy... alto para ju-gar con ella, pero mariposa subió hasta rama de un pino verde. Gato se quedó sentado maullando.',
    duracionEstimadaSegundos: 55,
    respuestaOralAlumno: 'La mariposa era amarilla y se escapó volando al pino.',
  },
];
