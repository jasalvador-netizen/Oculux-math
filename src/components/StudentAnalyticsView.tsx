import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart2,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Filter,
  Gauge,
  Info,
  Layers,
  Mic,
  Puzzle,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  GradoSemaforo,
  RegistroProgresoAlumno,
  Usuario,
} from '../types/assessment';
import { AlumnoFilaSafe } from '../utils/gameStateGuard';
import {
  AlumnoAnaliticaConsolidada,
  calcularAnaliticaAlumno,
  construirCatalogoAlumnos,
  DiagnosticoReglaLocal,
  EntradaAlumnoCatalogo,
  generarCsvInformeIndividualAlumno,
  generarHtmlInformeIndividualAlumno,
  MetricaCognitiva,
  ModuloAnaliticaKey,
  NivelCognitivoKey,
  ResumenModuloAlumno,
} from '../utils/studentAnalyticsEngine';
import {
  descargarDocumentoImprimible,
} from '../utils/printDownloadHelper';
import { getOculuxAuthHeaders } from '../utils/authHeaders';

interface StudentAnalyticsViewProps {
  currentUser: Usuario;
  cursoActual: string;
  trimestreActual: number;
  availableUsers: Usuario[];
  alumnosCuaderno: AlumnoFilaSafe[];
  selectedStudentRef?: { id?: string; nombre?: string } | null;
  onClearSelectedStudent?: () => void;
  embedded?: boolean;
  externalColegioId?: string;
  externalAulaId?: string;
  externalCursoFiltro?: string;
  allowedCursos?: string[];
}

type CognitiveTabFilter = 'consolidado' | 'comprension_oral' | 'estrategias_lectoras' | 'modulos';

function SemaforoEstadoPill({ grado }: { grado: GradoSemaforo }) {
  if (grado === 'Verde') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-100 text-green-950 border border-green-400 text-xs font-bold whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-green-700 shrink-0" />
        <span>Verde · Adquirida</span>
      </span>
    );
  }
  if (grado === 'Amarillo') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-50 text-green-950 border border-green-300 text-xs font-bold whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-green-600 shrink-0" />
        <span>Verde claro · En Proceso</span>
      </span>
    );
  }
  if (grado === 'Naranja') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-yellow-100 text-yellow-950 border border-yellow-400 text-xs font-bold whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-yellow-700 shrink-0" />
        <span>Amarillo · Iniciado</span>
      </span>
    );
  }
  if (grado === 'Rojo') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-900 border border-red-300 text-xs font-bold whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span>Rojo · No Iniciado</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold whitespace-nowrap">
      <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
      <span>Sin evaluar</span>
    </span>
  );
}

function EvidenciaSlotChip({ grado, label }: { grado: GradoSemaforo; label: string }) {
  const styles: Record<Exclude<GradoSemaforo, null>, { bg: string; icon: string; title: string }> = {
    Verde: { bg: 'bg-green-700 text-white border-green-800', icon: '✓', title: 'Verde · Adquirida (9-10)' },
    Amarillo: { bg: 'bg-green-300 text-slate-950 border-green-400', icon: '◐', title: 'Verde claro · En Proceso (7-8)' },
    Naranja: { bg: 'bg-yellow-400 text-slate-950 border-yellow-500', icon: '△', title: 'Amarillo · Iniciado (5-6)' },
    Rojo: { bg: 'bg-red-600 text-white border-red-700', icon: '!', title: 'Rojo · No Iniciado (1-4)' },
  };
  if (!grado) {
    return (
      <span
        title={`${label}: No evaluada (excluida de la media)`}
        className="inline-flex items-center justify-center w-8 h-7 rounded-md bg-slate-100 text-slate-400 border border-slate-200 text-[11px] font-bold tabular-nums"
      >
        —
      </span>
    );
  }
  const s = styles[grado];
  return (
    <span
      title={`${label}: ${s.title}`}
      className={`inline-flex items-center justify-center gap-0.5 px-1.5 h-7 rounded-md border text-[11px] font-extrabold tabular-nums ${s.bg}`}
    >
      <span>{s.icon}</span>
      <span>{label}</span>
    </span>
  );
}

export const StudentAnalyticsView: React.FC<StudentAnalyticsViewProps> = ({
  currentUser,
  cursoActual,
  trimestreActual,
  availableUsers,
  alumnosCuaderno,
  selectedStudentRef,
  onClearSelectedStudent,
  embedded = false,
  externalColegioId,
  externalAulaId,
  externalCursoFiltro,
  allowedCursos,
}) => {
  const [progresos, setProgresos] = useState<RegistroProgresoAlumno[]>([]);
  const [usuariosApi, setUsuariosApi] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [cursoFiltro, setCursoFiltro] = useState<string>(externalCursoFiltro || 'Todos');
  const [selectedStudentKey, setSelectedStudentKey] = useState<string>('');
  const [cognitiveTab, setCognitiveTab] = useState<CognitiveTabFilter>('consolidado');
  const [hoveredPpmIdx, setHoveredPpmIdx] = useState<number | null>(null);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const printableContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (externalCursoFiltro !== undefined) {
      setCursoFiltro(externalCursoFiltro || 'Todos');
    }
  }, [externalCursoFiltro]);

  // Cargar datos en bruto desde API local del aula (sin enviar jamás datos a APIs externas)
  useEffect(() => {
    let mounted = true;
    setProgresos([]);
    setUsuariosApi([]);
    setCargando(true);
    const headers = getOculuxAuthHeaders();
    Promise.all([
      fetch('/api/progress', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/users?rol=alumno', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([progRes, usersRes]) => {
        if (!mounted) return;
        if (progRes?.progress && Array.isArray(progRes.progress)) {
          setProgresos(progRes.progress);
        }
        if (usersRes?.users && Array.isArray(usersRes.users)) {
          setUsuariosApi(usersRes.users);
        }
      })
      .finally(() => {
        if (mounted) setCargando(false);
      });
    return () => {
      mounted = false;
    };
  }, [currentUser.id, currentUser.rol]);

  // Combinar usuarios locales con usuarios del servidor sin duplicar
  const usuariosConsolidados = useMemo(() => {
    const map = new Map<string, Usuario>();
    for (const u of availableUsers || []) map.set(u.id, u);
    for (const u of usuariosApi || []) map.set(u.id, u);
    return Array.from(map.values());
  }, [availableUsers, usuariosApi]);

  const scopedAlumnosCuaderno = useMemo(() => {
    if (externalColegioId || externalAulaId) return [];
    if (currentUser.rol === 'profesor') {
      const allowedIds = new Set(usuariosConsolidados.map((u) => u.id));
      const allowedNames = new Set(
        usuariosConsolidados.map((u) => `${u.nombre || ''} ${u.apellidos || ''}`.trim().toLowerCase())
      );
      return (alumnosCuaderno || []).filter(
        (al) => allowedIds.has(al.id) || allowedNames.has(al.nombre.trim().toLowerCase())
      );
    }
    return alumnosCuaderno;
  }, [externalColegioId, externalAulaId, currentUser.rol, usuariosConsolidados, alumnosCuaderno]);

  // Catálogo unificado y anonimizado de alumnado
  const catalogoAlumnos = useMemo(
    () =>
      construirCatalogoAlumnos({
        usuarios: usuariosConsolidados,
        alumnosCuaderno: scopedAlumnosCuaderno,
        cursoFiltro,
        colegioId: externalColegioId || undefined,
        aulaId: externalAulaId || undefined,
      }),
    [usuariosConsolidados, scopedAlumnosCuaderno, cursoFiltro, externalColegioId, externalAulaId]
  );

  // Resolver selección externa si el docente pulsó un alumno en el Cuaderno o lista de clase
  useEffect(() => {
    if (!selectedStudentRef || catalogoAlumnos.length === 0) return;

    const targetId = selectedStudentRef.id?.trim().toLowerCase();
    const targetName = selectedStudentRef.nombre?.trim().toLowerCase();

    const matched = catalogoAlumnos.find((a) => {
      if (targetId && (a.id.toLowerCase() === targetId || a.filaCuaderno?.id.toLowerCase() === targetId)) {
        return true;
      }
      if (targetName) {
        const normA = a.nombreReal.toLowerCase();
        return normA === targetName || normA.startsWith(targetName) || targetName.startsWith(normA);
      }
      return false;
    });

    if (matched) {
      setSelectedStudentKey(matched.key);
      if (cursoFiltro !== 'Todos' && matched.curso !== cursoFiltro) {
        setCursoFiltro('Todos');
      }
    }
  }, [selectedStudentRef, catalogoAlumnos, cursoFiltro]);

  // Asegurar que siempre haya un alumno seleccionado por defecto
  useEffect(() => {
    if (catalogoAlumnos.length === 0) return;
    if (!selectedStudentKey || !catalogoAlumnos.some((a) => a.key === selectedStudentKey)) {
      setSelectedStudentKey(catalogoAlumnos[0].key);
    }
  }, [catalogoAlumnos, selectedStudentKey]);

  const alumnoSeleccionado: EntradaAlumnoCatalogo | null = useMemo(
    () => catalogoAlumnos.find((a) => a.key === selectedStudentKey) || catalogoAlumnos[0] || null,
    [catalogoAlumnos, selectedStudentKey]
  );

  // Cálculo instantáneo y puro en memoria con useMemo (cero latencia al cambiar de alumno)
  const analitica: AlumnoAnaliticaConsolidada | null = useMemo(() => {
    if (!alumnoSeleccionado) return null;
    return calcularAnaliticaAlumno({
      alumno: alumnoSeleccionado,
      progresos,
    });
  }, [alumnoSeleccionado, progresos]);

  // Reset hovered PPM index when changing student
  useEffect(() => {
    setHoveredPpmIdx(null);
  }, [selectedStudentKey]);

  const handleDescargarHtml = () => {
    if (!analitica) return;
    const htmlInforme = generarHtmlInformeIndividualAlumno(analitica, trimestreActual);
    descargarDocumentoImprimible(
      `Informe_${analitica.codigoJugador}_${analitica.curso}_T${trimestreActual}`,
      htmlInforme
    );
    setExportFeedback('Informe HTML individual descargado.');
    setTimeout(() => setExportFeedback(null), 3500);
  };

  const handleDescargarCsv = () => {
    if (!analitica) return;
    const csv = generarCsvInformeIndividualAlumno(analitica, trimestreActual);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analitica_${analitica.codigoJugador}_T${trimestreActual}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setExportFeedback('Datos exportados en CSV seguro.');
    setTimeout(() => setExportFeedback(null), 3500);
  };

  // Datos cognitivos activos según pestaña seleccionada
  const metricasCognitivasActivas: MetricaCognitiva[] = useMemo(() => {
    if (!analitica) return [];
    const source =
      cognitiveTab === 'comprension_oral'
        ? analitica.desgloseCognitivo.comprensionOral
        : cognitiveTab === 'estrategias_lectoras'
        ? analitica.desgloseCognitivo.estrategiasLectoras
        : analitica.desgloseCognitivo.consolidado;
    return (['LITERAL', 'INFERENCIAL', 'GLOBAL'] as NivelCognitivoKey[]).map((k) => source[k]);
  }, [analitica, cognitiveTab]);

  // Lista de módulos para la vista comparativa de todos los módulos
  const modulosLista: ResumenModuloAlumno[] = useMemo(() => {
    if (!analitica) return [];
    return [
      analitica.sesionesPorModulo.gimnasio,
      analitica.sesionesPorModulo.eleva,
      analitica.sesionesPorModulo.comprension_oral,
      analitica.sesionesPorModulo.oido_maestro,
      analitica.sesionesPorModulo.estrategias_lectoras,
      analitica.sesionesPorModulo.subo_nivel,
      analitica.sesionesPorModulo.taquitoscopio,
      analitica.sesionesPorModulo.detective,
      analitica.sesionesPorModulo.diario_lector,
    ];
  }, [analitica]);

  return (
    <div className="space-y-6 pb-8">
      {/* Barra superior de selección de alumno, filtro de curso y privacidad */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {!embedded && (
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-['Fredoka']">
                Analítica Individual por Alumno
              </h2>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Filtro por curso */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 min-h-[42px]">
              <Filter className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                value={cursoFiltro}
                onChange={(e) => {
                  setCursoFiltro(e.target.value);
                  onClearSelectedStudent?.();
                }}
                aria-label="Filtrar alumnos por curso"
                className="bg-transparent text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer py-1.5"
              >
                <option value="Todos">{allowedCursos ? 'Todos mis cursos' : 'Todos los cursos'}</option>
                {(allowedCursos || ['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria']).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Selector instantáneo de alumno (alias + código RGPD y nombre docente para identificación en aula) */}
            <div className="flex items-center gap-2 bg-indigo-50/70 border border-indigo-200 rounded-xl px-3 min-h-[42px] min-w-[230px]">
              <UserCheck className="w-4 h-4 text-indigo-700 shrink-0" />
              <select
                value={alumnoSeleccionado?.key || ''}
                onChange={(e) => {
                  setSelectedStudentKey(e.target.value);
                  onClearSelectedStudent?.();
                }}
                aria-label="Seleccionar alumno para ver su analítica individual"
                className="bg-transparent text-xs sm:text-sm font-extrabold text-indigo-950 focus:outline-none cursor-pointer w-full py-1.5"
              >
                {catalogoAlumnos.length === 0 ? (
                  <option value="">Sin alumnos en este curso</option>
                ) : (
                  catalogoAlumnos.map((a) => (
                    <option key={a.key} value={a.key}>
                      {a.aliasAnonimo} ({a.codigoJugador}) — {a.nombreReal} · {a.curso}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>
      </section>

      {cargando && !analitica ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm font-semibold text-slate-500">
          Calculando métricas individuales locales…
        </div>
      ) : !analitica ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-base font-bold text-slate-800">
            No hay alumnos disponibles para el filtro «{cursoFiltro}».
          </p>
          <p className="text-xs text-slate-500">
            Selecciona «Todos los cursos» o añade alumnado desde el Cuaderno Docente.
          </p>
        </div>
      ) : (
        <div ref={printableContainerRef} className="space-y-6">
          {/* ================================================================ */}
          {/* BLOQUE 1: CABECERA DEL ALUMNO (ANONIMIZADA RGPD) & EXPORTACIÓN   */}
          {/* ================================================================ */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shrink-0 font-['Fredoka']">
                  {analitica.codigoJugador.replace('EXP-', '#')}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 font-['Fredoka'] truncate">
                      {analitica.aliasAnonimo}
                    </h3>
                    <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md tabular-nums">
                      {analitica.codigoJugador}
                    </span>
                    <SemaforoEstadoPill grado={analitica.gradoGlobal} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 font-medium">
                    <span className="font-bold text-slate-800">{analitica.curso}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Nota ponderada:{' '}
                      <strong className="text-slate-900 tabular-nums">
                        {analitica.notaFinalPonderada !== null
                          ? `${analitica.notaFinalPonderada.toFixed(2)} / 10`
                          : 'Sin evaluar'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {analitica.resumenDatosIncompletos.modulosEvaluados}/
                      {analitica.resumenDatosIncompletos.modulosTotales} módulos ·{' '}
                      {analitica.resumenDatosIncompletos.criteriosEvaluados}/
                      {analitica.resumenDatosIncompletos.criteriosTotales} criterios evaluados
                    </span>
                  </div>
                </div>
              </div>

              {/* Botones de Exportación Individual (solo iconos) */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDescargarHtml}
                  title="Descargar Informe HTML Offline"
                  aria-label="Descargar Informe HTML Offline"
                  className="w-[42px] h-[42px] rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Download className="w-5 h-5 text-slate-700 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={handleDescargarCsv}
                  title="Exportar CSV Seguro"
                  aria-label="Exportar CSV Seguro"
                  className="w-[42px] h-[42px] rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-300 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700 shrink-0" />
                </button>
              </div>
            </div>

            {exportFeedback && (
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{exportFeedback}</span>
              </div>
            )}
          </section>

          {/* ================================================================ */}
          {/* BLOQUE 2: 4 TARJETAS KPI PRINCIPALES                             */}
          {/* ================================================================ */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: % Global de Aciertos */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Acierto Global
                </span>
                <Target className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {analitica.tasaAciertosGlobalPct !== null
                    ? `${analitica.tasaAciertosGlobalPct}%`
                    : 'Sin datos'}
                </span>
                {analitica.tasaFallosGlobalPct !== null && (
                  <span className="text-xs font-bold text-rose-700 tabular-nums">
                    {analitica.tasaFallosGlobalPct}% fallos
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                Calculado solo sobre {analitica.resumenDatosIncompletos.modulosEvaluados} módulo(s) evaluado(s).
              </p>
            </div>

            {/* KPI 2: Ritmo de Resolución Medio (u/min + Tendencia) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ritmo de Resolución
                </span>
                <Gauge className="w-5 h-5 text-indigo-600 shrink-0" />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {analitica.velocidadLectora.ppmMedia !== null
                    ? `${analitica.velocidadLectora.ppmMedia}`
                    : 'Sin datos'}
                </span>
                {analitica.velocidadLectora.ppmMedia !== null && (
                  <span className="text-sm font-bold text-slate-500">u/min</span>
                )}
                {analitica.velocidadLectora.tendencia !== 'sin_datos' && (
                  <span
                    className={`inline-flex items-center gap-0.5 text-xs font-bold tabular-nums ${
                      analitica.velocidadLectora.tendencia === 'mejora'
                        ? 'text-emerald-700'
                        : analitica.velocidadLectora.tendencia === 'descenso'
                        ? 'text-rose-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {analitica.velocidadLectora.tendencia === 'mejora' ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : analitica.velocidadLectora.tendencia === 'descenso' ? (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                    {analitica.velocidadLectora.deltaPrimeraUltima !== null &&
                    analitica.velocidadLectora.deltaPrimeraUltima !== 0
                      ? `${analitica.velocidadLectora.deltaPrimeraUltima > 0 ? '+' : ''}${
                          analitica.velocidadLectora.deltaPrimeraUltima
                        }`
                      : 'Estable'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                Referencia {analitica.curso}: {analitica.velocidadLectora.baremoCurso.pcpmMin}–
                {analitica.velocidadLectora.baremoCurso.pcpmMax} u/min.
              </p>
            </div>

            {/* KPI 3: Mediana Tiempo de Reacción (sin atípicos >30s) */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Mediana Reacción
                </span>
                <Clock className="w-5 h-5 text-amber-600 shrink-0" />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {analitica.latenciaReaccion.medianaSegundos !== null
                    ? `${analitica.latenciaReaccion.medianaSegundos}s`
                    : 'Sin datos'}
                </span>
                {analitica.latenciaReaccion.promedioSegundos !== null && (
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    Media: {analitica.latenciaReaccion.promedioSegundos}s
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {analitica.latenciaReaccion.evaluado
                  ? `${analitica.latenciaReaccion.muestrasValidas} muestras válidas${
                      analitica.latenciaReaccion.atipicosDescartados > 0
                        ? ` · ${analitica.latenciaReaccion.atipicosDescartados} atípico(s) >30s excl.`
                        : ''
                    }`
                  : 'Sin registros cronometrados aún.'}
              </p>
            </div>

            {/* KPI 4: Misiones Completadas */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Misiones Completadas
                </span>
                <Layers className="w-5 h-5 text-violet-600 shrink-0" />
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {analitica.misionesCompletadas}
                </span>
                <span className="text-xs font-semibold text-slate-500">sesiones</span>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {Math.round(
                  modulosLista.reduce((acc, m) => acc + m.tiempoTotalSegundos, 0) / 60
                )}{' '}
                min acumulados en {analitica.resumenDatosIncompletos.modulosEvaluados} módulos activos
              </p>
            </div>
          </section>

          {/* ================================================================ */}
          {/* BLOQUE 3: GRÁFICAS LIGERAS EN SVG NATIVO                         */}
          {/*   A) Mapa Aciertos vs Fallos por Nivel Cognitivo y Módulo        */}
          {/*   B) Evolución PPM vs Baremo del Curso                           */}
          {/* ================================================================ */}
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* A) Mapa de Aciertos vs Fallos por Nivel Cognitivo y Módulo */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-['Fredoka'] flex items-center gap-2">
                      <BarChart2 className="w-5 h-5 text-indigo-600 shrink-0" />
                      <span>Aciertos vs. Fallos por Nivel Cognitivo y Módulo</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Diferencia ítems de Datos, Estrategia y Verificación sin contar módulos no evaluados.
                    </p>
                  </div>
                </div>

                {/* Selector de vista */}
                <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
                  {(
                    [
                      { id: 'consolidado', label: 'Consolidado' },
                      { id: 'comprension_oral', label: 'Salón de Juegos (CPA)' },
                      { id: 'estrategias_lectoras', label: 'Laboratorio IDEAL' },
                      { id: 'modulos', label: 'Todos los Módulos (9)' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCognitiveTab(t.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        cognitiveTab === t.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {cognitiveTab === 'modulos' ? (
                <div className="space-y-4">
                  {modulosLista.map((mod) => {
                    const ModIcon =
                      mod.modulo === 'eleva'
                        ? Mic
                        : mod.modulo === 'estrategias_lectoras'
                        ? Puzzle
                        : BookOpen;
                    const acc = mod.tasaAciertosPct ?? 0;
                    const fal = mod.tasaFallosPct ?? 0;

                    return (
                      <div key={mod.modulo} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <div className="flex items-center gap-2 font-bold text-slate-800">
                            <ModIcon className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>{mod.nombre}</span>
                            <span className="text-xs font-medium text-slate-500 tabular-nums">
                              ({mod.sesionesCompletadas} ses.)
                            </span>
                          </div>
                          {mod.evaluado ? (
                            <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                              <span className="text-emerald-700">{acc}% acierto</span>
                              <span className="text-slate-300">/</span>
                              <span className="text-rose-700">{fal}% fallo</span>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-slate-400">
                              Sin evaluar (excluido)
                            </span>
                          )}
                        </div>

                        <svg
                          viewBox="0 0 400 18"
                          className="w-full h-4 rounded-md overflow-hidden"
                          role="img"
                          aria-label={`${mod.nombre}: ${mod.evaluado ? `${acc}% acierto, ${fal}% fallo` : 'Sin evaluar'}`}
                        >
                          {mod.evaluado ? (
                            <>
                              <rect x="0" y="0" width={(acc / 100) * 400} height="18" fill="#10b981" />
                              <rect
                                x={(acc / 100) * 400}
                                y="0"
                                width={(fal / 100) * 400}
                                height="18"
                                fill="#f43f5e"
                              />
                            </>
                          ) : (
                            <rect x="0" y="0" width="400" height="18" fill="#e2e8f0" />
                          )}
                        </svg>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  {metricasCognitivasActivas.map((m) => {
                    const acc = m.pctAcierto ?? 0;
                    const fal = m.pctFallo ?? 0;
                    return (
                      <div key={m.nivel} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900">{m.etiqueta}</span>
                            {m.evaluado && (
                              <span className="text-xs font-medium text-slate-500 tabular-nums">
                                {m.aciertos}/{m.total} ítems
                              </span>
                            )}
                          </div>
                          {m.evaluado ? (
                            <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                              <span className="text-emerald-700">{acc}% aciertos</span>
                              <span className="text-slate-300">·</span>
                              <span className="text-rose-700">{fal}% fallos</span>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-slate-400">
                              Sin ítems evaluados
                            </span>
                          )}
                        </div>

                        <svg
                          viewBox="0 0 400 22"
                          className="w-full h-5 rounded-md overflow-hidden"
                          role="img"
                          aria-label={`Nivel ${m.etiqueta}: ${m.evaluado ? `${acc}% aciertos y ${fal}% fallos` : 'Sin datos'}`}
                        >
                          {m.evaluado ? (
                            <>
                              <rect x="0" y="0" width={(acc / 100) * 400} height="22" fill="#10b981" />
                              <rect
                                x={(acc / 100) * 400}
                                y="0"
                                width={(fal / 100) * 400}
                                height="22"
                                fill="#f43f5e"
                              />
                              {acc >= 18 && (
                                <text
                                  x="8"
                                  y="15"
                                  fill="#ffffff"
                                  fontSize="11"
                                  fontWeight="700"
                                >
                                  {acc}%
                                </text>
                              )}
                              {fal >= 18 && (
                                <text
                                  x="392"
                                  y="15"
                                  fill="#ffffff"
                                  fontSize="11"
                                  fontWeight="700"
                                  textAnchor="end"
                                >
                                  {fal}%
                                </text>
                              )}
                            </>
                          ) : (
                            <rect x="0" y="0" width="400" height="22" fill="#e2e8f0" />
                          )}
                        </svg>
                      </div>
                    );
                  })}

                  {/* Leyenda clara */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 border-t border-slate-100">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" />
                        Aciertos
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="w-3 h-3 rounded-xs bg-rose-500 inline-block" />
                        Fallos
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <span className="w-3 h-3 rounded-xs bg-slate-200 inline-block" />
                        No evaluado
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* B) Evolución de Ritmo de Resolución vs Referencia del Curso */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-['Fredoka'] flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Evolución de Ritmo de Resolución vs. Referencia</span>
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Franja orientativa para {analitica.curso}: {analitica.velocidadLectora.baremoCurso.pcpmMin}–
                    {analitica.velocidadLectora.baremoCurso.pcpmMax} u/min.
                  </p>
                </div>
                {analitica.velocidadLectora.posicionBaremo !== 'sin_datos' && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border whitespace-nowrap self-start ${
                      analitica.velocidadLectora.posicionBaremo === 'por_debajo'
                        ? 'bg-yellow-50 text-yellow-950 border-yellow-300'
                        : 'bg-green-50 text-green-950 border-green-300'
                    }`}
                  >
                    {analitica.velocidadLectora.posicionBaremo === 'por_debajo' ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 text-yellow-700 shrink-0" />
                        <span>Por debajo de referencia</span>
                      </>
                    ) : analitica.velocidadLectora.posicionBaremo === 'por_encima' ? (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Por encima de referencia</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>En rango orientativo</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {analitica.velocidadLectora.seriePpm.length === 0 ? (
                <div className="h-52 rounded-xl bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center p-6 text-center gap-1">
                  <Activity className="w-6 h-6 text-slate-400" />
                  <p className="text-sm font-bold text-slate-700">
                    Sin registros históricos de ritmo todavía
                  </p>
                  <p className="text-xs text-slate-500">
                    Completa una misión en Salón de Juegos o Laboratorio IDEAL para ver la curva frente al baremo.
                  </p>
                </div>
              ) : (
                (() => {
                  const serie = analitica.velocidadLectora.seriePpm;
                  const bMin = analitica.velocidadLectora.baremoCurso.pcpmMin;
                  const bMax = analitica.velocidadLectora.baremoCurso.pcpmMax;
                  const allVals = [...serie.map((s) => s.ppm), bMin, bMax];
                  const minY = Math.max(0, Math.floor((Math.min(...allVals) - 12) / 10) * 10);
                  const maxY = Math.ceil((Math.max(...allVals) + 15) / 10) * 10;
                  const spanY = Math.max(20, maxY - minY);

                  const W = 520;
                  const H = 200;
                  const padL = 42;
                  const padR = 20;
                  const padT = 18;
                  const padB = 34;
                  const plotW = W - padL - padR;
                  const plotH = H - padT - padB;

                  const toX = (i: number) =>
                    serie.length === 1
                      ? padL + plotW / 2
                      : padL + (i / (serie.length - 1)) * plotW;
                  const toY = (ppm: number) =>
                    padT + plotH - ((ppm - minY) / spanY) * plotH;

                  const bandTopY = toY(bMax);
                  const bandBottomY = toY(bMin);
                  const bandHeight = Math.max(4, bandBottomY - bandTopY);

                  const pointsAttr = serie
                    .map((p, i) => `${toX(i).toFixed(1)},${toY(p.ppm).toFixed(1)}`)
                    .join(' ');

                  const activePoint =
                    hoveredPpmIdx !== null && serie[hoveredPpmIdx]
                      ? serie[hoveredPpmIdx]
                      : serie[serie.length - 1];

                  const yTicks = [minY, Math.round(minY + spanY / 2), maxY];

                  return (
                    <div className="space-y-2">
                      <svg
                        viewBox={`0 0 ${W} ${H}`}
                        className="w-full h-52 overflow-visible select-none"
                        role="img"
                        aria-label="Gráfica de evolución de Palabras Por Minuto frente al baremo del curso"
                      >
                        {/* Rejilla horizontal */}
                        {yTicks.map((tick) => {
                          const ty = toY(tick);
                          return (
                            <g key={tick}>
                              <line
                                x1={padL}
                                x2={W - padR}
                                y1={ty}
                                y2={ty}
                                stroke="#e2e8f0"
                                strokeWidth="1"
                              />
                              <text
                                x={padL - 8}
                                y={ty + 4}
                                textAnchor="end"
                                fontSize="10"
                                fill="#64748b"
                                fontWeight="600"
                              >
                                {tick}
                              </text>
                            </g>
                          );
                        })}

                        {/* Banda esperada del baremo */}
                        <rect
                          x={padL}
                          y={bandTopY}
                          width={plotW}
                          height={bandHeight}
                          fill="#10b981"
                          fillOpacity="0.12"
                        />
                        <line
                          x1={padL}
                          x2={W - padR}
                          y1={bandTopY}
                          y2={bandTopY}
                          stroke="#10b981"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />
                        <line
                          x1={padL}
                          x2={W - padR}
                          y1={bandBottomY}
                          y2={bandBottomY}
                          stroke="#10b981"
                          strokeDasharray="4 4"
                          strokeWidth="1.2"
                        />

                        {/* Línea evolutiva */}
                        {serie.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#4f46e5"
                            strokeWidth="2.8"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={pointsAttr}
                          />
                        )}

                        {/* Puntos interactivos */}
                        {serie.map((p, i) => {
                          const cx = toX(i);
                          const cy = toY(p.ppm);
                          const isSelected =
                            hoveredPpmIdx === i ||
                            (hoveredPpmIdx === null && i === serie.length - 1);
                          return (
                            <g
                              key={p.id || i}
                              onMouseEnter={() => setHoveredPpmIdx(i)}
                              onClick={() => setHoveredPpmIdx(i)}
                              className="cursor-pointer"
                            >
                              <circle
                                cx={cx}
                                cy={cy}
                                r={isSelected ? 7 : 5}
                                fill={p.modalidad === 'Oral' ? '#4f46e5' : '#0ea5e9'}
                                stroke="#ffffff"
                                strokeWidth="2"
                              />
                              <text
                                x={cx}
                                y={cy - 11}
                                textAnchor="middle"
                                fontSize="10"
                                fontWeight="700"
                                fill="#0f172a"
                              >
                                {p.ppm}
                              </text>
                              <text
                                x={cx}
                                y={H - 10}
                                textAnchor="middle"
                                fontSize="10"
                                fill="#64748b"
                                fontWeight="600"
                              >
                                {p.fechaCorta}
                              </text>
                            </g>
                          );
                        })}
                      </svg>

                      {/* Pie de inspección de sesión */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <div className="truncate max-w-full">
                          <span className="font-bold text-slate-900">
                            {activePoint.tituloActividad}
                          </span>{' '}
                          · {activePoint.moduloLabel} ({activePoint.modalidad}) ·{' '}
                          <strong className="text-indigo-700 tabular-nums">
                            {activePoint.ppm} PPM
                          </strong>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 inline-block" />
                            Oral
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                            Silenciosa
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <span className="w-3 h-2.5 bg-emerald-500/25 border border-emerald-500 inline-block" />
                            Baremo
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          </section>

          {/* ================================================================ */}
          {/* BLOQUE 4: CRITERIOS DE EVALUACIÓN & DIAGNÓSTICO PEDAGÓGICO       */}
          {/* ================================================================ */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Tabla de Criterios de Evaluación (7 columnas) */}
            <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-['Fredoka']">
                    Estado por Criterio de Evaluación
                  </h3>
                  <p className="text-xs text-slate-500">
                    Las evidencias y criterios sin evaluar se excluyen automáticamente del denominador ponderado.
                  </p>
                </div>
                <span className="text-xs font-extrabold text-indigo-800 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg tabular-nums whitespace-nowrap self-start">
                  Media ponderada:{' '}
                  {analitica.notaFinalPonderada !== null
                    ? `${analitica.notaFinalPonderada.toFixed(2)} / 10`
                    : 'Sin evaluar'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 uppercase font-extrabold text-[10px]">
                    <tr>
                      <th className="p-3">Criterio</th>
                      <th className="p-3 text-center">Peso</th>
                      <th className="p-3 text-center">Evidencias (E1–E3)</th>
                      <th className="p-3 text-center">Media</th>
                      <th className="p-3 text-right">Semáforo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analitica.criteriosEstado.map((c) => (
                      <tr key={c.competenciaId} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3 max-w-[240px]">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900">{c.codigo}</span>
                            {c.origen === 'sesiones' && (
                              <span
                                title="Calculado automáticamente desde las sesiones registradas en los módulos vinculados"
                                className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded"
                              >
                                Auto-sesiones
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 font-medium line-clamp-2 mt-0.5">
                            {c.nombre}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {c.descriptores.join(' · ')}
                          </p>
                        </td>
                        <td className="p-3 text-center font-bold text-slate-700 tabular-nums">
                          {c.ponderacionPct}%
                        </td>
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1 flex-wrap">
                            {c.evidencias.map((ev, idx) => (
                              <EvidenciaSlotChip key={idx} grado={ev} label={`E${idx + 1}`} />
                            ))}
                          </div>
                        </td>
                        <td className="p-3 text-center font-extrabold text-slate-900 tabular-nums">
                          {c.notaMedia !== null ? c.notaMedia.toFixed(2) : '—'}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex justify-end">
                            <SemaforoEstadoPill grado={c.grado} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Panel de Diagnóstico Pedagógico (5 columnas, reglas locales 100% offline) */}
            <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 flex flex-col">
              <div className="p-5 border-b border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 font-['Fredoka']">
                    Diagnóstico Pedagógico Offline
                  </h3>
                  <p className="text-xs text-slate-500">
                    Reglas deterministas locales cruzando los módulos matemáticos.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-600 tabular-nums whitespace-nowrap">
                  {analitica.diagnosticos.length} detección(es)
                </span>
              </div>

              <div className="divide-y divide-slate-200 flex-1">
                {analitica.diagnosticos.map((d: DiagnosticoReglaLocal) => {
                  const cfg =
                    d.tipo === 'fortaleza'
                      ? {
                          Icon: CheckCircle2,
                          iconColor: 'text-emerald-600',
                          tagBg: 'bg-emerald-50 text-emerald-900 border-emerald-200',
                          tagText: 'Fortaleza detectada',
                        }
                      : d.tipo === 'alerta_ritmo'
                      ? {
                          Icon: Gauge,
                          iconColor: 'text-amber-600',
                          tagBg: 'bg-amber-50 text-amber-900 border-amber-200',
                          tagText: 'Alerta de ritmo',
                        }
                      : {
                          Icon: AlertTriangle,
                          iconColor: 'text-rose-600',
                          tagBg: 'bg-rose-50 text-rose-900 border-rose-200',
                          tagText: 'Foco de intervención',
                        };
                  const IconComp = cfg.Icon;

                  return (
                    <div key={d.id} className="p-4 sm:p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold ${cfg.tagBg}`}
                        >
                          <IconComp className={`w-3.5 h-3.5 ${cfg.iconColor} shrink-0`} />
                          <span>{cfg.tagText}</span>
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {d.moduloRelacionado}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-slate-900">{d.titulo}</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{d.descripcion}</p>
                      <div className="pt-1 text-xs font-semibold text-indigo-800">
                        Intervención sugerida:{' '}
                        <span className="font-normal text-slate-700">{d.accionRecomendada}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
