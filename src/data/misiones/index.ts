import { MisionProgreso, EtapaMision, ETAPAS_PROGRESIVAS } from './types';
import { MISIONES_1_PRIMARIA } from './curso1';
import { MISIONES_2_PRIMARIA } from './curso2';
import { MISIONES_3_PRIMARIA } from './curso3';
import { MISIONES_4_PRIMARIA } from './curso4';
import { MISIONES_5_PRIMARIA } from './curso5';
import { MISIONES_6_PRIMARIA } from './curso6';

export * from './types';
export { MISIONES_1_PRIMARIA } from './curso1';
export { MISIONES_2_PRIMARIA } from './curso2';
export { MISIONES_3_PRIMARIA } from './curso3';
export { MISIONES_4_PRIMARIA } from './curso4';
export { MISIONES_5_PRIMARIA } from './curso5';
export { MISIONES_6_PRIMARIA } from './curso6';

export const MISIONES_POR_CURSO: Record<string, MisionProgreso[]> = {
  '1º Primaria': MISIONES_1_PRIMARIA,
  '2º Primaria': MISIONES_2_PRIMARIA,
  '3º Primaria': MISIONES_3_PRIMARIA,
  '4º Primaria': MISIONES_4_PRIMARIA,
  '5º Primaria': MISIONES_5_PRIMARIA,
  '6º Primaria': MISIONES_6_PRIMARIA,
};

/**
 * Obtiene el listado completo de misiones (45 textos progresivos) para un curso dado.
 */
export function getMisionesPorCurso(curso: string): MisionProgreso[] {
  return MISIONES_POR_CURSO[curso] || MISIONES_POR_CURSO['1º Primaria'] || [];
}

/**
 * Busca una misión específica por su ID único en todo el catálogo de 270 textos.
 */
export function getMisionById(id: string): MisionProgreso | undefined {
  for (const curso of Object.keys(MISIONES_POR_CURSO)) {
    const mision = MISIONES_POR_CURSO[curso].find((m) => m.id === id);
    if (mision) return mision;
  }
  return undefined;
}

/**
 * Filtra las misiones de un curso según la etapa progresiva seleccionada (1 a 5).
 */
export function getMisionesPorEtapa(curso: string, etapaNumero: number): MisionProgreso[] {
  const misiones = getMisionesPorCurso(curso);
  const minNivel = (etapaNumero - 1) * 9 + 1;
  const maxNivel = etapaNumero * 9;
  return misiones.filter((m) => m.nivel >= minNivel && m.nivel <= maxNivel);
}
