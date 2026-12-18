import { formatNumberLocale, type SupportedLocale } from '../i18n';
import type { CursoPrimaria } from '../data/math/types';

export type IngenioCycleId = 'ciclo1' | 'ciclo2' | 'ciclo3';
export type IngenioPuzzleKind =
  | 'pyramid_magic'
  | 'sudoku_kenken'
  | 'dice_placement'
  | 'balance_crypto'
  | 'symmetry_geo';

export type IngenioCount = 2 | 3 | 4 | 6;
export type IngenioPlacement = 'module_end' | 'workbook_end';

export interface IngenioEditableCell {
  key: string;
  label: string;
  expected: string;
}

export interface IngenioSymmetrySpec {
  cols: number;
  rows: number;
  midCol: number;
  leftVertices: [number, number][];
  rightVerticesExpected: [number, number][];
}

export interface IngenioPyramidLayout {
  type: 'pyramid';
  rows: (number | null)[][];
  solutionRows: number[][];
}

export interface IngenioGridLayout {
  type: 'magic_square' | 'sudoku' | 'kenken';
  size: number;
  givens: (string | null)[][];
  solution: string[][];
  boxRows?: number;
  boxCols?: number;
  cages?: { id: number; cells: [number, number][]; label: string }[];
  targetSum?: string;
}

export interface IngenioSymbolsLayout {
  type: 'symbols';
  symbols: { glyph: string; name: string; key: string; expected: number }[];
}

export interface IngenioDiceLayout {
  type: 'dice_digits';
  dice: number[];
  slotsPerSide: number;
  op: '+' | '−';
  goalKind: 'max_sum' | 'closest_target';
  targetValue?: number;
  bestDigits: number[];
  bestResult: number;
}

export type IngenioInteractiveLayout =
  | IngenioPyramidLayout
  | IngenioGridLayout
  | IngenioSymbolsLayout
  | IngenioDiceLayout
  | { type: 'symmetry'; spec: IngenioSymmetrySpec };

export interface IngenioPuzzle {
  id: string;
  kind: IngenioPuzzleKind;
  categoryLabel: string;
  title: string;
  instruction: string;
  hint: string;
  svgHtml: string;
  extraFooterHtml?: string;
  solutionSummary: string;
  solutionDetail: string;
  solutionSvgHtml?: string;
  interactive: IngenioInteractiveLayout;
}

function getCycle(curso: CursoPrimaria): IngenioCycleId {
  if (curso === '1º Primaria' || curso === '2º Primaria') return 'ciclo1';
  if (curso === '3º Primaria' || curso === '4º Primaria') return 'ciclo2';
  return 'ciclo3';
}

function createRng(seed: number): () => number {
  let s = (Math.abs(Math.floor(seed)) || 1) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function randIntRng(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffleRng<T>(rng: () => number, arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickL<T>(map: Record<SupportedLocale, T>, locale: SupportedLocale): T {
  return map[locale] || map.es;
}

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ============================================================================
// 1. PIRÁMIDES NUMÉRICAS (1º-2º) Y CUADRADOS MÁGICOS (3º-6º)
// ============================================================================

function buildPyramidPuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const rng = createRng(seed * 31 + 7);
  const isGrade1 = curso === '1º Primaria';

  let b0: number;
  let b1: number;
  let b2: number;
  if (isGrade1) {
    b0 = randIntRng(rng, 1, 5);
    b1 = randIntRng(rng, 2, 5);
    b2 = randIntRng(rng, 1, 5);
  } else {
    b0 = randIntRng(rng, 3, 10);
    b1 = randIntRng(rng, 4, 11);
    b2 = randIntRng(rng, 3, 10);
  }
  const m0 = b0 + b1;
  const m1 = b1 + b2;
  const top = m0 + m1;
  const solutionRows = [[top], [m0, m1], [b0, b1, b2]];

  const pattern = seed % 3;
  // Pattern 0: [top=null], [null, null], [b0, b1, b2]
  // Pattern 1: [top=null], [m0, null], [b0, null, b2]
  // Pattern 2: [top], [null, m1], [b0, null, null]
  const givensRows: (number | null)[][] =
    pattern === 0
      ? [[null], [null, null], [b0, b1, b2]]
      : pattern === 1
        ? [[null], [m0, null], [b0, null, b2]]
        : [[top], [null, m1], [b0, null, null]];

  const bw = 54;
  const bh = 28;
  const gapX = 4;
  const gapY = 4;
  const totalW = 3 * bw + 2 * gapX + 24;
  const totalH = 3 * bh + 2 * gapY + 18;

  const rects: string[] = [];
  givensRows.forEach((row, rIdx) => {
    const count = row.length;
    const rowW = count * bw + (count - 1) * gapX;
    const startX = (totalW - rowW) / 2;
    const y = 9 + (2 - rIdx) * (bh + gapY); // Wait: rIdx 0 is top!
    const brickY = 9 + rIdx * (bh + gapY);
    void y;
    row.forEach((val, cIdx) => {
      const x = startX + cIdx * (bw + gapX);
      const isGiven = val !== null;
      rects.push(
        `<rect x="${x}" y="${brickY}" width="${bw}" height="${bh}" rx="4" class="${isGiven ? 'svg-illus-accent' : 'svg-illus-paper'}" fill="${isGiven ? '#FEF3C7' : '#FFFFFF'}" stroke="#0F172A" stroke-width="1.8"/>`
      );
      if (isGiven) {
        rects.push(
          `<text x="${x + bw / 2}" y="${brickY + 19}" text-anchor="middle" font-size="13" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${val}</text>`
        );
      } else {
        rects.push(
          `<line x1="${x + 12}" y1="${brickY + 21}" x2="${x + bw - 12}" y2="${brickY + 21}" stroke="#94A3B8" stroke-width="1" stroke-dasharray="2 2"/>`
        );
      }
    });
  });

  const svgHtml = `<svg viewBox="0 0 ${totalW} ${totalH}" style="width:100%;max-width:210px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${rects.join('')}</svg>`;

  const hintText =
    pattern === 0
      ? pickL(
          {
            es: `Suma dos ladrillos vecinos de abajo para calcular el de arriba: ${b0} + ${b1} = …`,
            eu: `Batu beheko ondoko bi adreilu goikoa lortzeko: ${b0} + ${b1} = …`,
            ca: `Suma dos maons veïns de sota per calcular el de dalt: ${b0} + ${b1} = …`,
            gl: `Suma dous ladrillos veciños de abaixo para calcular o de arriba: ${b0} + ${b1} = …`,
          },
          locale
        )
      : pattern === 1
        ? pickL(
            {
              es: `Para hallar el ladrillo central de abajo, piensa: ${b0} + ? = ${m0} (resta ${m0} − ${b0}).`,
              eu: `Beheko erdiko adreilua aurkitzeko, pentsatu: ${b0} + ? = ${m0} (${m0} − ${b0}).`,
              ca: `Per trobar el maó central de sota, pensa: ${b0} + ? = ${m0} (${m0} − ${b0}).`,
              gl: `Para atopar o ladrillo central de abaixo, pensa: ${b0} + ? = ${m0} (${m0} − ${b0}).`,
            },
            locale
          )
        : pickL(
            {
              es: `Empieza por la cima: ${top} − ${m1} te da el ladrillo izquierdo del piso del medio.`,
              eu: `Hasi gailurretik: ${top} − ${m1} eginez erdiko solairuko ezkerreko adreilua lortuko duzu.`,
              ca: `Comença pel cim: ${top} − ${m1} et dona el maó esquerre del pis del mig.`,
              gl: `Comeza pola cima: ${top} − ${m1} dáche o ladrillo esquerdo do andar do medio.`,
            },
            locale
          );

  return {
    id: `ing_${indexLabel}_pyr_${seed}`,
    kind: 'pyramid_magic',
    categoryLabel: pickL(
      { es: 'Pirámide', eu: 'Piramidea', ca: 'Piràmide', gl: 'Pirámide' },
      locale
    ),
    title: pickL(
      {
        es: 'Pirámide de Sumas',
        eu: 'Batuketen Piramidea',
        ca: 'Piràmide de Sumes',
        gl: 'Pirámide de Sumas',
      },
      locale
    ),
    instruction: pickL(
      {
        es: 'Cada ladrillo vale la suma de los dos de abajo.',
        eu: 'Adreilu bakoitza azpiko bien batura da.',
        ca: 'Cada maó val la suma dels dos de sota.',
        gl: 'Cada ladrillo vale a suma dos dous de abaixo.',
      },
      locale
    ),
    hint: hintText,
    svgHtml,
    solutionSummary: `${top} | ${m0}, ${m1} | ${b0}, ${b1}, ${b2}`,
    solutionDetail: pickL(
      {
        es: `Cima: ${top} · Piso medio: ${m0} y ${m1} · Base: ${b0}, ${b1}, ${b2}`,
        eu: `Gailurra: ${top} · Erdia: ${m0} eta ${m1} · Oinarria: ${b0}, ${b1}, ${b2}`,
        ca: `Cim: ${top} · Pis mitjà: ${m0} i ${m1} · Base: ${b0}, ${b1}, ${b2}`,
        gl: `Cima: ${top} · Medio: ${m0} e ${m1} · Base: ${b0}, ${b1}, ${b2}`,
      },
      locale
    ),
    interactive: {
      type: 'pyramid',
      rows: givensRows,
      solutionRows,
    },
  };
}

function transformGridDihedral<T>(grid: T[][], mode: number): T[][] {
  const n = grid.length;
  let res = grid.map((r) => [...r]);
  const rot = mode % 4;
  for (let k = 0; k < rot; k += 1) {
    const next: T[][] = Array.from({ length: n }, () => Array(n));
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        next[c][n - 1 - r] = res[r][c];
      }
    }
    res = next;
  }
  if (Math.floor(mode / 4) % 2 === 1) {
    res = res.map((row) => [...row].reverse());
  }
  return res;
}

function buildMagicSquarePuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const cycle = getCycle(curso);
  const rng = createRng(seed * 47 + 13);
  const isCycle3 = cycle === 'ciclo3';
  const use4x4 = isCycle3 && seed % 2 === 0;
  const useDecimals = isCycle3 && !use4x4;

  let solRaw: number[][];
  let givensMask: boolean[][];
  let sumaObjetivoNum: number;

  if (use4x4) {
    const base4 = [
      [16, 3, 2, 13],
      [5, 10, 11, 8],
      [9, 6, 7, 12],
      [4, 15, 14, 1],
    ];
    const mask4 = [
      [true, false, true, true],
      [true, true, false, true],
      [false, true, true, false],
      [true, false, false, true],
    ];
    const mode = randIntRng(rng, 0, 7);
    const shift = randIntRng(rng, 0, 5);
    solRaw = transformGridDihedral(base4, mode).map((r) => r.map((v) => v + shift));
    givensMask = transformGridDihedral(mask4, mode);
    sumaObjetivoNum = 34 + 4 * shift;
  } else {
    const base3 = [
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ];
    const mask3 = [
      [true, true, false],
      [true, true, false],
      [false, false, true],
    ];
    const mode = randIntRng(rng, 0, 7);
    if (useDecimals) {
      const shiftHalf = randIntRng(rng, 0, 4) * 0.5;
      solRaw = transformGridDihedral(base3, mode).map((r) =>
        r.map((v) => Number((v * 0.5 + shiftHalf).toFixed(1)))
      );
      sumaObjetivoNum = Number((7.5 + 3 * shiftHalf).toFixed(1));
    } else {
      const mult = curso === '4º Primaria' ? randIntRng(rng, 1, 2) : 1;
      const shift = randIntRng(rng, 0, 6);
      solRaw = transformGridDihedral(base3, mode).map((r) => r.map((v) => v * mult + shift));
      sumaObjetivoNum = 15 * mult + 3 * shift;
    }
    givensMask = transformGridDihedral(mask3, mode);
  }

  const fmt = (n: number) =>
    Number.isInteger(n) ? String(n) : formatNumberLocale(n, locale);
  const targetSumStr = fmt(sumaObjetivoNum);
  const size = solRaw.length;
  const solutionStr = solRaw.map((r) => r.map(fmt));
  const givensStr = solRaw.map((r, rIdx) =>
    r.map((val, cIdx) => (givensMask[rIdx][cIdx] ? fmt(val) : null))
  );

  const cellSize = size === 4 ? 32 : 38;
  const gridPx = size * cellSize;
  const pad = 10;
  const totalW = gridPx + pad * 2;
  const totalH = gridPx + 28;
  const cellsSvg: string[] = [];

  cellsSvg.push(
    `<text x="${totalW / 2}" y="13" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0F172A" font-family="Plus Jakarta Sans, sans-serif">${esc(
      pickL(
        {
          es: `Suma mágica = ${targetSumStr}`,
          eu: `Batura magikoa = ${targetSumStr}`,
          ca: `Suma màgica = ${targetSumStr}`,
          gl: `Suma máxica = ${targetSumStr}`,
        },
        locale
      )
    )}</text>`
  );

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const x = pad + c * cellSize;
      const y = 20 + r * cellSize;
      const val = givensStr[r][c];
      const isGiven = val !== null;
      cellsSvg.push(
        `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" class="${isGiven ? 'svg-illus-soft' : 'svg-illus-paper'}" fill="${isGiven ? '#E0F2FE' : '#FFFFFF'}" stroke="#0F172A" stroke-width="1.3"/>`
      );
      if (isGiven) {
        cellsSvg.push(
          `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + 4.5}" text-anchor="middle" font-size="${size === 4 ? 11.5 : 13}" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${esc(val)}</text>`
        );
      }
    }
  }
  cellsSvg.push(
    `<rect x="${pad}" y="20" width="${gridPx}" height="${gridPx}" fill="none" stroke="#0F172A" stroke-width="2.4"/>`
  );

  const svgHtml = `<svg viewBox="0 0 ${totalW} ${totalH}" style="width:100%;max-width:${size === 4 ? 156 : 148}px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${cellsSvg.join('')}</svg>`;

  // Find a first solvable line for hint
  let hintText = pickL(
    {
      es: `Busca una fila o columna donde solo falte 1 número y réstale los conocidos a ${targetSumStr}.`,
      eu: `Bilatu zenbaki bakarra falta den errenkada edo zutabea, eta kendu ezagunak ${targetSumStr} kopuruari.`,
      ca: `Cerca una fila o columna on només falti 1 nombre i resta els coneguts de ${targetSumStr}.`,
      gl: `Busca unha fila ou columna onde só falte 1 número e réstalle os coñecidos a ${targetSumStr}.`,
    },
    locale
  );
  for (let r = 0; r < size; r += 1) {
    const blanks = givensStr[r].filter((v) => v === null).length;
    if (blanks === 1) {
      const knowns = givensStr[r].filter((v): v is string => v !== null).join(' + ');
      hintText = pickL(
        {
          es: `Empieza por la fila ${r + 1}: ya tienes ${knowns}. Resta su suma a ${targetSumStr}.`,
          eu: `Hasi ${r + 1}. errenkadatik: ${knowns} dituzu jada. Kendu batura ${targetSumStr} kopuruari.`,
          ca: `Comença per la fila ${r + 1}: ja tens ${knowns}. Resta la seva suma a ${targetSumStr}.`,
          gl: `Comeza pola fila ${r + 1}: xa tes ${knowns}. Resta a súa suma a ${targetSumStr}.`,
        },
        locale
      );
      break;
    }
  }

  return {
    id: `ing_${indexLabel}_magic_${seed}`,
    kind: 'pyramid_magic',
    categoryLabel: pickL(
      {
        es: use4x4 ? 'Cuadrado 4×4' : 'Cuadrado Mágico',
        eu: use4x4 ? '4×4 Karratua' : 'Karratu Magikoa',
        ca: use4x4 ? 'Quadrat 4×4' : 'Quadrat Màgic',
        gl: use4x4 ? 'Cadrado 4×4' : 'Cadrado Máxico',
      },
      locale
    ),
    title: useDecimals
      ? pickL(
          {
            es: 'Cuadrado Mágico Decimal',
            eu: 'Karratu Magiko Hamartarra',
            ca: 'Quadrat Màgic Decimal',
            gl: 'Cadrado Máxico Decimal',
          },
          locale
        )
      : pickL(
          {
            es: `Cuadrado Mágico ${size}×${size}`,
            eu: `${size}×${size} Karratu Magikoa`,
            ca: `Quadrat Màgic ${size}×${size}`,
            gl: `Cadrado Máxico ${size}×${size}`,
          },
          locale
        ),
    instruction: pickL(
      {
        es: `Filas, columnas y diagonales deben sumar ${targetSumStr}.`,
        eu: `Errenkada, zutabe eta diagonalek ${targetSumStr} batu behar dute.`,
        ca: `Files, columnes i diagonals han de sumar ${targetSumStr}.`,
        gl: `Filas, columnas e diagonais deben sumar ${targetSumStr}.`,
      },
      locale
    ),
    hint: hintText,
    svgHtml,
    solutionSummary: solutionStr.map((r) => `[${r.join(', ')}]`).join(' · '),
    solutionDetail: pickL(
      {
        es: `Suma objetivo ${targetSumStr}: ${solutionStr.map((r) => r.join('-')).join(' / ')}`,
        eu: `${targetSumStr} batura: ${solutionStr.map((r) => r.join('-')).join(' / ')}`,
        ca: `Suma objectiu ${targetSumStr}: ${solutionStr.map((r) => r.join('-')).join(' / ')}`,
        gl: `Suma obxectivo ${targetSumStr}: ${solutionStr.map((r) => r.join('-')).join(' / ')}`,
      },
      locale
    ),
    interactive: {
      type: 'magic_square',
      size,
      givens: givensStr,
      solution: solutionStr,
      targetSum: targetSumStr,
    },
  };
}

// ============================================================================
// 2. MINI-SUDOKU (4x4 / 6x6) & KENKEN MATEMÁTICO (4x4)
// ============================================================================

function countSudokuSolutions(
  board: (number | null)[][],
  n: number,
  boxRows: number,
  boxCols: number,
  limit = 2
): number {
  let count = 0;
  const grid = board.map((r) => [...r]);

  const isValid = (r: number, c: number, val: number): boolean => {
    for (let i = 0; i < n; i += 1) {
      if (grid[r][i] === val || grid[i][c] === val) return false;
    }
    const br = Math.floor(r / boxRows) * boxRows;
    const bc = Math.floor(c / boxCols) * boxCols;
    for (let dr = 0; dr < boxRows; dr += 1) {
      for (let dc = 0; dc < boxCols; dc += 1) {
        if (grid[br + dr][bc + dc] === val) return false;
      }
    }
    return true;
  };

  const solve = (): void => {
    if (count >= limit) return;
    let bestR = -1;
    let bestC = -1;
    let bestCands: number[] | null = null;

    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (grid[r][c] === null) {
          const cands: number[] = [];
          for (let v = 1; v <= n; v += 1) {
            if (isValid(r, c, v)) cands.push(v);
          }
          if (cands.length === 0) return;
          if (!bestCands || cands.length < bestCands.length) {
            bestR = r;
            bestC = c;
            bestCands = cands;
            if (cands.length === 1) break;
          }
        }
      }
      if (bestCands && bestCands.length === 1) break;
    }

    if (bestR === -1) {
      count += 1;
      return;
    }

    for (const v of bestCands!) {
      grid[bestR][bestC] = v;
      solve();
      grid[bestR][bestC] = null;
      if (count >= limit) return;
    }
  };

  solve();
  return count;
}

function generateSolvableSudoku(
  n: 4 | 6,
  rng: () => number,
  targetHoles: number
): { givens: (number | null)[][]; solution: number[][]; boxRows: number; boxCols: number } {
  const boxRows = 2;
  const boxCols = n === 4 ? 2 : 3;
  const base =
    n === 4
      ? [
          [1, 2, 3, 4],
          [3, 4, 1, 2],
          [2, 1, 4, 3],
          [4, 3, 2, 1],
        ]
      : [
          [1, 2, 3, 4, 5, 6],
          [4, 5, 6, 1, 2, 3],
          [2, 3, 1, 5, 6, 4],
          [5, 6, 4, 2, 3, 1],
          [3, 1, 2, 6, 4, 5],
          [6, 4, 5, 3, 1, 2],
        ];

  const digits = shuffleRng(rng, Array.from({ length: n }, (_, i) => i + 1));
  let grid = base.map((row) => row.map((v) => digits[v - 1]));

  // Swap bands & rows within bands
  if (n === 4) {
    if (rng() > 0.5) [grid[0], grid[1]] = [grid[1], grid[0]];
    if (rng() > 0.5) [grid[2], grid[3]] = [grid[3], grid[2]];
    if (rng() > 0.5) [grid[0], grid[1], grid[2], grid[3]] = [grid[2], grid[3], grid[0], grid[1]];
  } else {
    for (let b = 0; b < 3; b += 1) {
      if (rng() > 0.5) [grid[b * 2], grid[b * 2 + 1]] = [grid[b * 2 + 1], grid[b * 2]];
    }
    const bandOrder = shuffleRng(rng, [0, 1, 2]);
    grid = bandOrder.flatMap((b) => [grid[b * 2], grid[b * 2 + 1]]);
  }

  const coords = shuffleRng(
    rng,
    Array.from({ length: n * n }, (_, idx) => [Math.floor(idx / n), idx % n] as [number, number])
  );

  const givens: (number | null)[][] = grid.map((r) => [...r]);
  let holes = 0;
  for (const [r, c] of coords) {
    if (holes >= targetHoles) break;
    const prev = givens[r][c];
    givens[r][c] = null;
    if (countSudokuSolutions(givens, n, boxRows, boxCols, 2) === 1) {
      holes += 1;
    } else {
      givens[r][c] = prev;
    }
  }

  return { givens, solution: grid, boxRows, boxCols };
}

function countKenKenSolutions(
  n: number,
  cages: { cells: [number, number][]; op: '+' | '-' | '×' | '÷' | ''; target: number }[],
  limit = 2
): number {
  let count = 0;
  const grid: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  const cellToCage = new Map<string, number>();
  cages.forEach((cg, idx) => {
    cg.cells.forEach(([r, c]) => cellToCage.set(`${r},${c}`, idx));
  });

  const isCageConsistent = (cageIdx: number): boolean => {
    const cg = cages[cageIdx];
    const vals = cg.cells.map(([r, c]) => grid[r][c]);
    if (vals.some((v) => v === 0)) return true; // not complete yet
    if (cg.op === '') return vals[0] === cg.target;
    if (cg.op === '+') return vals.reduce((a, b) => a + b, 0) === cg.target;
    if (cg.op === '×') return vals.reduce((a, b) => a * b, 1) === cg.target;
    if (cg.op === '-') return Math.abs(vals[0] - vals[1]) === cg.target;
    if (cg.op === '÷') {
      const hi = Math.max(vals[0], vals[1]);
      const lo = Math.min(vals[0], vals[1]);
      return lo > 0 && hi / lo === cg.target;
    }
    return true;
  };

  const solve = (pos: number): void => {
    if (count >= limit) return;
    if (pos === n * n) {
      count += 1;
      return;
    }
    const r = Math.floor(pos / n);
    const c = pos % n;
    const cIdx = cellToCage.get(`${r},${c}`)!;
    for (let v = 1; v <= n; v += 1) {
      let clash = false;
      for (let i = 0; i < r; i += 1) if (grid[i][c] === v) clash = true;
      for (let j = 0; j < c; j += 1) if (grid[r][j] === v) clash = true;
      if (clash) continue;
      grid[r][c] = v;
      if (isCageConsistent(cIdx)) {
        solve(pos + 1);
      }
      grid[r][c] = 0;
      if (count >= limit) return;
    }
  };

  solve(0);
  return count;
}

function buildKenKenPuzzle(
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const rng = createRng(seed * 59 + 19);
  const latinBase = [
    [1, 2, 3, 4],
    [2, 1, 4, 3],
    [3, 4, 1, 2],
    [4, 3, 2, 1],
  ];
  const rowPerm = shuffleRng(rng, [0, 1, 2, 3]);
  const colPerm = shuffleRng(rng, [0, 1, 2, 3]);
  const digitPerm = shuffleRng(rng, [1, 2, 3, 4]);
  const sol = rowPerm.map((r) => colPerm.map((c) => digitPerm[latinBase[r][c] - 1]));

  const cageShapes: [number, number][][] = [
    [[0, 0], [0, 1]],
    [[0, 2], [1, 2]],
    [[0, 3]],
    [[1, 0], [2, 0]],
    [[1, 1], [2, 1]],
    [[1, 3], [2, 3]],
    [[2, 2]],
    [[3, 0], [3, 1]],
    [[3, 2], [3, 3]],
  ];

  const makeCages = (opBias: number) =>
    cageShapes.map((cells, idx) => {
      if (cells.length === 1) {
        const [r, c] = cells[0];
        return { id: idx, cells, op: '' as const, target: sol[r][c], label: `${sol[r][c]}` };
      }
      const [r1, c1] = cells[0];
      const [r2, c2] = cells[1];
      const a = sol[r1][c1];
      const b = sol[r2][c2];
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      let op: '+' | '-' | '×' | '÷' = '+';
      if ((idx + opBias) % 4 === 0 && hi % lo === 0 && hi !== lo) {
        op = '÷';
      } else if ((idx + opBias) % 3 === 1) {
        op = '×';
      } else if ((idx + opBias) % 3 === 2) {
        op = '-';
      }
      const target =
        op === '+'
          ? a + b
          : op === '×'
            ? a * b
            : op === '-'
              ? hi - lo
              : Math.round(hi / lo);
      return { id: idx, cells, op, target, label: `${target}${op}` };
    });

  let cages = makeCages(0);
  for (let bias = 0; bias < 12; bias += 1) {
    const cand = makeCages(bias);
    if (countKenKenSolutions(4, cand, 2) === 1) {
      cages = cand;
      break;
    }
  }
  // Fallback safety: if any bias wasn't unique, turn one 2-cell cage into singles
  if (countKenKenSolutions(4, cages, 2) !== 1) {
    cages = cages.flatMap((cg, idx) =>
      idx === 0 && cg.cells.length > 1
        ? cg.cells.map(([r, c], sub) => ({
            id: idx * 10 + sub,
            cells: [[r, c] as [number, number]],
            op: '' as const,
            target: sol[r][c],
            label: `${sol[r][c]}`,
          }))
        : [cg]
    );
  }

  const n = 4;
  const cellSize = 36;
  const pad = 10;
  const gridPx = n * cellSize;
  const totalSize = gridPx + pad * 2;
  const cellToCage = new Map<string, number>();
  cages.forEach((cg, idx) => cg.cells.forEach(([r, c]) => cellToCage.set(`${r},${c}`, idx)));

  const svgParts: string[] = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const x = pad + c * cellSize;
      const y = pad + r * cellSize;
      svgParts.push(
        `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9"/>`
      );
    }
  }
  // Cage labels in top-left cell of each cage
  cages.forEach((cg) => {
    const [r, c] = cg.cells[0];
    const x = pad + c * cellSize + 3;
    const y = pad + r * cellSize + 10.5;
    svgParts.push(
      `<text x="${x}" y="${y}" font-size="8.8" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${esc(cg.label)}</text>`
    );
  });
  // Thick cage boundaries
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const x = pad + c * cellSize;
      const y = pad + r * cellSize;
      const cid = cellToCage.get(`${r},${c}`);
      if (r === 0 || cellToCage.get(`${r - 1},${c}`) !== cid) {
        svgParts.push(`<line x1="${x}" y1="${y}" x2="${x + cellSize}" y2="${y}" stroke="#0F172A" stroke-width="2.4"/>`);
      }
      if (r === n - 1 || cellToCage.get(`${r + 1},${c}`) !== cid) {
        svgParts.push(`<line x1="${x}" y1="${y + cellSize}" x2="${x + cellSize}" y2="${y + cellSize}" stroke="#0F172A" stroke-width="2.4"/>`);
      }
      if (c === 0 || cellToCage.get(`${r},${c - 1}`) !== cid) {
        svgParts.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + cellSize}" stroke="#0F172A" stroke-width="2.4"/>`);
      }
      if (c === n - 1 || cellToCage.get(`${r},${c + 1}`) !== cid) {
        svgParts.push(`<line x1="${x + cellSize}" y1="${y}" x2="${x + cellSize}" y2="${y + cellSize}" stroke="#0F172A" stroke-width="2.4"/>`);
      }
    }
  }

  const svgHtml = `<svg viewBox="0 0 ${totalSize} ${totalSize}" style="width:100%;max-width:154px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${svgParts.join('')}</svg>`;
  const solStr = sol.map((r) => r.map(String));
  const emptyGivens = sol.map(() => Array(4).fill(null) as (string | null)[]);
  const singleCage = cages.find((c) => c.cells.length === 1);

  return {
    id: `ing_${indexLabel}_kenken_${seed}`,
    kind: 'sudoku_kenken',
    categoryLabel: 'KenKen 4×4',
    title: pickL(
      {
        es: 'KenKen Matemático 4×4',
        eu: '4×4 KenKen Matematikoa',
        ca: 'KenKen Matemàtic 4×4',
        gl: 'KenKen Matemático 4×4',
      },
      locale
    ),
    instruction: pickL(
      {
        es: 'Del 1 al 4 sin repetir en fila ni columna; cumple cada caja.',
        eu: '1etik 4ra errepikatu gabe errenkada eta zutabeetan.',
        ca: 'De l’1 al 4 sense repetir en fila ni columna; compleix cada caixa.',
        gl: 'Do 1 ao 4 sen repetir en fila nin columna; cumpre cada caixa.',
      },
      locale
    ),
    hint: singleCage
      ? pickL(
          {
            es: `Empieza colocando los números sueltos sin operación (como el ${singleCage.label}) y luego deduce las parejas de multiplicar o dividir.`,
            eu: `Hasi eragiketarik gabeko zenbaki solteak jartzen (${singleCage.label} bezala) eta gero biderketa/zatiketa bikoteak atera.`,
            ca: `Comença col·locant els nombres sols sense operació (com el ${singleCage.label}) i després dedueix les parelles.`,
            gl: `Comeza colocando os números soltos sen operación (como o ${singleCage.label}) e logo deduce as parellas.`,
          },
          locale
        )
      : pickL(
          {
            es: 'Empieza por las cajas de multiplicación o división, porque tienen pocas combinaciones posibles del 1 al 4.',
            eu: 'Hasi biderketa edo zatiketako kutxetatik, 1etik 4ra konbinazio gutxi baitituzte.',
            ca: 'Comença per les caixes de multiplicació o divisió, perquè tenen poques combinacions possibles de l’1 al 4.',
            gl: 'Comeza polas caixas de multiplicación ou división, porque teñen poucas combinacións posibles do 1 ao 4.',
          },
          locale
        ),
    svgHtml,
    solutionSummary: solStr.map((r) => `[${r.join(' ')}]`).join(' · '),
    solutionDetail: `KenKen 4×4: ${solStr.map((r) => r.join('-')).join(' / ')}`,
    interactive: {
      type: 'kenken',
      size: 4,
      givens: emptyGivens,
      solution: solStr,
      cages: cages.map((c) => ({ id: c.id, cells: c.cells, label: c.label })),
    },
  };
}

function buildSudokuOrKenKenPuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const isGrade5or6 = curso === '5º Primaria' || curso === '6º Primaria';
  if (isGrade5or6 && seed % 2 === 1) {
    return buildKenKenPuzzle(locale, seed, indexLabel);
  }
  const is4x4 =
    curso === '1º Primaria' || curso === '2º Primaria' || curso === '3º Primaria';
  const n: 4 | 6 = is4x4 ? 4 : 6;
  const targetHoles = is4x4 ? (curso === '1º Primaria' ? 6 : 8) : 16;
  const rng = createRng(seed * 73 + 29);
  const { givens, solution, boxRows, boxCols } = generateSolvableSudoku(n, rng, targetHoles);

  const cellSize = n === 4 ? 34 : 26;
  const pad = 10;
  const gridPx = n * cellSize;
  const totalSize = gridPx + pad * 2;
  const svgParts: string[] = [];

  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const x = pad + c * cellSize;
      const y = pad + r * cellSize;
      const val = givens[r][c];
      const isGiven = val !== null;
      svgParts.push(
        `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" class="${isGiven ? 'svg-illus-soft' : 'svg-illus-paper'}" fill="${isGiven ? '#F1F5F9' : '#FFFFFF'}" stroke="#94A3B8" stroke-width="0.9"/>`
      );
      if (isGiven) {
        svgParts.push(
          `<text x="${x + cellSize / 2}" y="${y + cellSize / 2 + (n === 4 ? 5 : 4)}" text-anchor="middle" font-size="${n === 4 ? 14 : 11.5}" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${val}</text>`
        );
      }
    }
  }
  // Thick region dividers
  for (let r = 0; r <= n; r += boxRows) {
    const y = pad + r * cellSize;
    svgParts.push(
      `<line x1="${pad}" y1="${y}" x2="${pad + gridPx}" y2="${y}" stroke="#0F172A" stroke-width="2.5"/>`
    );
  }
  for (let c = 0; c <= n; c += boxCols) {
    const x = pad + c * cellSize;
    svgParts.push(
      `<line x1="${x}" y1="${pad}" x2="${x}" y2="${pad + gridPx}" stroke="#0F172A" stroke-width="2.5"/>`
    );
  }

  const svgHtml = `<svg viewBox="0 0 ${totalSize} ${totalSize}" style="width:100%;max-width:${n === 4 ? 154 : 172}px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${svgParts.join('')}</svg>`;

  const givensStr = givens.map((r) => r.map((v) => (v === null ? null : String(v))));
  const solStr = solution.map((r) => r.map(String));

  // Find a row/box with few blanks for hint
  let hintTarget = '';
  for (let r = 0; r < n; r += 1) {
    const nulls = givens[r].filter((v) => v === null).length;
    if (nulls === 1 || nulls === 2) {
      hintTarget = pickL(
        {
          es: `Fíjate en la fila ${r + 1}: solo faltan ${nulls} números del 1 al ${n}.`,
          eu: `Begiratu ${r + 1}. errenkadari: 1etik ${n}rako ${nulls} zenbaki baino ez dira falta.`,
          ca: `Fixa’t en la fila ${r + 1}: només falten ${nulls} nombres de l’1 al ${n}.`,
          gl: `Fíxate na fila ${r + 1}: só faltan ${nulls} números do 1 ao ${n}.`,
        },
        locale
      );
      break;
    }
  }
  if (!hintTarget) {
    hintTarget = pickL(
      {
        es: `Busca una caja o fila donde ya aparezcan casi todos los números del 1 al ${n}.`,
        eu: `Bilatu 1etik ${n}rako ia zenbaki guztiak agertzen diren kutxa edo errenkada bat.`,
        ca: `Cerca una caixa o fila on ja apareguin gairebé tots els nombres de l’1 al ${n}.`,
        gl: `Busca unha caixa ou fila onde xa aparezan case todos os números do 1 ao ${n}.`,
      },
      locale
    );
  }

  return {
    id: `ing_${indexLabel}_sud_${seed}`,
    kind: 'sudoku_kenken',
    categoryLabel: `Sudoku ${n}×${n}`,
    title: pickL(
      {
        es: `Mini-Sudoku ${n}×${n}`,
        eu: `${n}×${n} Mini-Sudokua`,
        ca: `Mini-Sudoku ${n}×${n}`,
        gl: `Mini-Sudoku ${n}×${n}`,
      },
      locale
    ),
    instruction: pickL(
      {
        es: `Completa del 1 al ${n} sin repetir en fila, columna ni caja.`,
        eu: `Osatu 1etik ${n}ra errenkada, zutabe edo kutxan errepikatu gabe.`,
        ca: `Completa de l’1 al ${n} sense repetir en fila, columna ni caixa.`,
        gl: `Completa do 1 ao ${n} sen repetir en fila, columna nin caixa.`,
      },
      locale
    ),
    hint: hintTarget,
    svgHtml,
    solutionSummary: solStr.map((r) => `[${r.join(' ')}]`).join(' · '),
    solutionDetail: `Sudoku ${n}×${n}: ${solStr.map((r) => r.join('-')).join(' / ')}`,
    interactive: {
      type: 'sudoku',
      size: n,
      givens: givensStr,
      solution: solStr,
      boxRows,
      boxCols,
    },
  };
}

// ============================================================================
// 3. BALANZAS DE LÓGICA / CRIPTOARITMÉTICA
// ============================================================================

function drawSymbolGlyphSvg(glyph: '▲' | '●' | '■', cx: number, cy: number, size = 9): string {
  if (glyph === '▲') {
    const h = size * 0.95;
    return `<polygon points="${cx},${cy - h} ${cx - size},${cy + h * 0.78} ${cx + size},${cy + h * 0.78}" class="svg-illus-accent" fill="#FDE68A" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  if (glyph === '●') {
    return `<circle cx="${cx}" cy="${cy}" r="${size * 0.85}" class="svg-illus-soft" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.6"/>`;
  }
  const side = size * 1.6;
  return `<rect x="${cx - side / 2}" y="${cy - side / 2}" width="${side}" height="${side}" rx="2" class="svg-data-light" fill="#DDD6FE" stroke="#0F172A" stroke-width="1.6"/>`;
}

function renderBalanceRowSvg(
  yTop: number,
  leftGlyphs: ('▲' | '●' | '■')[],
  rightText: string,
  width = 240
): string {
  const beamY = yTop + 26;
  const cx = width / 2;
  const leftPanX = 62;
  const rightPanX = width - 62;

  const glyphStep = leftGlyphs.length >= 3 ? 21 : 24;
  const glyphsStart = leftPanX - ((leftGlyphs.length - 1) * glyphStep) / 2;
  const glyphsSvg = leftGlyphs
    .map((g, idx) => drawSymbolGlyphSvg(g, glyphsStart + idx * glyphStep, beamY - 12, 8.5))
    .join('');

  return `<g>
    <!-- Fulcro y viga -->
    <polygon points="${cx},${beamY + 2} ${cx - 8},${beamY + 14} ${cx + 8},${beamY + 14}" fill="#334155"/>
    <line x1="${leftPanX}" y1="${beamY}" x2="${rightPanX}" y2="${beamY}" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
    <!-- Platillo izquierdo -->
    <line x1="${leftPanX - 30}" y1="${beamY}" x2="${leftPanX + 30}" y2="${beamY}" stroke="#0F172A" stroke-width="2.6"/>
    ${glyphsSvg}
    <!-- Platillo derecho (peso numérico) -->
    <line x1="${rightPanX - 28}" y1="${beamY}" x2="${rightPanX + 28}" y2="${beamY}" stroke="#0F172A" stroke-width="2.6"/>
    <rect x="${rightPanX - 20}" y="${beamY - 22}" width="40" height="20" rx="4" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
    <text x="${rightPanX}" y="${beamY - 8}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${esc(rightText)}</text>
  </g>`;
}

function buildBalanceOrCryptoPuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const cycle = getCycle(curso);
  const rng = createRng(seed * 89 + 41);

  if (cycle === 'ciclo1') {
    const cir = randIntRng(rng, 2, curso === '1º Primaria' ? 6 : 9);
    let tri = randIntRng(rng, 2, curso === '1º Primaria' ? 8 : 11);
    if (tri === cir) tri += 1;

    const svgRows = [
      renderBalanceRowSvg(4, ['●', '●'], String(cir * 2), 240),
      renderBalanceRowSvg(54, ['●', '▲'], String(cir + tri), 240),
    ].join('');
    const svgHtml = `<svg viewBox="0 0 240 100" style="width:100%;max-width:236px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${svgRows}</svg>`;

    return {
      id: `ing_${indexLabel}_bal_${seed}`,
      kind: 'balance_crypto',
      categoryLabel: pickL(
        { es: 'Balanza Lógica', eu: 'Balantza Logikoa', ca: 'Balança Lògica', gl: 'Balanza Lóxica' },
        locale
      ),
      title: pickL(
        {
          es: 'Balanzas en Equilibrio',
          eu: 'Balantzak Orekan',
          ca: 'Balances en Equilibri',
          gl: 'Balanzas en Equilibrio',
        },
        locale
      ),
      instruction: pickL(
        {
          es: 'Cada balanza está equilibrada. Halla cuánto vale cada figura.',
          eu: 'Balantza bakoitza orekan dago. Aurkitu irudi bakoitzaren balioa.',
          ca: 'Cada balança està equilibrada. Troba quant val cada figura.',
          gl: 'Cada balanza está equilibrada. Atopa canto vale cada figura.',
        },
        locale
      ),
      hint: pickL(
        {
          es: `En la primera balanza hay 2 círculos iguales que suman ${cir * 2}. ¿Cuál es la mitad de ${cir * 2}?`,
          eu: `Lehen balantzan ${cir * 2} batzen duten 2 zirkulu berdin daude. Zein da ${cir * 2}(r)en erdia?`,
          ca: `A la primera balança hi ha 2 cercles iguals que sumen ${cir * 2}. Quina és la meitat de ${cir * 2}?`,
          gl: `Na primeira balanza hai 2 círculos iguais que suman ${cir * 2}. Cal é a metade de ${cir * 2}?`,
        },
        locale
      ),
      svgHtml,
      extraFooterHtml: `<div class="ingenio-symbol-inputs">
        <span class="ing-sym-slot">● = <span class="ing-blank-box"></span></span>
        <span class="ing-sym-slot">▲ = <span class="ing-blank-box"></span></span>
      </div>`,
      solutionSummary: `● = ${cir}, ▲ = ${tri}`,
      solutionDetail: `● = ${cir} (2×${cir}=${cir * 2}) · ▲ = ${tri} (${cir}+${tri}=${cir + tri})`,
      interactive: {
        type: 'symbols',
        symbols: [
          { glyph: '●', name: '●', key: 'cir', expected: cir },
          { glyph: '▲', name: '▲', key: 'tri', expected: tri },
        ],
      },
    };
  }

  // Ciclo 2 & Ciclo 3: alternate between 3-symbol balance scale and cryptarithmetic addition
  if (seed % 2 === 1) {
    // Cryptarithmetic: two 2-digit numbers with symbols ▲, ●, ■ (distinct digits 1..9)
    let tri = 2;
    let cir = 4;
    let sq = 5;
    let fixedTens2 = 1;
    let fixedUnits1 = 3;
    let totalNum = 47;

    // Construct guaranteed unique 2-digit addition: (▲ [fixedUnits1]) + ([fixedTens2] ●) = ■ [sumUnits] OR ▲● + ▲● = ■ [u]
    for (let tries = 0; tries < 25; tries += 1) {
      const a = randIntRng(rng, 2, 7);
      const b = randIntRng(rng, 1, 4);
      const c = a + b;
      const u = randIntRng(rng, 2, 7);
      const carryTen = b + u >= 10 ? 1 : 0;
      const resTens = a + 1 + carryTen;
      if (c <= 9 && resTens <= 9 && a !== b && b !== resTens && a !== resTens) {
        // Check uniqueness: (T * 10 + u) + (10 + C) = S * 10 + ((u+C)%10) -> wait let's write ▲ u + 1 ● = ■ c
        // Here given u, 1, c: u + ● has units digit c (if c != u), so ● is unique! And ▲ + 1 + carry = ■. Wait that still has multiple (▲, ■)!
        // Better: ▲ + ▲ = ■ (even) AND ▲● + ●▲? No, give total in numbers!
        // Wait:   ▲ ●
        //       + ▲ 3
        //       ─────
        //         ■ 8   -> ● + 3 = 8 => ● = 5! Still ▲ + ▲ = ■ has ▲=1..4.
        // Instead:
        //         ▲ ●
        //       + ▲ ●
        //       ─────
        //         ■ 8  -> 2*● ends in 8 => ●=4 or 9. With ● + ▲ = 10? Or give:
        //         ▲ 4
        //       + ▲ ●
        //       ─────
        //         6 9  -> 4 + ● = 9 => ● = 5, 2*▲ = 6 => ▲ = 3! (100% unique!)
        // Wait with 3 symbols:
        //         ▲ ●
        //       + ■ ●
        //       ─────
        //         ■ 6  (no)
        // Let's use 2 equations in cryptarithmetic:
        //  ▲ ●  +  ▲ ●  =  6 8   (-> ▲=3, ●=4)  AND  ■ − ▲ = 5  (-> ■=8) !
        // Wait even cleaner: single 3-row cryptarithm where every symbol appears twice or sums to known total!
        // E.g. ▲● + ● = 49 (if ●+●=10? no)
        // Best classic primary cryptarithm with 3 distinct digits ▲, ●, ■:
        //   ▲ ●
        // + ▲ ●
        // + ▲ ●
        // ─────
        //   ■ ●   -> 3*● ends in ● (●=5!), carry 1, 3*▲+1 = ■ (if ▲=2 -> ■=7: 25+25+25=75! Check ALL ▲,●,■ in 1..9:
        //   3*● ≡ ● (mod 10) => 2*● ≡ 0 (mod 10) => ● = 5 (since ● in 1..9)! Carry = 1!
        //   3*▲ + 1 = ■ <= 9 => ▲ in {1, 2}. With ▲=1 -> ■=4 (15+15+15=45). With ▲=2 -> ■=7 (25+25+25=75).
        // Give one clue digit or make a 2-addend unique one using brute-force uniqueness verifier!
        void u;
        void c;
        break;
      }
    }

    // Programmatically pick a cryptarithm of the form:
    //   [▲][●] + [▲][■] = [sum]   OR   [▲][●] + [fixed][●] = [■][sumUnits]
    // Actually let's test candidates with brute force over 1..9 so uniqueness is 100% mathematically proven!
    let topLeft = '▲';
    let topRight = '●';
    let botLeft = '■';
    let botRight = '●';
    let resTensStr = '8';
    let resUnitsStr = '4';
    tri = 3;
    cir = 2;
    sq = 5;

    const templates = [
      // Pattern:  ▲ ●  +  ▲ ●  =  [resTens][resUnits]  (fixes ▲ and ● uniquely), and second op ■ = ▲ + ●? No, keep 1 vertical sum if 2 symbols, or 3-term sum:
      // Let's search: A B + C B = R1 R2  (needs 3 distinct digits for A,B,C? No, if R1, R2 are known numbers, A+C is fixed -> not unique).
      // What IS unique with 3 symbols ▲, ●, ■ and known digits?
      //   ▲ ●  +  ● ■  =  [T][U]  with one extra relation, OR:
      //   ▲ ▲  +  ▲  =  ■ ●   (e.g. 22 + 2 = 24? No, ■=2=▲; 99+9=108; 33+3=36)
      //   ▲ ●  +  ●  =  ● ▲   (no)
      //   Classic 2-row + 3rd row:
      //    ▲ ●
      //  +   ●
      //  ─────
      //    ■ 4   -> ●+● = _4 (●=2 or 7), if ●=2 -> ▲=■ (impossible); if ●=7 -> ▲+1=■ (multiple)
      //   WAIT: If the sum has a 3-digit result or 2 equations, or:
      //    ▲ ●
      //  + ▲ ●
      //  ─────
      //    ■ 6  (if ■ is given as 7 -> 38+38=76; if result is 76 -> ▲=3, ●=8!)
      // Yes!! Giving TWO digits in the result (like 76) or ONE digit in addend + result makes ▲● + ■● = ...?
      // Look at this one:
      //    ▲ ●
      //  + ▲ ●
      //  ─────
      //    9 ●   (2*● ends in ● => ●=0, impossible 1..9)
      // Look at:
      //    ▲ 4
      //  + ■ ▲
      //  ─────
      //    9 7  => 4 + ▲ = 7 => ▲ = 3! Then 3 + ■ = 9 => ■ = 6! Check: 34 + 63 = 97! (100% UNIQUE!)
      // Look at:
      //    ▲ ●
      //  + ■ ▲
      //  ─────
      //    9 5  (still depends on ●+▲)
      // Even better with 3 symbols ▲, ●, ■:
      //    ▲ 2
      //  + ● ▲
      //  + ■ 1
      //  ─────
      //   10 8  -> 2 + ▲ + 1 = 8 (▲=5); wait ●+■ still pairs.
      // What about:
      //    ▲ ▲
      //  + ■ ▲
      //  ─────
      //    ● 9  (▲=3 => 33 + ■3 = ●9, still pairs).
      // To make ALL 3 symbols ▲, ●, ■ uniquely determined in a SINGLE vertical addition:
      // Have units column determine symbol 1, tens column determine symbol 2, and hundreds/extra column or carry determine symbol 3!
      // Look:
      //     ▲ ●
      //   + ▲ ●
      //   +   ■
      //   ─────
      //    ? ? ? -> Or 3-digit + 2-digit:
      //     ■ ▲ 3
      //   +   ● ■
      //   ───────
      //     9 7 8  -> Check!
      //     Units: 3 + ■ = 8  => ■ = 5! (unique!)
      //     Tens:  ▲ + ● = 7  (wait still 2 unknowns!)
      // Wait:
      //     ● ▲ 3
      //   +   ▲ 4
      //   ───────
      //     ■ 8 7  =>
      //     Units: 3 + 4 = 7 (check!)
      //     Tens:  ▲ + ▲ = 8 (or 18) => ▲ = 4 (if carry=0) or 9 (if carry=1 -> impossible since 3+4=7<10, so NO carry!) => ▲ = 4! (100% unique!)
      //     Hundreds: ● = ■ (oops, if there is another digit, e.g. 2 + ● = ■? No, hundreds: 1 + ● = ■? Still 2 unknowns).
      // Fix hundreds so it's 1 unknown:
      //     ■ ▲ 3
      //   + 2 ■ ●
      //   ───────
      //     7 9 8  =>
      //     Hundreds: ■ + 2 = 7 (or 6 if carry) -> Let's brute-force verify!
      //     Suppose ■ = 5, ▲ = 4, ● = 5 (no, distinct!).
      //     Let's make:
      //       ■ ▲ 2
      //     + 3 ● ▲
      //     ───────
      //       8 9 6
      //     Units: 2 + ▲ = 6 => ▲ = 4!
      //     Tens:  4 + ● = 9 => ● = 5!
      //     Hundreds: ■ + 3 = 8 => ■ = 5 (same as ●). Pick diff:
      //       ■ ▲ 2
      //     + 2 ● ▲
      //     ───────
      //       9 8 5
      //     Units: 2 + ▲ = 5 => ▲ = 3!
      //     Tens:  3 + ● = 8 => ● = 5!
      //     Hundreds: ■ + 2 = 9 => ■ = 7!
      //     Check: 732 + 253 = 985! Distinct: ▲=3, ●=5, ■=7! 100% UNIQUE!
      {
        // Template generator:
        //    ■  ▲  d1
        // + d2  ●  ▲
        // ───────────
        //   rH  rT rU
        make: (a: number, b: number, c: number, d1: number, d2: number) => {
          const n1 = c * 100 + a * 10 + d1;
          const n2 = d2 * 100 + b * 10 + a;
          const sum = n1 + n2;
          if (sum >= 1000) return null;
          const rH = Math.floor(sum / 100);
          const rT = Math.floor((sum % 100) / 10);
          const rU = sum % 10;
          return {
            top: ['■', '▲', String(d1)],
            bot: [String(d2), '●', '▲'],
            res: [String(rH), String(rT), String(rU)],
          };
        },
      },
    ];

    void fixedTens2;
    void fixedUnits1;
    void totalNum;
    void topLeft;
    void topRight;
    void botLeft;
    void botRight;
    void resTensStr;
    void resUnitsStr;

    const aCand = randIntRng(rng, 2, 7);
    const bCand = randIntRng(rng, 1, 7);
    const cCand = randIntRng(rng, 2, 7);
    const d1Cand = randIntRng(rng, 1, 6);
    const d2Cand = randIntRng(rng, 1, 5);

    let chosen = {
      top: ['■', '▲', '2'],
      bot: ['2', '●', '▲'],
      res: ['9', '8', '5'],
      tri: 3,
      cir: 5,
      sq: 7,
    };

    const poolTri = shuffleRng(rng, [2, 3, 4, 5, 6, 7, 8]);
    const poolCir = shuffleRng(rng, [1, 2, 3, 4, 5, 6, 7, 8]);
    const poolSq = shuffleRng(rng, [2, 3, 4, 5, 6, 7, 8]);
    let foundCrypto = false;
    for (const ta of poolTri) {
      if (foundCrypto) break;
      for (const tb of poolCir) {
        if (tb === ta || foundCrypto) continue;
        for (const tc of poolSq) {
          if (tc === ta || tc === tb || foundCrypto) continue;
          const d1 = ((aCand + d1Cand) % 5) + 1;
          const d2 = ((bCand + cCand + d2Cand) % 4) + 1;
          const cand = templates[0].make(ta, tb, tc, d1, d2);
          if (!cand) continue;
          // Verify uniqueness across all distinct (tri, cir, sq) in 1..9
          let solCount = 0;
          for (let x = 1; x <= 9; x += 1) {
            for (let y = 1; y <= 9; y += 1) {
              if (y === x) continue;
              for (let z = 1; z <= 9; z += 1) {
                if (z === x || z === y) continue;
                const check = templates[0].make(x, y, z, d1, d2);
                if (
                  check &&
                  check.res[0] === cand.res[0] &&
                  check.res[1] === cand.res[1] &&
                  check.res[2] === cand.res[2]
                ) {
                  solCount += 1;
                }
              }
            }
          }
          if (solCount === 1) {
            chosen = {
              top: cand.top,
              bot: cand.bot,
              res: cand.res,
              tri: ta,
              cir: tb,
              sq: tc,
            };
            foundCrypto = true;
            break;
          }
        }
      }
    }

    const renderCell = (token: string, x: number, y: number) => {
      if (token === '▲' || token === '●' || token === '■') {
        return drawSymbolGlyphSvg(token, x, y - 4, 8.5);
      }
      return `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${esc(token)}</text>`;
    };

    const xs = [72, 108, 144];
    const svgHtml = `<svg viewBox="0 0 210 104" style="width:100%;max-width:205px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <rect x="16" y="4" width="178" height="96" rx="8" class="svg-illus-paper" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>
      <text x="40" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">+</text>
      ${chosen.top.map((t, i) => renderCell(t, xs[i], 28)).join('')}
      ${chosen.bot.map((t, i) => renderCell(t, xs[i], 56)).join('')}
      <line x1="48" y1="67" x2="164" y2="67" stroke="#0F172A" stroke-width="2.2"/>
      ${chosen.res.map((t, i) => renderCell(t, xs[i], 88)).join('')}
    </svg>`;

    const d1Val = Number(chosen.top[2]);
    const uSum = Number(chosen.res[2]);
    return {
      id: `ing_${indexLabel}_crypt_${seed}`,
      kind: 'balance_crypto',
      categoryLabel: pickL(
        {
          es: 'Criptoaritmética',
          eu: 'Kriptoaritmetika',
          ca: 'Criptoaritmètica',
          gl: 'Criptoaritmética',
        },
        locale
      ),
      title: pickL(
        {
          es: 'Suma con Cifras Ocultas',
          eu: 'Zifra Ezkutuko Batuketa',
          ca: 'Suma amb Xifres Ocultes',
          gl: 'Suma con Cifras Ocultas',
        },
        locale
      ),
      instruction: pickL(
        {
          es: 'Cada figura es una cifra distinta del 1 al 9.',
          eu: 'Irudi bakoitza 1etik 9rako zifra desberdin bat da.',
          ca: 'Cada figura és una xifra diferent de l’1 al 9.',
          gl: 'Cada figura é unha cifra distinta do 1 ao 9.',
        },
        locale
      ),
      hint: pickL(
        {
          es: `Empieza por la columna de las unidades (derecha): ${d1Val} + ▲ termina en ${uSum}.`,
          eu: `Hasi batekoen zutabetik (eskuina): ${d1Val} + ▲ batuketak ${uSum} bukatzen du.`,
          ca: `Comença per la columna de les unitats (dreta): ${d1Val} + ▲ acaba en ${uSum}.`,
          gl: `Comeza pola columna das unidades (dereita): ${d1Val} + ▲ remata en ${uSum}.`,
        },
        locale
      ),
      svgHtml,
      extraFooterHtml: `<div class="ingenio-symbol-inputs">
        <span class="ing-sym-slot">▲ = <span class="ing-blank-box"></span></span>
        <span class="ing-sym-slot">● = <span class="ing-blank-box"></span></span>
        <span class="ing-sym-slot">■ = <span class="ing-blank-box"></span></span>
      </div>`,
      solutionSummary: `▲ = ${chosen.tri}, ● = ${chosen.cir}, ■ = ${chosen.sq}`,
      solutionDetail: `${chosen.sq}${chosen.tri}${chosen.top[2]} + ${chosen.bot[0]}${chosen.cir}${chosen.tri} = ${chosen.res.join('')} (▲=${chosen.tri}, ●=${chosen.cir}, ■=${chosen.sq})`,
      interactive: {
        type: 'symbols',
        symbols: [
          { glyph: '▲', name: '▲', key: 'tri', expected: chosen.tri },
          { glyph: '●', name: '●', key: 'cir', expected: chosen.cir },
          { glyph: '■', name: '■', key: 'sq', expected: chosen.sq },
        ],
      },
    };
  }

  // 3-balance logic scale (Ciclo 2 & Ciclo 3)
  const tri = randIntRng(rng, 3, cycle === 'ciclo3' ? 12 : 8);
  let cir = randIntRng(rng, 2, cycle === 'ciclo3' ? 14 : 9);
  if (cir === tri) cir += 1;
  let sq = randIntRng(rng, 4, cycle === 'ciclo3' ? 15 : 10);
  if (sq === tri || sq === cir) sq += 2;

  const isCycle3 = cycle === 'ciclo3';
  const row1Right = isCycle3 ? 2 * tri + sq : 3 * tri;
  const row2Right = isCycle3 ? tri + sq : tri + cir;
  const row3Right = isCycle3 ? sq + 2 * cir : cir + sq;

  const svgRows = isCycle3
    ? [
        renderBalanceRowSvg(2, ['▲', '▲', '■'], String(row1Right), 240),
        renderBalanceRowSvg(44, ['▲', '■'], String(row2Right), 240),
        renderBalanceRowSvg(86, ['■', '●', '●'], String(row3Right), 240),
      ].join('')
    : [
        renderBalanceRowSvg(2, ['▲', '▲', '▲'], String(row1Right), 240),
        renderBalanceRowSvg(44, ['▲', '●'], String(row2Right), 240),
        renderBalanceRowSvg(86, ['●', '■'], String(row3Right), 240),
      ].join('');

  const svgHtml = `<svg viewBox="0 0 240 130" style="width:100%;max-width:236px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${svgRows}</svg>`;

  const hintText = isCycle3
    ? pickL(
        {
          es: `Compara las balanzas 1 y 2: la única diferencia es un ▲, así que ▲ = ${row1Right} − ${row2Right}.`,
          eu: `Alderatu 1. eta 2. balantzak: alde bakarra ▲ bat da, beraz ▲ = ${row1Right} − ${row2Right}.`,
          ca: `Compara les balances 1 i 2: l’única diferència és un ▲, així que ▲ = ${row1Right} − ${row2Right}.`,
          gl: `Compara as balanzas 1 e 2: a única diferenza é un ▲, así que ▲ = ${row1Right} − ${row2Right}.`,
        },
        locale
      )
    : pickL(
        {
          es: `Empieza por la primera balanza: 3 triángulos iguales pesan ${row1Right}. Divide ${row1Right} ÷ 3.`,
          eu: `Hasi lehen balantzatik: 3 triangelu berdinek ${row1Right} pisatzen dute. Zatitu ${row1Right} ÷ 3.`,
          ca: `Comença per la primera balança: 3 triangles iguals pesen ${row1Right}. Divideix ${row1Right} ÷ 3.`,
          gl: `Comeza pola primeira balanza: 3 triángulos iguais pesan ${row1Right}. Divide ${row1Right} ÷ 3.`,
        },
        locale
      );

  return {
    id: `ing_${indexLabel}_bal3_${seed}`,
    kind: 'balance_crypto',
    categoryLabel: pickL(
      { es: 'Balanza Lógica', eu: 'Balantza Logikoa', ca: 'Balança Lògica', gl: 'Balanza Lóxica' },
      locale
    ),
    title: pickL(
      {
        es: 'Balanzas en Equilibrio',
        eu: 'Balantzak Orekan',
        ca: 'Balances en Equilibri',
        gl: 'Balanzas en Equilibrio',
      },
      locale
    ),
    instruction: pickL(
      {
        es: 'Halla el valor de cada figura con las balanzas en equilibrio.',
        eu: 'Aurkitu irudi bakoitzaren balioa balantzak orekan mantenduz.',
        ca: 'Troba el valor de cada figura amb les balances en equilibri.',
        gl: 'Atopa o valor de cada figura coas balanzas en equilibrio.',
      },
      locale
    ),
    hint: hintText,
    svgHtml,
    extraFooterHtml: `<div class="ingenio-symbol-inputs">
      <span class="ing-sym-slot">▲ = <span class="ing-blank-box"></span></span>
      <span class="ing-sym-slot">● = <span class="ing-blank-box"></span></span>
      <span class="ing-sym-slot">■ = <span class="ing-blank-box"></span></span>
    </div>`,
    solutionSummary: `▲ = ${tri}, ● = ${cir}, ■ = ${sq}`,
    solutionDetail: `▲ = ${tri} · ● = ${cir} · ■ = ${sq}`,
    interactive: {
      type: 'symbols',
      symbols: [
        { glyph: '▲', name: '▲', key: 'tri', expected: tri },
        { glyph: '●', name: '●', key: 'cir', expected: cir },
        { glyph: '■', name: '■', key: 'sq', expected: sq },
      ],
    },
  };
}

// ============================================================================
// 4. RETO DE SIMETRÍA / GEOPLANO DE PUNTOS
// ============================================================================

interface SymmetryShapeTemplate {
  name: Record<SupportedLocale, string>;
  halfW: number;
  rows: number;
  leftVertices: [number, number][]; // col 0..halfW, row 0..rows-1 (start & end on midCol = halfW)
}

const SYMMETRY_TEMPLATES_C1: SymmetryShapeTemplate[] = [
  {
    name: { es: 'Casita', eu: 'Etxetxoa', ca: 'Caseta', gl: 'Casiña' },
    halfW: 3,
    rows: 5,
    leftVertices: [[3, 0], [1, 2], [2, 2], [2, 4], [3, 4]],
  },
  {
    name: { es: 'Flecha', eu: 'Gezia', ca: 'Fletxa', gl: 'Frecha' },
    halfW: 3,
    rows: 5,
    leftVertices: [[3, 0], [1, 2], [2, 2], [2, 4], [3, 4]],
  },
  {
    name: { es: 'Pino', eu: 'Pinua', ca: 'Pi', gl: 'Piñeiro' },
    halfW: 3,
    rows: 5,
    leftVertices: [[3, 0], [1, 2], [2, 2], [1, 3], [2, 3], [2, 4], [3, 4]],
  },
  {
    name: { es: 'Corona', eu: 'Koroa', ca: 'Corona', gl: 'Coroa' },
    halfW: 3,
    rows: 5,
    leftVertices: [[3, 2], [2, 1], [1, 2], [1, 4], [3, 4]],
  },
];

const SYMMETRY_TEMPLATES_C23: SymmetryShapeTemplate[] = [
  {
    name: { es: 'Cohete', eu: 'Suziria', ca: 'Coet', gl: 'Foguete' },
    halfW: 4,
    rows: 6,
    leftVertices: [[4, 0], [3, 1], [3, 3], [1, 4], [2, 5], [3, 4], [4, 5]],
  },
  {
    name: { es: 'Estrella', eu: 'Izarra', ca: 'Estrella', gl: 'Estrela' },
    halfW: 4,
    rows: 6,
    leftVertices: [[4, 0], [3, 2], [1, 2], [2, 3], [1, 5], [4, 4]],
  },
  {
    name: { es: 'Mariposa', eu: 'Tximeleta', ca: 'Papallona', gl: 'Bolboreta' },
    halfW: 4,
    rows: 6,
    leftVertices: [[4, 1], [2, 0], [1, 1], [2, 3], [1, 4], [2, 5], [4, 4]],
  },
  {
    name: { es: 'Escudo Geométrico', eu: 'Armarri Geometrikoa', ca: 'Escut Geomètric', gl: 'Escudo Xeométrico' },
    halfW: 4,
    rows: 6,
    leftVertices: [[4, 0], [1, 1], [1, 3], [2, 4], [4, 5]],
  },
];

export function renderSymmetrySvgFromSpec(
  spec: IngenioSymmetrySpec,
  options?: { showSolution?: boolean; studentRightVertices?: [number, number][] }
): string {
  const step = spec.cols <= 7 ? 24 : 20;
  const padX = 16;
  const padY = 16;
  const w = (spec.cols - 1) * step + padX * 2;
  const h = (spec.rows - 1) * step + padY * 2;
  const ptX = (c: number) => padX + c * step;
  const ptY = (r: number) => padY + r * step;

  const parts: string[] = [];
  // Light subtle grid lines
  for (let c = 0; c < spec.cols; c += 1) {
    const x = ptX(c);
    parts.push(
      `<line x1="${x}" y1="${padY}" x2="${x}" y2="${h - padY}" stroke="#E2E8F0" stroke-width="0.7"/>`
    );
  }
  for (let r = 0; r < spec.rows; r += 1) {
    const y = ptY(r);
    parts.push(
      `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="#E2E8F0" stroke-width="0.7"/>`
    );
  }

  // Symmetry axis
  const axisX = ptX(spec.midCol);
  parts.push(
    `<line x1="${axisX}" y1="${padY - 8}" x2="${axisX}" y2="${h - padY + 8}" stroke="#DC2626" stroke-width="2" stroke-dasharray="4 3"/>`
  );

  // Dots
  for (let r = 0; r < spec.rows; r += 1) {
    for (let c = 0; c < spec.cols; c += 1) {
      const isAxis = c === spec.midCol;
      parts.push(
        `<circle cx="${ptX(c)}" cy="${ptY(r)}" r="${isAxis ? 2.4 : 2}" fill="${isAxis ? '#DC2626' : '#64748B'}"/>`
      );
    }
  }

  // Left half polyline
  const leftPts = spec.leftVertices.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ');
  parts.push(
    `<polyline points="${leftPts}" fill="none" stroke="#0F172A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
  );
  spec.leftVertices.forEach(([c, r]) => {
    parts.push(`<circle cx="${ptX(c)}" cy="${ptY(r)}" r="3.4" fill="#0F172A"/>`);
  });

  // Optional right solution overlay
  if (options?.showSolution) {
    const rightPts = spec.rightVerticesExpected.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ');
    parts.push(
      `<polyline points="${rightPts}" fill="none" stroke="#059669" stroke-width="2.4" stroke-dasharray="4 2" stroke-linecap="round" stroke-linejoin="round"/>`
    );
    spec.rightVerticesExpected.forEach(([c, r]) => {
      parts.push(`<circle cx="${ptX(c)}" cy="${ptY(r)}" r="3.2" fill="#059669"/>`);
    });
  }

  // Optional student clicked right vertices
  if (options?.studentRightVertices && options.studentRightVertices.length > 0) {
    const stuPts = options.studentRightVertices.map(([c, r]) => `${ptX(c)},${ptY(r)}`).join(' ');
    parts.push(
      `<polyline points="${stuPts}" fill="none" stroke="#2563EB" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
    );
    options.studentRightVertices.forEach(([c, r]) => {
      parts.push(`<circle cx="${ptX(c)}" cy="${ptY(r)}" r="3.6" fill="#2563EB"/>`);
    });
  }

  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:210px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
}

function buildSymmetryPuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const cycle = getCycle(curso);
  const templates = cycle === 'ciclo1' ? SYMMETRY_TEMPLATES_C1 : SYMMETRY_TEMPLATES_C23;
  const tpl = templates[Math.abs(seed) % templates.length];
  const cols = tpl.halfW * 2 + 1;
  const midCol = tpl.halfW;
  const rightExpected: [number, number][] = tpl.leftVertices.map(([c, r]) => [
    2 * midCol - c,
    r,
  ]);
  const spec: IngenioSymmetrySpec = {
    cols,
    rows: tpl.rows,
    midCol,
    leftVertices: tpl.leftVertices,
    rightVerticesExpected: rightExpected,
  };

  const svgHtml = renderSymmetrySvgFromSpec(spec);
  const solutionSvgHtml = renderSymmetrySvgFromSpec(spec, { showSolution: true });
  const shapeName = pickL(tpl.name, locale);

  const mirroredCoordsText = rightExpected
    .filter(([c]) => c !== midCol)
    .map(([c, r]) => `(+${c - midCol}, ${r + 1})`)
    .join(' · ');

  return {
    id: `ing_${indexLabel}_sym_${seed}`,
    kind: 'symmetry_geo',
    categoryLabel: pickL(
      { es: 'Geoplano', eu: 'Geoplanoa', ca: 'Geoplà', gl: 'Xeoplano' },
      locale
    ),
    title: pickL(
      {
        es: `Simetría: ${shapeName}`,
        eu: `Simetria: ${shapeName}`,
        ca: `Simetria: ${shapeName}`,
        gl: `Simetría: ${shapeName}`,
      },
      locale
    ),
    instruction: pickL(
      {
        es: 'Traza la mitad derecha simétrica usando la línea roja de eje.',
        eu: 'Marraztu eskuineko erdi simetrikoa marra gorria ardatz gisa hartuta.',
        ca: 'Traça la meitat dreta simètrica amb la línia vermella d’eix.',
        gl: 'Traza a metade dereita simétrica coa liña vermella de eixo.',
      },
      locale
    ),
    hint: pickL(
      {
        es: 'Cuenta cuántos puntos se separa cada esquina hacia la izquierda del eje rojo y marca esa misma distancia hacia la derecha.',
        eu: 'Zenbatu erpin bakoitza ardatz gorritik ezkerrera zenbat puntu dagoen eta markatu distantzia bera eskuinera.',
        ca: 'Compta quants punts se separa cada vèrtex cap a l’esquerra de l’eix vermell i marca la mateixa distància cap a la dreta.',
        gl: 'Conta cantos puntos se separa cada vértice cara á esquerda do eixo vermello e marca esa mesma distancia cara á dereita.',
      },
      locale
    ),
    svgHtml,
    solutionSvgHtml,
    solutionSummary: pickL(
      {
        es: `Simetría de «${shapeName}» · Vértices espejo a distancia del eje: ${mirroredCoordsText}`,
        eu: `«${shapeName}» simetria · Ispilu-erpinak ardatzetik: ${mirroredCoordsText}`,
        ca: `Simetria de «${shapeName}» · Vèrtexs mirall des de l’eix: ${mirroredCoordsText}`,
        gl: `Simetría de «${shapeName}» · Vértices espello desde o eixo: ${mirroredCoordsText}`,
      },
      locale
    ),
    solutionDetail: pickL(
      {
        es: `Cada vértice izquierdo refleja a la misma distancia derecha del eje central (${mirroredCoordsText}).`,
        eu: `Ezkerreko erpin bakoitza erdiko ardatzaren eskuinera distantzia berean islatzen da (${mirroredCoordsText}).`,
        ca: `Cada vèrtex esquerre es reflecteix a la mateixa distància dreta de l’eix central (${mirroredCoordsText}).`,
        gl: `Cada vértice esquerdo reflíctese á mesma distancia dereita do eixo central (${mirroredCoordsText}).`,
      },
      locale
    ),
    interactive: {
      type: 'symmetry',
      spec,
    },
  };
}

// ============================================================================
// 5. TIRADA ESTRATÉGICA DE DADOS (COLOCACIÓN DE CIFRAS EN CASILLAS)
// ============================================================================

function renderIngenioDieSvg(value: number, x: number, y: number, size = 24): string {
  const pipMap: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [[0.28, 0.28], [0.72, 0.72]],
    3: [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]],
    4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
    5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
    6: [[0.28, 0.25], [0.72, 0.25], [0.28, 0.5], [0.72, 0.5], [0.28, 0.75], [0.72, 0.75]],
  };
  const pips = pipMap[Math.max(1, Math.min(6, value))] || pipMap[1];
  const r = Math.max(1.8, size * 0.095);
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="4.5" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>
    ${pips
      .map(([px, py]) => `<circle cx="${(x + px * size).toFixed(1)}" cy="${(y + py * size).toFixed(1)}" r="${r.toFixed(1)}" fill="#0F172A"/>`)
      .join('')}`;
}

function findOptimalDiceArrangement(
  dice: number[],
  slotsPerSide: number,
  op: '+' | '−',
  goalKind: 'max_sum' | 'closest_target',
  targetValue = 100
): { bestDigits: number[]; bestResult: number } {
  const n = dice.length;
  const used = Array(n).fill(false);
  const current: number[] = Array(n).fill(0);
  let bestDigits = [...dice];
  let bestScore = goalKind === 'max_sum' ? -Infinity : Infinity;
  let bestResult = 0;

  const evalPerm = (arr: number[]) => {
    let left = 0;
    let right = 0;
    for (let i = 0; i < slotsPerSide; i += 1) {
      left = left * 10 + arr[i];
      right = right * 10 + arr[slotsPerSide + i];
    }
    if (op === '−' && left < right) return;
    const res = op === '+' ? left + right : left - right;
    const score = goalKind === 'max_sum' ? res : Math.abs(res - targetValue);
    const isBetter = goalKind === 'max_sum' ? score > bestScore : score < bestScore;
    if (isBetter) {
      bestScore = score;
      bestResult = res;
      bestDigits = [...arr];
    }
  };

  const dfs = (depth: number) => {
    if (depth === n) {
      evalPerm(current);
      return;
    }
    const seenAtDepth = new Set<number>();
    for (let i = 0; i < n; i += 1) {
      if (used[i] || seenAtDepth.has(dice[i])) continue;
      seenAtDepth.add(dice[i]);
      used[i] = true;
      current[depth] = dice[i];
      dfs(depth + 1);
      used[i] = false;
    }
  };

  dfs(0);
  return { bestDigits, bestResult };
}

function buildDicePlacementPuzzle(
  curso: CursoPrimaria,
  locale: SupportedLocale,
  seed: number,
  indexLabel: number
): IngenioPuzzle {
  const cycle = getCycle(curso);
  const rng = createRng(seed * 97 + 53);
  const slotsPerSide = cycle === 'ciclo3' || (cycle === 'ciclo2' && seed % 2 === 1) ? 3 : 2;
  const diceCount = slotsPerSide * 2;
  const dice = Array.from({ length: diceCount }, () => randIntRng(rng, 1, 6));
  const op: '+' | '−' = cycle === 'ciclo1' ? '+' : seed % 3 === 2 ? '−' : '+';
  const goalKind: 'max_sum' | 'closest_target' =
    op === '−' || seed % 2 === 1 ? 'closest_target' : 'max_sum';
  const targetValue =
    goalKind === 'closest_target'
      ? slotsPerSide === 2
        ? op === '−'
          ? randIntRng(rng, 18, 35)
          : 100
        : op === '−'
          ? randIntRng(rng, 150, 320)
          : 1000
      : undefined;

  const { bestDigits, bestResult } = findOptimalDiceArrangement(
    dice,
    slotsPerSide,
    op,
    goalKind,
    targetValue ?? 100
  );

  // Build crisp SVG with rolled dice on top row + empty digit boxes [ ][ ] + [ ][ ] = ____ below
  const viewW = slotsPerSide === 3 ? 236 : 210;
  const viewH = 92;
  const dieSize = slotsPerSide === 3 ? 23 : 26;
  const dieGap = slotsPerSide === 3 ? 6 : 8;
  const diceRowW = diceCount * dieSize + (diceCount - 1) * dieGap;
  const diceStartX = (viewW - diceRowW) / 2;
  const diceSvg = dice
    .map((d, idx) => renderIngenioDieSvg(d, diceStartX + idx * (dieSize + dieGap), 8, dieSize))
    .join('');

  const boxW = slotsPerSide === 3 ? 20 : 24;
  const boxH = 26;
  const boxGap = 3;
  const sideW = slotsPerSide * boxW + (slotsPerSide - 1) * boxGap;
  const opW = 16;
  const eqW = 14;
  const resW = slotsPerSide === 3 ? 42 : 36;
  const totalSlotsW = sideW * 2 + opW + eqW + resW + 10;
  const slotsStartX = (viewW - totalSlotsW) / 2;
  const slotsY = 52;

  const slotBoxes: string[] = [];
  for (let i = 0; i < slotsPerSide; i += 1) {
    const bx = slotsStartX + i * (boxW + boxGap);
    slotBoxes.push(
      `<rect x="${bx}" y="${slotsY}" width="${boxW}" height="${boxH}" rx="3.5" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>`
    );
  }
  const opX = slotsStartX + sideW + 3 + opW / 2;
  slotBoxes.push(
    `<text x="${opX}" y="${slotsY + 18}" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">${op}</text>`
  );
  const rightStartX = slotsStartX + sideW + opW + 6;
  for (let i = 0; i < slotsPerSide; i += 1) {
    const bx = rightStartX + i * (boxW + boxGap);
    slotBoxes.push(
      `<rect x="${bx}" y="${slotsY}" width="${boxW}" height="${boxH}" rx="3.5" class="svg-illus-paper" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6"/>`
    );
  }
  const eqX = rightStartX + sideW + 3 + eqW / 2;
  slotBoxes.push(
    `<text x="${eqX}" y="${slotsY + 18}" text-anchor="middle" font-size="14" font-weight="800" fill="#0F172A" font-family="IBM Plex Mono, monospace">=</text>`
  );
  const resX = rightStartX + sideW + eqW + 5;
  slotBoxes.push(
    `<rect x="${resX}" y="${slotsY}" width="${resW}" height="${boxH}" rx="3.5" class="svg-illus-soft" fill="#F8FAFC" stroke="#0F172A" stroke-width="1.5" stroke-dasharray="3 2"/>`
  );

  const svgHtml = `<svg viewBox="0 0 ${viewW} ${viewH}" style="width:100%;max-width:236px;height:auto;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${diceSvg}${slotBoxes.join('')}</svg>`;

  const leftStr = bestDigits.slice(0, slotsPerSide).join('');
  const rightStr = bestDigits.slice(slotsPerSide).join('');

  const instruction =
    goalKind === 'max_sum'
      ? pickL(
          {
            es: `Coloca los ${diceCount} dados en las casillas para lograr el mayor total.`,
            eu: `Jarri ${diceCount} dadoak laukietan batura handiena lortzeko.`,
            ca: `Col·loca els ${diceCount} daus a les caselles per aconseguir el total més gran.`,
            gl: `Coloca os ${diceCount} dados nas casas para lograr o maior total.`,
          },
          locale
        )
      : pickL(
          {
            es: `Coloca los ${diceCount} dados para acercarte al máximo a ${targetValue}.`,
            eu: `Jarri ${diceCount} dadoak ${targetValue} zenbakira ahalik eta gehien hurbiltzeko.`,
            ca: `Col·loca els ${diceCount} daus per apropar-te al màxim a ${targetValue}.`,
            gl: `Coloca os ${diceCount} dados para achegarte ao máximo a ${targetValue}.`,
          },
          locale
        );

  return {
    id: `ing_${indexLabel}_dice_${seed}`,
    kind: 'dice_placement',
    categoryLabel: pickL(
      {
        es: 'Tirada Estratégica',
        eu: 'Dado Estrategikoak',
        ca: 'Tirada Estratègica',
        gl: 'Tirada Estratéxica',
      },
      locale
    ),
    title: pickL(
      {
        es: 'Tirada Estratégica de Dados',
        eu: 'Dadoen Jaurtiketa Estrategikoa',
        ca: 'Tirada Estratègica de Daus',
        gl: 'Tirada Estratéxica de Dados',
      },
      locale
    ),
    instruction,
    hint:
      goalKind === 'max_sum'
        ? pickL(
            {
              es: 'Pon las cifras más altas de los dados en las posiciones de mayor valor (izquierda).',
              eu: 'Jarri dadoetako zifra handienak balio handieneko tokietan (ezkerrean).',
              ca: 'Posa les xifres més altes dels daus a les posicions de més valor (esquerra).',
              gl: 'Pon as cifras máis altas dos dados nas posicións de maior valor (esquerda).',
            },
            locale
          )
        : pickL(
            {
              es: `Ajusta primero las cifras de la izquierda para que ${op === '+' ? 'la suma' : 'la resta'} quede cerca de ${targetValue}.`,
              eu: `Doitu lehenik ezkerreko zifrak ${targetValue} kopurutik gertu geratzeko.`,
              ca: `Ajusta primer les xifres de l’esquerra per quedar a prop de ${targetValue}.`,
              gl: `Axusta primeiro as cifras da esquerda para quedar preto de ${targetValue}.`,
            },
            locale
          ),
    svgHtml,
    solutionSummary: `${leftStr} ${op} ${rightStr} = ${bestResult}`,
    solutionDetail:
      goalKind === 'max_sum'
        ? pickL(
            {
              es: `Óptimo con dados [${dice.join(', ')}]: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              eu: `Onena [${dice.join(', ')}] dadoekin: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              ca: `Òptim amb daus [${dice.join(', ')}]: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              gl: `Óptimo con dados [${dice.join(', ')}]: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
            },
            locale
          )
        : pickL(
            {
              es: `Mejor aproximación a ${targetValue}: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              eu: `${targetValue}ra hurbilketa onena: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              ca: `Millor aproximació a ${targetValue}: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
              gl: `Mellor aproximación a ${targetValue}: ${leftStr} ${op} ${rightStr} = ${bestResult}`,
            },
            locale
          ),
    interactive: {
      type: 'dice_digits',
      dice,
      slotsPerSide,
      op,
      goalKind,
      targetValue,
      bestDigits,
      bestResult,
    },
  };
}

// ============================================================================
// GENERADOR DE BLOQUES DEL RINCÓN DE INGENIO (2, 3, 4 o 6 PASATIEMPOS)
// ============================================================================

export function buildIngenioPuzzles(params: {
  curso: CursoPrimaria;
  locale: SupportedLocale;
  count: number;
  seed: number;
}): IngenioPuzzle[] {
  const { curso, locale, count, seed } = params;
  const cycle = getCycle(curso);

  // 5 paper-ready categories (excluding manipulatives/board games like Shut the Box or Tangram)
  const allBuilders = [
    (idx: number) => buildSudokuOrKenKenPuzzle(curso, locale, seed + idx * 17, idx + 1),
    (idx: number) =>
      cycle === 'ciclo1'
        ? buildPyramidPuzzle(curso, locale, seed + idx * 13, idx + 1)
        : buildMagicSquarePuzzle(curso, locale, seed + idx * 13, idx + 1),
    (idx: number) => buildDicePlacementPuzzle(curso, locale, seed + idx * 19, idx + 1),
    (idx: number) => buildBalanceOrCryptoPuzzle(curso, locale, seed + idx * 23, idx + 1),
    (idx: number) => buildSymmetryPuzzle(curso, locale, seed + idx * 29, idx + 1),
  ];

  const startIdx = Math.abs(seed) % allBuilders.length;
  const targetCount = Math.max(1, count);
  const result: IngenioPuzzle[] = [];
  for (let i = 0; i < targetCount; i += 1) {
    const fn = allBuilders[(startIdx + i) % allBuilders.length];
    result.push(fn(i));
  }
  return result;
}
