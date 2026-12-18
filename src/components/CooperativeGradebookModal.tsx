import React, { useState, useEffect } from 'react';
import {
  Users,
  X,
  Sparkles,
  CheckCircle2,
  Star,
  RefreshCw,
  BookOpen,
  Award,
  History,
} from 'lucide-react';
import {
  GradoSemaforo,
  ModoTrabajo,
  MiembroEquipo,
  SesionEquipoCooperativo,
} from '../types/assessment';
import {
  AreaCurricular,
  CompetenciaEspecifica,
  GRADOS_SEMAFORO_CURRICULAR,
} from '../data/lomloeData';
import {
  getRolesPorModo,
} from './WorkModeSelector';
import { AlumnoFila } from './LomloeGradebookView';
import { SemaforoDot } from './SemaforoDot';
import { getOculuxAuthHeaders } from '../utils/authHeaders';

interface CooperativeGradebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  alumnosRegistrados: AlumnoFila[];
  area: AreaCurricular;
  cursoActual: string;
  trimestreActual: number;
  nombresEvidencias: string[];
  numEvidenciasPorComp?: Record<string, number>;
  onAplicarCalificacionGrupal: (
    alumnosIds: string[],
    competenciaId: string,
    evIndex: number,
    grado: GradoSemaforo,
    sesionData: SesionEquipoCooperativo
  ) => void;
}

const MAPA_GRADOS: Record<string, typeof GRADOS_SEMAFORO_CURRICULAR.VERDE> = {
  Verde: GRADOS_SEMAFORO_CURRICULAR.VERDE,
  Amarillo: GRADOS_SEMAFORO_CURRICULAR.AMARILLO,
  Naranja: GRADOS_SEMAFORO_CURRICULAR.NARANJA,
  Rojo: GRADOS_SEMAFORO_CURRICULAR.ROJO,
};

export const CooperativeGradebookModal: React.FC<CooperativeGradebookModalProps> = ({
  isOpen,
  onClose,
  alumnosRegistrados,
  area,
  cursoActual,
  trimestreActual,
  nombresEvidencias: _nombresEvidencias,
  numEvidenciasPorComp = {},
  onAplicarCalificacionGrupal,
}) => {
  const [modo, setModo] = useState<ModoTrabajo>('trio');
  const rolesDefinidos = getRolesPorModo(modo);

  // Alumnos seleccionados para los roles del equipo (mapeo rolIndex -> alumnoId)
  const [equipoAlumnos, setEquipoAlumnos] = useState<string[]>(['', '', '', '']);

  // Sección 1: Evidencia Curricular
  const [selectedCompId, setSelectedCompId] = useState<string>(
    area.competencias[0]?.id || 'lengua_ce3'
  );
  const [selectedEvIndex, setSelectedEvIndex] = useState<number>(0);
  const [selectedGrado, setSelectedGrado] = useState<GradoSemaforo>('Verde');

  // Sección 2: Competencias Clave (CPSAA / CCL)
  const [puntuacionTurnos, setPuntuacionTurnos] = useState<number>(5);
  const [puntuacionConsenso, setPuntuacionConsenso] = useState<number>(5);
  const [puntuacionResolucion, setPuntuacionResolucion] = useState<number>(5);
  const [semaforoCohesion, setSemaforoCohesion] = useState<GradoSemaforo>('Verde');
  const [observaciones, setObservaciones] = useState<string>(
    'Excelente nivel de debate y co-responsabilidad en torno a la ficha en papel y el soporte digital.'
  );

  // Historial de sesiones registradas
  const [sesionesPrevias, setSesionesPrevias] = useState<SesionEquipoCooperativo[]>([]);
  const [vistaPestana, setVistaPestana] = useState<'evaluar' | 'historial'>('evaluar');
  const [feedbackGuardado, setFeedbackGuardado] = useState(false);
  const [errorEquipo, setErrorEquipo] = useState<string | null>(null);

  // Inicializar alumnos al abrir el modal o cambiar el modo
  useEffect(() => {
    if (!isOpen) return;

    // Cargar historial desde el backend
    fetch('/api/cooperative-sessions', { headers: getOculuxAuthHeaders() })
      .then((r) => r.json())
      .then((data) => {
        if (data?.sessions && Array.isArray(data.sessions)) {
          setSesionesPrevias(data.sessions);
        }
      })
      .catch(() => {
        try {
          const local = localStorage.getItem('oculux_cooperative_sessions');
          if (local) setSesionesPrevias(JSON.parse(local));
        } catch {}
      });

    // Autoasignar los primeros alumnos si están vacíos
    if (alumnosRegistrados.length > 0) {
      const numNecesarios = modo === 'cuarteto' ? 4 : modo === 'trio' ? 3 : 2;
      setEquipoAlumnos((prev) => {
        const nuevo = [...prev];
        for (let i = 0; i < numNecesarios; i++) {
          if (!nuevo[i] || !alumnosRegistrados.some((a) => a.id === nuevo[i])) {
            const disponibles = alumnosRegistrados.filter(
              (a) => !nuevo.slice(0, i).includes(a.id)
            );
            nuevo[i] = disponibles[0]?.id || alumnosRegistrados[i % alumnosRegistrados.length]?.id || '';
          }
        }
        return nuevo;
      });
    }
  }, [isOpen, modo, alumnosRegistrados]);

  if (!isOpen) return null;

  const numIntegrantes = modo === 'cuarteto' ? 4 : modo === 'trio' ? 3 : 2;

  // Manejar cambio de alumno para un rol
  const handleCambiarAlumnoRol = (slotIndex: number, alumnoId: string) => {
    const nuevo = [...equipoAlumnos];
    nuevo[slotIndex] = alumnoId;
    setEquipoAlumnos(nuevo);
  };

  // Botón para rotar roles rápidamente (Kagan)
  const handleRotarRolesEquipo = () => {
    const actuales = equipoAlumnos.slice(0, numIntegrantes);
    if (actuales.length < 2) return;
    const rotados = [actuales[actuales.length - 1], ...actuales.slice(0, actuales.length - 1)];
    const nuevo = [...equipoAlumnos];
    for (let i = 0; i < numIntegrantes; i++) {
      nuevo[i] = rotados[i];
    }
    setEquipoAlumnos(nuevo);
  };

  // Auto-completar comentarios pedagógicos rápidos
  const plantillasComentarios = [
    'Debate enriquecedor con rotación fluida y escucha empática.',
    'Excelente uso del Cuaderno y modelado CPA por parte del Modelizador y Verificador antes de pulsar.',
    'Gran consenso y verificación sistemática de todas las hipótesis del grupo.',
    'Buen trabajo cooperativo, se sugiere reforzar el turno de palabra en debates activos.',
  ];

  // Aplicar calificación al cuaderno
  const handleGuardarEvaluacionEquipo = async () => {
    setErrorEquipo(null);
    const idsValidos = equipoAlumnos
      .slice(0, numIntegrantes)
      .filter((id) => Boolean(id) && alumnosRegistrados.some((a) => a.id === id));

    if (idsValidos.length < 2) {
      setErrorEquipo('Selecciona al menos 2 integrantes del equipo antes de guardar.');
      return;
    }

    const miembrosGenerados: MiembroEquipo[] = rolesDefinidos.map((def, idx) => {
      const alId = equipoAlumnos[idx];
      const alObj = alumnosRegistrados.find((a) => a.id === alId);
      return {
        alumnoId: alId,
        alumnoNombre: alObj ? alObj.nombre : `Alumno ${idx + 1}`,
        rolId: def.id,
        rolNombre: def.nombre,
        rolIcono: def.icono,
        rolResponsabilidad: def.responsabilidad,
        rolColor: def.color,
        rol: def.nombre,
        icono: def.icono,
        responsabilidad: def.responsabilidad,
        color: def.color,
      };
    });

    const nuevaSesion: SesionEquipoCooperativo = {
      id: `coop_${Date.now()}`,
      fecha: new Date().toISOString(),
      curso: cursoActual,
      trimestre: trimestreActual,
      areaId: area.id,
      misionId: 'evaluacion_aula',
      misionNivel: 1,
      actividadTitulo: `Evaluación de Equipo - ${area.nombre}`,
      misionTitulo: `Evaluación de Equipo - ${area.nombre}`,
      modo,
      miembros: miembrosGenerados,
      consensoValidado: true,
      calificacionSemaforo: selectedGrado,
      calificacionCompetencial: {
        competenciaId: selectedCompId,
        evidenciaIndex: selectedEvIndex,
        gradoSemaforo: selectedGrado,
      },
      evaluacionCompetenciasClave: {
        calificacionSemaforo: semaforoCohesion,
        semaforoTrabajoEquipo: semaforoCohesion,
        respetoTurnos: puntuacionTurnos,
        dialogoConsenso: puntuacionConsenso,
        resolucionColaborativa: puntuacionResolucion,
        observaciones,
        fecha: new Date().toISOString(),
      },
    };

    // Guardar en el backend
    try {
      await fetch('/api/cooperative-session', {
        method: 'POST',
        headers: getOculuxAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(nuevaSesion),
      });
    } catch {}

    // Guardar localmente
    try {
      const prev = [...sesionesPrevias, nuevaSesion];
      setSesionesPrevias(prev);
      localStorage.setItem('oculux_cooperative_sessions', JSON.stringify(prev));
    } catch {}

    // Notificar al componente padre de LomloeGradebookView
    onAplicarCalificacionGrupal(
      idsValidos,
      selectedCompId,
      selectedEvIndex,
      selectedGrado,
      nuevaSesion
    );

    setFeedbackGuardado(true);
    setTimeout(() => {
      setFeedbackGuardado(false);
      onClose();
    }, 1200);
  };

  const compActiva: CompetenciaEspecifica =
    area.competencias.find((c) => c.id === selectedCompId) || area.competencias[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white text-slate-900 rounded-2xl sm:rounded-3xl max-w-4xl w-full border border-slate-200 shadow-2xl h-[92vh] sm:h-[88vh] flex flex-col overflow-hidden">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between bg-slate-900 text-white px-4 sm:px-6 py-3 shrink-0 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
              <Users className="w-4 h-4" />
            </span>
            <h3 className="text-sm sm:text-lg font-black font-['Fredoka'] text-white truncate">
              Equipos Cooperativos (Kagan)
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex bg-slate-800 p-0.5 rounded-xl border border-slate-700">
              <button
                type="button"
                onClick={() => setVistaPestana('evaluar')}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  vistaPestana === 'evaluar'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Evaluar
              </button>
              <button
                type="button"
                onClick={() => setVistaPestana('historial')}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1 cursor-pointer ${
                  vistaPestana === 'historial'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>({sesionesPrevias.length})</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="min-h-[34px] min-w-[34px] rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTENIDO PRINCIPAL */}
        <div className="overflow-y-auto overscroll-contain flex-1 min-h-0 p-4 sm:p-6 space-y-5">
          {errorEquipo && (
            <div className="bg-rose-50 border border-rose-300 text-rose-900 px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2">
              <span>{errorEquipo}</span>
              <button
                type="button"
                onClick={() => setErrorEquipo(null)}
                className="text-rose-700 hover:text-rose-950 font-black cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}
          {vistaPestana === 'evaluar' ? (
            <>
              {/* 1. SELECTOR DE TAMAÑO Y ROLES */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <span>👥 Modalidad y Tamaño del Equipo</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleRotarRolesEquipo}
                    className="text-xs font-black text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-xl flex items-center gap-1 transition-all cursor-pointer border border-indigo-200"
                    title="Rotar de rol a los alumnos asignados"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Rotar Roles Kagan</span>
                  </button>
                </div>

                {/* Botones de selección de modo */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModo('copiloto')}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      modo === 'copiloto'
                        ? 'border-indigo-600 bg-indigo-50/80 shadow-md ring-2 ring-indigo-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">👫</span>
                      <strong className="text-xs font-black text-slate-900">Pareja (Copiloto)</strong>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      2 alumnos: Lector/Modelizador y Verificador con co-evaluación.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModo('trio')}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      modo === 'trio'
                        ? 'border-indigo-600 bg-indigo-50/80 shadow-md ring-2 ring-indigo-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">🧩</span>
                      <strong className="text-xs font-black text-slate-900">Trío Cooperativo</strong>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      3 alumnos: Lector/Modelizador, Calculista y Verificador.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModo('cuarteto')}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      modo === 'cuarteto'
                        ? 'border-indigo-600 bg-indigo-50/80 shadow-md ring-2 ring-indigo-400/30'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xl">👥</span>
                      <strong className="text-xs font-black text-slate-900">Cuarteto (PDI / Mesa)</strong>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      4 alumnos: Lector, Modelizador, Calculista y Verificador.
                    </p>
                  </button>
                </div>

                {/* Asignación de cada Alumno al Rol correspondiente */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                  {rolesDefinidos.map((def, idx) => (
                    <div
                      key={def.id}
                      className={`p-3.5 rounded-2xl border-2 space-y-2 ${
                        idx === 0
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : idx === 1
                          ? 'bg-indigo-50/70 border-indigo-300'
                          : idx === 2
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-rose-50/70 border-rose-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                          <span>{def.icono}</span>
                          <span>{def.nombre}</span>
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 shadow-2xs">
                          Puesto {idx + 1}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 leading-tight">
                        {def.responsabilidad}
                      </p>
                      <select
                        value={equipoAlumnos[idx] || ''}
                        onChange={(e) => handleCambiarAlumnoRol(idx, e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-2xs"
                      >
                        <option value="">-- Seleccionar Alumno --</option>
                        {alumnosRegistrados.map((al) => (
                          <option key={al.id} value={al.id}>
                            {al.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. SECCIÓN: EVIDENCIA COMPETENCIAL DE ÁREA */}
              <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-xl bg-amber-100 text-amber-800">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <h4 className="text-sm font-black text-slate-900 font-['Fredoka']">
                      1. Evidencia Competencial de Área ({area.nombre})
                    </h4>
                  </div>
                  <span className="text-[11px] font-black text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                    Aplica a los {numIntegrantes} alumnos simultáneamente
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Competencia Específica:
                    </label>
                    <select
                      value={selectedCompId}
                      onChange={(e) => {
                        const nextCompId = e.target.value;
                        setSelectedCompId(nextCompId);
                        const nextMax = Math.max(3, numEvidenciasPorComp[nextCompId] ?? 3);
                        if (selectedEvIndex >= nextMax) {
                          setSelectedEvIndex(0);
                        }
                      }}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-2xs"
                    >
                      {area.competencias.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                          {comp.codigo}: {comp.nombre}
                        </option>
                      ))}
                    </select>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {compActiva?.descriptores?.map((cc: string) => (
                        <span
                          key={cc}
                          className="text-[9px] font-black px-1.5 py-0.5 rounded bg-slate-200 text-slate-800"
                        >
                          {cc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Evidencia del Trimestre:
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {Array.from(
                        { length: Math.max(3, numEvidenciasPorComp[selectedCompId] ?? 3) },
                        (_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedEvIndex(idx)}
                            className={`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${
                              selectedEvIndex === idx
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-black shadow-xs'
                                : 'border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-100'
                            }`}
                          >
                            <span className="block text-xs font-black">E{idx + 1}</span>
                            <span className="text-[9px] text-slate-500 truncate block">
                              {idx === 0
                                ? 'Oral / Digital'
                                : idx === 1
                                ? 'Cuaderno PDF'
                                : idx === 2
                                ? 'Observación'
                                : 'Extra'}
                            </span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Selector Semafórico Táctil Grande */}
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-2">
                    Calificación Semafórica (Grado de Adquisición):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(['Rojo', 'Naranja', 'Amarillo', 'Verde'] as GradoSemaforo[]).map((grado) => {
                      if (!grado) return null;
                      const info = MAPA_GRADOS[grado];
                      const isSelected = selectedGrado === grado;
                      return (
                        <button
                          key={grado}
                          type="button"
                          onClick={() => setSelectedGrado(grado)}
                          className={`p-3 rounded-2xl border-3 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                            grado === 'Verde'
                              ? 'bg-green-700 border-green-800 text-white'
                              : grado === 'Amarillo'
                              ? 'bg-green-300 border-green-400 text-slate-950'
                              : grado === 'Naranja'
                              ? 'bg-yellow-400 border-yellow-500 text-slate-950'
                              : 'bg-red-600 border-red-700 text-white'
                          } ${
                            isSelected
                              ? 'ring-4 ring-slate-900 scale-102 shadow-lg'
                              : 'opacity-85 hover:opacity-100 hover:scale-101'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-sm font-black">
                            <SemaforoDot grado={grado} size="sm" />
                            <span>{info.etiqueta}</span>
                          </div>
                          <span className="text-[10px] font-extrabold opacity-90">
                            Equiv: {info.rangoNota}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3. SECCIÓN: EVALUACIÓN DE COMPETENCIAS CLAVE (CPSAA / CCL) */}
              <div className="bg-indigo-50/60 border-2 border-indigo-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-xl bg-indigo-100 text-indigo-800">
                      <Award className="w-4 h-4" />
                    </span>
                    <h4 className="text-sm font-black text-slate-900 font-['Fredoka']">
                      2. Evaluación de Competencias Clave (CPSAA / CCL) • Trabajo en Equipo
                    </h4>
                  </div>
                  <span className="text-[11px] font-black text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Cohesión y Cooperación
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {/* Criterio 1 */}
                  <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">1. Respeto de Turnos (CCL)</span>
                      <span className="text-xs font-black text-amber-600">{puntuacionTurnos}/5 ⭐</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      Escucha activa, no interrumpir al Lector/Calculista ni arrebatar el material o dispositivo.
                    </p>
                    <div className="flex gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPuntuacionTurnos(val)}
                          className="p-1 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              val <= puntuacionTurnos ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Criterio 2 */}
                  <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">2. Cuaderno y Diálogo (CPSAA)</span>
                      <span className="text-xs font-black text-amber-600">{puntuacionConsenso}/5 ⭐</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      El Modelizador plasma el esquema CPA o gráfico en papel y fundamenta la estrategia.
                    </p>
                    <div className="flex gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPuntuacionConsenso(val)}
                          className="p-1 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              val <= puntuacionConsenso ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Criterio 3 */}
                  <div className="bg-white rounded-xl p-3 border border-indigo-100 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">3. Consenso Final (CC)</span>
                      <span className="text-xs font-black text-amber-600">{puntuacionResolucion}/5 ⭐</span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      El Verificador comprueba unidades y sentido del resultado asegurando el acuerdo grupal.
                    </p>
                    <div className="flex gap-1 pt-1">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setPuntuacionResolucion(val)}
                          className="p-1 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              val <= puntuacionResolucion ? 'fill-amber-400 text-amber-500' : ''
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Valoración Semafórica Global de Trabajo en Equipo */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Semáforo de Cohesión y Clima de Equipo:
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {(['Rojo', 'Naranja', 'Amarillo', 'Verde'] as GradoSemaforo[]).map((grado) => {
                      if (!grado) return null;
                      const desc =
                        grado === 'Verde'
                          ? 'Excelente Cohesión'
                          : grado === 'Amarillo'
                          ? 'Buen Trabajo'
                          : grado === 'Naranja'
                          ? 'En Desarrollo'
                          : 'Requiere Mediación';
                      const isSel = semaforoCohesion === grado;
                      return (
                        <button
                          key={grado}
                          type="button"
                          onClick={() => setSemaforoCohesion(grado)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 border-2 transition-all cursor-pointer ${
                            grado === 'Verde'
                              ? isSel
                                ? 'bg-green-700 text-white border-green-800 shadow-xs'
                                : 'bg-green-100 text-green-950 border-green-400'
                              : grado === 'Amarillo'
                              ? isSel
                                ? 'bg-green-300 text-slate-950 border-green-500 shadow-xs'
                                : 'bg-green-50 text-green-950 border-green-300'
                              : grado === 'Naranja'
                              ? isSel
                                ? 'bg-yellow-400 text-slate-950 border-yellow-500 shadow-xs'
                                : 'bg-yellow-50 text-yellow-950 border-yellow-300'
                              : isSel
                              ? 'bg-red-600 text-white border-red-700 shadow-xs'
                              : 'bg-red-50 text-red-900 border-red-300'
                          }`}
                        >
                          <SemaforoDot grado={grado} size="xs" />
                          <span>{desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Observaciones y Sugerencias Rápidas */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Observaciones Pedagógicas del Maestro:
                  </label>
                  <textarea
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    rows={2}
                    className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl p-2.5 text-xs focus:ring-2 focus:ring-indigo-500 shadow-2xs"
                    placeholder="Escribe anotaciones sobre la dinámica cooperativa del grupo..."
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {plantillasComentarios.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setObservaciones(p)}
                        className="text-[10px] bg-white hover:bg-indigo-100 text-slate-600 hover:text-indigo-900 border border-slate-200 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                      >
                        + {p.substring(0, 36)}...
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* PESTAÑA: HISTORIAL DE SESIONES COOPERATIVAS */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 font-['Fredoka']">
                  Historial de Dinámicas Cooperativas en el Aula ({sesionesPrevias.length})
                </h4>
                <span className="text-xs text-slate-500 font-medium">
                  {cursoActual} • {trimestreActual}º Trimestre
                </span>
              </div>

              {sesionesPrevias.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <p className="text-slate-500 text-sm font-bold">
                    Aún no hay sesiones cooperativas registradas.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Realiza una evaluación en equipo para comenzar a archivar evidencias.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sesionesPrevias.map((s, idx) => {
                    const gradoColor = s.calificacionCompetencial?.gradoSemaforo || s.calificacionSemaforo || 'Verde';
                    const semaforoInfo = MAPA_GRADOS[gradoColor] || MAPA_GRADOS.Verde;
                    return (
                      <div
                        key={s.id || idx}
                        className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3 hover:border-indigo-300 transition-colors"
                      >
                        <div className="flex items-start justify-between flex-wrap gap-2 border-b border-slate-100 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">
                              {s.modo === 'cuarteto' ? '👥' : s.modo === 'trio' ? '🧩' : '👫'}
                            </span>
                            <div>
                              <strong className="text-xs font-black text-slate-900 block font-['Fredoka']">
                                {s.misionTitulo || s.actividadTitulo || `Sesión Cooperativa (${s.modo.toUpperCase()})`}
                              </strong>
                              <span className="text-[10px] text-slate-500">
                                {new Date(s.fecha).toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-xl text-[11px] font-black flex items-center gap-1.5 ${
                                gradoColor === 'Verde'
                                  ? 'bg-green-700 text-white'
                                  : gradoColor === 'Amarillo'
                                  ? 'bg-green-300 text-slate-950'
                                  : gradoColor === 'Naranja'
                                  ? 'bg-yellow-400 text-slate-950'
                                  : 'bg-red-600 text-white'
                              }`}
                            >
                              <SemaforoDot grado={gradoColor as GradoSemaforo} size="xs" />
                              <span>Nota: {semaforoInfo.etiqueta}</span>
                            </span>
                          </div>
                        </div>

                        {/* Miembros y Roles */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {s.miembros.map((m, mIdx) => (
                            <div
                              key={mIdx}
                              className="bg-slate-50 rounded-xl p-2 border border-slate-200 text-center"
                            >
                              <span className="text-base block">{m.rolIcono || m.icono}</span>
                              <strong className="text-[11px] font-black text-slate-900 block truncate">
                                {m.alumnoNombre}
                              </strong>
                              <span className="text-[9px] text-slate-500 block truncate">
                                {m.rolNombre || m.rol}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Observaciones de Competencias Clave */}
                        {s.evaluacionCompetenciasClave && (
                          <div className="bg-indigo-50/50 rounded-xl p-2.5 text-xs text-slate-700 flex items-center justify-between gap-2 border border-indigo-100">
                            <span className="text-[11px] font-semibold italic">
                              "{s.evaluacionCompetenciasClave.observaciones || 'Buen desempeño colectivo'}"
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-black bg-white px-2 py-0.5 rounded-md border border-indigo-200 text-indigo-900">
                                Clima: {s.evaluacionCompetenciasClave.semaforoTrabajoEquipo || s.evaluacionCompetenciasClave.calificacionSemaforo || 'Verde'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* PIE Y ACCIONES */}
        <div className="border-t border-slate-200 px-4 sm:px-6 py-3 bg-white flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            {vistaPestana === 'evaluar' && (
              <span>
                Asigna a: <strong>{equipoAlumnos.slice(0, numIntegrantes).filter(Boolean).length}</strong> alumnos simultáneamente en el Cuaderno de Calificación.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
            >
              Cerrar
            </button>

            {vistaPestana === 'evaluar' && (
              <button
                type="button"
                onClick={handleGuardarEvaluacionEquipo}
                disabled={feedbackGuardado}
                className={`w-full sm:w-auto px-6 py-2.5 rounded-2xl font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  feedbackGuardado
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-600 to-indigo-600 hover:scale-102 active:scale-95 text-white'
                }`}
              >
                {feedbackGuardado ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>¡Calificación y Sesión Guardadas!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Aplicar al Cuaderno y Registrar</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
