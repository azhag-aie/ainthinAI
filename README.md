<img src="public/logo.svg" alt="AInthinAI Logo" width="180" />

# Ainthinai

An interactive 3D spatial-semantic explorer of classical Tamil Sangam poetry, Ancient Tamilakam geography, and Tolkāppiyam poetics.

> **Ainthinai** (ஐந்திணை) — the five classical landscape-emotions of Tamil poetry: Kuriñci, Mullai, Marutam, Neytal and Pālai.

## What you can do

- **3D Map** — explore a procedurally modelled relief of Ancient Tamilakam with verified Sangam sites, rivers and polity spheres. Toggle between the Early Sangam and Modern paleocoastlines to see how the shoreline moved at Korkai and Pūmpukār.
- **3D Graph** — walk the knowledge graph connecting poems, landscapes, places, motifs, poets and patrons. Swap lenses (Literal, Uḷḷuṟai, Iṟaicchi, Resonance) to change which relationships are emphasised.
- **Archive Table** — a keyboard- and screen-reader-accessible catalog of every flagship verse and gazetteer site, with filtering and search.
- **Poetic Linter** — inspect Tolkāppiyam rule diagnostics and mutate a sandbox poem to see which classical constraints fire.
- **Bilingual Search** — Tamil-script-safe tokenization with ISO-15919 diacritic folding (`kuṟiñci` → `kurinci`).
- **Paṇ Soundscape** — procedurally synthesized Just-Intonation yāḻ scales for each landscape, muted by default.

Every view is deep-linkable: the URL encodes view, selected node, era, lens, time of day and the open panel, and the Back button walks your trail.

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Three.js · lucide-react

No backend and no API keys are required; all data and geometry are generated client-side.

## Getting started

Prerequisites: Node.js 20+ (or Bun).

```bash
bun install      # or: npm install
bun run dev      # http://localhost:3000
```

## Scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the Vite dev server on port 3000 |
| `bun run build` | Production build into `dist/` |
| `bun run preview` | Serve the production build |
| `bun run lint` | Type-check with `tsc --noEmit` |
| `bun run test` | Run the engine unit tests |
| `bun run clean` | Remove `dist/` |

## Project structure

```
src/
  App.tsx                  app shell, layout, global shortcuts
  components/
    three/                 WebGL viewport, terrain & graph builders
    ui/                    design-system primitives (Drawer, SegmentedControl, …)
    verse/                 folio body for a poem
  data/                    corpus, gazetteer, Tolkāppiyam matrix, types
  engine/                  search, linter, graph analytics, terrain math, audio
  hooks/                   explorer state (URL-synced) and media query
  index.css                design tokens, motion tokens, base styles
```

## Accessibility

- Semantic landmarks, a skip link, and a single accessible modal drawer with focus trapping and restoration.
- Non-color glyph encoding for every landscape (shape + label, not color alone).
- Respects `prefers-reduced-motion`; the 3D canvas always has a 2D archive/table fallback.
- Audio is muted by default and only starts from a user gesture.

## Data & provenance

The seed corpus uses public-domain Sangam Tamil text with openly licensed English renderings (CC BY 4.0 where noted per poem). The gazetteer records verified coordinates and an explicit certainty assessment for every site. Edges in the knowledge graph are only emitted for relationships that are textually attested; the linter enforces this provenance gate.
