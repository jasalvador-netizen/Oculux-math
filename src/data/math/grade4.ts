import type { GradeMathCurriculum } from './types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from './templates';
import { MAESTRO_GRADE_4 } from './maestroCatalog';
import { buildStaticIdealMissions } from './idealThemes';

export const GRADE_4_MATH: GradeMathCurriculum = {
  curso: '4º Primaria',
  salonJuegos: [
    {
      id: 'g4_salon_1',
      curso: '4º Primaria',
      numero: 1,
      titulo: 'Cierra la Caja Estratégica',
      subtitulo: 'Tablero 1-9 combinando +, −, ×, ÷ o dados sueltos en 2 rondas',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Combinatoria numérica con operaciones básicas del 1 al 9.',
      reglaCopiloto: 'Antes de cerrar, comprobad si conviene cerrar los dos dados sueltos o combinarlos con +, −, × o ÷.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 2 },
    },
    {
      id: 'g4_salon_2',
      curso: '4º Primaria',
      numero: 2,
      titulo: 'El 99 del Capitán',
      subtitulo: 'Cálculo acumulado con inversión de turno',
      mecanica: 'el_99',
      objetivoCurricular: 'Cálculo mental veloz y gestión de riesgo hasta 99.',
      reglaCopiloto: 'Calculista canta el nuevo acumulado mientras Verificador lo valida.',
      el99: { metaLimite: 99, rondasParaGanar: 1, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g4_salon_3',
      curso: '4º Primaria',
      numero: 3,
      titulo: 'Sudoku 6×6 de Navegación',
      subtitulo: 'Deducción lógica en cajas 2×3',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Razonamiento lógico y exclusión múltiple.',
      reglaCopiloto: 'Rellenad primero los números que se repiten más veces en el tablero.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s6_a,
    },
    {
      id: 'g4_salon_4',
      curso: '4º Primaria',
      numero: 4,
      titulo: 'Cohete Explorador (Solo Contorno)',
      subtitulo: 'Tangram sin guías internas',
      mecanica: 'tangram',
      objetivoCurricular: 'Descomposición mental de figuras compuestas sin ayudas.',
      reglaCopiloto: 'Calculad visualmente cómo forman un rectángulo dos triángulos pequeños.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.cohete.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.cohete.piezas,
      },
    },
    {
      id: 'g4_salon_5',
      curso: '4º Primaria',
      numero: 5,
      titulo: 'Divisores de 24 y 36',
      subtitulo: 'Clasifica divisores exactos',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Concepto de divisor y resto cero.',
      reglaCopiloto: 'Probad la división mental: si el resto no es 0, no es divisor.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'd24', etiqueta: 'Solo Divisor de 24', descripcion: 'Divide exacto a 24 pero no a 36' },
          { id: 'd36', etiqueta: 'Solo Divisor de 36', descripcion: 'Divide exacto a 36 pero no a 24' },
          { id: 'dambos', etiqueta: 'Divisor Común (24 y 36)', descripcion: 'Divide exacto a ambos' },
        ],
        elementos: [
          { id: 'dv1', texto: '8', contenedorCorrectoId: 'd24' },
          { id: 'dv2', texto: '9', contenedorCorrectoId: 'd36' },
          { id: 'dv3', texto: '12', contenedorCorrectoId: 'dambos' },
          { id: 'dv4', texto: '6', contenedorCorrectoId: 'dambos' },
          { id: 'dv5', texto: '18', contenedorCorrectoId: 'd36' },
          { id: 'dv6', texto: '24', contenedorCorrectoId: 'd24' },
        ],
      },
    },
    {
      id: 'g4_salon_6',
      curso: '4º Primaria',
      numero: 6,
      titulo: 'Recta de Décimas y Centésimas',
      subtitulo: 'Ordena decimales entre 0 y 2',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Lectura, comparación y ordenación de decimales.',
      reglaCopiloto: 'Igualad cifras añadiendo ceros mentales: 0,5 = 0,50.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 2,
        etiquetaMin: '0,0',
        etiquetaMax: '2,0',
        elementosOrdenar: [
          { id: 'dc1', etiqueta: '0,25', valorNumerico: 0.25 },
          { id: 'dc2', etiqueta: '0,8', valorNumerico: 0.8 },
          { id: 'dc3', etiqueta: '1,05', valorNumerico: 1.05 },
          { id: 'dc4', etiqueta: '1,4', valorNumerico: 1.4 },
          { id: 'dc5', etiqueta: '1,92', valorNumerico: 1.92 },
        ],
      },
    },
    {
      id: 'g4_salon_7',
      curso: '4º Primaria',
      numero: 7,
      titulo: 'Cuadrado Mágico de Durero (34)',
      subtitulo: 'Cuadrícula 4×4 con suma constante 34',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Estrategias deductivas y cálculo mental de 4 sumandos.',
      reglaCopiloto: 'Revisad también la suma de los cuatro vértices.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm4_34,
    },
    {
      id: 'g4_salon_8',
      curso: '4º Primaria',
      numero: 8,
      titulo: 'Triángulos y Cuadriláteros',
      subtitulo: 'Clasifica por lados y paralelismo',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Clasificación de triángulos y paralelogramos.',
      reglaCopiloto: 'Diferenciad entre lados iguales y lados paralelos dos a dos.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'tri_l', etiqueta: 'Triángulos (según lados)', descripcion: 'Equilátero, isósceles, escaleno' },
          { id: 'par', etiqueta: 'Paralelogramos', descripcion: 'Lados opuestos paralelos 2 a 2' },
          { id: 'nopar', etiqueta: 'No Paralelogramos', descripcion: 'Trapecio y trapezoide' },
        ],
        elementos: [
          { id: 'fg1', texto: 'Romboide', contenedorCorrectoId: 'par' },
          { id: 'fg2', texto: 'Trapecio rectángulo', contenedorCorrectoId: 'nopar' },
          { id: 'fg3', texto: 'Triángulo isósceles', contenedorCorrectoId: 'tri_l' },
          { id: 'fg4', texto: 'Rombo', contenedorCorrectoId: 'par' },
          { id: 'fg5', texto: 'Trapezoide', contenedorCorrectoId: 'nopar' },
          { id: 'fg6', texto: 'Triángulo escaleno', contenedorCorrectoId: 'tri_l' },
        ],
      },
    },
    {
      id: 'g4_salon_9',
      curso: '4º Primaria',
      numero: 9,
      titulo: 'Velero sin Guías (Tangram)',
      subtitulo: 'Composición espacial por contorno',
      mecanica: 'tangram',
      objetivoCurricular: 'Giros visuales y acoplamiento geométrico autónomo.',
      reglaCopiloto: 'Construid primero el casco inferior del barco.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.barco.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.barco.piezas,
      },
    },
    {
      id: 'g4_salon_10',
      curso: '4º Primaria',
      numero: 10,
      titulo: 'Cierra la Caja Maestro (3 Rondas)',
      subtitulo: 'Dominio de +, −, ×, ÷ y dados sueltos',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Optimización de tiradas en 3 rondas del 1 al 9.',
      reglaCopiloto: 'Buscad siempre dos formas distintas de expresar la tirada antes de elegir.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 3 },
    },
    {
      id: 'g4_salon_11',
      curso: '4º Primaria',
      numero: 11,
      titulo: 'El 99 al Mejor de 2',
      subtitulo: 'Control de pozo y cartas tácticas',
      mecanica: 'el_99',
      objetivoCurricular: 'Cálculo rápido bajo presión.',
      reglaCopiloto: 'Evitad dejar el pozo en 89 si el rival puede tener un +10.',
      el99: { metaLimite: 99, rondasParaGanar: 2, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g4_salon_12',
      curso: '4º Primaria',
      numero: 12,
      titulo: 'Sudoku 9×9 de Iniciación',
      subtitulo: 'Tu primer tablero 9×9 completo',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Lógica avanzada en cajas 3×3 del 1 al 9.',
      reglaCopiloto: 'Comprobad el dígito faltante en la caja central primero.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s9_a,
    },
  ],
  flashNumerico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const isSub = n % 2 === 1;
    return {
      id: `g4_flash_${n}`,
      curso: '4º Primaria',
      numero: n,
      titulo: isSub ? `Subitización Base 10 y % · Flash ${n}` : `Cálculo Mental y Redondeo · Flash ${n}`,
      categoria: isSub ? 'subitizacion' : 'calculo_relampago',
      tipoPredominante: isSub ? (n % 4 === 1 ? 'cuadricula_100' : 'base_10') : (n % 4 === 2 ? 'redondeo_estimacion' : 'dobles_mitades'),
      exposicionDefaultMs: Math.max(1100, 2200 - n * 80),
      objetivoCurricular: 'Lectura rápida de cuadrículas como centésimas, dobles/mitades y estimación.',
      items: [
        {
          id: 'f1',
          tipo: 'cuadricula_100',
          consigna: 'En una cuadrícula de 100, ¿qué decimal viste?',
          cantidad: 15 + n * 5,
          opciones: [
            `0,${15 + n * 5}`,
            `0,0${15 + n * 5}`,
            `1,${15 + n * 5}`,
            `0,${25 + n * 5}`,
          ],
          correctaIndex: 0,
          explicacion: `${15 + n * 5} centésimas de 100 se escriben como 0,${15 + n * 5}.`,
        },
        {
          id: 'f2',
          tipo: 'dobles_mitades',
          consigna: 'Calcula el doble rápido:',
          expresionFlash: `Doble de ${125 + n * 10}`,
          opciones: [`${240 + n * 20}`, `${250 + n * 20}`, `${260 + n * 20}`, `${225 + n * 20}`],
          correctaIndex: 1,
          explicacion: `Doble de 125 es 250, más el doble de ${n * 10} = ${250 + n * 20}.`,
        },
        {
          id: 'f3',
          tipo: 'amigos_10_100',
          consigna: 'Complemento decimal hasta 1 entero:',
          expresionFlash: `0,${25 + (n % 5) * 10} + ? = 1,00`,
          opciones: [
            `0,${75 - (n % 5) * 10}`,
            `0,${65 - (n % 5) * 10}`,
            `0,${85 - (n % 5) * 10}`,
            `1,${75 - (n % 5) * 10}`,
          ],
          correctaIndex: 0,
          explicacion: `Igual que los amigos del 100: ${25 + (n % 5) * 10} + ${75 - (n % 5) * 10} = 100 centésimas (1,00).`,
        },
        {
          id: 'f4',
          tipo: 'base_10',
          consigna: 'Estima el valor mostrado:',
          base10: { centenas: 3, decenas: 4, unidades: 8 },
          opciones: ['348', '384', '438', '358'],
          correctaIndex: 0,
          explicacion: '3 placas (300) + 4 barras (40) + 8 cubos = 348.',
        },
        {
          id: 'f5',
          tipo: 'redondeo_estimacion',
          consigna: 'Estima el producto:',
          expresionFlash: `298 × 4 ≈ ?`,
          opciones: ['800', '1.000', '1.200', '1.600'],
          correctaIndex: 2,
          explicacion: '298 se aproxima a 300 → 300 × 4 = 1.200.',
        },
      ],
    };
  }),
  laboratorioIdeal: buildStaticIdealMissions('4º Primaria', 'es'),
  oidoMatematico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    return {
      id: `g4_oido_${n}`,
      curso: '4º Primaria',
      numero: n,
      titulo: `Informe Sonoro del Observatorio #${n}`,
      tematica: n % 2 === 0 ? 'Decimales y Dinero' : 'Tiempo y Divisiones',
      guionAudio:
        n % 2 === 0
          ? `En la tienda náutica, un catalejo cuesta 18 euros y 50 céntimos, y una brújula cuesta 6 euros y 25 céntimos. Irene pagó con un billete de 50 euros.`
          : `Una película sobre océanos empieza a las 17:15 y dura exactamente 105 minutos. La sala tiene 120 butacas repartidas en 8 filas iguales.`,
      pistasBlocNotas:
        n % 2 === 0
          ? ['Catalejo: 18,50 €', 'Brújula: 6,25 €', 'Billete: 50 €']
          : ['Inicio: 17:15', 'Duración: 105 min (1 h 45 min)', '120 butacas en 8 filas'],
      preguntas:
        n % 2 === 0
          ? [
              { id: 'q1', enunciado: '¿Cuánto cuestan juntos el catalejo y la brújula?', opciones: ['24,75 €', '24,25 €', '25,75 €'], correctaIndex: 0, explicacion: '18,50 + 6,25 = 24,75 €.', errorSiFalla: 'canjes' },
              { id: 'q2', enunciado: '¿Cuánto dinero le devuelven al pagar con 50 €?', opciones: ['25,25 €', '26,25 €', '25,75 €'], correctaIndex: 0, explicacion: '50,00 - 24,75 = 25,25 €.', errorSiFalla: 'canjes' },
              { id: 'q3', enunciado: '¿Cuántas centésimas forman los 75 céntimos del total?', opciones: ['75 centésimas', '7,5 centésimas', '750 centésimas'], correctaIndex: 0, explicacion: 'Cada céntimo es 1 centésima de euro.', errorSiFalla: 'valor_posicional' },
            ]
          : [
              { id: 'q1', enunciado: '¿A qué hora termina la película?', opciones: ['18:45', '19:00', '19:15'], correctaIndex: 1, explicacion: '105 min = 1 h 45 min. 17:15 + 1 h 45 min = 19:00.', errorSiFalla: 'unidades' },
              { id: 'q2', enunciado: '¿Cuántas butacas hay en cada fila?', opciones: ['12 butacas', '15 butacas', '16 butacas'], correctaIndex: 1, explicacion: '120 ÷ 8 = 15 butacas por fila.', errorSiFalla: 'canjes' },
              { id: 'q3', enunciado: '¿Qué dato NO influye en la hora de finalización?', opciones: ['Las 17:15', 'Los 105 minutos', 'Las 120 butacas'], correctaIndex: 2, explicacion: 'El aforo de la sala no cambia la duración.', errorSiFalla: 'datos_intrusos' },
            ],
    };
  }),
  maestroNumero: MAESTRO_GRADE_4,
  detectiveImposibles: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const esPosible = n % 3 === 0;
    return {
      id: `g4_det_${n}`,
      curso: '4º Primaria',
      numero: n,
      titulo: esPosible ? `Ticket de Material Escolar #${n}` : `Plano del Cuadrado #${n}`,
      tipoCaso: esPosible ? 'factura_ticket' : 'problema_resuelto',
      textoCaso: esPosible
        ? 'Factura: 4 cajas de lápices a 3,50 € cada una y 1 compás de 6,00 €. Total: 20,00 €.'
        : 'Un plano de arquitectura afirma: «El perímetro de este cuadrado es de 24 cm, y cada uno de sus lados mide 8 cm».',
      herramientaRecomendada: 'balanza_logica',
      datosParaHerramienta: esPosible
        ? { ladoIzq: 20, ladoIzqLabel: '4 × 3,50 + 6', ladoDer: 20, ladoDerLabel: 'Total factura' }
        : { ladoIzq: 32, ladoIzqLabel: '4 lados × 8 cm', ladoDer: 24, ladoDerLabel: 'Perímetro afirmado' },
      esPosible,
      justificacionOpciones: esPosible
        ? ['Es POSIBLE: 4 × 3,50 = 14,00 €, y 14,00 + 6,00 = 20,00 €.', 'Es IMPOSIBLE porque 4 × 3,50 son 12 €.', 'Falta el IVA.']
        : ['Es IMPOSIBLE: un cuadrado tiene 4 lados iguales; 4 × 8 cm = 32 cm, nunca 24 cm.', 'Es POSIBLE si es un cuadrado inclinado.', 'Es IMPOSIBLE porque 24 ÷ 8 = 2.'],
      justificacionCorrectaIndex: 0,
      explicacionExperta: esPosible
        ? 'Ambos lados de la balanza suman 20,00 € exactos.'
        : 'La balanza muestra un desequilibrio evidente: 32 cm ≠ 24 cm.',
      errorAsociado: 'estimacion',
    };
  }),
};
