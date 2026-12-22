import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  School,
  GraduationCap,
  Plus,
  ShieldCheck,
  Building,
  CheckCircle2,
  Calendar,
  Sparkles,
  BarChart3,
  Search,
  UserCheck,
  Sliders,
  Compass,
  Zap,
  FileSpreadsheet,
  Key,
  Printer,
  RefreshCw,
  X,
  RotateCcw,
  ArrowRight,
  Clock,
  UserPlus,
  UserMinus,
  Award,
  Pencil,
  Trash2,
  AlertTriangle,
  Landmark,
  Eye,
  EyeOff,
  Star,
  Download,
  CalendarClock,
} from 'lucide-react';
import { Usuario, Colegio, Aula, RolUsuario, CalendarioTrimestres, ReglaHorarioAcceso, Institucion } from '../types/assessment';
import type { SupportedLang } from '../data/math/types';
import { StudentDuaSettingsModal } from './StudentDuaSettingsModal';
import { BulkUserUploadModal } from './BulkUserUploadModal';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { isSuperAdminEmail } from '../config/superAdmins';
import { ModuleAccessControlPanel } from './ModuleAccessControlPanel';
import { MissionAccessControlPanel } from './MissionAccessControlPanel';
import {
  normalizeSchoolModuleAccess,
  resolveClassroomAllowedModules,
} from '../utils/moduleAccess';
import {
  descargarDocumentoImprimible,
  imprimirElementoDirecto,
} from '../utils/printDownloadHelper';
import { useTranslation } from '../i18n/I18nContext';
import { formatCursoLabel, formatTrimestreLabel } from '../i18n/mathGlossary';
import type { SupportedLocale } from '../i18n/types';

export interface UsersUpdatedEvent {
  type: 'created' | 'updated' | 'deleted';
  user?: Usuario;
  deletedId?: string;
}

interface UserManagementViewProps {
  currentUser: Usuario;
  cursoActual: string;
  onImpersonateUser?: (user: Usuario) => void;
  onModuleAccessUpdated?: () => void;
  onUsersUpdated?: (event?: UsersUpdatedEvent) => void;
  initialSubTab?: 'alumnos' | 'profesores' | 'aulas' | 'colegios' | 'instituciones' | 'promocion' | 'modulos' | 'misiones' | 'horarios';
}

const WEEK_DAYS_BY_LOCALE: Record<SupportedLocale, { id: number; short: string; label: string }[]> = {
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
    { id: 2, short: 'Dm', label: 'Dimarts' },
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
    { id: 4, short: 'Xv', label: 'Xoves' },
    { id: 5, short: 'V', label: 'Venres' },
    { id: 6, short: 'S', label: 'Sábado' },
    { id: 7, short: 'D', label: 'Domingo' },
  ],
};

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  currentUser,
  cursoActual,
  onImpersonateUser,
  onModuleAccessUpdated,
  onUsersUpdated,
  initialSubTab,
}) => {
  const { locale, pick } = useTranslation();
  const isSuperAdminRole =
    currentUser.rol === 'super_admin' ||
    (currentUser.rol as any) === 'superadmin' ||
    isSuperAdminEmail(currentUser.email);

  const isResponsableRole = !isSuperAdminRole && currentUser.rol === 'responsable_institucion';

  const isDirectorRole =
    !isSuperAdminRole &&
    !isResponsableRole &&
    (currentUser.rol === 'coordinador_etapa' || (currentUser.rol as any) === 'director');

  const isProfesorRole =
    !isSuperAdminRole &&
    !isResponsableRole &&
    !isDirectorRole;

  const isImmediateInferiorUser = (curUser: Usuario, target: Usuario): boolean => {
    if (!curUser || !target || curUser.id === target.id) return false;

    const curEmail = curUser.email?.toLowerCase() || '';
    const curRole = (curUser.rol || '').toLowerCase();
    const targetRole = (target.rol || '').toLowerCase();

    const getLevel = (rStr: string, eStr?: string): number => {
      if (isSuperAdminEmail(eStr)) return 5;
      if (rStr === 'super_admin' || rStr === 'superadmin') return 5;
      if (rStr === 'responsable_institucion' || rStr === 'responsable') return 4;
      if (rStr === 'coordinador_etapa' || rStr === 'coordinador') return 3;
      if (rStr === 'profesor' || rStr === 'docente' || rStr === 'tutor') return 2;
      return 1;
    };

    const curLevel = getLevel(curRole, curEmail);
    const targetLevel = getLevel(targetRole, target.email);

    // 1. Super Admin (Nivel 5): Nivel inferior directo = 4 (Responsable), 3 (Director / Coordinador) o traductor
    if (curLevel === 5) {
      return targetLevel === 4 || targetLevel === 3 || targetRole === 'translator';
    }

    // 2. Responsable de Institución (Nivel 4): Nivel inferior directo = 3 (Directores de colegio)
    if (curLevel === 4) {
      if (targetLevel !== 3) return false;
      const matchInst = curUser.institucionId && target.institucionId ? curUser.institucionId === target.institucionId : true;
      const matchCol = curUser.colegioId && target.colegioId ? curUser.colegioId === target.colegioId : true;
      return matchInst || matchCol;
    }

    // 3. Coordinador de Etapa / Director (Nivel 3): Nivel inferior directo = 2 (Docentes de su colegio)
    if (curLevel === 3) {
      if (targetLevel !== 2) return false;
      const coordSchoolIds = new Set<string>();
      if (curUser.colegioId) coordSchoolIds.add(curUser.colegioId);
      for (const col of colegios) {
        if (col.coordinadorEtapaId === curUser.id) coordSchoolIds.add(col.id);
      }
      return Boolean(target.colegioId && coordSchoolIds.has(target.colegioId));
    }

    // 4. Docente / Profesor / Tutor (Nivel 2): Nivel inferior directo = 1 (Alumnos de sus clases asignadas)
    if (curLevel === 2) {
      if (targetLevel !== 1) return false;
      const matchCol = !curUser.colegioId || !target.colegioId || curUser.colegioId === target.colegioId;
      if (!matchCol) return false;
      if (aulas.length > 0) {
        return aulas.some(
          (au) =>
            (au.profesorId === curUser.id || au.id === curUser.aulaId) &&
            (au.id === target.aulaId || Boolean(au.alumnosIds?.includes(target.id)))
        );
      }
      return Boolean(curUser.aulaId && target.aulaId && curUser.aulaId === target.aulaId);
    }

    return false;
  };

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [instituciones, setInstituciones] = useState<Institucion[]>([]);
  const [colegios, setColegios] = useState<Colegio[]>([]);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [cargando, setCargando] = useState(false);
  const [selectedStudentForDua, setSelectedStudentForDua] = useState<Usuario | null>(null);

  // Pestaña activa dentro de la vista de gestión
  const [activeTab, setActiveTab] = useState<
    'alumnos' | 'profesores' | 'aulas' | 'colegios' | 'instituciones' | 'promocion' | 'modulos' | 'misiones' | 'horarios'
  >(initialSubTab || 'alumnos');
  const [focusClassroomModulesId, setFocusClassroomModulesId] = useState<string | null>(null);

  // Estados para Control Horario y Límites de Acceso
  const [accessRules, setAccessRules] = useState<ReglaHorarioAcceso[]>([]);
  const [ruleScopeTipo, setRuleScopeTipo] = useState<'global' | 'colegio' | 'aula'>(
    isSuperAdminRole || isResponsableRole ? 'global' : isDirectorRole ? 'colegio' : 'aula'
  );
  const [ruleScopeId, setRuleScopeId] = useState<string>(
    isSuperAdminRole || isResponsableRole
      ? 'global'
      : isDirectorRole
      ? currentUser.colegioId || ''
      : currentUser.aulaId || ''
  );
  const [ruleHoraInicio, setRuleHoraInicio] = useState<string>('08:30');
  const [ruleHoraFin, setRuleHoraFin] = useState<string>('20:00');
  const [ruleDias, setRuleDias] = useState<number[]>([1, 2, 3, 4, 5]);
  const [ruleLimiteMin, setRuleLimiteMin] = useState<number>(60);
  const [ruleHabilitado, setRuleHabilitado] = useState<boolean>(true);
  const [ruleBloquear, setRuleBloquear] = useState<boolean>(false);
  const [guardandoRegla, setGuardandoRegla] = useState<boolean>(false);
  const [feedbackRegla, setFeedbackRegla] = useState<string | null>(null);

  // Cargar reglas horarias al abrir/montar o cambiar de usuario/rol
  useEffect(() => {
    let active = true;
    setAccessRules([]);
    setRuleScopeTipo(
      isSuperAdminRole || isResponsableRole ? 'global' : isDirectorRole ? 'colegio' : 'aula'
    );
    setRuleScopeId(
      isSuperAdminRole || isResponsableRole
        ? 'global'
        : isDirectorRole
        ? currentUser.colegioId || ''
        : currentUser.aulaId || ''
    );
    const headers = getOculuxAuthHeaders();
    fetch('/api/access-control', { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => {
        if (active && d?.rules) setAccessRules(d.rules);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentUser.id, currentUser.rol, currentUser.colegioId, currentUser.aulaId, isSuperAdminRole, isResponsableRole, isDirectorRole]);

  const WEEK_DAYS = WEEK_DAYS_BY_LOCALE[locale] || WEEK_DAYS_BY_LOCALE.es;

  const handleGuardarReglaAcceso = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoRegla(true);
    setFeedbackRegla(null);

    let scopeNombre = pick({
      es: 'Toda la Red Oculux',
      eu: 'Oculux Sare Osoa',
      ca: 'Tota la Xarxa Oculux',
      gl: 'Toda a Rede Oculux',
    });
    let targetScopeId = 'global';
    if (ruleScopeTipo === 'colegio') {
      const col = colegiosDisponibles.find((c) => c.id === ruleScopeId) || colegiosDisponibles[0];
      targetScopeId = col?.id || ruleScopeId;
      scopeNombre = col
        ? `${col.nombre} (${col.localidad})`
        : pick({
            es: 'Colegio seleccionado',
            eu: 'Hautatutako ikastetxea',
            ca: 'Col·legi seleccionat',
            gl: 'Colexio seleccionado',
          });
    } else if (ruleScopeTipo === 'aula') {
      const aula = aulasFiltradas.find((a) => a.id === ruleScopeId) || aulasFiltradas[0];
      targetScopeId = aula?.id || ruleScopeId;
      const col = colegiosDisponibles.find((c) => c.id === aula?.colegioId);
      scopeNombre = aula
        ? `${aula.nombre}${col ? ` · ${col.nombre}` : ''}`
        : pick({
            es: 'Clase seleccionada',
            eu: 'Hautatutako gela',
            ca: 'Classe seleccionada',
            gl: 'Clase seleccionada',
          });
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
              eu: `Araua gorde da: ${d.rule.scopeNombre}.`,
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
            ca: "No s'ha pogut desar la regla d'horari.",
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

  // Modales de creación
  const [mostrarModalNuevoAlumno, setMostrarModalNuevoAlumno] = useState(false);
  const [mostrarModalNuevoProfesor, setMostrarModalNuevoProfesor] = useState(false);
  const [mostrarModalNuevaAula, setMostrarModalNuevaAula] = useState(false);
  const [mostrarModalNuevoColegio, setMostrarModalNuevoColegio] = useState(false);
  const [mostrarModalNuevaInstitucion, setMostrarModalNuevaInstitucion] = useState(false);
  const [mostrarModalBulkUpload, setMostrarModalBulkUpload] = useState(false);
  const [mostrarModalTarjetasPins, setMostrarModalTarjetasPins] = useState(false);

  // Estados de formularios
  const [nombreForm, setNombreForm] = useState('');
  const [apellidosForm, setApellidosForm] = useState('');
  const [emailForm, setEmailForm] = useState('');
  const [pinForm, setPinForm] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [cursoForm, setCursoForm] = useState(cursoActual);
  const [aulaIdForm, setAulaIdForm] = useState('');
  const [colegioIdForm, setColegioIdForm] = useState(currentUser.colegioId || 'col_1');
  const [createUserRole, setCreateUserRole] = useState<RolUsuario>('profesor');
  const [createAssignedLanguages, setCreateAssignedLanguages] = useState<SupportedLang[]>(['ca', 'eu', 'gl']);
  const [createStudentError, setCreateStudentError] = useState<string | null>(null);
  const [createTeacherError, setCreateTeacherError] = useState<string | null>(null);
  const [savingTeacherCreate, setSavingTeacherCreate] = useState(false);

  // Estados para editar y eliminar alumnos existentes
  const [editingStudent, setEditingStudent] = useState<Usuario | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editApellidos, setEditApellidos] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editEmailWasMasked, setEditEmailWasMasked] = useState(false);
  const [editPin, setEditPin] = useState('');
  const [editCurso, setEditCurso] = useState('2º Primaria');
  const [editColegioId, setEditColegioId] = useState('');
  const [editAulaId, setEditAulaId] = useState('');
  const [editRepetidor, setEditRepetidor] = useState(false);
  const [editActivo, setEditActivo] = useState(true);
  const [editStudentError, setEditStudentError] = useState<string | null>(null);
  const [savingStudentEdit, setSavingStudentEdit] = useState(false);

  const [deletingStudent, setDeletingStudent] = useState<Usuario | null>(null);
  const [deleteStudentError, setDeleteStudentError] = useState<string | null>(null);
  const [deletingStudentLoading, setDeletingStudentLoading] = useState(false);

  // Estados para editar y eliminar profesores existentes
  const [editingTeacher, setEditingTeacher] = useState<Usuario | null>(null);
  const [editTeacherNombre, setEditTeacherNombre] = useState('');
  const [editTeacherApellidos, setEditTeacherApellidos] = useState('');
  const [editTeacherEmail, setEditTeacherEmail] = useState('');
  const [editTeacherColegioId, setEditTeacherColegioId] = useState('');
  const [editTeacherAulaPredeterminadaId, setEditTeacherAulaPredeterminadaId] = useState('');
  const [editTeacherActivo, setEditTeacherActivo] = useState(true);
  const [editTeacherColaborador, setEditTeacherColaborador] = useState(false);
  const [editTeacherRol, setEditTeacherRol] = useState<RolUsuario>('profesor');
  const [editTeacherAssignedLanguages, setEditTeacherAssignedLanguages] = useState<SupportedLang[]>(['ca', 'eu', 'gl']);
  const [editTeacherError, setEditTeacherError] = useState<string | null>(null);
  const [savingTeacherEdit, setSavingTeacherEdit] = useState(false);

  const [deletingTeacher, setDeletingTeacher] = useState<Usuario | null>(null);
  const [deleteTeacherError, setDeleteTeacherError] = useState<string | null>(null);
  const [deletingTeacherLoading, setDeletingTeacherLoading] = useState(false);

  const [studentActionBanner, setStudentActionBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Formulario Aula
  const [nombreAulaForm, setNombreAulaForm] = useState('');
  const [cursoAulaForm, setCursoAulaForm] = useState('2º Primaria');
  const [letraAulaForm, setLetraAulaForm] = useState('A');
  const [profesorIdAulaForm, setProfesorIdAulaForm] = useState('');

  // Formulario Colegio
  const [nombreColegioForm, setNombreColegioForm] = useState('');
  const [localidadColegioForm, setLocalidadColegioForm] = useState('');
  const [provinciaColegioForm, setProvinciaColegioForm] = useState('');
  const [codigoCentroForm, setCodigoCentroForm] = useState('');
  const [redInstitucionForm, setRedInstitucionForm] = useState('Sector Bilbao');
  const [nuevaInstitucionForm, setNuevaInstitucionForm] = useState('');
  const [createSchoolError, setCreateSchoolError] = useState<string | null>(null);
  const [creatingSchool, setCreatingSchool] = useState(false);

  // Formulario Institución (Super Admin)
  const [editingInstitution, setEditingInstitution] = useState<Institucion | null>(null);
  const [nombreInstitucionForm, setNombreInstitucionForm] = useState('');
  const [codigoInstitucionForm, setCodigoInstitucionForm] = useState('');
  const [localidadInstitucionForm, setLocalidadInstitucionForm] = useState('');
  const [responsableInstitucionForm, setResponsableInstitucionForm] = useState('');
  const [institutionFormError, setInstitutionFormError] = useState<string | null>(null);
  const [savingInstitution, setSavingInstitution] = useState(false);

  // Estados para Calendario Trimestral y Promoción
  const [colegioSeleccionadoCalId, setColegioSeleccionadoCalId] = useState<string>('');
  const [calT1Inicio, setCalT1Inicio] = useState('2026-09-01');
  const [calT1Fin, setCalT1Fin] = useState('2026-12-09');
  const [calT2Inicio, setCalT2Inicio] = useState('2026-12-10');
  const [calT2Fin, setCalT2Fin] = useState('2027-03-19');
  const [calT3Inicio, setCalT3Inicio] = useState('2027-03-20');
  const [calT3Fin, setCalT3Fin] = useState('2027-06-23');
  const [notificacionCalendario, setNotificacionCalendario] = useState<string | null>(null);
  const [nuevoAnoAcademico, setNuevoAnoAcademico] = useState('2027/2028');
  const [ejecutandoPromocion, setEjecutandoPromocion] = useState(false);
  const [mensajePromocion, setMensajePromocion] = useState<string | null>(null);

  // Estados para Gestión de Alumnos de la Clase y Repetidores
  const [aulaSeleccionadaParaAlumnos, setAulaSeleccionadaParaAlumnos] = useState<Aula | null>(null);
  const [subTabAula, setSubTabAula] = useState<'bolsa' | 'matriculados' | 'repetidores'>('bolsa');
  const [alumnosBolsa, setAlumnosBolsa] = useState<Usuario[]>([]);
  const [alumnosSeleccionadosIds, setAlumnosSeleccionadosIds] = useState<string[]>([]);
  const [alumnosRepetidoresCandidatos, setAlumnosRepetidoresCandidatos] = useState<Usuario[]>([]);
  const [cursoSuperiorRepetidores, setCursoSuperiorRepetidores] = useState<string>('');
  const [busquedaBolsa, setBusquedaBolsa] = useState('');
  const [busquedaRepetidores, setBusquedaRepetidores] = useState('');
  const [cargandoBolsa, setCargandoBolsa] = useState(false);

  // Asignación de Profesor Tutor a Aula
  const [mostrarModalAsignarProfesor, setMostrarModalAsignarProfesor] = useState(false);
  const [aulaParaAsignarProfesor, setAulaParaAsignarProfesor] = useState<Aula | null>(null);
  const [profesorSeleccionadoId, setProfesorSeleccionadoId] = useState('');

  const [regeneratedPins, setRegeneratedPins] = useState<Record<string, string>>({});
  const [studentPinsMap, setStudentPinsMap] = useState<Record<string, string>>({});
  const [loadingStudentPins, setLoadingStudentPins] = useState(false);
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({});
  const printPinCardsRef = useRef<HTMLDivElement | null>(null);

  const fetchStudentPins = async (studentIds: string[]) => {
    const cleanIds = Array.from(new Set(studentIds.filter(Boolean)));
    if (cleanIds.length === 0) return;
    setLoadingStudentPins(true);
    try {
      const res = await fetch('/api/users/copilot-pins', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ studentIds: cleanIds }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.pins && typeof data.pins === 'object') {
          setStudentPinsMap((prev) => ({ ...prev, ...data.pins }));
        }
      }
    } catch (err) {
      console.warn('No se pudieron cargar los PINs de Copiloto:', err);
    } finally {
      setLoadingStudentPins(false);
    }
  };

  const getStudentPin = (alum: any, regeneratedPinsMap: Record<string, string>) => {
    if (regeneratedPinsMap[alum.id]) return regeneratedPinsMap[alum.id];
    if (studentPinsMap[alum.id]) return studentPinsMap[alum.id];
    if (alum.codigoPin) return alum.codigoPin;
    return '••••';
  };

  const [editingColegio, setEditingColegio] = useState<Colegio | null>(null);
  const [deletingColegio, setDeletingColegio] = useState<Colegio | null>(null);
  const [editingAula, setEditingAula] = useState<Aula | null>(null);
  const [deletingAula, setDeletingAula] = useState<Aula | null>(null);

  const [nombreColegioEdit, setNombreColegioEdit] = useState('');
  const [localidadColegioEdit, setLocalidadColegioEdit] = useState('');
  const [provinciaColegioEdit, setProvinciaColegioEdit] = useState('');
  const [codigoCentroEdit, setCodigoCentroEdit] = useState('');

  const [nombreAulaEdit, setNombreAulaEdit] = useState('');
  const [cursoAulaEdit, setCursoAulaEdit] = useState('2º Primaria');
  const [letraAulaEdit, setLetraAulaEdit] = useState('A');
  const [anoAcademicoAulaEdit, setAnoAcademicoAulaEdit] = useState('2026/2027');

  const [savingColegioEdit, setSavingColegioEdit] = useState(false);
  const [savingAulaEdit, setSavingAulaEdit] = useState(false);
  const [deletingColegioLoading, setDeletingColegioLoading] = useState(false);
  const [deletingAulaLoading, setDeletingAulaLoading] = useState(false);

  const openEditColegioModal = (col: Colegio) => {
    setEditingColegio(col);
    setNombreColegioEdit(col.nombre);
    setLocalidadColegioEdit(col.localidad || '');
    setProvinciaColegioEdit(col.provincia || '');
    setCodigoCentroEdit(col.codigoCentro || '');
  };

  const handleSaveEditColegio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingColegio) return;
    setSavingColegioEdit(true);
    try {
      const res = await fetch(`/api/schools/${editingColegio.id}`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          nombre: nombreColegioEdit,
          localidad: localidadColegioEdit,
          provincia: provinciaColegioEdit,
          codigoCentro: codigoCentroEdit,
        }),
      });
      if (res.ok) {
        setEditingColegio(null);
        await cargarDatos();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingColegioEdit(false);
    }
  };

  const confirmDeleteColegio = async () => {
    if (!deletingColegio) return;
    setDeletingColegioLoading(true);
    try {
      const res = await fetch(`/api/schools/${deletingColegio.id}`, {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      });
      if (res.ok) {
        setDeletingColegio(null);
        await cargarDatos();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingColegioLoading(false);
    }
  };

  const openEditAulaModal = (au: Aula) => {
    setEditingAula(au);
    setNombreAulaEdit(au.nombre);
    setCursoAulaEdit(au.curso || '2º Primaria');
    setLetraAulaEdit(au.letra || 'A');
    setAnoAcademicoAulaEdit(au.anoAcademico || '2026/2027');
  };

  const handleSaveEditAula = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAula) return;
    setSavingAulaEdit(true);
    try {
      const res = await fetch(`/api/classrooms/${editingAula.id}`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          nombre: nombreAulaEdit,
          curso: cursoAulaEdit,
          letra: letraAulaEdit,
          anoAcademico: anoAcademicoAulaEdit,
        }),
      });
      if (res.ok) {
        setEditingAula(null);
        await cargarDatos();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingAulaEdit(false);
    }
  };

  const confirmDeleteAula = async () => {
    if (!deletingAula) return;
    setDeletingAulaLoading(true);
    try {
      const res = await fetch(`/api/classrooms/${deletingAula.id}`, {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      });
      if (res.ok) {
        setDeletingAula(null);
        await cargarDatos();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingAulaLoading(false);
    }
  };

  const teacherDefaultAppliedRef = useRef<string | null>(null);
  const filtersSnapshotRef = useRef<{
    filtroColegio: string;
    filtroCurso: string;
    filtroClase: string;
    activeTab: string;
  }>({
    filtroColegio: 'todos',
    filtroCurso: 'todos',
    filtroClase: 'todas',
    activeTab: 'alumnos',
  });

  // Cargar datos
  const cargarDatos = async (options?: { resetFilters?: boolean }) => {
    setCargando(true);
    try {
      const headers = getOculuxAuthHeaders();
      const snap = options?.resetFilters
        ? { filtroColegio: 'todos', filtroCurso: 'todos', filtroClase: 'todas', activeTab }
        : filtersSnapshotRef.current;

      const userParams = new URLSearchParams();
      if (!isProfesorRole) {
        const hasSpecificClass = Boolean(snap.filtroClase && snap.filtroClase !== 'todas');
        const hasCourseScope =
          Boolean(snap.filtroCurso && snap.filtroCurso !== 'todos') &&
          (isDirectorRole || Boolean(snap.filtroColegio && snap.filtroColegio !== 'todos'));

        if (hasSpecificClass) {
          userParams.append('aulaId', snap.filtroClase);
        } else if (hasCourseScope) {
          userParams.append('curso', snap.filtroCurso);
          if (snap.filtroColegio && snap.filtroColegio !== 'todos') {
            userParams.append('colegioId', snap.filtroColegio);
          }
        } else {
          userParams.append('excludeStudents', '1');
          if (snap.activeTab === 'profesores' && snap.filtroColegio && snap.filtroColegio !== 'todos') {
            userParams.append('colegioId', snap.filtroColegio);
          }
        }
      }

      const usersUrl = userParams.toString() ? `/api/users?${userParams.toString()}` : '/api/users';

      const [uRes, cRes, aRes, iRes] = await Promise.all([
        fetch(usersUrl, { headers }),
        fetch('/api/schools', { headers }),
        fetch('/api/classrooms', { headers }),
        fetch('/api/institutions', { headers }),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setUsuarios(uData.users || []);
      }
      if (cRes.ok) {
        const cData = await cRes.json();
        setColegios(cData.schools || []);
      }
      if (aRes.ok) {
        const aData = await aRes.json();
        setAulas(aData.classrooms || []);
      }
      if (iRes.ok) {
        const iData = await iRes.json();
        setInstituciones(iData.institutions || []);
      }
    } catch (err) {
      console.warn('Error cargando datos de gestión:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    teacherDefaultAppliedRef.current = null;
    setUsuarios([]);
    setColegios([]);
    setAulas([]);
    setStudentPinsMap({});
    setRegeneratedPins({});
    setVisiblePins({});
    setFiltroInstitucion('todas');
    setFiltroColegio('todos');
    setFiltroCurso('todos');
    setFiltroClase('todas');
    setColegioSeleccionadoCalId(currentUser.colegioId || '');
    cargarDatos({ resetFilters: true });
  }, [currentUser.id, currentUser.rol]);



  const handleSaveAdaptation = async (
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
        const data = await res.json().catch(() => null);
        cargarDatos();
        onUsersUpdated?.({ type: 'updated', user: data?.user });
      }
    } catch (e) {
      console.warn('Error saving adaptation:', e);
    }
  };

  // Sincronizar fechas del calendario del colegio seleccionado
  useEffect(() => {
    const scopedCols = isDirectorRole
      ? colegios.filter((c) => c.id === currentUser.colegioId || c.coordinadorEtapaId === currentUser.id)
      : colegios;
    if (scopedCols.length > 0) {
      const validExisting = scopedCols.some((c) => c.id === colegioSeleccionadoCalId);
      const colId =
        (validExisting && colegioSeleccionadoCalId) ||
        (currentUser.colegioId && scopedCols.find((c) => c.id === currentUser.colegioId)?.id) ||
        scopedCols[0].id;
      if (colegioSeleccionadoCalId !== colId) {
        setColegioSeleccionadoCalId(colId);
      }
      const col = scopedCols.find((c) => c.id === colId) || scopedCols[0];
      if (col && col.calendarioTrimestres) {
        setCalT1Inicio(col.calendarioTrimestres.t1?.fechaInicio || '2026-09-01');
        setCalT1Fin(col.calendarioTrimestres.t1?.fechaFin || '2026-12-09');
        setCalT2Inicio(col.calendarioTrimestres.t2?.fechaInicio || '2026-12-10');
        setCalT2Fin(col.calendarioTrimestres.t2?.fechaFin || '2027-03-19');
        setCalT3Inicio(col.calendarioTrimestres.t3?.fechaInicio || '2027-03-20');
        setCalT3Fin(col.calendarioTrimestres.t3?.fechaFin || '2027-06-23');
      }
    }
  }, [colegioSeleccionadoCalId, colegios, isDirectorRole, currentUser.colegioId, currentUser.id]);

  const handleGuardarCalendario = async (colId: string) => {
    const targetId = colId || colegioSeleccionadoCalId || colegiosDisponibles[0]?.id;
    if (!targetId) return;
    try {
      const col = colegiosDisponibles.find((c) => c.id === targetId);
      const payload: CalendarioTrimestres = {
        anoAcademico: col?.anoAcademicoActivo || '2026/2027',
        t1: { numero: 1, nombre: '1º Trimestre', fechaInicio: calT1Inicio, fechaFin: calT1Fin },
        t2: { numero: 2, nombre: '2º Trimestre', fechaInicio: calT2Inicio, fechaFin: calT2Fin },
        t3: { numero: 3, nombre: '3º Trimestre', fechaInicio: calT3Inicio, fechaFin: calT3Fin },
      };
      const res = await fetch(`/api/schools/${targetId}/calendar`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setNotificacionCalendario('¡Calendario de trimestres guardado correctamente!');
        setTimeout(() => setNotificacionCalendario(null), 3500);
        cargarDatos();
      }
    } catch (e) {
      console.error('Error guardando calendario:', e);
    }
  };

  const handleEjecutarPromocion = async (colId: string) => {
    const targetId = colId || colegioSeleccionadoCalId || colegiosDisponibles[0]?.id;
    if (!targetId) return;
    setEjecutandoPromocion(true);
    setMensajePromocion(null);
    try {
      const res = await fetch(`/api/schools/${targetId}/promote`, {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ targetAcademicYear: nuevoAnoAcademico }),
      });
      const data = await res.json();
      if (data.success) {
        setMensajePromocion(data.message);
        cargarDatos();
      } else {
        setMensajePromocion('Error en la promoción: ' + (data.error || 'Desconocido'));
      }
    } catch (e: any) {
      setMensajePromocion('Error al ejecutar la promoción: ' + e.message);
    } finally {
      setEjecutandoPromocion(false);
    }
  };

  const handleAbrirGestionAlumnosAula = async (aula: Aula) => {
    setAulaSeleccionadaParaAlumnos(aula);
    setSubTabAula('bolsa');
    setAlumnosSeleccionadosIds([]);
    setBusquedaBolsa('');
    setBusquedaRepetidores('');
    setCargandoBolsa(true);
    try {
      const headers = getOculuxAuthHeaders();
      const [resBolsa, resRepetidores] = await Promise.all([
        fetch(`/api/classrooms/${aula.id}/unassigned-students`, { headers }),
        fetch(`/api/classrooms/${aula.id}/repeaters-candidates`, { headers }),
      ]);
      if (resBolsa.ok) {
        const dataB = await resBolsa.json();
        setAlumnosBolsa(dataB.students || []);
      }
      if (resRepetidores.ok) {
        const dataR = await resRepetidores.json();
        setAlumnosRepetidoresCandidatos(dataR.candidates || []);
        setCursoSuperiorRepetidores(dataR.nextCourse || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCargandoBolsa(false);
    }
  };

  const handleToggleSeleccionarTodos = (alumnosFiltrados: Usuario[]) => {
    const ids = alumnosFiltrados.map((a) => a.id);
    const todosSeleccionados = ids.length > 0 && ids.every((id) => alumnosSeleccionadosIds.includes(id));
    if (todosSeleccionados) {
      setAlumnosSeleccionadosIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setAlumnosSeleccionadosIds(Array.from(new Set([...alumnosSeleccionadosIds, ...ids])));
    }
  };

  const handleToggleAlumnoSeleccionado = (studentId: string) => {
    setAlumnosSeleccionadosIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId]
    );
  };

  const handleAsignarAlumnosSeleccionados = async () => {
    if (!aulaSeleccionadaParaAlumnos || alumnosSeleccionadosIds.length === 0) return;
    try {
      const res = await fetch(`/api/classrooms/${aulaSeleccionadaParaAlumnos.id}/assign-students`, {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ studentIds: alumnosSeleccionadosIds }),
      });
      if (res.ok) {
        // Desaparecen inmediatamente de la lista de disponibles
        setAlumnosBolsa((prev) => prev.filter((a) => !alumnosSeleccionadosIds.includes(a.id)));
        setAlumnosSeleccionadosIds([]);
        cargarDatos();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuitarAlumnoDeAula = async (studentId: string) => {
    if (!aulaSeleccionadaParaAlumnos) return;
    try {
      const res = await fetch(`/api/classrooms/${aulaSeleccionadaParaAlumnos.id}/remove-student`, {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ studentId }),
      });
      if (res.ok) {
        // Refrescar alumnos bolsa y estado
        handleAbrirGestionAlumnosAula(aulaSeleccionadaParaAlumnos);
        cargarDatos();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRecuperarRepetidor = async (studentId: string) => {
    if (!aulaSeleccionadaParaAlumnos) return;
    try {
      const res = await fetch(`/api/classrooms/${aulaSeleccionadaParaAlumnos.id}/recover-repeater`, {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ studentId }),
      });
      if (res.ok) {
        // Desaparece inmediatamente de los candidatos
        setAlumnosRepetidoresCandidatos((prev) => prev.filter((a) => a.id !== studentId));
        cargarDatos();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAsignarProfesorAAula = async (aulaId: string, profesorId: string) => {
    try {
      const prof = profesoresList.find((p) => p.id === profesorId);
      const res = await fetch(`/api/classrooms/${aulaId}/teacher`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          profesorId,
          tutorNombre: prof ? `${prof.nombre} ${prof.apellidos || ''}`.trim() : undefined,
        }),
      });
      if (res.ok) {
        setMostrarModalAsignarProfesor(false);
        cargarDatos();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Determinar permisos según rol actual
  const esSuperAdmin = isSuperAdminRole || isResponsableRole;
  const esCoordinador = isDirectorRole || esSuperAdmin;
  const esProfesor = isProfesorRole || esCoordinador;

  // Regeneración de PIN de 4 cifras para alumno
  const handleRegenerarPin = async (studentId: string) => {
    const nuevoPin = String(Math.floor(1000 + Math.random() * 9000));
    try {
      const res = await fetch(`/api/users/${studentId}/pin`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ pin: nuevoPin }),
      });
      if (res.ok) {
        const data = await res.json();
        const confirmedPin = data?.pin || nuevoPin;
        setRegeneratedPins((prev) => ({ ...prev, [studentId]: confirmedPin }));
        cargarDatos();
      }
    } catch (e) {
      console.warn('Error regenerando PIN:', e);
    }
  };

  // Manejadores de creación, edición y eliminación de alumnos
  const showStudentBanner = (type: 'success' | 'error', text: string) => {
    setStudentActionBanner({ type, text });
    setTimeout(() => {
      setStudentActionBanner((curr) => (curr?.text === text ? null : curr));
    }, 4500);
  };

  const handleCrearAlumno = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateStudentError(null);
    if (!nombreForm.trim()) {
      setCreateStudentError('El nombre del alumno es obligatorio.');
      return;
    }
    if (!emailForm.trim()) {
      setCreateStudentError('El correo electrónico es obligatorio para el acceso con Google/Microsoft.');
      return;
    }
    const cleanPin = pinForm.trim() || String(Math.floor(1000 + Math.random() * 9000));
    if (!/^\d{4}$/.test(cleanPin)) {
      setCreateStudentError('El PIN debe tener exactamente 4 dígitos numéricos.');
      return;
    }

    try {
      const payload = {
        nombre: nombreForm.trim(),
        apellidos: apellidosForm.trim(),
        email: emailForm.trim(),
        codigoPin: cleanPin,
        rol: 'alumno' as RolUsuario,
        curso: cursoForm,
        colegioId: colegioIdForm,
        aulaId: aulaIdForm || undefined,
      };

      const res = await fetch('/api/users', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateStudentError(data?.error || 'No se pudo crear el alumno.');
        return;
      }

      const createdName = `${payload.nombre} ${payload.apellidos}`.trim();
      setNombreForm('');
      setApellidosForm('');
      setEmailForm('');
      setPinForm(String(Math.floor(1000 + Math.random() * 9000)));
      setCreateStudentError(null);
      setMostrarModalNuevoAlumno(false);
      await cargarDatos();
      onUsersUpdated?.({ type: 'created', user: data?.user });
      showStudentBanner('success', `Alumno "${createdName}" creado correctamente.`);
    } catch (e: any) {
      setCreateStudentError(e?.message || 'Error de conexión al crear el alumno.');
    }
  };

  const openEditStudentModal = (student: Usuario) => {
    const rawEmail = (student.email || '').trim().toLowerCase();
    const isMasked =
      rawEmail.endsWith('@alumno.protegido') || rawEmail === 'protegido@alumno.oculux';
    const studentAula = aulas.find((au) => au.id === student.aulaId);

    setEditingStudent(student);
    setEditNombre(student.nombre || '');
    setEditApellidos(student.apellidos || '');
    setEditEmail(isMasked ? '' : student.email || '');
    setEditEmailWasMasked(isMasked);
    setEditPin(regeneratedPins[student.id] || '');
    setEditCurso(student.curso || '2º Primaria');
    setEditColegioId(
      student.colegioId ||
        studentAula?.colegioId ||
        currentUser.colegioId ||
        colegiosDisponibles[0]?.id ||
        'col_1'
    );
    setEditAulaId(student.aulaId || '');
    setEditRepetidor(Boolean(student.repetidor));
    setEditActivo(student.activo !== false);
    setEditStudentError(null);
  };

  const handleGuardarEdicionAlumno = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setEditStudentError(null);

    if (!editNombre.trim()) {
      setEditStudentError('El nombre del alumno es obligatorio.');
      return;
    }
    const cleanPin = editPin.trim();
    if (cleanPin && !/^\d{4}$/.test(cleanPin)) {
      setEditStudentError('El PIN debe tener exactamente 4 dígitos numéricos.');
      return;
    }

    setSavingStudentEdit(true);
    try {
      const payload: Record<string, unknown> = {
        nombre: editNombre.trim(),
        apellidos: editApellidos.trim(),
        curso: editCurso,
        aulaId: editAulaId,
        repetidor: editRepetidor,
        activo: editActivo,
      };
      if (canFilterColegio && editColegioId) {
        payload.colegioId = editColegioId;
      }
      if (editEmail.trim()) {
        payload.email = editEmail.trim();
      }
      if (cleanPin) {
        payload.codigoPin = cleanPin;
      }

      const res = await fetch(`/api/users/${editingStudent.id}`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEditStudentError(data?.error || 'No se pudieron guardar los cambios del alumno.');
        return;
      }

      if (cleanPin) {
        setRegeneratedPins((prev) => ({ ...prev, [editingStudent.id]: cleanPin }));
      }

      const updatedUser: Usuario | undefined = data?.user;
      const updatedLabel = `${editNombre.trim()} ${editApellidos.trim()}`.trim();
      setEditingStudent(null);
      await cargarDatos();
      onUsersUpdated?.({ type: 'updated', user: updatedUser });
      showStudentBanner('success', `Datos de "${updatedLabel}" actualizados correctamente.`);
    } catch (err: any) {
      setEditStudentError(err?.message || 'Error de conexión al guardar los cambios.');
    } finally {
      setSavingStudentEdit(false);
    }
  };

  const handleConfirmarEliminarAlumno = async () => {
    if (!deletingStudent) return;
    setDeleteStudentError(null);
    setDeletingStudentLoading(true);
    try {
      const res = await fetch(`/api/users/${deletingStudent.id}`, {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteStudentError(data?.error || 'No se pudo eliminar el alumno.');
        return;
      }

      const removedId = deletingStudent.id;
      const removedLabel = `${deletingStudent.nombre} ${deletingStudent.apellidos || ''}`.trim();
      setDeletingStudent(null);
      if (selectedStudentForDua?.id === removedId) {
        setSelectedStudentForDua(null);
      }
      await cargarDatos();
      onUsersUpdated?.({ type: 'deleted', deletedId: removedId });
      showStudentBanner('success', `Alumno "${removedLabel}" eliminado del centro.`);
    } catch (err: any) {
      setDeleteStudentError(err?.message || 'Error de conexión al eliminar el alumno.');
    } finally {
      setDeletingStudentLoading(false);
    }
  };

  const handleCrearProfesor = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateTeacherError(null);
    if (!nombreForm.trim()) {
      setCreateTeacherError('El nombre del usuario es obligatorio.');
      return;
    }
    if (!emailForm.trim()) {
      setCreateTeacherError('El correo institucional es obligatorio.');
      return;
    }
    const targetRol: RolUsuario = isSuperAdminRole ? createUserRole : 'profesor';
    const isTargetSuperAdmin = targetRol === 'superadmin' || targetRol === 'super_admin';
    if (targetRol === 'translator' && createAssignedLanguages.length === 0) {
      setCreateTeacherError('Debes asignar al menos un idioma al traductor (ES, CA, EU o GL).');
      return;
    }

    setSavingTeacherCreate(true);
    try {
      const payload: Record<string, unknown> = {
        nombre: nombreForm.trim(),
        apellidos: apellidosForm.trim(),
        email: emailForm.trim(),
        rol: targetRol,
      };
      if (targetRol === 'translator') {
        payload.assignedLanguages = createAssignedLanguages;
      } else if (isTargetSuperAdmin) {
        if (colegioIdForm) {
          payload.colegioId = colegioIdForm;
        }
      } else {
        payload.colegioId = colegioIdForm || currentUser.colegioId || colegiosDisponibles[0]?.id;
      }

      const res = await fetch('/api/users', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateTeacherError(data?.error || 'No se pudo dar de alta al usuario.');
        return;
      }

      const createdName = `${payload.nombre} ${payload.apellidos}`.trim();
      setNombreForm('');
      setApellidosForm('');
      setEmailForm('');
      setCreateUserRole('profesor');
      setCreateAssignedLanguages(['ca', 'eu', 'gl']);
      setCreateTeacherError(null);
      setMostrarModalNuevoProfesor(false);
      await cargarDatos();
      onUsersUpdated?.({ type: 'created', user: data?.user });
      const createdBannerText =
        targetRol === 'translator'
          ? `Traductor "${createdName}" dado de alta correctamente.`
          : isTargetSuperAdmin
          ? `SuperAdmin "${createdName}" dado de alta correctamente.`
          : targetRol === 'coordinador_etapa'
          ? `Coordinador "${createdName}" dado de alta correctamente.`
          : targetRol === 'responsable_institucion'
          ? `Responsable "${createdName}" dado de alta correctamente.`
          : `Docente "${createdName}" dado de alta correctamente.`;
      showStudentBanner('success', createdBannerText);
    } catch (e: any) {
      setCreateTeacherError(e?.message || 'Error de conexión al crear el usuario.');
    } finally {
      setSavingTeacherCreate(false);
    }
  };

  const openEditTeacherModal = (teacher: Usuario) => {
    const teacherAulas = aulas.filter(
      (au) => au.profesorId === teacher.id || au.id === teacher.aulaId
    );
    setEditingTeacher(teacher);
    setEditTeacherNombre(teacher.nombre || '');
    setEditTeacherApellidos(teacher.apellidos || '');
    setEditTeacherEmail(teacher.email || '');
    setEditTeacherRol(teacher.rol || 'profesor');
    setEditTeacherAssignedLanguages(
      Array.isArray(teacher.assignedLanguages) && teacher.assignedLanguages.length > 0
        ? (teacher.assignedLanguages as SupportedLang[])
        : ['ca', 'eu', 'gl']
    );
    const isTeacherSuperOrTranslator =
      teacher.rol === 'superadmin' ||
      teacher.rol === 'super_admin' ||
      teacher.rol === 'translator';
    setEditTeacherColegioId(
      teacher.colegioId ||
        (isTeacherSuperOrTranslator
          ? ''
          : currentUser.colegioId || colegiosDisponibles[0]?.id || '')
    );
    setEditTeacherAulaPredeterminadaId(
      teacher.aulaPredeterminadaId ||
        teacherAulas.find((au) => au.id === teacher.aulaId)?.id ||
        teacherAulas[0]?.id ||
        ''
    );
    setEditTeacherActivo(teacher.activo !== false);
    setEditTeacherColaborador(Boolean(teacher.permitirProponerMejoras || teacher.esColaborador));
    setEditTeacherError(null);
  };

  const handleGuardarEdicionProfesor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    setEditTeacherError(null);

    if (!editTeacherNombre.trim()) {
      setEditTeacherError('El nombre es obligatorio.');
      return;
    }
    if (!editTeacherEmail.trim()) {
      setEditTeacherError('El email institucional es obligatorio.');
      return;
    }
    const isEditingSelf = editingTeacher.id === currentUser.id;
    const isTargetSuper = editTeacherRol === 'superadmin' || editTeacherRol === 'super_admin';
    if (isEditingSelf && (!isTargetSuper || !editTeacherActivo)) {
      setEditTeacherError('Por seguridad, no puedes quitarte el rol de SuperAdmin ni desactivar tu propia cuenta.');
      return;
    }
    if (isSuperAdminRole && editTeacherRol === 'translator' && editTeacherAssignedLanguages.length === 0) {
      setEditTeacherError('Debes asignar al menos un idioma al traductor (ES, CA, EU o GL).');
      return;
    }

    setSavingTeacherEdit(true);
    try {
      const payload: Record<string, unknown> = {
        nombre: editTeacherNombre.trim(),
        apellidos: editTeacherApellidos.trim(),
        email: editTeacherEmail.trim(),
        activo: isEditingSelf ? true : editTeacherActivo,
      };
      if (isSuperAdminRole && !isEditingSelf) {
        payload.rol = editTeacherRol;
      }
      if (editTeacherRol === 'translator') {
        payload.assignedLanguages = editTeacherAssignedLanguages;
        payload.esColaborador = false;
        payload.permitirProponerMejoras = false;
      } else if (isTargetSuper) {
        payload.esColaborador = true;
        payload.permitirProponerMejoras = true;
        if (canFilterColegio) {
          payload.colegioId = editTeacherColegioId;
        }
      } else {
        payload.esColaborador = editTeacherColaborador;
        payload.permitirProponerMejoras = editTeacherColaborador;
        payload.aulaPredeterminadaId = editTeacherAulaPredeterminadaId;
        if (canFilterColegio && editTeacherColegioId) {
          payload.colegioId = editTeacherColegioId;
        }
      }

      const res = await fetch(`/api/users/${editingTeacher.id}`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEditTeacherError(data?.error || 'No se pudieron guardar los cambios.');
        return;
      }

      const updatedLabel = `${editTeacherNombre.trim()} ${editTeacherApellidos.trim()}`.trim();
      setEditingTeacher(null);
      await cargarDatos();
      onUsersUpdated?.({ type: 'updated', user: data?.user });
      showStudentBanner('success', `Datos de "${updatedLabel}" actualizados correctamente.`);
    } catch (err: any) {
      setEditTeacherError(err?.message || 'Error de conexión al guardar los cambios.');
    } finally {
      setSavingTeacherEdit(false);
    }
  };

  const handleConfirmarEliminarProfesor = async () => {
    if (!deletingTeacher) return;
    setDeleteTeacherError(null);
    setDeletingTeacherLoading(true);
    try {
      const res = await fetch(`/api/users/${deletingTeacher.id}`, {
        method: 'DELETE',
        headers: getOculuxAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDeleteTeacherError(data?.error || 'No se pudo eliminar el docente.');
        return;
      }

      const removedId = deletingTeacher.id;
      const removedLabel = `${deletingTeacher.nombre} ${deletingTeacher.apellidos || ''}`.trim();
      setDeletingTeacher(null);
      await cargarDatos();
      onUsersUpdated?.({ type: 'deleted', deletedId: removedId });
      showStudentBanner('success', `Docente "${removedLabel}" eliminado del centro.`);
    } catch (err: any) {
      setDeleteTeacherError(err?.message || 'Error de conexión al eliminar el docente.');
    } finally {
      setDeletingTeacherLoading(false);
    }
  };

  const handleCrearAula = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreAulaForm.trim()) return;

    try {
      const payload = {
        colegioId: colegioIdForm,
        nombre: nombreAulaForm.trim(),
        curso: cursoAulaForm,
        letra: letraAulaForm,
        profesorId: profesorIdAulaForm,
      };

      const res = await fetch('/api/classrooms', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setNombreAulaForm('');
        setMostrarModalNuevaAula(false);
        await cargarDatos();
        onModuleAccessUpdated?.();
      }
    } catch (e) {
      console.error('Error creando aula:', e);
    }
  };

  const openNuevoColegioModal = (presetInstitucion?: string) => {
    setCreateSchoolError(null);
    setNombreColegioForm('');
    setLocalidadColegioForm('');
    setProvinciaColegioForm('');
    setCodigoCentroForm('');
    setNuevaInstitucionForm('');
    if (presetInstitucion) {
      setRedInstitucionForm(presetInstitucion);
    } else if (isSuperAdminRole) {
      setRedInstitucionForm(
        filtroInstitucion !== 'todas'
          ? filtroInstitucion
          : institucionesDisponibles[0] || 'Sector Bilbao'
      );
    }
    setMostrarModalNuevoColegio(true);
  };

  const handleCrearColegio = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateSchoolError(null);
    if (!nombreColegioForm.trim()) {
      setCreateSchoolError('El nombre del colegio es obligatorio.');
      return;
    }

    const redFinal = redInstitucionForm === '__NUEVA__' ? nuevaInstitucionForm.trim() : redInstitucionForm;
    if (isSuperAdminRole && redInstitucionForm === '__NUEVA__' && !redFinal) {
      setCreateSchoolError('Escribe el nombre de la nueva institución.');
      return;
    }

    setCreatingSchool(true);
    try {
      const matchedInst = isSuperAdminRole
        ? institucionesLista.find((i) => i.nombre.toLowerCase() === redFinal.toLowerCase())
        : undefined;

      const payload: Record<string, unknown> = {
        nombre: nombreColegioForm.trim(),
        codigoCentro: codigoCentroForm.trim() || `${Math.floor(10000000 + Math.random() * 90000000)}`,
        localidad: localidadColegioForm.trim() || 'Ciudad',
        provincia: provinciaColegioForm.trim() || undefined,
        etapas: ['Educación Primaria'],
      };

      if (isSuperAdminRole) {
        payload.redInstitucion = redFinal || 'Sector Bilbao';
        if (matchedInst && !matchedInst.id.startsWith('virtual_')) {
          payload.institucionId = matchedInst.id;
        }
      }

      const res = await fetch('/api/schools', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCreateSchoolError(data?.error || 'No se pudo dar de alta el colegio.');
        return;
      }

      const createdName = nombreColegioForm.trim();
      setNombreColegioForm('');
      setLocalidadColegioForm('');
      setProvinciaColegioForm('');
      setCodigoCentroForm('');
      setNuevaInstitucionForm('');
      setMostrarModalNuevoColegio(false);
      await cargarDatos();
      onModuleAccessUpdated?.();
      showStudentBanner('success', `Colegio "${createdName}" añadido correctamente.`);
    } catch (e: any) {
      setCreateSchoolError(e?.message || 'Error de conexión al crear el colegio.');
    } finally {
      setCreatingSchool(false);
    }
  };

  const openNuevaInstitucionModal = () => {
    setEditingInstitution(null);
    setNombreInstitucionForm('');
    setCodigoInstitucionForm('');
    setLocalidadInstitucionForm('');
    setResponsableInstitucionForm('');
    setInstitutionFormError(null);
    setMostrarModalNuevaInstitucion(true);
  };

  const openEditInstitucionModal = (inst: Institucion) => {
    setMostrarModalNuevaInstitucion(false);
    setEditingInstitution(inst);
    setNombreInstitucionForm(inst.nombre || '');
    setCodigoInstitucionForm(inst.codigo || '');
    setLocalidadInstitucionForm(inst.localidad || '');
    setResponsableInstitucionForm(inst.responsableId || '');
    setInstitutionFormError(null);
  };

  const handleGuardarInstitucion = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstitutionFormError(null);
    const cleanName = nombreInstitucionForm.trim();
    if (!cleanName) {
      setInstitutionFormError('El nombre de la institución es obligatorio.');
      return;
    }

    setSavingInstitution(true);
    try {
      const isEditingReal = editingInstitution && !editingInstitution.id.startsWith('virtual_');
      const url = isEditingReal
        ? `/api/institutions/${editingInstitution.id}`
        : '/api/institutions';
      const method = isEditingReal ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          nombre: cleanName,
          codigo: codigoInstitucionForm.trim(),
          localidad: localidadInstitucionForm.trim(),
          responsableId: responsableInstitucionForm || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setInstitutionFormError(data?.error || 'No se pudo guardar la institución.');
        return;
      }

      setMostrarModalNuevaInstitucion(false);
      setEditingInstitution(null);
      setNombreInstitucionForm('');
      setCodigoInstitucionForm('');
      setLocalidadInstitucionForm('');
      setResponsableInstitucionForm('');
      await cargarDatos();
      onModuleAccessUpdated?.();
      showStudentBanner(
        'success',
        isEditingReal
          ? `Institución "${cleanName}" actualizada correctamente.`
          : `Institución "${cleanName}" creada correctamente.`
      );
    } catch (err: any) {
      setInstitutionFormError(err?.message || 'Error de conexión al guardar la institución.');
    } finally {
      setSavingInstitution(false);
    }
  };

  // Permisos jerárquicos de filtro:
  // - Super admin: institución, colegio, cursos, clases
  // - Responsable de institución: colegio, cursos, clases
  // - Director: cursos, clases
  // - Profesor: clases
  const canFilterInstitucion = isSuperAdminRole;
  const canFilterColegio = isSuperAdminRole || isResponsableRole;
  const canFilterCurso = isSuperAdminRole || isResponsableRole || isDirectorRole;
  const canFilterClase = true;

  const visibleFiltersCount = [
    canFilterInstitucion,
    canFilterColegio,
    canFilterCurso,
    canFilterClase,
  ].filter(Boolean).length;

  const gridColsClass =
    visibleFiltersCount === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : visibleFiltersCount === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : visibleFiltersCount === 2
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-1 lg:grid-cols-1';

  // Estados de los filtros
  const [filtroInstitucion, setFiltroInstitucion] = useState<string>('todas');
  const [filtroColegio, setFiltroColegio] = useState<string>('todos');
  const [filtroCurso, setFiltroCurso] = useState<string>('todos');
  const [filtroClase, setFiltroClase] = useState<string>('todas');

  filtersSnapshotRef.current = {
    filtroColegio,
    filtroCurso,
    filtroClase,
    activeTab,
  };

  const canShowStudentsForFilters = isProfesorRole
    ? true
    : isDirectorRole
    ? filtroClase !== 'todas' || filtroCurso !== 'todos'
    : filtroClase !== 'todas' || (filtroColegio !== 'todos' && filtroCurso !== 'todos');

  useEffect(() => {
    if (isProfesorRole) return;
    const headers = getOculuxAuthHeaders();
    const params = new URLSearchParams();
    const hasSpecificClass = Boolean(filtroClase && filtroClase !== 'todas');
    const hasCourseScope =
      Boolean(filtroCurso && filtroCurso !== 'todos') &&
      (isDirectorRole || Boolean(filtroColegio && filtroColegio !== 'todos'));

    if (hasSpecificClass) {
      params.append('aulaId', filtroClase);
    } else if (hasCourseScope) {
      params.append('curso', filtroCurso);
      if (filtroColegio && filtroColegio !== 'todos') {
        params.append('colegioId', filtroColegio);
      }
    } else if (activeTab === 'profesores' && filtroColegio && filtroColegio !== 'todos') {
      params.append('colegioId', filtroColegio);
      params.append('excludeStudents', '1');
    } else {
      setUsuarios((prev) => prev.filter((u) => u.rol !== 'alumno'));
      return;
    }

    fetch(`/api/users?${params.toString()}`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.users) {
          setUsuarios((prev) => {
            const nonStudents = prev.filter((u) => u.rol !== 'alumno');
            const existingMap = new Map(nonStudents.map((u) => [u.id, u]));
            for (const u of data.users) {
              existingMap.set(u.id, u);
            }
            return Array.from(existingMap.values());
          });
        }
      })
      .catch(() => {});
  }, [filtroClase, filtroCurso, filtroColegio, activeTab, isProfesorRole, isDirectorRole]);

  // Listado consolidado de Instituciones (desde /api/institutions + redes presentes en colegios)
  const institucionesLista: Institucion[] = (() => {
    const byName = new Map<string, Institucion>();
    for (const inst of instituciones) {
      if (inst?.nombre) {
        byName.set(inst.nombre.trim().toLowerCase(), inst);
      }
    }
    for (const col of colegios) {
      const red = col.redInstitucion?.trim();
      if (red && !byName.has(red.toLowerCase())) {
        byName.set(red.toLowerCase(), {
          id: col.institucionId || `virtual_${red.toLowerCase().replace(/\s+/g, '_')}`,
          nombre: red,
          localidad: col.localidad,
          responsableId: col.responsableId,
          fechaCreacion: col.fechaCreacion || '2026-09-01',
          activo: true,
        });
      }
    }
    return Array.from(byName.values());
  })();

  const institucionesDisponibles = institucionesLista.map((i) => i.nombre);

  // Ámbito institucional del Responsable de Institución
  const responsableInstituciones = institucionesLista.filter(
    (inst) =>
      inst.responsableId === currentUser.id ||
      (currentUser.institucionId &&
        (inst.id === currentUser.institucionId ||
          inst.nombre.toLowerCase() === currentUser.institucionId.toLowerCase()))
  );
  const responsableInstIds = new Set(
    [
      currentUser.institucionId,
      ...responsableInstituciones.map((i) => i.id),
      ...colegios.filter((c) => c.responsableId === currentUser.id).map((c) => c.institucionId),
    ].filter(Boolean) as string[]
  );
  const responsableInstNames = new Set(
    [
      ...responsableInstituciones.map((i) => i.nombre.toLowerCase()),
      ...colegios
        .filter((c) => c.responsableId === currentUser.id && c.redInstitucion)
        .map((c) => c.redInstitucion!.toLowerCase()),
    ]
  );
  if (isResponsableRole && responsableInstIds.size === 0 && responsableInstNames.size === 0) {
    responsableInstNames.add('sector bilbao');
  }

  const belongsToResponsable = (c: Colegio) =>
    c.responsableId === currentUser.id ||
    c.coordinadorEtapaId === currentUser.id ||
    Boolean(c.institucionId && responsableInstIds.has(c.institucionId)) ||
    Boolean(c.redInstitucion && responsableInstNames.has(c.redInstitucion.toLowerCase()));

  const coordinatorSchoolIds = new Set<string>(
    colegios
      .filter((c) => c.id === currentUser.colegioId || c.coordinadorEtapaId === currentUser.id)
      .map((c) => c.id)
  );
  if (currentUser.colegioId) {
    coordinatorSchoolIds.add(currentUser.colegioId);
  }

  // Opciones de Colegio según institución seleccionada y rol
  const colegiosDisponibles = colegios.filter((c) => {
    if (isSuperAdminRole) {
      if (filtroInstitucion !== 'todas') {
        return c.redInstitucion === filtroInstitucion;
      }
      return true;
    }
    if (isResponsableRole) {
      return belongsToResponsable(c);
    }
    if (isDirectorRole) {
      return coordinatorSchoolIds.has(c.id);
    }
    if (currentUser.colegioId) {
      return c.id === currentUser.colegioId;
    }
    return false;
  });

  const aulasDelColegioBase = aulas.filter((a) => {
    if (isDirectorRole) {
      return coordinatorSchoolIds.has(a.colegioId);
    }
    if (isProfesorRole) {
      return a.profesorId === currentUser.id || a.id === currentUser.aulaId;
    }
    return true;
  });

  const coordinatorClassroomIds = new Set(
    aulas.filter((a) => coordinatorSchoolIds.has(a.colegioId)).map((a) => a.id)
  );

  // Opciones de Cursos (filtradas al ámbito real del colegio para coordinador y docente)
  const ALL_CURSOS_PRIMARIA = [
    '1º Primaria',
    '2º Primaria',
    '3º Primaria',
    '4º Primaria',
    '5º Primaria',
    '6º Primaria',
  ];
  const cursosDisponibles =
    isDirectorRole || isProfesorRole
      ? ALL_CURSOS_PRIMARIA.filter((cur) => aulasDelColegioBase.some((a) => a.curso === cur))
      : ALL_CURSOS_PRIMARIA;

  // Opciones de Clases / Aulas según colegio, curso y rol
  const aulasDisponibles = aulasDelColegioBase.filter((a) => {
    if (isSuperAdminRole && filtroInstitucion !== 'todas') {
      const col = colegios.find((c) => c.id === a.colegioId);
      if (col?.redInstitucion !== filtroInstitucion) return false;
    }

    if (filtroColegio !== 'todos') {
      if (a.colegioId !== filtroColegio) return false;
    }

    if (filtroCurso !== 'todos') {
      if (a.curso !== filtroCurso) return false;
    }

    return true;
  });

  const defaultTeacherAula = isProfesorRole
    ? aulasDelColegioBase.find((a) => a.id === currentUser.aulaPredeterminadaId) ||
      aulasDelColegioBase.find((a) => a.id === currentUser.aulaId) ||
      aulasDelColegioBase[0]
    : undefined;

  useEffect(() => {
    if (!isProfesorRole || aulasDelColegioBase.length === 0) return;
    if (teacherDefaultAppliedRef.current === currentUser.id) return;
    if (defaultTeacherAula) {
      teacherDefaultAppliedRef.current = currentUser.id;
      setFiltroClase(defaultTeacherAula.id);
    }
  }, [isProfesorRole, currentUser.id, aulasDelColegioBase.length, defaultTeacherAula?.id]);

  // --------------------------------------------------------------------------
  // Listas filtradas reactivamente
  // --------------------------------------------------------------------------
  const alumnosList = usuarios.filter((u) => {
    if (u.rol !== 'alumno') return false;
    if (!canShowStudentsForFilters) return false;

    // 1. Filtro Institución (Super Admin)
    if (isSuperAdminRole && filtroInstitucion !== 'todas') {
      const col = colegios.find((c) => c.id === u.colegioId);
      const aula = aulas.find((a) => a.id === u.aulaId);
      const colDeAula = aula ? colegios.find((c) => c.id === aula.colegioId) : null;
      const red = col?.redInstitucion || colDeAula?.redInstitucion;
      if (red !== filtroInstitucion) return false;
    }

    // 2. Filtro Colegio (Super Admin / Responsable / Coordinador fail-closed)
    if ((isSuperAdminRole || isResponsableRole) && filtroColegio !== 'todos') {
      const aula = aulas.find((a) => a.id === u.aulaId);
      const colId = u.colegioId || aula?.colegioId;
      if (colId !== filtroColegio) return false;
    } else if (isDirectorRole) {
      if (coordinatorSchoolIds.size === 0) return false;
      const aula = aulasDelColegioBase.find((a) => a.id === u.aulaId);
      const colId = u.colegioId || aula?.colegioId;
      const inSchool =
        (Boolean(colId) && coordinatorSchoolIds.has(colId!)) ||
        (Boolean(u.aulaId) && coordinatorClassroomIds.has(u.aulaId!)) ||
        aulasDelColegioBase.some((a) => a.alumnosIds?.includes(u.id));
      if (!inSchool) return false;
    }

    // 3. Filtro Curso (Super Admin / Responsable / Director)
    if (canFilterCurso && filtroCurso !== 'todos') {
      const aula = aulasDelColegioBase.find((a) => a.id === u.aulaId);
      const curso = u.curso || aula?.curso;
      if (curso !== filtroCurso) return false;
    }

    // 4. Filtro Clase (Todos los roles)
    if (isProfesorRole) {
      const misAulas = aulasDelColegioBase;
      if (misAulas.length === 0) return false;
      const misAulasIds = misAulas.map((a) => a.id);
      const estaEnMisAulas =
        (u.aulaId && misAulasIds.includes(u.aulaId)) ||
        misAulas.some((a) => a.alumnosIds?.includes(u.id));
      if (!estaEnMisAulas) return false;
    }

    if (filtroClase !== 'todas') {
      const aulaObj = aulasDelColegioBase.find((a) => a.id === filtroClase);
      const pertenece = u.aulaId === filtroClase || aulaObj?.alumnosIds?.includes(u.id);
      if (!pertenece) return false;
    }

    return true;
  });

  const alumnosListIdsKey = alumnosList.map((a) => a.id).join(',');

  useEffect(() => {
    if (!alumnosListIdsKey) return;
    const missingIds = alumnosList
      .filter((a) => !regeneratedPins[a.id] && !studentPinsMap[a.id] && !a.codigoPin)
      .map((a) => a.id);
    if (missingIds.length > 0) {
      fetchStudentPins(missingIds);
    }
  }, [alumnosListIdsKey, mostrarModalTarjetasPins]);

  const buildPinCardsDocTitle = () => {
    const claseObj = filtroClase !== 'todas' ? aulas.find((a) => a.id === filtroClase) : null;
    const scopeLabel = claseObj
      ? `${claseObj.nombre}_${claseObj.curso || ''}`
      : filtroCurso !== 'todos'
      ? filtroCurso
      : 'Aula';
    return `Tarjetas_PIN_Copiloto_${scopeLabel.replace(/\s+/g, '_')}`;
  };

  const handleImprimirTarjetasPins = () => {
    if (alumnosList.length === 0) return;
    imprimirElementoDirecto(printPinCardsRef.current, buildPinCardsDocTitle());
  };

  const handleDescargarTarjetasPins = () => {
    if (alumnosList.length === 0 || !printPinCardsRef.current) return;
    descargarDocumentoImprimible(buildPinCardsDocTitle(), printPinCardsRef.current.innerHTML);
  };

  const profesoresList = usuarios.filter((u) => {
    const isUTranslator = u.rol === 'translator';
    const isUSuperAdmin = u.rol === 'superadmin' || u.rol === 'super_admin';
    if (u.rol !== 'profesor' && !(isSuperAdminRole && (isUTranslator || isUSuperAdmin))) {
      return false;
    }
    if (isUTranslator || isUSuperAdmin) {
      if (canFilterCurso && filtroCurso !== 'todos') return false;
      if (filtroClase !== 'todas') return false;
      if (isUSuperAdmin && isSuperAdminRole && filtroColegio !== 'todos') {
        if (u.colegioId && u.colegioId !== filtroColegio) return false;
      }
      return true;
    }

    if (isSuperAdminRole && filtroInstitucion !== 'todas') {
      const col = colegios.find((c) => c.id === u.colegioId);
      if (col?.redInstitucion !== filtroInstitucion) return false;
    }

    if ((isSuperAdminRole || isResponsableRole) && filtroColegio !== 'todos') {
      if (u.colegioId && u.colegioId !== filtroColegio) return false;
    } else if (isResponsableRole && u.colegioId && !colegiosDisponibles.some((c) => c.id === u.colegioId)) {
      return false;
    } else if (isDirectorRole) {
      if (coordinatorSchoolIds.size === 0) return false;
      const inSchool =
        (Boolean(u.colegioId) && coordinatorSchoolIds.has(u.colegioId!)) ||
        aulasDelColegioBase.some(
          (a) => a.profesorId === u.id || (u.aulaId && a.id === u.aulaId)
        );
      if (!inSchool) return false;
    }

    if (canFilterCurso && filtroCurso !== 'todos') {
      const daClaseEnCurso = aulasDelColegioBase.some(
        (a) =>
          (a.profesorId === u.id || a.tutorNombre?.toLowerCase().includes(u.nombre.toLowerCase())) &&
          a.curso === filtroCurso
      );
      if (!daClaseEnCurso) return false;
    }

    if (filtroClase !== 'todas') {
      const daClaseEnAula = aulasDelColegioBase.some(
        (a) =>
          a.id === filtroClase &&
          (a.profesorId === u.id || a.tutorNombre?.toLowerCase().includes(u.nombre.toLowerCase()))
      );
      if (!daClaseEnAula) return false;
    }

    return true;
  });

  const tutorProfesoresList = profesoresList.filter((p) => p.rol === 'profesor');

  const coordinadoresList = usuarios.filter((u) => {
    if (u.rol !== 'coordinador_etapa') return false;
    if (isDirectorRole) {
      return Boolean(u.colegioId && coordinatorSchoolIds.has(u.colegioId));
    }
    return true;
  });

  const aulasFiltradas = aulasDelColegioBase.filter((au) => {
    if (isSuperAdminRole && filtroInstitucion !== 'todas') {
      const col = colegios.find((c) => c.id === au.colegioId);
      if (col?.redInstitucion !== filtroInstitucion) return false;
    }

    if ((isSuperAdminRole || isResponsableRole) && filtroColegio !== 'todos') {
      if (au.colegioId !== filtroColegio) return false;
    }

    if (canFilterCurso && filtroCurso !== 'todos') {
      if (au.curso !== filtroCurso) return false;
    }

    if (filtroClase !== 'todas') {
      if (au.id !== filtroClase) return false;
    }

    return true;
  });

  const visibleAccessRules = accessRules.filter((r) => {
    if (isSuperAdminRole || isResponsableRole) return true;
    if (isDirectorRole) {
      return (
        (r.scopeTipo === 'colegio' && coordinatorSchoolIds.has(r.scopeId)) ||
        (r.scopeTipo === 'aula' && coordinatorClassroomIds.has(r.scopeId))
      );
    }
    return r.scopeTipo === 'aula' && aulasDelColegioBase.some((a) => a.id === r.scopeId);
  });

  const responsablesList = usuarios.filter((u) => u.rol === 'responsable_institucion');

  const colegiosFiltrados = colegios.filter((col) => {
    if (isSuperAdminRole && filtroInstitucion !== 'todas') {
      return col.redInstitucion === filtroInstitucion;
    }
    if (isResponsableRole) {
      return belongsToResponsable(col);
    }
    if (isDirectorRole) {
      return coordinatorSchoolIds.has(col.id);
    }
    return true;
  });

  const hayFiltrosActivos = isProfesorRole
    ? Boolean(defaultTeacherAula ? filtroClase !== defaultTeacherAula.id : filtroClase !== 'todas')
    : (canFilterInstitucion && filtroInstitucion !== 'todas') ||
      (canFilterColegio && filtroColegio !== 'todos') ||
      (canFilterCurso && filtroCurso !== 'todos') ||
      (canFilterClase && filtroClase !== 'todas');

  const handleLimpiarFiltros = () => {
    setFocusClassroomModulesId(null);
    setFiltroInstitucion('todas');
    setFiltroColegio('todos');
    setFiltroCurso('todos');
    setFiltroClase(isProfesorRole && defaultTeacherAula ? defaultTeacherAula.id : 'todas');
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Banner de Cabecera según Rol */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-4 sm:p-5 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 w-full flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('alumnos')}
              title={`${pick({ es: 'Alumnado', eu: 'Ikasleak', ca: 'Alumnat', gl: 'Alumnado' })} (${alumnosList.length})`}
              aria-label={`${pick({ es: 'Alumnado', eu: 'Ikasleak', ca: 'Alumnat', gl: 'Alumnado' })} (${alumnosList.length})`}
              className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                activeTab === 'alumnos'
                  ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/50'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
              }`}
            >
              <Users className="w-5 h-5" />
            </button>

            {esCoordinador && (
              <button
                type="button"
                onClick={() => setActiveTab('profesores')}
                title={`${pick({ es: 'Profesorado', eu: 'Irakasleak', ca: 'Professorat', gl: 'Profesorado' })} (${profesoresList.length})`}
                aria-label={`${pick({ es: 'Profesorado', eu: 'Irakasleak', ca: 'Professorat', gl: 'Profesorado' })} (${profesoresList.length})`}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'profesores'
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/50'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <GraduationCap className="w-5 h-5" />
              </button>
            )}

            {(esProfesor || esCoordinador) && (
              <button
                type="button"
                onClick={() => setActiveTab('aulas')}
                title={`${pick({ es: 'Aulas y Clases', eu: 'Gelak eta Taldeak', ca: 'Aules i Classes', gl: 'Aulas e Clases' })} (${aulasFiltradas.length})`}
                aria-label={`${pick({ es: 'Aulas y Clases', eu: 'Gelak eta Taldeak', ca: 'Aules i Classes', gl: 'Aulas e Clases' })} (${aulasFiltradas.length})`}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'aulas'
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/50'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <School className="w-5 h-5" />
              </button>
            )}

            {esCoordinador && (
              <button
                type="button"
                onClick={() => setActiveTab('promocion')}
                title={pick({
                  es: 'Año Académico y Trimestres',
                  eu: 'Ikasturtea eta Hiruhilekoak',
                  ca: 'Any Acadèmic i Trimestres',
                  gl: 'Ano Académico e Trimestres',
                })}
                aria-label={pick({
                  es: 'Año Académico y Trimestres',
                  eu: 'Ikasturtea eta Hiruhilekoak',
                  ca: 'Any Acadèmic i Trimestres',
                  gl: 'Ano Académico e Trimestres',
                })}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'promocion'
                    ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300/60'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <Calendar className="w-5 h-5" />
              </button>
            )}

            {isSuperAdminRole && (
              <button
                type="button"
                onClick={() => setActiveTab('instituciones')}
                title={`${pick({ es: 'Instituciones', eu: 'Erakundeak', ca: 'Institucions', gl: 'Institucións' })} (${institucionesLista.length})`}
                aria-label={`${pick({ es: 'Instituciones', eu: 'Erakundeak', ca: 'Institucions', gl: 'Institucións' })} (${institucionesLista.length})`}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'instituciones'
                    ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300/60'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <Landmark className="w-5 h-5" />
              </button>
            )}

            {esSuperAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('colegios')}
                title={`${pick({ es: 'Centros Educativos', eu: 'Ikastetxeak', ca: 'Centres Educatius', gl: 'Centros Educativos' })} (${colegiosFiltrados.length})`}
                aria-label={`${pick({ es: 'Centros Educativos', eu: 'Ikastetxeak', ca: 'Centres Educatius', gl: 'Centros Educativos' })} (${colegiosFiltrados.length})`}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'colegios'
                    ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/50'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <Building className="w-5 h-5" />
              </button>
            )}

            {esProfesor && (
              <button
                type="button"
                onClick={() => {
                  setFocusClassroomModulesId(null);
                  setActiveTab('modulos');
                }}
                title={pick({
                  es: 'Acceso a Módulos',
                  eu: 'Moduluetarako Sarbidea',
                  ca: 'Accés a Mòduls',
                  gl: 'Acceso a Módulos',
                })}
                aria-label={pick({
                  es: 'Acceso a Módulos',
                  eu: 'Moduluetarako Sarbidea',
                  ca: 'Accés a Mòduls',
                  gl: 'Acceso a Módulos',
                })}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'modulos'
                    ? 'bg-cyan-400 text-slate-950 shadow-md ring-2 ring-cyan-300/60'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <Sliders className="w-5 h-5" />
              </button>
            )}

            {esProfesor && (
              <button
                type="button"
                onClick={() => setActiveTab('misiones')}
                title={pick({
                  es: 'Control de Misiones',
                  eu: 'Misioen Kontrola',
                  ca: 'Control de Missions',
                  gl: 'Control de Misións',
                })}
                aria-label={pick({
                  es: 'Control de Misiones',
                  eu: 'Misioen Kontrola',
                  ca: 'Control de Missions',
                  gl: 'Control de Misións',
                })}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'misiones'
                    ? 'bg-emerald-400 text-slate-950 shadow-md ring-2 ring-emerald-300/60'
                    : 'bg-white/10 text-emerald-300 hover:bg-white/20 hover:text-white'
                }`}
              >
                <CalendarClock className="w-5 h-5" />
              </button>
            )}

            {esProfesor && (
              <button
                type="button"
                onClick={() => setActiveTab('horarios')}
                title={`${pick({ es: 'Control de Horas', eu: 'Ordutegien Kontrola', ca: 'Control d’Hores', gl: 'Control de Horas' })} (${visibleAccessRules.length})`}
                aria-label={`${pick({ es: 'Control de Horas', eu: 'Ordutegien Kontrola', ca: 'Control d’Hores', gl: 'Control de Horas' })} (${visibleAccessRules.length})`}
                className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center cursor-pointer ${
                  activeTab === 'horarios'
                    ? 'bg-indigo-500 text-white shadow-md ring-2 ring-indigo-400/50'
                    : 'bg-white/10 text-amber-300 hover:bg-white/20'
                }`}
              >
                <Clock className="w-5 h-5" />
              </button>
            )}

            {esProfesor && (
              <button
                type="button"
                onClick={() => setMostrarModalBulkUpload(true)}
                title={pick({
                  es: 'Subida Masiva (CSV / Excel)',
                  eu: 'Igoera Masiboa (CSV / Excel)',
                  ca: 'Càrrega Massiva (CSV / Excel)',
                  gl: 'Carga Masiva (CSV / Excel)',
                })}
                aria-label={pick({
                  es: 'Subida Masiva (CSV / Excel)',
                  eu: 'Igoera Masiboa (CSV / Excel)',
                  ca: 'Càrrega Massiva (CSV / Excel)',
                  gl: 'Carga Masiva (CSV / Excel)',
                })}
                className="w-10 h-10 rounded-xl transition-all flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md sm:ml-auto cursor-pointer"
              >
                <FileSpreadsheet className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* BARRA DE FILTROS JERÁRQUICOS SEGÚN ROL */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        {hayFiltrosActivos && (
          <div className="flex items-center justify-end border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={handleLimpiarFiltros}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>
                {pick({
                  es: 'Restablecer filtros',
                  eu: 'Berrezarri iragazkiak',
                  ca: 'Restableix filtres',
                  gl: 'Restablecer filtros',
                })}
              </span>
            </button>
          </div>
        )}

        {/* Cuadrícula interactiva de selectores según rol */}
        <div className={`grid ${gridColsClass} gap-3.5`}>
          {/* 1. FILTRO INSTITUCIÓN (Solo Super Admin) */}
          {canFilterInstitucion && (
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <span>🏛️</span>
                <span>
                  {pick({
                    es: 'Institución / Red',
                    eu: 'Erakundea / Sarea',
                    ca: 'Institució / Xarxa',
                    gl: 'Institución / Rede',
                  })}
                </span>
              </label>
              <select
                value={filtroInstitucion}
                onChange={(e) => {
                  setFocusClassroomModulesId(null);
                  setFiltroInstitucion(e.target.value);
                  setFiltroColegio('todos');
                  setFiltroClase('todas');
                }}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer"
              >
                <option value="todas">
                  {pick({
                    es: 'Todas las instituciones',
                    eu: 'Erakunde guztiak',
                    ca: 'Totes les institucions',
                    gl: 'Todas as institucións',
                  })}
                </option>
                {institucionesDisponibles.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 2. FILTRO COLEGIO (Super Admin y Responsable de Institución) */}
          {canFilterColegio && (
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <span>🏫</span>
                <span>
                  {pick({
                    es: 'Colegio / Centro',
                    eu: 'Ikastetxea / Zentroa',
                    ca: 'Col·legi / Centre',
                    gl: 'Colexio / Centro',
                  })}
                </span>
              </label>
              <select
                value={filtroColegio}
                onChange={(e) => {
                  setFocusClassroomModulesId(null);
                  setFiltroColegio(e.target.value);
                  setFiltroClase('todas');
                }}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer"
              >
                <option value="todos">
                  {pick({
                    es: 'Todos los colegios',
                    eu: 'Ikastetxe guztiak',
                    ca: 'Tots els col·legis',
                    gl: 'Todos os colexios',
                  })}
                </option>
                {colegiosDisponibles.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.nombre} ({col.localidad})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 3. FILTRO CURSO (Super Admin, Responsable de Institución y Director) */}
          {canFilterCurso && (
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <span>📚</span>
                <span>
                  {pick({
                    es: 'Curso Escolar',
                    eu: 'Ikasturtea / Maila',
                    ca: 'Curs Escolar',
                    gl: 'Curso Escolar',
                  })}
                </span>
              </label>
              <select
                value={filtroCurso}
                onChange={(e) => {
                  setFocusClassroomModulesId(null);
                  setFiltroCurso(e.target.value);
                  setFiltroClase('todas');
                }}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer"
              >
                <option value="todos">
                  {pick({
                    es: 'Todos los cursos (1º a 6º)',
                    eu: 'Maila guztiak (LH 1 - LH 6)',
                    ca: 'Tots els cursos (1r a 6è)',
                    gl: 'Todos os cursos (1.º a 6.º)',
                  })}
                </option>
                {cursosDisponibles.map((cur) => (
                  <option key={cur} value={cur}>
                    {formatCursoLabel(cur, locale)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* 4. FILTRO CLASE / AULA (Super Admin, Responsable, Director y Profesor) */}
          {canFilterClase && (
            <div className="space-y-1.5">
              <label className="block text-xs font-black text-slate-700 flex items-center gap-1.5">
                <span>🎒</span>
                <span>
                  {pick({
                    es: 'Clase / Aula',
                    eu: 'Taldea / Gela',
                    ca: 'Classe / Aula',
                    gl: 'Clase / Aula',
                  })}
                </span>
              </label>
              <select
                value={filtroClase}
                onChange={(e) => {
                  setFocusClassroomModulesId(null);
                  setFiltroClase(e.target.value);
                }}
                className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer"
              >
                <option value="todas">
                  {isProfesorRole
                    ? pick({
                        es: 'Todas mis clases asignadas',
                        eu: 'Esleitutako nire gela guztiak',
                        ca: 'Totes les meves classes assignades',
                        gl: 'Todas as miñas clases asignadas',
                      })
                    : pick({
                        es: 'Todas las clases',
                        eu: 'Gela guztiak',
                        ca: 'Totes les classes',
                        gl: 'Todas as clases',
                      })}
                </option>
                {aulasDisponibles.map((au) => (
                  <option key={au.id} value={au.id}>
                    {au.nombre} {au.curso ? `(${formatCursoLabel(au.curso, locale)})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Resumen dinámico de conteos filtrados */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-600">
          <span className="text-[11px] font-bold text-slate-400">
            {pick({
              es: 'Datos mostrados:',
              eu: 'Erakutsitako datuak:',
              ca: 'Dades mostrades:',
              gl: 'Datos mostrados:',
            })}
          </span>
          <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-lg font-black text-[11px]">
            {canShowStudentsForFilters
              ? `${alumnosList.length} ${
                  alumnosList.length === 1
                    ? pick({ es: 'Alumno', eu: 'Ikasle', ca: 'Alumne', gl: 'Alumno' })
                    : pick({ es: 'Alumnos', eu: 'Ikasle', ca: 'Alumnes', gl: 'Alumnos' })
                }`
              : pick({
                  es: 'Selecciona curso o clase',
                  eu: 'Hautatu maila edo gela',
                  ca: 'Selecciona curs o classe',
                  gl: 'Selecciona curso ou clase',
                })}
          </span>
          {esCoordinador && (
            <span className="bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-0.5 rounded-lg font-black text-[11px]">
              {profesoresList.length}{' '}
              {profesoresList.length === 1
                ? pick({ es: 'Docente', eu: 'Irakasle', ca: 'Docent', gl: 'Docente' })
                : pick({ es: 'Docentes', eu: 'Irakasle', ca: 'Docents', gl: 'Docentes' })}
            </span>
          )}
          {esCoordinador && (
            <span className="bg-purple-50 text-purple-800 border border-purple-200 px-2.5 py-0.5 rounded-lg font-black text-[11px]">
              {aulasFiltradas.length}{' '}
              {aulasFiltradas.length === 1
                ? pick({ es: 'Clase', eu: 'Gela', ca: 'Classe', gl: 'Clase' })
                : pick({ es: 'Clases', eu: 'Gela', ca: 'Classes', gl: 'Clases' })}
            </span>
          )}
          {isSuperAdminRole && (
            <span className="bg-indigo-50 text-indigo-900 border border-indigo-200 px-2.5 py-0.5 rounded-lg font-black text-[11px]">
              {institucionesLista.length}{' '}
              {institucionesLista.length === 1
                ? pick({ es: 'Institución', eu: 'Erakunde', ca: 'Institució', gl: 'Institución' })
                : pick({ es: 'Instituciones', eu: 'Erakunde', ca: 'Institucions', gl: 'Institucións' })}
            </span>
          )}
          {esSuperAdmin && (
            <span className="bg-amber-50 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-lg font-black text-[11px]">
              {colegiosFiltrados.length}{' '}
              {colegiosFiltrados.length === 1
                ? pick({ es: 'Centro', eu: 'Ikastetxe', ca: 'Centre', gl: 'Centro' })
                : pick({ es: 'Centros', eu: 'Ikastetxe', ca: 'Centres', gl: 'Centros' })}
            </span>
          )}
        </div>
      </div>

      {studentActionBanner && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center justify-between border shadow-xs ${
            studentActionBanner.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-rose-50 text-rose-900 border-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {studentActionBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{studentActionBanner.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setStudentActionBanner(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* PESTAÑA: ALUMNOS */}
      {activeTab === 'alumnos' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Listado de Alumnos Matriculados',
                  eu: 'Matrikulatutako Ikasleen Zerrenda',
                  ca: 'Llistat d’Alumnes Matriculats',
                  gl: 'Listaxe de Alumnos Matriculados',
                })}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {pick({
                  es: 'Alumnado activo para sesiones adaptativas de matemáticas y cuaderno docente.',
                  eu: 'Matematika-saio moldagarrietarako eta irakaslearen koadernorako ikasle aktiboak.',
                  ca: 'Alumnat actiu per a sessions adaptatives de matemàtiques i quadern docent.',
                  gl: 'Alumnado activo para sesións adaptativas de matemáticas e caderno docente.',
                })}
              </p>
            </div>

            {esProfesor && (
              <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                <button
                  onClick={() => setMostrarModalTarjetasPins(true)}
                  className="bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-300 font-bold px-3 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  title={pick({
                    es: 'Ver e imprimir tarjetas con los PINs de 4 cifras de la clase',
                    eu: 'Ikusi eta inprimatu gelako 4 zifrako PIN txartelak',
                    ca: 'Veure i imprimir targetes amb els PIN de 4 xifres de la classe',
                    gl: 'Ver e imprimir tarxetas cos PIN de 4 cifras da clase',
                  })}
                >
                  <Key className="w-4 h-4 text-purple-600" />
                  <span>
                    {pick({
                      es: 'Tarjetas y PINs Copiloto',
                      eu: 'Kopilotu Txartelak eta PINak',
                      ca: 'Targetes i PIN Copilot',
                      gl: 'Tarxetas e PINs Copiloto',
                    })}
                  </span>
                </button>
                <button
                  onClick={() => setMostrarModalBulkUpload(true)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <span>
                    {pick({
                      es: 'Subida Masiva CSV',
                      eu: 'CSV Igoera Masiboa',
                      ca: 'Càrrega Massiva CSV',
                      gl: 'Carga Masiva CSV',
                    })}
                  </span>
                </button>
                <button
                  onClick={() => {
                    setCreateStudentError(null);
                    setColegioIdForm(
                      filtroColegio !== 'todos'
                        ? filtroColegio
                        : currentUser.colegioId || colegiosDisponibles[0]?.id || 'col_1'
                    );
                    setAulaIdForm(
                      filtroClase !== 'todas'
                        ? filtroClase
                        : aulasDisponibles[0]?.id || ''
                    );
                    setMostrarModalNuevoAlumno(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {pick({
                      es: '+ Crear Nuevo Alumno',
                      eu: '+ Sortu Ikasle Berria',
                      ca: '+ Crea Nou Alumne',
                      gl: '+ Crear Novo Alumno',
                    })}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">{pick({ es: 'Alumno', eu: 'Ikaslea', ca: 'Alumne', gl: 'Alumno' })}</th>
                  <th className="py-3 px-4">{pick({ es: 'Curso', eu: 'Maila', ca: 'Curs', gl: 'Curso' })}</th>
                  <th className="py-3 px-4">
                    {pick({
                      es: 'PIN Copiloto (4 cifras)',
                      eu: 'Kopilotu PINa (4 zifra)',
                      ca: 'PIN Copilot (4 xifres)',
                      gl: 'PIN Copiloto (4 cifras)',
                    })}
                  </th>
                  <th className="py-3 px-4">
                    {pick({
                      es: 'Calibración ZPD',
                      eu: 'ZPD Kalibrazioa',
                      ca: 'Calibració ZPD',
                      gl: 'Calibración ZPD',
                    })}
                  </th>
                  <th className="py-3 px-4">
                    {pick({
                      es: 'Email (Obligatorio)',
                      eu: 'Posta (Derrigorrezkoa)',
                      ca: 'Email (Obligatori)',
                      gl: 'Email (Obrigatorio)',
                    })}
                  </th>
                  <th className="py-3 px-4">
                    {pick({
                      es: 'Aula Asignada',
                      eu: 'Esleitutako Gela',
                      ca: 'Aula Assignada',
                      gl: 'Aula Asignada',
                    })}
                  </th>
                  <th className="py-3 px-4">{pick({ es: 'Estado', eu: 'Egoera', ca: 'Estat', gl: 'Estado' })}</th>
                  <th className="py-3 px-4 text-right">{pick({ es: 'Acciones', eu: 'Ekintzak', ca: 'Accions', gl: 'Accións' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {alumnosList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 font-bold">
                      {!canShowStudentsForFilters
                        ? isDirectorRole
                          ? pick({
                              es: 'Selecciona un curso escolar o una clase concreta para cargar el listado de alumnos.',
                              eu: 'Hautatu ikasturtea edo gela zehatz bat ikasleen zerrenda kargatzeko.',
                              ca: 'Selecciona un curs escolar o una classe concreta per carregar el llistat d’alumnes.',
                              gl: 'Selecciona un curso escolar ou unha clase concreta para cargar a listaxe de alumnos.',
                            })
                          : pick({
                              es: 'Selecciona un colegio y curso concreto, o una clase específica, para cargar el listado de alumnos.',
                              eu: 'Hautatu ikastetxe eta maila zehatz bat, edo gela jakin bat, ikasleen zerrenda kargatzeko.',
                              ca: 'Selecciona un col·legi i curs concret, o una classe específica, per carregar el llistat d’alumnes.',
                              gl: 'Selecciona un colexio e curso concreto, ou unha clase específica, para cargar a listaxe de alumnos.',
                            })
                        : pick({
                            es: 'No se encontraron alumnos con los criterios de filtro seleccionados.',
                            eu: 'Ez da ikaslerik aurkitu hautatutako iragazki-irizpideekin.',
                            ca: 'No s’han trobat alumnes amb els criteris de filtre seleccionats.',
                            gl: 'Non se atoparon alumnos cos criterios de filtro seleccionados.',
                          })}
                    </td>
                  </tr>
                ) : (
                  alumnosList.map((a) => {
                  const aulaObj = aulas.find((au) => au.id === a.aulaId);
                  const tieneDua = a.cursoMisionesAsignado && a.cursoMisionesAsignado !== a.curso;
                  const estaActivo = a.activo !== false;
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                          {a.nombre.charAt(0)}
                        </div>
                        <span>
                          {a.nombre} {a.apellidos}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-bold text-[11px]">
                            {formatCursoLabel(a.curso || '2º Primaria', locale)}
                          </span>
                          {tieneDua && (
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-1.5 py-0.2 rounded-md flex items-center gap-1">
                              <span>🌟</span>
                              <span>DUA: {formatCursoLabel(a.cursoMisionesAsignado!, locale)}</span>
                            </span>
                          )}
                          {a.repetidor && (
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold px-1.5 py-0.2 rounded-md">
                              {pick({ es: 'Repetidor', eu: 'Errepikatzailea', ca: 'Repetidor', gl: 'Repetidor' })}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 font-mono font-black text-xs px-2.5 py-1 rounded-xl bg-purple-50 text-purple-950 border border-purple-250 shadow-2xs">
                            <Key className="w-3 h-3 text-purple-600" />
                            <span>
                              {visiblePins[a.id]
                                ? getStudentPin(a, regeneratedPins)
                                : '••••'}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setVisiblePins((prev) => ({
                                ...prev,
                                [a.id]: !prev[a.id],
                              }))
                            }
                            className="p-1 rounded-lg text-slate-400 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                            title={
                              visiblePins[a.id]
                                ? pick({ es: 'Ocultar PIN', eu: 'Ezkutatu PINa', ca: 'Amaga PIN', gl: 'Ocultar PIN' })
                                : pick({ es: 'Ver PIN', eu: 'Ikusi PINa', ca: 'Veure PIN', gl: 'Ver PIN' })
                            }
                          >
                            {visiblePins[a.id] ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {esProfesor && (
                            <button
                              type="button"
                              onClick={() => handleRegenerarPin(a.id)}
                              className="p-1 rounded-lg text-slate-400 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                              title={pick({
                                es: 'Regenerar nuevo PIN de 4 números para este alumno',
                                eu: 'Sortu 4 zenbakiko PIN berria ikasle honentzat',
                                ca: 'Regenera nou PIN de 4 números per a aquest alumne',
                                gl: 'Rexenerar novo PIN de 4 números para este alumno',
                              })}
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-lg text-[11px] font-bold">
                          <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <span>
                            {pick({ es: 'Nivel', eu: 'Maila', ca: 'Nivell', gl: 'Nivel' })} {a.nivelZpdPersonalizado || 2} ({a.velocidadMsPersonalizada || 220}ms)
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200">
                          {a.email}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md text-[11px] font-bold">
                          {aulaObj
                            ? aulaObj.nombre
                            : pick({
                                es: 'Sin aula asignada',
                                eu: 'Gelaririk esleitu gabe',
                                ca: 'Sense aula assignada',
                                gl: 'Sen aula asignada',
                              })}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            estaActivo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {estaActivo
                            ? pick({ es: 'Activo', eu: 'Aktiboa', ca: 'Actiu', gl: 'Activo' })
                            : pick({ es: 'Inactivo', eu: 'Inaktiboa', ca: 'Inactiu', gl: 'Inactivo' })}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {onImpersonateUser && isImmediateInferiorUser(currentUser, a) && (
                            <button
                              type="button"
                              onClick={() => onImpersonateUser(a)}
                              className="bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-black px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all shadow-2xs hover:scale-102 active:scale-95"
                              title={pick({
                                es: `Entrar como el alumno ${a.nombre}`,
                                eu: `Sartu ${a.nombre} ikasle gisa`,
                                ca: `Entra com a l'alumne ${a.nombre}`,
                                gl: `Entrar como o alumno ${a.nombre}`,
                              })}
                            >
                              <UserCheck className="w-3.5 h-3.5 text-purple-700" />
                              <span>
                                {pick({
                                  es: 'Entrar como alumno',
                                  eu: 'Sartu ikasle gisa',
                                  ca: 'Entra com a alumne',
                                  gl: 'Entrar como alumno',
                                })}
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedStudentForDua(a)}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-extrabold p-2 rounded-lg text-xs flex items-center justify-center cursor-pointer transition-colors"
                            title={pick({
                              es: 'Ajustar itinerario de misiones y calibrar ZPD',
                              eu: 'Doitu misioen ibilbidea eta kalibratu ZPD',
                              ca: 'Ajusta itinerari de missions i calibra ZPD',
                              gl: 'Axustar itinerario de misións e calibrar ZPD',
                            })}
                          >
                            <Sliders className="w-4 h-4" />
                          </button>
                          {esProfesor && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditStudentModal(a)}
                                className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold p-2 rounded-lg text-xs flex items-center justify-center cursor-pointer transition-colors"
                                title={pick({
                                  es: `Editar datos de ${a.nombre} ${a.apellidos || ''}`,
                                  eu: `Editatu ${a.nombre} ${a.apellidos || ''} ikaslearen datuak`,
                                  ca: `Edita dades de ${a.nombre} ${a.apellidos || ''}`,
                                  gl: `Editar datos de ${a.nombre} ${a.apellidos || ''}`,
                                })}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteStudentError(null);
                                  setDeletingStudent(a);
                                }}
                                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold p-2 rounded-lg text-xs flex items-center justify-center cursor-pointer transition-colors"
                                title={pick({
                                  es: `Eliminar a ${a.nombre} ${a.apellidos || ''}`,
                                  eu: `Ezabatu ${a.nombre} ${a.apellidos || ''}`,
                                  ca: `Elimina ${a.nombre} ${a.apellidos || ''}`,
                                  gl: `Eliminar a ${a.nombre} ${a.apellidos || ''}`,
                                })}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PESTAÑA: PROFESORES */}
      {activeTab === 'profesores' && esCoordinador && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Docentes del Centro',
                  eu: 'Ikastetxeko Irakasleak',
                  ca: 'Docents del Centre',
                  gl: 'Docentes do Centro',
                })}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {pick({
                  es: 'Maestros autorizados para calificar y realizar evaluaciones en sus aulas.',
                  eu: 'Beraien geletan kalifikatzeko eta ebaluazioak egiteko baimendutako irakasleak.',
                  ca: 'Mestres autoritzats per qualificar i fer avaluacions a les seves aules.',
                  gl: 'Mestres autorizados para cualificar e realizar avaliacións nas súas aulas.',
                })}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setMostrarModalBulkUpload(true)}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-300 font-bold px-3 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
                <span>
                  {pick({
                    es: 'Subida Masiva CSV',
                    eu: 'CSV Igoera Masiboa',
                    ca: 'Càrrega Massiva CSV',
                    gl: 'Carga Masiva CSV',
                  })}
                </span>
              </button>
              <button
                onClick={() => {
                  setCreateTeacherError(null);
                  setNombreForm('');
                  setApellidosForm('');
                  setEmailForm('');
                  setCreateUserRole('profesor');
                  setCreateAssignedLanguages(['ca', 'eu', 'gl']);
                  setColegioIdForm(
                    filtroColegio !== 'todos'
                      ? filtroColegio
                      : currentUser.colegioId || colegiosDisponibles[0]?.id || 'col_1'
                  );
                  setMostrarModalNuevoProfesor(true);
                }}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {pick({
                    es: '+ Dar de Alta Profesor',
                    eu: '+ Sortu Irakaslea',
                    ca: "+ Dona d'Alta Professor",
                    gl: '+ Dar de Alta Profesor',
                  })}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {profesoresList.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-500 text-xs font-bold">
                {pick({
                  es: 'No se encontraron docentes con los criterios de filtro seleccionados.',
                  eu: 'Ez da irakaslerik aurkitu hautatutako iragazki-irizpideekin.',
                  ca: 'No s’han trobat docents amb els criteris de filtre seleccionats.',
                  gl: 'Non se atoparon docentes cos criterios de filtro seleccionados.',
                })}
              </div>
            ) : (
              profesoresList.map((p) => {
              const isTranslatorUser = p.rol === 'translator';
              const isSuperAdminUser =
                p.rol === 'superadmin' ||
                p.rol === 'super_admin' ||
                isSuperAdminEmail(p.email);
              const isSelfUser = p.id === currentUser.id;
              const isRootSuperAdmin = isSuperAdminEmail(p.email);
              const aulasDocente = aulas.filter((au) => au.profesorId === p.id);
              const colegioDocente = colegios.find((c) => c.id === p.colegioId);
              const puedeGestionarDocente =
                esCoordinador && (!isSuperAdminUser || isSuperAdminRole);
              const puedeEliminarDocente =
                puedeGestionarDocente && !isSelfUser && !isRootSuperAdmin;
              return (
                <div key={p.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                          isSuperAdminUser
                            ? 'bg-slate-900 text-amber-300 border border-amber-400'
                            : isTranslatorUser
                            ? 'bg-teal-100 text-teal-900'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}>
                          {isSuperAdminUser ? '⚡' : isTranslatorUser ? '🌐' : '👨‍🏫'}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-bold text-slate-900 text-sm truncate">
                              {p.nombre} {p.apellidos}
                            </h4>
                            {isSuperAdminUser && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-900 border border-amber-400 text-amber-300 font-black text-[10px]">
                                SuperAdmin
                              </span>
                            )}
                            {isTranslatorUser && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-teal-100 border border-teal-300 text-teal-900 font-black text-[10px]">
                                {pick({ es: 'Traductor', eu: 'Itzultzailea', ca: 'Traductor', gl: 'Tradutor' })}
                              </span>
                            )}
                            {isSelfUser && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-indigo-100 border border-indigo-200 text-indigo-800 font-black text-[10px]">
                                {pick({ es: 'Tú', eu: 'Zu', ca: 'Tu', gl: 'Ti' })}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">{p.email}</p>
                        </div>
                      </div>
                      {puedeGestionarDocente && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditTeacherModal(p)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors cursor-pointer"
                            title={`${pick({ es: 'Editar a', eu: 'Editatu:', ca: 'Edita', gl: 'Editar a' })} ${p.nombre} ${p.apellidos || ''}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!puedeEliminarDocente}
                            onClick={() => {
                              if (!puedeEliminarDocente) return;
                              setDeleteTeacherError(null);
                              setDeletingTeacher(p);
                            }}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              puedeEliminarDocente
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 cursor-pointer'
                                : 'bg-slate-100 text-slate-400 border-slate-200 opacity-50 cursor-not-allowed'
                            }`}
                            title={
                              isSelfUser
                                ? pick({
                                    es: 'No puedes eliminar tu propia cuenta',
                                    eu: 'Ezin duzu zure kontua ezabatu',
                                    ca: 'No pots eliminar el teu propi compte',
                                    gl: 'Non podes eliminar a túa propia conta',
                                  })
                                : isRootSuperAdmin
                                ? pick({
                                    es: 'Cuenta SuperAdmin principal protegida',
                                    eu: 'SuperAdmin kontu nagusia babestuta dago',
                                    ca: 'Compte SuperAdmin principal protegit',
                                    gl: 'Conta SuperAdmin principal protexida',
                                  })
                                : `${pick({ es: 'Eliminar a', eu: 'Ezabatu:', ca: 'Elimina', gl: 'Eliminar a' })} ${p.nombre} ${p.apellidos || ''}`
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {(colegioDocente || p.activo === false) && (
                      <div className="mb-2 flex items-center gap-1.5 flex-wrap">
                        {colegioDocente && !isTranslatorUser && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 font-bold text-[10px]">
                            🏫 {colegioDocente.nombre}
                          </span>
                        )}
                        {p.activo === false && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-rose-100 border border-rose-200 text-rose-800 font-bold text-[10px]">
                            {pick({ es: 'Inactivo', eu: 'Inaktiboa', ca: 'Inactiu', gl: 'Inactivo' })}
                          </span>
                        )}
                      </div>
                    )}

                    {isSuperAdminUser ? (
                      <div className="text-xs text-slate-600 mt-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold text-[11px]">
                          ⚡ {pick({
                            es: 'Acceso total de administración global',
                            eu: 'Administrazio globalerako sarbide osoa',
                            ca: "Accés total d'administració global",
                            gl: 'Acceso total de administración global',
                          })}
                        </span>
                      </div>
                    ) : isTranslatorUser ? (
                      <div className="text-xs text-slate-600 mt-2">
                        <span className="font-bold block text-slate-700 mb-1">
                          {pick({
                            es: 'Idiomas asignados:',
                            eu: 'Esleitutako hizkuntzak:',
                            ca: 'Idiomes assignats:',
                            gl: 'Idiomas asignados:',
                          })}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {(p.assignedLanguages && p.assignedLanguages.length > 0 ? p.assignedLanguages : []).map((lg) => (
                            <span
                              key={lg}
                              className="inline-flex items-center px-2 py-0.5 rounded-md font-black text-[10px] uppercase bg-teal-50 border border-teal-300 text-teal-900"
                            >
                              {lg}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-600 mt-2">
                        <span className="font-bold block text-slate-700 mb-1">
                          {pick({
                            es: 'Aulas asignadas:',
                            eu: 'Esleitutako gelak:',
                            ca: 'Aules assignades:',
                            gl: 'Aulas asignadas:',
                          })}
                        </span>
                        {aulasDocente.length === 0 ? (
                          <span className="text-slate-400 italic">
                            {pick({
                              es: 'Sin aula específica',
                              eu: 'Gela zehatzik gabe',
                              ca: 'Sense aula específica',
                              gl: 'Sen aula específica',
                            })}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {aulasDocente.map((au) => {
                              const defaultAulaIdForTeacher =
                                p.aulaPredeterminadaId ||
                                aulasDocente.find((x) => x.id === p.aulaId)?.id ||
                                aulasDocente[0]?.id;
                              const isDefaultAula = au.id === defaultAulaIdForTeacher;
                              return (
                                <span
                                  key={au.id}
                                  title={
                                    isDefaultAula
                                      ? pick({
                                          es: 'Clase prioritaria y predeterminada al entrar',
                                          eu: 'Sartzean lehenetsitako gela',
                                          ca: 'Classe prioritària i predeterminada en entrar',
                                          gl: 'Clase prioritaria e predeterminada ao entrar',
                                        })
                                      : pick({
                                          es: 'Clase asignada (edita la ficha para hacerla prioritaria)',
                                          eu: 'Esleitutako gela (editatu fitxa lehenesteko)',
                                          ca: 'Classe assignada (edita la fitxa per fer-la prioritària)',
                                          gl: 'Clase asignada (edita a ficha para facela prioritaria)',
                                        })
                                  }
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[10px] border ${
                                    isDefaultAula
                                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                                      : 'bg-white border-slate-200 text-indigo-700'
                                  }`}
                                >
                                  {isDefaultAula && (
                                    <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500 shrink-0" />
                                  )}
                                  <span>{au.nombre}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    {/* Switch Permitir proponer mejoras (solo profesores) */}
                    {!isTranslatorUser && !isSuperAdminUser && (
                      <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">
                          {pick({
                            es: 'Permitir proponer mejoras:',
                            eu: 'Hobekuntzak proposatzea baimendu:',
                            ca: 'Permetre proposar millores:',
                            gl: 'Permitir propoñer melloras:',
                          })}
                        </span>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(p.permitirProponerMejoras || p.esColaborador)}
                            onChange={async (e) => {
                              const val = e.target.checked;
                              try {
                                const res = await fetch(`/api/users/${p.id}/toggle-colaborador`, {
                                  method: 'POST',
                                  headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
                                  body: JSON.stringify({ esColaborador: val, permitirProponerMejoras: val }),
                                });
                                if (res.ok) {
                                  cargarDatos();
                                }
                              } catch (err) {
                                console.error(err);
                              }
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                      </div>
                    )}

                    {esCoordinador && onImpersonateUser && isImmediateInferiorUser(currentUser, p) && (
                      <button
                        type="button"
                        onClick={() => onImpersonateUser(p)}
                        className="mt-3 w-full py-2 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs hover:scale-101 active:scale-95 transition-all"
                        title={pick({
                          es: `Entrar como ${p.nombre} ${p.apellidos}`,
                          eu: `Sartu ${p.nombre} ${p.apellidos} gisa`,
                          ca: `Entra com a ${p.nombre} ${p.apellidos}`,
                          gl: `Entrar como ${p.nombre} ${p.apellidos}`,
                        })}
                      >
                        <UserCheck className="w-3.5 h-3.5 text-purple-700" />
                        <span>
                          {pick({
                            es: 'Entrar como docente',
                            eu: 'Sartu irakasle gisa',
                            ca: 'Entra com a docent',
                            gl: 'Entrar como docente',
                          })}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
              })
            )}
          </div>
        </div>
      )}

      {/* PESTAÑA: AULAS */}
      {activeTab === 'aulas' && (esProfesor || esCoordinador) && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Aulas y Grupos de la Etapa',
                  eu: 'Etapako Gelak eta Taldeak',
                  ca: "Aules i Grups de l'Etapa",
                  gl: 'Aulas e Grupos da Etapa',
                })}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {pick({
                  es: 'Configura los grupos de 1º a 6º de Primaria, sus alumnos y los módulos habilitados en cada clase.',
                  eu: 'Konfiguratu LH 1etik 6ra bitarteko taldeak, ikasleak eta gela bakoitzean gaitutako moduluak.',
                  ca: 'Configura els grups de 1r a 6è de Primària, els seus alumnes i els mòduls habilitats a cada classe.',
                  gl: 'Configura os grupos de 1.º a 6.º de Primaria, os seus alumnos e os módulos habilitados en cada clase.',
                })}
              </p>
            </div>

            {esCoordinador && (
              <button
                onClick={() => setMostrarModalNuevaAula(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {pick({
                    es: '+ Crear Nueva Aula',
                    eu: '+ Sortu Gela Berria',
                    ca: '+ Crea Nova Aula',
                    gl: '+ Crear Nova Aula',
                  })}
                </span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {aulasFiltradas.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-500 text-xs font-bold">
                {pick({
                  es: 'No se encontraron aulas con los filtros seleccionados.',
                  eu: 'Ez da gelarik aurkitu hautatutako iragazkiekin.',
                  ca: 'No s’han trobat aules amb els filtres seleccionats.',
                  gl: 'Non se atoparon aulas cos filtros seleccionados.',
                })}
              </div>
            ) : (
              aulasFiltradas.map((au) => {
                const tutor = profesoresList.find((p) => p.id === au.profesorId);
                const alumnosEnAula = alumnosList.filter((a) => a.aulaId === au.id);
                const schoolOfAula = colegios.find((c) => c.id === au.colegioId);
                const { courseEnabled, modules: aulaEnabledModules } = resolveClassroomAllowedModules(
                  au,
                  schoolOfAula
                );
                return (
                  <div key={au.id} className="border border-slate-200 rounded-3xl p-5 bg-white shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2.5 py-0.5 rounded-lg">
                          {formatCursoLabel(au.curso, locale)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {au.anoAcademico || '2026/2027'}
                          </span>
                          {esCoordinador && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditAulaModal(au)}
                                className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer transition-colors"
                                title={pick({ es: 'Editar aula', eu: 'Editatu gela', ca: 'Edita aula', gl: 'Editar aula' })}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingAula(au)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer transition-colors"
                                title={pick({ es: 'Eliminar aula', eu: 'Ezabatu gela', ca: 'Elimina aula', gl: 'Eliminar aula' })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-base">{au.nombre}</h4>
                      <div className="flex items-center justify-between text-xs text-slate-600 mt-2 pb-3 border-b border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase">
                            {pick({
                              es: 'Tutor Asignado:',
                              eu: 'Esleitutako Tutorea:',
                              ca: 'Tutor Assignat:',
                              gl: 'Titor Asignado:',
                            })}
                          </span>
                          <strong className="text-slate-800">
                            {tutor
                              ? `${tutor.nombre} ${tutor.apellidos || ''}`
                              : au.tutorNombre ||
                                pick({ es: 'Sin asignar', eu: 'Esleitu gabe', ca: 'Sense assignar', gl: 'Sen asignar' })}
                          </strong>
                        </div>
                        {esCoordinador && (
                          <button
                            type="button"
                            onClick={() => {
                              setAulaParaAsignarProfesor(au);
                              setProfesorSeleccionadoId(au.profesorId || '');
                              setMostrarModalAsignarProfesor(true);
                            }}
                            className="text-[11px] font-black text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            {pick({
                              es: 'Asignar Profesor',
                              eu: 'Esleitu Irakaslea',
                              ca: 'Assigna Professor',
                              gl: 'Asignar Profesor',
                            })}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>
                          👥 <strong>{alumnosEnAula.length}</strong>{' '}
                          {pick({
                            es: 'alumnos matriculados',
                            eu: 'ikasle matrikulatuta',
                            ca: 'alumnes matriculats',
                            gl: 'alumnos matriculados',
                          })}
                        </span>
                        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                          {courseEnabled
                            ? `${aulaEnabledModules.length}/8 ${pick({ es: 'módulos', eu: 'modulu', ca: 'mòduls', gl: 'módulos' })}`
                            : pick({ es: 'Curso inactivo', eu: 'Maila inaktiboa', ca: 'Curs inactiu', gl: 'Curso inactivo' })}
                        </span>
                      </div>
                      {esCoordinador && (
                        <button
                          type="button"
                          onClick={() => handleAbrirGestionAlumnosAula(au)}
                          className="w-full py-2.5 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-xs font-black shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>
                            {pick({
                              es: 'Gestionar e Incorporar Alumnos',
                              eu: 'Ikasleak Kudeatu eta Sartu',
                              ca: 'Gestionar i Incorporar Alumnes',
                              gl: 'Xestionar e Incorporar Alumnos',
                            })}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setFocusClassroomModulesId(au.id);
                          setActiveTab('modulos');
                        }}
                        className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                        <span>
                          {pick({
                            es: 'Configurar Módulos de la Clase',
                            eu: 'Konfiguratu Gelako Moduluak',
                            ca: 'Configura Mòduls de la Classe',
                            gl: 'Configurar Módulos da Clase',
                          })}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PESTAÑA: AÑO ACADÉMICO & EVALUACIONES TRIMESTRALES */}
      {activeTab === 'promocion' && esCoordinador && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider mb-1">
                <Calendar className="w-3.5 h-3.5 text-amber-700" />
                <span>
                  {pick({
                    es: 'Curso Actual: 2026/27 · Inicio de Trimestres',
                    eu: 'Oraingo Ikasturtea: 2026/27 · Hiruhilekoen Hasiera',
                    ca: 'Curs Actual: 2026/27 · Inici de Trimestres',
                    gl: 'Curso Actual: 2026/27 · Inicio de Trimestres',
                  })}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-xl tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Configuración del Año Académico y Evaluaciones Trimestrales',
                  eu: 'Ikasturtearen eta Hiruhileko Ebaluazioen Konfigurazioa',
                  ca: "Configuració de l'Any Acadèmic i Avaluacions Trimestrals",
                  gl: 'Configuración do Ano Académico e Avaliacións Trimestrais',
                })}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {pick({
                  es: 'Cada colegio establece las fechas de cambio de evaluación. Las actividades realizadas a partir del día de inicio computan automáticamente en dicho trimestre.',
                  eu: 'Ikastetxe bakoitzak ebaluazio-aldaketaren datak ezartzen ditu. Hasiera-egunetik aurrerako jarduerak automatikoki hiruhileko horretan zenbatzen dira.',
                  ca: "Cada col·legi estableix les dates de canvi d'avaluació. Les activitats realitzades a partir del dia d'inici computen automàticament en aquest trimestre.",
                  gl: 'Cada colexio establece as datas de cambio de avaliación. As actividades realizadas a partir do día de inicio computan automaticamente nese trimestre.',
                })}
              </p>
            </div>

            {/* Selector de Colegio */}
            {colegiosDisponibles.length > 1 && (
              <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200">
                <span className="text-xs font-black text-slate-600">
                  {pick({ es: 'Colegio:', eu: 'Ikastetxea:', ca: 'Col·legi:', gl: 'Colexio:' })}
                </span>
                <select
                  value={colegioSeleccionadoCalId || colegiosDisponibles[0]?.id}
                  onChange={(e) => setColegioSeleccionadoCalId(e.target.value)}
                  className="bg-white px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 text-slate-900"
                >
                  {colegiosDisponibles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.codigoCentro})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {notificacionCalendario && (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-2xl text-xs font-black flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{notificacionCalendario}</span>
            </div>
          )}

          {mensajePromocion && (
            <div className="p-4 bg-indigo-50 text-indigo-900 border border-indigo-200 rounded-2xl text-xs font-bold flex items-start gap-2.5 animate-in fade-in">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-sm text-indigo-950 mb-1">
                  {pick({
                    es: 'Resultado de la Promoción:',
                    eu: 'Maila-igoeraren emaitza:',
                    ca: 'Resultat de la Promoció:',
                    gl: 'Resultado da Promoción:',
                  })}
                </p>
                <p>{mensajePromocion}</p>
              </div>
            </div>
          )}

          {/* TARJETAS DE FECHAS TRIMESTRALES */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-slate-900 text-base">
                  {pick({
                    es: 'Fechas de Inicio y Fin de Evaluaciones',
                    eu: 'Ebaluazioen Hasiera eta Amaiera Datak',
                    ca: "Dates d'Inici i Fi d'Avaluacions",
                    gl: 'Datas de Inicio e Fin de Avaliacións',
                  })}
                </h4>
                <p className="text-xs text-slate-500">
                  {pick({
                    es: 'Establece el momento exacto en que comienza cada evaluación trimestral.',
                    eu: 'Ezarri hiruhileko ebaluazio bakoitza noiz hasten den zehatz-mehatz.',
                    ca: 'Estableix el moment exacte en què comença cada avaluació trimestral.',
                    gl: 'Establece o momento exacto en que comeza cada avaliación trimestral.',
                  })}
                </p>
              </div>
              <span className="bg-indigo-50 text-indigo-800 font-black text-xs px-3 py-1 rounded-xl border border-indigo-200">
                {pick({
                  es: 'Año Académico Activo: 2026/2027',
                  eu: 'Ikasturte Aktiboa: 2026/2027',
                  ca: 'Any Acadèmic Actiu: 2026/2027',
                  gl: 'Ano Académico Activo: 2026/2027',
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* 1º Trimestre */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs">1</span>
                    <span>{formatTrimestreLabel(1, locale)}</span>
                  </span>
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-2 py-0.5 rounded-full">
                    {pick({ es: 'Otoño', eu: 'Udazkena', ca: 'Tardor', gl: 'Outono' })}
                  </span>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Inicio:', eu: 'Hasiera data:', ca: "Data d'inici:", gl: 'Data de inicio:' })}
                  </label>
                  <input
                    type="date"
                    value={calT1Inicio}
                    onChange={(e) => setCalT1Inicio(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Fin (Corte):', eu: 'Amaiera data:', ca: 'Data de fi (Tall):', gl: 'Data de fin (Corte):' })}
                  </label>
                  <input
                    type="date"
                    value={calT1Fin}
                    onChange={(e) => setCalT1Fin(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* 2º Trimestre */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs">2</span>
                    <span>{formatTrimestreLabel(2, locale)}</span>
                  </span>
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                    {pick({ es: 'Invierno', eu: 'Negua', ca: 'Hivern', gl: 'Inverno' })}
                  </span>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Inicio:', eu: 'Hasiera data:', ca: "Data d'inici:", gl: 'Data de inicio:' })}
                  </label>
                  <input
                    type="date"
                    value={calT2Inicio}
                    onChange={(e) => setCalT2Inicio(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Fin (Corte):', eu: 'Amaiera data:', ca: 'Data de fi (Tall):', gl: 'Data de fin (Corte):' })}
                  </label>
                  <input
                    type="date"
                    value={calT2Fin}
                    onChange={(e) => setCalT2Fin(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* 3º Trimestre */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                  <span className="font-black text-sm text-slate-900 flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs">3</span>
                    <span>{formatTrimestreLabel(3, locale)}</span>
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    {pick({ es: 'Primavera', eu: 'Udaberria', ca: 'Primavera', gl: 'Primavera' })}
                  </span>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Inicio:', eu: 'Hasiera data:', ca: "Data d'inici:", gl: 'Data de inicio:' })}
                  </label>
                  <input
                    type="date"
                    value={calT3Inicio}
                    onChange={(e) => setCalT3Inicio(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {pick({ es: 'Fecha de Fin (Corte):', eu: 'Amaiera data:', ca: 'Data de fi (Tall):', gl: 'Data de fin (Corte):' })}
                  </label>
                  <input
                    type="date"
                    value={calT3Fin}
                    onChange={(e) => setCalT3Fin(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>
                    {pick({
                      es: 'Regla de clasificación automática:',
                      eu: 'Sailkapen automatikoko araua:',
                      ca: 'Regla de classificació automàtica:',
                      gl: 'Regra de clasificación automática:',
                    })}
                  </strong>{' '}
                  {pick({
                    es: 'Cualquier actividad o evidencia realizada a partir de la fecha de inicio de cada trimestre se computará automáticamente en dicho periodo.',
                    eu: 'Hiruhileko bakoitzaren hasiera-datatik aurrera egindako jarduera edo ebidentzia oro automatikoki dagokion aldian zenbatuko da.',
                    ca: "Qualsevol activitat o evidència realitzada a partir de la data d'inici de cada trimestre es computarà automàticament en aquell període.",
                    gl: 'Calquera actividade ou evidencia realizada a partir da data de inicio de cada trimestre computarase automaticamente nese período.',
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleGuardarCalendario(colegioSeleccionadoCalId)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-2.5 rounded-xl transition-all shadow-sm shrink-0 cursor-pointer"
              >
                {pick({
                  es: 'Guardar Fechas de Evaluación',
                  eu: 'Gorde Ebaluazio Datak',
                  ca: "Desa Dates d'Avaluació",
                  gl: 'Gardar Datas de Avaliación',
                })}
              </button>
            </div>
          </div>

          {/* SECCIÓN DE PROMOCIÓN DE CURSO ESCOLAR */}
          <div className="mt-8 pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span>
                    {pick({
                      es: 'Promoción de Alumnos al Curso Siguiente',
                      eu: 'Ikasleen Maila-igoera Hurrengo Ikasturtera',
                      ca: "Promoció d'Alumnes al Curs Següent",
                      gl: 'Promoción de Alumnos ao Curso Seguinte',
                    })}
                  </span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {pick({
                    es: 'El nuevo curso escolar comienza el 1 de septiembre. El sistema automatiza el pase de grado manteniendo la flexibilidad docente.',
                    eu: 'Ikasturte berria irailaren 1ean hasten da. Sistemak maila-aldaketa automatizatzen du irakasleen malgutasunari eutsiz.',
                    ca: "El nou curs escolar comença l'1 de setembre. El sistema automatitza el pas de grau mantenint la flexibilitat docent.",
                    gl: 'O novo curso escolar comeza o 1 de setembro. O sistema automatiza o paso de grao mantendo a flexibilidade docente.',
                  })}
                </p>
              </div>
              <span className="text-xs font-bold bg-slate-100 px-3 py-1 rounded-xl text-slate-700 border border-slate-200">
                {pick({ es: 'Próximo Curso:', eu: 'Hurrengo Ikasturtea:', ca: 'Proper Curs:', gl: 'Próximo Curso:' })} {nuevoAnoAcademico}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center">1</span>
                <strong className="block text-slate-900">
                  {pick({ es: 'Paso Director:', eu: 'Zuzendariaren urratsa:', ca: 'Pas Director:', gl: 'Paso Director:' })}
                </strong>
                <p className="text-slate-500 text-[11px]">
                  {pick({
                    es: 'El director del colegio asigna los profesores tutores de las clases para el nuevo curso.',
                    eu: 'Ikastetxeko zuzendariak ikasturte berrirako geletako irakasle tutoreak esleitzen ditu.',
                    ca: 'El director del col·legi assigna els professors tutors de les classes per al nou curs.',
                    gl: 'O director do colexio asigna os profesores titores das clases para o novo curso.',
                  })}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center">2</span>
                <strong className="block text-slate-900">
                  {pick({ es: 'Promoción Automática:', eu: 'Maila-igoera automatikoa:', ca: 'Promoció Automàtica:', gl: 'Promoción Automática:' })}
                </strong>
                <p className="text-slate-500 text-[11px]">
                  {pick({
                    es: 'Todos los alumnos pasan al curso siguiente sin clase asignada, quedando en la bolsa disponible.',
                    eu: 'Ikasle guztiak hurrengo mailara pasatzen dira gela esleitu gabe, poltsan eskuragarri geratuz.',
                    ca: 'Tots els alumnes passen al curs següent sense classe assignada, quedant a la borsa disponible.',
                    gl: 'Todos os alumnos pasan ao curso seguinte sen clase asignada, quedando na bolsa dispoñible.',
                  })}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center">3</span>
                <strong className="block text-slate-900">
                  {pick({ es: 'Paso Profesor:', eu: 'Irakaslearen urratsa:', ca: 'Pas Professor:', gl: 'Paso Profesor:' })}
                </strong>
                <p className="text-slate-500 text-[11px]">
                  {pick({
                    es: 'Cada profesor selecciona los alumnos para su clase. Van desapareciendo al asignarse.',
                    eu: 'Irakasle bakoitzak bere gelarako ikasleak hautatzen ditu. Esleitu ahala desagertzen doaz.',
                    ca: 'Cada professor selecciona els alumnes per a la seva classe. Van desapareixent en assignar-se.',
                    gl: 'Cada profesor selecciona os alumnos para a súa clase. Van desaparecendo ao asignarse.',
                  })}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center">4</span>
                <strong className="block text-slate-900">
                  {pick({ es: 'Alumnos Repetidores:', eu: 'Ikasle Errepikatzaileak:', ca: 'Alumnes Repetidors:', gl: 'Alumnos Repetidores:' })}
                </strong>
                <p className="text-slate-500 text-[11px]">
                  {pick({
                    es: 'Los tutores recuperan a los alumnos repetidores para su clase con un solo clic.',
                    eu: 'Tutoreek klik bakarrarekin berreskuratzen dituzte ikasle errepikatzaileak beren gelara.',
                    ca: 'Els tutors recuperen els alumnes repetidors per a la seva classe amb un sol clic.',
                    gl: 'Os titores recuperan os alumnos repetidores para a súa clase cun só clic.',
                  })}
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h5 className="font-extrabold text-sm text-amber-300">
                  {pick({
                    es: 'Iniciar Nuevo Curso Escolar',
                    eu: 'Hasi Ikasturte Berria',
                    ca: 'Inicia Nou Curs Escolar',
                    gl: 'Iniciar Novo Curso Escolar',
                  })}{' '}
                  ({nuevoAnoAcademico})
                </h5>
                <p className="text-xs text-slate-300">
                  {pick({
                    es: 'Al pulsar el botón, todos los alumnos de este centro promocionarán al curso siguiente sin aula asignada.',
                    eu: 'Botoia sakatzean, ikastetxe honetako ikasle guztiak hurrengo mailara igoko dira gela esleitu gabe.',
                    ca: "En prémer el botó, tots els alumnes d'aquest centre promocionaran al curs següent sense aula assignada.",
                    gl: 'Ao premer o botón, todos os alumnos deste centro promocionarán ao curso seguinte sen aula asignada.',
                  })}
                </p>
              </div>

              <button
                type="button"
                disabled={ejecutandoPromocion}
                onClick={() => handleEjecutarPromocion(colegioSeleccionadoCalId)}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black px-6 py-3 rounded-xl text-xs transition-all shadow-md shrink-0 cursor-pointer disabled:opacity-50"
              >
                {ejecutandoPromocion
                  ? pick({
                      es: 'Ejecutando Promoción...',
                      eu: 'Maila-igoera exekutatzen...',
                      ca: 'Executant Promoció...',
                      gl: 'Executando Promoción...',
                    })
                  : `🚀 ${pick({
                      es: 'Ejecutar Promoción a',
                      eu: 'Exekutatu Maila-igoera:',
                      ca: 'Executa Promoció a',
                      gl: 'Executar Promoción a',
                    })} ${nuevoAnoAcademico}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PESTAÑA: INSTITUCIONES (SOLO SUPER ADMIN) */}
      {activeTab === 'instituciones' && isSuperAdminRole && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Instituciones y Redes Educativas',
                  eu: 'Erakundeak eta Hezkuntza Sareak',
                  ca: 'Institucions i Xarxes Educatives',
                  gl: 'Institucións e Redes Educativas',
                })}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {pick({
                  es: 'Crea y gestiona las redes educativas o instituciones globales a las que pertenecen los colegios.',
                  eu: 'Sortu eta kudeatu ikastetxeak biltzen dituzten hezkuntza-sareak edo erakunde globalak.',
                  ca: 'Crea i gestiona les xarxes educatives o institucions globals a les quals pertanyen els col·legis.',
                  gl: 'Crea e xestiona as redes educativas ou institucións globais ás que pertencen os colexios.',
                })}
              </p>
            </div>

            <button
              type="button"
              onClick={openNuevaInstitucionModal}
              className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                {pick({
                  es: '+ Añadir Institución',
                  eu: '+ Gehitu Erakundea',
                  ca: '+ Afegeix Institució',
                  gl: '+ Engadir Institución',
                })}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {institucionesLista.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-500 text-xs font-bold">
                {pick({
                  es: 'Todavía no hay instituciones creadas.',
                  eu: 'Oraindik ez dago erakunderik sortuta.',
                  ca: 'Encara no hi ha institucions creades.',
                  gl: 'Aínda non hai institucións creadas.',
                })}
              </div>
            ) : (
              institucionesLista.map((inst) => {
                const colegiosInst = colegios.filter(
                  (c) =>
                    c.institucionId === inst.id ||
                    (c.redInstitucion && c.redInstitucion.toLowerCase() === inst.nombre.toLowerCase())
                );
                const aulasInst = aulas.filter((au) => colegiosInst.some((c) => c.id === au.colegioId));
                const respUser = responsablesList.find((r) => r.id === inst.responsableId);
                return (
                  <div key={inst.id} className="border border-slate-200 rounded-3xl p-5 bg-white shadow-2xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-black px-2.5 py-0.5 rounded-md">
                        {inst.codigo || 'RED-EDU'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {inst.activo !== false
                            ? pick({ es: 'Activa', eu: 'Aktiboa', ca: 'Activa', gl: 'Activa' })
                            : pick({ es: 'Inactiva', eu: 'Inaktiboa', ca: 'Inactiva', gl: 'Inactiva' })}
                        </span>
                        {!inst.id.startsWith('virtual_') && (
                          <button
                            type="button"
                            onClick={() => openEditInstitucionModal(inst)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                            title={pick({
                              es: 'Editar institución',
                              eu: 'Editatu erakundea',
                              ca: 'Edita institució',
                              gl: 'Editar institución',
                            })}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                        <Landmark className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{inst.nombre}</span>
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {inst.localidad ||
                          pick({
                            es: 'Ámbito nacional',
                            eu: 'Estatu-eremua',
                            ca: 'Àmbit estatal',
                            gl: 'Ámbito estatal',
                          })}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          {pick({ es: 'Colegios:', eu: 'Ikastetxeak:', ca: 'Col·legis:', gl: 'Colexios:' })}
                        </span>
                        <strong>
                          {colegiosInst.length} {pick({ es: 'centros', eu: 'zentro', ca: 'centres', gl: 'centros' })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          {pick({ es: 'Aulas:', eu: 'Gelak:', ca: 'Aules:', gl: 'Aulas:' })}
                        </span>
                        <strong>
                          {aulasInst.length} {pick({ es: 'clases', eu: 'gela', ca: 'classes', gl: 'clases' })}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">
                          {pick({ es: 'Responsable:', eu: 'Arduraduna:', ca: 'Responsable:', gl: 'Responsable:' })}
                        </span>
                        <strong className="truncate block">
                          {respUser
                            ? `${respUser.nombre} ${respUser.apellidos || ''}`.trim()
                            : pick({ es: 'Sin asignar', eu: 'Esleitu gabe', ca: 'Sense assignar', gl: 'Sen asignar' })}
                        </strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setFiltroInstitucion(inst.nombre);
                          setFiltroColegio('todos');
                          setActiveTab('colegios');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                      >
                        {pick({ es: 'Ver Colegios', eu: 'Ikusi Ikastetxeak', ca: 'Veure Col·legis', gl: 'Ver Colexios' })} ({colegiosInst.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => openNuevoColegioModal(inst.nombre)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {pick({
                            es: 'Añadir Colegio aquí',
                            eu: 'Gehitu Ikastetxea hemen',
                            ca: 'Afegeix Col·legi aquí',
                            gl: 'Engadir Colexio aquí',
                          })}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* PESTAÑA: COLEGIOS */}
      {activeTab === 'colegios' && esSuperAdmin && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight font-['Fredoka']">
                {pick({
                  es: 'Red Institucional de Centros Educativos',
                  eu: 'Ikastetxeen Sare Instituzionala',
                  ca: 'Xarxa Institucional de Centres Educatius',
                  gl: 'Rede Institucional de Centros Educativos',
                })}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {isResponsableRole
                  ? pick({
                      es: 'Da de alta y supervisa los colegios pertenecientes a tu institución.',
                      eu: 'Sortu eta ikuskatu zure erakundeko ikastetxeak.',
                      ca: 'Dona d’alta i supervisa els col·legis que pertanyen a la teva institució.',
                      gl: 'Dá de alta e supervisa os colexios pertencentes á túa institución.',
                    })
                  : pick({
                      es: 'Alta y supervisión de los colegios pertenecientes a cada institución.',
                      eu: 'Erakunde bakoitzeko ikastetxeen alta eta ikuskapena.',
                      ca: "Alta i supervisió dels col·legis pertanyents a cada institució.",
                      gl: 'Alta e supervisión dos colexios pertencentes a cada institución.',
                    })}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isSuperAdminRole && (
                <button
                  type="button"
                  onClick={openNuevaInstitucionModal}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Landmark className="w-4 h-4" />
                  <span>
                    {pick({
                      es: '+ Añadir Institución',
                      eu: '+ Gehitu Erakundea',
                      ca: '+ Afegeix Institució',
                      gl: '+ Engadir Institución',
                    })}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openNuevoColegioModal()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {pick({
                    es: '+ Añadir Colegio',
                    eu: '+ Gehitu Ikastetxea',
                    ca: '+ Afegeix Col·legi',
                    gl: '+ Engadir Colexio',
                  })}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {colegiosFiltrados.length === 0 ? (
              <div className="col-span-full p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-500 text-xs font-bold">
                {pick({
                  es: 'No se encontraron colegios con la institución seleccionada.',
                  eu: 'Ez da ikastetxerik aurkitu hautatutako erakundearekin.',
                  ca: 'No s’han trobat col·legis amb la institució seleccionada.',
                  gl: 'Non se atoparon colexios coa institución seleccionada.',
                })}
              </div>
            ) : (
              colegiosFiltrados.map((col) => {
              const aulasCol = aulas.filter((au) => au.colegioId === col.id);
              const coordinadoresCol = coordinadoresList.filter((co) => co.colegioId === col.id);
              const modCfg = normalizeSchoolModuleAccess(col.accesoModulos);
              return (
                <div key={col.id} className="border border-slate-200 rounded-3xl p-5 bg-white shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2 py-0.5 rounded-md">
                        {pick({ es: 'Código:', eu: 'Kodea:', ca: 'Codi:', gl: 'Código:' })} {col.codigoCentro}
                      </span>
                      {col.redInstitucion && (
                        <span className="bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-black px-2 py-0.5 rounded-md">
                          🏛️ {col.redInstitucion}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {pick({
                          es: 'Centro Activo',
                          eu: 'Ikastetxe Aktiboa',
                          ca: 'Centre Actiu',
                          gl: 'Centro Activo',
                        })}
                      </span>
                      {esSuperAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditColegioModal(col)}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer transition-colors"
                            title={pick({
                              es: 'Editar centro',
                              eu: 'Editatu ikastetxea',
                              ca: 'Edita centre',
                              gl: 'Editar centro',
                            })}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingColegio(col)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer transition-colors"
                            title={pick({
                              es: 'Eliminar centro',
                              eu: 'Ezabatu ikastetxea',
                              ca: 'Elimina centre',
                              gl: 'Eliminar centro',
                            })}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-lg">{col.nombre}</h4>
                    <p className="text-xs text-slate-500">{col.localidad} {col.provincia ? `(${col.provincia})` : ''}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400 block text-[11px]">
                        {pick({ es: 'Aulas:', eu: 'Gelak:', ca: 'Aules:', gl: 'Aulas:' })}
                      </span>
                      <strong>
                        {aulasCol.length} {pick({ es: 'clases', eu: 'gela', ca: 'classes', gl: 'clases' })}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">
                        {pick({ es: 'Coordinación:', eu: 'Koordinazioa:', ca: 'Coordinació:', gl: 'Coordinación:' })}
                      </span>
                      <strong>
                        {coordinadoresCol.length > 0
                          ? `${coordinadoresCol[0].nombre} ${coordinadoresCol[0].apellidos || ''}`.trim()
                          : pick({ es: 'Sin asignar', eu: 'Esleitu gabe', ca: 'Sense assignar', gl: 'Sen asignar' })}
                      </strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-[11px] font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-xl border border-indigo-200">
                      {modCfg.accesoTodosModulos
                        ? pick({
                            es: 'Todos los módulos (8/8)',
                            eu: 'Modulu guztiak (8/8)',
                            ca: 'Tots els mòduls (8/8)',
                            gl: 'Todos os módulos (8/8)',
                          })
                        : `${modCfg.modulosHabilitados.length}/8 ${pick({ es: 'módulos', eu: 'modulu', ca: 'mòduls', gl: 'módulos' })}`}{' '}
                      · {modCfg.cursosHabilitados.length}/6 {pick({ es: 'cursos', eu: 'maila', ca: 'cursos', gl: 'cursos' })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusClassroomModulesId(null);
                        setActiveTab('modulos');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer flex items-center gap-1"
                    >
                      <Sliders className="w-3 h-3" />
                      <span>
                        {pick({
                          es: 'Configurar Módulos',
                          eu: 'Konfiguratu Moduluak',
                          ca: 'Configura Mòduls',
                          gl: 'Configurar Módulos',
                        })}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        </div>
      )}

      {/* PESTAÑA: ACCESO A MÓDULOS POR COLEGIO, CURSO Y CLASE */}
      {activeTab === 'modulos' && esProfesor && (
        <ModuleAccessControlPanel
          currentUser={currentUser}
          colegios={colegiosDisponibles}
          aulas={aulasFiltradas}
          focusClassroomId={focusClassroomModulesId}
          filteredSchoolId={
            (isSuperAdminRole || isResponsableRole) && filtroColegio !== 'todos'
              ? filtroColegio
              : undefined
          }
          filteredCourse={canFilterCurso && filtroCurso !== 'todos' ? filtroCurso : undefined}
          filteredClassroomId={filtroClase !== 'todas' ? filtroClase : undefined}
          onDataUpdated={() => {
            cargarDatos();
            onModuleAccessUpdated?.();
          }}
        />
      )}

      {/* PESTAÑA: CONTROL DE VISIBILIDAD Y PROGRAMACIÓN DE MISIONES */}
      {activeTab === 'misiones' && esProfesor && (
        <MissionAccessControlPanel
          currentUser={currentUser}
          initialCurso={filtroCurso !== 'todos' ? filtroCurso : cursoActual}
        />
      )}

      {/* PESTAÑA: CONTROL DE HORAS Y LÍMITES DE ACCESO */}
      {activeTab === 'horarios' && esProfesor && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-extrabold text-slate-900 font-['Fredoka']">
                  {pick({
                    es: 'Control de Horas y Límites de Acceso a los Juegos',
                    eu: 'Jokoetarako Ordutegien eta Sarbide-mugen Kontrola',
                    ca: "Control d'Hores i Límits d'Accés als Jocs",
                    gl: 'Control de Horas e Límites de Acceso aos Xogos',
                  })}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {pick({
                  es: 'Configura franjas horarias permitidas, días de la semana y límite diario de minutos por clase, colegio o red global.',
                  eu: 'Konfiguratu baimendutako ordutegi-tarteak, asteko egunak eta eguneko minutu-muga gelaka, ikastetxeka edo sare globalean.',
                  ca: 'Configura franges horàries permeses, dies de la setmana i límit diari de minuts per classe, col·legi o xarxa global.',
                  gl: 'Configura franxas horarias permitidas, días da semana e límite diario de minutos por clase, colexio ou rede global.',
                })}
              </p>
            </div>
          </div>

          <form onSubmit={handleGuardarReglaAcceso} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Ámbito de la Regla',
                    eu: 'Arauaren Eremua',
                    ca: 'Àmbit de la Regla',
                    gl: 'Ámbito da Regra',
                  })}
                </label>
                <select
                  value={ruleScopeTipo}
                  onChange={(e) => {
                    const val = e.target.value as 'global' | 'colegio' | 'aula';
                    setRuleScopeTipo(val);
                    if (val === 'global') setRuleScopeId('global');
                    else if (val === 'colegio') setRuleScopeId(colegiosDisponibles[0]?.id || currentUser.colegioId || '');
                    else setRuleScopeId(aulasFiltradas[0]?.id || '');
                  }}
                  className="w-full min-h-[42px] bg-white text-slate-900 rounded-xl px-3 py-2 text-xs font-semibold border border-slate-300"
                >
                  {(isSuperAdminRole || isResponsableRole) && (
                    <option value="global" className="bg-white text-slate-900">
                      {pick({
                        es: 'Toda la Red (Global)',
                        eu: 'Sare Osoa (Globala)',
                        ca: 'Tota la Xarxa (Global)',
                        gl: 'Toda a Rede (Global)',
                      })}
                    </option>
                  )}
                  {esCoordinador && (
                    <option value="colegio" className="bg-white text-slate-900">
                      {pick({
                        es: 'Colegio Concreto',
                        eu: 'Ikastetxe Zehatza',
                        ca: 'Col·legi Concret',
                        gl: 'Colexio Concreto',
                      })}
                    </option>
                  )}
                  <option value="aula" className="bg-white text-slate-900">
                    {pick({
                      es: 'Clase / Aula Concreta',
                      eu: 'Gela Zehatza',
                      ca: 'Classe / Aula Concreta',
                      gl: 'Clase / Aula Concreta',
                    })}
                  </option>
                </select>
              </div>

              {ruleScopeTipo !== 'global' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {ruleScopeTipo === 'colegio'
                      ? pick({
                          es: 'Seleccionar Colegio',
                          eu: 'Hautatu Ikastetxea',
                          ca: 'Selecciona Col·legi',
                          gl: 'Seleccionar Colexio',
                        })
                      : pick({
                          es: 'Seleccionar Clase / Aula',
                          eu: 'Hautatu Gela',
                          ca: 'Selecciona Classe / Aula',
                          gl: 'Seleccionar Clase / Aula',
                        })}
                  </label>
                  <select
                    value={ruleScopeId}
                    onChange={(e) => setRuleScopeId(e.target.value)}
                    className="w-full min-h-[42px] bg-white text-slate-900 rounded-xl px-3 py-2 text-xs font-semibold border border-slate-300"
                  >
                    {ruleScopeTipo === 'colegio'
                      ? colegiosDisponibles.map((c) => (
                          <option key={c.id} value={c.id} className="bg-white text-slate-900">
                            {c.nombre} ({c.localidad})
                          </option>
                        ))
                      : aulasFiltradas.map((a) => (
                          <option key={a.id} value={a.id} className="bg-white text-slate-900">
                            {a.nombre} · {formatCursoLabel(a.curso, locale)}
                          </option>
                        ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {pick({ es: 'Hora Inicio', eu: 'Hasiera Ordua', ca: "Hora d'Inici", gl: 'Hora Inicio' })}
                  </label>
                  <input
                    type="time"
                    value={ruleHoraInicio}
                    onChange={(e) => setRuleHoraInicio(e.target.value)}
                    className="w-full min-h-[42px] bg-white text-slate-900 rounded-xl px-2.5 py-2 text-xs font-semibold border border-slate-300 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {pick({ es: 'Hora Fin', eu: 'Amaiera Ordua', ca: 'Hora de Fi', gl: 'Hora Fin' })}
                  </label>
                  <input
                    type="time"
                    value={ruleHoraFin}
                    onChange={(e) => setRuleHoraFin(e.target.value)}
                    className="w-full min-h-[42px] bg-white text-slate-900 rounded-xl px-2.5 py-2 text-xs font-semibold border border-slate-300 tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Límite Diario (min/alumno)',
                    eu: 'Eguneko Muga (min/ikasle)',
                    ca: 'Límit Diari (min/alumne)',
                    gl: 'Límite Diario (min/alumno)',
                  })}
                </label>
                <input
                  type="number"
                  min={0}
                  max={480}
                  step={5}
                  value={ruleLimiteMin}
                  onChange={(e) => setRuleLimiteMin(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] bg-white text-slate-900 rounded-xl px-3 py-2 text-xs font-semibold border border-slate-300 tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
              <div>
                <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                  {pick({
                    es: 'Días Autorizados de Práctica',
                    eu: 'Praktikarako Baimendutako Egunak',
                    ca: 'Dies Autoritzats de Pràctica',
                    gl: 'Días Autorizados de Práctica',
                  })}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK_DAYS.map((d) => {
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
                        className={`min-w-[38px] min-h-[38px] px-2.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                          activo
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {d.short}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ruleHabilitado}
                    onChange={(e) => setRuleHabilitado(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                  <span>{pick({ es: 'Regla activa', eu: 'Arau aktiboa', ca: 'Regla activa', gl: 'Regra activa' })}</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ruleBloquear}
                    onChange={(e) => setRuleBloquear(e.target.checked)}
                    className="w-4 h-4 accent-rose-600 rounded"
                  />
                  <span>
                    {pick({
                      es: 'Bloquear juegos fuera de horario o límite',
                      eu: 'Blokeatu jokoak ordutegitik edo mugatik kanpo',
                      ca: 'Bloqueja jocs fora d’horari o límit',
                      gl: 'Bloquear xogos fóra de horario ou límite',
                    })}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={guardandoRegla}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap shadow-sm"
                >
                  {guardandoRegla
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({
                        es: 'Guardar Regla Horaria',
                        eu: 'Gorde Ordutegi Araua',
                        ca: 'Desa Regla Horària',
                        gl: 'Gardar Regra Horaria',
                      })}
                </button>
              </div>
            </div>

            {feedbackRegla && (
              <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{feedbackRegla}</span>
              </div>
            )}
          </form>

          {/* Tabla de Reglas Configuradas */}
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-700 font-bold uppercase tracking-wider">
                  <th className="p-3">{pick({ es: 'Ámbito / Destino', eu: 'Eremua / Helmuga', ca: 'Àmbit / Destí', gl: 'Ámbito / Destino' })}</th>
                  <th className="p-3">{pick({ es: 'Franja Horaria', eu: 'Ordutegi-tartea', ca: 'Franja Horària', gl: 'Franxa Horaria' })}</th>
                  <th className="p-3">{pick({ es: 'Días', eu: 'Egunak', ca: 'Dies', gl: 'Días' })}</th>
                  <th className="p-3 text-right">{pick({ es: 'Límite Diario', eu: 'Eguneko Muga', ca: 'Límit Diari', gl: 'Límite Diario' })}</th>
                  <th className="p-3">{pick({ es: 'Modo de Restricción', eu: 'Murrizketa Modua', ca: 'Mode de Restricció', gl: 'Modo de Restrición' })}</th>
                  <th className="p-3">{pick({ es: 'Estado', eu: 'Egoera', ca: 'Estat', gl: 'Estado' })}</th>
                  <th className="p-3 text-right">{pick({ es: 'Acciones', eu: 'Ekintzak', ca: 'Accions', gl: 'Accións' })}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {visibleAccessRules.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400 font-bold">
                      {pick({
                        es: 'Sin reglas horarias configuradas. Crea una arriba para controlar los horarios de acceso.',
                        eu: 'Ez dago ordutegi-araurik konfiguratuta. Sortu bat goian sarbide-ordutegiak kontrolatzeko.',
                        ca: "Sense regles horàries configurades. Crea'n una a dalt per controlar els horaris d'accés.",
                        gl: 'Sen regras horarias configuradas. Crea unha arriba para controlar os horarios de acceso.',
                      })}
                    </td>
                  </tr>
                ) : (
                  visibleAccessRules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-slate-900">{rule.scopeNombre}</div>
                        <div className="text-[10px] text-slate-500 uppercase">{rule.scopeTipo}</div>
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-800 tabular-nums">
                        {rule.horaInicio} – {rule.horaFin}
                      </td>
                      <td className="p-3 text-slate-700 font-semibold">
                        {rule.diasPermitidos
                          .map((d) => WEEK_DAYS.find((w) => w.id === d)?.short || d)
                          .join(' · ')}
                      </td>
                      <td className="p-3 text-right font-bold tabular-nums text-slate-800">
                        {rule.limiteDiarioMinutos > 0
                          ? `${rule.limiteDiarioMinutos} min`
                          : pick({ es: 'Sin límite', eu: 'Mugarik gabe', ca: 'Sense límit', gl: 'Sen límite' })}
                      </td>
                      <td className="p-3">
                        {rule.bloquearFueraHorario ? (
                          <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                            <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />{' '}
                            {pick({
                              es: 'Bloqueo estricto',
                              eu: 'Blokeo hertsia',
                              ca: 'Bloqueig estricte',
                              gl: 'Bloqueo estrito',
                            })}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-700 font-semibold bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                            {pick({
                              es: 'Solo registro y seguimiento',
                              eu: 'Erregistroa eta jarraipena soilik',
                              ca: 'Només registre i seguiment',
                              gl: 'Só rexistro e seguimento',
                            })}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => handleToggleReglaActiva(rule)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                            rule.habilitado
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                              : 'bg-slate-200 text-slate-700 border-slate-300'
                          }`}
                        >
                          {rule.habilitado
                            ? pick({ es: 'Activa', eu: 'Aktiboa', ca: 'Activa', gl: 'Activa' })
                            : pick({ es: 'Pausada', eu: 'Etenda', ca: 'Pausada', gl: 'Pausada' })}
                        </button>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleEliminarRegla(rule.id)}
                          title={pick({
                            es: 'Eliminar regla horaria',
                            eu: 'Ezabatu ordutegi-araua',
                            ca: 'Elimina regla horària',
                            gl: 'Eliminar regra horaria',
                          })}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 cursor-pointer transition-colors"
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
      )}

      {/* MODAL: CREAR ALUMNO */}
      {mostrarModalNuevoAlumno && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Crear Nuevo Usuario Alumno',
                eu: 'Sortu Ikasle Erabiltzaile Berria',
                ca: 'Crea Nou Usuari Alumne',
                gl: 'Crear Novo Usuario Alumno',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Registra un nuevo alumno para que pueda acceder a su diario y entrenar en los módulos.',
                eu: 'Erregistratu ikasle berri bat bere egunkarira sartu eta moduluetan entrenatu ahal izateko.',
                ca: 'Registra un nou alumne perquè pugui accedir al seu diari i entrenar als mòduls.',
                gl: 'Rexistra un novo alumno para que poida acceder ao seu diario e adestrar nos módulos.',
              })}
            </p>

            {createStudentError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createStudentError}</span>
              </div>
            )}

            <form onSubmit={handleCrearAlumno} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre:', eu: 'Izena:', ca: 'Nom:', gl: 'Nome:' })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={pick({ es: 'Ej. Daniel', eu: 'Adib. Ane', ca: 'Ex. Daniel', gl: 'Ex. Daniel' })}
                  value={nombreForm}
                  onChange={(e) => setNombreForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Apellidos:', eu: 'Abizenak:', ca: 'Cognoms:', gl: 'Apelidos:' })}
                </label>
                <input
                  type="text"
                  placeholder={pick({ es: 'Ej. Gómez Ruiz', eu: 'Adib. Etxebarria Agirre', ca: 'Ex. Gómez Ruiz', gl: 'Ex. Gómez Ruiz' })}
                  value={apellidosForm}
                  onChange={(e) => setApellidosForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Email Educativo / Institucional',
                    eu: 'Hezkuntza / Erakunde Helbide Elektronikoa',
                    ca: 'Correu Educatiu / Institucional',
                    gl: 'Correo Educativo / Institucional',
                  })}{' '}
                  <span className="text-rose-600">
                    {pick({
                      es: '* (Obligatorio para acceso Google/Microsoft)',
                      eu: '* (Derrigorrezkoa Google/Microsoft sarbiderako)',
                      ca: '* (Obligatori per a accés Google/Microsoft)',
                      gl: '* (Obrigatorio para acceso Google/Microsoft)',
                    })}
                  </span>:
                </label>
                <input
                  type="email"
                  required
                  placeholder="ej: daniel.gomez@alumno.ceipsanisidro.es"
                  value={emailForm}
                  onChange={(e) => setEmailForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    {pick({
                      es: 'PIN Copiloto de 4 Cifras',
                      eu: '4 Zifrako Kopilotu PINa',
                      ca: 'PIN Copilot de 4 Xifres',
                      gl: 'PIN Copiloto de 4 Cifras',
                    })}{' '}
                    <span className="text-rose-600">
                      {pick({ es: '* (Obligatorio)', eu: '* (Derrigorrezkoa)', ca: '* (Obligatori)', gl: '* (Obrigatorio)' })}
                    </span>:
                  </label>
                  <button
                    type="button"
                    onClick={() => setPinForm(String(Math.floor(1000 + Math.random() * 9000)))}
                    className="text-[11px] text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>
                      {pick({
                        es: '🎲 Generar otro PIN',
                        eu: '🎲 Sortu beste PIN bat',
                        ca: '🎲 Genera un altre PIN',
                        gl: '🎲 Xerar outro PIN',
                      })}
                    </span>
                  </button>
                </div>
                <div className="relative">
                  <Key className="w-4 h-4 text-purple-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    maxLength={4}
                    pattern="[0-9]{4}"
                    placeholder="4812"
                    value={pinForm}
                    onChange={(e) => setPinForm(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono font-black text-purple-950 placeholder:text-purple-400 bg-purple-50 rounded-xl border border-purple-200 tracking-widest text-center focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  {pick({
                    es: 'Este código permite que sus compañeros lo elijan como Copiloto sin requerir iniciar sesión con su correo.',
                    eu: 'Kode honek bere ikaskideek Kopilotu gisa hautatzea ahalbidetzen du, posta elektronikoarekin saioa hasi beharrik gabe.',
                    ca: 'Aquest codi permet que els seus companys l’escullin com a Copilot sense haver d’iniciar sessió amb el seu correu.',
                    gl: 'Este código permite que os seus compañeiros o elixan como Copiloto sen ter que iniciar sesión co seu correo.',
                  })}
                </p>
              </div>

              {canFilterColegio && colegiosDisponibles.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Centro Escolar:', eu: 'Ikastetxea:', ca: 'Centre Escolar:', gl: 'Centro Escolar:' })}
                  </label>
                  <select
                    value={colegioIdForm}
                    onChange={(e) => {
                      const nextSchoolId = e.target.value;
                      setColegioIdForm(nextSchoolId);
                      const firstClassroom = aulasDelColegioBase.find((au) => au.colegioId === nextSchoolId);
                      setAulaIdForm(firstClassroom ? firstClassroom.id : '');
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    {colegiosDisponibles.map((col) => (
                      <option key={col.id} value={col.id} className="text-slate-900 bg-white">
                        {col.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Curso:', eu: 'Maila:', ca: 'Curs:', gl: 'Curso:' })}
                </label>
                <select
                  value={cursoForm}
                  onChange={(e) => setCursoForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  {ALL_CURSOS_PRIMARIA.map((cur) => (
                    <option key={cur} value={cur} className="text-slate-900 bg-white">
                      {formatCursoLabel(cur, locale)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Aula Asignada:', eu: 'Esleitutako Gela:', ca: 'Aula Assignada:', gl: 'Aula Asignada:' })}
                </label>
                <select
                  value={aulaIdForm}
                  disabled={isProfesorRole}
                  onChange={(e) => setAulaIdForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-700"
                >
                  {!isProfesorRole && (
                    <option value="" className="text-slate-900 bg-white">
                      {pick({
                        es: 'Sin aula asignada (en bolsa)',
                        eu: 'Gela esleitu gabe (poltsan)',
                        ca: 'Sense aula assignada (en borsa)',
                        gl: 'Sen aula asignada (en bolsa)',
                      })}
                    </option>
                  )}
                  {aulasDelColegioBase
                    .filter((au) => {
                      if (isProfesorRole) {
                        return au.id === currentUser.aulaId || au.profesorId === currentUser.id;
                      }
                      if (colegioIdForm && au.colegioId && au.colegioId !== colegioIdForm) {
                        return false;
                      }
                      return true;
                    })
                    .map((au) => (
                      <option key={au.id} value={au.id} className="text-slate-900 bg-white">
                        {au.nombre} ({formatCursoLabel(au.curso, locale)})
                      </option>
                    ))}
                </select>
                {isProfesorRole && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    {pick({
                      es: 'Como docente, el alumno será matriculado directamente en tu clase asignada.',
                      eu: 'Irakasle gisa, ikaslea zuzenean esleitutako zure gelan matrikulatuko da.',
                      ca: "Com a docent, l'alumne serà matriculat directament a la teva classe assignada.",
                      gl: 'Como docente, o alumno será matriculado directamente na túa clase asignada.',
                    })}
                  </p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCreateStudentError(null);
                    setMostrarModalNuevoAlumno(false);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 text-white font-bold px-4 py-2 text-xs rounded-xl hover:bg-emerald-700 shadow-sm cursor-pointer"
                >
                  {pick({ es: 'Crear Alumno', eu: 'Sortu Ikaslea', ca: 'Crea Alumne', gl: 'Crear Alumno' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREAR PROFESOR */}
      {mostrarModalNuevoProfesor && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Dar de Alta a un Docente',
                eu: 'Eman Alta Irakasle Bati',
                ca: "Dona d'Alta un Docent",
                gl: 'Dar de Alta a un Docente',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Crea una cuenta de profesor para acceder al cuaderno semafórico de evaluación.',
                eu: 'Sortu irakasle-kontu bat ebaluazio-koaderno semaforikora sartzeko.',
                ca: "Crea un compte de professor per accedir al quadern semafòric d'avaluació.",
                gl: 'Crea unha conta de profesor para acceder ao caderno semafórico de avaliación.',
              })}
            </p>

            {createTeacherError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createTeacherError}</span>
              </div>
            )}

            <form onSubmit={handleCrearProfesor} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre:', eu: 'Izena:', ca: 'Nom:', gl: 'Nome:' })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={pick({ es: 'Ej. Laura', eu: 'Adib. Laura', ca: 'Ex. Laura', gl: 'Ex. Laura' })}
                  value={nombreForm}
                  onChange={(e) => setNombreForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Apellidos:', eu: 'Abizenak:', ca: 'Cognoms:', gl: 'Apelidos:' })}
                </label>
                <input
                  type="text"
                  placeholder={pick({ es: 'Ej. Morales Ortega', eu: 'Adib. Morales Ortega', ca: 'Ex. Morales Ortega', gl: 'Ex. Morales Ortega' })}
                  value={apellidosForm}
                  onChange={(e) => setApellidosForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Email institucional',
                    eu: 'Erakundearen emaila',
                    ca: 'Email institucional',
                    gl: 'Email institucional',
                  })}{' '}
                  <span className="text-rose-600">
                    {pick({
                      es: '* (Obligatorio para acceso Google/Microsoft)',
                      eu: '* (Derrigorrezkoa Google/Microsoft sarbiderako)',
                      ca: '* (Obligatori per a accés Google/Microsoft)',
                      gl: '* (Obrigatorio para acceso Google/Microsoft)',
                    })}
                  </span>:
                </label>
                <input
                  type="email"
                  required
                  placeholder="laura.morales@ceipsanisidro.es"
                  value={emailForm}
                  onChange={(e) => setEmailForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Rol de la cuenta:', eu: 'Kontuaren rola:', ca: 'Rol del compte:', gl: 'Rol da conta:' })}
                </label>
                <select
                  value={isSuperAdminRole ? createUserRole : 'profesor'}
                  disabled={!isSuperAdminRole}
                  onChange={(e) => {
                    const nextRol = e.target.value as RolUsuario;
                    setCreateUserRole(nextRol);
                    if (nextRol === 'superadmin' || nextRol === 'super_admin') {
                      if (filtroColegio === 'todos') setColegioIdForm('');
                    } else if (!colegioIdForm) {
                      setColegioIdForm(currentUser.colegioId || colegiosDisponibles[0]?.id || 'col_1');
                    }
                  }}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-600"
                >
                  <option value="profesor" className="text-slate-900 bg-white">
                    👨‍🏫 {pick({ es: 'Docente', eu: 'Irakaslea', ca: 'Docent', gl: 'Docente' })}
                  </option>
                  {isSuperAdminRole && (
                    <>
                      <option value="translator" className="text-slate-900 bg-white">
                        🌐 {pick({ es: 'Traductor', eu: 'Itzultzailea', ca: 'Traductor', gl: 'Tradutor' })}
                      </option>
                      <option value="coordinador_etapa" className="text-slate-900 bg-white">
                        🏫 {pick({ es: 'Coordinador de Etapa', eu: 'Etapako Koordinatzailea', ca: "Coordinador d'Etapa", gl: 'Coordinador de Etapa' })}
                      </option>
                      <option value="responsable_institucion" className="text-slate-900 bg-white">
                        🏛️ {pick({ es: 'Responsable de Institución', eu: 'Erakundeko Arduraduna', ca: "Responsable d'Institució", gl: 'Responsable de Institución' })}
                      </option>
                      <option value="superadmin" className="text-slate-900 bg-white">
                        ⚡ SuperAdmin
                      </option>
                    </>
                  )}
                </select>
              </div>

              {isSuperAdminRole && (createUserRole === 'superadmin' || createUserRole === 'super_admin') && (
                <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-3 py-2 text-[11px] font-bold text-amber-950">
                  ⚡ {pick({
                    es: 'Esta cuenta tendrá privilegios completos de SuperAdmin sobre todos los centros y usuarios.',
                    eu: 'Kontu honek SuperAdmin baimen osoak izango ditu ikastetxe eta erabiltzaile guztien gainean.',
                    ca: 'Aquest compte tindrà privilegis complets de SuperAdmin sobre tots els centres i usuaris.',
                    gl: 'Esta conta terá privilexios completos de SuperAdmin sobre todos os centros e usuarios.',
                  })}
                </div>
              )}

              {isSuperAdminRole && createUserRole === 'translator' && (
                <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-3 space-y-2">
                  <label className="block text-xs font-bold text-teal-950">
                    {pick({
                      es: 'Idiomas asignados al traductor:',
                      eu: 'Itzultzaileari esleitutako hizkuntzak:',
                      ca: 'Idiomes assignats al traductor:',
                      gl: 'Idiomas asignados ao tradutor:',
                    })}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['es', 'ca', 'eu', 'gl'] as SupportedLang[]).map((langCode) => {
                      const checked = createAssignedLanguages.includes(langCode);
                      return (
                        <label
                          key={langCode}
                          className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                            checked
                              ? 'bg-white border-teal-500 text-teal-950 shadow-2xs'
                              : 'bg-white/60 border-slate-200 text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setCreateAssignedLanguages((prev) =>
                                e.target.checked
                                  ? Array.from(new Set([...prev, langCode]))
                                  : prev.filter((item) => item !== langCode)
                              );
                            }}
                            className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                          />
                          <span className="uppercase">{langCode}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {createUserRole !== 'translator' && canFilterColegio && colegiosDisponibles.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Centro Escolar:', eu: 'Ikastetxea:', ca: 'Centre Escolar:', gl: 'Centro Escolar:' })}
                  </label>
                  <select
                    value={colegioIdForm}
                    onChange={(e) => setColegioIdForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900"
                  >
                    {(createUserRole === 'superadmin' || createUserRole === 'super_admin') && (
                      <option value="" className="text-slate-900 bg-white">
                        🌐 {pick({ es: 'Global (todos los centros)', eu: 'Globala (ikastetxe guztiak)', ca: 'Global (tots els centres)', gl: 'Global (todos os centros)' })}
                      </option>
                    )}
                    {colegiosDisponibles.map((col) => (
                      <option key={col.id} value={col.id} className="text-slate-900 bg-white">
                        {col.nombre} ({col.localidad})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={savingTeacherCreate}
                  onClick={() => {
                    setCreateTeacherError(null);
                    setMostrarModalNuevoProfesor(false);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingTeacherCreate}
                  className="bg-indigo-600 text-white font-bold px-4 py-2 text-xs rounded-xl hover:bg-indigo-700 disabled:opacity-50 shadow-sm cursor-pointer"
                >
                  {savingTeacherCreate
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : createUserRole === 'superadmin' || createUserRole === 'super_admin'
                    ? pick({ es: 'Guardar SuperAdmin', eu: 'Gorde SuperAdmin', ca: 'Desa SuperAdmin', gl: 'Gardar SuperAdmin' })
                    : createUserRole === 'translator'
                    ? pick({ es: 'Guardar Traductor', eu: 'Gorde Itzultzailea', ca: 'Desa Traductor', gl: 'Gardar Tradutor' })
                    : pick({ es: 'Guardar Docente', eu: 'Gorde Irakaslea', ca: 'Desa Docent', gl: 'Gardar Docente' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREAR AULA */}
      {mostrarModalNuevaAula && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Crear Nueva Aula / Clase',
                eu: 'Sortu Gela Berria',
                ca: 'Crea Nova Aula / Classe',
                gl: 'Crear Nova Aula / Clase',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Configura un nuevo grupo de Primaria en el centro.',
                eu: 'Konfiguratu Lehen Hezkuntzako talde berri bat ikastetxean.',
                ca: 'Configura un nou grup de Primària al centre.',
                gl: 'Configura un novo grupo de Primaria no centro.',
              })}
            </p>

            <form onSubmit={handleCrearAula} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre del Aula:', eu: 'Gelaren Izena:', ca: "Nom de l'Aula:", gl: 'Nome da Aula:' })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={pick({ es: 'Ej. 2º Primaria B', eu: 'Adib. LH 2 B', ca: 'Ex. 2n Primària B', gl: 'Ex. 2º Primaria B' })}
                  value={nombreAulaForm}
                  onChange={(e) => setNombreAulaForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Curso:', eu: 'Maila:', ca: 'Curs:', gl: 'Curso:' })}
                  </label>
                  <select
                    value={cursoAulaForm}
                    onChange={(e) => setCursoAulaForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900"
                  >
                    {ALL_CURSOS_PRIMARIA.map((cur) => (
                      <option key={cur} value={cur} className="text-slate-900 bg-white">
                        {formatCursoLabel(cur, locale)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Letra / Grupo:', eu: 'Letra / Taldea:', ca: 'Lletra / Grup:', gl: 'Letra / Grupo:' })}
                  </label>
                  <input
                    type="text"
                    value={letraAulaForm}
                    onChange={(e) => setLetraAulaForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Tutor Asignado:', eu: 'Esleitutako Tutorea:', ca: 'Tutor Assignat:', gl: 'Titor Asignado:' })}
                </label>
                <select
                  value={profesorIdAulaForm}
                  onChange={(e) => setProfesorIdAulaForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900"
                >
                  <option value="" className="text-slate-900 bg-white">
                    {pick({
                      es: 'Seleccionar profesor...',
                      eu: 'Hautatu irakaslea...',
                      ca: 'Selecciona professor...',
                      gl: 'Seleccionar profesor...',
                    })}
                  </option>
                  {tutorProfesoresList.map((pr) => (
                    <option key={pr.id} value={pr.id} className="text-slate-900 bg-white">
                      {pr.nombre} {pr.apellidos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMostrarModalNuevaAula(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 text-white font-bold px-4 py-2 text-xs rounded-xl hover:bg-indigo-700 shadow-sm"
                >
                  {pick({ es: 'Crear Aula', eu: 'Sortu Gela', ca: 'Crea Aula', gl: 'Crear Aula' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREAR COLEGIO */}
      {mostrarModalNuevoColegio && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Dar de Alta un Colegio',
                eu: 'Eman Alta Ikastetxe Bati',
                ca: "Dona d'Alta un Col·legi",
                gl: 'Dar de Alta un Colexio',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Incorpora un centro escolar a la plataforma institucional.',
                eu: 'Sartu ikastetxe bat plataforma instituzionalean.',
                ca: 'Incorpora un centre escolar a la plataforma institucional.',
                gl: 'Incorpora un centro escolar á plataforma institucional.',
              })}
            </p>

            {createSchoolError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createSchoolError}</span>
              </div>
            )}

            <form onSubmit={handleCrearColegio} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre del Centro:', eu: 'Ikastetxearen Izena:', ca: 'Nom del Centre:', gl: 'Nome do Centro:' })}
                </label>
                <input
                  type="text"
                  required
                  placeholder={pick({ es: 'Ej. CEIP Antonio Machado', eu: 'Adib. San Isidro HLHI', ca: 'Ex. CEIP Antonio Machado', gl: 'Ex. CEIP Antonio Machado' })}
                  value={nombreColegioForm}
                  onChange={(e) => setNombreColegioForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Localidad / Ciudad:', eu: 'Herria / Hiria:', ca: 'Localitat / Ciutat:', gl: 'Localidade / Cidade:' })}
                  </label>
                  <input
                    type="text"
                    placeholder={pick({ es: 'Ej. Valencia', eu: 'Adib. Bilbo', ca: 'Ex. València', gl: 'Ex. Santiago' })}
                    value={localidadColegioForm}
                    onChange={(e) => setLocalidadColegioForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Provincia:', eu: 'Probintzia:', ca: 'Província:', gl: 'Provincia:' })}
                  </label>
                  <input
                    type="text"
                    placeholder={pick({ es: 'Ej. Bizkaia', eu: 'Adib. Bizkaia', ca: 'Ex. Barcelona', gl: 'Ex. A Coruña' })}
                    value={provinciaColegioForm}
                    onChange={(e) => setProvinciaColegioForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Código de Centro:', eu: 'Ikastetxe Kodea:', ca: 'Codi de Centre:', gl: 'Código de Centro:' })}
                </label>
                <input
                  type="text"
                  placeholder="Ej. 46012345"
                  value={codigoCentroForm}
                  onChange={(e) => setCodigoCentroForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {isResponsableRole && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-bold text-amber-900">
                  {pick({ es: 'Institución asignada:', eu: 'Esleitutako erakundea:', ca: 'Institució assignada:', gl: 'Institución asignada:' })}{' '}
                  <span className="font-black">
                    {responsableInstituciones[0]?.nombre ||
                      colegiosDisponibles[0]?.redInstitucion ||
                      'Sector Bilbao'}
                  </span>
                </div>
              )}

              {isSuperAdminRole && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Institución / Red:', eu: 'Erakundea / Sarea:', ca: 'Institució / Xarxa:', gl: 'Institución / Rede:' })}
                  </label>
                  <select
                    value={redInstitucionForm}
                    onChange={(e) => setRedInstitucionForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900"
                  >
                    {institucionesDisponibles.map((inst) => (
                      <option key={inst} value={inst} className="text-slate-900 bg-white">
                        {inst}
                      </option>
                    ))}
                    <option value="__NUEVA__" className="text-slate-900 bg-white">
                      {pick({
                        es: '+ Añadir nueva institución...',
                        eu: '+ Gehitu erakunde berria...',
                        ca: '+ Afegeix nova institució...',
                        gl: '+ Engadir nova institución...',
                      })}
                    </option>
                  </select>
                </div>
              )}

              {isSuperAdminRole && redInstitucionForm === '__NUEVA__' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({
                      es: 'Nombre de la Nueva Institución:',
                      eu: 'Erakunde Berriaren Izena:',
                      ca: 'Nom de la Nova Institució:',
                      gl: 'Nome da Nova Institución:',
                    })}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={pick({ es: 'Ej. Sector Cataluña / Red Norte', eu: 'Adib. Iparraldeko Sarea', ca: 'Ex. Sector Catalunya / Xarxa Nord', gl: 'Ex. Sector Galicia / Rede Norte' })}
                    value={nuevaInstitucionForm}
                    onChange={(e) => setNuevaInstitucionForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={creatingSchool}
                  onClick={() => {
                    setCreateSchoolError(null);
                    setMostrarModalNuevoColegio(false);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={creatingSchool}
                  className="bg-indigo-600 text-white font-bold px-4 py-2 text-xs rounded-xl hover:bg-indigo-700 disabled:opacity-50 shadow-sm cursor-pointer"
                >
                  {creatingSchool
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({ es: 'Guardar Centro', eu: 'Gorde Ikastetxea', ca: 'Desa Centre', gl: 'Gardar Centro' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREAR / EDITAR INSTITUCIÓN (SUPER ADMIN) */}
      {(mostrarModalNuevaInstitucion || editingInstitution) && isSuperAdminRole && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {editingInstitution
                    ? pick({ es: 'Editar Institución', eu: 'Editatu Erakundea', ca: 'Edita Institució', gl: 'Editar Institución' })
                    : pick({ es: 'Dar de Alta una Institución', eu: 'Eman Alta Erakunde Bati', ca: "Dona d'Alta una Institució", gl: 'Dar de Alta unha Institución' })}
                </h3>
                <p className="text-xs text-slate-600">
                  {editingInstitution
                    ? pick({
                        es: 'Actualiza los datos de la red educativa y su responsable.',
                        eu: 'Eguneratu hezkuntza-sarearen eta arduradunaren datuak.',
                        ca: 'Actualitza les dades de la xarxa educativa i el seu responsable.',
                        gl: 'Actualiza os datos da rede educativa e do seu responsable.',
                      })
                    : pick({
                        es: 'Crea una nueva red educativa o institución para agrupar colegios.',
                        eu: 'Sortu hezkuntza-sare edo erakunde berri bat ikastetxeak biltzeko.',
                        ca: 'Crea una nova xarxa educativa o institució per agrupar col·legis.',
                        gl: 'Crea unha nova rede educativa ou institución para agrupar colexios.',
                      })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMostrarModalNuevaInstitucion(false);
                  setEditingInstitution(null);
                  setInstitutionFormError(null);
                }}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {institutionFormError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{institutionFormError}</span>
              </div>
            )}

            <form onSubmit={handleGuardarInstitucion} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Nombre de la Institución / Red:',
                    eu: 'Erakundearen / Sarearen Izena:',
                    ca: 'Nom de la Institució / Xarxa:',
                    gl: 'Nome da Institución / Rede:',
                  })}
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Sector Cataluña / Red La Salle Sur"
                  value={nombreInstitucionForm}
                  onChange={(e) => setNombreInstitucionForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Código:', eu: 'Kodea:', ca: 'Codi:', gl: 'Código:' })}
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. SEC-CAT"
                    value={codigoInstitucionForm}
                    onChange={(e) => setCodigoInstitucionForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Localidad / Sede:', eu: 'Herria / Egoitza:', ca: 'Localitat / Seu:', gl: 'Localidade / Sede:' })}
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Barcelona"
                    value={localidadInstitucionForm}
                    onChange={(e) => setLocalidadInstitucionForm(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Responsable Institucional asignado (opcional):',
                    eu: 'Esleitutako Erakunde Arduraduna (hautazkoa):',
                    ca: 'Responsable Institucional assignat (opcional):',
                    gl: 'Responsable Institucional asignado (opcional):',
                  })}
                </label>
                <select
                  value={responsableInstitucionForm}
                  onChange={(e) => setResponsableInstitucionForm(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900"
                >
                  <option value="" className="text-slate-900 bg-white">
                    {pick({ es: 'Sin asignar por ahora', eu: 'Oraingoz esleitu gabe', ca: 'Sense assignar ara com ara', gl: 'Sen asignar polo de agora' })}
                  </option>
                  {responsablesList.map((r) => (
                    <option key={r.id} value={r.id} className="text-slate-900 bg-white">
                      {r.nombre} {r.apellidos || ''} ({r.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={savingInstitution}
                  onClick={() => {
                    setMostrarModalNuevaInstitucion(false);
                    setEditingInstitution(null);
                    setInstitutionFormError(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingInstitution}
                  className="bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-black px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {savingInstitution
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : editingInstitution
                    ? pick({ es: 'Guardar Cambios', eu: 'Gorde Aldaketak', ca: 'Desa Canvis', gl: 'Gardar Cambios' })
                    : pick({ es: 'Crear Institución', eu: 'Sortu Erakundea', ca: 'Crea Institució', gl: 'Crear Institución' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Calibración DUA y Zona de Desarrollo Próximo (ZPD) */}
      <StudentDuaSettingsModal
        isOpen={Boolean(selectedStudentForDua)}
        student={selectedStudentForDua}
        onClose={() => setSelectedStudentForDua(null)}
        onSaveAdaptation={handleSaveAdaptation}
      />

      {/* Modal de Subida Masiva CSV con Plantillas por Rol */}
      <BulkUserUploadModal
        isOpen={mostrarModalBulkUpload}
        onClose={() => setMostrarModalBulkUpload(false)}
        currentUser={currentUser}
        cursoActual={cursoActual}
        colegios={colegiosDisponibles}
        aulas={isProfesorRole || isDirectorRole ? aulasDisponibles : aulas}
        onImportSuccess={() => {
          cargarDatos();
          onUsersUpdated?.();
        }}
      />
      {/* Modal de Tarjetas de Acceso y PINs de Copiloto para Alumnos */}
      {mostrarModalTarjetasPins && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 shrink-0 no-print">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-xl shadow-xs shrink-0">
                  🏷️
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 font-['Fredoka']">
                    {pick({
                      es: 'Carnets de Acceso y PINs de Copiloto del Aula',
                      eu: 'Gelako Sarbide-txartelak eta Kopilotu PINak',
                      ca: "Carnets d'Accés i PINs de Copilot de l'Aula",
                      gl: 'Carnés de Acceso e PINs de Copiloto da Aula',
                    })}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {pick({
                      es: 'Tarjetas individuales de 4 cifras para imprimir, recortar y entregar personalmente a cada alumno.',
                      eu: '4 zifrako banakako txartelak inprimatzeko, mozteko eta ikasle bakoitzari eskura emateko.',
                      ca: 'Targetes individuals de 4 xifres per imprimir, retallar i lliurar personalment a cada alumne.',
                      gl: 'Tarxetas individuais de 4 cifras para imprimir, recortar e entregar persoalmente a cada alumno.',
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap self-end sm:self-auto">
                <button
                  type="button"
                  disabled={alumnosList.length === 0 || loadingStudentPins}
                  onClick={handleDescargarTarjetasPins}
                  className="bg-amber-400 hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  title={pick({
                    es: 'Descargar hoja imprimible offline para abrir o guardar en PDF',
                    eu: 'Deskargatu lineaz kanpo inprimatzeko orria PDFan ireki edo gordetzeko',
                    ca: 'Descarrega full imprimible fora de línia per obrir o desar en PDF',
                    gl: 'Descargar folla imprimible sen conexión para abrir ou gardar en PDF',
                  })}
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {pick({
                      es: 'Descargar HTML / PDF',
                      eu: 'Deskargatu HTML / PDF',
                      ca: 'Descarrega HTML / PDF',
                      gl: 'Descargar HTML / PDF',
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={alumnosList.length === 0 || loadingStudentPins}
                  onClick={handleImprimirTarjetasPins}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>
                    {loadingStudentPins
                      ? pick({ es: 'Cargando PINs...', eu: 'PINak kargatzen...', ca: 'Carregant PINs...', gl: 'Cargando PINs...' })
                      : pick({ es: 'Imprimir Tarjetas', eu: 'Inprimatu Txartelak', ca: 'Imprimeix Targetes', gl: 'Imprimir Tarxetas' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setMostrarModalTarjetasPins(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {alumnosList.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-slate-500 text-xs font-bold space-y-2">
                  <p>
                    {pick({
                      es: 'No hay alumnos cargados para generar tarjetas.',
                      eu: 'Ez dago ikaslerik kargatuta txartelak sortzeko.',
                      ca: 'No hi ha alumnes carregats per generar targetes.',
                      gl: 'Non hai alumnos cargados para xerar tarxetas.',
                    })}
                  </p>
                  <p className="font-medium text-slate-400">
                    {pick({
                      es: 'Selecciona primero un colegio y curso o una clase concreta en los filtros superiores.',
                      eu: 'Hautatu lehenik ikastetxe eta maila bat edo gela zehatz bat goiko iragazkietan.',
                      ca: 'Selecciona primer un col·legi i curs o una classe concreta als filtres superiors.',
                      gl: 'Selecciona primeiro un colexio e curso ou unha clase concreta nos filtros superiores.',
                    })}
                  </p>
                </div>
              ) : (
                <div ref={printPinCardsRef} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-purple-200 pb-2.5 px-1">
                    <div>
                      <h4 className="text-base font-black text-slate-900 font-['Fredoka']">
                        {pick({
                          es: 'Tarjetas de Acceso Copiloto • Oculux',
                          eu: 'Kopilotu Sarbide-txartelak • Oculux',
                          ca: "Targetes d'Accés Copilot • Oculux",
                          gl: 'Tarxetas de Acceso Copiloto • Oculux',
                        })}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {filtroClase !== 'todas'
                          ? aulas.find((au) => au.id === filtroClase)?.nombre ||
                            pick({ es: 'Clase seleccionada', eu: 'Hautatutako gela', ca: 'Classe seleccionada', gl: 'Clase seleccionada' })
                          : filtroCurso !== 'todos'
                          ? formatCursoLabel(filtroCurso, locale)
                          : pick({ es: 'Listado de aula', eu: 'Gelako zerrenda', ca: "Llistat d'aula", gl: 'Listado de aula' })}{' '}
                        • {alumnosList.length}{' '}
                        {alumnosList.length === 1
                          ? pick({ es: 'tarjeta', eu: 'txartel', ca: 'targeta', gl: 'tarxeta' })
                          : pick({ es: 'tarjetas', eu: 'txartel', ca: 'targetes', gl: 'tarxetas' })}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-lg">
                      {pick({
                        es: '✂️ Recortar por la línea discontinua',
                        eu: '✂️ Moztu lerro etenetik',
                        ca: '✂️ Retalla per la línia discontínua',
                        gl: '✂️ Recortar pola liña descontinua',
                      })}
                    </span>
                  </div>

                  <div className="pin-cards-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 p-1">
                    {alumnosList.map((alum) => {
                      const aulaObj = aulas.find((au) => au.id === alum.aulaId);
                      return (
                        <div
                          key={alum.id}
                          className="pin-card print-avoid-break border-2 border-dashed border-purple-300 rounded-2xl p-4 bg-gradient-to-br from-purple-50/50 to-indigo-50/30 text-slate-900 flex flex-col justify-between space-y-3 shadow-2xs hover:shadow-xs transition-shadow relative overflow-hidden"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white font-black flex items-center justify-center text-sm shadow-xs shrink-0">
                                {alum.nombre.charAt(0)}
                              </div>
                              <div>
                                <h4 className="font-black text-slate-900 text-sm font-['Fredoka'] leading-tight">
                                  {alum.nombre} {alum.apellidos}
                                </h4>
                                <span className="text-[10px] font-bold text-purple-700 block">
                                  {aulaObj ? aulaObj.nombre : formatCursoLabel(alum.curso || '2º Primaria', locale)}
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 shrink-0">
                              {pick({ es: 'Copiloto', eu: 'Kopilotu', ca: 'Copilot', gl: 'Copiloto' })}
                            </span>
                          </div>

                          <div className="bg-white rounded-xl p-2.5 border border-purple-200 text-center shadow-inner">
                            <span className="text-[10px] font-black uppercase text-purple-600 block tracking-wider">
                              {pick({
                                es: 'PIN de 4 Cifras',
                                eu: '4 Zifrako PINa',
                                ca: 'PIN de 4 Xifres',
                                gl: 'PIN de 4 Cifras',
                              })}
                            </span>
                            <div className="text-2xl font-black font-mono tracking-widest text-indigo-950 mt-0.5">
                              {getStudentPin(alum, regeneratedPins)}
                            </div>
                          </div>

                          {onImpersonateUser && isImmediateInferiorUser(currentUser, alum) && (
                            <button
                              type="button"
                              onClick={() => {
                                setMostrarModalTarjetasPins(false);
                                onImpersonateUser(alum);
                              }}
                              className="no-print w-full py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-2xs"
                              title={pick({
                                es: `Entrar como el alumno ${alum.nombre}`,
                                eu: `Sartu ${alum.nombre} ikasle gisa`,
                                ca: `Entra com a l'alumne ${alum.nombre}`,
                                gl: `Entrar como o alumno ${alum.nombre}`,
                              })}
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>
                                {pick({
                                  es: 'Entrar como alumno',
                                  eu: 'Sartu ikasle gisa',
                                  ca: 'Entra com a alumne',
                                  gl: 'Entrar como alumno',
                                })}
                              </span>
                            </button>
                          )}

                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-purple-100">
                            <span className="truncate max-w-[140px]">{alum.email}</span>
                            <button
                              type="button"
                              onClick={() => handleRegenerarPin(alum.id)}
                              className="no-print text-purple-600 hover:text-purple-800 font-bold underline flex items-center gap-0.5 cursor-pointer"
                              title={pick({ es: 'Cambiar PIN', eu: 'Aldatu PINa', ca: 'Canvia PIN', gl: 'Cambiar PIN' })}
                            >
                              <RefreshCw className="w-2.5 h-2.5" />
                              <span>{pick({ es: 'Nuevo', eu: 'Berria', ca: 'Nou', gl: 'Novo' })}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="print-avoid-break pt-2 border-t text-center text-xs text-slate-500 font-medium">
                    🔒 <strong>{pick({ es: 'Importante:', eu: 'Garrantzitsua:', ca: 'Important:', gl: 'Importante:' })}</strong>{' '}
                    {pick({
                      es: 'El PIN de 4 cifras de cada alumno es personal e intransferible. En las sesiones de Co-piloto, cada alumno debe teclear personalmente su código sin compartirlo ni decírselo a otros compañeros.',
                      eu: 'Ikasle bakoitzaren 4 zifrako PINa pertsonala eta besterenezina da. Kopilotu saioetan, ikasle bakoitzak bere kodea idatzi behar du, beste ikaskideekin partekatu gabe.',
                      ca: 'El PIN de 4 xifres de cada alumne és personal i intransferible. A les sessions de Copilot, cada alumne ha de teclejar personalment el seu codi sense compartir-lo amb altres companys.',
                      gl: 'O PIN de 4 cifras de cada alumno é persoal e intransferible. Nas sesións de Copiloto, cada alumno debe teclear persoalmente o seu código sen compartilo con outros compañeiros.',
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ASIGNAR PROFESOR TUTOR A AULA */}
      {mostrarModalAsignarProfesor && aulaParaAsignarProfesor && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Asignar Profesor Tutor',
                eu: 'Esleitu Irakasle Tutorea',
                ca: 'Assigna Professor Tutor',
                gl: 'Asignar Profesor Titor',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Selecciona el profesor que será tutor de',
                eu: 'Hautatu gela honetako tutore izango den irakaslea:',
                ca: 'Selecciona el professor que serà tutor de',
                gl: 'Selecciona o profesor que será titor de',
              })}{' '}
              <strong>{aulaParaAsignarProfesor.nombre}</strong> ({formatCursoLabel(aulaParaAsignarProfesor.curso, locale)}).
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Profesor / Docente:', eu: 'Irakaslea:', ca: 'Professor / Docent:', gl: 'Profesor / Docente:' })}
                </label>
                <select
                  value={profesorSeleccionadoId}
                  onChange={(e) => setProfesorSeleccionadoId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900"
                >
                  <option value="" className="text-slate-900 bg-white">
                    {pick({
                      es: '-- Seleccionar Profesor --',
                      eu: '-- Hautatu Irakaslea --',
                      ca: '-- Selecciona Professor --',
                      gl: '-- Seleccionar Profesor --',
                    })}
                  </option>
                  {tutorProfesoresList.map((p) => (
                    <option key={p.id} value={p.id} className="text-slate-900 bg-white">
                      {p.nombre} {p.apellidos || ''} ({p.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setMostrarModalAsignarProfesor(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="button"
                  disabled={!profesorSeleccionadoId}
                  onClick={() => handleAsignarProfesorAAula(aulaParaAsignarProfesor.id, profesorSeleccionadoId)}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {pick({
                    es: 'Guardar Asignación',
                    eu: 'Gorde Esleipena',
                    ca: 'Desa Assignació',
                    gl: 'Gardar Asignación',
                  })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: GESTIÓN DE ALUMNOS DEL AULA (BOLSA, SELECCIONAR TODOS Y REPETIDORES) */}
      {aulaSeleccionadaParaAlumnos && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col space-y-4">
            {/* Header del Aula */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-indigo-100 text-indigo-800 text-[11px] font-black px-2.5 py-0.5 rounded-md">
                    {formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}
                  </span>
                  <span className="bg-slate-100 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-md">
                    {aulaSeleccionadaParaAlumnos.anoAcademico || '2026/2027'}
                  </span>
                </div>
                <h3 className="font-extrabold text-slate-900 text-xl font-['Fredoka']">
                  {pick({
                    es: 'Configurar Alumnos',
                    eu: 'Konfiguratu Ikasleak',
                    ca: 'Configura Alumnes',
                    gl: 'Configurar Alumnos',
                  })}{' '}
                  • {aulaSeleccionadaParaAlumnos.nombre}
                </h3>
                <p className="text-xs text-slate-500">
                  {pick({ es: 'Tutor/a:', eu: 'Tutorea:', ca: 'Tutor/a:', gl: 'Titor/a:' })}{' '}
                  <strong>
                    {aulaSeleccionadaParaAlumnos.tutorNombre ||
                      pick({ es: 'Sin tutor asignado', eu: 'Tutore esleitu gabe', ca: 'Sense tutor assignat', gl: 'Sen titor asignado' })}
                  </strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setAulaSeleccionadaParaAlumnos(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-pestañas del Modal */}
            <div className="flex gap-2 border-b border-slate-100 pb-2">
              <button
                type="button"
                onClick={() => setSubTabAula('bolsa')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  subTabAula === 'bolsa'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>
                  {pick({
                    es: `Incorporar Alumnos (${alumnosBolsa.length} disponibles)`,
                    eu: `Sartu Ikasleak (${alumnosBolsa.length} erabilgarri)`,
                    ca: `Incorpora Alumnes (${alumnosBolsa.length} disponibles)`,
                    gl: `Incorporar Alumnos (${alumnosBolsa.length} dispoñibles)`,
                  })}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubTabAula('matriculados')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  subTabAula === 'matriculados'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>
                  {pick({ es: 'Matriculados', eu: 'Matrikulatuak', ca: 'Matriculats', gl: 'Matriculados' })} (
                  {alumnosList.filter((a) => a.aulaId === aulaSeleccionadaParaAlumnos.id).length})
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubTabAula('repetidores')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  subTabAula === 'repetidores'
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {pick({
                    es: 'Recuperar Repetidores',
                    eu: 'Berreskuratu Errepikatzaileak',
                    ca: 'Recupera Repetidors',
                    gl: 'Recuperar Repetidores',
                  })}{' '}
                  ({alumnosRepetidoresCandidatos.length})
                </span>
              </button>
            </div>

            {/* CONTENIDO SUB-PESTAÑA 1: BOLSA DE ALUMNOS SIN ASIGNAR */}
            {subTabAula === 'bolsa' && (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder={pick({
                        es: 'Buscar en la bolsa...',
                        eu: 'Bilatu poltsan...',
                        ca: 'Cerca a la borsa...',
                        gl: 'Buscar na bolsa...',
                      })}
                      value={busquedaBolsa}
                      onChange={(e) => setBusquedaBolsa(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                    />
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => {
                        const filtrados = alumnosBolsa.filter(
                          (a) =>
                            !busquedaBolsa ||
                            `${a.nombre} ${a.apellidos || ''}`.toLowerCase().includes(busquedaBolsa.toLowerCase())
                        );
                        handleToggleSeleccionarTodos(filtrados);
                      }}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-black rounded-xl transition-all cursor-pointer"
                    >
                      {pick({
                        es: '✓ Seleccionar todos',
                        eu: '✓ Hautatu denak',
                        ca: '✓ Selecciona tots',
                        gl: '✓ Seleccionar todos',
                      })}
                    </button>

                    <button
                      type="button"
                      disabled={alumnosSeleccionadosIds.length === 0}
                      onClick={handleAsignarAlumnosSeleccionados}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-black rounded-xl transition-all shadow-sm cursor-pointer"
                    >
                      {pick({
                        es: `Incorporar (${alumnosSeleccionadosIds.length}) a mi clase`,
                        eu: `Sartu (${alumnosSeleccionadosIds.length}) nire gelan`,
                        ca: `Incorpora (${alumnosSeleccionadosIds.length}) a la meva classe`,
                        gl: `Incorporar (${alumnosSeleccionadosIds.length}) á miña clase`,
                      })}
                    </button>
                  </div>
                </div>

                {cargandoBolsa ? (
                  <div className="p-8 text-center text-xs text-slate-500 font-bold">
                    {pick({
                      es: 'Cargando bolsa de alumnos disponibles...',
                      eu: 'Eskuragarri dauden ikasleen poltsa kargatzen...',
                      ca: "Carregant borsa d'alumnes disponibles...",
                      gl: 'Cargando bolsa de alumnos dispoñibles...',
                    })}
                  </div>
                ) : alumnosBolsa.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                    <p className="font-bold">
                      {pick({
                        es: `No hay alumnos sin clase en la bolsa de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}.`,
                        eu: `Ez dago gelarik gabeko ikaslerik ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} mailako poltsan.`,
                        ca: `No hi ha alumnes sense classe a la borsa de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}.`,
                        gl: `Non hai alumnos sen clase na bolsa de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}.`,
                      })}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {pick({
                        es: 'Todos los alumnos de este curso ya tienen un aula asignada o fueron promovidos.',
                        eu: 'Maila honetako ikasle guztiek dute gela esleituta edo mailaz igo ziren.',
                        ca: "Tots els alumnes d'aquest curs ja tenen una aula assignada o han estat promoguts.",
                        gl: 'Todos os alumnos deste curso xa teñen unha aula asignada ou foron promovidos.',
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-80 overflow-y-auto">
                    {alumnosBolsa
                      .filter(
                        (a) =>
                          !busquedaBolsa ||
                          `${a.nombre} ${a.apellidos || ''}`.toLowerCase().includes(busquedaBolsa.toLowerCase())
                      )
                      .map((alum) => {
                        const isSelected = alumnosSeleccionadosIds.includes(alum.id);
                        return (
                          <div
                            key={alum.id}
                            onClick={() => handleToggleAlumnoSeleccionado(alum.id)}
                            className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-2xs'
                                : 'bg-white border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleAlumnoSeleccionado(alum.id)}
                                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                              />
                              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-black text-xs flex items-center justify-center">
                                {alum.nombre.charAt(0)}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900 text-xs">
                                  {alum.nombre} {alum.apellidos || ''}
                                </h4>
                                <span className="text-[10px] text-slate-500">{alum.email}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {alum.repetidor && (
                                <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full">
                                  {pick({ es: 'Repetidor', eu: 'Errepikatzailea', ca: 'Repetidor', gl: 'Repetidor' })}
                                </span>
                              )}
                              <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                PIN: {regeneratedPins[alum.id] || studentPinsMap[alum.id] || alum.codigoPin || '••••'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                <p className="text-[11px] text-slate-400 italic">
                  💡{' '}
                  {pick({
                    es: 'A medida que selecciones e incorpores alumnos, desaparecen de este listado y quedan fijados en tu aula.',
                    eu: 'Ikasleak hautatu eta sartu ahala, zerrenda honetatik desagertu eta zure gelan finkatuta geratzen dira.',
                    ca: 'A mesura que seleccionis i incorporis alumnes, desapareixen d’aquest llistat i queden fixats a la teva aula.',
                    gl: 'A medida que selecciones e incorpores alumnos, desaparecen desta listaxe e quedan fixados na túa aula.',
                  })}
                </p>
              </div>
            )}

            {/* CONTENIDO SUB-PESTAÑA 2: ALUMNOS MATRICULADOS EN EL AULA */}
            {subTabAula === 'matriculados' && (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {alumnosList.filter((a) => a.aulaId === aulaSeleccionadaParaAlumnos.id).length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                    <p className="font-bold">
                      {pick({
                        es: 'Aún no hay alumnos matriculados en esta clase.',
                        eu: 'Oraindik ez dago ikaslerik matrikulatuta gela honetan.',
                        ca: 'Encara no hi ha alumnes matriculats en aquesta classe.',
                        gl: 'Aínda non hai alumnos matriculados nesta clase.',
                      })}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {pick({
                        es: 'Ve a la pestaña "Incorporar Alumnos" para añadir estudiantes desde la bolsa.',
                        eu: 'Joan "Sartu Ikasleak" fitxara poltsatik ikasleak gehitzeko.',
                        ca: 'Ves a la pestanya "Incorpora Alumnes" per afegir estudiants des de la borsa.',
                        gl: 'Vai á pestana "Incorporar Alumnos" para engadir estudantes desde a bolsa.',
                      })}
                    </p>
                  </div>
                ) : (
                  alumnosList
                    .filter((a) => a.aulaId === aulaSeleccionadaParaAlumnos.id)
                    .map((alum) => (
                      <div
                        key={alum.id}
                        className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center">
                            {alum.nombre.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900 text-xs">
                                {alum.nombre} {alum.apellidos || ''}
                              </h4>
                              {alum.repetidor && (
                                <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-300">
                                  {pick({ es: 'Repetidor', eu: 'Errepikatzailea', ca: 'Repetidor', gl: 'Repetidor' })}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500">{alum.email}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            PIN: {regeneratedPins[alum.id] || studentPinsMap[alum.id] || alum.codigoPin || '••••'}
                          </span>
                          {esProfesor && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditStudentModal(alum)}
                                className="text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 p-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                title={pick({
                                  es: 'Editar datos del alumno',
                                  eu: 'Editatu ikaslearen datuak',
                                  ca: "Edita dades de l'alumne",
                                  gl: 'Editar datos do alumno',
                                })}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteStudentError(null);
                                  setDeletingStudent(alum);
                                }}
                                className="text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 p-2 rounded-lg transition-colors cursor-pointer flex items-center justify-center"
                                title={pick({
                                  es: 'Eliminar alumno',
                                  eu: 'Ezabatu ikaslea',
                                  ca: 'Elimina alumne',
                                  gl: 'Eliminar alumno',
                                })}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => handleQuitarAlumnoDeAula(alum.id)}
                            className="text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            {pick({
                              es: 'Quitar de la clase',
                              eu: 'Kendu gelatik',
                              ca: 'Treu de la classe',
                              gl: 'Quitar da clase',
                            })}
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            )}

            {/* CONTENIDO SUB-PESTAÑA 3: RECUPERAR ALUMNOS REPETIDORES */}
            {subTabAula === 'repetidores' && (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-sm text-amber-950">
                    <RotateCcw className="w-4 h-4 text-amber-700" />
                    <span>
                      {pick({
                        es: 'Recuperación de Alumnos Repetidores',
                        eu: 'Ikasle Errepikatzaileak Berreskuratzea',
                        ca: "Recuperació d'Alumnes Repetidors",
                        gl: 'Recuperación de Alumnos Repetidores',
                      })}
                    </span>
                  </div>
                  <p>
                    {pick({
                      es: `Como tutor de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}, puedes acudir a la bolsa de alumnos de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curso superior'} para recuperar a aquellos alumnos que vayan a repetir curso en tu clase.`,
                      eu: `${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} mailako tutore gisa, ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'goragoko mailako'} ikasleen poltsara jo dezakezu zure gelan maila errepikatuko duten ikasleak berreskuratzeko.`,
                      ca: `Com a tutor de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}, pots acudir a la borsa d'alumnes de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curs superior'} per recuperar els alumnes que repetiran curs a la teva classe.`,
                      gl: `Como titor de ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)}, podes acudir á bolsa de alumnos de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curso superior'} para recuperar aqueles alumnos que vaian repetir curso na túa clase.`,
                    })}
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={pick({
                      es: `Buscar alumnos de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curso superior'}...`,
                      eu: `Bilatu ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'goragoko mailako'} ikasleak...`,
                      ca: `Cerca alumnes de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curs superior'}...`,
                      gl: `Buscar alumnos de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'curso superior'}...`,
                    })}
                    value={busquedaRepetidores}
                    onChange={(e) => setBusquedaRepetidores(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400"
                  />
                </div>

                {alumnosRepetidoresCandidatos.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                    <p className="font-bold">
                      {pick({
                        es: `No hay alumnos disponibles en ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'el curso superior'}.`,
                        eu: `Ez dago ikaslerik erabilgarri ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'goragoko mailan'}.`,
                        ca: `No hi ha alumnes disponibles a ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'el curs superior'}.`,
                        gl: `Non hai alumnos dispoñibles en ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : 'o curso superior'}.`,
                      })}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {pick({
                        es: `Si algún alumno debe repetir, asegúrate de que esté promocionado en la bolsa de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : ''} sin aula asignada.`,
                        eu: `Ikasleren batek errepikatu behar badu, ziurtatu ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : ''} mailako poltsan dagoela gela esleitu gabe.`,
                        ca: `Si algun alumne ha de repetir, assegura't que estigui promogut a la borsa de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : ''} sense aula assignada.`,
                        gl: `Se algún alumno debe repetir, asegúrate de que estea promocionado na bolsa de ${cursoSuperiorRepetidores ? formatCursoLabel(cursoSuperiorRepetidores, locale) : ''} sen aula asignada.`,
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-80 overflow-y-auto">
                    {alumnosRepetidoresCandidatos
                      .filter(
                        (a) =>
                          !busquedaRepetidores ||
                          `${a.nombre} ${a.apellidos || ''}`.toLowerCase().includes(busquedaRepetidores.toLowerCase())
                      )
                      .map((alum) => (
                        <div
                          key={alum.id}
                          className="flex items-center justify-between p-3 rounded-2xl border border-amber-200 bg-amber-50/40 hover:bg-amber-50 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-amber-600 text-white font-black text-xs flex items-center justify-center">
                              {alum.nombre.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-900 text-xs">
                                  {alum.nombre} {alum.apellidos || ''}
                                </h4>
                                <span className="bg-slate-200 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  {formatCursoLabel(alum.curso, locale)}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500">{alum.email}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRecuperarRepetidor(alum.id)}
                            className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-black px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>
                              {pick({
                                es: `Recuperar para ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} (Repetidor)`,
                                eu: `Berreskuratu ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} mailarako`,
                                ca: `Recupera per a ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} (Repetidor)`,
                                gl: `Recuperar para ${formatCursoLabel(aulaSeleccionadaParaAlumnos.curso, locale)} (Repetidor)`,
                              })}
                            </span>
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Footer del Modal */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setAulaSeleccionadaParaAlumnos(null)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {pick({
                  es: 'Cerrar y Guardar',
                  eu: 'Itxi eta Gorde',
                  ca: 'Tanca i Desa',
                  gl: 'Pechar e Gardar',
                })}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR ALUMNO EXISTENTE */}
      {editingStudent && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({ es: 'Editar Alumno', eu: 'Editatu Ikaslea', ca: 'Edita Alumne', gl: 'Editar Alumno' })}
                </h3>
                <p className="text-xs text-slate-600">
                  {pick({
                    es: 'Actualiza los datos escolares, aula asignada o credenciales de',
                    eu: 'Eguneratu eskola-datuak, esleitutako gela edo kredentzialak:',
                    ca: "Actualitza les dades escolars, aula assignada o credencials de",
                    gl: 'Actualiza os datos escolares, aula asignada ou credenciais de',
                  })}{' '}
                  <strong className="text-slate-900">{editingStudent.nombre} {editingStudent.apellidos || ''}</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editStudentError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{editStudentError}</span>
              </div>
            )}

            <form onSubmit={handleGuardarEdicionAlumno} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Nombre:', eu: 'Izena:', ca: 'Nom:', gl: 'Nome:' })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editNombre}
                    onChange={(e) => setEditNombre(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Apellidos:', eu: 'Abizenak:', ca: 'Cognoms:', gl: 'Apelidos:' })}
                  </label>
                  <input
                    type="text"
                    value={editApellidos}
                    onChange={(e) => setEditApellidos(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Email Educativo / Institucional:',
                    eu: 'Hezkuntza / Erakunde Helbide Elektronikoa:',
                    ca: 'Correu Educatiu / Institucional:',
                    gl: 'Correo Educativo / Institucional:',
                  })}
                </label>
                <input
                  type="email"
                  required={!editEmailWasMasked}
                  placeholder={
                    editEmailWasMasked
                      ? pick({
                          es: 'Correo protegido actual conservado (escribe uno nuevo si deseas cambiarlo)',
                          eu: 'Babestutako uneko posta mantentzen da (idatzi berria aldatu nahi baduzu)',
                          ca: 'Correu protegit actual conservat (escriu-ne un de nou si vols canviar-lo)',
                          gl: 'Correo protexido actual conservado (escribe un novo se queres cambialo)',
                        })
                      : 'alumno@colegio.es'
                  }
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
                {editEmailWasMasked && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    {pick({
                      es: 'Por privacidad el correo actual está protegido; déjalo vacío para mantenerlo sin cambios.',
                      eu: 'Pribatutasunagatik uneko posta babestuta dago; utzi hutsik aldaketarik gabe mantentzeko.',
                      ca: 'Per privacitat el correu actual està protegit; deixa’l buit per mantenir-lo sense canvis.',
                      gl: 'Por privacidade o correo actual está protexido; déixao baleiro para mantelo sen cambios.',
                    })}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    {pick({
                      es: 'PIN Copiloto (4 cifras):',
                      eu: 'Kopilotu PINa (4 zifra):',
                      ca: 'PIN Copilot (4 xifres):',
                      gl: 'PIN Copiloto (4 cifras):',
                    })}
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditPin(String(Math.floor(1000 + Math.random() * 9000)))}
                    className="text-[11px] text-purple-700 hover:text-purple-900 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>
                      {pick({
                        es: '🎲 Generar nuevo PIN',
                        eu: '🎲 Sortu PIN berria',
                        ca: '🎲 Genera nou PIN',
                        gl: '🎲 Xerar novo PIN',
                      })}
                    </span>
                  </button>
                </div>
                <div className="relative">
                  <Key className="w-4 h-4 text-purple-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    placeholder={pick({
                      es: 'Déjalo vacío para mantener el PIN actual',
                      eu: 'Utzi hutsik uneko PINa mantentzeko',
                      ca: 'Deixa’l buit per mantenir el PIN actual',
                      gl: 'Déixao baleiro para manter o PIN actual',
                    })}
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="w-full pl-9 pr-3 py-2 text-xs font-mono font-black text-purple-950 placeholder:text-purple-400 bg-purple-50 rounded-xl border border-purple-200 tracking-widest text-center focus:ring-2 focus:ring-purple-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {canFilterColegio && colegiosDisponibles.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Centro Escolar:', eu: 'Ikastetxea:', ca: 'Centre Escolar:', gl: 'Centro Escolar:' })}
                  </label>
                  <select
                    value={editColegioId}
                    onChange={(e) => {
                      const nextCol = e.target.value;
                      setEditColegioId(nextCol);
                      const matchesCurrentAula = aulas.some(
                        (au) => au.id === editAulaId && au.colegioId === nextCol
                      );
                      if (!matchesCurrentAula) {
                        setEditAulaId('');
                      }
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    {colegiosDisponibles.map((col) => (
                      <option key={col.id} value={col.id} className="text-slate-900 bg-white">
                        {col.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Curso:', eu: 'Maila:', ca: 'Curs:', gl: 'Curso:' })}
                  </label>
                  <select
                    value={editCurso}
                    onChange={(e) => setEditCurso(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    {ALL_CURSOS_PRIMARIA.map((cur) => (
                      <option key={cur} value={cur} className="text-slate-900 bg-white">
                        {formatCursoLabel(cur, locale)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Aula Asignada:', eu: 'Esleitutako Gela:', ca: 'Aula Assignada:', gl: 'Aula Asignada:' })}
                  </label>
                  <select
                    value={editAulaId}
                    onChange={(e) => setEditAulaId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    {!isProfesorRole && (
                      <option value="" className="text-slate-900 bg-white">
                        {pick({
                          es: 'Sin aula asignada',
                          eu: 'Gela esleitu gabe',
                          ca: 'Sense aula assignada',
                          gl: 'Sen aula asignada',
                        })}
                      </option>
                    )}
                    {aulasDelColegioBase
                      .filter((au) => {
                        if (editColegioId && au.colegioId && au.colegioId !== editColegioId) {
                          return false;
                        }
                        return true;
                      })
                      .map((au) => (
                        <option key={au.id} value={au.id} className="text-slate-900 bg-white">
                          {au.nombre} ({formatCursoLabel(au.curso, locale)})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 bg-slate-50 rounded-2xl px-3 py-2.5 border border-slate-200">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editRepetidor}
                    onChange={(e) => setEditRepetidor(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>
                    {pick({
                      es: 'Alumno repetidor',
                      eu: 'Ikasle errepikatzailea',
                      ca: 'Alumne repetidor',
                      gl: 'Alumno repetidor',
                    })}
                  </span>
                </label>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editActivo}
                    onChange={(e) => setEditActivo(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    {pick({
                      es: 'Cuenta activa',
                      eu: 'Kontu aktiboa',
                      ca: 'Compte actiu',
                      gl: 'Conta activa',
                    })}
                  </span>
                </label>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={savingStudentEdit}
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingStudentEdit}
                  className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-black px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {savingStudentEdit
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({ es: 'Guardar Cambios', eu: 'Gorde Aldaketak', ca: 'Desa Canvis', gl: 'Gardar Cambios' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR ELIMINACIÓN DE ALUMNO */}
      {deletingStudent && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({ es: 'Eliminar Alumno', eu: 'Ezabatu Ikaslea', ca: 'Elimina Alumne', gl: 'Eliminar Alumno' })}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {pick({
                    es: '¿Seguro que deseas eliminar a',
                    eu: 'Ziur zaude ezabatu nahi duzula:',
                    ca: 'Segur que vols eliminar',
                    gl: 'Seguro que desexas eliminar a',
                  })}{' '}
                  <strong className="text-slate-900">
                    {deletingStudent.nombre} {deletingStudent.apellidos || ''}
                  </strong>{' '}
                  ({deletingStudent.curso ? formatCursoLabel(deletingStudent.curso, locale) : pick({ es: 'Primaria', eu: 'Lehen Hezkuntza', ca: 'Primària', gl: 'Primaria' })})?{' '}
                  {pick({
                    es: 'Se retirará de su aula y del listado de alumnado.',
                    eu: 'Bere gelatik eta ikasleen zerrendatik kenduko da.',
                    ca: "Es retirarà de la seva aula i del llistat d'alumnat.",
                    gl: 'Retirarase da súa aula e da listaxe de alumnado.',
                  })}
                </p>
              </div>
            </div>

            {deleteStudentError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800">
                {deleteStudentError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingStudentLoading}
                onClick={() => {
                  setDeleteStudentError(null);
                  setDeletingStudent(null);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
              </button>
              <button
                type="button"
                disabled={deletingStudentLoading}
                onClick={handleConfirmarEliminarAlumno}
                className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingStudentLoading
                    ? pick({ es: 'Eliminando...', eu: 'Ezabatzen...', ca: 'Eliminant...', gl: 'Eliminando...' })
                    : pick({
                        es: 'Eliminar Definitivamente',
                        eu: 'Ezabatu Betiko',
                        ca: 'Elimina Definitivament',
                        gl: 'Eliminar Definitivamente',
                      })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR DOCENTE EXISTENTE */}
      {editingTeacher && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({ es: 'Editar Docente', eu: 'Editatu Irakaslea', ca: 'Edita Docent', gl: 'Editar Docente' })}
                </h3>
                <p className="text-xs text-slate-600">
                  {pick({
                    es: 'Actualiza los datos o permisos de',
                    eu: 'Eguneratu datuak edo baimenak:',
                    ca: 'Actualitza les dades o permisos de',
                    gl: 'Actualiza os datos ou permisos de',
                  })}{' '}
                  <strong className="text-slate-900">
                    {editingTeacher.nombre} {editingTeacher.apellidos || ''}
                  </strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editTeacherError && (
              <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{editTeacherError}</span>
              </div>
            )}

            <form onSubmit={handleGuardarEdicionProfesor} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Nombre:', eu: 'Izena:', ca: 'Nom:', gl: 'Nome:' })}
                  </label>
                  <input
                    type="text"
                    required
                    value={editTeacherNombre}
                    onChange={(e) => setEditTeacherNombre(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Apellidos:', eu: 'Abizenak:', ca: 'Cognoms:', gl: 'Apelidos:' })}
                  </label>
                  <input
                    type="text"
                    value={editTeacherApellidos}
                    onChange={(e) => setEditTeacherApellidos(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({
                    es: 'Email institucional:',
                    eu: 'Erakundearen emaila:',
                    ca: 'Email institucional:',
                    gl: 'Email institucional:',
                  })}
                </label>
                <input
                  type="email"
                  required
                  value={editTeacherEmail}
                  onChange={(e) => setEditTeacherEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-medium bg-white text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>

              {(() => {
                const isEditingSelf = editingTeacher.id === currentUser.id;
                const isEditingRootSuper = isSuperAdminEmail(editingTeacher.email);
                const isTargetSuperRole =
                  editTeacherRol === 'superadmin' || editTeacherRol === 'super_admin';
                const roleSelectLocked =
                  !isSuperAdminRole || isEditingSelf || isEditingRootSuper;

                return (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {pick({ es: 'Rol de la cuenta:', eu: 'Kontuaren rola:', ca: 'Rol del compte:', gl: 'Rol da conta:' })}
                      </label>
                      <select
                        value={editTeacherRol}
                        disabled={roleSelectLocked}
                        onChange={(e) => setEditTeacherRol(e.target.value as RolUsuario)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden disabled:bg-slate-100 disabled:text-slate-600"
                      >
                        <option value="profesor" className="text-slate-900 bg-white">
                          👨‍🏫 {pick({ es: 'Docente', eu: 'Irakaslea', ca: 'Docent', gl: 'Docente' })}
                        </option>
                        {isSuperAdminRole && (
                          <>
                            <option value="translator" className="text-slate-900 bg-white">
                              🌐 {pick({ es: 'Traductor', eu: 'Itzultzailea', ca: 'Traductor', gl: 'Tradutor' })}
                            </option>
                            <option value="coordinador_etapa" className="text-slate-900 bg-white">
                              🏫 {pick({ es: 'Coordinador de Etapa', eu: 'Etapako Koordinatzailea', ca: "Coordinador d'Etapa", gl: 'Coordinador de Etapa' })}
                            </option>
                            <option value="responsable_institucion" className="text-slate-900 bg-white">
                              🏛️ {pick({ es: 'Responsable de Institución', eu: 'Erakundeko Arduraduna', ca: "Responsable d'Institució", gl: 'Responsable de Institución' })}
                            </option>
                            <option
                              value={editTeacherRol === 'super_admin' ? 'super_admin' : 'superadmin'}
                              className="text-slate-900 bg-white"
                            >
                              ⚡ SuperAdmin
                            </option>
                          </>
                        )}
                      </select>
                      {(isEditingSelf || isEditingRootSuper) && (
                        <p className="mt-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                          🔒 {isEditingSelf
                            ? pick({
                                es: 'Por seguridad, no puedes quitarte el rol de SuperAdmin ni desactivar tu propia cuenta.',
                                eu: 'Segurtasunagatik, ezin duzu zeure SuperAdmin rola kendu edo zure kontua desaktibatu.',
                                ca: 'Per seguretat, no pots treure’t el rol de SuperAdmin ni desactivar el teu propi compte.',
                                gl: 'Por seguridade, non podes quitarte o rol de SuperAdmin nin desactivar a túa propia conta.',
                              })
                            : pick({
                                es: 'Cuenta SuperAdmin principal protegida contra degradación o desactivación.',
                                eu: 'SuperAdmin kontu nagusia babestuta dago.',
                                ca: 'Compte SuperAdmin principal protegit contra degradació o desactivació.',
                                gl: 'Conta SuperAdmin principal protexida contra degradación ou desactivación.',
                              })}
                        </p>
                      )}
                    </div>

                    {editTeacherRol === 'translator' ? (
                      <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-3 space-y-2">
                        <label className="block text-xs font-bold text-teal-950">
                          {pick({
                            es: 'Idiomas asignados al traductor:',
                            eu: 'Itzultzaileari esleitutako hizkuntzak:',
                            ca: 'Idiomes assignats al traductor:',
                            gl: 'Idiomas asignados ao tradutor:',
                          })}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['es', 'ca', 'eu', 'gl'] as SupportedLang[]).map((langCode) => {
                            const checked = editTeacherAssignedLanguages.includes(langCode);
                            return (
                              <label
                                key={langCode}
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                                  checked
                                    ? 'bg-white border-teal-500 text-teal-950 shadow-2xs'
                                    : 'bg-white/60 border-slate-200 text-slate-600'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    setEditTeacherAssignedLanguages((prev) =>
                                      e.target.checked
                                        ? Array.from(new Set([...prev, langCode]))
                                        : prev.filter((item) => item !== langCode)
                                    );
                                  }}
                                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                                />
                                <span className="uppercase">{langCode}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <>
                        {canFilterColegio && colegiosDisponibles.length > 0 && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              {pick({ es: 'Centro Escolar:', eu: 'Ikastetxea:', ca: 'Centre Escolar:', gl: 'Centro Escolar:' })}
                            </label>
                            <select
                              value={editTeacherColegioId}
                              onChange={(e) => setEditTeacherColegioId(e.target.value)}
                              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                            >
                              {isTargetSuperRole && (
                                <option value="" className="text-slate-900 bg-white">
                                  🌐 {pick({ es: 'Global (todos los centros)', eu: 'Globala (ikastetxe guztiak)', ca: 'Global (tots els centres)', gl: 'Global (todos os centros)' })}
                                </option>
                              )}
                              {colegiosDisponibles.map((col) => (
                                <option key={col.id} value={col.id} className="text-slate-900 bg-white">
                                  {col.nombre} ({col.localidad})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {!isTargetSuperRole && (
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span>
                                {pick({
                                  es: 'Clase prioritaria / predeterminada al entrar:',
                                  eu: 'Sartzean lehenetsitako gela:',
                                  ca: 'Classe prioritària / predeterminada en entrar:',
                                  gl: 'Clase prioritaria / predeterminada ao entrar:',
                                })}
                              </span>
                            </label>
                            {(() => {
                              const teacherAulas = aulas.filter(
                                (au) => au.profesorId === editingTeacher.id || au.id === editingTeacher.aulaId
                              );
                              if (teacherAulas.length === 0) {
                                return (
                                  <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                                    {pick({
                                      es: 'Este docente aún no tiene clases asignadas. Asígnale clases en la pestaña Aulas para definir cuál precargar al entrar.',
                                      eu: 'Irakasle honek ez du oraindik gelarik esleituta. Esleitu gelak Gelak fitxan sartzean zein kargatu definitzeko.',
                                      ca: "Aquest docent encara no té classes assignades. Assigna-li classes a la pestanya Aules per definir quina precarregar en entrar.",
                                      gl: 'Este docente aínda non ten clases asignadas. Asígnalle clases na pestana Aulas para definir cal precargar ao entrar.',
                                    })}
                                  </p>
                                );
                              }
                              return (
                                <select
                                  value={editTeacherAulaPredeterminadaId}
                                  onChange={(e) => setEditTeacherAulaPredeterminadaId(e.target.value)}
                                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                                >
                                  {teacherAulas.map((au) => (
                                    <option key={au.id} value={au.id} className="text-slate-900 bg-white">
                                      {au.nombre} ({formatCursoLabel(au.curso, locale)})
                                    </option>
                                  ))}
                                </select>
                              );
                            })()}
                          </div>
                        )}
                      </>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1 bg-slate-50 rounded-2xl px-3 py-2.5 border border-slate-200">
                      <label className={`flex items-center gap-2 text-xs font-bold text-slate-800 ${isEditingSelf || isEditingRootSuper ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}>
                        <input
                          type="checkbox"
                          checked={editTeacherActivo}
                          disabled={isEditingSelf || isEditingRootSuper}
                          onChange={(e) => setEditTeacherActivo(e.target.checked)}
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>{pick({ es: 'Cuenta activa', eu: 'Kontu aktiboa', ca: 'Compte actiu', gl: 'Conta activa' })}</span>
                      </label>

                      {editTeacherRol !== 'translator' && !isTargetSuperRole && (
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editTeacherColaborador}
                            onChange={(e) => setEditTeacherColaborador(e.target.checked)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                          />
                          <span>
                            {pick({
                              es: 'Permitir proponer mejoras',
                              eu: 'Baimendu hobekuntzak proposatzea',
                              ca: 'Permet proposar millores',
                              gl: 'Permitir propoñer melloras',
                            })}
                          </span>
                        </label>
                      )}
                    </div>
                  </>
                );
              })()}

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={savingTeacherEdit}
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingTeacherEdit}
                  className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-black px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {savingTeacherEdit
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({ es: 'Guardar Cambios', eu: 'Gorde Aldaketak', ca: 'Desa Canvis', gl: 'Gardar Cambios' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR ELIMINACIÓN DE DOCENTE */}
      {deletingTeacher && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({ es: 'Eliminar Docente', eu: 'Ezabatu Irakaslea', ca: 'Elimina Docent', gl: 'Eliminar Docente' })}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {pick({
                    es: '¿Seguro que deseas eliminar a',
                    eu: 'Ziur zaude ezabatu nahi duzula:',
                    ca: 'Segur que vols eliminar',
                    gl: 'Seguro que desexas eliminar a',
                  })}{' '}
                  <strong className="text-slate-900">
                    {deletingTeacher.nombre} {deletingTeacher.apellidos || ''}
                  </strong>{' '}
                  ({deletingTeacher.email})?{' '}
                  {pick({
                    es: 'Se desvinculará de las aulas que tuviera asignadas, manteniendo intactos los datos del alumnado.',
                    eu: 'Esleituta zituen geletatik deskonektatuko da, ikasleen datuak bere horretan mantenduz.',
                    ca: "Es desvincularà de les aules que tingués assignades, mantenint intactes les dades de l'alumnat.",
                    gl: 'Desvincularase das aulas que tivese asignadas, mantendo intactos os datos do alumnado.',
                  })}
                </p>
              </div>
            </div>

            {deleteTeacherError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800">
                {deleteTeacherError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingTeacherLoading}
                onClick={() => {
                  setDeleteTeacherError(null);
                  setDeletingTeacher(null);
                }}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
              </button>
              <button
                type="button"
                disabled={deletingTeacherLoading}
                onClick={handleConfirmarEliminarProfesor}
                className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingTeacherLoading
                    ? pick({ es: 'Eliminando...', eu: 'Ezabatzen...', ca: 'Eliminant...', gl: 'Eliminando...' })
                    : pick({
                        es: 'Eliminar Definitivamente',
                        eu: 'Ezabatu Betiko',
                        ca: 'Elimina Definitivament',
                        gl: 'Eliminar Definitivamente',
                      })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR CENTRO EDUCATIVO */}
      {editingColegio && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Editar Centro Educativo',
                eu: 'Editatu Ikastetxea',
                ca: 'Edita Centre Educatiu',
                gl: 'Editar Centro Educativo',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Actualiza los datos del colegio',
                eu: 'Eguneratu ikastetxearen datuak:',
                ca: 'Actualitza les dades del col·legi',
                gl: 'Actualiza os datos do colexio',
              })}{' '}
              <strong>{editingColegio.nombre}</strong>.
            </p>
            <form onSubmit={handleSaveEditColegio} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre del Centro:', eu: 'Ikastetxearen Izena:', ca: 'Nom del Centre:', gl: 'Nome do Centro:' })}
                </label>
                <input
                  type="text"
                  required
                  value={nombreColegioEdit}
                  onChange={(e) => setNombreColegioEdit(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Localidad:', eu: 'Herria:', ca: 'Localitat:', gl: 'Localidade:' })}
                  </label>
                  <input
                    type="text"
                    value={localidadColegioEdit}
                    onChange={(e) => setLocalidadColegioEdit(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Provincia:', eu: 'Probintzia:', ca: 'Província:', gl: 'Provincia:' })}
                  </label>
                  <input
                    type="text"
                    value={provinciaColegioEdit}
                    onChange={(e) => setProvinciaColegioEdit(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Código del Centro:', eu: 'Ikastetxearen Kodea:', ca: 'Codi del Centre:', gl: 'Código do Centro:' })}
                </label>
                <input
                  type="text"
                  value={codigoCentroEdit}
                  onChange={(e) => setCodigoCentroEdit(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={savingColegioEdit}
                  onClick={() => setEditingColegio(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingColegioEdit}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {savingColegioEdit
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({ es: 'Guardar Cambios', eu: 'Gorde Aldaketak', ca: 'Desa Canvis', gl: 'Gardar Cambios' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR ELIMINACIÓN DE CENTRO */}
      {deletingColegio && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({
                    es: 'Eliminar Centro Educativo',
                    eu: 'Ezabatu Ikastetxea',
                    ca: 'Elimina Centre Educatiu',
                    gl: 'Eliminar Centro Educativo',
                  })}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {pick({
                    es: '¿Seguro que deseas eliminar el centro',
                    eu: 'Ziur zaude ezabatu nahi duzula ikastetxe hau:',
                    ca: 'Segur que vols eliminar el centre',
                    gl: 'Seguro que desexas eliminar o centro',
                  })}{' '}
                  <strong className="text-slate-900">{deletingColegio.nombre}</strong>?{' '}
                  {pick({
                    es: 'Se eliminarán también las aulas y grupos asociados a este centro.',
                    eu: 'Ikastetxe honi lotutako gelak eta taldeak ere ezabatuko dira.',
                    ca: "S'eliminaran també les aules i grups associats a aquest centre.",
                    gl: 'Eliminaranse tamén as aulas e grupos asociados a este centro.',
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingColegioLoading}
                onClick={() => setDeletingColegio(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
              </button>
              <button
                type="button"
                disabled={deletingColegioLoading}
                onClick={confirmDeleteColegio}
                className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingColegioLoading
                    ? pick({ es: 'Eliminando...', eu: 'Ezabatzen...', ca: 'Eliminant...', gl: 'Eliminando...' })
                    : pick({
                        es: 'Eliminar Definitivamente',
                        eu: 'Ezabatu Betiko',
                        ca: 'Elimina Definitivament',
                        gl: 'Eliminar Definitivamente',
                      })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR AULA */}
      {editingAula && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="font-extrabold text-slate-900 text-lg mb-1 font-['Fredoka']">
              {pick({
                es: 'Editar Aula o Grupo',
                eu: 'Editatu Gela edo Taldea',
                ca: 'Edita Aula o Grup',
                gl: 'Editar Aula ou Grupo',
              })}
            </h3>
            <p className="text-xs text-slate-600 mb-4">
              {pick({
                es: 'Actualiza los datos de la clase',
                eu: 'Eguneratu gelaren datuak:',
                ca: 'Actualitza les dades de la classe',
                gl: 'Actualiza os datos da clase',
              })}{' '}
              <strong>{editingAula.nombre}</strong>.
            </p>
            <form onSubmit={handleSaveEditAula} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {pick({ es: 'Nombre de la Clase:', eu: 'Gelaren Izena:', ca: 'Nom de la Classe:', gl: 'Nome da Clase:' })}
                </label>
                <input
                  type="text"
                  required
                  value={nombreAulaEdit}
                  onChange={(e) => setNombreAulaEdit(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Curso:', eu: 'Maila:', ca: 'Curs:', gl: 'Curso:' })}
                  </label>
                  <select
                    value={cursoAulaEdit}
                    onChange={(e) => setCursoAulaEdit(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  >
                    {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map((c) => (
                      <option key={c} value={c}>{formatCursoLabel(c, locale)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {pick({ es: 'Año Académico:', eu: 'Ikasturtea:', ca: 'Any Acadèmic:', gl: 'Ano Académico:' })}
                  </label>
                  <input
                    type="text"
                    value={anoAcademicoAulaEdit}
                    onChange={(e) => setAnoAcademicoAulaEdit(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-bold bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>
              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={savingAulaEdit}
                  onClick={() => setEditingAula(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
                </button>
                <button
                  type="submit"
                  disabled={savingAulaEdit}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  {savingAulaEdit
                    ? pick({ es: 'Guardando...', eu: 'Gordetzen...', ca: 'Desant...', gl: 'Gardando...' })
                    : pick({ es: 'Guardar Cambios', eu: 'Gorde Aldaketak', ca: 'Desa Canvis', gl: 'Gardar Cambios' })}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR ELIMINACIÓN DE AULA */}
      {deletingAula && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                  {pick({ es: 'Eliminar Aula', eu: 'Ezabatu Gela', ca: 'Elimina Aula', gl: 'Eliminar Aula' })}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {pick({
                    es: '¿Seguro que deseas eliminar el aula',
                    eu: 'Ziur zaude ezabatu nahi duzula gela hau:',
                    ca: "Segur que vols eliminar l'aula",
                    gl: 'Seguro que desexas eliminar a aula',
                  })}{' '}
                  <strong className="text-slate-900">{deletingAula.nombre}</strong>?{' '}
                  {pick({
                    es: 'Los alumnos matriculados quedarán sin clase asignada, pero sus perfiles y progresos se mantendrán.',
                    eu: 'Matrikulatutako ikasleak gela esleitu gabe geratuko dira, baina beren profilak eta aurrerapena mantenduko dira.',
                    ca: 'Els alumnes matriculats quedaran sense classe assignada, però els seus perfils i progressos es mantindran.',
                    gl: 'Os alumnos matriculados quedarán sen clase asignada, pero os seus perfís e progresos manteranse.',
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={deletingAulaLoading}
                onClick={() => setDeletingAula(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                {pick({ es: 'Cancelar', eu: 'Utzi', ca: 'Cancel·la', gl: 'Cancelar' })}
              </button>
              <button
                type="button"
                disabled={deletingAulaLoading}
                onClick={confirmDeleteAula}
                className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-black px-4 py-2 text-xs rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingAulaLoading
                    ? pick({ es: 'Eliminando...', eu: 'Ezabatzen...', ca: 'Eliminant...', gl: 'Eliminando...' })
                    : pick({
                        es: 'Eliminar Definitivamente',
                        eu: 'Ezabatu Betiko',
                        ca: 'Elimina Definitivament',
                        gl: 'Eliminar Definitivamente',
                      })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
