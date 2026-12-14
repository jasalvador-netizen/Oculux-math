import type { GradeMathCurriculum } from './types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from './templates';
import { MAESTRO_GRADE_6 } from './maestroCatalog';
import { buildStaticIdealMissions } from './idealThemes';

export const GRADE_6_MATH: GradeMathCurriculum = {
  curso: '6º Primaria',
  salonJuegos: [
    {
      id: 'g6_salon_1',
      curso: '6º Primaria',
      numero: 1,
      titulo: 'Cierra la Caja: Dominio Operacional',
      subtitulo: '2 rondas usando +, −, ×, ÷ o dados sueltos del 1 al 9',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Fluidez aritmética y búsqueda óptima de combinaciones del 1 al 9.',
      reglaCopiloto: 'Calculista propone dos vías distintas y Verificador elige la que cierre fichas clave.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 2 },
    },
    {
      id: 'g6_salon_2',
      curso: '6º Primaria',
      numero: 2,
      titulo: 'El 99 con Enteros Negativos',
      subtitulo: 'Incluye cartas -5, -10, +2.5 y -1.5',
      mecanica: 'el_99',
      objetivoCurricular: 'Suma y resta mental con números enteros y decimales.',
      reglaCopiloto: 'No confundáis sumar un negativo con restar al revés.',
      el99: {
        metaLimite: 99,
        rondasParaGanar: 1,
        modoAvanzado: 'negativos',
        cartasEspeciales: ['+10', '-10', '-5', '+2.5', '-1.5', 'invertir', 'pasar'],
      },
    },
    {
      id: 'g6_salon_3',
      curso: '6º Primaria',
      numero: 3,
      titulo: 'Sudoku 9×9 Avanzado',
      subtitulo: 'Tablero completo del 1 al 9',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Deducción lógica multi-criterio en 9×9.',
      reglaCopiloto: 'Aplicad el barrido por filas y cuadrantes antes de escribir.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s9_a,
    },
    {
      id: 'g6_salon_4',
      curso: '6º Primaria',
      numero: 4,
      titulo: 'Velero Oceánico (Solo Contorno)',
      subtitulo: 'Tangram sin ayudas internas',
      mecanica: 'tangram',
      objetivoCurricular: 'Rotación en múltiplos de 45° y equivalencia de áreas.',
      reglaCopiloto: 'Verificad que los dos triángulos pequeños formen la base del casco.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.barco.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.barco.piezas,
      },
    },
    {
      id: 'g6_salon_5',
      curso: '6º Primaria',
      numero: 5,
      titulo: 'Números Primos, Compuestos y Cuadrados',
      subtitulo: 'Clasificación por divisores',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Diferenciación de primos, compuestos y potencias cuadradas.',
      reglaCopiloto: 'Buscad si el número tiene algún divisor distinto de 1 y él mismo.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'pr', etiqueta: 'Números Primos', descripcion: 'Solo 2 divisores (1 y él mismo)' },
          { id: 'cu', etiqueta: 'Cuadrados Perfectos', descripcion: 'Resultado de n² (ej. 4², 5²)' },
          { id: 'co', etiqueta: 'Otros Compuestos', descripcion: 'Más de 2 divisores, no cuadrado' },
        ],
        elementos: [
          { id: 'p1', texto: '17', contenedorCorrectoId: 'pr' },
          { id: 'p2', texto: '25 (5²)', contenedorCorrectoId: 'cu' },
          { id: 'p3', texto: '24', contenedorCorrectoId: 'co' },
          { id: 'p4', texto: '29', contenedorCorrectoId: 'pr' },
          { id: 'p5', texto: '36 (6²)', contenedorCorrectoId: 'cu' },
          { id: 'p6', texto: '18', contenedorCorrectoId: 'co' },
        ],
      },
    },
    {
      id: 'g6_salon_6',
      curso: '6º Primaria',
      numero: 6,
      titulo: 'Recta de Enteros Negativos y Positivos',
      subtitulo: 'Ordena temperaturas entre -10 °C y +10 °C',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Ordenación en la recta numérica de números enteros.',
      reglaCopiloto: 'Cuanto más a la izquierda del cero está un negativo, menor es.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: -10,
        rectaMax: 10,
        etiquetaMin: '-10 °C',
        etiquetaMax: '+10 °C',
        elementosOrdenar: [
          { id: 'en1', etiqueta: '-8 °C', valorNumerico: -8 },
          { id: 'en2', etiqueta: '-3 °C', valorNumerico: -3 },
          { id: 'en3', etiqueta: '0 °C', valorNumerico: 0 },
          { id: 'en4', etiqueta: '+4 °C', valorNumerico: 4 },
          { id: 'en5', etiqueta: '+9 °C', valorNumerico: 9 },
        ],
      },
    },
    {
      id: 'g6_salon_7',
      curso: '6º Primaria',
      numero: 7,
      titulo: 'Cuadrado Mágico de Durero (34)',
      subtitulo: 'Comprobación de filas, columnas y esquinas',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Pensamiento algebraico inicial por suma constante.',
      reglaCopiloto: 'Sumad cada fila mentalmente usando parejas que sumen 17.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm4_34,
    },
    {
      id: 'g6_salon_8',
      curso: '6º Primaria',
      numero: 8,
      titulo: 'Proporciones y Escalas',
      subtitulo: 'Ordena razones equivalentes y porcentajes',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Proporcionalidad directa, fracciones y porcentajes.',
      reglaCopiloto: 'Calculad el valor decimal de cada razón para ubicarla.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 1,
        etiquetaMin: '0%',
        etiquetaMax: '100%',
        elementosOrdenar: [
          { id: 'pr1', etiqueta: '15%', valorNumerico: 0.15 },
          { id: 'pr2', etiqueta: '1/3', valorNumerico: 0.33 },
          { id: 'pr3', etiqueta: '0,6', valorNumerico: 0.6 },
          { id: 'pr4', etiqueta: '4/5', valorNumerico: 0.8 },
          { id: 'pr5', etiqueta: '95%', valorNumerico: 0.95 },
        ],
      },
    },
    {
      id: 'g6_salon_9',
      curso: '6º Primaria',
      numero: 9,
      titulo: 'Pez Brújula Maestro',
      subtitulo: 'Tangram por contorno sin ayudas',
      mecanica: 'tangram',
      objetivoCurricular: 'Orientación espacial y ángulos de 45°/90°.',
      reglaCopiloto: 'Colocad primero el romboide de la aleta dorsal en su inclinación exacta.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.pez.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.pez.piezas,
      },
    },
    {
      id: 'g6_salon_10',
      curso: '6º Primaria',
      numero: 10,
      titulo: 'El 99 Supremo (Enteros y Decimales)',
      subtitulo: '2 rondas tácticas con cartas mixtas',
      mecanica: 'el_99',
      objetivoCurricular: 'Cálculo flexible combinado con negativos y decimales.',
      reglaCopiloto: 'Usad -5 y -10 para mantener el pozo controlado en zona crítica.',
      el99: {
        metaLimite: 99,
        rondasParaGanar: 2,
        modoAvanzado: 'negativos',
        cartasEspeciales: ['+10', '-10', '-5', '+2.5', '-1.5', 'invertir', 'pasar'],
      },
    },
    {
      id: 'g6_salon_11',
      curso: '6º Primaria',
      numero: 11,
      titulo: 'Cierra la Caja ×3 Rondas',
      subtitulo: 'Cálculo combinatorio de alta velocidad (1 al 9)',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Agilidad mental extrema con +, −, ×, ÷ y dados sueltos.',
      reglaCopiloto: 'Anotad las fichas cerradas en cada tirada para no quedar bloqueados al final.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 3 },
    },
    {
      id: 'g6_salon_12',
      curso: '6º Primaria',
      numero: 12,
      titulo: 'Casa del Faro sin Guías',
      subtitulo: 'Desafío final de Geomosaico',
      mecanica: 'tangram',
      objetivoCurricular: 'Maestría en composición poligonal por contorno.',
      reglaCopiloto: 'Verificador confirma la coincidencia de vértices antes de validar.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.casa.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.casa.piezas,
      },
    },
  ],
  flashNumerico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const isSub = n % 2 === 1;
    return {
      id: `g6_flash_${n}`,
      curso: '6º Primaria',
      numero: n,
      titulo: isSub ? `Subitización Porcentual y Potencias · Flash ${n}` : `Estimación, Enteros y Raíces · Flash ${n}`,
      categoria: isSub ? 'subitizacion' : 'calculo_relampago',
      tipoPredominante: isSub ? 'cuadricula_100' : 'redondeo_estimacion',
      exposicionDefaultMs: Math.max(1000, 1900 - n * 70),
      objetivoCurricular: 'Cálculo mental veloz de porcentajes, potencias, enteros y estimaciones.',
      items: [
        {
          id: 'f1',
          tipo: 'cuadricula_100',
          consigna: '¿Qué fracción irreducible representa la zona sombreada?',
          cantidad: n % 2 === 1 ? 25 : 75,
          opciones: n % 2 === 1 ? ['1/4', '1/5', '2/5', '3/4'] : ['3/4', '2/3', '4/5', '1/4'],
          correctaIndex: 0,
          explicacion: n % 2 === 1 ? '25 de 100 = 25% = 1/4.' : '75 de 100 = 75% = 3/4.',
        },
        {
          id: 'f2',
          tipo: 'dobles_mitades',
          consigna: 'Calcula mentalmente la potencia:',
          expresionFlash: `${3 + (n % 6)}² = ?`,
          opciones: [
            `${(3 + (n % 6)) * 2}`,
            `${(3 + (n % 6)) ** 2}`,
            `${(3 + (n % 6)) ** 2 + 2}`,
            `${(3 + (n % 6)) ** 2 - 4}`,
          ],
          correctaIndex: 1,
          explicacion: `Elevar al cuadrado es multiplicar por sí mismo: ${3 + (n % 6)} × ${3 + (n % 6)} = ${(3 + (n % 6)) ** 2}.`,
        },
        {
          id: 'f3',
          tipo: 'amigos_10_100',
          consigna: 'Salto entre números enteros:',
          expresionFlash: `De -${n + 2} °C a +${n + 3} °C hay...`,
          opciones: [`${2 * n + 5} °C`, `${1} °C`, `${2 * n + 2} °C`, `${n + 5} °C`],
          correctaIndex: 0,
          explicacion: `Desde -${n + 2} hasta 0 hay ${n + 2}, y de 0 a +${n + 3} hay ${n + 3}: total ${2 * n + 5} °C.`,
        },
        {
          id: 'f4',
          tipo: 'redondeo_estimacion',
          consigna: 'Estima el 20% rápido:',
          expresionFlash: `20% de ${249 + (n % 2)} ≈ ?`,
          opciones: ['25', '50', '75', '100'],
          correctaIndex: 1,
          explicacion: '250 ÷ 5 = 50 (el 20% equivale a 1/5).',
        },
        {
          id: 'f5',
          tipo: 'base_10',
          consigna: 'Estima la raíz cuadrada exacta del área mostrada:',
          expresionFlash: `√${[36, 49, 64, 81, 100, 121][n % 6]} = ?`,
          opciones: [
            `${[6, 7, 8, 9, 10, 11][n % 6] - 1}`,
            `${[6, 7, 8, 9, 10, 11][n % 6]}`,
            `${[6, 7, 8, 9, 10, 11][n % 6] + 2}`,
            `${[6, 7, 8, 9, 10, 11][n % 6] * 2}`,
          ],
          correctaIndex: 1,
          explicacion: `${[6, 7, 8, 9, 10, 11][n % 6]}² = ${[36, 49, 64, 81, 100, 121][n % 6]}.`,
        },
      ],
    };
  }),
  laboratorioIdeal: buildStaticIdealMissions('6º Primaria', 'es'),
  oidoMatematico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    return {
      id: `g6_oido_${n}`,
      curso: '6º Primaria',
      numero: n,
      titulo: `Despacho Científico de Audio #${n}`,
      tematica: n % 2 === 0 ? 'Estadística y Media' : 'Volumen, Porcentajes y Enteros',
      guionAudio:
        n % 2 === 0
          ? `Las temperaturas mínimas registradas durante 4 días en la estación polar fueron: menos 4 grados el lunes, menos 2 grados el martes, 0 grados el miércoles y más 2 grados el jueves.`
          : `Una piscina ortoedro mide 10 metros de largo, 5 metros de ancho y 2 metros de profundidad. Hoy está llena al 80 por ciento de su capacidad total.`,
      pistasBlocNotas:
        n % 2 === 0
          ? ['Lun: -4 °C', 'Mar: -2 °C', 'Mié: 0 °C', 'Jue: +2 °C']
          : ['10 m × 5 m × 2 m', 'Llena al 80%', '1 m³ = 1.000 L'],
      preguntas:
        n % 2 === 0
          ? [
              { id: 'q1', enunciado: '¿Cuál es la diferencia de temperatura entre los -4 °C del lunes y los +2 °C del jueves?', opciones: ['2 °C', '6 °C', '-2 °C'], correctaIndex: 1, explicacion: 'De -4 a +2 hay 4 + 2 = 6 grados de subida.', errorSiFalla: 'canjes' },
              { id: 'q2', enunciado: '¿Cuál fue la temperatura media de los 4 días?', opciones: ['-1 °C', '-2 °C', '0 °C'], correctaIndex: 0, explicacion: 'Suma (-4 + -2 + 0 + 2) = -4; -4 ÷ 4 días = -1 °C.', errorSiFalla: 'canjes' },
              { id: 'q3', enunciado: '¿Qué día hizo más frío?', opciones: ['Jueves', 'Martes', 'Lunes con -4 °C'], correctaIndex: 2, explicacion: '-4 está más alejado hacia la izquierda del 0.', errorSiFalla: 'valor_posicional' },
            ]
          : [
              { id: 'q1', enunciado: '¿Cuál es el volumen total de la piscina en metros cúbicos?', opciones: ['17 m³', '50 m³', '100 m³'], correctaIndex: 2, explicacion: '10 × 5 × 2 = 100 m³.', errorSiFalla: 'unidades' },
              { id: 'q2', enunciado: 'Si está al 80% de su capacidad, ¿cuántos m³ de agua tiene hoy?', opciones: ['20 m³', '80 m³', '90 m³'], correctaIndex: 1, explicacion: 'El 80% de 100 m³ son 80 m³.', errorSiFalla: 'estimacion' },
              { id: 'q3', enunciado: '¿Cuántos m³ faltan para llenarla por completo?', opciones: ['10 m³', '20 m³', '80 m³'], correctaIndex: 1, explicacion: '100 - 80 = 20 m³ faltantes.', errorSiFalla: 'canjes' },
            ],
    };
  }),
  maestroNumero: MAESTRO_GRADE_6,
  detectiveImposibles: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const esPosible = n % 3 === 0;
    return {
      id: `g6_det_${n}`,
      curso: '6º Primaria',
      numero: n,
      titulo: esPosible ? `Capacidad del Acuario #${n}` : `Encuesta Escolar #${n}`,
      tipoCaso: esPosible ? 'problema_resuelto' : 'noticia_datos',
      textoCaso: esPosible
        ? 'Un acuario rectangular de 50 cm × 30 cm × 40 cm contiene exactamente 60 litros de agua cuando se llena hasta el borde.'
        : 'Informe de encuesta: «De los 20 alumnos de 6.º, el 60% prefiere natación y el 55% prefiere baloncesto, sin que nadie eligiera ambos deportes».',
      herramientaRecomendada: esPosible ? 'conversor_unidades' : 'balanza_logica',
      datosParaHerramienta: esPosible
        ? { valorOriginal: 60000, unidadOriginal: 'cm³', unidadDestino: 'L', referenciaReal: '50 × 30 × 40 = 60.000 cm³ = 60 dm³ = 60 L.' }
        : { ladoIzq: 115, ladoIzqLabel: '60% + 55% exclusivo', ladoDer: 100, ladoDerLabel: 'Total de la clase (100%)' },
      esPosible,
      justificacionOpciones: esPosible
        ? ['Es POSIBLE: 50×30×40 = 60.000 cm³, que equivalen a 60 dm³ = 60 litros.', 'Es IMPOSIBLE porque deberían ser 600 litros.', 'Falta saber el grosor del cristal.']
        : ['Es IMPOSIBLE: si son excluyentes no pueden sumar 115%, porque el total de la clase es 100%.', 'Es POSIBLE si la clase tiene 25 alumnos.', 'Es IMPOSIBLE porque 60% de 20 es 6.'],
      justificacionCorrectaIndex: 0,
      explicacionExperta: esPosible
        ? 'El conversor demuestra que 60.000 cm³ = 60 L exactos.'
        : 'La balanza muestra 115% frente al 100% total; sin intersección de respuestas es matemáticamente imposible.',
      errorAsociado: esPosible ? 'unidades' : 'estimacion',
    };
  }),
};
