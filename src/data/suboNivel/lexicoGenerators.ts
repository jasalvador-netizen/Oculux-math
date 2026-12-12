import {
  PackActividades,
  op,
  hueco,
  ordenar,
  parejas,
  clasifica,
  flash,
} from './typesAndHelpers';

// 1. 3ep_s1_sub1: El diccionario
export function genDiccionario(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📖 ¿Cómo están ordenadas las palabras en el diccionario?', ['En orden alfabético', 'Por su tamaño', 'Por colores', 'Al azar'], '¡Exacto! Todas las palabras siguen el orden del abecedario (A, B, C...).'),
      hueco(`${id}_p2`, 'practicar', '🔤 Si dos palabras empiezan por la misma letra, miramos la ______ letra.', ['segunda', 'última', 'más larga', 'primera'], '¡Muy bien! Así sabemos si "casa" va antes que "coche".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con la letra inicial para buscarla:', ['Árbol ➔ Letra A', 'Barco ➔ Letra B', 'Dado ➔ Letra D', 'Foca ➔ Letra F'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '📚 ¿Cuál de estas dos palabras aparece antes en el diccionario?', ['avión', 'barco'], '¡Correcto! La A va antes que la B en el abecedario.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas palabras en orden alfabético:', ['agua', 'bosque', 'cielo', 'duna'], '¡Perfecto! A, B, C, D.'),
      hueco(`${id}_p6`, 'practicar', '🔍 Arriba en cada página están las palabras ______ para ayudarnos a buscar rápido.', ['guía', 'finales', 'mudas', 'secretas'], '¡Muy bien! Las palabras guía indican la primera y la última palabra de esa página.'),
      op(`${id}_p7`, 'practicar', '🦁 Si buscas "leones" en el diccionario, ¿qué palabra aparece?', ['león (en singular)', 'leones', 'leonera', 'leoncito'], '¡Exacto! Los sustantivos aparecen en singular.'),
      clasifica(`${id}_p8`, 'practicar', '🏃 ¿Cómo buscamos un verbo como "cantábamos" en el diccionario?', ['Por su infinitivo: cantar', 'Por "cantábamos"'], '¡Genial! Los verbos siempre se buscan en infinitivo (-ar, -er, -ir).'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena estas palabras que empiezan por C:', ['cabra', 'cereza', 'coche', 'cuna'], '¡Excelente! Ca, ce, co, cu.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Para qué sirve el diccionario?', ['Para consultar el significado de las palabras', 'Para sumar números', 'Para dibujar mapas', 'Para medir longitudes'], '¡Campeón del diccionario!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra viste? Piensa por qué letra la buscarías.', 'BRÚJULA', ['BRÚJULA', 'MAPA', 'NORTE', 'SUR'], '¡Ojo veloz! Se busca en la letra B.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Va "mesa" antes que "mano" en el diccionario?', ['No, "mano" va antes', 'Sí, "mesa" va antes'], '¡Exacto! Ma- va antes que Me-.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra viste para buscar en la G?', 'GUITARRA', ['GUITARRA', 'PIANO', 'FLAUTA', 'TAMBOR'], '¡Genial!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cada significado distinto de una palabra se llama ______.', ['acepción', 'sílaba', 'vocal', 'rima'], '¡Muy bien! Las palabras pueden tener varias acepciones numeradas.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena alfabéticamente muy rápido:', ['mar', 'mesa', 'miel', 'muro'], '¡Velocidad pura! Ma, me, mi, mu.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada palabra con cómo aparece en el diccionario:', ['Comieron ➔ comer', 'Niñas ➔ niño', 'Rojas ➔ rojo', 'Saltamos ➔ saltar'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Está "zapato" en las últimas páginas del diccionario?', ['Sí, porque empieza por Z', 'No, está al principio'], '¡Correcto! La Z es la última letra del abecedario.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra guía viste?', 'RELÁMPAGO', ['RELÁMPAGO', 'TRUENO', 'LLUVIA', 'VIENTO'], '¡Bien! Se busca en la R.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Para buscar "altas" en el diccionario, buscamos ______.', ['alto', 'altísima', 'altura', 'altos'], '¡Exacto! Los adjetivos se buscan en masculino singular.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué lista está bien ordenada alfabéticamente?', ['faro, foca, fruta', 'fruta, faro, foca', 'foca, faro, fruta', 'faro, fruta, foca'], '¡Campeón alfabético!', 6000),
    ],
  };
}

// 2. 4ep_s2_sub2: Sinónimos y diccionario
export function genSinonimosYDiccionario(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📖 ¿Qué son dos palabras sinónimas?', ['Palabras con significado igual o muy parecido', 'Palabras con significado opuesto', 'Palabras que suenan raro', 'Palabras inventadas'], '¡Exacto! Por ejemplo, "contento" y "alegre" son sinónimos.'),
      hueco(`${id}_p2`, 'practicar', '🔍 En el diccionario, los verbos se buscan siempre en ______.', ['infinitivo', 'plural', 'pasado', 'futuro'], '¡Muy bien! Buscamos "escribir", no "escribieron".'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su sinónimo:', ['Veloz ➔ Rápido', 'Bonito ➔ Hermoso', 'Empezar ➔ Comenzar', 'Sencillo ➔ Fácil'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📚 ¿Cuál aparece primero en el diccionario?', ['alegre', 'contento'], '¡Correcto! La A va antes que la C.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas palabras como en el diccionario:', ['baile', 'brisa', 'broma', 'búho'], '¡Perfecto! Ba, br, bu.'),
      hueco(`${id}_p6`, 'practicar', '😊 Completa con un sinónimo de "contento": "Lucía está muy ______."', ['alegre', 'triste', 'enfadada', 'cansada'], '¡Muy bien! Alegre y contento significan lo mismo.'),
      op(`${id}_p7`, 'practicar', '🗣️ ¿Cuál es un sinónimo de "charlar"?', ['conversar', 'callar', 'dormir', 'correr'], '¡Exacto! Charlar y conversar tienen significado parecido.'),
      clasifica(`${id}_p8`, 'practicar', '📖 ¿Qué abreviatura indica "sustantivo masculino" en el diccionario?', ['m.', 'v.'], '¡Correcto! "m." es masculino y "f." es femenino.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras de menor a mayor orden alfabético:', ['árbol', 'casa', 'flor', 'sol'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Para qué usamos sinónimos al escribir un texto?', ['Para evitar repetir siempre la misma palabra', 'Para hacer el texto más corto', 'Para cambiar el orden del diccionario', 'Para inventar faltas'], '¡Campeón de los sinónimos y el diccionario!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Busca el sinónimo de la palabra que viste:', 'VELOZ', ['RÁPIDO', 'LENTO', 'TORPE', 'QUIETO'], '¡Muy bien! Veloz y rápido son sinónimos.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿Va "gigante" antes que "grande" en el diccionario?', ['Sí, porque "gi" va antes que "gr"', 'No, "grande" va antes'], '¡Exacto! Miramos la segunda letra: I antes que R.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué sinónimo viste para "pequeño"?', 'DIMINUTO', ['DIMINUTO', 'ENORME', 'GIGANTE', 'ALTO'], '¡Ojo veloz!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cada significado numerado en el diccionario es una ______.', ['acepción', 'oración', 'sílaba', 'estrofa'], '¡Bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena alfabéticamente:', ['cama', 'cesta', 'cine', 'copa'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su sinónimo:', ['Ocultar ➔ Esconder', 'Finalizar ➔ Terminar', 'Regalo ➔ Obsequio', 'Caminar ➔ Andar'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ Para buscar "felices" en el diccionario buscamos:', ['feliz', 'felices'], '¡Correcto! Siempre en singular.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige el sinónimo de la palabra vista:', 'VALIENTE', ['ATREVIDO', 'MIEDOSO', 'TÍMIDO', 'COBARDE'], '¡Muy bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un sinónimo de "frágil" es ______.', ['delicado', 'duro', 'fuerte', 'pesado'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja NO es de sinónimos?', ['subir y bajar', 'alegre y contento', 'saltar y brincar', 'casa y vivienda'], '¡Campeón absoluto!', 6000),
    ],
  };
}

// 3. 3ep_s2_sub1: Sinónimos
export function genSinonimos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🤝 ¿Qué son los sinónimos?', ['Palabras con significado igual o parecido', 'Palabras contrarias', 'Palabras que riman siempre', 'Palabras en otro idioma'], '¡Exacto! "Casa" y "hogar" son sinónimos.'),
      hueco(`${id}_p2`, 'practicar', '🐇 Completa con un sinónimo de "rápido": "La liebre es muy ______."', ['veloz', 'lenta', 'pesada', 'quieta'], '¡Muy bien! Rápido y veloz significan lo mismo.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada pareja de sinónimos:', ['Alegre ➔ Contento', 'Bonito ➔ Guapo', 'Grande ➔ Enorme', 'Caminar ➔ Andar'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '🎁 ¿"Regalo" y "obsequio" son sinónimos?', ['Sí, significan lo mismo', 'No, son contrarios'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la frase sustituyendo "empezar" por "comenzar":', ['Vamos', 'a', 'comenzar', 'el', 'juego.'], '¡Genial!'),
      hueco(`${id}_p6`, 'practicar', '🎓 Completa con un sinónimo de "profesor": "Nuestro ______ explica bien."', ['maestro', 'alumno', 'vecino', 'médico'], '¡Perfecto! Profesor y maestro son sinónimos.'),
      op(`${id}_p7`, 'practicar', '✂️ ¿Cuál es el sinónimo de "cortar"?', ['partir', 'pegar', 'unir', 'juntar'], '¡Muy bien!'),
      clasifica(`${id}_p8`, 'practicar', '🌧️ ¿"Lluvia" y "sol" son sinónimos?', ['No, tienen distinto significado', 'Sí, son sinónimos'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta oración con un sinónimo de "mirar":', ['Marcos', 'observa', 'las', 'estrellas.'], '¡Estupendo! Mirar y observar son sinónimos.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja forma sinónimos?', ['coche y automóvil', 'día y noche', 'frío y calor', 'alto y bajo'], '¡Campeón de los sinónimos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige un sinónimo de la palabra vista:', 'HERMOSO', ['BELLO', 'FEO', 'TRISTE', 'OSCURO'], '¡Ojo veloz! Hermoso y bello son sinónimos.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Saltar" y "brincar" son sinónimos?', ['Sí, son sinónimos', 'No, son opuestos'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige un sinónimo de la palabra vista:', 'TEMOR', ['MIEDO', 'ALEGRÍA', 'RISA', 'CALMA'], '¡Genial! Temor y miedo son sinónimos.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Un sinónimo de "fácil" es ______.', ['sencillo', 'difícil', 'duro', 'complicado'], '¡Bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'camino', 'era', 'muy', 'largo.'], '¡Muy bien! Camino y sendero son sinónimos.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une rápido los sinónimos:', ['Oír ➔ Escuchar', 'Hablar ➔ Charlar', 'Escribir ➔ Anotar', 'Buscar ➔ Rastrear'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Diminuto" es sinónimo de "pequeñísimo"?', ['Sí, son sinónimos', 'No, significa gigante'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige un sinónimo de la palabra vista:', 'VIVIENDA', ['CASA', 'ÁRBOL', 'MONTE', 'PLAYA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un sinónimo de "terminar" es ______.', ['acabar', 'empezar', 'iniciar', 'abrir'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál NO es sinónimo de "listo"?', ['lento', 'inteligente', 'astuto', 'espabilado'], '¡Campeón de los sinónimos!', 6000),
    ],
  };
}

// 4. 3ep_s3_sub2: Los antónimos
export function genAntonimos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔄 ¿Qué son los antónimos?', ['Palabras con significado opuesto o contrario', 'Palabras con igual significado', 'Palabras repetidas', 'Palabras que empiezan igual'], '¡Exacto! Blanco y negro son antónimos.'),
      hueco(`${id}_p2`, 'practicar', '🔥 Completa con el antónimo de "frío": "La sopa está muy ______."', ['caliente', 'helada', 'fresca', 'congelada'], '¡Muy bien! Frío y caliente son opuestos.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su antónimo:', ['Alto ➔ Bajo', 'Grande ➔ Pequeño', 'Día ➔ Noche', 'Abrir ➔ Cerrar'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '😊 ¿Cuál es el antónimo de "alegre"?', ['triste', 'contento'], '¡Correcto! Alegre y triste expresan lo contrario.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la oración con antónimos:', ['El', 'día', 'es', 'claro', 'y', 'la', 'noche', 'oscura.'], '¡Perfecto! Día/noche y claro/oscuro son antónimos.'),
      hueco(`${id}_p6`, 'practicar', '🐢 Completa con el antónimo de "rápido": "El caracol camina muy ______."', ['despacio', 'veloz', 'ligero', 'pronto'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⬆️ ¿Cuál es el antónimo de "subir"?', ['bajar', 'trepar', 'ascender', 'elevar'], '¡Exacto! Subir y bajar son opuestos.'),
      clasifica(`${id}_p8`, 'practicar', '🧼 ¿"Limpio" y "sucio" son antónimos?', ['Sí, son contrarios', 'No, son sinónimos'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase con dos antónimos:', ['Entrar', 'y', 'salir', 'son', 'opuestos.'], '¡Excelente!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja forma antónimos?', ['lleno y vacío', 'coche y vehículo', 'bonito y hermoso', 'empezar y comenzar'], '¡Campeón de los antónimos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el antónimo de la palabra que viste:', 'VALIENTE', ['COBARDE', 'ATREVIDO', 'FUERTE', 'DECIDIDO'], '¡Ojo veloz! Valiente y cobarde son opuestos.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Comprar" y "vender" son antónimos?', ['Sí, son acciones opuestas', 'No, son sinónimos'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el antónimo de la palabra vista:', 'SILENCIO', ['RUIDO', 'CALMA', 'PAZ', 'QUIETUD'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El antónimo de "posible" usando un prefijo es ______.', ['imposible', 'posibilidad', 'repasar', 'superposible'], '¡Muy bien! El prefijo im- crea antónimos.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['La', 'puerta', 'está', 'cerrada.'], '¡Genial! Abierta / cerrada son antónimos.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su opuesto:', ['Fácil ➔ Difícil', 'Largo ➔ Corto', 'Nuevo ➔ Viejo', 'Rico ➔ Pobre'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿El antónimo de "hacer" es "deshacer"?', ['Sí, con el prefijo des-', 'No, es "rehacer"'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige el antónimo de la palabra vista:', 'SECO', ['MOJADO', 'ÁRIDO', 'SOLEADO', 'DURO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Lo contrario de "encender" es ______.', ['apagar', 'iluminar', 'prender', 'abrir'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja NO es de antónimos?', ['bello y hermoso', 'ganar y perder', 'reír y llorar', 'cerca y lejos'], '¡Campeón de los antónimos!', 6000),
    ],
  };
}

// 5. 5ep_s2_sub3 & 6ep_s1_sub2: Sinónimos y antónimos
export function genSinonimosYAntonimos(id: string, nivel: 5 | 6): PackActividades {
  const es6to = nivel === 6;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', es6to ? '⚖️ ¿Qué pareja presenta sinonimia parcial o contextual?' : '⚖️ ¿Qué diferencia hay entre sinónimos y antónimos?', es6to ? ['quebrar y romper', 'efímero y eterno', 'opaco y transparente', 'ascender y descender'] : ['Los sinónimos se parecen; los antónimos se oponen', 'Los sinónimos se oponen; los antónimos se parecen', 'Ambos significan lo mismo', 'Solo existen en los verbos'], '¡Exacto! Los sinónimos comparten significado y los antónimos lo oponen.'),
      hueco(`${id}_p2`, 'practicar', es6to ? '💎 Completa con un antónimo de "efímero": "Su recuerdo será ______."' : '✨ Completa con un sinónimo de "generoso": "Mi vecino es muy ______."', es6to ? ['eterno', 'breve', 'fugaz', 'corto'] : ['solidario', 'egoísta', 'tacaño', 'arisco'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada par indicando si son sinónimos o antónimos:', ['Valiente y audaz ➔ Sinónimos', 'Efímero y duradero ➔ Antónimos', 'Ocultar y esconder ➔ Sinónimos', 'Abundancia y escasez ➔ Antónimos'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', es6to ? '🔍 "Lucidez" y "claridad" funcionan como:' : '🔍 "Gélido" y "tórrido" son:', es6to ? ['Sinónimos', 'Antónimos'] : ['Antónimos', 'Sinónimos'], es6to ? '¡Correcto! Ambos indican claridad mental.' : '¡Exacto! Gélido es muy frío y tórrido muy caliente.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con dos antónimos:', ['La', 'calma', 'sustituyó', 'al', 'caos.'], '¡Genial! Calma y caos son opuestos.'),
      hueco(`${id}_p6`, 'practicar', '📝 El antónimo de "obedecer" formado con prefijo es ______.', ['desobedecer', 'reobedecer', 'subobedecer', 'preobedecer'], '¡Muy bien! Des- e in- forman antónimos morfológicos.'),
      op(`${id}_p7`, 'practicar', es6to ? '🎯 ¿Qué palabra es antónimo de "benévolo"?' : '🎯 ¿Qué palabra es sinónimo de "frágil"?', es6to ? ['malévolo', 'bondadoso', 'amable', 'cordial'] : ['quebradizo', 'robusto', 'firme', 'macizo'], '¡Correcto!'),
      clasifica(`${id}_p8`, 'practicar', '🌑 ¿"Diurno" y "nocturno" son antónimos?', ['Sí, día frente a noche', 'No, son sinónimos'], '¡Exacto!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras para formar una idea clara:', ['Los', 'sinónimos', 'evitan', 'repeticiones', 'en', 'el', 'texto.'], '¡Muy bien!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estas parejas NO es de antónimos?', ['tenaz y constante', 'optimista y pesimista', 'incluir y excluir', 'aumentar y disminuir'], '¡Campeón de la semántica!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el sinónimo de la palabra vista:', 'PERSISTENTE', ['TENAZ', 'RENDIDO', 'DÉBIL', 'INCONSTANTE'], '¡Ojo veloz! Persistente y tenaz son sinónimos.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Transparente" y "opaco" son antónimos?', ['Sí, dejan pasar la luz o no', 'No, son sinónimos'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el antónimo de la palabra vista:', 'ASCENDER', ['DESCENDER', 'SUBIR', 'TREPAR', 'ELEVARSE'], '¡Genial!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El antónimo de "legal" con prefijo es ______.', ['ilegal', 'deslegal', 'relegal', 'sublegal'], '¡Muy bien! Ante l usamos i-.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Todo', 'principio', 'tiene', 'un', 'final.'], '¡Excelente! Principio y final son antónimos.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su antónimo exacto:', ['Certeza ➔ Duda', 'Virtud ➔ Defecto', 'Éxito ➔ Fracaso', 'Paz ➔ Guerra'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Húmedo" y "mojado" son sinónimos?', ['Sí, comparten significado', 'No, son antónimos'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige el sinónimo de la palabra vista:', 'CANSADO', ['AGOTADO', 'DESPIERTO', 'ACTIVO', 'ENÉRGICO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El sinónimo más preciso de "observar" es ______.', ['contemplar', 'ignorar', 'ocultar', 'cerrar'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué par de palabras son sinónimos absolutos?', ['empezar y comenzar', 'frío y templado', 'ancho y estrecho', 'hablar y callar'], '¡Campeón del léxico!', 6000),
    ],
  };
}

// 6. 2ep_s3_sub3: Onomatopeyas, antónimos y sinónimos
export function genOnomatopeyasSinonimosAntonimos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔔 ¿Qué es una onomatopeya?', ['Una palabra que imita un sonido real', 'Un número muy grande', 'Una fruta dulce', 'El nombre de una ciudad'], '¡Exacto! "Guau", "miau" o "tic-tac" son onomatopeyas.'),
      hueco(`${id}_p2`, 'practicar', '🐶 Completa la onomatopeya del perro: "El perro hace ______."', ['guau', 'miau', 'pío', 'muu'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada sonido, sinónimo o antónimo con su pareja:', ['Reloj ➔ Tic-tac (onomatopeya)', 'Alegre ➔ Contento (sinónimo)', 'Día ➔ Noche (antónimo)', 'Gato ➔ Miau (onomatopeya)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📏 "Alto" y "bajo" significan lo contrario. ¿Qué son?', ['Antónimos', 'Sinónimos'], '¡Correcto! Antónimos = opuestos.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena la oración con onomatopeya:', ['El', 'reloj', 'hace', 'tic-tac.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '😄 Completa con un sinónimo de "bonito": "El cuento es muy ______."', ['hermoso', 'feo', 'malo', 'largo'], '¡Muy bien! Bonito y hermoso son sinónimos.'),
      op(`${id}_p7`, 'practicar', '🚪 ¿Qué onomatopeya imita llamar a la puerta?', ['toc-toc', 'pío-pío', 'croac-croac', 'gluglú'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '❄️ ¿"Frío" y "caliente" son antónimos?', ['Sí, son contrarios', 'No, significan lo mismo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase:', ['Guau', 'imita', 'al', 'perro.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja forma sinónimos?', ['veloz y rápido', 'blanco y negro', 'subir y bajar', 'reír y llorar'], '¡Campeón de sonidos y significados!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué onomatopeya viste?', 'TIC-TAC', ['TIC-TAC', 'MIAU', 'GUAU', 'CROAC'], '¡Ojo veloz! El reloj hace tic-tac.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Caminar" y "andar" son sinónimos?', ['Sí, significan lo mismo', 'No, son contrarios'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el antónimo de la palabra vista:', 'GRANDE', ['PEQUEÑO', 'ENORME', 'ALTO', 'ANCHO'], '¡Genial!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La rana en la charca hace ______.', ['croac', 'miau', 'kikirikí', 'beee'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Alegre', 'y', 'feliz', 'son', 'sinónimos.'], '¡Excelente!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une rápido cada pareja:', ['Gallo ➔ Kikirikí', 'Lleno ➔ Vacío (antónimos)', 'Casa ➔ Hogar (sinónimos)', 'Timbre ➔ Ring'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Chof" imita caer en un charco?', ['Sí, es una onomatopeya', 'No, es un antónimo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige el sinónimo de la palabra vista:', 'FELIZ', ['CONTENTO', 'TRISTE', 'ENFADADO', 'LLOROSO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Lo contrario de "abrir" es ______.', ['cerrar', 'destapar', 'entrar', 'mirar'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál de estas palabras es una onomatopeya?', ['zas', 'mesa', 'rápido', 'grande'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 7. 4ep_s5_sub1: Onomatopeyas e intención comunicativa
export function genOnomatopeyasIntencion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '💥 ¿Qué función tienen las onomatopeyas en un cómic o relato?', ['Imitar sonidos reales para hacerlo expresivo', 'Indicar el tiempo verbal', 'Nombrar lugares lejanos', 'Sustituir a todos los adjetivos'], '¡Exacto! "¡Pum!", "¡zas!" o "tic-tac" dan sonido a la escena.'),
      hueco(`${id}_p2`, 'practicar', '❓ Cuando alguien dice "¿Me pasas el pan?", su intención comunicativa es ______.', ['preguntar o pedir', 'dar una orden seca', 'expresar miedo', 'negar algo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada sonido con su onomatopeya:', ['Cristal roto ➔ ¡Crac!', 'Aplauso ➔ ¡Plas, plas!', 'Trueno fuerte ➔ ¡Bum!', 'Timbre de casa ➔ ¡Ring!'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📣 "¿Qué película tan divertida!", ¿qué intención expresa?', ['Sorpresa o admiración (exclamativa)', 'Duda'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con intención de mandato (exhortativa):', ['Recoge', 'tus', 'libros', 'ahora.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🐝 Completa la onomatopeya del vuelo de la abeja: "______."', ['Zzz', 'Toc-toc', 'Pío-pío', 'Gluglú'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🗣️ Si un hablante dice "Ojalá llueva mañana", ¿cuál es su intención?', ['Expresar un deseo', 'Dar una información objetiva', 'Hacer una pregunta', 'Dar una orden'], '¡Exacto! Es una oración desiderativa.'),
      clasifica(`${id}_p8`, 'practicar', '💧 ¿De qué onomatopeya viene el verbo "maullar"?', ['De miau', 'De guau'], '¡Correcto! Muchas palabras nacen de onomatopeyas, como "maullar" o "zumbar".'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['¡Pum!', 'sonó', 'el', 'globo', 'al', 'explotar.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración tiene intención informativa (enunciativa)?', ['El tren sale a las cinco.', '¡Qué frío hace hoy!', '¿Vienes al parque?', 'Cierra la ventana, por favor.'], '¡Campeón de la intención comunicativa!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué onomatopeya viste?', '¡SPLASH!', ['¡SPLASH!', '¡CRAC!', '¡RING!', '¡TIC-TAC!'], '¡Ojo veloz! Imita algo cayendo al agua.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "Quizá vayamos al cine" expresa:', ['Duda (dubitativa)', 'Orden (exhortativa)'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué verbo derivado de onomatopeya viste?', 'ZUMBAR', ['ZUMBAR', 'CORRER', 'SALTAR', 'LEER'], '¡Genial! Viene de zzz.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La oración "No toques el enchufe" tiene intención de ______.', ['prohibición u orden', 'deseo', 'alegría', 'duda'], '¡Bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Ojalá', 'ganemos', 'el', 'partido.'], '¡Muy bien! Intención de deseo.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada mensaje con su intención:', ['¿Qué hora es? ➔ Preguntar', '¡Qué alegría verte! ➔ Exclamar', 'Cierra la puerta. ➔ Ordenar', 'Hoy es lunes. ➔ Informar'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Tictac" da origen al verbo "tictaquear"?', ['Sí, proviene de un sonido', 'No, es un adverbio'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué onomatopeya de silencio viste?', '¡CHIST!', ['¡CHIST!', '¡BUM!', '¡ZAS!', '¡PUM!'], '¡Muy bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La oración "¿Quieres agua?" tiene intención ______.', ['interrogativa', 'enunciativa', 'desiderativa', 'exhortativa'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra nació de una onomatopeya?', ['cucú (cuco)', 'mesa', 'azul', 'piedra'], '¡Campeón expresivo!', 6000),
    ],
  };
}

// 8. 6ep_s2_sub2: Onomatopeyas e interjecciones
export function genOnomatopeyasInterjecciones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '😲 ¿Qué diferencia hay entre una onomatopeya y una interjección?', ['La onomatopeya imita sonidos; la interjección expresa emociones o llama', 'Son exactamente lo mismo', 'La interjección siempre es un verbo', 'La onomatopeya solo se usa en matemáticas'], '¡Exacto! "¡Pum!" imita un ruido y "¡Ay!" expresa dolor o sorpresa.'),
      hueco(`${id}_p2`, 'practicar', '🩹 Si te pinchas un dedo, dices la interjección ______.', ['¡Ay!', '¡Tic-tac!', '¡Ring!', '¡Guau!'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada expresión con su tipo:', ['¡Hola! ➔ Interjección (saludo)', '¡Pum! ➔ Onomatopeya (golpe)', '¡Ojalá! ➔ Interjección (deseo)', '¡Miau! ➔ Onomatopeya (animal)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👏 En "¡Bravo!", ¿qué clase de palabra tenemos?', ['Interjección propia', 'Onomatopeya'], '¡Correcto! Expresa alegría o aprobación.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con interjección:', ['¡Caramba!,', 'qué', 'alto', 'has', 'saltado.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🤫 Para pedir silencio usamos la interjección ______.', ['¡Chist!', '¡Hurra!', '¡Puf!', '¡Olé!'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🎉 ¿Qué interjección impropia viene de un sustantivo o verbo?', ['¡Cuidado!', '¡Ah!', '¡Eh!', '¡Uf!'], '¡Exacto! "¡Cuidado!", "¡Vaya!" o "¡Fuego!" son interjecciones impropias.'),
      clasifica(`${id}_p8`, 'practicar', '🚪 "¿Toc-toc!" es una interjección o una onomatopeya?', ['Onomatopeya', 'Interjección'], '¡Muy bien! Imita el golpe en la puerta.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['¡Uf!,', 'por', 'fin', 'llegamos', 'a', 'la', 'cima.'], '¡Excelente!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué signo suele acompañar a las interjecciones?', ['Signos de exclamación (¡ !)', 'Comillas siempre', 'Dos puntos siempre', 'Guion largo siempre'], '¡Campeón de la expresividad!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué interjección de asombro viste?', '¡CARAMBA!', ['¡CARAMBA!', '¡CRAC!', '¡ZUM!', '¡MU!'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿¡Ánimo!" es una interjección impropia?', ['Sí, proviene del sustantivo ánimo', 'No, es una onomatopeya'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué onomatopeya viste?', '¡ZAS!', ['¡ZAS!', '¡HOLA!', '¡BRAVO!', '¡AY!'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Para expresar asco o cansancio usamos ______.', ['¡Puf!', '¡Bravo!', '¡Hola!', '¡Venga!'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['¡Hurra!,', 'nuestro', 'equipo', 'ganó.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Une cada interjección con lo que expresa:', ['¡Ay! ➔ Dolor o susto', '¡Hurra! ➔ Alegría', '¡Eh! ➔ Llamada de atención', '¡Adiós! ➔ Despedida'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Las interjecciones cambian de género o número?', ['No, son palabras invariables', 'Sí, tienen plural siempre'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué interjección de saludo viste?', '¡SALUDOS!', ['¡SALUDOS!', '¡PLOF!', '¡CRIC!', '¡RING!'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El sonido de un reloj en texto es una ______.', ['onomatopeya', 'interjección', 'preposición', 'conjunción'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál es una interjección propia?', ['¡Oh!', '¡Silencio!', '¡Fuego!', '¡Socorro!'], '¡Campeón de interjecciones y onomatopeyas!', 6000),
    ],
  };
}

// 9. 5ep_s5_sub3: Onomatopeyas, interjecciones y adverbios
export function genOnomatopeyasInterjeccionesAdverbios(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔍 ¿Qué tienen en común las interjecciones y los adverbios?', ['Ambos son palabras invariables', 'Ambos tienen masculino y femenino', 'Ambos se conjugan en futuro', 'Ambos imitan sonidos'], '¡Exacto! Ni los adverbios ni las interjecciones tienen género ni número.'),
      hueco(`${id}_p2`, 'practicar', '⏱️ Completa con un adverbio de tiempo: "Llegaremos ______ al museo."', ['pronto', 'lejos', 'despacio', 'mucho'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su clase:', ['¡Ay! ➔ Interjección', 'Tic-tac ➔ Onomatopeya', 'Ayer ➔ Adverbio de tiempo', 'Aquí ➔ Adverbio de lugar'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '💥 "¿¡Puf!" qué tipo de palabra es?', ['Interjección (expresa cansancio o alivio)', 'Adverbio de lugar'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con interjección y adverbio:', ['¡Vaya!,', 'llegaste', 'muy', 'temprano', 'hoy.'], '¡Genial! "Muy" y "temprano" y "hoy" son adverbios.'),
      hueco(`${id}_p6`, 'practicar', '🐶 Completa con la onomatopeya correcta: "El pato hace ______."', ['cua-cua', 'miau', 'beee', 'muu'], '¡Perfecto!'),
      op(`${id}_p7`, 'practicar', '📍 ¿Cuál es un adverbio de lugar?', ['cerca', 'jamás', 'luego', 'despacio'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🔔 ¿"Din-don" es una onomatopeya?', ['Sí, imita el sonido de una campana', 'No, es un adverbio de modo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Camina', 'despacio', 'por', 'allí.'], '¡Excelente! "Despacio" (modo) y "allí" (lugar).'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra es un adverbio de modo?', ['bien', 'ayer', 'encima', 'quizá'], '¡Campeón de palabras invariables!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué clase de palabra viste?', 'TAMBIÉN', ['Adverbio de afirmación', 'Onomatopeya', 'Interjección', 'Sustantivo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿¡Bravo!" es una interjección?', ['Sí, expresa entusiasmo', 'No, es un adverbio de cantidad'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué onomatopeya viste?', '¡PLAS!', ['¡PLAS!', '¡AY!', '¡EH!', '¡OH!'], '¡Bien! Imita una palmada o golpe.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El adverbio "quizá" expresa ______.', ['duda', 'lugar', 'cantidad', 'negación'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['¡Cuidado!,', 'el', 'suelo', 'resbala', 'mucho.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Clasifica rápido cada ejemplo:', ['Bastante ➔ Adverbio de cantidad', '¡Socorro! ➔ Interjección', '¡Chof! ➔ Onomatopeya', 'Nunca ➔ Adverbio de negación'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los adverbios acabados en -mente son de modo?', ['Sí (rápidamente, suavemente)', 'No, son de lugar'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué adverbio de lugar viste?', 'DETRÁS', ['DETRÁS', 'MAÑANA', 'APENAS', 'JAMÁS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Para expresar dolor usamos la interjección ______.', ['¡Ay!', '¡Hola!', '¡Chist!', '¡Tic-tac!'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie tiene una interjección, una onomatopeya y un adverbio?', ['¡Hola!, miau, ayer', 'mesa, silla, cama', 'correr, saltar, reír', 'rojo, azul, verde'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 10. 2ep_s4_sub1, 3ep_s7_sub2, 6ep_s2_sub1: Palabras derivadas / primitivas
export function genPalabrasDerivadas(id: string, nivel: 2 | 3 | 6): PackActividades {
  const es2do = nivel === 2;
  const es6to = nivel === 6;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🌱 ¿Qué es una palabra primitiva?', ['Una palabra que no procede de otra', 'Una palabra muy larga siempre', 'Una palabra inventada ayer', 'Un verbo en futuro'], '¡Exacto! Por ejemplo, "pan", "flor" o "mar" son primitivas.'),
      hueco(`${id}_p2`, 'practicar', '🥖 Completa con una palabra derivada de "pan": "Compramos la barra en la ______."', ['panadería', 'zapatería', 'librería', 'floristería'], '¡Muy bien! De "pan" nacen panadero y panadería.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra primitiva con su derivada:', ['Flor ➔ Floristería', 'Libro ➔ Librería', 'Zapato ➔ Zapatero', 'Mar ➔ Marinero'], '¡Estupendo!'),
      clasifica(`${id}_p4`, 'practicar', '🌳 ¿De qué palabra primitiva viene "arboleda"?', ['árbol', 'hoja'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con una palabra derivada:', [es6to ? 'La' : 'El', es6to ? 'desesperanza' : 'jardinero', es6to ? 'se' : 'riega', es6to ? 'transformó' : 'las', es6to ? 'en' : 'flores', es6to ? 'ilusión.' : 'rojas.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🐟 La tienda donde venden pescado es la ______.', ['pescadería', 'carnicería', 'frutería', 'papelería'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', es6to ? '🧬 ¿Qué parte comparten todas las palabras de una familia léxica?' : '🧬 ¿Cómo se forma una palabra derivada?', es6to ? ['La raíz o lexema', 'El mismo número de sílabas', 'La misma letra final', 'Ninguna letra'] : ['Añadiendo prefijos o sufijos a una primitiva', 'Quitando todas las vocales', 'Cambiando el género solamente', 'Escribiéndola en mayúsculas'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🍋 ¿"Limonada" es una palabra derivada de "limón"?', ['Sí, lleva el sufijo -ada', 'No, es primitiva'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las piezas de la familia de "sol":', ['sol,', 'soleado,', 'solar,', 'parasol'], '¡Genial! Todas comparten la raíz sol.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es la palabra primitiva de esta familia?', ['camino', 'caminante', 'caminata', 'encaminar'], '¡Campeón de las palabras derivadas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige la palabra derivada de "carta":', 'CARTERO', ['CARTERO', 'MESA', 'LIBRO', 'PERRO'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', es2do ? '⏱️ ¿"Frutería" viene de "fruta"?' : '⏱️ ¿"Submarino" es una palabra derivada?', ['Sí, lleva el prefijo sub- y sufijo -ino', 'No, es una palabra simple'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra primitiva viste?', 'RELOJ', ['RELOJ', 'TIEMPO', 'HORA', 'MINUTO'], '¡Bien! De reloj vienen relojero y relojería.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La persona que arregla relojes es el ______.', ['relojero', 'panadero', 'zapatero', 'cocinero'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['De', 'mar', 'nace', 'marino.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja primitiva y derivada:', ['Carne ➔ Carnicería', 'Papel ➔ Papelería', 'Helado ➔ Heladería', 'Pastel ➔ Pastelería'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Prehistoria" es derivada de "historia"?', ['Sí, añade el prefijo pre-', 'No, son familias distintas'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra derivada de "flor" viste?', 'FLORERO', ['FLORERO', 'MACETA', 'TIERRA', 'AGUA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La palabra primitiva de "soleado" es ______.', ['sol', 'luna', 'cielo', 'calor'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra NO pertenece a la familia de "tierra"?', ['tijera', 'terreno', 'terrestre', 'enterrar'], '¡Campeón de derivadas y primitivas!', 6000),
    ],
  };
}

// 11. 5ep_s2_sub1: Palabras derivadas y primitivas. Lenguas de España
export function genDerivadasYLenguasEspana(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🗺️ ¿Cuál es la lengua oficial común en toda España?', ['El castellano o español', 'Solo el gallego', 'Solo el catalán', 'Solo el euskera'], '¡Exacto! El castellano es oficial en todo el país junto con las lenguas cooficiales.'),
      hueco(`${id}_p2`, 'practicar', '🌱 Una palabra que no procede de ninguna otra se llama ______.', ['primitiva', 'derivada', 'compuesta', 'esdrújula'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada lengua de España con su territorio:', ['Catalán ➔ Cataluña e Islas Baleares', 'Gallego ➔ Galicia', 'Euskera ➔ País Vasco y Navarra', 'Valenciano ➔ Comunidad Valenciana'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🥖 ¿"Panadero" es primitiva o derivada?', ['Derivada (viene de pan)', 'Primitiva'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase sobre nuestras lenguas:', ['En', 'España', 'conviven', 'varias', 'lenguas.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏔️ La única lengua de España que NO procede del latín es el ______.', ['euskera', 'gallego', 'catalán', 'castellano'], '¡Muy bien! El euskera es una lengua prerromana muy antigua.'),
      op(`${id}_p7`, 'practicar', '🌿 ¿De qué palabra primitiva deriva "deshojar"?', ['hoja', 'ojo', 'agua', 'tierra'], '¡Exacto! Lleva el prefijo des- y el sufijo -ar.'),
      clasifica(`${id}_p8`, 'practicar', '📚 ¿El catalán, el gallego y el castellano vienen del latín?', ['Sí, son lenguas románicas', 'No, vienen del inglés'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena de primitiva a derivadas:', ['mar,', 'marino,', 'submarino,', 'marinero'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra es primitiva?', ['luz', 'luminoso', 'iluminar', 'deslumbrar'], '¡Campeón de léxico y lenguas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿En qué comunidad se habla la lengua que viste?', 'GALLEGO', ['Galicia', 'Andalucía', 'Murcia', 'Extremadura'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Desordenado" es una palabra derivada?', ['Sí, viene de orden', 'No, es primitiva'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿De qué lengua prerromana viste el nombre?', 'EUSKERA', ['EUSKERA', 'CATALÁN', 'GALLEGO', 'CASTELLANO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La palabra primitiva de "terrestre" es ______.', ['tierra', 'mar', 'aire', 'fuego'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'euskera', 'no', 'viene', 'del', 'latín.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja palabra primitiva y derivada:', ['Sal ➔ Salero', 'Hierro ➔ Herrería', 'Puerta ➔ Portero', 'Sombra ➔ Sombrero'], '¡Impecable!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Todas las lenguas de España merecen respeto y cuidado?', ['Sí, son un patrimonio cultural', 'No, solo una'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra derivada viste?', 'FLORISTA', ['FLORISTA', 'FLOR', 'ÁRBOL', 'HOJA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ De "agua" deriva ______.', ['paraguas', 'fuego', 'viento', 'arena'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué lista muestra SOLO lenguas oficiales o cooficiales de España?', ['castellano, gallego, catalán, euskera', 'inglés, francés, alemán', 'italiano, portugués, griego', 'latín, griego, árabe'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 12. 2ep_s4_sub2 & 3ep_s4_sub1: Diminutivos ONLY
export function genDiminutivos(id: string, nivel: 2 | 3): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐥 ¿Para qué usamos los diminutivos?', ['Para expresar tamaño pequeño o cariño', 'Para indicar tamaño enorme', 'Para indicar el pasado', 'Para hacer preguntas'], '¡Exacto! Por ejemplo, "casita" o "perrito".'),
      hueco(`${id}_p2`, 'practicar', '🐕 Completa el diminutivo de "perro": "Un ______ pequeño."', ['perrito', 'perrazo', 'perrón', 'perrote'], '¡Muy bien! Usamos -ito/-ita.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su diminutivo:', ['Casa ➔ Casita', 'Árbol ➔ Arbolito', 'Mesa ➔ Mesita', 'Flor ➔ Florecilla'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🍒 ¿Cuál de estas palabras es un diminutivo?', ['sillita', 'sillón'], '¡Correcto! Sillita es pequeña; sillón es aumentativo.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un diminutivo:', ['El', 'gatito', 'bebe', 'leche', 'tibia.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '📚 Un libro pequeño es un ______.', ['librito', 'librazo', 'librón', 'libraco'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✨ ¿Qué terminaciones forman diminutivos?', ['-ito, -ita, -illo, -illa', '-ón, -ona, -azo', '-ero, -ería', '-ando, -iendo'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🐭 ¿"Ratoncito" expresa tamaño pequeño?', ['Sí, es diminutivo de ratón', 'No, es aumentativo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena la frase con diminutivos:', ['Tengo', 'una', 'cajita', 'de', 'colores.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es el diminutivo correcto de "luz"?', ['lucecita', 'luzazo', 'luzón', 'luzote'], '¡Campeón de los diminutivos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué diminutivo viste?', 'BARQUITO', ['BARQUITO', 'BARCAZO', 'BARCO', 'NAVE'], '¡Ojo veloz! Barquito viene de barco.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Pajarillo" es un diminutivo?', ['Sí, acaba en -illo', 'No, es un verbo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué diminutivo de fruta viste?', 'MANZANITA', ['MANZANITA', 'MANZANÓN', 'PERA', 'UVA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El diminutivo de "ventana" es ______.', ['ventanilla', 'ventanón', 'ventanaza', 'ventanote'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', [nivel === 3 ? 'Mi' : 'La', 'abuelita', 'cocina', 'galletas.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido con su diminutivo:', ['Camión ➔ Camioncito', 'Sol ➔ Solecito', 'Nube ➔ Nubecilla', 'Estrella ➔ Estrellita'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los diminutivos sirven también para mostrar cariño?', ['Sí (ej. abuelita, hermanito)', 'No, nunca'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué diminutivo viste?', 'ZAPATILLA', ['ZAPATILLA', 'ZAPATO', 'ZAPATAZO', 'BOTA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un corazón pequeño es un ______.', ['corazoncito', 'corazonazo', 'corazón', 'latido'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo tiene SOLO diminutivos?', ['mesita, florcita, campanilla', 'casita, perrazo, árbol', 'cochecito, librote, casa', 'niño, mesón, puerta'], '¡Campeón absoluto de diminutivos!', 6000),
    ],
  };
}

// 13. 2ep_s5_sub1 & 3ep_s5_sub3: Aumentativos ONLY
export function genAumentativos(id: string, nivel: 2 | 3): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🐘 ¿Para qué sirven los aumentativos?', ['Para expresar gran tamaño o intensidad', 'Para expresar tamaño diminuto', 'Para escribir fechas', 'Para hacer preguntas'], '¡Exacto! Por ejemplo, "casona" o "perrazo".'),
      hueco(`${id}_p2`, 'practicar', '⚽ Un gol muy grande o espectacular es un ______.', ['golazo', 'golito', 'golillo', 'golecito'], '¡Muy bien! Usamos -azo.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su aumentativo:', ['Casa ➔ Casona', 'Perro ➔ Perrazo', 'Libro ➔ Librote', 'Silla ➔ Sillón'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '✋ Una mano muy grande es:', ['manaza', 'manita'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un aumentativo:', ['Vimos', 'un', 'barcazo', 'en', 'el', 'puerto.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '📦 Una caja enorme es una ______.', ['cajaza', 'cajita', 'cajilla', 'cajecita'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✨ ¿Qué terminaciones forman aumentativos?', ['-ón, -ona, -azo, -aza, -ote, -ota', '-ito, -ita, -illo', '-mente', '-ería'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🐶 ¿"Perrazo" es un aumentativo?', ['Sí, indica un perro grande', 'No, es un diminutivo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', [nivel === 3 ? 'Aquella' : 'Esa', 'casona', 'tiene', 'muchas', 'ventanas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es un aumentativo de "amigo"?', ['amigazo', 'amiguito', 'amistad', 'amigable'], '¡Campeón de los aumentativos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué aumentativo viste?', 'COCHAZO', ['COCHAZO', 'COCHECITO', 'COCHE', 'RUEDA'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Ojazos" expresa ojos muy grandes o bonitos?', ['Sí, es un aumentativo', 'No, es diminutivo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué aumentativo viste?', 'LIBROTE', ['LIBROTE', 'LIBRITO', 'LIBRO', 'HOJA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Una puerta enorme es una ______.', ['portaza', 'puertita', 'puertecilla', 'portería'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Qué', 'bocatazo', 'tan', 'grande', 'comió.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido con su aumentativo:', ['Sol ➔ Solazo', 'Plato ➔ Platazo', 'Cabeza ➔ Cabezón', 'Nube ➔ Nubarrón'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Cucharón" es un aumentativo de "cuchara"?', ['Sí, es una cuchara grande', 'No, es diminutivo'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué aumentativo viste?', 'MALETÓN', ['MALETÓN', 'MALETITA', 'MALETA', 'BOLSA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un animal grande puede llamarse ______.', ['animalote', 'animalito', 'animalillo', 'animalejo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué lista tiene SOLO aumentativos?', ['casona, golazo, librote', 'mesita, perrazo, silla', 'casita, librito, florecita', 'camión, balón, corazón'], '¡Campeón absoluto de aumentativos!', 6000),
    ],
  };
}

// 14. 5ep_s3_sub1 & 6ep_s3_sub1: Diminutivos y aumentativos
export function genDiminutivosYAumentativos(id: string, nivel: 5 | 6): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '📏 ¿Qué son los sufijos apreciativos como los diminutivos y aumentativos?', ['Sufijos que indican tamaño, cariño o admiración', 'Prefijos que niegan el verbo', 'Artículos que acompañan al nombre', 'Signos de puntuación'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🌧️ Un nubarrón es un ______ de "nube".', ['aumentativo', 'diminutivo', 'antónimo', 'prefijo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su valor:', ['Florecilla ➔ Diminutivo', 'Golazo ➔ Aumentativo', 'Pajarito ➔ Diminutivo', 'Portón ➔ Aumentativo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '❤️ En "Mi abuelita hace tartas", ¿qué matiz aporta "-ita"?', ['Cariño o afecto', 'Desprecio'], '¡Correcto! No siempre indica tamaño pequeño, a veces expresa afecto.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con ambos recursos:', ['El', 'perrito', 'ladró', 'al', 'osote.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏙️ Un coche muy grande y espectacular es un ______.', ['cochazo', 'cochecito', 'cochecillo', 'cochero'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', nivel === 6 ? '⚠️ ¿Qué palabra termina en -ón pero NO es aumentativo?' : '⚠️ ¿Qué palabra termina en -illo pero ya es un objeto distinto?', nivel === 6 ? ['ratón', 'casona', 'grandote', 'portazo'] : ['bocadillo', 'perrito', 'librito', 'mesita'], '¡Exacto! Algunas palabras acabadas en -ón o -illo se han lexicalizado.'),
      clasifica(`${id}_p8`, 'practicar', '🚪 "¿Portazo" lleva tilde o no?', ['No lleva tilde (llana acabada en vocal)', 'Sí lleva tilde'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Los', 'sufijos', 'apreciativos', 'aportan', 'matices.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja reúne un diminutivo y un aumentativo de "casa"?', ['casita y casona', 'casero y caserío', 'hogar y vivienda', 'piso y chalet'], '¡Campeón de diminutivos y aumentativos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', 'NUBARRÓN', ['Aumentativo de nube', 'Diminutivo de nube', 'Sinónimo de sol', 'Verbo'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Lucecita" es el diminutivo de "luz"?', ['Sí, cambia z por c ante e', 'No, es aumentativo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la palabra vista:', 'PECECILLO', ['Diminutivo de pez', 'Aumentativo de pez', 'Antónimo de pez', 'Prefijo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El aumentativo de "grande" usado con afecto o sorpresa es ______.', ['grandote', 'grandecito', 'enorme', 'pequeñito'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Un', 'ratoncito', 'miraba', 'un', 'quesote.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su clase:', ['Café ➔ Cafelito (diminutivo)', 'Amigo ➔ Amigazo (aumentativo)', 'Piedra ➔ Piedrecita (diminutivo)', 'Susto ➔ Sustazo (aumentativo)'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Tazón" es un aumentativo de "taza"?', ['Sí, es una taza grande', 'No, es diminutivo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué diminutivo afectivo viste?', 'HERMANITA', ['HERMANITA', 'HERMANA', 'PRIMA', 'AMIGA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un hombre muy grande en cuento clásico es un ______.', ['hombrón', 'hombrecito', 'muchachito', 'niñito'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja NO es diminutivo + aumentativo?', ['libro y librería', 'mesa y mesita / mesón', 'perro y perrito / perrazo', 'mano y manita / manaza'], '¡Campeón de sufijos apreciativos!', 6000),
    ],
  };
}

// 15. 3ep_s6_sub2: Prefijos in- y des-
export function genPrefijosInDes(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔄 ¿Qué significan los prefijos in- y des- delante de una palabra?', ['Indican lo contrario o negación', 'Indican tamaño muy grande', 'Indican lugar lejano', 'Indican pasado'], '¡Exacto! "Posible" -> "imposible"; "hacer" -> "deshacer".'),
      hueco(`${id}_p2`, 'practicar', '🧥 Antes de dormir debemos ______ los zapatos.', ['desatar', 'inatar', 'reatar', 'subatar'], '¡Muy bien! Des- indica quitar o hacer lo contrario.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su contrario usando prefijos:', ['Posible ➔ Imposible', 'Ordenar ➔ Desordenar', 'Capaz ➔ Incapaz', 'Hacer ➔ Deshacer'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '📏 Delante de P y B, ¿en qué se transforma el prefijo in-?', ['En im- (imposible, imborrable)', 'Se queda in-'], '¡Correcto! Regla de la m antes de p y b.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con un prefijo:', ['Es', 'imposible', 'tocar', 'las', 'nubes.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🛏️ Por la mañana debemos ______ la cama o arreglarla (lo contrario de deshacer).', ['hacer', 'deshacer', 'inhacer', 'rehacer'], '¡Muy bien! Y si la desarreglamos es deshacer.'),
      op(`${id}_p7`, 'practicar', '🤫 ¿Cuál es el contrario de "cómodo" con prefijo?', ['incómodo', 'descómodo', 'recómodo', 'precómodo'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🧩 ¿Dónde se colocan los prefijos?', ['Delante de la palabra', 'Detrás de la palabra'], '¡Muy bien! Pre- significa antes.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Vamos', 'a', 'desenvolver', 'el', 'regalo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra empieza por el prefijo i- (variante de in-)?', ['ilegal', 'iluminar', 'isla', 'iglesia'], '¡Campeón de los prefijos in- y des-!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra con prefijo des- viste?', 'DESCONECTAR', ['DESCONECTAR', 'CONECTAR', 'ENCHUFAR', 'UNIR'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Paciente" forma su contrario con im- (impaciente)?', ['Sí, porque empieza por P', 'No, lleva in-'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra con prefijo in- viste?', 'INVISIBLE', ['INVISIBLE', 'VISIBLE', 'CLARO', 'BRILLANTE'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Lo contrario de "peinar" con prefijo es ______.', ['despeinar', 'inpeinar', 'impeinar', 'repeinar'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Un', 'dibujo', 'imborrable', 'dura', 'mucho.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido con su prefijo:', ['Justo ➔ Injusto', 'Atar ➔ Desatar', 'Borrable ➔ Imborrable', 'Lógico ➔ Ilógico'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ En "desaparecer", ¿el prefijo es des-?', ['Sí, significa dejar de aparecer', 'No, es in-'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué contrario de "feliz" viste?', 'INFELIZ', ['INFELIZ', 'ALEGRE', 'CONTENTO', 'RISUEÑO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Lo contrario de "abrochar" es ______.', ['desabrochar', 'inabrochar', 'reabrochar', 'subabrochar'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿En qué palabra el grupo "in-" NO es un prefijo de negación?', ['invierno', 'injusto', 'incómodo', 'incompleto'], '¡Campeón de prefijos!', 6000),
    ],
  };
}

// 16. 4ep_s8_sub2 & 6ep_s1_sub1: Prefijos y sufijos
export function genPrefijosYSufijos(id: string, nivel: 4 | 6): PackActividades {
  const es6to = nivel === 6;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧩 ¿Dónde se añaden los prefijos y los sufijos?', ['Prefijos delante de la raíz; sufijos detrás', 'Ambos siempre delante', 'Ambos siempre detrás', 'En medio del texto'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🔁 El prefijo que significa "volver a hacer" (como en rehacer) es ______.', ['re-', 'des-', 'sub-', 'anti-'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada prefijo con su significado:', ['Pre- ➔ Antes de', 'Sub- ➔ Debajo de', 'Re- ➔ Volver a', 'Des- ➔ Lo contrario'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', es6to ? '🔬 En "telefonía", "-ía" es un:' : '🥖 En "panadero", "-ero" es un:', ['Sufijo', 'Prefijo'], '¡Correcto! Va detrás de la raíz.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con palabras con prefijos:', ['El', 'submarino', 'exploró', 'el', 'fondo', 'marino.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🩺 La profesión que cuida los dientes se forma con el sufijo -ista: ______.', ['dentista', 'dentazo', 'dentería', 'subdiente'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', es6to ? '🛡️ ¿Qué significa el prefijo "anti-" en "antiniebla"?' : '🛡️ ¿Qué palabra lleva el prefijo "pre-" (antes)?', es6to ? ['Contra o protección frente a', 'Debajo de', 'Muy pequeño', 'Repetido dos veces'] : ['prehistoria', 'historia', 'historiador', 'histórico'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🏃 Los sufijos como "-ble" o "-oso" suelen formar:', ['Adjetivos (amable, cariñoso)', 'Preposiciones'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las partes de "desordenado":', ['des-', 'orden-', 'ado'], '¡Estupendo! Prefijo + raíz + sufijo.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué palabra tiene a la vez prefijo y sufijo?', ['submarino', 'mar', 'marinero', 'subsuelo'], '¡Campeón de prefijos y sufijos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Identifica el prefijo de la palabra vista:', 'PREHISTORIA', ['pre-', '-ria', 'his-', 'to-'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Multicolor" lleva un prefijo que significa muchos?', ['Sí, multi- significa muchos', 'No, lleva un sufijo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Identifica el sufijo de profesión visto:', 'VIOLINISTA', ['-ista', 'vio-', '-lin', 'uni-'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La cualidad de ser amable se llama ______.', ['amabilidad', 'amablero', 'amableza', 'desamable'], '¡Muy bien! El sufijo -idad forma sustantivos abstractos.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Releer', 'un', 'cuento', 'nos', 'ayuda.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada sufijo con su uso:', ['-ero / -ista ➔ Profesiones', '-ería ➔ Lugares o tiendas', '-ito / -illo ➔ Diminutivos', '-azo / -ón ➔ Aumentativos'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Imposible" lleva prefijo im-?', ['Sí, delante de P usamos im-', 'No, lleva sufijo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con prefijo "bi-" (dos) viste?', 'BICICLETA', ['BICICLETA', 'PATINETE', 'TREN', 'BARCO'], '¡Bien! Dos ruedas.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Un tren que va por debajo de tierra es ______.', ['subterráneo', 'prehistórico', 'extraterrestre', 'sobrehumano'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué sufijo forma sustantivos abstractos como "belleza" o "tristeza"?', ['-eza', '-ero', '-azo', '-ito'], '¡Campeón de morfología!', 6000),
    ],
  };
}

// 17. 5ep_s3_sub3: Prefijos y sufijos. Palabras homófonas
export function genPrefijosSufijosHomofonas(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👂 ¿Qué son las palabras homófonas?', ['Palabras que suenan igual, pero se escriben distinto y significan distinto', 'Palabras sinónimas', 'Palabras que empiezan por prefijo', 'Palabras de una sola letra'], '¡Exacto! Como "hola" (saludo) y "ola" (del mar).'),
      hueco(`${id}_p2`, 'practicar', '🌊 Completa con la palabra homófona correcta: "Una gran ______ llegó a la playa."', ['ola', 'hola', 'hoya', 'olla'], '¡Muy bien! La ola del mar va sin h.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra homófona con su significado:', ['Vaca ➔ Animal de granja', 'Baca ➔ Portaequipajes del coche', 'Vello ➔ Pelo corto y suave', 'Bello ➔ Hermoso'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🧩 En "reconstruir", ¿qué elemento aparece delante de "construir"?', ['El prefijo re- (volver a)', 'Un sufijo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con dos homófonas:', ['¡Hola!,', 'mira', 'esa', 'ola', 'gigante.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🍲 Preparamos la sopa dentro de la ______.', ['olla', 'hoya', 'hola', 'ola'], '¡Muy bien! Olla con ll.'),
      op(`${id}_p7`, 'practicar', '🌾 ¿Cuál es el significado de "hierba"?', ['Planta pequeña del campo', 'Del verbo hervir el agua', 'Un instrumento musical', 'Un prefijo'], '¡Exacto! Y "hierva" con v es del verbo hervir.'),
      clasifica(`${id}_p8`, 'practicar', '🔬 En "pianista", "-ista" es un:', ['Sufijo', 'Prefijo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Tubo', 'con', 'b', 'es', 'cilindro', 'hueco.'], '¡Estupendo! Y "tuvo" con v es del verbo tener.'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja forma palabras homófonas?', ['botar y votar', 'casa y hogar', 'alto y bajo', 'coche y autobús'], '¡Campeón de afijos y homófonas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el significado de la homófona que viste:', 'VOTAR', ['Elegir en unas elecciones', 'Dar saltos la pelota', 'Cocinar pan', 'Abrir una puerta'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Subdirector" lleva el prefijo sub-?', ['Sí, significa por debajo del director', 'No, lleva sufijo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la pista de la homófona vista:', 'TUVO', ['Del verbo tener', 'Pieza cilíndrica', 'Prefijo', 'Animal'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Debemos ______ la ropa con agua tibia (verbo hervir): que ______ pronto.', ['hierva', 'hierba', 'erva', 'hierba seca'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'palabras', 'homófonas', 'suenan', 'igual.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido:', ['Hojear ➔ Pasar páginas', 'Ojear ➔ Mirar por encima', 'Sub- ➔ Prefijo (debajo)', '-ería ➔ Sufijo (tienda)'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Halla" con ll viene del verbo hallar (encontrar)?', ['Sí, hallar = encontrar', 'No, es un árbol'], '¡Exacto! Haya (árbol/verbo haber) va con y.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con prefijo y sufijo viste?', 'DESAGRADABLE', ['DESAGRADABLE', 'AGRADAR', 'GRATO', 'BIEN'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Guardamos la maleta en la ______ del coche.', ['baca', 'vaca', 'bota', 'vota'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Cuál es la pareja homófona correcta para "hacer silencio / caerse"?', ['calló y cayó', 'bello y hermoso', 'subir y bajar', 'pan y panadero'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 18. 2ep_s7_sub1: Familias de palabras y campos semánticos
export function genFamiliasYCamposSemanticos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '👨‍👩‍👧 ¿Qué comparten todas las palabras de una familia de palabras?', ['La misma raíz o palabra base', 'El mismo color', 'El mismo número de letras', 'Solo la última letra'], '¡Exacto! Como "mar", "marinero" y "marea".'),
      hueco(`${id}_p2`, 'practicar', '🍎 Pera, manzana, plátano y fresa forman el campo semántico de las ______.', ['frutas', 'herramientas', 'profesiones', 'prendas'], '¡Muy bien! Un campo semántico agrupa palabras por su tema.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su grupo:', ['Mar, marea, marino ➔ Familia de palabras', 'Lunes, martes, miércoles ➔ Campo semántico (días)', 'Pan, panadero, panadería ➔ Familia de palabras', 'Rojo, azul, verde ➔ Campo semántico (colores)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👟 ¿Qué palabra pertenece al campo semántico de "ropa"?', ['camiseta', 'tenedor'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estas palabras de la familia de "flor":', ['flor,', 'florero,', 'florista,', 'florecer'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎸 Violín, flauta y tambor son del campo semántico de los ______.', ['instrumentos', 'animales', 'muebles', 'vehículos'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '📚 ¿Cuál NO pertenece a la familia de palabras de "libro"?', ['libélula', 'librería', 'librero', 'librito'], '¡Exacto! Libélula no tiene relación con libro.'),
      clasifica(`${id}_p8`, 'practicar', '🐶 "Perro, gato, león, cebra" forman un:', ['Campo semántico (animales)', 'Familia de palabras'], '¡Muy bien! No comparten raíz, pero sí tema.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena los meses del campo semántico:', ['enero,', 'febrero,', 'marzo,', 'abril'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué grupo es una familia de palabras?', ['zapato, zapatero, zapatería', 'zapato, bota, sandalia', 'mesa, silla, cama', 'coche, tren, avión'], '¡Campeón de familias y campos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el campo semántico de la palabra vista:', 'MARTILLO', ['Herramientas', 'Frutas', 'Colores', 'Deportes'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Soleado, solar y parasol" son familia de palabras?', ['Sí, comparten la raíz sol', 'No, solo riman'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿De qué familia es la palabra vista?', 'FRUTERÍA', ['De fruta', 'De flor', 'De frío', 'De fuente'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Lápiz, goma y sacapuntas pertenecen al campo semántico del ______ escolar.', ['material', 'alimento', 'paisaje', 'transporte'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'estaciones', 'son', 'cuatro.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su campo semántico:', ['Tenis ➔ Deportes', 'Autobús ➔ Transportes', 'Armario ➔ Muebles', 'Margarita ➔ Flores'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Pastel, pastelero, pastelería" es familia de palabras?', ['Sí, vienen de pastel', 'No, es campo semántico'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra de la familia de "camino" viste?', 'CAMINANTE', ['CAMINANTE', 'CORREDOR', 'VIAJERO', 'PASEO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Cuchara, tenedor y cuchillo son ______ de cocina.', ['cubiertos', 'muebles', 'juguetes', 'flores'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra intrusa NO encaja en el campo semántico de "vehículos"?', ['semáforo', 'bicicleta', 'camión', 'barco'], '¡Campeón de 2º!', 6000),
    ],
  };
}

// 19. 2ep_s7_sub2 & 5ep_s2_sub2: Palabras compuestas / simples y compuestas
export function genPalabrasCompuestas(id: string, nivel: 2 | 5): PackActividades {
  const es5to = nivel === 5;
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🧩 ¿Cómo se forma una palabra compuesta?', ['Uniendo dos o más palabras simples', 'Añadiendo solo una letra al final', 'Quitando todas las consonantes', 'Escribiendo una palabra al revés'], '¡Exacto! Por ejemplo: saca + corchos = sacacorchos.'),
      hueco(`${id}_p2`, 'practicar', '🌂 Para protegernos de la lluvia unimos "para" + "aguas" = ______.', ['paraguas', 'pararrayos', 'parabrisas', 'paracaídas'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une las dos palabras para formar una compuesta:', ['Abre + latas ➔ Abrelatas', 'Saca + puntas ➔ Sacapuntas', 'Lava + platos ➔ Lavaplatos', 'Pinta + labios ➔ Pintalabios'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎈 ¿"Cumpleaños" es una palabra simple o compuesta?', ['Compuesta (cumple + años)', 'Simple'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración con una palabra compuesta:', ['El', 'baloncesto', 'es', 'muy', 'divertido.'], '¡Perfecto! Balón + cesto = baloncesto.'),
      hueco(`${id}_p6`, 'practicar', '🕷️ La red que teje la araña es una ______.', ['telaraña', 'telapiel', 'telemanta', 'telacuerda'], '¡Muy bien! Tela + araña = telaraña.'),
      op(`${id}_p7`, 'practicar', es5to ? '☀️ ¿Qué palabra compuesta lleva tilde por ser esdrújula al unirse?' : '🌻 ¿Qué flor sigue la luz del sol?', es5to ? ['espantapájaros', 'paraguas', 'mediodía', 'giraviento'] : ['girasol', 'margarita', 'tulipán', 'clavel'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🌙 ¿"Sol" es una palabra simple?', ['Sí, está formada por una sola palabra', 'No, es compuesta'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las piezas de estas compuestas:', ['corta', '+', 'uñas', '=', 'cortauñas'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estas palabras es compuesta?', ['mediodía', 'mañana', 'tarde', 'noche'], '¡Campeón de palabras compuestas!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué palabra compuesta viste?', 'SACAPUNTAS', ['SACAPUNTAS', 'LÁPIZ', 'GOMA', 'REGLA'], '¡Ojo veloz! Saca + puntas.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Rompecabezas" es una palabra compuesta?', ['Sí, rompe + cabezas', 'No, es simple'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra simple viste?', 'VENTANA', ['VENTANA', 'PARAGUAS', 'GIRASOL', 'SALVAVIDAS'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El pájaro que da golpes en los troncos es el ______.', ['pájaro carpintero', 'picapiedra', 'picaflor', 'saltamontes'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Un', 'saltamontes', 'verde', 'brinca', 'alto.'], '¡Genial! Salta + montes = saltamontes.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido:', ['Ciempiés ➔ Cien + pies', 'Agridulce ➔ Agrio + dulce', 'Pelirrojo ➔ Pelo + rojo', 'Pasatiempo ➔ Pasa + tiempo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Videojuego" es una palabra compuesta?', ['Sí, vídeo + juego', 'No, es simple'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra compuesta viste?', 'BALONMANO', ['BALONMANO', 'TENIS', 'NATACIÓN', 'ATLETISMO'], '¡Bien! Balón + mano.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La unión de "medio" + "día" forma ______.', ['mediodía', 'medianoche', 'mañana', 'tardío'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie tiene SOLO palabras compuestas?', ['abrelatas, girasol, paraguas', 'sol, girasol, flor', 'casa, puerta, llave', 'mar, marinero, marea'], '¡Campeón de simples y compuestas!', 6000),
    ],
  };
}

// 20. 6ep_s2_sub3: Palabras simples, compuestas y emociones
export function genSimplesCompuestasEmociones(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '😊 ¿Qué expresa el vocabulario emocional?', ['Sentimientos y estados de ánimo', 'Solo objetos físicos', 'Números ordinales', 'Reglas de puntuación'], '¡Exacto! Palabras como "ilusión", "serenidad" o "empatía".'),
      hueco(`${id}_p2`, 'practicar', '🤝 Ponerse en el lugar de otra persona se llama ______.', ['empatía', 'apatía', 'prisa', 'pereza'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su estructura o emoción:', ['Agridulce ➔ Palabra compuesta', 'Alegría ➔ Emoción positiva', 'Nostalgia ➔ Emoción (añoranza)', 'Luz ➔ Palabra simple'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '❤️ ¿"Bienestar" es una palabra compuesta?', ['Sí (bien + estar)', 'No, es simple'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración sobre emociones:', ['La', 'empatía', 'mejora', 'nuestra', 'convivencia.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌤️ Después del susto, sentimos alivio y ______.', ['serenidad', 'pánico', 'ira', 'angustia'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '😔 ¿Qué emoción significa tristeza por recordar un momento pasado?', ['nostalgia', 'euforia', 'asombro', 'entusiasmo'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🧩 ¿"Malhumor" es una palabra compuesta?', ['Sí (mal + humor)', 'No, es simple'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Sentir', 'gratitud', 'nos', 'hace', 'felices.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es una palabra compuesta ligada al ánimo?', ['buenaventura', 'calma', 'miedo', 'gozo'], '¡Campeón de léxico y emociones!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige la definición de la emoción vista:', 'EUFORIA', ['Alegría muy intensa', 'Tristeza profunda', 'Miedo paralizante', 'Aburrimiento'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Boquiabierto" es palabra compuesta (boca + abierto)?', ['Sí, expresa asombro', 'No, es simple'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra compuesta viste?', 'SINRAZÓN', ['SINRAZÓN', 'CALMA', 'PAZ', 'AMOR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cuando algo supera nuestras expectativas sentimos ______.', ['entusiasmo', 'desgana', 'aburrimiento', 'rencor'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Expresar', 'las', 'emociones', 'da', 'calma.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada emoción con su significado:', ['Asombro ➔ Sorpresa grande', 'Ternura ➔ Cariño suave', 'Gratitud ➔ Agradecimiento', 'Inquietud ➔ Nerviosismo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Frustración" es sinónimo de satisfacción?', ['No, ocurre cuando algo no sale como esperabas', 'Sí, significan lo mismo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra simple viste?', 'TERNURA', ['TERNURA', 'BOQUIABIERTO', 'BIENESTAR', 'MALHUMOR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ La unión de "pasa" + "tiempo" forma ______.', ['pasatiempo', 'paseo', 'tiempo', 'pasado'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja junta una emoción y una palabra compuesta?', ['asombro y boquiabierto', 'mesa y silla', 'correr y saltar', 'lunes y martes'], '¡Campeón de 6º!', 6000),
    ],
  };
}

// 21. 3ep_s4_sub3: La comparación
export function genComparacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '✨ ¿Qué es una comparación o símil en literatura?', ['Relacionar dos cosas que se parecen usando "como" o "parece"', 'Contar sílabas de una palabra', 'Escribir en mayúsculas', 'Separar palabras con comas'], '¡Exacto! Ejemplo: "Tus dientes son blancos como perlas."'),
      hueco(`${id}_p2`, 'practicar', '🕊️ Completa la comparación: "Ligero ______ una pluma."', ['como', 'pero', 'aunque', 'porque'], '¡Muy bien! La palabra "como" une los dos elementos.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada cualidad con su comparación:', ['Blanco como ➔ la nieve', 'Rápido como ➔ un rayo', 'Dulce como ➔ la miel', 'Suave como ➔ el algodón'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '⭐ "¿Tus ojos brillan como estrellas" es una comparación?', ['Sí, compara ojos y estrellas con "como"', 'No, es un antónimo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta comparación poética:', ['El', 'mar', 'brilla', 'como', 'un', 'espejo.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🦁 Completa: "Es tan valiente ______ un león."', ['como', 'que', 'sin', 'para'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🌙 ¿Qué compara "La luna parece un queso redondo"?', ['La luna con un queso', 'El sol con la noche', 'El queso con la leche', 'El cielo con el mar'], '¡Exacto! "Parece" también sirve para comparar.'),
      clasifica(`${id}_p8`, 'practicar', '🐢 En "Lento como una tortuga", ¿qué rasgo se destaca?', ['La lentitud', 'La altura'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Su', 'risa', 'suena', 'como', 'música.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué oración contiene una comparación?', ['Sus mejillas están rojas como amapolas.', 'Las amapolas crecen en el campo.', 'Hoy compré flores rojas.', 'Me gusta mirar el jardín.'], '¡Campeón de la comparación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Completa la comparación que viste:', 'SUAVE COMO...', ['LA SEDA', 'UNA PIEDRA', 'UN MARTILLO', 'EL HIERRO'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Fuerte cual roble" es una comparación?', ['Sí, "cual" equivale a "como"', 'No, es una pregunta'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la imagen de la comparación vista:', 'ORO', ['Cabello dorado como el oro', 'Agua fría', 'Noche oscura', 'Viento fuerte'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ "Corre tan veloz ______ una gacela."', ['como', 'sobre', 'entre', 'hacia'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'nubes', 'parecen', 'copos', 'de', 'algodón.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido estas comparaciones:', ['Frío como ➔ el hielo', 'Negro como ➔ el carbón', 'Claro como ➔ el agua', 'Lento como ➔ un caracol'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿La comparación sirve para embellecer poemas y cuentos?', ['Sí, ayuda a imaginar mejor', 'No, solo sirve en listas'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué nexo comparativo viste?', 'PARECE', ['PARECE', 'PERO', 'DESDE', 'HASTA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Rojo como una ______."', ['fresa', 'nube', 'hoja', 'piedra'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabras suelen unir dos términos en una comparación?', ['como, parece, igual que', 'porque, aunque, sin', 'uno, dos, tres', 'ayer, hoy, mañana'], '¡Campeón literario!', 6000),
    ],
  };
}

// 22. 4ep_s4_sub1: La rima (asonante y consonante)
export function genRimaAsonanteConsonante(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎵 ¿Desde qué vocal se miran las letras para saber si dos versos riman?', ['Desde la última vocal acentuada (tónica)', 'Desde la primera letra del verso', 'Desde la segunda palabra', 'Solo en la última letra'], '¡Exacto!'),
      hueco(`${id}_p2`, 'practicar', '🎶 Cuando coinciden vocales Y consonantes al final del verso, la rima es ______.', ['consonante', 'asonante', 'libre', 'muda'], '¡Muy bien! Ejemplo: "campana" y "ventana" (-ana).'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada pareja con su tipo de rima:', ['Luna y cuna ➔ Rima consonante (-una)', 'Casa y rama ➔ Rima asonante (vocales a-a)', 'Sol y farol ➔ Rima consonante (-ol)', 'Viento y cielo ➔ Rima asonante (vocales e-o)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🌼 "Canción" y "corazón" coinciden en -ón. ¿Qué rima tienen?', ['Rima consonante', 'Rima asonante'], '¡Correcto! Coinciden vocales y consonante.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena estos versos que riman:', ['En', 'la', 'mañana', 'suena', 'la', 'campana.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🐝 Si solo coinciden las vocales desde la última tónica, la rima es ______.', ['asonante', 'consonante', 'musical', 'doble'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🌟 ¿Qué palabra tiene rima consonante con "estrella"?', ['botella', 'cielo', 'luna', 'noche'], '¡Exacto! Estrella y botella acaban igual (-ella).'),
      clasifica(`${id}_p8`, 'practicar', '👒 "Sombrero" y "camino" ¿riman?', ['No, sus vocales tónicas finales no coinciden', 'Sí, rima consonante'], '¡Muy bien! Sombr-ero (e-o) y cam-ino (i-o) no riman.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta pareja de palabras con rima asonante:', ['nube', 'y', 'dulce', 'riman', 'en', 'u-e.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja presenta rima asonante (solo vocales)?', ['pato y mano (a-o)', 'pato y gato (-ato)', 'flor y color (-or)', 'mesa y fresa (-esa)'], '¡Campeón de la rima!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige la rima consonante de la palabra vista:', 'VENTANA', ['CAMPANA', 'PUERTA', 'CASA', 'TEJADO'], '¡Ojo veloz! Acaban en -ana.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Camino" y "pino" tienen rima consonante?', ['Sí, coinciden en -ino', 'No, solo asonante'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la rima asonante (a-a) de la palabra vista:', 'CARTA', ['RAMA', 'SOBRE', 'BUZÓN', 'SELLO'], '¡Bien! Ambas tienen vocales a-a.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cada línea de un poema se llama ______.', ['verso', 'párrafo', 'capítulo', 'oración'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Un', 'conjunto', 'de', 'versos', 'es', 'una', 'estrofa.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido las rimas consonantes:', ['Espejo ➔ Conejo', 'Castillo ➔ Amarillo', 'Montaña ➔ Cabaña', 'Tesoro ➔ Oro'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Verde" y "celeste" tienen rima asonante (e-e)?', ['Sí, coinciden las vocales e-e', 'No riman'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué tipo de rima comparten "boca" y "rosa"?', 'BOCA / ROSA', ['Asonante (o-a)', 'Consonante', 'No riman', 'Esdrújula'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Canción" y "león" riman de forma ______.', ['consonante', 'asonante', 'nula', 'opuesta'], '¡Exacto! Acaban en -ón.', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja tiene rima consonante?', ['ratón y botón', 'ratón y calor', 'mesa y silla', 'árbol y río'], '¡Campeón de poesía!', 6000),
    ],
  };
}

// 23. 4ep_s4_sub3: Campo léxico y poesía
export function genCampoLexicoYPoesia(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎭 ¿Qué es un campo léxico?', ['Palabras de distinta clase relacionadas con un mismo tema', 'Solo verbos acabados en -ar', 'Palabras con igual significado', 'Palabras que empiezan por H'], '¡Exacto! En el campo léxico del colegio hay: alumno, estudiar, pizarra, enseñar.'),
      hueco(`${id}_p2`, 'practicar', '📚 Un grupo de versos en un poema forma una ______.', ['estrofa', 'novela', 'fábula', 'noticia'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada término poético o léxico con su ejemplo:', ['Estrofa ➔ Grupo de versos', 'Campo léxico (música) ➔ cantar, piano, melodía', 'Metáfora ➔ Tus ojos son dos soles', 'Personificación ➔ El viento canta alegre'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🎨 En el campo léxico de la pintura: "pincel, pintar, colorido". ¿Pueden ser sustantivos, verbos y adjetivos?', ['Sí, el campo léxico mezcla clases distintas', 'No, deben ser todos sustantivos'], '¡Correcto! Esa es la diferencia frente al campo semántico.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena este verso con personificación:', ['La', 'luna', 'sonríe', 'desde', 'el', 'cielo.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏥 "Médico, curar, hospital, sano" forman el campo léxico de la ______.', ['salud', 'música', 'cocina', 'pesca'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '✨ ¿Qué recurso literario dice que una cosa ES otra porque se parecen?', ['La metáfora', 'El diccionario', 'El prefijo', 'La sílaba'], '¡Exacto! "Las perlas de tu boca" = los dientes.'),
      clasifica(`${id}_p8`, 'practicar', '🍳 ¿"Cocinero, freír, sartén, sabroso" es un campo léxico?', ['Sí, mezcla sustantivos, verbo y adjetivo de cocina', 'No, no tienen relación'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras del campo léxico del deporte:', ['entrenar,', 'balón,', 'árbitro,', 'ganador'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué figura da cualidades humanas a objetos o animales en poesía?', ['La personificación', 'El punto', 'El plural', 'El gentilicio'], '¡Campeón de campo léxico y poesía!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el tema del campo léxico de la palabra vista:', 'ESCUENARIO', ['El teatro', 'La cocina', 'El fútbol', 'La granja'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ En "El río murmura secretos", ¿qué recurso poético hay?', ['Personificación', 'Comparación con "como"'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Qué palabra pertenece al campo léxico del mar?', 'NAVEGAR', ['NAVEGAR', 'SEMBRAR', 'COSER', 'HORNEAR'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cada línea corta de un poema es un ______.', ['verso', 'guion', 'índice', 'diccionario'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Las', 'olas', 'bailan', 'en', 'la', 'orilla.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada tema con su campo léxico:', ['Viaje ➔ maleta, viajar, turístico', 'Lectura ➔ libro, leer, interesante', 'Jardín ➔ flor, regar, frondoso', 'Cocina ➔ receta, hornear, dulce'], '¡Velocidad pura!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Un campo léxico puede incluir un verbo y un adjetivo?', ['Sí, porque comparten tema aunque no clase', 'No, nunca'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra poética viste?', 'ESTROFA', ['ESTROFA', 'ORACIÓN', 'ADVERBIO', 'PREFIJO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Tus cabellos de oro" es una ______.', ['metáfora', 'onomatopeya', 'abreviatura', 'sigla'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo forma un campo léxico (clases distintas)?', ['actor, actuar, teatral', 'mesa, silla, sofá', 'lunes, martes, jueves', 'uno, dos, tres'], '¡Campeón poético!', 6000),
    ],
  };
}

// 24. 4ep_s5_sub2: Campos semánticos y neologismos
export function genCamposSemanticosNeologismos(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🆕 ¿Qué es un neologismo?', ['Una palabra nueva creada para nombrar algo reciente', 'Una palabra muy antigua en desuso', 'Un nombre propio de río', 'Una palabra con tilde'], '¡Exacto! Palabras como "tableta", "internet" o "selfi".'),
      hueco(`${id}_p2`, 'practicar', '🎻 Guitarra, piano, trompeta y flauta forman un campo ______.', ['semántico', 'numérico', 'histórico', 'geográfico'], '¡Muy bien! Todas son sustantivos de música.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su categoría:', ['Selfi ➔ Neologismo', 'Pino, roble, haya ➔ Campo semántico (árboles)', 'Podcast ➔ Neologismo', 'Martillo, sierra ➔ Campo semántico (herramientas)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '💻 ¿"Chatear" es un neologismo reciente de internet?', ['Sí, antes no existía', 'No, es un arcaísmo antiguo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración sobre neologismos:', ['La', 'tecnología', 'crea', 'palabras', 'nuevas.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🌧️ Lluvia, nieve, granizo y viento son del campo semántico del ______.', ['tiempo atmosférico', 'mobiliario', 'calzado', 'deporte'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '🔍 ¿Qué condición cumplen las palabras de un campo semántico?', ['Comparten significado y misma clase de palabra', 'Son todas de distinto idioma', 'Tienen el mismo número de sílabas', 'Empiezan por la misma letra'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📱 ¿"Emoji" es un neologismo actual?', ['Sí, nombra iconos digitales', 'No, viene de la Edad Media'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena estas palabras de un mismo campo semántico:', ['tenedor,', 'cuchara,', 'cuchillo,', 'cucharilla'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál es un neologismo tecnológico?', ['videollamada', 'caballo', 'montaña', 'ventana'], '¡Campeón de campos y neologismos!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ ¿Qué neologismo viste?', 'BLOGUERO', ['BLOGUERO', 'PANADERO', 'CARPINTERO', 'ZAPATERO'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Robótica" es un neologismo moderno?', ['Sí, ligado a los robots', 'No, es palabra antigua en desuso'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige el campo semántico de la palabra vista:', 'ESMERALDA', ['Piedras preciosas', 'Frutas', 'Muebles', 'Deportes'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Los neologismos aparecen cuando inventamos nuevos ______.', ['objetos o ideas', 'números primos', 'ríos', 'meses del año'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Enviamos', 'un', 'mensaje', 'por', 'internet.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada campo semántico con su ejemplo:', ['Planetas ➔ Marte', 'Aves ➔ Águila', 'Neologismo ➔ Podcast', 'Ríos ➔ Ebro'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Ciberseguridad" es un neologismo?', ['Sí, protege datos digitales', 'No, es un antónimo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué neologismo de red viste?', 'PODCAST', ['PODCAST', 'LIBRO', 'RADIO', 'CARTA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ "Clavel, rosa y tulipán" forman el campo semántico de las ______.', ['flores', 'frutas', 'aves', 'piedras'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué lista mezcla correctamente un campo semántico de 3 palabras?', ['jersey, abrigo, pantalón', 'jersey, vestir, elegante', 'correr, zapatilla, veloz', 'pan, panadero, hornear'], '¡Campeón de 4º!', 6000),
    ],
  };
}

// 25. 5ep_s1_sub2: Palabras homófonas y acentuación
export function genHomofonasYAcentuacion(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔔 ¿Qué distingue a dos palabras homófonas?', ['Su escritura y su significado (suenan igual)', 'Solo su color', 'Siempre una tilde en la última letra', 'No tienen significado'], '¡Exacto! Ejemplo: "tuvo" (verbo tener) y "tubo" (cilindro).'),
      hueco(`${id}_p2`, 'practicar', '🥤 Para beber el zumo usamos un ______ de cartón.', ['tubo', 'tuvo', 'túvo', 'tuvoo'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra homófona con su pista:', ['Tuvo ➔ Verbo tener', 'Tubo ➔ Objeto hueco', 'A ver ➔ Vamos a mirar', 'Haber ➔ Verbo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '💡 ¿Cuál de estas palabras lleva tilde por ser aguda acabada en N?', ['canción', 'árbol'], '¡Correcto! Can-ción lleva tilde; ár-bol es llana.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con la homófona correcta:', ['Ojalá', 'pueda', 'haber', 'sol', 'mañana.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🏀 En Educación Física hay que ______ el balón con una mano.', ['botar', 'votar', 'vota', 'botó'], '¡Muy bien! Botar es dar botes; votar es elegir.'),
      op(`${id}_p7`, 'practicar', '❓ ¿Por qué lleva tilde "tú" en "¿Tú vienes?"?', ['Para diferenciar el pronombre del posesivo "tu"', 'Porque es esdrújula', 'Porque acaba en vocal siempre', 'Porque es un verbo'], '¡Exacto! Es la tilde diacrítica.'),
      clasifica(`${id}_p8`, 'practicar', '👋 En "¡Hola, amigos!", ¿lleva H?', ['Sí, porque es un saludo', 'No, es la ola del mar'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Vamos', 'a', 'ver', 'el', 'museo.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué pareja está bien usada?', ['El rey tuvo un gran castillo.', 'El rey tubo un gran castillo.', 'El agua sale por el tuvo.', 'Vamos a haber la película.'], '¡Campeón de homófonas y tildes!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el significado de la homófona vista:', 'ECHO', ['Del verbo echar (arrojar)', 'Del verbo hacer', 'Un ruido repetido', 'Una ciudad'], '¡Ojo veloz! "Hecho" con H es de hacer.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ "¿Té" (bebida) lleva tilde para diferenciarse de "te" (pronombre)?', ['Sí, lleva tilde diacrítica', 'No, nunca lleva tilde'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la pista de la palabra vista:', 'BELLO', ['Hermoso o bonito', 'Pelo suave de la piel', 'Nombre de un pez', 'Verbo ver'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Ya he ______ todos los deberes de Lengua.', ['hecho', 'echo', 'echa', 'hecha'], '¡Muy bien! Del verbo hacer lleva h.', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Sí,', 'eso', 'es', 'para', 'mí.'], '¡Genial! "Sí" (afirmación) y "mí" (pronombre) llevan tilde.', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada homófona o diacrítica:', ['Hasta ➔ Preposición (límite)', 'Asta ➔ Cuerno o mástil', 'Él ➔ Pronombre personal', 'El ➔ Artículo'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Haya" con y puede ser un árbol o del verbo haber?', ['Sí, mientras que "halla" es de encontrar', 'No, significan lo mismo'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra con tilde aguda viste?', 'CAMIÓN', ['CAMIÓN', 'LÁPIZ', 'ÁRBOL', 'MÚSICA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Hoy cenamos una deliciosa ______ de verduras (recipiente).', ['olla', 'hoya', 'ola', 'hola'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué par de palabras suenan igual aunque tienen distinta ortografía?', ['callado y cayado', 'canto y cantó', 'sal y sol', 'mesa y pesa'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 26. 5ep_s1_sub3 & 6ep_s1_sub3: Monosémicas, polisémicas y homónimas
export function genMonosemicasPolisemicasHomonimas(id: string, conHomonimas: boolean): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🎯 ¿Qué es una palabra monosémica?', ['Tiene un único significado', 'Tiene cinco significados', 'Suena igual que otra distinta', 'No aparece en el diccionario'], '¡Exacto! Mono- significa uno (ej. "estetoscopio" o "lápiz").'),
      hueco(`${id}_p2`, 'practicar', '🏦 Banco (asiento), banco (dinero) y banco (grupo de peces) muestran que "banco" es ______.', ['polisémica', 'monosémica', 'antónima', 'invariable'], '¡Muy bien! Poli- significa muchos.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su tipo:', ['Hoja (árbol / papel) ➔ Polisémica', 'Termómetro ➔ Monosémica', 'Carta (baraja / correo) ➔ Polisémica', conHomonimas ? 'Vino (bebida) y vino (verbo) ➔ Homónimas' : 'Bisturí ➔ Monosémica'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🐭 "Ratón" (animal y aparato del ordenador) es una palabra:', ['Polisémica', 'Monosémica'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración usando dos acepciones de "planta":', ['Regué', 'la', 'planta', 'de', 'la', 'segunda', 'planta.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '📐 "Isósceles" solo nombra un tipo de triángulo: es ______.', ['monosémica', 'polisémica', 'homófona', 'compuesta'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', conHomonimas ? '👯 ¿Qué diferencia a las homónimas de las polisémicas?' : '📖 ¿Cómo aparecen los distintos significados de una polisémica en el diccionario?', conHomonimas ? ['Las homónimas son palabras distintas con orígenes diferentes que coinciden al escribirse o sonar', 'No hay ninguna diferencia', 'Las homónimas siempre llevan tilde', 'Las polisémicas no están en el diccionario'] : ['Numerados como varias acepciones en una misma entrada', 'En distintos idiomas', 'En orden inverso', 'Sin explicación'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '⛰️ "Sierra" (herramienta / cordillera) es:', ['Polisémica', 'Monosémica'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Una', 'palabra', 'polisémica', 'tiene', 'varias', 'acepciones.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Cuál de estas palabras es polisémica?', ['estrella (del cielo / de cine / de mar)', 'fotografía', 'diccionario', 'abecedario'], '¡Campeón de semántica!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', 'ESTETOSCOPIO', ['Monosémica', 'Polisémica', 'Interjección', 'Onomatopeya'], '¡Ojo veloz! Solo tiene un significado médico.', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Llama" (fuego / animal / verbo llamar) puede ser polisémica u homónima?', ['Sí, tiene significados muy distintos', 'No, es monosémica'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ ¿Cuántos significados principales tiene la palabra vista?', 'CARTA', ['Varios (polisémica)', 'Solo uno (monosémica)', 'Ninguno', 'Es un prefijo'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ Cada uno de los significados de una palabra polisémica es una ______.', ['acepción', 'rima', 'sílaba', 'estrofa'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Me', 'senté', 'en', 'un', 'banco', 'del', 'parque.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada palabra con su clasificación:', ['Falda (prenda / montaña) ➔ Polisémica', 'Micrófono ➔ Monosémica', 'Cresta (gallo / ola) ➔ Polisémica', conHomonimas ? 'Sobre (encima / papel) ➔ Homónima' : 'Sacacorchos ➔ Monosémica'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', conHomonimas ? '⚡ "Bello" y "vello" son homónimas homófonas (suenan igual, escritura distinta):' : '⚡ "Cabeza" (del cuerpo / de ajo / de familia) es:', conHomonimas ? ['Sí, suenan igual y se escriben distinto', 'No tienen relación sonora'] : ['Polisémica', 'Monosémica'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué palabra polisémica viste?', 'PIE', ['PIE', 'BICICLETA', 'SACAPUNTAS', 'HELICÓPTERO'], '¡Bien! Pie del cuerpo, pie de página, pie de lámpara.', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El sufijo "mono-" significa ______.', ['uno solo', 'muchos', 'ninguno', 'doble'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué palabra es monosémica?', ['semáforo', 'llave', 'muelle', 'copa'], '¡Campeón semántico!', 6000),
    ],
  };
}

// 27. 5ep_s3_sub2 & 6ep_s3_sub2: Gentilicios
export function genGentilicios(id: string, nivel: 5 | 6): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🌍 ¿Qué indican los gentilicios?', ['El lugar de origen o procedencia de personas y cosas', 'El tamaño de un objeto', 'La edad de una persona', 'El tiempo del verbo'], '¡Exacto! Por ejemplo, quien nace en Sevilla es sevillano.'),
      hueco(`${id}_p2`, 'practicar', '🏛️ Una persona nacida en Madrid es ______.', ['madrileña', 'valenciana', 'gallega', 'aragonesa'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada ciudad o país con su gentilicio:', ['Valencia ➔ Valenciano', 'Barcelona ➔ Barcelonés', 'Granada ➔ Granadino', 'Portugal ➔ Portugués'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '✍️ ¿Los gentilicios se escriben con mayúscula o minúscula inicial?', ['Con minúscula (español, sevillana)', 'Siempre con mayúscula'], '¡Correcto! La ciudad va en mayúscula, pero el gentilicio en minúscula.'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta frase con gentilicio:', ['Mi', 'amiga', 'andaluza', 'vive', 'en', 'Córdoba.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '🎸 Quien nace en Aragón es ______.', ['aragonés', 'asturiano', 'murciano', 'riojano'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', nivel === 6 ? '🏔️ ¿Cuál es el gentilicio de la provincia de Teruel?' : '🌊 ¿Cuál es el gentilicio de Galicia?', nivel === 6 ? ['turolense', 'teruelino', 'oscense', 'zaragozano'] : ['gallego', 'catalán', 'vasco', 'navarro'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🇮🇹 ¿"Italiano" es un gentilicio de país?', ['Sí, de Italia', 'No, es un verbo'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['El', 'aceite', 'jiennense', 'es', 'de', 'Jaén.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué sufijos forman muchos gentilicios?', ['-ano, -eño, -és, -ino, -ense', '-ito, -illo, -azo', '-ción, -sión', '-aba, -ía'], '¡Campeón de gentilicios!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el lugar del gentilicio visto:', 'SALMANTINO', ['Salamanca', 'Segovia', 'Soria', 'Sevilla'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Canario" es el gentilicio de las Islas Canarias?', ['Sí, canario / canaria', 'No, es de Cantabria'], '¡Exacto! De Cantabria es cántabro.', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la ciudad del gentilicio visto:', 'GADITANO', ['Cádiz', 'Granada', 'Girona', 'Guadalajara'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El gentilicio de Oviedo es ______.', ['ovetense', 'oviedano', 'astorgano', 'onubense'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Los', 'gentilicios', 'se', 'escriben', 'en', 'minúscula.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja lugares y gentilicios:', ['Bilbao ➔ Bilbaíno', 'Zaragoza ➔ Zaragozano', 'Málaga ➔ Malagueño', 'Huelva ➔ Onubense'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿"Francés" lleva tilde por ser aguda acabada en -s?', ['Sí, lleva tilde en la é', 'No, nunca lleva tilde'], '¡Correcto! Y "francesa" no lleva por ser llana en vocal.', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ Elige el gentilicio de Córdoba que viste:', 'CORDOBÉS', ['CORDOBÉS', 'TOLEDANO', 'MURCIANO', 'RIOJANO'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Quien nace en Asturias es ______.', ['asturiano', 'cántabro', 'navarro', 'extremeño'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué pareja es correcta?', ['Badajoz - pacense', 'León - madrileño', 'Toledo - sevillano', 'Ávila - burgalés'], '¡Campeón geográfico!', 6000),
    ],
  };
}

// 28. 5ep_s4_sub1: Vocabulario especializado
export function genVocabularioEspecializado(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '🔬 ¿Qué es el vocabulario especializado o tecnicismo?', ['Palabras precisas usadas en una ciencia o profesión', 'Palabras inventadas en un chiste', 'Solo interjecciones de sorpresa', 'Sinónimos muy cortos'], '¡Exacto! Por ejemplo: "fotosíntesis" en Biología o "hipotenusa" en Matemáticas.'),
      hueco(`${id}_p2`, 'practicar', '🩺 El aparato que usa el médico para escuchar el corazón es un ______.', ['estetoscopio', 'telescopio', 'periscopio', 'micrófono'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada tecnicismo con su ámbito:', ['Fotosíntesis ➔ Biología', 'Triángulo equilátero ➔ Geometría', 'Pentagrama ➔ Música', 'Acuarela ➔ Pintura'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '🔭 "¿Asteroide" pertenece al vocabulario de la Astronomía?', ['Sí, estudia el espacio', 'No, pertenece a la cocina'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta definición científica:', ['Las', 'plantas', 'realizan', 'la', 'fotosíntesis.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '⚓ El instrumento que orienta a los barcos hacia el norte es la ______.', ['brújula', 'regla', 'espátula', 'flauta'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⚖️ ¿Por qué usamos tecnicismos en textos científicos?', ['Para hablar con exactitud y sin confusiones', 'Para que nadie entienda nada', 'Para hacer poemas con rima', 'Para ahorrar sílabas'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '🎵 "¿Semicorchea" es un tecnicismo musical?', ['Sí, indica duración de una nota', 'No, es un alimento'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', ['Un', 'glosario', 'explica', 'palabras', 'técnicas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué término es propio de la Informática?', ['algoritmo', 'trípode', 'pincelada', 'sinfonía'], '¡Campeón de vocabulario especializado!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Elige el ámbito del tecnicismo visto:', 'ECOSISTEMA', ['Ciencias Naturales', 'Música', 'Deporte', 'Costura'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Diámetro" es un término propio de las Matemáticas?', ['Sí, de Geometría', 'No, de cocina'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Elige la especialidad de la palabra vista:', 'PARTITURA', ['Música', 'Astronomía', 'Medicina', 'Derecho'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ En Geografía, la línea imaginaria que divide la Tierra en dos hemisferios es el ______.', ['ecuador', 'pentagrama', 'compás', 'estetoscopio'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['Cada', 'oficio', 'tiene', 'sus', 'tecnicismos.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada especialidad con su término:', ['Medicina ➔ Diagnóstico', 'Cocina ➔ Baño maría', 'Pintura ➔ Óleo', 'Deporte ➔ Fuera de juego'], '¡Qué rapidez!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Los tecnicismos suelen ser palabras monosémicas?', ['Sí, buscan un significado único y preciso', 'No, siempre son ambiguas'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué tecnicismo científico viste?', 'MICROSCOPIO', ['MICROSCOPIO', 'SOMBRILLA', 'CUCHARA', 'MALETA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ El conjunto de palabras técnicas al final de un libro es un ______.', ['glosario', 'poema', 'refrán', 'diálogo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué serie contiene SOLO tecnicismos médicos?', ['vacuna, diagnóstico, receta', 'compás, acorde, solfeo', 'goleada, córner, penalti', 'ángulo, vértice, radio'], '¡Campeón de 5º!', 6000),
    ],
  };
}

// 29. 5ep_s6_sub2 & 6ep_s4_sub2: Arcaísmos, extranjerismos, neologismos, siglas y abreviaturas
export function genArcaismosNeologismosSiglas(id: string, conSiglas: boolean): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '⏳ ¿Qué es un arcaísmo?', ['Una palabra antigua que casi ya no se usa', 'Una palabra recién inventada', 'Una palabra tomada del inglés hoy', 'Una sigla con mayúsculas'], '¡Exacto! Por ejemplo: "anteojos" (gafas) o "aguardar" (esperar).'),
      hueco(`${id}_p2`, 'practicar', '🌍 Un préstamo de otro idioma (como "sándwich" o "fútbol") es un ______.', ['extranjerismo', 'arcaísmo', 'diminutivo', 'gentilicio'], '¡Muy bien!'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada palabra con su categoría:', ['Anteojos ➔ Arcaísmo', 'Básquet / Sándwich ➔ Extranjerismo', 'Selfi / Podcast ➔ Neologismo', conSiglas ? 'ONU / DGT ➔ Sigla' : 'Cibernética ➔ Neologismo'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', conSiglas ? '📝 "¿Sr." y "pág." llevan punto final porque son abreviaturas?' : '🆕 "¿Videollamada" es un neologismo?', conSiglas ? ['Sí, las abreviaturas llevan punto', 'No llevan punto nunca'] : ['Sí, es palabra nueva', 'No, es un arcaísmo'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena esta oración sobre el idioma:', ['Las', 'lenguas', 'cambian', 'con', 'el', 'tiempo.'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', conSiglas ? '🏢 Las siglas se forman con la primera letra de varias palabras y van en ______.' : '📖 Una palabra nueva que surge por avances actuales es un ______.', conSiglas ? ['mayúsculas', 'minúsculas siempre', 'cursiva siempre', 'números'] : ['neologismo', 'arcaísmo', 'antónimo', 'prefijo'], '¡Muy bien!'),
      op(`${id}_p7`, 'practicar', '⚽ ¿Cuál de estos extranjerismos ya está adaptado al español?', ['fútbol (de football)', 'mesa', 'ventana', 'camino'], '¡Exacto! Otros son "champú", "yogur" o "béisbol".'),
      clasifica(`${id}_p8`, 'practicar', '📜 ¿"Fierro" en lugar de "hierro" se considera un arcaísmo en gran parte del español actual?', ['Sí, es una forma antigua', 'No, es un neologismo digital'], '¡Muy bien!'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena las palabras:', [conSiglas ? 'ONU' : 'Los', conSiglas ? 'significa' : 'extranjerismos', conSiglas ? 'Organización' : 'vienen', conSiglas ? 'de' : 'de', conSiglas ? 'Naciones' : 'otros', conSiglas ? 'Unidas.' : 'idiomas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué ejemplo es un neologismo?', ['teletrabajo', 'botica', 'fonda', 'jubón'], '¡Campeón de la historia del léxico!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica la palabra que viste:', conSiglas ? 'PÁG.' : 'BOTICA', [conSiglas ? 'Abreviatura' : 'Arcaísmo (farmacia antigua)', 'Neologismo', 'Sigla', 'Gentilicio'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿"Software" es un extranjerismo?', ['Sí, proviene del inglés', 'No, es un arcaísmo'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica la palabra vista:', 'CARNÉ', ['Extranjerismo adaptado', 'Arcaísmo', 'Sigla', 'Interjección'], '¡Bien! Viene del francés carnet.', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ La palabra antigua "alberca" o "yantar" (comer) es un ______.', ['arcaísmo', 'neologismo', 'extranjerismo', 'gentilicio'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', [conSiglas ? 'Las' : 'Muchos', conSiglas ? 'siglas' : 'neologismos', conSiglas ? 'no' : 'nacen', conSiglas ? 'llevan' : 'con', conSiglas ? 'punto.' : 'internet.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja rápido cada concepto:', ['Arcaísmo ➔ Palabra en desuso', 'Neologismo ➔ Palabra reciente', 'Extranjerismo ➔ Préstamo de otro idioma', conSiglas ? 'Abreviatura ➔ Acortamiento con punto (tel.)' : 'Adaptado ➔ Líder / vagón'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', conSiglas ? '⚡ ¿"RAE" (Real Academia Española) es una sigla?' : '⚡ ¿"Chatear" es un neologismo?', ['Sí, es correcto', 'No, es un arcaísmo'], '¡Exacto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué neologismo viste?', 'DROIDE', ['DROIDE', 'JUBÓN', 'YANTAR', 'ALBARCA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ En lugar del anglicismo "parking" tenemos en español la palabra ______.', ['aparcamiento', 'botica', 'jubón', 'sigla'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué trío muestra arcaísmo, neologismo y extranjerismo en ese orden?', ['anteojos, selfi, sándwich', 'sándwich, selfi, mesa', 'mesa, silla, cama', 'ONU, Sr., DGT'], '¡Campeón absoluto!', 6000),
    ],
  };
}

// 30. 5ep_s1_sub1: Comunicación verbal y no verbal
export function genComunicacionVerbalNoVerbal(id: string): PackActividades {
  return {
    practicar: [
      op(`${id}_p1`, 'practicar', '💬 ¿Qué es la comunicación verbal?', ['La que utiliza palabras habladas o escritas', 'La que usa solo semáforos', 'La que usa solo gestos', 'El silencio absoluto'], '¡Exacto! Cuando hablamos o escribimos una carta usamos palabras.'),
      hueco(`${id}_p2`, 'practicar', '🚦 Un semáforo en rojo es comunicación ______.', ['no verbal', 'verbal escrita', 'verbal oral', 'literaria'], '¡Muy bien! Transmite un mensaje sin palabras.'),
      parejas(`${id}_p3`, 'practicar', '🔗 Une cada mensaje con su tipo de comunicación:', ['Una carta ➔ Verbal escrita', 'Una charla ➔ Verbal oral', 'Un abrazo ➔ No verbal (gestual)', 'Un pitido de árbitro ➔ No verbal (acústica)'], '¡Genial!'),
      clasifica(`${id}_p4`, 'practicar', '👋 Saludar moviendo la mano sin hablar es:', ['Comunicación no verbal', 'Comunicación verbal'], '¡Correcto!'),
      ordenar(`${id}_p5`, 'practicar', '🧩 Ordena los elementos de la comunicación:', ['Emisor,', 'mensaje,', 'receptor,', 'canal,', 'código'], '¡Perfecto!'),
      hueco(`${id}_p6`, 'practicar', '📩 Quien envía un mensaje es el ______.', ['emisor', 'receptor', 'canal', 'ruido'], '¡Muy bien! Y quien lo recibe es el receptor.'),
      op(`${id}_p7`, 'practicar', '🚫 ¿Qué tipo de comunicación usa una señal de STOP sin texto o un icono de silencio?', ['Comunicación no verbal visual', 'Comunicación verbal escrita', 'Comunicación verbal oral', 'Un diccionario'], '¡Exacto!'),
      clasifica(`${id}_p8`, 'practicar', '📖 Leer un cuento en silencio en tu habitación es:', ['Comunicación verbal escrita', 'Comunicación no verbal'], '¡Muy bien! Hay palabras escritas.'),
      ordenar(`${id}_p9`, 'practicar', '🧩 Ordena esta frase:', ['Los', 'gestos', 'también', 'comunican', 'ideas.'], '¡Estupendo!'),
      op(`${id}_p10`, 'practicar', '🏆 ¿Qué ejemplo combina comunicación oral y no verbal a la vez?', ['Hablar sonriendo y señalando el mapa', 'Leer un libro en silencio', 'Un semáforo encendido', 'Escribir un correo electrónico'], '¡Campeón de la comunicación!'),
    ],
    mejorar: [
      flash(`${id}_m1`, 'mejorar', '⚡ Clasifica el elemento que viste:', 'RECEPTOR', ['Quien recibe el mensaje', 'Quien envía el mensaje', 'El medio por donde viaja', 'El gesto'], '¡Ojo veloz!', 7000, 800),
      clasifica(`${id}_m2`, 'mejorar', '⏱️ ¿La sirena de una ambulancia comunica sin palabras?', ['Sí, es comunicación no verbal sonora', 'No, es comunicación escrita'], '¡Exacto!', 6000),
      flash(`${id}_m3`, 'mejorar', '⚡ Clasifica el ejemplo visto:', 'UN GUIÑO', ['No verbal', 'Verbal oral', 'Verbal escrita', 'Poética'], '¡Bien!', 7000, 800),
      hueco(`${id}_m4`, 'mejorar', '⏱️ El conjunto de signos o idioma que usamos para comunicarnos es el ______.', ['código', 'receptor', 'emisor', 'silencio'], '¡Muy bien!', 6000),
      ordenar(`${id}_m5`, 'mejorar', '🧩 Ordena rápido:', ['El', 'aire', 'lleva', 'la', 'voz', 'al', 'hablar.'], '¡Genial!', 8000),
      parejas(`${id}_m6`, 'mejorar', '🔗 Empareja cada elemento comunicativo:', ['Emisor ➔ Envía el mensaje', 'Receptor ➔ Recibe el mensaje', 'Canal ➔ Medio físico (aire, papel)', 'Código ➔ Idioma o signos'], '¡Velocidad máxima!', 9000),
      clasifica(`${id}_m7`, 'mejorar', '⚡ ¿Una nota de voz en el teléfono es comunicación verbal oral?', ['Sí, utiliza palabras habladas', 'No, es no verbal'], '¡Correcto!', 6000),
      flash(`${id}_m8`, 'mejorar', '⚡ ¿Qué señal no verbal viste?', 'APLAUSO', ['APLAUSO', 'NOVELA', 'POEMA', 'ENTREVISTA'], '¡Bien!', 7000, 800),
      hueco(`${id}_m9`, 'mejorar', '⏱️ Si dos personas hablan distintos idiomas, no comparten el mismo ______.', ['código', 'aire', 'edificio', 'tiempo'], '¡Exacto!', 6000),
      op(`${id}_m10`, 'mejorar', '🏆 ¿Qué grupo incluye SOLO comunicación no verbal?', ['semáforo, abrazo, sirena', 'carta, semáforo, novela', 'charla, abrazo, cuento', 'poema, canción con letra, cartel'], '¡Campeón de 5º!', 6000),
    ],
  };
}
