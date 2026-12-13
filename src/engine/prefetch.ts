import type { DrawerMode } from '../data/types';

export const loadViewport3D = () =>
  import('../components/three/Viewport3D').then((m) => ({
    default: m.Viewport3D,
  }));

export const loadArchiveTableView = () =>
  import('../components/ArchiveTableView').then((m) => ({
    default: m.ArchiveTableView,
  }));

export const loadSearchDrawer = () =>
  import('../components/SearchDrawer').then((m) => ({
    default: m.SearchDrawer,
  }));

export const loadLinterDrawer = () =>
  import('../components/LinterDrawer').then((m) => ({
    default: m.LinterDrawer,
  }));

export const loadAnalyticsDrawer = () =>
  import('../components/AnalyticsDrawer').then((m) => ({
    default: m.AnalyticsDrawer,
  }));

export const loadAudioDrawer = () =>
  import('../components/AudioDrawer').then((m) => ({
    default: m.AudioDrawer,
  }));

export const loadSettingsDrawer = () =>
  import('../components/SettingsDrawer').then((m) => ({
    default: m.SettingsDrawer,
  }));

export const loadVerseDrawer = () =>
  import('../components/VerseDrawer').then((m) => ({
    default: m.VerseDrawer,
  }));

let tablePrefetched = false;
let versePrefetched = false;
const prefetchedDrawers = new Set<DrawerMode>();

export function prefetchTable(): void {
  if (tablePrefetched) return;
  tablePrefetched = true;
  void loadArchiveTableView();
}

export function prefetchVerse(): void {
  if (versePrefetched) return;
  versePrefetched = true;
  void loadVerseDrawer();
}

export function prefetchDrawer(drawer: DrawerMode): void {
  if (drawer === 'none' || prefetchedDrawers.has(drawer)) return;
  prefetchedDrawers.add(drawer);
  switch (drawer) {
    case 'search':
      void loadSearchDrawer();
      void import('./bilingualSearch').then((m) => m.prewarmSearchIndex());
      break;
    case 'linter':
      void loadLinterDrawer();
      break;
    case 'analytics':
      void loadAnalyticsDrawer();
      break;
    case 'audio':
      void loadAudioDrawer();
      break;
    case 'settings':
      void loadSettingsDrawer();
      break;
  }
}

export function scheduleIdle(cb: () => void, timeout = 1200): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as Window & {
    requestIdleCallback?: (
      fn: () => void,
      opts?: { timeout: number },
    ) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(cb, { timeout });
    return () => win.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(cb, 180);
  return () => window.clearTimeout(id);
}
