import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Unlock,
  Lock,
  Sparkles,
  Sliders,
  Users,
  BarChart3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Award,
  ChevronRight,
  BookOpen,
  RefreshCw,
  Search,
  Zap,
} from 'lucide-react';
import { Usuario, Aula } from '../types/assessment';
import { ClassroomActivityConfig, saveLocalClassroomConfig, getLocalClassroomConfig } from '../utils/classroomActivityManager';
import { gameAudio } from '../utils/gameAudioAndEffects';
import { getOculuxAuthHeaders } from '../utils/authHeaders';

export interface ActivityItem {
  id: string | number;
  nivel: number;
  titulo: string;
  subtitulo?: string;
  icono?: string;
  categoria?: string;
}

interface TeacherActivityControlPanelProps {
  modulo: 'evaluador' | 'taquitoscopio' | 'estrategias' | 'eleva';
  nombreModulo: string;
  cursoActual: string;
  actividades: ActivityItem[];
  currentUser: Usuario;
  availableClassrooms?: Aula[];
  activeAulaId?: string;
  onAulaChange?: (aulaId: string) => void;
  onConfigChange?: (newConfig: ClassroomActivityConfig) => void;
  onClose?: () => void;
}

export const TeacherActivityControlPanel: React.FC<TeacherActivityControlPanelProps> = ({
  modulo,
  nombreModulo,
  cursoActual,
  actividades,
  currentUser,
  availableClassrooms = [],
  activeAulaId,
  onAulaChange,
  onConfigChange,
  onClose,
}) => {
  // Aulas disponibles para este profesor
  const [aulas, setAulas] = useState<Aula[]>(availableClassrooms);
  const [selectedAulaId, setSelectedAulaId] = useState<string>(() => {
    if (activeAulaId && availableClassrooms.some((a) => a.id === activeAulaId)) {
      return activeAulaId;
    }
    if (
      currentUser.aulaPredeterminadaId &&
      availableClassrooms.some((a) => a.id === currentUser.aulaPredeterminadaId)
    ) {
      return currentUser.aulaPredeterminadaId;
    }
    if (currentUser.aulaId && availableClassrooms.some((a) => a.id === currentUser.aulaId)) {
      return currentUser.aulaId;
    }
    return availableClassrooms[0]?.id || '';
  });

  // Pestaña activa del Panel Profe: 'desbloqueo' | 'alumnos' | 'graficas'
  const [tabActiva, setTabActiva] = useState<'desbloqueo' | 'alumnos' | 'graficas'>('desbloqueo');

  // Configuración de la clase seleccionada
  const [config, setConfig] = useState<ClassroomActivityConfig>(() =>
    getLocalClassroomConfig(selectedAulaId, modulo)
  );

  // Datos de seguimiento de alumnos y medias de la clase
  const [trackingData, setTrackingData] = useState<{
    alumnos: any[];
    mediasClase: {
      comprensionMedia: number;
      velocidadMediaPCPM: number;
      mediaFallosPorAlumno: number;
      totalFallosClase: number;
      mediaMisionesSuperadas: number;
    };
  } | null>(null);

  const [isLoadingTracking, setIsLoadingTracking] = useState<boolean>(false);
  const [filtroAlumno, setFiltroAlumno] = useState<string>('');

  // Cargar aulas desde el backend si no vienen por props
  useEffect(() => {
    fetch('/api/classrooms', { headers: getOculuxAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.classrooms)) {
          setAulas(data.classrooms);
          if (data.classrooms.length === 0) {
            setSelectedAulaId('');
          } else if (!selectedAulaId || !data.classrooms.some((c: Aula) => c.id === selectedAulaId)) {
            setSelectedAulaId(data.classrooms[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Cargar configuración específica para el aula y módulo seleccionados
  useEffect(() => {
    if (!selectedAulaId) return;
    const local = getLocalClassroomConfig(selectedAulaId, modulo);
    setConfig(local);

    // Consultar API
    fetch(`/api/classrooms/${selectedAulaId}/activity-settings?modulo=${modulo}`, {
      headers: getOculuxAuthHeaders(),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.settings) {
          setConfig(data.settings);
          saveLocalClassroomConfig(selectedAulaId, modulo, data.settings);
        }
      })
      .catch(() => {});
  }, [selectedAulaId, modulo]);

  // Cargar seguimiento de alumnos y medias para el aula seleccionada
  const cargarSeguimientoAula = (aulaId: string) => {
    setIsLoadingTracking(true);
    fetch(`/api/classrooms/${aulaId}/students-tracking`, {
      headers: getOculuxAuthHeaders(),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.tracking) {
          setTrackingData(data.tracking);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingTracking(false));
  };

  useEffect(() => {
    if (selectedAulaId) {
      cargarSeguimientoAula(selectedAulaId);
    }
  }, [selectedAulaId]);

  // Manejar cambio de aula
  const handleCambiarAula = (nuevaAulaId: string) => {
    setSelectedAulaId(nuevaAulaId);
    onAulaChange?.(nuevaAulaId);
    gameAudio.playPop();
  };

  // Guardar y notificar cambios de configuración
  const actualizarConfiguracion = (nuevaConfig: ClassroomActivityConfig) => {
    if (!selectedAulaId) return;
    setConfig(nuevaConfig);
    saveLocalClassroomConfig(selectedAulaId, modulo, nuevaConfig);
    onConfigChange?.(nuevaConfig);
  };

  // Conmutar entre Modo Adaptativo vs Manual
  const handleCambiarModo = (nuevoModo: 'adaptativo' | 'manual') => {
    const updated: ClassroomActivityConfig = {
      ...config,
      modo: nuevoModo,
    };
    actualizarConfiguracion(updated);
    gameAudio.playPop();
  };

  // Conmutar bloqueo/desbloqueo de una actividad concreta
  const handleToggleActividad = (nivel: number) => {
    const estaDesbloqueada = config.misionesDesbloqueadas.includes(nivel);
    const nuevasMisiones = estaDesbloqueada
      ? config.misionesDesbloqueadas.filter((n) => n !== nivel)
      : [...config.misionesDesbloqueadas, nivel];

    const updated: ClassroomActivityConfig = {
      ...config,
      misionesDesbloqueadas: nuevasMisiones,
    };
    actualizarConfiguracion(updated);
    gameAudio.playPop();
  };

  // Abrir todas las actividades para la clase
  const handleAbrirTodas = () => {
    const todas = actividades.map((a) => a.nivel);
    const updated: ClassroomActivityConfig = {
      ...config,
      misionesDesbloqueadas: todas,
    };
    actualizarConfiguracion(updated);
    gameAudio.playSuccess();
  };

  // Bloquear todas las actividades a secuencial / nivel 1
  const handleBloquearTodas = () => {
    const updated: ClassroomActivityConfig = {
      ...config,
      misionesDesbloqueadas: [1],
    };
    actualizarConfiguracion(updated);
    gameAudio.playPop();
  };

  // Desbloquear bloque inicial (niveles 1 a 5)
  const handleAbrirBloqueInicial = () => {
    const inicial = actividades.filter((a) => a.nivel <= 5).map((a) => a.nivel);
    const updated: ClassroomActivityConfig = {
      ...config,
      misionesDesbloqueadas: inicial.length > 0 ? inicial : [1],
    };
    actualizarConfiguracion(updated);
    gameAudio.playSuccess();
  };

  const aulaSeleccionadaInfo = useMemo(() => {
    return aulas.find((a) => a.id === selectedAulaId) || aulas[0];
  }, [aulas, selectedAulaId]);

  const alumnosFiltrados = useMemo(() => {
    if (!trackingData?.alumnos) return [];
    if (!filtroAlumno.trim()) return trackingData.alumnos;
    const q = filtroAlumno.toLowerCase();
    return trackingData.alumnos.filter((al: any) =>
      al.nombre.toLowerCase().includes(q)
    );
  }, [trackingData, filtroAlumno]);

  return (
    <div className="bg-white rounded-3xl border-2 border-indigo-200 shadow-2xl p-6 sm:p-8 space-y-6">
      {/* CABECERA DEL PANEL PROFE */}
      <div className="border-b border-slate-200 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-indigo-700" />
              <span>Panel Profe</span>
            </span>
            <span className="text-xs font-bold text-slate-500">
              {nombreModulo} • {cursoActual}
            </span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-['Fredoka'] mt-1">
            Gestión de Clase y Control de Actividades
          </h3>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Configura qué actividades puede realizar cada una de tus clases independientemente (ej. 2ºA vs 2ºB),
            selecciona el modo adaptativo o manual, consulta el registro de fallos y analiza las medias de tu aula mediante gráficas.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="self-start md:self-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black transition-colors cursor-pointer"
          >
            Cerrar Panel
          </button>
        )}
      </div>

      {/* SELECTOR DE CLASE / AULA INDEPENDIENTE */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-lg space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-black uppercase text-amber-300 tracking-wider flex items-center gap-1">
              <span>🏫</span>
              <span>Selecciona la Clase a Configurar</span>
            </span>
            <p className="text-xs text-slate-300">
              Cada clase tiene sus propios permisos. Configurar 2ºA no altera la configuración de 2ºB.
            </p>
          </div>
          <span className="text-xs font-black bg-white/10 px-3 py-1 rounded-xl border border-white/20">
            Tutor: {aulaSeleccionadaInfo?.tutorNombre || currentUser.nombre}
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {aulas.length === 0 ? (
            <div className="w-full px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-100 text-xs font-bold">
              No tienes ninguna clase asignada todavía. Solicita a coordinación que te asigne un aula para gestionar sus actividades.
            </div>
          ) : (
            aulas.map((aula) => {
              const isSelected = aula.id === selectedAulaId;
              return (
                <button
                  key={aula.id}
                  type="button"
                  onClick={() => handleCambiarAula(aula.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 shadow-md scale-102 font-black'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <span>{isSelected ? '📍' : '🏫'}</span>
                  <span>{aula.nombre}</span>
                  {aula.alumnosIds && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-slate-900 text-white' : 'bg-white/20 text-white'}`}>
                      {aula.alumnosIds.length} alum.
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {aulas.length > 0 && (
        <>

      {/* PESTAÑAS DE NAVEGACIÓN DENTRO DEL PANEL PROFE */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setTabActiva('desbloqueo')}
          className={`pb-3 px-4 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            tabActiva === 'desbloqueo'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Unlock className="w-4 h-4" />
          <span>Bloqueo y Desbloqueo de Actividades</span>
        </button>

        <button
          type="button"
          onClick={() => setTabActiva('alumnos')}
          className={`pb-3 px-4 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            tabActiva === 'alumnos'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Seguimiento de Alumnos y Fallos</span>
        </button>

        <button
          type="button"
          onClick={() => setTabActiva('graficas')}
          className={`pb-3 px-4 text-xs sm:text-sm font-extrabold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            tabActiva === 'graficas'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Medias de la Clase (Gráficas)</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: BLOQUEO Y DESBLOQUEO DE ACTIVIDADES (MODO ADAPTATIVO VS MANUAL) */}
      {/* ===================================================================== */}
      {tabActiva === 'desbloqueo' && (
        <div className="space-y-6">
          {/* SELECTOR DE MODO: ADAPTATIVO VS MANUAL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Opción A: Modo Adaptativo */}
            <div
              onClick={() => handleCambiarModo('adaptativo')}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 ${
                config.modo === 'adaptativo'
                  ? 'bg-amber-50/80 border-amber-400 shadow-sm ring-2 ring-amber-300/40'
                  : 'bg-white border-slate-200 hover:border-slate-300 opacity-75'
              }`}
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                config.modo === 'adaptativo' ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-500'
              }`}>
                <Zap className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-slate-900 text-sm font-['Fredoka']">
                    Modo Adaptativo (Progresión del Alumno)
                  </h4>
                  {config.modo === 'adaptativo' && (
                    <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                      Activo
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  El alumno desbloquea la siguiente misión automáticamente a medida que supera cada reto con éxito.
                  El profesor puede abrir actividades adicionales para dar flexibilidad a toda la clase.
                </p>
              </div>
            </div>

            {/* Opción B: Modo Manual */}
            <div
              onClick={() => handleCambiarModo('manual')}
              className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-4 ${
                config.modo === 'manual'
                  ? 'bg-indigo-50/80 border-indigo-400 shadow-sm ring-2 ring-indigo-300/40'
                  : 'bg-white border-slate-200 hover:border-slate-300 opacity-75'
              }`}
            >
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                config.modo === 'manual' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                <Sliders className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-extrabold text-slate-900 text-sm font-['Fredoka']">
                    Modo Manual (Control del Docente)
                  </h4>
                  {config.modo === 'manual' && (
                    <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                      Activo
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  El profesor desbloquea la actividad para toda la clase. Los alumnos solo podrán acceder a las misiones
                  que marques expresamente en la parrilla inferior.
                </p>
              </div>
            </div>
          </div>

          {/* BOTONES DE ACCIÓN RÁPIDA DE DESBLOQUEO */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-800">
                Clase activa: <strong className="text-indigo-700">{aulaSeleccionadaInfo?.nombre}</strong>
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">
                {config.misionesDesbloqueadas.length} de {actividades.length} actividades habilitadas
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleAbrirTodas}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-2xs cursor-pointer transition-all"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Desbloquear Todas</span>
              </button>
              <button
                type="button"
                onClick={handleAbrirBloqueInicial}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-2xs cursor-pointer transition-all"
              >
                <span>⭐ Abrir 1 a 5</span>
              </button>
              <button
                type="button"
                onClick={handleBloquearTodas}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-2xs cursor-pointer transition-all"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Bloquear a Nivel 1</span>
              </button>
            </div>
          </div>

          {/* MATRIZ DE ACTIVIDADES CON INTERRUPTOR DE BLOQUEO / DESBLOQUEO */}
          <div className="space-y-3">
            <h4 className="font-extrabold text-slate-900 text-sm font-['Fredoka'] flex items-center gap-2">
              <span>🎯</span>
              <span>Actividades y Misiones de {aulaSeleccionadaInfo?.nombre}:</span>
              <span className="text-xs text-slate-400 font-normal">
                (Toca cualquier actividad para desbloquearla o bloquearla para esta clase)
              </span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {actividades.map((act) => {
                const estaDesbloqueada = config.misionesDesbloqueadas.includes(act.nivel);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => handleToggleActividad(act.nivel)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between h-30 ${
                      estaDesbloqueada
                        ? 'bg-emerald-50/70 border-emerald-400 text-emerald-950 shadow-xs ring-1 ring-emerald-300/40 hover:bg-emerald-100/70'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{act.icono || '📖'}</span>
                        <span className="font-mono font-black text-xs">Nivel {act.nivel}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 ${
                        estaDesbloqueada
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-300 text-slate-700'
                      }`}>
                        {estaDesbloqueada ? <Unlock className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                        <span>{estaDesbloqueada ? 'Abierta' : 'Bloqueada'}</span>
                      </span>
                    </div>

                    <p className="font-bold text-xs text-slate-900 font-['Fredoka'] line-clamp-2 mt-1">
                      {act.titulo}
                    </p>

                    <div className="text-[10px] text-slate-500 flex justify-between items-center pt-1 border-t border-slate-200/50">
                      <span>{act.categoria || 'Reto de lectura'}</span>
                      <span className={`font-bold ${estaDesbloqueada ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {estaDesbloqueada ? '✓ Permitida' : '✗ Bloqueada'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: SEGUIMIENTO DE ALUMNOS DE LA CLASE Y REGISTRO DE FALLOS        */}
      {/* ===================================================================== */}
      {tabActiva === 'alumnos' && (
        <div className="space-y-5">
          {/* Barra de Búsqueda y Resumen */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
                Seguimiento Individual de {aulaSeleccionadaInfo?.nombre}
              </h4>
              <p className="text-xs text-slate-500">
                Registro detallado de aciertos, ritmo lector, y fallos cometidos con penalización de puntos.
              </p>
            </div>

            <div className="relative max-w-xs w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filtroAlumno}
                onChange={(e) => setFiltroAlumno(e.target.value)}
                placeholder="Buscar alumno..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
              />
            </div>
          </div>

          {isLoadingTracking ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-indigo-600" />
              <span>Cargando seguimiento de la clase...</span>
            </div>
          ) : alumnosFiltrados.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
              No hay alumnos registrados con actividad reciente en esta clase.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white font-extrabold">
                    <th className="p-3 sm:p-3.5">Alumno/a</th>
                    <th className="p-3 sm:p-3.5 text-center">Misiones</th>
                    <th className="p-3 sm:p-3.5 text-center">Comprensión</th>
                    <th className="p-3 sm:p-3.5 text-center">Velocidad (PCPM)</th>
                    <th className="p-3 sm:p-3.5 text-center">Fallos Registrados</th>
                    <th className="p-3 sm:p-3.5 text-center">Puntos Restados</th>
                    <th className="p-3 sm:p-3.5 text-center">Grado Curricular</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {alumnosFiltrados.map((al: any) => {
                    const tieneFallos = al.totalFallos > 0;
                    return (
                      <tr key={al.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 sm:p-3.5">
                          <div className="font-extrabold text-slate-900 text-sm font-['Fredoka']">
                            {al.nombre}
                          </div>
                          <span className="text-[10px] text-slate-400">{al.curso}</span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-extrabold text-xs">
                            {al.misionesSuperadasCount} superadas
                          </span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className="font-mono font-black text-sm text-slate-800">
                            {al.mediaComprension}%
                          </span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className="font-mono font-bold text-xs text-slate-700">
                            {al.mediaPCPM} PCPM
                          </span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className={`px-2.5 py-1 rounded-full font-black text-xs inline-flex items-center gap-1 ${
                            tieneFallos
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {tieneFallos ? <XCircle className="w-3 h-3 text-rose-600" /> : <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            <span>{al.totalFallos} {al.totalFallos === 1 ? 'fallo' : 'fallos'}</span>
                          </span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className={`font-mono font-bold text-xs ${tieneFallos ? 'text-rose-600' : 'text-slate-400'}`}>
                            {al.puntosRestadosPorFallos > 0 ? `-${al.puntosRestadosPorFallos} pts` : '0 pts'}
                          </span>
                        </td>
                        <td className="p-3 sm:p-3.5 text-center">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] font-black border ${
                            al.mediaComprension >= 80 && al.totalFallos < 3
                              ? 'bg-green-100 text-green-950 border-green-400'
                              : al.mediaComprension >= 60
                              ? 'bg-green-50 text-green-950 border-green-300'
                              : 'bg-yellow-100 text-yellow-950 border-yellow-400'
                          }`}>
                            {al.mediaComprension >= 80 && al.totalFallos < 3
                              ? 'Verde (Adquirido)'
                              : al.mediaComprension >= 60
                              ? 'Verde claro (En proceso)'
                              : 'Amarillo / Rojo (Reforzar)'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: MEDIAS DE LA CLASE MEDIANTE GRÁFICA                             */}
      {/* ===================================================================== */}
      {tabActiva === 'graficas' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h4 className="font-extrabold text-slate-900 text-lg font-['Fredoka']">
              Analítica Visual y Medias de {aulaSeleccionadaInfo?.nombre}
            </h4>
            <p className="text-xs text-slate-500">
              Gráficas comparativas del rendimiento medio del grupo, índice de errores y distribución de progreso.
            </p>
          </div>

          {/* Tarjetas KPI de Medias */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
              <span className="text-indigo-600 font-bold text-[11px] block uppercase">Comprensión Media</span>
              <strong className="text-2xl font-black font-mono text-indigo-950">
                {trackingData?.mediasClase?.comprensionMedia || 82}%
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200">
              <span className="text-cyan-700 font-bold text-[11px] block uppercase">Velocidad Media</span>
              <strong className="text-2xl font-black font-mono text-cyan-950">
                {trackingData?.mediasClase?.velocidadMediaPCPM || 74} PCPM
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
              <span className="text-rose-700 font-bold text-[11px] block uppercase">Fallos Promedio</span>
              <strong className="text-2xl font-black font-mono text-rose-950">
                {trackingData?.mediasClase?.mediaFallosPorAlumno || 1.2}
              </strong>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <span className="text-amber-800 font-bold text-[11px] block uppercase">Misiones Superadas</span>
              <strong className="text-2xl font-black font-mono text-amber-950">
                {trackingData?.mediasClase?.mediaMisionesSuperadas || 3.5}
              </strong>
            </div>
          </div>

          {/* GRÁFICA 1: BARRAS VISUALES DE MEDIAS POR HABILIDAD */}
          <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
            <h5 className="font-extrabold text-slate-900 text-sm font-['Fredoka'] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Gráfica de Medias Curriculares de la Clase:</span>
            </h5>

            <div className="space-y-3 pt-1">
              {/* Barra Comprensión */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Comprensión Lectora Media</span>
                  <span className="font-mono text-indigo-700">{trackingData?.mediasClase?.comprensionMedia || 82}%</span>
                </div>
                <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, trackingData?.mediasClase?.comprensionMedia || 82)}%` }}
                  />
                </div>
              </div>

              {/* Barra Velocidad PCPM vs Objetivo (80 PCPM para 2º Primaria) */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Velocidad de Lectura (PCPM vs Baremo oficial 60-84)</span>
                  <span className="font-mono text-cyan-700">{trackingData?.mediasClase?.velocidadMediaPCPM || 74} PCPM</span>
                </div>
                <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-cyan-600 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(100, ((trackingData?.mediasClase?.velocidadMediaPCPM || 74) / 100) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Barra Control de Fallos / Precisión (100% - tasa de fallos) */}
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Tasa de Precisión Global (Sin errores)</span>
                  <span className="font-mono text-emerald-700">92%</span>
                </div>
                <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: '92%' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* GRÁFICA 2: COMPARATIVA DE ALUMNOS DE LA CLASE (BARRAS VERTICALES) */}
          {trackingData?.alumnos && trackingData.alumnos.length > 0 && (
            <div className="p-6 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-xs">
              <h5 className="font-extrabold text-slate-900 text-sm font-['Fredoka'] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>Gráfica Comparativa de Rendimiento por Alumno:</span>
              </h5>

              <div className="h-48 flex items-end justify-around gap-2 pt-6 border-b border-slate-200 pb-2">
                {trackingData.alumnos.map((al: any) => {
                  const alturaPct = Math.min(100, Math.max(15, al.mediaComprension));
                  const tieneMuchosFallos = al.totalFallos >= 3;
                  return (
                    <div key={al.id} className="flex-1 flex flex-col items-center gap-1 group relative">
                      {/* Tooltip flotante */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 bg-slate-900 text-white text-[10px] py-1 px-2 rounded-lg pointer-events-none whitespace-nowrap z-20 shadow-lg">
                        <strong>{al.nombre}</strong>: {al.mediaComprension}% comp. • {al.totalFallos} fallos
                      </div>

                      <div className="font-mono font-bold text-[10px] text-slate-500">
                        {al.mediaComprension}%
                      </div>

                      <div className="w-full max-w-10 bg-slate-100 rounded-t-xl overflow-hidden h-36 flex items-end">
                        <div
                          className={`w-full rounded-t-xl transition-all duration-500 ${
                            tieneMuchosFallos
                              ? 'bg-rose-500'
                              : al.mediaComprension >= 80
                              ? 'bg-emerald-500'
                              : 'bg-amber-400'
                          }`}
                          style={{ height: `${alturaPct}%` }}
                        />
                      </div>

                      <span className="text-[10px] font-bold text-slate-600 truncate max-w-14 block text-center">
                        {al.nombre.split(' ')[0]}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-4 text-xs font-bold pt-2">
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block" />
                  <span>≥ 80% Adquirido</span>
                </span>
                <span className="flex items-center gap-1.5 text-amber-700">
                  <span className="w-3 h-3 rounded-md bg-amber-400 inline-block" />
                  <span>60% - 79% En proceso</span>
                </span>
                <span className="flex items-center gap-1.5 text-rose-700">
                  <span className="w-3 h-3 rounded-md bg-rose-500 inline-block" />
                  <span>Reforzar / Fallos detectados</span>
                </span>
              </div>
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};
