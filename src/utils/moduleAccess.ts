import type {
  Aula,
  AulaAccesoModulos,
  Colegio,
  ColegioAccesoModulos,
  CursoModuloAccesoConfig,
  ModuloAlumnoId,
  Usuario,
} from '../types/assessment.ts';

export const CURSOS_PRIMARIA: string[] = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

export interface ModuloAlumnoMeta {
  id: ModuloAlumnoId;
  titulo: string;
  nombreCorto: string;
  descripcion: string;
  criterio: string;
  icono: string;
}

export const MODULOS_ALUMNO_CATALOGO: ModuloAlumnoMeta[] = [
  {
    id: 'gimnasio',
    titulo: 'Misión 0 · Gimnasio',
    nombreCorto: 'Misión 0',
    descripcion: 'Entrenamiento diario CPA en 8 escalones progresivos con manipulativos',
    criterio: 'CE1 · CE2 · CE3',
    icono: '🏋️',
  },
  {
    id: 'eleva',
    titulo: 'Salón de Juegos · Misiones',
    nombreCorto: 'Salón Juegos',
    descripcion: 'Shut the Box, El 99, Sudokus, Tangram y Clasificación matemática',
    criterio: 'CE3 · CE4 · CE5',
    icono: '🎲',
  },
  {
    id: 'taquitoscopio',
    titulo: 'Flash Numérico',
    nombreCorto: 'Flash Numérico',
    descripcion: 'Subitización visual (1-3 s) y cálculo relámpago mental',
    criterio: 'CE3',
    icono: '⚡',
  },
  {
    id: 'estrategias',
    titulo: 'Laboratorio IDEAL',
    nombreCorto: 'Lab. IDEAL',
    descripcion: 'Entrenador paso a paso del Método IDEAL y modelización gráfica',
    criterio: 'CE1',
    icono: '🧭',
  },
  {
    id: 'oido_maestro',
    titulo: 'Oído Matemático',
    nombreCorto: 'Oído Mat.',
    descripcion: 'Comprensión matemática auditiva sin texto inicial y bloc digital',
    criterio: 'CE2',
    icono: '🎧',
  },
  {
    id: 'subo_nivel',
    titulo: 'Maestro del Número',
    nombreCorto: 'Maestro Núm.',
    descripcion: 'Cápsulas visuales interactivas CPA y retos prácticos',
    criterio: 'CE3 · CE5',
    icono: '🧮',
  },
  {
    id: 'diario',
    titulo: 'Bitácora de Navegación',
    nombreCorto: 'Bitácora',
    descripcion: 'Mapa visual de 72 misiones, registro de partidas e insignias',
    criterio: 'CE7',
    icono: '🗺️',
  },
  {
    id: 'avances',
    titulo: 'Mis Avances',
    nombreCorto: 'Avances',
    descripcion: 'Medallero, estrategias heurísticas y evolución matemática',
    criterio: 'Seguimiento',
    icono: '🏆',
  },
  {
    id: 'detective',
    titulo: 'Detective de Imposibles',
    nombreCorto: 'Detective',
    descripcion: 'Verificación de magnitudes, balanza lógica y sentido crítico',
    criterio: 'CE6',
    icono: '🔍',
  },
];

export const ALL_STUDENT_MODULES: ModuloAlumnoId[] = MODULOS_ALUMNO_CATALOGO.map((m) => m.id);
export const VALID_STUDENT_MODULE_SET = new Set<ModuloAlumnoId>(ALL_STUDENT_MODULES);
export const VALID_CURSOS_SET = new Set<string>(CURSOS_PRIMARIA);

export function sanitizeModuleIds(input: unknown): ModuloAlumnoId[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<ModuloAlumnoId>();
  for (const item of input) {
    if (typeof item === 'string' && VALID_STUDENT_MODULE_SET.has(item as ModuloAlumnoId)) {
      seen.add(item as ModuloAlumnoId);
    }
  }
  return ALL_STUDENT_MODULES.filter((id) => seen.has(id));
}

export function sanitizeCourseIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [...CURSOS_PRIMARIA];
  const seen = new Set<string>();
  for (const item of input) {
    if (typeof item === 'string' && VALID_CURSOS_SET.has(item)) {
      seen.add(item);
    }
  }
  return CURSOS_PRIMARIA.filter((c) => seen.has(c));
}

export function normalizeSchoolModuleAccess(
  raw?: Partial<ColegioAccesoModulos> | null
): ColegioAccesoModulos {
  const accesoTodosModulos = raw?.accesoTodosModulos !== false;
  const modulosHabilitados =
    raw?.modulosHabilitados !== undefined
      ? sanitizeModuleIds(raw.modulosHabilitados)
      : [...ALL_STUDENT_MODULES];

  const cursosHabilitados =
    raw?.cursosHabilitados !== undefined
      ? sanitizeCourseIds(raw.cursosHabilitados)
      : [...CURSOS_PRIMARIA];

  const cursosConfig: Record<string, CursoModuloAccesoConfig> = {};
  for (const curso of CURSOS_PRIMARIA) {
    const rawCourse = raw?.cursosConfig?.[curso];
    const habilitado =
      rawCourse?.habilitado !== undefined
        ? Boolean(rawCourse.habilitado)
        : cursosHabilitados.includes(curso);
    const courseAll = rawCourse?.accesoTodosModulos !== false;
    const courseMods =
      rawCourse?.modulosHabilitados !== undefined
        ? sanitizeModuleIds(rawCourse.modulosHabilitados)
        : [...ALL_STUDENT_MODULES];

    cursosConfig[curso] = {
      habilitado,
      accesoTodosModulos: courseAll,
      modulosHabilitados: courseMods,
    };
  }

  return {
    accesoTodosModulos,
    modulosHabilitados: accesoTodosModulos ? [...ALL_STUDENT_MODULES] : modulosHabilitados,
    cursosHabilitados: CURSOS_PRIMARIA.filter((c) => cursosConfig[c]?.habilitado !== false),
    cursosConfig,
    actualizadoPor: raw?.actualizadoPor,
    fechaActualizacion: raw?.fechaActualizacion,
  };
}

export function normalizeClassroomModuleAccess(
  raw?: Partial<AulaAccesoModulos> | null
): AulaAccesoModulos {
  const accesoTodosModulosPermitidos = raw?.accesoTodosModulosPermitidos !== false;
  const modulosHabilitados =
    raw?.modulosHabilitados !== undefined
      ? sanitizeModuleIds(raw.modulosHabilitados)
      : [...ALL_STUDENT_MODULES];

  return {
    accesoTodosModulosPermitidos,
    modulosHabilitados: accesoTodosModulosPermitidos ? [...ALL_STUDENT_MODULES] : modulosHabilitados,
    actualizadoPor: raw?.actualizadoPor,
    fechaActualizacion: raw?.fechaActualizacion,
  };
}

export function resolveSchoolAllowedModules(colegio?: Colegio | null): ModuloAlumnoId[] {
  const norm = normalizeSchoolModuleAccess(colegio?.accesoModulos);
  if (norm.accesoTodosModulos) return [...ALL_STUDENT_MODULES];
  return norm.modulosHabilitados;
}

export function resolveCourseAllowedModules(
  colegio: Colegio | undefined | null,
  curso?: string | null
): { courseEnabled: boolean; modules: ModuloAlumnoId[]; schoolModules: ModuloAlumnoId[] } {
  const schoolModules = resolveSchoolAllowedModules(colegio);
  if (!curso || !VALID_CURSOS_SET.has(curso)) {
    return { courseEnabled: true, modules: schoolModules, schoolModules };
  }
  const norm = normalizeSchoolModuleAccess(colegio?.accesoModulos);
  const courseCfg = norm.cursosConfig?.[curso];
  const courseEnabled = courseCfg ? courseCfg.habilitado !== false : norm.cursosHabilitados.includes(curso);
  if (!courseEnabled) {
    return { courseEnabled: false, modules: [], schoolModules };
  }
  if (!courseCfg || courseCfg.accesoTodosModulos !== false) {
    return { courseEnabled: true, modules: schoolModules, schoolModules };
  }
  const courseSet = new Set(courseCfg.modulosHabilitados || []);
  return {
    courseEnabled: true,
    modules: schoolModules.filter((m) => courseSet.has(m)),
    schoolModules,
  };
}

export function resolveClassroomAllowedModules(
  aula: Aula | undefined | null,
  colegio: Colegio | undefined | null
): {
  courseEnabled: boolean;
  modules: ModuloAlumnoId[];
  schoolModules: ModuloAlumnoId[];
  courseModules: ModuloAlumnoId[];
} {
  const { courseEnabled, modules: courseModules, schoolModules } = resolveCourseAllowedModules(
    colegio,
    aula?.curso
  );
  if (!courseEnabled) {
    return { courseEnabled: false, modules: [], schoolModules, courseModules: [] };
  }
  const normAula = normalizeClassroomModuleAccess(aula?.accesoModulos);
  if (normAula.accesoTodosModulosPermitidos) {
    return { courseEnabled: true, modules: courseModules, schoolModules, courseModules };
  }
  const aulaSet = new Set(normAula.modulosHabilitados);
  return {
    courseEnabled: true,
    modules: courseModules.filter((m) => aulaSet.has(m)),
    schoolModules,
    courseModules,
  };
}

export function resolveAllowedModulesForStudent(
  user: Usuario | null | undefined,
  schools: Colegio[],
  classrooms: Aula[]
): ModuloAlumnoId[] {
  if (!user || user.rol !== 'alumno') {
    return [...ALL_STUDENT_MODULES];
  }

  const aula =
    (user.aulaId ? classrooms.find((a) => a.id === user.aulaId) : undefined) ||
    classrooms.find((a) => Array.isArray(a.alumnosIds) && a.alumnosIds.includes(user.id));

  const targetSchoolId = user.colegioId || aula?.colegioId;
  const colegio = targetSchoolId ? schools.find((s) => s.id === targetSchoolId) : undefined;

  const targetCurso = user.curso || aula?.curso;
  const { courseEnabled, modules: courseModules } = resolveCourseAllowedModules(colegio, targetCurso);
  if (!courseEnabled) {
    return [];
  }

  if (!aula) {
    return courseModules;
  }

  const normAula = normalizeClassroomModuleAccess(aula.accesoModulos);
  if (normAula.accesoTodosModulosPermitidos) {
    return courseModules;
  }

  const aulaSet = new Set(normAula.modulosHabilitados);
  return courseModules.filter((m) => aulaSet.has(m));
}

export function tabToModuloAlumnoId(tab: string): ModuloAlumnoId | null {
  switch (tab) {
    case 'gimnasio':
      return 'gimnasio';
    case 'eleva':
    case 'evaluador':
      return 'eleva';
    case 'taquitoscopio':
      return 'taquitoscopio';
    case 'estrategias':
      return 'estrategias';
    case 'oido_maestro':
      return 'oido_maestro';
    case 'subo_nivel':
      return 'subo_nivel';
    case 'diario':
      return 'diario';
    case 'avances':
      return 'avances';
    case 'detective':
      return 'detective';
    default:
      return null;
  }
}
