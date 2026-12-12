// src/components/DetectiveGameView.tsx
import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Trophy,
  Check,
  X,
  Eye,
  Scale,
  FileText,
  HelpCircle,
  Award,
  Users,
} from 'lucide-react';
import { DetectiveExpediente, FuenteWebSimulada } from '../data/detective/types';
import { Usuario } from '../types/assessment';
import { WorkModeConfig } from './WorkModeSelector';
import { OcuSearchSandbox } from './OcuSearchSandbox';
import { gameAudio, lanzarConfeti } from '../utils/gameAudioAndEffects';
import { buildDetectiveKeywordChips } from '../utils/detectiveKeywords';

interface DetectiveGameViewProps {
  expediente: DetectiveExpediente;
  currentUser: Usuario;
  workMode?: WorkModeConfig;
  onOpenCoEvaluation?: () => void;
  onCompleteCase: (
    score: number,
    breakdown: { fase1: number; fase2: number; fase3: number },
    durationSeconds?: number
  ) => void;
  onBack: () => void;
}

export const DetectiveGameView: React.FC<DetectiveGameViewProps> = ({
  expediente,
  currentUser,
  workMode,
  onOpenCoEvaluation,
  onCompleteCase,
  onBack,
}) => {
  const [faseActual, setFaseActual] = useState<1 | 2 | 3 | 4>(1); // 4 = Informe final
  const caseStartRef = useRef<number>(Date.now());

  const keywordPack = useMemo(
    () => buildDetectiveKeywordChips(expediente.fase1, expediente.id),
    [expediente.fase1, expediente.id]
  );

  // Fase 1 state
  const [selectedFichas, setSelectedFichas] = useState<string[]>([]);
  const [selectedFiltro, setSelectedFiltro] = useState<string>('');
  const [searchPerformed, setSearchPerformed] = useState<boolean>(false);
  const [scoreFase1, setScoreFase1] = useState<number>(0);

  // Fase 2 state
  const [inspectedSourceId, setInspectedSourceId] = useState<string | null>(null);
  const [selectedReliableSources, setSelectedReliableSources] = useState<string[]>([]);
  const [markedEvidenceFragment, setMarkedEvidenceFragment] = useState<string>('');
  const [scoreFase2, setScoreFase2] = useState<number>(0);

  // Fase 3 state
  const [selectedVerdict, setSelectedVerdict] = useState<'VERIFICADO' | 'BULO' | null>(null);
  const [scoreFase3, setScoreFase3] = useState<number>(0);

  // Handlers for Fase 1
  const handleFinishFase1 = () => {
    const optimalChipIds = new Set(
      keywordPack.chips.filter((c) => c.esOptima).map((c) => c.id)
    );
    const userOptimalCount = selectedFichas.filter((id) => optimalChipIds.has(id)).length;
    const filterIsOptimal = Boolean(
      expediente.fase1.filtrosDisponibles.find((f) => f.id === selectedFiltro)?.esOptimo
    );

    let pts = 1;
    if (userOptimalCount >= Math.max(3, keywordPack.targetCount - 1) && filterIsOptimal) {
      pts = 3;
    } else if (userOptimalCount >= 2 || filterIsOptimal) {
      pts = 2;
    }
    setScoreFase1(pts);
    gameAudio.playSuccess();
    setFaseActual(2);
  };

  // Handlers for Fase 2
  const handleToggleSourceSelection = (sourceId: string) => {
    if (selectedReliableSources.includes(sourceId)) {
      setSelectedReliableSources(selectedReliableSources.filter(id => id !== sourceId));
    } else {
      setSelectedReliableSources([...selectedReliableSources, sourceId]);
    }
  };

  const handleFinishFase2 = () => {
    const reliableIds = expediente.fase2.fuentes.filter(f => f.confiable).map(f => f.id);
    const allCorrect = reliableIds.every(id => selectedReliableSources.includes(id)) && selectedReliableSources.length === reliableIds.length;
    let pts = allCorrect ? 4 : 2;
    setScoreFase2(pts);
    gameAudio.playSuccess();
    setFaseActual(3);
  };

  // Handlers for Fase 3
  const handleFinishFase3 = (veredicto: 'VERIFICADO' | 'BULO') => {
    setSelectedVerdict(veredicto);
    const isCorrect = veredicto === expediente.fase3.veredictoCorrecto;
    let pts = isCorrect ? 3 : 1;
    setScoreFase3(pts);

    const totalScore = scoreFase1 + scoreFase2 + pts;
    const elapsedSecs = Math.max(15, Math.round((Date.now() - caseStartRef.current) / 1000));
    lanzarConfeti();
    gameAudio.playFanfare();
    onCompleteCase(
      Math.min(10, totalScore),
      {
        fase1: scoreFase1,
        fase2: scoreFase2,
        fase3: pts,
      },
      elapsedSecs
    );
    setFaseActual(4);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fadeIn">
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
            <Search className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
                Expediente #{expediente.numeroExpediente} - {expediente.curso}
              </span>
              <span className="text-xs text-slate-400 font-mono">{expediente.tematica}</span>
              {workMode && workMode.modo !== 'individual' && (
                <span className="text-xs font-bold px-2.5 py-0.5 bg-indigo-900/80 text-indigo-200 rounded border border-indigo-500/60 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-300" />
                  {workMode.pilotoNombre} + {workMode.copilotoNombre || 'Copiloto'}
                </span>
              )}
            </div>
            <h2 className="text-xl font-black text-white mt-1">{expediente.titulo}</h2>
          </div>
        </div>

        {/* Phase Progress Bar */}
        <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${faseActual === 1 ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
            <span>1. Búsqueda</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${faseActual === 2 ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
            <span>2. Selección</span>
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${faseActual === 3 ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
            <span>3. Contraste</span>
          </div>
        </div>
      </div>

      {/* Fase 1: Radar de Búsqueda */}
      {faseActual === 1 && (
        <div className="space-y-6">
          <OcuSearchSandbox
            expedienteId={expediente.id}
            fase1={expediente.fase1}
            fuentes={expediente.fase2.fuentes}
            onSearchExecuted={() => {}}
            selectedFichas={selectedFichas}
            setSelectedFichas={setSelectedFichas}
            selectedFiltro={selectedFiltro}
            setSelectedFiltro={setSelectedFiltro}
            searchPerformed={searchPerformed}
            setSearchPerformed={setSearchPerformed}
          />

          {searchPerformed && (
            <div className="flex justify-end animate-fadeIn">
              <button
                onClick={handleFinishFase1}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Aprobar Búsqueda y Pasar a Escáner de Fuentes</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Fase 2: Escáner de Fuentes */}
      {faseActual === 2 && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Fase 2: Escáner de Fuentes (Lupa y Selección)</h3>
                <p className="text-xs text-slate-300">{expediente.fase2.instruccionLupa}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {expediente.fase2.fuentes.map((fuente) => {
                const isSelected = selectedReliableSources.includes(fuente.id);
                const isInspected = inspectedSourceId === fuente.id;

                return (
                  <div
                    key={fuente.id}
                    className={`bg-slate-800/90 border rounded-2xl p-5 flex flex-col justify-between transition-all ${
                      isSelected ? 'border-cyan-400 ring-2 ring-cyan-500/20 bg-slate-800' : 'border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                        <span className="font-mono text-cyan-400">{fuente.nombreSitio}</span>
                        <span className="bg-slate-900 px-2 py-0.5 rounded uppercase text-[10px] font-bold text-slate-300">
                          {fuente.tipo}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mb-2">{fuente.tituloArticulo}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed mb-4">{fuente.textoArticulo}</p>

                      {/* Lupa inspection box */}
                      {isInspected && (
                        <div className="bg-cyan-950/60 border border-cyan-700/60 rounded-xl p-3 text-xs text-cyan-200 mb-4 animate-fadeIn">
                          <div className="font-bold text-cyan-300 mb-1 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" /> Observación con Lupa:
                          </div>
                          <p>{fuente.pistasInspeccion.observacionLupa}</p>
                          <div className="mt-2 pt-2 border-t border-cyan-800/60 text-[11px] space-y-1 text-cyan-300 font-mono">
                            <div>• Autoría válida: {fuente.pistasInspeccion.autoríaValida ? 'Sí (Experto)' : 'No (Anónimo)'}</div>
                            <div>• Fecha actualizada: {fuente.pistasInspeccion.fechaActualizada ? 'Sí' : 'No / Antigua'}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-700/60">
                      <button
                        onClick={() => setInspectedSourceId(isInspected ? null : fuente.id)}
                        className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-4 h-4 text-cyan-400" /> {isInspected ? 'Ocultar Lupa' : 'Inspeccionar con Lupa'}
                      </button>

                      <button
                        onClick={() => handleToggleSourceSelection(fuente.id)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                        }`}
                      >
                        {isSelected ? <Check className="w-4 h-4" /> : null}
                        {isSelected ? 'Fuente Fiable Seleccionada' : 'Marcar como Fiable'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleFinishFase2}
                disabled={selectedReliableSources.length === 0}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Confirmar Selección y Pasar a Balanza</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fase 3: Balanza de la Verdad */}
      {faseActual === 3 && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
                <Scale className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Fase 3: Balanza de la Verdad (Contraste Cruzado)</h3>
                <p className="text-xs text-slate-300">{expediente.fase3.preguntaContraste}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 shadow-lg">
                <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">Fuente A</div>
                <h4 className="text-sm font-bold text-white mb-2">{expediente.fase3.fuenteA.nombre}</h4>
                <p className="text-xs text-slate-200 bg-slate-900/80 p-3.5 rounded-xl border border-slate-700">
                  "{expediente.fase3.fuenteA.afirmacion}"
                </p>
              </div>

              <div className="bg-slate-800/90 border border-slate-700 rounded-2xl p-5 shadow-lg">
                <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Fuente B</div>
                <h4 className="text-sm font-bold text-white mb-2">{expediente.fase3.fuenteB.nombre}</h4>
                <p className="text-xs text-slate-200 bg-slate-900/80 p-3.5 rounded-xl border border-slate-700">
                  "{expediente.fase3.fuenteB.afirmacion}"
                </p>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center mb-6">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Veredicto Final del Detective:</span>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => handleFinishFase3('VERIFICADO')}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl shadow-lg shadow-emerald-900/40 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5" /> VERIFICADO (Dato Real)
                </button>
                <button
                  onClick={() => handleFinishFase3('BULO')}
                  className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-black rounded-xl shadow-lg shadow-red-900/40 flex items-center gap-2 transition-all cursor-pointer"
                >
                  <AlertTriangle className="w-5 h-5" /> BULO (Información Falsa)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fase 4: Informe de Caso Resuelto */}
      {faseActual === 4 && (
        <div className="bg-slate-900 border-2 border-cyan-500/50 rounded-2xl p-8 shadow-2xl text-center space-y-6 animate-fadeIn">
          <div className="inline-flex items-center justify-center p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-emerald-400 mb-2">
            <Trophy className="w-12 h-12" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-emerald-950 text-emerald-300 rounded-full border border-emerald-800">
              Expediente Resuelto con Éxito
            </span>
            <h3 className="text-2xl font-black text-white mt-3">{expediente.titulo}</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-lg mx-auto">
              {expediente.fase3.explicacionVeredicto}
            </p>
          </div>

          <div className="max-w-md mx-auto bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3 text-left">
            <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Desglose de Destrezas:</h4>
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>🔍 Fase 1 - Búsqueda en Radar:</span>
              <span className="font-bold text-cyan-300">{scoreFase1} / 3 pts</span>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>👁️ Fase 2 - Escáner de Fuentes:</span>
              <span className="font-bold text-cyan-300">{scoreFase2} / 4 pts</span>
            </div>
            <div className="flex justify-between items-center text-xs text-slate-300">
              <span>⚖️ Fase 3 - Balanza de la Verdad:</span>
              <span className="font-bold text-cyan-300">{scoreFase3} / 3 pts</span>
            </div>
            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-sm font-black text-white">
              <span>Calificación Final Criterio 6:</span>
              <span className="text-emerald-400 text-lg">{scoreFase1 + scoreFase2 + scoreFase3} / 10</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            {workMode && workMode.modo !== 'individual' && onOpenCoEvaluation && (
              <button
                onClick={onOpenCoEvaluation}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
              >
                <Users className="w-5 h-5 text-amber-300" /> Co-evaluar en Equipo
              </button>
            )}
            <button
              onClick={onBack}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition-all cursor-pointer"
            >
              <Award className="w-5 h-5" /> Volver al Tablero de Expedientes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
