import type { GimnasioChallenge } from '../engine/generators/gimnasioGenerators';
import { formatCleanEsDecimal, pickL } from '../engine/generators/sharedRandom';
import type { SupportedLocale } from '../i18n';

export type PlaceColumnLabel = 'CM' | 'DM' | 'UM' | 'C' | 'D' | 'U' | ',' | 'd' | 'c';

const INT_PLACE_LABELS_RTL: PlaceColumnLabel[] = ['U', 'D', 'C', 'UM', 'DM', 'CM'];

export function buildIntegerColLabels(totalCols: number): PlaceColumnLabel[] {
  const safeCols = Math.max(1, totalCols);
  const labels: PlaceColumnLabel[] = [];
  for (let pos = safeCols - 1; pos >= 0; pos -= 1) {
    labels.push(INT_PLACE_LABELS_RTL[pos] ?? 'CM');
  }
  return labels;
}

export interface SubBorrowColumnState {
  origDigit: number;
  lentToRight: boolean;
  borrowedFromLeft: boolean;
  afterLending: number;
  effectiveTop: number;
  reducedDigit: number | null;
}

export interface VerticalAddSubModel {
  kind: 'vertical_add_sub';
  op: '+' | '−';
  colLabels: PlaceColumnLabel[];
  topDigits: string[];
  middleDigits?: string[];
  bottomDigits: string[];
  expectedResult: string[];
  expectedCarries: (number | null)[];
  subBorrowChain?: (SubBorrowColumnState | null)[];
  isDecimal: boolean;
  scaleFactor: 1 | 10 | 100;
  aNum: number;
  bNum: number;
  cNum?: number;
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
    inputBoxCount?: number;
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
  needsCommonDenominatorSteps?: boolean;
  lcmDen?: number;
  rawNum?: number;
  rawDen?: number;
  gcdFactor?: number;
  needsTwoStepSimplification?: boolean;
  operationKind?: 'mult' | 'div' | 'add_sub';
  formulaOperands?: {
    n1: number;
    d1: number;
    n2: number;
    d2: number;
    op: '+' | '-' | '×' | '÷';
  };
}

export interface HierarchyStepLine {
  id: string;
  ruleLabel: string;
  tokens: { text?: string; inputId?: string; expected?: number }[];
}

export interface HierarchyModel {
  kind: 'hierarchy';
  expression: string;
  firstStepLabel: string;
  expectedFirst: number;
  expectedFinal: number;
  hasParens?: boolean;
  lines?: HierarchyStepLine[];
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
  correctCells?: Record<string, boolean>;
  errorSubAreas: Record<string, boolean>;
  errorBlocks: Record<'C' | 'D' | 'U' | 'trays' | 'tabla_100' | 'tabla_decimal', boolean>;
  feedbackMessage: string | null;
  feedbackTone?: 'error' | 'info' | 'success';
  inlineBlock2Hint?: string | null;
  nextFocusCellId?: string | null;
  isStepPromptOnly?: boolean;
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

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return Math.max(1, x);
}

function lcmInt(a: number, b: number): number {
  const x = Math.abs(Math.round(a));
  const y = Math.abs(Math.round(b));
  if (x === 0 || y === 0) return 1;
  return (x * y) / gcdInt(x, y);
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

function computeAddCarries(
  top: string[],
  bottom: string[],
  colLabels: PlaceColumnLabel[],
  middle?: string[]
): (number | null)[] {
  const carries: (number | null)[] = Array(colLabels.length).fill(null);
  let carry = 0;
  for (let i = colLabels.length - 1; i >= 0; i -= 1) {
    if (colLabels[i] === ',') continue;
    const d1 = Number(top[i] || '0');
    const d2 = Number(bottom[i] || '0');
    const d3 = middle ? Number(middle[i] || '0') : 0;
    const sum = d1 + d2 + d3 + carry;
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

export function computeSubBorrowDetail(
  top: string[],
  bottom: string[],
  colLabels: PlaceColumnLabel[]
): { carries: (number | null)[]; chain: (SubBorrowColumnState | null)[] } {
  const borrows: (number | null)[] = Array(colLabels.length).fill(null);
  const chain: (SubBorrowColumnState | null)[] = Array(colLabels.length).fill(null);
  let borrowOut = 0;

  for (let i = colLabels.length - 1; i >= 0; i -= 1) {
    if (colLabels[i] === ',') continue;
    const origDigit = Number(top[i] || '0');
    const d2 = Number(bottom[i] || '0');
    const lentToRight = borrowOut === 1;
    const afterLending = origDigit - borrowOut;
    const borrowedFromLeft = afterLending < d2;
    const effectiveTop = afterLending + (borrowedFromLeft ? 10 : 0);

    let reducedDigit: number | null = null;
    if (lentToRight && borrowedFromLeft) {
      // Ej. 0 que presta 1 y recibe 10 -> 9; 2 que presta 1 y recibe 10 -> 1 (para 11)
      reducedDigit = (origDigit - 1 + 10) % 10;
    } else if (lentToRight) {
      reducedDigit = Math.max(0, origDigit - 1);
    } else if (borrowedFromLeft) {
      reducedDigit = origDigit;
    }

    chain[i] = {
      origDigit,
      lentToRight,
      borrowedFromLeft,
      afterLending,
      effectiveTop,
      reducedDigit,
    };

    if (borrowedFromLeft) {
      borrowOut = 1;
      let leftIdx = i - 1;
      while (leftIdx >= 0 && colLabels[leftIdx] === ',') leftIdx -= 1;
      if (leftIdx >= 0) borrows[leftIdx] = 1;
    } else {
      borrowOut = 0;
    }
  }

  return { carries: borrows, chain };
}

function computeSubBorrows(top: string[], bottom: string[], colLabels: PlaceColumnLabel[]): (number | null)[] {
  return computeSubBorrowDetail(top, bottom, colLabels).carries;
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
      const hasThird = spec.mode === 'add' && typeof spec.c === 'number';
      const cVal = hasThird ? spec.c! : undefined;
      const ans =
        spec.mode === 'add'
          ? spec.a + spec.b + (cVal ?? 0)
          : Math.max(0, spec.a - spec.b);
      const totalCols = Math.min(
        6,
        Math.max(
          2,
          String(Math.floor(Math.abs(spec.a))).length,
          String(Math.floor(Math.abs(spec.b))).length,
          cVal !== undefined ? String(Math.floor(Math.abs(cVal))).length : 0,
          String(Math.floor(Math.abs(ans))).length
        )
      );
      const colLabels = buildIntegerColLabels(totalCols);
      const topDigits = numberToAlignedDigits(spec.a, colLabels, 0);
      const middleDigits = cVal !== undefined ? numberToAlignedDigits(cVal, colLabels, 0) : undefined;
      const bottomDigits = numberToAlignedDigits(spec.b, colLabels, 0);
      const expectedResult = numberToAlignedDigits(ans, colLabels, 0);
      const subDetail = op === '−' ? computeSubBorrowDetail(topDigits, bottomDigits, colLabels) : null;
      const expectedCarries =
        op === '+'
          ? computeAddCarries(topDigits, bottomDigits, colLabels, middleDigits)
          : subDetail!.carries;

      return {
        kind: 'vertical_add_sub',
        op,
        colLabels,
        topDigits,
        middleDigits,
        bottomDigits,
        expectedResult,
        expectedCarries,
        subBorrowChain: subDetail?.chain,
        isDecimal: false,
        scaleFactor: 1,
        aNum: spec.a,
        bNum: spec.b,
        cNum: cVal,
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
      const subDetail = op === '−' ? computeSubBorrowDetail(topDigits, bottomDigits, colLabels) : null;
      const expectedCarries =
        op === '+' ? computeAddCarries(topDigits, bottomDigits, colLabels) : subDetail!.carries;

      return {
        kind: 'vertical_add_sub',
        op,
        colLabels,
        topDigits,
        bottomDigits,
        expectedResult,
        expectedCarries,
        subBorrowChain: subDetail?.chain,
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

    const bDigitsRtl = String(spec.b).split('').reverse().map(Number);
    const partialSpecs = isTwoDigit
      ? bDigitsRtl.map((digit, rowIndex) => {
          const prod = spec.a * digit;
          const prodStr = String(prod);
          const boxCount =
            digit === 0
              ? Math.max(prodStr.length, String(spec.a).length)
              : prodStr.length;
          const shiftedLen = prodStr.length + rowIndex;
          const totalRowSpan = boxCount + rowIndex;
          return { digit, rowIndex, prodStr, boxCount, shiftedLen, totalRowSpan };
        })
      : [];

    const totalCols = Math.max(
      String(spec.a).length,
      String(spec.b).length,
      String(ans).length,
      ...partialSpecs.map((ps) => Math.max(ps.shiftedLen, ps.totalRowSpan))
    );
    const colLabels = buildIntegerColLabels(totalCols);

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

    const partialRows = partialSpecs.map((ps) => {
      const digitsPart = padLeft(ps.prodStr.split(''), colLabels.length - ps.rowIndex, '');
      const shiftPart = Array<string>(ps.rowIndex).fill('·');
      return {
        id: `p${ps.rowIndex}`,
        shiftCols: ps.rowIndex,
        inputBoxCount: ps.boxCount,
        expectedDigits: [...digitsPart, ...shiftPart],
      };
    });

    return {
      kind: 'vertical_mult',
      colLabels,
      topDigits,
      bottomDigits,
      expectedCarries: Array(colLabels.length).fill(null),
      partialRows,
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
      const expectedNum = Number(parts[0]);
      const expectedDen = Number(parts[1]);
      const requireSimplified =
        spec.mode === 'diff_den' || spec.mode === 'div_frac' || spec.mode === 'equiv';

      if (spec.mode === 'diff_den' && spec.d2 && spec.n2 !== undefined) {
        const common = lcmInt(spec.d1, spec.d2);
        const aScaled = spec.n1 * (common / spec.d1);
        const bScaled = spec.n2 * (common / spec.d2);
        const rawNum = spec.op === '-' ? aScaled - bScaled : aScaled + bScaled;
        const rawDen = common;
        const g = gcdInt(rawNum, rawDen);
        return {
          kind: 'fraction_input',
          expectedNum: rawNum / g,
          expectedDen: rawDen / g,
          requireSimplified: true,
          needsCommonDenominatorSteps: true,
          lcmDen: common,
          rawNum,
          rawDen,
          gcdFactor: g,
          needsTwoStepSimplification: g > 1,
          operationKind: 'add_sub',
          formulaOperands: {
            n1: spec.n1,
            d1: spec.d1,
            n2: spec.n2,
            d2: spec.d2,
            op: spec.op === '-' ? '-' : '+',
          },
        };
      }

      if (spec.mode === 'div_frac' && spec.d2 && spec.n2 !== undefined) {
        const rawNum = spec.n1 * spec.d2;
        const rawDen = spec.d1 * spec.n2;
        const g = gcdInt(rawNum, rawDen);
        if (g > 1) {
          return {
            kind: 'fraction_input',
            expectedNum: rawNum / g,
            expectedDen: rawDen / g,
            requireSimplified: true,
            rawNum,
            rawDen,
            gcdFactor: g,
            needsTwoStepSimplification: true,
            operationKind: 'div',
            formulaOperands: {
              n1: spec.n1,
              d1: spec.d1,
              n2: spec.n2,
              d2: spec.d2,
              op: '÷',
            },
          };
        }
      }

      return {
        kind: 'fraction_input',
        expectedNum,
        expectedDen,
        requireSimplified,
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
      if (
        spec.mode === 'frac_mult' &&
        spec.n1 !== undefined &&
        spec.d1 !== undefined &&
        spec.n2 !== undefined &&
        spec.d2 !== undefined
      ) {
        const rawNum = spec.n1 * spec.n2;
        const rawDen = spec.d1 * spec.d2;
        const g = gcdInt(rawNum, rawDen);
        if (g > 1) {
          return {
            kind: 'fraction_input',
            expectedNum: rawNum / g,
            expectedDen: rawDen / g,
            requireSimplified: true,
            rawNum,
            rawDen,
            gcdFactor: g,
            needsTwoStepSimplification: true,
            operationKind: 'mult',
            formulaOperands: {
              n1: spec.n1,
              d1: spec.d1,
              n2: spec.n2,
              d2: spec.d2,
              op: '×',
            },
          };
        }
      }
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
      hasParens: spec.hasParens,
      lines: spec.lines,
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
            lbl === 'CM'
              ? 'Centenas de millar (CM)'
              : lbl === 'DM'
              ? 'Decenas de millar (DM)'
              : lbl === 'UM'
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
      if (carryGot !== '') {
        const gotNum = Number(carryGot);
        const subSt = model.op === '−' ? model.subBorrowChain?.[i] : undefined;
        const matchesCarry = gotNum === (carryExp ?? 0);
        const matchesReduced =
          Boolean(subSt?.lentToRight && subSt.reducedDigit !== null && gotNum === subSt.reducedDigit) ||
          Boolean(subSt?.borrowedFromLeft && gotNum === subSt.effectiveTop) ||
          Boolean(subSt?.borrowedFromLeft && gotNum === 1);
        if (!matchesCarry && !matchesReduced) {
          errorCells[`carry_${i}`] = true;
          anyColError = true;
        }
      }
    }

    // Manipulative coherence check when activeVisual and base_10 (2-addend < 1000 only)
    let manipPendingOnly = false;
    if (
      activeVisual &&
      manipSnapshot &&
      model.cNum === undefined &&
      model.aNum < 1000 &&
      model.bNum < 1000 &&
      (manipSnapshot.kind === 'base10_sub' || manipSnapshot.kind === 'base10_add')
    ) {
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
                        : rIdx === 1
                        ? 'Revisa la segunda fila (producto por las decenas, desplazado a la izquierda).'
                        : `Revisa la fila ${rIdx + 1} de producto parcial (desplazada a la izquierda).`,
                    eu:
                      rIdx === 0
                        ? 'Berrikusi lehen biderkadura partzialaren errenkada.'
                        : rIdx === 1
                        ? 'Berrikusi bigarren errenkada (hamarrekoena, ezkerrera mugituta).'
                        : `Berrikusi ${rIdx + 1}. biderkadura partzialaren errenkada (ezkerrera mugituta).`,
                    ca:
                      rIdx === 0
                        ? 'Revisa la primera fila del producte parcial (unitats).'
                        : rIdx === 1
                        ? 'Revisa la segona fila (desenes, desplaçada a l’esquerra).'
                        : `Revisa la fila ${rIdx + 1} del producte parcial (desplaçada a l’esquerra).`,
                    gl:
                      rIdx === 0
                        ? 'Revisa a primeira fila do produto parcial (unidades).'
                        : rIdx === 1
                        ? 'Revisa a segunda fila (decenas, desprazada á esquerda).'
                        : `Revisa a fila ${rIdx + 1} do produto parcial (desprazada á esquerda).`,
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
    if (model.needsCommonDenominatorSteps && model.formulaOperands) {
      const { n1, d1, n2, d2, op } = model.formulaOperands;
      const isSub = op === '-';
      const opSymbol = isSub ? '−' : '+';
      const lcm = model.lcmDen ?? lcmInt(d1, d2);

      const eq1NStr = getCell('frac_eq1_n');
      const eq1DStr = getCell('frac_eq1_d');
      const eq2NStr = getCell('frac_eq2_n');
      const eq2DStr = getCell('frac_eq2_d');

      const resNId = model.needsTwoStepSimplification ? 'frac_raw_n' : 'frac_n';
      const resDId = model.needsTwoStepSimplification ? 'frac_raw_d' : 'frac_d';
      const resNStr = getCell(resNId);
      const resDStr = getCell(resDId);

      const eq1DVal = eq1DStr !== '' ? Number(eq1DStr) : NaN;
      const eq2DVal = eq2DStr !== '' ? Number(eq2DStr) : NaN;

      const commonDenValid =
        Number.isInteger(eq1DVal) &&
        Number.isInteger(eq2DVal) &&
        eq1DVal > 0 &&
        eq2DVal > 0 &&
        eq1DVal === eq2DVal &&
        eq1DVal % d1 === 0 &&
        eq1DVal % d2 === 0;

      // Paso 1: Denominador común
      if (!commonDenValid) {
        errorCells['frac_eq1_d'] = true;
        errorCells['frac_eq2_d'] = true;
        return {
          isValid: false,
          numbersCorrect: false,
          manipulativePendingOnly: false,
          errorCells,
          correctCells: {},
          errorSubAreas,
          errorBlocks,
          nextFocusCellId: eq1DStr === '' ? 'frac_eq1_d' : eq2DStr === '' ? 'frac_eq2_d' : 'frac_eq1_d',
          feedbackTone: 'error',
          feedbackMessage: pickL(
            {
              es: `Primero busca un denominador común para ${d1} y ${d2} (por ejemplo, ${lcm}).`,
              eu: `Lehenik bilatu izendatzaile komuna ${d1} eta ${d2} zenbakientzat (adibidez, ${lcm}).`,
              ca: `Primer busca un denominador comú per a ${d1} i ${d2} (per exemple, ${lcm}).`,
              gl: `Primeiro busca un denominador común para ${d1} e ${d2} (por exemplo, ${lcm}).`,
            },
            locale
          ),
        };
      }

      const D = eq1DVal;
      const correctCells: Record<string, boolean> = {
        frac_eq1_d: true,
        frac_eq2_d: true,
      };

      const factor1 = D / d1;
      const factor2 = D / d2;
      const expEq1Num = n1 * factor1;
      const expEq2Num = n2 * factor2;

      const eq1NOk = eq1NStr !== '' && Number(eq1NStr) === expEq1Num;
      const eq2NOk = eq2NStr !== '' && Number(eq2NStr) === expEq2Num;

      const spanishDenomLabel = (den: number): string => {
        const names: Record<number, string> = {
          2: 'medios',
          3: 'tercios',
          4: 'cuartos',
          5: 'quintos',
          6: 'sextos',
          7: 'séptimos',
          8: 'octavos',
          9: 'novenos',
          10: 'décimos',
          12: 'doceavos',
          14: 'catorceavos',
          15: 'quinceavos',
          16: 'dieciseisavos',
          18: 'dieciochoavos',
          20: 'veinteavos',
          24: 'veinticuatroavos',
          30: 'treintavos',
          36: 'treinta y seisavos',
        };
        return names[den] ?? `denominador ${den}`;
      };

      // Paso 2: Fracciones equivalentes
      if (!eq1NOk || !eq2NOk) {
        if (eq1NOk) correctCells['frac_eq1_n'] = true;
        else errorCells['frac_eq1_n'] = true;

        if (eq2NOk) correctCells['frac_eq2_n'] = true;
        else errorCells['frac_eq2_n'] = true;

        const badN = !eq1NOk ? n1 : n2;
        const badD = !eq1NOk ? d1 : d2;
        const badFactor = !eq1NOk ? factor1 : factor2;
        const denomEs = spanishDenomLabel(D);

        return {
          isValid: false,
          numbersCorrect: false,
          manipulativePendingOnly: false,
          errorCells,
          correctCells,
          errorSubAreas,
          errorBlocks,
          nextFocusCellId: !eq1NOk ? 'frac_eq1_n' : 'frac_eq2_n',
          feedbackTone: 'error',
          feedbackMessage: pickL(
            {
              es: `Para pasar ${badN}/${badD} a ${denomEs}, multiplica arriba y abajo por ${badFactor}.`,
              eu: `${badN}/${badD} zatikia ${D} izendatzailera pasatzeko, biderkatu goian eta behean ${badFactor}(e)z.`,
              ca: `Per passar ${badN}/${badD} a denominador ${D}, multiplica dalt i baix per ${badFactor}.`,
              gl: `Para pasar ${badN}/${badD} a denominador ${D}, multiplica arriba e abaixo por ${badFactor}.`,
            },
            locale
          ),
        };
      }

      // Ambas equivalentes correctas -> quedan en verde
      correctCells['frac_eq1_n'] = true;
      correctCells['frac_eq2_n'] = true;

      // Paso 3: Resultado directo sobre el denominador común elegido
      const expResNum = isSub ? expEq1Num - expEq2Num : expEq1Num + expEq2Num;
      const expResDen = D;
      const resNOk = resNStr !== '' && Number(resNStr) === expResNum;
      const resDOk = resDStr !== '' && Number(resDStr) === expResDen;

      if (!resNOk || !resDOk) {
        const resCompletelyEmpty = resNStr === '' && resDStr === '';
        if (!resCompletelyEmpty) {
          if (resNOk) correctCells[resNId] = true;
          else errorCells[resNId] = true;
          if (resDOk) correctCells[resDId] = true;
          else errorCells[resDId] = true;
        }

        const stepMsg = pickL(
          {
            es: `¡Muy bien! Ahora ${isSub ? 'resta' : 'suma'} los numeradores: ${expEq1Num} ${opSymbol} ${expEq2Num} y deja el ${D}.`,
            eu: `Oso ondo! Orain ${isSub ? 'kendu' : 'batu'} zenbakitzaileak: ${expEq1Num} ${opSymbol} ${expEq2Num} eta utzi ${D}.`,
            ca: `Molt bé! Ara ${isSub ? 'resta' : 'suma'} els numeradors: ${expEq1Num} ${opSymbol} ${expEq2Num} i deixa el ${D}.`,
            gl: `Moi ben! Agora ${isSub ? 'resta' : 'suma'} os numeradores: ${expEq1Num} ${opSymbol} ${expEq2Num} e deixa o ${D}.`,
          },
          locale
        );

        return {
          isValid: false,
          numbersCorrect: false,
          manipulativePendingOnly: false,
          errorCells,
          correctCells,
          errorSubAreas,
          errorBlocks,
          nextFocusCellId: !resNOk ? resNId : resDId,
          isStepPromptOnly: resCompletelyEmpty,
          feedbackTone: resCompletelyEmpty ? 'info' : 'error',
          feedbackMessage: stepMsg,
        };
      }

      correctCells[resNId] = true;
      correctCells[resDId] = true;

      if (!model.needsTwoStepSimplification) {
        return {
          isValid: true,
          numbersCorrect: true,
          manipulativePendingOnly: false,
          errorCells: {},
          correctCells,
          errorSubAreas,
          errorBlocks,
          feedbackTone: 'success',
          feedbackMessage: pickL(
            {
              es: '¡Excelente! Denominador común y resultado correctos.',
              eu: 'Bikain! Izendatzaile komuna eta emaitza zuzen daude.',
              ca: 'Excel·lent! Denominador comú i resultat correctes.',
              gl: 'Excelente! Denominador común e resultado correctos.',
            },
            locale
          ),
        };
      }

      // Paso 4 (opcional si el resultado es simplificable): fracción irreducible
      const simpNStr = getCell('frac_n');
      const simpDStr = getCell('frac_d');
      const simpNOk = simpNStr !== '' && Number(simpNStr) === model.expectedNum;
      const simpDOk = simpDStr !== '' && Number(simpDStr) === model.expectedDen;

      if (simpNOk && simpDOk) {
        correctCells['frac_n'] = true;
        correctCells['frac_d'] = true;
        return {
          isValid: true,
          numbersCorrect: true,
          manipulativePendingOnly: false,
          errorCells: {},
          correctCells,
          errorSubAreas,
          errorBlocks,
          feedbackTone: 'success',
          inlineBlock2Hint: null,
          feedbackMessage: pickL(
            {
              es: '¡Excelente! Resultado y simplificación correctos.',
              eu: 'Bikain! Emaitza eta sinplifikazioa zuzen daude.',
              ca: 'Excel·lent! Resultat i simplificació correctes.',
              gl: 'Excelente! Resultado e simplificación correctos.',
            },
            locale
          ),
        };
      }

      const simpEmpty = simpNStr === '' && simpDStr === '';
      if (!simpEmpty) {
        if (!simpNOk) errorCells['frac_n'] = true;
        else correctCells['frac_n'] = true;
        if (!simpDOk) errorCells['frac_d'] = true;
        else correctCells['frac_d'] = true;
      }

      const div = gcdInt(expResNum, D);
      const hintMsg = pickL(
        {
          es: `¡Bien! ${expResNum}/${D} es correcto. Ahora simplifícala dividiendo arriba y abajo entre ${div}.`,
          eu: `Ondo! ${expResNum}/${D} zuzena da. Orain sinplifikatu goian eta behean ${div}(e)z zatituz.`,
          ca: `Bé! ${expResNum}/${D} és correcte. Ara simplifica-la dividint dalt i baix entre ${div}.`,
          gl: `Ben! ${expResNum}/${D} é correcto. Agora simplifícaa dividindo arriba e abaixo entre ${div}.`,
        },
        locale
      );

      return {
        isValid: false,
        numbersCorrect: false,
        manipulativePendingOnly: false,
        errorCells,
        correctCells,
        errorSubAreas,
        errorBlocks,
        nextFocusCellId: !simpNOk ? 'frac_n' : 'frac_d',
        isStepPromptOnly: simpEmpty,
        feedbackMessage: hintMsg,
        feedbackTone: 'info',
        inlineBlock2Hint: hintMsg,
      };
    }

    if (
      model.needsTwoStepSimplification &&
      model.rawNum !== undefined &&
      model.rawDen !== undefined
    ) {
      const rawNStr = getCell('frac_raw_n');
      const rawDStr = getCell('frac_raw_d');
      const simpNStr = getCell('frac_n');
      const simpDStr = getCell('frac_d');

      const rawNOk = rawNStr !== '' && Number(rawNStr) === model.rawNum;
      const rawDOk = rawDStr !== '' && Number(rawDStr) === model.rawDen;

      if (!rawNOk || !rawDOk) {
        errorCells['frac_raw_n'] = true;
        errorCells['frac_raw_d'] = true;

        const ops = model.formulaOperands;
        let reminderMsg: string;
        if (model.operationKind === 'mult' && ops) {
          reminderMsg = pickL(
            {
              es: `Revisa el primer resultado usando el truco del gráfico: numerador = a×c (${ops.n1}×${ops.n2}), denominador = b×d (${ops.d1}×${ops.d2}).`,
              eu: `Berrikusi lehen emaitza grafikoaren trikimailuarekin: zenbakitzailea = a×c (${ops.n1}×${ops.n2}), izendatzailea = b×d (${ops.d1}×${ops.d2}).`,
              ca: `Revisa el primer resultat amb el truc del gràfic: numerador = a×c (${ops.n1}×${ops.n2}), denominador = b×d (${ops.d1}×${ops.d2}).`,
              gl: `Revisa o primeiro resultado co truco do gráfico: numerador = a×c (${ops.n1}×${ops.n2}), denominador = b×d (${ops.d1}×${ops.d2}).`,
            },
            locale
          );
        } else if (model.operationKind === 'div' && ops) {
          reminderMsg = pickL(
            {
              es: `Revisa el primer resultado: multiplica en cruz o por la inversa (numerador = ${ops.n1}×${ops.d2}, denominador = ${ops.d1}×${ops.n2}).`,
              eu: `Berrikusi lehen emaitza: biderkatu gurutzean (zenbakitzailea = ${ops.n1}×${ops.d2}, izendatzailea = ${ops.d1}×${ops.n2}).`,
              ca: `Revisa el primer resultat: multiplica en creu o per la inversa (numerador = ${ops.n1}×${ops.d2}, denominador = ${ops.d1}×${ops.n2}).`,
              gl: `Revisa o primeiro resultado: multiplica en cruz ou pola inversa (numerador = ${ops.n1}×${ops.d2}, denominador = ${ops.d1}×${ops.n2}).`,
            },
            locale
          );
        } else {
          reminderMsg = pickL(
            {
              es: `Revisa el primer resultado: pasa ambas fracciones a denominador común (${model.rawDen}) y ${ops?.op === '-' ? 'resta' : 'suma'} los numeradores.`,
              eu: `Berrikusi lehen emaitza: jarri izendatzaile komuna (${model.rawDen}) eta ${ops?.op === '-' ? 'kendu' : 'batu'} zenbakitzaileak.`,
              ca: `Revisa el primer resultat: passa a denominador comú (${model.rawDen}) i ${ops?.op === '-' ? 'resta' : 'suma'} els numeradors.`,
              gl: `Revisa o primeiro resultado: pasa a denominador común (${model.rawDen}) e ${ops?.op === '-' ? 'resta' : 'suma'} os numeradores.`,
            },
            locale
          );
        }

        return {
          isValid: false,
          numbersCorrect: false,
          manipulativePendingOnly: false,
          errorCells,
          correctCells: {},
          errorSubAreas,
          errorBlocks,
          feedbackMessage: reminderMsg,
          feedbackTone: 'error',
          inlineBlock2Hint: null,
        };
      }

      const correctCells: Record<string, boolean> = {
        frac_raw_n: true,
        frac_raw_d: true,
      };

      const simpNOk = simpNStr !== '' && Number(simpNStr) === model.expectedNum;
      const simpDOk = simpDStr !== '' && Number(simpDStr) === model.expectedDen;

      if (simpNOk && simpDOk) {
        correctCells['frac_n'] = true;
        correctCells['frac_d'] = true;
        return {
          isValid: true,
          numbersCorrect: true,
          manipulativePendingOnly: false,
          errorCells: {},
          correctCells,
          errorSubAreas,
          errorBlocks,
          feedbackMessage: pickL(
            {
              es: '¡Excelente! Resultado y simplificación correctos.',
              eu: 'Bikain! Emaitza eta sinplifikazioa zuzen daude.',
              ca: 'Excel·lent! Resultat i simplificació correctes.',
              gl: 'Excelente! Resultado e simplificación correctos.',
            },
            locale
          ),
          feedbackTone: 'success',
          inlineBlock2Hint: null,
        };
      }

      const block2HasAnyInput = simpNStr !== '' || simpDStr !== '';
      if (block2HasAnyInput) {
        if (!simpNOk) errorCells['frac_n'] = true;
        else correctCells['frac_n'] = true;
        if (!simpDOk) errorCells['frac_d'] = true;
        else correctCells['frac_d'] = true;
      }

      const div = model.gcdFactor || gcdInt(model.rawNum, model.rawDen);
      const hintMsg = pickL(
        {
          es: `¡Bien! ${model.rawNum}/${model.rawDen} es correcto. Ahora simplifícala dividiendo arriba y abajo entre ${div}.`,
          eu: `Ondo! ${model.rawNum}/${model.rawDen} zuzena da. Orain sinplifikatu goian eta behean ${div}(e)z zatituz.`,
          ca: `Bé! ${model.rawNum}/${model.rawDen} és correcte. Ara simplifica-la dividint dalt i baix entre ${div}.`,
          gl: `Ben! ${model.rawNum}/${model.rawDen} é correcto. Agora simplifícaa dividindo arriba e abaixo entre ${div}.`,
        },
        locale
      );

      return {
        isValid: false,
        numbersCorrect: false,
        manipulativePendingOnly: false,
        errorCells,
        correctCells,
        errorSubAreas,
        errorBlocks,
        feedbackMessage: hintMsg,
        feedbackTone: 'info',
        inlineBlock2Hint: hintMsg,
      };
    }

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
    if (model.lines && model.lines.length > 0) {
      const correctCells: Record<string, boolean> = {};
      const inputTokens: { inputId: string; expected: number; ruleLabel: string }[] = [];
      model.lines.forEach((line) => {
        line.tokens.forEach((tok) => {
          if (tok.inputId && typeof tok.expected === 'number') {
            inputTokens.push({
              inputId: tok.inputId,
              expected: tok.expected,
              ruleLabel: line.ruleLabel,
            });
          }
        });
      });

      const intermediates = inputTokens.filter((t) => t.inputId !== 'jer_final');
      const finalToken = inputTokens.find((t) => t.inputId === 'jer_final');
      const allIntermediatesEmpty = intermediates.every(
        (t) => normalizeEsNumText(getCell(t.inputId)) === ''
      );
      const finalRaw = finalToken ? normalizeEsNumText(getCell(finalToken.inputId)) : '';
      const finalOk =
        finalToken !== undefined &&
        finalRaw !== '' &&
        Number(finalRaw) === finalToken.expected;

      // Permitir responder directamente el resultado final si dejó vacíos los pasos intermedios
      if (allIntermediatesEmpty && finalOk && finalToken) {
        correctCells[finalToken.inputId] = true;
        return {
          isValid: true,
          numbersCorrect: true,
          manipulativePendingOnly: false,
          errorCells,
          correctCells,
          errorSubAreas,
          errorBlocks,
          feedbackMessage: null,
          feedbackTone: 'success',
        };
      }

      if (allIntermediatesEmpty && !finalOk && finalRaw !== '') {
        if (finalToken) errorCells[finalToken.inputId] = true;
        return {
          isValid: false,
          numbersCorrect: false,
          manipulativePendingOnly: false,
          errorCells,
          correctCells,
          errorSubAreas,
          errorBlocks,
          nextFocusCellId: intermediates[0]?.inputId || finalToken?.inputId || null,
          feedbackMessage: pickL(
            {
              es: 'Revisa el orden de operaciones: 1.º Paréntesis → 2.º × / ÷ → 3.º + / −. Puedes rellenar los pasos intermedios para ayudarte.',
              eu: 'Berrikusi eragiketen ordena: 1. Parentesiak → 2. × / ÷ → 3. + / −. Tarteko urratsak bete ditzakezu laguntzeko.',
              ca: 'Revisa l’ordre d’operacions: 1r Parèntesis → 2n × / ÷ → 3r + / −. Pots omplir els passos intermedis per ajudar-te.',
              gl: 'Revisa a orde de operacións: 1.º Parénteses → 2.º × / ÷ → 3.º + / −. Podes cubrir os pasos intermedios para axudarte.',
            },
            locale
          ),
        };
      }

      let anyErr = false;
      let firstErrorToken: { inputId: string; expected: number; ruleLabel: string } | null = null;
      inputTokens.forEach((tok) => {
        const raw = normalizeEsNumText(getCell(tok.inputId));
        if (raw !== '' && Number(raw) === tok.expected) {
          correctCells[tok.inputId] = true;
        } else {
          errorCells[tok.inputId] = true;
          anyErr = true;
          if (!firstErrorToken) firstErrorToken = tok;
        }
      });

      const failedRule = firstErrorToken ? (firstErrorToken as { ruleLabel: string }).ruleLabel : '';
      return {
        isValid: !anyErr,
        numbersCorrect: !anyErr,
        manipulativePendingOnly: false,
        errorCells,
        correctCells,
        errorSubAreas,
        errorBlocks,
        nextFocusCellId: firstErrorToken ? (firstErrorToken as { inputId: string }).inputId : null,
        feedbackMessage: anyErr
          ? pickL(
              {
                es: failedRule
                  ? `Revisa el paso (${failedRule}): sigue el orden 1.º Paréntesis → 2.º × / ÷ → 3.º + / −.`
                  : 'Revisa el resultado siguiendo la jerarquía: 1.º Paréntesis → 2.º × / ÷ → 3.º + / −.',
                eu: failedRule
                  ? `Berrikusi (${failedRule}) urratsa: 1. Parentesiak → 2. × / ÷ → 3. + / −.`
                  : 'Berrikusi emaitza ordenari jarraituz: 1. Parentesiak → 2. × / ÷ → 3. + / −.',
                ca: failedRule
                  ? `Revisa el pas (${failedRule}): segueix l’ordre 1r Parèntesis → 2n × / ÷ → 3r + / −.`
                  : 'Revisa el resultat seguint la jerarquia: 1r Parèntesis → 2n × / ÷ → 3r + / −.',
                gl: failedRule
                  ? `Revisa o paso (${failedRule}): segue a orde 1.º Parénteses → 2.º × / ÷ → 3.º + / −.`
                  : 'Revisa o resultado seguindo a xerarquía: 1.º Parénteses → 2.º × / ÷ → 3.º + / −.',
              },
              locale
            )
          : null,
      };
    }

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
                ? model.hasParens === false
                  ? 'Empieza resolviendo primero la multiplicación o división.'
                  : 'Empieza resolviendo primero la operación dentro del paréntesis.'
                : 'El primer paso está bien; revisa el orden entre × / ÷ y + / − para el resultado final.',
              eu: errorCells['jer_1']
                ? model.hasParens === false
                  ? 'Hasi biderketa edo zatiketa ebazten.'
                  : 'Hasi parentesi barruko eragiketa ebazten.'
                : 'Lehen urratsa ondo dago; berrikusi × / ÷ eta + / − ordena.',
              ca: errorCells['jer_1']
                ? model.hasParens === false
                  ? 'Comença resolent primer la multiplicació o divisió.'
                  : 'Comença resolent primer l’operació dins del parèntesi.'
                : 'El primer pas està bé; revisa l’ordre entre × / ÷ i + / − per al resultat final.',
              gl: errorCells['jer_1']
                ? model.hasParens === false
                  ? 'Comeza resolvendo primeiro a multiplicación ou división.'
                  : 'Comeza resolvendo primeiro a operación dentro da paréntese.'
                : 'O primeiro paso está ben; revisa a orde entre × / ÷ e + / −.',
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
