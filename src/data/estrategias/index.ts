import { ActividadEstrategiasLectura } from './types';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_1 } from './curso1';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_2 } from './curso2';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_3 } from './curso3';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_4 } from './curso4';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_5 } from './curso5';
import { ACTIVIDADES_ESTRATEGIAS_CURSO_6 } from './curso6';

export * from './types';

export const ACTIVIDADES_ESTRATEGIAS_POR_CURSO: Record<number, ActividadEstrategiasLectura[]> = {
  1: ACTIVIDADES_ESTRATEGIAS_CURSO_1,
  2: ACTIVIDADES_ESTRATEGIAS_CURSO_2,
  3: ACTIVIDADES_ESTRATEGIAS_CURSO_3,
  4: ACTIVIDADES_ESTRATEGIAS_CURSO_4,
  5: ACTIVIDADES_ESTRATEGIAS_CURSO_5,
  6: ACTIVIDADES_ESTRATEGIAS_CURSO_6,
};

export function getActividadesEstrategiasCurso(curso: number): ActividadEstrategiasLectura[] {
  return ACTIVIDADES_ESTRATEGIAS_POR_CURSO[curso] || ACTIVIDADES_ESTRATEGIAS_CURSO_1;
}

export function getActividadEstrategiaPorId(id: string): ActividadEstrategiasLectura | undefined {
  for (const curso of [1, 2, 3, 4, 5, 6]) {
    const act = ACTIVIDADES_ESTRATEGIAS_POR_CURSO[curso]?.find((a) => a.id === id);
    if (act) return act;
  }
  return undefined;
}
