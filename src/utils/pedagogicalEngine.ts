import {
  EvaluacionLecturaCompleta,
  PalabraEvaluada,
  TipoErrorLectura,
} from '../types/assessment';
import { BAREMOS_LECTURA_PRIMARIA } from '../data/lomloeData';

// Limpieza básica de signos de puntuación para comparar raíces de palabras
export function limpiarPalabra(palabra: string): string {
  return palabra
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()¿?¡!"«»]/g, '')
    .trim();
}

// Baremación de velocidad lectora de Educación Primaria
export function calcularCategoriaVelocidad(
  pcpm: number,
  curso: string
): { categoria: 'Adecuada' | 'Lenta / En desarrollo' | 'Muy rápida con pérdida de precisión'; baremo: string } {
  const info = BAREMOS_LECTURA_PRIMARIA[curso] || BAREMOS_LECTURA_PRIMARIA['2º Primaria'];
  const { pcpmMin, pcpmMax, curso: nombreCurso } = info;

  let categoria: 'Adecuada' | 'Lenta / En desarrollo' | 'Muy rápida con pérdida de precisión' = 'Adecuada';
  if (pcpm < pcpmMin) {
    categoria = 'Lenta / En desarrollo';
  } else if (pcpm > pcpmMax + 30) {
    categoria = 'Muy rápida con pérdida de precisión';
  } else {
    categoria = 'Adecuada';
  }

  return {
    categoria,
    baremo: `${nombreCurso}: ${pcpmMin} - ${pcpmMax} PCPM`,
  };
}

// Generador de evaluación pedagógica local de respaldo (en caso de fallo de red o modo offline)
export function generarEvaluacionRespaldo(
  textoOriginal: string,
  transcripcionObservada: string,
  duracionSegundos: number,
  curso: string,
  pregunta: string,
  respuesta: string
): EvaluacionLecturaCompleta {
  const palabrasTexto = textoOriginal.split(/\s+/).filter(Boolean);
  const palabrasLeidas = transcripcionObservada.split(/\s+/).filter(Boolean);

  let omisiones = 0;
  let sustituciones = 0;
  let adiciones = 0;
  let vacilaciones = 0;

  const detallePalabras: PalabraEvaluada[] = [];

  // Mapeo básico comparativo
  palabrasTexto.forEach((palabraOriginal, index) => {
    const limpiaOriginal = limpiarPalabra(palabraOriginal);
    const leida = palabrasLeidas[index];
    const limpiaLeida = leida ? limpiarPalabra(leida) : '';

    if (!leida) {
      omisiones++;
      detallePalabras.push({
        palabra_original: palabraOriginal,
        estado: 'omision',
        observacion: 'Palabra omitida por el alumno.',
      });
    } else if (leida.includes('...') || leida.includes('-')) {
      vacilaciones++;
      detallePalabras.push({
        palabra_original: palabraOriginal,
        estado: 'vacilacion_silabeo',
        palabra_leida: leida,
        observacion: 'Silabeo o vacilación fonológica al decodificar.',
      });
    } else if (limpiaOriginal !== limpiaLeida) {
      sustituciones++;
      detallePalabras.push({
        palabra_original: palabraOriginal,
        estado: 'sustitucion',
        palabra_leida: leida,
        observacion: `Sustitución de "${palabraOriginal}" por "${leida}".`,
      });
    } else {
      detallePalabras.push({
        palabra_original: palabraOriginal,
        estado: 'correcta',
      });
    }
  });

  const totalPalabras = palabrasTexto.length;
  const duracionMinutos = Math.max(0.1, duracionSegundos / 60);
  const ppm = Math.round(palabrasLeidas.length / duracionMinutos);
  const totalErrores = omisiones + sustituciones;
  const pcpm = Math.max(0, Math.round((palabrasLeidas.length - totalErrores) / duracionMinutos));

  const { categoria, baremo } = calcularCategoriaVelocidad(pcpm, curso);

  // Estimación de nota competencial según PCPM y comprensión
  let grado: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde' = 'Verde';
  let nota = 8.5;

  if (categoria === 'Lenta / En desarrollo' || totalErrores > 6) {
    if (totalErrores > 10 || pcpm < 30) {
      grado = 'Rojo';
      nota = 4.0;
    } else {
      grado = 'Naranja';
      nota = 5.8;
    }
  } else if (totalErrores > 3) {
    grado = 'Amarillo';
    nota = 7.4;
  } else {
    grado = 'Verde';
    nota = 9.2;
  }

  return {
    resumen_pedagogico: `El alumno completó la lectura del texto en ${duracionSegundos} segundos con un ritmo de ${pcpm} palabras correctas por minuto. Muestra un nivel de decodificación ${categoria.toLowerCase()} acorde al curso ${curso}.`,
    velocidad_y_fluidez: {
      duracion_segundos: duracionSegundos,
      total_palabras_texto: totalPalabras,
      total_palabras_leidas: palabrasLeidas.length,
      total_errores: totalErrores,
      ppm,
      pcpm,
      categoria_velocidad: categoria,
      baremo_referencia: baremo,
    },
    deteccion_errores: {
      conteo: {
        omisiones,
        sustituciones,
        adiciones,
        vacilaciones_silabeo: vacilaciones,
      },
      detalle_palabras: detallePalabras,
    },
    prosodia_y_expresividad: {
      puntuacion_prosodia: grado === 'Verde' ? 9 : grado === 'Amarillo' ? 7 : 5,
      entonacion_general:
        grado === 'Verde'
          ? 'Natural y expresiva'
          : grado === 'Amarillo'
          ? 'Aceptable con momentos planos'
          : 'Silábica y entrecortada',
      respeto_puntuacion: {
        puntuacion: grado === 'Verde' ? 9 : 6,
        observacion:
          grado === 'Verde'
            ? 'Realiza las pausas adecuadas ante puntos y comas facilitando el ritmo.'
            : 'Ocasionalmente pasa por alto los signos de puntuación.',
      },
      modulacion_signos: {
        puntuacion: grado === 'Verde' ? 9 : 6,
        observacion:
          grado === 'Verde'
            ? 'Modula adecuadamente las oraciones exclamativas e interrogativas.'
            : 'Requiere recordar elevar el tono ante signos de admiración o pregunta.',
      },
    },
    comprension_y_alertas: {
      pregunta_comprension: pregunta,
      respuesta_alumno: respuesta,
      nivel_comprension: respuesta && respuesta.length > 8 ? 'Adecuada' : 'Parcial / Incompleta',
      puntuacion_comprension: respuesta && respuesta.length > 8 ? 8 : 6,
      justificacion_comprension: 'El alumno demuestra haber captado los elementos centrales del relato oralmente.',
      alertas_pedagogicas:
        vacilaciones > 2
          ? [
              {
                tipo_alerta: 'Silabeo y Vacilación en Trabadas',
                severidad: 'Moderada',
                descripcion:
                  'Presenta pausas al decodificar sílabas con grupos consonánticos dobles (ej. br, tr, cr).',
              },
            ]
          : [],
    },
    plan_de_accion: [
      {
        titulo: 'Lectura en Eco y Modelado Prosódico',
        contexto: 'Aula y Casa',
        duracion_sugerida: '5 minutos al día',
        objetivo: 'Mejorar la melodía del texto y el respeto a las pausas en comas y puntos.',
        descripcion:
          'El maestro o adulto lee una frase marcando bien la entonación y las pausas; a continuación, el alumno la repite inmediatamente imitando el ritmo y tono.',
      },
      {
        titulo: 'Caza de Palabras Trabadas con Tarjetas',
        contexto: 'Aula',
        duracion_sugerida: '7 minutos',
        objetivo: 'Automatizar la ruta visual de palabras con grupos como br, dr, pr y tr.',
        descripcion:
          'Juego de emparejar tarjetas con palabras trabadas del texto ilustradas con pictogramas rápidos para afianzar el reconocimiento directo.',
      },
    ],
    evaluacion_lomloe: {
      grado_adquisicion: grado,
      nota_numerica: nota,
      competencia_especifica:
        'CE 3: Leer de manera acompañada y progresivamente autónoma textos seleccionados, con fluidez, entonación adecuada y comprensión.',
      competencias_clave_asociadas: ['CCL1', 'CCL2', 'CD1', 'CPSAA4'],
      comentario_boletin: `En la lectura en voz alta correspondiente a este trimestre, el alumno alcanza un grado de adquisición ${grado} (${nota}/10). Muestra una fluidez lectora de ${pcpm} palabras correctas por minuto y comprende adecuadamente las ideas principales.`,
    },
    puntos_criticos_mejora_docente: [
      totalErrores > 2
        ? 'Detección en screening: El alumno sustituye grafías en palabras polisílabas, afectando la fidelidad del texto.'
        : 'Screening de fluidez: Consolidar el ritmo continuo erradicando micro-pausas entre palabras conectadas.',
      vacilaciones > 0
        ? 'Riesgo de silabeo: Vacilación fonológica en grupos trabados. Se recomienda entrenamiento intensivo de taquitoscopio.'
        : 'Prosodia expresiva: Entrenar el respeto estricto a las pausas en comas (0.5s) y modulación de oraciones interrogativas.',
      'Orientación para el docente: Fomentar lectura en eco durante 5 minutos diarios antes de iniciar la jornada.',
    ],
    perfil_screening_riesgo:
      totalErrores > 5 || pcpm < 40
        ? 'Riesgo de silabeo / ruta fonológica lenta'
        : totalErrores > 2
        ? 'Lectura precipitada con inexactitud léxica'
        : 'Normotípico con fluidez en afianzamiento',
  };
}

// Exportación a formato CSV para hojas de cálculo de maestros
export function exportarCalificacionesCSV(
  alumnos: { nombre: string; curso: string; evaluaciones: any[] }[],
  areaNombre: string
): string {
  const maxEvidencias = Math.max(
    3,
    ...alumnos.flatMap((a) => (a.evaluaciones || []).map((ev) => ev?.evidencias?.length || 0))
  );
  const evHeaders = Array.from({ length: maxEvidencias }, (_, i) => `Evidencia ${i + 1}`);
  const encabezados = ['Alumno', 'Curso', 'Área', 'Competencia', ...evHeaders, 'Nota Media'];
  const filas: string[] = [encabezados.join(';')];

  alumnos.forEach((alumno) => {
    alumno.evaluaciones.forEach((ev) => {
      const evCols = Array.from({ length: maxEvidencias }, (_, i) => `"${ev.evidencias?.[i]?.grado || '-'}"`);
      const media = ev.media ? ev.media.toFixed(1) : '-';
      filas.push(`"${alumno.nombre}";"${alumno.curso}";"${areaNombre}";"${ev.competenciaNombre}";${evCols.join(';')};"${media}"`);
    });
  });

  return filas.join('\n');
}

// Exportación en formato matricial/pivotado compatible con Moodle Gradebook (1 fila por alumno)
export function exportarCalificacionesMoodleCSV(
  alumnos: {
    id: string;
    nombre: string;
    curso?: string;
    calificaciones: Record<string, any>;
  }[],
  areaNombre: string,
  trimestre: number,
  competencias: { id: string; codigo: string }[],
  calcularMedia: (al: any, compId: string) => { media: number | null },
  calcularNotaFinal: (al: any) => { notaFinal: number | null }
): string {
  const sanitize = (val: string | null | undefined): string => {
    if (val === null || val === undefined) return '';
    let str = String(val).trim();
    // Neutralizar fórmulas CSV injection (=, +, -, @)
    if (/^[=+\-@]/.test(str)) {
      str = `'${str}`;
    }
    // Escapar comillas dobles
    str = str.replace(/"/g, '""');
    return `"${str}"`;
  };

  const headers = [
    'ID Alumno',
    'Alumno',
    'Curso',
    'Área',
    'Trimestre',
    ...competencias.map((c) => c.codigo),
    'Nota Final',
  ];

  const filas: string[] = [headers.join(';')];

  alumnos.forEach((al) => {
    const idAl = sanitize(al.id || al.nombre);
    const nombreAl = sanitize(al.nombre);
    const cursoAl = sanitize(al.curso || '');
    const areaAl = sanitize(areaNombre);
    const trimAl = sanitize(String(trimestre));

    const compCols = competencias.map((comp) => {
      const res = calcularMedia(al, comp.id);
      if (res.media === null || res.media === undefined || isNaN(res.media)) {
        return '';
      }
      return res.media.toFixed(2);
    });

    const notaFinRes = calcularNotaFinal(al);
    const notaFinalStr =
      notaFinRes.notaFinal !== null &&
      notaFinRes.notaFinal !== undefined &&
      !isNaN(notaFinRes.notaFinal)
        ? notaFinRes.notaFinal.toFixed(2)
        : '';

    const rowValues = [
      idAl,
      nombreAl,
      cursoAl,
      areaAl,
      trimAl,
      ...compCols,
      notaFinalStr,
    ];

    filas.push(rowValues.join(';'));
  });

  // Prefijo UTF-8 BOM (\uFEFF) para compatibilidad con Moodle y Excel
  return '\uFEFF' + filas.join('\r\n');
}

