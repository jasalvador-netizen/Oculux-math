import React from 'react';
import { Mic, ShieldCheck } from 'lucide-react';

interface VoiceWaveVisualizerProps {
  isActive: boolean;
  bands: number[];
  volumeLevel: number;
  esSimulado?: boolean;
  elapsedSeconds?: number;
}

export const VoiceWaveVisualizer: React.FC<VoiceWaveVisualizerProps> = ({
  isActive,
  bands,
  volumeLevel,
  esSimulado = false,
  elapsedSeconds = 0,
}) => {
  const barCount = 16;
  const normalizedBands =
    bands.length >= barCount
      ? bands.slice(0, barCount)
      : Array.from({ length: barCount }, (_, i) => {
          const factor = 1 - Math.abs(i - barCount / 2) / (barCount / 1.6);
          return Math.max(12, Math.min(100, Math.round(volumeLevel * (0.5 + factor * 0.7))));
        });

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`w-full rounded-2xl border-2 px-4 py-3 transition-all ${
        isActive
          ? 'bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-emerald-400 shadow-lg'
          : 'bg-slate-900/90 border-slate-700'
      }`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              isActive ? 'bg-emerald-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'
            }`}
          >
            <Mic className="w-4 h-4 stroke-[2.5]" />
          </span>
          <div className="text-left">
            <p className="text-xs font-black text-white font-['Fredoka'] tracking-wide">
              {isActive
                ? esSimulado
                  ? 'Modo Lectura Guiada Activo'
                  : 'Micrófono Escuchando tu Voz'
                : 'Listo para tu Reto de Voz'}
            </p>
            <p className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Audio efímero en memoria: no se guarda ni se envía tu nombre</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-xl font-mono font-black text-xs border ${
              isActive
                ? 'bg-rose-500/20 text-rose-200 border-rose-400/60'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {isActive ? '● REC ' : ''}
            {formatDuration(elapsedSeconds)}
          </span>
        </div>
      </div>

      {/* Barras de onda sonora animadas mediante transform para fluidez 60fps */}
      <div
        className="h-14 flex items-center justify-center gap-1.5 px-2"
        role="img"
        aria-label={isActive ? 'Ondas de sonido del micrófono activas' : 'Visualizador de micrófono en reposo'}
      >
        {normalizedBands.map((val, idx) => {
          const clamped = isActive ? Math.max(14, Math.min(100, val)) : 14;
          const scaleY = clamped / 100;
          const isPeak = clamped > 68;
          return (
            <div
              key={idx}
              className={`w-2 sm:w-2.5 h-12 rounded-full origin-center transition-transform duration-100 ${
                !isActive
                  ? 'bg-slate-700'
                  : isPeak
                  ? 'bg-gradient-to-t from-emerald-400 via-amber-300 to-yellow-200'
                  : 'bg-gradient-to-t from-cyan-400 to-emerald-400'
              }`}
              style={{
                transform: `scaleY(${scaleY.toFixed(2)})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
