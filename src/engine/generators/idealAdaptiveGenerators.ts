import type { LaboratorioIdealMision } from '../../data/math/types';
import { capFirst } from '../../data/math/idealThemes';
import type { GeneratedChallenge } from '../MissionEngine';
import {
  formatCatalanDe,
  formatEsNumber,
  pickL,
  randInt,
} from './sharedRandom';
import {
  baseThemeFields,
  buildIdealChallenge,
  contCountLabel,
  euErg,
  formatIntrusosText,
  getGradeNumber,
  objCountLabel,
  pickNames,
  resolveMissionTheme,
  type IdealChallengePayload,
} from './idealThemeUtils';

function howManyPlural(c: { qHowMany: string; objPlural: string; objEuStem: string }, locale: 'es' | 'eu' | 'ca' | 'gl'): string {
  if (locale === 'eu') return `Zenbat ${c.objEuStem}`;
  return `${c.qHowMany} ${c.objPlural}`;
}

// ============================================================================
// NIVEL ADAPTATIVO 1 (GUIADO CPA) — COHERENTE CON EL TEMA DE LA MISIÓN Y CURSO
// ============================================================================
export function makeThematicAdaptiveLevel1(
  mision: LaboratorioIdealMision,
  salt: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  const { locale, c, tierIdx, intruso } = res;
  const g = getGradeNumber(mision.curso);
  const allowMultDiv = g >= 3 || (g === 2 && mision.numero >= 10);
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre] = pickNames(locale);

  // Calibra valores limpios de decena/centena según curso y tramo de misión
  const stepUnit = g <= 1 ? 1 : g === 2 ? 10 : g === 3 ? 20 : g === 4 ? 50 : 100;
  const rawA = g <= 1 ? randInt(4, 9 + tierIdx * 2) : randInt(2, 6 + tierIdx) * stepUnit;
  const rawB = g <= 1 ? randInt(2, 6 + tierIdx) : randInt(1, 4 + tierIdx) * stepUnit;
  const big = Math.max(rawA, rawB);
  const small = Math.min(rawA, rawB);
  const isSum = salt % 2 === 0;
  const finalRes = isSum ? big + small : Math.max(stepUnit, big - small);
  const safeBig = !isSum && big === small ? big + stepUnit : big;
  const safeRes = isSum ? safeBig + small : safeBig - small;

  const p: LaboratorioIdealMision = {
    ...mision,
    ...base,
    id: `${mision.id}_l1_${salt}`,
    enunciado: isSum
      ? pickL(
          {
            es: `${capFirst(c.lugar)}, ${nombre} reúne ${objCountLabel(safeBig, c, locale)} y añade ${objCountLabel(small, c, locale)} más. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} tiene en total?`,
            eu: `${capFirst(c.lugar)}, ${euErg(nombre)} ${objCountLabel(safeBig, c, locale)} bildu ditu eta ${objCountLabel(small, c, locale)} gehitu ditu. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} ditu guztira?`,
            ca: `${capFirst(c.lugar)}, ${nombre} reuneix ${objCountLabel(safeBig, c, locale)} i n’afegeix ${objCountLabel(small, c, locale)} més. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} té en total?`,
            gl: `${capFirst(c.lugar)}, ${nombre} reúne ${objCountLabel(safeBig, c, locale)} e engade ${objCountLabel(small, c, locale)} máis. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} ten en total?`,
          },
          locale
        )
      : pickL(
          {
            es: `${capFirst(c.lugar)}, ${nombre} prepara ${objCountLabel(safeBig, c, locale)} y reparte ${objCountLabel(small, c, locale)}. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} le quedan?`,
            eu: `${capFirst(c.lugar)}, ${euErg(nombre)} ${objCountLabel(safeBig, c, locale)} prestatu ditu eta ${objCountLabel(small, c, locale)} banatu ditu. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} geratzen zaizkio?`,
            ca: `${capFirst(c.lugar)}, ${nombre} prepara ${objCountLabel(safeBig, c, locale)} i en reparteix ${objCountLabel(small, c, locale)}. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} li queden?`,
            gl: `${capFirst(c.lugar)}, ${nombre} prepara ${objCountLabel(safeBig, c, locale)} e reparte ${objCountLabel(small, c, locale)}. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} lle quedan?`,
          },
          locale
        ),
    datosReales: isSum
      ? [
          pickL({ es: `Inicio: ${formatEsNumber(safeBig)}`, eu: `Hasieran: ${formatEsNumber(safeBig)}`, ca: `Inici: ${formatEsNumber(safeBig)}`, gl: `Inicio: ${formatEsNumber(safeBig)}` }, locale),
          pickL({ es: `Añadidos: ${formatEsNumber(small)}`, eu: `Gehituak: ${formatEsNumber(small)}`, ca: `Afegits: ${formatEsNumber(small)}`, gl: `Engadidos: ${formatEsNumber(small)}` }, locale),
        ]
      : [
          pickL({ es: `Total inicial: ${formatEsNumber(safeBig)}`, eu: `Hasieran: ${formatEsNumber(safeBig)}`, ca: `Total inicial: ${formatEsNumber(safeBig)}`, gl: `Total inicial: ${formatEsNumber(safeBig)}` }, locale),
          pickL({ es: `Repartidos: ${formatEsNumber(small)}`, eu: `Banatuak: ${formatEsNumber(small)}`, ca: `Repartits: ${formatEsNumber(small)}`, gl: `Repartidos: ${formatEsNumber(small)}` }, locale),
        ],
    datosIntrusos: [intruso],
    faltaDato: false,
    incognitaCorrecta: isSum
      ? pickL({ es: `Total de ${c.objPlural}`, eu: `${capFirst(c.objEuStem)}ak guztira`, ca: `Total de ${c.objPlural}`, gl: `Total de ${c.objPlural}` }, locale)
      : pickL({ es: `${capFirst(c.objPlural)} que quedan`, eu: `Geratzen diren ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} que queden`, gl: `${capFirst(c.objPlural)} que quedan` }, locale),
    incognitaOpciones: isSum
      ? pickL(
          {
            es: [`Total de ${c.objPlural}`, intruso, `Diferencia`],
            eu: [`${capFirst(c.objEuStem)}ak guztira`, intruso, `Aldea`],
            ca: [`Total de ${c.objPlural}`, intruso, `Diferència`],
            gl: [`Total de ${c.objPlural}`, intruso, `Diferenza`],
          },
          locale
        )
      : pickL(
          {
            es: [`${capFirst(c.objPlural)} que quedan`, intruso, `Total inicial (${safeBig})`],
            eu: [`Geratzen diren ${c.objEuStem}ak`, intruso, `Hasieran (${safeBig})`],
            ca: [`${capFirst(c.objPlural)} que queden`, intruso, `Total inicial (${safeBig})`],
            gl: [`${capFirst(c.objPlural)} que quedan`, intruso, `Total inicial (${safeBig})`],
          },
          locale
        ),
    alertaPalabraClave: isSum
      ? pickL(
          {
            es: 'Apoyo CPA: unimos las dos partes en la barra total.',
            eu: 'CPA laguntza: bi zatiak batzen ditugu guztizko barran.',
            ca: 'Suport CPA: unim les dues parts a la barra total.',
            gl: 'Apoio CPA: unimos as dúas partes na barra total.',
          },
          locale
        )
      : pickL(
          {
            es: 'Apoyo CPA: partimos del total y quitamos la parte repartida.',
            eu: 'CPA laguntza: guztizkotik abiatu eta banatutako zatia kentzen dugu.',
            ca: 'Suport CPA: partim del total i en treiem la part repartida.',
            gl: 'Apoio CPA: partimos do total e quitamos a parte repartida.',
          },
          locale
        ),
    estructuraOpciones: isSum
      ? [`${safeBig} + ${small}`, `${safeBig} − ${small}`, allowMultDiv ? `${safeBig} × 2` : `${safeBig} + ${safeBig}`]
      : [`${safeBig} − ${small}`, `${safeBig} + ${small}`, allowMultDiv ? `${safeBig} ÷ 2` : `${safeBig} − ${small + stepUnit}`],
    estructuraCorrectaIndex: 0,
    esquemaCorrecto: 'barras_parte_todo',
    esquemaEtiquetas: isSum
      ? { total: '?', parteA: `${safeBig}`, parteB: `${small}` }
      : { total: `${safeBig}`, parteA: `${small}`, parteB: '?' },
    operacionOpciones: isSum
      ? [`${safeBig} + ${small} = ${safeRes}`, `${safeBig} − ${small} = ${Math.abs(safeBig - small)}`, `${safeBig} + ${small + stepUnit} = ${safeRes + stepUnit}`]
      : [`${safeBig} − ${small} = ${safeRes}`, `${safeBig} + ${small} = ${safeBig + small}`, `${safeBig} − ${Math.max(1, small - stepUnit)} = ${safeBig - Math.max(1, small - stepUnit)}`],
    operacionCorrectaIndex: 0,
    resultadoNumerico: safeRes,
    unidadResultado: c.objPlural,
    preguntaVerificacion: pickL(
      {
        es: 'Comprueba en la recta numérica:',
        eu: 'Egiaztatu zenbaki-zuzenean:',
        ca: 'Comprova a la recta numèrica:',
        gl: 'Comproba na recta numérica:',
      },
      locale
    ),
    verificacionOpciones: pickL(
      {
        es: [isSum ? `${safeBig} + ${small} = ${safeRes}` : `${safeRes} + ${small} = ${safeBig}`, `${safeBig} + ${safeRes} = ${safeBig + safeRes}`, 'Falta un dato más'],
        eu: [isSum ? `${safeBig} + ${small} = ${safeRes}` : `${safeRes} + ${small} = ${safeBig}`, `${safeBig} + ${safeRes} = ${safeBig + safeRes}`, 'Beste datu bat falta da'],
        ca: [isSum ? `${safeBig} + ${small} = ${safeRes}` : `${safeRes} + ${small} = ${safeBig}`, `${safeBig} + ${safeRes} = ${safeBig + safeRes}`, 'Falta una dada més'],
        gl: [isSum ? `${safeBig} + ${small} = ${safeRes}` : `${safeRes} + ${small} = ${safeBig}`, `${safeBig} + ${safeRes} = ${safeBig + safeRes}`, 'Falta un dato máis'],
      },
      locale
    ),
    verificacionCorrectaIndex: 0,
    errorAsociado: 'canjes',
  };

  return buildIdealChallenge(
    'l1_ideal_guiado',
    `l1_id_${mision.id}_${isSum ? 's' : 'r'}_${safeBig}_${small}_${finalRes}`,
    p,
    { kind: 'recta_salto', inicio: safeBig, salto: small, op: isSum ? 'suma' : 'resta' },
    1,
    locale
  );
}

// ============================================================================
// NIVEL ADAPTATIVO 3 (EXTENSIÓN / INVERSO) — COHERENTE CON EL TEMA Y CURSO
// ============================================================================
export function makeThematicAdaptiveLevel3(
  mision: LaboratorioIdealMision,
  salt: number
): GeneratedChallenge<IdealChallengePayload> {
  const res = resolveMissionTheme(mision);
  const { locale, c, tierIdx, intruso, intruso2 } = res;
  const g = getGradeNumber(mision.curso);
  const allowMultDiv = g >= 3 || (g === 2 && mision.numero >= 10);
  const base = { ...baseThemeFields(mision, res), dibujoEscenaId: undefined, dibujoParams: undefined };
  const [nombre] = pickNames(locale);

  // Calibra reto inverso (total − extra) ÷ grupos (en 1.º y 2.º M1–M9 suma/resta inversa de 2 pasos)
  if (!allowMultDiv) {
    const a = g === 2 ? randInt(12, 34 + tierIdx * 6) : randInt(4, 8 + tierIdx * 2);
    const b = g === 2 ? randInt(10, 28 + tierIdx * 5) : randInt(3, 7 + tierIdx * 2);
    const extra = g === 2 ? randInt(8, 24 + tierIdx * 4) : randInt(3, 6 + tierIdx);
    const total = a + b + extra;
    const p: LaboratorioIdealMision = {
      ...mision,
      ...base,
      id: `${mision.id}_l3_${salt}`,
      enunciado: pickL(
        {
          es: `${capFirst(c.lugar)}, ${nombre} juntó ${objCountLabel(total, c, locale)} en total: ${a} eran suyos, ${b} de un amigo y el resto venían en un regalo sorpresa. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} venían en el regalo?`,
          eu: `${capFirst(c.lugar)}, ${euErg(nombre)} ${objCountLabel(total, c, locale)} batu ditu guztira: ${a} bereak ziren, ${b} lagun batenak eta gainerakoak opari batean zeuden. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} zeuden oparian?`,
          ca: `${capFirst(c.lugar)}, ${nombre} va reunir ${objCountLabel(total, c, locale)} en total: ${a} eren seus, ${b} d’un amic i la resta venien en un regal sorpresa. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} venien al regal?`,
          gl: `${capFirst(c.lugar)}, ${nombre} xuntou ${objCountLabel(total, c, locale)} en total: ${a} eran seus, ${b} dun amigo e o resto viñan nun agasallo sorpresa. ${formatIntrusosText(c)} ${howManyPlural(c, locale)} viñan no agasallo?`,
        },
        locale
      ),
      datosReales: [`Total: ${total}`, `${a} + ${b}`],
      datosIntrusos: [intruso],
      faltaDato: false,
      incognitaCorrecta: pickL({ es: `${capFirst(c.objPlural)} del regalo`, eu: `Opariko ${c.objEuStem}ak`, ca: `${capFirst(c.objPlural)} del regal`, gl: `${capFirst(c.objPlural)} do agasallo` }, locale),
      incognitaOpciones: pickL(
        {
          es: [`${capFirst(c.objPlural)} del regalo`, `Total (${total})`, intruso],
          eu: [`Opariko ${c.objEuStem}ak`, `Guztira (${total})`, intruso],
          ca: [`${capFirst(c.objPlural)} del regal`, `Total (${total})`, intruso],
          gl: [`${capFirst(c.objPlural)} do agasallo`, `Total (${total})`, intruso],
        },
        locale
      ),
      alertaPalabraClave: pickL(
        {
          es: `Reto inverso: primero suma ${a} + ${b} = ${a + b} y luego resta del total ${total}.`,
          eu: `Alderantzizko erronka: lehenik batu ${a} + ${b} = ${a + b} eta gero kendu ${total}(e)tik.`,
          ca: `Repte invers: primer suma ${a} + ${b} = ${a + b} i després resta del total ${total}.`,
          gl: `Reto inverso: primeiro suma ${a} + ${b} = ${a + b} e logo resta do total ${total}.`,
        },
        locale
      ),
      estructuraOpciones: [`${total} − (${a} + ${b})`, `${total} + ${a} + ${b}`, `${total} − ${a}`],
      estructuraCorrectaIndex: 0,
      esquemaCorrecto: 'barras_parte_todo',
      esquemaEtiquetas: { total: `${total}`, parteA: `${a + b}`, parteB: '?' },
      operacionOpciones: [`${total} − ${a + b} = ${extra}`, `${total} − ${a} = ${total - a}`, `${a} + ${b} = ${a + b}`],
      operacionCorrectaIndex: 0,
      resultadoNumerico: extra,
      unidadResultado: c.objPlural,
      preguntaVerificacion: pickL({ es: 'Suma las 3 partes:', eu: 'Batu 3 zatiak:', ca: 'Suma les 3 parts:', gl: 'Suma as 3 partes:' }, locale),
      verificacionOpciones: [`${a} + ${b} + ${extra} = ${total}`, `${a} + ${b} = ${total}`, `${total} + ${extra} = ${total + extra}`],
      verificacionCorrectaIndex: 0,
      errorAsociado: 'datos_intrusos',
    };
    return buildIdealChallenge('l3_ideal_g1', `l3_id_${mision.id}_${total}_${a}_${b}`, p, { kind: 'ideal_diagram', esquema: 'barras_parte_todo', etiquetas: p.esquemaEtiquetas }, 3, locale);
  }

  const unidades = randInt(3, g <= 2 ? 5 : 8);
  const porUnidad = g === 2 ? randInt(4, 9) : g <= 4 ? randInt(6, 16) : randInt(12, 28 + tierIdx * 4);
  const sueltos = g === 2 ? randInt(3, 8) : randInt(6, 18 + tierIdx * 3);
  const totalObjetos = unidades * porUnidad + sueltos;

  const p: LaboratorioIdealMision = {
    ...mision,
    ...base,
    id: `${mision.id}_l3_${salt}`,
    enunciado: pickL(
      {
        es: `${capFirst(c.lugar)}, ${nombre} reunió ${objCountLabel(totalObjetos, c, locale)} en total: ${sueltos} estaban sueltos fuera y el resto repartido en partes iguales dentro de ${contCountLabel(unidades, c, locale)}. ${formatIntrusosText(c, true)} ${howManyPlural(c, locale)} hay en cada ${c.contSingular}?`,
        eu: `${capFirst(c.lugar)}, ${euErg(nombre)} ${objCountLabel(totalObjetos, c, locale)} bildu ditu guztira: ${sueltos} solte zeuden kanpoan eta gainerakoak zati berdinetan ${contCountLabel(unidades, c, locale)}tan gordeta. ${formatIntrusosText(c, true)} ${howManyPlural(c, locale)} daude ${c.contSingular} bakoitzean?`,
        ca: `${capFirst(c.lugar)}, ${nombre} va reunir ${objCountLabel(totalObjetos, c, locale)} en total: ${sueltos} eren solts fora i la resta repartits a parts iguals dins de ${contCountLabel(unidades, c, locale)}. ${formatIntrusosText(c, true)} ${howManyPlural(c, locale)} hi ha a cada ${c.contSingular}?`,
        gl: `${capFirst(c.lugar)}, ${nombre} reuniu ${objCountLabel(totalObjetos, c, locale)} en total: ${sueltos} estaban soltos fóra e o resto repartidos en partes iguais dentro de ${contCountLabel(unidades, c, locale)}. ${formatIntrusosText(c, true)} ${howManyPlural(c, locale)} hai en cada ${c.contSingular}?`,
      },
      locale
    ),
    datosReales: [
      pickL({ es: `Total: ${totalObjetos}`, eu: `Guztira: ${totalObjetos}`, ca: `Total: ${totalObjetos}`, gl: `Total: ${totalObjetos}` }, locale),
      pickL({ es: `Sueltos: ${sueltos}`, eu: `Solte: ${sueltos}`, ca: `Solts: ${sueltos}`, gl: `Soltos: ${sueltos}` }, locale),
      contCountLabel(unidades, c, locale),
    ],
    datosIntrusos: [intruso, intruso2],
    faltaDato: false,
    incognitaCorrecta: pickL(
      {
        es: `${capFirst(c.objPlural)} por ${c.contSingular}`,
        eu: `${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`,
        ca: `${capFirst(c.objPlural)} per ${c.contSingular}`,
        gl: `${capFirst(c.objPlural)} por ${c.contSingular}`,
      },
      locale
    ),
    incognitaOpciones: pickL(
      {
        es: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${totalObjetos})`, intruso],
        eu: [`${capFirst(c.contEuStem)} bakoitzeko ${c.objEuStem}ak`, `Guztira (${totalObjetos})`, intruso],
        ca: [`${capFirst(c.objPlural)} per ${c.contSingular}`, `Total (${totalObjetos})`, intruso],
        gl: [`${capFirst(c.objPlural)} por ${c.contSingular}`, `Total (${totalObjetos})`, intruso],
      },
      locale
    ),
    alertaPalabraClave: pickL(
      {
        es: `Reto inverso (${formatCatalanDe(nombre) ? '2 pasos' : '2 pasos'}): primero aparta los ${sueltos} sueltos y luego divide entre los ${unidades} ${c.contPlural}.`,
        eu: `Alderantzizko erronka (2 urrats): lehenik kendu solte dauden ${sueltos}ak eta gero zatitu ${unidades} ${c.contEuStem}en artean.`,
        ca: `Repte invers (2 passos): primer aparta els ${sueltos} solts i després divideix entre els ${unidades} ${c.contPlural}.`,
        gl: `Reto inverso (2 pasos): primeiro aparta os ${sueltos} soltos e logo divide entre os ${unidades} ${c.contPlural}.`,
      },
      locale
    ),
    estructuraOpciones: [
      `(${totalObjetos} − ${sueltos}) ÷ ${unidades}`,
      `${totalObjetos} ÷ ${unidades}`,
      `(${totalObjetos} + ${sueltos}) ÷ ${unidades}`,
    ],
    estructuraCorrectaIndex: 0,
    esquemaCorrecto: 'barras_parte_todo',
    esquemaEtiquetas: {
      total: `${totalObjetos}`,
      parteA: `${unidades} × ?`,
      parteB: `${sueltos}`,
    },
    operacionOpciones: [
      `(${totalObjetos} − ${sueltos}) ÷ ${unidades} = ${porUnidad}`,
      `${totalObjetos} − ${sueltos} = ${totalObjetos - sueltos}`,
      `${totalObjetos} + ${unidades} = ${totalObjetos + unidades}`,
    ],
    operacionCorrectaIndex: 0,
    resultadoNumerico: porUnidad,
    unidadResultado: c.objPlural,
    preguntaVerificacion: pickL(
      {
        es: 'Reconstruye el total completo:',
        eu: 'Berreraiki guztizko osoa:',
        ca: 'Reconstrueix el total complet:',
        gl: 'Reconstrúe o total completo:',
      },
      locale
    ),
    verificacionOpciones: [
      `${unidades} × ${porUnidad} + ${sueltos} = ${totalObjetos}`,
      `${unidades} × ${porUnidad} = ${totalObjetos}`,
      `${totalObjetos} − ${porUnidad} = ${sueltos}`,
    ],
    verificacionCorrectaIndex: 0,
    errorAsociado: 'datos_intrusos',
  };

  return buildIdealChallenge(
    'l3_ideal_inverso',
    `l3_id_${mision.id}_${unidades}_${porUnidad}_${sueltos}`,
    p,
    { kind: 'ideal_diagram', esquema: p.esquemaCorrecto, etiquetas: p.esquemaEtiquetas },
    3,
    locale
  );
}
