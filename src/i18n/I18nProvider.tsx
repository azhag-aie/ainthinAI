'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { interpolate, pluralKey, resolveTranslation } from './format';
import { en, type TranslationKey } from './locales/en';
import { ta } from './locales/ta';
import type { Locale, TranslationVars } from './types';
import { I18nContext, type I18nValue } from './useI18n';

export const LOCALE_STORAGE_KEY = 'ainthinai.locale';

const english: Record<string, string> = en;
const tamil: Record<string, string> = ta;

/** Stored choice -> device language -> English. */
export function detectLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'ta') return stored;
  } catch {
    // Storage can be blocked (private mode); fall through to detection.
  }
  return window.navigator.language?.toLowerCase().startsWith('ta')
    ? 'ta'
    : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);

  useEffect(() => {
    setLocaleState(detectLocale());
    setHasHydrated(true);
  }, []);

  // Keep the document language (fonts, hyphenation, screen readers) in sync
  // and persist the choice immediately after hydration.
  useEffect(() => {
    if (!hasHydrated) return;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dataset.locale = locale;
    }
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Persistence is best-effort; the switcher still works this session.
    }
  }, [hasHydrated, locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);

  const t = useCallback(
    (key: TranslationKey, vars?: TranslationVars) => {
      const dictionary = locale === 'ta' ? tamil : english;
      return interpolate(
        resolveTranslation(dictionary, english, key),
        vars,
      );
    },
    [locale],
  );

  const tp = useCallback(
    (base: string, count: number, vars?: TranslationVars) => {
      const dictionary = locale === 'ta' ? tamil : english;
      return interpolate(
        resolveTranslation(dictionary, english, pluralKey(base, locale, count)),
        { count, ...vars },
      );
    },
    [locale],
  );

  const value = useMemo<I18nValue>(
    () => ({ locale, setLocale, t, tp }),
    [locale, setLocale, t, tp],
  );

  return (
    <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  );
}
