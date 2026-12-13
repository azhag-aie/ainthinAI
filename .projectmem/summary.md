# projectmem - ainthinAI

_Last updated: 2026-12-13_

## Project purpose
An interactive 3D spatial-semantic explorer of classical Tamil Sangam poetry, Ancient Tamilakam terrain, and Tolkāppiyam poetics.

## Recent issues
- [DONE] #0001 GitHub Pages nextjs.yml ran actions/configure-pages@v5 with static_site_generator: next, generating CommonJS next.config.js incompatible with package.json type:module. [.github/workflows/nextjs.yml:56] (fixed)

## Decisions
- Refactor: refactor: migrate project structure to Next.js and update configurations [app/globals.css]
- Applied pure-speed optimizations (lazy drawer/table code splitting, single-pass search with counts, single-pass lazy-era terrain math, cached BFS adjacency, zero-reflow Viewport3D label projection) without changing behavior or UI contracts. [src/App.tsx:1]
- Refactor: refactor: migrate project structure to Next.js and update lockfile [bun.lock]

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
- `index.html`
- `src/components/three/Viewport3D.tsx`
- `src/App.tsx`
- `Next.js`
- `vite.config.ts`
- `package.json`
- `src/components/BottomDock.tsx`
- `src/components/TopBar.tsx`
- `src/components/VerseDrawer.tsx`
- `src/components/SearchDrawer.tsx`
- `src/components/ArchiveTableView.tsx`
- `src/engine/urlState.ts`
- `src/components/three/terrainBuilder.ts`
- `src/components/ui/SegmentedControl.tsx`
- `src/components/verse/PoemFolio.tsx`
- `src/components/LinterDrawer.tsx`
- `src/index.css`
- `README.md`
- `src/components/AnalyticsDrawer.tsx`

## Open questions
- None logged yet.
