import {
  PackActividades,
  op,
  hueco,
  ordenar,
  parejas,
  clasifica,
  flash,
} from './typesAndHelpers';

// 1. 2ep_s2_sub1, 3ep_s2_sub2, 4ep_s1_sub1: Género y número / Concordancia
export function genGeneroNumero(id: string, nivel: 2 | 3 | 4): PackActividades {
  const es2do = nivel === 2;
  const es4to = nivel === 4;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👫 ¿Qué dos géneros tienen los sustantivos y adjetivos en español?', ['Masculino y femenino', 'Singular y plural', 'Presente y pasado', 'Largo y corto'], '¡Exacto! El género distingue masculino (el niño) y femenino (la niña).'),
      hueco(`${id}_p2`, 'practicar', '🍎 Completa concordando en género y número: "Las manzanas son ______."', ['rojas', 'rojo', 'roja', 'rojos'], '¡Muy bien! "Las manzanas" está en femenino plural, igual que "rojas".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su género y número:', ['El gato ➔ Masculino singular', 'La mesa ➔ Femenino singular', 'Los libros ➔ Masculino plural', 'Las flores ➔ Femenino plural'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', es4to ? '💧 En "el agua fría", ¿qué género tiene "agua"?' : '🌸 ¿En qué número está la palabra "árboles"?', es4to ? ['Femenino (por eso decimos "fría")', 'Masculino'] : ['Plural (varios)', 'Singular (uno solo)'], es4to ? '¡Bien! "Agua" es femenino, aunque use "el" delante de "a" tónica.' : '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la oración cuidando la concordancia:', ['Unos', 'perros', 'blancos', 'corren', 'juntos.'], '¡Perfecto! Todo concuerda en masculino plural.'),
      hueco(`${id}_p6`, 'practicar', '✏️ El plural de la palabra "luz" es ______.', ['luces', 'luzes', 'luz', 'luza'], '¡Muy bien! Las palabras en -z cambian a -ces en plural.'),
      op(`${id}_p7`, 'practicar', es2do ? '👧 ¿Cuál de estas palabras está en femenino?' : '🎭 ¿Cuál es un sustantivo común en cuanto al género (cambia solo el artículo)?', es2do ? ['la gata', 'el león', 'el abuelo', 'el hermano'] : ['el / la artista', 'el perro / la perra', 'el rey / la reina', 'el caballo / la yegua'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📦 ¿Cómo formamos el plural de una palabra acabada en consonante como "reloj"?', ['Añadiendo -es (relojes)', 'Añadiendo solo -s'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la oración en femenino singular:', ['La', 'pelota', 'nueva', 'bota', 'alto.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración concuerda en femenino plural?', ['Esas niñas listas leen cuentos.', 'Ese niño listo lee cuentos.', 'Unos amigos alegres cantan.', 'La flor roja huele bien.'], '¡Campeón de la concordancia!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Indica el género y número de la palabra vista:', 'ESTRELLA', ['Femenino singular', 'Masculino singular', 'Femenino plural', 'Masculino plural'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿La palabra "lunes" cambia al pasar a plural ("los lunes")?', ['No, es invariable en número', 'Sí, añade -es'], '¡Exacto! Se dice "el lunes" y "los lunes".', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el plural correcto de la palabra vista:', 'PEZ', ['PECES', 'PEZOS', 'PEZA', 'PECESES'], '¡Bien! De pez pasa a peces.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El femenino de "actor" es ______.', ['actriz', 'actora', 'actra', 'actresa'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido en plural:', ['Los', 'peces', 'dorados', 'nadan', 'rápido.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja masculino y femenino:', ['Toro ➔ Vaca', 'Caballo ➔ Yegua', 'Príncipe ➔ Princesa', 'Gallo ➔ Gallina'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "El árbol alto", artículo, nombre y adjetivo concuerdan?', ['Sí, todo en masculino singular', 'No concuerdan'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿En qué número está la palabra vista?', 'CAMIONES', ['Plural', 'Singular', 'Femenino', 'Verbo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Completa en masculino plural: "Unos ______ divertidos."', ['juegos', 'juego', 'jugada', 'jugadas'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja tiene un sustantivo femenino con el artículo "el" delante de "a" tónica?', ['el águila blanca', 'la casa blanca', 'el libro azul', 'unas sillas altas'], '¡Campeón de género y número!', 6000),
    ],
  };
}

// 2. 2ep_s2_sub2 & 3ep_s3_sub1: Artículo y sustantivo / Artículos determinados e indeterminados
export function genArticulos(id: string, nivel: 2 | 3): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📌 ¿Qué palabras son artículos determinados (nombran algo conocido)?', ['el, la, los, las', 'un, una, unos, unas', 'este, ese, aquel', 'mi, tu, su'], '¡Exacto! Usamos "el, la, los, las" cuando ya sabemos de qué hablamos.'),
      hueco(`${id}_p2`, 'practicar', '🎒 Completa con un artículo indeterminado: "Encontré ______ moneda en el suelo."', ['una', 'la', 'el', 'las'], '¡Muy bien! "Un, una, unos, unas" son artículos indeterminados.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada artículo con su sustantivo:', ['El ➔ sol', 'La ➔ luna', 'Unos ➔ lápices', 'Unas ➔ flores'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🐶 En "Un perro ladra", ¿el artículo "un" es determinado o indeterminado?', ['Indeterminado', 'Determinado'], '¡Correcto! Se refiere a un perro cualquiera, no uno conocido.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con artículos:', ['El', 'niño', 'lleva', 'una', 'mochila', 'azul.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏫 Completa con el artículo contracto correcto (a + el): "Vamos ______ parque."', ['al', 'a el', 'del', 'de el'], '¡Muy bien! "A + el" forma "al" y "de + el" forma "del".'),
      op(`${id}_p7`, 'practicar', '🚲 ¿Qué frase lleva un artículo determinado plural?', ['Las bicicletas están limpias.', 'Una bicicleta es roja.', 'Unos niños juegan.', 'El coche corre mucho.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🌲 ¿"Del" (de + el) es un artículo contracto?', ['Sí, une "de" y "el"', 'No, es un sustantivo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Las', 'aves', 'vuelan', 'por', 'el', 'cielo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estas palabras NO es un artículo?', ['este', 'los', 'unas', 'la'], '¡Campeón de los artículos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el artículo que viste:', 'UNAS', ['Indeterminado femenino plural', 'Determinado femenino plural', 'Indeterminado masculino singular', 'Pronombre'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"El" y "los" son artículos determinados masculinos?', ['Sí, singular y plural', 'No, son indeterminados'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el artículo que concuerda con la palabra vista:', 'TIJERAS', ['las', 'la', 'el', 'un'], '¡Bien! "Las tijeras" va en femenino plural.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Venimos ______ colegio muy contentos (de + el).', ['del', 'al', 'el', 'un'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Unas', 'nubes', 'tapan', 'el', 'sol.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada tipo de artículo con su ejemplo:', ['Determinado singular ➔ El balón', 'Determinado plural ➔ Las llaves', 'Indeterminado singular ➔ Una casa', 'Indeterminado plural ➔ Unos cromos'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', nivel === 3 ? '⚡ En "el aula", ¿por qué usamos "el" delante de "aula"?' : '⚡ ¿Concuerda "unas gafas"?', nivel === 3 ? ['Porque "aula" empieza por a tónica', 'Porque "aula" es masculino'] : ['Sí, femenino plural', 'No concuerda'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué artículo determinado viste?', 'LOS', ['LOS', 'UNOS', 'MI', 'ESE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Vi ______ pájaros amarillos en la rama (indeterminado).', ['unos', 'los', 'el', 'una'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie muestra SOLO los cuatro artículos determinados?', ['el, la, los, las', 'un, una, unos, unas', 'mi, tu, su, sus', 'yo, tú, él, ella'], '¡Campeón de artículos!', 6000),
    ],
  };
}

// 3. 2ep_s2_sub3 & 3ep_s2_sub3: Clases de nombres / Sustantivos comunes y propios
export function genClasesDeNombres(id: string, nivel: 2 | 3): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🏷️ ¿Qué nombra un sustantivo propio?', ['A una persona, animal o lugar concreto para distinguirlo de los demás', 'A cualquier objeto de una clase', 'Una acción que hacemos', 'Una cualidad o color'], '¡Exacto! Por ejemplo: "Lucía", "Madrid" o "Ebro".'),
      hueco(`${id}_p2`, 'practicar', '✍️ Todos los sustantivos propios se escriben siempre con ______ inicial.', ['mayúscula', 'minúscula', 'tilde', 'guion'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada sustantivo con su clase:', ['Ciudad ➔ Sustantivo común', 'Sevilla ➔ Sustantivo propio', 'Río ➔ Sustantivo común', 'Guadalquivir ➔ Sustantivo propio'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🐕 ¿Qué tipo de nombre es "perro"?', ['Sustantivo común', 'Sustantivo propio'], '¡Correcto! Nombra a cualquier perro.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un nombre propio:', ['Mi', 'amiga', 'Elena', 'vive', 'en', 'Toledo.'], '¡Perfecto! Elena y Toledo van con mayúscula.'),
      hueco(`${id}_p6`, 'practicar', '🌋 El nombre de una montaña concreta, como "Teide", es un nombre ______.', ['propio', 'común', 'verbal', 'numeral'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', nivel === 3 ? '👥 ¿Qué sustantivo es colectivo (nombra un grupo en singular)?' : '🎒 ¿Cuál es un sustantivo común?', nivel === 3 ? ['rebaño', 'oveja', 'árbol', 'pájaro'] : ['mochila', 'Carlos', 'España', 'Tajo'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🐱 Si llamas "Toby" a tu mascota, ¿"Toby" es nombre propio?', ['Sí, es su nombre particular', 'No, es común'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'río', 'Duero', 'lleva', 'agua', 'fría.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué lista contiene SOLO nombres propios?', ['Marta, Valencia, Pirineos', 'niña, Valencia, montaña', 'mesa, silla, cama', 'río, bosque, ciudad'], '¡Campeón de los sustantivos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', 'GRANADA', ['Sustantivo propio (ciudad)', 'Sustantivo común', 'Adjetivo', 'Verbo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Cuaderno" es un sustantivo común?', ['Sí, va en minúscula', 'No, es propio'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué sustantivo propio de río viste?', 'EBRO', ['EBRO', 'MONTE', 'PLAYA', 'LAGO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La palabra "país" es común, pero "______" es propio.', ['Portugal', 'nación', 'tierra', 'pueblo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mateo', 'visita', 'la', 'ciudad', 'de', 'León.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada sustantivo común con uno propio:', ['Niña ➔ Sofía', 'Planeta ➔ Marte', 'País ➔ Francia', 'Océano ➔ Atlántico'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "El gato Bigotes duerme", ¿cuál es el nombre propio?', ['Bigotes', 'gato'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué sustantivo común viste?', 'VENTANA', ['VENTANA', 'LUCÍA', 'MADRID', 'TEIDE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un sustantivo común nombra seres u objetos de forma ______.', ['general', 'única y exclusiva', 'verbal', 'numérica'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja muestra "común / propio" bien emparejados?', ['escritor / Cervantes', 'libro / cuaderno', 'Pedro / Luis', 'mesa / madera'], '¡Campeón de nombres!', 6000),
    ],
  };
}

// 4. 6ep_s4_sub1: Sustantivos (clasificación semántica y formal completa)
export function genSustantivosCompleto6ep(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '💭 ¿Qué nombra un sustantivo abstracto?', ['Ideas, sentimientos o valores que no se tocan', 'Objetos de madera o hierro', 'Lugares del mapa', 'Grupos de animales'], '¡Exacto! Por ejemplo: "amistad", "justicia" o "alegría".'),
      hueco(`${id}_p2`, 'practicar', '🐝 Un sustantivo que en singular nombra un conjunto de seres (como "enjambre") es ______.', ['colectivo', 'individual', 'abstracto', 'incontable'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada sustantivo con su clasificación:', ['Armario ➔ Concreto e individual', 'Esperanza ➔ Abstracto', 'Arboleda ➔ Concreto y colectivo', 'Agua ➔ Concreto e incontable'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎻 "¿Orquesta" es un sustantivo individual o colectivo?', ['Colectivo (conjunto de músicos)', 'Individual'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un sustantivo abstracto:', ['La', 'sinceridad', 'fortalece', 'nuestra', 'amistad.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌾 El sustantivo colectivo de "oveja" es ______.', ['rebaño', 'bandada', 'jauría', 'piara'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔢 ¿Cuál es un sustantivo no contable (incontable)?', ['harina', 'manzana', 'silla', 'libro'], '¡Exacto! No contamos "una harina, dos harinas", sino kilos de harina.'),
      clasifica(`${id}_p8`, 'practicar', '🕊️ "Bandada" es el colectivo de:', ['pájaros', 'peces'], '¡Muy bien! El de peces es banco o cardumen.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Un', 'sustantivo', 'concreto', 'nombra', 'algo', 'perceptible.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué serie contiene SOLO sustantivos abstractos?', ['bondad, paciencia, miedo', 'nube, trueno, piedra', 'bosque, pino, rama', 'músico, violín, partitura'], '¡Campeón de la clasificación del sustantivo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el sustantivo que viste:', 'ARCHIPIÉLAGO', ['Colectivo (conjunto de islas)', 'Individual', 'Abstracto', 'Propio'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Libertad" es un sustantivo abstracto?', ['Sí, nombra una idea', 'No, es concreto'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué tipo de sustantivo es la palabra vista?', 'ARENA', ['Incontable y concreto', 'Contable y abstracto', 'Colectivo y propio', 'Abstracto y plural'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El sustantivo colectivo de "cerdo" es ______.', ['piara', 'manada', 'jauría', 'cardumen'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'dentista', 'cuida', 'tu', 'dentadura.'], '¡Genial! Dentadura es colectivo.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja individual y colectivo:', ['Perro ➔ Jauría', 'Barco ➔ Flota', 'Soldado ➔ Ejército', 'Álamo ➔ Alameda'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "El atleta / la atleta", ¿cómo es el género del sustantivo?', ['Común en cuanto al género', 'Epiceno'], '¡Correcto! Cambia el artículo para distinguir sexo.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué sustantivo epiceno (mismo artículo para macho y hembra) viste?', 'BALLENA', ['BALLENA', 'NIÑO', 'REY', 'PADRE'], '¡Bien! Decimos la ballena macho o hembra.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La palabra "constelación" es un sustantivo ______ de estrellas.', ['colectivo', 'abstracto', 'incontable', 'propio'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál es la clasificación correcta de "generosidad"?', ['Común, abstracto, individual, incontable', 'Propio, concreto, colectivo', 'Común, concreto, contable', 'Colectivo, concreto, masculino'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 5. 2ep_s3_sub1 & 3ep_s4_sub2: Determinantes demostrativos
export function genDemostrativos(id: string, nivel: 2 | 3): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👉 ¿Qué indican los determinantes demostrativos?', ['La distancia entre quien habla y lo señalado', 'El tamaño de un objeto', 'El color de las cosas', 'El tiempo del verbo'], '¡Exacto! Indican cercanía, distancia media o lejanía.'),
      hueco(`${id}_p2`, 'practicar', '🖐️ Si tengo el lápiz en la mano (cerca), digo: "______ lápiz es mío."', ['Este', 'Ese', 'Aquel', 'Aquella'], '¡Muy bien! "Este, esta, estos, estas" indican cercanía.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada demostrativo con su distancia:', ['Este, esta ➔ Cercanía', 'Ese, esa ➔ Distancia media', 'Aquel, aquella ➔ Lejanía', 'Aquellos, aquellas ➔ Lejanía (plural)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🏔️ Para señalar una montaña muy lejana en el horizonte usamos:', ['aquella montaña', 'esta montaña'], '¡Correcto! Lejanía = aquel, aquella, aquellos, aquellas.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un demostrativo de distancia media:', ['Ese', 'cuaderno', 'azul', 'está', 'en', 'tu', 'mesa.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌼 Señalas unas flores que están lejos de ti: "Mira ______ flores."', ['aquellas', 'estas', 'esas', 'aquellos'], '¡Muy bien! Concuerda en femenino plural y lejanía.'),
      op(`${id}_p7`, 'practicar', '📍 ¿Qué grupo indica distancia media (ni muy cerca ni muy lejos)?', ['ese, esa, esos, esas', 'este, esta, estos, estas', 'aquel, aquella, aquellos, aquellas', 'el, la, los, las'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📚 En "Estos libros son divertidos", ¿los libros están cerca o lejos?', ['Cerca de quien habla', 'Muy lejos'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Aquellos', 'árboles', 'dan', 'mucha', 'sombra.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿En qué frase hay un demostrativo de lejanía femenino?', ['Aquella mochila es nueva.', 'Esta mochila es nueva.', 'Esa mochila es nueva.', 'Aquellos lápices son azules.'], '¡Campeón de los demostrativos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué distancia indica el demostrativo que viste?', 'AQUELLA', ['Lejanía', 'Cercanía', 'Distancia media', 'Pertenencia'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Esas estrellas" indica distancia media?', ['Sí, ese/esa/esos/esas es distancia media', 'No, es cercanía'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué demostrativo de cercanía plural viste?', 'ESTOS', ['ESTOS', 'ESOS', 'AQUELLOS', 'AQUEL'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El masculino singular de lejanía es ______.', ['aquel', 'este', 'ese', 'aquello'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', [nivel === 3 ? 'Aquella' : 'Esa', 'nube', 'parece', 'un', 'barco.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada situación con su demostrativo:', ['Mi propio libro ➔ Este libro', 'Tu estuche ahí cerca ➔ Ese estuche', 'La luna en el cielo ➔ Aquella luna', 'Tus zapatos ➔ Esos zapatos'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los demostrativos siempre concuerdan en género y número con el nombre?', ['Sí, siempre', 'No, son invariables'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué demostrativo femenino de distancia media viste?', 'ESA', ['ESA', 'ESTA', 'AQUELLA', 'ESE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Aquí tengo ______ cartas para ti" (cercanía).', ['estas', 'esas', 'aquellas', 'aquel'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué trío ordena bien "cercanía - media - lejanía"?', ['este - ese - aquel', 'aquel - ese - este', 'ese - este - aquel', 'este - aquel - ese'], '¡Campeón de demostrativos!', 6000),
    ],
  };
}

// 6. 3ep_s5_sub1: Determinantes posesivos
export function genPosesivos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎒 ¿Qué expresan los determinantes posesivos?', ['A quién pertenece algo (posesión)', 'La distancia de un objeto', 'Una cantidad exacta', 'El orden en una fila'], '¡Exacto! Por ejemplo: "mi casa", "tu libro", "nuestra clase".'),
      hueco(`${id}_p2`, 'practicar', '🐕 Completa con un posesivo de 1ª persona: "Yo paseo a ______ perro."', ['mi', 'tu', 'su', 'vuestro'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada posesivo con su poseedor:', ['Mi / mis ➔ De mí (1ª persona)', 'Tu / tus ➔ De ti (2ª persona)', 'Su / sus ➔ De él o ella (3ª persona)', 'Nuestro / nuestra ➔ De nosotros'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🏫 En "Nuestra escuela es grande", ¿cuántos poseedores hay?', ['Varios poseedores (nosotros)', 'Un solo poseedor'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con posesivos:', ['Mis', 'abuelos', 'viven', 'en', 'su', 'pueblo.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '✏️ Si el estuche es de vosotros, decís: "______ estuche es verde."', ['Vuestro', 'Nuestro', 'Mi', 'Tu'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⚠️ ¿Qué diferencia hay entre "tu" (posesivo) y "tú" (pronombre)?', ['El posesivo "tu" va sin tilde y acompaña a un nombre', 'Son iguales y siempre llevan tilde', 'El posesivo siempre lleva tilde', 'Ninguna diferencia'], '¡Exacto! "Tu cuaderno" (sin tilde) vs "¿Tú vienes?" (con tilde).'),
      clasifica(`${id}_p8`, 'practicar', '📚 En "Sus libros", ¿el objeto poseído está en singular o en plural?', ['En plural (varios libros)', 'En singular'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Vuestras', 'mochilas', 'están', 'muy', 'ordenadas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra es un determinante posesivo?', ['nuestras', 'estas', 'aquel', 'tres'], '¡Campeón de los posesivos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el posesivo que viste:', 'NUESTRO', ['Varios poseedores (1ª persona)', 'Un solo poseedor (1ª persona)', '2ª persona singular', '3ª persona'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Tu camiseta", ¿"tu" lleva tilde?', ['No, es determinante posesivo', 'Sí, siempre lleva tilde'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué posesivo de 2ª persona plural viste?', 'VUESTRAS', ['VUESTRAS', 'NUESTRAS', 'MIS', 'SUS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Ellos ordenaron ______ juguetes antes de cenar.', ['sus', 'mi', 'tu', 'nuestra'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mi', 'hermana', 'busca', 'sus', 'zapatos.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja posesivo y ejemplo correcto:', ['Mi ➔ bicicleta', 'Nuestros ➔ amigos', 'Vuestra ➔ profesora', 'Tus ➔ colores'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "La casa suya", el posesivo va detrás del sustantivo?', ['Sí, los posesivos también pueden ir detrás', 'No, eso es un verbo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué posesivo viste?', 'TUS', ['TUS', 'ESOS', 'UNOS', 'DOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Nosotros cuidamos ______ planeta Tierra.', ['nuestro', 'vuestro', 'mi', 'tus'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie tiene SOLO determinantes posesivos?', ['mi, tu, su, nuestro', 'este, ese, aquel, su', 'el, la, un, una', 'uno, dos, tres, cuatro'], '¡Campeón de posesivos!', 6000),
    ],
  };
}

// 7. 3ep_s6_sub1: Determinantes numerales
export function genNumerales(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔢 ¿Qué dos tipos principales de determinantes numerales existen?', ['Cardinales y ordinales', 'Determinados e indeterminados', 'Posesivos y demostrativos', 'Simples y compuestos'], '¡Exacto! Cardinales cuentan cantidad; ordinales indican orden.'),
      hueco(`${id}_p2`, 'practicar', '🏆 Completa con un numeral ordinal: "Marta llegó en ______ lugar."', ['primer', 'uno', 'dos', 'cuatro'], '¡Muy bien! Primero, segundo, tercero indican orden.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada numeral con su clase:', ['Tres lápices ➔ Cardinal (cantidad)', 'Tercer piso ➔ Ordinal (orden)', 'Doce meses ➔ Cardinal (cantidad)', 'Quinta página ➔ Ordinal (orden)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎂 En "Cumplo nueve años", ¿qué tipo de numeral es "nueve"?', ['Numeral cardinal', 'Numeral ordinal'], '¡Correcto! Indica cantidad exacta.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos numerales:', ['Dos', 'niños', 'subieron', 'al', 'cuarto', 'piso.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '📖 El orden después del décimo (10.º) es el ______.', ['undécimo', 'once', 'primero', 'vigésimo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✍️ ¿Hasta qué número se escriben en una sola palabra los cardinales?', ['Hasta el treinta (treinta)', 'Solo hasta el diez', 'Hasta el cien siempre', 'Nunca se juntan'], '¡Exacto! Veintiuno, veintidós, veintinueve; desde treinta y uno van separados.'),
      clasifica(`${id}_p8`, 'practicar', '🥈 "¿Segundo" es un determinante numeral ordinal?', ['Sí, indica el orden número 2', 'No, es cardinal'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las piezas del podio:', ['primero,', 'segundo,', 'tercero,', 'cuarto'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué frase usa un numeral ordinal?', ['Vivo en la octava planta.', 'Compré ocho naranjas.', 'Tengo diez cromos.', 'Vinieron cuatro amigos.'], '¡Campeón de los numerales!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el numeral que viste:', 'SÉPTIMO', ['Ordinal (orden 7.º)', 'Cardinal', 'Posesivo', 'Demostrativo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Veinticuatro" se escribe en una sola palabra?', ['Sí, los del 21 al 29 van juntos', 'No, va separado'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la cantidad del ordinal visto:', 'NOVENO', ['Lugar 9.º', 'Lugar 8.º', 'Lugar 10.º', 'Lugar 7.º'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Delante de un sustantivo masculino decimos "el ______ día", no "primero".', ['primer', 'primera', 'uno', 'once'], '¡Muy bien! Apócope de primero y tercero (primer, tercer).', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Cinco', 'amigos', 'corren', 'la', 'tercera', 'carrera.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cardinal y ordinal:', ['6 ➔ Sexto', '8 ➔ Octavo', '10 ➔ Décimo', '12 ➔ Duodécimo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Cien días", "cien" es cardinal?', ['Sí, indica cantidad', 'No, es ordinal'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué numeral cardinal viste?', 'QUINCE', ['QUINCE', 'QUINTO', 'SEXTO', 'DÉCIMO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El puesto número 20 en una carrera es el ______.', ['vigésimo', 'veinte', 'duodécimo', 'décimo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie muestra SOLO numerales ordinales?', ['primero, quinto, octavo', 'uno, cinco, ocho', 'tres, tercero, treinta', 'muchos, pocos, varios'], '¡Campeón de numerales!', 6000),
    ],
  };
}

// 8. 5ep_s6_sub1 & 6ep_s6_sub1: Determinantes y pronombres
export function genDeterminantesYPronombres(id: string, nivel: 5 | 6): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔑 ¿Cómo distinguimos un determinante de un pronombre?', ['El determinante acompaña al nombre; el pronombre lo sustituye', 'El determinante va siempre al final', 'El pronombre siempre lleva tilde', 'No tienen ninguna diferencia'], '¡Exacto! Ejemplo: "Este libro" (determinante) vs "Este me gusta" (pronombre).'),
      hueco(`${id}_p2`, 'practicar', '📖 En "Algunos alumnos leen", la palabra "algunos" es un ______ indefinido.', ['determinante', 'pronombre', 'verbo', 'adverbio'], '¡Muy bien! Porque acompaña al sustantivo "alumnos".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra destacada con su función:', ['"Mi bici" (Mi) ➔ Determinante posesivo', '"Esta es rápida" (Esta) ➔ Pronombre demostrativo', '"Tres libros" (Tres) ➔ Determinante numeral', '"Tengo tres" (tres) ➔ Pronombre numeral'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎯 En "Ninguno faltó a clase", ¿qué es "ninguno"?', ['Pronombre indefinido (sustituye al nombre)', 'Determinante indefinido'], '¡Correcto! No acompaña a ningún sustantivo.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con determinante y pronombre:', ['Aquella', 'niña', 'trajo', 'dos', 'y', 'yo', 'llevé', 'tres.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎁 En "¿Qué quieres?", la palabra "qué" funciona como pronombre ______.', ['interrogativo', 'posesivo', 'numeral', 'indefinido'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', nivel === 6 ? '🧩 ¿Qué oración contiene un pronombre relativo?' : '🧩 ¿Qué oración tiene un pronombre indefinido?', nivel === 6 ? ['El libro que leí era genial.', 'Lee este libro ahora.', 'Tengo muchos libros.', 'Mi libro está aquí.'] : ['Nadie abrió la puerta todavía.', 'Muchos amigos vinieron ayer.', 'Algún día viajaremos allí.', 'Tres perros corren por el parque.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🏠 En "Nuestra casa es acogedora", "nuestra" es:', ['Determinante posesivo', 'Pronombre posesivo'], '¡Muy bien! Acompaña a "casa".'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'determinante', 'presenta', 'al', 'sustantivo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿En qué frase "aquel" es PRONOMBRE demostrativo?', ['Prefiero aquel.', 'Prefiero aquel cuadro.', 'Aquel pintor viajó mucho.', 'Mira aquel árbol alto.'], '¡Campeón de determinantes y pronombres!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra en "Muchos vinieron":', 'MUCHOS', ['Pronombre indefinido', 'Determinante indefinido', 'Adverbio', 'Sustantivo'], '¡Ojo veloz! Sustituye a personas.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Esos cromos son tuyos", ¿qué es "esos"?', ['Determinante demostrativo', 'Pronombre demostrativo'], '¡Exacto! Acompaña a cromos.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué clase es "¡Cuántos libros!"?', '¡CUÁNTOS!', ['Determinante exclamativo', 'Pronombre personal', 'Artículo', 'Preposición'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "El mío está en la mesa", "mío" es un ______ posesivo.', ['pronombre', 'determinante', 'adverbio', 'verbo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ellos', 'guardaron', 'sus', 'cosas', 'allí.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada ejemplo:', ['Varios amigos ➔ Determinante indefinido', 'Varios llegaron tarde ➔ Pronombre indefinido', 'Dos cuadernos ➔ Determinante numeral', 'Dame dos ➔ Pronombre numeral'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "¿Cuál prefieres?", ¿"cuál" es pronombre interrogativo?', ['Sí, sustituye al objeto elegido', 'No, es determinante posesivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Clasifica "Alguien" en "Alguien llamó":', 'ALGUIEN', ['Pronombre indefinido', 'Determinante artículo', 'Verbo', 'Adjetivo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "La cuarta fila", "cuarta" es ______ numeral ordinal.', ['determinante', 'pronombre', 'adverbio', 'verbo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración contiene DOS pronombres?', ['Ella me dio esto.', 'La niña trajo este libro.', 'Mi amigo compró dos panecillos.', 'Aquella mesa es muy grande.'], '¡Campeón gramatical!', 6000),
    ],
  };
}

// 9. 2ep_s3_sub4: Adjetivos calificativos
export function genAdjetivosCalificativos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎨 ¿Para qué sirven los adjetivos calificativos?', ['Para decir cómo son o cómo están las personas, animales o cosas', 'Para indicar una acción', 'Para sustituir a los nombres propios', 'Para contar números'], '¡Exacto! Ejemplo: "perro grande", "niña alegre".'),
      hueco(`${id}_p2`, 'practicar', '🍓 Completa con un adjetivo: "La fresa es roja y ______."', ['dulce', 'correr', 'ella', 'desde'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada sustantivo con un adjetivo adecuado:', ['Nieve ➔ Blanca', 'León ➔ Feroz', 'Tortuga ➔ Lenta', 'Sol ➔ Brillante'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📏 En "El árbol alto", ¿cuál es el adjetivo?', ['alto', 'árbol'], '¡Correcto! Dice cómo es el árbol.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos adjetivos:', ['El', 'gato', 'negro', 'es', 'muy', 'suave.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌊 Completa concordando: "Las olas del mar son ______."', ['grandes', 'grande', 'alto', 'verdesito'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🌈 ¿Cuál de estas palabras es un adjetivo?', ['alegre', 'saltar', 'mesa', 'ayer'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🐘 ¿"Enorme" y "pequeño" son adjetivos?', ['Sí, indican tamaño', 'No, son verbos'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Tengo', 'una', 'bicicleta', 'nueva', 'y', 'rápida.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo tiene SOLO adjetivos calificativos?', ['bonito, suave, alto', 'mesa, silla, cama', 'correr, saltar, leer', 'él, ella, nosotros'], '¡Campeón de los adjetivos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué adjetivo viste?', 'VALIENTE', ['VALIENTE', 'LEÓN', 'CORRER', 'AYER'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Agua fría", ¿"fría" concuerda en femenino singular con "agua"?', ['Sí, siempre concuerdan', 'No concuerda'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué adjetivo de color viste?', 'AMARILLO', ['AMARILLO', 'LIMÓN', 'PINTAR', 'CIELO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa concordando: "Unos zapatos ______."', ['limpios', 'limpio', 'limpia', 'limpias'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'cielo', 'azul', 'está', 'despejado.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada sustantivo con su adjetivo:', ['Helado ➔ Frío', 'Fuego ➔ Caliente', 'Pluma ➔ Ligera', 'Roca ➔ Dura'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Puede un adjetivo ir delante del sustantivo ("un buen amigo")?', ['Sí, delante o detrás', 'No, solo detrás'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué adjetivo viste?', 'DIVERTIDO', ['DIVERTIDO', 'JUEGO', 'JUGAR', 'CON'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Una persona que dice la verdad es ______.', ['sincera', 'mesa', 'correr', 'azul'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuántos adjetivos hay en "La casa blanca tiene un jardín hermoso"?', ['Dos (blanca y hermoso)', 'Ninguno', 'Uno (casa)', 'Cuatro'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 10. 3ep_s7_sub1: El adjetivo y sus clases (explicativos y especificativos)
export function genAdjetivoYSusClases(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔍 ¿Qué hace un adjetivo especificativo?', ['Distingue un ser u objeto de otros de su misma clase', 'Repite una cualidad evidente de la palabra', 'Indica siempre una acción pasada', 'Nombra a una persona'], '¡Exacto! Ejemplo: "Dame el lápiz rojo" (lo distingue del azul o verde).'),
      hueco(`${id}_p2`, 'practicar', '❄️ En "La blanca nieve cubre la sierra", "blanca" es un adjetivo ______.', ['explicativo (epíteto)', 'especificativo', 'numeral', 'posesivo'], '¡Muy bien! Toda la nieve es blanca; solo destaca su cualidad.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada frase con su clase de adjetivo:', ['Camiseta verde ➔ Especificativo (la distingue)', 'Oscura noche ➔ Explicativo (cualidad propia)', 'Perro pequeño ➔ Especificativo', 'Verde hierba ➔ Explicativo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔥 En "El ardiente fuego", ¿qué tipo de adjetivo es "ardiente"?', ['Explicativo (el fuego siempre arde)', 'Especificativo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con adjetivo especificativo:', ['Guarda', 'los', 'libros', 'nuevos', 'en', 'la', 'estantería.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🍬 En "La dulce miel", el adjetivo explicativo va ______ del sustantivo.', ['delante', 'al final de la frase', 'dentro del verbo', 'con guion'], '¡Muy bien! Los explicativos suelen ir delante del nombre.'),
      op(`${id}_p7`, 'practicar', '👟 ¿Cuál es un adjetivo especificativo?', ['zapatillas deportivas', 'blanca nieve', 'frío hielo', 'dulce azúcar'], '¡Exacto! Hay zapatillas de estar por casa y zapatillas deportivas.'),
      clasifica(`${id}_p8`, 'practicar', '✂️ En "Una película divertida", ¿"divertida" concuerda con "película"?', ['Sí, femenino singular', 'No concuerda'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'manso', 'cordero', 'descansa', 'en', 'el', 'prado.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué adjetivo tiene una sola forma para masculino y femenino ("de una terminación")?', ['inteligente (niño/niña inteligente)', 'alto / alta', 'guapo / guapa', 'rojo / roja'], '¡Campeón de las clases de adjetivos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el adjetivo en "Frío invierno":', 'FRÍO INVIERNO', ['Explicativo', 'Especificativo', 'Demostrativo', 'Numeral'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Ponme el plato hondo", ¿"hondo" es especificativo?', ['Sí, lo distingue del plato llano', 'No, es explicativo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica "Feroz" en "Feroz león":', 'FEROZ LEÓN', ['Explicativo', 'Especificativo', 'Artículo', 'Verbo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Un adjetivo invariable en género como "veloz" es de ______ terminación.', ['una', 'dos', 'tres', 'ninguna'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ponte', 'el', 'abrigo', 'grueso', 'hoy.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada ejemplo:', ['Cielo azulado ➔ Explicativo', 'Bolígrafo azul ➔ Especificativo', 'Amable (chico/chica) ➔ De una terminación', 'Listo / lista ➔ De dos terminaciones'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los adjetivos especificativos suelen ir detrás del sustantivo?', ['Sí (casa grande, mesa redonda)', 'No, nunca'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué adjetivo de una terminación viste?', 'FELIZ', ['FELIZ', 'ALTO', 'GUAPO', 'LISTO'], '¡Bien! Decimos niño feliz y niña feliz.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "La suave brisa", el adjetivo "suave" es ______.', ['explicativo', 'numeral', 'indefinido', 'posesivo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo tiene SOLO adjetivos especificativos en contexto?', ['coche eléctrico, mesa cuadrada', 'blanca nieve, dulce miel', 'verde hierba, alto cielo', 'fiero tigre, cálido sol'], '¡Campeón de 3º!', 6000),
    ],
  };
}

// 11. 4ep_s2_sub3: Comparaciones y grados del adjetivo
export function genGradosDelAdjetivo(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📊 ¿Cuáles son los tres grados del adjetivo?', ['Positivo, comparativo y superlativo', 'Presente, pasado y futuro', 'Singular, plural y neutro', 'Cardinales y ordinales'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🏅 En "Este salto es altísimo", el adjetivo está en grado ______.', ['superlativo', 'positivo', 'comparativo', 'ordinal'], '¡Muy bien! Expresa la cualidad en su grado máximo.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con el grado de su adjetivo:', ['Pedro es alto ➔ Grado positivo', 'Pedro es más alto que Luis ➔ Comparativo de superioridad', 'Pedro es tan alto como Ana ➔ Comparativo de igualdad', 'Pedro es altísimo ➔ Grado superlativo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '⚖️ "Menos rápido que" es un comparativo de:', ['Inferioridad', 'Superioridad'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase en comparativo de igualdad:', ['Clara', 'es', 'tan', 'simpática', 'como', 'su', 'prima.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌟 Podemos formar el superlativo con "-ísimo" o con el adverbio "______ + adjetivo".', ['muy', 'tan', 'menos', 'casi'], '¡Muy bien! "Muy grande" o "grandísimo".'),
      op(`${id}_p7`, 'practicar', '⚠️ ¿Cuál es el comparativo correcto de "bueno"?', ['mejor', 'más bueno', 'buenísimo', 'peor'], '¡Exacto! Y el superlativo culto es "óptimo".'),
      clasifica(`${id}_p8`, 'practicar', '🐇 En "El tren es veloz", ¿en qué grado está "veloz"?', ['Positivo', 'Superlativo'], '¡Muy bien! Expresa la cualidad sin comparar.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase en superlativo:', ['Aquel', 'paisaje', 'era', 'bellísimo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración está en grado comparativo de superioridad?', ['Este río es más ancho que aquel.', 'Este río es ancho.', 'Este río es anchísimo.', 'Este río es tan ancho como el otro.'], '¡Campeón de los grados del adjetivo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el grado del adjetivo visto:', 'PEQUEÑÍSIMO', ['Superlativo', 'Positivo', 'Comparativo de igualdad', 'Comparativo de inferioridad'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Tan alto como" expresa igualdad?', ['Sí, comparativo de igualdad', 'No, superioridad'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el superlativo de "antiguo" que viste:', 'ANTIQUÍSIMO', ['ANTIQUÍSIMO', 'MUY VIEJO', 'MÁS ANTIGUO', 'MENOS ANTIGUO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El comparativo irregular de "malo" es ______.', ['peor', 'mejor', 'mayor', 'menor'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mi', 'mochila', 'pesa', 'menos', 'que', 'la', 'tuya.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada grado con su estructura:', ['Positivo ➔ Adjetivo sin modificar', 'Comparativo superioridad ➔ Más ... que', 'Comparativo igualdad ➔ Tan ... como', 'Superlativo ➔ Muy ... / -ísimo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Óptimo" es el superlativo culto de "bueno"?', ['Sí, y "pésimo" es el de "malo"', 'No, es positivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿En qué grado está "listo" en "Un alumno listo"?', 'LISTO', ['Positivo', 'Superlativo', 'Comparativo', 'Verbal'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El comparativo de "grande" en edad o importancia es ______.', ['mayor', 'menor', 'peor', 'mejor'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie muestra "positivo - comparativo - superlativo"?', ['fuerte - más fuerte que - fortísimo', 'fuerte - fortísimo - más fuerte', 'débil - menos - mucho', 'alto - bajo - grande'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 12. 5ep_s4_sub3: Adjetivos y sus grados. Pronombres personales
export function genAdjetivosGradosYPronombres(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👥 ¿Qué hacen los pronombres personales?', ['Sustituyen al nombre y señalan las personas gramaticales', 'Expresan cualidades del sustantivo', 'Indican lugar y tiempo', 'Unen palabras como preposiciones'], '¡Exacto! Yo, tú, él, nosotros, vosotros, ellos...'),
      hueco(`${id}_p2`, 'practicar', '🏆 El grado máximo del adjetivo "fuerte" es ______ o "muy fuerte".', ['fortísimo', 'más fuerte que', 'tan fuerte como', 'fuerte'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada elemento con su análisis:', ['Nosotros ➔ Pronombre personal tónico (1ª pl.)', 'Me / nos ➔ Pronombre personal átono', 'Tan dulce como ➔ Comparativo de igualdad', 'Celebrísimo ➔ Grado superlativo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎯 En "Ella nos ayudó", ¿qué dos palabras son pronombres personales?', ['Ella y nos', 'ayudó y en'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con pronombre y superlativo:', ['Vosotros', 'sois', 'amabilísimos', 'con', 'todos.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '⚡ En "Se lo dije ayer", "se" y "lo" son pronombres personales ______.', ['átonos', 'tónicos', 'posesivos', 'demostrativos'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⚖️ ¿Cuál es el comparativo sintético de "pequeño"?', ['menor', 'mayor', 'mejor', 'peor'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📣 En "Eso es para mí", ¿"mí" lleva tilde por ser pronombre personal?', ['Sí, para distinguirlo del posesivo "mi"', 'No, nunca lleva tilde'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Ellos', 'son', 'más', 'rápidos', 'que', 'nosotros.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja contiene SOLO pronombres personales tónicos?', ['tú y conmigo', 'me y te', 'le y les', 'mi y su'], '¡Campeón de adjetivos y pronombres!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el pronombre visto:', 'NOSOTRAS', ['Tónico (1ª persona plural)', 'Átono', 'Posesivo', 'Demostrativo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Pésimo" es el superlativo culto de "malo"?', ['Sí, es superlativo absoluto', 'No, es positivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica "TE" en "Te llamé ayer":', 'TE', ['Pronombre personal átono', 'Pronombre tónico', 'Infusión (té)', 'Determinante'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En grado superlativo, "bueno" culto es ______.', ['óptimo', 'pésimo', 'mínimo', 'máximo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Él', 'nos', 'contó', 'una', 'historia', 'buenísima.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada elemento:', ['Yo, tú, él ➔ Pronombres tónicos', 'Lo, la, le, me ➔ Pronombres átonos', 'Más listo que ➔ Comparativo superioridad', 'Listísimo ➔ Superlativo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Acompáñame", el "-me" pegado al verbo es un pronombre átono?', ['Sí, es pronombre enclítico', 'No, es un sufijo diminutivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué grado muestra "muy amable"?', 'MUY AMABLE', ['Superlativo absoluto', 'Comparativo igualdad', 'Positivo', 'Inferioridad'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El pronombre tónico con la preposición "con" + "ti" forma ______.', ['contigo', 'conmigo', 'consigo', 'con ti'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué frase contiene un superlativo y un pronombre personal átono?', ['Nos dieron un premio grandísimo.', 'El premio grande fue para Juan.', 'Mis amigos son más altos que yo.', 'Aquella casa parece antigua.'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 13. 6ep_s4_sub3: Adjetivos y acentuación especial
export function genAdjetivosYAcentuacionEspecial(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '✨ ¿Llevan tilde los adjetivos en grado superlativo acabados en -ísimo / -ísima?', ['Sí, siempre porque son esdrújulos', 'Nunca llevan tilde', 'Solo si acaban en -n', 'Solo en plural'], '¡Exacto! "Riquísimo", "altísima", "guapísimos".'),
      hueco(`${id}_p2`, 'practicar', '📌 Cuando añadimos -mente a un adjetivo con tilde ("fácil" + "-mente"), ______ la tilde.', ['mantiene', 'pierde', 'cambia de vocal', 'duplica'], '¡Muy bien! "Fácilmente" conserva la tilde de "fácil".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su regla especial de tilde:', ['Ágil + mente ➔ Ágilmente (mantiene tilde)', 'Suave + mente ➔ Suavemente (sin tilde)', 'Cortés + mente ➔ Cortésmente (mantiene tilde)', 'Lento + mente ➔ Lentamente (sin tilde)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📝 En "teórico-práctico", ¿ambas partes conservan su tilde?', ['Sí, van separadas por guion', 'No, solo la última'], '¡Correcto! En compuestos con guion cada palabra sigue su regla.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con adverbio de adjetivo:', ['Resolvió', 'el', 'problema', 'fácilmente.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎯 "Baloncesto" no lleva tilde, pero "cortaúñas" ______ tilde por el hiato.', ['lleva', 'pierde', 'evita', 'borra'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔍 ¿Qué adjetivo es invariable en género y lleva tilde por ser agudo terminado en vocal?', ['marroquí', 'andaluz', 'asturiano', 'francés'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📚 "¿Rápidamente" mantiene la tilde de "rápida"?', ['Sí, conserva la tilde original', 'No, la pierde'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'adjetivo', 'superlativo', 'es', 'esdrújulo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja reúne un adverbio acabado en -mente con tilde y un superlativo?', ['difícilmente y dulcísimo', 'suavemente y alegre', 'coche y reloj', 'lentamente y veloz'], '¡Campeón de acentuación especial!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Por qué lleva tilde la palabra que viste?', 'CORTÉSMENTE', ['Porque "cortés" lleva tilde', 'Porque acaba en vocal', 'Porque es monosílaba', 'Por ser verbo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Alegremente" lleva tilde?', ['No, porque "alegre" no lleva tilde', 'Sí, es esdrújula'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué adjetivo compuesto con guion viste?', 'HISPANO-LUSO', ['HISPANO-LUSO', 'BALONCESTO', 'GIRASOL', 'MEDIODÍA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El superlativo correcto de "amable" (con tilde) es ______.', ['amabilísimo', 'amablísimo', 'amabilissimo', 'amableísimo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Un', 'examen', 'físico-químico', 'exige', 'atención.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja adjetivo y su derivado en -mente:', ['Último ➔ Últimamente (con tilde)', 'Feliz ➔ Felizmente (sin tilde)', 'Común ➔ Comúnmente (con tilde)', 'Clara ➔ Claramente (sin tilde)'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Tímida" al pasar a "tímidamente" conserva la tilde?', ['Sí, la mantiene en la primera í', 'No, la cambia al final'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué superlativo viste?', 'CELEBÉRRIMO', ['CELEBÉRRIMO', 'FAMOSO', 'CONOCIDO', 'POPULAR'], '¡Bien! Superlativo culto de célebre.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un adjetivo terminado en -ble forma el superlativo en ______.', ['-bilísimo', '-blísimo', '-bísimo', '-blezo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie reúne adverbio con tilde, superlativo y compuesto con guion?', ['ágilmente, bellísimo, físico-químico', 'suavemente, amable, balón', 'alegremente, alto, reloj', 'despacio, bonito, lápiz'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 14. 6ep_s6_sub3: Los grados del adjetivo y el grupo verbal
export function genGradosAdjetivoYGrupoVerbal(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎯 ¿Cuál es el núcleo del grupo verbal (GV)?', ['El verbo', 'El sustantivo', 'El adjetivo', 'La preposición'], '¡Exacto! El grupo verbal forma el predicado de la oración.'),
      hueco(`${id}_p2`, 'practicar', '🏅 En "Su trabajo resultó brillantísimo", el adjetivo está en grado ______.', ['superlativo absoluto', 'positivo', 'comparativo de igualdad', 'comparativo de inferioridad'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada elemento con su análisis:', ['Escribió una carta ➔ Grupo verbal (núcleo: escribió)', 'El libro es interesantísimo ➔ Superlativo', 'Más veloz que el viento ➔ Comparativo de superioridad', 'Óptimo / Pésimo ➔ Superlativos cultos'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔍 En "Compramos flores frescas ayer", ¿el núcleo del GV es "compramos"?', ['Sí, es el verbo conjugado', 'No, es "flores"'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con grupo verbal y grado comparativo:', ['El', 'río', 'baja', 'más', 'caudaloso', 'que', 'ayer.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '⚖️ En "Este problema es el más sencillo de todos", tenemos superlativo ______.', ['relativo', 'absoluto', 'positivo', 'culto'], '¡Muy bien! Destaca dentro de un grupo ("de todos").'),
      op(`${id}_p7`, 'practicar', '🧩 ¿Qué complemento del grupo verbal responde a "¿Qué?" cuando es sustituible por "lo, la, los, las"?', ['Complemento directo (CD)', 'Complemento de tiempo', 'Núcleo nominal', 'Determinante'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '✨ "¿Mínimo" es el superlativo sintético de "pequeño"?', ['Sí (pequeño - menor - mínimo)', 'No, es de grande'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'núcleo', 'del', 'predicado', 'es', 'el', 'verbo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo verbal incluye un adjetivo en grado superlativo?', ['Parecía agotadísima después del partido.', 'Corrió por el parque verde.', 'Leyó un libro antiguo.', 'Trajo dos manzanas rojas.'], '¡Campeón de adjetivos y grupo verbal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica el núcleo del GV visto:', 'DIBUJARON UN MAPA', ['DIBUJARON', 'UN', 'MAPA', 'LOS'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿El más rápido de la clase" es superlativo relativo?', ['Sí, compara dentro de un grupo', 'No, es grado positivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el superlativo culto de "grande" visto:', 'MÁXIMO', ['MÁXIMO', 'MÍNIMO', 'ÓPTIMO', 'PÉSIMO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "Entregó un premio a su amiga", "un premio" es complemento ______.', ['directo', 'circunstancial', 'agente', 'atributo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'atletas', 'llegaron', 'muy', 'satisfechas.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada estructura:', ['Cantó alegremente ➔ Verbo + CC modo', 'Es altísimo ➔ Verbo copulativo + superlativo', 'El mejor del equipo ➔ Superlativo relativo', 'Entregó cartas ➔ Verbo + CD'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Todo predicado forma un grupo verbal cuyo eje es el verbo?', ['Sí, siempre', 'No, puede no tener verbo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué complemento es "ayer" en "Llegó ayer"?', 'AYER', ['CC de tiempo', 'CD', 'CI', 'Atributo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Tan divertido como el circo" es comparativo de ______.', ['igualdad', 'superioridad', 'inferioridad', 'superlativo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué análisis del verbo "Trajo flores a su madre" es correcto?', ['Núcleo: trajo; CD: flores; CI: a su madre', 'Núcleo: flores; CD: trajo', 'Sujeto: flores; Atributo: madre', 'Solo tiene sujeto'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 15. 3ep_s8_sub1: Pronombres personales
export function genPronombresPersonales(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👤 ¿Para qué sirven los pronombres personales?', ['Para nombrar a personas o cosas sin repetir su sustantivo', 'Para indicar tamaño y color', 'Para expresar acciones pasadas', 'Para contar sílabas'], '¡Exacto! En lugar de repetir "Ana canta", decimos "Ella canta".'),
      hueco(`${id}_p2`, 'practicar', '🙋 Completa con un pronombre de 1ª persona singular: "______ leo un libro."', ['Yo', 'Tú', 'Él', 'Nosotros'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada pronombre con su persona:', ['Yo ➔ 1ª persona singular', 'Tú ➔ 2ª persona singular', 'Él / Ella ➔ 3ª persona singular', 'Nosotros / Nosotras ➔ 1ª persona plural'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👥 Para dirigirte a un grupo de amigos en España usas:', ['Vosotros / vosotras', 'Yo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la frase sustituyendo a "Marcos y Lucía":', ['Ellos', 'juegan', 'al', 'ajedrez', 'juntos.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎁 En "Dale el regalo", "-le" es un pronombre personal ______.', ['átono', 'tónico', 'posesivo', 'numeral'], '¡Muy bien! Me, te, se, nos, os, lo, la, le son pronombres átonos.'),
      op(`${id}_p7`, 'practicar', '✍️ ¿Qué pronombres personales tónicos llevan tilde?', ['tú y él', 'yo y nosotros', 'ella y ellos', 'vosotros y nosotras'], '¡Exacto! "Tú" y "él" llevan tilde para no confundirse con "tu" y "el".'),
      clasifica(`${id}_p8`, 'practicar', '🙋‍♀️ En "Nosotras vamos al cine", ¿qué género y número tiene el pronombre?', ['Femenino plural', 'Masculino singular'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Tú', 'y', 'yo', 'somos', 'buenos', 'amigos.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo contiene SOLO pronombres personales?', ['yo, tú, ella, nosotros', 'mi, tu, su, nuestro', 'este, ese, aquel, ellos', 'el, la, los, las'], '¡Campeón de los pronombres personales!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica la persona del pronombre visto:', 'ELLAS', ['3ª persona plural', '1ª persona plural', '2ª persona singular', '1ª persona singular'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Ustedes" funciona como trato de respeto para 2ª persona plural?', ['Sí, concuerda con el verbo en 3ª plural', 'No, es 1ª singular'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el pronombre tónico que viste:', 'VOSOTROS', ['VOSOTROS', 'NOS', 'OS', 'LES'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Sustituye "a mis amigas": "______ llamé por teléfono."', ['Las', 'Los', 'Le', 'Me'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Él', 'me', 'prestó', 'su', 'goma.'], '¡Genial! "Él" (tónico) y "me" (átono).', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada pronombre con su sustitución:', ['Laura ➔ Ella', 'Luis y yo ➔ Nosotros', 'Pedro y tú ➔ Vosotros', 'Los perros ➔ Ellos'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "¿Tú quieres jugar?", ¿"tú" lleva tilde?', ['Sí, es pronombre personal', 'No, es posesivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué pronombre átono viste?', 'NOS', ['NOS', 'YO', 'TÚ', 'ELLOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El pronombre personal que sustituye a "un libro" en "Compré un libro" es ______.', ['lo', 'la', 'le', 'nos'], '¡Exacto! "Lo compré."', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿En qué oración aparece un pronombre tónico y uno átono?', ['Yo te ayudo con la mochila.', 'El niño trae su libro.', 'Mi amiga canta una canción.', 'Esos árboles son altos.'], '¡Campeón de 3º!', 6000),
    ],
  };
}

// 16. 4ep_s7_sub1: Clases de palabras
export function genClasesDePalabras(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧱 ¿Qué cuatro grandes clases de palabras estudiamos aquí?', ['Sustantivos, adjetivos, verbos y adverbios', 'Solo artículos y vocales', 'Solo sílabas tónicas', 'Puntos y comas'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🏃 La palabra que expresa una acción o estado (correr, ser, vivir) es un ______.', ['verbo', 'sustantivo', 'adjetivo', 'adverbio'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su clase:', ['Montaña ➔ Sustantivo', 'Alta ➔ Adjetivo', 'Escalar ➔ Verbo', 'Despacio ➔ Adverbio'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📅 ¿Qué clase de palabra es "mañana" en "Llegaremos mañana"?', ['Adverbio de tiempo', 'Verbo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas cuatro palabras (det. + sust. + verbo + adv.):', ['El', 'gato', 'duerme', 'tranquilamente.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎨 Una palabra que dice cómo es un sustantivo es un ______.', ['adjetivo', 'adverbio', 'verbo', 'artículo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '❓ ¿Qué clase de palabra NO cambia nunca ni de género ni de número?', ['El adverbio', 'El sustantivo', 'El adjetivo', 'El verbo'], '¡Exacto! "Ayer", "aquí", "muy" son invariables.'),
      clasifica(`${id}_p8`, 'practicar', '🌊 ¿"Brillar" es un verbo?', ['Sí, expresa una acción', 'No, es un adjetivo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la oración:', ['Las', 'flores', 'rojas', 'crecen', 'allí.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué serie tiene "sustantivo - adjetivo - verbo - adverbio"?', ['niño - alegre - canta - bien', 'correr - alto - mesa - ayer', 'azul - saltar - pronto - perro', 'el - un - este - mío'], '¡Campeón de las clases de palabras!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', 'VELOZMENTE', ['Adverbio', 'Adjetivo', 'Sustantivo', 'Verbo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Amistad" es un sustantivo?', ['Sí, sustantivo abstracto', 'No, es verbo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la palabra vista:', 'ESCRIBIMOS', ['Verbo', 'Sustantivo', 'Adjetivo', 'Adverbio'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "Casa muy grande", la palabra "muy" es un ______ de cantidad.', ['adverbio', 'adjetivo', 'verbo', 'sustantivo'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mi', 'perro', 'fiel', 'corre', 'lejos.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido:', ['Jardín ➔ Sustantivo', 'Florido ➔ Adjetivo', 'Regar ➔ Verbo', 'Hoy ➔ Adverbio'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los verbos varían en persona, número y tiempo?', ['Sí, se conjugan', 'No, son invariables'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Clasifica la palabra vista:', 'LUMINOSO', ['Adjetivo', 'Verbo', 'Adverbio', 'Preposición'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Las palabras que nombran seres, lugares o ideas son ______.', ['sustantivos', 'adverbios', 'verbos', 'conjunciones'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra de "Aquel tren rápido llegó pronto" es el adjetivo?', ['rápido', 'aquel', 'llegó', 'pronto'], '¡Campeón gramatical!', 6000),
    ],
  };
}

// 17. 5ep_s5_sub1: Sustantivos, adjetivos y verbos
export function genSustantivosAdjetivosVerbos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📚 ¿Por qué son palabras variables los sustantivos, adjetivos y verbos?', ['Porque cambian de forma (género/número o tiempo/persona)', 'Porque no cambian nunca', 'Porque solo van al principio', 'Porque todas llevan tilde'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '✨ En "Las nubes grises anuncian lluvia", "grises" es un ______.', ['adjetivo', 'sustantivo', 'verbo', 'adverbio'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su categoría morfológica:', ['Bosque ➔ Sustantivo común', 'Frondoso ➔ Adjetivo calificativo', 'Crecían ➔ Verbo (pasado)', 'Alegría ➔ Sustantivo abstracto'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🏃 En "Estudiamos Historia", la palabra "estudiamos" es:', ['Verbo en 1ª persona plural', 'Sustantivo plural'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración:', ['Los', 'atletas', 'veloces', 'ganaron', 'medallas.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎭 Un sustantivo derivado del adjetivo "triste" es ______.', ['tristeza', 'tristemente', 'entristecer', 'tristísimo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🌱 ¿Qué verbo deriva del sustantivo "flor"?', ['florecer', 'florido', 'florero', 'florista'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🤝 ¿Deben concordar el sustantivo y el adjetivo?', ['Sí, en género y número', 'No hace falta'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['La', 'música', 'suave', 'relaja', 'nuestra', 'mente.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿En qué trío hay "sustantivo + adjetivo + verbo"?', ['río + limpio + fluye', 'río + agua + mar', 'limpio + claro + azul', 'fluye + corre + salta'], '¡Campeón de morfología!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', 'IMAGINARÁN', ['Verbo (futuro)', 'Sustantivo', 'Adjetivo', 'Adverbio'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Paciencia" es un sustantivo abstracto?', ['Sí, nombra un valor o cualidad', 'No, es un adjetivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la palabra vista:', 'PACIENTE', ['Adjetivo (o sustantivo)', 'Verbo', 'Preposición', 'Adverbio'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Del adjetivo "limpio" formamos el verbo ______.', ['limpiar', 'limpieza', 'limpísimo', 'limpiamente'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Unos', 'delfines', 'ágiles', 'saltaron', 'alto.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su clase:', ['Construcción ➔ Sustantivo', 'Construido ➔ Adjetivo / participio', 'Construiremos ➔ Verbo', 'Sólido ➔ Adjetivo'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "El viento sopla fuerte", ¿cuál es el verbo?', ['sopla', 'viento'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué sustantivo colectivo viste?', 'PIARA', ['PIARA', 'ROJO', 'CORRER', 'SUAVE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "Un cielo estrellado", "estrellado" funciona como ______.', ['adjetivo', 'verbo conjugado', 'adverbio', 'artículo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué análisis es correcto en "Mis hermanas mayores pintan cuadros"?', ['hermanas (sust.), mayores (adj.), pintan (verbo)', 'hermanas (adj.), mayores (sust.), pintan (verbo)', 'mis (verbo), pintan (sust.)', 'cuadros (adj.), pintan (adv.)'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 18. 4ep_s3_sub2: Adverbios
export function genAdverbios(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📏 ¿Cuál es la característica principal de los adverbios?', ['Son palabras invariables (no tienen género ni número)', 'Siempre van en plural', 'Se conjugan como los verbos', 'Solo nombran objetos'], '¡Exacto! Decimos "cerca", nunca "cercas" como adverbio.'),
      hueco(`${id}_p2`, 'practicar', '⏱️ Completa con un adverbio de tiempo: "______ iremos de excursión."', ['Mañana', 'Allí', 'Despacio', 'Mucho'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada adverbio con su clase:', ['Aquí, lejos ➔ Adverbio de lugar', 'Ayer, pronto ➔ Adverbio de tiempo', 'Bien, deprisa ➔ Adverbio de modo', 'Bastante, poco ➔ Adverbio de cantidad'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🤔 ¿Qué expresa el adverbio "quizá"?', ['Duda', 'Lugar'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con dos adverbios:', ['Hoy', 'caminamos', 'muy', 'despacio', 'juntos.'], '¡Perfecto! "Hoy" (tiempo), "muy" (cantidad), "despacio" (modo).'),
      hueco(`${id}_p6`, 'practicar', '🚫 Completa con un adverbio de negación: "______ olvidaré este día."', ['Jamás', 'También', 'Cerca', 'Luego'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✨ ¿Qué palabra es un adverbio de afirmación?', ['también', 'tampoco', 'acaso', 'detrás'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🐢 "¿Lentamente" es un adverbio de modo?', ['Sí, muchos adverbios en -mente son de modo', 'No, es de lugar'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'parque', 'está', 'muy', 'cerca.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿A qué tres tipos de palabras puede acompañar un adverbio?', ['A un verbo, a un adjetivo o a otro adverbio', 'Solo a artículos', 'Solo a sustantivos propios', 'Solo a preposiciones'], '¡Campeón de los adverbios!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el adverbio que viste:', 'DETRÁS', ['Lugar', 'Tiempo', 'Modo', 'Duda'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Bastante alto", ¿a qué palabra modifica "bastante"?', ['Al adjetivo "alto"', 'A un verbo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el adverbio visto:', 'TEMPRANO', ['Tiempo', 'Lugar', 'Negación', 'Cantidad'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Un adverbio de modo sinónimo de "rápido" es ______.', ['deprisa', 'después', 'encima', 'tampoco'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Quizá', 'llueva', 'un', 'poco', 'después.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada adverbio con su significado:', ['Sí, ciertamente ➔ Afirmación', 'No, nunca ➔ Negación', 'Quizá, tal vez ➔ Duda', 'Demasiado ➔ Cantidad'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Corre mucho", "mucho" es adverbio?', ['Sí, acompaña al verbo "corre"', 'No, es adjetivo'], '¡Correcto! Cuando acompaña a un sustantivo ("mucho pan") es determinante.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué adverbio de negación viste?', 'TAMPOCO', ['TAMPOCO', 'TAMBIÉN', 'SIEMPRE', 'PRONTO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Lo contrario del adverbio "lejos" es ______.', ['cerca', 'ayer', 'nunca', 'bien'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie contiene SOLO adverbios?', ['ayer, lejos, bien, sí', 'ayer, coche, azul, sí', 'correr, lejos, alto, mesa', 'él, mi, este, dos'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 19. 6ep_s5_sub3: Adverbios y Las lenguas de España
export function genAdverbiosYLenguasEspana(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🗺️ ¿Qué lenguas de España son cooficiales en sus territorios junto al castellano?', ['Catalán, valenciano, gallego y euskera', 'Solo inglés y francés', 'Solo latín y griego', 'Portugués y alemán'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '📏 En "Llegó demasiado tarde", "demasiado" es un adverbio que modifica a otro ______.', ['adverbio', 'sustantivo', 'pronombre', 'artículo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada lengua o adverbio con su descripción:', ['Euskera ➔ Lengua prerromana (no viene del latín)', 'Gallego ➔ Lengua romance hablada en Galicia', 'Catalán ➔ Lengua romance hablada en Cataluña y Baleares', 'Suavemente ➔ Adverbio de modo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🗣️ ¿El aranés (en el Valle de Arán) es también lengua oficial en Cataluña?', ['Sí, es una variedad del occitano', 'No se habla en España'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración sobre nuestras lenguas:', ['Todas', 'las', 'lenguas', 'enriquecen', 'nuestra', 'cultura.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '✨ En "A lo mejor viene", la expresión "a lo mejor" funciona como locución ______ de duda.', ['adverbial', 'nominal', 'verbal', 'adjetiva'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🌍 ¿Qué es una persona bilingüe?', ['Quien habla y domina dos lenguas', 'Quien solo escribe en prosa', 'Quien estudia dos adverbios', 'Quien lee muy rápido'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📜 ¿El castellano, el gallego y el catalán nacieron del latín?', ['Sí, son lenguas románicas', 'No, ninguna procede del latín'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Aquí', 'se', 'hablan', 'varias', 'lenguas', 'hermosas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué frase contiene una locución adverbial ("de repente", "a ciegas", "sin duda")?', ['De repente empezó a llover.', 'El niño corrió por el parque.', 'Las flores rojas huelen bien.', 'Mi hermana lee libros antiguos.'], '¡Campeón de adverbios y lenguas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la lengua que viste:', 'EUSKERA', ['No procede del latín', 'Viene del latín', 'Se habla en Galicia', 'Es un dialecto del sur'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "De pronto sonó la campana", ¿"de pronto" es una locución adverbial?', ['Sí, equivale al adverbio "súbitamente"', 'No, es un verbo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la locución vista:', 'SIN DUDA', ['Adverbial de afirmación', 'Adverbial de lugar', 'De negación', 'De tiempo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Las lenguas nacidas de la evolución del latín se llaman ______.', ['románicas', 'prerromanas', 'sajonas', 'invariables'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Quizá', 'viajemos', 'pronto', 'al', 'País', 'Vasco.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada concepto:', ['Castellano ➔ Oficial en toda España', 'Bilingüismo ➔ Uso de dos lenguas', 'A menudo ➔ Locución adverbial de tiempo', 'En absoluto ➔ Locución adverbial de negación'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Bastante bien", "bastante" es adverbio de cantidad?', ['Sí, modifica a "bien"', 'No, es adjetivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Dónde es cooficial el valenciano?', 'VALENCIANO', ['Comunidad Valenciana', 'Galicia', 'Asturias', 'Cantabria'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El grupo de palabras que funciona como un único adverbio es una ______ adverbial.', ['locución', 'oración', 'sílaba', 'tilde'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué opción junta una lengua románica de España y un adverbio de duda?', ['gallego y acaso', 'euskera y aquí', 'inglés y ayer', 'francés y nunca'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 20. 6ep_s8_sub3: Preposiciones y conjunciones
export function genPreposicionesYConjunciones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔗 ¿Para qué sirven las preposiciones y las conjunciones?', ['Son palabras invariables que sirven para unir o relacionar palabras y oraciones', 'Expresan acciones y tiempos verbales', 'Sustituyen a los sustantivos propios', 'Indican género y número'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🎒 Completa con la preposición correcta: "El libro está ______ la mesa."', ['sobre', 'pero', 'aunque', 'porque'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su clase:', ['Para, sin, sobre, desde ➔ Preposiciones', 'Y, o, pero, ni ➔ Conjunciones coordinantes', 'Porque, aunque, si ➔ Conjunciones subordinantes', 'A + el ➔ Al (contracción)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '⚖️ En "Quiero jugar, pero llueve", la palabra "pero" es una conjunción:', ['Adversativa (opone dos ideas)', 'Copulativa (suma)'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración usando preposiciones:', ['Caminamos', 'desde', 'el', 'pueblo', 'hasta', 'el', 'río.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '✍️ Delante de una palabra que empieza por i- o hi- ("Isabel"), cambiamos la conjunción "y" por ______.', ['e', 'u', 'ni', 'o'], '¡Muy bien! "Padres e hijos", "aguja e hilo".'),
      op(`${id}_p7`, 'practicar', '🔀 Delante de una palabra que empieza por o- o ho- ("horas"), cambiamos "o" por ______.', ['u', 'e', 'y', 'ni'], '¡Exacto! "Minutos u horas", "siete u ocho".'),
      clasifica(`${id}_p8`, 'practicar', '🌧️ En "No salimos porque hace frío", ¿"porque" introduce una causa?', ['Sí, es conjunción causal', 'No, es preposición'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Las', 'preposiciones', 'son', 'enlaces', 'invariables.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué serie contiene SOLO preposiciones?', ['ante, bajo, con, contra, de', 'pero, aunque, sino, y', 'ayer, hoy, cerca, muy', 'mi, tu, su, nuestro'], '¡Campeón de los enlaces gramaticales!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el enlace que viste:', 'MEDIANTE', ['Preposición', 'Conjunción copulativa', 'Adverbio', 'Interjección'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Durante" y "hacia" son preposiciones?', ['Sí, pertenecen a la lista oficial', 'No, son conjunciones'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la conjunción vista:', 'AUNQUE', ['Conjunción concesiva (subordinante)', 'Preposición', 'Artículo', 'Pronombre'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El avión voló ______ Madrid y París ("en medio de").', ['entre', 'bajo', 'sin', 'tras'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['No', 'trajo', 'paraguas', 'ni', 'chubasquero.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada conjunción con su sentido:', ['Y, e, ni ➔ Copulativas (suman)', 'O, u ➔ Disyuntivas (opción)', 'Pero, sino ➔ Adversativas (contraste)', 'Porque ➔ Causal (motivo)'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Sin embargo" funciona como conector de contraste?', ['Sí, equivale a "pero"', 'No, indica lugar'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué preposición de finalidad viste?', 'PARA', ['PARA', 'DESDE', 'SEGÚN', 'BAJO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ ¿Prefieres leche ______ horchata? (usa la conjunción correcta ante ho-).', ['u', 'o', 'e', 'y'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿En qué oración aparece la conjunción "e" sustituyendo a "y"?', ['Compramos peras e higos.', 'Escoge siete u ocho.', 'Trae pan o galletas.', 'Vimos cine y teatro.'], '¡Campeón de 6º!', 6000),
    ],
  };
}
