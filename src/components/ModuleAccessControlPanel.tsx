import React, { useMemo, useState, useEffect } from 'react';
import {
  Building,
  CheckCircle2,
  GraduationCap,
  Lock,
  Layers,
  School,
  ShieldCheck,
  Sliders,
  AlertCircle,
} from 'lucide-react';
import type {
  Aula,
  Colegio,
  CursoModuloAccesoConfig,
  ModuloAlumnoId,
  Usuario,
} from '../types/assessment';
import {
  ALL_STUDENT_MODULES,
  CURSOS_PRIMARIA,
  MODULOS_ALUMNO_CATALOGO,
  normalizeClassroomModuleAccess,
  normalizeSchoolModuleAccess,
  resolveClassroomAllowedModules,
  resolveCourseAllowedModules,
  resolveSchoolAllowedModules,
} from '../utils/moduleAccess';
import { getOculuxAuthHeaders } from '../utils/authHeaders';
import { isSuperAdminEmail } from '../config/superAdmins';

interface ModuleAccessControlPanelProps {
  currentUser: Usuario;
  colegios: Colegio[];
  aulas: Aula[];
  onDataUpdated: () => void;
  focusClassroomId?: string | null;
  filteredSchoolId?: string;
  filteredCourse?: string;
  filteredClassroomId?: string;
}

export const ModuleAccessControlPanel: React.FC<ModuleAccessControlPanelProps> = ({
  currentUser,
  colegios,
  aulas,
  onDataUpdated,
  focusClassroomId,
  filteredSchoolId,
  filteredCourse,
  filteredClassroomId,
}) => {
  const isSuperAdmin =
    currentUser.rol === 'super_admin' ||
    (currentUser.rol as string) === 'superadmin' ||
    isSuperAdminEmail(currentUser.email);
  const isResponsable = !isSuperAdmin && currentUser.rol === 'responsable_institucion';
  const isCoordinador = !isSuperAdmin && !isResponsable && currentUser.rol === 'coordinador_etapa';
  const isProfesor = !isSuperAdmin && !isResponsable && !isCoordinador && currentUser.rol === 'profesor';

  const canEditSchoolModules = isSuperAdmin || isResponsable;
  const canEditCourses = isSuperAdmin || isResponsable || isCoordinador;

  const scopedColegios = useMemo(() => {
    let base = !isCoordinador
      ? colegios
      : colegios.filter(
          (c) => c.id === currentUser.colegioId || c.coordinadorEtapaId === currentUser.id
        );
    if (filteredSchoolId && base.some((c) => c.id === filteredSchoolId)) {
      base = base.filter((c) => c.id === filteredSchoolId);
    }
    return base;
  }, [colegios, isCoordinador, currentUser.colegioId, currentUser.id, filteredSchoolId]);

  const targetClassroom = useMemo(() => {
    const targetId = focusClassroomId || filteredClassroomId;
    if (!targetId) return undefined;
    return aulas.find((a) => a.id === targetId);
  }, [aulas, focusClassroomId, filteredClassroomId]);

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(() => {
    if (filteredSchoolId) return filteredSchoolId;
    return currentUser.colegioId || scopedColegios[0]?.id || '';
  });

  useEffect(() => {
    if (scopedColegios.length === 0) {
      if (selectedSchoolId !== '') setSelectedSchoolId('');
      return;
    }
    if (filteredSchoolId && scopedColegios.some((c) => c.id === filteredSchoolId)) {
      if (selectedSchoolId !== filteredSchoolId) {
        setSelectedSchoolId(filteredSchoolId);
      }
      return;
    }
    if (
      targetClassroom?.colegioId &&
      scopedColegios.some((c) => c.id === targetClassroom.colegioId)
    ) {
      if (selectedSchoolId !== targetClassroom.colegioId) {
        setSelectedSchoolId(targetClassroom.colegioId);
      }
      return;
    }
    const exists = scopedColegios.some((c) => c.id === selectedSchoolId);
    if (!exists) {
      const preferred =
        (currentUser.colegioId && scopedColegios.find((c) => c.id === currentUser.colegioId)?.id) ||
        scopedColegios[0].id;
      setSelectedSchoolId(preferred);
    }
  }, [scopedColegios, selectedSchoolId, currentUser.colegioId, filteredSchoolId, targetClassroom?.colegioId]);

  const selectedSchool = useMemo(
    () => scopedColegios.find((c) => c.id === selectedSchoolId) || scopedColegios[0],
    [scopedColegios, selectedSchoolId]
  );

  const effectiveCourseFilter = filteredCourse || targetClassroom?.curso;
  const cursosVisibles = useMemo(
    () =>
      effectiveCourseFilter
        ? CURSOS_PRIMARIA.filter((curso) => curso === effectiveCourseFilter)
        : CURSOS_PRIMARIA,
    [effectiveCourseFilter]
  );

  // Local editable drafts synced with selectedSchool
  const [schoolAllModules, setSchoolAllModules] = useState<boolean>(true);
  const [schoolSelectedModules, setSchoolSelectedModules] = useState<ModuloAlumnoId[]>([...ALL_STUDENT_MODULES]);
  const [coursesDraft, setCoursesDraft] = useState<Record<string, CursoModuloAccesoConfig>>({});
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);

  const [savingSchool, setSavingSchool] = useState(false);
  const [savingCourses, setSavingCourses] = useState(false);
  const [savingClassroomId, setSavingClassroomId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Classroom drafts keyed by aula.id
  const [classroomDrafts, setClassroomDrafts] = useState<
    Record<string, { accesoTodosModulosPermitidos: boolean; modulosHabilitados: ModuloAlumnoId[] }>
  >({});

  useEffect(() => {
    if (!selectedSchool) return;
    const norm = normalizeSchoolModuleAccess(selectedSchool.accesoModulos);
    setSchoolAllModules(norm.accesoTodosModulos);
    setSchoolSelectedModules(norm.modulosHabilitados);
    setCoursesDraft(norm.cursosConfig || {});
  }, [selectedSchool]);

  useEffect(() => {
    const nextDrafts: Record<
      string,
      { accesoTodosModulosPermitidos: boolean; modulosHabilitados: ModuloAlumnoId[] }
    > = {};
    for (const au of aulas) {
      const norm = normalizeClassroomModuleAccess(au.accesoModulos);
      nextDrafts[au.id] = {
        accesoTodosModulosPermitidos: norm.accesoTodosModulosPermitidos,
        modulosHabilitados: norm.modulosHabilitados,
      };
    }
    setClassroomDrafts(nextDrafts);
  }, [aulas]);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => {
      setFeedbackMsg((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  // School-level allowed modules from current draft (for immediate preview in Course & Classroom UI)
  const schoolEffectiveDraftModules = useMemo<ModuloAlumnoId[]>(() => {
    return schoolAllModules ? [...ALL_STUDENT_MODULES] : schoolSelectedModules;
  }, [schoolAllModules, schoolSelectedModules]);

  const schoolDraftObj: Colegio | undefined = useMemo(() => {
    if (!selectedSchool) return undefined;
    return {
      ...selectedSchool,
      accesoModulos: {
        accesoTodosModulos: schoolAllModules,
        modulosHabilitados: schoolSelectedModules,
        cursosHabilitados: CURSOS_PRIMARIA.filter((c) => coursesDraft[c]?.habilitado !== false),
        cursosConfig: coursesDraft,
      },
    };
  }, [selectedSchool, schoolAllModules, schoolSelectedModules, coursesDraft]);

  const handleToggleSchoolModule = (modId: ModuloAlumnoId) => {
    if (!canEditSchoolModules) return;
    setSchoolSelectedModules((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleSaveSchoolModules = async () => {
    if (!selectedSchool || !canEditSchoolModules) return;
    setSavingSchool(true);
    try {
      const res = await fetch(`/api/schools/${selectedSchool.id}/module-access`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          accesoTodosModulos: schoolAllModules,
          modulosHabilitados: schoolAllModules ? ALL_STUDENT_MODULES : schoolSelectedModules,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'No se pudieron guardar los módulos del centro.');
      } else {
        showToast('ok', `Acceso a módulos guardado para ${selectedSchool.nombre}.`);
        onDataUpdated();
      }
    } catch {
      showToast('err', 'Error de conexión al guardar la configuración del colegio.');
    } finally {
      setSavingSchool(false);
    }
  };

  const handleToggleCourseEnabled = (curso: string) => {
    if (!canEditCourses) return;
    setCoursesDraft((prev) => {
      const cur = prev[curso] || {
        habilitado: true,
        accesoTodosModulos: true,
        modulosHabilitados: [...ALL_STUDENT_MODULES],
      };
      return {
        ...prev,
        [curso]: {
          ...cur,
          habilitado: !cur.habilitado,
        },
      };
    });
  };

  const handleToggleCourseMode = (curso: string, useAllSchool: boolean) => {
    if (!canEditCourses) return;
    setCoursesDraft((prev) => {
      const cur = prev[curso] || {
        habilitado: true,
        accesoTodosModulos: true,
        modulosHabilitados: [...schoolEffectiveDraftModules],
      };
      return {
        ...prev,
        [curso]: {
          ...cur,
          accesoTodosModulos: useAllSchool,
          modulosHabilitados:
            useAllSchool
              ? [...ALL_STUDENT_MODULES]
              : cur.modulosHabilitados && cur.modulosHabilitados.length > 0
              ? cur.modulosHabilitados
              : [...schoolEffectiveDraftModules],
        },
      };
    });
  };

  const handleToggleCourseModule = (curso: string, modId: ModuloAlumnoId) => {
    if (!canEditCourses) return;
    setCoursesDraft((prev) => {
      const cur = prev[curso] || {
        habilitado: true,
        accesoTodosModulos: false,
        modulosHabilitados: [...schoolEffectiveDraftModules],
      };
      const existing = cur.modulosHabilitados || [];
      const nextMods = existing.includes(modId)
        ? existing.filter((m) => m !== modId)
        : [...existing, modId];
      return {
        ...prev,
        [curso]: {
          ...cur,
          accesoTodosModulos: false,
          modulosHabilitados: nextMods,
        },
      };
    });
  };

  const handleSaveCourses = async () => {
    if (!selectedSchool || !canEditCourses) return;
    setSavingCourses(true);
    try {
      const cursosHabilitados = CURSOS_PRIMARIA.filter(
        (c) => coursesDraft[c]?.habilitado !== false
      );
      const res = await fetch(`/api/schools/${selectedSchool.id}/module-access`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          cursosHabilitados,
          cursosConfig: coursesDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || 'No se pudo guardar la configuración de cursos.');
      } else {
        showToast('ok', `Cursos y coordinación de etapa guardados en ${selectedSchool.nombre}.`);
        onDataUpdated();
      }
    } catch {
      showToast('err', 'Error de conexión al guardar la configuración por cursos.');
    } finally {
      setSavingCourses(false);
    }
  };

  const handleUpdateClassroomDraft = (
    aulaId: string,
    updater: (prev: { accesoTodosModulosPermitidos: boolean; modulosHabilitados: ModuloAlumnoId[] }) => {
      accesoTodosModulosPermitidos: boolean;
      modulosHabilitados: ModuloAlumnoId[];
    }
  ) => {
    setClassroomDrafts((prev) => {
      const cur = prev[aulaId] || {
        accesoTodosModulosPermitidos: true,
        modulosHabilitados: [...ALL_STUDENT_MODULES],
      };
      return {
        ...prev,
        [aulaId]: updater(cur),
      };
    });
  };

  const handleSaveClassroomModules = async (aula: Aula) => {
    const draft = classroomDrafts[aula.id] || normalizeClassroomModuleAccess(aula.accesoModulos);
    setSavingClassroomId(aula.id);
    try {
      const res = await fetch(`/api/classrooms/${aula.id}/module-access`, {
        method: 'PUT',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast('err', data?.error || `No se pudo actualizar el aula ${aula.nombre}.`);
      } else {
        showToast('ok', `Módulos habilitados actualizados para ${aula.nombre}.`);
        onDataUpdated();
      }
    } catch {
      showToast('err', 'Error de conexión al guardar la configuración de la clase.');
    } finally {
      setSavingClassroomId(null);
    }
  };

  const aulasDelColegio = useMemo(() => {
    if (isCoordinador && !selectedSchool) {
      return [];
    }
    let list = aulas;
    if (selectedSchool) {
      list = list.filter((a) => a.colegioId === selectedSchool.id);
    }
    if (effectiveCourseFilter) {
      list = list.filter((a) => a.curso === effectiveCourseFilter);
    }
    if (focusClassroomId) {
      const focused = list.filter((a) => a.id === focusClassroomId);
      if (focused.length > 0) return focused;
    }
    if (filteredClassroomId) {
      list = list.filter((a) => a.id === filteredClassroomId);
    }
    if (isProfesor) {
      const fullActorName = `${currentUser.nombre || ''} ${currentUser.apellidos || ''}`.trim().toLowerCase();
      const assigned = list.filter(
        (a) =>
          a.profesorId === currentUser.id ||
          a.id === currentUser.aulaId ||
          (!a.profesorId &&
            Boolean(
              a.tutorNombre &&
                fullActorName &&
                a.tutorNombre.trim().toLowerCase() === fullActorName
            ))
      );
      return assigned;
    }
    return list;
  }, [aulas, selectedSchool, effectiveCourseFilter, focusClassroomId, filteredClassroomId, isProfesor, isCoordinador, currentUser]);

  return (
    <div className="space-y-6">
      {/* Banner resumen y selector de colegio para roles multi-centro */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                Control de Acceso a Módulos del Alumnado
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Los alumnos solo verán en el menú superior y en la página principal los módulos habilitados en su centro, curso y clase.
              </p>
            </div>
          </div>

          {scopedColegios.length > 1 && canEditSchoolModules && (
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200 shrink-0">
              <Building className="w-4 h-4 text-slate-500 ml-1" />
              <select
                value={selectedSchool?.id || ''}
                onChange={(e) => setSelectedSchoolId(e.target.value)}
                className="bg-white px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 text-slate-900 cursor-pointer"
              >
                {scopedColegios.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.nombre} ({col.localidad})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {feedbackMsg && (
          <div
            className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
              feedbackMsg.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {feedbackMsg.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* NIVEL 1: COLEGIO (Editable por Super Admin / Resp. Institución; informativo para Coordinador y Profesor) */}
        {selectedSchool && (
          <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/70 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-[10px] font-black uppercase">
                  Nivel 1 · Centro Escolar
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  {selectedSchool.nombre}
                </h4>
              </div>
              <span className="text-xs font-bold text-slate-600">
                {schoolAllModules
                  ? `Acceso completo (${ALL_STUDENT_MODULES.length}/${ALL_STUDENT_MODULES.length} módulos)`
                  : `${schoolSelectedModules.length}/${ALL_STUDENT_MODULES.length} módulos seleccionados`}
              </span>
            </div>

            {canEditSchoolModules ? (
              <>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSchoolAllModules(true)}
                    className={`px-4 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                      schoolAllModules
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Todos los módulos ({ALL_STUDENT_MODULES.length}/{ALL_STUDENT_MODULES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSchoolAllModules(false)}
                    className={`px-4 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                      !schoolAllModules
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Seleccionar módulos específicos
                  </button>
                </div>

                {!schoolAllModules && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {MODULOS_ALUMNO_CATALOGO.map((mod) => {
                      const active = schoolSelectedModules.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => handleToggleSchoolModule(mod.id)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          <span className="text-xl leading-none mt-0.5">{mod.icono}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-extrabold text-xs truncate">{mod.nombreCorto}</span>
                              <span
                                className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                                  active
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {active ? 'ON' : 'OFF'}
                              </span>
                            </div>
                            <p className="text-[10px] opacity-80 truncate mt-0.5">{mod.criterio}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingSchool}
                    onClick={handleSaveSchoolModules}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {savingSchool ? 'Guardando...' : 'Guardar Configuración del Colegio'}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500 font-semibold mr-1">
                  Habilitados por el centro:
                </span>
                {resolveSchoolAllowedModules(selectedSchool).map((modId) => {
                  const meta = MODULOS_ALUMNO_CATALOGO.find((m) => m.id === modId);
                  return (
                    <span
                      key={modId}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700"
                    >
                      <span>{meta?.icono}</span>
                      <span>{meta?.nombreCorto}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* NIVEL 2: CURSOS POR COORDINACIÓN DE ETAPA */}
      {selectedSchool && canEditCourses && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[10px] font-black uppercase mb-1">
                <Layers className="w-3 h-3" />
                <span>Nivel 2 · Coordinación de Etapa</span>
              </div>
              <h4 className="font-extrabold text-slate-900 text-base font-['Fredoka']">
                Cursos Habilitados en {selectedSchool.nombre}
              </h4>
              <p className="text-xs text-slate-500">
                Elige qué cursos de Educación Primaria tienen acceso y, si lo deseas, personaliza qué módulos utiliza cada curso.
              </p>
            </div>

            <button
              type="button"
              disabled={savingCourses}
              onClick={handleSaveCourses}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
            >
              {savingCourses ? 'Guardando...' : 'Guardar Configuración de Cursos'}
            </button>
          </div>

          <div
            className={`grid gap-3 ${
              cursosVisibles.length === 1
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {cursosVisibles.map((curso) => {
              const cfg = coursesDraft[curso] || {
                habilitado: true,
                accesoTodosModulos: true,
                modulosHabilitados: [...ALL_STUDENT_MODULES],
              };
              const isEnabled = cfg.habilitado !== false;
              const useAllFromSchool = cfg.accesoTodosModulos !== false;
              const { modules: courseEffective } = resolveCourseAllowedModules(schoolDraftObj, curso);
              const isExpanded = expandedCourse === curso;

              return (
                <div
                  key={curso}
                  className={`rounded-2xl border p-4 transition-all space-y-3 ${
                    isEnabled
                      ? 'bg-white border-slate-200 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GraduationCap
                        className={`w-4 h-4 ${isEnabled ? 'text-indigo-600' : 'text-slate-400'}`}
                      />
                      <span className="font-extrabold text-sm text-slate-900">{curso}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleCourseEnabled(curso)}
                      className={`px-3 py-1 rounded-xl text-[11px] font-black border cursor-pointer transition-colors ${
                        isEnabled
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {isEnabled ? 'Curso Activo' : 'Deshabilitado'}
                    </button>
                  </div>

                  {isEnabled ? (
                    <>
                      <div className="flex items-center justify-between text-[11px] text-slate-600">
                        <span>
                          {useAllFromSchool
                            ? `Hereda del centro (${courseEffective.length} módulos)`
                            : `Personalizado (${courseEffective.length} módulos)`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setExpandedCourse(isExpanded ? null : curso)}
                          className="font-bold text-indigo-600 hover:underline cursor-pointer"
                        >
                          {isExpanded ? 'Ocultar' : 'Personalizar'}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="pt-2 border-t border-slate-100 space-y-2.5">
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleCourseMode(curso, true)}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-black border cursor-pointer ${
                                useAllFromSchool
                                  ? 'bg-indigo-600 text-white border-indigo-700'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Todos los del colegio
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleCourseMode(curso, false)}
                              className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-black border cursor-pointer ${
                                !useAllFromSchool
                                  ? 'bg-indigo-600 text-white border-indigo-700'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              Elegir por curso
                            </button>
                          </div>

                          {!useAllFromSchool && (
                            <div className="grid grid-cols-2 gap-1.5">
                              {MODULOS_ALUMNO_CATALOGO.map((mod) => {
                                const allowedBySchool = schoolEffectiveDraftModules.includes(mod.id);
                                const checked = (cfg.modulosHabilitados || []).includes(mod.id);
                                return (
                                  <button
                                    key={mod.id}
                                    type="button"
                                    disabled={!allowedBySchool}
                                    onClick={() => handleToggleCourseModule(curso, mod.id)}
                                    title={
                                      allowedBySchool
                                        ? mod.titulo
                                        : 'Deshabilitado a nivel de centro'
                                    }
                                    className={`px-2 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
                                      !allowedBySchool
                                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                        : checked
                                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 cursor-pointer'
                                        : 'bg-white border-slate-200 text-slate-500 cursor-pointer hover:bg-slate-50'
                                    }`}
                                  >
                                    <span>{mod.icono}</span>
                                    <span className="truncate flex-1 text-left">{mod.nombreCorto}</span>
                                    {!allowedBySchool && <Lock className="w-3 h-3 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-[11px] text-rose-700 font-semibold">
                      Los alumnos de {curso} no verán módulos activos hasta habilitar este curso.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* NIVEL 3: CLASE / AULA (PROFESORADO Y COORDINACIÓN) */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase mb-1">
              <School className="w-3 h-3" />
              <span>Nivel 3 · Profesorado y Clases</span>
            </div>
            <h4 className="font-extrabold text-slate-900 text-base font-['Fredoka']">
              Módulos Habilitados por Clase / Aula
            </h4>
            <p className="text-xs text-slate-500">
              Habilita qué módulos pueden ver y abrir los alumnos de cada clase (dentro de los autorizados por el colegio y su curso).
            </p>
          </div>
        </div>

        {aulasDelColegio.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-xs font-bold text-slate-500">
            {isProfesor
              ? 'No tienes aulas asignadas con los filtros seleccionados para configurar.'
              : 'No hay aulas en este centro que coincidan con los filtros seleccionados.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {aulasDelColegio.map((aula) => {
              const draft = classroomDrafts[aula.id] || {
                accesoTodosModulosPermitidos: true,
                modulosHabilitados: [...ALL_STUDENT_MODULES],
              };
              const tempAula: Aula = { ...aula, accesoModulos: draft };
              const {
                courseEnabled,
                courseModules,
                modules: effectiveModules,
              } = resolveClassroomAllowedModules(tempAula, schoolDraftObj || selectedSchool);
              const isCustom = !draft.accesoTodosModulosPermitidos;

              return (
                <div
                  key={aula.id}
                  className="border border-slate-200 rounded-3xl p-4 sm:p-5 bg-slate-50/50 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-base">{aula.nombre}</span>
                        <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2 py-0.5 rounded-lg">
                          {aula.curso}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tutor/a: <strong>{aula.tutorNombre || 'Sin asignar'}</strong>
                      </p>
                    </div>

                    <span
                      className={`text-[11px] font-black px-2.5 py-1 rounded-xl border ${
                        !courseEnabled
                          ? 'bg-rose-100 text-rose-800 border-rose-200'
                          : effectiveModules.length > 0
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}
                    >
                      {!courseEnabled
                        ? 'Curso deshabilitado'
                        : `${effectiveModules.length} visibles al alumno`}
                    </span>
                  </div>

                  {!courseEnabled ? (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-semibold flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>
                        El curso <strong>{aula.curso}</strong> está deshabilitado actualmente desde coordinación de etapa.
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateClassroomDraft(aula.id, () => ({
                              accesoTodosModulosPermitidos: true,
                              modulosHabilitados: [...ALL_STUDENT_MODULES],
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition-colors ${
                            !isCustom
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          Todos los permitidos ({courseModules.length})
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateClassroomDraft(aula.id, (prev) => ({
                              accesoTodosModulosPermitidos: false,
                              modulosHabilitados:
                                prev.accesoTodosModulosPermitidos
                                  ? [...courseModules]
                                  : prev.modulosHabilitados,
                            }))
                          }
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black border cursor-pointer transition-colors ${
                            isCustom
                              ? 'bg-indigo-600 text-white border-indigo-700'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          Elegir módulos de esta clase
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {MODULOS_ALUMNO_CATALOGO.map((mod) => {
                          const allowedAbove = courseModules.includes(mod.id);
                          const isChecked = isCustom
                            ? draft.modulosHabilitados.includes(mod.id) && allowedAbove
                            : allowedAbove;

                          return (
                            <button
                              key={mod.id}
                              type="button"
                              disabled={!allowedAbove}
                              onClick={() =>
                                handleUpdateClassroomDraft(aula.id, (prev) => {
                                  const baseList = prev.accesoTodosModulosPermitidos
                                    ? [...courseModules]
                                    : [...prev.modulosHabilitados];
                                  const exists = baseList.includes(mod.id);
                                  const nextList = exists
                                    ? baseList.filter((m) => m !== mod.id)
                                    : [...baseList, mod.id];
                                  return {
                                    accesoTodosModulosPermitidos: false,
                                    modulosHabilitados: nextList,
                                  };
                                })
                              }
                              title={
                                allowedAbove
                                  ? `${mod.titulo} (${isChecked ? 'Habilitado' : 'Oculto para esta clase'})`
                                  : 'Deshabilitado por centro o coordinación de etapa'
                              }
                              className={`p-2 rounded-xl border text-left transition-all flex items-center gap-1.5 ${
                                !allowedAbove
                                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isChecked
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 cursor-pointer shadow-2xs'
                                  : 'bg-white border-slate-200 text-slate-500 cursor-pointer hover:bg-slate-100'
                              }`}
                            >
                              <span className="text-sm leading-none">{mod.icono}</span>
                              <span className="text-[11px] font-bold truncate flex-1">
                                {mod.nombreCorto}
                              </span>
                              {!allowedAbove ? (
                                <Lock className="w-3 h-3 shrink-0 text-slate-400" />
                              ) : (
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${
                                    isChecked ? 'bg-emerald-500' : 'bg-slate-300'
                                  }`}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                          <span>Los candados dependen del centro o curso</span>
                        </span>
                        <button
                          type="button"
                          disabled={savingClassroomId === aula.id}
                          onClick={() => handleSaveClassroomModules(aula)}
                          className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black cursor-pointer disabled:opacity-50"
                        >
                          {savingClassroomId === aula.id ? 'Guardando...' : 'Guardar Clase'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
