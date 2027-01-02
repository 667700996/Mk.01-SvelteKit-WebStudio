# Evidence for the README

Every figure written in digits in [README.md](../README.md) and in the deep dives in full ([docs/deep](deep)) (pitch names such as A440 and hex digests count as names) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Some diagram titles and descriptions and the series footer
only repeat figures listed elsewhere; those have no entries of their own. The repository figures were recomputed from that evidence
on the date the README's note gives. The others were measured (see
[How the figures were checked](#how-the-figures-were-checked)), are defined on the page, come from a published source or the
GitHub API, are read off a screenshot, or are a version in a name.

979 entries, one for each figure or group of figures on a line, and 7 for claims made in words (C281, C283, C284, C421, C474, C667, C669). By kind: 315 measured (see the methods), 231 from a published source, 226 defined on the page, 154 recomputed from the repository, 37 read off a screenshot, 12 read from the GitHub API, 4 versions in a name.

Each entry quotes the text that holds its figures, naming them in brackets when the quote is cut before them or shared with another entry (a sequence-diagram message names its sender instead), then gives its
lines and entry id (C001 onwards), the kind of evidence, and where to check it. A figure
that a cut hides is named only in the entry that checks it. Lines without the name of a file
are lines of the README; all refer to the files in the same commit as this page.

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
- It is the portfolio of Hwan, a design engineer: eleven interactive labs, a relay between… (figures: 39,541, 106)  
  <sub>line 33 · C636 · measured (see the methods): counted from the source</sub>
- It needs Node 22.18+ or 23.6+; Quick start has the details.  
  <sub>line 42 · C005 · published source: Node.js 23.6.0 release notes (type stripping unflagged, 2025-01-07) and 22.18.0 release notes (the same on the 22 LTS line); no engines field in `package.json`</sub>

## Demo

- The recording plays once, for 69 s; reload to replay. Under reduced motion a still of…  
  <sub>line 56 · C637 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4…  
  <sub>line 65 · C400 · defined on the page: the browser that recorded the takes: Chrome for Testing 143.0.7499.4</sub>
- The posters were found before the camera ran, their window is larger, and a script… (figures: 0.14, 6.6–10, 288, 1,400, 960, 660, 681, 7.1)  
  <sub>line 65 · C638 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- Image description: Eight figures: 39,541 lines of engine source; 106 hand-written GLSL shaders; up to… (figures: 16,384, 0, 71, 656, 580, 24)  
  <sub>line 73 · C639 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 39,541 lines of engine source. The colophon counts them from the source; the table in…  
  <sub>line 81 · C640 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 106 GLSL shaders. The colophon counts them too; the same table in Deep dives splits…  
  <sub>line 82 · C641 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 16,384 instanced particles. This is the top of the instance ladder in Sonic Orbit.  
  <sub>line 83 · C382 · recomputed from the repository: orbit.ts count default</sub>
- \- 0 runtime dependencies. `package.json` has only `devDependencies`; the client source…  
  <sub>line 84 · C383 · recomputed from the repository: `package.json` has no dependencies field</sub>
- \- 71 kB of home page JavaScript. The size is measured on the production build, gzip; see…  
  <sub>line 85 · C642 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 656 unit tests and 580 browser tests. Quality and correctness describes both suites.  
  <sub>line 86 · C643 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- \- 24 routes checked by axe. Accessibility says how they are checked.  
  <sub>line 87 · C644 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- `evidence.md` lists each figure on this page that is written in digits, with its method… (figure: 2027-01-02)  
  <sub>line 89 · C645 · measured (see the methods): `docs/media/demo.webp` and the script that cut it; the counts as in Codebase and Quality</sub>
- kB means 1,000 bytes. KiB (1,024 bytes) appears only where a figure meets a browser…  
  <sub>line 91 · C022 · defined on the page: unit definitions</sub>
- KB, also 1,000 bytes, appears only in figures quoted from the Quantum Docs lab.  
  <sub>line 91 · C387 · defined on the page: unit definition</sub>

## At a glance

- Nine Points · Takes nine points and finds every machine of four bars whose pen goes… (figure: 1,442)  
  <sub>line 135 · C646 · defined on the page: defined in the engine or lab that the line names</sub>
- Holo Cascade · Makes ink flow into a word you type: an adjoint of the fluid solver finds… (figure: 32)  
  <sub>line 137 · C012 · recomputed from the repository: colophon method over `src/lib/engine/fluid`</sub>
- Flicker Field · Grows the word you type from one cell for each letter, all under one… (figure: 3,864)  
  <sub>line 138 · C647 · defined on the page: defined in the engine or lab that the line names</sub>
- Sonic Orbit · Finds the sound whose spectrogram is a word you type, by phase retrieval… (figure: 16,384)  
  <sub>line 139 · C014 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 2)  
  <sub>line 140 · C437 · recomputed from the repository: colophon method over `src/lib/engine/glyph`</sub>
- Glyph Suite · Makes every letter a drum: solves its shape for the pitches it can sound… (figure: 9,000)  
  <sub>line 140 · C648 · defined on the page: defined in the engine or lab that the line names</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 2)  
  <sub>line 143 · C010 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- Pages · Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View… (figure: 5)  
  <sub>line 143 · C011 · version in a name: `package.json` svelte ^5</sub>

## Why

- The first architecture decision record, ADR 0001, puts the stance in one line: "A WebGL…  
  <sub>line 154 · C016 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- All of them, not one. Nine Points finds every machine of four bars that draws through… (figure: 1,442)  
  <sub>line 163 · C649 · defined on the page: defined in the engine or lab that the line names</sub>
- Time runs both ways, to the last bit. Glyph Suite's marbles go 4,000 steps into the past…  
  <sub>line 171 · C650 · defined on the page: defined in the engine or lab that the line names</sub>
- The replicas converge. `crdt.test.ts` replays 60 deltas in 8 delivery orders for each of… (figure: 25)  
  <sub>line 175 · C017 · recomputed from the repository: crdt.test.ts</sub>
- Axe finds no serious WCAG 2.2 AA violation on 24 routes (`a11y.test.ts`), and the build…  
  <sub>line 176 · C651 · defined on the page: defined in the engine or lab that the line names</sub>

## Gallery

- \ (figure: 2)  
  <sub>lines 187–191 · C652 · defined on the page: table markup</sub>
- \ (figure: 2)  
  <sub>lines 195–199 · C653 · defined on the page: table markup</sub>
- Image description: Pieces. The headline says: None of these says it. Beside it the word LIGHT in its field… (figure: 99)  
  <sub>line 199 · C654 · read off the screenshot: `docs/media/pieces-page-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 203–207 · C655 · defined on the page: table markup</sub>
- Image description: Hang True: the letters J, E, L, L and Y, of clear gel, hang by steel clamps from a rail.… (figures: 0.1, 60)  
  <sub>line 207 · C656 · read off the screenshot: `docs/media/hang-true-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 211–215 · C657 · defined on the page: table markup</sub>
- Image description: Caustic Lens with a hologram: in a dark room a small square pane of frosted glass stands… (figures: 36.0, 60)  
  <sub>line 215 · C658 · read off the screenshot: `docs/media/hologram-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 219–223 · C659 · defined on the page: table markup</sub>
- Image description: Caustic Lens with a solid in the light: a thicket of white posts and arches stands on a… (figures: 1, 3)  
  <sub>line 223 · C660 · read off the screenshot: `docs/media/shadow-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 227–229 · C635 · defined on the page: table markup</sub>
- \ (figure: 2)  
  <sub>lines 233–237 · C661 · defined on the page: table markup</sub>
- Image description: Flicker Field: the word LIGHT made of some hundred small blue cells with a bright… (figure: 60)  
  <sub>line 237 · C662 · read off the screenshot: `docs/media/flicker-cells-light.webp`</sub>
- (figure: 2)  
  <sub>lines 240–244 · C663 · defined on the page: table markup</sub>
- Image description: One Cut: a creased sheet of paper, half open again after the cut. Behind it lie the… (figures: 327, 62)  
  <sub>line 244 · C664 · read off the screenshot: `docs/media/one-cut-light.webp`</sub>
- (figure: 2)  
  <sub>lines 247–251 · C665 · defined on the page: table markup</sub>
- Image description: Nine Points: a sheet of squared paper on a table, tilted in space, with nine numbered… (figures: 1, 3, 60, 84, 49, 21, 4)  
  <sub>line 251 · C666 · read off the screenshot: `docs/media/nine-points-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 255–257 · C588 · defined on the page: table markup</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figure: 8)  
  <sub>line 258 · C574 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- Image description: Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet… (figures: 8, 0.50)  
  <sub>line 258 · C575 · read off the screenshot: `docs/media/bone-script-light.webp`</sub>
- \ (figure: 2)  
  <sub>lines 262–264 · C626 · defined on the page: table markup</sub>
- Image description: Sonic Orbit singing: the word LIGHT stands in relief on the inside of a ring of staff… (figure: 60)  
  <sub>line 265 · C627 · read off the screenshot: `docs/media/sonic-word-light.webp`</sub>
- Image description: Glyph Suite, Marbles: a box filled evenly with some twelve hundred dark marbles, at step…  
  <sub>line 277 · C667 · read off the screenshot: `docs/media/marbles-page-light.webp`</sub>
- Glyph Suite, Marbles. A gas that will be the word ORDER in 3,272 steps, by the laws of…  
  <sub>line 278 · C668 · defined on the page: defined in the engine or lab that the line names</sub>
- Image description: Flicker Field, Life: five heaps of small black and grey cubes, tilted in space, that…  
  <sub>line 284 · C669 · read off the screenshot: `docs/media/life-page-light.webp`</sub>
- Image description: Sense Grid: two grids of 20 × 14 cells with identical colours and the same digest… (figure: 0)  
  <sub>line 289 · C670 · read off the screenshot: `docs/media/sense-grid-light.webp`</sub>
- Image description: The corner readouts say Flow / The word and 60 FPS  
  <sub>line 296 · C344 · read off the screenshot: `docs/media/holo-cascade-*.webp` corner readouts</sub>
- Image description: The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.  
  <sub>line 301 · C345 · read off the screenshot: `docs/media/flicker-field-*.webp` corner readouts</sub>
- Flicker Field, Chemistry. The reaction steps an RG32F ping-pong pair with a 9-point…  
  <sub>line 302 · C351 · recomputed from the repository: reaction/scene.ts RG32F target; the 9-point stencil in its shader</sub>
- Image description: Sonic Orbit while playing: a tilted ring of instanced particles, brightest along its… (figures: 4, 10, 60)  
  <sub>line 308 · C671 · read off the screenshot: `docs/media/sonic-orbit-light.webp`</sub>
- Image description: The readouts say Skin / Strike it and 58 FPS.  
  <sub>line 313 · C347 · read off the screenshot: `docs/media/glyph-suite-*.webp` corner readouts</sub>
- Image description: Sense Grid, Every order: a disc of 130,169 dots, one for each state that three writes on…  
  <sub>line 320 · C532 · recomputed from the repository: check.test.ts: the states of the first question</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 1, 1.38, 13)  
  <sub>line 325 · C672 · read off the screenshot: `docs/media/quantum-docs-light.webp`</sub>
- Image description: Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by… (figures: 12.8, 18.3, 2.7, 20, 26.7)  
  <sub>line 325 · C179 · read off the screenshot: `docs/media/quantum-docs-*.webp`</sub>
- Quantum Docs. The answer was moved from 1.12 s to 819 ms, and the five inputs shared the…  
  <sub>line 326 · C494 · read off the screenshot: `docs/media/quantum-docs-*.webp` and grid-overlay-\*.webp</sub>
- Image description: The home page: the statement 'Digital matter, engineered.' set large on the 12-column…  
  <sub>line 332 · C349 · read off the screenshot: `docs/media/home-*.webp`; tokens.css --columns</sub>
- Image description: The labs index: the heading 'Living web experiments.' over a lead that begins 'Say what… (figures: 0, 13)  
  <sub>line 337 · C673 · read off the screenshot: `docs/media/labs-light.webp`</sub>
- Image description: a caption reading 12 col, 24px gutter, 51px margin, press G to hide.  
  <sub>line 389 · C350 · read off the screenshot: `docs/media/grid-overlay-*.webp` caption</sub>
- Image description: Sense Grid Sense Grid, light theme: two grids of 20 × 14 cells with identical colours… (figure: 0)  
  <sub>line 439 · C674 · read off the screenshot: `docs/media/sense-grid-light.webp`</sub>
- Captured from npm run preview with the system colour scheme emulated: desktop at 1,280 ×… (figures: 900, 1,280, 1,200, 2, 1,400, 1,680)  
  <sub>line 454 · C675 · defined on the page: defined in the engine or lab that the line names</sub>

## Quick start

- The configuration file is TypeScript (`svelte.config.ts`), and Node strips its types… (figures: 23.6, 22, 22.18, 23.0, 23.5)  
  <sub>line 465 · C020 · published source: Node.js 23.6.0 release notes (unflagged) and 22.18.0 release notes (backported); 23.0–23.5 shipped it behind --experimental-strip-types</sub>
- Use Node 22.18 or later on the 22 line, or 23.6 or later; check with `node --version`.  
  <sub>line 465 · C019 · published source: Node.js 23.6.0 and 22.18.0 release notes: type stripping without a flag; `svelte.config.ts` is TypeScript</sub>
- Open <http://localhost:5173> and press ⌘ + K (or Ctrl + K ) to jump to a page, project or…  
  <sub>line 474 · C247 · published source: Vite documentation: server.port defaults to 5173 (vite.config.ts sets no port)</sub>

## Installation

- Node.js · 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in Quick start  
  <sub>line 484 · C021 · published source: Node.js 22.18.0 and 23.6.0 release notes (as C019, C020); .github/workflows/ci.yml node-version for the 22</sub>
- npm run test:e2e # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 500 · C024 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>
- npm run preview # <http://localhost:4173>  
  <sub>line 511 · C248 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>

## Usage

- G · Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin  
  <sub>line 527 · C025 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- ← → ↑ ↓ PgUp PgDn Home End · Step a focused Quantum Docs number, or an answer, ( PgUp… (figure: 10)  
  <sub>line 531 · C676 · defined on the page: defined in the engine or lab that the line names</sub>
- Both also take the arrow keys, 4 mm a step or 16 mm with Shift .  
  <sub>line 540 · C576 · defined on the page: BoneScript.svelte: the arrow keys</sub>
- In Marbles, drag the step from −4,000 to 4,000 to see a gas become the word and fly…  
  <sub>line 541 · C677 · defined on the page: defined in the engine or lab that the line names</sub>
- The link `/labs/relay#word=2026` holds a word.  
  <sub>line 550 · C678 · defined on the page: defined in the engine or lab that the line names</sub>
- The link `/labs/pieces#word=2026` holds a word.  
  <sub>line 551 · C679 · defined on the page: defined in the engine or lab that the line names</sub>
- In those ten labs the controls sit in the Parameters panel next to the stage, or under… (figures: 64, 1,024)  
  <sub>line 553 · C378 · recomputed from the repository: Instrument.svelte @media (max-width: 63.99rem): one column; 64 rem at the 16 px root</sub>

## Architecture

- Its `load` awaits the lab's own chunk, so the prerendered HTML already holds the whole… (figures: 2027-01-02, 1,280, 900, 1,920, 1,080, 390, 844)  
  <sub>line 670 · C680 · measured (see the methods): counted from the source</sub>
- Diagram description: The prerendered page paints first, with the whole instrument in it… (figure: 17.0)  
  <sub>line 685 · C1175 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- import() its own chunk, 17.0 kB gzip  
  <sub>line 695 · C1174 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>

## Deep dives

- Nine Points · a pen that goes through these nine points · all 1,442 families of machines…  
  <sub>line 734 · C681 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- Sonic Orbit, A word · a sound that looks like this word · its 24,576 samples · the same…  
  <sub>line 740 · C628 · defined on the page: picture.ts: LENGTH</sub>
- Glyph Suite, Marbles · marbles that end up as this word · a gas, 4,000 steps earlier ·…  
  <sub>line 742 · C682 · measured (see the methods): counted from the source</sub>
- core surface, colour, random, workers · 651 · 0 · 22  
  <sub>line 766 · C683 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- gl shared by the GPU labs · 887 · 3 · 5  
  <sub>line 767 · C684 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- optics Caustic Lens, the glass · 1,467 · 6 · 9  
  <sub>line 768 · C685 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- shadow Caustic Lens, the solid · 1,723 · 5 · 15  
  <sub>line 769 · C686 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- hologram Caustic Lens, the hologram · 1,706 · 8 · 18  
  <sub>line 770 · C687 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- soft Hang True · 3,218 · 7 · 42  
  <sub>line 771 · C688 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- fold One Cut · 4,761 · 10 · 125  
  <sub>line 772 · C689 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- linkage Nine Points · 3,087 · 4 · 39  
  <sub>line 773 · C690 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- ground planes, outlines, meshes and logic, under six of the labs · 2,052 · 0 · 38  
  <sub>line 774 · C691 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- bone Bone Script, the plate · 1,865 · 1 · 18  
  <sub>line 775 · C692 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- writer Bone Script, the machine · 1,665 · 0 · 18  
  <sub>line 776 · C693 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- fluid Holo Cascade · 2,439 · 32 · 7  
  <sub>line 777 · C694 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- tissue Flicker Field, the cells · 1,577 · 12 · 11  
  <sub>line 778 · C695 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- life Flicker Field, the past · 1,205 · 2 · 13  
  <sub>line 779 · C696 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- reaction Flicker Field, the chemistry · 293 · 3 · —  
  <sub>line 780 · C697 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- audio Sonic Orbit · 1,730 · 3 · 26  
  <sub>line 781 · C698 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- glyph Glyph Suite, drums and particles · 2,636 · 2 · 36  
  <sub>line 782 · C699 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- gas Glyph Suite, the marbles · 825 · 4 · 12  
  <sub>line 783 · C700 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- commission Pieces, one question for all and the stages · 1,620 · 0 · 44  
  <sub>line 784 · C701 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- works Pieces, the file that holds its cause · 397 · 0 · 12  
  <sub>line 785 · C702 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- relay Relay · 1,019 · 0 · 26  
  <sub>line 786 · C703 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- crdt Sense Grid · 1,030 · 4 · 45  
  <sub>line 787 · C704 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- calc Quantum Docs · 1,688 · 0 · 59  
  <sub>line 788 · C705 · measured (see the methods): the colophon's count (`src/routes/colophon/+page.server.ts`); npx vitest run</sub>
- ¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's… (figures: 34,354, 6, 4, 9, 3, 218, 481)  
  <sub>line 790 · C706 · measured (see the methods): counted from the source</sub>

### Surface

- The longest time step · 1/20 s  
  <sub>line 826 · C1097 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- The first step after a sleep · 1/60 s  
  <sub>line 827 · C1098 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- How often the frame rate is sampled · every 500 ms  
  <sub>line 828 · C1099 · recomputed from the repository: surface.ts</sub>
- Limits. Below 20 fps, simulated time falls behind the clock, because each step is clamped.  
  <sub>line 830; [surface.md](deep/surface.md), line 61 · C403 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20</sub>

### GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 868; [gl-toolkit.md](deep/gl-toolkit.md), line 35 · C042 · recomputed from the repository: gl/index.ts texel</sub>
- The whole toolkit · 460 lines  
  <sub>line 903 · C1100 · measured (see the methods): counted from the source</sub>

### Caustic Lens

- Image description: The same solid three times, each time turned by 60° on its table. It looks like a… (figure: 60)  
  <sub>line 923 · C1101 · read off the screenshot: `docs/media/shadow-turns-light.webp`</sub>
- One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word. (figures: 0, 60, 120)  
  <sub>line 925 · C1102 · defined on the page: `src/lib/engine/shadow`</sub>
- The shadows of a solid, three words · 98.5–99.9% of the letters dark  
  <sub>line 958 · C1103 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- The light of a glass, sixteen words · correlation 0.989–0.996  
  <sub>line 959 · C1104 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- Nine words in one hologram · 5.5–9.4 times as bright as the card beside them, on average  
  <sub>line 960 · C1105 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- To find them, on an Apple M4 · solid 3.6–5.0 s, hologram 1.5–2.1 s (figures: 3.6, 5.0)  
  <sub>line 961 · C1106 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- To find them, on an Apple M4 · solid 3.6–5.0 s, hologram 1.5–2.1 s (figures: 1.5, 2.1)  
  <sub>line 961 · C1107 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Something dark is always left beside the letters of a shadow, and the depth of a… (figure: 5)  
  <sub>line 963 · C1108 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>

### Hang True

- The mould of an L, 150 mm high, in gel of 28 kPa · 123 mm wrong  
  <sub>line 1012 · C1109 · defined on the page: `src/lib/engine/soft`</sub>
- What was cast hangs as the letter · all 79 pieces, to 7 × 10⁻¹² mm  
  <sub>line 1013 · C1110 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- The moulds of JELLY, on an Apple M4 · 3.9 s  
  <sub>line 1014 · C1111 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>

### One Cut

- Common nouns that fold, of 50 in English and 50 in Korean · all 50, and 47  
  <sub>line 1059 · C1112 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- Outlines drawn by lot, with 5 to 12 corners · 172 by the skeleton alone, and all 200…  
  <sub>line 1060 · C1113 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- Layers that the knife meets, for 36 words · 38 to 281  
  <sub>line 1061 · C1114 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- From the word to the first frame, on an Apple M4 · 1.9 s in the median  
  <sub>line 1062 · C1115 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>

### Nine Points

- Put nine points on a sheet of paper, and the page finds the machines of four bars whose… (figure: 1,442)  
  <sub>line 1072 · C1116 · defined on the page: `src/lib/engine/linkage`</sub>
- One machine made up · Led round in circles 1 → 2 → 4 → … → 1,442 (figures: 1, 2, 4, 1,442)  
  <sub>line 1085 · C1117 · defined on the page: `src/lib/engine/linkage`</sub>
- 1,442 paths from there to here · Is one missing? lead it once more (figure: 1,442)  
  <sub>line 1089 · C1118 · defined on the page: `src/lib/engine/linkage`</sub>
- Families of machines, counted from nothing · 1,442 after 14 rounds  
  <sub>line 1112 · C1119 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Sets of nine points by lot · all 1,442 arrive, for all 40  
  <sub>line 1113 · C1120 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Machines made up by lot, and looked for · all 40 are among those found  
  <sub>line 1114 · C1121 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- From letting a point go to all machines, on an Apple M4 · 1.1–2.7 s  
  <sub>line 1115 · C1122 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Points that lie in some special way, as on a line or a grid, have fewer answers. That… (figure: 1,442)  
  <sub>line 1117 · C1123 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>

### Bone Script

- Diagram description: The wish is a word, a weight, where it is held and how far it may… (figure: 45)  
  <sub>line 1136; [bone-script.md](deep/bone-script.md), line 16 · C561 · defined on the page: design.ts: FIRST</sub>
- trade -- "45 rounds" --> solve  
  <sub>line 1141; [bone-script.md](deep/bone-script.md), line 21 · C562 · defined on the page: design.ts: FIRST</sub>
- The plate, against the floor · 1.56 to 2.84 times, and 1.8 in the median  
  <sub>line 1162 · C1124 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- The same outline on a finer grid · at most 2.0% apart, in all sixteen  
  <sub>line 1163; [bone-script.md](deep/bone-script.md), line 91 · C571 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- To grow a plate, on an Apple M4 · a median of 7.9 s  
  <sub>line 1164 · C1125 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- What the cams write, against the word · off by 0.007–0.060 mm  
  <sub>line 1165 · C1126 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>

### Holo Cascade

- The lab makes 60 before the ink moves, and 40 more while it plays…  
  <sub>line 1180; [holo-cascade.md](deep/holo-cascade.md), line 10 · C046 · recomputed from the repository: fluid/writing.ts READY; fluid/spectral.ts attempts</sub>
- ① Forwards · 36 steps (figure: 36)  
  <sub>line 1188 · C1127 · defined on the page: `src/lib/engine/fluid`</sub>
- Add the forces f, two per mode · Project ∇·u = 0 · Carry velocity and ink  
  <sub>line 1190; [holo-cascade.md](deep/holo-cascade.md), line 20 · C418 · defined on the page: the incompressibility condition</sub>
- L -- "after 60" --> play[("the ink plays")]:::ink  
  <sub>line 1204; [holo-cascade.md](deep/holo-cascade.md), line 34 · C420 · recomputed from the repository: fluid/writing.ts READY</sub>
- A flow here is steered by 262,656 force coefficients, and nudging them one at a time…  
  <sub>line 1214 · C1128 · defined on the page: `src/lib/engine/fluid`</sub>
- The adjoint, against central differences · within 1 part in 10⁶  
  <sub>line 1218 · C1129 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- Against searches without a slope, for the same cost · loss 11.0 times lower  
  <sub>line 1219 · C1130 · measured (see the methods): `node docs/tools/inverse-proof.mjs search`, Apple M4, 2026-12-29: loss 60.30 against 664.85 after 132 runs and 520.20 after 240</sub>
- Words that macOS Vision reads, of 22 · 18  
  <sub>line 1220 · C1131 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29: 8 of 10 and 10 of 12 read, mean correlation 0.962 and 0.960</sub>
- Until the ink begins to move, on an Apple M4 · a median of 2.4 s  
  <sub>line 1221 · C1132 · measured (see the methods): `node docs/tools/inverse-proof.mjs time`, Apple M4, 2026-12-29: load average 3, then 6–17 and 27–34</sub>
- The carry does not conserve ink, and the total drifts by up to 4.2% on the way.  
  <sub>line 1223 · C1133 · measured (see the methods): the ink channel of the solver's own frames, summed over the ten tuned words: +4.2% at most</sub>

### Flicker Field

- Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it. (figure: 3,864)  
  <sub>line 1231 · C1134 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- One cell a letter, and 96 steps later the word. The hole is cut at the fifth picture… (figure: 96)  
  <sub>line 1241 · C1135 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- pool of 32 dishes · 8 dishes 2 reseeded 4 of them cut (figures: 32, 8, 2, 4)  
  <sub>line 1251 · C1136 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- eight --> grow["48 steps of the rule… (figure: 48)  
  <sub>line 1252 · C1137 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- miss --> back["blame, carried back 48 steps… (figure: 48)  
  <sub>line 1254 · C1138 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- back --> sum["3,864 slopes summed over cells and steps… (figure: 3,864)  
  <sub>line 1255 · C1139 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- sum ==> rule["the rule 3,864 numbers… (figure: 3,864)  
  <sub>line 1256 · C1140 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The rule, for 40 signs · 3,864 numbers, 7.7 kB  
  <sub>line 1268 · C1141 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Words of those signs, off their drawing · 6.4–15.1% when grown, 9.2–15.6% once healed  
  <sub>line 1269 · C1142 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Until a word stands, on an Apple M4 · 2.0 s  
  <sub>line 1270 · C1143 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- A garden without a past · all 18,844 steps of the proof hold  
  <sub>line 1271 · C1144 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>

### Sonic Orbit

- A sound whose spectrogram is the word you type, found by the page and heard back from… (figure: 95)  
  <sub>line 1281; [sonic-orbit.md](deep/sonic-orbit.md), line 5 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- the word · drawing: 512 moments × 257 pitches  
  <sub>line 1291; [sonic-orbit.md](deep/sonic-orbit.md), line 17 · C629 · defined on the page: picture.ts: FRAMES, PITCHES</sub>
- 24,576 samples · their picture, phases included  
  <sub>line 1294; [sonic-orbit.md](deep/sonic-orbit.md), line 20 · C631 · defined on the page: picture.ts: LENGTH</sub>
- miss -- "up to 240 rounds" --> sound  
  <sub>line 1296; [sonic-orbit.md](deep/sonic-orbit.md), line 22 · C630 · defined on the page: find.ts: ROUNDS</sub>
- Image description: Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In… (figure: 22)  
  <sub>line 1311; [sonic-orbit.md](deep/sonic-orbit.md), line 37 · C632 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- The least that an endless sheet can miss, by the best lattice known · 37.1%  
  <sub>line 1317 · C1145 · defined on the page: find.test.ts</sub>
- Eight words found, off the drawing · every pitch 35.4–37.5%, one note 4.0–10.3%  
  <sub>line 1318 · C1146 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- To find a sound on every pitch, on an Apple M4 · 1.4–2.6 s  
  <sub>line 1319 · C1147 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- A stall that the score survives · up to 95 ms  
  <sub>line 1320 · C1148 · recomputed from the repository: audio/engine.ts: LOOKAHEAD 0.12 s minus TICK_MS 25</sub>

### Glyph Suite

- Skins, one per connected piece · Matrix, outline cut into the cells · Factorise A = LDLᵀ… (figure: 40)  
  <sub>line 1345 · C1149 · defined on the page: `src/lib/engine/glyph`</sub>
- Pitches, against a square and a disc · the lowest within 0.01%, the first 20 within 0.2%  
  <sub>line 1364; [glyph-suite.md](deep/glyph-suite.md), line 118 · C450 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.0082% and -0.0087%; worst of 20, 0.198% and 0.194%; order 2.00 and 1.99</sub>
- Letters bent into a chord, in 22 words · within 2 cents in 21 words, and one A at 15 (figure: 22)  
  <sub>line 1365 · C1150 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30</sub>
- Letters bent into a chord, in 22 words · within 2 cents in 21 words, and one A at 15 (figures: 2, 21, 15)  
  <sub>line 1365 · C1151 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: 1.9 cents at most in 21 words, 15 in GRAVITY</sub>
- To solve a word, on an Apple M4 · a median of 0.5 s  
  <sub>line 1366 · C1152 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 490 ms and 1,091 ms</sub>
- Marbles that come back, in each of eight words · all of 278–1,499  
  <sub>line 1367 · C1153 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>

### Sense Grid

- write(3,4) = blue, stamp w₁  
  <sub>line 1394; [sense-grid.md](deep/sense-grid.md), line 22 · C139 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- write(3,4) = red, stamp w₂ > w₁  
  <sub>line 1396; [sense-grid.md](deep/sense-grid.md), line 24 · C140 · defined on the page: illustrative write</sub>
- Every order, its first question, on an Apple M4 · 130,169 states and 548,640 moves in… (figure: 0.9)  
  <sub>line 1411 · C1154 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Without clocks that learn from messages · wrong after 3 moves, in 18 of 402 states  
  <sub>line 1412 · C1155 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Without names that settle a tie · wrong after 4 moves, in 28 of 2,672 states (figure: 4)  
  <sub>line 1413 · C1156 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Without names that settle a tie · wrong after 4 moves, in 28 of 2,672 states (figures: 28, 2,672)  
  <sub>line 1413 · C1157 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>

### Quantum Docs

- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node (figure: 0.4)  
  <sub>line 1435 · C1158 · measured (see the methods): counted from the source</sub>
- The tape, against the sheet · the same for 2,000 random formulas  
  <sub>line 1457 · C1159 · measured (see the methods): counted from the source</sub>
- Values and slopes outside their range · none, for 3,000 more  
  <sub>line 1458 · C1160 · measured (see the methods): counted from the source</sub>
- A question about lcp, on an Apple M4 · under 1 ms  
  <sub>line 1459 · C1161 · measured (see the methods): timed by hand with Vitest: three runs, 2026-12-30</sub>
- With answers to keep · about 50 ms for one, about 300 ms for five  
  <sub>line 1460 · C1162 · measured (see the methods): timed by hand with Vitest: three runs, 2026-12-30</sub>
- In full. How Quantum Docs works: the parser, the three readings of the tape, words as… (figure: 13)  
  <sub>line 1464 · C1163 · measured (see the methods): counted from the source</sub>

### Relay

- Image description: Six engines in two columns, each with two pictures: what it found, in blue, and what… (figures: 88, 99)  
  <sub>line 1478 · C1164 · read off the screenshot: `docs/media/relay-light.webp`</sub>
- A --> r["The reader knows 67 signs, and not the word… (figure: 67)  
  <sub>line 1501 · C1165 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- In a row there is no place for that: what an engine gets is a sheet of greys, and what… (figure: 67)  
  <sub>line 1510 · C1166 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- How like its picture is to the one it got · Life 86–92%, Light 98–100%  
  <sub>line 1515 · C1167 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- A lap of six engines, on an Apple M4 · 6.6–10.5 s  
  <sub>line 1516 · C1168 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>

### Pieces

- The file of a solid, against the best other program · 61% of its bytes  
  <sub>line 1566 · C1169 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- The file of a sound, against the best other program · 90% of its bytes  
  <sub>line 1567 · C1170 · defined on the page: `src/lib/engine/commission`</sub>
- How like the wish a glass is, by the engine · 99%, and 42% after trial and error  
  <sub>line 1568 · C1171 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- A pane that is still read · 10 µm off at every point  
  <sub>line 1569 · C1172 · defined on the page: `src/lib/engine/commission`</sub>

## Data model and formats

- Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute.  
  <sub>line 1668 · C182 · recomputed from the repository: `src/lib/server/content.ts`: Math.max(1, Math.round(words / WORDS_PER_MINUTE))</sub>
- date: "2026-01-31"  
  <sub>line 1673 · C183 · defined on the page: an example front matter</sub>
- Search index. `/search.json` is prerendered and fetched on the first ⌘ + K . It holds 21… (figures: 9, 3)  
  <sub>line 1682 · C707 · measured (see the methods): counted from the source</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 1704 · C186 · recomputed from the repository: same as C151</sub>

## Reference

### Scripts

- `dev` · `vite dev`, at <http://localhost:5173>  
  <sub>line 1718 · C249 · published source: Vite documentation: server.port defaults to 5173</sub>
- `preview` · `vite preview`, at <http://localhost:4173>  
  <sub>line 1720 · C250 · published source: Vite documentation: preview.port defaults to 4173</sub>
- `test:e2e` · `playwright test`: builds and serves on :4173 (locally it reuses a server…  
  <sub>line 1727 · C023 · recomputed from the repository: `playwright.config.ts` webServer port and reuseExistingServer: !process.env.CI</sub>

## Performance

- The home page carries no lab engine, and opening a lab adds 24.8–82.5 kB gzip.  
  <sub>line 1773 · C1173 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bytes were measured on 2026-12-31 from `npm run build` and `npm run preview` with…  
  <sub>line 1778 · C215 · defined on the page: date of the bundle measurement</sub>
- It opens the home page and each lab, records every script each one requests and gzips… (figure: 9)  
  <sub>line 1778 · C216 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- Engine markers (`#version 300 es`, `new AudioContext`, …) on `/` · none  
  <sub>line 1784 · C217 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed · < 200 KiB (204,800 characters)  
  <sub>line 1785 · C218 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- Height each lab page gains when its engine starts · 0 px  
  <sub>line 1787 · C415 · recomputed from the repository: `tests/performance.test.ts`: prerendered height equals the running height on each lab route</sub>
- Largest Contentful Paint on `/` · < 2,500 ms  
  <sub>line 1788 · C219 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- Cumulative Layout Shift on `/` · < 0.1  
  <sub>line 1789 · C220 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 35 JavaScript files: 169 kB uncompressed (165 KiB), 71.1 kB gzip.  
  <sub>line 1793 · C1176 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Diagram description: Beyond the 71.1 kB gzip of the home page: One Cut 82.5 kB, Pieces… (figures: 76.7, 65.0, 63.3, 56.9, 55.8, 48.7, 41.6, 32.8, 27.8, 27.0, 25.8, 24.8)  
  <sub>line 1811 · C1177 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis kB, 0 to 85  
  <sub>line 1814 · C708 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- bars: 82.5, 76.7, 65.0, 63.3, 56.9, 55.8, 48.7, 41.6, 32.8, 27.8, 27.0, 25.8, 24.8  
  <sub>line 1815 · C1178 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: One Cut 82.5… (figures: 76.7, 65.0, 63.3, 56.9, 55.8, 48.7, 41.6, 32.8, 27.8, 27.0, 25.8, 24.8)  
  <sub>line 1825 · C1179 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite's Drum mode adds 20.7 kB more when you open it.  
  <sub>line 1830 · C709 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- The per-lab figures overlap, because forty-one chunks, 53.2 kB gzip together, are shared…  
  <sub>line 1830 · C1180 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- The flow diagram splits all 650.3 kB of client JavaScript so that every byte is counted…  
  <sub>line 1830 · C1181 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Image description: Sankey diagram of 650.3 kB of client JavaScript, gzip: 71.1 kB for the home page and… (figures: 34.0, 545.3, 53.2)  
  <sub>line 1834 · C1182 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Home page and runtime · 71.1  
  <sub>line 1846 · C1183 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Other pages · 34.0  
  <sub>line 1847 · C1184 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Lab chunks · 545.3  
  <sub>line 1848 · C1185 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Pieces · 75.4  
  <sub>line 1849 · C1186 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- One Cut · 59.7  
  <sub>line 1850 · C1187 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- shared by two or more labs · 53.2  
  <sub>line 1851 · C1188 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Caustic Lens · 45.0  
  <sub>line 1852 · C1189 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Bone Script · 44.1  
  <sub>line 1853 · C1190 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Hang True · 43.8  
  <sub>line 1854 · C1191 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Glyph Suite, Drum included · 38.5  
  <sub>line 1855 · C1192 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Nine Points · 35.8  
  <sub>line 1856 · C1193 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Flicker Field · 33.5  
  <sub>line 1857 · C1194 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Relay · 32.7  
  <sub>line 1858 · C1195 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Quantum Docs · 28.9  
  <sub>line 1859 · C1196 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sonic Orbit · 19.6  
  <sub>line 1860 · C1197 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Sense Grid · 18.1  
  <sub>line 1861 · C1198 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- Holo Cascade · 17.0  
  <sub>line 1862 · C1199 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 52489190431)  
  <sub>line 1873 · C238 · read from the GitHub API: gh run list</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figures: 2026-12-29, 14 min 51 s)  
  <sub>line 1873 · C239 · read from the GitHub API: gh run view 52489190431 createdAt/updatedAt</sub>
- CI. Run 52489190431 on `main` (2026-12-29) took 14 min 51 s, with 260 of the browser… (figure: 260)  
  <sub>line 1873 · C436 · measured (see the methods): the reporter's summary in that run's log: 246 passed, 14 skipped</sub>
- The suite has grown since: run 52909662421 (2026-12-31) spent 22.9 min on 370 of them… (figure: 418)  
  <sub>line 1873 · C710 · read from the GitHub API: the GitHub API: gh run view 52909662421; npx playwright test --list</sub>
- Diagram description: Checkout and setup-node take 2 s from 2 s, npm ci 3 s from 4 s, check 6 s from 7 s, lint… (figures: 7, 13, 2, 20, 22, 842, 44)  
  <sub>line 1884 · C244 · read from the GitHub API: `gh run view 52489190431 --json jobs`, the same steps</sub>
- Chart title: CI job "verify", run 52489190431 (time from job start)  
  <sub>line 1885 · C240 · read from the GitHub API: gh run view</sub>
- checkout + setup-node (00:00:02, 2s) · npm ci (00:00:04, 3s)  
  <sub>lines 1890–1891 · C241 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check (00:00:07, 6s) · lint (00:00:13, 7s)  
  <sub>lines 1893–1894 · C242 · read from the GitHub API: gh run view steps</sub>
- unit tests (00:00:20, 2s) · playwright install (00:00:22, 22s) · browser suite · build +… (figures: 00:00:44, 842)  
  <sub>lines 1896–1898 · C243 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 22 s into the job, before the browser is installed.  
  <sub>line 1901 · C245 · read from the GitHub API: `gh run view 52489190431 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 1911 · C246 · published source: Vite documentation: preview.port defaults to 4173 (vite.config.ts sets no port)</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 1912 · C252 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 52489190431 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 1916 · C251 · read from the GitHub API: the CI run in 11 (gh run list) and the repository owner (git remote)</sub>

## Quality and correctness

- 656 unit tests check the maths beside the source, and 580 browser tests check the built…  
  <sub>line 1927 · C711 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- ② Vitest · 656 tests every engine against known answers, a second method or finite…  
  <sub>line 1939 · C712 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- ④ Playwright · 580 tests axe on 24 routes; every lab by pointer, keys and touch; budgets…  
  <sub>line 1941 · C713 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7. (figure: 2027-01-02)  
  <sub>line 1948 · C259 · recomputed from the repository: `playwright.config.ts` projects</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7. A full local run on… (figures: 2027-01-02, 556, 24)  
  <sub>line 1948 · C714 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `a11y.test.ts` · 96  
  <sub>line 1952 · C715 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `smoke.test.ts` · 52  
  <sub>line 1953 · C716 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `interactions.test.ts` · 28  
  <sub>line 1954 · C717 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `labs.test.ts` · 62  
  <sub>line 1955 · C718 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `word.test.ts` · 24  
  <sub>line 1956 · C719 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `relay.test.ts` · 14  
  <sub>line 1957 · C720 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `lens.test.ts` · 10  
  <sub>line 1958 · C486 · recomputed from the repository: `npx playwright test --list`</sub>
- `shadow.test.ts` · 10  
  <sub>line 1959 · C721 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `hologram.test.ts` · 18  
  <sub>line 1960 · C722 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `hang.test.ts` · 20  
  <sub>line 1961 · C723 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `fold.test.ts` · 18  
  <sub>line 1962 · C724 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `points.test.ts` · 40  
  <sub>line 1963 · C725 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `bone.test.ts` · 8  
  <sub>line 1964 · C593 · recomputed from the repository: `npx playwright test --list`</sub>
- `machine.test.ts` · 12  
  <sub>line 1965 · C726 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `writing.test.ts` · 22  
  <sub>line 1966 · C431 · recomputed from the repository: npx playwright test --list</sub>
- `cells.test.ts` · 12  
  <sub>line 1967 · C727 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `life.test.ts` · 14  
  <sub>line 1968 · C728 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `sonic.test.ts` · 8  
  <sub>line 1969 · C729 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `drum.test.ts` · 20  
  <sub>line 1970 · C730 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `marbles.test.ts` · 12  
  <sub>line 1971 · C731 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `orders.test.ts` · 18  
  <sub>line 1972 · C732 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `document.test.ts` · 20  
  <sub>line 1973 · C733 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- `performance.test.ts` · 8  
  <sub>line 1974 · C266 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` · 8  
  <sub>line 1975 · C267 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` · 4  
  <sub>line 1976 · C268 · recomputed from the repository: npx playwright test --list</sub>
- `pieces.test.ts` · 22  
  <sub>line 1977 · C734 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- All, on both devices · 580  
  <sub>line 1978 · C735 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Smoke. In `smoke.test.ts`, each of the 24 routes in `routes.ts` returns 200, has exactly…  
  <sub>line 1982 · C736 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Unknown routes return the 404 page.  
  <sub>line 1982 · C271 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## Accessibility

- The browser suite also runs axe on 24 routes in both themes, and under reduced motion…  
  <sub>line 2014 · C737 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Automated. `a11y.test.ts` runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`… (figures: 24, 96)  
  <sub>line 2018 · C738 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- Flicker Field shows its cells only when they have grown or healed, and once for every 40…  
  <sub>line 2023 · C739 · measured (see the methods): npx vitest run; npx playwright test --list, and a full run on 2026-12-31</sub>
- A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light… (figure: 4.5:1)  
  <sub>line 2024 · C356 · recomputed from the repository: color.test.ts: contrast('#2450e6', '#ffffff') &gt; 4.5</sub>
- Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 2024 · C279 · published source: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` · `#0b0b0c` `#f3f3f4` · 19.7 / 17.7  
  <sub>line 2028 · C274 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` · `#4b4c52` `#a6a7ad` · 8.6 / 8.2  
  <sub>line 2029 · C275 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` · `#6e6f76` `#86878e` · 5.0 / 5.5  
  <sub>line 2030 · C276 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` · `#2450e6` `#7b96ff` · 6.2 / 7.2  
  <sub>line 2031 · C277 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` · `#8b8c93` `#6a6b72` · 3.3 / 3.7, controls only  
  <sub>line 2032 · C278 · recomputed from the repository: tokens.css</sub>

## Design decisions

- The client ships no npm runtime dependencies, and fonts are self-hosted (ADR 0001). Why:…  
  <sub>line 2040 · C280 · defined on the page: `docs/adr/0001-*.md`</sub>
- Every live canvas goes through `createSurface`, and Glyph Suite's particle worker…  
  <sub>line 2041 · C281 · defined on the page: `docs/adr/0002-*.md`</sub>
- `registry.ts` maps each slug to a dynamic `import()` (ADR 0003). Why: opening one lab…  
  <sub>line 2042 · C282 · defined on the page: `docs/adr/0003-*.md`</sub>
- Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks…  
  <sub>line 2043 · C283 · defined on the page: `docs/adr/0004-*.md`</sub>
- Vitest sits beside pure modules, and Playwright runs against the production build (ADR…  
  <sub>line 2044 · C284 · defined on the page: `docs/adr/0005-*.md`</sub>
- Held by: inspection of the 27 unit-test files, each beside its module.  
  <sub>line 2044 · C740 · measured (see the methods): git ls-files '`src/**/*.test.ts`'</sub>
- Diagram description: ADR 0001, no runtime dependencies, is satisfied by the colophon's… (figure: 18)  
  <sub>line 2057 · C272 · defined on the page: `docs/adr/0001`…0005</sub>
- type: "27 unit-test files, each beside its module"  
  <sub>line 2117 · C741 · measured (see the methods): git ls-files '`src/**/*.test.ts`'</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 12)  
  <sub>line 2151 · C285 · recomputed from the repository: tokens.css --columns</sub>
- The design system follows the same economy: one neutral ramp, one accent, one sans… (figure: 2)  
  <sub>line 2151 · C742 · measured (see the methods): git ls-files '`src/**/*.test.ts`'</sub>

## Lineage

- 1816 · Brewster, colours from a pull · two speeds of light in a gel under tension, seen…  
  <sub>line 2161 · C743 · published source: the reference</sub>
- 1875 · Roberts, three machines for one path · why every answer stands for three…  
  <sub>line 2162 · C744 · published source: the reference</sub>
- 1876 · Loschmidt, against Boltzmann · the question that Marbles answers (Glyph Suite)  
  <sub>line 2163 · C745 · published source: the reference</sub>
- 1891 · Hilbert, space-filling curve · pairing old and new particles by curve rank (Glyph…  
  <sub>line 2164 · C286 · published source: footnote `[^hilbert]`</sub>
- 1904 · Michell, the limits of economy · a frame that no other can beat, and a bound that…  
  <sub>line 2165 · C577 · published source: the reference</sub>
- 1908 · Hadamard, how a pitch depends on the outline · the slope that bends a letter into…  
  <sub>line 2166 · C527 · published source: the reference</sub>
- 1923 · Alt, a machine for nine points · the question of this lab, and why it ends at…  
  <sub>line 2167 · C746 · published source: the reference</sub>
- 1934 · Delaunay, the empty sphere · triangles of which none lies in another's circle…  
  <sub>line 2168 · C747 · published source: the reference</sub>
- 1944 · Levenberg, least squares with a brake · the way from a machine close by to one…  
  <sub>line 2169 · C748 · published source: the reference</sub>
- 1946 · Gabor, a sound in time and pitch at once · the picture that a word is drawn in…  
  <sub>line 2170 · C611 · published source: the reference</sub>
- 1948 · Rivlin, large deformations · the energy of a net of long molecules, drawn to…  
  <sub>line 2171 · C749 · published source: the reference</sub>
- 1948 · Gabor, pictures held in waves · a flat thing that keeps a whole picture, and…  
  <sub>line 2172 · C750 · published source: the reference</sub>
- 1950 · Lanczos, eigenvalues by iteration · finding the lowest modes of a letter, run on…  
  <sub>line 2173 · C461 · published source: Crossref, doi:10.6028/jres.045.026</sub>
- 1952 · Curtiss & Hirschfelder, stiff equations · steps in time that are never wild…  
  <sub>line 2174 · C751 · published source: the reference</sub>
- 1957 · Abrikosov, whirls in superconductors · why holes stand on a lattice, and what…  
  <sub>line 2175 · C612 · published source: the reference</sub>
- 1957 · Bellman, dynamic programming · reading a row of signs when nobody says where one…  
  <sub>line 2176 · C752 · published source: the reference</sub>
- 1960 · Kwan, the postman's round · writing a letter in one go, with little of it twice…  
  <sub>line 2177 · C753 · published source: the reference</sub>
- 1962 · Kahn, topological sort · recomputing only the affected cells, in order (Quantum…  
  <sub>line 2178 · C287 · published source: footnote `[^kahn]`</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 1964)  
  <sub>line 2179 · C613 · published source: the reference</sub>
- 1964 · Kleiner, Roth & Autler, triangles beat squares · the 37.1% that a full sheet… (figure: 37.1)  
  <sub>line 2179 · C614 · defined on the page: find.test.ts</sub>
- 1965 · Malitson, how slow light is in silica · how much earlier a deeper square lets…  
  <sub>line 2180 · C754 · published source: the reference</sub>
- 1966 · Stockham, a transform that sorts itself · Fourier's transform in passes that a…  
  <sub>line 2181 · C755 · published source: the reference</sub>
- 1966 · Kac, the shape of a drum · the question the Twins answer (Glyph Suite)  
  <sub>line 2182 · C462 · published source: Crossref, doi:10.2307/2313748</sub>
- 1966 · Moore, interval analysis · bounds that hold for every choice of inputs, so an…  
  <sub>line 2183 · C505 · published source: the reference</sub>
- 1969 · Cuthill & McKee, bandwidth reduction · numbering a letter's grid points from one…  
  <sub>line 2184 · C463 · published source: Crossref, doi:10.1145/800195.805928</sub>
- 1972 · Gerchberg & Saxton, phase by going to and fro · the plain way that the search for…  
  <sub>line 2185 · C756 · published source: the reference</sub>
- 1972 · Tarjan, strongly connected components · reporting the cells in a cycle (Quantum…  
  <sub>line 2186 · C288 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt, top-down operator precedence · the formula parser and its binding powers…  
  <sub>line 2187 · C289 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning, FM synthesis · the bell voice, two-operator FM; the code does not cite…  
  <sub>line 2188 · C290 · published source: footnote `[^chowning]`</sub>
- 1974 · Nagtegaal, Parks & Rice, volume by the piece · gel that keeps its volume and can…  
  <sub>line 2189 · C757 · published source: the reference</sub>
- 1976 · Linnainmaa, reverse accumulation · every slope of an answer from one sweep back…  
  <sub>line 2190 · C506 · published source: the reference</sub>
- 1979 · Rissanen & Langdon, arithmetic coding · a bit that costs as much as it was…  
  <sub>line 2191 · C758 · published source: the reference</sub>
- 1979 · Otsu, where to cut a grey picture · how every engine in the relay looks at what…  
  <sub>line 2192 · C759 · published source: the reference</sub>
- 1981 · Bowyer and Watson, triangles point by point · adding a point to a mesh by opening…  
  <sub>line 2193 · C760 · published source: the reference</sub>
- 1983 · Gray & Scott, autocatalysis · the autocatalytic reaction terms; the diffusion…  
  <sub>line 2194 · C291 · published source: footnote `[^grayscott]`</sub>
- 1983 · Kirkpatrick, Gelatt & Vecchi, simulated annealing · moving letters until three…  
  <sub>line 2195 · C761 · published source: the reference</sub>
- 1983 · Duff & Reid, the multifrontal method · solving for a whole letter without ever…  
  <sub>line 2196 · C762 · published source: the reference</sub>
- 1984 · Griffin & Lim, sound from its spectrogram · the problem, solved here in another…  
  <sub>line 2197 · C615 · published source: the reference</sub>
- 1984 · Zhang & Suen, thinning · the line down the middle of every strut (Bone Script)  
  <sub>line 2198 · C578 · published source: the reference</sub>
- 1985 · Bobrow, Dubowsky & Gibson, the fastest way along a path · how much of its turn…  
  <sub>line 2199 · C763 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 1989)  
  <sub>line 2200 · C616 · published source: the reference</sub>
- 1989 · Liu & Nocedal, L-BFGS · the way down for 24,576 samples at once (Sonic Orbit) (figure: 24,576)  
  <sub>line 2200 · C617 · defined on the page: picture.ts: LENGTH</sub>
- 1989 · Bendsøe, material as a density · growing a shape cell by cell, with half a cell…  
  <sub>line 2201 · C579 · published source: the reference</sub>
- 1991 · Brenier, polar factorisation · the one map of light that never folds, as the…  
  <sub>line 2202 · C487 · published source: the reference</sub>
- 1992 · Spall, SPSA · the gradient-free search the adjoint is measured against (Holo…  
  <sub>line 2203 · C432 · published source: Crossref, doi:10.1109/9.119632</sub>
- 1992 · Gordon, Webb & Wolpert, isospectral drums · the two shapes behind the Twins…  
  <sub>line 2204 · C464 · published source: Crossref, doi:10.1090/S0273-0979-1992-00289-6</sub>
- 1992 · Wampler, Morgan & Sommese, all nine-point machines · the number 1,442, and…  
  <sub>line 2205 · C764 · published source: the reference</sub>
- 1992 · Zienkiewicz & Zhu, patch recovery · colours without a seam, from stresses that…  
  <sub>line 2206 · C765 · published source: the reference</sub>
- 1993 · Pearson, complex patterns · the (F, k) plane the presets sit in, and the lab's…  
  <sub>line 2207 · C292 · published source: footnote `[^pearson]`</sub>
- 1993 · Levesque & Verlet, motion that can be undone · a step in whole numbers that loses…  
  <sub>line 2208 · C766 · published source: the reference</sub>
- 1995 · Taubin, fair surfaces · smoothing that does not waste thin posts away (Caustic…  
  <sub>line 2209 · C767 · published source: the reference</sub>
- 1995 · Aichholzer et al., the straight skeleton · the lines along which two edges of a…  
  <sub>line 2210 · C768 · published source: the reference</sub>
- 1996 · Bern & Hayes, how hard flat folding is · why the order of the layers may take a…  
  <sub>line 2211 · C769 · published source: the reference</sub>
- 1996 · Marques-Silva & Sakallah, learning from dead ends · the solver that looks for a…  
  <sub>line 2212 · C770 · published source: the reference</sub>
- 1996 · Govindjee & Mihalic, inverse elastostatics · asking a body at rest how it was…  
  <sub>line 2213 · C771 · published source: the reference</sub>
- 1998 · Demaine, Demaine & Lubiw, fold and cut · the proof that one cut is always enough…  
  <sub>line 2214 · C772 · published source: the reference</sub>
- 1998 · Bern, Demaine, Eppstein & Hayes, folding by disks · the second way for an…  
  <sub>line 2215 · C773 · published source: the reference</sub>
- 1998 · Gibson, surface nets · a surface whose points never leave the cell they were born…  
  <sub>line 2216 · C774 · published source: the reference</sub>
- 1999 · Stam, Stable Fluids · the unconditionally stable fluid solver (Holo Cascade)  
  <sub>line 2217 · C293 · published source: footnote `[^stam]`</sub>
- 1999 · Yu, Manolios & Lamport, TLC · states met once, nearest first, so that a…  
  <sub>line 2218 · C546 · published source: the reference</sub>
- 2001 · Moskewicz et al., Chaff · asking first about what has just made trouble (Flicker…  
  <sub>line 2219 · C775 · published source: the reference</sub>
- 2001 · Fedkiw, Stam & Jensen, vorticity confinement · the force that restores small…  
  <sub>line 2220 · C294 · published source: footnote `[^fedkiw]`</sub>
- 2001 · Osher & Santosa, shaping drums by level sets · an outline that moves as the zero…  
  <sub>line 2221 · C528 · published source: the reference</sub>
- 2002 · Gibou et al., irregular domains · a symmetric Laplacian that knows where an…  
  <sub>line 2222 · C465 · published source: Crossref, doi:10.1006/jcph.2001.6977</sub>
- 2002 · Musuvathi et al., CMC · checking the code that runs, and no model of it (Sense…  
  <sub>line 2223 · C547 · published source: the reference</sub>
- 2003 · Bjorklund, even timing · the necklaces the closed-form rhythm reproduces (Sonic…  
  <sub>line 2224 · C295 · published source: footnote `[^bjorklund]`</sub>
- 2004 · McNamara et al., the adjoint method · finding a fluid's control forces with one…  
  <sub>line 2225 · C433 · published source: Crossref, doi:10.1145/1015706.1015744</sub>
- 2005 · Mahoney, mixing context models · learning, bit by bit, which counter to believe…  
  <sub>line 2226 · C776 · published source: the reference</sub>
- 2005 · Toussaint, Euclidean rhythms · the four voices' patterns (Sonic Orbit)  
  <sub>line 2227 · C296 · published source: footnote `[^toussaint]`</sub>
- 2007 · Sorkine & Alexa, as rigid as possible · paper that turns in stiff pieces and…  
  <sub>line 2228 · C777 · published source: the reference</sub>
- 2009 · Mitra & Pauly, Shadow Art · several pictures in one solid's shadows, and bending…  
  <sub>line 2229 · C778 · published source: the reference</sub>
- 2009 · Audemard & Simon, which lessons to keep · when the solver starts again, and what…  
  <sub>line 2230 · C779 · published source: the reference</sub>
- 2010 · Donzé & Maler, robust satisfaction · the margin that turns a test into a number…  
  <sub>line 2231 · C507 · published source: the reference</sub>
- 2011 · Shapiro et al., CRDTs · the LWW-Map as a join-semilattice (Sense Grid)  
  <sub>line 2232 · C297 · published source: footnote `[^shapiro]`</sub>
- 2011 · Wang, Lazarov & Sigmund, projection · the sharpening that leaves no strut too…  
  <sub>line 2233 · C580 · published source: the reference</sub>
- 2013 · Wilson, A Tale of Two Clocks · look-ahead scheduling on the audio clock (Sonic…  
  <sub>line 2234 · C298 · published source: footnote `[^wilson]`</sub>
- 2013–2016 · Sims, reaction–diffusion tutorial · the diffusion rates, time step, stencil…  
  <sub>line 2235 · C301 · published source: footnote `[^sims]`: the tutorial page's own copyright line</sub>
- 2014 · Kulkarni et al., hybrid logical clocks · wall time plus a counter, so stamps stay…  
  <sub>line 2236 · C299 · published source: footnote `[^kulkarni]`</sub>
- 2014 · Amir, Aage & Lazarov, multigrid for growing shapes · solving a plate of thin…  
  <sub>line 2237 · C581 · published source: the reference</sub>
- 2014 · Schwartzburg et al., caustic design · the idea of shaping a pane by optimal…  
  <sub>line 2238 · C488 · published source: the reference</sub>
- 2015 · Flandrin, zeros of a spectrogram · counting the holes, and knowing that there is…  
  <sub>line 2239 · C618 · published source: the reference</sub>
- 2015 · Kingma & Ba, Adam · how far to move each number of the rule after a lesson…  
  <sub>line 2240 · C780 · published source: the reference</sub>
- 2018 · Duff et al., answers from answers · counting from one machine, by leading the…  
  <sub>line 2241 · C781 · published source: the reference</sub>
- 2020 · Mordvintsev et al., growing cells · a rule for cells that grows a picture, taught…  
  <sub>line 2242 · C782 · published source: the reference</sub>
- 2020 · Ottosson, OKLab · the engines' colour ramps and dye hues (Surface, Holo Cascade)  
  <sub>line 2243 · C303 · published source: footnote `[^ottosson]`</sub>
- 2020 · Jacobs & Léger, back-and-forth method · solving the transport on the grid, fast…  
  <sub>line 2244 · C489 · published source: the reference</sub>
- 2023 · Yokoyama et al., light in soft gelatine · how many fringes a pull makes, as…  
  <sub>line 2245 · C783 · published source: the reference</sub>

## Codebase

**Full cloc counts.** The README's table keeps files and code lines; the
blank and comment lines are here, per language.

- `src/` without tests: 483 files, 5,133 blank, 6,555 comment, 60,211 code
  - TypeScript: 378 files, 3,134 blank, 6,007 comment, 42,560 code
  - Svelte: 87 files, 1,886 blank, 512 comment, 16,706 code
  - CSS: 3 files, 113 blank, 36 comment, 628 code
  - JSON: 14 files, 0 blank, 0 comment, 290 code
  - HTML: 1 file, 0 blank, 0 comment, 27 code
- `src/lib/engine` (all TypeScript): 313 files, 2,773 blank, 5,709 comment, 39,848 code
- Unit tests (`src/**/*.test.ts`): 56 files, 829 blank, 443 comment, 10,619 code
- Browser tests and route list (`tests/`): 30 files, 445 blank, 256 comment, 4,900 code

The section's entries:

- The whole site is about 54,000 lines of code in 347 files, and its engines are 34,354 of…  
  <sub>line 2251 · C784 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 211 files, or 39,541… (figure: 2.12)  
  <sub>line 2253 · C304 · recomputed from the repository: cloc --version</sub>
- Counted with cloc 2.12 over git-tracked files; the engine folder is 211 files, or 39,541… (figures: 211, 39,541)  
  <sub>line 2253 · C785 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- `src/` without tests · 347 · 53,721  
  <sub>line 2257 · C786 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ Svelte · 68 · 16,727  
  <sub>line 2258 · C787 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ TypeScript · 261 · 36,055  
  <sub>line 2259 · C788 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ CSS · 3 · 628  
  <sub>line 2260 · C789 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ↳ JSON, HTML · 15 · 311  
  <sub>line 2261 · C790 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- `src/lib/engine` (all TypeScript) · 211 · 34,354  
  <sub>line 2262 · C791 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Unit tests · 46 · 8,457  
  <sub>line 2263 · C792 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- Browser tests and route list (`tests/`) · 28 · 4,018  
  <sub>line 2264 · C793 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- On top of the code, cloc counts 4,558 blank and 6,078 comment lines in `src/` without… (figures: 2,320, 5,187)  
  <sub>line 2266 · C794 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>
- ├── routes/ 24  
  <sub>line 2277 · C795 · measured (see the methods): cloc 2.12, as described under How the figures were checked</sub>

## Development

- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 1)  
  <sub>line 2371 · C315 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 2)  
  <sub>line 2371 · C316 · defined on the page: step label</sub>
- 1 · Engine src/lib/engine/name/ pure parts + tests · 2 · Drive the canvas createSurface… (figure: 3)  
  <sub>line 2371 · C317 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 4)  
  <sub>line 2375 · C318 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 5)  
  <sub>line 2375 · C319 · defined on the page: step label</sub>
- 4 · Component labs/experiments/Name.svelte Instrument · Range · Toggle · 5 · Register… (figure: 6)  
  <sub>line 2375 · C320 · defined on the page: step label</sub>

## History

- It grew from a first commit with 15 page routes to six lab engines on a shared core, in… (figures: 285, 2026-12-21)  
  <sub>line 2414 · C321 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f; git log -1 --date=short ac42e1f</sub>
- Diagram description: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.… (figures: 2025-12-12, 185, 12, 16)  
  <sub>line 2422 · C328 · recomputed from the repository: git log --reverse --date=short ac42e1f and git ls-tree -r 75601bf</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 2424 · C322 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 2427 · C323 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 2428 · C324 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : tokens.css  
  <sub>line 2429 · C325 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 2432 · C326 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2433 · C327 · recomputed from the repository: surface.ts first added</sub>
- 2025-11-22 · `75601bf` · First commit: routes for work, labs and blog, and planning docs  
  <sub>line 2441 · C388 · recomputed from the repository: `git log --diff-filter=A` for the first commit: commit `75601bf`</sub>
- 2025-12-12 · `7085b8c` · Moves the Svelte configuration to TypeScript  
  <sub>line 2442 · C389 · recomputed from the repository: `git log --diff-filter=A` for `svelte.config.ts`: commit `7085b8c`</sub>
- 2026-10-08 · `92d72ce` · Adds `tokens.css`  
  <sub>line 2443 · C390 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/styles/tokens.css`: commit `92d72ce`</sub>
- 2026-10-08 · `cbde675` · Adds the palette in `layout/`  
  <sub>line 2444 · C391 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/CommandPalette.svelte`: commit `cbde675`</sub>
- 2026-10-08 · `e39ad9d` · Adds the browser suite  
  <sub>line 2445 · C392 · recomputed from the repository: `git log --diff-filter=A` for `tests/smoke.test.ts`: commit `e39ad9d`</sub>
- 2026-10-08 · `c454b03` · Adds the performance HUD  
  <sub>line 2446 · C393 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/components/layout/PerfHud.svelte`: commit `c454b03`</sub>
- 2026-10-08 · `b353042` · Adds the colophon  
  <sub>line 2447 · C394 · recomputed from the repository: `git log --diff-filter=A` for `src/routes/colophon/+page.svelte`: commit `b353042`</sub>
- 2026-12-16 · `4c37447` · Adds the CI workflow  
  <sub>line 2448 · C395 · recomputed from the repository: `git log --diff-filter=A` for .github/workflows/ci.yml: commit `4c37447`</sub>
- 2026-12-18 · `9b5c6f7` · Adds the engine folder, starting with `surface.ts` and `color.ts`  
  <sub>line 2449 · C396 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/surface.ts`: commit `9b5c6f7`</sub>
- 2026-12-18 · `bd01b92` · Adds the Vitest unit tests  
  <sub>line 2450 · C397 · recomputed from the repository: `git log --diff-filter=A` for `src/lib/engine/color.test.ts`: commit `bd01b92`</sub>
- 2026-12-18 · `07f4d21` · Adds five ADRs and `engines.md`  
  <sub>line 2451 · C398 · recomputed from the repository: `git log --diff-filter=A` for `docs/engines.md`: commit `07f4d21`</sub>
- The chart shows commits per month, from `git log --date=format:%Y-%m` at `ac42e1f`… (figure: 2026-12-21)  
  <sub>line 2453 · C329 · recomputed from the repository: commit date of ac42e1f</sub>
- Diagram description: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in… (figures: 19, 16, 2026, 285)  
  <sub>line 2468 · C334 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Chart title: Commits per month, Nov 2025 – Dec 2026  
  <sub>line 2469 · C330 · defined on the page: chart range</sub>
- x-axis: Nov 25, Dec 25, Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov 26, Dec 26  
  <sub>line 2470 · C331 · defined on the page: month labels</sub>
- y-axis commits, 0 to 220  
  <sub>line 2471 · C332 · defined on the page: axis range</sub>
- line: 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 2472 · C333 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- In figures: 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October… (figure: 16)  
  <sub>line 2480 · C336 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Image description: Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from… (figures: 2026, 17, 19, 16)  
  <sub>line 2484 · C335 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>

## Roadmap

### Next

- Measured Lighthouse scores. `audit.md` targets ≥ 95 in every category.  
  <sub>line 2506 · C337 · recomputed from the repository: `docs/audit.md`</sub>

## Glossary

- Digest · A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests…  
  <sub>line 2587 · C338 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- FFT · Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency…  
  <sub>line 2593 · C339 · recomputed from the repository: engine.ts fftSize</sub>
- kB, KiB · 1,000 bytes; 1,024 bytes  
  <sub>line 2612 · C340 · defined on the page: unit definitions</sub>
- Laplacian · The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a…  
  <sub>line 2615 · C341 · defined on the page: notation</sub>
- Pearson map · Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map…  
  <sub>line 2627 · C300 · published source: footnote `[^pearson]`</sub>
- Phone · Here, a viewport up to 48 rem (768 px) wide; the labs and the grid overlay…  
  <sub>line 2628 · C796 · measured (see the methods): counted from the source</sub>
- WCAG · Web Content Accessibility Guidelines; the tests check level AA of version 2.2  
  <sub>line 2651 · C342 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## The Mk series

- SvelteKit 2 · Svelte 5 · WebGL2  
  <sub>line 2662 · C359 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- Next.js 15 · React 19 · WebGPU / WebGL2  
  <sub>line 2665 · C361 · published source: github.com/667700996/Mk.02-React-WebStudio `package.json` on main (checked 2026-12-26): next 15.5.31, react 19.1.10</sub>
- Rust 2024 · ratatui  
  <sub>line 2668 · C360 · published source: github.com/667700996/Mk.03-Rust-SystemMonitor Cargo.toml on main (checked 2026-12-26): edition = "2024", ratatui 0.29.0</sub>

## Licence and credits

- Released under the MIT License, © 2025 Hwan.  
  <sub>line 2677 · C362 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische… (figures: 38, 1891)  
  <sub>line 2700; [glyph-suite.md](deep/glyph-suite.md), line 205 · C363 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)… (figure: 1962)  
  <sub>line 2702; [quantum-docs.md](deep/quantum-docs.md), line 177 · C364 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing… (figures: 1(2), 1972)  
  <sub>line 2704; [quantum-docs.md](deep/quantum-docs.md), line 179 · C365 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 2706; [quantum-docs.md](deep/quantum-docs.md), line 175 · C366 · published source: the published work itself (pratt)</sub>
- R. E. Moore, Interval Analysis, Prentice-Hall, 1966. Cited in `interval.ts`.  
  <sub>line 2708; [quantum-docs.md](deep/quantum-docs.md), line 183 · C508 · published source: the reference</sub>
- S. Linnainmaa, "Taylor expansion of the accumulated rounding error," BIT Numerical… (figures: 16(2), 1976)  
  <sub>line 2710; [quantum-docs.md](deep/quantum-docs.md), line 181 · C509 · published source: the reference</sub>
- A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals,"… (figure: 2010)  
  <sub>line 2712; [quantum-docs.md](deep/quantum-docs.md), line 185 · C510 · published source: the reference</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred… (figures: 38(1), 1983)  
  <sub>line 2714; [flicker-field.md](deep/flicker-field.md), line 231 · C367 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 2716; [flicker-field.md](deep/flicker-field.md), line 233 · C368 · published source: the published work itself (pearson)</sub>
- Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives D A = 1 and D B… (figures: 2013, 2016, 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>line 2718 · C797 · published source: the reference</sub>
- Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions,"… (figures: 44(4), 1991)  
  <sub>line 2720; [caustic-lens.md](deep/caustic-lens.md), line 254 · C490 · published source: the reference</sub>
- M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth… (figures: 146, 2020)  
  <sub>line 2722; [caustic-lens.md](deep/caustic-lens.md), line 258 · C491 · published source: the reference</sub>
- Y. Schwartzburg, R. Testuz, A. Tagliasacchi and M. Pauly, "High-contrast Computational… (figures: 33(4), 2014)  
  <sub>line 2724 · C493 · published source: the reference</sub>
- Roberts, "On Three-bar Motion in Plane Space," Proceedings of the London Mathematical… (figures: 7(1), 1875)  
  <sub>line 2726 · C798 · published source: the reference</sub>
- Alt, "Über die Erzeugung gegebener ebener Kurven mit Hilfe des Gelenkvierecks,"… (figures: 3, 1923, 13–19)  
  <sub>line 2728 · C799 · published source: the reference</sub>
- Levenberg, "A Method for the Solution of Certain Non-Linear Problems in Least Squares,"… (figures: 2, 1944)  
  <sub>line 2730 · C800 · published source: the reference</sub>
- Sommese, "Complete Solution of the Nine-Point Path Synthesis Problem for Four-Bar… (figures: 114(1), 1992)  
  <sub>line 2732 · C801 · published source: the reference</sub>
- Sommars, "Solving polynomial systems via homotopy continuation and monodromy," IMA… (figure: 2018)  
  <sub>line 2734 · C802 · published source: the reference</sub>
- Brewster, "On the communication of the structure of doubly refracting crystals to glass… (figures: 106, 1816)  
  <sub>line 2736 · C803 · published source: the reference</sub>
- Delaunay, "Sur la sphère vide," Bulletin de l'Académie des Sciences de l'URSS, 1934. (figure: 1934)  
  <sub>line 2738 · C804 · published source: the reference</sub>
- Rivlin, "Large elastic deformations of isotropic materials," Philosophical Transactions… (figures: 240, 1948)  
  <sub>line 2740 · C805 · published source: the reference</sub>
- Hirschfelder, "Integration of Stiff Equations," Proceedings of the National Academy of… (figures: 38(3), 1952)  
  <sub>line 2742 · C806 · published source: the reference</sub>
- Rice, "On numerically accurate finite element solutions in the fully plastic range,"… (figures: 4(2), 1974)  
  <sub>line 2744 · C807 · published source: the reference</sub>
- Watson, "Computing the n-dimensional Delaunay tessellation with application to Voronoi… (figures: 24(2), 1981)  
  <sub>line 2746 · C808 · published source: the reference</sub>
- Reid, "The multifrontal solution of indefinite sparse symmetric linear systems," ACM… (figures: 9(3), 1983)  
  <sub>line 2748 · C809 · published source: the reference</sub>
- Zhu, "The superconvergent patch recovery and a posteriori error estimates. Part 1: The… (figures: 1, 33, 1992)  
  <sub>line 2750 · C810 · published source: the reference</sub>
- Mihalic, "Computational methods for inverse finite elastostatics," Computer Methods in… (figures: 136, 1996, 10.1016, 0045, 7825(96), 01045, 6)  
  <sub>line 2752 · C811 · published source: the reference</sub>
- Tagawa, "Integrated photoelasticity in a soft material: phase retardation, azimuthal… (figures: 161, 2023, 2208.00769)  
  <sub>line 2754 · C812 · published source: the reference</sub>
- Lubiw, "Folding and Cutting Paper," Japan Conference on Discrete and Computational… (figure: 1998)  
  <sub>line 2756 · C813 · published source: the reference</sub>
- Gärtner, "A novel type of skeleton for polygons," Journal of Universal Computer Science… (figures: 1(12), 1995)  
  <sub>line 2758 · C814 · published source: the reference</sub>
- Hayes, "The complexity of flat origami," SODA, 1996. (figure: 1996)  
  <sub>line 2760 · C815 · published source: the reference</sub>
- Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," Fun with Algorithms, 1998. (figure: 1998)  
  <sub>line 2762 · C816 · published source: the reference</sub>
- Alexa, "As-Rigid-As-Possible Surface Modeling," Symposium on Geometry Processing, 2007. (figure: 2007)  
  <sub>line 2764 · C817 · published source: the reference</sub>
- A. G. M. Michell, "The limits of economy of material in frame-structures," Philosophical… (figures: 8(47), 1904)  
  <sub>line 2766 · C582 · published source: the reference</sub>
- T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns,"… (figures: 27(3), 1984)  
  <sub>line 2768; [bone-script.md](deep/bone-script.md), line 170 · C583 · published source: the reference</sub>
- M. P. Bendsøe, "Optimal shape design as a material distribution problem," Structural… (figures: 1, 1989)  
  <sub>line 2770; [bone-script.md](deep/bone-script.md), line 164 · C584 · published source: the reference</sub>
- F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust… (figures: 43, 2011)  
  <sub>line 2772; [bone-script.md](deep/bone-script.md), line 166 · C585 · published source: the reference</sub>
- O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology… (figures: 49, 2014)  
  <sub>line 2774; [bone-script.md](deep/bone-script.md), line 168 · C586 · published source: the reference</sub>
- Levin, "Growing Neural Cellular Automata," Distill, 2020, doi:10.23915/distill.00023. (figures: 2020, 10.23915)  
  <sub>line 2776 · C818 · published source: the reference</sub>
- Ba, "Adam: A Method for Stochastic Optimization," ICLR, 2015 (arXiv:1412.6980). (figures: 2015, 1412.6980)  
  <sub>line 2778 · C819 · published source: the reference</sub>
- Vecchi, "Optimization by Simulated Annealing," Science 220(4598), 1983. (figures: 220, 4598, 1983)  
  <sub>line 2780 · C820 · published source: the reference</sub>
- Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary… (figures: 1998, 10.1007)  
  <sub>line 2782 · C821 · published source: the reference</sub>
- Taubin, "A Signal Processing Approach to Fair Surface Design," SIGGRAPH, 1995. (figure: 1995)  
  <sub>line 2784 · C822 · published source: the reference</sub>
- Gabor, "A New Microscopic Principle," Nature 161, 1948, doi:10.1038/161777a0. (figures: 161, 1948, 10.1038)  
  <sub>line 2786 · C823 · published source: the reference</sub>
- Malitson, "Interspecimen Comparison of the Refractive Index of Fused Silica," Journal of… (figures: 55(10), 1965)  
  <sub>line 2788 · C824 · published source: the reference</sub>
- Stockham, "High-Speed Convolution and Correlation," AFIPS Spring Joint Computer… (figures: 1966, 10.1145, 1464182.1464209)  
  <sub>line 2790 · C825 · published source: the reference</sub>
- Saxton, "A Practical Algorithm for the Determination of Phase from Image and Diffraction… (figures: 35, 1972)  
  <sub>line 2792 · C826 · published source: the reference</sub>
- Pauly, "Shadow Art," ACM Transactions on Graphics 28(5), 2009.  
  <sub>line 2794 · C827 · published source: the reference</sub>
- Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit… (figures: 73, 1876)  
  <sub>line 2796 · C828 · published source: the reference</sub>
- Verlet, "Molecular dynamics and time reversibility," Journal of Statistical Physics 72… (figures: 72, 1993)  
  <sub>line 2798 · C829 · published source: the reference</sub>
- Kwan, "Graphic programming using odd or even points," Acta Mathematica Sinica 10, 1960… (figures: 10, 1960, 1, 1962)  
  <sub>line 2800 · C830 · published source: the reference</sub>
- Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," The… (figures: 4(3), 1985)  
  <sub>line 2802 · C831 · published source: the reference</sub>
- Sakallah, "GRASP: A New Search Algorithm for Satisfiability," ICCAD, 1996. (figure: 1996)  
  <sub>line 2804 · C832 · published source: the reference</sub>
- Malik, "Chaff: Engineering an Efficient SAT Solver," DAC, 2001. (figure: 2001)  
  <sub>line 2806 · C833 · published source: the reference</sub>
- Simon, "Predicting Learnt Clauses Quality in Modern SAT Solvers," IJCAI, 2009. (figure: 2009)  
  <sub>line 2808 · C834 · published source: the reference</sub>
- Otsu, "A Threshold Selection Method from Gray-Level Histograms," IEEE Transactions on… (figures: 9(1), 1979)  
  <sub>line 2810 · C835 · published source: the reference</sub>
- Langdon, "Arithmetic Coding," IBM Journal of Research and Development 23(2), 149–162… (figures: 23, 2, 149, 162, 1979)  
  <sub>line 2812 · C836 · published source: the reference</sub>
- Mahoney, "Adaptive Weighing of Context Models for Lossless Data Compression," Florida… (figures: 2005, 16)  
  <sub>line 2814 · C837 · published source: the reference</sub>
- Bellman, Dynamic Programming, Princeton University Press, 1957. (figure: 1957)  
  <sub>line 2816 · C838 · published source: the reference</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 2818; [holo-cascade.md](deep/holo-cascade.md), line 128 · C369 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 2820; [holo-cascade.md](deep/holo-cascade.md), line 130 · C370 · published source: the published work itself (fedkiw)</sub>
- J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation… (figures: 37(3), 1992)  
  <sub>line 2822; [holo-cascade.md](deep/holo-cascade.md), line 132 · C434 · published source: the published work itself</sub>
- A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint… (figures: 23(3), 2004)  
  <sub>line 2824; [holo-cascade.md](deep/holo-cascade.md), line 126 · C435 · published source: the published work itself</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS… (figure: 2003)  
  <sub>line 2826; [sonic-orbit.md](deep/sonic-orbit.md), line 282 · C371 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES… (figure: 2005)  
  <sub>line 2828; [sonic-orbit.md](deep/sonic-orbit.md), line 280 · C372 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data… (figure: 2011)  
  <sub>line 2830; [sense-grid.md](deep/sense-grid.md), line 219 · C373 · published source: the published work itself (shapiro)</sub>
- M. Musuvathi, D. Y. W. Park, A. Chou, D. R. Engler and D. L. Dill, "CMC: A Pragmatic… (figure: 2002)  
  <sub>line 2832; [sense-grid.md](deep/sense-grid.md), line 223 · C548 · published source: the reference</sub>
- Y. Yu, P. Manolios and L. Lamport, "Model Checking TLA+ Specifications," CHARME, 1999.  
  <sub>line 2834; [sense-grid.md](deep/sense-grid.md), line 225 · C549 · published source: the reference</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks… (figure: 2013)  
  <sub>line 2836; [sonic-orbit.md](deep/sonic-orbit.md), line 278 · C374 · published source: the published work itself (wilson)</sub>
- D. Gabor, "Theory of Communication," Journal of the Institution of Electrical Engineers… (figures: 93(26), 1946)  
  <sub>line 2838; [sonic-orbit.md](deep/sonic-orbit.md), line 264 · C619 · published source: the reference</sub>
- A. A. Abrikosov, "On the Magnetic Properties of Superconductors of the Second Group,"… (figures: 5(6), 1957)  
  <sub>line 2840; [sonic-orbit.md](deep/sonic-orbit.md), line 272 · C620 · published source: the reference</sub>
- W. H. Kleiner, L. M. Roth and S. H. Autler, "Bulk Solution of Ginzburg–Landau Equations… (figures: 133, 5, 1964)  
  <sub>line 2842; [sonic-orbit.md](deep/sonic-orbit.md), line 274 · C621 · published source: the reference</sub>
- D. W. Griffin and J. S. Lim, "Signal Estimation from Modified Short-Time Fourier… (figures: 32(2), 1984)  
  <sub>line 2844; [sonic-orbit.md](deep/sonic-orbit.md), line 268 · C622 · published source: the reference</sub>
- D. C. Liu and J. Nocedal, "On the Limited Memory BFGS Method for Large Scale… (figures: 45, 1989)  
  <sub>line 2846; [sonic-orbit.md](deep/sonic-orbit.md), line 266 · C623 · published source: the reference</sub>
- P. Flandrin, "Time–Frequency Filtering Based on Spectrogram Zeros," IEEE Signal… (figures: 22(11), 2015)  
  <sub>line 2848; [sonic-orbit.md](deep/sonic-orbit.md), line 270 · C624 · published source: the reference</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"… (figures: 21(7), 1973)  
  <sub>line 2850; [sonic-orbit.md](deep/sonic-orbit.md), line 276 · C375 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," bottosson.github.io, 2020.…  
  <sub>line 2852; [surface.md](deep/surface.md), line 65 · C376 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"… (figure: 2014)  
  <sub>line 2854; [sense-grid.md](deep/sense-grid.md), line 221 · C377 · published source: the published work itself (kulkarni)</sub>
- C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear… (figures: 45(4), 1950)  
  <sub>line 2856; [glyph-suite.md](deep/glyph-suite.md), line 199 · C466 · published source: the published work itself, checked at Crossref</sub>
- M. Kac, "Can One Hear the Shape of a Drum?," The American Mathematical Monthly 73(4)… (figure: 1966)  
  <sub>line 2858; [glyph-suite.md](deep/glyph-suite.md), line 191 · C467 · published source: the published work itself, checked at Crossref</sub>
- J. Hadamard, "Mémoire sur le problème d'analyse relatif à l'équilibre des plaques… (figures: 33(4), 1908)  
  <sub>line 2860; [glyph-suite.md](deep/glyph-suite.md), line 201 · C529 · published source: the reference</sub>
- S. J. Osher and F. Santosa, "Level Set Methods for Optimization Problems Involving… (figures: 171(1), 2001)  
  <sub>line 2862 · C530 · published source: the reference</sub>
- E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices,"… (figure: 1969)  
  <sub>line 2864; [glyph-suite.md](deep/glyph-suite.md), line 197 · C468 · published source: the published work itself, checked at Crossref</sub>
- C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," Bulletin of… (figures: 27(1), 1992, 39(1), 1997)  
  <sub>line 2866; [glyph-suite.md](deep/glyph-suite.md), line 193 · C469 · published source: the published work itself, checked at Crossref</sub>
- F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric… (figures: 176(1), 2002)  
  <sub>line 2868; [glyph-suite.md](deep/glyph-suite.md), line 195 · C470 · published source: the published work itself, checked at Crossref</sub>

## Deep dives in full

### docs/deep/bone-script.md

- This lab asks it of a sheet of acrylic, 256 by 160 mm and 5 mm thick, in which the…  
  <sub>[bone-script.md](deep/bone-script.md), line 42 · C560 · defined on the page: sheet.ts: WIDE, HIGH, SHEET</sub>
- $`\min_{\rho}\ ,\; \sum_e`$ (figure: 1)  
  <sub>[bone-script.md](deep/bone-script.md), line 50 · C589 · defined on the page: exponents</sub>
- Raising $`\rho`$ to the power $`p = 3`$ makes half a cell a bad bargain, and a blur followed by a…  
  <sub>[bone-script.md](deep/bone-script.md), line 54 · C563 · defined on the page: grow.ts: power</sub>
- $`\sum_{e\ \in\ \text{bone}}`$ (figure: 2)  
  <sub>[bone-script.md](deep/bone-script.md), line 60 · C590 · defined on the page: exponents</sub>
- Grow. 45 rounds on 128 × 80 cells from an even sheet, or 32 from the bone that is there.  
  <sub>[bone-script.md](deep/bone-script.md), line 71 · C564 · defined on the page: design.ts: FIRST, AGAIN, COARSE</sub>
- None gets thinner than 4.2 mm.  
  <sub>[bone-script.md](deep/bone-script.md), line 73 · C565 · defined on the page: struts.ts: SLIM, twice</sub>
- A second worker then raises the floor, in 24 rounds.  
  <sub>[bone-script.md](deep/bone-script.md), line 75 · C566 · defined on the page: design.ts: proveShape</sub>
- A plate took a median of 7.9 s to grow for sixteen tasks on an Apple M4, with a picture…  
  <sub>[bone-script.md](deep/bone-script.md), line 79 · C567 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the plate bend as it should? · Timoshenko's beam and a stretched bar, known in… (figures: 5, 32)  
  <sub>[bone-script.md](deep/bone-script.md), line 87 · C568 · defined on the page: bone.test.ts: the tolerance and the beam</sub>
- Is the slope of a cell right? · thickening and thinning that cell, and solving again ·… (figure: 3)  
  <sub>[bone-script.md](deep/bone-script.md), line 88 · C569 · defined on the page: bone.test.ts: the tolerance</sub>
- Is the sag that of the plate, or of the grid? · the same outline on 256 × 160 and on 512… (figure: 320)  
  <sub>[bone-script.md](deep/bone-script.md), line 91 · C570 · defined on the page: design.ts: FINE, FINEST</sub>
- How far from the best is it? · the floor · 1.56 to 2.84 times the floor, and 1.8 in the…  
  <sub>[bone-script.md](deep/bone-script.md), line 92 · C572 · measured (see the methods): `node docs/tools/bone-proof.mjs`, Apple M4, 2026-12-31</sub>
- Acrylic is taken as 3.2 GPa and creeps under a load that stays, which is not modelled.  
  <sub>[bone-script.md](deep/bone-script.md), line 98 · C573 · defined on the page: sheet.ts: SHEET</sub>
- Image description: Bone Script, written by cams: seen from above, a dark disc with a wavy edge sits on a… (figures: 300, 62)  
  <sub>[bone-script.md](deep/bone-script.md), line 105 · C839 · read off the screenshot: `docs/media/machine-light.webp`</sub>
- $`\displaystyle \bigl|\,\mathbf{a}_k + r\,(\cos\theta_k,\ \sin\theta_k) - \mathbf{p}\,\bigr| = \ell, \qquad k = 1, 2`$  
  <sub>[bone-script.md](deep/bone-script.md), line 120 · C840 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- Where a cam would be too steep, more than 32° from the way its roller goes, or a corner…  
  <sub>[bone-script.md](deep/bone-script.md), line 131 · C841 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- The check has nothing but the finished edges. For 7,200 angles of the crank it lets each…  
  <sub>[bone-script.md](deep/bone-script.md), line 137 · C842 · defined on the page: `src/lib/engine/writer/machine.ts`</sub>
- 1.0–1.9 s from the word to a checked machine, for ten words on an Apple M4.  
  <sub>[bone-script.md](deep/bone-script.md), line 141 · C843 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- Can it turn at all? · every cam and arm against every post, at every angle · at least 11…  
  <sub>[bone-script.md](deep/bone-script.md), line 150 · C844 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does it write the word? · 7,200 angles of the finished cams · off by 0.007–0.060 mm  
  <sub>[bone-script.md](deep/bone-script.md), line 152 · C845 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- What if the saw is not that good? · edges that are wrong by up to 0.1 mm · off by… (figure: 0.43–0)  
  <sub>[bone-script.md](deep/bone-script.md), line 153 · C846 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- How much is written twice? · the length of all lines · 0–27 mm of 154–276 mm  
  <sub>[bone-script.md](deep/bone-script.md), line 154 · C847 · measured (see the methods): `node docs/tools/machine-proof.mjs`, Apple M4, 2026-12-31</sub>
- Kwan, "Graphic programming using odd or even points," Acta Mathematica Sinica 10, 1960… (figures: 10, 1960, 1, 1962)  
  <sub>[bone-script.md](deep/bone-script.md), line 172 · C848 · published source: the reference</sub>
- Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," The… (figures: 4(3), 1985)  
  <sub>[bone-script.md](deep/bone-script.md), line 174 · C849 · published source: the reference</sub>

### docs/deep/caustic-lens.md

- Image description: The same solid three times, each time turned by 60° on its table. It looks like a… (figure: 60)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 13 · C850 · read off the screenshot: `docs/media/shadow-turns-light.webp`</sub>
- One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word. (figures: 0, 60, 120)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 15 · C851 · defined on the page: `src/lib/engine/shadow`</sub>
- Image description: The same pane three times, with the card 12, 18 and 36 centimetres behind it. On the…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 17 · C852 · read off the screenshot: `docs/media/hologram-places.webp`</sub>
- One pane, and the card at 12, 18 and 36 cm. Nothing else is changed between the pictures.  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 18 · C853 · defined on the page: `src/lib/engine/shadow`</sub>
- 2,000,000 rays through both surfaces · Count them on the table  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 61 · C472 · recomputed from the repository: optics/design.ts RAYS</sub>
- In LIGHT, SHADE and GLASS as they are usually set, 5%, 3% and 11% of the letters could…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 83 · C854 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Simulated annealing tries 240 moves from each of five starts, every one judged by the… (figures: 100, 1.5)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 84 · C855 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- A cell goes if every ray through it meets another, and if its neighbours hang together… (figure: 9)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 88 · C856 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- The block has 186 × 186 × 76 cells, and all of this runs in a worker. Its surface is a… (figures: 0.3, 100)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 100 · C857 · defined on the page: `src/lib/engine/shadow`</sub>
- Three words take 3.6–5.0 s on an Apple M4 and two take 1.8–3.1 s, over the nine sets… (figures: 242,000, 60, 40)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 104 · C858 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the saved file cast them? · the words as the browser itself writes them · of all… (figures: 94, 92)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 116 · C859 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do the triangles still cast the words? · the words, for five sets of three · 98.5–99.9%… (figure: 2–9)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 117 · C860 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- And two words? · the words, for four sets of two · 98.4–99.9% dark, and 1–3% beside them  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 118 · C861 · measured (see the methods): `node docs/tools/shadow-proof.mjs`, Apple M4, 2026-12-31</sub>
- Something dark is always left beside the letters, up to 9% as much as their ink, because… (figure: 1.2)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 124 · C862 · defined on the page: `src/lib/engine/shadow`</sub>
- Where waves from every part of a pane arrive in step there is light, and where they do… (figure: 1948)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 130 · C863 · defined on the page: `src/lib/engine/hologram/light.ts`, search.ts, fourier.ts and room.ts</sub>
- The pane is fused silica, and each of its 512 × 512 squares, 6 µm wide, is etched to a… (figures: 5, 1)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 134 · C864 · defined on the page: `src/lib/engine/hologram/light.ts`, search.ts, fourier.ts and room.ts</sub>
- $`\displaystyle U(\mathbf{x}) = \frac{z}{i\lambda} \sum_{\mathbf{s}} e^{-2\pi i\,(n-1)\,d_\mathbf{s}/\lambda}\; \frac{e^{2\pi i\,r/\lambda}}{r^2}\,a^2, \qquad r = \sqrt{z^2 + \lVert\mathbf{x}-\mathbf{s}\rVert^2}`$  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 138 · C865 · defined on the page: `src/lib/engine/hologram/light.ts`, search.ts, fourier.ts and room.ts</sub>
- What no letter can use ends up as a grey haze around it, and so the letters get only… (figure: 9–12)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 146 · C866 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- `fourier.ts` does it on the GPU, in three passes for 512 squares, in an order that needs… (figures: 96, 262,144)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 151 · C867 · defined on the page: `src/lib/engine/hologram/light.ts`, search.ts, fourier.ts and room.ts</sub>
- The search takes 1.5–2.1 s on the GPU of an Apple M4, over seven sets of nine words.… (figures: 256, 128)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 155 · C868 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Is the transform right? · the sum it stands for, written out · the same to 2 × 10⁻⁵…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 163 · C869 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Is the advice right? · small changes of half of the squares, up and down · the slope to… (figure: 5)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 164 · C870 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Can all nine words be read? · the card beside them · 5.5–9.4 times as bright on average… (figure: 4.6)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 166 · C871 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Is the quick light the light? · every wave, added up · the same contrast along 63 rows… (figures: 4–7, 15)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 167 · C872 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Does a piece of it hold them? · the halves, and the quarters · 4.8–7.8 times, and… (figures: 4.3–6, 2.4, 252)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 168 · C873 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- How well must it be made? · 5% and 10% too shallow or too deep · 3.8–7.5 times, and… (figure: 2.2–4)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 169 · C874 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- How many depths does it need? · 32, 16 and 8 of them · 4.7–8.3, 3.1–5.8 and 1.5–2.2 times  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 170 · C875 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- Would the plain way do? · phases carried to and fro, 60 rounds over all · 2.3–3.7 times… (figure: 2.0)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 171 · C876 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- No such pane has been made yet. Steps of 6 µm and depths of a few micrometres are within… (figure: 5)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 177 · C877 · measured (see the methods): `node docs/tools/hologram-proof.mjs`, Apple M4, 2027-01-02</sub>
- $`\displaystyle \begin{aligned} \max_{\varphi}\ & \int \varphi\, d\nu + \int \varphi^{c}\, d\mu\\ \varphi^{c}(\mathbf{x}) &= \min_{\mathbf{y}}\ \tfrac12\lVert\mathbf{x}-\mathbf{y}\rVert^2 - \varphi(\mathbf{y}) \end{aligned}`$  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 191 · C473 · defined on the page: the quadratic cost, ½\|x−y\|²; optics/transport.ts cTransform</sub>
- The right step is the solution of a Poisson equation. The back-and-forth method climbs…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 198 · C474 · defined on the page: the inverse Laplacian; optics/cosine.ts solvePoisson</sub>
- The page puts the word on a grid of 512 × 256 cells and hands it to a worker, which…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 212 · C878 · defined on the page: `src/lib/engine/shadow`</sub>
- Shaping took a median of 0.7 s for sixteen words on an Apple M4, in the worker. If the… (figure: 90)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 216 · C879 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- Is the envelope the minimum? · a search over every pair of cells · equal to 12 decimals…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 224 · C477 · recomputed from the repository: optics.test.ts toBeCloseTo(least, 12)</sub>
- Does the light fall where it should? · the word, over sixteen words · correlation… (figures: 0.989–0, 0.2)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 228 · C478 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The STL is acrylic (n = 1.49), 120 mm wide and made to hang 120 mm above the table with…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 234 · C479 · recomputed from the repository: optics/glass.ts glassDefaults</sub>
- The glass is flat only to the eye: LIGHT needs 3.09 mm of relief, and in raking light…  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 234 · C480 · measured (see the methods): `node docs/tools/lens-proof.mjs`, Apple M4, 2026-12-30</sub>
- The space between the letters cannot be quite dark, because one smooth surface cannot… (figure: 0)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 234 · C481 · recomputed from the repository: CausticLens.svelte floor range</sub>
- Vecchi, "Optimization by Simulated Annealing," Science 220(4598), 1983. (figures: 220, 4598, 1983)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 238 · C880 · published source: the reference</sub>
- Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary… (figures: 1998, 10.1007)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 240 · C881 · published source: the reference</sub>
- Taubin, "A Signal Processing Approach to Fair Surface Design," SIGGRAPH, 1995. (figure: 1995)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 242 · C882 · published source: the reference</sub>
- Gabor, "A New Microscopic Principle," Nature 161, 1948, doi:10.1038/161777a0. (figures: 161, 1948, 10.1038)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 244 · C883 · published source: the reference</sub>
- Malitson, "Interspecimen Comparison of the Refractive Index of Fused Silica," Journal of… (figures: 55(10), 1965)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 246 · C884 · published source: the reference</sub>
- Ba, "Adam: A Method for Stochastic Optimization," ICLR, 2015 (arXiv:1412.6980). (figures: 2015, 1412.6980)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 248 · C885 · published source: the reference</sub>
- Stockham, "High-Speed Convolution and Correlation," AFIPS Spring Joint Computer… (figures: 1966, 10.1145, 1464182.1464209)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 250 · C886 · published source: the reference</sub>
- Saxton, "A Practical Algorithm for the Determination of Phase from Image and Diffraction… (figures: 35, 1972)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 252 · C887 · published source: the reference</sub>
- P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions,"… (figures: 8, 2012)  
  <sub>[caustic-lens.md](deep/caustic-lens.md), line 256; [glyph-suite.md](deep/glyph-suite.md), line 203 · C492 · published source: the reference</sub>

### docs/deep/flicker-field.md

- Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it. (figure: 3,864)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 5 · C888 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- One cell a letter, and 96 steps later the word. The hole is cut at the fifth picture… (figure: 96)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 15 · C889 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- pool of 32 dishes · 8 dishes 2 reseeded 4 of them cut (figures: 32, 8, 2, 4)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 25 · C890 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- eight --> grow["48 steps of the rule… (figure: 48)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 26 · C891 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- miss --> back["blame, carried back 48 steps… (figure: 48)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 28 · C892 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- back --> sum["3,864 slopes summed over cells and steps… (figure: 3,864)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 29 · C893 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- sum ==> rule["the rule 3,864 numbers… (figure: 3,864)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 30 · C894 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- What it sees, and its genes, go through one hidden layer of 56, and the outcome is added…  
  <sub>[flicker-field.md](deep/flicker-field.md), line 46 · C895 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\displaystyle \mathbf{p} = \begin{bmatrix} K * \mathbf{x} \\ \mathbf{g} \end{bmatrix}, \qquad \mathbf{h} = \max(0,\; W\mathbf{p} + \mathbf{b}), \qquad \mathbf{x}' = a\,(\mathbf{x} + m\,V\mathbf{h})`$  
  <sub>[flicker-field.md](deep/flicker-field.md), line 50 · C896 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`W`$, $`\mathbf{b}`$ and $`V`$ are the rule: 3,136 + 56 + 672 numbers, the same for every cell of every… (figure: 0)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 54 · C897 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The one in `alphabet.rule`, 7.7 kB, was taught 40 signs, A–Z, 0–9 and .!?-, in 51,000…  
  <sub>[flicker-field.md](deep/flicker-field.md), line 56 · C898 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The cost is the sum of $`(x_1 - \text{drawing})^2`$ over the cells after 48 steps, and a little for numbers past ±2.  
  <sub>[flicker-field.md](deep/flicker-field.md), line 60 · C899 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\displaystyle \mathbf{e} = [\mathbf{h} > 0]\,V^\top(m\boldsymbol\lambda'), \qquad \boldsymbol\lambda = a\boldsymbol\lambda' + K^\top * W^\top\mathbf{e}, \qquad \frac{\partial J}{\partial W} = \sum_{\text{cells, steps}} \mathbf{e}\,\mathbf{p}^\top`$  
  <sub>[flicker-field.md](deep/flicker-field.md), line 64 · C900 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- This is a neural cellular automaton, and the recipe is Mordvintsev and colleagues': a… (figure: 32)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 68 · C901 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- A word is planted, grows for 96 steps and is measured: the squared error over all cells… (figures: 25, 600)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 70 · C902 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Everything happens in WebGL2. The states are 32-bit float layers, up to eight written at…  
  <sub>[flicker-field.md](deep/flicker-field.md), line 74 · C903 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- On an Apple M4 a word stands 2.0 s after it is planted. A strange word takes longer: 400… (figure: 56)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 78 · C904 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do the shaders compute it? · the same lesson in float64, by code written apart from them… (figures: 8.1, 3.6, 7.2, 10)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 88 · C905 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the alphabet hold? · the drawings of its 40 signs, one by one · off by 7.4% in the… (figure: 23.6)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 89 · C906 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do words grow and heal? · their drawings, for LIGHT, ALIVE, CELL, QUARTZ, 2026 and… (figures: 6.4–15, 10.9–19, 9.2–15)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 90 · C907 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- And signs it was never taught? · the same, for Hello, Mk.01, 새싹, ★ and 木, after up to… (figures: 600, 1.7–5, 4.7–12, 28.2)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 91 · C908 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- The word is not kept alive for ever. After 96 steps it rests, because the rule was… (figure: 32)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 97 · C909 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Gray–Scott runs on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped… (figures: 0, 1)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 101 · C910 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u)`$ …  
  <sub>[flicker-field.md](deep/flicker-field.md), line 105 · C059 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$. Its weights sum to zero and are isotropic to… (figures: 0.3, 2, 0.15)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 109 · C911 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- $`\displaystyle L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$  
  <sub>[flicker-field.md](deep/flicker-field.md), line 113 · C912 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figures: 0.01, 0.10, 0.045, 0.070)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 119 · C913 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈… (figure: 5)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 119 · C064 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Diagram description: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300… (figures: 0.0620, 0.0780, 0.0610, 0.0980, 0.0555)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 125 · C077 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 129 · C914 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Coral: [0.50, 0.66]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 130 · C915 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 131 · C916 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Solitons: [0.25, 0.66]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 132 · C917 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Worms: [0.73, 0.63]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 133 · C918 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Bubbles: [0.93, 0.43]  
  <sub>[flicker-field.md](deep/flicker-field.md), line 134 · C919 · defined on the page: `src/lib/engine/tissue/rule.ts`, cells.ts, school.ts and scene.ts</sub>
- Mitosis · 0.0367 · 0.0649  
  <sub>[flicker-field.md](deep/flicker-field.md), line 139 · C920 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Coral · 0.0545 · 0.0620  
  <sub>[flicker-field.md](deep/flicker-field.md), line 140 · C921 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Labyrinth · 0.0290 · 0.0570  
  <sub>[flicker-field.md](deep/flicker-field.md), line 141 · C922 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Solitons · 0.0300 · 0.0620  
  <sub>[flicker-field.md](deep/flicker-field.md), line 142 · C923 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Worms · 0.0780 · 0.0610  
  <sub>[flicker-field.md](deep/flicker-field.md), line 143 · C924 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- Bubbles · 0.0980 · 0.0555  
  <sub>[flicker-field.md](deep/flicker-field.md), line 144 · C925 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the lab… (figures: 2,400, 600, 1,200)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 152 · C926 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- The grid has one texel for every two CSS pixels and is at most 640 texels wide.  
  <sub>[flicker-field.md](deep/flicker-field.md), line 160 · C927 · measured (see the methods): `node docs/tools/cell-proof.mjs`, Apple M4, 2026-12-31</sub>
- $`\displaystyle \exists\,\mathbf{x} \in \{0, 1\}^n : \quad \bigwedge_{c} \bigl(\,\text{next}(\mathbf{x}|_{N(c)}) = \text{word}_c\,\bigr)`$  
  <sub>[flicker-field.md](deep/flicker-field.md), line 182 · C928 · defined on the page: `src/lib/engine/life`</sub>
- 1.3–2.9 s for ten words on an Apple M4, with 32,183–131,195 dead ends on the way. The… (figure: 5.9)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 205 · C929 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the solver answer right? · a count of all choices, for 400 small riddles · the same…  
  <sub>[flicker-field.md](deep/flicker-field.md), line 213 · C930 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Are the clauses the rule? · all 512 neighbourhoods · they say the same (a unit test)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 214 · C931 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does the garden have no past? · the second program · 24 × 7 cells, 127 alive: all 18,844…  
  <sub>[flicker-field.md](deep/flicker-field.md), line 217 · C932 · measured (see the methods): `node docs/tools/life-proof.mjs`, Apple M4, 2026-12-31</sub>
- Ba, "Adam: A Method for Stochastic Optimization," ICLR, 2015 (arXiv:1412.6980). (figures: 2015, 1412.6980)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 227 · C933 · published source: the reference</sub>
- Levin, "Growing Neural Cellular Automata," Distill, 2020, doi:10.23915/distill.00023. (figures: 2020, 10.23915)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 229 · C934 · published source: the reference</sub>
- Sims, "Reaction-Diffusion Tutorial," karlsims.com, © 2013–2016. It gives D A = 1 and D B… (figures: 2013, 2016, 1, 0.5, 0.01, 0.1, 0.045, 0.07, 0.0367, 0.0649, 0.0545, 0.062)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 235 · C935 · published source: the reference</sub>
- Sakallah, "GRASP: A New Search Algorithm for Satisfiability," ICCAD, 1996. (figure: 1996)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 237 · C936 · published source: the reference</sub>
- Malik, "Chaff: Engineering an Efficient SAT Solver," DAC, 2001. (figure: 2001)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 239 · C937 · published source: the reference</sub>
- Simon, "Predicting Learnt Clauses Quality in Modern SAT Solvers," IJCAI, 2009. (figure: 2009)  
  <sub>[flicker-field.md](deep/flicker-field.md), line 241 · C938 · published source: the reference</sub>

### docs/deep/gl-toolkit.md

- They need only programs, render targets, ping-pong pairs, full-screen passes and a way… (figure: 460)  
  <sub>[gl-toolkit.md](deep/gl-toolkit.md), line 68 · C939 · measured (see the methods): counted from the source</sub>

### docs/deep/glyph-suite.md

- Skins, one per connected piece · Matrix, outline cut into the cells · Factorise A = LDLᵀ… (figure: 40)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 20 · C940 · defined on the page: `src/lib/engine/glyph`</sub>
- In 1966 Mark Kac asked whether the pitches also fix the shape.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 39 · C438 · published source: Crossref, doi:10.2307/2313748</sub>
- $`-\nabla^2\varphi_k = \lambda_k`$  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 47 · C439 · defined on the page: the equation of a skin held along its outline, and the sum that drum.ts and strike.ts take</sub>
- A soft mallet covers several ripples of a high mode, which cancel under it, so it sounds… (figure: 60)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 51 · C941 · defined on the page: `src/lib/engine/glyph`</sub>
- It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to… (figure: 15.3)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 59 · C441 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29</sub>
- While the count is higher than the number found, the search goes on, for up to 12 rounds.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 61 · C442 · recomputed from the repository: glyph/membrane.ts modes()</sub>
- Bend the letters into asks it: major (4:5:6), minor (10:12:15) or Song, which gives one…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 65 · C512 · defined on the page: chords.ts: TUNINGS</sub>
- Solve the letter, 3 lowest modes · Slope of each pitch at every outline point · Least…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 72 · C513 · defined on the page: tune.ts: as many modes as the chord has notes</sub>
- The slope. Pushing the outline out by $`h`$ lowers a pitch by the square of how steeply its… (figure: 1908)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 81 · C514 · published source: the reference</sub>
- the display formula at this line (figure: 2)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 85 · C515 · defined on the page: exponents</sub>
- $`{\partial \lambda}{\partial h_i} = -`$ (figure: 2)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 85 · C516 · defined on the page: exponents</sub>
- It stops 1.5 cells short of the next letter, which may itself have moved.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 90 · C517 · defined on the page: tune.ts: GAP</sub>
- A notch narrower than 1.6 cells is filled, because no grid can tell how deep it goes.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 90 · C518 · defined on the page: tune.ts: NOTCH</sub>
- The correction. A coarse grid can be 35 cents wrong at the sharp notches of an M.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 91 · C519 · measured (see the methods): M in Minor solved again at 1.6, 2.5 and 4 times the grid, before the correction was added: 33.5 to 35.0 cents</sub>
- $`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 102 · C942 · defined on the page: `src/lib/engine/glyph`</sub>
- Turbulence is the curl of an analytic stream function $`\psi`$, so the flow is divergence-free… (figures: 0.011, 0.013, 0.023, 0.017, 0.6)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 106 · C943 · defined on the page: `src/lib/engine/glyph`</sub>
- $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is… (figure: 0)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 106 · C133 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- On an Apple M4 a word takes a median of 0.5 s to solve, over 22 words, or 1.1 s when…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C443 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 490 ms and 1,091 ms</sub>
- The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C444 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: 12,072 to 12,500 points</sub>
- A blow then costs the page a median of 7–11 ms, most of it for the sound. The first one… (figure: 0.1–0)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C445 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29, two runs: median 6.6 and 10.5 ms, first blow 111 and 231 ms</sub>
- Frames stay at a median of 16.7 ms while the letters ring.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C446 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29</sub>
- Bending a word into chords takes a median of about 5 s, and up to 10 s, on the same… (figures: 5, 10)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C520 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: median 5.2 s, worst 9.6 s</sub>
- Bending a word into chords takes a median of about 5 s, and up to 10 s, on the same… (figures: 20.7, 9,000, 5,000)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 110 · C944 · measured (see the methods): `node docs/tools/drum-proof.mjs`, Apple M4, 2026-12-31</sub>
- Are the pitches right? · a square and a disc, whose pitches are known, on about 10,000…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 118 · C449 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: 10,000 and 9,856 points</sub>
- Do the twins match? · each other, and the six pitches that Driscoll published · 40… (figures: 0.03, 0.11, 35)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 119 · C451 · measured (see the methods): `node docs/tools/drum-proof.mjs twins`, Apple M4, 2026-12-29: 0.0255%, 0.105% and 34.5%</sub>
- Is a pitch missed? · the count of signs, in every letter of 22 words · none  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 120 · C452 · measured (see the methods): `node docs/tools/drum-proof.mjs lab`, Apple M4, 2026-12-29: missed 0 in each word</sub>
- Does it sound like the wave? · the wave equation on the same grid, stepped through time… (figures: 12, 0.03)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 121 · C453 · measured (see the methods): `node docs/tools/drum-proof.mjs wave`, Apple M4, 2026-12-29: within 0.025 of a bin</sub>
- Is the inverse worth it? · the same Lanczos iteration on the matrix itself · 13–21 times…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 122 · C454 · measured (see the methods): `node docs/tools/drum-proof.mjs rivals`, Apple M4, 2026-12-29, two runs: 12.7 to 20.9 times</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figure: 22)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 123 · C521 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30</sub>
- Is a bent letter in tune? · a finer grid that had no part in it, for the four chords of… (figures: 683, 2, 21, 15)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 123 · C522 · measured (see the methods): `node docs/tools/drum-proof.mjs chords`, Apple M4, 2026-12-30: 1.9 cents at most in 21 words, 15 in GRAVITY</sub>
- Does it ring that chord? · the wave equation, stepped through time on a bent F and a… (figure: 1)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 124 · C523 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 0.54 and 0.36 cents</sub>
- Corners that point inwards are solved less exactly: the lowest pitch of an L is 0.14%… (figure: 10,800)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 130 · C455 · measured (see the methods): `node docs/tools/drum-proof.mjs shapes`, Apple M4, 2026-12-29: -0.1445%</sub>
- On the curve that Plomp and Levelt measured, a bent F or M is only 3–25% less rough to…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 130 · C524 · measured (see the methods): `node docs/tools/drum-proof.mjs tune`, Apple M4, 2026-12-30: 57.1 to 42.7 and 43.2, 47.6 to 43.0 and 46.4</sub>
- Some shapes do not get there: a round 😀 stays 416 cents off, and a letter with no room…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 130 · C525 · measured (see the methods): the lab, the emoji in Major</sub>
- The same 1,242 marbles, 4,000 steps before the word, 700 steps before it, and on it.…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 139 · C945 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Loschmidt put it to Boltzmann in 1876: turn every speed round, and the smoke must go…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 144 · C946 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Places are whole numbers, $`2^{22}`$ to the radius of a marble. (figure: 222)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 148 · C947 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- $`\displaystyle \mathbf{x}_{t+1} = 2\mathbf{x}_t - \mathbf{x}_{t-1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil \quad\Longleftrightarrow\quad \mathbf{x}_{t-1} = 2\mathbf{x}_t - \mathbf{x}_{t+1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil`$ (figure: 1)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 152 · C948 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- The marbles stand in the letters, get a small push each, drawn by lot, and are run 4,000…  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 160 · C949 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- The line under the box is how far the marbles spread: e to the entropy of the marbles… (figure: 160)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 164 · C950 · defined on the page: `src/lib/engine/gas/gas.ts` and work.ts</sub>
- Found and checked in 0.6–2.0 s for eight words on an Apple M4.  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 168 · C951 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Do all marbles come back? · their places in the word, as whole numbers · all of… (figure: 278–1)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 179 · C952 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Is energy made on the way? · the energy in the word · the same to 0.01–0.43%  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 180 · C953 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- Is it a gas before, and after a nudge? · how far the marbles spread · 90–96% of the box… (figures: 16–29, 46–96, 68, 7)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 181 · C954 · measured (see the methods): `node docs/tools/marbles-proof.mjs`, Apple M4, 2026-12-31</sub>
- R. Plomp and W. J. M. Levelt, "Tonal Consonance and Critical Bandwidth," The Journal of… (figures: 38(4), 1965, 94(3), 1993)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 207 · C531 · published source: the reference</sub>
- Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit… (figures: 73, 1876)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 209 · C955 · published source: the reference</sub>
- Verlet, "Molecular dynamics and time reversibility," Journal of Statistical Physics 72… (figures: 72, 1993)  
  <sub>[glyph-suite.md](deep/glyph-suite.md), line 211 · C956 · published source: the reference</sub>

### docs/deep/hang-true.md

- Cast a letter L in a gel of 28 kPa, about as soft as jelly that still holds together… (figures: 123, 150)  
  <sub>[hang-true.md](deep/hang-true.md), line 43 · C957 · defined on the page: `src/lib/engine/soft`</sub>
- $`\displaystyle \begin{aligned} \mathbf{F} &= \frac{\partial \mathbf{x}}{\partial \mathbf{X}}, \qquad J = \det \mathbf{F}\\ W &= \tfrac{\mu}{2}\bigl(J^{-2/3}\,\lVert\mathbf{F}\rVert^2 - 3\bigr) + \tfrac{\kappa}{2}(J-1)^2\\ 0 &= \frac{\partial}{\partial \mathbf{x}} \int_{\mathbf{X}} \bigl( W + \rho\, g\, y \bigr)\, dV \\ &\text{for } \mathbf{x} \text{ forwards: where does it hang?}\\ &\text{for } \mathbf{X} \text{ backwards: how was it made?} \end{aligned}`$  
  <sub>[hang-true.md](deep/hang-true.md), line 51 · C958 · defined on the page: `src/lib/engine/soft`</sub>
- Each becomes a prism with 18 corners.  
  <sub>[hang-true.md](deep/hang-true.md), line 65 · C959 · defined on the page: `src/lib/engine/soft`</sub>
- How much a pull does was measured for gelatine; each fringe of green stands for another… (figure: 1.0)  
  <sub>[hang-true.md](deep/hang-true.md), line 69 · C960 · defined on the page: `src/lib/engine/soft`</sub>
- Every notch is led round there from 4 mm before it, as gel tears in a sharp one, and as…  
  <sub>[hang-true.md](deep/hang-true.md), line 71 · C961 · defined on the page: `src/lib/engine/soft`</sub>
- On an Apple M4 the moulds of JELLY are found in 3.9 s, those of GRAVITY in 5.0 s, of 그네… (figures: 1.5, 4.8, 0.9, 13.5, 96, 72, 3)  
  <sub>[hang-true.md](deep/hang-true.md), line 75 · C962 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- The last six rows are printed by `hang-proof.mjs`, for 79 different pieces of 22 words…  
  <sub>[hang-true.md](deep/hang-true.md), line 79 · C963 · defined on the page: `src/lib/engine/soft`</sub>
- Does it bend as theory says? · the equation of a heavy strip that is held by one end ·… (figure: 1.2)  
  <sub>[hang-true.md](deep/hang-true.md), line 84 · C964 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- When does a column buckle? · Greenhill, 1881 · it stands with 98 % of the weight, and no… (figure: 103)  
  <sub>[hang-true.md](deep/hang-true.md), line 85 · C965 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- When does a thin strip lean over? · Prandtl and Michell, 1899 · it is upright with 97 %… (figure: 115)  
  <sub>[hang-true.md](deep/hang-true.md), line 86 · C966 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Does it swing in time? · the lowest tone of a strip that is held by one end · right to… (figure: 3.5)  
  <sub>[hang-true.md](deep/hang-true.md), line 87 · C967 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Does what was cast hang as the letter? · a search that is not told of the letter · all… (figures: 79, 7, 10)  
  <sub>[hang-true.md](deep/hang-true.md), line 88 · C968 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Does it come to rest there? · the fall itself, for ten seconds · all 79, to 0.01 mm  
  <sub>[hang-true.md](deep/hang-true.md), line 89 · C969 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Is that only true of these triangles? · the same mould, with every triangle cut in four… (figures: 0.20, 1.5, 74, 79, 4.1)  
  <sub>[hang-true.md](deep/hang-true.md), line 90 · C970 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Is the mould right that is saved? · its finer triangles, cut in four again, for the 25… (figures: 0.5, 0.24, 0.89, 79)  
  <sub>[hang-true.md](deep/hang-true.md), line 91 · C971 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Does the gel do that you ask for? · the three tests, at 24 kPa · for 57 of 79; the other… (figure: 22)  
  <sub>[hang-true.md](deep/hang-true.md), line 92 · C972 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Would a plain way do? · cast the letter, see how far off it hangs, move the mould by as… (figures: 71, 79, 4, 1.8, 16, 30, 7)  
  <sub>[hang-true.md](deep/hang-true.md), line 93 · C973 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Letters with a long way round need a gel far firmer than you ask for. G takes 1.0 MPa… (figures: 2.5, 0.1)  
  <sub>[hang-true.md](deep/hang-true.md), line 99 · C974 · measured (see the methods): `node docs/tools/hang-proof.mjs`, Apple M4, 2027-01-02</sub>
- Mihalic, "Computational methods for inverse finite elastostatics," Computer Methods in… (figures: 136, 1996, 10.1016, 0045, 7825(96), 01045, 6)  
  <sub>[hang-true.md](deep/hang-true.md), line 103 · C975 · published source: the reference</sub>
- Rivlin, "Large elastic deformations of isotropic materials," Philosophical Transactions… (figures: 240, 1948)  
  <sub>[hang-true.md](deep/hang-true.md), line 105 · C976 · published source: the reference</sub>
- Delaunay, "Sur la sphère vide," Bulletin de l'Académie des Sciences de l'URSS, 1934. (figure: 1934)  
  <sub>[hang-true.md](deep/hang-true.md), line 107 · C977 · published source: the reference</sub>
- Rice, "On numerically accurate finite element solutions in the fully plastic range,"… (figures: 4(2), 1974)  
  <sub>[hang-true.md](deep/hang-true.md), line 109 · C978 · published source: the reference</sub>
- Reid, "The multifrontal solution of indefinite sparse symmetric linear systems," ACM… (figures: 9(3), 1983)  
  <sub>[hang-true.md](deep/hang-true.md), line 111 · C979 · published source: the reference</sub>
- Hirschfelder, "Integration of Stiff Equations," Proceedings of the National Academy of… (figures: 38(3), 1952)  
  <sub>[hang-true.md](deep/hang-true.md), line 113 · C980 · published source: the reference</sub>
- Brewster, "On the communication of the structure of doubly refracting crystals to glass… (figures: 106, 1816)  
  <sub>[hang-true.md](deep/hang-true.md), line 115 · C981 · published source: the reference</sub>
- Tagawa, "Integrated photoelasticity in a soft material: phase retardation, azimuthal… (figures: 161, 2023, 2208.00769)  
  <sub>[hang-true.md](deep/hang-true.md), line 117 · C982 · published source: the reference</sub>
- Zhu, "The superconvergent patch recovery and a posteriori error estimates. Part 1: The… (figures: 1, 33, 1992)  
  <sub>[hang-true.md](deep/hang-true.md), line 119 · C983 · published source: the reference</sub>

### docs/deep/holo-cascade.md

- ① Forwards · 36 steps (figure: 36)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 18 · C984 · defined on the page: `src/lib/engine/fluid`</sub>
- A fluid is easy to push and hard to aim. A flow here is 36 steps on a grid of 128 × 80… (figure: 262,656)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 46 · C985 · defined on the page: `src/lib/engine/fluid`</sub>
- $`\mathbf{w} = T^{\top} V P\,(T\mathbf{u}_k`$  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 54 · C421 · defined on the page: one step of the solver, as fluid/reference.ts states it</sub>
- $`\lambda_{\rho_k} = A^{\top}\lambda_{\rho_{k+1}}`$  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 62 · C422 · defined on the page: the adjoint of that step, derived in fluid/reference.ts and checked by inverse.test.ts</sub>
- $`\nabla\cdot\mathbf{u} = 0`$  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 81 · C043 · defined on the page: incompressibility, the PROJECT pass</sub>
- $`p^{(0)} = 0.8\,p_{\text{prev}}`$ … (figure: 1/4)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 89 · C044 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- The `ADVECT` shader also applies a dissipation $`d`$: 0.2 /s for velocity, and the… (figure: 0.90)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 93 · C052 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- $`q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 97 · C045 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 101 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- Dye is carried at up to 720.  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 101 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue`…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 101 · C050 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- An attempt costs about two runs of the fluid: 1.7–2.2 times one run in the medians…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C055 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29, several runs</sub>
- On an Apple M4 the ink begins to move a median of 2.4 s after a new word, or 5.5 s when… (figure: 16.7)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C056 · measured (see the methods): `node docs/tools/inverse-proof.mjs time`, Apple M4, 2026-12-29: load average 3, then 6–17 and 27–34</sub>
- A slow GPU steps down through three coarser grids, to 48 × 30 cells and 16 steps, which…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C423 · recomputed from the repository: fluid/writing.ts LEVELS, the last (1,440 cells at 16:10); `tests/writing.test.ts` passes on SwiftShader</sub>
- In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with… (figure: 24)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C051 · recomputed from the repository: fluid/scene.ts passes per frame; HoloCascade.svelte default</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figure: 40)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C057 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>
- After two samples under 40 fps it lowers its grid from 128 cells to 107, 91 or 76, and… (figures: 128, 107, 91, 76)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 105 · C053 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- Is the adjoint right? · central differences in float64, in twelve directions · within 1… (figure: 10)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 113 · C424 · recomputed from the repository: `src/lib/engine/fluid/inverse.test.ts`</sub>
- Do the shaders compute it? · the float64 reference, 48 × 30 cells, every force ·…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 114 · C425 · measured (see the methods): `node docs/tools/inverse-proof.mjs gradient`, Apple M4, 2026-12-29</sub>
- Is the gradient worth its price? · SPSA and a (1+1) evolution strategy, 16 searches in…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 115 · C426 · measured (see the methods): `node docs/tools/inverse-proof.mjs search`, Apple M4, 2026-12-29: loss 60.30 against 664.85 after 132 runs and 520.20 after 240</sub>
- Does the ink spell the word? · macOS Vision reading the last frame of 22 words · 18 read…  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 116 · C427 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29: 8 of 10 and 10 of 12 read, mean correlation 0.962 and 0.960</sub>
- The parameters were tuned while watching ten of those words, of which 8 are read; of… (figure: 10)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 118 · C428 · measured (see the methods): `node docs/tools/inverse-proof.mjs words`, Apple M4, 2026-12-29</sub>
- The loss asks for the right total at every step, and the total still drifts by up to… (figure: 4.2)  
  <sub>[holo-cascade.md](deep/holo-cascade.md), line 122 · C429 · measured (see the methods): the ink channel of the solver's own frames, summed over the ten tuned words: +4.2% at most</sub>

### docs/deep/nine-points.md

- Put nine points on a sheet of paper, and the page finds the machines of four bars whose… (figure: 1,442)  
  <sub>[nine-points.md](deep/nine-points.md), line 5 · C986 · defined on the page: `src/lib/engine/linkage`</sub>
- One machine made up · Led round in circles 1 → 2 → 4 → … → 1,442 (figures: 1, 2, 4, 1,442)  
  <sub>[nine-points.md](deep/nine-points.md), line 18 · C987 · defined on the page: `src/lib/engine/linkage`</sub>
- 1,442 paths from there to here · Is one missing? lead it once more (figure: 1,442)  
  <sub>[nine-points.md](deep/nine-points.md), line 22 · C988 · defined on the page: `src/lib/engine/linkage`</sub>
- The other way round, Alt asked in 1923 for a machine whose pen goes through given… (figure: 1992)  
  <sub>[nine-points.md](deep/nine-points.md), line 43 · C989 · defined on the page: `src/lib/engine/linkage`</sub>
- $`\displaystyle \lvert d + t\,x - a\rvert = \lvert x - a\rvert \quad\Longrightarrow\quad p\,t + q\,\bar t + r = 0, \qquad t\,\bar t = 1`$  
  <sub>[nine-points.md](deep/nine-points.md), line 51 · C990 · defined on the page: `src/lib/engine/linkage`</sub>
- Less than a millimetre of air is too little, and so is a part of more than 300 mm.  
  <sub>[nine-points.md](deep/nine-points.md), line 68 · C991 · defined on the page: `src/lib/engine/linkage`</sub>
- Where nothing is left, Let the points give way looks for the machine whose path comes… (figure: 2,000)  
  <sub>[nine-points.md](deep/nine-points.md), line 70 · C992 · defined on the page: `src/lib/engine/linkage`</sub>
- Each thin line that the machine leaves on the table is its plate at one of 110 moments.  
  <sub>[nine-points.md](deep/nine-points.md), line 72 · C993 · defined on the page: `src/lib/engine/linkage`</sub>
- From letting a point go to all machines takes 1.1–2.7 s on an Apple M4, in the median of… (figures: 3.2–9, 14, 90)  
  <sub>[nine-points.md](deep/nine-points.md), line 76 · C994 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Are they all there? · a count from nothing, that knows no number to reach · 1,442… (figure: 14)  
  <sub>[nine-points.md](deep/nine-points.md), line 86 · C995 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Does any get lost on the way? · 40 sets of nine points by lot · all 1,442 arrive, for…  
  <sub>[nine-points.md](deep/nine-points.md), line 87 · C996 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Is it the right machine? · 40 machines made up by lot, and nine places of each pen · all… (figures: 40, 6, 10)  
  <sub>[nine-points.md](deep/nine-points.md), line 88 · C997 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Does the pen meet the points? · the machine, run by the lengths of its bars · within 7 ×… (figure: 10)  
  <sub>[nine-points.md](deep/nine-points.md), line 89 · C998 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- How many can exist? · the 40 sets by lot · 20 to 74 families, 36 in the median; 7 to 36…  
  <sub>[nine-points.md](deep/nine-points.md), line 90 · C999 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Would a plain way do? · 20,000 starts by lot, each made better step by step · 70 of 84… (figures: 58, 73, 56, 37, 42, 54, 67)  
  <sub>[nine-points.md](deep/nine-points.md), line 91 · C1000 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- The browser tests wait for all 1,442, run the best machine, step through the four lines…  
  <sub>[nine-points.md](deep/nine-points.md), line 93 · C1001 · defined on the page: `src/lib/engine/linkage`</sub>
- Nine points by lot hardly ever belong to a machine that works: for none of the 40 sets… (figures: 1,442, 2,000)  
  <sub>[nine-points.md](deep/nine-points.md), line 97 · C1002 · measured (see the methods): `node docs/tools/points-proof.mjs`, Apple M4, 2027-01-01</sub>
- Alt, "Über die Erzeugung gegebener ebener Kurven mit Hilfe des Gelenkvierecks,"… (figures: 3, 1923, 13–19)  
  <sub>[nine-points.md](deep/nine-points.md), line 101 · C1003 · published source: the reference</sub>
- Sommese, "Complete Solution of the Nine-Point Path Synthesis Problem for Four-Bar… (figures: 114(1), 1992)  
  <sub>[nine-points.md](deep/nine-points.md), line 103 · C1004 · published source: the reference</sub>
- Sommars, "Solving polynomial systems via homotopy continuation and monodromy," IMA… (figure: 2018)  
  <sub>[nine-points.md](deep/nine-points.md), line 105 · C1005 · published source: the reference</sub>
- Roberts, "On Three-bar Motion in Plane Space," Proceedings of the London Mathematical… (figures: 7(1), 1875)  
  <sub>[nine-points.md](deep/nine-points.md), line 107 · C1006 · published source: the reference</sub>
- Levenberg, "A Method for the Solution of Certain Non-Linear Problems in Least Squares,"… (figures: 2, 1944)  
  <sub>[nine-points.md](deep/nine-points.md), line 109 · C1007 · published source: the reference</sub>

### docs/deep/one-cut.md

- Fold a napkin a few times, snip off a corner, and there is a snowflake, or a star if you… (figure: 1998)  
  <sub>[one-cut.md](deep/one-cut.md), line 38 · C1008 · defined on the page: `src/lib/engine/fold`</sub>
- So on the folded sheet, a point at the distance $`d`$ from its edge lies at the height $`\pm d`$… (figure: 0)  
  <sub>[one-cut.md](deep/one-cut.md), line 42 · C1009 · defined on the page: `src/lib/engine/fold`</sub>
- $`\displaystyle y(\mathbf{p}) = \pm\min_{e}\ \mathbf{n}_e\cdot(\mathbf{p}-\mathbf{a}_e), \qquad y = 0\ \text{on every edge}`$  
  <sub>[one-cut.md](deep/one-cut.md), line 46 · C1010 · defined on the page: `src/lib/engine/fold`</sub>
- For the 36 words below, 0.5 to 8.1 s from the word to the first frame, and 1.9 s in the… (figures: 13, 409)  
  <sub>[one-cut.md](deep/one-cut.md), line 72 · C1011 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- Which words can be folded? · 20 in Latin letters and figures, and 17 in Hangul · all but…  
  <sub>[one-cut.md](deep/one-cut.md), line 84 · C1012 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- How many common nouns can be? · 50 in English and 50 in Korean, of one to three… (figures: 50, 47)  
  <sub>[one-cut.md](deep/one-cut.md), line 85 · C1013 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- How many layers does the knife meet? · the same 36 words · 38 to 281  
  <sub>[one-cut.md](deep/one-cut.md), line 86 · C1014 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- How much longer is the outline? · the cut that made it · 16 to 50 times as long  
  <sub>[one-cut.md](deep/one-cut.md), line 87 · C1015 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- Can any outline be folded? · 200 with 5 to 12 corners, drawn by lot · 172 by the…  
  <sub>[one-cut.md](deep/one-cut.md), line 88 · C1016 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- The sheet on the way to the fold passes through itself and gives, by 4 to 6 % on the…  
  <sub>[one-cut.md](deep/one-cut.md), line 94 · C1017 · measured (see the methods): `node docs/tools/fold-proof.mjs`, Apple M4, 2027-01-01</sub>
- Lubiw, "Folding and Cutting Paper," Japan Conference on Discrete and Computational… (figure: 1998)  
  <sub>[one-cut.md](deep/one-cut.md), line 98 · C1018 · published source: the reference</sub>
- Gärtner, "A novel type of skeleton for polygons," Journal of Universal Computer Science… (figures: 1(12), 1995)  
  <sub>[one-cut.md](deep/one-cut.md), line 100 · C1019 · published source: the reference</sub>
- Hayes, "The complexity of flat origami," SODA, 1996. (figure: 1996)  
  <sub>[one-cut.md](deep/one-cut.md), line 102 · C1020 · published source: the reference</sub>
- Sakallah, "GRASP: A New Search Algorithm for Satisfiability," ICCAD, 1996. (figure: 1996)  
  <sub>[one-cut.md](deep/one-cut.md), line 104 · C1021 · published source: the reference</sub>
- Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," Fun with Algorithms, 1998. (figure: 1998)  
  <sub>[one-cut.md](deep/one-cut.md), line 106 · C1022 · published source: the reference</sub>
- Alexa, "As-Rigid-As-Possible Surface Modeling," Symposium on Geometry Processing, 2007. (figure: 2007)  
  <sub>[one-cut.md](deep/one-cut.md), line 108 · C1023 · published source: the reference</sub>

### docs/deep/pieces.md

- Before each one, up to six counters say how likely a 1 is, each going by something else…  
  <sub>[pieces.md](deep/pieces.md), line 51 · C1024 · defined on the page: `src/lib/engine/commission`</sub>
- $`\displaystyle p = \sigma\Bigl(\sum_i w_i \ln\frac{p_i}{1-p_i}\Bigr), \qquad w_i \leftarrow w_i + \eta\,(b - p)\,\ln\frac{p_i}{1-p_i}, \qquad \text{cost} = -\log_2 p(b)`$  
  <sub>[pieces.md](deep/pieces.md), line 55 · C1025 · defined on the page: `src/lib/engine/commission`</sub>
- Behind the cause stand 16 bytes of a SHA-256 over everything before the chunk, the…  
  <sub>[pieces.md](deep/pieces.md), line 63 · C1026 · defined on the page: `src/lib/engine/commission`</sub>
- Pressing a poster does not fade one picture into another. The gas runs its 4,000 steps…  
  <sub>[pieces.md](deep/pieces.md), line 67 · C1027 · defined on the page: `src/lib/engine/commission`</sub>
- Gas · put one marble aside, of about a thousand · 1/4,194,304 to 2.4 of its radius  
  <sub>[pieces.md](deep/pieces.md), line 75 · C1028 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Glass · leave every point of the pane too high or too low · 0.1 to 300 µm  
  <sub>[pieces.md](deep/pieces.md), line 76 · C1029 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Cams · bend waves into the three rims · 3 µm to 10 mm  
  <sub>[pieces.md](deep/pieces.md), line 77 · C1030 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Sound · add noise · −40 to +30 dB  
  <sub>[pieces.md](deep/pieces.md), line 78 · C1031 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Cells · turn cells round · 1 to 128 of them  
  <sub>[pieces.md](deep/pieces.md), line 79 · C1032 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Solid · break off splinters, five cells across · 3 to 10,000 of them  
  <sub>[pieces.md](deep/pieces.md), line 80 · C1033 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Unit tests hold the coder within 3% and fifteen bytes of Shannon's bound, flip single… (figure: 2026)  
  <sub>[pieces.md](deep/pieces.md), line 84 · C1034 · defined on the page: `src/lib/engine/commission`</sub>
- Gas · 11,238 · 99% · 72% · no degree · 1.2 s · 44 ms · 17 · 34 ms  
  <sub>[pieces.md](deep/pieces.md), line 88 · C1035 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Glass · 27,604 · 96% · 21% · degree 5, 10 µm · 0.8 s · 113 ms · 10 · 21 ms  
  <sub>[pieces.md](deep/pieces.md), line 89 · C1036 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Cams · 6,175 · 103% · 13% · degree 5, 0.3 mm · 1.4 s · 36 ms · 17 · 20 ms  
  <sub>[pieces.md](deep/pieces.md), line 90 · C1037 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Sound · 29,991 · 90% · 61% · degree 5, 0 dB · 4.1 s · 112 ms · 14 · 18 ms  
  <sub>[pieces.md](deep/pieces.md), line 91 · C1038 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Cells · 118 · 115% · 41% · degree 6, 32 cells · 0.6 s · 11 ms · 5 · 18 ms  
  <sub>[pieces.md](deep/pieces.md), line 92 · C1039 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Solid · 2,311 · 61% · 1% · degree 7, 3,000 splinters · 3.5 s · 785 ms · 33 · 43 ms  
  <sub>[pieces.md](deep/pieces.md), line 93 · C1040 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- The times are medians on an Apple M4 that was busy with other work, for five of the… (figures: 672, 840, 90, 28)  
  <sub>[pieces.md](deep/pieces.md), line 95 · C1041 · defined on the page: `src/lib/engine/commission`</sub>
- Medians of three words, where 0% is chance…  
  <sub>[pieces.md](deep/pieces.md), line 97 · C1042 · defined on the page: `src/lib/engine/commission`</sub>
- By the engine · 95% · 99% · 93% · 98% · 86% · 95%  
  <sub>[pieces.md](deep/pieces.md), line 101 · C1043 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- The cause of another word · 32% · 34% · 31% · 33% · 32% · 33%  
  <sub>[pieces.md](deep/pieces.md), line 102 · C1044 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- After trial and error · 32% · 42% · 34% · 37% · 37% · 33%  
  <sub>[pieces.md](deep/pieces.md), line 103 · C1045 · measured (see the methods): `node docs/tools/pieces-proof.mjs`, Apple M4, 2027-01-01</sub>
- Put one marble aside by a four-millionth of its radius, and after 4,000 steps most words… (figure: 10)  
  <sub>[pieces.md](deep/pieces.md), line 105 · C1046 · defined on the page: `src/lib/engine/commission`</sub>
- Langdon, "Arithmetic Coding," IBM Journal of Research and Development 23(2), 149–162… (figures: 23, 2, 149, 162, 1979)  
  <sub>[pieces.md](deep/pieces.md), line 113 · C1047 · published source: the reference</sub>
- Mahoney, "Adaptive Weighing of Context Models for Lossless Data Compression," Florida… (figures: 2005, 16)  
  <sub>[pieces.md](deep/pieces.md), line 115 · C1048 · published source: the reference</sub>

### docs/deep/quantum-docs.md

- lcp = handshake + download + parse \* 0.4 · Tokenise → Pratt parse spans on every node (figure: 0.4)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 17 · C1049 · measured (see the methods): counted from the source</sub>
- And a model that only runs forwards answers the wrong question: nobody wants to know… (figure: 180)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 37 · C1050 · measured (see the methods): counted from the source</sub>
- so much as what would… (figure: 180)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 37 · C495 · defined on the page: prose</sub>
- 10 · `a ? b : c` · right  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 45 · C151 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 · `or` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 46 · C152 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 · `and` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 47 · C153 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 · `==` `!=` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 48 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 · `<` `<=` `>` `>=` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 49 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 · `+` `-` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 50 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 · `*` `/` `%` · left  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 51 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 · unary `-a`, `+a`, `not a` · prefix  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 52 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 · `^` · right, above unary  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 53 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- $`\displaystyle \min_{\mathbf{x}} \sum_i \left( \frac{x_i - x_{0,i}}{s_i} \right)^2 \quad \text{with} \quad f(\mathbf{x}) = \text{wanted}, \quad g_j(\mathbf{x}) = g_j(\mathbf{x}_0), \quad \mathbf{l} \le \mathbf{x} \le \mathbf{u}`$  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 69 · C497 · defined on the page: the least-change problem; calc/ask.ts</sub>
- The flowchart shows the 13 cells of the document's sheet.  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 87 · C1051 · measured (see the methods): counted from the source</sub>
- scripts · 180 KB  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 94 · C1052 · measured (see the methods): counted from the source</sub>
- images · 420 KB  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 95 · C1053 · measured (see the methods): counted from the source</sub>
- fonts · 60 KB  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 96 · C1054 · measured (see the methods): counted from the source</sub>
- bandwidth 9 Mbps  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 97 · C1055 · measured (see the methods): counted from the source</sub>
- rtt · 150 ms  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 98 · C1056 · measured (see the methods): counted from the source</sub>
- constant budget 2,500 ms  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 99 · C1057 · measured (see the methods): counted from the source</sub>
- handshake = rtt \* 3  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 101 · C1058 · measured (see the methods): counted from the source</sub>
- download = weight \* 8 / bandwidth  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 102 · C1059 · measured (see the methods): counted from the source</sub>
- parse = scripts \* 1.2  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 103 · C1060 · measured (see the methods): counted from the source</sub>
- lcp = handshake + download + parse \* 0.4  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 104 · C1061 · measured (see the methods): counted from the source</sub>
- $`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 124 · C1062 · measured (see the methods): counted from the source</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" of the page as it opens, which the… (figure: 0.4)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 128 · C1063 · measured (see the methods): counted from the source</sub>
- In Node on an Apple M4, with the code warm, opening a question about lcp, bounds… (figures: 12, 0.10, 1, 6, 50, 300, 160, 364, 112)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 158 · C498 · measured (see the methods): timed by hand with Vitest: three runs, 2026-12-30</sub>
- The source panel reports how many cells were recomputed and how long it took: 12 cells… (figure: 0.10)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 158 · C178 · read off the screenshot: `docs/media/quantum-docs-*.webp` source panel; time depends on the machine</sub>
- With two answers kept, the longest task on the page's own thread fell from 90 ms to none… (figures: 50, 364, 112)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 158 · C556 · measured (see the methods): a drag with weight and parse kept, long tasks before and after, 2026-12-31, Apple M4</sub>
- So with answers kept the proof is a job for a worker (`prove.worker.ts`), sent once the… (figure: 160)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 158 · C1064 · measured (see the methods): counted from the source</sub>
- Three files share 59 cases, and the browser adds its own…  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 162 · C1065 · measured (see the methods): counted from the source</sub>
- `calc.test.ts` has 32 on the sheet.  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 164 · C1066 · measured (see the methods): counted from the source</sub>
- `ask.test.ts` has 15 on the three readings. For 2,000 random formulas the tape gives… (figure: 3,000)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 165 · C1067 · measured (see the methods): counted from the source</sub>
- `question.test.ts` has 12 on whole questions. More than 40,000 points that keep an…  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 166 · C502 · recomputed from the repository: Vitest; calc/question.test.ts</sub>
- Bounds can be wider than the truth, never narrower, given that `Math.exp`, `Math.sin`… (figure: 13)  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 171 · C511 · defined on the page: interval.ts: the margin given to library functions</sub>
- The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one…  
  <sub>[quantum-docs.md](deep/quantum-docs.md), line 171 · C1068 · measured (see the methods): counted from the source</sub>

### docs/deep/relay.md

- Image description: Six engines in two columns, each with two pictures: what it found, in blue, and what… (figures: 88, 99)  
  <sub>[relay.md](deep/relay.md), line 13 · C1069 · read off the screenshot: `docs/media/relay-light.webp`</sub>
- A --> r["The reader knows 67 signs, and not the word… (figure: 67)  
  <sub>[relay.md](deep/relay.md), line 36 · C1070 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- What is passed on is a sheet of 512 × 256 greys.  
  <sub>[relay.md](deep/relay.md), line 51 · C1071 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- Marbles · the gas that comes together there after 4,000 steps · the marbles, once the…  
  <sub>[relay.md](deep/relay.md), line 56 · C1072 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Light · a pane of glass that bends light there · where 600,000 rays land · a dark…  
  <sub>[relay.md](deep/relay.md), line 58 · C1073 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Nobody should take the page's word for it, so somebody else reads. The reader knows how… (figure: 67)  
  <sub>[relay.md](deep/relay.md), line 64 · C1074 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- $`\displaystyle D(x) = \min\Bigl\{\, D(x-1) + \sum_y p(x, y)^2,\ \ \min_{s}\ \bigl[\, D(x - w_s) + \|p_{x,s} - s\|^2 + c \,\bigr] \Bigr\}`$  
  <sub>[relay.md](deep/relay.md), line 68 · C1075 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- What is only a bar may be an I, an l or a 1, and what is only a ring an O or a 0; there… (figures: 100, 0)  
  <sub>[relay.md](deep/relay.md), line 72 · C1076 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- A lap of six engines takes 6.6–10.5 s for nine words on an Apple M4, all of it in a… (figure: 76)  
  <sub>[relay.md](deep/relay.md), line 80 · C1077 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Does a word get through? · LIGHT, Hello, 2026, Quartz, MARBLE, Mk.01, BONES, I and WHAT?…  
  <sub>[relay.md](deep/relay.md), line 91 · C1078 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- How like is it, engine by engine? · the picture it was given · Machine 89–93%, Marbles… (figures: 94–97, 97–100, 98–100, 86–92, 93–96)  
  <sub>[relay.md](deep/relay.md), line 92 · C1079 · measured (see the methods): `node docs/tools/relay-proof.mjs`, Apple M4, 2026-12-31</sub>
- Whether a bar is an I, an l or a 1, and a ring an O or a 0, it can only guess from what…  
  <sub>[relay.md](deep/relay.md), line 99 · C1080 · defined on the page: `src/lib/engine/relay/reader.ts`, picture.ts and stations.ts</sub>
- Otsu, "A Threshold Selection Method from Gray-Level Histograms," IEEE Transactions on… (figures: 9(1), 1979)  
  <sub>[relay.md](deep/relay.md), line 103 · C1081 · published source: the reference</sub>
- Bellman, Dynamic Programming, Princeton University Press, 1957. (figure: 1957)  
  <sub>[relay.md](deep/relay.md), line 105 · C1082 · published source: the reference</sub>

### docs/deep/sense-grid.md

- $`\max(c, c_r) + 1 ,\; w' = w = w_r`$ … (figures: 1, 0)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 45 · C138 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- $`(p,\ 0) ,\; p > w`$ … (figure: 1)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 45 · C137 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the… (figure: 0)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 53 · C144 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8 wall · ms since epoch · base 36 · 9 digits · 9 : · 10-13 counter · base 36 · 4… (figures: 14, 15)  
  <sub>[sense-grid.md](deep/sense-grid.md), lines 61–65 · C145 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- Image description: HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a… (figures: 10, 13, 36, 14, 15)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 75 · C146 · recomputed from the repository: same as C152</sub>
- delta {5,6}  
  <sub>[sense-grid.md](deep/sense-grid.md), line 90 · C407 · defined on the page: an illustrative cell</sub>
- lost (loss 10%)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 91 · C1083 · defined on the page: `src/lib/engine/crdt`</sub>
- delta {7,8}  
  <sub>[sense-grid.md](deep/sense-grid.md), line 92 · C408 · defined on the page: an illustrative cell</sub>
- delivered twice (duplication 5%)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 93 · C1084 · defined on the page: `src/lib/engine/crdt`</sub>
- loop anti-entropy every 1.5 s  
  <sub>[sense-grid.md](deep/sense-grid.md), line 95 · C1085 · defined on the page: `src/lib/engine/crdt`</sub>
- the lost {5,6} arrives  
  <sub>[sense-grid.md](deep/sense-grid.md), line 97 · C409 · defined on the page: the same illustrative cell</sub>
- Pack it into 16 bytes  
  <sub>[sense-grid.md](deep/sense-grid.md), line 162 · C533 · defined on the page: check.ts: WORDS, four of 32 bits</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 3, 18, 402)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 192 · C534 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Clocks learn from messages · 3 · 18 of 402 · A writes 1 with a fast clock. B gets it and… (figures: 2, 1)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 192 · C535 · defined on the page: the numbers of the writes</sub>
- Names settle a tie · 4 · 28 of 2,672 · A and B write at the same time and swap messages.…  
  <sub>[sense-grid.md](deep/sense-grid.md), line 193 · C536 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figures: 4, 78, 2,688)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 194 · C537 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- Deleting leaves a mark · 4 · 78 of 2,688 · A writes 1 and deletes it. The write comes… (figure: 1)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 194 · C538 · defined on the page: the number of the write</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 3,225, 28, 2,672)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 198 · C539 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 1, 2)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 198 · C552 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2,672)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 198 · C553 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figures: 2, 1)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 198 · C554 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Image description: Every order without the rule that names settle a tie. The tree has 3,225 states, and 28… (figure: 2)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 198 · C555 · read off the screenshot: `docs/media/sense-broken-light.webp`</sub>
- Anti-entropy resends the full state, at most 20 × 14 = 280 entries.  
  <sub>[sense-grid.md](deep/sense-grid.md), line 205 · C1086 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-31</sub>
- On an Apple M4, Every order takes 0.9 s for its first question, 130,169 states and… (figures: 548,640, 3.6)  
  <sub>[sense-grid.md](deep/sense-grid.md), line 205 · C540 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- It runs in a worker, and frames stay at a median of 16.7 ms while it does.  
  <sub>[sense-grid.md](deep/sense-grid.md), line 205 · C541 · measured (see the methods): `node docs/tools/order-proof.mjs`, Apple M4, 2026-12-30</sub>
- `crdt.test.ts` has 34 cases.  
  <sub>[sense-grid.md](deep/sense-grid.md), line 209 · C1087 · defined on the page: `src/lib/engine/crdt`</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with…  
  <sub>[sense-grid.md](deep/sense-grid.md), line 209 · C149 · recomputed from the repository: crdt.test.ts</sub>
- Three replicas converge after 35% loss, 20% duplication and a partition, once…  
  <sub>[sense-grid.md](deep/sense-grid.md), line 209 · C150 · recomputed from the repository: crdt.test.ts three-replica test</sub>
- States packed into 16 bytes must be as many as states written out as text, and the…  
  <sub>[sense-grid.md](deep/sense-grid.md), line 211 · C542 · defined on the page: check.ts: WORDS</sub>

### docs/deep/sonic-orbit.md

- Diagram description: A 25 ms timer asks the audio engine which steps fall in the next… (figures: 95, 120)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 45 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Participant: setInterval 25 ms  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 46 · C099 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 54 · C100 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 57 · C101 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms and the groove still holds  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 64 · C102 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- $`\displaystyle V(t, f)`$ (figure: 2)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 77 · C633 · defined on the page: formula</sub>
- Its 24,576 samples are moved together to make the sum of $`(P - \text{drawing})^2`$ over 131,584 places as small…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 81 · C634 · defined on the page: picture.ts: LENGTH, FRAMES × PITCHES</sub>
- Seen through a bell, a sound's picture is an analytic function in disguise, and such a… (figure: 1)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 85 · C594 · defined on the page: area 1 in the time–frequency plane</sub>
- the display formula at this line (figures: 2, 1)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 89 · C595 · defined on the page: formula</sub>
- Squares give $`\beta = 1.1803`$. Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figures: 1.1803, 1.1596)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 93 · C596 · defined on the page: find.test.ts: knows what a lattice of holes leaves</sub>
- Triangles give 1.1596, the least of any lattice, and so a miss of 37.1%. (figure: 37.1)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 93 · C597 · defined on the page: find.test.ts: missOfLattice()</sub>
- It asks only for the overtones 3 to 24 of the A at 110 Hz, with silence between them.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 95 · C598 · defined on the page: picture.ts: LOWEST, HIGHEST, NOTE</sub>
- Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a… (figures: 1, 3.5, 0, 3.2)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 99 · C082 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- Voices: The bell is two-operator FM: a sine modulator at 3.5 times the carrier frequency…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 101 · C093 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 101 · C094 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- $`f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)`$ … (figures: 2, 2.2)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 105 · C095 · recomputed from the repository: audio/engine.ts bell</sub>
- Two clocks: Following Chris Wilson's A Tale of Two Clocks, a timer fires every 25 ms. It… (figure: 120)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 109 · C096 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figures: 60, 4)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 109 · C097 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0 (figure: 0)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 109 · C116 · defined on the page: the index the formula uses</sub>
- $`\text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}`$ … (figure: 1)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 113 · C098 · recomputed from the repository: audio/engine.ts #schedule</sub>
- The windows overlap, so a tick up to 95 ms late (look-ahead minus one tick) leaves no gap.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 119 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$)… (figures: 60, 25)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 119 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- The chart shows the first ticks at the default 112 BPM, with swing at 0 so the… (figures: 60, 4, 112, 134)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 121 · C1088 · defined on the page: `src/lib/engine/audio`</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once and schedules step i =… (figures: 0, 60)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 132 · C112 · recomputed from the repository: same as C113</sub>
- Diagram description: Times from the first Play. start() opens a 120 ms window at once… (figure: 95)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 132 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Chart title: Look-ahead windows at 112 BPM, swing 0  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 133 · C1089 · defined on the page: `src/lib/engine/audio`</sub>
- Windows · 120 ms · start() at 0 (0, 120ms) · tick at 25 (25, 120ms) · tick at 50 (50… (figures: 120, 75, 100, 200, 220, 225)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), lines 137–143 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() :milestone, 60, 0ms  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 145 · C1090 · defined on the page: `src/lib/engine/audio`</sub>
- i = 1, scheduled by tick 75 :milestone, 194, 0ms  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 146 · C1091 · defined on the page: `src/lib/engine/audio`</sub>
- i = 2, scheduled by tick 225 :milestone, 328, 0ms  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 147 · C1092 · defined on the page: `src/lib/engine/audio`</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 158 · C115 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of the…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 160 · C1093 · defined on the page: `src/lib/engine/audio`</sub>
- kick E(4,16) x... x... x... x...  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 164 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- hat E(9,16), rotated 2 x.x. x.xx .x.x .xx.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 165 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bass E(5,16), seeded rotation ..x. .x.. x..x ..x.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 166 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- bell E(6,16), seeded rotation .x.. x..x .x.. x..x  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 167 · C120 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Orbits: Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 170 · C121 · recomputed from the repository: orbit.ts seeds</sub>
- $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every… (figure: 7)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 170 · C122 · recomputed from the repository: orbit.ts VERTEX; orbit.ts pulse decay</sub>
- $`\displaystyle \begin{aligned} \omega &= 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)\\ \theta &= 2\pi\varphi + \omega t\\ r &= (0.16 + 0.84s)\\ &\quad \times \bigl(1 + 0.22E + 0.08P(1 - s)\bigr) \end{aligned}`$  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 174 · C1094 · defined on the page: `src/lib/engine/audio`</sub>
- While the word plays, it looks at the newest samples with 8,192-point transforms, at the…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 182 · C600 · defined on the page: ring.ts: the look at what goes out</sub>
- transforms, at the rate your audio device… (figure: 8,192)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 182 · C599 · defined on the page: ring.ts</sub>
- Kick sine 150 → 42 Hz  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 191 · C083 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise high-pass 7.8 kHz  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 192 · C084 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 194 · C085 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 195 · C086 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus · 0.8  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 196 · C087 · recomputed from the repository: audio/engine.ts</sub>
- send · 0.45  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 197 · C088 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR 3.2 s  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 198 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 199 · C090 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser last 32,768 samples  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 203 · C601 · defined on the page: engine.ts: scope</sub>
- Analyser FFT 512  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 206 · C091 · recomputed from the repository: audio/engine.ts</sub>
- up to 16,384 particles 256-bin spectrum each frame  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 208 · C092 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- A round of the search is 768 transforms of 512 points.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 225 · C602 · defined on the page: find.ts: two pictures' worth of pairs and one back, 256 each</sub>
- On an Apple M4 a sound on every pitch takes 1.4–2.6 s, over 8 words, and one on a single… (figure: 0.2–0)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 225 · C603 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- The WAV file is 49 kB.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 225 · C604 · defined on the page: 44 bytes and 2 for each of 24,576 samples</sub>
- In the score, one `drawArraysInstanced` call draws every particle; the quad's corners… (figure: 256)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 227 · C127 · recomputed from the repository: fftSize/2</sub>
- Diagram description: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to… (figures: 16,384, 45, 1,024)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 233 · C126 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor · 2,048 · 4,096 start · 8,192 · 16,384 full  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 234 · C124 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- Instances. One step right (×2) after two samples at or above 58 fps; one step left (½)… (figure: 45)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 239 · C125 · recomputed from the repository: orbit.ts thresholds</sub>
- On a phone the ladder's ceiling is 8,192 (`SonicOrbit.svelte`).  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 241 · C1095 · defined on the page: `src/lib/engine/audio`</sub>
- `theory.test.ts` checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic shift…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 245 · C129 · recomputed from the repository: theory.test.ts: for k from 1 to n, n to 32</sub>
- An endless sheet is filled as well as known · From phases by lot, a sheet without edges… (figure: 37.1)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 251 · C605 · defined on the page: find.test.ts</sub>
- What you hear is the word · In a browser the word plays through the whole audio graph… (figure: 1.5)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 253 · C606 · defined on the page: sonic.test.ts</sub>
- Another program agrees · `song-proof.mjs` finds 8 words in both voices and has ffmpeg… (figures: 35.4–37, 4.0–10, 3.3)  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 256 · C607 · measured (see the methods): `node docs/tools/song-proof.mjs`, Apple M4, 2026-12-31</sub>
- A letter has edges, so its miss may fall to either side of the 37.1%, which holds for an…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 260 · C608 · defined on the page: find.test.ts</sub>
- Eight letters are all that fit into three seconds and 22 overtones.  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 260 · C609 · defined on the page: picture.ts: LOWEST, HIGHEST</sub>
- In the score, a stall longer than 95 ms can be heard: the scheduler then books steps at…  
  <sub>[sonic-orbit.md](deep/sonic-orbit.md), line 260 · C406 · recomputed from the repository: audio/engine.ts: LOOKAHEAD 0.12 s minus TICK_MS 25</sub>

### docs/deep/surface.md

- Glyph Suite is the exception on its default path: its canvas belongs to a worker, so `host.ts`… (figure: 1/30)  
  <sub>[surface.md](deep/surface.md), line 33 · C1096 · measured (see the methods): counted from the source</sub>
- The time step is clamped to 1/20 s, and the first frame after a sleep counts as 1/60 s.  
  <sub>[surface.md](deep/surface.md), line 37 · C353 · recomputed from the repository: surface.ts: MAX_DT = 1 / 20; dt = 1 / 60 on the first frame; a queued frame after a hidden tab keeps `last`</sub>
- $`\Delta t_0 = \tfrac{1}{60}\,\mathrm{s}`$ … (figures: 1/20, 1, 0)  
  <sub>[surface.md](deep/surface.md), line 41 · C040 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and… (figure: 500)  
  <sub>[surface.md](deep/surface.md), line 45 · C041 · recomputed from the repository: surface.ts</sub>
