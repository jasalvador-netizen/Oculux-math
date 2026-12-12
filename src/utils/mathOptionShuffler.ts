import { barajarArrayConMapeo, crearGeneradorPRNG } from './questionRandomizer';

/**
 * Baraja de forma reproducible por sesión/intento un array de opciones
 * y devuelve las opciones mezcladas junto con el nuevo índice correcto.
 */
export function shuffleOptionsWithIndex<T>(
  options: T[],
  correctIndex: number,
  seedKey: string
): { options: T[]; correctIndex: number } {
  if (!options || options.length <= 1) {
    return { options: [...(options || [])], correctIndex: 0 };
  }
  const safeCorrectIdx =
    correctIndex >= 0 && correctIndex < options.length ? correctIndex : 0;
  const prng = crearGeneradorPRNG(seedKey);
  const { elementos, nuevoIndiceDe } = barajarArrayConMapeo(options, prng);
  return {
    options: elementos,
    correctIndex: nuevoIndiceDe(safeCorrectIdx),
  };
}

/**
 * Baraja un array de opciones manteniendo la coincidencia por igualdad estricta del texto correcto.
 */
export function shuffleOptionsByValue(
  options: string[],
  correctValue: string,
  seedKey: string
): { options: string[]; correctIndex: number } {
  const idx = options.indexOf(correctValue);
  return shuffleOptionsWithIndex(options, idx >= 0 ? idx : 0, seedKey);
}
