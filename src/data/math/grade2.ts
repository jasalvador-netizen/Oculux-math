import type { GradeMathCurriculum } from './types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from './templates';
import { MAESTRO_GRADE_2 } from './maestroCatalog';
import { buildStaticIdealMissions } from './idealThemes';

export const GRADE_2_MATH: GradeMathCurriculum = {
  curso: '2º Primaria',
  salonJuegos: [
    {
      id: 'g2_salon_1',
      curso: '2º Primaria',
      numero: 1,
      titulo: 'Cierra la Caja (1 al 9)',
      subtitulo: 'Cierra del 1 al 9 con +, − o dados sueltos',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Agilidad mental manipulando 2 dados para cerrar del 1 al 9.',
      reglaCopiloto: 'Probad si conviene cerrar los dos dados sueltos o combinarlos con + o −.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-'], rondasObjetivo: 1 },
    },
    {
      id: 'g2_salon_2',
      curso: '2º Primaria',
      numero: 2,
      titulo: 'Rumbo al 50 con Cartas',
      subtitulo: 'Cálculo acumulado con +10 y -10',
      mecanica: 'el_99',
      objetivoCurricular: 'Sumas y restas mentales con decenas completas hasta 50.',
      reglaCopiloto: 'Anotad el acumulado tras cada jugada en el papel.',
      el99: { metaLimite: 50, rondasParaGanar: 1, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g2_salon_3',
      curso: '2º Primaria',
      numero: 3,
      titulo: 'Sudoku 4×4 de la Brújula',
      subtitulo: 'Deducción lógica sin repetir dígitos',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Pensamiento lógico y descarte sistemático.',
      reglaCopiloto: 'Explicad al grupo por qué habéis elegido esa casilla.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s4_b,
    },
    {
      id: 'g2_salon_4',
      curso: '2º Primaria',
      numero: 4,
      titulo: 'Cohete Explorador (Tangram)',
      subtitulo: 'Composición geométrica con guías',
      mecanica: 'tangram',
      objetivoCurricular: 'Simetría, giros visuales y composición de polígonos.',
      reglaCopiloto: 'Colocad primero el cuerpo central y luego las aletas.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.cohete.nombre,
        mostrarGuiasInternas: true,
        piezas: TANGRAM_SILUETAS.cohete.piezas,
      },
    },
    {
      id: 'g2_salon_5',
      curso: '2º Primaria',
      numero: 5,
      titulo: 'Cuadrado Mágico del 18',
      subtitulo: 'Reto maestro de sumas en equilibrio',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Resolución estratégica con sumas hasta 18.',
      reglaCopiloto: 'Verificad todas las filas antes de pulsar Comprobar.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm3_18,
    },
    {
      id: 'g2_salon_6',
      curso: '2º Primaria',
      numero: 6,
      titulo: 'Recta de Centenas hasta 999',
      subtitulo: 'Ordena números de tres cifras',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Valor posicional de las centenas hasta 999.',
      reglaCopiloto: 'Comparad primero las centenas en la ficha.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 1000,
        etiquetaMin: '0',
        etiquetaMax: '1000',
        elementosOrdenar: [
          { id: 'c1', etiqueta: '108', valorNumerico: 108 },
          { id: 'c2', etiqueta: '245', valorNumerico: 245 },
          { id: 'c3', etiqueta: '490', valorNumerico: 490 },
          { id: 'c4', etiqueta: '712', valorNumerico: 712 },
          { id: 'c5', etiqueta: '905', valorNumerico: 905 },
        ],
      },
    },
    {
      id: 'g2_salon_7',
      curso: '2º Primaria',
      numero: 7,
      titulo: 'Cierra la Caja Táctica',
      subtitulo: 'Combina sumas, restas o dados sueltos del 1 al 9',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Flexibilidad con sumas, restas y dos dados.',
      reglaCopiloto: 'Decidid en equipo si conviene sumar, restar los dados o cerrar ambos tal cual.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-'], rondasObjetivo: 1 },
    },
    {
      id: 'g2_salon_8',
      curso: '2º Primaria',
      numero: 8,
      titulo: 'Cuadrado Mágico del 15',
      subtitulo: 'Todas las líneas suman 15',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Cálculo mental de tres sumandos.',
      reglaCopiloto: 'Comprobad las diagonales además de filas y columnas.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm3_15,
    },
    {
      id: 'g2_salon_9',
      curso: '2º Primaria',
      numero: 9,
      titulo: 'Pez Brújula (Tangram)',
      subtitulo: 'Figuras con romboide y giros visuales',
      mecanica: 'tangram',
      objetivoCurricular: 'Transformaciones geométricas visuales en el plano.',
      reglaCopiloto: 'Observad la punta inclinada del romboide antes de girarlo.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.pez.nombre,
        mostrarGuiasInternas: true,
        piezas: TANGRAM_SILUETAS.pez.piezas,
      },
    },
    {
      id: 'g2_salon_10',
      curso: '2º Primaria',
      numero: 10,
      titulo: 'El 99 del Grumete',
      subtitulo: 'Partida completa hasta 99 sin pasarse',
      mecanica: 'el_99',
      objetivoCurricular: 'Cálculo acumulado con cambio de decena hasta 99.',
      reglaCopiloto: 'Reservad una carta de -10 o Pasar para cuando el pozo pase de 85.',
      el99: { metaLimite: 99, rondasParaGanar: 1, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g2_salon_11',
      curso: '2º Primaria',
      numero: 11,
      titulo: 'Polígonos por Número de Lados',
      subtitulo: 'Triángulos, cuadriláteros y pentágonos',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Clasificación de polígonos por lados y vértices.',
      reglaCopiloto: 'Contad los lados señalándolos uno a uno.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'tri', etiqueta: '3 lados', descripcion: '3 vértices' },
          { id: 'cua', etiqueta: '4 lados', descripcion: '4 vértices' },
          { id: 'pen', etiqueta: '5 o más lados', descripcion: '5 o más vértices' },
        ],
        elementos: [
          { id: 'g1', texto: 'Triángulo equilátero', contenedorCorrectoId: 'tri' },
          { id: 'g2', texto: 'Rombo', contenedorCorrectoId: 'cua' },
          { id: 'g3', texto: 'Pentágono', contenedorCorrectoId: 'pen' },
          { id: 'g4', texto: 'Trapecio', contenedorCorrectoId: 'cua' },
          { id: 'g5', texto: 'Hexágono', contenedorCorrectoId: 'pen' },
          { id: 'g6', texto: 'Triángulo rectángulo', contenedorCorrectoId: 'tri' },
        ],
      },
    },
    {
      id: 'g2_salon_12',
      curso: '2º Primaria',
      numero: 12,
      titulo: 'Tablas del 2, 5 y 10',
      subtitulo: 'Clasifica resultados de multiplicar',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Inicio a las tablas del 2, 5 y 10 mediante regularidades.',
      reglaCopiloto: 'Recordad en qué cifra terminan los múltiplos de 5 y los de 10.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 't2', etiqueta: 'Tabla del 2', descripcion: 'Números pares (divisibles por 2)' },
          { id: 't5', etiqueta: 'Tabla del 5', descripcion: 'Acaban en 0 o en 5 (divisibles por 5)' },
          { id: 't10', etiqueta: 'Tabla del 10', descripcion: 'Decenas exactas (divisibles por 10)' },
        ],
        elementos: [
          { id: 'm1', texto: '14', contenedorCorrectoId: 't2', contenedoresCorrectosIds: ['t2'] },
          { id: 'm2', texto: '25', contenedorCorrectoId: 't5', contenedoresCorrectosIds: ['t5'] },
          { id: 'm3', texto: '40', contenedorCorrectoId: 't10', contenedoresCorrectosIds: ['t2', 't5', 't10'] },
          { id: 'm4', texto: '18', contenedorCorrectoId: 't2', contenedoresCorrectosIds: ['t2'] },
          { id: 'm5', texto: '35', contenedorCorrectoId: 't5', contenedoresCorrectosIds: ['t5'] },
          { id: 'm6', texto: '70', contenedorCorrectoId: 't10', contenedoresCorrectosIds: ['t2', 't5', 't10'] },
        ],
      },
    },
  ],
  flashNumerico: [
    {
      id: 'g2_flash_1',
      curso: '2º Primaria',
      numero: 1,
      titulo: 'Bloques Base 10 con Centenas',
      categoria: 'subitizacion',
      tipoPredominante: 'base_10',
      exposicionDefaultMs: 2400,
      objetivoCurricular: 'Lectura rápida de placas de centena, barras de decena y cubos.',
      items: [
        { id: 'f1', tipo: 'base_10', consigna: '¿Qué número viste?', base10: { centenas: 1, decenas: 2, unidades: 4 }, opciones: ['124', '142', '214', '120'], correctaIndex: 0, explicacion: '1 centena (100) + 2 decenas (20) + 4 = 124.' },
        { id: 'f2', tipo: 'base_10', consigna: '¿Qué número representa?', base10: { centenas: 2, decenas: 0, unidades: 5 }, opciones: ['25', '250', '205', '502'], correctaIndex: 2, explicacion: '2 centenas y 5 unidades, sin decenas = 205.' },
        { id: 'f3', tipo: 'base_10', consigna: '¿Qué número viste?', base10: { centenas: 1, decenas: 4, unidades: 0 }, opciones: ['104', '140', '410', '14'], correctaIndex: 1, explicacion: '1 placa y 4 barras = 140.' },
        { id: 'f4', tipo: 'base_10', consigna: '¿Qué número viste?', base10: { centenas: 2, decenas: 3, unidades: 2 }, opciones: ['232', '322', '223', '132'], correctaIndex: 0, explicacion: '200 + 30 + 2 = 232.' },
        { id: 'f5', tipo: 'base_10', consigna: '¿Qué número representa?', base10: { centenas: 3, decenas: 1, unidades: 6 }, opciones: ['361', '136', '316', '306'], correctaIndex: 2, explicacion: '300 + 10 + 6 = 316.' },
      ],
    },
    {
      id: 'g2_flash_2',
      curso: '2º Primaria',
      numero: 2,
      titulo: 'Amigos del 100 (Decenas)',
      categoria: 'calculo_relampago',
      tipoPredominante: 'amigos_10_100',
      exposicionDefaultMs: 2000,
      objetivoCurricular: 'Complementos de decenas al 100.',
      items: [
        { id: 'f1', tipo: 'amigos_10_100', consigna: 'Amigo del 100:', expresionFlash: '40 + ? = 100', opciones: ['50', '60', '70', '40'], correctaIndex: 1, explicacion: '4 decenas + 6 decenas = 10 decenas (100).' },
        { id: 'f2', tipo: 'amigos_10_100', consigna: 'Amigo del 100:', expresionFlash: '70 + ? = 100', opciones: ['20', '30', '40', '10'], correctaIndex: 1, explicacion: '70 + 30 = 100.' },
        { id: 'f3', tipo: 'amigos_10_100', consigna: 'Amigo del 100:', expresionFlash: '25 + ? = 100', opciones: ['65', '75', '85', '55'], correctaIndex: 1, explicacion: '25 + 75 = 100.' },
        { id: 'f4', tipo: 'amigos_10_100', consigna: 'Amigo del 100:', expresionFlash: '55 + ? = 100', opciones: ['35', '45', '55', '65'], correctaIndex: 1, explicacion: '55 + 45 = 100.' },
        { id: 'f5', tipo: 'amigos_10_100', consigna: 'Amigo del 100:', expresionFlash: '90 + ? = 100', opciones: ['1', '10', '20', '0'], correctaIndex: 1, explicacion: '90 + 10 = 100.' },
      ],
    },
    ...Array.from({ length: 10 }, (_, idx) => {
      const n = idx + 3;
      const isSub = n % 2 === 1;
      return {
        id: `g2_flash_${n}`,
        curso: '2º Primaria' as const,
        numero: n,
        titulo: isSub ? `Subitización Rápida · Reto ${n}` : `Cálculo Relámpago · Reto ${n}`,
        categoria: (isSub ? 'subitizacion' : 'calculo_relampago') as 'subitizacion' | 'calculo_relampago',
        tipoPredominante: (isSub ? 'cuadricula_100' : 'dobles_mitades') as 'cuadricula_100' | 'dobles_mitades',
        exposicionDefaultMs: Math.max(1200, 2300 - n * 80),
        objetivoCurricular: 'Agilidad perceptiva y cálculo mental hasta 100.',
        items: [
          { id: 'i1', tipo: 'cuadricula_100' as const, consigna: '¿Cuántas casillas viste coloreadas?', cantidad: 35 + (n % 3) * 10, opciones: [`${25 + (n % 3) * 10}`, `${35 + (n % 3) * 10}`, `${45 + (n % 3) * 10}`, `${55 + (n % 3) * 10}`], correctaIndex: 1, explicacion: 'Cuenta las filas completas de 10 y añade las unidades.' },
          { id: 'i2', tipo: 'dobles_mitades' as const, consigna: 'Calcula el doble:', expresionFlash: `Doble de ${12 + n}`, opciones: [`${22 + 2 * n}`, `${24 + 2 * n}`, `${26 + 2 * n}`, `${20 + 2 * n}`], correctaIndex: 1, explicacion: `Doble de ${12 + n} = ${24 + 2 * n}.` },
          { id: 'i3', tipo: 'amigos_10_100' as const, consigna: 'Completa hasta 100:', expresionFlash: `${30 + n * 5} + ? = 100`, opciones: [`${70 - n * 5}`, `${60 - n * 5}`, `${80 - n * 5}`, `${50 - n * 5}`], correctaIndex: 0, explicacion: `100 - ${30 + n * 5} = ${70 - n * 5}.` },
          { id: 'i4', tipo: 'dados' as const, consigna: 'Suma los 3 dados:', dadosValores: [6, 5, 3], opciones: ['13', '14', '15', '16'], correctaIndex: 1, explicacion: '6 + 5 + 3 = 14.' },
          { id: 'i5', tipo: 'redondeo_estimacion' as const, consigna: 'Estima la suma redondeando:', expresionFlash: '49 + 21 ≈ ?', opciones: ['60', '70', '80', '90'], correctaIndex: 1, explicacion: '49 ≈ 50 y 21 ≈ 20 → 50 + 20 = 70.' },
        ],
      };
    }),
  ],
  laboratorioIdeal: buildStaticIdealMissions('2º Primaria', 'es'),
  oidoMatematico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    return {
      id: `g2_oido_${n}`,
      curso: '2º Primaria' as const,
      numero: n,
      titulo: `Crónica Matemática del Barco #${n}`,
      tematica: n % 2 === 0 ? 'Compras y Euros' : 'Medidas y Horarios',
      guionAudio:
        n % 2 === 0
          ? `La capitana Elena compró en la lonja ${12 + n} sardinas y ${8 + n} boquerones. Pagó con un billete de 20 euros y le devolvieron 5 euros.`
          : `El barco zarpó a las diez y media de la mañana. Llevaba 3 cajas con 10 brújulas en cada caja, y 4 brújulas sueltas en el timón.`,
      pistasBlocNotas:
        n % 2 === 0
          ? [`Sardinas: ${12 + n}`, `Boquerones: ${8 + n}`, 'Pago: 20 € · Vuelta: 5 €']
          : ['Salida: 10:30', n >= 10 ? '3 cajas × 10 brújulas' : '3 cajas: 10 + 10 + 10', '4 sueltas'],
      preguntas:
        n % 2 === 0
          ? [
              { id: 'q1', enunciado: '¿Cuántos euros costó realmente la compra?', opciones: ['15 €', '20 €', '25 €'], correctaIndex: 0, explicacion: 'Si pagó 20 € y le devolvieron 5 €, gastó 20 - 5 = 15 €.', errorSiFalla: 'canjes' as const },
              { id: 'q2', enunciado: '¿Cuántos peces compró en total?', opciones: [`${18 + 2 * n}`, `${20 + 2 * n}`, `${22 + 2 * n}`], correctaIndex: 1, explicacion: `${12 + n} + ${8 + n} = ${20 + 2 * n}.`, errorSiFalla: 'canjes' as const },
              { id: 'q3', enunciado: '¿Qué dato NO hace falta para saber el total de peces?', opciones: ['Las sardinas', 'El billete de 20 euros', 'Los boquerones'], correctaIndex: 1, explicacion: 'El dinero pagado no cambia la cantidad de peces.', errorSiFalla: 'datos_intrusos' as const },
            ]
          : [
              { id: 'q1', enunciado: '¿Cuántas brújulas había dentro de las 3 cajas?', opciones: ['13', '30', '34'], correctaIndex: 1, explicacion: n >= 10 ? '3 cajas de 10 son 3 × 10 = 30.' : '3 cajas con 10 en cada una: 10 + 10 + 10 = 30.', errorSiFalla: 'valor_posicional' as const },
              { id: 'q2', enunciado: 'Sumando las 4 sueltas del timón, ¿cuántas brújulas hay en total?', opciones: ['30', '34', '40'], correctaIndex: 1, explicacion: '30 + 4 = 34 brújulas.', errorSiFalla: 'valor_posicional' as const },
              { id: 'q3', enunciado: 'Si el viaje dura 1 hora, ¿a qué hora llegará si salió a las 10:30?', opciones: ['11:00', '11:30', '12:30'], correctaIndex: 1, explicacion: '10:30 + 1 hora = 11:30.', errorSiFalla: 'unidades' as const },
            ],
    };
  }),
  maestroNumero: MAESTRO_GRADE_2,
  detectiveImposibles: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const templates = [
      {
        esPosible: true,
        titulo: `Ticket de la Papelería #${n}`,
        tipoCaso: 'factura_ticket' as const,
        textoCaso: 'Ticket: 2 cuadernos a 3 € cada uno y 1 estuche de 6 €. Total pagado: 12 €.',
        herramientaRecomendada: 'balanza_logica' as const,
        datosParaHerramienta: { ladoIzq: 12, ladoIzqLabel: n >= 10 ? '2×3 + 6' : '3 + 3 + 6', ladoDer: 12, ladoDerLabel: 'Total ticket (12 €)' },
        justificacionOpciones: [
          n >= 10
            ? 'Es POSIBLE: 2 × 3 = 6 €, y 6 + 6 = 12 € exactos.'
            : 'Es POSIBLE: 3 + 3 = 6 € por los 2 cuadernos, y 6 + 6 = 12 € exactos.',
          'Es IMPOSIBLE porque 3 + 6 = 9 €.',
          'Es IMPOSIBLE porque los estuches valen más.',
        ],
        explicacionExperta: n >= 10
          ? 'La multiplicación 2 × 3 = 6 más 6 € suma exactamente 12 €.'
          : 'Sumando los 2 cuadernos (3 + 3 = 6 €) más 6 € del estuche suma exactamente 12 €.',
        errorAsociado: 'estimacion' as const,
      },
      {
        esPosible: false,
        titulo: `Pesos y Medidas Curiosos #${n}`,
        tipoCaso: 'afirmacion_medida' as const,
        textoCaso: 'Noticia de museo: «Un perro cachorro recién nacido pesó ayer 250 kilogramos en la báscula».',
        herramientaRecomendada: 'comprobador_magnitudes' as const,
        datosParaHerramienta: { valorOriginal: 250, unidadOriginal: 'kg', unidadDestino: 'g', referenciaReal: 'Un cachorro pesa entre 300 g y 1 kg.' },
        justificacionOpciones: [
          'Es IMPOSIBLE: 250 kg es el peso de un oso o un león adulto, un cachorro pesa unos pocos gramos o 1 kg.',
          'Es POSIBLE si come mucho.',
          'Es IMPOSIBLE porque los perros no se pesan en kg.',
        ],
        explicacionExperta: 'Comparando magnitudes reales, 250 kg es completamente desproporcionado para un cachorro.',
        errorAsociado: 'unidades' as const,
      },
      {
        esPosible: true,
        titulo: `Reparto de Merienda #${n}`,
        tipoCaso: 'noticia_datos' as const,
        textoCaso: 'Una caja tiene 10 galletas. Sofía comió 4 y Mateo comió 3 de la misma caja.',
        herramientaRecomendada: 'balanza_logica' as const,
        datosParaHerramienta: { ladoIzq: 7, ladoIzqLabel: '4 + 3', ladoDer: 10, ladoDerLabel: '10 galletas' },
        justificacionOpciones: [
          'Es POSIBLE: 4 + 3 = 7 galletas, y quedan 3 en la caja.',
          'Es IMPOSIBLE porque 4 + 3 = 12.',
          'Es IMPOSIBLE porque solo había 5 galletas.',
        ],
        explicacionExperta: 'Como 7 es menor que 10, el reparto es totalmente posible.',
        errorAsociado: 'estimacion' as const,
      },
      {
        esPosible: false,
        titulo: `Control del Reloj #${n}`,
        tipoCaso: 'noticia_datos' as const,
        textoCaso: 'El horario de clase indica: «El taller empieza a las 10:30, dura 30 minutos y termina a las 10:00».',
        herramientaRecomendada: 'balanza_logica' as const,
        datosParaHerramienta: { ladoIzq: 660, ladoIzqLabel: '11:00', ladoDer: 600, ladoDerLabel: '10:00' },
        justificacionOpciones: [
          'Es IMPOSIBLE: no puede terminar a las 10:00, antes de empezar a las 10:30.',
          'Es POSIBLE si el reloj va hacia atrás.',
          'Es POSIBLE porque 30 minutos restan media hora.',
        ],
        explicacionExperta: '10:30 + 30 minutos son las 11:00, nunca las 10:00.',
        errorAsociado: 'unidades' as const,
      },
    ];
    const tpl = templates[(n - 1) % templates.length];
    return {
      id: `g2_det_${n}`,
      curso: '2º Primaria' as const,
      numero: n,
      titulo: tpl.titulo,
      tipoCaso: tpl.tipoCaso,
      textoCaso: tpl.textoCaso,
      herramientaRecomendada: tpl.herramientaRecomendada,
      datosParaHerramienta: tpl.datosParaHerramienta,
      esPosible: tpl.esPosible,
      justificacionOpciones: tpl.justificacionOpciones,
      justificacionCorrectaIndex: 0,
      explicacionExperta: tpl.explicacionExperta,
      errorAsociado: tpl.errorAsociado,
    };
  }),
};
