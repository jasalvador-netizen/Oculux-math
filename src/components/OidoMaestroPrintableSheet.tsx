import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Printer,
  Sparkles,
  Scissors,
  Volume2,
  ArrowLeft,
  Radio,
  Compass,
  CheckSquare,
  Download,
  Users,
  User,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import unidadesCiclosJson from '../data/oido_maestro_ciclos.json';
import { OidoCiclosBank, OidoCicloUnit } from '../utils/ce2FormativeStore';
import {
  descargarDocumentoImprimible,
  imprimirElementoDirecto,
} from '../utils/printDownloadHelper';
import { SemaforoDot } from './SemaforoDot';
import { WorkModelPickerField } from './math/WorkModelComponents';
import { WORK_MODEL_NONE_ID, buildAttachedWorkModel } from '../data/math/workModels';

const unidadesCiclos = unidadesCiclosJson as OidoCiclosBank;

export type CopilotPrintFormat = 'combinada' | 'separadas' | 'solo_explorador';

interface OidoMaestroPrintableSheetProps {
  initialCourse?: string;
  initialUnitId?: string;
  fromMode?: 'missions' | 'copilot';
  onBack: () => void;
}

const CURSOS_PRIMARIA = [
  '1º Primaria',
  '2º Primaria',
  '3º Primaria',
  '4º Primaria',
  '5º Primaria',
  '6º Primaria',
];

const MissionGraphicMapSVG: React.FC<{
  mapaTipo: OidoCicloUnit['offlineTasks']['mapaTipo'];
  etiquetas: string[];
}> = ({ mapaTipo, etiquetas }) => {
  const e0 = etiquetas[0] || 'Zona A';
  const e1 = etiquetas[1] || 'Zona B';
  const e2 = etiquetas[2] || 'Zona C';
  const e3 = etiquetas[3] || 'Zona D';

  if (mapaTipo === 'panel_nave') {
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36 bg-white rounded-xl border border-slate-300">
        <rect x="8" y="8" width="344" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="4 3" />
        <circle cx="58" cy="62" r="24" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <text x="58" y="66" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">A</text>
        <text x="58" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">{e0}</text>

        <circle cx="142" cy="62" r="24" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <line x1="142" y1="42" x2="142" y2="82" stroke="#94a3b8" strokeWidth="1.5" />
        <line x1="122" y1="62" x2="162" y2="62" stroke="#94a3b8" strokeWidth="1.5" />
        <text x="142" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">{e1}</text>

        <rect x="200" y="38" width="52" height="48" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <line x1="210" y1="68" x2="242" y2="68" stroke="#cbd5e1" strokeWidth="2" />
        <text x="226" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">{e2}</text>

        <rect x="278" y="38" width="56" height="48" rx="8" fill="#ffffff" stroke="#334155" strokeWidth="2" />
        <circle cx="306" cy="62" r="9" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="3 2" />
        <text x="306" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">{e3}</text>
      </svg>
    );
  }

  if (mapaTipo === 'ruta_orbital') {
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36 bg-white rounded-xl border border-slate-300">
        <path d="M 30 102 Q 110 25, 180 72 T 325 46" fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="5 4" />
        {[
          { x: 48, y: 92, label: e0 },
          { x: 135, y: 48, label: e1 },
          { x: 225, y: 82, label: e2 },
          { x: 312, y: 48, label: e3 },
        ].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="17" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <text x={pt.x} y={pt.y + 3} textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748b">[  ]</text>
            <text x={pt.x} y={pt.y + 30} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{pt.label}</text>
          </g>
        ))}
      </svg>
    );
  }

  if (mapaTipo === 'radar_estelar') {
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36 bg-white rounded-xl border border-slate-300">
        <circle cx="180" cy="70" r="56" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
        <circle cx="180" cy="70" r="32" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
        <line x1="110" y1="70" x2="250" y2="70" stroke="#cbd5e1" strokeWidth="1.2" />
        <line x1="180" y1="10" x2="180" y2="130" stroke="#cbd5e1" strokeWidth="1.2" />
        <rect x="20" y="20" width="76" height="28" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <text x="58" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{e0}</text>
        <rect x="20" y="92" width="76" height="28" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <text x="58" y="110" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{e1}</text>
        <rect x="264" y="20" width="76" height="28" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <text x="302" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{e2}</text>
        <rect x="264" y="92" width="76" height="28" rx="6" fill="#ffffff" stroke="#334155" strokeWidth="1.5" />
        <text x="302" y="110" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f172a">{e3}</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 140" className="w-full h-36 bg-white rounded-xl border border-slate-300">
      <rect x="14" y="14" width="332" height="112" rx="12" fill="#f8fafc" stroke="#334155" strokeWidth="1.8" />
      <line x1="180" y1="14" x2="180" y2="126" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
      <line x1="14" y1="70" x2="346" y2="70" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="96" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">⬜ {e0}</text>
      <text x="264" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">⬜ {e1}</text>
      <text x="96" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">⬜ {e2}</text>
      <text x="264" y="102" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">⬜ {e3}</text>
    </svg>
  );
};

export const OidoMaestroPrintableSheet: React.FC<OidoMaestroPrintableSheetProps> = ({
  initialCourse = '2º Primaria',
  initialUnitId,
  fromMode = 'missions',
  onBack,
}) => {
  const [selectedCourse, setSelectedCourse] = useState<string>(initialCourse);
  const [formatoCopiloto, setFormatoCopiloto] = useState<CopilotPrintFormat>(
    fromMode === 'copilot' ? 'separadas' : 'combinada'
  );
  const [alcance, setAlcance] = useState<'unidad' | 'todas'>('unidad');
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(true);
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);
  const [workModelId, setWorkModelId] = useState<string>(WORK_MODEL_NONE_ID);
  const [workModelNote, setWorkModelNote] = useState<string>('');

  const attachedWorkModel = useMemo(
    () =>
      buildAttachedWorkModel({
        modelId: workModelId,
        moduleId: 'oido_maestro',
        teacherNote: workModelNote,
      }),
    [workModelId, workModelNote]
  );

  const printContentRef = useRef<HTMLDivElement>(null);

  const getCicloByCourse = (curso: string): 'ciclo1' | 'ciclo2' | 'ciclo3' => {
    if (curso.includes('1') || curso.includes('2')) return 'ciclo1';
    if (curso.includes('3') || curso.includes('4')) return 'ciclo2';
    return 'ciclo3';
  };

  const cicloKey = getCicloByCourse(selectedCourse);
  const cicloNumero = cicloKey === 'ciclo1' ? 1 : cicloKey === 'ciclo2' ? 2 : 3;
  const unidades = useMemo<OidoCicloUnit[]>(
    () => unidadesCiclos[cicloKey] || unidadesCiclos.ciclo1,
    [cicloKey]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || unidades[0]?.id || 'c1_u1'
  );

  useEffect(() => {
    if (unidades.length > 0 && !unidades.some((u) => u.id === selectedUnitId)) {
      setSelectedUnitId(unidades[0].id);
    }
  }, [unidades, selectedUnitId]);

  const unit = useMemo<OidoCicloUnit>(
    () => unidades.find((u) => u.id === selectedUnitId) || unidades[0],
    [unidades, selectedUnitId]
  );

  const unitsToPrint = useMemo<OidoCicloUnit[]>(
    () => (alcance === 'todas' ? unidades : [unit]),
    [alcance, unidades, unit]
  );

  const buildDocTitle = () =>
    `Oido_Maestro_Copiloto_${selectedCourse.replace(/\s+/g, '_')}_${alcance === 'todas' ? `Ciclo_${cicloNumero}` : unit.id}`;

  const handlePrint = () => {
    imprimirElementoDirecto(printContentRef.current, buildDocTitle());
  };

  const handleDownload = () => {
    if (!printContentRef.current) return;
    descargarDocumentoImprimible(buildDocTitle(), printContentRef.current.innerHTML);
  };

  const renderHeaderBlock = (
    u: OidoCicloUnit,
    rolBadge: string,
    rolCodeLabel: string
  ) => (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-3 print-avoid-break">
      <div className="space-y-1">
        <div className="text-[11px] font-black text-indigo-700 uppercase tracking-widest flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Universo Oculux • Oído Maestro · Modo Copiloto (CE2)</span>
        </div>
        <h1 className="text-xl font-black text-slate-900 font-['Fredoka'] leading-tight">
          {u.title}
        </h1>
        <div className="text-[11px] font-bold text-slate-600 flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 font-black uppercase text-[10px]">
            {rolBadge}
          </span>
          <span className="inline-flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-cyan-600" />
            Género oral: {u.genreLabel} • {selectedCourse} (Ciclo {cicloNumero})
          </span>
        </div>
      </div>

      <div className="border-2 border-slate-400 px-3.5 py-2.5 rounded-xl bg-slate-50 text-[11px] space-y-1 font-mono min-w-[230px]">
        <div className="font-bold text-slate-800">{rolCodeLabel}: ______________</div>
        <div className="text-slate-700">
          Curso: <span className="font-bold">{selectedCourse}</span> &nbsp;|&nbsp; Fecha: ___/___/20__
        </div>
      </div>

      {attachedWorkModel && (
        <div
          className={`w-full rounded-xl border px-3 py-2 text-[11px] space-y-1 ${
            modoAhorroTinta
              ? 'bg-white border-slate-800 text-slate-900'
              : 'bg-amber-50/90 border-amber-300 text-slate-800'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 font-black text-slate-900">
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] uppercase ${
                modoAhorroTinta
                  ? 'border border-slate-700 text-slate-900'
                  : 'bg-amber-200/80 text-amber-950'
              }`}
            >
              💡 Modelo de trabajo
            </span>
            {attachedWorkModel.id !== WORK_MODEL_NONE_ID && (
              <span>{attachedWorkModel.label}</span>
            )}
          </div>
          {attachedWorkModel.steps.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[10.5px] font-medium text-slate-700">
              {attachedWorkModel.steps.map((st, idx) => (
                <span key={idx}>
                  <strong>{idx + 1}.</strong> {st}
                </span>
              ))}
            </div>
          )}
          {attachedWorkModel.teacherNote && (
            <div className="text-[10.5px] font-bold text-amber-900 border-t border-amber-200/80 pt-1">
              Consejo de tu profe: {attachedWorkModel.teacherNote}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderCopilotScriptBlock = (u: OidoCicloUnit, titleText: string) => (
    <div
      className={`p-4 sm:p-5 rounded-2xl border-2 space-y-2 print-avoid-break ${
        modoAhorroTinta
          ? 'bg-white text-slate-900 border-slate-700'
          : 'bg-slate-900 text-white border-indigo-400'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider ${
          modoAhorroTinta ? 'text-slate-900' : 'text-cyan-300'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <Volume2 className="w-4 h-4" />
          <span>{titleText}</span>
        </span>
        <span
          className={`px-2 py-0.5 rounded ${
            modoAhorroTinta
              ? 'bg-slate-100 text-slate-800 border border-slate-400'
              : 'bg-indigo-800 text-indigo-100'
          }`}
        >
          Leer 2 veces despacio • No mostrar al Explorador
        </span>
      </div>
      <p
        className={`text-xs sm:text-sm leading-relaxed font-medium p-3 rounded-xl border ${
          modoAhorroTinta
            ? 'bg-slate-50 text-slate-900 border-slate-300'
            : 'bg-slate-800/70 text-slate-100 border-slate-700'
        }`}
      >
        «{u.audioScript}»
      </p>
      <div
        className={`flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold pt-1 ${
          modoAhorroTinta ? 'text-slate-700' : 'text-indigo-200'
        }`}
      >
        <span>Control de escuchas del Copiloto: &nbsp; [ &nbsp; ] 1.ª lectura &nbsp;&nbsp; [ &nbsp; ] 2.ª lectura</span>
        <span>Ritmo recomendado: pausado y vocalizando</span>
      </div>
    </div>
  );

  const renderCopilotAnswerGuide = (u: OidoCicloUnit) => (
    <div className="p-4 bg-indigo-50/70 border-2 border-indigo-300 rounded-2xl space-y-3 print-avoid-break">
      <div className="flex items-center justify-between gap-2 border-b border-indigo-200 pb-1.5">
        <div className="text-xs font-black text-indigo-950 uppercase flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-indigo-700" />
          <span>Guion de Preguntas Orales y Clave de Respuestas (Para el Copiloto)</span>
        </div>
        <span className="text-[10px] font-bold text-indigo-700 uppercase">
          Validar tras la 2.ª lectura
        </span>
      </div>

      {/* Preguntas con respuesta marcada para lectura oral del Copiloto */}
      <div className="space-y-2">
        {u.questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-2.5 bg-white border border-indigo-200 rounded-xl text-[11px] space-y-1"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-black text-slate-900">
                {idx + 1}. {q.pregunta}
              </span>
              <span className="font-mono text-[10px] text-slate-600 shrink-0">
                [ &nbsp; ] Acierto
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 pl-1">
              {q.opciones.map((opt, optIdx) => {
                const esCorrecta = optIdx === q.correcta;
                return (
                  <span
                    key={optIdx}
                    className={
                      esCorrecta
                        ? 'font-black text-emerald-800 underline decoration-2'
                        : 'text-slate-600'
                    }
                  >
                    {String.fromCharCode(65 + optIdx)}) {opt} {esCorrecta ? '✓' : ''}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Solucionario rápido de Secuencia y V/F */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
        <div className="p-2.5 bg-white border border-indigo-200 rounded-xl space-y-1">
          <div className="font-black text-indigo-950 uppercase text-[10px]">
            Orden correcto de la secuencia:
          </div>
          <ol className="list-decimal list-inside space-y-0.5 text-slate-700 font-medium">
            {u.offlineTasks.secuencia.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        {u.offlineTasks.verdaderoFalso?.length > 0 && (
          <div className="p-2.5 bg-white border border-indigo-200 rounded-xl space-y-1">
            <div className="font-black text-indigo-950 uppercase text-[10px]">
              Solución Verdadero / Falso:
            </div>
            <ul className="space-y-0.5 text-slate-700 font-medium">
              {u.offlineTasks.verdaderoFalso.map((vf, i) => (
                <li key={i}>
                  <strong>[{vf.correcta ? 'V' : 'F'}]</strong> {vf.enunciado}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  const renderExplorerSection = (u: OidoCicloUnit, tituloParte: string) => {
    const sequenceItems = u.offlineTasks.secuenciaDesordenada?.length
      ? u.offlineTasks.secuenciaDesordenada
      : u.offlineTasks.secuencia;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 print-avoid-break">
          <div>
            <h2 className="font-black text-base text-slate-900 font-['Fredoka']">
              {tituloParte}
            </h2>
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase">
            Comprensión Oral • CE2
          </span>
        </div>

        {/* 1. Ordena la secuencia escuchada */}
        <div className="space-y-2 print-avoid-break">
          <div className="text-xs font-black text-slate-800 uppercase">
            1. Ordena la secuencia escuchada (Numera del 1 al {sequenceItems.length} en las casillas)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {sequenceItems.map((step, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold text-slate-800"
              >
                <span>{step}</span>
                <span className="w-7 h-7 rounded-lg border-2 border-slate-400 bg-white shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* 2. Radar de Comprensión */}
        <div className="space-y-2.5 print-avoid-break">
          <div className="text-xs font-black text-slate-800 uppercase">
            2. Radar de Comprensión (Ideas clave e inferencias)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {u.questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-3 bg-slate-50 border border-slate-300 rounded-xl space-y-1.5 text-[11px]"
              >
                <div className="font-black text-slate-900">
                  {idx + 1}. {q.pregunta}
                </div>
                <div className="space-y-1 pl-1">
                  {q.opciones.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2 text-slate-700 font-medium">
                      <span className="w-3.5 h-3.5 rounded-full border border-slate-500 inline-block shrink-0" />
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {u.offlineTasks.verdaderoFalso?.length > 0 && (
            <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl space-y-1.5">
              <div className="text-[11px] font-black text-slate-800 uppercase">
                Marca Verdadero (V) o Falso (F):
              </div>
              <div className="space-y-1">
                {u.offlineTasks.verdaderoFalso.map((vf, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 text-[11px] text-slate-800 border-b border-slate-200 last:border-b-0 pb-1 last:pb-0"
                  >
                    <span className="font-medium">• {vf.enunciado}</span>
                    <span className="font-mono font-black shrink-0 text-slate-700">[ V ] &nbsp; [ F ]</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Misión de Instrucciones Orales + Escucha Activa */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 print-avoid-break">
          <div className="sm:col-span-2 p-3.5 bg-slate-50 border border-slate-300 rounded-xl space-y-2 text-xs">
            <div className="font-black text-slate-800 uppercase flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-indigo-600" />
              <span>3. Misión de Instrucciones Orales (Dibuja sobre el mapa)</span>
            </div>
            <p className="text-[11px] font-semibold text-slate-700 leading-snug">
              {u.offlineTasks.instruccionGrafica}
            </p>
            <MissionGraphicMapSVG
              mapaTipo={u.offlineTasks.mapaTipo}
              etiquetas={u.offlineTasks.mapaEtiquetas}
            />
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-300 rounded-xl space-y-2 text-[11px] flex flex-col justify-between">
            <div className="space-y-2">
              <div className="font-black text-slate-800 uppercase flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Escucha Activa</span>
              </div>
              <div className="space-y-1.5 text-slate-700 font-medium">
                <div className="flex items-start gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-slate-500 inline-block shrink-0 mt-0.5" />
                  <span>He escuchado en silencio sin interrumpir.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-slate-500 inline-block shrink-0 mt-0.5" />
                  <span>He retenido el orden de las acciones.</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-slate-500 inline-block shrink-0 mt-0.5" />
                  <span>He revisado el mapa tras la 2.ª lectura.</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-300 text-[10px] text-slate-600 space-y-1">
              <div className="font-bold">Semáforo CE2 (Docente/Copiloto):</div>
              <div className="font-mono flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Rojo" size="xs" /> Rojo</span>
                <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Naranja" size="xs" /> Amarillo</span>
                <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Amarillo" size="xs" /> V. claro</span>
                <span className="inline-flex items-center gap-1">[ ] <SemaforoDot grado="Verde" size="xs" /> Verde</span>
              </div>
              <div className="pt-1">Cód. Copiloto: ____________</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-2 sm:p-6 space-y-6 bg-slate-50 rounded-3xl min-h-screen print:bg-white print:p-0 print:space-y-0">
      {/* Barra Superior de Configuración (No-Print) */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-slate-200 shadow-sm space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {fromMode === 'copilot' ? 'Volver a Modo Copiloto' : 'Volver a Oído Maestro'}
            </span>
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-black rounded-xl text-xs flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Descargar HTML/PDF</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-md font-['Fredoka'] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ficha A4</span>
            </button>
          </div>
        </div>

        {/* Selectores de Curso, Misión y Alcance */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-black text-slate-700 mr-1">Curso:</span>
            {CURSOS_PRIMARIA.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCourse(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCourse === c
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setAlcance('unidad')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  alcance === 'unidad'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1 Transmisión
              </button>
              <button
                type="button"
                onClick={() => setAlcance('todas')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1 ${
                  alcance === 'todas'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Todo el Ciclo ({unidades.length})</span>
              </button>
            </div>

            {alcance === 'unidad' && (
              <select
                value={unit.id}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title} ({u.genreLabel})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Selector de Formato para Modo Copiloto + Opciones */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black text-slate-700">Formato Modo Copiloto:</span>
            <button
              type="button"
              onClick={() => setFormatoCopiloto('separadas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                formatoCopiloto === 'separadas'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Parejas (2 hojas: Copiloto + Explorador)</span>
            </button>
            <button
              type="button"
              onClick={() => setFormatoCopiloto('combinada')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                formatoCopiloto === 'combinada'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Hoja Única Recortable (1 A4)</span>
            </button>
            <button
              type="button"
              onClick={() => setFormatoCopiloto('solo_explorador')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-all ${
                formatoCopiloto === 'solo_explorador'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Solo Explorador (1 A4)</span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs font-bold text-slate-700">
            {formatoCopiloto !== 'solo_explorador' && (
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={incluirSolucionario}
                  onChange={(e) => setIncluirSolucionario(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4 cursor-pointer"
                />
                <span>Solucionario para Copiloto</span>
              </label>
            )}
            <label className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modoAhorroTinta}
                onChange={(e) => setModoAhorroTinta(e.target.checked)}
                className="accent-indigo-600 w-4 h-4 cursor-pointer"
              />
              <span>Ahorro de tinta</span>
            </label>
          </div>
        </div>

        {/* Selector de Modelo / Esquema de Trabajo para Oído Maestro */}
        <div className="pt-2 border-t border-slate-100">
          <WorkModelPickerField
            rawModule="oido_maestro"
            selectedModelId={workModelId}
            teacherNote={workModelNote}
            onChangeModelId={setWorkModelId}
            onChangeTeacherNote={setWorkModelNote}
            compact
            accentColor="violet"
          />
        </div>
      </div>

      {/* Área Imprimible A4 */}
      <div ref={printContentRef} className="space-y-6">
        {unitsToPrint.map((u) => {
          if (formatoCopiloto === 'separadas') {
            return (
              <React.Fragment key={u.id}>
                {/* PÁGINA 1: FICHA DEL COPILOTO / LOCUTOR */}
                <div className="print-page bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-200 space-y-5">
                  {renderHeaderBlock(
                    u,
                    '🎙️ Ficha del Copiloto / Locutor',
                    'Código Copiloto'
                  )}

                  <div className="p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-950 font-semibold leading-relaxed">
                    <strong>Instrucciones para el Copiloto:</strong> 1) Lee el guion en voz alta dos veces, despacio y sin mostrar esta hoja al Explorador. 2) Si trabajáis de forma oral, léele las preguntas de abajo y anota sus aciertos, o deja que complete su Hoja del Explorador y corrígesela con la clave.
                  </div>

                  {renderCopilotScriptBlock(
                    u,
                    'GUION SECRETO DEL COPILOTO / LOCUTOR (No mostrar al Explorador)'
                  )}

                  {incluirSolucionario && renderCopilotAnswerGuide(u)}

                  <div className="p-3 bg-slate-50 border border-slate-300 rounded-xl text-[11px] text-slate-700 flex flex-wrap items-center justify-between gap-2 print-avoid-break">
                    <span className="font-bold">
                      Valoración rápida del Copiloto sobre la escucha del Explorador:
                    </span>
                    <span className="font-mono">
                      [ ] Escuchó atento &nbsp; [ ] Esperó su turno &nbsp; [ ] Revisó en la 2.ª lectura
                    </span>
                  </div>
                </div>

                {/* PÁGINA 2: FICHA DEL EXPLORADOR */}
                <div className="print-page bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-200 space-y-5">
                  {renderHeaderBlock(
                    u,
                    '🎧 Ficha del Explorador (Solo Escucha)',
                    'Código Explorador'
                  )}
                  {renderExplorerSection(
                    u,
                    'CUADERNO DEL EXPLORADOR — Responde tras escuchar a tu Copiloto'
                  )}
                </div>
              </React.Fragment>
            );
          }

          if (formatoCopiloto === 'solo_explorador') {
            return (
              <div
                key={u.id}
                className="print-page bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-200 space-y-5"
              >
                {renderHeaderBlock(
                  u,
                  '🎧 Ficha del Explorador (Solo Escucha)',
                  'Código Explorador'
                )}
                {renderExplorerSection(
                  u,
                  'CUADERNO DEL EXPLORADOR — Responde tras escuchar la transmisión'
                )}
              </div>
            );
          }

          // combinada (Hoja única recortable Parte A + Parte B)
          return (
            <div
              key={u.id}
              className="print-page bg-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-200 space-y-5"
            >
              {renderHeaderBlock(
                u,
                '👥 Pareja Copiloto + Explorador',
                'Código Explorador'
              )}

              {renderCopilotScriptBlock(
                u,
                'PARTE A — GUION DEL COPILOTO / LOCUTOR (Uso exclusivo copiloto / docente / familia)'
              )}

              {/* Línea visible de Plegado / Corte */}
              <div className="flex items-center gap-3 text-slate-500 text-[11px] font-bold py-1 print-avoid-break">
                <Scissors className="w-4 h-4 shrink-0" />
                <div className="flex-1 border-t-2 border-dashed border-slate-400" />
                <span className="uppercase tracking-wider">
                  Doblar o recortar por esta línea antes de entregar al Explorador
                </span>
                <div className="flex-1 border-t-2 border-dashed border-slate-400" />
              </div>

              {renderExplorerSection(
                u,
                'PARTE B — CUADERNO DEL EXPLORADOR (Responde tras escuchar)'
              )}

              {incluirSolucionario && (
                <div className="pt-2 border-t-2 border-dashed border-indigo-300 text-[10px] text-slate-700 bg-indigo-50/50 p-3 rounded-xl space-y-1 print-avoid-break">
                  <div className="font-black text-indigo-950 uppercase">
                    Clave rápida para el Copiloto / Docente:
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                    {u.questions.map((q, idx) => (
                      <span key={q.id}>
                        <strong>P{idx + 1}:</strong> {String.fromCharCode(65 + q.correcta)} (
                        {q.opciones[q.correcta]})
                      </span>
                    ))}
                  </div>
                  {u.offlineTasks.verdaderoFalso?.length > 0 && (
                    <div>
                      <strong>V/F:</strong>{' '}
                      {u.offlineTasks.verdaderoFalso
                        .map((vf, i) => `${i + 1}:${vf.correcta ? 'V' : 'F'}`)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

