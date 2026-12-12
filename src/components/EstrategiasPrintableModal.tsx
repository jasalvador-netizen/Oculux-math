import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  FileText,
  Search,
  CheckSquare,
  Scissors,
} from 'lucide-react';
import {
  ActividadEstrategiasLectura,
  getActividadesEstrategiasCurso,
  ElementoInfografia,
} from '../data/estrategias';
import { CurriculumProposal } from '../types/assessment';
import { descargarDocumentoImprimible, imprimirElementoDirecto } from '../utils/printDownloadHelper';
import { applyProposalsToEstrategias } from '../utils/curriculumOverlayHelper';
import { SemaforoDot } from './SemaforoDot';
import {
  barajarDefiniciones,
  desordenarSilabasGarantizado,
  generarSopaPasatiempoMision,
  obtenerHomofonasEnriquecidas,
  obtenerHuecosOrtografiaEnriquecidos,
  obtenerInvertidasEnriquecidas,
  obtenerParejasSemanticasEnriquecidas,
  obtenerSilabasEnriquecidas,
  obtenerSopaLetrasEnriquecida,
  ParejaSemantica,
  SopaLetrasConfigMin,
} from '../utils/estrategiasMinijuegosHelper';

interface EstrategiasPrintableModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoInicial: string;
  actividadActivaNumero?: number;
  initialModoCopiloto?: boolean;
}

export const EstrategiasPrintableModal: React.FC<EstrategiasPrintableModalProps> = ({
  isOpen,
  onClose,
  cursoInicial,
  actividadActivaNumero = 1,
  initialModoCopiloto = false,
}) => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>(cursoInicial);
  const [alcance, setAlcance] = useState<'completo' | 'etapa' | 'individual'>('individual');
  const [etapaSeleccionada, setEtapaSeleccionada] = useState<number>(1);
  const [actividadIndividualNumero, setActividadIndividualNumero] = useState<number>(actividadActivaNumero);
  const [incluirPortada, setIncluirPortada] = useState<boolean>(true);
  const [incluirMinijuegosPapel, setIncluirMinijuegosPapel] = useState<boolean>(true);
  const [modoCopilotoOffline, setModoCopilotoOffline] = useState<boolean>(initialModoCopiloto);
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(initialModoCopiloto);
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);

  const [proposalsAprobadas, setProposalsAprobadas] = useState<CurriculumProposal[]>([]);

  useEffect(() => {
    if (isOpen) {
      setCursoSeleccionado(cursoInicial);
      setActividadIndividualNumero(actividadActivaNumero);
      setModoCopilotoOffline(initialModoCopiloto);
      if (initialModoCopiloto) {
        setIncluirSolucionario(true);
      }
      fetch('/api/curriculum-proposals')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.proposals) {
            setProposalsAprobadas(
              data.proposals.filter((p: any) => p.estado === 'aprobada_ia' || p.estado === 'aprobada')
            );
          }
        })
        .catch(() => {});
    }
  }, [isOpen, cursoInicial, actividadActivaNumero]);

  const printContentRef = useRef<HTMLDivElement>(null);

  // Obtener actividades del curso seleccionado, fusionar propuestas aprobadas y enriquecer minijuegos (>= 10 ejercicios)
  const cursoNum = parseInt(cursoSeleccionado.charAt(0), 10) || 2;
  const { actividadesCurso, definicionesDesordenadasPorId, sopaPasatiempoPorId } = useMemo(() => {
    const base = getActividadesEstrategiasCurso(cursoNum);
    const combinadas = applyProposalsToEstrategias(base, cursoSeleccionado, proposalsAprobadas);
    const definicionesMap: Record<string, ParejaSemantica[]> = {};
    const sopaPasatiempoMap: Record<string, SopaLetrasConfigMin> = {};

    const enriquecidas = combinadas.map((act) => {
      const preservarOriginales = Boolean(act.isOfficialNca || act.preservarEjerciciosOriginales);

      const semanticaBase = act.minijuegos?.semantica;
      const parejasEnriquecidas = preservarOriginales
        ? semanticaBase?.parejas || []
        : obtenerParejasSemanticasEnriquecidas(semanticaBase?.parejas, cursoSeleccionado);
      definicionesMap[act.id] = barajarDefiniciones(parejasEnriquecidas);

      const agilidadBase = act.minijuegos?.agilidadOcular;

      const sopaPasatiempo = generarSopaPasatiempoMision({
        id: act.id,
        numero: act.numero,
        curso: cursoSeleccionado,
        titulo: act.titulo,
        textoCompleto: act.textoCompleto,
        infografiaData: act.infografiaData,
        palabrasSemantica: semanticaBase?.parejas?.map((p) => p.palabra),
        palabrasInvertidas: agilidadBase?.palabrasAlReves?.map((p) => p.correcta),
        palabrasSilabas: agilidadBase?.silabasDesordenadas?.map((s) => s.palabraCompleta),
        palabrasSopa: agilidadBase?.sopaLetras?.palabrasOcultas,
      });
      sopaPasatiempoMap[act.id] = sopaPasatiempo;

      const sopaEnriquecida = agilidadBase?.sopaLetras
        ? preservarOriginales
          ? agilidadBase.sopaLetras
          : obtenerSopaLetrasEnriquecida(
              agilidadBase.sopaLetras,
              cursoSeleccionado,
              act.titulo,
              act.textoCompleto,
              sopaPasatiempo.palabrasOcultas
            )
        : undefined;
      const invertidasEnriquecidas = agilidadBase?.palabrasAlReves
        ? preservarOriginales
          ? agilidadBase.palabrasAlReves
          : obtenerInvertidasEnriquecidas(agilidadBase.palabrasAlReves, cursoSeleccionado)
        : undefined;
      const silabasEnriquecidas = agilidadBase?.silabasDesordenadas
        ? (preservarOriginales
            ? agilidadBase.silabasDesordenadas
            : obtenerSilabasEnriquecidas(agilidadBase.silabasDesordenadas, cursoSeleccionado)
          ).map((s) => ({
            ...s,
            silabas: desordenarSilabasGarantizado(s.silabas, s.palabraCompleta),
          }))
        : undefined;

      const ordenarSentenciasCombinadas = agilidadBase?.ordenarSentencias || act.ordenarSentencias;

      const ortoBase = act.minijuegos?.ortografiaVocabulario;
      const huecosEnriquecidos = preservarOriginales
        ? ortoBase?.ejerciciosHuecos || []
        : obtenerHuecosOrtografiaEnriquecidos(
            ortoBase?.ejerciciosHuecos,
            cursoSeleccionado,
            ortoBase?.titulo
          );
      const homofonasEnriquecidas = preservarOriginales
        ? ortoBase?.homofonas || []
        : obtenerHomofonasEnriquecidas(ortoBase?.homofonas, cursoSeleccionado);

      return {
        ...act,
        minijuegos: {
          ...act.minijuegos,
          semantica: {
            ...(semanticaBase || {
              tipo: 'emparejar_significados' as const,
              titulo: 'Semántica y Vocabulario',
              instrucciones: 'Empareja cada palabra con su definición.',
            }),
            parejas: parejasEnriquecidas,
          },
          agilidadOcular: {
            ...(agilidadBase || {
              tipo: 'sopa_letras' as const,
              titulo: 'Agilidad Ocular',
              instrucciones: 'Resuelve el reto visual.',
            }),
            ...(sopaEnriquecida ? { sopaLetras: sopaEnriquecida as any } : {}),
            ...(invertidasEnriquecidas ? { palabrasAlReves: invertidasEnriquecidas } : {}),
            ...(silabasEnriquecidas ? { silabasDesordenadas: silabasEnriquecidas } : {}),
            ...(ordenarSentenciasCombinadas ? { ordenarSentencias: ordenarSentenciasCombinadas } : {}),
          },
          ortografiaVocabulario: {
            ...(ortoBase || {
              tipo: 'completar_regla_ortografica' as const,
              titulo: 'Ortografía y Vocabulario',
              instrucciones: 'Elige la opción correcta en cada frase.',
              reglaExplicada: 'Presta atención a la ortografía y al contexto de cada oración.',
            }),
            ejerciciosHuecos: huecosEnriquecidos,
            homofonas: homofonasEnriquecidas,
          },
        },
      };
    });

    return {
      actividadesCurso: enriquecidas,
      definicionesDesordenadasPorId: definicionesMap,
      sopaPasatiempoPorId: sopaPasatiempoMap,
    };
  }, [cursoNum, proposalsAprobadas, cursoSeleccionado]);

  // Calcular bloques dinámicos de 5 misiones para el curso actual
  const bloquesMisiones = useMemo(() => {
    const totalBloques = Math.max(1, Math.ceil(actividadesCurso.length / 5));
    return Array.from({ length: totalBloques }, (_, idx) => {
      const slice = actividadesCurso.slice(idx * 5, (idx + 1) * 5);
      const minNum = slice[0]?.numero ?? idx * 5 + 1;
      const maxNum = slice[slice.length - 1]?.numero ?? (idx + 1) * 5;
      const ncaCount = slice.filter((a) => a.isOfficialNca === true).length;
      const compCount = slice.filter((a) => a.isOfficialNca === false).length;
      const etiquetaTipo =
        ncaCount > 0 && compCount === 0
          ? ' • NCA'
          : compCount > 0 && ncaCount === 0
            ? ' • Complementarias'
            : ncaCount > 0 && compCount > 0
              ? ' • Mixto'
              : '';
      return {
        index: idx + 1,
        min: minNum,
        max: maxNum,
        etiquetaTipo,
        actividades: slice,
      };
    });
  }, [actividadesCurso]);

  useEffect(() => {
    if (etapaSeleccionada > bloquesMisiones.length) {
      setEtapaSeleccionada(1);
    }
  }, [bloquesMisiones.length, etapaSeleccionada]);

  // Filtrar actividades a imprimir
  const actividadesAImprimir: ActividadEstrategiasLectura[] = useMemo(() => {
    if (alcance === 'completo') {
      return actividadesCurso;
    }
    if (alcance === 'etapa') {
      const bloque = bloquesMisiones.find((b) => b.index === etapaSeleccionada) || bloquesMisiones[0];
      return bloque ? bloque.actividades : [];
    }
    const individual = actividadesCurso.find((a) => a.numero === actividadIndividualNumero);
    return individual ? [individual] : actividadesCurso[0] ? [actividadesCurso[0]] : [];
  }, [actividadesCurso, bloquesMisiones, alcance, etapaSeleccionada, actividadIndividualNumero]);

  // Manejador de descarga de archivo HTML/PDF offline
  const handleDescargar = () => {
    if (!printContentRef.current) return;
    const contenidoHtml = printContentRef.current.innerHTML;
    const tituloDoc = `Cuaderno_Estrategias_Lectoras_${cursoSeleccionado.replace(/\s+/g, '_')}_Misiones`;
    descargarDocumentoImprimible(tituloDoc, contenidoHtml);
  };

  const handleImprimir = () => {
    const tituloDoc = `Cuaderno_Estrategias_Lectoras_${cursoSeleccionado.replace(/\s+/g, '_')}`;
    imprimirElementoDirecto(printContentRef.current, tituloDoc);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[94vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        
        {/* BARRA SUPERIOR DE CONTROL (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-5 sm:px-7 py-4 rounded-t-3xl border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white shadow-md">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold font-['Fredoka']">
                  Cuaderno Imprimible • Estrategias Lectoras
                </h3>
                <span className="bg-indigo-400/20 text-indigo-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-indigo-400/30">
                  Lectura Offline • Cero Pantallas
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Textos continuos e infografías con retos de comprensión y pasatiempos lingüísticos para trabajar con lápiz.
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

        {/* PANEL DE CONFIGURACIÓN Y FILTROS (NO IMPRIMIBLE) */}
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
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {['1º Primaria', '2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c} ({getActividadesEstrategiasCurso(parseInt(c.charAt(0), 10) || 2).length} misiones)
                    </option>
                  )
                )}
              </select>
            </div>

            {/* 2. Alcance */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                2. Alcance a Imprimir:
              </label>
              <select
                value={alcance}
                onChange={(e) => setAlcance(e.target.value as any)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="individual">Ficha Individual Seleccionada</option>
                <option value="etapa">Bloque de 5 Misiones</option>
                <option value="completo">Cuaderno Completo ({actividadesCurso.length} Misiones)</option>
              </select>
            </div>

            {/* 3. Selección específica */}
            {alcance === 'individual' ? (
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 block">
                  3. Seleccionar Misión:
                </label>
                <select
                  value={
                    actividadesCurso.some((a) => a.numero === actividadIndividualNumero)
                      ? actividadIndividualNumero
                      : actividadesCurso[0]?.numero ?? 1
                  }
                  onChange={(e) => setActividadIndividualNumero(parseInt(e.target.value, 10))}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs"
                >
                  {actividadesCurso.map((a) => (
                    <option key={a.id} value={a.numero}>
                      Nivel {a.numero}
                      {a.isOfficialNca === true
                        ? ' [NCA]'
                        : a.isOfficialNca === false
                          ? ' [Complementaria]'
                          : ''}
                      : {a.titulo}
                    </option>
                  ))}
                </select>
              </div>
            ) : alcance === 'etapa' ? (
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 block">
                  3. Bloque de Misiones:
                </label>
                <select
                  value={etapaSeleccionada <= bloquesMisiones.length ? etapaSeleccionada : 1}
                  onChange={(e) => setEtapaSeleccionada(parseInt(e.target.value, 10))}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs"
                >
                  {bloquesMisiones.map((bloque) => (
                    <option key={bloque.index} value={bloque.index}>
                      Bloque {bloque.index} (Niveles {bloque.min} a {bloque.max}{bloque.etiquetaTipo})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="font-extrabold text-slate-700 block">
                  3. Total Páginas A4:
                </label>
                <div className="px-3 py-2 bg-slate-200 rounded-xl font-bold text-slate-700 text-[11px]">
                  {actividadesAImprimir.length * (incluirMinijuegosPapel ? 2 : 1) +
                    (incluirPortada ? 1 : 0) +
                    (incluirSolucionario ? 1 : 0)}{' '}
                  páginas ({actividadesAImprimir.length} lecturas
                  {incluirMinijuegosPapel ? ` + ${actividadesAImprimir.length} pasatiempos` : ''}
                  {incluirPortada ? ' + portada' : ''}
                  {incluirSolucionario ? ' + solucionario' : ''})
                </div>
              </div>
            )}

            {/* 4. Opciones de Cuaderno */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                4. Opciones del Documento:
              </label>
              <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={incluirPortada}
                    onChange={(e) => setIncluirPortada(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>Portada</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={incluirMinijuegosPapel}
                    onChange={(e) => setIncluirMinijuegosPapel(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>Taller de Minijuegos en Papel</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-black text-indigo-800">
                  <input
                    type="checkbox"
                    checked={modoCopilotoOffline}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setModoCopilotoOffline(next);
                      if (next) setIncluirSolucionario(true);
                    }}
                    className="rounded text-indigo-600"
                  />
                  <span>Modo Copiloto Offline (Parejas)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={incluirSolucionario}
                    onChange={(e) => setIncluirSolucionario(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>{modoCopilotoOffline ? 'Clave Copiloto / Docente' : 'Solucionario Docente'}</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-bold text-slate-600">
                  <input
                    type="checkbox"
                    checked={modoAhorroTinta}
                    onChange={(e) => setModoAhorroTinta(e.target.checked)}
                    className="rounded text-indigo-600"
                  />
                  <span>Ahorro de Tinta</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* ÁREA DE CONTENIDO IMPRIMIBLE */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100 print:bg-white print:p-0 scrollbar-thin">
          <div ref={printContentRef} className="max-w-4xl mx-auto space-y-8 print:space-y-0">
            
            {/* PORTADA DEL CUADERNO */}
            {incluirPortada && alcance !== 'individual' && (
              <div className="print-page bg-white rounded-3xl p-8 sm:p-12 border-4 border-indigo-300 print:border-4 print:border-black shadow-sm print:shadow-none text-center space-y-6 flex flex-col justify-between min-h-[900px] mb-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 print:bg-slate-100 text-indigo-950 print:text-black text-xs font-black uppercase tracking-wider">
                    <span>📖 Cuaderno Oficial de Comprensión Lectora • Primaria</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-black font-['Fredoka'] text-indigo-950 print:text-black tracking-tight">
                    Cuaderno de Estrategias Lectoras
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 print:text-black font-semibold max-w-xl mx-auto font-['Fredoka']">
                    {cursoSeleccionado} • Retos de Comprensión, Textos e Infografías en Papel
                  </p>
                </div>

                {/* Resumen pedagógico */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-4">
                  <div className="p-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 print:bg-white">
                    <span className="text-3xl block mb-1">🔍</span>
                    <strong className="text-xs font-black text-slate-900 block font-['Fredoka']">
                      Comprensión Multi-Nivel
                    </strong>
                    <span className="text-[10px] text-slate-600">
                      Preguntas literales, inferenciales y deducción causal.
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 print:bg-white">
                    <span className="text-3xl block mb-1">📊</span>
                    <strong className="text-xs font-black text-slate-900 block font-['Fredoka']">
                      Textos Discontinuos
                    </strong>
                    <span className="text-[10px] text-slate-600">
                      Infografías, horarios, recetas, carteles y tablas.
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 print:bg-white">
                    <span className="text-3xl block mb-1">🧩</span>
                    <strong className="text-xs font-black text-slate-900 block font-['Fredoka']">
                      Retos y Pasatiempos
                    </strong>
                    <span className="text-[10px] text-slate-600">
                      Sopas de letras, palabras intrusas y crucigramas.
                    </span>
                  </div>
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
                      <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">Curso / Aula:</span>
                      <div className="border-b-2 border-slate-400 border-dotted h-6 font-bold text-xs">{cursoSeleccionado}</div>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">Colegio:</span>
                      <div className="border-b-2 border-slate-400 border-dotted h-6"></div>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-black text-slate-400 block mb-1">
                      Roles Cooperativos (Kagan):
                    </span>
                    <p className="text-[10px] text-slate-600">
                      🚀 Piloto • 🕵️ Detective en Papel • 📢 Portavoz / Consenso
                    </p>
                  </div>
                </div>

                <div className="text-xs text-slate-400 print:text-slate-600 border-t border-slate-200 pt-3">
                  Oculux EdTech • Adaptado a la Ley de Reducción de Pantallas • Material Didáctico Imprimible
                </div>
              </div>
            )}

            {/* FICHAS DE ACTIVIDADES DE ESTRATEGIAS */}
            {actividadesAImprimir.map((act) => (
              <React.Fragment key={act.id}>
                <div
                  className="print-page bg-white rounded-3xl p-6 sm:p-8 border-3 border-slate-300 print:border-2 print:border-black shadow-sm print:shadow-none space-y-6 mb-8"
                >
                  {/* CABECERA DE LA FICHA */}
                  <div className="border-b-2 border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-black text-xs font-['Fredoka']">
                          MISIÓN #{act.numero}
                        </span>
                        <span className="text-xs font-bold text-slate-500">{cursoSeleccionado}</span>
                      </div>
                      <h2 className="text-2xl font-black font-['Fredoka'] text-slate-900 print:text-black mt-1">
                        {act.titulo}
                      </h2>
                      {act.obraReferencia && (
                        <p className="text-xs text-slate-500 font-medium">
                          Referencia: {act.obraReferencia} ({act.totalPalabras} palabras)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white">
                        {modoCopilotoOffline ? (
                          <div className="space-y-0.5 text-[10px]">
                            <div><strong>🚀 Piloto:</strong> ____________________</div>
                            <div><strong>🕵️ Copiloto:</strong> ___________________</div>
                          </div>
                        ) : (
                          <>
                            <span className="font-bold text-slate-500 block text-[10px]">Alumno / Equipo:</span>
                            <span className="font-black text-slate-800">________________________</span>
                          </>
                        )}
                      </div>
                      <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white text-center">
                        <span className="font-bold text-slate-500 block text-[10px]">Aciertos:</span>
                        <span className="font-black text-slate-800">___ / 10 ⭐</span>
                      </div>
                    </div>
                  </div>

                  {modoCopilotoOffline && (
                    <div className="p-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 print:bg-white print:border-slate-500 text-[11px] flex flex-wrap items-center justify-between gap-2">
                      <span className="font-black text-indigo-950">
                        👥 Trabajo Offline en Pareja Copiloto: 1. Lectura en voz baja por turnos · 2. Subrayar evidencia en papel · 3. [ ] Consenso aprobado
                      </span>
                      <span className="font-bold text-slate-700">Firma Copiloto: ____________</span>
                    </div>
                  )}

                  {/* TEXTO DE LECTURA / INFOGRAFÍA MAQUETADA PARA PAPEL */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1">
                      📖 Texto de Lectura y Observación
                    </h3>

                    {/* Si tiene infografía estructurada */}
                    {act.infografiaData ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-indigo-50/50 print:bg-white border-2 border-indigo-200 print:border-slate-400">
                        {act.infografiaData.map((info: ElementoInfografia, iIdx: number) => (
                          <div key={iIdx} className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-xs text-indigo-950">
                              <span>{info.icono || '📌'}</span>
                              <strong className="font-['Fredoka']">{info.titulo}</strong>
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">{info.contenido}</p>
                            {info.datoDestacado && (
                              <span className="inline-block text-[10px] font-black text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                                {info.datoDestacado}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* Texto continuo */
                      <div className="p-5 rounded-2xl bg-slate-50 print:bg-white border-2 border-slate-200 print:border-slate-400">
                        <p className="font-['Fredoka'] text-sm sm:text-base leading-relaxed text-slate-900 font-medium whitespace-pre-line">
                          {act.textoCompleto}
                        </p>
                      </div>
                    )}

                    {/* Imágenes complementarias inseparables del texto */}
                    {(act.imagenLectura || (act.imagenesLectura && act.imagenesLectura.length > 0)) && (
                      <div className="print-avoid-break grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {[
                          ...(act.imagenLectura
                            ? [
                                {
                                  src: act.imagenLectura,
                                  alt: act.imagenLecturaAlt || act.titulo,
                                  pie: act.imagenLecturaPie,
                                },
                              ]
                            : []),
                          ...(act.imagenesLectura || []),
                        ].map((img, imgIdx) => (
                          <figure
                            key={imgIdx}
                            className="p-3 rounded-2xl border-2 border-slate-200 print:border-slate-400 bg-white text-center space-y-1.5"
                          >
                            <img
                              src={img.src}
                              alt={img.alt}
                              className="max-h-64 w-auto mx-auto rounded-lg object-contain"
                            />
                            {img.pie && (
                              <figcaption className="text-[11px] font-bold text-slate-600">{img.pie}</figcaption>
                            )}
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* CUESTIONARIO DE COMPRENSIÓN PARA LÁPIZ */}
                  <div className="space-y-3">
                    {act.preguntasDiez.length > 0 && (
                      <>
                        <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                          <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                            ✏️ Reto de Comprensión ({act.preguntasDiez.length} Preguntas con Lápiz)
                          </h3>
                          {act.preguntasDiez.length === 10 && (
                            <span className="text-[10px] font-bold text-slate-400">
                              4 Literales • 4 Inferenciales • 2 Globales
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          {act.preguntasDiez.map((p, pIdx) => (
                            <div
                              key={p.id || pIdx}
                              className="p-3 rounded-xl border border-slate-200 bg-white space-y-2 text-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-black text-slate-900 leading-snug font-['Fredoka']">
                                  {p.numero || pIdx + 1}. {p.enunciado}
                                </span>
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0 uppercase">
                                  {p.tipo}
                                </span>
                              </div>

                              <div className="space-y-1.5 pl-1 pt-1">
                                {p.opciones.map((opc, oIdx) => (
                                  <label
                                    key={oIdx}
                                    className="flex items-start gap-2 text-[11px] text-slate-700 leading-tight"
                                  >
                                    <span className="w-4 h-4 rounded border border-slate-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                      {['A', 'B', 'C', 'D'][oIdx]}
                                    </span>
                                    <span>{opc}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* TABLA DE VERDADERO (V) O FALSO (F) PARA LÁPIZ */}
                    {act.verdaderoFalso && act.verdaderoFalso.length > 0 && (
                      <div className="print-avoid-break pt-3 space-y-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                          ✓ Actividad Oficial: Indica si estas afirmaciones son Verdaderas (V) o Falsas (F)
                        </h4>
                        <table className="w-full border-collapse text-xs border border-slate-400">
                          <thead>
                            <tr className="bg-slate-100 print:bg-slate-100">
                              <th className="p-2 text-left border border-slate-400 font-black">Afirmación</th>
                              <th className="p-2 text-center border border-slate-400 font-black w-14">V</th>
                              <th className="p-2 text-center border border-slate-400 font-black w-14">F</th>
                            </tr>
                          </thead>
                          <tbody>
                            {act.verdaderoFalso.map((vf, vfIdx) => (
                              <tr key={vf.id || vfIdx}>
                                <td className="p-2 border border-slate-400 font-medium text-slate-800">
                                  {vfIdx + 1}. {vf.afirmacion}
                                </td>
                                <td className="p-2 border border-slate-400 text-center font-bold">[ ]</td>
                                <td className="p-2 border border-slate-400 text-center font-bold">[ ]</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* SELECCIÓN MÚLTIPLE OFICIAL PARA LÁPIZ */}
                    {act.multiSelectComprension && act.multiSelectComprension.length > 0 && (
                      <div className="print-avoid-break pt-3 space-y-2">
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
                          ☑️ Actividad Oficial: Marca TODAS las opciones verdaderas con lápiz
                        </h4>
                        <div className="space-y-2">
                          {act.multiSelectComprension.map((ms, msIdx) => (
                            <div key={ms.id || msIdx} className="p-3 rounded-xl border border-slate-300 bg-white space-y-1.5 text-xs">
                              <p className="font-black text-slate-900 font-['Fredoka']">
                                {msIdx + 1}. {ms.enunciado}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-1">
                                {ms.opciones.map((opc, oIdx) => (
                                  <span key={oIdx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                                    <span className="font-bold">[ ]</span>
                                    <span>{opc}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* RELACIONAR PAREJAS EN COMPRENSIÓN */}
                    {act.relacionarParejasComprension && act.relacionarParejasComprension.length > 0 && (
                      <div className="print-avoid-break pt-3 space-y-2">
                        {act.relacionarParejasComprension.map((rel, rIdx) => (
                          <div key={rel.id || rIdx} className="p-3 rounded-xl border border-slate-300 bg-white space-y-2 text-xs">
                            <h4 className="font-black text-slate-900 font-['Fredoka']">{rel.titulo}</h4>
                            <p className="text-[11px] text-slate-600">{rel.instrucciones}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div className="space-y-1">
                                {rel.parejas.map((p, pIdx) => (
                                  <div key={pIdx} className="p-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-bold">
                                    {pIdx + 1}. {p.izquierda}
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-1">
                                {rel.parejas
                                  .slice()
                                  .reverse()
                                  .map((p, pIdx) => (
                                    <div key={pIdx} className="p-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] flex items-center justify-between gap-2">
                                      <span>{p.derecha}</span>
                                      <span className="font-bold">[ ]</span>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ELEGIR PALABRA EN EL TEXTO */}
                    {act.elegirEnParrafoComprension && act.elegirEnParrafoComprension.length > 0 && (
                      <div className="print-avoid-break pt-3 space-y-2">
                        {act.elegirEnParrafoComprension.map((el, eIdx) => (
                          <div key={el.id || eIdx} className="p-3 rounded-xl border border-slate-300 bg-white space-y-1.5 text-xs">
                            <h4 className="font-black text-slate-900 font-['Fredoka']">{el.titulo}</h4>
                            <p className="text-[11px] text-slate-800 leading-relaxed">
                              {el.partes.map((pt, pIdx) => (
                                <React.Fragment key={pIdx}>
                                  {pt.antes || ''}
                                  <strong className="px-1 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-950">
                                    ({pt.opciones.join(' / ')})
                                  </strong>
                                  {pt.despues || ''}
                                </React.Fragment>
                              ))}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ETIQUETAR IMAGEN EN COMPRENSIÓN */}
                    {act.etiquetarImagenComprension && (
                      <div className="print-avoid-break pt-3">
                        <div className="p-3 rounded-xl border border-slate-300 bg-white space-y-2 text-xs">
                          <h4 className="font-black text-slate-900 font-['Fredoka']">{act.etiquetarImagenComprension.titulo}</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                            <img
                              src={act.etiquetarImagenComprension.imagenSrc}
                              alt={act.etiquetarImagenComprension.imagenAlt}
                              className="max-h-52 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                            />
                            <div className="space-y-1">
                              {act.etiquetarImagenComprension.puntos.map((pt, idx) => (
                                <div key={pt.id || idx} className="p-1.5 rounded border border-slate-200 bg-slate-50 font-bold text-[11px]">
                                  [ ] {idx + 1}. {pt.etiqueta}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PASATIEMPOS LINGÜÍSTICOS EN PAPEL (SOPA DE LETRAS ÚNICA DE LA MISIÓN) */}
                  {incluirMinijuegosPapel && sopaPasatiempoPorId[act.id] && (
                    <div className="p-4 rounded-2xl border-2 border-dashed border-amber-300 print:border-slate-400 bg-amber-50/40 print:bg-white space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🧩</span>
                          <h4 className="font-black text-xs text-amber-950 print:text-black font-['Fredoka'] uppercase tracking-wider">
                            Pasatiempo Lingüístico Offline • Sopa de Letras del Relato
                          </h4>
                        </div>
                        <span className="text-[10px] font-bold text-amber-800">
                          Encuentra las palabras clave en la sopa con lápiz
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-around gap-4 pt-1">
                        {/* Matriz dinámica generada específicamente para esta misión */}
                        <div className="font-mono text-xs sm:text-sm font-bold tracking-widest text-slate-800 bg-white p-3 rounded-xl border border-amber-200 print:border-slate-300 text-center select-none">
                          {sopaPasatiempoPorId[act.id].matriz.map((fila, fIdx) => (
                            <p key={fIdx}>{fila.join(' ')}</p>
                          ))}
                        </div>

                        <div className="space-y-1 text-xs">
                          <span className="font-black text-slate-800 block">Palabras Ocultas:</span>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-600">
                            {sopaPasatiempoPorId[act.id].palabrasOcultas.map((pal, pIdx) => (
                              <span key={pIdx}>[ ] {pal}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PIE DE FIRMA Y COEVALUACIÓN DE LA FICHA DE LECTURA */}
                  <div className="pt-3 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-800">Grado de Adquisición Semafórico:</span>
                      <div className="flex items-center gap-1.5 font-bold flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-red-300 bg-red-50 text-red-900">
                          <SemaforoDot grado="Rojo" size="xs" /> 1-4
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-yellow-400 bg-yellow-100 text-yellow-950">
                          <SemaforoDot grado="Naranja" size="xs" /> 5-6
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-green-300 bg-green-50 text-green-950">
                          <SemaforoDot grado="Amarillo" size="xs" /> 7-8
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-green-400 bg-green-100 text-green-950">
                          <SemaforoDot grado="Verde" size="xs" /> 9-10
                        </span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-medium">
                      Firma del Maestro / Equipo: [________________________]
                    </div>
                  </div>
                </div>

                {/* PÁGINA 2+: TALLER COMPLETO DE MINIJUEGOS Y PASATIEMPOS LINGÜÍSTICOS (TODOS LOS EJERCICIOS PARA COPILOTO) */}
                {incluirMinijuegosPapel && act.minijuegos && (
                  <div
                    key={`${act.id}_minijuegos`}
                    className="break-after-page bg-white rounded-3xl p-6 sm:p-8 border-3 border-amber-300 print:border-2 print:border-black shadow-sm print:shadow-none space-y-5 mb-8"
                  >
                    {/* CABECERA DEL TALLER DE PASATIEMPOS */}
                    <div className="print-avoid-break border-b-2 border-amber-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs font-['Fredoka']">
                            TALLER DE PASATIEMPOS • MISIÓN #{act.numero}
                          </span>
                          <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            Modo Copiloto & Papel • Todos los Ejercicios
                          </span>
                        </div>
                        <h3 className="text-2xl font-black font-['Fredoka'] text-slate-900 print:text-black mt-1">
                          Retos Lingüísticos de «{act.titulo}»
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Vocabulario, agilidad visual y ortografía completos para resolver con lápiz o acompañar en modo copiloto.
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 text-xs">
                        <div className="border border-slate-300 print:border-black rounded-xl p-2 bg-slate-50 print:bg-white">
                          <span className="font-bold text-slate-500 block text-[10px]">Detective / Copiloto:</span>
                          <span className="font-black text-slate-800">____________________</span>
                        </div>
                        <div className="border border-amber-300 print:border-black rounded-xl p-2 bg-amber-50 print:bg-white text-center">
                          <span className="font-bold text-amber-800 block text-[10px]">Retos Resueltos:</span>
                          <span className="font-black text-amber-950">___ / 3 ⭐</span>
                        </div>
                      </div>
                    </div>

                    {/* RETO 1: SEMÁNTICA Y SIGNIFICADOS */}
                    {act.minijuegos.semantica && (
                      <div className={`print-avoid-break p-4 rounded-2xl border-2 ${modoAhorroTinta ? 'border-slate-800 bg-white' : 'border-amber-300 bg-amber-50/50'} space-y-3`}>
                        <div className="flex items-center justify-between border-b border-black/10 pb-1.5 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">🧩</span>
                            <h4 className="font-black text-xs font-['Fredoka'] uppercase tracking-wider text-slate-900">
                              Reto 1 • Semántica: {act.minijuegos.semantica.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-amber-900">
                            {act.minijuegos.semantica.instrucciones}
                          </span>
                        </div>

                        {act.minijuegos.semantica.parejas && act.minijuegos.semantica.parejas.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-slate-500 block">
                                Palabras del reto (Números 1 a {act.minijuegos.semantica.parejas.length}):
                              </span>
                              {act.minijuegos.semantica.parejas.map((p, pIdx) => (
                                <div key={pIdx} className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-300">
                                  <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] flex items-center justify-center border border-amber-500 shrink-0">
                                    {pIdx + 1}
                                  </span>
                                  <strong className="font-['Fredoka'] text-slate-900">{p.palabra}</strong>
                                </div>
                              ))}
                            </div>

                            <div className="space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-slate-500 block">
                                Significados desordenados (Escribe en la casilla el número):
                              </span>
                              {(definicionesDesordenadasPorId[act.id] || act.minijuegos.semantica.parejas.slice().reverse()).map((p, dIdx) => (
                                <div key={dIdx} className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-300">
                                  <span className="w-6 h-6 rounded-lg border-2 border-dashed border-slate-500 bg-slate-50 font-bold text-xs flex items-center justify-center text-slate-700 shrink-0">
                                    [  ]
                                  </span>
                                  <span className="text-[11px] text-slate-700 leading-tight">{p.definicion}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Uso en oración (01, 03, 12) */}
                        {act.minijuegos.semantica.oracionesUso && act.minijuegos.semantica.oracionesUso.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                            {act.minijuegos.semantica.oracionesUso.map((item, idx) => (
                              <div key={item.id || idx} className="p-2.5 bg-white rounded-xl border border-slate-300 space-y-1.5">
                                <span className="font-black text-slate-900 font-['Fredoka'] block">
                                  {idx + 1}. {item.palabra}
                                </span>
                                {item.frases.map((f, fIdx) => (
                                  <div key={fIdx} className="flex items-start gap-1.5 text-[11px] text-slate-700">
                                    <span className="font-bold">[ ]</span>
                                    <span>{f}</span>
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Palabra intrusa (02, 08, 09, 10, 11) */}
                        {act.minijuegos.semantica.palabrasIntrusas && act.minijuegos.semantica.palabrasIntrusas.length > 0 && (
                          <div className="space-y-2 text-xs">
                            <span className="text-[10px] font-black uppercase text-slate-600 block">
                              Tacha o rodea la palabra intrusa en cada serie:
                            </span>
                            {act.minijuegos.semantica.palabrasIntrusas.map((g, idx) => (
                              <div key={g.id || idx} className="p-2.5 bg-white rounded-xl border border-slate-300 space-y-1">
                                {g.enunciado && (
                                  <span className="text-[10px] font-bold text-slate-500 block">{g.enunciado}</span>
                                )}
                                <div className="flex flex-wrap gap-2 font-black text-slate-900 font-['Fredoka']">
                                  <span className="text-slate-500">{idx + 1}.</span>
                                  {g.palabras.map((pal, pIdx) => (
                                    <span key={pIdx} className="px-2 py-0.5 rounded border border-slate-300 bg-slate-50">
                                      {pal}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Etiquetar imagen (07 Cupón ONCE) */}
                        {act.minijuegos.semantica.etiquetarImagen && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center text-xs bg-white p-3 rounded-xl border border-slate-300">
                            <img
                              src={act.minijuegos.semantica.etiquetarImagen.imagenSrc}
                              alt={act.minijuegos.semantica.etiquetarImagen.imagenAlt}
                              className="max-h-52 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                            />
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-black uppercase text-slate-500 block">
                                Señala con una flecha y escribe en la imagen estas partes:
                              </span>
                              {act.minijuegos.semantica.etiquetarImagen.puntos.map((pt, idx) => (
                                <div key={pt.id || idx} className="flex items-center gap-2 p-1.5 rounded-lg border border-slate-200 bg-slate-50">
                                  <span className="font-black text-amber-800">[ ] {idx + 1}.</span>
                                  <span className="font-bold text-slate-800">{pt.etiqueta}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {act.minijuegos.semantica.crucigrama && (
                          <div className="space-y-2 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1 bg-white p-2.5 rounded-xl border border-slate-200">
                                <strong className="text-[10px] uppercase font-black text-slate-700 block">Pistas Horizontales:</strong>
                                {act.minijuegos.semantica.crucigrama.pistasHorizontales.map((p) => (
                                  <p key={p.numero} className="text-[11px] text-slate-700">
                                    <strong>{p.numero}.</strong> {p.pista} ({p.palabra.length} letras)
                                  </p>
                                ))}
                              </div>
                              <div className="space-y-1 bg-white p-2.5 rounded-xl border border-slate-200">
                                <strong className="text-[10px] uppercase font-black text-slate-700 block">Pistas Verticales:</strong>
                                {act.minijuegos.semantica.crucigrama.pistasVerticales.map((p) => (
                                  <p key={p.numero} className="text-[11px] text-slate-700">
                                    <strong>{p.numero}.</strong> {p.pista} ({p.palabra.length} letras)
                                  </p>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                        {/* Palabras relacionadas por sentido (04) */}
                        {act.minijuegos.semantica.palabrasRelacionadas &&
                          act.minijuegos.semantica.palabrasRelacionadas.length > 0 && (
                            <div className="space-y-2 text-xs">
                              {act.minijuegos.semantica.palabrasRelacionadas.map((it, idx) => (
                                <div key={it.id || idx} className="p-2.5 bg-white rounded-xl border border-slate-300 space-y-1">
                                  <span className="font-black text-slate-900 font-['Fredoka'] block">
                                    {idx + 1}. {it.palabraBase}
                                  </span>
                                  <div className="flex flex-wrap gap-2">
                                    {it.opciones.map((opc, oIdx) => (
                                      <span key={oIdx} className="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 text-[11px] font-bold">
                                        [ ] {opc}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    )}

                    {/* RETO 2: AGILIDAD OCULAR Y PERCEPCIÓN (10+ PALABRAS / SOPA / SÍLABAS) */}
                    {act.minijuegos.agilidadOcular && (
                      <div className={`p-4 rounded-2xl border-2 ${modoAhorroTinta ? 'border-slate-800 bg-white' : 'border-indigo-300 bg-indigo-50/50'} space-y-3`}>
                        <div className="print-avoid-break flex items-center justify-between border-b border-black/10 pb-1.5 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">👁️</span>
                            <h4 className="font-black text-xs font-['Fredoka'] uppercase tracking-wider text-slate-900">
                              Reto 2 • Agilidad Ocular: {act.minijuegos.agilidadOcular.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-indigo-900">
                            {act.minijuegos.agilidadOcular.instrucciones}
                          </span>
                        </div>

                        {/* SOPA DE LETRAS CON LA MATRIZ 10x10 Y 10 PALABRAS */}
                        {act.minijuegos.agilidadOcular.sopaLetras && (
                          <div className="print-avoid-break flex flex-col sm:flex-row items-center justify-around gap-4 pt-1">
                            <div className="p-3 bg-white rounded-xl border-2 border-indigo-200 print:border-black font-mono text-xs sm:text-sm font-black tracking-widest text-slate-900 select-none shadow-xs text-center">
                              {act.minijuegos.agilidadOcular.sopaLetras.matriz.map((fila, fIdx) => (
                                <div key={fIdx} className="leading-relaxed">
                                  {fila.join(' ')}
                                </div>
                              ))}
                            </div>

                            <div className="space-y-2 text-xs">
                              <span className="font-black text-slate-900 block font-['Fredoka']">
                                🔍 {act.minijuegos.agilidadOcular.sopaLetras.palabrasOcultas.length} Palabras a Encontrar ({act.minijuegos.agilidadOcular.sopaLetras.tematica}):
                              </span>
                              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-800">
                                {act.minijuegos.agilidadOcular.sopaLetras.palabrasOcultas.map((pal, idx) => (
                                  <label key={idx} className="flex items-center gap-1.5 font-bold">
                                    <span className="w-4 h-4 rounded border-2 border-slate-400 inline-flex items-center justify-center text-[10px]"></span>
                                    <span>{idx + 1}. {pal}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* PALABRAS INVERTIDAS (10+ EJERCICIOS) */}
                        {act.minijuegos.agilidadOcular.palabrasAlReves && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-black uppercase text-indigo-900 block">
                              Descubre las {act.minijuegos.agilidadOcular.palabrasAlReves.length} palabras invertidas:
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                              {act.minijuegos.agilidadOcular.palabrasAlReves.map((p, idx) => (
                                <div key={idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase text-slate-400">#{idx + 1} Invertida:</span>
                                    <span className="font-mono text-sm font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                      {p.invertida}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-600 italic">Pista: {p.pista}</p>
                                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-500">Al derecho:</span>
                                    <span className="font-mono font-black text-xs text-slate-800 border-b-2 border-slate-400 flex-1 h-5"></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* SÍLABAS DESORDENADAS (10+ EJERCICIOS) */}
                        {act.minijuegos.agilidadOcular.silabasDesordenadas && (
                          <div className="space-y-2">
                            <span className="text-[10px] font-black uppercase text-indigo-900 block">
                              Ordena las sílabas de las {act.minijuegos.agilidadOcular.silabasDesordenadas.length} palabras:
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                              {act.minijuegos.agilidadOcular.silabasDesordenadas.map((s, idx) => (
                                <div key={idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 space-y-1.5">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-black text-indigo-800 mr-1">#{idx + 1}</span>
                                    {s.silabas.map((silaba, sIdx) => (
                                      <span key={sIdx} className="px-2 py-0.5 bg-amber-100 border border-amber-300 text-amber-950 font-black text-xs rounded-lg font-['Fredoka']">
                                        {silaba}
                                      </span>
                                    ))}
                                  </div>
                                  <p className="text-[11px] text-slate-600 italic">Pista: {s.pista}</p>
                                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-500">Palabra ordenada:</span>
                                    <span className="font-mono font-black text-xs text-slate-800 border-b-2 border-slate-400 flex-1 h-5"></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* LECTURA EN ESPIRAL */}
                        {act.minijuegos.agilidadOcular.lecturaEspiral && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2.5 text-xs">
                            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex justify-center">
                              <div className="inline-flex flex-col items-start gap-1 font-mono text-sm font-black text-slate-900 tracking-[0.35em]">
                                {act.minijuegos.agilidadOcular.lecturaEspiral.frasesContinuas.map((fila, rIdx) => (
                                  <div key={rIdx}>{fila}</div>
                                ))}
                              </div>
                            </div>
                            <p className="font-bold text-slate-900 font-['Fredoka']">
                              Reto: {act.minijuegos.agilidadOcular.lecturaEspiral.preguntaReto}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {act.minijuegos.agilidadOcular.lecturaEspiral.opciones.map((opc, oIdx) => (
                                <label key={oIdx} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                                  <span className="w-3.5 h-3.5 rounded-full border border-slate-400 inline-block shrink-0"></span>
                                  <span>{opc}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* ORDENAR SENTENCIAS / SECUENCIAS EN PAPEL */}
                        {(act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias) &&
                          (act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias)!.length > 0 && (
                            <div className="space-y-2 pt-1">
                              <span className="text-[10px] font-black uppercase text-indigo-900 block">
                                Ordena las sentencias correctamente con lápiz:
                              </span>
                              <div className="space-y-2 text-xs">
                                {(act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias)!.map(
                                  (ej, idx) => (
                                    <div
                                      key={ej.id || idx}
                                      className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 space-y-1.5"
                                    >
                                      <p className="font-bold text-slate-900 font-['Fredoka'] text-[11px]">
                                        {idx + 1}. {ej.titulo || ej.instruccion || 'Ordena los fragmentos:'}
                                      </p>
                                      <div className="flex flex-wrap gap-1.5">
                                        {ej.fragmentosDesordenados.map((frag, fIdx) => (
                                          <span
                                            key={fIdx}
                                            className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-950"
                                          >
                                            [ {frag} ]
                                          </span>
                                        ))}
                                      </div>
                                      <div className="pt-1 border-b border-dashed border-slate-400 h-5"></div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          )}

                        {/* CONTAR EN CUADRÍCULA / LISTAS / IMAGEN (01, 03, 04, 10, 11) */}
                        {act.minijuegos.agilidadOcular.contarEnCuadricula && (
                          <div className="space-y-3">
                            {act.minijuegos.agilidadOcular.contarEnCuadricula.bloques.map((b) => (
                              <div key={b.id} className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                                <strong className="font-black text-slate-900 font-['Fredoka'] block">{b.titulo}</strong>
                                {b.tipoVisual === 'matriz_caracteres' && b.filas && (
                                  <div className="font-mono text-xs font-black tracking-widest bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-center">
                                    {b.filas.map((fila, fIdx) => (
                                      <div key={fIdx}>{fila.join(' ')}</div>
                                    ))}
                                  </div>
                                )}
                                {b.tipoVisual === 'lista_palabras' && b.listaPalabras && (
                                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 text-[11px] font-bold text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                                    {b.listaPalabras.map((pal, pIdx) => (
                                      <span key={pIdx}>{pal}</span>
                                    ))}
                                  </div>
                                )}
                                {b.tipoVisual === 'imagen_matriz' && b.imagenSrc && (
                                  <img
                                    src={b.imagenSrc}
                                    alt={b.imagenAlt || b.titulo}
                                    className="max-h-56 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                                  />
                                )}
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {b.objetivos.map((obj, oIdx) => (
                                    <span key={oIdx} className="px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-[11px] font-bold text-indigo-950">
                                      {obj.icono ? `${obj.icono} ` : ''}{obj.etiqueta}: [ ______ ]
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* BUSCAR OBJETOS O DIFERENCIAS SOBRE ILUSTRACIONES (02, 05, 08) */}
                        {act.minijuegos.agilidadOcular.buscarHotspots && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2.5 text-xs">
                            <div className={`grid gap-3 ${act.minijuegos.agilidadOcular.buscarHotspots.imagenReferenciaSrc ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                              {act.minijuegos.agilidadOcular.buscarHotspots.imagenReferenciaSrc && (
                                <figure className="text-center space-y-1">
                                  <img
                                    src={act.minijuegos.agilidadOcular.buscarHotspots.imagenReferenciaSrc}
                                    alt={act.minijuegos.agilidadOcular.buscarHotspots.imagenReferenciaAlt || 'Imagen A'}
                                    className="max-h-60 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                                  />
                                  <figcaption className="text-[10px] font-bold text-slate-500">Imagen A (Original)</figcaption>
                                </figure>
                              )}
                              <figure className="text-center space-y-1">
                                <img
                                  src={act.minijuegos.agilidadOcular.buscarHotspots.imagenInteractivaSrc}
                                  alt={act.minijuegos.agilidadOcular.buscarHotspots.imagenInteractivaAlt}
                                  className="max-h-60 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                                />
                                {act.minijuegos.agilidadOcular.buscarHotspots.imagenReferenciaSrc && (
                                  <figcaption className="text-[10px] font-bold text-slate-500">Imagen B (Rodea las diferencias)</figcaption>
                                )}
                              </figure>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-slate-700 pt-1">
                              {act.minijuegos.agilidadOcular.buscarHotspots.objetivos.map((obj, idx) => (
                                <span key={obj.id || idx} className="font-bold">
                                  [ ] {idx + 1}. {obj.etiqueta}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* PALABRA ÚNICA EN CUADRÍCULA TIPOGRÁFICA (06) */}
                        {act.minijuegos.agilidadOcular.palabraUnica && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            <span className="text-[10px] font-black uppercase text-indigo-900 block">
                              Rodea con lápiz la única palabra que NO está repetida:
                            </span>
                            <div className="grid grid-cols-3 gap-2 text-center font-bold text-slate-900">
                              {act.minijuegos.agilidadOcular.palabraUnica.celdas.flat().map((celda, cIdx) => (
                                <div key={cIdx} className="p-2 rounded border border-slate-200 bg-slate-50">
                                  {celda.texto}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* EMPAREJAR PALABRAS EN REFLEJO / ESPEJO (07) */}
                        {act.minijuegos.agilidadOcular.emparejarReflejos && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            <span className="text-[10px] font-black uppercase text-indigo-900 block">
                              Une cada palabra normal con su reflejo invertido:
                            </span>
                            <div className="grid grid-cols-2 gap-3 font-mono font-bold">
                              <div className="space-y-1">
                                {act.minijuegos.agilidadOcular.emparejarReflejos.parejas.map((p, idx) => (
                                  <div key={idx} className="p-1.5 rounded border border-slate-200 bg-slate-50">
                                    {idx + 1}. {p.derecha}
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-1">
                                {act.minijuegos.agilidadOcular.emparejarReflejos.parejas
                                  .slice()
                                  .reverse()
                                  .map((p, idx) => (
                                    <div key={idx} className="p-1.5 rounded border border-slate-200 bg-slate-50 flex items-center justify-between">
                                      <span>{p.invertida}</span>
                                      <span>[  ]</span>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* OBSERVACIÓN VISUAL DE IMAGEN CON PREGUNTAS (09) */}
                        {act.minijuegos.agilidadOcular.observacionImagen && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2.5 text-xs">
                            <img
                              src={act.minijuegos.agilidadOcular.observacionImagen.imagenSrc}
                              alt={act.minijuegos.agilidadOcular.observacionImagen.imagenAlt}
                              className="max-h-52 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {act.minijuegos.agilidadOcular.observacionImagen.preguntas.map((q, idx) => (
                                <div key={q.id || idx} className="p-2 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                                  <p className="font-bold text-slate-900 text-[11px]">
                                    {idx + 1}. {q.pregunta}
                                  </p>
                                  {q.opciones ? (
                                    <div className="flex flex-wrap gap-2 text-[10px]">
                                      {q.opciones.map((o, oIdx) => (
                                        <span key={oIdx}>[ ] {o}</span>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="border-b border-dashed border-slate-400 h-4"></div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* SELECCIÓN MÚLTIPLE DE CELDAS EN ATENCIÓN (01) */}
                        {act.minijuegos.agilidadOcular.seleccionMultipleCeldas && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            <span className="text-[10px] font-black uppercase text-indigo-900 block">
                              {act.minijuegos.agilidadOcular.seleccionMultipleCeldas.subtitulo ||
                                'Marca los elementos que correspondan:'}
                            </span>
                            {act.minijuegos.agilidadOcular.seleccionMultipleCeldas.imagenSrc && (
                              <img
                                src={act.minijuegos.agilidadOcular.seleccionMultipleCeldas.imagenSrc}
                                alt={act.minijuegos.agilidadOcular.seleccionMultipleCeldas.imagenAlt || 'Ilustración'}
                                className="max-h-48 w-auto mx-auto rounded-lg object-contain border border-slate-200"
                              />
                            )}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px] font-bold text-slate-800">
                              {act.minijuegos.agilidadOcular.seleccionMultipleCeldas.celdas.map((celda) => (
                                <div key={celda.id} className="p-1.5 rounded border border-slate-300 bg-slate-50">
                                  [ ] {celda.texto}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* RETO 3: ORTOGRAFÍA POSITIVA Y VOCABULARIO EN CONTEXTO (10+ HUECOS + 10+ HOMÓFONAS) */}
                    {act.minijuegos.ortografiaVocabulario && (
                      <div className={`p-4 rounded-2xl border-2 ${modoAhorroTinta ? 'border-slate-800 bg-white' : 'border-emerald-300 bg-emerald-50/50'} space-y-3`}>
                        <div className="print-avoid-break flex items-center justify-between border-b border-black/10 pb-1.5 flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">✍️</span>
                            <h4 className="font-black text-xs font-['Fredoka'] uppercase tracking-wider text-slate-900">
                              Reto 3 • {act.isOfficialNca ? 'Leer Mejor' : 'Ortografía y Regla'}: {act.minijuegos.ortografiaVocabulario.titulo}
                            </h4>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-900">
                            {act.minijuegos.ortografiaVocabulario.instrucciones}
                          </span>
                        </div>

                        {/* REGLA EXPLICADA DESTACADA */}
                        {act.minijuegos.ortografiaVocabulario.reglaExplicada && (
                          <div className="print-avoid-break p-2.5 bg-white rounded-xl border border-emerald-300 flex items-start gap-2 text-xs shadow-xs">
                            <span className="text-base">💡</span>
                            <div>
                              <strong className="text-emerald-950 font-['Fredoka'] block text-[11px]">
                                {act.minijuegos.ortografiaVocabulario.tipo === 'completar_regla_ortografica' &&
                                !act.minijuegos.ortografiaVocabulario.titulo.toLowerCase().includes('frases hechas')
                                  ? '¡Regla de Oro Ortográfica!:'
                                  : 'Pista y Estrategia:'}
                              </strong>
                              <span className="text-slate-700 text-[11px] leading-relaxed">
                                {act.minijuegos.ortografiaVocabulario.reglaExplicada}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* ORACIONES CON HUECOS (10+ EJERCICIOS) */}
                        {act.minijuegos.ortografiaVocabulario.ejerciciosHuecos && act.minijuegos.ortografiaVocabulario.ejerciciosHuecos.length > 0 && (
                          <div className="space-y-2 text-xs">
                            <span className="text-[10px] font-black uppercase text-emerald-900 block">
                              A. Elige la opción correcta para cada frase ({act.minijuegos.ortografiaVocabulario.ejerciciosHuecos.length} ejercicios):
                            </span>
                            {act.minijuegos.ortografiaVocabulario.ejerciciosHuecos.map((ej, idx) => (
                              <div key={idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <span className="font-bold text-slate-900 font-['Fredoka'] text-[11px]">
                                  {idx + 1}. {ej.fraseConHueco}
                                </span>
                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {ej.opciones.map((opc, oIdx) => (
                                      <span key={oIdx} className="px-2 py-0.5 rounded border border-slate-400 bg-slate-50 font-bold text-[10px]">
                                        [ ] {opc}
                                      </span>
                                    ))}
                                  </div>
                                  {!ej.palabraCompleta.includes(' ') && (
                                    <div className="text-[10px] text-slate-500 font-mono">
                                      Palabra: ______________
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* HOMÓFONAS EN CONTEXTO (10+ EJERCICIOS) */}
                        {act.minijuegos.ortografiaVocabulario.homofonas && act.minijuegos.ortografiaVocabulario.homofonas.length > 0 && (
                          <div className="space-y-2 text-xs pt-2">
                            <span className="text-[10px] font-black uppercase text-emerald-900 block">
                              B. Palabras que suenan igual ({act.minijuegos.ortografiaVocabulario.homofonas.length} ejercicios):
                            </span>
                            {act.minijuegos.ortografiaVocabulario.homofonas.map((h, idx) => (
                              <div key={idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <span className="font-bold text-slate-900 text-[11px]">
                                  {idx + 1}. {h.contextoFrase}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="px-2.5 py-0.5 rounded border border-slate-400 bg-slate-50 font-bold text-[10px]">
                                    ( ) {h.pareja[0]}
                                  </span>
                                  <span className="px-2.5 py-0.5 rounded border border-slate-400 bg-slate-50 font-bold text-[10px]">
                                    ( ) {h.pareja[1]}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* SINÓNIMOS Y ANTÓNIMOS */}
                        {act.minijuegos.ortografiaVocabulario.sinonimosAntonimos && act.minijuegos.ortografiaVocabulario.sinonimosAntonimos.length > 0 && (
                          <div className="space-y-2 text-xs pt-2">
                            <span className="text-[10px] font-black uppercase text-emerald-900 block">
                              C. Sinónimos y antónimos del relato:
                            </span>
                            {act.minijuegos.ortografiaVocabulario.sinonimosAntonimos.map((sa, idx) => (
                              <div key={idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 flex items-center justify-between gap-2">
                                <div>
                                  <span className="text-[10px] text-slate-500 uppercase font-black">
                                    {sa.esSinonimo ? 'Sinónimo de:' : 'Antónimo de:'}
                                  </span>{' '}
                                  <strong className="text-slate-900 font-['Fredoka']">{sa.palabraBase}</strong>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {sa.opciones.map((opc, oIdx) => (
                                    <span key={oIdx} className="px-2 py-0.5 rounded border border-slate-300 text-[10px] font-bold">
                                      [ ] {opc}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* TEXTO CON HUECOS Y BANCO NUMERADO (04) */}
                        {act.minijuegos.ortografiaVocabulario.textoHuecosBanco && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2.5 text-xs">
                            <p className="font-['Fredoka'] text-slate-900 leading-relaxed">
                              {act.minijuegos.ortografiaVocabulario.textoHuecosBanco.textoConSlots.replace(
                                /\{\{(\d+)\}\}/g,
                                (_m, g1) => ` (${Number(g1) + 1})________ `
                              )}
                            </p>
                            <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-200">
                              <span className="text-[10px] font-black uppercase text-emerald-900 w-full">Banco de palabras:</span>
                              {act.minijuegos.ortografiaVocabulario.textoHuecosBanco.banco.map((b) => (
                                <span key={b.num} className="px-2 py-0.5 rounded border border-slate-300 bg-slate-50 font-bold text-[11px]">
                                  {b.num}. {b.palabra}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* PALABRA SOBRANTE (06) */}
                        {act.minijuegos.ortografiaVocabulario.palabrasSobrantes &&
                          act.minijuegos.ortografiaVocabulario.palabrasSobrantes.length > 0 && (
                            <div className="space-y-1.5 text-xs">
                              <span className="text-[10px] font-black uppercase text-emerald-900 block">
                                Tacha en cada frase la palabra SOBRANTE entre corchetes:
                              </span>
                              {act.minijuegos.ortografiaVocabulario.palabrasSobrantes.map((it, idx) => (
                                <div key={it.id || idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 text-[11px] font-medium text-slate-800">
                                  <strong className="mr-1">{idx + 1}.</strong>
                                  {it.antes}{' '}
                                  <strong className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-300 text-slate-950">
                                    [ {it.opcionA} / {it.opcionB} ]
                                  </strong>{' '}
                                  {it.despues}
                                </div>
                              ))}
                            </div>
                          )}

                        {/* COMPARAR DOS TEXTOS Y SEÑALAR CAMBIOS (07, 12) */}
                        {act.minijuegos.ortografiaVocabulario.compararTextos && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                                <span className="text-[10px] font-black uppercase text-slate-500 block mb-1">Texto Original</span>
                                <p className="text-[11px] text-slate-800 leading-relaxed whitespace-pre-line">
                                  {act.minijuegos.ortografiaVocabulario.compararTextos.textoOriginal}
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                                <span className="text-[10px] font-black uppercase text-slate-500 block mb-1">Texto Modificado (Rodea diferencias)</span>
                                <p className="text-[11px] text-slate-800 leading-relaxed whitespace-pre-line">
                                  {act.minijuegos.ortografiaVocabulario.compararTextos.textoModificado}
                                </p>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-600 font-bold">
                              Palabras distintas encontradas: _________________________________________________
                            </p>
                          </div>
                        )}

                        {/* BUSCAR EN LÍNEAS NUMERADAS (08) */}
                        {act.minijuegos.ortografiaVocabulario.buscarEnLineas && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px]">
                              {act.minijuegos.ortografiaVocabulario.buscarEnLineas.lineas.map((lin, idx) => (
                                <p key={idx} className="text-slate-800">
                                  <strong className="text-emerald-900 mr-1.5">{idx + 1}.</strong>
                                  {lin}
                                </p>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                              {act.minijuegos.ortografiaVocabulario.buscarEnLineas.objetivos.map((obj) => (
                                <div key={obj.id} className="p-1.5 rounded border border-slate-200 font-bold">
                                  {obj.palabra}: Línea(s) ________
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* CONSTRUCTOR DE COLUMNAS (10, 11) */}
                        {act.minijuegos.ortografiaVocabulario.constructorColumnas && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2 text-xs">
                            {act.minijuegos.ortografiaVocabulario.constructorColumnas.ejemploFijo && (
                              <p className="text-[11px] font-bold text-emerald-900 bg-emerald-50 p-2 rounded border border-emerald-200">
                                Ejemplo: {act.minijuegos.ortografiaVocabulario.constructorColumnas.ejemploFijo}
                              </p>
                            )}
                            <div className="overflow-x-auto">
                              <table className="w-full border-collapse border border-slate-400 text-[11px]">
                                <tbody>
                                  {Array.from({
                                    length: Math.max(
                                      ...act.minijuegos.ortografiaVocabulario.constructorColumnas.columnas.map((c) => c.length)
                                    ),
                                  }).map((_, rIdx) => (
                                    <tr key={rIdx}>
                                      {act.minijuegos.ortografiaVocabulario!.constructorColumnas!.columnas.map((col, cIdx) => (
                                        <td key={cIdx} className="p-1.5 border border-slate-400 font-bold text-slate-800 text-center">
                                          {col[rIdx] || ''}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <div className="space-y-1.5 pt-1">
                              {(() => {
                                const cc = act.minijuegos.ortografiaVocabulario!.constructorColumnas!;
                                const ejLimpio = cc.ejemploFijo ? cc.ejemploFijo.replace(/^\s*\d+[.)]\s*/, '').trim().toLowerCase() : '';
                                const filasEscribir = cc.oracionesCorrectas.filter(
                                  (o) => !ejLimpio || o.trim().toLowerCase() !== ejLimpio
                                );
                                return filasEscribir.map((_o, idx) => (
                                  <div key={idx} className="text-[11px] text-slate-600">
                                    {idx + 1}. ______________________________________________________________________
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        )}

                        {/* ORDENAR SENTENCIAS EN LEER MEJOR (02, 05) */}
                        {act.minijuegos.ortografiaVocabulario.ordenarSentencias &&
                          act.minijuegos.ortografiaVocabulario.ordenarSentencias.length > 0 && (
                            <div className="space-y-2 text-xs">
                              <span className="text-[10px] font-black uppercase text-emerald-900 block">
                                Ordena los fragmentos para reconstruir las oraciones del texto:
                              </span>
                              {act.minijuegos.ortografiaVocabulario.ordenarSentencias.map((ej, idx) => (
                                <div key={ej.id || idx} className="print-avoid-break p-2.5 bg-white rounded-xl border border-slate-300 space-y-1.5">
                                  <p className="font-bold text-slate-900 text-[11px]">
                                    {idx + 1}. {ej.titulo || ej.instruccion || 'Ordena las palabras:'}
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {ej.fragmentosDesordenados.map((frag, fIdx) => (
                                      <span key={fIdx} className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-950">
                                        [ {frag} ]
                                      </span>
                                    ))}
                                  </div>
                                  <div className="pt-1 border-b border-dashed border-slate-400 h-5"></div>
                                </div>
                              ))}
                            </div>
                          )}

                        {/* LECTURA EN ESPIRAL EN LEER MEJOR (03, 09) */}
                        {act.minijuegos.ortografiaVocabulario.lecturaEspiral && (
                          <div className="print-avoid-break p-3 bg-white rounded-xl border border-slate-300 space-y-2.5 text-xs">
                            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex justify-center">
                              <div className="inline-flex flex-col items-start gap-1 font-mono text-sm font-black text-slate-900 tracking-[0.35em]">
                                {act.minijuegos.ortografiaVocabulario.lecturaEspiral.frasesContinuas.map((fila, rIdx) => (
                                  <div key={rIdx}>{fila}</div>
                                ))}
                              </div>
                            </div>
                            <p className="font-bold text-slate-900 font-['Fredoka']">
                              Reto: {act.minijuegos.ortografiaVocabulario.lecturaEspiral.preguntaReto}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {act.minijuegos.ortografiaVocabulario.lecturaEspiral.opciones.map((opc, oIdx) => (
                                <label key={oIdx} className="flex items-center gap-1.5 text-[11px] text-slate-700">
                                  <span className="w-3.5 h-3.5 rounded-full border border-slate-400 inline-block shrink-0"></span>
                                  <span>{opc}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                        {/* SOPA DE LETRAS EN LEER MEJOR (01) */}
                        {act.minijuegos.ortografiaVocabulario.sopaLetras && (
                          <div className="print-avoid-break flex flex-col sm:flex-row items-center justify-around gap-4 p-3 bg-white rounded-xl border border-slate-300">
                            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs sm:text-sm font-black tracking-widest text-slate-900 text-center">
                              {act.minijuegos.ortografiaVocabulario.sopaLetras.matriz.map((fila, fIdx) => (
                                <div key={fIdx} className="leading-relaxed">
                                  {fila.join(' ')}
                                </div>
                              ))}
                            </div>
                            <div className="space-y-1.5 text-xs">
                              <span className="font-black text-slate-900 block font-['Fredoka']">
                                Palabras a encontrar ({act.minijuegos.ortografiaVocabulario.sopaLetras.palabrasOcultas.length}):
                              </span>
                              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-800">
                                {act.minijuegos.ortografiaVocabulario.sopaLetras.palabrasOcultas.map((pal, idx) => (
                                  <span key={idx} className="font-bold">
                                    [ ] {pal}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PIE DEL TALLER Y RÚBRICA COOPERATIVA */}
                    <div className="print-avoid-break pt-2 border-t-2 border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-800">Evaluación de Pasatiempos:</span>
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="px-2 py-0.5 rounded border border-emerald-300 bg-emerald-50 text-emerald-800">⭐ Reto 1 Superado</span>
                          <span className="px-2 py-0.5 rounded border border-indigo-300 bg-indigo-50 text-indigo-800">⭐ Reto 2 Superado</span>
                          <span className="px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-800">⭐ Reto 3 Superado</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500">
                        Visto Bueno Docente: [________________________]
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* PÁGINA FINAL: SOLUCIONARIO DOCENTE (SI ESTÁ SELECCIONADO) */}
            {incluirSolucionario && (
              <div className="print-page bg-white rounded-3xl p-8 sm:p-12 border-4 border-slate-800 print:border-2 print:border-black shadow-sm print:shadow-none space-y-6">
                <div className="border-b-2 border-slate-300 pb-3 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider bg-slate-900 text-amber-300 px-3 py-1 rounded-full">
                      Clave de Corrección Docente
                    </span>
                    <h2 className="text-3xl font-black font-['Fredoka'] text-slate-900 mt-2">
                      Solucionario • Estrategias Lectoras ({cursoSeleccionado})
                    </h2>
                  </div>
                  <span className="text-3xl">🔑</span>
                </div>

                <div className="space-y-6 text-xs">
                  {actividadesAImprimir.map((act) => (
                    <div key={`sol_${act.id}`} className="p-4 rounded-2xl bg-slate-50 border border-slate-300 space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
                        <strong className="font-black font-['Fredoka'] text-sm text-slate-900">
                          Misión #{act.numero}: {act.titulo}
                        </strong>
                        <span className="text-[10px] font-bold text-slate-500">{act.tipologia}</span>
                      </div>

                      {/* Soluciones Cuestionario */}
                      <div className="space-y-1">
                        <span className="font-black text-slate-700 block">Respuestas Cuestionario (1 a 10):</span>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 font-mono text-[11px]">
                          {act.preguntasDiez.map((p, idx) => (
                            <span key={idx} className="p-1 bg-white rounded border border-slate-200 text-slate-800">
                              <strong>{idx + 1}:</strong> {['A', 'B', 'C', 'D'][p.opcionCorrectaIndex]} ({p.tipo.slice(0, 3)})
                            </span>
                          ))}
                        </div>
                        {act.verdaderoFalso && act.verdaderoFalso.length > 0 && (
                          <div className="pt-1 text-[11px] text-slate-700">
                            <span className="font-bold">Verdadero / Falso:</span>{' '}
                            {act.verdaderoFalso
                              .map((vf, vfIdx) => `${vfIdx + 1}. ${vf.esVerdadero ? 'V' : 'F'}`)
                              .join(' • ')}
                          </div>
                        )}
                        {act.multiSelectComprension && act.multiSelectComprension.length > 0 && (
                          <div className="pt-1 text-[11px] text-slate-700">
                            <span className="font-bold">Selección múltiple:</span>{' '}
                            {act.multiSelectComprension
                              .map(
                                (ms, msIdx) =>
                                  `${msIdx + 1}. ${ms.indicesCorrectos.map((i) => ms.opciones[i]).join(' + ')}`
                              )
                              .join(' | ')}
                          </div>
                        )}
                        {act.elegirEnParrafoComprension && act.elegirEnParrafoComprension.length > 0 && (
                          <div className="pt-1 text-[11px] text-slate-700">
                            <span className="font-bold">Elegir en texto:</span>{' '}
                            {act.elegirEnParrafoComprension
                              .map((el) => el.partes.map((p) => p.correcta).join(' · '))
                              .join(' | ')}
                          </div>
                        )}
                        {act.relacionarParejasComprension && act.relacionarParejasComprension.length > 0 && (
                          <div className="pt-1 text-[11px] text-slate-700">
                            <span className="font-bold">Relacionar:</span>{' '}
                            {act.relacionarParejasComprension
                              .flatMap((r) => r.parejas.map((p) => `${p.izquierda} → ${p.derecha}`))
                              .join(' · ')}
                          </div>
                        )}
                        {act.etiquetarImagenComprension && (
                          <div className="pt-1 text-[11px] text-slate-700">
                            <span className="font-bold">Etiquetas:</span>{' '}
                            {act.etiquetarImagenComprension.puntos.map((p) => p.etiqueta).join(', ')}
                          </div>
                        )}
                      </div>

                      {/* Soluciones Minijuegos */}
                      <div className="pt-1.5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-700">
                        <div>
                          <strong className="block text-amber-900 font-['Fredoka']">1. Semántica:</strong>
                          {act.minijuegos.semantica.parejas && act.minijuegos.semantica.parejas.length > 0
                            ? act.minijuegos.semantica.parejas.map((p, idx) => `${idx + 1}. ${p.palabra}`).join(', ')
                            : act.minijuegos.semantica.oracionesUso && act.minijuegos.semantica.oracionesUso.length > 0
                            ? act.minijuegos.semantica.oracionesUso
                                .map((it, idx) => `${idx + 1}. ${it.palabra} (Opción ${it.correctaIndex + 1})`)
                                .join(', ')
                            : act.minijuegos.semantica.palabrasIntrusas && act.minijuegos.semantica.palabrasIntrusas.length > 0
                            ? act.minijuegos.semantica.palabrasIntrusas
                                .map((g, idx) => `${idx + 1}. Intrusa: ${g.intrusa}`)
                                .join(' | ')
                            : act.minijuegos.semantica.palabrasRelacionadas && act.minijuegos.semantica.palabrasRelacionadas.length > 0
                            ? act.minijuegos.semantica.palabrasRelacionadas
                                .map((it, idx) => `${idx + 1}. ${it.palabraBase} → ${it.correcta}`)
                                .join(', ')
                            : act.minijuegos.semantica.etiquetarImagen
                            ? act.minijuegos.semantica.etiquetarImagen.puntos.map((p) => p.etiqueta).join(', ')
                            : 'Crucigrama resuelto'}
                        </div>
                        <div>
                          <strong className="block text-indigo-900 font-['Fredoka']">2. Agilidad y Sopa:</strong>
                          {sopaPasatiempoPorId[act.id] && (
                            <div className="mb-1">
                              <span className="font-bold">Sopa del relato:</span>{' '}
                              {sopaPasatiempoPorId[act.id].palabrasOcultas.join(', ')}
                            </div>
                          )}
                          {(act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias) &&
                            (act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias)!.length > 0 && (
                              <div className="mb-1">
                                <span className="font-bold">Ordenar sentencias:</span>{' '}
                                {(act.minijuegos.agilidadOcular.ordenarSentencias || act.ordenarSentencias)!
                                  .map((ej, idx) => `${idx + 1}. ${ej.ordenCorrecto.join(' ')}`)
                                  .join(' | ')}
                              </div>
                            )}
                          {act.minijuegos.agilidadOcular.contarEnCuadricula && (
                            <div className="mb-1">
                              {act.minijuegos.agilidadOcular.contarEnCuadricula.bloques
                                .flatMap((b) => b.objetivos.map((o) => `${o.etiqueta}: ${o.totalCorrecto}`))
                                .join(' • ')}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.buscarHotspots && (
                            <div className="mb-1">
                              {act.minijuegos.agilidadOcular.buscarHotspots.objetivos.map((o) => o.etiqueta).join(', ')}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.palabraUnica && (
                            <div className="mb-1">
                              Palabra única: {act.minijuegos.agilidadOcular.palabraUnica.palabraCorrecta}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.emparejarReflejos && (
                            <div className="mb-1">
                              {act.minijuegos.agilidadOcular.emparejarReflejos.parejas
                                .map((p) => `${p.derecha}↔${p.invertida}`)
                                .join(', ')}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.observacionImagen && (
                            <div className="mb-1">
                              {act.minijuegos.agilidadOcular.observacionImagen.preguntas
                                .map((q, idx) => `${idx + 1}. ${q.respuestasAceptadas[0]}`)
                                .join(' | ')}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.seleccionMultipleCeldas && (
                            <div className="mb-1">
                              {act.minijuegos.agilidadOcular.seleccionMultipleCeldas.celdas
                                .filter((c) => c.esCorrecta)
                                .map((c) => c.texto)
                                .join(', ')}
                            </div>
                          )}
                          {act.minijuegos.agilidadOcular.sopaLetras?.palabrasOcultas.map((w, idx) => `${idx + 1}. ${w}`).join(', ') ||
                            act.minijuegos.agilidadOcular.palabrasAlReves?.map((p, idx) => `${idx + 1}. ${p.correcta}`).join(', ') ||
                            act.minijuegos.agilidadOcular.silabasDesordenadas?.map((s, idx) => `${idx + 1}. ${s.palabraCompleta}`).join(', ') ||
                            (act.minijuegos.agilidadOcular.contarEnCuadricula ||
                            act.minijuegos.agilidadOcular.buscarHotspots ||
                            act.minijuegos.agilidadOcular.palabraUnica ||
                            act.minijuegos.agilidadOcular.emparejarReflejos ||
                            act.minijuegos.agilidadOcular.observacionImagen ||
                            act.minijuegos.agilidadOcular.seleccionMultipleCeldas
                              ? ''
                              : 'Completado')}
                        </div>
                        <div>
                          <strong className="block text-emerald-900 font-['Fredoka']">3. Ortografía / Leer Mejor:</strong>
                          {act.minijuegos.ortografiaVocabulario.ejerciciosHuecos &&
                            act.minijuegos.ortografiaVocabulario.ejerciciosHuecos.length > 0 && (
                              <div>
                                <span className="font-bold">Huecos:</span>{' '}
                                {act.minijuegos.ortografiaVocabulario.ejerciciosHuecos.map((e, idx) => `${idx + 1}. ${e.palabraCompleta}`).join(', ')}
                              </div>
                            )}
                          {act.minijuegos.ortografiaVocabulario.homofonas && act.minijuegos.ortografiaVocabulario.homofonas.length > 0 && (
                            <div className="mt-1">
                              <span className="font-bold">Homófonas:</span>{' '}
                              {act.minijuegos.ortografiaVocabulario.homofonas.map((h, idx) => `${idx + 1}. ${h.opcionCorrecta}`).join(', ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.textoHuecosBanco && (
                            <div>
                              <span className="font-bold">Huecos banco:</span>{' '}
                              {act.minijuegos.ortografiaVocabulario.textoHuecosBanco.solucionesNum
                                .map((n, i) => {
                                  const w = act.minijuegos.ortografiaVocabulario.textoHuecosBanco!.banco.find((b) => b.num === n)?.palabra || n;
                                  return `${i + 1}. ${w}`;
                                })
                                .join(', ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.palabrasSobrantes &&
                            act.minijuegos.ortografiaVocabulario.palabrasSobrantes.length > 0 && (
                              <div>
                                <span className="font-bold">Sobrantes:</span>{' '}
                                {act.minijuegos.ortografiaVocabulario.palabrasSobrantes.map((it, i) => `${i + 1}. ${it.sobrante}`).join(', ')}
                              </div>
                            )}
                          {act.minijuegos.ortografiaVocabulario.compararTextos && (
                            <div>
                              <span className="font-bold">Cambios:</span>{' '}
                              {act.minijuegos.ortografiaVocabulario.compararTextos.palabrasDiferentes.join(', ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.buscarEnLineas && (
                            <div>
                              {act.minijuegos.ortografiaVocabulario.buscarEnLineas.objetivos
                                .map((o) => `${o.palabra}: L${o.lineasCorrectas.join(',L')}`)
                                .join(' • ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.constructorColumnas && (
                            <div>
                              {act.minijuegos.ortografiaVocabulario.constructorColumnas.oracionesCorrectas.join(' | ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.ordenarSentencias && (
                            <div>
                              {act.minijuegos.ortografiaVocabulario.ordenarSentencias
                                .map((ej, idx) => `${idx + 1}. ${ej.ordenCorrecto.join(' ')}`)
                                .join(' | ')}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.lecturaEspiral && (
                            <div>
                              Espiral: {act.minijuegos.ortografiaVocabulario.lecturaEspiral.correcta}
                            </div>
                          )}
                          {act.minijuegos.ortografiaVocabulario.sopaLetras && (
                            <div>
                              Sopa: {act.minijuegos.ortografiaVocabulario.sopaLetras.palabrasOcultas.join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

