import {
  PackActividades,
  op,
  hueco,
  ordenar,
  parejas,
  clasifica,
  flash,
} from './typesAndHelpers';

// 1. 2ep_s5_sub2: El verbo (número y persona)
export function genVerboNumeroPersona(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🏃 ¿Qué palabras expresan acciones que hacemos (correr, saltar, reír)?', ['Los verbos', 'Los sustantivos', 'Los artículos', 'Los adjetivos'], '¡Exacto! Los verbos indican acciones o estados.'),
      hueco(`${id}_p2`, 'practicar', '🙋 Completa con la 1ª persona del singular: "Yo ______ una canción."', ['canto', 'cantas', 'canta', 'cantamos'], '¡Muy bien! "Yo" va con "canto".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada pronombre con la forma verbal correcta:', ['Yo ➔ salto', 'Tú ➔ saltas', 'Él / Ella ➔ salta', 'Nosotros ➔ saltamos'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👥 ¿En qué número está el verbo "corren" ("Ellos corren")?', ['Plural (varias personas)', 'Singular (una persona)'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración cuidando la persona del verbo:', ['Nosotros', 'jugamos', 'en', 'el', 'patio.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '👧 Completa con la 3ª persona singular: "Lucía ______ un cuento."', ['lee', 'leo', 'lees', 'leemos'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '☝️ ¿Qué forma verbal está en singular (una sola persona)?', ['escribes', 'escribimos', 'escriben', 'escribís'], '¡Exacto! "Tú escribes" es una sola persona.'),
      clasifica(`${id}_p8`, 'practicar', '🧒 "¿Vosotros pintáis" está en 2ª persona plural?', ['Sí, vosotros es 2ª persona plural', 'No, es 1ª singular'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Tú', 'dibujas', 'un', 'sol', 'grande.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo tiene SOLO verbos en plural?', ['nadamos, bailáis, comen', 'nado, bailas, come', 'camino, saltas, duerme', 'mesa, silla, cama'], '¡Campeón de número y persona verbal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Indica la persona del verbo visto:', 'ESCRIBIMOS', ['1ª persona plural (nosotros)', '2ª persona singular (tú)', '3ª persona plural (ellos)', '1ª persona singular (yo)'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Dormís" corresponde a "vosotros"?', ['Sí, 2ª persona plural', 'No, corresponde a yo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué verbo en 3ª persona singular viste?', 'BRILLA', ['BRILLA', 'BRILLO', 'BRILLAS', 'BRILLAMOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa: "Mis amigos ______ al balón."', ['juegan', 'juego', 'juega', 'jugas'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Vosotras', 'cantáis', 'muy', 'bien.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada verbo con su persona y número:', ['Bebo ➔ 1ª singular', 'Bebes ➔ 2ª singular', 'Bebemos ➔ 1ª plural', 'Beben ➔ 3ª plural'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "La rana salta", el verbo está en 3ª persona singular?', ['Sí, equivale a "ella"', 'No, es 1ª plural'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo en plural viste?', 'CORREN', ['CORREN', 'CORRO', 'CORRES', 'CORRE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Mi hermano y yo" equivale al pronombre ______ ("comemos").', ['nosotros', 'ellos', 'vosotros', 'tú'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja forma "2ª singular + 3ª plural"?', ['tú miras + ellos miran', 'yo miro + tú miras', 'nosotros miramos + él mira', 'vosotros miráis + yo miro'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 2. 2ep_s6_sub1: Presente, pasado y futuro
export function genPresentePasadoFuturo(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '⏰ ¿Qué indican los tiempos verbales presente, pasado y futuro?', ['Cuándo ocurre la acción (ahora, antes o después)', 'El color de los objetos', 'El tamaño de un animal', 'Si es masculino o femenino'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '📅 Completa en pasado: "Ayer yo ______ un dibujo bonito."', ['hice', 'hago', 'haré', 'harás'], '¡Muy bien! "Ayer" indica tiempo pasado.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada frase con su tiempo verbal:', ['Hoy juego ➔ Presente (ahora)', 'Ayer jugué ➔ Pasado (antes)', 'Mañana jugaré ➔ Futuro (después)', 'Ahora leo ➔ Presente (ahora)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🚀 "¿Viajaremos en tren el próximo verano?" está en:', ['Futuro', 'Pasado'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración en presente:', ['Ahora', 'estudio', 'en', 'mi', 'clase.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌅 Completa en futuro: "Mañana nosotros ______ al zoológico."', ['iremos', 'fuimos', 'vamos', 'íbamos'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🕰️ ¿Cuál de estos verbos está en pasado?', ['comió', 'come', 'comerá', 'comemos'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '☀️ ¿La palabra "ahora" acompaña al presente?', ['Sí, indica que sucede en este momento', 'No, indica futuro'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase en pasado:', ['Ayer', 'llovió', 'mucho', 'por', 'la', 'tarde.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué serie está ordenada "pasado - presente - futuro"?', ['canté - canto - cantaré', 'canto - cantaré - canté', 'cantaré - canté - canto', 'canto - canté - cantaré'], '¡Campeón de los tiempos verbales!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el tiempo del verbo visto:', 'VOLARÁ', ['Futuro', 'Presente', 'Pasado', 'Sustantivo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Estuvimos" es tiempo pasado?', ['Sí, ya ocurrió antes', 'No, es futuro'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el tiempo del verbo visto:', 'ESCRIBO', ['Presente', 'Pasado', 'Futuro', 'Adjetivo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El año pasado yo ______ siete años.', ['tenía', 'tengo', 'tendré', 'tendría'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido en futuro:', ['La', 'próxima', 'semana', 'leeremos', 'un', 'poema.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada verbo con su momento:', ['Ayer ➔ bailé', 'Hoy ➔ bailo', 'Mañana ➔ bailaré', 'Ahora ➔ salto'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Mañana" acompaña verbos en futuro?', ['Sí, indica algo que sucederá después', 'No, es pasado'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo en pasado viste?', 'SALTÓ', ['SALTÓ', 'SALTA', 'SALTARÁ', 'SALTO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En este instante los niños ______ en el patio (presente).', ['corren', 'corrieron', 'correrán', 'corrían'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo tiene SOLO verbos en futuro?', ['miraré, vendrás, saldremos', 'miré, viniste, salimos', 'miro, vienes, salimos', 'ayer, hoy, mañana'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 3. 3ep_s8_sub2: Verbos: El infinitivo, persona y número
export function genVerboInfinitivoPersonaNumero(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📖 ¿Cómo llamamos al nombre del verbo que aparece en el diccionario?', ['Infinitivo', 'Adjetivo', 'Pronombre', 'Sufijo'], '¡Exacto! Por ejemplo: "cantar", "comer", "vivir".'),
      hueco(`${id}_p2`, 'practicar', '✨ Los verbos de la 1ª conjugación terminan en ______.', ['-ar', '-er', '-ir', '-or'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada infinitivo con su conjugación:', ['Saltar ➔ 1ª conjugación (-ar)', 'Comer ➔ 2ª conjugación (-er)', 'Vivir ➔ 3ª conjugación (-ir)', 'Dibujar ➔ 1ª conjugación (-ar)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📝 ¿De qué infinitivo viene "leímos"?', ['leer (2ª conjugación)', 'escribir (3ª conjugación)'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas tres conjugaciones por orden (1ª, 2ª, 3ª):', ['hablar', 'beber', 'escribir'], '¡Perfecto! -ar, -er, -ir.'),
      hueco(`${id}_p6`, 'practicar', '👥 En "Vosotros cantáis", el verbo está en ______ persona del plural.', ['segunda', 'primera', 'tercera', 'cuarta'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔎 ¿Cuál es el infinitivo de "fui"?', ['ir (o ser)', 'hacer', 'estar', 'tener'], '¡Exacto! Son verbos irregulares.'),
      clasifica(`${id}_p8`, 'practicar', '🚀 "¿Dormir" pertenece a la 3ª conjugación?', ['Sí, acaba en -ir', 'No, pertenece a la 2ª'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración:', ['Ellas', 'salen', 'al', 'recreo', 'contentas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué serie tiene "1ª, 2ª y 3ª conjugación" en ese orden?', ['amar, temer, partir', 'partir, temer, amar', 'comer, beber, leer', 'cantar, bailar, saltar'], '¡Campeón del infinitivo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige la conjugación del infinitivo visto:', 'CORRER', ['2ª conjugación (-er)', '1ª conjugación (-ar)', '3ª conjugación (-ir)', 'No es infinitivo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿El infinitivo indica persona o número?', ['No, es una forma no personal', 'Sí, siempre es 1ª singular'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el infinitivo de la forma vista:', 'DIJERON', ['DECIR', 'DAR', 'DORMIR', 'DEJAR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El verbo "aplaudir" pertenece a la ______ conjugación.', ['tercera', 'primera', 'segunda', 'cuarta'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Nosotras', 'leemos', 'libros', 'de', 'aventuras.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja forma verbal e infinitivo:', ['Vimos ➔ Ver', 'Hacen ➔ Hacer', 'Subes ➔ Subir', 'Pintamos ➔ Pintar'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "El viento sopla", el sujeto es 3ª persona singular?', ['Sí, "sopla" concuerda con él', 'No, es 2ª plural'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo de la 1ª conjugación viste?', 'SOÑAR', ['SOÑAR', 'TENER', 'SALIR', 'VIVIR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La raíz del verbo "cantábamos" se saca quitando -ar al infinitivo ______.', ['cantar', 'canto', 'cantado', 'cantante'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué forma está en 3ª persona del plural y viene de la 2ª conjugación?', ['comprenden', 'comprendo', 'aplauden', 'caminan'], '¡Campeón de 3º!', 6000),
    ],
  };
}

// 4. 3ep_s8_sub3: Heterónimos y verbos terminados en -bir
export function genHeteronimosYVerbosBir(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐄 ¿Qué son los sustantivos heterónimos?', ['Palabras totalmente distintas para el masculino y el femenino', 'Palabras que acaban siempre en -o y -a', 'Verbos que terminan en -bir', 'Adjetivos de color'], '¡Exacto! Como "caballo / yegua" o "toro / vaca".'),
      hueco(`${id}_p2`, 'practicar', '✍️ Casi todos los verbos terminados en este sonido se escriben con B: "escri______".', ['bir', 'vir', 'gir', 'pir'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra masculina con su heterónimo femenino:', ['Toro ➔ Vaca', 'Caballo ➔ Yegua', 'Hombre ➔ Mujer', 'Yerno ➔ Nuera'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔥 ¿Qué tres verbos famosos rompen la regla y se escriben con V (-vir)?', ['hervir, servir y vivir', 'subir, recibir y prohibir'], '¡Regla de oro! Solo hervir, servir y vivir (y sus derivados) van con V.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos verbos de la regla:', ['Debemos', 'escribir', 'y', 'vivir', 'con', 'alegría.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '⬆️ Completa el verbo acabado en -bir: "su___"', ['bir', 'vir', 'dir', 'mir'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🐑 ¿Cuál es el heterónimo masculino de "oveja"?', ['carnero', 'ovejo', 'cordera', 'cabra'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🍲 "¿Hervir" lleva V?', ['Sí, es una de las tres excepciones (hervir, servir, vivir)', 'No, lleva B'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'jinete', 'y', 'la', 'amazona', 'cabalgan.'], '¡Estupendo! Jinete / amazona también son heterónimos.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja muestra heterónimos auténticos?', ['padrino y madrina / padre y madre', 'niño y niña', 'gato y gata', 'león y leona'], '¡Campeón de heterónimos y -bir!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el heterónimo femenino de "rey" o la palabra vista:', 'PADRINO', ['MADRINA', 'PADRASTRA', 'REINA', 'TIERRA'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Prohibir" se escribe con B?', ['Sí, no es hervir, servir ni vivir', 'No, va con V'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué verbo excepción con V viste?', 'SERVIR', ['SERVIR', 'SUBIR', 'RECIBIR', 'DESCRIBIR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Completa la excepción con V: "con___ir" (vivir juntos).', ['viv', 'bib', 'bir', 'dib'], '¡Muy bien! Convivir deriva de vivir, por eso lleva V.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Recibir', 'una', 'carta', 'alegra', 'el', 'día.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja masculino y femenino heterónimo:', ['Padre ➔ Madre', 'Macho ➔ Hembra', 'Padrino ➔ Madrina', 'Carnero ➔ Oveja'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Describir" se escribe con B por terminar en -bir?', ['Sí, sigue la regla general de -bir', 'No, es excepción'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué heterónimo de "nuera" viste?', 'YERNO', ['YERNO', 'SUEGRO', 'CUÑADO', 'PRIMO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El verbo que indica dar comida en una mesa (con V) es ______.', ['servir', 'subir', 'prohibir', 'exhibir'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie contiene SOLO verbos escritos con B?', ['escribir, subir, prohibir, recibir', 'escribir, vivir, servir, subir', 'hervir, servir, vivir, convivir', 'recibir, hervir, prohibir, vivir'], '¡Campeón de 3º!', 6000),
    ],
  };
}

// 5. 4ep_s3_sub1: Conjugaciones verbales (formas simples y compuestas)
export function genConjugacionesSimplesCompuestas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧩 ¿Cómo se forma un tiempo verbal compuesto?', ['Con el verbo auxiliar "haber" + el participio del verbo', 'Con una sola palabra terminada en -ar', 'Con un adverbio + un sustantivo', 'Con un prefijo + un adjetivo'], '¡Exacto! Ejemplo: "he cantado", "había comido", "habré salido".'),
      hueco(`${id}_p2`, 'practicar', '✍️ En "Hemos jugado mucho", el verbo auxiliar es ______.', ['hemos (haber)', 'jugado', 'mucho', 'ser'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada forma verbal con su tipo:', ['Canto ➔ Forma simple', 'He cantado ➔ Forma compuesta', 'Estudiaba ➔ Forma simple', 'Había estudiado ➔ Forma compuesta'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🕰️ "¿Habrán llegado" es una forma simple o compuesta?', ['Compuesta (2 palabras: haber + participio)', 'Simple'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un tiempo compuesto:', ['Nosotros', 'hemos', 'terminado', 'el', 'trabajo.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🍲 Completa la forma compuesta: "Yo ______ comido paella."', ['he', 'soy', 'estoy', 'tengo'], '¡Muy bien! El auxiliar de los tiempos compuestos es siempre "haber".'),
      op(`${id}_p7`, 'practicar', '📖 ¿Cómo termina normalmente el participio regular de los verbos?', ['En -ado o -ido', 'En -ando o -iendo', 'En -ar, -er, -ir', 'En -aba o -ía'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🚀 "¿Saltaré" es una forma simple?', ['Sí, consta de una sola palabra', 'No, es compuesta'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Vosotros', 'habéis', 'escrito', 'un', 'poema.'], '¡Estupendo! Escrito es un participio irregular.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja muestra "forma simple / forma compuesta" del mismo verbo?', ['leo / he leído', 'leo / escribo', 'he leído / habré escrito', 'saltar / corriendo'], '¡Campeón de simples y compuestas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma verbal vista:', 'HABÍAS DICHO', ['Compuesta', 'Simple', 'Infinitivo', 'Gerundio'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Dicho" y "roto" son participios irregulares?', ['Sí, acompañan al verbo haber', 'No, son gerundios'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la forma verbal vista:', 'COMPRAREMOS', ['Simple (una palabra)', 'Compuesta', 'Participio', 'Imperativo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El participio irregular de "abrir" es ______.', ['abierto', 'abrido', 'abriendo', 'abrir'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ellos', 'habían', 'visto', 'esa', 'película.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja infinitivo y participio irregular:', ['Escribir ➔ Escrito', 'Hacer ➔ Hecho', 'Ver ➔ Visto', 'Volver ➔ Vuelto'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Todas las formas compuestas llevan el verbo "haber" con H?', ['Sí, siempre con H (he, has, ha, hemos...)', 'No, van sin H'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué auxiliar de forma compuesta viste?', 'HABREMOS', ['HABREMOS', 'SEREMOS', 'ESTAREMOS', 'TENDREMOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La forma compuesta correspondiente a "corrió" es "______ corrido".', ['ha', 'es', 'fue', 'era'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie tiene SOLO formas verbales compuestas?', ['he salido, había visto, habré cantado', 'salgo, veía, cantaré', 'he salido, vi, cantaré', 'salir, viendo, cantado'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 6. 4ep_s6_sub1: Presente de subjuntivo vs indicativo
export function genPresenteSubjuntivoVsIndicativo(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎭 ¿Cuándo usamos el modo indicativo y cuándo el subjuntivo?', ['Indicativo expresa hechos reales; subjuntivo expresa deseos o dudas', 'Indicativo es pasado y subjuntivo es futuro', 'Son exactamente iguales', 'Subjuntivo solo sirve para dar órdenes'], '¡Exacto! Ejemplo: "Hoy llueve" (indicativo) vs "Ojalá llueva" (subjuntivo).'),
      hueco(`${id}_p2`, 'practicar', '🌠 Completa expresando deseo (subjuntivo): "Ojalá mañana ______ sol."', ['haga', 'hace', 'hizo', 'hará'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con su modo verbal:', ['María estudia mucho ➔ Indicativo (hecho real)', 'Espero que estudies ➔ Subjuntivo (deseo)', 'Quizá venga hoy ➔ Subjuntivo (posibilidad)', 'Hoy viene Luis ➔ Indicativo (seguridad)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🤞 En "Deseo que tengas suerte", ¿"tengas" está en subjuntivo o indicativo?', ['Presente de subjuntivo', 'Presente de indicativo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración en presente de subjuntivo:', ['Ojalá', 'ganemos', 'el', 'torneo', 'escolar.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '☀️ Completa en indicativo (hecho seguro): "Sé que tú ______ bien."', ['cantas', 'cantes', 'cantaras', 'canteses'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '💬 ¿Qué expresión suele pedir el uso del subjuntivo?', ['Ojalá / Espero que', 'Es seguro que', 'Ayer vi que', 'Todos saben que'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🎯 En "Tal vez llueva pronto", el verbo "llueva" está en:', ['Presente de subjuntivo', 'Presente de indicativo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Espero', 'que', 'aprendas', 'muchas', 'cosas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración contiene un verbo en presente de subjuntivo?', ['Quiero que vengas a mi fiesta.', 'Vienes a mi fiesta hoy.', 'Viniste a mi fiesta ayer.', 'Vendrás a mi fiesta mañana.'], '¡Campeón de indicativo y subjuntivo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma verbal vista:', 'OJALÁ APRUEBE', ['Presente de subjuntivo', 'Presente de indicativo', 'Pretérito perfecto', 'Futuro simple'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Creo que viene", ¿"viene" está en indicativo?', ['Sí, expresa algo que creemos seguro', 'No, es subjuntivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el presente de subjuntivo de "salir" que viste:', 'SALGA', ['SALGA', 'SALE', 'SALIÓ', 'SALDRÁ'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ "No creo que hoy ______ tiempo suficiente" (tener).', ['haya', 'hay', 'había', 'habrá'], '¡Muy bien! "No creo que..." pide subjuntivo.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Quizá', 'vayamos', 'al', 'museo', 'juntos.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja indicativo con su presente de subjuntivo:', ['Canta ➔ Cante', 'Come ➔ Coma', 'Vive ➔ Viva', 'Tiene ➔ Tenga'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los verbos en -ar cambian a -e en presente de subjuntivo (amo -> ame)?', ['Sí, cambian la vocal temática', 'No, mantienen la a'], '¡Correcto! Y los de -er/-ir cambian a -a.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué forma de indicativo viste?', 'ESCRIBEN', ['ESCRIBEN', 'ESCRIBAN', 'VENGAN', 'DIGAN'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Es verdad que nosotros ______ amigos" (indicativo).', ['somos', 'seamos', 'fuéramos', 'fuesen'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja muestra "indicativo / subjuntivo"?', ['escribo / escriba', 'escribí / escribiré', 'escribe / leía', 'escribiendo / escrito'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 7. 4ep_s6_sub2: Pretérito imperfecto de subjuntivo vs condicional
export function genImperfectoSubjuntivoVsCondicional(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '✨ ¿Cómo termina el pretérito imperfecto de subjuntivo?', ['En -ra o -se (cantara / cantase)', 'En -ría (cantaría)', 'En -aba (cantaba)', 'En -ré (cantaré)'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '💭 Completa la condición imaginaria: "Si tuviera alas, ______ por las nubes."', ['volaría', 'volara', 'volase', 'vuelo'], '¡Muy bien! Con "Si + imperfecto subjuntivo" usamos condicional (-ría) en el resultado.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada verbo con su tiempo:', ['Viajara / viajase ➔ Pretérito imperfecto de subjuntivo', 'Viajaría ➔ Condicional simple', 'Comiera / comiese ➔ Pretérito imperfecto de subjuntivo', 'Comería ➔ Condicional simple'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎯 En "Me gustaría aprender piano", el verbo "gustaría" es:', ['Condicional simple', 'Pretérito imperfecto de subjuntivo'], '¡Correcto! Acaba en -ría.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración condicional:', ['Si', 'lloviera,', 'abriría', 'el', 'paraguas.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌧️ Completa con imperfecto de subjuntivo: "Ojalá ______ menos frío hoy."', ['hiciera', 'haría', 'hace', 'hará'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🎩 ¿Para qué usamos el condicional en "Podrías ayudarme, por favor"?', ['Para pedir algo con cortesía o amabilidad', 'Para negar un hecho pasado', 'Para ordenar algo con enfado', 'Para contar un chiste'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🪄 ¿"Estuviese" equivale a "estuviera"?', ['Sí, ambos son pretérito imperfecto de subjuntivo', 'No, uno es futuro'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Si', 'pudiese,', 'viajaría', 'a', 'la', 'Luna.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración combina bien imperfecto de subjuntivo y condicional?', ['Si estudiaras, sacarías buena nota.', 'Si estudiarías, sacarías buena nota.', 'Si estudias, sacabas buena nota.', 'Si estudiaste, sacarías buena nota.'], '¡Campeón de hipótesis y cortesía!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma verbal vista:', 'ESCRIBIRÍA', ['Condicional simple', 'Imperfecto de subjuntivo', 'Imperfecto de indicativo', 'Futuro'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Tuviera" es pretérito imperfecto de subjuntivo de "tener"?', ['Sí, equivale a "tuviese"', 'No, es condicional'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la forma que completa "Si ______ más tiempo, leería más":', 'TUVIESE', ['TUVIESE', 'TENDRÍA', 'TENÍA', 'TENGO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Con "Me ______ ir al teatro", expresamos cortesía usando el condicional.', ['encantaría', 'encantara', 'encantase', 'encanto'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ojalá', 'supiese', 'tocar', 'la', 'guitarra.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja subjuntivo y condicional del mismo verbo:', ['Hiciera ➔ Haría', 'Dijera ➔ Diría', 'Pudiera ➔ Podría', 'Quisiera ➔ Querría'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "Sería estupendo viajar juntos", ¿"sería" es condicional?', ['Sí, pertenece al modo indicativo', 'No, es subjuntivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué imperfecto de subjuntivo viste?', 'VIVIERAN', ['VIVIERAN', 'VIVIRÍAN', 'VIVÍAN', 'VIVEN'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Si yo ______ un mago, crearía caramelos gigantes.', ['fuera', 'sería', 'fui', 'soy'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja muestra "imperfecto de subjuntivo / condicional"?', ['viniese / vendría', 'vendrá / vendría', 'venía / vino', 'venga / viene'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 8. 5ep_s7_sub1: Conjugaciones: Indicativo
export function genConjugacionesIndicativo(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📊 ¿Cuántos tiempos simples y cuántos compuestos tiene el modo indicativo?', ['5 tiempos simples y 5 tiempos compuestos', '2 simples y 2 compuestos', '10 simples y 1 compuesto', 'Solo 3 tiempos'], '¡Exacto! En total son 10 tiempos en el modo indicativo.'),
      hueco(`${id}_p2`, 'practicar', '🕰️ El pretérito imperfecto de indicativo de los verbos en -ar termina en ______.', ['-aba', '-ía', '-é', '-aré'], '¡Muy bien! Ejemplo: "cantaba, jugaba".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada forma de indicativo con su tiempo:', ['Canto ➔ Presente', 'Cantaba ➔ Pretérito imperfecto', 'Canté ➔ Pretérito perfecto simple', 'He cantado ➔ Pretérito perfecto compuesto'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🚀 "¿Habré terminado" es futuro compuesto de indicativo?', ['Sí, futuro de haber + participio', 'No, es pretérito pluscuamperfecto'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración en pretérito pluscuamperfecto:', ['Cuando', 'llegué,', 'ya', 'habían', 'salido.'], '¡Perfecto! "Habían salido" = pluscuamperfecto.'),
      hueco(`${id}_p6`, 'practicar', '⏳ El pretérito pluscuamperfecto se forma con ______ + participio.', ['había', 'he', 'habré', 'hube'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✨ ¿Qué forma está en pretérito perfecto simple (acción pasada y cerrada)?', ['escribí', 'escribía', 'he escrito', 'había escrito'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📅 En "Cuando llegue, ya habrán cenado", ¿"habrán cenado" es futuro compuesto?', ['Sí, indica acción futura anterior a otra', 'No, es pasado'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Ayer', 'comimos', 'fruta', 'fresca', 'en', 'casa.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja muestra "pretérito imperfecto / pretérito perfecto simple"?', ['saltaba / saltó', 'saltó / he saltado', 'saltaré / saltaría', 'salto / saltaba'], '¡Campeón del modo indicativo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica el tiempo de indicativo visto:', 'HABÍAMOS VISTO', ['Pretérito pluscuamperfecto', 'Pretérito perfecto compuesto', 'Futuro compuesto', 'Condicional compuesto'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Dormía" es pretérito imperfecto de indicativo?', ['Sí, los de -er/-ir acaban en -ía', 'No, es condicional'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Identifica el tiempo visto:', 'TUVISTEIS', ['Pretérito perfecto simple', 'Presente', 'Futuro simple', 'Pretérito imperfecto'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El condicional compuesto de "hacer" (1ª singular) es "______ hecho".', ['habría', 'había', 'habré', 'he'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Habríamos', 'ido', 'si', 'no', 'lloviera.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada tiempo compuesto con su auxiliar:', ['Pretérito perfecto compuesto ➔ He', 'Pretérito pluscuamperfecto ➔ Había', 'Futuro compuesto ➔ Habré', 'Condicional compuesto ➔ Habría'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Hube acabado" es pretérito anterior?', ['Sí, es un tiempo compuesto poco usado hoy', 'No, es presente'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué tiempo simple viste?', 'SABRÉIS', ['Futuro simple', 'Condicional simple', 'Presente', 'Pretérito imperfecto'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El pretérito perfecto simple de "andar" (3ª singular) es ______.', ['anduvo', 'andaba', 'ha andado', 'andará'], '¡Exacto! Es un verbo irregular.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie contiene SOLO tiempos simples de indicativo?', ['canto, cantaba, canté, cantaré', 'he cantado, canté, cantaba, cantaré', 'canta, cante, cantara, cantase', 'cantado, cantando, cantar, cantaré'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 9. 5ep_s7_sub2 & 6ep_s7_sub2: Formas no personales del verbo (y perífrasis en 6º)
export function genFormasNoPersonales(id: string, conPerifrasis: boolean): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧩 ¿Cuáles son las tres formas no personales del verbo?', ['Infinitivo, gerundio y participio', 'Presente, pasado y futuro', 'Indicativo, subjuntivo e imperativo', 'Singular, plural y neutro'], '¡Exacto! No indican persona ni número.'),
      hueco(`${id}_p2`, 'practicar', '🏃 El gerundio regular termina en -ando o ______.', ['-iendo', '-ado', '-ido', '-ar'], '¡Muy bien! Ejemplo: "saltando", "comiendo".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada forma con su ejemplo:', ['Infinitivo ➔ Escribir', 'Gerundio ➔ Escribiendo', 'Participio ➔ Escrito', 'Participio regular ➔ Cantado'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📖 En "Llegó corriendo a clase", la palabra "corriendo" es:', ['Gerundio (acción en desarrollo)', 'Participio'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con infinitivo:', ['Leer', 'cada', 'día', 'despierta', 'la', 'imaginación.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', conPerifrasis ? '🔄 En "Vamos a estudiar juntos", tenemos una perífrasis de ______.' : '✨ El participio puede funcionar como un adjetivo: "La puerta ______".', conPerifrasis ? ['infinitivo', 'gerundio', 'participio', 'adverbio'] : ['cerrada', 'cerrar', 'cerrando', 'cierra'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', conPerifrasis ? '⚡ ¿Qué oración contiene una perífrasis verbal de obligación?' : '🎯 ¿Qué palabra funciona como sustantivo aunque sea un infinitivo?', conPerifrasis ? ['Tengo que terminar la lectura.', 'Compré un libro nuevo.', 'Leo en el salón.', 'La lectura es interesante.'] : ['El caminar me relaja.', 'Camino por la tarde.', 'Caminando llegué antes.', 'He caminado mucho.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🔧 "¿Roto" y "vuelto" son participios irregulares?', ['Sí, no acaban en -ado ni -ido', 'No, son gerundios'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las tres formas de "vivir":', ['vivir,', 'viviendo,', 'vivido'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', conPerifrasis ? '🏆 ¿Qué perífrasis indica acción en curso (aspecto durativo)?' : '🏆 ¿Qué serie muestra "infinitivo - gerundio - participio"?', conPerifrasis ? ['Está lloviendo desde ayer.', 'Acaba de llegar ahora.', 'Volvió a leer el cuento.', 'Puede entrar ya.'] : ['soñar - soñando - soñado', 'soñando - soñar - soñado', 'soñado - soñando - soñar', 'sueño - soñé - soñaré'], '¡Campeón de formas no personales!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma no personal vista:', 'LEYENDO', ['Gerundio (con y)', 'Participio', 'Infinitivo', 'Presente'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', conPerifrasis ? '⏱️ ¿"Debe de estar en casa" expresa probabilidad?' : '⏱️ ¿"Haber cantado" es infinitivo compuesto?', ['Sí, es correcto', 'No, expresa pasado simple'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el participio irregular visto:', 'RESUELTO', ['De resolver', 'De resultar', 'De reír', 'De responder'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El gerundio del verbo "ir" es ______.', ['yendo', 'iendo', 'ido', 'ir'], '¡Muy bien! Empieza por y.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', [conPerifrasis ? 'Debemos' : 'Habiendo', conPerifrasis ? 'cuidar' : 'terminado,', conPerifrasis ? 'el' : 'salimos', conPerifrasis ? 'agua' : 'al', conPerifrasis ? 'limpia.' : 'parque.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada ejemplo con su tipo:', ['Habiendo visto ➔ Gerundio compuesto', 'Haber dicho ➔ Infinitivo compuesto', 'Impreso / Imprimido ➔ Doble participio', conPerifrasis ? 'Acaba de salir ➔ Perífrasis' : 'Cantando ➔ Gerundio simple'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿El participio concuerda en género y número cuando va como adjetivo ("cartas escritas")?', ['Sí (escrito, escrita, escritos, escritas)', 'No, nunca cambia'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué forma compuesta no personal viste?', 'HABER VIAJADO', ['Infinitivo compuesto', 'Gerundio compuesto', 'Participio simple', 'Futuro'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El participio irregular de "romper" es ______.', ['roto', 'rompido', 'rompiendo', 'romper'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', conPerifrasis ? '🏆 ¿Qué oración contiene una perífrasis de gerundio?' : '🏆 ¿Qué grupo tiene SOLO gerundios?', conPerifrasis ? ['Sigue nevando en la cumbre.', 'Va a nevar mañana.', 'Tiene que nevar pronto.', 'Dejó escrita una nota.'] : ['corriendo, oyendo, riendo', 'corrido, oído, reído', 'correr, oír, reír', 'corro, oigo, río'], '¡Campeón verbal!', 6000),
    ],
  };
}

// 10. 5ep_s7_sub3: Conjugaciones: Subjuntivo y oraciones
export function genConjugacionesSubjuntivoOraciones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '✨ ¿Qué tiempos forman el modo subjuntivo actual más usado?', ['Presente, pretérito imperfecto, pretérito perfecto y pluscuamperfecto', 'Solo presente y futuro simple de indicativo', 'Solo imperativo', 'Solo infinitivo'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🌠 Completa en pretérito perfecto de subjuntivo: "Espero que ya ______ llegado bien."', ['hayas', 'has', 'habías', 'habrás'], '¡Muy bien! Se forma con "haya/hayas... + participio".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada forma de subjuntivo con su tiempo:', ['Que cantes ➔ Presente de subjuntivo', 'Que cantaras / cantases ➔ Pretérito imperfecto', 'Que hayas cantado ➔ Pretérito perfecto', 'Que hubieras cantado ➔ Pretérito pluscuamperfecto'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '💬 "Ojalá venga pronto" es una oración:', ['Desiderativa (expresa deseo con subjuntivo)', 'Enunciativa afirmativa'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración desiderativa:', ['Ojalá', 'hayamos', 'traído', 'suficiente', 'agua.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🤔 En "Tal vez sepa la respuesta", el verbo está en presente de ______.', ['subjuntivo', 'indicativo', 'imperativo', 'infinitivo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🚫 Para dar una orden negativa ("¡No corras!"), ¿qué modo verbal usamos?', ['El presente de subjuntivo', 'El imperativo afirmativo', 'El futuro compuesto', 'El participio'], '¡Exacto! El imperativo solo existe en afirmativo; para negar usamos el subjuntivo.'),
      clasifica(`${id}_p8`, 'practicar', '🔮 "Quizá llueva mañana" es una oración dubitativa:', ['Sí, expresa duda con subjuntivo', 'No, es imperativa'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración prohibitiva:', ['No', 'olvides', 'guardar', 'tus', 'cuadernos.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración contiene un pretérito pluscuamperfecto de subjuntivo?', ['Si hubieras venido, habrías disfrutado.', 'Ojalá vengas mañana.', 'Espero que hayas venido.', 'Vienes siempre puntual.'], '¡Campeón del subjuntivo!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma de subjuntivo vista:', 'HUBIESE DICHO', ['Pluscuamperfecto de subjuntivo', 'Pretérito perfecto de subjuntivo', 'Presente de subjuntivo', 'Condicional'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"No hables tan alto" usa el subjuntivo para prohibir?', ['Sí, para órdenes negativas usamos subjuntivo', 'No, es indicativo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la forma vista:', 'HAYÁIS VISTO', ['Pretérito perfecto de subjuntivo', 'Pretérito imperfecto', 'Presente', 'Futuro'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ "Si tú ______ venido antes, habrías visto el arcoíris."', ['hubieras', 'habías', 'has', 'habrás'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Deseo', 'que', 'tengáis', 'un', 'buen', 'viaje.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada tipo de oración con su ejemplo:', ['Desiderativa ➔ ¡Que tengas suerte!', 'Dubitativa ➔ Quizá venga hoy', 'Exhortativa negativa ➔ No pises el césped', 'Condicional irreal ➔ Si pudiese, volaría'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Dudo que lo sepa", "sepa" es de "saber"?', ['Sí, presente de subjuntivo de saber', 'No, es de ser'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo irregular en presente de subjuntivo viste?', 'QUEPA', ['QUEPA', 'COMA', 'VIVA', 'SALTE'], '¡Bien! De caber.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El presente de subjuntivo de "caber" (yo) es ______.', ['quepa', 'caba', 'cabe', 'cupe'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie contiene SOLO formas del modo subjuntivo?', ['cante, cantara, haya cantado', 'canto, canté, cantaré', 'canta tú, cantad vosotros', 'cantando, cantado, cantar'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 11. 5ep_s8_sub1: Imperativo y condicional
export function genImperativoYCondicional(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📣 ¿Para qué sirve el modo imperativo?', ['Para dar órdenes, consejos o hacer ruegos afirmativos', 'Para expresar hechos pasados', 'Para dudar siempre', 'Para preguntar el precio'], '¡Exacto! Solo tiene formas para la 2ª persona (tú y vosotros).'),
      hueco(`${id}_p2`, 'practicar', '🎩 Completa con el condicional simple (cortesía): "¿______ abrir la ventana, por favor?"', ['Podrías', 'Puedes', 'Pudiste', 'Podrás'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada forma con su modo o tiempo:', ['¡Escucha! (tú) ➔ Imperativo', '¡Escuchad! (vosotros) ➔ Imperativo', 'Escucharía ➔ Condicional simple', 'Habría escuchado ➔ Condicional compuesto'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '✋ En "¡Venid todos aquí!", ¿la forma acaba en -d por ser plural?', ['Sí, la 2ª persona plural del imperativo acaba en -d', 'No, acaba en -r'], '¡Correcto! Decimos "venid", "callad", "salid" (no infinitivo).'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración en imperativo:', ['Recoge', 'tu', 'habitación', 'antes', 'de', 'salir.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌱 Completa el imperativo plural de "comer": "¡______ toda la fruta!"', ['Comed', 'Comer', 'Comen', 'Comías'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🤔 ¿Qué tiempo expresa una acción futura respecto a un momento del pasado ("Dijo que vendría")?', ['El condicional simple', 'El imperativo', 'El presente de indicativo', 'El pretérito perfecto'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '👋 Cuando añadimos "os" a un imperativo plural ("sentaos"), ¿desaparece la -d?', ['Sí: sentad + os = sentaos', 'No, se queda sentados'], '¡Regla clave! Excepción única: "idos" (de ir).'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta petición amable en condicional:', ['Me', 'gustaría', 'visitar', 'el', 'museo', 'mañana.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración contiene un verbo en imperativo?', ['Cierra la puerta despacio.', 'Cerraría la puerta si hiciera frío.', 'Cerró la puerta ayer.', 'Ojalá cierres la puerta.'], '¡Campeón de imperativo y condicional!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la forma verbal vista:', 'ESCRIBID', ['Imperativo (2ª persona plural)', 'Infinitivo', 'Condicional', 'Subjuntivo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Habría salido" es condicional compuesto?', ['Sí, condicional de haber + participio', 'No, es condicional simple'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el imperativo singular irregular de "salir" que viste:', 'SAL', ['SAL', 'SALE', 'SALID', 'SALDRÍA'], '¡Bien! Pon, ten, ven, sal, haz, di, ve, sé.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El imperativo de "decir" para "tú" es ______ la verdad.', ['di', 'dice', 'decid', 'diría'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Callaos', 'un', 'momento,', 'por', 'favor.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja infinitivo con su imperativo (tú):', ['Hacer ➔ Haz', 'Poner ➔ Pon', 'Tener ➔ Ten', 'Ir ➔ Ve'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Querría" es el condicional simple de "querer"?', ['Sí, lleva doble r (querría)', 'No, es imperfecto'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué condicional simple viste?', 'SABRÍA', ['SABRÍA', 'SABÍA', 'SEPA', 'SABE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Para animar a un grupo a correr decís: "¡______ más rápido!"', ['Corred', 'Corren', 'Correrían', 'Correr'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja muestra "imperativo / condicional"?', ['haz / haría', 'hace / hacía', 'hizo / hará', 'haga / hiciera'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 12. 6ep_s5_sub1: Verbos (paradigma verbal completo)
export function genParadigmaVerbalCompleto(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧬 ¿Qué dos partes forman una forma verbal simple?', ['Raíz (lexema) y desinencias', 'Prefijo y artículo', 'Sujeto y predicado', 'Vocal tónica y coma'], '¡Exacto! En "cant-ábamos": "cant-" es la raíz y "-ábamos" la desinencia.'),
      hueco(`${id}_p2`, 'practicar', '🔍 Cuando cambia la raíz o las desinencias respecto al modelo regular, el verbo es ______.', ['irregular', 'regular', 'defectivo', 'copulativo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada verbo con su característica:', ['Amar ➔ Verbo regular (1ª conjugación)', 'Tener ➔ Verbo irregular (tengo, tuve)', 'Llover ➔ Verbo defectivo / unipersonal', 'Ser ➔ Verbo copulativo e irregular'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🌧️ ¿Por qué llamamos defectivos a "llover" o "nevar"?', ['Solo se conjugan en 3ª persona singular (llueve)', 'No existen en pasado'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas formas de la conjugación de "ir":', ['voy,', 'iba,', 'fui,', 'iré,', 'vaya'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎤 La voz ______ ocurre cuando el sujeto recibe la acción: "El puente fue construido."', ['pasiva', 'activa', 'imperativa', 'irregular'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⚙️ ¿Qué información aportan las desinencias de un verbo?', ['Persona, número, tiempo, modo y aspecto', 'Solo el color del objeto', 'Solo si empieza por H', 'Ninguna información'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🔧 En "Cuento una historia", el verbo "contar" diptonga (o -> ue). ¿Es irregular?', ['Sí, cambia la vocal de la raíz', 'No, es totalmente regular'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las partes de la voz pasiva:', ['La', 'carta', 'fue', 'escrita', 'por', 'Ana.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estos verbos es totalmente regular?', ['temer', 'caber', 'poner', 'decir'], '¡Campeón del paradigma verbal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la voz de la oración vista:', 'FUE PINTADO', ['Voz pasiva (ser + participio)', 'Voz activa', 'Imperativo', 'Gerundio'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Caber" tiene una 1ª persona irregular ("quepo")?', ['Sí, es un verbo muy irregular', 'No, es regular'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué verbo defectivo (fenómeno atmosférico) viste?', 'RELAMPAGUEAR', ['RELAMPAGUEAR', 'CANTAR', 'CORRER', 'PARTIR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Para hallar la raíz de "viviremos", quitamos -ir a "vivir" y queda ______.', ['viv-', 'vivi-', 'remos', 'vir-'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido en voz pasiva:', ['Los', 'premios', 'serán', 'entregados', 'hoy.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada verbo irregular con su forma:', ['Poner ➔ Puse', 'Caber ➔ Cupo', 'Andar ➔ Anduve', 'Traer ➔ Traje'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los verbos en voz activa tienen sujeto que realiza la acción?', ['Sí (sujeto agente)', 'No, sujeto paciente'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo regular viste?', 'PARTIERON', ['PARTIERON', 'VINIERON', 'TUVIERON', 'DIJERON'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "La novela es leída por todos", el verbo está en voz ______.', ['pasiva', 'activa', 'subjuntiva', 'imperativa'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué análisis corresponde a "cantarían"?', ['3ª plural, condicional simple de indicativo, voz activa', '1ª singular, presente de subjuntivo', '3ª plural, imperfecto de subjuntivo', '2ª plural, imperativo'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 13. 6ep_s7_sub1: Los tiempos verbales (aspecto perfecto e imperfecto)
export function genTiemposVerbalesAspecto(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '⏳ ¿Qué indica el aspecto verbal?', ['Si la acción está acabada (perfecto) o no acabada (imperfecto)', 'Si el verbo va en singular o plural', 'Si lleva tilde o no', 'Si es 1ª o 3ª persona'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '✅ Todos los tiempos compuestos ("he comido", "había salido") tienen aspecto ______.', ['perfecto', 'imperfecto', 'futuro', 'condicional'], '¡Muy bien! Presentan la acción ya terminada.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada tiempo con su aspecto verbal:', ['Canté (pret. perf. simple) ➔ Aspecto perfecto', 'Cantaba (pret. imperfecto) ➔ Aspecto imperfecto', 'He cantado ➔ Aspecto perfecto', 'Canto / Cantaré ➔ Aspecto imperfecto'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🏁 ¿Cuál es el ÚNICO tiempo simple con aspecto perfecto?', ['Pretérito perfecto simple (canté, viví)', 'Presente'], '¡Regla de oro! Todos los demás tiempos simples son de aspecto imperfecto.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos acciones (una en curso y otra acabada):', ['Mientras', 'leía,', 'sonó', 'el', 'timbre.'], '¡Perfecto! "Leía" (imperfecto) y "sonó" (perfecto).'),
      hueco(`${id}_p6`, 'practicar', '🕰️ En "Cuando era pequeño, jugaba en la plaza", el aspecto de "jugaba" es ______.', ['imperfecto', 'perfecto', 'pasivo', 'compuesto'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🎯 ¿Qué forma verbal expresa una acción ya finalizada?', ['terminaron', 'terminaban', 'terminarán', 'terminarían'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🔮 En "Mañana a las ocho ya habremos llegado", ¿el futuro compuesto es aspecto perfecto?', ['Sí, todos los tiempos compuestos son perfectos', 'No, es imperfecto'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Los', 'tiempos', 'compuestos', 'tienen', 'aspecto', 'perfecto.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja muestra "aspecto imperfecto / aspecto perfecto"?', ['corría / corrí', 'corrí / he corrido', 'he corrido / había corrido', 'corro / correré'], '¡Campeón del aspecto verbal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el aspecto del verbo visto:', 'ESCRIBÍA', ['Imperfecto', 'Perfecto', 'Compuesto', 'Pasivo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Hubo terminado" tiene aspecto perfecto?', ['Sí, es tiempo compuesto', 'No, es imperfecto'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el aspecto de la forma vista:', 'VENDIÓ', ['Perfecto', 'Imperfecto', 'Durativo', 'Futuro'], '¡Bien! Pretérito perfecto simple.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "Mañana estudiaremos Geografía", "estudiaremos" tiene aspecto ______.', ['imperfecto', 'perfecto', 'acabado', 'cerrado'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ayer', 'terminamos', 'toda', 'la', 'maqueta.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja tiempo y aspecto:', ['Vengo ➔ Imperfecto', 'Vine ➔ Perfecto', 'He venido ➔ Perfecto', 'Vendría ➔ Imperfecto'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿El pretérito imperfecto indica acciones habituales o en desarrollo en el pasado?', ['Sí, por eso es imperfecto', 'No, indica acción cerrada'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo de aspecto perfecto viste?', 'HABÍA SALIDO', ['HABÍA SALIDO', 'SALÍA', 'SALE', 'SALDRÁ'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Todos los tiempos ______ presentan la acción como inacabada, salvo el pretérito perfecto simple.', ['simples', 'compuestos', 'pasados', 'subjuntivos'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie tiene SOLO formas de aspecto perfecto?', ['vi, he visto, había visto, habré visto', 'veo, veía, veré, vería', 'vi, veía, veré, habría visto', 'ver, viendo, veo, veía'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 14. 6ep_s7_sub3: Indicativo, subjuntivo, siglas y abreviaturas
export function genIndicativoSubjuntivoSiglas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🏢 ¿Qué diferencia hay entre una sigla y una abreviatura?', ['La sigla toma iniciales en mayúsculas sin punto; la abreviatura acorta una palabra y lleva punto', 'Ambas llevan siempre punto al final', 'La abreviatura siempre va en mayúsculas', 'Son exactamente lo mismo'], '¡Exacto! Ejemplo: "ONU" (sigla) vs "pág." (abreviatura).'),
      hueco(`${id}_p2`, 'practicar', '🎭 Si digo "Ojalá encontremos el tesoro", uso el modo ______.', ['subjuntivo', 'indicativo', 'imperativo', 'infinitivo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada convención con su tipo:', ['RAE / DNI ➔ Siglas', 'Sr. / pág. / tel. ➔ Abreviaturas', 'Hoy llueve ➔ Modo indicativo', 'Ojalá llueva ➔ Modo subjuntivo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📖 Al leer en voz alta "pág. 12", ¿leemos la palabra completa "página doce"?', ['Sí, las abreviaturas se leen completas', 'No, leemos letra a letra'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con sigla y subjuntivo:', ['Espero', 'que', 'la', 'UNESCO', 'proteja', 'el', 'bosque.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏥 La sigla del Documento Nacional de Identidad es ______.', ['DNI', 'D.N.I.', 'dni.', 'Doc.'], '¡Muy bien! Las siglas modernas se escriben sin puntos entre letras.'),
      op(`${id}_p7`, 'practicar', '📝 ¿Cuál es la abreviatura de "atentamente"?', ['atte.', 'ATTE', 'at.', 'att'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🛰️ ¿"OVNI" o "láser" son acrónimos (siglas que se leen como palabras)?', ['Sí, se pronuncian como una palabra normal', 'No, son abreviaturas'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Tal', 'vez', 'visitemos', 'la', 'ONU.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja reúne una abreviatura correcta y un verbo en subjuntivo?', ['núm. y vengáis', 'ONU y venís', 'AVE y llegamos', 'Sra y cantas'], '¡Campeón de modos y convenciones!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la expresión vista:', 'AVDA.', ['Abreviatura (avenida)', 'Sigla', 'Acrónimo', 'Verbo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"La OMS" significa Organización Mundial de la Salud?', ['Sí, es una sigla', 'No, es abreviatura'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el modo del verbo visto:', 'HUBIERA IDO', ['Subjuntivo', 'Indicativo', 'Imperativo', 'Participio'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En plural, la abreviatura "pág." (página) pasa a ______.', ['págs.', 'pág.', 'págss', 'PAGS'], '¡Muy bien! Y abreviaturas de una letra se duplican ("pp.", "EE. UU.").', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ojalá', 'el', 'AVE', 'llegue', 'puntual.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja abreviatura y significado:', ['Dr. ➔ Doctor', 'Ud. ➔ Usted', 'Cía. ➔ Compañía', 'etc. ➔ Etcétera'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Las siglas son invariables en plural en la escritura ("los DNI", "las ONG")?', ['Sí, no añadimos -s al final de la sigla', 'No, se escribe ONGs'], '¡Correcto! En español el artículo marca el plural.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo en indicativo viste?', 'LLEGAMOS', ['LLEGAMOS', 'LLEGUEMOS', 'VAYAMOS', 'DIGAMOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "No creo que tú ______ visto la abreviatura aún" (subjuntivo).', ['hayas', 'has', 'habías', 'habrás'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué opción junta una sigla, una abreviatura y un verbo en subjuntivo?', ['UE, tel., estudie', 'ONU, ONG, estudio', 'pág., núm., cantaré', 'Sr., Dra., comieron'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 15. 6ep_s8_sub1: Imperativo, condicional y puntuación
export function genImperativoCondicionalPuntuacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📣 ¿Qué signos suelen enmarcar las órdenes en imperativo?', ['Los signos de exclamación (¡ !)', 'Los puntos suspensivos siempre', 'Las comillas siempre', 'Los paréntesis'], '¡Exacto! Ejemplo: "¡Escuchad con atención!".'),
      hueco(`${id}_p2`, 'practicar', '💬 Para introducir una enumeración o las palabras exactas de alguien usamos ______.', ['dos puntos (:)', 'punto y coma (;)', 'paréntesis ( )', 'raya (—)'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada ejemplo con su regla:', ['¡Venid rápido! ➔ Imperativo con exclamación', '¿Me ayudarías? ➔ Condicional de cortesía', 'Ana dijo: "Ven". ➔ Dos puntos y comillas', 'Trae pan, queso y fruta. ➔ Coma en enumeración'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '✋ En "¡Estudia y triunfarías!", ¿cuál de los dos verbos es imperativo?', ['Estudia', 'triunfarías'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con coma de vocativo e imperativo:', ['Lucas,', 'pásame', 'el', 'lápiz,', 'por', 'favor.'], '¡Perfecto! El nombre de la persona a quien llamamos va separado por coma.'),
      hueco(`${id}_p6`, 'practicar', '📝 Para separar el vocativo en "Escucha, Marta", usamos una ______.', ['coma', 'raya', 'tilde', 'comilla'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🎩 ¿Qué frase expresa cortesía usando el condicional y signos interrogativos?', ['¿Te importaría bajar un poco el volumen?', '¡Baja el volumen ahora mismo!', 'Bajaste el volumen ayer.', 'Ojalá bajes el volumen.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '⏸️ ¿Los puntos suspensivos (...) son siempre exactamente tres?', ['Sí, nunca cuatro ni dos', 'No, pueden ser cinco'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Si', 'pudiese,', 'viajaría', 'por', 'todo', 'el', 'mundo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración puntúa bien el vocativo con imperativo?', ['Niños, guardad los libros en la mochila.', 'Niños guardad los libros en la mochila.', 'Niños; guardad los libros, en la mochila.', 'Niños: guardad, los libros en la mochila.'], '¡Campeón de modos y puntuación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica la función de la coma en "Ven, Sara":', 'VEN, SARA', ['Separar el vocativo', 'Introducir comillas', 'Cerrar el párrafo', 'Marcar duda'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Tendrías tiempo hoy?" usa el condicional para preguntar con amabilidad?', ['Sí, es condicional de cortesía', 'No, es imperativo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el signo que encierra aclaraciones:', '(1998-2024)', ['Paréntesis', 'Comillas', 'Dos puntos', 'Punto y coma'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Para reproducir una cita textual usamos las ______.', ['comillas (" ")', 'interrogaciones', 'tildes', 'exclamaciones'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Traed', 'agua,', 'gorra,', 'brújula', 'y', 'mapa.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada signo con su función:', ['Coma vocativa ➔ ¡Ayúdame, Pedro!', 'Dos puntos ➔ Querida amiga:', 'Puntos suspensivos ➔ Enumeración abierta', 'Comillas ➔ Cita textual literal'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ Después de los dos puntos del saludo en una carta ("Querido Luis:"), ¿empezamos en otra línea con mayúscula?', ['Sí, es la norma en español', 'No, todo seguido con minúscula'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué imperativo plural sin -d ante "os" viste?', 'CALLAOS', ['CALLAOS', 'CALLAD', 'CALLAR', 'CALLARÍAIS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "Ya habríamos llegado si no hubiera niebla", el verbo está en ______ compuesto.', ['condicional', 'imperativo', 'presente', 'futuro'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración reúne vocativo con coma, imperativo y dos puntos?', ['Alumna, escucha esto: lee despacio.', 'Alumna escucha esto; lee despacio.', '¿Vendrías mañana al parque?', 'Si lloviese, jugaríamos dentro.'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 16. 2ep_s8_sub1: Clases de oraciones
export function genClasesDeOraciones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '💬 ¿Qué es una oración enunciativa?', ['La que informa o cuenta un hecho (puede afirmar o negar)', 'La que hace una pregunta', 'La que expresa susto o alegría con ¡!', 'Una palabra suelta sin sentido'], '¡Exacto! Ejemplo: "Hoy hace sol" o "No ha llovido".'),
      hueco(`${id}_p2`, 'practicar', '❓ Las oraciones que sirven para preguntar algo son ______.', ['interrogativas', 'enunciativas', 'exclamativas', 'afirmativas'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con su clase:', ['El perro duerme ➔ Enunciativa afirmativa', 'No tengo sueño ➔ Enunciativa negativa', '¿Cómo te llamas? ➔ Interrogativa', '¡Qué divertido! ➔ Exclamativa'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎉 "¡Ganamos el partido!" es una oración:', ['Exclamativa', 'Interrogativa'], '¡Correcto! Expresa alegría y lleva signos ¡!.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración interrogativa:', ['¿Dónde', 'está', 'tu', 'mochila', 'verde?'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🚫 "No quiero más sopa" es una oración enunciativa ______.', ['negativa', 'afirmativa', 'interrogativa', 'exclamativa'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '📣 ¿Qué oración es exclamativa?', ['¡Qué cielo tan estrellado!', 'El cielo está despejado.', '¿Ves alguna estrella?', 'Hoy no hay nubes.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📚 "¿Las flores huelen bien." es enunciativa afirmativa?', ['Sí, informa afirmando algo', 'No, es interrogativa'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración enunciativa negativa:', ['Hoy', 'no', 'tengo', 'deberes.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué clase de oración lleva los signos ¿ y ??', ['Interrogativa', 'Exclamativa', 'Enunciativa afirmativa', 'Enunciativa negativa'], '¡Campeón de las clases de oraciones!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la oración vista:', '¡QUÉ FRÍO!', ['Exclamativa', 'Interrogativa', 'Enunciativa afirmativa', 'Enunciativa negativa'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Nunca he visto un oso polar" es enunciativa negativa?', ['Sí, la palabra "nunca" niega la acción', 'No, es afirmativa'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la oración vista:', '¿QUIERES PAN?', ['Interrogativa', 'Exclamativa', 'Enunciativa negativa', 'Enunciativa afirmativa'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cuando afirmamos un hecho real usamos una oración enunciativa ______.', ['afirmativa', 'negativa', 'interrogativa', 'exclamativa'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['¡Qué', 'bonito', 'es', 'este', 'cuento!'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada signo o palabra clave con su oración:', ['¿...? ➔ Interrogativa', '¡...! ➔ Exclamativa', 'No / nunca / jamás ➔ Enunciativa negativa', 'Informa afirmando ➔ Enunciativa afirmativa'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Una oración siempre expresa una idea completa con un verbo?', ['Sí, tiene sentido completo', 'No, es una sílaba'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Clasifica la oración vista:', 'EL TREN LLEGÓ.', ['Enunciativa afirmativa', 'Enunciativa negativa', 'Interrogativa', 'Exclamativa'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Si digo "¡Menuda sorpresa!", expreso emoción con una oración ______.', ['exclamativa', 'interrogativa', 'negativa', 'enunciativa'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo tiene "afirmativa, negativa, interrogativa, exclamativa"?', ['Leo un libro. / No leo. / ¿Lees? / ¡Qué buen libro!', '¿Lees? / ¡Hola! / Leo. / No leo.', 'Mesa. / Silla. / Libro. / Casa.', '¡Ay! / ¡Uf! / ¡Pum! / ¡Zas!'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 17. 2ep_s8_sub3 & 4ep_s8_sub1: Sujeto y predicado
export function genSujetoYPredicado(id: string, nivel: 2 | 4): PackActividades {
  const es4to = nivel === 4;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧩 ¿Cuáles son las dos partes principales de una oración?', ['Sujeto y predicado', 'Artículo y tilde', 'Prefijo y sufijo', 'Inicio y coma'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🙋 El ______ indica quién realiza la acción o de quién decimos algo.', ['sujeto', 'predicado', 'adverbio', 'punto'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con su sujeto:', ['El perro ladra mucho ➔ El perro', 'Mis amigas cantan bien ➔ Mis amigas', 'La luna brilla hoy ➔ La luna', 'Tú escribes rápido ➔ Tú'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🏃 En "Marta dibuja flores", ¿qué parte es el predicado?', ['dibuja flores', 'Marta'], '¡Correcto! El predicado es lo que se dice del sujeto e incluye el verbo.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración colocando primero el sujeto y luego el predicado:', ['Los', 'pájaros', 'cantan', 'en', 'el', 'bosque.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', es4to ? '🕵️ Cuando el sujeto no está escrito pero lo sabemos por el verbo ("Cantamos"), es sujeto ______.' : '⭐ La palabra más importante del predicado es siempre el ______.', es4to ? ['elíptico u omitido', 'compuesto', 'abstracto', 'copulativo'] : ['verbo', 'adjetivo', 'artículo', 'punto'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔍 ¿Cómo comprobamos cuál es el sujeto de una oración?', ['Cambiando el número del verbo (singular/plural) y viendo qué cambia con él', 'Buscando la última palabra', 'Contando las sílabas', 'Mirando las comas'], '¡Exacto! El núcleo del sujeto concuerda siempre con el verbo.'),
      clasifica(`${id}_p8`, 'practicar', '🌊 En "Por la mañana llegó el tren", ¿cuál es el sujeto aunque vaya al final?', ['el tren', 'por la mañana'], '¡Muy bien! El sujeto puede ir al principio, en medio o al final.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Mi', 'abuelo', 'cuenta', 'historias', 'antiguas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es el núcleo del sujeto en "Esos niños alegres juegan en el parque"?', ['niños', 'alegres', 'juegan', 'parque'], '¡Campeón de sujeto y predicado!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Encuentra el sujeto en la oración vista:', 'LLORA EL BEBÉ', ['el bebé', 'llora', 'el', 'no tiene'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', es4to ? '⏱️ ¿En "Llegaron pronto" el sujeto es omitido (ellos/ellas)?' : '⏱️ En "La casa tiene tejado rojo", ¿"tiene tejado rojo" es el predicado?', ['Sí, es correcto', 'No es así'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el núcleo del predicado visto:', 'LEEN UN CUENTO', ['leen', 'un', 'cuento', 'ellos'], '¡Bien! El núcleo del predicado es el verbo.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El núcleo del sujeto suele ser un sustantivo o un ______.', ['pronombre', 'adverbio', 'punto', 'enlace'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'nubes', 'blancas', 'cubren', 'el', 'cielo.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada parte con su función:', ['Núcleo del sujeto ➔ Sustantivo o pronombre', 'Núcleo del predicado ➔ Verbo', 'Sujeto omitido ➔ No aparece escrito', 'Concordancia ➔ Sujeto y verbo en igual persona/número'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "Me gusta el chocolate", si cambiamos a plural ("Me gustan los chocolates"), ¿cuál es el sujeto?', ['el chocolate / los chocolates', 'yo'], '¡Truco infalible! Cambia con el verbo.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué sujeto omitido corresponde a "Jugaremos luego"?', 'JUGAREMOS LUEGO', ['Nosotros / Nosotras', 'Vosotros', 'Ellos', 'Tú'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "El viento soplaba fuerte", el predicado es "______".', ['soplaba fuerte', 'el viento', 'viento soplaba', 'fuerte'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración tiene sujeto omitido?', ['Comimos fruta fresca ayer.', 'La niña come fruta.', 'Mis hermanos comen fruta.', 'El pájaro canta en la rama.'], '¡Campeón sintáctico!', 6000),
    ],
  };
}

// 18. 4ep_s2_sub1: Grupo nominal y determinantes numerales
export function genGrupoNominalYNumerales(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧱 ¿Qué es un grupo nominal (GN)?', ['Un conjunto de palabras cuyo núcleo es un sustantivo o pronombre', 'Un verbo con adverbios', 'Un signo de exclamación', 'Una lista de preposiciones'], '¡Exacto! Ejemplo: "Dos lápices azules".'),
      hueco(`${id}_p2`, 'practicar', '🎯 La palabra más importante del grupo nominal es el ______.', ['núcleo (sustantivo)', 'adverbio', 'verbo', 'enlace'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada grupo nominal con sus partes:', ['La casa blanca ➔ Det. + Núcleo + Adjetivo', 'Tres libros ➔ Det. numeral cardinal + Núcleo', 'Primer premio ➔ Det. numeral ordinal + Núcleo', 'Un perro fiel ➔ Art. indet. + Núcleo + Adj.'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔢 En "Cinco monedas antiguas", ¿qué palabra funciona como determinante numeral cardinal?', ['Cinco', 'antiguas'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena este grupo nominal (det. numeral + sustantivo + adjetivo):', ['Cuatro', 'globos', 'rojos'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏆 En "El tercer capítulo", la palabra "tercer" es un numeral ______.', ['ordinal', 'cardinal', 'posesivo', 'demostrativo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔍 ¿Cuál es el núcleo del grupo nominal "Los siete enanitos alegres"?', ['enanitos', 'siete', 'alegres', 'los'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📖 ¿Puede un grupo nominal estar formado por un solo sustantivo o pronombre ("Marta" / "Ella")?', ['Sí, solo el núcleo ya forma grupo nominal', 'No, necesita cinco palabras'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena este grupo nominal:', ['La', 'segunda', 'planta', 'alta'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo es un grupo nominal con numeral ordinal?', ['el quinto corredor veloz', 'cinco corredores veloces', 'corren muy rápido', 'desde la meta hasta aquí'], '¡Campeón del grupo nominal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica el núcleo del grupo nominal visto:', 'DOS ÁRBOLES ALTOS', ['árboles', 'dos', 'altos', 'no hay'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Mi primer libro", ¿el adjetivo o determinante que indica orden es "primer"?', ['Sí, determinante numeral ordinal', 'No, es cardinal'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la función de "NUEVE" en "Nueve días":', 'NUEVE', ['Actualizador / Determinante cardinal', 'Núcleo', 'Complemento', 'Verbo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El complemento dentro del grupo nominal "Camisa verde" es el adjetivo ______.', ['verde', 'camisa', 'la', 'muy'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido este grupo nominal:', ['Nuestros', 'dos', 'gatos', 'traviesos'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada elemento del GN "Las tres islas":', ['Las ➔ Artículo determinado', 'tres ➔ Numeral cardinal', 'islas ➔ Núcleo (sustantivo)', 'bonitas ➔ Complemento (adjetivo)'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Octavo" y "décimo" son numerales ordinales?', ['Sí, indican orden', 'No, indican cantidad'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué grupo nominal tiene solo "artículo + núcleo"?', 'LA LUNA', ['LA LUNA', 'CORRE MUCHO', 'MUY DESPACIO', 'ENTRE ÁRBOLES'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un grupo nominal tiene como mínimo un ______ o pronombre.', ['sustantivo', 'verbo', 'adverbio', 'signo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué estructura tiene el grupo nominal "El cuarto piso luminoso"?', ['Art. det. + det. ordinal + núcleo + adj. complemento', 'Verbo + sujeto + adverbio', 'Pronombre + preposición + verbo', 'Solo dos adjetivos'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 19. 5ep_s4_sub2 & 6ep_s5_sub2: El grupo nominal y sus complementos
export function genGrupoNominalYComplementos(id: string, nivel: 5 | 6): PackActividades {
  const es6to = nivel === 6;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧱 ¿Qué elementos pueden acompañar al núcleo dentro de un grupo nominal?', ['Determinantes (actualizadores) y complementos del nombre', 'Verbos conjugados en futuro', 'Conjunciones adversativas solamente', 'Interjecciones'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', es6to ? '🏷️ En "Mi prima, la médica, llegó hoy", "la médica" es una ______ explicativa.' : '🎨 En "El coche rojo", el complemento del nombre es el adjetivo ______.', es6to ? ['aposición', 'conjunción', 'preposición', 'desinencia'] : ['rojo', 'el', 'coche', 'hoy'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada complemento del núcleo nominal con su tipo:', ['Casa grande ➔ Adjetivo calificativo', 'Café con leche ➔ Sintagma / grupo preposicional', 'El río Ebro ➔ Aposición especificativa', 'Aquella bici ➔ Determinante (actualizador)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🍫 En "Tarta de chocolate", ¿qué tipo de complemento es "de chocolate"?', ['Grupo con preposición (de + sustantivo)', 'Adjetivo calificativo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena este grupo nominal completo:', ['La', 'ciudad', 'de', 'Granada,', 'capital', 'nazarí'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏙️ En "París, la ciudad de la luz", el complemento que explica al núcleo sin preposición es una ______.', ['aposición', 'preposición', 'interjección', 'perífrasis'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔎 ¿Cuál es el núcleo de "Un viejo reloj de pared"?', ['reloj', 'viejo', 'pared', 'un'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '👑 En "El rey Felipe", ¿"Felipe" funciona como aposición especificativa?', ['Sí, precisa el nombre sin comas', 'No, es verbo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena este GN (det. + sust. + adj. + prep. + sust.):', ['Un', 'cuaderno', 'azul', 'de', 'dibujo'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo nominal incluye un adjetivo Y un complemento con preposición?', ['la mesa redonda de madera', 'la mesa grande', 'el libro de cuentos', 'nuestra amiga Laura'], '¡Campeón del grupo nominal!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica la función de "DE PLATA" en "Anillo de plata":', 'ANILLO DE PLATA', ['Complemento con preposición', 'Aposición', 'Determinante', 'Núcleo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Madrid, capital de España", ¿la aposición va entre comas?', ['Sí, es una aposición explicativa', 'No, es un adjetivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el núcleo de "Aquellos altos montes nevados":', 'MONTES', ['MONTES', 'AQUELLOS', 'ALTOS', 'NEVADOS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "Mi perro Toby", "Toby" funciona como ______ del nombre "perro".', ['aposición', 'adjetivo', 'preposición', 'adverbio'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Aquella', 'tienda', 'de', 'juguetes', 'antiguos'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada segmento destacado en "El sombrero azul de lana":', ['El ➔ Actualizador (artículo)', 'sombrero ➔ Núcleo (sustantivo)', 'azul ➔ Complemento (adjetivo)', 'de lana ➔ Complemento (sintagma prep.)'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Todo sustantivo precedido de preposición que modifica a otro sustantivo es complemento del nombre?', ['Sí (zumo de naranja, libro sin tapas)', 'No, es sujeto'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué tipo de complemento es "ESPAÑOLA" en "Lengua española"?', 'ESPAÑOLA', ['Adjetivo (complemento)', 'Determinante', 'Aposición', 'Preposición'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El grupo nominal puede funcionar en la oración como ______ o como complemento.', ['sujeto', 'verbo', 'adverbio', 'conjunción'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué opción analiza bien "Cervantes, autor del Quijote"?', ['Núcleo: Cervantes; Aposición explicativa: autor del Quijote', 'Núcleo: autor; Determinante: Cervantes', 'Núcleo: Quijote; Sujeto: del', 'Solo tiene adjetivos'], '¡Campeón sintáctico!', 6000),
    ],
  };
}

// 20. 5ep_s6_sub3: El grupo nominal y puntuación
export function genGrupoNominalYPuntuacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '✍️ ¿Qué signo separa varios grupos nominales seguidos en una enumeración?', ['La coma (,)', 'Los dos puntos (:)', 'El guion corto (-)', 'Las comillas'], '¡Exacto! Ejemplo: "Compré pan fresco, leche tibia y manzanas rojas."'),
      hueco(`${id}_p2`, 'practicar', '🔗 Antes del último elemento de una enumeración solemos escribir la conjunción ______ (sin coma).', ['y', 'coma', 'dos puntos', 'raya'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada grupo nominal puntuado con su regla:', ['Pan, queso y miel ➔ Coma enumerativa', 'Laura, mi vecina, lee ➔ Aposición entre comas', 'Traje tres cosas: gorra, mapa y agua ➔ Dos puntos tras anuncio', '¡Hola, amigos! ➔ Coma de vocativo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📚 En "Sevilla, capital de Andalucía, es hermosa", ¿por qué van comas?', ['Porque encierran una aposición explicativa', 'Porque es una pregunta'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta enumeración de grupos nominales:', ['Trae', 'un', 'lápiz,', 'una', 'goma', 'y', 'un', 'libro.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '⏸️ Para separar oraciones largas que ya llevan comas internas usamos ______.', ['el punto y coma (;)', 'los dos puntos (:)', 'la tilde', 'el paréntesis'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '📣 ¿Dónde debe llevar coma la frase con vocativo "Luis pasa el balón"?', ['Luis, pasa el balón.', 'Luis pasa, el balón.', 'Luis pasa el, balón.', 'Sin ninguna coma'], '¡Exacto! El vocativo (a quien llamamos) se separa siempre con coma.'),
      clasifica(`${id}_p8`, 'practicar', '✨ ¿Separamos el sujeto y el verbo con una coma cuando el sujeto es normal ("El gato, duerme")?', ['No, nunca se separa sujeto y verbo con coma', 'Sí, siempre se pone coma'], '¡Muy bien! Nunca ponemos coma entre sujeto y predicado (salvo incisos entre dos comas).'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Mi', 'amigo,', 'el', 'más', 'alto,', 'juega', 'hoy.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración está perfectamente puntuada?', ['Compramos tres frutas: peras, fresas y plátanos.', 'El perro negro, corre mucho por el parque.', 'Compramos: peras, fresas, y, plátanos.', 'Ana, María y Pedro, cantaron ayer.'], '¡Campeón de grupo nominal y puntuación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué función cumplen las comas en "El Ebro, río caudaloso, desemboca..."?', 'RÍO CAUDALOSO', ['Encierran una aposición', 'Separan sujeto y verbo', 'Indican pregunta', 'Marcan una sigla'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Ponemos coma delante de "y" en "Lunes, martes y miércoles"?', ['No, en enumeraciones simples "y" sustituye a la coma', 'Sí, siempre va coma'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué signo anuncia una lista de grupos nominales?', 'DOS PUNTOS (:)', ['DOS PUNTOS (:)', 'COMILLAS', 'EXCLAMACIÓN', 'GUION'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cuando un grupo nominal lleva un inciso aclaratorio, va entre ______ comas.', ['dos', 'cero', 'tres', 'cuatro'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Necesitamos:', 'dos', 'reglas,', 'un', 'compás', 'y', 'tijeras.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada puntuación con su efecto:', ['Juan, escucha ➔ Llamamos a Juan', 'Juan escucha ➔ Juan realiza la acción', 'Dos puntos ➔ Anuncian enumeración', 'Punto y coma ➔ Pausa mayor en listas complejas'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los puntos suspensivos (...) indican que una enumeración queda abierta?', ['Sí (manzanas, peras, uvas...)', 'No, cierran un punto y aparte'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué signo separa grupos en listas complejas?', 'PUNTO Y COMA', ['PUNTO Y COMA', 'APÓSTROFO', 'DIÉRESIS', 'TILDE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "Ven aquí, pequeño ratón", la coma separa el ______.', ['vocativo', 'verbo', 'artículo', 'adverbio'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué oración usa correctamente el vocativo y la enumeración?', ['Marta, recoge los libros, los lápices y la regla.', 'Marta recoge los libros, los lápices, y la regla.', 'El niño pequeño, recoge los libros.', 'Recoge los libros: lápices, y regla.'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 21. 5ep_s5_sub2: El grupo verbal y sus complementos (CD y CI)
export function genGrupoVerbalYComplementos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎯 ¿Cuál es la palabra indispensable y núcleo del grupo verbal?', ['El verbo', 'El sustantivo', 'El adjetivo', 'El determinante'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '📦 El complemento ______ recibe la acción directa del verbo (se cambia por lo, la, los, las).', ['directo (CD)', 'indirecto (CI)', 'circunstancial', 'de lugar'], '¡Muy bien! Ejemplo: "Compré flores" -> "Las compré".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada complemento con los pronombres que lo sustituyen:', ['Complemento Directo (CD) ➔ lo, la, los, las', 'Complemento Indirecto (CI) ➔ le, les', 'CC de lugar ➔ Allí / En el parque', 'CC de tiempo ➔ Ayer / Por la tarde'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎁 En "Escribí una carta a mi abuela", ¿qué es "a mi abuela"?', ['Complemento indirecto (CI: Le escribí una carta)', 'Complemento directo (CD)'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración (sujeto + verbo + CD + CI):', ['Pedro', 'regaló', 'un', 'libro', 'a', 'su', 'hermana.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🔄 Si sustituimos "un libro" en "Leyó un libro", decimos: "______ leyó."', ['Lo', 'Le', 'Les', 'La'], '¡Muy bien! Por eso es Complemento Directo.'),
      op(`${id}_p7`, 'practicar', '❓ ¿Qué pregunta ayuda a localizar el Complemento Indirecto (quién recibe el beneficio o daño)?', ['¿A quién? / ¿Para quién?', '¿Dónde?', '¿Cuándo?', '¿Cómo?'], '¡Exacto! Y siempre empieza por "a" o "para" (si es grupo nominal).'),
      clasifica(`${id}_p8`, 'practicar', '🍎 En "Comimos manzanas rojas", ¿"manzanas rojas" es CD?', ['Sí ("Las comimos")', 'No, es CI'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración sustituyendo CD y CI:', ['Se', 'lo', 'entregué', 'ayer.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿En qué oración "a Marta" funciona como Complemento Indirecto?', ['Dimos un premio a Marta.', 'Vimos a Marta en el parque.', 'Marta ganó el premio.', 'Marta llegó pronto.'], '¡Campeón del grupo verbal! ("Le dimos un premio" -> CI; "La vimos" -> CD).'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica "UN CUENTO" en "Narró un cuento a los niños":', 'UN CUENTO', ['Complemento Directo (Lo narró)', 'Complemento Indirecto', 'Sujeto', 'CC de lugar'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Les envié postales", ¿"les" es Complemento Indirecto?', ['Sí, equivale a "a ellos/ellas"', 'No, es CD'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica "A SU PROFESOR" en "Entregó la ficha a su profesor":', 'A SU PROFESOR', ['Complemento Indirecto (Le entregó)', 'Complemento Directo', 'Sujeto', 'Atributo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En "Cuidamos el jardín", el pronombre que sustituye a "el jardín" es ______.', ['lo', 'le', 'les', 'la'], '¡Muy bien! "Lo cuidamos."', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Mi', 'tío', 'compró', 'flores', 'para', 'mi', 'madre.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada fragmento en "Trajo agua a los corredores":', ['Trajo ➔ Núcleo del GV (verbo)', 'agua ➔ CD ("La trajo")', 'a los corredores ➔ CI ("Les trajo")', 'rápidamente ➔ CC de modo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿En "Ayer llovió mucho", hay Complemento Directo?', ['No, solo hay verbos y complementos circunstanciales', 'Sí, "mucho" es CD'], '¡Correcto! Mucho indica cantidad (CC cantidad).', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué pronombre sustituye al CI plural?', 'LES', ['LES', 'LOS', 'LAS', 'LO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Cuando un verbo lleva CD para completar su significado se llama verbo ______.', ['transitivo', 'copulativo', 'defectivo', 'impersonal'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué análisis corresponde a "Pintamos un mural en el patio"?', ['Núcleo: pintamos; CD: un mural; CC lugar: en el patio', 'Núcleo: mural; CD: pintamos', 'CI: un mural; Sujeto: en el patio', 'Atributo: un mural'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 22. 5ep_s8_sub2 & 6ep_s8_sub2: Predicado nominal y predicado verbal (Atributo + CD, CI, CC, CAg)
export function genPredicadoNominalYVerbal(id: string, nivel: 5 | 6): PackActividades {
  const es6to = nivel === 6;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '⚖️ ¿Qué tres verbos copulativos forman el predicado nominal?', ['ser, estar y parecer', 'correr, saltar y vivir', 'haber, tener y hacer', 'ir, venir y salir'], '¡Exacto! Unen el sujeto con un atributo.'),
      hueco(`${id}_p2`, 'practicar', '✨ El complemento obligatorio que acompaña a ser, estar o parecer en el predicado nominal se llama ______.', ['atributo', 'complemento directo', 'complemento agente', 'vocativo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada oración con su clase de predicado:', ['El día está soleado ➔ Predicado nominal (PN)', 'El perro corre mucho ➔ Predicado verbal (PV)', 'Tu idea parece genial ➔ Predicado nominal (PN)', 'Leímos un poema ➔ Predicado verbal (PV)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔄 ¿Por qué pronombre neutro podemos sustituir SIEMPRE al atributo ("Lucía es médica" -> "Lucía ______ es")?', ['lo', 'la'], '¡Regla clave! El atributo siempre se sustituye por "lo" invariable.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con predicado nominal:', ['Aquella', 'montaña', 'parece', 'muy', 'alta.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', es6to ? '🔨 En la voz pasiva ("El puente fue diseñado por Marta"), "por Marta" es el complemento ______.' : '🏃 Cuando el verbo NO es ser, estar ni parecer, tenemos un predicado ______.', es6to ? ['agente', 'atributo', 'indirecto', 'circunstancial'] : ['verbal', 'nominal', 'copulativo', 'pasivo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', es6to ? '🔍 ¿Qué preposición introduce casi siempre al Complemento Agente en pasiva?' : '🔍 ¿Cuál de estas oraciones tiene predicado nominal?', es6to ? ['por', 'sin', 'hacia', 'tras'] : ['Mi prima es ingeniera.', 'Mi prima trabaja en León.', 'El autobús llegó pronto.', 'Compramos fruta madura.'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📍 En "Luis está en Madrid" (indica lugar, no cualidad), ¿el predicado es verbal?', ['Sí, cuando "estar" indica lugar es predicado verbal', 'No, siempre es nominal'], '¡Muy bien! Igual que "La fiesta será en el patio".'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', [es6to ? 'La' : 'Nuestros', es6to ? 'obra' : 'amigos', es6to ? 'fue' : 'son', es6to ? 'aplaudida' : 'muy', es6to ? 'por' : 'generosos', es6to ? 'todos.' : 'siempre.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', es6to ? '🏆 ¿Qué oración contiene CD, CI y CC de tiempo?' : '🏆 ¿Qué oración tiene predicado verbal?', es6to ? ['Ayer entregué el libro a Laura.', 'El libro parece muy interesante.', 'La carta fue leída por el director.', 'Esos niños están muy contentos.'] : ['Los pájaros vuelan sobre el mar.', 'Los pájaros son muy ligeros.', 'Ese pájaro está cansado.', 'El vuelo parece tranquilo.'], '¡Campeón de la oración!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el predicado de "La tarde parece tranquila":', 'PARECE TRANQUILA', ['Predicado nominal (Atributo: tranquila)', 'Predicado verbal', 'Voz pasiva', 'No tiene predicado'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "Las flores están frescas", ¿"frescas" concuerda en género y número con "flores"?', ['Sí, el atributo adjetivo concuerda con el sujeto', 'No concuerda'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', es6to ? '⚡ Clasifica "POR EL VIENTO" en "El árbol fue movido por el viento":' : '⚡ Clasifica "MUY ALEGRE" en "Ana está muy alegre":', es6to ? 'POR EL VIENTO' : 'MUY ALEGRE', es6to ? ['Complemento Agente', 'Complemento Directo', 'Atributo', 'Complemento Indirecto'] : ['Atributo', 'Complemento Directo', 'Complemento Indirecto', 'CC de lugar'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Sustituye el atributo en "Pedro es valiente": "Pedro ______ es."', ['lo', 'le', 'los', 'la'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Esos', 'cuadros', 'son', 'obras', 'de', 'arte.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada complemento con su prueba:', ['Atributo ➔ Con ser/estar/parecer (se cambia por "lo")', 'CD ➔ Se cambia por lo/la/los/las', 'CI ➔ Se cambia por le/les', es6to ? 'CAg ➔ Realiza la acción en voz pasiva' : 'CC ➔ Indica lugar, tiempo o modo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"El examen fue difícil" tiene predicado nominal?', ['Sí, verbo ser + atributo "difícil"', 'No, es predicado verbal'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué verbo copulativo viste?', 'PARECÍAN', ['PARECÍAN', 'CORRÍAN', 'SALTARON', 'MIRABAN'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En "Dibujó un mapa con lápiz", "con lápiz" es complemento circunstancial de ______.', ['instrumento (o modo)', 'tiempo', 'lugar', 'causa'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie muestra SOLO verbos copulativos cuando llevan atributo?', ['ser, estar, parecer', 'ir, venir, llegar', 'comer, beber, vivir', 'leer, escribir, pintar'], '¡Campeón de sintaxis!', 6000),
    ],
  };
}
