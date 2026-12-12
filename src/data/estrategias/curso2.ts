// src/data/estrategias/curso2.ts
import { ActividadEstrategiasLectura } from './types';
import { ACTIVIDADES_NCA_2P_A } from './curso2NcaA';
import { ACTIVIDADES_NCA_2P_B } from './curso2NcaB';
import { ACTIVIDADES_COMP_2P } from './curso2Comp';

export const ACTIVIDADES_ESTRATEGIAS_CURSO_2: ActividadEstrategiasLectura[] = [
  ...ACTIVIDADES_NCA_2P_A,
  ...ACTIVIDADES_NCA_2P_B,
  ...ACTIVIDADES_COMP_2P,
];
