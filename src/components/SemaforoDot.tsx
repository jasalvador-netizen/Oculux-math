import React from 'react';
import { GradoSemaforo } from '../types/assessment';

export interface SemaforoDotProps {
  grado: GradoSemaforo;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<'xs' | 'sm' | 'md', string> = {
  xs: 'w-2.5 h-2.5',
  sm: 'w-3 h-3',
  md: 'w-3.5 h-3.5',
};

const DOT_COLOR_CLASSES: Record<Exclude<GradoSemaforo, null>, string> = {
  Rojo: 'bg-red-600 border-red-800',
  Naranja: 'bg-yellow-400 border-yellow-600',
  Amarillo: 'bg-green-300 border-green-600',
  Verde: 'bg-green-700 border-green-950',
};

export const SemaforoDot: React.FC<SemaforoDotProps> = ({
  grado,
  size = 'sm',
  className = '',
}) => {
  const sizeCls = SIZE_CLASSES[size];
  if (!grado) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block rounded-full border border-slate-400 bg-transparent shrink-0 ${sizeCls} ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`inline-block rounded-full border shrink-0 shadow-2xs ${sizeCls} ${DOT_COLOR_CLASSES[grado]} ${className}`}
    />
  );
};

/**
 * Devuelve el nombre visual del color actual del semáforo para mostrar en la interfaz,
 * manteniendo las claves internas ('Rojo' | 'Naranja' | 'Amarillo' | 'Verde') intactas.
 */
export function getSemaforoColorNombre(grado: GradoSemaforo): string {
  switch (grado) {
    case 'Rojo':
      return 'Rojo';
    case 'Naranja':
      return 'Amarillo';
    case 'Amarillo':
      return 'Verde claro';
    case 'Verde':
      return 'Verde';
    default:
      return 'Sin evaluar';
  }
}
