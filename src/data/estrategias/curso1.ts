// src/data/estrategias/curso1.ts
import { ActividadEstrategiasLectura } from './types';

export const ACTIVIDADES_ESTRATEGIAS_CURSO_1: ActividadEstrategiasLectura[] = [
  // 1. Narrativo
  {
    id: 'est_1p_act_01',
    numero: 1,
    curso: '1º Primaria',
    titulo: 'El topo Simón y su linterna mágica',
    tipologia: 'lineal_narrativo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Cuentos del Prado Verde',
    autor: 'Tradición infantil adaptada',
    totalPalabras: 68,
    textoCompleto:
      'Simón es un topo curioso que vive en un túnel profundo bajo el prado. Una mañana encontró una linterna amarilla que alguien olvidó junto al cerezo. Simón pulsó el botón y la luz iluminó las raíces de los robles. Vio pasar una lombriz sonriente y una semilla de amapola dormida. Simón guardó su tesoro con alegría para alumbrar las noches oscuras con sus amigos del bosque.',
    preguntasDiez: [
      { id: '1p_01_q1', tipo: 'literal', numero: 1, enunciado: '¿Dónde vive el topo Simón según el texto?', opciones: ['En un túnel profundo bajo el prado', 'En el tejado de una granja', 'En la orilla del mar', 'En lo alto de una nube'], opcionCorrectaIndex: 0, explicacion: 'El texto indica claramente que Simón vive en un túnel profundo bajo el prado.' },
      { id: '1p_01_q2', tipo: 'literal', numero: 2, enunciado: '¿De qué color es la linterna que encontró Simón?', opciones: ['Roja brillante', 'Amarilla', 'Azul marino', 'Verde oscura'], opcionCorrectaIndex: 1, explicacion: 'El relato especifica que la linterna era de color amarillo.' },
      { id: '1p_01_q3', tipo: 'literal', numero: 3, enunciado: '¿Junto a qué árbol encontró la linterna?', opciones: ['Junto a un cerezo', 'Junto a un pino', 'Junto a un naranjo', 'Junto a un sauce'], opcionCorrectaIndex: 0, explicacion: 'El texto dice textualmente que la encontró junto al cerezo.' },
      { id: '1p_01_q4', tipo: 'literal', numero: 4, enunciado: '¿Qué ser vivo vio pasar cuando iluminó las raíces?', opciones: ['Un leopardo', 'Una lombriz sonriente', 'Un águila real', 'Un ciervo'], opcionCorrectaIndex: 1, explicacion: 'Vio pasar una lombriz sonriente bajo la tierra.' },
      { id: '1p_01_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué la linterna es tan valiosa para un topo?', opciones: ['Porque bajo tierra está muy oscuro y la luz le ayuda a ver', 'Porque Simón quería venderla', 'Porque la linterna da calor como una estufa', 'Porque hace música'], opcionCorrectaIndex: 0, explicacion: 'Los topos viven en túneles subterráneos donde no llega la luz del sol.' },
      { id: '1p_01_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Quién pudo haber olvidado la linterna en el prado?', opciones: ['Una persona que paseaba por el campo', 'Un pez del río', 'El viento', 'Una mariposa'], opcionCorrectaIndex: 0, explicacion: 'Las linternas son herramientas fabricadas y utilizadas por personas.' },
      { id: '1p_01_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Cómo se siente Simón al guardar la linterna?', opciones: ['Alegre y entusiasmado', 'Asustado y triste', 'Enfadado', 'Cansado y aburrido'], opcionCorrectaIndex: 0, explicacion: 'El texto dice que la guardó "con alegría" para alumbrar a sus amigos.' },
      { id: '1p_01_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué cualidad demuestra Simón al pensar en sus amigos?', opciones: ['Es generoso y buen compañero', 'Es envidioso', 'Le gusta estar solo', 'No sabe compartir'], opcionCorrectaIndex: 0, explicacion: 'Desea compartir su hallazgo para iluminar la noche de los demás.' },
      { id: '1p_01_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál fue la causa de que se vieran las raíces de los robles?', opciones: ['Que Simón pulsó el botón de la linterna', 'Que salió la luna llena', 'Que llovió mucho', 'Que abrió una ventana'], opcionCorrectaIndex: 0, explicacion: 'Al encender la linterna, la luz alumbró las raíces ocultas.' },
      { id: '1p_01_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cuál es el tema principal del cuento?', opciones: ['Un topo curioso que encuentra una linterna y decide compartir su luz', 'Las lombrices comen raíces', 'Los cerezos dan frutos rojos', 'El bosque es peligroso'], opcionCorrectaIndex: 0, explicacion: 'Resume toda la narración y el valor de la amistad y la curiosidad.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras del prado de Simón',
        instrucciones: 'Empareja cada palabra del cuento con lo que significa.',
        parejas: [
          { palabra: 'Túnel', definicion: 'Camino abierto bajo la tierra' },
          { palabra: 'Prado', definicion: 'Campo verde cubierto de hierba' },
          { palabra: 'Linterna', definicion: 'Aparato portátil que da luz' },
          { palabra: 'Semilla', definicion: 'Parte del fruto que da nueva planta' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazador de palabras invertidas',
        instrucciones: 'Descubre qué palabra del cuento está escrita al revés.',
        palabrasAlReves: [
          { invertida: 'OPOT', correcta: 'TOPO', pista: 'Animal que cava galerías' },
          { invertida: 'ZUL', correcta: 'LUZ', pista: 'Lo que emite la linterna' },
          { invertida: 'ODARP', correcta: 'PRADO', pista: 'Lugar verde donde vive' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Completar con C o Z',
        instrucciones: 'Elige la letra correcta recordando la regla del sonido suave.',
        reglaExplicada: 'Escribimos C delante de e, i (cerezo, cielo) y Z delante de a, o, u (lombriz, zorro).',
        ejerciciosHuecos: [
          { fraseConHueco: 'El topo comió junto al ___erezo.', opciones: ['c', 'z'], opcionCorrecta: 'c', palabraCompleta: 'cerezo', explicacionRegla: 'Va delante de la vocal "e", por tanto se escribe con c.' },
          { fraseConHueco: 'Vio pasar una lombri___ sonriente.', opciones: ['z', 'c'], opcionCorrecta: 'z', palabraCompleta: 'lombriz', explicacionRegla: 'Al final de palabra con sonido Z se escribe la letra z.' },
        ],
      },
    },
  },

  // 2. Descriptivo
  {
    id: 'est_1p_act_02',
    numero: 2,
    curso: '1º Primaria',
    titulo: 'Mi gato Peluso',
    tipologia: 'lineal_descriptivo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Animales de mi hogar',
    autor: 'Laura Benítez',
    totalPalabras: 62,
    textoCompleto:
      'Peluso es un gatito blanco como la nieve con manchas de color canela en el lomo. Sus ojos son grandes, redondos y verdes como dos esmeraldas brillantes. Lleva un cascabel dorado en su collar azul que suena tilín-tilín cada vez que salta al sofá. Duerme siestas largas sobre un cojín de lana suave y ronronea cuando le acarician el cuello.',
    preguntasDiez: [
      { id: '1p_02_q1', tipo: 'literal', numero: 1, enunciado: '¿De qué color son las manchas del lomo de Peluso?', opciones: ['De color canela', 'De color negro azabache', 'De color azul', 'De color verde'], opcionCorrectaIndex: 0, explicacion: 'El texto dice que tiene manchas de color canela en el lomo.' },
      { id: '1p_02_q2', tipo: 'literal', numero: 2, enunciado: '¿A qué se parecen los ojos de Peluso?', opciones: ['A dos esmeraldas brillantes', 'A dos botones negros', 'A dos uvas moradas', 'A dos soles'], opcionCorrectaIndex: 0, explicacion: 'Se comparan con dos esmeraldas brillantes.' },
      { id: '1p_02_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué sonido hace el cascabel de su collar?', opciones: ['Tilín-tilín', 'Toc-toc', 'Brum-brum', 'Pío-pío'], opcionCorrectaIndex: 0, explicacion: 'El cascabel hace tilín-tilín cuando salta.' },
      { id: '1p_02_q4', tipo: 'literal', numero: 4, enunciado: '¿Dónde duerme sus largas siestas?', opciones: ['Sobre un cojín de lana suave', 'En una cesta de paja', 'Bajo la cama', 'En el jardín'], opcionCorrectaIndex: 0, explicacion: 'El texto señala que duerme sobre un cojín de lana suave.' },
      { id: '1p_02_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué ronronea Peluso cuando le acarician?', opciones: ['Porque se siente a gusto, seguro y feliz', 'Porque tiene hambre', 'Porque está asustado', 'Porque quiere salir corriendo'], opcionCorrectaIndex: 0, explicacion: 'Los gatos ronronean como señal de bienestar y agrado.' },
      { id: '1p_02_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Para qué sirve el cascabel en el collar de Peluso?', opciones: ['Para saber en qué lugar de la casa se mueve el gatito', 'Para que no pueda saltar', 'Para darle comida', 'Para peinar su pelo'], opcionCorrectaIndex: 0, explicacion: 'El sonido avisa a los dueños de dónde está la mascota.' },
      { id: '1p_02_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué tipo de tacto tiene el cojín de Peluso?', opciones: ['Agradable, cálido y blandito', 'Áspero y frío', 'Duro como una piedra', 'Húmedo'], opcionCorrectaIndex: 0, explicacion: 'Al ser de lana suave es muy mullido y caliente.' },
      { id: '1p_02_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué relación tiene la familia con Peluso?', opciones: ['Lo cuidan con cariño y ternura', 'No le hacen caso', 'Le tienen miedo', 'No les gusta tenerlo en casa'], opcionCorrectaIndex: 0, explicacion: 'Le dan un cojín suave y le hacen caricias con afecto.' },
      { id: '1p_02_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Por qué suena el cascabel del gato?', opciones: ['Porque Peluso salta y se mueve', 'Porque hay corriente de aire', 'Porque alguien lo toca con la mano', 'Porque funciona con pilas'], opcionCorrectaIndex: 0, explicacion: 'El movimiento del gato hace vibrar el cascabel.' },
      { id: '1p_02_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué describe este texto principalmente?', opciones: ['El aspecto físico y las costumbres cariñosas del gato Peluso', 'Cómo cuidar un perro guardián', 'Cómo tejer un cojín de lana', 'Los animales de la selva'], opcionCorrectaIndex: 0, explicacion: 'Es una descripción detallada del físico y la vida del gatito.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras del mundo felino',
        instrucciones: 'Une cada palabra con su definición correcta.',
        parejas: [
          { palabra: 'Lomo', definicion: 'Parte de la espalda de un animal' },
          { palabra: 'Esmeralda', definicion: 'Piedra preciosa de color verde' },
          { palabra: 'Cascabel', definicion: 'Bola hueca de metal que suena al moverse' },
          { palabra: 'Ronronear', definicion: 'Sonido suave que hacen los gatos contentos' },
        ],
      },
      agilidadOcular: {
        tipo: 'ordenar_silabas',
        titulo: 'Montador de sílabas',
        instrucciones: 'Ordena las sílabas para reconstruir la palabra del texto.',
        silabasDesordenadas: [
          { silabas: ['LU', 'PE', 'SO'], palabraCompleta: 'PELUSO', pista: 'Nombre del gatito blanco' },
          { silabas: ['BE', 'CA', 'CAS', 'L'], palabraCompleta: 'CASCABEL', pista: 'Objeto de metal del collar' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'sinonimos_antonimos',
        titulo: 'Sinónimos y antónimos de Peluso',
        instrucciones: 'Selecciona la palabra adecuada.',
        reglaExplicada: 'Un sinónimo significa lo mismo (suave = blando); un antónimo significa lo contrario (blanco ≠ negro).',
        sinonimosAntonimos: [
          { palabraBase: 'Suave', esSinonimo: true, opciones: ['Blando', 'Áspero', 'Pesado'], correcta: 'Blando' },
          { palabraBase: 'Grande', esSinonimo: false, opciones: ['Pequeño', 'Gigante', 'Enorme'], correcta: 'Pequeño' },
        ],
      },
    },
  },

  // 3. Poético
  {
    id: 'est_1p_act_03',
    numero: 3,
    curso: '1º Primaria',
    titulo: 'Barquito de papel',
    tipologia: 'lineal_poetico',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Poemas para cantar y soñar',
    autor: 'Amado Nervo (adaptación escolar)',
    totalPalabras: 54,
    textoCompleto:
      'Con la mitad de un periódico hice un barco de papel. En la fuente de mi casa le hice navegar muy bien. Mi hermana con su abanico sopla y sopla sobre él. ¡Buen viaje, barquichuelo por el ancho mar azul! Lleva una carga de nueces y un grillo que canta run-run.',
    preguntasDiez: [
      { id: '1p_03_q1', tipo: 'literal', numero: 1, enunciado: '¿Con qué material está hecho el barquito?', opciones: ['Con la mitad de un periódico', 'Con madera de pino', 'Con una hoja de árbol', 'Con plástico transparente'], opcionCorrectaIndex: 0, explicacion: 'El poema dice: "Con la mitad de un periódico hice un barco de papel".' },
      { id: '1p_03_q2', tipo: 'literal', numero: 2, enunciado: '¿En qué lugar navega el barquito?', opciones: ['En la fuente de mi casa', 'En una piscina olímpica', 'En una bañera con jabón', 'En un río caudaloso'], opcionCorrectaIndex: 0, explicacion: 'Navega en la fuente de la casa.' },
      { id: '1p_03_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué instrumento usa la hermana para soplar viento?', opciones: ['Un abanico', 'Un secador de pelo', 'Un fuelle de chimenea', 'Un ventilador de techo'], opcionCorrectaIndex: 0, explicacion: 'Usa su abanico para hacer viento.' },
      { id: '1p_03_q4', tipo: 'literal', numero: 4, enunciado: '¿Qué animalito viaja dentro del barco cantando?', opciones: ['Un grillo', 'Una mariquita', 'Una rana verde', 'Un caracol'], opcionCorrectaIndex: 0, explicacion: 'Lleva un grillo que canta run-run.' },
      { id: '1p_03_q5', tipo: 'inferencial', numero: 5, enunciado: '¿A qué llama el poema "el ancho mar azul"?', opciones: ['Al agua limpia de la fuente del patio', 'Al océano Atlántico', 'A un vaso de cristal', 'A un charco sucio'], opcionCorrectaIndex: 0, explicacion: 'La imaginación de los niños transforma la fuente en un mar inmenso.' },
      { id: '1p_03_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué la hermana sopla con el abanico?', opciones: ['Para empujar el barco con la brisa', 'Porque tiene mucho calor', 'Para apagar una vela', 'Para secar el agua'], opcionCorrectaIndex: 0, explicacion: 'El aire generado por el abanico impulsa el barquito como vela.' },
      { id: '1p_03_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué demuestra este juego entre hermanos?', opciones: ['Complicidad, diversión compartida y fantasía', 'Que están enfadados', 'Que no quieren jugar juntos', 'Que tienen que estudiar matemáticas'], opcionCorrectaIndex: 0, explicacion: 'Muestra a dos hermanos colaborando alegremente en un juego inventado.' },
      { id: '1p_03_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Por qué flota el barco de papel?', opciones: ['Porque el papel es ligero y el agua lo sostiene al principio', 'Porque tiene un motor pesado', 'Porque está lleno de piedras', 'Porque está atado al techo'], opcionCorrectaIndex: 0, explicacion: 'La forma cóncava y el peso liviano del papel le permiten flotar.' },
      { id: '1p_03_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Qué causa que el barquito se desplace por el agua?', opciones: ['El aire impulsado por el abanico de la hermana', 'La corriente de un río', 'Un pez que lo empuja', 'La lluvia que cae'], opcionCorrectaIndex: 0, explicacion: 'El soplido con el abanico empuja el barco.' },
      { id: '1p_03_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cuál es el espíritu principal de esta poesía?', opciones: ['La alegría de la infancia creando juguetes sencillos con la imaginación', 'Las noticias que trae el periódico', 'El peligro de navegar sin chaleco', 'Cómo comer nueces en otoño'], opcionCorrectaIndex: 0, explicacion: 'Celebra la magia de crear aventuras con materiales cotidianos.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras marineras',
        instrucciones: 'Une cada término con su significado.',
        parejas: [
          { palabra: 'Barquichuelo', definicion: 'Barco pequeño y cariñoso' },
          { palabra: 'Fuente', definicion: 'Construcción por donde sale agua' },
          { palabra: 'Abanico', definicion: 'Objeto de varillas para darse aire' },
          { palabra: 'Carga', definicion: 'Cosas que se transportan en un barco' },
        ],
      },
      agilidadOcular: {
        tipo: 'sopa_letras',
        titulo: 'Sopa de letras: En el barco',
        instrucciones: 'Busca las 4 palabras del poema en la cuadrícula.',
        sopaLetras: {
          filas: 6,
          columnas: 6,
          tematica: 'Poema del barquito',
          palabrasOcultas: ['BARCO', 'PAPEL', 'GRILLO', 'MAR'],
          matriz: [
            ['B', 'A', 'R', 'C', 'O', 'S'],
            ['P', 'A', 'P', 'E', 'L', 'T'],
            ['G', 'R', 'I', 'L', 'L', 'O'],
            ['M', 'A', 'R', 'X', 'Y', 'Z'],
            ['A', 'B', 'C', 'D', 'E', 'F'],
            ['L', 'M', 'N', 'O', 'P', 'Q'],
          ],
        },
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'La B antes de consonante y en barco',
        instrucciones: 'Elige la letra correcta.',
        reglaExplicada: 'Escribimos siempre B en palabras como barco, blanco y barquichuelo.',
        ejerciciosHuecos: [
          { fraseConHueco: 'El ___arquito flotó en la fuente.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'barquito', explicacionRegla: 'La palabra barquito de la familia de barco se escribe siempre con b.' },
          { fraseConHueco: 'Hizo un ___iaje por la fuente.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'viaje', explicacionRegla: 'La palabra viaje se escribe con v.' },
        ],
      },
    },
  },

  // 4. Instructivo / Receta
  {
    id: 'est_1p_act_04',
    numero: 4,
    curso: '1º Primaria',
    titulo: 'Brochetas divertidas de fruta',
    tipologia: 'lineal_instructivo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Cocina divertida para peques',
    autor: 'Equipo Nutrición Sana',
    totalPalabras: 66,
    textoCompleto:
      'Para preparar brochetas saludables necesitas: un plátano, seis fresas rojas y doce uvas sin pepitas. Primero, lava bien las fresas y las uvas con agua del grifo. Segundo, pela el plátano con los dedos y córtalo en rodajas con un cuchillo de plástico. Tercero, ensarta en un palito de madera una fresa, una rodaja de plátano y dos uvas. ¡Repite el orden y disfruta tu merienda!',
    preguntasDiez: [
      { id: '1p_04_q1', tipo: 'literal', numero: 1, enunciado: '¿Cuántas fresas rojas se necesitan?', opciones: ['Seis fresas rojas', 'Tres fresas', 'Diez fresas', 'Una sola fresa'], opcionCorrectaIndex: 0, explicacion: 'La lista de ingredientes pide seis fresas rojas.' },
      { id: '1p_04_q2', tipo: 'literal', numero: 2, enunciado: '¿Qué tipo de uvas se recomienda utilizar?', opciones: ['Uvas sin pepitas', 'Uvas con hueso grande', 'Uvas pasas secas', 'Uvas ácidas'], opcionCorrectaIndex: 0, explicacion: 'El texto indica doce uvas sin pepitas para que no haya peligro al masticar.' },
      { id: '1p_04_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué es lo primero que se debe hacer antes de cocinar?', opciones: ['Lavar bien las fresas y las uvas con agua', 'Comerse el plátano', 'Poner música', 'Comprar los palitos'], opcionCorrectaIndex: 0, explicacion: 'El primer paso higiénico es lavar la fruta.' },
      { id: '1p_04_q4', tipo: 'literal', numero: 4, enunciado: '¿Con qué utensilio se sugiere cortar el plátano?', opciones: ['Con un cuchillo de plástico', 'Con una tijera de podar', 'Con una cuchara de sopa', 'Con un cuchillo afilado de metal'], opcionCorrectaIndex: 0, explicacion: 'Se utiliza un cuchillo de plástico seguro para niños.' },
      { id: '1p_04_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué se usan cuchillos de plástico en esta receta infantil?', opciones: ['Para evitar cortes accidentales y cocinar con seguridad', 'Porque cortan mejor que el metal', 'Porque no se pueden lavar', 'Porque tienen colores bonitos'], opcionCorrectaIndex: 0, explicacion: 'Es una medida de prevención para la autonomía de los alumnos de primer curso.' },
      { id: '1p_04_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué es importante lavar la fruta antes de comerla?', opciones: ['Para quitar restos de tierra o polvo y proteger nuestra salud', 'Para enfriarla', 'Para cambiar su sabor dulce', 'Para que pese más'], opcionCorrectaIndex: 0, explicacion: 'El lavado elimina gérmenes e impurezas superficiales.' },
      { id: '1p_04_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Para qué momento del día está pensada esta receta?', opciones: ['Para una merienda saludable o un desayuno', 'Para la medianoche', 'Para el postre de una cena de gala', 'Para guardar en un armario durante años'], opcionCorrectaIndex: 0, explicacion: 'El texto concluye: "¡disfruta tu merienda!".' },
      { id: '1p_04_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué beneficio aportan los alimentos de esta brocheta?', opciones: ['Vitaminas y energía natural para crecer fuertes', 'Grasas que sientan mal', 'Solamente azúcar procesado', 'No alimentan nada'], opcionCorrectaIndex: 0, explicacion: 'Las frutas frescas son ricas en nutrientes, vitaminas y fibra.' },
      { id: '1p_04_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es la consecuencia de seguir los pasos en orden?', opciones: ['Obtener una brocheta vistosa, deliciosa y bien presentada', 'Que la fruta se estropee', 'Que se rompa el plato', 'Que no quepa en el palito'], opcionCorrectaIndex: 0, explicacion: 'Seguir instrucciones paso a paso asegura el éxito de la receta.' },
      { id: '1p_04_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué tipo de texto acabas de leer?', opciones: ['Un texto instructivo (receta paso a paso)', 'Un cuento de hadas con dragones', 'Una poesía que rima en cada verso', 'Un anuncio de televisión'], opcionCorrectaIndex: 0, explicacion: 'Es una receta que guía paso a paso cómo preparar un plato.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Vocabulario de la cocina',
        instrucciones: 'Relaciona cada acción con su significado.',
        parejas: [
          { palabra: 'Ensartar', definicion: 'Atravesar la fruta con un palito' },
          { palabra: 'Rodaja', definicion: 'Pieza redonda y fina cortada' },
          { palabra: 'Pepita', definicion: 'Semilla pequeña que tienen las frutas' },
          { palabra: 'Pelar', definicion: 'Quitar la piel o cáscara a un alimento' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazafrutas al revés',
        instrucciones: 'Descifra el nombre de las frutas.',
        palabrasAlReves: [
          { invertida: 'SAVU', correcta: 'UVAS', pista: 'Fruta pequeña y dulce' },
          { invertida: 'ASERF', correcta: 'FRESA', pista: 'Fruta roja con semillitas' },
          { invertida: 'ONATÁLP', correcta: 'PLÁTANO', pista: 'Fruta amarilla que se pela fácil' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Palabras con R suave y RR fuerte',
        instrucciones: 'Selecciona r o rr.',
        reglaExplicada: 'Entre vocales, escribimos R para sonido suave (rodaja, fruta) y RR para sonido fuerte (brocheta de fresas rojas).',
        ejerciciosHuecos: [
          { fraseConHueco: 'Corta el plátano en ___odajas.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'rodajas', explicacionRegla: 'Al principio de palabra el sonido fuerte siempre se escribe con una sola R.' },
          { fraseConHueco: 'Seis fresas ___ojas y ricas.', opciones: ['r', 'rr'], opcionCorrecta: 'r', palabraCompleta: 'rojas', explicacionRegla: 'Al inicio de palabra nunca se escribe rr.' },
        ],
      },
    },
  },

  // 5. Expositivo / Científico
  {
    id: 'est_1p_act_05',
    numero: 5,
    curso: '1º Primaria',
    titulo: 'Las abejas y la miel',
    tipologia: 'lineal_expositivo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Pequeños secretos de la naturaleza',
    autor: 'Museo de Ciencias Naturales',
    totalPalabras: 64,
    textoCompleto:
      'Las abejas son insectos voladores con rayas amarillas y negras en el abdomen. Viven juntas en colmenas y trabajan en equipo. Vuelan de flor en flor para recoger néctar dulce con sus patitas peludas. Con ese jugo preparan miel dorada en celdas de cera. Además, llevan polen a otras plantas para que nazcan ricas manzanas y sabrosas fresas en el huerto.',
    preguntasDiez: [
      { id: '1p_05_q1', tipo: 'literal', numero: 1, enunciado: '¿De qué colores son las rayas de las abejas?', opciones: ['Amarillas y negras', 'Rojas y blancas', 'Azules y verdes', 'Moradas y rosas'], opcionCorrectaIndex: 0, explicacion: 'Tienen rayas amarillas y negras en el abdomen.' },
      { id: '1p_05_q2', tipo: 'literal', numero: 2, enunciado: '¿Cómo se llama la casa donde viven las abejas?', opciones: ['Colmena', 'Madriguera', 'Cueva', 'Nido de paja'], opcionCorrectaIndex: 0, explicacion: 'El texto dice expresamente: "Viven juntas en colmenas".' },
      { id: '1p_05_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué líquido dulce recogen de las flores?', opciones: ['Néctar dulce', 'Agua de lluvia', 'Leche de vaca', 'Aceite de oliva'], opcionCorrectaIndex: 0, explicacion: 'Recogen el néctar dulce con sus patitas.' },
      { id: '1p_05_q4', tipo: 'literal', numero: 4, enunciado: '¿En qué material construyen las celdas para guardar la miel?', opciones: ['En cera', 'En barro seco', 'En hojas secas', 'En lana'], opcionCorrectaIndex: 0, explicacion: 'Guardan la miel en celdas fabricadas con cera.' },
      { id: '1p_05_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué son tan importantes las abejas para las plantas?', opciones: ['Porque transportan polen para que nazcan frutos', 'Porque comen las hojas malas', 'Porque dan sombra a las raíces', 'Porque cantan canciones'], opcionCorrectaIndex: 0, explicacion: 'La polinización permite la fecundación de flores y frutos.' },
      { id: '1p_05_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Cómo trabajan las abejas según el texto?', opciones: ['Trabajan unidas en equipo', 'Cada una trabaja sola sin hablar', 'Se pelean entre ellas', 'Duermen todo el verano'], opcionCorrectaIndex: 0, explicacion: 'El texto subraya que trabajan en equipo en la colmena.' },
      { id: '1p_05_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué sucedería si no hubiera abejas en el campo?', opciones: ['Habría muchas menos flores y frutas en los árboles', 'Los árboles crecerían más rápido', 'No pasaría nada', 'Habría más miel en las tiendas'], opcionCorrectaIndex: 0, explicacion: 'Sin polinizadores se reduce la reproducción vegetal.' },
      { id: '1p_05_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué sabor tiene la miel que fabrican?', opciones: ['Dulce y agradable', 'Salado como el mar', 'Amargo como el café', 'Picante como la pimienta'], opcionCorrectaIndex: 0, explicacion: 'Al provenir del néctar azucarado es un alimento dulce.' },
      { id: '1p_05_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es la causa de que nazcan manzanas y fresas en el huerto?', opciones: ['El transporte de polen que hacen las abejas al visitar las flores', 'El calor del plástico', 'La miel guardada en los tarros', 'El color negro de las alas'], opcionCorrectaIndex: 0, explicacion: 'El polen trasladado fecunda los brotes frutales.' },
      { id: '1p_05_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cuál es la intención principal de este texto?', opciones: ['Enseñar cómo viven las abejas y su gran valor en la naturaleza', 'Vender tarros de miel', 'Explicar cómo cazar insectos', 'Contar un chiste sobre flores'], opcionCorrectaIndex: 0, explicacion: 'Es un texto divulgativo para aprender sobre la ecología de las abejas.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras del panal',
        instrucciones: 'Empareja cada concepto con su definición.',
        parejas: [
          { palabra: 'Colmena', definicion: 'Morada donde vive la comunidad de abejas' },
          { palabra: 'Néctar', definicion: 'Líquido azucarado de las flores' },
          { palabra: 'Polen', definicion: 'Polvillo de las flores que ayuda a nacer frutos' },
          { palabra: 'Cera', definicion: 'Sustancia que usan para hacer sus casillas' },
        ],
      },
      agilidadOcular: {
        tipo: 'ordenar_silabas',
        titulo: 'Reconstruye las palabras de la colmena',
        instrucciones: 'Coloca las sílabas en el orden correcto.',
        silabasDesordenadas: [
          { silabas: ['BE', 'A', 'JA'], palabraCompleta: 'ABEJA', pista: 'Insecto que produce miel' },
          { silabas: ['ME', 'COL', 'NA'], palabraCompleta: 'COLMENA', pista: 'Vivienda de las abejas' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'homofonas_en_contexto',
        titulo: 'Elegir la palabra precisa',
        instrucciones: 'Elige la palabra que encaja con sentido.',
        reglaExplicada: 'Elegimos la palabra con significado exacto en la oración.',
        homofonas: [
          { contextoFrase: 'La abeja vuela ___ la flor del almendro.', pareja: ['hacia', 'Asia'], opcionCorrecta: 'hacia', significadoCorrecta: 'Hacia indica dirección o destino.' },
        ],
      },
    },
  },

  // 6. Teatral / Diálogo
  {
    id: 'est_1p_act_06',
    numero: 6,
    curso: '1º Primaria',
    titulo: 'El sol y la nube perezosa',
    tipologia: 'lineal_teatral',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Pequeño teatro de cartón',
    autor: 'Teatro Escolar Infantil',
    totalPalabras: 67,
    textoCompleto:
      '(En lo alto del cielo azul. El Sol viste capa brillante de rayos dorados. La Nube Blanca bosteza estirando sus brazos esponjosos).\nSOL: —¡Despierta, amiga Nube! Los trigos del valle tienen sed y necesitan tus gotas frescas.\nNUBE: —(Frotándose los ojos con pereza) Cinco minutitos más, don Sol. Mi almohada de viento está tan blandita...\nSOL: —¡Mira a los niños con sus paraguas de colores! Quieren saltar en los charcos.',
    preguntasDiez: [
      { id: '1p_06_q1', tipo: 'literal', numero: 1, enunciado: '¿Qué viste el personaje del Sol?', opciones: ['Una capa brillante de rayos dorados', 'Un sombrero de paja', 'Un abrigo de lana roja', 'Unas botas de agua'], opcionCorrectaIndex: 0, explicacion: 'La acotación inicial indica que viste capa brillante de rayos dorados.' },
      { id: '1p_06_q2', tipo: 'literal', numero: 2, enunciado: '¿Qué le pide el Sol a la Nube?', opciones: ['Que despierte para regar los trigos', 'Que se esconda detrás de la montaña', 'Que pinte el cielo de gris', 'Que cante una canción'], opcionCorrectaIndex: 0, explicacion: 'Le pide que despierte porque los trigos tienen sed.' },
      { id: '1p_06_q3', tipo: 'literal', numero: 3, enunciado: '¿De qué es la almohada de la Nube según sus palabras?', opciones: ['De viento', 'De plumas de pato', 'De algodón dulce', 'De espuma marina'], opcionCorrectaIndex: 0, explicacion: 'La Nube dice que su almohada es de viento.' },
      { id: '1p_06_q4', tipo: 'literal', numero: 4, enunciado: '¿Qué llevan los niños en el valle?', opciones: ['Paraguas de colores', 'Cometas gigantes', 'Gafas de sol', 'Mochilas pesadas'], opcionCorrectaIndex: 0, explicacion: 'Llevan paraguas de colores para saltar en los charcos.' },
      { id: '1p_06_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué tiene sed el trigo del campo?', opciones: ['Porque no ha llovido y las plantas necesitan agua para crecer', 'Porque el río está helado', 'Porque hace mucho frío', 'Porque el campesino se fue de viaje'], opcionCorrectaIndex: 0, explicacion: 'Los campos de cultivo necesitan la lluvia para desarrollarse.' },
      { id: '1p_06_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Qué representan los textos entre paréntesis ( )?', opciones: ['Acotaciones que indican los gestos y movimientos de los actores', 'Los pensamientos secretos del público', 'Canciones que hay que gritar', 'Faltas del texto'], opcionCorrectaIndex: 0, explicacion: 'En el teatro indican cómo deben actuar los personajes.' },
      { id: '1p_06_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué actitud tiene la Nube al principio de la escena?', opciones: ['Perezosa y dormilona', 'Enérgica y enfadada', 'Asustada por un trueno', 'Triste y llorosa'], opcionCorrectaIndex: 0, explicacion: 'Bosteza y pide cinco minutos más de sueño.' },
      { id: '1p_06_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Para qué servirá la lluvia según el diálogo?', opciones: ['Para dar de beber a los campos y alegrar los juegos de los niños', 'Para inundar las casas', 'Para estropear las cosechas', 'Para romper los paraguas'], opcionCorrectaIndex: 0, explicacion: 'Riega los trigos y permite que los niños salten en los charcos.' },
      { id: '1p_06_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Por qué los niños quieren que caiga agua de la nube?', opciones: ['Para estrenar sus paraguas y divertirse jugando en los charcos', 'Para quedarse encerrados', 'Para no ir al colegio', 'Porque les gusta mojarse la ropa'], opcionCorrectaIndex: 0, explicacion: 'Desean salir con sus paraguas y saltar en el agua.' },
      { id: '1p_06_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cómo sabemos que este texto es una obra de teatro?', opciones: ['Porque aparecen los nombres de los personajes antes de cada frase y tiene acotaciones', 'Porque tiene muchas fotos', 'Porque está escrito en verso sin personajes', 'Porque es una noticia real de periódico'], opcionCorrectaIndex: 0, explicacion: 'La estructura de diálogo con nombres en mayúsculas y acotaciones es propia del género dramático.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras del escenario',
        instrucciones: 'Empareja cada palabra con su definición teatral.',
        parejas: [
          { palabra: 'Personaje', definicion: 'Ser que actúa en la historia' },
          { palabra: 'Diálogo', definicion: 'Conversación entre dos o más personajes' },
          { palabra: 'Acotación', definicion: 'Nota entre paréntesis sobre los gestos' },
          { palabra: 'Pereza', definicion: 'Ganas de no hacer nada o seguir durmiendo' },
        ],
      },
      agilidadOcular: {
        tipo: 'lectura_espiral',
        titulo: 'El camino del rayo de sol',
        instrucciones: 'Lee la frase en espiral continua y responde a la pregunta.',
        lecturaEspiral: {
          frasesContinuas: ['El sol dorado', 'llamó a la nube', 'para regar el trigo', 'y despertar el valle.'],
          preguntaReto: '¿A quién llamó el sol dorado?',
          opciones: ['A la nube blanca', 'A la luna llena', 'Al viento norte'],
          correcta: 'A la nube blanca',
        },
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Los signos de interrogación (¿ ?) y exclamación (¡ !)',
        instrucciones: 'Elige el signo adecuado para dar expresividad.',
        reglaExplicada: 'En español usamos signos dobles: uno al principio (¿ / ¡) y otro al final (? / !).',
        ejerciciosHuecos: [
          { fraseConHueco: '___Despierta, amiga Nube!', opciones: ['¡', '¿'], opcionCorrecta: '¡', palabraCompleta: '¡Despierta, amiga Nube!', explicacionRegla: 'Es una orden entusiasta con emoción, por eso lleva exclamación.' },
          { fraseConHueco: '___Quieres jugar en el charco?', opciones: ['¿', '¡'], opcionCorrecta: '¿', palabraCompleta: '¿Quieres jugar en el charco?', explicacionRegla: 'Es una pregunta, por lo que abre con signo de interrogación.' },
        ],
      },
    },
  },

  // 7. Biográfico
  {
    id: 'est_1p_act_07',
    numero: 7,
    curso: '1º Primaria',
    titulo: 'Beatrix Potter y sus conejitos pintados',
    tipologia: 'lineal_biografico',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Grandes creadores para niños',
    autor: 'Biografías Escolares',
    totalPalabras: 65,
    textoCompleto:
      'Beatrix Potter nació en Londres hace muchos años. De pequeña le encantaba observar la naturaleza y cuidar a sus animales en una casita de campo. Tenía un conejo revoltoso llamado Peter que comía lechugas del huerto. Beatrix aprendió a dibujar con acuarelas de colores y escribió cuentos preciosos para hacer sonreír a los niños enfermos. Sus libros se leen hoy en todo el mundo.',
    preguntasDiez: [
      { id: '1p_07_q1', tipo: 'literal', numero: 1, enunciado: '¿Dónde nació Beatrix Potter según el texto?', opciones: ['En Londres', 'En Madrid', 'En París', 'En Roma'], opcionCorrectaIndex: 0, explicacion: 'El texto comienza diciendo que Beatrix Potter nació en Londres.' },
      { id: '1p_07_q2', tipo: 'literal', numero: 2, enunciado: '¿Cómo se llamaba el conejo revoltoso de Beatrix?', opciones: ['Peter', 'Simón', 'Peluso', 'Toby'], opcionCorrectaIndex: 0, explicacion: 'El conejo se llamaba Peter.' },
      { id: '1p_07_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué verdura comía el conejito del huerto?', opciones: ['Lechugas', 'Zanahorias cocidas', 'Patatas fritas', 'Tomates maduros'], opcionCorrectaIndex: 0, explicacion: 'El relato relata que comía lechugas del huerto.' },
      { id: '1p_07_q4', tipo: 'literal', numero: 4, enunciado: '¿Con qué tipo de pintura ilustraba sus cuentos?', opciones: ['Con acuarelas de colores', 'Con ceras de plástico', 'Con tizas blancas', 'Con spray de pared'], opcionCorrectaIndex: 0, explicacion: 'Pintaba con acuarelas de colores.' },
      { id: '1p_07_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué escribió cuentos para los niños enfermos?', opciones: ['Para darles alegría, consuelo y entretenimiento mientras se curaban', 'Porque le obligaba un maestro', 'Para ganar un concurso de pintura', 'Porque no tenía juguetes'], opcionCorrectaIndex: 0, explicacion: 'Deseaba hacer sonreír a quienes estaban pasando por un mal momento.' },
      { id: '1p_07_q6', tipo: 'inferencial', numero: 6, enunciado: '¿En qué se inspiró Beatrix para inventar sus historias?', opciones: ['En los animales reales y plantas que cuidaba en el campo', 'En naves espaciales', 'En dibujos animados de la tele', 'En cuentos de piratas'], opcionCorrectaIndex: 0, explicacion: 'Su amor por el campo y sus propias mascotas alimentaron su imaginación.' },
      { id: '1p_07_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Cómo era el carácter de Beatrix desde su niñez?', opciones: ['Observadora, sensible y creativa', 'Perezosa y distraída', 'Brusca con los animales', 'Mentirosa'], opcionCorrectaIndex: 0, explicacion: 'Se fijaba con cariño en la naturaleza y aprendió a pintar con esmero.' },
      { id: '1p_07_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué demuestra que sus libros se lean hoy en todo el planeta?', opciones: ['Que sus historias son universales, entrañables y siguen gustando', 'Que los libros eran muy baratos', 'Que no hay otros libros en las librerías', 'Que solo los leen los adultos'], opcionCorrectaIndex: 0, explicacion: 'El éxito duradero prueba la calidad y encanto de su obra.' },
      { id: '1p_07_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál fue la causa de que Beatrix creara el famoso personaje de Peter Rabbit?', opciones: ['La convivencia cariñosa con su propio conejo revoltoso en el campo', 'Un dibujo que vio en una revista', 'Un sueño con animales gigantes', 'Un regalo de cumpleaños'], opcionCorrectaIndex: 0, explicacion: 'Cuidar a su mascota real Peter inspiró al personaje de ficción.' },
      { id: '1p_07_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué tipo de texto relata la vida de una persona real?', opciones: ['Un texto biográfico (biografía)', 'Una adivinanza popular', 'Un reglamento escolar', 'Un cuento de monstruos'], opcionCorrectaIndex: 0, explicacion: 'Una biografía narra los sucesos y logros destacados de la vida de alguien.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras del mundo del arte',
        instrucciones: 'Une cada término con su significado.',
        parejas: [
          { palabra: 'Acuarela', definicion: 'Pintura que se mezcla con agua' },
          { palabra: 'Biografía', definicion: 'Historia de la vida de una persona' },
          { palabra: 'Huerto', definicion: 'Terreno pequeño donde se cultivan verduras' },
          { palabra: 'Revoltoso', definicion: 'Que no para quieto y hace travesuras' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazador de palabras del arte',
        instrucciones: 'Descifra las palabras invertidas de la biografía.',
        palabrasAlReves: [
          { invertida: 'OJENOC', correcta: 'CONEJO', pista: 'Animal orejudo que salta' },
          { invertida: 'ORTNEP', correcta: 'PINTOR', pista: 'Persona que hace cuadros' },
          { invertida: 'ORBIL', correcta: 'LIBRO', pista: 'Objeto con páginas para leer' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'sinonimos_antonimos',
        titulo: 'Sinónimos del mundo de Beatrix',
        instrucciones: 'Elige el sinónimo que significa lo mismo.',
        reglaExplicada: 'Los sinónimos enriquecen nuestro vocabulario al hablar y escribir.',
        sinonimosAntonimos: [
          { palabraBase: 'Precioso', esSinonimo: true, opciones: ['Hermoso', 'Feo', 'Roto'], correcta: 'Hermoso' },
          { palabraBase: 'Alegre', esSinonimo: true, opciones: ['Contento', 'Triste', 'Enfadado'], correcta: 'Contento' },
        ],
      },
    },
  },

  // 8. Periodístico / Noticia escolar
  {
    id: 'est_1p_act_08',
    numero: 8,
    curso: '1º Primaria',
    titulo: 'El cole estrena hotel de insectos',
    tipologia: 'lineal_periodistico',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Periódico mural del colegio',
    autor: 'Redacción Escolar Infantil',
    totalPalabras: 63,
    textoCompleto:
      'Ayer por la tarde, los alumnos de primer curso inauguraron un hotel de insectos en el jardín del colegio. La estructura está hecha de madera reciclada, piñas de pino y cañas huecas. Servirá de refugio invernal para mariquitas, crisopas y abejas solitarias. La directora aplaudió la iniciativa y recordó que cuidar a los pequeños animales del patio protege la naturaleza.',
    preguntasDiez: [
      { id: '1p_08_q1', tipo: 'literal', numero: 1, enunciado: '¿Quién inauguró el hotel de insectos?', opciones: ['Los alumnos de primer curso', 'El cartero del barrio', 'Los bomberos de la ciudad', 'Los cocineros'], opcionCorrectaIndex: 0, explicacion: 'El texto indica que fueron los alumnos de primer curso.' },
      { id: '1p_08_q2', tipo: 'literal', numero: 2, enunciado: '¿En qué lugar del colegio se colocó la estructura?', opciones: ['En el jardín del colegio', 'En el gimnasio', 'En la cocina', 'En el tejado'], opcionCorrectaIndex: 0, explicacion: 'Se colocó en el jardín escolar.' },
      { id: '1p_08_q3', tipo: 'literal', numero: 3, enunciado: '¿De qué materiales está hecho el hotel?', opciones: ['De madera reciclada, piñas y cañas huecas', 'De cemento y hierro pesado', 'De botellas de vidrio', 'De papel de periódico'], opcionCorrectaIndex: 0, explicacion: 'Se construyó con elementos naturales y madera reciclada.' },
      { id: '1p_08_q4', tipo: 'literal', numero: 4, enunciado: '¿Para qué estación del año servirá de refugio?', opciones: ['Para el invierno', 'Para el verano', 'Para el otoño', 'Solo para un día'], opcionCorrectaIndex: 0, explicacion: 'El texto aclara: "Servirá de refugio invernal".' },
      { id: '1p_08_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué los insectos necesitan cobijo durante el invierno?', opciones: ['Porque las bajas temperaturas y las heladas pueden dañarlos', 'Porque quieren ver la televisión', 'Porque se van de fiesta', 'Porque no les gusta el sol'], opcionCorrectaIndex: 0, explicacion: 'El frío invernal obliga a los insectos a buscar lugares resguardados.' },
      { id: '1p_08_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué las piñas y cañas son ideales para ellos?', opciones: ['Porque tienen huecos estrechos y secos donde esconderse', 'Porque son de colores llamativos', 'Porque dan calor eléctrico', 'Porque huelen a perfume'], opcionCorrectaIndex: 0, explicacion: 'Los pequeños orificios imitan las grietas naturales de los árboles.' },
      { id: '1p_08_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué valor cívico promueve esta actividad escolar?', opciones: ['El respeto a la biodiversidad y el cuidado del medio ambiente', 'La compra de juguetes caros', 'El miedo a los bichos', 'Talar los árboles del patio'], opcionCorrectaIndex: 0, explicacion: 'Enseña a proteger a los animales beneficiosos del entorno escolar.' },
      { id: '1p_08_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Cómo reaccionó la directora ante el proyecto?', opciones: ['Con orgullo y felicitaciones para los niños', 'Con enfado por ensuciar el patio', 'No se enteró de la noticia', 'Mandó retirar el hotel'], opcionCorrectaIndex: 0, explicacion: 'El texto dice que aplaudió la iniciativa y recordó la importancia de cuidar el patio.' },
      { id: '1p_08_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál fue la causa de que se publicara esta noticia?', opciones: ['La inauguración exitosa del hotel ecológico construido por los alumnos', 'La rotura de una ventana', 'La llegada de un perro al colegio', 'La fiesta de fin de curso'], opcionCorrectaIndex: 0, explicacion: 'Es el hecho noticioso que se comunica a la comunidad educativa.' },
      { id: '1p_08_q10', tipo: 'global_causal', numero: 10, enunciado: '¿A qué género periodístico pertenece este texto?', opciones: ['Una noticia informativa breve', 'Un cuento de dragones', 'Una adivinanza con rima', 'Un poema de amor'], opcionCorrectaIndex: 0, explicacion: 'Informa con claridad de un acontecimiento real reciente.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Palabras de la noticia',
        instrucciones: 'Empareja cada término periodístico con su significado.',
        parejas: [
          { palabra: 'Inaugurar', definicion: 'Estrenar oficialmente algo nuevo' },
          { palabra: 'Refugio', definicion: 'Lugar seguro para protegerse del peligro' },
          { palabra: 'Reciclado', definicion: 'Material usado que se aprovecha otra vez' },
          { palabra: 'Iniciativa', definicion: 'Idea o acción que empieza un proyecto' },
        ],
      },
      agilidadOcular: {
        tipo: 'ordenar_silabas',
        titulo: 'Insectos amigos del cole',
        instrucciones: 'Ordena las sílabas para descubrir a los huéspedes del hotel.',
        silabasDesordenadas: [
          { silabas: ['MA', 'RI', 'QUI', 'TA'], palabraCompleta: 'MARIQUITA', pista: 'Insecto rojo con puntos negros' },
          { silabas: ['PI', 'ÑA'], palabraCompleta: 'PIÑA', pista: 'Fruto del pino con piñones' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Uso de la H en palabras frecuentes',
        instrucciones: 'Elige la opción correcta para escribir la palabra.',
        reglaExplicada: 'Palabras como hotel, hueco y huerto siempre se escriben con h inicial.',
        ejerciciosHuecos: [
          { fraseConHueco: 'Los niños montaron un ___otel de insectos.', opciones: ['h', 'sin h'], opcionCorrecta: 'h', palabraCompleta: 'hotel', explicacionRegla: 'Hotel procede del latín y se escribe siempre con h.' },
          { fraseConHueco: 'Las cañas tienen el interior ___ueco.', opciones: ['h', 'sin h'], opcionCorrecta: 'h', palabraCompleta: 'hueco', explicacionRegla: 'Las palabras que empiezan por los diptongos hue-, hui- llevan siempre h.' },
        ],
      },
    },
  },

  // 9. Narrativo / Fábula
  {
    id: 'est_1p_act_09',
    numero: 9,
    curso: '1º Primaria',
    titulo: 'La liebre saltarina y la tortuga Tina',
    tipologia: 'lineal_narrativo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Fábulas de Esopo adaptadas',
    autor: 'Esopo (versión infantil)',
    totalPalabras: 68,
    textoCompleto:
      'La liebre presumía de ser el animal más veloz del robledal. Un día retó a una carrera a la tortuga Tina, que caminaba con pasos lentos y seguros. Confiada en su rapidez, la liebre se echó a dormir la siesta bajo un castaño. Tina siguió caminando paso a paso sin detenerse a descansar. Cuando la liebre despertó, Tina ya cruzaba la meta con aplausos de todos los pájaros.',
    preguntasDiez: [
      { id: '1p_09_q1', tipo: 'literal', numero: 1, enunciado: '¿De qué presumía la liebre ante los demás animales?', opciones: ['De ser el animal más veloz del robledal', 'De tener las orejas más bonitas', 'De saber nadar en el río', 'De volar como un águila'], opcionCorrectaIndex: 0, explicacion: 'Presumía de su gran velocidad.' },
      { id: '1p_09_q2', tipo: 'literal', numero: 2, enunciado: '¿Cómo caminaba la tortuga Tina?', opciones: ['Con pasos lentos y seguros', 'Dando saltos gigantescos', 'Corriendo a toda prisa', 'Volando bajito'], opcionCorrectaIndex: 0, explicacion: 'El texto dice: "caminaba con pasos lentos y seguros".' },
      { id: '1p_09_q3', tipo: 'literal', numero: 3, enunciado: '¿Bajo qué árbol se quedó dormida la liebre?', opciones: ['Bajo un castaño', 'Bajo una palmera', 'Bajo un rosal', 'Bajo un naranjo'], opcionCorrectaIndex: 0, explicacion: 'Se echó a dormir la siesta bajo un castaño.' },
      { id: '1p_09_q4', tipo: 'literal', numero: 4, enunciado: '¿Quiénes aplaudieron a Tina al cruzar la meta?', opciones: ['Todos los pájaros', 'Los peces del río', 'Unos cazadores', 'Nadie'], opcionCorrectaIndex: 0, explicacion: 'El texto concluye con los aplausos de todos los pájaros.' },
      { id: '1p_09_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué decidió la liebre echarse a dormir durante la carrera?', opciones: ['Porque creía que tenía tanta ventaja que ganaría sin esfuerzo', 'Porque estaba enferma con fiebre', 'Porque se hizo de noche de repente', 'Porque le dolía una patita'], opcionCorrectaIndex: 0, explicacion: 'El exceso de confianza y el desprecio a su rival la llevaron a descuidarse.' },
      { id: '1p_09_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Qué cualidad demostró la tortuga Tina para ganar?', opciones: ['Constancia, paciencia y esfuerzo sin rendirse', 'Hacer trampas en el camino', 'Empujar a su rival', 'Tener suerte mágica'], opcionCorrectaIndex: 0, explicacion: 'Avanzar sin pausa y con constancia le permitió alcanzar la victoria.' },
      { id: '1p_09_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué error cometió la liebre?', opciones: ['Subestimar a su compañera y confiarse demasiado', 'Correr demasiado rápido al principio', 'Beber agua fría', 'No llevar zapatillas'], opcionCorrectaIndex: 0, explicacion: 'Burlarse de los demás y no esforzarse es un grave fallo.' },
      { id: '1p_09_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Cómo debió sentirse la liebre al despertar y ver la meta?', opciones: ['Avergonzada por su soberbia y sorprendida', 'Feliz por la victoria de Tina', 'Sin importarle nada', 'Con ganas de volver a dormir'], opcionCorrectaIndex: 0, explicacion: 'Comprobó que su orgullo la había hecho perder.' },
      { id: '1p_09_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál fue la causa de la victoria de Tina?', opciones: ['Su perseverancia continua sin detenerse frente a la pereza de la liebre', 'Que la liebre se marchó a otra ciudad', 'Que el camino era cuesta abajo', 'Que los pájaros la llevaron en volandas'], opcionCorrectaIndex: 0, explicacion: 'La constancia vence a la soberbia confiada.' },
      { id: '1p_09_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cuál es la moraleja o enseñanza de esta fábula?', opciones: ['El esfuerzo y la constancia valen más que presumir y descuidarse', 'Las tortugas corren más rápido que las liebres siempre', 'Dormir la siesta es malo para la salud', 'No se debe correr por el bosque'], opcionCorrectaIndex: 0, explicacion: 'Enseña el valor de la perseverancia y la humildad en cualquier tarea.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Valores de la fábula',
        instrucciones: 'Une cada término con su significado.',
        parejas: [
          { palabra: 'Presumir', definicion: 'Alardear y creerse mejor que los demás' },
          { palabra: 'Constancia', definicion: 'Seguir trabajando sin parar hasta lograr la meta' },
          { palabra: 'Robledal', definicion: 'Bosque formado principalmente por robles' },
          { palabra: 'Meta', definicion: 'Línea final donde termina una carrera' },
        ],
      },
      agilidadOcular: {
        tipo: 'sopa_letras',
        titulo: 'Sopa de letras: La carrera del bosque',
        instrucciones: 'Encuentra las 4 palabras de la fábula en la cuadrícula.',
        sopaLetras: {
          filas: 6,
          columnas: 6,
          tematica: 'Fábula de la liebre y la tortuga',
          palabrasOcultas: ['LIEBRE', 'TORTUGA', 'META', 'PASO'],
          matriz: [
            ['L', 'I', 'E', 'B', 'R', 'E'],
            ['T', 'O', 'R', 'T', 'U', 'G'],
            ['M', 'E', 'T', 'A', 'A', 'A'],
            ['P', 'A', 'S', 'O', 'X', 'Y'],
            ['B', 'O', 'S', 'Q', 'U', 'E'],
            ['R', 'O', 'B', 'L', 'E', 'S'],
          ],
        },
      },
      ortografiaVocabulario: {
        tipo: 'sinonimos_antonimos',
        titulo: 'Antónimos de velocidad',
        instrucciones: 'Elige la palabra contraria (antónimo).',
        reglaExplicada: 'Los antónimos expresan ideas contrarias u opuestas.',
        sinonimosAntonimos: [
          { palabraBase: 'Rápido', esSinonimo: false, opciones: ['Lento', 'Veloz', 'Ágil'], correcta: 'Lento' },
          { palabraBase: 'Dormir', esSinonimo: false, opciones: ['Despertar', 'Soñar', 'Descansar'], correcta: 'Despertar' },
        ],
      },
    },
  },

  // 10. Descriptivo / Lugar
  {
    id: 'est_1p_act_10',
    numero: 10,
    curso: '1º Primaria',
    titulo: 'El rincón de lectura del aula',
    tipologia: 'lineal_descriptivo',
    categoriaTipologia: 'lineal',
    obraReferencia: 'Espacios que enseñan',
    autor: 'Equipo Pedagógico',
    totalPalabras: 62,
    textoCompleto:
      'En una esquina luminosa de nuestra clase tenemos el rincón de lectura. El suelo está cubierto por una alfombra redonda de rayas verdes y naranjas. Hay cuatro cojines esponjosos con forma de estrella amarilla y una estantería baja de madera clara. En las baldas descansan libros desplegables con solapas mágicas, cuentos de animales simpáticos y atlas ilustrados con dibujos de planetas.',
    preguntasDiez: [
      { id: '1p_10_q1', tipo: 'literal', numero: 1, enunciado: '¿En qué lugar de la clase está el rincón de lectura?', opciones: ['En una esquina luminosa', 'Junto a la papelera del patio', 'En el pasillo oscuro', 'Detrás de la puerta cerrada'], opcionCorrectaIndex: 0, explicacion: 'El texto comienza diciendo que está en una esquina luminosa.' },
      { id: '1p_10_q2', tipo: 'literal', numero: 2, enunciado: '¿De qué colores es la alfombra del suelo?', opciones: ['De rayas verdes y naranjas', 'Completamente negra', 'Azul marino lisa', 'De cuadros rojos'], opcionCorrectaIndex: 0, explicacion: 'Tiene rayas verdes y naranjas.' },
      { id: '1p_10_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué forma tienen los cuatro cojines?', opciones: ['Forma de estrella amarilla', 'Forma de corazón rojo', 'Forma de nube gris', 'Forma de balón de fútbol'], opcionCorrectaIndex: 0, explicacion: 'Tienen forma de estrella amarilla.' },
      { id: '1p_10_q4', tipo: 'literal', numero: 4, enunciado: '¿Por qué la estantería es baja?', opciones: ['Para que los niños pequeños alcancen los libros sin peligro', 'Porque se rompió una pata', 'Porque no había madera suficiente', 'Para esconderla debajo de la mesa'], opcionCorrectaIndex: 0, explicacion: 'Las estanterías a la altura de los niños fomentan la autonomía.' },
      { id: '1p_10_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Qué sensación transmite este rincón de la clase?', opciones: ['Acogedora, tranquila y apetecible para leer', 'Fría y desagradable', 'De miedo y oscuridad', 'De ruido y desorden'], opcionCorrectaIndex: 0, explicacion: 'Los colores, la luz y los cojines blandos crean un ambiente cálido.' },
      { id: '1p_10_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué los libros tienen "solapas mágicas"?', opciones: ['Porque al levantarlas descubres dibujos y sorpresas divertidas', 'Porque vuelan por la clase', 'Porque echan fuego', 'Porque no se pueden abrir'], opcionCorrectaIndex: 0, explicacion: 'Los libros interactivos con solapas estimulan la curiosidad infantil.' },
      { id: '1p_10_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué norma es importante cumplir en el rincón de lectura?', opciones: ['Hablar en voz baja y cuidar los libros con cariño', 'Gritar muy fuerte', 'Pisar los libros con los zapatos sucios', 'Comer caramelos pegajosos'], opcionCorrectaIndex: 0, explicacion: 'El silencio y el cuidado de los materiales son básicos en la biblioteca.' },
      { id: '1p_10_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué pueden aprender los niños con los atlas ilustrados?', opciones: ['Conocer los planetas y los continentes del mundo', 'A fabricar cohetes espaciales de metal', 'A reparar coches', 'A cocinar pizzas'], opcionCorrectaIndex: 0, explicacion: 'Los atlas enseñan geografía y astronomía adaptada.' },
      { id: '1p_10_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Por qué se crea un rincón de lectura en el aula?', opciones: ['Para despertar el amor por la lectura y ofrecer un espacio de calma', 'Para castigar a los alumnos revoltosos', 'Para guardar las escobas', 'Para no tener que dar clase'], opcionCorrectaIndex: 0, explicacion: 'Promueve el hábito lector y el placer de descubrir libros.' },
      { id: '1p_10_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Cuál es la función principal de este texto?', opciones: ['Describir cómo es un espacio acogedor del colegio', 'Contar una leyenda antigua', 'Explicar cómo montar un mueble con tornillos', 'Criticar a los niños que no leen'], opcionCorrectaIndex: 0, explicacion: 'Describe los elementos, colores y materiales del rincón del aula.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Objetos del rincón lector',
        instrucciones: 'Une cada elemento con su uso.',
        parejas: [
          { palabra: 'Alfombra', definicion: 'Tejido suave para sentarse en el suelo' },
          { palabra: 'Cojín', definicion: 'Almohadón blando para estar cómodo' },
          { palabra: 'Estantería', definicion: 'Mueble con baldas para colocar libros' },
          { palabra: 'Solapa', definicion: 'Pestaña de papel que se levanta para mirar' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazador de palabras del aula',
        instrucciones: 'Descifra las palabras que están al revés.',
        palabrasAlReves: [
          { invertida: 'ESALC', correcta: 'CLASE', pista: 'Habitación donde aprendemos' },
          { invertida: 'AMROFLA', correcta: 'ALFOMBRA', pista: 'Cubre el suelo del rincón' },
          { invertida: 'ALLERTSE', correcta: 'ESTRELLA', pista: 'Forma de los cojines amarillos' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Uso de la LL en palabras cotidianas',
        instrucciones: 'Elige la opción correcta para escribir la palabra.',
        reglaExplicada: 'Palabras como estrella, amarillo y silla se escriben con ll.',
        ejerciciosHuecos: [
          { fraseConHueco: 'Los cojines tienen forma de estre___a.', opciones: ['ll', 'y'], opcionCorrecta: 'll', palabraCompleta: 'estrella', explicacionRegla: 'La palabra estrella se escribe con ll.' },
          { fraseConHueco: 'Los cojines son de color amari___o.', opciones: ['ll', 'y'], opcionCorrecta: 'll', palabraCompleta: 'amarillo', explicacionRegla: 'El color amarillo y sus derivados se escriben con ll.' },
        ],
      },
    },
  },

  // 11. NO LINEAL - Infografía: El ciclo del agua
  {
    id: 'est_1p_act_11',
    numero: 11,
    curso: '1º Primaria',
    titulo: 'El viaje mágico de la gotita de agua',
    tipologia: 'no_lineal_infografia',
    categoriaTipologia: 'no_lineal',
    obraReferencia: 'Infografías de Ciencias para Primaria',
    autor: 'Aula de la Naturaleza',
    totalPalabras: 65,
    textoCompleto:
      'INFOGRAFÍA EDUCATIVA: EL CICLO DEL AGUA.\n1. Evaporación: El sol calienta el mar y la gotita sube al cielo como vapor invisible.\n2. Condensación: En lo alto hace frío; muchas gotas se juntan y forman nubes esponjosas.\n3. Precipitación: La nube pesa mucho y las gotas caen a la tierra en forma de lluvia o nieve.\n4. Retorno: El río lleva el agua de vuelta al mar.',
    infografiaData: [
      { seccion: 'Paso 1', icono: '☀️', titulo: 'Evaporación', contenido: 'El sol calienta el mar y la gotita sube al cielo convertida en vapor.', datoDestacado: 'Sube hacia arriba' },
      { seccion: 'Paso 2', icono: '☁️', titulo: 'Condensación', contenido: 'Arriba hace frío; las gotas se abrazan y forman nubes esponjosas.', datoDestacado: 'Nace la nube' },
      { seccion: 'Paso 3', icono: '🌧️', titulo: 'Precipitación', contenido: 'Las nubes se llenan y caen gotas de lluvia o copos de nieve.', datoDestacado: 'Cae la lluvia' },
      { seccion: 'Paso 4', icono: '🌊', titulo: 'Retorno', contenido: 'El arroyo y el río devuelven el agua limpia al gran océano.', datoDestacado: 'Vuelta al mar' },
    ],
    preguntasDiez: [
      { id: '1p_11_q1', tipo: 'literal', numero: 1, enunciado: '¿Qué elemento calienta el mar en el paso 1?', opciones: ['El sol', 'La luna', 'El viento', 'Una bombilla'], opcionCorrectaIndex: 0, explicacion: 'La infografía dice que el sol calienta el mar.' },
      { id: '1p_11_q2', tipo: 'literal', numero: 2, enunciado: '¿Cómo sube la gotita al cielo?', opciones: ['Como vapor invisible', 'En un globo de feria', 'En un avión', 'Subiendo por una escalera'], opcionCorrectaIndex: 0, explicacion: 'Sube transformada en vapor invisible por el calor.' },
      { id: '1p_11_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué se forma cuando muchas gotitas se juntan en lo alto?', opciones: ['Nubes esponjosas', 'Pájaros de fuego', 'Cometas de juguete', 'Arcoíris de noche'], opcionCorrectaIndex: 0, explicacion: 'La condensación forma nubes esponjosas.' },
      { id: '1p_11_q4', tipo: 'literal', numero: 4, enunciado: '¿Quién lleva el agua de regreso al mar en el paso 4?', opciones: ['El río', 'Un camión cisterna', 'Un tren veloz', 'Un helicóptero'], opcionCorrectaIndex: 0, explicacion: 'El río y los arroyos transportan el agua al mar.' },
      { id: '1p_11_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué se llama a este proceso "un ciclo"?', opciones: ['Porque nunca termina y siempre vuelve a empezar en círculo', 'Porque tiene ruedas como una bicicleta', 'Porque solo ocurre una vez cada mil años', 'Porque solo pasa en verano'], opcionCorrectaIndex: 0, explicacion: 'Un ciclo es un camino continuo que se repite sin fin.' },
      { id: '1p_11_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué en lugar de lluvia a veces cae nieve?', opciones: ['Porque en el cielo hace tanto frío que las gotas se congelan', 'Porque alguien tira harina desde arriba', 'Porque las nubes se rompen en pedazos', 'Porque el sol se apaga'], opcionCorrectaIndex: 0, explicacion: 'Con temperaturas bajo cero el agua líquida se convierte en cristales de nieve.' },
      { id: '1p_11_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué formato de lectura presenta esta información?', opciones: ['Una infografía con pasos numerados, iconos y textos breves', 'Una carta escrita a mano', 'Un poema con rimas', 'Una novela larga sin dibujos'], opcionCorrectaIndex: 0, explicacion: 'Es un formato no lineal visual que organiza los datos en pasos.' },
      { id: '1p_11_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué pasaría si el sol no calentara el agua del mar?', opciones: ['No se evaporaría agua y no habría nubes ni lluvias', 'Llovería mucho más', 'El mar se secaría enseguida', 'El agua se volvería dulce'], opcionCorrectaIndex: 0, explicacion: 'El calor solar es el motor que pone en marcha la evaporación.' },
      { id: '1p_11_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es la causa de que caigan las gotas de lluvia a la tierra?', opciones: ['Que las nubes se enfrían y se vuelven demasiado pesadas', 'Que el viento las empuja con un palo', 'Que la tierra tiene un imán', 'Que los aviones chocan con ellas'], opcionCorrectaIndex: 0, explicacion: 'El peso y la condensación provocan la precipitación.' },
      { id: '1p_11_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué enseña de forma global esta infografía?', opciones: ['Cómo viaja el agua en la naturaleza para mantener la vida en el planeta', 'Cómo nadar en la playa', 'Cómo hacer cubitos de hielo en la nevera', 'Cómo limpiar los ríos sucios'], opcionCorrectaIndex: 0, explicacion: 'Explica el ciclo hidrológico completo y su importancia.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Fases del agua',
        instrucciones: 'Empareja cada fase con lo que ocurre.',
        parejas: [
          { palabra: 'Evaporación', definicion: 'El agua líquida se convierte en vapor caliente' },
          { palabra: 'Condensación', definicion: 'El vapor se enfría y forma las nubes' },
          { palabra: 'Precipitación', definicion: 'El agua cae del cielo como lluvia o nieve' },
          { palabra: 'Retorno', definicion: 'El río viaja de vuelta hacia el mar' },
        ],
      },
      agilidadOcular: {
        tipo: 'ordenar_silabas',
        titulo: 'Las palabras del agua',
        instrucciones: 'Ordena las sílabas para formar las palabras de la infografía.',
        silabasDesordenadas: [
          { silabas: ['LLU', 'VIA'], palabraCompleta: 'LLUVIA', pista: 'Gotas de agua que caen del cielo' },
          { silabas: ['VA', 'POR'], palabraCompleta: 'VAPOR', pista: 'Agua en estado gaseoso invisible' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Palabras con B y V en el ciclo del agua',
        instrucciones: 'Elige b o v según la regla.',
        reglaExplicada: 'Escribimos V en vapor y lluvia; escribimos B en subir y nube.',
        ejerciciosHuecos: [
          { fraseConHueco: 'El agua se transforma en ___apor.', opciones: ['v', 'b'], opcionCorrecta: 'v', palabraCompleta: 'vapor', explicacionRegla: 'La palabra vapor se escribe con v.' },
          { fraseConHueco: 'Muchas gotas forman una gran nu___e.', opciones: ['b', 'v'], opcionCorrecta: 'b', palabraCompleta: 'nube', explicacionRegla: 'La palabra nube se escribe con b.' },
        ],
      },
    },
  },

  // 12. NO LINEAL - Tabla / Horario: Actividades extraescolares
  {
    id: 'est_1p_act_12',
    numero: 12,
    curso: '1º Primaria',
    titulo: 'El horario de tardes del club infantil',
    tipologia: 'no_lineal_tabla_horario',
    categoriaTipologia: 'no_lineal',
    obraReferencia: 'Tablón de anuncios del centro',
    autor: 'Coordinación de Actividades',
    totalPalabras: 58,
    textoCompleto:
      'HORARIO DE TARDES - CLUB INFANTIL EL ROBLE.\nLunes: Pintura con dedos (16:30 a 17:30) en el Aula de Plástica.\nMartes: Juegos con pelotas (16:30 a 17:30) en el Polideportivo.\nMiércoles: Cuentacuentos con marionetas (16:30 a 17:30) en la Biblioteca.\nJueves: Pequeños cocineros (16:30 a 17:30) en el Comedor.\nViernes: Cine de animación (16:30 a 17:30) en el Salón de Actos.',
    tablaData: {
      encabezados: ['Día de la semana', 'Actividad divertida', 'Horario', 'Lugar del centro'],
      filas: [
        { columna1: 'Lunes', columna2: 'Pintura con dedos', columna3: '16:30 - 17:30', columna4: 'Aula de Plástica', nota: 'Traer bata para no mancharse' },
        { columna1: 'Martes', columna2: 'Juegos con pelotas', columna3: '16:30 - 17:30', columna4: 'Polideportivo', nota: 'Llevar zapatillas deportivas' },
        { columna1: 'Miércoles', columna2: 'Cuentacuentos con títeres', columna3: '16:30 - 17:30', columna4: 'Biblioteca escolar', nota: 'Escuchar en silencio' },
        { columna1: 'Jueves', columna2: 'Pequeños cocineros', columna3: '16:30 - 17:30', columna4: 'Comedor escolar', nota: 'Lavarse las manos antes' },
        { columna1: 'Viernes', columna2: 'Cine de animación', columna3: '16:30 - 17:30', columna4: 'Salón de Actos', nota: 'Proyección infantil' },
      ],
    },
    preguntasDiez: [
      { id: '1p_12_q1', tipo: 'literal', numero: 1, enunciado: '¿Qué actividad hay los lunes?', opciones: ['Pintura con dedos', 'Juegos con pelotas', 'Cine de animación', 'Cocina'], opcionCorrectaIndex: 0, explicacion: 'En la fila del lunes figura la actividad de Pintura con dedos.' },
      { id: '1p_12_q2', tipo: 'literal', numero: 2, enunciado: '¿En qué lugar se realiza el Cuentacuentos de los miércoles?', opciones: ['En la Biblioteca escolar', 'En el Polideportivo', 'En el patio de arena', 'En el tejado'], opcionCorrectaIndex: 0, explicacion: 'La tabla indica que se realiza en la Biblioteca escolar.' },
      { id: '1p_12_q3', tipo: 'literal', numero: 3, enunciado: '¿A qué hora empiezan todas las actividades por la tarde?', opciones: ['A las 16:30', 'A las 14:00', 'A las 18:00', 'A las 12:00'], opcionCorrectaIndex: 0, explicacion: 'Todas las actividades comienzan a las 16:30.' },
      { id: '1p_12_q4', tipo: 'literal', numero: 4, enunciado: '¿Qué día de la semana proyectan cine de animación?', opciones: ['Los viernes', 'Los lunes', 'Los martes', 'Los domingos'], opcionCorrectaIndex: 0, explicacion: 'El cine se proyecta los viernes en el Salón de Actos.' },
      { id: '1p_12_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Cuánto tiempo dura cada taller por la tarde?', opciones: ['Exactamente una hora (de 16:30 a 17:30)', 'Cinco horas seguidas', 'Diez minutos', 'Todo el día'], opcionCorrectaIndex: 0, explicacion: 'De 16:30 a 17:30 transcurre una hora completa (60 minutos).' },
      { id: '1p_12_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué se pide llevar bata los lunes?', opciones: ['Porque la pintura con dedos puede manchar la ropa', 'Porque hace frío en la clase', 'Porque es el uniforme de médico', 'Para dormir la siesta'], opcionCorrectaIndex: 0, explicacion: 'La bata protege la ropa escolar de las manchas de pintura.' },
      { id: '1p_12_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Cómo nos ayuda una tabla a encontrar información?', opciones: ['Permite cruzar filas y columnas de un solo vistazo rápido', 'Nos obliga a leer todo el texto diez veces', 'No ayuda nada porque no tiene dibujos', 'Es solo para números difíciles'], opcionCorrectaIndex: 0, explicacion: 'Las tablas organizan la información de manera esquemática y clara.' },
      { id: '1p_12_q8', tipo: 'inferencial', numero: 8, enunciado: 'Si a un niño le gusta preparar galletas, ¿qué día debe apuntarse?', opciones: ['Los jueves (Pequeños cocineros)', 'Los lunes', 'Los martes', 'Los viernes'], opcionCorrectaIndex: 0, explicacion: 'El taller de cocina se imparte los jueves en el comedor.' },
      { id: '1p_12_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Para qué sirve este cartel con horario en el colegio?', opciones: ['Para que los alumnos y familias elijan sus talleres favoritos y sepan dónde acudir', 'Para recordar los exámenes de lengua', 'Para vender entradas de teatro', 'Para cerrar el colegio'], opcionCorrectaIndex: 0, explicacion: 'Comunica la oferta extraescolar y los horarios de forma accesible.' },
      { id: '1p_12_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué tipo de texto no lineal organiza los datos en filas y columnas?', opciones: ['Una tabla u horario escolar', 'Una carta personal', 'Un cuento popular', 'Un cómic de risa'], opcionCorrectaIndex: 0, explicacion: 'Las tablas u horarios son textos discontinuos organizados en celdas.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Días y talleres',
        instrucciones: 'Empareja cada taller con su lugar adecuado.',
        parejas: [
          { palabra: 'Plástica', definicion: 'Lugar con caballetes y pinturas de colores' },
          { palabra: 'Biblioteca', definicion: 'Lugar silencioso lleno de libros y títeres' },
          { palabra: 'Polideportivo', definicion: 'Pabellón cubierto para hacer deporte' },
          { palabra: 'Comedor', definicion: 'Espacio higiénico para preparar y tomar alimentos' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazador de días de la semana',
        instrucciones: 'Descubre los nombres de los días que están al revés.',
        palabrasAlReves: [
          { invertida: 'SENUL', correcta: 'LUNES', pista: 'Primer día de la semana escolar' },
          { invertida: 'SETRAM', correcta: 'MARTES', pista: 'Segundo día lectivo' },
          { invertida: 'SENREIV', correcta: 'VIERNES', pista: 'Último día antes del fin de semana' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Las mayúsculas en los nombres de espacios',
        instrucciones: 'Elige la opción correcta.',
        reglaExplicada: 'Escribimos con mayúscula inicial nombres propios de lugares singulares como Biblioteca Escolar o Polideportivo.',
        ejerciciosHuecos: [
          { fraseConHueco: 'El taller de cocina es en el ___omedor.', opciones: ['C', 'c'], opcionCorrecta: 'C', palabraCompleta: 'Comedor', explicacionRegla: 'En el encabezado del cartel va con mayúscula.' },
          { fraseConHueco: 'Los lunes toca clase en ___lástica.', opciones: ['P', 'p'], opcionCorrecta: 'P', palabraCompleta: 'Plástica', explicacionRegla: 'Nombre del aula especializada.' },
        ],
      },
    },
  },

  // 13. NO LINEAL - Esquema / Mapa de ideas: Las estaciones del año
  {
    id: 'est_1p_act_13',
    numero: 13,
    curso: '1º Primaria',
    titulo: 'El círculo de las cuatro estaciones',
    tipologia: 'no_lineal_esquema_mapa',
    categoriaTipologia: 'no_lineal',
    obraReferencia: 'Cuaderno de Ciencias Sociales 1º',
    autor: 'Ediciones Didácticas',
    totalPalabras: 64,
    textoCompleto:
      'ESQUEMA: EL GIRO DE LAS ESTACIONES DEL AÑO.\nPrimavera: El campo florece, nacen mariposas y el sol calienta con suavidad.\nVerano: Los días son muy largos, hace mucho calor y vamos a la playa o piscina.\nOtoño: Las hojas de los árboles caen doradas y maduran ricas castañas en el bosque.\nInvierno: Hace mucho frío, nieva en las cumbres y usamos abrigo gordo y bufanda.',
    esquemaData: [
      { paso: 1, etiqueta: 'Primavera', descripcion: 'Florecen los almendros, vuelven las golondrinas y nacen flores de mil colores.', conexion: 'Da paso al Verano con más calor' },
      { paso: 2, etiqueta: 'Verano', descripcion: 'Días con mucho sol, vacaciones escolares, juegos en el agua y frutas frescas.', conexion: 'Las noches se alargan hacia el Otoño' },
      { paso: 3, etiqueta: 'Otoño', descripcion: 'El viento tira las hojas marrones, llueve en el campo y comemos frutos secos.', conexion: 'Bajan las temperaturas hacia el Invierno' },
      { paso: 4, etiqueta: 'Invierno', descripcion: 'Días cortos y fríos, bufandas de lana, copos de nieve y juegos en casa.', conexion: 'Vuelve a brotar la Primavera' },
    ],
    preguntasDiez: [
      { id: '1p_13_q1', tipo: 'literal', numero: 1, enunciado: '¿Qué estación viene después de la primavera en el esquema?', opciones: ['El verano', 'El invierno', 'El otoño', 'La navidad'], opcionCorrectaIndex: 0, explicacion: 'El paso 2 del esquema sitúa el verano tras la primavera.' },
      { id: '1p_13_q2', tipo: 'literal', numero: 2, enunciado: '¿Qué fruto madura en los bosques durante el otoño?', opciones: ['Ricas castañas', 'Cerezas de verano', 'Sandías gigantes', 'Fresas silvestres'], opcionCorrectaIndex: 0, explicacion: 'El texto señala que en otoño maduran ricas castañas.' },
      { id: '1p_13_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué prendas de ropa usamos para abrigarnos en invierno?', opciones: ['Abrigo gordo y bufanda', 'Bañador y chanclas de agua', 'Camiseta de tirantes', 'Gorra con visera'], opcionCorrectaIndex: 0, explicacion: 'El texto cita el abrigo gordo y la bufanda de lana.' },
      { id: '1p_13_q4', tipo: 'literal', numero: 4, enunciado: '¿Cómo son los días durante el verano?', opciones: ['Días muy largos con mucho calor', 'Días oscuros y con nieve', 'Días congelados', 'Días con niebla espesa'], opcionCorrectaIndex: 0, explicacion: 'El esquema indica: "Los días son muy largos, hace mucho calor".' },
      { id: '1p_13_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué caen las hojas de muchos árboles en otoño?', opciones: ['Porque los árboles ahorran agua y energía ante el frío del invierno', 'Porque las rompen los pájaros', 'Porque pesan mucho', 'Porque no quieren tener hojas'], opcionCorrectaIndex: 0, explicacion: 'Los árboles de hoja caduca pierden su follaje para protegerse de las heladas.' },
      { id: '1p_13_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Por qué después del invierno vuelve a empezar la primavera?', opciones: ['Porque la Tierra gira de forma constante alrededor del Sol en un ciclo continuo', 'Porque la nieve se aburre', 'Porque los relojes vuelven atrás', 'Por casualidad'], opcionCorrectaIndex: 0, explicacion: 'El movimiento orbital del planeta marca el regreso cíclico de las estaciones.' },
      { id: '1p_13_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué ventaja tiene un mapa o esquema de ideas frente a un texto largo?', opciones: ['Permite ver la relación entre los elementos con flechas y cajas fáciles de recordar', 'No tiene palabras', 'Solo sirve para pintar con rotulador', 'Es más difícil de leer'], opcionCorrectaIndex: 0, explicacion: 'Los mapas conceptuales muestran la estructura de forma visual e intuitiva.' },
      { id: '1p_13_q8', tipo: 'inferencial', numero: 8, enunciado: '¿En qué estación del año solemos tener vacaciones escolares largas?', opciones: ['En verano', 'En otoño', 'En noviembre', 'En febrero'], opcionCorrectaIndex: 0, explicacion: 'Las vacaciones escolares de fin de curso se disfrutan en los meses de verano.' },
      { id: '1p_13_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es la causa del cambio continuo de estaciones?', opciones: ['El movimiento de traslación de la Tierra alrededor del Sol', 'Que los campesinos cambian de cosecha', 'Que las nubes se mueven con prisa', 'El viento del norte'], opcionCorrectaIndex: 0, explicacion: 'La inclinación terrestre y la órbita solar generan las cuatro estaciones.' },
      { id: '1p_13_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué enseña en su conjunto este esquema visual?', opciones: ['Las cuatro estaciones del año y las transformaciones que producen en la naturaleza', 'Cómo plantar flores en macetas', 'Los tipos de nubes de tormenta', 'Cómo esquiar en las montañas'], opcionCorrectaIndex: 0, explicacion: 'Sintetiza las características distintivas de cada estación climática.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Estaciones y paisajes',
        instrucciones: 'Empareja cada estación con su característica.',
        parejas: [
          { palabra: 'Primavera', definicion: 'Brote de flores y renacer del campo' },
          { palabra: 'Verano', definicion: 'Días soleados y baños en la playa' },
          { palabra: 'Otoño', definicion: 'Hojas secas en el suelo y castañas asadas' },
          { palabra: 'Invierno', definicion: 'Frío, bufandas calientes y copos de nieve' },
        ],
      },
      agilidadOcular: {
        tipo: 'sopa_letras',
        titulo: 'Sopa de las 4 estaciones',
        instrucciones: 'Localiza las estaciones en la sopa de letras.',
        sopaLetras: {
          filas: 6,
          columnas: 6,
          tematica: 'Las 4 estaciones del año',
          palabrasOcultas: ['VERANO', 'OTOÑO', 'SOL', 'HOJA'],
          matriz: [
            ['V', 'E', 'R', 'A', 'N', 'O'],
            ['O', 'T', 'O', 'Ñ', 'O', 'S'],
            ['S', 'O', 'L', 'A', 'B', 'C'],
            ['H', 'O', 'J', 'A', 'D', 'E'],
            ['F', 'G', 'H', 'I', 'J', 'K'],
            ['L', 'M', 'N', 'O', 'P', 'Q'],
          ],
        },
      },
      ortografiaVocabulario: {
        tipo: 'sinonimos_antonimos',
        titulo: 'Contrarios de temperatura',
        instrucciones: 'Elige el antónimo correcto.',
        reglaExplicada: 'Frío y caliente son palabras opuestas.',
        sinonimosAntonimos: [
          { palabraBase: 'Frío', esSinonimo: false, opciones: ['Caliente', 'Helado', 'Fresco'], correcta: 'Caliente' },
          { palabraBase: 'Largo', esSinonimo: false, opciones: ['Corto', 'Grande', 'Inmenso'], correcta: 'Corto' },
        ],
      },
    },
  },

  // 14. NO LINEAL - Cartel / Folleto: Fiesta de la Primavera
  {
    id: 'est_1p_act_14',
    numero: 14,
    curso: '1º Primaria',
    titulo: 'Gran fiesta de la primavera en el patio',
    tipologia: 'no_lineal_cartel_folleto',
    categoriaTipologia: 'no_lineal',
    obraReferencia: 'Cartel festivo escolar',
    autor: 'Comisión de Festejos del Colegio',
    totalPalabras: 60,
    textoCompleto:
      '¡GRAN FIESTA DE LA PRIMAVERA!\nVen con tu familia al patio central del colegio este viernes 20 de marzo a las 17:00 horas.\nActividades gratuitas: concurso de sombreros de flores, carrera de sacos por parejas y merienda de bizcocho casero con zumo de naranja.\n¡Premio para los mejores disfraces! Entrada libre y gratuita para todos los alumnos.',
    cartelData: {
      encabezado: '¡GRAN FIESTA DE LA PRIMAVERA!',
      lema: '¡Ven a celebrar la estación de las flores y la amistad!',
      detalles: [
        { etiqueta: 'Fecha', valor: 'Viernes, 20 de marzo' },
        { etiqueta: 'Hora', valor: '17:00 horas (5 de la tarde)' },
        { etiqueta: 'Lugar', valor: 'Patio central del colegio' },
        { etiqueta: 'Precio', valor: '¡Entrada gratuita!' },
      ],
      avisoImportante: 'No olvides traer tu sombrero decorado con flores hechas de papel.',
    },
    preguntasDiez: [
      { id: '1p_14_q1', tipo: 'literal', numero: 1, enunciado: '¿Qué día de la semana se celebra la fiesta?', opciones: ['Este viernes', 'El próximo martes', 'Un domingo por la mañana', 'El sábado'], opcionCorrectaIndex: 0, explicacion: 'El cartel anuncia la fiesta para este viernes.' },
      { id: '1p_14_q2', tipo: 'literal', numero: 2, enunciado: '¿A qué hora comienza el evento en el colegio?', opciones: ['A las 17:00 horas', 'A las 09:00 de la mañana', 'A las 12:00 del mediodía', 'A medianoche'], opcionCorrectaIndex: 0, explicacion: 'Comienza a las 17:00 horas.' },
      { id: '1p_14_q3', tipo: 'literal', numero: 3, enunciado: '¿Qué concurso divertido se organizará según el cartel?', opciones: ['Concurso de sombreros de flores', 'Concurso de saltos de trampolín', 'Carrera de bicicletas de montaña', 'Torneo de ajedrez'], opcionCorrectaIndex: 0, explicacion: 'Se convoca un concurso de sombreros de flores.' },
      { id: '1p_14_q4', tipo: 'literal', numero: 4, enunciado: '¿Cuánto cuesta la entrada para los alumnos?', opciones: ['Es libre y gratuita', 'Cuesta diez euros', 'Cuesta cinco monedas de oro', 'Hay que pagar con libros'], opcionCorrectaIndex: 0, explicacion: 'El cartel indica expresamente entrada libre y gratuita.' },
      { id: '1p_14_q5', tipo: 'inferencial', numero: 5, enunciado: '¿A quiénes invita este cartel además de a los alumnos?', opciones: ['A las familias de los escolares', 'Solo a los profesores del centro', 'A personas desconocidas de otra ciudad', 'A nadie más'], opcionCorrectaIndex: 0, explicacion: 'El texto anima: "Ven con tu familia".' },
      { id: '1p_14_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Para qué sirve un cartel colgado en la pared del colegio?', opciones: ['Para llamar la atención de la gente y comunicar un evento próximo', 'Para tapar manchas de la pared', 'Para que los pájaros no entren', 'Para no olvidar las matemáticas'], opcionCorrectaIndex: 0, explicacion: 'Los carteles publicitarios buscan informar e invitar al público.' },
      { id: '1p_14_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Qué merienda saludable y rica se ofrecerá a los asistentes?', opciones: ['Bizcocho casero con zumo de naranja recién exprimido', 'Patatas fritas de bolsa', 'Caramelos duros', 'Refrescos con gas'], opcionCorrectaIndex: 0, explicacion: 'El texto nombra bizcocho casero con zumo de naranja natural.' },
      { id: '1p_14_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Con qué materiales se sugiere decorar los sombreros?', opciones: ['Con flores hechas de papel reciclado y cartulinas de colores', 'Con piedras pesadas', 'Con flores de plástico compradas', 'Con hojas mojadas'], opcionCorrectaIndex: 0, explicacion: 'Las manualidades con flores de papel son ideales para los pequeños.' },
      { id: '1p_14_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es el motivo de celebración de esta fiesta escolar?', opciones: ['La llegada de la primavera y la convivencia alegre entre familias y escuela', 'El fin del curso escolar', 'El cumpleaños de la directora', 'La llegada del invierno'], opcionCorrectaIndex: 0, explicacion: 'Celebra la nueva estación florida y la unión comunitaria.' },
      { id: '1p_14_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué elementos hacen que un cartel sea llamativo y eficaz?', opciones: ['Letras grandes, frases cortas, colores vivos y datos claros de fecha y lugar', 'Textos diminutos en blanco y negro sin títulos', 'Muchas páginas seguidas sin dibujos', 'Palabras secretas sin sentido'], opcionCorrectaIndex: 0, explicacion: 'La tipografía clara y los datos precisos garantizan que la gente se entere bien.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Vocabulario del cartel festivo',
        instrucciones: 'Relaciona cada palabra con su definición.',
        parejas: [
          { palabra: 'Gratuito', definicion: 'Que no cuesta dinero y se disfruta sin pagar' },
          { palabra: 'Concurso', definicion: 'Juego donde se premia el trabajo más creativo' },
          { palabra: 'Cartel', definicion: 'Lámina con textos grandes para avisar a todos' },
          { palabra: 'Bizcocho', definicion: 'Dulce esponjoso horneado con harina y huevos' },
        ],
      },
      agilidadOcular: {
        tipo: 'palabras_al_reves',
        titulo: 'Cazador de palabras de la fiesta',
        instrucciones: 'Descubre las palabras invertidas en el cartel.',
        palabrasAlReves: [
          { invertida: 'ATSEIF', correcta: 'FIESTA', pista: 'Celebración alegre con juegos' },
          { invertida: 'OITERP', correcta: 'PATIO', pista: 'Lugar al aire libre del cole' },
          { invertida: 'EROLF', correcta: 'FLOR', pista: 'Parte colorida de las plantas en primavera' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Completar con Z en zumo y bizcocho',
        instrucciones: 'Selecciona z o c.',
        reglaExplicada: 'Escribimos Z delante de a, o, u en palabras como zumo, bizcocho y taza.',
        ejerciciosHuecos: [
          { fraseConHueco: 'Tomaremos ___umo de naranja.', opciones: ['z', 's'], opcionCorrecta: 'z', palabraCompleta: 'zumo', explicacionRegla: 'La palabra zumo en castellano se escribe con z.' },
          { fraseConHueco: 'Habrá rico bi___cocho casero.', opciones: ['z', 's'], opcionCorrecta: 'z', palabraCompleta: 'bizcocho', explicacionRegla: 'Bizcocho se escribe con z en su primera sílaba.' },
        ],
      },
    },
  },

  // 15. NO LINEAL - Formulario / Ficha de inscripción: Carné de biblioteca
  {
    id: 'est_1p_act_15',
    numero: 15,
    curso: '1º Primaria',
    titulo: 'Mi carné de lector de la biblioteca escolar',
    tipologia: 'no_lineal_formulario_ficha',
    categoriaTipologia: 'no_lineal',
    obraReferencia: 'Ficha de Registro de la Biblioteca',
    autor: 'Equipo de Biblioteca del Colegio',
    totalPalabras: 62,
    textoCompleto:
      'FICHA DE INSCRIPCIÓN: CARNÉ DE LECTOR DE LA BIBLIOTECA.\nNombre del alumno: Hugo Serrano Pérez.\nCurso escolar: 1.º Primaria A.\nLibro favorito: Los tres cerditos y el lobo.\nCompromiso lector: Prometo cuidar con mimo los libros prestados, no doblar las esquinas de las páginas y devolverlos antes de quince días.\nFirma del lector: (Dibujo de un ratoncito lector).',
    formularioData: {
      tituloFicha: 'SOLICITUD DEL CARNÉ DE LECTOR',
      campos: [
        { campo: 'Nombre y Apellidos', valor: 'Hugo Serrano Pérez' },
        { campo: 'Curso y Aula', valor: '1.º Primaria A' },
        { campo: 'Libro favorito', valor: 'Los tres cerditos y el lobo' },
        { campo: 'Fecha de alta', valor: '15 de octubre' },
        { campo: 'Compromiso', valor: 'Cuidar los libros y devolverlos en 15 días' },
      ],
      instruccionesRelleno: 'Rellena con letra clara y mayúscula cada casilla antes de entregar al bibliotecario.',
    },
    preguntasDiez: [
      { id: '1p_15_q1', tipo: 'literal', numero: 1, enunciado: '¿Cómo se llama el alumno que solicita el carné?', opciones: ['Hugo Serrano Pérez', 'Lucas Mateo', 'Martín Vega', 'Jon Uriarte'], opcionCorrectaIndex: 0, explicacion: 'La ficha indica con claridad: Hugo Serrano Pérez.' },
      { id: '1p_15_q2', tipo: 'literal', numero: 2, enunciado: '¿En qué curso escolar está matriculado Hugo?', opciones: ['1.º Primaria A', '3.º Primaria B', '6.º Primaria A', 'Infantil de 3 años'], opcionCorrectaIndex: 0, explicacion: 'Está en 1.º Primaria A.' },
      { id: '1p_15_q3', tipo: 'literal', numero: 3, enunciado: '¿Cuál es el libro favorito de Hugo según su ficha?', opciones: ['Los tres cerditos y el lobo', 'Caperucita Roja', 'El gato con botas', 'Pinocho'], opcionCorrectaIndex: 0, explicacion: 'Su libro favorito es Los tres cerditos y el lobo.' },
      { id: '1p_15_q4', tipo: 'literal', numero: 4, enunciado: '¿En cuántos días como máximo se compromete a devolver los libros?', opciones: ['Antes de quince días', 'Antes de un año', 'Al día siguiente obligatoriamente', 'Nunca'], opcionCorrectaIndex: 0, explicacion: 'El compromiso señala devolverlos antes de quince días.' },
      { id: '1p_15_q5', tipo: 'inferencial', numero: 5, enunciado: '¿Por qué no se deben doblar las esquinas de las páginas de un libro?', opciones: ['Porque el papel se estropea y se rompe con el tiempo', 'Porque los libros crecen si no los doblas', 'Porque pesan más doblados', 'Porque cambian de color'], opcionCorrectaIndex: 0, explicacion: 'Doblar las hojas deteriora los libros; se debe usar un marcapáginas.' },
      { id: '1p_15_q6', tipo: 'inferencial', numero: 6, enunciado: '¿Para qué sirve tener un carné de lector en el colegio?', opciones: ['Para llevarte libros a casa en préstamo y aprender a ser responsable', 'Para entrar al comedor antes que los demás', 'Para no hacer los deberes', 'Para comprar juguetes en la tienda'], opcionCorrectaIndex: 0, explicacion: 'El carné permite el préstamo domiciliario de libros de la biblioteca.' },
      { id: '1p_15_q7', tipo: 'inferencial', numero: 7, enunciado: '¿Por qué se pide rellenar el formulario con letra clara?', opciones: ['Para que los bibliotecarios puedan leer bien los datos sin equivocarse', 'Para gastar la tinta del lápiz', 'Porque los formularios se cuelgan en la pared del pueblo', 'Porque la letra pequeña no existe'], opcionCorrectaIndex: 0, explicacion: 'La legibilidad evita confusiones al registrar préstamos.' },
      { id: '1p_15_q8', tipo: 'inferencial', numero: 8, enunciado: '¿Qué valor cívico fomenta devolver los libros en el plazo acordado?', opciones: ['El compañerismo y la generosidad para que otros niños también puedan leerlos', 'La rapidez en correr', 'La pereza', 'Quedarse con las cosas ajenas'], opcionCorrectaIndex: 0, explicacion: 'Devolver los libros a tiempo garantiza que todos disfruten del fondo bibliográfico.' },
      { id: '1p_15_q9', tipo: 'global_causal', numero: 9, enunciado: '¿Cuál es el propósito fundamental de rellenar una ficha de inscripción?', opciones: ['Registrar los datos de una persona para que pueda disfrutar de un servicio ordenadamente', 'Hacer un dibujo gracioso', 'Aprender a recortar con tijeras', 'Pintar una pared'], opcionCorrectaIndex: 0, explicacion: 'Los formularios recogen información estructurada para dar acceso a un servicio.' },
      { id: '1p_15_q10', tipo: 'global_causal', numero: 10, enunciado: '¿Qué tipo de texto discontinuo es una ficha de carné?', opciones: ['Un formulario de datos y compromiso personal', 'Una receta culinaria de tartas', 'Un poema de amor', 'Una fábula con animales que vuelan'], opcionCorrectaIndex: 0, explicacion: 'Es un formulario administrativo escolar para formalizar un registro.' },
    ],
    minijuegos: {
      semantica: {
        tipo: 'emparejar_significados',
        titulo: 'Vocabulario de la biblioteca',
        instrucciones: 'Empareja cada concepto de biblioteca con su significado.',
        parejas: [
          { palabra: 'Préstamo', definicion: 'Dejar un libro a un alumno durante unos días' },
          { palabra: 'Devolver', definicion: 'Entregar de nuevo el libro prestado en la biblioteca' },
          { palabra: 'Marcapáginas', definicion: 'Tira de cartulina para señalar por dónde vas leyendo' },
          { palabra: 'Compromiso', definicion: 'Promesa formal de cumplir una norma acordada' },
        ],
      },
      agilidadOcular: {
        tipo: 'ordenar_silabas',
        titulo: 'Palabras del lector',
        instrucciones: 'Ordena las sílabas para formar la palabra del formulario.',
        silabasDesordenadas: [
          { silabas: ['CAR', 'NÉ'], palabraCompleta: 'CARNÉ', pista: 'Tarjeta que te acredita como lector' },
          { silabas: ['FIR', 'MA'], palabraCompleta: 'FIRMA', pista: 'Rúbrica que valida tu compromiso' },
        ],
      },
      ortografiaVocabulario: {
        tipo: 'completar_regla_ortografica',
        titulo: 'Regla de la M antes de P y B',
        instrucciones: 'Elige m o n según la regla.',
        reglaExplicada: 'Escribimos siempre M antes de P y B en palabras como compromiso, campo y también.',
        ejerciciosHuecos: [
          { fraseConHueco: 'Firma su co___promiso de lector.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'compromiso', explicacionRegla: 'Antes de la letra P siempre se escribe M.' },
          { fraseConHueco: 'Cuidar con mi___o los libros.', opciones: ['m', 'n'], opcionCorrecta: 'm', palabraCompleta: 'mimo', explicacionRegla: 'La palabra mimo se escribe con m.' },
        ],
      },
    },
  },
];
