# Evidence for the README

Every figure written in digits in [README.md](../README.md) (pitch names such as A440 and hex digests count as names) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Some diagram titles and descriptions and the series footer
only repeat figures listed elsewhere; those have no entries of their own. The repository figures were recomputed from that evidence
on the date the README's note gives. The others were measured (see
[How the figures were checked](#how-the-figures-were-checked)), are defined on the page, come from a published source or the
GitHub API, are read off a screenshot, or are a version in a name.

817 entries, one for each figure or group of figures on a README line, and 7 for claims made in words (C281, C283, C284, C421, C474, C657, C659). By kind: 263 recomputed from the repository, 201 measured (see the methods), 157 defined on the page, 151 from a published source, 29 read off a screenshot, 12 read from the GitHub API, 4 versions in a name.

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
- It is the portfolio of Hwan, a design engineer: nine interactive labs, a relay between… (figures: 30,093, 87)  
  <sub>line 33 · C636 · measured (see the methods): counted from the source</sub>
- It needs Node 22.18+ or 23.6+; Quick start has the details.  
  <sub>line 42 · C005 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>

## Demo

- The recording plays once, for 48 s; reload to replay. Under reduced motion a still of…  
  <sub>line 56 · C637 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4…  
  <sub>line 65 · C400 · defined on the page: the browser that recorded the takes: Chrome for Testing 143.0.7499.4</sub>
- The posters were found before the camera ran, their window is larger, and a script… (figures: 0.14, 6.6–10, 288, 1,400, 960, 660, 492, 6.4)  
  <sub>line 65 · C638 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- Image description: Eight figures: 30,093 lines of engine source; 87 hand-written GLSL shaders; up to 16,384… (figures: 0, 69, 526, 478, 22)  
  <sub>line 73 · C639 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 30,093 lines of engine source. The colophon counts them from the source; the table in…  
  <sub>line 81 · C640 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 87 GLSL shaders. The colophon counts them too; the same table in Deep dives splits…  
  <sub>line 82 · C641 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 16,384 instanced particles. This is the top of the instance ladder in Sonic Orbit.  
  <sub>line 83 · C382 · recomputed from the repository: orbit.ts count default</sub>
- \- 0 runtime dependencies. `package.json` has only `devDependencies`; the client source…  
  <sub>line 84 · C383 · recomputed from the repository: `package.json` has no dependencies field</sub>
- \- 70 kB of home page JavaScript. The size is measured on the production build, gzip; see…  
  <sub>line 85 · C642 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 526 unit tests and 478 browser tests. Quality and correctness describes both suites.  
  <sub>line 86 · C643 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 22 routes checked by axe. Accessibility says how they are checked.  
  <sub>line 87 · C644 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- `evidence.md` lists each figure on this page that is written in digits, with its method… (figure: 2026-12-31)  
  <sub>line 89 · C006 · defined on the page: the date of the last check, as the note gives it</sub>
- kB means 1,000 bytes. KiB (1,024 bytes) appears only where a figure meets a browser…  
  <sub>line 91 · C022 · defined on the page: unit definitions</sub>
- KB, also 1,000 bytes, appears only in figures quoted from the Quantum Docs lab.  
  <sub>line 91 · C387 · defined on the page: unit definition</sub>

## At a glance

- Holo Cascade · Makes ink flow into a word you type: an adjoint of the fluid solver finds… (figure: 32)  
  <sub>line 135 · C012 · recomputed from the repository: colophon method over `src/lib/engine/fluid`</sub>
- Flicker Field · Grows the word you type from one cell for each letter, all under one… (figure: 3,864)  
  <sub>line 136 · C645 · defined on the page: defined in the engine or lab that the line names</sub>
- Sonic Orbit · Finds the sound whose spectrogram is a word you type, by phase retrieval… (figure: 16,384)  
  <sub>line 137 · C014 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 2)  
  <sub>line 138 · C437 · recomputed from the repository: colophon method over `src/lib/engine/glyph`</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 9,000)  
  <sub>line 138 · C015 · recomputed from the repository: glyph/host.ts</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 2)  
  <sub>line 141 · C010 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 5)  
  <sub>line 141 · C011 · version in a name: `package.json` svelte ^5</sub>

## Why

- The first architecture decision record, ADR 0001, puts the stance in one line: "A WebGL…  
  <sub>line 152 · C016 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- Time runs both ways, to the last bit. Glyph Suite's marbles go 4,000 steps into the past…  
  <sub>line 166 · C646 · defined on the page: defined in the engine or lab that the line names</sub>
- The replicas converge. `crdt.test.ts` replays 60 deltas in 8 delivery orders for each of… (figure: 25)  
  <sub>line 170 · C017 · recomputed from the repository: crdt.test.ts</sub>
- Axe finds no serious WCAG 2.2 AA violation on 22 routes (`a11y.test.ts`), and the build…  
  <sub>line 171 · C647 · defined on the page: defined in the engine or lab that the line names</sub>

## Gallery

- \ (figure: 2)  
  <sub>lines 182–186 · C648 · defined on the page: table markup</sub>
- \ (figure: 2)  
  <sub>lines 190–194 · C649 · defined on the page: table markup</sub>
- Image description: Pieces. The headline says: None of these says it. Beside it the word LIGHT in its field… (figure: 99)  
  <sub>line 194 · C650 · read off the screenshot: `docs/media/pieces-page-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 198–202 · C651 · defined on the page: table markup</sub>
- Image description: Caustic Lens with light around a solid: a thicket of white posts and arches stands on a… (figures: 1, 3)  
  <sub>line 202 · C652 · read off the screenshot: `docs/media/shadow-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 206–208 · C635 · defined on the page: table markup</sub>
- \ (figure: 2)  
  <sub>lines 212–216 · C653 · defined on the page: table markup</sub>
- Image description: Flicker Field: the word LIGHT made of some hundred small blue cells with a bright… (figure: 60)  
  <sub>line 216 · C654 · read off the screenshot: `docs/media/flicker-cells-light.webp`</sub>
- (figures: 327, 62)  
  <sub>lines 219–223 · C655 · defined on the page: table markup</sub>
- Image description: One Cut: a creased sheet of paper, half open again after the cut. Behind it lie the… (figures: 327, 62)  
  <sub>line 223 · C656 · read off the screenshot: `docs/media/one-cut-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 227–229 · C588 · defined on the page: table markup</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figure: 8)  
  <sub>line 230 · C574 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figures: 8, 0.50)  
  <sub>line 230 · C575 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 234–236 · C626 · defined on the page: table markup</sub>
- Image description: Sonic Orbit singing: the word LIGHT stands in relief on the inside of a ring of staff… (figure: 60)  
  <sub>line 237 · C627 · read off the screenshot: `docs/media/sonic-word-light.webp`</sub>
- Image description: Glyph Suite, Marbles: a box filled evenly with some twelve hundred dark marbles, at step…  
  <sub>line 249 · C657 · read off the screenshot: `docs/media/marbles-page-light.webp`</sub>
- Glyph Suite, Marbles. A gas that will be the word ORDER in 3,265 steps, by the laws of…  
  <sub>line 250 · C658 · defined on the page: defined in the engine or lab that the line names</sub>
- Image description: Flicker Field, Life: five heaps of small black and grey cubes, tilted in space, that…  
  <sub>line 256 · C659 · read off the screenshot: `docs/media/life-page-light.webp`</sub>
- Image description: Sense Grid: two grids of 20 × 14 cells with identical colours and the same digest… (figure: 0)  
  <sub>line 261 · C660 · read off the screenshot: `docs/media/sense-grid-light.webp`</sub>
- Image description: The corner readouts say Flow / The word and 60 FPS  
  <sub>line 268 · C344 · read off the screenshot: `docs/media/holo-cascade-*.webp` corner readouts</sub>
- Image description: The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.  
  <sub>line 273 · C345 · read off the screenshot: `docs/media/flicker-field-*.webp` corner readouts</sub>
- Flicker Field, Chemistry. The reaction steps an RG32F ping-pong pair with a 9-point…  
  <sub>line 274 · C351 · recomputed from the repository: reaction/scene.ts RG32F target; the 9-point stencil in its shader</sub>
- Image description: The readouts say Bar 4 · step 09 and 60 FPS.  
  <sub>line 280 · C346 · read off the screenshot: `docs/media/sonic-orbit-*.webp` corner readouts</sub>
- Image description: The readouts say Skin / Strike it and 58 FPS.  
  <sub>line 285 · C347 · read off the screenshot: `docs/media/glyph-suite-*.webp` corner readouts</sub>
- Image description: Sense Grid, Every order: a disc of 130,169 dots, one for each state that three writes on…  
  <sub>line 292 · C532 · recomputed from the repository: check.test.ts: the states of the first question</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 1, 1.38)  
  <sub>line 297 · C176 · recomputed from the repository: same as C185</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 12.8, 18.3, 2.7, 20, 26.7)  
  <sub>line 297 · C179 · read off the screenshot: `docs/media/quantum-docs-*.webp`</sub>
- Image description: the 13-cell formula source  
  <sub>line 297 · C181 · recomputed from the repository: QuantumDocs sheet</sub>
- Quantum Docs. The answer was moved from 1.12 s to 819 ms, and the five inputs shared the…  
  <sub>line 298 · C494 · read off the screenshot: `docs/media/quantum-docs-*.webp` and grid-overlay-\*.webp</sub>
- Image description: The home page: the statement 'Digital matter, engineered.' set large on the 12-column…  
  <sub>line 304 · C349 · read off the screenshot: `docs/media/home-*.webp`; tokens.css --columns</sub>
- Image description: The labs index: the heading 'Living web experiments.' over a lead that begins 'Say what… (figures: 0, 11)  
  <sub>line 309 · C661 · read off the screenshot: `docs/media/labs-light.webp`</sub>
- Image description: a caption reading 12 col, 24px gutter, 51px margin, press G to hide.  
  <sub>line 361 · C350 · read off the screenshot: `docs/media/grid-overlay-*.webp` caption</sub>
- Image description: Sense Grid Sense Grid, light theme: two grids of 20 × 14 cells with identical colours… (figure: 0)  
  <sub>line 408 · C662 · read off the screenshot: `docs/media/sense-grid-light.webp`</sub>
- Captured from npm run preview with the system colour scheme emulated: desktop at 1,280 ×… (figures: 900, 1,280, 1,200, 2, 1,400, 1,680)  
  <sub>line 423 · C663 · defined on the page: defined in the engine or lab that the line names</sub>

## Quick start

- The configuration file is TypeScript (`svelte.config.ts`), and Node strips its types… (figures: 23.6, 22, 22.18, 23.0, 23.5)  
  <sub>line 434 · C020 · published source: Node.js 23.6.0 release notes (unflagged) and 22.18.0 release notes (backported); 23.0–23.5 shipped it behind --experimental-strip-types</sub>
- Use Node 22.18 or later on the 22 line, or 23.6 or later; check with `node --version`.  
  <sub>line 434 · C019 · published source: Node.js 23.6.0 and 22.18.0 release notes: type stripping without a flag; `svelte.config.ts` is TypeScript</sub>
- Open <http://localhost:5173> and press ⌘ + K (or Ctrl + K ) to jump to a page, project or…  
  <sub>line 443 · C247 · published source: Vite documentation: server.port defaults to 5173 (vite.config.ts sets no port)</sub>

## Installation

- Node.js · 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in Quick start  
  <sub>line 453 · C021 · published source: Node.js 22.18.0 and 23.6.0 release notes (as C019, C020); .github/workflows/ci.yml node-version for the 22</sub>
- npm run test:e2e # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 469 · C024 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>
- npm run preview # <http://localhost:4173>  
  <sub>line 480 · C248 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>

## Usage

- G · Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin  
  <sub>line 496 · C025 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- ← → ↑ ↓ PgUp PgDn Home End · Step a focused Quantum Docs number, or an answer, ( PgUp… (figure: 10)  
  <sub>line 500 · C026 · recomputed from the repository: QuantumDocs.svelte key handler</sub>
- Both also take the arrow keys, 4 mm a step or 16 mm with Shift .  
  <sub>line 509 · C576 · defined on the page: BoneScript.svelte: the arrow keys</sub>
- In Marbles, drag the step from −4,000 to 4,000 to see a gas become the word and fly…  
  <sub>line 510 · C664 · defined on the page: defined in the engine or lab that the line names</sub>
- The link `/labs/relay#word=2026` holds a word.  
  <sub>line 517 · C665 · defined on the page: defined in the engine or lab that the line names</sub>
- The link `/labs/pieces#word=2026` holds a word.  
  <sub>line 518 · C666 · defined on the page: defined in the engine or lab that the line names</sub>
- In those eight labs the controls sit in the Parameters panel next to the stage, or under… (figures: 64, 1,024)  
  <sub>line 520 · C378 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column; 64 rem at the 16 px root</sub>

## Architecture

- Its `load` awaits the lab's own chunk, so the prerendered HTML already holds the whole… (figures: 2026-12-31, 1,280, 900, 1,920, 1,080, 390, 844)  
  <sub>line 636 · C667 · measured (see the methods): counted from the source</sub>
- Diagram description: The prerendered page paints first, with the whole instrument in it… (figure: 17.0)  
  <sub>line 651 · C889 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- import() its own chunk, 17.0 kB gzip  
  <sub>line 661 · C888 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>

## Deep dives

- Sonic Orbit, A word · a sound that looks like this word · its 24,576 samples · the same…  
  <sub>line 703 · C628 · defined on the page: picture.ts: LENGTH</sub>
- Glyph Suite, Marbles · marbles that end up as this word · a gas, 4,000 steps earlier ·…  
  <sub>line 705 · C668 · measured (see the methods): counted from the source</sub>
- core surface, colour, random, workers · 572 · 0 · 19  
  <sub>line 727 · C669 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- gl shared by the GPU labs · 534 · 1 · 5  
  <sub>line 728 · C670 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- optics Caustic Lens, the glass · 1,467 · 6 · 9  
  <sub>line 729 · C671 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- shadow Caustic Lens, the solid · 1,724 · 5 · 15  
  <sub>line 730 · C672 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- fold One Cut · 4,801 · 10 · 125  
  <sub>line 731 · C673 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- ground planes, outlines and logic, under four of the labs · 781 · 0 · 10  
  <sub>line 732 · C674 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- bone Bone Script, the plate · 1,865 · 1 · 18  
  <sub>line 733 · C675 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- writer Bone Script, the machine · 1,874 · 2 · 18  
  <sub>line 734 · C676 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- fluid Holo Cascade · 2,439 · 32 · 7  
  <sub>line 735 · C677 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- tissue Flicker Field, the cells · 1,577 · 12 · 11  
  <sub>line 736 · C678 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- life Flicker Field, the past · 1,206 · 2 · 13  
  <sub>line 737 · C679 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- reaction Flicker Field, the chemistry · 293 · 3 · —  
  <sub>line 738 · C680 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- audio Sonic Orbit · 1,730 · 3 · 26  
  <sub>line 739 · C681 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- glyph Glyph Suite, drums and particles · 2,636 · 2 · 36  
  <sub>line 740 · C682 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- gas Glyph Suite, the marbles · 829 · 4 · 12  
  <sub>line 741 · C683 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- commission Pieces, one question for all and the stages · 1,620 · 0 · 44  
  <sub>line 742 · C684 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- works Pieces, the file that holds its cause · 397 · 0 · 12  
  <sub>line 743 · C685 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- relay Relay · 1,014 · 0 · 26  
  <sub>line 744 · C686 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- crdt Sense Grid · 1,030 · 4 · 45  
  <sub>line 745 · C687 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- calc Quantum Docs · 1,704 · 0 · 59  
  <sub>line 746 · C688 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- ¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's… (figures: 26,355, 6, 4, 9, 3, 356)  
  <sub>line 748 · C689 · measured (see the methods): counted from the source</sub>
- ² Vitest cases after parameterised tests expand: `color.ts` has 6, `random.ts` 4 and `desk.ts`… (figure: 218)  
  <sub>line 748 · C419 · recomputed from the repository: non-blank lines of `src/lib/engine/fluid/reference.ts`</sub>

### Surface

- the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 785 · C039 · recomputed from the repository: glyph.worker.ts</sub>
- The time step is clamped to 1/20 s, and the first frame after a sleep counts as 1/60 s.  
  <sub>line 787 · C353 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- $`\Delta t_0 = \tfrac{1}{60}\,\mathrm{s}`$ … (figures: 1/20, 1, 0)  
  <sub>line 791 · C040 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and… (figure: 500)  
  <sub>line 795 · C041 · recomputed from the repository: surface.ts</sub>
- Limits. Below 20 fps, simulated time falls behind the clock, because each step is clamped.  
  <sub>line 803 · C403 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20</sub>

### GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 841 · C042 · recomputed from the repository: gl/index.ts texel</sub>
- All of it fits in 460 lines, so nothing is hidden behind a library.  
  <sub>line 877 · C404 · recomputed from the repository: non-blank lines of `src/lib/engine/gl/index.ts`</sub>

### Caustic Lens

- Image description: The same solid three times, each time turned by 60° on its table. It looks like a…  
  <sub>line 909 · C690 · read off the screenshot: `docs/media/shadow-turns-light.webp`</sub>
- One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word.  
  <sub>line 911 · C691 · defined on the page: `src/lib/engine/shadow`</sub>
- 2,000,000 rays through both surfaces · Count them on the table  
  <sub>line 954 · C472 · recomputed from the repository: optics/design.ts RAYS</sub>
- In LIGHT, SHADE and GLASS as they are usually set, 5%, 3% and 11% of the letters could…  
  <sub>line 976 · C692 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Simulated annealing tries 240 moves from each of five starts, every one judged by the… (figures: 100, 1.5)  
  <sub>line 977 · C693 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- A cell goes if every ray through it meets another, and if its neighbours hang together… (figure: 9)  
  <sub>line 981 · C694 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Structure. The block has 186 × 186 × 76 cells, and all of this runs in a worker. Its… (figures: 0.3, 100)  
  <sub>line 991 · C695 · defined on the page: `src/lib/engine/shadow`</sub>
- Cost. Three words take 3.6–5.0 s on an Apple M4 and two take 1.8–3.1 s, over the nine… (figures: 242,000, 60, 40)  
  <sub>line 993 · C696 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the saved file cast them? · the words as the browser itself writes them · of all… (figures: 94, 92)  
  <sub>line 1003 · C697 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do the triangles still cast the words? · the words, for five sets of three · 98.5–99.9%… (figure: 2–9)  
  <sub>line 1004 · C698 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- And two words? · the words, for four sets of two · 98.4–99.9% dark, and 1–3% beside them  
  <sub>line 1005 · C699 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Something dark is always left beside the letters, up to 9% as much as their ink, because… (figure: 1.2)  
  <sub>line 1009 · C700 · defined on the page: `src/lib/engine/shadow`</sub>
- $`\displaystyle \begin{aligned} \max_{\varphi}\ & \int \varphi\, d\nu + \int \varphi^{c}\, d\mu\\ \varphi^{c}(\mathbf{x}) &= \min_{\mathbf{y}}\ \tfrac12\lVert\mathbf{x}-\mathbf{y}\rVert^2 - \varphi(\mathbf{y}) \end{aligned}`$  
  <sub>line 1024 · C473 · defined on the page: the quadratic cost, ½\|x−y\|²; optics/transport.ts cTransform</sub>
- The right step is the solution of a Poisson equation. The back-and-forth method climbs…  
  <sub>line 1031 · C474 · defined on the page: the inverse Laplacian; optics/cosine.ts solvePoisson</sub>
- Structure. The page puts the word on a grid of 512 × 256 cells and hands it to a worker…  
  <sub>line 1043 · C475 · recomputed from the repository: optics/scene.ts PANE</sub>
- Cost. Shaping took a median of 0.7 s for sixteen words on an Apple M4, in the worker. If… (figure: 90)  
  <sub>line 1045 · C476 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30; optics/scene.ts cost[1] &gt; 90</sub>
- Is the envelope the minimum? · a search over every pair of cells · equal to 12 decimals…  
  <sub>line 1051 · C477 · recomputed from the repository: optics.test.ts toBeCloseTo(least, 12)</sub>
- Does the light fall where it should? · the word, over sixteen words · correlation… (figures: 0.989–0, 0.2)  
  <sub>line 1055 · C478 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The STL is acrylic (n = 1.49), 120 mm wide and made to hang 120 mm above the table with…  
  <sub>line 1059 · C479 · recomputed from the repository: optics/glass.ts glassDefaults</sub>
- The glass is flat only to the eye: LIGHT needs 3.09 mm of relief, and in raking light…  
  <sub>line 1059 · C480 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The space between the letters cannot be quite dark, because one smooth surface cannot… (figure: 0)  
  <sub>line 1059 · C481 · recomputed from the repository: CausticLens.svelte floor range</sub>

### One Cut

- Why. Fold a napkin a few times, snip off a corner, and there is a snowflake, or a star… (figure: 1998)  
  <sub>line 1103 · C701 · measured (see the methods): counted from the source</sub>
- So on the folded sheet, a point at the distance $`d`$ from its edge lies at the height $`\pm d`$… (figure: 0)  
  <sub>line 1105 · C702 · measured (see the methods): counted from the source</sub>
- $`\displaystyle y(\mathbf{p}) = \pm\min_{e}\ \mathbf{n}_e\cdot(\mathbf{p}-\mathbf{a}_e), \qquad y = 0\ \text{on every edge}`$  
  <sub>line 1109 · C703 · measured (see the methods): counted from the source</sub>
- Cost. For the 36 words below, 0.5 to 8.1 s from the word to the first frame, and 1.9 s… (figures: 13, 409)  
  <sub>line 1129 · C704 · measured (see the methods): counted from the source</sub>
- Which words can be folded? · 20 in Latin letters and figures, and 17 in Hangul · all but…  
  <sub>line 1139 · C705 · measured (see the methods): counted from the source</sub>
- How many common nouns can be? · 50 in English and 50 in Korean, of one to three… (figures: 50, 47)  
  <sub>line 1140 · C706 · measured (see the methods): counted from the source</sub>
- How many layers does the knife meet? · the same 36 words · 38 to 281  
  <sub>line 1141 · C707 · measured (see the methods): counted from the source</sub>
- How much longer is the outline? · the cut that made it · 16 to 50 times as long  
  <sub>line 1142 · C708 · measured (see the methods): counted from the source</sub>
- Can any outline be folded? · 200 with 5 to 12 corners, drawn by lot · 172 by the…  
  <sub>line 1143 · C709 · measured (see the methods): counted from the source</sub>
- The sheet on the way to the fold passes through itself and gives, by 4 to 6 % on the…  
  <sub>line 1147 · C710 · measured (see the methods): counted from the source</sub>

### Bone Script

- Diagram description: The wish is a word, a weight, where it is held and how far it may… (figure: 45)  
  <sub>line 1166 · C561 · defined on the page: design.ts: FIRST</sub>
- trade -- "45 rounds" --> solve  
  <sub>line 1171 · C562 · defined on the page: design.ts: FIRST</sub>
- This lab asks it of a sheet of acrylic, 256 by 160 mm and 5 mm thick, in which the…  
  <sub>line 1193 · C560 · defined on the page: sheet.ts: WIDE, HIGH, SHEET</sub>
- $`\min_{\rho}\ ,\; \sum_e`$ (figure: 1)  
  <sub>line 1199 · C589 · defined on the page: exponents</sub>
- Raising $`\rho`$ to the power $`p = 3`$ makes half a cell a bad bargain, and a blur followed by a…  
  <sub>line 1203 · C563 · defined on the page: grow.ts: power</sub>
- $`\sum_{e\ \in\ \text{bone}}`$ (figure: 2)  
  <sub>line 1209 · C590 · defined on the page: exponents</sub>
- Grow. 45 rounds on 128 × 80 cells from an even sheet, or 32 from the bone that is there.  
  <sub>line 1218 · C564 · defined on the page: design.ts: FIRST, AGAIN, COARSE</sub>
- None gets thinner than 4.2 mm.  
  <sub>line 1220 · C565 · defined on the page: struts.ts: SLIM, twice</sub>
- A second worker then raises the floor, in 24 rounds.  
  <sub>line 1222 · C566 · defined on the page: design.ts: proveShape</sub>
- Cost. A plate took a median of 7.9 s to grow for sixteen tasks on an Apple M4, with a…  
  <sub>line 1224 · C567 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the plate bend as it should? · Timoshenko's beam and a stretched bar, known in… (figures: 5, 32)  
  <sub>line 1230 · C568 · defined on the page: bone.test.ts: the tolerance and the beam</sub>
- Is the slope of a cell right? · thickening and thinning that cell, and solving again ·… (figure: 3)  
  <sub>line 1231 · C569 · defined on the page: bone.test.ts: the tolerance</sub>
- Is the sag that of the plate, or of the grid? · the same outline on 256 × 160 and on 512… (figures: 256, 160, 512, 320)  
  <sub>line 1234 · C570 · defined on the page: design.ts: FINE, FINEST</sub>
- Is the sag that of the plate, or of the grid? · the same outline on 256 × 160 and on 512… (figure: 2.0)  
  <sub>line 1234 · C571 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- How far from the best is it? · the floor · 1.56 to 2.84 times the floor, and 1.8 in the…  
  <sub>line 1235 · C572 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Acrylic is taken as 3.2 GPa and creeps under a load that stays, which is not modelled.  
  <sub>line 1239 · C573 · defined on the page: sheet.ts: SHEET</sub>
- Image description: Bone Script, written by cams: seen from above, a dark disc with a wavy edge sits on a… (figures: 300, 62)  
  <sub>line 1251 · C711 · read off the screenshot: `docs/media/machine-light.webp`</sub>
- $`\displaystyle \bigl|\,\mathbf{a}_k + r\,(\cos\theta_k,\ \sin\theta_k) - \mathbf{p}\,\bigr| = \ell, \qquad k = 1, 2`$  
  <sub>line 1262 · C712 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- Where a cam would be too steep, more than 32° from the way its roller goes, or a corner…  
  <sub>line 1271 · C713 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- Forwards. The check has nothing but the finished edges. For 7,200 angles of the crank it…  
  <sub>line 1275 · C714 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- Cost. 1.0–1.9 s from the word to a checked machine, for ten words on an Apple M4.  
  <sub>line 1277 · C715 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- Can it turn at all? · every cam and arm against every post, at every angle · at least 11…  
  <sub>line 1284 · C716 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does it write the word? · 7,200 angles of the finished cams · off by 0.007–0.060 mm  
  <sub>line 1286 · C717 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- What if the saw is not that good? · edges that are wrong by up to 0.1 mm · off by… (figure: 0.43–0)  
  <sub>line 1287 · C718 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- How much is written twice? · the length of all lines · 0–27 mm of 154–276 mm  
  <sub>line 1288 · C719 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>

### Holo Cascade

- The lab makes 60 before the ink moves, and 40 more while it plays…  
  <sub>line 1305 · C046 · recomputed from the repository: fluid/writing.ts READY; fluid/spectral.ts attempts</sub>
- ① Forwards · 36 steps  
  <sub>line 1313 · C047 · recomputed from the repository: fluid/spectral.ts steps</sub>
- Add the forces f, two per mode · Project ∇·u = 0 · Carry velocity and ink  
  <sub>line 1315 · C418 · defined on the page: the incompressibility condition</sub>
- L -- "after 60" --> play[("the ink plays")]:::ink  
  <sub>line 1329 · C420 · recomputed from the repository: fluid/writing.ts READY</sub>
- A flow here is 36 steps on a grid of 128 × 80 cells, steered by 262,656 force…  
  <sub>line 1344 · C054 · recomputed from the repository: fluid/spectral.ts steps and band; fluid/writing.ts LEVELS (10,240 cells at 16:10); 2 × 36 × modes across × modes up</sub>
- $`\mathbf{w} = T^{\top} V P\,(T\mathbf{u}_k`$  
  <sub>line 1350 · C421 · defined on the page: one step of the solver, as fluid/reference.ts states it</sub>
- $`\lambda_{\rho_k} = A^{\top}\lambda_{\rho_{k+1}}`$  
  <sub>line 1358 · C422 · defined on the page: the adjoint of that step, derived in fluid/reference.ts and checked by inverse.test.ts</sub>
- $`\nabla\cdot\mathbf{u} = 0`$  
  <sub>line 1373 · C043 · defined on the page: incompressibility, the PROJECT pass</sub>
- $`p^{(0)} = 0.8\,p_{\text{prev}}`$ … (figure: 1/4)  
  <sub>line 1381 · C044 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- The `ADVECT` shader also applies a dissipation $`d`$: 0.2 /s for velocity, and the… (figure: 0.90)  
  <sub>line 1385 · C052 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- $`q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$  
  <sub>line 1389 · C045 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells…  
  <sub>line 1393 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- Dye is carried at up to 720.  
  <sub>line 1393 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue`…  
  <sub>line 1393 · C050 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- Cost. An attempt costs about two runs of the fluid: 1.7–2.2 times one run in the medians…  
  <sub>line 1395 · C055 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29, several runs</sub>
- On an Apple M4 the ink begins to move a median of 2.4 s after a new word, or 5.5 s when… (figure: 16.7)  
  <sub>line 1395 · C056 · measured (see the methods): `node docs/tools/inverse-proof.mjs time`, Apple M4, 2026-12-29: load average 3, then 6–17 and 27–34</sub>
- A slow GPU steps down through three coarser grids, to 48 × 30 cells and 16 steps, which…  
  <sub>line 1395 · C423 · recomputed from the repository: fluid/writing.ts LEVELS, the last (1,440 cells at 16:10); `tests/writing.test.ts` passes on SwiftShader</sub>
- In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with… (figure: 24)  
  <sub>line 1395 · C051 · recomputed from the repository: fluid/scene.ts passes per frame; HoloCascade.svelte default</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figure: 40)  
  <sub>line 1395 · C057 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figures: 128, 107, 91, 76)  
  <sub>line 1395 · C053 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- Is the adjoint right? · central differences in float64, in twelve directions · within 1… (figure: 10)  
  <sub>line 1401 · C424 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- Do the shaders compute it? · the float64 reference, 48 × 30 cells, every force ·…  
  <sub>line 1402 · C425 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29</sub>
- Is the gradient worth its price? · SPSA and a (1+1) evolution strategy, 16 searches in…  
  <sub>line 1403 · C426 · measured (see the methods): `node docs/tools/inverse-proof.mjs search`, Apple M4, 2026-12-29: loss 60.30 against 664.85 after 132 runs and 520.20 after 240</sub>
- Does the ink spell the word? · macOS Vision reading the last frame of 22 words · 18 read…  
  <sub>line 1404 · C427 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29: 8 of 10 and 10 of 12 read, mean correlation 0.962 and 0.960</sub>
- The parameters were tuned while watching ten of those words, of which 8 are read; of… (figure: 10)  
  <sub>line 1406 · C428 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29</sub>
- The loss asks for the right total at every step, and the total still drifts by up to… (figure: 4.2)  
  <sub>line 1408 · C429 · measured (see the methods): the ink channel of the solver's own frames, summed over the ten tuned words: +4.2% at most</sub>

### Flicker Field

- Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it.  
  <sub>line 1416 · C720 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- One cell a letter, and 96 steps later the word. The hole is cut at the fifth picture…  
  <sub>line 1426 · C721 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- pool of 32 dishes · 8 dishes 2 reseeded 4 of them cut  
  <sub>line 1436 · C722 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- eight --> grow["48 steps of the rule…  
  <sub>line 1437 · C723 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- miss --> back["blame, carried back 48 steps…  
  <sub>line 1439 · C724 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- back --> sum["3,864 slopes summed over cells and steps…  
  <sub>line 1440 · C725 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- sum ==> rule["the rule 3,864 numbers…  
  <sub>line 1441 · C726 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- What it sees, and its genes, go through one hidden layer of 56, and the outcome is added…  
  <sub>line 1456 · C727 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\displaystyle \mathbf{p} = \begin{bmatrix} K * \mathbf{x} \\ \mathbf{g} \end{bmatrix}, \qquad \mathbf{h} = \max(0,\; W\mathbf{p} + \mathbf{b}), \qquad \mathbf{x}' = a\,(\mathbf{x} + m\,V\mathbf{h})`$  
  <sub>line 1460 · C728 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`W`$, $`\mathbf{b}`$ and $`V`$ are the rule: 3,136 + 56 + 672 numbers, the same for every cell of every… (figure: 0)  
  <sub>line 1464 · C729 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The one in `alphabet.rule`, 7.7 kB, was taught 40 signs, A–Z, 0–9 and .!?-, in 51,000…  
  <sub>line 1466 · C730 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Teaching. The cost is the sum of $`(x_1 - \text{drawing})^2`$ over the cells after 48 steps, and a little for…  
  <sub>line 1468 · C731 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\displaystyle \mathbf{e} = [\mathbf{h} > 0]\,V^\top(m\boldsymbol\lambda'), \qquad \boldsymbol\lambda = a\boldsymbol\lambda' + K^\top * W^\top\mathbf{e}, \qquad \frac{\partial J}{\partial W} = \sum_{\text{cells, steps}} \mathbf{e}\,\mathbf{p}^\top`$  
  <sub>line 1472 · C732 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- This is a neural cellular automaton, and the recipe is Mordvintsev and colleagues': a… (figure: 32)  
  <sub>line 1476 · C733 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- A word is planted, grows for 96 steps and is measured: the squared error over all cells… (figures: 25, 600)  
  <sub>line 1478 · C734 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Structure. Everything happens in WebGL2. The states are 32-bit float layers, up to eight…  
  <sub>line 1480 · C735 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Cost of a lesson and a word. On an Apple M4 a word stands 2.0 s after it is planted. A… (figures: 400, 56)  
  <sub>line 1482 · C736 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do the shaders compute it? · the same lesson in float64, by code written apart from them… (figures: 8.1, 3.6, 7.2, 10)  
  <sub>line 1490 · C737 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the alphabet hold? · the drawings of its 40 signs, one by one · off by 7.4% in the… (figure: 23.6)  
  <sub>line 1491 · C738 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do words grow and heal? · their drawings, for LIGHT, ALIVE, CELL, QUARTZ, 2026 and… (figures: 6.4–15, 10.9–19, 9.2–15)  
  <sub>line 1492 · C739 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- And signs it was never taught? · the same, for Hello, Mk.01, 새싹, ★ and 木, after up to… (figures: 600, 1.7–5, 4.7–12, 28.2)  
  <sub>line 1493 · C740 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- The word is not kept alive for ever. After 96 steps it rests, because the rule was… (figure: 32)  
  <sub>line 1497 · C741 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Gray–Scott runs on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped… (figures: 0, 1)  
  <sub>line 1499 · C058 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- $`\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u)`$ …  
  <sub>line 1503 · C059 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 1507 · C060 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- On the unit grid it approximates $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and… (figure: 0.15)  
  <sub>line 1507 · C061 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- $`L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$  
  <sub>line 1511 · C062 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figures: 0.01, 0.10, 0.045, 0.070)  
  <sub>line 1515 · C063 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figure: 5)  
  <sub>line 1515 · C064 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Diagram description: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300… (figures: 0.0620, 0.0780, 0.0610, 0.0980, 0.0555)  
  <sub>line 1521 · C077 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>line 1525 · C065 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Coral: [0.50, 0.66]  
  <sub>line 1526 · C067 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>line 1527 · C069 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Solitons: [0.25, 0.66]  
  <sub>line 1528 · C071 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Worms: [0.73, 0.63]  
  <sub>line 1529 · C073 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Bubbles: [0.93, 0.43]  
  <sub>line 1530 · C075 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Mitosis · 0.0367 · 0.0649  
  <sub>line 1535 · C066 · recomputed from the repository: reaction/scene.ts presets</sub>
- Coral · 0.0545 · 0.0620  
  <sub>line 1536 · C068 · recomputed from the repository: reaction/scene.ts presets</sub>
- Labyrinth · 0.0290 · 0.0570  
  <sub>line 1537 · C070 · recomputed from the repository: reaction/scene.ts presets</sub>
- Solitons · 0.0300 · 0.0620  
  <sub>line 1538 · C072 · recomputed from the repository: reaction/scene.ts presets</sub>
- Worms · 0.0780 · 0.0610  
  <sub>line 1539 · C074 · recomputed from the repository: reaction/scene.ts presets</sub>
- Bubbles · 0.0980 · 0.0555  
  <sub>line 1540 · C076 · recomputed from the repository: reaction/scene.ts presets</sub>
- The state texture is `RG32F` wherever the GPU can render to it, and `RG16F` elsewhere.  
  <sub>line 1544 · C080 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- Cost. 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the… (figures: 2,400, 600, 1,200)  
  <sub>line 1546 · C081 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>
- Limits. The grid has one texel for every two CSS pixels and is at most 640 texels wide.  
  <sub>line 1550 · C405 · recomputed from the repository: reaction/scene.ts grid clamp</sub>
- $`\displaystyle \exists\,\mathbf{x} \in \{0, 1\}^n : \quad \bigwedge_{c} \bigl(\,\text{next}(\mathbf{x}|_{N(c)}) = \text{word}_c\,\bigr)`$  
  <sub>line 1573 · C742 · defined on the page: `src/lib/engine/life`</sub>
- Cost. 1.3–2.9 s for ten words on an Apple M4, with 32,183–131,195 dead ends on the way.… (figure: 5.9)  
  <sub>line 1590 · C743 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the solver answer right? · a count of all choices, for 400 small riddles · the same…  
  <sub>line 1596 · C744 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Are the clauses the rule? · all 512 neighbourhoods · they say the same (a unit test)  
  <sub>line 1597 · C745 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the garden have no past? · the second program · 24 × 7 cells, 127 alive: all 18,844…  
  <sub>line 1600 · C746 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>

### Sonic Orbit

- A sound whose spectrogram is the word you type, found by the page and heard back from… (figure: 95)  
  <sub>line 1612 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- the word · drawing: 512 moments × 257 pitches  
  <sub>line 1624 · C629 · defined on the page: picture.ts: FRAMES, PITCHES</sub>
- 24,576 samples · their picture, phases included  
  <sub>line 1627 · C631 · defined on the page: picture.ts: LENGTH</sub>
- miss -- "up to 240 rounds" --> sound  
  <sub>line 1629 · C630 · defined on the page: find.ts: ROUNDS</sub>
- Image description: Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In… (figure: 22)  
  <sub>line 1644 · C632 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- Diagram description: A 25 ms timer asks the audio engine which steps fall in the next… (figures: 95, 120)  
  <sub>line 1652 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Participant: setInterval 25 ms  
  <sub>line 1653 · C099 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>line 1661 · C100 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>line 1664 · C101 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms and the groove still holds  
  <sub>line 1671 · C102 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- $`\displaystyle V(t, f)`$ (figure: 2)  
  <sub>line 1685 · C633 · defined on the page: formula</sub>
- Its 24,576 samples are moved together to make the sum of $`(P - \text{drawing})^2`$ over 131,584 places as small…  
  <sub>line 1689 · C634 · defined on the page: picture.ts: LENGTH, FRAMES × PITCHES</sub>
- Seen through a bell, a sound's picture is an analytic function in disguise, and such a… (figure: 1)  
  <sub>line 1691 · C594 · defined on the page: area 1 in the time–frequency plane</sub>
- the display formula at this line (figures: 2, 1)  
  <sub>line 1695 · C595 · defined on the page: formula</sub>
- Squares give $`\beta = 1.1803`$. Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figures: 1.1803, 1.1596)  
  <sub>line 1699 · C596 · defined on the page: find.test.ts: knows what a lattice of holes leaves</sub>
- Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figure: 37.1)  
  <sub>line 1699 · C597 · defined on the page: find.test.ts: missOfLattice()</sub>
- It asks only for the overtones 3 to 24 of the A at 110 Hz, with silence between them.  
  <sub>line 1701 · C598 · defined on the page: picture.ts: LOWEST, HIGHEST, NOTE</sub>
- Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a… (figures: 1, 3.5, 0, 3.2)  
  <sub>line 1703 · C082 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- Voices: The bell is two-operator FM: a sine modulator at 3.5 times the carrier frequency…  
  <sub>line 1705 · C093 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s…  
  <sub>line 1705 · C094 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- $`f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)`$ … (figures: 2, 2.2)  
  <sub>line 1709 · C095 · recomputed from the repository: audio/engine.ts bell</sub>
- Two clocks: Following Chris Wilson's A Tale of Two Clocks, a timer fires every 25 ms. It… (figure: 120)  
  <sub>line 1713 · C096 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figures: 60, 4)  
  <sub>line 1713 · C097 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figure: 0)  
  <sub>line 1713 · C116 · defined on the page: the index the formula uses</sub>
- $`\text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}`$ … (figure: 1)  
  <sub>line 1717 · C098 · recomputed from the repository: audio/engine.ts #schedule</sub>
- The windows overlap, so a tick up to 95 ms late (look-ahead minus one tick) leaves no gap.  
  <sub>line 1723 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$)… (figures: 60, 25)  
  <sub>line 1723 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- The chart shows the first ticks at the default 112 BPM, with swing at 0 so the… (figures: 60, 4, 112, 134)  
  <sub>line 1725 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once and schedules step i =… (figures: 0, 60)  
  <sub>line 1736 · C112 · recomputed from the repository: same as C113</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once… (figure: 95)  
  <sub>line 1736 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Chart title: Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1737 · C109 · recomputed from the repository: tempo</sub>
- Windows · 120 ms · start() at 0 (0, 120ms) · tick at 25 (25, 120ms) · tick at 50 (50… (figures: 120, 75, 100, 200, 220, 225)  
  <sub>lines 1741–1747 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() (60, 0ms) · i = 1, scheduled by tick 75 (194, 0ms) · i = 2… (figures: 225, 328, 0)  
  <sub>lines 1749–1751 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1762 · C115 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of this…  
  <sub>line 1764 · C113 · recomputed from the repository: SonicOrbit.svelte defaults; the banner draws DEFAULT_SCORE (`docs/media/tools/svgs.py`:118)</sub>
- kick E(4,16) x... x... x... x...  
  <sub>line 1768 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- hat E(9,16), rotated 2 x.x. x.xx .x.x .xx.  
  <sub>line 1769 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bass E(5,16), seeded rotation ..x. .x.. x..x ..x.  
  <sub>line 1770 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bell E(6,16), seeded rotation .x.. x..x .x.. x..x  
  <sub>line 1771 · C120 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Orbits: Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for…  
  <sub>line 1774 · C121 · recomputed from the repository: orbit.ts seeds</sub>
- $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every… (figure: 7)  
  <sub>line 1774 · C122 · recomputed from the repository: orbit.ts VERTEX; orbit.ts pulse decay</sub>
- $`\omega = 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)`$ … (figures: 2, 0.16, 0.84, 1, 0.22, 0.08)  
  <sub>line 1778 · C123 · recomputed from the repository: orbit.ts VERTEX</sub>
- While the word plays, it looks at the newest samples with 8,192-point transforms, at the…  
  <sub>line 1784 · C600 · defined on the page: ring.ts: the look at what goes out</sub>
- transforms, at the rate your audio device… (figure: 8,192)  
  <sub>line 1784 · C599 · defined on the page: ring.ts</sub>
- Kick sine 150 → 42 Hz  
  <sub>line 1793 · C083 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise high-pass 7.8 kHz  
  <sub>line 1794 · C084 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>line 1796 · C085 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>line 1797 · C086 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus · 0.8  
  <sub>line 1798 · C087 · recomputed from the repository: audio/engine.ts</sub>
- send · 0.45  
  <sub>line 1799 · C088 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR 3.2 s  
  <sub>line 1800 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>line 1801 · C090 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser last 32,768 samples  
  <sub>line 1805 · C601 · defined on the page: engine.ts: scope</sub>
- Analyser FFT 512  
  <sub>line 1808 · C091 · recomputed from the repository: audio/engine.ts</sub>
- up to 16,384 particles 256-bin spectrum each frame  
  <sub>line 1810 · C092 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- Cost. A round of the search is 768 transforms of 512 points.  
  <sub>line 1825 · C602 · defined on the page: find.ts: two pictures' worth of pairs and one back, 256 each</sub>
- On an Apple M4 a sound on every pitch takes 1.4–2.6 s, over 8 words, and one on a single… (figure: 0.2–0)  
  <sub>line 1825 · C603 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- The WAV file is 49 kB.  
  <sub>line 1825 · C604 · defined on the page: 44 bytes and 2 for each of 24,576 samples</sub>
- In the score, one `drawArraysInstanced` call draws every particle; the quad's corners… (figure: 256)  
  <sub>line 1827 · C127 · recomputed from the repository: fftSize/2</sub>
- Diagram description: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to… (figures: 16,384, 45, 1,024)  
  <sub>line 1833 · C126 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor · 2,048 · 4,096 start · 8,192 · 16,384 full  
  <sub>line 1834 · C124 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- Instances. One step right (×2) after two samples at or above 58 fps; one step left (½)… (figure: 45)  
  <sub>line 1839 · C125 · recomputed from the repository: orbit.ts thresholds</sub>
- On a phone the ladder's ceiling is 8,192 (`SonicOrbit.svelte`).  
  <sub>line 1841 · C128 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- Tests. `theory.test.ts` checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic…  
  <sub>line 1843 · C129 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- An endless sheet is filled as well as known · From phases by lot, a sheet without edges… (figure: 37.1)  
  <sub>line 1849 · C605 · defined on the page: find.test.ts</sub>
- What you hear is the word · In a browser the word plays through the whole audio graph… (figure: 1.5)  
  <sub>line 1851 · C606 · defined on the page: sonic.test.ts</sub>
- Another program agrees · `song-proof.mjs` finds 8 words in both voices and has ffmpeg… (figures: 35.4–37, 4.0–10, 3.3)  
  <sub>line 1854 · C607 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- A letter has edges, so its miss may fall to either side of the 37.1%, which holds for an…  
  <sub>line 1856 · C608 · defined on the page: find.test.ts</sub>
- Eight letters are all that fit into three seconds and 22 overtones.  
  <sub>line 1856 · C609 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- In the score, a stall longer than 95 ms can be heard: the scheduler then books steps at…  
  <sub>line 1856 · C406 · recomputed from the repository: audio/engine.ts: LOOKAHEAD 0.12 s minus TICK_MS 25</sub>

### Glyph Suite

- Skins, one per connected piece · Matrix, outline cut into the cells · Factorise A = LDLᵀ… (figure: 40)  
  <sub>line 1879 · C134 · recomputed from the repository: `src/lib/engine/glyph/drum.ts` MODES</sub>
- In 1966 Mark Kac asked whether the pitches also fix the shape.  
  <sub>line 1899 · C438 · published source: Crossref, doi:10.2307/2313748</sub>
- $`-\nabla^2\varphi_k = \lambda_k`$  
  <sub>line 1905 · C439 · defined on the page: the equation of a skin held along its outline, and the sum that drum.ts and strike.ts take</sub>
- The picture runs 60 times slower than the sound.  
  <sub>line 1909 · C440 · recomputed from the repository: glyph/drum.ts SLOWER</sub>
- It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to… (figure: 15.3)  
  <sub>line 1915 · C441 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29</sub>
- While the count is higher than the number found, the search goes on, for up to 12 rounds.  
  <sub>line 1917 · C442 · recomputed from the repository: glyph/membrane.ts modes()</sub>
- Bend the letters into asks it: major (4:5:6), minor (10:12:15) or Song, which gives one…  
  <sub>line 1919 · C512 · defined on the page: chords.ts: TUNINGS</sub>
- Solve the letter, 3 lowest modes · Slope of each pitch at every outline point · Least…  
  <sub>line 1926 · C513 · defined on the page: tune.ts: as many modes as the chord has notes</sub>
- The slope. Pushing the outline out by $`h`$ lowers a pitch by the square of how steeply its… (figure: 1908)  
  <sub>line 1935 · C514 · published source: the reference</sub>
- the display formula at this line (figure: 2)  
  <sub>line 1939 · C515 · defined on the page: exponents</sub>
- $`{\partial \lambda}{\partial h_i} = -`$ (figure: 2)  
  <sub>line 1939 · C516 · defined on the page: exponents</sub>
- It stops 1.5 cells short of the next letter, which may itself have moved.  
  <sub>line 1944 · C517 · defined on the page: tune.ts: GAP</sub>
- A notch narrower than 1.6 cells is filled, because no grid can tell how deep it goes.  
  <sub>line 1944 · C518 · defined on the page: tune.ts: NOTCH</sub>
- The correction. A coarse grid can be 35 cents wrong at the sharp notches of an M.  
  <sub>line 1945 · C519 · measured (see the methods): M in Minor solved again at 1.6, 2.5 and 4 times the grid, before the correction was added: 33.5 to 35.0 cents</sub>
- $`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$  
  <sub>line 1954 · C132 · recomputed from the repository: glyph/field.ts</sub>
- $`\psi = \sin(a + t)\cos(b - 0.7t)`$ … (figures: 1/2, 1.3)  
  <sub>line 1954 · C131 · recomputed from the repository: glyph/field.ts comment</sub>
- There $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds.  
  <sub>line 1958 · C130 · recomputed from the repository: glyph/field.ts curl()</sub>
- $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is… (figure: 0)  
  <sub>line 1958 · C133 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- Cost. On an Apple M4 a word takes a median of 0.5 s to solve, over 22 words, or 1.1 s…  
  <sub>line 1960 · C443 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 490 ms and 1,091 ms</sub>
- The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes.  
  <sub>line 1960 · C444 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: 12,072 to 12,500 points</sub>
- A blow then costs the page a median of 7–11 ms, most of it for the sound. The first one… (figure: 0.1–0)  
  <sub>line 1960 · C445 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 6.6 and 10.5 ms, first blow 111 and 231 ms</sub>
- Frames stay at a median of 16.7 ms while the letters ring.  
  <sub>line 1960 · C446 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29</sub>
- Bending a word into chords takes a median of about 5 s, and up to 10 s, on the same… (figures: 5, 10)  
  <sub>line 1960 · C520 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: median 5.2 s, worst 9.6 s</sub>
- Bending a word into chords takes a median of about 5 s, and up to 10 s, on the same… (figure: 20.7)  
  <sub>line 1960 · C747 · measured (see the methods): counted from the source</sub>
- Swarm draws 9,000 particles, or 5,000 on a phone, as squares with `fillRect`, one call…  
  <sub>line 1960 · C135 · recomputed from the repository: glyph/host.ts (phone: max-width 48rem)</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figure: 10,000)  
  <sub>line 1966 · C449 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: 10,000 and 9,856 points</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000… (figures: 0.01, 20, 0.2)  
  <sub>line 1966 · C450 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.0082% and -0.0087%; worst of 20, 0.198% and 0.194%; order 2.00 and 1.99</sub>
- Do the twins match? · each other, and the six pitches that Driscoll published · 40… (figures: 0.03, 0.11, 35)  
  <sub>line 1967 · C451 · measured (see the methods): `node docs/tools/drum-proof.mjs twins`, Apple M4, 2026-12-29: 0.0255%, 0.105% and 34.5%</sub>
- Is a pitch missed? · the count of signs, in every letter of 22 words · none  
  <sub>line 1968 · C452 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: missed 0 in each word</sub>
- Does it sound like the wave? · the wave equation on the same grid, stepped through time… (figures: 12, 0.03)  
  <sub>line 1969 · C453 · measured (see the methods): `node docs/tools/drum-proof.mjs wave`, Apple M4, 2026-12-29: within 0.025 of a bin</sub>
- Is the inverse worth it? · the same Lanczos iteration on the matrix itself · 13–21 times…  
  <sub>line 1970 · C454 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29, two runs: 12.7 to 20.9 times</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figure: 22)  
  <sub>line 1971 · C521 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figures: 683, 2, 21, 15)  
  <sub>line 1971 · C522 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: 1.9 cents at most in 21 words, 15 in GRAVITY</sub>
- Does it ring that chord? · the wave equation, stepped through time on a bent F and a… (figure: 1)  
  <sub>line 1972 · C523 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 0.54 and 0.36 cents</sub>
- unit steps on 2², 4², 16² and 64² grids…  
  <sub>line 1974 · C136 · recomputed from the repository: hilbert.test.ts</sub>
- Limits. Corners that point inwards are solved less exactly: the lowest pitch of an L is… (figures: 0.14, 10,800)  
  <sub>line 1976 · C455 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.1445%</sub>
- On the curve that Plomp and Levelt measured, a bent F or M is only 3–25% less rough to…  
  <sub>line 1976 · C524 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 57.1 to 42.7 and 43.2, 47.6 to 43.0 and 46.4</sub>
- Some shapes do not get there: a round 😀 stays 416 cents off, and a letter with no room…  
  <sub>line 1976 · C525 · measured (see the methods): the lab, the emoji in Major</sub>
- The same 1,242 marbles, 4,000 steps before the word, 700 steps before it, and on it.…  
  <sub>line 1990 · C748 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Loschmidt put it to Boltzmann in 1876: turn every speed round, and the smoke must go…  
  <sub>line 1993 · C749 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Principle. Places are whole numbers, $`2^{22}`$ to the radius of a marble. (figure: 222)  
  <sub>line 1995 · C750 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- $`\displaystyle \mathbf{x}_{t+1} = 2\mathbf{x}_t - \mathbf{x}_{t-1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil \quad\Longleftrightarrow\quad \mathbf{x}_{t-1} = 2\mathbf{x}_t - \mathbf{x}_{t+1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil`$ (figure: 1)  
  <sub>line 1999 · C751 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Structure. The marbles stand in the letters, get a small push each, drawn by lot, and… (figure: 4,000)  
  <sub>line 2005 · C752 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- The line under the box is how far the marbles spread: e to the entropy of the marbles… (figure: 160)  
  <sub>line 2007 · C753 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Cost. Found and checked in 0.6–2.0 s for eight words on an Apple M4.  
  <sub>line 2009 · C754 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do all marbles come back? · their places in the word, as whole numbers · all of… (figure: 278–1)  
  <sub>line 2018 · C755 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Is energy made on the way? · the energy in the word · the same to 0.01–0.43%  
  <sub>line 2019 · C756 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Is it a gas before, and after a nudge? · how far the marbles spread · 90–96% of the box… (figures: 16–29, 46–96, 68, 7)  
  <sub>line 2020 · C757 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>

### Sense Grid

- write(3,4) = blue, stamp w₁  
  <sub>line 2049 · C139 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- write(3,4) = red, stamp w₂ > w₁  
  <sub>line 2051 · C140 · defined on the page: illustrative write</sub>
- $`\max(c, c_r) + 1 ,\; w' = w = w_r`$ … (figures: 1, 0)  
  <sub>line 2073 · C138 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- $`(p,\ 0) ,\; p > w`$ … (figure: 1)  
  <sub>line 2073 · C137 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the… (figure: 0)  
  <sub>line 2079 · C144 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8 wall · ms since epoch · base 36 · 9 digits · 9 : · 10-13 counter · base 36 · 4… (figures: 14, 15)  
  <sub>lines 2087–2091 · C145 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- Image description: HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a… (figures: 10, 13, 36, 14, 15)  
  <sub>line 2101 · C146 · recomputed from the repository: same as C152</sub>
- delta {5,6}  
  <sub>line 2116 · C407 · defined on the page: an illustrative cell</sub>
- lost (loss 10%)  
  <sub>line 2117 · C141 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- delta {7,8}  
  <sub>line 2118 · C408 · defined on the page: an illustrative cell</sub>
- delivered twice (duplication 5%)  
  <sub>line 2119 · C142 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- loop anti-entropy every 1.5 s  
  <sub>line 2121 · C143 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- the lost {5,6} arrives  
  <sub>line 2123 · C409 · defined on the page: the same illustrative cell</sub>
- Pack it into 16 bytes  
  <sub>line 2186 · C533 · defined on the page: check.ts: WORDS, four of 32 bits</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 3, 18, 402)  
  <sub>line 2216 · C534 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 2, 1)  
  <sub>line 2216 · C535 · defined on the page: the numbers of the writes</sub>
- Names settle a tie · 4 · 28 of 2,672 · A and B write at the same time and swap messages.…  
  <sub>line 2217 · C536 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figures: 4, 78, 2,688)  
  <sub>line 2218 · C537 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figure: 1)  
  <sub>line 2218 · C538 · defined on the page: the number of the write</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 3,225, 28, 2,672)  
  <sub>line 2222 · C539 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 1, 2)  
  <sub>line 2222 · C552 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2,672)  
  <sub>line 2222 · C553 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 2, 1)  
  <sub>line 2222 · C554 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2)  
  <sub>line 2222 · C555 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Anti-entropy resends the full state, at most 20 × 14 = 280 entries.  
  <sub>line 2227 · C147 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- On an Apple M4, Every order takes 0.9 s for its first question, 130,169 states and… (figures: 548,640, 3.6)  
  <sub>line 2227 · C540 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- It runs in a worker, and frames stay at a median of 16.7 ms while it does.  
  <sub>line 2227 · C541 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Tests. `crdt.test.ts` has 34 cases.  
  <sub>line 2229 · C148 · recomputed from the repository: vitest</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with…  
  <sub>line 2229 · C149 · recomputed from the repository: crdt.test.ts</sub>
- Three replicas converge after 35% loss, 20% duplication and a partition, once…  
  <sub>line 2229 · C150 · recomputed from the repository: crdt.test.ts three-replica test</sub>
- States packed into 16 bytes must be as many as states written out as text, and the…  
  <sub>line 2231 · C542 · defined on the page: check.ts: WORDS</sub>

### Quantum Docs

- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node  
  <sub>line 2253 · C160 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- And a model that only runs forwards answers the wrong question: nobody wants to know… (figure: 180)  
  <sub>line 2276 · C496 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- so much as what would… (figure: 180)  
  <sub>line 2276 · C495 · defined on the page: prose</sub>
- 10 · `a ? b : c` · right  
  <sub>line 2282 · C151 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 · `or` · left  
  <sub>line 2283 · C152 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 · `and` · left  
  <sub>line 2284 · C153 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 · `==` `!=` · left  
  <sub>line 2285 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 · `<` `<=` `>` `>=` · left  
  <sub>line 2286 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 · `+` `-` · left  
  <sub>line 2287 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 · `*` `/` `%` · left  
  <sub>line 2288 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 · unary `-a`, `+a`, `not a` · prefix  
  <sub>line 2289 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 · `^` · right, above unary  
  <sub>line 2290 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- $`\displaystyle \min_{\mathbf{x}} \sum_i \left( \frac{x_i - x_{0,i}}{s_i} \right)^2 \quad \text{with} \quad f(\mathbf{x}) = \text{wanted}, \quad g_j(\mathbf{x}) = g_j(\mathbf{x}_0), \quad \mathbf{l} \le \mathbf{x} \le \mathbf{u}`$  
  <sub>line 2304 · C497 · defined on the page: the least-change problem; calc/ask.ts</sub>
- The flowchart shows the 13 cells of the document's sheet.  
  <sub>line 2316 · C161 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and… (figure: 2,500)  
  <sub>line 2322 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- Diagram description: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9… (figure: 4,000)  
  <sub>line 2322 · C174 · recomputed from the repository: QuantumDocs.svelte verdict formula</sub>
- scripts · 180 KB  
  <sub>line 2323 · C162 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- images · 420 KB  
  <sub>line 2324 · C163 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- fonts · 60 KB  
  <sub>line 2325 · C164 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- bandwidth 9 Mbps  
  <sub>line 2326 · C165 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- rtt · 150 ms  
  <sub>line 2327 · C166 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- constant budget 2,500 ms  
  <sub>line 2328 · C167 · recomputed from the repository: QuantumDocs.svelte</sub>
- handshake = rtt \* 3  
  <sub>line 2330 · C168 · recomputed from the repository: QuantumDocs.svelte</sub>
- download = weight \* 8 / bandwidth  
  <sub>line 2331 · C169 · recomputed from the repository: QuantumDocs.svelte</sub>
- parse = scripts \* 1.2  
  <sub>line 2332 · C170 · recomputed from the repository: QuantumDocs.svelte</sub>
- lcp = handshake + download + parse \* 0.4  
  <sub>line 2333 · C171 · recomputed from the repository: QuantumDocs.svelte</sub>
- $`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$  
  <sub>line 2353 · C175 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" of the page as it opens, which the…  
  <sub>line 2357 · C177 · recomputed from the repository: lcp and headroom in seconds</sub>
- The source panel cuts the lcp formula off after `parse`; the cell holds… (figure: 0.4)  
  <sub>line 2357 · C172 · recomputed from the repository: QuantumDocs.svelte lcp formula (the screenshot's input box shows it up to `parse`)</sub>
- In Node on an Apple M4, with the code warm, opening a question about lcp, bounds… (figures: 12, 0.10, 1, 6, 50, 300, 160, 364, 112)  
  <sub>line 2385 · C498 · measured (see the methods): timed by hand with Vitest: three runs, 2026-12-30</sub>
- Cost. The source panel reports how many cells were recomputed and how long it took: 12… (figure: 0.10)  
  <sub>line 2385 · C178 · read off the screenshot: `docs/media/quantum-docs-*.webp` source panel; time depends on the machine</sub>
- With two answers kept, the longest task on the page's own thread fell from 90 ms to none… (figures: 50, 364, 112)  
  <sub>line 2385 · C556 · measured (see the methods): a drag with weight and parse kept, long tasks before and after, 2026-12-31, Apple M4</sub>
- So with answers kept the proof is a job for a worker (`prove.worker.ts`), sent once the… (figure: 160)  
  <sub>line 2385 · C499 · recomputed from the repository: QuantumDocs.svelte edited()</sub>
- Tests. Three files share 59 cases, and the browser adds its own…  
  <sub>line 2387 · C500 · recomputed from the repository: Vitest per file</sub>
- `calc.test.ts` has 32 on the sheet.  
  <sub>line 2389 · C180 · recomputed from the repository: vitest</sub>
- `ask.test.ts` has 15 on the three readings.  
  <sub>line 2390 · C501 · recomputed from the repository: Vitest; calc/ask.test.ts</sub>
- `question.test.ts` has 12 on whole questions. More than 40,000 points that keep an…  
  <sub>line 2391 · C502 · recomputed from the repository: Vitest; calc/question.test.ts</sub>
- Bounds can be wider than the truth, never narrower, given that `Math.exp`, `Math.sin`… (figure: 13)  
  <sub>line 2394 · C511 · defined on the page: interval.ts: the margin given to library functions</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one… (figures: 4,000, 13)  
  <sub>line 2394 · C416 · measured (see the methods): a chain of n cells in Node 22: 2,000 cells compute, 4,000 throw RangeError; QuantumDocs.svelte sheet definition</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one… (figure: 13)  
  <sub>line 2394 · C503 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>

### Relay

- Image description: Six engines in two columns, each with two pictures: what it found, in blue, and what… (figures: 88, 99)  
  <sub>line 2410 · C758 · read off the screenshot: `docs/media/relay-light.webp`</sub>
- A --> r["The reader knows 67 signs, and not the word…  
  <sub>line 2433 · C759 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- Principle. What is passed on is a sheet of 512 × 256 greys.  
  <sub>line 2449 · C760 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- Marbles · the gas that comes together there after 4,000 steps · the marbles, once the…  
  <sub>line 2454 · C761 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Light · a pane of glass that bends light there · where 600,000 rays land · a dark…  
  <sub>line 2456 · C762 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- The reader. Nobody should take the page's word for it, so somebody else reads. The… (figure: 67)  
  <sub>line 2460 · C763 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- $`\displaystyle D(x) = \min\Bigl\{\, D(x-1) + \sum_y p(x, y)^2,\ \ \min_{s}\ \bigl[\, D(x - w_s) + \|p_{x,s} - s\|^2 + c \,\bigr] \Bigr\}`$  
  <sub>line 2464 · C764 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- What is only a bar may be an I, an l or a 1, and what is only a ring an O or a 0; there… (figures: 100, 0)  
  <sub>line 2468 · C765 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- Cost. A lap of six engines takes 6.6–10.5 s for nine words on an Apple M4, all of it in… (figure: 76)  
  <sub>line 2472 · C766 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does a word get through? · LIGHT, Hello, 2026, Quartz, MARBLE, Mk.01, BONES, I and WHAT?…  
  <sub>line 2481 · C767 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- How like is it, engine by engine? · the picture it was given · Machine 89–93%, Marbles… (figures: 94–97, 97–100, 98–100, 86–92, 93–96)  
  <sub>line 2482 · C768 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Whether a bar is an I, an l or a 1, and a ring an O or a 0, it can only guess from what…  
  <sub>line 2487 · C769 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>

### Pieces

- Before each one, up to six counters say how likely a 1 is, each going by something else…  
  <sub>line 2540 · C770 · measured (see the methods): counted from the source</sub>
- $`\displaystyle p = \sigma\Bigl(\sum_i w_i \ln\frac{p_i}{1-p_i}\Bigr), \qquad w_i \leftarrow w_i + \eta\,(b - p)\,\ln\frac{p_i}{1-p_i}, \qquad \text{cost} = -\log_2 p(b)`$  
  <sub>line 2544 · C771 · measured (see the methods): counted from the source</sub>
- Behind the cause stand 16 bytes of a SHA-256 over everything before the chunk, the…  
  <sub>line 2550 · C772 · measured (see the methods): counted from the source</sub>
- It happens. Pressing a poster does not fade one picture into another. The gas runs its… (figure: 4,000)  
  <sub>line 2552 · C773 · measured (see the methods): counted from the source</sub>
- Gas · put one marble aside, of about a thousand · 1/4,194,304 to 2.4 of its radius  
  <sub>line 2558 · C774 · measured (see the methods): counted from the source</sub>
- Glass · leave every point of the pane too high or too low · 0.1 to 300 µm  
  <sub>line 2559 · C775 · measured (see the methods): counted from the source</sub>
- Cams · bend waves into the three rims · 3 µm to 10 mm  
  <sub>line 2560 · C776 · measured (see the methods): counted from the source</sub>
- Sound · add noise · −40 to +30 dB  
  <sub>line 2561 · C777 · measured (see the methods): counted from the source</sub>
- Cells · turn cells round · 1 to 128 of them  
  <sub>line 2562 · C778 · measured (see the methods): counted from the source</sub>
- Solid · break off splinters, five cells across · 3 to 10,000 of them  
  <sub>line 2563 · C779 · measured (see the methods): counted from the source</sub>
- Tests. Unit tests hold the coder within 3% and fifteen bytes of Shannon's bound, flip… (figure: 2026)  
  <sub>line 2565 · C780 · measured (see the methods): counted from the source</sub>
- Gas · 11,238 · 99% · 72% · no degree · 1.2 s · 44 ms · 17 · 34 ms  
  <sub>line 2569 · C781 · measured (see the methods): counted from the source</sub>
- Glass · 27,604 · 96% · 21% · degree 5, 10 µm · 0.8 s · 113 ms · 10 · 21 ms  
  <sub>line 2570 · C782 · measured (see the methods): counted from the source</sub>
- Cams · 6,175 · 103% · 13% · degree 5, 0.3 mm · 1.4 s · 36 ms · 17 · 20 ms  
  <sub>line 2571 · C783 · measured (see the methods): counted from the source</sub>
- Sound · 29,991 · 90% · 61% · degree 5, 0 dB · 4.1 s · 112 ms · 14 · 18 ms  
  <sub>line 2572 · C784 · measured (see the methods): counted from the source</sub>
- Cells · 118 · 115% · 41% · degree 6, 32 cells · 0.6 s · 11 ms · 5 · 18 ms  
  <sub>line 2573 · C785 · measured (see the methods): counted from the source</sub>
- Solid · 2,311 · 61% · 1% · degree 7, 3,000 splinters · 3.5 s · 785 ms · 33 · 43 ms  
  <sub>line 2574 · C786 · measured (see the methods): counted from the source</sub>
- The times are medians on an Apple M4 that was busy with other work, for five of the… (figures: 672, 840, 90, 28)  
  <sub>line 2576 · C787 · measured (see the methods): counted from the source</sub>
- Medians of three words, where 0% is chance…  
  <sub>line 2578 · C788 · measured (see the methods): counted from the source</sub>
- By the engine · 95% · 99% · 93% · 98% · 86% · 95%  
  <sub>line 2582 · C789 · measured (see the methods): counted from the source</sub>
- The cause of another word · 32% · 34% · 31% · 33% · 32% · 33%  
  <sub>line 2583 · C790 · measured (see the methods): counted from the source</sub>
- After trial and error · 32% · 42% · 34% · 37% · 37% · 33%  
  <sub>line 2584 · C791 · measured (see the methods): counted from the source</sub>
- Put one marble aside by a four-millionth of its radius, and after 4,000 steps most words… (figure: 10)  
  <sub>line 2586 · C792 · measured (see the methods): counted from the source</sub>

## Data model and formats

- Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute.  
  <sub>line 2685 · C182 · recomputed from the repository: `src/lib/server/content.ts`: Math.max(1, Math.round(words / WORDS_PER_MINUTE))</sub>
- date: "2026-01-31"  
  <sub>line 2690 · C183 · defined on the page: an example front matter</sub>
- Search index. `/search.json` is prerendered and fetched on the first ⌘ + K . It holds 21… (figures: 9, 3)  
  <sub>line 2699 · C793 · measured (see the methods): counted from the source</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 2721 · C186 · recomputed from the repository: same as C151</sub>

## Reference

### Scripts

- `dev` · `vite dev`, at <http://localhost:5173>  
  <sub>line 2735 · C249 · published source: Vite documentation: server.port defaults to 5173</sub>
- `preview` · `vite preview`, at <http://localhost:4173>  
  <sub>line 2737 · C250 · published source: Vite documentation: preview.port defaults to 4173</sub>
- `test:e2e` · `playwright test`: builds and serves on :4173 (locally it reuses a server…  
  <sub>line 2744 · C023 · recomputed from the repository: `playwright.config.ts` webServer port and reuseExistingServer: !process.env.CI</sub>

### Lab parameters

- Height above the table · 120 mm · Range 8–240 mm; the word is sharp at 120 mm  
  <sub>line 2789 · C482 · recomputed from the repository: CausticLens.svelte defaults; optics/scene.ts DISTANCE</sub>
- Width of the light · 0.10° · Range 0–1.5°; the sun is 0.53°  
  <sub>line 2790 · C483 · recomputed from the repository: CausticLens.svelte; optics/glass.ts SUN</sub>
- Walk round it · 14° · Range −60° to 60°  
  <sub>line 2791 · C484 · recomputed from the repository: CausticLens.svelte</sub>
- Light between the letters · 30% · Range 15–70% of the light on them, step 5%; shapes a…  
  <sub>line 2792 · C485 · recomputed from the repository: CausticLens.svelte</sub>
- Turntable · 0° · Range 0–180°; the words stand at 0°, 60° and 120°, or at 0° and 90° if…  
  <sub>line 2796 · C794 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Thickness · 2.0 mm · Range 1.2–6.0 mm, step 0.4 mm; carves again  
  <sub>line 2797 · C795 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- To be cut out · A word · A word or An outline; the outline is drawn on a sheet of 24 ×…  
  <sub>line 2800 · C796 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Seen from the side · 0° · Range −70° to 70°; dragging the stage does the same  
  <sub>line 2806 · C797 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Weight · 8 kg · Range 1–12 kg, step 0.5 kg  
  <sub>line 2810 · C591 · defined on the page: BoneScript.svelte</sub>
- It may sag · 0.5 mm · Range 0.2–2 mm  
  <sub>line 2811 · C592 · defined on the page: BoneScript.svelte</sub>
- Crank · 0° · Range 0–360°  
  <sub>line 2816 · C798 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- The saw is off by · 0 mm · Range 0–0.3 mm, step 0.05 mm; every edge is wrong by up to…  
  <sub>line 2818 · C799 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Steps per second · 9 · Range 1–30  
  <sub>line 2823 · C430 · recomputed from the repository: HoloCascade.svelte</sub>
- Pressure iterations · 24 · Range 1–60  
  <sub>line 2827 · C191 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- Vorticity confinement · 28 · Range 0–60  
  <sub>line 2828 · C192 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- Dissipation · 0.90 /s · Range 0–4, step 0.05  
  <sub>line 2829 · C193 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- Splat radius · 0.22 · Range 0.05–0.8  
  <sub>line 2830 · C194 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- Teach it this word · — · Cells. Button: up to 600 lessons, and stops them when pressed…  
  <sub>line 2838 · C800 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Generation · 0 · Life. From the oldest found to 48 after the word  
  <sub>line 2840 · C801 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Seen from the side · 29° · Life. Range −72° to 72°  
  <sub>line 2842 · C802 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Feed rate F · 0.0367 · Range 0.01–0.10, step 0.0001  
  <sub>line 2845 · C195 · recomputed from the repository: ../flicker/Chemistry.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- Kill rate k · 0.0649 · Range 0.045–0.070, step 0.0001  
  <sub>line 2846 · C196 · recomputed from the repository: ../flicker/Chemistry.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- Solver steps / frame · 14 · Range 1–32  
  <sub>line 2847 · C197 · recomputed from the repository: ../flicker/Chemistry.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- Brush radius · 9 texels · Range 3–24  
  <sub>line 2848 · C198 · recomputed from the repository: ../flicker/Chemistry.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- Save as WAV · — · Button: the found sound, 16 bits at 8,000 Hz  
  <sub>line 2859 · C610 · defined on the page: save.ts; picture.ts: RATE</sub>
- Tempo · 112 BPM · Range 70–160  
  <sub>line 2860 · C199 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- Density · 0.45 · Range 0–1, step 0.05  
  <sub>line 2861 · C200 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- Swing · 8% · Range 0–30%  
  <sub>line 2862 · C201 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- Seed · `0x2a` · Button "New seed": a random seed  
  <sub>line 2864 · C114 · recomputed from the repository: SonicOrbit.svelte defaults: seed</sub>
- Step cells · the default score · 4 × 16 toggle buttons (kick, hat, bass, bell)  
  <sub>line 2866 · C354 · recomputed from the repository: audio/engine.ts VOICES; SonicOrbit.svelte one cell per step</sub>
- Weight · 720 · Range 100–900, step 10  
  <sub>line 2871 · C202 · recomputed from the repository: ../glyph/Swarm.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- Spring tension · 34 /s² · Range 2–120  
  <sub>line 2872 · C203 · recomputed from the repository: ../glyph/Swarm.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- Curl turbulence · 0.35 · Range 0–1.5  
  <sub>line 2873 · C204 · recomputed from the repository: ../glyph/Swarm.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- Velocity kept / s · 6% · Range 0.5–60%, step 0.5%  
  <sub>line 2874 · C205 · recomputed from the repository: ../glyph/Swarm.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- Step · 0 · Marbles. Range −4,000 to 4,000, step 20; the word is at 0  
  <sub>line 2876 · C803 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>
- Lowest pitch · 82 Hz · Range 40–220  
  <sub>line 2881 · C456 · recomputed from the repository: GlyphSuite.svelte</sub>
- Ring · 0.70 s · Range 0.1–2, step 0.05  
  <sub>line 2882 · C457 · recomputed from the repository: GlyphSuite.svelte</sub>
- Mallet · felt · Range 0–1, step 0.05: from stick through felt to palm  
  <sub>line 2883 · C458 · recomputed from the repository: GlyphSuite.svelte</sub>
- One mode alone · off · Range 0–40: shows where one mode rests  
  <sub>line 2884 · C459 · recomputed from the repository: GlyphSuite.svelte</sub>
- Save outline as SVG · — · Button: the word as it stands, one path that fits a square of… (figure: 300)  
  <sub>line 2886 · C526 · defined on the page: outline.ts: toSvg</sub>
- Latency · 450 ms · Range 0–2,000 ms, step 10  
  <sub>line 2889 · C206 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- Packet loss · 10% · Range 0–60%  
  <sub>line 2890 · C207 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- Duplication · 5% · Range 0–50%  
  <sub>line 2891 · C208 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- Replicas · 2 · Range 2–3  
  <sub>line 2900 · C543 · defined on the page: SenseGrid.svelte</sub>
- Writes · 3 · Range 1–4; deletions count  
  <sub>line 2901 · C544 · defined on the page: SenseGrid.svelte</sub>
- Times a clock can say · 3 · Range 1–3  
  <sub>line 2902 · C545 · defined on the page: SenseGrid.svelte</sub>
- `scripts` · 180 KB · Range 0–2,000, step 5  
  <sub>line 2905 · C209 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `images` · 420 KB · Range 0–5,000, step 10  
  <sub>line 2906 · C210 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `fonts` · 60 KB · Range 0–400, step 5  
  <sub>line 2907 · C211 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `bandwidth` · 9 Mbps · Range 0.5–100, step 0.5  
  <sub>line 2908 · C212 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `rtt` · 150 ms · Range 5–600, step 5  
  <sub>line 2909 · C213 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- Formulas · 13 cells · A text field per cell, including the five inputs  
  <sub>line 2910 · C188 · recomputed from the repository: QuantumDocs.svelte definitions (13 cells) and inputs (5)</sub>
- What it should be · 1.12 s · Range between the furthest answers found, by ratio when…  
  <sub>line 2913 · C504 · recomputed from the repository: lcp of the defaults</sub>
- Another lap · Until it cannot be read · — · Buttons: what came out goes in again · the… (figure: 12)  
  <sub>line 2925 · C804 · defined on the page: the ranges and defaults in `src/lib/components/labs`</sub>

## Performance

- The home page carries no lab engine, and opening a lab adds 24.5–80.8 kB gzip.  
  <sub>line 2935 · C887 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bytes were measured on 2026-12-31 from `npm run build` and `npm run preview` with…  
  <sub>line 2940 · C215 · defined on the page: date of the bundle measurement</sub>
- It opens the home page and each lab, records every script each one requests and gzips… (figure: 9)  
  <sub>line 2940 · C216 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- Engine markers (`#version 300 es`, `new AudioContext`, …) on `/` · none  
  <sub>line 2946 · C217 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed · < 200 KiB (204,800 characters)  
  <sub>line 2947 · C218 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- Height each lab page gains when its engine starts · 0 px  
  <sub>line 2949 · C415 · recomputed from the repository: `tests/performance.test.ts`: prerendered height equals the running height on each lab route</sub>
- Largest Contentful Paint on `/` · < 2,500 ms  
  <sub>line 2950 · C219 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- Cumulative Layout Shift on `/` · < 0.1  
  <sub>line 2951 · C220 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 35 JavaScript files: 166 kB uncompressed (162 KiB), 70.3 kB gzip.  
  <sub>line 2955 · C890 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Diagram description: Beyond the 70.3 kB gzip of the home page: One Cut 80.8 kB, Pieces… (figures: 76.3, 52.2, 46.7, 43.5, 41.5, 32.1, 27.3, 26.3, 25.3, 24.5)  
  <sub>line 2973 · C891 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis kB, 0 to 85  
  <sub>line 2976 · C805 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- bars: 80.8, 76.3, 52.2, 46.7, 43.5, 41.5, 32.1, 27.3, 26.3, 25.3, 24.5  
  <sub>line 2977 · C892 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: One Cut 80.8… (figures: 76.3, 52.2, 46.7, 43.5, 41.5, 32.1, 27.3, 26.3, 25.3, 24.5)  
  <sub>line 2987 · C893 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite's Drum mode adds 20.7 kB more when you open it.  
  <sub>line 2992 · C806 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- The per-lab figures overlap, because thirty-six chunks, 44.6 kB gzip together, are…  
  <sub>line 2992 · C894 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- The flow diagram splits all 545.7 kB of client JavaScript so that every byte is counted…  
  <sub>line 2992 · C895 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Sankey diagram of 545.7 kB of client JavaScript, gzip: 70.3 kB for the home page and… (figures: 33.1, 442.3, 44.6)  
  <sub>line 2996 · C896 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Home page and runtime · 70.3  
  <sub>line 3008 · C897 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Other pages · 33.1  
  <sub>line 3009 · C898 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Lab chunks · 442.3  
  <sub>line 3010 · C899 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Pieces · 76.4  
  <sub>line 3011 · C900 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- One Cut · 60.5  
  <sub>line 3012 · C901 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bone Script · 46.1  
  <sub>line 3013 · C902 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- shared by two or more labs · 44.6  
  <sub>line 3014 · C903 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite, Drum included · 38.6  
  <sub>line 3015 · C904 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Flicker Field · 33.5  
  <sub>line 3016 · C905 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Relay · 32.6  
  <sub>line 3017 · C906 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Quantum Docs · 29.0  
  <sub>line 3018 · C907 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Caustic Lens · 26.3  
  <sub>line 3019 · C908 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sonic Orbit · 19.6  
  <sub>line 3020 · C909 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sense Grid · 18.1  
  <sub>line 3021 · C910 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Holo Cascade · 17.0  
  <sub>line 3022 · C911 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 52489190431)  
  <sub>line 3033 · C238 · read from the GitHub API: gh run list</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figures: 2026-12-29, 14 min 51 s)  
  <sub>line 3033 · C239 · read from the GitHub API: gh run view 52489190431 createdAt/updatedAt</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 260)  
  <sub>line 3033 · C436 · measured (see the methods): the reporter's summary in that run's log: 246 passed, 14 skipped</sub>
- The suite has grown since: run 52909662421 (2026-12-31) spent 22.9 min on 370 of them… (figure: 418)  
  <sub>line 3033 · C807 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- Diagram description: Checkout and setup-node take 2 s from 2 s, npm ci 3 s from 4 s, check 6 s from 7 s, lint… (figures: 7, 13, 2, 20, 22, 842, 44)  
  <sub>line 3044 · C244 · read from the GitHub API: `gh run view 52489190431 --json jobs`, the same steps</sub>
- Chart title: CI job "verify", run 52489190431 (time from job start)  
  <sub>line 3045 · C240 · read from the GitHub API: gh run view</sub>
- checkout + setup-node (00:00:02, 2s) · npm ci (00:00:04, 3s)  
  <sub>lines 3050–3051 · C241 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check (00:00:07, 6s) · lint (00:00:13, 7s)  
  <sub>lines 3053–3054 · C242 · read from the GitHub API: gh run view steps</sub>
- unit tests (00:00:20, 2s) · playwright install (00:00:22, 22s) · browser suite · build +… (figures: 00:00:44, 842)  
  <sub>lines 3056–3058 · C243 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 22 s into the job, before the browser is installed.  
  <sub>line 3061 · C245 · read from the GitHub API: `gh run view 52489190431 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 3071 · C246 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 3072 · C252 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 52489190431 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 3076 · C251 · read from the GitHub API: the CI run in 11 (gh run list) and the repository owner (git remote)</sub>

## Quality and correctness

- 526 unit tests check the maths beside the source, and 478 browser tests check the built…  
  <sub>line 3087 · C808 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- ② Vitest · 526 tests every engine against known answers, a second method or finite…  
  <sub>line 3099 · C809 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- ④ Playwright · 478 tests axe on 22 routes; every lab by pointer, keys and touch; budgets…  
  <sub>line 3101 · C810 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7. (figure: 2027-01-01)  
  <sub>line 3108 · C259 · recomputed from the repository: `playwright.config.ts` projects</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7. A full local run on… (figures: 2027-01-01, 458, 20)  
  <sub>line 3108 · C811 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `a11y.test.ts` · 88  
  <sub>line 3112 · C812 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `smoke.test.ts` · 48  
  <sub>line 3113 · C813 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `interactions.test.ts` · 28  
  <sub>line 3114 · C264 · recomputed from the repository: npx playwright test --list</sub>
- `labs.test.ts` · 50  
  <sub>line 3115 · C814 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `word.test.ts` · 24  
  <sub>line 3116 · C815 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `relay.test.ts` · 14  
  <sub>line 3117 · C816 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `lens.test.ts` · 10  
  <sub>line 3118 · C486 · recomputed from the repository: `npx playwright test --list`</sub>
- `shadow.test.ts` · 10  
  <sub>line 3119 · C817 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `fold.test.ts` · 18  
  <sub>line 3120 · C818 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `bone.test.ts` · 8  
  <sub>line 3121 · C593 · recomputed from the repository: `npx playwright test --list`</sub>
- `machine.test.ts` · 12  
  <sub>line 3122 · C819 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `writing.test.ts` · 22  
  <sub>line 3123 · C431 · recomputed from the repository: npx playwright test --list</sub>
- `cells.test.ts` · 12  
  <sub>line 3124 · C820 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `life.test.ts` · 14  
  <sub>line 3125 · C821 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `sonic.test.ts` · 8  
  <sub>line 3126 · C625 · recomputed from the repository: `npx playwright test --list`</sub>
- `drum.test.ts` · 20  
  <sub>line 3127 · C460 · recomputed from the repository: npx playwright test --list</sub>
- `marbles.test.ts` · 12  
  <sub>line 3128 · C822 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `orders.test.ts` · 18  
  <sub>line 3129 · C550 · recomputed from the repository: `npx playwright test --list`</sub>
- `document.test.ts` · 20  
  <sub>line 3130 · C551 · recomputed from the repository: `npx playwright test --list`</sub>
- `performance.test.ts` · 8  
  <sub>line 3131 · C266 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` · 8  
  <sub>line 3132 · C267 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` · 4  
  <sub>line 3133 · C268 · recomputed from the repository: npx playwright test --list</sub>
- `pieces.test.ts` · 22  
  <sub>line 3134 · C823 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- All, on both devices · 478  
  <sub>line 3135 · C824 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Smoke. In `smoke.test.ts`, each of the 22 routes in `routes.ts` returns 200, has exactly…  
  <sub>line 3139 · C825 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Unknown routes return the 404 page.  
  <sub>line 3139 · C271 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## Accessibility

- The browser suite also runs axe on 22 routes in both themes, and under reduced motion…  
  <sub>line 3168 · C826 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Automated. `a11y.test.ts` runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`… (figures: 22, 88)  
  <sub>line 3172 · C827 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Flicker Field shows its cells only when they have grown or healed, and once for every 40…  
  <sub>line 3177 · C828 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light… (figure: 4.5:1)  
  <sub>line 3178 · C356 · recomputed from the repository: color.test.ts: contrast('#2450e6', '#ffffff') &gt; 4.5</sub>
- Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 3178 · C279 · published source: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` · `#0b0b0c` `#f3f3f4` · 19.7 / 17.7  
  <sub>line 3182 · C274 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` · `#4b4c52` `#a6a7ad` · 8.6 / 8.2  
  <sub>line 3183 · C275 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` · `#6e6f76` `#86878e` · 5.0 / 5.5  
  <sub>line 3184 · C276 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` · `#2450e6` `#7b96ff` · 6.2 / 7.2  
  <sub>line 3185 · C277 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` · `#8b8c93` `#6a6b72` · 3.3 / 3.7, controls only  
  <sub>line 3186 · C278 · recomputed from the repository: tokens.css</sub>

## Design decisions

- The client ships no npm runtime dependencies, and fonts are self-hosted (ADR 0001). Why:…  
  <sub>line 3194 · C280 · defined on the page: `docs/adr/0001-*.md`</sub>
- Every live canvas goes through `createSurface`, and Glyph Suite's particle worker…  
  <sub>line 3195 · C281 · defined on the page: `docs/adr/0002-*.md`</sub>
- `registry.ts` maps each slug to a dynamic `import()` (ADR 0003). Why: opening one lab…  
  <sub>line 3196 · C282 · defined on the page: `docs/adr/0003-*.md`</sub>
- Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks…  
  <sub>line 3197 · C283 · defined on the page: `docs/adr/0004-*.md`</sub>
- Vitest sits beside pure modules, and Playwright runs against the production build (ADR…  
  <sub>line 3198 · C284 · defined on the page: `docs/adr/0005-*.md`</sub>
- Held by: inspection of the 27 unit-test files, each beside its module.  
  <sub>line 3198 · C829 · measured (see the methods): git ls-files '`src/**/*.test.ts`'</sub>
- Diagram description: ADR 0001, no runtime dependencies, is satisfied by the colophon's… (figure: 18)  
  <sub>line 3211 · C272 · defined on the page: `docs/adr/0001`…0005</sub>
- type: "27 unit-test files, each beside its module"  
  <sub>line 3271 · C830 · measured (see the methods): git ls-files '`src/**/*.test.ts`'</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 12)  
  <sub>line 3305 · C285 · recomputed from the repository: tokens.css --columns</sub>
- Components take most of their colours, durations and spacing from tokens by name; their… (figure: 2)  
  <sub>line 3305 · C357 · recomputed from the repository: component styles, e.g. QuantumDocs.svelte border-radius: 2px</sub>

## Lineage

- 1876 · Loschmidt, against Boltzmann · the question that Marbles answers (Glyph Suite)  
  <sub>line 3315 · C831 · published source: the reference</sub>
- 1891 · Hilbert, space-filling curve · pairing old and new particles by curve rank (Glyph…  
  <sub>line 3316 · C286 · published source: footnote `[^hilbert]`</sub>
- 1904 · Michell, the limits of economy · a frame that no other can beat, and a bound that…  
  <sub>line 3317 · C577 · published source: the reference</sub>
- 1908 · Hadamard, how a pitch depends on the outline · the slope that bends a letter into…  
  <sub>line 3318 · C527 · published source: the reference</sub>
- 1946 · Gabor, a sound in time and pitch at once · the picture that a word is drawn in…  
  <sub>line 3319 · C611 · published source: the reference</sub>
- 1950 · Lanczos, eigenvalues by iteration · finding the lowest modes of a letter, run on…  
  <sub>line 3320 · C461 · published source: Crossref, doi:10.6028/jres.045.026</sub>
- 1957 · Abrikosov, whirls in superconductors · why holes stand on a lattice, and what…  
  <sub>line 3321 · C612 · published source: the reference</sub>
- 1957 · Bellman, dynamic programming · reading a row of signs when nobody says where one…  
  <sub>line 3322 · C832 · published source: the reference</sub>
- 1960 · Kwan, the postman's round · writing a letter in one go, with little of it twice…  
  <sub>line 3323 · C833 · published source: the reference</sub>
- 1962 · Kahn, topological sort · recomputing only the affected cells, in order (Quantum…  
  <sub>line 3324 · C287 · published source: footnote `[^kahn]`</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 1964)  
  <sub>line 3325 · C613 · published source: the reference</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 37.1)  
  <sub>line 3325 · C614 · defined on the page: find.test.ts</sub>
- 1966 · Kac, the shape of a drum · the question the Twins answer (Glyph Suite)  
  <sub>line 3326 · C462 · published source: Crossref, doi:10.2307/2313748</sub>
- 1966 · Moore, interval analysis · bounds that hold for every choice of inputs, so an…  
  <sub>line 3327 · C505 · published source: the reference</sub>
- 1969 · Cuthill & McKee, bandwidth reduction · numbering a letter's grid points from one…  
  <sub>line 3328 · C463 · published source: Crossref, doi:10.1145/800195.805928</sub>
- 1972 · Tarjan, strongly connected components · reporting the cells in a cycle (Quantum…  
  <sub>line 3329 · C288 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt, top-down operator precedence · the formula parser and its binding powers…  
  <sub>line 3330 · C289 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning, FM synthesis · the bell voice, two-operator FM; the code does not cite…  
  <sub>line 3331 · C290 · published source: footnote `[^chowning]`</sub>
- 1976 · Linnainmaa, reverse accumulation · every slope of an answer from one sweep back…  
  <sub>line 3332 · C506 · published source: the reference</sub>
- 1979 · Rissanen & Langdon, arithmetic coding · a bit that costs as much as it was…  
  <sub>line 3333 · C834 · published source: the reference</sub>
- 1979 · Otsu, where to cut a grey picture · how every engine in the relay looks at what…  
  <sub>line 3334 · C835 · published source: the reference</sub>
- 1983 · Gray & Scott, autocatalysis · the autocatalytic reaction terms; the diffusion…  
  <sub>line 3335 · C291 · published source: footnote `[^grayscott]`</sub>
- 1983 · Kirkpatrick, Gelatt & Vecchi, simulated annealing · moving letters until three…  
  <sub>line 3336 · C836 · published source: the reference</sub>
- 1984 · Griffin & Lim, sound from its spectrogram · the problem, solved here in another…  
  <sub>line 3337 · C615 · published source: the reference</sub>
- 1984 · Zhang & Suen, thinning · the line down the middle of every strut (Bone Script)  
  <sub>line 3338 · C578 · published source: the reference</sub>
- 1985 · Bobrow, Dubowsky & Gibson, the fastest way along a path · how much of its turn…  
  <sub>line 3339 · C837 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 1989)  
  <sub>line 3340 · C616 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 24,576)  
  <sub>line 3340 · C617 · defined on the page: picture.ts: LENGTH</sub>
- 1989 · Bendsøe, material as a density · growing a shape cell by cell, with half a cell…  
  <sub>line 3341 · C579 · published source: the reference</sub>
- 1991 · Brenier, polar factorisation · the one map of light that never folds, as the…  
  <sub>line 3342 · C487 · published source: the reference</sub>
- 1992 · Spall, SPSA · the gradient-free search the adjoint is measured against (Holo…  
  <sub>line 3343 · C432 · published source: Crossref, doi:10.1109/9.119632</sub>
- 1992 · Gordon, Webb & Wolpert, isospectral drums · the two shapes behind the Twins…  
  <sub>line 3344 · C464 · published source: Crossref, doi:10.1090/S0273-0979-1992-00289-6</sub>
- 1993 · Pearson, complex patterns · the (F, k) plane the presets sit in, and the lab's…  
  <sub>line 3345 · C292 · published source: footnote `[^pearson]`</sub>
- 1993 · Levesque & Verlet, motion that can be undone · a step in whole numbers that loses…  
  <sub>line 3346 · C838 · published source: the reference</sub>
- 1995 · Taubin, fair surfaces · smoothing that does not waste thin posts away (Caustic…  
  <sub>line 3347 · C839 · published source: the reference</sub>
- 1995 · Aichholzer et al., the straight skeleton · the lines along which two edges of a…  
  <sub>line 3348 · C840 · published source: the reference</sub>
- 1996 · Bern & Hayes, how hard flat folding is · why the order of the layers may take a…  
  <sub>line 3349 · C841 · published source: the reference</sub>
- 1996 · Marques-Silva & Sakallah, learning from dead ends · the solver that looks for a…  
  <sub>line 3350 · C842 · published source: the reference</sub>
- 1998 · Demaine, Demaine & Lubiw, fold and cut · the proof that one cut is always enough…  
  <sub>line 3351 · C843 · published source: the reference</sub>
- 1998 · Bern, Demaine, Eppstein & Hayes, folding by disks · the second way for an…  
  <sub>line 3352 · C844 · published source: the reference</sub>
- 1998 · Gibson, surface nets · a surface whose points never leave the cell they were born…  
  <sub>line 3353 · C845 · published source: the reference</sub>
- 1999 · Stam, Stable Fluids · the unconditionally stable fluid solver (Holo Cascade)  
  <sub>line 3354 · C293 · published source: footnote `[^stam]`</sub>
- 1999 · Yu, Manolios & Lamport, TLC · states met once, nearest first, so that a…  
  <sub>line 3355 · C546 · published source: the reference</sub>
- 2001 · Moskewicz et al., Chaff · asking first about what has just made trouble (Flicker…  
  <sub>line 3356 · C846 · published source: the reference</sub>
- 2001 · Fedkiw, Stam & Jensen, vorticity confinement · the force that restores small…  
  <sub>line 3357 · C294 · published source: footnote `[^fedkiw]`</sub>
- 2001 · Osher & Santosa, shaping drums by level sets · an outline that moves as the zero…  
  <sub>line 3358 · C528 · published source: the reference</sub>
- 2002 · Gibou et al., irregular domains · a symmetric Laplacian that knows where an…  
  <sub>line 3359 · C465 · published source: Crossref, doi:10.1006/jcph.2001.6977</sub>
- 2002 · Musuvathi et al., CMC · checking the code that runs, and no model of it (Sense…  
  <sub>line 3360 · C547 · published source: the reference</sub>
- 2003 · Bjorklund, even timing · the necklaces the closed-form rhythm reproduces (Sonic…  
  <sub>line 3361 · C295 · published source: footnote `[^bjorklund]`</sub>
- 2004 · McNamara et al., the adjoint method · finding a fluid's control forces with one…  
  <sub>line 3362 · C433 · published source: Crossref, doi:10.1145/1015706.1015744</sub>
- 2005 · Mahoney, mixing context models · learning, bit by bit, which counter to believe…  
  <sub>line 3363 · C847 · published source: the reference</sub>
- 2005 · Toussaint, Euclidean rhythms · the four voices' patterns (Sonic Orbit)  
  <sub>line 3364 · C296 · published source: footnote `[^toussaint]`</sub>
- 2007 · Sorkine & Alexa, as rigid as possible · paper that turns in stiff pieces and…  
  <sub>line 3365 · C848 · published source: the reference</sub>
- 2009 · Mitra & Pauly, Shadow Art · several pictures in one solid's shadows, and bending…  
  <sub>line 3366 · C849 · published source: the reference</sub>
- 2009 · Audemard & Simon, which lessons to keep · when the solver starts again, and what…  
  <sub>line 3367 · C850 · published source: the reference</sub>
- 2010 · Donzé & Maler, robust satisfaction · the margin that turns a test into a number…  
  <sub>line 3368 · C507 · published source: the reference</sub>
- 2011 · Shapiro et al., CRDTs · the LWW-Map as a join-semilattice (Sense Grid)  
  <sub>line 3369 · C297 · published source: footnote `[^shapiro]`</sub>
- 2011 · Wang, Lazarov & Sigmund, projection · the sharpening that leaves no strut too…  
  <sub>line 3370 · C580 · published source: the reference</sub>
- 2013 · Wilson, A Tale of Two Clocks · look-ahead scheduling on the audio clock (Sonic…  
  <sub>line 3371 · C298 · published source: footnote `[^wilson]`</sub>
- 2013–2016 · Sims, reaction–diffusion tutorial · the diffusion rates, time step, stencil…  
  <sub>line 3372 · C301 · published source: footnote `[^sims]`: the tutorial page's own copyright line</sub>
- 2014 · Kulkarni et al., hybrid logical clocks · wall time plus a counter, so stamps stay…  
  <sub>line 3373 · C299 · published source: footnote `[^kulkarni]`</sub>
- 2014 · Amir, Aage & Lazarov, multigrid for growing shapes · solving a plate of thin…  
  <sub>line 3374 · C581 · published source: the reference</sub>
- 2014 · Schwartzburg et al., caustic design · the idea of shaping a pane by optimal…  
  <sub>line 3375 · C488 · published source: the reference</sub>
- 2015 · Flandrin, zeros of a spectrogram · counting the holes, and knowing that there is…  
  <sub>line 3376 · C618 · published source: the reference</sub>
- 2015 · Kingma & Ba, Adam · how far to move each number of the rule after a lesson…  
  <sub>line 3377 · C851 · published source: the reference</sub>
- 2020 · Mordvintsev et al., growing cells · a rule for cells that grows a picture, taught…  
  <sub>line 3378 · C852 · published source: the reference</sub>
- 2020 · Ottosson, OKLab · the engines' colour ramps and dye hues (Surface, Holo Cascade)  
  <sub>line 3379 · C303 · published source: footnote `[^ottosson]`</sub>
- 2020 · Jacobs & Léger, back-and-forth method · solving the transport on the grid, fast…  
  <sub>line 3380 · C489 · published source: the reference</sub>

## Codebase

**Full cloc counts.** The README's table keeps files and code lines; the
blank and comment lines are here, per language.

- `src/` without tests: 289 files, 3,952 blank, 4,523 comment, 44,076 code
  - TypeScript: 210 files, 2,070 blank, 3,939 comment, 27,980 code
  - Svelte: 63 files, 1,769 blank, 540 comment, 15,177 code
  - CSS: 3 files, 113 blank, 44 comment, 628 code
  - JSON: 12 files, 0 blank, 0 comment, 264 code
  - HTML: 1 file, 0 blank, 0 comment, 27 code
- `src/lib/engine` (all TypeScript): 161 files, 1,824 blank, 3,738 comment, 26,355 code
- Unit tests (`src/**/*.test.ts`): 38 files, 494 blank, 249 comment, 6,182 code
- Browser tests and route list (`tests/`): 25 files, 310 blank, 145 comment, 3,037 code

The section's entries:

- The whole site is about 44,000 lines of code in 289 files, and its engines are 26,355 of…  
  <sub>line 3386 · C853 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 161 files, or 30,093… (figure: 2.12)  
  <sub>line 3388 · C304 · recomputed from the repository: cloc --version</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 161 files, or 30,093… (figures: 161, 30,093)  
  <sub>line 3388 · C854 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- `src/` without tests · 289 · 44,076  
  <sub>line 3392 · C855 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ Svelte · 63 · 15,177  
  <sub>line 3393 · C856 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ TypeScript · 210 · 27,980  
  <sub>line 3394 · C857 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ CSS · 3 · 628  
  <sub>line 3395 · C858 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ JSON, HTML · 13 · 291  
  <sub>line 3396 · C859 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- `src/lib/engine` (all TypeScript) · 161 · 26,355  
  <sub>line 3397 · C860 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Unit tests · 38 · 6,182  
  <sub>line 3398 · C861 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Browser tests and route list (`tests/`) · 25 · 3,037  
  <sub>line 3399 · C862 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- On top of the code, cloc counts 3,952 blank and 4,523 comment lines in `src/` without… (figures: 1,824, 3,738)  
  <sub>line 3401 · C863 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ├── routes/ 22  
  <sub>line 3412 · C864 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>

## Development

- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 1)  
  <sub>line 3502 · C315 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 2)  
  <sub>line 3502 · C316 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 3)  
  <sub>line 3502 · C317 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 4)  
  <sub>line 3506 · C318 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 5)  
  <sub>line 3506 · C319 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 6)  
  <sub>line 3506 · C320 · defined on the page: step label</sub>

## History

- It grew from a first commit with 15 page routes to six lab engines on a shared core, in… (figures: 285, 2026-12-21)  
  <sub>line 3545 · C321 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f; git log -1 --date=short ac42e1f</sub>
- Diagram description: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.… (figures: 2025-12-12, 185, 12, 16)  
  <sub>line 3553 · C328 · recomputed from the repository: git log --reverse --date=short ac42e1f and git ls-tree -r 75601bf</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 3555 · C322 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 3558 · C323 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 3559 · C324 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : tokens.css  
  <sub>line 3560 · C325 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 3563 · C326 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 3564 · C327 · recomputed from the repository: surface.ts first added</sub>
- 2025-11-22 · `75601bf` · First commit: routes for work, labs and blog, and planning docs  
  <sub>line 3572 · C388 · recomputed from the repository: `git log --diff-filter=A` for the first commit: commit `75601bf`</sub>
- 2025-12-12 · `7085b8c` · Moves the Svelte configuration to TypeScript  
  <sub>line 3573 · C389 · recomputed from the repository: `git log --diff-filter=A` for `svelte.config.ts`: commit `7085b8c`</sub>
- 2026-10-08 · `92d72ce` · Adds `tokens.css`  
  <sub>line 3574 · C390 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/styles/tokens.css`: commit `92d72ce`</sub>
- 2026-10-08 · `cbde675` · Adds the palette in `layout/`  
  <sub>line 3575 · C391 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/CommandPalette.svelte`: commit `cbde675`</sub>
- 2026-10-08 · `e39ad9d` · Adds the browser suite  
  <sub>line 3576 · C392 · recomputed from the repository: `git log --diff-filter=A` for `tests/smoke.test.ts`: commit `e39ad9d`</sub>
- 2026-10-08 · `c454b03` · Adds the performance HUD  
  <sub>line 3577 · C393 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/PerfHud.svelte`: commit `c454b03`</sub>
- 2026-10-08 · `b353042` · Adds the colophon  
  <sub>line 3578 · C394 · recomputed from the repository: `git log --diff-filter=A` for `src/routes/colophon/+page.svelte`: commit `b353042`</sub>
- 2026-12-16 · `4c37447` · Adds the CI workflow  
  <sub>line 3579 · C395 · recomputed from the repository: `git log --diff-filter=A` for .github/workflows/ci.yml: commit `4c37447`</sub>
- 2026-12-18 · `9b5c6f7` · Adds the engine folder, starting with `surface.ts` and `color.ts`  
  <sub>line 3580 · C396 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/surface.ts`: commit `9b5c6f7`</sub>
- 2026-12-18 · `bd01b92` · Adds the Vitest unit tests  
  <sub>line 3581 · C397 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/color.test.ts`: commit `bd01b92`</sub>
- 2026-12-18 · `07f4d21` · Adds five ADRs and `engines.md`  
  <sub>line 3582 · C398 · recomputed from the repository: `git log --diff-filter=A` for `docs/engines.md`: commit `07f4d21`</sub>
- The chart shows commits per month, from `git log --date=format:%Y-%m` at `ac42e1f`… (figure: 2026-12-21)  
  <sub>line 3584 · C329 · recomputed from the repository: commit date of ac42e1f</sub>
- Diagram description: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in… (figures: 19, 16, 2026, 285)  
  <sub>line 3599 · C334 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Chart title: Commits per month, Nov 2025 – Dec 2026  
  <sub>line 3600 · C330 · defined on the page: chart range</sub>
- x-axis: Nov 25, Dec 25, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26, Dec 26  
  <sub>line 3601 · C331 · defined on the page: month labels</sub>
- y-axis commits, 0 to 220  
  <sub>line 3602 · C332 · defined on the page: axis range</sub>
- line: 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 3603 · C333 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- In figures: 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October… (figure: 16)  
  <sub>line 3611 · C336 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Image description: Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from… (figures: 2026, 17, 19, 16)  
  <sub>line 3615 · C335 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>

## Roadmap

### Next

- Measured Lighthouse scores. `audit.md` targets ≥ 95 in every category.  
  <sub>line 3637 · C337 · recomputed from the repository: `docs/audit.md`</sub>

## Glossary

- Digest · A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests…  
  <sub>line 3717 · C338 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- FFT · Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency…  
  <sub>line 3722 · C339 · recomputed from the repository: engine.ts fftSize</sub>
- kB, KiB · 1,000 bytes; 1,024 bytes  
  <sub>line 3740 · C340 · defined on the page: unit definitions</sub>
- Laplacian · The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a…  
  <sub>line 3743 · C341 · defined on the page: notation</sub>
- Pearson map · Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map…  
  <sub>line 3753 · C300 · published source: footnote `[^pearson]`</sub>
- Phone · Here, a viewport up to 48 rem (768 px) wide; the labs and the grid overlay…  
  <sub>line 3754 · C358 · recomputed from the repository: glyph/host.ts and SonicOrbit.svelte max-width: 48rem; 48 × 16 px</sub>
- WCAG · Web Content Accessibility Guidelines; the tests check level AA of version 2.2  
  <sub>line 3777 · C342 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## The Mk series

- SvelteKit 2 · Svelte 5 · WebGL2  
  <sub>line 3788 · C359 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- Next.js 15 · React 19 · WebGPU / WebGL2  
  <sub>line 3791 · C361 · published source: github.com/667700996/Mk.02-React-WebStudio `package.json` on main (checked 2026-12-26): next 15.5.31, react 19.1.10</sub>
- Rust 2024 · ratatui  
  <sub>line 3794 · C360 · published source: github.com/667700996/Mk.03-Rust-SystemMonitor Cargo.toml on main (checked 2026-12-26): edition = "2024", ratatui 0.29.0</sub>

## Licence and credits

- Released under the MIT License, © 2025 Hwan.  
  <sub>line 3803 · C362 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische… (figures: 38, 1891)  
  <sub>line 3826 · C363 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)… (figure: 1962)  
  <sub>line 3828 · C364 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing… (figures: 1(2), 1972)  
  <sub>line 3830 · C365 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 3832 · C366 · published source: the published work itself (pratt)</sub>
- R. E. Moore, Interval Analysis, Prentice-Hall, 1966. Cited in `interval.ts`.  
  <sub>line 3834 · C508 · published source: the reference</sub>
- S. Linnainmaa, "Taylor expansion of the accumulated rounding error," BIT Numerical… (figures: 16(2), 1976)  
  <sub>line 3836 · C509 · published source: the reference</sub>
- A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals,"… (figure: 2010)  
  <sub>line 3838 · C510 · published source: the reference</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred… (figures: 38(1), 1983)  
  <sub>line 3840 · C367 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 3842 · C368 · published source: the published work itself (pearson)</sub>
- K. Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives… (figures: 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>line 3844 · C302 · published source: karlsims.com/rd.html, fetched 2026-12-23 (DA=1.0, DB=.5, Δt=1.0, 3×3 stencil centre -1, adjacent .2, diagonals .05, map k .045–.07 and F .01–.1, mitosis f=.0367 k=.0649, coral growth f=.0545 k=.062), checked against reaction/scene.ts presets, FEED_RANGE, KILL_RANGE and the STEP shader</sub>
- Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions,"… (figures: 44(4), 1991)  
  <sub>line 3846 · C490 · published source: the reference</sub>
- M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth… (figures: 146, 2020)  
  <sub>line 3848 · C491 · published source: the reference</sub>
- P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions,"… (figures: 8, 2012)  
  <sub>line 3850 · C492 · published source: the reference</sub>
- Y. Schwartzburg, R. Testuz, A. Tagliasacchi and M. Pauly, "High-contrast Computational… (figures: 33(4), 2014)  
  <sub>line 3852 · C493 · published source: the reference</sub>
- Lubiw, "Folding and Cutting Paper," Japan Conference on Discrete and Computational… (figure: 1998)  
  <sub>line 3854 · C865 · published source: the reference</sub>
- Gärtner, "A novel type of skeleton for polygons," Journal of Universal Computer Science… (figures: 1(12), 1995)  
  <sub>line 3856 · C866 · published source: the reference</sub>
- Hayes, "The complexity of flat origami," SODA, 1996.  
  <sub>line 3858 · C867 · published source: the reference</sub>
- Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," Fun with Algorithms, 1998.  
  <sub>line 3860 · C868 · published source: the reference</sub>
- Alexa, "As-Rigid-As-Possible Surface Modeling," Symposium on Geometry Processing, 2007.  
  <sub>line 3862 · C869 · published source: the reference</sub>
- A. G. M. Michell, "The limits of economy of material in frame-structures," Philosophical… (figures: 8(47), 1904)  
  <sub>line 3864 · C582 · published source: the reference</sub>
- T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns,"… (figures: 27(3), 1984)  
  <sub>line 3866 · C583 · published source: the reference</sub>
- M. P. Bendsøe, "Optimal shape design as a material distribution problem," Structural… (figures: 1, 1989)  
  <sub>line 3868 · C584 · published source: the reference</sub>
- F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust… (figures: 43, 2011)  
  <sub>line 3870 · C585 · published source: the reference</sub>
- O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology… (figures: 49, 2014)  
  <sub>line 3872 · C586 · published source: the reference</sub>
- Levin, "Growing Neural Cellular Automata," Distill, 2020, doi:10.23915/distill.00023.  
  <sub>line 3874 · C870 · published source: the reference</sub>
- Ba, "Adam: A Method for Stochastic Optimization," ICLR, 2015 (arXiv:1412.6980).  
  <sub>line 3876 · C871 · published source: the reference</sub>
- Vecchi, "Optimization by Simulated Annealing," Science 220(4598), 1983.  
  <sub>line 3878 · C872 · published source: the reference</sub>
- Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary… (figures: 1998, 10.1007)  
  <sub>line 3880 · C873 · published source: the reference</sub>
- Taubin, "A Signal Processing Approach to Fair Surface Design," SIGGRAPH, 1995.  
  <sub>line 3882 · C874 · published source: the reference</sub>
- Pauly, "Shadow Art," ACM Transactions on Graphics 28(5), 2009.  
  <sub>line 3884 · C875 · published source: the reference</sub>
- Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit… (figures: 73, 1876)  
  <sub>line 3886 · C876 · published source: the reference</sub>
- Verlet, "Molecular dynamics and time reversibility," Journal of Statistical Physics 72… (figure: 1993)  
  <sub>line 3888 · C877 · published source: the reference</sub>
- Kwan, "Graphic programming using odd or even points," Acta Mathematica Sinica 10, 1960… (figures: 1, 1962)  
  <sub>line 3890 · C878 · published source: the reference</sub>
- Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," The… (figures: 4(3), 1985)  
  <sub>line 3892 · C879 · published source: the reference</sub>
- Sakallah, "GRASP: A New Search Algorithm for Satisfiability," ICCAD, 1996.  
  <sub>line 3894 · C880 · published source: the reference</sub>
- Malik, "Chaff: Engineering an Efficient SAT Solver," DAC, 2001.  
  <sub>line 3896 · C881 · published source: the reference</sub>
- Simon, "Predicting Learnt Clauses Quality in Modern SAT Solvers," IJCAI, 2009.  
  <sub>line 3898 · C882 · published source: the reference</sub>
- Otsu, "A Threshold Selection Method from Gray-Level Histograms," IEEE Transactions on… (figures: 9(1), 1979)  
  <sub>line 3900 · C883 · published source: the reference</sub>
- Langdon, "Arithmetic Coding," IBM Journal of Research and Development 23(2), 149–162… (figure: 1979)  
  <sub>line 3902 · C884 · published source: the reference</sub>
- Mahoney, "Adaptive Weighing of Context Models for Lossless Data Compression," Florida… (figures: 2005, 16)  
  <sub>line 3904 · C885 · published source: the reference</sub>
- Bellman, Dynamic Programming, Princeton University Press, 1957.  
  <sub>line 3906 · C886 · published source: the reference</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 3908 · C369 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 3910 · C370 · published source: the published work itself (fedkiw)</sub>
- J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation… (figures: 37(3), 1992)  
  <sub>line 3912 · C434 · published source: the published work itself</sub>
- A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint… (figures: 23(3), 2004)  
  <sub>line 3914 · C435 · published source: the published work itself</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS… (figure: 2003)  
  <sub>line 3916 · C371 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES… (figure: 2005)  
  <sub>line 3918 · C372 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data… (figure: 2011)  
  <sub>line 3920 · C373 · published source: the published work itself (shapiro)</sub>
- M. Musuvathi, D. Y. W. Park, A. Chou, D. R. Engler and D. L. Dill, "CMC: A Pragmatic… (figure: 2002)  
  <sub>line 3922 · C548 · published source: the reference</sub>
- Y. Yu, P. Manolios and L. Lamport, "Model Checking TLA+ Specifications," CHARME, 1999.  
  <sub>line 3924 · C549 · published source: the reference</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks… (figure: 2013)  
  <sub>line 3926 · C374 · published source: the published work itself (wilson)</sub>
- D. Gabor, "Theory of Communication," Journal of the Institution of Electrical Engineers… (figures: 93(26), 1946)  
  <sub>line 3928 · C619 · published source: the reference</sub>
- A. A. Abrikosov, "On the Magnetic Properties of Superconductors of the Second Group,"… (figures: 5(6), 1957)  
  <sub>line 3930 · C620 · published source: the reference</sub>
- W. H. Kleiner, L. M. Roth and S. H. Autler, "Bulk Solution of Ginzburg–Landau Equations… (figures: 133, 5, 1964)  
  <sub>line 3932 · C621 · published source: the reference</sub>
- D. W. Griffin and J. S. Lim, "Signal Estimation from Modified Short-Time Fourier… (figures: 32(2), 1984)  
  <sub>line 3934 · C622 · published source: the reference</sub>
- D. C. Liu and J. Nocedal, "On the Limited Memory BFGS Method for Large Scale… (figures: 45, 1989)  
  <sub>line 3936 · C623 · published source: the reference</sub>
- P. Flandrin, "Time–Frequency Filtering Based on Spectrogram Zeros," IEEE Signal… (figures: 22(11), 2015)  
  <sub>line 3938 · C624 · published source: the reference</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"… (figures: 21(7), 1973)  
  <sub>line 3940 · C375 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," bottosson.github.io, 2020.…  
  <sub>line 3942 · C376 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"… (figure: 2014)  
  <sub>line 3944 · C377 · published source: the published work itself (kulkarni)</sub>
- C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear… (figures: 45(4), 1950)  
  <sub>line 3946 · C466 · published source: the published work itself, checked at Crossref</sub>
- M. Kac, "Can One Hear the Shape of a Drum?," The American Mathematical Monthly 73(4)… (figure: 1966)  
  <sub>line 3948 · C467 · published source: the published work itself, checked at Crossref</sub>
- J. Hadamard, "Mémoire sur le problème d'analyse relatif à l'équilibre des plaques… (figures: 33(4), 1908)  
  <sub>line 3950 · C529 · published source: the reference</sub>
- S. J. Osher and F. Santosa, "Level Set Methods for Optimization Problems Involving… (figures: 171(1), 2001)  
  <sub>line 3952 · C530 · published source: the reference</sub>
- R. Plomp and W. J. M. Levelt, "Tonal Consonance and Critical Bandwidth," The Journal of… (figures: 38(4), 1965, 94(3), 1993)  
  <sub>line 3954 · C531 · published source: the reference</sub>
- E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices,"… (figure: 1969)  
  <sub>line 3956 · C468 · published source: the published work itself, checked at Crossref</sub>
- C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," Bulletin of… (figures: 27(1), 1992, 39(1), 1997)  
  <sub>line 3958 · C469 · published source: the published work itself, checked at Crossref</sub>
- F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric… (figures: 176(1), 2002)  
  <sub>line 3960 · C470 · published source: the published work itself, checked at Crossref</sub>
