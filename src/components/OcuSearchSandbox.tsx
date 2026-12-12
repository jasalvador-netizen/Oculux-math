// src/components/OcuSearchSandbox.tsx
import React, { useMemo, useState } from 'react';
import {
  Search,
  Globe,
  Lock,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { Fase1SearchData, FuenteWebSimulada } from '../data/detective/types';
import { buildDetectiveKeywordChips } from '../utils/detectiveKeywords';

interface OcuSearchSandboxProps {
  expedienteId?: string;
  fase1: Fase1SearchData;
  fuentes: FuenteWebSimulada[];
  onSearchExecuted: (selectedFichas: string[], selectedFiltro: string) => void;
  onSourceInspected?: (sourceId: string) => void;
  selectedFichas: string[];
  setSelectedFichas: React.Dispatch<React.SetStateAction<string[]>>;
  selectedFiltro: string;
  setSelectedFiltro: React.Dispatch<React.SetStateAction<string>>;
  searchPerformed: boolean;
  setSearchPerformed: React.Dispatch<React.SetStateAction<boolean>>;
}

export const OcuSearchSandbox: React.FC<OcuSearchSandboxProps> = ({
  expedienteId,
  fase1,
  fuentes,
  onSearchExecuted,
  selectedFichas,
  setSelectedFichas,
  selectedFiltro,
  setSelectedFiltro,
  searchPerformed,
  setSearchPerformed,
}) => {
  const [limitNotice, setLimitNotice] = useState(false);

  const keywordPack = useMemo(
    () => buildDetectiveKeywordChips(fase1, expedienteId || fase1.misionEnunciado),
    [fase1, expedienteId]
  );

  const selectedWordLabels = useMemo(
    () =>
      selectedFichas
        .map((id) => keywordPack.chips.find((c) => c.id === id)?.palabra)
        .filter((w): w is string => Boolean(w)),
    [selectedFichas, keywordPack.chips]
  );

  const toggleFicha = (id: string) => {
    if (selectedFichas.includes(id)) {
      setLimitNotice(false);
      setSelectedFichas(selectedFichas.filter((f) => f !== id));
    } else {
      if (selectedFichas.length >= keywordPack.targetCount) {
        setLimitNotice(true);
        return;
      }
      setLimitNotice(false);
      setSelectedFichas([...selectedFichas, id]);
    }
  };

  const handleLaunchSearch = () => {
    setSearchPerformed(true);
    onSearchExecuted(selectedFichas, selectedFiltro);
  };

  return (
    <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-2xl overflow-hidden shadow-xl flex flex-col min-h-[540px]">
      {/* Browser Bar */}
      <div className="bg-slate-800 px-4 py-2.5 border-b border-slate-700 flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-rose-500" />
          <div className="w-3 h-3 rounded-full bg-amber-500" />
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
        </div>
        <div className="flex-1 bg-slate-900/80 px-3.5 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2 text-xs text-cyan-300 font-mono truncate">
          <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">https://www.ocusearch.edu/sandbox/query</span>
        </div>
        <div className="hidden sm:block text-xs text-cyan-300 font-bold px-2.5 py-1 bg-cyan-950/70 rounded border border-cyan-800/60 whitespace-nowrap">
          OcuSearch Sandbox
        </div>
      </div>

      {/* Sandbox Body */}
      <div className="flex-1 p-5 sm:p-6 overflow-y-auto flex flex-col gap-5 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100">
        {!searchPerformed ? (
          <div className="max-w-3xl mx-auto w-full flex flex-col gap-5 my-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/30 text-cyan-400 mb-2.5">
                <Search className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-white font-['Fredoka'] tracking-wide">
                Fase 1: Radar de Búsqueda
              </h3>
              <p className="text-sm text-slate-300 mt-1.5 max-w-xl mx-auto leading-relaxed">
                {fase1.misionEnunciado}
              </p>
            </div>

            {/* Keyword chips selector (4 de 10 palabras clave) */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">
                  Selecciona las {keywordPack.targetCount} fichas de palabras clave óptimas ({keywordPack.targetCount} de {keywordPack.totalCount}):
                </label>
                <span
                  className={`text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-lg border ${
                    selectedFichas.length === keywordPack.targetCount
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600/60'
                      : 'bg-slate-900 text-cyan-300 border-slate-700'
                  }`}
                >
                  {selectedFichas.length} / {keywordPack.targetCount} elegidas
                </span>
              </div>

              {/* Barra simulada de consulta construida */}
              <div className="bg-slate-950/90 border border-slate-700 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center gap-2 min-h-[46px]">
                <Search className="w-4 h-4 text-cyan-400 shrink-0" />
                {selectedWordLabels.length === 0 ? (
                  <span className="text-xs text-slate-500">
                    Toca {keywordPack.targetCount} palabras clave abajo para construir tu búsqueda...
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedWordLabels.map((word, idx) => (
                      <React.Fragment key={`${word}-${idx}`}>
                        {idx > 0 && <span className="text-slate-600 font-bold text-xs">+</span>}
                        <span className="px-2.5 py-0.5 rounded-lg bg-cyan-900/60 border border-cyan-500/40 text-cyan-200 text-xs font-bold">
                          {word}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                )}
              </div>

              {limitNotice && (
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300 bg-amber-950/50 border border-amber-700/50 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Ya has seleccionado {keywordPack.targetCount} palabras clave. Desmarca una si quieres cambiarla.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {keywordPack.chips.map((chip) => {
                  const isSelected = selectedFichas.includes(chip.id);
                  return (
                    <button
                      type="button"
                      key={chip.id}
                      onClick={() => toggleFicha(chip.id)}
                      className={`min-h-[46px] px-3 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all border flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-600/35 border-cyan-400 text-white shadow-sm'
                          : 'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-cyan-500/50 hover:bg-slate-900'
                      }`}
                    >
                      <span className="truncate">{chip.palabra}</span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-cyan-500 border-cyan-300 text-white'
                            : 'border-slate-600'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter selector */}
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 sm:p-5">
              <label className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider block mb-2.5">
                Filtro de fiabilidad recomendado:
              </label>
              <div className="flex flex-col gap-2">
                {fase1.filtrosDisponibles.map((filtro) => {
                  const isSelected = selectedFiltro === filtro.id;
                  return (
                    <button
                      type="button"
                      key={filtro.id}
                      onClick={() => setSelectedFiltro(filtro.id)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-left transition-all border flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100'
                          : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span>🛡️ {filtro.etiqueta}</span>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-emerald-500 border-emerald-300 text-white'
                            : 'border-slate-600'
                        }`}
                      >
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunchSearch}
              disabled={selectedFichas.length === 0 || !selectedFiltro}
              className="w-full min-h-[48px] py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>
                Lanzar Búsqueda con {selectedFichas.length} Palabra{selectedFichas.length === 1 ? '' : 's'} Clave
              </span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-800/80 px-4 py-3 rounded-xl border border-slate-700">
              <div className="flex items-center gap-2 flex-wrap">
                <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
                <span className="text-sm font-semibold text-white">
                  Resultados para:
                </span>
                <span className="text-xs font-mono text-cyan-300">
                  {selectedWordLabels.join(' + ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSearchPerformed(false)}
                className="min-h-[38px] px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Modificar Búsqueda
              </button>
            </div>

            <div className="text-xs text-slate-400">
              Se han encontrado{' '}
              <span className="text-cyan-300 font-bold">{fuentes.length}</span> fuentes
              simuladas para tu investigación. Pasa a la Fase 2 para inspeccionarlas con la Lupa.
            </div>

            <div className="space-y-3">
              {fuentes.map((fuente, idx) => (
                <div
                  key={fuente.id}
                  className="bg-slate-800/90 border border-slate-700 hover:border-cyan-500/50 rounded-xl p-4 transition-all"
                >
                  <div className="flex items-center justify-between text-xs text-cyan-400 mb-1">
                    <span className="font-mono">{fuente.url}</span>
                    <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] uppercase font-bold text-slate-300">
                      {fuente.tipo}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white hover:text-cyan-300 transition-colors">
                    {idx + 1}. {fuente.tituloArticulo}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                    {fuente.textoArticulo}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
