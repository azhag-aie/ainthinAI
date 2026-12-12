# AGENTS.md

## Identity
Ainthinai (ஐந்திணை) · client-only React SPA · interactive 3D Sangam literary atlas + knowledge graph · no backend, no DB, no API keys.
Stack: Next.js `^16.5.1` (App Router, `output: 'export'`) · React `^19.0.1` · TypeScript `^7.0.2` · Tailwind CSS v4 `^4.3.3` · Three.js `^0.187.0` · lucide-react `^0.546.0` · Web Audio API · `node:test`.
Runtime: browser (WebGL2 for 3D views) · Node 20+ for tooling · Bun (`bun.lock`) or npm.

## Commands
| Task | Command |
|---|---|
| install | `bun install` or `npm install` |
| dev | `npm run dev` -> http://localhost:3000 (binds `0.0.0.0`) |
| build | `npm run build` -> `out/` (static export) |
| preview | `npm run start` (or serve `out/`) |
| test | `npm test` (`tsx --test src/engine/engines.test.ts src/i18n/i18n.test.ts src/theme/theme.test.ts`) |
| typecheck | `npm run lint` (`tsc --noEmit`) |
| clean | `npm run clean` (removes `.next/` and `out/`) |

## Repo map (high-signal)
| Path | Responsibility |
|---|---|
| `app/layout.tsx` | Next.js RootLayout; metadata, Google Fonts, `theme-init.js`, `<Providers>` |
| `app/page.tsx` | Static entry route rendering client `App` |
| `app/globals.css` | Tailwind import, `@theme` design tokens, base styles |
| `next.config.ts` | Static export (`output: 'export'`), `NEXT_PUBLIC_BASE_PATH` |
| `src/App.tsx` | Client shell, lazy 3D viewport + Suspense, audio state, global shortcuts |
| `src/hooks/useExplorerState.ts` | Reducer store; URL + history sync; `ExplorerState`/`ExplorerActions` |
| `src/data/types.ts` | All domain, graph and lint types |
| `src/data/corpus.ts` | Catalogs, 18 flagship poems, `buildKnowledgeGraph()`, `*_MAP` indexes |
| `src/data/gazetteer.ts` | 12 verified place records + polity spheres |
| `src/data/tolkappiyamMatrix.ts` | 5-Thinai matrix, 6 seasons / 6 times, 10 Purathinai, Paṇ scales, atmosphere |
| `src/engine/` | Pure logic: search, linter, graph analytics, terrain math, audio, URL state |
| `src/components/three/` | `Viewport3D`, terrain/graph builders, shared `sceneTheme.ts` palette |
| `src/components/ui/` | Primitives: `Drawer`, `SegmentedControl`, `IconButton`, `Select`, `EmptyState`, `EntityLinkList`, `Toast`, `cx` |
| `src/components/verse/PoemFolio.tsx` | Poem folio body |
| `src/components/*Drawer.tsx` | Scholarly panels (Search, Linter, Analytics, Audio) + `VerseDrawer` |
| `src/i18n/` | Locale provider, `en`/`ta` dictionaries, interpolation/plural helpers |
| `src/engine/engines.test.ts` | `node:test` suite |

## Invariants (never violate)
- **Client-only.** No server, DB, auth, cookies, or runtime network calls. Do not add API routes or `express`.
- **Static data.** Corpus lives in `src/data/*.ts`; no fetch/CMS. Adding content = code edit + rebuild.
- **Strict provenance.** `ATTESTED_AT` edges only from `PoemRecord.attestedPlaces`; never synthesize place links. Translation licenses must be open (linter gate).
- **Tolkāppiyam rules** live in `src/engine/poeticLinter.ts`. Deities forbidden in `ullurai.literalElements`; `uriporul` may not blend across Tiṇai without `nambiAkapporulOverride`; two physical lands never merge.
- **Navigation state** = single reducer in `src/hooks/useExplorerState.ts`. Do not add `useState` for view/node/era/lens/time/panel. URL is the shareable state; Back/Forward must keep working (`pushState` after first sync).
- **Modals** always use `src/components/ui/Drawer.tsx` (scrim, focus trap, `aria-modal`, scroll lock). One modal at a time: `selectNode` clears `activeDrawer`; folio renders only when `activeDrawer === 'none'`.
- **Styling** = Tailwind v4 + semantic tokens from `app/globals.css` `@theme` (`bg-surface`, `text-ink`, `border-line`, `bg-accent`, …). No new arbitrary hex. Reuse `ui/` primitives; do not fork button/tab styles.
- **3D**: one WebGL2 context. Build/dispose scene bundles on mode switch; dispose every geometry/material/texture. Render on demand via `requestRender`, never a permanent rAF loop. Keep the `Viewport3DHandle` contract (`pan`, `zoom`, `tilt`, `resetView`, `focusNode`).
- **Accessibility**: Tamil text needs `lang="ta"`; 44px touch targets on mobile; keep keyboard support and the 2D Archive Table fallback; audio stays muted until a user gesture.
- **i18n**: every user-facing string goes through `useI18n()` (`src/i18n`). Add the key to `locales/en.ts` first, translate in `locales/ta.ts` (missing keys fall back to English). Never hardcode English UI copy. Keep `English` / `தமிழ்` option labels in their own script.
- **Never commit secrets.** `.env*` is gitignored.

## Context routing
| Task / domain | Read |
|---|---|
| Architecture, data flow, state, rendering lifecycle | `docs/ai/architecture-and-flow.md` |
| Data models, module interfaces, URL params, lint rules | `docs/ai/api-and-schemas.md` |
| Env vars, pitfalls, change ripple effects | `docs/ai/gotchas-and-env.md` |
| Human-facing overview | `README.md` |
