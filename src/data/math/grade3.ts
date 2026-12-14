import type { GradeMathCurriculum } from './types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from './templates';
import { MAESTRO_GRADE_3 } from './maestroCatalog';
import { buildStaticIdealMissions } from './idealThemes';

export const GRADE_3_MATH: GradeMathCurriculum = {
  curso: '3º Primaria',
  salonJuegos: [
    {
      id: 'g3_salon_1',
      curso: '3º Primaria',
      numero: 1,
      titulo: 'Cierra la Caja Multipropósito',
      subtitulo: 'Combina +, −, ×, ÷ o dados sueltos del 1 al 9',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Agilidad con las 4 operaciones elementales y cálculo combinado.',
      reglaCopiloto: 'Calculista comprueba si multiplicar, dividir o dejar los dados sueltos desbloquea más fichas.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 1 },
    },
    {
      id: 'g3_salon_2',
      curso: '3º Primaria',
      numero: 2,
      titulo: 'El 99 de la Brújula',
      subtitulo: 'Partida estratégica hasta 99 con cartas especiales',
      mecanica: 'el_99',
      objetivoCurricular: 'Cálculo mental acumulado en el rango 0-99.',
      reglaCopiloto: 'Anotad cada suma parcial en el cuaderno antes de tirar.',
      el99: { metaLimite: 99, rondasParaGanar: 1, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g3_salon_3',
      curso: '3º Primaria',
      numero: 3,
      titulo: 'Sudoku 6×6 del Faro',
      subtitulo: 'Lógica numérica del 1 al 6 en bloques 2×3',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Razonamiento deductivo en cuadrículas 6×6.',
      reglaCopiloto: 'Buscad primero filas o cajas con menos huecos vacíos.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s6_a,
    },
    {
      id: 'g3_salon_4',
      curso: '3º Primaria',
      numero: 4,
      titulo: 'Velero de la Carta Náutica (Tangram)',
      subtitulo: 'Composición de triángulos y cuadrados con guías',
      mecanica: 'tangram',
      objetivoCurricular: 'Giros, traslaciones y equivalencia de áreas.',
      reglaCopiloto: 'Girad las piezas paso a paso hasta encajar las velas en su silueta.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.barco.nombre,
        mostrarGuiasInternas: true,
        piezas: TANGRAM_SILUETAS.barco.piezas,
      },
    },
    {
      id: 'g3_salon_5',
      curso: '3º Primaria',
      numero: 5,
      titulo: 'Clasifica Múltiplos de 3, 4 y 5',
      subtitulo: 'Tablas de multiplicar en contenedores',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Reconocimiento de múltiplos de 3, 4 y 5.',
      reglaCopiloto: 'Verificad multiplicando o dividiendo de cabeza antes de soltar.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'm3', etiqueta: 'Solo Tabla del 3', descripcion: 'Múltiplos de 3 (no de 4 ni 5)' },
          { id: 'm4', etiqueta: 'Solo Tabla del 4', descripcion: 'Múltiplos de 4 (no de 3 ni 5)' },
          { id: 'm5', etiqueta: 'Tabla del 5', descripcion: 'Terminan en 5 o en 0 (ej. 25, 35)' },
        ],
        elementos: [
          { id: 'e1', texto: '21 (3×7)', contenedorCorrectoId: 'm3' },
          { id: 'e2', texto: '28 (4×7)', contenedorCorrectoId: 'm4' },
          { id: 'e3', texto: '35 (5×7)', contenedorCorrectoId: 'm5' },
          { id: 'e4', texto: '27 (3×9)', contenedorCorrectoId: 'm3' },
          { id: 'e5', texto: '32 (4×8)', contenedorCorrectoId: 'm4' },
          { id: 'e6', texto: '25 (5×5)', contenedorCorrectoId: 'm5' },
        ],
      },
    },
    {
      id: 'g3_salon_6',
      curso: '3º Primaria',
      numero: 6,
      titulo: 'Recta de Fracciones Sencillas',
      subtitulo: 'Ordena cuartos y medios entre 0 y 1',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Comprensión visual de fracciones unitarias y propias.',
      reglaCopiloto: 'Dibujad una barra partida en 4 trozos iguales en vuestra ficha.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 1,
        etiquetaMin: '0',
        etiquetaMax: '1 entero',
        elementosOrdenar: [
          { id: 'fr1', etiqueta: '1/4', valorNumerico: 0.25 },
          { id: 'fr2', etiqueta: '1/3', valorNumerico: 0.33 },
          { id: 'fr3', etiqueta: '1/2', valorNumerico: 0.5 },
          { id: 'fr4', etiqueta: '3/4', valorNumerico: 0.75 },
          { id: 'fr5', etiqueta: '4/4 (1)', valorNumerico: 1.0 },
        ],
      },
    },
    {
      id: 'g3_salon_7',
      curso: '3º Primaria',
      numero: 7,
      titulo: 'Cierra la Caja ×2 Rondas',
      subtitulo: 'Doble ronda combinando +, −, ×, ÷ o sin operar',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Selección estratégica de operaciones para cerrar del 1 al 9.',
      reglaCopiloto: 'Comparad qué combinación deja más opciones abiertas para la siguiente tirada.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 2 },
    },
    {
      id: 'g3_salon_8',
      curso: '3º Primaria',
      numero: 8,
      titulo: 'Cuadrado Mágico del 18',
      subtitulo: 'Equilibrio numérico en 3×3',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Cálculo relacional y compensación entre sumandos.',
      reglaCopiloto: 'Comprobad filas, columnas y las dos diagonales.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm3_18,
    },
    {
      id: 'g3_salon_9',
      curso: '3º Primaria',
      numero: 9,
      titulo: 'Pez Brújula sin Guías',
      subtitulo: 'Tangram por contorno exterior',
      mecanica: 'tangram',
      objetivoCurricular: 'Visualización espacial autónoma sin líneas internas.',
      reglaCopiloto: 'Buscad dónde encaja el triángulo grande antes de colocar las piezas pequeñas.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.pez.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.pez.piezas,
      },
    },
    {
      id: 'g3_salon_10',
      curso: '3º Primaria',
      numero: 10,
      titulo: 'Recta hasta 9.999',
      subtitulo: 'Ordena unidades de millar',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Ordenación y comparación de números de cuatro cifras.',
      reglaCopiloto: 'Fijaos primero en las unidades de millar y luego en las centenas.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 10000,
        etiquetaMin: '0',
        etiquetaMax: '10.000',
        elementosOrdenar: [
          { id: 'um1', etiqueta: '1.250', valorNumerico: 1250 },
          { id: 'um2', etiqueta: '3.090', valorNumerico: 3090 },
          { id: 'um3', etiqueta: '4.999', valorNumerico: 4999 },
          { id: 'um4', etiqueta: '6.405', valorNumerico: 6405 },
          { id: 'um5', etiqueta: '8.720', valorNumerico: 8720 },
        ],
      },
    },
    {
      id: 'g3_salon_11',
      curso: '3º Primaria',
      numero: 11,
      titulo: 'Duelo al 99 (Dos Rondas)',
      subtitulo: 'Control de cartas especiales ante la IA',
      mecanica: 'el_99',
      objetivoCurricular: 'Planificación anticipada en cálculo mental.',
      reglaCopiloto: 'Guardad el Invertir o Pasar para evitar superar 99.',
      el99: { metaLimite: 99, rondasParaGanar: 2, modoAvanzado: 'naturales', cartasEspeciales: ['+10', '-10', 'invertir', 'pasar'] },
    },
    {
      id: 'g3_salon_12',
      curso: '3º Primaria',
      numero: 12,
      titulo: 'Cuadrado Mágico del 34',
      subtitulo: 'Desafío avanzado de 4×4',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Suma estratégica de cuatro términos hasta 34.',
      reglaCopiloto: 'Empezad por la fila que ya tenga tres números colocados.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm4_34,
    },
  ],
  flashNumerico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const isSub = n % 2 === 1;
    return {
      id: `g3_flash_${n}`,
      curso: '3º Primaria',
      numero: n,
      titulo: isSub ? `Base 10 y Cuadrícula · Flash ${n}` : `Tablas y Amigos del 100 · Flash ${n}`,
      categoria: isSub ? 'subitizacion' : 'calculo_relampago',
      tipoPredominante: isSub ? (n % 4 === 1 ? 'base_10' : 'cuadricula_100') : (n % 4 === 2 ? 'amigos_10_100' : 'dobles_mitades'),
      exposicionDefaultMs: Math.max(1200, 2400 - n * 90),
      objetivoCurricular: 'Subitización hasta 999 y cálculo relámpago de tablas, dobles y complementos.',
      items: [
        {
          id: 'f1',
          tipo: 'base_10',
          consigna: '¿Qué número viste en bloques Base 10?',
          base10: { centenas: 2 + (n % 3), decenas: (n % 5) + 1, unidades: (n % 4) + 2 },
          opciones: [
            `${(2 + (n % 3)) * 100 + ((n % 5) + 1) * 10 + ((n % 4) + 2)}`,
            `${(2 + (n % 3)) * 100 + ((n % 4) + 2) * 10 + ((n % 5) + 1)}`,
            `${(1 + (n % 3)) * 100 + ((n % 5) + 1) * 10 + ((n % 4) + 2)}`,
            `${(2 + (n % 3)) * 100 + ((n % 5) + 2) * 10}`,
          ],
          correctaIndex: 0,
          explicacion: `Son ${2 + (n % 3)} centenas, ${(n % 5) + 1} decenas y ${(n % 4) + 2} unidades.`,
        },
        {
          id: 'f2',
          tipo: 'amigos_10_100',
          consigna: 'Completa hasta 100:',
          expresionFlash: `${18 + n * 4} + ? = 100`,
          opciones: [`${82 - n * 4}`, `${72 - n * 4}`, `${92 - n * 4}`, `${80 - n * 4}`],
          correctaIndex: 0,
          explicacion: `Suma primero hasta la decena siguiente y luego hasta 100: ${82 - n * 4}.`,
        },
        {
          id: 'f3',
          tipo: 'dobles_mitades',
          consigna: 'Mitad exacta:',
          expresionFlash: `Mitad de ${40 + n * 4}`,
          opciones: [`${18 + n * 2}`, `${20 + n * 2}`, `${22 + n * 2}`, `${24 + n * 2}`],
          correctaIndex: 1,
          explicacion: `La mitad de ${40 + n * 4} es ${20 + n * 2}.`,
        },
        {
          id: 'f4',
          tipo: 'cuadricula_100',
          consigna: '¿Cuántos cuadros sombreados había?',
          cantidad: 42 + ((n * 3) % 45),
          opciones: [`${32 + ((n * 3) % 45)}`, `${42 + ((n * 3) % 45)}`, `${52 + ((n * 3) % 45)}`, `${44 + ((n * 3) % 45)}`],
          correctaIndex: 1,
          explicacion: 'Cuenta las filas completas de 10 y suma la última fila incompleta.',
        },
        {
          id: 'f5',
          tipo: 'redondeo_estimacion',
          consigna: 'Estima el producto redondeando:',
          expresionFlash: `19 × ${n <= 6 ? 4 : 5} ≈ ?`,
          opciones: [
            `${10 * (n <= 6 ? 4 : 5)}`,
            `${20 * (n <= 6 ? 4 : 5)}`,
            `${30 * (n <= 6 ? 4 : 5)}`,
            `${25 * (n <= 6 ? 4 : 5)}`,
          ],
          correctaIndex: 1,
          explicacion: `19 está muy cerca de 20; 20 × ${n <= 6 ? 4 : 5} = ${20 * (n <= 6 ? 4 : 5)}.`,
        },
      ],
    };
  }),
  laboratorioIdeal: buildStaticIdealMissions('3º Primaria', 'es'),
  oidoMatematico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const isFraccion = n % 2 === 0;
    return {
      id: `g3_oido_${n}`,
      curso: '3º Primaria',
      numero: n,
      titulo: `Cuaderno de Bitácora Auditivo #${n}`,
      tematica: isFraccion ? 'Fracciones y Repartos' : 'Capacidad y Multiplicación',
      guionAudio: isFraccion
        ? `En la fiesta marinera cortaron una empanada gigante en 8 trozos iguales. Marta comió 3 trozos, Leo comió 2 trozos y la mesa medía dos metros de largo.`
        : `El capitán llenó 4 garrafas de 5 litros de agua dulce y 2 botellas de medio litro para la travesía del martes.`,
      pistasBlocNotas: isFraccion
        ? ['Empanada: 8 partes iguales', 'Marta: 3/8', 'Leo: 2/8', 'Mesa: 2 m (¿sirve?)']
        : ['4 garrafas × 5 L', '2 botellas × 1/2 L'],
      preguntas: isFraccion
        ? [
            { id: 'q1', enunciado: '¿Qué fracción de empanada comieron entre Marta y Leo?', opciones: ['5/8', '5/16', '3/8'], correctaIndex: 0, explicacion: '3 octavos + 2 octavos = 5 octavos (5/8).', errorSiFalla: 'canjes' },
            { id: 'q2', enunciado: '¿Cuántos trozos sobraron en la bandeja?', opciones: ['2 trozos', '3 trozos', '4 trozos'], correctaIndex: 1, explicacion: '8 - 5 = 3 trozos sobrantes (3/8).', errorSiFalla: 'canjes' },
            { id: 'q3', enunciado: '¿Qué dato escuchado era un dato intruso?', opciones: ['Los 8 trozos', 'Los 2 metros de la mesa', 'Los trozos de Leo'], correctaIndex: 1, explicacion: 'La longitud de la mesa no influye en los trozos de empanada.', errorSiFalla: 'datos_intrusos' },
          ]
        : [
            { id: 'q1', enunciado: '¿Cuántos litros suman las 4 garrafas de 5 litros?', opciones: ['9 litros', '20 litros', '25 litros'], correctaIndex: 1, explicacion: '4 × 5 = 20 litros.', errorSiFalla: 'canjes' },
            { id: 'q2', enunciado: '¿Cuántos litros forman las 2 botellas de medio litro?', opciones: ['1 litro', '2 litros', 'Medio litro'], correctaIndex: 0, explicacion: '1/2 + 1/2 = 1 litro completo.', errorSiFalla: 'unidades' },
            { id: 'q3', enunciado: '¿Cuánta agua dulce llevan en total?', opciones: ['20 litros', '21 litros', '22 litros'], correctaIndex: 1, explicacion: '20 L + 1 L = 21 litros.', errorSiFalla: 'unidades' },
          ],
    };
  }),
  maestroNumero: MAESTRO_GRADE_3,
  detectiveImposibles: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const esPosible = n % 3 === 0;
    return {
      id: `g3_det_${n}`,
      curso: '3º Primaria',
      numero: n,
      titulo: esPosible ? `Reparto de Manzanas #${n}` : `Carrera en el Patio #${n}`,
      tipoCaso: esPosible ? 'problema_resuelto' : 'afirmacion_medida',
      textoCaso: esPosible
        ? 'En un huerto se recogieron 36 manzanas y se guardaron en 4 cestas con igual cantidad: 9 manzanas por cesta.'
        : 'Titular deportivo: «La corredora de 3.º dio una vuelta al patio del colegio de 200 metros y recorrió 50 kilómetros».',
      herramientaRecomendada: esPosible ? 'balanza_logica' : 'conversor_unidades',
      datosParaHerramienta: esPosible
        ? { ladoIzq: 36, ladoIzqLabel: '4 cestas × 9', ladoDer: 36, ladoDerLabel: 'Total manzanas' }
        : { valorOriginal: 50, unidadOriginal: 'km', unidadDestino: 'm', referenciaReal: '1 vuelta = 200 m; 50 km serían 250 vueltas.' },
      esPosible,
      justificacionOpciones: esPosible
        ? ['Es POSIBLE: 4 × 9 = 36 manzanas exactas.', 'Es IMPOSIBLE porque 36 ÷ 4 = 8.', 'Faltan datos de peso.']
        : ['Es IMPOSIBLE: 50 km son 50.000 metros, ¡serían 250 vueltas al patio de 200 m!', 'Es POSIBLE si corre muy rápido.', 'Es IMPOSIBLE porque 1 km son 10 metros.'],
      justificacionCorrectaIndex: 0,
      explicacionExperta: esPosible
        ? 'La balanza confirma 4 × 9 = 36 en ambos platillos.'
        : 'El conversor muestra que 50 km = 50.000 m, incompatible con una sola vuelta de 200 m.',
      errorAsociado: esPosible ? 'estimacion' : 'unidades',
    };
  }),
};
