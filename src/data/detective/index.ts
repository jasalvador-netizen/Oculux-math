// src/data/detective/index.ts
import { DetectiveExpediente } from './types';
import { detectiveGrade1Misiones } from './detectiveGrade1';
import { detectiveGrade2Misiones } from './detectiveGrade2';
import { detectiveGrade3Misiones } from './detectiveGrade3';
import { detectiveGrade4Misiones } from './detectiveGrade4';
import { detectiveGrade5Misiones } from './detectiveGrade5';
import { detectiveGrade6Misiones } from './detectiveGrade6';

export * from './types';

export const detectiveAllMisiones: Record<string, DetectiveExpediente[]> = {
  '1º Primaria': detectiveGrade1Misiones,
  '2º Primaria': detectiveGrade2Misiones,
  '3º Primaria': detectiveGrade3Misiones,
  '4º Primaria': detectiveGrade4Misiones,
  '5º Primaria': detectiveGrade5Misiones,
  '6º Primaria': detectiveGrade6Misiones,
};

export function getDetectiveExpedientesCurso(curso: string): DetectiveExpediente[] {
  return detectiveAllMisiones[curso] || detectiveGrade1Misiones;
}

export function getDetectiveExpedienteById(id: string): DetectiveExpediente | undefined {
  for (const cursoKey of Object.keys(detectiveAllMisiones)) {
    const found = detectiveAllMisiones[cursoKey].find(m => m.id === id);
    if (found) return found;
  }
  return undefined;
}
