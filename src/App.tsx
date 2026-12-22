import React, { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { Header, MainTabType } from './components/Header';
import { MainHubView } from './components/MainHubView';
import { DedicatedConsoleLayout } from './components/DedicatedConsoleLayout';
import type { ElevaSectionMode } from './components/ElevaModuleView';
import { DuaAlertsModal } from './components/DuaAlertsModal';

const LomloeGradebookView = lazy(() =>
  import('./components/LomloeGradebookView').then((m) => ({ default: m.LomloeGradebookView }))
);
const JsonInspectorView = lazy(() =>
  import('./components/JsonInspectorView').then((m) => ({ default: m.JsonInspectorView }))
);
const TachistoscopeGameView = lazy(() =>
  import('./components/TachistoscopeGameView').then((m) => ({ default: m.TachistoscopeGameView }))
);
const ReadingDiaryView = lazy(() =>
  import('./components/ReadingDiaryView').then((m) => ({ default: m.ReadingDiaryView }))
);
const StudentProgressView = lazy(() =>
  import('./components/StudentProgressView').then((m) => ({ default: m.StudentProgressView }))
);
const UserManagementView = lazy(() =>
  import('./components/UserManagementView').then((m) => ({ default: m.UserManagementView }))
);
const ElevaModuleView = lazy(() =>
  import('./components/ElevaModuleView').then((m) => ({ default: m.ElevaModuleView }))
);
const EstrategiasLectorasView = lazy(() =>
  import('./components/EstrategiasLectorasView').then((m) => ({ default: m.EstrategiasLectorasView }))
);
const AnalyticsDashboardView = lazy(() =>
  import('./components/AnalyticsDashboardView').then((m) => ({ default: m.AnalyticsDashboardView }))
);
const SuboDeNivelView = lazy(() =>
  import('./components/SuboDeNivelView').then((m) => ({ default: m.SuboDeNivelView }))
);
const PropuestasCurricularesView = lazy(() =>
  import('./components/PropuestasCurricularesView').then((m) => ({ default: m.PropuestasCurricularesView }))
);
const OidoMaestroView = lazy(() =>
  import('./components/OidoMaestroView').then((m) => ({ default: m.OidoMaestroView }))
);
const DetectiveMainView = lazy(() =>
  import('./components/DetectiveMainView').then((m) => ({ default: m.DetectiveMainView }))
);
const GimnasioView = lazy(() =>
  import('./components/GimnasioView').then((m) => ({ default: m.GimnasioView }))
);
import { StudentDuaSettingsModal } from './components/StudentDuaSettingsModal';
import { LoginModal } from './components/LoginModal';
import { TeacherModeGateModal } from './components/TeacherModeGateModal';
import {
  WorkbookQrAssistantModal,
  type WorkbookAssistantSyncPayload,
} from './components/WorkbookQrAssistantModal';
import { EvaluacionLecturaCompleta, TipoMicrohabilidad, Usuario, AlertaDificultadDocente, Aula, Colegio, GradoSemaforo } from './types/assessment';
import { ALUMNOS_DEMO, TEXTOS_LECTURA_DEFAULT } from './data/lomloeData';
import { generarEvaluacionRespaldo } from './utils/pedagogicalEngine';
import { logoutFirebase } from './firebase/config';
import { isTeacherOrAdminRole, isTranslatorRole, safeReadGradebookAlumnos } from './utils/gameStateGuard';
import {
  clearOculuxSession,
  getOculuxAuthHeaders,
  saveOculuxSession,
  setOculuxImpersonatedUserId,
  setOculuxPreviewRole,
} from './utils/authHeaders';
import { isSuperAdminEmail, buildSuperAdminProfile } from './config/superAdmins';
import { Clock, Lock } from 'lucide-react';
import {
  normalizeSchoolModuleAccess,
  resolveAllowedModulesForStudent,
  resolveClassroomAllowedModules,
  resolveCourseAllowedModules,
  tabToModuloAlumnoId,
} from './utils/moduleAccess';
import { MODULE_TEXTS, useTranslation } from './i18n';
import {
  recordGradebookEvidenceMeta,
  useOculuxBridge,
} from './context/OculuxContextBridge';

interface AlumnoFila {
  id: string;
  nombre: string;
  calificaciones: Record<string, GradoSemaforo[]>;
}

const ALUMNOS_INICIALES: AlumnoFila[] = [
  {
    id: 'alum_1',
    nombre: 'Lucas Mateo',
    calificaciones: {
      lengua_ce3: ['Naranja', null, null],
      lengua_ce2: ['Amarillo', null, null],
    },
  },
  {
    id: 'alum_2',
    nombre: 'Sofía Navarro',
    calificaciones: {
      lengua_ce3: ['Verde', 'Verde', null],
      lengua_ce2: ['Verde', null, null],
    },
  },
  {
    id: 'alum_3',
    nombre: 'Martín Vega',
    calificaciones: {
      lengua_ce3: ['Amarillo', null, null],
      lengua_ce2: ['Amarillo', null, null],
    },
  },
  {
    id: 'alum_4',
    nombre: 'Elena Castillo',
    calificaciones: {
      lengua_ce3: ['Verde', null, null],
      lengua_ce2: ['Verde', 'Amarillo', null],
    },
  },
  {
    id: 'alum_5',
    nombre: 'Hugo Serrano',
    calificaciones: {
      lengua_ce3: ['Amarillo', null, null],
    },
  },
];

// Usuarios sembrados para conmutación inmediata de perfiles (5 roles)
const USUARIOS_DEMO: Usuario[] = [
  {
    id: 'usr_alum_1',
    nombre: 'Lucas',
    apellidos: 'Mateo',
    email: 'lucas.mateo@alumno.ceipsanisidro.es',
    rol: 'alumno',
    colegioId: 'col_1',
    aulaId: 'aula_1',
    curso: '2º Primaria',
    activo: true,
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
    activo: true,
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
  },
  {
    id: 'usr_coord_1',
    nombre: 'Marta',
    apellidos: 'Beltrán',
    email: 'm.beltran@ceipsanisidro.es',
    rol: 'coordinador_etapa',
    colegioId: 'col_1',
    activo: true,
  },
  {
    id: 'usr_super_1',
    nombre: 'Don Fernando',
    apellidos: 'Mendoza',
    email: 'direccion.general@rededucativa.es',
    rol: 'super_admin',
    activo: true,
  },
];

const TEACHER_ONLY_TABS: MainTabType[] = [
  'cuaderno',
  'analiticas',
  'analitica_alumno',
  'gestion',
  'json',
  'propuestas_curriculares',
];

const TEACHER_TAB_LABELS: Record<string, string> = {
  cuaderno: 'Cuaderno docente · Matemáticas',
  analiticas: 'Panel del Profesor y Analíticas',
  analitica_alumno: 'Panel del Profesor · Análisis por Alumno',
  gestion: 'Gestión de Usuarios y Aulas',
  json: 'Inspector JSON Curricular',
  propuestas_curriculares: 'Propuestas Curriculares',
};

const STUDENT_GAME_TABS: MainTabType[] = [
  'gimnasio',
  'eleva',
  'evaluador',
  'taquitoscopio',
  'estrategias',
  'oido_maestro',
  'subo_nivel',
  'detective',
  'diario',
];

export default function App() {
  const { locale, t, pick } = useTranslation();
  const modTexts = MODULE_TEXTS[locale];
  const teacherTabLabels = useMemo<Record<string, string>>(
    () => ({
      cuaderno: t('header.tabs.cuaderno'),
      analiticas: t('header.tabs.analiticas'),
      analitica_alumno: t('header.tabs.analiticas'),
      gestion: t('header.tabs.gestion'),
      json: t('header.tabs.json'),
      propuestas_curriculares: t('header.tabs.propuestas_curriculares'),
    }),
    [t]
  );
  const [currentTab, setCurrentTab] = useState<MainTabType>('inicio');
  const [elevaSection, setElevaSection] = useState<ElevaSectionMode>('misiones');
  const [elevaSectionKey, setElevaSectionKey] = useState<number>(0);
  const [cursoActual, setCursoActual] = useState<string>('2º Primaria');
  const [trimestreActual, setTrimestreActual] = useState<number>(1);
  const [teacherModeUnlocked, setTeacherModeUnlocked] = useState<boolean>(false);
  const [pendingTeacherTab, setPendingTeacherTab] = useState<MainTabType | null>(null);
  const [selectedAnalyticsStudentRef, setSelectedAnalyticsStudentRef] = useState<{
    id?: string;
    nombre?: string;
  } | null>(null);
  const [accessRestriction, setAccessRestriction] = useState<{
    permitido: boolean;
    motivo?: string;
    minutosUsadosHoy?: number;
  } | null>(null);
  const [qrAssistantTokenFromUrl, setQrAssistantTokenFromUrl] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('workbook') || params.get('wb_qr') || null;
    } catch {
      return null;
    }
  });
  const [qrWorkModelIdFromUrl, setQrWorkModelIdFromUrl] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('wm') || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('workbook') || url.searchParams.has('wb_qr') || url.searchParams.has('wm')) {
        url.searchParams.delete('workbook');
        url.searchParams.delete('wb_qr');
        url.searchParams.delete('wm');
        const nextSearch = url.searchParams.toString();
        const cleanedUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
        window.history.replaceState({}, document.title, cleanedUrl);
      }
    } catch {}
  }, []);

  const bridge = useOculuxBridge();
  const initialSessionLandingAppliedRef = useRef<string | null>(null);

  // Usuario y Rol Activo (requiere autenticación previa en modo autónomo; en LTI/Portal se inyecta desde el puente)
  const [availableUsers, setAvailableUsers] = useState<Usuario[]>([]);
  const [currentUser, setCurrentUser] = useState<Usuario | null>(() => {
    if (bridge.isGoverned) {
      return bridge.mappedUser;
    }
    try {
      const savedEmail = localStorage.getItem('oculux_user_email');
      if (savedEmail) {
        if (isSuperAdminEmail(savedEmail)) {
          return buildSuperAdminProfile(savedEmail);
        }
        const found = USUARIOS_DEMO.find((u) => u.email.toLowerCase() === savedEmail.toLowerCase());
        if (found) return found;
      }
    } catch {}
    return null;
  });
  const [mostrarLoginModal, setMostrarLoginModal] = useState<boolean>(() => {
    if (bridge.isGoverned) return false;
    try {
      return !localStorage.getItem('oculux_user_email');
    } catch {
      return true;
    }
  });

  const [impersonationStack, setImpersonationStack] = useState<Usuario[]>([]);

  const handleLogout = async () => {
    try {
      await logoutFirebase();
    } catch {}
    clearOculuxSession();
    setTeacherModeUnlocked(false);
    setPendingTeacherTab(null);
    setCurrentUser(null);
    setImpersonationStack([]);
    setMostrarLoginModal(true);
  };

  const handleImpersonateUser = (targetUser: Usuario) => {
    if (currentUser) {
      setImpersonationStack((prev) => [...prev, currentUser]);
    }
    setOculuxPreviewRole(null);
    setOculuxImpersonatedUserId(targetUser.id);
    setAvailableUsers([targetUser]);
    setAvailableClassrooms([]);
    lastDefaultAulaUserIdRef.current = null;
    setSelectedAulaId(targetUser.aulaPredeterminadaId || '');
    setCurrentUser(targetUser);
    if (targetUser.rol === 'translator') {
      setTeacherModeUnlocked(false);
      setPendingTeacherTab(null);
      setCurrentTab('propuestas_curriculares');
    } else if (targetUser.rol === 'alumno') {
      setTeacherModeUnlocked(false);
      setPendingTeacherTab(null);
      if (TEACHER_ONLY_TABS.includes(currentTab)) {
        setCurrentTab('inicio');
      }
      if (targetUser.curso) {
        setCursoActual(targetUser.curso);
      }
    }
  };

  const handleRevertImpersonation = () => {
    if (impersonationStack.length > 0) {
      const previousUser = impersonationStack[impersonationStack.length - 1];
      const nextStack = impersonationStack.slice(0, -1);
      setImpersonationStack(nextStack);
      setOculuxPreviewRole(null);
      setOculuxImpersonatedUserId(nextStack.length > 0 ? previousUser.id : null);
      setAvailableUsers([previousUser]);
      setAvailableClassrooms([]);
      lastDefaultAulaUserIdRef.current = null;
      setSelectedAulaId(previousUser.aulaPredeterminadaId || '');
      setCurrentUser(previousUser);
      if (previousUser.rol === 'translator') {
        setTeacherModeUnlocked(false);
        setCurrentTab('propuestas_curriculares');
      } else if (previousUser.rol === 'alumno') {
        setTeacherModeUnlocked(false);
        if (TEACHER_ONLY_TABS.includes(currentTab)) {
          setCurrentTab('inicio');
        }
      }
    }
  };

  const handleResetToOriginalUser = () => {
    if (impersonationStack.length > 0) {
      const rootUser = impersonationStack[0];
      setImpersonationStack([]);
      setOculuxPreviewRole(null);
      setOculuxImpersonatedUserId(null);
      setAvailableUsers([rootUser]);
      setAvailableClassrooms([]);
      lastDefaultAulaUserIdRef.current = null;
      setSelectedAulaId(rootUser.aulaPredeterminadaId || '');
      setCurrentUser(rootUser);
      if (rootUser.rol === 'translator') {
        setTeacherModeUnlocked(false);
        setCurrentTab('propuestas_curriculares');
      } else if (rootUser.rol === 'alumno') {
        setTeacherModeUnlocked(false);
        if (TEACHER_ONLY_TABS.includes(currentTab)) {
          setCurrentTab('inicio');
        }
      }
    }
  };

  // Sincronización automática del curso matriculado para alumnos (no modificable)
  useEffect(() => {
    if (bridge.isGoverned) {
      setCursoActual(bridge.grade);
      return;
    }
    if (currentUser && currentUser.rol === 'alumno' && currentUser.curso) {
      setCursoActual(currentUser.curso);
    }
  }, [bridge.isGoverned, bridge.grade, currentUser]);

  // Sincronización de identidad, rol y ruta inicial desde OculuxContextBridge (Portal / Moodle LTI)
  useEffect(() => {
    if (!bridge.isGoverned) return;
    setMostrarLoginModal(false);
    if (!bridge.ready || !bridge.mappedUser) return;

    setCurrentUser(bridge.mappedUser);
    const isTeacher = isTeacherOrAdminRole(bridge.mappedUser.rol);
    setTeacherModeUnlocked(isTeacher);
    setPendingTeacherTab(null);
    setImpersonationStack([]);
    setUsersLoaded(true);

    const sessionKey = `${bridge.mode}:${bridge.mappedUser.id}:${bridge.externalRoleKind}`;
    if (initialSessionLandingAppliedRef.current !== sessionKey) {
      initialSessionLandingAppliedRef.current = sessionKey;
      if (bridge.externalRoleKind === 'teacher' || bridge.externalRoleKind === 'coordinator') {
        setCurrentTab('cuaderno');
      } else {
        setCurrentTab('inicio');
      }
    }
  }, [bridge.isGoverned, bridge.ready, bridge.mode, bridge.mappedUser, bridge.externalRoleKind]);

  // Verificación de horario y límite diario para alumnos al entrar en juegos (solo autónomo)
  useEffect(() => {
    if (bridge.isGoverned) {
      setAccessRestriction(null);
      return;
    }
    if (!currentUser || currentUser.rol !== 'alumno' || !STUDENT_GAME_TABS.includes(currentTab)) {
      setAccessRestriction(null);
      return;
    }
    let cancelled = false;
    fetch('/api/access-control/check', { headers: getOculuxAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (!cancelled && d && typeof d.permitido === 'boolean') {
          setAccessRestriction(d);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [bridge.isGoverned, currentUser?.id, currentUser?.rol, currentTab]);

  const handleUserLoggedIn = (user: Usuario) => {
    const isJASalvador = isSuperAdminEmail(user.email);
    const effectiveUser: Usuario = isJASalvador ? { ...user, rol: 'super_admin' } : user;
    setOculuxPreviewRole(null);
    setOculuxImpersonatedUserId(null);
    setAvailableUsers([effectiveUser]);
    setAvailableClassrooms([]);
    lastDefaultAulaUserIdRef.current = null;
    if (effectiveUser.rol === 'profesor') {
      setSelectedAulaId(effectiveUser.aulaPredeterminadaId || '');
    }
    setCurrentUser(effectiveUser);
    setImpersonationStack([]);
    const isTeacher = isTeacherOrAdminRole(effectiveUser.rol);
    setTeacherModeUnlocked(isTeacher);
    setPendingTeacherTab(null);

    saveOculuxSession(effectiveUser);

    // Restricción estricta de navegación para traductores y alumnos
    if (effectiveUser.rol === 'translator') {
      setCurrentTab('propuestas_curriculares');
    } else if (effectiveUser.rol === 'alumno') {
      if (TEACHER_ONLY_TABS.includes(currentTab)) {
        setCurrentTab('inicio');
      }
      if (effectiveUser.curso) {
        setCursoActual(effectiveUser.curso);
      }
    }
    setMostrarLoginModal(false);
  };

  const handleSwitchUserFromHeader = (user: Usuario) => {
    const isSameUserRoleSwitch = Boolean(currentUser && user.id === currentUser.id);
    if (isSameUserRoleSwitch) {
      setOculuxPreviewRole(user.rol);
    } else {
      setOculuxPreviewRole(null);
      setOculuxImpersonatedUserId(user.id);
    }
    setAvailableUsers([user]);
    setAvailableClassrooms([]);
    lastDefaultAulaUserIdRef.current = null;
    setSelectedAulaId(user.aulaPredeterminadaId || '');
    setCurrentUser(user);
    const isTeacher = isTeacherOrAdminRole(user.rol);
    setTeacherModeUnlocked(isTeacher);
    setPendingTeacherTab(null);
    if (user.rol === 'translator') {
      setCurrentTab('propuestas_curriculares');
    } else if (user.rol === 'alumno') {
      if (TEACHER_ONLY_TABS.includes(currentTab)) {
        setCurrentTab('inicio');
      }
      if (user.curso) {
        setCursoActual(user.curso);
      }
    }
  };

  // Colegios y aulas disponibles para resolver jerarquía de acceso a módulos
  const [schools, setSchools] = useState<Colegio[]>([]);
  const [availableClassrooms, setAvailableClassrooms] = useState<Aula[]>([]);

  const allowedStudentModules = useMemo(() => {
    const base = resolveAllowedModulesForStudent(currentUser, schools, availableClassrooms);
    if (bridge.isGoverned && bridge.classPolicy.authorizedModules) {
      const policySet = new Set(bridge.classPolicy.authorizedModules);
      return base.filter((m) => policySet.has(m));
    }
    return base;
  }, [currentUser, schools, availableClassrooms, bridge.isGoverned, bridge.classPolicy.authorizedModules]);

  // Guardia reactiva si un alumno o usuario gobernado queda en un módulo/pestaña bloqueada
  useEffect(() => {
    if (!currentUser) return;

    if (bridge.isGoverned) {
      const fallbackTab: MainTabType =
        bridge.externalRoleKind === 'student' ? 'inicio' : 'cuaderno';
      if (currentTab === 'gestion') {
        setCurrentTab(fallbackTab);
        return;
      }
      if (
        currentTab === 'propuestas_curriculares' &&
        !bridge.canAccessProposals(currentUser)
      ) {
        setCurrentTab(fallbackTab);
        return;
      }
      if (currentTab === 'evaluador' && !bridge.isModuleAuthorized('eleva')) {
        setCurrentTab(fallbackTab);
        return;
      }
      const modIdGov = tabToModuloAlumnoId(currentTab);
      if (modIdGov && !bridge.isModuleAuthorized(modIdGov)) {
        setCurrentTab(fallbackTab);
        return;
      }
    }

    if (isTranslatorRole(currentUser.rol)) {
      if (currentTab !== 'propuestas_curriculares') {
        setCurrentTab('propuestas_curriculares');
      }
      return;
    }

    if (currentUser.rol !== 'alumno') return;
    if (TEACHER_ONLY_TABS.includes(currentTab)) {
      setCurrentTab('inicio');
      return;
    }
    const modId = tabToModuloAlumnoId(currentTab);
    if (modId && !allowedStudentModules.includes(modId)) {
      setCurrentTab('inicio');
    }
  }, [
    bridge.isGoverned,
    bridge.externalRoleKind,
    bridge.canAccessProposals,
    bridge.isModuleAuthorized,
    currentUser,
    currentTab,
    allowedStudentModules,
  ]);

  const handleGuardedTabChange = (targetTab: MainTabType) => {
    if (isTranslatorRole(currentUser?.rol)) {
      setCurrentTab('propuestas_curriculares');
      return;
    }
    if (bridge.isGoverned) {
      if (targetTab === 'gestion') return;
      if (
        targetTab === 'propuestas_curriculares' &&
        !bridge.canAccessProposals(currentUser)
      ) {
        return;
      }
    }

    if (targetTab === 'evaluador') {
      if (
        (currentUser?.rol === 'alumno' && !allowedStudentModules.includes('eleva')) ||
        (bridge.isGoverned && !bridge.isModuleAuthorized('eleva'))
      ) {
        return;
      }
      setElevaSection('misiones');
      setElevaSectionKey((k) => k + 1);
      setCurrentTab('eleva');
      return;
    }
    if (TEACHER_ONLY_TABS.includes(targetTab)) {
      if (!isTeacherOrAdminRole(currentUser?.rol)) {
        setCurrentTab('inicio');
        return;
      }
      if (isTeacherOrAdminRole(currentUser?.rol)) {
        setTeacherModeUnlocked(true);
        setCurrentTab(targetTab);
        return;
      }
      if (!teacherModeUnlocked) {
        setPendingTeacherTab(targetTab);
        return;
      }
    }
    const modId = tabToModuloAlumnoId(targetTab);
    if (bridge.isGoverned && modId && !bridge.isModuleAuthorized(modId)) {
      return;
    }
    if (currentUser?.rol === 'alumno') {
      if (modId && !allowedStudentModules.includes(modId)) {
        setCurrentTab('inicio');
        return;
      }
    }
    setCurrentTab(targetTab);
  };

  const handleAbrirAnaliticaAlumno = (ref: { id?: string; nombre?: string }) => {
    setSelectedAnalyticsStudentRef(ref);
    handleGuardedTabChange('analitica_alumno');
  };

  // Palabras para el Taquitoscopio pasadas desde la lectura activa
  const [palabrasTaquitoscopioActivas, setPalabrasTaquitoscopioActivas] = useState<string[]>([]);
  const [palabrasDistractorasActivas, setPalabrasDistractorasActivas] = useState<string[]>([]);

  // Estado de evaluación activa
  const [evaluacionActual, setEvaluacionActual] = useState<EvaluacionLecturaCompleta | null>(null);
  const [alumnoSeleccionadoParaEvaluar, setAlumnoSeleccionadoParaEvaluar] = useState<string | null>(null);
  const [alumnoEvaluadoInfo, setAlumnoEvaluadoInfo] = useState<{
    nombre: string;
    curso: string;
    edad: number;
    textoTitulo: string;
  } | null>(null);

  const [usersLoaded, setUsersLoaded] = useState<boolean>(false);
  const lastDefaultAulaUserIdRef = useRef<string | null>(null);
  const [selectedAulaId, setSelectedAulaId] = useState<string>(() => {
    try {
      return localStorage.getItem('oculux_cuaderno_aula_id') || '';
    } catch {
      return '';
    }
  });

  const accessibleClassrooms = useMemo<Aula[]>(() => {
    if (bridge.isGoverned) {
      return bridge.supervisionClassrooms;
    }

    let list: Aula[] = [];
    if (availableClassrooms.length > 0 && currentUser) {
      if (currentUser.rol === 'profesor') {
        list = availableClassrooms.filter(
          (a) => a.profesorId === currentUser.id || a.id === currentUser.aulaId
        );
      } else if (currentUser.rol === 'coordinador_etapa') {
        const coordSchoolIds = new Set<string>(
          schools
            .filter((s) => s.id === currentUser.colegioId || s.coordinadorEtapaId === currentUser.id)
            .map((s) => s.id)
        );
        if (currentUser.colegioId) coordSchoolIds.add(currentUser.colegioId);
        list =
          coordSchoolIds.size > 0
            ? availableClassrooms.filter((a) => coordSchoolIds.has(a.colegioId))
            : [];
      } else if (currentUser.rol === 'responsable_institucion') {
        list = currentUser.colegioId
          ? availableClassrooms.filter((a) => a.colegioId === currentUser.colegioId)
          : availableClassrooms;
      } else if (currentUser.rol === 'super_admin' || currentUser.rol === 'superadmin') {
        list = currentUser.colegioId
          ? availableClassrooms.filter((a) => a.colegioId === currentUser.colegioId)
          : availableClassrooms;
      } else {
        list = availableClassrooms;
      }
    } else {
      list = availableClassrooms;
    }

    if (list.length === 0) {
      if (currentUser?.rol === 'profesor' || currentUser?.rol === 'coordinador_etapa') {
        return [];
      }
      return [
        {
          id: currentUser?.aulaId || 'aula_1',
          colegioId: currentUser?.colegioId || 'col_1',
          nombre: `${cursoActual} A`,
          curso: cursoActual,
          letra: 'A',
          profesorId: currentUser?.id || '',
          tutorNombre: currentUser
            ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
            : undefined,
          anoAcademico: '2026/2027',
          alumnosIds: [],
        },
      ];
    }
    return list;
  }, [bridge.isGoverned, bridge.supervisionClassrooms, availableClassrooms, schools, currentUser, cursoActual]);

  const activeAulaObj =
    accessibleClassrooms.find((a) => a.id === selectedAulaId) || accessibleClassrooms[0];
  const activeAulaId =
    (currentUser?.rol === 'profesor' || currentUser?.rol === 'coordinador_etapa') &&
    accessibleClassrooms.length === 0
      ? ''
      : activeAulaObj?.id || currentUser?.aulaId || 'aula_1';

  const activeSchoolObj = useMemo(() => {
    const targetSchoolId = activeAulaObj?.colegioId || currentUser?.colegioId;
    if (targetSchoolId) {
      return schools.find((s) => s.id === targetSchoolId);
    }
    if (currentUser?.rol === 'coordinador_etapa') {
      return schools.find((s) => s.coordinadorEtapaId === currentUser.id);
    }
    return undefined;
  }, [schools, activeAulaObj?.colegioId, currentUser?.colegioId, currentUser?.rol, currentUser?.id]);

  const effectiveAuthorizedModules = useMemo(() => {
    const base =
      currentUser?.rol === 'alumno'
        ? allowedStudentModules
        : activeAulaObj
        ? resolveClassroomAllowedModules(activeAulaObj, activeSchoolObj).modules
        : resolveCourseAllowedModules(activeSchoolObj, cursoActual).modules;
    if (bridge.isGoverned && bridge.classPolicy.authorizedModules) {
      const policySet = new Set(bridge.classPolicy.authorizedModules);
      return base.filter((m) => policySet.has(m));
    }
    return base;
  }, [
    currentUser?.rol,
    allowedStudentModules,
    activeAulaObj,
    activeSchoolObj,
    cursoActual,
    bridge.isGoverned,
    bridge.classPolicy.authorizedModules,
  ]);

  const allowedCoursesForWorkbook = useMemo(
    () => normalizeSchoolModuleAccess(activeSchoolObj?.accesoModulos).cursosHabilitados,
    [activeSchoolObj?.accesoModulos]
  );

  const activeSchoolName = activeSchoolObj?.nombre;
  const activeClassroomName = activeAulaObj?.nombre;

  const accessibleStudents = useMemo<Usuario[]>(() => {
    const allStudents = availableUsers.filter((u) => u.rol === 'alumno');
    if (currentUser?.rol === 'coordinador_etapa') {
      const coordSchoolIds = new Set<string>(
        schools
          .filter((s) => s.id === currentUser.colegioId || s.coordinadorEtapaId === currentUser.id)
          .map((s) => s.id)
      );
      if (currentUser.colegioId) coordSchoolIds.add(currentUser.colegioId);
      if (coordSchoolIds.size === 0) return [];
      const allowedIds = new Set(accessibleClassrooms.map((a) => a.id));
      const enrolledIds = new Set(
        accessibleClassrooms.flatMap((a) => (Array.isArray(a.alumnosIds) ? a.alumnosIds : []))
      );
      return allStudents.filter(
        (u) =>
          (Boolean(u.colegioId) && coordSchoolIds.has(u.colegioId!)) ||
          (Boolean(u.aulaId) && allowedIds.has(u.aulaId!)) ||
          enrolledIds.has(u.id)
      );
    }
    if (currentUser?.rol !== 'profesor') return allStudents;
    if (accessibleClassrooms.length === 0) return [];
    const allowedIds = new Set(accessibleClassrooms.map((a) => a.id));
    const enrolledIds = new Set(
      accessibleClassrooms.flatMap((a) => (Array.isArray(a.alumnosIds) ? a.alumnosIds : []))
    );
    return allStudents.filter(
      (u) => (u.aulaId && allowedIds.has(u.aulaId)) || enrolledIds.has(u.id)
    );
  }, [availableUsers, schools, currentUser?.id, currentUser?.rol, currentUser?.colegioId, accessibleClassrooms]);

  useEffect(() => {
    if (!currentUser) return;
    if (accessibleClassrooms.length === 0) return;

    const needsTeacherDefault =
      currentUser.rol === 'profesor' &&
      lastDefaultAulaUserIdRef.current !== currentUser.id;

    const isValid = accessibleClassrooms.some((a) => a.id === selectedAulaId);
    if (needsTeacherDefault || !isValid) {
      const preferred =
        accessibleClassrooms.find((a) => a.id === currentUser.aulaPredeterminadaId) ||
        accessibleClassrooms.find((a) => a.id === currentUser.aulaId) ||
        accessibleClassrooms[0];
      if (preferred) {
        if (currentUser.rol === 'profesor') {
          lastDefaultAulaUserIdRef.current = currentUser.id;
        }
        setSelectedAulaId(preferred.id);
        if (preferred.curso && currentUser.rol === 'profesor') {
          setCursoActual(preferred.curso);
        }
        try {
          localStorage.setItem('oculux_cuaderno_aula_id', preferred.id);
        } catch {}
      }
    }
  }, [currentUser?.id, currentUser?.rol, currentUser?.aulaPredeterminadaId, accessibleClassrooms, selectedAulaId]);

  const handleSeleccionarAula = (aulaId: string) => {
    setSelectedAulaId(aulaId);
    try {
      localStorage.setItem('oculux_cuaderno_aula_id', aulaId);
    } catch {}
    const targetAula = accessibleClassrooms.find((a) => a.id === aulaId);
    if (targetAula?.curso && targetAula.curso !== cursoActual) {
      setCursoActual(targetAula.curso);
    }
  };

  // Alumnos del cuaderno organizados por aula y trimestre (1º, 2º, 3º) manteniendo lista común por clase
  const [alumnosPorAulaYTrimestre, setAlumnosPorAulaYTrimestre] = useState<
    Record<string, Record<number, AlumnoFila[]>>
  >(() => {
    try {
      const savedByAula = localStorage.getItem('oculux_alumnos_por_aula_v1');
      if (savedByAula) {
        const parsed = JSON.parse(savedByAula);
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return parsed;
        }
      }
    } catch {}

    const readTri = (tri: number, fallback: AlumnoFila[]): AlumnoFila[] => {
      try {
        const raw = localStorage.getItem(`oculux_alumnos_t${tri}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
      return fallback;
    };
    const t1 = readTri(1, safeReadGradebookAlumnos(ALUMNOS_INICIALES));
    const emptyRoster = t1.map((a) => ({ id: a.id, nombre: a.nombre, calificaciones: {} }));
    const t2 = readTri(2, emptyRoster);
    const t3 = readTri(3, emptyRoster);
    return {
      aula_1: { 1: t1, 2: t2, 3: t3 },
    };
  });

  const alumnosPorAulaRef = useRef(alumnosPorAulaYTrimestre);
  alumnosPorAulaRef.current = alumnosPorAulaYTrimestre;

  // Asegurar en modo gobernado que el alumno activo exista en su aula para sincronizar con su studentId externo
  useEffect(() => {
    if (!bridge.isGoverned || !bridge.ready || !currentUser) return;
    if (bridge.externalRoleKind !== 'student') return;
    const extId = bridge.studentId || currentUser.id;
    const extName = (
      bridge.studentName ||
      `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim()
    ).trim();
    if (!extId || !extName || !activeAulaId) return;

    setAlumnosPorAulaYTrimestre((prevMap) => {
      const prevAula = prevMap[activeAulaId] || { 1: [], 2: [], 3: [] };
      let changed = false;
      const nextAula: Record<number, AlumnoFila[]> = { ...prevAula };
      ([1, 2, 3] as const).forEach((tri) => {
        const list = prevAula[tri] || [];
        const exists = list.some(
          (al) =>
            al.id === extId ||
            al.nombre.trim().toLowerCase() === extName.toLowerCase()
        );
        if (!exists) {
          nextAula[tri] = [...list, { id: extId, nombre: extName, calificaciones: {} }];
          changed = true;
        }
      });
      return changed ? { ...prevMap, [activeAulaId]: nextAula } : prevMap;
    });
  }, [
    bridge.isGoverned,
    bridge.ready,
    bridge.externalRoleKind,
    bridge.studentId,
    bridge.studentName,
    currentUser,
    activeAulaId,
  ]);

  // Inicializar automáticamente la lista de alumnos de cada aula accesible cuando cargan aulas y usuarios
  useEffect(() => {
    if (!usersLoaded || accessibleClassrooms.length === 0) return;

    setAlumnosPorAulaYTrimestre((prevMap) => {
      let changed = false;
      const nextMap = { ...prevMap };

      accessibleClassrooms.forEach((aula) => {
        if (nextMap[aula.id]) return;

        const matchingStudents = availableUsers.filter(
          (u) =>
            u.rol === 'alumno' &&
            (u.aulaId === aula.id ||
              (Array.isArray(aula.alumnosIds) && aula.alumnosIds.includes(u.id)))
        );

        const baseRoster: AlumnoFila[] = matchingStudents.map((u) => ({
          id: u.id,
          nombre: `${u.nombre} ${u.apellidos || ''}`.trim(),
          calificaciones: {},
        }));

        nextMap[aula.id] = {
          1: baseRoster.map((a) => ({ ...a, calificaciones: {} })),
          2: baseRoster.map((a) => ({ ...a, calificaciones: {} })),
          3: baseRoster.map((a) => ({ ...a, calificaciones: {} })),
        };
        changed = true;
      });

      return changed ? nextMap : prevMap;
    });
  }, [usersLoaded, accessibleClassrooms, availableUsers]);

  const activeAulaTrimestres = alumnosPorAulaYTrimestre[activeAulaId] || {
    1: [],
    2: [],
    3: [],
  };
  const alumnos =
    currentUser?.rol === 'profesor' && accessibleClassrooms.length === 0
      ? []
      : activeAulaTrimestres[trimestreActual] || activeAulaTrimestres[1] || [];

  const setAlumnos = (
    updater: AlumnoFila[] | ((prev: AlumnoFila[]) => AlumnoFila[]),
    targetAulaIdOverride?: string
  ) => {
    const targetAulaId = targetAulaIdOverride || activeAulaId;
    if (!targetAulaId) return;
    setAlumnosPorAulaYTrimestre((prevMap) => {
      const prevAulaMap = prevMap[targetAulaId] || { 1: [], 2: [], 3: [] };
      const currentList = prevAulaMap[trimestreActual] || prevAulaMap[1] || [];
      const nextList = typeof updater === 'function' ? updater(currentList) : updater;

      // Sincronizar nuevos alumnos añadidos al roster con el resto de trimestres de esa clase sin borrar sus notas
      const updatedAulaMap: Record<number, AlumnoFila[]> = {
        ...prevAulaMap,
        [trimestreActual]: nextList,
      };
      ([1, 2, 3] as const).forEach((tri) => {
        if (tri === trimestreActual) return;
        const existingTri = prevAulaMap[tri] || [];
        const syncedTri: AlumnoFila[] = nextList.map((al) => {
          const match = existingTri.find(
            (e) =>
              e.id === al.id ||
              e.nombre.trim().toLowerCase() === al.nombre.trim().toLowerCase()
          );
          return match
            ? { ...match, nombre: al.nombre }
            : { id: al.id, nombre: al.nombre, calificaciones: {} };
        });
        updatedAulaMap[tri] = syncedTri;
      });
      return {
        ...prevMap,
        [targetAulaId]: updatedAulaMap,
      };
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        'oculux_alumnos_por_aula_v1',
        JSON.stringify(alumnosPorAulaYTrimestre)
      );
      const currentAulaData = alumnosPorAulaYTrimestre[activeAulaId] || {
        1: [],
        2: [],
        3: [],
      };
      ([1, 2, 3] as const).forEach((tri) => {
        localStorage.setItem(
          `oculux_alumnos_t${tri}`,
          JSON.stringify(currentAulaData[tri] || [])
        );
      });
      localStorage.setItem(
        'oculux_alumnos',
        JSON.stringify(currentAulaData[trimestreActual] || [])
      );
    } catch {}
  }, [alumnosPorAulaYTrimestre, activeAulaId, trimestreActual]);

  // Alertas tempranas de dificultad docente y ajustes DUA
  const [alertas, setAlertas] = useState<AlertaDificultadDocente[]>([]);
  const [mostrarAlertasModal, setMostrarAlertasModal] = useState<boolean>(false);
  const [studentParaDuaModal, setStudentParaDuaModal] = useState<Usuario | null>(null);

  const cargarAlertas = () => {
    if (!currentUser || !isTeacherOrAdminRole(currentUser.rol)) {
      setAlertas([]);
      return;
    }
    fetch('/api/alerts', { headers: getOculuxAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.alerts) {
          setAlertas(data.alerts);
        }
      })
      .catch(() => {});
  };

  // 1. Verificar sesión real contra /api/auth/me al arrancar (solo en modo autónomo)
  useEffect(() => {
    if (bridge.isGoverned) return;
    const savedEmail = localStorage.getItem('oculux_user_email');
    if (!savedEmail) return;

    fetch('/api/auth/me', { headers: getOculuxAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data.user && data.user.activo !== false) {
          saveOculuxSession(data.user, data.sessionToken);
          handleUserLoggedIn(data.user);
        } else {
          clearOculuxSession();
          setCurrentUser(null);
          setMostrarLoginModal(true);
        }
      })
      .catch(() => {});
  }, [bridge.isGoverned]);

  const refreshOrganizationData = () => {
    if (!currentUser || isTranslatorRole(currentUser.rol)) return;
    const headers = getOculuxAuthHeaders();

    fetch('/api/schools', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.schools)) {
          setSchools(data.schools);
        }
      })
      .catch(() => {});

    fetch('/api/classrooms', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.classrooms)) {
          setAvailableClassrooms(data.classrooms);
        }
      })
      .catch(() => {});
  };

  const handleUsersUpdated = (event?: {
    type: 'created' | 'updated' | 'deleted';
    user?: Usuario;
    deletedId?: string;
  }) => {
    if (!currentUser) return;
    const headers = getOculuxAuthHeaders();

    fetch('/api/users', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.users)) {
          setAvailableUsers(data.users);
        }
      })
      .catch(() => {});

    refreshOrganizationData();

    if (!event) return;

    if (event.type === 'deleted' && event.deletedId) {
      const removedId = event.deletedId;
      setAlumnosPorAulaYTrimestre((prevMap) => {
        const nextMap: Record<string, Record<number, AlumnoFila[]>> = {};
        Object.entries(prevMap).forEach(([aulaKey, tris]) => {
          nextMap[aulaKey] = {
            1: (tris[1] || []).filter((al) => al.id !== removedId),
            2: (tris[2] || []).filter((al) => al.id !== removedId),
            3: (tris[3] || []).filter((al) => al.id !== removedId),
          };
        });
        return nextMap;
      });
      return;
    }

    if (event.type === 'updated' && event.user) {
      const updatedUser = event.user;
      const fullName = `${updatedUser.nombre} ${updatedUser.apellidos || ''}`.trim();
      setAlumnosPorAulaYTrimestre((prevMap) => {
        const nextMap: Record<string, Record<number, AlumnoFila[]>> = {};
        Object.entries(prevMap).forEach(([aulaKey, tris]) => {
          const updatedTris: Record<number, AlumnoFila[]> = { 1: [], 2: [], 3: [] };
          ([1, 2, 3] as const).forEach((tri) => {
            const list = tris[tri] || [];
            if (updatedUser.aulaId && aulaKey !== updatedUser.aulaId) {
              updatedTris[tri] = list.filter((al) => al.id !== updatedUser.id);
            } else {
              const exists = list.some((al) => al.id === updatedUser.id);
              if (exists) {
                updatedTris[tri] = list.map((al) =>
                  al.id === updatedUser.id ? { ...al, nombre: fullName } : al
                );
              } else if (updatedUser.aulaId === aulaKey) {
                updatedTris[tri] = [
                  ...list,
                  { id: updatedUser.id, nombre: fullName, calificaciones: {} },
                ];
              } else {
                updatedTris[tri] = list;
              }
            }
          });
          nextMap[aulaKey] = updatedTris;
        });
        return nextMap;
      });
      return;
    }

    if (event.type === 'created' && event.user && event.user.aulaId) {
      const createdUser = event.user;
      const targetAulaId = createdUser.aulaId!;
      const fullName = `${createdUser.nombre} ${createdUser.apellidos || ''}`.trim();
      setAlumnosPorAulaYTrimestre((prevMap) => {
        const prevAula = prevMap[targetAulaId];
        if (!prevAula) return prevMap;
        const nextAula: Record<number, AlumnoFila[]> = { ...prevAula };
        ([1, 2, 3] as const).forEach((tri) => {
          const list = prevAula[tri] || [];
          if (!list.some((al) => al.id === createdUser.id)) {
            nextAula[tri] = [
              ...list,
              { id: createdUser.id, nombre: fullName, calificaciones: {} },
            ];
          }
        });
        return { ...prevMap, [targetAulaId]: nextAula };
      });
    }
  };

  // 2. Cargar usuarios, colegios, aulas y alertas protegidas una vez autenticado (solo en modo autónomo)
  useEffect(() => {
    if (!currentUser) {
      setAlertas([]);
      return;
    }
    if (bridge.isGoverned || isTranslatorRole(currentUser.rol)) {
      setAlertas([]);
      setUsersLoaded(true);
      return;
    }

    const headers = getOculuxAuthHeaders();

    fetch('/api/users', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.users)) {
          setAvailableUsers(data.users);
        }
      })
      .catch(() => {})
      .finally(() => {
        setUsersLoaded(true);
      });

    refreshOrganizationData();
    cargarAlertas();
  }, [bridge.isGoverned, currentUser?.id, currentUser?.rol]);

  // Guardar progreso y sincronizar Cuaderno docente antes de cerrar por límite de sesión
  useEffect(() => {
    if (!bridge.isGoverned) {
      bridge.registerSessionExpireHandler(null);
      return;
    }
    bridge.registerSessionExpireHandler(async () => {
      await bridge.syncClassGradebookToHub({
        students: alumnos,
        grade: activeAulaObj?.curso || cursoActual,
        aulaId: activeAulaId,
        trimestre: trimestreActual,
      });
    });
    return () => bridge.registerSessionExpireHandler(null);
  }, [
    bridge.isGoverned,
    bridge.registerSessionExpireHandler,
    bridge.syncClassGradebookToHub,
    alumnos,
    activeAulaObj?.curso,
    cursoActual,
    activeAulaId,
    trimestreActual,
  ]);

  const handleMarcarAlertaAtendida = async (alertaId: string, atendida: boolean) => {
    try {
      const res = await fetch(`/api/alerts/${alertaId}`, {
        method: 'PATCH',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ atendida }),
      });
      if (res.ok) {
        setAlertas((prev) =>
          prev.map((a) => (a.id === alertaId ? { ...a, atendida } : a))
        );
      }
    } catch (e) {
      console.warn('Error actualizando alerta:', e);
    }
  };

  const handleAbrirAjustesDuaAlumno = (alumnoIdOAlumnoNombre: string) => {
    let user = availableUsers.find(
      (u) =>
        u.id === alumnoIdOAlumnoNombre ||
        u.nombre.toLowerCase() === alumnoIdOAlumnoNombre.toLowerCase() ||
        `${u.nombre} ${u.apellidos || ''}`.toLowerCase().includes(alumnoIdOAlumnoNombre.toLowerCase())
    );
    if (!user) {
      const emailSeguro = `${alumnoIdOAlumnoNombre.toLowerCase().replace(/[^a-z0-9]/g, '.')}@alumno.colegio.es`;
      user = {
        id: `usr_gen_${Date.now()}`,
        nombre: alumnoIdOAlumnoNombre,
        email: emailSeguro,
        codigoPin: '1234',
        rol: 'alumno',
        curso: cursoActual,
        activo: true,
        nivelZpdPersonalizado: 2,
        velocidadMsPersonalizada: 500,
        modoAdaptativoZpdHabilitado: true,
        cursoMisionesAsignado: cursoActual,
        permitirSeleccionCurso: false,
      };
    }
    setStudentParaDuaModal(user || null);
  };

  const handleGuardarAdaptacionDua = async (
    studentId: string,
    adaptation: {
      cursoMisionesAsignado: string;
      nivelZpdPersonalizado: number;
      velocidadMsPersonalizada: number;
      modoAdaptativoZpdHabilitado: boolean;
      permitirSeleccionCurso: boolean;
    }
  ) => {
    try {
      const res = await fetch(`/api/users/${studentId}/adaptation`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(adaptation),
      });
      if (res.ok) {
        setAvailableUsers((prev) =>
          prev.map((u) => (u.id === studentId ? { ...u, ...adaptation } : u))
        );
        if (currentUser && currentUser.id === studentId) {
          setCurrentUser((prev) => (prev ? { ...prev, ...adaptation } : null));
        }
        cargarAlertas();
      }
    } catch (e) {
      console.warn('Error guardando adaptación DUA:', e);
    }
  };

  const handleAplicarSugerenciaDirecta = async (alerta: AlertaDificultadDocente) => {
    const student = availableUsers.find((u) => u.id === alerta.alumnoId);
    if (student) {
      const zpdNivel = alerta.nivelZpdSugerido || student.nivelZpdPersonalizado || 2;
      const speeds: Record<number, number> = { 1: 750, 2: 500, 3: 320, 4: 200, 5: 120 };
      const adaptation = {
        cursoMisionesAsignado:
          alerta.cursoSugerido ||
          student.cursoMisionesAsignado ||
          student.curso ||
          cursoActual,
        nivelZpdPersonalizado: zpdNivel,
        velocidadMsPersonalizada: speeds[zpdNivel] || 500,
        modoAdaptativoZpdHabilitado: true,
        permitirSeleccionCurso: Boolean(student.permitirSeleccionCurso),
      };
      await handleGuardarAdaptacionDua(student.id, adaptation);
      await handleMarcarAlertaAtendida(alerta.id, true);
    }
  };

  // Al completar una evaluación de lectura oral
  const handleAssessmentCompleted = (
    evaluacion: EvaluacionLecturaCompleta,
    alumnoInfo: { nombre: string; curso: string; edad: number; textoTitulo: string }
  ) => {
    setEvaluacionActual(evaluacion);
    setAlumnoEvaluadoInfo(alumnoInfo);

    // Guardar automáticamente en el historial de progreso persistente
    try {
      const matchingStudent = availableUsers.find(
        (u) => `${u.nombre} ${u.apellidos || ''}`.trim().toLowerCase() === alumnoInfo.nombre.toLowerCase()
      );
      fetch('/api/progress', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          alumnoId: matchingStudent ? matchingStudent.id : (currentUser?.id || 'alum_default'),
          alumnoNombre: alumnoInfo.nombre,
          curso: alumnoInfo.curso,
          colegioId: matchingStudent?.colegioId || currentUser?.colegioId,
          aulaId: matchingStudent?.aulaId || currentUser?.aulaId,
          fechaHora: new Date().toISOString(),
          tipoSesion: 'evaluacion_oral',
          tituloActividad: alumnoInfo.textoTitulo,
          pcpm: evaluacion.velocidad_y_fluidez.pcpm,
          ppm: evaluacion.velocidad_y_fluidez.ppm,
          precisionLectura: Math.max(
            70,
            100 - (evaluacion.deteccion_errores.conteo.sustituciones + evaluacion.deteccion_errores.conteo.omisiones) * 2
          ),
          puntuacionComprension: (evaluacion.comprension_y_alertas?.puntuacion_comprension ?? 8) * 10,
          tiempoEntrenadoSegundos: evaluacion.velocidad_y_fluidez?.duracion_segundos || 65,
          calificacionLomloe: (evaluacion.evaluacion_curricular || evaluacion.evaluacion_lomloe)?.grado_adquisicion || 'Verde',
          observaciones: evaluacion.resumen_pedagogico,
        }),
      }).catch(() => {});

      // Si se detectan dificultades específicas o grado de riesgo, registrar en el sistema de alertas tempranas del profesor
      const alertasDetectadas = evaluacion.comprension_y_alertas?.alertas_pedagogicas || [];
      const gradoFinal = (evaluacion.evaluacion_curricular || evaluacion.evaluacion_lomloe)?.grado_adquisicion;
      const tieneRiesgo =
        gradoFinal === 'Rojo' ||
        gradoFinal === 'Naranja' ||
        (evaluacion.perfil_screening_riesgo && !evaluacion.perfil_screening_riesgo.toLowerCase().includes('normotípico')) ||
        alertasDetectadas.length > 0;

      if (tieneRiesgo) {
        const severidad = gradoFinal === 'Rojo' ? 'alta' : 'media';
        const primerAlerta = alertasDetectadas[0];
        const titulo = primerAlerta?.tipo_alerta || (gradoFinal === 'Rojo' ? 'Dificultad en Lectura Oral' : 'Ritmo y Fluidez por Consolidar');
        const descripcion = primerAlerta?.descripcion || evaluacion.resumen_pedagogico || 'Dificultades observadas durante la lectura en voz alta.';
        const sugerenciaDua = evaluacion.puntos_criticos_mejora_docente?.[0] || 'Reforzar lectura en eco y automatización de la ruta léxica.';

        fetch('/api/alerts', {
          method: 'POST',
          headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            alumnoId: matchingStudent ? matchingStudent.id : (currentUser?.id || 'alum_default'),
            alumnoNombre: alumnoInfo.nombre,
            curso: alumnoInfo.curso,
            tipo: gradoFinal === 'Rojo' ? 'criterio_curricular_rojo' : 'errores_fonologicos',
            titulo,
            descripcion,
            severidad,
            sugerenciaDua,
            atendida: false,
          }),
        })
          .then(() => cargarAlertas())
          .catch(() => {});
      }
    } catch {}
  };

  // Helper determinista: registra una evidencia concreta (compId + evIndex) y sincroniza el Cuaderno docente completo
  const handleRegistrarEvidenciaModulo = (
    alumnoNombre: string,
    compId: string,
    evIndex: number,
    grado: GradoSemaforo
  ) => {
    const cleanName = (alumnoNombre || '').trim();
    if (!cleanName || !grado) return;
    const cleanLower = cleanName.toLowerCase();

    const matchedUser = availableUsers.find((u) => {
      if (u.rol !== 'alumno') return false;
      const fullLower = `${u.nombre} ${u.apellidos || ''}`.trim().toLowerCase();
      return (
        fullLower === cleanLower ||
        fullLower.startsWith(cleanLower) ||
        cleanLower.startsWith(fullLower)
      );
    });
    const targetAulaId = matchedUser?.aulaId || activeAulaId;
    const minLen = Math.max(3, evIndex + 1);

    const prevMapSnap = alumnosPorAulaRef.current || {};
    const prevAulaSnap = prevMapSnap[targetAulaId] || { 1: [], 2: [], 3: [] };
    const currentRoster = prevAulaSnap[trimestreActual] || prevAulaSnap[1] || [];

    const existingIdx = currentRoster.findIndex((a) => {
      const aLower = a.nombre.trim().toLowerCase();
      return (
        aLower === cleanLower ||
        aLower.startsWith(cleanLower) ||
        cleanLower.startsWith(aLower)
      );
    });

    const isGovernedCurrentStudent =
      bridge.isGoverned &&
      bridge.externalRoleKind === 'student' &&
      currentUser &&
      (cleanLower === `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim().toLowerCase() ||
        cleanLower === (bridge.studentName || '').trim().toLowerCase());

    const resolvedId =
      existingIdx !== -1
        ? currentRoster[existingIdx].id
        : isGovernedCurrentStudent
        ? bridge.studentId || currentUser.id
        : matchedUser?.id || `alum_${Date.now()}`;

    let updatedStudentRow: AlumnoFila;
    if (existingIdx !== -1) {
      const alumno = currentRoster[existingIdx];
      const califsTarget = alumno.calificaciones[compId] || [];
      const targetLen = Math.max(minLen, califsTarget.length);
      const nuevasEvidencias: GradoSemaforo[] = Array.from(
        { length: targetLen },
        (_, i) => califsTarget[i] ?? null
      );
      nuevasEvidencias[evIndex] = grado;
      updatedStudentRow = {
        ...alumno,
        calificaciones: {
          ...alumno.calificaciones,
          [compId]: nuevasEvidencias,
        },
      };
    } else {
      const iniciales: GradoSemaforo[] = Array.from({ length: minLen }, () => null);
      iniciales[evIndex] = grado;
      updatedStudentRow = {
        id: resolvedId,
        nombre: cleanName,
        calificaciones: {
          [compId]: iniciales,
        },
      };
    }

    const nextRoster =
      existingIdx !== -1
        ? currentRoster.map((a, i) => (i === existingIdx ? updatedStudentRow : a))
        : [...currentRoster, updatedStudentRow];

    alumnosPorAulaRef.current = {
      ...prevMapSnap,
      [targetAulaId]: {
        ...prevAulaSnap,
        [trimestreActual]: nextRoster,
      },
    };

    recordGradebookEvidenceMeta({
      aulaId: targetAulaId,
      trimestre: trimestreActual,
      studentId: updatedStudentRow.id,
      compId,
      evIndex,
      source: 'auto',
    });

    setAlumnos(() => nextRoster, targetAulaId);

    void bridge.syncGradebookToHub({
      student: updatedStudentRow,
      grade: activeAulaObj?.curso || cursoActual,
      aulaId: targetAulaId,
      trimestre: trimestreActual,
    });
  };

  // Guardar calificación resultante de evaluación oral directa en CE3 E2 (ELEVA)
  const handleGuardarEnCuaderno = (notaLomloe: {
    grado: 'Rojo' | 'Naranja' | 'Amarillo' | 'Verde';
    nota: number;
  }) => {
    if (!alumnoEvaluadoInfo) return;
    handleRegistrarEvidenciaModulo(alumnoEvaluadoInfo.nombre, 'lengua_ce3', 1, notaLomloe.grado);
  };

  // ELEVA (Misiones / Lectura oral): registra únicamente CE3 Evidencia 2 (slot 1) sin pisar E1 (Estrategias) ni E3 (Checklist)
  const handleRegistrarTresEvidenciasMision = (
    alumnoNombre: string,
    evidencias: [GradoSemaforo, GradoSemaforo, GradoSemaforo]
  ) => {
    const cleanName = (alumnoNombre || '').trim();
    if (!cleanName) return;

    const toNum = (g: GradoSemaforo): number | null =>
      g === 'Verde' ? 9.5 : g === 'Amarillo' ? 7.5 : g === 'Naranja' ? 5.5 : g === 'Rojo' ? 3.5 : null;
    const nums = evidencias.map(toNum).filter((v): v is number => v !== null);
    if (nums.length === 0) return;
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
    const gradoConsolidado: GradoSemaforo =
      avg >= 9 ? 'Verde' : avg >= 7 ? 'Amarillo' : avg >= 5 ? 'Naranja' : 'Rojo';

    handleRegistrarEvidenciaModulo(cleanName, 'lengua_ce3', 1, gradoConsolidado);
  };

  // Oído Maestro: registra evolución trimestral en CE2 Evidencia 1 (slot 0)
  const handleRegistrarEvidenciaOido = (
    alumnoNombre: string,
    _misionId: string,
    _nota: number,
    grado: GradoSemaforo,
    criterioId: string = 'lengua_ce2'
  ) => {
    const targetCriterio = criterioId || 'lengua_ce2';
    handleRegistrarEvidenciaModulo(alumnoNombre, targetCriterio, 0, grado);
  };

  // Asistente de Cuaderno Impreso: registra evidencia en la competencia correspondiente al módulo
  const handleSyncWorkbookAssistantResult = (params: WorkbookAssistantSyncPayload) => {
    const { compId, evIndex } =
      params.modId === 'laboratorio_ideal'
        ? { compId: 'lengua_ce3', evIndex: 0 }
        : params.modId === 'salon_juegos' || params.modId === 'gimnasio'
        ? { compId: 'lengua_ce3', evIndex: 1 }
        : params.modId === 'flash_numerico'
        ? { compId: 'lengua_ce6', evIndex: 0 }
        : params.modId === 'detective_imposibles'
        ? { compId: 'lengua_ce6', evIndex: 1 }
        : { compId: 'lengua_ce5', evIndex: 0 };

    const targets =
      params.studentNames.length > 0
        ? params.studentNames
        : [currentUser ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim() : 'Alumno'];

    targets.forEach((studentName) => {
      handleRegistrarEvidenciaModulo(studentName, compId, evIndex, params.grado);
    });
  };

  // Cargar una evaluación de ejemplo para el inspector JSON
  const handleEjecutarEvaluacionEjemplo = () => {
    const demo = ALUMNOS_DEMO[0];
    const txt = TEXTOS_LECTURA_DEFAULT.find((t) => t.id === demo.textoId) || TEXTOS_LECTURA_DEFAULT[1];
    const evaluacion = generarEvaluacionRespaldo(
      txt.texto,
      demo.transcripcionObservada,
      demo.duracionEstimadaSegundos,
      demo.curso,
      txt.preguntaComprension,
      demo.respuestaOralAlumno
    );

    setEvaluacionActual(evaluacion);
    setAlumnoEvaluadoInfo({
      nombre: demo.nombre,
      curso: demo.curso,
      edad: demo.edad,
      textoTitulo: txt.titulo,
    });
  };

  const handleIrATaquitoscopio = (palabras: string[], distractoras?: string[]) => {
    setPalabrasTaquitoscopioActivas(palabras);
    setPalabrasDistractorasActivas(distractoras || []);
    setCurrentTab('taquitoscopio');
  };

  const handleCompletarTaquitoscopio = (resultado: {
    alumnoNombre?: string;
    habilidad: TipoMicrohabilidad;
    aciertos: number;
    total: number;
    velocidadMs: number;
    nivelAlcanzado?: number;
    tiempoReaccionMedioMs?: number;
    tiempoReaccionMedianaMs?: number;
    calificacion?: 'Verde' | 'Amarillo' | 'Naranja' | 'Rojo';
    puntuacionAgilidadOcular?: number;
  }) => {
    const porcentaje = Math.round((resultado.aciertos / Math.max(1, resultado.total)) * 100);
    const grado: GradoSemaforo =
      resultado.calificacion ||
      (porcentaje >= 85 ? 'Verde' : porcentaje >= 65 ? 'Amarillo' : porcentaje >= 45 ? 'Naranja' : 'Rojo');

    const nombreDestino =
      resultado.alumnoNombre ||
      alumnoEvaluadoInfo?.nombre ||
      (currentUser ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim() : '');

    // C.E. 6 Evidencia 1 (slot 0) = Taquitoscopio
    if (nombreDestino) {
      handleRegistrarEvidenciaModulo(nombreDestino, 'lengua_ce6', 0, grado);
    }
  };

  if (bridge.isGoverned && (!bridge.ready || !currentUser)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-3xl mb-4 animate-pulse">
          🦉
        </div>
        <h2 className="text-xl font-black font-['Fredoka'] mb-1">Oculux Math</h2>
        <p className="text-sm text-indigo-200 font-medium">
          {pick({
            es: 'Conectando sesión educativa con tu aula...',
            eu: 'Hezkuntza-saioa zure gelarekin konektatzen...',
            ca: 'Connectant la sessió educativa amb la teva aula...',
            gl: 'Conectando a sesión educativa coa túa aula...',
          })}
        </p>
      </div>
    );
  }

  if (bridge.isGoverned && bridge.sessionExpired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-2xl border-2 border-amber-300 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 font-['Fredoka']">
            {pick({
              es: 'Tiempo de sesión completado',
              eu: 'Saioaren denbora amaitu da',
              ca: 'Temps de sessió completat',
              gl: 'Tempo de sesión completado',
            })}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {pick({
              es: 'El tiempo máximo configurado para esta clase ha finalizado. Tu progreso y calificaciones han quedado guardados y sincronizados.',
              eu: 'Gela honetarako ezarritako gehieneko denbora amaitu da. Zure aurrerapena eta kalifikazioak gorde eta sinkronizatu dira.',
              ca: 'El temps màxim configurat per a aquesta classe ha finalitzat. El teu progrés i qualificacions s’han desat i sincronitzat.',
              gl: 'O tempo máximo configurado para esta clase rematou. O teu progreso e cualificacións quedaron gardados e sincronizados.',
            })}
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <span>✓</span>
            <span>
              {pick({
                es: 'Progreso y Cuaderno docente sincronizados',
                eu: 'Aurrerapena eta Irakaslearen koadernoa sinkronizatuta',
                ca: 'Progrés i Quadern docent sincronitzats',
                gl: 'Progreso e Caderno docente sincronizados',
              })}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-4">
        <LoginModal
          isOpen={true}
          onLoginSuccess={handleUserLoggedIn}
          availableUsers={availableUsers}
        />
        <WorkbookQrAssistantModal
          isOpen={Boolean(qrAssistantTokenFromUrl)}
          onClose={() => {
            setQrAssistantTokenFromUrl(null);
            setQrWorkModelIdFromUrl(null);
          }}
          initialToken={qrAssistantTokenFromUrl}
          initialWorkModelId={qrWorkModelIdFromUrl}
          defaultCurso={cursoActual}
          availableStudents={availableUsers.filter((u) => u.rol === 'alumno')}
          trimestreActual={trimestreActual}
          activeAulaId={activeAulaId}
          onSyncWorkbookResult={handleSyncWorkbookAssistantResult}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 flex flex-col font-['Plus_Jakarta_Sans']">
      {/* Banner de Modo "Entrar como" para Roles Superiores */}
      {impersonationStack.length > 0 && currentUser && (
        <div className="bg-gradient-to-r from-purple-800 via-indigo-900 to-purple-900 text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-xl sticky top-0 z-[60] border-b border-purple-400">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-purple-700/80 text-amber-300 text-sm shadow-xs">🎭</span>
            <span>
              {t('header.simulationActive').toUpperCase()}: {t('header.browsingAs')}{' '}
              <strong className="underline decoration-amber-400 decoration-2 font-black text-amber-200">
                {currentUser.nombre} {currentUser.apellidos || ''}
              </strong>{' '}
              ({currentUser.rol === 'alumno' ? t('common.student') : currentUser.rol === 'profesor' ? t('common.teacher') : currentUser.rol}).
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRevertImpersonation}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-3 py-1.5 rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center gap-1 active:scale-95 hover:scale-102"
              title={t('header.returnTo')}
            >
              <span>↩ {t('header.returnTo')} {impersonationStack[impersonationStack.length - 1].nombre}</span>
            </button>
            {impersonationStack.length > 1 && (
              <button
                type="button"
                onClick={handleResetToOriginalUser}
                className="bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-400/50 font-black px-3 py-1.5 rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center gap-1 active:scale-95 hover:scale-102"
                title={t('header.resetInitialUser')}
              >
                <span>🏠 {t('header.resetInitialUser')} ({impersonationStack[0].nombre})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {bridge.isGoverned && bridge.remainingSessionSeconds !== null && (
        <div className="bg-slate-900 text-amber-300 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2 border-b border-indigo-500/40">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="tabular-nums">
            {pick({
              es: 'Tiempo de sesión restante:',
              eu: 'Saioan geratzen den denbora:',
              ca: 'Temps de sessió restant:',
              gl: 'Tempo de sesión restante:',
            })}{' '}
            {Math.floor(bridge.remainingSessionSeconds / 60)}:
            {String(bridge.remainingSessionSeconds % 60).padStart(2, '0')}
          </span>
        </div>
      )}

      <Header
        currentTab={currentTab}
        onTabChange={handleGuardedTabChange}
        cursoActual={cursoActual}
        onCursoChange={setCursoActual}
        trimestreActual={trimestreActual}
        onTrimestreChange={setTrimestreActual}
        currentUser={currentUser}
        onUserChange={handleSwitchUserFromHeader}
        availableUsers={availableUsers}
        accessibleClassrooms={accessibleClassrooms}
        alertasCount={alertas.filter((a) => !a.atendida).length}
        onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
        onOpenLoginModal={() => setMostrarLoginModal(true)}
        onLogout={handleLogout}
        impersonationStack={impersonationStack}
        onRevertImpersonation={handleRevertImpersonation}
        onResetToOriginalUser={handleResetToOriginalUser}
        allowedStudentModules={effectiveAuthorizedModules}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentUser?.rol === 'alumno' &&
          STUDENT_GAME_TABS.includes(currentTab) &&
          accessRestriction &&
          !accessRestriction.permitido && (
            <div className="max-w-xl mx-auto my-8 bg-white rounded-2xl border border-amber-300 p-6 text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mx-auto">
                🕒
              </div>
              <h2 className="text-xl font-black text-slate-900 font-['Fredoka']">
                {pick({
                  es: 'Horario de Práctica Pausado',
                  eu: 'Praktika-ordutegia etenda',
                  ca: 'Horari de pràctica pausat',
                  gl: 'Horario de práctica pausado',
                })}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {accessRestriction.motivo ||
                  pick({
                    es: 'El acceso a los juegos está fuera del horario autorizado o ha alcanzado el límite diario configurado por tu centro.',
                    eu: 'Jokoetarako sarbidea baimendutako ordutegitik kanpo dago edo zure ikastetxeak ezarritako eguneko mugara iritsi da.',
                    ca: 'L’accés als jocs està fora de l’horari autoritzat o ha assolit el límit diari configurat pel teu centre.',
                    gl: 'O acceso aos xogos está fóra do horario autorizado ou acadou o límite diario configurado polo teu centro.',
                  })}
              </p>
              {typeof accessRestriction.minutosUsadosHoy === 'number' && (
                <p className="text-xs font-bold text-slate-500 tabular-nums">
                  {pick({
                    es: `Tiempo practicado hoy: ${accessRestriction.minutosUsadosHoy} min`,
                    eu: `Gaur praktikatutako denbora: ${accessRestriction.minutosUsadosHoy} min`,
                    ca: `Temps practicat avui: ${accessRestriction.minutosUsadosHoy} min`,
                    gl: `Tempo practicado hoxe: ${accessRestriction.minutosUsadosHoy} min`,
                  })}
                </p>
              )}
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleGuardedTabChange('inicio')}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  {t('common.back')}
                </button>
                {allowedStudentModules.includes('avances') && (
                  <button
                    type="button"
                    onClick={() => handleGuardedTabChange('avances')}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {t('header.tabs.avances')}
                  </button>
                )}
              </div>
            </div>
          )}

        {!(
          currentUser?.rol === 'alumno' &&
          STUDENT_GAME_TABS.includes(currentTab) &&
          accessRestriction &&
          !accessRestriction.permitido
        ) && (
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20 text-slate-500 text-sm font-semibold">
              {t('common.loading')}
            </div>
          }
        >
        {/* PESTAÑA: PÁGINA PRINCIPAL / CENTRO DE MANDO */}
        {currentTab === 'inicio' && (
          <MainHubView
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            trimestreActual={trimestreActual}
            onTrimestreChange={setTrimestreActual}
            onSelectTab={handleGuardedTabChange}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
            allowedCourses={allowedCoursesForWorkbook}
            schoolName={activeSchoolName}
            classroomName={activeClassroomName}
            availableStudents={accessibleStudents}
            activeAulaId={activeAulaId}
            onSyncWorkbookResult={handleSyncWorkbookAssistantResult}
          />
        )}

        {/* PESTAÑA: MISIÓN 0 GIMNASIO ADAPTATIVO */}
        {currentTab === 'gimnasio' && (
          <DedicatedConsoleLayout
            currentTab="gimnasio"
            title={pick({
              es: 'Gimnasio',
              eu: 'Gimnasioa',
              ca: 'Gimnàs',
              gl: 'Ximnasio',
            })}
            subtitle={pick({
              es: 'Entrenamiento diario CPA en 8 escalones',
              eu: 'Eguneroko CPA entrenamendua 8 mailatan',
              ca: 'Entrenament diari CPA en 8 esglaons',
              gl: 'Adestramento diario CPA en 8 chanzos',
            })}
            emoji="🏋️"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <GimnasioView
              cursoActual={cursoActual}
              currentUser={currentUser}
              onExitToHub={() => handleGuardedTabChange('inicio')}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA UNIFICADA: SALÓN DE JUEGOS MATEMÁTICOS */}
        {(currentTab === 'eleva' || currentTab === 'evaluador') && (
          <DedicatedConsoleLayout
            currentTab="eleva"
            title={modTexts.salon_juegos.titulo}
            subtitle={modTexts.salon_juegos.subtitulo}
            emoji="🎲"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <ElevaModuleView
              cursoActual={cursoActual}
              currentUser={currentUser}
              availableStudents={accessibleStudents}
              availableClassrooms={accessibleClassrooms}
              initialSection={elevaSection}
              sectionRequestKey={elevaSectionKey}
              alumnoObjetivoNombre={alumnoSeleccionadoParaEvaluar}
              evaluacionActual={evaluacionActual}
              alumnoEvaluadoInfo={alumnoEvaluadoInfo}
              onAssessmentCompleted={handleAssessmentCompleted}
              onRegistrarTresEvidencias={handleRegistrarTresEvidenciasMision}
              onRegistrarEvidenciaEleva={(alumnoNombre, grado, _detalle, compIdOverride) =>
                handleRegistrarEvidenciaModulo(alumnoNombre, compIdOverride || 'lengua_ce3', 1, grado)
              }
              onIrATaquitoscopio={handleIrATaquitoscopio}
              onGuardarEnCuaderno={handleGuardarEnCuaderno}
              onNuevaLectura={() => setEvaluacionActual(null)}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: LABORATORIO IDEAL */}
        {currentTab === 'estrategias' && (
          <DedicatedConsoleLayout
            currentTab="estrategias"
            title={modTexts.laboratorio_ideal.titulo}
            subtitle={modTexts.laboratorio_ideal.subtitulo}
            emoji="🧭"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <EstrategiasLectorasView
              cursoActual={cursoActual}
              currentUser={currentUser}
              availableStudents={accessibleStudents}
              availableClassrooms={accessibleClassrooms}
              allowedStudentModules={effectiveAuthorizedModules}
              allowedCourses={allowedCoursesForWorkbook}
              schoolName={activeSchoolName}
              classroomName={activeClassroomName}
              onRegistrarEvidenciaEstrategias={(alumnoNombre, grado) =>
                handleRegistrarEvidenciaModulo(alumnoNombre, 'lengua_ce3', 0, grado)
              }
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: OÍDO MATEMÁTICO */}
        {currentTab === 'oido_maestro' && (
          <DedicatedConsoleLayout
            currentTab="oido_maestro"
            title={modTexts.oido_matematico.titulo}
            subtitle={modTexts.oido_matematico.subtitulo}
            emoji="🎧"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <OidoMaestroView
              cursoActual={cursoActual}
              trimestreActual={trimestreActual}
              currentUser={currentUser}
              availableStudents={accessibleStudents}
              allowedStudentModules={effectiveAuthorizedModules}
              allowedCourses={allowedCoursesForWorkbook}
              schoolName={activeSchoolName}
              classroomName={activeClassroomName}
              onRegistrarEvidenciaOido={handleRegistrarEvidenciaOido}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: DETECTIVE DE IMPOSIBLES */}
        {currentTab === 'detective' && (
          <DedicatedConsoleLayout
            currentTab="detective"
            title={modTexts.detective_imposibles.titulo}
            subtitle={modTexts.detective_imposibles.subtitulo}
            emoji="🔍"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <DetectiveMainView
              currentUser={currentUser}
              cursoActual={cursoActual}
              availableStudents={accessibleStudents}
              allowedStudentModules={effectiveAuthorizedModules}
              allowedCourses={allowedCoursesForWorkbook}
              schoolName={activeSchoolName}
              classroomName={activeClassroomName}
              onRegistrarEvidenciaDetective={(alumnoNombre, _expedienteId, _nota, grado) =>
                handleRegistrarEvidenciaModulo(alumnoNombre, 'lengua_ce6', 1, grado)
              }
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: MAESTRO DEL NÚMERO */}
        {currentTab === 'subo_nivel' && (
          <DedicatedConsoleLayout
            currentTab="subo_nivel"
            title={modTexts.maestro_numero.titulo}
            subtitle={modTexts.maestro_numero.subtitulo}
            emoji="🚀"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <SuboDeNivelView
              cursoActual={cursoActual}
              onCursoChange={setCursoActual}
              currentUser={currentUser}
              availableStudents={accessibleStudents}
              availableClassrooms={accessibleClassrooms}
              allowedStudentModules={effectiveAuthorizedModules}
              allowedCourses={allowedCoursesForWorkbook}
              schoolName={activeSchoolName}
              classroomName={activeClassroomName}
              onGuardarProgreso={(resultado) => {
                const alumnoNombre =
                  resultado?.alumnoNombre ||
                  (currentUser ? `${currentUser.nombre} ${currentUser.apellidos || ''}`.trim() : 'Alumno');
                const gradoSubo: GradoSemaforo =
                  resultado?.calificacionLomloe || resultado?.calificacionCurricular || null;
                if (gradoSubo) {
                  handleRegistrarEvidenciaModulo(alumnoNombre, 'lengua_ce5', 0, gradoSubo);
                }
                try {
                  fetch('/api/progress', {
                    method: 'POST',
                    headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify({
                      alumnoId: currentUser?.id || 'alum_default',
                      alumnoNombre,
                      curso: currentUser?.curso || cursoActual,
                      colegioId: currentUser?.colegioId,
                      aulaId: currentUser?.aulaId,
                      fechaHora: new Date().toISOString(),
                      tipoSesion: 'subo_nivel',
                      ...resultado,
                    }),
                  }).catch(() => {});
                } catch {}
              }}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA UNIFICADA: CUADRO DE MANDO (GLOBAL + MÓDULOS + ALUMNO + HORARIOS) */}
        {(currentTab === 'analiticas' || currentTab === 'analitica_alumno') && (
          <DedicatedConsoleLayout
            currentTab="analiticas"
            title={t('header.tabs.analiticas')}
            subtitle={t('teacher.panelTitle')}
            emoji="📈"
            theme="pedagogico"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            trimestreActual={trimestreActual}
            onTrimestreChange={setTrimestreActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
          >
            <AnalyticsDashboardView
              currentUser={currentUser}
              cursoActual={cursoActual}
              trimestreActual={trimestreActual}
              availableUsers={
                currentUser.rol === 'profesor' || currentUser.rol === 'coordinador_etapa'
                  ? accessibleStudents
                  : availableUsers
              }
              alumnosCuaderno={alumnos}
              selectedStudentRef={selectedAnalyticsStudentRef}
              onClearSelectedStudent={() => setSelectedAnalyticsStudentRef(null)}
              initialSection={currentTab === 'analitica_alumno' ? 'alumno' : 'global'}
              onCursoChange={setCursoActual}
              onAbrirAjusteNivelAlumno={(alum) => handleAbrirAjustesDuaAlumno(alum.id)}
              onVerAnaliticaAlumno={(alum) =>
                handleAbrirAnaliticaAlumno({
                  id: alum.id,
                  nombre: `${alum.nombre} ${alum.apellidos || ''}`.trim(),
                })
              }
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: PROPUESTAS CURRICULARES COLABORATIVAS CON IA */}
        {currentTab === 'propuestas_curriculares' && (
          <DedicatedConsoleLayout
            currentTab="propuestas_curriculares"
            title={t('header.tabs.propuestas_curriculares')}
            subtitle={pick({
              es: 'Propuestas Didácticas de Aula',
              eu: 'Gelako proposamen didaktikoak',
              ca: 'Propostes didàctiques d’aula',
              gl: 'Propostas didácticas de aula',
            })}
            emoji="✨"
            theme="pedagogico"
            onVolverAlMenuPrincipal={() =>
              isTranslatorRole(currentUser.rol)
                ? setCurrentTab('propuestas_curriculares')
                : handleGuardedTabChange('inicio')
            }
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
          >
            <PropuestasCurricularesView
              currentUser={currentUser}
              onUpdateUser={setCurrentUser}
              onLaunchTab={(tab) => handleGuardedTabChange(tab)}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: FLASH NUMÉRICO */}
        {currentTab === 'taquitoscopio' && (
          <DedicatedConsoleLayout
            currentTab="taquitoscopio"
            title={modTexts.flash_numerico.titulo}
            subtitle={modTexts.flash_numerico.subtitulo}
            emoji="⚡"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <TachistoscopeGameView
              palabrasEntrenamiento={palabrasTaquitoscopioActivas}
              palabrasDistractoras={palabrasDistractorasActivas}
              cursoActual={cursoActual}
              currentUser={currentUser}
              availableClassrooms={accessibleClassrooms}
              availableStudents={accessibleStudents}
              allowedStudentModules={effectiveAuthorizedModules}
              allowedCourses={allowedCoursesForWorkbook}
              schoolName={activeSchoolName}
              classroomName={activeClassroomName}
              onCompletarEntrenamiento={handleCompletarTaquitoscopio}
              onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
              onTabChange={handleGuardedTabChange}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: BITÁCORA DE NAVEGACIÓN */}
        {currentTab === 'diario' && (
          <DedicatedConsoleLayout
            currentTab="diario"
            title={t('header.tabs.diario')}
            subtitle={t('hub.diaryDesc')}
            emoji="🗺️"
            theme="diario"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <ReadingDiaryView
              currentUser={currentUser}
              cursoActual={cursoActual}
              alumnosRegistrados={alumnos}
              onActualizarAlumnos={setAlumnos}
              onIrAlCuaderno={() => handleGuardedTabChange('cuaderno')}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: MIS AVANCES (ALUMNOS) */}
        {currentTab === 'avances' && (
          <DedicatedConsoleLayout
            currentTab="avances"
            title={t('header.tabs.avances')}
            subtitle={t('hub.trophiesDesc')}
            emoji="🏆"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
            allowedStudentModules={effectiveAuthorizedModules}
          >
            <StudentProgressView
              currentUser={currentUser}
              cursoActual={cursoActual}
              allowedStudentModules={effectiveAuthorizedModules}
              onIrAMision={(tipo) => {
                handleGuardedTabChange(tipo);
              }}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: CUADERNO SEMAFÓRICO */}
        {currentTab === 'cuaderno' && (
          <DedicatedConsoleLayout
            currentTab="cuaderno"
            title={t('header.tabs.cuaderno')}
            subtitle={pick({
              es: 'Rúbrica Semafórica de 4 Grados y Evidencias',
              eu: '4 mailako semaforo-errubrika eta ebidentziak',
              ca: 'Rúbrica semafòrica de 4 graus i evidències',
              gl: 'Rúbrica semafórica de 4 graos e evidencias',
            })}
            emoji="📊"
            theme="pedagogico"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            trimestreActual={trimestreActual}
            onTrimestreChange={setTrimestreActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
          >
            <LomloeGradebookView
              cursoActual={cursoActual}
              trimestreActual={trimestreActual}
              onTrimestreChange={setTrimestreActual}
              alumnosRegistrados={alumnos}
              onActualizarAlumnos={setAlumnos}
              onEvaluarLecturaDirecta={(nombre) => {
                setAlumnoSeleccionadoParaEvaluar(nombre);
                setEvaluacionActual(null);
                setElevaSection('misiones');
                setElevaSectionKey((k) => k + 1);
                setCurrentTab('eleva');
              }}
              onAbrirDuaAlumno={(nombre) => handleAbrirAjustesDuaAlumno(nombre)}
              currentUser={currentUser}
              onIrAlDiarioLector={() => handleGuardedTabChange('diario')}
              alertas={alertas}
              onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
              onVerAnaliticaAlumno={(nombre, id) => handleAbrirAnaliticaAlumno({ id, nombre })}
              aulasDisponibles={accessibleClassrooms}
              aulaSeleccionadaId={activeAulaId}
              onSeleccionarAula={handleSeleccionarAula}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: GESTIÓN DE USUARIOS, AULAS Y CENTRO (solo modo autónomo) */}
        {!bridge.isGoverned && currentTab === 'gestion' && (
          <DedicatedConsoleLayout
            currentTab="gestion"
            title={t('header.tabs.gestion')}
            subtitle={pick({
              es: 'Directorio Escolar, Matrículas y Roles',
              eu: 'Ikastetxeko direktorioa, matrikulak eta rolak',
              ca: 'Directori escolar, matrícules i rols',
              gl: 'Directorio escolar, matrículas e roles',
            })}
            emoji="👥"
            theme="pedagogico"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            cursoActual={cursoActual}
            onCursoChange={setCursoActual}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
          >
            <UserManagementView
              currentUser={currentUser}
              cursoActual={cursoActual}
              onImpersonateUser={handleImpersonateUser}
              onModuleAccessUpdated={refreshOrganizationData}
              onUsersUpdated={handleUsersUpdated}
            />
          </DedicatedConsoleLayout>
        )}

        {/* PESTAÑA: INSPECTOR JSON */}
        {currentTab === 'json' && (
          <DedicatedConsoleLayout
            currentTab="json"
            title={t('header.tabs.json')}
            subtitle={pick({
              es: 'Estructuras de Datos y Registro Oficial',
              eu: 'Datu-egiturak eta erregistro ofiziala',
              ca: 'Estructures de dades i registre oficial',
              gl: 'Estruturas de datos e rexistro oficial',
            })}
            emoji="💻"
            theme="arcade"
            onVolverAlMenuPrincipal={() => handleGuardedTabChange('inicio')}
            onTabChange={handleGuardedTabChange}
            currentUser={currentUser}
            alertasCount={alertas.filter((a) => !a.atendida).length}
            onAbrirAlertasModal={() => setMostrarAlertasModal(true)}
          >
            <JsonInspectorView
              evaluacionActual={evaluacionActual}
              onEjecutarEvaluacionEjemplo={handleEjecutarEvaluacionEjemplo}
            />
          </DedicatedConsoleLayout>
        )}
        </Suspense>
        )}
      </main>

      {/* Modal Centro de Alertas Tempranas de Dificultad Docente */}
      <DuaAlertsModal
        isOpen={mostrarAlertasModal}
        onClose={() => setMostrarAlertasModal(false)}
        alertas={alertas}
        onMarcarAtendida={handleMarcarAlertaAtendida}
        onAbrirAjustesDuaAlumno={(alumnoId) => {
          handleAbrirAjustesDuaAlumno(alumnoId);
        }}
        onAplicarSugerenciaDirecta={handleAplicarSugerenciaDirecta}
      />

      {/* Modal de Calibración DUA & ZPD para el Alumno Seleccionado */}
      <StudentDuaSettingsModal
        isOpen={Boolean(studentParaDuaModal)}
        student={studentParaDuaModal}
        onClose={() => setStudentParaDuaModal(null)}
        onSaveAdaptation={handleGuardarAdaptacionDua}
      />

      {/* Modal de Acceso e Inicio de Sesión Google / Microsoft (solo modo autónomo) */}
      {!bridge.isGoverned && (
        <LoginModal
          isOpen={mostrarLoginModal}
          onClose={() => setMostrarLoginModal(false)}
          onLoginSuccess={handleUserLoggedIn}
          availableUsers={availableUsers}
          currentUser={currentUser}
        />
      )}

      {/* Modal PIN de Acceso Protegido para Modo Docente */}
      <TeacherModeGateModal
        isOpen={Boolean(pendingTeacherTab)}
        targetLabel={
          (pendingTeacherTab && teacherTabLabels[pendingTeacherTab]) || t('header.roles.profesor')
        }
        currentUser={currentUser}
        onClose={() => setPendingTeacherTab(null)}
        onUnlocked={() => {
          setTeacherModeUnlocked(true);
          if (pendingTeacherTab) {
            setCurrentTab(pendingTeacherTab);
            setPendingTeacherTab(null);
          }
        }}
      />

      <WorkbookQrAssistantModal
        isOpen={Boolean(qrAssistantTokenFromUrl)}
        onClose={() => {
          setQrAssistantTokenFromUrl(null);
          setQrWorkModelIdFromUrl(null);
        }}
        initialToken={qrAssistantTokenFromUrl}
        initialWorkModelId={qrWorkModelIdFromUrl}
        defaultCurso={cursoActual}
        currentUser={currentUser}
        availableStudents={accessibleStudents}
        trimestreActual={trimestreActual}
        activeAulaId={activeAulaId}
        onSyncWorkbookResult={handleSyncWorkbookAssistantResult}
      />

      <footer className="bg-white border-t border-slate-200 py-4 mt-auto text-center text-xs text-slate-500">
        <p>
          {t('app.name')}
        </p>
      </footer>
    </div>
  );
}
