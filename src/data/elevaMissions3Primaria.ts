import { ActividadEleva } from '../types/assessment';
import { normalizeWord, tokenizeTextWords } from '../hooks/useSpeechLexicalDetector';

export interface RadarObjetivoItem {
  id: string;
  word: string;
  acceptedVariants?: string[];
  categoria: string;
  pista: string;
}

export interface RadarLexicoMission {
  id: string;
  numeroActividad: number;
  curso: string;
  titulo: string;
  misionRadar: string;
  teoriaAplicada: string;
  nivelDificultad: 'Iniciación' | 'Afianzamiento' | 'Consolidación' | 'Avanzado';
  obraReferencia?: string;
  lineas: string[];
  objetivos: RadarObjetivoItem[];
}

export interface AlquimiaIngrediente {
  id: string;
  slotIndex: 0 | 1 | 2;
  etiquetaPista: string;
  categoriaMorfologica: string;
  palabraEnTexto: string;
  acceptedVariants?: string[];
  explicacion: string;
}

export interface AlquimiaEstrofa {
  id: string;
  numeroEstrofa: number;
  tituloEstrofa: string;
  nombrePocion: string;
  colorPocion: string;
  lineas: string[];
  ingredientes: AlquimiaIngrediente[];
}

export interface AlquimiaLexicaMission {
  id: string;
  numeroActividad: number;
  curso: string;
  titulo: string;
  misionAlquimia: string;
  teoriaAplicada: string;
  nivelDificultad: 'Iniciación' | 'Afianzamiento' | 'Consolidación' | 'Avanzado';
  obraReferencia?: string;
  estrofas: AlquimiaEstrofa[];
}

// ============================================================================
// BATERÍA CALIBRADA PARA 3.º DE PRIMARIA (8-9 AÑOS) — RADAR LÉXICO (80-110 pal.)
// ============================================================================
export const RADAR_MISSIONS_3_PRIMARIA: RadarLexicoMission[] = [
  {
    id: 'el_3p_radar_1',
    numeroActividad: 1,
    curso: '3º Primaria',
    titulo: 'La expedición al bosque de los ecos',
    misionRadar:
      'Detecta todos los sustantivos colectivos y palabras esdrújulas mientras lees la historia',
    teoriaAplicada: 'Rastreo visual selectivo y reconocimiento automático de esdrújulas y colectivos',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Aventuras de Exploradores 3.º',
    lineas: [
      'Aquel sábado por la mañana, un relámpago iluminó el cielo gris antes de nuestra excursión.',
      'Lucía ajustó su brújula dorada mientras entrábamos juntos en una espesa arboleda llena de niebla.',
      'De pronto, un zumbido suave anunció el paso rápido de un enjambre que volaba hacia las flores.',
      'Nuestro guía sonrió y dijo que aquel sendero guardaba un secreto mágico entre musgos y piedras.',
      'Al llegar al claro del río, una bandada de pájaros azules cantó con fuerza.',
      'Todos escuchamos nuestro propio eco rebotar feliz por el valle entero.',
    ],
    objetivos: [
      {
        id: 'rad_1_1',
        word: 'relámpago',
        acceptedVariants: ['relampago'],
        categoria: 'Palabra esdrújula',
        pista: 'Destello luminoso en el cielo durante una tormenta.',
      },
      {
        id: 'rad_1_2',
        word: 'brújula',
        acceptedVariants: ['brujula'],
        categoria: 'Palabra esdrújula',
        pista: 'Instrumento con aguja imantada que señala el norte.',
      },
      {
        id: 'rad_1_3',
        word: 'arboleda',
        categoria: 'Sustantivo colectivo',
        pista: 'Conjunto numeroso de árboles en un lugar.',
      },
      {
        id: 'rad_1_4',
        word: 'enjambre',
        categoria: 'Sustantivo colectivo',
        pista: 'Grupo numeroso de abejas que vuelan juntas.',
      },
      {
        id: 'rad_1_5',
        word: 'mágico',
        acceptedVariants: ['magico'],
        categoria: 'Palabra esdrújula',
        pista: 'Adjetivo que describe algo encantado o sorprendente.',
      },
      {
        id: 'rad_1_6',
        word: 'pájaros',
        acceptedVariants: ['pajaros'],
        categoria: 'Palabra esdrújula',
        pista: 'Aves pequeñas que cantan en el claro del río.',
      },
    ],
  },
  {
    id: 'el_3p_radar_2',
    numeroActividad: 2,
    curso: '3º Primaria',
    titulo: 'El faro de la isla brumosa',
    misionRadar:
      'Captura mientras lees los nombres de instrumentos marinos y palabras con sílabas trabadas',
    teoriaAplicada: 'Decodificación ágil de grupos consonánticos y vocabulario marino',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Relatos del Atlántico',
    lineas: [
      'Desde lo alto del acantilado, el viejo faro giraba su brillante linterna sobre el océano.',
      'Mateo observaba la costa con su catalejo mientras la brisa marina movía las velas del puerto.',
      'Entre las olas saltaba un pequeño cardumen de peces plateados buscando refugio.',
      'En la cubierta de madera, el timón giró despacio para esquivar una roca blanca.',
      'El capitán anotó el rumbo exacto en su cuaderno y tocó la campana de bronce.',
      'Una estrella luminosa apareció en el horizonte y guió el regreso seguro del barco.',
    ],
    objetivos: [
      {
        id: 'rad_2_1',
        word: 'brillante',
        categoria: 'Trabada br-',
        pista: 'Adjetivo de la luz de la linterna del faro.',
      },
      {
        id: 'rad_2_2',
        word: 'océano',
        acceptedVariants: ['oceano'],
        categoria: 'Palabra esdrújula',
        pista: 'Gran extensión de agua salada.',
      },
      {
        id: 'rad_2_3',
        word: 'catalejo',
        categoria: 'Instrumento marino',
        pista: 'Tubo óptico para mirar objetos lejanos en el mar.',
      },
      {
        id: 'rad_2_4',
        word: 'cardumen',
        categoria: 'Sustantivo colectivo',
        pista: 'Conjunto grande de peces que nadan juntos.',
      },
      {
        id: 'rad_2_5',
        word: 'timón',
        acceptedVariants: ['timon'],
        categoria: 'Instrumento marino',
        pista: 'Pieza con la que se dirige la dirección del barco.',
      },
      {
        id: 'rad_2_6',
        word: 'estrella',
        categoria: 'Trabada tr-',
        pista: 'Astro brillante en el cielo nocturno.',
      },
    ],
  },
  {
    id: 'el_3p_radar_3',
    numeroActividad: 3,
    curso: '3º Primaria',
    titulo: 'La biblioteca del relojero',
    misionRadar:
      'Rastrea al leer en voz alta las palabras relacionadas con el tiempo y los sonidos',
    teoriaAplicada: 'Atención selectiva semántica y automatización de vocabulario cultural',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Cuentos del Taller Antiguo',
    lineas: [
      'En el centro del barrio antiguo vivía un relojero capaz de reparar cualquier péndulo dormido.',
      'Su tienda olía a madera vieja, aceite limpio y libros de historias fantásticas.',
      'Cada mediodía, decenas de relojes tocaban una melodía alegre al mismo segundo.',
      'Clara ayudaba a ordenar los engranajes dorados sobre un tapete de terciopelo azul.',
      'De repente, una pequeña cápsula escondida detrás de un estante empezó a sonar con un tic tac.',
      'Dentro encontraron una carta escrita hace un siglo con tinta violeta y letra muy clara.',
    ],
    objetivos: [
      {
        id: 'rad_3_1',
        word: 'relojero',
        categoria: 'Oficio del tiempo',
        pista: 'Persona que fabrica o arregla relojes.',
      },
      {
        id: 'rad_3_2',
        word: 'péndulo',
        acceptedVariants: ['pendulo'],
        categoria: 'Esdrújula / Pieza',
        pista: 'Varilla que oscila en los relojes antiguos.',
      },
      {
        id: 'rad_3_3',
        word: 'mediodía',
        acceptedVariants: ['mediodia'],
        categoria: 'Momento del día',
        pista: 'Hora central del día, las doce en punto.',
      },
      {
        id: 'rad_3_4',
        word: 'melodía',
        acceptedVariants: ['melodia'],
        categoria: 'Sonido musical',
        pista: 'Sucesión agradable de notas musicales.',
      },
      {
        id: 'rad_3_5',
        word: 'cápsula',
        acceptedVariants: ['capsula'],
        categoria: 'Palabra esdrújula',
        pista: 'Estuche cerrado donde se guardaba la carta.',
      },
      {
        id: 'rad_3_6',
        word: 'siglo',
        categoria: 'Medida de tiempo',
        pista: 'Periodo equivalente a cien años.',
      },
    ],
  },
  {
    id: 'el_3p_radar_4',
    numeroActividad: 4,
    curso: '3º Primaria',
    titulo: 'El tren de las nubes doradas',
    misionRadar:
      'Escanea con la voz todos los adjetivos calificativos brillantes del paisaje',
    teoriaAplicada: 'Identificación contextual de adjetivos descriptivos durante lectura fluida',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Viajes Imaginarios 3.º',
    lineas: [
      'La locomotora roja soltó una nube espesa de vapor blanco al salir de la estación.',
      'Por la ventanilla amplia veíamos montañas altísimas cubiertas por un manto suave de nieve.',
      'El revisor repartía billetes azules mientras el tren cruzaba un puente largo sobre el valle.',
      'Más adelante, un arcoíris gigantesco unía dos colinas verdes tras la lluvia de primavera.',
      'Los pasajeros aplaudieron contentos cuando el sol dorado pintó las nubes del atardecer.',
      'Aquel viaje tranquilo dejó un recuerdo inolvidable en toda la clase.',
    ],
    objetivos: [
      {
        id: 'rad_4_1',
        word: 'espesa',
        categoria: 'Adjetivo',
        pista: 'Describe cómo era la nube de vapor.',
      },
      {
        id: 'rad_4_2',
        word: 'altísimas',
        acceptedVariants: ['altisimas'],
        categoria: 'Adjetivo superlativo',
        pista: 'Indica que las montañas eran muy altas.',
      },
      {
        id: 'rad_4_3',
        word: 'suave',
        categoria: 'Adjetivo',
        pista: 'Cualidad del manto de nieve.',
      },
      {
        id: 'rad_4_4',
        word: 'gigantesco',
        categoria: 'Adjetivo',
        pista: 'Tamaño enorme del arcoíris.',
      },
      {
        id: 'rad_4_5',
        word: 'dorado',
        categoria: 'Adjetivo de color',
        pista: 'Color brillante del sol al atardecer.',
      },
      {
        id: 'rad_4_6',
        word: 'inolvidable',
        categoria: 'Adjetivo',
        pista: 'Recuerdo tan bonito que nunca se olvida.',
      },
    ],
  },
  {
    id: 'el_3p_radar_5',
    numeroActividad: 5,
    curso: '3º Primaria',
    titulo: 'El jardín de las luciérnagas',
    misionRadar:
      'Detecta en tu lectura palabras con sílabas suaves y nombres propios de la naturaleza',
    teoriaAplicada: 'Fluidez prosódica y rastreo ortográfico de dígrafos y esdrújulas',
    nivelDificultad: 'Avanzado',
    obraReferencia: 'Fábulas Nocturnas',
    lineas: [
      'Cuando caía la noche serena, cientos de luciérnagas encendían sus farolillos en el jardín.',
      'Sofía caminaba descalza por la hierba húmeda sin hacer el menor ruido.',
      'Quería observar cómo una pequeña oruga tejía su capullo junto a la fuente de piedra.',
      'El murmullo del agua acompañaba el vuelo silencioso de las mariposas nocturnas.',
      'De pronto, un búho curioso abrió sus grandes ojos amarillos desde lo alto del nogal.',
      'El jardín entero parecía un teatro tranquilo iluminado por chispas de luz natural.',
    ],
    objetivos: [
      {
        id: 'rad_5_1',
        word: 'luciérnagas',
        acceptedVariants: ['luciernagas'],
        categoria: 'Palabra esdrújula',
        pista: 'Insectos que brillan por la noche.',
      },
      {
        id: 'rad_5_2',
        word: 'húmeda',
        acceptedVariants: ['humeda'],
        categoria: 'Palabra esdrújula',
        pista: 'Con un poco de agua o rocío.',
      },
      {
        id: 'rad_5_3',
        word: 'oruga',
        categoria: 'Insecto',
        pista: 'Pequeño animal que teje su capullo.',
      },
      {
        id: 'rad_5_4',
        word: 'murmullo',
        categoria: 'Sonido suave',
        pista: 'Ruido continuo y blando del agua.',
      },
      {
        id: 'rad_5_5',
        word: 'mariposas',
        categoria: 'Insecto',
        pista: 'Vuelan silenciosas entre flores.',
      },
      {
        id: 'rad_5_6',
        word: 'chispas',
        categoria: 'Luz breve',
        pista: 'Pequeños destellos luminosos.',
      },
    ],
  },
  {
    id: 'el_3p_radar_6',
    numeroActividad: 6,
    curso: '3º Primaria',
    titulo: 'La carrera de los globos azules',
    misionRadar:
      'Captura todos los verbos en pasado que impulsan la aventura aérea',
    teoriaAplicada: 'Reconocimiento morfológico de pretérito perfecto simple en lectura oral',
    nivelDificultad: 'Avanzado',
    obraReferencia: 'Festival de Primavera',
    lineas: [
      'Al sonar el silbato inicial, siete globos enormes despegaron lentamente desde el prado verde.',
      'El viento favorable empujó nuestras cestas por encima de los tejados rojos del pueblo.',
      'Desde la altura divisamos caminos estrechos que parecían cintas dibujadas en el mapa.',
      'Mi compañero soltó un poco de lastre para subir por encima de una nube gris.',
      'Durante veinte minutos navegamos en calma admirando el paisaje desde las alturas.',
      'Finalmente, todos aterrizamos suavemente junto al lago entre aplausos y risas.',
    ],
    objetivos: [
      {
        id: 'rad_6_1',
        word: 'despegaron',
        categoria: 'Verbo en pasado',
        pista: 'Acción de elevarse los globos del suelo.',
      },
      {
        id: 'rad_6_2',
        word: 'empujó',
        acceptedVariants: ['empujo'],
        categoria: 'Verbo en pasado',
        pista: 'Lo que hizo el viento con las cestas.',
      },
      {
        id: 'rad_6_3',
        word: 'divisamos',
        categoria: 'Verbo en pasado',
        pista: 'Sinónimo de vimos desde lejos.',
      },
      {
        id: 'rad_6_4',
        word: 'soltó',
        acceptedVariants: ['solto'],
        categoria: 'Verbo en pasado',
        pista: 'Dejar caer lastre para subir.',
      },
      {
        id: 'rad_6_5',
        word: 'navegamos',
        categoria: 'Verbo en pasado',
        pista: 'Viajar por el aire en calma.',
      },
      {
        id: 'rad_6_6',
        word: 'aterrizamos',
        categoria: 'Verbo en pasado',
        pista: 'Volver a posarse en tierra firme.',
      },
    ],
  },
];

// ============================================================================
// BATERÍA CALIBRADA PARA 3.º DE PRIMARIA (8-9 AÑOS) — ALQUIMIA LÉXICA
// ============================================================================
export const ALQUIMIA_MISSIONS_3_PRIMARIA: AlquimiaLexicaMission[] = [
  {
    id: 'el_3p_alq_1',
    numeroActividad: 1,
    curso: '3º Primaria',
    titulo: 'El laboratorio del profesor Chispas',
    misionAlquimia:
      'Lee en voz alta para reunir los 3 ingredientes de cada poción y desbloquear el siguiente experimento',
    teoriaAplicada: 'Conciencia morfológica, familias léxicas, antónimos y tiempos verbales',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Taller de Inventos 3.º',
    estrofas: [
      {
        id: 'alq_1_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: El frasco del brillo marino',
        nombrePocion: 'Elixir de Luz Atlántica',
        colorPocion: 'from-violet-600 to-cyan-500',
        lineas: [
          'En su taller luminoso, el profesor Chispas guardaba mapas antiguos de todo el planeta.',
          'Un viejo marinero le regaló una caracola azul que brillaba cuando caía la tarde.',
          'Al mezclar tres gotas de rocío, el inventor descubrió una fórmula secreta de colores.',
        ],
        ingredientes: [
          {
            id: 'alq_1_i1',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un antónimo de 'oscuro'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'luminoso',
            explicacion: '«Luminoso» significa lleno de luz, justo lo contrario de oscuro.',
          },
          {
            id: 'alq_1_i2',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Una palabra derivada de 'mar'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'marinero',
            explicacion: '«Marinero» pertenece a la familia léxica de mar (marino, marea, marinero).',
          },
          {
            id: 'alq_1_i3',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Un verbo en pasado',
            categoriaMorfologica: 'Tiempo verbal (Pasado)',
            palabraEnTexto: 'descubrió',
            acceptedVariants: ['descubrio'],
            explicacion: '«Descubrió» indica una acción terminada en el pasado.',
          },
        ],
      },
      {
        id: 'alq_1_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: La fórmula de los cristales',
        nombrePocion: 'Poción de Cristal Dorado',
        colorPocion: 'from-amber-500 to-fuchsia-600',
        lineas: [
          'El humo dorado subió por la chimenea y dibujó un pequeño puente sobre los libros.',
          'Su ayudante cerró la ventanilla para proteger las flores del jardín cercano.',
          'Ambos sonrieron felices porque aquel experimento funcionó con precisión asombrosa.',
        ],
        ingredientes: [
          {
            id: 'alq_1_i4',
            slotIndex: 0,
            etiquetaPista: 'Ingrediente 1: Un diminutivo con -illa',
            categoriaMorfologica: 'Sufijo diminutivo',
            palabraEnTexto: 'ventanilla',
            explicacion: '«Ventanilla» es un diminutivo formado a partir de ventana.',
          },
          {
            id: 'alq_1_i5',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un sinónimo de 'alegres'",
            categoriaMorfologica: 'Sinónimo contextual',
            palabraEnTexto: 'felices',
            explicacion: '«Felices» y alegres comparten un significado muy parecido.',
          },
          {
            id: 'alq_1_i6',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Un sustantivo colectivo o plural de flor',
            categoriaMorfologica: 'Morfología de número',
            palabraEnTexto: 'flores',
            explicacion: '«Flores» es el plural de flor, formado añadiendo -es.',
          },
        ],
      },
    ],
  },
  {
    id: 'el_3p_alq_2',
    numeroActividad: 2,
    curso: '3º Primaria',
    titulo: 'La panadería de las palabras dulces',
    misionAlquimia:
      'Fusiona en el caldero palabras derivadas, prefijos y sinónimos mientras lees la receta',
    teoriaAplicada: 'Derivación por sufijos (-ero, -ito) y oposición semántica',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Recetario Mágico de Primaria',
    estrofas: [
      {
        id: 'alq_2_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: Masa de sol y harina',
        nombrePocion: 'Poción de Pan Tibio',
        colorPocion: 'from-amber-500 to-orange-600',
        lineas: [
          'Cada madrugada, el panadero amasaba bollos tiernos con aroma a canela y limón.',
          'En un cuenco gigantesco batía huevos frescos antes de encender el horno de ladrillo.',
          'La pequeña gatita miraba desde un rincón esperando probar algún trocito caliente.',
        ],
        ingredientes: [
          {
            id: 'alq_2_i1',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Palabra derivada de 'pan'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'panadero',
            explicacion: '«Panadero» se forma añadiendo el sufijo de oficio -ero a pan.',
          },
          {
            id: 'alq_2_i2',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un antónimo de 'duros'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'tiernos',
            explicacion: 'Lo contrario de bollos duros son bollos tiernos y esponjosos.',
          },
          {
            id: 'alq_2_i3',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un diminutivo de 'trozo'",
            categoriaMorfologica: 'Sufijo diminutivo',
            palabraEnTexto: 'trocito',
            explicacion: '«Trocito» indica un trozo pequeño (con cambio ortográfico z → c).',
          },
        ],
      },
      {
        id: 'alq_2_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: El aroma del barrio',
        nombrePocion: 'Esencia de Canela Dulce',
        colorPocion: 'from-rose-500 to-purple-600',
        lineas: [
          'Cuando abrió el escaparate, los vecinos llegaron contentos siguiendo aquel olor delicioso.',
          'Nadie pudo resistirse al bizcocho esponjoso cubierto con azúcar dorado y almendras.',
          'Al terminar la mañana, la bandeja quedó vacía y todos agradecieron su trabajo.',
        ],
        ingredientes: [
          {
            id: 'alq_2_i4',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un sinónimo de 'sabroso'",
            categoriaMorfologica: 'Sinónimo contextual',
            palabraEnTexto: 'delicioso',
            explicacion: '«Delicioso» describe algo muy sabroso y agradable.',
          },
          {
            id: 'alq_2_i5',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un antónimo de 'llena'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'vacía',
            acceptedVariants: ['vacia'],
            explicacion: 'Lo opuesto a una bandeja llena es una bandeja vacía.',
          },
          {
            id: 'alq_2_i6',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Un verbo en pasado en plural',
            categoriaMorfologica: 'Verbo en pasado',
            palabraEnTexto: 'llegaron',
            explicacion: '«Llegaron» expresa la acción realizada por los vecinos en el pasado.',
          },
        ],
      },
    ],
  },
  {
    id: 'el_3p_alq_3',
    numeroActividad: 3,
    curso: '3º Primaria',
    titulo: 'El invernadero del botánico curioso',
    misionAlquimia:
      'Captura en voz alta prefijos, palabras derivadas y antónimos del jardín botánico',
    teoriaAplicada: 'Prefijos de negación (des-, in-), familia léxica y precisión semántica',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Cuadernos de Botánica',
    estrofas: [
      {
        id: 'alq_3_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: Semillas bajo cristal',
        nombrePocion: 'Savia Verde de Primavera',
        colorPocion: 'from-emerald-500 to-teal-600',
        lineas: [
          'El joven jardinero regaba cada mañana las macetas verdes de su invernadero soleado.',
          'Ayer desenterró una raíz extraña que parecía dormir bajo la tierra húmeda.',
          'Con mucha paciencia limpió sus hojas delicadas usando un pincel invisible al ojo.',
        ],
        ingredientes: [
          {
            id: 'alq_3_i1',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Palabra derivada de 'jardín'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'jardinero',
            explicacion: '«Jardinero» proviene de jardín más el sufijo -ero.',
          },
          {
            id: 'alq_3_i2',
            slotIndex: 1,
            etiquetaPista: 'Ingrediente 2: Palabra con prefijo des-',
            categoriaMorfologica: 'Prefijo de acción inversa',
            palabraEnTexto: 'desenterró',
            acceptedVariants: ['desenterro'],
            explicacion: 'El prefijo des- indica la acción contraria a enterrar.',
          },
          {
            id: 'alq_3_i3',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Palabra con prefijo in-',
            categoriaMorfologica: 'Prefijo de negación',
            palabraEnTexto: 'invisible',
            explicacion: 'El prefijo in- significa «no»: que no se puede ver.',
          },
        ],
      },
      {
        id: 'alq_3_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: El capullo florece',
        nombrePocion: 'Néctar de Flor Real',
        colorPocion: 'from-teal-500 to-sky-600',
        lineas: [
          'Al recibir el calor del mediodía, un capullo violeta se abrió con lentitud.',
          'Su aroma perfumado atrajo pronto a dos abejas trabajadoras desde el patio exterior.',
          'El botánico escribió todo en su cuaderno para recordar aquel milagro natural.',
        ],
        ingredientes: [
          {
            id: 'alq_3_i4',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un antónimo de 'rapidez'",
            categoriaMorfologica: 'Antónimo',
            palabraEnTexto: 'lentitud',
            explicacion: '«Lentitud» expresa lo contrario de rapidez o prisa.',
          },
          {
            id: 'alq_3_i5',
            slotIndex: 1,
            etiquetaPista: 'Ingrediente 2: Un adjetivo terminado en -oras',
            categoriaMorfologica: 'Adjetivo calificativo',
            palabraEnTexto: 'trabajadoras',
            explicacion: '«Trabajadoras» describe la cualidad de las dos abejas.',
          },
          {
            id: 'alq_3_i6',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Un verbo en pasado',
            categoriaMorfologica: 'Verbo en pasado',
            palabraEnTexto: 'escribió',
            acceptedVariants: ['escribio'],
            explicacion: '«Escribió» señala lo que hizo el botánico en el cuaderno.',
          },
        ],
      },
    ],
  },
  {
    id: 'el_3p_alq_4',
    numeroActividad: 4,
    curso: '3º Primaria',
    titulo: 'El taller del zapatero violinista',
    misionAlquimia:
      'Extrae con tu lectura palabras compuestas, familias léxicas y antónimos',
    teoriaAplicada: 'Composición léxica y reconocimiento de sufijos',
    nivelDificultad: 'Consolidación',
    obraReferencia: 'Cuentos de la Plaza Mayor',
    estrofas: [
      {
        id: 'alq_4_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: Botas con música',
        nombrePocion: 'Armonía de Cuero y Madera',
        colorPocion: 'from-indigo-600 to-purple-600',
        lineas: [
          'Junto a la fuente de piedra, el zapatero cosía botas brillantes al ritmo de un violín.',
          'En un rincón ordenado guardaba un paraguas rojo para los días grises de lluvia.',
          'Su música alegre animaba incluso al vecino más serio de toda la calle.',
        ],
        ingredientes: [
          {
            id: 'alq_4_i1',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Palabra derivada de 'zapato'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'zapatero',
            explicacion: '«Zapatero» es el oficio derivado de zapato.',
          },
          {
            id: 'alq_4_i2',
            slotIndex: 1,
            etiquetaPista: 'Ingrediente 2: Una palabra compuesta',
            categoriaMorfologica: 'Palabra compuesta',
            palabraEnTexto: 'paraguas',
            explicacion: '«Paraguas» une dos palabras simples: para + aguas.',
          },
          {
            id: 'alq_4_i3',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un antónimo de 'triste'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'alegre',
            explicacion: '«Alegre» expresa el sentimiento opuesto a triste.',
          },
        ],
      },
      {
        id: 'alq_4_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: El concierto de la tarde',
        nombrePocion: 'Melodía Nocturna',
        colorPocion: 'from-purple-600 to-pink-600',
        lineas: [
          'Cuando terminaba su jornada, tocaba notas suaves bajo una farola dorada.',
          'Los niños del barrio aplaudían encantados formando un corro frente al portal.',
          'Al final regalaba silbatos de madera para que todos inventaran canciones nuevas.',
        ],
        ingredientes: [
          {
            id: 'alq_4_i4',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un antónimo de 'ásperas' o 'fuertes'",
            categoriaMorfologica: 'Antónimo',
            palabraEnTexto: 'suaves',
            explicacion: 'Unas notas suaves suenan dulces y delicadas.',
          },
          {
            id: 'alq_4_i5',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un sinónimo de 'maravillados'",
            categoriaMorfologica: 'Sinónimo contextual',
            palabraEnTexto: 'encantados',
            explicacion: 'Estar encantados significa disfrutar muchísimo algo.',
          },
          {
            id: 'alq_4_i6',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un antónimo de 'antiguas'",
            categoriaMorfologica: 'Antónimo',
            palabraEnTexto: 'nuevas',
            explicacion: 'Lo contrario de canciones antiguas son canciones nuevas.',
          },
        ],
      },
    ],
  },
  {
    id: 'el_3p_alq_5',
    numeroActividad: 5,
    curso: '3º Primaria',
    titulo: 'La librería de los libros voladores',
    misionAlquimia:
      'Captura aumentativos, antónimos y familias léxicas en tu lectura expresiva',
    teoriaAplicada: 'Morfología apreciativa y sinonimia narrativa',
    nivelDificultad: 'Avanzado',
    obraReferencia: 'Crónicas de Papel',
    estrofas: [
      {
        id: 'alq_5_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: Estanterías mágicas',
        nombrePocion: 'Tinta de Alas Blancas',
        colorPocion: 'from-sky-600 to-indigo-700',
        lineas: [
          'En aquella librería antigua, un enorme librote azul agitaba sus páginas como alas.',
          'El librero sonreía orgulloso porque cada tomo buscaba a su lector ideal.',
          'Cierta tarde silenciosa, una historia de piratas aterrizó suavemente sobre mi mochila.',
        ],
        ingredientes: [
          {
            id: 'alq_5_i1',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un aumentativo de 'libro'",
            categoriaMorfologica: 'Sufijo aumentativo',
            palabraEnTexto: 'librote',
            explicacion: 'El sufijo -ote indica un libro muy grande.',
          },
          {
            id: 'alq_5_i2',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un oficio derivado de 'libro'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'librero',
            explicacion: '«Librero» es la persona que cuida o vende libros.',
          },
          {
            id: 'alq_5_i3',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un antónimo de 'ruidosa'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'silenciosa',
            explicacion: 'Lo contrario de una tarde ruidosa es una tarde silenciosa.',
          },
        ],
      },
      {
        id: 'alq_5_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: Viaje entre capítulos',
        nombrePocion: 'Brisa de Aventura',
        colorPocion: 'from-indigo-600 to-violet-700',
        lineas: [
          'Abrí la cubierta dorada y descubrí un mapa misterioso dibujado entre las letras.',
          'Sus dibujos cobraban vida rápida mientras avanzaba por el primer capítulo.',
          'Salí de allí emocionado sabiendo que leer siempre abre puertas imposibles.',
        ],
        ingredientes: [
          {
            id: 'alq_5_i4',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Un sinónimo de 'tapa' o 'portada'",
            categoriaMorfologica: 'Sinónimo',
            palabraEnTexto: 'cubierta',
            explicacion: 'La cubierta es la parte exterior que protege el libro.',
          },
          {
            id: 'alq_5_i5',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un antónimo de 'lenta'",
            categoriaMorfologica: 'Antónimo',
            palabraEnTexto: 'rápida',
            acceptedVariants: ['rapida'],
            explicacion: '«Rápida» indica lo contrario de lenta.',
          },
          {
            id: 'alq_5_i6',
            slotIndex: 2,
            etiquetaPista: 'Ingrediente 3: Palabra con prefijo im-',
            categoriaMorfologica: 'Prefijo de negación',
            palabraEnTexto: 'imposibles',
            explicacion: 'El prefijo im- (variante de in- ante p) indica que no es posible.',
          },
        ],
      },
    ],
  },
  {
    id: 'el_3p_alq_6',
    numeroActividad: 6,
    curso: '3º Primaria',
    titulo: 'La observadora de estrellas fugaces',
    misionAlquimia:
      'Reúne en voz alta sinónimos, verbos en pasado y palabras derivadas del cielo',
    teoriaAplicada: 'Integración morfológica y semántica en textos científicos narrativos',
    nivelDificultad: 'Avanzado',
    obraReferencia: 'Atlas Nocturno Escolar',
    estrofas: [
      {
        id: 'alq_6_e1',
        numeroEstrofa: 1,
        tituloEstrofa: 'Estrofa 1: En la azotea tranquila',
        nombrePocion: 'Polvo de Cometa',
        colorPocion: 'from-blue-600 to-violet-700',
        lineas: [
          'Elena subió a la azotea con un telescopio plateado y una manta calentita.',
          'El cielo despejado mostraba miles de puntos brillantes sobre la ciudad dormida.',
          'De repente, una estrella fugaz cruzó veloz dejando una estela de polvo blanco.',
        ],
        ingredientes: [
          {
            id: 'alq_6_i1',
            slotIndex: 0,
            etiquetaPista: 'Ingrediente 1: Un verbo en pasado',
            categoriaMorfologica: 'Verbo en pasado',
            palabraEnTexto: 'subió',
            acceptedVariants: ['subio'],
            explicacion: '«Subió» expresa la acción pasada de ir arriba.',
          },
          {
            id: 'alq_6_i2',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Un antónimo de 'nublado'",
            categoriaMorfologica: 'Antónimo contextual',
            palabraEnTexto: 'despejado',
            explicacion: 'Un cielo despejado no tiene nubes que lo tapen.',
          },
          {
            id: 'alq_6_i3',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un sinónimo de 'rápida'",
            categoriaMorfologica: 'Sinónimo contextual',
            palabraEnTexto: 'veloz',
            explicacion: '«Veloz» significa muy rápida en su movimiento.',
          },
        ],
      },
      {
        id: 'alq_6_e2',
        numeroEstrofa: 2,
        tituloEstrofa: 'Estrofa 2: El dibujo lunar',
        nombrePocion: 'Luz Lunar Serena',
        colorPocion: 'from-cyan-600 to-indigo-700',
        lineas: [
          'En su cuaderno espacial dibujó los cráteres redondos de la luna llena.',
          'Anotó la hora exacta y guardó aquel recuerdo bajo una cubierta lunar.',
          'Después bajó despacio sintiendo una inmensa curiosidad por descubrir nuevos planetas.',
        ],
        ingredientes: [
          {
            id: 'alq_6_i4',
            slotIndex: 0,
            etiquetaPista: "Ingrediente 1: Palabra derivada de 'espacio'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'espacial',
            explicacion: '«Espacial» deriva del sustantivo espacio.',
          },
          {
            id: 'alq_6_i5',
            slotIndex: 1,
            etiquetaPista: "Ingrediente 2: Adjetivo derivado de 'luna'",
            categoriaMorfologica: 'Familia de palabras',
            palabraEnTexto: 'lunar',
            explicacion: '«Lunar» pertenece a la familia de luna.',
          },
          {
            id: 'alq_6_i6',
            slotIndex: 2,
            etiquetaPista: "Ingrediente 3: Un sinónimo de 'enorme'",
            categoriaMorfologica: 'Sinónimo contextual',
            palabraEnTexto: 'inmensa',
            explicacion: '«Inmensa» indica algo muy grande o profundo.',
          },
        ],
      },
    ],
  },
];

// ============================================================================
// ADAPTADOR UNIVERSAL PARA TODOS LOS CURSOS (1.º A 6.º PRIMARIA)
// ============================================================================
export function adaptLegacyActivityToRadarMission(
  act: ActividadEleva,
  index: number
): RadarLexicoMission {
  const huecos = act.textoConHuecos || [];
  const lineas = huecos.map(
    (h) => `${h.segmentoInicial} ${h.palabraCorrecta} ${h.segmentoContinuacion}`.replace(/\s+/g, ' ').trim()
  );

  const objetivos: RadarObjetivoItem[] = huecos.map((h, i) => ({
    id: `${act.id}_obj_${i}`,
    word: h.palabraCorrecta,
    acceptedVariants: [normalizeWord(h.palabraCorrecta, { tolerarTildes: true })],
    categoria: 'Palabra clave contextual',
    pista: `Palabra que completa con sentido la línea ${i + 1}.`,
  }));

  return {
    id: act.id,
    numeroActividad: act.numeroActividad || index + 1,
    curso: act.curso,
    titulo: act.titulo,
    misionRadar: `Lee en voz alta la historia y captura con tu voz las ${objetivos.length} palabras clave de sentido contextual`,
    teoriaAplicada: 'Rastreo visual y predicción léxica en lectura oral fluida',
    nivelDificultad: act.nivelDificultad || 'Consolidación',
    obraReferencia: act.obraReferencia,
    lineas: lineas.length > 0 ? lineas : [act.titulo],
    objetivos,
  };
}

export function adaptLegacyActivityToAlquimiaMission(
  act: ActividadEleva,
  index: number
): AlquimiaLexicaMission {
  const sust = act.textoParaSustitucion;
  const textoBase = sust?.textoCompleto || act.titulo;
  const marcadas = sust?.palabrasMarcadas || [];

  // Dividimos el texto en bloques para la estrofa alquímica y transformamos palabras marcadas
  // sustituyendo o resaltando en contexto para su detección oral directa.
  const ingredientes: AlquimiaIngrediente[] = marcadas.slice(0, 3).map((m, idx) => ({
    id: `${act.id}_ing_${idx}`,
    slotIndex: (idx % 3) as 0 | 1 | 2,
    etiquetaPista: `Ingrediente ${idx + 1}: ${m.tipo === 'sinonimo' ? 'Sinónimo' : 'Antónimo'} de «${m.palabraOriginal}»`,
    categoriaMorfologica: m.tipo === 'sinonimo' ? 'Sinónimo contextual' : 'Antónimo contextual',
    palabraEnTexto: m.palabraOriginal,
    acceptedVariants: [m.opcionCorrecta, m.palabraOriginal],
    explicacion: m.explicacion,
  }));

  const lineas = textoBase
    .split(/(?<=[.!?])\s+/)
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    id: act.id,
    numeroActividad: act.numeroActividad || index + 1,
    curso: act.curso,
    titulo: act.titulo,
    misionAlquimia:
      'Lee el fragmento en voz alta pronunciando la palabra del texto o su sinónimo/antónimo para activar la poción',
    teoriaAplicada: 'Sustitución semántica y riqueza léxica en lectura oral',
    nivelDificultad: act.nivelDificultad || 'Consolidación',
    obraReferencia: act.obraReferencia,
    estrofas: [
      {
        id: `${act.id}_estrofa_1`,
        numeroEstrofa: 1,
        tituloEstrofa: 'Fragmento Alquímico Principal',
        nombrePocion: `Elixir de ${act.titulo}`,
        colorPocion: 'from-violet-600 to-fuchsia-600',
        lineas: lineas.length > 0 ? lineas : [textoBase],
        ingredientes,
      },
    ],
  };
}

/**
 * Devuelve la batería de misiones de Radar Léxico calibradas para cualquier curso.
 * En 3.º de Primaria prioriza los relatos extensos calibrados (80-110 palabras).
 */
export function getRadarMissionsForCourse(
  curso: string,
  legacyActivities: ActividadEleva[]
): RadarLexicoMission[] {
  const esTercero = curso.includes('3');
  const adapted = legacyActivities.map((act, idx) => adaptLegacyActivityToRadarMission(act, idx));

  if (esTercero) {
    // Colocamos las 6 misiones narrativas completas de 3.º Primaria al frente
    // y completamos hasta 15 retos con el banco adaptado de 3.º Primaria
    const remaining = adapted.slice(RADAR_MISSIONS_3_PRIMARIA.length).map((m, i) => ({
      ...m,
      numeroActividad: RADAR_MISSIONS_3_PRIMARIA.length + i + 1,
    }));
    return [...RADAR_MISSIONS_3_PRIMARIA, ...remaining];
  }

  return adapted;
}

/**
 * Devuelve la batería de misiones de Alquimia Léxica calibradas para cualquier curso.
 * En 3.º de Primaria prioriza los relatos multi-estrofa con Caldero Alquímico.
 */
export function getAlquimiaMissionsForCourse(
  curso: string,
  legacyActivities: ActividadEleva[]
): AlquimiaLexicaMission[] {
  const esTercero = curso.includes('3');
  const adapted = legacyActivities.map((act, idx) => adaptLegacyActivityToAlquimiaMission(act, idx));

  if (esTercero) {
    const remaining = adapted.slice(ALQUIMIA_MISSIONS_3_PRIMARIA.length).map((m, i) => ({
      ...m,
      numeroActividad: ALQUIMIA_MISSIONS_3_PRIMARIA.length + i + 1,
    }));
    return [...ALQUIMIA_MISSIONS_3_PRIMARIA, ...remaining];
  }

  return adapted;
}

/**
 * Utilidad compartida para mapear líneas de texto a tokens con coordenadas e índices de palabras objetivo.
 */
export function buildTokenizedLinesAndTargets(
  lineas: string[],
  objetivos: { id: string; word: string; acceptedVariants?: string[]; categoria?: string; hint?: string; slotIndex?: number }[]
) {
  const allTokens: string[] = [];
  const lineTokenRanges: { lineIndex: number; words: { text: string; globalIndex: number }[] }[] = [];

  lineas.forEach((linea, lineIndex) => {
    const words = tokenizeTextWords(linea);
    const mappedWords = words.map((w) => {
      const idx = allTokens.length;
      allTokens.push(w);
      return { text: w, globalIndex: idx };
    });
    lineTokenRanges.push({ lineIndex, words: mappedWords });
  });

  // Ubicar cada palabra objetivo en su ocurrencia secuencial dentro de allTokens
  const usedIndices = new Set<number>();
  const resolvedTargets = objetivos
    .map((obj) => {
      const targetNorm = normalizeWord(obj.word, { tolerarTildes: true });
      let foundIdx = allTokens.findIndex((tok, i) => {
        if (usedIndices.has(i)) return false;
        const tokNorm = normalizeWord(tok, { tolerarTildes: true });
        return tokNorm === targetNorm;
      });
      if (foundIdx === -1) {
        // Fallback: buscar coincidencia en variantes aceptadas o prefijo
        foundIdx = allTokens.findIndex((tok, i) => {
          if (usedIndices.has(i)) return false;
          const tokNorm = normalizeWord(tok, { tolerarTildes: true });
          return Boolean(
            obj.acceptedVariants?.some(
              (v) => normalizeWord(v, { tolerarTildes: true }) === tokNorm
            )
          );
        });
      }
      if (foundIdx !== -1) {
        usedIndices.add(foundIdx);
      }
      return {
        id: obj.id,
        wordIndex: foundIdx === -1 ? 0 : foundIdx,
        word: obj.word,
        acceptedVariants: obj.acceptedVariants || [],
        category: obj.categoria,
        hint: obj.hint,
        slotIndex: obj.slotIndex,
      };
    })
    .filter((t) => t.wordIndex >= 0);

  return {
    allTokens,
    lineTokenRanges,
    resolvedTargets,
  };
}
