import type { GradeMathCurriculum } from './types';
import { TANGRAM_SILUETAS, SUDOKUS_VERIFICADOS } from './templates';
import { MAESTRO_GRADE_5 } from './maestroCatalog';
import { buildStaticIdealMissions } from './idealThemes';

export const GRADE_5_MATH: GradeMathCurriculum = {
  curso: '5º Primaria',
  salonJuegos: [
    {
      id: 'g5_salon_1',
      curso: '5º Primaria',
      numero: 1,
      titulo: 'Cierra la Caja con Jerarquía',
      subtitulo: 'Usa +, −, ×, ÷ o dados sueltos para cerrar del 1 al 9',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Combinatoria numérica y cálculo mental con las 4 operaciones.',
      reglaCopiloto: 'Buscad si es mejor cerrar los dos dados sueltos o combinarlos para cerrar fichas altas (7, 8, 9).',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 2 },
    },
    {
      id: 'g5_salon_2',
      curso: '5º Primaria',
      numero: 2,
      titulo: 'El 99 Decimal (Cartas +2.5 y -1.5)',
      subtitulo: 'Cálculo acumulado con números decimales',
      mecanica: 'el_99',
      objetivoCurricular: 'Suma y resta mental de decimales exactos.',
      reglaCopiloto: 'Verificador revisa el acarreo de décimas en cada turno.',
      el99: {
        metaLimite: 99,
        rondasParaGanar: 1,
        modoAvanzado: 'decimales',
        cartasEspeciales: ['+10', '-10', '+2.5', '-1.5', 'invertir', 'pasar'],
      },
    },
    {
      id: 'g5_salon_3',
      curso: '5º Primaria',
      numero: 3,
      titulo: 'Cuadrado Mágico 4×4 (34)',
      subtitulo: 'Cuadrado mágico de Durero',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Estrategias de cálculo con 4 términos.',
      reglaCopiloto: 'Comprobad las 4 filas, 4 columnas, diagonales y el cuadrado central 2×2.',
      sudokuMagico: SUDOKUS_VERIFICADOS.cm4_34,
    },
    {
      id: 'g5_salon_4',
      curso: '5º Primaria',
      numero: 4,
      titulo: 'Pez Brújula (Contorno Puro)',
      subtitulo: 'Tangram avanzado sin líneas internas',
      mecanica: 'tangram',
      objetivoCurricular: 'Transformaciones geométricas (giros de 45° y simetrías).',
      reglaCopiloto: 'Modelizador estima qué área ocupa cada triángulo grande antes de moverlo.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.pez.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.pez.piezas,
      },
    },
    {
      id: 'g5_salon_5',
      curso: '5º Primaria',
      numero: 5,
      titulo: 'Equivalencias Fracción - Decimal - %',
      subtitulo: 'Clasifica expresiones equivalentes',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Conexión entre fracciones, decimales y porcentajes básicos (25%, 50%, 75%).',
      reglaCopiloto: 'Recordad que «por ciento» significa «partido por 100».',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'p25', etiqueta: 'Un Cuarto (0,25 = 25%)', descripcion: '1 de cada 4 partes' },
          { id: 'p50', etiqueta: 'La Mitad (0,50 = 50%)', descripcion: '1 de cada 2 partes' },
          { id: 'p75', etiqueta: 'Tres Cuartos (0,75 = 75%)', descripcion: '3 de cada 4 partes' },
        ],
        elementos: [
          { id: 'eq1', texto: '1/4', contenedorCorrectoId: 'p25' },
          { id: 'eq2', texto: '50%', contenedorCorrectoId: 'p50' },
          { id: 'eq3', texto: '0,75', contenedorCorrectoId: 'p75' },
          { id: 'eq4', texto: '25/100', contenedorCorrectoId: 'p25' },
          { id: 'eq5', texto: '3/6', contenedorCorrectoId: 'p50' },
          { id: 'eq6', texto: '75%', contenedorCorrectoId: 'p75' },
        ],
      },
    },
    {
      id: 'g5_salon_6',
      curso: '5º Primaria',
      numero: 6,
      titulo: 'Recta Mixta: Fracciones y Decimales',
      subtitulo: 'Ordena del 0 al 2 combinando formatos',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Conversión mental de fracción a decimal para ordenar.',
      reglaCopiloto: 'Pasad todas las fracciones a número decimal en vuestro papel antes de ordenar.',
      clasificacionOrden: {
        subtipo: 'ordenar_recta',
        rectaMin: 0,
        rectaMax: 2,
        etiquetaMin: '0',
        etiquetaMax: '2',
        elementosOrdenar: [
          { id: 'mx1', etiqueta: '1/5 (0,2)', valorNumerico: 0.2 },
          { id: 'mx2', etiqueta: '0,45', valorNumerico: 0.45 },
          { id: 'mx3', etiqueta: '3/4', valorNumerico: 0.75 },
          { id: 'mx4', etiqueta: '1,25', valorNumerico: 1.25 },
          { id: 'mx5', etiqueta: '3/2', valorNumerico: 1.5 },
        ],
      },
    },
    {
      id: 'g5_salon_7',
      curso: '5º Primaria',
      numero: 7,
      titulo: 'Sudoku 9×9 del Navegante',
      subtitulo: 'Lógica numérica completa 1-9',
      mecanica: 'sudoku_magico',
      objetivoCurricular: 'Resolución sistemática de cuadrículas 9×9.',
      reglaCopiloto: 'Marcad mentalmente los candidatos posibles antes de fijar un dígito.',
      sudokuMagico: SUDOKUS_VERIFICADOS.s9_a,
    },
    {
      id: 'g5_salon_8',
      curso: '5º Primaria',
      numero: 8,
      titulo: 'Casa del Faro sin Guías',
      subtitulo: 'Tangram por silueta exterior',
      mecanica: 'tangram',
      objetivoCurricular: 'Visualización espacial de figuras compuestas.',
      reglaCopiloto: 'Identificad la relación de tamaño entre el cuadrado y el romboide.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.casa.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.casa.piezas,
      },
    },
    {
      id: 'g5_salon_9',
      curso: '5º Primaria',
      numero: 9,
      titulo: 'Unidades de Superficie y Masa',
      subtitulo: 'Clasifica medidas equivalentes',
      mecanica: 'clasificacion_orden',
      objetivoCurricular: 'Equivalencias métricas y sexagesimales.',
      reglaCopiloto: 'Comprobad cuántos ceros o lugares decimales separan cada unidad.',
      clasificacionOrden: {
        subtipo: 'clasificar_contenedores',
        contenedores: [
          { id: 'u1', etiqueta: 'Equivale a 0,5 kg (500 g)', descripcion: 'Medio kilogramo' },
          { id: 'u2', etiqueta: 'Equivale a 2,5 m (250 cm)', descripcion: 'Dos metros y medio' },
          { id: 'u3', etiqueta: 'Equivale a 1,5 h (90 min)', descripcion: 'Hora y media' },
        ],
        elementos: [
          { id: 'me1', texto: '500 gramos', contenedorCorrectoId: 'u1' },
          { id: 'me2', texto: '250 cm', contenedorCorrectoId: 'u2' },
          { id: 'me3', texto: '90 minutos', contenedorCorrectoId: 'u3' },
          { id: 'me4', texto: '1/2 kg', contenedorCorrectoId: 'u1' },
          { id: 'me5', texto: '2.500 mm', contenedorCorrectoId: 'u2' },
          { id: 'me6', texto: '1 h 30 min', contenedorCorrectoId: 'u3' },
        ],
      },
    },
    {
      id: 'g5_salon_10',
      curso: '5º Primaria',
      numero: 10,
      titulo: 'El 99 Decimal (2 Rondas)',
      subtitulo: 'Estrategia con decimales contra la IA',
      mecanica: 'el_99',
      objetivoCurricular: 'Agilidad con décimas y centésimas en cálculo mental.',
      reglaCopiloto: 'Aprovechad +2.5 y -1.5 para esquivar el límite de 99.',
      el99: {
        metaLimite: 99,
        rondasParaGanar: 2,
        modoAvanzado: 'decimales',
        cartasEspeciales: ['+10', '-10', '+2.5', '-1.5', 'invertir', 'pasar'],
      },
    },
    {
      id: 'g5_salon_11',
      curso: '5º Primaria',
      numero: 11,
      titulo: 'Cierra la Caja ×3 Rondas',
      subtitulo: 'Resistencia operacional del 1 al 9',
      mecanica: 'shut_the_box',
      objetivoCurricular: 'Cálculo ágil de combinaciones con 2 dados.',
      reglaCopiloto: 'Buscad cerrar primero 9, 8 y 7 siempre que salgan combinaciones compatibles.',
      shutTheBox: { maxFicha: 9, numDados: 2, permitirOperaciones: ['+', '-', '×', '÷'], rondasObjetivo: 3 },
    },
    {
      id: 'g5_salon_12',
      curso: '5º Primaria',
      numero: 12,
      titulo: 'Cohete Avanzado sin Guías',
      subtitulo: 'Tangram maestro por contorno',
      mecanica: 'tangram',
      objetivoCurricular: 'Composición precisa de 5 polígonos sin apoyos internos.',
      reglaCopiloto: 'Verificador revisa que ningún borde sobresalga del contorno.',
      tangram: {
        siluetaNombre: TANGRAM_SILUETAS.cohete.nombre,
        mostrarGuiasInternas: false,
        piezas: TANGRAM_SILUETAS.cohete.piezas,
      },
    },
  ],
  flashNumerico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const isSub = n % 2 === 1;
    return {
      id: `g5_flash_${n}`,
      curso: '5º Primaria',
      numero: n,
      titulo: isSub ? `Porcentajes en Cuadrícula · Flash ${n}` : `Operaciones y Decimales · Flash ${n}`,
      categoria: isSub ? 'subitizacion' : 'calculo_relampago',
      tipoPredominante: isSub ? 'cuadricula_100' : 'redondeo_estimacion',
      exposicionDefaultMs: Math.max(1000, 2000 - n * 75),
      objetivoCurricular: 'Estimación decimal, porcentajes visuales (10%, 25%, 50%) y cálculo combinado.',
      items: [
        {
          id: 'f1',
          tipo: 'cuadricula_100',
          consigna: '¿Qué porcentaje de la cuadrícula viste coloreado?',
          cantidad: 20 + (n % 4) * 15,
          opciones: [
            `${10 + (n % 4) * 15}%`,
            `${20 + (n % 4) * 15}%`,
            `${30 + (n % 4) * 15}%`,
            `${25 + (n % 4) * 15}%`,
          ],
          correctaIndex: 1,
          explicacion: `En una malla de 100 cuadrados, cada cuadrado vale 1%: ${20 + (n % 4) * 15}%.`,
        },
        {
          id: 'f2',
          tipo: 'amigos_10_100',
          consigna: 'Completa hasta 10:',
          expresionFlash: `3,65 + ? = 10`,
          opciones: ['6,35', '6,45', '7,35', '5,35'],
          correctaIndex: 0,
          explicacion: '3,65 + 0,35 = 4, y 4 + 6 = 10 → 6,35.',
        },
        {
          id: 'f3',
          tipo: 'dobles_mitades',
          consigna: 'Calcula el 10% y el 50%:',
          expresionFlash: `50% de ${180 + n * 10}`,
          opciones: [`${80 + n * 5}`, `${90 + n * 5}`, `${100 + n * 5}`, `${45 + n * 5}`],
          correctaIndex: 1,
          explicacion: `El 50% es la mitad exacta: (${180 + n * 10}) ÷ 2 = ${90 + n * 5}.`,
        },
        {
          id: 'f4',
          tipo: 'redondeo_estimacion',
          consigna: 'Estima mentalmente el producto decimal:',
          expresionFlash: `19,8 × 5 ≈ ?`,
          opciones: ['90', '100', '110', '120'],
          correctaIndex: 1,
          explicacion: '19,8 ≈ 20; 20 × 5 = 100.',
        },
        {
          id: 'f5',
          tipo: 'base_10',
          consigna: 'Si cada placa vale 1 entero y cada barra 0,1, ¿qué decimal viste?',
          base10: { centenas: 2, decenas: 6, unidades: 4 },
          opciones: ['2,64', '26,4', '0,264', '2,46'],
          correctaIndex: 0,
          explicacion: '2 enteros + 6 décimas + 4 centésimas = 2,64.',
        },
      ],
    };
  }),
  laboratorioIdeal: buildStaticIdealMissions('5º Primaria', 'es'),
  oidoMatematico: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    return {
      id: `g5_oido_${n}`,
      curso: '5º Primaria',
      numero: n,
      titulo: `Boletín Matemático de Radio #${n}`,
      tematica: n % 2 === 0 ? 'Porcentajes y Gráficos' : 'Decimales y Sexagesimal',
      guionAudio:
        n % 2 === 0
          ? `De los 200 estudiantes que votaron el destino del viaje de 5.º, el 50 por ciento eligió montaña, el 25 por ciento eligió playa y el resto eligió ciudad histórica.`
          : `Un ciclista entrenó 2 horas y 30 minutos el lunes a un ritmo medio de 20 kilómetros por hora. Bebió 1,5 litros de agua y pinchó una rueda en el kilómetro 18.`,
      pistasBlocNotas:
        n % 2 === 0
          ? ['Total: 200 alumnos', 'Montaña: 50%', 'Playa: 25%', 'Resto: ?%']
          : ['Tiempo: 2,5 horas (2 h 30 min)', 'Velocidad: 20 km/h', 'Agua: 1,5 L'],
      preguntas:
        n % 2 === 0
          ? [
              { id: 'q1', enunciado: 'Si el 25% de los 200 estudiantes eligió playa, ¿cuántos alumnos fueron?', opciones: ['25 alumnos', '50 alumnos', '100 alumnos'], correctaIndex: 1, explicacion: 'El 25% es la cuarta parte: 200 ÷ 4 = 50 alumnos.', errorSiFalla: 'estimacion' },
              { id: 'q2', enunciado: '¿Qué porcentaje representa el «resto» que eligió ciudad histórica?', opciones: ['15%', '25%', '35%'], correctaIndex: 1, explicacion: '100% - (50% + 25%) = 25%.', errorSiFalla: 'canjes' },
              { id: 'q3', enunciado: '¿Cuántos alumnos votaron montaña?', opciones: ['50 alumnos', '100 alumnos', '150 alumnos'], correctaIndex: 1, explicacion: 'El 50% de 200 es la mitad: 100 alumnos.', errorSiFalla: 'estimacion' },
            ]
          : [
              { id: 'q1', enunciado: 'A 20 km por hora, ¿cuántos km recorrió en 2 horas y media?', opciones: ['40 km', '45 km', '50 km'], correctaIndex: 2, explicacion: '2 horas × 20 = 40 km, más media hora (10 km) = 50 km.', errorSiFalla: 'unidades' },
              { id: 'q2', enunciado: '¿Cuántos minutos son 2 horas y 30 minutos?', opciones: ['130 min', '150 min', '230 min'], correctaIndex: 1, explicacion: '2 × 60 + 30 = 150 minutos.', errorSiFalla: 'unidades' },
              { id: 'q3', enunciado: '¿Qué dato escuchado NO sirve para hallar los km recorridos?', opciones: ['Las 2 horas y 30 min', 'La velocidad de 20 km/h', 'Los 1,5 litros de agua'], correctaIndex: 2, explicacion: 'El agua bebida es un dato intruso para calcular la distancia.', errorSiFalla: 'datos_intrusos' },
            ],
    };
  }),
  maestroNumero: MAESTRO_GRADE_5,
  detectiveImposibles: Array.from({ length: 12 }, (_, idx) => {
    const n = idx + 1;
    const esPosible = n % 3 === 0;
    return {
      id: `g5_det_${n}`,
      curso: '5º Primaria',
      numero: n,
      titulo: esPosible ? `Oferta de Patinete #${n}` : `Altura del Colegio #${n}`,
      tipoCaso: esPosible ? 'factura_ticket' : 'noticia_datos',
      textoCaso: esPosible
        ? 'Oferta comprobada: un patinete de 80 € con un 25% de descuento cuesta 60 €.'
        : 'Noticia viral: «Un edificio escolar de 3 plantas mide 450 metros de altura total según el dron».',
      herramientaRecomendada: esPosible ? 'balanza_logica' : 'comprobador_magnitudes',
      datosParaHerramienta: esPosible
        ? { ladoIzq: 60, ladoIzqLabel: '80 € - 25% (20 €)', ladoDer: 60, ladoDerLabel: 'Precio rebajado' }
        : { valorOriginal: 450, unidadOriginal: 'm', unidadDestino: 'cm', referenciaReal: 'Cada planta escolar mide unos 3-4 m (3 plantas ≈ 10-12 m).' },
      esPosible,
      justificacionOpciones: esPosible
        ? ['Es POSIBLE: el 25% de 80 es 20 €, y 80 - 20 = 60 €.', 'Es IMPOSIBLE porque 80 - 25 = 55 €.', 'Falta multiplicar por 2.']
        : ['Es IMPOSIBLE: 450 m equivale a un rascacielos de más de 100 plantas, no a un colegio de 3.', 'Es POSIBLE si tiene tejado alto.', 'Es IMPOSIBLE porque 450 m son 45 cm.'],
      justificacionCorrectaIndex: 0,
      explicacionExperta: esPosible
        ? '25% = 1/4 de 80 = 20 € de rebaja; 80 - 20 = 60 €.'
        : 'Estimar 3 plantas × 3,5 m da ~10,5 m, muy lejos de 450 m (seguramente quisieron decir 450 cm o 10,5 m).',
      errorAsociado: 'estimacion',
    };
  }),
};
