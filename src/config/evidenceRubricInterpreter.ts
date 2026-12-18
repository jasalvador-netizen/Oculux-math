export type CicloType = 1 | 2 | 3;
export type AcquisitionLevel = 'INICIADO' | 'EN_PROCESO' | 'ADQUIRIDO';
export type TrendType = 'ASCENDENTE' | 'ESTABLE' | 'DESCENDENTE';
export type CriterionId = 'CE2' | 'CE3' | 'CE4' | 'CE9';

export interface EvidenceInterpretation {
  officialCriterionTitle: string;
  pedagogicalMeaning: string;
  observedCapabilities: string[];
  nextStepRecommendation: string;
}

const CRITERION_TITLES: Record<CicloType, Record<CriterionId, string>> = {
  1: {
    CE2: 'CE2 (Ciclo 1): Sentido numérico inicial, conteo, descomposición y cálculo mental básico hasta 100.',
    CE3: 'CE3 (Ciclo 1): Comprensión de enunciados cotidianos y modelado manipulativo (Concreto-Pictórico).',
    CE4: 'CE4 (Ciclo 1): Orden, trazado correcto de cifras y representación gráfica de sumas y restas en cuaderno.',
    CE9: 'CE9 (Ciclo 1): Participación cooperativa (Copiloto), escucha de estrategias y disfrute del reto matemático.'
  },
  2: {
    CE2: 'CE2 (Ciclo 2): Estrategias de cálculo mental, tablas multiplicativas, fracciones simples y estimación.',
    CE3: 'CE3 (Ciclo 2): Resolución de problemas de 1 y 2 pasos con modelo de barras e IDEAL.',
    CE4: 'CE4 (Ciclo 2): Uso riguroso de algoritmos, unidades de medida y registro estructurado en cuaderno.',
    CE9: 'CE9 (Ciclo 2): Argumentación de procesos en grupo y autorrevisión de misiones en bitácora.'
  },
  3: {
    CE2: 'CE2 (Ciclo 3): Dominio de cálculo con decimales, fracciones, porcentajes y proporcionalidad.',
    CE3: 'CE3 (Ciclo 3): Modelización autónoma de problemas multipaso, patrones algebraicos y verificación crítica.',
    CE4: 'CE4 (Ciclo 3): Comunicación matemática formal, precisión geométrica y justificación completa por escrito.',
    CE9: 'CE9 (Ciclo 3): Autonomía estratégica, contraste de soluciones alternativas y liderazgo cooperativo.'
  }
};

export function interpretEvidence(
  criterionId: CriterionId,
  ciclo: CicloType,
  level: AcquisitionLevel,
  trend: TrendType
): EvidenceInterpretation {
  const title = CRITERION_TITLES[ciclo]?.[criterionId] || `Criterio ${criterionId} (Ciclo ${ciclo})`;

  let meaning = '';
  let capabilities: string[] = [];
  let recommendation = '';

  switch (level) {
    case 'ADQUIRIDO':
      meaning = `El alumno demuestra un dominio sólido y autónomo de los descriptores matemáticos asociados al criterio ${criterionId}. Su evolución muestra una tendencia ${trend.toLowerCase()}, consolidando los aprendizajes esperados para su ciclo.`;
      capabilities = [
        'Precisión superior al 90% en cálculo mental y selección de estrategia.',
        'Capacidad consolidada para representar problemas en modelo CPA y comprobar resultados.',
        'Excelente orden lógico y comunicación clara de sus razonamientos.'
      ];
      recommendation = 'Proponer retos de profundización multipaso, problemas abiertos y tutoría entre iguales (modalidad Copiloto).';
      break;

    case 'EN_PROCESO':
      meaning = `El alumno se encuentra en fase de consolidación matemática para el criterio ${criterionId}. Presenta logros parciales con tendencia ${trend.toLowerCase()}, requiriendo andamiaje visual en problemas complejos.`;
      capabilities = [
        'Resolución correcta de operaciones directas y extracción de datos explícitos.',
        'Vacilaciones puntuales en llevadas, conversiones de medida o pasos intermedios.',
        'Uso progresivo del esquema pictórico que se beneficia de guías visuales.'
      ];
      recommendation = 'Reforzar mediante el módulo de Laboratorio IDEAL y sesiones breves de Flash Numérico y Salón de Juegos para automatizar hechos básicos.';
      break;

    case 'INICIADO':
    default:
      meaning = `El alumno muestra dificultades iniciales o desempeño incipiente en el criterio ${criterionId}. Su evolución (${trend.toLowerCase()}) aconseja un plan de apoyo manipulativo específico y seguimiento continuado.`;
      capabilities = [
        'Conteo 1 a 1 persistente o ritmo por debajo de la referencia del ciclo.',
        'Dificultad para identificar la operación adecuada en enunciados sin apoyo visual.',
        'Necesidad de refuerzo con material concreto (regletas, bloques base-10) y descomposición.'
      ];
      recommendation = 'Activar itinerario adaptado con misiones manipulativas guiadas y práctica diaria en parejas con apoyo visual CPA.';
      break;
  }

  return {
    officialCriterionTitle: title,
    pedagogicalMeaning: meaning,
    observedCapabilities: capabilities,
    nextStepRecommendation: recommendation,
  };
}
