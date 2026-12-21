# README plan

The design of the new README. Facts come from [README_FACTS.md](README_FACTS.md).
Fixes come from [README_AUDIT.md](README_AUDIT.md).

## 1. Three readers, three paths

| Reader                        | Arrives wanting                         | Path through the README                                                                                    | Leaves with                              |
| ----------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| **First-time visitor** (30 s) | "What is this, and is it any good?"     | Hero banner → tagline → metric wall → demo loop → gallery                                                  | Six labs, zero dependencies, 324 tests   |
| **Five-minute user**          | "Can I run it and find my way around?"  | Quick start (three commands) → Usage (keys, labs, themes) → Configuration reference                        | A running site and the shortcuts         |
| **Deep developer** (an hour)  | "How does it work, and can I trust it?" | Architecture → Engine deep dives (math, diagrams, tests, source) → Performance → Quality → ADRs → Codebase | The design, the proofs and where to edit |

The quick links under the hero give each reader a door: **Demo · Quick start ·
Architecture · Engines · Proof**.

## 2. Above the fold (first 1,000 px at 1280 px wide)

1. Animated hero banner: `<picture>` with light and dark SVGs, text as paths.
   The playhead and orbits move. With animation off, every element is visible.
2. One-line tagline in `<h3>`: _A design engineering portfolio whose every
   lab runs on an engine written from scratch._
3. Subtitle: SvelteKit 2 · Svelte 5 runes · WebGL2 · Web Audio · Web Workers ·
   CRDT · zero runtime dependencies.
4. One row of true badges. The CI badge points at the real workflow. The rest
   are static shields whose values are in FACTS.
5. A metric wall (one SVG, light and dark, 4 × 2 cards), with alt text that
   lists every value.
6. Quick links.

## 3. Visual identity

Every colour comes from `src/lib/styles/tokens.css`, or from `rotateHue()` in
`src/lib/engine/color.ts` applied to the accent at angles the scenes use.

| Role           | Light     | Dark      | Source                                  |
| -------------- | --------- | --------- | --------------------------------------- |
| Background     | `#ffffff` | `#0b0b0c` | `--bg`                                  |
| Raised         | `#f5f5f6` | `#141416` | `--bg-raised`                           |
| Ink            | `#0b0b0c` | `#f3f3f4` | `--fg`                                  |
| Secondary ink  | `#4b4c52` | `#a6a7ad` | `--fg-2`                                |
| Tertiary ink   | `#6e6f76` | `#86878e` | `--fg-3`                                |
| Hairline       | `#e4e4e7` | `#232326` | `--line`                                |
| Control line   | `#8b8c93` | `#6a6b72` | `--line-control`                        |
| Accent         | `#2450e6` | `#7b96ff` | `--accent`                              |
| Danger         | `#c4271d` | `#ff6b5e` | `--danger`                              |
| Violet (+38°)  | `#832acd` | `#bb80e7` | `rotateHue(accent, 38)`, fluid palette  |
| Azure (−34°)   | `#0070cf` | `#00aaf2` | `rotateHue(accent, -34)`, orbit low hue |
| Teal (−86°)    | `#008969` | `#00bcab` | `rotateHue(accent, -86)`, fluid palette |
| Magenta (+74°) | `#b0008e` | `#e172b4` | `rotateHue(accent, 74)`, fluid palette  |

**Diagram palette.** GitHub renders Mermaid with its `default` theme in light
mode and `dark` in dark mode. No text grey reaches 4.5:1 on both `#ffffff` and
`#0d1117`. So diagrams set only self-contained surfaces: a node fill with its
own text colour, which reads the same on either page. Page-level text (titles,
axis labels, edge labels) stays with GitHub's theme, which adapts.

| `classDef` | Fill      | Stroke    | Text      | Text contrast | Use                        |
| ---------- | --------- | --------- | --------- | ------------- | -------------------------- |
| `accent`   | `#2450e6` | `#7b96ff` | `#ffffff` | 6.2 : 1       | the subject of the diagram |
| `violet`   | `#832acd` | `#bb80e7` | `#ffffff` | 6.6 : 1       | GPU work                   |
| `azure`    | `#0070cf` | `#00aaf2` | `#ffffff` | 5.0 : 1       | platform APIs, I/O         |
| `danger`   | `#c4271d` | `#ff6b5e` | `#ffffff` | 5.8 : 1       | failure paths              |
| `soft`     | `#5b5c63` | `#8b8c93` | `#ffffff` | 6.7 : 1       | ordinary steps             |
| `ink`      | `#2b2c31` | `#8b8c93` | `#f3f3f4` | 12.6 : 1      | storage, outputs           |

After review round 1, `soft` and `ink` moved to mid-tones (`#5b5c63`, `#2b2c31`) with an `#8b8c93` stroke. The old `#f5f5f6` glared on GitHub dark, and `#141416` vanished into `#0d1117` (1.03 : 1). The stroke now outlines both on either background (3.4 : 1 on white, 5.7 : 1 on `#0d1117`).

Lines and arrows use `#8b8c93`, which is 3.4 : 1 on white and 5.7 : 1 on
`#0d1117` (WCAG 1.4.11 needs 3 : 1). Every diagram of one type opens with the
same `init`. Charts use the rotated hues as their series palette.

## 4. Section symbols and navigation

- Chapters are numbered `01`–`22` with a middle dot: `## 07 · Architecture`.
  GitHub's slugger turns that into `#07--architecture`. Engine deep dives are
  `### 8.1 · Surface`. Numbers make the order visible and the anchors stable.
- A 24 px stroke icon set (uniform 1.75 px stroke, `#5b7cfa`, 3.7 : 1 on white
  and 5.1 : 1 on `#0d1117`) marks each chapter in the contents table. Icons are
  kept out of headings, because GitHub wraps images in links there.
- Each chapter starts with a one-sentence lead in italics and ends with
  `↑ Back to top`. A light/dark divider SVG separates the hero, the contents
  and the end matter.
- Long material (installation details, full parameter tables, FAQ, the sheet
  source) sits in `<details>`.

## 5. Contents and what each chapter carries

| #   | Chapter                 | Diagrams (type)                                                                                             | Tables                                     | Images / math                             |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------- |
| —   | Hero                    | —                                                                                                           | metric wall                                | banner, metric SVG, badges                |
| —   | Demo                    | —                                                                                                           | —                                          | animated WebP                             |
| 01  | At a glance             | mindmap                                                                                                     | one line per lab                           | —                                         |
| 02  | Why                     | —                                                                                                           | claim → proof                              | —                                         |
| 03  | Gallery                 | —                                                                                                           | 2-column, light + dark                     | 12 lab images, 16 page images, 3 overlays |
| 04  | Quick start             | —                                                                                                           | —                                          | —                                         |
| 05  | Installation            | —                                                                                                           | requirements                               | —                                         |
| 06  | Usage                   | — (journey removed after review round 1: its scores were invented)                                          | shortcuts                                  | `<kbd>`                                   |
| 07  | Architecture            | block (layers), architecture (execution contexts, two junctions), flowchart (build), sequence (first frame) | —                                          | fallbacks for beta types                  |
| 08  | Engines                 | per engine, below                                                                                           | constants                                  | LaTeX per engine                          |
| 8.1 | Surface                 | state                                                                                                       | observers                                  | —                                         |
| 8.2 | GL toolkit              | class                                                                                                       | —                                          | —                                         |
| 8.3 | Holo Cascade            | flowchart (passes), state (quality ladder)                                                                  | grids and formats                          | Navier–Stokes, Poisson, Jacobi            |
| 8.4 | Flicker Field           | quadrant (presets), flowchart (frame)                                                                       | presets                                    | Gray–Scott, stencil matrix                |
| 8.5 | Sonic Orbit             | flowchart (audio graph), sequence (two clocks), gantt (look-ahead), state (particles)                       | rhythms                                    | Euclid closed form, FM                    |
| 8.6 | Glyph Suite             | sequence (worker protocol)                                                                                  | —                                          | stream function                           |
| 8.7 | Sense Grid              | sequence (convergence), class (CRDT), packet (HLC)                                                          | link conditions                            | HLC rules, LWW merge                      |
| 8.8 | Quantum Docs            | flowchart (pipeline), flowchart (sheet graph), state (cell)                                                 | binding powers                             | sheet formulas                            |
| 09  | Data model and formats  | ER                                                                                                          | formats                                    | code samples                              |
| 10  | Reference               | —                                                                                                           | keys, scripts, lab parameters, site config | —                                         |
| 11  | Performance             | xychart (lab bytes), sankey as committed SVG (JS bytes), gantt (CI steps)                                   | budgets                                    | —                                         |
| 12  | Quality and correctness | flowchart (test layers), pie (browser tests), requirement (ADR → tests)                                     | decision → test                            | —                                         |
| 13  | Accessibility           | —                                                                                                           | contrast, keyboard                         | —                                         |
| 14  | Design decisions        | —                                                                                                           | ADR summary                                | —                                         |
| 15  | Lineage                 | — (three timelines replaced by a table after round 4; they restated the footnotes)                          | year · work · what the code takes          | footnotes                                 |
| 16  | Codebase                | — (engine pie removed after round 1: it repeated the 08 table)                                              | cloc by language and module                | annotated tree                            |
| 17  | Development             | flowchart (add a lab); the deploy flowchart was cut after round 5 (it restated its lead)                    | scripts                                    | —                                         |
| 18  | History                 | timeline (milestones), xychart (commits per month)                                                          | —                                          | —                                         |
| 19  | Roadmap                 | —                                                                                                           | task list                                  | —                                         |
| 20  | FAQ and troubleshooting | —                                                                                                           | —                                          | `<details>`                               |
| 21  | Glossary                | —                                                                                                           | terms                                      | —                                         |
| 22  | The Mk series           | —                                                                                                           | three cards                                | —                                         |
| —   | License, credits        | —                                                                                                           | —                                          | footer                                    |

Types left out, and why: `gitGraph` (the history is one linear branch with
messages of `-`, so a graph would show nothing), `kanban` (the roadmap is a
task list, which GitHub renders natively), `radar` (no set of facts shares one
scale), `journey` (its satisfaction scores would be invented, so it was
removed after review round 1).

Final count: 31 Mermaid blocks in 15 types (flowchart 8, sequence 4, state 4,
class 2, gantt 2, xychart-beta 2, and one each of timeline, mindmap,
block-beta, architecture-beta, ER, quadrant, packet-beta, pie and
requirement), plus the sankey as a committed light/dark SVG pair.

## 6. The Mk series block (same in all three repos)

```text
## The Mk series
<lead line>
<table> 3 cells: Mk.0N · Name (link) / one line from that repo's README / "You are here" on the current one
```

One-liners: Mk.01 is from this README's tagline. Mk.02 and Mk.03 are quoted
from their READMEs (FACTS §15).

## 7. Assets

| File (under `docs/media/`)    | Size               | Notes                                                         |
| ----------------------------- | ------------------ | ------------------------------------------------------------- |
| `hero-{light,dark}.svg`       | 1280 × 440         | text as paths (Inter 700, IBM Plex Mono 400), static-complete |
| `metrics-{light,dark}.svg`    | 1280 × 360         | eight metrics from FACTS, text as paths                       |
| `divider-{light,dark}.svg`    | 1280 × 24          | E(5,16) rhythm strip                                          |
| `icons/*.svg`                 | 24 × 24            | 22 chapter icons, 1.75 px stroke                              |
| `demo.webp`                   | 960 wide, animated | recorded from the production build                            |
| `pages/*-{light,dark}.webp`   | 1400 wide          | every major page, palette, grid overlay, HUD                  |
| `social-preview.png`          | 1280 × 640, ≤ 1 MB | upload in repository settings                                 |
| `diagrams/*-{light,dark}.svg` | —                  | Mermaid fallbacks for beta / unverified types                 |
| `tools/`                      | —                  | the generators, so every asset can be rebuilt                 |
