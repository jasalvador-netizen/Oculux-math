import {
  getGimnasioBaseStepCount,
  getGimnasioStep,
  PREREQUISITE_META,
  resolveCicloForCurso,
  resolveManipulativeForOperation,
  SUBTRACTION_TIER_RANGES,
  type CursoPrimaria,
  type GimnasioCustomMissionParams,
  type GimnasioManipulativeKind,
  type GimnasioPrerequisiteKey,
  type LocalizedGimnasioStep,
  type SubtractionDigitTier,
} from '../../data/math';
import { getActiveLocale, type SupportedLocale } from '../../i18n';
import {
  buildUniqueNumericOptions,
  buildUniqueStringOptions,
  formatEsDecimal,
  formatEsNumber,
  nextInstanceId,
  pickL,
  pickOne,
  randInt,
} from './sharedRandom';

export type GimnasioManipulativeSpec =
  | {
      kind: 'ten_frames';
      mode: 'count' | 'make10' | 'add20' | 'sub_cross' | 'double_near' | 'three_addends';
      a: number;
      b: number;
      c?: number;
      target?: number;
    }
  | {
      kind: 'tabla_100';
      mode: 'jumps' | 'decenas' | 'amigos_100';
      start: number;
      deltas: number[];
      target: number;
    }
  | {
      kind: 'base_10';
      mode: 'cdu_zeros' | 'add' | 'sub' | 'repeated_add';
      a: number;
      b: number;
      c?: number;
      groups?: number;
      perGroup?: number;
    }
  | {
      kind: 'tabla_pitagorica';
      mode: 'mult' | 'comm_x10' | 'div_inverse';
      a: number;
      b: number;
      factorPow10?: number;
    }
  | {
      kind: 'modelo_area';
      a: number;
      b: number;
      splitA: number[];
      splitB: number[];
      showVerticalBridge?: boolean;
      zerosInside?: boolean;
    }
  | {
      kind: 'division_cdu';
      mode: 'exact_b10' | 'with_rem' | 'proof' | 'two_digit_est' | 'two_digit_zero_q';
      dividend: number;
      divisor: number;
      quotient: number;
      remainder: number;
    }
  | {
      kind: 'tiras_fracciones';
      mode: 'proper' | 'quantity' | 'equiv' | 'same_den' | 'diff_den' | 'div_frac';
      n1: number;
      d1: number;
      n2?: number;
      d2?: number;
      op?: '+' | '-' | '÷';
      quantityTotal?: number;
    }
  | {
      kind: 'tabla_decimal';
      mode: 'tenths_line' | 'hundredths_table' | 'add_sub' | 'mult' | 'div_nat' | 'div_dec';
      a: number;
      b?: number;
      op?: '+' | '-' | '×' | '÷';
      dividendDecimals?: 0 | 1 | 2;
      divisorDecimals?: 0 | 1 | 2;
      scalePow10?: 1 | 10 | 100;
      roundTo?: 0 | 1 | 2;
    }
  | {
      kind: 'cuadricula_10x10';
      mode: 'frac_mult' | 'equiv_pct' | 'calc_pct' | 'power' | 'sqrt';
      n1?: number;
      d1?: number;
      n2?: number;
      d2?: number;
      pct?: number;
      baseAmount?: number;
      powerBase?: number;
      powerExp?: number;
      squareN?: number;
    }
  | {
      kind: 'jerarquia';
      expression: string;
      firstStepLabel: string;
      firstStepValue: number;
      secondStepLabel: string;
      finalValue: number;
      hasParens?: boolean;
      lines?: {
        id: string;
        ruleLabel: string;
        tokens: { text?: string; inputId?: string; expected?: number }[];
      }[];
    };

export interface GimnasioChallenge {
  id: string;
  curso: CursoPrimaria;
  ciclo: 1 | 2 | 3;
  escalon: number;
  stepTitle: string;
  competenciaLomloe: string;
  manipulativo: GimnasioManipulativeKind;
  isSpiralReview: boolean;
  isCustomMission?: boolean;
  prompt: string;
  hint: string;
  explanation: string;
  options: string[];
  correctIndex: number;
  answerText: string;
  signature: string;
  manipulativeSpec: GimnasioManipulativeSpec;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function formatFraction(n: number, d: number): string {
  return `${n}/${d}`;
}

function superscript(exp: number): string {
  if (exp === 2) return '²';
  if (exp === 3) return '³';
  if (exp === 4) return '⁴';
  return `^${exp}`;
}

function trimDecimalZero(val: number, maxDec = 2): string {
  const factor = Math.pow(10, maxDec);
  const rounded = Math.round(val * factor) / factor;
  if (Number.isInteger(rounded)) return formatEsNumber(rounded);
  const str = rounded.toFixed(maxDec).replace(/0+$/, '').replace(/\.$/, '');
  const [intPart, decPart] = str.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart ? `${formattedInt},${decPart}` : formattedInt;
}

function splitDecimalPlaces(val: number): number[] {
  const parts: number[] = [];
  const str = String(Math.floor(Math.abs(val)));
  for (let i = 0; i < str.length; i += 1) {
    const digit = Number(str[i]);
    const place = Math.pow(10, str.length - 1 - i);
    if (digit > 0) parts.push(digit * place);
  }
  return parts.length > 0 ? parts : [0];
}

function generateThreeAddends(
  tier: 'C' | 'DM' | 'CM'
): { a: number; b: number; c: number; ans: number } {
  if (tier === 'C') {
    // 3 cifras asegurando llevada real (incluyendo frecuentemente llevada de 2 en U o D)
    const a = randInt(148, 399);
    const b = randInt(137, 299);
    const c = randInt(128, Math.min(399, 999 - Math.max(a, b) + 120));
    return { a, b, c, ans: a + b + c };
  }
  if (tier === 'DM') {
    const a = randInt(1245, 29876);
    const b = randInt(1389, 28965);
    const c = randInt(1278, 25949);
    return { a, b, c, ans: a + b + c };
  }
  // CM (hasta 6 cifras manteniendo suma <= 999.999)
  const a = randInt(104568, 329876);
  const b = randInt(102489, 319654);
  const c = randInt(101379, Math.min(329999, 999999 - a - b));
  return { a, b, c, ans: a + b + c };
}

function generateTwoDigitMultPair(
  includeZeros: boolean
): { a: number; b: number; ans: number; hasZero: boolean } {
  if (includeZeros && randInt(0, 2) === 0) {
    const zeroEnd = randInt(0, 1) === 0;
    const a = zeroEnd
      ? randInt(2, 8) * 100 + randInt(2, 9) // ej. 509
      : randInt(124, 948);
    const b = zeroEnd
      ? randInt(2, 9) * 10 // ej. 80
      : randInt(2, 8) * 10 + randInt(1, 9);
    if (a * b <= 999999) {
      return { a, b, ans: a * b, hasZero: true };
    }
  }
  const a = randInt(124, 987);
  const b = randInt(12, 89);
  return { a, b, ans: a * b, hasZero: String(a).includes('0') || String(b).includes('0') };
}

function generateThreeDigitMultPair(): { a: number; b: number; ans: number; hasZero: boolean } {
  const zeroMid = randInt(0, 2) === 0;
  if (zeroMid) {
    const a = randInt(2, 6) * 100 + randInt(2, 9); // ej. 405
    const b = randInt(1, 4) * 100 + randInt(2, 9); // ej. 208
    if (a * b <= 999999) {
      return { a, b, ans: a * b, hasZero: true };
    }
  }
  const a = randInt(124, 785);
  const maxB = Math.min(489, Math.floor(999999 / a));
  const b = randInt(112, Math.max(125, maxB));
  return { a, b, ans: a * b, hasZero: String(a).includes('0') || String(b).includes('0') };
}

function buildOneChallenge(
  curso: CursoPrimaria,
  escalon: number,
  isSpiralReview: boolean,
  locale: SupportedLocale
): GimnasioChallenge {
  const stepMeta = getGimnasioStep(curso, escalon, locale);
  const ciclo = resolveCicloForCurso(curso);
  const id = nextInstanceId(`gim_${curso[0]}_s${escalon}`);

  const finalize = (
    prompt: string,
    explanation: string,
    options: string[],
    correctIndex: number,
    signature: string,
    manipulativeSpec: GimnasioManipulativeSpec,
    customHint?: string
  ): GimnasioChallenge => ({
    id,
    curso,
    ciclo,
    escalon,
    stepTitle: stepMeta.titulo,
    competenciaLomloe: stepMeta.competenciaLomloe,
    manipulativo: stepMeta.manipulativo,
    isSpiralReview,
    prompt,
    hint: customHint || stepMeta.pistaCpa,
    explanation,
    options,
    correctIndex,
    answerText: options[correctIndex] || '',
    signature,
    manipulativeSpec,
  });

  // =========================================================================
  // 1º PRIMARIA
  // =========================================================================
  if (curso === '1º Primaria') {
    switch (escalon) {
      case 1: {
        // Subitización y conteo hasta 10
        const total = randInt(3, 10);
        const top = Math.min(5, total);
        const bottom = total - top;
        const prompt = pickL(
          {
            es: `En un marco de 10 tienes ${top} puntos arriba y ${bottom} abajo. ¿Cuántos puntos hay?`,
            eu: `10eko marko batean ${top} puntu dituzu goian eta ${bottom} behean. Zenbat puntu daude?`,
            ca: `En un marc de 10 tens ${top} punts a dalt i ${bottom} a baix. Quants punts hi ha?`,
            gl: `Nun marco de 10 tes ${top} puntos arriba e ${bottom} abaixo. Cantos puntos hai?`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          total,
          [total + 1, total - 1, total + 2, 10 - total],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${top} + ${bottom} = ${total}`,
          opciones,
          correctaIndex,
          `g1s1_${total}`,
          { kind: 'ten_frames', mode: 'count', a: total, b: 0, target: total }
        );
      }
      case 2: {
        // Amigos del 10
        const a = randInt(1, 9);
        const b = 10 - a;
        const prompt = pickL(
          {
            es: `¿Qué amigo del 10 falta para completar el marco?  ${a} + ? = 10`,
            eu: `10aren zein lagun falta da markoa osatzeko?  ${a} + ? = 10`,
            ca: `Quin amic del 10 falta per completar el marc?  ${a} + ? = 10`,
            gl: `Que amigo do 10 falta para completar o marco?  ${a} + ? = 10`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          b,
          [b + 1, b - 1, a, 10 - b + 2],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} = 10`,
          opciones,
          correctaIndex,
          `g1s2_${a}`,
          { kind: 'ten_frames', mode: 'make10', a, b, target: 10 }
        );
      }
      case 3: {
        // Saltos en la Tabla del 100 (+1/-1, +10/-10)
        const row = randInt(2, 7); // tens 1..6 -> 11..70
        const col = randInt(2, 8); // units 2..8
        const start = (row - 1) * 10 + col;
        const d1 = pickOne([10, -10]);
        const d2 = pickOne([1, -1]);
        const target = start + d1 + d2;
        const d1Str = d1 > 0 ? `+${d1}` : `${d1}`;
        const d2Str = d2 > 0 ? `+${d2}` : `${d2}`;
        const prompt = pickL(
          {
            es: `En la tabla del 100 estás en el ${start}. Das un salto ${d1Str} y otro ${d2Str}. ¿Dónde caes?`,
            eu: `100eko taulan ${start} zenbakian zaude. ${d1Str} eta ${d2Str} jauziak egin dituzu. Non zaude?`,
            ca: `A la taula del 100 ets al ${start}. Fas un salt ${d1Str} i un altre ${d2Str}. On caus?`,
            gl: `Na táboa do 100 estás no ${start}. Das un salto ${d1Str} e outro ${d2Str}. Onde caes?`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          target,
          [start + d1 - d2, start - d1 + d2, target + 10, target - 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${start} ${d1Str} = ${start + d1}; ${start + d1} ${d2Str} = ${target}`,
          opciones,
          correctaIndex,
          `g1s3_${start}_${d1}_${d2}`,
          { kind: 'tabla_100', mode: 'jumps', start, deltas: [d1, d2], target }
        );
      }
      case 4: {
        // Suma sin llevada hasta 20
        const a = randInt(11, 16);
        const maxB = 19 - a;
        const b = randInt(2, Math.max(2, maxB));
        const ans = a + b;
        const prompt = pickL(
          {
            es: `Calcula la suma hasta 20:  ${a} + ${b}`,
            eu: `Kalkulatu 20ra arteko batuketa:  ${a} + ${b}`,
            ca: `Calcula la suma fins a 20:  ${a} + ${b}`,
            gl: `Calcula a suma ata 20:  ${a} + ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 1, ans - 1, ans + 2, ans - 10],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} = ${ans}`,
          opciones,
          correctaIndex,
          `g1s4_${a}_${b}`,
          { kind: 'ten_frames', mode: 'add20', a, b, target: ans }
        );
      }
      case 5: {
        // Resta sin llevada tachando en Ten-Frames
        const a = randInt(13, 19);
        const unitsA = a % 10;
        const b = randInt(2, Math.max(2, unitsA));
        const ans = a - b;
        const prompt = pickL(
          {
            es: `Tienes ${a} fichas y tachas ${b}. ¿Cuántas quedan?  ${a} − ${b}`,
            eu: `${a} fitxa dituzu eta ${b} tatxatzen dituzu. Zenbat geratzen dira?  ${a} − ${b}`,
            ca: `Tens ${a} fitxes i en ratlles ${b}. Quantes en queden?  ${a} − ${b}`,
            gl: `Tes ${a} fichas e tachas ${b}. Cantas quedan?  ${a} − ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 1, ans - 1, ans + 2, a + b],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} − ${b} = ${ans}`,
          opciones,
          correctaIndex,
          `g1s5_${a}_${b}`,
          { kind: 'ten_frames', mode: 'sub_cross', a, b, target: ans }
        );
      }
      case 6: {
        // Dobles y casi-dobles
        const base = randInt(3, 9);
        const isNear = randInt(0, 1) === 1;
        const a = base;
        const b = isNear ? base + 1 : base;
        const ans = a + b;
        const prompt = pickL(
          {
            es: `Usa los dobles para resolver rápido:  ${a} + ${b}`,
            eu: `Erabili bikoitzak azkar ebazteko:  ${a} + ${b}`,
            ca: `Fes servir els dobles per resoldre ràpid:  ${a} + ${b}`,
            gl: `Usa os dobres para resolver rápido:  ${a} + ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 1, ans - 1, base * 2 - 1, ans + 2],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          isNear ? `${base} + ${base} = ${base * 2}, más 1 = ${ans}` : `${base} + ${base} = ${ans}`,
          opciones,
          correctaIndex,
          `g1s6_${a}_${b}`,
          { kind: 'ten_frames', mode: 'double_near', a, b, target: ans }
        );
      }
      case 7: {
        // Suma de 3 sumandos buscando el 10
        const x = randInt(2, 8);
        const y = 10 - x;
        const z = randInt(2, 9);
        const nums = [x, z, y];
        const ans = 10 + z;
        const prompt = pickL(
          {
            es: `Busca los dos amigos del 10 y calcula:  ${nums[0]} + ${nums[1]} + ${nums[2]}`,
            eu: `Bilatu 10aren bi lagunak eta kalkulatu:  ${nums[0]} + ${nums[1]} + ${nums[2]}`,
            ca: `Busca els dos amics del 10 i calcula:  ${nums[0]} + ${nums[1]} + ${nums[2]}`,
            gl: `Busca os dous amigos do 10 e calcula:  ${nums[0]} + ${nums[1]} + ${nums[2]}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 1, ans - 1, ans + 2, 10 + x],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `(${x} + ${y}) + ${z} = 10 + ${z} = ${ans}`,
          opciones,
          correctaIndex,
          `g1s7_${x}_${z}`,
          { kind: 'ten_frames', mode: 'three_addends', a: x, b: y, c: z, target: ans }
        );
      }
      case 8:
      default: {
        // Suma y resta de decenas completas
        const isAdd = randInt(0, 1) === 0;
        const d1 = randInt(2, 7) * 10;
        const d2 = isAdd ? randInt(1, Math.floor((90 - d1) / 10)) * 10 : randInt(1, Math.floor((d1 - 10) / 10)) * 10;
        const ans = isAdd ? d1 + d2 : d1 - d2;
        const op = isAdd ? '+' : '−';
        const prompt = pickL(
          {
            es: `Calcula con decenas completas:  ${d1} ${op} ${d2}`,
            eu: `Kalkulatu hamarreko osoekin:  ${d1} ${op} ${d2}`,
            ca: `Calcula amb desenes completes:  ${d1} ${op} ${d2}`,
            gl: `Calcula con decenas completas:  ${d1} ${op} ${d2}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 20, Math.round(ans / 10)],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${d1} ${op} ${d2} = ${ans}`,
          opciones,
          correctaIndex,
          `g1s8_${d1}_${op}_${d2}`,
          {
            kind: 'tabla_100',
            mode: 'decenas',
            start: d1,
            deltas: [isAdd ? d2 : -d2],
            target: ans,
          }
        );
      }
    }
  }

  // =========================================================================
  // 2º PRIMARIA
  // =========================================================================
  if (curso === '2º Primaria') {
    switch (escalon) {
      case 1: {
        // Amigos del 100 (decenas completas)
        const a = randInt(1, 9) * 10;
        const b = 100 - a;
        const prompt = pickL(
          {
            es: `¿Qué decena completa falta para llegar a 100?  ${a} + ? = 100`,
            eu: `Zein hamarreko oso falta da 100era iristeko?  ${a} + ? = 100`,
            ca: `Quina desena completa falta per arribar a 100?  ${a} + ? = 100`,
            gl: `Que decena completa falta para chegar a 100?  ${a} + ? = 100`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          b,
          [b + 10, b - 10, a, 10 - b / 10],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} = 100`,
          opciones,
          correctaIndex,
          `g2s1_${a}`,
          { kind: 'tabla_100', mode: 'amigos_100', start: a, deltas: [b], target: 100 }
        );
      }
      case 2: {
        // Descomposición C-D-U y ceros intermedios
        const c = randInt(1, 8);
        const hasZeroTens = randInt(0, 2) !== 0; // mayor peso a ceros intermedios
        const d = hasZeroTens ? 0 : randInt(1, 9);
        const u = hasZeroTens ? randInt(1, 9) : 0;
        const num = c * 100 + d * 10 + u;
        const prompt = pickL(
          {
            es: `¿Qué número se forma con ${c} C, ${d} D y ${u} U?`,
            eu: `Zein zenbaki osatzen da ${c} E, ${d} H eta ${u} B-rekin?`,
            ca: `Quin nombre es forma amb ${c} C, ${d} D i ${u} U?`,
            gl: `Que número se forma con ${c} C, ${d} D e ${u} U?`,
          },
          locale
        );
        const swapDU = c * 100 + u * 10 + d;
        const noZero = Number(`${c}${u || d}`);
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          num,
          [swapDU, noZero, num + 10, num + 100],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${c} C (${c * 100}) + ${d} D (${d * 10}) + ${u} U = ${num}`,
          opciones,
          correctaIndex,
          `g2s2_${num}`,
          { kind: 'base_10', mode: 'cdu_zeros', a: num, b: 0 }
        );
      }
      case 3: {
        // Suma sin llevada (2 y 3 cifras)
        const twoDigits = randInt(0, 9) < 7;
        const c1 = twoDigits ? 0 : randInt(1, 5);
        const c2 = twoDigits ? 0 : randInt(1, 8 - c1);
        const d1 = randInt(1, 6);
        const d2 = randInt(1, (twoDigits ? 8 : 9) - d1);
        const u1 = randInt(1, 6);
        const u2 = randInt(1, 9 - u1);
        const a = c1 * 100 + d1 * 10 + u1;
        const b = c2 * 100 + d2 * 10 + u2;
        const ans = a + b;
        const prompt = pickL(
          {
            es: `Calcula la suma sin llevada:  ${a} + ${b}`,
            eu: `Kalkulatu bururakorik gabeko batuketa:  ${a} + ${b}`,
            ca: `Calcula la suma sense portar-ne:  ${a} + ${b}`,
            gl: `Calcula a suma sen levada:  ${a} + ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + (twoDigits ? 2 : 100), ans + 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} = ${ans}`,
          opciones,
          correctaIndex,
          `g2s3_${a}_${b}`,
          { kind: 'base_10', mode: 'add', a, b }
        );
      }
      case 4: {
        // Resta sin llevada (2 y 3 cifras)
        const twoDigits = randInt(0, 9) < 7;
        const c1 = twoDigits ? 0 : randInt(3, 8);
        const c2 = twoDigits ? 0 : randInt(1, c1 - 1);
        const d1 = randInt(3, 9);
        const d2 = randInt(1, twoDigits ? d1 - 1 : d1);
        const u1 = randInt(3, 9);
        const u2 = randInt(1, u1);
        const a = c1 * 100 + d1 * 10 + u1;
        const b = c2 * 100 + d2 * 10 + u2;
        const ans = a - b;
        const prompt = pickL(
          {
            es: `Calcula la resta sin llevada:  ${a} − ${b}`,
            eu: `Kalkulatu bururakorik gabeko kenketa:  ${a} − ${b}`,
            ca: `Calcula la resta sense portar-ne:  ${a} − ${b}`,
            gl: `Calcula a resta sen levada:  ${a} − ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + (twoDigits ? 2 : 100), ans - 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} − ${b} = ${ans}`,
          opciones,
          correctaIndex,
          `g2s4_${a}_${b}`,
          { kind: 'base_10', mode: 'sub', a, b }
        );
      }
      case 5: {
        // Suma con canje U -> D (2 y 3 cifras)
        const twoDigits = randInt(0, 9) < 7;
        const u1 = randInt(5, 9);
        const u2 = randInt(10 - u1, 9);
        const d1 = randInt(1, 5);
        const d2 = randInt(1, (twoDigits ? 7 : 8) - d1);
        const c1 = twoDigits ? 0 : randInt(1, 5);
        const c2 = twoDigits ? 0 : randInt(1, 8 - c1);
        const a = c1 * 100 + d1 * 10 + u1;
        const b = c2 * 100 + d2 * 10 + u2;
        const ans = a + b;
        const prompt = pickL(
          {
            es: `Suma canjeando 10 unidades por 1 decena:  ${a} + ${b}`,
            eu: `Batu 10 unitate hamarreko 1engatik trukatuz:  ${a} + ${b}`,
            ca: `Suma bescanviant 10 unitats per 1 desena:  ${a} + ${b}`,
            gl: `Suma trocando 10 unidades por 1 decena:  ${a} + ${b}`,
          },
          locale
        );
        const forgotCarry = ans - 10;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [forgotCarry, ans + 10, ans + 2, ans + 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${u1} + ${u2} = ${u1 + u2} (canjeas 10 U por 1 D). Total: ${ans}`,
          opciones,
          correctaIndex,
          `g2s5_${a}_${b}`,
          { kind: 'base_10', mode: 'add', a, b }
        );
      }
      case 6: {
        // Suma con doble canje (U -> D y D -> C)
        const u1 = randInt(5, 9);
        const u2 = randInt(10 - u1, 9);
        const d1 = randInt(4, 9);
        const d2 = randInt(Math.max(1, 9 - d1), 9); // d1 + d2 + 1 >= 10
        const c1 = randInt(1, 4);
        const c2 = randInt(1, 8 - c1);
        const a = c1 * 100 + d1 * 10 + u1;
        const b = c2 * 100 + d2 * 10 + u2;
        const ans = a + b;
        const prompt = pickL(
          {
            es: `Suma con doble canje (U→D y D→C):  ${a} + ${b}`,
            eu: `Truke bikoitzeko batuketa (B→H eta H→E):  ${a} + ${b}`,
            ca: `Suma amb doble bescanvi (U→D i D→C):  ${a} + ${b}`,
            gl: `Suma con dobre troco (U→D e D→C):  ${a} + ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans - 100, ans - 10, ans + 10, ans + 100],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} = ${ans} (canjeas en unidades y en decenas).`,
          opciones,
          correctaIndex,
          `g2s6_${a}_${b}`,
          { kind: 'base_10', mode: 'add', a, b }
        );
      }
      case 7: {
        // Resta con llevada D -> U (2 y 3 cifras)
        const twoDigits = randInt(0, 9) < 7;
        const u1 = randInt(1, 6);
        const u2 = randInt(u1 + 1, 9);
        const d1 = randInt(4, 9);
        const d2 = randInt(1, d1 - 1);
        const c1 = twoDigits ? 0 : randInt(3, 8);
        const c2 = twoDigits ? 0 : randInt(1, c1 - 1);
        const a = c1 * 100 + d1 * 10 + u1;
        const b = c2 * 100 + d2 * 10 + u2;
        const ans = a - b;
        const prompt = pickL(
          {
            es: `Resta abriendo 1 decena en 10 unidades:  ${a} − ${b}`,
            eu: `Kendu hamarreko 1 hamar unitatetan zabalduz:  ${a} − ${b}`,
            ca: `Resta obrint 1 desena en 10 unitats:  ${a} − ${b}`,
            gl: `Resta abrindo 1 decena en 10 unidades:  ${a} − ${b}`,
          },
          locale
        );
        const invertedUnits = (c1 - c2) * 100 + (d1 - d2) * 10 + (u2 - u1);
        const forgotBorrow = ans + 10;
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [invertedUnits, forgotBorrow, ans - 10, ans + 2],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `Abres 1 D en 10 U: (${u1 + 10}) − ${u2} = ${u1 + 10 - u2}. Resultado: ${ans}`,
          opciones,
          correctaIndex,
          `g2s7_${a}_${b}`,
          { kind: 'base_10', mode: 'sub', a, b }
        );
      }
      case 8:
      default: {
        // Grupos iguales (x2, x5, x10) ESTRICTAMENTE como suma repetida (sin símbolo ×)
        const perGroup = pickOne([2, 5, 10]);
        const groups = randInt(2, 6);
        const ans = groups * perGroup;
        const repeated = Array(groups).fill(perGroup).join(' + ');
        const prompt = pickL(
          {
            es: `Tienes ${groups} grupos iguales de ${perGroup}:  ${repeated} = ?`,
            eu: `${perGroup}eko ${groups} talde berdin dituzu:  ${repeated} = ?`,
            ca: `Tens ${groups} grups iguals de ${perGroup}:  ${repeated} = ?`,
            gl: `Tes ${groups} grupos iguais de ${perGroup}:  ${repeated} = ?`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + perGroup, Math.max(2, ans - perGroup), groups + perGroup, ans + 2],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${repeated} = ${ans}`,
          opciones,
          correctaIndex,
          `g2s8_${groups}g_${perGroup}`,
          { kind: 'base_10', mode: 'repeated_add', a: ans, b: 0, groups, perGroup }
        );
      }
    }
  }

  // =========================================================================
  // 3º PRIMARIA
  // =========================================================================
  if (curso === '3º Primaria') {
    switch (escalon) {
      case 1: {
        // Suma y resta con canje hasta 999
        const isAdd = randInt(0, 1) === 0;
        if (isAdd) {
          const u1 = randInt(5, 9);
          const u2 = randInt(10 - u1, 9);
          const d1 = randInt(4, 9);
          const d2 = randInt(Math.max(1, 9 - d1), 9);
          const c1 = randInt(1, 4);
          const c2 = randInt(1, 8 - c1);
          const a = c1 * 100 + d1 * 10 + u1;
          const b = c2 * 100 + d2 * 10 + u2;
          const ans = a + b;
          const prompt = pickL(
            {
              es: `Calcula con canjes hasta 999:  ${a} + ${b}`,
              eu: `Kalkulatu 999ra arteko trukaketarekin:  ${a} + ${b}`,
              ca: `Calcula amb bescanvis fins a 999:  ${a} + ${b}`,
              gl: `Calcula con trocos ata 999:  ${a} + ${b}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            ans,
            [ans - 10, ans - 100, ans + 10, ans + 100],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(prompt, `${a} + ${b} = ${ans}`, opciones, correctaIndex, `g3s1_a_${a}_${b}`, {
            kind: 'base_10',
            mode: 'add',
            a,
            b,
          });
        }
        const a = randInt(510, 960);
        const u1 = a % 10;
        const b = randInt(140, a - 120);
        const ans = a - b;
        const prompt = pickL(
          {
            es: `Calcula la resta con canje:  ${a} − ${b}`,
            eu: `Kalkulatu trukaketadun kenketa:  ${a} − ${b}`,
            ca: `Calcula la resta amb bescanvi:  ${a} − ${b}`,
            gl: `Calcula a resta con troco:  ${a} − ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 100, u1 === 0 ? ans + 9 : ans - 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(prompt, `${a} − ${b} = ${ans}`, opciones, correctaIndex, `g3s1_s_${a}_${b}`, {
          kind: 'base_10',
          mode: 'sub',
          a,
          b,
        });
      }
      case 2: {
        // Sumas de 3 sumandos con llevadas (3 cifras, ej. 245 + 138 + 429)
        const { a, b, c, ans } = generateThreeAddends('C');
        const prompt = pickL(
          {
            es: `Suma los 3 sumandos en columna:  ${a} + ${b} + ${c}`,
            eu: `Batu 3 batugaiak zutabean:  ${a} + ${b} + ${c}`,
            ca: `Suma els 3 sumands en columna:  ${a} + ${b} + ${c}`,
            gl: `Suma os 3 sumandos en columna:  ${a} + ${b} + ${c}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans - 10, ans + 10, ans - 100, ans + 100],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} + ${b} + ${c} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g3s2_add3_${a}_${b}_${c}`,
          { kind: 'base_10', mode: 'add', a, b, c }
        );
      }
      case 3: {
        // Tablas del 1 al 5
        const a = randInt(2, 5);
        const b = randInt(2, 9);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Encuentra el producto en la tabla pitagórica:  ${a} × ${b}`,
            eu: `Aurkitu biderkadura taula pitagorikoan:  ${a} × ${b}`,
            ca: `Troba el producte a la taula pitagòrica:  ${a} × ${b}`,
            gl: `Atopa o produto na táboa pitagórica:  ${a} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + a, Math.max(2, ans - a), ans + b, a + b],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(prompt, `${a} × ${b} = ${ans}`, opciones, correctaIndex, `g3s3_${a}_${b}`, {
          kind: 'tabla_pitagorica',
          mode: 'mult',
          a,
          b,
        });
      }
      case 4: {
        // Tablas del 6 al 10
        const a = randInt(6, 9);
        const b = randInt(3, 9);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Calcula usando simetría o descomposición desde ×5:  ${a} × ${b}`,
            eu: `Kalkulatu simetria edo ×5etik abiatuta:  ${a} × ${b}`,
            ca: `Calcula fent servir simetria o descomposició des de ×5:  ${a} × ${b}`,
            gl: `Calcula usando simetría ou descomposición desde ×5:  ${a} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + b, ans - b, ans + a, ans - 2],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `5 × ${b} + ${a - 5} × ${b} = ${5 * b} + ${(a - 5) * b} = ${ans}`,
          opciones,
          correctaIndex,
          `g3s4_${a}_${b}`,
          { kind: 'tabla_pitagorica', mode: 'mult', a, b }
        );
      }
      case 5: {
        // Conmutativa y multiplicación por 10/100
        const n = randInt(3, 45);
        const pow10 = pickOne([10, 100]);
        const ans = n * pow10;
        const prompt = pickL(
          {
            es: `Aplica el patrón de ceros (y la propiedad conmutativa):  ${pow10} × ${n}`,
            eu: `Aplikatu zeroen patroia (eta trukakortasuna):  ${pow10} × ${n}`,
            ca: `Aplica el patró de zeros (i la propietat commutativa):  ${pow10} × ${n}`,
            gl: `Aplica o patrón de ceros (e a propiedade conmutativa):  ${pow10} × ${n}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [n * (pow10 === 10 ? 100 : 10), n + pow10, ans * 10, Math.round(ans / 10)],
          (num) => formatEsNumber(num),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${pow10} × ${n} = ${n} × ${pow10} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g3s5_${n}_${pow10}`,
          { kind: 'tabla_pitagorica', mode: 'comm_x10', a: Math.min(9, n), b: 10, factorPow10: pow10 }
        );
      }
      case 6: {
        // Multiplicación por 1 cifra (Modelo de Área)
        const tens = randInt(1, 4) * 10;
        const units = randInt(2, 9);
        const a = tens + units;
        const b = randInt(3, 8);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Multiplica con el Modelo de Área (${tens} + ${units}) × ${b}:  ${a} × ${b}`,
            eu: `Biderkatu Eremu Ereduarekin (${tens} + ${units}) × ${b}:  ${a} × ${b}`,
            ca: `Multiplica amb el Model d’Àrea (${tens} + ${units}) × ${b}:  ${a} × ${b}`,
            gl: `Multiplica co Modelo de Área (${tens} + ${units}) × ${b}:  ${a} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [tens * b + units, ans + 10, ans - 10, (tens + units + 1) * b],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${tens} × ${b} = ${tens * b}; ${units} × ${b} = ${units * b}. Total: ${ans}`,
          opciones,
          correctaIndex,
          `g3s6_${a}_${b}`,
          { kind: 'modelo_area', a, b, splitA: [tens, units], splitB: [b] }
        );
      }
      case 7: {
        // Multiplicación por 1 cifra (algoritmo vertical)
        const a = randInt(114, 348);
        const b = randInt(2, 6);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Calcula el producto de 3 cifras por 1 cifra:  ${a} × ${b}`,
            eu: `Kalkulatu 3 zifrako bider 1 zifrako biderketa:  ${a} × ${b}`,
            ca: `Calcula el producte de 3 xifres per 1 xifra:  ${a} × ${b}`,
            gl: `Calcula o produto de 3 cifras por 1 cifra:  ${a} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 100, a * (b + 1)],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        const c = Math.floor(a / 100) * 100;
        const d = Math.floor((a % 100) / 10) * 10;
        const u = a % 10;
        return finalize(
          prompt,
          `${a} × ${b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g3s7_${a}_${b}`,
          { kind: 'modelo_area', a, b, splitA: [c, d, u].filter((x) => x > 0), splitB: [b], showVerticalBridge: true }
        );
      }
      case 8: {
        // Multiplicación por 2 cifras (Modelo de Área)
        const a = randInt(1, 3) * 10 + randInt(2, 7);
        const b = randInt(1, 2) * 10 + randInt(2, 6);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Resuelve por partes (Modelo de Área 2×2):  ${a} × ${b}`,
            eu: `Ebatzi zatika (2×2 Eremu Eredua):  ${a} × ${b}`,
            ca: `Resol per parts (Model d’Àrea 2×2):  ${a} × ${b}`,
            gl: `Resolve por partes (Modelo de Área 2×2):  ${a} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 20, ans - 20, ans + 100, (a - 1) * b],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${a} × ${b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g3s8_${a}_${b}`,
          {
            kind: 'modelo_area',
            a,
            b,
            splitA: [Math.floor(a / 10) * 10, a % 10],
            splitB: [Math.floor(b / 10) * 10, b % 10],
          }
        );
      }
      case 9:
      default: {
        // División por 1 cifra: mezcla tabla inversa y cajita exacta
        if (randInt(0, 1) === 0) {
          const d = randInt(3, 9);
          const c = randInt(3, 9);
          const D = d * c;
          const prompt = pickL(
            {
              es: `Piensa en la tabla del ${d}: si ${d} × ? = ${D}, ¿cuánto es ${D} ÷ ${d}?`,
              eu: `Pentsatu ${d}ren taulan: ${d} × ? = ${D} bada, zenbat da ${D} ÷ ${d}?`,
              ca: `Pensa en la taula del ${d}: si ${d} × ? = ${D}, quant és ${D} ÷ ${d}?`,
              gl: `Pensa na táboa do ${d}: se ${d} × ? = ${D}, canto é ${D} ÷ ${d}?`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            c,
            [c + 1, Math.max(1, c - 1), c + 2, d],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(
            prompt,
            `Como ${d} × ${c} = ${D}, entonces ${D} ÷ ${d} = ${c}`,
            opciones,
            correctaIndex,
            `g3s9_inv_${D}_${d}`,
            { kind: 'tabla_pitagorica', mode: 'div_inverse', a: d, b: c }
          );
        }
        const d = randInt(2, 7);
        const c = randInt(11, 32);
        const D = d * c;
        const prompt = pickL(
          {
            es: `Divide exactamente en la cajita:  ${D} ÷ ${d}`,
            eu: `Zatitu zehatz kutxan:  ${D} ÷ ${d}`,
            ca: `Divideix exactament a la caixeta:  ${D} ÷ ${d}`,
            gl: `Divide exactamente na caixiña:  ${D} ÷ ${d}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          c,
          [c + 1, Math.max(2, c - 1), c + 10, Math.max(2, c - 2)],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${D} ÷ ${d} = ${c} (exacta, resto 0)`,
          opciones,
          correctaIndex,
          `g3s9_box_${D}_${d}`,
          {
            kind: 'division_cdu',
            mode: 'exact_b10',
            dividend: D,
            divisor: d,
            quotient: c,
            remainder: 0,
          }
        );
      }
    }
  }

  // =========================================================================
  // 4º PRIMARIA (10 escalones en espiral)
  // =========================================================================
  if (curso === '4º Primaria') {
    switch (escalon) {
      case 1: {
        // Repaso: Sumas de 3 sumandos hasta DM
        const { a, b, c, ans } = generateThreeAddends('DM');
        const prompt = pickL(
          {
            es: `Suma los 3 sumandos hasta DM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            eu: `Batu 3 batugaiak HM arte:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            ca: `Suma els 3 sumands fins a DM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            gl: `Suma os 3 sumandos ata DM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans - 10, ans + 100, ans - 100, ans + 1000],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g4s1_add3_${a}_${b}_${c}`,
          { kind: 'base_10', mode: 'add', a, b, c }
        );
      }
      case 2: {
        // Repaso: Restas con llevadas y ceros intermedios hasta UM / DM
        const tier: SubtractionDigitTier = randInt(0, 1) === 0 ? 'UM' : 'DM';
        const pair = generateIntegerSubtractionPair({
          tier,
          requireCarries: true,
          preferIntermediateZeros: true,
        });
        const a = pair.a;
        const b = pair.b;
        const ans = a - b;
        const prompt = pickL(
          {
            es: `Resta con llevadas hasta ${tier}:  ${formatEsNumber(a)} − ${formatEsNumber(b)}`,
            eu: `Kendu bururakoekin ${tier} arte:  ${formatEsNumber(a)} − ${formatEsNumber(b)}`,
            ca: `Resta portant-ne fins a ${tier}:  ${formatEsNumber(a)} − ${formatEsNumber(b)}`,
            gl: `Resta con levadas ata ${tier}:  ${formatEsNumber(a)} − ${formatEsNumber(b)}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 100, ans + 1000],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} − ${formatEsNumber(b)} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g4s2_sub_${a}_${b}`,
          { kind: 'base_10', mode: 'sub', a, b }
        );
      }
      case 3: {
        // Repaso: División por 1 cifra (exacta y con resto)
        const exact = randInt(0, 1) === 0;
        const d = randInt(3, 9);
        const c = randInt(14, 92);
        const r = exact ? 0 : randInt(1, d - 1);
        const D = d * c + r;
        const restWord = pickL({ es: 'resto', eu: 'hondarra', ca: 'residu', gl: 'resto' }, locale);
        if (exact) {
          const prompt = pickL(
            {
              es: `Repaso · Divide por 1 cifra:  ${D} ÷ ${d}`,
              eu: `Errepasoa · Zatitu zifra batez:  ${D} ÷ ${d}`,
              ca: `Repàs · Divideix per 1 xifra:  ${D} ÷ ${d}`,
              gl: `Repaso · Divide por 1 cifra:  ${D} ÷ ${d}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            c,
            [c + 1, c - 1, c + 10, Math.max(2, c - 10)],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(prompt, `${D} ÷ ${d} = ${c}`, opciones, correctaIndex, `g4s3_e_${D}_${d}`, {
            kind: 'division_cdu',
            mode: 'exact_b10',
            dividend: D,
            divisor: d,
            quotient: c,
            remainder: 0,
          });
        }
        const fmt = (q: number, rem: number) => `${q} (${restWord} ${rem})`;
        const correctStr = fmt(c, r);
        const prompt = pickL(
          {
            es: `Repaso · Cociente y resto de:  ${D} ÷ ${d}`,
            eu: `Errepasoa · Zatidura eta hondarra:  ${D} ÷ ${d}`,
            ca: `Repàs · Quocient i residu de:  ${D} ÷ ${d}`,
            gl: `Repaso · Cociente e resto de:  ${D} ÷ ${d}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            fmt(c, r === 1 ? 2 : r - 1),
            fmt(c + 1, r),
            fmt(c - 1, Math.min(d - 1, r + 1)),
            fmt(c, 0),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `${d} × ${c} = ${d * c}; faltan ${r} para ${D}`,
          opciones,
          correctaIndex,
          `g4s3_r_${D}_${d}`,
          { kind: 'division_cdu', mode: 'with_rem', dividend: D, divisor: d, quotient: c, remainder: r }
        );
      }
      case 4: {
        // Repaso: Multiplicación por 1 cifra con ceros intermedios
        const c = randInt(2, 6);
        const u = randInt(3, 9);
        const a = c * 100 + u;
        const b = randInt(4, 9);
        const ans = a * b;
        const prompt = pickL(
          {
            es: `Multiplica cuidando el cero intermedio:  ${a} × ${b}`,
            eu: `Biderkatu tarteko zeroa zainduz:  ${a} × ${b}`,
            ca: `Multiplica cuidant el zero intermedi:  ${a} × ${b}`,
            gl: `Multiplica coidando o cero intermedio:  ${a} × ${b}`,
          },
          locale
        );
        const skipZero = Number(`${c * b}${u * b}`);
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [skipZero, ans + 10, ans - 10, ans + 100],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${c * 100} × ${b} + ${u} × ${b} = ${c * 100 * b} + ${u * b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g4s4_${a}_${b}`,
          { kind: 'modelo_area', a, b, splitA: [c * 100, 0, u], splitB: [b], zerosInside: true }
        );
      }
      case 5: {
        // Nuevo: Multiplicación por 2 cifras (algoritmo vertical, ej. 428 × 36, 509 × 80)
        const { a, b, ans } = generateTwoDigitMultPair(true);
        const prompt = pickL(
          {
            es: `Multiplica en columna por 2 cifras:  ${formatEsNumber(a)} × ${b}`,
            eu: `Biderkatu zutabean 2 zifraz:  ${formatEsNumber(a)} × ${b}`,
            ca: `Multiplica en columna per 2 xifres:  ${formatEsNumber(a)} × ${b}`,
            gl: `Multiplica en columna por 2 cifras:  ${formatEsNumber(a)} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 100, a * Math.max(1, b - 10)],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} × ${b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g4s5_m2_${a}_${b}`,
          {
            kind: 'modelo_area',
            a,
            b,
            splitA: splitDecimalPlaces(a),
            splitB: splitDecimalPlaces(b),
            showVerticalBridge: true,
          }
        );
      }
      case 6: {
        // Nuevo: División por 2 cifras (inicio: divisores sencillos)
        const d = pickOne([11, 12, 15, 20, 21, 25]);
        const c = randInt(4, 18);
        const D = d * c;
        const prompt = pickL(
          {
            es: `Iniciación · Divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
            eu: `Hasiera · Zatitu 2 zifraz:  ${formatEsNumber(D)} ÷ ${d}`,
            ca: `Iniciació · Divideix per 2 xifres:  ${formatEsNumber(D)} ÷ ${d}`,
            gl: `Iniciación · Divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          c,
          [c + 1, Math.max(1, c - 1), c + 2, c + 10],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(D)} ÷ ${d} = ${c}`,
          opciones,
          correctaIndex,
          `g4s6_d2_${D}_${d}`,
          {
            kind: 'division_cdu',
            mode: 'two_digit_est',
            dividend: D,
            divisor: d,
            quotient: c,
            remainder: 0,
          }
        );
      }
      case 7: {
        // Prueba de la división (D = d × c + r)
        const d = randInt(4, 9);
        const c = randInt(13, 42);
        const r = randInt(1, d - 1);
        const D = d * c + r;
        const prompt = pickL(
          {
            es: `En una división el divisor es ${d}, el cociente ${c} y el resto ${r}. ¿Cuál es el dividendo?`,
            eu: `Zatiketa batean zatitzailea ${d} da, zatidura ${c} eta hondarra ${r}. Zein da zatikizuna?`,
            ca: `En una divisió el divisor és ${d}, el quocient ${c} i el residu ${r}. Quin és el dividend?`,
            gl: `Nunha división o divisor é ${d}, o cociente ${c} e o resto ${r}. Cal é o dividendo?`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          D,
          [d * c, d * c - r, d * (c + r), D + d],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `D = ${d} × ${c} + ${r} = ${d * c} + ${r} = ${D}`,
          opciones,
          correctaIndex,
          `g4s7_${d}_${c}_${r}`,
          { kind: 'division_cdu', mode: 'proof', dividend: D, divisor: d, quotient: c, remainder: r }
        );
      }
      case 8: {
        // Fracciones propias en tiras y recta numérica
        const d = pickOne([3, 4, 5, 6, 8]);
        const n = randInt(1, d - 1);
        const rem = d - n;
        const prompt = pickL(
          {
            es: `Una tira está dividida en ${d} partes iguales y pintas ${n}. ¿Qué fracción queda sin pintar?`,
            eu: `Zinta bat ${d} zati berdinetan dago banatuta eta ${n} margotu dituzu. Zein zatiki geratzen da margotu gabe?`,
            ca: `Una tira està dividida en ${d} parts iguals i en pintes ${n}. Quina fracció queda sense pintar?`,
            gl: `Unha tira está dividida en ${d} partes iguais e pintas ${n}. Que fracción queda sen pintar?`,
          },
          locale
        );
        const correctStr = formatFraction(rem, d);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            formatFraction(n, d),
            formatFraction(Math.max(1, rem - 1), d),
            formatFraction(rem, d + 1),
            formatFraction(Math.min(d, rem + 1), d),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `${d}/${d} − ${n}/${d} = ${rem}/${d}`,
          opciones,
          correctaIndex,
          `g4s8_${n}_${d}`,
          { kind: 'tiras_fracciones', mode: 'proper', n1: n, d1: d }
        );
      }
      case 9: {
        // Fracción de una cantidad
        const d = pickOne([2, 3, 4, 5, 6]);
        const n = randInt(1, d - 1);
        const unitVal = randInt(3, 12);
        const total = d * unitVal;
        const ans = n * unitVal;
        const prompt = pickL(
          {
            es: `Calcula  ${n}/${d}  de  ${total}`,
            eu: `Kalkulatu  ${total}(e)n  ${n}/${d}`,
            ca: `Calcula  ${n}/${d}  de  ${total}`,
            gl: `Calcula  ${n}/${d}  de  ${total}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [unitVal, ans + unitVal, Math.max(1, ans - unitVal), total - ans + 2],
          (num) => String(num),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `Primero ${total} ÷ ${d} = ${unitVal}; luego ${unitVal} × ${n} = ${ans}`,
          opciones,
          correctaIndex,
          `g4s9_${n}_${d}_${total}`,
          { kind: 'tiras_fracciones', mode: 'quantity', n1: n, d1: d, quantityTotal: total }
        );
      }
      case 10:
      default: {
        // Decimales básicos: décimas y centésimas
        if (randInt(0, 1) === 0) {
          const aTenths = randInt(12, 48);
          const bTenths = randInt(4, 29);
          const a = aTenths / 10;
          const b = bTenths / 10;
          const ans = (aTenths + bTenths) / 10;
          const prompt = pickL(
            {
              es: `Suma con décimas (monedas de 10 céntimos):  ${formatEsDecimal(a, 1)} + ${formatEsDecimal(b, 1)}`,
              eu: `Batu hamarrenekoekin (10 zentimoko txanponak):  ${formatEsDecimal(a, 1)} + ${formatEsDecimal(b, 1)}`,
              ca: `Suma amb dècimes (monedes de 10 cèntims):  ${formatEsDecimal(a, 1)} + ${formatEsDecimal(b, 1)}`,
              gl: `Suma con décimas (moedas de 10 céntimos):  ${formatEsDecimal(a, 1)} + ${formatEsDecimal(b, 1)}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueStringOptions(
            formatEsDecimal(ans, 1),
            [
              formatEsDecimal(ans + 0.1, 1),
              formatEsDecimal(Math.max(0.1, ans - 1), 1),
              formatEsDecimal(ans + 1, 1),
              formatEsDecimal(ans - 0.2, 1),
            ],
            4,
            id
          );
          return finalize(
            prompt,
            `${formatEsDecimal(a, 1)} + ${formatEsDecimal(b, 1)} = ${formatEsDecimal(ans, 1)}`,
            opciones,
            correctaIndex,
            `g4s10_t_${aTenths}_${bTenths}`,
            { kind: 'tabla_decimal', mode: 'tenths_line', a, b, op: '+' }
          );
        }
        const u = randInt(1, 9);
        const zeroTenths = randInt(0, 1) === 0;
        const d = zeroTenths ? 0 : randInt(1, 9);
        const c = randInt(1, 9);
        const val = u + d * 0.1 + c * 0.01;
        const prompt = pickL(
          {
            es: `¿Qué número decimal forman ${u} U, ${d} décimas y ${c} centésimas?`,
            eu: `Zein zenbaki hamartar osatzen dute ${u} B, ${d} hamarren eta ${c} ehunenek?`,
            ca: `Quin nombre decimal formen ${u} U, ${d} dècimes i ${c} centèsimes?`,
            gl: `Que número decimal forman ${u} U, ${d} décimas e ${c} centésimas?`,
          },
          locale
        );
        const correctStr = formatEsDecimal(val, 2);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            formatEsDecimal(u + c * 0.1 + d * 0.01, 2),
            formatEsDecimal(u + c * 0.1, 1),
            formatEsDecimal(u + d * 0.1 + c * 0.01 + 0.1, 2),
            formatEsDecimal(u * 10 + d + c * 0.1, 1),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `${u} + ${formatEsDecimal(d * 0.1, 1)} + ${formatEsDecimal(c * 0.01, 2)} = ${correctStr}`,
          opciones,
          correctaIndex,
          `g4s10_h_${u}_${d}_${c}`,
          { kind: 'tabla_decimal', mode: 'hundredths_table', a: val }
        );
      }
    }
  }

  // =========================================================================
  // 5º PRIMARIA (10 escalones en espiral)
  // =========================================================================
  if (curso === '5º Primaria') {
    switch (escalon) {
      case 1: {
        // Repaso: Sumas de 3 sumandos hasta CM
        const { a, b, c, ans } = generateThreeAddends('CM');
        const prompt = pickL(
          {
            es: `Repaso · Suma 3 sumandos hasta CM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            eu: `Errepasoa · Batu 3 batugai EHM arte:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            ca: `Repàs · Suma 3 sumands fins a CM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
            gl: `Repaso · Suma 3 sumandos ata CM:  ${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 100, ans - 100, ans + 1000, ans - 1000],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} + ${formatEsNumber(b)} + ${formatEsNumber(c)} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g5s1_add3_${a}_${b}_${c}`,
          { kind: 'base_10', mode: 'add', a, b, c }
        );
      }
      case 2: {
        // Repaso: Multiplicación por 2 cifras (con ceros intermedios y finales)
        const { a, b, ans } = generateTwoDigitMultPair(true);
        const prompt = pickL(
          {
            es: `Repaso · Multiplica por 2 cifras:  ${formatEsNumber(a)} × ${b}`,
            eu: `Errepasoa · Biderkatu 2 zifraz:  ${formatEsNumber(a)} × ${b}`,
            ca: `Repàs · Multiplica per 2 xifres:  ${formatEsNumber(a)} × ${b}`,
            gl: `Repaso · Multiplica por 2 cifras:  ${formatEsNumber(a)} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 10, ans - 10, ans + 100, a * Math.max(1, b - 1)],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} × ${b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g5s2_m2_${a}_${b}`,
          {
            kind: 'modelo_area',
            a,
            b,
            splitA: splitDecimalPlaces(a),
            splitB: splitDecimalPlaces(b),
            showVerticalBridge: true,
          }
        );
      }
      case 3: {
        // Repaso: División por 1 y 2 cifras (estimación y ceros en cociente)
        const pickType = randInt(0, 2);
        if (pickType === 0) {
          // 1 cifra repaso
          const d = randInt(4, 9);
          const c = randInt(108, 325);
          const D = d * c;
          const prompt = pickL(
            {
              es: `Repaso · Divide por 1 cifra:  ${formatEsNumber(D)} ÷ ${d}`,
              eu: `Errepasoa · Zatitu zifra batez:  ${formatEsNumber(D)} ÷ ${d}`,
              ca: `Repàs · Divideix per 1 xifra:  ${formatEsNumber(D)} ÷ ${d}`,
              gl: `Repaso · Divide por 1 cifra:  ${formatEsNumber(D)} ÷ ${d}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            c,
            [c + 1, c - 1, c + 10, Math.max(2, c - 10)],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(prompt, `${formatEsNumber(D)} ÷ ${d} = ${c}`, opciones, correctaIndex, `g5s3_d1_${D}_${d}`, {
            kind: 'division_cdu',
            mode: 'exact_b10',
            dividend: D,
            divisor: d,
            quotient: c,
            remainder: 0,
          });
        }
        if (pickType === 1) {
          const d = pickOne([12, 14, 15, 21, 23, 24, 31, 32, 41, 42, 51]);
          const c = randInt(12, 34);
          const D = d * c;
          const prompt = pickL(
            {
              es: `Estima primero y divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
              eu: `Estimatu lehenengo eta zatitu 2 zifraz:  ${formatEsNumber(D)} ÷ ${d}`,
              ca: `Estima primer i divideix per 2 xifres:  ${formatEsNumber(D)} ÷ ${d}`,
              gl: `Estima primeiro e divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            c,
            [c + 1, c - 1, c + 10, c + 2],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(prompt, `${formatEsNumber(D)} ÷ ${d} = ${c}`, opciones, correctaIndex, `g5s3_d2_${D}_${d}`, {
            kind: 'division_cdu',
            mode: 'two_digit_est',
            dividend: D,
            divisor: d,
            quotient: c,
            remainder: 0,
          });
        }
        const d = pickOne([12, 14, 15, 18, 21, 24, 25]);
        const hundreds = randInt(1, 3);
        const units = randInt(2, 8);
        const c = hundreds * 100 + units;
        const D = d * c;
        const prompt = pickL(
          {
            es: `Divide con ceros en el cociente:  ${formatEsNumber(D)} ÷ ${d}`,
            eu: `Zatitu zatiduran zeroak dituela:  ${formatEsNumber(D)} ÷ ${d}`,
            ca: `Divideix amb zeros al quocient:  ${formatEsNumber(D)} ÷ ${d}`,
            gl: `Divide con ceros no cociente:  ${formatEsNumber(D)} ÷ ${d}`,
          },
          locale
        );
        const omittedZero = Number(`${hundreds}${units}`);
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          c,
          [omittedZero, c * 10, c + 10, c - 1],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(D)} ÷ ${d} = ${c} (al bajar la decena menor que ${d}, va 0 al cociente).`,
          opciones,
          correctaIndex,
          `g5s3_d2z_${D}_${d}`,
          { kind: 'division_cdu', mode: 'two_digit_zero_q', dividend: D, divisor: d, quotient: c, remainder: 0 }
        );
      }
      case 4: {
        // Nuevo: Multiplicación por 3 cifras hasta CM (ej. 342 × 125, 405 × 208)
        const { a, b, ans } = generateThreeDigitMultPair();
        const prompt = pickL(
          {
            es: `Multiplica por 3 cifras (3 filas parciales · y ··):  ${formatEsNumber(a)} × ${b}`,
            eu: `Biderkatu 3 zifraz (3 lerro partzial · eta ··):  ${formatEsNumber(a)} × ${b}`,
            ca: `Multiplica per 3 xifres (3 files parcials · i ··):  ${formatEsNumber(a)} × ${b}`,
            gl: `Multiplica por 3 cifras (3 filas parciais · e ··):  ${formatEsNumber(a)} × ${b}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + 100, ans - 100, ans + 1000, a * Math.max(100, b - 10)],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `${formatEsNumber(a)} × ${b} = ${formatEsNumber(ans)}`,
          opciones,
          correctaIndex,
          `g5s4_m3_${a}_${b}`,
          {
            kind: 'modelo_area',
            a,
            b,
            splitA: splitDecimalPlaces(a),
            splitB: splitDecimalPlaces(b),
            showVerticalBridge: true,
            zerosInside: String(a).includes('0') || String(b).includes('0'),
          }
        );
      }
      case 5: {
        // Suma y resta de decimales (alineando comas)
        const isAdd = randInt(0, 1) === 0;
        const a = randInt(12, 35) + randInt(2, 8) * 0.1;
        const b = randInt(2, 9) + randInt(15, 89) * 0.01;
        const rawAns = isAdd ? a + b : a - b;
        const ans = Math.round(rawAns * 100) / 100;
        const op = isAdd ? '+' : '−';
        const prompt = pickL(
          {
            es: `Alinea las comas y calcula:  ${formatEsDecimal(a, 1)} ${op} ${formatEsDecimal(b, 2)}`,
            eu: `Lerrokatu komak eta kalkulatu:  ${formatEsDecimal(a, 1)} ${op} ${formatEsDecimal(b, 2)}`,
            ca: `Alinea les comes i calcula:  ${formatEsDecimal(a, 1)} ${op} ${formatEsDecimal(b, 2)}`,
            gl: `Aliña as comas e calcula:  ${formatEsDecimal(a, 1)} ${op} ${formatEsDecimal(b, 2)}`,
          },
          locale
        );
        const correctStr = formatEsDecimal(ans, 2);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            formatEsDecimal(ans + 0.1, 2),
            formatEsDecimal(Math.max(0.1, ans - 0.1), 2),
            formatEsDecimal(ans + 1, 2),
            formatEsDecimal(Math.max(0.1, ans - 0.05), 2),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `Completa con 0 las centésimas de ${formatEsDecimal(a, 1)} → ${formatEsDecimal(a, 2)}. Resultado: ${correctStr}`,
          opciones,
          correctaIndex,
          `g5s5_${a}_${op}_${b}`,
          { kind: 'tabla_decimal', mode: 'add_sub', a, b, op: isAdd ? '+' : '-' }
        );
      }
      case 6: {
        // Multiplicación de decimales
        const aHundredths = randInt(12, 48) * 5;
        const a = aHundredths / 100;
        const b = randInt(2, 8);
        const ans = Math.round(a * b * 100) / 100;
        const prompt = pickL(
          {
            es: `Multiplica colocando bien la coma:  ${trimDecimalZero(a, 2)} × ${b}`,
            eu: `Biderkatu koma ondo jarriz:  ${trimDecimalZero(a, 2)} × ${b}`,
            ca: `Multiplica col·locant bé la coma:  ${trimDecimalZero(a, 2)} × ${b}`,
            gl: `Multiplica colocando ben a coma:  ${trimDecimalZero(a, 2)} × ${b}`,
          },
          locale
        );
        const correctStr = trimDecimalZero(ans, 2);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            trimDecimalZero(ans * 10, 2),
            trimDecimalZero(ans / 10, 3),
            trimDecimalZero(ans + 1, 2),
            trimDecimalZero(Math.max(0.2, ans - 0.5), 2),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `${trimDecimalZero(a, 2)} × ${b} = ${correctStr}`,
          opciones,
          correctaIndex,
          `g5s6_${a}_${b}`,
          { kind: 'tabla_decimal', mode: 'mult', a, b, op: '×' }
        );
      }
      case 7: {
        // Fracciones equivalentes
        const basePairs: [number, number][] = [
          [1, 2],
          [2, 3],
          [3, 4],
          [2, 5],
          [3, 5],
          [5, 6],
        ];
        const [n, d] = pickOne(basePairs);
        const k = randInt(2, 4);
        const bigN = n * k;
        const bigD = d * k;
        const simplifyMode = randInt(0, 1) === 0;
        const prompt = simplifyMode
          ? pickL(
              {
                es: `Simplifica a su fracción irreducible:  ${bigN}/${bigD}`,
                eu: `Sinplifikatu zatiki laburtezineraino:  ${bigN}/${bigD}`,
                ca: `Simplifica a la seva fracció irreductible:  ${bigN}/${bigD}`,
                gl: `Simplifica á súa fracción irredutible:  ${bigN}/${bigD}`,
              },
              locale
            )
          : pickL(
              {
                es: `¿Qué fracción equivalente a  ${n}/${d}  tiene denominador ${bigD}?`,
                eu: `Zein da  ${n}/${d}  zatikiaren baliokidea ${bigD} izendatzailearekin?`,
                ca: `Quina fracció equivalent a  ${n}/${d}  té denominador ${bigD}?`,
                gl: `Que fracción equivalente a  ${n}/${d}  ten denominador ${bigD}?`,
              },
              locale
            );
        const correctStr = simplifyMode ? formatFraction(n, d) : formatFraction(bigN, bigD);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          simplifyMode
            ? [
                formatFraction(n + 1, d + 1),
                formatFraction(n, d + 1),
                formatFraction(Math.max(1, n - 1), d),
                formatFraction(d, n),
              ]
            : [
                formatFraction(n + (k - 1), bigD),
                formatFraction(n, bigD),
                formatFraction(bigN + 1, bigD),
                formatFraction(bigN - 1, bigD),
              ],
          4,
          id
        );
        return finalize(
          prompt,
          simplifyMode
            ? `Dividiendo entre ${k}: ${bigN}/${bigD} = ${n}/${d}`
            : `Multiplicando por ${k}: ${n}/${d} = ${bigN}/${bigD}`,
          opciones,
          correctaIndex,
          `g5s7_${n}_${d}_${k}_${simplifyMode}`,
          { kind: 'tiras_fracciones', mode: 'equiv', n1: n, d1: d, n2: bigN, d2: bigD }
        );
      }
      case 8: {
        // Suma y resta de fracciones (igual denominador)
        const d = pickOne([5, 6, 7, 8, 9, 10]);
        const isAdd = randInt(0, 1) === 0;
        const n1 = isAdd ? randInt(1, d - 2) : randInt(3, d);
        const n2 = isAdd ? randInt(1, d - n1) : randInt(1, n1 - 1);
        const ansN = isAdd ? n1 + n2 : n1 - n2;
        const op = isAdd ? '+' : '−';
        const prompt = pickL(
          {
            es: `Calcula con el mismo denominador:  ${n1}/${d} ${op} ${n2}/${d}`,
            eu: `Kalkulatu izendatzaile berarekin:  ${n1}/${d} ${op} ${n2}/${d}`,
            ca: `Calcula amb el mateix denominador:  ${n1}/${d} ${op} ${n2}/${d}`,
            gl: `Calcula co mesmo denominador:  ${n1}/${d} ${op} ${n2}/${d}`,
          },
          locale
        );
        const correctStr = formatFraction(ansN, d);
        const { opciones, correctaIndex } = buildUniqueStringOptions(
          correctStr,
          [
            formatFraction(ansN, isAdd ? d * 2 : d + 1),
            formatFraction(ansN + 1, d),
            formatFraction(Math.max(1, ansN - 1), d),
            formatFraction(n1 + n2 + 1, d + 2),
          ],
          4,
          id
        );
        return finalize(
          prompt,
          `${n1}/${d} ${op} ${n2}/${d} = ${ansN}/${d}`,
          opciones,
          correctaIndex,
          `g5s8_${n1}_${op}_${n2}_${d}`,
          { kind: 'tiras_fracciones', mode: 'same_den', n1, d1: d, n2, d2: d, op: isAdd ? '+' : '-' }
        );
      }
      case 9: {
        // Suma y resta de fracciones (distinto denominador)
        const combos: [number, number][] = [
          [2, 4],
          [2, 6],
          [3, 6],
          [4, 8],
          [2, 3],
          [3, 4],
          [2, 5],
        ];
        const [d1, d2] = pickOne(combos);
        const common = lcm(d1, d2);
        const n1 = randInt(1, d1 - 1);
        const n2 = randInt(1, d2 - 1);
        const aScaled = n1 * (common / d1);
        const bScaled = n2 * (common / d2);
        const canSub = aScaled > bScaled;
        const isAdd = !canSub || randInt(0, 1) === 0;
        const resNum = isAdd ? aScaled + bScaled : aScaled - bScaled;
        const g = gcd(resNum, common);
        const simpN = resNum / g;
        const simpD = common / g;
        const op = isAdd ? '+' : '−';
        const prompt = pickL(
          {
            es: `Busca denominador común y calcula:  ${n1}/${d1} ${op} ${n2}/${d2}`,
            eu: `Bilatu izendatzaile komuna eta kalkulatu:  ${n1}/${d1} ${op} ${n2}/${d2}`,
            ca: `Busca denominador comú i calcula:  ${n1}/${d1} ${op} ${n2}/${d2}`,
            gl: `Busca denominador común e calcula:  ${n1}/${d1} ${op} ${n2}/${d2}`,
          },
          locale
        );
        const correctStr = formatFraction(simpN, simpD);
        const candidates = [
          formatFraction(isAdd ? n1 + n2 : Math.abs(n1 - n2) || 1, d1 + d2),
          formatFraction(simpN + 1, simpD),
          formatFraction(Math.max(1, simpN - 1), simpD + (simpN === 1 ? 1 : 0)),
          formatFraction(simpN + 1, common + 1),
          formatFraction(Math.max(1, resNum + 1), common),
        ].filter((f) => {
          const [fn, fd] = f.split('/').map(Number);
          return fn * simpD !== simpN * fd;
        });
        const { opciones, correctaIndex } = buildUniqueStringOptions(correctStr, candidates, 4, id);
        return finalize(
          prompt,
          `${aScaled}/${common} ${op} ${bScaled}/${common} = ${resNum}/${common} = ${correctStr}`,
          opciones,
          correctaIndex,
          `g5s9_${n1}_${d1}_${op}_${n2}_${d2}`,
          { kind: 'tiras_fracciones', mode: 'diff_den', n1, d1, n2, d2, op: isAdd ? '+' : '-' }
        );
      }
      case 10:
      default: {
        // Operaciones combinadas I (sin paréntesis y con paréntesis sencillos, +, −, ×, ÷)
        const pattern = randInt(0, 3);
        if (pattern === 0) {
          // Sin paréntesis con ×: ej. 12 + 4 × 5
          const a = randInt(5, 18);
          const b = randInt(2, 7);
          const c = randInt(3, 9);
          const prod = b * c;
          const ans = a + prod;
          const expr = `${a} + ${b} × ${c}`;
          const prompt = pickL(
            {
              es: `Aplica la jerarquía (primero ×):  ${expr}`,
              eu: `Aplikatu hierarkia (lehenik ×):  ${expr}`,
              ca: `Aplica la jerarquia (primer ×):  ${expr}`,
              gl: `Aplica a xerarquía (primeiro ×):  ${expr}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            ans,
            [(a + b) * c, ans + b, ans - b, a + b + c],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(
            prompt,
            `1.º ${b}×${c}=${prod}; 2.º ${a}+${prod}=${ans}`,
            opciones,
            correctaIndex,
            `g5s10_p0_${a}_${b}_${c}`,
            {
              kind: 'jerarquia',
              expression: expr,
              firstStepLabel: `${b} × ${c}`,
              firstStepValue: prod,
              secondStepLabel: `${a} + ${prod}`,
              finalValue: ans,
              hasParens: false,
              lines: [
                {
                  id: 'l1',
                  ruleLabel: '×',
                  tokens: [{ text: `${a} +` }, { inputId: 'jer_0', expected: prod }],
                },
                {
                  id: 'l2',
                  ruleLabel: '=',
                  tokens: [{ inputId: 'jer_final', expected: ans }],
                },
              ],
            }
          );
        }
        if (pattern === 1) {
          // Sin paréntesis con ÷: ej. 24 − 18 ÷ 3
          const d = randInt(2, 6);
          const q = randInt(2, 8);
          const divNum = d * q;
          const a = randInt(q + 6, q + 26);
          const ans = a - q;
          const expr = `${a} − ${divNum} ÷ ${d}`;
          const prompt = pickL(
            {
              es: `Aplica la jerarquía (primero ÷):  ${expr}`,
              eu: `Aplikatu hierarkia (lehenik ÷):  ${expr}`,
              ca: `Aplica la jerarquia (primer ÷):  ${expr}`,
              gl: `Aplica a xerarquía (primeiro ÷):  ${expr}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            ans,
            [Math.max(1, a - d), ans + q, ans + 2, Math.max(1, ans - 2)],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(
            prompt,
            `1.º ${divNum}÷${d}=${q}; 2.º ${a}−${q}=${ans}`,
            opciones,
            correctaIndex,
            `g5s10_p1_${a}_${divNum}_${d}`,
            {
              kind: 'jerarquia',
              expression: expr,
              firstStepLabel: `${divNum} ÷ ${d}`,
              firstStepValue: q,
              secondStepLabel: `${a} − ${q}`,
              finalValue: ans,
              hasParens: false,
              lines: [
                {
                  id: 'l1',
                  ruleLabel: '÷',
                  tokens: [{ text: `${a} −` }, { inputId: 'jer_0', expected: q }],
                },
                {
                  id: 'l2',
                  ruleLabel: '=',
                  tokens: [{ inputId: 'jer_final', expected: ans }],
                },
              ],
            }
          );
        }
        if (pattern === 2) {
          // Con paréntesis simple y ÷: ej. (18 − 6) ÷ 3 + 7
          const d = pickOne([2, 3, 4, 5]);
          const q = randInt(2, 7);
          const paren = d * q;
          const b = randInt(3, 9);
          const a = paren + b;
          const c = randInt(3, 12);
          const ans = q + c;
          const expr = `(${a} − ${b}) ÷ ${d} + ${c}`;
          const prompt = pickL(
            {
              es: `Resuelve paso a paso:  ${expr}`,
              eu: `Ebatzi urratsez urrats:  ${expr}`,
              ca: `Resol pas a pas:  ${expr}`,
              gl: `Resolve paso a paso:  ${expr}`,
            },
            locale
          );
          const { opciones, correctaIndex } = buildUniqueNumericOptions(
            ans,
            [paren + c, ans + d, Math.max(1, ans - 2), q + c + 1],
            (n) => String(n),
            4,
            false,
            id
          );
          return finalize(
            prompt,
            `1.º (${a}−${b})=${paren}; 2.º ${paren}÷${d}=${q}; 3.º ${q}+${c}=${ans}`,
            opciones,
            correctaIndex,
            `g5s10_p2_${a}_${b}_${d}_${c}`,
            {
              kind: 'jerarquia',
              expression: expr,
              firstStepLabel: `(${a} − ${b})`,
              firstStepValue: paren,
              secondStepLabel: `${paren} ÷ ${d} = ${q}`,
              finalValue: ans,
              hasParens: true,
              lines: [
                {
                  id: 'l1',
                  ruleLabel: '( )',
                  tokens: [{ inputId: 'jer_0', expected: paren }, { text: `÷ ${d} + ${c}` }],
                },
                {
                  id: 'l2',
                  ruleLabel: '÷',
                  tokens: [{ inputId: 'jer_1', expected: q }, { text: `+ ${c}` }],
                },
                {
                  id: 'l3',
                  ruleLabel: '=',
                  tokens: [{ inputId: 'jer_final', expected: ans }],
                },
              ],
            }
          );
        }
        // Con paréntesis simple y ×: ej. 6 + 4 × (9 − 5)
        const a = randInt(3, 12);
        const b = randInt(2, 6);
        const c = randInt(6, 12);
        const d = randInt(2, c - 2);
        const paren = c - d;
        const mult = b * paren;
        const ans = a + mult;
        const expr = `${a} + ${b} × (${c} − ${d})`;
        const prompt = pickL(
          {
            es: `Resuelve respetando la jerarquía:  ${expr}`,
            eu: `Ebatzi hierarkia errespetatuz:  ${expr}`,
            ca: `Resol respectant la jerarquia:  ${expr}`,
            gl: `Resolve respectando a xerarquía:  ${expr}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [(a + b) * paren, a + b * c - d, ans + b, Math.max(1, ans - b)],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `1.º (${c}−${d})=${paren}; 2.º ${b}×${paren}=${mult}; 3.º ${a}+${mult}=${ans}`,
          opciones,
          correctaIndex,
          `g5s10_p3_${a}_${b}_${c}_${d}`,
          {
            kind: 'jerarquia',
            expression: expr,
            firstStepLabel: `(${c} − ${d})`,
            firstStepValue: paren,
            secondStepLabel: `${b} × ${paren} = ${mult}`,
            finalValue: ans,
            hasParens: true,
            lines: [
              {
                id: 'l1',
                ruleLabel: '( )',
                tokens: [{ text: `${a} + ${b} ×` }, { inputId: 'jer_0', expected: paren }],
              },
              {
                id: 'l2',
                ruleLabel: '×',
                tokens: [{ text: `${a} +` }, { inputId: 'jer_1', expected: mult }],
              },
              {
                id: 'l3',
                ruleLabel: '=',
                tokens: [{ inputId: 'jer_final', expected: ans }],
              },
            ],
          }
        );
      }
    }
  }

  // =========================================================================
  // 6º PRIMARIA (10 escalones en espiral)
  // =========================================================================
  switch (escalon) {
    case 1: {
      // Repaso: Multiplicación por 2 y 3 cifras (hasta CM, con ceros intermedios)
      const is3Digit = randInt(0, 1) === 0;
      const { a, b, ans } = is3Digit ? generateThreeDigitMultPair() : generateTwoDigitMultPair(true);
      const prompt = pickL(
        {
          es: `Repaso · Multiplica en columna:  ${formatEsNumber(a)} × ${b}`,
          eu: `Errepasoa · Biderkatu zutabean:  ${formatEsNumber(a)} × ${b}`,
          ca: `Repàs · Multiplica en columna:  ${formatEsNumber(a)} × ${b}`,
          gl: `Repaso · Multiplica en columna:  ${formatEsNumber(a)} × ${b}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [ans + 100, ans - 100, ans + 10, Math.max(100, ans - 1000)],
        (n) => formatEsNumber(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `${formatEsNumber(a)} × ${b} = ${formatEsNumber(ans)}`,
        opciones,
        correctaIndex,
        `g6s1_m_${a}_${b}`,
        {
          kind: 'modelo_area',
          a,
          b,
          splitA: splitDecimalPlaces(a),
          splitB: splitDecimalPlaces(b),
          showVerticalBridge: true,
          zerosInside: String(a).includes('0') || String(b).includes('0'),
        }
      );
    }
    case 2: {
      // Repaso: División por 2 cifras (consolidación con ceros en cociente)
      const withZero = randInt(0, 1) === 0;
      const d = pickOne([12, 14, 15, 18, 21, 24, 25, 32]);
      const c = withZero ? randInt(1, 3) * 100 + randInt(2, 8) : randInt(15, 48);
      const D = d * c;
      const prompt = pickL(
        {
          es: `Repaso · Divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
          eu: `Errepasoa · Zatitu 2 zifraz:  ${formatEsNumber(D)} ÷ ${d}`,
          ca: `Repàs · Divideix per 2 xifres:  ${formatEsNumber(D)} ÷ ${d}`,
          gl: `Repaso · Divide por 2 cifras:  ${formatEsNumber(D)} ÷ ${d}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        c,
        [c + 1, Math.max(1, c - 1), c + 10, Math.max(2, c - 10)],
        (n) => String(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `${formatEsNumber(D)} ÷ ${d} = ${c}`,
        opciones,
        correctaIndex,
        `g6s2_d2_${D}_${d}`,
        {
          kind: 'division_cdu',
          mode: withZero ? 'two_digit_zero_q' : 'two_digit_est',
          dividend: D,
          divisor: d,
          quotient: c,
          remainder: 0,
        }
      );
    }
    case 3: {
      // División de decimal entre natural
      const divisor = pickOne([2, 3, 4, 5, 6, 8]);
      const qHundredths = randInt(12, 85) * 5;
      const quotient = qHundredths / 100;
      const dividend = Math.round(divisor * quotient * 100) / 100;
      const prompt = pickL(
        {
          es: `Divide el decimal entre el número natural:  ${trimDecimalZero(dividend, 2)} ÷ ${divisor}`,
          eu: `Zatitu hamartarra zenbaki arruntaz:  ${trimDecimalZero(dividend, 2)} ÷ ${divisor}`,
          ca: `Divideix el decimal pel nombre natural:  ${trimDecimalZero(dividend, 2)} ÷ ${divisor}`,
          gl: `Divide o decimal entre o número natural:  ${trimDecimalZero(dividend, 2)} ÷ ${divisor}`,
        },
        locale
      );
      const correctStr = trimDecimalZero(quotient, 2);
      const { opciones, correctaIndex } = buildUniqueStringOptions(
        correctStr,
        [
          trimDecimalZero(quotient * 10, 2),
          trimDecimalZero(quotient / 10, 3),
          trimDecimalZero(quotient + 0.5, 2),
          trimDecimalZero(Math.max(0.1, quotient - 0.25), 2),
        ],
        4,
        id
      );
      return finalize(
        prompt,
        `${trimDecimalZero(dividend, 2)} ÷ ${divisor} = ${correctStr}`,
        opciones,
        correctaIndex,
        `g6s3_${dividend}_${divisor}`,
        { kind: 'tabla_decimal', mode: 'div_nat', a: dividend, b: divisor, op: '÷' }
      );
    }
    case 4: {
      // División entre números decimales
      const divisor = pickOne([0.2, 0.4, 0.5, 1.2, 1.5, 2.5]);
      const quotient = randInt(3, 18);
      const dividend = Math.round(divisor * quotient * 10) / 10;
      const prompt = pickL(
        {
          es: `Multiplica ambos términos por 10 y divide:  ${trimDecimalZero(dividend, 1)} ÷ ${trimDecimalZero(divisor, 1)}`,
          eu: `Biderkatu bi gaiak 10ez eta zatitu:  ${trimDecimalZero(dividend, 1)} ÷ ${trimDecimalZero(divisor, 1)}`,
          ca: `Multiplica tots dos termes per 10 i divideix:  ${trimDecimalZero(dividend, 1)} ÷ ${trimDecimalZero(divisor, 1)}`,
          gl: `Multiplica ambos termos por 10 e divide:  ${trimDecimalZero(dividend, 1)} ÷ ${trimDecimalZero(divisor, 1)}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        quotient,
        [quotient * 10, Math.max(1, quotient - 2), quotient + 2, Math.max(1, Math.round(quotient / 2))],
        (n) => String(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `Equivale a ${Math.round(dividend * 10)} ÷ ${Math.round(divisor * 10)} = ${quotient}`,
        opciones,
        correctaIndex,
        `g6s4_${dividend}_${divisor}`,
        { kind: 'tabla_decimal', mode: 'div_dec', a: dividend, b: divisor, op: '÷' }
      );
    }
    case 5: {
      // Multiplicación de fracciones (modelo de área)
      const d1 = pickOne([2, 3, 4, 5]);
      const d2 = pickOne([2, 3, 4, 5]);
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const rawN = n1 * n2;
      const rawD = d1 * d2;
      const g = gcd(rawN, rawD);
      const simpN = rawN / g;
      const simpD = rawD / g;
      const prompt = pickL(
        {
          es: `Calcula la multiplicación de fracciones (simplificada):  ${n1}/${d1} × ${n2}/${d2}`,
          eu: `Kalkulatu zatikien biderkadura (sinplifikatuta):  ${n1}/${d1} × ${n2}/${d2}`,
          ca: `Calcula la multiplicació de fraccions (simplificada):  ${n1}/${d1} × ${n2}/${d2}`,
          gl: `Calcula a multiplicación de fraccións (simplificada):  ${n1}/${d1} × ${n2}/${d2}`,
        },
        locale
      );
      const correctStr = formatFraction(simpN, simpD);
      const candidates = [
        formatFraction(n1 + n2, d1 + d2),
        formatFraction(simpN + 1, simpD),
        formatFraction(simpN, simpD + 1),
        formatFraction(n1 * d2, d1 * n2),
      ].filter((f) => {
        const [fn, fd] = f.split('/').map(Number);
        return fn * simpD !== simpN * fd;
      });
      const { opciones, correctaIndex } = buildUniqueStringOptions(correctStr, candidates, 4, id);
      return finalize(
        prompt,
        `(${n1} × ${n2}) / (${d1} × ${d2}) = ${rawN}/${rawD} = ${correctStr}`,
        opciones,
        correctaIndex,
        `g6s5_${n1}_${d1}_${n2}_${d2}`,
        { kind: 'cuadricula_10x10', mode: 'frac_mult', n1, d1, n2, d2 }
      );
    }
    case 6: {
      // División de fracciones
      const d1 = pickOne([2, 3, 4, 5]);
      const d2 = pickOne([2, 3, 4, 5]);
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const rawN = n1 * d2;
      const rawD = d1 * n2;
      const g = gcd(rawN, rawD);
      const simpN = rawN / g;
      const simpD = rawD / g;
      const prompt = pickL(
        {
          es: `Divide las fracciones (producto cruzado o inversa):  ${n1}/${d1} ÷ ${n2}/${d2}`,
          eu: `Zatitu zatikiak (biderkadura gurutzatua):  ${n1}/${d1} ÷ ${n2}/${d2}`,
          ca: `Divideix les fraccions (producte creuat o inversa):  ${n1}/${d1} ÷ ${n2}/${d2}`,
          gl: `Divide as fraccións (produto cruzado ou inversa):  ${n1}/${d1} ÷ ${n2}/${d2}`,
        },
        locale
      );
      const correctStr = simpD === 1 ? `${simpN}` : formatFraction(simpN, simpD);
      const candidates = [
        formatFraction(n1 * n2, d1 * d2),
        formatFraction(simpN + 1, simpD === 1 ? 2 : simpD),
        formatFraction(simpD, simpN),
        formatFraction(Math.max(1, simpN - 1), simpD === 1 ? 2 : simpD),
      ].filter((f) => {
        if (f === correctStr) return false;
        if (f.includes('/')) {
          const [fn, fd] = f.split('/').map(Number);
          return fn * simpD !== simpN * fd;
        }
        return true;
      });
      const { opciones, correctaIndex } = buildUniqueStringOptions(correctStr, candidates, 4, id);
      return finalize(
        prompt,
        `(${n1}/${d1}) × (${d2}/${n2}) = ${rawN}/${rawD} = ${correctStr}`,
        opciones,
        correctaIndex,
        `g6s6_${n1}_${d1}_${n2}_${d2}`,
        { kind: 'tiras_fracciones', mode: 'div_frac', n1, d1, n2, d2, op: '÷' }
      );
    }
    case 7: {
      // Equivalencia Fracción <-> Decimal <-> Porcentaje (10x10)
      const benchmarks: { n: number; d: number; dec: string; pct: number }[] = [
        { n: 1, d: 2, dec: '0,5', pct: 50 },
        { n: 1, d: 4, dec: '0,25', pct: 25 },
        { n: 3, d: 4, dec: '0,75', pct: 75 },
        { n: 1, d: 5, dec: '0,2', pct: 20 },
        { n: 2, d: 5, dec: '0,4', pct: 40 },
        { n: 3, d: 5, dec: '0,6', pct: 60 },
        { n: 4, d: 5, dec: '0,8', pct: 80 },
        { n: 1, d: 10, dec: '0,1', pct: 10 },
        { n: 3, d: 10, dec: '0,3', pct: 30 },
        { n: 7, d: 10, dec: '0,7', pct: 70 },
      ];
      const item = pickOne(benchmarks);
      const askType = randInt(0, 1);
      const prompt =
        askType === 0
          ? pickL(
              {
                es: `En una cuadrícula de 100, ¿a qué porcentaje equivale la fracción  ${item.n}/${item.d}?`,
                eu: `100eko sareta batean, zein ehunekori dagokio  ${item.n}/${item.d}  zatikia?`,
                ca: `En una quadrícula de 100, a quin percentatge equival la fracció  ${item.n}/${item.d}?`,
                gl: `Nunha cuadrícula de 100, a que porcentaxe equivale a fracción  ${item.n}/${item.d}?`,
              },
              locale
            )
          : pickL(
              {
                es: `¿Qué fracción irreducible equivale al decimal  ${item.dec}?`,
                eu: `Zein zatiki laburtezin dagokio  ${item.dec}  hamartarrari?`,
                ca: `Quina fracció irreductible equival al decimal  ${item.dec}?`,
                gl: `Que fracción irredutible equivale ao decimal  ${item.dec}?`,
              },
              locale
            );
      const correctStr = askType === 0 ? `${item.pct}%` : `${item.n}/${item.d}`;
      const altPool = benchmarks.filter((b) => b.pct !== item.pct);
      const distractors =
        askType === 0
          ? altPool.slice(0, 3).map((b) => `${b.pct}%`)
          : altPool.slice(0, 3).map((b) => `${b.n}/${b.d}`);
      const { opciones, correctaIndex } = buildUniqueStringOptions(correctStr, distractors, 4, id);
      return finalize(
        prompt,
        `${item.n}/${item.d} = ${item.dec} = ${item.pct}% (${item.pct} de cada 100 cuadros)`,
        opciones,
        correctaIndex,
        `g6s7_${item.pct}_${askType}`,
        { kind: 'cuadricula_10x10', mode: 'equiv_pct', n1: item.n, d1: item.d, pct: item.pct }
      );
    }
    case 8: {
      // Cálculo de porcentajes (10%, 25%, 50%, 75%)
      const pct = pickOne([10, 25, 50, 75]);
      const base = pickOne(pct === 10 ? [40, 60, 80, 120, 150, 240, 320] : [40, 60, 80, 120, 160, 200, 240, 320]);
      const ans = (base * pct) / 100;
      const prompt = pickL(
        {
          es: `Calcula el  ${pct}%  de  ${base}`,
          eu: `Kalkulatu  ${base}(e)n  %${pct}`,
          ca: `Calcula el  ${pct}%  de  ${base}`,
          gl: `Calcula o  ${pct}%  de  ${base}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [Math.round(base / 2), Math.round(base / 4), ans + 10, Math.max(2, ans - 10)],
        (n) => formatEsNumber(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `${pct}% de ${base} = ${ans}`,
        opciones,
        correctaIndex,
        `g6s8_${pct}_${base}`,
        { kind: 'cuadricula_10x10', mode: 'calc_pct', pct, baseAmount: base }
      );
    }
    case 9: {
      // Potencias y raíces cuadradas exactas
      if (randInt(0, 1) === 0) {
        const isCube = randInt(0, 3) === 0;
        const base = isCube ? randInt(2, 5) : randInt(2, 11);
        const exp = isCube ? 3 : 2;
        const ans = Math.pow(base, exp);
        const expr = `${base}${superscript(exp)}`;
        const prompt = pickL(
          {
            es: `Calcula la potencia:  ${expr}`,
            eu: `Kalkulatu berreketa:  ${expr}`,
            ca: `Calcula la potència:  ${expr}`,
            gl: `Calcula a potencia:  ${expr}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [base * exp, ans + base, Math.max(2, ans - base), (base + 1) * base],
          (n) => formatEsNumber(n),
          4,
          false,
          id
        );
        const factors = Array(exp).fill(base).join(' × ');
        return finalize(
          prompt,
          `${expr} = ${factors} = ${ans}`,
          opciones,
          correctaIndex,
          `g6s9_pow_${base}_${exp}`,
          { kind: 'cuadricula_10x10', mode: 'power', powerBase: base, powerExp: exp }
        );
      }
      const side = randInt(3, 12);
      const area = side * side;
      const prompt = pickL(
        {
          es: `Un cuadrado tiene ${area} baldosas en total. ¿Cuánto mide su lado?  √${area}`,
          eu: `Karratu batek ${area} lauza ditu guztira. Zenbat neurtzen du bere aldeak?  √${area}`,
          ca: `Un quadrat té ${area} rajoles en total. Quant mesura el seu costat?  √${area}`,
          gl: `Un cadrado ten ${area} baldosas en total. Canto mide o seu lado?  √${area}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        side,
        [side + 1, side - 1, Math.round(area / 2), Math.round(area / 4)],
        (n) => String(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `Como ${side} × ${side} = ${area}, entonces √${area} = ${side}`,
        opciones,
        correctaIndex,
        `g6s9_sqrt_${side}`,
        { kind: 'cuadricula_10x10', mode: 'sqrt', squareN: side }
      );
    }
    case 10:
    default: {
      // Operaciones combinadas II (varios paréntesis y jerarquía completa)
      const pattern = randInt(0, 1);
      if (pattern === 0) {
        // (a − b) ÷ d + m × (e − f)
        const d = pickOne([2, 3, 4]);
        const q = randInt(3, 8);
        const p1 = d * q;
        const b = randInt(4, 12);
        const a = p1 + b;
        const m = randInt(2, 6);
        const f = randInt(2, 7);
        const p2 = randInt(2, 6);
        const e = f + p2;
        const prod = m * p2;
        const ans = q + prod;
        const expr = `(${a} − ${b}) ÷ ${d} + ${m} × (${e} − ${f})`;
        const prompt = pickL(
          {
            es: `Resuelve con jerarquía completa:  ${expr}`,
            eu: `Ebatzi hierarkia osoarekin:  ${expr}`,
            ca: `Resol amb jerarquia completa:  ${expr}`,
            gl: `Resolve con xerarquía completa:  ${expr}`,
          },
          locale
        );
        const { opciones, correctaIndex } = buildUniqueNumericOptions(
          ans,
          [ans + m, Math.max(1, ans - m), (q + m) * p2, ans + d],
          (n) => String(n),
          4,
          false,
          id
        );
        return finalize(
          prompt,
          `1.º Paréntesis: ${p1} y ${p2}. 2.º ${p1}÷${d}=${q} y ${m}×${p2}=${prod}. 3.º ${q}+${prod}=${ans}`,
          opciones,
          correctaIndex,
          `g6s10_p0_${a}_${b}_${d}_${m}_${e}_${f}`,
          {
            kind: 'jerarquia',
            expression: expr,
            firstStepLabel: `(${a} − ${b}) y (${e} − ${f})`,
            firstStepValue: p1,
            secondStepLabel: `${p1} ÷ ${d} = ${q}; ${m} × ${p2} = ${prod}`,
            finalValue: ans,
            hasParens: true,
            lines: [
              {
                id: 'l1',
                ruleLabel: '( )',
                tokens: [
                  { inputId: 'jer_0', expected: p1 },
                  { text: `÷ ${d} + ${m} ×` },
                  { inputId: 'jer_1', expected: p2 },
                ],
              },
              {
                id: 'l2',
                ruleLabel: '×/÷',
                tokens: [
                  { inputId: 'jer_2', expected: q },
                  { text: '+' },
                  { inputId: 'jer_3', expected: prod },
                ],
              },
              {
                id: 'l3',
                ruleLabel: '=',
                tokens: [{ inputId: 'jer_final', expected: ans }],
              },
            ],
          }
        );
      }
      // (a + b) × (c − d) ÷ div
      const div = pickOne([2, 3, 4]);
      const p1 = randInt(2, 6) * div;
      const a = randInt(3, Math.max(4, p1 - 3));
      const b = p1 - a;
      const p2 = randInt(3, 8);
      const d = randInt(3, 9);
      const c = p2 + d;
      const prod = p1 * p2;
      const ans = prod / div;
      const expr = `(${a} + ${b}) × (${c} − ${d}) ÷ ${div}`;
      const prompt = pickL(
        {
          es: `Resuelve los dos paréntesis y opera:  ${expr}`,
          eu: `Ebatzi bi parentesiak eta kalkulatu:  ${expr}`,
          ca: `Resol els dos parèntesis i opera:  ${expr}`,
          gl: `Resolve os dous parénteses e opera:  ${expr}`,
        },
        locale
      );
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [prod, ans + p2, Math.max(1, ans - div), ans + div],
        (n) => String(n),
        4,
        false,
        id
      );
      return finalize(
        prompt,
        `1.º Paréntesis: ${p1} y ${p2}. 2.º ${p1}×${p2}=${prod}. 3.º ${prod}÷${div}=${ans}`,
        opciones,
        correctaIndex,
        `g6s10_p1_${a}_${b}_${c}_${d}_${div}`,
        {
          kind: 'jerarquia',
          expression: expr,
          firstStepLabel: `(${a} + ${b}) y (${c} − ${d})`,
          firstStepValue: p1,
          secondStepLabel: `${p1} × ${p2} = ${prod}`,
          finalValue: ans,
          hasParens: true,
          lines: [
            {
              id: 'l1',
              ruleLabel: '( )',
              tokens: [
                { inputId: 'jer_0', expected: p1 },
                { text: '×' },
                { inputId: 'jer_1', expected: p2 },
                { text: `÷ ${div}` },
              ],
            },
            {
              id: 'l2',
              ruleLabel: '×',
              tokens: [{ inputId: 'jer_2', expected: prod }, { text: `÷ ${div}` }],
            },
            {
              id: 'l3',
              ruleLabel: '=',
              tokens: [{ inputId: 'jer_final', expected: ans }],
            },
          ],
        }
      );
    }
  }
}

function generateUniqueForStep(
  curso: CursoPrimaria,
  escalon: number,
  count: number,
  isSpiralReview: boolean,
  usedSignatures: Set<string>,
  locale: SupportedLocale
): GimnasioChallenge[] {
  const result: GimnasioChallenge[] = [];
  let safety = 0;
  while (result.length < count && safety < count * 18) {
    safety += 1;
    const ch = buildOneChallenge(curso, escalon, isSpiralReview, locale);
    if (!usedSignatures.has(ch.signature) || safety > count * 14) {
      usedSignatures.add(ch.signature);
      result.push(ch);
    }
  }
  return result;
}

export interface ParameterizedDivisionOptions {
  curso?: CursoPrimaria;
  escalon?: number;
  stepTitle?: string;
  competenciaLomloe?: string;
  hint?: string;
  locale?: SupportedLocale;
  dividendDecimals?: 0 | 1 | 2;
  divisorDecimals?: 0 | 1 | 2;
  dividendRange?: [number, number];
  divisorRange?: [number, number];
  roundTo?: 0 | 1 | 2;
}

function clampDec(v: number | undefined): 0 | 1 | 2 {
  if (v === 2) return 2;
  if (v === 1) return 1;
  return 0;
}

function normalizeRange(range: [number, number] | undefined, fallback: [number, number]): [number, number] {
  const r0 = Number(range?.[0]);
  const r1 = Number(range?.[1]);
  const min = Number.isFinite(r0) ? Math.max(0.01, r0) : fallback[0];
  const max = Number.isFinite(r1) ? Math.max(min, r1) : Math.max(min, fallback[1]);
  return [min, max];
}

function randomDecimalInRange(min: number, max: number, decimals: 0 | 1 | 2): number {
  const pow = Math.pow(10, decimals);
  const lo = Math.max(1, Math.round(min * pow));
  const hi = Math.max(lo, Math.round(max * pow));
  const intVal = randInt(lo, hi);
  return intVal / pow;
}

function roundToDecimals(val: number, decimals: 0 | 1 | 2): number {
  const pow = Math.pow(10, decimals);
  return Math.round(val * pow) / pow;
}

/**
 * Genera una división parametrizada (con soporte opcional para decimales en dividendo,
 * divisor y redondeo del cociente).
 */
export function generateParameterizedDivisionChallenge(
  opts: ParameterizedDivisionOptions = {}
): GimnasioChallenge {
  const curso: CursoPrimaria = opts.curso || '6º Primaria';
  const ciclo = resolveCicloForCurso(curso);
  const escalon = opts.escalon ?? 9;
  const locale = opts.locale || getActiveLocale();
  const dividendDecimals = clampDec(opts.dividendDecimals);
  const divisorDecimals = clampDec(opts.divisorDecimals);
  const roundTo = clampDec(opts.roundTo);
  const [divMin, divMax] = normalizeRange(opts.dividendRange, [10, 99]);
  const [dsrMin, dsrMax] = normalizeRange(opts.divisorRange, [1, 10]);

  const id = nextInstanceId(`gim_pdiv_${curso[0]}_s${escalon}`);
  const hasAnyDecimals = dividendDecimals > 0 || divisorDecimals > 0;
  const maxDec = Math.max(dividendDecimals, divisorDecimals) as 0 | 1 | 2;
  const scalePow10: 1 | 10 | 100 =
    maxDec === 2 ? 100 : maxDec === 1 ? 10 : 1;

  // Buscar par (dividendo, divisor) limpio y coherente
  let divisor = randomDecimalInRange(dsrMin, dsrMax, divisorDecimals);
  if (divisor <= 0) divisor = Math.pow(10, -divisorDecimals);

  let dividend = randomDecimalInRange(Math.max(divMin, divisor), Math.max(divMax, divisor * 2), dividendDecimals);

  // Cuando roundTo === 0 intentamos generar una división exacta con cociente entero limpio
  if (roundTo === 0) {
    let found = false;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const candDivisor = randomDecimalInRange(dsrMin, dsrMax, divisorDecimals);
      if (candDivisor <= 0) continue;
      const minQ = Math.max(2, Math.floor(divMin / candDivisor));
      const maxQ = Math.max(minQ, Math.min(99, Math.floor(divMax / candDivisor)));
      if (maxQ < 2) continue;
      const q = randInt(minQ, maxQ);
      const exactD = roundToDecimals(candDivisor * q, Math.max(dividendDecimals, divisorDecimals) as 0 | 1 | 2);
      if (exactD >= divMin && exactD <= Math.max(divMax, exactD) && exactD <= 9999) {
        divisor = candDivisor;
        dividend = roundToDecimals(exactD, dividendDecimals === 0 && !Number.isInteger(exactD) ? maxDec : dividendDecimals);
        if (Math.abs(dividend - exactD) < 0.0001) {
          found = true;
          break;
        }
      }
    }
    if (!found && dividend < divisor) {
      dividend = roundToDecimals(divisor * randInt(2, 9), maxDec);
    }
  } else {
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const dsr = randomDecimalInRange(dsrMin, dsrMax, divisorDecimals);
      if (dsr <= 0) continue;
      const dvd = randomDecimalInRange(Math.max(divMin, dsr), Math.max(divMax, dsr * 2), dividendDecimals);
      if (dvd / dsr >= 0.5 && dvd / dsr <= 999) {
        divisor = dsr;
        dividend = dvd;
        break;
      }
    }
  }

  const rawQuotient = dividend / divisor;
  const roundedQuotient = roundToDecimals(rawQuotient, roundTo);
  const aScaled = Math.round(dividend * scalePow10);
  const bScaled = Math.round(divisor * scalePow10);
  const dvdStr = trimDecimalZero(dividend, dividendDecimals > 0 ? dividendDecimals : maxDec);
  const dsrStr = trimDecimalZero(divisor, divisorDecimals > 0 ? divisorDecimals : maxDec);
  const qStr = trimDecimalZero(roundedQuotient, roundTo);

  const shiftHint =
    divisorDecimals > 0 || dividendDecimals > 0
      ? pickL(
          {
            es: `Multiplica dividendo y divisor por ${scalePow10} para eliminar la coma del divisor: ${dvdStr} ÷ ${dsrStr} → ${aScaled} ÷ ${bScaled}.`,
            eu: `Biderkatu zatikizuna eta zatitzailea ${scalePow10}ez koma kentzeko: ${dvdStr} ÷ ${dsrStr} → ${aScaled} ÷ ${bScaled}.`,
            ca: `Multiplica dividend i divisor per ${scalePow10} per eliminar la coma del divisor: ${dvdStr} ÷ ${dsrStr} → ${aScaled} ÷ ${bScaled}.`,
            gl: `Multiplica dividendo e divisor por ${scalePow10} para eliminar a coma do divisor: ${dvdStr} ÷ ${dsrStr} → ${aScaled} ÷ ${bScaled}.`,
          },
          locale
        )
      : pickL(
          {
            es: `Divide ${dvdStr} entre ${dsrStr} cuidando el valor posicional.`,
            eu: `Zatitu ${dvdStr} ÷ ${dsrStr} posizio-balioa zainduz.`,
            ca: `Divideix ${dvdStr} entre ${dsrStr} cuidant el valor posicional.`,
            gl: `Divide ${dvdStr} entre ${dsrStr} coidando o valor posicional.`,
          },
          locale
        );

  const prompt =
    divisorDecimals > 0 || dividendDecimals > 0
      ? pickL(
          {
            es:
              roundTo > 0
                ? `Calcula y redondea a ${roundTo} ${roundTo === 1 ? 'decimal' : 'decimales'} (×${scalePow10}):  ${dvdStr} ÷ ${dsrStr}`
                : `Multiplica ambos términos por ${scalePow10} y divide:  ${dvdStr} ÷ ${dsrStr}`,
            eu:
              roundTo > 0
                ? `Kalkulatu eta biribildu ${roundTo} hamartarrera (×${scalePow10}):  ${dvdStr} ÷ ${dsrStr}`
                : `Biderkatu bi gaiak ${scalePow10}ez eta zatitu:  ${dvdStr} ÷ ${dsrStr}`,
            ca:
              roundTo > 0
                ? `Calcula i arrodoneix a ${roundTo} ${roundTo === 1 ? 'decimal' : 'decimals'} (×${scalePow10}):  ${dvdStr} ÷ ${dsrStr}`
                : `Multiplica tots dos termes per ${scalePow10} i divideix:  ${dvdStr} ÷ ${dsrStr}`,
            gl:
              roundTo > 0
                ? `Calcula e arredonda a ${roundTo} ${roundTo === 1 ? 'decimal' : 'decimais'} (×${scalePow10}):  ${dvdStr} ÷ ${dsrStr}`
                : `Multiplica ambos termos por ${scalePow10} e divide:  ${dvdStr} ÷ ${dsrStr}`,
          },
          locale
        )
      : pickL(
          {
            es: `Calcula la división:  ${dvdStr} ÷ ${dsrStr}`,
            eu: `Kalkulatu zatiketa:  ${dvdStr} ÷ ${dsrStr}`,
            ca: `Calcula la divisió:  ${dvdStr} ÷ ${dsrStr}`,
            gl: `Calcula a división:  ${dvdStr} ÷ ${dsrStr}`,
          },
          locale
        );

  const distractorCandidates = [
    trimDecimalZero(roundToDecimals(roundedQuotient * 10, roundTo), roundTo),
    trimDecimalZero(roundToDecimals(roundedQuotient / 10, Math.min(2, roundTo + 1) as 0 | 1 | 2), Math.min(2, roundTo + 1)),
    trimDecimalZero(roundToDecimals(roundedQuotient + (roundTo === 0 ? 2 : 0.5), roundTo), roundTo),
    trimDecimalZero(Math.max(0.1, roundToDecimals(roundedQuotient - (roundTo === 0 ? 1 : 0.2), roundTo)), roundTo),
  ];

  const { opciones, correctaIndex } = buildUniqueStringOptions(qStr, distractorCandidates, 4, id);

  const explanation =
    hasAnyDecimals
      ? `×${scalePow10}: ${aScaled} ÷ ${bScaled} = ${qStr}`
      : `${dvdStr} ÷ ${dsrStr} = ${qStr}`;

  const useDecimalTable = hasAnyDecimals || roundTo > 0;
  const manipulativeSpec: GimnasioManipulativeSpec = useDecimalTable
    ? {
        kind: 'tabla_decimal',
        mode: divisorDecimals > 0 || dividendDecimals > 0 ? 'div_dec' : 'div_nat',
        a: dividend,
        b: divisor,
        op: '÷',
        dividendDecimals,
        divisorDecimals,
        scalePow10,
        roundTo,
      }
    : {
        kind: 'division_cdu',
        mode: bScaled >= 10 ? 'two_digit_est' : aScaled % bScaled === 0 ? 'exact_b10' : 'with_rem',
        dividend: aScaled,
        divisor: bScaled,
        quotient: Math.floor(aScaled / bScaled),
        remainder: aScaled % bScaled,
      };

  return {
    id,
    curso,
    ciclo,
    escalon,
    stepTitle: opts.stepTitle || 'División parametrizada',
    competenciaLomloe: opts.competenciaLomloe || 'CE.MAT.2 · Cálculo parametrizado',
    manipulativo: useDecimalTable ? 'tabla_decimal' : 'division_cdu',
    isSpiralReview: false,
    isCustomMission: true,
    prompt,
    hint: opts.hint || shiftHint,
    explanation,
    options: opciones,
    correctIndex: correctaIndex,
    answerText: qStr,
    signature: `pdiv_${aScaled}_${bScaled}_${scalePow10}_${roundTo}`,
    manipulativeSpec,
  };
}

function countSubBorrows(a: number, b: number): number {
  const sA = String(Math.max(0, Math.floor(a)));
  const sB = String(Math.max(0, Math.floor(b)));
  const len = Math.max(sA.length, sB.length);
  const dA = sA.padStart(len, '0');
  const dB = sB.padStart(len, '0');
  let borrow = 0;
  let count = 0;
  for (let i = len - 1; i >= 0; i -= 1) {
    const top = Number(dA[i]) - borrow;
    const bot = Number(dB[i]);
    if (top < bot) {
      count += 1;
      borrow = 1;
    } else {
      borrow = 0;
    }
  }
  return count;
}

function hasChainedBorrowAcrossZero(a: number, b: number): boolean {
  const sA = String(Math.max(0, Math.floor(a)));
  const sB = String(Math.max(0, Math.floor(b)));
  const len = Math.max(sA.length, sB.length);
  const dA = sA.padStart(len, '0');
  const dB = sB.padStart(len, '0');
  let borrow = 0;
  for (let i = len - 1; i >= 0; i -= 1) {
    const orig = Number(dA[i]);
    const lent = borrow === 1;
    const top = orig - borrow;
    const bot = Number(dB[i]);
    const needsBorrow = top < bot;
    if (orig === 0 && lent && needsBorrow) {
      return true;
    }
    borrow = needsBorrow ? 1 : 0;
  }
  return false;
}

export interface SubtractionPairOptions {
  minA?: number;
  maxA?: number;
  minB?: number;
  maxB?: number;
  tier?: SubtractionDigitTier;
  requireCarries?: boolean;
  preferIntermediateZeros?: boolean;
}

/**
 * Genera un par (minuendo, sustraendo) entero garantizando minuendo >= sustraendo,
 * soporte de rangos hasta CM (6 cifras), llevadas y préstamos en cadena con ceros intermedios.
 */
export function generateIntegerSubtractionPair(
  opts: SubtractionPairOptions = {}
): { a: number; b: number } {
  const tierMeta = opts.tier ? SUBTRACTION_TIER_RANGES[opts.tier] : null;
  const loA = Math.max(1, Math.round(opts.minA ?? tierMeta?.min ?? 10));
  const hiA = Math.max(loA, Math.round(opts.maxA ?? tierMeta?.max ?? 999));
  const loB = Math.max(1, Math.round(opts.minB ?? tierMeta?.subMin ?? 1));
  const hiB = Math.max(loB, Math.round(opts.maxB ?? tierMeta?.subMax ?? hiA));
  const requireCarries = opts.requireCarries ?? true;
  const wantZeroChain =
    hiA >= 1000 &&
    requireCarries &&
    (opts.preferIntermediateZeros ?? randInt(0, 99) < 45);

  const effLoA = Math.max(loA, Math.min(hiA, loB + 1));

  if (wantZeroChain) {
    const digits = Math.min(6, Math.max(4, String(hiA).length));
    for (let attempt = 0; attempt < 45; attempt += 1) {
      const arrA = Array.from({ length: digits }, () => randInt(1, 7));
      arrA[0] = randInt(2, 9);
      // Colocar 1..3 ceros intermedios y una cifra derecha pequeña para activar cadena 0 -> 9
      const zeroCount = digits >= 6 ? randInt(2, 3) : digits === 5 ? randInt(1, 2) : randInt(1, 2);
      const startZeroIdx = randInt(1, Math.max(1, digits - 1 - zeroCount));
      for (let z = 0; z < zeroCount && startZeroIdx + z < digits - 1; z += 1) {
        arrA[startZeroIdx + z] = 0;
      }
      arrA[digits - 1] = randInt(0, 5);
      const candA = Number(arrA.join(''));
      if (candA < effLoA || candA > hiA) continue;

      const maxPossibleB = Math.min(hiB, candA - 1);
      if (maxPossibleB < loB) continue;

      const arrB = Array.from({ length: digits }, (_, idx) => {
        if (idx === 0) return randInt(1, Math.max(1, arrA[0] - 1));
        if (arrA[idx] === 0) return randInt(1, 9);
        if (idx === digits - 1) return randInt(Math.min(9, arrA[idx] + 1), 9);
        return randInt(Math.min(9, arrA[idx] + 1), 9);
      });
      let candB = Number(arrB.join(''));
      if (candB < loB || candB > maxPossibleB) {
        candB = randInt(loB, maxPossibleB);
      }
      if (candA >= candB && hasChainedBorrowAcrossZero(candA, candB)) {
        return { a: candA, b: candB };
      }
    }
  }

  let fallbackA = randInt(effLoA, hiA);
  let fallbackB = randInt(Math.min(loB, fallbackA), Math.min(hiB, fallbackA));
  if (fallbackA < fallbackB) {
    const tmp = fallbackA;
    fallbackA = fallbackB;
    fallbackB = tmp;
  }

  if (!requireCarries) {
    return { a: fallbackA, b: fallbackB };
  }

  const minBorrows = hiA >= 10000 ? 2 : 1;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candA = randInt(effLoA, hiA);
    const maxPossibleB = Math.min(hiB, candA);
    if (maxPossibleB < loB) continue;
    const candB = randInt(loB, maxPossibleB);
    const borrows = countSubBorrows(candA, candB);
    if (borrows >= minBorrows && candA - candB > 0) {
      return { a: candA, b: candB };
    }
    if (borrows >= 1 && countSubBorrows(fallbackA, fallbackB) === 0) {
      fallbackA = candA;
      fallbackB = candB;
    }
  }

  return { a: fallbackA, b: fallbackB };
}

/**
 * Genera un reto completo de resta en columna para un tramo de cifras (C, UM, DM, CM).
 */
export function generateSubtractionRangeChallenge(opts: {
  tier: SubtractionDigitTier;
  curso?: CursoPrimaria;
  escalon?: number;
  locale?: SupportedLocale;
  withCarries?: boolean;
  preferIntermediateZeros?: boolean;
}): GimnasioChallenge {
  const meta = SUBTRACTION_TIER_RANGES[opts.tier];
  const curso = opts.curso || (opts.tier === 'C' ? '3º Primaria' : '4º Primaria');
  const locale = opts.locale || getActiveLocale();
  return generateCustomGimnasioChallenge(
    {
      operation: 'resta',
      dividendRange: [meta.min, meta.max],
      divisorRange: [meta.subMin, meta.subMax],
      dividendDecimals: 0,
      divisorDecimals: 0,
      roundTo: 0,
      subtractionTier: opts.tier,
      withCarries: opts.withCarries ?? true,
      includeIntermediateZeros: opts.preferIntermediateZeros,
    },
    {
      curso,
      escalon: opts.escalon ?? 9,
      stepTitle: `Restas en columna · ${meta.label}`,
      competenciaLomloe: `CE.MAT.2 · Restas hasta ${opts.tier}`,
      locale,
    }
  );
}

/**
 * Genera un reto parametrizado para cualquiera de las 4 operaciones básicas
 * (suma, resta, multiplicación o división) con soporte opcional de decimales.
 */
export function generateCustomGimnasioChallenge(
  params: GimnasioCustomMissionParams,
  meta: {
    curso: CursoPrimaria;
    escalon: number;
    stepTitle: string;
    competenciaLomloe?: string;
    hint?: string;
    locale?: SupportedLocale;
  }
): GimnasioChallenge {
  const locale = meta.locale || getActiveLocale();
  const dividendDecimals = clampDec(params.dividendDecimals);
  const divisorDecimals = clampDec(params.divisorDecimals);
  const roundTo = clampDec(params.roundTo);

  if (params.operation === 'division') {
    return generateParameterizedDivisionChallenge({
      curso: meta.curso,
      escalon: meta.escalon,
      stepTitle: meta.stepTitle,
      competenciaLomloe: meta.competenciaLomloe,
      hint: meta.hint,
      locale,
      dividendDecimals,
      divisorDecimals,
      dividendRange: params.dividendRange,
      divisorRange: params.divisorRange,
      roundTo,
    });
  }

  const ciclo = resolveCicloForCurso(meta.curso);
  const id = nextInstanceId(`gim_cust_${meta.curso[0]}_s${meta.escalon}`);
  const [minA, maxA] = normalizeRange(params.dividendRange, [10, 99]);
  const [minB, maxB] = normalizeRange(params.divisorRange, [2, 20]);
  const maxDec = Math.max(dividendDecimals, divisorDecimals) as 0 | 1 | 2;
  const isDec = maxDec > 0;
  const manip = resolveManipulativeForOperation(params.operation, dividendDecimals, divisorDecimals);

  let a = 0;
  let b = 0;
  if (params.operation === 'resta' && !isDec) {
    const pair = generateIntegerSubtractionPair({
      minA,
      maxA,
      minB,
      maxB,
      tier: params.subtractionTier,
      requireCarries: params.withCarries ?? true,
      preferIntermediateZeros: params.includeIntermediateZeros,
    });
    a = pair.a;
    b = pair.b;
  } else {
    a = randomDecimalInRange(minA, maxA, dividendDecimals);
    b = randomDecimalInRange(minB, maxB, divisorDecimals);
    if (params.operation === 'resta' && a < b) {
      const tmp = a;
      a = b;
      b = tmp;
    }
  }

  const opSymbol = params.operation === 'suma' ? '+' : params.operation === 'resta' ? '−' : '×';
  const rawAns =
    params.operation === 'suma' ? a + b : params.operation === 'resta' ? a - b : a * b;
  const ansDec: 0 | 1 | 2 =
    params.operation === 'multiplicacion'
      ? (Math.min(2, dividendDecimals + divisorDecimals) as 0 | 1 | 2)
      : maxDec;
  const ans = roundToDecimals(rawAns, ansDec);

  const aStr = trimDecimalZero(a, dividendDecimals);
  const bStr = trimDecimalZero(b, divisorDecimals);
  const ansStr = trimDecimalZero(ans, ansDec);

  const prompt = pickL(
    {
      es: `Calcula:  ${aStr} ${opSymbol} ${bStr}`,
      eu: `Kalkulatu:  ${aStr} ${opSymbol} ${bStr}`,
      ca: `Calcula:  ${aStr} ${opSymbol} ${bStr}`,
      gl: `Calcula:  ${aStr} ${opSymbol} ${bStr}`,
    },
    locale
  );

  const stepDelta = isDec ? 0.5 : ans >= 10000 ? 1000 : ans >= 1000 ? 100 : 2;
  const smallDelta = isDec ? 0.1 : ans >= 1000 ? 10 : 1;
  const { opciones, correctaIndex } = buildUniqueStringOptions(
    ansStr,
    [
      trimDecimalZero(roundToDecimals(ans + stepDelta, ansDec), ansDec),
      trimDecimalZero(Math.max(0, roundToDecimals(ans - stepDelta, ansDec)), ansDec),
      trimDecimalZero(roundToDecimals(ans + (isDec ? 1 : ans >= 1000 ? 100 : 10), ansDec), ansDec),
      trimDecimalZero(Math.max(0, roundToDecimals(ans - smallDelta, ansDec)), ansDec),
    ],
    4,
    id
  );

  let manipulativeSpec: GimnasioManipulativeSpec;
  if (isDec) {
    manipulativeSpec = {
      kind: 'tabla_decimal',
      mode: params.operation === 'multiplicacion' ? 'mult' : 'add_sub',
      a,
      b,
      op: params.operation === 'suma' ? '+' : params.operation === 'resta' ? '-' : '×',
    };
  } else if (params.operation === 'multiplicacion') {
    const splitA = a >= 10 ? [Math.floor(a / 10) * 10, a % 10].filter((x) => x > 0) : [a];
    const splitB = b >= 10 ? [Math.floor(b / 10) * 10, b % 10].filter((x) => x > 0) : [b];
    manipulativeSpec = { kind: 'modelo_area', a, b, splitA, splitB };
  } else {
    manipulativeSpec = {
      kind: 'base_10',
      mode: params.operation === 'suma' ? 'add' : 'sub',
      a,
      b,
    };
  }

  return {
    id,
    curso: meta.curso,
    ciclo,
    escalon: meta.escalon,
    stepTitle: meta.stepTitle,
    competenciaLomloe: meta.competenciaLomloe || 'CE.MAT.2 · Cálculo parametrizado',
    manipulativo: manip,
    isSpiralReview: false,
    isCustomMission: true,
    prompt,
    hint:
      meta.hint ||
      (isDec
        ? 'Alinea las cifras según la coma decimal antes de operar.'
        : a >= 1000 && params.operation === 'resta'
        ? 'Empieza por las unidades (U). Si la cifra de arriba es menor o es 0, encadena el préstamo desde la columna de la izquierda (0 → 10 → 9).'
        : 'Opera con orden columna a columna y revisa las llevadas.'),
    explanation: `${aStr} ${opSymbol} ${bStr} = ${ansStr}`,
    options: opciones,
    correctIndex: correctaIndex,
    answerText: ansStr,
    signature: `pcust_${params.operation}_${aStr}_${bStr}`,
    manipulativeSpec,
  };
}

/**
 * Genera una tanda de retos únicos para una misión personalizada del Gimnasio.
 */
export function generateCustomGimnasioSession(
  mission: LocalizedGimnasioStep,
  count = 5,
  locale: SupportedLocale = getActiveLocale()
): GimnasioChallenge[] {
  const params = mission.customParams;
  if (!params) return [];
  const used = new Set<string>();
  const out: GimnasioChallenge[] = [];
  let safety = 0;
  while (out.length < count && safety < count * 20) {
    safety += 1;
    const ch = generateCustomGimnasioChallenge(params, {
      curso: mission.curso,
      escalon: mission.escalon,
      stepTitle: mission.titulo,
      competenciaLomloe: mission.competenciaLomloe,
      hint: mission.pistaCpa,
      locale,
    });
    if (!used.has(ch.signature) || safety > count * 15) {
      used.add(ch.signature);
      out.push(ch);
    }
  }
  return out;
}

/**
 * Genera una micro-sesión adaptativa de 5 retos:
 * - Si se pasa customMission (o escalon > 8): genera 5 retos parametrizados.
 * - Si currentStep === 1: 5 retos del Escalón 1.
 * - Si currentStep >= 2: 4 retos del escalón actual + 1 reto de repaso en espiral de un escalón anterior ya superado.
 */
export function generateGimnasioSession(
  curso: CursoPrimaria,
  currentStepInput: number,
  locale: SupportedLocale = getActiveLocale(),
  customMission?: LocalizedGimnasioStep | null
): GimnasioChallenge[] {
  if (customMission?.isCustomMission && customMission.customParams) {
    return generateCustomGimnasioSession(customMission, 5, locale);
  }
  const baseCount = getGimnasioBaseStepCount(curso);
  if (currentStepInput > baseCount) {
    const stepMeta = getGimnasioStep(curso, currentStepInput, locale);
    if (stepMeta?.isCustomMission && stepMeta.customParams) {
      return generateCustomGimnasioSession(stepMeta, 5, locale);
    }
  }

  const currentStep = Math.max(1, Math.min(baseCount, Math.round(currentStepInput || 1)));
  const usedSignatures = new Set<string>();

  if (currentStep === 1) {
    return generateUniqueForStep(curso, 1, 5, false, usedSignatures, locale);
  }

  const mainFour = generateUniqueForStep(curso, currentStep, 4, false, usedSignatures, locale);
  const reviewStep = randInt(1, currentStep - 1);
  const spiralOne = generateUniqueForStep(curso, reviewStep, 1, true, usedSignatures, locale);

  // Colocar el reto en espiral en la posición 3 o 4 para consolidación intercalada
  const combined = [...mainFour];
  const insertIdx = Math.min(combined.length, randInt(2, 4));
  if (spiralOne[0]) {
    combined.splice(insertIdx, 0, spiralOne[0]);
  }
  return combined.slice(0, 5);
}

/**
 * Genera N retos únicos de un escalón concreto (usado en Generador de Cuadernos Imprimibles A4).
 */
export function generateGimnasioStepExamples(
  curso: CursoPrimaria,
  escalonInput: number,
  count: number,
  locale: SupportedLocale = getActiveLocale()
): GimnasioChallenge[] {
  const baseCount = getGimnasioBaseStepCount(curso);
  if (escalonInput > baseCount) {
    const stepMeta = getGimnasioStep(curso, escalonInput, locale);
    if (stepMeta?.isCustomMission && stepMeta.customParams) {
      return generateCustomGimnasioSession(stepMeta, Math.max(1, count), locale);
    }
  }
  const escalon = Math.max(1, Math.min(baseCount, Math.round(escalonInput || 1)));
  const usedSignatures = new Set<string>();
  return generateUniqueForStep(curso, escalon, Math.max(1, count), false, usedSignatures, locale);
}

const MCM_BASIC_PAIRS: [number, number, number][] = [
  [2, 3, 6],
  [3, 4, 12],
  [4, 6, 12],
  [2, 5, 10],
  [3, 5, 15],
  [3, 6, 6],
  [4, 8, 8],
  [4, 5, 20],
  [6, 8, 24],
  [6, 9, 18],
];

/**
 * Genera una micro-sesión corta de calentamiento (3 retos) para reforzar un
 * prerrequisito base sin mostrar ninguna etiqueta de curso inferior.
 */
export function generatePrerequisiteBoosterSession(
  prereqKey: GimnasioPrerequisiteKey,
  locale: SupportedLocale = getActiveLocale(),
  count = 3
): GimnasioChallenge[] {
  const meta = PREREQUISITE_META[prereqKey];
  const label = meta.label[locale] || meta.label.es;
  const competenciaTag = pickL(
    {
      es: `Refuerzo · ${label}`,
      eu: `Indartzea · ${label}`,
      ca: `Reforç · ${label}`,
      gl: `Reforzo · ${label}`,
    },
    locale
  );

  if (prereqKey === 'mcm_basico') {
    const pool = [...MCM_BASIC_PAIRS];
    const out: GimnasioChallenge[] = [];
    for (let i = 0; i < count && pool.length > 0; i += 1) {
      const idx = randInt(0, pool.length - 1);
      const [a, b, ans] = pool.splice(idx, 1)[0];
      const multA = [a, a * 2, a * 3, a * 4].join(', ');
      const multB = [b, b * 2, b * 3, b * 4].join(', ');
      const { opciones, correctaIndex } = buildUniqueNumericOptions(
        ans,
        [a * b, ans + a, Math.max(2, ans - 2), a + b],
        (n) => String(n),
        4,
        false
      );
      out.push({
        id: nextInstanceId(`booster_mcm_${a}_${b}`),
        signature: `booster_mcm_${a}_${b}`,
        curso: meta.generatorCurso,
        ciclo: resolveCicloForCurso(meta.generatorCurso),
        escalon: meta.generatorEscalon,
        isSpiralReview: false,
        stepTitle: label,
        competenciaLomloe: competenciaTag,
        manipulativo: 'tiras_fracciones',
        prompt: pickL(
          {
            es: `Halla el mínimo común múltiplo: m.c.m.(${a}, ${b})`,
            eu: `Aurkitu multiplo komun txikiena: m.k.t.(${a}, ${b})`,
            ca: `Troba el mínim comú múltiple: m.c.m.(${a}, ${b})`,
            gl: `Atopa o mínimo común múltiplo: m.c.m.(${a}, ${b})`,
          },
          locale
        ),
        options: opciones,
        correctIndex: correctaIndex,
        answerText: String(ans),
        hint: pickL(
          {
            es: `Múltiplos de ${a}: ${multA}… · Múltiplos de ${b}: ${multB}… Busca el primero en común.`,
            eu: `${a}(r)en multiploak: ${multA}… · ${b}(r)en multiploak: ${multB}… Bilatu lehenengo komuna.`,
            ca: `Múltiples de ${a}: ${multA}… · Múltiples de ${b}: ${multB}… Busca el primer en comú.`,
            gl: `Múltiplos de ${a}: ${multA}… · Múltiplos de ${b}: ${multB}… Busca o primeiro en común.`,
          },
          locale
        ),
        explanation: `m.c.m.(${a}, ${b}) = ${ans}`,
        manipulativeSpec: {
          kind: 'tiras_fracciones',
          mode: 'equiv',
          n1: 1,
          d1: a,
        },
      });
    }
    return out;
  }

  const usedSignatures = new Set<string>();
  const raw = generateUniqueForStep(
    meta.generatorCurso,
    meta.generatorEscalon,
    Math.max(1, count),
    false,
    usedSignatures,
    locale
  );

  return raw.map((ch) => ({
    ...ch,
    isSpiralReview: false,
    stepTitle: label,
    competenciaLomloe: competenciaTag,
  }));
}

