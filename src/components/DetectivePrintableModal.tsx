// src/components/DetectivePrintableModal.tsx
import React, { useMemo, useRef, useState } from 'react';
import {
  Printer,
  X,
  Download,
  Users,
  User,
  Scissors,
  Search,
  Eye,
  Scale,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { DetectiveExpediente } from '../data/detective/types';
import { descargarDocumentoImprimible, imprimirElementoDirecto } from '../utils/printDownloadHelper';
import { buildDetectiveKeywordChips } from '../utils/detectiveKeywords';
import { SemaforoDot } from './SemaforoDot';

type DetectiveCopilotPrintFormat = 'individual' | 'separadas' | 'combinada';

interface DetectivePrintableModalProps {
  expedientes: DetectiveExpediente[];
  curso: string;
  initialExpedienteId?: string;
  initialModoCopiloto?: boolean;
  onClose: () => void;
}

export const DetectivePrintableModal: React.FC<DetectivePrintableModalProps> = ({
  expedientes,
  curso,
  initialExpedienteId,
  initialModoCopiloto = false,
  onClose,
}) => {
  const [alcance, setAlcance] = useState<'uno' | 'todos'>(
    initialExpedienteId ? 'uno' : 'todos'
  );
  const [selectedExpedienteId, setSelectedExpedienteId] = useState<string>(
    initialExpedienteId || expedientes[0]?.id || ''
  );
  const [formatoImpresion, setFormatoImpresion] = useState<DetectiveCopilotPrintFormat>(
    initialModoCopiloto ? 'separadas' : 'individual'
  );
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(
    initialModoCopiloto
  );
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);

  const printContentRef = useRef<HTMLDivElement>(null);

  const expedientesAImprimir = useMemo(() => {
    if (alcance === 'uno') {
      const found = expedientes.find((e) => e.id === selectedExpedienteId);
      return found ? [found] : expedientes.slice(0, 1);
    }
    return expedientes;
  }, [alcance, expedientes, selectedExpedienteId]);

  const docTitle = `Cuaderno_Detective_${curso.replace(/\s+/g, '_')}_${
    formatoImpresion === 'individual' ? 'Individual' : 'Copiloto_Offline'
  }`;

  const handlePrint = () => {
    imprimirElementoDirecto(printContentRef.current, docTitle);
  };

  const handleDescargar = () => {
    if (!printContentRef.current) return;
    descargarDocumentoImprimible(docTitle, printContentRef.current.innerHTML);
  };

  const borderMain = modoAhorroTinta ? 'border-slate-800 bg-white' : 'border-slate-300 bg-white';
  const boxMuted = modoAhorroTinta ? 'border-slate-700 bg-white' : 'border-slate-200 bg-slate-50';

  const renderStudentWorksheet = (exp: DetectiveExpediente, isCopilotTeam: boolean) => (
    <div
      className={`print-page p-6 sm:p-8 rounded-2xl border-2 ${borderMain} text-slate-900 space-y-5 shadow-sm print:shadow-none print:rounded-none print:border-slate-800`}
    >
      {/* Cabecera de Ficha */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b-2 border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider">
              {isCopilotTeam ? 'MODO COPILOTO OFFLINE · HOJA PILOTO' : 'MODO INDIVIDUAL OFFLINE'}
            </span>
            <span className="text-[11px] font-black text-cyan-800">
              Expediente #{exp.numeroExpediente} • {exp.tematica}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-['Fredoka'] mt-1">
            {exp.titulo}
          </h2>
          <p className="text-[11px] text-slate-500 font-semibold">
            {curso} • Competencia Informacional (Criterio Específico 6) • Formato papel sin pantallas
          </p>
        </div>

        <div className="text-[11px] space-y-1 min-w-[210px] border border-slate-300 rounded-xl p-2.5 bg-slate-50 print:bg-white">
          {isCopilotTeam ? (
            <>
              <div><strong>🚀 Piloto (Investigador):</strong> ____________________</div>
              <div><strong>🎧 Copiloto (Verificador):</strong> _________________</div>
              <div><strong>Fecha:</strong> ___________ <strong>Turno:</strong> [ ] 1º [ ] 2º</div>
            </>
          ) : (
            <>
              <div><strong>Alumno/a:</strong> _____________________________</div>
              <div><strong>Curso:</strong> {curso} &nbsp; <strong>Fecha:</strong> ___________</div>
            </>
          )}
        </div>
      </div>

      {/* FASE 1: RADAR DE BÚSQUEDA */}
      <div className={`p-4 rounded-xl border ${boxMuted} space-y-2.5`}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Search className="w-4 h-4 text-cyan-700" />
            <span>Fase 1 — Radar de Búsqueda (3 pts)</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-500">Marca con una X las fichas óptimas</span>
        </div>
        <p className="text-sm font-bold text-slate-900">{exp.fase1.misionEnunciado}</p>
        <p className="text-xs text-slate-700 italic">{exp.fase1.contextoCaso}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
          <div>
            <div className="font-black text-[10px] uppercase text-slate-600 mb-1">
              Palabras clave disponibles (marca con X las {buildDetectiveKeywordChips(exp.fase1, exp.id).targetCount} de {buildDetectiveKeywordChips(exp.fase1, exp.id).totalCount} óptimas):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {buildDetectiveKeywordChips(exp.fase1, exp.id).chips.map((chip) => (
                <span key={chip.id} className="px-2 py-1 rounded-lg border border-slate-400 bg-white font-semibold">
                  [ &nbsp; ] {chip.palabra}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="font-black text-[10px] uppercase text-slate-600 mb-1">
              Filtro de búsqueda más preciso (marca 1):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {exp.fase1.filtrosDisponibles.map((fl) => (
                <span key={fl.id} className="px-2 py-1 rounded-lg border border-slate-400 bg-white font-semibold">
                  ( &nbsp; ) {fl.etiqueta}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* FASE 2: ESCÁNER DE FUENTES OFFLINE */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between border-b border-slate-300 pb-1">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-blue-700" />
            <span>Fase 2 — Escáner de Fuentes (4 pts)</span>
          </h3>
          <span className="text-[10px] font-bold text-slate-500">
            Revisa autor, fecha y web; marca fiable y subraya la evidencia
          </span>
        </div>
        <p className="text-xs text-slate-700 font-medium">{exp.fase2.instruccionLupa}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {exp.fase2.fuentes.map((fuente) => (
            <div key={fuente.id} className={`p-3 rounded-xl border ${borderMain} space-y-1.5`}>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-600 border-b border-slate-200 pb-1">
                <span className="font-bold truncate max-w-[170px]">{fuente.nombreSitio}</span>
                <span>{fuente.fecha}</span>
              </div>
              <div className="text-[10px] text-slate-500">
                <strong>Autor:</strong> {fuente.autor} • <strong>URL:</strong> {fuente.url}
              </div>
              <div className="font-black text-slate-900 leading-snug">{fuente.tituloArticulo}</div>
              <p className="text-[11px] text-slate-700 leading-relaxed">{fuente.textoArticulo}</p>
              <div className="pt-1.5 border-t border-dashed border-slate-300 flex items-center justify-between text-[10px] font-bold">
                <span>[ &nbsp; ] Fuente fiable</span>
                <span>[ &nbsp; ] Descartar</span>
              </div>
            </div>
          ))}
        </div>

        <div className={`p-2.5 rounded-xl border border-dashed border-slate-400 ${boxMuted} text-xs`}>
          <div className="font-bold text-[10px] uppercase text-slate-600 mb-1">
            Fragmento exacto de evidencia subrayado/copiado de la fuente fiable:
          </div>
          <div className="h-6 border-b border-slate-300" />
        </div>
      </div>

      {/* FASE 3: BALANZA DE LA VERDAD */}
      <div className={`p-4 rounded-xl border ${boxMuted} space-y-2.5`}>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
          <Scale className="w-4 h-4 text-amber-700" />
          <span>Fase 3 — Balanza de la Verdad y Veredicto (3 pts)</span>
        </h3>
        <p className="text-xs font-bold text-slate-800">{exp.fase3.preguntaContraste}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg border border-slate-300 bg-white">
            <div className="text-[10px] font-black uppercase text-cyan-800">Fuente A: {exp.fase3.fuenteA.nombre}</div>
            <p className="mt-1 text-slate-800">&quot;{exp.fase3.fuenteA.afirmacion}&quot;</p>
          </div>
          <div className="p-2.5 rounded-lg border border-slate-300 bg-white">
            <div className="text-[10px] font-black uppercase text-amber-800">Fuente B: {exp.fase3.fuenteB.nombre}</div>
            <p className="mt-1 text-slate-800">&quot;{exp.fase3.fuenteB.afirmacion}&quot;</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-black">
          <div className="flex items-center gap-3">
            <span>Veredicto final:</span>
            <span className="px-2.5 py-1 rounded-lg border border-slate-500 bg-white">[ &nbsp; ] VERIFICADO (Real)</span>
            <span className="px-2.5 py-1 rounded-lg border border-slate-500 bg-white">[ &nbsp; ] BULO (Falso)</span>
          </div>
          <span className="text-[11px] font-bold text-slate-600">Nota CE6: _____ / 10 pts</span>
        </div>
      </div>

      {/* Pie Copiloto Offline en ficha compartida / combinada */}
      {isCopilotTeam && (
        <div className="pt-2 border-t-2 border-slate-300 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-slate-700">
          <span>[ &nbsp; ] Consenso debatido y aprobado en pareja/equipo (sin pantallas)</span>
          <span>Medalla Copiloto: [ ] 🔍 Lupa Oro &nbsp; [ ] 🤝 Equipo &nbsp; Firma Copiloto: ____________</span>
        </div>
      )}
    </div>
  );

  const renderCopilotGuideSheet = (exp: DetectiveExpediente) => {
    const keywordPack = buildDetectiveKeywordChips(exp.fase1, exp.id);
    const optimalKeywords = keywordPack.chips.filter((c) => c.esOptima).map((c) => c.palabra);
    const optimalFilters = exp.fase1.filtrosDisponibles.filter((f) => f.esOptimo).map((f) => f.etiqueta);
    const reliableSources = exp.fase2.fuentes.filter((f) => f.confiable);

    return (
      <div
        className={`print-page p-6 sm:p-8 rounded-2xl border-2 ${
          modoAhorroTinta ? 'border-slate-800 bg-white' : 'border-indigo-400 bg-white'
        } text-slate-900 space-y-4 shadow-sm print:shadow-none print:rounded-none print:border-slate-800`}
      >
        <div className="flex items-start justify-between border-b-2 border-indigo-900 pb-3 gap-3">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-700 text-white text-[10px] font-black uppercase tracking-wider">
              HOJA SECRETA DEL COPILOTO / VERIFICADOR (OFFLINE)
            </span>
            <h2 className="text-xl font-black text-slate-900 font-['Fredoka'] mt-1">
              Guía de Lupa y Clave · Expediente #{exp.numeroExpediente}: {exp.titulo}
            </h2>
          </div>
          <div className="text-[11px] text-right font-bold text-slate-600">
            <div>{curso} • {exp.id}</div>
            <div>Copiloto: ___________________</div>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 print:bg-slate-50 print:border-slate-400">
          <strong>Instrucciones para el Copiloto (trabajo 100% sin ordenador):</strong> No muestres esta hoja al Piloto hasta finalizar. Cuando el Piloto te pida usar la Lupa sobre una fuente, léele la observación correspondiente. Al acabar, comprobad juntos las respuestas y anotad la calificación CE6.
        </div>

        {/* Clave Fase 1 */}
        <div className={`p-3.5 rounded-xl border ${boxMuted} text-xs space-y-1`}>
          <div className="font-black text-slate-900 uppercase text-[11px]">Clave Fase 1 — Radar de Búsqueda:</div>
          <div><strong>Palabras clave óptimas:</strong> {optimalKeywords.join(', ')}</div>
          <div><strong>Filtro óptimo:</strong> {optimalFilters.join(', ')}</div>
          <div className="text-slate-600 italic">{exp.fase1.explicacionBusqueda}</div>
        </div>

        {/* Pistas de Lupa para Fase 2 */}
        <div className="space-y-2 text-xs">
          <div className="font-black text-slate-900 uppercase text-[11px]">
            Pistas de Lupa (para leer al Piloto cuando inspeccione cada fuente):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {exp.fase2.fuentes.map((f) => (
              <div key={f.id} className={`p-3 rounded-xl border ${borderMain} space-y-1`}>
                <div className="flex items-center justify-between font-black">
                  <span>{f.nombreSitio}</span>
                  <span className={f.confiable ? 'text-emerald-700' : 'text-rose-700'}>
                    {f.confiable ? '✓ FIABLE' : '✕ NO FIABLE'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-700">{f.pistasInspeccion.observacionLupa}</div>
                <div className="text-[10px] text-slate-500">
                  Autor válido: {f.pistasInspeccion.autoríaValida ? 'Sí' : 'No'} · Fecha actual: {f.pistasInspeccion.fechaActualizada ? 'Sí' : 'No'} · Dominio seguro: {f.pistasInspeccion.dominioSeguro ? 'Sí' : 'No'}
                </div>
                {f.confiable && (
                  <div className="text-[11px] bg-emerald-50 border border-emerald-200 p-1.5 rounded text-emerald-950 print:bg-white print:border-slate-400">
                    <strong>Evidencia exacta:</strong> &quot;{f.fragmentoEvidencia}&quot;
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Clave Fase 3 */}
        <div className={`p-3.5 rounded-xl border ${boxMuted} text-xs space-y-1.5`}>
          <div className="font-black text-slate-900 uppercase text-[11px]">Clave Fase 3 — Balanza de la Verdad:</div>
          <div className="font-black text-sm">
            Veredicto correcto: {exp.fase3.veredictoCorrecto === 'VERIFICADO' ? 'VERIFICADO (Dato Real)' : 'BULO (Información Falsa)'}
          </div>
          <p className="text-slate-700">{exp.fase3.explicacionVeredicto}</p>
          <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-300">
            Fuentes fiables esperadas: {reliableSources.map((s) => s.nombreSitio).join(', ')}
          </div>
        </div>

        {/* Co-evaluación del Copiloto */}
        <div className="p-3.5 rounded-xl border-2 border-dashed border-slate-400 text-xs space-y-2">
          <div className="font-black uppercase text-[11px] text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Co-evaluación del Copiloto y Semáforo CE6 (Offline)</span>
          </div>
          <div className="flex flex-wrap gap-3 font-bold">
            <span>Fase 1: ___/3</span>
            <span>Fase 2: ___/4</span>
            <span>Fase 3: ___/3</span>
            <span>TOTAL: ___/10</span>
            <span className="inline-flex items-center gap-2 flex-wrap">
              <span>Semáforo:</span>
              <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Verde" size="xs" /> Verde</span>
              <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Amarillo" size="xs" /> V. claro</span>
              <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Naranja" size="xs" /> Amarillo</span>
              <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Rojo" size="xs" /> Rojo</span>
            </span>
          </div>
          <div>
            <strong>Mensaje de ánimo para tu compañero/a:</strong> ____________________________________________________
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white border border-slate-800 rounded-3xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:rounded-none print:border-none oculux-print-root">
        {/* Cabecera Modal (no imprimible) */}
        <div className="no-print bg-slate-900 px-5 sm:px-6 py-4 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/20 border border-cyan-400/40 rounded-2xl text-cyan-300">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white font-['Fredoka']">
                Fichas Imprimibles Detective ({curso}) • Offline & Copiloto
              </h3>
              <p className="text-xs text-slate-400">
                Diseñado para investigar en papel sin internet ni pantallas, de forma individual o en pareja Copiloto.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-end md:self-auto">
            <button
              type="button"
              onClick={handleDescargar}
              className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Descargar archivo imprimible offline para guardar en el ordenador"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Offline (HTML/PDF)</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Fichas</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Barra de Opciones (no imprimible) */}
        <div className="no-print bg-slate-50 border-b border-slate-200 px-5 sm:px-6 py-3.5 text-xs space-y-3 shrink-0 text-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Formato Offline */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-black text-slate-700 mr-1">Formato Offline:</span>
              <button
                type="button"
                onClick={() => setFormatoImpresion('individual')}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                  formatoImpresion === 'individual'
                    ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Individual (1 hoja)</span>
              </button>
              <button
                type="button"
                onClick={() => setFormatoImpresion('separadas')}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                  formatoImpresion === 'separadas'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Parejas Copiloto (Piloto + Guía Lupa)</span>
              </button>
              <button
                type="button"
                onClick={() => setFormatoImpresion('combinada')}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                  formatoImpresion === 'combinada'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>Hoja Única Copiloto</span>
              </button>
            </div>

            {/* Alcance */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={alcance}
                onChange={(e) => setAlcance(e.target.value as 'uno' | 'todos')}
                className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 cursor-pointer"
              >
                <option value="uno">Expediente Seleccionado</option>
                <option value="todos">Todos los Expedientes ({expedientes.length})</option>
              </select>

              {alcance === 'uno' && (
                <select
                  value={selectedExpedienteId}
                  onChange={(e) => setSelectedExpedienteId(e.target.value)}
                  className="bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-bold text-slate-800 max-w-[230px] cursor-pointer"
                >
                  {expedientes.map((exp) => (
                    <option key={exp.id} value={exp.id}>
                      #{exp.numeroExpediente} · {exp.titulo}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <div className="flex flex-wrap items-center gap-4 font-bold text-slate-700">
              {formatoImpresion !== 'separadas' && (
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={incluirSolucionario}
                    onChange={(e) => setIncluirSolucionario(e.target.checked)}
                    className="accent-indigo-600 w-4 h-4 cursor-pointer"
                  />
                  <span>Incluir Clave / Solucionario Copiloto</span>
                </label>
              )}
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={modoAhorroTinta}
                  onChange={(e) => setModoAhorroTinta(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4 cursor-pointer"
                />
                <span>Ahorro de tinta (B/N)</span>
              </label>
            </div>
            <span className="text-[11px] font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
              {expedientesAImprimir.length} expediente(s) • Cero pantallas en aula
            </span>
          </div>
        </div>

        {/* Área Imprimible */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto bg-slate-100 print:p-0 print:bg-white">
          <div ref={printContentRef} className="max-w-4xl mx-auto space-y-6 print:space-y-4">
            {expedientesAImprimir.map((exp) => (
              <React.Fragment key={exp.id}>
                {renderStudentWorksheet(exp, formatoImpresion !== 'individual')}
                {(formatoImpresion === 'separadas' || incluirSolucionario) &&
                  renderCopilotGuideSheet(exp)}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
