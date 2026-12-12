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
  Rocket,
  GraduationCap,
  HelpCircle,
  Smile,
  Zap,
} from 'lucide-react';
import { SUBO_DE_NIVEL_DATA, generarActividadesSubcontenido } from '../data/suboDeNivelData';
import { SeminarioNivel, SubContenidoSeminario, ActividadJuego, CurriculumProposal } from '../types/assessment';
import { descargarDocumentoImprimible, imprimirElementoDirecto } from '../utils/printDownloadHelper';
import { obtenerExplicacionTeoricaSubcontenido } from '../data/suboNivel/teoriaInfantil';
import { applyProposalsToSuboDeNivel } from '../utils/curriculumOverlayHelper';

const hashSeed = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const createSeededRng = (seedStr: string) => {
  let state = hashSeed(seedStr) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
};

const shuffleIndices = (length: number, seedStr: string, ensureDifferent = false): number[] => {
  const indices = Array.from({ length }, (_, i) => i);
  if (length <= 1) return indices;
  const rng = createSeededRng(seedStr);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  if (ensureDifferent && indices.every((val, idx) => val === idx)) {
    [indices[0], indices[1]] = [indices[1], indices[0]];
  }
  return indices;
};

const parsePairOption = (raw: string): { left: string; right: string } => {
  const delimiters = [' ➔ ', '->', ' = ', ': ', ' - '];
  for (const delim of delimiters) {
    const idx = raw.indexOf(delim);
    if (idx !== -1) {
      return {
        left: raw.slice(0, idx).trim(),
        right: raw.slice(idx + delim.length).trim(),
      };
    }
  }
  return { left: raw.trim(), right: '' };
};

interface PreparedPrintActivity {
  shuffledOptions?: string[];
  correctShuffledIndex?: number;
  shuffledOrderItems?: string[];
  leftPairs?: string[];
  rightPairsShuffled?: string[];
  solutionText: string;
}

const prepararActividadPapel = (act: ActividadJuego, seedKey: string): PreparedPrintActivity => {
  if (act.mecanica === 'arrastrar_ordenar' && act.itemsParaOrdenar && act.itemsParaOrdenar.length > 0) {
    const order = shuffleIndices(act.itemsParaOrdenar.length, `${seedKey}_ord`, true);
    const shuffledOrderItems = order.map((i) => act.itemsParaOrdenar![i]);
    const joined = act.itemsParaOrdenar.some((x) => x.endsWith('-'))
      ? act.itemsParaOrdenar.join('')
      : act.itemsParaOrdenar.join(' ');
    return {
      shuffledOrderItems,
      solutionText: joined,
    };
  }

  if (act.mecanica === 'parejas_semanticas' && act.opciones && act.opciones.length > 0) {
    const parsed = act.opciones.map(parsePairOption);
    const leftPairs = parsed.map((p) => p.left);
    const rightOrder = shuffleIndices(parsed.length, `${seedKey}_par`, true);
    const rightPairsShuffled = rightOrder.map((i) => parsed[i].right);
    const solutionParts = parsed.map((p, idx) => {
      const rightPos = rightOrder.indexOf(idx);
      const letter = String.fromCharCode(97 + (rightPos >= 0 ? rightPos : idx));
      return `${idx + 1}-${letter} (${p.right})`;
    });
    return {
      leftPairs,
      rightPairsShuffled,
      solutionText: solutionParts.join(' · '),
    };
  }

  if (act.opciones && act.opciones.length > 0) {
    const origCorrect = typeof act.respuestaCorrecta === 'number' ? act.respuestaCorrecta : 0;
    const order = shuffleIndices(act.opciones.length, `${seedKey}_opt`, false);
    const shuffledOptions = order.map((i) => act.opciones![i]);
    const correctShuffledIndex = Math.max(0, order.indexOf(origCorrect));
    const letter = String.fromCharCode(65 + correctShuffledIndex);
    return {
      shuffledOptions,
      correctShuffledIndex,
      solutionText: `${letter}) ${shuffledOptions[correctShuffledIndex] || ''}`,
    };
  }

  return { solutionText: 'OK' };
};

interface PrintableActivityCardProps {
  act: ActividadJuego;
  numero: number;
  seedKey: string;
  tone: 'emerald' | 'indigo';
}

const PrintableActivityCard: React.FC<PrintableActivityCardProps> = ({ act, numero, seedKey, tone }) => {
  const prep = prepararActividadPapel(act, seedKey);
  const badgeClasses =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-indigo-50 text-indigo-800 border-indigo-200';

  const renderPregunta = (texto: string) => {
    if (!texto.includes('______')) return texto;
    const parts = texto.split('______');
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {part}
        {idx < parts.length - 1 && (
          <span className="inline-block border-b-2 border-indigo-500 min-w-[4.5rem] mx-1 px-1 text-indigo-600 font-mono">
            ______
          </span>
        )}
      </React.Fragment>
    ));
  };

  return (
    <div className="p-4 rounded-2xl border-2 border-slate-300 bg-white space-y-3 shadow-2xs print:border-slate-400 break-inside-avoid">
      <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
        <span className="font-black text-slate-900 text-sm leading-snug">
          <span className={`inline-block w-6 h-6 rounded-lg text-center font-bold mr-1.5 border ${badgeClasses}`}>
            {numero}
          </span>
          {renderPregunta(act.pregunta)}
        </span>
      </div>

      {/* TAQUITOSCOPIO EN PAPEL */}
      {act.mecanica === 'taquitoscopio' && (
        <div className="p-3 bg-amber-50 rounded-xl border-2 border-amber-300 text-center space-y-1.5 print:bg-white print:border-slate-400 my-1">
          <div className="text-[10px] font-extrabold uppercase text-amber-900 tracking-wider flex items-center justify-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>⚡ Palabra Destello (Taquitoscopio en Papel):</span>
          </div>
          <div className="text-lg font-black font-mono tracking-widest text-slate-900 bg-white py-1 px-3 rounded-lg border border-amber-300 inline-block shadow-2xs">
            {act.palabraFlash || (act.opciones && typeof act.respuestaCorrecta === 'number' ? act.opciones[act.respuestaCorrecta] : 'PALABRA')}
          </div>
          <p className="text-[10px] text-slate-600 italic leading-tight">
            💡 Instrucción sin ordenador: Tapa esta palabra con una tarjeta, destápala durante 1 segundo, vuelve a taparla y responde abajo.
          </p>
        </div>
      )}

      {/* ARRASTRAR Y ORDENAR EN PAPEL */}
      {act.mecanica === 'arrastrar_ordenar' && prep.shuffledOrderItems && (
        <div className="space-y-2.5 pt-1">
          <div className="text-[10px] font-extrabold uppercase text-slate-600">
            🧩 Piezas desordenadas (ordénalas abajo con tu lápiz):
          </div>
          <div className="flex flex-wrap gap-2 p-2.5 rounded-xl bg-slate-50 border-2 border-dashed border-slate-300 print:bg-white">
            {prep.shuffledOrderItems.map((piece, pIdx) => (
              <span
                key={pIdx}
                className="px-2.5 py-1 rounded-lg bg-white border-2 border-slate-300 font-bold text-slate-900 text-xs shadow-2xs"
              >
                {piece}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* PAREJAS SEMÁNTICAS EN PAPEL */}
      {act.mecanica === 'parejas_semanticas' && prep.leftPairs && prep.rightPairsShuffled && (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              {prep.leftPairs.map((leftText, lIdx) => (
                <div
                  key={lIdx}
                  className="p-2 rounded-xl border border-slate-300 bg-slate-50 flex items-center justify-between gap-1.5 font-semibold text-slate-800 print:bg-white"
                >
                  <span className="text-[11px] leading-tight">
                    <strong className="text-indigo-700 mr-1">{lIdx + 1}.</strong>
                    {leftText}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-500 shrink-0" />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              {prep.rightPairsShuffled.map((rightText, rIdx) => (
                <div
                  key={rIdx}
                  className="p-2 rounded-xl border border-slate-300 bg-amber-50/50 flex items-center gap-1.5 font-semibold text-slate-800 print:bg-white"
                >
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-500 shrink-0" />
                  <span className="text-[11px] leading-tight">
                    <strong className="text-amber-700 mr-1">{String.fromCharCode(97 + rIdx)})</strong>
                    {rightText}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold text-slate-700">
            <span className="text-[10px] uppercase text-slate-500">Parejas:</span>
            {prep.leftPairs.map((_, lIdx) => (
              <span key={lIdx} className="px-2 py-0.5 rounded-md border border-slate-300 bg-slate-50 print:bg-white">
                {lIdx + 1} ➔ ___
              </span>
            ))}
          </div>
        </div>
      )}

      {/* OPCIONES A/B/C/D (OPCIÓN MÚLTIPLE, HUECO, CLASIFICACIÓN RÁPIDA, TAQUITOSCOPIO) */}
      {prep.shuffledOptions && (
        <div className="space-y-2 pt-1">
          {act.mecanica === 'clasificacion_rapida' && (
            <div className="text-[10px] font-extrabold uppercase text-indigo-700">
              ⚔️ Duelo rápido (marca una opción):
            </div>
          )}
          {prep.shuffledOptions.map((op, oIdx) => (
            <div
              key={oIdx}
              className="p-2 rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center gap-2.5 font-medium text-slate-800 print:bg-white print:border-slate-300"
            >
              <div className="w-5 h-5 rounded-md border-2 border-slate-400 bg-white flex items-center justify-center shrink-0 font-bold text-slate-500 text-xs">
                {String.fromCharCode(65 + oIdx)}
              </div>
              <span className="text-xs">{op}</span>
            </div>
          ))}
        </div>
      )}

      {/* LÍNEA DE ESCRITURA MANUSCRITA CUANDO CORRESPONDE */}
      {(act.mecanica === 'arrastrar_ordenar' || act.mecanica === 'completar_hueco' || act.mecanica === 'taquitoscopio') && (
        <div className="space-y-1.5 pt-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase">
            {act.mecanica === 'arrastrar_ordenar' ? 'Escribe aquí la respuesta ordenada:' : 'Escribe tu respuesta aquí:'}
          </div>
          <div className="border-b-2 border-dashed border-slate-400 h-7 w-full bg-slate-50/50 rounded-t-md px-2 flex items-center text-slate-400 italic text-[11px] print:bg-white">
            ________________________________________________
          </div>
        </div>
      )}
    </div>
  );
};

interface SuboDeNivelPrintableModalProps {
  isOpen: boolean;
  onClose: () => void;
  cursoInicial: string;
  seminarioActivoIndex?: number;
  subcontenidoActivoIndex?: number;
  initialModoCopiloto?: boolean;
}

export const SuboDeNivelPrintableModal: React.FC<SuboDeNivelPrintableModalProps> = ({
  isOpen,
  onClose,
  cursoInicial,
  seminarioActivoIndex = 0,
  subcontenidoActivoIndex = 0,
  initialModoCopiloto = false,
}) => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>(
    cursoInicial === '1º Primaria' || cursoInicial === '1º de Primaria' ? '2º Primaria' : cursoInicial
  );
  const [alcance, setAlcance] = useState<'completo' | 'seminario' | 'subcontenido'>('subcontenido');
  const [seminarioIndex, setSeminarioIndex] = useState<number>(seminarioActivoIndex);
  const [subcontenidoIndex, setSubcontenidoIndex] = useState<number>(subcontenidoActivoIndex);
  const [incluirPortada, setIncluirPortada] = useState<boolean>(true);
  const [incluirPasaporte, setIncluirPasaporte] = useState<boolean>(true);
  const [incluirTeoria, setIncluirTeoria] = useState<boolean>(true);
  const [modoCopilotoOffline, setModoCopilotoOffline] = useState<boolean>(initialModoCopiloto);
  const [incluirSolucionario, setIncluirSolucionario] = useState<boolean>(initialModoCopiloto);
  const [modoAhorroTinta, setModoAhorroTinta] = useState<boolean>(false);

  const [proposalsAprobadas, setProposalsAprobadas] = useState<CurriculumProposal[]>([]);

  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen, initialModoCopiloto]);

  const printContentRef = useRef<HTMLDivElement>(null);

  const listaCursos = ['2º Primaria', '3º Primaria', '4º Primaria', '5º Primaria', '6º Primaria'];

  // Obtener seminarios del curso
  const seminariosCurso: SeminarioNivel[] = useMemo(() => {
    return SUBO_DE_NIVEL_DATA[cursoSeleccionado] || SUBO_DE_NIVEL_DATA['2º Primaria'] || [];
  }, [cursoSeleccionado]);

  const seminarioActivo = seminariosCurso[seminarioIndex] || seminariosCurso[0];
  const subcontenidosDelSeminario = seminarioActivo?.subcontenidos || [];
  const subcontenidoActivo = subcontenidosDelSeminario[subcontenidoIndex] || subcontenidosDelSeminario[0];

  // Generar actividades para imprimir según alcance, integrando propuestas creadas por profesores
  const datosImpresion = useMemo(() => {
    if (!seminarioActivo) return [];

    let objetivoSubcontenidos: { sem: SeminarioNivel; sub: SubContenidoSeminario }[] = [];

    if (alcance === 'completo') {
      seminariosCurso.forEach((sem) => {
        sem.subcontenidos.forEach((sub) => {
          objetivoSubcontenidos.push({ sem, sub });
        });
      });
    } else if (alcance === 'seminario') {
      seminarioActivo.subcontenidos.forEach((sub) => {
        objetivoSubcontenidos.push({ sem: seminarioActivo, sub });
      });
    } else {
      if (subcontenidoActivo) {
        objetivoSubcontenidos.push({ sem: seminarioActivo, sub: subcontenidoActivo });
      }
    }

    return objetivoSubcontenidos.map(({ sem, sub }) => {
      const actividades = generarActividadesSubcontenido(cursoSeleccionado, sem.numero, sub.id, sub.titulo);
      const mergedPack = applyProposalsToSuboDeNivel(
        actividades.practicar || [],
        actividades.mejorar || [],
        cursoSeleccionado,
        sub.id,
        proposalsAprobadas
      );
      const teoria = obtenerExplicacionTeoricaSubcontenido(sub, cursoSeleccionado, proposalsAprobadas);

      return {
        seminario: sem,
        subcontenido: sub,
        teoria,
        practicar: mergedPack.practicar,
        mejorar: mergedPack.mejorar,
      };
    });
  }, [cursoSeleccionado, seminariosCurso, seminarioActivo, subcontenidoActivo, alcance, proposalsAprobadas]);

  const handleDescargar = () => {
    if (!printContentRef.current) return;
    const contenidoHtml = printContentRef.current.innerHTML;
    const tituloDoc = `Cuaderno_Subo_De_Nivel_${cursoSeleccionado.replace(/\s+/g, '_')}_Curricular`;
    descargarDocumentoImprimible(tituloDoc, contenidoHtml);
  };

  const handleImprimir = () => {
    const tituloDoc = `Cuaderno_Subo_De_Nivel_${cursoSeleccionado.replace(/\s+/g, '_')}`;
    imprimirElementoDirecto(printContentRef.current, tituloDoc);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col my-auto max-h-[94vh] print:max-h-none print:shadow-none print:rounded-none print:w-full print:my-0 oculux-print-root">
        
        {/* BARRA SUPERIOR DE CONTROL (NO IMPRIMIBLE) */}
        <div className="no-print bg-slate-900 text-white px-5 sm:px-7 py-4 rounded-t-3xl border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl text-slate-950 shadow-md font-black text-xl">
              🚀
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg sm:text-xl font-extrabold font-['Fredoka']">
                  Fichas Imprimibles • Subo de Nivel (Formato Papel sin Ordenador)
                </h3>
                <span className="bg-amber-400/20 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-400/30">
                  Diseño Infantil Escolar • Referencia de Destellos Incluida
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Preparado con referencias de palabras destello (taquitoscopio), casillas y líneas de escritura
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDescargar}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-extrabold text-xs flex items-center gap-1.5 transition-all border border-amber-400/30 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Guardar / Descargar PDF</span>
            </button>

            <button
              type="button"
              onClick={handleImprimir}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer active:scale-95 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ficha PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors ml-2"
              title="Cerrar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTROLES DE CONFIGURACIÓN DE LA IMPRESIÓN (NO IMPRIMIBLE) */}
        <div className="no-print bg-amber-50/70 border-b border-amber-200/80 p-4 sm:p-5 text-slate-800 text-xs space-y-3 shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* 1. Selección de Curso */}
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">Curso Escolar:</label>
              <select
                value={cursoSeleccionado}
                onChange={(e) => {
                  setCursoSeleccionado(e.target.value);
                  setSeminarioIndex(0);
                  setSubcontenidoIndex(0);
                }}
                className="w-full bg-white border border-amber-300 rounded-xl px-3 py-1.5 font-bold text-slate-900 shadow-2xs focus:outline-none cursor-pointer"
              >
                {listaCursos.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* 2. Alcance de Impresión */}
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">Contenido a Imprimir:</label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setAlcance('subcontenido')}
                  className={`flex-1 py-1.5 px-2 rounded-xl font-black text-[11px] transition-all cursor-pointer ${
                    alcance === 'subcontenido'
                      ? 'bg-amber-500 text-slate-950 shadow-2xs'
                      : 'bg-white hover:bg-amber-100 text-slate-700 border border-amber-200'
                  }`}
                >
                  Ficha Subcontenido
                </button>
                <button
                  type="button"
                  onClick={() => setAlcance('seminario')}
                  className={`flex-1 py-1.5 px-2 rounded-xl font-black text-[11px] transition-all cursor-pointer ${
                    alcance === 'seminario'
                      ? 'bg-amber-500 text-slate-950 shadow-2xs'
                      : 'bg-white hover:bg-amber-100 text-slate-700 border border-amber-200'
                  }`}
                >
                  Seminario Completo
                </button>
                <button
                  type="button"
                  onClick={() => setAlcance('completo')}
                  className={`flex-1 py-1.5 px-2 rounded-xl font-black text-[11px] transition-all cursor-pointer ${
                    alcance === 'completo'
                      ? 'bg-amber-500 text-slate-950 shadow-2xs'
                      : 'bg-white hover:bg-amber-100 text-slate-700 border border-amber-200'
                  }`}
                >
                  Curso Completo
                </button>
              </div>
            </div>

            {/* 3. Selección de Seminario y Subcontenido */}
            {alcance !== 'completo' && (
              <div className="space-y-1.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-0.5">Seminario:</label>
                  <select
                    value={seminarioIndex}
                    onChange={(e) => {
                      setSeminarioIndex(Number(e.target.value));
                      setSubcontenidoIndex(0);
                    }}
                    className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1 text-slate-900 font-bold shadow-2xs focus:outline-none cursor-pointer"
                  >
                    {seminariosCurso.map((s, idx) => (
                      <option key={s.numero} value={idx}>
                        Seminario {s.numero}: {s.titulo}
                      </option>
                    ))}
                  </select>
                </div>

                {alcance === 'subcontenido' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-0.5">Subcontenido Temático:</label>
                    <select
                      value={subcontenidoIndex}
                      onChange={(e) => setSubcontenidoIndex(Number(e.target.value))}
                      className="w-full bg-white border border-amber-300 rounded-xl px-2.5 py-1 text-slate-900 font-bold shadow-2xs focus:outline-none cursor-pointer"
                    >
                      {subcontenidosDelSeminario.map((sub, sIdx) => (
                        <option key={sub.id} value={sIdx}>
                          {sub.numero}. {sub.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Opciones de maquetación y papel */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200/80">
            <div className="flex items-center gap-4 flex-wrap">
              <label className="flex items-center gap-1.5 font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incluirPortada}
                  onChange={(e) => setIncluirPortada(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Portada Infantil</span>
              </label>

              <label className="flex items-center gap-1.5 font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incluirPasaporte}
                  onChange={(e) => setIncluirPasaporte(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Pasaporte de Estrellas</span>
              </label>

              <label className="flex items-center gap-1.5 font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incluirTeoria}
                  onChange={(e) => setIncluirTeoria(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Teoría Infantil</span>
              </label>

              <label className="flex items-center gap-1.5 font-black text-indigo-800 cursor-pointer">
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
                <span>Modo Copiloto Offline (Parejas)</span>
              </label>

              <label className="flex items-center gap-1.5 font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incluirSolucionario}
                  onChange={(e) => setIncluirSolucionario(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>{modoCopilotoOffline ? 'Clave Copiloto / Docente' : 'Solucionario Docente'}</span>
              </label>

              <label className="flex items-center gap-1.5 font-extrabold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modoAhorroTinta}
                  onChange={(e) => setModoAhorroTinta(e.target.checked)}
                  className="rounded text-amber-600 focus:ring-amber-500"
                />
                <span>Ahorro de Tinta (B/N)</span>
              </label>
            </div>

            <span className="text-[11px] font-extrabold text-amber-900 bg-amber-200/60 px-2.5 py-1 rounded-lg">
              📄 Total Fichas: {datosImpresion.length} Ficha(s) con referencias de destellos y casillas
            </span>
          </div>
        </div>

        {/* VISTA PREVIA DEL DOCUMENTO IMPRIMIBLE (DISEÑO INFANTIL CREADO PARA TRABAJAR SIN ORDENADOR) */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-100 print:bg-white print:p-0">
          <div
            ref={printContentRef}
            className={`max-w-4xl mx-auto bg-white p-8 sm:p-12 shadow-xl border border-slate-300 rounded-3xl print:shadow-none print:border-none print:p-0 print:max-w-none print:rounded-none ${
              modoAhorroTinta ? 'oculux-ink-saver' : ''
            }`}
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            {/* PORTADA INFANTIL */}
            {incluirPortada && (
              <div className="text-center space-y-6 pb-12 mb-12 border-b-4 border-dashed border-slate-400 print:page-break-after-always">
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                  <div className="flex items-center gap-3 text-left">
                    <span className="text-4xl">🚀</span>
                    <div>
                      <h1 className="font-extrabold text-2xl text-slate-900 font-['Fredoka'] tracking-tight">
                        Oculux • Subo de Nivel
                      </h1>
                      <p className="text-xs text-indigo-700 font-extrabold uppercase tracking-wider">
                        Cuaderno de Aventuras Lectoras y Retos Curriculares
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-600 font-mono font-bold">
                    <div className="px-3 py-1 bg-amber-100 text-amber-900 rounded-xl inline-block border border-amber-300">
                      {cursoSeleccionado}
                    </div>
                  </div>
                </div>

                <div className="py-10 space-y-4 bg-gradient-to-b from-amber-50 to-orange-50 rounded-3xl p-8 border-3 border-amber-300 shadow-sm print:bg-white print:border-slate-800">
                  <span className="px-4 py-1.5 bg-amber-400 text-slate-950 font-black text-sm rounded-full uppercase tracking-wider shadow-xs">
                    ⭐ ¡Súper Cuaderno para Trabajar con Lápiz! (Incluye Destellos) ⭐
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 font-['Fredoka']">
                    {cursoSeleccionado} de Educación Primaria
                  </h2>
                  <p className="text-sm text-slate-700 max-w-xl mx-auto font-medium leading-relaxed">
                    Este cuaderno es tuyo. Lee atentamente cada reto, practica los destellos visuales tapando y descubriendo la palabra con una tarjeta, y escribe tus respuestas sin pantallas. ¡A por todas!
                  </p>
                </div>

                {/* CASILLAS DE IDENTIFICACIÓN PARA EL NIÑO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left border-3 border-dashed border-indigo-300 rounded-2xl p-6 bg-indigo-50/50 text-xs font-bold print:bg-white print:border-slate-400">
                  <div className="space-y-1">
                    <span className="text-indigo-900 uppercase tracking-wide text-[11px] font-black">👤 Nombre y Apellidos del Alumno:</span>
                    <div className="border-b-2 border-indigo-300 h-8 mt-1 bg-white rounded-t-lg px-2 flex items-center print:border-slate-400" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-indigo-900 uppercase tracking-wide text-[11px] font-black">🏫 Colegio / Clase / Aula:</span>
                    <div className="border-b-2 border-indigo-300 h-8 mt-1 bg-white rounded-t-lg px-2 flex items-center font-bold text-slate-700 print:border-slate-400">
                      {cursoSeleccionado} - Grupo: _____
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-indigo-900 uppercase tracking-wide text-[11px] font-black">🤝 Equipo Cooperativo:</span>
                    <div className="border-b-2 border-indigo-300 h-8 mt-1 bg-white rounded-t-lg px-2 flex items-center print:border-slate-400" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-indigo-900 uppercase tracking-wide text-[11px] font-black">🏆 Puntuación Total Conseguida:</span>
                    <div className="border-b-2 border-indigo-300 h-8 mt-1 bg-white rounded-t-lg px-2 flex items-center font-black text-amber-600 print:border-slate-400">
                      _______ / 20 Estrellas ⭐
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PASAPORTE DE ESTRELLAS */}
            {incluirPasaporte && (
              <div className="space-y-4 pb-8 mb-8 border-b-2 border-slate-200 print:page-break-after-always">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-900 font-['Fredoka'] flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span>Mi Pasaporte de Estrellas • {cursoSeleccionado}</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-500">Colorea una estrella cada vez que termines un bloque</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {seminariosCurso.map((s) => (
                    <div key={s.numero} className="p-3 rounded-2xl border-2 border-slate-200 bg-slate-50 flex items-center justify-between print:bg-white print:border-slate-400">
                      <div>
                        <span className="font-black text-indigo-700 text-[10px] uppercase">Seminario {s.numero}</span>
                        <div className="font-extrabold text-slate-900 text-sm">{s.titulo}</div>
                      </div>
                      <div className="flex gap-1 text-amber-500 text-base">
                        <span>⭐</span><span>⭐</span><span>⭐</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FICHAS DE TRABAJO EN PAPEL (DISEÑADAS PARA NIÑOS) */}
            {datosImpresion.map(({ seminario, subcontenido, teoria, practicar, mejorar }) => (
              <div
                key={subcontenido.id}
                className="space-y-6 pb-12 mb-12 border-b-4 border-slate-800 print:page-break-after-always"
              >
                {/* Cabecera Atractiva de Ficha */}
                <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-5 rounded-3xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:bg-white print:text-slate-900 print:border-2 print:border-slate-800 print:rounded-2xl">
                  <div className="space-y-1">
                    <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[11px] rounded-full uppercase tracking-wider inline-block">
                      Seminario {seminario.numero} • Ficha {subcontenido.numero}
                    </span>
                    <h3 className="text-2xl font-black font-['Fredoka'] tracking-tight">
                      {subcontenido.titulo}
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-2xl text-xs font-bold print:bg-slate-100 print:text-slate-900">
                    {modoCopilotoOffline ? (
                      <div className="space-y-0.5 text-[10px]">
                        <div><strong>🚀 Piloto:</strong> __________________</div>
                        <div><strong>🎧 Copiloto:</strong> ________________</div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <div className="text-[10px] uppercase opacity-75">Curso:</div>
                          <div className="font-black">{cursoSeleccionado}</div>
                        </div>
                        <div className="h-6 w-px bg-white/20 print:bg-slate-300" />
                        <div>
                          <div className="text-[10px] uppercase opacity-75">Retos:</div>
                          <div className="font-black text-amber-300 print:text-indigo-700">20 Ejercicios</div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Explicación Teórica Infantil Completa (Concepto, Ejemplo y Truco) */}
                {incluirTeoria ? (
                  <div className="bg-amber-50 rounded-2xl p-4 sm:p-5 border-2 border-amber-300 space-y-3 text-xs print:bg-slate-50 print:border-slate-400 break-inside-avoid">
                    <div className="font-black text-amber-950 uppercase text-[11px] flex items-center gap-1.5 font-['Fredoka']">
                      <BookOpen className="w-4 h-4 text-amber-600" />
                      <span>📖 Teoría para Niños • {subcontenido.titulo}</span>
                    </div>
                    <p className="font-semibold text-slate-900 leading-relaxed text-sm bg-white/90 p-3 rounded-xl border border-amber-200 print:bg-white print:border-slate-300">
                      {teoria.concepto}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="bg-white/90 p-3 rounded-xl border border-indigo-200 space-y-1 print:bg-white print:border-slate-300">
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-800 block">
                          ✨ Ejemplo Práctico:
                        </span>
                        <p className="text-xs font-medium text-slate-800 leading-snug">
                          {teoria.ejemplo}
                        </p>
                      </div>
                      <div className="bg-emerald-50/90 p-3 rounded-xl border border-emerald-200 space-y-1 print:bg-white print:border-slate-300">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                          💡 Truco / Consejo:
                        </span>
                        <p className="text-xs font-medium text-slate-800 leading-snug">
                          {teoria.consejo}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 rounded-2xl p-4 border-2 border-amber-300 space-y-1 text-xs print:bg-slate-50 print:border-slate-400">
                    <div className="font-black text-amber-950 uppercase text-[11px] flex items-center gap-1.5 font-['Fredoka']">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>💡 Recuerda la regla de oro:</span>
                    </div>
                    <p className="font-medium text-slate-800 leading-relaxed text-sm">
                      {subcontenido.descripcion}
                    </p>
                  </div>
                )}

                {/* BLOQUE 1: PRACTICAR (10 EJERCICIOS CON CASILLAS Y LÍNEAS DE ESCRITURA Y REFERENCIA DE DESTELLOS) */}
                <div className="space-y-4">
                  <div className="bg-emerald-100 text-emerald-900 px-4 py-2 rounded-2xl font-black text-xs uppercase flex items-center justify-between border border-emerald-300 print:bg-slate-200 print:text-slate-900">
                    <span className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">🟢</span>
                      Bloque 1: Practicar y Afianzar (10 Retos en Papel)
                    </span>
                    <span className="text-[11px] font-mono">Usa tu lápiz para marcar</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {practicar.map((act, aIdx) => (
                      <PrintableActivityCard
                        key={act.id}
                        act={act}
                        numero={aIdx + 1}
                        seedKey={`${subcontenido.id}_p_${aIdx}_${act.id}`}
                        tone="emerald"
                      />
                    ))}
                  </div>
                </div>

                {/* BLOQUE 2: MEJORAR (10 EJERCICIOS AVANZADOS) */}
                <div className="space-y-4 pt-4">
                  <div className="bg-indigo-100 text-indigo-950 px-4 py-2 rounded-2xl font-black text-xs uppercase flex items-center justify-between border border-indigo-300 print:bg-slate-200 print:text-slate-900">
                    <span className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">🔵</span>
                      Bloque 2: Súper Reto y Maestría (10 Retos Avanzados)
                    </span>
                    <span className="text-[11px] font-mono">Demuestra lo que sabes</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {mejorar.map((act, aIdx) => (
                      <PrintableActivityCard
                        key={act.id}
                        act={act}
                        numero={aIdx + 11}
                        seedKey={`${subcontenido.id}_m_${aIdx}_${act.id}`}
                        tone="indigo"
                      />
                    ))}
                  </div>
                </div>

                {/* AUTOEVALUACIÓN / CO-EVALUACIÓN COPILOTO AL PIE DE PÁGINA */}
                <div className="p-4 bg-amber-50/70 rounded-2xl border-2 border-amber-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs print:bg-white print:border-slate-400">
                  {modoCopilotoOffline ? (
                    <>
                      <div className="font-black text-indigo-950">
                        🎧 Co-evaluación Copiloto (Offline): [ ] Destellos cronometrados · [ ] Consenso aprobado
                      </div>
                      <div className="flex items-center gap-3 font-bold text-slate-700">
                        <span>Medalla: [ ] 🚀 [ ] 🧩 [ ] 🤝</span>
                        <span>Firma Copiloto: ____________</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-black text-amber-950 flex items-center gap-2">
                        <Smile className="w-5 h-5 text-amber-600" />
                        <span>¿Cómo te has sentido resolviendo esta ficha? Marca tu carita:</span>
                      </div>
                      <div className="flex items-center gap-4 font-bold text-slate-700">
                        <span className="px-3 py-1.5 bg-white rounded-xl border border-amber-300 shadow-2xs">
                          😄 ¡Muy fácil!
                        </span>
                        <span className="px-3 py-1.5 bg-white rounded-xl border border-amber-300 shadow-2xs">
                          😐 ¡Lo he conseguido!
                        </span>
                        <span className="px-3 py-1.5 bg-white rounded-xl border border-amber-300 shadow-2xs">
                          🤔 ¡Necesito repasar!
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* SOLUCIONARIO PARA EL DOCENTE */}
                {incluirSolucionario && (
                  <div className="mt-6 p-4 rounded-2xl border-2 border-dashed border-slate-400 bg-slate-50 text-xs space-y-2 print:bg-white break-inside-avoid">
                    <h5 className="font-black text-slate-900 uppercase text-[10px] tracking-wider">
                      🔑 Solucionario Docente • Subcontenido {subcontenido.numero} ({subcontenido.titulo}):
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10px] font-mono">
                      <div>
                        <strong>Practicar (1-10):</strong>
                        <ul className="list-disc pl-4 space-y-0.5 mt-1">
                          {practicar.map((act, i) => (
                            <li key={i}>
                              <strong>#{i + 1}:</strong>{' '}
                              {prepararActividadPapel(act, `${subcontenido.id}_p_${i}_${act.id}`).solutionText}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <strong>Mejorar (11-20):</strong>
                        <ul className="list-disc pl-4 space-y-0.5 mt-1">
                          {mejorar.map((act, i) => (
                            <li key={i}>
                              <strong>#{i + 11}:</strong>{' '}
                              {prepararActividadPapel(act, `${subcontenido.id}_m_${i}_${act.id}`).solutionText}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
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
