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
    CE2: 'CE2 (Ciclo 1): Reconocimiento y decodificación de sílabas directas, inversas y sinfones simples.',
    CE3: 'CE3 (Ciclo 1): Comprensión literal de textos breves y extracción de información explícita.',
    CE4: 'CE4 (Ciclo 1): Fluidez lectora inicial (PCPM 40-70) con prosodia en lectura guiada.',
    CE9: 'CE9 (Ciclo 1): Hábito lector y escucha activa en lecturas compartidas (Copiloto).'
  },
  2: {
    CE2: 'CE2 (Ciclo 2): Análisis léxico, familias de palabras y sinónimos/antónimos en textos narrativos.',
    CE3: 'CE3 (Ciclo 2): Comprensión inferencial y deducción de causas e intenciones no explícitas.',
    CE4: 'CE4 (Ciclo 2): Fluidez lectora consolidada (PCPM 80-120) con automatización visual.',
    CE9: 'CE9 (Ciclo 2): Valoración crítica de obras literarias infantiles y registro en diario lector.'
  },
  3: {
    CE2: 'CE2 (Ciclo 3): Dominio de cultismos, palabras polisílabas y grupos consonánticos complejos.',
    CE3: 'CE3 (Ciclo 3): Comprensión global, síntesis y análisis crítico de textos expositivos y científicos.',
    CE4: 'CE4 (Ciclo 3): Eficiencia lectora avanzada (>130 PCPM) y modulación de la velocidad según la tarea.',
    CE9: 'CE9 (Ciclo 3): Autonomía lectora, hábitos de investigación y formulación de hipótesis literarias.'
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
      meaning = `El alumno demuestra un dominio sólido y autónomo de los descriptores operativos asociados al criterio ${criterionId}. Su evolución muestra una tendencia ${trend.toLowerCase()}, consolidando los aprendizajes esperados para su etapa educativa.`;
      capabilities = [
        'Precisión superior al 95% en decodificación y reconocimiento léxico rápido.',
        'Capacidad consolidada de integración semántica y respuesta a preguntas complejas.',
        'Excelente modulación rítmica y gestión del tiempo de lectura.'
      ];
      recommendation = 'Proponer retos de profundización con textos expositivos más complejos y fomento de la tutoría entre iguales (modalidad Copiloto).';
      break;

    case 'EN_PROCESO':
      meaning = `El alumno se encuentra en fase de consolidación para el criterio ${criterionId}. Presenta logros parciales con tendencia ${trend.toLowerCase()}, requiriendo andamiaje ocasional en estructuras complejas.`;
      capabilities = [
        'Resolución correcta de ítems literales y directos.',
        'Vacilaciones puntuales en palabras polisílabas o sinfones avanzados.',
        'Comprensión inferencial en desarrollo que se beneficia de pistas visuales.'
      ];
      recommendation = 'Reforzar mediante el módulo de Estrategias Lectoras y Taquitoscopio con intervalos de 250ms para automatizar el acceso léxico.';
      break;

    case 'INICIADO':
    default:
      meaning = `El alumno muestra dificultades iniciales o desempeño incipiente en el criterio ${criterionId}. Su evolución (${trend.toLowerCase()}) aconseja un plan de apoyo específico y seguimiento continuado.`;
      capabilities = [
        'Silabeo frecuente o velocidad lectora por debajo del umbral del ciclo.',
        'Dificultad en la extracción de inferencias globales sin apoyo guiado.',
        'Necesidad de refuerzo en discriminación fonológica y vocabulario base.'
      ];
      recommendation = 'Activar itinerario adaptado con misiones de refuerzo del ciclo anterior y sesiones guiadas diarias de lectura en voz baja.';
      break;
  }

  return {
    officialCriterionTitle: title,
    pedagogicalMeaning: meaning,
    observedCapabilities: capabilities,
    nextStepRecommendation: recommendation,
  };
}
