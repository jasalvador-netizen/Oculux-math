import { CurriculumProposal } from '../../types/assessment';

export interface TeoriaInfantil {
  concepto: string;
  ejemplo: string;
  consejo: string;
}

const normalizeCursoStr = (curso: string | undefined): string => {
  const str = (curso || '2º Primaria').trim();
  const match = str.match(/([1-6])/);
  return match ? `${match[1]}º Primaria` : '2º Primaria';
};

// Diccionario pedagógico riguroso pero 100% explicado para niños de primaria (definición clara, qué es, ejemplos y trucos)
export const TEORIAS_POR_ID: Record<string, TeoriaInfantil> = {
  // ==========================================
  // 2º PRIMARIA
  // ==========================================
  '2ep_s1_sub1': {
    concepto: 'Las letras son los sonidos con los que escribimos. Cuando juntamos letras formamos sílabas (golpes de voz), al juntar sílabas formamos palabras y con las palabras construimos frases.',
    ejemplo: "Las letras s, o, l forman la sílaba y palabra 'sol'. Juntando palabras decimos 'El sol brilla'.",
    consejo: 'Da una palmada por cada golpe de voz (sílaba) para saber cuántas tiene una palabra.',
  },
  '2ep_s1_sub2': {
    concepto: 'La letra mayúscula es más grande y la usamos obligatoriamente al empezar a escribir un texto, después de un punto y al escribir nombres propios de personas, animales o ciudades.',
    ejemplo: 'Mi amigo Lucas vive en Madrid y tiene un perro.',
    consejo: 'Recuerda que tu nombre y el de tu localidad siempre empiezan con mayúscula.',
  },
  '2ep_s1_sub3': {
    concepto: 'El punto (.) es un signo que ponemos al final de una frase para indicar que hemos terminado de explicar una idea completa. Después de un punto, la siguiente palabra empieza con mayúscula.',
    ejemplo: 'El perro corre por el parque. Salta muy feliz.',
    consejo: 'Haz una pequeña pausa al leer cada punto y respira.',
  },
  '2ep_s2_sub1': {
    concepto: 'El género nos dice si un nombre es masculino (el / un) o femenino (la / una). El número nos indica si se trata de uno solo (singular) o de varios (plural).',
    ejemplo: 'Singular: el gato, la gata. Plural: los gatos, las gatas.',
    consejo: 'Para pasar a plural, si la palabra acaba en vocal añadimos -s; si acaba en consonante, -es.',
  },
  '2ep_s2_sub2': {
    concepto: 'El artículo es la pequeña palabra que ponemos delante del nombre para presentarlo. Debe coincidir siempre en género (masculino o femenino) y número (singular o plural) con él.',
    ejemplo: 'Decimos "el libro" y "los libros", nunca "el libros".',
    consejo: 'Prueba a poner el artículo delante: si suena bien, ¡has acertado!',
  },
  '2ep_s2_sub3': {
    concepto: 'Los sustantivos son las palabras que utilizamos para nombrar a personas, animales, plantas o cosas. Los comunes sirven para cualquiera (perro, mesa) y los propios para uno en concreto (Toby, Sevilla).',
    ejemplo: 'Común: río. Propio: Guadalquivir.',
    consejo: 'Los nombres propios de personas y lugares siempre empiezan con letra mayúscula.',
  },
  '2ep_s3_sub1': {
    concepto: 'Los determinantes demostrativos son palabras que nos indican a qué distancia está algo de nosotros: si está cerca, a una distancia media o lejos.',
    ejemplo: 'Cerca: este lápiz. Distancia media: ese cuaderno. Lejos: aquel cuadro.',
    consejo: 'Si lo puedes tocar es "este", si está un poco más allá es "ese" y si está muy lejos es "aquel".',
  },
  '2ep_s3_sub2': {
    concepto: 'Es una regla de oro en ortografía: antes de las letras P y B siempre escribimos M, nunca la letra N.',
    ejemplo: 'campana, trompeta, tambor, sombrero.',
    consejo: 'Antes de escribir p o b, cierra los labios porque suena la m.',
  },
  '2ep_s3_sub3': {
    concepto: 'Las onomatopeyas son palabras que imitan sonidos (como el tictac del reloj). Los sinónimos son palabras que significan lo mismo y los antónimos significan lo contrario.',
    ejemplo: 'Onomatopeya: ¡miau! Sinónimo: rápido / veloz. Antónimo: alto / bajo.',
    consejo: 'Imagina el sonido al leer una onomatopeya para recordarla fácilmente.',
  },
  '2ep_s3_sub4': {
    concepto: 'Los adjetivos calificativos son las palabras que nos dicen cómo son o cómo están las personas, animales, plantas u objetos.',
    ejemplo: 'El coche rojo, la niña simpática, el león valiente.',
    consejo: 'Hazte la pregunta: ¿Cómo es? o ¿Cómo está? el sustantivo.',
  },
  '2ep_s4_sub1': {
    concepto: 'Las palabras derivadas son aquellas que nacen de otra palabra más simple (llamada palabra primitiva) añadiendo un pequeño trozo al principio o al final.',
    ejemplo: 'De la palabra primitiva "pan" nacen "panadero", "panadería" y "panecillo".',
    consejo: 'Busca la parte común (raíz) que comparten todas las palabras de una misma familia.',
  },
  '2ep_s4_sub2': {
    concepto: 'Los diminutivos son palabras que formamos añadiendo sufijos como -ito o -illa para indicar que algo es pequeño o para decirlo con mucho cariño.',
    ejemplo: 'Gato se convierte en gatito; mesa se convierte en mesita.',
    consejo: 'Añade -ito o -ita al final de la palabra para transformarla en diminutivo.',
  },
  '2ep_s4_sub3': {
    concepto: 'Cuando pronunciamos un sonido con L o con R detrás de una B, debemos escribir siempre B, nunca la letra V.',
    ejemplo: 'blusa, blanco, brazo, libro, cebra.',
    consejo: 'Si escuchas "bl" o "br", la letra segura es siempre la B.',
  },
  '2ep_s5_sub1': {
    concepto: 'Los aumentativos son palabras que forman su terminación en -ón, -ona, -azo o -aza para indicar que algo es muy grande o exagerado.',
    ejemplo: 'Un libro grande es un librote; un golpe fuerte es un golpetazo.',
    consejo: 'Usa los aumentativos cuando quieras expresar un tamaño gigante.',
  },
  '2ep_s5_sub2': {
    concepto: 'El verbo es la palabra que indica la acción que estamos haciendo (correr, jugar, leer). Además, nos dice quién la hace (persona) y si es uno o varios (número).',
    ejemplo: 'Yo salto (1ª persona singular); nosotros saltamos (1ª persona plural).',
    consejo: 'Piensa qué está haciendo alguien para encontrar el verbo de la frase.',
  },
  '2ep_s5_sub3': {
    concepto: 'Los signos de interrogación (¿?) sirven para hacer preguntas y los de exclamación (¡!) sirven para expresar emociones fuertes como alegría, miedo o sorpresa.',
    ejemplo: '¿Cómo te llamas? ¡Qué sorpresa tan bonita!',
    consejo: 'Acuérdate siempre de poner el signo de apertura (¿ o ¡) y el de cierre (? o !).',
  },
  '2ep_s6_sub1': {
    concepto: 'El tiempo verbal nos indica en qué momento ocurre la acción: si ya pasó (ayer, pasado), si ocurre ahora (hoy, presente) o si ocurrirá después (mañana, futuro).',
    ejemplo: 'Ayer jugué (pasado), hoy juego (presente), mañana jugaré (futuro).',
    consejo: 'Pregúntate si la acción ocurrió antes, ahora mismo o sucederá después.',
  },
  '2ep_s6_sub2': {
    concepto: 'El sonido Z se escribe con Z cuando va con las vocales a, o, u (za, zo, zu) y con C cuando va con e, i (ce, ci).',
    ejemplo: 'zapato, zorro, zumo — cereza, cine, piscina.',
    consejo: 'Recuerda que delante de e, i nunca ponemos z; escribimos siempre c.',
  },
  '2ep_s6_sub3': {
    concepto: 'El sonido K se escribe con C con las vocales a, o, u (ca, co, cu) y con QU cuando va con e, i (que, qui).',
    ejemplo: 'casa, coche, cuna — queso, paquete, quince.',
    consejo: 'Delante de e, i siempre utilizamos qu para que suene fuerte como en queso.',
  },
  '2ep_s7_sub1': {
    concepto: 'Una familia de palabras comparte una misma raíz y un significado parecido. Un campo semántico agrupa palabras que pertenecen a una misma temática.',
    ejemplo: 'Familia: flor, florero, florecer. Campo semántico: rosa, margarita, tulipán.',
    consejo: 'Busca el significado común o el origen compartido.',
  },
  '2ep_s7_sub2': {
    concepto: 'Las palabras compuestas son aquellas que se forman uniendo dos palabras sencillas para crear una nueva con un significado especial.',
    ejemplo: 'pararrayos (para + rayos), sacapuntas (saca + puntas).',
    consejo: 'Separa la palabra en dos partes para descubrir las dos palabras simples que la forman.',
  },
  '2ep_s7_sub3': {
    concepto: 'El sonido fuerte con e, i puede escribirse con G o con J (ge, gi, je, ji). Si queremos que la u suene entre g y e/i, ponemos dos puntitos llamados diéresis (güe, güi).',
    ejemplo: 'girasol, jirafa, pingüino.',
    consejo: 'Pon diéresis (ü) si necesitas que la u suene en palabras como cigüeña.',
  },
  '2ep_s8_sub1': {
    concepto: 'Las oraciones sirven para comunicarnos y pueden ser enunciativas (si cuentan algo), interrogativas (si preguntan) o exclamativas (si expresan emoción).',
    ejemplo: 'El día está nublado (enunciativa). ¿Llueve? (interrogativa).',
    consejo: 'Fíjate en la entonación y en los signos de puntuación.',
  },
  '2ep_s8_sub2': {
    concepto: 'La letra R suena suave cuando va sola entre vocales (cara) y suena fuerte cuando va al principio, detrás de consonante o duplicada (rr) entre vocales.',
    ejemplo: 'Suave: oro. Fuerte: rosa, carro, enredar.',
    consejo: 'Nunca escribimos rr al empezar una palabra ni detrás de consonante.',
  },
  '2ep_s8_sub3': {
    concepto: 'Toda oración tiene dos partes: el Sujeto (quién hace la acción) y el Predicado (qué hace el sujeto o qué se dice de él).',
    ejemplo: 'Sujeto: El perro. Predicado: corre alegremente por el jardín.',
    consejo: 'Pregunta "¿Quién realiza la acción?" para encontrar el sujeto.',
  },
  '2ep_s8_sub4': {
    concepto: 'Para saber si una palabra acaba en D o en Z, hacemos su plural. Si termina en -des es con d; si termina en -ces es con z. El guion une palabras y la raya indica diálogo.',
    ejemplo: 'Pared (paredes -> d); luz (luces -> z).',
    consejo: 'Di la palabra en plural en tu cabeza antes de escribir la última letra.',
  },

  // ==========================================
  // 3º PRIMARIA
  // ==========================================
  '3ep_s1_sub1': {
    concepto: 'El diccionario es el libro donde se guardan todas las palabras de nuestro idioma ordenadas por el abecedario (A, B, C...) para explicarnos qué significan.',
    ejemplo: 'Para buscar la palabra "amigo", abrimos por la letra A.',
    consejo: 'Recuerda: los verbos se buscan en su forma de infinitivo (ej: "jugaban" se busca por "jugar").',
  },
  '3ep_s1_sub2': {
    concepto: 'El punto separa oraciones completas y la coma se usa para hacer una pausa muy cortita cuando enumeramos varias cosas.',
    ejemplo: 'En mi estuche tengo lápices, gomas, bolígrafos y tijeras.',
    consejo: 'Haz una pausa breve al leer cada coma sin llegar a respirar hondo.',
  },
  '3ep_s1_sub3': {
    concepto: 'Los signos de interrogación (¿?) y exclamación (¡!) nos ayudan a leer dando la entonación exacta de pregunta o de asombro.',
    ejemplo: '¿A qué hora empieza el partido? ¡Qué golazo!',
    consejo: 'Imagina que estás hablando con un amigo para darle la entonación adecuada.',
  },
  '3ep_s2_sub1': {
    concepto: 'Los sinónimos son palabras diferentes que se escriben distinto pero tienen el mismo significado o uno muy parecido.',
    ejemplo: 'Un sinónimo de contento es feliz; un sinónimo de bonito es hermoso.',
    consejo: 'Utiliza sinónimos en tus redacciones para no repetir siempre la misma palabra.',
  },
  '3ep_s2_sub2': {
    concepto: 'El género (masculino o femenino) y el número (singular o plural) de un nombre deben coincidir siempre con sus acompañantes.',
    ejemplo: 'Decimos "el lobo feroz" y "los lobos feroces".',
    consejo: 'Cambia el número de la frase entera para comprobar que todo concuerda.',
  },
  '3ep_s2_sub3': {
    concepto: 'Los sustantivos comunes nombran seres u objetos de forma general y los propios sirven para dar nombre único a alguien o algo.',
    ejemplo: 'Común: perro. Propio: Toby.',
    consejo: 'Los nombres propios de personas y mascotas siempre se escriben con mayúscula.',
  },
  '3ep_s3_sub1': {
    concepto: 'Los artículos determinados (el, la, los, las) señalan algo que ya conocemos; los indeterminados (un, una, unos, unas) presentan algo nuevo o no conocido.',
    ejemplo: 'Dame el balón (el concreto) / Dame un balón (cualquiera).',
    consejo: 'Elige artículo determinado si ya habíais hablado de ese objeto antes.',
  },
  '3ep_s3_sub2': {
    concepto: 'Los antónimos son palabras que tienen significados totalmente contrarios u opuestos entre sí.',
    ejemplo: 'El antónimo de frío es caliente; el antónimo de abierto es cerrado.',
    consejo: 'Piensa en lo opuesto para encontrar el antónimo correcto.',
  },
  '3ep_s3_sub3': {
    concepto: 'La sílaba tónica es la que suena con más fuerza en una palabra. Según dónde esté situada, llamamos a las palabras agudas, llanas o esdrújulas.',
    ejemplo: 'Aguda: pa-pás. Llana: cá-sa-co. Esdrújula: má-gi-co.',
    consejo: 'Pronuncia la palabra exagerando el golpe de voz para hallar la sílaba tónica.',
  },
  '3ep_s4_sub1': {
    concepto: 'Los diminutivos son sufijos que añadimos al final de las palabras para indicar que algo es pequeño o para expresar cariño y ternura.',
    ejemplo: 'De perro decimos perrito; de flor, florecita.',
    consejo: 'Usa sufijos como -ito/-ita o -illo/-illa para formar diminutivos.',
  },
  '3ep_s4_sub2': {
    concepto: 'Los determinantes demostrativos acompañan al sustantivo para indicarnos si el objeto está cerca, a distancia media o lejos.',
    ejemplo: 'Este libro (cerca), ese cuaderno (distancia media), aquel cuadro (lejos).',
    consejo: 'Recuerda las tres distancias: este, ese, aquel.',
  },
  '3ep_s4_sub3': {
    concepto: 'La comparación es un recurso literario muy bonito que sirve para decir que dos cosas se parecen utilizando la palabra "como".',
    ejemplo: 'Sus ojos brillaban como dos estrellas en la noche.',
    consejo: 'Busca la palabra "como" para identificar una comparación en un poema.',
  },
  '3ep_s5_sub1': {
    concepto: 'Los determinantes posesivos son palabras que indican a quién pertenece un objeto (mi, tu, su, nuestro, vuestro...).',
    ejemplo: 'Mi mochila, tu estuche, vuestro colegio.',
    consejo: 'Recuerda que el posesivo "tu" nunca lleva tilde cuando acompaña al nombre.',
  },
  '3ep_s5_sub2': {
    concepto: 'Las palabras llanas tienen la fuerza en la penúltima sílaba y llevan tilde únicamente cuando NO terminan en vocal, ni en -n, ni en -s.',
    ejemplo: 'Llevan tilde: árbol, lápiz, cés-ped (acaban en consonante distinta de n o s).',
    consejo: 'Si la fuerza está en la penúltima sílaba y acaba en consonante (excepto n o s), ponle tilde.',
  },
  '3ep_s5_sub3': {
    concepto: 'Los aumentativos son sufijos (-ón, -azo) que añadimos a las palabras para indicar que algo es muy grande o exagerado.',
    ejemplo: 'Un perro grande es un perrazo; una puerta grande es un portón.',
    consejo: 'Usa sufijos aumentativos para dar sensación de tamaño gigante.',
  },
  '3ep_s6_sub1': {
    concepto: 'Los determinantes numerales expresan cantidades exactas. Los cardinales cuentan (uno, dos, tres) y los ordinales indican orden (primero, segundo, tercero).',
    ejemplo: 'Tengo cuatro cromos (cardinal). He llegado en primer lugar (ordinal).',
    consejo: 'Cardinal = cantidad; ordinal = orden de llegada.',
  },
  '3ep_s6_sub2': {
    concepto: 'Los prefijos in- y des- son pequeños trocitos que se colocan DELANTE de una palabra para formar su significado contrario.',
    ejemplo: 'De feliz pasamos a infeliz; de peinado pasamos a despeinado.',
    consejo: 'Delante de las letras p y b recuerda usar "im-" en vez de "in-" (imposible).',
  },
  '3ep_s6_sub3': {
    concepto: 'Las palabras esdrújulas son aquellas cuya sílaba más fuerte se encuentra en la antepenúltima posición. Llevan tilde SIEMPRE, sin excepción.',
    ejemplo: 'Pájaro, música, teléfono, pirámide.',
    consejo: 'Cuenta tres sílabas desde el final y ponle tilde siempre que sea esdrújula.',
  },
  '3ep_s7_sub1': {
    concepto: 'El adjetivo es la palabra que acompaña al sustantivo para decirnos cómo es (especificativo, si distingue, o explicativo, si destaca una cualidad propia).',
    ejemplo: 'El coche rojo (especificativo); la blanca nieve (explicativo).',
    consejo: 'Pregúntate qué cualidad aporta el adjetivo al nombre.',
  },
  '3ep_s7_sub2': {
    concepto: 'Las palabras derivadas son aquellas que se forman añadiendo prefijos (delante) o sufijos (detrás) a una palabra primitiva.',
    ejemplo: 'De mar se forman marino, marea y submarino.',
    consejo: 'Identifica la palabra base o primitiva para comprender la derivada.',
  },
  '3ep_s7_sub3': {
    concepto: 'Repaso general de acentuación: agudas (última), llanas (penúltima) y esdrújulas (antepenúltima).',
    ejemplo: 'Canción (aguda), árbol (llana), música (esdrújula).',
    consejo: 'Sigue la regla de la última letra para agudas y llanas, y tilde siempre para esdrújulas.',
  },
  '3ep_s8_sub1': {
    concepto: 'Los pronombres personales son palabras que sustituyen al nombre de las personas para no tener que repetirlo (yo, tú, él, nosotros...).',
    ejemplo: 'Juan juega al fútbol -> Él juega al fútbol.',
    consejo: 'El pronombre "tú" lleva tilde cuando se refiere a una persona; el determinante "tu" no.',
  },
  '3ep_s8_sub2': {
    concepto: 'El verbo tiene una forma principal que es el infinitivo (acabado en -ar, -er o -ir, que forman la 1ª, 2ª y 3ª conjugación) e indica quién hace la acción.',
    ejemplo: 'Cantar (1ª), comer (2ª), vivir (3ª).',
    consejo: 'El infinitivo es el nombre oficial del verbo.',
  },
  '3ep_s8_sub3': {
    concepto: 'Los verbos terminados en -bir se escriben siempre con B, excepto tres excepciones muy importantes: hervir, servir y vivir.',
    ejemplo: 'Escribir, recibir, subir (pero hervir, servir y vivir van con V).',
    consejo: 'Memoriza las tres únicas excepciones con V: hervir, servir y vivir.',
  },

  // ==========================================
  // 4º PRIMARIA
  // ==========================================
  '4ep_s1_sub1': {
    concepto: 'La concordancia es la regla por la cual el artículo, el sustantivo y el adjetivo de una frase deben combinar perfectamente en género y número.',
    ejemplo: 'Decimos "los leones hambrientos" (todo en masculino plural).',
    consejo: 'Comprueba que todas las palabras del grupo nominal combinen sin chirriar.',
  },
  '4ep_s1_sub2': {
    concepto: 'Las palabras se clasifican según dónde tengan el golpe de voz en agudas (última), llanas (penúltima) o esdrújulas (antepenúltima).',
    ejemplo: 'Reloj (aguda), azúcar (llana), pirámide (esdrújula).',
    consejo: 'Di la palabra en voz alta para identificar la sílaba tónica antes de poner tilde.',
  },
  '4ep_s1_sub3': {
    concepto: 'Reglas ortográficas de la B y la V: se escriben con B los verbos acabados en -aba y con V los adjetivos acabados en -ivo, -eva.',
    ejemplo: 'Cantaba, suave, activo, nuevo.',
    consejo: 'Repasa las reglas de terminaciones en -aba y -ivo para no dudar.',
  },
  '4ep_s2_sub1': {
    concepto: 'El grupo nominal es un conjunto de palabras que gira en torno a un sustantivo (núcleo) y puede incluir determinantes y numerales.',
    ejemplo: 'Tres amigos simpáticos.',
    consejo: 'El núcleo del grupo nominal siempre es el sustantivo o pronombre.',
  },
  '4ep_s2_sub2': {
    concepto: 'Los sinónimos y el diccionario son herramientas clave para encontrar la palabra perfecta y enriquecer nuestros textos.',
    ejemplo: 'Sinónimo de brillante: luminoso, radiante.',
    consejo: 'Usa el diccionario para descubrir nuevos matices de significado.',
  },
  '4ep_s2_sub3': {
    concepto: 'Los adjetivos tienen grados para mostrar la intensidad de la cualidad: positivo (alto), comparativo (más alto que) y superlativo (altísimo).',
    ejemplo: 'Positivo: rápido. Comparativo: tan rápido como. Superlativo: rapidísimo.',
    consejo: 'Los superlativos acabados en -ísimo llevan tilde por ser palabras esdrújulas.',
  },
  '4ep_s3_sub1': {
    concepto: 'Las formas verbales pueden ser simples (una sola palabra, como "corro") o compuestas (formadas por el verbo auxiliar "haber" más el participio, como "he corrido").',
    ejemplo: 'Simple: jugué. Compuesta: he jugado.',
    consejo: 'El verbo haber cambia según la persona y el participio termina en -ado o -ido.',
  },
  '4ep_s3_sub2': {
    concepto: 'Los adverbios son palabras que no cambian (invariables) y sirven para indicar lugar (aquí), tiempo (ayer), modo (bien) o cantidad (mucho).',
    ejemplo: 'Hoy (tiempo) hemos corrido mucho (cantidad) aquí (lugar).',
    consejo: 'Los adverbios nunca cambian de género ni de número aunque cambies la frase.',
  },
  '4ep_s3_sub3': {
    concepto: 'Los signos de puntuación nos ayudan a dar la entonación correcta y a reflejar si estamos preguntando o exclamando algo.',
    ejemplo: '¿Has terminado ya? ¡Qué gran trabajo!',
    consejo: 'Lee respetando los signos para que el texto cobre vida.',
  },
  '4ep_s4_sub1': {
    concepto: 'La rima en los poemas es la repetición de sonidos al final de dos o más versos. Puede ser consonante (si coinciden vocales y consonantes) o asonante (si solo coinciden las vocales).',
    ejemplo: 'Consonante: viento / cuento. Asonante: nube / tule.',
    consejo: 'Fíjate en las letras desde la última vocal tónica de cada verso.',
  },
  '4ep_s4_sub2': {
    concepto: 'Un diptongo junta dos vocales en una misma sílaba (aire, ciudad). Un hiato separa dos vocales en sílabas distintas porque se pronuncian en golpes separados (poeta, baúl).',
    ejemplo: 'Diptongo: au-to. Hiato: po-e-ta.',
    consejo: 'Si una vocal cerrada (i, u) lleva tilde junto a una abierta, se rompe el diptongo y forma hiato.',
  },
  '4ep_s4_sub3': {
    concepto: 'El campo léxico reúne a todas las palabras (nombres, verbos, adjetivos) que se refieren a un mismo tema o ámbito.',
    ejemplo: 'Campo léxico de la cocina: cocinar, sartén, receta, delicioso, horno.',
    consejo: 'Agrupa distintas categorías de palabras relacionadas con el mismo lugar o actividad.',
  },
  '4ep_s5_sub1': {
    concepto: 'Las onomatopeyas son palabras que imitan sonidos reales y aportan gran expresividad a los cuentos y relatos.',
    ejemplo: 'El tictac del reloj, el pum del tambor.',
    consejo: 'Utiliza onomatopeyas para que tus historias suenen más divertidas y reales.',
  },
  '4ep_s5_sub2': {
    concepto: 'El campo semántico agrupa palabras de la misma categoría gramatical que comparten un significado común.',
    ejemplo: 'Campo semántico de los deportes: fútbol, tenis, baloncesto, natación.',
    consejo: 'Comprueba que todas las palabras pertenezcan a la misma clase (por ejemplo, sustantivos).',
  },
  '4ep_s5_sub3': {
    concepto: 'Regla de la H: se escribe H en las palabras que empiezan por los diptongos hie-, hue- y en todos los tiempos de verbos como haber, hacer, hablar.',
    ejemplo: 'Hielo, hueso, huérfano, había, hecho, hablar.',
    consejo: 'Si una palabra empieza por los sonidos /ue/ o /ie/, recuerda ponerle la H delante.',
  },
  '4ep_s6_sub1': {
    concepto: 'El modo indicativo expresa acciones reales y seguras (Llueve); el modo subjuntivo expresa deseos, dudas o posibilidades (Ojalá llueve).',
    ejemplo: 'Indicativo: Tengo hambre. Subjuntivo: Ojalá tenga comida.',
    consejo: 'Pon la palabra "ojalá" delante del verbo para comprobar si es subjuntivo.',
  },
  '4ep_s6_sub2': {
    concepto: 'El pretérito imperfecto de subjuntivo (-se o -ra) y el condicional (-ría) se usan para plantear hipótesis y condiciones.',
    ejemplo: 'Si tuviera tiempo (-ra), iría (-ría) al parque contigo.',
    consejo: 'El condicional expresa lo que pasaría si se cumpliera una condición.',
  },
  '4ep_s6_sub3': {
    concepto: 'Las palabras homófonas suenan igual pero se escriben con distinta letra según su significado. La G y la J siguen normas fijas.',
    ejemplo: 'Hola (saludo) / ola (de mar); tubo (cilindro) / tuvo (verbo tener).',
    consejo: 'Fíjate en el significado dentro de la oración para elegir la grafía correcta.',
  },
  '4ep_s7_sub1': {
    concepto: 'Las clases de palabras agrupan todo nuestro vocabulario según la función que realizan: sustantivos, adjetivos, verbos, determinantes, adverbios...',
    ejemplo: 'Correr (verbo), rápido (adjetivo), río (sustantivo).',
    consejo: 'Analiza qué trabajo hace cada palabra dentro de la frase.',
  },
  '4ep_s7_sub2': {
    concepto: 'La división en sílabas nos ayuda a comprender la estructura de las palabras y a aplicar correctamente las normas de acentuación.',
    ejemplo: 'Or-de-na-dor (cuatro sílabas).',
    consejo: 'Separa despacio en sílabas dando una palmada por cada una.',
  },
  '4ep_s7_sub3': {
    concepto: 'Se escribe LL en palabras acabadas en -illo/-illa. Se escribe Y al final de palabra si forma diptongo (rey, hoy) o en formas verbales como cayó.',
    ejemplo: 'Castillo, bombilla, rey, buey.',
    consejo: 'Acuérdate de que los plurales de palabras con y conservan la y (rey -> reyes).',
  },
  '4ep_s8_sub1': {
    concepto: 'Toda oración se divide en Sujeto (quién realiza la acción) y Predicado (lo que hace el sujeto o lo que se dice de él).',
    ejemplo: 'Sujeto: Los niños de cuarto. Predicado: leen un cuento emocionante.',
    consejo: 'Cambia el verbo de singular a plural para descubrir cuál es el sujeto exacto.',
  },
  '4ep_s8_sub2': {
    concepto: 'Los prefijos se colocan al principio de la palabra (deshacer) y los sufijos al final (zapatero) para cambiar su significado.',
    ejemplo: 'Prefijo in- (contrario: inútil); sufijo -ero (profesión: frutero).',
    consejo: 'Separa el prefijo o sufijo de la palabra base para entenderla mejor.',
  },
  '4ep_s8_sub3': {
    concepto: 'Las palabras tritónicas son aquellas que cambian de significado y de acentuación según dónde carguemos la voz.',
    ejemplo: 'Público (esdrújula) / publico (llana) / publicó (aguda).',
    consejo: 'Lee la palabra dentro de su frase para saber qué tilde necesita.',
  },

  // ==========================================
  // 5º PRIMARIA
  // ==========================================
  '5ep_s1_sub1': {
    concepto: 'La comunicación es el proceso mediante el cual transmitimos información. Puede ser verbal (usando palabras habladas o escritas) o no verbal (usando gestos, imágenes, señales o sonidos sin palabras).',
    ejemplo: 'Verbal: una carta o llamada. No verbal: una señal de tráfico o un gesto con la mano.',
    consejo: 'Pregúntate si se están utilizando palabras o si nos comunicamos con imágenes y gestos.',
  },
  '5ep_s1_sub2': {
    concepto: 'Las palabras homófonas son aquellas que se pronuncian exactamente igual pero se escriben de forma diferente y tienen significados distintos. La tilde diacrítica también ayuda a distinguirlas.',
    ejemplo: 'Hola (saludo) / ola (de la mar); tubo (de cañería) / tuvo (del verbo tener).',
    consejo: 'Fíjate siempre en el contexto de la frase para saber qué ortografía le corresponde.',
  },
  '5ep_s1_sub3': {
    concepto: 'Las palabras monosémicas tienen una sola definición o significado. Las polisémicas tienen varios significados diferentes pero que guardan alguna relación entre sí.',
    ejemplo: 'Monosémica: oxígeno. Polisémica: hoja (de un árbol, de papel o de afeitar).',
    consejo: 'Busca las distintas acepciones en el diccionario para descubrir los significados de una palabra polisémica.',
  },
  '5ep_s2_sub1': {
    concepto: 'Los prefijos y los sufijos son partículas que se añaden a una palabra base o raíz para modificar su significado y crear una palabra nueva. Los prefijos van delante (des-, re-, sub-, pre-...) y los sufijos detrás (-ino, -ible, -ero, -ista, -miento...). Además, en España conviven distintas lenguas.',
    ejemplo: 'Prefijo: hacer -> deshacer. Sufijo: fruta -> frutero.',
    consejo: 'Recuerda que los prefijos van al inicio y los sufijos al final de la palabra.',
  },
  '5ep_s2_sub2': {
    concepto: 'Las palabras simples constan de una única raíz (como "sol" o "lata"), mientras que las palabras compuestas se forman uniendo dos o más palabras simples para crear un significado nuevo.',
    ejemplo: 'Simple: coche. Compuesta: portacoches (porta + coches).',
    consejo: 'Divide la palabra compuesta en sus dos partes para entender su significado.',
  },
  '5ep_s2_sub3': {
    concepto: 'Los sinónimos son palabras que significan lo mismo y los antónimos son las contrarias. Los usamos para enriquecer nuestros textos y darles matices más precisos.',
    ejemplo: 'Sinónimos: empezar / comenzar. Antónimos: encender / apagar.',
    consejo: 'Elige sinónimos variados para no repetir las mismas palabras al redactar.',
  },
  '5ep_s3_sub1': {
    concepto: 'Los diminutivos y aumentativos son sufijos que añadimos a los nombres para expresar matices de tamaño o de cariño y desdén.',
    ejemplo: 'Diminutivo: perrito (pequeño/cariño). Aumentativo: cochazo (grande/imponente).',
    consejo: 'Fíjate en qué emoción o tamaño quiere transmitir el sufijo.',
  },
  '5ep_s3_sub2': {
    concepto: 'Los gentilicios son las palabras que indican el lugar de origen o procedencia de una persona (un pueblo, una ciudad o un país). ¡Se escriben siempre con minúscula!',
    ejemplo: 'De Madrid -> madrileño; de Sevilla -> sevillano; de Francia -> francés.',
    consejo: 'El nombre del lugar va con mayúscula, pero el gentilicio siempre en minúscula.',
  },
  '5ep_s3_sub3': {
    concepto: 'Combinando prefijos y sufijos con palabras homófonas podemos construir un vocabulario rico, preciso y sin faltas de ortografía.',
    ejemplo: 'Prefijo in- (contrario): injusto; sufijo -dad (cualidad): bondad.',
    consejo: 'Desglosa los trocitos de la palabra para deducir su significado exacto.',
  },
  '5ep_s4_sub1': {
    concepto: 'El vocabulario especializado son las palabras técnicas y precisas que se utilizan al hablar de una ciencia, un deporte, un arte o una profesión.',
    ejemplo: 'Medicina: estetoscopio. Música: pentagrama.',
    consejo: 'Relaciona cada término técnico con su ámbito correspondiente.',
  },
  '5ep_s4_sub2': {
    concepto: 'El grupo nominal es un grupo de palabras cuyo jefe o núcleo es un sustantivo o pronombre, al que acompañan determinantes y adjetivos.',
    ejemplo: 'El coche rojo de mi hermano.',
    consejo: 'Busca el sustantivo principal (núcleo) para identificar el grupo nominal.',
  },
  '5ep_s4_sub3': {
    concepto: 'El adjetivo expresa cualidades y tiene grados (positivo, comparativo y superlativo). Los pronombres personales sustituyen al nombre en las frases.',
    ejemplo: 'Superlativos: rapidísimo, celebérrimo.',
    consejo: 'Repasa los superlativos especiales terminados en -ísimo y -érrimo.',
  },
  '5ep_s5_sub1': {
    concepto: 'Repaso general de la morfología: cómo identificar con soltura sustantivos, adjetivos y verbos en cualquier frase u oración.',
    ejemplo: 'Sustantivo abstracto: la alegría. Verbo en pasado: corrieron.',
    consejo: 'Hazte las preguntas clave de cada categoría para analizarlos sin fallar.',
  },
  '5ep_s5_sub2': {
    concepto: 'El grupo verbal tiene como núcleo un verbo y puede llevar complementos muy importantes como el Objeto Directo (lo que recibe la acción) y el Objeto Indirecto (a quién va dirigida).',
    ejemplo: 'Entrega un regalo (Objeto Directo) a su madre (Objeto Indirecto).',
    consejo: 'Pregunta "¿qué?" al verbo para hallar el Objeto Directo y "¿a quién?" para el Indirecto.',
  },
  '5ep_s5_sub3': {
    concepto: 'Las onomatopeyas imitan sonidos, las interjecciones expresan reacciones y emociones (¡ay!, ¡oh!) y los adverbios indican las circunstancias de la acción.',
    ejemplo: 'Interjección: ¡guau! / ¡caramba! Adverbio de lugar: allí.',
    consejo: 'Recuerda que las interjecciones se escriben siempre entre signos de exclamación.',
  },
  '5ep_s6_sub1': {
    concepto: 'Los determinantes acompañan al nombre para presentarlo o delimitarlo, mientras que los pronombres ocupan su lugar cuando el nombre no está.',
    ejemplo: 'Determinante: "Este libro es interesante". Pronombre: "Este es interesante".',
    consejo: 'Comprueba si hay un sustantivo al lado: si lo hay, es determinante; si va solo, es pronombre.',
  },
  '5ep_s6_sub2': {
    concepto: 'Las palabras nuevas que adoptamos (neologismos como tuit), las antiguas (arcaísmos), las de otros idiomas (extranjerismos) y las siglas (como DNI) enriquecen nuestro idioma.',
    ejemplo: 'Sigla: ONU (Organización de Naciones Unidas).',
    consejo: 'Las siglas se escriben siempre en mayúsculas y sin puntos entre sus letras.',
  },
  '5ep_s6_sub3': {
    concepto: 'La puntuación correcta dentro del grupo nominal y en las enumeraciones complejas garantiza que el lector entienda el texto sin confusiones.',
    ejemplo: 'Compré manzanas, plátanos, peras y zumo de naranja.',
    consejo: 'Utiliza la coma para separar elementos de una misma serie o explicaciones.',
  },
  '5ep_s7_sub1': {
    concepto: 'El modo indicativo incluye los tiempos verbales simples y compuestos que utilizamos para hablar de acciones reales que ocurren en pasado, presente o futuro.',
    ejemplo: 'Pretérito perfecto compuesto: he estudiado la lección.',
    consejo: 'Conjuga correctamente el verbo auxiliar "haber" en el tiempo que necesites.',
  },
  '5ep_s7_sub2': {
    concepto: 'Las formas no personales del verbo son tres: el infinitivo (-ar, -er, -ir), el gerundio (-ando, -iendo) y el participio (-ado, -ido). Se llaman así porque no indican persona ni número.',
    ejemplo: 'Cantando (gerundio), escrito (participio irregular).',
    consejo: 'Las formas no personales no se pueden conjugar con yo, tú o él.',
  },
  '5ep_s7_sub3': {
    concepto: 'El modo subjuntivo expresa deseos, dudas o temores (Ojalá apruebe, Quizá llueva) y se emplea mucho en oraciones subordinadas.',
    ejemplo: 'Espero que vengas a mi fiesta de cumpleaños.',
    consejo: 'Utiliza "ojalá" o "espero que" para comprobar si un verbo está en subjuntivo.',
  },
  '5ep_s8_sub1': {
    concepto: 'El imperativo sirve para dar órdenes directas (¡Abre la puerta!) y el condicional expresa acciones que ocurrirían bajo cierta condición o como cortesía (Me gustaría...).',
    ejemplo: 'Imperativo: ¡Silencio! Condicional: ¿Me ayudarías por favor?',
    consejo: 'Para las órdenes negativas ("¡No corras!") recuerda que se utiliza el subjuntivo, nunca el imperativo.',
  },
  '5ep_s8_sub2': {
    concepto: 'El predicado nominal tiene un verbo copulativo (ser, estar, parecer) y un atributo. El predicado verbal tiene un verbo que expresa acción con sus complementos.',
    ejemplo: 'Predicado nominal: El día está soleado (atributo). Predicado verbal: El tren llega puntual.',
    consejo: 'El atributo de un predicado nominal siempre se puede sustituir por la palabra "lo" (El día lo está).',
  },
  '5ep_s8_sub3': {
    concepto: 'Los diptongos e hiatos siguen reglas estrictas de acentuación. Las preposiciones (a, ante, bajo, con...) y conjunciones (y, o, pero...) sirven para enlazar palabras y construir oraciones.',
    ejemplo: 'Compré pan y leche. Voy con mis amigos hacia el parque.',
    consejo: 'Memoriza la lista de preposiciones para analizar las frases con total seguridad.',
  },

  // ==========================================
  // 6º PRIMARIA
  // ==========================================
  '6ep_s1_sub1': {
    concepto: 'Los prefijos y sufijos avanzados nos ayudan a formar palabras complejas añadiendo partículas delante o detrás de una raíz para enriquecer nuestros textos.',
    ejemplo: 'Subterráneo, pluridisciplinar, anticuerpo.',
    consejo: 'Desglosa los componentes de la palabra para entender su significado completo.',
  },
  '6ep_s1_sub2': {
    concepto: 'Los sinónimos y antónimos precisos nos permiten elegir la palabra perfecta para expresar exactamente lo que queremos en un texto formal.',
    ejemplo: 'Sutil / delicado; efímero / perdurable.',
    consejo: 'Selecciona el término exacto que mejor se adapte al contexto de tu redacción.',
  },
  '6ep_s1_sub3': {
    concepto: 'Distinción entre palabras monosémicas (un solo significado), polisémicas (varios significados relacionados) y homónimas (que suenan igual pero son distintas).',
    ejemplo: 'Vino (bebida) / vino (del verbo venir).',
    consejo: 'Fíjate en el contexto y en la categoría de la palabra para distinguirlas.',
  },
  '6ep_s2_sub1': {
    concepto: 'Una familia léxica es el grupo de palabras que comparten una misma raíz o parte común y provienen de una palabra primitiva.',
    ejemplo: 'De tierra: enterramiento, terrícola, terreno, aterrizar.',
    consejo: 'Busca la raíz común en todas las palabras para comprobar su familia.',
  },
  '6ep_s2_sub2': {
    concepto: 'Las onomatopeyas y las interjecciones (como ¡caramba! o ¡ay!) aportan naturalidad, expresividad y emoción a los diálogos y relatos.',
    ejemplo: '¡Zas!, ¡guau!, el crujir de las ramas secas.',
    consejo: 'Emplea interjecciones para reflejar estados de ánimo intensos en tus historias.',
  },
  '6ep_s2_sub3': {
    concepto: 'Palabras simples y compuestas que utilizamos para expresar emociones, sentimientos y estados de ánimo.',
    ejemplo: 'Bienestar, melancolía, entusiasmo, malhumor.',
    consejo: 'Relaciona la estructura de la palabra con la emoción que transmite.',
  },
  '6ep_s3_sub1': {
    concepto: 'Los diminutivos y aumentativos que utilizamos en literatura para dar matices de tamaño, cercanía o expresividad estética.',
    ejemplo: 'Portón, campanario, negrura.',
    consejo: 'Valora el efecto expresivo que aporta el sufijo en un texto literario.',
  },
  '6ep_s3_sub2': {
    concepto: 'Los gentilicios son las palabras que indican de qué lugar es una persona o cosa. ¡Se escriben siempre con minúscula!',
    ejemplo: 'Atenas -> ateniense; París -> parisino.',
    consejo: 'Recuerda: el nombre de la ciudad va con mayúscula, pero el gentilicio en minúscula.',
  },
  '6ep_s3_sub3': {
    concepto: 'Normas avanzadas de acentuación diacrítica y uso correcto de los dos puntos, las comillas y los corchetes al citar fuentes en un trabajo.',
    ejemplo: 'Dijo el autor: "La lectura es el alimento de la mente".',
    consejo: 'Emplea correctamente los signos de puntuación para estructurar citas y discursos.',
  },
  '6ep_s4_sub1': {
    concepto: 'Clasificación completa de los sustantivos según su significado y forma: comunes, propios, concretos, abstractos, individuales, colectivos, contables e incontables.',
    ejemplo: 'Esperanza (sustantivo abstracto, incontable).',
    consejo: 'Repasa todos los rasgos gramaticales al analizar un sustantivo.',
  },
  '6ep_s4_sub2': {
    concepto: 'La evolución de nuestro idioma a través de palabras antiguas (arcaísmos), nuevas (neologismos) y préstamos de otros idiomas (extranjerismos).',
    ejemplo: 'Software, hardware, tuit (extranjerismos y neologismos habituales).',
    consejo: 'Adapta los extranjerismos a la grafía española cuando sea posible.',
  },
  '6ep_s4_sub3': {
    concepto: 'Estudio avanzado de los adjetivos y de las normas especiales de acentuación en palabras compuestas y cultismos.',
    ejemplo: 'Físico-químico (ambas partes conservan su propia tilde).',
    consejo: 'En palabras compuestas unidas por guion, cada elemento mantiene su tilde original.',
  },
  '6ep_s5_sub1': {
    concepto: 'El paradigma verbal completo nos enseña todas las formas, modos y tiempos (simples y compuestos) de los verbos regulares e irregulares.',
    ejemplo: 'Hubiera cantado (pretérito pluscuamperfecto de subjuntivo).',
    consejo: 'Domina las desinencias y los verbos irregulares modelo.',
  },
  '6ep_s5_sub2': {
    concepto: 'El grupo nominal complejo incluye complementos del nombre como la aposición (que explica o detalla el núcleo) y el sintagma preposicional.',
    ejemplo: 'Madrid, capital de España (la aposición va entre comas).',
    consejo: 'La aposición explicativa siempre se escribe entre comas.',
  },
  '6ep_s5_sub3': {
    concepto: 'Estudio de los adverbios y de la riqueza plurilingüe y sociolingüística de las distintas lenguas que se hablan en España.',
    ejemplo: 'Diversidad lingüística y cultural en el territorio español.',
    consejo: 'Valora y respeta la pluralidad y riqueza de todas las lenguas cooficiales.',
  },
  '6ep_s6_sub1': {
    concepto: 'Diferenciación clara entre determinantes y pronombres (demostrativos, posesivos, indefinidos, numerales) según acompañen o sustituyan al nombre.',
    ejemplo: 'Muchos niños vinieron; muchos aprobaron (determinante vs pronombre).',
    consejo: 'Comprueba si la palabra lleva un sustantivo al lado o va sola sustituyéndolo.',
  },
  '6ep_s6_sub2': {
    concepto: 'Acentuación avanzada de diptongos, triptongos e hiatos en secuencias vocálicas complejas y cultismos.',
    ejemplo: 'Estáis (triptongo), búho (hiato con h intercalada).',
    consejo: 'La h intercalada no impide que se forme un hiato si hay dos vocales abiertas/cerradas fuertes.',
  },
  '6ep_s6_sub3': {
    concepto: 'Grados superlativos absolutos cultos (-érrimo) y sintaxis avanzada del grupo verbal.',
    ejemplo: 'Pulcro -> pulérrimo; mísero -> misérrimo.',
    consejo: 'Emplea las formas superlativas cultas correspondientes.',
  },
  '6ep_s7_sub1': {
    concepto: 'El aspecto verbal nos indica si la acción está terminada (aspecto perfecto) o si continúa desarrollándose (aspecto imperfecto).',
    ejemplo: 'Imperfecto: jugaba (en curso). Perfecto: jugué (terminada).',
    consejo: 'Recuerda que todos los tiempos verbales compuestos son de aspecto perfecto.',
  },
  '6ep_s7_sub2': {
    concepto: 'Las formas no personales (infinitivo, gerundio, participio) combinadas con otros verbos forman las perífrasis verbales (de obligación, de posibilidad...).',
    ejemplo: 'Tengo que estudiar (perífrasis de obligación).',
    consejo: 'Identifica el verbo auxiliar y la forma no personal que forman el bloque de la perífrasis.',
  },
  '6ep_s7_sub3': {
    concepto: 'Integración de los modos verbales, el uso correcto de siglas institucionales (como ONU o DNI) y abreviaturas en trabajos escritos.',
    ejemplo: 'CSIC, págs., ed. cit.',
    consejo: 'Sigue las convenciones internacionales para escribir siglas y abreviaturas.',
  },
  '6ep_s8_sub1': {
    concepto: 'Modos imperativo y condicional combinados con signos de puntuación avanzados como el punto y coma para organizar el discurso.',
    ejemplo: 'Haz lo que te pedí; de lo contrario, habrá consecuencias.',
    consejo: 'Utiliza el punto y coma para separar oraciones largas y relacionadas entre sí.',
  },
  '6ep_s8_sub2': {
    concepto: 'Análisis sintáctico completo: Predicado nominal (verbo copulativo + atributo) y Predicado verbal (verbo con Objeto Directo, Indirecto, Circunstanciales...).',
    ejemplo: 'El profesor explicó la lección (Objeto Directo) a los alumnos (Objeto Indirecto).',
    consejo: 'Utiliza las pruebas de sustitución (lo, le, la) para identificar los complementos del verbo.',
  },
  '6ep_s8_sub3': {
    concepto: 'Coordinación y subordinación: estudio de las conjunciones y nexos que unen distintas oraciones para formar oraciones compuestas.',
    ejemplo: 'Estudió mucho, pero no aprobó (oración coordinada adversativa).',
    consejo: 'Localiza el nexo de unión entre las proposiciones para clasificarlas correctamente.',
  },
};

export const obtenerExplicacionTeoricaBase = (
  titulo: string,
  descripcion: string
): TeoriaInfantil => {
  return {
    concepto: `${descripcion} En este tema exploraremos "${titulo}" de forma sencilla con explicaciones claras y ejemplos prácticos para aprender paso a paso.`,
    ejemplo: `Observa con atención cada ejemplo del tema "${titulo}" antes de resolver las actividades prácticas.`,
    consejo: 'Lee despacio la pregunta completa y analiza cada opción con calma.',
  };
};

export const obtenerExplicacionTeoricaSubcontenido = (
  subcontenido: { id: string; titulo: string; descripcion: string },
  curso: string,
  approvedProposals: CurriculumProposal[] = []
): TeoriaInfantil => {
  const base = TEORIAS_POR_ID[subcontenido.id] || obtenerExplicacionTeoricaBase(subcontenido.titulo, subcontenido.descripcion);
  const cursoNorm = normalizeCursoStr(curso);
  const teoriaItemId = `teoria__${subcontenido.id}`;

  const relevantes = [...approvedProposals]
    .filter(
      (p) =>
        (p.estado === 'aprobada_ia' || p.estado === 'aprobada') &&
        p.modulo === 'subo_nivel' &&
        p.tipologia === 'teoria_subcontenido' &&
        normalizeCursoStr(p.curso) === cursoNorm &&
        (p.actividadOrigenId === teoriaItemId ||
          p.subgrupoId === `${subcontenido.id}::teoria` ||
          p.subgrupoId === subcontenido.id)
    )
    .reverse();

  if (relevantes.length === 0) return base;

  let result = { ...base };
  for (const prop of relevantes) {
    if (prop.tipoAccion === 'eliminar') continue;
    try {
      const payload = JSON.parse(prop.datosActividadJson || '{}');
      if (typeof payload.concepto === 'string' && payload.concepto.temp?.trim?.()) {
        result.concepto = payload.concepto.trim();
      }
      if (typeof payload.ejemplo === 'string' && payload.ejemplo.trim()) {
        result.ejemplo = payload.ejemplo.trim();
      }
      if (typeof payload.consejo === 'string' && payload.consejo.trim()) {
        result.consejo = payload.consejo.trim();
      }
    } catch {
      // Ignorar JSON malformado
    }
  }

  return result;
};
