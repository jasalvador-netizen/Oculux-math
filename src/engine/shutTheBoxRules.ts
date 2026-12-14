import type { SupportedLocale } from '../i18n/types';

export type ShutBoxArithmeticOp = '+' | '-' | '×' | '÷';
export type ShutBoxOp = 'nada' | ShutBoxArithmeticOp;

export interface ShutBoxValidMove {
  tiles: number[];
  op: ShutBoxOp;
  expression: string;
}

export const SHUT_THE_BOX_TILES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const ALL_SHUT_BOX_OPS: ShutBoxOp[] = ['nada', '+', '-', '×', '÷'];

export function getShutTheBoxValidMoves(
  dice: [number, number],
  openTiles: number[],
  allowedOps: ShutBoxOp[] = ALL_SHUT_BOX_OPS
): ShutBoxValidMove[] {
  const [d1, d2] = dice;
  if (!d1 || !d2) return [];

  const openSet = new Set(openTiles.filter((n) => n >= 1 && n <= 9));
  const allowed = new Set<ShutBoxOp>(allowedOps);
  const a = Math.max(d1, d2);
  const b = Math.min(d1, d2);
  const moves: ShutBoxValidMove[] = [];

  // 1. Nada (sin operar): cerrar los dos números que han salido en los dados
  if (allowed.has('nada') && d1 !== d2 && openSet.has(b) && openSet.has(a)) {
    moves.push({
      tiles: [b, a],
      op: 'nada',
      expression: `${b} & ${a}`,
    });
  }

  // 2. Suma (+)
  const sum = a + b;
  if (allowed.has('+') && sum >= 1 && sum <= 9 && openSet.has(sum)) {
    moves.push({
      tiles: [sum],
      op: '+',
      expression: `${a} + ${b} = ${sum}`,
    });
  }

  // 3. Resta (-)
  const diff = a - b;
  if (allowed.has('-') && diff >= 1 && diff <= 9 && openSet.has(diff)) {
    moves.push({
      tiles: [diff],
      op: '-',
      expression: `${a} − ${b} = ${diff}`,
    });
  }

  // 4. Multiplicación (×)
  const prod = a * b;
  if (allowed.has('×') && prod >= 1 && prod <= 9 && openSet.has(prod)) {
    moves.push({
      tiles: [prod],
      op: '×',
      expression: `${a} × ${b} = ${prod}`,
    });
  }

  // 5. División exacta (÷)
  if (allowed.has('÷') && b > 0 && a % b === 0) {
    const quot = a / b;
    if (quot >= 1 && quot <= 9 && openSet.has(quot)) {
      moves.push({
        tiles: [quot],
        op: '÷',
        expression: `${a} ÷ ${b} = ${quot}`,
      });
    }
  }

  return moves;
}

export function findMatchingShutTheBoxMove(
  selectedTiles: number[],
  dice: [number, number],
  openTiles: number[],
  allowedOps: ShutBoxOp[] = ALL_SHUT_BOX_OPS
): ShutBoxValidMove | null {
  if (selectedTiles.length === 0) return null;
  const sorted = [...selectedTiles].sort((x, y) => x - y);
  // Evitar duplicados en la selección
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === sorted[i - 1]) return null;
  }
  const moves = getShutTheBoxValidMoves(dice, openTiles, allowedOps);
  return (
    moves.find(
      (m) =>
        m.tiles.length === sorted.length &&
        m.tiles.every((val, idx) => val === sorted[idx])
    ) || null
  );
}

export function formatShutBoxMoveText(move: ShutBoxValidMove, locale: SupportedLocale): string {
  if (move.op === 'nada') {
    const [x, y] = move.tiles;
    if (locale === 'eu') return `${x} eta ${y} (eragiketarik gabe)`;
    if (locale === 'ca') return `${x} i ${y} (sense operar)`;
    if (locale === 'gl') return `${x} e ${y} (sen operar)`;
    return `${x} y ${y} (sin operar)`;
  }
  return move.expression;
}
