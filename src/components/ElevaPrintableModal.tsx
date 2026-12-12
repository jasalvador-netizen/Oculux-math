import React, { useState, useMemo, useRef } from 'react';
import {
  Printer,
  X,
  Sparkles,
  Download,
  BookOpen,
  Award,
  Star,
  CheckCircle2,
  Calendar,
  Layers,
  Flame,
  Radio,
  Eye,
  Volume2,
  Mic,
  Scissors,
  CheckSquare,
} from 'lucide-react';
import {
  ActividadEleva,
  TipoHabilidadEleva,
} from '../types/assessment';
import {
  BANCO_ELEVA_POR_CURSO,
  HABILIDADES_ELEVA_INFO,
} from '../data/elevaData';
import { descargarDocumentoImprimible, imprimirElementoDirecto } from '../utils/printDownloadHelper';
import { SemaforoDot } from './SemaforoDot';

interface ElevaPrintableModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoInicial: string;
  habilidadActiva?: TipoHabilidadEleva;
  retoActivoNumero?: number;
  initialModoCopiloto?: boolean;
}

export const ElevaPrintableModal: React.FC<ElevaPrintableModalProps> = ({
  isOpen,
  onClose,
  cursoInicial,
  habilidadActiva = 'anticipacion_ocular',
  retoActivoNumero = 1,
  initialModoCopiloto = false,
}) => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>(cursoInicial);
  // 'agrupado_por_prueba' (Reto 1 de las 4 habilidades juntas) vs 'por_habilidad' vs 'reto_individual'
  const [modoAgrupacion, setModoAgrupacion] = useState<'agrupado_por_prueba' | 'por_habilidad' | 'reto_individual'>('agrupado_por_prueba');
  const [habilidadFiltro, setHabilidadFiltro] = useState<TipoHabilidadEleva>(habilidadActiva);
  const [numeroRetoSeleccionado, setNumeroRetoSeleccionado] = useState<number>(retoActivoNumero);
  const [alcancePruebas, setAlcancePruebas] = useState<'todas' | 'individual'>('todas');
  const [incluirPortada, setIncluirPortada] = useState<boolean>(true);
  const [incluirPasaporte, setIncluirPasaporte] = useState<boolean>(true);
  const [modoCopilotoOffline, setModoCopilotoOffline] = useState<boolean>(initialModoCopiloto);
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(false);
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);

  React.useEffect(() => {
    if (isOpen) {
      setModoCopilotoOffline(initialModoCopiloto);
    }
  }, [isOpen, initialModoCopiloto]);

  const printContentRef = useRef<HTMLDivElement>(null);

  // Obtener actividades del curso seleccionado
  const actividadesCurso = useMemo(() => {
    return BANCO_ELEVA_POR_CURSO[cursoSeleccionado] || BANCO_ELEVA_POR_CURSO['2º Primaria'] || [];
  }, [cursoSeleccionado]);

  // Agrupar actividades por número de prueba (Reto 1, 2, ..., 15)
  // Cada grupo contiene las 4 habilidades: anticipación, léxico, articulación, respiración
  const pruebasAgrupadas = useMemo(() => {
    const grupos: Record<number, {
      anticipacion?: ActividadEleva;
      lexico?: ActividadEleva;
      articulacion?: ActividadEleva;
      respiracion?: ActividadEleva;
    }> = {};

    for (let r = 1; r <= 15; r++) {
      grupos[r] = {};
    }

    actividadesCurso.forEach((act) => {
      const num = act.numeroActividad || 1;
      if (!grupos[num]) grupos[num] = {};
      if (act.habilidad === 'anticipacion_ocular') grupos[num].anticipacion = act;
      else if (act.habilidad === 'lexico_sustitucion') grupos[num].lexico = act;
      else if (act.habilidad === 'articulacion_diccion') grupos[num].articulacion = act;
      else if (act.habilidad === 'respiracion_entonacion') grupos[num].respiracion = act;
    });

    return grupos;
  }, [actividadesCurso]);

  // Filtrar grupos a imprimir
  const numerosRetosAImprimir = useMemo(() => {
    if (modoAgrupacion === 'agrupado_por_prueba') {
      if (alcancePruebas === 'todas') {
        return Array.from({ length: 15 }, (_, i) => i + 1);
      }
      return [numeroRetoSeleccionado];
    }
    return [];
  }, [modoAgrupacion, alcancePruebas, numeroRetoSeleccionado]);

  // Filtrar si es por habilidad
  const actividadesPorHabilidad = useMemo(() => {
    if (modoAgrupacion === 'por_habilidad') {
      return actividadesCurso.filter((a) => a.habilidad === habilidadFiltro);
    }
    if (modoAgrupacion === 'reto_individual') {
      const individual = actividadesCurso.find(
        (a) => a.habilidad === habilidadFiltro && a.numeroActividad === numeroRetoSeleccionado
      );
      return individual ? [individual] : [actividadesCurso[0]];
    }
    return [];
  }, [actividadesCurso, modoAgrupacion, habilidadFiltro, numeroRetoSeleccionado]);

  // Manejador de descarga de archivo HTML/PDF autónomo
  const handleDescargar = () => {
    if (!printContentRef.current) return;
    const contenidoHtml = printContentRef.current.innerHTML;
    const tituloDoc = `Cuaderno_ELEVA_${cursoSeleccionado.replace(/\s+/g, '_')}_${modoAgrupacion}`;
    descargarDocumentoImprimible(tituloDoc, contenidoHtml);
  };

  const handleImprimir = () => {
    const tituloDoc = `Cuaderno_ELEVA_${cursoSeleccionado.replace(/\s+/g, '_')}_${modoAgrupacion}`;
    imprimirElementoDirecto(printContentRef.current, tituloDoc);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[94vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        
        {/* BARRA SUPERIOR DE CONTROL (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-5 sm:px-7 py-4 rounded-t-3xl border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-sky-400 to-indigo-600 rounded-2xl text-white shadow-md">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold font-['Fredoka']">
                  Cuaderno Imprimible ELEVA • Lectura y Expresividad
                </h3>
                <span className="bg-sky-400/20 text-sky-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-sky-400/30">
                  Normativa Reducción Pantallas
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Fichas offline de entrenamiento vocal, salto ocular, articulación y prosodia sin pantallas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto flex-wrap">
            {/* BOTÓN DESCARGAR */}
            <button
              type="button"
              onClick={handleDescargar}
              className="bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-950/30 cursor-pointer"
              title="Descargar archivo imprimible offline para guardar en el ordenador"
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>Descargar Cuaderno (HTML/PDF)</span>
            </button>

            {/* BOTÓN IMPRIMIR */}
            <button
              type="button"
              onClick={handleImprimir}
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/30 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* PANEL DE CONFIGURACIÓN Y AGRUPACIÓN (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-50 border-b border-slate-200 px-5 sm:px-7 py-4 text-xs shrink-0 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* 1. Selector de Curso */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                1. Curso de Primaria:
              </label>
              <select
                value={cursoSeleccionado}
                onChange={(e) => setCursoSeleccionado(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-sky-500 outline-none"
              >
                {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c} (60 retos totales)
                    </option>
                  )
                )}
              </select>
            </div>

            {/* 2. Modo de Agrupación (CRITICAL REQUIREMENT) */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block text-sky-900">
                2. Modo de Agrupación:
              </label>
              <select
                value={modoAgrupacion}
                onChange={(e) => setModoAgrupacion(e.target.value as any)}
                className="w-full bg-white border-2 border-sky-400 rounded-xl px-3 py-2 font-black text-sky-950 shadow-xs focus:ring-2 focus:ring-sky-500 outline-none"
              >
                <option value="agrupado_por_prueba">
                  🌟 Por Número de Reto (Retos 1 juntos)
                </option>
                <option value="por_habilidad">
                  📚 Por Dimensión Vocal (1 habilidad completa)
                </option>
                <option value="reto_individual">
                  🎯 Reto Específico Suelto
                </option>
              </select>
            </div>

            {/* 3. Filtros secundarios según modo */}
            {modoAgrupacion === 'agrupado_por_prueba' ? (
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 block">
                  3. Alcance de Fichas:
                </label>
                <div className="flex gap-2">
                  <select
                    value={alcancePruebas}
                    onChange={(e) => setAlcancePruebas(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="todas">Todos los Retos (1 al 15)</option>
                    <option value="individual">Solo un Reto Específico</option>
                  </select>
                  {alcancePruebas === 'individual' && (
                    <select
                      value={numeroRetoSeleccionado}
                      onChange={(e) => setNumeroRetoSeleccionado(parseInt(e.target.value, 10))}
                      className="bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs"
                    >
                      {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          Reto {n}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 block">
                  3. Seleccionar Habilidad:
                </label>
                <select
                  value={habilidadFiltro}
                  onChange={(e) => setHabilidadFiltro(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs"
                >
                  <option value="anticipacion_ocular">👁️ Radar Ocular (Salto Visual)</option>
                  <option value="lexico_sustitucion">📚 Alquimia Léxica (Sinónimos)</option>
                  <option value="articulacion_diccion">🎙️ Disección Vocal (Trabalenguas)</option>
                  <option value="respiracion_entonacion">🎭 Teatro de la Voz (Prosodia)</option>
                </select>
              </div>
            )}

            {/* 4. Opciones de Cuaderno */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                4. Elementos del Cuaderno:
              </label>
              <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={incluirPortada}
                    onChange={(e) => setIncluirPortada(e.target.checked)}
                    className="rounded text-sky-600"
                  />
                  <span>Portada</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={incluirPasaporte}
                    onChange={(e) => setIncluirPasaporte(e.target.checked)}
                    className="rounded text-sky-600"
                  />
                  <span>Pasaporte de Retos</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-black text-indigo-800">
                  <input
                    type="checkbox"
                    checked={modoCopilotoOffline}
                    onChange={(e) => setModoCopilotoOffline(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>Modo Copiloto Offline (Parejas)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={modoAhorroTinta}
                    onChange={(e) => setModoAhorroTinta(e.target.checked)}
                    className="rounded text-sky-600"
                  />
                  <span>Ahorro de Tinta</span>
                </label>
              </div>
            </div>
          </div>

          {/* Banner explicativo de reducción de pantallas */}
          <div className="flex items-center gap-2 p-2 rounded-xl bg-sky-100 text-sky-950 font-bold text-[11px]">
            <span className="text-base">🌱</span>
            <p>
              <strong>Agrupación por Número de Reto:</strong> En cada ficha se imprimen juntos los 4 ejercicios del Reto seleccionado (Anticipación, Léxico, Articulación y Modulación). Los alumnos pueden trabajar en torno al cuaderno en mesa de equipo sin necesidad de pantallas.
            </p>
          </div>
        </div>

        {/* ÁREA DE CONTENIDO IMPRIMIBLE (PREVIEW & PRINT ROOT) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100 print:bg-white print:p-0 scrollbar-thin">
          <div ref={printContentRef} className="max-w-4xl mx-auto space-y-8 print:space-y-0">
            
            {/* PORTADA DEL CUADERNO ELEVA */}
            {incluirPortada && (
              <div className="print-page bg-white rounded-3xl p-8 sm:p-12 border-4 border-sky-300 shadow-sm print:shadow-none print:border-4 print:border-black text-center space-y-6 flex flex-col justify-between min-h-[900px] mb-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100 print:bg-slate-100 text-sky-900 print:text-black text-xs font-black uppercase tracking-wider">
                    <span>🎙️ Programa Oficial de Fluidez y Expresividad • Primaria</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-black font-['Fredoka'] text-sky-950 print:text-black tracking-tight">
                    Cuaderno de Retos y Expresividad ELEVA
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 print:text-black font-semibold max-w-xl mx-auto font-['Fredoka']">
                    {cursoSeleccionado} • Entrenamiento de la Voz, la Mirada y la Entonación
                  </p>
                </div>

                {/* Ilustración de los 4 pilares */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
                  {[
                    { tit: 'Radar Ocular', ico: '👁️', desc: 'Salto visual y huecos' },
                    { tit: 'Alquimia Léxica', ico: '📚', desc: 'Sinónimos y precisión' },
                    { tit: 'Disección Vocal', ico: '🎙️', desc: 'Trabalenguas y ritmo' },
                    { tit: 'Teatro de la Voz', ico: '🎭', desc: 'Prosodia y modulación' },
                  ].map((p, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl border-2 border-dashed border-sky-300 print:border-slate-400 bg-sky-50/50 print:bg-white flex flex-col items-center text-center space-y-1"
                    >
                      <span className="text-3xl">{p.ico}</span>
                      <strong className="text-xs font-black text-slate-900 font-['Fredoka']">{p.tit}</strong>
                      <span className="text-[10px] text-slate-500">{p.desc}</span>
                    </div>
                  ))}
                </div>

                {/* Cuadro de Datos del Alumno o Equipo */}
                <div className="border-3 border-slate-300 print:border-black rounded-2xl p-6 bg-slate-50/80 print:bg-white text-left max-w-md mx-auto w-full space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">
                      Nombre del Alumno / Equipo:
                    </span>
                    <div className="border-b-2 border-slate-400 border-dotted h-7"></div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">Curso / Grupo:</span>
                      <div className="border-b-2 border-slate-400 border-dotted h-6 font-bold text-xs">{cursoSeleccionado}</div>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">Colegio:</span>
                      <div className="border-b-2 border-slate-400 border-dotted h-6"></div>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">
                      Roles en Equipo (Kagan / Aronson):
                    </span>
                    <p className="text-[10px] text-slate-600">
                      🚀 Piloto • 📝 Rastreador PDF • 🧐 Argumentador • ⏱️ Moderador de Consenso
                    </p>
                  </div>
                </div>

                <div className="text-xs text-slate-400 print:text-slate-600 border-t border-slate-200 pt-3">
                  Oculux EdTech • Adaptado a la Evaluación Curricular • Cero Pantallas en Aula Offline
                </div>
              </div>
            )}

            {/* PASAPORTE DE RETOS ELEVA (Sellos para colorear tras cada reto) */}
            {incluirPasaporte && (
              <div className="print-page bg-white rounded-3xl p-6 sm:p-8 border-3 border-indigo-200 print:border-2 print:border-black shadow-sm print:shadow-none space-y-4 mb-8">
                <div className="text-center space-y-1 border-b border-indigo-100 pb-3">
                  <h3 className="text-xl font-black font-['Fredoka'] text-indigo-950 print:text-black">
                    🗺️ Pasaporte de Retos y Conquistas Vocales
                  </h3>
                  <p className="text-xs text-slate-600">
                    Colorea una estrella o estampa el sello de equipo al completar cada reto en papel.
                  </p>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 pt-2">
                  {Array.from({ length: 15 }, (_, i) => i + 1).map((n) => (
                    <div
                      key={n}
                      className="p-3 rounded-2xl border-2 border-dashed border-indigo-300 print:border-slate-400 text-center space-y-1.5 bg-indigo-50/30 print:bg-white"
                    >
                      <span className="text-xs font-black text-indigo-900 print:text-black block font-['Fredoka']">
                        Reto #{n}
                      </span>
                      <div className="text-2xl opacity-60">⭐</div>
                      <div className="text-[9px] text-slate-400 border-t border-slate-200 pt-1">
                        Fecha: ___/___
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONTENIDO 1: FICHAS AGRUPADAS POR NÚMERO DE RETO (LOS RETOS 1 DE LAS 4 HABILIDADES JUNTOS) */}
            {modoAgrupacion === 'agrupado_por_prueba' &&
              numerosRetosAImprimir.map((numReto) => {
                const grupo = pruebasAgrupadas[numReto];
                if (!grupo) return null;

                return (
                  <div
                    key={numReto}
                    className="print-page bg-white rounded-3xl p-6 sm:p-8 border-3 border-slate-300 print:border-2 print:border-black shadow-sm print:shadow-none space-y-6 mb-8"
                  >
                    {/* CABECERA DE LA FICHA AGRUPADA */}
                    <div className="border-b-2 border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-black text-xs font-['Fredoka']">
                            RETO SEMANAL #{numReto}
                          </span>
                          <span className="text-xs font-bold text-slate-500">{cursoSeleccionado}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black font-['Fredoka'] text-slate-900 print:text-black mt-1">
                          Circuito de Entrenamiento Vocal y Expresivo
                        </h2>
                      </div>

                      {/* Espacio para nombre del alumno / pareja Copiloto y fecha */}
                      <div className="flex items-center gap-3 text-xs">
                        <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white">
                          {modoCopilotoOffline ? (
                            <div className="space-y-0.5 text-[10px]">
                              <div><strong>🚀 Piloto:</strong> ___________________</div>
                              <div><strong>🎧 Copiloto:</strong> _________________</div>
                            </div>
                          ) : (
                            <>
                              <span className="font-bold text-slate-500 block text-[10px]">Alumno / Equipo:</span>
                              <span className="font-black text-slate-800">________________________</span>
                            </>
                          )}
                        </div>
                        <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white">
                          <span className="font-bold text-slate-500 block text-[10px]">
                            {modoCopilotoOffline ? 'Co-evaluación Copiloto:' : 'Autoevaluación:'}
                          </span>
                          <span className="text-base">⭐⭐⭐</span>
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN 1: RADAR OCULAR (ANTICIPACIÓN OCULAR) */}
                    {grupo.anticipacion && (
                      <div className="p-4 rounded-2xl border-2 border-sky-300 print:border-slate-500 bg-sky-50/40 print:bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">👁️</span>
                            <h4 className="font-black text-sm text-sky-950 print:text-black font-['Fredoka']">
                              1. Radar Ocular: {grupo.anticipacion.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-sky-700 print:text-slate-600 bg-sky-100 print:bg-slate-100 px-2 py-0.5 rounded-md">
                            Salto visual y predicción
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic">
                          Instrucción: Lee la frase con la vista. Rodea o escribe en el hueco la palabra que completa la oración con sentido.
                        </p>

                        <div className="space-y-2.5 pt-1">
                          {grupo.anticipacion.textoConHuecos?.map((h, hIdx) => (
                            <div key={hIdx} className="bg-white rounded-xl p-3 border border-sky-200 print:border-slate-300 text-xs">
                              <span className="font-['Fredoka'] text-sm leading-relaxed text-slate-900">
                                <strong>{hIdx + 1}.</strong> {h.segmentoInicial}{' '}
                                <span className="inline-block border-b-2 border-slate-800 border-dashed w-28 text-center text-slate-400 font-normal">
                                  [________________]
                                </span>{' '}
                                {h.segmentoContinuacion}
                              </span>
                              <div className="mt-2 flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-bold text-slate-500">Opciones:</span>
                                {h.opciones.map((opc, oIdx) => (
                                  <span
                                    key={oIdx}
                                    className="px-2.5 py-0.5 rounded-lg border border-slate-300 font-bold text-slate-700 bg-slate-50 print:bg-white"
                                  >
                                    [ ] {opc}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SECCIÓN 2: ALQUIMIA LÉXICA (LÉXICO Y SUSTITUCIÓN) */}
                    {grupo.lexico && (
                      <div className="p-4 rounded-2xl border-2 border-violet-300 print:border-slate-500 bg-violet-50/40 print:bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">📚</span>
                            <h4 className="font-black text-sm text-violet-950 print:text-black font-['Fredoka']">
                              2. Alquimia Léxica: {grupo.lexico.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-violet-700 print:text-slate-600 bg-violet-100 print:bg-slate-100 px-2 py-0.5 rounded-md">
                            Sinónimos y precisión
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic">
                          Instrucción: Sustituye las palabras subrayadas por la mejor opción de la lista que enriquezca el texto.
                        </p>

                        {grupo.lexico.textoParaSustitucion && (
                          <div className="bg-white rounded-xl p-3 border border-violet-200 print:border-slate-300 space-y-3">
                            <p className="font-['Fredoka'] text-xs sm:text-sm leading-relaxed text-slate-800 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              {grupo.lexico.textoParaSustitucion.textoCompleto}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              {grupo.lexico.textoParaSustitucion.palabrasMarcadas.map((pm, pIdx) => (
                                <div key={pIdx} className="p-2 border border-slate-200 rounded-lg bg-slate-50/50">
                                  <span className="font-bold text-violet-900">
                                    Palabra: <u>{pm.palabraOriginal}</u> ({pm.tipo})
                                  </span>
                                  <div className="flex gap-1.5 flex-wrap mt-1">
                                    {pm.opciones.map((op, oIdx) => (
                                      <span key={oIdx} className="text-[10px] px-2 py-0.5 border border-slate-300 rounded bg-white">
                                        [ ] {op}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* SECCIÓN 3: DISECCIÓN VOCAL (ARTICULACIÓN Y TRABALENGUAS) */}
                    {grupo.articulacion && (
                      <div className="p-4 rounded-2xl border-2 border-amber-300 print:border-slate-500 bg-amber-50/40 print:bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🎙️</span>
                            <h4 className="font-black text-sm text-amber-950 print:text-black font-['Fredoka']">
                              3. Disección Vocal: {grupo.articulacion.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-amber-700 print:text-slate-600 bg-amber-100 print:bg-slate-100 px-2 py-0.5 rounded-md">
                            Trabalenguas y ritmo
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic">
                          Instrucción: Lee en voz alta con un compañero. Pon un cronómetro offline y marca el tiempo y claridad sin trabarse.
                        </p>

                        {grupo.articulacion.ejercicioArticulacion && (
                          <div className="bg-white rounded-xl p-3 border border-amber-200 print:border-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="space-y-1 flex-1">
                              {grupo.articulacion.ejercicioArticulacion.lineas.map((linea, lIdx) => (
                                <p key={lIdx} className="font-['Fredoka'] text-sm sm:text-base font-bold text-slate-900 leading-snug">
                                  {linea}
                                </p>
                              ))}
                              <p className="text-[10px] text-amber-800 font-semibold pt-1">
                                💡 Consejo: {grupo.articulacion.ejercicioArticulacion.consejoArticulacion}
                              </p>
                            </div>

                            <div className="border-2 border-dashed border-amber-300 rounded-xl p-3 text-center text-xs shrink-0 bg-amber-50/60 print:bg-white min-w-[140px]">
                              <span className="block font-black text-slate-800">Cronómetro:</span>
                              <span className="text-lg font-mono font-bold block my-1">__:__ seg</span>
                              <span className="text-[10px] text-slate-500 block">Firma Compañero: [______]</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* SECCIÓN 4: TEATRO DE LA VOZ (RESPIRACIÓN Y MODULACIÓN) */}
                    {grupo.respiracion && (
                      <div className="p-4 rounded-2xl border-2 border-emerald-300 print:border-slate-500 bg-emerald-50/40 print:bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🎭</span>
                            <h4 className="font-black text-sm text-emerald-950 print:text-black font-['Fredoka']">
                              4. Teatro de la Voz: {grupo.respiracion.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-700 print:text-slate-600 bg-emerald-100 print:bg-slate-100 px-2 py-0.5 rounded-md">
                            Prosodia y dramatización
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic">
                          Instrucción: Marca con lápiz una barra / en las comas y doble barra // en los puntos. Modula la voz en los signos ¿ ? y ¡ !.
                        </p>

                        {grupo.respiracion.ejercicioModulacion && (
                          <div className="bg-white rounded-xl p-3 border border-emerald-200 print:border-slate-300 space-y-2">
                            <p className="font-['Fredoka'] text-sm sm:text-base leading-relaxed text-slate-900 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              {grupo.respiracion.ejercicioModulacion.fragmento}
                            </p>
                            <div className="flex items-center justify-between text-xs flex-wrap gap-2 text-slate-600">
                              <span>Pausas: {grupo.respiracion.ejercicioModulacion.guiaPausas}</span>
                              <div className="flex gap-2">
                                <span className="border border-slate-300 px-2 py-0.5 rounded">[ ] Pausas respetadas</span>
                                <span className="border border-slate-300 px-2 py-0.5 rounded">[ ] Buena entonación</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PIE DE CO-EVALUACIÓN Y FIRMA COOPERATIVA */}
                    <div className="pt-2 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-800">Calificación Semafórica:</span>
                        <div className="flex items-center gap-1.5 font-bold flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-red-300 bg-red-50 text-red-900">
                            <SemaforoDot grado="Rojo" size="xs" /> No Iniciado
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-yellow-400 bg-yellow-100 text-yellow-950">
                            <SemaforoDot grado="Naranja" size="xs" /> Iniciado
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-green-300 bg-green-50 text-green-950">
                            <SemaforoDot grado="Amarillo" size="xs" /> En Proceso
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-green-400 bg-green-100 text-green-950">
                            <SemaforoDot grado="Verde" size="xs" /> Adquirida
                          </span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 italic">
                        Revisado por el Portavoz / Moderador del equipo cooperativo.
                      </div>
                    </div>
                  </div>
                );
              })}

            {/* CONTENIDO 2: FICHAS POR HABILIDAD INDIVIDUAL */}
            {modoAgrupacion !== 'agrupado_por_prueba' &&
              actividadesPorHabilidad.map((act) => (
                <div
                  key={act.id}
                  className="print-page bg-white rounded-3xl p-6 sm:p-8 border-3 border-slate-300 print:border-2 print:border-black shadow-sm print:shadow-none space-y-6 mb-8"
                >
                  <div className="border-b-2 border-slate-200 pb-3 flex items-center justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-black text-xs font-['Fredoka']">
                        RETO #{act.numeroActividad} • {HABILIDADES_ELEVA_INFO[act.habilidad]?.nombre}
                      </span>
                      <h3 className="text-2xl font-black font-['Fredoka'] text-slate-900 print:text-black mt-1">
                        {act.titulo}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        {act.obraReferencia ? `Obra: ${act.obraReferencia}` : cursoSeleccionado}
                      </p>
                    </div>

                    <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white text-xs">
                      <span className="text-[10px] text-slate-500 block">Alumno / Fecha:</span>
                      <span className="font-black text-slate-800">________________________</span>
                    </div>
                  </div>

                  {/* Ejercicio de Anticipación Ocular */}
                  {act.textoConHuecos && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-600 italic">
                        Instrucción: Lee cada oración y completa el espacio en blanco con la palabra adecuada.
                      </p>
                      {act.textoConHuecos.map((h, i) => (
                        <div key={i} className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 text-xs">
                          <p className="font-['Fredoka'] text-sm leading-relaxed text-slate-900">
                            <strong>{i + 1}.</strong> {h.segmentoInicial}{' '}
                            <span className="inline-block border-b-2 border-dashed border-slate-800 w-28 text-center text-slate-400">
                              [__________]
                            </span>{' '}
                            {h.segmentoContinuacion}
                          </p>
                          <div className="mt-2 flex gap-2">
                            {h.opciones.map((op, oI) => (
                              <span key={oI} className="px-2.5 py-0.5 rounded border border-slate-300 bg-white font-bold">
                                [ ] {op}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Ejercicio de Léxico */}
                  {act.textoParaSustitucion && (
                    <div className="space-y-3">
                      <p className="font-['Fredoka'] text-sm leading-relaxed text-slate-800 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {act.textoParaSustitucion.textoCompleto}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        {act.textoParaSustitucion.palabrasMarcadas.map((pm, i) => (
                          <div key={i} className="p-2.5 border border-slate-200 rounded-xl bg-white">
                            <strong className="block text-violet-900">
                              {i + 1}. Sustituto para: <u>{pm.palabraOriginal}</u>
                            </strong>
                            <div className="flex gap-2 flex-wrap mt-1.5">
                              {pm.opciones.map((op, oI) => (
                                <span key={oI} className="px-2 py-0.5 border border-slate-300 rounded bg-slate-50">
                                  [ ] {op}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ejercicio de Articulación */}
                  {act.ejercicioArticulacion && (
                    <div className="p-4 border-2 border-dashed border-amber-300 rounded-2xl bg-amber-50/40 text-center space-y-3">
                      <div className="space-y-1.5">
                        {act.ejercicioArticulacion.lineas.map((linea, i) => (
                          <p key={i} className="font-['Fredoka'] text-base sm:text-lg font-bold text-slate-900 leading-snug">
                            {linea}
                          </p>
                        ))}
                      </div>
                      <div className="text-xs text-amber-900 font-semibold pt-2 border-t border-amber-200">
                        💡 Consejo del Entrenador: {act.ejercicioArticulacion.consejoArticulacion}
                      </div>
                    </div>
                  )}

                  {/* Ejercicio de Modulación */}
                  {act.ejercicioModulacion && (
                    <div className="p-4 border-2 border-emerald-200 rounded-2xl bg-emerald-50/40 space-y-3">
                      <p className="font-['Fredoka'] text-base leading-relaxed text-slate-900 bg-white p-4 rounded-xl border border-emerald-200">
                        {act.ejercicioModulacion.fragmento}
                      </p>
                      <p className="text-xs text-emerald-900">
                        Pausas y signos: {act.ejercicioModulacion.guiaPausas}
                      </p>
                    </div>
                  )}

                  {modoCopilotoOffline && (
                    <div className="p-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 print:bg-white print:border-slate-500 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-indigo-950">
                        🎧 Copiloto Offline: [ ] Lectura clara · [ ] Respetó pausas · [ ] Turno rotado
                      </span>
                      <span className="font-bold text-slate-700">
                        Crono: __:__ seg · Firma Copiloto: ____________
                      </span>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
