import type { MaestroNumeroMision, MaestroReto, ScaffoldingLevel } from '../../data/math/types';
import type {
  ChallengeGenerator,
  ChallengeGeneratorOptions,
  CpaScaffoldSpec,
  GeneratedChallenge,
} from '../MissionEngine';
import {
  buildUniqueNumericOptions,
  buildUniqueStringOptions,
  describeClockTime,
  formatBasqueNoun,
  formatEsDecimal,
  formatEsNumber,
  formatTimeHHMM,
  getActiveLocale,
  getMathGlossary,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
} from './sharedRandom';

export interface MaestroChallengePayload {
  reto: MaestroReto;
}

function getMaestroGradeNum(curso?: string): number {
  const n = Number(String(curso || '').charAt(0));
  return Number.isFinite(n) && n >= 1 && n <= 6 ? n : 4;
}

function buildMaestroChallenge(
  templateId: string,
  signature: string,
  reto: MaestroReto,
  cpaScaffold: CpaScaffoldSpec,
  scaffoldingLevel: ScaffoldingLevel = 2
): GeneratedChallenge<MaestroChallengePayload> {
  return {
    instanceId: nextInstanceId('maestro'),
    signature,
    templateId,
    errorSiFalla: reto.errorSiFalla,
    explicacionCpa: reto.explicacion,
    cpaScaffold,
    scaffoldingLevel,
    payload: { reto },
  };
}

// ============================================================================
// GENERADORES PUROS POR TEMA (NUNCA MEZCLAN TEMAS NI MAGNITUDES)
// ============================================================================

function genNumeracion(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const g = getMathGlossary(loc);
  const isGrade4 = mision.curso === '4º Primaria';
  const maxUM = mision.capsulaCpa.topic === 'numeracion' ? mision.capsulaCpa.maxMillares : 4;
  const maxC = mision.capsulaCpa.topic === 'numeracion' ? mision.capsulaCpa.maxCentenas : 9;
  const variant = salt % 4;

  const abbrCM = loc === 'eu' ? 'EM' : 'CM';
  const abbrDM = loc === 'eu' ? 'HM' : 'DM';
  const abbrC = g.valorPosicional.abreviaturaC;
  const abbrU = g.valorPosicional.abreviaturaU;

  if (isGrade4 && mision.numero === 1 && variant === 0) {
    const cm = randInt(1, 8);
    const dm = randInt(1, 9);
    const c = randInt(1, 9);
    const u = randInt(1, 9);
    const num = cm * 100000 + dm * 10000 + c * 100 + u;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      num,
      [
        cm * 10000 + dm * 1000 + c * 100 + u,
        cm * 100000 + dm * 10000 + c * 1000 + u,
        cm * 100000 + dm * 1000 + c * 100 + u * 10,
      ],
      (v) => formatEsNumber(v)
    );
    const expr = `${cm} ${abbrCM} + ${dm} ${abbrDM} + ${c} ${abbrC} + ${u} ${abbrU}`;
    const exp = `${cm} ${abbrCM} (${formatEsNumber(cm * 100000)}) + ${dm} ${abbrDM} (${formatEsNumber(dm * 10000)}) + ${c} ${abbrC} (${c * 100}) + ${u} ${abbrU} = ${formatEsNumber(num)}.`;
    return buildMaestroChallenge(
      'num_6cifras',
      `num_6c_${num}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Qué número corresponde a ${expr}?`,
            eu: `Zer zenbaki dagokio ${expr} deskonposizioari?`,
            ca: `Quin nombre correspon a ${expr}?`,
            gl: `Que número corresponde a ${expr}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      {
        kind: 'numeracion',
        numero: c * 100 + u,
        concealBreakdown: true,
        label: pickL(
          {
            es: 'Órdenes vacíos → 0 en su columna',
            eu: 'Hutsik dauden ordenak → 0 bere zutabean',
            ca: 'Ordres buits → 0 a la seva columna',
            gl: 'Ordes baleiros → 0 na súa columna',
          },
          loc
        ),
      }
    );
  }

  if (isGrade4 && variant === 1) {
    const askCentenas = (salt + randInt(0, 1)) % 2 === 0;
    const mult = askCentenas ? randInt(12, 89) : randInt(15, 95);
    const total = askCentenas ? mult * 100 : mult * 10;
    const unitLower = askCentenas
      ? g.valorPosicional.centenas.toLowerCase()
      : g.valorPosicional.decenas.toLowerCase();
    const euSing = askCentenas ? 'ehuneko oso' : 'hamarreko oso';
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      mult,
      [Math.floor(mult / 10), mult * 10, total, mult + 10],
      (v) => (loc === 'eu' ? formatBasqueNoun(formatEsNumber(v), euSing) : `${formatEsNumber(v)} ${unitLower}`)
    );
    const exp = pickL(
      {
        es: `${formatEsNumber(total)} ÷ ${askCentenas ? 100 : 10} = ${mult} ${unitLower} completas.`,
        eu: `${formatEsNumber(total)} ÷ ${askCentenas ? 100 : 10} = ${formatBasqueNoun(mult, euSing)}.`,
        ca: `${formatEsNumber(total)} ÷ ${askCentenas ? 100 : 10} = ${mult} ${unitLower} completes.`,
        gl: `${formatEsNumber(total)} ÷ ${askCentenas ? 100 : 10} = ${mult} ${unitLower} completas.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'num_ordenes_completos',
      `num_ord_${askCentenas ? 'c' : 'd'}_${total}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántas ${unitLower} completas hay en ${formatEsNumber(total)} unidades?`,
            eu: `Zenbat ${euSing} daude ${formatEsNumber(total)} batekotan?`,
            ca: `Quantes ${unitLower} completes hi ha en ${formatEsNumber(total)} unitats?`,
            gl: `Cantas ${unitLower} completas hai en ${formatEsNumber(total)} unidades?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      total > 9999
        ? {
            kind: 'flash_patron',
            resumen: `${formatEsNumber(total)} ÷ ${askCentenas ? 100 : 10} = ${mult}`,
            pista: askCentenas
              ? pickL(
                  {
                    es: '1 centena = 100 unidades → divide entre 100 (quita 2 ceros).',
                    eu: 'Ehuneko 1 = 100 unitate → zatitu 100ez (kendu 2 zero).',
                    ca: '1 centena = 100 unitats → divideix entre 100 (treu 2 zeros).',
                    gl: '1 centena = 100 unidades → divide entre 100 (quita 2 ceros).',
                  },
                  loc
                )
              : pickL(
                  {
                    es: '1 decena = 10 unidades → divide entre 10 (quita 1 cero).',
                    eu: 'Hamarreko 1 = 10 unitate → zatitu 10ez (kendu zero 1).',
                    ca: '1 desena = 10 unitats → divideix entre 10 (treu 1 zero).',
                    gl: '1 decena = 10 unidades → divide entre 10 (quita 1 cero).',
                  },
                  loc
                ),
          }
        : { kind: 'numeracion', numero: total }
    );
  }

  if (variant === 2) {
    const um = maxUM > 0 ? randInt(1, Math.min(9, maxUM)) : 0;
    const c = maxC > 0 ? randInt(1, 9) : 0;
    const d = randInt(1, 9);
    const u = randInt(1, 9);
    const num = um * 1000 + c * 100 + d * 10 + u;
    const choices: { digit: number; placeVal: number; name: string }[] = [];
    if (um > 0) choices.push({ digit: um, placeVal: um * 1000, name: g.valorPosicional.unidadesDeMillar.toLowerCase() });
    if (c > 0 && c !== um) choices.push({ digit: c, placeVal: c * 100, name: g.valorPosicional.centenas.toLowerCase() });
    if (d !== um && d !== c) choices.push({ digit: d, placeVal: d * 10, name: g.valorPosicional.decenas.toLowerCase() });
    const target = pickOne(choices.length > 0 ? choices : [{ digit: d, placeVal: d * 10, name: g.valorPosicional.decenas.toLowerCase() }]);

    const unitWord = g.valorPosicional.unidades.toLowerCase();
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      target.placeVal,
      [target.digit, target.digit * 10, target.digit * 100, target.digit * 1000],
      (v) => (loc === 'eu' ? formatBasqueNoun(formatEsNumber(v), 'bateko') : `${formatEsNumber(v)} ${unitWord}`)
    );
    const exp = pickL(
      {
        es: `En ${formatEsNumber(num)}, el ${target.digit} ocupa las ${target.name} → vale ${formatEsNumber(target.placeVal)} unidades.`,
        eu: `${formatEsNumber(num)} zenbakian, ${target.digit} zifrak ${target.name} okupatzen ditu → ${formatBasqueNoun(formatEsNumber(target.placeVal), 'bateko')} balio du.`,
        ca: `En ${formatEsNumber(num)}, el ${target.digit} ocupa les ${target.name} → val ${formatEsNumber(target.placeVal)} unitats.`,
        gl: `En ${formatEsNumber(num)}, o ${target.digit} ocupa as ${target.name} → vale ${formatEsNumber(target.placeVal)} unidades.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'num_valor_cifra',
      `num_vc_${num}_${target.digit}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `En el número ${formatEsNumber(num)}, ¿cuántas unidades vale la cifra ${target.digit}?`,
            eu: `${formatEsNumber(num)} zenbakian, zenbat bateko balio du ${target.digit} zifrak?`,
            ca: `Al nombre ${formatEsNumber(num)}, quantes unitats val la xifra ${target.digit}?`,
            gl: `No número ${formatEsNumber(num)}, cantas unidades vale a cifra ${target.digit}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      { kind: 'numeracion', numero: num }
    );
  }

  // variant === 3: Descomposición con cero intermedio
  const um = maxUM > 0 ? randInt(1, Math.min(9, maxUM)) : 0;
  const zeroCentenas = um > 0 && salt % 2 === 0;
  const c = maxC > 0 ? (zeroCentenas ? 0 : randInt(1, 9)) : 0;
  const d = zeroCentenas ? randInt(1, 9) : 0;
  const u = randInt(1, 9);
  const num = um * 1000 + c * 100 + d * 10 + u;
  const parts: string[] = [];
  if (um > 0) parts.push(formatEsNumber(um * 1000));
  if (c > 0) parts.push(formatEsNumber(c * 100));
  if (d > 0) parts.push(formatEsNumber(d * 10));
  if (u > 0) parts.push(formatEsNumber(u));
  const expr = parts.join(' + ');

  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    num,
    [
      um * 1000 + d * 100 + c * 10 + u,
      um * 1000 + c * 100 + u * 10 + d,
      um * 100 + d * 10 + u,
      num + 100,
    ],
    (v) => formatEsNumber(v)
  );
  const exp = pickL(
    {
      es: `${expr} = ${formatEsNumber(num)} (respetando los ceros en columnas vacías).`,
      eu: `${expr} = ${formatEsNumber(num)} (hutsik dauden zutabeetan zeroak errespetatuz).`,
      ca: `${expr} = ${formatEsNumber(num)} (respectant els zeros en columnes buides).`,
      gl: `${expr} = ${formatEsNumber(num)} (respectando os ceros en columnas baleiras).`,
    },
    loc
  );
  return buildMaestroChallenge(
    'num_descomp_ceros',
    `num_dc_${num}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `¿Qué número se forma con la descomposición ${expr}?`,
          eu: `Zer zenbaki osatzen da ${expr} deskonposizioarekin?`,
          ca: `Quin nombre es forma amb la descomposició ${expr}?`,
          gl: `Que número se forma coa descomposición ${expr}?`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'valor_posicional',
    },
    { kind: 'numeracion', numero: num }
  );
}

function genCalculo(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'calculo' ? mision.capsulaCpa : null;
  const isResta = cap?.operacionTipo === 'resta';
  const strategy = cap?.estrategia || 'compensacion';
  const isGrade4 = mision.curso === '4º Primaria';

  if (isGrade4 && salt % 4 === 3) {
    const base = randInt(14, 92);
    const mult = salt % 8 === 3 ? 100 : 10;
    const ans = base * mult;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      ans,
      [base * (mult === 100 ? 10 : 100), ans + base, base * 1000],
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `${base} × ${mult} desplaza la cifra hacia la izquierda → ${formatEsNumber(ans)}.`,
        eu: `${base} × ${mult} biderkatzean zifra ezkerraldera mugitzen da → ${formatEsNumber(ans)}.`,
        ca: `${base} × ${mult} desplaça la xifra cap a l’esquerra → ${formatEsNumber(ans)}.`,
        gl: `${base} × ${mult} despraza a cifra cara á esquerda → ${formatEsNumber(ans)}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'calc_mult_pot10',
      `calc_m10_${base}_${mult}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuánto es ${base} × ${mult}?`,
            eu: `Zenbat da ${base} × ${mult}?`,
            ca: `Quant és ${base} × ${mult}?`,
            gl: `Canto é ${base} × ${mult}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      {
        kind: 'flash_patron',
        resumen: `${base} × ${mult} = ${formatEsNumber(ans)}`,
        pista:
          mult === 10
            ? pickL(
                {
                  es: 'Multiplicar ×10 desplaza las cifras 1 lugar a la izquierda (añade un 0).',
                  eu: '×10 biderkatzeak zifrak toki 1 mugitzen ditu ezkerrera (0 bat gehitu).',
                  ca: 'Multiplicar ×10 desplaça les xifres 1 lloc a l’esquerra (afegeix un 0).',
                  gl: 'Multiplicar ×10 despraza as cifras 1 lugar á esquerda (engade un 0).',
                },
                loc
              )
            : pickL(
                {
                  es: 'Multiplicar ×100 desplaza las cifras 2 lugares a la izquierda (añade 00).',
                  eu: '×100 biderkatzeak zifrak 2 toki mugitzen ditu ezkerrera (00 gehitu).',
                  ca: 'Multiplicar ×100 desplaça les xifres 2 llocs a l’esquerra (afegeix 00).',
                  gl: 'Multiplicar ×100 despraza as cifras 2 lugares á esquerda (engade 00).',
                },
                loc
              ),
      }
    );
  }

  const minIni = cap ? cap.inicioMin : 100;
  const maxIni = cap ? cap.inicioMax : 800;
  const inicio = randInt(minIni, maxIni);

  if (strategy === 'compensacion') {
    const cleanTens = pickOne([20, 30, 40, 50, 60, 70, 80, 90, 100, 200].filter((v) => v <= Math.max(50, cap?.saltoMax || 200)));
    const offset = pickOne([1, 2, 3]);
    const salto = Math.max(8, cleanTens - offset);
    const safeInicio = isResta ? Math.max(inicio, salto + 50) : inicio;
    const ans = isResta ? safeInicio - salto : safeInicio + salto;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      ans,
      [ans + offset * 2, ans - offset * 2, ans + 10, ans - 10],
      (v) => formatEsNumber(v)
    );
    const exp = isResta
      ? pickL(
          {
            es: `${formatEsNumber(safeInicio)} − ${cleanTens} = ${formatEsNumber(safeInicio - cleanTens)}; devolvemos ${offset} → ${formatEsNumber(ans)}.`,
            eu: `${formatEsNumber(safeInicio)} − ${cleanTens} = ${formatEsNumber(safeInicio - cleanTens)}; ${offset} itzultzen dugu → ${formatEsNumber(ans)}.`,
            ca: `${formatEsNumber(safeInicio)} − ${cleanTens} = ${formatEsNumber(safeInicio - cleanTens)}; tornem ${offset} → ${formatEsNumber(ans)}.`,
            gl: `${formatEsNumber(safeInicio)} − ${cleanTens} = ${formatEsNumber(safeInicio - cleanTens)}; devolvemos ${offset} → ${formatEsNumber(ans)}.`,
          },
          loc
        )
      : pickL(
          {
            es: `${formatEsNumber(safeInicio)} + ${cleanTens} = ${formatEsNumber(safeInicio + cleanTens)}; restamos ${offset} → ${formatEsNumber(ans)}.`,
            eu: `${formatEsNumber(safeInicio)} + ${cleanTens} = ${formatEsNumber(safeInicio + cleanTens)}; ${offset} kentzen dugu → ${formatEsNumber(ans)}.`,
            ca: `${formatEsNumber(safeInicio)} + ${cleanTens} = ${formatEsNumber(safeInicio + cleanTens)}; restem ${offset} → ${formatEsNumber(ans)}.`,
            gl: `${formatEsNumber(safeInicio)} + ${cleanTens} = ${formatEsNumber(safeInicio + cleanTens)}; restamos ${offset} → ${formatEsNumber(ans)}.`,
          },
          loc
        );
    return buildMaestroChallenge(
      'calc_comp',
      `calc_comp_${isResta ? 'r' : 's'}_${safeInicio}_${salto}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Calcula compensando: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
            eu: `Kalkulatu konpentsatuz: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
            ca: `Calcula compensant: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
            gl: `Calcula compensando: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'canjes',
      },
      { kind: 'recta_salto', inicio: safeInicio, salto, op: isResta ? 'resta' : 'suma', ajuste: offset }
    );
  }

  const salto = randInt(cap?.saltoMin || 12, Math.min(cap?.saltoMax || 58, 95));
  const safeInicio = isResta ? Math.max(inicio, salto + 40) : inicio;
  const ans = isResta ? safeInicio - salto : safeInicio + salto;
  const dec = Math.floor(salto / 10) * 10;
  const uni = salto % 10;
  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    ans,
    [ans + 10, ans - 10, ans + 2, ans - 2],
    (v) => formatEsNumber(v)
  );
  const exp = isResta
    ? `${formatEsNumber(safeInicio)} − ${dec} = ${formatEsNumber(safeInicio - dec)}; − ${uni} = ${formatEsNumber(ans)}.`
    : `${formatEsNumber(safeInicio)} + ${dec} = ${formatEsNumber(safeInicio + dec)}; + ${uni} = ${formatEsNumber(ans)}.`;
  return buildMaestroChallenge(
    'calc_salto',
    `calc_sal_${isResta ? 'r' : 's'}_${safeInicio}_${salto}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `Calcula por saltos en la recta: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
          eu: `Kalkulatu zenbaki-zuzenean jauzika: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
          ca: `Calcula per salts a la recta: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
          gl: `Calcula por saltos na recta: ${formatEsNumber(safeInicio)} ${isResta ? '−' : '+'} ${salto} =`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'canjes',
    },
    { kind: 'recta_salto', inicio: safeInicio, salto, op: isResta ? 'resta' : 'suma' }
  );
}

function genFracciones(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'fracciones' ? mision.capsulaCpa : null;
  const showEq = cap?.mostrarEquivalencias ?? false;
  const isDecimasMision = mision.curso === '4º Primaria' && mision.numero === 8;

  if (isDecimasMision || (showEq && salt % 3 === 0)) {
    const num = ((randInt(1, 9) + salt) % 9) + 1;
    const mode = salt % 2;
    if (mode === 0) {
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${num * 10}%`,
        [`${num}%`, `${100 - num * 10}%`, `${num + 10}%`],
        4
      );
      const exp = pickL(
        {
          es: `${num}/10 equivale a ${num * 10}/100 = 0,${num}0 = ${num * 10}%.`,
          eu: `${num}/10 = ${num * 10}/100 = 0,${num}0 = %${num * 10}.`,
          ca: `${num}/10 equival a ${num * 10}/100 = 0,${num}0 = ${num * 10}%.`,
          gl: `${num}/10 equivale a ${num * 10}/100 = 0,${num}0 = ${num * 10}%.`,
        },
        loc
      );
      return buildMaestroChallenge(
        'frac_decima_pct',
        `frac_dp_${num}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿A qué porcentaje equivale la fracción ${num}/10?`,
              eu: `Zer ehunekoren baliokidea da ${num}/10 zatikia?`,
              ca: `A quin percentatge equival la fracció ${num}/10?`,
              gl: `A que porcentaxe equivale a fracción ${num}/10?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'valor_posicional',
        },
        { kind: 'fraccion', numerador: num, denominador: 10 }
      );
    } else {
      const falta = 10 - num;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${falta}/10`,
        [`${Math.max(1, falta - 1)}/10`, `${Math.min(9, falta + 1)}/10`, `${num}/100`],
        4
      );
      const exp = pickL(
        {
          es: `10/10 − ${num}/10 = ${falta}/10 para completar 1 entero.`,
          eu: `10/10 − ${num}/10 = ${falta}/10 osoa betetzeko.`,
          ca: `10/10 − ${num}/10 = ${falta}/10 per completar 1 sencer.`,
          gl: `10/10 − ${num}/10 = ${falta}/10 para completar 1 enteiro.`,
        },
        loc
      );
      return buildMaestroChallenge(
        'frac_comp_decima',
        `frac_cd_${num}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `Si tienes ${num}/10 de litro, ¿qué fracción falta para completar 1 litro?`,
              eu: `Litro bateko ${num}/10 baduzu, zer zatiki falta da litro 1 osatzeko?`,
              ca: `Si tens ${num}/10 de litre, quina fracció falta per completar 1 litre?`,
              gl: `Se tes ${num}/10 de litro, que fracción falta para completar 1 litro?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'canjes',
        },
        { kind: 'fraccion', numerador: num, denominador: 10 }
      );
    }
  }

  if (showEq && salt % 3 === 1) {
    const bases: [number, number, number, number][] = [
      [1, 2, 2, 4],
      [1, 2, 3, 6],
      [1, 2, 4, 8],
      [1, 2, 5, 10],
      [1, 3, 2, 6],
      [1, 3, 3, 9],
      [2, 3, 4, 6],
      [1, 4, 2, 8],
      [3, 4, 6, 8],
      [2, 5, 4, 10],
      [3, 5, 6, 10],
    ];
    const [n1, d1, n2, d2] = bases[(salt + randInt(0, bases.length - 1)) % bases.length];
    const eqStr = `${n2}/${d2}`;
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      eqStr,
      [`${n2 + 1}/${d2}`, `${n1}/${d2}`, `${n2}/${Math.max(2, d2 - 1)}`, `${d1}/${n1}`],
      4
    );
    const factor = n2 / n1;
    const exp = pickL(
      {
        es: `${n1}/${d1} = ${n2}/${d2} porque multiplicamos numerador y denominador por ${factor}.`,
        eu: `${n1}/${d1} = ${n2}/${d2}, zenbakitzailea eta izendatzailea ${factor}z biderkatzen ditugulako.`,
        ca: `${n1}/${d1} = ${n2}/${d2} perquè multipliquem numerador i denominador per ${factor}.`,
        gl: `${n1}/${d1} = ${n2}/${d2} porque multiplicamos numerador e denominador por ${factor}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'frac_equiv',
      `frac_eq_${n1}_${d1}_${n2}_${d2}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Qué fracción es equivalente a ${n1}/${d1}?`,
            eu: `Zein zatiki da ${n1}/${d1} zatikiaren baliokidea?`,
            ca: `Quina fracció és equivalent a ${n1}/${d1}?`,
            gl: `Que fracción é equivalente a ${n1}/${d1}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'estimacion',
      },
      { kind: 'fraccion', numerador: n1, denominador: d1 }
    );
  }

  if (showEq && salt % 3 === 2) {
    const pairs: [number, number, string][] = [
      [1, 4, '0,25'],
      [1, 2, '0,50'],
      [3, 4, '0,75'],
      [1, 5, '0,20'],
      [2, 5, '0,40'],
      [3, 5, '0,60'],
      [4, 5, '0,80'],
      [1, 10, '0,10'],
      [3, 10, '0,30'],
      [7, 10, '0,70'],
    ];
    const [n, d, dec] = pairs[(salt + randInt(0, pairs.length - 1)) % pairs.length];
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      dec,
      [`0,${n}${d}`, formatEsDecimal(1 - Number(dec.replace(',', '.')), 2), `0,${d}${n}`],
      4
    );
    const exp = `${n} ÷ ${d} = ${dec} (${Math.round((n / d) * 100)}%).`;
    return buildMaestroChallenge(
      'frac_to_dec',
      `frac_todec_${n}_${d}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿A qué número decimal equivale la fracción ${n}/${d}?`,
            eu: `Zer zenbaki hamartarren baliokidea da ${n}/${d} zatikia?`,
            ca: `A quin nombre decimal equival la fracció ${n}/${d}?`,
            gl: `A que número decimal equivale a fracción ${n}/${d}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      { kind: 'fraccion', numerador: n, denominador: d }
    );
  }

  const minD = cap?.denominadorMin || 2;
  const maxD = cap?.denominadorMax || 8;
  const den = randInt(Math.max(3, minD), maxD);
  const num = randInt(1, den - 1);
  const resto = den - num;
  const { opciones, correctaIndex } = buildUniqueStringOptions(
    `${resto}/${den}`,
    [`${num}/${den}`, `${den}/${resto}`, `${Math.max(1, resto - 1)}/${den}`],
    4
  );
  const exp = pickL(
    {
      es: `El entero completo es ${den}/${den}. Si tomas ${num}/${den}, quedan ${resto}/${den}.`,
      eu: `Osoa ${den}/${den} da. ${num}/${den} hartzen baduzu, ${resto}/${den} geratzen dira.`,
      ca: `El sencer complet és ${den}/${den}. Si prens ${num}/${den}, queden ${resto}/${den}.`,
      gl: `O enteiro completo é ${den}/${den}. Se tomas ${num}/${den}, quedan ${resto}/${den}.`,
    },
    loc
  );
  return buildMaestroChallenge(
    'frac_resto',
    `frac_res_${num}_${den}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `Si una barra dividida en ${den} partes iguales tiene ${num} partes coloreadas, ¿qué fracción queda sin colorear?`,
          eu: `${den} zati berdinetan banatutako barra batek ${formatBasqueNoun(num, 'zati')} margotuta baditu, zer zatiki geratzen da margotu gabe?`,
          ca: `Si una barra dividida en ${den} parts iguals té ${num} parts acolorides, quina fracció queda sense acolorir?`,
          gl: `Se unha barra dividida en ${den} partes iguais ten ${num} partes coloreadas, que fracción queda sen colorear?`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'estimacion',
    },
    { kind: 'fraccion', numerador: num, denominador: den }
  );
}

function genTiempo(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'tiempo' ? mision.capsulaCpa : null;
  const stepMin = cap?.pasoMinutos || 5;
  const variant = salt % 3;

  if (variant === 0) {
    const hIni = randInt(8, 19);
    const mIni = stepMin === 1 ? pickOne([10, 15, 20, 25, 35, 40, 45, 50, 55]) : pickOne([0, 15, 30, 45]);
    const dur = pickOne([25, 35, 40, 45, 50, 75, 90, 105]);
    const startTotal = hIni * 60 + mIni;
    const endTotal = startTotal + dur;
    const ans = formatTimeHHMM(endTotal);
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      ans,
      [formatTimeHHMM(endTotal + 15), formatTimeHHMM(endTotal - 15), formatTimeHHMM(endTotal + 60)],
      4
    );
    const exp = `${formatTimeHHMM(startTotal)} + ${dur} min (${Math.floor(dur / 60)} h ${dur % 60} min) = ${ans}.`;
    return buildMaestroChallenge(
      'tiempo_fin',
      `t_fin_${startTotal}_${dur}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Una actividad empieza a las ${formatTimeHHMM(startTotal)} y dura ${dur} minutos. ¿A qué hora termina?`,
            eu: `Jarduera bat ${formatTimeHHMM(startTotal)}etan hasten da eta ${dur} minutu irauten du. Zer ordutan amaitzen da?`,
            ca: `Una activitat comença a les ${formatTimeHHMM(startTotal)} i dura ${dur} minuts. A quina hora acaba?`,
            gl: `Unha actividade comeza ás ${formatTimeHHMM(startTotal)} e dura ${dur} minutos. A que hora remata?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'reloj',
        hora: ((Math.floor(startTotal / 60) - 1 + 12) % 12) + 1,
        minuto: startTotal % 60,
        textoHora: ans,
        etiquetaPista: `${formatTimeHHMM(startTotal)} + ${dur} min → ?`,
      }
    );
  }

  if (variant === 1) {
    const mins = randInt(2, 7);
    const segs = mins * 60;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      segs,
      [mins * 100, mins * 50, (mins + 1) * 60, Math.max(30, (mins - 1) * 60)],
      (v) => `${v} s`
    );
    const exp = pickL(
      {
        es: `1 minuto = 60 segundos → ${mins} × 60 = ${segs} segundos.`,
        eu: `Minutu 1 = 60 segundo → ${mins} × 60 = ${segs} segundo.`,
        ca: `1 minut = 60 segons → ${mins} × 60 = ${segs} segons.`,
        gl: `1 minuto = 60 segundos → ${mins} × 60 = ${segs} segundos.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'tiempo_seg',
      `t_seg_${mins}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántos segundos hay en ${mins} minutos exactos?`,
            eu: `Zenbat segundo daude ${mins} minutu zehatzetan?`,
            ca: `Quants segons hi ha en ${mins} minuts exactes?`,
            gl: `Cantos segundos hai en ${mins} minutos exactos?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${mins} min`,
        valDer: `${segs} s`,
        etiqueta: '1 min = 60 s',
      }
    );
  }

  const hNext = randInt(2, 11);
  const faltan = pickOne([5, 10, 12, 15, 18, 20, 25]);
  const mCur = 60 - faltan;
  const hCur = hNext - 1;
  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    faltan,
    [mCur, faltan + 10, Math.max(1, faltan - 5)],
    (v) =>
      pickL(
        {
          es: `${v} minutos`,
          eu: `${v} minutu`,
          ca: `${v} minuts`,
          gl: `${v} minutos`,
        },
        loc
      )
  );
  const digital = formatTimeHHMM(hCur * 60 + mCur);
  const nextStr = `${String(hNext).padStart(2, '0')}:00`;
  const exp = pickL(
    {
      es: `De ${digital} a las ${nextStr} faltan 60 − ${mCur} = ${faltan} minutos.`,
      eu: `${digital}etik ${nextStr}etara 60 − ${mCur} = ${faltan} minutu falta dira.`,
      ca: `De ${digital} a les ${nextStr} falten 60 − ${mCur} = ${faltan} minuts.`,
      gl: `De ${digital} ás ${nextStr} faltan 60 − ${mCur} = ${faltan} minutos.`,
    },
    loc
  );
  return buildMaestroChallenge(
    'tiempo_faltan',
    `t_faltan_${hCur}_${mCur}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `Si el reloj marca las ${digital}, ¿cuántos minutos faltan para las ${nextStr} en punto?`,
          eu: `Erlojuak ${digital} markatzen badu, zenbat minutu falta dira ${nextStr}ak puntuan izateko?`,
          ca: `Si el rellotge marca les ${digital}, quants minuts falten per a les ${nextStr} en punt?`,
          gl: `Se o reloxo marca as ${digital}, cantos minutos faltan para as ${nextStr} en punto?`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'unidades',
    },
    { kind: 'reloj', hora: hCur, minuto: mCur, textoHora: digital }
  );
}

function genMedidaPura(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'longitud_masa_capacidad' ? mision.capsulaCpa : null;
  const magnitud = cap?.magnitud || 'masa';
  const grade = getMaestroGradeNum(mision.curso);
  const isLower = grade <= 2;

  if (isLower) {
    if (magnitud === 'masa') {
      const mode = salt % 3;
      if (mode === 0) {
        const kg = randInt(1, 5);
        const half = salt % 2 === 1;
        const gramos = kg * 1000 + (half ? 500 : 0);
        const label = half
          ? pickL({ es: `${kg} kg y medio`, eu: `${kg} kg eta erdi`, ca: `${kg} kg i mig`, gl: `${kg} kg e medio` }, loc)
          : `${kg} kg`;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          gramos,
          [kg * 100, gramos + 500, Math.max(250, gramos - 500), kg * 1000 + 250],
          (v) => `${formatEsNumber(v)} g`
        );
        return buildMaestroChallenge(
          'med_masa_kg_g_c1',
          `masa_c1_kgg_${gramos}`,
          {
            id: nextInstanceId('mr'),
            enunciado: pickL(
              {
                es: `¿Cuántos gramos hay en ${label}?`,
                eu: `Zenbat gramo daude ${label}an?`,
                ca: `Quants grams hi ha en ${label}?`,
                gl: `Cantos gramos hai en ${label}?`,
              },
              loc
            ),
            opciones,
            correctaIndex,
            explicacion: `1 kg = 1.000 g${half ? ', medio kilo = 500 g' : ''} → ${formatEsNumber(gramos)} g.`,
            errorSiFalla: 'unidades',
          },
          {
            kind: 'medida_equivalencia',
            valIzq: label,
            valDer: `${formatEsNumber(gramos)} g`,
            etiqueta: pickL({ es: '1 kg = 1.000 g', eu: '1 kg = 1.000 g', ca: '1 kg = 1.000 g', gl: '1 kg = 1.000 g' }, loc),
          }
        );
      }
      if (mode === 1) {
        const kg = randInt(2, 6);
        const gramos = kg * 1000;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          kg,
          [kg * 10, kg + 2, Math.max(1, kg - 1), kg * 100],
          (v) => `${v} kg`
        );
        return buildMaestroChallenge(
          'med_masa_g_kg_c1',
          `masa_c1_gkg_${gramos}`,
          {
            id: nextInstanceId('mr'),
            enunciado: pickL(
              {
                es: `Si una bolsa pesa ${formatEsNumber(gramos)} gramos, ¿cuántos kilogramos enteros son?`,
                eu: `Poltsa batek ${formatEsNumber(gramos)} gramo pisatzen badu, zenbat kilogramo oso dira?`,
                ca: `Si una bossa pesa ${formatEsNumber(gramos)} grams, quants quilograms sencers són?`,
                gl: `Se unha bolsa pesa ${formatEsNumber(gramos)} gramos, cantos quilogramos enteiros son?`,
              },
              loc
            ),
            opciones,
            correctaIndex,
            explicacion: `Cada 1.000 g forman 1 kg → ${formatEsNumber(gramos)} g = ${kg} kg.`,
            errorSiFalla: 'unidades',
          },
          {
            kind: 'medida_equivalencia',
            valIzq: `${formatEsNumber(gramos)} g`,
            valDer: `${kg} kg`,
            etiqueta: pickL({ es: '1.000 g = 1 kg', eu: '1.000 g = 1 kg', ca: '1.000 g = 1 kg', gl: '1.000 g = 1 kg' }, loc),
          }
        );
      }
      const usado = pickOne([250, 300, 400, 500, 600, 750, 800]);
      const falta = 1000 - usado;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        falta,
        [falta + 100, Math.max(100, falta - 100), falta + 50],
        (v) => `${v} g`
      );
      return buildMaestroChallenge(
        'med_masa_comp_c1',
        `masa_c1_comp_${usado}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿Cuántos gramos faltan a ${usado} g para completar 1 kilogramo?`,
              eu: `Zenbat gramo falta zaizkio ${usado} g-ri kilogramo 1 osatzeko?`,
              ca: `Quants grams falten a ${usado} g per completar 1 quilogram?`,
              gl: `Cantos gramos faltan a ${usado} g para completar 1 quilogramo?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: `1 kg = 1.000 g. 1.000 − ${usado} = ${falta} g.`,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `1.000 g − ${usado} g`,
          valDer: `${falta} g`,
          etiqueta: pickL({ es: '1 kg = 1.000 g', eu: '1 kg = 1.000 g', ca: '1 kg = 1.000 g', gl: '1 kg = 1.000 g' }, loc),
        }
      );
    }

    if (magnitud === 'capacidad') {
      const mode = salt % 2;
      if (mode === 0) {
        const l = randInt(1, 4);
        const half = salt % 4 === 2;
        const ml = l * 1000 + (half ? 500 : 0);
        const label = half
          ? pickL({ es: `${l} litros y medio`, eu: `${l} litro eta erdi`, ca: `${l} litres i mig`, gl: `${l} litros e medio` }, loc)
          : `${l} ${l === 1 ? 'litro' : 'litros'}`;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ml,
          [l * 100, ml + 500, Math.max(250, ml - 500), ml + 1000],
          (v) => `${formatEsNumber(v)} mL`
        );
        return buildMaestroChallenge(
          'med_cap_l_ml_c1',
          `cap_c1_lml_${ml}`,
          {
            id: nextInstanceId('mr'),
            enunciado: pickL(
              {
                es: `¿Cuántos mililitros caben en ${label}?`,
                eu: `Zenbat mililitro kabitzen dira ${label}tan?`,
                ca: `Quants mil·lilitres caben en ${label}?`,
                gl: `Cantos mililitros caben en ${label}?`,
              },
              loc
            ),
            opciones,
            correctaIndex,
            explicacion: `1 L = 1.000 mL${half ? ', medio litro = 500 mL' : ''} → ${formatEsNumber(ml)} mL.`,
            errorSiFalla: 'unidades',
          },
          {
            kind: 'medida_equivalencia',
            valIzq: `${l} L${half ? ' + 500 mL' : ''}`,
            valDer: `${formatEsNumber(ml)} mL`,
            etiqueta: pickL({ es: '1 L = 1.000 mL', eu: '1 L = 1.000 mL', ca: '1 L = 1.000 mL', gl: '1 L = 1.000 mL' }, loc),
          }
        );
      }
      const envase = pickOne([250, 500]);
      const litrosObj = randInt(1, 3);
      const totalEnvases = (litrosObj * 1000) / envase;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        totalEnvases,
        [totalEnvases + 2, Math.max(1, totalEnvases - 1), totalEnvases * 2],
        (v) => (loc === 'eu' ? formatBasqueNoun(v, 'edalontzi') : `${v} ${loc === 'ca' ? 'gots' : 'vasos'}`)
      );
      return buildMaestroChallenge(
        'med_cap_env_c1',
        `cap_c1_env_${litrosObj}_${envase}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿Cuántos vasos de ${envase} mL se llenan con ${litrosObj} ${litrosObj === 1 ? 'litro' : 'litros'}?`,
              eu: `${envase} mL-ko zenbat edalontzi betetzen dira ${formatBasqueNoun(litrosObj, 'litro')}rekin?`,
              ca: `Quants gots de ${envase} mL s’omplen amb ${litrosObj} ${litrosObj === 1 ? 'litre' : 'litres'}?`,
              gl: `Cantos vasos de ${envase} mL se enchen con ${litrosObj} ${litrosObj === 1 ? 'litro' : 'litros'}?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL; caben ${totalEnvases} vasos de ${envase} mL.`,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsNumber(litrosObj * 1000)} mL ÷ ${envase} mL`,
          valDer: `${totalEnvases}`,
          etiqueta: pickL({ es: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`, eu: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`, ca: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`, gl: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL` }, loc),
        }
      );
    }

    // longitud para 1.º y 2.º EP (sin decimales)
    if (grade === 1) {
      const a = randInt(4, 14);
      const b = randInt(2, 6);
      const isSub = salt % 2 === 1;
      const res = isSub ? a - b : a + b;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        res,
        [isSub ? a + b : Math.max(1, a - b), res + 2, Math.max(1, res - 1)],
        (v) => `${v} cm`
      );
      return buildMaestroChallenge(
        'med_long_cm_c1',
        `long_c1_cm_${a}_${b}_${isSub ? 's' : 'a'}`,
        {
          id: nextInstanceId('mr'),
          enunciado: isSub
            ? pickL(
                {
                  es: `De una cinta de ${a} cm cortamos un trozo de ${b} cm. ¿Cuántos centímetros quedan?`,
                  eu: `${a} cm-ko zinta batetik ${b} cm mozten ditugu. Zenbat zentimetro geratzen dira?`,
                  ca: `D’una cinta de ${a} cm en tallem un tros de ${b} cm. Quants centímetres queden?`,
                  gl: `Dunha cinta de ${a} cm cortamos un anaco de ${b} cm. Cantos centímetros quedan?`,
                },
                loc
              )
            : pickL(
                {
                  es: `Un lápiz mide ${a} cm y una goma mide ${b} cm. ¿Cuántos centímetros miden juntos?`,
                  eu: `Arkatz batek ${a} cm neurtzen du eta borragoma batek ${b} cm. Zenbat zentimetro neurtzen dute elkarrekin?`,
                  ca: `Un llapis mesura ${a} cm i una goma mesura ${b} cm. Quants centímetres mesuren junts?`,
                  gl: `Un lapis mide ${a} cm e unha goma mide ${b} cm. Cantos centímetros miden xuntos?`,
                },
                loc
              ),
          opciones,
          correctaIndex,
          explicacion: isSub ? `${a} cm − ${b} cm = ${res} cm.` : `${a} cm + ${b} cm = ${res} cm.`,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: isSub ? `${a} cm − ${b} cm` : `${a} cm + ${b} cm`,
          valDer: `${res} cm`,
          etiqueta: pickL({ es: 'Medida en centímetros', eu: 'Zentimetrotan neurtu', ca: 'Mesura en centímetres', gl: 'Medida en centímetros' }, loc),
        }
      );
    }

    // 2.º EP: metros y centímetros enteros (sin decimales)
    const mode = salt % 2;
    if (mode === 0) {
      const metros = randInt(1, 5);
      const cmExtra = pickOne([0, 20, 25, 40, 50, 75]);
      const totalCm = metros * 100 + cmExtra;
      const expr = cmExtra > 0
        ? pickL({ es: `${metros} m y ${cmExtra} cm`, eu: `${metros} m eta ${cmExtra} cm`, ca: `${metros} m i ${cmExtra} cm`, gl: `${metros} m e ${cmExtra} cm` }, loc)
        : `${metros} m`;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        totalCm,
        [metros * 10 + cmExtra, totalCm + 100, Math.max(50, totalCm - 50)],
        (v) => `${v} cm`
      );
      return buildMaestroChallenge(
        'med_long_m_cm_c1',
        `long_c1_mcm_${totalCm}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿Cuántos centímetros mide una mesa de ${expr}?`,
              eu: `Zenbat zentimetro neurtzen du ${expr}-ko mahai batek?`,
              ca: `Quants centímetres mesura una taula de ${expr}?`,
              gl: `Cantos centímetros mide unha mesa de ${expr}?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: `1 m = 100 cm → ${metros * 100} cm${cmExtra > 0 ? ` + ${cmExtra} cm` : ''} = ${totalCm} cm.`,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: expr,
          valDer: `${totalCm} cm`,
          etiqueta: pickL({ es: '1 m = 100 cm', eu: '1 m = 100 cm', ca: '1 m = 100 cm', gl: '1 m = 100 cm' }, loc),
        }
      );
    }

    const metrosExactos = randInt(2, 7);
    const totalCm = metrosExactos * 100;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      metrosExactos,
      [metrosExactos * 10, metrosExactos + 2, Math.max(1, metrosExactos - 1)],
      (v) => `${v} m`
    );
    return buildMaestroChallenge(
      'med_long_cm_m_c1',
      `long_c1_cmm_${totalCm}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántos metros enteros mide una cuerda de ${totalCm} cm?`,
            eu: `Zenbat metro oso neurtzen du ${totalCm} cm-ko soka batek?`,
            ca: `Quants metres sencers mesura una corda de ${totalCm} cm?`,
            gl: `Cantos metros enteiros mide unha corda de ${totalCm} cm?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: `Cada 100 cm son 1 metro → ${totalCm} cm = ${metrosExactos} m.`,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${totalCm} cm`,
        valDer: `${metrosExactos} m`,
        etiqueta: pickL({ es: '100 cm = 1 m', eu: '100 cm = 1 m', ca: '100 cm = 1 m', gl: '100 cm = 1 m' }, loc),
      }
    );
  }

  if (magnitud === 'masa') {
    const mode = salt % 3;
    if (mode === 0) {
      const kg = randInt(1, 5) + pickOne([0.25, 0.5, 0.75, 0.2, 0.4, 0.8]);
      const gramos = Math.round(kg * 1000);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        gramos,
        [Math.round(kg * 100), Math.round(kg * 10) * 100 + 50, gramos + 500, Math.max(100, gramos - 500)],
        (v) => `${formatEsNumber(v)} g`
      );
      const exp = `1 kg = 1.000 g → ${formatEsDecimal(kg, 2)} kg × 1.000 = ${formatEsNumber(gramos)} g.`;
      return buildMaestroChallenge(
        'med_masa_kg_g',
        `masa_kg_g_${gramos}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿Cuántos gramos equivalen a ${formatEsDecimal(kg, 2)} kg?`,
              eu: `Zenbat gramo dira ${formatEsDecimal(kg, 2)} kg?`,
              ca: `Quants grams equivalen a ${formatEsDecimal(kg, 2)} kg?`,
              gl: `Cantos gramos equivalen a ${formatEsDecimal(kg, 2)} kg?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsDecimal(kg, 2)} kg`,
          valDer: `${formatEsNumber(gramos)} g`,
          etiqueta: pickL(
            {
              es: 'Equivalencia de Masa (× 1.000)',
              eu: 'Masa-baliokidetasuna (× 1.000)',
              ca: 'Equivalència de Massa (× 1.000)',
              gl: 'Equivalencia de Masa (× 1.000)',
            },
            loc
          ),
        }
      );
    }
    if (mode === 1) {
      const gramos = randInt(12, 58) * 100 + pickOne([0, 50]);
      const kg = gramos / 1000;
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        `${formatEsDecimal(kg, 2)} kg`,
        [`${formatEsDecimal(kg * 10, 1)} kg`, `${formatEsDecimal(kg / 10, 3)} kg`, `${formatEsNumber(gramos)} kg`],
        4
      );
      const exp = `${formatEsNumber(gramos)} g ÷ 1.000 = ${formatEsDecimal(kg, 2)} kg.`;
      return buildMaestroChallenge(
        'med_masa_g_kg',
        `masa_g_kg_${gramos}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `Si una cesta pesa ${formatEsNumber(gramos)} gramos, ¿cuántos kilogramos son?`,
              eu: `Saski batek ${formatEsNumber(gramos)} gramo pisatzen badu, zenbat kilogramo dira?`,
              ca: `Si una cistella pesa ${formatEsNumber(gramos)} grams, quants quilograms són?`,
              gl: `Se unha cesta pesa ${formatEsNumber(gramos)} gramos, cantos quilogramos son?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsNumber(gramos)} g`,
          valDer: `${formatEsDecimal(kg, 2)} kg`,
          etiqueta: pickL(
            {
              es: 'Conversión g → kg (÷ 1.000)',
              eu: 'Bihurketa g → kg (÷ 1.000)',
              ca: 'Conversió g → kg (÷ 1.000)',
              gl: 'Conversión g → kg (÷ 1.000)',
            },
            loc
          ),
        }
      );
    }
    const usado = pickOne([250, 350, 400, 450, 550, 600, 750, 800, 850]);
    const falta = 1000 - usado;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      falta,
      [falta + 100, Math.max(50, falta - 100), falta + 50],
      (v) => `${v} g`
    );
    const exp = pickL(
      {
        es: `1 kg son 1.000 g. 1.000 − ${usado} = ${falta} g.`,
        eu: `1 kg = 1.000 g. 1.000 − ${usado} = ${falta} g.`,
        ca: `1 kg són 1.000 g. 1.000 − ${usado} = ${falta} g.`,
        gl: `1 kg son 1.000 g. 1.000 − ${usado} = ${falta} g.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'med_masa_comp',
      `masa_comp_${usado}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántos gramos faltan a ${usado} g para completar 1 kilogramo?`,
            eu: `Zenbat gramo falta zaizkio ${usado} g-ri kilogramo 1 osatzeko?`,
            ca: `Quants grams falten a ${usado} g per completar 1 quilogram?`,
            gl: `Cantos gramos faltan a ${usado} g para completar 1 quilogramo?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `1.000 g − ${usado} g`,
        valDer: `${falta} g`,
        etiqueta: pickL(
          {
            es: '1 kg = 1.000 g',
            eu: '1 kg = 1.000 g',
            ca: '1 kg = 1.000 g',
            gl: '1 kg = 1.000 g',
          },
          loc
        ),
      }
    );
  }

  if (magnitud === 'capacidad') {
    const mode = salt % 2;
    if (mode === 0) {
      const litros = randInt(1, 5) + pickOne([0.25, 0.5, 0.75]);
      const ml = Math.round(litros * 1000);
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ml,
        [Math.round(litros * 100), ml + 250, Math.max(100, ml - 250), ml + 1000],
        (v) => `${formatEsNumber(v)} mL`
      );
      const exp = `1 L = 1.000 mL → ${formatEsDecimal(litros, 2)} L = ${formatEsNumber(ml)} mL.`;
      return buildMaestroChallenge(
        'med_cap_l_ml',
        `cap_l_ml_${ml}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `¿Cuántos mililitros caben en ${formatEsDecimal(litros, 2)} litros?`,
              eu: `Zenbat mililitro kabitzen dira ${formatEsDecimal(litros, 2)} litrotan?`,
              ca: `Quants mil·lilitres caben en ${formatEsDecimal(litros, 2)} litres?`,
              gl: `Cantos mililitros caben en ${formatEsDecimal(litros, 2)} litros?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsDecimal(litros, 2)} L`,
          valDer: `${formatEsNumber(ml)} mL`,
          etiqueta: pickL(
            {
              es: 'Equivalencia de Capacidad (× 1.000)',
              eu: 'Edukiera-baliokidetasuna (× 1.000)',
              ca: 'Equivalència de Capacitat (× 1.000)',
              gl: 'Equivalencia de Capacidade (× 1.000)',
            },
            loc
          ),
        }
      );
    }
    const envase = pickOne([200, 250, 500]);
    const litrosObj = randInt(1, 3);
    const totalEnvases = (litrosObj * 1000) / envase;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      totalEnvases,
      [totalEnvases + 2, Math.max(1, totalEnvases - 2), totalEnvases * 2],
      (v) =>
        loc === 'eu'
          ? formatBasqueNoun(v, 'edalontzi')
          : `${v} ${loc === 'ca' ? 'gots' : 'vasos'}`
    );
    const vasosWord = loc === 'eu' ? formatBasqueNoun(totalEnvases, 'edalontzi') : `${totalEnvases} ${loc === 'ca' ? 'gots' : 'vasos'}`;
    const exp = `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL; ${formatEsNumber(litrosObj * 1000)} ÷ ${envase} = ${vasosWord}.`;
    const literWordEsGl = litrosObj === 1 ? 'litro' : 'litros';
    const literWordCa = litrosObj === 1 ? 'litre' : 'litres';
    return buildMaestroChallenge(
      'med_cap_env',
      `cap_env_${litrosObj}_${envase}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántos vasos de ${envase} mL se llenan con ${litrosObj} ${literWordEsGl}?`,
            eu: `${envase} mL-ko zenbat edalontzi betetzen dira ${formatBasqueNoun(litrosObj, 'litro')}rekin?`,
            ca: `Quants gots de ${envase} mL s’omplen amb ${litrosObj} ${literWordCa}?`,
            gl: `Cantos vasos de ${envase} mL se enchen con ${litrosObj} ${literWordEsGl}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${formatEsNumber(litrosObj * 1000)} mL ÷ ${envase} mL`,
        valDer: `${totalEnvases}`,
        etiqueta: pickL(
          {
            es: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`,
            eu: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`,
            ca: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`,
            gl: `${litrosObj} L = ${formatEsNumber(litrosObj * 1000)} mL`,
          },
          loc
        ),
      }
    );
  }

  // magnitud === 'longitud'
  const useKm = cap?.unidadPrincipal === 'km';
  if (useKm) {
    const km = randInt(1, 6);
    const mExtra = pickOne([150, 250, 400, 500, 750, 800]);
    const totalM = km * 1000 + mExtra;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      totalM,
      [km * 100 + mExtra, totalM + 1000, Math.max(100, totalM - 500)],
      (v) => `${formatEsNumber(v)} m`
    );
    const exp = `${km} km = ${formatEsNumber(km * 1000)} m; + ${mExtra} m = ${formatEsNumber(totalM)} m.`;
    return buildMaestroChallenge(
      'med_long_km',
      `long_km_${totalM}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuántos metros equivalen a ${km} km y ${mExtra} m?`,
            eu: `Zenbat metro dira ${km} km eta ${mExtra} m?`,
            ca: `Quants metres equivalen a ${km} km i ${mExtra} m?`,
            gl: `Cantos metros equivalen a ${km} km e ${mExtra} m?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${km} km + ${mExtra} m`,
        valDer: `${formatEsNumber(totalM)} m`,
        etiqueta: pickL(
          {
            es: 'Equivalencia de Longitud (km ↔ m)',
            eu: 'Luzera-baliokidetasuna (km ↔ m)',
            ca: 'Equivalència de Longitud (km ↔ m)',
            gl: 'Equivalencia de Lonxitude (km ↔ m)',
          },
          loc
        ),
      }
    );
  }

  const mode = salt % 2;
  if (mode === 0) {
    const metros = randInt(1, 5);
    const cmExtra = pickOne([5, 8, 15, 25, 35, 45, 50, 65, 75, 85, 90]);
    const totalCm = metros * 100 + cmExtra;
    const metrosDec = formatEsDecimal(totalCm / 100, 2);
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      totalCm,
      [metros * 10 + cmExtra, totalCm + 100, Math.max(20, totalCm - 10)],
      (v) => `${formatEsNumber(v)} cm`
    );
    const exp = pickL(
      {
        es: `${metrosDec} m son ${metros} m (${metros * 100} cm) + ${cmExtra} cm = ${totalCm} cm.`,
        eu: `${metrosDec} m = ${metros} m (${metros * 100} cm) + ${cmExtra} cm = ${totalCm} cm.`,
        ca: `${metrosDec} m són ${metros} m (${metros * 100} cm) + ${cmExtra} cm = ${totalCm} cm.`,
        gl: `${metrosDec} m son ${metros} m (${metros * 100} cm) + ${cmExtra} cm = ${totalCm} cm.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'med_long_m_cm',
      `long_m_cm_${totalCm}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Una mesa o puerta mide ${metrosDec} m. ¿Cuántos centímetros mide?`,
            eu: `Mahai edo ate batek ${metrosDec} m neurtzen du. Zenbat zentimetro neurtzen du?`,
            ca: `Una taula o porta mesura ${metrosDec} m. Quants centímetres mesura?`,
            gl: `Unha mesa ou porta mide ${metrosDec} m. Cantos centímetros mide?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${metrosDec} m`,
        valDer: `${totalCm} cm`,
        etiqueta: pickL(
          {
            es: 'Equivalencia de Longitud (1 m = 100 cm)',
            eu: 'Luzera-baliokidetasuna (1 m = 100 cm)',
            ca: 'Equivalència de Longitud (1 m = 100 cm)',
            gl: 'Equivalencia de Lonxitude (1 m = 100 cm)',
          },
          loc
        ),
      }
    );
  }

  const totalCm = randInt(12, 48) * 10 + pickOne([0, 5]);
  const metrosStr = `${formatEsDecimal(totalCm / 100, 2)} m`;
  const { opciones, correctaIndex } = buildUniqueStringOptions(
    metrosStr,
    [`${formatEsDecimal(totalCm / 10, 1)} m`, `${formatEsDecimal(totalCm / 1000, 3)} m`, `${totalCm} m`],
    4
  );
  const exp = `${totalCm} cm ÷ 100 = ${metrosStr}.`;
  return buildMaestroChallenge(
    'med_long_cm_m',
    `long_cm_m_${totalCm}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `¿Cuántos metros mide una cinta de ${totalCm} cm?`,
          eu: `Zenbat metro neurtzen du ${totalCm} cm-ko zinta batek?`,
          ca: `Quants metres mesura una cinta de ${totalCm} cm?`,
          gl: `Cantos metros mide unha cinta de ${totalCm} cm?`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'unidades',
    },
    {
      kind: 'medida_equivalencia',
      valIzq: `${totalCm} cm`,
      valDer: metrosStr,
      etiqueta: pickL(
        {
          es: 'Conversión cm → m (÷ 100)',
          eu: 'Bihurketa cm → m (÷ 100)',
          ca: 'Conversió cm → m (÷ 100)',
          gl: 'Conversión cm → m (÷ 100)',
        },
        loc
      ),
    }
  );
}

function genGeometria(mision: MaestroNumeroMision, salt: number): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const g = getMathGlossary(loc);
  const cap = mision.capsulaCpa.topic === 'geometria' ? mision.capsulaCpa : null;
  const unit = cap?.unidad || 'cm';
  const isLower = getMaestroGradeNum(mision.curso) <= 2;
  const onlyPerim = isLower || (cap?.enfocarPerimetroSolo ?? false);
  const maxL = cap?.maxLado || 9;

  const base = randInt(3, maxL);
  const altura = randInt(2, maxL);
  const area = base * altura;
  const perimetro = 2 * (base + altura);
  const mode = onlyPerim ? (salt % 2 === 0 ? 1 : 2) : salt % 3;

  if (mode === 0 && !onlyPerim) {
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      area,
      [perimetro, base + altura, area + base, Math.max(2, area - altura)],
      (v) => `${v} ${unit}²`
    );
    const exp = pickL(
      {
        es: `${g.geometriaMedida.area} = ${base} × ${altura} = ${area} ${unit}² (cuadritos interiores).`,
        eu: `${g.geometriaMedida.area} = ${base} × ${altura} = ${area} ${unit}² (barruko laukiak).`,
        ca: `${g.geometriaMedida.area} = ${base} × ${altura} = ${area} ${unit}² (quadrets interiors).`,
        gl: `${g.geometriaMedida.area} = ${base} × ${altura} = ${area} ${unit}² (cadriños interiores).`,
      },
      loc
    );
    return buildMaestroChallenge(
      'geo_area',
      `geo_area_${base}_${altura}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Un rectángulo mide ${base} ${unit} de base y ${altura} ${unit} de altura. ¿Cuál es su área?`,
            eu: `Laukizuzen batek ${base} ${unit}-ko oinarria eta ${altura} ${unit}-ko altuera ditu. Zein da bere azalera?`,
            ca: `Un rectangle mesura ${base} ${unit} de base i ${altura} ${unit} d’altura. Quina és la seva àrea?`,
            gl: `Un rectángulo mide ${base} ${unit} de base e ${altura} ${unit} de altura. Cal é a súa área?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      { kind: 'geometria_grid', base, altura, unidad: unit }
    );
  }

  if (mode === 1) {
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      perimetro,
      [area, base + altura, perimetro + 2, Math.max(4, perimetro - 4)],
      (v) => `${v} ${unit}`
    );
    const exp = pickL(
      {
        es: `${g.geometriaMedida.perimetro} = ${base} + ${altura} + ${base} + ${altura} = ${perimetro} ${unit} (borde exterior).`,
        eu: `${g.geometriaMedida.perimetro} = ${base} + ${altura} + ${base} + ${altura} = ${perimetro} ${unit} (kanpoko ertza).`,
        ca: `${g.geometriaMedida.perimetro} = ${base} + ${altura} + ${base} + ${altura} = ${perimetro} ${unit} (vora exterior).`,
        gl: `${g.geometriaMedida.perimetro} = ${base} + ${altura} + ${base} + ${altura} = ${perimetro} ${unit} (bordo exterior).`,
      },
      loc
    );
    return buildMaestroChallenge(
      'geo_perim',
      `geo_perim_${base}_${altura}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `¿Cuál es el perímetro exterior de un rectángulo de ${base} ${unit} de base y ${altura} ${unit} de altura?`,
            eu: `Zein da ${base} ${unit}-ko oinarria eta ${altura} ${unit}-ko altuera dituen laukizuzen baten kanpoko perimetroa?`,
            ca: `Quin és el perímetre exterior d’un rectangle de ${base} ${unit} de base i ${altura} ${unit} d’altura?`,
            gl: `Cal é o perímetro exterior dun rectángulo de ${base} ${unit} de base e ${altura} ${unit} de altura?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      { kind: 'geometria_grid', base, altura, unidad: unit, esPerimetro: true }
    );
  }

  const useAreaMissing = !onlyPerim && salt % 2 === 0;
  if (useAreaMissing) {
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      altura,
      [area - base, Math.max(1, Math.round(area / 2)), altura + 2],
      (v) => `${v} ${unit}`
    );
    const exp = pickL(
      {
        es: `Como Área = base × altura, entonces ${area} ÷ ${base} = ${altura} ${unit}.`,
        eu: `Azalera = oinarria × altuera denez, ${area} ÷ ${base} = ${altura} ${unit}.`,
        ca: `Com que Àrea = base × altura, llavors ${area} ÷ ${base} = ${altura} ${unit}.`,
        gl: `Como Área = base × altura, entón ${area} ÷ ${base} = ${altura} ${unit}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'geo_lado_area',
      `geo_la_${base}_${altura}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Un rectángulo tiene ${area} ${unit}² de área y ${base} ${unit} de base. ¿Cuánto mide su altura?`,
            eu: `Laukizuzen batek ${area} ${unit}²-ko azalera eta ${base} ${unit}-ko oinarria ditu. Zenbat neurtzen du bere altuerak?`,
            ca: `Un rectangle té ${area} ${unit}² d’àrea i ${base} ${unit} de base. Quant mesura la seva altura?`,
            gl: `Un rectángulo ten ${area} ${unit}² de área e ${base} ${unit} de base. Canto mide a súa altura?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      { kind: 'geometria_grid', base, altura, unidad: unit }
    );
  }

  const { opciones, correctaIndex } = buildUniqueNumericOptions(
    base,
    [perimetro - altura, perimetro, base + 2],
    (v) => `${v} ${unit}`
  );
  const exp = isLower
    ? pickL(
        {
          es: `2 lados de ${altura} ${unit} suman ${altura} + ${altura} = ${2 * altura} ${unit}; quedan ${2 * base} ${unit} para los otros 2 lados iguales → ${base} + ${base} = ${2 * base} ${unit}.`,
          eu: `${altura} ${unit}-ko 2 aldek ${altura} + ${altura} = ${2 * altura} ${unit} batzen dute; beste 2 alde berdinetarako ${2 * base} ${unit} geratzen dira → ${base} + ${base} = ${2 * base} ${unit}.`,
          ca: `2 costats de ${altura} ${unit} sumen ${altura} + ${altura} = ${2 * altura} ${unit}; queden ${2 * base} ${unit} per als altres 2 costats iguals → ${base} + ${base} = ${2 * base} ${unit}.`,
          gl: `2 lados de ${altura} ${unit} suman ${altura} + ${altura} = ${2 * altura} ${unit}; quedan ${2 * base} ${unit} para os outros 2 lados iguais → ${base} + ${base} = ${2 * base} ${unit}.`,
        },
        loc
      )
    : pickL(
        {
          es: `Semiperímetro = ${perimetro} ÷ 2 = ${base + altura} ${unit}; ${base + altura} − ${altura} = ${base} ${unit}.`,
          eu: `Perimetro erdia = ${perimetro} ÷ 2 = ${base + altura} ${unit}; ${base + altura} − ${altura} = ${base} ${unit}.`,
          ca: `Semiperímetre = ${perimetro} ÷ 2 = ${base + altura} ${unit}; ${base + altura} − ${altura} = ${base} ${unit}.`,
          gl: `Semiperímetro = ${perimetro} ÷ 2 = ${base + altura} ${unit}; ${base + altura} − ${altura} = ${base} ${unit}.`,
        },
        loc
      );
  return buildMaestroChallenge(
    'geo_lado_perim',
    `geo_lp_${base}_${altura}`,
    {
      id: nextInstanceId('mr'),
      enunciado: pickL(
        {
          es: `Si un rectángulo tiene ${perimetro} ${unit} de perímetro y ${altura} ${unit} de altura, ¿cuánto mide su base?`,
          eu: `Laukizuzen batek ${perimetro} ${unit}-ko perimetroa eta ${altura} ${unit}-ko altuera baditu, zenbat neurtzen du bere oinarriak?`,
          ca: `Si un rectangle té ${perimetro} ${unit} de perímetre i ${altura} ${unit} d’altura, quant mesura la seva base?`,
          gl: `Se un rectángulo ten ${perimetro} ${unit} de perímetro e ${altura} ${unit} de altura, canto mide a súa base?`,
        },
        loc
      ),
      opciones,
      correctaIndex,
      explicacion: exp,
      errorSiFalla: 'unidades',
    },
    { kind: 'geometria_grid', base, altura, unidad: unit, esPerimetro: true }
  );
}

function genNumeracionLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  if (level === 1) {
    const c = mision.capsulaCpa.topic === 'numeracion' && mision.capsulaCpa.maxCentenas > 0 ? randInt(1, 5) : 0;
    const d = randInt(1, 8);
    const u = randInt(1, 6);
    const num = c * 100 + d * 10 + u;
    const expr = [c > 0 ? `${c * 100}` : '', `${d * 10}`, `${u}`].filter(Boolean).join(' + ');
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      num,
      [num + 10, Math.max(10, num - 10), num + 1],
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `${expr} = ${formatEsNumber(num)} en bloques Base 10.`,
        eu: `${expr} = ${formatEsNumber(num)} 10 oinarriko blokeetan.`,
        ca: `${expr} = ${formatEsNumber(num)} en blocs Base 10.`,
        gl: `${expr} = ${formatEsNumber(num)} en bloques Base 10.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l1_num_basica',
      `l1_num_${num}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Coloca los bloques y elige: ¿qué número se forma con ${expr}?`,
            eu: `Jarri blokeak eta aukeratu: zer zenbaki osatzen da ${expr} batuketarekin?`,
            ca: `Col·loca els blocs i tria: quin nombre es forma amb ${expr}?`,
            gl: `Coloca os bloques e elixe: que número se forma con ${expr}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      {
        kind: 'numeracion',
        numero: num,
        label: pickL(
          {
            es: 'Apoyo Base 10 activo',
            eu: '10 oinarriko laguntza aktibo',
            ca: 'Suport Base 10 actiu',
            gl: 'Apoio Base 10 activo',
          },
          loc
        ),
      },
      1
    );
  }

  if (level === 3) {
    const maxUmAllowed =
      mision.capsulaCpa.topic === 'numeracion' ? mision.capsulaCpa.maxMillares : 0;
    const um = maxUmAllowed > 0 ? randInt(1, Math.min(8, maxUmAllowed)) : 0;
    const c = randInt(1, 9);
    const d = randInt(1, 9);
    const u = randInt(1, 9);
    const num = um * 1000 + c * 100 + d * 10 + u;
    const missing = um > 0 ? c * 100 : d * 10;
    const resto = num - missing;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      missing,
      [missing / 10, missing * 10, missing + 100, d * 10 + u].filter((x) => Number.isInteger(x) && x > 0),
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `Inverso: ${formatEsNumber(num)} − ${formatEsNumber(resto)} = ${formatEsNumber(missing)}.`,
        eu: `Alderantzizkoa: ${formatEsNumber(num)} − ${formatEsNumber(resto)} = ${formatEsNumber(missing)}.`,
        ca: `Invers: ${formatEsNumber(num)} − ${formatEsNumber(resto)} = ${formatEsNumber(missing)}.`,
        gl: `Inverso: ${formatEsNumber(num)} − ${formatEsNumber(resto)} = ${formatEsNumber(missing)}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l3_num_inv',
      `l3_num_${num}_${missing}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Reto inverso: ¿qué valor posicional falta en ${formatEsNumber(resto)} + ? = ${formatEsNumber(num)}?`,
            eu: `Alderantzizko erronka: zer leku-balio falta da ${formatEsNumber(resto)} + ? = ${formatEsNumber(num)} berdintzan?`,
            ca: `Repte invers: quin valor posicional falta a ${formatEsNumber(resto)} + ? = ${formatEsNumber(num)}?`,
            gl: `Reto inverso: que valor posicional falta en ${formatEsNumber(resto)} + ? = ${formatEsNumber(num)}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'valor_posicional',
      },
      {
        kind: 'numeracion',
        numero: num,
        label: pickL(
          {
            es: 'Descomposición inversa',
            eu: 'Alderantzizko deskonposizioa',
            ca: 'Descomposició inversa',
            gl: 'Descomposición inversa',
          },
          loc
        ),
      },
      3
    );
  }

  return { ...genNumeracion(mision, salt), scaffoldingLevel: 2 };
}

function genCalculoLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'calculo' ? mision.capsulaCpa : null;
  const isResta = cap?.operacionTipo === 'resta';

  if (level === 1) {
    const ini = randInt(2, 8) * 10;
    const salto = randInt(1, 4) * 10;
    const safeIni = isResta ? Math.max(ini, salto + 20) : ini;
    const ans = isResta ? safeIni - salto : safeIni + salto;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(ans, [ans + 10, Math.max(0, ans - 10), ans + 20]);
    const exp = pickL(
      {
        es: `Saltos limpios de 10 en 10: ${safeIni} ${isResta ? '−' : '+'} ${salto} = ${ans}.`,
        eu: `10eko jauzi garbiak: ${safeIni} ${isResta ? '−' : '+'} ${salto} = ${ans}.`,
        ca: `Salts nets de 10 en 10: ${safeIni} ${isResta ? '−' : '+'} ${salto} = ${ans}.`,
        gl: `Saltos limpos de 10 en 10: ${safeIni} ${isResta ? '−' : '+'} ${salto} = ${ans}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l1_calc_limpio',
      `l1_calc_${isResta ? 'r' : 's'}_${safeIni}_${salto}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Con apoyo en la recta numérica: ${safeIni} ${isResta ? '−' : '+'} ${salto} =`,
            eu: `Zenbaki-zuzenaren laguntzarekin: ${safeIni} ${isResta ? '−' : '+'} ${salto} =`,
            ca: `Amb suport a la recta numèrica: ${safeIni} ${isResta ? '−' : '+'} ${salto} =`,
            gl: `Con apoio na recta numérica: ${safeIni} ${isResta ? '−' : '+'} ${salto} =`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'canjes',
      },
      { kind: 'recta_salto', inicio: safeIni, salto, op: isResta ? 'resta' : 'suma' },
      1
    );
  }

  if (level === 3) {
    const ini = randInt(cap?.inicioMin || 120, Math.max(cap?.inicioMax || 600, 200));
    const salto = randInt(24, 96);
    const safeIni = isResta ? Math.max(ini, salto + 45) : ini;
    const fin = isResta ? safeIni - salto : safeIni + salto;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      salto,
      [salto + 10, Math.max(2, salto - 10), salto + 2],
      (v) => formatEsNumber(v)
    );
    const exp = pickL(
      {
        es: `Salto inverso: la distancia entre ${formatEsNumber(safeIni)} y ${formatEsNumber(fin)} es ${salto}.`,
        eu: `Alderantzizko jauzia: ${formatEsNumber(safeIni)} eta ${formatEsNumber(fin)} arteko distantzia ${salto} da.`,
        ca: `Salt invers: la distància entre ${formatEsNumber(safeIni)} i ${formatEsNumber(fin)} és ${salto}.`,
        gl: `Salto inverso: a distancia entre ${formatEsNumber(safeIni)} e ${formatEsNumber(fin)} é ${salto}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l3_calc_inv',
      `l3_calc_${isResta ? 'r' : 's'}_${safeIni}_${salto}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Pregunta inversa: ¿qué salto falta en ${formatEsNumber(safeIni)} ${isResta ? '−' : '+'} ? = ${formatEsNumber(fin)}?`,
            eu: `Alderantzizko galdera: zer jauzi falta da ${formatEsNumber(safeIni)} ${isResta ? '−' : '+'} ? = ${formatEsNumber(fin)} eragiketan?`,
            ca: `Pregunta inversa: quin salt falta a ${formatEsNumber(safeIni)} ${isResta ? '−' : '+'} ? = ${formatEsNumber(fin)}?`,
            gl: `Pregunta inversa: que salto falta en ${formatEsNumber(safeIni)} ${isResta ? '−' : '+'} ? = ${formatEsNumber(fin)}?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'canjes',
      },
      { kind: 'recta_salto', inicio: safeIni, salto, op: isResta ? 'resta' : 'suma', ocultar: 'salto' },
      3
    );
  }

  return { ...genCalculo(mision, salt), scaffoldingLevel: 2 };
}

function genFraccionesLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  if (level === 1) {
    const den = pickOne([2, 4]);
    const num = randInt(1, den - 1);
    const resto = den - num;
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      `${num}/${den}`,
      [`${den}/${num}`, `${resto === num ? num + 1 : resto}/${den}`, `${num}/10`],
      4
    );
    const exp = pickL(
      {
        es: `Hay ${num} partes pintadas de un total de ${den} partes iguales → ${num}/${den}.`,
        eu: `${den} zati berdinetatik ${formatBasqueNoun(num, 'zati')} daude margotuta → ${num}/${den}.`,
        ca: `Hi ha ${num} parts pintades d’un total de ${den} parts iguals → ${num}/${den}.`,
        gl: `Hai ${num} partes pintadas dun total de ${den} partes iguais → ${num}/${den}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l1_frac_basica',
      `l1_frac_${num}_${den}_${salt % 3}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Mira la barra dividida en ${den} partes iguales con ${num} coloreadas. ¿Qué fracción representa?`,
            eu: `Begiratu ${den} zati berdinetan banatutako barrari, ${formatBasqueNoun(num, 'zati')} margotuta dituena. Zer zatiki adierazten du?`,
            ca: `Mira la barra dividida en ${den} parts iguals amb ${num} acolorides. Quina fracció representa?`,
            gl: `Mira a barra dividida en ${den} partes iguais con ${num} coloreadas. Que fracción representa?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'estimacion',
      },
      {
        kind: 'fraccion',
        numerador: num,
        denominador: den,
        ocultarEtiquetas: true,
        etiqueta: pickL(
          {
            es: `Fracción: ? / ${den}`,
            eu: `Zatikia: ? / ${den}`,
            ca: `Fracció: ? / ${den}`,
            gl: `Fracción: ? / ${den}`,
          },
          loc
        ),
      },
      1
    );
  }

  if (level === 3) {
    const combos: [number, number, number][] = [
      [1, 4, 25],
      [3, 4, 75],
      [2, 5, 40],
      [3, 5, 60],
      [4, 5, 80],
      [3, 10, 30],
      [7, 10, 70],
    ];
    const [n, d, pct] = combos[(salt + randInt(0, combos.length - 1)) % combos.length];
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      `${n}/${d}`,
      [`${d - n}/${d}`, `${n}/100`, `${n}/${Math.max(2, d - 1)}`],
      4
    );
    const exp = pickL(
      {
        es: `${pct}% = ${pct}/100, que al simplificar equivale a ${n}/${d}.`,
        eu: `%${pct} = ${pct}/100 da, eta sinplifikatzean ${n}/${d} zatikiaren baliokidea da.`,
        ca: `${pct}% = ${pct}/100, que en simplificar equival a ${n}/${d}.`,
        gl: `${pct}% = ${pct}/100, que ao simplificar equivale a ${n}/${d}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l3_frac_inv',
      `l3_frac_${pct}_${n}_${d}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Pregunta inversa: ¿qué fracción irreducible equivale exactamente al ${pct}%?`,
            eu: `Alderantzizko galdera: zer zatiki laburtezinek du zehazki %${pct}eko balioa?`,
            ca: `Pregunta inversa: quina fracció irreductible equival exactament al ${pct}%?`,
            gl: `Pregunta inversa: que fracción irredutible equivale exactamente ao ${pct}%?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'estimacion',
      },
      {
        kind: 'cuadricula_100',
        cantidad: pct,
        modo: 'porcentaje',
        etiqueta: `${pct}% = ${pct} / 100 → ?`,
      },
      3
    );
  }

  return { ...genFracciones(mision, salt), scaffoldingLevel: 2 };
}

function genTiempoLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  if (level === 1) {
    const h = randInt(1, 11);
    const mins = pickOne([0, 15, 30]);
    const label = describeClockTime(h, mins, loc);
    const digital = formatTimeHHMM(h * 60 + mins);
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      digital,
      [formatTimeHHMM(h * 60 + ((mins + 15) % 60)), formatTimeHHMM(((h % 12) + 1) * 60 + mins), formatTimeHHMM(h * 60 + 45)],
      4
    );
    const exp = pickL(
      {
        es: `«${label}» se escribe ${digital} en formato digital.`,
        eu: `«${label}» formato digitalean ${digital} idazten da.`,
        ca: `«${label}» s’escriu ${digital} en format digital.`,
        gl: `«${label}» escríbese ${digital} en formato dixital.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l1_tiempo',
      `l1_t_${h}_${mins}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Observa la esfera: marca ${label}. ¿Qué hora digital corresponde?`,
            eu: `Behatu esferari: ${label} markatzen du. Zer ordu digital dagokio?`,
            ca: `Observa l’esfera: marca ${label}. Quina hora digital correspon?`,
            gl: `Observa a esfera: marca ${label}. Que hora dixital corresponde?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      { kind: 'reloj', hora: h, minuto: mins, textoHora: digital },
      1
    );
  }

  if (level === 3) {
    const hFin = randInt(12, 19);
    const mFin = pickOne([10, 20, 25, 35, 40, 50]);
    const dur = pickOne([35, 45, 55, 75, 85]);
    const endTotal = hFin * 60 + mFin;
    const startTotal = endTotal - dur;
    const ans = formatTimeHHMM(startTotal);
    const { opciones, correctaIndex } = buildUniqueStringOptions(
      ans,
      [formatTimeHHMM(startTotal - 15), formatTimeHHMM(startTotal + 15), formatTimeHHMM(endTotal + dur)],
      4
    );
    const exp = pickL(
      {
        es: `Cálculo hacia atrás: ${formatTimeHHMM(endTotal)} − ${dur} min = ${ans}.`,
        eu: `Atzerako kalkulua: ${formatTimeHHMM(endTotal)} − ${dur} min = ${ans}.`,
        ca: `Càlcul cap enrere: ${formatTimeHHMM(endTotal)} − ${dur} min = ${ans}.`,
        gl: `Cálculo cara atrás: ${formatTimeHHMM(endTotal)} − ${dur} min = ${ans}.`,
      },
      loc
    );
    return buildMaestroChallenge(
      'l3_tiempo_inv',
      `l3_t_${endTotal}_${dur}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Reto inverso: un viaje duró ${dur} minutos y terminó a las ${formatTimeHHMM(endTotal)}. ¿A qué hora empezó?`,
            eu: `Alderantzizko erronka: bidaia batek ${dur} minutu iraun zuen eta ${formatTimeHHMM(endTotal)}etan amaitu zen. Zer ordutan hasi zen?`,
            ca: `Repte invers: un viatge va durar ${dur} minuts i va acabar a les ${formatTimeHHMM(endTotal)}. A quina hora va començar?`,
            gl: `Reto inverso: unha viaxe durou ${dur} minutos e rematou ás ${formatTimeHHMM(endTotal)}. A que hora comezou?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'reloj',
        hora: ((Math.floor(endTotal / 60) - 1 + 12) % 12) + 1,
        minuto: endTotal % 60,
        textoHora: ans,
        etiquetaPista: `${formatTimeHHMM(endTotal)} − ${dur} min → ?`,
      },
      3
    );
  }

  return { ...genTiempo(mision, salt), scaffoldingLevel: 2 };
}

function genMedidaLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  const cap = mision.capsulaCpa.topic === 'longitud_masa_capacidad' ? mision.capsulaCpa : null;
  const magnitud = cap?.magnitud || 'masa';

  if (level === 1) {
    if (magnitud === 'masa') {
      const kg = randInt(1, 6);
      const gramos = kg * 1000;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(gramos, [kg * 100, kg * 10, gramos + 1000], (v) => `${formatEsNumber(v)} g`);
      const exp = `1 kg = 1.000 g → ${kg} kg = ${formatEsNumber(gramos)} g.`;
      return buildMaestroChallenge(
        'l1_masa',
        `l1_masa_${kg}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `En la balanza: ¿cuántos gramos pesan exactamente ${kg} kg?`,
              eu: `Balantzan: zenbat gramo pisatzen dute zehazki ${kg} kg-k?`,
              ca: `A la balança: quants grams pesen exactament ${kg} kg?`,
              gl: `Na balanza: cantos gramos pesan exactamente ${kg} kg?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${kg} kg`,
          valDer: `${formatEsNumber(gramos)} g`,
          etiqueta: pickL(
            { es: 'Apoyo: 1 kg = 1.000 g', eu: 'Laguntza: 1 kg = 1.000 g', ca: 'Suport: 1 kg = 1.000 g', gl: 'Apoio: 1 kg = 1.000 g' },
            loc
          ),
        },
        1
      );
    }
    if (magnitud === 'capacidad') {
      const l = randInt(1, 6);
      const ml = l * 1000;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(ml, [l * 100, l * 10, ml + 1000], (v) => `${formatEsNumber(v)} mL`);
      const exp = `1 L = 1.000 mL → ${l} L = ${formatEsNumber(ml)} mL.`;
      return buildMaestroChallenge(
        'l1_cap',
        `l1_cap_${l}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `En la probeta: ¿cuántos mililitros son ${l} litros exactos?`,
              eu: `Probetan: zenbat mililitro dira ${l} litro zehatz?`,
              ca: `A la proveta: quants mil·lilitres són ${l} litres exactes?`,
              gl: `Na probeta: cantos mililitros son ${l} litros exactos?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${l} L`,
          valDer: `${formatEsNumber(ml)} mL`,
          etiqueta: pickL(
            { es: 'Apoyo: 1 L = 1.000 mL', eu: 'Laguntza: 1 L = 1.000 mL', ca: 'Suport: 1 L = 1.000 mL', gl: 'Apoio: 1 L = 1.000 mL' },
            loc
          ),
        },
        1
      );
    }
    const m = randInt(1, 8);
    const cm = m * 100;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(cm, [m * 10, m * 1000, cm + 100], (v) => `${formatEsNumber(v)} cm`);
    const exp = `1 m = 100 cm → ${m} m = ${cm} cm.`;
    return buildMaestroChallenge(
      'l1_long',
      `l1_long_${m}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `En la cinta métrica: ¿cuántos centímetros son ${m} metros exactos?`,
            eu: `Zinta metrikoan: zenbat zentimetro dira ${m} metro zehatz?`,
            ca: `A la cinta mètrica: quants centímetres són ${m} metres exactes?`,
            gl: `Na cinta métrica: cantos centímetros son ${m} metros exactos?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${m} m`,
        valDer: `${cm} cm`,
        etiqueta: pickL(
          { es: 'Apoyo: 1 m = 100 cm', eu: 'Laguntza: 1 m = 100 cm', ca: 'Suport: 1 m = 100 cm', gl: 'Apoio: 1 m = 100 cm' },
          loc
        ),
      },
      1
    );
  }

  if (level === 3) {
    if (magnitud === 'masa') {
      const metaKg = randInt(2, 5);
      const bolsaG = pickOne([350, 450, 650, 750, 850]);
      const faltaG = metaKg * 1000 - bolsaG;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(faltaG, [metaKg * 100 - bolsaG, faltaG + 500, Math.max(100, faltaG - 100)], (v) => `${formatEsNumber(v)} g`);
      const exp = pickL(
        {
          es: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g. Faltan ${formatEsNumber(metaKg * 1000)} − ${bolsaG} = ${formatEsNumber(faltaG)} g.`,
          eu: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g. ${formatEsNumber(metaKg * 1000)} − ${bolsaG} = ${formatEsNumber(faltaG)} g falta dira.`,
          ca: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g. Falten ${formatEsNumber(metaKg * 1000)} − ${bolsaG} = ${formatEsNumber(faltaG)} g.`,
          gl: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g. Faltan ${formatEsNumber(metaKg * 1000)} − ${bolsaG} = ${formatEsNumber(faltaG)} g.`,
        },
        loc
      );
      return buildMaestroChallenge(
        'l3_masa_inv',
        `l3_masa_${metaKg}_${bolsaG}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `Reto inverso: si la balanza marca ${bolsaG} g, ¿cuántos gramos faltan para alcanzar exactamente ${metaKg} kg?`,
              eu: `Alderantzizko erronka: balantzak ${bolsaG} g markatzen badu, zenbat gramo falta dira zehazki ${metaKg} kg-ra iristeko?`,
              ca: `Repte invers: si la balança marca ${bolsaG} g, quants grams falten per arribar exactament a ${metaKg} kg?`,
              gl: `Reto inverso: se a balanza marca ${bolsaG} g, cantos gramos faltan para acadar exactamente ${metaKg} kg?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsNumber(metaKg * 1000)} g − ${bolsaG} g`,
          valDer: `${formatEsNumber(faltaG)} g`,
          etiqueta: pickL(
            { es: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g`, eu: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g`, ca: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g`, gl: `${metaKg} kg = ${formatEsNumber(metaKg * 1000)} g` },
            loc
          ),
        },
        3
      );
    }
    if (magnitud === 'capacidad') {
      const metaL = randInt(2, 4);
      const vertidoMl = pickOne([350, 450, 650, 750]);
      const faltaMl = metaL * 1000 - vertidoMl;
      const { opciones, correctaIndex } = buildUniqueNumericOptions(faltaMl, [faltaMl + 500, Math.max(100, faltaMl - 250), metaL * 100], (v) => `${formatEsNumber(v)} mL`);
      const exp = pickL(
        {
          es: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL. Faltan ${formatEsNumber(faltaMl)} mL.`,
          eu: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL. ${formatEsNumber(faltaMl)} mL falta dira.`,
          ca: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL. Falten ${formatEsNumber(faltaMl)} mL.`,
          gl: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL. Faltan ${formatEsNumber(faltaMl)} mL.`,
        },
        loc
      );
      return buildMaestroChallenge(
        'l3_cap_inv',
        `l3_cap_${metaL}_${vertidoMl}`,
        {
          id: nextInstanceId('mr'),
          enunciado: pickL(
            {
              es: `Reto inverso: una garrafa de ${metaL} L solo tiene ${vertidoMl} mL. ¿Cuántos mililitros faltan para llenarla?`,
              eu: `Alderantzizko erronka: ${metaL} L-ko bidoi batek ${vertidoMl} mL baino ez ditu. Zenbat mililitro falta dira betetzeko?`,
              ca: `Repte invers: una garrafa de ${metaL} L només té ${vertidoMl} mL. Quants mil·lilitres falten per omplir-la?`,
              gl: `Reto inverso: unha garrafa de ${metaL} L só ten ${vertidoMl} mL. Cantos mililitros faltan para enchela?`,
            },
            loc
          ),
          opciones,
          correctaIndex,
          explicacion: exp,
          errorSiFalla: 'unidades',
        },
        {
          kind: 'medida_equivalencia',
          valIzq: `${formatEsNumber(metaL * 1000)} mL − ${vertidoMl} mL`,
          valDer: `${formatEsNumber(faltaMl)} mL`,
          etiqueta: pickL(
            { es: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL`, eu: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL`, ca: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL`, gl: `${metaL} L = ${formatEsNumber(metaL * 1000)} mL` },
            loc
          ),
        },
        3
      );
    }
    const metaM = randInt(3, 6);
    const usadoCm = pickOne([125, 145, 175, 235]);
    const faltaCm = metaM * 100 - usadoCm;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(faltaCm, [faltaCm + 100, Math.max(20, faltaCm - 50), metaM * 100], (v) => `${v} cm`);
    const exp = `${metaM} m = ${metaM * 100} cm; ${metaM * 100} − ${usadoCm} = ${faltaCm} cm.`;
    return buildMaestroChallenge(
      'l3_long_inv',
      `l3_long_${metaM}_${usadoCm}`,
      {
        id: nextInstanceId('mr'),
        enunciado: pickL(
          {
            es: `Reto inverso: de una cuerda de ${metaM} m ya cortamos ${usadoCm} cm. ¿Cuántos centímetros quedan?`,
            eu: `Alderantzizko erronka: ${metaM} m-ko soka batetik ${usadoCm} cm moztu ditugu dagoeneko. Zenbat zentimetro geratzen dira?`,
            ca: `Repte invers: d’una corda de ${metaM} m ja n’hem tallat ${usadoCm} cm. Quants centímetres queden?`,
            gl: `Reto inverso: dunha corda de ${metaM} m xa cortamos ${usadoCm} cm. Cantos centímetros quedan?`,
          },
          loc
        ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      {
        kind: 'medida_equivalencia',
        valIzq: `${metaM * 100} cm − ${usadoCm} cm`,
        valDer: `${faltaCm} cm`,
        etiqueta: pickL(
          { es: `${metaM} m = ${metaM * 100} cm`, eu: `${metaM} m = ${metaM * 100} cm`, ca: `${metaM} m = ${metaM * 100} cm`, gl: `${metaM} m = ${metaM * 100} cm` },
          loc
        ),
      },
      3
    );
  }

  return { ...genMedidaPura(mision, salt), scaffoldingLevel: 2 };
}

function genGeometriaLevel(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel
): GeneratedChallenge<MaestroChallengePayload> {
  const loc = getActiveLocale();
  if (level === 1) {
    const cap = mision.capsulaCpa.topic === 'geometria' ? mision.capsulaCpa : null;
    const unit = cap?.unidad || 'cm';
    const isLower = getMaestroGradeNum(mision.curso) <= 2;
    const onlyPerim = isLower || (cap?.enfocarPerimetroSolo ?? false);
    const base = randInt(2, 5);
    const altura = randInt(2, 4);
    const val = onlyPerim ? 2 * (base + altura) : base * altura;
    const { opciones, correctaIndex } = buildUniqueNumericOptions(
      val,
      [val + 2, Math.max(2, val - 2), onlyPerim ? base * altura : 2 * (base + altura)],
      (v) => `${v} ${unit}${onlyPerim ? '' : '²'}`
    );
    const exp = onlyPerim
      ? pickL(
          {
            es: `Contamos los bordes: ${base} + ${altura} + ${base} + ${altura} = ${val} ${unit}.`,
            eu: `Ertzak zenbatzen ditugu: ${base} + ${altura} + ${base} + ${altura} = ${val} ${unit}.`,
            ca: `Comptem les vores: ${base} + ${altura} + ${base} + ${altura} = ${val} ${unit}.`,
            gl: `Contamos os bordos: ${base} + ${altura} + ${base} + ${altura} = ${val} ${unit}.`,
          },
          loc
        )
      : pickL(
          {
            es: `Contamos los cuadritos interiores: ${base} × ${altura} = ${val} ${unit}².`,
            eu: `Barruko laukitxoak zenbatzen ditugu: ${base} × ${altura} = ${val} ${unit}².`,
            ca: `Comptem els quadrets interiors: ${base} × ${altura} = ${val} ${unit}².`,
            gl: `Contamos os cadriños interiores: ${base} × ${altura} = ${val} ${unit}².`,
          },
          loc
        );
    return buildMaestroChallenge(
      'l1_geo',
      `l1_geo_${base}_${altura}_${onlyPerim ? 'p' : 'a'}`,
      {
        id: nextInstanceId('mr'),
        enunciado: onlyPerim
          ? pickL(
              {
                es: `Con ayuda de la cuadrícula (${base} ${unit} de base y ${altura} ${unit} de altura), calcula su perímetro:`,
                eu: `Sarearen laguntzarekin (${base} ${unit}-ko oinarria eta ${altura} ${unit}-ko altuera), kalkulatu bere perimetroa:`,
                ca: `Amb ajuda de la quadrícula (${base} ${unit} de base i ${altura} ${unit} d’altura), calcula’n el perímetre:`,
                gl: `Con axuda da cuadrícula (${base} ${unit} de base e ${altura} ${unit} de altura), calcula o seu perímetro:`,
              },
              loc
            )
          : pickL(
              {
                es: `Cuenta los cuadritos de este rectángulo de ${base} × ${altura} ${unit} para hallar el área:`,
                eu: `Zenbatu ${base} × ${altura} ${unit}-ko laukizuzen honen laukitxoak azalera aurkitzeko:`,
                ca: `Compta els quadrets d’aquest rectangle de ${base} × ${altura} ${unit} per trobar l’àrea:`,
                gl: `Conta os cadriños deste rectángulo de ${base} × ${altura} ${unit} para achar a área:`,
              },
              loc
            ),
        opciones,
        correctaIndex,
        explicacion: exp,
        errorSiFalla: 'unidades',
      },
      { kind: 'geometria_grid', base, altura, unidad: unit, esPerimetro: onlyPerim },
      1
    );
  }

  if (level === 3) {
    return { ...genGeometria(mision, 2), scaffoldingLevel: 3 };
  }

  return { ...genGeometria(mision, salt), scaffoldingLevel: 2 };
}

function generateByTopic(
  mision: MaestroNumeroMision,
  salt: number,
  level: ScaffoldingLevel = 2
): GeneratedChallenge<MaestroChallengePayload> {
  switch (mision.topic) {
    case 'numeracion':
      return genNumeracionLevel(mision, salt, level);
    case 'calculo':
      return genCalculoLevel(mision, salt, level);
    case 'fracciones':
      return genFraccionesLevel(mision, salt, level);
    case 'tiempo':
      return genTiempoLevel(mision, salt, level);
    case 'longitud_masa_capacidad':
      return genMedidaLevel(mision, salt, level);
    case 'geometria':
      return genGeometriaLevel(mision, salt, level);
  }
}

export function createMaestroChallengeGenerator(
  mision: MaestroNumeroMision
): ChallengeGenerator<MaestroChallengePayload> {
  const buildOverlayChallenge = (
    level: ScaffoldingLevel = 2,
    tag = '0'
  ): GeneratedChallenge<MaestroChallengePayload> | null => {
    const patch = mision.overlayPatch;
    if (!patch || (!patch.prompt && !patch.options)) return null;
    const baseReto = mision.retos[0];
    if (!baseReto) return null;
    const opts =
      patch.options && patch.options.length >= 2 ? [...patch.options] : [...baseReto.opciones];
    const cIdx =
      typeof patch.correctIndex === 'number' &&
      patch.correctIndex >= 0 &&
      patch.correctIndex < opts.length
        ? patch.correctIndex
        : baseReto.correctaIndex;
    const reto: MaestroReto = {
      ...baseReto,
      enunciado: patch.prompt || baseReto.enunciado,
      opciones: opts,
      correctaIndex: cIdx,
      explicacion: patch.explanation || baseReto.explicacion,
    };
    return buildMaestroChallenge(
      'maestro_teacher_overlay',
      `maestro_overlay_${mision.id}_${tag}`,
      reto,
      {
        kind: 'flash_patron',
        resumen: reto.explicacion,
        pista: patch.hint || undefined,
      },
      level
    );
  };

  const makeUnique = (
    saltStart: number,
    used: Set<string>,
    level: ScaffoldingLevel = 2
  ): GeneratedChallenge<MaestroChallengePayload> => {
    if (mision.overlayPatch?.isCustomNew) {
      const custom = buildOverlayChallenge(level, `custom_${nextInstanceId('co')}`);
      if (custom) return custom;
    }
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const ch = generateByTopic(mision, saltStart + attempt, level);
      if (!used.has(ch.signature)) {
        return { ...ch, scaffoldingLevel: level };
      }
    }
    const fallback = generateByTopic(mision, randInt(100, 999), level);
    return {
      ...fallback,
      scaffoldingLevel: level,
      signature: `${fallback.signature}_u${nextInstanceId('u')}`,
    };
  };

  return {
    generateSession(options: ChallengeGeneratorOptions) {
      const level = options.scaffoldingLevel ?? 2;
      const used = new Set<string>();
      const out: GeneratedChallenge<MaestroChallengePayload>[] = [];
      for (let i = 0; i < options.count; i += 1) {
        if (i === 0 && mision.overlayPatch) {
          const patched = buildOverlayChallenge(level, 'slot0');
          if (patched) {
            used.add(patched.signature);
            out.push(patched);
            continue;
          }
        }
        const ch = makeUnique(i + (options.seedOffset || 0), used, level);
        used.add(ch.signature);
        out.push(ch);
      }
      return out;
    },
    generateVariant(failedChallenge, usedSignatures, scaffoldingLevel) {
      const level = scaffoldingLevel ?? failedChallenge.scaffoldingLevel ?? 2;
      const used = new Set(usedSignatures);
      return makeUnique(randInt(1, 80), used, level);
    },
    generateForLevel({ scaffoldingLevel, slotIndex, usedSignatures }) {
      return makeUnique(slotIndex, new Set(usedSignatures), scaffoldingLevel);
    },
  };
}
