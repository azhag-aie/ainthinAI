'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  THEME_META,
  THEME_ORDER,
  type ThemeId,
  type ThemePreference,
} from './types';

export const THEME_STORAGE_KEY = 'ainthinai.theme';

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return (
    value === 'light' ||
    value === 'dark' ||
    value === 'paper' ||
    value === 'abyss'
  );
}

export function isThemePreference(
  value: string | null | undefined,
): value is ThemePreference {
  return value === 'system' || isThemeId(value);
}

export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean,
): ThemeId {
  if (preference === 'system') {
    return prefersDark ? 'dark' : 'paper';
  }
  return preference;
}

export function getNextTheme(current: ThemeId): ThemeId {
  const index = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(index + 1) % THEME_ORDER.length];
}

export function detectThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(stored)) return stored;
  } catch {
    // Storage can be blocked in private browsing; fall back to system detection.
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

let cachedThemeColorMeta: HTMLMetaElement | null | undefined;
let currentResolvedTheme: ThemeId = 'paper';
const themeListeners = new Set<(theme: ThemeId) => void>();

export function getCurrentTheme(): ThemeId {
  return currentResolvedTheme;
}

export function subscribeTheme(listener: (theme: ThemeId) => void): () => void {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

function applyThemeToDocument(
  preference: ThemePreference,
  resolved: ThemeId,
): void {
  if (typeof document === 'undefined') return;
  const meta = THEME_META[resolved];
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.dataset.themePreference = preference;
  root.style.colorScheme = meta.isDark ? 'dark' : 'light';

  if (cachedThemeColorMeta === undefined) {
    cachedThemeColorMeta =
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  }
  if (cachedThemeColorMeta) {
    cachedThemeColorMeta.setAttribute('content', meta.themeColor);
  }
}

export interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ThemeId;
  setTheme: (next: ThemePreference) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  preference: 'system',
  resolvedTheme: 'paper',
  setTheme: () => {},
  cycleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>('system');
  const [systemDark, setSystemDark] = useState<boolean>(false);
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);

  useEffect(() => {
    setPreference(detectThemePreference());
    setSystemDark(getSystemPrefersDark());
    setHasHydrated(true);

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setSystemDark(mql.matches);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  const resolvedTheme = resolveTheme(preference, systemDark);

  useEffect(() => {
    if (!hasHydrated) return;
    currentResolvedTheme = resolvedTheme;
    applyThemeToDocument(preference, resolvedTheme);
    for (const listener of themeListeners) {
      listener(resolvedTheme);
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Persistence is best-effort; theme switching still works in memory.
    }
  }, [hasHydrated, preference, resolvedTheme]);

  const setTheme = useCallback((next: ThemePreference) => {
    setPreference(next);
  }, []);

  const cycleTheme = useCallback(() => {
    setPreference((prev) => getNextTheme(resolveTheme(prev, systemDark)));
  }, [systemDark]);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolvedTheme, setTheme, cycleTheme }),
    [preference, resolvedTheme, setTheme, cycleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
