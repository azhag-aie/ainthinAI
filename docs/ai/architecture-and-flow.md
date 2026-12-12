# Architecture & Flow

Client-only SPA. No server tier, auth, database, or external API at runtime. All corpus data and 3D geometry are generated in the browser from bundled TypeScript.

## Layer flow
```
app/layout.tsx (metadata, fonts, theme-init.js, Providers)
  -> app/page.tsx
     -> src/App.tsx:App ('use client')
        -> hooks/useExplorerState.ts:useExplorerState   [SSR-safe mount restore + URL/history]
        -> components/three/Viewport3D.tsx:Viewport3D    [lazy + Suspense + memo(forwardRef)]
             -> three/terrainBuilder.ts:buildTamilakamTerrainScene
             -> three/graphBuilder.ts:buildKnowledgeGraphScene
             -> engine/terrainMath.ts   [lat/lng <-> world, coasts, elevation]
        -> components/*Drawer.tsx                       [scholarly panels]
        -> components/verse/PoemFolio.tsx               [poem folio body]
           -> engine/* (pure) -> data/* (static)
```

## Render / interaction loop
```
mount Viewport3D
 -> create ONE WebGLRenderer, camera, OrbitControls, lights, fog
 -> applyModeScene(mode): build active bundle, dispose inactive bundle
 -> requestRender(): coalesced rAF, render only when dirty (no idle loop)
 -> pointer raycast on layer 1 -> onSelectNode(nodeId)
 -> App dispatch selectNode -> useExplorerState reducer
 -> effect serializes state -> history.pushState / replaceState
 -> Viewport3D effect: updateLens / highlightSelected / focusEntity (damped flight)
```

## Key abstractions
| Anchor | Signature | Purpose |
|---|---|---|
| `src/App.tsx:App` | `() => JSX.Element` (default) | App shell; owns audio + viewport refs |
| `src/hooks/useExplorerState.ts:useExplorerState` | `() => { state: ExplorerState; actions: ExplorerActions }` | Single nav store; URL sync + popstate restore |
| `src/hooks/useExplorerState.ts:resolveThinaiForNode` | `(nodeId: string \| null) => ThinaiId \| null` | Infers active landscape from selected entity |
| `src/components/three/Viewport3D.tsx:Viewport3D` | `memo(forwardRef<Viewport3DHandle, Viewport3DProps>)` | WebGL lifecycle, picking, camera control |
| `Viewport3DHandle` | `pan(dx,dz) · zoom(delta) · tilt(deltaRad) · resetView() · focusNode(id)` | Imperative camera API |
| `src/components/three/terrainBuilder.ts:buildTamilakamTerrainScene` | `(initialEra: EraMode, maxAnisotropy: number) => TerrainSceneBundle` | Relief mesh, ocean, rivers, polity discs, 12 landmarks |
| `src/components/three/graphBuilder.ts:buildKnowledgeGraphScene` | `() => GraphSceneBundle` | 6 InstancedMesh glyph families + LineSegments edges |
| `src/data/corpus.ts:buildKnowledgeGraph` | `() => KnowledgeGraphData` | Nodes/edges from static catalogs |
| `src/engine/poeticLinter.ts:lintCorpus` | `(poems: PoemRecord[]) => LintReport` | Tolkāppiyam + provenance audit |
| `src/engine/bilingualSearch.ts:searchCorpus` | `(query, filterType?, docs?) => SearchResult[]` | Tamil-safe scored search |
| `src/engine/graphAnalytics.ts:findShortestPath` | `(startId, targetId, graph?) => ShortestPathResult` | BFS over knowledge graph |
| `src/engine/urlState.ts:parseUrlState` | `(search: string) => UrlExplorerState` | Validate query string |
| `src/engine/urlState.ts:serializeUrlState` | `(state: UrlExplorerState) => string` | Emit non-default params only |
| `src/engine/panAudio.ts:PanSoundscapeEngine` | `start/stop/setThinai/setVolume/setLayers/pluckSwara/dispose` | Procedural Just-Intonation audio |

## State model
`ExplorerState` (reducer, `useExplorerState.ts`): `viewMode`, `selectedNodeId`, `era`, `lens`, `timeOverride`, `activeThinai`, `activeDrawer`, `dockCollapsed`, `highlightedPathIds`, `pendingFocusId`.

Rules:
- `selectNode` also sets `activeThinai` and clears `activeDrawer` + `pendingFocusId`.
- `focusInView(view, nodeId)` sets a view + deferred camera focus; `Viewport3D` consumes it after the mode scene mounts.
- First URL sync = `replaceState` (normalize deep link); later changes = `pushState`; `popstate` dispatches `restore`.
- URL params: `view · node · era · lens · time · panel` (defaults omitted). Invalid `node`/`panel` values are rejected.
- Audio state (`audioPlaying`, `audioVolume`, `droneEnabled`, `plucksEnabled`) is local to `App`; drawer-local UI state (query, filters, sandbox toggles, path endpoints) stays inside each drawer.

## Auth / security / privacy
- No authentication, authorization, roles, sessions, or tokens.
- No user data leaves the browser; only the URL encodes navigation state.
- Runtime network use: Google Fonts stylesheet in `index.html` only.
- Web Audio starts only from a user gesture; muted by default.
- No telemetry or persistence.
