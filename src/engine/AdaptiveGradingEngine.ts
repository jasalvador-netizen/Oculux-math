import type {
  AdaptiveGradingCounts,
  AdaptiveGradingSummary,
  AdaptiveLevelBreakdown,
  AdaptiveResolutionMode,
  ErrorConceptualTipo,
  PredominantAutonomyLevel,
} from '../data/math/types';
import { getConceptualErrorLabels } from '../data/math';
import { formatBasqueNoun, formatCursoLabel, getActiveLocale, type SupportedLocale } from '../i18n';

export const ADAPTIVE_MODE_WEIGHTS: Record<AdaptiveResolutionMode, number> = {
  n1: 0.65,
  n2_pista: 0.80,
  n2_solo: 0.90,
  n3: 1.00,
};

export type PredominantLevelMetaEntry = {
  tag: 'Guiado' | 'Autónomo' | 'Extensión';
  displayTag: string;
  fullLabel: string;
  tone: 'amber' | 'blue' | 'emerald';
};

const PREDOMINANT_LEVEL_META_BY_LOCALE: Record<
  SupportedLocale,
  Record<PredominantAutonomyLevel, PredominantLevelMetaEntry>
> = {
  es: {
    N1: { tag: 'Guiado', displayTag: 'Guiado', fullLabel: 'N1 · Guiado', tone: 'amber' },
    N2: { tag: 'Autónomo', displayTag: 'Autónomo', fullLabel: 'N2 · Autónomo', tone: 'blue' },
    N3: { tag: 'Extensión', displayTag: 'Extensión', fullLabel: 'N3 · Extensión', tone: 'emerald' },
  },
  eu: {
    N1: { tag: 'Guiado', displayTag: 'Gidatua', fullLabel: 'N1 · Gidatua', tone: 'amber' },
    N2: { tag: 'Autónomo', displayTag: 'Autonomoa', fullLabel: 'N2 · Autonomoa', tone: 'blue' },
    N3: { tag: 'Extensión', displayTag: 'Hedapena', fullLabel: 'N3 · Hedapena', tone: 'emerald' },
  },
  ca: {
    N1: { tag: 'Guiado', displayTag: 'Guiat', fullLabel: 'N1 · Guiat', tone: 'amber' },
    N2: { tag: 'Autónomo', displayTag: 'Autònom', fullLabel: 'N2 · Autònom', tone: 'blue' },
    N3: { tag: 'Extensión', displayTag: 'Extensió', fullLabel: 'N3 · Extensió', tone: 'emerald' },
  },
  gl: {
    N1: { tag: 'Guiado', displayTag: 'Guiado', fullLabel: 'N1 · Guiado', tone: 'amber' },
    N2: { tag: 'Autónomo', displayTag: 'Autónomo', fullLabel: 'N2 · Autónomo', tone: 'blue' },
    N3: { tag: 'Extensión', displayTag: 'Extensión', fullLabel: 'N3 · Extensión', tone: 'emerald' },
  },
};

export function getPredominantLevelMeta(
  locale: SupportedLocale = getActiveLocale()
): Record<PredominantAutonomyLevel, PredominantLevelMetaEntry> {
  return PREDOMINANT_LEVEL_META_BY_LOCALE[locale] || PREDOMINANT_LEVEL_META_BY_LOCALE.es;
}

export function formatPredominantTag(
  tag: 'Guiado' | 'Autónomo' | 'Extensión',
  locale: SupportedLocale = getActiveLocale()
): string {
  const m = getPredominantLevelMeta(locale);
  if (tag === 'Guiado') return m.N1.displayTag;
  if (tag === 'Autónomo') return m.N2.displayTag;
  return m.N3.displayTag;
}

export const PREDOMINANT_LEVEL_META: Record<
  PredominantAutonomyLevel,
  {
    tag: 'Guiado' | 'Autónomo' | 'Extensión';
    fullLabel: string;
    tone: 'amber' | 'blue' | 'emerald';
  }
> = {
  N1: {
    tag: 'Guiado',
    fullLabel: 'N1 · Guiado',
    tone: 'amber',
  },
  N2: {
    tag: 'Autónomo',
    fullLabel: 'N2 · Autónomo',
    tone: 'blue',
  },
  N3: {
    tag: 'Extensión',
    fullLabel: 'N3 · Extensión',
    tone: 'emerald',
  },
};

export interface SlotGradingRecord {
  mode: AdaptiveResolutionMode;
  corrected: boolean;
  resolved: boolean;
  points: number;
}

export function getResolutionModeWeight(mode: AdaptiveResolutionMode, isRetry: boolean): number {
  const base = ADAPTIVE_MODE_WEIGHTS[mode];
  return isRetry ? Number((base * 0.5).toFixed(4)) : base;
}

export function resolvePredominantLevel(counts: AdaptiveGradingCounts): PredominantAutonomyLevel {
  const n1 = counts.n1Count;
  const n2 = counts.n2HintCount + counts.n2SoloCount;
  const n3 = counts.n3Count;
  const totalResolved = n1 + n2 + n3;
  if (totalResolved === 0) return 'N1';

  if (n3 >= n2 && n3 >= n1 && n3 > 0) return 'N3';
  if (n2 >= n1 && n2 > 0) return 'N2';
  return 'N1';
}

export function formatNotaCriterial(nota: number): string {
  return (Math.round(nota * 10) / 10).toFixed(1);
}

export function buildReportCardObservation(params: {
  alumnoNombre?: string;
  tituloMision?: string;
  curso?: string;
  notaCriterial: number;
  predominantLevel: PredominantAutonomyLevel;
  counts: AdaptiveGradingCounts;
  aciertosBrutosPct: number;
  erroresDetectuales?: ErrorConceptualTipo[];
  locale?: SupportedLocale;
}): string {
  const locale = params.locale ?? getActiveLocale();
  const meta = getPredominantLevelMeta(locale)[params.predominantLevel];
  const errLabels = getConceptualErrorLabels(locale);
  const notaTxt = formatNotaCriterial(params.notaCriterial).replace('.', ',');
  const cursoDisplay = params.curso ? formatCursoLabel(params.curso, locale) : '';
  const cursoTxt = cursoDisplay ? ` (${cursoDisplay})` : '';

  const errList = Array.from(new Set(params.erroresDetectuales || []));

  if (locale === 'eu') {
    const nombre = params.alumnoNombre?.trim() || 'Ikasleak';
    const mision = params.tituloMision ? ` «${params.tituloMision}» misioan` : '';
    const partes: string[] = [];
    if (params.counts.n3Count > 0) partes.push(`${params.counts.n3Count} N3n (Hedapena)`);
    if (params.counts.n2SoloCount > 0) partes.push(`${params.counts.n2SoloCount} N2 autonomoan`);
    if (params.counts.n2HintCount > 0) partes.push(`${params.counts.n2HintCount} N2n pistarekin`);
    if (params.counts.n1Count > 0) partes.push(`${params.counts.n1Count} N1ean (CPA gidatua)`);
    if (params.counts.correctedCount > 0) {
      partes.push(`${formatBasqueNoun(params.counts.correctedCount, 'zuzendutako erronka')} indartzearen ondoren`);
    }
    if (params.counts.uncorrectedCount > 0) {
      partes.push(`${formatBasqueNoun(params.counts.uncorrectedCount, 'finkatu gabeko erronka')}`);
    }
    const detalle = partes.length > 0 ? partes.join(', ') : 'ebatzitako erronkarik gabe';
    const errTxt =
      errList.length > 0
        ? ` Indartzeko arloak: ${errList
            .slice(0, 2)
            .map((e) => errLabels[e]?.nombre || e)
            .join(' eta ')}.`
        : params.predominantLevel === 'N3'
        ? ' Autonomia eta transferentzia bikaina erakusten du laguntzarik behar izan gabe.'
        : params.predominantLevel === 'N2'
        ? ' Maila estandarreko edukiak autonomia egokiz finkatzen ditu.'
        : ' Estrategia CPA laguntza bisualarekin finkatu behar du laguntzak kendu aurretik.';
    return `${nombre}${cursoTxt}${mision} ${notaTxt}/10eko kalifikazio irizpideduna lortu du [${meta.fullLabel}] (asmatze gordina %${params.aciertosBrutosPct}): ${detalle}.${errTxt}`;
  }

  if (locale === 'ca') {
    const nombre = params.alumnoNombre?.trim() || 'L’alumne/a';
    const mision = params.tituloMision ? ` a «${params.tituloMision}»` : '';
    const partes: string[] = [];
    if (params.counts.n3Count > 0) partes.push(`${params.counts.n3Count} en N3 (Extensió)`);
    if (params.counts.n2SoloCount > 0) partes.push(`${params.counts.n2SoloCount} en N2 autònom`);
    if (params.counts.n2HintCount > 0) partes.push(`${params.counts.n2HintCount} en N2 amb pista`);
    if (params.counts.n1Count > 0) partes.push(`${params.counts.n1Count} en N1 (Guiat CPA)`);
    if (params.counts.correctedCount > 0) {
      partes.push(`${params.counts.correctedCount} corregit(s) després de reforç`);
    }
    if (params.counts.uncorrectedCount > 0) {
      partes.push(`${params.counts.uncorrectedCount} sense consolidar`);
    }
    const detalle = partes.length > 0 ? partes.join(', ') : 'sense reptes resolts';
    const errTxt =
      errList.length > 0
        ? ` Focus a reforçar: ${errList
            .slice(0, 2)
            .map((e) => errLabels[e]?.nombre || e)
            .join(' i ')}.`
        : params.predominantLevel === 'N3'
        ? ' Mostra una autonomia i transferència excel·lents sense necessitat de bastides.'
        : params.predominantLevel === 'N2'
        ? ' Consolida els continguts del nivell estàndard amb una autonomia adequada.'
        : ' Cal consolidar l’estratègia amb suport visual CPA abans de retirar les ajudes.';
    return `${nombre}${cursoTxt}${mision} obté una qualificació criterial de ${notaTxt}/10 [${meta.fullLabel}] (encert brut ${params.aciertosBrutosPct}%): ${detalle}.${errTxt}`;
  }

  if (locale === 'gl') {
    const nombre = params.alumnoNombre?.trim() || 'O/A alumno/a';
    const mision = params.tituloMision ? ` en «${params.tituloMision}»` : '';
    const partes: string[] = [];
    if (params.counts.n3Count > 0) partes.push(`${params.counts.n3Count} en N3 (Extensión)`);
    if (params.counts.n2SoloCount > 0) partes.push(`${params.counts.n2SoloCount} en N2 autónomo`);
    if (params.counts.n2HintCount > 0) partes.push(`${params.counts.n2HintCount} en N2 con pista`);
    if (params.counts.n1Count > 0) partes.push(`${params.counts.n1Count} en N1 (Guiado CPA)`);
    if (params.counts.correctedCount > 0) {
      partes.push(`${params.counts.correctedCount} corrixido(s) tras reforzo`);
    }
    if (params.counts.uncorrectedCount > 0) {
      partes.push(`${params.counts.uncorrectedCount} sen consolidar`);
    }
    const detalle = partes.length > 0 ? partes.join(', ') : 'sen retos resoltos';
    const errTxt =
      errList.length > 0
        ? ` Focos a reforzar: ${errList
            .slice(0, 2)
            .map((e) => errLabels[e]?.nombre || e)
            .join(' e ')}.`
        : params.predominantLevel === 'N3'
        ? ' Mostra excelente autonomía e transferencia sen necesidade de estadas.'
        : params.predominantLevel === 'N2'
        ? ' Consolida os contidos do nivel estándar con adecuada autonomía.'
        : ' Precisa consolidar a estratexia con apoio visual CPA antes de retirar axudas.';
    return `${nombre}${cursoTxt}${mision} obtén unha cualificación criterial de ${notaTxt}/10 [${meta.fullLabel}] (acerto bruto ${params.aciertosBrutosPct}%): ${detalle}.${errTxt}`;
  }

  // ES
  const nombre = params.alumnoNombre?.trim() || 'El/la alumno/a';
  const mision = params.tituloMision ? ` en «${params.tituloMision}»` : '';
  const partesDesglose: string[] = [];
  if (params.counts.n3Count > 0) partesDesglose.push(`${params.counts.n3Count} en N3 (Extensión)`);
  if (params.counts.n2SoloCount > 0) partesDesglose.push(`${params.counts.n2SoloCount} en N2 autónomo`);
  if (params.counts.n2HintCount > 0) partesDesglose.push(`${params.counts.n2HintCount} en N2 con pista`);
  if (params.counts.n1Count > 0) partesDesglose.push(`${params.counts.n1Count} en N1 (Guiado CPA)`);
  if (params.counts.correctedCount > 0) {
    partesDesglose.push(`${params.counts.correctedCount} corregido(s) tras refuerzo`);
  }
  if (params.counts.uncorrectedCount > 0) {
    partesDesglose.push(`${params.counts.uncorrectedCount} sin consolidar`);
  }

  const detalle = partesDesglose.length > 0 ? partesDesglose.join(', ') : 'sin retos resueltos';

  const errTxt =
    errList.length > 0
      ? ` Focos a reforzar: ${errList
          .slice(0, 2)
          .map((e) => errLabels[e]?.nombre || e)
          .join(' y ')}.`
      : params.predominantLevel === 'N3'
      ? ' Muestra excelente autonomía y transferencia sin necesidad de andamiaje.'
      : params.predominantLevel === 'N2'
      ? ' Consolida los contenidos del nivel estándar con adecuada autonomía.'
      : ' Precisa consolidar la estrategia con apoyo visual CPA antes de retirar ayudas.';

  return `${nombre}${cursoTxt}${mision} obtiene una calificación criterial de ${notaTxt}/10 [${meta.fullLabel}] (acierto bruto ${params.aciertosBrutosPct}%): ${detalle}.${errTxt}`;
}

export function calculateAdaptiveGradingFromSlots(params: {
  slotRecords: (SlotGradingRecord | null)[];
  totalBaseCount: number;
  aciertosBrutosPct: number;
  erroresConceptuales?: ErrorConceptualTipo[];
  tituloMision?: string;
  curso?: string;
  alumnoNombre?: string;
  locale?: SupportedLocale;
}): AdaptiveGradingSummary {
  const totalRetos = Math.max(1, params.totalBaseCount);
  const counts: AdaptiveGradingCounts = {
    n1Count: 0,
    n2HintCount: 0,
    n2SoloCount: 0,
    n3Count: 0,
    correctedCount: 0,
    uncorrectedCount: 0,
  };

  let puntosObtenidos = 0;

  for (let i = 0; i < totalRetos; i += 1) {
    const rec = params.slotRecords[i];
    if (!rec || !rec.resolved) {
      counts.uncorrectedCount += 1;
      continue;
    }
    puntosObtenidos += rec.points;
    if (rec.corrected) counts.correctedCount += 1;
    if (rec.mode === 'n1') counts.n1Count += 1;
    else if (rec.mode === 'n2_pista') counts.n2HintCount += 1;
    else if (rec.mode === 'n2_solo') counts.n2SoloCount += 1;
    else counts.n3Count += 1;
  }

  const rawNota = Math.min(10, Math.max(0, (puntosObtenidos / totalRetos) * 10));
  const notaCriterial = Math.round(rawNota * 10) / 10;
  const predominantLevel = resolvePredominantLevel(counts);
  const meta = PREDOMINANT_LEVEL_META[predominantLevel];

  return {
    notaCriterial,
    puntosObtenidos: Number(puntosObtenidos.toFixed(3)),
    totalRetos,
    predominantLevel,
    predominantTag: meta.tag,
    counts,
    aciertosBrutosPct: Math.max(0, Math.min(100, Math.round(params.aciertosBrutosPct))),
    observacionBoletin: buildReportCardObservation({
      alumnoNombre: params.alumnoNombre,
      tituloMision: params.tituloMision,
      curso: params.curso,
      notaCriterial,
      predominantLevel,
      counts,
      aciertosBrutosPct: params.aciertosBrutosPct,
      erroresDetectuales: params.erroresConceptuales,
      locale: params.locale,
    }),
  };
}

/**
 * Calcula una calificación criterial coherente para sesiones libres o registros manuales en Copiloto
 * que no pasaron por la cola de retos adaptativos.
 */
export function computeFallbackAdaptiveGrading(params: {
  aciertos: number;
  total: number;
  adaptiveBreakdown?: AdaptiveLevelBreakdown;
  erroresConceptuales?: ErrorConceptualTipo[];
  tituloMision?: string;
  curso?: string;
  alumnoNombre?: string;
  locale?: SupportedLocale;
}): AdaptiveGradingSummary {
  const total = Math.max(1, params.total);
  const aciertos = Math.max(0, Math.min(total, params.aciertos));
  const aciertosBrutosPct = Math.round((aciertos / total) * 100);
  const bd = params.adaptiveBreakdown;

  if (!bd) {
    const n2SoloCount = aciertos;
    const uncorrectedCount = Math.max(0, total - aciertos);
    const puntosObtenidos = n2SoloCount * ADAPTIVE_MODE_WEIGHTS.n2_solo;
    const notaCriterial = Math.round(Math.min(10, (puntosObtenidos / total) * 10) * 10) / 10;
    const counts: AdaptiveGradingCounts = {
      n1Count: 0,
      n2HintCount: 0,
      n2SoloCount,
      n3Count: 0,
      correctedCount: 0,
      uncorrectedCount,
    };
    const predominantLevel = resolvePredominantLevel(counts);
    return {
      notaCriterial,
      puntosObtenidos: Number(puntosObtenidos.toFixed(3)),
      totalRetos: total,
      predominantLevel,
      predominantTag: PREDOMINANT_LEVEL_META[predominantLevel].tag,
      counts,
      aciertosBrutosPct,
      observacionBoletin: buildReportCardObservation({
        alumnoNombre: params.alumnoNombre,
        tituloMision: params.tituloMision,
        curso: params.curso,
        notaCriterial,
        predominantLevel,
        counts,
        aciertosBrutosPct,
        erroresDetectuales: params.erroresConceptuales,
        locale: params.locale,
      }),
    };
  }

  const totalAttempts = Math.max(1, bd.nivel1Count + bd.nivel2Count + bd.nivel3Count);
  const n1Count = Math.round((bd.nivel1Count / totalAttempts) * aciertos);
  const n3Count = Math.round((bd.nivel3Count / totalAttempts) * aciertos);
  const remN2 = Math.max(0, aciertos - n1Count - n3Count);
  const n2HintCount = Math.min(remN2, bd.hintsUsed || 0);
  const n2SoloCount = Math.max(0, remN2 - n2HintCount);
  const uncorrectedCount = Math.max(0, total - aciertos);

  const puntosObtenidos =
    n1Count * ADAPTIVE_MODE_WEIGHTS.n1 +
    n2HintCount * ADAPTIVE_MODE_WEIGHTS.n2_pista +
    n2SoloCount * ADAPTIVE_MODE_WEIGHTS.n2_solo +
    n3Count * ADAPTIVE_MODE_WEIGHTS.n3;

  const notaCriterial = Math.round(Math.min(10, (puntosObtenidos / total) * 10) * 10) / 10;
  const counts: AdaptiveGradingCounts = {
    n1Count,
    n2HintCount,
    n2SoloCount,
    n3Count,
    correctedCount: 0,
    uncorrectedCount,
  };
  const predominantLevel = resolvePredominantLevel(counts);

  return {
    notaCriterial,
    puntosObtenidos: Number(puntosObtenidos.toFixed(3)),
    totalRetos: total,
    predominantLevel,
    predominantTag: PREDOMINANT_LEVEL_META[predominantLevel].tag,
    counts,
    aciertosBrutosPct,
    observacionBoletin: buildReportCardObservation({
      alumnoNombre: params.alumnoNombre,
      tituloMision: params.tituloMision,
      curso: params.curso,
      notaCriterial,
      predominantLevel,
      counts,
      aciertosBrutosPct,
      erroresDetectuales: params.erroresConceptuales,
      locale: params.locale,
    }),
  };
}
