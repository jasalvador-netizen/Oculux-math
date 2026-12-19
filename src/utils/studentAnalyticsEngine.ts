import {
  AREAS_CURRICULARES_PRIMARIA,
  BAREMOS_LECTURA_PRIMARIA,
  BaremoLectura,
  CompetenciaEspecifica,
} from '../data/lomloeData';
import {
  GradoSemaforo,
  RegistroProgresoAlumno,
  Usuario,
} from '../types/assessment';
import {
  AlumnoFilaSafe,
  getAnonymousPlayerAlias,
  gradoSemaforoToScore,
  porcentajeToGradoSemaforo,
} from './gameStateGuard';

// ============================================================================
// MOTOR DE ANALÍTICA DETERMINISTA Y PRIVADO (100% OFFLINE / SIN APIS EXTERNAS)
// ============================================================================

export type ModuloAnaliticaKey =
  | 'gimnasio'
  | 'eleva'
  | 'estrategias_lectoras'
  | 'comprension_oral'
  | 'oido_maestro'
  | 'subo_nivel'
  | 'taquitoscopio'
  | 'detective'
  | 'diario_lector';
export type NivelCognitivoKey = 'LITERAL' | 'INFERENCIAL' | 'GLOBAL';

export interface MetricaCognitiva {
  nivel: NivelCognitivoKey;
  etiqueta: string;
  aciertos: number;
  fallos: number;
  total: number;
  pctAcierto: number | null;
  pctFallo: number | null;
  evaluado: boolean;
}

export interface DesgloseCognitivoPorFuente {
  comprensionOral: Record<NivelCognitivoKey, MetricaCognitiva>;
  estrategiasLectoras: Record<NivelCognitivoKey, MetricaCognitiva>;
  consolidado: Record<NivelCognitivoKey, MetricaCognitiva>;
}

export interface ResumenModuloAlumno {
  modulo: ModuloAnaliticaKey;
  nombre: string;
  subtitulo: string;
  sesionesCompletadas: number;
  evaluado: boolean;
  tasaAciertosPct: number | null;
  tasaFallosPct: number | null;
  aciertosTotales: number;
  fallosTotales: number;
  itemsEvaluados: number;
  precisionMediaPct: number | null;
  gradoDominante: GradoSemaforo;
  notaEquivalente: number | null; // Escala 1-10
  tiempoTotalSegundos: number;
  ultimaFecha: string | null;
}

export interface SeriePpmPunto {
  id: string;
  fecha: string;
  fechaCorta: string;
  modulo: ModuloAnaliticaKey;
  moduloLabel: string;
  tituloActividad: string;
  ppm: number;
  modalidad: 'Oral' | 'Silenciosa';
}

export interface EstadisticaVelocidadLectora {
  seriePpm: SeriePpmPunto[];
  ppmMedia: number | null;
  ppmUltima: number | null;
  ppmMinObservada: number | null;
  ppmMaxObservada: number | null;
  deltaPrimeraUltima: number | null;
  tendencia: 'mejora' | 'estable' | 'descenso' | 'sin_datos';
  baremoCurso: BaremoLectura;
  posicionBaremo: 'por_debajo' | 'en_baremo' | 'por_encima' | 'sin_datos';
}

export interface EstadisticaLatenciaReaccion {
  muestrasValidas: number;
  atipicosDescartados: number; // > 30s (30.000 ms)
  medianaMs: number | null;
  promedioMs: number | null;
  medianaSegundos: number | null;
  promedioSegundos: number | null;
  minSegundos: number | null;
  maxSegundos: number | null;
  evaluado: boolean;
}

export interface CriterioEstadoAnalitica {
  competenciaId: string;
  codigo: string;
  nombre: string;
  descriptores: string[];
  ponderacionPct: number;
  evidencias: GradoSemaforo[];
  evidenciasValidasCount: number;
  notaMedia: number | null; // 1-10 sobre evidencias no nulas
  notaAportadaPonderada: number | null;
  grado: GradoSemaforo;
  origen: 'cuaderno' | 'sesiones' | 'sin_evaluar';
  modulosVinculados: string[];
}

export interface DiagnosticoReglaLocal {
  id: string;
  tipo: 'fortaleza' | 'mejora' | 'alerta_ritmo';
  prioridad: 'positiva' | 'media' | 'alta';
  titulo: string;
  descripcion: string;
  accionRecomendada: string;
  moduloRelacionado: string;
}

export interface AlumnoAnaliticaConsolidada {
  alumnoKey: string;
  alumnoId: string;
  aliasAnonimo: string;
  codigoJugador: string;
  curso: string;
  evaluadoGlobal: boolean;
  gradoGlobal: GradoSemaforo;
  notaFinalPonderada: number | null;
  tasaAciertosGlobalPct: number | null;
  tasaFallosGlobalPct: number | null;
  misionesCompletadas: number;
  sesionesPorModulo: Record<ModuloAnaliticaKey, ResumenModuloAlumno>;
  desgloseCognitivo: DesgloseCognitivoPorFuente;
  velocidadLectora: EstadisticaVelocidadLectora;
  latenciaReaccion: EstadisticaLatenciaReaccion;
  criteriosEstado: CriterioEstadoAnalitica[];
  diagnosticos: DiagnosticoReglaLocal[];
  resumenDatosIncompletos: {
    modulosEvaluados: number;
    modulosTotales: number;
    criteriosEvaluados: number;
    criteriosTotales: number;
    evidenciasRegistradas: number;
    evidenciasPosibles: number;
  };
}

export interface EntradaAlumnoCatalogo {
  key: string;
  id: string;
  nombreReal: string;
  aliasAnonimo: string;
  codigoJugador: string;
  curso: string;
  usuario?: Usuario;
  filaCuaderno?: AlumnoFilaSafe;
}

const MAX_REACTION_OUTLIER_MS = 30000;

const ETIQUETAS_COGNITIVAS: Record<NivelCognitivoKey, string> = {
  LITERAL: 'Datos / Directa',
  INFERENCIAL: 'Estrategia / Relación',
  GLOBAL: 'Crítica / Verificación',
};

function normalizarTexto(txt?: string | null): string {
  return (txt || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

function clampPct(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

function roundTo(val: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function formatShortDate(isoDate?: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate.slice(0, 10);
  const d = String(parsed.getDate()).padStart(2, '0');
  const m = String(parsed.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
}

export function clasificarModuloSesion(
  tipoSesion?: RegistroProgresoAlumno['tipoSesion'] | string
): ModuloAnaliticaKey | null {
  switch (tipoSesion) {
    case 'gimnasio':
      return 'gimnasio';
    case 'eleva':
      return 'eleva';
    case 'laboratorio_ideal':
    case 'estrategias_lectoras':
    case 'minijuego_silencioso':
      return 'estrategias_lectoras';
    case 'salon_juegos':
    case 'evaluacion_oral':
    case 'lectura_adaptativa':
      return 'comprension_oral';
    case 'oido_matematico':
    case 'oido_maestro':
      return 'oido_maestro';
    case 'maestro_numero':
    case 'subo_nivel':
      return 'subo_nivel';
    case 'flash_numerico':
    case 'taquitoscopio':
      return 'taquitoscopio';
    case 'detective_imposibles':
    case 'detective':
      return 'detective';
    case 'diario_lector':
      return 'diario_lector';
    default:
      return null;
  }
}

function scoreToGradoSemaforo(score: number): Exclude<GradoSemaforo, null> {
  if (score >= 8.5) return 'Verde';
  if (score >= 6.5) return 'Amarillo';
  if (score >= 4.5) return 'Naranja';
  return 'Rojo';
}

function crearMetricaCognitivaVacia(nivel: NivelCognitivoKey): MetricaCognitiva {
  return {
    nivel,
    etiqueta: ETIQUETAS_COGNITIVAS[nivel],
    aciertos: 0,
    fallos: 0,
    total: 0,
    pctAcierto: null,
    pctFallo: null,
    evaluado: false,
  };
}

function finalizarMetricaCognitiva(m: MetricaCognitiva): MetricaCognitiva {
  if (m.total <= 0) {
    return {
      ...m,
      aciertos: 0,
      fallos: 0,
      total: 0,
      pctAcierto: null,
      pctFallo: null,
      evaluado: false,
    };
  }
  const aciertosSeguros = Math.max(0, Math.min(m.total, m.aciertos));
  const fallosSeguros = Math.max(0, m.total - aciertosSeguros);
  const pctAcierto = clampPct((aciertosSeguros / m.total) * 100);
  return {
    ...m,
    aciertos: aciertosSeguros,
    fallos: fallosSeguros,
    pctAcierto,
    pctFallo: 100 - pctAcierto,
    evaluado: true,
  };
}

function extraerPorcentajeSesion(p: RegistroProgresoAlumno): {
  pctAcierto: number | null;
  aciertos: number;
  fallos: number;
  items: number;
} {
  const totalQ = typeof p.preguntasTotales === 'number' && p.preguntasTotales > 0 ? p.preguntasTotales : 0;
  const aciertosQ = typeof p.preguntasAcertadas === 'number' && p.preguntasAcertadas >= 0 ? p.preguntasAcertadas : null;

  if (totalQ > 0 && aciertosQ !== null) {
    const cleanAcc = Math.min(totalQ, aciertosQ);
    const pct = clampPct((cleanAcc / totalQ) * 100);
    return {
      pctAcierto: pct,
      aciertos: cleanAcc,
      fallos: Math.max(0, totalQ - cleanAcc),
      items: totalQ,
    };
  }

  if (typeof p.puntuacionComprension === 'number' && Number.isFinite(p.puntuacionComprension)) {
    const pct = clampPct(p.puntuacionComprension);
    return {
      pctAcierto: pct,
      aciertos: pct,
      fallos: 100 - pct,
      items: 100,
    };
  }

  if (typeof p.precisionLectura === 'number' && Number.isFinite(p.precisionLectura)) {
    const pct = clampPct(p.precisionLectura);
    return {
      pctAcierto: pct,
      aciertos: pct,
      fallos: 100 - pct,
      items: 100,
    };
  }

  const grado = p.calificacionCurricular || p.calificacionLomloe;
  if (grado) {
    const pctMap: Record<Exclude<GradoSemaforo, null>, number> = {
      Verde: 92,
      Amarillo: 75,
      Naranja: 55,
      Rojo: 35,
    };
    const pct = pctMap[grado];
    return {
      pctAcierto: pct,
      aciertos: pct,
      fallos: 100 - pct,
      items: 100,
    };
  }

  return { pctAcierto: null, aciertos: 0, fallos: 0, items: 0 };
}

function calcularEstadisticaLatencia(sesiones: RegistroProgresoAlumno[]): EstadisticaLatenciaReaccion {
  const muestrasValidasMs: number[] = [];
  let atipicosDescartados = 0;

  for (const s of sesiones) {
    if (Array.isArray(s.tiemposReaccionMs) && s.tiemposReaccionMs.length > 0) {
      for (const raw of s.tiemposReaccionMs) {
        if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) continue;
        if (raw > MAX_REACTION_OUTLIER_MS) {
          atipicosDescartados++;
          continue;
        }
        muestrasValidasMs.push(raw);
      }
    } else if (
      typeof s.tiempoReaccionMedioMs === 'number' &&
      Number.isFinite(s.tiempoReaccionMedioMs) &&
      s.tiempoReaccionMedioMs > 0
    ) {
      if (s.tiempoReaccionMedioMs > MAX_REACTION_OUTLIER_MS) {
        atipicosDescartados++;
      } else {
        muestrasValidasMs.push(s.tiempoReaccionMedioMs);
      }
    }
  }

  if (muestrasValidasMs.length === 0) {
    return {
      muestrasValidas: 0,
      atipicosDescartados,
      medianaMs: null,
      promedioMs: null,
      medianaSegundos: null,
      promedioSegundos: null,
      minSegundos: null,
      maxSegundos: null,
      evaluado: false,
    };
  }

  const ordenadas = [...muestrasValidasMs].sort((a, b) => a - b);
  const mid = Math.floor(ordenadas.length / 2);
  const medianaMs =
    ordenadas.length % 2 === 1
      ? ordenadas[mid]
      : (ordenadas[mid - 1] + ordenadas[mid]) / 2;
  const promedioMs =
    ordenadas.reduce((acc, v) => acc + v, 0) / ordenadas.length;

  return {
    muestrasValidas: ordenadas.length,
    atipicosDescartados,
    medianaMs: Math.round(medianaMs),
    promedioMs: Math.round(promedioMs),
    medianaSegundos: roundTo(medianaMs / 1000, 2),
    promedioSegundos: roundTo(promedioMs / 1000, 2),
    minSegundos: roundTo(ordenadas[0] / 1000, 2),
    maxSegundos: roundTo(ordenadas[ordenadas.length - 1] / 1000, 2),
    evaluado: true,
  };
}

function calcularDesgloseCognitivo(sesiones: RegistroProgresoAlumno[]): DesgloseCognitivoPorFuente {
  const crearBloque = (): Record<NivelCognitivoKey, MetricaCognitiva> => ({
    LITERAL: crearMetricaCognitivaVacia('LITERAL'),
    INFERENCIAL: crearMetricaCognitivaVacia('INFERENCIAL'),
    GLOBAL: crearMetricaCognitivaVacia('GLOBAL'),
  });

  const oral = crearBloque();
  const lectora = crearBloque();
  const consolidado = crearBloque();

  const acumular = (
    destino: Record<NivelCognitivoKey, MetricaCognitiva>,
    nivel: NivelCognitivoKey,
    aciertos: number,
    totales: number
  ) => {
    if (!Number.isFinite(totales) || totales <= 0) return;
    const cleanAcc = Math.max(0, Math.min(totales, Number.isFinite(aciertos) ? aciertos : 0));
    destino[nivel].aciertos += cleanAcc;
    destino[nivel].total += totales;
    destino[nivel].fallos += Math.max(0, totales - cleanAcc);
  };

  for (const s of sesiones) {
    if (!s.desgloseComprension) continue;
    const mod = clasificarModuloSesion(s.tipoSesion);
    if (mod !== 'comprension_oral' && mod !== 'estrategias_lectoras') continue;

    const target = mod === 'comprension_oral' ? oral : lectora;
    const d = s.desgloseComprension;

    acumular(target, 'LITERAL', d.literalesAcertadas, d.literalesTotales);
    acumular(target, 'INFERENCIAL', d.inferencialesAcertadas, d.inferencialesTotales);
    acumular(target, 'GLOBAL', d.globalesAcertadas, d.globalesTotales);

    acumular(consolidado, 'LITERAL', d.literalesAcertadas, d.literalesTotales);
    acumular(consolidado, 'INFERENCIAL', d.inferencialesAcertadas, d.inferencialesTotales);
    acumular(consolidado, 'GLOBAL', d.globalesAcertadas, d.globalesTotales);
  }

  return {
    comprensionOral: {
      LITERAL: finalizarMetricaCognitiva(oral.LITERAL),
      INFERENCIAL: finalizarMetricaCognitiva(oral.INFERENCIAL),
      GLOBAL: finalizarMetricaCognitiva(oral.GLOBAL),
    },
    estrategiasLectoras: {
      LITERAL: finalizarMetricaCognitiva(lectora.LITERAL),
      INFERENCIAL: finalizarMetricaCognitiva(lectora.INFERENCIAL),
      GLOBAL: finalizarMetricaCognitiva(lectora.GLOBAL),
    },
    consolidado: {
      LITERAL: finalizarMetricaCognitiva(consolidado.LITERAL),
      INFERENCIAL: finalizarMetricaCognitiva(consolidado.INFERENCIAL),
      GLOBAL: finalizarMetricaCognitiva(consolidado.GLOBAL),
    },
  };
}

function calcularVelocidadLectora(
  sesiones: RegistroProgresoAlumno[],
  curso: string
): EstadisticaVelocidadLectora {
  const baremoCurso =
    BAREMOS_LECTURA_PRIMARIA[curso] || BAREMOS_LECTURA_PRIMARIA['2º Primaria'];

  const ordenadas = [...sesiones].sort(
    (a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
  );

  const seriePpm: SeriePpmPunto[] = [];
  for (const s of ordenadas) {
    const mod = clasificarModuloSesion(s.tipoSesion);
    if (!mod) continue;

    const ppmVal =
      typeof s.pcpm === 'number' && s.pcpm > 0
        ? s.pcpm
        : typeof s.ppm === 'number' && s.ppm > 0
        ? s.ppm
        : typeof s.ppmSilenciosa === 'number' && s.ppmSilenciosa > 0
        ? s.ppmSilenciosa
        : null;

    if (ppmVal === null || !Number.isFinite(ppmVal)) continue;

    const modalidad: 'Oral' | 'Silenciosa' =
      typeof s.ppmSilenciosa === 'number' && s.ppmSilenciosa > 0 && mod === 'estrategias_lectoras'
        ? 'Silenciosa'
        : 'Oral';

    const moduloLabel =
      mod === 'gimnasio'
        ? 'Misión 0 · Gimnasio'
        : mod === 'eleva'
        ? 'Copiloto / Salón'
        : mod === 'estrategias_lectoras'
        ? 'Laboratorio IDEAL'
        : 'Salón de Juegos (CPA)';

    seriePpm.push({
      id: s.id,
      fecha: s.fecha,
      fechaCorta: formatShortDate(s.fecha),
      modulo: mod,
      moduloLabel,
      tituloActividad: s.tituloActividad || moduloLabel,
      ppm: Math.round(ppmVal),
      modalidad,
    });
  }

  if (seriePpm.length === 0) {
    return {
      seriePpm: [],
      ppmMedia: null,
      ppmUltima: null,
      ppmMinObservada: null,
      ppmMaxObservada: null,
      deltaPrimeraUltima: null,
      tendencia: 'sin_datos',
      baremoCurso,
      posicionBaremo: 'sin_datos',
    };
  }

  const valores = seriePpm.map((p) => p.ppm);
  const ppmMedia = Math.round(valores.reduce((a, b) => a + b, 0) / valores.length);
  const ppmUltima = valores[valores.length - 1];
  const ppmPrimera = valores[0];
  const deltaPrimeraUltima = seriePpm.length >= 2 ? ppmUltima - ppmPrimera : 0;

  let tendencia: EstadisticaVelocidadLectora['tendencia'] = 'estable';
  if (seriePpm.length >= 2) {
    if (deltaPrimeraUltima >= 4) tendencia = 'mejora';
    else if (deltaPrimeraUltima <= -4) tendencia = 'descenso';
  }

  let posicionBaremo: EstadisticaVelocidadLectora['posicionBaremo'] = 'en_baremo';
  if (ppmMedia < baremoCurso.pcpmMin) posicionBaremo = 'por_debajo';
  else if (ppmMedia > baremoCurso.pcpmMax) posicionBaremo = 'por_encima';

  return {
    seriePpm,
    ppmMedia,
    ppmUltima,
    ppmMinObservada: Math.min(...valores),
    ppmMaxObservada: Math.max(...valores),
    deltaPrimeraUltima,
    tendencia,
    baremoCurso,
    posicionBaremo,
  };
}

function resumirModulo(
  modulo: ModuloAnaliticaKey,
  nombre: string,
  subtitulo: string,
  sesiones: RegistroProgresoAlumno[]
): ResumenModuloAlumno {
  if (sesiones.length === 0) {
    return {
      modulo,
      nombre,
      subtitulo,
      sesionesCompletadas: 0,
      evaluado: false,
      tasaAciertosPct: null,
      tasaFallosPct: null,
      aciertosTotales: 0,
      fallosTotales: 0,
      itemsEvaluados: 0,
      precisionMediaPct: null,
      gradoDominante: null,
      notaEquivalente: null,
      tiempoTotalSegundos: 0,
      ultimaFecha: null,
    };
  }

  let aciertosSum = 0;
  let fallosSum = 0;
  let itemsSum = 0;
  let tiempoTotalSegundos = 0;
  const pctsSesion: number[] = [];
  const precisiones: number[] = [];

  for (const s of sesiones) {
    tiempoTotalSegundos += s.tiempoEntrenadoSegundos || 60;
    const ext = extraerPorcentajeSesion(s);
    if (ext.pctAcierto !== null) {
      pctsSesion.push(ext.pctAcierto);
      aciertosSum += ext.aciertos;
      fallosSum += ext.fallos;
      itemsSum += ext.items;
    }
    if (typeof s.precisionLectura === 'number' && Number.isFinite(s.precisionLectura)) {
      precisiones.push(clampPct(s.precisionLectura));
    }
  }

  // Excluir sesiones sin porcentaje evaluado del denominador
  const evaluado = pctsSesion.length > 0;
  const tasaAciertosPct = evaluado
    ? clampPct(pctsSesion.reduce((a, b) => a + b, 0) / pctsSesion.length)
    : null;
  const tasaFallosPct = tasaAciertosPct !== null ? 100 - tasaAciertosPct : null;
  const precisionMediaPct =
    precisiones.length > 0
      ? clampPct(precisiones.reduce((a, b) => a + b, 0) / precisiones.length)
      : null;

  const notaEquivalente =
    tasaAciertosPct !== null ? roundTo(Math.max(1, Math.min(10, tasaAciertosPct / 10)), 2) : null;
  const gradoDominante =
    tasaAciertosPct !== null ? porcentajeToGradoSemaforo(tasaAciertosPct) : null;

  const ordenadas = [...sesiones].sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
  );

  return {
    modulo,
    nombre,
    subtitulo,
    sesionesCompletadas: sesiones.length,
    evaluado,
    tasaAciertosPct,
    tasaFallosPct,
    aciertosTotales: aciertosSum,
    fallosTotales: fallosSum,
    itemsEvaluados: itemsSum,
    precisionMediaPct,
    gradoDominante,
    notaEquivalente,
    tiempoTotalSegundos,
    ultimaFecha: ordenadas[0]?.fecha || null,
  };
}

const MODULOS_POR_COMPETENCIA: Record<string, { modulos: ModuloAnaliticaKey[]; labels: string[] }> = {
  lengua_ce1: { modulos: ['estrategias_lectoras'], labels: ['Laboratorio IDEAL'] },
  lengua_ce2: {
    modulos: ['oido_maestro', 'comprension_oral', 'gimnasio'],
    labels: ['Oído Matemático', 'Salón de Juegos', 'Misión 0 · Gimnasio'],
  },
  lengua_ce3: {
    modulos: ['estrategias_lectoras', 'comprension_oral', 'gimnasio', 'eleva'],
    labels: ['Laboratorio IDEAL', 'Salón de Juegos (CPA)', 'Misión 0 · Gimnasio'],
  },
  lengua_ce4: { modulos: [], labels: ['Cuaderno CPA'] },
  lengua_ce5: { modulos: ['subo_nivel', 'eleva'], labels: ['Maestro del Número'] },
  lengua_ce6: { modulos: ['taquitoscopio', 'detective'], labels: ['Flash Numérico', 'Detective de Imposibles'] },
  lengua_ce7: { modulos: ['diario_lector'], labels: ['Bitácora de Misiones'] },
};

function calcularCriteriosEvaluacion(
  filaCuaderno: AlumnoFilaSafe | undefined,
  modulosResumen: Record<ModuloAnaliticaKey, ResumenModuloAlumno>,
  ponderacionesCustom?: Record<string, number>
): { criterios: CriterioEstadoAnalitica[]; notaFinalPonderada: number | null; gradoGlobal: GradoSemaforo } {
  const competencias: CompetenciaEspecifica[] =
    AREAS_CURRICULARES_PRIMARIA[0]?.competencias || [];

  const criterios: CriterioEstadoAnalitica[] = competencias.map((comp) => {
    const rawEv = filaCuaderno?.calificaciones?.[comp.id];
    const len = Math.max(3, Array.isArray(rawEv) ? rawEv.length : 0);
    const evidencias: GradoSemaforo[] = Array.from({ length: len }, (_, i) => rawEv?.[i] ?? null);

    const ponderacionPct =
      typeof ponderacionesCustom?.[comp.id] === 'number'
        ? ponderacionesCustom[comp.id]
        : comp.ponderacionSugerida;

    const mapComp = MODULOS_POR_COMPETENCIA[comp.id] || {
      modulos: [],
      labels: ['Cuaderno Docente'],
    };

    // 1. Estrictamente excluir evidencias nulas/undefined del denominador
    const notasValidasCuaderno = evidencias
      .filter((e): e is Exclude<GradoSemaforo, null> => e !== null && e !== undefined)
      .map((e) => gradoSemaforoToScore(e));

    if (notasValidasCuaderno.length > 0) {
      const media = roundTo(
        notasValidasCuaderno.reduce((a, b) => a + b, 0) / notasValidasCuaderno.length,
        2
      );
      return {
        competenciaId: comp.id,
        codigo: comp.codigo,
        nombre: comp.nombre,
        descriptores: comp.descriptores,
        ponderacionPct,
        evidencias,
        evidenciasValidasCount: notasValidasCuaderno.length,
        notaMedia: media,
        notaAportadaPonderada: roundTo((media * ponderacionPct) / 100, 2),
        grado: scoreToGradoSemaforo(media),
        origen: 'cuaderno',
        modulosVinculados: mapComp.labels,
      };
    }

    // 2. Si el cuaderno aún no tiene evidencias explícitas, derivar de módulos evaluados vinculados (excluyendo módulos sin evaluar)
    const notasModulos = mapComp.modulos
      .map((m) => modulosResumen[m])
      .filter((rm) => rm && rm.evaluado && rm.notaEquivalente !== null)
      .map((rm) => rm.notaEquivalente as number);

    if (notasModulos.length > 0) {
      const media = roundTo(
        notasModulos.reduce((a, b) => a + b, 0) / notasModulos.length,
        2
      );
      return {
        competenciaId: comp.id,
        codigo: comp.codigo,
        nombre: comp.nombre,
        descriptores: comp.descriptores,
        ponderacionPct,
        evidencias,
        evidenciasValidasCount: 0,
        notaMedia: media,
        notaAportadaPonderada: roundTo((media * ponderacionPct) / 100, 2),
        grado: scoreToGradoSemaforo(media),
        origen: 'sesiones',
        modulosVinculados: mapComp.labels,
      };
    }

    // 3. Criterio aún sin evaluar: excluido del denominador global
    return {
      competenciaId: comp.id,
      codigo: comp.codigo,
      nombre: comp.nombre,
      descriptores: comp.descriptores,
      ponderacionPct,
      evidencias,
      evidenciasValidasCount: 0,
      notaMedia: null,
      notaAportadaPonderada: null,
      grado: null,
      origen: 'sin_evaluar',
      modulosVinculados: mapComp.labels,
    };
  });

  // Nota final ponderada excluyendo criterios no evaluados del denominador
  let sumaPonderada = 0;
  let pesoEvaluadoTotal = 0;
  for (const c of criterios) {
    if (c.notaMedia !== null && c.ponderacionPct > 0) {
      sumaPonderada += c.notaMedia * c.ponderacionPct;
      pesoEvaluadoTotal += c.ponderacionPct;
    }
  }

  if (pesoEvaluadoTotal <= 0) {
    return { criterios, notaFinalPonderada: null, gradoGlobal: null };
  }

  const notaFinalPonderada = roundTo(sumaPonderada / pesoEvaluadoTotal, 2);
  return {
    criterios,
    notaFinalPonderada,
    gradoGlobal: scoreToGradoSemaforo(notaFinalPonderada),
  };
}

/**
 * Analizador determinista de patrones y alertas pedagógicas (100% offline).
 */
export function detectarPatronesPedagogicos(params: {
  tasaAciertosGlobalPct: number | null;
  sesionesPorModulo: Record<ModuloAnaliticaKey, ResumenModuloAlumno>;
  desgloseCognitivo: DesgloseCognitivoPorFuente;
  velocidadLectora: EstadisticaVelocidadLectora;
  latenciaReaccion: EstadisticaLatenciaReaccion;
  criteriosEstado: CriterioEstadoAnalitica[];
}): DiagnosticoReglaLocal[] {
  const {
    tasaAciertosGlobalPct,
    sesionesPorModulo,
    desgloseCognitivo,
    velocidadLectora,
    latenciaReaccion,
    criteriosEstado,
  } = params;

  const diagnosticos: DiagnosticoReglaLocal[] = [];
  const cons = desgloseCognitivo.consolidado;
  const baremo = velocidadLectora.baremoCurso;

  // Regla 1: Alerta de ritmo — Velocidad de respuesta alta pero baja precisión global (cálculo precipitado)
  const precisionOral = sesionesPorModulo.comprension_oral.precisionMediaPct;
  const hayBajaPrecision =
    (tasaAciertosGlobalPct !== null && tasaAciertosGlobalPct < 65) ||
    (precisionOral !== null && precisionOral < 85);

  if (
    velocidadLectora.ppmMedia !== null &&
    velocidadLectora.ppmMedia >= baremo.pcpmMin + 12 &&
    hayBajaPrecision
  ) {
    diagnosticos.push({
      id: 'regla_lectura_precipitada',
      tipo: 'alerta_ritmo',
      prioridad: 'alta',
      titulo: 'Resolución precipitada: ritmo alto con baja precisión',
      descripcion: `Alcanza un ritmo de ${velocidadLectora.ppmMedia} u/min (por encima de ${baremo.pcpmMin} de referencia para su curso), pero su tasa de acierto global (${tasaAciertosGlobalPct ?? precisionOral}%) refleja fallos por impulsividad o falta de comprobación.`,
      accionRecomendada:
        'Practicar la pausa de verificación en Laboratorio IDEAL: subrayar datos, dibujar el esquema CPA y estimar el resultado antes de responder.',
      moduloRelacionado: 'Salón de Juegos y Laboratorio IDEAL',
    });
  }

  // Regla 2: Área de mejora — Alta tasa de fallos en preguntas de ESTRATEGIA / RELACIÓN pese a buena identificación de datos
  const infCons = cons.INFERENCIAL;
  const litCons = cons.LITERAL;
  const buenaVelocidadReaccion =
    latenciaReaccion.evaluado &&
    latenciaReaccion.medianaSegundos !== null &&
    latenciaReaccion.medianaSegundos <= 6.5;

  if (infCons.evaluado && infCons.pctAcierto !== null && infCons.pctAcierto < 60) {
    const infOral = desgloseCognitivo.comprensionOral.INFERENCIAL;
    const infLectora = desgloseCognitivo.estrategiasLectoras.INFERENCIAL;
    const ambitos: string[] = [];
    if (infOral.evaluado && (infOral.pctAcierto ?? 100) < 65) ambitos.push('Salón de Juegos');
    if (infLectora.evaluado && (infLectora.pctAcierto ?? 100) < 65) ambitos.push('Laboratorio IDEAL');

    const contextoLiteral =
      litCons.evaluado && (litCons.pctAcierto ?? 0) >= 70
        ? ` con buena extracción inicial de datos (${litCons.pctAcierto}%)`
        : '';
    const contextoLatencia = buenaVelocidadReaccion
      ? ` y buena agilidad de respuesta (${latenciaReaccion.medianaSegundos}s)`
      : '';

    diagnosticos.push({
      id: 'regla_brecha_inferencial',
      tipo: 'mejora',
      prioridad: 'alta',
      titulo: `Foco en elección de ESTRATEGIA matemática (${infCons.pctAcierto}% acierto)`,
      descripcion: `Concentra ${infCons.fallos} de ${infCons.total} fallos en ítems de relación y estrategia (${ambitos.join(' y ') || 'Resolución'})${contextoLiteral}${contextoLatencia}.`,
      accionRecomendada:
        'Reforzar el modelado visual CPA (barras parte-todo / comparación) antes de operar para conectar los datos con la operación adecuada.',
      moduloRelacionado: ambitos.join(' / ') || 'Laboratorio IDEAL',
    });
  }

  // Regla 3: Comprensión GLOBAL / Verificación lógica por consolidar
  const globCons = cons.GLOBAL;
  if (globCons.evaluado && globCons.pctAcierto !== null && globCons.pctAcierto < 60) {
    diagnosticos.push({
      id: 'regla_mejora_global',
      tipo: 'mejora',
      prioridad: 'media',
      titulo: `Verificación y sentido crítico por reforzar (${globCons.pctAcierto}% acierto)`,
      descripcion: `Muestra dificultad al comprobar si un resultado es razonable o detectar inconsistencias globales (${globCons.aciertos}/${globCons.total} ítems).`,
      accionRecomendada:
        'Trabajar la fase E-L del método IDEAL (estimar y comprobar) con retos de Detective de Imposibles o en parejas (Modo Co-piloto).',
      moduloRelacionado: 'Laboratorio IDEAL / Detective de Imposibles',
    });
  }

  // Regla 4: Desequilibrio marcado entre Cálculo en Salón y Problemas en Laboratorio IDEAL (>= 20 pts)
  const oralMod = sesionesPorModulo.comprension_oral;
  const lectMod = sesionesPorModulo.estrategias_lectoras;
  if (
    oralMod.evaluado &&
    lectMod.evaluado &&
    oralMod.tasaAciertosPct !== null &&
    lectMod.tasaAciertosPct !== null &&
    Math.abs(oralMod.tasaAciertosPct - lectMod.tasaAciertosPct) >= 20
  ) {
    const mejorOral = oralMod.tasaAciertosPct > lectMod.tasaAciertosPct;
    diagnosticos.push({
      id: 'regla_brecha_oral_silenciosa',
      tipo: 'mejora',
      prioridad: 'media',
      titulo: mejorOral
        ? 'Brecha entre agilidad de cálculo y resolución de problemas'
        : 'Mayor eficacia en problemas guiados que en cálculo dinámico',
      descripcion: `Salón de Juegos: ${oralMod.tasaAciertosPct}% frente a Laboratorio IDEAL: ${lectMod.tasaAciertosPct}% (${Math.abs(
        oralMod.tasaAciertosPct - lectMod.tasaAciertosPct
      )} puntos de diferencia).`,
      accionRecomendada: mejorOral
        ? 'Acompañar los enunciados de Laboratorio IDEAL con representación pictórica paso a paso antes de pasar al cálculo.'
        : 'Entrenar la agilidad de cálculo mental y hechos numéricos básicos en Salón de Juegos y Flash Numérico.',
      moduloRelacionado: mejorOral ? 'Laboratorio IDEAL' : 'Salón de Juegos / Flash Numérico',
    });
  }

  // Regla 5: Ritmo de resolución por debajo de la referencia del curso
  if (velocidadLectora.posicionBaremo === 'por_debajo' && velocidadLectora.ppmMedia !== null) {
    diagnosticos.push({
      id: 'regla_velocidad_baja',
      tipo: 'mejora',
      prioridad: 'alta',
      titulo: `Agilidad numérica por debajo de la referencia (${velocidadLectora.ppmMedia} u/min)`,
      descripcion: `Su media actual es ${velocidadLectora.ppmMedia} u/min frente al rango orientativo de ${baremo.pcpmMin}-${baremo.pcpmMax} para ${baremo.curso}.`,
      accionRecomendada:
        'Activar andamiaje visual CPA con regletas/bloques y sesiones breves de subitización en Flash Numérico.',
      moduloRelacionado: 'Salón de Juegos / Flash Numérico',
    });
  }

  // Regla 6: Latencia de respuesta elevada (sobrecarga cognitiva en cálculo)
  if (
    latenciaReaccion.evaluado &&
    latenciaReaccion.medianaSegundos !== null &&
    latenciaReaccion.medianaSegundos > 9
  ) {
    diagnosticos.push({
      id: 'regla_latencia_elevada',
      tipo: 'alerta_ritmo',
      prioridad: 'media',
      titulo: `Tiempo de respuesta pausado (${latenciaReaccion.medianaSegundos}s de mediana)`,
      descripcion: `Tarda una mediana de ${latenciaReaccion.medianaSegundos} segundos por ítem (filtrando pausas >30s), lo que sugiere conteo 1 a 1 o necesidad de automatizar hechos numéricos.`,
      accionRecomendada:
        'Ampliar el margen de tiempo en retos interactivos y reforzar complementos al 10/100 y dobles con apoyo manipulativo.',
      moduloRelacionado: 'Laboratorio IDEAL / Flash Numérico',
    });
  }

  // Regla 7: Fortaleza en dominio de datos y ritmo adecuado al curso
  if (
    litCons.evaluado &&
    (litCons.pctAcierto ?? 0) >= 75 &&
    velocidadLectora.ppmMedia !== null &&
    velocidadLectora.ppmMedia >= baremo.pcpmMin
  ) {
    diagnosticos.push({
      id: 'regla_fortaleza_literal_fluidez',
      tipo: 'fortaleza',
      prioridad: 'positiva',
      titulo: 'Excelente identificación de datos y ritmo adecuado al curso',
      descripcion: `Mantiene un ${litCons.pctAcierto}% de acierto en datos directos y un ritmo medio de ${velocidadLectora.ppmMedia} u/min (referencia ${baremo.pcpmMin}-${baremo.pcpmMax}).`,
      accionRecomendada:
        'Consolidar el avance proponiendo problemas de dos o más pasos y retos de razonamiento inverso.',
      moduloRelacionado: 'Salón de Juegos y Laboratorio IDEAL',
    });
  } else if (tasaAciertosGlobalPct !== null && tasaAciertosGlobalPct >= 82) {
    diagnosticos.push({
      id: 'regla_fortaleza_global',
      tipo: 'fortaleza',
      prioridad: 'positiva',
      titulo: `Alto rendimiento matemático global (${tasaAciertosGlobalPct}% de acierto)`,
      descripcion: 'Muestra constancia y solidez transversal en los retos evaluados hasta el momento.',
      accionRecomendada:
        'Proponer retos cooperativos con rol de Verificador o misiones de ampliación en el Salón de Juegos.',
      moduloRelacionado: 'Transversal (Módulos Math)',
    });
  }

  // Regla 8: Fortaleza en Misiones y Copiloto (Registro Salón)
  const elevaMod = sesionesPorModulo.eleva;
  if (elevaMod.evaluado && elevaMod.tasaAciertosPct !== null && elevaMod.tasaAciertosPct >= 80) {
    diagnosticos.push({
      id: 'regla_fortaleza_eleva',
      tipo: 'fortaleza',
      prioridad: 'positiva',
      titulo: `Dominio destacado en prácticas cooperativas CPA (${elevaMod.tasaAciertosPct}%)`,
      descripcion: `Supera las misiones en ${elevaMod.sesionesCompletadas} sesión(es) con grado ${elevaMod.gradoDominante}.`,
      accionRecomendada: 'Mantener el liderazgo rotativo explicando estrategias al grupo en voz alta.',
      moduloRelacionado: 'Salón / Copiloto CPA',
    });
  }

  // Regla 9: Criterios curriculares en Rojo o Naranja
  const criteriosRiesgo = criteriosEstado.filter(
    (c) => c.grado === 'Rojo' || c.grado === 'Naranja'
  );
  if (criteriosRiesgo.length > 0) {
    diagnosticos.push({
      id: 'regla_criterios_riesgo',
      tipo: 'mejora',
      prioridad: criteriosRiesgo.some((c) => c.grado === 'Rojo') ? 'alta' : 'media',
      titulo: `Atención en competencias específicas: ${criteriosRiesgo.map((c) => c.codigo).join(', ')}`,
      descripcion: `${criteriosRiesgo.length} competencia(s) se sitúan en nivel ${criteriosRiesgo
        .map((c) => `${c.codigo} (${c.grado})`)
        .join(', ')}.`,
      accionRecomendada:
        'Priorizar evidencias de recuperación con material manipulativo (fase Concreta) y guía paso a paso en el Cuaderno Semafórico.',
      moduloRelacionado: 'Competencias Específicas LOMLOE',
    });
  }

  // Respaldo informativo si todavía hay muy pocos datos
  if (diagnosticos.length === 0) {
    diagnosticos.push({
      id: 'regla_recopilacion_inicial',
      tipo: 'fortaleza',
      prioridad: 'positiva',
      titulo: 'Recopilación de evidencias matemáticas en curso',
      descripcion:
        'Los datos evaluados hasta ahora son consistentes; al completar más sesiones con problemas IDEAL, cálculo y verificación se activarán patrones comparativos más profundos.',
      accionRecomendada:
        'Completar al menos una sesión en Laboratorio IDEAL, Salón de Juegos y Oído Matemático.',
      moduloRelacionado: 'Todos los módulos',
    });
  }

  return diagnosticos;
}

/**
 * Construye el catálogo unificado de alumnos a partir de usuarios del aula y filas del Cuaderno,
 * asignando alias anónimos deterministas y evitando duplicados.
 */
export function construirCatalogoAlumnos(params: {
  usuarios: Usuario[];
  alumnosCuaderno: AlumnoFilaSafe[];
  cursoFiltro?: string;
  colegioId?: string;
  aulaId?: string;
}): EntradaAlumnoCatalogo[] {
  const { usuarios, alumnosCuaderno, cursoFiltro, colegioId, aulaId } = params;
  const mapa = new Map<string, EntradaAlumnoCatalogo>();

  const soloAlumnos = (usuarios || []).filter((u) => {
    if (u.rol !== 'alumno' || u.activo === false) return false;
    if (colegioId && u.colegioId !== colegioId) return false;
    if (aulaId && u.aulaId !== aulaId) return false;
    return true;
  });

  for (const u of soloAlumnos) {
    const nombreCompleto = `${u.nombre || ''} ${u.apellidos || ''}`.trim() || u.nombre;
    const norm = normalizarTexto(nombreCompleto);
    const { alias, playerCode } = getAnonymousPlayerAlias(u);
    mapa.set(norm, {
      key: u.id,
      id: u.id,
      nombreReal: nombreCompleto,
      aliasAnonimo: alias,
      codigoJugador: playerCode,
      curso: u.curso || '2º Primaria',
      usuario: u,
    });
  }

  for (const fila of alumnosCuaderno || []) {
    const normFila = normalizarTexto(fila.nombre);
    // Buscar coincidencia exacta o por prefijo ("Lucas Mateo" <-> "Lucas Mateo Gómez")
    let encontradoKey: string | null = null;
    for (const [k, item] of mapa.entries()) {
      if (k === normFila || normFila.startsWith(k) || k.startsWith(normFila)) {
        encontradoKey = k;
        break;
      }
    }

    if (encontradoKey) {
      const prev = mapa.get(encontradoKey)!;
      mapa.set(encontradoKey, {
        ...prev,
        filaCuaderno: fila,
      });
    } else {
      const { alias, playerCode } = getAnonymousPlayerAlias({ id: fila.id, curso: cursoFiltro });
      mapa.set(normFila, {
        key: fila.id,
        id: fila.id,
        nombreReal: fila.nombre,
        aliasAnonimo: alias,
        codigoJugador: playerCode,
        curso: cursoFiltro && cursoFiltro !== 'Todos' ? cursoFiltro : '2º Primaria',
        filaCuaderno: fila,
      });
    }
  }

  let lista = Array.from(mapa.values());
  if (cursoFiltro && cursoFiltro !== 'Todos') {
    lista = lista.filter((a) => !a.usuario?.curso || a.usuario.curso === cursoFiltro);
  }
  return lista.sort((a, b) => a.aliasAnonimo.localeCompare(b.aliasAnonimo, 'es'));
}

/**
 * Empareja los registros de progreso con un alumno concreto sin mutar los arrays originales.
 */
function filtrarProgresoDeAlumno(
  alumno: EntradaAlumnoCatalogo,
  progresos: RegistroProgresoAlumno[]
): RegistroProgresoAlumno[] {
  const normNombre = normalizarTexto(alumno.nombreReal);
  const normPrimero = normalizarTexto(alumno.usuario?.nombre);
  const filaId = alumno.filaCuaderno?.id;

  return (progresos || []).filter((p) => {
    if (p.alumnoId && (p.alumnoId === alumno.id || (filaId && p.alumnoId === filaId))) {
      return true;
    }
    const pNorm = normalizarTexto(p.alumnoNombre);
    if (!pNorm) return false;
    if (pNorm === normNombre) return true;
    if (normNombre && (pNorm.startsWith(normNombre) || normNombre.startsWith(pNorm))) return true;
    if (normPrimero && pNorm === normPrimero && p.curso === alumno.curso) return true;
    return false;
  });
}

/**
 * Calcula la analítica individual consolidada y determinista de un alumno.
 */
export function calcularAnaliticaAlumno(params: {
  alumno: EntradaAlumnoCatalogo;
  progresos: RegistroProgresoAlumno[];
  ponderacionesCustom?: Record<string, number>;
}): AlumnoAnaliticaConsolidada {
  const { alumno, progresos, ponderacionesCustom } = params;
  const sesionesAlumno = filtrarProgresoDeAlumno(alumno, progresos);

  const gimnasioSesiones = sesionesAlumno.filter((s) => clasificarModuloSesion(s.tipoSesion) === 'gimnasio');
  const elevaSesiones = sesionesAlumno.filter((s) => clasificarModuloSesion(s.tipoSesion) === 'eleva');
  const estrategiasSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'estrategias_lectoras'
  );
  const oralSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'comprension_oral'
  );
  const oidoSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'oido_maestro'
  );
  const suboSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'subo_nivel'
  );
  const taquiSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'taquitoscopio'
  );
  const detectiveSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'detective'
  );
  const diarioSesiones = sesionesAlumno.filter(
    (s) => clasificarModuloSesion(s.tipoSesion) === 'diario_lector'
  );

  const sesionesPorModulo: Record<ModuloAnaliticaKey, ResumenModuloAlumno> = {
    gimnasio: resumirModulo(
      'gimnasio',
      'Misión 0 · Gimnasio (CPA)',
      'Retirada progresiva del apoyo visual en 8 escalones (CE1/CE2/CE3)',
      gimnasioSesiones
    ),
    eleva: resumirModulo(
      'eleva',
      'Registro Salón / Copiloto',
      'Trabajo cooperativo, modelado CPA y retos en mesa',
      elevaSesiones
    ),
    comprension_oral: resumirModulo(
      'comprension_oral',
      'Salón de Juegos (CPA)',
      'Cálculo dinámico, precisión numérica y agilidad (CE3)',
      oralSesiones
    ),
    oido_maestro: resumirModulo(
      'oido_maestro',
      'Oído Matemático',
      'Escucha activa, dictado numérico y cálculo mental (CE2)',
      oidoSesiones
    ),
    estrategias_lectoras: resumirModulo(
      'estrategias_lectoras',
      'Laboratorio IDEAL',
      'Resolución de problemas paso a paso y esquemas (CE1/CE3)',
      estrategiasSesiones
    ),
    subo_nivel: resumirModulo(
      'subo_nivel',
      'Maestro del Número',
      'Geometría, medida y sentido espacial manipulativo (CE5)',
      suboSesiones
    ),
    taquitoscopio: resumirModulo(
      'taquitoscopio',
      'Flash Numérico',
      'Subitización visual y reconocimiento inmediato (CE6)',
      taquiSesiones
    ),
    detective: resumirModulo(
      'detective',
      'Detective de Imposibles',
      'Sentido crítico, detección de inconsistencias y lógica (CE6)',
      detectiveSesiones
    ),
    diario_lector: resumirModulo(
      'diario_lector',
      'Bitácora de Misiones',
      'Autoevaluación de retos, esfuerzo y transferencia (CE7)',
      diarioSesiones
    ),
  };

  // Tasa global de aciertos ponderada equitativamente sobre módulos EVALUADOS (excluyendo módulos sin datos)
  const modulosEvaluadosList = Object.values(sesionesPorModulo).filter(
    (m) => m.evaluado && m.tasaAciertosPct !== null
  );
  const tasaAciertosGlobalPct =
    modulosEvaluadosList.length > 0
      ? clampPct(
          modulosEvaluadosList.reduce((acc, m) => acc + (m.tasaAciertosPct as number), 0) /
            modulosEvaluadosList.length
        )
      : null;
  const tasaFallosGlobalPct =
    tasaAciertosGlobalPct !== null ? 100 - tasaAciertosGlobalPct : null;

  const desgloseCognitivo = calcularDesgloseCognitivo(sesionesAlumno);
  const velocidadLectora = calcularVelocidadLectora(sesionesAlumno, alumno.curso);
  const latenciaReaccion = calcularEstadisticaLatencia(sesionesAlumno);

  const { criterios, notaFinalPonderada, gradoGlobal } = calcularCriteriosEvaluacion(
    alumno.filaCuaderno,
    sesionesPorModulo,
    ponderacionesCustom
  );

  const gradoEfectivo: GradoSemaforo =
    gradoGlobal ??
    (tasaAciertosGlobalPct !== null ? porcentajeToGradoSemaforo(tasaAciertosGlobalPct) : null);

  const misionesCompletadas = Object.values(sesionesPorModulo).reduce(
    (acc, m) => acc + m.sesionesCompletadas,
    0
  );

  const diagnosticos = detectarPatronesPedagogicos({
    tasaAciertosGlobalPct,
    sesionesPorModulo,
    desgloseCognitivo,
    velocidadLectora,
    latenciaReaccion,
    criteriosEstado: criterios,
  });

  const criteriosEvaluadosCount = criterios.filter((c) => c.origen !== 'sin_evaluar').length;
  const evidenciasRegistradas = criterios.reduce(
    (acc, c) => acc + c.evidenciasValidasCount,
    0
  );

  return {
    alumnoKey: alumno.key,
    alumnoId: alumno.id,
    aliasAnonimo: alumno.aliasAnonimo,
    codigoJugador: alumno.codigoJugador,
    curso: alumno.curso,
    evaluadoGlobal: modulosEvaluadosList.length > 0 || criteriosEvaluadosCount > 0,
    gradoGlobal: gradoEfectivo,
    notaFinalPonderada,
    tasaAciertosGlobalPct,
    tasaFallosGlobalPct,
    misionesCompletadas,
    sesionesPorModulo,
    desgloseCognitivo,
    velocidadLectora,
    latenciaReaccion,
    criteriosEstado: criterios,
    diagnosticos,
    resumenDatosIncompletos: {
      modulosEvaluados: modulosEvaluadosList.length,
      modulosTotales: Object.keys(sesionesPorModulo).length,
      criteriosEvaluados: criteriosEvaluadosCount,
      criteriosTotales: criterios.length,
      evidenciasRegistradas,
      evidenciasPosibles: criterios.reduce((acc, c) => acc + Math.max(3, c.evidencias.length), 0),
    },
  };
}

// ============================================================================
// UTILIDADES DE SEGURIDAD (XSS ESCAPING & CSV INJECTION PROTECTION) Y EXPORTACIÓN
// ============================================================================

export function escapeHtml(raw: unknown): string {
  const str = String(raw ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeCsvCell(raw: unknown): string {
  let str = String(raw ?? '').replace(/\r?\n/g, ' ').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

function semaforoBadgeHtml(grado: GradoSemaforo): string {
  switch (grado) {
    case 'Verde':
      return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#d1fae5;color:#065f46;font-weight:700;font-size:11px;">Verde (9-10)</span>';
    case 'Amarillo':
      return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#fef3c7;color:#92400e;font-weight:700;font-size:11px;">Amarillo (7-8)</span>';
    case 'Naranja':
      return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#ffedd5;color:#9a3412;font-weight:700;font-size:11px;">Naranja (5-6)</span>';
    case 'Rojo':
      return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#fee2e2;color:#991b1b;font-weight:700;font-size:11px;">Rojo (1-4)</span>';
    default:
      return '<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:#f1f5f9;color:#475569;font-weight:600;font-size:11px;">Sin evaluar</span>';
  }
}

export function generarHtmlInformeIndividualAlumno(
  analitica: AlumnoAnaliticaConsolidada,
  trimestreActual: number
): string {
  const aliasSeguro = escapeHtml(analitica.aliasAnonimo);
  const codigoSeguro = escapeHtml(analitica.codigoJugador);
  const cursoSeguro = escapeHtml(analitica.curso);
  const fechaEmision = escapeHtml(new Date().toLocaleDateString('es-ES'));

  const filasModulos = (Object.values(analitica.sesionesPorModulo) as ResumenModuloAlumno[])
    .map(
      (m) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a;">${escapeHtml(m.nombre)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${m.sesionesCompletadas}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;">${
          m.tasaAciertosPct !== null ? `${m.tasaAciertosPct}%` : 'Sin evaluar'
        }</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${
          m.tasaFallosPct !== null ? `${m.tasaFallosPct}%` : '—'
        }</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${semaforoBadgeHtml(
          m.gradoDominante
        )}</td>
      </tr>`
    )
    .join('');

  const niveles: NivelCognitivoKey[] = ['LITERAL', 'INFERENCIAL', 'GLOBAL'];
  const filasCognitivas = niveles
    .map((nv) => {
      const c = analitica.desgloseCognitivo.consolidado[nv];
      const o = analitica.desgloseCognitivo.comprensionOral[nv];
      const l = analitica.desgloseCognitivo.estrategiasLectoras[nv];
      return `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;">${escapeHtml(c.etiqueta)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${
          o.evaluado ? `${o.pctAcierto}% (${o.aciertos}/${o.total})` : 'Sin evaluar'
        }</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${
          l.evaluado ? `${l.pctAcierto}% (${l.aciertos}/${l.total})` : 'Sin evaluar'
        }</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;">${
          c.evaluado ? `${c.pctAcierto}% acierto / ${c.pctFallo}% fallo` : 'Sin evaluar'
        }</td>
      </tr>`;
    })
    .join('');

  const filasCriterios = analitica.criteriosEstado
    .map(
      (cr) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:700;">${escapeHtml(cr.codigo)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">${escapeHtml(cr.nombre)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${cr.ponderacionPct}%</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${cr.evidencias
          .map((e, i) => `E${i + 1}: ${escapeHtml(e || '—')}`)
          .join(' · ')}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;">${
          cr.notaMedia !== null ? cr.notaMedia.toFixed(2) : 'Sin evaluar'
        }</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${semaforoBadgeHtml(
          cr.grado
        )}</td>
      </tr>`
    )
    .join('');

  const tarjetasDiagnostico = analitica.diagnosticos
    .map(
      (d) => `
      <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px 12px;margin-bottom:8px;background:#f8fafc;">
        <div style="font-weight:800;font-size:13px;color:#0f172a;">${escapeHtml(
          d.tipo === 'fortaleza' ? '[Fortaleza]' : d.tipo === 'alerta_ritmo' ? '[Alerta de ritmo]' : '[Foco de mejora]'
        )} ${escapeHtml(d.titulo)}</div>
        <p style="margin:4px 0;font-size:12px;color:#334155;">${escapeHtml(d.descripcion)}</p>
        <p style="margin:4px 0 0 0;font-size:11px;color:#0f766e;font-weight:700;">Sugerencia: ${escapeHtml(
          d.accionRecomendada
        )}</p>
      </div>`
    )
    .join('');

  return `
  <div style="padding:24px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:#0f172a;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #e2e8f0;padding-bottom:14px;margin-bottom:18px;">
      <div>
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#4f46e5;">
          Informe Psicopedagógico Individual (RGPD Anonimizado)
        </div>
        <h1 style="margin:4px 0 2px 0;font-size:22px;font-weight:800;">${aliasSeguro} · ${codigoSeguro}</h1>
        <div style="font-size:12px;color:#475569;">${cursoSeguro} · ${trimestreActual}º Trimestre · Emisión: ${fechaEmision}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:11px;color:#64748b;margin-bottom:4px;">Estado Global</div>
        ${semaforoBadgeHtml(analitica.gradoGlobal)}
        <div style="font-size:13px;font-weight:800;margin-top:4px;">Nota ponderada: ${
          analitica.notaFinalPonderada !== null ? `${analitica.notaFinalPonderada.toFixed(2)} / 10` : 'Sin evaluar'
        }</div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px;">
      <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
        <div style="font-size:11px;color:#64748b;">Aciertos Globales</div>
        <div style="font-size:18px;font-weight:800;">${
          analitica.tasaAciertosGlobalPct !== null ? `${analitica.tasaAciertosGlobalPct}%` : 'Sin datos'
        }</div>
      </div>
      <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
        <div style="font-size:11px;color:#64748b;">Ritmo de Resolución Medio</div>
        <div style="font-size:18px;font-weight:800;">${
          analitica.velocidadLectora.ppmMedia !== null ? `${analitica.velocidadLectora.ppmMedia} u/min` : 'Sin datos'
        }</div>
      </div>
      <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
        <div style="font-size:11px;color:#64748b;">Mediana Reacción</div>
        <div style="font-size:18px;font-weight:800;">${
          analitica.latenciaReaccion.medianaSegundos !== null
            ? `${analitica.latenciaReaccion.medianaSegundos} s`
            : 'Sin datos'
        }</div>
      </div>
      <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
        <div style="font-size:11px;color:#64748b;">Misiones Completadas</div>
        <div style="font-size:18px;font-weight:800;">${analitica.misionesCompletadas}</div>
      </div>
    </div>

    <h2 style="font-size:14px;font-weight:800;margin:14px 0 8px 0;">1. Rendimiento Transversal por Módulo</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
      <thead>
        <tr style="background:#f8fafc;color:#475569;text-align:left;">
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;">Módulo</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Sesiones</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">% Acierto</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">% Fallo</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Semáforo</th>
        </tr>
      </thead>
      <tbody>${filasModulos}</tbody>
    </table>

    <h2 style="font-size:14px;font-weight:800;margin:14px 0 8px 0;">2. Desglose Cognitivo (Datos, Estrategia y Verificación)</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
      <thead>
        <tr style="background:#f8fafc;color:#475569;text-align:left;">
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;">Nivel Cognitivo</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Salón de Juegos</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Laboratorio IDEAL</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Consolidado</th>
        </tr>
      </thead>
      <tbody>${filasCognitivas}</tbody>
    </table>

    <h2 style="font-size:14px;font-weight:800;margin:14px 0 8px 0;">3. Criterios de Evaluación (Sin penalizar no evaluados)</h2>
    <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
      <thead>
        <tr style="background:#f8fafc;color:#475569;text-align:left;">
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;">Criterio</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;">Descripción</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Peso</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Evidencias</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Media</th>
          <th style="padding:8px 10px;border-bottom:1px solid #cbd5e1;text-align:center;">Semáforo</th>
        </tr>
      </thead>
      <tbody>${filasCriterios}</tbody>
    </table>

    <h2 style="font-size:14px;font-weight:800;margin:14px 0 8px 0;">4. Diagnóstico Pedagógico (Reglas Deterministas Locales)</h2>
    ${tarjetasDiagnostico}
  </div>`;
}

export function generarCsvInformeIndividualAlumno(
  analitica: AlumnoAnaliticaConsolidada,
  trimestreActual: number
): string {
  const rows: unknown[][] = [
    ['Sección', 'Indicador', 'Valor', 'Detalle / Desglose'],
    ['Cabecera', 'Alias Anónimo', analitica.aliasAnonimo, analitica.codigoJugador],
    ['Cabecera', 'Curso', analitica.curso, `${trimestreActual}º Trimestre`],
    [
      'Cabecera',
      'Nota Ponderada Global',
      analitica.notaFinalPonderada ?? 'Sin evaluar',
      analitica.gradoGlobal ?? 'Sin evaluar',
    ],
    [
      'KPI',
      'Tasa Global de Aciertos (%)',
      analitica.tasaAciertosGlobalPct ?? 'Sin datos',
      `Fallos: ${analitica.tasaFallosGlobalPct ?? 'Sin datos'}%`,
    ],
    [
      'KPI',
      'Ritmo de Resolución Medio (u/min)',
      analitica.velocidadLectora.ppmMedia ?? 'Sin datos',
      `Referencia ${analitica.velocidadLectora.baremoCurso.pcpmMin}-${analitica.velocidadLectora.baremoCurso.pcpmMax}`,
    ],
    [
      'KPI',
      'Mediana Tiempo Reacción (s)',
      analitica.latenciaReaccion.medianaSegundos ?? 'Sin datos',
      `Muestras válidas <=30s: ${analitica.latenciaReaccion.muestrasValidas} | Atípicos descartados: ${analitica.latenciaReaccion.atipicosDescartados}`,
    ],
    ['KPI', 'Misiones Completadas', analitica.misionesCompletadas, 'Consolidado módulos Math'],
  ];

  for (const m of Object.values(analitica.sesionesPorModulo)) {
    rows.push([
      'Módulo',
      m.nombre,
      m.tasaAciertosPct !== null ? `${m.tasaAciertosPct}% acierto` : 'Sin evaluar',
      `Sesiones: ${m.sesionesCompletadas} | Semáforo: ${m.gradoDominante ?? 'Sin evaluar'}`,
    ]);
  }

  for (const nv of ['LITERAL', 'INFERENCIAL', 'GLOBAL'] as NivelCognitivoKey[]) {
    const c = analitica.desgloseCognitivo.consolidado[nv];
    rows.push([
      'Cognitivo Consolidado',
      c.etiqueta,
      c.evaluado ? `${c.pctAcierto}% acierto` : 'Sin evaluar',
      c.evaluado ? `${c.aciertos}/${c.total} aciertos (${c.pctFallo}% fallo)` : 'Sin ítems evaluados',
    ]);
  }

  for (const cr of analitica.criteriosEstado) {
    const evDesc = cr.evidencias.map((ev, i) => `E${i + 1}:${ev ?? '—'}`).join(' ');
    rows.push([
      'Criterio de evaluación',
      `${cr.codigo} - ${cr.nombre}`,
      cr.notaMedia !== null ? cr.notaMedia.toFixed(2) : 'Sin evaluar',
      `Peso ${cr.ponderacionPct}% | ${evDesc} | Semáforo:${cr.grado ?? 'Sin evaluar'}`,
    ]);
  }

  for (const d of analitica.diagnosticos) {
    rows.push(['Diagnóstico Offline', d.titulo, d.tipo, `${d.descripcion} | ${d.accionRecomendada}`]);
  }

  return rows.map((r) => r.map(sanitizeCsvCell).join(';')).join('\n');
}
