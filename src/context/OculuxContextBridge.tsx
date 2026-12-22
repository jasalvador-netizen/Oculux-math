import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  Aula,
  CurriculumProposal,
  GradoSemaforo,
  ModoTrabajo,
  ModuloAlumnoId,
  RolUsuario,
  Usuario,
} from '../types/assessment';
import { AREAS_CURRICULARES_PRIMARIA } from '../data/lomloeData';
import { setActiveLocale, type SupportedLocale } from '../i18n';
import { ALL_STUDENT_MODULES } from '../utils/moduleAccess';

export type OculuxBridgeMode = 'standalone' | 'portal' | 'lti';
export type ExternalRoleKind = 'student' | 'teacher' | 'coordinator';
export type GradebookEvidenceSource = 'auto' | 'manual';
export type GradebookCriterionSource = 'auto' | 'manual' | 'mixed';
export type PrimaryCycle = 1 | 2 | 3;
export type CycleThemeMode = 'light' | 'dark';

export function resolveCycleFromGrade(grade?: string | null): PrimaryCycle {
  const match = String(grade || '').match(/[1-6]/);
  const num = match ? Number(match[0]) : 1;
  if (num <= 2) return 1;
  if (num <= 4) return 2;
  return 3;
}

export interface SupervisionClassSummary {
  id: string;
  nombre: string;
  curso?: string;
}

export interface OculuxClassPolicy {
  authorizedModules?: ModuloAlumnoId[];
  allowedModes?: ModoTrabajo[];
  maxSessionMinutes?: number;
  supervisionClasses?: SupervisionClassSummary[];
}

export interface GradebookSyncCriterion {
  criterionCode: string;
  criterionName: string;
  score: number | null;
  source: GradebookCriterionSource;
  teacherNote: string;
  lastUpdated: string;
}

export interface OculuxGradebookSyncPayload {
  type: 'OCULUX_GRADEBOOK_SYNC';
  app: 'oculux_math';
  tenantId: string;
  classId: string;
  studentId: string;
  grade: string;
  overallScore: number | null;
  autonomyLevel: string;
  criteria: GradebookSyncCriterion[];
}

export interface AlumnoGradebookInput {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

export interface CriterionMetaEntry {
  slotSources: Record<number, GradebookEvidenceSource>;
  teacherNote?: string;
  lastUpdated?: string;
}

const META_STORAGE_KEY = 'oculux_gradebook_meta_v1';

const MODULE_ALIAS_MAP: Record<string, ModuloAlumnoId> = {
  gimnasio: 'gimnasio',
  mision_0: 'gimnasio',
  mision0: 'gimnasio',
  eleva: 'eleva',
  salon_juegos: 'eleva',
  salon_de_juegos: 'eleva',
  juegos: 'eleva',
  taquitoscopio: 'taquitoscopio',
  flash_numerico: 'taquitoscopio',
  flash: 'taquitoscopio',
  estrategias: 'estrategias',
  laboratorio_ideal: 'estrategias',
  ideal: 'estrategias',
  oido_maestro: 'oido_maestro',
  oido_matematico: 'oido_maestro',
  oido: 'oido_maestro',
  subo_nivel: 'subo_nivel',
  maestro_numero: 'subo_nivel',
  maestro_del_numero: 'subo_nivel',
  detective: 'detective',
  detective_imposibles: 'detective',
  diario: 'diario',
  diario_matematico: 'diario',
  bitacora: 'diario',
  avances: 'avances',
  mis_avances: 'avances',
};

const WORK_MODE_ALIASES: Record<string, ModoTrabajo> = {
  individual: 'individual',
  copiloto: 'copiloto',
  copilot: 'copiloto',
  pareja: 'copiloto',
  trio: 'trio',
  trío: 'trio',
  cuarteto: 'cuarteto',
  equipo: 'cuarteto',
};

export function normalizeBridgeLocale(raw?: unknown): SupportedLocale | undefined {
  if (typeof raw !== 'string') return undefined;
  const s = raw.trim().toLowerCase();
  if (!s) return undefined;
  if (s === 'eu' || s.startsWith('eu-') || s.startsWith('eu_')) return 'eu';
  if (s === 'ca' || s.startsWith('ca-') || s.startsWith('ca_') || s.startsWith('va')) return 'ca';
  if (s === 'gl' || s.startsWith('gl-') || s.startsWith('gl_')) return 'gl';
  if (s === 'es' || s.startsWith('es-') || s.startsWith('es_')) return 'es';
  return undefined;
}

export function normalizeBridgeGrade(raw?: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const s = raw.trim();
  if (!s) return undefined;
  const match = s.match(/[1-6]/);
  if (match) {
    return `${match[0]}º Primaria`;
  }
  return undefined;
}

export function normalizeAuthorizedModulesList(raw?: unknown): ModuloAlumnoId[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<ModuloAlumnoId>();
  for (const item of raw) {
    const key = String(item || '').trim().toLowerCase();
    const mapped = MODULE_ALIAS_MAP[key];
    if (mapped) {
      seen.add(mapped);
    }
  }
  return Array.from(seen);
}

export function normalizeAllowedModesList(raw?: unknown): ModoTrabajo[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<ModoTrabajo>();
  for (const item of raw) {
    const key = String(item || '').trim().toLowerCase();
    const mapped = WORK_MODE_ALIASES[key];
    if (mapped) {
      seen.add(mapped);
    }
  }
  return seen.size > 0 ? Array.from(seen) : undefined;
}

export function resolveExternalRole(rolesInput: string[]): {
  externalKind: ExternalRoleKind;
  internalRole: RolUsuario;
} {
  const normalized = rolesInput.map((r) => r.trim().toLowerCase()).filter(Boolean);
  const isInstitutionAdmin = normalized.some(
    (r) =>
      r.includes('institution_admin') ||
      r.includes('responsable_institucion') ||
      r.includes('super_admin') ||
      r.includes('superadmin')
  );
  const isCoordinatorOrAdmin = normalized.some(
    (r) =>
      r.includes('administrator') ||
      r.includes('coordinator') ||
      r.includes('coordinador') ||
      r.includes('admin')
  );
  if (isInstitutionAdmin) {
    return { externalKind: 'coordinator', internalRole: 'responsable_institucion' };
  }
  if (isCoordinatorOrAdmin) {
    return { externalKind: 'coordinator', internalRole: 'coordinador_etapa' };
  }
  const isTeacher = normalized.some(
    (r) =>
      r.includes('instructor') ||
      r.includes('teacher') ||
      r.includes('profesor') ||
      r.includes('docente')
  );
  if (isTeacher) {
    return { externalKind: 'teacher', internalRole: 'profesor' };
  }
  return { externalKind: 'student', internalRole: 'alumno' };
}

function readMetaStore(): Record<string, CriterionMetaEntry> {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMetaStore(store: Record<string, CriterionMetaEntry>) {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

function makeMetaKey(
  aulaId: string,
  trimestre: number,
  studentId: string,
  compId: string
): string {
  return `${aulaId || 'aula_1'}::t${trimestre || 1}::${studentId}::${compId}`;
}

export function recordGradebookEvidenceMeta(params: {
  aulaId: string;
  trimestre: number;
  studentId: string;
  compId: string;
  evIndex?: number;
  source: GradebookEvidenceSource;
  teacherNote?: string;
  updatedAt?: string;
}) {
  const store = readMetaStore();
  const key = makeMetaKey(params.aulaId, params.trimestre, params.studentId, params.compId);
  const existing: CriterionMetaEntry = store[key] || { slotSources: {} };
  const nextSlots = { ...existing.slotSources };
  if (typeof params.evIndex === 'number' && params.evIndex >= 0) {
    nextSlots[params.evIndex] = params.source;
  }
  store[key] = {
    slotSources: nextSlots,
    teacherNote:
      params.teacherNote !== undefined ? params.teacherNote : existing.teacherNote,
    lastUpdated: params.updatedAt || new Date().toISOString(),
  };
  writeMetaStore(store);
}

export function recordGradebookTeacherNote(params: {
  aulaId: string;
  trimestre: number;
  studentId: string;
  compId?: string;
  teacherNote: string;
  updatedAt?: string;
}) {
  const store = readMetaStore();
  const comps = params.compId
    ? [params.compId]
    : (AREAS_CURRICULARES_PRIMARIA[0]?.competencias || []).map((c) => c.id);
  const now = params.updatedAt || new Date().toISOString();
  for (const cId of comps) {
    const key = makeMetaKey(params.aulaId, params.trimestre, params.studentId, cId);
    const existing: CriterionMetaEntry = store[key] || { slotSources: {} };
    store[key] = {
      ...existing,
      teacherNote: params.teacherNote,
      lastUpdated: now,
    };
  }
  writeMetaStore(store);
}

function gradoToScore(grado: GradoSemaforo): number | null {
  switch (grado) {
    case 'Verde':
      return 9.5;
    case 'Amarillo':
      return 7.5;
    case 'Naranja':
      return 5.5;
    case 'Rojo':
      return 3.5;
    default:
      return null;
  }
}

function readChecklistNoteFallback(
  trimestre: number,
  studentId: string,
  compId: string
): { note?: string; lastUpdated?: string } {
  try {
    const raw = localStorage.getItem(`oculux_evaluaciones_checklist_t${trimestre}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const entry = parsed[`${studentId}_${compId}`];
    if (!entry) return {};
    const note = String(
      entry.observacionesDocente || entry.comentarioBoletin || ''
    ).trim();
    return {
      note: note || undefined,
      lastUpdated: typeof entry.fecha === 'string' ? entry.fecha : undefined,
    };
  } catch {
    return {};
  }
}

export function buildGradebookSyncPayload(params: {
  tenantId: string;
  classId: string;
  student: AlumnoGradebookInput;
  grade: string;
  aulaId: string;
  trimestre: number;
}): OculuxGradebookSyncPayload {
  const area = AREAS_CURRICULARES_PRIMARIA[0];
  const competencias = area?.competencias || [];
  const metaStore = readMetaStore();
  const nowIso = new Date().toISOString();

  let weightedSum = 0;
  let evaluatedWeight = 0;

  const criteria: GradebookSyncCriterion[] = competencias.map((comp) => {
    const evidences = params.student.calificaciones?.[comp.id] || [];
    const numericScores: number[] = [];
    const sourcesSeen = new Set<GradebookEvidenceSource>();
    const metaKey = makeMetaKey(params.aulaId, params.trimestre, params.student.id, comp.id);
    const meta = metaStore[metaKey];

    evidences.forEach((ev, idx) => {
      const val = gradoToScore(ev);
      if (val !== null) {
        numericScores.push(val);
        sourcesSeen.add(meta?.slotSources?.[idx] || 'manual');
      }
    });

    const avgScore =
      numericScores.length > 0
        ? Number((numericScores.reduce((a, b) => a + b, 0) / numericScores.length).toFixed(2))
        : null;

    if (avgScore !== null) {
      const weight = comp.ponderacionSugerida || 10;
      weightedSum += avgScore * weight;
      evaluatedWeight += weight;
    }

    let source: GradebookCriterionSource = 'auto';
    if (sourcesSeen.size > 1) {
      source = 'mixed';
    } else if (sourcesSeen.has('manual')) {
      source = 'manual';
    } else if (sourcesSeen.has('auto')) {
      source = 'auto';
    } else if (meta?.teacherNote) {
      source = 'manual';
    }

    const checklistFallback = readChecklistNoteFallback(
      params.trimestre,
      params.student.id,
      comp.id
    );
    const teacherNote = (meta?.teacherNote || checklistFallback.note || '').trim();
    const lastUpdated = meta?.lastUpdated || checklistFallback.lastUpdated || nowIso;

    return {
      criterionCode: comp.codigo,
      criterionName: comp.nombre,
      score: avgScore,
      source,
      teacherNote,
      lastUpdated,
    };
  });

  const overallScore =
    evaluatedWeight > 0 ? Number((weightedSum / evaluatedWeight).toFixed(2)) : null;

  let autonomyLevel = 'Sin evaluar';
  if (overallScore !== null) {
    if (overallScore >= 8.5) autonomyLevel = 'Avanzado';
    else if (overallScore >= 7.0) autonomyLevel = 'Autónomo';
    else if (overallScore >= 5.0) autonomyLevel = 'En proceso';
    else autonomyLevel = 'Con apoyo';
  }

  return {
    type: 'OCULUX_GRADEBOOK_SYNC',
    app: 'oculux_math',
    tenantId: params.tenantId || 'default_tenant',
    classId: params.classId || params.aulaId || 'default_class',
    studentId: params.student.id,
    grade: params.grade || '2º Primaria',
    overallScore,
    autonomyLevel,
    criteria,
  };
}

export interface BridgeState {
  mode: OculuxBridgeMode;
  ready: boolean;
  ltik: string | null;
  platformId: string;
  courseId: string;
  tenantId: string;
  classId: string;
  userId: string;
  studentId: string;
  studentName: string;
  fullName: string;
  grade: string;
  roles: string[];
  externalRoleKind: ExternalRoleKind;
  internalRole: RolUsuario;
  canSubmitProposals: boolean;
  locale?: SupportedLocale;
  classPolicy: OculuxClassPolicy;
  mappedUser: Usuario | null;
  supervisionClassrooms: Aula[];
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: string | null;
  remainingSessionSeconds: number | null;
  sessionExpired: boolean;
  isGoverned: boolean;
  activeCycle: PrimaryCycle;
  detectedCycle: PrimaryCycle;
  previewCycleOverride: PrimaryCycle | null;
  setPreviewCycleOverride: (cycle: PrimaryCycle | null) => void;
  cycleTheme: CycleThemeMode;
  setCycleTheme: (theme: CycleThemeMode) => void;
  toggleCycleTheme: () => void;
  setActiveGrade: (nextGrade?: string | null) => void;
  isModuleAuthorized: (moduleId: ModuloAlumnoId) => boolean;
  isModeAllowed: (modo: ModoTrabajo) => boolean;
  canAccessProposals: (user?: Usuario | null) => boolean;
  syncGradebookToHub: (params: {
    student: AlumnoGradebookInput;
    grade: string;
    aulaId: string;
    trimestre: number;
  }) => Promise<boolean>;
  syncClassGradebookToHub: (params: {
    students: AlumnoGradebookInput[];
    grade: string;
    aulaId: string;
    trimestre: number;
  }) => Promise<boolean>;
  submitProposalToHub: (proposalBody: Record<string, any>) => Promise<{
    success: boolean;
    proposal?: CurriculumProposal;
    error?: string;
  }>;
  registerSessionExpireHandler: (fn: (() => void | Promise<void>) | null) => void;
}

const OculuxBridgeContext = createContext<BridgeState | null>(null);

function splitFullName(fullName: string): { nombre: string; apellidos: string } {
  const clean = fullName.trim();
  if (!clean) return { nombre: 'Usuario', apellidos: '' };
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return { nombre: parts[0], apellidos: '' };
  return {
    nombre: parts[0],
    apellidos: parts.slice(1).join(' '),
  };
}

export const OculuxBridgeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initialDetect = useMemo(() => {
    if (typeof window === 'undefined') {
      return { mode: 'standalone' as OculuxBridgeMode, params: new URLSearchParams() };
    }
    const params = new URLSearchParams(window.location.search);
    const ltikParam = params.get('ltik');
    const modeParam = (params.get('mode') || '').trim().toLowerCase();
    const embeddedParam = (params.get('embedded') || '').trim().toLowerCase();

    if (Boolean(ltikParam) || modeParam === 'lti') {
      return { mode: 'lti' as OculuxBridgeMode, params };
    }
    if (embeddedParam === 'true' || embeddedParam === '1' || modeParam === 'portal') {
      return { mode: 'portal' as OculuxBridgeMode, params };
    }
    return { mode: 'standalone' as OculuxBridgeMode, params };
  }, []);

  const [mode] = useState<OculuxBridgeMode>(initialDetect.mode);
  const [ltik] = useState<string | null>(() =>
    initialDetect.mode === 'lti' ? initialDetect.params.get('ltik') : null
  );
  const [ready, setReady] = useState<boolean>(() => initialDetect.mode !== 'lti');
  const [platformId, setPlatformId] = useState<string>('oculux');
  const [courseId, setCourseId] = useState<string>('course_1');
  const [tenantId, setTenantId] = useState<string>(
    () => initialDetect.params.get('tenantId') || 'col_1'
  );
  const [classId, setClassId] = useState<string>(
    () => initialDetect.params.get('classId') || 'aula_1'
  );
  const [studentId, setStudentId] = useState<string>(
    () => initialDetect.params.get('studentId') || initialDetect.params.get('userId') || ''
  );
  const [studentName, setStudentName] = useState<string>(
    () => initialDetect.params.get('studentName') || ''
  );
  const [userId, setUserId] = useState<string>(
    () => initialDetect.params.get('userId') || initialDetect.params.get('studentId') || 'usr_ext_1'
  );
  const [fullName, setFullName] = useState<string>(
    () =>
      initialDetect.params.get('fullName') ||
      initialDetect.params.get('studentName') ||
      'Usuario Oculux'
  );
  const [grade, setGrade] = useState<string>(
    () => normalizeBridgeGrade(initialDetect.params.get('grade')) || '2º Primaria'
  );
  const [roles, setRoles] = useState<string[]>(() => {
    const rawRole = initialDetect.params.get('role') || initialDetect.params.get('roles');
    if (!rawRole) return ['Learner'];
    return rawRole.split(',').map((r) => r.trim()).filter(Boolean);
  });
  const [canSubmitProposals, setCanSubmitProposals] = useState<boolean>(() => {
    const raw = (initialDetect.params.get('canSubmitProposals') || '').toLowerCase();
    return raw === 'true' || raw === '1';
  });
  const [locale, setLocale] = useState<SupportedLocale | undefined>(() =>
    normalizeBridgeLocale(
      initialDetect.params.get('lang') || initialDetect.params.get('locale')
    )
  );
  const [classPolicy, setClassPolicy] = useState<OculuxClassPolicy>({});
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [remainingSessionSeconds, setRemainingSessionSeconds] = useState<number | null>(null);
  const [sessionExpired, setSessionExpired] = useState<boolean>(false);
  const [runtimeGrade, setRuntimeGrade] = useState<string | null>(null);
  const [previewCycleOverride, setPreviewCycleOverride] = useState<PrimaryCycle | null>(null);
  const [cycleTheme, setCycleTheme] = useState<CycleThemeMode>(() => {
    try {
      const saved = localStorage.getItem('oculux_cycle3_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const onSessionExpireRef = useRef<(() => void | Promise<void>) | null>(null);
  const expireFiredRef = useRef<boolean>(false);

  const setActiveGrade = useCallback((nextGrade?: string | null) => {
    const normalized = normalizeBridgeGrade(nextGrade);
    if (normalized) {
      setRuntimeGrade((prev) => (prev === normalized ? prev : normalized));
    }
  }, []);

  const toggleCycleTheme = useCallback(() => {
    setCycleTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const registerSessionExpireHandler = useCallback(
    (fn: (() => void | Promise<void>) | null) => {
      onSessionExpireRef.current = fn;
    },
    []
  );

  // Apply initial URL language if present
  useEffect(() => {
    if (locale) {
      setActiveLocale(locale);
    }
  }, [locale]);

  // 1. Mode LTI 1.3 Advantage: initOculuxBridge -> GET /api/lti/session
  useEffect(() => {
    if (mode !== 'lti') return;
    let cancelled = false;
    const headers: Record<string, string> = {};
    if (ltik) {
      headers.Authorization = `Bearer ${ltik}`;
    }

    fetch('/api/lti/session', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && typeof data === 'object') {
          if (data.platformId) setPlatformId(String(data.platformId));
          if (data.courseId) setCourseId(String(data.courseId));
          if (data.tenantId) setTenantId(String(data.tenantId));
          if (data.classId) setClassId(String(data.classId));
          if (data.userId) setUserId(String(data.userId));
          if (data.fullName) setFullName(String(data.fullName));
          if (Array.isArray(data.roles) && data.roles.length > 0) {
            setRoles(data.roles.map(String));
          }
          const normGrade = normalizeBridgeGrade(data.grade);
          if (normGrade) setGrade(normGrade);
          const normLoc = normalizeBridgeLocale(data.locale || data.lang);
          if (normLoc) {
            setLocale(normLoc);
            setActiveLocale(normLoc);
          }
          setCanSubmitProposals(Boolean(data.canSubmitProposals));

          const pol = data.classPolicy || {};
          setClassPolicy({
            authorizedModules: normalizeAuthorizedModulesList(pol.authorizedModules),
            allowedModes: normalizeAllowedModesList(pol.allowedModes),
            maxSessionMinutes:
              typeof pol.maxSessionMinutes === 'number' && pol.maxSessionMinutes > 0
                ? pol.maxSessionMinutes
                : undefined,
            supervisionClasses: Array.isArray(pol.supervisionClasses)
              ? pol.supervisionClasses
              : undefined,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, ltik]);

  // 2. Mode Portal Universo Oculux: listen to OCULUX_GOVERNANCE_CONTEXT postMessage
  useEffect(() => {
    if (mode !== 'portal') return;

    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'OCULUX_GOVERNANCE_CONTEXT') {
        return;
      }

      if (typeof data.tenantId === 'string' && data.tenantId.trim()) {
        setTenantId(data.tenantId.trim());
      }
      if (typeof data.classId === 'string' && data.classId.trim()) {
        setClassId(data.classId.trim());
      }
      if (typeof data.studentId === 'string' && data.studentId.trim()) {
        setStudentId(data.studentId.trim());
      }
      if (typeof data.studentName === 'string' && data.studentName.trim()) {
        setStudentName(data.studentName.trim());
      }
      if (typeof data.userId === 'string' && data.userId.trim()) {
        setUserId(data.userId.trim());
      } else if (typeof data.studentId === 'string' && data.studentId.trim()) {
        setUserId(data.studentId.trim());
      }
      if (typeof data.fullName === 'string' && data.fullName.trim()) {
        setFullName(data.fullName.trim());
      } else if (typeof data.studentName === 'string' && data.studentName.trim()) {
        setFullName(data.studentName.trim());
      }

      const normGrade = normalizeBridgeGrade(data.grade);
      if (normGrade) setGrade(normGrade);

      if (Array.isArray(data.roles) && data.roles.length > 0) {
        setRoles(data.roles.map(String));
      } else if (typeof data.role === 'string' && data.role.trim()) {
        setRoles([data.role.trim()]);
      }

      if (typeof data.canSubmitProposals === 'boolean') {
        setCanSubmitProposals(data.canSubmitProposals);
      }

      const normLoc = normalizeBridgeLocale(data.lang || data.locale);
      if (normLoc) {
        setLocale(normLoc);
        setActiveLocale(normLoc);
      }

      if (data.classPolicy && typeof data.classPolicy === 'object') {
        const pol = data.classPolicy;
        setClassPolicy((prev) => ({
          authorizedModules:
            pol.authorizedModules !== undefined
              ? normalizeAuthorizedModulesList(pol.authorizedModules)
              : prev.authorizedModules,
          allowedModes:
            pol.allowedModes !== undefined
              ? normalizeAllowedModesList(pol.allowedModes)
              : prev.allowedModes,
          maxSessionMinutes:
            typeof pol.maxSessionMinutes === 'number' && pol.maxSessionMinutes > 0
              ? pol.maxSessionMinutes
              : prev.maxSessionMinutes,
          supervisionClasses: Array.isArray(pol.supervisionClasses)
            ? pol.supervisionClasses
            : prev.supervisionClasses,
        }));
      }
    };

    window.addEventListener('message', handleMessage);
    // Notify parent portal that the app bridge is ready to receive governance context
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'OCULUX_BRIDGE_READY', app: 'oculux_math' }, '*');
      }
    } catch {}

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [mode]);

  // 3. Session Countdown Timer when classPolicy.maxSessionMinutes is active
  useEffect(() => {
    if (mode === 'standalone') return;
    const limitMins = classPolicy.maxSessionMinutes;
    if (!limitMins || limitMins <= 0) {
      setRemainingSessionSeconds(null);
      return;
    }

    expireFiredRef.current = false;
    setSessionExpired(false);
    setRemainingSessionSeconds(Math.round(limitMins * 60));

    const timer = window.setInterval(() => {
      setRemainingSessionSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!expireFiredRef.current) {
            expireFiredRef.current = true;
            Promise.resolve(onSessionExpireRef.current?.()).finally(() => {
              setSessionExpired(true);
            });
          } else {
            setSessionExpired(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, classPolicy.maxSessionMinutes]);

  const roleResolved = useMemo(() => resolveExternalRole(roles), [roles]);
  const isGoverned = mode === 'lti' || mode === 'portal';

  const mappedUser = useMemo<Usuario | null>(() => {
    if (!isGoverned) return null;
    const effectiveFullName =
      roleResolved.externalKind === 'student' && studentName
        ? studentName
        : fullName || studentName || 'Usuario Oculux';
    const { nombre, apellidos } = splitFullName(effectiveFullName);
    const effectiveId =
      roleResolved.externalKind === 'student' && studentId
        ? studentId
        : userId || studentId || 'usr_bridge_1';

    return {
      id: effectiveId,
      nombre,
      apellidos,
      email: `${effectiveId}@${mode}.oculux`,
      rol: roleResolved.internalRole,
      colegioId: tenantId || 'col_1',
      aulaId: classId || 'aula_1',
      aulaPredeterminadaId: classId || 'aula_1',
      curso: grade,
      cursoMisionesAsignado: grade,
      activo: true,
      esColaborador: roleResolved.externalKind !== 'student' && canSubmitProposals,
      permitirProponerMejoras:
        roleResolved.externalKind !== 'student' && canSubmitProposals,
    };
  }, [
    isGoverned,
    roleResolved,
    studentName,
    fullName,
    studentId,
    userId,
    mode,
    tenantId,
    classId,
    grade,
    canSubmitProposals,
  ]);

  const supervisionClassrooms = useMemo<Aula[]>(() => {
    if (!isGoverned) return [];
    const list = classPolicy.supervisionClasses;
    if (Array.isArray(list) && list.length > 0) {
      return list.map((c) => ({
        id: c.id,
        colegioId: tenantId || 'col_1',
        nombre: c.nombre,
        curso: normalizeBridgeGrade(c.curso) || grade,
        letra: 'A',
        profesorId: userId,
        anoAcademico: '2026/2027',
        alumnosIds: [],
      }));
    }
    return [
      {
        id: classId || 'aula_1',
        colegioId: tenantId || 'col_1',
        nombre: `${grade}`,
        curso: grade,
        letra: 'A',
        profesorId: userId,
        anoAcademico: '2026/2027',
        alumnosIds: [],
      },
    ];
  }, [isGoverned, classPolicy.supervisionClasses, tenantId, grade, userId, classId]);

  const isModuleAuthorized = useCallback(
    (moduleId: ModuloAlumnoId): boolean => {
      if (!isGoverned) return true;
      if (!classPolicy.authorizedModules) return true;
      return classPolicy.authorizedModules.includes(moduleId);
    },
    [isGoverned, classPolicy.authorizedModules]
  );

  const isModeAllowed = useCallback(
    (modo: ModoTrabajo): boolean => {
      if (!isGoverned) return true;
      if (!classPolicy.allowedModes || classPolicy.allowedModes.length === 0) return true;
      return classPolicy.allowedModes.includes(modo);
    },
    [isGoverned, classPolicy.allowedModes]
  );

  const canAccessProposals = useCallback(
    (user?: Usuario | null): boolean => {
      if (!user) return false;
      if (isGoverned) {
        return roleResolved.externalKind !== 'student' && canSubmitProposals === true;
      }
      return Boolean(
        user.rol === 'super_admin' ||
          user.rol === 'superadmin' ||
          user.rol === 'responsable_institucion' ||
          user.rol === 'coordinador_etapa' ||
          user.esColaborador ||
          user.permitirProponerMejoras
      );
    },
    [isGoverned, roleResolved.externalKind, canSubmitProposals]
  );

  const dispatchGradebookPayload = useCallback(
    async (payload: OculuxGradebookSyncPayload): Promise<boolean> => {
      if (mode === 'portal') {
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage(payload, '*');
          }
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
          return true;
        } catch {
          setSyncStatus('error');
          return false;
        }
      }

      if (mode === 'lti') {
        try {
          setSyncStatus('syncing');
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          if (ltik) {
            headers.Authorization = `Bearer ${ltik}`;
          }
          const res = await fetch('/api/lti/gradebook-sync', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            setSyncStatus('error');
            return false;
          }
          setSyncStatus('synced');
          setLastSyncedAt(new Date().toISOString());
          return true;
        } catch {
          setSyncStatus('error');
          return false;
        }
      }

      // Standalone: mark local snapshot timestamp cleanly
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      return true;
    },
    [mode, ltik]
  );

  const syncGradebookToHub = useCallback(
    async (params: {
      student: AlumnoGradebookInput;
      grade: string;
      aulaId: string;
      trimestre: number;
    }): Promise<boolean> => {
      const payload = buildGradebookSyncPayload({
        tenantId,
        classId: params.aulaId || classId,
        student: params.student,
        grade: params.grade || grade,
        aulaId: params.aulaId,
        trimestre: params.trimestre,
      });
      return dispatchGradebookPayload(payload);
    },
    [tenantId, classId, grade, dispatchGradebookPayload]
  );

  const syncClassGradebookToHub = useCallback(
    async (params: {
      students: AlumnoGradebookInput[];
      grade: string;
      aulaId: string;
      trimestre: number;
    }): Promise<boolean> => {
      if (params.students.length === 0) {
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
        return true;
      }
      setSyncStatus('syncing');
      const results = await Promise.all(
        params.students.map((student) =>
          syncGradebookToHub({
            student,
            grade: params.grade,
            aulaId: params.aulaId,
            trimestre: params.trimestre,
          })
        )
      );
      const allOk = results.every(Boolean);
      setSyncStatus(allOk ? 'synced' : 'error');
      if (allOk) {
        setLastSyncedAt(new Date().toISOString());
      }
      return allOk;
    },
    [syncGradebookToHub]
  );

  const submitProposalToHub = useCallback(
    async (proposalBody: Record<string, any>) => {
      if (mode === 'portal') {
        const syntheticProposal: CurriculumProposal = {
          id: `prop_portal_${Date.now()}`,
          docenteId: String(proposalBody.docenteId || userId),
          docenteNombre: String(proposalBody.docenteNombre || fullName),
          colegioId: tenantId,
          curso: String(proposalBody.curso || grade),
          modulo: (proposalBody.modulo || 'estrategias') as any,
          tipoAccion: proposalBody.tipoAccion || 'crear',
          tipologia: proposalBody.tipologia,
          actividadOrigenId: proposalBody.actividadOrigenId,
          grupoCategoria: proposalBody.grupoCategoria,
          subgrupoId: proposalBody.subgrupoId,
          tituloActividad: String(proposalBody.tituloActividad || ''),
          descripcionDetallada: String(proposalBody.descripcionDetallada || ''),
          datosActividadJson: String(proposalBody.datosActividadJson || '{}'),
          datosOriginalesJson: proposalBody.datosOriginalesJson,
          estado: 'pendiente_revision',
          fechaCreacion: new Date().toISOString().split('T')[0],
        };
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage(
              {
                type: 'OCULUX_PROPOSAL_SUBMIT',
                app: 'oculux_math',
                tenantId,
                classId,
                userId,
                proposal: syntheticProposal,
              },
              '*'
            );
          }
          return { success: true, proposal: syntheticProposal };
        } catch (err: any) {
          return { success: false, error: err?.message || 'Error al emitir propuesta al Portal.' };
        }
      }

      if (mode === 'lti') {
        try {
          const headers: Record<string, string> = {
            'Content-Type': 'application/json',
          };
          if (ltik) {
            headers.Authorization = `Bearer ${ltik}`;
          }
          const res = await fetch('/api/lti/proposals', {
            method: 'POST',
            headers,
            body: JSON.stringify(proposalBody),
          });
          const data = await res.json();
          if (!res.ok || !data?.success) {
            return { success: false, error: data?.error || 'Error enviando propuesta LTI.' };
          }
          return { success: true, proposal: data.proposal };
        } catch (err: any) {
          return { success: false, error: err?.message || 'Error de conexión LTI.' };
        }
      }

      return { success: false, error: 'Modo autónomo usa el endpoint local estándar.' };
    },
    [mode, ltik, tenantId, classId, userId, fullName, grade]
  );

  const effectiveGradeForCycle = isGoverned ? grade : runtimeGrade || grade;
  const detectedCycle = useMemo(
    () => resolveCycleFromGrade(effectiveGradeForCycle),
    [effectiveGradeForCycle]
  );
  const activeCycle: PrimaryCycle = previewCycleOverride ?? detectedCycle;

  useEffect(() => {
    try {
      localStorage.setItem('oculux_cycle3_theme', cycleTheme);
    } catch {}
  }, [cycleTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-cycle', String(activeCycle));
    if (activeCycle === 3 && cycleTheme === 'dark') {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
  }, [activeCycle, cycleTheme]);

  const effectiveClassPolicy = useMemo<OculuxClassPolicy>(() => {
    if (!isGoverned) {
      return { authorizedModules: ALL_STUDENT_MODULES };
    }
    return classPolicy;
  }, [isGoverned, classPolicy]);

  const value: BridgeState = {
    mode,
    ready,
    ltik,
    platformId,
    courseId,
    tenantId,
    classId,
    userId,
    studentId,
    studentName,
    fullName,
    grade,
    roles,
    externalRoleKind: roleResolved.externalKind,
    internalRole: roleResolved.internalRole,
    canSubmitProposals,
    locale,
    classPolicy: effectiveClassPolicy,
    mappedUser,
    supervisionClassrooms,
    syncStatus,
    lastSyncedAt,
    remainingSessionSeconds,
    sessionExpired,
    isGoverned,
    activeCycle,
    detectedCycle,
    previewCycleOverride,
    setPreviewCycleOverride,
    cycleTheme,
    setCycleTheme,
    toggleCycleTheme,
    setActiveGrade,
    isModuleAuthorized,
    isModeAllowed,
    canAccessProposals,
    syncGradebookToHub,
    syncClassGradebookToHub,
    submitProposalToHub,
    registerSessionExpireHandler,
  };

  return (
    <OculuxBridgeContext.Provider value={value}>
      {children}
    </OculuxBridgeContext.Provider>
  );
};

export function useOculuxBridge(): BridgeState {
  const ctx = useContext(OculuxBridgeContext);
  if (!ctx) {
    throw new Error('useOculuxBridge must be used within OculuxBridgeProvider');
  }
  return ctx;
}

export function useOculuxBridgeOptional(): BridgeState | null {
  return useContext(OculuxBridgeContext);
}
