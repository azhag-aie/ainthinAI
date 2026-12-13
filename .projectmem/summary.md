# projectmem - ainthinAI

_Last updated: 2026-12-12_

## Project purpose
An interactive 3D spatial-semantic explorer of classical Tamil Sangam poetry, Ancient Tamilakam terrain, and Tolkāppiyam poetics.

## Recent issues
- No issues logged yet.

## Decisions
- Refactor: refactor: migrate project structure to Next.js and update configurations [app/globals.css]
- Applied pure-speed optimizations (lazy drawer/table code splitting, single-pass search with counts, single-pass lazy-era terrain math, cached BFS adjacency, zero-reflow Viewport3D label projection) without changing behavior or UI contracts. [src/App.tsx:1]

## Notes
- Initial commit
- feat: initialize 3D Sangam literary atlas and knowledge graph application
- feat: add GitHub Actions workflows, security policy, error boundary, and 3D viewport components
- feat: add GitHub Actions workflows for CI/CD deployment and security auditing
- feat: add GitHub Actions workflows for CI/CD, CodeQL analysis, and security audits

## Key files
- `.github/workflows/deploy-pages.yml`
- `index.html`
- `src/App.tsx`
- `src/engine/urlState.ts`
- `src/components/three/Viewport3D.tsx`
- `vite.config.ts`
- `src/components/AudioDrawer.tsx`
- `src/components/BottomDock.tsx`
- `src/components/TopBar.tsx`
- `src/data/types.ts`
- `src/engine/engines.test.ts`
- `src/components/AnalyticsDrawer.tsx`
- `src/components/verse/PoemFolio.tsx`
- `src/hooks/useExplorerState.ts`
- `src/components/ui/Drawer.tsx`
- `src/components/three/terrainBuilder.ts`
- `src/components/ArchiveTableView.tsx`
- `src/components/ErrorBoundary.tsx`
- `src/components/SearchDrawer.tsx`
- `src/components/LinterDrawer.tsx`

## Open questions
- None logged yet.
