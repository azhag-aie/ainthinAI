'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { BottomDock } from './components/BottomDock';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { Viewport3DHandle } from './components/three/Viewport3D';
import { TopBar } from './components/TopBar';
import { useToast } from './components/ui/Toast';
import { FLAGSHIP_POEMS, PLACE_MAP, POEM_MAP } from './data/corpus';
import type { LintReport } from './data/types';
import { PanSoundscapeEngine } from './engine/panAudio';
import { lintCorpus } from './engine/poeticLinter';
import { useExplorerState } from './hooks/useExplorerState';
import { useI18n } from './i18n';

// The Three.js viewport, archive table, and scholarly drawers split into
// on-demand chunks so initial page load only parses the active explorer shell.
const Viewport3D = lazy(() =>
  import('./components/three/Viewport3D').then((module) => ({
    default: module.Viewport3D,
  })),
);
const ArchiveTableView = lazy(() =>
  import('./components/ArchiveTableView').then((module) => ({
    default: module.ArchiveTableView,
  })),
);
const SearchDrawer = lazy(() =>
  import('./components/SearchDrawer').then((module) => ({
    default: module.SearchDrawer,
  })),
);
const LinterDrawer = lazy(() =>
  import('./components/LinterDrawer').then((module) => ({
    default: module.LinterDrawer,
  })),
);
const AnalyticsDrawer = lazy(() =>
  import('./components/AnalyticsDrawer').then((module) => ({
    default: module.AnalyticsDrawer,
  })),
);
const AudioDrawer = lazy(() =>
  import('./components/AudioDrawer').then((module) => ({
    default: module.AudioDrawer,
  })),
);
const SettingsDrawer = lazy(() =>
  import('./components/SettingsDrawer').then((module) => ({
    default: module.SettingsDrawer,
  })),
);
const VerseDrawer = lazy(() =>
  import('./components/VerseDrawer').then((module) => ({
    default: module.VerseDrawer,
  })),
);

let cachedLintReport: LintReport | null = null;
function getFlagshipLintReport(): LintReport {
  return (cachedLintReport ??= lintCorpus(FLAGSHIP_POEMS));
}

const APP_TITLE =
  'Ainthinai — 3D Sangam Literary Atlas & Knowledge Graph';

function ViewportSkeleton() {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex h-full w-full items-center justify-center bg-surface-folio"
    >
      <div className="flex items-center gap-2 text-xs text-ink-muted">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-accent"
        />
        {t('errors.loading3d')}
      </div>
    </div>
  );
}

export default function App() {
  const { state, actions } = useExplorerState();
  const pushToast = useToast();
  const { t } = useI18n();

  // Audio state (muted by default per WCAG 1.4.2)
  const audioRef = useRef<PanSoundscapeEngine | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.28);
  const [droneEnabled, setDroneEnabled] = useState(true);
  const [plucksEnabled, setPlucksEnabled] = useState(true);

  const viewportRef = useRef<Viewport3DHandle | null>(null);

  const lintReport =
    state.activeDrawer === 'linter' || state.selectedNodeId !== null
      ? getFlagshipLintReport()
      : null;

  // Keep the browser tab, bookmarks, and history entries meaningful.
  useEffect(() => {
    const nodeId = state.selectedNodeId;
    const poem = nodeId ? POEM_MAP[nodeId] : null;
    const place = nodeId ? PLACE_MAP[nodeId] : null;
    document.title = poem
      ? `${poem.title} · Ainthinai`
      : place
        ? `${place.label} · Ainthinai`
        : APP_TITLE;
  }, [state.selectedNodeId]);

  // Dispose audio engine on unmount if created
  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const ensureAudioEngine = useCallback(() => {
    return (audioRef.current ??= new PanSoundscapeEngine());
  }, []);

  // Sync audio Thinai scale when the active landscape changes
  useEffect(() => {
    audioRef.current?.setThinai(state.activeThinai);
  }, [state.activeThinai]);

  // Global keyboard shortcuts (H = toggle bottom dock, Escape = close/clear)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isFormField =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA');
      if (event.key === 'Escape') {
        if (state.activeDrawer !== 'none') {
          actions.openDrawer('none');
        } else if (state.selectedNodeId) {
          actions.clearSelection();
        }
      } else if (!isFormField && (event.key === 'h' || event.key === 'H')) {
        actions.toggleDock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.activeDrawer, state.selectedNodeId, actions]);

  const handleCyclePoem = useCallback(
    (direction: 1 | -1) => {
      const currentIndex = state.selectedNodeId
        ? FLAGSHIP_POEMS.findIndex((poem) => poem.id === state.selectedNodeId)
        : -1;
      const nextIndex =
        currentIndex === -1
          ? 0
          : (currentIndex + direction + FLAGSHIP_POEMS.length) %
            FLAGSHIP_POEMS.length;
      actions.selectNode(FLAGSHIP_POEMS[nextIndex].id);
    },
    [state.selectedNodeId, actions],
  );

  const handleToggleAudio = useCallback(async () => {
    const engine = ensureAudioEngine();
    if (audioPlaying) {
      engine.stop();
      setAudioPlaying(false);
      return;
    }
    const started = await engine.start(state.activeThinai);
    setAudioPlaying(started);
    if (!started) {
      pushToast(t('errors.audioStart'), 'error');
    }
  }, [audioPlaying, state.activeThinai, pushToast, t, ensureAudioEngine]);

  const handleChangeVolume = useCallback((volume: number) => {
    setAudioVolume(volume);
    audioRef.current?.setVolume(volume);
  }, []);

  const handleChangeAudioLayers = useCallback(
    (drone: boolean, plucks: boolean) => {
      setDroneEnabled(drone);
      setPlucksEnabled(plucks);
      audioRef.current?.setLayers(drone, plucks);
    },
    [],
  );

  const handlePluckSwara = useCallback(
    (index: number) => {
      ensureAudioEngine().pluckSwara(index);
    },
    [ensureAudioEngine],
  );

  const handleResetView = useCallback(() => {
    actions.resetView();
    viewportRef.current?.resetView();
  }, [actions]);

  const handleOpenFeaturedVerse = useCallback(
    () => actions.selectNode(state.selectedNodeId ?? 'kuruntokai-003'),
    [actions, state.selectedNodeId],
  );

  const handleCloseDrawer = useCallback(
    () => actions.openDrawer('none'),
    [actions],
  );

  const handleSelectLinterPoem = useCallback(
    (poemId: string) => {
      actions.selectNode(poemId);
      actions.openDrawer('none');
    },
    [actions],
  );

  const handleSwitchToGraph = useCallback(
    () => actions.setView('graph'),
    [actions],
  );

  const handlePan = useCallback(
    (dx: number, dz: number) => viewportRef.current?.pan(dx, dz),
    [],
  );

  const handleZoom = useCallback(
    (delta: number) => viewportRef.current?.zoom(delta),
    [],
  );

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-surface text-ink">
      <a
        href="#content"
        className="sr-only z-50 focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:border focus:border-accent focus:bg-surface-elevated focus:px-3 focus:py-2 focus:text-xs focus:text-ink"
      >
        Skip to explorer
      </a>

      <TopBar
        activeDrawer={state.activeDrawer}
        onToggleDrawer={actions.openDrawer}
        onOpenFeaturedVerse={handleOpenFeaturedVerse}
        audioPlaying={audioPlaying}
      />

      <main id="content" className="relative flex-1 overflow-hidden">
        {/* The 3D explorer is the page's primary content; the visible drawings
            and labels below carry the accessible names for the canvas. */}
        <h1 className="sr-only">Ainthinai Sangam Literary Explorer</h1>
        <ErrorBoundary region="3D explorer">
          {state.viewMode === 'table' ? (
            <Suspense fallback={<ViewportSkeleton />}>
              <ArchiveTableView
                selectedNodeId={state.selectedNodeId}
                onSelectNode={actions.selectNode}
              />
            </Suspense>
          ) : (
            <Suspense fallback={<ViewportSkeleton />}>
              <Viewport3D
                ref={viewportRef}
                mode={state.viewMode}
                era={state.era}
                lens={state.lens}
                activeThinai={state.activeThinai}
                timeOverride={state.timeOverride}
                selectedNodeId={state.selectedNodeId}
                highlightedPathIds={state.highlightedPathIds}
                pendingFocusId={state.pendingFocusId}
                onFocusConsumed={actions.consumePendingFocus}
                onSelectNode={actions.selectNode}
              />
            </Suspense>
          )}
        </ErrorBoundary>

        <ErrorBoundary region="Scholarly drawer">
          <Suspense fallback={null}>
            {state.activeDrawer === 'search' && (
              <SearchDrawer
                onClose={handleCloseDrawer}
                onSelectNode={actions.selectNode}
              />
            )}
            {state.activeDrawer === 'linter' && lintReport && (
              <LinterDrawer
                report={lintReport}
                onClose={handleCloseDrawer}
                onSelectPoem={handleSelectLinterPoem}
              />
            )}
            {state.activeDrawer === 'analytics' && (
              <AnalyticsDrawer
                onClose={handleCloseDrawer}
                onSelectNode={actions.selectNode}
                onHighlightPath={actions.setHighlightedPath}
                onSwitchToGraph={handleSwitchToGraph}
              />
            )}
            {state.activeDrawer === 'audio' && (
              <AudioDrawer
                activeThinai={state.activeThinai}
                playing={audioPlaying}
                volume={audioVolume}
                droneEnabled={droneEnabled}
                plucksEnabled={plucksEnabled}
                onTogglePlay={() => void handleToggleAudio()}
                onChangeVolume={handleChangeVolume}
                onChangeLayers={handleChangeAudioLayers}
                onSelectThinai={actions.setThinai}
                onPluckSwara={handlePluckSwara}
                onClose={handleCloseDrawer}
              />
            )}
            {state.activeDrawer === 'settings' && (
              <SettingsDrawer onClose={handleCloseDrawer} />
            )}

            {/* One modal surface at a time: the folio yields to a scholarly panel. */}
            {state.activeDrawer === 'none' && lintReport && (
              <VerseDrawer
                selectedNodeId={state.selectedNodeId}
                onClose={actions.clearSelection}
                onSelectNode={actions.selectNode}
                onFocusInView={actions.focusInView}
                onChangeLens={actions.setLens}
                lintByPoem={lintReport.byPoem}
              />
            )}
          </Suspense>
        </ErrorBoundary>

        <BottomDock
          explorer={state}
          actions={actions}
          hasLeftDrawer={state.activeDrawer !== 'none'}
          hasRightDrawer={state.selectedNodeId !== null}
          onPan={handlePan}
          onZoom={handleZoom}
          onCyclePoem={handleCyclePoem}
          onResetView={handleResetView}
        />
      </main>
    </div>
  );
}
