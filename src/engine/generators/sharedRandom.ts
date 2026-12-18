import { shuffleOptionsWithIndex } from '../../utils/mathOptionShuffler';
import {
  describeClockTime,
  formatBasqueNoun,
  formatCatalanDe,
  formatCursoLabel,
  getActiveLocale,
  getMathGlossary,
  type SupportedLocale,
} from '../../i18n';

export {
  describeClockTime,
  formatBasqueNoun,
  formatCatalanDe,
  formatCursoLabel,
  getActiveLocale,
  getMathGlossary,
  type SupportedLocale,
};

export function pickL<T>(map: Record<SupportedLocale, T>, locale: SupportedLocale = getActiveLocale()): T {
  return map[locale] ?? map.es;
}

let globalCounter = 0;

export function nextInstanceId(prefix: string): string {
  globalCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${globalCounter}_${Math.floor(Math.random() * 10000)}`;
}

export function randInt(min: number, max: number): number {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

export function pickOne<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatEsNumber(val: number, decimals = 0): string {
  if (decimals > 0) {
    return val.toFixed(decimals).replace('.', ',');
  }
  const abs = Math.abs(Math.round(val));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return val < 0 ? `-${formatted}` : formatted;
}

export function formatEsDecimal(val: number, decimals = 2): string {
  const fixed = val.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedInt},${decPart}`;
}

export function formatCleanEsDecimal(val: number, maxDec = 2): string {
  const factor = Math.pow(10, maxDec);
  const rounded = Math.round(val * factor) / factor;
  if (Number.isInteger(rounded)) return formatEsNumber(rounded);
  const str = rounded.toFixed(maxDec).replace(/0+$/, '').replace(/\.$/, '');
  const [intPart, decPart] = str.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart ? `${formattedInt},${decPart}` : formattedInt;
}

export function formatTimeHHMM(totalMinutes: number): string {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function buildUniqueNumericOptions(
  correctValue: number,
  candidateDistractors: number[],
  formatter: (n: number) => string = (n) => formatEsNumber(n),
  count = 4,
  allowNegative = false,
  seedKey = nextInstanceId('opt')
): { opciones: string[]; correctaIndex: number } {
  const correctText = formatter(correctValue);
  const seenText = new Set<string>([correctText]);
  const distractors: string[] = [];

  for (const cand of candidateDistractors) {
    if (!Number.isFinite(cand)) continue;
    if (!allowNegative && cand < 0) continue;
    const text = formatter(cand);
    if (!seenText.has(text)) {
      seenText.add(text);
      distractors.push(text);
    }
    if (distractors.length >= count - 1) break;
  }

  // Fallback offsets si faltan distractores únicos
  const offsets = [1, -1, 2, -2, 5, -5, 10, -10, 12, -12, 20, -20, 100, -100];
  let idx = 0;
  while (distractors.length < count - 1 && idx < offsets.length * 3) {
    const step = offsets[idx % offsets.length] * (Math.floor(idx / offsets.length) + 1);
    const cand = correctValue + step;
    idx += 1;
    if (!allowNegative && cand < 0) continue;
    const text = formatter(cand);
    if (!seenText.has(text)) {
      seenText.add(text);
      distractors.push(text);
    }
  }

  const rawOptions = [correctText, ...distractors.slice(0, count - 1)];
  const shuffled = shuffleOptionsWithIndex(rawOptions, 0, seedKey);
  return {
    opciones: shuffled.options,
    correctaIndex: shuffled.correctIndex,
  };
}

export function buildUniqueStringOptions(
  correctText: string,
  candidateDistractors: string[],
  count = 4,
  seedKey = nextInstanceId('stropt')
): { opciones: string[]; correctaIndex: number } {
  const seen = new Set<string>([correctText]);
  const list = [correctText];
  for (const d of candidateDistractors) {
    if (d && !seen.has(d)) {
      seen.add(d);
      list.push(d);
    }
    if (list.length >= count) break;
  }
  const shuffled = shuffleOptionsWithIndex(list, 0, seedKey);
  return {
    opciones: shuffled.options,
    correctaIndex: shuffled.correctIndex,
  };
}

export function ensureUniqueSignature(
  baseSignature: string,
  usedSignatures: Set<string>,
  buildFn: (attempt: number) => { signature: string }
): number {
  let attempt = 0;
  while (attempt < 40) {
    const candidate = attempt === 0 ? baseSignature : buildFn(attempt).signature;
    if (!usedSignatures.has(candidate)) {
      return attempt;
    }
    attempt += 1;
  }
  return attempt;
}
