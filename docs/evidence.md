# Evidence for the README

Every figure written in digits in [README.md](../README.md) (pitch names such as A440 and hex digests count as names) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Some diagram titles and descriptions and the series footer
only repeat figures listed elsewhere; those have no entries of their own. The repository figures were recomputed from that evidence
on the date the README's note gives. The others were measured (see
[How the figures were checked](#how-the-figures-were-checked)), are defined on the page, come from a published source or the
GitHub API, are read off a screenshot, or are a version in a name.

637 entries, one for each figure or group of figures on a README line, and 6 for claims made in words (C253, C281, C283, C284, C421, C474). By kind: 322 recomputed from the repository, 107 from a published source, 102 defined on the page, 71 measured (see the methods), 17 read off a screenshot, 11 read from the GitHub API, 5 versions in a name, 1 recomputed and measured (see the methods), 1 measured and read from the GitHub API.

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
- Together they are 14,221 lines of engine source and 52 GLSL shaders, with no runtime…  
  <sub>line 31 · C004 · recomputed and measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); `package.json` has no dependencies field</sub>
- It needs Node 22.18+ or 23.6+; Quick start has the details.  
  <sub>line 40 · C005 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>

## Demo

- One word in six materials, then two more engines: eight labs in 28 seconds, in the…  
  <sub>line 44 · C007 · recomputed from the repository: `docs/media/demo.webp` frame durations</sub>
- The recording plays once, for 28 s; reload to replay. Under reduced motion a still of…  
  <sub>line 54 · C008 · recomputed from the repository: `docs/media/demo.webp` frame durations and loop count 1</sub>
- Eight takes of `npm run preview`… (figures: 143, 20, 960, 660, 295, 2.5)  
  <sub>line 63 · C399 · defined on the page: capture settings: .readme-work/tools/demo-record.mjs and demo-build.py; browser version from chrome --version</sub>
- Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4…  
  <sub>line 63 · C400 · defined on the page: the browser that recorded the takes: Chrome for Testing 143.0.7499.4</sub>
- Flicker Field uses its Coral preset at 20 solver steps a frame, in Sense Grid the rule…  
  <sub>line 63 · C401 · defined on the page: the setting used in the recording (the lab's own range is 1-32)</sub>
- The file is 960 × 660, 295 frames, 2.5 MB.  
  <sub>line 63 · C009 · recomputed from the repository: `docs/media/demo.webp` header and size</sub>
- Image description: Eight figures: 14,221 lines of engine source; 52 hand-written GLSL shaders; up to 16,384… (figures: 0, 69, 227, 334, 19)  
  <sub>line 71 · C003 · measured (see the methods): recomputed: colophon count, orbit.ts count, `package.json`, `tests/routes.ts`, `npx vitest run`, `npx playwright test --list`; measured: `node docs/tools/measure-bundle.mjs`</sub>
- \- 14,221 lines of engine source. The colophon counts them from the source; the table in…  
  <sub>line 79 · C380 · recomputed from the repository: the colophon's count (`src/routes/colophon/+page.server.ts`)</sub>
- \- 52 GLSL shaders. The colophon counts them too; the same table in Deep dives splits…  
  <sub>line 80 · C381 · recomputed from the repository: the colophon's count (`src/routes/colophon/+page.server.ts`)</sub>
- \- 16,384 instanced particles. This is the top of the instance ladder in Sonic Orbit.  
  <sub>line 81 · C382 · recomputed from the repository: orbit.ts count default</sub>
- \- 0 runtime dependencies. `package.json` has only `devDependencies`; the client source…  
  <sub>line 82 · C383 · recomputed from the repository: `package.json` has no dependencies field</sub>
- \- 69 kB of home page JavaScript. The size is measured on the production build, gzip; see…  
  <sub>line 83 · C384 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- \- 227 unit tests and 334 browser tests. Quality and correctness describes both suites.  
  <sub>line 84 · C385 · recomputed from the repository: `npx vitest run`, `npx playwright test --list`</sub>
- \- 19 routes checked by axe. Accessibility says how they are checked.  
  <sub>line 85 · C386 · recomputed from the repository: `tests/routes.ts`</sub>
- `evidence.md` lists each figure on this page that is written in digits, with its method… (figure: 2026-12-31)  
  <sub>line 87 · C006 · defined on the page: the date of the last check, as the note gives it</sub>
- kB means 1,000 bytes. KiB (1,024 bytes) appears only where a figure meets a browser…  
  <sub>line 89 · C022 · defined on the page: unit definitions</sub>
- KB, also 1,000 bytes, appears only in figures quoted from the Quantum Docs lab.  
  <sub>line 89 · C387 · defined on the page: unit definition</sub>

## At a glance

- Holo Cascade · Makes ink flow into a word you type: an adjoint of the fluid solver finds… (figure: 32)  
  <sub>line 130 · C012 · recomputed from the repository: colophon method over `src/lib/engine/fluid`</sub>
- Flicker Field · Grows Gray–Scott reaction–diffusion out of the word you type, with 3…  
  <sub>line 131 · C013 · recomputed from the repository: reaction/scene.ts</sub>
- Sonic Orbit · Finds the sound whose spectrogram is a word you type, by phase retrieval… (figure: 16,384)  
  <sub>line 132 · C014 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 2)  
  <sub>line 133 · C437 · recomputed from the repository: colophon method over `src/lib/engine/glyph`</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 9,000)  
  <sub>line 133 · C015 · recomputed from the repository: glyph/host.ts</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 2)  
  <sub>line 136 · C010 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 5)  
  <sub>line 136 · C011 · version in a name: `package.json` svelte ^5</sub>

## Why

- The first architecture decision record, ADR 0001, puts the stance in one line: "A WebGL…  
  <sub>line 147 · C016 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- The replicas converge. `crdt.test.ts` replays 60 deltas in 8 delivery orders for each of… (figure: 25)  
  <sub>line 157 · C017 · recomputed from the repository: crdt.test.ts</sub>
- Axe finds no serious WCAG 2.2 AA violation on 19 routes (`a11y.test.ts`), and the build… (figure: 2.2)  
  <sub>line 158 · C018 · version in a name: `tests/a11y.test.ts` tag wcag22aa</sub>
- Axe finds no serious WCAG 2.2 AA violation on 19 routes (`a11y.test.ts`), and the build… (figure: 19)  
  <sub>line 158 · C402 · recomputed from the repository: `tests/routes.ts`</sub>

## Gallery

- \ (figure: 2)  
  <sub>lines 170–172 · C635 · defined on the page: table markup</sub>
- \ (figure: 2)  
  <sub>lines 177–179 · C588 · defined on the page: table markup</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figure: 8)  
  <sub>line 180 · C574 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figures: 8, 0.50)  
  <sub>line 180 · C575 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 184–186 · C626 · defined on the page: table markup</sub>
- Image description: Sonic Orbit singing: the word LIGHT stands in relief on the inside of a ring of staff… (figure: 60)  
  <sub>line 187 · C627 · read off the screenshot: `docs/media/sonic-word-light.webp`</sub>
- Image description: The corner readouts say Flow / The word and 60 FPS  
  <sub>line 194 · C344 · read off the screenshot: `docs/media/holo-cascade-*.webp` corner readouts</sub>
- Image description: The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.  
  <sub>line 199 · C345 · read off the screenshot: `docs/media/flicker-field-*.webp` corner readouts</sub>
- Flicker Field. The reaction steps an RG32F ping-pong pair with a 9-point Laplacian on a…  
  <sub>line 200 · C351 · recomputed from the repository: reaction/scene.ts RG32F target; the 9-point stencil in its shader</sub>
- Image description: The readouts say Bar 4 · step 09 and 60 FPS.  
  <sub>line 206 · C346 · read off the screenshot: `docs/media/sonic-orbit-*.webp` corner readouts</sub>
- Image description: The readouts say Skin / Strike it and 58 FPS.  
  <sub>line 211 · C347 · read off the screenshot: `docs/media/glyph-suite-*.webp` corner readouts</sub>
- Image description: Sense Grid, Every order: a disc of 130,169 dots, one for each state that three writes on…  
  <sub>line 218 · C532 · recomputed from the repository: check.test.ts: the states of the first question</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 1, 1.38)  
  <sub>line 223 · C176 · recomputed from the repository: same as C185</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 12.8, 18.3, 2.7, 20, 26.7)  
  <sub>line 223 · C179 · read off the screenshot: `docs/media/quantum-docs-*.webp`</sub>
- Image description: the 13-cell formula source  
  <sub>line 223 · C181 · recomputed from the repository: QuantumDocs sheet</sub>
- Quantum Docs. The answer was moved from 1.12 s to 819 ms, and the five inputs shared the…  
  <sub>line 224 · C494 · read off the screenshot: `docs/media/quantum-docs-*.webp` and grid-overlay-\*.webp</sub>
- Image description: The home page: the statement 'Digital matter, engineered.' set large on the 12-column…  
  <sub>line 230 · C349 · read off the screenshot: `docs/media/home-*.webp`; tokens.css --columns</sub>
- Image description: The labs index: the heading 'Living web experiments.', a lead, two buttons, the counts… (figures: 06, 02, 00)  
  <sub>line 235 · C185 · recomputed from the repository: `src/modules/labs/index.ts` statuses (LIVE counts production) and `docs/media/labs-light.webp`</sub>
- Image description: a caption reading 12 col, 24px gutter, 51px margin, press G to hide.  
  <sub>line 287 · C350 · read off the screenshot: `docs/media/grid-overlay-*.webp` caption</sub>
- Image description: Sense Grid Sense Grid, light theme: two grids of 20 × 14 cells with identical colours… (figure: 0)  
  <sub>line 325 · C348 · recomputed from the repository: SenseGrid.svelte COLS and ROWS; the digest and the 0 in flight are read off `docs/media/sense-grid-*.webp`</sub>
- Captured from npm run preview with the system colour scheme emulated: desktop at 1,280 ×… (figures: 900, 2, 1,400, 1,680)  
  <sub>line 340 · C352 · defined on the page: capture settings (viewport and device pixel ratio); the stored widths are the files' own (`docs/media/*-light.webp`)</sub>

## Quick start

- The configuration file is TypeScript (`svelte.config.ts`), and Node strips its types… (figures: 23.6, 22, 22.18, 23.0, 23.5)  
  <sub>line 351 · C020 · published source: Node.js 23.6.0 release notes (unflagged) and 22.18.0 release notes (backported); 23.0–23.5 shipped it behind --experimental-strip-types</sub>
- Use Node 22.18 or later on the 22 line, or 23.6 or later; check with `node --version`.  
  <sub>line 351 · C019 · published source: Node.js 23.6.0 and 22.18.0 release notes: type stripping without a flag; `svelte.config.ts` is TypeScript</sub>
- Open <http://localhost:5173> and press ⌘ + K (or Ctrl + K ) to jump to a page, project or…  
  <sub>line 360 · C247 · published source: Vite documentation: server.port defaults to 5173 (vite.config.ts sets no port)</sub>

## Installation

- Node.js · 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in Quick start  
  <sub>line 370 · C021 · published source: Node.js 22.18.0 and 23.6.0 release notes (as C019, C020); .github/workflows/ci.yml node-version for the 22</sub>
- npm run test:e2e # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 386 · C024 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>
- npm run preview # <http://localhost:4173>  
  <sub>line 395 · C248 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>

## Usage

- G · Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin  
  <sub>line 411 · C025 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- ← → ↑ ↓ PgUp PgDn Home End · Step a focused Quantum Docs number, or an answer, ( PgUp… (figure: 10)  
  <sub>line 415 · C026 · recomputed from the repository: QuantumDocs.svelte key handler</sub>
- Both also take the arrow keys, 4 mm a step or 16 mm with Shift .  
  <sub>line 424 · C576 · defined on the page: BoneScript.svelte: the arrow keys</sub>
- In those six labs the controls sit in the Parameters panel next to the stage, or under… (figures: 64, 1,024)  
  <sub>line 429 · C378 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column; 64 rem at the 16 px root</sub>

## Architecture

- On 2026-12-31 all eight pages kept their height to the pixel at 1,280 × 900, 1,920 ×… (figures: 1,080, 390, 844)  
  <sub>line 545 · C414 · measured (see the methods): `node docs/tools/layout-shift.mjs`: article.lab height with JavaScript off against on, +0 for six labs at three sizes</sub>
- Diagram description: The prerendered page paints first, with the whole instrument in it… (figure: 17.2)  
  <sub>line 560 · C638 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- import() its own chunk, 17.2 kB gzip  
  <sub>line 570 · C637 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>

## Deep dives

- Sonic Orbit, A word · a sound that looks like this word · its 24,576 samples · the same…  
  <sub>line 605 · C628 · defined on the page: picture.ts: LENGTH</sub>
- core surface, colour, random · 417 · 0 · 10  
  <sub>line 625 · C029 · recomputed from the repository: colophon method over the top-level surface.ts, color.ts and random.ts (its 'core' group); Vitest per file</sub>
- gl shared by the GPU labs · 369 · 1 · 5  
  <sub>line 626 · C030 · recomputed from the repository: colophon method over `src/lib/engine/gl`; Vitest per file</sub>
- optics Caustic Lens · 1,479 · 6 · 9  
  <sub>line 627 · C471 · recomputed from the repository: colophon method over `src/lib/engine/optics`; Vitest per file</sub>
- bone Bone Script · 1,877 · 1 · 18  
  <sub>line 628 · C587 · recomputed from the repository: colophon method over `src/lib/engine/bone`; Vitest per file</sub>
- fluid Holo Cascade · 2,468 · 32 · 7  
  <sub>line 629 · C031 · recomputed from the repository: colophon method over `src/lib/engine/fluid`; Vitest per file</sub>
- reaction Flicker Field · 293 · 3 · —  
  <sub>line 630 · C032 · recomputed from the repository: colophon method over `src/lib/engine/reaction`; Vitest per file</sub>
- audio Sonic Orbit · 1,738 · 3 · 13  
  <sub>line 631 · C033 · recomputed from the repository: colophon method over `src/lib/engine/audio`; Vitest per file</sub>
- glyph Glyph Suite · 2,844 · 2 · 21  
  <sub>line 632 · C034 · recomputed from the repository: colophon method over `src/lib/engine/glyph`; Vitest per file</sub>
- crdt Sense Grid · 1,031 · 4 · 45  
  <sub>line 633 · C035 · recomputed from the repository: colophon method over `src/lib/engine/crdt`; Vitest per file</sub>
- calc Quantum Docs · 1,705 · 0 · 59  
  <sub>line 634 · C036 · recomputed from the repository: colophon method over `src/lib/engine/calc`; Vitest per file</sub>
- ¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's… (figure: 12,320)  
  <sub>line 636 · C038 · recomputed from the repository: cloc over `src/lib/engine` without tests</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figures: 6, 4, 4 search tests)  
  <sub>line 636 · C037 · recomputed from the repository: Vitest per file</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figure: 218)  
  <sub>line 636 · C419 · recomputed from the repository: non-blank lines of `src/lib/engine/fluid/reference.ts`</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the… (figure: 169)  
  <sub>line 636 · C379 · recomputed from the repository: colophon/+page.server.ts regex over `src/lib/engine/**/*.test.ts`</sub>

### Surface

- the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 673 · C039 · recomputed from the repository: glyph.worker.ts</sub>
- The time step is clamped to 1/20 s, and the first frame after a sleep counts as 1/60 s.  
  <sub>line 675 · C353 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- $`\Delta t_0 = \tfrac{1}{60}\,\mathrm{s}`$ … (figures: 1/20, 1, 0)  
  <sub>line 679 · C040 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and… (figure: 500)  
  <sub>line 683 · C041 · recomputed from the repository: surface.ts</sub>
- Limits. Below 20 fps, simulated time falls behind the clock, because each step is clamped.  
  <sub>line 691 · C403 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20</sub>

### GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 729 · C042 · recomputed from the repository: gl/index.ts texel</sub>
- All of it fits in 369 lines, so nothing is hidden behind a library.  
  <sub>line 758 · C404 · recomputed from the repository: non-blank lines of `src/lib/engine/gl/index.ts`</sub>

### Caustic Lens

- 2,000,000 rays through both surfaces · Count them on the table  
  <sub>line 800 · C472 · recomputed from the repository: optics/design.ts RAYS</sub>
- $`\displaystyle \begin{aligned} \max_{\varphi}\ & \int \varphi\, d\nu + \int \varphi^{c}\, d\mu\\ \varphi^{c}(\mathbf{x}) &= \min_{\mathbf{y}}\ \tfrac12\lVert\mathbf{x}-\mathbf{y}\rVert^2 - \varphi(\mathbf{y}) \end{aligned}`$  
  <sub>line 822 · C473 · defined on the page: the quadratic cost, ½\|x−y\|²; optics/transport.ts cTransform</sub>
- The right step is the solution of a Poisson equation. The back-and-forth method climbs…  
  <sub>line 829 · C474 · defined on the page: the inverse Laplacian; optics/cosine.ts solvePoisson</sub>
- Structure. The page puts the word on a grid of 512 × 256 cells and hands it to a worker…  
  <sub>line 841 · C475 · recomputed from the repository: optics/scene.ts PANE</sub>
- Cost. Shaping took a median of 0.7 s for sixteen words on an Apple M4, in the worker. If… (figure: 90)  
  <sub>line 843 · C476 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30; optics/scene.ts cost[1] &gt; 90</sub>
- Is the envelope the minimum? · a search over every pair of cells · equal to 12 decimals…  
  <sub>line 849 · C477 · recomputed from the repository: optics.test.ts toBeCloseTo(least, 12)</sub>
- Does the light fall where it should? · the word, over sixteen words · correlation… (figures: 0.989–0, 0.2)  
  <sub>line 853 · C478 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The STL is acrylic (n = 1.49), 120 mm wide and made to hang 120 mm above the table with…  
  <sub>line 857 · C479 · recomputed from the repository: optics/glass.ts glassDefaults</sub>
- The glass is flat only to the eye: LIGHT needs 3.09 mm of relief, and in raking light…  
  <sub>line 857 · C480 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The space between the letters cannot be quite dark, because one smooth surface cannot… (figure: 15)  
  <sub>line 857 · C481 · recomputed from the repository: CausticLens.svelte floor range</sub>

### Bone Script

- Diagram description: The wish is a word, a weight, where it is held and how far it may… (figure: 45)  
  <sub>line 876 · C561 · defined on the page: design.ts: FIRST</sub>
- trade -- "45 rounds" --> solve  
  <sub>line 881 · C562 · defined on the page: design.ts: FIRST</sub>
- This lab asks it of a sheet of acrylic, 256 by 160 mm and 5 mm thick, in which the…  
  <sub>line 903 · C560 · defined on the page: sheet.ts: WIDE, HIGH, SHEET</sub>
- $`\min_{\rho}\ ,\; \sum_e`$ (figure: 1)  
  <sub>line 909 · C589 · defined on the page: exponents</sub>
- Raising $`\rho`$ to the power $`p = 3`$ makes half a cell a bad bargain, and a blur followed by a…  
  <sub>line 913 · C563 · defined on the page: grow.ts: power</sub>
- $`\sum_{e\ \in\ \text{bone}}`$ (figure: 2)  
  <sub>line 919 · C590 · defined on the page: exponents</sub>
- Grow. 45 rounds on 128 × 80 cells from an even sheet, or 32 from the bone that is there.  
  <sub>line 928 · C564 · defined on the page: design.ts: FIRST, AGAIN, COARSE</sub>
- None gets thinner than 4.2 mm.  
  <sub>line 930 · C565 · defined on the page: struts.ts: SLIM, twice</sub>
- A second worker then raises the floor, in 24 rounds.  
  <sub>line 932 · C566 · defined on the page: design.ts: proveShape</sub>
- Cost. A plate took a median of 7.9 s to grow for sixteen tasks on an Apple M4, with a…  
  <sub>line 934 · C567 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the plate bend as it should? · Timoshenko's beam and a stretched bar, known in… (figures: 5, 32)  
  <sub>line 940 · C568 · defined on the page: bone.test.ts: the tolerance and the beam</sub>
- Is the slope of a cell right? · thickening and thinning that cell, and solving again ·… (figure: 3)  
  <sub>line 941 · C569 · defined on the page: bone.test.ts: the tolerance</sub>
- Is the sag that of the plate, or of the grid? · the same outline on 256 × 160 and on 512… (figures: 256, 160, 512, 320)  
  <sub>line 944 · C570 · defined on the page: design.ts: FINE, FINEST</sub>
- Is the sag that of the plate, or of the grid? · the same outline on 256 × 160 and on 512… (figure: 2.0)  
  <sub>line 944 · C571 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- How far from the best is it? · the floor · 1.56 to 2.84 times the floor, and 1.8 in the…  
  <sub>line 945 · C572 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Acrylic is taken as 3.2 GPa and creeps under a load that stays, which is not modelled.  
  <sub>line 949 · C573 · defined on the page: sheet.ts: SHEET</sub>

### Holo Cascade

- The lab makes 60 before the ink moves, and 40 more while it plays…  
  <sub>line 962 · C046 · recomputed from the repository: fluid/writing.ts READY; fluid/spectral.ts attempts</sub>
- ① Forwards · 36 steps  
  <sub>line 970 · C047 · recomputed from the repository: fluid/spectral.ts steps</sub>
- Add the forces f, two per mode · Project ∇·u = 0 · Carry velocity and ink  
  <sub>line 972 · C418 · defined on the page: the incompressibility condition</sub>
- L -- "after 60" --> play[("the ink plays")]:::ink  
  <sub>line 986 · C420 · recomputed from the repository: fluid/writing.ts READY</sub>
- A flow here is 36 steps on a grid of 128 × 80 cells, steered by 262,656 force…  
  <sub>line 1001 · C054 · recomputed from the repository: fluid/spectral.ts steps and band; fluid/writing.ts LEVELS (10,240 cells at 16:10); 2 × 36 × modes across × modes up</sub>
- $`\mathbf{w} = T^{\top} V P\,(T\mathbf{u}_k`$  
  <sub>line 1007 · C421 · defined on the page: one step of the solver, as fluid/reference.ts states it</sub>
- $`\lambda_{\rho_k} = A^{\top}\lambda_{\rho_{k+1}}`$  
  <sub>line 1015 · C422 · defined on the page: the adjoint of that step, derived in fluid/reference.ts and checked by inverse.test.ts</sub>
- $`\nabla\cdot\mathbf{u} = 0`$  
  <sub>line 1030 · C043 · defined on the page: incompressibility, the PROJECT pass</sub>
- $`p^{(0)} = 0.8\,p_{\text{prev}}`$ … (figure: 1/4)  
  <sub>line 1038 · C044 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- The `ADVECT` shader also applies a dissipation $`d`$: 0.2 /s for velocity, and the… (figure: 0.90)  
  <sub>line 1042 · C052 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- $`q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$  
  <sub>line 1046 · C045 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells…  
  <sub>line 1050 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- Dye is carried at up to 720.  
  <sub>line 1050 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue`…  
  <sub>line 1050 · C050 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- Cost. An attempt costs about two runs of the fluid: 1.7–2.2 times one run in the medians…  
  <sub>line 1052 · C055 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29, several runs</sub>
- On an Apple M4 the ink begins to move a median of 2.4 s after a new word, or 5.5 s when… (figure: 16.7)  
  <sub>line 1052 · C056 · measured (see the methods): `node docs/tools/inverse-proof.mjs time`, Apple M4, 2026-12-29: load average 3, then 6–17 and 27–34</sub>
- A slow GPU steps down through three coarser grids, to 48 × 30 cells and 16 steps, which…  
  <sub>line 1052 · C423 · recomputed from the repository: fluid/writing.ts LEVELS, the last (1,440 cells at 16:10); `tests/writing.test.ts` passes on SwiftShader</sub>
- In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with… (figure: 24)  
  <sub>line 1052 · C051 · recomputed from the repository: fluid/scene.ts passes per frame; HoloCascade.svelte default</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figure: 40)  
  <sub>line 1052 · C057 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figures: 128, 107, 91, 76)  
  <sub>line 1052 · C053 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- Is the adjoint right? · central differences in float64, in twelve directions · within 1… (figure: 10)  
  <sub>line 1058 · C424 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- Do the shaders compute it? · the float64 reference, 48 × 30 cells, every force ·…  
  <sub>line 1059 · C425 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29</sub>
- Is the gradient worth its price? · SPSA and a (1+1) evolution strategy, 16 searches in…  
  <sub>line 1060 · C426 · measured (see the methods): `node docs/tools/inverse-proof.mjs search`, Apple M4, 2026-12-29: loss 60.30 against 664.85 after 132 runs and 520.20 after 240</sub>
- Does the ink spell the word? · macOS Vision reading the last frame of 22 words · 18 read…  
  <sub>line 1061 · C427 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29: 8 of 10 and 10 of 12 read, mean correlation 0.962 and 0.960</sub>
- The parameters were tuned while watching ten of those words, of which 8 are read; of… (figure: 10)  
  <sub>line 1063 · C428 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29</sub>
- The loss asks for the right total at every step, and the total still drifts by up to… (figure: 4.2)  
  <sub>line 1065 · C429 · measured (see the methods): the ink channel of the solver's own frames, summed over the ten tuned words: +4.2% at most</sub>

### Flicker Field

- Step 9-point L Euler · swap read ⇄ write  
  <sub>line 1088 · C078 · recomputed from the repository: reaction/scene.ts</sub>
- pointer brush v → 0.5 u → 0.25  
  <sub>line 1090 · C079 · recomputed from the repository: reaction/scene.ts brush</sub>
- Principle. Gray–Scott on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are… (figures: 0, 1)  
  <sub>line 1107 · C058 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- $`\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u)`$ …  
  <sub>line 1111 · C059 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 1115 · C060 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- On the unit grid it approximates $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and… (figure: 0.15)  
  <sub>line 1115 · C061 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- $`L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$  
  <sub>line 1119 · C062 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figures: 0.01, 0.10, 0.045, 0.070)  
  <sub>line 1123 · C063 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figure: 5)  
  <sub>line 1123 · C064 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Diagram description: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300… (figures: 0.0620, 0.0780, 0.0610, 0.0980, 0.0555)  
  <sub>line 1129 · C077 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>line 1133 · C065 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Coral: [0.50, 0.66]  
  <sub>line 1134 · C067 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>line 1135 · C069 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Solitons: [0.25, 0.66]  
  <sub>line 1136 · C071 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Worms: [0.73, 0.63]  
  <sub>line 1137 · C073 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Bubbles: [0.93, 0.43]  
  <sub>line 1138 · C075 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Mitosis · 0.0367 · 0.0649  
  <sub>line 1143 · C066 · recomputed from the repository: reaction/scene.ts presets</sub>
- Coral · 0.0545 · 0.0620  
  <sub>line 1144 · C068 · recomputed from the repository: reaction/scene.ts presets</sub>
- Labyrinth · 0.0290 · 0.0570  
  <sub>line 1145 · C070 · recomputed from the repository: reaction/scene.ts presets</sub>
- Solitons · 0.0300 · 0.0620  
  <sub>line 1146 · C072 · recomputed from the repository: reaction/scene.ts presets</sub>
- Worms · 0.0780 · 0.0610  
  <sub>line 1147 · C074 · recomputed from the repository: reaction/scene.ts presets</sub>
- Bubbles · 0.0980 · 0.0555  
  <sub>line 1148 · C076 · recomputed from the repository: reaction/scene.ts presets</sub>
- The state texture is `RG32F` wherever the GPU can render to it, and `RG16F` elsewhere.  
  <sub>line 1152 · C080 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- Cost. 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the… (figures: 2,400, 600, 1,200)  
  <sub>line 1154 · C081 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>
- Limits. The grid has one texel for every two CSS pixels and is at most 640 texels wide.  
  <sub>line 1158 · C405 · recomputed from the repository: reaction/scene.ts grid clamp</sub>

### Sonic Orbit

- A sound whose spectrogram is the word you type, found by the page and heard back from… (figure: 95)  
  <sub>line 1166 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- the word · drawing: 512 moments × 257 pitches  
  <sub>line 1178 · C629 · defined on the page: picture.ts: FRAMES, PITCHES</sub>
- 24,576 samples · their picture, phases included  
  <sub>line 1181 · C631 · defined on the page: picture.ts: LENGTH</sub>
- miss -- "up to 240 rounds" --> sound  
  <sub>line 1183 · C630 · defined on the page: find.ts: ROUNDS</sub>
- Image description: Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In… (figure: 22)  
  <sub>line 1198 · C632 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- Diagram description: A 25 ms timer asks the audio engine which steps fall in the next… (figures: 95, 120)  
  <sub>line 1206 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Participant: setInterval 25 ms  
  <sub>line 1207 · C099 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>line 1215 · C100 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>line 1218 · C101 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms and the groove still holds  
  <sub>line 1225 · C102 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- $`\displaystyle V(t, f)`$ (figure: 2)  
  <sub>line 1239 · C633 · defined on the page: formula</sub>
- Its 24,576 samples are moved together to make the sum of $`(P - \text{drawing})^2`$ over 131,584 places as small…  
  <sub>line 1243 · C634 · defined on the page: picture.ts: LENGTH, FRAMES × PITCHES</sub>
- Seen through a bell, a sound's picture is an analytic function in disguise, and such a… (figure: 1)  
  <sub>line 1245 · C594 · defined on the page: area 1 in the time–frequency plane</sub>
- the display formula at this line (figures: 2, 1)  
  <sub>line 1249 · C595 · defined on the page: formula</sub>
- Squares give $`\beta = 1.1803`$. Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figures: 1.1803, 1.1596)  
  <sub>line 1253 · C596 · defined on the page: find.test.ts: knows what a lattice of holes leaves</sub>
- Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figure: 37.1)  
  <sub>line 1253 · C597 · defined on the page: find.test.ts: missOfLattice()</sub>
- It asks only for the overtones 3 to 24 of the A at 110 Hz, with silence between them.  
  <sub>line 1255 · C598 · defined on the page: picture.ts: LOWEST, HIGHEST, NOTE</sub>
- Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a… (figures: 1, 3.5, 0, 3.2)  
  <sub>line 1257 · C082 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- Voices: The bell is two-operator FM: a sine modulator at 3.5 times the carrier frequency…  
  <sub>line 1259 · C093 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s…  
  <sub>line 1259 · C094 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- $`f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)`$ … (figures: 2, 2.2)  
  <sub>line 1263 · C095 · recomputed from the repository: audio/engine.ts bell</sub>
- Two clocks: Following Chris Wilson's A Tale of Two Clocks, a timer fires every 25 ms. It… (figure: 120)  
  <sub>line 1267 · C096 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figures: 60, 4)  
  <sub>line 1267 · C097 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figure: 0)  
  <sub>line 1267 · C116 · defined on the page: the index the formula uses</sub>
- $`\text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}`$ … (figure: 1)  
  <sub>line 1271 · C098 · recomputed from the repository: audio/engine.ts #schedule</sub>
- The windows overlap, so a tick up to 95 ms late (look-ahead minus one tick) leaves no gap.  
  <sub>line 1277 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$)… (figures: 60, 25)  
  <sub>line 1277 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- The chart shows the first ticks at the default 112 BPM, with swing at 0 so the… (figures: 60, 4, 112, 134)  
  <sub>line 1279 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once and schedules step i =… (figures: 0, 60)  
  <sub>line 1290 · C112 · recomputed from the repository: same as C113</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once… (figure: 95)  
  <sub>line 1290 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Chart title: Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1291 · C109 · recomputed from the repository: tempo</sub>
- Windows · 120 ms · start() at 0 (0, 120ms) · tick at 25 (25, 120ms) · tick at 50 (50… (figures: 120, 75, 100, 200, 220, 225)  
  <sub>lines 1295–1301 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() (60, 0ms) · i = 1, scheduled by tick 75 (194, 0ms) · i = 2… (figures: 225, 328, 0)  
  <sub>lines 1303–1305 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1316 · C115 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of this…  
  <sub>line 1318 · C113 · recomputed from the repository: SonicOrbit.svelte defaults; the banner draws DEFAULT_SCORE (`docs/media/tools/svgs.py`:118)</sub>
- kick E(4,16) x... x... x... x...  
  <sub>line 1322 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- hat E(9,16), rotated 2 x.x. x.xx .x.x .xx.  
  <sub>line 1323 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bass E(5,16), seeded rotation ..x. .x.. x..x ..x.  
  <sub>line 1324 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bell E(6,16), seeded rotation .x.. x..x .x.. x..x  
  <sub>line 1325 · C120 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Orbits: Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for…  
  <sub>line 1328 · C121 · recomputed from the repository: orbit.ts seeds</sub>
- $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every… (figure: 7)  
  <sub>line 1328 · C122 · recomputed from the repository: orbit.ts VERTEX; orbit.ts pulse decay</sub>
- $`\omega = 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)`$ … (figures: 2, 0.16, 0.84, 1, 0.22, 0.08)  
  <sub>line 1332 · C123 · recomputed from the repository: orbit.ts VERTEX</sub>
- While the word plays, it looks at the newest samples with 8,192-point transforms, at the…  
  <sub>line 1338 · C600 · defined on the page: ring.ts: the look at what goes out</sub>
- transforms, at the rate your audio device… (figure: 8,192)  
  <sub>line 1338 · C599 · defined on the page: ring.ts</sub>
- Kick sine 150 → 42 Hz  
  <sub>line 1347 · C083 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise high-pass 7.8 kHz  
  <sub>line 1348 · C084 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>line 1350 · C085 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>line 1351 · C086 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus · 0.8  
  <sub>line 1352 · C087 · recomputed from the repository: audio/engine.ts</sub>
- send · 0.45  
  <sub>line 1353 · C088 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR 3.2 s  
  <sub>line 1354 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>line 1355 · C090 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser last 32,768 samples  
  <sub>line 1359 · C601 · defined on the page: engine.ts: scope</sub>
- Analyser FFT 512  
  <sub>line 1362 · C091 · recomputed from the repository: audio/engine.ts</sub>
- up to 16,384 particles 256-bin spectrum each frame  
  <sub>line 1364 · C092 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- Cost. A round of the search is 768 transforms of 512 points.  
  <sub>line 1379 · C602 · defined on the page: find.ts: two pictures' worth of pairs and one back, 256 each</sub>
- On an Apple M4 a sound on every pitch takes 1.4–2.6 s, over 8 words, and one on a single… (figure: 0.2–0)  
  <sub>line 1379 · C603 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- The WAV file is 49 kB.  
  <sub>line 1379 · C604 · defined on the page: 44 bytes and 2 for each of 24,576 samples</sub>
- In the score, one `drawArraysInstanced` call draws every particle; the quad's corners… (figure: 256)  
  <sub>line 1381 · C127 · recomputed from the repository: fftSize/2</sub>
- Diagram description: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to… (figures: 16,384, 45, 1,024)  
  <sub>line 1387 · C126 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor · 2,048 · 4,096 start · 8,192 · 16,384 full  
  <sub>line 1388 · C124 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- Instances. One step right (×2) after two samples at or above 58 fps; one step left (½)… (figure: 45)  
  <sub>line 1393 · C125 · recomputed from the repository: orbit.ts thresholds</sub>
- On a phone the ladder's ceiling is 8,192 (`SonicOrbit.svelte`).  
  <sub>line 1395 · C128 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- Tests. `theory.test.ts` checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic…  
  <sub>line 1397 · C129 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- An endless sheet is filled as well as known · From phases by lot, a sheet without edges… (figure: 37.1)  
  <sub>line 1403 · C605 · defined on the page: find.test.ts</sub>
- What you hear is the word · In a browser the word plays through the whole audio graph… (figure: 1.5)  
  <sub>line 1405 · C606 · defined on the page: sonic.test.ts</sub>
- Another program agrees · `song-proof.mjs` finds 8 words in both voices and has ffmpeg… (figures: 35.4–37, 4.0–10, 3.3)  
  <sub>line 1408 · C607 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- A letter has edges, so its miss may fall to either side of the 37.1%, which holds for an…  
  <sub>line 1410 · C608 · defined on the page: find.test.ts</sub>
- Eight letters are all that fit into three seconds and 22 overtones.  
  <sub>line 1410 · C609 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- In the score, a stall longer than 95 ms can be heard: the scheduler then books steps at…  
  <sub>line 1410 · C406 · recomputed from the repository: audio/engine.ts: LOOKAHEAD 0.12 s minus TICK_MS 25</sub>

### Glyph Suite

- Skins, one per connected piece · Matrix, outline cut into the cells · Factorise A = LDLᵀ… (figure: 40)  
  <sub>line 1433 · C134 · recomputed from the repository: `src/lib/engine/glyph/drum.ts` MODES</sub>
- In 1966 Mark Kac asked whether the pitches also fix the shape.  
  <sub>line 1453 · C438 · published source: Crossref, doi:10.2307/2313748</sub>
- $`-\nabla^2\varphi_k = \lambda_k`$  
  <sub>line 1459 · C439 · defined on the page: the equation of a skin held along its outline, and the sum that drum.ts and strike.ts take</sub>
- The picture runs 60 times slower than the sound.  
  <sub>line 1463 · C440 · recomputed from the repository: glyph/drum.ts SLOWER</sub>
- It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to… (figure: 15.3)  
  <sub>line 1469 · C441 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29</sub>
- While the count is higher than the number found, the search goes on, for up to 12 rounds.  
  <sub>line 1471 · C442 · recomputed from the repository: glyph/membrane.ts modes()</sub>
- Bend the letters into asks it: major (4:5:6), minor (10:12:15) or Song, which gives one…  
  <sub>line 1473 · C512 · defined on the page: chords.ts: TUNINGS</sub>
- Solve the letter, 3 lowest modes · Slope of each pitch at every outline point · Least…  
  <sub>line 1480 · C513 · defined on the page: tune.ts: as many modes as the chord has notes</sub>
- The slope. Pushing the outline out by $`h`$ lowers a pitch by the square of how steeply its… (figure: 1908)  
  <sub>line 1489 · C514 · published source: the reference</sub>
- the display formula at this line (figure: 2)  
  <sub>line 1493 · C515 · defined on the page: exponents</sub>
- $`{\partial \lambda}{\partial h_i} = -`$ (figure: 2)  
  <sub>line 1493 · C516 · defined on the page: exponents</sub>
- It stops 1.5 cells short of the next letter, which may itself have moved.  
  <sub>line 1498 · C517 · defined on the page: tune.ts: GAP</sub>
- A notch narrower than 1.6 cells is filled, because no grid can tell how deep it goes.  
  <sub>line 1498 · C518 · defined on the page: tune.ts: NOTCH</sub>
- The correction. A coarse grid can be 35 cents wrong at the sharp notches of an M.  
  <sub>line 1499 · C519 · measured (see the methods): M in Minor solved again at 1.6, 2.5 and 4 times the grid, before the correction was added: 33.5 to 35.0 cents</sub>
- $`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$  
  <sub>line 1508 · C132 · recomputed from the repository: glyph/field.ts</sub>
- $`\psi = \sin(a + t)\cos(b - 0.7t)`$ … (figures: 1/2, 1.3)  
  <sub>line 1508 · C131 · recomputed from the repository: glyph/field.ts comment</sub>
- There $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds.  
  <sub>line 1512 · C130 · recomputed from the repository: glyph/field.ts curl()</sub>
- $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is… (figure: 0)  
  <sub>line 1512 · C133 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- Cost. On an Apple M4 a word takes a median of 0.5 s to solve, over 22 words, or 1.1 s…  
  <sub>line 1514 · C443 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 490 ms and 1,091 ms</sub>
- The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes.  
  <sub>line 1514 · C444 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: 12,072 to 12,500 points</sub>
- A blow then costs the page a median of 7–11 ms, most of it for the sound. The first one… (figure: 0.1–0)  
  <sub>line 1514 · C445 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 6.6 and 10.5 ms, first blow 111 and 231 ms</sub>
- Frames stay at a median of 16.7 ms while the letters ring.  
  <sub>line 1514 · C446 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29</sub>
- Bending a word into chords takes a median of about 5 s, and up to 10 s, on the same…  
  <sub>line 1514 · C520 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: median 5.2 s, worst 9.6 s</sub>
- Drum's code is 19.6 kB gzip and arrives only when you open the mode.  
  <sub>line 1514 · C447 · measured (see the methods): `node docs/tools/measure-bundle.mjs` openingDrum</sub>
- Swarm draws 9,000 particles, or 5,000 on a phone, as squares with `fillRect`, one call…  
  <sub>line 1514 · C135 · recomputed from the repository: glyph/host.ts (phone: max-width 48rem)</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figure: 10,000)  
  <sub>line 1520 · C449 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: 10,000 and 9,856 points</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figures: 0.01, 20, 0.2)  
  <sub>line 1520 · C450 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.0082% and -0.0087%; worst of 20, 0.198% and 0.194%; order 2.00 and 1.99</sub>
- Do the twins match? · each other, and the six pitches that Driscoll published · 40… (figures: 0.03, 0.11, 35)  
  <sub>line 1521 · C451 · measured (see the methods): `node docs/tools/drum-proof.mjs twins`, Apple M4, 2026-12-29: 0.0255%, 0.105% and 34.5%</sub>
- Is a pitch missed? · the count of signs, in every letter of 22 words · none  
  <sub>line 1522 · C452 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: missed 0 in each word</sub>
- Does it sound like the wave? · the wave equation on the same grid, stepped through time… (figures: 12, 0.03)  
  <sub>line 1523 · C453 · measured (see the methods): `node docs/tools/drum-proof.mjs wave`, Apple M4, 2026-12-29: within 0.025 of a bin</sub>
- Is the inverse worth it? · the same Lanczos iteration on the matrix itself · 13–21 times…  
  <sub>line 1524 · C454 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29, two runs: 12.7 to 20.9 times</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figure: 22)  
  <sub>line 1525 · C521 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figures: 683, 2, 21, 15)  
  <sub>line 1525 · C522 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: 1.9 cents at most in 21 words, 15 in GRAVITY</sub>
- Does it ring that chord? · the wave equation, stepped through time on a bent F and a… (figure: 1)  
  <sub>line 1526 · C523 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 0.54 and 0.36 cents</sub>
- unit steps on 2², 4², 16² and 64² grids…  
  <sub>line 1528 · C136 · recomputed from the repository: hilbert.test.ts</sub>
- Limits. Corners that point inwards are solved less exactly: the lowest pitch of an L is… (figures: 0.14, 10,800)  
  <sub>line 1530 · C455 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.1445%</sub>
- On the curve that Plomp and Levelt measured, a bent F or M is only 3–25% less rough to…  
  <sub>line 1530 · C524 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 57.1 to 42.7 and 43.2, 47.6 to 43.0 and 46.4</sub>
- Some shapes do not get there: a round 😀 stays 416 cents off, and a letter with no room…  
  <sub>line 1530 · C525 · measured (see the methods): the lab, the emoji in Major</sub>

### Sense Grid

- write(3,4) = blue, stamp w₁  
  <sub>line 1555 · C139 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- write(3,4) = red, stamp w₂ > w₁  
  <sub>line 1557 · C140 · defined on the page: illustrative write</sub>
- $`\max(c, c_r) + 1 ,\; w' = w = w_r`$ … (figures: 1, 0)  
  <sub>line 1579 · C138 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- $`(p,\ 0) ,\; p > w`$ … (figure: 1)  
  <sub>line 1579 · C137 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the… (figure: 0)  
  <sub>line 1585 · C144 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8 wall · ms since epoch · base 36 · 9 digits · 9 : · 10-13 counter · base 36 · 4… (figures: 14, 15)  
  <sub>lines 1593–1597 · C145 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- Image description: HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a… (figures: 10, 13, 36, 14, 15)  
  <sub>line 1607 · C146 · recomputed from the repository: same as C152</sub>
- delta {5,6}  
  <sub>line 1622 · C407 · defined on the page: an illustrative cell</sub>
- lost (loss 10%)  
  <sub>line 1623 · C141 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- delta {7,8}  
  <sub>line 1624 · C408 · defined on the page: an illustrative cell</sub>
- delivered twice (duplication 5%)  
  <sub>line 1625 · C142 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- loop anti-entropy every 1.5 s  
  <sub>line 1627 · C143 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- the lost {5,6} arrives  
  <sub>line 1629 · C409 · defined on the page: the same illustrative cell</sub>
- Pack it into 16 bytes  
  <sub>line 1692 · C533 · defined on the page: check.ts: WORDS, four of 32 bits</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 3, 18, 402)  
  <sub>line 1722 · C534 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 2, 1)  
  <sub>line 1722 · C535 · defined on the page: the numbers of the writes</sub>
- Names settle a tie · 4 · 28 of 2,672 · A and B write at the same time and swap messages.…  
  <sub>line 1723 · C536 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figures: 4, 78, 2,688)  
  <sub>line 1724 · C537 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figure: 1)  
  <sub>line 1724 · C538 · defined on the page: the number of the write</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 3,225, 28, 2,672)  
  <sub>line 1728 · C539 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 1, 2)  
  <sub>line 1728 · C552 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2,672)  
  <sub>line 1728 · C553 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 2, 1)  
  <sub>line 1728 · C554 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2)  
  <sub>line 1728 · C555 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Anti-entropy resends the full state, at most 20 × 14 = 280 entries.  
  <sub>line 1733 · C147 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- On an Apple M4, Every order takes 0.9 s for its first question, 130,169 states and… (figures: 548,640, 3.6)  
  <sub>line 1733 · C540 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- It runs in a worker, and frames stay at a median of 16.7 ms while it does.  
  <sub>line 1733 · C541 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Tests. `crdt.test.ts` has 34 cases.  
  <sub>line 1735 · C148 · recomputed from the repository: vitest</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with…  
  <sub>line 1735 · C149 · recomputed from the repository: crdt.test.ts</sub>
- Three replicas converge after 35% loss, 20% duplication and a partition, once…  
  <sub>line 1735 · C150 · recomputed from the repository: crdt.test.ts three-replica test</sub>
- States packed into 16 bytes must be as many as states written out as text, and the…  
  <sub>line 1737 · C542 · defined on the page: check.ts: WORDS</sub>

### Quantum Docs

- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node  
  <sub>line 1759 · C160 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- And a model that only runs forwards answers the wrong question: nobody wants to know… (figure: 180)  
  <sub>line 1782 · C496 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- so much as what would… (figure: 180)  
  <sub>line 1782 · C495 · defined on the page: prose</sub>
- 10 · `a ? b : c` · right  
  <sub>line 1788 · C151 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 · `or` · left  
  <sub>line 1789 · C152 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 · `and` · left  
  <sub>line 1790 · C153 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 · `==` `!=` · left  
  <sub>line 1791 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 · `<` `<=` `>` `>=` · left  
  <sub>line 1792 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 · `+` `-` · left  
  <sub>line 1793 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 · `*` `/` `%` · left  
  <sub>line 1794 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 · unary `-a`, `+a`, `not a` · prefix  
  <sub>line 1795 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 · `^` · right, above unary  
  <sub>line 1796 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- $`\displaystyle \min_{\mathbf{x}} \sum_i \left( \frac{x_i - x_{0,i}}{s_i} \right)^2 \quad \text{with} \quad f(\mathbf{x}) = \text{wanted}, \quad g_j(\mathbf{x}) = g_j(\mathbf{x}_0), \quad \mathbf{l} \le \mathbf{x} \le \mathbf{u}`$  
  <sub>line 1810 · C497 · defined on the page: the least-change problem; calc/ask.ts</sub>
- The flowchart shows the 13 cells of the document's sheet.  
  <sub>line 1822 · C161 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and… (figure: 2,500)  
  <sub>line 1828 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9… (figure: 4,000)  
  <sub>line 1828 · C174 · recomputed from the repository: QuantumDocs.svelte verdict formula</sub>
- scripts · 180 KB  
  <sub>line 1829 · C162 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- images · 420 KB  
  <sub>line 1830 · C163 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- fonts · 60 KB  
  <sub>line 1831 · C164 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- bandwidth 9 Mbps  
  <sub>line 1832 · C165 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- rtt · 150 ms  
  <sub>line 1833 · C166 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- constant budget 2,500 ms  
  <sub>line 1834 · C167 · recomputed from the repository: QuantumDocs.svelte</sub>
- handshake = rtt \* 3  
  <sub>line 1836 · C168 · recomputed from the repository: QuantumDocs.svelte</sub>
- download = weight \* 8 / bandwidth  
  <sub>line 1837 · C169 · recomputed from the repository: QuantumDocs.svelte</sub>
- parse = scripts \* 1.2  
  <sub>line 1838 · C170 · recomputed from the repository: QuantumDocs.svelte</sub>
- lcp = handshake + download + parse \* 0.4  
  <sub>line 1839 · C171 · recomputed from the repository: QuantumDocs.svelte</sub>
- $`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$  
  <sub>line 1859 · C175 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" of the page as it opens, which the…  
  <sub>line 1863 · C177 · recomputed from the repository: lcp and headroom in seconds</sub>
- The source panel cuts the lcp formula off after `parse`; the cell holds… (figure: 0.4)  
  <sub>line 1863 · C172 · recomputed from the repository: QuantumDocs.svelte lcp formula (the screenshot's input box shows it up to `parse`)</sub>
- In Node on an Apple M4, with the code warm, opening a question about lcp, bounds… (figures: 12, 0.10, 1, 6, 50, 300, 160, 364, 112)  
  <sub>line 1891 · C498 · measured (see the methods): timed by hand with Vitest: three runs, 2026-12-30</sub>
- Cost. The source panel reports how many cells were recomputed and how long it took: 12… (figure: 0.10)  
  <sub>line 1891 · C178 · read off the screenshot: `docs/media/quantum-docs-*.webp` source panel; time depends on the machine</sub>
- With two answers kept, the longest task on the page's own thread fell from 90 ms to none… (figures: 50, 364, 112)  
  <sub>line 1891 · C556 · measured (see the methods): a drag with weight and parse kept, long tasks before and after, 2026-12-31, Apple M4</sub>
- So with answers kept the proof is a job for a worker (`prove.worker.ts`), sent once the… (figure: 160)  
  <sub>line 1891 · C499 · recomputed from the repository: QuantumDocs.svelte edited()</sub>
- Tests. Three files share 59 cases, and the browser adds its own…  
  <sub>line 1893 · C500 · recomputed from the repository: Vitest per file</sub>
- `calc.test.ts` has 32 on the sheet.  
  <sub>line 1895 · C180 · recomputed from the repository: vitest</sub>
- `ask.test.ts` has 15 on the three readings.  
  <sub>line 1896 · C501 · recomputed from the repository: Vitest; calc/ask.test.ts</sub>
- `question.test.ts` has 12 on whole questions. More than 40,000 points that keep an…  
  <sub>line 1897 · C502 · recomputed from the repository: Vitest; calc/question.test.ts</sub>
- Bounds can be wider than the truth, never narrower, given that `Math.exp`, `Math.sin`… (figure: 13)  
  <sub>line 1900 · C511 · defined on the page: interval.ts: the margin given to library functions</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one… (figures: 4,000, 13)  
  <sub>line 1900 · C416 · measured (see the methods): a chain of n cells in Node 22: 2,000 cells compute, 4,000 throw RangeError; QuantumDocs.svelte sheet definition</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one… (figure: 13)  
  <sub>line 1900 · C503 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>

## Data model and formats

- Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute.  
  <sub>line 1997 · C182 · recomputed from the repository: `src/lib/server/content.ts`: Math.max(1, Math.round(words / WORDS_PER_MINUTE))</sub>
- date: "2026-01-31"  
  <sub>line 2002 · C183 · defined on the page: an example front matter</sub>
- It holds 18 entries: 7 pages, 8 labs and 3 projects.  
  <sub>line 2011 · C184 · measured (see the methods): the search.json that `npm run build` prerenders</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 2033 · C186 · recomputed from the repository: same as C151</sub>

## Reference

### Scripts

- `dev` · `vite dev`, at <http://localhost:5173>  
  <sub>line 2047 · C249 · published source: Vite documentation: server.port defaults to 5173</sub>
- `preview` · `vite preview`, at <http://localhost:4173>  
  <sub>line 2049 · C250 · published source: Vite documentation: preview.port defaults to 4173</sub>
- `test:unit` · `vitest run`: the unit suite, in about 2 s  
  <sub>line 2053 · C190 · read from the GitHub API: `gh run view 52489190431 --json jobs`, step 'npm run test:unit'</sub>
- `test:e2e` · `playwright test`: builds and serves on :4173 (locally it reuses a server…  
  <sub>line 2054 · C023 · recomputed from the repository: `playwright.config.ts` webServer port and reuseExistingServer: !process.env.CI</sub>
- `test` · unit, then browser: a unit failure stops it after about 2 s, before the browser…  
  <sub>line 2055 · C189 · read from the GitHub API: `gh run view 52489190431 --json jobs`, step 'npm run test:unit'</sub>

### Lab parameters

- Height above the table · 120 mm · Range 8–240 mm; the word is sharp at 120 mm  
  <sub>line 2099 · C482 · recomputed from the repository: CausticLens.svelte defaults; optics/scene.ts DISTANCE</sub>
- Width of the light · 0.10° · Range 0–1.5°; the sun is 0.53°  
  <sub>line 2100 · C483 · recomputed from the repository: CausticLens.svelte; optics/glass.ts SUN</sub>
- Walk round it · 14° · Range −60° to 60°  
  <sub>line 2101 · C484 · recomputed from the repository: CausticLens.svelte</sub>
- Light between the letters · 30% · Range 15–70% of the light on them, step 5%; shapes a…  
  <sub>line 2102 · C485 · recomputed from the repository: CausticLens.svelte</sub>
- Weight · 8 kg · Range 1–12 kg, step 0.5 kg  
  <sub>line 2106 · C591 · defined on the page: BoneScript.svelte</sub>
- It may sag · 0.5 mm · Range 0.2–2 mm  
  <sub>line 2107 · C592 · defined on the page: BoneScript.svelte</sub>
- Steps per second · 9 · Range 1–30  
  <sub>line 2115 · C430 · recomputed from the repository: HoloCascade.svelte</sub>
- Pressure iterations · 24 · Range 1–60  
  <sub>line 2119 · C191 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- Vorticity confinement · 28 · Range 0–60  
  <sub>line 2120 · C192 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- Dissipation · 0.90 /s · Range 0–4, step 0.05  
  <sub>line 2121 · C193 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- Splat radius · 0.22 · Range 0.05–0.8  
  <sub>line 2122 · C194 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- Feed rate F · 0.0367 · Range 0.01–0.10, step 0.0001  
  <sub>line 2128 · C195 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- Kill rate k · 0.0649 · Range 0.045–0.070, step 0.0001  
  <sub>line 2129 · C196 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- Solver steps / frame · 14 · Range 1–32  
  <sub>line 2130 · C197 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- Brush radius · 9 texels · Range 3–24  
  <sub>line 2131 · C198 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- Save as WAV · — · Button: the found sound, 16 bits at 8,000 Hz  
  <sub>line 2142 · C610 · defined on the page: save.ts; picture.ts: RATE</sub>
- Tempo · 112 BPM · Range 70–160  
  <sub>line 2143 · C199 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- Density · 0.45 · Range 0–1, step 0.05  
  <sub>line 2144 · C200 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- Swing · 8% · Range 0–30%  
  <sub>line 2145 · C201 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- Seed · `0x2a` · Button "New seed": a random seed  
  <sub>line 2147 · C114 · recomputed from the repository: SonicOrbit.svelte defaults: seed</sub>
- Step cells · the default score · 4 × 16 toggle buttons (kick, hat, bass, bell)  
  <sub>line 2149 · C354 · recomputed from the repository: audio/engine.ts VOICES; SonicOrbit.svelte one cell per step</sub>
- Weight · 720 · Range 100–900, step 10  
  <sub>line 2154 · C202 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- Spring tension · 34 /s² · Range 2–120  
  <sub>line 2155 · C203 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- Curl turbulence · 0.35 · Range 0–1.5  
  <sub>line 2156 · C204 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- Velocity kept / s · 6% · Range 0.5–60%, step 0.5%  
  <sub>line 2157 · C205 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- Lowest pitch · 82 Hz · Range 40–220  
  <sub>line 2161 · C456 · recomputed from the repository: GlyphSuite.svelte</sub>
- Ring · 0.70 s · Range 0.1–2, step 0.05  
  <sub>line 2162 · C457 · recomputed from the repository: GlyphSuite.svelte</sub>
- Mallet · felt · Range 0–1, step 0.05: from stick through felt to palm  
  <sub>line 2163 · C458 · recomputed from the repository: GlyphSuite.svelte</sub>
- One mode alone · off · Range 0–40: shows where one mode rests  
  <sub>line 2164 · C459 · recomputed from the repository: GlyphSuite.svelte</sub>
- Save outline as SVG · — · Button: the word as it stands, one path that fits a square of… (figure: 300)  
  <sub>line 2166 · C526 · defined on the page: outline.ts: toSvg</sub>
- Latency · 450 ms · Range 0–2,000 ms, step 10  
  <sub>line 2169 · C206 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- Packet loss · 10% · Range 0–60%  
  <sub>line 2170 · C207 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- Duplication · 5% · Range 0–50%  
  <sub>line 2171 · C208 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- Replicas · 2 · Range 2–3  
  <sub>line 2180 · C543 · defined on the page: SenseGrid.svelte</sub>
- Writes · 3 · Range 1–4; deletions count  
  <sub>line 2181 · C544 · defined on the page: SenseGrid.svelte</sub>
- Times a clock can say · 3 · Range 1–3  
  <sub>line 2182 · C545 · defined on the page: SenseGrid.svelte</sub>
- `scripts` · 180 KB · Range 0–2,000, step 5  
  <sub>line 2185 · C209 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `images` · 420 KB · Range 0–5,000, step 10  
  <sub>line 2186 · C210 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `fonts` · 60 KB · Range 0–400, step 5  
  <sub>line 2187 · C211 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `bandwidth` · 9 Mbps · Range 0.5–100, step 0.5  
  <sub>line 2188 · C212 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `rtt` · 150 ms · Range 5–600, step 5  
  <sub>line 2189 · C213 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- Formulas · 13 cells · A text field per cell, including the five inputs  
  <sub>line 2190 · C188 · recomputed from the repository: QuantumDocs.svelte definitions (13 cells) and inputs (5)</sub>
- What it should be · 1.12 s · Range between the furthest answers found, by ratio when…  
  <sub>line 2193 · C504 · recomputed from the repository: lcp of the defaults</sub>

## Performance

- The home page carries no lab engine, and opening a lab adds 15.6–31.6 kB gzip.  
  <sub>line 2206 · C636 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bytes were measured on 2026-12-31 from `npm run build` and `npm run preview` with…  
  <sub>line 2211 · C215 · defined on the page: date of the bundle measurement</sub>
- It opens the home page and each lab, records every script each one requests and gzips… (figure: 9)  
  <sub>line 2211 · C216 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- Engine markers (`#version 300 es`, `new AudioContext`, …) on `/` · none  
  <sub>line 2217 · C217 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed · < 200 KiB (204,800 characters)  
  <sub>line 2218 · C218 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- Height each lab page gains when its engine starts · 0 px  
  <sub>line 2220 · C415 · recomputed from the repository: `tests/performance.test.ts`: prerendered height equals the running height on each lab route</sub>
- Largest Contentful Paint on `/` · < 2,500 ms  
  <sub>line 2221 · C219 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- Cumulative Layout Shift on `/` · < 0.1  
  <sub>line 2222 · C220 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 34 JavaScript files: 165 kB uncompressed (161 KiB), 69.1 kB gzip.  
  <sub>line 2226 · C639 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Diagram description: Beyond the 69.1 kB gzip of the home page: Bone Script 31.6 kB, Holo… (figures: 28.9, 25.5, 25.3, 23.9, 23.2, 19.2, 15.6)  
  <sub>line 2244 · C640 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis kB, 0 to 35  
  <sub>line 2247 · C222 · defined on the page: axis range</sub>
- bars: 31.6, 28.9, 25.5, 25.3, 23.9, 23.2, 19.2, 15.6  
  <sub>line 2248 · C641 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: Bone Script… (figures: 31.6, 28.9, 25.5, 25.3, 23.9, 23.2, 19.2, 15.6)  
  <sub>line 2258 · C642 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite's Drum mode adds 19.6 kB more when you open it.  
  <sub>line 2263 · C448 · measured (see the methods): `node docs/tools/measure-bundle.mjs` openingDrum</sub>
- The per-lab figures overlap, because fourteen chunks, 13.0 kB gzip together, are shared…  
  <sub>line 2263 · C643 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- The flow diagram splits all 282.5 kB of client JavaScript so that every byte is counted…  
  <sub>line 2263 · C644 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Sankey diagram of 282.5 kB of client JavaScript, gzip: 69.1 kB for the home page and… (figures: 31.1, 182.7, 13.0)  
  <sub>line 2267 · C645 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Home page and runtime · 69.1  
  <sub>line 2279 · C646 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Other pages · 31.1  
  <sub>line 2280 · C647 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Lab chunks · 182.7  
  <sub>line 2281 · C648 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite, Drum included · 30.9  
  <sub>line 2282 · C649 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Quantum Docs · 29.0  
  <sub>line 2283 · C650 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bone Script · 28.5  
  <sub>line 2284 · C651 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sonic Orbit · 22.9  
  <sub>line 2285 · C652 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sense Grid · 18.1  
  <sub>line 2286 · C653 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Caustic Lens · 17.9  
  <sub>line 2287 · C654 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Holo Cascade · 17.2  
  <sub>line 2288 · C655 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- shared by two or more labs · 13.0  
  <sub>line 2289 · C656 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Flicker Field · 5.3  
  <sub>line 2290 · C657 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- One `import()` per lab, in `registry.ts` · you download one engine, not eight  
  <sub>line 2298 · C253 · recomputed from the repository: six entries in `src/lib/components/labs/registry.ts`, each its own `import()`</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 52489190431)  
  <sub>line 2301 · C238 · read from the GitHub API: gh run list</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figures: 2026-12-29, 14 min 51 s)  
  <sub>line 2301 · C239 · read from the GitHub API: gh run view 52489190431 createdAt/updatedAt</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 260)  
  <sub>line 2301 · C436 · measured (see the methods): the reporter's summary in that run's log: 246 passed, 14 skipped</sub>
- Diagram description: Checkout and setup-node take 2 s from 2 s, npm ci 3 s from 4 s, check 6 s from 7 s, lint… (figures: 7, 13, 2, 20, 22, 842, 44)  
  <sub>line 2312 · C244 · read from the GitHub API: `gh run view 52489190431 --json jobs`, the same steps</sub>
- Chart title: CI job "verify", run 52489190431 (time from job start)  
  <sub>line 2313 · C240 · read from the GitHub API: gh run view</sub>
- checkout + setup-node (00:00:02, 2s) · npm ci (00:00:04, 3s)  
  <sub>lines 2318–2319 · C241 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check (00:00:07, 6s) · lint (00:00:13, 7s)  
  <sub>lines 2321–2322 · C242 · read from the GitHub API: gh run view steps</sub>
- unit tests (00:00:20, 2s) · playwright install (00:00:22, 22s) · browser suite · build +… (figures: 00:00:44, 842)  
  <sub>lines 2324–2326 · C243 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 22 s into the job, before the browser is installed.  
  <sub>line 2329 · C245 · read from the GitHub API: `gh run view 52489190431 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 2339 · C246 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 2340 · C252 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 52489190431 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 2344 · C251 · read from the GitHub API: the CI run in 11 (gh run list) and the repository owner (git remote)</sub>

## Quality and correctness

- 227 unit tests check the maths beside the source, and 334 browser tests check the built…  
  <sub>line 2355 · C410 · recomputed from the repository: `npx playwright test --list`</sub>
- Diagram description: Then Vitest beside the source, 227 tests.  
  <sub>line 2365 · C258 · recomputed from the repository: vitest</sub>
- ② Vitest · 227 tests optimal transport, Snell's law bending plates, a floor for bone… (figure: 227)  
  <sub>line 2367 · C254 · recomputed from the repository: vitest</sub>
- ② Vitest · 227 tests optimal transport, Snell's law bending plates, a floor for bone… (figure: 12)  
  <sub>line 2367 · C417 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- ② Vitest · 227 tests optimal transport, Snell's law bending plates, a floor for bone… (figures: 25, 8)  
  <sub>line 2367 · C255 · recomputed from the repository: crdt.test.ts</sub>
- ② Vitest · 227 tests optimal transport, Snell's law bending plates, a floor for bone… (figures: 1, 32)  
  <sub>line 2367 · C256 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- ④ Playwright · 334 tests a11y, axe on 19 routes smoke, 200 and one h1 labs, frames and… (figure: 334)  
  <sub>line 2369 · C413 · recomputed from the repository: `npx playwright test --list`</sub>
- ④ Playwright · 334 tests a11y, axe on 19 routes smoke, 200 and one h1 labs, frames and… (figure: 19)  
  <sub>line 2369 · C314 · recomputed from the repository: `tests/routes.ts`</sub>
- ④ Playwright · 334 tests a11y, axe on 19 routes smoke, 200 and one h1 labs, frames and… (figure: 200)  
  <sub>line 2369 · C257 · recomputed from the repository: `tests/smoke.test.ts`</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7. (figures: 317, 17)  
  <sub>line 2376 · C259 · recomputed from the repository: `playwright.config.ts` projects</sub>
- The skips are declared: fifteen tests of keys, a mouse, audio or the ink solver do not… (figures: 317, 17)  
  <sub>line 2376 · C261 · recomputed from the repository: the Pixel 7 device in `playwright.config.ts`; the twelve are the six `test.skip` calls for isMobile (one, `tests/interactions.test.ts`:17, skips the three-test command-palette group; the others are :85, :106, :161, :185 and `tests/labs.test.ts`:141) and the four `once()` tests of `tests/writing.test.ts`; the two mobile-menu tests are `tests/interactions.test.ts`:73 and :176; `npx playwright test` reports 14 skipped</sub>
- A full local run on 2026-12-31 gave 317 passed and 17 skipped; its duration depends on… (figure: 842)  
  <sub>line 2376 · C260 · measured (see the methods) and read from the GitHub API: `npx playwright test` on 2026-12-30 (Apple M4); CI run 52489190431</sub>
- `a11y.test.ts` · 76  
  <sub>line 2380 · C262 · recomputed from the repository: npx playwright test --list</sub>
- `smoke.test.ts` · 42  
  <sub>line 2381 · C263 · recomputed from the repository: npx playwright test --list</sub>
- `interactions.test.ts` · 28  
  <sub>line 2382 · C264 · recomputed from the repository: npx playwright test --list</sub>
- `labs.test.ts` · 42  
  <sub>line 2383 · C265 · recomputed from the repository: npx playwright test --list</sub>
- `writing.test.ts` · 22  
  <sub>line 2384 · C431 · recomputed from the repository: npx playwright test --list</sub>
- `lens.test.ts` · 10  
  <sub>line 2385 · C486 · recomputed from the repository: `npx playwright test --list`</sub>
- `bone.test.ts` · 8  
  <sub>line 2386 · C593 · recomputed from the repository: `npx playwright test --list`</sub>
- `sonic.test.ts` · 8  
  <sub>line 2387 · C625 · recomputed from the repository: `npx playwright test --list`</sub>
- `drum.test.ts` · 20  
  <sub>line 2388 · C460 · recomputed from the repository: npx playwright test --list</sub>
- `orders.test.ts` · 18  
  <sub>line 2389 · C550 · recomputed from the repository: `npx playwright test --list`</sub>
- `document.test.ts` · 20  
  <sub>line 2390 · C551 · recomputed from the repository: `npx playwright test --list`</sub>
- `word.test.ts` · 20  
  <sub>line 2391 · C559 · recomputed from the repository: `npx playwright test --list`</sub>
- `performance.test.ts` · 8  
  <sub>line 2392 · C266 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` · 8  
  <sub>line 2393 · C267 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` · 4  
  <sub>line 2394 · C268 · recomputed from the repository: npx playwright test --list</sub>
- All, on both devices · 334  
  <sub>line 2395 · C269 · recomputed from the repository: npx playwright test --list</sub>
- Smoke. In `smoke.test.ts`, each of the 19 routes in `routes.ts` returns 200, has exactly…  
  <sub>line 2399 · C270 · recomputed from the repository: `tests/routes.ts`; smoke status</sub>
- Unknown routes return the 404 page.  
  <sub>line 2399 · C271 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## Accessibility

- The browser suite also runs axe on 19 routes in both themes, and under reduced motion…  
  <sub>line 2425 · C355 · recomputed from the repository: `tests/routes.ts`</sub>
- Automated. `a11y.test.ts` runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`… (figures: 19, 76)  
  <sub>line 2429 · C273 · recomputed from the repository: routes × 2 themes × 2 devices</sub>
- A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light… (figure: 4.5:1)  
  <sub>line 2435 · C356 · recomputed from the repository: color.test.ts: contrast('#2450e6', '#ffffff') &gt; 4.5</sub>
- Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 2435 · C279 · published source: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` · `#0b0b0c` `#f3f3f4` · 19.7 / 17.7  
  <sub>line 2439 · C274 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` · `#4b4c52` `#a6a7ad` · 8.6 / 8.2  
  <sub>line 2440 · C275 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` · `#6e6f76` `#86878e` · 5.0 / 5.5  
  <sub>line 2441 · C276 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` · `#2450e6` `#7b96ff` · 6.2 / 7.2  
  <sub>line 2442 · C277 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` · `#8b8c93` `#6a6b72` · 3.3 / 3.7, controls only  
  <sub>line 2443 · C278 · recomputed from the repository: tokens.css</sub>

## Design decisions

- The client ships no npm runtime dependencies, and fonts are self-hosted (ADR 0001). Why:…  
  <sub>line 2451 · C280 · defined on the page: `docs/adr/0001-*.md`</sub>
- Every live canvas goes through `createSurface`, and Glyph Suite's particle worker…  
  <sub>line 2452 · C281 · defined on the page: `docs/adr/0002-*.md`</sub>
- `registry.ts` maps each slug to a dynamic `import()` (ADR 0003). Why: opening one lab…  
  <sub>line 2453 · C282 · defined on the page: `docs/adr/0003-*.md`</sub>
- Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks…  
  <sub>line 2454 · C283 · defined on the page: `docs/adr/0004-*.md`</sub>
- Vitest sits beside pure modules, and Playwright runs against the production build (ADR…  
  <sub>line 2455 · C284 · defined on the page: `docs/adr/0005-*.md`</sub>
- Held by: inspection of the 20 unit-test files, each beside its module.  
  <sub>line 2455 · C557 · recomputed from the repository: find src -name '\*.test.ts'</sub>
- Diagram description: ADR 0001, no runtime dependencies, is satisfied by the colophon's… (figure: 18)  
  <sub>line 2468 · C272 · defined on the page: `docs/adr/0001`…0005</sub>
- type: "20 unit-test files, each beside its module"  
  <sub>line 2528 · C558 · recomputed from the repository: find src -name '\*.test.ts'</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 12)  
  <sub>line 2562 · C285 · recomputed from the repository: tokens.css --columns</sub>
- Components take most of their colours, durations and spacing from tokens by name; their… (figure: 2)  
  <sub>line 2562 · C357 · recomputed from the repository: component styles, e.g. QuantumDocs.svelte border-radius: 2px</sub>

## Lineage

- 1891 · Hilbert, space-filling curve · pairing old and new particles by curve rank (Glyph…  
  <sub>line 2572 · C286 · published source: footnote `[^hilbert]`</sub>
- 1904 · Michell, the limits of economy · a frame that no other can beat, and a bound that…  
  <sub>line 2573 · C577 · published source: the reference</sub>
- 1908 · Hadamard, how a pitch depends on the outline · the slope that bends a letter into…  
  <sub>line 2574 · C527 · published source: the reference</sub>
- 1946 · Gabor, a sound in time and pitch at once · the picture that a word is drawn in…  
  <sub>line 2575 · C611 · published source: the reference</sub>
- 1950 · Lanczos, eigenvalues by iteration · finding the lowest modes of a letter, run on…  
  <sub>line 2576 · C461 · published source: Crossref, doi:10.6028/jres.045.026</sub>
- 1957 · Abrikosov, whirls in superconductors · why holes stand on a lattice, and what…  
  <sub>line 2577 · C612 · published source: the reference</sub>
- 1962 · Kahn, topological sort · recomputing only the affected cells, in order (Quantum…  
  <sub>line 2578 · C287 · published source: footnote `[^kahn]`</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 1964)  
  <sub>line 2579 · C613 · published source: the reference</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 37.1)  
  <sub>line 2579 · C614 · defined on the page: find.test.ts</sub>
- 1966 · Kac, the shape of a drum · the question the Twins answer (Glyph Suite)  
  <sub>line 2580 · C462 · published source: Crossref, doi:10.2307/2313748</sub>
- 1966 · Moore, interval analysis · bounds that hold for every choice of inputs, so an…  
  <sub>line 2581 · C505 · published source: the reference</sub>
- 1969 · Cuthill & McKee, bandwidth reduction · numbering a letter's grid points from one…  
  <sub>line 2582 · C463 · published source: Crossref, doi:10.1145/800195.805928</sub>
- 1972 · Tarjan, strongly connected components · reporting the cells in a cycle (Quantum…  
  <sub>line 2583 · C288 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt, top-down operator precedence · the formula parser and its binding powers…  
  <sub>line 2584 · C289 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning, FM synthesis · the bell voice, two-operator FM; the code does not cite…  
  <sub>line 2585 · C290 · published source: footnote `[^chowning]`</sub>
- 1976 · Linnainmaa, reverse accumulation · every slope of an answer from one sweep back…  
  <sub>line 2586 · C506 · published source: the reference</sub>
- 1983 · Gray & Scott, autocatalysis · the autocatalytic reaction terms; the diffusion…  
  <sub>line 2587 · C291 · published source: footnote `[^grayscott]`</sub>
- 1984 · Griffin & Lim, sound from its spectrogram · the problem, solved here in another…  
  <sub>line 2588 · C615 · published source: the reference</sub>
- 1984 · Zhang & Suen, thinning · the line down the middle of every strut (Bone Script)  
  <sub>line 2589 · C578 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 1989)  
  <sub>line 2590 · C616 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 24,576)  
  <sub>line 2590 · C617 · defined on the page: picture.ts: LENGTH</sub>
- 1989 · Bendsøe, material as a density · growing a shape cell by cell, with half a cell…  
  <sub>line 2591 · C579 · published source: the reference</sub>
- 1991 · Brenier, polar factorisation · the one map of light that never folds, as the…  
  <sub>line 2592 · C487 · published source: the reference</sub>
- 1992 · Spall, SPSA · the gradient-free search the adjoint is measured against (Holo…  
  <sub>line 2593 · C432 · published source: Crossref, doi:10.1109/9.119632</sub>
- 1992 · Gordon, Webb & Wolpert, isospectral drums · the two shapes behind the Twins…  
  <sub>line 2594 · C464 · published source: Crossref, doi:10.1090/S0273-0979-1992-00289-6</sub>
- 1993 · Pearson, complex patterns · the (F, k) plane the presets sit in, and the lab's…  
  <sub>line 2595 · C292 · published source: footnote `[^pearson]`</sub>
- 1999 · Stam, Stable Fluids · the unconditionally stable fluid solver (Holo Cascade)  
  <sub>line 2596 · C293 · published source: footnote `[^stam]`</sub>
- 1999 · Yu, Manolios & Lamport, TLC · states met once, nearest first, so that a…  
  <sub>line 2597 · C546 · published source: the reference</sub>
- 2001 · Fedkiw, Stam & Jensen, vorticity confinement · the force that restores small…  
  <sub>line 2598 · C294 · published source: footnote `[^fedkiw]`</sub>
- 2001 · Osher & Santosa, shaping drums by level sets · an outline that moves as the zero…  
  <sub>line 2599 · C528 · published source: the reference</sub>
- 2002 · Gibou et al., irregular domains · a symmetric Laplacian that knows where an…  
  <sub>line 2600 · C465 · published source: Crossref, doi:10.1006/jcph.2001.6977</sub>
- 2002 · Musuvathi et al., CMC · checking the code that runs, and no model of it (Sense…  
  <sub>line 2601 · C547 · published source: the reference</sub>
- 2003 · Bjorklund, even timing · the necklaces the closed-form rhythm reproduces (Sonic…  
  <sub>line 2602 · C295 · published source: footnote `[^bjorklund]`</sub>
- 2004 · McNamara et al., the adjoint method · finding a fluid's control forces with one…  
  <sub>line 2603 · C433 · published source: Crossref, doi:10.1145/1015706.1015744</sub>
- 2005 · Toussaint, Euclidean rhythms · the four voices' patterns (Sonic Orbit)  
  <sub>line 2604 · C296 · published source: footnote `[^toussaint]`</sub>
- 2010 · Donzé & Maler, robust satisfaction · the margin that turns a test into a number…  
  <sub>line 2605 · C507 · published source: the reference</sub>
- 2011 · Shapiro et al., CRDTs · the LWW-Map as a join-semilattice (Sense Grid)  
  <sub>line 2606 · C297 · published source: footnote `[^shapiro]`</sub>
- 2011 · Wang, Lazarov & Sigmund, projection · the sharpening that leaves no strut too…  
  <sub>line 2607 · C580 · published source: the reference</sub>
- 2013 · Wilson, A Tale of Two Clocks · look-ahead scheduling on the audio clock (Sonic…  
  <sub>line 2608 · C298 · published source: footnote `[^wilson]`</sub>
- 2013–2016 · Sims, reaction–diffusion tutorial · the diffusion rates, time step, stencil…  
  <sub>line 2609 · C301 · published source: footnote `[^sims]`: the tutorial page's own copyright line</sub>
- 2014 · Kulkarni et al., hybrid logical clocks · wall time plus a counter, so stamps stay…  
  <sub>line 2610 · C299 · published source: footnote `[^kulkarni]`</sub>
- 2014 · Amir, Aage & Lazarov, multigrid for growing shapes · solving a plate of thin…  
  <sub>line 2611 · C581 · published source: the reference</sub>
- 2014 · Schwartzburg et al., caustic design · the idea of shaping a pane by optimal…  
  <sub>line 2612 · C488 · published source: the reference</sub>
- 2015 · Flandrin, zeros of a spectrogram · counting the holes, and knowing that there is…  
  <sub>line 2613 · C618 · published source: the reference</sub>
- 2020 · Ottosson, OKLab · the engines' colour ramps and dye hues (Surface, Holo Cascade)  
  <sub>line 2614 · C303 · published source: footnote `[^ottosson]`</sub>
- 2020 · Jacobs & Léger, back-and-forth method · solving the transport on the grid, fast…  
  <sub>line 2615 · C489 · published source: the reference</sub>

## Codebase

**Full cloc counts.** The README's table keeps files and code lines; the
blank and comment lines are here, per language.

- `src/` without tests: 160 files, 2,824 blank, 2,446 comment, 26,215 code
  - TypeScript: 102 files, 1,223 blank, 2,060 comment, 13,702 code
  - Svelte: 43 files, 1,496 blank, 344 comment, 11,647 code
  - CSS: 3 files, 105 blank, 42 comment, 585 code
  - JSON: 11 files, 0 blank, 0 comment, 254 code
  - HTML: 1 file, 0 blank, 0 comment, 27 code
- `src/lib/engine` (all TypeScript): 64 files, 1,010 blank, 1,901 comment, 12,320 code
- Unit tests (`src/**/*.test.ts`): 20 files, 243 blank, 91 comment, 2,722 code
- Browser tests and route list (`tests/`): 16 files, 206 blank, 70 comment, 1,708 code

The section's entries:

- The whole site is about 26,000 lines of code in 160 files, and its engines are 12,320 of…  
  <sub>line 2621 · C411 · recomputed from the repository: cloc</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 64 files, or 14,221… (figure: 2.12)  
  <sub>line 2623 · C304 · recomputed from the repository: cloc --version</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 64 files, or 14,221… (figures: 64, 14,221)  
  <sub>line 2623 · C412 · recomputed from the repository: cloc; non-blank lines of `src/lib/engine`</sub>
- `src/` without tests · 160 · 26,215  
  <sub>line 2627 · C305 · recomputed from the repository: cloc</sub>
- ↳ Svelte · 43 · 11,647  
  <sub>line 2628 · C306 · recomputed from the repository: cloc</sub>
- ↳ TypeScript · 102 · 13,702  
  <sub>line 2629 · C307 · recomputed from the repository: cloc</sub>
- ↳ CSS · 3 · 585  
  <sub>line 2630 · C308 · recomputed from the repository: cloc</sub>
- ↳ JSON, HTML · 12 · 281  
  <sub>line 2631 · C309 · recomputed from the repository: cloc</sub>
- `src/lib/engine` (all TypeScript) · 64 · 12,320  
  <sub>line 2632 · C310 · recomputed from the repository: cloc</sub>
- Unit tests · 20 · 2,722  
  <sub>line 2633 · C311 · recomputed from the repository: cloc</sub>
- Browser tests and route list (`tests/`) · 16 · 1,708  
  <sub>line 2634 · C312 · recomputed from the repository: cloc</sub>
- On top of the code, cloc counts 2,824 blank and 2,446 comment lines in `src/` without… (figures: 1,010, 1,901)  
  <sub>line 2636 · C313 · recomputed from the repository: cloc</sub>
- ├── routes/ 19 pages, the journal's hidden while it is empty  
  <sub>line 2647 · C343 · recomputed from the repository: `tests/routes.ts`, which lists every page; `npm run build` prerenders all but `/blog` and `/contact`</sub>

## Development

- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 1)  
  <sub>line 2721 · C315 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 2)  
  <sub>line 2721 · C316 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 3)  
  <sub>line 2721 · C317 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 4)  
  <sub>line 2725 · C318 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 5)  
  <sub>line 2725 · C319 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 6)  
  <sub>line 2725 · C320 · defined on the page: step label</sub>

## History

- It grew from a first commit with 15 page routes to six lab engines on a shared core, in… (figures: 285, 2026-12-21)  
  <sub>line 2764 · C321 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f; git log -1 --date=short ac42e1f</sub>
- Diagram description: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.… (figures: 2025-12-12, 185, 12, 16)  
  <sub>line 2772 · C328 · recomputed from the repository: git log --reverse --date=short ac42e1f and git ls-tree -r 75601bf</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 2774 · C322 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 2777 · C323 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 2778 · C324 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : tokens.css  
  <sub>line 2779 · C325 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 2782 · C326 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2783 · C327 · recomputed from the repository: surface.ts first added</sub>
- 2025-11-22 · `75601bf` · First commit: routes for work, labs and blog, and planning docs  
  <sub>line 2791 · C388 · recomputed from the repository: `git log --diff-filter=A` for the first commit: commit `75601bf`</sub>
- 2025-12-12 · `7085b8c` · Moves the Svelte configuration to TypeScript  
  <sub>line 2792 · C389 · recomputed from the repository: `git log --diff-filter=A` for `svelte.config.ts`: commit `7085b8c`</sub>
- 2026-10-08 · `92d72ce` · Adds `tokens.css`  
  <sub>line 2793 · C390 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/styles/tokens.css`: commit `92d72ce`</sub>
- 2026-10-08 · `cbde675` · Adds the palette in `layout/`  
  <sub>line 2794 · C391 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/CommandPalette.svelte`: commit `cbde675`</sub>
- 2026-10-08 · `e39ad9d` · Adds the browser suite  
  <sub>line 2795 · C392 · recomputed from the repository: `git log --diff-filter=A` for `tests/smoke.test.ts`: commit `e39ad9d`</sub>
- 2026-10-08 · `c454b03` · Adds the performance HUD  
  <sub>line 2796 · C393 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/PerfHud.svelte`: commit `c454b03`</sub>
- 2026-10-08 · `b353042` · Adds the colophon  
  <sub>line 2797 · C394 · recomputed from the repository: `git log --diff-filter=A` for `src/routes/colophon/+page.svelte`: commit `b353042`</sub>
- 2026-12-16 · `4c37447` · Adds the CI workflow  
  <sub>line 2798 · C395 · recomputed from the repository: `git log --diff-filter=A` for .github/workflows/ci.yml: commit `4c37447`</sub>
- 2026-12-18 · `9b5c6f7` · Adds the engine folder, starting with `surface.ts` and `color.ts`  
  <sub>line 2799 · C396 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/surface.ts`: commit `9b5c6f7`</sub>
- 2026-12-18 · `bd01b92` · Adds the Vitest unit tests  
  <sub>line 2800 · C397 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/color.test.ts`: commit `bd01b92`</sub>
- 2026-12-18 · `07f4d21` · Adds five ADRs and `engines.md`  
  <sub>line 2801 · C398 · recomputed from the repository: `git log --diff-filter=A` for `docs/engines.md`: commit `07f4d21`</sub>
- The chart shows commits per month, from `git log --date=format:%Y-%m` at `ac42e1f`… (figure: 2026-12-21)  
  <sub>line 2803 · C329 · recomputed from the repository: commit date of ac42e1f</sub>
- Diagram description: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in… (figures: 19, 16, 2026, 285)  
  <sub>line 2818 · C334 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Chart title: Commits per month, Nov 2025 – Dec 2026  
  <sub>line 2819 · C330 · defined on the page: chart range</sub>
- x-axis: Nov 25, Dec 25, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26, Dec 26  
  <sub>line 2820 · C331 · defined on the page: month labels</sub>
- y-axis commits, 0 to 220  
  <sub>line 2821 · C332 · defined on the page: axis range</sub>
- line: 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 2822 · C333 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- In figures: 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October… (figure: 16)  
  <sub>line 2830 · C336 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Image description: Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from… (figures: 2026, 17, 19, 16)  
  <sub>line 2834 · C335 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>

## Roadmap

### Next

- Measured Lighthouse scores. `audit.md` targets ≥ 95 in every category.  
  <sub>line 2856 · C337 · recomputed from the repository: `docs/audit.md`</sub>

## Glossary

- Digest · A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests…  
  <sub>line 2933 · C338 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- FFT · Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency…  
  <sub>line 2938 · C339 · recomputed from the repository: engine.ts fftSize</sub>
- kB, KiB · 1,000 bytes; 1,024 bytes  
  <sub>line 2956 · C340 · defined on the page: unit definitions</sub>
- Laplacian · The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a…  
  <sub>line 2959 · C341 · defined on the page: notation</sub>
- Pearson map · Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map…  
  <sub>line 2968 · C300 · published source: footnote `[^pearson]`</sub>
- Phone · Here, a viewport up to 48 rem (768 px) wide; the labs and the grid overlay…  
  <sub>line 2969 · C358 · recomputed from the repository: glyph/host.ts and SonicOrbit.svelte max-width: 48rem; 48 × 16 px</sub>
- WCAG · Web Content Accessibility Guidelines; the tests check level AA of version 2.2  
  <sub>line 2990 · C342 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## The Mk series

- SvelteKit 2 · Svelte 5 · WebGL2  
  <sub>line 3001 · C359 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- Next.js 15 · React 19 · WebGPU / WebGL2  
  <sub>line 3004 · C361 · published source: github.com/667700996/Mk.02-React-WebStudio `package.json` on main (checked 2026-12-26): next 15.5.31, react 19.1.10</sub>
- Rust 2024 · ratatui  
  <sub>line 3007 · C360 · published source: github.com/667700996/Mk.03-Rust-SystemMonitor Cargo.toml on main (checked 2026-12-26): edition = "2024", ratatui 0.29.0</sub>

## Licence and credits

- Released under the MIT License, © 2025 Hwan.  
  <sub>line 3016 · C362 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische… (figures: 38, 1891)  
  <sub>line 3039 · C363 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)… (figure: 1962)  
  <sub>line 3041 · C364 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing… (figures: 1(2), 1972)  
  <sub>line 3043 · C365 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 3045 · C366 · published source: the published work itself (pratt)</sub>
- R. E. Moore, Interval Analysis, Prentice-Hall, 1966. Cited in `interval.ts`.  
  <sub>line 3047 · C508 · published source: the reference</sub>
- S. Linnainmaa, "Taylor expansion of the accumulated rounding error," BIT Numerical… (figures: 16(2), 1976)  
  <sub>line 3049 · C509 · published source: the reference</sub>
- A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals,"… (figure: 2010)  
  <sub>line 3051 · C510 · published source: the reference</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred… (figures: 38(1), 1983)  
  <sub>line 3053 · C367 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 3055 · C368 · published source: the published work itself (pearson)</sub>
- K. Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives… (figures: 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>line 3057 · C302 · published source: karlsims.com/rd.html, fetched 2026-12-23 (DA=1.0, DB=.5, Δt=1.0, 3×3 stencil centre -1, adjacent .2, diagonals .05, map k .045–.07 and F .01–.1, mitosis f=.0367 k=.0649, coral growth f=.0545 k=.062), checked against reaction/scene.ts presets, FEED_RANGE, KILL_RANGE and the STEP shader</sub>
- Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions,"… (figures: 44(4), 1991)  
  <sub>line 3059 · C490 · published source: the reference</sub>
- M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth… (figures: 146, 2020)  
  <sub>line 3061 · C491 · published source: the reference</sub>
- P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions,"… (figures: 8, 2012)  
  <sub>line 3063 · C492 · published source: the reference</sub>
- Y. Schwartzburg, R. Testuz, A. Tagliasacchi and M. Pauly, "High-contrast Computational… (figures: 33(4), 2014)  
  <sub>line 3065 · C493 · published source: the reference</sub>
- A. G. M. Michell, "The limits of economy of material in frame-structures," Philosophical… (figures: 8(47), 1904)  
  <sub>line 3067 · C582 · published source: the reference</sub>
- T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns,"… (figures: 27(3), 1984)  
  <sub>line 3069 · C583 · published source: the reference</sub>
- M. P. Bendsøe, "Optimal shape design as a material distribution problem," Structural… (figures: 1, 1989)  
  <sub>line 3071 · C584 · published source: the reference</sub>
- F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust… (figures: 43, 2011)  
  <sub>line 3073 · C585 · published source: the reference</sub>
- O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology… (figures: 49, 2014)  
  <sub>line 3075 · C586 · published source: the reference</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 3077 · C369 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 3079 · C370 · published source: the published work itself (fedkiw)</sub>
- J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation… (figures: 37(3), 1992)  
  <sub>line 3081 · C434 · published source: the published work itself</sub>
- A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint… (figures: 23(3), 2004)  
  <sub>line 3083 · C435 · published source: the published work itself</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS… (figure: 2003)  
  <sub>line 3085 · C371 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES… (figure: 2005)  
  <sub>line 3087 · C372 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data… (figure: 2011)  
  <sub>line 3089 · C373 · published source: the published work itself (shapiro)</sub>
- M. Musuvathi, D. Y. W. Park, A. Chou, D. R. Engler and D. L. Dill, "CMC: A Pragmatic… (figure: 2002)  
  <sub>line 3091 · C548 · published source: the reference</sub>
- Y. Yu, P. Manolios and L. Lamport, "Model Checking TLA+ Specifications," CHARME, 1999.  
  <sub>line 3093 · C549 · published source: the reference</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks… (figure: 2013)  
  <sub>line 3095 · C374 · published source: the published work itself (wilson)</sub>
- D. Gabor, "Theory of Communication," Journal of the Institution of Electrical Engineers… (figures: 93(26), 1946)  
  <sub>line 3097 · C619 · published source: the reference</sub>
- A. A. Abrikosov, "On the Magnetic Properties of Superconductors of the Second Group,"… (figures: 5(6), 1957)  
  <sub>line 3099 · C620 · published source: the reference</sub>
- W. H. Kleiner, L. M. Roth and S. H. Autler, "Bulk Solution of Ginzburg–Landau Equations… (figures: 133, 5, 1964)  
  <sub>line 3101 · C621 · published source: the reference</sub>
- D. W. Griffin and J. S. Lim, "Signal Estimation from Modified Short-Time Fourier… (figures: 32(2), 1984)  
  <sub>line 3103 · C622 · published source: the reference</sub>
- D. C. Liu and J. Nocedal, "On the Limited Memory BFGS Method for Large Scale… (figures: 45, 1989)  
  <sub>line 3105 · C623 · published source: the reference</sub>
- P. Flandrin, "Time–Frequency Filtering Based on Spectrogram Zeros," IEEE Signal… (figures: 22(11), 2015)  
  <sub>line 3107 · C624 · published source: the reference</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"… (figures: 21(7), 1973)  
  <sub>line 3109 · C375 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," bottosson.github.io, 2020.…  
  <sub>line 3111 · C376 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"… (figure: 2014)  
  <sub>line 3113 · C377 · published source: the published work itself (kulkarni)</sub>
- C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear… (figures: 45(4), 1950)  
  <sub>line 3115 · C466 · published source: the published work itself, checked at Crossref</sub>
- M. Kac, "Can One Hear the Shape of a Drum?," The American Mathematical Monthly 73(4)… (figure: 1966)  
  <sub>line 3117 · C467 · published source: the published work itself, checked at Crossref</sub>
- J. Hadamard, "Mémoire sur le problème d'analyse relatif à l'équilibre des plaques… (figures: 33(4), 1908)  
  <sub>line 3119 · C529 · published source: the reference</sub>
- S. J. Osher and F. Santosa, "Level Set Methods for Optimization Problems Involving… (figures: 171(1), 2001)  
  <sub>line 3121 · C530 · published source: the reference</sub>
- R. Plomp and W. J. M. Levelt, "Tonal Consonance and Critical Bandwidth," The Journal of… (figures: 38(4), 1965, 94(3), 1993)  
  <sub>line 3123 · C531 · published source: the reference</sub>
- E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices,"… (figure: 1969)  
  <sub>line 3125 · C468 · published source: the published work itself, checked at Crossref</sub>
- C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," Bulletin of… (figures: 27(1), 1992, 39(1), 1997)  
  <sub>line 3127 · C469 · published source: the published work itself, checked at Crossref</sub>
- F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric… (figures: 176(1), 2002)  
  <sub>line 3129 · C470 · published source: the published work itself, checked at Crossref</sub>
