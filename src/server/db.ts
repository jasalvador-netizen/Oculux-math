import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  Usuario,
  Institucion,
  Colegio,
  Aula,
  RegistroProgresoAlumno,
  LibroLeido,
  LibroRankingItem,
  RolUsuario,
  AlertaDificultadDocente,
  CoPilotoSesion,
  SesionEquipoCooperativo,
  MiembroEquipo,
  EvaluacionCooperativaCompetenciasClave,
  ModoTrabajo,
  CalendarioTrimestres,
  TrimestreConfig,
  CurriculumProposal,
  ProposalStatus,
  ReglaHorarioAcceso,
  ColegioAccesoModulos,
  AulaAccesoModulos,
  ModuloAlumnoId,
  CursoModuloAccesoConfig,
} from '../types/assessment.ts';
import type {
  CustomActivityItem,
  CustomActivityModule,
  MissionAccessModule,
  MissionAccessRule,
  SupportedLang,
  TranslationStatus,
  ActivityLocalePatch,
  ActivityLanguagePatchesMap,
  LocalizedActivityContent,
} from '../data/math/types.ts';
import { SUPER_ADMIN_EMAILS, buildSuperAdminProfile } from '../config/superAdmins.ts';
import {
  normalizeSchoolModuleAccess,
  normalizeClassroomModuleAccess,
  resolveAllowedModulesForStudent,
  sanitizeModuleIds,
  sanitizeCourseIds,
  CURSOS_PRIMARIA,
} from '../utils/moduleAccess.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Persistent database path
const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface ApiUsageLogEntry {
  id: string;
  timestamp: string;
  endpoint: string;
  model: string;
  durationMs: number;
  tokensPrompt: number;
  tokensCompletion: number;
  tokensTotal: number;
  status: 'success' | 'error';
  actorEmail?: string;
  actorNombre?: string;
  colegioNombre?: string;
  institucionNombre?: string;
  aulaNombre?: string;
}

export interface DatabaseSchema {
  institutions?: Institucion[];
  schools: Colegio[];
  classrooms: Aula[];
  users: Usuario[];
  progress: RegistroProgresoAlumno[];
  books: LibroLeido[];
  alerts: AlertaDificultadDocente[];
  copilotSessions: CoPilotoSesion[];
  cooperativeSessions?: SesionEquipoCooperativo[];
  proposals?: CurriculumProposal[];
  customActivities?: CustomActivityItem[];
  activityPatches?: ActivityLanguagePatchesMap;
  missionAccessRules?: Record<string, MissionAccessRule>;
  accessControls?: ReglaHorarioAcceso[];
  apiUsageLogs?: ApiUsageLogEntry[];
}

const SUPPORTED_LANGS: SupportedLang[] = ['es', 'ca', 'eu', 'gl'];

function isSafeKey(k: string): boolean {
  return Boolean(k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype');
}

function normalizeSupportedLang(lang?: string): SupportedLang {
  if (lang === 'ca' || lang === 'eu' || lang === 'gl') return lang;
  return 'es';
}

export function normalizeCustomActivityRecord(item: CustomActivityItem): CustomActivityItem {
  const refLang: SupportedLang = normalizeSupportedLang(item.referenceLanguage || item.language);
  const scope: 'school' | 'global' = item.scope === 'global' ? 'global' : 'school';
  const rawEnabled = Array.isArray(item.enabledLanguages)
    ? Array.from(new Set(item.enabledLanguages.filter((l): l is SupportedLang => SUPPORTED_LANGS.includes(l))))
    : [refLang];
  if (!rawEnabled.includes(refLang)) {
    rawEnabled.unshift(refLang);
  }
  const existingStatus = item.translationStatus || ({} as Partial<Record<SupportedLang, TranslationStatus>>);
  const existingTranslations = item.translations || {};
  const status: Record<SupportedLang, TranslationStatus> = {
    es: existingStatus.es || 'missing',
    ca: existingStatus.ca || 'missing',
    eu: existingStatus.eu || 'missing',
    gl: existingStatus.gl || 'missing',
  };
  status[refLang] = 'published';
  for (const l of SUPPORTED_LANGS) {
    if (l !== refLang && existingTranslations[l] && status[l] === 'missing') {
      status[l] = rawEnabled.includes(l) ? 'published' : 'draft';
    }
    if (status[l] === 'published' && !rawEnabled.includes(l)) {
      rawEnabled.push(l);
    }
  }
  return {
    ...item,
    language: refLang,
    referenceLanguage: refLang,
    scope,
    enabledLanguages: rawEnabled,
    translationStatus: status,
    translations: existingTranslations,
  };
}

export const COURSE_PROGRESSION: Record<string, string> = {
  '1º Primaria': '2º Primaria',
  '2º Primaria': '3º Primaria',
  '3º Primaria': '4º Primaria',
  '4º Primaria': '5º Primaria',
  '5º Primaria': '6º Primaria',
  '6º Primaria': 'Graduado Primaria',
};

export const DEFAULT_CALENDARIO_2026_2027: CalendarioTrimestres = {
  anoAcademico: '2026/2027',
  t1: { numero: 1, nombre: '1º Trimestre', fechaInicio: '2026-09-01', fechaFin: '2026-12-09' },
  t2: { numero: 2, nombre: '2º Trimestre', fechaInicio: '2026-12-10', fechaFin: '2027-03-19' },
  t3: { numero: 3, nombre: '3º Trimestre', fechaInicio: '2027-03-20', fechaFin: '2027-06-23' },
};

export function createDefaultCalendarForYear(ano: string): CalendarioTrimestres {
  const parts = ano.split('/');
  const startYear = parseInt(parts[0], 10) || 2026;
  const endYear = parts[1] && parts[1].length === 2 ? 2000 + parseInt(parts[1], 10) : startYear + 1;
  return {
    anoAcademico: ano,
    t1: { numero: 1, nombre: '1º Trimestre', fechaInicio: `${startYear}-09-01`, fechaFin: `${startYear}-12-15` },
    t2: { numero: 2, nombre: '2º Trimestre', fechaInicio: `${startYear}-12-16`, fechaFin: `${endYear}-03-20` },
    t3: { numero: 3, nombre: '3º Trimestre', fechaInicio: `${endYear}-03-21`, fechaFin: `${endYear}-06-22` },
  };
}

export function calcularTrimestrePorFecha(fechaStr?: string, calendario?: CalendarioTrimestres): number {
  const d = fechaStr || new Date().toISOString().split('T')[0];
  const cal = calendario || DEFAULT_CALENDARIO_2026_2027;
  if (cal.t3?.fechaInicio && d >= cal.t3.fechaInicio) return 3;
  if (cal.t2?.fechaInicio && d >= cal.t2.fechaInicio) return 2;
  return 1;
}

// Helper: Normalize string for fuzzy title comparison
export function normalizeTitle(title: string): string {
  if (!title) return '';
  let norm = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/gi, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  norm = norm.replace(/^(el|la|los|las|un|una|unos|unas|del|de)\s+/i, '');
  return norm.trim();
}

function levenshteinDistance(a: string, b: string): number {
  const an = a ? a.length : 0;
  const bn = b ? b.length : 0;
  if (an === 0) return bn;
  if (bn === 0) return an;
  const matrix = Array.from({ length: bn + 1 }, () => new Array(an + 1).fill(0));
  for (let i = 0; i <= an; ++i) matrix[0][i] = i;
  for (let i = 0; i <= bn; ++i) matrix[i][0] = i;

  for (let i = 1; i <= bn; ++i) {
    for (let j = 1; j <= an; ++j) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[bn][an];
}

export function areTitlesSimilar(title1: string, title2: string): boolean {
  const n1 = normalizeTitle(title1);
  const n2 = normalizeTitle(title2);

  if (n1 === n2) return true;
  if (!n1 || !n2) return false;

  if (n1.length > 5 && n2.length > 5) {
    if (n1.includes(n2) || n2.includes(n1)) return true;
  }

  const dist = levenshteinDistance(n1, n2);
  const maxLen = Math.max(n1.length, n2.length);

  if (maxLen <= 6 && dist <= 1) return true;
  if (maxLen <= 12 && dist <= 2) return true;
  if (maxLen > 12 && dist <= 3) return true;

  const similarity = 1 - dist / maxLen;
  return similarity >= 0.72;
}

export function prettyTitle(title: string): string {
  if (!title) return '';
  return title
    .trim()
    .split(' ')
    .map((word, idx) => {
      const lower = word.toLowerCase();
      if (idx > 0 && ['de', 'el', 'la', 'los', 'las', 'un', 'una', 'y', 'en', 'para'].includes(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

// Initial Seed Data with Multicenter Network
export const INITIAL_DATA: DatabaseSchema = {
  institutions: [
    {
      id: 'inst_sector_centro',
      nombre: 'Sector Centro',
      codigo: 'SEC-CEN',
      localidad: 'Madrid',
      fechaCreacion: '2026-09-01',
      activo: true,
    },
    {
      id: 'inst_sector_bilbao',
      nombre: 'Sector Bilbao',
      codigo: 'SEC-BIL',
      localidad: 'Bilbao',
      responsableId: 'usr_resp_1',
      fechaCreacion: '2026-09-01',
      activo: true,
    },
  ],
  schools: [
    {
      id: 'col_1',
      nombre: 'CEIP San Isidro',
      codigoCentro: '28014521',
      localidad: 'Madrid',
      provincia: 'Madrid',
      institucionId: 'inst_sector_centro',
      redInstitucion: 'Sector Centro',
      etapas: ['Educación Infantil', 'Educación Primaria'],
      coordinadorEtapaId: 'usr_coord_1',
      responsableId: 'usr_resp_1',
      fechaCreacion: '2026-09-01',
      activo: true,
      anoAcademicoActivo: '2026/2027',
      calendarioTrimestres: { ...DEFAULT_CALENDARIO_2026_2027 },
    },
    {
      id: 'col_2',
      nombre: 'Colegio La Salle Bilbao',
      codigoCentro: '48003120',
      localidad: 'Bilbao',
      provincia: 'Bizkaia',
      institucionId: 'inst_sector_bilbao',
      redInstitucion: 'Sector Bilbao',
      etapas: ['Educación Primaria'],
      coordinadorEtapaId: 'usr_coord_2',
      responsableId: 'usr_resp_1',
      fechaCreacion: '2026-09-01',
      activo: true,
      anoAcademicoActivo: '2026/2027',
      calendarioTrimestres: { ...DEFAULT_CALENDARIO_2026_2027 },
    },
    {
      id: 'col_3',
      nombre: 'Colegio La Salle San José',
      codigoCentro: '50008912',
      localidad: 'Zaragoza',
      provincia: 'Zaragoza',
      institucionId: 'inst_sector_bilbao',
      redInstitucion: 'Sector Bilbao',
      etapas: ['Educación Primaria'],
      coordinadorEtapaId: 'usr_coord_3',
      responsableId: 'usr_resp_1',
      fechaCreacion: '2026-09-01',
      activo: true,
      anoAcademicoActivo: '2026/2027',
      calendarioTrimestres: { ...DEFAULT_CALENDARIO_2026_2027 },
    },
    {
      id: 'col_4',
      nombre: 'Colegio La Salle Santander',
      codigoCentro: '39002410',
      localidad: 'Santander',
      provincia: 'Cantabria',
      institucionId: 'inst_sector_bilbao',
      redInstitucion: 'Sector Bilbao',
      etapas: ['Educación Primaria'],
      coordinadorEtapaId: 'usr_coord_4',
      responsableId: 'usr_resp_1',
      fechaCreacion: '2026-09-01',
      activo: true,
      anoAcademicoActivo: '2026/2027',
      calendarioTrimestres: { ...DEFAULT_CALENDARIO_2026_2027 },
    },
  ],
  classrooms: [
    {
      id: 'aula_1',
      colegioId: 'col_1',
      nombre: '2º Primaria A',
      curso: '2º Primaria',
      letra: 'A',
      profesorId: 'usr_prof_1',
      tutorNombre: 'Carmen Ruiz',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_1', 'usr_alum_2', 'usr_alum_3', 'usr_alum_4', 'usr_alum_5'],
      configuracionActividades: {
        evaluador: { modo: 'adaptativo', misionesDesbloqueadas: [1, 2, 3] },
        taquitoscopio: { modo: 'adaptativo', misionesDesbloqueadas: [1, 2, 3] },
        estrategias: { modo: 'adaptativo', misionesDesbloqueadas: [1, 2] },
        eleva: { modo: 'adaptativo', misionesDesbloqueadas: [1, 2] },
      },
    },
    {
      id: 'aula_2b',
      colegioId: 'col_1',
      nombre: '2º Primaria B',
      curso: '2º Primaria',
      letra: 'B',
      profesorId: 'usr_prof_1',
      tutorNombre: 'Carmen Ruiz',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_b1', 'usr_alum_b2', 'usr_alum_b3', 'usr_alum_b4'],
      configuracionActividades: {
        evaluador: { modo: 'manual', misionesDesbloqueadas: [1] },
        taquitoscopio: { modo: 'manual', misionesDesbloqueadas: [1] },
        estrategias: { modo: 'manual', misionesDesbloqueadas: [1] },
        eleva: { modo: 'manual', misionesDesbloqueadas: [1] },
      },
    },
    {
      id: 'aula_2',
      colegioId: 'col_1',
      nombre: '3º Primaria B',
      curso: '3º Primaria',
      letra: 'B',
      profesorId: 'usr_prof_1',
      tutorNombre: 'Carmen Ruiz',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_6'],
    },
    {
      id: 'aula_3',
      colegioId: 'col_1',
      nombre: '4º Primaria A',
      curso: '4º Primaria',
      letra: 'A',
      profesorId: 'usr_prof_2',
      tutorNombre: 'Alberto Sánchez',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_7'],
    },
    {
      id: 'aula_4',
      colegioId: 'col_2',
      nombre: '2º Primaria Bilbao',
      curso: '2º Primaria',
      letra: 'A',
      profesorId: 'usr_prof_3',
      tutorNombre: 'Miren Agirre',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_8', 'usr_alum_9'],
    },
    {
      id: 'aula_5',
      colegioId: 'col_2',
      nombre: '5º Primaria Bilbao',
      curso: '5º Primaria',
      letra: 'B',
      profesorId: 'usr_prof_3',
      tutorNombre: 'Miren Agirre',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_10'],
    },
    {
      id: 'aula_6',
      colegioId: 'col_2',
      nombre: '6º Primaria Bilbao',
      curso: '6º Primaria',
      letra: 'A',
      profesorId: 'usr_prof_4',
      tutorNombre: 'Iker Goikoetxea',
      anoAcademico: '2026/2027',
      alumnosIds: ['usr_alum_11'],
    },
  ],
  users: [
    {
      id: 'usr_jasalvador',
      nombre: 'J. A.',
      apellidos: 'Salvador',
      email: 'jasalvador@lasalle.es',
      rol: 'super_admin',
      activo: true,
      fechaCreacion: '2026-01-01',
    },
    {
      id: 'usr_jasalvador_montemolin',
      nombre: 'J. A.',
      apellidos: 'Salvador (Montemolín)',
      email: 'jasalvador@lasallemontemolin.es',
      rol: 'super_admin',
      colegioId: 'col_2',
      activo: true,
      fechaCreacion: '2026-01-01',
    },
    {
      id: 'usr_super_1',
      nombre: 'Don Fernando',
      apellidos: 'Mendoza',
      email: 'direccion.general@rededucativa.es',
      rol: 'super_admin',
      activo: true,
      fechaCreacion: '2026-01-10',
    },
    {
      id: 'usr_resp_1',
      nombre: 'Helena',
      apellidos: 'Vargas (Sector Bilbao)',
      email: 'educacion-sectorbilbao@lasalle.es',
      rol: 'responsable_institucion',
      institucionId: 'inst_sector_bilbao',
      activo: true,
      fechaCreacion: '2026-01-15',
    },
    {
      id: 'usr_coord_1',
      nombre: 'Marta',
      apellidos: 'Beltrán',
      email: 'm.beltran@ceipsanisidro.es',
      rol: 'coordinador_etapa',
      colegioId: 'col_1',
      activo: true,
      fechaCreacion: '2026-02-01',
    },
    {
      id: 'usr_coord_2',
      nombre: 'Aitor',
      apellidos: 'Etxebarria',
      email: 'a.etxebarria@bilbao.lasalle.es',
      rol: 'coordinador_etapa',
      colegioId: 'col_2',
      activo: true,
      fechaCreacion: '2026-02-01',
    },
    {
      id: 'usr_prof_1',
      nombre: 'Carmen',
      apellidos: 'Ruiz',
      email: 'carmen.ruiz@ceipsanisidro.es',
      rol: 'profesor',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      activo: true,
      fechaCreacion: '2026-02-05',
    },
    {
      id: 'usr_prof_2',
      nombre: 'Alberto',
      apellidos: 'Sánchez',
      email: 'alberto.sanchez@ceipsanisidro.es',
      rol: 'profesor',
      colegioId: 'col_1',
      aulaId: 'aula_3',
      activo: true,
      fechaCreacion: '2026-02-05',
    },
    {
      id: 'usr_prof_3',
      nombre: 'Miren',
      apellidos: 'Agirre',
      email: 'miren.agirre@bilbao.lasalle.es',
      rol: 'profesor',
      colegioId: 'col_2',
      aulaId: 'aula_4',
      activo: true,
      fechaCreacion: '2026-02-05',
    },
    {
      id: 'usr_prof_4',
      nombre: 'Iker',
      apellidos: 'Goikoetxea',
      email: 'iker.goiko@bilbao.lasalle.es',
      rol: 'profesor',
      colegioId: 'col_2',
      aulaId: 'aula_6',
      activo: true,
      fechaCreacion: '2026-02-05',
    },
    // Alumnos
    {
      id: 'usr_alum_1',
      nombre: 'Lucas',
      apellidos: 'Mateo',
      email: 'lucas.mateo@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 1940,
      tiempoLecturaPilotoSegundos: 1420,
      tiempoEscuchaCopilotoSegundos: 520,
      puntosCooperacion: 250,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_2',
      nombre: 'Sofía',
      apellidos: 'Navarro',
      email: 'sofia.navarro@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2480,
      tiempoLecturaPilotoSegundos: 1800,
      tiempoEscuchaCopilotoSegundos: 680,
      puntosCooperacion: 350,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_3',
      nombre: 'Martín',
      apellidos: 'Vega',
      email: 'martin.vega@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 1650,
      tiempoLecturaPilotoSegundos: 1100,
      tiempoEscuchaCopilotoSegundos: 550,
      puntosCooperacion: 200,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_4',
      nombre: 'Elena',
      apellidos: 'Castillo',
      email: 'elena.castillo@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2800,
      tiempoLecturaPilotoSegundos: 2000,
      tiempoEscuchaCopilotoSegundos: 800,
      puntosCooperacion: 400,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_5',
      nombre: 'Hugo',
      apellidos: 'Serrano',
      email: 'hugo.serrano@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      curso: '2º Primaria',
      cursoMisionesAsignado: '1º Primaria', // Ajuste manual docente para refuerzo
      tiempoTotalPracticaSegundos: 1420,
      tiempoLecturaPilotoSegundos: 950,
      tiempoEscuchaCopilotoSegundos: 470,
      puntosCooperacion: 150,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_b1',
      nombre: 'Mateo',
      apellidos: 'Gómez',
      email: 'mateo.gomez@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_2b',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 1850,
      tiempoLecturaPilotoSegundos: 1200,
      tiempoEscuchaCopilotoSegundos: 650,
      puntosCooperacion: 260,
      activo: true,
      fechaCreacion: '2026-02-12',
    },
    {
      id: 'usr_alum_b2',
      nombre: 'Clara',
      apellidos: 'Sanz',
      email: 'clara.sanz@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_2b',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2100,
      tiempoLecturaPilotoSegundos: 1400,
      tiempoEscuchaCopilotoSegundos: 700,
      puntosCooperacion: 310,
      activo: true,
      fechaCreacion: '2026-02-12',
    },
    {
      id: 'usr_alum_b3',
      nombre: 'Daniel',
      apellidos: 'Morales',
      email: 'daniel.morales@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_2b',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 1600,
      tiempoLecturaPilotoSegundos: 1050,
      tiempoEscuchaCopilotoSegundos: 550,
      puntosCooperacion: 190,
      activo: true,
      fechaCreacion: '2026-02-12',
    },
    {
      id: 'usr_alum_b4',
      nombre: 'Lucía',
      apellidos: 'Díaz',
      email: 'lucia.diaz@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_2b',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2400,
      tiempoLecturaPilotoSegundos: 1600,
      tiempoEscuchaCopilotoSegundos: 800,
      puntosCooperacion: 350,
      activo: true,
      fechaCreacion: '2026-02-12',
    },
    {
      id: 'usr_alum_6',
      nombre: 'Clara',
      apellidos: 'García',
      email: 'clara.garcia@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_2',
      curso: '3º Primaria',
      cursoMisionesAsignado: '3º Primaria',
      tiempoTotalPracticaSegundos: 2100,
      tiempoLecturaPilotoSegundos: 1500,
      tiempoEscuchaCopilotoSegundos: 600,
      puntosCooperacion: 300,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_7',
      nombre: 'Pablo',
      apellidos: 'Díaz',
      email: 'pablo.diaz@alumno.ceipsanisidro.es',
      rol: 'alumno',
      colegioId: 'col_1',
      aulaId: 'aula_3',
      curso: '4º Primaria',
      cursoMisionesAsignado: '4º Primaria',
      tiempoTotalPracticaSegundos: 2350,
      tiempoLecturaPilotoSegundos: 1700,
      tiempoEscuchaCopilotoSegundos: 650,
      puntosCooperacion: 320,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_8',
      nombre: 'Jon',
      apellidos: 'Uriarte',
      email: 'jon.uriarte@bilbao.lasalle.es',
      rol: 'alumno',
      colegioId: 'col_2',
      aulaId: 'aula_4',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2400,
      tiempoLecturaPilotoSegundos: 1600,
      tiempoEscuchaCopilotoSegundos: 800,
      puntosCooperacion: 380,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_9',
      nombre: 'Ane',
      apellidos: 'Mendibil',
      email: 'ane.mendibil@bilbao.lasalle.es',
      rol: 'alumno',
      colegioId: 'col_2',
      aulaId: 'aula_4',
      curso: '2º Primaria',
      cursoMisionesAsignado: '2º Primaria',
      tiempoTotalPracticaSegundos: 2600,
      tiempoLecturaPilotoSegundos: 1850,
      tiempoEscuchaCopilotoSegundos: 750,
      puntosCooperacion: 410,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_10',
      nombre: 'Markel',
      apellidos: 'Zubia',
      email: 'markel.zubia@bilbao.lasalle.es',
      rol: 'alumno',
      colegioId: 'col_2',
      aulaId: 'aula_5',
      curso: '5º Primaria',
      cursoMisionesAsignado: '5º Primaria',
      tiempoTotalPracticaSegundos: 3100,
      tiempoLecturaPilotoSegundos: 2200,
      tiempoEscuchaCopilotoSegundos: 900,
      puntosCooperacion: 450,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
    {
      id: 'usr_alum_11',
      nombre: 'Leire',
      apellidos: 'Iturbe',
      email: 'leire.iturbe@bilbao.lasalle.es',
      rol: 'alumno',
      colegioId: 'col_2',
      aulaId: 'aula_6',
      curso: '6º Primaria',
      cursoMisionesAsignado: '6º Primaria',
      tiempoTotalPracticaSegundos: 3400,
      tiempoLecturaPilotoSegundos: 2500,
      tiempoEscuchaCopilotoSegundos: 900,
      puntosCooperacion: 490,
      activo: true,
      fechaCreacion: '2026-02-10',
    },
  ],
  progress: [
    {
      id: 'prog_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      fecha: '2026-03-01',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'El dragón Bruno y el frasco de estrellas',
      pcpm: 62,
      ppm: 68,
      precisionLectura: 90,
      puntuacionComprension: 67,
      preguntasAcertadas: 4,
      preguntasTotales: 6,
      desgloseComprension: {
        literalesAcertadas: 2,
        literalesTotales: 2,
        inferencialesAcertadas: 1,
        inferencialesTotales: 2,
        globalesAcertadas: 1,
        globalesTotales: 2,
      },
      tiemposReaccionMs: [2800, 3100, 4200, 3600, 41500, 3400],
      calificacionCurricular: 'Amarillo',
      calificacionLomloe: 'Amarillo',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 65,
      observaciones: 'Buena comprensión literal; conviene reforzar deducciones inferenciales.',
    },
    {
      id: 'prog_1b',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      fecha: '2026-03-03',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'Misión 2: El misterio del faro antiguo',
      pcpm: 70,
      ppm: 76,
      precisionLectura: 92,
      puntuacionComprension: 83,
      preguntasAcertadas: 5,
      preguntasTotales: 6,
      desgloseComprension: {
        literalesAcertadas: 2,
        literalesTotales: 2,
        inferencialesAcertadas: 1,
        inferencialesTotales: 2,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      tiemposReaccionMs: [2400, 2900, 3300, 2700],
      calificacionCurricular: 'Amarillo',
      calificacionLomloe: 'Amarillo',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 58,
    },
    {
      id: 'prog_2',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      fecha: '2026-03-05',
      tipoSesion: 'estrategias_lectoras',
      tituloActividad: 'Eficacia: El dragón Bruno (Voz Baja)',
      ppmSilenciosa: 88,
      puntuacionComprension: 70,
      eficaciaLectora: 62,
      preguntasAcertadas: 7,
      preguntasTotales: 10,
      desgloseComprension: {
        literalesAcertadas: 4,
        literalesTotales: 4,
        inferencialesAcertadas: 1,
        inferencialesTotales: 4,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      tiemposReaccionMs: [2200, 2500, 2900, 3100, 3400, 2800],
      calificacionCurricular: 'Amarillo',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 60,
    },
    {
      id: 'prog_3',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      fecha: '2026-03-10',
      tipoSesion: 'eleva',
      tituloActividad: 'ELEVA: Anticipación Ocular - El tren de vapor',
      habilidadEleva: 'anticipacion_ocular',
      puntuacionComprension: 85,
      preguntasAcertadas: 5,
      preguntasTotales: 6,
      tiemposReaccionMs: [1950, 2300, 2100, 2450],
      calificacionCurricular: 'Verde',
      modoTrabajo: 'copiloto',
      rolEnSesion: 'piloto',
      copilotoNombre: 'Sofía Navarro',
      tiempoLecturaActivaSegundos: 120,
      tiempoEntrenadoSegundos: 120,
      medallaOtorgada: 'medalla_supervelocidad',
    },
    {
      id: 'prog_4',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      fecha: '2026-03-02',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'El misterio de la cometa azul de Clara',
      pcpm: 82,
      ppm: 85,
      precisionLectura: 97,
      puntuacionComprension: 100,
      preguntasAcertadas: 6,
      preguntasTotales: 6,
      desgloseComprension: {
        literalesAcertadas: 2,
        literalesTotales: 2,
        inferencialesAcertadas: 2,
        inferencialesTotales: 2,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      tiemposReaccionMs: [1800, 2100, 1950, 2400],
      calificacionCurricular: 'Verde',
      calificacionLomloe: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 52,
    },
    {
      id: 'prog_5',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      fecha: '2026-03-08',
      tipoSesion: 'estrategias_lectoras',
      tituloActividad: 'Eficacia: El dragón Bruno (Voz Baja)',
      ppmSilenciosa: 104,
      puntuacionComprension: 100,
      eficaciaLectora: 104,
      preguntasAcertadas: 10,
      preguntasTotales: 10,
      desgloseComprension: {
        literalesAcertadas: 4,
        literalesTotales: 4,
        inferencialesAcertadas: 4,
        inferencialesTotales: 4,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      tiemposReaccionMs: [1700, 1850, 2000, 2200],
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 48,
    },
    {
      id: 'prog_5b',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      fecha: '2026-03-11',
      tipoSesion: 'eleva',
      tituloActividad: 'ELEVA: Entonación y Modulación - El jardín secreto',
      habilidadEleva: 'respiracion_entonacion',
      puntuacionComprension: 95,
      preguntasAcertadas: 6,
      preguntasTotales: 6,
      tiemposReaccionMs: [1650, 1900, 2050],
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 70,
    },
    {
      id: 'prog_6',
      alumnoId: 'usr_alum_8',
      alumnoNombre: 'Jon Uriarte',
      curso: '2º Primaria',
      fecha: '2026-03-06',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'El misterio de la cometa azul de Clara',
      pcpm: 76,
      ppm: 80,
      precisionLectura: 95,
      puntuacionComprension: 85,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'copiloto',
      rolEnSesion: 'piloto',
      copilotoNombre: 'Ane Mendibil',
      tiempoLecturaActivaSegundos: 95,
      tiempoEntrenadoSegundos: 95,
      medallaOtorgada: 'medalla_expresividad',
    },
    {
      id: 'prog_7',
      alumnoId: 'usr_alum_8',
      alumnoNombre: 'Jon Uriarte',
      curso: '2º Primaria',
      fecha: '2026-03-12',
      tipoSesion: 'estrategias_lectoras',
      tituloActividad: 'Eficacia: El dragón Bruno (Voz Baja)',
      ppmSilenciosa: 92,
      puntuacionComprension: 90,
      eficaciaLectora: 83,
      preguntasAcertadas: 9,
      preguntasTotales: 10,
      desgloseComprension: {
        literalesAcertadas: 4,
        literalesTotales: 4,
        inferencialesAcertadas: 3,
        inferencialesTotales: 4,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 55,
    },
    {
      id: 'prog_8',
      alumnoId: 'usr_alum_10',
      alumnoNombre: 'Markel Zubia',
      curso: '5º Primaria',
      fecha: '2026-03-04',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'El telescopio solar de Valleverde',
      pcpm: 122,
      ppm: 126,
      precisionLectura: 97,
      puntuacionComprension: 92,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 70,
    },
    {
      id: 'prog_9',
      alumnoId: 'usr_alum_10',
      alumnoNombre: 'Markel Zubia',
      curso: '5º Primaria',
      fecha: '2026-03-11',
      tipoSesion: 'estrategias_lectoras',
      tituloActividad: 'Eficacia: Las micorrizas (Voz Baja)',
      ppmSilenciosa: 154,
      puntuacionComprension: 90,
      eficaciaLectora: 139,
      preguntasAcertadas: 9,
      preguntasTotales: 10,
      desgloseComprension: {
        literalesAcertadas: 4,
        literalesTotales: 4,
        inferencialesAcertadas: 4,
        inferencialesTotales: 4,
        globalesAcertadas: 1,
        globalesTotales: 2,
      },
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 58,
    },
    {
      id: 'prog_10',
      alumnoId: 'usr_alum_11',
      alumnoNombre: 'Leire Iturbe',
      curso: '6º Primaria',
      fecha: '2026-03-09',
      tipoSesion: 'evaluacion_oral',
      tituloActividad: 'La expedición botánica del Valle del Silencio',
      pcpm: 138,
      ppm: 142,
      precisionLectura: 98,
      puntuacionComprension: 95,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 65,
    },
    {
      id: 'prog_11',
      alumnoId: 'usr_alum_11',
      alumnoNombre: 'Leire Iturbe',
      curso: '6º Primaria',
      fecha: '2026-03-14',
      tipoSesion: 'estrategias_lectoras',
      tituloActividad: 'Eficacia: Biblioteca de Alejandría (Voz Baja)',
      ppmSilenciosa: 172,
      puntuacionComprension: 100,
      eficaciaLectora: 172,
      preguntasAcertadas: 10,
      preguntasTotales: 10,
      desgloseComprension: {
        literalesAcertadas: 4,
        literalesTotales: 4,
        inferencialesAcertadas: 4,
        inferencialesTotales: 4,
        globalesAcertadas: 2,
        globalesTotales: 2,
      },
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 60,
    },
    {
      id: 'prog_seed_oido_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-13',
      fechaHora: '2026-03-13T09:35:00.000Z',
      tipoSesion: 'oido_maestro',
      tituloActividad: 'Oído Maestro: Escucha Activa en el Bosque',
      puntuacionComprension: 86,
      preguntasAcertadas: 6,
      preguntasTotales: 7,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 210,
    },
    {
      id: 'prog_seed_oido_2',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-14',
      fechaHora: '2026-03-14T10:15:00.000Z',
      tipoSesion: 'oido_maestro',
      tituloActividad: 'Oído Maestro: Entrevista al Astronauta',
      puntuacionComprension: 92,
      preguntasAcertadas: 7,
      preguntasTotales: 7,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'copiloto',
      copilotoNombre: 'Lucas Mateo',
      tiempoEntrenadoSegundos: 240,
    },
    {
      id: 'prog_seed_subo_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-13',
      fechaHora: '2026-03-13T11:20:00.000Z',
      tipoSesion: 'subo_nivel',
      tituloActividad: 'Subo de Nivel: Ortografía y Mayúsculas',
      puntuacionComprension: 80,
      preguntasAcertadas: 8,
      preguntasTotales: 10,
      calificacionCurricular: 'Amarillo',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 195,
    },
    {
      id: 'prog_seed_subo_2',
      alumnoId: 'usr_alum_b1',
      alumnoNombre: 'Martín Alonso',
      curso: '3º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_2',
      fecha: '2026-03-15',
      fechaHora: '2026-03-15T16:40:00.000Z',
      tipoSesion: 'subo_nivel',
      tituloActividad: 'Subo de Nivel: Concordancia y Verbos',
      puntuacionComprension: 88,
      preguntasAcertadas: 9,
      preguntasTotales: 10,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 230,
    },
    {
      id: 'prog_seed_taqui_1',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-12',
      fechaHora: '2026-03-12T10:50:00.000Z',
      tipoSesion: 'taquitoscopio',
      tituloActividad: 'Taquitoscopio: Fijación Rápida Nivel 2',
      ppmSilenciosa: 132,
      puntuacionComprension: 90,
      preguntasAcertadas: 9,
      preguntasTotales: 10,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 165,
    },
    {
      id: 'prog_seed_det_1',
      alumnoId: 'usr_alum_10',
      alumnoNombre: 'Markel Zubia',
      curso: '5º Primaria',
      colegioId: 'col_2',
      aulaId: 'aula_3',
      fecha: '2026-03-14',
      fechaHora: '2026-03-14T11:45:00.000Z',
      tipoSesion: 'detective',
      tituloActividad: 'Detective CE6: Exoplaneta K2-18b',
      puntuacionComprension: 90,
      preguntasAcertadas: 9,
      preguntasTotales: 10,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'copiloto',
      copilotoNombre: 'Leire Iturbe',
      tiempoEntrenadoSegundos: 280,
    },
    {
      id: 'prog_seed_det_2',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-15',
      fechaHora: '2026-03-15T17:15:00.000Z',
      tipoSesion: 'detective',
      tituloActividad: 'Detective CE6: ¿Cómo caen los gatos?',
      puntuacionComprension: 80,
      preguntasAcertadas: 8,
      preguntasTotales: 10,
      calificacionCurricular: 'Amarillo',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 215,
    },
    {
      id: 'prog_seed_eleva_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-11',
      fechaHora: '2026-03-11T09:50:00.000Z',
      tipoSesion: 'eleva',
      tituloActividad: 'ELEVA: Articulación y Entonación',
      puntuacionComprension: 85,
      precisionLectura: 91,
      preguntasAcertadas: 8,
      preguntasTotales: 10,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'copiloto',
      copilotoNombre: 'Sofía Navarro',
      tiempoEntrenadoSegundos: 185,
    },
    {
      id: 'prog_seed_diario_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      aulaId: 'aula_1',
      fecha: '2026-03-10',
      fechaHora: '2026-03-10T18:10:00.000Z',
      tipoSesion: 'diario_lector',
      tituloActividad: 'Diario Lector: El Principito',
      puntuacionComprension: 100,
      preguntasAcertadas: 2,
      preguntasTotales: 2,
      calificacionCurricular: 'Verde',
      modoTrabajo: 'individual',
      tiempoEntrenadoSegundos: 180,
    },
  ],
  books: [
    {
      id: 'book_1',
      alumnoId: 'usr_alum_1',
      alumnoNombre: 'Lucas Mateo',
      curso: '2º Primaria',
      colegioId: 'col_1',
      tituloOriginal: 'El principito',
      tituloCanonico: 'El Principito',
      autor: 'Antoine de Saint-Exupéry',
      estrellas: 5,
      comentario: 'Me encantó la parte del zorro y la rosa.',
      fechaLectura: '2026-02-15',
      validado: true,
      insigniaOtorgada: 'Lector de Oro 🏆',
    },
    {
      id: 'book_2',
      alumnoId: 'usr_alum_2',
      alumnoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      colegioId: 'col_1',
      tituloOriginal: 'el prinsipio',
      tituloCanonico: 'El Principito',
      autor: 'San exuperi',
      estrellas: 5,
      comentario: 'Es muy bonito cuando dibuja un cordero en una caja con agujeros.',
      fechaLectura: '2026-02-18',
      validado: true,
      insigniaOtorgada: 'Lector Sensible 🦊',
    },
    {
      id: 'book_3',
      alumnoId: 'usr_alum_8',
      alumnoNombre: 'Jon Uriarte',
      curso: '2º Primaria',
      colegioId: 'col_2',
      tituloOriginal: 'Manolito Gafotas',
      tituloCanonico: 'Manolito Gafotas',
      autor: 'Elvira Lindo',
      estrellas: 5,
      comentario: 'Muy divertido con su abuelo Nicolás en Carabanchel.',
      fechaLectura: '2026-02-22',
      validado: true,
      insigniaOtorgada: 'Maestro del Humor 👓',
    },
    {
      id: 'book_4',
      alumnoId: 'usr_alum_10',
      alumnoNombre: 'Markel Zubia',
      curso: '5º Primaria',
      colegioId: 'col_2',
      tituloOriginal: 'La isla del tesoro',
      tituloCanonico: 'La Isla del Tesoro',
      autor: 'Robert Louis Stevenson',
      estrellas: 5,
      comentario: 'Jim Hawkins y Long John Silver me mantuvieron despierto leyendo por la noche.',
      fechaLectura: '2026-02-28',
      validado: true,
      insigniaOtorgada: 'Grumete Aventurero ⚓',
    },
  ],
  alerts: [
    {
      id: 'alt_1',
      alumnoId: 'usr_alum_5',
      alumnoNombre: 'Hugo Serrano',
      curso: '2º Primaria',
      fecha: '2026-03-01',
      tipo: 'velocidad_baja',
      titulo: 'Velocidad lectora reducida (38 PCPM)',
      descripcion: 'Hugo presenta silabeo frecuente en palabras trabadas y vacilaciones continuadas.',
      severidad: 'alta',
      sugerenciaDua: 'Reasignar itinerario a 1º Primaria para afianzar decodificación directa y trabajo en eco.',
      cursoSugerido: '1º Primaria',
      nivelZpdSugerido: 1,
      atendida: false,
    },
  ],
  copilotSessions: [
    {
      id: 'copiloto_1',
      pilotoId: 'usr_alum_1',
      pilotoNombre: 'Lucas Mateo',
      copilotoId: 'usr_alum_2',
      copilotoNombre: 'Sofía Navarro',
      curso: '2º Primaria',
      fecha: '2026-03-10',
      actividadTitulo: 'ELEVA: Anticipación Ocular - El tren de vapor',
      duracionSegundos: 120,
      tiempoLecturaPilotoSegundos: 120,
      tiempoEscuchaCopilotoSegundos: 120,
      puntosCooperacionOtorgados: 50,
      medallaOtorgada: 'medalla_supervelocidad',
      palabrasAliento: '¡Leíste rapidísimo y no te trabaste con las palabras de Bruno!',
    },
    {
      id: 'copiloto_2',
      pilotoId: 'usr_alum_8',
      pilotoNombre: 'Jon Uriarte',
      copilotoId: 'usr_alum_9',
      copilotoNombre: 'Ane Mendibil',
      curso: '2º Primaria',
      fecha: '2026-03-06',
      actividadTitulo: 'Lectura Oral Compartida: La cometa azul',
      duracionSegundos: 95,
      tiempoLecturaPilotoSegundos: 95,
      tiempoEscuchaCopilotoSegundos: 95,
      puntosCooperacionOtorgados: 50,
      medallaOtorgada: 'medalla_expresividad',
      palabrasAliento: '¡Hiciste muy bien las voces de los personajes!',
    },
  ],
  accessControls: [
    {
      id: 'acl_global',
      scopeTipo: 'global',
      scopeId: 'global',
      scopeNombre: 'Toda la Red Oculux',
      habilitado: false,
      horaInicio: '08:00',
      horaFin: '20:30',
      diasPermitidos: [1, 2, 3, 4, 5, 6, 7],
      limiteDiarioMinutos: 60,
      bloquearFueraHorario: false,
      actualizadoPor: 'Sistema',
      fechaActualizacion: '2026-09-01',
    },
  ],
};

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDataDirectory();
    this.data = this.loadData();
  }

  public logApiUsage(entry: Omit<ApiUsageLogEntry, 'id' | 'timestamp'>) {
    if (!this.data.apiUsageLogs) this.data.apiUsageLogs = [];
    const log: ApiUsageLogEntry = {
      id: `api_log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.data.apiUsageLogs.unshift(log);
    if (this.data.apiUsageLogs.length > 200) {
      this.data.apiUsageLogs = this.data.apiUsageLogs.slice(0, 200);
    }
    this.saveData(this.data);
  }

  public getApiUsageSummary() {
    const logs = this.data.apiUsageLogs || [
      {
        id: 'api_log_seed_1',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        endpoint: '/api/eleva/analyze-reading',
        model: 'gemini-4-hydrogen',
        durationMs: 1240,
        tokensPrompt: 450,
        tokensCompletion: 120,
        tokensTotal: 570,
        status: 'success',
        actorEmail: 'jasalvador@lasalle.es',
        actorNombre: 'Juan Salvador',
        colegioNombre: 'CEIP San Isidro',
        institucionNombre: 'Sector Centro',
        aulaNombre: '3º Primaria A',
      },
      {
        id: 'api_log_seed_2',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        endpoint: '/api/pedagogical-advice',
        model: 'gemini-4-hydrogen',
        durationMs: 980,
        tokensPrompt: 620,
        tokensCompletion: 210,
        tokensTotal: 830,
        status: 'success',
        actorEmail: 'jasalvador@lasalle.es',
        actorNombre: 'Juan Salvador',
        colegioNombre: 'CEIP San Isidro',
        institucionNombre: 'Sector Centro',
        aulaNombre: '3º Primaria A',
      },
      {
        id: 'api_log_seed_3',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        endpoint: '/api/generate-master-audio',
        model: 'gemini-3.8-flash-tts',
        durationMs: 1450,
        tokensPrompt: 180,
        tokensCompletion: 340,
        tokensTotal: 520,
        status: 'success',
        actorEmail: 'jasalvador@lasalle.es',
        actorNombre: 'Juan Salvador',
        colegioNombre: 'CEIP San Isidro',
        institucionNombre: 'Sector Centro',
        aulaNombre: '3º Primaria A',
      },
    ];

    const totalRequests = logs.length;
    const totalTokens = logs.reduce((acc, l) => acc + (l.tokensTotal || 0), 0);
    const promptTokens = logs.reduce((acc, l) => acc + (l.tokensPrompt || 0), 0);
    const completionTokens = logs.reduce((acc, l) => acc + (l.tokensCompletion || 0), 0);
    const avgLatencyMs = totalRequests > 0 ? Math.round(logs.reduce((acc, l) => acc + (l.durationMs || 0), 0) / totalRequests) : 0;
    const successCount = logs.filter((l) => l.status === 'success').length;
    const successRatePct = totalRequests > 0 ? Math.round((successCount / totalRequests) * 100) : 100;

    const endpointMap = new Map<string, { endpoint: string; requests: number; tokens: number; avgMs: number; totalMs: number }>();
    for (const l of logs) {
      const cur = endpointMap.get(l.endpoint) || { endpoint: l.endpoint, requests: 0, tokens: 0, avgMs: 0, totalMs: 0 };
      cur.requests += 1;
      cur.tokens += l.tokensTotal || 0;
      cur.totalMs += l.durationMs || 0;
      cur.avgMs = Math.round(cur.totalMs / cur.requests);
      endpointMap.set(l.endpoint, cur);
    }
    const requestsByEndpoint = Array.from(endpointMap.values());

    return {
      totalRequests,
      totalTokens,
      promptTokens,
      completionTokens,
      avgLatencyMs,
      successRatePct,
      requestsByEndpoint,
      recentLogs: logs.slice(0, 50),
    };
  }

  private ensureDataDirectory() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    let loaded: DatabaseSchema;
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.schools && parsed.users) {
          if (!parsed.copilotSessions) parsed.copilotSessions = INITIAL_DATA.copilotSessions;
          loaded = parsed;
        } else {
          loaded = JSON.parse(JSON.stringify(INITIAL_DATA));
        }
      } else {
        loaded = JSON.parse(JSON.stringify(INITIAL_DATA));
      }
    } catch (e) {
      console.warn('Error reading db.json, falling back to initial data:', e);
      loaded = JSON.parse(JSON.stringify(INITIAL_DATA));
    }

    let needsSave = false;

    // Migration 1: Ensure all designated superadmin emails are guaranteed to be SUPERADMIN
    for (const targetEmail of SUPER_ADMIN_EMAILS) {
      const existingSuper = loaded.users.find(
        (u) => u.email && u.email.toLowerCase() === targetEmail.toLowerCase()
      );
      if (!existingSuper) {
        loaded.users.unshift(buildSuperAdminProfile(targetEmail));
        needsSave = true;
      } else {
        if (existingSuper.rol !== 'super_admin' && existingSuper.rol !== 'superadmin') {
          existingSuper.rol = 'super_admin';
          needsSave = true;
        }
        if (existingSuper.activo === false) {
          existingSuper.activo = true;
          needsSave = true;
        }
      }
    }

    // Migration 2: Ensure all students have a valid 4-digit PIN for Copilot Mode
    const defaultPins: Record<string, string> = {
      usr_alum_1: '4812',
      usr_alum_2: '7391',
      usr_alum_3: '3154',
      usr_alum_4: '9028',
      usr_alum_5: '6240',
      usr_alum_b1: '1489',
      usr_alum_b2: '2863',
      usr_alum_b3: '7741',
      usr_alum_b4: '3905',
      usr_alum_6: '5521',
      usr_alum_7: '8834',
      usr_alum_8: '3376',
      usr_alum_9: '9142',
      usr_alum_10: '4560',
      usr_alum_11: '2398',
    };

    for (const u of loaded.users) {
      if (!u.email) {
        u.email = `${u.nombre.toLowerCase().replace(/\s+/g, '')}@educacion.es`;
        needsSave = true;
      }
      if (u.rol === 'alumno' && !u.codigoPin) {
        u.codigoPin = defaultPins[u.id] || String(Math.floor(1000 + Math.random() * 9000));
        needsSave = true;
      }
    }

    // Migration 3: Ensure all schools have anoAcademicoActivo 2026/2027 and calendarioTrimestres
    for (const s of loaded.schools) {
      if (!s.anoAcademicoActivo) {
        s.anoAcademicoActivo = '2026/2027';
        needsSave = true;
      }
      if (!s.calendarioTrimestres) {
        s.calendarioTrimestres = { ...DEFAULT_CALENDARIO_2026_2027 };
        needsSave = true;
      }
    }

    // Migration 4: Ensure all classrooms have anoAcademico 2026/2027
    for (const c of loaded.classrooms) {
      if (!c.anoAcademico || c.anoAcademico === '2025/2026') {
        c.anoAcademico = '2026/2027';
        needsSave = true;
      }
    }

    // Migration 5: Backfill enriched telemetry fields (desgloseComprension, tiemposReaccionMs) on seeded demo progress records
    loaded.progress = loaded.progress || [];
    for (const seedProg of INITIAL_DATA.progress) {
      const existingProg = loaded.progress.find((p) => p.id === seedProg.id);
      if (!existingProg) {
        loaded.progress.push(JSON.parse(JSON.stringify(seedProg)));
        needsSave = true;
      } else {
        if (!existingProg.desgloseComprension && seedProg.desgloseComprension) {
          existingProg.desgloseComprension = seedProg.desgloseComprension;
          needsSave = true;
        }
        if ((!existingProg.tiemposReaccionMs || existingProg.tiemposReaccionMs.length === 0) && seedProg.tiemposReaccionMs) {
          existingProg.tiemposReaccionMs = seedProg.tiemposReaccionMs;
          needsSave = true;
        }
      }
    }

    // Migration 6: Ensure accessControls exists and backfill colegioId/aulaId/fechaHora on progress logs
    if (!loaded.accessControls || loaded.accessControls.length === 0) {
      loaded.accessControls = JSON.parse(JSON.stringify(INITIAL_DATA.accessControls || []));
      needsSave = true;
    }

    const defaultHours = ['09:15:00', '10:20:00', '11:30:00', '12:15:00', '16:25:00', '17:40:00'];
    loaded.progress.forEach((p, idx) => {
      const student = loaded.users.find((u) => u.id === p.alumnoId);
      if (!p.colegioId && student?.colegioId) {
        p.colegioId = student.colegioId;
        needsSave = true;
      }
      if (!p.aulaId && student?.aulaId) {
        p.aulaId = student.aulaId;
        needsSave = true;
      }
      if (!p.fechaHora) {
        const baseDate = p.fecha || '2026-03-10';
        const hourStr = defaultHours[idx % defaultHours.length];
        p.fechaHora = `${baseDate}T${hourStr}.000Z`;
        needsSave = true;
      }
    });

    // Migration 7: Ensure all schools and classrooms have normalized accesoModulos
    for (const s of loaded.schools) {
      if (!s.accesoModulos) {
        s.accesoModulos = normalizeSchoolModuleAccess();
        needsSave = true;
      }
    }
    for (const c of loaded.classrooms) {
      if (!c.accesoModulos) {
        c.accesoModulos = normalizeClassroomModuleAccess();
        needsSave = true;
      }
    }

    // Migration 8: Ensure institutions exist and schools/responsables are linked
    const institutionsList: Institucion[] =
      Array.isArray(loaded.institutions) && loaded.institutions.length > 0
        ? loaded.institutions
        : JSON.parse(JSON.stringify(INITIAL_DATA.institutions || []));
    if (!Array.isArray(loaded.institutions) || loaded.institutions.length === 0) {
      loaded.institutions = institutionsList;
      needsSave = true;
    }
    for (const s of loaded.schools) {
      const redName = (s.redInstitucion || '').trim();
      if (redName) {
        let inst = institutionsList.find(
          (i) =>
            (s.institucionId && i.id === s.institucionId) ||
            i.nombre.toLowerCase() === redName.toLowerCase()
        );
        if (!inst) {
          inst = {
            id: `inst_${redName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
            nombre: redName,
            localidad: s.localidad || '',
            responsableId: s.responsableId,
            fechaCreacion: s.fechaCreacion || new Date().toISOString().split('T')[0],
            activo: true,
          };
          institutionsList.push(inst);
          needsSave = true;
        }
        if (s.institucionId !== inst.id) {
          s.institucionId = inst.id;
          needsSave = true;
        }
      }
    }
    for (const u of loaded.users) {
      if (u.rol === 'responsable_institucion' && !u.institucionId) {
        const matchedInst =
          institutionsList.find((i) => i.responsableId === u.id) ||
          institutionsList.find((i) => i.nombre === 'Sector Bilbao') ||
          institutionsList[0];
        if (matchedInst) {
          u.institucionId = matchedInst.id;
          needsSave = true;
        }
      }
    }

    // Migration 9: Normalize customActivities multilingual fields & ensure activityPatches exists
    if (!loaded.activityPatches || typeof loaded.activityPatches !== 'object') {
      loaded.activityPatches = {};
      needsSave = true;
    }
    if (Array.isArray(loaded.customActivities)) {
      loaded.customActivities = loaded.customActivities.map((item) => {
        const normalized = normalizeCustomActivityRecord(item);
        if (
          !item.referenceLanguage ||
          !item.scope ||
          !Array.isArray(item.enabledLanguages) ||
          !item.translationStatus
        ) {
          needsSave = true;
        }
        return normalized;
      });
    }

    if (needsSave || !fs.existsSync(DB_FILE)) {
      this.saveData(loaded);
    }
    return loaded;
  }

  private saveData(data: DatabaseSchema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error writing db.json:', e);
    }
  }

  public getInstitutions(): Institucion[] {
    return this.data.institutions || [];
  }

  public getInstitution(idOrName: string): Institucion | undefined {
    if (!idOrName) return undefined;
    const clean = idOrName.trim().toLowerCase();
    return (this.data.institutions || []).find(
      (i) => i.id.toLowerCase() === clean || i.nombre.toLowerCase() === clean
    );
  }

  public getInstitutionByName(nombre: string): Institucion | undefined {
    if (!nombre) return undefined;
    const clean = nombre.trim().toLowerCase();
    return (this.data.institutions || []).find((i) => i.nombre.trim().toLowerCase() === clean);
  }

  public createInstitution(inst: Partial<Institucion>): Institucion {
    this.data.institutions = this.data.institutions || [];
    const newInst: Institucion = {
      id: inst.id || `inst_${Date.now()}`,
      nombre: (inst.nombre || 'Nueva Institución').trim(),
      codigo: inst.codigo?.trim() || `INST-${String(Date.now()).slice(-4)}`,
      localidad: inst.localidad?.trim() || '',
      responsableId: inst.responsableId || undefined,
      fechaCreacion: new Date().toISOString().split('T')[0],
      activo: inst.activo !== false,
    };
    this.data.institutions.push(newInst);

    if (newInst.responsableId) {
      const respUser = this.getUserById(newInst.responsableId);
      if (respUser && respUser.rol === 'responsable_institucion') {
        respUser.institucionId = newInst.id;
      }
    }

    this.saveData(this.data);
    return newInst;
  }

  public updateInstitution(id: string, patch: Partial<Institucion>): Institucion | null {
    const inst = (this.data.institutions || []).find((i) => i.id === id);
    if (!inst) return null;

    const oldNombre = inst.nombre;
    if (patch.nombre !== undefined && patch.nombre.trim()) {
      inst.nombre = patch.nombre.trim();
      for (const s of this.data.schools || []) {
        if (s.institucionId === inst.id || s.redInstitucion === oldNombre) {
          s.institucionId = inst.id;
          s.redInstitucion = inst.nombre;
        }
      }
    }
    if (patch.codigo !== undefined) {
      inst.codigo = patch.codigo.trim();
    }
    if (patch.localidad !== undefined) {
      inst.localidad = patch.localidad.trim();
    }
    if (patch.responsableId !== undefined) {
      inst.responsableId = patch.responsableId || undefined;
      if (inst.responsableId) {
        const respUser = this.getUserById(inst.responsableId);
        if (respUser && respUser.rol === 'responsable_institucion') {
          respUser.institucionId = inst.id;
        }
      }
    }
    if (patch.activo !== undefined) {
      inst.activo = patch.activo;
    }

    this.saveData(this.data);
    return inst;
  }

  public getSchools(): Colegio[] {
    return this.data.schools || [];
  }

  public getSchool(id: string): Colegio | undefined {
    return (this.data.schools || []).find((s) => s.id === id);
  }

  public createSchool(school: Partial<Colegio>): Colegio {
    this.data.institutions = this.data.institutions || [];
    let resolvedInst: Institucion | undefined =
      (school.institucionId && this.getInstitution(school.institucionId)) ||
      (school.redInstitucion && this.getInstitutionByName(school.redInstitucion)) ||
      undefined;

    if (!resolvedInst && school.redInstitucion && school.redInstitucion.trim()) {
      resolvedInst = {
        id: `inst_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        nombre: school.redInstitucion.trim(),
        localidad: school.localidad?.trim() || '',
        responsableId: school.responsableId,
        fechaCreacion: new Date().toISOString().split('T')[0],
        activo: true,
      };
      this.data.institutions.push(resolvedInst);
    }

    const newSchool: Colegio = {
      id: `col_${Date.now()}`,
      nombre: school.nombre || 'Nuevo Colegio',
      codigoCentro: school.codigoCentro || `CENTRO-${Date.now()}`,
      localidad: school.localidad || 'Localidad',
      provincia: school.provincia || 'Provincia',
      institucionId: resolvedInst?.id || school.institucionId,
      redInstitucion: resolvedInst?.nombre || school.redInstitucion || 'Sector Bilbao',
      etapas: school.etapas || ['Educación Primaria'],
      coordinadorEtapaId: school.coordinadorEtapaId,
      responsableId: school.responsableId || resolvedInst?.responsableId,
      fechaCreacion: new Date().toISOString().split('T')[0],
      activo: true,
      anoAcademicoActivo: school.anoAcademicoActivo || '2026/2027',
      calendarioTrimestres: school.calendarioTrimestres || { ...DEFAULT_CALENDARIO_2026_2027 },
      accesoModulos: normalizeSchoolModuleAccess(school.accesoModulos),
    };
    this.data.schools.push(newSchool);
    this.saveData(this.data);
    return newSchool;
  }

  public updateSchool(id: string, patch: Partial<Colegio>): Colegio | null {
    const school = this.getSchool(id);
    if (!school) return null;
    if (patch.nombre !== undefined) school.nombre = patch.nombre.trim();
    if (patch.codigoCentro !== undefined) school.codigoCentro = patch.codigoCentro.trim();
    if (patch.localidad !== undefined) school.localidad = patch.localidad.trim();
    if (patch.provincia !== undefined) school.provincia = patch.provincia.trim();
    if (patch.etapas !== undefined) school.etapas = patch.etapas;
    this.saveData(this.data);
    return school;
  }

  public deleteSchool(id: string): boolean {
    const idx = (this.data.schools || []).findIndex((s) => s.id === id);
    if (idx === -1) return false;
    this.data.schools.splice(idx, 1);
    this.data.classrooms = (this.data.classrooms || []).filter((c) => c.colegioId !== id);
    this.saveData(this.data);
    return true;
  }

  public updateSchoolCalendar(colegioId: string, calendario: CalendarioTrimestres): Colegio | null {
    const school = this.getSchool(colegioId);
    if (!school) return null;
    school.calendarioTrimestres = calendario;
    if (calendario.anoAcademico) {
      school.anoAcademicoActivo = calendario.anoAcademico;
    }
    this.saveData(this.data);
    return school;
  }

  public updateSchoolModuleAccess(
    colegioId: string,
    patch: {
      accesoTodosModulos?: boolean;
      modulosHabilitados?: ModuloAlumnoId[];
      cursosHabilitados?: string[];
      cursosConfig?: Record<string, CursoModuloAccesoConfig>;
      actualizadoPor?: string;
    },
    options: { allowSchoolWideChange: boolean; allowCourseChange: boolean }
  ): Colegio | null {
    const school = this.getSchool(colegioId);
    if (!school) return null;

    const current = normalizeSchoolModuleAccess(school.accesoModulos);
    const next: ColegioAccesoModulos = {
      ...current,
      cursosConfig: { ...(current.cursosConfig || {}) },
    };

    if (options.allowSchoolWideChange) {
      if (typeof patch.accesoTodosModulos === 'boolean') {
        next.accesoTodosModulos = patch.accesoTodosModulos;
      }
      if (patch.modulosHabilitados !== undefined) {
        next.modulosHabilitados = sanitizeModuleIds(patch.modulosHabilitados);
      }
    }

    if (options.allowCourseChange) {
      if (patch.cursosHabilitados !== undefined) {
        const cleanCourses = sanitizeCourseIds(patch.cursosHabilitados);
        for (const c of CURSOS_PRIMARIA) {
          const prevCfg = next.cursosConfig?.[c] || {
            habilitado: true,
            accesoTodosModulos: true,
            modulosHabilitados: [],
          };
          next.cursosConfig![c] = {
            ...prevCfg,
            habilitado: cleanCourses.includes(c),
          };
        }
      }
      if (patch.cursosConfig && typeof patch.cursosConfig === 'object') {
        for (const c of CURSOS_PRIMARIA) {
          const incoming = patch.cursosConfig[c];
          if (!incoming) continue;
          const prevCfg = next.cursosConfig?.[c] || {
            habilitado: true,
            accesoTodosModulos: true,
            modulosHabilitados: [],
          };
          next.cursosConfig![c] = {
            habilitado:
              typeof incoming.habilitado === 'boolean' ? incoming.habilitado : prevCfg.habilitado,
            accesoTodosModulos:
              typeof incoming.accesoTodosModulos === 'boolean'
                ? incoming.accesoTodosModulos
                : prevCfg.accesoTodosModulos !== false,
            modulosHabilitados:
              incoming.modulosHabilitados !== undefined
                ? sanitizeModuleIds(incoming.modulosHabilitados)
                : prevCfg.modulosHabilitados || [],
          };
        }
      }
    }

    next.actualizadoPor = patch.actualizadoPor || current.actualizadoPor;
    next.fechaActualizacion = new Date().toISOString().split('T')[0];

    school.accesoModulos = normalizeSchoolModuleAccess(next);
    this.saveData(this.data);
    return school;
  }

  public updateClassroomModuleAccess(
    aulaId: string,
    patch: {
      accesoTodosModulosPermitidos?: boolean;
      modulosHabilitados?: ModuloAlumnoId[];
      actualizadoPor?: string;
    }
  ): Aula | null {
    const aula = this.getClassroom(aulaId);
    if (!aula) return null;

    const current = normalizeClassroomModuleAccess(aula.accesoModulos);
    const next: AulaAccesoModulos = {
      accesoTodosModulosPermitidos:
        typeof patch.accesoTodosModulosPermitidos === 'boolean'
          ? patch.accesoTodosModulosPermitidos
          : current.accesoTodosModulosPermitidos,
      modulosHabilitados:
        patch.modulosHabilitados !== undefined
          ? sanitizeModuleIds(patch.modulosHabilitados)
          : current.modulosHabilitados,
      actualizadoPor: patch.actualizadoPor || current.actualizadoPor,
      fechaActualizacion: new Date().toISOString().split('T')[0],
    };

    aula.accesoModulos = normalizeClassroomModuleAccess(next);
    this.saveData(this.data);
    return aula;
  }

  public getResolvedStudentModules(user: Usuario): ModuloAlumnoId[] {
    return resolveAllowedModulesForStudent(
      user,
      this.data.schools || [],
      this.data.classrooms || []
    );
  }

  public getClassrooms(colegioId?: string): Aula[] {
    let list = this.data.classrooms || [];
    if (colegioId) {
      list = list.filter((c) => c.colegioId === colegioId);
    }
    return list;
  }

  public createClassroom(classroom: Partial<Aula>): Aula {
    const newAula: Aula = {
      id: `aula_${Date.now()}`,
      colegioId: classroom.colegioId || 'col_1',
      nombre: classroom.nombre || 'Nueva Aula',
      curso: classroom.curso || '2º Primaria',
      letra: classroom.letra || 'A',
      profesorId: classroom.profesorId,
      tutorNombre: classroom.tutorNombre || 'Tutor Docente',
      anoAcademico: classroom.anoAcademico || '2026/2027',
      alumnosIds: classroom.alumnosIds || [],
      accesoModulos: normalizeClassroomModuleAccess(classroom.accesoModulos),
    };
    this.data.classrooms.push(newAula);
    this.saveData(this.data);
    return newAula;
  }

  public updateClassroom(id: string, patch: Partial<Aula>): Aula | null {
    const aula = this.getClassroom(id);
    if (!aula) return null;
    if (patch.nombre !== undefined) aula.nombre = patch.nombre.trim();
    if (patch.curso !== undefined) aula.curso = patch.curso;
    if (patch.letra !== undefined) aula.letra = patch.letra;
    if (patch.anoAcademico !== undefined) aula.anoAcademico = patch.anoAcademico;
    this.saveData(this.data);
    return aula;
  }

  public deleteClassroom(id: string): boolean {
    const idx = (this.data.classrooms || []).findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.data.classrooms.splice(idx, 1);
    for (const u of this.data.users || []) {
      if (u.aulaId === id) {
        u.aulaId = undefined;
      }
    }
    this.saveData(this.data);
    return true;
  }

  public getClassroom(aulaId: string): Aula | undefined {
    return (this.data.classrooms || []).find((c) => c.id === aulaId);
  }

  public assignTeacherToClassroom(aulaId: string, profesorId: string, tutorNombre?: string): Aula | null {
    const aula = this.getClassroom(aulaId);
    if (!aula) return null;
    aula.profesorId = profesorId;
    if (tutorNombre) {
      aula.tutorNombre = tutorNombre;
    } else {
      const teacher = (this.data.users || []).find((u) => u.id === profesorId);
      aula.tutorNombre = teacher ? `${teacher.nombre} ${teacher.apellidos || ''}`.trim() : 'Tutor Docente';
    }
    this.saveData(this.data);
    return aula;
  }

  // Bolsa de alumnos sin clase asignada para un curso y colegio determinado
  public getUnassignedStudents(colegioId: string, curso: string): Usuario[] {
    return (this.data.users || []).filter(
      (u) =>
        u.rol === 'alumno' &&
        u.activo !== false &&
        u.colegioId === colegioId &&
        u.curso === curso &&
        (!u.aulaId || u.aulaId === '')
    );
  }

  // Asignar alumnos seleccionados a un aula concreta (desaparecen de la bolsa de disponibles)
  public assignStudentsToClassroom(aulaId: string, studentIds: string[]): { success: boolean; aula: Aula; assignedCount: number } {
    const aula = this.getClassroom(aulaId);
    if (!aula) throw new Error('Aula no encontrada');

    aula.alumnosIds = aula.alumnosIds || [];
    let assignedCount = 0;

    for (const sid of studentIds) {
      const student = (this.data.users || []).find((u) => u.id === sid);
      if (student) {
        student.aulaId = aulaId;
        if (!aula.alumnosIds.includes(sid)) {
          aula.alumnosIds.push(sid);
        }
        assignedCount++;
      }
    }

    this.saveData(this.data);
    return { success: true, aula, assignedCount };
  }

  // Quitar alumno de un aula y devolverlo a la bolsa sin clase
  public removeStudentFromClassroom(aulaId: string, studentId: string): { success: boolean; aula: Aula } {
    const aula = this.getClassroom(aulaId);
    if (!aula) throw new Error('Aula no encontrada');

    aula.alumnosIds = (aula.alumnosIds || []).filter((id) => id !== studentId);
    const student = (this.data.users || []).find((u) => u.id === studentId);
    if (student && student.aulaId === aulaId) {
      student.aulaId = undefined;
    }

    this.saveData(this.data);
    return { success: true, aula };
  }

  // Promoción automática al curso siguiente para todos los alumnos del colegio
  public promoteStudentsToNextAcademicYear(
    colegioId: string,
    targetAcademicYear: string
  ): { success: boolean; promotedCount: number; newAcademicYear: string; message: string } {
    const school = this.getSchool(colegioId);
    if (!school) throw new Error('Colegio no encontrado');

    const newYear = targetAcademicYear || '2027/2028';
    school.anoAcademicoActivo = newYear;
    school.calendarioTrimestres = createDefaultCalendarForYear(newYear);

    const schoolStudents = (this.data.users || []).filter(
      (u) => u.rol === 'alumno' && u.colegioId === colegioId
    );

    let promotedCount = 0;
    for (const std of schoolStudents) {
      const cursoAnterior = std.curso || '1º Primaria';
      const cursoSiguiente = COURSE_PROGRESSION[cursoAnterior] || 'Graduado Primaria';

      std.cursoAnterior = cursoAnterior;
      std.curso = cursoSiguiente;
      std.cursoMisionesAsignado = cursoSiguiente;
      std.aulaId = undefined; // Pasan a la bolsa sin aula asignada
      std.repetidor = false;
      std.anoAcademico = newYear;
      promotedCount++;
    }

    // Actualizar las aulas del colegio para el nuevo curso escolar y vaciar las listas de alumnos asignados
    const schoolClassrooms = this.getClassrooms(colegioId);
    for (const cls of schoolClassrooms) {
      cls.anoAcademico = newYear;
      cls.alumnosIds = [];
    }

    this.saveData(this.data);
    return {
      success: true,
      promotedCount,
      newAcademicYear: newYear,
      message: `Se han promocionado con éxito ${promotedCount} alumnos al nuevo curso escolar ${newYear}. Ahora los tutores pueden asignar los alumnos a sus aulas.`,
    };
  }

  // Obtener candidatos repetidores para un aula (alumnos sin aula en el curso inmediatamente superior)
  public getRepeaterCandidates(aulaId: string): { success: boolean; candidates: Usuario[]; nextCourse: string } {
    const aula = this.getClassroom(aulaId);
    if (!aula) throw new Error('Aula no encontrada');

    const nextCourse = COURSE_PROGRESSION[aula.curso] || '';
    if (!nextCourse || nextCourse === 'Graduado Primaria') {
      return { success: true, candidates: [], nextCourse: '' };
    }

    const candidates = (this.data.users || []).filter(
      (u) =>
        u.rol === 'alumno' &&
        u.activo !== false &&
        u.colegioId === aula.colegioId &&
        u.curso === nextCourse &&
        (!u.aulaId || u.aulaId === '')
    );

    return { success: true, candidates, nextCourse };
  }

  // Tutor recupera alumno repetidor desde el curso superior para su clase
  public recoverRepeatingStudent(studentId: string, targetAulaId: string): { success: boolean; student: Usuario; aula: Aula } {
    const aula = this.getClassroom(targetAulaId);
    if (!aula) throw new Error('Aula destino no encontrada');

    const student = (this.data.users || []).find((u) => u.id === studentId);
    if (!student) throw new Error('Alumno no encontrado');

    student.cursoAnterior = student.curso;
    student.curso = aula.curso;
    student.cursoMisionesAsignado = aula.curso;
    student.aulaId = aula.id;
    student.repetidor = true;

    aula.alumnosIds = aula.alumnosIds || [];
    if (!aula.alumnosIds.includes(student.id)) {
      aula.alumnosIds.push(student.id);
    }

    this.saveData(this.data);
    return { success: true, student, aula };
  }

  public getClassroomActivitySettings(aulaId: string, modulo: string): { modo: 'adaptativo' | 'manual'; misionesDesbloqueadas: number[] } {
    const aula = this.getClassroom(aulaId);
    if (aula?.configuracionActividades && aula.configuracionActividades[modulo]) {
      return aula.configuracionActividades[modulo];
    }
    return {
      modo: 'adaptativo',
      misionesDesbloqueadas: [1, 2],
    };
  }

  public updateClassroomActivitySettings(
    aulaId: string,
    modulo: string,
    settings: { modo: 'adaptativo' | 'manual'; misionesDesbloqueadas: number[] }
  ): Aula | null {
    const aula = this.getClassroom(aulaId);
    if (!aula) return null;
    if (!aula.configuracionActividades) {
      aula.configuracionActividades = {};
    }
    aula.configuracionActividades[modulo] = {
      modo: settings.modo || 'adaptativo',
      misionesDesbloqueadas: Array.isArray(settings.misionesDesbloqueadas) ? settings.misionesDesbloqueadas : [1],
    };
    this.saveData(this.data);
    return aula;
  }

  public getClassroomStudentsTracking(aulaId: string) {
    const aula = this.getClassroom(aulaId);
    const students = (this.data.users || []).filter(
      (u) => u.rol === 'alumno' && (u.aulaId === aulaId || aula?.alumnosIds?.includes(u.id))
    );
    const progressList = this.data.progress || [];

    const studentsData = students.map((std) => {
      const studentLogs = progressList.filter((p) => p.alumnoId === std.id);
      const totalSesiones = studentLogs.length;
      const totalFallos = studentLogs.reduce((acc, p) => acc + (p.totalFallos || 0), 0);
      const puntosRestados = studentLogs.reduce((acc, p) => acc + (p.puntosRestadosPorFallos || 0), 0);

      const compLogs = studentLogs.filter((p) => p.puntuacionComprension !== undefined && p.puntuacionComprension > 0);
      const mediaComprension = compLogs.length > 0
        ? Math.round(compLogs.reduce((acc, p) => acc + (p.puntuacionComprension || 0), 0) / compLogs.length)
        : 82;

      const oralLogs = studentLogs.filter((p) => p.pcpm !== undefined && p.pcpm > 0);
      const mediaPCPM = oralLogs.length > 0
        ? Math.round(oralLogs.reduce((acc, p) => acc + (p.pcpm || 0), 0) / oralLogs.length)
        : 72;

      const uniqueMisiones = new Set(studentLogs.map((p) => p.tituloActividad));
      const misionesSuperadasCount = uniqueMisiones.size;

      // Extract recent failures for diagnostics
      const fallosDetallados = studentLogs
        .flatMap((p) => p.detalleFallos || [])
        .slice(-5);

      return {
        id: std.id,
        nombre: `${std.nombre} ${std.apellidos || ''}`.trim(),
        avatar: std.avatar,
        curso: std.curso,
        totalSesiones,
        misionesSuperadasCount,
        mediaComprension,
        mediaPCPM,
        totalFallos,
        puntosRestadosPorFallos: puntosRestados,
        fallosRecientes: fallosDetallados,
      };
    });

    const totalEstudiantes = studentsData.length || 1;
    const mediaClaseComprension = Math.round(
      studentsData.reduce((acc, s) => acc + s.mediaComprension, 0) / totalEstudiantes
    );
    const mediaClasePCPM = Math.round(
      studentsData.reduce((acc, s) => acc + s.mediaPCPM, 0) / totalEstudiantes
    );
    const totalFallosClase = studentsData.reduce((acc, s) => acc + s.totalFallos, 0);
    const mediaFallosPorAlumno = Math.round((totalFallosClase / totalEstudiantes) * 10) / 10;
    const mediaMisionesSuperadas = Math.round(
      (studentsData.reduce((acc, s) => acc + s.misionesSuperadasCount, 0) / totalEstudiantes) * 10
    ) / 10;

    return {
      aula,
      totalAlumnos: students.length,
      alumnos: studentsData,
      mediasClase: {
        comprensionMedia: mediaClaseComprension,
        velocidadMediaPCPM: mediaClasePCPM,
        mediaFallosPorAlumno,
        totalFallosClase,
        mediaMisionesSuperadas,
      },
    };
  }

  public getUsers(filter?: { rol?: RolUsuario; colegioId?: string; aulaId?: string; curso?: string }): Usuario[] {
    let list = this.data.users || [];
    if (filter?.rol) list = list.filter((u) => u.rol === filter.rol);
    if (filter?.colegioId) list = list.filter((u) => u.colegioId === filter.colegioId);
    if (filter?.aulaId) list = list.filter((u) => u.aulaId === filter.aulaId);
    if (filter?.curso) list = list.filter((u) => u.curso === filter.curso);
    return list;
  }

  public getUserByEmail(email: string): Usuario | undefined {
    if (!email) return undefined;
    const clean = email.trim().toLowerCase();
    return (this.data.users || []).find((u) => u.email && u.email.trim().toLowerCase() === clean);
  }

  public verifyCopilotPin(studentId: string, pin: string): { success: boolean; student?: Usuario; message?: string } {
    const student = (this.data.users || []).find((u) => u.id === studentId);
    if (!student) {
      return { success: false, message: 'Alumno no encontrado en el sistema.' };
    }
    const cleanPin = (pin || '').trim();
    const expectedPin = (student.codigoPin || '1234').trim();
    if (cleanPin === expectedPin) {
      return { success: true, student };
    }
    return { success: false, message: 'El PIN de 4 cifras introducido no coincide con el del compañero.' };
  }

  public updateUserPin(userId: string, pin: string): Usuario | null {
    const user = (this.data.users || []).find((u) => u.id === userId);
    if (!user) return null;
    user.codigoPin = (pin || '').trim() || String(Math.floor(1000 + Math.random() * 9000));
    this.saveData(this.data);
    return user;
  }

  public createUser(user: Partial<Usuario>): Usuario {
    const isAlumno = (user.rol || 'alumno') === 'alumno';
    const cleanPin = user.codigoPin?.trim() || (isAlumno ? String(Math.floor(1000 + Math.random() * 9000)) : undefined);
    const cleanLanguages = Array.isArray(user.assignedLanguages)
      ? Array.from(
          new Set(
            user.assignedLanguages.filter((l): l is SupportedLang => SUPPORTED_LANGS.includes(l as SupportedLang))
          )
        )
      : undefined;
    const newUser: Usuario = {
      id: user.id || `usr_${Date.now()}`,
      nombre: user.nombre || 'Usuario',
      apellidos: user.apellidos || '',
      email: user.email || `${user.nombre?.toLowerCase().replace(/\s+/g, '') || 'usuario'}@escuela.es`,
      rol: user.rol || 'alumno',
      assignedLanguages: user.rol === 'translator' ? cleanLanguages || [] : cleanLanguages,
      codigoPin: cleanPin,
      institucionId: user.institucionId,
      colegioId: user.colegioId,
      aulaId: user.aulaId,
      curso: isAlumno ? user.curso || '2º Primaria' : user.curso,
      cursoMisionesAsignado: isAlumno ? user.cursoMisionesAsignado || user.curso || '2º Primaria' : user.cursoMisionesAsignado,
      tiempoTotalPracticaSegundos: 0,
      tiempoLecturaPilotoSegundos: 0,
      tiempoEscuchaCopilotoSegundos: 0,
      puntosCooperacion: 0,
      esColaborador: user.esColaborador,
      permitirProponerMejoras: user.permitirProponerMejoras,
      activo: user.activo !== false,
      fechaCreacion: new Date().toISOString().split('T')[0],
    };
    this.data.users.push(newUser);

    if (newUser.rol === 'alumno' && newUser.aulaId) {
      const cls = this.data.classrooms.find((c) => c.id === newUser.aulaId);
      if (cls) {
        cls.alumnosIds = cls.alumnosIds || [];
        if (!cls.alumnosIds.includes(newUser.id)) {
          cls.alumnosIds.push(newUser.id);
        }
      }
    }

    this.saveData(this.data);
    return newUser;
  }

  public getUserById(userId: string): Usuario | undefined {
    if (!userId) return undefined;
    return (this.data.users || []).find((u) => u.id === userId);
  }

  public updateUser(
    userId: string,
    patch: {
      nombre?: string;
      apellidos?: string;
      email?: string;
      rol?: RolUsuario;
      assignedLanguages?: SupportedLang[];
      codigoPin?: string;
      curso?: string;
      institucionId?: string;
      colegioId?: string;
      aulaId?: string | null;
      aulaPredeterminadaId?: string;
      repetidor?: boolean;
      activo?: boolean;
      esColaborador?: boolean;
      permitirProponerMejoras?: boolean;
    }
  ): Usuario | null {
    const user = this.getUserById(userId);
    if (!user) return null;

    if (patch.aulaPredeterminadaId !== undefined) {
      (user as any).aulaPredeterminadaId = patch.aulaPredeterminadaId ? patch.aulaPredeterminadaId.trim() : undefined;
    }

    if (patch.nombre !== undefined) {
      user.nombre = patch.nombre.trim();
    }
    if (patch.apellidos !== undefined) {
      user.apellidos = patch.apellidos.trim();
    }
    if (patch.email !== undefined) {
      user.email = patch.email.trim().toLowerCase();
    }
    if (patch.codigoPin !== undefined) {
      user.codigoPin = patch.codigoPin.trim();
    }
    if (patch.curso !== undefined) {
      const previousCourse = user.curso;
      user.curso = patch.curso;
      if (!user.cursoMisionesAsignado || user.cursoMisionesAsignado === previousCourse) {
        user.cursoMisionesAsignado = patch.curso;
      }
    }
    if (patch.institucionId !== undefined) {
      user.institucionId = patch.institucionId || undefined;
    }
    if (patch.colegioId !== undefined) {
      user.colegioId = patch.colegioId || undefined;
    }
    if (patch.aulaId !== undefined) {
      const nextAulaId = patch.aulaId ? patch.aulaId.trim() : '';
      if (user.rol === 'alumno') {
        // Remove from all classrooms first to prevent stale memberships
        for (const cls of this.data.classrooms || []) {
          if (Array.isArray(cls.alumnosIds) && cls.alumnosIds.includes(user.id)) {
            cls.alumnosIds = cls.alumnosIds.filter((id) => id !== user.id);
          }
        }
        if (nextAulaId) {
          const targetCls = this.getClassroom(nextAulaId);
          if (targetCls) {
            user.aulaId = targetCls.id;
            if (!patch.colegioId && targetCls.colegioId) {
              user.colegioId = targetCls.colegioId;
            }
            targetCls.alumnosIds = targetCls.alumnosIds || [];
            if (!targetCls.alumnosIds.includes(user.id)) {
              targetCls.alumnosIds.push(user.id);
            }
          }
        } else {
          user.aulaId = undefined;
        }
      } else {
        user.aulaId = nextAulaId || undefined;
      }
    }
    if (patch.repetidor !== undefined) {
      user.repetidor = patch.repetidor;
    }
    if (patch.activo !== undefined) {
      user.activo = patch.activo;
    }
    if (patch.esColaborador !== undefined) {
      user.esColaborador = patch.esColaborador;
    }
    if (patch.permitirProponerMejoras !== undefined) {
      user.permitirProponerMejoras = patch.permitirProponerMejoras;
    }
    if (patch.rol !== undefined) {
      user.rol = patch.rol;
    }
    if (patch.assignedLanguages !== undefined) {
      user.assignedLanguages = Array.from(
        new Set(
          patch.assignedLanguages.filter((l): l is SupportedLang => SUPPORTED_LANGS.includes(l))
        )
      );
    }

    if (user.rol === 'profesor' && (patch.nombre !== undefined || patch.apellidos !== undefined)) {
      const fullTutorName = `${user.nombre} ${user.apellidos || ''}`.trim();
      for (const cls of this.data.classrooms || []) {
        if (cls.profesorId === user.id) {
          cls.tutorNombre = fullTutorName;
        }
      }
    }

    this.saveData(this.data);
    return user;
  }

  public deleteUser(userId: string): boolean {
    const idx = (this.data.users || []).findIndex((u) => u.id === userId);
    if (idx === -1) return false;

    this.data.users.splice(idx, 1);

    for (const cls of this.data.classrooms || []) {
      if (Array.isArray(cls.alumnosIds)) {
        cls.alumnosIds = cls.alumnosIds.filter((id) => id !== userId);
      }
      if (cls.profesorId === userId) {
        cls.profesorId = undefined;
        cls.tutorNombre = 'Sin tutor asignado';
      }
    }

    for (const s of this.data.schools || []) {
      if (s.coordinadorEtapaId === userId) {
        s.coordinadorEtapaId = undefined;
      }
      if (s.responsableId === userId) {
        s.responsableId = undefined;
      }
    }

    for (const inst of this.data.institutions || []) {
      if (inst.responsableId === userId) {
        inst.responsableId = undefined;
      }
    }

    if (Array.isArray(this.data.alerts)) {
      this.data.alerts = this.data.alerts.filter((a) => a.alumnoId !== userId);
    }

    this.saveData(this.data);
    return true;
  }

  public bulkCreateUsers(users: Partial<Usuario>[]): { count: number; created: Usuario[] } {
    const created: Usuario[] = [];
    for (const u of users) {
      const newUser = this.createUser(u);
      created.push(newUser);
    }
    return { count: created.length, created };
  }

  public getProgress(filter?: { alumnoId?: string; curso?: string }): RegistroProgresoAlumno[] {
    let list = this.data.progress || [];
    if (filter?.alumnoId) list = list.filter((p) => p.alumnoId === filter.alumnoId);
    if (filter?.curso) list = list.filter((p) => p.curso === filter.curso);
    return [...list].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  public addProgress(progress: Partial<RegistroProgresoAlumno>): RegistroProgresoAlumno {
    const nowIso = new Date().toISOString();
    const resolvedUser = this.data.users.find((u) => u.id === progress.alumnoId);
    const newProg: RegistroProgresoAlumno = {
      id: `prog_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      alumnoId: progress.alumnoId || 'usr_alum_1',
      alumnoNombre: progress.alumnoNombre || 'Alumno',
      curso: progress.curso || resolvedUser?.curso || '2º Primaria',
      colegioId: progress.colegioId || resolvedUser?.colegioId,
      aulaId: progress.aulaId || resolvedUser?.aulaId,
      fecha: progress.fecha || nowIso.split('T')[0],
      fechaHora: progress.fechaHora || nowIso,
      tipoSesion: progress.tipoSesion || 'lectura_adaptativa',
      tituloActividad: progress.tituloActividad || 'Sesión de lectura',
      pcpm: progress.pcpm,
      ppm: progress.ppm,
      ppmSilenciosa: progress.ppmSilenciosa,
      precisionLectura: progress.precisionLectura,
      puntuacionComprension: progress.puntuacionComprension,
      eficaciaLectora: progress.eficaciaLectora,
      preguntasAcertadas: progress.preguntasAcertadas,
      preguntasTotales: progress.preguntasTotales || 6,
      desgloseComprension: progress.desgloseComprension,
      totalFallos: progress.totalFallos !== undefined ? progress.totalFallos : 0,
      puntosRestadosPorFallos: progress.puntosRestadosPorFallos !== undefined ? progress.puntosRestadosPorFallos : 0,
      scoreFinal: progress.scoreFinal,
      detalleFallos: progress.detalleFallos || [],
      puntuacionSemantica: progress.puntuacionSemantica,
      puntuacionAgilidadOcular: progress.puntuacionAgilidadOcular,
      puntuacionOrtografiaVocabulario: progress.puntuacionOrtografiaVocabulario,
      actividadId: progress.actividadId,
      tipologiaTexto: progress.tipologiaTexto,
      modoTrabajo: progress.modoTrabajo || 'individual',
      rolEnSesion: progress.rolEnSesion || 'individual',
      copilotoNombre: progress.copilotoNombre,
      tiempoEntrenadoSegundos: progress.tiempoEntrenadoSegundos || 60,
      tiempoLecturaActivaSegundos: progress.tiempoLecturaActivaSegundos,
      tiempoEscuchaActivaSegundos: progress.tiempoEscuchaActivaSegundos,
      puntosCooperacionGanados: progress.puntosCooperacionGanados,
      medallaOtorgada: progress.medallaOtorgada,
      microhabilidadEntrenada: progress.microhabilidadEntrenada,
      habilidadEleva: progress.habilidadEleva,
      tiemposReaccionMs: progress.tiemposReaccionMs,
      tiempoReaccionMedioMs: progress.tiempoReaccionMedioMs,
      tiempoReaccionMedianaMs: progress.tiempoReaccionMedianaMs,
      calificacionCurricular: progress.calificacionCurricular || progress.calificacionLomloe,
      calificacionLomloe: progress.calificacionCurricular || progress.calificacionLomloe,
      observaciones: progress.observaciones,
    };
    this.data.progress.push(newProg);

    // Update user cumulative practice time
    const user = this.data.users.find((u) => u.id === newProg.alumnoId);
    if (user) {
      user.tiempoTotalPracticaSegundos = (user.tiempoTotalPracticaSegundos || 0) + (newProg.tiempoEntrenadoSegundos || 60);
      if (newProg.rolEnSesion === 'piloto' || newProg.modoTrabajo === 'individual') {
        user.tiempoLecturaPilotoSegundos = (user.tiempoLecturaPilotoSegundos || 0) + (newProg.tiempoEntrenadoSegundos || 60);
      }
    }

    this.saveData(this.data);
    return newProg;
  }

  // Co-Pilot Session Registration: Independent recording for Piloto and Copiloto
  public addCopilotSession(session: Partial<CoPilotoSesion>): CoPilotoSesion {
    this.data.copilotSessions = this.data.copilotSessions || [];
    const newSession: CoPilotoSesion = {
      id: `copiloto_${Date.now()}`,
      pilotoId: session.pilotoId || 'usr_alum_1',
      pilotoNombre: session.pilotoNombre || 'Piloto Lector',
      copilotoId: session.copilotoId || 'usr_alum_2',
      copilotoNombre: session.copilotoNombre || 'Copiloto Evaluador',
      curso: session.curso || '2º Primaria',
      fecha: session.fecha || new Date().toISOString().split('T')[0],
      actividadTitulo: session.actividadTitulo || 'Sesión Co-piloto de Lectura',
      duracionSegundos: session.duracionSegundos || 120,
      tiempoLecturaPilotoSegundos: session.tiempoLecturaPilotoSegundos || session.duracionSegundos || 120,
      tiempoEscuchaCopilotoSegundos: session.tiempoEscuchaCopilotoSegundos || session.duracionSegundos || 120,
      puntosCooperacionOtorgados: session.puntosCooperacionOtorgados || 50,
      medallaOtorgada: session.medallaOtorgada || 'medalla_esfuerzo',
      palabrasAliento: session.palabrasAliento || '¡Excelente trabajo en equipo!',
      logrosConquistados: session.logrosConquistados || [],
      retosMejora: session.retosMejora || [],
    };

    this.data.copilotSessions.push(newSession);

    // Update Piloto expediente: Active reading time
    const piloto = this.data.users.find((u) => u.id === newSession.pilotoId);
    if (piloto) {
      piloto.tiempoLecturaPilotoSegundos = (piloto.tiempoLecturaPilotoSegundos || 0) + newSession.tiempoLecturaPilotoSegundos;
      piloto.tiempoTotalPracticaSegundos = (piloto.tiempoTotalPracticaSegundos || 0) + newSession.tiempoLecturaPilotoSegundos;
    }

    // Update Copiloto expediente: Active listening time + Cooperation Points + Medal
    const copiloto = this.data.users.find((u) => u.id === newSession.copilotoId);
    if (copiloto) {
      copiloto.tiempoEscuchaCopilotoSegundos = (copiloto.tiempoEscuchaCopilotoSegundos || 0) + newSession.tiempoEscuchaCopilotoSegundos;
      copiloto.tiempoTotalPracticaSegundos = (copiloto.tiempoTotalPracticaSegundos || 0) + newSession.tiempoEscuchaCopilotoSegundos;
      copiloto.puntosCooperacion = (copiloto.puntosCooperacion || 0) + newSession.puntosCooperacionOtorgados;
      copiloto.medallasObtenidas = copiloto.medallasObtenidas || [];
      if (newSession.medallaOtorgada && !copiloto.medallasObtenidas.includes(newSession.medallaOtorgada)) {
        copiloto.medallasObtenidas.push(newSession.medallaOtorgada);
      }
    }

    this.saveData(this.data);
    return newSession;
  }

  public getCopilotSessions(filter?: { pilotoId?: string; copilotoId?: string; curso?: string }): CoPilotoSesion[] {
    let list = this.data.copilotSessions || [];
    if (filter?.pilotoId) list = list.filter((s) => s.pilotoId === filter.pilotoId);
    if (filter?.copilotoId) list = list.filter((s) => s.copilotoId === filter.copilotoId);
    if (filter?.curso) list = list.filter((s) => s.curso === filter.curso);
    return [...list].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  // -------------------------------------------------------------
  // Gestión de Equipos Cooperativos (Tríos y Cuartetos - Kagan / Aronson)
  // -------------------------------------------------------------
  public addCooperativeSession(session: Partial<SesionEquipoCooperativo>): SesionEquipoCooperativo {
    this.data.cooperativeSessions = this.data.cooperativeSessions || [];
    const newSession: SesionEquipoCooperativo = {
      id: session.id || `coop_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      modo: session.modo || 'trio',
      curso: session.curso || '2º Primaria',
      fecha: session.fecha || new Date().toISOString().split('T')[0],
      actividadTitulo: session.actividadTitulo || 'Misión Cooperativa de Lectura',
      misionNivel: session.misionNivel,
      duracionSegundos: session.duracionSegundos || 180,
      miembros: session.miembros || [],
      calificacionSemaforo: session.calificacionSemaforo || 'Verde',
      evaluacionCompetenciasClave: session.evaluacionCompetenciasClave,
      consensoValidado: session.consensoValidado ?? true,
      puntosCooperacionOtorgados: session.puntosCooperacionOtorgados || 75,
      medallaOtorgada: session.medallaOtorgada || 'medalla_cooperacion',
      observaciones: session.observaciones || 'Gran sincronización y respeto de roles en el equipo.',
    };

    this.data.cooperativeSessions.unshift(newSession);

    // Actualizar expediente y puntos de cada miembro del equipo
    const duracion = newSession.duracionSegundos || 60;
    const puntos = newSession.puntosCooperacionOtorgados || 50;

    for (const miembro of newSession.miembros) {
      const user = this.data.users.find((u) => u.id === miembro.alumnoId);
      if (user) {
        user.tiempoTotalPracticaSegundos = (user.tiempoTotalPracticaSegundos || 0) + duracion;
        user.puntosCooperacion = (user.puntosCooperacion || 0) + puntos;
        user.medallasObtenidas = user.medallasObtenidas || [];
        if (newSession.medallaOtorgada && !user.medallasObtenidas.includes(newSession.medallaOtorgada)) {
          user.medallasObtenidas.push(newSession.medallaOtorgada);
        }
        if (miembro.rolId === 'piloto' || miembro.rolId === 'locutor') {
          user.tiempoLecturaPilotoSegundos = (user.tiempoLecturaPilotoSegundos || 0) + duracion;
        } else {
          user.tiempoEscuchaCopilotoSegundos = (user.tiempoEscuchaCopilotoSegundos || 0) + duracion;
        }
      }
    }

    this.saveData(this.data);
    return newSession;
  }

  public getCooperativeSessions(filter?: { curso?: string; modo?: string; alumnoId?: string }): SesionEquipoCooperativo[] {
    let list = this.data.cooperativeSessions || [];
    if (filter?.curso) list = list.filter((s) => s.curso === filter.curso);
    if (filter?.modo) list = list.filter((s) => s.modo === filter.modo);
    if (filter?.alumnoId) {
      list = list.filter((s) => s.miembros.some((m) => m.alumnoId === filter.alumnoId));
    }
    return [...list].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  public updateCooperativeEvaluation(
    sessionId: string,
    evaluacion: EvaluacionCooperativaCompetenciasClave
  ): SesionEquipoCooperativo | null {
    this.data.cooperativeSessions = this.data.cooperativeSessions || [];
    const session = this.data.cooperativeSessions.find((s) => s.id === sessionId);
    if (!session) return null;

    session.evaluacionCompetenciasClave = evaluacion;
    if (evaluacion.calificacionSemaforo) {
      session.calificacionSemaforo = evaluacion.calificacionSemaforo;
    }
    this.saveData(this.data);
    return session;
  }

  // Teacher manual level reassignment (refuerzo o altas capacidades)
  public updateStudentCourseLevel(userId: string, newCourse: string): Usuario | null {
    const user = this.data.users.find((u) => u.id === userId);
    if (!user) return null;
    user.cursoMisionesAsignado = newCourse;
    this.saveData(this.data);
    return user;
  }

  // Multi-center, Classroom, All-Module & Access Hours Analytics Aggregation
  public getNetworkAnalytics(filter?: {
    colegioId?: string;
    aulaId?: string;
    curso?: string;
    modulo?: string;
    fechaDesde?: string;
    fechaHasta?: string;
    allowedAulaIds?: string[];
    allowedSchoolIds?: string[];
  }) {
    const schools = this.data.schools || [];
    const classrooms = this.data.classrooms || [];
    const allowedSchoolSet =
      filter?.allowedSchoolIds !== undefined ? new Set(filter.allowedSchoolIds) : null;
    const allowedAulaSet =
      filter?.allowedAulaIds !== undefined ? new Set(filter.allowedAulaIds) : null;
    const scopedClassrooms = classrooms.filter(
      (c) =>
        (!allowedSchoolSet || allowedSchoolSet.has(c.colegioId)) &&
        (!allowedAulaSet || allowedAulaSet.has(c.id))
    );
    const allStudents = this.data.users.filter((u) => u.rol === 'alumno');
    let users = [...allStudents];

    if (allowedSchoolSet) {
      const schoolClassIds = new Set(scopedClassrooms.map((c) => c.id));
      const schoolStudentIds = new Set(scopedClassrooms.flatMap((c) => c.alumnosIds || []));
      users = users.filter(
        (u) =>
          (Boolean(u.colegioId) && allowedSchoolSet.has(u.colegioId!)) ||
          (Boolean(u.aulaId) && schoolClassIds.has(u.aulaId!)) ||
          schoolStudentIds.has(u.id)
      );
    }
    if (allowedAulaSet) {
      const allowedStudentSet = new Set(
        scopedClassrooms.flatMap((c) => c.alumnosIds || [])
      );
      users = users.filter(
        (u) => (u.aulaId && allowedAulaSet.has(u.aulaId)) || allowedStudentSet.has(u.id)
      );
    }
    if (filter?.colegioId) {
      users = users.filter((u) => u.colegioId === filter.colegioId);
    }
    if (filter?.aulaId) {
      const targetAula = scopedClassrooms.find((c) => c.id === filter.aulaId);
      const targetStudentIds = new Set(targetAula?.alumnosIds || []);
      users = users.filter(
        (u) => u.aulaId === filter.aulaId || targetStudentIds.has(u.id)
      );
    }
    if (filter?.curso && filter.curso !== 'Todos') {
      users = users.filter((u) => u.curso === filter.curso || u.cursoMisionesAsignado === filter.curso);
    }

    const canonicalModuleKey = (tipo?: string): string => {
      switch (tipo) {
        case 'gimnasio':
          return 'gimnasio';
        case 'eleva':
          return 'eleva';
        case 'oido_matematico':
        case 'oido_maestro':
          return 'oido_matematico';
        case 'laboratorio_ideal':
        case 'estrategias_lectoras':
        case 'minijuego_silencioso':
          return 'laboratorio_ideal';
        case 'maestro_numero':
        case 'subo_nivel':
          return 'maestro_numero';
        case 'flash_numerico':
        case 'taquitoscopio':
          return 'flash_numerico';
        case 'detective_imposibles':
        case 'detective':
          return 'detective_imposibles';
        case 'diario_lector':
          return 'diario_lector';
        case 'salon_juegos':
        case 'evaluacion_oral':
        case 'lectura_adaptativa':
        default:
          return 'salon_juegos';
      }
    };

    const MODULE_CATALOG: { key: string; nombre: string; criterio: string }[] = [
      { key: 'gimnasio', nombre: 'Gimnasio (CPA)', criterio: 'CE.MAT.1 · CE.MAT.2 · CE.MAT.3' },
      { key: 'laboratorio_ideal', nombre: 'Laboratorio IDEAL (Problemas)', criterio: 'CE1 · CE3' },
      { key: 'oido_matematico', nombre: 'Oído Matemático (Dictado)', criterio: 'CE2 (E1)' },
      { key: 'salon_juegos', nombre: 'Salón de Juegos (CPA)', criterio: 'CE3 (E2)' },
      { key: 'maestro_numero', nombre: 'Maestro del Número (Geom. y Medida)', criterio: 'CE5 (E1)' },
      { key: 'flash_numerico', nombre: 'Flash Numérico (Subitización)', criterio: 'CE6 (E1)' },
      { key: 'detective_imposibles', nombre: 'Detective de Imposibles', criterio: 'CE6 (E2)' },
      { key: 'eleva', nombre: 'Registro Salón / Copiloto', criterio: 'CE3 · CE5' },
      { key: 'diario_lector', nombre: 'Bitácora de Misiones Math', criterio: 'CE7 (E1)' },
    ];

    const gradeToNumeric = (g?: string): number | null => {
      if (g === 'Verde') return 9.3;
      if (g === 'Amarillo') return 7.5;
      if (g === 'Naranja') return 5.5;
      if (g === 'Rojo') return 3.5;
      return null;
    };

    const userIds = new Set(users.map((u) => u.id));
    let filteredProgress = (this.data.progress || []).filter((p) => {
      if (!userIds.has(p.alumnoId)) return false;
      if (allowedSchoolSet && p.colegioId && !allowedSchoolSet.has(p.colegioId)) return false;
      if (allowedAulaSet && p.aulaId && !allowedAulaSet.has(p.aulaId)) return false;
      if (filter?.aulaId && p.aulaId && p.aulaId !== filter.aulaId) return false;
      return true;
    });

    if (filter?.curso && filter.curso !== 'Todos') {
      filteredProgress = filteredProgress.filter((p) => p.curso === filter.curso);
    }
    if (filter?.modulo && filter.modulo !== 'Todos') {
      filteredProgress = filteredProgress.filter((p) => canonicalModuleKey(p.tipoSesion) === filter.modulo);
    }
    if (filter?.fechaDesde) {
      filteredProgress = filteredProgress.filter((p) => (p.fecha || '') >= filter.fechaDesde!);
    }
    if (filter?.fechaHasta) {
      filteredProgress = filteredProgress.filter((p) => (p.fecha || '') <= filter.fechaHasta!);
    }

    // Calculate metrics
    const oralLogs = filteredProgress.filter((p) => p.pcpm !== undefined && p.pcpm > 0);
    const silentLogs = filteredProgress.filter((p) => p.ppmSilenciosa !== undefined && p.ppmSilenciosa > 0);
    const eficaciaLogs = filteredProgress.filter((p) => p.eficaciaLectora !== undefined && p.eficaciaLectora > 0);

    const mediaPCPM = oralLogs.length > 0
      ? Math.round(oralLogs.reduce((acc, p) => acc + (p.pcpm || 0), 0) / oralLogs.length)
      : 0;

    const mediaPPMSilenciosa = silentLogs.length > 0
      ? Math.round(silentLogs.reduce((acc, p) => acc + (p.ppmSilenciosa || 0), 0) / silentLogs.length)
      : 0;

    const mediaEficacia = eficaciaLogs.length > 0
      ? Math.round(eficaciaLogs.reduce((acc, p) => acc + (p.eficaciaLectora || 0), 0) / eficaciaLogs.length)
      : 0;

    // Tiempo total filtrado directamente desde las sesiones filtradas (o acumulado si no hay filtro de módulo/fecha)
    const hasSessionFilter = Boolean(
      (filter?.modulo && filter.modulo !== 'Todos') || filter?.fechaDesde || filter?.fechaHasta
    );

    const tiempoDesdeSesionesSeg = filteredProgress.reduce(
      (acc, p) => acc + (p.tiempoEntrenadoSegundos || 60),
      0
    );

    const tiempoTotalPracticaMinutos = hasSessionFilter
      ? Math.round(tiempoDesdeSesionesSeg / 60)
      : Math.max(
          Math.round(tiempoDesdeSesionesSeg / 60),
          Math.round(users.reduce((acc, u) => acc + (u.tiempoTotalPracticaSegundos || 0), 0) / 60)
        );

    const tiempoPilotoSeg = filteredProgress
      .filter((p) => p.modoTrabajo === 'individual' || p.rolEnSesion === 'piloto' || !p.modoTrabajo)
      .reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);

    const tiempoCopilotoSeg = filteredProgress
      .filter((p) => p.modoTrabajo && p.modoTrabajo !== 'individual')
      .reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);

    const tiempoPilotoMinutos = hasSessionFilter
      ? Math.round(tiempoPilotoSeg / 60)
      : Math.max(
          Math.round(tiempoPilotoSeg / 60),
          Math.round(users.reduce((acc, u) => acc + (u.tiempoLecturaPilotoSegundos || 0), 0) / 60)
        );

    const tiempoCopilotoMinutos = hasSessionFilter
      ? Math.round(tiempoCopilotoSeg / 60)
      : Math.max(
          Math.round(tiempoCopilotoSeg / 60),
          Math.round(users.reduce((acc, u) => acc + (u.tiempoEscuchaCopilotoSegundos || 0), 0) / 60)
        );

    // Questions Breakdown (% Literales, % Inferenciales, % Globales)
    let litTotal = 0, litOk = 0;
    let infTotal = 0, infOk = 0;
    let globTotal = 0, globOk = 0;

    filteredProgress.forEach((p) => {
      if (p.desgloseComprension) {
        litTotal += p.desgloseComprension.literalesTotales || 0;
        litOk += p.desgloseComprension.literalesAcertadas || 0;
        infTotal += p.desgloseComprension.inferencialesTotales || 0;
        infOk += p.desgloseComprension.inferencialesAcertadas || 0;
        globTotal += p.desgloseComprension.globalesTotales || 0;
        globOk += p.desgloseComprension.globalesAcertadas || 0;
      }
    });

    const porcentajeLiterales = litTotal > 0 ? Math.round((litOk / litTotal) * 100) : 0;
    const porcentajeInferenciales = infTotal > 0 ? Math.round((infOk / infTotal) * 100) : 0;
    const porcentajeGlobales = globTotal > 0 ? Math.round((globOk / globTotal) * 100) : 0;

    // Resumen completo de los 8 módulos
    const resumenPorModulo = MODULE_CATALOG.map((mod) => {
      const logs = filteredProgress.filter((p) => canonicalModuleKey(p.tipoSesion) === mod.key);
      const uniqueStudents = new Set(logs.map((l) => l.alumnoId));
      const totalSeg = logs.reduce((acc, l) => acc + (l.tiempoEntrenadoSegundos || 60), 0);
      const aciertosList = logs
        .map((l) => {
          if (typeof l.puntuacionComprension === 'number') return l.puntuacionComprension;
          if (l.preguntasTotales && l.preguntasTotales > 0 && typeof l.preguntasAcertadas === 'number') {
            return Math.round((l.preguntasAcertadas / l.preguntasTotales) * 100);
          }
          if (typeof l.precisionLectura === 'number') return l.precisionLectura;
          return null;
        })
        .filter((v): v is number => v !== null);
      const notasList = logs
        .map((l) => gradeToNumeric(l.calificacionCurricular || l.calificacionLomloe))
        .filter((v): v is number => v !== null);

      return {
        moduloKey: mod.key,
        nombre: mod.nombre,
        criterio: mod.criterio,
        sesiones: logs.length,
        alumnosActivos: uniqueStudents.size,
        aciertoPct: aciertosList.length > 0
          ? Math.round(aciertosList.reduce((a, b) => a + b, 0) / aciertosList.length)
          : null,
        notaMedia: notasList.length > 0
          ? Number((notasList.reduce((a, b) => a + b, 0) / notasList.length).toFixed(1))
          : null,
        tiempoTotalMinutos: Math.round(totalSeg / 60),
        tiempoMedioSegundos: logs.length > 0 ? Math.round(totalSeg / logs.length) : 0,
      };
    });

    // Serie de uso diario (gráfica temporal filtrada)
    const dailyMap = new Map<string, { fecha: string; sesiones: number; minutos: number; seg: number }>();
    for (const p of filteredProgress) {
      const d = p.fecha || (p.fechaHora ? p.fechaHora.split('T')[0] : '2026-03-01');
      const cur = dailyMap.get(d) || { fecha: d, sesiones: 0, minutos: 0, seg: 0 };
      cur.sesiones += 1;
      cur.seg += p.tiempoEntrenadoSegundos || 60;
      cur.minutos = Math.max(1, Math.round(cur.seg / 60));
      dailyMap.set(d, cur);
    }
    const serieUsoDiario = Array.from(dailyMap.values()).sort((a, b) => a.fecha.localeCompare(b.fecha));

    // Distribución horaria (07:00 a 22:00) para analizar cuándo juegan
    const hourlyMap = new Map<number, { hora: number; etiqueta: string; sesiones: number; seg: number }>();
    for (let h = 7; h <= 22; h++) {
      hourlyMap.set(h, { hora: h, etiqueta: `${String(h).padStart(2, '0')}h`, sesiones: 0, seg: 0 });
    }
    for (const p of filteredProgress) {
      let hr = 10;
      if (p.fechaHora) {
        const dt = new Date(p.fechaHora);
        if (!Number.isNaN(dt.getTime())) {
          hr = dt.getUTCHours();
        }
      }
      const clampedHr = Math.max(7, Math.min(22, hr));
      const cur = hourlyMap.get(clampedHr)!;
      cur.sesiones += 1;
      cur.seg += p.tiempoEntrenadoSegundos || 60;
    }
    const distribucionHoraria = Array.from(hourlyMap.values()).map((h) => ({
      hora: h.hora,
      etiqueta: h.etiqueta,
      sesiones: h.sesiones,
      minutos: Math.round(h.seg / 60),
    }));

    // By course comparative (obeying school/classroom/module/date filters)
    const allCursos = ['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'];
    const scopedCourses =
      allowedAulaSet || allowedSchoolSet
        ? new Set([
            ...scopedClassrooms.map((c) => c.curso),
            ...users.map((u) => u.curso).filter((c): c is string => Boolean(c)),
          ])
        : null;
    const cursos = scopedCourses
      ? allCursos.filter((c) => scopedCourses.has(c))
      : allCursos;
    const comparativaCursos = cursos.map((c) => {
      const cLogs = filteredProgress.filter((p) => p.curso === c);
      const cOral = cLogs.filter((p) => p.pcpm);
      const cSilent = cLogs.filter((p) => p.ppmSilenciosa);
      const cEficacia = cLogs.filter((p) => p.eficaciaLectora);
      return {
        curso: c,
        pcpmMedia: cOral.length > 0 ? Math.round(cOral.reduce((a, b) => a + (b.pcpm || 0), 0) / cOral.length) : 0,
        ppmSilenciosaMedia: cSilent.length > 0 ? Math.round(cSilent.reduce((a, b) => a + (b.ppmSilenciosa || 0), 0) / cSilent.length) : 0,
        eficaciaMedia: cEficacia.length > 0 ? Math.round(cEficacia.reduce((a, b) => a + (b.eficaciaLectora || 0), 0) / cEficacia.length) : 0,
        sesiones: cLogs.length,
        minutosUso: Math.round(cLogs.reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0) / 60),
        totalAlumnos: users.filter((u) => u.curso === c).length,
      };
    });

    // Multi-center comparative & Control de Uso por Colegio
    const scopedSchoolIds = allowedSchoolSet
      ? allowedSchoolSet
      : allowedAulaSet
      ? new Set(scopedClassrooms.map((c) => c.colegioId))
      : null;
    const comparativaColegios = schools
      .filter((col) => (!filter?.colegioId || col.id === filter.colegioId) && (!scopedSchoolIds || scopedSchoolIds.has(col.id)))
      .map((col) => {
        const colUsers = users.filter((u) => u.colegioId === col.id);
        const colUserIds = new Set(colUsers.map((u) => u.id));
        const colProg = filteredProgress.filter((p) => colUserIds.has(p.alumnoId));
        const colEficacia = colProg.filter((p) => p.eficaciaLectora);

        const colMediaEficacia = colEficacia.length > 0
          ? Math.round(colEficacia.reduce((a, b) => a + (b.eficaciaLectora || 0), 0) / colEficacia.length)
          : 0;

        const segSesiones = colProg.reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);
        const minutosPractica = hasSessionFilter
          ? Math.round(segSesiones / 60)
          : Math.max(
              Math.round(segSesiones / 60),
              Math.round(colUsers.reduce((acc, u) => acc + (u.tiempoTotalPracticaSegundos || 0), 0) / 60)
            );
        const copilotoCount = colProg.filter((p) => p.modoTrabajo && p.modoTrabajo !== 'individual').length;
        const lastLog = [...colProg].sort((a, b) =>
          (b.fechaHora || b.fecha || '').localeCompare(a.fechaHora || a.fecha || '')
        )[0];

        return {
          colegioId: col.id,
          nombre: col.nombre,
          localidad: col.localidad,
          alumnosActivos: colUsers.length,
          sesiones: colProg.length,
          eficaciaLectoraMedia: colMediaEficacia,
          tiempoTotalMinutos: minutosPractica,
          tiempoTotalHoras: Number((minutosPractica / 60).toFixed(2)),
          participacionCopilotoPct: colProg.length > 0 ? Math.round((copilotoCount / colProg.length) * 100) : 0,
          ultimoAcceso: lastLog ? lastLog.fechaHora || lastLog.fecha : null,
        };
      });

    // Control de Uso por Clase (Aula)
    const controlUsoPorAula = scopedClassrooms
      .filter((a) => (!filter?.colegioId || a.colegioId === filter.colegioId) && (!filter?.aulaId || a.id === filter.aulaId))
      .map((aula) => {
        const school = schools.find((s) => s.id === aula.colegioId);
        const aulaStudentIds = new Set(aula.alumnosIds || []);
        const aulaUsers = users.filter((u) => u.aulaId === aula.id || aulaStudentIds.has(u.id));
        const aulaUserIds = new Set(aulaUsers.map((u) => u.id));
        const aulaProg = filteredProgress.filter((p) => aulaUserIds.has(p.alumnoId));
        const segTotal = aulaProg.reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);
        const minTotal = hasSessionFilter
          ? Math.round(segTotal / 60)
          : Math.max(
              Math.round(segTotal / 60),
              Math.round(aulaUsers.reduce((acc, u) => acc + (u.tiempoTotalPracticaSegundos || 0), 0) / 60)
            );
        const lastLog = [...aulaProg].sort((a, b) =>
          (b.fechaHora || b.fecha || '').localeCompare(a.fechaHora || a.fecha || '')
        )[0];

        return {
          aulaId: aula.id,
          nombre: aula.nombre,
          curso: aula.curso,
          colegioId: aula.colegioId,
          colegioNombre: school?.nombre || 'Centro',
          alumnosActivos: aulaUsers.length,
          sesiones: aulaProg.length,
          tiempoTotalMinutos: minTotal,
          tiempoMedioPorSesionSeg: aulaProg.length > 0 ? Math.round(segTotal / aulaProg.length) : 0,
          ultimoAcceso: lastLog ? lastLog.fechaHora || lastLog.fecha : null,
        };
      });

    // Control de Uso por Alumno
    const controlUsoPorAlumno = users
      .map((u) => {
        const school = schools.find((s) => s.id === u.colegioId);
        const aula = classrooms.find((c) => c.id === u.aulaId);
        const uProg = filteredProgress.filter((p) => p.alumnoId === u.id);
        const segSesiones = uProg.reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);
        const minTotal = hasSessionFilter
          ? Math.round(segSesiones / 60)
          : Math.max(Math.round(segSesiones / 60), Math.round((u.tiempoTotalPracticaSegundos || 0) / 60));
        const modulosUsados = Array.from(new Set(uProg.map((p) => canonicalModuleKey(p.tipoSesion))));
        const lastLog = [...uProg].sort((a, b) =>
          (b.fechaHora || b.fecha || '').localeCompare(a.fechaHora || a.fecha || '')
        )[0];

        return {
          alumnoId: u.id,
          alumnoNombre: `${u.nombre} ${u.apellidos || ''}`.trim(),
          curso: u.curso || 'Sin curso',
          colegioNombre: school?.nombre || 'Centro',
          aulaNombre: aula?.nombre || 'Sin aula',
          sesiones: uProg.length,
          tiempoTotalMinutos: minTotal,
          modulosUsados,
          ultimoAcceso: lastLog ? lastLog.fechaHora || lastLog.fecha : null,
        };
      })
      .sort((a, b) => b.sesiones - a.sesiones || b.tiempoTotalMinutos - a.tiempoTotalMinutos);

    // Registro cronológico de accesos recientes (cuándo y cuánto rato)
    const moduleLabelMap = new Map(MODULE_CATALOG.map((m) => [m.key, m.nombre]));
    const registroAccesosRecientes = [...filteredProgress]
      .sort((a, b) => (b.fechaHora || b.fecha || '').localeCompare(a.fechaHora || a.fecha || ''))
      .slice(0, 80)
      .map((p) => {
        const student = allStudents.find((u) => u.id === p.alumnoId);
        const school = schools.find((s) => s.id === (p.colegioId || student?.colegioId));
        const aula = classrooms.find((c) => c.id === (p.aulaId || student?.aulaId));
        const mKey = canonicalModuleKey(p.tipoSesion);
        return {
          id: p.id,
          fecha: p.fecha,
          fechaHora: p.fechaHora || `${p.fecha}T10:00:00.000Z`,
          alumnoId: p.alumnoId,
          alumnoNombre: p.alumnoNombre,
          curso: p.curso,
          colegioNombre: school?.nombre || 'Centro',
          aulaNombre: aula?.nombre || 'Aula',
          moduloKey: mKey,
          moduloLabel: moduleLabelMap.get(mKey) || p.tipoSesion,
          tituloActividad: p.tituloActividad,
          duracionSegundos: p.tiempoEntrenadoSegundos || 60,
          modoTrabajo: p.modoTrabajo || 'individual',
          calificacionLomloe: p.calificacionCurricular || p.calificacionLomloe || null,
        };
      });

    return {
      mediaPCPM,
      mediaPPMSilenciosa,
      mediaEficacia,
      tiempoTotalPracticaMinutos,
      tiempoPilotoMinutos,
      tiempoCopilotoMinutos,
      totalSesionesFiltradas: filteredProgress.length,
      desglosePreguntas: {
        literales: porcentajeLiterales,
        inferenciales: porcentajeInferenciales,
        globales: porcentajeGlobales,
      },
      resumenPorModulo,
      serieUsoDiario,
      distribucionHoraria,
      comparativaCursos,
      comparativaColegios,
      controlUsoPorAula,
      controlUsoPorAlumno,
      registroAccesosRecientes,
      totalAlumnosFiltrados: users.length,
      apiUsageSummary: this.getApiUsageSummary(),
    };
  }

  // Control Horario y Límites de Acceso a Juegos
  public getAccessControls(): ReglaHorarioAcceso[] {
    this.data.accessControls = this.data.accessControls || [];
    return this.data.accessControls;
  }

  public upsertAccessControl(rule: Partial<ReglaHorarioAcceso>): ReglaHorarioAcceso {
    this.data.accessControls = this.data.accessControls || [];
    const scopeTipo = rule.scopeTipo || 'global';
    const scopeId = rule.scopeId || (scopeTipo === 'global' ? 'global' : '');
    const id = rule.id || `acl_${scopeTipo}_${scopeId || Date.now()}`;

    const existingIdx = this.data.accessControls.findIndex(
      (r) => r.id === id || (r.scopeTipo === scopeTipo && r.scopeId === scopeId)
    );

    const updated: ReglaHorarioAcceso = {
      id: existingIdx >= 0 ? this.data.accessControls[existingIdx].id : id,
      scopeTipo,
      scopeId,
      scopeNombre: rule.scopeNombre || (scopeTipo === 'global' ? 'Toda la Red Oculux' : scopeId),
      habilitado: rule.habilitado ?? true,
      horaInicio: rule.horaInicio || '08:00',
      horaFin: rule.horaFin || '20:30',
      diasPermitidos:
        Array.isArray(rule.diasPermitidos) && rule.diasPermitidos.length > 0
          ? rule.diasPermitidos
          : [1, 2, 3, 4, 5, 6, 7],
      limiteDiarioMinutos:
        typeof rule.limiteDiarioMinutos === 'number'
          ? Math.max(0, Math.min(480, Math.round(rule.limiteDiarioMinutos)))
          : 60,
      bloquearFueraHorario: Boolean(rule.bloquearFueraHorario),
      actualizadoPor: rule.actualizadoPor || 'Docente',
      fechaActualizacion: new Date().toISOString().split('T')[0],
    };

    if (existingIdx >= 0) {
      this.data.accessControls[existingIdx] = updated;
    } else {
      this.data.accessControls.push(updated);
    }
    this.saveData(this.data);
    return updated;
  }

  public deleteAccessControl(id: string): boolean {
    const before = (this.data.accessControls || []).length;
    this.data.accessControls = (this.data.accessControls || []).filter((r) => r.id !== id);
    if (this.data.accessControls.length !== before) {
      this.saveData(this.data);
      return true;
    }
    return false;
  }

  public checkStudentAccessAllowed(user: Usuario): {
    permitido: boolean;
    motivo?: string;
    reglaAplicada?: ReglaHorarioAcceso;
    minutosUsadosHoy: number;
  } {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySecs = (this.data.progress || [])
      .filter((p) => p.alumnoId === user.id && p.fecha === todayStr)
      .reduce((acc, p) => acc + (p.tiempoEntrenadoSegundos || 60), 0);
    const minutosUsadosHoy = Math.round(todaySecs / 60);

    if (user.rol !== 'alumno') {
      return { permitido: true, minutosUsadosHoy };
    }

    const rules = (this.data.accessControls || []).filter((r) => r.habilitado);
    const matchedRule =
      rules.find((r) => r.scopeTipo === 'aula' && r.scopeId === user.aulaId) ||
      rules.find((r) => r.scopeTipo === 'colegio' && r.scopeId === user.colegioId) ||
      rules.find((r) => r.scopeTipo === 'global');

    if (!matchedRule) {
      return { permitido: true, minutosUsadosHoy };
    }

    const now = new Date();
    const jsDay = now.getDay(); // 0=Sun..6=Sat
    const isoDay = jsDay === 0 ? 7 : jsDay; // 1=Mon..7=Sun
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const dayAllowed = matchedRule.diasPermitidos.includes(isoDay);
    const withinHours = currentHHMM >= matchedRule.horaInicio && currentHHMM <= matchedRule.horaFin;
    const withinDailyCap =
      matchedRule.limiteDiarioMinutos <= 0 || minutosUsadosHoy < matchedRule.limiteDiarioMinutos;

    if (matchedRule.bloquearFueraHorario && (!dayAllowed || !withinHours)) {
      return {
        permitido: false,
        motivo: `El acceso a los juegos está configurado entre ${matchedRule.horaInicio} y ${matchedRule.horaFin} en los días autorizados por tu centro.`,
        reglaAplicada: matchedRule,
        minutosUsadosHoy,
      };
    }

    if (matchedRule.bloquearFueraHorario && !withinDailyCap) {
      return {
        permitido: false,
        motivo: `Has alcanzado el límite diario de práctica (${matchedRule.limiteDiarioMinutos} min) configurado para tu clase hoy.`,
        reglaAplicada: matchedRule,
        minutosUsadosHoy,
      };
    }

    return {
      permitido: true,
      reglaAplicada: matchedRule,
      minutosUsadosHoy,
    };
  }

  public getBooks(filter?: { alumnoId?: string; curso?: string; colegioId?: string }): LibroLeido[] {
    let list = this.data.books || [];
    if (filter?.alumnoId) list = list.filter((b) => b.alumnoId === filter.alumnoId);
    if (filter?.curso) list = list.filter((b) => b.curso === filter.curso);
    if (filter?.colegioId) list = list.filter((b) => b.colegioId === filter.colegioId);
    return [...list].sort((a, b) => new Date(b.fechaLectura).getTime() - new Date(a.fechaLectura).getTime());
  }

  public registerBook(book: Partial<LibroLeido>): LibroLeido {
    const original = (book.tituloOriginal || 'Libro sin título').trim();
    const canonico = prettyTitle(original);

    const newBook: LibroLeido = {
      id: `book_${Date.now()}`,
      alumnoId: book.alumnoId || 'usr_alum_1',
      alumnoNombre: book.alumnoNombre || 'Alumno',
      curso: book.curso || '2º Primaria',
      colegioId: book.colegioId || 'col_1',
      tituloOriginal: original,
      tituloCanonico: canonico,
      autor: book.autor || 'Autor desconocido',
      estrellas: Math.min(5, Math.max(1, Number(book.estrellas) || 5)),
      comentario: book.comentario || '',
      fechaLectura: book.fechaLectura || new Date().toISOString().split('T')[0],
      validado: book.validado ?? true,
      preguntasValidacion: book.preguntasValidacion || [],
      insigniaOtorgada: book.insigniaOtorgada || (book.estrellas === 5 ? 'Lector de Oro 🏆' : 'Buen Lector 📖'),
    };

    this.data.books.push(newBook);
    this.saveData(this.data);
    return newBook;
  }

  public getBookRanking(filterCourse?: string, allowedStudentIds?: Set<string>): LibroRankingItem[] {
    let books = filterCourse && filterCourse !== 'Todos'
      ? this.data.books.filter((b) => b.curso === filterCourse)
      : this.data.books;
    if (allowedStudentIds) {
      books = books.filter((b) => allowedStudentIds.has(b.alumnoId));
    }

    const groups: Record<string, {
      canonical: string;
      authors: Set<string>;
      variants: Set<string>;
      courses: Set<string>;
      totalReviews: number;
      totalValid: number;
      starsSum: number;
      quotes: { alumnoNombre: string; curso: string; estrellas: number; comentario: string }[];
    }> = {};

    for (const book of books) {
      const c = book.tituloCanonico || prettyTitle(book.tituloOriginal);
      if (!groups[c]) {
        groups[c] = {
          canonical: c,
          authors: new Set(),
          variants: new Set(),
          courses: new Set(),
          totalReviews: 0,
          totalValid: 0,
          starsSum: 0,
          quotes: [],
        };
      }
      const g = groups[c];
      if (book.autor) g.authors.add(book.autor);
      g.variants.add(book.tituloOriginal);
      g.courses.add(book.curso);
      g.totalReviews += 1;
      if (book.validado) g.totalValid += 1;
      g.starsSum += book.estrellas;

      if (book.comentario && book.comentario.trim().length > 3) {
        g.quotes.push({
          alumnoNombre: book.alumnoNombre,
          curso: book.curso,
          estrellas: book.estrellas,
          comentario: book.comentario,
        });
      }
    }

    const ranking: LibroRankingItem[] = Object.values(groups).map((g) => {
      const media = g.totalReviews > 0 ? Number((g.starsSum / g.totalReviews).toFixed(1)) : 5.0;
      const authorsArr = Array.from(g.authors);
      return {
        tituloCanonico: g.canonical,
        autorPrincipal: authorsArr[0] || 'Varios autores',
        totalLecturas: g.totalReviews,
        totalValidados: g.totalValid,
        mediaEstrellas: media,
        cursosRecomendados: Array.from(g.courses),
        titulosVariantesRegistrados: Array.from(g.variants),
        comentariosDestacados: g.quotes.slice(0, 3),
      };
    });

    ranking.sort((a, b) => b.totalLecturas - a.totalLecturas);
    return ranking;
  }

  public getAlertas(filter?: { alumnoId?: string; atendida?: boolean; curso?: string }): AlertaDificultadDocente[] {
    let list = this.data.alerts || [];
    if (filter?.alumnoId) list = list.filter((a) => a.alumnoId === filter.alumnoId);
    if (filter?.curso) list = list.filter((a) => a.curso === filter.curso);
    if (filter?.atendida !== undefined) list = list.filter((a) => a.atendida === filter.atendida);
    return [...list].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
  }

  public createAlerta(alerta: Partial<AlertaDificultadDocente>): AlertaDificultadDocente {
    this.data.alerts = this.data.alerts || [];
    const newAlerta: AlertaDificultadDocente = {
      id: `alerta_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      alumnoId: alerta.alumnoId || 'usr_alum_1',
      alumnoNombre: alerta.alumnoNombre || 'Alumno',
      curso: alerta.curso || '2º Primaria',
      fecha: alerta.fecha || new Date().toISOString().split('T')[0],
      tipo: alerta.tipo || 'velocidad_baja',
      titulo: alerta.titulo || 'Alerta pedagógica detectada',
      descripcion: alerta.descripcion || 'Dificultad observada en la sesión.',
      severidad: alerta.severidad || 'media',
      sugerenciaDua: alerta.sugerenciaDua || 'Revisar itinerario adaptado y refuerzo individualizado.',
      cursoSugerido: alerta.cursoSugerido,
      nivelZpdSugerido: alerta.nivelZpdSugerido,
      atendida: alerta.atendida ?? false,
    };
    this.data.alerts.unshift(newAlerta);
    this.saveData(this.data);
    return newAlerta;
  }

  public marcarAlertaAtendida(id: string, atendida: boolean): boolean {
    this.data.alerts = this.data.alerts || [];
    const alerta = this.data.alerts.find((a) => a.id === id);
    if (alerta) {
      alerta.atendida = atendida;
      this.saveData(this.data);
      return true;
    }
    return false;
  }

  public updateUserAdaptation(
    id: string,
    adaptation: {
      cursoMisionesAsignado?: string;
      nivelZpdPersonalizado?: number;
      velocidadMsPersonalizada?: number;
      modoAdaptativoZpdHabilitado?: boolean;
      permitirSeleccionCurso?: boolean;
    }
  ): Usuario | null {
    const user = this.data.users.find((u) => u.id === id);
    if (!user) return null;

    if (adaptation.cursoMisionesAsignado !== undefined) {
      user.cursoMisionesAsignado = adaptation.cursoMisionesAsignado;
    }
    if (adaptation.nivelZpdPersonalizado !== undefined) {
      user.nivelZpdPersonalizado = adaptation.nivelZpdPersonalizado;
    }
    if (adaptation.velocidadMsPersonalizada !== undefined) {
      user.velocidadMsPersonalizada = adaptation.velocidadMsPersonalizada;
    }
    if (adaptation.modoAdaptativoZpdHabilitado !== undefined) {
      user.modoAdaptativoZpdHabilitado = adaptation.modoAdaptativoZpdHabilitado;
    }
    if (adaptation.permitirSeleccionCurso !== undefined) {
      user.permitirSeleccionCurso = adaptation.permitirSeleccionCurso;
    }

    this.saveData(this.data);
    return user;
  }

  public getProposals(filter?: { docenteId?: string; estado?: string; curso?: string }): CurriculumProposal[] {
    this.data.proposals = this.data.proposals || [];
    let list = this.data.proposals;
    if (filter?.docenteId) list = list.filter((p) => p.docenteId === filter.docenteId);
    if (filter?.estado) list = list.filter((p) => p.estado === filter.estado);
    if (filter?.curso) list = list.filter((p) => p.curso === filter.curso);
    return [...list].sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime());
  }

  public createProposal(proposal: Partial<CurriculumProposal>): CurriculumProposal {
    this.data.proposals = this.data.proposals || [];
    const newProp: CurriculumProposal = {
      id: `prop_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      docenteId: proposal.docenteId || 'usr_prof_1',
      docenteNombre: proposal.docenteNombre || 'Docente',
      colegioId: proposal.colegioId,
      curso: proposal.curso || '2º Primaria',
      modulo: proposal.modulo || 'estrategias',
      tipoAccion: proposal.tipoAccion || 'crear',
      tipologia: proposal.tipologia,
      actividadOrigenId: proposal.actividadOrigenId,
      grupoCategoria: proposal.grupoCategoria,
      subgrupoId: proposal.subgrupoId,
      tituloActividad: proposal.tituloActividad || 'Nueva Actividad Propuesta',
      descripcionDetallada: proposal.descripcionDetallada || '',
      datosActividadJson: proposal.datosActividadJson || '{}',
      datosOriginalesJson: proposal.datosOriginalesJson,
      estado: proposal.estado || 'pendiente_ia',
      analisisIa: proposal.analisisIa,
      fechaCreacion: new Date().toISOString().split('T')[0],
    };
    this.data.proposals.unshift(newProp);
    this.saveData(this.data);
    return newProp;
  }

  public updateProposalStatus(
    id: string,
    estado: ProposalStatus,
    observaciones?: string
  ): CurriculumProposal | null {
    this.data.proposals = this.data.proposals || [];
    const prop = this.data.proposals.find((p) => p.id === id);
    if (!prop) return null;

    prop.estado = estado;
    prop.fechaRevision = new Date().toISOString().split('T')[0];
    if (observaciones !== undefined) {
      prop.observacionesAdmin = observaciones;
    }
    this.saveData(this.data);
    return prop;
  }

  public toggleColaborador(userId: string, esColaborador: boolean): Usuario | null {
    const user = this.data.users.find((u) => u.id === userId);
    if (!user) return null;
    user.esColaborador = esColaborador;
    user.permitirProponerMejoras = esColaborador;
    this.saveData(this.data);
    return user;
  }

  public getCustomActivities(filter?: {
    module?: CustomActivityModule;
    grade?: number;
    activeOnly?: boolean;
    lang?: SupportedLang;
    scope?: 'school' | 'global';
  }): CustomActivityItem[] {
    this.data.customActivities = (this.data.customActivities || []).map(normalizeCustomActivityRecord);
    let list = this.data.customActivities;
    if (filter?.module) {
      list = list.filter((a) => a.module === filter.module);
    }
    if (typeof filter?.grade === 'number' && filter.grade >= 1 && filter.grade <= 6) {
      list = list.filter((a) => a.grade === filter.grade);
    }
    if (filter?.activeOnly) {
      list = list.filter((a) => a.isActive !== false);
    }
    if (filter?.scope) {
      list = list.filter((a) => (a.scope || 'school') === filter.scope);
    }
    if (filter?.lang && SUPPORTED_LANGS.includes(filter.lang)) {
      list = list.filter((a) => (a.enabledLanguages || [a.referenceLanguage || a.language]).includes(filter.lang!));
    }
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getCustomActivityById(id: string): CustomActivityItem | null {
    this.data.customActivities = this.data.customActivities || [];
    const found = this.data.customActivities.find((a) => a.id === id);
    return found ? normalizeCustomActivityRecord(found) : null;
  }

  public createCustomActivity(
    item: Omit<CustomActivityItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): CustomActivityItem {
    this.data.customActivities = this.data.customActivities || [];
    const safeId =
      item.id && /^[a-zA-Z0-9_-]{3,80}$/.test(item.id)
        ? item.id
        : `ca_${item.module}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const nowIso = new Date().toISOString();
    const record: CustomActivityItem = normalizeCustomActivityRecord({
      ...item,
      id: safeId,
      createdAt: nowIso,
      updatedAt: nowIso,
      isActive: item.isActive !== false,
    });
    const existingIdx = this.data.customActivities.findIndex((a) => a.id === safeId);
    if (existingIdx >= 0) {
      this.data.customActivities[existingIdx] = record;
    } else {
      this.data.customActivities.unshift(record);
    }
    this.saveData(this.data);
    return record;
  }

  public updateCustomActivity(
    id: string,
    patch: Partial<Omit<CustomActivityItem, 'id' | 'createdAt' | 'createdBy'>>
  ): CustomActivityItem | null {
    this.data.customActivities = this.data.customActivities || [];
    const idx = this.data.customActivities.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    const prev = normalizeCustomActivityRecord(this.data.customActivities[idx]);
    const updated: CustomActivityItem = normalizeCustomActivityRecord({
      ...prev,
      ...patch,
      id: prev.id,
      createdBy: prev.createdBy,
      createdAt: prev.createdAt,
      updatedAt: new Date().toISOString(),
    });
    this.data.customActivities[idx] = updated;
    this.saveData(this.data);
    return updated;
  }

  public updateCustomActivityTranslation(
    id: string,
    lang: SupportedLang,
    content: LocalizedActivityContent,
    status: 'draft' | 'published',
    actorEmail?: string
  ): CustomActivityItem | null {
    if (!SUPPORTED_LANGS.includes(lang)) return null;
    this.data.customActivities = this.data.customActivities || [];
    const idx = this.data.customActivities.findIndex((a) => a.id === id);
    if (idx < 0) return null;
    const prev = normalizeCustomActivityRecord(this.data.customActivities[idx]);
    const refLang = prev.referenceLanguage || prev.language || 'es';
    const nextTranslations = { ...(prev.translations || {}) };
    const nextStatus = { ...(prev.translationStatus || { es: 'missing', ca: 'missing', eu: 'missing', gl: 'missing' }) };
    const nextEnabled = new Set<SupportedLang>(prev.enabledLanguages || [refLang]);
    const nowIso = new Date().toISOString();

    nextTranslations[lang] = {
      ...content,
      updatedBy: actorEmail || content.updatedBy,
      updatedAt: nowIso,
    };

    if (lang === refLang) {
      prev.title = content.title || prev.title;
      prev.description = content.description ?? prev.description;
      nextStatus[lang] = 'published';
      nextEnabled.add(lang);
    } else {
      nextStatus[lang] = status;
      if (status === 'published') {
        nextEnabled.add(lang);
      } else {
        nextEnabled.delete(lang);
      }
    }

    const updated = normalizeCustomActivityRecord({
      ...prev,
      translations: nextTranslations,
      translationStatus: nextStatus,
      enabledLanguages: Array.from(nextEnabled),
      updatedAt: nowIso,
    });
    this.data.customActivities[idx] = updated;
    this.saveData(this.data);
    return updated;
  }

  public deleteCustomActivity(id: string): boolean {
    this.data.customActivities = this.data.customActivities || [];
    const before = this.data.customActivities.length;
    this.data.customActivities = this.data.customActivities.filter((a) => a.id !== id);
    if (this.data.customActivities.length === before) return false;
    this.saveData(this.data);
    return true;
  }

  public getActivityPatches(): ActivityLanguagePatchesMap {
    this.data.activityPatches = this.data.activityPatches || {};
    return this.data.activityPatches;
  }

  public upsertActivityPatch(
    activityId: string,
    lang: SupportedLang,
    patch: ActivityLocalePatch
  ): Partial<Record<SupportedLang, ActivityLocalePatch>> | null {
    if (!isSafeKey(activityId) || !SUPPORTED_LANGS.includes(lang)) return null;
    this.data.activityPatches = this.data.activityPatches || {};
    const existingForActivity = this.data.activityPatches[activityId] || {};
    const nextPatch: ActivityLocalePatch = {
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    this.data.activityPatches[activityId] = {
      ...existingForActivity,
      [lang]: nextPatch,
    };
    this.saveData(this.data);
    return this.data.activityPatches[activityId];
  }

  public deleteActivityPatch(activityId: string, lang: SupportedLang): boolean {
    if (!isSafeKey(activityId) || !SUPPORTED_LANGS.includes(lang)) return false;
    this.data.activityPatches = this.data.activityPatches || {};
    const existingForActivity = this.data.activityPatches[activityId];
    if (!existingForActivity || !existingForActivity[lang]) return false;
    const nextForActivity = { ...existingForActivity };
    delete nextForActivity[lang];
    if (Object.keys(nextForActivity).length === 0) {
      delete this.data.activityPatches[activityId];
    } else {
      this.data.activityPatches[activityId] = nextForActivity;
    }
    this.saveData(this.data);
    return true;
  }

  public getMissionAccessRules(filter?: {
    module?: MissionAccessModule;
    classId?: string;
    grade?: number;
  }): MissionAccessRule[] {
    this.data.missionAccessRules = this.data.missionAccessRules || {};
    let list = Object.values(this.data.missionAccessRules);
    if (filter?.module) {
      list = list.filter((r) => r.module === filter.module);
    }
    if (filter?.classId) {
      list = list.filter((r) => r.classId === filter.classId);
    }
    if (typeof filter?.grade === 'number' && filter.grade >= 1 && filter.grade <= 6) {
      list = list.filter((r) => r.grade === filter.grade);
    }
    return list;
  }

  public upsertMissionAccessRules(rules: MissionAccessRule[]): MissionAccessRule[] {
    this.data.missionAccessRules = this.data.missionAccessRules || {};
    const saved: MissionAccessRule[] = [];
    for (const r of rules) {
      if (!r || !r.key || r.key === '__proto__' || r.key === 'constructor' || r.key === 'prototype') {
        continue;
      }
      this.data.missionAccessRules[r.key] = r;
      saved.push(r);
    }
    if (saved.length > 0) {
      this.saveData(this.data);
    }
    return saved;
  }
}

export const db = new Database();
