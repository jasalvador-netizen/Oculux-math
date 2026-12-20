import type { GimnasioChallenge } from '../engine/generators/gimnasioGenerators';
import { formatCleanEsDecimal, pickL } from '../engine/generators/sharedRandom';
import type { SupportedLocale } from '../i18n';

export type PlaceColumnLabel = 'UM' | 'C' | 'D' | 'U' | ',' | 'd' | 'c';

export interface VerticalAddSubModel {
  kind: 'vertical_add_sub';
  op: '+' | '−';
  colLabels: PlaceColumnLabel[];
  topDigits: string[];
  bottomDigits: string[];
  expectedResult: string[];
  expectedCarries: (number | null)[];
  isDecimal: boolean;
  scaleFactor: 1 | 10 | 100;
  aNum: number;
  bNum: number;
}

export interface RepeatedAddModel {
  kind: 'repeated_add';
  groups: number;
  perGroup: number;
  expectedTotal: number;
}

export interface VerticalMultModel {
  kind: 'vertical_mult';
  colLabels: PlaceColumnLabel[];
  topDigits: string[];
  bottomDigits: string[];
  expectedCarries: (number | null)[];
  partialRows: {
    id: string;
    shiftCols: number;
    expectedDigits: string[]; // aligned right-to-left up to colLabels.length
  }[];
  expectedResult: string[];
  isTwoDigitMultiplier: boolean;
  isDecimal: boolean;
  decimalPlaces: number;
  subAreas: {
    key: string;
    aPart: number;
    bPart: number;
    expected: number;
  }[];
}

export interface SpanishDivisionStep {
  stepIndex: number;
  partialDividend: number;
  quotientDigit: number;
  remainder: number;
  startCol: number; // inclusive column index in dividendDigits
  endCol: number; // inclusive column index of next partial number (or remainder if final)
  rowValue: number; // next partial number formed by bringing down next digit, or final remainder
  rowWidth: number;
  isFinalStep: boolean;
}

export interface SpanishDivisionModel {
  kind: 'spanish_division';
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
  dividendDigits: string[];
  quotientDigits: string[];
  steps: SpanishDivisionStep[];
  transformedNote?: string;
  preShiftNote?: string;
  preShiftDividendText?: string;
  preShiftDivisorText?: string;
  requiresDecimalShift?: boolean;
  shiftFactor?: 10 | 100;
  bothHaveDecimals?: boolean;
  roundTo?: 0 | 1 | 2;
}

export interface ProofDivisionModel {
  kind: 'proof_division';
  divisor: number;
  quotient: number;
  remainder: number;
  expectedDividend: number;
  expectedProduct: number;
}

export interface PlaceValueModel {
  kind: 'place_value';
  colLabels: PlaceColumnLabel[];
  expectedDigits: string[];
}

export interface FractionInputModel {
  kind: 'fraction_input';
  expectedNum: number;
  expectedDen: number;
  requireSimplified: boolean;
  allowWholeInteger?: boolean;
}

export interface HierarchyModel {
  kind: 'hierarchy';
  expression: string;
  firstStepLabel: string;
  expectedFirst: number;
  expectedFinal: number;
}

export interface DirectNumericModel {
  kind: 'direct_numeric';
  expectedText: string;
  allowComma: boolean;
  suffix?: string;
  equationPrefix?: string;
}

export type AlgorithmModel =
  | VerticalAddSubModel
  | RepeatedAddModel
  | VerticalMultModel
  | SpanishDivisionModel
  | ProofDivisionModel
  | PlaceValueModel
  | FractionInputModel
  | HierarchyModel
  | DirectNumericModel;

export interface ManipulativeSyncSnapshot {
  kind:
    | 'base10_add'
    | 'base10_sub'
    | 'repeated_add'
    | 'modelo_area'
    | 'division_cdu'
    | 'tabla100_add_sub'
    | 'tabla100_mult'
    | 'tabla_decimal_div'
    | 'other';
  // Base 10 add
  phase?: 'build' | 'joined';
  sum1Ok?: boolean;
  sum2Ok?: boolean;
  untouched?: boolean;
  colC?: number;
  colD?: number;
  colU?: number;
  // Base 10 sub
  crossedC?: number;
  crossedD?: number;
  crossedU?: number;
  // Repeated add
  groupCounts?: number[];
  // Area model
  subAreaInputs?: Record<string, string>;
  // Division CDU
  unsharedTotal?: number;
  perTrayTotal?: number;
  remainderPool?: number;
  // Tabla del 100 add/sub
  cursor?: number;
  expectedTarget?: number;
  hasMoved?: boolean;
  // Tabla del 100 mult patterns
  selectedMultiples?: number[];
  expectedMultiples?: number[];
  // Tabla decimal div_dec
  shifted?: boolean;
}

export type Tabla100Config =
  | {
      mode: 'add_sub';
      startVal: number;
      expectedTarget: number;
      syncMode: 'destination' | 'distance';
      primaryTab: 'tabla_100' | 'base_10' | 'ten_frames';
      primaryTabLabelEs: string;
      canSwitch: boolean;
    }
  | {
      mode: 'mult_patterns';
      step: number;
      count: number;
      expectedProduct: number;
      hideTimesBadge: boolean;
      primaryTab: 'base_10' | 'tabla_pitagorica';
      primaryTabLabelEs: string;
      canSwitch: true;
    };

export interface ValidationOutcome {
  isValid: boolean;
  numbersCorrect: boolean;
  manipulativePendingOnly: boolean;
  errorCells: Record<string, boolean>;
  errorSubAreas: Record<string, boolean>;
  errorBlocks: Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean>;
  feedbackMessage: string | null;
}

export function getTabla100Config(challenge: GimnasioChallenge): Tabla100Config | null {
  const spec = challenge.manipulativeSpec;

  if (spec.kind === 'tabla_100') {
    const canSwitch = spec.mode === 'decenas' || spec.mode === 'amigos_100';
    return {
      mode: 'add_sub',
      startVal: spec.start,
      expectedTarget: spec.target,
      syncMode: spec.mode === 'amigos_100' ? 'distance' : 'destination',
      primaryTab: 'tabla_100',
      primaryTabLabelEs: 'Bloques Base 10',
      canSwitch,
    };
  }

  if (spec.kind === 'ten_frames') {
    if (
      (spec.mode === 'add20' || spec.mode === 'sub_cross' || spec.mode === 'double_near') &&
      spec.a >= 1 &&
      spec.a <= 100
    ) {
      const target =
        spec.target ?? (spec.mode === 'sub_cross' ? spec.a - spec.b : spec.a + spec.b);
      if (target >= 1 && target <= 100) {
        return {
          mode: 'add_sub',
          startVal: spec.a,
          expectedTarget: target,
          syncMode: 'destination',
          primaryTab: 'ten_frames',
          primaryTabLabelEs: 'Marcos de 10',
          canSwitch: true,
        };
      }
    }
    return null;
  }

  if (spec.kind === 'base_10') {
    if (spec.mode === 'add' && spec.a >= 1 && spec.a <= 100 && spec.b >= 1 && spec.a + spec.b <= 100) {
      return {
        mode: 'add_sub',
        startVal: spec.a,
        expectedTarget: spec.a + spec.b,
        syncMode: 'destination',
        primaryTab: 'base_10',
        primaryTabLabelEs: 'Bloques Base 10',
        canSwitch: true,
      };
    }
    if (spec.mode === 'sub' && spec.a >= 1 && spec.a <= 100 && spec.a - spec.b >= 1) {
      return {
        mode: 'add_sub',
        startVal: spec.a,
        expectedTarget: spec.a - spec.b,
        syncMode: 'destination',
        primaryTab: 'base_10',
        primaryTabLabelEs: 'Bloques Base 10',
        canSwitch: true,
      };
    }
    if (spec.mode === 'repeated_add') {
      const step = spec.perGroup || 5;
      const count = spec.groups || 3;
      if (step * count <= 100) {
        return {
          mode: 'mult_patterns',
          step,
          count,
          expectedProduct: step * count,
          hideTimesBadge: true,
          primaryTab: 'base_10',
          primaryTabLabelEs: 'Grupos',
          canSwitch: true,
        };
      }
    }
    return null;
  }

  if (spec.kind === 'tabla_pitagorica') {
    if (spec.mode === 'mult' && spec.a * spec.b <= 100) {
      return {
        mode: 'mult_patterns',
        step: spec.a,
        count: spec.b,
        expectedProduct: spec.a * spec.b,
        hideTimesBadge: false,
        primaryTab: 'tabla_pitagorica',
        primaryTabLabelEs: 'Tabla Pitagórica',
        canSwitch: true,
      };
    }
    if (spec.mode === 'comm_x10' && spec.factorPow10 === 10) {
      const numAns = Number(normalizeEsNumText(challenge.answerText));
      if (!Number.isNaN(numAns) && numAns >= 10 && numAns <= 100 && numAns % 10 === 0) {
        return {
          mode: 'mult_patterns',
          step: 10,
          count: numAns / 10,
          expectedProduct: numAns,
          hideTimesBadge: false,
          primaryTab: 'tabla_pitagorica',
          primaryTabLabelEs: 'Tabla Pitagórica',
          canSwitch: true,
        };
      }
    }
    return null;
  }

  return null;
}

export function syncNumberToAlgorithmCells(
  model: AlgorithmModel,
  value: number,
  prevCells: Record<string, string>
): Record<string, string> {
  if (model.kind === 'vertical_add_sub' && !model.isDecimal) {
    const next = { ...prevCells };
    const digits = numberToAlignedDigits(value, model.colLabels, 0);
    digits.forEach((d, i) => {
      if (model.colLabels[i] !== ',') {
        next[`res_${i}`] = d;
      }
    });
    return next;
  }
  if (model.kind === 'direct_numeric') {
    return { ...prevCells, direct: String(value) };
  }
  return prevCells;
}

function padLeft(arr: string[], targetLen: number, fill = ''): string[] {
  if (arr.length >= targetLen) return arr.slice(arr.length - targetLen);
  return [...Array(targetLen - arr.length).fill(fill), ...arr];
}

function numberToAlignedDigits(val: number, colLabels: PlaceColumnLabel[], decimalPlaces: number): string[] {
  const scale = decimalPlaces === 2 ? 100 : decimalPlaces === 1 ? 10 : 1;
  const scaled = Math.round(val * scale);
  const decStr = decimalPlaces > 0 ? String(scaled).padStart(decimalPlaces + 1, '0') : String(scaled);
  const intPart = decimalPlaces > 0 ? decStr.slice(0, decStr.length - decimalPlaces) : decStr;
  const fracPart = decimalPlaces > 0 ? decStr.slice(decStr.length - decimalPlaces) : '';

  const commaIdx = colLabels.indexOf(',');
  const intCols = commaIdx >= 0 ? commaIdx : colLabels.length;
  const intDigits = padLeft(intPart.split(''), intCols, '');

  if (commaIdx < 0) return intDigits;

  const fracCols = colLabels.length - commaIdx - 1;
  const fracDigits = fracPart.padEnd(fracCols, '0').slice(0, fracCols).split('');
  return [...intDigits, ',', ...fracDigits];
}

function computeAddCarries(top: string[], bottom: string[], colLabels: PlaceColumnLabel[]): (number | null)[] {
  const carries: (number | null)[] = Array(colLabels.length).fill(null);
  let carry = 0;
  for (let i = colLabels.length - 1; i >= 0; i -= 1) {
    if (colLabels[i] === ',') continue;
    const d1 = Number(top[i] || '0');
    const d2 = Number(bottom[i] || '0');
    const sum = d1 + d2 + carry;
    carry = sum >= 10 ? Math.floor(sum / 10) : 0;
    // Place carry on the next column to the left (skipping ',')
    if (carry > 0) {
      let targetIdx = i - 1;
      while (targetIdx >= 0 && colLabels[targetIdx] === ',') targetIdx -= 1;
      if (targetIdx >= 0) carries[targetIdx] = carry;
    }
  }
  return carries;
}

function computeSubBorrows(top: string[], bottom: string[], colLabels: PlaceColumnLabel[]): (number | null)[] {
  const borrows: (number | null)[] = Array(colLabels.length).fill(null);
  let borrowOut = 0;
  for (let i = colLabels.length - 1; i >= 0; i -= 1) {
    if (colLabels[i] === ',') continue;
    const d1 = Number(top[i] || '0') - borrowOut;
    const d2 = Number(bottom[i] || '0');
    if (d1 < d2) {
      borrowOut = 1;
      let leftIdx = i - 1;
      while (leftIdx >= 0 && colLabels[leftIdx] === ',') leftIdx -= 1;
      if (leftIdx >= 0) borrows[leftIdx] = 1;
    } else {
      borrowOut = 0;
    }
  }
  return borrows;
}

export function buildSpanishDivisionTrace(dividend: number, divisor: number): SpanishDivisionModel {
  const dividendDigits = String(dividend).split('');
  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend % divisor;
  const quotientDigits = String(quotient).split('');

  // Find initial partial dividend >= divisor
  let idx = 0;
  let cur = Number(dividendDigits[0]);
  while (cur < divisor && idx + 1 < dividendDigits.length) {
    idx += 1;
    cur = cur * 10 + Number(dividendDigits[idx]);
  }

  const steps: SpanishDivisionStep[] = [];
  let stepIndex = 0;
  let startCol = 0;

  while (true) {
    const qDigit = Math.floor(cur / divisor);
    const rem = cur % divisor;
    const hasNext = idx + 1 < dividendDigits.length;

    if (hasNext) {
      const nextDigit = Number(dividendDigits[idx + 1]);
      const nextVal = rem * 10 + nextDigit;
      const endCol = idx + 1;
      const rowWidth = Math.max(String(nextVal).length, 2);
      const stepStartCol = Math.max(0, endCol - rowWidth + 1);
      steps.push({
        stepIndex,
        partialDividend: cur,
        quotientDigit: qDigit,
        remainder: rem,
        startCol: stepStartCol,
        endCol,
        rowValue: nextVal,
        rowWidth: endCol - stepStartCol + 1,
        isFinalStep: false,
      });
      cur = nextVal;
      idx += 1;
      startCol = stepStartCol;
      stepIndex += 1;
    } else {
      const endCol = idx;
      const remWidth = String(rem).length;
      const finalStart = Math.max(startCol, endCol - remWidth + 1);
      steps.push({
        stepIndex,
        partialDividend: cur,
        quotientDigit: qDigit,
        remainder: rem,
        startCol: finalStart,
        endCol,
        rowValue: rem,
        rowWidth: endCol - finalStart + 1,
        isFinalStep: true,
      });
      break;
    }
  }

  return {
    kind: 'spanish_division',
    dividend,
    divisor,
    quotient,
    remainder,
    dividendDigits,
    quotientDigits,
    steps,
  };
}

export function buildAlgorithmModel(challenge: GimnasioChallenge): AlgorithmModel {
  const spec = challenge.manipulativeSpec;

  if (spec.kind === 'base_10') {
    if (spec.mode === 'add' || spec.mode === 'sub') {
      const op: '+' | '−' = spec.mode === 'add' ? '+' : '−';
      const ans = spec.mode === 'add' ? spec.a + spec.b : spec.a - spec.b;
      const maxVal = Math.max(spec.a, spec.b, ans);
      const colLabels: PlaceColumnLabel[] =
        maxVal >= 1000 ? ['UM', 'C', 'D', 'U'] : maxVal >= 100 ? ['C', 'D', 'U'] : ['D', 'U'];
      const topDigits = numberToAlignedDigits(spec.a, colLabels, 0);
      const bottomDigits = numberToAlignedDigits(spec.b, colLabels, 0);
      const expectedResult = numberToAlignedDigits(ans, colLabels, 0);
      const expectedCarries =
        op === '+' ? computeAddCarries(topDigits, bottomDigits, colLabels) : computeSubBorrows(topDigits, bottomDigits, colLabels);

      return {
        kind: 'vertical_add_sub',
        op,
        colLabels,
        topDigits,
        bottomDigits,
        expectedResult,
        expectedCarries,
        isDecimal: false,
        scaleFactor: 1,
        aNum: spec.a,
        bNum: spec.b,
      };
    }

    if (spec.mode === 'cdu_zeros') {
      const colLabels: PlaceColumnLabel[] = ['C', 'D', 'U'];
      return {
        kind: 'place_value',
        colLabels,
        expectedDigits: numberToAlignedDigits(spec.a, colLabels, 0),
      };
    }

    if (spec.mode === 'repeated_add') {
      const groups = spec.groups || 3;
      const perGroup = spec.perGroup || 5;
      return {
        kind: 'repeated_add',
        groups,
        perGroup,
        expectedTotal: groups * perGroup,
      };
    }
  }

  if (spec.kind === 'tabla_decimal') {
    if (spec.mode === 'tenths_line' || spec.mode === 'add_sub') {
      const op: '+' | '−' = spec.op === '-' ? '−' : '+';
      const bVal = spec.b || 0;
      const decPlaces = spec.mode === 'tenths_line' ? 1 : 2;
      const scale = decPlaces === 2 ? 100 : 10;
      const ans =
        op === '+'
          ? Math.round((spec.a + bVal) * scale) / scale
          : Math.round((spec.a - bVal) * scale) / scale;
      const maxVal = Math.max(spec.a, bVal, ans);
      const colLabels: PlaceColumnLabel[] =
        decPlaces === 1
          ? maxVal >= 10
            ? ['D', 'U', ',', 'd']
            : ['U', ',', 'd']
          : maxVal >= 10
          ? ['D', 'U', ',', 'd', 'c']
          : ['U', ',', 'd', 'c'];

      const topDigits = numberToAlignedDigits(spec.a, colLabels, decPlaces);
      const bottomDigits = numberToAlignedDigits(bVal, colLabels, decPlaces);
      const expectedResult = numberToAlignedDigits(ans, colLabels, decPlaces);
      const expectedCarries =
        op === '+' ? computeAddCarries(topDigits, bottomDigits, colLabels) : computeSubBorrows(topDigits, bottomDigits, colLabels);

      return {
        kind: 'vertical_add_sub',
        op,
        colLabels,
        topDigits,
        bottomDigits,
        expectedResult,
        expectedCarries,
        isDecimal: true,
        scaleFactor: scale,
        aNum: spec.a,
        bNum: bVal,
      };
    }

    if (spec.mode === 'hundredths_table') {
      const colLabels: PlaceColumnLabel[] = ['U', ',', 'd', 'c'];
      return {
        kind: 'place_value',
        colLabels,
        expectedDigits: numberToAlignedDigits(spec.a, colLabels, 2),
      };
    }

    if (spec.mode === 'mult') {
      const bVal = spec.b || 2;
      const ans = Math.round(spec.a * bVal * 100) / 100;
      const maxInt = Math.floor(Math.max(spec.a, ans));
      const colLabels: PlaceColumnLabel[] =
        maxInt >= 10 ? ['D', 'U', ',', 'd', 'c'] : ['U', ',', 'd', 'c'];
      const topDigits = numberToAlignedDigits(spec.a, colLabels, 2);
      const bottomDigits = padLeft([String(bVal)], colLabels.length, '');
      const expectedResult = numberToAlignedDigits(ans, colLabels, 2);

      // Compute carries as if integer multiplication (scaled by 100)
      const scaledInt = Math.round(spec.a * 100);
      const intCols = colLabels.filter((c) => c !== ',').length;
      const intDigits = padLeft(String(scaledInt).split(''), intCols, '');
      const carriesNoComma: (number | null)[] = Array(intCols).fill(null);
      let c = 0;
      for (let i = intCols - 1; i >= 0; i -= 1) {
        const d = Number(intDigits[i] || '0');
        const prod = d * bVal + c;
        c = Math.floor(prod / 10);
        if (c > 0 && i - 1 >= 0) carriesNoComma[i - 1] = c;
      }
      const expectedCarries: (number | null)[] = [];
      let ci = 0;
      for (const lbl of colLabels) {
        if (lbl === ',') expectedCarries.push(null);
        else {
          expectedCarries.push(carriesNoComma[ci] ?? null);
          ci += 1;
        }
      }

      return {
        kind: 'vertical_mult',
        colLabels,
        topDigits,
        bottomDigits,
        expectedCarries,
        partialRows: [],
        expectedResult,
        isTwoDigitMultiplier: false,
        isDecimal: true,
        decimalPlaces: 2,
        subAreas: [],
      };
    }

    if (spec.mode === 'div_dec') {
      const dividendDec = spec.dividendDecimals ?? (Number.isInteger(spec.a * 10) ? 1 : 2);
      const divisorDec =
        spec.divisorDecimals ?? (Number.isInteger((spec.b || 1) * 10) ? 1 : 2);
      const scalePow10: 10 | 100 =
        spec.scalePow10 === 100 || Math.max(dividendDec, divisorDec) >= 2 ? 100 : 10;
      const aScaled = Math.round(spec.a * scalePow10);
      const bScaled = Math.max(1, Math.round((spec.b || 1) * scalePow10));
      const aOrigStr = formatCleanEsDecimal(spec.a, Math.max(1, dividendDec));
      const bOrigStr = formatCleanEsDecimal(spec.b || 1, Math.max(1, divisorDec));
      const model = buildSpanishDivisionTrace(aScaled, bScaled);
      return {
        ...model,
        transformedNote: `${aOrigStr} ÷ ${bOrigStr}  →  ×${scalePow10}  →  ${aScaled} ÷ ${bScaled}`,
        preShiftNote: `${aOrigStr} ÷ ${bOrigStr}`,
        preShiftDividendText: aOrigStr,
        preShiftDivisorText: bOrigStr,
        requiresDecimalShift: true,
        shiftFactor: scalePow10,
        bothHaveDecimals: dividendDec > 0 && divisorDec > 0,
        roundTo: spec.roundTo,
      };
    }

    // div_nat (6º S1)
    return {
      kind: 'direct_numeric',
      expectedText: challenge.answerText,
      allowComma: true,
      equationPrefix: `${formatCleanEsDecimal(spec.a, 2)} ÷ ${spec.b} =`,
    };
  }

  if (spec.kind === 'modelo_area') {
    const ans = spec.a * spec.b;
    const isTwoDigit = spec.b >= 10;
    const colCount = ans >= 1000 ? 4 : 3;
    const colLabels: PlaceColumnLabel[] =
      colCount === 4 ? ['UM', 'C', 'D', 'U'] : ['C', 'D', 'U'];

    const topDigits = numberToAlignedDigits(spec.a, colLabels, 0);
    const bottomDigits = numberToAlignedDigits(spec.b, colLabels, 0);
    const expectedResult = numberToAlignedDigits(ans, colLabels, 0);

    const nonZeroA = spec.splitA.filter((x) => x > 0);
    const nonZeroB = spec.splitB.filter((x) => x > 0);
    const subAreas: VerticalMultModel['subAreas'] = [];
    nonZeroB.forEach((valB, rIdx) => {
      nonZeroA.forEach((valA, cIdx) => {
        subAreas.push({
          key: `${rIdx}_${cIdx}`,
          aPart: valA,
          bPart: valB,
          expected: valA * valB,
        });
      });
    });

    if (!isTwoDigit) {
      const expectedCarries: (number | null)[] = Array(colLabels.length).fill(null);
      let c = 0;
      for (let i = colLabels.length - 1; i >= 0; i -= 1) {
        const d = Number(topDigits[i] || '0');
        const prod = d * spec.b + c;
        c = Math.floor(prod / 10);
        if (c > 0 && i - 1 >= 0) expectedCarries[i - 1] = c;
      }
      return {
        kind: 'vertical_mult',
        colLabels,
        topDigits,
        bottomDigits,
        expectedCarries,
        partialRows: [],
        expectedResult,
        isTwoDigitMultiplier: false,
        isDecimal: false,
        decimalPlaces: 0,
        subAreas,
      };
    }

    // 2-digit multiplier: partial row 0 (units of b), partial row 1 (tens of b shifted 1 left)
    const bUnits = spec.b % 10;
    const bTens = Math.floor(spec.b / 10);
    const p1 = spec.a * bUnits;
    const p2 = spec.a * bTens;
    const p1Digits = padLeft(String(p1).split(''), colLabels.length, '');
    const p2Raw = String(p2).split('');
    const p2Digits = [...padLeft(p2Raw, colLabels.length - 1, ''), '·'];

    return {
      kind: 'vertical_mult',
      colLabels,
      topDigits,
      bottomDigits,
      expectedCarries: Array(colLabels.length).fill(null),
      partialRows: [
        { id: 'p0', shiftCols: 0, expectedDigits: p1Digits },
        { id: 'p1', shiftCols: 1, expectedDigits: p2Digits },
      ],
      expectedResult,
      isTwoDigitMultiplier: true,
      isDecimal: false,
      decimalPlaces: 0,
      subAreas,
    };
  }

  if (spec.kind === 'division_cdu') {
    if (spec.mode === 'proof') {
      return {
        kind: 'proof_division',
        divisor: spec.divisor,
        quotient: spec.quotient,
        remainder: spec.remainder,
        expectedDividend: spec.dividend,
        expectedProduct: spec.divisor * spec.quotient,
      };
    }
    return buildSpanishDivisionTrace(spec.dividend, spec.divisor);
  }

  if (spec.kind === 'tiras_fracciones') {
    const parts = challenge.answerText.split('/');
    if (parts.length === 2) {
      return {
        kind: 'fraction_input',
        expectedNum: Number(parts[0]),
        expectedDen: Number(parts[1]),
        requireSimplified: spec.mode === 'diff_den' || spec.mode === 'div_frac' || spec.mode === 'equiv',
      };
    }
    return {
      kind: 'direct_numeric',
      expectedText: challenge.answerText,
      allowComma: false,
    };
  }

  if (spec.kind === 'cuadricula_10x10') {
    if (spec.mode === 'frac_mult' || (spec.mode === 'equiv_pct' && challenge.answerText.includes('/'))) {
      const [n, d] = challenge.answerText.split('/').map(Number);
      return {
        kind: 'fraction_input',
        expectedNum: n,
        expectedDen: d,
        requireSimplified: true,
      };
    }
    if (spec.mode === 'equiv_pct') {
      return {
        kind: 'direct_numeric',
        expectedText: challenge.answerText.replace('%', ''),
        allowComma: false,
        suffix: '%',
      };
    }
    return {
      kind: 'direct_numeric',
      expectedText: challenge.answerText,
      allowComma: false,
    };
  }

  if (spec.kind === 'jerarquia') {
    return {
      kind: 'hierarchy',
      expression: spec.expression,
      firstStepLabel: spec.firstStepLabel,
      expectedFirst: spec.firstStepValue,
      expectedFinal: spec.finalValue,
    };
  }

  // ten_frames, tabla_100, tabla_pitagorica
  let eqPrefix = '';
  if (spec.kind === 'tabla_pitagorica') {
    if (spec.mode === 'mult') eqPrefix = `${spec.a} × ${spec.b} =`;
    else if (spec.mode === 'comm_x10') {
      const numMatch = challenge.prompt.match(/(\d+)\s*×\s*(\d+)/);
      eqPrefix = numMatch ? `${numMatch[1]} × ${numMatch[2]} =` : '';
    } else if (spec.mode === 'div_inverse') eqPrefix = `${spec.a * spec.b} ÷ ${spec.a} =`;
  } else if (spec.kind === 'ten_frames') {
    if (spec.mode === 'make10') eqPrefix = `${spec.a} + [ ? ] = 10`;
    else if (spec.mode === 'add20' || spec.mode === 'double_near') eqPrefix = `${spec.a} + ${spec.b} =`;
    else if (spec.mode === 'sub_cross') eqPrefix = `${spec.a} − ${spec.b} =`;
    else if (spec.mode === 'three_addends') eqPrefix = `${spec.a} + ${spec.c} + ${spec.b} =`;
  } else if (spec.kind === 'tabla_100') {
    if (spec.mode === 'amigos_100') eqPrefix = `${spec.start} + [ ? ] = 100`;
    else if (spec.mode === 'decenas') {
      const d = spec.deltas[0] || 0;
      eqPrefix = `${spec.start} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} =`;
    }
  }

  return {
    kind: 'direct_numeric',
    expectedText: challenge.answerText,
    allowComma: false,
    equationPrefix: eqPrefix || undefined,
  };
}

export interface AlgorithmInputState {
  // Cell map: e.g. res_0, carry_1, p0_2, div_step_0_1, div_q_0, pv_0, rep_0, rep_total, frac_n, frac_d, jer_1, jer_2, direct, proof_prod, proof_d
  cells: Record<string, string>;
}

function normalizeEsNumText(raw: string): string {
  return raw.replace(/\./g, '').replace(/\s+/g, '').trim();
}

export function validateAlgorithmAndManipulative(
  challenge: GimnasioChallenge,
  model: AlgorithmModel,
  input: AlgorithmInputState,
  activeVisual: boolean,
  manipSnapshot: ManipulativeSyncSnapshot | null,
  locale: SupportedLocale
): ValidationOutcome {
  const errorCells: Record<string, boolean> = {};
  const errorSubAreas: Record<string, boolean> = {};
  const errorBlocks: Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean> = {
    C: false,
    D: false,
    U: false,
    trays: false,
    tabla_100: false,
    tabla_decimal: false,
  };
  const reasons: string[] = [];

  const getCell = (k: string) => (input.cells[k] || '').trim();

  if (model.kind === 'vertical_add_sub') {
    const len = model.colLabels.length;
    // Check result row right-to-left
    let anyColError = false;
    for (let i = len - 1; i >= 0; i -= 1) {
      const lbl = model.colLabels[i];
      if (lbl === ',') continue;
      const got = getCell(`res_${i}`);
      const exp = model.expectedResult[i];
      const normalizedGot = exp === '' && got === '0' ? '' : got;
      const normalizedExp = exp === '' ? '' : exp;
      if (normalizedGot !== normalizedExp) {
        errorCells[`res_${i}`] = true;
        anyColError = true;
        if (!reasons.length) {
          const colName =
            lbl === 'UM'
              ? 'Millares (UM)'
              : lbl === 'C'
              ? 'Centenas (C)'
              : lbl === 'D'
              ? 'Decenas (D)'
              : lbl === 'U'
              ? 'Unidades (U)'
              : lbl === 'd'
              ? 'Décimas (d)'
              : 'Centésimas (c)';
          reasons.push(
            pickL(
              {
                es: `Revisa la columna ${colName} en el resultado.`,
                eu: `Berrikusi ${colName} zutabea emaitzan.`,
                ca: `Revisa la columna ${colName} al resultat.`,
                gl: `Revisa a columna ${colName} no resultado.`,
              },
              locale
            )
          );
        }
      }
      // If student typed an incorrect carry, flag it too
      const carryGot = getCell(`carry_${i}`);
      const carryExp = model.expectedCarries[i];
      if (carryGot !== '' && Number(carryGot) !== (carryExp ?? 0)) {
        errorCells[`carry_${i}`] = true;
        anyColError = true;
      }
    }

    // Manipulative coherence check when activeVisual and base_10
    let manipPendingOnly = false;
    if (activeVisual && manipSnapshot && (manipSnapshot.kind === 'base10_sub' || manipSnapshot.kind === 'base10_add')) {
      if (manipSnapshot.kind === 'base10_sub') {
        const subC = Math.floor(model.bNum / 100);
        const subD = Math.floor((model.bNum % 100) / 10);
        const subU = model.bNum % 10;
        const cOk = (manipSnapshot.crossedC || 0) === subC;
        const dOk = (manipSnapshot.crossedD || 0) === subD;
        const uOk = (manipSnapshot.crossedU || 0) === subU;
        if (!cOk || !dOk || !uOk) {
          if (!cOk) errorBlocks.C = true;
          if (!dOk) errorBlocks.D = true;
          if (!uOk) errorBlocks.U = true;
          const untouched =
            (manipSnapshot.crossedC || 0) === 0 &&
            (manipSnapshot.crossedD || 0) === 0 &&
            (manipSnapshot.crossedU || 0) === 0;
          if (!anyColError && untouched) {
            manipPendingOnly = true;
          }
          reasons.push(
            pickL(
              {
                es: `En los bloques Base 10 debes tachar exactamente ${subC > 0 ? `${subC} C, ` : ''}${subD} D y ${subU} U.`,
                eu: `10 oinarriko blokeetan zehatz-mehatz ${subC > 0 ? `${subC} E, ` : ''}${subD} H eta ${subU} B tatxatu behar dituzu.`,
                ca: `Als blocs Base 10 has de ratllar exactament ${subC > 0 ? `${subC} C, ` : ''}${subD} D i ${subU} U.`,
                gl: `Nos bloques Base 10 debes tachar exactamente ${subC > 0 ? `${subC} C, ` : ''}${subD} D e ${subU} U.`,
              },
              locale
            )
          );
        }
      } else if (manipSnapshot.kind === 'base10_add') {
        if (manipSnapshot.phase === 'build') {
          errorBlocks.trays = true;
          if (!anyColError) manipPendingOnly = true;
          const bothReady = Boolean(manipSnapshot.sum1Ok && manipSnapshot.sum2Ok);
          reasons.push(
            pickL(
              bothReady
                ? {
                    es: '¡Sumandos construidos! Pulsa «Juntar sumandos» en el taller visual para unirlos.',
                    eu: 'Batugaiak osatuta! Sakatu «Batugaiak elkartu» tailer bisualean.',
                    ca: 'Sumands construïts! Prem «Ajuntar sumands» al taller visual per unir-los.',
                    gl: 'Sumandos construídos! Preme «Xuntar sumandos» no obradoiro visual para unilos.',
                  }
                : {
                    es: 'Construye ambos sumandos con los bloques naranjas y azules y pulsa «Juntar sumandos».',
                    eu: 'Osatu bi batugaiak bloke laranja eta urdinekin eta sakatu «Batugaiak elkartu».',
                    ca: 'Construeix tots dos sumands amb els blocs taronges i blaus i prem «Ajuntar sumands».',
                    gl: 'Constrúe ambos os sumandos cos bloques laranxas e azuis e preme «Xuntar sumandos».',
                  },
              locale
            )
          );
        } else {
          const uOverflow = (manipSnapshot.colU || 0) >= 10;
          const dOverflow = (manipSnapshot.colD || 0) >= 10;
          if (uOverflow || dOverflow) {
            if (uOverflow) errorBlocks.U = true;
            if (dOverflow) errorBlocks.D = true;
            if (!anyColError) manipPendingOnly = true;
            reasons.push(
              pickL(
                {
                  es: uOverflow
                    ? 'Tienes 10 o más cubos sueltos: pulsa «← Agrupar 10 U en 1 D» debajo de la columna U.'
                    : 'Tienes 10 o más barras: pulsa «← Agrupar 10 D en 1 C» debajo de la columna D.',
                  eu: uOverflow
                    ? '10 kubo edo gehiago dituzu: sakatu «← Bildu 10 B → 1 H» U zutabearen azpian.'
                    : '10 barra edo gehiago dituzu: sakatu «← Bildu 10 H → 1 E» D zutabearen azpian.',
                  ca: uOverflow
                    ? 'Tens 10 o més cubs: prem «← Agrupar 10 U en 1 D» sota la columna U.'
                    : 'Tens 10 o més barres: prem «← Agrupar 10 D en 1 C» sota la columna D.',
                  gl: uOverflow
                    ? 'Tes 10 ou máis cubos: preme «← Agrupar 10 U en 1 D» baixo a columna U.'
                    : 'Tes 10 ou máis barras: preme «← Agrupar 10 D en 1 C» baixo a columna D.',
                },
                locale
              )
            );
          }
        }
      }
    } else if (activeVisual && manipSnapshot?.kind === 'tabla100_add_sub') {
      if (manipSnapshot.hasMoved && manipSnapshot.cursor !== manipSnapshot.expectedTarget) {
        errorBlocks.tabla_100 = true;
        reasons.push(
          pickL(
            {
              es: `Tu recorrido en la Tabla del 100 terminó en ${manipSnapshot.cursor}, revisa los saltos.`,
              eu: `100eko Taulan zure ibilbidea ${manipSnapshot.cursor}(e)n amaitu da, berrikusi jauziak.`,
              ca: `El teu recorregut a la Taula del 100 ha acabat al ${manipSnapshot.cursor}, revisa els salts.`,
              gl: `O teu percorrido na Táboa do 100 rematou no ${manipSnapshot.cursor}, revisa os saltos.`,
            },
            locale
          )
        );
      }
    }

    const isValid = !anyColError && reasons.length === 0;
    return {
      isValid,
      numbersCorrect: !anyColError,
      manipulativePendingOnly: !isValid && manipPendingOnly,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: reasons[0] || null,
    };
  }

  if (model.kind === 'repeated_add') {
    let anyErr = false;
    for (let g = 0; g < model.groups; g += 1) {
      const val = Number(getCell(`rep_${g}`));
      if (getCell(`rep_${g}`) === '' || val !== model.perGroup) {
        errorCells[`rep_${g}`] = true;
        anyErr = true;
      }
    }
    const totStr = getCell('rep_total');
    if (totStr === '' || Number(totStr) !== model.expectedTotal) {
      errorCells['rep_total'] = true;
      anyErr = true;
    }

    let manipPendingOnly = false;
    if (activeVisual && manipSnapshot?.kind === 'repeated_add' && manipSnapshot.groupCounts) {
      const traysOk =
        manipSnapshot.groupCounts.length === model.groups &&
        manipSnapshot.groupCounts.every((c) => c === model.perGroup);
      if (!traysOk) {
        errorBlocks.trays = true;
        const allZero = manipSnapshot.groupCounts.every((c) => c === 0);
        if (!anyErr && allZero) manipPendingOnly = true;
          reasons.push(
          pickL(
            {
              es: `Coloca ${model.perGroup} elementos dentro de cada uno de los ${model.groups} grupos.`,
              eu: `Jarri ${model.perGroup} elementu ${model.groups} taldeetako bakoitzean.`,
              ca: `Col·loca ${model.perGroup} elements dins de cadascun dels ${model.groups} grups.`,
              gl: `Coloca ${model.perGroup} elementos dentro de cada un dos ${model.groups} grupos.`,
            },
            locale
          )
        );
      }
    } else if (activeVisual && manipSnapshot?.kind === 'tabla100_mult') {
      const sel = manipSnapshot.selectedMultiples || [];
      const exp = manipSnapshot.expectedMultiples || [];
      const allMarked = exp.length > 0 && exp.every((m) => sel.includes(m));
      if (!allMarked) {
        errorBlocks.tabla_100 = true;
        if (!anyErr && sel.length === 0) manipPendingOnly = true;
        reasons.push(
          pickL(
            {
              es: `Ilumina todos los saltos en la Tabla del 100 (${sel.length}/${exp.length}).`,
              eu: `Argiztatu jauzi guztiak 100eko Taulan (${sel.length}/${exp.length}).`,
              ca: `Il·lumina tots els salts a la Taula del 100 (${sel.length}/${exp.length}).`,
              gl: `Ilumina todos os saltos na Táboa do 100 (${sel.length}/${exp.length}).`,
            },
            locale
          )
        );
      }
    }
    if (anyErr) {
      reasons.unshift(
        pickL(
          {
            es: 'Revisa los sumandos iguales o el total de la suma.',
            eu: 'Berrikusi batugai berdinak edo guztirakoa.',
            ca: 'Revisa els sumands iguals o el total de la suma.',
            gl: 'Revisa os sumandos iguais ou o total da suma.',
          },
          locale
        )
      );
    }
    return {
      isValid: !anyErr && reasons.length === 0,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: !anyErr && manipPendingOnly,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: reasons[0] || null,
    };
  }

  if (model.kind === 'vertical_mult') {
    let anyErr = false;
    let manipPendingOnly = false;

    // 1. Validate subAreas if activeVisual and subAreas exist
    if (activeVisual && model.subAreas.length > 0 && manipSnapshot?.kind === 'modelo_area') {
      let anySubErr = false;
      let anySubFilled = false;
      for (const sa of model.subAreas) {
        const raw = (manipSnapshot.subAreaInputs?.[sa.key] || '').trim();
        if (raw !== '') anySubFilled = true;
        if (raw === '' || Number(raw) !== sa.expected) {
          errorSubAreas[sa.key] = true;
          anySubErr = true;
        }
      }
      if (anySubErr) {
        reasons.push(
          pickL(
            {
              es: 'Completa correctamente las cajas parciales del Modelo de Área.',
              eu: 'Osatu zuzen Eremu Ereduko kutxa partzialak.',
              ca: 'Completa correctament les caixes parcials del Model d’Àrea.',
              gl: 'Completa correctamente as caixas parciais do Modelo de Área.',
            },
            locale
          )
        );
      }
      if (!anySubFilled && anySubErr) manipPendingOnly = true;
    }

    // 2. Validate partial rows if 2-digit multiplier
    if (model.isTwoDigitMultiplier) {
      model.partialRows.forEach((pr, rIdx) => {
        pr.expectedDigits.forEach((exp, colIdx) => {
          if (exp === '·') return;
          const got = getCell(`${pr.id}_${colIdx}`);
          const normGot = exp === '' && got === '0' ? '' : got;
          if (normGot !== exp) {
            errorCells[`${pr.id}_${colIdx}`] = true;
            anyErr = true;
            if (!reasons.length) {
              reasons.push(
                pickL(
                  {
                    es:
                      rIdx === 0
                        ? 'Revisa la primera fila de producto parcial (multiplicación por las unidades).'
                        : 'Revisa la segunda fila (producto por las decenas, desplazado a la izquierda).',
                    eu:
                      rIdx === 0
                        ? 'Berrikusi lehen biderkadura partzialaren errenkada.'
                        : 'Berrikusi bigarren errenkada (hamarrekoena, ezkerrera mugituta).',
                    ca:
                      rIdx === 0
                        ? 'Revisa la primera fila del producte parcial (unitats).'
                        : 'Revisa la segona fila (desenes, desplaçada a l’esquerra).',
                    gl:
                      rIdx === 0
                        ? 'Revisa a primeira fila do produto parcial (unidades).'
                        : 'Revisa a segunda fila (decenas, desprazada á esquerda).',
                  },
                  locale
                )
              );
            }
          }
        });
      });
    }

    // 3. Validate final result row
    const len = model.colLabels.length;
    for (let i = len - 1; i >= 0; i -= 1) {
      const lbl = model.colLabels[i];
      if (lbl === ',') continue;
      const got = getCell(`res_${i}`);
      const exp = model.expectedResult[i];
      // For decimal mult, allow trailing 0 in 'c' to be omitted if user omitted it and wrote e.g. 5,8
      const normGot = exp === '' && got === '0' ? '' : got;
      const allowOmitTrailingZero = model.isDecimal && lbl === 'c' && exp === '0' && got === '';
      if (normGot !== exp && !allowOmitTrailingZero) {
        errorCells[`res_${i}`] = true;
        anyErr = true;
        if (!reasons.length) {
          reasons.push(
            pickL(
              {
                es: `Revisa la cifra de la columna ${lbl} en el resultado final.`,
                eu: `Berrikusi ${lbl} zutabeko zifra azken emaitzan.`,
                ca: `Revisa la xifra de la columna ${lbl} al resultat final.`,
                gl: `Revisa a cifra da columna ${lbl} no resultado final.`,
              },
              locale
            )
          );
        }
      }
      const carryGot = getCell(`carry_${i}`);
      const carryExp = model.expectedCarries[i];
      if (!model.isTwoDigitMultiplier && carryGot !== '' && Number(carryGot) !== (carryExp ?? 0)) {
        errorCells[`carry_${i}`] = true;
        anyErr = true;
      }
    }

    if (anyErr) manipPendingOnly = false;
    const isValid = !anyErr && Object.keys(errorSubAreas).length === 0;
    return {
      isValid,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: !isValid && manipPendingOnly,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: reasons[0] || null,
    };
  }

  if (model.kind === 'spanish_division') {
    if (
      activeVisual &&
      model.requiresDecimalShift &&
      manipSnapshot?.kind === 'tabla_decimal_div' &&
      !manipSnapshot.shifted
    ) {
      const factor = model.shiftFactor || 10;
      errorBlocks.tabla_decimal = true;
      return {
        isValid: false,
        numbersCorrect: false,
        manipulativePendingOnly: true,
        errorCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: pickL(
          {
            es: `Primero pulsa «× ${factor} (quitar comas)» en la tabla decimal para eliminar la coma del divisor antes de dividir.`,
            eu: `Lehenengo sakatu «× ${factor} (komak kendu)» taula hamartarrean zatitu aurretik.`,
            ca: `Primer prem «× ${factor} (treure comes)» a la taula decimal per eliminar la coma del divisor abans de dividir.`,
            gl: `Primeiro preme «× ${factor} (quitar comas)» na táboa decimal para eliminar a coma do divisor antes de dividir.`,
          },
          locale
        ),
      };
    }

    let anyErr = false;

    // 1. Quotient digits
    model.quotientDigits.forEach((expDigit, qIdx) => {
      const got = getCell(`div_q_${qIdx}`);
      if (got !== expDigit) {
        errorCells[`div_q_${qIdx}`] = true;
        anyErr = true;
      }
    });

    // 2. Each partial step row under dividend
    model.steps.forEach((st) => {
      const rowDigits: string[] = [];
      let allEmpty = true;
      for (let c = st.startCol; c <= st.endCol; c += 1) {
        const val = getCell(`div_s_${st.stepIndex}_${c}`);
        if (val !== '') allEmpty = false;
        rowDigits.push(val);
      }
      const parsed = Number(rowDigits.join('') || '-1');
      if (allEmpty || parsed !== st.rowValue) {
        for (let c = st.startCol; c <= st.endCol; c += 1) {
          errorCells[`div_s_${st.stepIndex}_${c}`] = true;
        }
        anyErr = true;
      }
    });

    if (anyErr) {
      const qWrong = model.quotientDigits.some((_, qIdx) => errorCells[`div_q_${qIdx}`]);
      reasons.push(
        pickL(
          {
            es: qWrong
              ? 'Revisa las cifras del cociente o los restos parciales debajo del dividendo.'
              : 'El cociente va bien; revisa las casillas de los restos parciales bajo el dividendo.',
            eu: qWrong
              ? 'Berrikusi zatidurako zifrak edo hondar partzialak.'
              : 'Zatidura ondo dago; berrikusi zatikizunaren azpiko hondar partzialak.',
            ca: qWrong
              ? 'Revisa les xifres del quocient o els residus parcials sota el dividend.'
              : 'El quocient va bé; revisa els residus parcials sota el dividend.',
            gl: qWrong
              ? 'Revisa as cifras do cociente ou os restos parciais baixo o dividendo.'
              : 'O cociente vai ben; revisa os restos parciais baixo o dividendo.',
          },
          locale
        )
      );
    }

    let manipPendingOnly = false;
    if (activeVisual && challenge.manipulativeSpec.kind === 'division_cdu' && manipSnapshot?.kind === 'division_cdu') {
      const traysOk =
        (manipSnapshot.unsharedTotal || 0) === 0 &&
        (manipSnapshot.perTrayTotal || 0) === model.quotient &&
        (manipSnapshot.remainderPool || 0) === model.remainder;
      if (!traysOk) {
        errorBlocks.trays = true;
        const untouched = (manipSnapshot.perTrayTotal || 0) === 0 && (manipSnapshot.remainderPool || 0) === 0;
        if (!anyErr && untouched) manipPendingOnly = true;
        reasons.push(
          pickL(
            {
              es: 'Completa el reparto de bloques Base 10 en las bandejas (canjeando si sobran bloques sin poder repartir).',
              eu: 'Osatu 10 oinarriko blokeen banaketa erretiluetan.',
              ca: 'Completa el repartiment de blocs Base 10 a les safates (bescanviant si sobren blocs).',
              gl: 'Completa o reparto de bloques Base 10 nas bandexas.',
            },
            locale
          )
        );
      }
    }

    return {
      isValid: !anyErr && reasons.length === 0,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: !anyErr && manipPendingOnly,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: reasons[0] || null,
    };
  }

  if (model.kind === 'proof_division') {
    let anyErr = false;
    const prodGot = normalizeEsNumText(getCell('proof_prod'));
    const dGot = normalizeEsNumText(getCell('proof_d'));
    if (prodGot === '' || Number(prodGot) !== model.expectedProduct) {
      errorCells['proof_prod'] = true;
      anyErr = true;
    }
    if (dGot === '' || Number(dGot) !== model.expectedDividend) {
      errorCells['proof_d'] = true;
      anyErr = true;
    }
    return {
      isValid: !anyErr,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: false,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: anyErr
        ? pickL(
            {
              es: `Recuerda: primero multiplica ${model.divisor} × ${model.quotient}, y luego suma el resto (${model.remainder}).`,
              eu: `Gogoratu: lehenengo ${model.divisor} × ${model.quotient} biderkatu, eta gero hondarra (${model.remainder}) batu.`,
              ca: `Recorda: primer multiplica ${model.divisor} × ${model.quotient}, i després suma el residu (${model.remainder}).`,
              gl: `Lembra: primeiro multiplica ${model.divisor} × ${model.quotient}, e logo suma o resto (${model.remainder}).`,
            },
            locale
          )
        : null,
    };
  }

  if (model.kind === 'place_value') {
    let anyErr = false;
    model.colLabels.forEach((lbl, i) => {
      if (lbl === ',') return;
      const got = getCell(`pv_${i}`);
      const exp = model.expectedDigits[i] || '0';
      if (got !== exp) {
        errorCells[`pv_${i}`] = true;
        anyErr = true;
      }
    });
    return {
      isValid: !anyErr,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: false,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: anyErr
        ? pickL(
            {
              es: 'Revisa las cifras resaltadas en la tabla posicional (presta atención a los ceros).',
              eu: 'Berrikusi posizio-taulan nabarmendutako zifrak (adi zeroei).',
              ca: 'Revisa les xifres ressaltades a la taula posicional (para atenció als zeros).',
              gl: 'Revisa as cifras resaltadas na táboa posicional (presta atención aos ceros).',
            },
            locale
          )
        : null,
    };
  }

  if (model.kind === 'fraction_input') {
    const nStr = getCell('frac_n');
    const dStr = getCell('frac_d');
    const nVal = Number(nStr);
    const dVal = Number(dStr);
    if (nStr === '' || dStr === '' || dVal === 0) {
      if (nStr === '') errorCells['frac_n'] = true;
      if (dStr === '' || dVal === 0) errorCells['frac_d'] = true;
      return {
        isValid: false,
        numbersCorrect: false,
        manipulativePendingOnly: false,
        errorCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: pickL(
          {
            es: 'Escribe tanto el numerador como el denominador.',
            eu: 'Idatzi zenbakitzailea eta izendatzailea.',
            ca: 'Escriu tant el numerador com el denominador.',
            gl: 'Escribe tanto o numerador como o denominador.',
          },
          locale
        ),
      };
    }

    const exactMatch = nVal === model.expectedNum && dVal === model.expectedDen;
    const equivalent = nVal * model.expectedDen === model.expectedNum * dVal;
    if (exactMatch) {
      return {
        isValid: true,
        numbersCorrect: true,
        manipulativePendingOnly: false,
        errorCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: null,
      };
    }
    if (equivalent && model.requireSimplified) {
      errorCells['frac_n'] = true;
      errorCells['frac_d'] = true;
      return {
        isValid: false,
        numbersCorrect: false,
        manipulativePendingOnly: false,
        errorCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: pickL(
          {
            es: '¡Fracción equivalente! Ahora simplifícala hasta que sea irreducible.',
            eu: 'Zatiki baliokidea! Orain sinplifikatu zatiki laburtezina lortu arte.',
            ca: 'Fracció equivalent! Ara simplifica-la fins que sigui irreductible.',
            gl: 'Fracción equivalente! Agora simplifícaa ata que sexa irredutible.',
          },
          locale
        ),
      };
    }
    if (equivalent && !model.requireSimplified) {
      return {
        isValid: true,
        numbersCorrect: true,
        manipulativePendingOnly: false,
        errorCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: null,
      };
    }

    errorCells['frac_n'] = true;
    errorCells['frac_d'] = true;
    return {
      isValid: false,
      numbersCorrect: false,
      manipulativePendingOnly: false,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: pickL(
        {
          es: 'Comprueba el numerador y el denominador de tu fracción.',
          eu: 'Egiaztatu zure zatikiaren zenbakitzailea eta izendatzailea.',
          ca: 'Comprova el numerador i el denominador de la teva fracció.',
          gl: 'Comproba o numerador e o denominador da túa fracción.',
        },
        locale
      ),
    };
  }

  if (model.kind === 'hierarchy') {
    const s1 = normalizeEsNumText(getCell('jer_1'));
    const s2 = normalizeEsNumText(getCell('jer_2'));
    let anyErr = false;
    if (s1 === '' || Number(s1) !== model.expectedFirst) {
      errorCells['jer_1'] = true;
      anyErr = true;
    }
    if (s2 === '' || Number(s2) !== model.expectedFinal) {
      errorCells['jer_2'] = true;
      anyErr = true;
    }
    return {
      isValid: !anyErr,
      numbersCorrect: !anyErr,
      manipulativePendingOnly: false,
      errorCells,
      errorSubAreas,
      errorBlocks,
      feedbackMessage: anyErr
        ? pickL(
            {
              es: errorCells['jer_1']
                ? 'Empieza resolviendo primero la operación dentro del paréntesis.'
                : 'El paréntesis está bien; revisa el orden entre × y + / − para el resultado final.',
              eu: errorCells['jer_1']
                ? 'Hasi parentesi barruko eragiketa ebazten.'
                : 'Parentesia ondo dago; berrikusi × eta + / − ordena.',
              ca: errorCells['jer_1']
                ? 'Comença resolent primer l’operació dins del parèntesi.'
                : 'El parèntesi està bé; revisa l’ordre entre × i + / − per al resultat final.',
              gl: errorCells['jer_1']
                ? 'Comeza resolvendo primeiro a operación dentro da paréntese.'
                : 'A paréntese está ben; revisa a orde entre × e + / −.',
            },
            locale
          )
        : null,
    };
  }

  // direct_numeric
  const rawGot = normalizeEsNumText(getCell('direct'));
  const rawExp = normalizeEsNumText(model.expectedText);
  const numGot = Number(rawGot.replace(',', '.'));
  const numExp = Number(rawExp.replace(',', '.'));
  const ok =
    rawGot !== '' &&
    !Number.isNaN(numGot) &&
    !Number.isNaN(numExp) &&
    Math.abs(numGot - numExp) < 1e-6;

  if (!ok) errorCells['direct'] = true;

  let manipPendingOnly = false;
  if (activeVisual && manipSnapshot?.kind === 'tabla100_mult') {
    const sel = manipSnapshot.selectedMultiples || [];
    const exp = manipSnapshot.expectedMultiples || [];
    const allMarked = exp.length > 0 && exp.every((m) => sel.includes(m));
    if (!allMarked) {
      errorBlocks.tabla_100 = true;
      if (ok && sel.length === 0) manipPendingOnly = true;
      reasons.push(
        pickL(
          {
            es: `Ilumina todos los saltos de la tabla en la Tabla del 100 (${sel.length}/${exp.length}).`,
            eu: `Argiztatu taulako jauzi guztiak 100eko Taulan (${sel.length}/${exp.length}).`,
            ca: `Il·lumina tots els salts a la Taula del 100 (${sel.length}/${exp.length}).`,
            gl: `Ilumina todos os saltos na Táboa do 100 (${sel.length}/${exp.length}).`,
          },
          locale
        )
      );
    }
  } else if (activeVisual && manipSnapshot?.kind === 'tabla100_add_sub') {
    if (manipSnapshot.hasMoved && manipSnapshot.cursor !== manipSnapshot.expectedTarget) {
      errorBlocks.tabla_100 = true;
      reasons.push(
        pickL(
          {
            es: `Tu recorrido en la Tabla del 100 terminó en ${manipSnapshot.cursor}, revisa los saltos.`,
            eu: `100eko Taulan zure ibilbidea ${manipSnapshot.cursor}(e)n amaitu da, berrikusi jauziak.`,
            ca: `El teu recorregut a la Taula del 100 ha acabat al ${manipSnapshot.cursor}, revisa els salts.`,
            gl: `O teu percorrido na Táboa do 100 rematou no ${manipSnapshot.cursor}, revisa os saltos.`,
          },
          locale
        )
      );
    }
  }

  if (!ok) {
    reasons.unshift(
      pickL(
        {
          es: 'Ese número no coincide. Revisa tu cálculo o apóyate en la ayuda visual.',
          eu: 'Zenbaki hori ez dator bat. Berrikusi kalkulua edo erabili laguntza bisuala.',
          ca: 'Aquest nombre no coincideix. Revisa el càlcul o recolza’t en l’ajuda visual.',
          gl: 'Ese número non coincide. Revisa o cálculo ou apóiache na axuda visual.',
        },
        locale
      )
    );
  }

  const isValid = ok && reasons.length === 0;
  return {
    isValid,
    numbersCorrect: ok,
    manipulativePendingOnly: !isValid && manipPendingOnly,
    errorCells,
    errorSubAreas,
    errorBlocks,
    feedbackMessage: reasons[0] || null,
  };
}
