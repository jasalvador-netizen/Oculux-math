import {
  CursoPrimariaId,
  CURSOS_PRIMARIA_LISTA,
  TTS_RATE_POR_CURSO,
  OidoMaestroMision,
  OidoMaestroPregunta,
  TipoPreguntaOido,
  TematicaOido,
  normalizeCursoPrimaria,
  getGradeNumberFromCourse,
} from './oidoMaestro/types';
import { MISSIONS_GRADE_1 as MISIONES_1_PRIMARIA } from './oidoMaestro/missionsGrade1';
import { MISIONES_2_PRIMARIA } from './oidoMaestro/missionsGrade2';
import { MISIONES_3_PRIMARIA } from './oidoMaestro/missionsGrade3';
import { MISIONES_4_PRIMARIA } from './oidoMaestro/missionsGrade4';
import { MISIONES_5_PRIMARIA } from './oidoMaestro/missionsGrade5';
import { MISIONES_6_PRIMARIA } from './oidoMaestro/missionsGrade6';

export type {
  CursoPrimariaId,
  OidoMaestroMision,
  OidoMaestroPregunta,
  TipoPreguntaOido,
  TematicaOido,
};
export {
  CURSOS_PRIMARIA_LISTA,
  TTS_RATE_POR_CURSO,
  normalizeCursoPrimaria,
  getGradeNumberFromCourse,
};

export const MISSIONS_BY_COURSE: Record<CursoPrimariaId, OidoMaestroMision[]> = {
  '1º Primaria': MISIONES_1_PRIMARIA,
  '2º Primaria': MISIONES_2_PRIMARIA,
  '3º Primaria': MISIONES_3_PRIMARIA,
  '4º Primaria': MISIONES_4_PRIMARIA,
  '5º Primaria': MISIONES_5_PRIMARIA,
  '6º Primaria': MISIONES_6_PRIMARIA,
};

export const ALL_OIDO_MAESTRO_MISSIONS: OidoMaestroMision[] = [
  ...MISIONES_1_PRIMARIA,
  ...MISIONES_2_PRIMARIA,
  ...MISIONES_3_PRIMARIA,
  ...MISIONES_4_PRIMARIA,
  ...MISIONES_5_PRIMARIA,
  ...MISIONES_6_PRIMARIA,
];

export interface TeacherOidoConfig {
  desbloqueoLibre: boolean;
  criterioPorCurso: Partial<Record<CursoPrimariaId, string>>;
  criterioPorMision: Record<string, string>;
  customMissions: Record<string, OidoMaestroMision>;
}

const TEACHER_CONFIG_KEY = 'oculux_oido_maestro_teacher_config_v2';

export const DEFAULT_TEACHER_OIDO_CONFIG: TeacherOidoConfig = {
  desbloqueoLibre: false,
  criterioPorCurso: {
    '1º Primaria': 'lengua_ce2',
    '2º Primaria': 'lengua_ce2',
    '3º Primaria': 'lengua_ce2',
    '4º Primaria': 'lengua_ce2',
    '5º Primaria': 'lengua_ce2',
    '6º Primaria': 'lengua_ce2',
  },
  criterioPorMision: {},
  customMissions: {},
};

export function loadTeacherOidoConfig(): TeacherOidoConfig {
  if (typeof window === 'undefined') return DEFAULT_TEACHER_OIDO_CONFIG;
  try {
    const raw = window.localStorage.getItem(TEACHER_CONFIG_KEY);
    if (!raw) return DEFAULT_TEACHER_OIDO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<TeacherOidoConfig>;
    return {
      desbloqueoLibre: Boolean(parsed.desbloqueoLibre),
      criterioPorCurso: {
        ...DEFAULT_TEACHER_OIDO_CONFIG.criterioPorCurso,
        ...(parsed.criterioPorCurso || {}),
      },
      criterioPorMision: parsed.criterioPorMision || {},
      customMissions: parsed.customMissions || {},
    };
  } catch {
    return DEFAULT_TEACHER_OIDO_CONFIG;
  }
}

export function saveTeacherOidoConfig(config: TeacherOidoConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TEACHER_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function getMisionesBasePorCurso(curso: string): OidoMaestroMision[] {
  const norm = normalizeCursoPrimaria(curso);
  return MISSIONS_BY_COURSE[norm] || MISIONES_2_PRIMARIA;
}

export function getMisionesOidoMaestroPorCurso(
  curso: string,
  teacherConfig?: TeacherOidoConfig
): OidoMaestroMision[] {
  const base = getMisionesBasePorCurso(curso);
  const cfg = teacherConfig || loadTeacherOidoConfig();
  return base.map((mision) => {
    const custom = cfg.customMissions[mision.id];
    const resolvedCriterio =
      cfg.criterioPorMision[mision.id] ||
      cfg.criterioPorCurso[mision.curso] ||
      mision.criterioEvaluacionSugerido ||
      'lengua_ce2';

    if (custom) {
      return {
        ...custom,
        criterioEvaluacionSugerido: resolvedCriterio,
      };
    }

    return {
      ...mision,
      criterioEvaluacionSugerido: resolvedCriterio,
    };
  });
}

export function resolveCriterioParaMision(
  mision: OidoMaestroMision,
  teacherConfig: TeacherOidoConfig
): string {
  return (
    teacherConfig.criterioPorMision[mision.id] ||
    teacherConfig.criterioPorCurso[mision.curso] ||
    mision.criterioEvaluacionSugerido ||
    'lengua_ce2'
  );
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}
