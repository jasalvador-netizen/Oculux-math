export type CursoPrimariaId =
  | '1º Primaria'
  | '2º Primaria'
  | '3º Primaria'
  | '4º Primaria'
  | '5º Primaria'
  | '6º Primaria';

export type TipoPreguntaOido = 'literal' | 'inferencial' | 'global';

export type TematicaOido =
  | 'Cotidiano'
  | 'Cuentos y Relatos'
  | 'Ciencia y Curiosidades'
  | 'Diálogos e Instrucciones';

export interface OidoMaestroPregunta {
  id: string;
  tipo: TipoPreguntaOido;
  enunciado: string;
  opciones: string[]; // 3 opciones en 1.º-2.º Primaria; 4 opciones en 3.º-6.º Primaria
  opcion_correcta_index: number;
  retroalimentacion: string;
}

export interface OidoMaestroMision {
  id: string; // Formato único estricto: g{1..6}-m{01..16}
  curso: CursoPrimariaId;
  nivel: number; // 1 a 16
  bloque: number; // 1 (1-4), 2 (5-8), 3 (9-12), 4 (13-16)
  titulo: string;
  tematica: TematicaOido;
  ttsRate: number; // 0.88 (1.º), 0.92 (2.º), 0.96 (3.º), 0.98 (4.º), 1.0 (5.º y 6.º)
  duracionEstimadaSegundos: number;
  guionAudio: string;
  criterioEvaluacionSugerido?: string;
  preguntas: OidoMaestroPregunta[]; // Exactamente 10: 4 literal, 4 inferencial, 2 global
}

export const CURSOS_PRIMARIA_LISTA: CursoPrimariaId[] = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

export const TTS_RATE_POR_CURSO: Record<CursoPrimariaId, number> = {
  '1º Primaria': 0.88,
  '2º Primaria': 0.92,
  '3º Primaria': 0.96,
  '4º Primaria': 0.98,
  '5º Primaria': 1.0,
  '6º Primaria': 1.0,
};

export function normalizeCursoPrimaria(curso?: string): CursoPrimariaId {
  const raw = (curso || '').trim();
  const match = raw.match(/[1-6]/);
  const num = match ? parseInt(match[0], 10) : 2;
  switch (num) {
    case 1:
      return '1º Primaria';
    case 2:
      return '2º Primaria';
    case 3:
      return '3º Primaria';
    case 4:
      return '4º Primaria';
    case 5:
      return '5º Primaria';
    case 6:
      return '6º Primaria';
    default:
      return '2º Primaria';
  }
}

export function getGradeNumberFromCourse(curso?: string): number {
  const norm = normalizeCursoPrimaria(curso);
  return parseInt(norm.charAt(0), 10) || 2;
}
