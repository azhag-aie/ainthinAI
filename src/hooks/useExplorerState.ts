'use client';

import { useEffect, useMemo, useReducer, useRef } from 'react';
import { KARU_MAP, KNOWLEDGE_GRAPH, PLACE_MAP, POEM_MAP } from '../data/corpus';
import type {
  DrawerMode,
  EraMode,
  GraphLens,
  SirupoluthuId,
  ThinaiId,
  ViewMode,
} from '../data/types';
import {
  parseUrlState,
  serializeUrlState,
  type UrlExplorerState,
} from '../engine/urlState';

export interface ExplorerState {
  viewMode: ViewMode;
  selectedNodeId: string | null;
  era: EraMode;
  lens: GraphLens;
  timeOverride: SirupoluthuId | 'auto';
  activeThinai: ThinaiId;
  activeDrawer: DrawerMode;
  dockCollapsed: boolean;
  highlightedPathIds: string[];
  /** Node to frame once a view switch has mounted its scene. */
  pendingFocusId: string | null;
}

export interface ExplorerActions {
  selectNode: (nodeId: string) => void;
  clearSelection: () => void;
  setView: (view: ViewMode) => void;
  focusInView: (view: ViewMode, nodeId: string | null) => void;
  setEra: (era: EraMode) => void;
  setLens: (lens: GraphLens) => void;
  setTime: (time: SirupoluthuId | 'auto') => void;
  setThinai: (thinai: ThinaiId) => void;
  openDrawer: (drawer: DrawerMode) => void;
  toggleDock: () => void;
  setHighlightedPath: (ids: string[]) => void;
  consumePendingFocus: () => void;
  resetView: () => void;
}

type ExplorerAction =
  | { type: 'selectNode'; nodeId: string }
  | { type: 'clearSelection' }
  | { type: 'setView'; view: ViewMode }
  | { type: 'focusInView'; view: ViewMode; nodeId: string | null }
  | { type: 'setEra'; era: EraMode }
  | { type: 'setLens'; lens: GraphLens }
  | { type: 'setTime'; time: SirupoluthuId | 'auto' }
  | { type: 'setThinai'; thinai: ThinaiId }
  | { type: 'openDrawer'; drawer: DrawerMode }
  | { type: 'toggleDock' }
  | { type: 'setHighlightedPath'; ids: string[] }
  | { type: 'consumePendingFocus' }
  | { type: 'resetView' }
  | { type: 'restore'; url: UrlExplorerState };

export function resolveThinaiForNode(nodeId: string | null): ThinaiId | null {
  if (!nodeId) return null;
  if (POEM_MAP[nodeId]) return POEM_MAP[nodeId].thinai;
  if (PLACE_MAP[nodeId]) return PLACE_MAP[nodeId].thinai;
  if (KARU_MAP[nodeId]) return KARU_MAP[nodeId].canonicalThinai;
  if (nodeId.startsWith('thinai-')) {
    return nodeId.replace('thinai-', '') as ThinaiId;
  }
  return null;
}

export function resolveNodeId(raw: string | null): string | null {
  // Reject prototype-inherited keys and unknown deep links instead of leaving a dead selection.
  return raw && Object.hasOwn(KNOWLEDGE_GRAPH.nodeMap, raw) ? raw : null;
}

interface InternalExplorerStore {
  hydrated: boolean;
  state: ExplorerState;
}

function createInitialStore(): InternalExplorerStore {
  const url = parseUrlState('');
  const node = resolveNodeId(url.node);
  return {
    hydrated: false,
    state: {
      viewMode: url.view,
      selectedNodeId: node,
      era: url.era,
      lens: url.lens,
      timeOverride: url.time,
      activeThinai: resolveThinaiForNode(node) ?? 'kurinji',
      activeDrawer: url.panel,
      dockCollapsed: false,
      highlightedPathIds: [],
      pendingFocusId: null,
    },
  };
}

function reducer(
  store: InternalExplorerStore,
  action: ExplorerAction,
): InternalExplorerStore {
  const { state } = store;
  switch (action.type) {
    case 'selectNode': {
      if (!KNOWLEDGE_GRAPH.nodeMap[action.nodeId]) return store;
      const thinai = resolveThinaiForNode(action.nodeId);
      return {
        ...store,
        state: {
          ...state,
          selectedNodeId: action.nodeId,
          activeThinai: thinai ?? state.activeThinai,
          pendingFocusId: null,
          // A node folio and a scholarly panel never stack as two modals.
          activeDrawer: 'none',
        },
      };
    }
    case 'clearSelection':
      return { ...store, state: { ...state, selectedNodeId: null } };
    case 'setView':
      return {
        ...store,
        state: {
          ...state,
          viewMode: action.view,
          highlightedPathIds:
            action.view === 'graph' ? state.highlightedPathIds : [],
        },
      };
    case 'focusInView':
      return {
        ...store,
        state: {
          ...state,
          viewMode: action.view,
          pendingFocusId: action.nodeId,
          highlightedPathIds:
            action.view === 'graph' ? state.highlightedPathIds : [],
        },
      };
    case 'setEra':
      return { ...store, state: { ...state, era: action.era } };
    case 'setLens':
      return { ...store, state: { ...state, lens: action.lens } };
    case 'setTime':
      return { ...store, state: { ...state, timeOverride: action.time } };
    case 'setThinai':
      return { ...store, state: { ...state, activeThinai: action.thinai } };
    case 'openDrawer':
      return {
        ...store,
        state: {
          ...state,
          activeDrawer: action.drawer,
          // Only one scholarly panel at a time keeps mobile sheets usable.
          pendingFocusId: null,
        },
      };
    case 'toggleDock':
      return {
        ...store,
        state: { ...state, dockCollapsed: !state.dockCollapsed },
      };
    case 'setHighlightedPath':
      return {
        ...store,
        state: { ...state, highlightedPathIds: action.ids },
      };
    case 'consumePendingFocus':
      return state.pendingFocusId === null
        ? store
        : { ...store, state: { ...state, pendingFocusId: null } };
    case 'resetView':
      return {
        ...store,
        state: {
          ...state,
          timeOverride: 'auto',
          highlightedPathIds: [],
          pendingFocusId: null,
        },
      };
    case 'restore': {
      const node = resolveNodeId(action.url.node);
      return {
        hydrated: true,
        state: {
          ...state,
          viewMode: action.url.view,
          selectedNodeId: node,
          era: action.url.era,
          lens: action.url.lens,
          timeOverride: action.url.time,
          activeDrawer: action.url.panel,
          activeThinai: resolveThinaiForNode(node) ?? state.activeThinai,
          pendingFocusId: null,
          highlightedPathIds: [],
        },
      };
    }
    default:
      return store;
  }
}

/**
 * Single reducer-backed store for explorer navigation state, kept in sync with
 * the URL so every view is deep-linkable, shareable, and Back-button friendly.
 */
export function useExplorerState(): {
  state: ExplorerState;
  actions: ExplorerActions;
} {
  const [store, dispatch] = useReducer(reducer, undefined, createInitialStore);
  const { state, hydrated } = store;
  const hasSyncedUrl = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    dispatch({ type: 'restore', url: parseUrlState(window.location.search) });
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    const query = serializeUrlState({
      view: state.viewMode,
      node: state.selectedNodeId,
      era: state.era,
      lens: state.lens,
      time: state.timeOverride,
      panel: state.activeDrawer,
    });
    const next = `${window.location.pathname}${query}`;
    const current = `${window.location.pathname}${window.location.search}`;
    if (current === next) return;
    // The first sync normalizes an incoming deep link in place; later changes
    // become real history entries so Back walks the user's own trail.
    if (hasSyncedUrl.current) {
      window.history.pushState(null, '', next);
    } else {
      window.history.replaceState(null, '', next);
    }
    hasSyncedUrl.current = true;
  }, [
    hydrated,
    state.viewMode,
    state.selectedNodeId,
    state.era,
    state.lens,
    state.timeOverride,
    state.activeDrawer,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      dispatch({ type: 'restore', url: parseUrlState(window.location.search) });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const actions = useMemo<ExplorerActions>(
    () => ({
      selectNode: (nodeId) => dispatch({ type: 'selectNode', nodeId }),
      clearSelection: () => dispatch({ type: 'clearSelection' }),
      setView: (view) => dispatch({ type: 'setView', view }),
      focusInView: (view, nodeId) =>
        dispatch({ type: 'focusInView', view, nodeId }),
      setEra: (era) => dispatch({ type: 'setEra', era }),
      setLens: (lens) => dispatch({ type: 'setLens', lens }),
      setTime: (time) => dispatch({ type: 'setTime', time }),
      setThinai: (thinai) => dispatch({ type: 'setThinai', thinai }),
      openDrawer: (drawer) => dispatch({ type: 'openDrawer', drawer }),
      toggleDock: () => dispatch({ type: 'toggleDock' }),
      setHighlightedPath: (ids) =>
        dispatch({ type: 'setHighlightedPath', ids }),
      consumePendingFocus: () => dispatch({ type: 'consumePendingFocus' }),
      resetView: () => dispatch({ type: 'resetView' }),
    }),
    [],
  );

  return { state, actions };
}
