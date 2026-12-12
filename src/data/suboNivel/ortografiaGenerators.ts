import { PackActividades, op, hueco, ordenar, parejas, clasifica, flash } from './typesAndHelpers';

// 1. 2ep_s1_sub1: Letras, sílabas y palabras
export function genLetrasSilabasPalabras(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🥁 ¿Cómo se separa en sílabas la palabra "ESCUELA"?', ['es - cue - la', 'e - scue - la', 'es - cu - e - la', 'es - cuel - a'], '¡Muy bien! "Es-cue-la" tiene 3 sílabas.'),
      ordenar(`${id}_p2`, 'practicar', '🧩 Ordena las sílabas para formar la palabra:', ['la-', 'pi-', 'ce-', 'ro'], '¡Genial! Has formado la palabra "lapicero".'),
      hueco(`${id}_p3`, 'practicar', '👏 La palabra "ma - ri - po - ______" tiene 4 sílabas. ¿Cuál falta?', ['sa', 'za', 'ta', 'pa'], '¡Perfecto! Ma-ri-po-sa tiene 4 golpes de voz.'),
      parejas(`${id}_p4`, 'practicar', '🔗 Une cada palabra con su número de sílabas:', ['Sol ➔ 1 sílaba', 'Casa ➔ 2 sílabas', 'Pelota ➔ 3 sílabas', 'Mariposa ➔ 4 sílabas'], '¡Estupendo! Cada golpe de voz cuenta una sílaba.'),
      clasifica(`${id}_p5`, 'practicar', '🔍 La letra "P" es una letra. ¿Qué es "SOL"?', ['Una palabra de 1 sílaba', 'Una letra suelta'], '¡Exacto! "Sol" es una palabra completa con significado.'),
      op(`${id}_p6`, 'practicar', '📏 ¿Cuál de estas palabras tiene solo 1 sílaba?', ['PAN', 'MESA', 'CAMINO', 'VENTANA'], '¡Bien hecho! "Pan" se dice en un solo golpe de voz.'),
      ordenar(`${id}_p7`, 'practicar', '🧩 Ordena las sílabas para descubrir el animal:', ['ca-', 'ba-', 'llo'], '¡Fantástico! Ca-ba-llo tiene 3 sílabas.'),
      hueco(`${id}_p8`, 'practicar', '🛠️ Si juntas "bar" y "co", formas la palabra ______.', ['barco', 'barca', 'barbero', 'balcón'], '¡Muy bien! Bar + co forma "barco".'),
      clasifica(`${id}_p9`, 'practicar', '🥁 ¿Cuántas sílabas tiene la palabra "ga-lle-ta"?', ['3 sílabas', '4 sílabas'], '¡Correcto! Ga-lle-ta tiene 3 sílabas.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cómo se forman las palabras?', ['Juntando letras en sílabas y sílabas en palabras', 'Escribiendo letras sin orden', 'Usando solo vocales sueltas', 'Dibujando signos sin letras'], '¡Excelente! Las letras forman sílabas y las sílabas forman palabras.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué sílaba ha aparecido?', 'BRA', ['BRA', 'BLA', 'PRA', 'TRA'], '¡Vista rápida! Viste la sílaba BRA.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Cuántas sílabas tiene "es-tre-lla"?', ['3 sílabas', '2 sílabas'], '¡Muy bien! Es-tre-lla tiene 3 golpes de voz.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra de 1 sílaba ha aparecido?', 'MAR', ['MAR', 'SOL', 'LUZ', 'SAL'], '¡Genial! MAR tiene una sola sílaba.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena las sílabas rápido:', ['plá-', 'ta-', 'no'], '¡Perfecto! Plá-ta-no tiene 3 sílabas.', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ Completa la palabra: "cam - ____ - na".', ['pa', 'ta', 'ma', 'la'], '¡Exacto! Cam-pa-na.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une las dos mitades de cada palabra:', ['pe ➔ lota', 'ca ➔ misa', 'za ➔ pato', 'li ➔ breta'], '¡Qué velocidad uniendo sílabas!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Qué palabra es más larga?', ['chocolate (4 sílabas)', 'tigre (2 sílabas)'], '¡Muy bien! Cho-co-la-te tiene 4 sílabas.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué animal de 2 sílabas viste?', 'TIGRE', ['TIGRE', 'CEBRA', 'LEÓN', 'OSO'], '¡Bien! Ti-gre tiene 2 sílabas.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Une "fút" + "bol" para formar ______.', ['fútbol', 'pelota', 'balón', 'gol'], '¡Golazo! Fút + bol = fútbol.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuántas sílabas tiene "a-ven-tu-ra"?', ['4 sílabas', '2 sílabas', '3 sílabas', '5 sílabas'], '¡Campeón! A-ven-tu-ra tiene 4 sílabas.', 6000),
    ],
  };
}

// 2. 2ep_s1_sub2: Nombres con mayúsculas
export function genMayusculas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔍 ¿Qué palabra lleva mayúscula por ser nombre de persona?', ['Sofía', 'niña', 'amiga', 'hermana'], '¡Bien! Los nombres propios de personas empiezan con mayúscula.'),
      hueco(`${id}_p2`, 'practicar', '✉️ Completa la oración: "Mi prima vive en la ciudad de ______."', ['Madrid', 'pueblo', 'barrio', 'calle'], '¡Muy bien! Los nombres de ciudades llevan mayúscula inicial.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada clase con su ejemplo en mayúscula:', ['Persona ➔ Mateo', 'Ciudad ➔ Sevilla', 'Mascota ➔ Toby', 'Río ➔ Ebro'], '¡Genial! Todos los nombres propios empiezan con mayúscula.'),
      clasifica(`${id}_p4`, 'practicar', '🐾 "Toby" es el nombre de un cachorro. ¿Lleva mayúscula?', ['Sí, es un nombre propio', 'No, es un nombre común'], '¡Exacto! El nombre propio de una mascota va con mayúscula.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras para formar la oración:', ['Lucas', 'lee', 'un', 'cuento.'], '¡Perfecto! Empieza con mayúscula y termina con punto.'),
      hueco(`${id}_p6`, 'practicar', '🏫 Completa la frase: "Hoy llega a clase nuestra amiga ______."', ['Martina', 'compañera', 'alumna', 'amiga'], '¡Estupendo! Martina es nombre propio y lleva mayúscula.'),
      op(`${id}_p7`, 'practicar', '🌍 ¿Qué palabra es un nombre propio de país?', ['España', 'montaña', 'playa', 'bosque'], '¡Correcto! Los países también empiezan con mayúscula.'),
      clasifica(`${id}_p8`, 'practicar', '📖 Al empezar una frase después de un punto, ¿qué letra usamos?', ['Mayúscula', 'Minúscula'], '¡Muy bien! Toda oración empieza con letra mayúscula.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración con dos nombres propios:', ['Elena', 'y', 'Pablo', 'juegan', 'juntos.'], '¡Genial! Elena va con mayúscula al inicio y Pablo por ser nombre propio.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuándo escribimos mayúscula inicial?', ['Al empezar una frase y en nombres propios', 'Solo al final de la frase', 'En todos los adjetivos', 'Solo en los días de la semana'], '¡Campeón! Recuerda usar mayúscula al inicio y en nombres propios.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué nombre propio ha aparecido?', 'Sofía', ['Sofía', 'Lucía', 'Paula', 'Clara'], '¡Muy bien! Sofía empieza con mayúscula.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Qué palabra es un nombre propio?', ['Barcelona', 'ciudad'], '¡Exacto! Barcelona es el nombre de una ciudad.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué ciudad has visto en la pantalla?', 'Valencia', ['Valencia', 'Sevilla', 'Granada', 'Bilbao'], '¡Vista de águila! Valencia lleva mayúscula.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena rápido la oración:', ['Valeria', 'salta', 'a', 'la', 'comba.'], '¡Genial! Empieza por Valeria con mayúscula.', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ Completa con el nombre propio: "Vamos de excursión con ______."', ['Paula', 'todos', 'ellos', 'ellas'], '¡Muy bien! Paula lleva mayúscula inicial.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada nombre común con un nombre propio:', ['Niño ➔ Hugo', 'Niña ➔ Alba', 'Ciudad ➔ Toledo', 'Perro ➔ Chispa'], '¡Excelente rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿La palabra "mesa" lleva mayúscula en mitad de una frase?', ['No, es un nombre común', 'Sí, siempre va en mayúscula'], '¡Correcto! "Mesa" es común y va en minúscula.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué nombre de mascota viste?', 'Toby', ['Toby', 'Luna', 'Coco', 'Nube'], '¡Bien! Toby lleva mayúscula inicial.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "El río ______ pasa por Zaragoza."', ['Ebro', 'agua', 'puente', 'barco'], '¡Exacto! Ebro es nombre propio de río.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál de estas palabras es un nombre propio?', ['Alejandro', 'colegio', 'cuaderno', 'lápiz'], '¡Campeón! Alejandro es nombre propio de persona.', 6000),
    ],
  };
}

// 3. 2ep_s1_sub3: El punto
export function genElPunto(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🛑 ¿Para qué sirve el punto en una oración?', ['Para indicar que la idea ha terminado', 'Para preguntar algo', 'Para gritar fuerte', 'Para unir dos palabras'], '¡Exacto! El punto marca el final de una oración y nos hace descansar.'),
      hueco(`${id}_p2`, 'practicar', '✏️ Completa el final de la oración: "El sol brilla en el cielo ______"', ['.', ',', '(', ':'], '¡Muy bien! Cerramos la oración con un punto.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada clase de punto con su lugar:', ['Punto y seguido ➔ Separa oraciones en el mismo párrafo', 'Punto y aparte ➔ Cambia de párrafo', 'Punto final ➔ Cierra todo el texto', 'Mayúscula ➔ Va después del punto'], '¡Genial! Ya conoces los tipos de punto.'),
      clasifica(`${id}_p4`, 'practicar', '📖 Después de un punto y seguido, ¿cómo empieza la siguiente palabra?', ['Con mayúscula', 'Con minúscula'], '¡Correcto! Tras el punto siempre escribimos mayúscula.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras hasta llegar al punto final:', ['El', 'tren', 'llega', 'a', 'la', 'estación.'], '¡Perfecto! El punto cierra la oración.'),
      op(`${id}_p6`, 'practicar', '📄 ¿Qué punto usamos para empezar un párrafo nuevo en el renglón de abajo?', ['Punto y aparte', 'Punto y seguido', 'Punto final', 'Coma'], '¡Muy bien! El punto y aparte separa párrafos distintos.'),
      hueco(`${id}_p7`, 'practicar', '📚 "Fin de la historia." Aquí usamos el punto ______.', ['final', 'seguido', 'aparte', 'primero'], '¡Estupendo! El punto final termina todo el texto.'),
      clasifica(`${id}_p8`, 'practicar', '🗣️ Cuando lees y ves un punto, ¿qué haces con la voz?', ['Haces una pausa larga', 'Lees más deprisa'], '¡Exacto! El punto pide una pausa clara para respirar.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Construye esta oración acabada en punto:', ['Mi', 'perro', 'duerme', 'en', 'su', 'cama.'], '¡Excelente orden!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Dónde se coloca el punto final?', ['Al terminar todo el texto', 'Antes de la primera palabra', 'En mitad de una palabra', 'Encima de las vocales'], '¡Campeón del punto!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué tipo de punto apareció?', 'Punto final', ['Punto final', 'Punto y coma', 'Coma', 'Guion'], '¡Muy bien! El punto final cierra el escrito.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Qué signo cierra "Hoy vamos al parque."?', ['Un punto', 'Una coma'], '¡Exacto! Termina con un punto.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué clase de punto viste?', 'Punto y seguido', ['Punto y seguido', 'Punto y aparte', 'Punto final', 'Dos puntos'], '¡Vista rápida! El punto y seguido sigue en el mismo párrafo.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena la oración rápida:', ['La', 'luna', 'sale', 'de', 'noche.'], '¡Genial! Termina con punto.', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ El punto y ______ separa dos párrafos distintos.', ['aparte', 'seguido', 'final', 'medio'], '¡Correcto! Punto y aparte.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Relaciona cada frase con su cierre:', ['Hoy hace calor ➔ Punto final .', 'Sigo el párrafo ➔ Punto y seguido .', 'Nuevo párrafo ➔ Punto y aparte .', 'Tras el punto ➔ Letra mayúscula'], '¡Perfecto!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "Llegó el verano. Hace calor.", ¿qué punto hay?', ['Punto y seguido', 'Punto final'], '¡Muy bien! Las dos frases están en el mismo párrafo.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué oración viste en pantalla?', 'El sol calienta.', ['El sol calienta.', 'La lluvia cae.', 'El viento sopla.', 'La nieve brilla.'], '¡Capturada al vuelo!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Terminó el cuento." Lleva punto ______.', ['final', 'seguido', 'primero', 'alto'], '¡Bien! Punto final.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué letra va siempre después de un punto?', ['Mayúscula', 'Minúscula', 'Un número', 'Una coma'], '¡Campeón del punto!', 6000),
    ],
  };
}

// 4. 3ep_s1_sub2: El punto y la coma
export function genPuntoYComa(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '⏸️ ¿Para qué sirve la coma (,) en una lista de palabras?', ['Para separar los elementos de una enumeración', 'Para terminar todo el texto', 'Para hacer una pregunta', 'Para empezar un cuento'], '¡Exacto! La coma separa palabras seguidas, como "peras, manzanas y uvas".'),
      hueco(`${id}_p2`, 'practicar', '🎒 Completa la lista: "En mi mochila llevo libros, estuche, goma ______ regla."', ['y', ',', '.', ':'], '¡Muy bien! Antes del último elemento de la lista usamos "y" en vez de coma.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada signo con su función:', ['Coma , ➔ Pausa breve en una lista', 'Punto y seguido . ➔ Separa oraciones en un párrafo', 'Punto y aparte . ➔ Inicia otro párrafo', 'Punto final . ➔ Termina el texto'], '¡Perfecto! Conoces muy bien las pausas.'),
      clasifica(`${id}_p4`, 'practicar', '🗣️ ¿En qué oración la coma separa a la persona a quien hablamos?', ['Marta, pásame el cuaderno.', 'Marta lee un libro.'], '¡Exacto! Ponemos coma después del nombre de la persona a la que nos dirigimos.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta enumeración con comas:', ['Compré', 'pan,', 'leche,', 'queso', 'y', 'fruta.'], '¡Genial! Cada palabra lleva su coma y la última va con "y".'),
      hueco(`${id}_p6`, 'practicar', '🍎 Completa: "Mis colores favoritos son el rojo, el azul ______ el verde."', ['y', ',', '.', ';'], '¡Muy bien! La "y" cierra la enumeración.'),
      op(`${id}_p7`, 'practicar', '🛑 ¿Qué diferencia hay entre la coma y el punto?', ['La coma hace una pausa corta; el punto cierra una oración', 'Son exactamente iguales', 'La coma va solo al final del libro', 'El punto separa palabras de una lista'], '¡Correcto! La coma es una pausa breve y el punto cierra la idea.'),
      clasifica(`${id}_p8`, 'practicar', '📖 En "Ayer vi leones, tigres, cebras y jirafas.", ¿para qué sirven las comas?', ['Para separar los animales de la lista', 'Para cerrar el párrafo'], '¡Exacto! Separan los elementos de la enumeración.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase llamando a un amigo:', ['Carlos,', 'ven', 'a', 'jugar', 'con', 'nosotros.'], '¡Excelente uso de la coma con el nombre!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué escribimos antes del último elemento de una enumeración?', ['La letra "y" (o "e")', 'Dos puntos', 'Un punto y aparte', 'Tres comas'], '¡Campeón del punto y la coma!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué lista con comas has visto?', 'pan, leche y miel', ['pan, leche y miel', 'agua y sal', 'mesa y silla', 'sol y luna'], '¡Vista veloz! Pan, leche y miel.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Qué signo pide una pausa más corta?', ['La coma (,)', 'El punto (.)'], '¡Bien! La coma marca una pausa breve.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué nombre iba seguido de coma?', 'Lucas,', ['Lucas,', 'Sofía.', 'Marta:', 'Hugo!'], '¡Perfecto! "Lucas," llama su atención.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena rápido la lista:', ['Traje', 'gafas,', 'gorra', 'y', 'toalla.'], '¡Muy ágil!', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ "Necesito lápiz, goma ______ tijeras."', ['y', ',', '.', ':'], '¡Bien! La "y" une el último elemento.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido:', ['Lista ➔ Usa comas', 'Cierre de texto ➔ Punto final', 'Llamar a alguien ➔ Nombre, ...', 'Último elemento ➔ ... y ...'], '¡Genial!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ Después de una coma, ¿escribimos minúscula (si no es nombre propio)?', ['Sí, escribimos minúscula', 'No, siempre mayúscula'], '¡Exacto! Después de la coma seguimos con minúscula.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué enumeración viste?', 'rojo, verde y azul', ['rojo, verde y azul', 'lunes y martes', 'alto y bajo', 'cerca y lejos'], '¡Ojo de lince!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Mamá ______ hoy he leído dos capítulos." ¿Qué signo falta?', [',', '.', '¿', '¡'], '¡Muy bien! "Mamá," lleva coma porque le hablamos a ella.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración usa bien la coma en una lista?', ['Tengo canicas, cromos y peonzas.', 'Tengo, canicas cromos y peonzas.', 'Tengo canicas cromos, y peonzas.', 'Tengo canicas y cromos, peonzas.'], '¡Campeón absoluto de la coma y el punto!', 6000),
    ],
  };
}

// 5. 2ep_s5_sub3 & 3ep_s1_sub3: Interrogación y exclamación
export function genInterrogacionExclamacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '❓ ¿Cuándo usamos los signos de interrogación (¿ ?)?', ['Cuando hacemos una pregunta', 'Cuando terminamos una lista', 'Cuando nombramos una ciudad', 'Cuando escribimos una fecha'], '¡Exacto! Los signos ¿ ? sirven para preguntar.'),
      hueco(`${id}_p2`, 'practicar', '🎉 Completa la frase de alegría: "______Qué buena noticia me has dado______"', ['¡ ... !', '¿ ... ?', '( ... )', ', ... .'], '¡Muy bien! La emoción y alegría llevan signos de exclamación ¡ !.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con su intención:', ['¿Cómo te llamas? ➔ Pregunta', '¡Qué alegría verte! ➔ Sorpresa o alegría', 'Hoy es martes. ➔ Información normal', '¿A qué hora jugamos? ➔ Pregunta'], '¡Excelente!'),
      clasifica(`${id}_p4`, 'practicar', '🔍 En español, ¿cuántos signos necesita una pregunta?', ['Dos: uno al abrir (¿) y otro al cerrar (?)', 'Solo uno al final (?)'], '¡Muy bien! En español siempre ponemos el signo al principio y al final.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras para formar una pregunta:', ['¿Dónde', 'está', 'tu', 'mochila', 'nueva?'], '¡Perfecto! Empieza con ¿ y termina con ?.'),
      hueco(`${id}_p6`, 'practicar', '❓ Elige el signo que abre esta pregunta: "______Quieres venir a jugar?"', ['¿', '¡', '.', ','], '¡Genial! Abrimos las preguntas con ¿.'),
      op(`${id}_p7`, 'practicar', '⚽ ¿Cuál de estas oraciones expresa entusiasmo?', ['¡Menudo golazo has marcado!', '¿Cuántos goles has marcado?', 'Has marcado un gol.', 'El balón es blanco.'], '¡Golazo! Los signos ¡ ! muestran emoción.'),
      clasifica(`${id}_p8`, 'practicar', '📖 Después del signo de cierre "?" o "!", ¿se pone además un punto?', ['No, el propio signo ya cierra la oración', 'Sí, siempre se pone un punto detrás'], '¡Muy bien! Nunca ponemos punto después de ? o !.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase exclamativa:', ['¡Qué', 'bonito', 'es', 'este', 'dibujo!'], '¡Qué bonito orden!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué signos usamos para expresar miedo, sorpresa o alegría?', ['¡ ! (exclamación)', '¿ ? (interrogación)', ', (coma)', '- (guion)'], '¡Campeón de la entonación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué signos llevaba la frase?', '¿Qué hora es?', ['Interrogación (¿ ?)', 'Exclamación (¡ !)', 'Comas (,)', 'Guiones (-)'], '¡Muy bien! Era una pregunta.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ La frase "¡Qué susto!" expresa...', ['Sorpresa o susto (exclamación)', 'Una pregunta (interrogación)'], '¡Exacto! Es una exclamación.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra de alegría viste?', '¡Bravo!', ['¡Bravo!', '¿Bravo?', 'Bravo.', 'Bravo,'], '¡Bravo! Lleva exclamación.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena rápido la pregunta:', ['¿Quién', 'viene', 'al', 'parque?'], '¡Excelente rapidez!', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ Completa: "______Qué divertido es leer______"', ['¡ ... !', '¿ ... ?', ', ... .', ': ... ;'], '¡Muy bien! Expresa alegría.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada signo con su frase:', ['¿ ? ➔ ¿Cuántos años tienes?', '¡ ! ➔ ¡Feliz cumpleaños!', '. ➔ Hoy hace buen día.', ', ➔ Pan, queso y jamón.'], '¡Genial!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"¡Socorro!" es una oración exclamativa?', ['Sí, lleva signos ¡ !', 'No, es una pregunta'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué pregunta viste?', '¿Vienes?', ['¿Vienes?', '¡Vienes!', 'Vienes.', 'Vienes,'], '¡Vista veloz!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Abre la exclamación: "______Qué gran sorpresa!"', ['¡', '¿', '.', ','], '¡Bien! Siempre abrimos con ¡.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 Elige la pregunta escrita con sus dos signos:', ['¿Te gusta la música?', 'Te gusta la música?', '¿Te gusta la música', 'Te gusta la música.'], '¡Campeón de la interrogación y exclamación!', 6000),
    ],
  };
}

// 6. 4ep_s3_sub3: Signos de puntuación e intención comunicativa
export function genSignosPuntuacionIntencion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🗣️ ¿Qué intención tiene la oración "¿Podrías prestarme tu lápiz?"?', ['Preguntar o pedir algo con amabilidad', 'Expresar sorpresa fuerte', 'Dar una orden seca', 'Negar un hecho'], '¡Muy bien! Las oraciones interrogativas buscan una respuesta o piden algo.'),
      hueco(`${id}_p2`, 'practicar', '🎭 Completa la acotación teatral con dos puntos: "Presentador ______ ¡Bienvenidos al festival!"', [':', ',', ';', '?'], '¡Exacto! Los dos puntos introducen las palabras textuales de alguien.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada signo con su intención:', ['¿ ? ➔ Preguntar con curiosidad', '¡ ! ➔ Expresar emociones intensas', '... ➔ Dejar una idea en suspenso', ': ➔ Anunciar una explicación o lista'], '¡Genial! Cada signo guía nuestra lectura.'),
      clasifica(`${id}_p4`, 'practicar', '🤔 ¿Para qué sirven los puntos suspensivos (...) en "Abrí la caja y vi..."?', ['Para crear intriga o dejar la frase sin acabar', 'Para cerrar una lista sin pausas'], '¡Correcto! Los tres puntos suspensivos añaden misterio o dejan algo abierto.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración enunciativa afirmativa:', ['Mañana', 'visitaremos', 'el', 'museo', 'de', 'ciencia.'], '¡Perfecto! Informa de un hecho con claridad.'),
      hueco(`${id}_p6`, 'practicar', '📢 Para indicar una orden o ruego decimos: "¡______ silencio en la sala!"', ['Guardad', 'Guardamos', 'Guardaron', 'Guardaban'], '¡Muy bien! Las oraciones exhortativas dan órdenes o consejos.'),
      op(`${id}_p7`, 'practicar', '🌟 ¿Qué intención expresa "¡Ojalá nieve este invierno!"?', ['Deseo (oración desiderativa)', 'Duda (oración dubitativa)', 'Pregunta (interrogativa)', 'Negación (negativa)'], '¡Exacto! "Ojalá" expresa un deseo.'),
      clasifica(`${id}_p8`, 'practicar', '🎲 En "Quizás vayamos al cine.", ¿qué intención tiene el hablante?', ['Expresar duda o posibilidad', 'Dar una orden firme'], '¡Bien! "Quizás" y "tal vez" expresan duda.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase con dos puntos:', ['Trae', 'dos', 'cosas:', 'agua', 'y', 'gorra.'], '¡Genial! Los dos puntos anuncian la lista.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuántos puntos forman los puntos suspensivos?', ['Exactamente tres (...)', 'Dos (..)', 'Cuatro (....)', 'Cinco (.....)'], '¡Campeón de la puntuación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué intención tenía el mensaje?', '¡Ojalá ganemos!', ['Deseo', 'Pregunta', 'Negación', 'Duda'], '¡Bien! Expresa un deseo.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Los puntos suspensivos son siempre tres?', ['Sí, siempre tres (...)', 'No, pueden ser cinco'], '¡Correcto! Siempre son tres.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué signo viste delante de la lista?', 'Colores: rojo y azul', ['Dos puntos (:)', 'Comillas (" ")', 'Paréntesis ( )', 'Punto y coma (;)'], '¡Exacto! Los dos puntos anuncian la enumeración.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena rápido la oración dubitativa:', ['Tal', 'vez', 'llegue', 'pronto.'], '¡Muy ágil!', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ "Llamaron a la puerta y ______" (intriga).', ['...', ',', ':', ';'], '¡Bien! Los puntos suspensivos crean suspense.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Relaciona rápido:', ['Enunciativa ➔ Cuenta un hecho', 'Interrogativa ➔ Hace una pregunta', 'Desiderativa ➔ Expresa un deseo', 'Dubitativa ➔ Expresa una duda'], '¡Perfecto!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ "¿Vienes hoy?" tiene intención...', ['Interrogativa', 'Exhortativa'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué frase exhortativa viste?', '¡Recoge tu mesa!', ['¡Recoge tu mesa!', '¿Recoges tu mesa?', 'Tal vez recoja.', 'Recogí la mesa.'], '¡Bien! Da una indicación directa.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Estaba dormido ______" para indicar que el relato sigue.', ['...', '.', '?', '!'], '¡Muy bien!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué signo anuncia una cita textual o una enumeración?', ['Los dos puntos (:)', 'La coma (,)', 'El guion (-)', 'El punto final (.)'], '¡Campeón de los signos e intenciones!', 6000),
    ],
  };
}

// 7. 6ep_s3_sub3: Acentuación y puntuación compleja (tilde diacrítica, dos puntos y comillas)
export function genPuntuacionYAcentuacionCompleja(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎯 ¿Para qué sirve la tilde diacrítica?', ['Para distinguir palabras iguales que significan cosas distintas', 'Para alargar una vocal al leer', 'Para indicar que la palabra es larga', 'Para marcar el final de un verso'], '¡Exacto! Por ejemplo: "tú" (pronombre) frente a "tu" (posesivo).'),
      hueco(`${id}_p2`, 'practicar', '🍵 Completa con la tilde diacrítica correcta: "A mí me gusta tomar ______ caliente por la tarde."', ['té', 'te', 'tú', 'tu'], '¡Muy bien! "Té" (bebida) lleva tilde; "te" (pronombre) no lleva.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con tilde diacrítica y su significado:', ['Él ➔ Pronombre personal', 'Sí ➔ Afirmación', 'Sé ➔ Verbo saber o ser', 'Más ➔ Cantidad'], '¡Genial! Estas tildes evitan confusiones.'),
      clasifica(`${id}_p4`, 'practicar', '💬 ¿Para qué usamos las comillas (" ") en "Cervantes escribió: «En un lugar de la Mancha...»"?', ['Para reproducir las palabras exactas de alguien', 'Para separar elementos de una lista'], '¡Exacto! Las comillas encierran citas textuales.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos puntos y comillas:', ['Ana', 'dijo:', '"Me', 'encanta', 'leer."'], '¡Perfecto! Dos puntos antes de la cita y comillas rodeándola.'),
      hueco(`${id}_p6`, 'practicar', '👉 Completa con el pronombre tónico: "Quiero que ______ vengas conmigo al museo."', ['tú', 'tu', 'mí', 'mi'], '¡Bien! "Tú" lleva tilde cuando sustituye a una persona.'),
      op(`${id}_p7`, 'practicar', '✉️ ¿Qué signo ponemos después del saludo de una carta, como en "Querida abuela"?', ['Dos puntos (:)', 'Punto y coma (;)', 'Puntos suspensivos (...)', 'Comillas (" ")'], '¡Correcto! Después del saludo inicial de una carta van dos puntos.'),
      clasifica(`${id}_p8`, 'practicar', '⚖️ En "Este regalo es para mí.", ¿por qué lleva tilde "mí"?', ['Porque es un pronombre personal', 'Porque es un determinante posesivo'], '¡Exacto! "Mí" (pronombre) lleva tilde; "mi" (posesivo, como "mi libro") no.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la oración diferenciando "él" y "el":', ['Él', 'siempre', 'guarda', 'el', 'secreto.'], '¡Genial! "Él" es pronombre y "el" es artículo.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿En qué oración "más" lleva tilde por indicar cantidad?', ['Quiero más fruta, por favor.', 'Quise ir, mas no pude.', 'Me voy ahora, mas volveré.', 'Lo intentó, mas fue difícil.'], '¡Campeón! "Más" de cantidad lleva tilde; "mas" equivalente a "pero" no lleva.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con tilde diacrítica viste?', 'SÉ', ['SÉ', 'SE', 'DE', 'EL'], '¡Bien! "Sé" del verbo saber o ser lleva tilde.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Dime si vienes", ¿"si" lleva tilde?', ['No, es una condición (sin tilde)', 'Sí, es una afirmación'], '¡Exacto! Solo lleva tilde cuando significa afirmación ("Sí, voy").', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué signo rodeaba el título o cita?', '"El Quijote"', ['Comillas (" ")', 'Paréntesis ( )', 'Rayas (—)', 'Corchetes [ ]'], '¡Vista de lince!', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena rápido la oración con diacríticos:', ['Tú', 'tienes', 'tu', 'propia', 'opinión.'], '¡Genial! Tú (pronombre) y tu (posesivo).', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ Completa: "El profesor nos ______ buenas noticias." (verbo dar)', ['dé', 'de', 'sé', 'se'], '¡Muy bien! "Dé" del verbo dar lleva tilde diacrítica.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja el par diacrítico:', ['De ➔ Preposición', 'Dé ➔ Verbo dar', 'Te ➔ Pronombre', 'Té ➔ Infusión o bebida'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En una carta: "Estimado amigo:", ¿está bien puntuado?', ['Sí, lleva dos puntos tras el saludo', 'No, debe llevar comillas'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué frase con "aún" (todavía) viste?', 'Aún llueve', ['Aún llueve', 'Aun así', 'Ni aun hoy', 'Aun cuando'], '¡Bien! "Aún" con tilde equivale a "todavía".', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "______ libro está encima de la mesa."', ['Mi', 'Mí', 'Tú', 'Él'], '¡Exacto! "Mi" posesivo va sin tilde.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración usa correctamente las comillas y los dos puntos?', ['El guía anunció: "La visita empieza ya".', 'El guía anunció "La visita empieza ya".', 'El guía: anunció "La visita empieza ya."', '"El guía anunció:" La visita empieza ya.'], '¡Campeón de la puntuación y tilde diacrítica!', 6000),
    ],
  };
}

// 8. 2ep_s3_sub2: Regla Mp y Mb
export function genMpMb(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔔 ¿Qué letra se escribe siempre delante de P y B?', ['La letra M (mp, mb)', 'La letra N (np, nb)', 'La letra L', 'La letra R'], '¡Regla de oro! Delante de P y B siempre escribimos M.'),
      hueco(`${id}_p2`, 'practicar', '🥁 Completa la palabra con las letras adecuadas: "ta___or"', ['mb', 'nb', 'mp', 'np'], '¡Muy bien! Tambor lleva M antes de B.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con el grupo de letras que contiene:', ['Campana ➔ mp', 'Sombrero ➔ mb', 'Trompeta ➔ mp', 'Bombilla ➔ mb'], '¡Genial! Todas cumplen la regla de mp y mb.'),
      clasifica(`${id}_p4`, 'practicar', '⛺ La palabra "campamento", ¿lleva M antes de P?', ['Sí, cam-pa-men-to', 'No, lleva N'], '¡Exacto! Antes de P siempre va M.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras de la oración:', ['El', 'bombero', 'apaga', 'el', 'fuego.'], '¡Perfecto! Bombero lleva M antes de B.'),
      hueco(`${id}_p6`, 'practicar', '💡 Completa la palabra: "bo___illa"', ['mb', 'nb', 'mp', 'nv'], '¡Muy bien! Bombilla se escribe con M antes de B.'),
      op(`${id}_p7`, 'practicar', '🚑 ¿Qué palabra lleva M antes de B?', ['ambulancia', 'trompeta', 'campo', 'tiempo'], '¡Correcto! Ambulancia lleva M antes de B.'),
      clasifica(`${id}_p8`, 'practicar', '🌧️ ¿Qué grupo completa "so___rilla"?', ['mb', 'mp'], '¡Exacto! Sombrilla se escribe con M antes de B.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas de la palabra con MP:', ['cam-', 'pa-', 'na'], '¡Muy bien! Cam-pa-na lleva mp.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué par de palabras cumple la regla MP y MB?', ['compás y sombra', 'canto y puente', 'árbol y cielo', 'luna y sol'], '¡Campeón de mp y mb!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con MP ha aparecido?', 'CAMPANA', ['CAMPANA', 'TAMBOR', 'BOMBA', 'SOMBRA'], '¡Vista veloz! Campana lleva mp.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "tiempo", ¿qué letra va antes de la P?', ['La M', 'La N'], '¡Exacto! Tiem-po lleva M.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué instrumento con MB viste?', 'TAMBOR', ['TAMBOR', 'FLAUTA', 'VIOLÍN', 'PIANO'], '¡Genial! Tambor lleva mb.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa rápido: "ca___o de fútbol"', ['mp', 'nb', 'mb', 'np'], '¡Muy bien! Campo lleva mp.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mi', 'sombrero', 'es', 'azul.'], '¡Excelente! Sombrero lleva mb.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Completa cada palabra mentalmente y únela:', ['Ca___o ➔ mp', 'So___ra ➔ mb', 'Co___ás ➔ mp', 'Bo___ón ➔ mb'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Columpio" lleva M antes de P?', ['Sí, co-lum-pio', 'No, lleva N'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con MB viste?', 'BOMBÓN', ['BOMBÓN', 'CARAMELO', 'GALLETA', 'PASTEL'], '¡Delicioso! Bombón lleva mb.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "em___udo"', ['b', 'p', 'v', 'n'], '¡Bien! Embudo lleva mb.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál de estas palabras lleva MP?', ['lámpara', 'hambre', 'nombre', 'hombre'], '¡Campeón de mp y mb!', 6000),
    ],
  };
}

// 9. 2ep_s4_sub3: Palabras con bl y br
export function genBlBr(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📏 Delante de L y R, ¿qué letra escribimos siempre?', ['La B (bl, br)', 'La V', 'La P', 'La F'], '¡Regla de oro! Antes de L y R siempre escribimos B.'),
      hueco(`${id}_p2`, 'practicar', '☁️ Completa el color de las nubes: "___anco"', ['bl', 'vl', 'br', 'pl'], '¡Muy bien! Blanco lleva bl.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su sílaba:', ['Brazo ➔ br', 'Blusa ➔ bl', 'Libro ➔ br', 'Pueblo ➔ bl'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '🧥 ¿Qué grupo lleva la palabra "a___igo"?', ['br (abrigo)', 'bl (abligo)'], '¡Exacto! Abrigo se escribe con br.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la frase con palabras con BL y BR:', ['Bruno', 'lee', 'un', 'libro', 'blanco.'], '¡Genial! Bruno, libro y blanco llevan B.'),
      hueco(`${id}_p6`, 'practicar', '🌬️ Completa: "Sopla una suave ___isa del mar."', ['br', 'vr', 'bl', 'pr'], '¡Correcto! Brisa se escribe con br.'),
      op(`${id}_p7`, 'practicar', '🧙‍♀️ ¿Qué palabra lleva BR?', ['bruja', 'blusa', 'cable', 'niebla'], '¡Muy bien! Bruja lleva br.'),
      clasifica(`${id}_p8`, 'practicar', '🔌 En "cable", ¿qué letras hay juntas?', ['b + l (bl)', 'b + r (br)'], '¡Exacto! Ca-ble lleva bl.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas de la palabra con BL:', ['pue-', 'bli-', 'to'], '¡Perfecto! Pue-bli-to.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra contiene BL?', ['biblioteca', 'sombrero', 'cebra', 'abrazo'], '¡Campeón de bl y br!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con BL viste?', 'BLANCO', ['BLANCO', 'NEGRO', 'ROJO', 'VERDE'], '¡Ojo veloz! Blanco lleva bl.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Cebra" se escribe con B delante de R?', ['Sí, ce-bra', 'No, con V'], '¡Exacto! Siempre B antes de R.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra con BR viste?', 'BRAZO', ['BRAZO', 'MANO', 'DEDO', 'CODO'], '¡Genial! Brazo lleva br.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El ___oque de madera."', ['bl', 'vl', 'br', 'vr'], '¡Bien! Bloque lleva bl.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['La', 'liebre', 'corre', 'libre.'], '¡Muy veloz! Liebre y libre llevan br.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada palabra con bl o br:', ['Nie___a ➔ bl', 'Ca___a ➔ br', 'Ta___a ➔ bl', 'A___il ➔ br'], '¡Fantástico!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Hablar" lleva BL?', ['Sí, ha-blar', 'No, lleva BR'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué objeto de lectura viste?', 'LIBRO', ['LIBRO', 'LÁPIZ', 'GOMA', 'MESA'], '¡Bien! Libro lleva br.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "El mes de fe___ero."', ['br', 'vr', 'bl', 'vl'], '¡Exacto! Febrero lleva br.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja tiene una palabra con BL y otra con BR?', ['blusa y brocha', 'vaso y vela', 'mesa y silla', 'plato y copa'], '¡Campeón absoluto de bl y br!', 6000),
    ],
  };
}

// 10. 2ep_s6_sub2: Za, zo, zu, ce y ci
export function genZaZoZuCeCi(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🍒 Delante de las vocales E e I, ¿con qué letra escribimos el sonido Z?', ['Con C (ce, ci)', 'Con Z', 'Con S', 'Con Q'], '¡Exacto! Escribimos ce, ci con C y za, zo, zu con Z.'),
      hueco(`${id}_p2`, 'practicar', '👟 Completa el nombre de este calzado: "___pato"', ['za', 'ca', 'sa', 'ce'], '¡Muy bien! Con la vocal A escribimos za: zapato.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su sílaba inicial:', ['Zapato ➔ za', 'Zorro ➔ zo', 'Zumo ➔ zu', 'Cereza ➔ ce'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎪 ¿Con qué sílaba empieza "___rco"?', ['ci (circo)', 'zi'], '¡Correcto! Delante de I va la C: circo.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con sonido Z:', ['Celia', 'bebe', 'zumo', 'de', 'naranja.'], '¡Perfecto! Celia con C y zumo con Z.'),
      hueco(`${id}_p6`, 'practicar', '🏊 Completa: "En verano nadamos en la pis___na."', ['ci', 'zi', 'za', 'zo'], '¡Muy bien! Piscina lleva ci.'),
      op(`${id}_p7`, 'practicar', '🦊 ¿Qué palabra empieza por ZO?', ['zorro', 'cerro', 'cisne', 'cesta'], '¡Exacto! Zorro empieza por zo.'),
      clasifica(`${id}_p8`, 'practicar', '🐟 El plural de "pez" es "peces". ¿Con qué letra cambia?', ['Cambia la Z por C antes de la E', 'Mantiene la Z'], '¡Regla de oro! Pez -> peces, lápiz -> lápices.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas:', ['ca-', 'la-', 'ba-', 'za'], '¡Genial! Ca-la-ba-za termina en za.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es la regla del sonido Z?', ['Za, zo, zu con Z; ce, ci con C', 'Todo con Z siempre', 'Todo con C siempre', 'Todo con S'], '¡Campeón de za, zo, zu, ce, ci!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con Z viste?', 'ZAPATO', ['ZAPATO', 'BOTA', 'SANDALIA', 'TENIS'], '¡Ojo veloz! Zapato lleva za.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Cine" empieza por C?', ['Sí, ci-ne', 'No, empieza por Z'], '¡Exacto! Delante de I va C.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué animal viste?', 'ZORRO', ['ZORRO', 'LOBO', 'CIERVO', 'OSO'], '¡Bien! Zorro lleva zo.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "___bolla"', ['ce', 'ze', 'za', 'zo'], '¡Muy bien! Cebolla lleva ce.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'cisne', 'nada', 'feliz.'], '¡Genial! Cisne con ci.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada singular con su plural:', ['Pez ➔ Peces', 'Lápiz ➔ Lápices', 'Luz ➔ Luces', 'Nuez ➔ Nueces'], '¡Qué velocidad!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Zumo" lleva Z delante de U?', ['Sí, zu-mo', 'No, lleva C'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué fruta roja viste?', 'CEREZA', ['CEREZA', 'FRESA', 'MANZANA', 'PERA'], '¡Bien! Cereza lleva ce y za.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El plural de "cruz" es "cru___s".', ['ce', 'ze', 'ci', 'za'], '¡Exacto! Cruces con C.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué sílabas se escriben con C?', ['ce y ci', 'za y zo', 'zu y za', 'zo y zu'], '¡Campeón del sonido Z!', 6000),
    ],
  };
}

// 11. 2ep_s6_sub3: Ca, co, cu, que y qui
export function genCaCoCuQueQui(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧀 Delante de E e I, ¿cómo escribimos el sonido K?', ['Con QU (que, qui)', 'Con C (ce, ci)', 'Con G (ge, gi)', 'Con Z'], '¡Exacto! Escribimos ca, co, cu con C y que, qui con QU.'),
      hueco(`${id}_p2`, 'practicar', '🏠 Completa el nombre de nuestro hogar: "___sa"', ['ca', 'qa', 'que', 'co'], '¡Muy bien! Con la A va la C: casa.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su sílaba:', ['Casa ➔ ca', 'Coche ➔ co', 'Cuna ➔ cu', 'Queso ➔ que'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '🔢 ¿Con qué sílaba empieza "___nce" (el número 15)?', ['qui (quince)', 'ci'], '¡Correcto! Quince lleva qui.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras de la oración:', ['Quique', 'conduce', 'un', 'coche', 'rojo.'], '¡Genial! Quique lleva qui y que.'),
      hueco(`${id}_p6`, 'practicar', '🥄 Completa: "Tomamos la sopa con una ___chara."', ['cu', 'qu', 'ca', 'que'], '¡Perfecto! Cuchara lleva cu.'),
      op(`${id}_p7`, 'practicar', '🤫 En "que" y "qui", ¿suena la letra U?', ['No, la U es muda', 'Sí, suena muy fuerte', 'Suena como una O', 'Suena como una A'], '¡Muy bien! La U no se pronuncia en que y qui.'),
      clasifica(`${id}_p8`, 'practicar', '📦 ¿Qué sílaba falta en "pa___te"?', ['que (paquete)', 'ce'], '¡Exacto! Paquete lleva que.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas:', ['man-', 'te-', 'qui-', 'lla'], '¡Delicioso! Man-te-qui-lla.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja muestra bien el sonido K?', ['cama y queso', 'cama y cero', 'casa y cine', 'cuna y cima'], '¡Campeón de ca, co, cu, que, qui!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué alimento con QU viste?', 'QUESO', ['QUESO', 'PAN', 'LECHE', 'FRUTA'], '¡Ojo veloz! Queso lleva que.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Coche" empieza por CO?', ['Sí, con C ante la O', 'No, con Q'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué número con QU viste?', 'QUINCE', ['QUINCE', 'CUATRO', 'CINCO', 'DOCE'], '¡Genial! Quince lleva qui.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "___na de bebé"', ['cu', 'qu', 'ca', 'que'], '¡Bien! Cuna lleva cu.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Abro', 'un', 'paquete', 'pequeño.'], '¡Excelente! Paquete y pequeño llevan que.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Completa mentalmente y une:', ['___ma ➔ ca', '___sta ➔ co', '___bo ➔ cu', '___so ➔ que'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "esquina", ¿suena la U?', ['No, es muda', 'Sí, suena'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con CA viste?', 'CAMINO', ['CAMINO', 'QUESO', 'QUEMAR', 'QUINCE'], '¡Vista veloz!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "El ___to piso."', ['quin', 'cin', 'can', 'cun'], '¡Bien! Quinto lleva qui.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Con qué letras escribimos el sonido K ante E e I?', ['que y qui', 'ce y ci', 'ca y co', 'cu y ca'], '¡Campeón del sonido K!', 6000),
    ],
  };
}

// 12. 2ep_s7_sub3: Ga, go, gu, gue, gui, güe, ge, gi, je, ji
export function genGaGoGuGueGuiGeGiJeJi(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐱 Para que la G suene suave con A, O, U, ¿cómo la escribimos?', ['ga, go, gu (gato, gorra, gusano)', 'gue, gui', 'ja, jo, ju', 'ge, gi'], '¡Exacto! Con a, o, u la G suena suave sin añadir nada.'),
      hueco(`${id}_p2`, 'practicar', '🎸 Para que la G suene suave ante E e I, escribimos U muda: "___tarra"', ['gui', 'gi', 'ji', 'güi'], '¡Muy bien! Guitarra lleva gui con U muda.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su sonido:', ['Gato ➔ Sonido suave (ga)', 'Manguera ➔ Sonido suave con u muda (gue)', 'Pingüino ➔ Sonido con diéresis (güi)', 'Jirafa ➔ Sonido fuerte con j (ji)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🐧 En "pingüino", ¿para qué sirven los dos puntitos (¨) de la ü?', ['Para que la U sí suene al leerla', 'Para que la U sea muda'], '¡Exacto! La diéresis (¨) avisa de que la U se pronuncia: pingüino, cigüeña.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con diéresis:', ['La', 'cigüeña', 'cuida', 'su', 'nido.'], '¡Perfecto! Cigüeña lleva diéresis en güe.'),
      hueco(`${id}_p6`, 'practicar', '🚒 Completa con U muda: "Los bomberos usan la man___ra."', ['gue', 'ge', 'je', 'güe'], '¡Muy bien! Manguera lleva gue.'),
      op(`${id}_p7`, 'practicar', '🦒 ¿Qué animal se escribe con J?', ['jirafa', 'girasol', 'guitarra', 'gato'], '¡Correcto! Jirafa se escribe con J.'),
      clasifica(`${id}_p8`, 'practicar', '🌻 En "girasol", ¿cómo suena la G delante de la I?', ['Suena fuerte (como J)', 'Suena suave'], '¡Bien! Ge y gi suenan fuerte sin U en medio.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas del juguete:', ['ju-', 'gue-', 'te'], '¡Genial! Ju-gue-te lleva gue.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra lleva diéresis (¨)?', ['paragüero', 'manguera', 'guitarra', 'gelatina'], '¡Campeón de la G y la J! En "paragüero" suena la u.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué ave con diéresis viste?', 'CIGÜEÑA', ['CIGÜEÑA', 'GAVIOTA', 'ÁGUILA', 'PALOMA'], '¡Ojo veloz! Cigüeña lleva güe.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "juguete", ¿suena la U de "gue"?', ['No, es muda', 'Sí, lleva diéresis'], '¡Exacto! En gue y gui sin puntitos la u es muda.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué animal del hielo viste?', 'PINGÜINO', ['PINGÜINO', 'FOCA', 'OSO', 'BALLENA'], '¡Genial! Pingüino lleva güi.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "Nos lavamos con ___bón."', ['ja', 'ga', 'gua', 'güa'], '¡Muy bien! Jabón lleva J.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'gato', 'juega', 'feliz.'], '¡Perfecto!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica cada palabra por su sílaba:', ['Girasol ➔ gi', 'Jinete ➔ ji', 'Águila ➔ gui', 'Cigüeña ➔ güe'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Gemelo" suena fuerte en la sílaba "ge"?', ['Sí, ge y gi suenan fuerte', 'No, suena suave'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué instrumento con GUI viste?', 'GUITARRA', ['GUITARRA', 'FLAUTA', 'TAMBOR', 'PIANO'], '¡Bien! Guitarra lleva gui.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa la flor: "___rasol"', ['gi', 'gui', 'güi', 'ga'], '¡Exacto! Girasol lleva gi.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Para qué sirve la diéresis en güe y güi?', ['Para pronunciar la U', 'Para hacer una pregunta', 'Para terminar la frase', 'Para silenciar la U'], '¡Campeón de la G y la J!', 6000),
    ],
  };
}

// 13. 2ep_s8_sub2: R fuerte y R suave
export function genRFuerteRSuave(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐭 Al principio de una palabra como "ratón", ¿cuántas R escribimos?', ['Una sola R', 'Dos rr siempre', 'Tres rrr', 'Ninguna'], '¡Regla de oro! Al empezar una palabra siempre ponemos una sola R, aunque suene fuerte.'),
      hueco(`${id}_p2`, 'practicar', '🐶 Completa el nombre de este animal entre vocales (suena fuerte): "pe___o"', ['rr', 'r', 'l', 'll'], '¡Muy bien! Entre dos vocales, el sonido fuerte lleva doble rr: perro.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con el sonido de su R:', ['Ratón ➔ R fuerte al inicio (1 r)', 'Perro ➔ R fuerte entre vocales (rr)', 'Pera ➔ R suave entre vocales (1 r)', 'Enrique ➔ R fuerte tras n (1 r)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🍐 En la fruta "pera", ¿cómo suena la R?', ['Suave (una sola r)', 'Fuerte (doble rr)'], '¡Exacto! Entre vocales, la r suave va sencilla: pera, cara.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con R fuerte y suave:', ['El', 'perro', 'come', 'una', 'pera.'], '¡Muy bien! Perro (fuerte) y pera (suave).'),
      hueco(`${id}_p6`, 'practicar', '🌹 Completa la palabra al principio: "___osa"', ['r', 'rr', 'l', 's'], '¡Correcto! Al inicio siempre una sola r: rosa.'),
      op(`${id}_p7`, 'practicar', '🐌 ¿En qué palabra suena la R suave?', ['caracol', 'carro', 'torre', 'zorro'], '¡Exacto! Ca-ra-col lleva sonido suave.'),
      clasifica(`${id}_p8`, 'practicar', '🚗 Entre "pero" y "perro", ¿cuál suena fuerte entre vocales?', ['perro (con rr)', 'pero (con r)'], '¡Muy bien! Cambiar r por rr cambia la palabra.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas de la palabra con doble rr:', ['fe-', 'rro-', 'ca-', 'rril'], '¡Fantástico! Ferrocarril lleva dos veces rr entre vocales.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuándo escribimos doble RR?', ['Entre dos vocales cuando suena fuerte', 'Al principio de palabra', 'Al final de palabra', 'Después de n, l o s'], '¡Campeón de la r y la rr!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué animal empieza por R fuerte?', 'RATÓN', ['RATÓN', 'PERRO', 'ZORRO', 'BURRO'], '¡Bien! Ratón empieza por una sola R.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Puede empezar alguna palabra por "rr"?', ['No, nunca al principio', 'Sí, muchas veces'], '¡Exacto! Al inicio siempre va una sola R.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra con RR viste?', 'CARRO', ['CARRO', 'BARCO', 'TREN', 'MOTO'], '¡Vista veloz! Carro lleva rr entre vocales.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El agua baja por el ___ío."', ['r', 'rr', 'l', 'd'], '¡Bien! Al inicio va una sola r: río.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'ratón', 'corre', 'mucho.'], '¡Excelente! Ratón (1 r) y corre (rr).', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica cada palabra:', ['Cara ➔ r suave', 'Torre ➔ rr fuerte', 'Rosa ➔ r inicial', 'Sonrisa ➔ r tras n'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "mariposa", ¿la r es suave?', ['Sí, ma-ri-po-sa', 'No, es doble rr'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué fruta con R suave viste?', 'PERA', ['PERA', 'PARRA', 'MORA', 'FRESA'], '¡Bien! Pera lleva r suave.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "Subimos a lo alto de la to___e."', ['rr', 'r', 'l', 'n'], '¡Exacto! Torre lleva doble rr.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra suena suave en su R?', ['oro', 'gorra', 'tierra', 'jarra'], '¡Campeón de la R fuerte y suave!', 6000),
    ],
  };
}

// 14. 2ep_s8_sub4: Palabras en -d y -z, guion/raya y Las lenguas de España
export function genPalabrasDZGuionRayaLenguas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐟 Si el plural es "peces", ¿con qué letra acaba el singular "pe___"?', ['Con Z: pez', 'Con D', 'Con S', 'Con T'], '¡Truco genial! Los plurales en -ces vienen de palabras acabadas en -z.'),
      hueco(`${id}_p2`, 'practicar', '🥅 El plural de "red" es "redes". Por eso escribimos: "re___"', ['d', 'z', 's', 't'], '¡Muy bien! Los plurales en -des vienen de palabras acabadas en -d.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra en singular con su plural:', ['Lápiz ➔ Lápices', 'Pared ➔ Paredes', 'Luz ➔ Luces', 'Ciudad ➔ Ciudades'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '➖ ¿Para qué sirve el guion (-) al final de un renglón?', ['Para partir una palabra por sílabas enteras', 'Para borrar una frase'], '¡Exacto! El guion divide palabras sin romper ninguna sílaba.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena este diálogo con raya (—):', ['—¡Hola,', 'amigos!—', 'saludó', 'Lucas.'], '¡Muy bien! La raya indica cuándo habla un personaje.'),
      hueco(`${id}_p6`, 'practicar', '✏️ Completa el final de "lápices" en singular: "lápi___"', ['z', 'd', 's', 'c'], '¡Correcto! Lápiz termina en z.'),
      op(`${id}_p7`, 'practicar', '🇪🇸 Además del castellano, ¿qué otras lenguas se hablan en España?', ['Catalán/valenciano, gallego y euskera', 'Solo inglés y alemán', 'Solo italiano', 'Ninguna más'], '¡Muy bien! En España conviven varias lenguas cooficiales.'),
      clasifica(`${id}_p8`, 'practicar', '🏔️ ¿El euskera es una lengua que se habla en el País Vasco y parte de Navarra?', ['Sí, es cooficial allí', 'No, se habla en Andalucía'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la frase sobre nuestras lenguas:', ['Todas', 'las', 'lenguas', 'merecen', 'respeto.'], '¡Gran mensaje!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué signo usamos cuando habla un personaje en un cuento?', ['La raya de diálogo (—)', 'El guion corto (-)', 'La coma (,)', 'Los dos puntos (:)'], '¡Campeón de fin de curso!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra acabada en Z viste?', 'PEZ', ['PEZ', 'RED', 'PARED', 'SALUD'], '¡Bien! Pez acaba en z.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "Pared" acaba en D porque su plural es...', ['paredes', 'pareces'], '¡Velocidad total! Pared -> paredes.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué lengua de España viste?', 'GALLEGO', ['GALLEGO', 'FRANCÉS', 'INGLÉS', 'ALEMÁN'], '¡Exacto! El gallego se habla en Galicia.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa el singular de "luces": "lu___"', ['z', 'd', 's', 'c'], '¡Muy bien! Luz termina en z.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['La', 'cruz', 'brilla', 'lejos.'], '¡Genial! Cruz acaba en z.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada lengua con su lugar:', ['Gallego ➔ Galicia', 'Euskera ➔ País Vasco', 'Catalán ➔ Cataluña', 'Valenciano ➔ C. Valenciana'], '¡Excelente!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Podemos usar el guion (-) para partir sílabas a mitad, como "p-erro"?', ['No, solo entre sílabas enteras (pe-rro)', 'Sí, por cualquier letra'], '¡Exacto! Nunca rompemos una sílaba.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra acabada en D viste?', 'SALUD', ['SALUD', 'CRUZ', 'ARROZ', 'NUECES'], '¡Bien! Salud acaba en d.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "La ___ de fútbol está en la portería."', ['red', 'rez', 'res', 'ret'], '¡Correcto! Red acaba en d.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué lengua de España NO viene del latín?', ['El euskera', 'El castellano', 'El catalán', 'El gallego'], '¡Campeón de 2º de Primaria!', 6000),
    ],
  };
}

// 15. 3ep_s3_sub3, 4ep_s1_sub2, 4ep_s7_sub2: Sílaba tónica, átona y agudas/llanas/esdrújulas
export function genSilabaTonicaYClasificacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔊 ¿Qué es la sílaba tónica de una palabra?', ['La sílaba que suena más fuerte', 'La sílaba que suena más floja', 'La primera letra', 'La última letra'], '¡Exacto! Todas las palabras tienen una sílaba tónica que destaca.'),
      hueco(`${id}_p2`, 'practicar', '🍈 En "me - lón", la sílaba tónica es la última. Es una palabra ______.', ['aguda', 'llana', 'esdrújula', 'sobresdrújula'], '¡Muy bien! Si la fuerza va en la última sílaba, la palabra es aguda.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada tipo de palabra con la posición de su sílaba tónica:', ['Aguda ➔ Última sílaba', 'Llana ➔ Penúltima sílaba', 'Esdrújula ➔ Antepenúltima sílaba', 'Átona ➔ Sílaba sin fuerza'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '🌳 En "ár-bol", la fuerza va en la penúltima sílaba ("ár"). ¿Qué palabra es?', ['Llana', 'Aguda'], '¡Exacto! Ár-bol es una palabra llana.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las sílabas de esta palabra esdrújula:', ['pá-', 'ja-', 'ro'], '¡Muy bien! La sílaba tónica es "pá", la antepenúltima.'),
      hueco(`${id}_p6`, 'practicar', '🎵 Las palabras ______ llevan siempre tilde sin excepción.', ['esdrújulas', 'agudas', 'llanas', 'monosílabas'], '¡Regla de oro! Todas las esdrújulas llevan tilde.'),
      op(`${id}_p7`, 'practicar', '🚛 ¿Cuándo llevan tilde las palabras agudas?', ['Cuando terminan en vocal, -n o -s', 'Siempre', 'Cuando terminan en -l o -r', 'Nunca'], '¡Correcto! Ejemplos: café, camión, compás.'),
      clasifica(`${id}_p8`, 'practicar', '🪑 La palabra "me-sa" es llana y acaba en vocal. ¿Lleva tilde?', ['No, porque acaba en vocal', 'Sí, todas las llanas llevan'], '¡Exacto! Las llanas llevan tilde cuando NO acaban en vocal, -n ni -s.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas de la palabra aguda:', ['ca-', 'ra-', 'col'], '¡Bien! Ca-ra-col lleva la fuerza en "col" y no lleva tilde porque acaba en L.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estas palabras es esdrújula?', ['música', 'reloj', 'ventana', 'papel'], '¡Campeón! Mú-si-ca lleva la fuerza en la antepenúltima sílaba.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué tipo de palabra viste?', 'CAMIÓN', ['Aguda (ca-mión)', 'Llana', 'Esdrújula', 'Átona'], '¡Bien! Ca-mión es aguda y acaba en N.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "ca-sa", la sílaba átona (suave) es...', ['sa', 'ca'], '¡Exacto! "Ca" es tónica y "sa" es átona.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra esdrújula viste?', 'PLÁTANO', ['PLÁTANO', 'MANZANA', 'MELÓN', 'LIMÓN'], '¡Vista veloz! Plá-ta-no es esdrújula.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "re-loj" es una palabra ______ sin tilde.', ['aguda', 'llana', 'esdrújula', 'breve'], '¡Correcto! Acaba en J, por eso no lleva tilde.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena las sílabas de la palabra esdrújula:', ['te-', 'lé-', 'fo-', 'no'], '¡Muy rápido!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica cada palabra:', ['Sofá ➔ Aguda con tilde', 'Lápiz ➔ Llana con tilde', 'Brújula ➔ Esdrújula', 'Libro ➔ Llana sin tilde'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Pared" es una palabra aguda?', ['Sí, pa-red', 'No, es esdrújula'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra llana con tilde viste?', 'CÉSPED', ['CÉSPED', 'HIERBA', 'CAMPO', 'BOSQUE'], '¡Bien! Cés-ped acaba en D.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "co-ra-zón", la sílaba tónica es ______.', ['zón', 'co', 'ra', 'no'], '¡Muy bien!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Por qué lleva tilde "fácil"?', ['Es llana acabada en -l', 'Es aguda acabada en -l', 'Es esdrújula', 'Por llevar f inicial'], '¡Campeón de la acentuación!', 6000),
    ],
  };
}

// 16. 3ep_s5_sub2: Tildes en palabras llanas
export function genTildesLlanas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🍃 ¿Dónde llevan el golpe de voz las palabras llanas?', ['En la penúltima sílaba', 'En la última sílaba', 'En la antepenúltima sílaba', 'En la primera letra'], '¡Exacto! Las palabras llanas cargan la voz en la penúltima sílaba.'),
      hueco(`${id}_p2`, 'practicar', '✏️ ¿Cuándo llevan tilde las palabras llanas? "Cuando NO terminan en vocal, en -n ni en ______."', ['s', 'l', 'r', 'z'], '¡Regla clave! Si acaban en otra consonante (l, r, z, d...), llevan tilde.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra llana con su terminación:', ['Árbol ➔ Acaba en -l (lleva tilde)', 'Lápiz ➔ Acaba en -z (lleva tilde)', 'Casa ➔ Acaba en vocal (sin tilde)', 'Lunes ➔ Acaba en -s (sin tilde)'], '¡Excelente!'),
      clasifica(`${id}_p4`, 'practicar', '🍬 La palabra "a-zú-car" es llana y acaba en -r. ¿Lleva tilde?', ['Sí, lleva tilde en la ú', 'No lleva tilde'], '¡Muy bien! Como acaba en -r (no es n, s ni vocal), lleva tilde.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las sílabas de esta llana con tilde:', ['cés-', 'ped'], '¡Genial! Cés-ped acaba en -d y lleva tilde.'),
      hueco(`${id}_p6`, 'practicar', '⚽ Completa la palabra llana con tilde: "Nos gusta jugar al ______."', ['fútbol', 'balón', 'tenis', 'rugby'], '¡Correcto! Fút-bol es llana acabada en -l.'),
      op(`${id}_p7`, 'practicar', '🌿 ¿Cuál de estas palabras llanas NO lleva tilde?', ['ventana', 'ángel', 'trébol', 'cárcel'], '¡Muy bien! Ven-ta-na acaba en vocal, así que no lleva tilde.'),
      clasifica(`${id}_p8`, 'practicar', '👼 ¿Por qué lleva tilde "án-gel"?', ['Es llana acabada en -l', 'Es aguda acabada en -l'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas de esta llana sin tilde:', ['mon-', 'ta-', 'ña'], '¡Perfecto! Acaba en vocal y no lleva tilde.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo tiene SOLO llanas con tilde?', ['lápiz, árbol, trébol', 'mesa, silla, cama', 'melón, camión, sofá', 'pájaro, médico, música'], '¡Campeón de las palabras llanas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra llana con tilde viste?', 'TRÉBOL', ['TRÉBOL', 'HOJA', 'RAMA', 'FLOR'], '¡Ojo veloz! Tré-bol acaba en -l.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Examen" (e-xa-men) lleva tilde?', ['No, es llana acabada en -n', 'Sí, siempre lleva'], '¡Exacto! En singular acaba en -n y no lleva tilde.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra llana acabada en Z viste?', 'LÁPIZ', ['LÁPIZ', 'GOMA', 'REGLA', 'LIBRO'], '¡Genial! Lá-piz lleva tilde.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El ______ de fútbol es verde."', ['césped', 'campo', 'suelo', 'pasto'], '¡Bien! Cés-ped es llana acabada en -d.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena las sílabas:', ['a-', 'zú-', 'car'], '¡Muy rápido!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Difícil ➔ Llana con tilde', 'Fácil ➔ Llana con tilde', 'Joven ➔ Llana sin tilde', 'Martes ➔ Llana sin tilde'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Tórax" es llana acabada en -x y lleva tilde?', ['Sí, lleva tilde en la ó', 'No lleva tilde'], '¡Correcto! La x es distinta de n, s o vocal.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra llana acabada en -l viste?', 'ÁNGEL', ['ÁNGEL', 'CIELO', 'NUBE', 'ESTRELLA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Un túnel" es llana con tilde porque acaba en ______.', ['-l', '-n', '-s', 'vocal'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra llana termina en -s y por eso NO lleva tilde?', ['lunes', 'cráter', 'mármol', 'cáliz'], '¡Campeón de las llanas!', 6000),
    ],
  };
}

// 17. 3ep_s6_sub3: Acentuación de palabras esdrújulas
export function genTildesEsdrujulas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎶 ¿Qué sílaba es la más fuerte en una palabra esdrújula?', ['La antepenúltima sílaba', 'La última sílaba', 'La penúltima sílaba', 'La primera letra'], '¡Exacto! Contamos desde el final: última, penúltima, antepenúltima.'),
      hueco(`${id}_p2`, 'practicar', '⭐ Regla de oro: "Todas las palabras esdrújulas llevan tilde ______."', ['siempre', 'a veces', 'nunca', 'solo en plural'], '¡Muy bien! No hay ninguna excepción: todas llevan tilde.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra esdrújula con su sílaba tónica:', ['Pájaro ➔ pá', 'Música ➔ mú', 'Plátano ➔ plá', 'Médico ➔ mé'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📱 ¿La palabra "te-lé-fo-no" es esdrújula?', ['Sí, la fuerza está en "lé"', 'No, es aguda'], '¡Exacto! Cuenta desde el final: no (1), fo (2), lé (3).'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las sílabas de la palabra esdrújula:', ['brú-', 'ju-', 'la'], '¡Perfecto! Brú-ju-la lleva tilde en brú.'),
      hueco(`${id}_p6`, 'practicar', '📷 Completa con una palabra esdrújula: "Hicimos una foto con la ______."', ['cámara', 'lente', 'foto', 'imagen'], '¡Correcto! Cá-ma-ra es esdrújula.'),
      op(`${id}_p7`, 'practicar', '⚡ ¿Cuál de estas palabras es esdrújula?', ['relámpago', 'tormenta', 'nube', 'rayo'], '¡Muy bien! Re-lám-pa-go lleva tilde en lám.'),
      clasifica(`${id}_p8`, 'practicar', '🔢 ¿Puede una palabra de 2 sílabas ser esdrújula?', ['No, necesita al menos 3 sílabas', 'Sí, siempre'], '¡Exacto! Para tener antepenúltima sílaba hacen falta 3 o más sílabas.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas:', ['se-', 'má-', 'fo-', 'ro'], '¡Genial! Se-má-fo-ro.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo tiene SOLO palabras esdrújulas?', ['sábado, lámpara, número', 'lunes, martes, jueves', 'coche, tren, avión', 'mesa, silla, sofá'], '¡Campeón de las esdrújulas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué esdrújula viste en pantalla?', 'SÁBADO', ['SÁBADO', 'LUNES', 'MARTES', 'JUEVES'], '¡Bien! Sá-ba-do siempre lleva tilde.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Lámpara" lleva tilde en "lám"?', ['Sí, es esdrújula', 'No, es llana'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra de lectura viste?', 'PÁGINA', ['PÁGINA', 'LIBRO', 'PORTADA', 'CUENTO'], '¡Vista veloz! Pá-gi-na es esdrújula.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El día después del viernes es el ______."', ['sábado', 'domingo', 'jueves', 'martes'], '¡Muy bien! Sá-ba-do lleva tilde.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena las sílabas rápido:', ['es-', 'drú-', 'ju-', 'la'], '¡Genial! Es-drú-ju-la también es esdrújula.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra esdrújula con su pista:', ['Termómetro ➔ Mide la temperatura', 'Helicóptero ➔ Vuela con hélices', 'Murciélago ➔ Mamífero que vuela', 'Micrófono ➔ Amplifica la voz'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Murciélago" es esdrújula?', ['Sí, mur-cié-la-go', 'No, es aguda'], '¡Exacto! "Cié" es diptongo en una sílaba.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué esdrújula escolar viste?', 'BOLÍGRAFO', ['BOLÍGRAFO', 'LÁPIZ', 'CUADERNO', 'BORRADOR'], '¡Bien! Bo-lí-gra-fo lleva tilde.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Un cuento súper ______." (mágico / magico)', ['mágico', 'real', 'corto', 'bueno'], '¡Exacto! Má-gi-co es esdrújula.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuántas esdrújulas llevan tilde?', ['Todas, sin excepción', 'Solo las que acaban en vocal', 'Solo las que acaban en -n', 'Ninguna'], '¡Campeón absoluto de las esdrújulas!', 6000),
    ],
  };
}

// 18. 3ep_s7_sub3: Reglas de acentuación (repaso integrador agudas/llanas/esdrújulas)
export function genReglasAcentuacionRepaso(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎯 ¿Por qué lleva tilde "balón"?', ['Es aguda terminada en -n', 'Es llana terminada en -n', 'Es esdrújula', 'Es un verbo'], '¡Exacto! Ba-lón tiene la fuerza al final y acaba en -n.'),
      hueco(`${id}_p2`, 'practicar', '🌿 Completa: "Un ______ verde da sombra." (palabra llana acabada en -l)', ['árbol', 'pino', 'sauce', 'roble'], '¡Muy bien! Ár-bol lleva tilde porque es llana acabada en -l.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su regla:', ['Sofá ➔ Aguda acabada en vocal', 'Compás ➔ Aguda acabada en -s', 'Trébol ➔ Llana acabada en -l', 'Sábado ➔ Esdrújula'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '⏰ ¿"Reloj" lleva tilde?', ['No, es aguda acabada en -j', 'Sí, todas las agudas llevan'], '¡Correcto! Las agudas acabadas en -j no llevan tilde.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena las palabras bien acentuadas:', ['El', 'ratón', 'comió', 'un', 'plátano.'], '¡Perfecto! Ratón y comió (agudas), plátano (esdrújula).'),
      hueco(`${id}_p6`, 'practicar', '📚 Completa con la esdrújula: "Leí la primera ______ del cuento."', ['página', 'hoja', 'parte', 'línea'], '¡Muy bien! Pá-gi-na es esdrújula.'),
      op(`${id}_p7`, 'practicar', '🗓️ ¿Cuál de estas palabras NO lleva tilde por ser llana terminada en -s?', ['viernes', 'cráter', 'azúcar', 'cárcel'], '¡Exacto! Vier-nes es llana y acaba en -s.'),
      clasifica(`${id}_p8`, 'practicar', '🎤 En "can-ción", ¿qué regla explica su tilde?', ['Es aguda acabada en -n', 'Es llana acabada en -n'], '¡Bien! "Ción" forma una sola sílaba por diptongo.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración con tres tildes:', ['Mi', 'papá', 'compró', 'un', 'lápiz.'], '¡Excelente!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja reúne una aguda con tilde y una llana con tilde?', ['café y césped', 'mesa y silla', 'sol y mar', 'pájaro y música'], '¡Campeón de las reglas de acentuación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué aguda con tilde viste?', 'SOFÁ', ['SOFÁ', 'SILLÓN', 'MESA', 'SILLA'], '¡Bien! So-fá acaba en vocal.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Jardín" lleva tilde?', ['Sí, es aguda acabada en -n', 'No, es llana'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra esdrújula viste?', 'MÁQUINA', ['MÁQUINA', 'MOTOR', 'RUEDA', 'TREN'], '¡Vista veloz!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El capitán dirige el ______."', ['avión', 'barco', 'tren', 'coche'], '¡Bien! A-vión lleva tilde por aguda en -n.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'cóndor', 'vuela', 'alto.'], '¡Genial! Cón-dor es llana en -r.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Melón ➔ Aguda', 'Fácil ➔ Llana', 'Número ➔ Esdrújula', 'Reloj ➔ Aguda sin tilde'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Camisa" lleva tilde?', ['No, es llana acabada en vocal', 'Sí, lleva tilde'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra llana con tilde viste?', 'FÓSFORO', ['FÓSFORO', 'FUEGO', 'CHISPA', 'LLAMA'], '¡Ojo! Fós-fo-ro es esdrújula, siempre lleva tilde.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Un ______ gigante." (aguda en -n)', ['dragón', 'gigante', 'monstruo', 'ogro'], '¡Exacto! Dra-gón.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra es llana con tilde?', ['carácter', 'camión', 'médico', 'corazón'], '¡Campeón de la acentuación!', 6000),
    ],
  };
}

// 19. 4ep_s1_sub3: Uso de la b y la v
export function genUsoBV(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📝 Los verbos acabados en -bir se escriben con B. ¿Cuáles son las tres excepciones con V?', ['Hervir, servir y vivir', 'Escribir, subir y recibir', 'Prohibir, exhibir y percibir', 'Cantar, comer y dormir'], '¡Regla famosa! Todos los verbos en -bir van con B salvo hervir, servir y vivir.'),
      hueco(`${id}_p2`, 'practicar', '📖 Completa el pretérito imperfecto en -aba: "Ayer yo canta___ una canción."', ['ba', 'va', 'pa', 'da'], '¡Muy bien! Todas las terminaciones -aba, -abas, -ábamos de los verbos van con B.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su regla de B o V:', ['Escribir ➔ Verbo en -bir (con B)', 'Vivir ➔ Excepción (con V)', 'Jugaba ➔ Terminación -aba (con B)', 'Suave ➔ Adjetivo en -ave (con V)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🌱 Las palabras que empiezan por "bu-", "bur-" y "bus-" (buzo, burla, buscar), ¿van con B o V?', ['Siempre con B', 'Siempre con V'], '¡Exacto! Bu-, bur- y bus- se escriben siempre con B.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con verbos en -aba:', ['Nosotros', 'jugábamos', 'juntos', 'en', 'verano.'], '¡Perfecto! Jugábamos va con B.'),
      hueco(`${id}_p6`, 'practicar', '❄️ Los adjetivos terminados en -avo, -ave, -ivo llevan V: "La lana es muy sua___."', ['ve', 'be', 'fe', 'pe'], '¡Muy bien! Suave lleva V.'),
      op(`${id}_p7`, 'practicar', '🔍 ¿Qué palabra empieza por el prefijo "bi-" (dos) con B?', ['bicicleta', 'ventana', 'violín', 'volcán'], '¡Correcto! Bicicleta significa dos ruedas y va con B.'),
      clasifica(`${id}_p8`, 'practicar', '🦁 Los animales que comen plantas son "her___ívoros". ¿B o V?', ['b y v (herbívoros)', 'v y b'], '¡Exacto! Herbívoro lleva b de hierba y v de -ívoro (que come).'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'camarero', 'sirve', 'la', 'comida.'], '¡Bien! Sirve viene de servir (con V).'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo tiene SOLO palabras bien escritas con B por regla?', ['burla, buzo, buscar', 'lluvia, llave, llevar', 'nueve, nuevo, nieve', 'verano, viento, viaje'], '¡Campeón de la B y la V!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué verbo excepción en -vir viste?', 'HERVIR', ['HERVIR', 'SUBIR', 'ESCRIBIR', 'RECIBIR'], '¡Bien! Hervir va con V.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Caminaba" se escribe con B?', ['Sí, termina en -aba', 'No, va con V'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué adjetivo acabado en -ivo viste?', 'CREATIVO', ['CREATIVO', 'AMABLE', 'BONITO', 'GRANDE'], '¡Vista veloz! Creativo va con V.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El ___zo nada en el fondo del mar."', ['bu', 'vu', 'pu', 'fu'], '¡Bien! Buzo empieza por bu- con B.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ellos', 'vivían', 'cerca', 'del', 'bosque.'], '¡Muy rápido! Vivían (vivir con V) y bosque (con B).', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Subir ➔ Con B', 'Servir ➔ Con V', 'Saltaba ➔ Con B', 'Nuevo ➔ Con V'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Las formas "tuve" y "estuve" van con V?', ['Sí, van siempre con V', 'No, van con B'], '¡Exacto! Los pasados tuve, estuve y anduve van con V.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con "bi-" (dos) viste?', 'BIMOTOR', ['BIMOTOR', 'VIOLÍN', 'VOLCÁN', 'VIENTO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Un insecto inofensi___."', ['vo', 'bo', 'do', 'to'], '¡Exacto! Los adjetivos en -ivo llevan V.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué verbo lleva B?', ['recibir', 'vivir', 'servir', 'hervir'], '¡Campeón de la B y la V!', 6000),
    ],
  };
}

// 20. 4ep_s5_sub3: Reglas de la H
export function genReglasH(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧊 ¿Con qué letra empiezan todas las palabras que comienzan por "hie-" y "hue-"?', ['Con la letra H (hielo, huevo)', 'Con la letra Y', 'Sin ninguna letra delante', 'Con la letra G'], '¡Regla de oro! Siempre escribimos H antes de los diptongos ie- y ue- al inicio.'),
      hueco(`${id}_p2`, 'practicar', '🥚 Completa el alimento de la gallina: "___vo"', ['hue', 'ue', 'gue', 've'], '¡Muy bien! Huevo empieza por hue- con H.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su regla de la H:', ['Hielo ➔ Empieza por hie-', 'Huella ➔ Empieza por hue-', 'Hacer ➔ Verbo con H (hizo, hecho)', 'Haber ➔ Verbo con H (hay, había)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔨 Si "hacer" lleva H, ¿su derivada "deshacer" también lleva H?', ['Sí, mantiene la H intercalada', 'No, la pierde'], '¡Exacto! Las palabras derivadas mantienen la H de su familia.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con palabras con H:', ['Había', 'mucho', 'hielo', 'en', 'la', 'hierba.'], '¡Perfecto! Había, hielo y hierba llevan H.'),
      hueco(`${id}_p6`, 'practicar', '🦴 Completa: "El perro enterró un ___so en el jardín."', ['hue', 'ue', 'bue', 'gue'], '¡Correcto! Hueso empieza por hue- con H.'),
      op(`${id}_p7`, 'practicar', '🍄 ¿Cuál de estas palabras lleva H por empezar por "hum-" seguido de vocal?', ['humo', 'uva', 'uno', 'uña'], '¡Muy bien! Humo, húmedo y humor empiezan por hum- + vocal.'),
      clasifica(`${id}_p8`, 'practicar', '🩺 ¿Las palabras que empiezan por "hidr-" (agua, como hidratar) llevan H?', ['Sí, siempre llevan H', 'No llevan H'], '¡Exacto! Hidr- (agua), hiper- (mucho) y hemi- (mitad) llevan H.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la frase:', ['Hoy', 'hemos', 'plantado', 'un', 'huerto.'], '¡Bien! Hoy, hemos y huerto llevan H.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja empieza por H?', ['hierba y huella', 'árbol y agua', 'ola y estrella', 'oso y elefante'], '¡Campeón de la H!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con HIE- viste?', 'HIELO', ['HIELO', 'AGUA', 'NIEVE', 'FRÍO'], '¡Vista rápida! Hielo empieza por hie-.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Huerto" empieza con H?', ['Sí, empieza por hue-', 'No, va sin H'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra de la familia de "hacer" viste?', 'REHACER', ['REHACER', 'CREAR', 'FORMAR', 'PONER'], '¡Genial! Rehacer conserva la H.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El dinosaurio dejó una ___lla en el barro."', ['hue', 'ue', 've', 'gue'], '¡Muy bien! Huella empieza por hue-.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Hay', 'huevos', 'en', 'la', 'cesta.'], '¡Impecable!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Hierro ➔ Con hie-', 'Humo ➔ Con hum- + vocal', 'Huésped ➔ Con hue-', 'Hablar ➔ Verbo con H'], '¡Qué velocidad!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Húmedo" lleva H?', ['Sí, empieza por hum- + vocal', 'No lleva H'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo con H viste?', 'HABÍA', ['HABÍA', 'ERA', 'ESTABA', 'TENÍA'], '¡Bien! Viene de haber.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "La ___na se ríe en la sabana."', ['hie', 'ie', 'ye', 'ge'], '¡Correcto! Hiena empieza por hie-.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra empieza por H?', ['hermano', 'amigo', 'abuelo', 'tío'], '¡Campeón de la H!', 6000),
    ],
  };
}

// 21. 4ep_s6_sub3: Homófonas, la coma y la G/J
export function genHomofonasComaGJ(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🌊 ¿En qué se diferencian "ola" y "hola"?', ['Suenan igual pero significan y se escriben distinto', 'Significan exactamente lo mismo', 'Una es singular y la otra plural', 'Son palabras inventadas'], '¡Exacto! "Ola" (mar) va sin h y "hola" (saludo) va con h.'),
      hueco(`${id}_p2`, 'practicar', '🎁 Completa con la palabra homófona correcta: "Hoy ______ un regalo sorpresa en mi mesa."', ['hay (de haber)', 'ahí (de lugar)', 'ay (de dolor)', 'allí'], '¡Muy bien! "Hay" del verbo haber va con H y con Y.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra homófona con su significado:', ['Vaca ➔ Animal de granja', 'Baca ➔ Portaequipajes del coche', 'Tubo ➔ Cilindro hueco', 'Tuvo ➔ Del verbo tener'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '⏸️ En "Laura, trae tu cuaderno.", ¿por qué ponemos la coma?', ['Porque nombramos a la persona con quien hablamos', 'Para cerrar la oración'], '¡Exacto! Separamos con coma el nombre de nuestro interlocutor.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta enumeración con comas:', ['Compré', 'uvas,', 'peras,', 'kiwis', 'y', 'fresas.'], '¡Muy bien!'),
      hueco(`${id}_p6`, 'practicar', '🦁 Los verbos acabados en -ger y -gir van con G (menos tejer y crujir): "Vamos a ele___r un cuento."', ['gi', 'ji', 'gui', 'güi'], '¡Correcto! Elegir se escribe con G.'),
      op(`${id}_p7`, 'practicar', '🧳 Las palabras acabadas en -aje y -eje van con J. ¿Cuál sigue esta regla?', ['equipaje', 'colegio', 'región', 'magia'], '¡Muy bien! Equipaje, garaje y viaje terminan en -aje con J.'),
      clasifica(`${id}_p8`, 'practicar', '📖 ¿"Ángel" y "magia" llevan G?', ['Sí, ambas van con G', 'No, van con J'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la frase con G y J:', ['El', 'viaje', 'al', 'colegio', 'fue', 'genial.'], '¡Perfecto! Viaje (-aje con J) y colegio/genial (con G).'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja presenta dos palabras homófonas?', ['bello y vello', 'alto y bajo', 'mesa y silla', 'perro y gato'], '¡Campeón de homófonas, coma y G/J!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra en -aje con J viste?', 'GARAJE', ['GARAJE', 'COLEGIO', 'REFUGIO', 'PALACIO'], '¡Bien! Las palabras en -aje van con J.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Proteger la naturaleza", ¿por qué va con G?', ['Porque acaba en -ger', 'Porque acaba en -aje'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué homófona de saludo viste?', '¡HOLA!', ['¡HOLA!', '¡OLA!', '¡AY!', '¡HAY!'], '¡Vista veloz!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "Yo ______ los papeles a la papelera." (de echar)', ['echo', 'hecho', 'hago', 'hice'], '¡Muy bien! Del verbo echar va sin H.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Tengo', 'goma,', 'regla', 'y', 'tijeras.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su regla:', ['Coger ➔ Verbo en -ger (con G)', 'Tejer ➔ Excepción con J', 'Paisaje ➔ Terminación -aje (con J)', 'Votar ➔ Dar un voto (homófona)'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Bota" (calzado) y "Vota" (elegir) son homófonas?', ['Sí, suenan igual', 'No, suenan distinto'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con sonido G suave viste?', 'JUGUETE', ['JUGUETE', 'JARDÍN', 'JAULA', 'JIRAFA'], '¡Bien! Juguete lleva gue.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "Guardamos las maletas en el equipa___."', ['je', 'ge', 'gue', 'güe'], '¡Correcto! Equipaje va con J.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué verbo acabado en -gir va con G?', ['dirigir', 'crujir', 'tejer', 'dibujar'], '¡Campeón de homófonas, coma y G/J!', 6000),
    ],
  };
}

// 22. 4ep_s7_sub3: Pronombres y uso de LL e Y
export function genPronombresLLY(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👥 ¿Para qué sirve un pronombre personal como "yo", "tú" o "ellos"?', ['Para sustituir al nombre de una persona u objeto', 'Para indicar un lugar lejano', 'Para describir el color de algo', 'Para imitar un sonido'], '¡Exacto! En vez de repetir "Marta canta", decimos "Ella canta".'),
      hueco(`${id}_p2`, 'practicar', '🏰 Las palabras acabadas en -illo y -illa van con LL: "El rey vive en el casti___."', ['llo', 'yo', 'lo', 'jo'], '¡Muy bien! Castillo lleva LL por acabar en -illo.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su regla de LL o Y:', ['Silla ➔ Acaba en -illa (con LL)', 'Rey ➔ Acaba en sonido -i (con Y)', 'Reyes ➔ Plural de rey (con Y)', 'Lluvia ➔ Empieza por llu- (con LL)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👑 El singular de "bueyes" es "buey". ¿Con qué letra acaba?', ['Con Y (buey)', 'Con LL'], '¡Exacto! Cuando una palabra acaba en sonido i formando diptongo, escribimos Y (ley, rey, hoy).'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con pronombre y palabra con LL:', ['Ellos', 'abrieron', 'la', 'llave', 'amarilla.'], '¡Perfecto! Ellos, llave y amarilla llevan LL.'),
      hueco(`${id}_p6`, 'practicar', '⚖️ Completa con el pronombre adecuado: "______ leemos juntos en la biblioteca."', ['Nosotros', 'Yo', 'Tú', 'Él'], '¡Muy bien! "Nosotros" concuerda con "leemos".'),
      op(`${id}_p7`, 'practicar', '🌧️ ¿Qué grupo de palabras empieza por "lla-", "lle-", "llo-", "llu-" con LL?', ['llave, llenar, llover', 'yema, yate, yogur', 'hielo, hueso, humo', 'raya, mayo, playa'], '¡Correcto! Casi todas las palabras que empiezan por lla-, lle-, llo-, llu- van con LL.'),
      clasifica(`${id}_p8`, 'practicar', '🧶 En la palabra "pro-yec-to", después de los prefijos ad-, dis-, sub- y pro- usamos...', ['La letra Y', 'La letra LL'], '¡Exacto! Adyacente, disyuntiva, subyugar y proyecto llevan Y.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Vosotras', 'jugáis', 'en', 'la', 'playa.'], '¡Bien! Vosotras es pronombre y playa lleva Y.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es el plural de "ley"?', ['leyes (con Y)', 'leies', 'lelles', 'leys'], '¡Campeón de pronombres, LL e Y!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra acabada en -illa viste?', 'ZAPATILLA', ['ZAPATILLA', 'BOTA', 'SANDALIA', 'CHANCLA'], '¡Bien! Zapatilla lleva LL.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Hoy" acaba con Y?', ['Sí, acaba con Y', 'No, acaba con LL'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué pronombre personal viste?', 'VOSOTROS', ['VOSOTROS', 'ESTE', 'MUCHO', 'AYER'], '¡Vista veloz!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El barco navega como un ___te blanco."', ['ya', 'lla', 'ia', 'ja'], '¡Muy bien! Yate lleva Y.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ella', 'encontró', 'un', 'anillo.'], '¡Genial! Ella y anillo llevan LL.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica cada palabra:', ['Martillo ➔ Con LL', 'Jersey ➔ Con Y', 'Calle ➔ Con LL', 'Desayuno ➔ Con Y'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Contigo" y "conmigo" son pronombres?', ['Sí, pronombres personales', 'No, son adverbios'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con Y viste?', 'RAYO', ['RAYO', 'TRUENO', 'LLUVIA', 'VIENTO'], '¡Bien! Rayo lleva Y.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "______ cantas muy bien."', ['Tú', 'Yo', 'Nosotros', 'Ellos'], '¡Correcto! Tú lleva tilde.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra acaba en -illo?', ['bolsillo', 'rey', 'jersey', 'buey'], '¡Campeón de pronombres, LL e Y!', 6000),
    ],
  };
}

// 23. 4ep_s8_sub3: Palabras tritónicas
export function genPalabrasTritonicas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎭 ¿Qué es una palabra tritónica?', ['Una palabra que cambia de significado según dónde lleve la sílaba tónica', 'Una palabra con tres consonantes seguidas', 'Una palabra que tiene tres vocales iguales', 'Una palabra que siempre es un verbo'], '¡Exacto! Cambia la sílaba tónica (y la tilde) y cambia el significado: público, publico, publicó.'),
      hueco(`${id}_p2`, 'practicar', '👏 Completa con la palabra adecuada: "Todo el ______ aplaudió al final del teatro."', ['público', 'publico', 'publicó', 'publicar'], '¡Muy bien! "Público" (esdrújula) es el sustantivo que nombra a los espectadores.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra tritónica con su significado:', ['Público ➔ Espectadores (esdrújula)', 'Publico ➔ Yo publico ahora (llana)', 'Publicó ➔ Él publicó ayer (aguda)', 'Círculo ➔ Figura redonda (esdrújula)'], '¡Genial! La tilde cambia el sentido por completo.'),
      clasifica(`${id}_p4`, 'practicar', '📚 En "Ayer la autora publicó un libro nuevo.", ¿qué tipo de palabra es "publicó"?', ['Aguda en pasado', 'Esdrújula'], '¡Exacto! Lleva la fuerza y la tilde al final: pu-bli-có.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la frase con la palabra llana sin tilde:', ['Yo', 'siempre', 'calculo', 'bien', 'las', 'sumas.'], '¡Perfecto! "Calculo" en presente no lleva tilde.'),
      hueco(`${id}_p6`, 'practicar', '🧮 Completa con la forma en pasado: "Ayer Marta ______ el precio exacto."', ['calculó', 'calculo', 'cálculo', 'calcular'], '¡Muy bien! En pasado (ella) es aguda con tilde: calculó.'),
      op(`${id}_p7`, 'practicar', '🏥 ¿Qué palabra es el sustantivo en la tríada "médico / medico / medicó"?', ['médico (profesional de la salud)', 'medico (yo receto ahora)', 'medicó (él recetó ayer)', 'ninguna'], '¡Correcto! Médico (esdrújula) nombra al doctor.'),
      clasifica(`${id}_p8`, 'practicar', '🏃 En "Yo practico deporte cada día.", ¿lleva tilde "practico"?', ['No, es llana acabada en vocal', 'Sí, siempre lleva'], '¡Exacto! "Practico" (presente) es llana sin tilde; "práctico" (adjetivo) es esdrújula.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración con esdrújula:', ['Este', 'invento', 'es', 'muy', 'práctico.'], '¡Genial! Práctico lleva tilde en prác-.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuántas formas distintas forman un grupo tritónico como "ánimo / animo / animó"?', ['Tres palabras con distinto acento y significado', 'Dos palabras iguales', 'Cuatro verbos', 'Una sola palabra'], '¡Campeón de las palabras tritónicas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué forma de ánimo viste?', 'ÁNIMO', ['ÁNIMO (fuerza)', 'ANIMO (yo animo)', 'ANIMÓ (ayer)', 'ANIMAR'], '¡Bien! Á-ni-mo es esdrújula.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Ayer él practicó piano", ¿es aguda?', ['Sí, prac-ti-có', 'No, es esdrújula'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué verbo en presente viste?', 'CIRCULO', ['CIRCULO', 'CÍRCULO', 'CIRCULÓ', 'CIRCULAR'], '¡Vista veloz! "Yo circulo" es llana sin tilde.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "El coche ______ por la avenida." (pasado)', ['circuló', 'circulo', 'círculo', 'circular'], '¡Muy bien! Circuló lleva tilde en la ó.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'público', 'rió', 'mucho.'], '¡Excelente!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada forma con su uso:', ['Cálculo ➔ Operación matemática', 'Calculo ➔ Yo calculo hoy', 'Calculó ➔ Él calculó ayer', 'Estímulo ➔ Impulso o ayuda'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "Yo habito en esta casa", ¿"habito" lleva tilde?', ['No, es llana acabada en vocal', 'Sí, lleva tilde en la a'], '¡Exacto! "Hábito" (costumbre) sí lleva tilde.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué sustantivo esdrújulo viste?', 'TÍTULO', ['TÍTULO', 'TITULO', 'TITULÓ', 'TITULAR'], '¡Bien! Tí-tu-lo lleva tilde.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa: "Ayer el entrenador nos ______ antes del partido."', ['animó', 'animo', 'ánimo', 'animar'], '¡Correcto! Pasado en aguda: animó.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra significa "costumbre diaria"?', ['hábito', 'habito', 'habitó', 'habitar'], '¡Campeón de las palabras tritónicas!', 6000),
    ],
  };
}

// 24. 4ep_s4_sub2 & 6ep_s6_sub2: Diptongos e hiatos
export function genDiptongosHiatos(id: string, curso: string): PackActividades {
  const es6to = curso.includes('6');
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎶 ¿Cuáles son las vocales abiertas o fuertes en español?', ['A, E, O', 'I, U', 'A, I, U', 'E, I, O'], '¡Exacto! Las vocales abiertas son A, E, O y las cerradas son I, U.'),
      op(`${id}_p2`, 'practicar', '🤝 ¿Qué es un diptongo?', ['Dos vocales juntas en la misma sílaba', 'Dos vocales en sílabas separadas', 'Tres consonantes juntas', 'Una palabra sin vocales'], '¡Muy bien! En "fuego" (fue-go) las vocales van en una misma sílaba.'),
      op(`${id}_p3`, 'practicar', '✂️ ¿Qué es un hiato?', ['Dos vocales seguidas que se pronuncian en sílabas distintas', 'Dos vocales juntas en la misma sílaba', 'Una palabra con una sola sílaba', 'Una palabra sin consonantes'], '¡Correcto! En "te-a-tro" o "rí-o", las vocales se separan.'),
      parejas(`${id}_p4`, 'practicar', '🔗 Une cada palabra con su fenómeno vocálico:', ['Viento ➔ Diptongo (vien-to)', 'Teatro ➔ Hiato de abiertas (te-a-tro)', 'Río ➔ Hiato con tilde en í (rí-o)', 'Ciudad ➔ Diptongo de cerradas (ciu-dad)'], '¡Genial!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Separa en sílabas la palabra con hiato "POETA":', ['po-', 'e-', 'ta'], '¡Perfecto! Dos vocales abiertas seguidas siempre se separan.'),
      hueco(`${id}_p6`, 'practicar', '🏖️ Completa la palabra con hiato acentual: "Viajamos a otro ______."', ['país', 'pueblo', 'lugar', 'monte'], '¡Muy bien! Pa-ís lleva tilde en la vocal cerrada tónica (í).'),
      clasifica(`${id}_p7`, 'practicar', '🌬️ La palabra "vien-to", ¿tiene diptongo o hiato?', ['Diptongo (vocal cerrada + abierta)', 'Hiato'], '¡Exacto! La I y la E van en la misma sílaba.'),
      hueco(`${id}_p8`, 'practicar', '🏗️ En "grú - a", la tilde sobre la U rompe el diptongo y forma un ______.', ['hiato', 'diptongo', 'triptongo', 'prefijo'], '¡Impecable! La vocal cerrada tónica siempre lleva tilde y separa la sílaba.'),
      clasifica(`${id}_p9`, 'practicar', es6to ? '🧪 ¿La "h" intercalada en "búho" o "ahorro" impide el hiato?' : '🧳 ¿Por qué lleva tilde "baúl"?', es6to ? ['No, la h muda no impide el hiato (bú-ho)', 'Sí, siempre lo convierte en diptongo'] : ['Porque tiene hiato con la U fuerte', 'Porque es esdrújula'], es6to ? '¡Exacto! En "bú-ho" sigue habiendo hiato aunque haya h entre las vocales.' : '¡Muy bien! Ba-úl lleva tilde en la ú para marcar el hiato.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra contiene un diptongo de dos vocales cerradas (I, U)?', ['cuidado', 'león', 'poesía', 'caos'], '¡Campeón de diptongos e hiatos! En cui-da-do van juntas la U y la I.'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con diptongo viste?', 'CIELO', ['CIELO', 'POEMA', 'CAOS', 'LÍNEA'], '¡Bien! Cie-lo lleva diptongo.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Te-a-tro" tiene 3 sílabas?', ['Sí, tiene hiato', 'No, tiene 2 sílabas'], '¡Exacto! Te-a-tro se separa en 3 sílabas.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra con hiato viste?', 'BAÚL', ['BAÚL', 'BAILE', 'FLAUTA', 'AUTO'], '¡Vista veloz! Ba-úl lleva tilde en la ú.', 7000, 800),
      ordenar(`${id}_m4`, 'mejorar', '🧩 Ordena las sílabas de la palabra con diptongo:', ['cui-', 'da-', 'do'], '¡Muy ágil!', 8000),
      hueco(`${id}_m5`, 'mejorar', '⏱️ Completa: "El ______ crece en el campo." (hiato)', ['maíz', 'trigo', 'pan', 'heno'], '¡Correcto! Ma-íz lleva tilde en el hiato.', 6000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Aire ➔ Diptongo', 'Raíz ➔ Hiato', 'Fuego ➔ Diptongo', 'Aéreo ➔ Hiato'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Flauta" tiene diptongo (flau-ta)?', ['Sí, "au" va en la misma sílaba', 'No, es un hiato'], '¡Muy bien! Vocal abierta + cerrada átona = diptongo.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué hiato con tilde viste?', 'GRÚA', ['GRÚA', 'AGUA', 'GUANTE', 'SUAVE'], '¡Bien! Grú-a se separa.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "rí-o", la sílaba tónica es ______.', ['rí', 'o', 'las dos', 'ninguna'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué ocurre si la fuerza recae en la vocal cerrada (i, u) junto a una abierta?', ['Se forma un hiato y siempre lleva tilde', 'Se forma un diptongo sin tilde', 'Desaparece la vocal abierta', 'Se añade una hache'], '¡Campeón de diptongos e hiatos!', 6000),
    ],
  };
}

// 25. 5ep_s8_sub3: Diptongos, hiatos, preposiciones y conjunciones
export function genDiptongosHiatosPreposicionesConjunciones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔗 ¿Qué función cumplen las preposiciones?', ['Relacionan palabras indicando lugar, tiempo, causa o destino', 'Nombran objetos y animales', 'Expresan emociones fuertes', 'Indican acciones en pasado'], '¡Exacto! Palabras como a, de, en, con, para y hacia unen elementos.'),
      hueco(`${id}_p2`, 'practicar', '🤝 Completa con la conjunción adecuada antes de "i-": "Padres ______ hijos cantaron juntos."', ['e', 'y', 'u', 'o'], '¡Muy bien! Cambiamos "y" por "e" delante de palabras que empiezan por i- o hi-.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su clase:', ['Hacia ➔ Preposición', 'Pero ➔ Conjunción', 'Cielo ➔ Diptongo', 'País ➔ Hiato'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '✂️ En "ma-íz", ¿por qué hay un hiato con tilde?', ['La fuerza recae en la vocal cerrada "i"', 'Es una preposición invariable'], '¡Exacto! Pa-ís y ma-íz rompen el diptongo con tilde en la i.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con preposición y conjunción:', ['Fuimos', 'al', 'parque', 'y', 'jugamos', 'con', 'todos.'], '¡Muy bien! "Y" es conjunción y "con" es preposición.'),
      hueco(`${id}_p6`, 'practicar', '🔢 Antes de una palabra que empieza por o-, cambiamos "o" por "u": "Llegarán siete ______ ocho amigos."', ['u', 'o', 'e', 'y'], '¡Correcto! Usamos "u" delante de o- u ho-.'),
      op(`${id}_p7`, 'practicar', '🌧️ ¿Qué conjunción expresa oposición en "Quise salir, ______ empezó a llover"?', ['pero', 'y', 'ni', 'e'], '¡Muy bien! "Pero" es una conjunción adversativa.'),
      clasifica(`${id}_p8`, 'practicar', '🌬️ La palabra "a-gua" lleva diptongo. ¿Cuántas sílabas tiene?', ['2 sílabas (a-gua)', '3 sílabas'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las sílabas del hiato:', ['te-', 'a-', 'tro'], '¡Perfecto! Dos vocales abiertas forman hiato.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Las preposiciones y conjunciones tienen género o número?', ['No, son palabras invariables', 'Sí, tienen plural', 'Solo tienen femenino', 'Cambian según el verbo'], '¡Campeón de 5º de Primaria!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué preposición viste?', 'HACIA', ['HACIA', 'HOY', 'HORA', 'HOLA'], '¡Bien! "Hacia" es preposición.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Ciudad" (ciu-dad) tiene diptongo?', ['Sí, u + i forman diptongo', 'No, es un hiato'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra con hiato viste?', 'RAÍZ', ['RAÍZ', 'FLOR', 'HOJA', 'RAMA'], '¡Vista veloz! Ra-íz lleva tilde.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa con la preposición: "El cuadro fue pintado ______ Velázquez."', ['por', 'sin', 'contra', 'bajo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Estudié', 'porque', 'quería', 'aprender.'], '¡Genial! "Porque" es conjunción causal.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Sin ➔ Preposición', 'Aunque ➔ Conjunción', 'Fuego ➔ Diptongo', 'Poema ➔ Hiato'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Desde" y "hasta" son preposiciones?', ['Sí, indican origen y límite', 'No, son adverbios'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué conjunción viste?', 'AUNQUE', ['AUNQUE', 'SOBRE', 'ENTRE', 'HACIA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Un cuento de aventuras ______ intriga."', ['e', 'y', 'u', 'sin'], '¡Exacto! "E" antes de i-.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra contiene un hiato?', ['frío', 'aire', 'peine', 'ciudad'], '¡Campeón!', 6000),
    ],
  };
}
