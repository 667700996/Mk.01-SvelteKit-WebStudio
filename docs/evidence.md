# Evidence for the README

Every figure written in digits in [README.md](../README.md) (pitch names such as A440 and hex digests count as names) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Some diagram titles and descriptions, the series footer and
the chapter numbers only repeat figures listed elsewhere; those have no entries of their own. The repository figures were recomputed from that evidence
on the date the README's note gives. The others were measured (see
[How the figures were checked](#how-the-figures-were-checked)), are defined on the page, come from a published source or the
GitHub API, are read off a screenshot, or are a version in a name.

403 entries, one for each figure or group of figures on a README line, one for each sibling tagline quoted in 22, and 5 for claims made in words (C257, C259, C260, C263, C400). By kind: 270 recomputed from the repository, 45 from a published source, 34 defined on the page, 29 measured (see the methods), 11 read from the GitHub API, 8 read off a screenshot, 5 versions in a name, 1 recomputed and measured (see the methods).

Each entry quotes the README text that holds its figures, naming them in brackets when the quote is cut before them or shared with another entry (a sequence-diagram message names its sender instead), then gives its
README lines and entry id (C001 onwards), the kind of evidence, and where to check it. A figure
that a cut hides is named only in the entry that checks it. Line
numbers refer to the README in the same commit as this page.

## How the figures were checked

- **Machine.** macOS on an Apple M4, Node 22.18.0, npm 11.6.0. The figures
  that depend on it are the browser-suite run, the frame rates and step rates
  in the gallery's readouts, the demo recording, and Quantum Docs' recompute
  time in its screenshot.
- **Bytes.** `npm run build`, then `npm run preview`. Playwright opens `/`
  and each lab page and records every `.js` request; each file is gzipped at
  level 9. A file a lab requests and the home page doesn't counts as
  "beyond the home page". Chunk hashes change with each build, so totals
  move by a few bytes; the README rounds to 0.1 KB.
- **Layout shift.** `npm run build`, then `npm run preview`, then
  `node docs/tools/layout-shift.mjs`. Playwright loads each lab page twice
  with reduced motion, with JavaScript off (the prerendered placeholder) and
  on (the engine loaded), at 1,280 × 900, 1,920 × 1,080 and 390 × 844, and
  prints how much `article.lab` grows in CSS pixels.
- **Tests.** `npx vitest run` and `npx playwright test --list`, per file.
- **Code size.** cloc 2.12 over git-tracked files, tests counted apart. For
  `src/` without tests: `git ls-files src | grep -v '\.test\.ts$' | npx cloc@2.12.0-cloc --list-file=-`;
  for the engines, the same with `src/lib/engine`; for the unit tests,
  `git ls-files 'src/**/*.test.ts'`; for the browser tests, `git ls-files tests`.
  The engine line counts use the colophon's own method
  ([`colophon/+page.server.ts`](../src/routes/colophon/+page.server.ts)):
  non-blank lines of `src/lib/engine/**/*.ts` without tests.
- **History.** `git log` at `ac42e1f`, the commit the README's history
  figures are pinned to.
- **Pages.** `npm run build`, then the HTML files under
  `.svelte-kit/output/prerendered/pages` plus the two server-rendered routes
  (`/blog`, `/contact`); `search.json` entries counted from the built file.
- **Default score.** `npx vite-node docs/tools/default-score.mjs` prints
  `patternsFor(0.45, 0x2a)`; vite-node comes with Vitest.
- **CI.** Read from the GitHub API: `gh run view 50770573784 --json jobs`,
  step start and end times.
- **Reachability.** `curl -L` with a 20 s timeout; `000` means no answer.
- **Contrast.** WCAG 2.2 relative luminance of the tokens in
  [`tokens.css`](../src/lib/styles/tokens.css), against `--bg`.

## Top of the page

- SvelteKit 2 · Svelte 5 runes · WebGL2 · Web Audio · Web Workers · CRDT · Pratt parser  
  <sub>line 16 · C001 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- Node 22.18+ or 23.6+  
  <sub>line 19 · C002 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>
- Svelte 5 runes  
  <sub>line 20 · C003 · version in a name: `package.json` svelte ^5</sub>
- Image description: Eight figures: 3,295 lines of engine source, non-blank, with comments; 15 hand-written… (figures: 16,384, 0, 70, 36, 96, 8, 228, 27)  
  <sub>line 43 · C004 · recomputed and measured (see the methods): recomputed: colophon count, orbit.ts count, `package.json`, `tests/routes.ts`; measured: `node docs/tools/measure-bundle.mjs`, `npx vitest run`, `npx playwright test --list`</sub>
- Every figure on this page was counted from the source, measured on the production build… (figure: 2026-12-23)  
  <sub>lines 77–79 · C005 · defined on the page: the date of the last check, as the note gives it</sub>
- KB means 1,000 bytes; KiB (1,024 bytes) appears only where a figure meets a browser…  
  <sub>lines 81–82 · C022 · defined on the page: unit definitions</sub>

## Demo

- A 22-second walk through the production build: the ⌘K palette opens four of the labs…  
  <sub>line 86 · C006 · recomputed from the repository: `docs/media/demo.webp` frame durations</sub>
- Screen recording, 22 s, plays once: collapse to hide it  
  <sub>line 89 · C007 · recomputed from the repository: `docs/media/demo.webp` frame durations and loop count 1</sub>
- Recorded with the DevTools screencast from npm run preview on an Apple M4 (Chrome for… (figures: 960, 600, 262, 2.3)  
  <sub>line 99 · C008 · recomputed from the repository: `docs/media/demo.webp` header and size</sub>

## 01 · At a glance

- Pages · SvelteKit 2, mostly prerendered; Svelte 5 runes; View Transitions; ⌘K command… (figure: 2)  
  <sub>line 176 · C009 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- Pages · SvelteKit 2, mostly prerendered; Svelte 5 runes; View Transitions; ⌘K command… (figure: 5)  
  <sub>line 176 · C010 · version in a name: `package.json` svelte ^5</sub>
- Holo Cascade `fluid/` · An incompressible fluid you stir with the pointer GPU · 9…  
  <sub>line 185 · C011 · recomputed from the repository: fluid/scene.ts: one `out vec4` per fragment program</sub>
- Flicker Field `reaction/` · Gray–Scott reaction–diffusion growing out of the wordmark… (figure: 3)  
  <sub>line 186 · C012 · recomputed from the repository: reaction/scene.ts</sub>
- Sonic Orbit `audio/` · A generative score whose spectrum steers up to 16,384 instanced… (figures: 1, 2)  
  <sub>line 187 · C013 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- Glyph Suite `glyph/` · A wordmark of up to 9,000 particles, simulated and drawn in a Web…  
  <sub>line 188 · C014 · recomputed from the repository: glyph/host.ts</sub>

## 02 · Why

- The first architecture decision record, ADR 0001, puts the stance in one line: "a WebGL…  
  <sub>lines 198–201 · C015 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- No npm runtime dependencies; only the Svelte and SvelteKit runtimes and the self-hosted… (figure: 20)  
  <sub>line 205 · C016 · recomputed from the repository: `package.json`</sub>
- Replicas converge under loss, duplication and reordering · `crdt.test.ts`: 25 seeds × 8… (figure: 60)  
  <sub>line 209 · C017 · recomputed from the repository: crdt.test.ts</sub>
- No tested route has a serious axe violation (WCAG 2.2 AA) · `a11y.test.ts`, see 13 ·…  
  <sub>line 210 · C018 · version in a name: `tests/a11y.test.ts` tag wcag22aa</sub>

## 03 · Gallery

- Image description: The corner readouts say Field / Dye and 60 FPS · 34 passes.  
  <sub>line 224 · C359 · read off the screenshot: `docs/media/holo-cascade-*.webp` corner readouts</sub>
- Image description: The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.  
  <sub>line 231 · C360 · read off the screenshot: `docs/media/flicker-field-*.webp` corner readouts</sub>
- Flicker Field RG32F ping-pong · 9-point Laplacian · torus  
  <sub>line 233 · C366 · recomputed from the repository: reaction/scene.ts RG32F target; the 9-point stencil in its shader</sub>
- Image description: The readouts say Bar 4 · step 09 and 60 FPS.  
  <sub>line 240 · C361 · read off the screenshot: `docs/media/sonic-orbit-*.webp` corner readouts</sub>
- Image description: The readouts say Render thread / Web Worker and 60 FPS.  
  <sub>line 247 · C362 · read off the screenshot: `docs/media/glyph-suite-*.webp` corner readouts</sub>
- Image description: Sense Grid: replica A and replica B, two grids of 20 × 14 cells with identical colours… (figure: 0)  
  <sub>line 256 · C363 · recomputed from the repository: SenseGrid.svelte COLS and ROWS; the digest and the 0 in flight are read off `docs/media/sense-grid-*.webp`</sub>
- Image description: the 13-cell formula source  
  <sub>line 263 · C187 · recomputed from the repository: QuantumDocs sheet</sub>
- Image description: which reports 7 cells recomputed in 0.10 ms  
  <sub>line 263 · C185 · read off the screenshot: `docs/media/quantum-docs-*.webp`</sub>
- Image description: Quantum Docs: a paragraph whose blue numbers can be dragged, beside the 13-cell formula… (figures: 1.12, 1.38)  
  <sub>line 263 · C182 · recomputed from the repository: same as C183</sub>
- Image description: The home page: the statement 'Digital matter, engineered.' set large on the 12-column…  
  <sub>line 272 · C364 · read off the screenshot: `docs/media/home-*.webp`; tokens.css --columns</sub>
- Image description: The labs index: the heading 'Living web experiments.', a lead, two buttons, the counts… (figures: 04, 02, 00)  
  <sub>line 279 · C192 · recomputed from the repository: `src/modules/labs/index.ts` statuses (LIVE counts production) and `docs/media/labs-light.webp`</sub>
- Image description: The journal index: the heading 'Thoughts on code, craft, and chaos.', category filters… (figure: 5)  
  <sub>line 304 · C193 · measured (see the methods): journal entries in the search.json that `npm run build` prerenders, and `docs/media/journal-light.webp`</sub>
- Sample article reading time counted at 220 words a minute  
  <sub>line 313 · C189 · recomputed from the repository: `src/lib/server/content.ts`</sub>
- Image description: a caption reading 12 col, 24px gutter, 51px margin, press G to hide.  
  <sub>line 352 · C365 · read off the screenshot: `docs/media/grid-overlay-*.webp` caption</sub>
- Captured from npm run preview with the system colour scheme emulated: desktop at 1,280 ×… (figures: 900, 2, 1,400, 1,680)  
  <sub>line 410 · C367 · defined on the page: capture settings (viewport and device pixel ratio); the stored widths are the files' own (`docs/media/*-light.webp`)</sub>

## 04 · Quick start

- Use Node 22.18 or later on the 22 line, or 23.6 or later; check with `node --version`.  
  <sub>lines 421–422 · C019 · published source: Node.js 23.6.0 and 22.18.0 release notes: type stripping without a flag; `svelte.config.ts` is TypeScript</sub>
- flag from 23.6 on, and on the 22 line from 22.18; 23.0 to 23.5 still need the flag.  
  <sub>lines 424–425 · C020 · published source: Node.js 23.6.0 release notes (unflagged) and 22.18.0 release notes (backported); 23.0–23.5 shipped it behind --experimental-strip-types</sub>
- Open and press ⌘ K (or…  
  <sub>line 434 · C257 · published source: Vite documentation: server.port defaults to 5173 (vite.config.ts sets no port)</sub>

## 05 · Installation

- Node.js · 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in 04 · Quick…  
  <sub>line 445 · C021 · recomputed from the repository: Node.js 22.18.0 and 23.6.0 release notes (as C019, C020); .github/workflows/ci.yml node-version for the 22</sub>
- npm run test:e2e # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 461 · C024 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>
- npm run preview # <http://localhost:4173>  
  <sub>line 472 · C258 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>

## 06 · Usage

- G · Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin  
  <sub>line 486 · C025 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- ← → ↑ ↓ PgUp PgDn Home End · Step a focused Quantum Docs number (PgUp and PgDn ×10, Home…  
  <sub>line 489 · C026 · recomputed from the repository: QuantumDocs.svelte key handler</sub>
- In those five labs the controls sit in the Parameters panel next to the stage, or under… (figures: 64, 1,024)  
  <sub>lines 514–516 · C402 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column; 64 rem at the 16 px root</sub>

## 07 · Architecture

- Measured on the production build on 2026-12-23…  
  <sub>line 657 · C401 · defined on the page: date of the layout-shift measurement</sub>
- 1,280 × 900 · +264 to +527 px (figures: 1,920, 1,080, 85, 354, 390, 793, 1,243)  
  <sub>lines 661–663 · C399 · measured (see the methods): `node docs/tools/layout-shift.mjs`: article.lab height with JavaScript off against on, six labs</sub>
- Holo Cascade grows least and Sonic Orbit most at every size.  
  <sub>line 665 · C400 · measured (see the methods): `node docs/tools/layout-shift.mjs`: the smallest and largest growth in each viewport</sub>
- The box is 16 / 10 (4 / 3.4 below 48 rem), beside a panel as tall as the box (at least… (figures: 24, 64)  
  <sub>lines 667–668 · C356 · recomputed from the repository: labs/[slug]/+page.svelte .placeholder-stage, the .placeholder-panel min-height and the 63.99 rem and 47.99 rem queries; Instrument.svelte defaults</sub>
- The Parameters and Telemetry panels are taller than that panel, and below 64 rem they…  
  <sub>lines 668–670 · C397 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column</sub>
- In Quantum Docs the source panel is taller than the placeholder panel, and below 64 rem…  
  <sub>lines 670–671 · C398 · recomputed from the repository: QuantumDocs.svelte @media (max-width: 63.99rem): .docs one column</sub>
- Sonic Orbit on a desktop (16 / 11) and Sense Grid on a phone (4 / 5)  
  <sub>lines 672–673 · C357 · recomputed from the repository: SonicOrbit.svelte aspect; SenseGrid.svelte aspectMobile</sub>
- Diagram description: The prerendered page paints first and shows a placeholder box of… (figure: 4.5)  
  <sub>line 683 · C028 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>
- import() its own chunk, 4.5 KB gzip  
  <sub>line 693 · C027 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>

## 08 · Engines

- core surface, colour, random · 237 · 0 · 10  
  <sub>line 719 · C029 · recomputed from the repository: colophon method over the top-level surface.ts, color.ts and random.ts (its 'core' group); Vitest per file</sub>
- gl shared by the GPU labs · 312 · 1 · 2  
  <sub>line 720 · C030 · recomputed from the repository: colophon method over `src/lib/engine/gl`; Vitest per file</sub>
- fluid Holo Cascade · 464 · 9 · —  
  <sub>line 721 · C031 · recomputed from the repository: colophon method over `src/lib/engine/fluid`; Vitest per file</sub>
- reaction Flicker Field · 283 · 3 · —  
  <sub>line 722 · C032 · recomputed from the repository: colophon method over `src/lib/engine/reaction`; Vitest per file</sub>
- audio Sonic Orbit · 592 · 2 · 13  
  <sub>line 723 · C033 · recomputed from the repository: colophon method over `src/lib/engine/audio`; Vitest per file</sub>
- glyph Glyph Suite · 556 · 0 · 5  
  <sub>line 724 · C034 · recomputed from the repository: colophon method over `src/lib/engine/glyph`; Vitest per file</sub>
- crdt Sense Grid · 263 · 0 · 34  
  <sub>line 725 · C035 · recomputed from the repository: colophon method over `src/lib/engine/crdt`; Vitest per file</sub>
- calc Quantum Docs · 588 · 0 · 28  
  <sub>line 726 · C036 · recomputed from the repository: colophon method over `src/lib/engine/calc`; Vitest per file</sub>
- ¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's… (figure: 2,908)  
  <sub>line 728 · C038 · recomputed from the repository: cloc over `src/lib/engine` without tests</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figures: 6, 4)  
  <sub>line 728 · C037 · recomputed from the repository: Vitest per file</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figure: 44)  
  <sub>line 728 · C403 · recomputed from the repository: colophon/+page.server.ts regex over `src/lib/engine/**/*.test.ts`</sub>

### 8.1 · Surface

- the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 739 · C039 · recomputed from the repository: glyph.worker.ts</sub>
- The time step is clamped to 1/20 s, the first frame after a sleep counts as 1/60 s (a…  
  <sub>lines 742–745 · C368 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- $`\Delta t_0 = \tfrac{1}{60}\,\mathrm{s}`$ … (figures: 1/20, 1, 0)  
  <sub>lines 750–753 · C040 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and… (figure: 500)  
  <sub>lines 757–758 · C041 · recomputed from the repository: surface.ts</sub>

### 8.2 · GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 832 · C042 · recomputed from the repository: gl/index.ts texel</sub>

### 8.3 · Holo Cascade

- $`\nabla\cdot\mathbf{u} = 0`$  
  <sub>line 892 · C043 · defined on the page: incompressibility, the PROJECT pass</sub>
- $`p^{(0)} = 0.8\,p_{\text{prev}}`$ … (figure: 1/4)  
  <sub>lines 903–905 · C044 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- The `ADVECT` shader also applies a dissipation $`d`$: 0.2 /s for velocity, and the… (figure: 0.90)  
  <sub>lines 911–913 · C052 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- $`q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$  
  <sub>line 916 · C045 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- pointer, or a Lissajous emitter after 2.5 s idle  
  <sub>line 926 · C046 · recomputed from the repository: fluid/scene.ts idle</sub>
- Divergence ∇·u · Warm start p ← 0.8 p · Jacobi × n ∇²p = ∇·u · Project u ← u − ∇p  
  <sub>line 933 · C047 · recomputed from the repository: fluid/scene.ts</sub>
- velocity · `RG16F` · `round(128 · √scale)` cells  
  <sub>line 956 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- dye · `RGBA16F` · min(720, the stage's short side in CSS px) × scale  
  <sub>line 960 · C049 · recomputed from the repository: fluid/scene.ts (width and height are the surface's CSS size, surface.ts SurfaceSize)</sub>
- rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120°…  
  <sub>lines 962–963 · C050 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- A frame costs iterations + 8 passes, plus two for each splat: 32 at the default 24… (figures: 10, 34)  
  <sub>lines 966–968 · C051 · recomputed from the repository: HoloCascade.svelte default and corner readout; fluid/scene.ts passes per frame</sub>
- 1.00 · 128 start · 0.70 · 107 · 0.50 · 91 · 0.35 · 76 floor (figures: 1.00, 128)  
  <sub>line 979 · C053 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- 1.00 · 128 start · 0.70 · 107 · 0.50 · 91 · 0.35 · 76 floor (figures: 0.70, 107)  
  <sub>line 979 · C054 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- 1.00 · 128 start · 0.70 · 107 · 0.50 · 91 · 0.35 · 76 floor (figures: 0.50, 91)  
  <sub>line 979 · C055 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- 1.00 · 128 start · 0.70 · 107 · 0.50 · 91 · 0.35 · 76 floor (figures: 0.35, 76)  
  <sub>line 979 · C056 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- Scale · velocity cells. One step down after two samples under 40 fps; never back up.  
  <sub>line 984 · C057 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>

### 8.4 · Flicker Field

- with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped to $`[0, 1]`$  
  <sub>lines 1000–1001 · C058 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- $`\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u)`$ …  
  <sub>lines 1006–1007 · C059 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 1011 · C060 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- grid it equals $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and 0.15 against the…  
  <sub>lines 1013–1014 · C061 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- $`L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$  
  <sub>lines 1017–1023 · C062 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figures: 0.01, 0.10, 0.045, 0.070)  
  <sub>lines 1029–1032 · C063 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- inset by 5% on each side…  
  <sub>lines 1031–1032 · C064 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Diagram description: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300… (figures: 0.0780, 0.0610, 0.0980, 0.0555)  
  <sub>line 1039 · C077 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>line 1043 · C065 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Coral: [0.50, 0.66]  
  <sub>line 1044 · C067 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>line 1045 · C069 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Solitons: [0.25, 0.66]  
  <sub>line 1046 · C071 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Worms: [0.73, 0.63]  
  <sub>line 1047 · C073 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Bubbles: [0.93, 0.43]  
  <sub>line 1048 · C075 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Mitosis · 0.0367 · 0.0649  
  <sub>line 1053 · C066 · recomputed from the repository: reaction/scene.ts presets</sub>
- Coral · 0.0545 · 0.0620  
  <sub>line 1054 · C068 · recomputed from the repository: reaction/scene.ts presets</sub>
- Labyrinth · 0.0290 · 0.0570  
  <sub>line 1055 · C070 · recomputed from the repository: reaction/scene.ts presets</sub>
- Solitons · 0.0300 · 0.0620  
  <sub>line 1056 · C072 · recomputed from the repository: reaction/scene.ts presets</sub>
- Worms · 0.0780 · 0.0610  
  <sub>line 1057 · C074 · recomputed from the repository: reaction/scene.ts presets</sub>
- Bubbles · 0.0980 · 0.0555  
  <sub>line 1058 · C076 · recomputed from the repository: reaction/scene.ts presets</sub>
- Step 9-point L Euler · swap read ⇄ write  
  <sub>line 1070 · C078 · recomputed from the repository: reaction/scene.ts</sub>
- pointer brush v → 0.5 u → 0.25  
  <sub>line 1072 · C079 · recomputed from the repository: reaction/scene.ts brush</sub>
- The state texture is `RG32F` wherever the GPU can render to it, and `RG16F`…  
  <sub>line 1084 · C080 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- Performance. 14 solver steps a frame by default (1–32 on the slider). Under reduced… (figures: 2,400, 600, 1,200)  
  <sub>lines 1089–1092 · C081 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>

### 8.5 · Sonic Orbit

- The lab is a generative score whose rhythm holds through main-thread stalls of up to 95…  
  <sub>lines 1104–1105 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a… (figures: 1, 3.5, 0, 3.2)  
  <sub>lines 1107–1110 · C082 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- Voices. The bell is two-operator FM: a sine modulator at 3.5 times the carrier frequency…  
  <sub>lines 1113–1114 · C093 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s…  
  <sub>lines 1114–1115 · C094 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- $`f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)`$ … (figure: 2.2)  
  <sub>lines 1119–1120 · C095 · recomputed from the repository: audio/engine.ts bell</sub>
- a timer fires every 25 ms. It schedules every step that falls inside the next 120 ms of…  
  <sub>lines 1124–1126 · C096 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figures: 60, 4)  
  <sub>lines 1126–1128 · C097 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- swing $`\sigma`$ and steps $`i`$ counted from 0 (figure: 0)  
  <sub>lines 1127–1128 · C116 · defined on the page: the index the formula uses</sub>
- $`\text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}`$ … (figure: 1)  
  <sub>lines 1132–1133 · C098 · recomputed from the repository: audio/engine.ts #schedule</sub>
- Diagram description: A 25 ms timer asks the audio engine which steps fall in the next… (figures: 95, 120)  
  <sub>line 1144 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Participant: setInterval 25 ms  
  <sub>line 1145 · C099 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>line 1153 · C100 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>line 1156 · C101 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms and the groove still holds  
  <sub>line 1163 · C102 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- The windows overlap, so a tick up to 95 ms late (look-ahead minus one tick) leaves no gap.  
  <sub>lines 1166–1167 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- at the default 112 BPM, with swing at 0 so the arithmetic is plain: one sixteenth note… (figures: 60, 4, 134)  
  <sub>lines 1168–1169 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- `start()` schedules at once, putting the first step ($`i = 0`$) at 60 ms, and the 25 ms timer…  
  <sub>lines 1170–1171 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once and schedules step i =… (figures: 0, 60)  
  <sub>line 1182 · C112 · recomputed from the repository: same as C111</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once… (figure: 95)  
  <sub>line 1182 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Chart title: Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1183 · C109 · recomputed from the repository: tempo</sub>
- Windows · 120 ms · start() at 0 (0, 120ms) · tick at 25 (25, 120ms) · tick at 50 (50… (figures: 75, 100, 200, 220, 225)  
  <sub>lines 1187–1193 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() (60, 0ms) · i = 1, scheduled by tick 75 (194, 0ms) · i = 2… (figures: 225, 328)  
  <sub>lines 1195–1197 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1208 · C115 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of this…  
  <sub>line 1210 · C113 · recomputed from the repository: SonicOrbit.svelte defaults; the banner draws DEFAULT_SCORE (`docs/media/tools/svgs.py`:118)</sub>
- kick E(4,16) x... x... x... x...  
  <sub>line 1214 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- hat E(9,16), rotated 2 x.x. x.xx .x.x .xx.  
  <sub>line 1215 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bass E(5,16), seeded rotation ..x. .x.. x..x ..x.  
  <sub>line 1216 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bell E(6,16), seeded rotation .x.. x..x .x.. x..x  
  <sub>line 1217 · C120 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$  
  <sub>lines 1220–1221 · C121 · recomputed from the repository: orbit.ts seeds</sub>
- the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every kick… (figure: 7)  
  <sub>lines 1224–1225 · C122 · recomputed from the repository: orbit.ts VERTEX; orbit.ts pulse decay</sub>
- $`\omega = 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)`$ … (figures: 2, 0.16, 0.84, 1, 0.22, 0.08)  
  <sub>lines 1231–1234 · C123 · recomputed from the repository: orbit.ts VERTEX</sub>
- Kick sine 150 → 42 Hz  
  <sub>line 1250 · C083 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise → high-pass 7.8 kHz  
  <sub>line 1251 · C084 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>line 1253 · C085 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>line 1254 · C086 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus · 0.8  
  <sub>line 1256 · C087 · recomputed from the repository: audio/engine.ts</sub>
- send · 0.45  
  <sub>line 1257 · C088 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR · 3.2 s  
  <sub>line 1258 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>line 1259 · C090 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser FFT 512  
  <sub>line 1261 · C091 · recomputed from the repository: audio/engine.ts</sub>
- up to 16,384 particles 256-bin spectrum each frame  
  <sub>line 1263 · C092 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- Performance. One `drawArraysInstanced` call draws every particle; the quad's corners… (figure: 256)  
  <sub>lines 1278–1280 · C127 · recomputed from the repository: fftSize/2</sub>
- Diagram description: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to… (figures: 16,384, 45, 1,024)  
  <sub>line 1288 · C126 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor · 2,048 · 4,096 start · 8,192 · 16,384 full  
  <sub>line 1289 · C124 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- Instances. One step right (×2) after two samples at or above 58 fps; one step left (½)… (figure: 45)  
  <sub>line 1294 · C125 · recomputed from the repository: orbit.ts thresholds</sub>
- On a phone the ladder's ceiling is 8,192 (`SonicOrbit.svelte`).  
  <sub>lines 1296–1297 · C128 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- Tests. `theory.test.ts` checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic…  
  <sub>lines 1299–1301 · C129 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>

### 8.6 · Glyph Suite

- $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds…  
  <sub>lines 1319–1320 · C130 · recomputed from the repository: glyph/field.ts curl()</sub>
- $`\psi = \sin(a + t)\cos(b - 0.7t)`$ … (figures: 1/2, 1.3)  
  <sub>lines 1324–1325 · C131 · recomputed from the repository: glyph/field.ts comment</sub>
- $`\mathbf{a} = k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}`$ …  
  <sub>lines 1337–1339 · C132 · recomputed from the repository: glyph/field.ts</sub>
- Here $`\tau`$ is the "Curl turbulence" slider, and it is 0 under reduced motion.  
  <sub>line 1343 · C133 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- stats { fps, simMs, settled } every 500 ms  
  <sub>line 1373 · C134 · recomputed from the repository: glyph.worker.ts</sub>
- Performance. 9,000 particles, or 5,000 on a phone.  
  <sub>line 1378 · C135 · recomputed from the repository: glyph/host.ts (phone: max-width 48rem)</sub>
- unit steps on 2², 4², 16² and 64² grids…  
  <sub>line 1383 · C136 · recomputed from the repository: hilbert.test.ts</sub>

### 8.7 · Sense Grid

- $`(p,\ 0) ,\; p > w`$ … (figure: 1)  
  <sub>lines 1411–1412 · C137 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- $`\max(c, c_r) + 1 ,\; w' = w = w_r`$ … (figure: 0)  
  <sub>lines 1418–1421 · C138 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- Diagram description: anti-entropy, a full-state exchange every 1.5 s  
  <sub>line 1437 · C148 · recomputed from the repository: GOSSIP_MS</sub>
- write(3,4) = blue, stamp (w₁, 0, A)  
  <sub>line 1442 · C139 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- delta {3,4} (sent by A)  
  <sub>line 1443 · C140 · defined on the page: same cell as the write above</sub>
- lost (loss 10%)  
  <sub>line 1444 · C143 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- write(3,4) = red, stamp (w₂, 0, B), w₂ > w₁  
  <sub>line 1445 · C141 · defined on the page: illustrative write</sub>
- delta {3,4} (sent by B)  
  <sub>line 1446 · C142 · defined on the page: same cell</sub>
- delivered twice (duplication 5%)  
  <sub>line 1447 · C144 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- write(0,0) · delta {0,0}, held · write(9,9) · delta {9,9}, held  
  <sub>lines 1451–1454 · C145 · defined on the page: illustrative writes during the partition; network.ts tick() holds every message while partitioned</sub>
- delta {0,0} · delta {9,9}  
  <sub>lines 1457–1458 · C146 · defined on the page: the held deltas after heal(); network.ts heal() releases them: those already due on the next tick, the rest after their remaining latency</sub>
- loop anti-entropy every 1.5 s  
  <sub>line 1459 · C147 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the… (figure: 0)  
  <sub>lines 1473–1474 · C149 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8 wall · ms since epoch · base 36 · 9 digits · 9 : · 10-13 counter · base 36 · 4… (figures: 14, 15)  
  <sub>lines 1482–1486 · C150 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- Image description: HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a… (figures: 10, 13, 14, 15)  
  <sub>line 1494 · C151 · recomputed from the repository: same as C150</sub>
- at most 20 × 14 = 280 entries…  
  <sub>lines 1550–1551 · C152 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- Tests. `crdt.test.ts` has 34 cases.  
  <sub>line 1554 · C153 · recomputed from the repository: vitest</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders…  
  <sub>lines 1556–1557 · C154 · recomputed from the repository: crdt.test.ts</sub>
- Three replicas converge after 35% loss, 20% duplication and a partition, once…  
  <sub>lines 1558–1560 · C155 · recomputed from the repository: crdt.test.ts three-replica test</sub>

### 8.8 · Quantum Docs

- 10 · `a ? b : c` · right  
  <sub>line 1584 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 · `or` · left  
  <sub>line 1585 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 · `and` · left  
  <sub>line 1586 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 · `==` `!=` · left  
  <sub>line 1587 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 · `<` `<=` `>` `>=` · left  
  <sub>line 1588 · C160 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 · `+` `-` · left  
  <sub>line 1589 · C161 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 · `*` `/` `%` · left  
  <sub>line 1590 · C162 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 · unary `-a`, `+a`, `not a` · prefix  
  <sub>line 1591 · C163 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 · `^` · right, above unary  
  <sub>line 1592 · C164 · recomputed from the repository: calc/parser.ts binding powers</sub>
- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node  
  <sub>line 1604 · C165 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- The document's sheet has 13 cells.  
  <sub>line 1617 · C166 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and… (figure: 2,500)  
  <sub>line 1624 · C179 · recomputed from the repository: QuantumDocs.svelte</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9… (figure: 4,000)  
  <sub>line 1624 · C180 · recomputed from the repository: QuantumDocs.svelte verdict formula</sub>
- scripts · 180 KB  
  <sub>line 1625 · C168 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- images · 420 KB  
  <sub>line 1626 · C169 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- fonts · 60 KB  
  <sub>line 1627 · C170 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- bandwidth 9 Mbps  
  <sub>line 1628 · C171 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- rtt · 150 ms  
  <sub>line 1629 · C172 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- constant budget 2,500 ms  
  <sub>line 1630 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- handshake = rtt \* 3  
  <sub>line 1632 · C174 · recomputed from the repository: QuantumDocs.svelte</sub>
- download = weight \* 8 / bandwidth  
  <sub>line 1633 · C175 · recomputed from the repository: QuantumDocs.svelte</sub>
- parse = scripts \* 1.2  
  <sub>line 1634 · C176 · recomputed from the repository: QuantumDocs.svelte</sub>
- lcp = handshake + download + parse \* 0.4  
  <sub>line 1635 · C177 · recomputed from the repository: QuantumDocs.svelte</sub>
- $`\text{weight} = 180 + 420 + 60 = 660\ \text{KB}`$ … (figures: 150, 3, 450, 8, 9, 587, 1.2, 216, 0.4, 1,123, 2,500, 1,377)  
  <sub>lines 1656–1662 · C181 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" in the Quantum Docs screenshot.  
  <sub>line 1666 · C183 · recomputed from the repository: lcp and headroom in seconds</sub>
- Its source panel cuts the lcp formula off after `parse`; the cell holds… (figure: 0.4)  
  <sub>line 1666 · C178 · recomputed from the repository: QuantumDocs.svelte lcp formula (the screenshot's input box shows it up to `parse`)</sub>
- Performance. The source panel reports how many cells were recomputed and how long it… (figures: 7, 0.10)  
  <sub>lines 1694–1695 · C184 · read off the screenshot: `docs/media/quantum-docs-*.webp` source panel; time depends on the machine</sub>
- The clean-up pass looks each cell up in the order with `includes`, so a recompute is… (figure: 13)  
  <sub>lines 1697–1699 · C167 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Tests. `calc.test.ts` has 28 cases.  
  <sub>line 1701 · C186 · recomputed from the repository: vitest</sub>

## 09 · Data model and formats

- Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute.  
  <sub>lines 1784–1785 · C188 · recomputed from the repository: `src/lib/server/content.ts`: Math.max(1, Math.round(words / WORDS_PER_MINUTE))</sub>
- date: "2026-01-31"  
  <sub>line 1794 · C190 · defined on the page: an example front matter</sub>
- It holds 27 entries: 13 pages, 6 labs, 5 journal entries and 3 case studies.  
  <sub>lines 1803–1804 · C191 · measured (see the methods): the search.json that `npm run build` prerenders</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 1830 · C194 · recomputed from the repository: same as C149</sub>

## 10 · Reference

### 10.1 · Scripts

- `dev` · `vite dev`, at  
  <sub>line 1845 · C259 · published source: Vite documentation: server.port defaults to 5173</sub>
- `preview` · `vite preview`, at  
  <sub>line 1847 · C260 · published source: Vite documentation: preview.port defaults to 4173</sub>
- `test:unit` · `vitest run`: the unit suite, in about 2 s  
  <sub>line 1851 · C199 · read from the GitHub API: `gh run view 50770573784 --json jobs`, step 'npm run test:unit'</sub>
- `test:e2e` · `playwright test`: builds and serves on :4173 (locally it reuses a server…  
  <sub>line 1852 · C023 · recomputed from the repository: `playwright.config.ts` webServer port and reuseExistingServer: !process.env.CI</sub>
- `test` · unit, then browser: a unit failure stops it after about 2 s, before the browser…  
  <sub>line 1853 · C198 · read from the GitHub API: `gh run view 50770573784 --json jobs`, step 'npm run test:unit'</sub>

### 10.4 · Lab parameters

- Pressure iterations · 24 · 1–60  
  <sub>line 1892 · C200 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- Vorticity confinement · 28 · 0–60  
  <sub>line 1893 · C201 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- Dissipation · 0.90 /s · 0–4, step 0.05  
  <sub>line 1894 · C202 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- Splat radius · 0.22 · 0.05–0.8  
  <sub>line 1895 · C203 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- Feed rate F · 0.0367 · 0.01–0.10, step 0.0005  
  <sub>line 1900 · C204 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- Kill rate k · 0.0649 · 0.045–0.070, step 0.0005  
  <sub>line 1901 · C205 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- Solver steps / frame · 14 · 1–32  
  <sub>line 1902 · C206 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- Brush radius · 9 texels · 3–24  
  <sub>line 1903 · C207 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- Tempo · 112 BPM · 70–160  
  <sub>line 1909 · C208 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- Density · 0.45 · 0–1, step 0.05  
  <sub>line 1910 · C209 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- Swing · 8% · 0–30%  
  <sub>line 1911 · C210 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- Seed `0x2a`  
  <sub>line 1913 · C114 · recomputed from the repository: SonicOrbit.svelte defaults: seed</sub>
- Step cells · the default score · 4 × 16 toggle buttons (kick, hat, bass, bell)  
  <sub>line 1915 · C369 · recomputed from the repository: audio/engine.ts VOICES; SonicOrbit.svelte one cell per step</sub>
- Weight · 720 · 100–900, step 10  
  <sub>line 1919 · C211 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- Spring tension · 34 /s² · 2–120  
  <sub>line 1920 · C212 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- Curl turbulence · 0.35 · 0–1.5  
  <sub>line 1921 · C213 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- Velocity kept / s · 6% · 0.5–60%  
  <sub>line 1922 · C214 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- Latency · 450 ms · 0–2,000 ms  
  <sub>line 1925 · C215 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- Packet loss · 10% · 0–60%  
  <sub>line 1926 · C216 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- Duplication · 5% · 0–50%  
  <sub>line 1927 · C217 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- `scripts` · 180 KB · 0–2,000, step 5  
  <sub>line 1932 · C218 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `images` · 420 KB · 0–5,000, step 10  
  <sub>line 1933 · C219 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `fonts` · 60 KB · 0–400, step 5  
  <sub>line 1934 · C220 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `bandwidth` · 9 Mbps · 0.5–100, step 0.5  
  <sub>line 1935 · C221 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `rtt` · 150 ms · 5–600, step 5  
  <sub>line 1936 · C222 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- Formulas · 13 cells · a text field per cell, including the five inputs  
  <sub>line 1937 · C196 · recomputed from the repository: QuantumDocs.svelte definitions (13 cells) and inputs (5)</sub>

## 11 · Performance

- The home page carries no lab engine, each lab adds 10.7–16.7 KB gzip, and the browser…  
  <sub>line 1948 · C223 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- Bytes were measured on 2026-12-22 from `npm run build` and `npm run preview`…  
  <sub>line 1951 · C224 · defined on the page: date of the bundle measurement</sub>
- It opens the home page and each lab, records every script each one requests and gzips… (figure: 9)  
  <sub>lines 1952–1954 · C225 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- Engine markers (`#version 300 es`, `new AudioContext`, …) on `/` · none  
  <sub>line 1962 · C226 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed · < 200 KiB (204,800 characters)  
  <sub>line 1963 · C227 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- Largest Contentful Paint on `/` · < 2,500 ms  
  <sub>line 1965 · C228 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- Cumulative Layout Shift on `/` · < 0.1  
  <sub>line 1966 · C229 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 36 JavaScript files: 166 KB uncompressed (162 KiB), 70.2 KB gzip.  
  <sub>line 1968 · C230 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: the home page</sub>
- Diagram description: Beyond the 70.2 KB gzip of the home page, Holo Cascade loads 12.9 KB, Flicker Field… (figures: 16.7, 12.1, 11.9, 10.7)  
  <sub>line 1987 · C233 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis KB, 0 to 20  
  <sub>line 1990 · C231 · defined on the page: axis range</sub>
- bars: 12.9, 12.9, 16.7, 12.1, 11.9, 10.7  
  <sub>line 1991 · C232 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- Image description: Bar chart of JavaScript each lab loads beyond the home page, in KB gzip: Holo Cascade… (figures: 12.9, 16.7, 12.1, 11.9, 10.7)  
  <sub>line 1999 · C234 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Those per-lab figures overlap, because nine chunks, 9.1 KB gzip together, are shared by…  
  <sub>lines 2004–2005 · C195 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition (sharedByLabs: 9 files)</sub>
- The flow below splits all 163.3 KB of client JavaScript so that every byte is counted once…  
  <sub>lines 2005–2006 · C235 · measured (see the methods): `node docs/tools/measure-bundle.mjs` all</sub>
- Image description: Sankey diagram of 163.3 KB of client JavaScript, gzip: 70.2 KB for the home page and… (figures: 47.8, 45.4, 9.1, 8.0, 7.0, 6.4, 5.5, 4.9, 4.5)  
  <sub>line 2010 · C236 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Drawn with Mermaid sankey-beta and committed as an image, because Mermaid blends sankey… (figures: 163.3, 0.1, 163.4)  
  <sub>line 2013 · C247 · measured (see the methods): `node docs/tools/measure-bundle.mjs`; sum of the rounded parts</sub>
- Home page and runtime · 70.2  
  <sub>line 2020 · C237 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition; same as C236</sub>
- Other pages · 47.8  
  <sub>line 2021 · C238 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Lab chunks · 45.4  
  <sub>line 2022 · C239 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- shared by two or more labs · 9.1  
  <sub>line 2023 · C240 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sonic Orbit · 8.0  
  <sub>line 2024 · C241 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Quantum Docs · 7.0  
  <sub>line 2025 · C242 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Glyph Suite · 6.4  
  <sub>line 2026 · C243 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sense Grid · 5.5  
  <sub>line 2027 · C244 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Flicker Field · 4.9  
  <sub>line 2028 · C245 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Holo Cascade · 4.5  
  <sub>line 2029 · C246 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- `registry.ts` you download one engine, not six  
  <sub>line 2038 · C263 · recomputed from the repository: six entries in `src/lib/components/labs/registry.ts`, each its own `import()`</sub>
- CI. Run 50770573784 on `main` (2026-12-21) took 3 min 40 s. (figure: 50770573784)  
  <sub>lines 2041–2042 · C248 · read from the GitHub API: gh run list</sub>
- CI. Run 50770573784 on `main` (2026-12-21) took 3 min 40 s. (figures: 2026-12-21, 3 min 40 s)  
  <sub>lines 2041–2042 · C249 · read from the GitHub API: gh run view 50770573784 createdAt/updatedAt</sub>
- Diagram description: Checkout and setup-node take 10 s from 2 s, npm ci 4 s from 12 s, check 5 s from 16 s… (figures: 21, 26, 37, 28, 147, 65)  
  <sub>line 2054 · C254 · read from the GitHub API: `gh run view 50770573784 --json jobs`, the same steps</sub>
- Chart title: CI job "verify", run 50770573784 (time from job start)  
  <sub>line 2055 · C250 · read from the GitHub API: gh run view</sub>
- checkout + setup-node (00:00:02, 10s) · npm ci (00:00:12, 4s)  
  <sub>lines 2060–2061 · C251 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check (00:00:16, 5s) · lint (00:00:21, 5s)  
  <sub>lines 2063–2064 · C252 · read from the GitHub API: gh run view steps</sub>
- unit tests (00:00:26, 2s) · playwright install (00:00:28, 37s) · browser suite · build +… (figures: 00:01:05, 147)  
  <sub>lines 2066–2068 · C253 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 28 s into the job, before the browser is installed.  
  <sub>line 2071 · C255 · read from the GitHub API: `gh run view 50770573784 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 2081 · C256 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 2082 · C262 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 50770573784 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 2086 · C261 · read from the GitHub API: the CI run in 11 (gh run list) and the repository owner (git remote)</sub>

## 12 · Quality and correctness

- Diagram description: Then Vitest beside the source, 96 tests.  
  <sub>line 2105 · C268 · recomputed from the repository: vitest</sub>
- ② Vitest · 96 tests  
  <sub>line 2110 · C264 · recomputed from the repository: vitest</sub>
- CRDT 25 seeds × 8 orders · Calc precedence, cycles · Theory Euclid, every 1 ≤ k ≤ n ≤ 32… (figures: 25, 8)  
  <sub>line 2112 · C265 · recomputed from the repository: crdt.test.ts</sub>
- CRDT 25 seeds × 8 orders · Calc precedence, cycles · Theory Euclid, every 1 ≤ k ≤ n ≤ 32… (figures: 1, 32)  
  <sub>line 2112 · C266 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- vite build prerender crawl fails on a broken page link · a11y axe on 27 routes · smoke… (figure: 27)  
  <sub>line 2116 · C326 · recomputed from the repository: `tests/routes.ts`</sub>
- vite build prerender crawl fails on a broken page link · a11y axe on 27 routes · smoke… (figure: 200)  
  <sub>line 2116 · C267 · recomputed from the repository: `tests/smoke.test.ts`</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7.  
  <sub>line 2128 · C269 · recomputed from the repository: `playwright.config.ts` projects</sub>
- local run on 2026-12-22 gave 218 passed and 10 skipped; its duration depends on the… (figure: 147)  
  <sub>lines 2129–2130 · C270 · measured (see the methods): `npx playwright test` on 2026-12-22 (Apple M4); CI run 50770573784, e2e step</sub>
- eight keyboard or audio tests don't run on Pixel 7, and two mobile-menu tests don't run…  
  <sub>lines 2131–2132 · C271 · recomputed from the repository: the Pixel 7 device in `playwright.config.ts`; the eight are six `test.skip` calls (one, `tests/interactions.test.ts`:17, skips the three-test command-palette group; the others are :85, :112, :167, :191 and `tests/labs.test.ts`:101) and the two are `tests/interactions.test.ts`:73 and :182, and `npx playwright test` reports 10 skipped</sub>
- `a11y.test.ts` · 108  
  <sub>line 2136 · C272 · recomputed from the repository: npx playwright test --list</sub>
- `smoke.test.ts` · 58  
  <sub>line 2137 · C273 · recomputed from the repository: npx playwright test --list</sub>
- `interactions.test.ts` · 30  
  <sub>line 2138 · C274 · recomputed from the repository: npx playwright test --list</sub>
- `labs.test.ts` · 16  
  <sub>line 2139 · C275 · recomputed from the repository: npx playwright test --list</sub>
- `performance.test.ts` · 6  
  <sub>line 2140 · C276 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` · 6  
  <sub>line 2141 · C277 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` · 4  
  <sub>line 2142 · C278 · recomputed from the repository: npx playwright test --list</sub>
- All, on both devices · 228  
  <sub>line 2143 · C279 · recomputed from the repository: npx playwright test --list</sub>
- each of the 27 routes in `tests/routes.ts` returns 200  
  <sub>lines 2147–2148 · C280 · recomputed from the repository: `tests/routes.ts`; smoke status</sub>
- Unknown routes return the 404 page.  
  <sub>line 2149 · C281 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## 13 · Accessibility

- The 27 routes in `tests/routes.ts` are checked by axe in both themes, every lab control…  
  <sub>line 2173 · C370 · recomputed from the repository: `tests/routes.ts`</sub>
- on the 27 routes of `tests/routes.ts`, in light and dark, on desktop and Pixel 7: 108…  
  <sub>lines 2176–2178 · C283 · recomputed from the repository: routes × 2 themes × 2 devices</sub>
- The list covers every page type of the 32 pages; three of the five journal entries and…  
  <sub>lines 2179–2180 · C325 · measured (see the methods): `npm run build` pages against `tests/routes.ts`</sub>
- A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light… (figure: 4.5:1)  
  <sub>lines 2209–2210 · C371 · recomputed from the repository: color.test.ts: contrast('#2450e6', '#ffffff') &gt; 4.5</sub>
- Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 2210 · C289 · published source: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` · `#0b0b0c` `#f3f3f4` · 19.7 / 17.7  
  <sub>line 2214 · C284 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` · `#4b4c52` `#a6a7ad` · 8.6 / 8.2  
  <sub>line 2215 · C285 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` · `#6e6f76` `#86878e` · 5.0 / 5.5  
  <sub>line 2216 · C286 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` · `#2450e6` `#7b96ff` · 6.2 / 7.2  
  <sub>line 2217 · C287 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` · `#8b8c93` `#6a6b72` · 3.3 / 3.7, controls only  
  <sub>line 2218 · C288 · recomputed from the repository: tokens.css</sub>

## 14 · Design decisions

- ADR 0001 The client ships no npm runtime dependencies; fonts are self-hosted · every…  
  <sub>line 2228 · C290 · defined on the page: `docs/adr/0001-*.md`</sub>
- ADR 0002 Every live canvas goes through `createSurface` (Glyph Suite's worker mirrors…  
  <sub>line 2229 · C291 · defined on the page: `docs/adr/0002-*.md`</sub>
- ADR 0003 `registry.ts` maps each slug to a dynamic `import()` · the home page carries no…  
  <sub>line 2230 · C292 · defined on the page: `docs/adr/0003-*.md`</sub>
- ADR 0004 A state-based LWW-Map keyed by cell, stamped with hybrid logical clocks ·…  
  <sub>line 2231 · C293 · defined on the page: `docs/adr/0004-*.md`</sub>
- ADR 0005 Vitest beside pure modules; Playwright against the production build ·…  
  <sub>line 2232 · C294 · defined on the page: `docs/adr/0005-*.md`</sub>
- Image description: ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count read…  
  <sub>line 2319 · C282 · defined on the page: `docs/adr/0001`…0005</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 12)  
  <sub>lines 2324–2325 · C295 · recomputed from the repository: tokens.css --columns</sub>
- Components take most of their colours, durations and spacing from tokens by name; their… (figure: 2)  
  <sub>lines 2325–2328 · C372 · recomputed from the repository: component styles, e.g. QuantumDocs.svelte border-radius: 2px</sub>

## 15 · Lineage

- 1891 · Hilbert, space-filling curve · pairing old and new particles by curve rank (8.6 ·…  
  <sub>line 2340 · C296 · published source: footnote `[^hilbert]`</sub>
- 1962 · Kahn, topological sort · recomputing only the affected cells, in order (8.8 ·…  
  <sub>line 2341 · C297 · published source: footnote `[^kahn]`</sub>
- 1972 · Tarjan, strongly connected components · reporting the cells in a cycle (8.8 ·…  
  <sub>line 2342 · C298 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt, top-down operator precedence · the formula parser and its binding powers…  
  <sub>line 2343 · C299 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning, FM synthesis · the bell voice (8.5 · Sonic Orbit)  
  <sub>line 2344 · C300 · published source: footnote `[^chowning]`</sub>
- 1983 · Gray & Scott, autocatalysis · the autocatalytic reaction terms; the diffusion…  
  <sub>line 2345 · C301 · published source: footnote `[^grayscott]`</sub>
- 1993 · Pearson, complex patterns · the (F, k) plane the presets sit in, and the lab's…  
  <sub>line 2346 · C302 · published source: footnote `[^pearson]`</sub>
- 1999 · Stam, Stable Fluids · the unconditionally stable fluid solver (8.3 · Holo Cascade)  
  <sub>line 2347 · C303 · published source: footnote `[^stam]`</sub>
- 2001 · Fedkiw, Stam & Jensen, vorticity confinement · the force that restores small…  
  <sub>line 2348 · C304 · published source: footnote `[^fedkiw]`</sub>
- 2003 · Bjorklund, even timing · the necklaces the closed-form rhythm reproduces (8.5 ·…  
  <sub>line 2349 · C305 · published source: footnote `[^bjorklund]`</sub>
- 2005 · Toussaint, Euclidean rhythms · the four voices' patterns (8.5 · Sonic Orbit)  
  <sub>line 2350 · C306 · published source: footnote `[^toussaint]`</sub>
- 2011 · Shapiro et al., CRDTs · the LWW-Map as a join-semilattice (8.7 · Sense Grid)  
  <sub>line 2351 · C307 · published source: footnote `[^shapiro]`</sub>
- 2013 · Wilson, A Tale of Two Clocks · look-ahead scheduling on the audio clock (8.5 ·…  
  <sub>line 2352 · C308 · published source: footnote `[^wilson]`</sub>
- 2013–2016 · Sims, reaction–diffusion tutorial · the diffusion rates, time step, stencil…  
  <sub>line 2353 · C311 · published source: footnote `[^sims]`: the tutorial page's own copyright line</sub>
- 2014 · Kulkarni et al., hybrid logical clocks · wall time plus a counter, so stamps stay…  
  <sub>line 2354 · C309 · published source: footnote `[^kulkarni]`</sub>
- 2020 · Ottosson, OKLab · the engines' colour ramps and dye hues (8.1 · Surface, 8.3 ·…  
  <sub>line 2355 · C313 · published source: footnote `[^ottosson]`</sub>

## 16 · Codebase

**Full cloc counts.** The README's table keeps files and code lines; the
blank and comment lines are here, per language.

- `src/` without tests: 127 files, 2,028 blank, 699 comment, 14,969 code
  - Svelte: 48 files, 1,362 blank, 194 comment, 9,556 code
  - TypeScript: 61 files, 527 blank, 463 comment, 4,414 code
  - CSS: 3 files, 105 blank, 42 comment, 585 code
  - JSON: 9 files, 0 blank, 0 comment, 255 code
  - Markdown: 5 files, 34 blank, 0 comment, 131 code
  - HTML: 1 file, 0 blank, 0 comment, 28 code
- of which `src/lib/engine`: 19 files, 322 blank, 387 comment, 2,908 code
- Unit tests (`src/**/*.test.ts`): 8 files, 64 blank, 5 comment, 510 code
- Browser tests and route list (`tests/`): 8 files, 74 blank, 14 comment, 481 code

The chapter's entries:

- About 15,000 lines of code in 127 files; the engine folder holds 2,908 of them in 19… (figure: 3,295)  
  <sub>line 2361 · C314 · recomputed from the repository: cloc; non-blank lines of `src/lib/engine`</sub>
- Counted with cloc 2.12 over git-tracked files.  
  <sub>line 2363 · C315 · recomputed from the repository: cloc --version</sub>
- `src/` without tests · 127 · 14,969  
  <sub>line 2368 · C316 · recomputed from the repository: cloc</sub>
- ↳ Svelte · 48 · 9,556  
  <sub>line 2369 · C317 · recomputed from the repository: cloc</sub>
- ↳ TypeScript · 61 · 4,414  
  <sub>line 2370 · C318 · recomputed from the repository: cloc</sub>
- ↳ CSS · 3 · 585  
  <sub>line 2371 · C319 · recomputed from the repository: cloc</sub>
- ↳ JSON, Markdown, HTML · 15 · 414  
  <sub>line 2372 · C320 · recomputed from the repository: cloc</sub>
- ↳ of which `src/lib/engine` · 19 · 2,908  
  <sub>line 2373 · C321 · recomputed from the repository: cloc</sub>
- Unit tests · 8 · 510  
  <sub>line 2374 · C322 · recomputed from the repository: cloc</sub>
- Browser tests and route list (`tests/`) · 8 · 481  
  <sub>line 2375 · C323 · recomputed from the repository: cloc</sub>
- On top of the code, cloc counts 2,028 blank and 699 comment lines in `src/` without… (figures: 322, 387)  
  <sub>lines 2377–2378 · C324 · recomputed from the repository: cloc</sub>
- ├── routes/ 32 pages: 8 template or placeholder, 8 samples  
  <sub>line 2386 · C358 · measured (see the methods): `npm run build` pages; the six template routes plus /privacy and /terms; samples: the journal entries (`src/posts`, `src/content/articles`) and sampleProjects</sub>

## 17 · Development

- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 1)  
  <sub>line 2456 · C327 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 2)  
  <sub>line 2456 · C328 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 3)  
  <sub>line 2456 · C329 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 4)  
  <sub>line 2460 · C330 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 5)  
  <sub>line 2460 · C331 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 6)  
  <sub>line 2460 · C332 · defined on the page: step label</sub>

## 18 · History

- From a first commit with 15 page routes to six lab engines on a shared core, in 285… (figure: 2026-12-21)  
  <sub>line 2515 · C333 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f; git log -1 --date=short ac42e1f</sub>
- Diagram description: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.… (figures: 2025-12-12, 185, 12, 16)  
  <sub>line 2524 · C340 · recomputed from the repository: git log --reverse --date=short ac42e1f and git ls-tree -r 75601bf</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 2526 · C334 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 2529 · C335 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 2530 · C336 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : tokens.css  
  <sub>line 2531 · C337 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 2534 · C338 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2535 · C339 · recomputed from the repository: surface.ts first added</sub>
- Commits per month, from `git log --date=format:%Y-%m` at `ac42e1f` (2026-12-21): 28 in…  
  <sub>lines 2539–2541 · C341 · recomputed from the repository: commit date of ac42e1f</sub>
- 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October and 16 in…  
  <sub>lines 2540–2541 · C348 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Diagram description: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in… (figures: 19, 16, 285)  
  <sub>line 2556 · C346 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Chart title: Commits per month, Nov 2025 – Dec 2026  
  <sub>line 2557 · C342 · defined on the page: chart range</sub>
- x-axis: Nov 25, Dec 25, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26, Dec 26  
  <sub>line 2558 · C343 · defined on the page: month labels</sub>
- y-axis commits, 0 to 220  
  <sub>line 2559 · C344 · defined on the page: axis range</sub>
- line: 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 2560 · C345 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Image description: Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from… (figures: 2026, 17, 19, 16)  
  <sub>line 2568 · C347 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>

## 19 · Roadmap

- A deployment. Choose an adapter and host, and point `url.origin` at the real domain. `mk1.studio`… (figure: 2026-12-22)  
  <sub>lines 2579–2580 · C349 · measured (see the methods): `curl -L https://mk1.studio` got no answer (000) on 2026-12-22</sub>
- the home page's kicker ("We make technology feel inevitable"), its "Selected work"… (figures: 60, 1.1, 72)  
  <sub>lines 2599–2604 · C375 · recomputed from the repository: `src/routes/+page.svelte` projects[].metric</sub>
- the home page's kicker ("We make technology feel inevitable"), its "Selected work"… (figure: 2026)  
  <sub>lines 2599–2604 · C373 · recomputed from the repository: `src/routes/+page.svelte`: 'Open to exceptional teams and selected commissions / 2026'</sub>
- the "Experiment 08 / Elastic topology" caption on a site with six labs…  
  <sub>lines 2601–2602 · C379 · recomputed from the repository: `src/routes/+page.svelte` caption; labs numbered 01 to 06</sub>
- the contact page's kickoff promise, "Studio time" clock, 24-hour reply, "Selected… (figure: 24)  
  <sub>lines 2610–2615 · C374 · recomputed from the repository: `src/routes/contact/+page.svelte`: 'Usually within 24 hours'</sub>
- the contact page's kickoff promise, "Studio time" clock, 24-hour reply, "Selected… (figure: 2026)  
  <sub>lines 2610–2615 · C376 · recomputed from the repository: `src/routes/contact/+page.svelte` Availability</sub>
- the work index's "Selected systems / 2024—2026" and its closing "Have a difficult idea?  
  <sub>lines 2616–2617 · C197 · recomputed from the repository: `src/routes/work/+page.svelte`:11, quoted</sub>
- `docs/audit.md` targets ≥ 95 in every category.  
  <sub>lines 2646–2647 · C350 · recomputed from the repository: `docs/audit.md`</sub>

## 21 · Glossary

- Digest · A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests…  
  <sub>line 2740 · C351 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- FFT · Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency…  
  <sub>line 2744 · C352 · recomputed from the repository: engine.ts fftSize</sub>
- KB, KiB · 1,000 bytes; 1,024 bytes  
  <sub>line 2758 · C353 · defined on the page: unit definitions</sub>
- Laplacian · The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a…  
  <sub>line 2761 · C354 · defined on the page: notation</sub>
- Pearson map · Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map…  
  <sub>line 2769 · C310 · published source: footnote `[^pearson]`</sub>
- Phone · Here, a viewport up to 48 rem (768 px) wide; the labs and the grid overlay…  
  <sub>line 2770 · C377 · recomputed from the repository: glyph/host.ts and SonicOrbit.svelte max-width: 48rem; 48 × 16 px</sub>
- WCAG · Web Content Accessibility Guidelines; the tests check level AA of version 2.2  
  <sub>line 2786 · C355 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## 22 · The Mk series

- "A design-engineering portfolio whose every claim links to its code and, where one exists, to its test or measurement."  
  <sub>line 2799 · C380 · published source: github.com/667700996/Mk.02-React-WebStudio README at commit 7d9f85bd: its tagline (line 14)</sub>
- "A real-time system observatory for the terminal, with a memory."  
  <sub>line 2800 · C378 · published source: github.com/667700996/Mk.03-Rust-SystemMonitor README at commit 9a733e8: its own entry in its series list (line 3232) and its banner alt (line 10)</sub>

## Licence and credits

- Released under the MIT License, © 2025 Hwan.  
  <sub>line 2808 · C381 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische… (figures: 38, 1891)  
  <sub>line 2825 · C382 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)… (figure: 1962)  
  <sub>line 2827 · C383 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing… (figures: 1(2), 1972)  
  <sub>line 2829 · C384 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 2831 · C385 · published source: the published work itself (pratt)</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred… (figures: 38(1), 1983)  
  <sub>line 2833 · C386 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 2835 · C387 · published source: the published work itself (pearson)</sub>
- K. Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives… (figures: 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>line 2837 · C312 · published source: karlsims.com/rd.html, fetched 2026-12-23 (DA=1.0, DB=.5, Δt=1.0, 3×3 stencil centre -1, adjacent .2, diagonals .05, map k .045–.07 and F .01–.1, mitosis f=.0367 k=.0649, coral growth f=.0545 k=.062), checked against reaction/scene.ts presets, FEED_RANGE, KILL_RANGE and the STEP shader</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 2839 · C388 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 2841 · C389 · published source: the published work itself (fedkiw)</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS… (figure: 2003)  
  <sub>line 2843 · C390 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES… (figure: 2005)  
  <sub>line 2845 · C391 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data… (figure: 2011)  
  <sub>line 2847 · C392 · published source: the published work itself (shapiro)</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks… (figure: 2013)  
  <sub>line 2849 · C393 · published source: the published work itself (wilson)</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"… (figures: 21(7), 1973)  
  <sub>line 2851 · C394 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," 2020. Cited in `color.ts`.  
  <sub>line 2853 · C395 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"… (figure: 2014)  
  <sub>line 2855 · C396 · published source: the published work itself (kulkarni)</sub>
