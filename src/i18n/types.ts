export type SupportedLocale = 'es' | 'eu' | 'ca' | 'gl';

export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['es', 'eu', 'ca', 'gl'] as const;

export const LOCALE_SHORT_LABELS: Record<SupportedLocale, string> = {
  es: 'ES',
  eu: 'EU',
  ca: 'CA',
  gl: 'GL',
};

export const LOCALE_NATIVE_NAMES: Record<SupportedLocale, string> = {
  es: 'Castellano',
  eu: 'Euskara',
  ca: 'Català',
  gl: 'Galego',
};

export const LOCALE_BCP47: Record<SupportedLocale, string> = {
  es: 'es-ES',
  eu: 'eu-ES',
  ca: 'ca-ES',
  gl: 'gl-ES',
};

export const LOCALE_STORAGE_KEY = 'oculux_locale_v1';

export function isSupportedLocale(val: unknown): val is SupportedLocale {
  return val === 'es' || val === 'eu' || val === 'ca' || val === 'gl';
}
