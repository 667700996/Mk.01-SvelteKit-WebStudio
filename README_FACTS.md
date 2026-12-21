# README facts

Every fact the README may use, with the evidence for it. This file contains
nothing that lacks evidence. Measured on 2026-12-21 on macOS (Apple M4), Node
22.18.0, npm 11.6.0.

## 1. Repository identity

| Fact             | Value                                                                                                                                                          | Evidence                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Owner / name     | `667700996/Mk.01-SvelteKit-WebStudio`                                                                                                                          | `gh repo view 667700996/Mk.01-SvelteKit-WebStudio` → owner.login 667700996 |
| Canonical URL    | <https://github.com/667700996/Mk.01-SvelteKit-WebStudio>                                                                                                       | same                                                                       |
| Visibility       | public                                                                                                                                                         | same (`visibility: PUBLIC`)                                                |
| Default branch   | `main`                                                                                                                                                         | same (`defaultBranchRef.name`)                                             |
| About / topics   | empty / none                                                                                                                                                   | same (`description: ""`, `repositoryTopics: null`)                         |
| Local `origin`   | `https://github.com/299-792-458/Mk.01-SvelteKit-WebStudio.git` (stale account name; the API resolves the repo under 667700996)                                 | `git remote -v`                                                            |
| CI workflow      | `.github/workflows/ci.yml`, workflow name `CI`, one job `verify`                                                                                               | file                                                                       |
| CI triggers      | push to `main`, every pull request; `concurrency` cancels superseded runs                                                                                      | `ci.yml`                                                                   |
| CI runner        | `ubuntu-24.04`, 15-minute timeout, Node 22 with npm cache                                                                                                      | `ci.yml`                                                                   |
| CI steps         | checkout → setup-node → `npm ci` → `npm run check` → `npm run lint` → `npm run test:unit` → `npx playwright install --with-deps chromium` → `npm run test:e2e` | `ci.yml`                                                                   |
| Latest CI status | success (run 50770573784, 3 m 40 s, 2026-12-21)                                                                                                                | `gh run list -R 667700996/Mk.01-SvelteKit-WebStudio`                       |
| CI step timings  | check 5 s · lint 5 s · unit 2 s · browser install 37 s · e2e (build + 228 tests) 2 m 27 s                                                                      | `gh run view 50770573784 --json jobs` (step start/end times)               |
| License          | MIT, "Copyright (c) 2025 Hwan"                                                                                                                                 | `LICENSE`                                                                  |
| Live deployment  | none verified. `siteConfig.url.origin` is `https://mk1.studio`, which did not answer an HTTP request                                                           | `src/lib/config/site.ts`; `curl -sI -m 8 https://mk1.studio` (no response) |

## 2. Identity of the project

- **Name:** MK.01 (`siteConfig.shortName`), full title "MK.01 — Creative
  Technologist & Product Engineer" (`src/lib/config/site.ts`).
- **One sentence:** A design engineering portfolio (case studies, six
  interactive labs, a journal) built with SvelteKit 2 and Svelte 5, in which
  every lab runs on an engine written for it, with no runtime npm dependencies.
  Evidence: `package.json` (no `dependencies` key), `src/lib/engine/`,
  `docs/adr/0001-no-runtime-dependencies.md`.
- **Problem it addresses:** a portfolio is judged by what it shows about its
  author, and "a WebGL fluid built on a library shows that the author can
  install it" (`docs/adr/0001-no-runtime-dependencies.md`).
- **Audience:** reviewers of design engineering work (recruiters, clients,
  engineers), and developers who want to read the engines. The site addresses
  "makers, freelancers, clients … collaborators" (`docs/vision.md`, historical).
- **Five strongest differentiators (all verified):**
  1. Zero runtime npm dependencies: `package.json` has only `devDependencies`
     (20 packages). The colophon reads this count from `package.json`
     (`src/routes/colophon/+page.server.ts`).
  2. Seven hand-written engines with 15 GLSL shader stages
     (`src/lib/engine/**`, counted below).
  3. Claims counted from source at build time: the colophon uses
     `import.meta.glob('/src/lib/engine/**/*.ts', { query: '?raw' })` to count
     lines, shaders and specs (`src/routes/colophon/+page.server.ts`).
  4. Proof against the production build on two devices: 228 Playwright tests
     (desktop + Pixel 7) including axe on all 27 routes in both themes,
     performance budgets and lab behaviour (`tests/`).
  5. One lifecycle for every live canvas (`src/lib/engine/surface.ts`,
     ADR 0002) with reduced motion honoured by freezing animated time.

## 3. Stack and versions

| Package                        | Range in `package.json` | Installed | Role                   |
| ------------------------------ | ----------------------- | --------- | ---------------------- |
| `@sveltejs/kit`                | ^2.5.0                  | 2.70.4    | framework              |
| `svelte`                       | ^5.45.0                 | 5.61.1    | UI, runes              |
| `vite`                         | ^7.1.10                 | 7.3.8     | build                  |
| `@sveltejs/vite-plugin-svelte` | ^6.2.4                  | 6.2.4     | build                  |
| `@sveltejs/adapter-auto`       | ^3.0.0                  | 3.3.1     | deployment adapter     |
| `mdsvex`                       | ^0.12.6                 | 0.12.6    | `.md` / `.mdx` journal |
| `typescript`                   | ^5.4.0                  | 5.9.3     | types (`strict: true`) |
| `svelte-check`                 | ^4.7.6                  | 4.7.6     | type checking          |
| `vitest`                       | ^3.2.7                  | 3.2.7     | unit tests             |
| `@playwright/test`             | ^1.40.0                 | 1.57.0    | browser tests          |
| `@axe-core/playwright`         | ^4.13.0                 | 4.13.0    | accessibility tests    |
| `eslint`                       | ^8.56.0                 | 8.57.1    | lint                   |
| `prettier`                     | ^3.1.1                  | 3.7.2     | formatting             |
| `@fontsource-variable/inter`   | ^5.3.0                  | 5.3.0     | self-hosted sans       |
| `@fontsource/ibm-plex-mono`    | ^5.3.0                  | 5.3.0     | self-hosted mono       |

Evidence: `package.json`; installed versions from
`node -p "require('./node_modules/<pkg>/package.json').version"`.

- **Runtime dependencies:** 0 (`package.json` has no `dependencies`).
  **Dev dependencies:** 20.
- **Minimum Node:** 22.18, because `svelte.config.ts` relies on Node's built-in
  TypeScript support (backup README "Getting started"; `svelte.config.ts`
  exists and `package.json` has no `engines` field). CI uses Node 22.
- **TypeScript:** `"strict": true` (`tsconfig.json`).

## 4. Commands

| Command                           | What it runs                                        | Verified                                       |
| --------------------------------- | --------------------------------------------------- | ---------------------------------------------- |
| `npm install`                     | install                                             | already installed (`node_modules`)             |
| `npm run dev`                     | `vite dev` (port 5173 by Vite default)              | not run (long-running)                         |
| `npm run build`                   | `vite build`; prerender crawl fails on broken links | run: `✔ done`                                  |
| `npm run preview`                 | `vite preview`                                      | run on :4173 for screenshots                   |
| `npm run check`                   | `svelte-kit sync && svelte-check`                   | run: 0 errors, 0 warnings                      |
| `npm run lint`                    | `prettier --check . && eslint --ext .ts,.svelte .`  | run: passes                                    |
| `npm run format`                  | `prettier --write .`                                | not run (writes files)                         |
| `npm run test:unit`               | `vitest run`                                        | run: 8 files, 96 passed                        |
| `npm run test:e2e`                | `playwright test` (builds, previews on :4173)       | run: 228 tests, 218 passed, 10 skipped, 54.7 s |
| `npm test`                        | unit then e2e                                       | equivalent to the two above                    |
| `npx playwright install chromium` | browser for the e2e suite                           | browser already present                        |

Evidence: `package.json` scripts, `playwright.config.ts`, command output.

## 5. Configuration, keys and parameters

**Environment variables:** none in app code. `process.env.CI` changes
Playwright behaviour only: `forbidOnly`, 1 retry, `github` reporter, no
server reuse (`playwright.config.ts`).

**Site configuration** (`src/lib/config/site.ts`): `name`, `shortName`,
`description`, `url.origin` (`https://mk1.studio`), `url.basePath` (`""`),
`keywords`, `social`, `contactEmail` (`studio@mk1.dev`), `language` (`en`),
`locale` (`en_US`).

**Keyboard** (`src/lib/components/layout/CommandPalette.svelte`,
`onGlobalKey`): ⌘K / Ctrl+K toggles the palette; `/` opens it; `G` toggles
the grid overlay; `P` toggles the performance HUD. Shortcuts are ignored while
typing or with modifiers, and held keys don't repeat (`event.repeat`). Escape
closes the mobile menu (`SiteHeader.svelte`). Quantum Docs numbers are
`role="slider"` with arrows, Page Up/Down (×10), Home and End. Shift gives
finer steps only while dragging; the key handler ignores it
(`QuantumDocs.svelte:110-127`).

**Theme:** Auto / Light / Dark, set from the footer switch or ⌘K, and applied
before first paint (`docs/design-system.md`, `ThemeSwitch.svelte`).

**Lab parameters** (defaults from each component, ranges from its `Range`):

| Lab           | Parameter                                        | Default                               | Range / options                                                                                          | Source                                     |
| ------------- | ------------------------------------------------ | ------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Holo Cascade  | Pressure iterations                              | 24                                    | 1–60, step 1                                                                                             | `HoloCascade.svelte`                       |
|               | Vorticity confinement                            | 28                                    | 0–60, step 1                                                                                             |                                            |
|               | Dissipation                                      | 0.90 /s                               | 0–4, step 0.05                                                                                           |                                            |
|               | Splat radius                                     | 0.22                                  | 0.05–0.8, step 0.01                                                                                      |                                            |
|               | Show velocity field                              | off                                   | toggle                                                                                                   |                                            |
| Flicker Field | Feed rate F                                      | 0.0367                                | 0.01–0.10, step 0.0005                                                                                   | `FlickerField.svelte`, `reaction/scene.ts` |
|               | Kill rate k                                      | 0.0649                                | 0.045–0.070, step 0.0005                                                                                 |                                            |
|               | Solver steps / frame                             | 14                                    | 1–32                                                                                                     |                                            |
|               | Brush radius                                     | 9 texels                              | 3–24                                                                                                     |                                            |
| Sonic Orbit   | Tempo                                            | 112 BPM                               | 70–160                                                                                                   | `SonicOrbit.svelte`                        |
|               | Density                                          | 0.45                                  | 0–1, step 0.05                                                                                           |                                            |
|               | Swing                                            | 8 %                                   | 0–30 %                                                                                                   |                                            |
|               | Mode                                             | Lydian                                | Lydian, Dorian, Aeolian, Pentatonic (UI labels: Lydian, Dorian, Aeolian, Penta); 7 scales in `theory.ts` | `SonicOrbit.svelte` `scaleOptions`         |
|               | Seed                                             | 0x2a                                  | "New seed" button                                                                                        |                                            |
| Glyph Suite   | Word                                             | `Mk.01`                               | free text, chips                                                                                         | `GlyphSuite.svelte`                        |
|               | Weight                                           | 720                                   | 100–900, step 10                                                                                         |                                            |
|               | Spring tension                                   | 34 /s²                                | 2–120                                                                                                    |                                            |
|               | Curl turbulence                                  | 0.35                                  | 0–1.5                                                                                                    |                                            |
|               | Velocity kept / s                                | 6 %                                   | 0.5–60 %                                                                                                 |                                            |
| Sense Grid    | Latency                                          | 450 ms                                | 0–2000 ms                                                                                                | `SenseGrid.svelte`                         |
|               | Packet loss                                      | 10 %                                  | 0–60 %                                                                                                   |                                            |
|               | Duplication                                      | 5 %                                   | 0–50 %                                                                                                   |                                            |
|               | Partition                                        | off                                   | toggle                                                                                                   |                                            |
| Quantum Docs  | `scripts`, `images`, `fonts`, `bandwidth`, `rtt` | 180 KB, 420 KB, 60 KB, 9 Mbps, 150 ms | 0–2000, 0–5000, 0–400, 0.5–100, 5–600                                                                    | `QuantumDocs.svelte` `inputs`              |

The UI offers four of the seven scales that `theory.ts` defines (lydian,
ionian, dorian, aeolian, phrygian, pentatonic, hirajoshi).

## 6. Features and engines

**Routes:** 27 public pages (`tests/routes.ts`) plus `rss.xml`,
`sitemap.xml`, `search.json` and a 404. Not prerendered: `/blog` and
`/contact` (`+page.server.ts` with `prerender = false`; `contact` uses a form
action).

**Site features:**

- ⌘K palette: a native `<dialog>` combobox over the static `search.json`
  index, which is fetched on first open. Matching runs in four tiers: whole
  substring, all words, acronym, then subsequence (`src/lib/utils/search.ts`,
  `src/routes/search.json/+server.ts`).
- Grid overlay (`G`), with measured column count, gutter and margin
  (`GridOverlay.svelte`).
- Performance HUD (`P`): FPS, LCP, CLS and more for the current visit
  (`PerfHud.svelte`, `src/lib/state/vitals.svelte.ts`).
- View Transitions on route change (`src/routes/+layout.svelte`,
  `document.startViewTransition`). Scroll-driven reveals use
  `animation-timeline: view()` (`src/lib/styles/base.css`).
- LivePlate: case-study heroes as working systems (Kinesis orbits, Aether
  signal, Mono/R tap tempo) (`src/lib/components/ui/LivePlate.svelte`).
- Contact form with server validation that returns a composed `mailto:`
  ("There is no mail service behind this site") (`src/routes/contact/`).
- SEO: JSON-LD (`WebSite`, `WebPage`, `Article`, `Organization`)
  (`src/lib/utils/seo.ts`), RSS and sitemap (`src/routes/*.xml`).

**Engines** (`src/lib/engine`, details in `docs/engines.md`):

| Engine       | Lab           | Technique (verified in code)                                                                                                                                                                            |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `surface.ts` | all canvases  | ResizeObserver, IntersectionObserver, visibility, theme and motion observers, one rAF, `dt` ≤ 1/20 s                                                                                                    |
| `gl/`        | GPU labs      | `createGL` probes, `createProgram` with uniform reflection, `annotateShaderLog`, targets with framebuffer status check, `createSwap`, `createPass` with a `gl_VertexID` triangle                        |
| `fluid/`     | Holo Cascade  | 9 passes: splat, curl, vorticity, divergence, damp (p ← 0.8 p), Jacobi × n, project, advect (×2), display; velocity RG16F, pressure R16F, dye RGBA16F; `QUALITY = [1, 0.7, 0.5, 0.35]`                  |
| `reaction/`  | Flicker Field | Gray–Scott, Du = 1, Dv = 0.5, Δt = 1, 9-point stencil 0.2 / 0.05 / −1; RG32F, or RG16F without full-float targets; reduced-motion budget 2400 steps                                                     |
| `audio/`     | Sonic Orbit   | `LOOKAHEAD = 0.12`, `TICK_MS = 25` (`setInterval`); compressor −18 dB 4:1; bus 0.8, send 0.45; convolver IR 3.2 s; analyser FFT 512; 16,384 particles, `MIN_PARTICLES = 1024`, `START_PARTICLES = 4096` |
| `glyph/`     | Glyph Suite   | worker + OffscreenCanvas, 9,000 particles (5,000 at ≤ 48 rem), Hilbert-rank pairing, ψ = sin(a + t)·cos(b − 0.7t) + 0.5·sin(c + 1.3t)                                                                   |
| `crdt/`      | Sense Grid    | HLC `(wall, counter, node)`, base-36 encoding `9:4:node`, LWW-Map, `Network` with latency / loss / duplicate / partitioned, 20 × 14 grid                                                                |
| `calc/`      | Quantum Docs  | tokenizer, Pratt parser with spans, `Sheet` with Kahn order and Tarjan SCC; error kinds syntax, reference, cycle, type, upstream                                                                        |
| `color.ts`   | all           | sRGB ↔ linear ↔ OKLab, `mixOklab`, `rotateHue`, `readTokens`                                                                                                                                            |
| `random.ts`  | all           | Mulberry32, FNV-1a, `pick`, `weighted`                                                                                                                                                                  |

**Palette use in scenes:** the reaction display builds its ramp with
`mixOklab` from tokens. Fluid and orbit rotate the accent in OKLCh
(`rotateHue`) to make companion hues. The fluid display mixes in RGB
(`scene.ts` lines 374–381, `DISPLAY` shader).

## 7. Architecture

- **Layers:** routes → lab registry and components → engines → shared core
  (`gl/`, `surface.ts`, `color.ts`, `random.ts`) → platform APIs. Engines import
  nothing from Svelte (`grep -rn "svelte" src/lib/engine` finds no imports).
- **Execution contexts:** main thread (UI, CRDT, calc, fluid and reaction
  drivers), GPU (fluid, reaction, orbit shaders), audio rendering thread
  (Web Audio graph, scheduled ahead), a module Web Worker (glyph, with
  `OffscreenCanvas`), and BroadcastChannel `mk01-sense-grid` across tabs.
- **Code splitting:** `src/lib/components/labs/registry.ts` maps a slug to
  `import()`. The glyph worker is emitted as
  `_app/immutable/workers/glyph.worker-*.js` (build output).
- **Content model:** `WorkProject` + `ProjectContent` (`src/modules/work`,
  `src/content/index.ts`), `LabExperiment` + `ExperimentContent`, posts with
  front matter, `SearchEntry` (`src/routes/search.json/+server.ts`).

## 8. Code statistics

Method: cloc 2.12 (`npx cloc` from a scratch install) over git-tracked files,
with tests separated by `--match-f='\.test\.ts$'`.

| Scope                           | Files | Blank | Comment | Code   |
| ------------------------------- | ----- | ----- | ------- | ------ |
| `src/` without tests            | 127   | 2,028 | 699     | 14,969 |
| … Svelte                        | 48    | 1,362 | 194     | 9,556  |
| … TypeScript                    | 61    | 527   | 463     | 4,414  |
| … CSS                           | 3     | 105   | 42      | 585    |
| `src/lib/engine` (no tests)     | 19    | 322   | 387     | 2,908  |
| Unit tests (`src/**/*.test.ts`) | 8     | 64    | 5       | 510    |
| Browser tests (`tests/`)        | 8     | 74    | 14      | 481    |
| Tracked files                   | 186   |       |         |        |

**Per engine module** (cloc code / comment), and the colophon's figure,
non-blank lines including comments:

| Module    | Files | Code  | Comment | Colophon (non-blank) | Shaders | Specs (`it(` blocks) |
| --------- | ----- | ----- | ------- | -------------------- | ------- | -------------------- |
| fluid     | 1     | 426   | 38      | 464                  | 9       | 0                    |
| reaction  | 1     | 256   | 27      | 283                  | 3       | 0                    |
| audio     | 3     | 515   | 77      | 592                  | 2       | 7                    |
| glyph     | 4     | 492   | 64      | 556                  | 0       | 2                    |
| crdt      | 4     | 204   | 59      | 263                  | 0       | 10                   |
| calc      | 2     | 545   | 43      | 588                  | 0       | 11                   |
| gl        | 1     | 275   | 37      | 312                  | 1       | 2                    |
| core      | 3     | 195   | 42      | 237                  | 0       | 10                   |
| **total** | 19    | 2,908 | 387     | **3,295**            | **15**  | 42                   |

The colophon counts with its own regex (`it(` blocks, one per parameterised
block). Vitest expands parameterised blocks and reports **96 tests in 8
files**: color 6, gl 2, search 4, random 4, calc 28, crdt 34, theory 13,
hilbert 5 (`npx vitest run`).

**Browser tests:** `npx playwright test --list` → 228 tests in 7 files:
a11y 108, smoke 58, interactions 30, labs 16, performance 6, seo 6,
contact 4. A full run gave 218 passed and 10 skipped in 54.7 s. The skips are
declared device-only cases (`test.skip(isMobile …)` in
`tests/interactions.test.ts` and the Sonic Orbit test in `tests/labs.test.ts`).

## 9. Bundle measurements

Method: production build, then Playwright records every `.js` request per
page, and each file is gzipped at level 9 (scratch script
`sizes.mjs`). Measured on 2026-12-21.

| Page                  | Files | Raw     | Gzip   | Beyond home (gzip) |
| --------------------- | ----- | ------- | ------ | ------------------ |
| `/`                   | 36    | 166,200 | 70,217 | —                  |
| `/labs/holo-cascade`  | 41    | 172,171 | 72,780 | 12,899             |
| `/labs/flicker-field` | 40    | 170,622 | 72,775 | 12,894             |
| `/labs/sonic-orbit`   | 42    | 179,035 | 76,605 | 16,724             |
| `/labs/glyph-suite`   | 41    | 168,350 | 72,003 | 12,122             |
| `/labs/sense-grid`    | 41    | 167,699 | 71,772 | 11,891             |
| `/labs/quantum-docs`  | 37    | 165,291 | 69,822 | 10,676             |

"Beyond home" counts the files a lab page requests that the home page did not.

**Partition without double counting** (scratch script `sizes2.mjs`, gzip bytes,
same build): all client JavaScript under `_app/` is 79 files, 163,349 B. Home
and runtime 70,218 (36 files). Chunks only one lab loads: Holo Cascade 4,495,
Flicker Field 4,867, Sonic Orbit 8,023, Glyph Suite 6,445 (2 files, the worker
included), Sense Grid 5,458, Quantum Docs 6,995 (2 files). Shared by two or more
labs: 9,078 (9 files). Everything else (other pages): 47,770 (26 files).
70,218 + 45,361 + 47,770 = 163,349.
The browser suite enforces < 200 KB uncompressed home JS, no engine markers
on the home page, LCP < 2500 ms and CLS < 0.1 (`tests/performance.test.ts`).

**Sonic Orbit's default score** (`patternsFor(0.45, 0x2a)` in
`audio/engine.ts`, printed by a scratch Vitest run): kick E(4,16)
`x...x...x...x...`; hat E(9,16) rotated by 2 `x.x.x.xx.x.x.xx.`; bass E(5,16)
`..x..x..x..x..x.`; bell E(6,16) `.x..x..x.x..x..x`. The README hero draws
these four rings.

## 10. Quality devices

- Type checking: `svelte-check` with `strict` TypeScript.
- Lint: ESLint (`eslint:recommended`, `@typescript-eslint/recommended`,
  `svelte/recommended`, `prettier`) and Prettier (`printWidth` 100; `*.svelte`
  is in `.prettierignore`).
- Unit tests: Vitest, Node environment (`vite.config.ts`). Property-style tests
  over seeded inputs: 25 seeds × 8 shuffled orders × 60 deltas (CRDT),
  Euclid for every k ≤ n ≤ 32 (theory), Hilbert adjacency on every cell
  (`docs/adr/0005-tests-beside-code.md`, test files).
- Browser tests: Playwright on Desktop Chrome 1440 × 900 and Pixel 7,
  `fullyParallel`, retries 1 on CI, trace on failure (`playwright.config.ts`).
- Accessibility: axe with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`,
  `wcag22aa`, failing on serious or critical issues, on every route in light
  and dark with reduced motion (`tests/a11y.test.ts`).
- Build gate: the prerender crawl fails on broken internal links and missing
  ids (`svelte.config.ts`, `handleHttpError`, `handleMissingId: "fail"`).
- No fuzzing, no coverage reporting, no visual regression (none configured).

## 11. History

285 commits at `ac42e1f`, 2026-12-21 (`git rev-list --count HEAD`; the count
grows as the owner commits). Per month
(`git log --format=%ad --date=format:%Y-%m | sort | uniq -c`): 2025-11 28,
2025-12 205, 2026-07 17, 2026-10 19, 2026-12 16; no commits in the other
months. Most commit messages are `-`, so
the milestones below come from when key paths first appeared
(`git log --diff-filter=A --format="%ad %h" --date=short -- <path> | tail -1`).

| Date       | Commit    | Milestone                                                                            |
| ---------- | --------- | ------------------------------------------------------------------------------------ |
| 2025-11-22 | `75601bf` | First commit: SvelteKit app, routes for work, labs and blog, the planning docs       |
| 2025-12-12 | `7085b8c` | `svelte.config.ts` (TypeScript config); busiest stretch Dec 12–16 (185 commits)      |
| 2026-10-08 | `92d72ce` | Design tokens (`tokens.css`) and the rebuilt system; `e39ad9d` adds Playwright tests |
| 2026-10-08 | `cbde675` | ⌘K command palette; `c454b03` performance HUD; `b353042` colophon                    |
| 2026-12-16 | `4c37447` | CI workflow                                                                          |
| 2026-12-18 | `9b5c6f7` | `src/lib/engine` and Vitest; `37dd211` fluid; `3dbed4c` CRDT and calc                |
| 2026-12-18 | `07f4d21` | `docs/engines.md`, five ADRs, lab and performance browser tests                      |
| 2026-12-21 | `a90a082` | `docs/media` screenshots and hero banners                                            |

Commits per day (from `git log --format=%ad --date=short | uniq -c`):
2025-11-22 15, 11-29 13, 12-02 6, 12-04 6, 12-09 3, 12-12 28, 12-15 106,
12-16 51, 12-30 5, 2026-07-31 17, 10-08 19, 12-16 3, 12-18 7, 12-21 4.

## 12. Cited work (named in code comments or docs)

Stam, Stable Fluids (1999); Fedkiw, Stam & Jensen, vorticity confinement
(2001) — `docs/engines.md`, `fluid/scene.ts`. Gray–Scott; Pearson's (F, k) map
— `reaction/scene.ts`, `docs/engines.md`. Chris Wilson, "A Tale of Two Clocks"
— `audio/engine.ts`. Bjorklund's algorithm, Toussaint's rhythms —
`docs/engines.md`, `theory.test.ts`. Kulkarni et al. 2014, hybrid logical
clocks — `crdt/hlc.ts`. Kahn's algorithm, Tarjan's SCC — `docs/engines.md`,
`calc/sheet.ts`. Pratt parser — `calc/parser.ts`. Hilbert curve —
`glyph/hilbert.ts`. OKLab — `color.ts`. Mulberry32, FNV-1a — `random.ts`.
Years for the README lineage are the publication years of these works.

## 13. Existing documents

| File                       | Summary                                                                                     | State                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `docs/engines.md`          | Engineering notes for every engine, with citations                                          | current, English                                               |
| `docs/design-system.md`    | Tokens, type, colour, grid, motion, components                                              | current, English                                               |
| `docs/adr/0001`–`0005`     | No runtime deps; one canvas lifecycle; code-split labs; state-based CRDT; tests beside code | current, English                                               |
| `docs/vision.md`           | Original brand and IA blueprint                                                             | marked Historical (mentions Tailwind, DaisyUI, GSAP, Three.js) |
| `docs/audit.md`            | Baseline audit dated 2025-02-15 with targets                                                | marked Historical                                              |
| `docs/overhaul-roadmap.md` | Planned overhaul                                                                            | marked Historical                                              |
| `CHANGELOG`                | none                                                                                        | —                                                              |

## 14. Self-documenting features

The site has no screenshot exporter. The colophon is self-describing (engine
statistics at build time), and the performance HUD measures the live visit.
Screenshots and recordings for the README are made with Playwright against
`npm run preview`.

## 15. The Mk series (read from sibling folders)

- Mk.02 · React WebStudio (`../Mk.02-React-WebStudio/README.md`, title
  "Commonline Studio"): "A design-engineering portfolio that proves every claim
  it makes — in code the site typesets itself."
- Mk.03 · Rust SystemMonitor (`../Mk.03-Rust-SystemMonitor/README.md`, title
  "omni"): "A real-time system observatory for the terminal, with a memory."

Both sibling READMEs were being rewritten at the time of reading (each folder
has a `README.backup.md`).

## 16. Open questions for the owner

- Is there a live deployment? `mk1.studio` does not answer.
- Lab pages link "Live demo" to `https://mk1.dev/experiments/<slug>` and
  "Source code" to `https://github.com/your-handle/<slug>`, both placeholders
  (`src/content/experiments/*.json`).
- `LICENSE` names "Hwan". Should the README credit that name?
