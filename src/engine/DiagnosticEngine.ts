import {
  type CursoPrimaria,
  getDetectiveMissions,
  getFlashMissions,
  getIdealMissions,
  getMaestroMissions,
  getMathModulesMeta,
  getOidoMissions,
  getSalonMissions,
  type ModuloMatematicasId,
  normalizeCursoPrimaria,
} from '../data/math';
import { getActiveLocale, getMathGlossary, type SupportedLocale } from '../i18n';
import type { DiagnosticPillarScore, DiagnosticResult } from '../utils/mathProgressStore';
import { createFlashChallengeGenerator } from './generators/flashGenerators';
import { createMaestroChallengeGenerator } from './generators/maestroGenerators';
import { createDetectiveChallengeGenerator, createIdealChallengeGenerator, createOidoChallengeGenerator } from './generators/problemsGenerators';
import { createSalonChallengeGenerator } from './generators/salonGenerators';
import { buildUniqueStringOptions, nextInstanceId, pickL } from './generators/sharedRandom';
import type { CpaScaffoldSpec } from './MissionEngine';

export type DiagnosticPillarId = DiagnosticPillarScore['id'];

export interface DiagnosticChallengeItem {
  id: string;
  pilar: DiagnosticPillarId;
  pilarNombre: string;
  moduloOrigen: ModuloMatematicasId;
  enunciado: string;
  subtexto?: string;
  opciones: string[];
  correctaIndex: number;
  explicacion: string;
  cpaScaffold?: CpaScaffoldSpec;
}

const PILLAR_LABELS_BY_LOCALE: Record<SupportedLocale, Record<DiagnosticPillarId, string>> = {
  es: {
    numeracion: 'Numeración y Sentido Numérico',
    calculo: 'Cálculo Mental y Operaciones',
    problemas: 'Resolución de Problemas',
    logica_medida: 'Medida, Geometría y Lógica',
  },
  eu: {
    numeracion: 'Zenbakikuntza eta Zenbaki-zentzua',
    calculo: 'Buruzko Kalkulua eta Eragiketak',
    problemas: 'Problemen Ebazpena',
    logica_medida: 'Neurria, Geometria eta Logika',
  },
  ca: {
    numeracion: 'Numeració i Sentit Numèric',
    calculo: 'Càlcul Mental i Operacions',
    problemas: 'Resolució de Problemes',
    logica_medida: 'Mesura, Geometria i Lògica',
  },
  gl: {
    numeracion: 'Numeración e Sentido Numérico',
    calculo: 'Cálculo Mental e Operacións',
    problemas: 'Resolución de Problemas',
    logica_medida: 'Medida, Xeometría e Lóxica',
  },
};

export function generateDiagnosticChallenges(
  cursoInput?: string | null,
  locale: SupportedLocale = getActiveLocale()
): DiagnosticChallengeItem[] {
  const curso: CursoPrimaria = normalizeCursoPrimaria(cursoInput);
  const items: DiagnosticChallengeItem[] = [];
  const pillarLabels = PILLAR_LABELS_BY_LOCALE[locale] || PILLAR_LABELS_BY_LOCALE.es;
  const g = getMathGlossary(locale);

  const maestroMissions = getMaestroMissions(curso, locale);
  const flashMissions = getFlashMissions(curso, locale);
  const idealMissions = getIdealMissions(curso, locale);
  const oidoMissions = getOidoMissions(curso, locale);
  const detectiveMissions = getDetectiveMissions(curso, locale);
  const salonMissions = getSalonMissions(curso, locale);

  // 1-2. Pilar Numeración (2 retos de Maestro del Número - tema numeración)
  const numMissions = maestroMissions.filter((m) => m.topic === 'numeracion');
  const numSource = numMissions.length > 0 ? numMissions : maestroMissions;
  for (let i = 0; i < 2; i += 1) {
    const m = numSource[i % numSource.length];
    const ch = createMaestroChallengeGenerator(m).generateSession({
      count: 1,
      seedOffset: i * 11 + 3,
      scaffoldingLevel: 2,
    })[0];
    items.push({
      id: nextInstanceId('diag_num'),
      pilar: 'numeracion',
      pilarNombre: pillarLabels.numeracion,
      moduloOrigen: 'maestro_numero',
      enunciado: ch.payload.reto.enunciado,
      subtexto: m.titulo,
      opciones: ch.payload.reto.opciones,
      correctaIndex: ch.payload.reto.correctaIndex,
      explicacion: ch.explicacionCpa,
      cpaScaffold: ch.cpaScaffold,
    });
  }

  // 3-5. Pilar Cálculo (3 retos rápidos transversales)
  const diceWord = pickL({ es: 'Dados', eu: 'Dadoak', ca: 'Daus', gl: 'Dados' }, locale);
  const elemWord = pickL({ es: 'elementos', eu: 'elementu', ca: 'elements', gl: 'elementos' }, locale);
  for (let i = 0; i < 3; i += 1) {
    const m = flashMissions[(i * 3 + 1) % flashMissions.length];
    const ch = createFlashChallengeGenerator(m).generateSession({
      count: 1,
      seedOffset: i * 7 + 2,
      scaffoldingLevel: 2,
    })[0];
    const fi = ch.payload.item;
    const expr = fi.expresionFlash
      ? `${fi.consigna} ${fi.expresionFlash}`
      : fi.base10
      ? `${fi.consigna} (${fi.base10.centenas} ${g.valorPosicional.abreviaturaC}, ${fi.base10.decenas} ${g.valorPosicional.abreviaturaD}, ${fi.base10.unidades} ${g.valorPosicional.abreviaturaU})`
      : fi.dadosValores
      ? `${fi.consigna} [${diceWord}: ${fi.dadosValores.join(' · ')}]`
      : `${fi.consigna} (${fi.cantidad ?? ''} ${elemWord})`;
    items.push({
      id: nextInstanceId('diag_calc'),
      pilar: 'calculo',
      pilarNombre: pillarLabels.calculo,
      moduloOrigen: 'flash_numerico',
      enunciado: expr,
      subtexto: fi.subtextoFlash || m.titulo,
      opciones: fi.opciones,
      correctaIndex: fi.correctaIndex,
      explicacion: fi.explicacion,
      cpaScaffold: ch.cpaScaffold,
    });
  }

  // 6-8. Pilar Problemas (2 de Laboratorio IDEAL + 1 de Oído Matemático leído)
  const idealSub = pickL(
    {
      es: '¿Qué operación resuelve exactamente el problema?',
      eu: 'Zein eragiketak ebazten du zehazki problema?',
      ca: 'Quina operació resol exactament el problema?',
      gl: 'Que operación resolve exactamente o problema?',
    },
    locale
  );
  for (let i = 0; i < 2; i += 1) {
    const m = idealMissions[(i * 4 + 2) % idealMissions.length];
    const ch = createIdealChallengeGenerator(m).generateSession({
      count: 1,
      seedOffset: i * 13 + 5,
      scaffoldingLevel: 2,
    })[0];
    const prob = ch.payload.problema;
    items.push({
      id: nextInstanceId('diag_prob'),
      pilar: 'problemas',
      pilarNombre: pillarLabels.problemas,
      moduloOrigen: 'laboratorio_ideal',
      enunciado: prob.enunciado,
      subtexto: idealSub,
      opciones: prob.operacionOpciones,
      correctaIndex: prob.operacionCorrectaIndex,
      explicacion: ch.explicacionCpa,
      cpaScaffold: ch.cpaScaffold,
    });
  }

  const oidoM = oidoMissions[2 % oidoMissions.length];
  const oidoCh = createOidoChallengeGenerator(oidoM).generateSession({
    count: 1,
    seedOffset: 9,
    scaffoldingLevel: 2,
  })[0];
  items.push({
    id: nextInstanceId('diag_oido'),
    pilar: 'problemas',
    pilarNombre: pillarLabels.problemas,
    moduloOrigen: 'oido_matematico',
    enunciado: `${oidoCh.payload.guionAudio} — ${oidoCh.payload.pregunta.enunciado}`,
    subtexto: oidoCh.payload.tituloCaso,
    opciones: oidoCh.payload.pregunta.opciones,
    correctaIndex: oidoCh.payload.pregunta.correctaIndex,
    explicacion: oidoCh.payload.pregunta.explicacion,
    cpaScaffold: oidoCh.cpaScaffold,
  });

  // 9-10. Pilar Lógica, Medida y Geometría (1 Detective de Imposibles + 1 Salón / Medida)
  const detM = detectiveMissions[3 % detectiveMissions.length];
  const detCh = createDetectiveChallengeGenerator(detM).generateSession({
    count: 1,
    seedOffset: 4,
    scaffoldingLevel: 2,
  })[0];
  const detPrompt = pickL(
    {
      es: `¿Es posible esta afirmación? «${detCh.payload.caso.textoCaso}»`,
      eu: `Posiblea al da baieztapen hau? «${detCh.payload.caso.textoCaso}»`,
      ca: `És possible aquesta afirmació? «${detCh.payload.caso.textoCaso}»`,
      gl: `É posible esta afirmación? «${detCh.payload.caso.textoCaso}»`,
    },
    locale
  );
  items.push({
    id: nextInstanceId('diag_det'),
    pilar: 'logica_medida',
    pilarNombre: pillarLabels.logica_medida,
    moduloOrigen: 'detective_imposibles',
    enunciado: detPrompt,
    subtexto: detCh.payload.caso.titulo,
    opciones: detCh.payload.caso.justificacionOpciones,
    correctaIndex: detCh.payload.caso.justificacionCorrectaIndex,
    explicacion: detCh.explicacionCpa,
    cpaScaffold: detCh.cpaScaffold,
  });

  const medMissions = maestroMissions.filter(
    (m) => m.topic === 'longitud_masa_capacidad' || m.topic === 'geometria' || m.topic === 'tiempo'
  );
  if (medMissions.length > 0) {
    const mm = medMissions[0];
    const mCh = createMaestroChallengeGenerator(mm).generateSession({
      count: 1,
      seedOffset: 15,
      scaffoldingLevel: 2,
    })[0];
    items.push({
      id: nextInstanceId('diag_med'),
      pilar: 'logica_medida',
      pilarNombre: pillarLabels.logica_medida,
      moduloOrigen: 'maestro_numero',
      enunciado: mCh.payload.reto.enunciado,
      subtexto: mm.titulo,
      opciones: mCh.payload.reto.opciones,
      correctaIndex: mCh.payload.reto.correctaIndex,
      explicacion: mCh.explicacionCpa,
      cpaScaffold: mCh.cpaScaffold,
    });
  } else {
    const salM = salonMissions[0];
    const sCh = createSalonChallengeGenerator(salM).generateSession({ count: 1, seedOffset: 4 })[0];
    const opts = pickL(
      {
        es: ['Cumplir la regla del tablero', 'Sumar siempre 100', 'Ignorar las restricciones'],
        eu: ['Taulako araua betetzea', 'Beti 100 batzea', 'Murrizketak alde batera uztea'],
        ca: ['Complir la regla del tauler', 'Sumar sempre 100', 'Ignorar les restriccions'],
        gl: ['Cumprir a regra do taboleiro', 'Sumar sempre 100', 'Ignorar as restricións'],
      },
      locale
    );
    const { opciones, correctaIndex } = buildUniqueStringOptions(opts[0], opts.slice(1), 3);
    items.push({
      id: nextInstanceId('diag_sal'),
      pilar: 'logica_medida',
      pilarNombre: pillarLabels.logica_medida,
      moduloOrigen: 'salon_juegos',
      enunciado: sCh.payload.enunciado,
      subtexto: salM.titulo,
      opciones,
      correctaIndex,
      explicacion: sCh.explicacionCpa,
      cpaScaffold: sCh.cpaScaffold,
    });
  }

  return items.slice(0, 10);
}

export function evaluateDiagnosticSession(
  cursoInput: string | null | undefined,
  items: DiagnosticChallengeItem[],
  answers: boolean[],
  locale: SupportedLocale = getActiveLocale()
): DiagnosticResult {
  const curso = normalizeCursoPrimaria(cursoInput);
  const pillarLabels = PILLAR_LABELS_BY_LOCALE[locale] || PILLAR_LABELS_BY_LOCALE.es;
  const pillarTotals: Record<DiagnosticPillarId, { aciertos: number; total: number }> = {
    numeracion: { aciertos: 0, total: 0 },
    calculo: { aciertos: 0, total: 0 },
    problemas: { aciertos: 0, total: 0 },
    logica_medida: { aciertos: 0, total: 0 },
  };

  let aciertos = 0;
  items.forEach((item, idx) => {
    const ok = Boolean(answers[idx]);
    if (ok) aciertos += 1;
    pillarTotals[item.pilar].total += 1;
    if (ok) pillarTotals[item.pilar].aciertos += 1;
  });

  const total = Math.max(1, items.length);
  const porcentaje = Math.round((aciertos / total) * 100);

  const pilares: DiagnosticPillarScore[] = (Object.keys(pillarTotals) as DiagnosticPillarId[]).map((id) => {
    const row = pillarTotals[id];
    return {
      id,
      nombre: pillarLabels[id],
      aciertos: row.aciertos,
      total: row.total,
      porcentaje: row.total > 0 ? Math.round((row.aciertos / row.total) * 100) : 100,
    };
  });

  const sortedWeak = [...pilares].sort((a, b) => a.porcentaje - b.porcentaje);
  const weakest = sortedWeak[0];
  const anyLowPillar = pilares.some((p) => p.total > 0 && p.porcentaje < 50);

  const grupoSugerido: 'Autónomo' | 'Preferente' =
    porcentaje >= 70 && !anyLowPillar ? 'Autónomo' : 'Preferente';
  const nivelInicialSugerido = grupoSugerido === 'Preferente' ? 1 : 2;

  const pillarToModule: Record<DiagnosticPillarId, ModuloMatematicasId> = {
    numeracion: 'maestro_numero',
    calculo: 'flash_numerico',
    problemas: 'laboratorio_ideal',
    logica_medida: 'detective_imposibles',
  };

  let moduloRecomendado: ModuloMatematicasId = pillarToModule[weakest.id];
  let misionRecomendada = 1;

  if (porcentaje >= 90) {
    moduloRecomendado = 'salon_juegos';
    misionRecomendada = 3;
  } else if (porcentaje >= 70) {
    misionRecomendada = 2;
  }

  const modNombre =
    getMathModulesMeta(locale).find((m) => m.id === moduloRecomendado)?.nombre ||
    getMathModulesMeta(locale)[0].nombre;

  const resumenAlumno = pickL(
    {
      es:
        grupoSugerido === 'Autónomo'
          ? `¡Gran rumbo inicial (${porcentaje}%)! Puedes navegar de forma autónoma empezando en ${modNombre} (Misión ${misionRecomendada}).`
          : `Tu Brújula sugiere reforzar «${weakest.nombre}» (${weakest.porcentaje}%) comenzando con apoyo visual CPA en ${modNombre} (Misión ${misionRecomendada}).`,
      eu:
        grupoSugerido === 'Autónomo'
          ? `Hasierako norabide bikaina (%${porcentaje})! Modu autonomoan nabigatu dezakezu ${modNombre} moduluan hasita (${misionRecomendada}. misioa).`
          : `Zure Iparrorratzak «${weakest.nombre}» (%${weakest.porcentaje}) indartzea gomendatzen du, ${modNombre} moduluan (${misionRecomendada}. misioa) CPA laguntza bisualarekin hasita.`,
      ca:
        grupoSugerido === 'Autónomo'
          ? `Gran rumb inicial (${porcentaje}%)! Pots navegar de manera autònoma començant a ${modNombre} (Missió ${misionRecomendada}).`
          : `La teva Brúixola suggereix reforçar «${weakest.nombre}» (${weakest.porcentaje}%) començant amb suport visual CPA a ${modNombre} (Missió ${misionRecomendada}).`,
      gl:
        grupoSugerido === 'Autónomo'
          ? `Gran rumbo inicial (${porcentaje}%)! Podes navegar de forma autónoma comezando en ${modNombre} (Misión ${misionRecomendada}).`
          : `O teu Compás suxire reforzar «${weakest.nombre}» (${weakest.porcentaje}%) comezando con apoio visual CPA en ${modNombre} (Misión ${misionRecomendada}).`,
    },
    locale
  );

  const resumenDocente = pickL(
    {
      es:
        grupoSugerido === 'Preferente'
          ? `Grupo Preferente sugerido (${aciertos}/${total}, ${porcentaje}%): foco prioritario en ${weakest.nombre} (${weakest.porcentaje}%). Iniciar en ${modNombre} M${misionRecomendada} con Nivel 1 CPA.`
          : `Grupo Autónomo sugerido (${aciertos}/${total}, ${porcentaje}%): base sólida para parejas cooperativas desde ${modNombre} M${misionRecomendada}.`,
      eu:
        grupoSugerido === 'Preferente'
          ? `Lehentasunezko Taldea gomendatua (${aciertos}/${total}, %${porcentaje}): lehentasunezko arreta «${weakest.nombre}» arloan (%${weakest.porcentaje}). Hasi ${modNombre} M${misionRecomendada} misioan 1. maila CPArekin.`
          : `Talde Autonomoa gomendatua (${aciertos}/${total}, %${porcentaje}): oinarri sendoa bikote kooperatiboetarako ${modNombre} M${misionRecomendada} misiotik.`,
      ca:
        grupoSugerido === 'Preferente'
          ? `Grup Preferent suggerit (${aciertos}/${total}, ${porcentaje}%): focus prioritari en ${weakest.nombre} (${weakest.porcentaje}%). Iniciar a ${modNombre} M${misionRecomendada} amb Nivell 1 CPA.`
          : `Grup Autònom suggerit (${aciertos}/${total}, ${porcentaje}%): base sòlida per a parelles cooperatives des de ${modNombre} M${misionRecomendada}.`,
      gl:
        grupoSugerido === 'Preferente'
          ? `Grupo Preferente suxerido (${aciertos}/${total}, ${porcentaje}%): foco prioritario en ${weakest.nombre} (${weakest.porcentaje}%). Iniciar en ${modNombre} M${misionRecomendada} con Nivel 1 CPA.`
          : `Grupo Autónomo suxerido (${aciertos}/${total}, ${porcentaje}%): base sólida para parellas cooperativas desde ${modNombre} M${misionRecomendada}.`,
    },
    locale
  );

  return {
    curso,
    fechaIso: new Date().toISOString(),
    aciertos,
    total,
    porcentaje,
    grupoSugerido,
    nivelInicialSugerido,
    moduloRecomendado,
    misionRecomendada,
    resumenDocente,
    resumenAlumno,
    pilares,
  };
}
