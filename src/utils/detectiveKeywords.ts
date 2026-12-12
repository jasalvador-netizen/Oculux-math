// src/utils/detectiveKeywords.ts
import { Fase1SearchData } from '../data/detective/types';

export interface DetectiveKeywordChip {
  id: string;
  palabra: string;
  esOptima: boolean;
}

export interface DetectiveKeywordPack {
  chips: DetectiveKeywordChip[];
  targetCount: number;
  totalCount: number;
}

const STOP_WORDS = new Set([
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al',
  'a', 'en', 'con', 'sin', 'por', 'para', 'sobre', 'entre', 'hacia', 'desde',
  'y', 'o', 'u', 'e', 'ni', 'que', 'como', 'cuando', 'donde', 'quien', 'cual',
  'es', 'son', 'fue', 'fueron', 'ser', 'esta', 'estan', 'hay', 'mas', 'muy',
  'se', 'su', 'sus', 'mi', 'mis', 'tu', 'tus', 'lo', 'le', 'les', 'nos',
  'si', 'no', 'ya', 'todo', 'toda', 'todos', 'todas', 'cada', 'otro', 'otra',
  'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'algo', 'mas', 'menos',
]);

const FALLBACK_OPTIMAL_WORDS = [
  'estudio', 'datos', 'fuente', 'oficial', 'ciencia', 'informe', 'experto', 'evidencia',
];

const FALLBACK_DISTRACTOR_WORDS = [
  'viral', 'secreto', 'magico', 'increible', 'truco', 'rumor',
  'fantastico', 'chiste', 'famoso', 'milagro', 'invento', 'broma',
  'misterio', 'leyenda', 'hechizo', 'sorpresa',
];

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ-]/g, '');
}

function cleanDisplayWord(raw: string): string {
  return raw
    .replace(/[.,;:!?¿¡"'()[\]{}]/g, '')
    .trim()
    .toLowerCase();
}

function tokenizePhrase(phrase: string): { display: string; norm: string }[] {
  const words = (phrase || '').split(/\s+/);
  const result: { display: string; norm: string }[] = [];
  for (const w of words) {
    const display = cleanDisplayWord(w);
    const norm = normalizeToken(display);
    if (!display || norm.length < 3) continue;
    if (STOP_WORDS.has(norm)) continue;
    result.push({ display, norm });
  }
  return result;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Construye exactamente 10 fichas individuales de palabras clave (4 óptimas + 6 distractoras)
 * deterministas por expediente, compatibles con todos los casos de 1º a 6º de Primaria.
 */
export function buildDetectiveKeywordChips(
  fase1: Fase1SearchData,
  seedKey?: string,
  targetOptimal = 4,
  totalChips = 10
): DetectiveKeywordPack {
  if (fase1.palabrasClave && fase1.palabrasClave.length >= 6) {
    const optimalCount = fase1.palabrasClave.filter((k) => k.esOptima).length;
    return {
      chips: fase1.palabrasClave.slice(0, totalChips),
      targetCount: Math.max(1, optimalCount),
      totalCount: Math.min(totalChips, fase1.palabrasClave.length),
    };
  }

  const optimalTokens: { display: string; norm: string }[] = [];
  const badTokens: { display: string; norm: string }[] = [];

  for (const ficha of fase1.fichasDisponibles || []) {
    const tokens = tokenizePhrase(ficha.texto);
    if (ficha.esOptima) {
      optimalTokens.push(...tokens);
    } else {
      badTokens.push(...tokens);
    }
  }

  // También podemos apoyar con sustantivos del enunciado si una ficha tuviera pocas palabras
  const enunciadoTokens = tokenizePhrase(fase1.misionEnunciado || '');

  const badNormSet = new Set(badTokens.map((t) => t.norm));
  const usedNorms = new Set<string>();
  const optimalPicks: DetectiveKeywordChip[] = [];

  // 1) Elegir primero palabras exclusivas de las fichas óptimas
  for (const tk of optimalTokens) {
    if (optimalPicks.length >= targetOptimal) break;
    if (usedNorms.has(tk.norm) || badNormSet.has(tk.norm)) continue;
    usedNorms.add(tk.norm);
    optimalPicks.push({
      id: `kw_opt_${optimalPicks.length + 1}_${tk.norm}`,
      palabra: tk.display,
      esOptima: true,
    });
  }

  // 2) Si alguna palabra óptima aparecía también en malas o faltan hasta 4, tomar del resto de fichas óptimas o enunciado
  for (const tk of [...optimalTokens, ...enunciadoTokens]) {
    if (optimalPicks.length >= targetOptimal) break;
    if (usedNorms.has(tk.norm)) continue;
    usedNorms.add(tk.norm);
    optimalPicks.push({
      id: `kw_opt_${optimalPicks.length + 1}_${tk.norm}`,
      palabra: tk.display,
      esOptima: true,
    });
  }

  // 3) Respaldo si aún faltan óptimas
  for (const w of FALLBACK_OPTIMAL_WORDS) {
    if (optimalPicks.length >= targetOptimal) break;
    const norm = normalizeToken(w);
    if (usedNorms.has(norm)) continue;
    usedNorms.add(norm);
    optimalPicks.push({
      id: `kw_opt_${optimalPicks.length + 1}_${norm}`,
      palabra: w,
      esOptima: true,
    });
  }

  // 4) Elegir 6 distractoras distintas de las 4 óptimas
  const neededDistractors = Math.max(1, totalChips - optimalPicks.length);
  const distractorPicks: DetectiveKeywordChip[] = [];

  for (const tk of badTokens) {
    if (distractorPicks.length >= neededDistractors) break;
    if (usedNorms.has(tk.norm)) continue;
    usedNorms.add(tk.norm);
    distractorPicks.push({
      id: `kw_dist_${distractorPicks.length + 1}_${tk.norm}`,
      palabra: tk.display,
      esOptima: false,
    });
  }

  const seed = seedKey || fase1.misionEnunciado || 'detective';
  const baseHash = hashString(seed);
  for (let i = 0; i < FALLBACK_DISTRACTOR_WORDS.length; i++) {
    if (distractorPicks.length >= neededDistractors) break;
    const idx = (baseHash + i * 5) % FALLBACK_DISTRACTOR_WORDS.length;
    const word = FALLBACK_DISTRACTOR_WORDS[idx];
    const norm = normalizeToken(word);
    if (usedNorms.has(norm)) continue;
    usedNorms.add(norm);
    distractorPicks.push({
      id: `kw_dist_${distractorPicks.length + 1}_${norm}`,
      palabra: word,
      esOptima: false,
    });
  }

  // Mezcla determinista por hash de palabra + seed para evitar patrón fijo (4 verdes seguidas)
  const combined = [...optimalPicks, ...distractorPicks];
  combined.sort((a, b) => {
    const ha = hashString(`${seed}::${a.palabra}`);
    const hb = hashString(`${seed}::${b.palabra}`);
    return ha - hb;
  });

  return {
    chips: combined,
    targetCount: optimalPicks.length,
    totalCount: combined.length,
  };
}
