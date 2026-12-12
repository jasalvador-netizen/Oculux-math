import React, { useState } from 'react';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { detectiveAllMisiones, getDetectiveExpedientesCurso } from '../data/detective';
import { buildDetectiveKeywordChips } from '../utils/detectiveKeywords';

interface DetectiveTeacherPanelProps {
  onBack: () => void;
}

export const DetectiveTeacherPanel: React.FC<DetectiveTeacherPanelProps> = ({ onBack }) => {
  const [cursoSeleccionado, setCursoSeleccionado] = useState<string>('1º Primaria');
  const expedientes = getDetectiveExpedientesCurso(cursoSeleccionado);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Panel Docente · Módulo Detective (CE6)
            </span>
            <h2 className="text-xl font-black text-white mt-0.5">Gestión de Expedientes y Fichas de Palabras Clave</h2>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {Object.keys(detectiveAllMisiones).map((curso) => (
            <button
              key={curso}
              type="button"
              onClick={() => setCursoSeleccionado(curso)}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                cursoSeleccionado === curso
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {curso}
            </button>
          ))}
        </div>
      </div>

      {/* List of Dossiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {expedientes.map((exp) => {
          const pack = buildDetectiveKeywordChips(exp.fase1, exp.id);
          return (
            <div key={exp.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-xs text-cyan-400 mb-2">
                  <span className="font-mono font-bold">ID: {exp.id}</span>
                  <span className="text-slate-300 font-semibold">
                    {exp.tematica}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mb-2">{exp.titulo}</h3>
                <p className="text-xs text-slate-300 line-clamp-2 mb-3">{exp.fase1.misionEnunciado}</p>

                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  <div className="text-[11px] font-bold text-slate-400 mb-2">
                    Fichas de palabras clave ({pack.targetCount} óptimas de {pack.chips.length}):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pack.chips.map((chip) => (
                      <span
                        key={chip.id}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                          chip.esOptima
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                            : 'bg-slate-800/80 text-slate-400 border-slate-700'
                        }`}
                      >
                        {chip.esOptima ? '✓ ' : ''}
                        {chip.palabra}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Vinculado a Criterio CE6
                </span>
                <span className="text-slate-300 font-medium tabular-nums">
                  {exp.fase2.fuentes.length} Fuentes
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
