# projectmem - ainthinAI

_Last updated: 2026-12-13_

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
- New feature: feat: initialize Next.js app structure, UI components, and 3D knowledge graph engine [app/layout.tsx]
- Merge: Merge branch 'main' of https://github.com/azhagu-swe/ainthinAI

## Key files
- `.github/workflows/deploy-pages.yml`
- `src/App.tsx`
- `index.html`
- `src/components/three/Viewport3D.tsx`
- `src/components/ArchiveTableView.tsx`
- `src/components/TopBar.tsx`
- `src/components/SearchDrawer.tsx`
- `src/components/BottomDock.tsx`
- `src/engine/urlState.ts`
- `src/components/VerseDrawer.tsx`
- `vite.config.ts`
- `src/engine/engines.test.ts`
- `src/index.css`
- `package.json`
- `src/components/LinterDrawer.tsx`
- `src/hooks/useExplorerState.ts`
- `src/components/three/terrainBuilder.ts`
- `src/components/ErrorBoundary.tsx`
- `src/components/ui/Drawer.tsx`
- `src/components/AudioDrawer.tsx`

## Open questions
- None logged yet.
