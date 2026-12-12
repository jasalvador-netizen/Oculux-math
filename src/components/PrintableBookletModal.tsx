import React, { useState } from 'react';
import {
  Printer,
  X,
  BookOpen,
  FileText,
  CheckSquare,
  Sparkles,
  Award,
  Layers,
  CheckCircle2,
  Calendar,
  Clock,
  Eye,
  Star,
  Download,
  Settings2,
  HelpCircle,
  Scissors,
} from 'lucide-react';
import {
  MisionProgreso,
  ETAPAS_PROGRESIVAS,
  getMisionesPorCurso,
} from '../data/misiones';
import { descargarDocumentoImprimible, imprimirElementoDirecto } from '../utils/printDownloadHelper';

interface PrintableBookletModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoInicial: string;
  misionActivaId?: string;
  initialModoCopiloto?: boolean;
}

export const PrintableBookletModal: React.FC<PrintableBookletModalProps> = ({
  isOpen,
  onClose,
  cursoInicial,
  misionActivaId,
  initialModoCopiloto = false,
}) => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>(cursoInicial);
  const [alcance, setAlcance] = useState<'completo' | 'etapa' | 'individual'>('completo');
  const [etapaSeleccionada, setEtapaSeleccionada] = useState<number>(1);
  const [misionIndividualNivel, setMisionIndividualNivel] = useState<number>(1);
  const [incluirPortada, setIncluirPortada] = useState<boolean>(true);
  const [incluirPasaporte, setIncluirPasaporte] = useState<boolean>(true);
  const [modoCopilotoOffline, setModoCopilotoOffline] = useState<boolean>(initialModoCopiloto);
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(initialModoCopiloto);
  const [tamanoFuente, setTamanoFuente] = useState<'estandar' | 'grande'>('estandar');
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);

  React.useEffect(() => {
    if (isOpen) {
      setModoCopilotoOffline(initialModoCopiloto);
      if (initialModoCopiloto) {
        setIncluirSolucionario(true);
      }
    }
  }, [isOpen, initialModoCopiloto]);

  const printContentRef = React.useRef<HTMLDivElement>(null);

  // Obtener misiones del curso seleccionado
  const misionesCurso = getMisionesPorCurso(cursoSeleccionado);

  // Sincronizar misión individual si se pasa misión activa
  React.useEffect(() => {
    if (misionActivaId) {
      const encontrada = misionesCurso.find((m) => m.id === misionActivaId);
      if (encontrada) {
        setMisionIndividualNivel(encontrada.nivel);
        setEtapaSeleccionada(Math.ceil(encontrada.nivel / 9));
      }
    }
  }, [misionActivaId, cursoSeleccionado]);

  // Filtrar misiones según el alcance seleccionado
  let misionesAImprimir: MisionProgreso[] = [];
  if (alcance === 'completo') {
    misionesAImprimir = misionesCurso;
  } else if (alcance === 'etapa') {
    const minNivel = (etapaSeleccionada - 1) * 9 + 1;
    const maxNivel = etapaSeleccionada * 9;
    misionesAImprimir = misionesCurso.filter(
      (m) => m.nivel >= minNivel && m.nivel <= maxNivel
    );
  } else {
    const individual = misionesCurso.find((m) => m.nivel === misionIndividualNivel);
    misionesAImprimir = individual ? [individual] : [misionesCurso[0]];
  }

  const handlePrint = () => {
    const tituloDoc = `Cuaderno_Misiones_Lectoras_${cursoSeleccionado.replace(/\s+/g, '_')}`;
    imprimirElementoDirecto(printContentRef.current, tituloDoc);
  };

  const handleDescargar = () => {
    if (!printContentRef.current) return;
    const contenidoHtml = printContentRef.current.innerHTML;
    const tituloDoc = `Cuaderno_Misiones_Lectoras_${cursoSeleccionado.replace(/\s+/g, '_')}`;
    descargarDocumentoImprimible(tituloDoc, contenidoHtml);
  };

  const totalPaginasEstimadas =
    (incluirPortada && alcance !== 'individual' ? 1 : 0) +
    (incluirPasaporte && alcance !== 'individual' ? 1 : 0) +
    misionesAImprimir.length +
    (incluirSolucionario ? Math.ceil(misionesAImprimir.length / 15) : 0);

  // Helper para convertir índice a letra (0 -> A, 1 -> B, 2 -> C)
  const indexToLetter = (idx: number) => String.fromCharCode(65 + idx);

  // Identificar si es 1º o 2º de Primaria para aplicar tipografía y espaciado adaptado
  const esPrimerosCursos =
    cursoSeleccionado.startsWith('1') || cursoSeleccionado.startsWith('2');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      {/* CONTENEDOR MODAL */}
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[94vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        
        {/* BARRA SUPERIOR DE CONTROL (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-5 sm:px-7 py-4 rounded-t-3xl border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl text-slate-950 shadow-md">
              <Printer className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold font-['Fredoka']">
                  Cuaderno Imprimible PDF • Oculux
                </h3>
                <span className="bg-amber-400/20 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-400/30">
                  Lectura en Papel
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Textos y preguntas adaptados a la edad para practicar sin pantallas ni validación digital.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto flex-wrap">
            <button
              type="button"
              onClick={handleDescargar}
              className="bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black px-4 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-amber-950/30 cursor-pointer"
              title="Descargar archivo imprimible offline para guardar en el ordenador"
            >
              <Download className="w-4 h-4 text-slate-950" />
              <span>Descargar Cuaderno (HTML/PDF)</span>
            </button>
            <button
              onClick={handlePrint}
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black px-5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-emerald-950/30 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar en PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* PANEL DE CONFIGURACIÓN Y FILTROS (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-50 border-b border-slate-200 px-5 sm:px-7 py-4 text-xs">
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
                      {c} ({getMisionesPorCurso(c).length} lecturas)
                    </option>
                  )
                )}
              </select>
            </div>

            {/* 2. Alcance / Rango */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                2. Qué imprimir:
              </label>
              <select
                value={alcance}
                onChange={(e) => setAlcance(e.target.value as any)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="completo">Cuaderno Completo (45 lecturas)</option>
                <option value="etapa">Por Etapa (9 lecturas por cuaderno)</option>
                <option value="individual">Ficha Individual (1 lectura)</option>
              </select>
            </div>

            {/* 3. Selector condicional de Etapa o Misión */}
            <div className="space-y-1">
              {alcance === 'etapa' && (
                <>
                  <label className="font-extrabold text-slate-700 block">
                    Seleccionar Etapa:
                  </label>
                  <select
                    value={etapaSeleccionada}
                    onChange={(e) => setEtapaSeleccionada(parseInt(e.target.value, 10))}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {ETAPAS_PROGRESIVAS.map((et) => (
                      <option key={et.numero} value={et.numero}>
                        Etapa {et.numero}: Misiones {et.minNivel}-{et.maxNivel}
                      </option>
                    ))}
                  </select>
                </>
              )}

              {alcance === 'individual' && (
                <>
                  <label className="font-extrabold text-slate-700 block">
                    Seleccionar Misión:
                  </label>
                  <select
                    value={misionIndividualNivel}
                    onChange={(e) => setMisionIndividualNivel(parseInt(e.target.value, 10))}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {misionesCurso.map((m) => (
                      <option key={m.id} value={m.nivel}>
                        Misión {m.nivel}: {m.titulo}
                      </option>
                    ))}
                  </select>
                </>
              )}

              {alcance === 'completo' && (
                <>
                  <label className="font-extrabold text-slate-700 block">
                    Tamaño de letra:
                  </label>
                  <div className="flex bg-slate-200 p-0.5 rounded-xl">
                    <button
                      onClick={() => setTamanoFuente('estandar')}
                      className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-all ${
                        tamanoFuente === 'estandar'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Estándar
                    </button>
                    <button
                      onClick={() => setTamanoFuente('grande')}
                      className={`flex-1 py-1.5 rounded-lg font-bold text-center transition-all ${
                        tamanoFuente === 'grande'
                          ? 'bg-white text-indigo-700 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Grande
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 4. Opciones de Cuaderno */}
            <div className="space-y-1">
              <label className="font-extrabold text-slate-700 block">
                Opciones extra:
              </label>
              <div className="flex flex-col gap-1.5">
                {alcance !== 'individual' && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={incluirPortada}
                      onChange={(e) => setIncluirPortada(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-slate-700 font-medium">Incluir Portada</span>
                  </label>
                )}
                {alcance !== 'individual' && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={incluirPasaporte}
                      onChange={(e) => setIncluirPasaporte(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-slate-700 font-medium">Incluir Pasaporte Lector</span>
                  </label>
                )}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modoCopilotoOffline}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setModoCopilotoOffline(next);
                      if (next) setIncluirSolucionario(true);
                    }}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-indigo-800 font-black">
                    Modo Copiloto Offline (Parejas)
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incluirSolucionario}
                    onChange={(e) => setIncluirSolucionario(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-slate-700 font-medium">
                    {modoCopilotoOffline ? 'Clave para Copiloto / Docente' : 'Solucionario Docente'}
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={modoAhorroTinta}
                    onChange={(e) => setModoAhorroTinta(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-slate-700 font-medium">
                    Ahorro de Tinta (Fotocopia B/N)
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Resumen pedagógico */}
          <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between text-slate-500 gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <FileText className="w-4 h-4 text-indigo-600" />
              Documento: <strong>{misionesAImprimir.length} fichas de lectura</strong> ({totalPaginasEstimadas} páginas aprox.) • Diseñado para formato A4 vertical
            </span>
            <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold">
              💡 Consejo: Selecciona &quot;Guardar como PDF&quot; en la ventana de impresión para guardarlo en tu ordenador
            </span>
          </div>
        </div>

        {/* VISTA PREVIA DEL DOCUMENTO IMPRIMIBLE (SCROLL EN PANTALLA, FULL EN PRINT) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100 print:bg-white print:p-0 print:overflow-visible">
          <div ref={printContentRef} className="max-w-[210mm] mx-auto space-y-8 print:space-y-0 print:max-w-none">
            
            {/* ======================================================== */}
            {/* PÁGINA 1: PORTADA OFICIAL DEL CUADERNO (SI APLICA) */}
            {/* ======================================================== */}
            {incluirPortada && alcance !== 'individual' && (
              <div className={`print-page bg-white p-8 sm:p-12 rounded-2xl shadow-sm border ${modoAhorroTinta ? 'border-slate-800' : 'border-indigo-100'} flex flex-col justify-between min-h-[920px] print:min-h-[1050px] print:shadow-none print:rounded-none print:border-none`}>
                
                {/* Cabecera Portada */}
                <div className="text-center space-y-4 pt-6">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 text-amber-300 text-xs font-black uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>MÉTODO OCULUX • EDUCACIÓN PRIMARIA</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight font-['Fredoka'] mt-2">
                    CUADERNO DE LECTURA Y COMPRENSIÓN
                  </h1>

                  <div className={`inline-block px-6 py-2.5 rounded-2xl text-xl sm:text-2xl font-black ${
                    modoAhorroTinta
                      ? 'border-2 border-slate-900 text-slate-900'
                      : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md'
                  }`}>
                    {cursoSeleccionado.toUpperCase()}
                  </div>

                  <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed pt-2">
                    {alcance === 'completo'
                      ? 'Colección completa de 45 lecturas progresivas con preguntas de comprensión lectora, vocabulario clave y registro de avances.'
                      : `Cuadernillo de la ${ETAPAS_PROGRESIVAS[etapaSeleccionada - 1]?.nombre} (Misiones ${ETAPAS_PROGRESIVAS[etapaSeleccionada - 1]?.minNivel} a ${ETAPAS_PROGRESIVAS[etapaSeleccionada - 1]?.maxNivel}).`}
                  </p>
                </div>

                {/* Ilustración / Insignia Central */}
                <div className="my-8 text-center">
                  <div className={`w-36 h-36 mx-auto rounded-3xl flex items-center justify-center text-6xl shadow-inner ${
                    modoAhorroTinta ? 'border-2 border-slate-900 bg-white' : 'bg-amber-50 border-2 border-amber-300'
                  }`}>
                    📖
                  </div>
                  <div className="mt-4 flex justify-center gap-2 text-amber-500">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                  </div>
                  <p className="text-xs font-bold text-slate-500 mt-2">
                    &quot;La lectura en papel abre mundos, cuida la vista y alimenta la imaginación.&quot;
                  </p>
                </div>

                {/* Ficha de Identificación del Alumno */}
                <div className={`p-6 rounded-2xl border-2 ${
                  modoAhorroTinta ? 'border-slate-900 bg-white' : 'border-indigo-200 bg-indigo-50/40'
                } space-y-4 max-w-xl mx-auto w-full`}>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 text-center">
                    Datos del Detective Lector
                  </h4>

                  <div className="space-y-3 text-xs sm:text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 whitespace-nowrap">Nombre y Apellidos:</span>
                      <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 whitespace-nowrap">Curso y Grupo:</span>
                        <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 whitespace-nowrap">Nº de lista:</span>
                        <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 whitespace-nowrap">Colegio / Centro:</span>
                      <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 whitespace-nowrap">Profesor/a tutor/a:</span>
                        <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 whitespace-nowrap">Año escolar:</span>
                        <div className="flex-1 border-b-2 border-dotted border-slate-400 h-5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pie de Portada */}
                <div className="text-center text-[10px] text-slate-500 pt-6 border-t border-slate-200">
                  <p className="font-bold">
                    Oculux • Cuaderno Imprimible para Educación Primaria • Sin necesidad de pantalla
                  </p>
                  <p className="text-slate-400 mt-0.5">
                    Orientaciones: Se recomienda leer el texto con tranquilidad y responder las 6 preguntas con lápiz marcando la casilla elegida.
                  </p>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* PÁGINA 2: PASAPORTE LECTOR / REGISTRO DE SELLOS (SI APLICA) */}
            {/* ======================================================== */}
            {incluirPasaporte && alcance !== 'individual' && (
              <div className={`print-page bg-white p-6 sm:p-10 rounded-2xl shadow-sm border ${modoAhorroTinta ? 'border-slate-800' : 'border-indigo-100'} flex flex-col justify-between min-h-[920px] print:min-h-[1050px] print:shadow-none print:rounded-none print:border-none`}>
                <div>
                  {/* Cabecera Pasaporte */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-600">
                        <Award className="w-4 h-4" />
                        <span>Pasaporte de Superlector/a</span>
                      </div>
                      <h2 className="text-2xl font-extrabold text-slate-900 font-['Fredoka']">
                        Registro de Misiones Completadas
                      </h2>
                    </div>
                    <div className="text-right text-xs">
                      <span className="font-black text-slate-800">{cursoSeleccionado}</span>
                      <p className="text-slate-500">45 Sellos de Aprendizaje</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2">
                    Cada vez que termines una lectura y respondas sus preguntas, colorea la estrella ⭐, anota la fecha y pide a tu profesor/a o familia que ponga su firma o sello.
                  </p>

                  {/* Parrilla de 45 sellos dividida en las 5 etapas */}
                  <div className="mt-4 space-y-3">
                    {ETAPAS_PROGRESIVAS.map((etapa) => {
                      const misionesDeEstaEtapa = misionesCurso.filter(
                        (m) => m.nivel >= etapa.minNivel && m.nivel <= etapa.maxNivel
                      );

                      return (
                        <div
                          key={etapa.numero}
                          className={`p-3 rounded-xl border ${
                            modoAhorroTinta ? 'border-slate-700 bg-white' : 'border-slate-200 bg-slate-50/70'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-slate-800 mb-2">
                            <span className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-slate-800 text-white inline-flex items-center justify-center text-[10px] font-black">
                                {etapa.numero}
                              </span>
                              <span>{etapa.nombre}</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-normal">
                              Misiones {etapa.minNivel} a {etapa.maxNivel}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                            {misionesDeEstaEtapa.map((m) => (
                              <div
                                key={m.id}
                                className={`border rounded-lg p-1 text-center flex flex-col justify-between h-14 bg-white ${
                                  modoAhorroTinta ? 'border-slate-400' : 'border-slate-200 shadow-2xs'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[9px] font-black text-slate-700">
                                  <span>M{m.nivel}</span>
                                  <span>{m.icono}</span>
                                </div>
                                <div className="text-[14px] text-slate-300">
                                  ⭐
                                </div>
                                <div className="text-[7px] text-slate-400 border-t border-dotted border-slate-300 pt-0.5">
                                  ___/___
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Diploma al pie del pasaporte */}
                <div className={`mt-4 p-4 rounded-xl border-2 border-dashed ${
                  modoAhorroTinta ? 'border-slate-700' : 'border-amber-400 bg-amber-50/50'
                } text-center`}>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                    🏆 Gran Diploma de Superación Oculux
                  </h4>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Se certifica que el/la alumno/a ha superado las 45 lecturas en papel demostrando atención, fluidez y excelente comprensión.
                  </p>
                  <div className="mt-3 flex justify-around text-[10px] font-bold text-slate-700">
                    <div>Firma del Maestro/a: _______________________</div>
                    <div>Firma de la Familia: _______________________</div>
                  </div>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* PÁGINAS DE FICHAS DE LECTURA Y PREGUNTAS (1 POR MISIÓN) */}
            {/* ======================================================== */}
            {misionesAImprimir.map((mision) => {
              const etapaMision = Math.ceil(mision.nivel / 9);
              const numPalabras = mision.texto.trim().split(/\s+/).length;
              const tiempoEstimadoMinutos = Math.max(1, Math.round(numPalabras / 70));

              return (
                <div
                  key={mision.id}
                  className={`print-page bg-white p-6 sm:p-8 rounded-2xl shadow-sm border ${
                    modoAhorroTinta ? 'border-slate-800' : 'border-slate-200'
                  } flex flex-col justify-between min-h-[920px] print:min-h-[1050px] print:shadow-none print:rounded-none print:border-none`}
                >
                  <div>
                    {/* CABECERA DE LA FICHA */}
                    <div className="flex items-start justify-between pb-3 border-b-2 border-slate-800 gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl p-1 bg-slate-100 rounded-xl border border-slate-200">
                          {mision.icono}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-white">
                              Misión {mision.nivel} de 45
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              Etapa {etapaMision} • {cursoSeleccionado}
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-['Fredoka'] mt-0.5">
                            {mision.titulo}
                          </h2>
                        </div>
                      </div>

                      {/* Recuadro de datos del alumno / pareja Copiloto en la ficha */}
                      <div className="text-right text-[10px] text-slate-600 space-y-0.5 min-w-[205px]">
                        {modoCopilotoOffline ? (
                          <>
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-bold">🚀 Piloto:</span>
                              <span className="inline-block border-b border-slate-400 w-28">&nbsp;</span>
                            </div>
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-bold">🎧 Copiloto:</span>
                              <span className="inline-block border-b border-slate-400 w-28">&nbsp;</span>
                            </div>
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-bold">Crono:</span>
                              <span className="inline-block border-b border-slate-400 w-12">&nbsp;</span>
                              <span className="font-bold">Fecha:</span>
                              <span className="inline-block border-b border-slate-400 w-14">&nbsp;</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-bold">Alumno/a:</span>
                              <span className="inline-block border-b border-slate-400 w-28">&nbsp;</span>
                            </div>
                            <div className="flex items-center justify-end gap-1">
                              <span className="font-bold">Fecha:</span>
                              <span className="inline-block border-b border-slate-400 w-16">&nbsp;</span>
                              <span className="font-bold">Tiempo:</span>
                              <span className="inline-block border-b border-slate-400 w-10">&nbsp;</span>
                            </div>
                            <div className="text-[9px] text-slate-400">
                              {numPalabras} palabras • {mision.subtitulo}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* FOCO PEDAGÓGICO */}
                    <div className="my-2.5 text-[11px] text-slate-600 flex items-center justify-between bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                      <span>
                        <strong className="text-indigo-700">Foco pedagógico:</strong> {mision.focoHabilidad}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 hidden sm:inline">
                        Tiempo estimado: ~{tiempoEstimadoMinutos} min
                      </span>
                    </div>

                    {/* CAJA DEL TEXTO DE LECTURA */}
                    <div
                      className={`my-3 p-5 sm:p-6 rounded-2xl border-2 ${
                        modoAhorroTinta
                          ? 'border-slate-800 bg-white'
                          : 'border-amber-300 bg-amber-50/40'
                      }`}
                    >
                      <p
                        className={`text-slate-900 tracking-wide select-none ${
                          esPrimerosCursos || tamanoFuente === 'grande'
                            ? "font-['Comic_Neue'] text-lg leading-relaxed font-bold"
                            : "font-['Plus_Jakarta_Sans'] text-[13.5pt] leading-loose font-normal"
                        }`}
                      >
                        {mision.texto}
                      </p>
                    </div>

                    {/* SECCIÓN DE PREGUNTAS DE COMPRENSIÓN LECTORA */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-300">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                          <CheckSquare className="w-4 h-4 text-indigo-600" />
                          <span>Preguntas de Comprensión (Marca con una X la opción correcta)</span>
                        </h3>
                        <span className="text-[10px] font-bold text-slate-500">
                          6 preguntas
                        </span>
                      </div>

                      {/* Parrilla de preguntas en 2 columnas */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                        {mision.preguntas.map((preg, pIdx) => (
                          <div
                            key={preg.id || `p_${mision.id}_${pIdx}`}
                            className={`p-2.5 rounded-xl border ${
                              modoAhorroTinta ? 'border-slate-300 bg-white' : 'border-slate-200 bg-white'
                            }`}
                          >
                            <p className="font-extrabold text-slate-900 mb-1.5 leading-snug">
                              {pIdx + 1}. {preg.enunciado}
                            </p>
                            <div className="space-y-1 pl-1">
                              {preg.opciones.map((opc, oIdx) => (
                                <div
                                  key={oIdx}
                                  className="flex items-start gap-2 text-slate-700"
                                >
                                  <span className="inline-block w-4 h-4 border-2 border-slate-600 rounded-md text-center text-[9px] font-bold leading-3 mt-0.5">
                                    &nbsp;
                                  </span>
                                  <span className="leading-tight">
                                    <strong className="text-slate-800">{indexToLetter(oIdx)})</strong> {opc}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* PIE DE LA FICHA: PALABRAS DE GOLPE DE VISTA Y AUTOEVALUACIÓN */}
                  <div className="mt-4 pt-3 border-t-2 border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    
                    {/* Palabras de entrenamiento visual */}
                    <div className="sm:col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">
                        <Eye className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Palabras de golpe de vista (Léelas rápido con el dedo):</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {mision.palabrasTaquitoscopio.map((pal, idx) => (
                          <span
                            key={idx}
                            className="bg-white border border-slate-300 px-2 py-0.5 rounded-md text-[11px] font-bold text-slate-800"
                          >
                            {pal}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Autoevaluación / Co-evaluación Copiloto Offline */}
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                      {modoCopilotoOffline ? (
                        <>
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 block mb-0.5">
                              Co-evaluación Copiloto (Offline):
                            </span>
                            <div className="text-[10px] text-slate-700 font-bold space-y-0.5">
                              <div>[ ] Fluidez &nbsp; [ ] Pausas &nbsp; [ ] Consenso</div>
                              <div>Medalla: [ ] 🎙️ [ ] 🌟 [ ] 🤝</div>
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 border-t border-dotted border-slate-300 pt-1 mt-1">
                            Firma Copiloto: _____________________
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 block mb-0.5">
                              Mi lectura hoy:
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-slate-700 font-bold">
                              <span>[ &nbsp; ] ⭐⭐⭐</span>
                              <span>[ &nbsp; ] ⭐⭐</span>
                              <span>[ &nbsp; ] ⭐</span>
                            </div>
                          </div>
                          <div className="text-[9px] text-slate-500 border-t border-dotted border-slate-300 pt-1 mt-1">
                            Firma familiar/docente: ________________
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* ======================================================== */}
            {/* PÁGINA FINAL: SOLUCIONARIO DOCENTE (SI ESTÁ ACTIVADO) */}
            {/* ======================================================== */}
            {incluirSolucionario && (
              <div className={`print-page bg-white p-6 sm:p-10 rounded-2xl shadow-sm border ${
                modoAhorroTinta ? 'border-slate-800' : 'border-indigo-100'
              } min-h-[920px] print:min-h-[1050px] print:shadow-none print:rounded-none print:border-none`}>
                
                <div className="flex items-center justify-between pb-3 border-b-2 border-slate-800 mb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-indigo-600">
                      Uso Exclusivo del Profesorado
                    </span>
                    <h2 className="text-2xl font-black text-slate-900 font-['Fredoka']">
                      Plantilla de Corrección Rápida (Solucionario)
                    </h2>
                  </div>
                  <div className="text-right text-xs">
                    <span className="font-bold text-slate-800">{cursoSeleccionado}</span>
                    <p className="text-slate-500">{misionesAImprimir.length} misiones incluidas</p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 mb-4">
                  Respuestas correctas para agilizar la revisión del cuaderno de lecturas sin necesidad de consultar el dispositivo electrónico:
                </p>

                {/* Tabla compacta de soluciones */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  {misionesAImprimir.map((m) => (
                    <div
                      key={m.id}
                      className="border border-slate-200 rounded-xl p-3 bg-slate-50/70"
                    >
                      <div className="flex items-center justify-between font-black text-slate-900 pb-1 border-b border-slate-200 mb-1.5">
                        <span className="flex items-center gap-1">
                          <span>{m.icono}</span>
                          <span>Misión {m.nivel}</span>
                        </span>
                        <span className="text-[10px] text-slate-500 font-normal truncate max-w-[100px]">
                          {m.titulo}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-6 gap-1 text-center font-bold">
                        {m.preguntas.map((preg, pIdx) => (
                          <div
                            key={preg.id || `sol_${m.id}_${pIdx}`}
                            className="bg-white border border-slate-300 rounded p-1"
                          >
                            <span className="block text-[8px] text-slate-400 font-normal">
                              P{pIdx + 1}
                            </span>
                            <span className="text-indigo-700 font-black">
                              {indexToLetter(preg.opcion_correcta_index)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 text-center text-xs text-slate-400 border-t border-slate-200 pt-4">
                  Oculux • Cuaderno Imprimible de Fluidez y Comprensión Lectora • Educación Primaria
                </div>
              </div>
            )}

          </div>
        </div>

        {/* PIE DE PÁGINA DEL MODAL EN PANTALLA (NO IMPRIMIBLE) */}
        <div className="no-print bg-white px-6 py-4 rounded-b-3xl border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            💡 ¿Sabías que? Puedes usar &quot;Imprimir&quot; y elegir el destino &quot;Guardar como PDF&quot; para enviar el cuadernillo por correo o compartirlo con las familias.
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            >
              Cerrar
            </button>
            <button
              onClick={handlePrint}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar en PDF ({totalPaginasEstimadas} págs)</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
