# Evidence for the README

Every figure written in digits in [README.md](../README.md) (pitch names such as A440 and hex digests count as names) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Some diagram titles and descriptions and the series footer
only repeat figures listed elsewhere; those have no entries of their own. The repository figures were recomputed from that evidence
on the date the README's note gives. The others were measured (see
[How the figures were checked](#how-the-figures-were-checked)), are defined on the page, come from a published source or the
GitHub API, are read off a screenshot, or are a version in a name.

480 entries, one for each figure or group of figures on a README line, and 6 for claims made in words (C256, C264, C284, C286, C287, C431). By kind: 301 recomputed from the repository, 62 from a published source, 51 measured (see the methods), 40 defined on the page, 11 read from the GitHub API, 8 read off a screenshot, 5 versions in a name, 1 recomputed and measured (see the methods), 1 measured and read from the GitHub API.

Each entry quotes the README text that holds its figures, naming them in brackets when the quote is cut before them or shared with another entry (a sequence-diagram message names its sender instead), then gives its
README lines and entry id (C001 onwards), the kind of evidence, and where to check it. A figure
that a cut hides is named only in the entry that checks it. Line
numbers refer to the README in the same commit as this page.

## How the figures were checked

- **Machine.** macOS on an Apple M4, Node 22.18.0, npm 11.6.0. The figures
  that depend on it are the browser-suite run, the times and frame rates of
  Holo Cascade's solver, the frame rates and step rates
  in the gallery's readouts, the demo recording, and Quantum Docs' recompute
  time in its screenshot.
- **Bytes.** `npm run build`, then `npm run preview`. Playwright opens `/`
  and each lab page and records every `.js` request; each file is gzipped at
  level 9. A file a lab requests and the home page doesn't counts as
  "beyond the home page". Chunk hashes change with each build, so totals
  move by a few bytes; the README rounds to 0.1 kB.
- **Layout shift.** `npm run build`, then `npm run preview`, then
  `node docs/tools/layout-shift.mjs`. Playwright loads each lab page twice
  with reduced motion, with JavaScript off (the prerendered page) and
  on (the engine loaded), at 1,280 × 900, 1,920 × 1,080 and 390 × 844, and
  prints how much `article.lab` grows in CSS pixels.
- **Tests.** `npx vitest run` and `npx playwright test --list`, per file; the
  pass and skip counts from a full `npx playwright test` on the machine above.
- **Code size.** cloc 2.12 over git-tracked files, tests counted apart. For
  `src/` without tests: `git ls-files src | grep -v '\.test\.ts$' | npx cloc@2.12.0-cloc --list-file=-`;
  for the engines, the same with `src/lib/engine`; for the unit tests,
  `git ls-files 'src/**/*.test.ts'`; for the browser tests, `git ls-files tests`.
  The engine line counts use the colophon's own method
  ([`colophon/+page.server.ts`](../src/routes/colophon/+page.server.ts)):
  non-blank lines of `src/lib/engine/**/*.ts` without tests.
- **History.** `git log` at `ac42e1f`, the commit the README's history
  figures are pinned to.
- **Bundled packages.** `npx vite build --sourcemap`, then the packages under
  `node_modules/` named in the `sources` of the client maps (`svelte`,
  `@sveltejs/kit`, their dependencies `devalue` and `esm-env`, and the Inter
  font) and the fonts behind the files in `assets/` (Inter and IBM Plex Mono,
  imported from CSS). Vite's module-preload helper has no map entry; its
  `vite:preloadError` event marks it in the chunks. Read on 2026-12-23.
- **Pages.** `npm run build`, then the HTML files under
  `.svelte-kit/output/prerendered/pages` plus the two server-rendered routes
  (`/blog`, `/contact`); `search.json` entries counted from the built file.
- **Inverse solver.** `node docs/tools/inverse-proof.mjs` with `gradient`,
  `search`, `words` or `time`, against the production build on port 4173 and
  the machine above, on 2026-12-29. It prints the shaders' error against the
  float64 solver, the searches at equal cost, the words read back by macOS
  Vision (`docs/tools/ocr.swift`, macOS only) and the time to the first
  movement. The times vary with the load on the machine.
- **Drums.** `node docs/tools/drum-proof.mjs` with `shapes`, `twins`,
  `rivals`, `wave` or `lab`, or all five without a word, on the machine above,
  on 2026-12-29. Only `lab` needs the production build on port 4173. Where the
  README gives a range or two times, the script ran twice: once on a quiet
  machine, once with other programs at work.
- **Default score.** `npx vite-node docs/tools/default-score.mjs` prints
  `patternsFor(0.45, 0x2a)`; vite-node comes with Vitest.
- **CI.** Read from the GitHub API: `gh run view 52489190431 --json jobs`,
  step start and end times.
- **Reachability.** `curl -L` with a 20 s timeout; `000` means no answer.
- **Contrast.** WCAG 2.2 relative luminance of the tokens in
  [`tokens.css`](../src/lib/styles/tokens.css), against `--bg`.

## Top of the page

- Node 22.18+ or 23.6+  
  <sub>line 19 · C001 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>
- Svelte 5 runes  
  <sub>line 21 · C002 · version in a name: `package.json` svelte ^5</sub>
- Together they are 6,864 lines of engine source and 40 GLSL shaders, with no runtime…  
  <sub>line 31 · C004 · recomputed and measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); `package.json` has no dependencies field</sub>
- It needs Node 22.18+ or 23.6+; Quick start has the details.  
  <sub>line 40 · C005 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>

## Demo

- Six labs in 25 seconds, each running on its own engine in the production build.  
  <sub>line 44 · C007 · recomputed from the repository: `docs/media/demo.webp` frame durations</sub>
- The recording plays once, for 25 s; reload to replay. Under reduced motion a still of…  
  <sub>line 54 · C008 · recomputed from the repository: `docs/media/demo.webp` frame durations and loop count 1</sub>
- Six takes of `npm run preview`… (figures: 143, 24, 960, 660, 253, 2.5)  
  <sub>line 63 · C409 · defined on the page: capture settings: .readme-work/tools/demo-record.mjs and demo-build.py; browser version from chrome --version</sub>
- Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4…  
  <sub>line 63 · C410 · defined on the page: the browser that recorded the takes: Chrome for Testing 143.0.7499.4</sub>
- Flicker Field uses its Coral preset at 24 solver steps a frame, Sense Grid starts…  
  <sub>line 63 · C411 · defined on the page: the setting used in the recording (the lab's own range is 1-32)</sub>
- The file is 960 × 660, 253 frames, 2.5 MB.  
  <sub>line 63 · C009 · recomputed from the repository: `docs/media/demo.webp` header and size</sub>
- Image description: Eight figures: 6,864 lines of engine source; 40 hand-written GLSL shaders; up to 16,384… (figures: 0, 70, 123, 276, 27)  
  <sub>line 71 · C003 · measured (see the methods): recomputed: colophon count, orbit.ts count, `package.json`, `tests/routes.ts`, `npx vitest run`, `npx playwright test --list`; measured: `node docs/tools/measure-bundle.mjs`</sub>
- \- 6,864 lines of engine source. The colophon counts them from the source; the table in…  
  <sub>line 79 · C390 · recomputed from the repository: the colophon's count (`src/routes/colophon/+page.server.ts`)</sub>
- \- 40 GLSL shaders. The colophon counts them too; the same table in Deep dives splits…  
  <sub>line 80 · C391 · recomputed from the repository: the colophon's count (`src/routes/colophon/+page.server.ts`)</sub>
- \- 16,384 instanced particles. This is the top of the instance ladder in Sonic Orbit.  
  <sub>line 81 · C392 · recomputed from the repository: orbit.ts count default</sub>
- \- 0 runtime dependencies. `package.json` has only `devDependencies`; the client source…  
  <sub>line 82 · C393 · recomputed from the repository: `package.json` has no dependencies field</sub>
- \- 70 kB of home page JavaScript. The size is measured on the production build, gzip; see…  
  <sub>line 83 · C394 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- \- 123 unit tests and 276 browser tests. Quality and correctness describes both suites.  
  <sub>line 84 · C395 · recomputed from the repository: `npx vitest run`, `npx playwright test --list`</sub>
- \- 27 routes checked by axe. Accessibility says how they are checked.  
  <sub>line 85 · C396 · recomputed from the repository: `tests/routes.ts`</sub>
- `evidence.md` lists each figure on this page that is written in digits, with its method… (figure: 2026-12-29)  
  <sub>line 87 · C006 · defined on the page: the date of the last check, as the note gives it</sub>
- kB means 1,000 bytes. KiB (1,024 bytes) appears only where a figure meets a browser…  
  <sub>line 89 · C022 · defined on the page: unit definitions</sub>
- KB, also 1,000 bytes, appears only in figures quoted from the Quantum Docs lab.  
  <sub>line 89 · C397 · defined on the page: unit definition</sub>

## At a glance

- Holo Cascade · Makes ink flow into a word you type: an adjoint of the fluid solver finds… (figure: 32)  
  <sub>line 128 · C012 · recomputed from the repository: colophon method over `src/lib/engine/fluid`</sub>
- Flicker Field · Grows Gray–Scott reaction–diffusion out of the wordmark, with 3 fragment…  
  <sub>line 129 · C013 · recomputed from the repository: reaction/scene.ts</sub>
- Sonic Orbit · Plays a generative score on the audio clock, whose spectrum steers up to… (figures: 16,384, 1, 2)  
  <sub>line 130 · C014 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 2)  
  <sub>line 131 · C447 · recomputed from the repository: colophon method over `src/lib/engine/glyph`</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 9,000)  
  <sub>line 131 · C015 · recomputed from the repository: glyph/host.ts</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 2)  
  <sub>line 134 · C010 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 5)  
  <sub>line 134 · C011 · version in a name: `package.json` svelte ^5</sub>

## Why

- The first architecture decision record, ADR 0001, puts the stance in one line: "A WebGL…  
  <sub>line 145 · C016 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- The replicas converge. `crdt.test.ts` replays 60 deltas in 8 delivery orders for each of… (figure: 25)  
  <sub>line 152 · C017 · recomputed from the repository: crdt.test.ts</sub>
- Axe finds no serious WCAG 2.2 AA violation on 27 routes (`a11y.test.ts`), and the build… (figure: 2.2)  
  <sub>line 153 · C018 · version in a name: `tests/a11y.test.ts` tag wcag22aa</sub>
- Axe finds no serious WCAG 2.2 AA violation on 27 routes (`a11y.test.ts`), and the build… (figure: 27)  
  <sub>line 153 · C412 · recomputed from the repository: `tests/routes.ts`</sub>

## Gallery

- Image description: The corner readouts say Flow / The word and 60 FPS  
  <sub>line 168 · C349 · read off the screenshot: `docs/media/holo-cascade-*.webp` corner readouts</sub>
- Image description: The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.  
  <sub>line 173 · C350 · read off the screenshot: `docs/media/flicker-field-*.webp` corner readouts</sub>
- Flicker Field. The reaction steps an RG32F ping-pong pair with a 9-point Laplacian on a…  
  <sub>line 174 · C356 · recomputed from the repository: reaction/scene.ts RG32F target; the 9-point stencil in its shader</sub>
- Image description: The readouts say Bar 4 · step 09 and 60 FPS.  
  <sub>line 180 · C351 · read off the screenshot: `docs/media/sonic-orbit-*.webp` corner readouts</sub>
- Image description: The readouts say Skin / Strike it and 60 FPS.  
  <sub>line 185 · C352 · read off the screenshot: `docs/media/glyph-suite-*.webp` corner readouts</sub>
- Image description: Sense Grid: replica A and replica B, two grids of 20 × 14 cells with identical colours… (figure: 0)  
  <sub>line 192 · C353 · recomputed from the repository: SenseGrid.svelte COLS and ROWS; the digest and the 0 in flight are read off `docs/media/sense-grid-*.webp`</sub>
- Image description: the 13-cell formula source  
  <sub>line 197 · C181 · recomputed from the repository: QuantumDocs sheet</sub>
- Image description: which reports 7 cells recomputed in 0.10 ms  
  <sub>line 197 · C179 · read off the screenshot: `docs/media/quantum-docs-*.webp`</sub>
- Image description: Quantum Docs: a paragraph whose blue numbers can be dragged, beside the 13-cell formula… (figures: 1.12, 1.38)  
  <sub>line 197 · C176 · recomputed from the repository: same as C185</sub>
- Image description: The home page: the statement 'Digital matter, engineered.' set large on the 12-column…  
  <sub>line 204 · C354 · read off the screenshot: `docs/media/home-*.webp`; tokens.css --columns</sub>
- Image description: The labs index: the heading 'Living web experiments.', a lead, two buttons, the counts… (figures: 04, 02, 00)  
  <sub>line 209 · C186 · recomputed from the repository: `src/modules/labs/index.ts` statuses (LIVE counts production) and `docs/media/labs-light.webp`</sub>
- Image description: The journal index: the heading 'Thoughts on code, craft, and chaos.', category filters… (figure: 5)  
  <sub>line 237 · C187 · measured (see the methods): journal entries in the search.json that `npm run build` prerenders, and `docs/media/journal-light.webp`</sub>
- Sample article. Reading time is counted at 220 words a minute.  
  <sub>line 243 · C183 · recomputed from the repository: `src/lib/server/content.ts`</sub>
- Image description: a caption reading 12 col, 24px gutter, 51px margin, press G to hide.  
  <sub>line 273 · C355 · read off the screenshot: `docs/media/grid-overlay-*.webp` caption</sub>
- Captured from npm run preview with the system colour scheme emulated: desktop at 1,280 ×… (figures: 900, 2, 1,400, 1,680)  
  <sub>line 326 · C357 · defined on the page: capture settings (viewport and device pixel ratio); the stored widths are the files' own (`docs/media/*-light.webp`)</sub>

## Quick start

- The configuration file is TypeScript (`svelte.config.ts`), and Node strips its types… (figures: 23.6, 22, 22.18, 23.0, 23.5)  
  <sub>line 337 · C020 · published source: Node.js 23.6.0 release notes (unflagged) and 22.18.0 release notes (backported); 23.0–23.5 shipped it behind --experimental-strip-types</sub>
- Use Node 22.18 or later on the 22 line, or 23.6 or later; check with `node --version`.  
  <sub>line 337 · C019 · published source: Node.js 23.6.0 and 22.18.0 release notes: type stripping without a flag; `svelte.config.ts` is TypeScript</sub>
- Open <http://localhost:5173> and press ⌘ + K (or Ctrl + K ) to jump to a page, case study…  
  <sub>line 346 · C250 · published source: Vite documentation: server.port defaults to 5173 (vite.config.ts sets no port)</sub>

## Installation

- Node.js · 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in Quick start  
  <sub>line 356 · C021 · published source: Node.js 22.18.0 and 23.6.0 release notes (as C019, C020); .github/workflows/ci.yml node-version for the 22</sub>
- npm run test:e2e # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 372 · C024 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>
- npm run preview # <http://localhost:4173>  
  <sub>line 381 · C251 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>

## Usage

- G · Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin  
  <sub>line 397 · C025 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- ← → ↑ ↓ PgUp PgDn Home End · Step a focused Quantum Docs number ( PgUp and PgDn ×10…  
  <sub>line 401 · C026 · recomputed from the repository: QuantumDocs.svelte key handler</sub>
- In those five labs the controls sit in the Parameters panel next to the stage, or under… (figures: 64, 1,024)  
  <sub>line 414 · C388 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column; 64 rem at the 16 px root</sub>

## Architecture

- On 2026-12-29 all six pages kept their height to the pixel at 1,280 × 900, 1,920 × 1,080… (figures: 390, 844)  
  <sub>line 529 · C424 · measured (see the methods): `node docs/tools/layout-shift.mjs`: article.lab height with JavaScript off against on, +0 for six labs at three sizes</sub>
- Diagram description: The prerendered page paints first, with the whole instrument in it… (figure: 17.7)  
  <sub>line 544 · C028 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>
- import() its own chunk, 17.7 kB gzip  
  <sub>line 554 · C027 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>

## Deep dives

- core surface, colour, random · 237 · 0 · 10  
  <sub>line 593 · C029 · recomputed from the repository: colophon method over the top-level surface.ts, color.ts and random.ts (its 'core' group); Vitest per file</sub>
- gl shared by the GPU labs · 369 · 1 · 5  
  <sub>line 594 · C030 · recomputed from the repository: colophon method over `src/lib/engine/gl`; Vitest per file</sub>
- fluid Holo Cascade · 2,517 · 32 · 7  
  <sub>line 595 · C031 · recomputed from the repository: colophon method over `src/lib/engine/fluid`; Vitest per file</sub>
- reaction Flicker Field · 283 · 3 · —  
  <sub>line 596 · C032 · recomputed from the repository: colophon method over `src/lib/engine/reaction`; Vitest per file</sub>
- audio Sonic Orbit · 592 · 2 · 13  
  <sub>line 597 · C033 · recomputed from the repository: colophon method over `src/lib/engine/audio`; Vitest per file</sub>
- glyph Glyph Suite · 2,023 · 2 · 21  
  <sub>line 598 · C034 · recomputed from the repository: colophon method over `src/lib/engine/glyph`; Vitest per file</sub>
- crdt Sense Grid · 263 · 0 · 34  
  <sub>line 599 · C035 · recomputed from the repository: colophon method over `src/lib/engine/crdt`; Vitest per file</sub>
- calc Quantum Docs · 580 · 0 · 29  
  <sub>line 600 · C036 · recomputed from the repository: colophon method over `src/lib/engine/calc`; Vitest per file</sub>
- ¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's… (figure: 5,975)  
  <sub>line 602 · C038 · recomputed from the repository: cloc over `src/lib/engine` without tests</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figures: 6, 4, 4 search tests)  
  <sub>line 602 · C037 · recomputed from the repository: Vitest per file</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figure: 218)  
  <sub>line 602 · C429 · recomputed from the repository: non-blank lines of `src/lib/engine/fluid/reference.ts`</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figure: 71)  
  <sub>line 602 · C389 · recomputed from the repository: colophon/+page.server.ts regex over `src/lib/engine/**/*.test.ts`</sub>

### Surface

- the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 639 · C039 · recomputed from the repository: glyph.worker.ts</sub>
- The time step is clamped to 1/20 s, and the first frame after a sleep counts as 1/60 s.  
  <sub>line 641 · C358 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- $`\Delta t_0 = \tfrac{1}{60}\,\mathrm{s}`$ … (figures: 1/20, 1, 0)  
  <sub>line 645 · C040 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and… (figure: 500)  
  <sub>line 649 · C041 · recomputed from the repository: surface.ts</sub>
- Limits. Below 20 fps, simulated time falls behind the clock, because each step is clamped.  
  <sub>line 657 · C413 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20</sub>

### GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 695 · C042 · recomputed from the repository: gl/index.ts texel</sub>
- All of it fits in 369 lines, so nothing is hidden behind a library.  
  <sub>line 724 · C414 · recomputed from the repository: non-blank lines of `src/lib/engine/gl/index.ts`</sub>

### Holo Cascade

- The lab makes 60 before the ink moves, and 40 more while it plays…  
  <sub>line 752 · C046 · recomputed from the repository: fluid/writing.ts READY; fluid/spectral.ts attempts</sub>
- ① Forwards · 36 steps  
  <sub>line 760 · C047 · recomputed from the repository: fluid/spectral.ts steps</sub>
- Add the forces f, two per mode · Project ∇·u = 0 · Carry velocity and ink  
  <sub>line 762 · C428 · defined on the page: the incompressibility condition</sub>
- L -- "after 60" --> play[("the ink plays")]:::ink  
  <sub>line 776 · C430 · recomputed from the repository: fluid/writing.ts READY</sub>
- A flow here is 36 steps on a grid of 128 × 80 cells, steered by 262,656 force…  
  <sub>line 791 · C054 · recomputed from the repository: fluid/spectral.ts steps and band; fluid/writing.ts LEVELS (10,240 cells at 16:10); 2 × 36 × modes across × modes up</sub>
- $`\mathbf{w} = T^{\top} V P\,(T\mathbf{u}_k`$  
  <sub>line 797 · C431 · defined on the page: one step of the solver, as fluid/reference.ts states it</sub>
- $`\lambda_{\rho_k} = A^{\top}\lambda_{\rho_{k+1}}`$  
  <sub>line 805 · C432 · defined on the page: the adjoint of that step, derived in fluid/reference.ts and checked by inverse.test.ts</sub>
- $`\nabla\cdot\mathbf{u} = 0`$  
  <sub>line 820 · C043 · defined on the page: incompressibility, the PROJECT pass</sub>
- $`p^{(0)} = 0.8\,p_{\text{prev}}`$ … (figure: 1/4)  
  <sub>line 828 · C044 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- The `ADVECT` shader also applies a dissipation $`d`$: 0.2 /s for velocity, and the… (figure: 0.90)  
  <sub>line 832 · C052 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- $`q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$  
  <sub>line 836 · C045 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells…  
  <sub>line 840 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- Dye is carried at up to 720.  
  <sub>line 840 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue`…  
  <sub>line 840 · C050 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- Cost. An attempt costs about two runs of the fluid: 1.7–2.2 times one run in the medians…  
  <sub>line 842 · C055 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29, several runs</sub>
- On an Apple M4 the ink begins to move a median of 2.4 s after a new word, or 5.5 s when… (figure: 16.7)  
  <sub>line 842 · C056 · measured (see the methods): `node docs/tools/inverse-proof.mjs time`, Apple M4, 2026-12-29: load average 3, then 6–17 and 27–34</sub>
- A slow GPU steps down through three coarser grids, to 48 × 30 cells and 16 steps, which…  
  <sub>line 842 · C433 · recomputed from the repository: fluid/writing.ts LEVELS, the last (1,440 cells at 16:10); `tests/writing.test.ts` passes on SwiftShader</sub>
- In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with… (figure: 24)  
  <sub>line 842 · C051 · recomputed from the repository: fluid/scene.ts passes per frame; HoloCascade.svelte default</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figure: 40)  
  <sub>line 842 · C057 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figures: 128, 107, 91, 76)  
  <sub>line 842 · C053 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- Is the adjoint right? · central differences in float64, in twelve directions · within 1… (figure: 10)  
  <sub>line 848 · C434 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- Do the shaders compute it? · the float64 reference, 48 × 30 cells, every force ·…  
  <sub>line 849 · C435 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29</sub>
- Is the gradient worth its price? · SPSA and a (1+1) evolution strategy, 16 searches in…  
  <sub>line 850 · C436 · measured (see the methods): `node docs/tools/inverse-proof.mjs search`, Apple M4, 2026-12-29: loss 60.30 against 664.85 after 132 runs and 520.20 after 240</sub>
- Does the ink spell the word? · macOS Vision reading the last frame of 22 words · 18 read…  
  <sub>line 851 · C437 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29: 8 of 10 and 10 of 12 read, mean correlation 0.962 and 0.960</sub>
- The parameters were tuned while watching ten of those words, of which 8 are read; of… (figure: 10)  
  <sub>line 853 · C438 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29</sub>
- The loss asks for the right total at every step, and the total still drifts by up to… (figure: 4.2)  
  <sub>line 855 · C439 · measured (see the methods): the ink channel of the solver's own frames, summed over the ten tuned words: +4.2% at most</sub>

### Flicker Field

- Step 9-point L Euler · swap read ⇄ write  
  <sub>line 878 · C078 · recomputed from the repository: reaction/scene.ts</sub>
- pointer brush v → 0.5 u → 0.25  
  <sub>line 880 · C079 · recomputed from the repository: reaction/scene.ts brush</sub>
- Principle. Gray–Scott on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are… (figures: 0, 1)  
  <sub>line 897 · C058 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- $`\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u)`$ …  
  <sub>line 901 · C059 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 905 · C060 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- On the unit grid it approximates $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and… (figure: 0.15)  
  <sub>line 905 · C061 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- $`L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$  
  <sub>line 909 · C062 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figures: 0.01, 0.10, 0.045, 0.070)  
  <sub>line 913 · C063 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figure: 5)  
  <sub>line 913 · C064 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Diagram description: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300… (figures: 0.0620, 0.0780, 0.0610, 0.0980, 0.0555)  
  <sub>line 919 · C077 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>line 923 · C065 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Coral: [0.50, 0.66]  
  <sub>line 924 · C067 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>line 925 · C069 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Solitons: [0.25, 0.66]  
  <sub>line 926 · C071 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Worms: [0.73, 0.63]  
  <sub>line 927 · C073 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Bubbles: [0.93, 0.43]  
  <sub>line 928 · C075 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Mitosis · 0.0367 · 0.0649  
  <sub>line 933 · C066 · recomputed from the repository: reaction/scene.ts presets</sub>
- Coral · 0.0545 · 0.0620  
  <sub>line 934 · C068 · recomputed from the repository: reaction/scene.ts presets</sub>
- Labyrinth · 0.0290 · 0.0570  
  <sub>line 935 · C070 · recomputed from the repository: reaction/scene.ts presets</sub>
- Solitons · 0.0300 · 0.0620  
  <sub>line 936 · C072 · recomputed from the repository: reaction/scene.ts presets</sub>
- Worms · 0.0780 · 0.0610  
  <sub>line 937 · C074 · recomputed from the repository: reaction/scene.ts presets</sub>
- Bubbles · 0.0980 · 0.0555  
  <sub>line 938 · C076 · recomputed from the repository: reaction/scene.ts presets</sub>
- The state texture is `RG32F` wherever the GPU can render to it, and `RG16F` elsewhere.  
  <sub>line 940 · C080 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- Cost. 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the… (figures: 2,400, 600, 1,200)  
  <sub>line 942 · C081 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>
- Limits. The grid has one texel for every two CSS pixels and is at most 640 texels wide.  
  <sub>line 946 · C415 · recomputed from the repository: reaction/scene.ts grid clamp</sub>

### Sonic Orbit

- A generative score whose rhythm holds through main-thread stalls of up to 95 ms, with…  
  <sub>line 954 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Diagram description: A 25 ms timer asks the audio engine which steps fall in the next… (figures: 95, 120)  
  <sub>line 965 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Participant: setInterval 25 ms  
  <sub>line 966 · C099 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>line 974 · C100 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>line 977 · C101 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms and the groove still holds  
  <sub>line 984 · C102 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a… (figures: 1, 3.5, 0, 3.2)  
  <sub>line 994 · C082 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- Voices: The bell is two-operator FM: a sine modulator at 3.5 times the carrier frequency…  
  <sub>line 996 · C093 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s…  
  <sub>line 996 · C094 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- $`f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)`$ … (figures: 2, 2.2)  
  <sub>line 1000 · C095 · recomputed from the repository: audio/engine.ts bell</sub>
- Two clocks: Following Chris Wilson's A Tale of Two Clocks, a timer fires every 25 ms. It… (figure: 120)  
  <sub>line 1004 · C096 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figures: 60, 4)  
  <sub>line 1004 · C097 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figure: 0)  
  <sub>line 1004 · C116 · defined on the page: the index the formula uses</sub>
- $`\text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}`$ … (figure: 1)  
  <sub>line 1008 · C098 · recomputed from the repository: audio/engine.ts #schedule</sub>
- The windows overlap, so a tick up to 95 ms late (look-ahead minus one tick) leaves no gap.  
  <sub>line 1014 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$)… (figures: 60, 25)  
  <sub>line 1014 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- The chart shows the first ticks at the default 112 BPM, with swing at 0 so the… (figures: 60, 4, 112, 134)  
  <sub>line 1016 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once and schedules step i =… (figures: 0, 60)  
  <sub>line 1027 · C112 · recomputed from the repository: same as C113</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once… (figure: 95)  
  <sub>line 1027 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Chart title: Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1028 · C109 · recomputed from the repository: tempo</sub>
- Windows · 120 ms · start() at 0 (0, 120ms) · tick at 25 (25, 120ms) · tick at 50 (50… (figures: 120, 75, 100, 200, 220, 225)  
  <sub>lines 1032–1038 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() (60, 0ms) · i = 1, scheduled by tick 75 (194, 0ms) · i = 2… (figures: 225, 328, 0)  
  <sub>lines 1040–1042 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1053 · C115 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of this…  
  <sub>line 1055 · C113 · recomputed from the repository: SonicOrbit.svelte defaults; the banner draws DEFAULT_SCORE (`docs/media/tools/svgs.py`:118)</sub>
- kick E(4,16) x... x... x... x...  
  <sub>line 1059 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- hat E(9,16), rotated 2 x.x. x.xx .x.x .xx.  
  <sub>line 1060 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bass E(5,16), seeded rotation ..x. .x.. x..x ..x.  
  <sub>line 1061 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bell E(6,16), seeded rotation .x.. x..x .x.. x..x  
  <sub>line 1062 · C120 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Orbits: Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for…  
  <sub>line 1065 · C121 · recomputed from the repository: orbit.ts seeds</sub>
- $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every… (figure: 7)  
  <sub>line 1065 · C122 · recomputed from the repository: orbit.ts VERTEX; orbit.ts pulse decay</sub>
- $`\omega = 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)`$ … (figures: 2, 0.16, 0.84, 1, 0.22, 0.08)  
  <sub>line 1069 · C123 · recomputed from the repository: orbit.ts VERTEX</sub>
- Kick sine 150 → 42 Hz  
  <sub>line 1082 · C083 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise high-pass 7.8 kHz  
  <sub>line 1083 · C084 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>line 1085 · C085 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>line 1086 · C086 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus · 0.8  
  <sub>line 1087 · C087 · recomputed from the repository: audio/engine.ts</sub>
- send · 0.45  
  <sub>line 1088 · C088 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR 3.2 s  
  <sub>line 1089 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>line 1090 · C090 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser FFT 512  
  <sub>line 1092 · C091 · recomputed from the repository: audio/engine.ts</sub>
- up to 16,384 particles 256-bin spectrum each frame  
  <sub>line 1094 · C092 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- Cost. One `drawArraysInstanced` call draws every particle; the quad's corners come from… (figure: 256)  
  <sub>line 1107 · C127 · recomputed from the repository: fftSize/2</sub>
- Diagram description: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to… (figures: 16,384, 45, 1,024)  
  <sub>line 1113 · C126 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor · 2,048 · 4,096 start · 8,192 · 16,384 full  
  <sub>line 1114 · C124 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- Instances. One step right (×2) after two samples at or above 58 fps; one step left (½)… (figure: 45)  
  <sub>line 1119 · C125 · recomputed from the repository: orbit.ts thresholds</sub>
- On a phone the ladder's ceiling is 8,192 (`SonicOrbit.svelte`).  
  <sub>line 1121 · C128 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- Tests. `theory.test.ts` checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic…  
  <sub>line 1123 · C129 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- Limits. A stall longer than 95 ms can be heard: the scheduler then books steps at times…  
  <sub>line 1125 · C416 · recomputed from the repository: audio/engine.ts: LOOKAHEAD 0.12 s minus TICK_MS 25</sub>

### Glyph Suite

- Skins, one per connected piece · Matrix, outline cut into the cells · Factorise A = LDLᵀ… (figure: 40)  
  <sub>line 1148 · C134 · recomputed from the repository: `src/lib/engine/glyph/drum.ts` MODES</sub>
- In 1966 Mark Kac asked whether the pitches also fix the shape.  
  <sub>line 1168 · C448 · published source: Crossref, doi:10.2307/2313748</sub>
- $`-\nabla^2\varphi_k = \lambda_k`$  
  <sub>line 1174 · C449 · defined on the page: the equation of a skin held along its outline, and the sum that drum.ts and strike.ts take</sub>
- The picture runs 60 times slower than the sound.  
  <sub>line 1178 · C450 · recomputed from the repository: glyph/drum.ts SLOWER</sub>
- It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to… (figure: 15.3)  
  <sub>line 1184 · C451 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29</sub>
- While the count is higher than the number found, the search goes on, for up to 12 rounds.  
  <sub>line 1186 · C452 · recomputed from the repository: glyph/membrane.ts modes()</sub>
- $`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$  
  <sub>line 1192 · C132 · recomputed from the repository: glyph/field.ts</sub>
- $`\psi = \sin(a + t)\cos(b - 0.7t)`$ … (figures: 1/2, 1.3)  
  <sub>line 1192 · C131 · recomputed from the repository: glyph/field.ts comment</sub>
- There $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds.  
  <sub>line 1196 · C130 · recomputed from the repository: glyph/field.ts curl()</sub>
- $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is… (figure: 0)  
  <sub>line 1196 · C133 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- Cost. On an Apple M4 a word takes a median of 0.5 s to solve, over 22 words, or 1.1 s…  
  <sub>line 1198 · C453 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 490 ms and 1,091 ms</sub>
- The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes.  
  <sub>line 1198 · C454 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: 12,072 to 12,500 points</sub>
- A blow then costs the page a median of 7–11 ms, most of it for the sound. The first one… (figure: 0.1–0)  
  <sub>line 1198 · C455 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 6.6 and 10.5 ms, first blow 111 and 231 ms</sub>
- Frames stay at a median of 16.7 ms while the letters ring.  
  <sub>line 1198 · C456 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29</sub>
- Drum's code is 13.5 kB gzip and arrives only when you open the mode.  
  <sub>line 1198 · C457 · measured (see the methods): `node docs/tools/measure-bundle.mjs` openingDrum</sub>
- Swarm draws 9,000 particles, or 5,000 on a phone, as squares with `fillRect`, one call…  
  <sub>line 1198 · C135 · recomputed from the repository: glyph/host.ts (phone: max-width 48rem)</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figure: 10,000)  
  <sub>line 1204 · C459 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: 10,000 and 9,856 points</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figures: 0.01, 20, 0.2)  
  <sub>line 1204 · C460 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.0082% and -0.0087%; worst of 20, 0.198% and 0.194%; order 2.00 and 1.99</sub>
- Do the twins match? · each other, and the six pitches that Driscoll published · 40… (figures: 0.03, 0.11, 35)  
  <sub>line 1205 · C461 · measured (see the methods): `node docs/tools/drum-proof.mjs twins`, Apple M4, 2026-12-29: 0.0255%, 0.105% and 34.5%</sub>
- Is a pitch missed? · the count of signs, in every letter of 22 words · none  
  <sub>line 1206 · C462 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: missed 0 in each word</sub>
- Does it sound like the wave? · the wave equation on the same grid, stepped through time… (figures: 12, 0.03)  
  <sub>line 1207 · C463 · measured (see the methods): `node docs/tools/drum-proof.mjs wave`, Apple M4, 2026-12-29: within 0.025 of a bin</sub>
- Is the inverse worth it? · the same Lanczos iteration on the matrix itself · 13–21 times…  
  <sub>line 1208 · C464 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29, two runs: 12.7 to 20.9 times</sub>
- unit steps on 2², 4², 16² and 64² grids…  
  <sub>line 1210 · C136 · recomputed from the repository: hilbert.test.ts</sub>
- Limits. Corners that point inwards are solved less exactly: the lowest pitch of an L is… (figures: 0.14, 10,800)  
  <sub>line 1212 · C465 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.1445%</sub>

### Sense Grid

- write(3,4) = blue, stamp w₁  
  <sub>line 1237 · C139 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- write(3,4) = red, stamp w₂ > w₁  
  <sub>line 1239 · C140 · defined on the page: illustrative write</sub>
- $`\max(c, c_r) + 1 ,\; w' = w = w_r`$ … (figures: 1, 0)  
  <sub>line 1261 · C138 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- $`(p,\ 0) ,\; p > w`$ … (figure: 1)  
  <sub>line 1261 · C137 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the… (figure: 0)  
  <sub>line 1267 · C144 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8 wall · ms since epoch · base 36 · 9 digits · 9 : · 10-13 counter · base 36 · 4… (figures: 14, 15)  
  <sub>lines 1275–1279 · C145 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- Image description: HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a… (figures: 10, 13, 36, 14, 15)  
  <sub>line 1289 · C146 · recomputed from the repository: same as C152</sub>
- delta {5,6}  
  <sub>line 1304 · C417 · defined on the page: an illustrative cell</sub>
- lost (loss 10%)  
  <sub>line 1305 · C141 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- delta {7,8}  
  <sub>line 1306 · C418 · defined on the page: an illustrative cell</sub>
- delivered twice (duplication 5%)  
  <sub>line 1307 · C142 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- loop anti-entropy every 1.5 s  
  <sub>line 1309 · C143 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- the lost {5,6} arrives  
  <sub>line 1311 · C419 · defined on the page: the same illustrative cell</sub>
- Anti-entropy resends the full state, at most 20 × 14 = 280 entries.  
  <sub>line 1363 · C147 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- Tests. `crdt.test.ts` has 34 cases.  
  <sub>line 1365 · C148 · recomputed from the repository: vitest</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with…  
  <sub>line 1365 · C149 · recomputed from the repository: crdt.test.ts</sub>
- Three replicas converge after 35% loss, 20% duplication and a partition, once…  
  <sub>line 1365 · C150 · recomputed from the repository: crdt.test.ts three-replica test</sub>

### Quantum Docs

- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node  
  <sub>line 1387 · C160 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- 10 · `a ? b : c` · right  
  <sub>line 1410 · C151 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 · `or` · left  
  <sub>line 1411 · C152 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 · `and` · left  
  <sub>line 1412 · C153 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 · `==` `!=` · left  
  <sub>line 1413 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 · `<` `<=` `>` `>=` · left  
  <sub>line 1414 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 · `+` `-` · left  
  <sub>line 1415 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 · `*` `/` `%` · left  
  <sub>line 1416 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 · unary `-a`, `+a`, `not a` · prefix  
  <sub>line 1417 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 · `^` · right, above unary  
  <sub>line 1418 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- Structure. The flowchart shows the 13 cells of the document's sheet.  
  <sub>line 1422 · C161 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and… (figure: 2,500)  
  <sub>line 1428 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9… (figure: 4,000)  
  <sub>line 1428 · C174 · recomputed from the repository: QuantumDocs.svelte verdict formula</sub>
- scripts · 180 KB  
  <sub>line 1429 · C162 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- images · 420 KB  
  <sub>line 1430 · C163 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- fonts · 60 KB  
  <sub>line 1431 · C164 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- bandwidth 9 Mbps  
  <sub>line 1432 · C165 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- rtt · 150 ms  
  <sub>line 1433 · C166 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- constant budget 2,500 ms  
  <sub>line 1434 · C167 · recomputed from the repository: QuantumDocs.svelte</sub>
- handshake = rtt \* 3  
  <sub>line 1436 · C168 · recomputed from the repository: QuantumDocs.svelte</sub>
- download = weight \* 8 / bandwidth  
  <sub>line 1437 · C169 · recomputed from the repository: QuantumDocs.svelte</sub>
- parse = scripts \* 1.2  
  <sub>line 1438 · C170 · recomputed from the repository: QuantumDocs.svelte</sub>
- lcp = handshake + download + parse \* 0.4  
  <sub>line 1439 · C171 · recomputed from the repository: QuantumDocs.svelte</sub>
- $`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$  
  <sub>line 1459 · C175 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" in the Quantum Docs screenshot.  
  <sub>line 1463 · C177 · recomputed from the repository: lcp and headroom in seconds</sub>
- Its source panel cuts the lcp formula off after `parse`; the cell holds… (figure: 0.4)  
  <sub>line 1463 · C172 · recomputed from the repository: QuantumDocs.svelte lcp formula (the screenshot's input box shows it up to `parse`)</sub>
- Cost. The source panel reports how many cells were recomputed and how long it took: 7… (figure: 0.10)  
  <sub>line 1491 · C178 · read off the screenshot: `docs/media/quantum-docs-*.webp` source panel; time depends on the machine</sub>
- Tests. `calc.test.ts` has 29 cases.  
  <sub>line 1493 · C180 · recomputed from the repository: vitest</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one… (figure: 13)  
  <sub>line 1495 · C426 · measured (see the methods): a chain of n cells in Node 22: 2,000 cells compute, 4,000 throw RangeError; QuantumDocs.svelte sheet definition</sub>

## Data model and formats

- Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute.  
  <sub>line 1593 · C182 · recomputed from the repository: `src/lib/server/content.ts`: Math.max(1, Math.round(words / WORDS_PER_MINUTE))</sub>
- date: "2026-01-31"  
  <sub>line 1598 · C184 · defined on the page: an example front matter</sub>
- It holds 27 entries: 13 pages, 6 labs, 5 journal entries and 3 case studies.  
  <sub>line 1607 · C185 · measured (see the methods): the search.json that `npm run build` prerenders</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 1629 · C188 · recomputed from the repository: same as C151</sub>

## Reference

### Scripts

- `dev` · `vite dev`, at <http://localhost:5173>  
  <sub>line 1643 · C252 · published source: Vite documentation: server.port defaults to 5173</sub>
- `preview` · `vite preview`, at <http://localhost:4173>  
  <sub>line 1645 · C253 · published source: Vite documentation: preview.port defaults to 4173</sub>
- `test:unit` · `vitest run`: the unit suite, in about 2 s  
  <sub>line 1649 · C193 · read from the GitHub API: `gh run view 52489190431 --json jobs`, step 'npm run test:unit'</sub>
- `test:e2e` · `playwright test`: builds and serves on :4173 (locally it reuses a server…  
  <sub>line 1650 · C023 · recomputed from the repository: `playwright.config.ts` webServer port and reuseExistingServer: !process.env.CI</sub>
- `test` · unit, then browser: a unit failure stops it after about 2 s, before the browser…  
  <sub>line 1651 · C192 · read from the GitHub API: `gh run view 52489190431 --json jobs`, step 'npm run test:unit'</sub>

### Lab parameters

- Steps per second · 9 · Range 1–30  
  <sub>line 1697 · C440 · recomputed from the repository: HoloCascade.svelte</sub>
- Pressure iterations · 24 · Range 1–60  
  <sub>line 1701 · C194 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- Vorticity confinement · 28 · Range 0–60  
  <sub>line 1702 · C195 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- Dissipation · 0.90 /s · Range 0–4, step 0.05  
  <sub>line 1703 · C196 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- Splat radius · 0.22 · Range 0.05–0.8  
  <sub>line 1704 · C197 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- Feed rate F · 0.0367 · Range 0.01–0.10, step 0.0005  
  <sub>line 1709 · C198 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- Kill rate k · 0.0649 · Range 0.045–0.070, step 0.0005  
  <sub>line 1710 · C199 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- Solver steps / frame · 14 · Range 1–32  
  <sub>line 1711 · C200 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- Brush radius · 9 texels · Range 3–24  
  <sub>line 1712 · C201 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- Tempo · 112 BPM · Range 70–160  
  <sub>line 1718 · C202 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- Density · 0.45 · Range 0–1, step 0.05  
  <sub>line 1719 · C203 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- Swing · 8% · Range 0–30%  
  <sub>line 1720 · C204 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- Seed · `0x2a` · Button "New seed": a random seed  
  <sub>line 1722 · C114 · recomputed from the repository: SonicOrbit.svelte defaults: seed</sub>
- Step cells · the default score · 4 × 16 toggle buttons (kick, hat, bass, bell)  
  <sub>line 1724 · C359 · recomputed from the repository: audio/engine.ts VOICES; SonicOrbit.svelte one cell per step</sub>
- Weight · 720 · Range 100–900, step 10  
  <sub>line 1729 · C205 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- Spring tension · 34 /s² · Range 2–120  
  <sub>line 1730 · C206 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- Curl turbulence · 0.35 · Range 0–1.5  
  <sub>line 1731 · C207 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- Velocity kept / s · 6% · Range 0.5–60%, step 0.5%  
  <sub>line 1732 · C208 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- Lowest pitch · 82 Hz · Range 40–220  
  <sub>line 1735 · C466 · recomputed from the repository: GlyphSuite.svelte</sub>
- Ring · 0.70 s · Range 0.1–2, step 0.05  
  <sub>line 1736 · C467 · recomputed from the repository: GlyphSuite.svelte</sub>
- Mallet · felt · Range 0–1, step 0.05: from stick through felt to palm  
  <sub>line 1737 · C468 · recomputed from the repository: GlyphSuite.svelte</sub>
- One mode alone · off · Range 0–40: shows where one mode rests  
  <sub>line 1738 · C469 · recomputed from the repository: GlyphSuite.svelte</sub>
- Latency · 450 ms · Range 0–2,000 ms, step 10  
  <sub>line 1742 · C209 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- Packet loss · 10% · Range 0–60%  
  <sub>line 1743 · C210 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- Duplication · 5% · Range 0–50%  
  <sub>line 1744 · C211 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- `scripts` · 180 KB · Range 0–2,000, step 5  
  <sub>line 1749 · C212 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `images` · 420 KB · Range 0–5,000, step 10  
  <sub>line 1750 · C213 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `fonts` · 60 KB · Range 0–400, step 5  
  <sub>line 1751 · C214 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `bandwidth` · 9 Mbps · Range 0.5–100, step 0.5  
  <sub>line 1752 · C215 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `rtt` · 150 ms · Range 5–600, step 5  
  <sub>line 1753 · C216 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- Formulas · 13 cells · A text field per cell, including the five inputs  
  <sub>line 1754 · C190 · recomputed from the repository: QuantumDocs.svelte definitions (13 cells) and inputs (5)</sub>

## Performance

- The home page carries no lab engine, and opening a lab adds 9.9–26.5 kB gzip.  
  <sub>line 1765 · C217 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- Bytes were measured on 2026-12-29 from `npm run build` and `npm run preview` with…  
  <sub>line 1770 · C218 · defined on the page: date of the bundle measurement</sub>
- It opens the home page and each lab, records every script each one requests and gzips… (figure: 9)  
  <sub>line 1770 · C219 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- Engine markers (`#version 300 es`, `new AudioContext`, …) on `/` · none  
  <sub>line 1776 · C220 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed · < 200 KiB (204,800 characters)  
  <sub>line 1777 · C221 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- Height each lab page gains when its engine starts · 0 px  
  <sub>line 1779 · C425 · recomputed from the repository: `tests/performance.test.ts`: prerendered height equals the running height on each lab route</sub>
- Largest Contentful Paint on `/` · < 2,500 ms  
  <sub>line 1780 · C222 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- Cumulative Layout Shift on `/` · < 0.1  
  <sub>line 1781 · C223 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 36 JavaScript files: 166 kB uncompressed (163 KiB), 70.3 kB gzip.  
  <sub>line 1785 · C224 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: the home page</sub>
- Diagram description: Beyond the 70.3 kB gzip of the home page, Holo Cascade loads 26.5 kB, Flicker Field… (figures: 12.7, 16.7, 15.7, 11.4, 9.9)  
  <sub>line 1803 · C227 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis kB, 0 to 30  
  <sub>line 1806 · C225 · defined on the page: axis range</sub>
- bars: 26.5, 12.7, 16.7, 15.7, 11.4, 9.9  
  <sub>line 1807 · C226 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- Image description: Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: Holo Cascade… (figures: 26.5, 12.7, 16.7, 15.7, 11.4, 9.9)  
  <sub>line 1817 · C228 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite's Drum mode adds 13.5 kB more when you open it.  
  <sub>line 1822 · C458 · measured (see the methods): `node docs/tools/measure-bundle.mjs` openingDrum</sub>
- The per-lab figures overlap, because eleven chunks, 9.5 kB gzip together, are shared by…  
  <sub>line 1822 · C189 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition (sharedByLabs: 11 files)</sub>
- The flow diagram splits all 192.4 kB of client JavaScript so that every byte is counted…  
  <sub>line 1822 · C229 · measured (see the methods): `node docs/tools/measure-bundle.mjs` all</sub>
- Image description: Sankey diagram of 192.4 kB of client JavaScript, gzip: 70.3 kB for the home page and… (figures: 47.7, 74.4, 9.5)  
  <sub>line 1826 · C230 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Home page and runtime · 70.3  
  <sub>line 1838 · C231 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition; same as C238</sub>
- Other pages · 47.7  
  <sub>line 1839 · C232 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Lab chunks · 74.4  
  <sub>line 1840 · C233 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Glyph Suite, Drum included · 22.2  
  <sub>line 1841 · C237 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Holo Cascade · 17.7  
  <sub>line 1842 · C240 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- shared by two or more labs · 9.5  
  <sub>line 1843 · C234 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sonic Orbit · 7.7  
  <sub>line 1844 · C235 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Quantum Docs · 6.9  
  <sub>line 1845 · C236 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sense Grid · 5.5  
  <sub>line 1846 · C238 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Flicker Field · 4.9  
  <sub>line 1847 · C239 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- One `import()` per lab, in `registry.ts` · you download one engine, not six  
  <sub>line 1855 · C256 · recomputed from the repository: six entries in `src/lib/components/labs/registry.ts`, each its own `import()`</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 52489190431)  
  <sub>line 1858 · C241 · read from the GitHub API: gh run list</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figures: 2026-12-29, 14 min 51 s)  
  <sub>line 1858 · C242 · read from the GitHub API: gh run view 52489190431 createdAt/updatedAt</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 260)  
  <sub>line 1858 · C446 · measured (see the methods): the reporter's summary in that run's log: 246 passed, 14 skipped</sub>
- Diagram description: Checkout and setup-node take 2 s from 2 s, npm ci 3 s from 4 s, check 6 s from 7 s, lint… (figures: 7, 13, 2, 20, 22, 842, 44)  
  <sub>line 1869 · C247 · read from the GitHub API: `gh run view 52489190431 --json jobs`, the same steps</sub>
- Chart title: CI job "verify", run 52489190431 (time from job start)  
  <sub>line 1870 · C243 · read from the GitHub API: gh run view</sub>
- checkout + setup-node (00:00:02, 2s) · npm ci (00:00:04, 3s)  
  <sub>lines 1875–1876 · C244 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check (00:00:07, 6s) · lint (00:00:13, 7s)  
  <sub>lines 1878–1879 · C245 · read from the GitHub API: gh run view steps</sub>
- unit tests (00:00:20, 2s) · playwright install (00:00:22, 22s) · browser suite · build +… (figures: 00:00:44, 842)  
  <sub>lines 1881–1883 · C246 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 22 s into the job, before the browser is installed.  
  <sub>line 1886 · C248 · read from the GitHub API: `gh run view 52489190431 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 1896 · C249 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 1897 · C255 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 52489190431 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 1901 · C254 · read from the GitHub API: the CI run in 11 (gh run list) and the repository owner (git remote)</sub>

## Quality and correctness

- 123 unit tests check the maths beside the source, and 276 browser tests check the built…  
  <sub>line 1912 · C420 · recomputed from the repository: `npx playwright test --list`</sub>
- Diagram description: Then Vitest beside the source, 123 tests.  
  <sub>line 1922 · C261 · recomputed from the repository: vitest</sub>
- ② Vitest · 123 tests fluid adjoint, 12 directions drums of known pitch CRDT, 25 seeds ×… (figure: 123)  
  <sub>line 1924 · C257 · recomputed from the repository: vitest</sub>
- ② Vitest · 123 tests fluid adjoint, 12 directions drums of known pitch CRDT, 25 seeds ×… (figure: 12)  
  <sub>line 1924 · C427 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- ② Vitest · 123 tests fluid adjoint, 12 directions drums of known pitch CRDT, 25 seeds ×… (figures: 25, 8)  
  <sub>line 1924 · C258 · recomputed from the repository: crdt.test.ts</sub>
- ② Vitest · 123 tests fluid adjoint, 12 directions drums of known pitch CRDT, 25 seeds ×… (figures: 1, 32)  
  <sub>line 1924 · C259 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- ④ Playwright · 276 tests a11y, axe on 27 routes smoke, 200 and one h1 labs, frames and… (figure: 276)  
  <sub>line 1926 · C423 · recomputed from the repository: `npx playwright test --list`</sub>
- ④ Playwright · 276 tests a11y, axe on 27 routes smoke, 200 and one h1 labs, frames and… (figure: 27)  
  <sub>line 1926 · C318 · recomputed from the repository: `tests/routes.ts`</sub>
- ④ Playwright · 276 tests a11y, axe on 27 routes smoke, 200 and one h1 labs, frames and… (figure: 200)  
  <sub>line 1926 · C260 · recomputed from the repository: `tests/smoke.test.ts`</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7.  
  <sub>line 1933 · C262 · recomputed from the repository: `playwright.config.ts` projects</sub>
- A full local run on 2026-12-29 gave 262 passed and 14 skipped; its duration depends on… (figure: 842)  
  <sub>line 1933 · C263 · measured (see the methods) and read from the GitHub API: `npx playwright test` on 2026-12-29 (Apple M4); CI run 52489190431, e2e step</sub>
- The skips are declared: twelve tests of keys, audio or the ink solver do not run on…  
  <sub>line 1933 · C264 · recomputed from the repository: the Pixel 7 device in `playwright.config.ts`; the twelve are the six `test.skip` calls for isMobile (one, `tests/interactions.test.ts`:17, skips the three-test command-palette group; the others are :85, :112, :167, :191 and `tests/labs.test.ts`:141) and the four `once()` tests of `tests/writing.test.ts`; the two mobile-menu tests are `tests/interactions.test.ts`:73 and :182; `npx playwright test` reports 14 skipped</sub>
- `a11y.test.ts` · 108  
  <sub>line 1937 · C265 · recomputed from the repository: npx playwright test --list</sub>
- `smoke.test.ts` · 58  
  <sub>line 1938 · C266 · recomputed from the repository: npx playwright test --list</sub>
- `interactions.test.ts` · 30  
  <sub>line 1939 · C267 · recomputed from the repository: npx playwright test --list</sub>
- `labs.test.ts` · 24  
  <sub>line 1940 · C268 · recomputed from the repository: npx playwright test --list</sub>
- `writing.test.ts` · 22  
  <sub>line 1941 · C441 · recomputed from the repository: npx playwright test --list</sub>
- `drum.test.ts` · 16  
  <sub>line 1942 · C470 · recomputed from the repository: npx playwright test --list</sub>
- `performance.test.ts` · 8  
  <sub>line 1943 · C269 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` · 6  
  <sub>line 1944 · C270 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` · 4  
  <sub>line 1945 · C271 · recomputed from the repository: npx playwright test --list</sub>
- All, on both devices · 276  
  <sub>line 1946 · C272 · recomputed from the repository: npx playwright test --list</sub>
- Smoke. In `smoke.test.ts`, each of the 27 routes in `routes.ts` returns 200, has exactly…  
  <sub>line 1950 · C273 · recomputed from the repository: `tests/routes.ts`; smoke status</sub>
- Unknown routes return the 404 page.  
  <sub>line 1950 · C274 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## Accessibility

- The browser suite also runs axe on 27 routes in both themes, and under reduced motion…  
  <sub>line 1973 · C360 · recomputed from the repository: `tests/routes.ts`</sub>
- Automated. `a11y.test.ts` runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`… (figures: 27, 108)  
  <sub>line 1977 · C276 · recomputed from the repository: routes × 2 themes × 2 devices</sub>
- The list covers every page type of the 32 pages; three of the five journal entries and…  
  <sub>line 1977 · C317 · measured (see the methods): `npm run build` pages against `tests/routes.ts`</sub>
- A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light… (figure: 4.5:1)  
  <sub>line 1983 · C361 · recomputed from the repository: color.test.ts: contrast('#2450e6', '#ffffff') &gt; 4.5</sub>
- Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 1983 · C282 · published source: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` · `#0b0b0c` `#f3f3f4` · 19.7 / 17.7  
  <sub>line 1987 · C277 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` · `#4b4c52` `#a6a7ad` · 8.6 / 8.2  
  <sub>line 1988 · C278 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` · `#6e6f76` `#86878e` · 5.0 / 5.5  
  <sub>line 1989 · C279 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` · `#2450e6` `#7b96ff` · 6.2 / 7.2  
  <sub>line 1990 · C280 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` · `#8b8c93` `#6a6b72` · 3.3 / 3.7, controls only  
  <sub>line 1991 · C281 · recomputed from the repository: tokens.css</sub>

## Design decisions

- The client ships no npm runtime dependencies, and fonts are self-hosted (ADR 0001). Why:…  
  <sub>line 1999 · C283 · defined on the page: `docs/adr/0001-*.md`</sub>
- Every live canvas goes through `createSurface`, and Glyph Suite's particle worker…  
  <sub>line 2000 · C284 · defined on the page: `docs/adr/0002-*.md`</sub>
- `registry.ts` maps each slug to a dynamic `import()` (ADR 0003). Why: opening one lab…  
  <sub>line 2001 · C285 · defined on the page: `docs/adr/0003-*.md`</sub>
- Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks…  
  <sub>line 2002 · C286 · defined on the page: `docs/adr/0004-*.md`</sub>
- Vitest sits beside pure modules, and Playwright runs against the production build (ADR…  
  <sub>line 2003 · C287 · defined on the page: `docs/adr/0005-*.md`</sub>
- Diagram description: ADR 0001, no runtime dependencies, is satisfied by the colophon's…  
  <sub>line 2016 · C275 · defined on the page: `docs/adr/0001`…0005</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 12)  
  <sub>line 2110 · C288 · recomputed from the repository: tokens.css --columns</sub>
- Components take most of their colours, durations and spacing from tokens by name; their… (figure: 2)  
  <sub>line 2110 · C362 · recomputed from the repository: component styles, e.g. QuantumDocs.svelte border-radius: 2px</sub>

## Lineage

- 1891 · Hilbert, space-filling curve · pairing old and new particles by curve rank (Glyph…  
  <sub>line 2120 · C289 · published source: footnote `[^hilbert]`</sub>
- 1950 · Lanczos, eigenvalues by iteration · finding the lowest modes of a letter, run on…  
  <sub>line 2121 · C471 · published source: Crossref, doi:10.6028/jres.045.026</sub>
- 1962 · Kahn, topological sort · recomputing only the affected cells, in order (Quantum…  
  <sub>line 2122 · C290 · published source: footnote `[^kahn]`</sub>
- 1966 · Kac, the shape of a drum · the question the Twins answer (Glyph Suite)  
  <sub>line 2123 · C472 · published source: Crossref, doi:10.2307/2313748</sub>
- 1969 · Cuthill & McKee, bandwidth reduction · numbering a letter's grid points from one…  
  <sub>line 2124 · C473 · published source: Crossref, doi:10.1145/800195.805928</sub>
- 1972 · Tarjan, strongly connected components · reporting the cells in a cycle (Quantum…  
  <sub>line 2125 · C291 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt, top-down operator precedence · the formula parser and its binding powers…  
  <sub>line 2126 · C292 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning, FM synthesis · the bell voice, two-operator FM; the code does not cite…  
  <sub>line 2127 · C293 · published source: footnote `[^chowning]`</sub>
- 1983 · Gray & Scott, autocatalysis · the autocatalytic reaction terms; the diffusion…  
  <sub>line 2128 · C294 · published source: footnote `[^grayscott]`</sub>
- 1992 · Spall, SPSA · the gradient-free search the adjoint is measured against (Holo…  
  <sub>line 2129 · C442 · published source: Crossref, doi:10.1109/9.119632</sub>
- 1992 · Gordon, Webb & Wolpert, isospectral drums · the two shapes behind the Twins…  
  <sub>line 2130 · C474 · published source: Crossref, doi:10.1090/S0273-0979-1992-00289-6</sub>
- 1993 · Pearson, complex patterns · the (F, k) plane the presets sit in, and the lab's…  
  <sub>line 2131 · C295 · published source: footnote `[^pearson]`</sub>
- 1999 · Stam, Stable Fluids · the unconditionally stable fluid solver (Holo Cascade)  
  <sub>line 2132 · C296 · published source: footnote `[^stam]`</sub>
- 2001 · Fedkiw, Stam & Jensen, vorticity confinement · the force that restores small…  
  <sub>line 2133 · C297 · published source: footnote `[^fedkiw]`</sub>
- 2002 · Gibou et al., irregular domains · a symmetric Laplacian that knows where an…  
  <sub>line 2134 · C475 · published source: Crossref, doi:10.1006/jcph.2001.6977</sub>
- 2003 · Bjorklund, even timing · the necklaces the closed-form rhythm reproduces (Sonic…  
  <sub>line 2135 · C298 · published source: footnote `[^bjorklund]`</sub>
- 2004 · McNamara et al., the adjoint method · finding a fluid's control forces with one…  
  <sub>line 2136 · C443 · published source: Crossref, doi:10.1145/1015706.1015744</sub>
- 2005 · Toussaint, Euclidean rhythms · the four voices' patterns (Sonic Orbit)  
  <sub>line 2137 · C299 · published source: footnote `[^toussaint]`</sub>
- 2011 · Shapiro et al., CRDTs · the LWW-Map as a join-semilattice (Sense Grid)  
  <sub>line 2138 · C300 · published source: footnote `[^shapiro]`</sub>
- 2013 · Wilson, A Tale of Two Clocks · look-ahead scheduling on the audio clock (Sonic…  
  <sub>line 2139 · C301 · published source: footnote `[^wilson]`</sub>
- 2013–2016 · Sims, reaction–diffusion tutorial · the diffusion rates, time step, stencil…  
  <sub>line 2140 · C304 · published source: footnote `[^sims]`: the tutorial page's own copyright line</sub>
- 2014 · Kulkarni et al., hybrid logical clocks · wall time plus a counter, so stamps stay…  
  <sub>line 2141 · C302 · published source: footnote `[^kulkarni]`</sub>
- 2020 · Ottosson, OKLab · the engines' colour ramps and dye hues (Surface, Holo Cascade)  
  <sub>line 2142 · C306 · published source: footnote `[^ottosson]`</sub>

## Codebase

**Full cloc counts.** The README's table keeps files and code lines; the
blank and comment lines are here, per language.

- `src/` without tests: 139 files, 2,322 blank, 1,237 comment, 18,826 code
  - Svelte: 48 files, 1,419 blank, 226 comment, 10,337 code
  - TypeScript: 73 files, 764 blank, 969 comment, 7,496 code
  - CSS: 3 files, 105 blank, 42 comment, 585 code
  - JSON: 9 files, 0 blank, 0 comment, 249 code
  - Markdown: 5 files, 34 blank, 0 comment, 131 code
  - HTML: 1 file, 0 blank, 0 comment, 28 code
- `src/lib/engine` (all TypeScript): 31 files, 558 blank, 889 comment, 5,975 code
- Unit tests (`src/**/*.test.ts`): 11 files, 107 blank, 21 comment, 939 code
- Browser tests and route list (`tests/`): 10 files, 122 blank, 30 comment, 883 code

The section's entries:

- The whole site is about 19,000 lines of code in 139 files, and its engines are 5,975 of…  
  <sub>line 2148 · C421 · recomputed from the repository: cloc</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 31 files, or 6,864… (figure: 2.12)  
  <sub>line 2150 · C307 · recomputed from the repository: cloc --version</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 31 files, or 6,864… (figures: 31, 6,864)  
  <sub>line 2150 · C422 · recomputed from the repository: cloc; non-blank lines of `src/lib/engine`</sub>
- `src/` without tests · 139 · 18,826  
  <sub>line 2154 · C308 · recomputed from the repository: cloc</sub>
- ↳ Svelte · 48 · 10,337  
  <sub>line 2155 · C309 · recomputed from the repository: cloc</sub>
- ↳ TypeScript · 73 · 7,496  
  <sub>line 2156 · C310 · recomputed from the repository: cloc</sub>
- ↳ CSS · 3 · 585  
  <sub>line 2157 · C311 · recomputed from the repository: cloc</sub>
- ↳ JSON, Markdown, HTML · 15 · 408  
  <sub>line 2158 · C312 · recomputed from the repository: cloc</sub>
- `src/lib/engine` (all TypeScript) · 31 · 5,975  
  <sub>line 2159 · C313 · recomputed from the repository: cloc</sub>
- Unit tests · 11 · 939  
  <sub>line 2160 · C314 · recomputed from the repository: cloc</sub>
- Browser tests and route list (`tests/`) · 10 · 883  
  <sub>line 2161 · C315 · recomputed from the repository: cloc</sub>
- On top of the code, cloc counts 2,322 blank and 1,237 comment lines in `src/` without… (figures: 558, 889)  
  <sub>line 2163 · C316 · recomputed from the repository: cloc</sub>
- ├── routes/ 32 pages: 8 template or placeholder, 8 samples  
  <sub>line 2174 · C348 · measured (see the methods): `npm run build` pages; the six template routes plus /privacy and /terms; samples: the journal entries (`src/posts`, `src/content/articles`) and sampleProjects</sub>

## Development

- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 1)  
  <sub>line 2246 · C319 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 2)  
  <sub>line 2246 · C320 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 3)  
  <sub>line 2246 · C321 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 4)  
  <sub>line 2250 · C322 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 5)  
  <sub>line 2250 · C323 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 6)  
  <sub>line 2250 · C324 · defined on the page: step label</sub>

## History

- It grew from a first commit with 15 page routes to six lab engines on a shared core, in… (figures: 285, 2026-12-21)  
  <sub>line 2289 · C325 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f; git log -1 --date=short ac42e1f</sub>
- Diagram description: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.… (figures: 2025-12-12, 185, 12, 16)  
  <sub>line 2297 · C332 · recomputed from the repository: git log --reverse --date=short ac42e1f and git ls-tree -r 75601bf</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 2299 · C326 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 2302 · C327 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 2303 · C328 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : tokens.css  
  <sub>line 2304 · C329 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 2307 · C330 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2308 · C331 · recomputed from the repository: surface.ts first added</sub>
- 2025-11-22 · `75601bf` · First commit: routes for work, labs and blog, and planning docs  
  <sub>line 2316 · C398 · recomputed from the repository: `git log --diff-filter=A` for the first commit: commit `75601bf`</sub>
- 2025-12-12 · `7085b8c` · Moves the Svelte configuration to TypeScript  
  <sub>line 2317 · C399 · recomputed from the repository: `git log --diff-filter=A` for `svelte.config.ts`: commit `7085b8c`</sub>
- 2026-10-08 · `92d72ce` · Adds `tokens.css`  
  <sub>line 2318 · C400 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/styles/tokens.css`: commit `92d72ce`</sub>
- 2026-10-08 · `cbde675` · Adds the palette in `layout/`  
  <sub>line 2319 · C401 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/CommandPalette.svelte`: commit `cbde675`</sub>
- 2026-10-08 · `e39ad9d` · Adds the browser suite  
  <sub>line 2320 · C402 · recomputed from the repository: `git log --diff-filter=A` for `tests/smoke.test.ts`: commit `e39ad9d`</sub>
- 2026-10-08 · `c454b03` · Adds the performance HUD  
  <sub>line 2321 · C403 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/PerfHud.svelte`: commit `c454b03`</sub>
- 2026-10-08 · `b353042` · Adds the colophon  
  <sub>line 2322 · C404 · recomputed from the repository: `git log --diff-filter=A` for `src/routes/colophon/+page.svelte`: commit `b353042`</sub>
- 2026-12-16 · `4c37447` · Adds the CI workflow  
  <sub>line 2323 · C405 · recomputed from the repository: `git log --diff-filter=A` for .github/workflows/ci.yml: commit `4c37447`</sub>
- 2026-12-18 · `9b5c6f7` · Adds the engine folder, starting with `surface.ts` and `color.ts`  
  <sub>line 2324 · C406 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/surface.ts`: commit `9b5c6f7`</sub>
- 2026-12-18 · `bd01b92` · Adds the Vitest unit tests  
  <sub>line 2325 · C407 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/color.test.ts`: commit `bd01b92`</sub>
- 2026-12-18 · `07f4d21` · Adds five ADRs and `engines.md`  
  <sub>line 2326 · C408 · recomputed from the repository: `git log --diff-filter=A` for `docs/engines.md`: commit `07f4d21`</sub>
- The chart shows commits per month, from `git log --date=format:%Y-%m` at `ac42e1f`… (figure: 2026-12-21)  
  <sub>line 2328 · C333 · recomputed from the repository: commit date of ac42e1f</sub>
- Diagram description: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in… (figures: 19, 16, 2026, 285)  
  <sub>line 2343 · C338 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Chart title: Commits per month, Nov 2025 – Dec 2026  
  <sub>line 2344 · C334 · defined on the page: chart range</sub>
- x-axis: Nov 25, Dec 25, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26, Dec 26  
  <sub>line 2345 · C335 · defined on the page: month labels</sub>
- y-axis commits, 0 to 220  
  <sub>line 2346 · C336 · defined on the page: axis range</sub>
- line: 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 2347 · C337 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- In figures: 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October… (figure: 16)  
  <sub>line 2355 · C340 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Image description: Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from… (figures: 2026, 17, 19, 16)  
  <sub>line 2359 · C339 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>

## Roadmap

### Known limits

- the home page's kicker ("We make technology feel inevitable") and its "Selected work"… (figures: 60, 1.1, 72)  
  <sub>line 2378 · C365 · recomputed from the repository: `src/routes/+page.svelte` projects[].metric</sub>
- Also the "Experiment 08 / Elastic topology" caption on a site with six labs, and its… (figure: 08)  
  <sub>line 2378 · C370 · recomputed from the repository: `src/routes/+page.svelte` caption; labs numbered 01 to 06</sub>
- Also the "Experiment 08 / Elastic topology" caption on a site with six labs, and its… (figure: 2026)  
  <sub>line 2378 · C363 · recomputed from the repository: `src/routes/+page.svelte`: 'Open to exceptional teams and selected commissions / 2026'</sub>
- the contact page's kickoff promise, "Studio time" clock, 24-hour reply, "Selected… (figure: 24)  
  <sub>line 2380 · C364 · recomputed from the repository: `src/routes/contact/+page.svelte`: 'Usually within 24 hours'</sub>
- the contact page's kickoff promise, "Studio time" clock, 24-hour reply, "Selected… (figure: 2026)  
  <sub>line 2380 · C366 · recomputed from the repository: `src/routes/contact/+page.svelte` Availability</sub>
- the work index's "Selected systems / 2024—2026" and its closing "Have a difficult idea?…  
  <sub>line 2381 · C191 · recomputed from the repository: `src/routes/work/+page.svelte`:11, quoted (the closing is at :109–112)</sub>

### Next

- A deployment. Choose an adapter and host, and point `url.origin` at the real domain. `mk1.studio`… (figure: 2026-12-22)  
  <sub>line 2393 · C341 · measured (see the methods): `curl -L https://mk1.studio` got no answer (000) on 2026-12-22</sub>
- Measured Lighthouse scores. `audit.md` targets ≥ 95 in every category.  
  <sub>line 2395 · C342 · recomputed from the repository: `docs/audit.md`</sub>

## Glossary

- Digest · A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests…  
  <sub>line 2472 · C343 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- FFT · Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency…  
  <sub>line 2477 · C344 · recomputed from the repository: engine.ts fftSize</sub>
- kB, KiB · 1,000 bytes; 1,024 bytes  
  <sub>line 2493 · C345 · defined on the page: unit definitions</sub>
- Laplacian · The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a…  
  <sub>line 2496 · C346 · defined on the page: notation</sub>
- Pearson map · Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map…  
  <sub>line 2504 · C303 · published source: footnote `[^pearson]`</sub>
- Phone · Here, a viewport up to 48 rem (768 px) wide; the labs and the grid overlay…  
  <sub>line 2505 · C367 · recomputed from the repository: glyph/host.ts and SonicOrbit.svelte max-width: 48rem; 48 × 16 px</sub>
- WCAG · Web Content Accessibility Guidelines; the tests check level AA of version 2.2  
  <sub>line 2522 · C347 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## The Mk series

- SvelteKit 2 · Svelte 5 · WebGL2  
  <sub>line 2533 · C368 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- Next.js 15 · React 19 · WebGPU / WebGL2  
  <sub>line 2536 · C371 · published source: github.com/667700996/Mk.02-React-WebStudio `package.json` on main (checked 2026-12-26): next 15.5.31, react 19.1.10</sub>
- Rust 2024 · ratatui  
  <sub>line 2539 · C369 · published source: github.com/667700996/Mk.03-Rust-SystemMonitor Cargo.toml on main (checked 2026-12-26): edition = "2024", ratatui 0.29.0</sub>

## Licence and credits

- Released under the MIT License, © 2025 Hwan.  
  <sub>line 2548 · C372 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische… (figures: 38, 1891)  
  <sub>line 2570 · C373 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)… (figure: 1962)  
  <sub>line 2572 · C374 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing… (figures: 1(2), 1972)  
  <sub>line 2574 · C375 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 2576 · C376 · published source: the published work itself (pratt)</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred… (figures: 38(1), 1983)  
  <sub>line 2578 · C377 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 2580 · C378 · published source: the published work itself (pearson)</sub>
- K. Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives… (figures: 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>line 2582 · C305 · published source: karlsims.com/rd.html, fetched 2026-12-23 (DA=1.0, DB=.5, Δt=1.0, 3×3 stencil centre -1, adjacent .2, diagonals .05, map k .045–.07 and F .01–.1, mitosis f=.0367 k=.0649, coral growth f=.0545 k=.062), checked against reaction/scene.ts presets, FEED_RANGE, KILL_RANGE and the STEP shader</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 2584 · C379 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 2586 · C380 · published source: the published work itself (fedkiw)</sub>
- J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation… (figures: 37(3), 1992)  
  <sub>line 2588 · C444 · published source: the published work itself</sub>
- A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint… (figures: 23(3), 2004)  
  <sub>line 2590 · C445 · published source: the published work itself</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS… (figure: 2003)  
  <sub>line 2592 · C381 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES… (figure: 2005)  
  <sub>line 2594 · C382 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data… (figure: 2011)  
  <sub>line 2596 · C383 · published source: the published work itself (shapiro)</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks… (figure: 2013)  
  <sub>line 2598 · C384 · published source: the published work itself (wilson)</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"… (figures: 21(7), 1973)  
  <sub>line 2600 · C385 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," bottosson.github.io, 2020.…  
  <sub>line 2602 · C386 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"… (figure: 2014)  
  <sub>line 2604 · C387 · published source: the published work itself (kulkarni)</sub>
- C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear… (figures: 45(4), 1950)  
  <sub>line 2606 · C476 · published source: the published work itself, checked at Crossref</sub>
- M. Kac, "Can One Hear the Shape of a Drum?," The American Mathematical Monthly 73(4)… (figure: 1966)  
  <sub>line 2608 · C477 · published source: the published work itself, checked at Crossref</sub>
- E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices,"… (figure: 1969)  
  <sub>line 2610 · C478 · published source: the published work itself, checked at Crossref</sub>
- C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," Bulletin of… (figures: 27(1), 1992, 39(1), 1997)  
  <sub>line 2612 · C479 · published source: the published work itself, checked at Crossref</sub>
- F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric… (figures: 176(1), 2002)  
  <sub>line 2614 · C480 · published source: the published work itself, checked at Crossref</sub>
