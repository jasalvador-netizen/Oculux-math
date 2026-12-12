import type {
  TangramPieza,
  SudokuMagicoConfig,
} from './types';

// Siluetas verificadas de Tangram / Geomosaico en espacio 0..300
export const TANGRAM_SILUETAS: Record<string, { nombre: string; piezas: TangramPieza[] }> = {
  casa: {
    nombre: 'Casa del Faro',
    piezas: [
      { id: 'p1', forma: 'cuadrado', color: '#3b82f6', targetX: 150, targetY: 190, targetRot: 0, escala: 1.2 },
      { id: 'p2', forma: 'triangulo_grande', color: '#ef4444', targetX: 150, targetY: 105, targetRot: 0, escala: 1.15 },
      { id: 'p3', forma: 'triangulo_pequeno', color: '#f59e0b', targetX: 195, targetY: 95, targetRot: 90, escala: 0.7 },
      { id: 'p4', forma: 'romboide', color: '#10b981', targetX: 90, targetY: 205, targetRot: 0, escala: 0.9 },
    ],
  },
  barco: {
    nombre: 'Velero de la Carta Náutica',
    piezas: [
      { id: 'p1', forma: 'triangulo_grande', color: '#0ea5e9', targetX: 155, targetY: 120, targetRot: 0, escala: 1.1 },
      { id: 'p2', forma: 'triangulo_mediano', color: '#f97316', targetX: 105, targetY: 140, targetRot: 180, escala: 0.9 },
      { id: 'p3', forma: 'cuadrado', color: '#eab308', targetX: 145, targetY: 210, targetRot: 0, escala: 1.0 },
      { id: 'p4', forma: 'triangulo_pequeno', color: '#10b981', targetX: 95, targetY: 210, targetRot: 90, escala: 0.85 },
      { id: 'p5', forma: 'triangulo_pequeno', color: '#8b5cf6', targetX: 195, targetY: 210, targetRot: 270, escala: 0.85 },
    ],
  },
  cohete: {
    nombre: 'Cohete Explorador',
    piezas: [
      { id: 'p1', forma: 'triangulo_mediano', color: '#ef4444', targetX: 150, targetY: 75, targetRot: 0, escala: 0.95 },
      { id: 'p2', forma: 'cuadrado', color: '#3b82f6', targetX: 150, targetY: 145, targetRot: 0, escala: 1.0 },
      { id: 'p3', forma: 'cuadrado', color: '#06b6d4', targetX: 150, targetY: 205, targetRot: 0, escala: 1.0 },
      { id: 'p4', forma: 'triangulo_pequeno', color: '#f59e0b', targetX: 102, targetY: 210, targetRot: 270, escala: 0.85 },
      { id: 'p5', forma: 'triangulo_pequeno', color: '#f59e0b', targetX: 198, targetY: 210, targetRot: 90, escala: 0.85 },
    ],
  },
  pez: {
    nombre: 'Pez Brújula',
    piezas: [
      { id: 'p1', forma: 'cuadrado', color: '#14b8a6', targetX: 140, targetY: 150, targetRot: 45, escala: 1.05 },
      { id: 'p2', forma: 'triangulo_grande', color: '#3b82f6', targetX: 195, targetY: 150, targetRot: 270, escala: 0.95 },
      { id: 'p3', forma: 'triangulo_pequeno', color: '#f97316', targetX: 80, targetY: 120, targetRot: 90, escala: 0.85 },
      { id: 'p4', forma: 'triangulo_pequeno', color: '#f59e0b', targetX: 80, targetY: 180, targetRot: 90, escala: 0.85 },
      { id: 'p5', forma: 'romboide', color: '#8b5cf6', targetX: 145, targetY: 95, targetRot: 0, escala: 0.85 },
    ],
  },
};

export const SUDOKUS_VERIFICADOS: Record<string, SudokuMagicoConfig> = {
  s4_a: {
    variante: 'sudoku_4x4',
    tableroInicial: [
      [1, null, 3, null],
      [null, 4, null, 2],
      [2, null, 4, null],
      [null, 3, null, 1],
    ],
    solucion: [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1],
    ],
    pistaVisual: 'Cada fila, columna y caja 2×2 debe contener los números 1, 2, 3 y 4 sin repetir.',
  },
  s4_b: {
    variante: 'sudoku_4x4',
    tableroInicial: [
      [null, 3, null, 1],
      [4, null, 2, null],
      [null, 2, null, 4],
      [1, null, 3, null],
    ],
    solucion: [
      [2, 3, 4, 1],
      [4, 1, 2, 3],
      [3, 2, 1, 4],
      [1, 4, 3, 2],
    ],
    pistaVisual: 'Busca qué número falta en la primera caja 2×2 arriba a la izquierda.',
  },
  cm3_15: {
    variante: 'cuadrado_magico_3x3',
    sumaObjetivo: 15,
    tableroInicial: [
      [8, null, 6],
      [null, 5, null],
      [4, null, 2],
    ],
    solucion: [
      [8, 1, 6],
      [3, 5, 7],
      [4, 9, 2],
    ],
    pistaVisual: 'Todas las filas, columnas y diagonales suman 15. El centro siempre es 5.',
  },
  cm3_18: {
    variante: 'cuadrado_magico_3x3',
    sumaObjetivo: 18,
    tableroInicial: [
      [9, 2, null],
      [null, 6, null],
      [5, null, 3],
    ],
    solucion: [
      [9, 2, 7],
      [4, 6, 8],
      [5, 10, 3],
    ],
    pistaVisual: 'Cada fila, columna y diagonal debe sumar exactamente 18.',
  },
  s6_a: {
    variante: 'sudoku_6x6',
    tableroInicial: [
      [1, null, 3, null, 5, null],
      [null, 5, null, 1, null, 3],
      [2, null, 4, null, 6, null],
      [null, 6, null, 2, null, 4],
      [3, null, 5, null, 1, null],
      [null, 1, null, 3, null, 5],
    ],
    solucion: [
      [1, 2, 3, 4, 5, 6],
      [4, 5, 6, 1, 2, 3],
      [2, 3, 4, 5, 6, 1],
      [5, 6, 1, 2, 3, 4],
      [3, 4, 5, 6, 1, 2],
      [6, 1, 2, 3, 4, 5],
    ],
    pistaVisual: 'Usa los números del 1 al 6 sin repetir en ninguna fila, columna ni bloque 2×3.',
  },
  cm4_34: {
    variante: 'cuadrado_magico_4x4',
    sumaObjetivo: 34,
    tableroInicial: [
      [16, null, 2, 13],
      [5, 10, null, 8],
      [9, null, 7, 12],
      [null, 15, 14, 1],
    ],
    solucion: [
      [16, 3, 2, 13],
      [5, 10, 11, 8],
      [9, 6, 7, 12],
      [4, 15, 14, 1],
    ],
    pistaVisual: 'Cuadrado mágico de Durero: cada fila, columna y diagonal suma 34.',
  },
  s9_a: {
    variante: 'sudoku_9x9',
    tableroInicial: [
      [5, 3, null, 6, 7, 8, 9, null, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, null, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, null, 7, 9],
    ],
    solucion: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
    pistaVisual: 'Completa las casillas vacías comprobando la fila, la columna y el cuadrante 3×3 (números del 1 al 9).',
  },
};
