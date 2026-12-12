import React from 'react';
import { Flame, ShieldAlert, Sparkles, Zap } from 'lucide-react';
import { GradoSemaforo } from '../types/assessment';

interface EnergyTrafficLightBarProps {
  energyPercent: number; // 0 a 100
  grado: Exclude<GradoSemaforo, null>;
  combo: number;
  score: number;
  evidenciasCompletadas?: [GradoSemaforo, GradoSemaforo, GradoSemaforo];
}

const SEMAFORO_META: Record<
  Exclude<GradoSemaforo, null>,
  {
    label: string;
    sublabel: string;
    barClass: string;
    badgeClass: string;
    icon: React.ReactNode;
  }
> = {
  Rojo: {
    label: 'Modo Entrenamiento',
    sublabel: 'Recibiendo pistas de refuerzo',
    barClass: 'from-red-600 via-red-500 to-yellow-400',
    badgeClass: 'bg-red-600 text-white border-red-300',
    icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
  },
  Naranja: {
    label: 'Energía Iniciada',
    sublabel: '¡Calentando motores!',
    barClass: 'from-yellow-400 via-yellow-300 to-green-300',
    badgeClass: 'bg-yellow-400 text-slate-950 border-yellow-200',
    icon: <Zap className="w-4 h-4 shrink-0" />,
  },
  Amarillo: {
    label: 'Energía En Proceso',
    sublabel: '¡Casi en la cima!',
    barClass: 'from-green-300 via-green-400 to-green-500',
    badgeClass: 'bg-green-300 text-slate-950 border-green-200',
    icon: <Flame className="w-4 h-4 shrink-0" />,
  },
  Verde: {
    label: '¡Maestría Verde!',
    sublabel: 'Superpoder lector activado',
    barClass: 'from-green-600 via-green-700 to-emerald-500',
    badgeClass: 'bg-green-700 text-white border-green-300',
    icon: <Sparkles className="w-4 h-4 shrink-0" />,
  },
};

export const EnergyTrafficLightBar: React.FC<EnergyTrafficLightBarProps> = ({
  energyPercent,
  grado,
  combo,
  score,
  evidenciasCompletadas = [null, null, null],
}) => {
  const safeEnergy = Math.max(8, Math.min(100, Math.round(energyPercent)));
  const meta = SEMAFORO_META[grado] || SEMAFORO_META.Naranja;
  const multiplier = Math.min(4, 1 + Math.floor(combo / 2));

  const getDotStyle = (ev: GradoSemaforo) => {
    if (ev === 'Verde') return 'bg-green-700 border-white text-white';
    if (ev === 'Amarillo') return 'bg-green-300 border-white text-slate-950';
    if (ev === 'Naranja') return 'bg-yellow-400 border-white text-slate-950';
    if (ev === 'Rojo') return 'bg-red-600 border-white text-white';
    return 'bg-slate-800 border-slate-600 text-slate-400';
  };

  return (
    <div className="bg-slate-900/95 border-2 border-indigo-500/40 rounded-2xl p-3 sm:p-4 text-white shadow-lg space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Semáforo de Energía con etiqueta textual + icono (accesibilidad no solo color) */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black border shadow-xs ${meta.badgeClass}`}
          >
            {meta.icon}
            <span className="font-['Fredoka'] tracking-wide">{meta.label}</span>
          </span>
          <span className="text-xs font-bold text-slate-300 hidden sm:inline">
            {meta.sublabel}
          </span>
        </div>

        {/* Racha / Multiplicador + Puntos + 3 Fases de Evidencia */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700">
            <span className="text-[11px] font-black text-slate-300 mr-0.5">Fases:</span>
            {evidenciasCompletadas.map((ev, idx) => (
              <span
                key={idx}
                title={`Fase ${idx + 1}: ${ev || 'Pendiente'}`}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-black transition-transform ${getDotStyle(
                  ev
                )}`}
              >
                {idx + 1}
              </span>
            ))}
          </div>

          <div
            className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1 border transition-transform ${
              combo >= 2
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-white scale-105 shadow-md'
                : 'bg-slate-800 text-amber-300 border-slate-700'
            }`}
          >
            <span>🔥</span>
            <span className="whitespace-nowrap">
              Racha {combo} (x{multiplier})
            </span>
          </div>

          <div className="bg-indigo-950 border border-indigo-400/50 px-3 py-1 rounded-xl text-xs font-black text-amber-300 whitespace-nowrap">
            🪙 {score} pts
          </div>
        </div>
      </div>

      {/* Barra fluida usando scaleX para animación GPU */}
      <div className="relative h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
        <div
          className={`h-full w-full origin-left bg-gradient-to-r ${meta.barClass} transition-transform duration-300 ease-out`}
          style={{ transform: `scaleX(${(safeEnergy / 100).toFixed(3)})` }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white drop-shadow">
          Energía de Misión: {safeEnergy}%
        </span>
      </div>
    </div>
  );
};
