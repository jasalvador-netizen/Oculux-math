import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Filter,
  Lock,
  PieChart,
  RefreshCw,
  Shield,
  Sliders,
  Trash2,
  TrendingUp,
  Unlock,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Aula,
  Colegio,
  ReglaHorarioAcceso,
  Usuario,
} from '../types/assessment';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { AlumnoFilaSafe } from '../utils/gameStateGuard';
import { StudentAnalyticsView } from './StudentAnalyticsView';
import { MathTeacherPanel } from './math/MathTeacherPanel';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel } from '../i18n/mathGlossary';
import { getMathModulesMeta } from '../data/math';
import type { SupportedLocale } from '../i18n/types';

export type DashboardSectionTab = 'global' | 'alumno' | 'horarios' | 'api_usage';
type AuditSubView = 'colegios' | 'aulas' | 'alumnos' | 'accesos';

interface ModuloResumenItem {
  moduloKey: string;
  nombre: string;
  criterio: string;
  sesiones: number;
  alumnosActivos: number;
  aciertoPct: number | null;
  notaMedia: number | null;
  tiempoTotalMinutos: number;
  tiempoMedioSegundos: number;
}

interface SerieUsoDiarioItem {
  fecha: string;
  sesiones: number;
  minutos: number;
  seg: number;
}

interface DistribucionHorariaItem {
  hora: number;
  etiqueta: string;
  sesiones: number;
  minutos: number;
}

interface ControlUsoAulaItem {
  aulaId: string;
  nombre: string;
  curso: string;
  colegioId: string;
  colegioNombre: string;
  alumnosActivos: number;
  sesiones: number;
  tiempoTotalMinutos: number;
  tiempoMedioPorSesionSeg: number;
  ultimoAcceso: string | null;
}

interface ControlUsoAlumnoItem {
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  colegioNombre: string;
  aulaNombre: string;
  sesiones: number;
  tiempoTotalMinutos: number;
  modulosUsados: string[];
  ultimoAcceso: string | null;
}

interface RegistroAccesoItem {
  id: string;
  fecha: string;
  fechaHora: string;
  alumnoId: string;
  alumnoNombre: string;
  curso: string;
  colegioNombre: string;
  aulaNombre: string;
  moduloKey: string;
  moduloLabel: string;
  tituloActividad: string;
  duracionSegundos: number;
  modoTrabajo: string;
  calificacionLomloe: string | null;
}

interface NetworkAnalyticsPayload {
  mediaPCPM: number;
  mediaPPMSilenciosa: number;
  mediaEficacia: number;
  tiempoTotalPracticaMinutos: number;
  tiempoPilotoMinutos: number;
  tiempoCopilotoMinutos: number;
  totalSesionesFiltradas: number;
  totalAlumnosFiltrados: number;
  desglosePreguntas: {
    literales: number;
    inferenciales: number;
    globales: number;
  };
  resumenPorModulo: ModuloResumenItem[];
  serieUsoDiario: SerieUsoDiarioItem[];
  distribucionHoraria: DistribucionHorariaItem[];
  comparativaCursos: {
    curso: string;
    pcpmMedia: number;
    ppmSilenciosaMedia: number;
    eficaciaMedia: number;
    sesiones: number;
    minutosUso: number;
    totalAlumnos: number;
  }[];
  comparativaColegios: {
    colegioId: string;
    nombre: string;
    localidad: string;
    alumnosActivos: number;
    sesiones: number;
    eficaciaLectoraMedia: number;
    tiempoTotalMinutos: number;
    tiempoTotalHoras: number;
    participacionCopilotoPct: number;
    ultimoAcceso: string | null;
  }[];
  controlUsoPorAula: ControlUsoAulaItem[];
  controlUsoPorAlumno: ControlUsoAlumnoItem[];
  registroAccesosRecientes: RegistroAccesoItem[];
  apiUsageSummary?: {
    totalRequests: number;
    totalTokens: number;
    promptTokens: number;
    completionTokens: number;
    avgLatencyMs: number;
    successRatePct: number;
    requestsByEndpoint: {
      endpoint: string;
      requests: number;
      tokens: number;
      avgMs: number;
      totalMs: number;
    }[];
    recentLogs: {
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
    }[];
  };
}

interface AnalyticsDashboardViewProps {
  currentUser: Usuario;
  cursoActual: string;
  trimestreActual?: number;
  availableUsers?: Usuario[];
  alumnosCuaderno?: AlumnoFilaSafe[];
  selectedStudentRef?: { id?: string; nombre?: string } | null;
  onClearSelectedStudent?: () => void;
  initialSection?: DashboardSectionTab;
  onCursoChange?: (curso: string) => void;
  onAbrirAjusteNivelAlumno?: (alumno: Usuario) => void;
  onVerAnaliticaAlumno?: (alumno: Usuario) => void;
}

const WEEK_DAYS_BY_LOCALE: Record<
  SupportedLocale,
  { id: number; short: string; label: string }[]
> = {
  es: [
    { id: 1, short: 'L', label: 'Lunes' },
    { id: 2, short: 'M', label: 'Martes' },
    { id: 3, short: 'X', label: 'Miércoles' },
    { id: 4, short: 'J', label: 'Jueves' },
    { id: 5, short: 'V', label: 'Viernes' },
    { id: 6, short: 'S', label: 'Sábado' },
    { id: 7, short: 'D', label: 'Domingo' },
  ],
  eu: [
    { id: 1, short: 'Al', label: 'Astelehena' },
    { id: 2, short: 'As', label: 'Asteartea' },
    { id: 3, short: 'Az', label: 'Asteazkena' },
    { id: 4, short: 'Og', label: 'Osteguna' },
    { id: 5, short: 'Or', label: 'Ostirala' },
    { id: 6, short: 'Lr', label: 'Larunbata' },
    { id: 7, short: 'Ig', label: 'Igandea' },
  ],
  ca: [
    { id: 1, short: 'Dl', label: 'Dilluns' },
    { id: 2, short: 'Dt', label: 'Dimarts' },
    { id: 3, short: 'Dc', label: 'Dimecres' },
    { id: 4, short: 'Dj', label: 'Dijous' },
    { id: 5, short: 'Dv', label: 'Divendres' },
    { id: 6, short: 'Ds', label: 'Dissabte' },
    { id: 7, short: 'Dg', label: 'Diumenge' },
  ],
  gl: [
    { id: 1, short: 'L', label: 'Luns' },
    { id: 2, short: 'M', label: 'Martes' },
    { id: 3, short: 'X', label: 'Mércores' },
    { id: 4, short: 'J', label: 'Xoves' },
    { id: 5, short: 'V', label: 'Venres' },
    { id: 6, short: 'S', label: 'Sábado' },
    { id: 7, short: 'D', label: 'Domingo' },
  ],
};

function formatMinutesLabel(min: number): string {
  if (!min || min <= 0) return '0 min';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const rem = min % 60;
  return rem > 0 ? `${h} h ${rem} min` : `${h} h`;
}

function formatDurationSeconds(seg: number): string {
  if (!seg || seg <= 0) return '0 s';
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  if (m === 0) return `${s} s`;
  return s > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${m} min`;
}

function formatDateTimeShort(
  isoOrDate: string | null | undefined,
  emptyLabel = 'Sin registros'
): string {
  if (!isoOrDate) return emptyLabel;
  if (isoOrDate.length <= 10) {
    const parts = isoOrDate.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return isoOrDate;
  }
  const dt = new Date(isoOrDate);
  if (Number.isNaN(dt.getTime())) return isoOrDate;
  const d = String(dt.getDate()).padStart(2, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${d}/${m} · ${hh}:${mm}`;
}

export const AnalyticsDashboardView: React.FC<AnalyticsDashboardViewProps> = ({
  currentUser,
  cursoActual,
  trimestreActual = 1,
  availableUsers = [],
  alumnosCuaderno = [],
  selectedStudentRef,
  onClearSelectedStudent,
  initialSection = 'global',
  onCursoChange,
  onAbrirAjusteNivelAlumno,
}) => {
  const { locale, pick, t } = useTranslation();
  const weekDays = WEEK_DAYS_BY_LOCALE[locale] || WEEK_DAYS_BY_LOCALE.es;
  const emptyDateLabel = pick({
    es: 'Sin registros',
    eu: 'Erregistrorik gabe',
    ca: 'Sense registres',
    gl: 'Sen rexistros',
  });
  const moduloOptions = useMemo(() => {
    const meta = getMathModulesMeta(locale);
    return [
      {
        key: 'Todos',
        label: pick({
          es: 'Todos los Módulos (Oculux Math)',
          eu: 'Modulu Guztiak (Oculux Math)',
          ca: 'Tots els Mòduls (Oculux Math)',
          gl: 'Todos os Módulos (Oculux Math)',
        }),
      },
      ...meta.map((m) => ({ key: m.id, label: m.nombre })),
      {
        key: 'eleva',
        label: pick({
          es: 'Registro Salón / Copiloto',
          eu: 'Areto / Kopilotu Erregistroa',
          ca: 'Registre Saló / Copilot',
          gl: 'Rexistro Salón / Copiloto',
        }),
      },
      {
        key: 'diario_lector',
        label: t('header.tabs.diario'),
      },
    ];
  }, [locale, pick, t]);

  const esResponsableRed =
    currentUser.rol === 'responsable_institucion' ||
    currentUser.rol === 'super_admin' ||
    currentUser.rol === 'superadmin';
  const isSuperAdminRole =
    currentUser.rol === 'super_admin' ||
    (currentUser.rol as any) === 'superadmin' ||
    Boolean(currentUser.email && currentUser.email.toLowerCase().includes('admin'));
  const esCoordinador = currentUser.rol === 'coordinador_etapa';
  const esProfesor = !esResponsableRed && !esCoordinador;

  const [activeSection, setActiveSection] = useState<DashboardSectionTab>(
    selectedStudentRef ? 'alumno' : initialSection
  );
  const [internalStudentRef, setInternalStudentRef] = useState<{ id?: string; nombre?: string } | null>(
    selectedStudentRef || null
  );

  // Filtros globales unificados
  const [colegioSeleccionadoId, setColegioSeleccionadoId] = useState<string>(
    esResponsableRed ? '' : currentUser.colegioId || ''
  );
  const [aulaSeleccionadaId, setAulaSeleccionadaId] = useState<string>('');
  const [cursoFiltro, setCursoFiltro] = useState<string>('Todos');
  const [moduloFiltro, setModuloFiltro] = useState<string>('Todos');
  const [fechaDesde, setFechaDesde] = useState<string>('');
  const [fechaHasta, setFechaHasta] = useState<string>('');

  // Catálogos y datos
  const [colegios, setColegios] = useState<Colegio[]>([]);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [aulasCargadas, setAulasCargadas] = useState<boolean>(false);
  const [alumnos, setAlumnos] = useState<Usuario[]>([]);
  const [analyticsData, setAnalyticsData] = useState<NetworkAnalyticsPayload | null>(null);
  const [cargando, setCargando] = useState<boolean>(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  // Gráficas interactividad (hover tooltips)
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);
  const [hoveredHourIdx, setHoveredHourIdx] = useState<number | null>(null);

  // Auditoría de horarios y uso
  const [auditView, setAuditView] = useState<AuditSubView>(esProfesor ? 'aulas' : 'colegios');
  const [accessRules, setAccessRules] = useState<ReglaHorarioAcceso[]>([]);
  const [ruleScopeTipo, setRuleScopeTipo] = useState<'global' | 'colegio' | 'aula'>(
    esResponsableRed ? 'global' : esCoordinador ? 'colegio' : 'aula'
  );
  const [ruleScopeId, setRuleScopeId] = useState<string>(
    esResponsableRed ? 'global' : esCoordinador ? currentUser.colegioId || '' : currentUser.aulaId || ''
  );
  const [ruleHoraInicio, setRuleHoraInicio] = useState<string>('08:30');
  const [ruleHoraFin, setRuleHoraFin] = useState<string>('20:00');
  const [ruleDias, setRuleDias] = useState<number[]>([1, 2, 3, 4, 5]);
  const [ruleLimiteMin, setRuleLimiteMin] = useState<number>(60);
  const [ruleHabilitado, setRuleHabilitado] = useState<boolean>(true);
  const [ruleBloquear, setRuleBloquear] = useState<boolean>(false);
  const [guardandoRegla, setGuardandoRegla] = useState<boolean>(false);
  const [feedbackRegla, setFeedbackRegla] = useState<string | null>(null);

  // Modal de ajuste manual de nivel DUA/ZPD por el docente
  const [alumnoParaAjuste, setAlumnoParaAjuste] = useState<Usuario | null>(null);
  const [nuevoNivelAsignado, setNuevoNivelAsignado] = useState<string>('2º Primaria');
  const [guardandoNivel, setGuardandoNivel] = useState<boolean>(false);

  // Sincronizar ámbito de filtros y limpiar caché previa al cambiar de usuario/rol
  useEffect(() => {
    setAnalyticsData(null);
    setAlumnos([]);
    setAulas([]);
    setAulasCargadas(false);
    setAccessRules([]);
    setColegioSeleccionadoId(esResponsableRed ? '' : currentUser.colegioId || '');
    setAulaSeleccionadaId('');
    setCursoFiltro('Todos');
    setAuditView(esProfesor ? 'aulas' : 'colegios');
    setRuleScopeTipo(esResponsableRed ? 'global' : esCoordinador ? 'colegio' : 'aula');
    setRuleScopeId(
      esResponsableRed ? 'global' : esCoordinador ? currentUser.colegioId || '' : currentUser.aulaId || ''
    );
  }, [currentUser.id, currentUser.rol, currentUser.colegioId, currentUser.aulaId, esResponsableRed, esCoordinador, esProfesor]);

  // Sincronización con deep-link externo (e.g. desde Cuaderno profe -> Analítica)
  useEffect(() => {
    if (selectedStudentRef) {
      setInternalStudentRef(selectedStudentRef);
      setActiveSection('alumno');
    }
  }, [selectedStudentRef]);

  useEffect(() => {
    if (initialSection === 'alumno') {
      setActiveSection('alumno');
    }
  }, [initialSection]);

  // Cargar centros, aulas y reglas horarias
  useEffect(() => {
    let active = true;
    const headers = getOculuxAuthHeaders();
    fetch('/api/schools', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (active && d?.schools) setColegios(d.schools);
      })
      .catch(() => {});

    fetch('/api/classrooms', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (active && d?.classrooms) setAulas(d.classrooms);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAulasCargadas(true);
      });

    fetch('/api/access-control', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (active && d?.rules) setAccessRules(d.rules);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [currentUser.id, currentUser.rol]);

  const coordinatorSchoolIds = useMemo(() => {
    const ids = new Set<string>();
    if (currentUser.colegioId) ids.add(currentUser.colegioId);
    for (const c of colegios) {
      if (c.coordinadorEtapaId === currentUser.id) ids.add(c.id);
    }
    return ids;
  }, [colegios, currentUser.colegioId, currentUser.id]);

  const aulasFiltradasPorColegio = useMemo(() => {
    let base = aulas;
    if (esProfesor) {
      base = aulas.filter(
        (a) => a.profesorId === currentUser.id || a.id === currentUser.aulaId
      );
    } else if (esCoordinador) {
      base = aulas.filter((a) => coordinatorSchoolIds.has(a.colegioId));
    }
    if (!colegioSeleccionadoId) return base;
    return base.filter((a) => a.colegioId === colegioSeleccionadoId);
  }, [aulas, colegioSeleccionadoId, esProfesor, esCoordinador, coordinatorSchoolIds, currentUser.id, currentUser.aulaId]);

  const colegiosDisponibles = useMemo(() => {
    if (esCoordinador) {
      return colegios.filter((c) => coordinatorSchoolIds.has(c.id));
    }
    if (!esProfesor) return colegios;
    const assignedSchoolIds = new Set(aulasFiltradasPorColegio.map((a) => a.colegioId));
    if (currentUser.colegioId) assignedSchoolIds.add(currentUser.colegioId);
    return colegios.filter((c) => assignedSchoolIds.has(c.id));
  }, [esCoordinador, esProfesor, colegios, coordinatorSchoolIds, aulasFiltradasPorColegio, currentUser.colegioId]);

  const cursosDisponibles = useMemo(() => {
    const all = ['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'];
    if (!esProfesor && !esCoordinador) return all;
    const assignedCourses = new Set(aulasFiltradasPorColegio.map((a) => a.curso));
    return all.filter((c) => assignedCourses.has(c));
  }, [esProfesor, esCoordinador, aulasFiltradasPorColegio]);

  useEffect(() => {
    if (!esCoordinador || colegiosDisponibles.length === 0) return;
    const hasSelected = colegiosDisponibles.some((c) => c.id === colegioSeleccionadoId);
    if (!hasSelected) {
      setColegioSeleccionadoId(colegiosDisponibles[0].id);
    }
    if (ruleScopeTipo === 'colegio' && !colegiosDisponibles.some((c) => c.id === ruleScopeId)) {
      setRuleScopeId(colegiosDisponibles[0].id);
    }
  }, [esCoordinador, colegiosDisponibles, colegioSeleccionadoId, ruleScopeTipo, ruleScopeId]);

  const cargarAnaliticas = (signal?: AbortSignal) => {
    const effectiveColegioId = esCoordinador
      ? colegioSeleccionadoId ||
        currentUser.colegioId ||
        (colegiosDisponibles.length === 1 ? colegiosDisponibles[0].id : '')
      : !esResponsableRed && currentUser.colegioId
      ? currentUser.colegioId
      : colegioSeleccionadoId;

    setCargando(true);
    setErrorCarga(null);
    const params = new URLSearchParams();
    if (effectiveColegioId) params.append('colegioId', effectiveColegioId);
    if (aulaSeleccionadaId) params.append('aulaId', aulaSeleccionadaId);
    if (cursoFiltro && cursoFiltro !== 'Todos') params.append('curso', cursoFiltro);
    if (moduloFiltro && moduloFiltro !== 'Todos') params.append('modulo', moduloFiltro);
    if (fechaDesde) params.append('fechaDesde', fechaDesde);
    if (fechaHasta) params.append('fechaHasta', fechaHasta);

    const headers = getOculuxAuthHeaders();
    fetch(`/api/analytics/network?${params.toString()}`, { headers, signal })
      .then((res) => {
        if (!res.ok) throw new Error('Error consultando analíticas');
        return res.json();
      })
      .then((data) => {
        if (!signal?.aborted && data?.analytics) {
          setAnalyticsData(data.analytics);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || signal?.aborted) return;
        setErrorCarga(
          pick({
            es: 'No se pudieron cargar las métricas en este momento.',
            eu: 'Ezin izan dira metrikak kargatu une honetan.',
            ca: 'No s’han pogut carregar les mètriques en aquest moment.',
            gl: 'Non se puideron cargar as métricas neste momento.',
          })
        );
      })
      .finally(() => {
        if (!signal?.aborted) setCargando(false);
      });

    const userParams = new URLSearchParams({ rol: 'alumno' });
    if (effectiveColegioId) userParams.append('colegioId', effectiveColegioId);
    if (aulaSeleccionadaId) userParams.append('aulaId', aulaSeleccionadaId);

    fetch(`/api/users?${userParams.toString()}`, { headers, signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!signal?.aborted && data?.users) setAlumnos(data.users);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const controller = new AbortController();
    cargarAnaliticas(controller.signal);
    return () => controller.abort();
  }, [currentUser.id, currentUser.rol, colegioSeleccionadoId, aulaSeleccionadaId, cursoFiltro, moduloFiltro, fechaDesde, fechaHasta]);

  const hayFiltrosActivos = Boolean(
    (esResponsableRed && colegioSeleccionadoId) ||
      aulaSeleccionadaId ||
      cursoFiltro !== 'Todos' ||
      moduloFiltro !== 'Todos' ||
      fechaDesde ||
      fechaHasta
  );

  const handleLimpiarFiltros = () => {
    if (esResponsableRed) setColegioSeleccionadoId('');
    setAulaSeleccionadaId('');
    setCursoFiltro('Todos');
    setModuloFiltro('Todos');
    setFechaDesde('');
    setFechaHasta('');
  };

  const handleVerAnaliticaEstudiante = (alumnoId: string, alumnoNombre: string) => {
    setInternalStudentRef({ id: alumnoId, nombre: alumnoNombre });
    setActiveSection('alumno');
  };

  const handleGuardarReasignacionNivel = async () => {
    if (!alumnoParaAjuste) return;
    setGuardandoNivel(true);
    try {
      const res = await fetch(`/api/users/${alumnoParaAjuste.id}/course-level`, {
        method: 'PATCH',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ newCourse: nuevoNivelAsignado }),
      });
      if (res.ok) {
        setAlumnos((prev) =>
          prev.map((a) => (a.id === alumnoParaAjuste.id ? { ...a, cursoMisionesAsignado: nuevoNivelAsignado } : a))
        );
        setAlumnoParaAjuste(null);
        cargarAnaliticas();
      }
    } catch {
      // Silencio seguro
    } finally {
      setGuardandoNivel(false);
    }
  };

  const handleGuardarReglaAcceso = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoRegla(true);
    setFeedbackRegla(null);

    let scopeNombre = 'Toda la Red Oculux';
    let targetScopeId = 'global';
    if (ruleScopeTipo === 'colegio') {
      const col = colegiosDisponibles.find((c) => c.id === ruleScopeId) || colegiosDisponibles[0];
      targetScopeId = col?.id || ruleScopeId;
      scopeNombre = col ? `${col.nombre} (${col.localidad})` : 'Colegio seleccionado';
    } else if (ruleScopeTipo === 'aula') {
      const aula = aulasFiltradasPorColegio.find((a) => a.id === ruleScopeId) || aulasFiltradasPorColegio[0];
      targetScopeId = aula?.id || ruleScopeId;
      const col = colegiosDisponibles.find((c) => c.id === aula?.colegioId);
      scopeNombre = aula ? `${aula.nombre}${col ? ` · ${col.nombre}` : ''}` : 'Clase seleccionada';
    }

    try {
      const res = await fetch('/api/access-control', {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          scopeTipo: ruleScopeTipo,
          scopeId: targetScopeId,
          scopeNombre,
          habilitado: ruleHabilitado,
          horaInicio: ruleHoraInicio,
          horaFin: ruleHoraFin,
          diasPermitidos: ruleDias.length > 0 ? ruleDias : [1, 2, 3, 4, 5],
          limiteDiarioMinutos: ruleLimiteMin,
          bloquearFueraHorario: ruleBloquear,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.rule) {
          setAccessRules((prev) => {
            const idx = prev.findIndex((r) => r.id === d.rule.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = d.rule;
              return copy;
            }
            return [...prev, d.rule];
          });
          setFeedbackRegla(
            pick({
              es: `Regla guardada para ${d.rule.scopeNombre}.`,
              eu: `Araua gordeta: ${d.rule.scopeNombre}.`,
              ca: `Regla desada per a ${d.rule.scopeNombre}.`,
              gl: `Regra gardada para ${d.rule.scopeNombre}.`,
            })
          );
        }
      } else {
        setFeedbackRegla(
          pick({
            es: 'No se pudo guardar la regla de horario.',
            eu: 'Ezin izan da ordutegi-araua gorde.',
            ca: 'No s’ha pogut desar la regla d’horari.',
            gl: 'Non se puido gardar a regra de horario.',
          })
        );
      }
    } catch {
      setFeedbackRegla(
        pick({
          es: 'Error de conexión guardando la regla.',
          eu: 'Konexio-errorea araua gordetzean.',
          ca: 'Error de connexió en desar la regla.',
          gl: 'Erro de conexión ao gardar a regra.',
        })
      );
    } finally {
      setGuardandoRegla(false);
    }
  };

  const handleToggleReglaActiva = async (rule: ReglaHorarioAcceso) => {
    try {
      const res = await fetch('/api/access-control', {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...rule, habilitado: !rule.habilitado }),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.rule) {
          setAccessRules((prev) => prev.map((r) => (r.id === d.rule.id ? d.rule : r)));
        }
      }
    } catch {}
  };

  const handleEliminarRegla = async (id: string) => {
    try {
      const res = await fetch(`/api/access-control/${id}`, {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      });
      if (res.ok) {
        setAccessRules((prev) => prev.filter((r) => r.id !== id));
      }
    } catch {}
  };

  // Valores derivados para gráficas SVG
  const maxSerieSesiones = useMemo(() => {
    if (!analyticsData?.serieUsoDiario?.length) return 1;
    return Math.max(1, ...analyticsData.serieUsoDiario.map((d) => d.sesiones));
  }, [analyticsData]);

  const maxModuloMinutos = useMemo(() => {
    if (!analyticsData?.resumenPorModulo?.length) return 1;
    return Math.max(1, ...analyticsData.resumenPorModulo.map((m) => m.tiempoTotalMinutos));
  }, [analyticsData]);

  const maxHoraMinutos = useMemo(() => {
    if (!analyticsData?.distribucionHoraria?.length) return 1;
    return Math.max(1, ...analyticsData.distribucionHoraria.map((h) => Math.max(h.minutos, h.sesiones * 2)));
  }, [analyticsData]);

  const picoHorario = useMemo(() => {
    if (!analyticsData?.distribucionHoraria?.length) return null;
    const sorted = [...analyticsData.distribucionHoraria].sort(
      (a, b) => b.sesiones - a.sesiones || b.minutos - a.minutos
    );
    return sorted[0]?.sesiones > 0 ? sorted[0] : null;
  }, [analyticsData]);

  const assignedAulaIds = useMemo(
    () => new Set(aulasFiltradasPorColegio.map((a) => a.id)),
    [aulasFiltradasPorColegio]
  );

  const visibleAccessRules = useMemo(() => {
    if (esProfesor) {
      return accessRules.filter((r) => r.scopeTipo === 'aula' && assignedAulaIds.has(r.scopeId));
    }
    if (esCoordinador) {
      return accessRules.filter(
        (r) =>
          (r.scopeTipo === 'colegio' && coordinatorSchoolIds.has(r.scopeId)) ||
          (r.scopeTipo === 'aula' && assignedAulaIds.has(r.scopeId))
      );
    }
    return accessRules;
  }, [esProfesor, esCoordinador, accessRules, coordinatorSchoolIds, assignedAulaIds]);

  const scopedAnalyticsData = useMemo(() => {
    if (!analyticsData) return null;
    if (!esProfesor && !esCoordinador) return analyticsData;
    const assignedCourses = new Set(aulasFiltradasPorColegio.map((a) => a.curso));
    const allowedAulaNames = new Set(aulasFiltradasPorColegio.map((a) => a.nombre));
    const allowedAlumnoIds = new Set<string>([
      ...alumnos.map((u) => u.id),
      ...aulasFiltradasPorColegio.flatMap((a) => a.alumnosIds || []),
      ...(esCoordinador
        ? availableUsers
            .filter(
              (u) =>
                u.rol === 'alumno' &&
                ((Boolean(u.colegioId) && coordinatorSchoolIds.has(u.colegioId!)) ||
                  (Boolean(u.aulaId) && assignedAulaIds.has(u.aulaId!)))
            )
            .map((u) => u.id)
        : []),
    ]);
    return {
      ...analyticsData,
      comparativaColegios: esCoordinador
        ? analyticsData.comparativaColegios.filter((c) => coordinatorSchoolIds.has(c.colegioId))
        : [],
      controlUsoPorAula: analyticsData.controlUsoPorAula.filter((a) => assignedAulaIds.has(a.aulaId)),
      comparativaCursos: analyticsData.comparativaCursos.filter((c) => assignedCourses.has(c.curso)),
      controlUsoPorAlumno: analyticsData.controlUsoPorAlumno.filter(
        (al) => allowedAlumnoIds.has(al.alumnoId) || allowedAulaNames.has(al.aulaNombre)
      ),
      registroAccesosRecientes: analyticsData.registroAccesosRecientes.filter(
        (reg) => allowedAlumnoIds.has(reg.alumnoId) || allowedAulaNames.has(reg.aulaNombre)
      ),
    };
  }, [analyticsData, esProfesor, esCoordinador, coordinatorSchoolIds, assignedAulaIds, aulasFiltradasPorColegio, alumnos, availableUsers]);

  const mergedUsersForStudentView = useMemo(() => {
    if (esProfesor) {
      if (alumnos.length > 0) return alumnos;
      const assignedStudentIds = new Set(aulasFiltradasPorColegio.flatMap((a) => a.alumnosIds || []));
      return availableUsers.filter(
        (u) =>
          u.rol === 'alumno' &&
          ((Boolean(u.aulaId) && assignedAulaIds.has(u.aulaId!)) || assignedStudentIds.has(u.id))
      );
    }
    if (esCoordinador) {
      if (alumnos.length > 0) return alumnos;
      const assignedStudentIds = new Set(aulasFiltradasPorColegio.flatMap((a) => a.alumnosIds || []));
      return availableUsers.filter(
        (u) =>
          u.rol === 'alumno' &&
          ((Boolean(u.colegioId) && coordinatorSchoolIds.has(u.colegioId!)) ||
            (Boolean(u.aulaId) && assignedAulaIds.has(u.aulaId!)) ||
            assignedStudentIds.has(u.id))
      );
    }
    if (availableUsers.length > 0) return availableUsers;
    return alumnos;
  }, [esProfesor, esCoordinador, coordinatorSchoolIds, availableUsers, alumnos, aulasFiltradasPorColegio, assignedAulaIds]);

  return (
    <div className="space-y-5 font-['Plus_Jakarta_Sans']">
      {/* CABECERA Y BARRA DE FILTROS UNIFICADA */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-['Fredoka'] tracking-tight">
              {pick({
                es: 'Análisis de resultados',
                eu: 'Emaitzen analisia',
                ca: 'Anàlisi de resultats',
                gl: 'Análise de resultados',
              })}
            </h2>
          </div>

          {/* Navegación por Sub-secciones del Cuadro de Mando */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveSection('global')}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSection === 'global'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>
                {pick({
                  es: 'Visión Global y Módulos',
                  eu: 'Ikuspegi Orokorra eta Moduluak',
                  ca: 'Visió Global i Mòduls',
                  gl: 'Visión Global e Módulos',
                })}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('alumno')}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSection === 'alumno'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {pick({
                  es: 'Análisis por Alumno',
                  eu: 'Ikaslearen Analisia',
                  ca: 'Anàlisi per Alumne',
                  gl: 'Análise por Alumno',
                })}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('horarios')}
              className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeSection === 'horarios'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-4 h-4 text-amber-600" />
              <span>
                {pick({
                  es: 'Horarios y Control de Uso',
                  eu: 'Ordutegiak eta Erabilera Kontrola',
                  ca: 'Horaris i Control d’Ús',
                  gl: 'Horarios e Control de Uso',
                })}
              </span>
            </button>

            {isSuperAdminRole && (
              <button
                type="button"
                onClick={() => setActiveSection('api_usage')}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeSection === 'api_usage'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Cpu className="w-4 h-4 text-purple-600" />
                <span>
                  {pick({
                    es: 'Monitoreo API y IA (Super Admin)',
                    eu: 'API eta IA Jarraipena (Super Admin)',
                    ca: 'Monitoratge API i IA (Super Admin)',
                    gl: 'Monitorización API e IA (Super Admin)',
                  })}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Barra de Filtros Dinámicos */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
          {/* Colegio */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              {pick({ es: 'Colegio', eu: 'Ikastetxea', ca: 'Col·legi', gl: 'Colexio' })}
            </label>
            <select
              value={colegioSeleccionadoId}
              disabled={!esResponsableRed && Boolean(currentUser.colegioId)}
              onChange={(e) => {
                setColegioSeleccionadoId(e.target.value);
                setAulaSeleccionadaId('');
              }}
              className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 disabled:opacity-70"
            >
              {esResponsableRed && (
                <option value="">
                  {pick({
                    es: 'Toda la Red (Todos)',
                    eu: 'Sare Osoa (Guztiak)',
                    ca: 'Tota la Xarxa (Tots)',
                    gl: 'Toda a Rede (Todos)',
                  })}
                </option>
              )}
              {colegiosDisponibles.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.nombre} ({col.localidad})
                </option>
              ))}
            </select>
          </div>

          {/* Clase / Aula */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              {pick({ es: 'Clase / Aula', eu: 'Gela', ca: 'Classe / Aula', gl: 'Clase / Aula' })}
            </label>
            <select
              value={aulaSeleccionadaId}
              onChange={(e) => setAulaSeleccionadaId(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">
                {!esResponsableRed && !esCoordinador
                  ? pick({
                      es: 'Todas mis Clases',
                      eu: 'Nire Gela Guztiak',
                      ca: 'Totes les meves Classes',
                      gl: 'Todas as miñas Clases',
                    })
                  : pick({
                      es: 'Todas las Clases',
                      eu: 'Gela Guztiak',
                      ca: 'Totes les Classes',
                      gl: 'Todas as Clases',
                    })}
              </option>
              {aulasFiltradasPorColegio.map((aula) => (
                <option key={aula.id} value={aula.id}>
                  {aula.nombre} · {formatCursoLabel(aula.curso, locale)}
                </option>
              ))}
            </select>
          </div>

          {/* Curso */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              {t('common.course')}
            </label>
            <select
              value={cursoFiltro}
              onChange={(e) => {
                setCursoFiltro(e.target.value);
                if (onCursoChange && e.target.value !== 'Todos') {
                  onCursoChange(e.target.value);
                }
              }}
              className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Todos">
                {esProfesor
                  ? pick({
                      es: 'Todos mis cursos',
                      eu: 'Nire maila guztiak',
                      ca: 'Tots els meus cursos',
                      gl: 'Todos os meus cursos',
                    })
                  : pick({
                      es: 'Todos (1º a 6º)',
                      eu: 'Guztiak (LH 1 - LH 6)',
                      ca: 'Tots (1r a 6è)',
                      gl: 'Todos (1.º a 6.º)',
                    })}
              </option>
              {cursosDisponibles.map((c) => (
                <option key={c} value={c}>
                  {formatCursoLabel(c, locale)}
                </option>
              ))}
            </select>
          </div>

          {/* Módulo */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              {pick({ es: 'Módulo', eu: 'Modulua', ca: 'Mòdul', gl: 'Módulo' })}
            </label>
            <select
              value={moduloFiltro}
              onChange={(e) => setModuloFiltro(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            >
              {moduloOptions.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Rango de fechas */}
          <div className="grid grid-cols-2 gap-1.5 sm:col-span-2 lg:col-span-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                {pick({ es: 'Desde', eu: 'Noiztik', ca: 'Des de', gl: 'Desde' })}
              </label>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                {pick({ es: 'Hasta', eu: 'Noiz arte', ca: 'Fins a', gl: 'Ata' })}
              </label>
              <div className="flex gap-1.5">
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  className="w-full min-h-[42px] bg-slate-50 hover:bg-white rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-800 border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                {hayFiltrosActivos ? (
                  <button
                    type="button"
                    onClick={handleLimpiarFiltros}
                    title={pick({
                      es: 'Limpiar filtros aplicados',
                      eu: 'Garbitu iragazkiak',
                      ca: 'Neteja els filtres',
                      gl: 'Limpar filtros aplicados',
                    })}
                    className="min-h-[42px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {pick({ es: 'Limpiar', eu: 'Garbitu', ca: 'Netejar', gl: 'Limpar' })}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => cargarAnaliticas()}
                    title={pick({
                      es: 'Recargar datos',
                      eu: 'Birkargatu datuak',
                      ca: 'Recarrega dades',
                      gl: 'Recargar datos',
                    })}
                    className="min-h-[42px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {errorCarga && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs font-semibold flex items-center justify-between">
          <span>{errorCarga}</span>
          <button
            type="button"
            onClick={() => cargarAnaliticas()}
            className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-rose-800 font-bold cursor-pointer"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {esProfesor && aulasCargadas && aulasFiltradasPorColegio.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl p-4 text-xs font-semibold">
          {pick({
            es: 'Actualmente no tienes clases asignadas en este colegio. Solo puedes consultar los resultados de las clases y alumnos que tengas asignados.',
            eu: 'Une honetan ez duzu esleitutako gelarik ikastetxe honetan. Zure gela eta ikasleen emaitzak soilik kontsulta ditzakezu.',
            ca: 'Actualment no tens classes assignades en aquest col·legi. Només pots consultar els resultats de les classes i alumnes assignats.',
            gl: 'Actualmente non tes clases asignadas neste colexio. Só podes consultar os resultados das clases e alumnos asignados.',
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-SECCIÓN 1: VISIÓN GLOBAL, 8 MÓDULOS Y GRÁFICAS FILTRADAS         */}
      {/* ===================================================================== */}
      {activeSection === 'global' && (
        <div className="space-y-5">
          <MathTeacherPanel
            cursoInicial={cursoFiltro !== 'Todos' ? cursoFiltro : cursoActual}
            onCursoChange={(c) => {
              setCursoFiltro(c);
              onCursoChange?.(c);
            }}
            availableStudents={availableUsers.filter((u) => u.rol === 'alumno')}
          />
          {/* KPIs Principales (5 columnas en escritorio, tabular-nums) */}
          {analyticsData && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">
                  {pick({ es: 'Sesiones Filtradas', eu: 'Iragazitako Saioak', ca: 'Sessions Filtrades', gl: 'Sesións Filtradas' })}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka'] tabular-nums mt-1">
                  {analyticsData.totalSesionesFiltradas}
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
                  {analyticsData.totalAlumnosFiltrados}{' '}
                  {pick({ es: 'alumnos en ámbito', eu: 'ikasle eremuan', ca: 'alumnes en l’àmbit', gl: 'alumnos no ámbito' })}
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">
                  {pick({ es: 'Eficacia Media', eu: 'Batez Besteko Eraginkortasuna', ca: 'Eficàcia Mitjana', gl: 'Eficacia Media' })}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-['Fredoka'] tabular-nums mt-1">
                  {analyticsData.mediaEficacia} <span className="text-xs font-bold">pts</span>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {pick({ es: 'Rendimiento ponderado', eu: 'Emaitza haztatua', ca: 'Rendiment ponderat', gl: 'Rendemento ponderado' })}
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">
                  {pick({ es: 'Ritmo Cálculo / Problemas', eu: 'Kalkulu / Problema Erritmoa', ca: 'Ritme Càlcul / Problemes', gl: 'Ritmo Cálculo / Problemas' })}
                </span>
                <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-black text-sky-700 font-['Fredoka']">
                    {analyticsData.mediaPCPM}
                  </span>
                  <span className="text-[11px] text-slate-400">op/m</span>
                  <span className="text-slate-300">/</span>
                  <span className="text-xl sm:text-2xl font-black text-indigo-700 font-['Fredoka']">
                    {analyticsData.mediaPPMSilenciosa}
                  </span>
                  <span className="text-[11px] text-slate-400">u/m</span>
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">
                  {pick({ es: 'Indicador de agilidad', eu: 'Arintasun adierazlea', ca: 'Indicador d’agilitat', gl: 'Indicador de axilidade' })}
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">
                  {pick({ es: 'Tiempo Practicado', eu: 'Praktikatutako Denbora', ca: 'Temps Practicat', gl: 'Tempo Practicado' })}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka'] tabular-nums mt-1">
                  {formatMinutesLabel(analyticsData.tiempoTotalPracticaMinutos)}
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
                  {analyticsData.tiempoPilotoMinutos}m indiv. · {analyticsData.tiempoCopilotoMinutos}m copiloto
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 col-span-2 sm:col-span-1">
                <span className="text-xs font-semibold text-slate-500">
                  {pick({ es: 'Acierto Global', eu: 'Asmatze Orokorra', ca: 'Encert Global', gl: 'Acerto Global' })}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-indigo-700 font-['Fredoka'] tabular-nums mt-1">
                  {analyticsData.desglosePreguntas?.literales || 0}%
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block tabular-nums">
                  Inf: {analyticsData.desglosePreguntas?.inferenciales || 0}% · Glob: {analyticsData.desglosePreguntas?.globales || 0}%
                </span>
              </div>
            </div>
          )}

          {/* TABLA COMPLETA DE RESULTADOS DE TODOS LOS MÓDULOS */}
          {analyticsData?.resumenPorModulo && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Resultados Completos de Práctica por Módulo',
                      eu: 'Praktikako Emaitza Osoak Moduluka',
                      ca: 'Resultats Complets de Pràctica per Mòdul',
                      gl: 'Resultados Completos de Práctica por Módulo',
                    })}
                  </h3>
                </div>
                {moduloFiltro !== 'Todos' && (
                  <button
                    type="button"
                    onClick={() => setModuloFiltro('Todos')}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200 cursor-pointer"
                  >
                    {pick({
                      es: 'Ver todos los módulos',
                      eu: 'Ikusi modulu guztiak',
                      ca: 'Veure tots els mòduls',
                      gl: 'Ver todos os módulos',
                    })}
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                    <tr>
                      <th className="p-3">{pick({ es: 'Módulo de Práctica', eu: 'Praktika Modulua', ca: 'Mòdul de Pràctica', gl: 'Módulo de Práctica' })}</th>
                      <th className="p-3">{pick({ es: 'Vinculación Curricular', eu: 'Lotura Kurrikularra', ca: 'Vinculació Curricular', gl: 'Vinculación Curricular' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Sesiones', eu: 'Saioak', ca: 'Sessions', gl: 'Sesións' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Alumnos', eu: 'Ikasleak', ca: 'Alumnes', gl: 'Alumnos' })}</th>
                      <th className="p-3 text-right">{pick({ es: '% Acierto Medio', eu: 'Batez besteko %', ca: '% Encert Mitjà', gl: '% Acerto Medio' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Nota Media', eu: 'Batez Besteko Nota', ca: 'Nota Mitjana', gl: 'Nota Media' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Tiempo Acumulado', eu: 'Denbora Metatua', ca: 'Temps Acumulat', gl: 'Tempo Acumulado' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Media / Sesión', eu: 'Batez bestekoa / Saioa', ca: 'Mitjana / Sessió', gl: 'Media / Sesión' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analyticsData.resumenPorModulo.map((mod) => {
                      const seleccionado = moduloFiltro === mod.moduloKey;
                      const notaColor =
                        mod.notaMedia === null
                          ? 'text-slate-400'
                          : mod.notaMedia >= 8.5
                          ? 'text-green-800 font-bold'
                          : mod.notaMedia >= 6.5
                          ? 'text-green-600 font-bold'
                          : mod.notaMedia >= 5
                          ? 'text-yellow-700 font-bold'
                          : 'text-red-700 font-bold';
                      return (
                        <tr
                          key={mod.moduloKey}
                          onClick={() =>
                            setModuloFiltro((prev) => (prev === mod.moduloKey ? 'Todos' : mod.moduloKey))
                          }
                          className={`cursor-pointer transition-colors ${
                            seleccionado ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="p-3 font-bold text-slate-900">
                            {mod.nombre}
                            {seleccionado && (
                              <span className="ml-2 text-[11px] font-semibold text-indigo-700">
                                · {pick({ es: 'Filtrado', eu: 'Iragazia', ca: 'Filtrat', gl: 'Filtrado' })}
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-slate-600">{mod.criterio}</td>
                          <td className="p-3 text-right font-bold text-slate-900 tabular-nums">
                            {mod.sesiones}
                          </td>
                          <td className="p-3 text-right text-slate-700 tabular-nums">
                            {mod.alumnosActivos}
                          </td>
                          <td className="p-3 text-right font-semibold text-slate-800 tabular-nums">
                            {mod.aciertoPct !== null ? `${mod.aciertoPct}%` : '—'}
                          </td>
                          <td className={`p-3 text-right tabular-nums ${notaColor}`}>
                            {mod.notaMedia !== null ? `${mod.notaMedia} / 10` : '—'}
                          </td>
                          <td className="p-3 text-right font-semibold text-slate-800 tabular-nums">
                            {formatMinutesLabel(mod.tiempoTotalMinutos)}
                          </td>
                          <td className="p-3 text-right text-slate-600 tabular-nums">
                            {mod.sesiones > 0 ? formatDurationSeconds(mod.tiempoMedioSegundos) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GRÁFICAS DE USO FILTRADAS (2 PANELES SVG) */}
          {analyticsData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Gráfica A: Evolución diaria de sesiones y minutos */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-['Fredoka']">
                      {pick({
                        es: 'Evolución Diaria de Uso (Filtrada)',
                        eu: 'Eguneroko Erabileraren Bilakaera (Iragazia)',
                        ca: 'Evolució Diària d’Ús (Filtrada)',
                        gl: 'Evolución Diaria de Uso (Filtrada)',
                      })}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {pick({
                        es: 'Sesiones completadas y minutos de práctica por fecha',
                        eu: 'Osatutako saioak eta praktika minutuak dataren arabera',
                        ca: 'Sessions completades i minuts de pràctica per data',
                        gl: 'Sesións completadas e minutos de práctica por data',
                      })}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {analyticsData.serieUsoDiario.length}{' '}
                    {pick({ es: 'días con actividad', eu: 'egun jarduerarekin', ca: 'dies amb activitat', gl: 'días con actividade' })}
                  </span>
                </div>

                {analyticsData.serieUsoDiario.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-100">
                    {pick({
                      es: 'No hay sesiones registradas para los filtros seleccionados.',
                      eu: 'Ez dago erregistratutako saiorik aukeratutako iragazkietarako.',
                      ca: 'No hi ha sessions registrades per als filtres seleccionats.',
                      gl: 'Non hai sesións rexistradas para os filtros seleccionados.',
                    })}
                  </div>
                ) : (
                  <div className="relative pt-2">
                    {hoveredDayIdx !== null && analyticsData.serieUsoDiario[hoveredDayIdx] && (
                      <div className="mb-2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-3 tabular-nums">
                        <span>{formatDateTimeShort(analyticsData.serieUsoDiario[hoveredDayIdx].fecha, emptyDateLabel)}</span>
                        <span>·</span>
                        <span>{analyticsData.serieUsoDiario[hoveredDayIdx].sesiones} ses.</span>
                        <span>·</span>
                        <span>{analyticsData.serieUsoDiario[hoveredDayIdx].minutos} min</span>
                      </div>
                    )}
                    <svg viewBox="0 0 560 190" className="w-full h-48 overflow-visible" role="img" aria-label="Gráfica diaria de sesiones">
                      {/* Líneas horizontales de guía */}
                      {[0, 0.5, 1].map((frac, idx) => {
                        const y = 150 - frac * 120;
                        const labelVal = Math.round(maxSerieSesiones * frac);
                        return (
                          <g key={idx}>
                            <line x1="36" y1={y} x2="548" y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
                            <text x="28" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                              {labelVal}
                            </text>
                          </g>
                        );
                      })}

                      {/* Barras diarias */}
                      {analyticsData.serieUsoDiario.map((item, idx) => {
                        const count = analyticsData.serieUsoDiario.length;
                        const slotW = (548 - 44) / Math.max(1, count);
                        const barW = Math.min(34, Math.max(10, slotW * 0.62));
                        const x = 44 + idx * slotW + (slotW - barW) / 2;
                        const barH = Math.max(6, (item.sesiones / maxSerieSesiones) * 120);
                        const y = 150 - barH;
                        const isHover = hoveredDayIdx === idx;
                        return (
                          <g
                            key={item.fecha}
                            onMouseEnter={() => setHoveredDayIdx(idx)}
                            onMouseLeave={() => setHoveredDayIdx(null)}
                            className="cursor-pointer"
                          >
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="5"
                              fill={isHover ? '#4338ca' : '#6366f1'}
                            />
                            <text
                              x={x + barW / 2}
                              y={y - 5}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill="#334155"
                            >
                              {item.sesiones}
                            </text>
                            {(count <= 10 || idx % Math.ceil(count / 8) === 0 || idx === count - 1) && (
                              <text
                                x={x + barW / 2}
                                y={170}
                                textAnchor="middle"
                                fontSize="9.5"
                                fill="#64748b"
                              >
                                {item.fecha.slice(5)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}
              </div>

              {/* Gráfica B: Distribución de minutos de uso por módulo */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-['Fredoka']">
                      {pick({
                        es: 'Tiempo de Práctica por Módulo (Filtrado)',
                        eu: 'Praktika Denbora Moduluka (Iragazia)',
                        ca: 'Temps de Pràctica per Mòdul (Filtrat)',
                        gl: 'Tempo de Práctica por Módulo (Filtrado)',
                      })}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {pick({
                        es: 'Comparativa de minutos dedicados en cada herramienta',
                        eu: 'Tresna bakoitzean eskainitako minutuen alderaketa',
                        ca: 'Comparativa de minuts dedicats a cada eina',
                        gl: 'Comparativa de minutos dedicados en cada ferramenta',
                      })}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Total: {formatMinutesLabel(analyticsData.tiempoTotalPracticaMinutos)}
                  </span>
                </div>

                <div className="space-y-2.5 pt-1">
                  {analyticsData.resumenPorModulo.map((m) => {
                    const widthPct = Math.round((m.tiempoTotalMinutos / maxModuloMinutos) * 100);
                    return (
                      <div key={m.moduloKey} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800 truncate pr-2">{m.nombre}</span>
                          <span className="font-bold text-slate-700 tabular-nums whitespace-nowrap">
                            {m.tiempoTotalMinutos} min · {m.sesiones} ses.
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-2.5 rounded-full bg-indigo-600 transition-all"
                            style={{ width: `${m.tiempoTotalMinutos > 0 ? Math.max(4, widthPct) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* COMPARATIVA CURRICULAR POR CURSOS */}
          {scopedAnalyticsData?.comparativaCursos && scopedAnalyticsData.comparativaCursos.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {esProfesor
                      ? pick({
                          es: 'Evolución de tus Cursos Asignados',
                          eu: 'Zure Esleitutako Mailen Bilakaera',
                          ca: 'Evolució dels teus Cursos Assignats',
                          gl: 'Evolución dos teus Cursos Asignados',
                        })
                      : pick({
                          es: 'Evolución Comparativa de Cursos (1.º a 6.º de Primaria)',
                          eu: 'Mailen Bilakaera Konparatiboa (LH 1 - LH 6)',
                          ca: 'Evolució Comparativa de Cursos (1r a 6è de Primària)',
                          gl: 'Evolución Comparativa de Cursos (1.º a 6.º de Primaria)',
                        })}
                  </h3>
                </div>
                <span className="text-xs text-slate-500">
                  {pick({
                    es: 'Indicadores globales filtrados',
                    eu: 'Iragazitako adierazle orokorrak',
                    ca: 'Indicadors globals filtrats',
                    gl: 'Indicadores globais filtrados',
                  })}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                    <tr>
                      <th className="p-3">{t('common.course')}</th>
                      <th className="p-3 text-right">{pick({ es: 'Sesiones', eu: 'Saioak', ca: 'Sessions', gl: 'Sesións' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Tiempo Uso', eu: 'Erabilera Denbora', ca: 'Temps d’Ús', gl: 'Tempo de Uso' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Ritmo Cálculo', eu: 'Kalkulu Erritmoa', ca: 'Ritme Càlcul', gl: 'Ritmo Cálculo' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Ritmo Problemas', eu: 'Problema Erritmoa', ca: 'Ritme Problemes', gl: 'Ritmo Problemas' })}</th>
                      <th className="p-3 text-right">{pick({ es: 'Eficacia Media', eu: 'Batez Besteko Eraginkortasuna', ca: 'Eficàcia Mitjana', gl: 'Eficacia Media' })}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scopedAnalyticsData.comparativaCursos.map((c) => (
                      <tr key={c.curso} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-900">{formatCursoLabel(c.curso, locale)}</td>
                        <td className="p-3 text-right tabular-nums text-slate-700">{c.sesiones}</td>
                        <td className="p-3 text-right tabular-nums text-slate-700">
                          {formatMinutesLabel(c.minutosUso)}
                        </td>
                        <td className="p-3 text-right font-semibold text-sky-700 tabular-nums">
                          {c.pcpmMedia} op/m
                        </td>
                        <td className="p-3 text-right font-semibold text-indigo-700 tabular-nums">
                          {c.ppmSilenciosaMedia} u/m
                        </td>
                        <td className="p-3 text-right font-bold text-emerald-700 tabular-nums">
                          {c.eficaciaMedia} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COMPARATIVA MACRO-INSTITUCIONAL ENTRE COLEGIOS */}
          {esResponsableRed && analyticsData?.comparativaColegios && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Comparativa de Centros de la Red',
                      eu: 'Sareko Ikastetxeen Konparazioa',
                      ca: 'Comparativa de Centres de la Xarxa',
                      gl: 'Comparativa de Centros da Rede',
                    })}
                  </h3>
                </div>
                <span className="text-xs text-slate-500">
                  {analyticsData.comparativaColegios.length}{' '}
                  {pick({ es: 'centros mostrados', eu: 'ikastetxe erakutsita', ca: 'centres mostrants', gl: 'centros mostrados' })}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {analyticsData.comparativaColegios.map((col) => (
                  <div
                    key={col.colegioId}
                    className={`p-4 rounded-xl border transition-colors ${
                      colegioSeleccionadoId === col.colegioId
                        ? 'bg-indigo-50/70 border-indigo-400'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="mb-2">
                      <div className="font-bold text-sm text-slate-900">{col.nombre}</div>
                      <div className="text-[11px] text-slate-500">
                        {col.localidad} · {col.alumnosActivos}{' '}
                        {pick({ es: 'alumnos', eu: 'ikasle', ca: 'alumnes', gl: 'alumnos' })}
                      </div>
                    </div>
                    <div className="space-y-1 text-xs text-slate-600 tabular-nums">
                      <div className="flex justify-between">
                        <span>{pick({ es: 'Sesiones:', eu: 'Saioak:', ca: 'Sessions:', gl: 'Sesións:' })}</span>
                        <strong className="text-slate-900">{col.sesiones}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{pick({ es: 'Tiempo acumulado:', eu: 'Denbora metatua:', ca: 'Temps acumulat:', gl: 'Tempo acumulado:' })}</span>
                        <strong className="text-indigo-700">{col.tiempoTotalHoras} h</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{pick({ es: 'Eficacia media:', eu: 'Batez besteko eraginkortasuna:', ca: 'Eficàcia mitjana:', gl: 'Eficacia media:' })}</span>
                        <strong className="text-emerald-700">{col.eficaciaLectoraMedia} pts</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>{pick({ es: 'Trabajo Copiloto:', eu: 'Kopilotu Lana:', ca: 'Treball Copilot:', gl: 'Traballo Copiloto:' })}</span>
                        <strong className="text-slate-900">{col.participacionCopilotoPct}%</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setColegioSeleccionadoId((prev) =>
                          prev === col.colegioId ? '' : col.colegioId
                        )
                      }
                      className="w-full mt-3 min-h-[38px] py-1.5 rounded-lg text-xs font-bold bg-white hover:bg-indigo-50 text-indigo-800 border border-slate-200 cursor-pointer"
                    >
                      {colegioSeleccionadoId === col.colegioId
                        ? pick({ es: 'Ver toda la Red', eu: 'Ikusi Sare Osoa', ca: 'Veure tota la Xarxa', gl: 'Ver toda a Rede' })
                        : pick({ es: 'Filtrar este Centro', eu: 'Iragazi Ikastetxe Hau', ca: 'Filtra aquest Centre', gl: 'Filtrar este Centro' })}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-SECCIÓN 2: ANÁLISIS POR ALUMNO INTEGRADO                         */}
      {/* ===================================================================== */}
      {activeSection === 'alumno' && (
        <div className="space-y-4">
          <StudentAnalyticsView
            embedded
            externalColegioId={colegioSeleccionadoId}
            externalAulaId={aulaSeleccionadaId}
            externalCursoFiltro={cursoFiltro}
            allowedCursos={esProfesor ? cursosDisponibles : undefined}
            currentUser={currentUser}
            cursoActual={cursoActual}
            trimestreActual={trimestreActual}
            availableUsers={mergedUsersForStudentView}
            alumnosCuaderno={alumnosCuaderno}
            selectedStudentRef={internalStudentRef}
            onClearSelectedStudent={() => {
              setInternalStudentRef(null);
              if (onClearSelectedStudent) onClearSelectedStudent();
            }}
          />
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-SECCIÓN API USAGE MONITORING (SUPER ADMIN)                        */}
      {/* ===================================================================== */}
      {activeSection === 'api_usage' && isSuperAdminRole && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute right-4 top-4 opacity-10">
              <Cpu className="w-36 h-36" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30 text-[10px] font-black uppercase tracking-wider">
                  Super Admin · Telemetría en Tiempo Real
                </span>
              </div>
              <h2 className="text-2xl font-black font-['Fredoka'] tracking-tight">
                Monitoreo de Uso API y Modelos Gemini
              </h2>
              <p className="text-xs text-purple-200 mt-1 max-w-2xl">
                Supervisión centralizada de peticiones, consumo de tokens (prompt + completado), latencia media de respuesta y auditoría de llamadas a la IA y servicios de backend.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Peticiones Totales API</p>
                <h4 className="text-2xl font-black text-slate-900 mt-1 font-mono">
                  {analyticsData?.apiUsageSummary?.totalRequests || 0}
                </h4>
                <p className="text-[11px] text-emerald-600 font-bold mt-1">
                  ✓ {analyticsData?.apiUsageSummary?.successRatePct || 100}% éxito operativas
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xl">
                📊
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Consumo de Tokens</p>
                <h4 className="text-2xl font-black text-indigo-700 mt-1 font-mono">
                  {(analyticsData?.apiUsageSummary?.totalTokens || 0).toLocaleString()}
                </h4>
                <p className="text-[11px] text-slate-500 font-bold mt-1">
                  Prompt: {(analyticsData?.apiUsageSummary?.promptTokens || 0).toLocaleString()} · Resp: {(analyticsData?.apiUsageSummary?.completionTokens || 0).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xl">
                ⚡
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Latencia Media API</p>
                <h4 className="text-2xl font-black text-slate-900 mt-1 font-mono">
                  {analyticsData?.apiUsageSummary?.avgLatencyMs || 0} ms
                </h4>
                <p className="text-[11px] text-emerald-600 font-bold mt-1">
                  ⚡ Rendimiento óptimo en cloud
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-xl">
                ⏱️
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Modelo IA Activo</p>
                <h4 className="text-lg font-black text-slate-900 mt-1 font-mono truncate max-w-[160px]">
                  gemini-4-hydrogen
                </h4>
                <p className="text-[11px] text-indigo-600 font-bold mt-1">
                  Google GenAI SDK 0.x
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xl">
                🤖
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
              Desglose de Peticiones por Endpoint de API y IA
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-3">Endpoint / Módulo</th>
                    <th className="p-3 text-center">Peticiones</th>
                    <th className="p-3 text-right">Tokens Acumulados</th>
                    <th className="p-3 text-right">Latencia Media</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analyticsData?.apiUsageSummary?.requestsByEndpoint || []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-500">
                        No hay registros de llamadas a la API en este periodo.
                      </td>
                    </tr>
                  ) : (
                    (analyticsData?.apiUsageSummary?.requestsByEndpoint || []).map((ep, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-mono font-bold text-slate-900">{ep.endpoint}</td>
                        <td className="p-3 text-center font-bold text-indigo-700">{ep.requests}</td>
                        <td className="p-3 text-right font-mono font-semibold text-slate-700">{ep.tokens.toLocaleString()}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-600">{ep.avgMs} ms</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
              Auditoría Reciente de Llamadas API / IA
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-3">Marca de Tiempo</th>
                    <th className="p-3">Institución / Colegio</th>
                    <th className="p-3">Clase / Aula</th>
                    <th className="p-3">Usuario (Actor)</th>
                    <th className="p-3">Endpoint / Modelo</th>
                    <th className="p-3 text-right">Tokens</th>
                    <th className="p-3 text-right">Duración</th>
                    <th className="p-3 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(analyticsData?.apiUsageSummary?.recentLogs || []).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-500">
                        Sin registros de auditoría recientes.
                      </td>
                    </tr>
                  ) : (
                    (analyticsData?.apiUsageSummary?.recentLogs || []).map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono text-slate-600 whitespace-nowrap">
                          {formatDateTimeShort(log.timestamp)}
                        </td>
                        <td className="p-3 font-semibold text-slate-900">
                          <div>{log.colegioNombre || 'Centro'}</div>
                          <div className="text-[10px] text-slate-500">{log.institucionNombre || 'Red'}</div>
                        </td>
                        <td className="p-3 text-slate-700 font-medium">{log.aulaNombre || 'Sin aula'}</td>
                        <td className="p-3 text-slate-700">
                          <div className="font-bold text-slate-900">{log.actorNombre || 'Usuario'}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{log.actorEmail || ''}</div>
                        </td>
                        <td className="p-3 font-mono">
                          <div className="font-bold text-slate-900">{log.endpoint}</div>
                          <div className="text-[10px] text-slate-500">{log.model}</div>
                        </td>
                        <td className="p-3 text-right font-mono font-semibold text-indigo-700">
                          {log.tokensTotal} <span className="text-[10px] text-slate-400">({log.tokensPrompt}+{log.tokensCompletion})</span>
                        </td>
                        <td className="p-3 text-right font-mono text-slate-700">{log.durationMs} ms</td>
                        <td className="p-3 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black ${
                            log.status === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}>
                            {log.status === 'success' ? 'Éxito' : 'Error'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-SECCIÓN 3: HORARIOS DE PRÁCTICA, AUDITORÍA Y CONTROL DE ACCESO    */}
      {/* ===================================================================== */}
      {activeSection === 'horarios' && (
        <div className="space-y-5">
          {/* Gráfica Horaria (07h a 22h) */}
          {analyticsData && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Cuándo Practican: Distribución por Franja Horaria (07:00 – 22:00)',
                      eu: 'Noiz Praktikatzen Dute: Ordu-tarteen Banaketa (07:00 – 22:00)',
                      ca: 'Quan Practiquen: Distribució per Franja Horària (07:00 – 22:00)',
                      gl: 'Cando Practican: Distribución por Franxa Horaria (07:00 – 22:00)',
                    })}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {pick({
                      es: 'Volumen de sesiones y minutos filtrados por colegio, clase, curso, módulo y fecha',
                      eu: 'Ikastetxe, gela, maila, modulu eta dataren arabera iragazitako saio eta minutu kopurua',
                      ca: 'Volum de sessions i minuts filtrats per col·legi, classe, curs, mòdul i data',
                      gl: 'Volume de sesións e minutos filtrados por colexio, clase, curso, módulo e data',
                    })}
                  </p>
                </div>
                {picoHorario && (
                  <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg tabular-nums self-start sm:self-auto">
                    {pick({ es: 'Franja pico:', eu: 'Ordu puntakoa:', ca: 'Franja punta:', gl: 'Franxa pico:' })}{' '}
                    {picoHorario.etiqueta} ({picoHorario.sesiones} ses. · {picoHorario.minutos} min)
                  </span>
                )}
              </div>

              {hoveredHourIdx !== null && analyticsData.distribucionHoraria[hoveredHourIdx] && (
                <div className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-3 tabular-nums">
                  <span>{analyticsData.distribucionHoraria[hoveredHourIdx].etiqueta}</span>
                  <span>·</span>
                  <span>{analyticsData.distribucionHoraria[hoveredHourIdx].sesiones} ses.</span>
                  <span>·</span>
                  <span>{analyticsData.distribucionHoraria[hoveredHourIdx].minutos} min</span>
                </div>
              )}

              <svg viewBox="0 0 640 175" className="w-full h-44 overflow-visible" role="img" aria-label="Distribución horaria de práctica">
                {[0, 0.5, 1].map((f, i) => {
                  const y = 140 - f * 110;
                  return (
                    <line
                      key={i}
                      x1="28"
                      y1={y}
                      x2="628"
                      y2={y}
                      stroke="#e2e8f0"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  );
                })}
                {analyticsData.distribucionHoraria.map((h, idx) => {
                  const count = analyticsData.distribucionHoraria.length;
                  const slotW = (628 - 32) / Math.max(1, count);
                  const barW = Math.max(14, slotW * 0.65);
                  const x = 32 + idx * slotW + (slotW - barW) / 2;
                  const val = Math.max(h.minutos, h.sesiones * 2);
                  const barH = val > 0 ? Math.max(6, (val / maxHoraMinutos) * 110) : 2;
                  const y = 140 - barH;
                  const isHover = hoveredHourIdx === idx;
                  const isSchoolHours = h.hora >= 9 && h.hora <= 16;
                  return (
                    <g
                      key={h.hora}
                      onMouseEnter={() => setHoveredHourIdx(idx)}
                      onMouseLeave={() => setHoveredHourIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="4"
                        fill={
                          val === 0
                            ? '#e2e8f0'
                            : isHover
                            ? '#b45309'
                            : isSchoolHours
                            ? '#0284c7'
                            : '#f59e0b'
                        }
                      />
                      {h.sesiones > 0 && (
                        <text
                          x={x + barW / 2}
                          y={y - 5}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#334155"
                        >
                          {h.sesiones}
                        </text>
                      )}
                      <text
                        x={x + barW / 2}
                        y={158}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#64748b"
                      >
                        {h.etiqueta}
                      </text>
                    </g>
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span>
                  {pick({
                    es: 'Azul: Horario lectivo (09h–16h)',
                    eu: 'Urdina: Eskola-ordutegia (09h–16h)',
                    ca: 'Blau: Horari lectiu (09h–16h)',
                    gl: 'Azul: Horario lectivo (09h–16h)',
                  })}
                </span>
                <span>·</span>
                <span>
                  {pick({
                    es: 'Ámbar: Horario extraescolar / hogar',
                    eu: 'Anbarra: Eskolaz kanpoko / etxeko ordutegia',
                    ca: 'Ambre: Horari extraescolar / llar',
                    gl: 'Ámbar: Horario extraescolar / fogar',
                  })}
                </span>
              </div>
            </div>
          )}

          {/* Control de Tiempo y Cuándo Practican */}
          {analyticsData && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Control de Práctica: Cuándo y Cuánto Tiempo Practican',
                      eu: 'Praktika Kontrola: Noiz eta Zenbat Denbora Praktikatzen Duten',
                      ca: 'Control de Pràctica: Quan i Quant Temps Practiquen',
                      gl: 'Control de Práctica: Cando e Canto Tempo Practican',
                    })}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {pick({
                      es: 'Seguimiento detallado por centros, clases, alumnado y registro cronológico de accesos',
                      eu: 'Ikastetxe, gela, ikasle eta sarbideen erregistro kronologikoaren jarraipen zehatza',
                      ca: 'Seguiment detallat per centres, classes, alumnat i registre cronològic d’accessos',
                      gl: 'Seguimento detallado por centros, clases, alumnado e rexistro cronolóxico de accesos',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200 overflow-x-auto">
                  {(
                    [
                      ...(!esProfesor
                        ? [
                            {
                              id: 'colegios' as AuditSubView,
                              label: pick({
                                es: 'Por Colegios',
                                eu: 'Ikastetxez',
                                ca: 'Per Col·legis',
                                gl: 'Por Colexios',
                              }),
                            },
                          ]
                        : []),
                      {
                        id: 'aulas' as AuditSubView,
                        label: esProfesor
                          ? pick({ es: 'Mis Clases', eu: 'Nire Gelak', ca: 'Les meves Classes', gl: 'As miñas Clases' })
                          : pick({ es: 'Por Clases', eu: 'Gelaka', ca: 'Per Classes', gl: 'Por Clases' }),
                      },
                      {
                        id: 'alumnos' as AuditSubView,
                        label: pick({ es: 'Por Alumnos', eu: 'Ikasleka', ca: 'Per Alumnes', gl: 'Por Alumnos' }),
                      },
                      {
                        id: 'accesos' as AuditSubView,
                        label: pick({
                          es: 'Registro de Accesos',
                          eu: 'Sarbide Erregistroa',
                          ca: 'Registre d’Accessos',
                          gl: 'Rexistro de Accesos',
                        }),
                      },
                    ]
                  ).map((tabItem) => (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setAuditView(tabItem.id)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                        auditView === tabItem.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tabItem.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabla 1: Por Colegios */}
              {!esProfesor && auditView === 'colegios' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="p-3">{pick({ es: 'Centro Escolar', eu: 'Ikastetxea', ca: 'Centre Escolar', gl: 'Centro Escolar' })}</th>
                        <th className="p-3">{pick({ es: 'Localidad', eu: 'Herria', ca: 'Localitat', gl: 'Localidade' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Alumnos', eu: 'Ikasleak', ca: 'Alumnes', gl: 'Alumnos' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Sesiones', eu: 'Saioak', ca: 'Sessions', gl: 'Sesións' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Tiempo Total', eu: 'Denbora Guztira', ca: 'Temps Total', gl: 'Tempo Total' })}</th>
                        <th className="p-3 text-right">{pick({ es: '% Copiloto', eu: '% Kopilotua', ca: '% Copilot', gl: '% Copiloto' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Último Acceso', eu: 'Azken Sarbidea', ca: 'Últim Accés', gl: 'Último Acceso' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(scopedAnalyticsData?.comparativaColegios || []).map((col) => (
                        <tr key={col.colegioId} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-900">{col.nombre}</td>
                          <td className="p-3 text-slate-600">{col.localidad}</td>
                          <td className="p-3 text-right tabular-nums">{col.alumnosActivos}</td>
                          <td className="p-3 text-right font-bold tabular-nums">{col.sesiones}</td>
                          <td className="p-3 text-right font-bold text-indigo-700 tabular-nums">
                            {formatMinutesLabel(col.tiempoTotalMinutos)}
                          </td>
                          <td className="p-3 text-right tabular-nums">{col.participacionCopilotoPct}%</td>
                          <td className="p-3 text-right text-slate-600 tabular-nums">
                            {formatDateTimeShort(col.ultimoAcceso, emptyDateLabel)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabla 2: Por Clases (Aulas) */}
              {(auditView === 'aulas' || (esProfesor && auditView === 'colegios')) && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="p-3">{pick({ es: 'Clase / Aula', eu: 'Gela', ca: 'Classe / Aula', gl: 'Clase / Aula' })}</th>
                        <th className="p-3">{pick({ es: 'Colegio', eu: 'Ikastetxea', ca: 'Col·legi', gl: 'Colexio' })}</th>
                        <th className="p-3">{t('common.course')}</th>
                        <th className="p-3 text-right">{pick({ es: 'Alumnos', eu: 'Ikasleak', ca: 'Alumnes', gl: 'Alumnos' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Sesiones', eu: 'Saioak', ca: 'Sessions', gl: 'Sesións' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Tiempo Total', eu: 'Denbora Guztira', ca: 'Temps Total', gl: 'Tempo Total' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Media / Sesión', eu: 'Batez bestekoa / Saioa', ca: 'Mitjana / Sessió', gl: 'Media / Sesión' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Último Acceso', eu: 'Azken Sarbidea', ca: 'Últim Accés', gl: 'Último Acceso' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(scopedAnalyticsData?.controlUsoPorAula || []).map((aula) => (
                        <tr key={aula.aulaId} className="hover:bg-slate-50">
                          <td className="p-3 font-bold text-slate-900">{aula.nombre}</td>
                          <td className="p-3 text-slate-600">{aula.colegioNombre}</td>
                          <td className="p-3 text-slate-600">{formatCursoLabel(aula.curso, locale)}</td>
                          <td className="p-3 text-right tabular-nums">{aula.alumnosActivos}</td>
                          <td className="p-3 text-right font-bold tabular-nums">{aula.sesiones}</td>
                          <td className="p-3 text-right font-bold text-indigo-700 tabular-nums">
                            {formatMinutesLabel(aula.tiempoTotalMinutos)}
                          </td>
                          <td className="p-3 text-right tabular-nums">
                            {formatDurationSeconds(aula.tiempoMedioPorSesionSeg)}
                          </td>
                          <td className="p-3 text-right text-slate-600 tabular-nums">
                            {formatDateTimeShort(aula.ultimoAcceso, emptyDateLabel)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabla 3: Por Alumnos */}
              {auditView === 'alumnos' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="p-3">{t('common.student')}</th>
                        <th className="p-3">{pick({ es: 'Colegio · Clase', eu: 'Ikastetxea · Gela', ca: 'Col·legi · Classe', gl: 'Colexio · Clase' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Sesiones', eu: 'Saioak', ca: 'Sessions', gl: 'Sesións' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Tiempo Practicado', eu: 'Praktikatutako Denbora', ca: 'Temps Practicat', gl: 'Tempo Practicado' })}</th>
                        <th className="p-3">{pick({ es: 'Módulos Utilizados', eu: 'Erabilitako Moduluak', ca: 'Mòduls Utilitzats', gl: 'Módulos Utilizados' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Último Acceso', eu: 'Azken Sarbidea', ca: 'Últim Accés', gl: 'Último Acceso' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Acciones', eu: 'Ekintzak', ca: 'Accions', gl: 'Accións' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(scopedAnalyticsData?.controlUsoPorAlumno || []).map((al) => {
                        const matchedUser = alumnos.find((u) => u.id === al.alumnoId);
                        return (
                          <tr key={al.alumnoId} className="hover:bg-slate-50">
                            <td className="p-3 font-bold text-slate-900">
                              <button
                                type="button"
                                onClick={() => handleVerAnaliticaEstudiante(al.alumnoId, al.alumnoNombre)}
                                className="text-left hover:text-indigo-700 hover:underline cursor-pointer"
                              >
                                {al.alumnoNombre}
                              </button>
                            </td>
                            <td className="p-3 text-slate-600">
                              {al.colegioNombre} · {al.aulaNombre}
                            </td>
                            <td className="p-3 text-right font-bold tabular-nums">{al.sesiones}</td>
                            <td className="p-3 text-right font-bold text-indigo-700 tabular-nums">
                              {formatMinutesLabel(al.tiempoTotalMinutos)}
                            </td>
                            <td className="p-3 text-slate-600">
                              {al.modulosUsados.length > 0 ? al.modulosUsados.join(', ') : emptyDateLabel}
                            </td>
                            <td className="p-3 text-right text-slate-600 tabular-nums">
                              {formatDateTimeShort(al.ultimoAcceso, emptyDateLabel)}
                            </td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleVerAnaliticaEstudiante(al.alumnoId, al.alumnoNombre)}
                                  className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs border border-indigo-200 cursor-pointer whitespace-nowrap"
                                >
                                  {pick({ es: 'Ver Analítica', eu: 'Ikusi Analisia', ca: 'Veure Analítica', gl: 'Ver Analítica' })}
                                </button>
                                {matchedUser && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onAbrirAjusteNivelAlumno) {
                                        onAbrirAjusteNivelAlumno(matchedUser);
                                      } else {
                                        setAlumnoParaAjuste(matchedUser);
                                        setNuevoNivelAsignado(
                                          matchedUser.cursoMisionesAsignado || matchedUser.curso || '2º Primaria'
                                        );
                                      }
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 cursor-pointer whitespace-nowrap"
                                  >
                                    {pick({ es: 'Ajustar Nivel', eu: 'Doitu Maila', ca: 'Ajustar Nivell', gl: 'Axustar Nivel' })}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tabla 4: Registro Cronológico de Accesos */}
              {auditView === 'accesos' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                      <tr>
                        <th className="p-3">{pick({ es: 'Fecha y Hora', eu: 'Data eta Ordua', ca: 'Data i Hora', gl: 'Data e Hora' })}</th>
                        <th className="p-3">{t('common.student')}</th>
                        <th className="p-3">{pick({ es: 'Colegio · Clase', eu: 'Ikastetxea · Gela', ca: 'Col·legi · Classe', gl: 'Colexio · Clase' })}</th>
                        <th className="p-3">{pick({ es: 'Módulo y Actividad', eu: 'Modulua eta Jarduera', ca: 'Mòdul i Activitat', gl: 'Módulo e Actividade' })}</th>
                        <th className="p-3">{pick({ es: 'Modalidad', eu: 'Modalitatea', ca: 'Modalitat', gl: 'Modalidade' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Duración', eu: 'Iraupena', ca: 'Durada', gl: 'Duración' })}</th>
                        <th className="p-3 text-right">{pick({ es: 'Valoración', eu: 'Balorazioa', ca: 'Valoració', gl: 'Valoración' })}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(scopedAnalyticsData?.registroAccesosRecientes || []).length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-500">
                            {pick({
                              es: 'No hay accesos registrados para los filtros aplicados.',
                              eu: 'Ez dago erregistratutako sarbiderik aplikatutako iragazkietarako.',
                              ca: 'No hi ha accessos registrats per als filtres aplicats.',
                              gl: 'Non hai accesos rexistrados para os filtros aplicados.',
                            })}
                          </td>
                        </tr>
                      ) : (
                        (scopedAnalyticsData?.registroAccesosRecientes || []).map((reg) => (
                          <tr key={reg.id} className="hover:bg-slate-50">
                            <td className="p-3 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                              {formatDateTimeShort(reg.fechaHora || reg.fecha, emptyDateLabel)}
                            </td>
                            <td className="p-3 font-bold text-slate-900">{reg.alumnoNombre}</td>
                            <td className="p-3 text-slate-600">
                              {reg.colegioNombre} · {reg.aulaNombre}
                            </td>
                            <td className="p-3">
                              <div className="font-semibold text-slate-900">{reg.moduloLabel}</div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[260px]">
                                {reg.tituloActividad}
                              </div>
                            </td>
                            <td className="p-3 text-slate-600 capitalize">{reg.modoTrabajo}</td>
                            <td className="p-3 text-right font-bold text-indigo-700 tabular-nums whitespace-nowrap">
                              {formatDurationSeconds(reg.duracionSegundos)}
                            </td>
                            <td className="p-3 text-right font-bold text-slate-700">
                              {reg.calificacionLomloe || '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PANEL DE CONFIGURACIÓN DE CONTROL HORARIO DE ACCESO A JUEGOS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Control de Horas y Límites de Acceso a los Juegos',
                      eu: 'Jokoetako Orduen eta Sarbide Mugen Kontrola',
                      ca: 'Control d’Hores i Límits d’Accés als Jocs',
                      gl: 'Control de Horas e Límites de Acceso aos Xogos',
                    })}
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {pick({
                    es: 'Configura franjas horarias permitidas, días de la semana y límite diario de minutos por clase, colegio o red global.',
                    eu: 'Konfiguratu baimendutako ordutegiak, asteko egunak eta eguneko minutu muga gelaka, ikastetxeka edo sare osoan.',
                    ca: 'Configura franges horàries permeses, dies de la setmana i límit diari de minuts per classe, col·legi o xarxa global.',
                    gl: 'Configura franxas horarias permitidas, días da semana e límite diario de minutos por clase, colexio ou rede global.',
                  })}
                </p>
              </div>
            </div>

            <form onSubmit={handleGuardarReglaAcceso} className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Ámbito de la Regla', eu: 'Arauaren Eremua', ca: 'Àmbit de la Regla', gl: 'Ámbito da Regra' })}
                  </label>
                  <select
                    value={ruleScopeTipo}
                    onChange={(e) => {
                      const val = e.target.value as 'global' | 'colegio' | 'aula';
                      setRuleScopeTipo(val);
                      if (val === 'global') setRuleScopeId('global');
                      else if (val === 'colegio') setRuleScopeId(colegiosDisponibles[0]?.id || currentUser.colegioId || '');
                      else setRuleScopeId(aulasFiltradasPorColegio[0]?.id || '');
                    }}
                    className="w-full min-h-[42px] bg-white rounded-lg px-3 py-2 text-xs font-semibold border border-slate-200"
                  >
                    {esResponsableRed && (
                      <option value="global">
                        {pick({ es: 'Toda la Red (Global)', eu: 'Sare Osoa (Orokorra)', ca: 'Tota la Xarxa (Global)', gl: 'Toda a Rede (Global)' })}
                      </option>
                    )}
                    {(esResponsableRed || esCoordinador) && (
                      <option value="colegio">
                        {pick({ es: 'Colegio Concreto', eu: 'Ikastetxe Zehatza', ca: 'Col·legi Concret', gl: 'Colexio Concreto' })}
                      </option>
                    )}
                    <option value="aula">
                      {pick({ es: 'Clase / Aula Concreta', eu: 'Gela Zehatza', ca: 'Classe / Aula Concreta', gl: 'Clase / Aula Concreta' })}
                    </option>
                  </select>
                </div>

                {ruleScopeTipo !== 'global' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {ruleScopeTipo === 'colegio'
                        ? pick({ es: 'Seleccionar Colegio', eu: 'Hautatu Ikastetxea', ca: 'Selecciona Col·legi', gl: 'Seleccionar Colexio' })
                        : pick({ es: 'Seleccionar Clase / Aula', eu: 'Hautatu Gela', ca: 'Selecciona Classe / Aula', gl: 'Seleccionar Clase / Aula' })}
                    </label>
                    <select
                      value={ruleScopeId}
                      onChange={(e) => setRuleScopeId(e.target.value)}
                      className="w-full min-h-[42px] bg-white rounded-lg px-3 py-2 text-xs font-semibold border border-slate-200"
                    >
                      {ruleScopeTipo === 'colegio'
                        ? colegiosDisponibles.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre} ({c.localidad})
                            </option>
                          ))
                        : aulasFiltradasPorColegio.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.nombre} · {formatCursoLabel(a.curso, locale)}
                            </option>
                          ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {pick({ es: 'Hora Inicio', eu: 'Hasiera Ordua', ca: 'Hora Inici', gl: 'Hora Inicio' })}
                    </label>
                    <input
                      type="time"
                      value={ruleHoraInicio}
                      onChange={(e) => setRuleHoraInicio(e.target.value)}
                      className="w-full min-h-[42px] bg-white rounded-lg px-2.5 py-2 text-xs font-semibold border border-slate-200 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {pick({ es: 'Hora Fin', eu: 'Amaiera Ordua', ca: 'Hora Fi', gl: 'Hora Fin' })}
                    </label>
                    <input
                      type="time"
                      value={ruleHoraFin}
                      onChange={(e) => setRuleHoraFin(e.target.value)}
                      className="w-full min-h-[42px] bg-white rounded-lg px-2.5 py-2 text-xs font-semibold border border-slate-200 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Límite Diario (min/alumno)', eu: 'Eguneko Muga (min/ikasle)', ca: 'Límit Diari (min/alumne)', gl: 'Límite Diario (min/alumno)' })}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={480}
                    step={5}
                    value={ruleLimiteMin}
                    onChange={(e) => setRuleLimiteMin(Number(e.target.value) || 0)}
                    className="w-full min-h-[42px] bg-white rounded-lg px-3 py-2 text-xs font-semibold border border-slate-200 tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] font-bold text-slate-600 mb-1.5">
                    {pick({ es: 'Días Autorizados de Práctica', eu: 'Baimendutako Praktika Egunak', ca: 'Dies Autoritzats de Pràctica', gl: 'Días Autorizados de Práctica' })}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {weekDays.map((d) => {
                      const activo = ruleDias.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          title={d.label}
                          onClick={() =>
                            setRuleDias((prev) =>
                              prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id].sort()
                            )
                          }
                          className={`min-w-[38px] min-h-[38px] px-2.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                            activo
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {d.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ruleHabilitado}
                      onChange={(e) => setRuleHabilitado(e.target.checked)}
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span>{pick({ es: 'Regla activa', eu: 'Araua aktibo', ca: 'Regla activa', gl: 'Regra activa' })}</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ruleBloquear}
                      onChange={(e) => setRuleBloquear(e.target.checked)}
                      className="w-4 h-4 accent-rose-600"
                    />
                    <span>
                      {pick({
                        es: 'Bloquear juegos fuera de horario o límite',
                        eu: 'Blokeatu jokoak ordutegitik edo mugatik kanpo',
                        ca: 'Bloquejar jocs fora d’horari o límit',
                        gl: 'Bloquear xogos fóra de horario ou límite',
                      })}
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={guardandoRegla}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    {guardandoRegla
                      ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                      : pick({ es: 'Guardar Regla Horaria', eu: 'Gorde Ordutegi Araua', ca: 'Desa Regla Horària', gl: 'Gardar Regra Horaria' })}
                  </button>
                </div>
              </div>

              {feedbackRegla && (
                <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{feedbackRegla}</span>
                </div>
              )}
            </form>

            {/* Tabla de Reglas Configuradas */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="p-3">{pick({ es: 'Ámbito / Destino', eu: 'Eremua / Helmuga', ca: 'Àmbit / Destí', gl: 'Ámbito / Destino' })}</th>
                    <th className="p-3">{pick({ es: 'Franja Horaria', eu: 'Ordu-tartea', ca: 'Franja Horària', gl: 'Franxa Horaria' })}</th>
                    <th className="p-3">{pick({ es: 'Días', eu: 'Egunak', ca: 'Dies', gl: 'Días' })}</th>
                    <th className="p-3 text-right">{pick({ es: 'Límite Diario', eu: 'Eguneko Muga', ca: 'Límit Diari', gl: 'Límite Diario' })}</th>
                    <th className="p-3">{pick({ es: 'Modo de Restricción', eu: 'Murrizketa Modua', ca: 'Mode de Restricció', gl: 'Modo de Restrición' })}</th>
                    <th className="p-3">{pick({ es: 'Estado', eu: 'Egoera', ca: 'Estat', gl: 'Estado' })}</th>
                    <th className="p-3 text-right">{pick({ es: 'Acciones', eu: 'Ekintzak', ca: 'Accions', gl: 'Accións' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleAccessRules.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500">
                        {pick({
                          es: 'Sin reglas horarias configuradas. Crea una arriba para controlar los horarios de acceso.',
                          eu: 'Ez dago ordutegi-araurik konfiguratuta. Sortu bat goian sarbide-ordutegiak kontrolatzeko.',
                          ca: 'Sense regles horàries configurades. Crea’n una a dalt per controlar els horaris d’accés.',
                          gl: 'Sen regras horarias configuradas. Crea unha arriba para controlar os horarios de acceso.',
                        })}
                      </td>
                    </tr>
                  ) : (
                    visibleAccessRules.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{rule.scopeNombre}</div>
                          <div className="text-[11px] text-slate-500 uppercase">{rule.scopeTipo}</div>
                        </td>
                        <td className="p-3 font-mono font-bold text-slate-800 tabular-nums">
                          {rule.horaInicio} – {rule.horaFin}
                        </td>
                        <td className="p-3 text-slate-700 font-semibold">
                          {rule.diasPermitidos
                            .map((d) => weekDays.find((w) => w.id === d)?.short || d)
                            .join(' · ')}
                        </td>
                        <td className="p-3 text-right font-bold tabular-nums text-slate-800">
                          {rule.limiteDiarioMinutos > 0
                            ? `${rule.limiteDiarioMinutos} min`
                            : pick({ es: 'Sin límite', eu: 'Mugarik gabe', ca: 'Sense límit', gl: 'Sen límite' })}
                        </td>
                        <td className="p-3">
                          {rule.bloquearFueraHorario ? (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-bold">
                              <Lock className="w-3.5 h-3.5" />{' '}
                              {pick({ es: 'Bloqueo estricto', eu: 'Blokeo zorrotza', ca: 'Bloqueig estricte', gl: 'Bloqueo estrito' })}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                              <Unlock className="w-3.5 h-3.5" />{' '}
                              {pick({ es: 'Solo registro y seguimiento', eu: 'Erregistroa eta jarraipena soilik', ca: 'Només registre i seguiment', gl: 'Só rexistro e seguimento' })}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => handleToggleReglaActiva(rule)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                              rule.habilitado
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {rule.habilitado
                              ? pick({ es: 'Activa', eu: 'Aktibo', ca: 'Activa', gl: 'Activa' })
                              : pick({ es: 'Pausada', eu: 'Geldituta', ca: 'Pausada', gl: 'Pausada' })}
                          </button>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleEliminarRegla(rule.id)}
                            title={pick({ es: 'Eliminar regla horaria', eu: 'Ezabatu ordutegi-araua', ca: 'Elimina regla horària', gl: 'Eliminar regra horaria' })}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PARA AJUSTAR NIVEL CURRICULAR DE UN ALUMNO */}
      {alumnoParaAjuste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="text-center mb-4">
              <div className="w-11 h-11 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-700 mx-auto mb-2">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-['Fredoka']">
                {pick({
                  es: 'Ajuste Manual de Ruta Curricular',
                  eu: 'Ibilbide Kurrikularraren Eskuzko Doikuntza',
                  ca: 'Ajust Manual de Ruta Curricular',
                  gl: 'Axuste Manual de Ruta Curricular',
                })}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {alumnoParaAjuste.nombre} {alumnoParaAjuste.apellidos} ·{' '}
                {pick({ es: 'Curso oficial:', eu: 'Maila ofiziala:', ca: 'Curs oficial:', gl: 'Curso oficial:' })}{' '}
                {formatCursoLabel(alumnoParaAjuste.curso, locale)}
              </p>
            </div>

            <div className="space-y-3 mb-5">
              <label className="block text-xs font-bold text-slate-700">
                {pick({
                  es: 'Selecciona el nivel de actividades a asignar:',
                  eu: 'Hautatu esleitu beharreko jardueren maila:',
                  ca: 'Selecciona el nivell d’activitats a assignar:',
                  gl: 'Selecciona o nivel de actividades a asignar:',
                })}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNuevoNivelAsignado(c)}
                    className={`min-h-[42px] p-2.5 rounded-xl text-xs font-bold border transition-colors text-center cursor-pointer ${
                      nuevoNivelAsignado === c
                        ? 'bg-indigo-600 text-white border-indigo-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {formatCursoLabel(c, locale)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAlumnoParaAjuste(null)}
                className="flex-1 min-h-[42px] py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={guardandoNivel}
                onClick={handleGuardarReasignacionNivel}
                className="flex-1 min-h-[42px] py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
              >
                {guardandoNivel
                  ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                  : pick({ es: 'Aplicar Ajuste', eu: 'Aplikatu Doikuntza', ca: 'Aplica Ajust', gl: 'Aplicar Axuste' })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
