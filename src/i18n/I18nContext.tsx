import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LOCALE_BCP47,
  LOCALE_STORAGE_KEY,
  type SupportedLocale,
  isSupportedLocale,
} from './types';
import esLocale from './locales/es.json';
import euLocale from './locales/eu.json';
import caLocale from './locales/ca.json';
import glLocale from './locales/gl.json';

type LocaleDictionary = typeof esLocale;

const LOCALE_BUNDLES: Record<SupportedLocale, LocaleDictionary> = {
  es: esLocale,
  eu: euLocale,
  ca: caLocale,
  gl: glLocale,
};

function readInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') return 'es';
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isSupportedLocale(stored)) return stored;
  } catch {
    // ignore storage errors
  }
  return 'es';
}

let activeLocale: SupportedLocale = readInitialLocale();
const localeListeners = new Set<(locale: SupportedLocale) => void>();

function applyDocumentLang(locale: SupportedLocale): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = LOCALE_BCP47[locale] || 'es-ES';
  }
}

applyDocumentLang(activeLocale);

export function getActiveLocale(): SupportedLocale {
  return activeLocale;
}

export function setActiveLocale(next: SupportedLocale): void {
  if (!isSupportedLocale(next)) return;
  if (activeLocale !== next) {
    activeLocale = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
    }
    applyDocumentLang(next);
    localeListeners.forEach((fn) => fn(next));
  } else {
    applyDocumentLang(next);
  }
}

function resolveDotPath(obj: unknown, path: string): string | undefined {
  const segments = path.split('.');
  let cur: unknown = obj;
  for (const seg of segments) {
    if (cur && typeof cur === 'object' && seg in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[seg];
    } else {
      return undefined;
    }
  }
  return typeof cur === 'string' ? cur : undefined;
}

export function translateKey(
  key: string,
  params?: Record<string, string | number>,
  localeOverride?: SupportedLocale
): string {
  const loc = localeOverride || activeLocale;
  const raw =
    resolveDotPath(LOCALE_BUNDLES[loc], key) ??
    resolveDotPath(LOCALE_BUNDLES.es, key) ??
    key;
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_match, token: string) =>
    token in params ? String(params[token]) : `{${token}}`
  );
}

export interface I18nContextValue {
  locale: SupportedLocale;
  bcp47: string;
  setLocale: (next: SupportedLocale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  pick: <T>(map: Record<SupportedLocale, T>) => T;
}

const I18nContext = createContext<I18nContextValue>({
  locale: activeLocale,
  bcp47: LOCALE_BCP47[activeLocale],
  setLocale: setActiveLocale,
  t: (key, params) => translateKey(key, params, activeLocale),
  pick: (map) => map[activeLocale] ?? map.es,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => getActiveLocale());

  useEffect(() => {
    const onChange = (next: SupportedLocale) => setLocaleState(next);
    localeListeners.add(onChange);
    applyDocumentLang(locale);
    return () => {
      localeListeners.delete(onChange);
    };
  }, [locale]);

  const setLocale = useCallback((next: SupportedLocale) => {
    setActiveLocale(next);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) =>
      translateKey(key, params, locale),
    [locale]
  );

  const pick = useCallback(
    <T,>(map: Record<SupportedLocale, T>): T => map[locale] ?? map.es,
    [locale]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      bcp47: LOCALE_BCP47[locale],
      setLocale,
      t,
      pick,
    }),
    [locale, setLocale, t, pick]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

export function useTranslation(): I18nContextValue {
  return useContext(I18nContext);
}
