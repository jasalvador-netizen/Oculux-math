import { ActividadJuego } from '../../types/assessment';

export type PackActividades = {
  practicar: ActividadJuego[];
  mejorar: ActividadJuego[];
};

export function op(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  opciones: string[],
  explicacion: string,
  tiempoLimiteMs?: number
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'opcion_multiple',
    pregunta,
    opciones,
    respuestaCorrecta: 0,
    explicacion,
    ...(tiempoLimiteMs ? { tiempoLimiteMs } : {}),
  };
}

export function hueco(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  opciones: string[],
  explicacion: string,
  tiempoLimiteMs?: number
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'completar_hueco',
    pregunta,
    opciones,
    respuestaCorrecta: 0,
    explicacion,
    ...(tiempoLimiteMs ? { tiempoLimiteMs } : {}),
  };
}

export function ordenar(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  itemsParaOrdenar: string[],
  explicacion: string,
  tiempoLimiteMs?: number
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'arrastrar_ordenar',
    pregunta,
    itemsParaOrdenar,
    respuestaCorrecta: 0,
    explicacion,
    ...(tiempoLimiteMs ? { tiempoLimiteMs } : {}),
  };
}

export function parejas(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  pares: string[],
  explicacion: string,
  tiempoLimiteMs?: number
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'parejas_semanticas',
    pregunta,
    opciones: pares,
    respuestaCorrecta: 0,
    explicacion,
    ...(tiempoLimiteMs ? { tiempoLimiteMs } : {}),
  };
}

export function clasifica(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  opciones: string[],
  explicacion: string,
  tiempoLimiteMs?: number
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'clasificacion_rapida',
    pregunta,
    opciones,
    respuestaCorrecta: 0,
    explicacion,
    ...(tiempoLimiteMs ? { tiempoLimiteMs } : {}),
  };
}

export function flash(
  id: string,
  modo: 'practicar' | 'mejorar',
  pregunta: string,
  palabraFlash: string,
  opciones: string[],
  explicacion: string,
  tiempoLimiteMs = 7000,
  palabraFlashMs = 800
): ActividadJuego {
  return {
    id,
    modo,
    mecanica: 'taquitoscopio',
    pregunta,
    palabraFlash,
    opciones,
    respuestaCorrecta: 0,
    explicacion,
    tiempoLimiteMs,
    palabraFlashMs,
  };
}
