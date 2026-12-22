# Evidence for the README

Every number in [README.md](../README.md) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. Each figure was recomputed from that evidence on the date
the README's note gives.

360 claims: 246 recomputed from the repository, 38 defined on the page, 33 published source, 27 measured (see the methods), 9 read from the GitHub API, 5 version in a name, 2 read off the screenshot.

Each entry gives the value, the README text it sits in, the README line and
claim id, the kind of evidence, and where to check it. Line numbers refer to
the README in the same commit as this page.

## How the measured figures were taken

- **Machine.** macOS on an Apple M4, Node 22.18.0, npm 11.6.0. Two figures
  depend on it: the browser-suite run and Quantum Docs' recompute time in its
  screenshot.
- **Bytes.** `npm run build`, then `npm run preview`. Playwright opens `/`
  and each lab page and records every `.js` request; each file is gzipped at
  level 9. A file a lab requests and the home page doesn't counts as
  "beyond the home page". Chunk hashes change with each build, so totals
  move by a few bytes; the README rounds to 0.1 KB.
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

- **2 5** · SvelteKit 2 · Svelte 5 runes  
  <sub>line 16 · C001 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- **22.18** · !Node 22.18+  
  <sub>line 19 · C002 · defined on the page: the Node floor for type stripping, see 04 (no engines field in `package.json`)</sub>
- **5** · !Svelte 5 runes  
  <sub>line 20 · C003 · version in a name: `package.json` svelte ^5</sub>
- **3,295 15 16,384 0 70 96 228 7 27** · Eight figures: 3,295 lines of engine source, comments included; 15 GLSL shaders; up to 1…  
  <sub>line 43 · C004 · measured (see the methods): colophon count, orbit.ts count, `package.json`, `node docs/tools/measure-bundle.mjs`, `npx vitest run`, `npx playwright test --list`, `tests/routes.ts`</sub>
- **04 04** · 04 · Quick start runs it locally.  
  <sub>line 64 · C023 · defined on the page: chapter link</sub>
- **2026 12 22** · production build or read from a test run; the last check was on 2026-12-22.  
  <sub>line 69 · C005 · defined on the page: the date every figure on the page was last recomputed</sub>
- **1,000 1,024** · KB means 1,000 bytes; KiB (1,024 bytes) appears only where  
  <sub>line 71 · C024 · defined on the page: unit definitions</sub>

## Demo

- **22** · A 22-second walk  
  <sub>line 76 · C006 · recomputed from the repository: `docs/media/demo.webp` frame durations</sub>
- **22** · Screen recording, 22 s, plays once  
  <sub>line 79 · C007 · recomputed from the repository: `docs/media/demo.webp` frame durations and loop count 1</sub>
- **960 600 262 2.3** · 960 × 600, 262 frames, 2.3 MB  
  <sub>line 89 · C008 · recomputed from the repository: `docs/media/demo.webp` header and size</sub>

## 01 · At a glance

- **2** · SvelteKit 2, mostly prerendered  
  <sub>line 166 · C009 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- **5** · mostly prerendered; Svelte 5 runes;  
  <sub>line 166 · C010 · version in a name: `package.json` svelte ^5</sub>
- **9** · GPU · 9 fragment shaders  
  <sub>line 175 · C011 · recomputed from the repository: fluid/scene.ts: one `out vec4` per fragment program</sub>
- **3** · GPU · 3 fragment shaders  
  <sub>line 176 · C012 · recomputed from the repository: reaction/scene.ts</sub>
- **16,384 1 2** · steers up to 16,384 instanced particles audio clock + GPU · 1 program, 2 shaders  
  <sub>line 177 · C013 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- **9,000** · A wordmark of 9,000 particles  
  <sub>line 178 · C014 · recomputed from the repository: glyph/host.ts</sub>

## 02 · Why

- **0001 0001** · ADR 0001, puts the stance  
  <sub>line 189 · C015 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- **20** · has only devDependencies (20 packages)  
  <sub>line 195 · C016 · recomputed from the repository: `package.json`</sub>
- **25 8 60** · 25 seeds × 8 delivery orders × 60 deltas  
  <sub>line 199 · C017 · recomputed from the repository: crdt.test.ts</sub>
- **2.2** · (WCAG 2.2 AA)  
  <sub>line 200 · C018 · version in a name: `tests/a11y.test.ts` tag wcag22aa</sub>

## 03 · Gallery

- **the statement as a whole** · which reports 7 cells recomputed in 0.10 ms  
  <sub>line 253 · C180 · read off the screenshot: `docs/media/quantum-docs-`\*.webp</sub>
- **the statement as a whole** · the 13-cell formula source  
  <sub>line 253 · C182 · recomputed from the repository: QuantumDocs sheet</sub>
- **220** · reading time counted at 220 words a minute  
  <sub>line 303 · C184 · recomputed from the repository: `src/lib/server/content.ts`</sub>

## 04 · Quick start

- **22.18** · Use Node 22.18 or later  
  <sub>line 411 · C019 · defined on the page: Node 22.18 strips types by default (Node release notes); `svelte.config.ts` is TypeScript</sub>
- **22.18** · types without a flag from 22.18 on.  
  <sub>line 413 · C020 · published source: Node.js 22.18.0 release notes: type stripping enabled by default</sub>

## 05 · Installation

- **22.18 22** · 22.18 or later (CI uses Node 22)  
  <sub>line 433 · C021 · recomputed from the repository: .github/workflows/ci.yml node-version</sub>
- **04 04** · see the note in 04 · Quick start  
  <sub>line 433 · C022 · defined on the page: chapter link</sub>
- **4173 7** · # builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 449 · C025 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>

## 06 · Usage

- **12** · Overlay the 12-column grid  
  <sub>line 474 · C026 · recomputed from the repository: tokens.css --columns</sub>
- **10** · (PgUp and PgDn ×10, Home and End to its limits)  
  <sub>line 477 · C027 · recomputed from the repository: QuantumDocs.svelte key handler</sub>

## 07 · Architecture

- **16 10 4 3.4** · placeholder sized like the default stage (16 / 10, or 4 / 3.4 on a phone).  
  <sub>line 622 · C333 · recomputed from the repository: labs/[slug]/+page.svelte .placeholder-stage; Instrument.svelte defaults</sub>
- **16 11 4 5** · arrives; Sonic Orbit on a desktop (16 / 11), Sense Grid on a phone (4 / 5)  
  <sub>line 624 · C334 · recomputed from the repository: SonicOrbit.svelte aspect; SenseGrid.svelte aspectMobile</sub>
- **4.5** · imports the lab chunk, 4.5 KB gzip of its own for Holo Cascade  
  <sub>line 632 · C029 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>
- **4.5** · G-)C: import() its own chunk, 4.5 KB gzip  
  <sub>line 642 · C028 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>

## 08 · Engines

- **237 0 10** · core surface, colour, random 237 0 10  
  <sub>line 668 · C030 · recomputed from the repository: colophon method over the top-level surface.ts, color.ts and random.ts (its 'core' group); Vitest per file</sub>
- **312 1 2** · gl shared by the GPU labs 312 1 2  
  <sub>line 669 · C031 · recomputed from the repository: colophon method over `src/lib/engine/gl`; Vitest per file</sub>
- **464 9** · fluid Holo Cascade 464 9 —  
  <sub>line 670 · C032 · recomputed from the repository: colophon method over `src/lib/engine/fluid`; Vitest per file</sub>
- **283 3** · reaction Flicker Field 283 3 —  
  <sub>line 671 · C033 · recomputed from the repository: colophon method over `src/lib/engine/reaction`; Vitest per file</sub>
- **592 2 13** · audio Sonic Orbit 592 2 13  
  <sub>line 672 · C034 · recomputed from the repository: colophon method over `src/lib/engine/audio`; Vitest per file</sub>
- **556 0 5** · glyph Glyph Suite 556 0 5  
  <sub>line 673 · C035 · recomputed from the repository: colophon method over `src/lib/engine/glyph`; Vitest per file</sub>
- **263 0 34** · crdt Sense Grid 263 0 34  
  <sub>line 674 · C036 · recomputed from the repository: colophon method over `src/lib/engine/crdt`; Vitest per file</sub>
- **588 0 28** · calc Quantum Docs 588 0 28  
  <sub>line 675 · C037 · recomputed from the repository: colophon method over `src/lib/engine/calc`; Vitest per file</sub>
- **6 4 4** · color.ts has 6 and random.ts 4; the 4 search tests  
  <sub>line 677 · C038 · recomputed from the repository: Vitest per file</sub>
- **2,908** · cloc's code-only figure is 2,908  
  <sub>line 677 · C039 · recomputed from the repository: cloc over `src/lib/engine` without tests</sub>

## 8.1 · Surface

- **the statement as a whole** · the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 688 · C040 · recomputed from the repository: glyph.worker.ts</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 698 · C041 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- **2 500** · min(devicePixelRatio, maxDpr ?? 2) × scale, and the frame rate is sampled every 500 ms.  
  <sub>line 705 · C042 · recomputed from the repository: surface.ts</sub>

## 8.2 · GL toolkit

- **the statement as a whole** · +texel: 1/w, 1/h  
  <sub>line 779 · C043 · recomputed from the repository: gl/index.ts texel</sub>

## 8.3 · Holo Cascade

- **the statement as a whole** · the formula at this line  
  <sub>line 836 · C044 · defined on the page: incompressibility, the PROJECT pass</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 847 · C045 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- **0.2 0.90** · dissipation $`d`$: 0.2 /s for velocity, and the Dissipation control (0.90 /s by  
  <sub>line 856 · C053 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 860 · C046 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- **2.5** · a Lissajous emitter after 2.5 s idle  
  <sub>line 870 · C047 · recomputed from the repository: fluid/scene.ts idle</sub>
- **0.8** · Warm start p ← 0.8 p  
  <sub>line 877 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- **128** · round(128 · √scale) cells  
  <sub>line 900 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- **720** · min(720, canvas short side) · scale  
  <sub>line 904 · C050 · recomputed from the repository: fluid/scene.ts</sub>
- **0 38 −42 74 −86 120** · rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120°  
  <sub>line 906 · C051 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- **8 32 24 10 34** · A frame costs iterations + 8 passes, plus two for each splat: 32 at the default 24 itera…  
  <sub>line 910 · C052 · recomputed from the repository: HoloCascade.svelte default and HUD; fluid/scene.ts passes per frame</sub>
- **1.00 128** · "1.00 · 128  
  <sub>line 923 · C054 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- **0.70 107** · "0.70 · 107  
  <sub>line 923 · C055 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- **0.50 91** · "0.50 · 91  
  <sub>line 923 · C056 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- **0.35 76** · "0.35 · 76  
  <sub>line 923 · C057 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- **40** · One step down after two samples under 40 fps; never back up.  
  <sub>line 928 · C058 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>

## 8.4 · Flicker Field

- **1 0.5 1 0 1** · with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped to $`[0, 1]`$  
  <sub>line 944 · C059 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 950 · C060 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- **9** · The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 955 · C061 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- **0.3 2 0.3 0.15** · grid it equals $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and 0.15 against the t…  
  <sub>line 957 · C062 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 961 · C063 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- **0.01 0.10 0.045 0.070** · F ∈ 0.01, 0.10 across and k ∈ 0.045, 0.070 up  
  <sub>line 972 · C064 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- **5** · inset by 5% on each side  
  <sub>line 973 · C065 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- **the statement as a whole** · Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300…  
  <sub>line 981 · C078 · recomputed from the repository: presets</sub>
- **0.32 0.77** · Mitosis: 0.32, 0.77  
  <sub>line 985 · C066 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.50 0.66** · Coral: 0.50, 0.66  
  <sub>line 986 · C068 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.24 0.48** · Labyrinth: 0.24, 0.48  
  <sub>line 987 · C070 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.25 0.66** · Solitons: 0.25, 0.66  
  <sub>line 988 · C072 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.73 0.63** · Worms: 0.73, 0.63  
  <sub>line 989 · C074 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.93 0.43** · Bubbles: 0.93, 0.43  
  <sub>line 990 · C076 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- **0.0367 0.0649** · Mitosis 0.0367 0.0649  
  <sub>line 995 · C067 · recomputed from the repository: reaction/scene.ts presets</sub>
- **0.0545 0.0620** · Coral 0.0545 0.0620  
  <sub>line 996 · C069 · recomputed from the repository: reaction/scene.ts presets</sub>
- **0.0290 0.0570** · Labyrinth 0.0290 0.0570  
  <sub>line 997 · C071 · recomputed from the repository: reaction/scene.ts presets</sub>
- **0.0300 0.0620** · Solitons 0.0300 0.0620  
  <sub>line 998 · C073 · recomputed from the repository: reaction/scene.ts presets</sub>
- **0.0780 0.0610** · Worms 0.0780 0.0610  
  <sub>line 999 · C075 · recomputed from the repository: reaction/scene.ts presets</sub>
- **0.0980 0.0555** · Bubbles 0.0980 0.0555  
  <sub>line 1000 · C077 · recomputed from the repository: reaction/scene.ts presets</sub>
- **9** · Step 9-point L Euler  
  <sub>line 1012 · C079 · recomputed from the repository: reaction/scene.ts</sub>
- **0.5 0.25** · pointer brush v → 0.5 u → 0.25  
  <sub>line 1014 · C080 · recomputed from the repository: reaction/scene.ts brush</sub>
- **32 16** · > The state texture is RG32F wherever the GPU can render to it, and RG16F  
  <sub>line 1026 · C081 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- **14 1 32 2,400 600 1,200** · Performance. 14 solver steps a frame by default (1–32 on the slider). Under reduced moti…  
  <sub>line 1031 · C082 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>

## 8.5 · Sonic Orbit

- **1 3.5 0 1 3.2** · envelope, $`(1 - t)^{3.5}`$, where $`t`$ runs from 0 to 1 across the 3.2 s  
  <sub>line 1051 · C083 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- **3.5** · a sine modulator at 3.5 times the carrier  
  <sub>line 1055 · C094 · recomputed from the repository: audio/engine.ts</sub>
- **2 2 0.6** · Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s  
  <sub>line 1056 · C095 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 1061 · C096 · recomputed from the repository: audio/engine.ts bell</sub>
- **25 120** · a timer fires every 25 ms. It schedules every step that falls inside the next 120 ms of…  
  <sub>line 1067 · C097 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- **60 4** · $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$  
  <sub>line 1069 · C098 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- **0** · swing $`\sigma`$ and steps $`i`$ counted from 0  
  <sub>line 1070 · C115 · defined on the page: the index the formula uses</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 1074 · C099 · recomputed from the repository: audio/engine.ts #schedule</sub>
- **95 120 25** · a main-thread stall of up to 95 ms (the 120 ms look-ahead minus one 25 ms tick)  
  <sub>line 1086 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- **25** · participant T as setInterval · 25 ms  
  <sub>line 1087 · C100 · recomputed from the repository: TICK_MS</sub>
- **120** · loop while nextTime < currentTime + 120 ms  
  <sub>line 1095 · C101 · recomputed from the repository: LOOKAHEAD</sub>
- **1** · nextTime += Δ · (1 ± σ)  
  <sub>line 1098 · C102 · recomputed from the repository: audio/engine.ts swing</sub>
- **95** · the main thread can stall for up to 95 ms  
  <sub>line 1105 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- **95** · so a tick up to 95 ms late (look-ahead minus one tick)  
  <sub>line 1108 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- **112 0 60 4 112 134** · at the default 112 BPM, with swing at 0 so the arithmetic is plain: one sixteenth note i…  
  <sub>line 1110 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- **0 60 25** · start() schedules at once, putting the first step ($`i = 0`$) at 60 ms, and the 25 ms timer  
  <sub>line 1112 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- **95** · so a tick up to 95 ms late leaves no gap.  
  <sub>line 1124 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- **the statement as a whole** · Times from Play. start() opens a 120 ms window at once and schedules step i = 0 at 60 ms  
  <sub>line 1124 · C112 · recomputed from the repository: same as the gantt</sub>
- **112 0** · title Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1125 · C109 · recomputed from the repository: tempo</sub>
- **the statement as a whole** · section Look-ahead windows · 120 ms start() at 0 :t0, 0, 120ms tick at 25 :t1, 25, 120ms…  
  <sub>line 1129 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- **0 60 1 75 194 2 225 328** · i = 0, scheduled by start() :milestone, 60, 0ms i = 1, scheduled by tick 75 :milestone,…  
  <sub>line 1137 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- **0** · The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1150 · C114 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- **0.45** · The default score, patternsFor(0.45, 0x2a)  
  <sub>line 1152 · C113 · recomputed from the repository: SonicOrbit.svelte defaults</sub>
- **4,16** · E(4,16)  
  <sub>line 1156 · C116 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- **9,16 2** · E(9,16) , rotated 2  
  <sub>line 1157 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- **5,16** · E(5,16) , seeded rotation  
  <sub>line 1158 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- **6,16** · E(6,16) , seeded rotation  
  <sub>line 1159 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- **0 1 0.999 0 0** · Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$  
  <sub>line 1162 · C120 · recomputed from the repository: orbit.ts seeds</sub>
- **0.01 0.7 1.7 1** · $`E`$ the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$ and $`P`$ the kick's pulse, which jumps to 1 on every…  
  <sub>line 1165 · C121 · recomputed from the repository: orbit.ts VERTEX; SonicOrbit pulse</sub>
- **1** · pulse, which jumps to 1 on every kick  
  <sub>line 1166 · C335 · recomputed from the repository: orbit.ts pulse = 1 on kick</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 1171 · C122 · recomputed from the repository: orbit.ts VERTEX</sub>
- **150 42** · kick"Kick sine 150 → 42 Hz"  
  <sub>line 1190 · C084 · recomputed from the repository: audio/engine.ts kick</sub>
- **7.8** · hat"Hat noise → high-pass 7.8 kHz"  
  <sub>line 1191 · C085 · recomputed from the repository: audio/engine.ts hat</sub>
- **2 3.5** · bell"Bell 2-op FM ratio 3.5"  
  <sub>line 1193 · C086 · recomputed from the repository: audio/engine.ts bell</sub>
- **7** · pad"Pad triangles ±7 cents"  
  <sub>line 1194 · C087 · recomputed from the repository: audio/engine.ts pad detune</sub>
- **0.8** · bus("bus · 0.8")  
  <sub>line 1196 · C088 · recomputed from the repository: audio/engine.ts</sub>
- **0.45** · send("send · 0.45")  
  <sub>line 1197 · C089 · recomputed from the repository: audio/engine.ts</sub>
- **3.2** · rev"Convolver procedural IR · 3.2 s"  
  <sub>line 1198 · C090 · recomputed from the repository: audio/engine.ts</sub>
- **−18 4 1** · comp"Compressor −18 dB · 4:1"  
  <sub>line 1199 · C091 · recomputed from the repository: audio/engine.ts compressor</sub>
- **512** · fft"Analyser FFT 512"  
  <sub>line 1201 · C092 · recomputed from the repository: audio/engine.ts</sub>
- **16,384 256** · gpu"up to 16,384 particles 256-bin spectrum each frame"  
  <sub>line 1203 · C093 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- **256** · so the only per-frame upload is 256  
  <sub>line 1219 · C126 · recomputed from the repository: fftSize/2</sub>
- **the statement as a whole** · The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to 16,…  
  <sub>line 1228 · C125 · recomputed from the repository: orbit.ts</sub>
- **1,024 2,048 4,096 8,192 16,384** · n1024"1,024 floor" n2048"2,048" n4096"4,096 start" n8192"8,192" n16384"16,384 full"  
  <sub>line 1229 · C123 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- **2 58 45** · One step right (×2) after two samples at or above 58 fps; one step left (½) after one sa…  
  <sub>line 1234 · C124 · recomputed from the repository: orbit.ts thresholds</sub>
- **48 8,192** · On screens up to 48 rem wide the ladder's ceiling is 8,192  
  <sub>line 1236 · C127 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- **32** · Euclidean evenness for every $`k \le n \le 32`$  
  <sub>line 1240 · C128 · recomputed from the repository: theory.test.ts</sub>

## 8.6 · Glyph Suite

- **the statement as a whole** · $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the elapsed seconds  
  <sub>line 1259 · C129 · recomputed from the repository: glyph/field.ts curl()</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 1264 · C130 · recomputed from the repository: glyph/field.ts comment</sub>
- **24 000** · the formula at this line  
  <sub>line 1277 · C131 · recomputed from the repository: glyph/field.ts</sub>
- **0** · and it is 0 under reduced motion.  
  <sub>line 1283 · C132 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- **500** · W--)M: stats fps, simMs, settled every 500 ms  
  <sub>line 1313 · C133 · recomputed from the repository: glyph.worker.ts</sub>
- **9,000 5,000 48** · Performance. 9,000 particles, or 5,000 on screens up to 48 rem wide.  
  <sub>line 1318 · C134 · recomputed from the repository: glyph/host.ts</sub>
- **the statement as a whole** · unit steps on 2², 4², 16² and 64² grids  
  <sub>line 1323 · C135 · recomputed from the repository: hilbert.test.ts</sub>

## 8.7 · Sense Grid

- **the statement as a whole** · the formula at this line  
  <sub>line 1350 · C136 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- **the statement as a whole** · the formula at this line  
  <sub>line 1357 · C137 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- **the statement as a whole** · anti-entropy exchanges full state every 1.5 s  
  <sub>line 1376 · C146 · recomputed from the repository: GOSSIP_MS</sub>
- **the statement as a whole** · A->>A: write(3,4) = blue, stamp (w₁, 0, A)  
  <sub>line 1381 · C138 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- **the statement as a whole** · A-)N: delta 3,4  
  <sub>line 1382 · C139 · defined on the page: same cell as the write above</sub>
- **10** · N--xB: lost (loss 10%)  
  <sub>line 1383 · C142 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- **the statement as a whole** · B->>B: write(3,4) = orange, stamp (w₂, 0, B), w₂ > w₁  
  <sub>line 1384 · C140 · defined on the page: illustrative write</sub>
- **the statement as a whole** · B-)N: delta 3,4  
  <sub>line 1385 · C141 · defined on the page: same cell</sub>
- **5** · N-)A: delivered twice (duplication 5%)  
  <sub>line 1386 · C143 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- **the statement as a whole** · A->>A: write(0,0) B->>B: write(9,9)  
  <sub>line 1390 · C144 · defined on the page: illustrative writes during the partition</sub>
- **1.5** · loop anti-entropy every 1.5 s  
  <sub>line 1394 · C145 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- **0003 2026 12 21 09 30 0** · 0mxx2qcw0:0003:A is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the cou…  
  <sub>line 1407 · C147 · recomputed from the repository: hlc.ts decode of the example</sub>
- **the statement as a whole** · 0-8: "wall · ms since epoch · base 36 · 9 digits" 9: ":" 10-13: "counter · base 36 · 4 d…  
  <sub>line 1416 · C148 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- **the statement as a whole** · alt="HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a…  
  <sub>line 1428 · C149 · recomputed from the repository: same as the packet diagram</sub>
- **20 14 280** · at most 20 × 14 = 280 entries  
  <sub>line 1484 · C150 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- **34** · crdt.test.ts has 34 cases.  
  <sub>line 1487 · C151 · recomputed from the repository: vitest</sub>
- **25 60** · For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders  
  <sub>line 1489 · C152 · recomputed from the repository: crdt.test.ts</sub>
- **35 20** · converge after 35% loss, 20% duplication  
  <sub>line 1492 · C153 · recomputed from the repository: crdt.test.ts three-replica test</sub>

## 8.8 · Quantum Docs

- **10** · 10 a ? b : c  
  <sub>line 1517 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **20** · 20 or  
  <sub>line 1518 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **30** · 30 and  
  <sub>line 1519 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **40** · 40 == !=  
  <sub>line 1520 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **50** · 50 >=  
  <sub>line 1521 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **60** · 60 + -  
  <sub>line 1522 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **70** · 70 / %  
  <sub>line 1523 · C160 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **80** · 80 unary -a, +a, not a  
  <sub>line 1524 · C161 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **90** · 90  
  <sub>line 1525 · C162 · recomputed from the repository: calc/parser.ts binding powers</sub>
- **0.4** · + parse 0.4"  
  <sub>line 1537 · C163 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- **13** · The document's sheet has 13 cells.  
  <sub>line 1550 · C164 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- **the statement as a whole** · Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and th…  
  <sub>line 1557 · C176 · recomputed from the repository: QuantumDocs.svelte</sub>
- **180** · scripts("scripts · 180 KB")  
  <sub>line 1558 · C166 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **420** · images("images · 420 KB")  
  <sub>line 1559 · C167 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **60** · fonts("fonts · 60 KB")  
  <sub>line 1560 · C168 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **9** · bandwidth("bandwidth 9 Mbps")  
  <sub>line 1561 · C169 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **150** · rtt("rtt · 150 ms")  
  <sub>line 1562 · C170 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **2,500** · budget/constant budget · 2,500 ms/  
  <sub>line 1563 · C171 · recomputed from the repository: QuantumDocs.svelte</sub>
- **3** · handshake"handshake = rtt × 3"  
  <sub>line 1565 · C172 · recomputed from the repository: QuantumDocs.svelte</sub>
- **8** · download"download = weight × 8 / bandwidth"  
  <sub>line 1566 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- **1.2** · parse"parse = scripts × 1.2"  
  <sub>line 1567 · C174 · recomputed from the repository: QuantumDocs.svelte</sub>
- **0.4** · lcp"lcp = handshake + download + parse × 0.4"  
  <sub>line 1568 · C175 · recomputed from the repository: QuantumDocs.svelte</sub>
- **180 420 60 660 150 3 450 660 8 9 587 180 1.2 216 450 587 216 0.4 1123 2500 1123 1377** · the formula at this line  
  <sub>line 1589 · C177 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- **1.12 1.38** · That is the "1.12 s … inside the budget, by 1.38 s" in the screenshot.  
  <sub>line 1599 · C178 · recomputed from the repository: lcp and headroom in seconds</sub>
- **7 0.10** · 7 cells in 0.10 ms in the screenshot above  
  <sub>line 1635 · C179 · read off the screenshot: `docs/media/quantum-docs-`\*.webp source panel; time depends on the machine</sub>
- **13** · $`V'`$; at 13 cells that doesn't show.  
  <sub>line 1639 · C165 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- **28** · calc.test.ts has 28 cases.  
  <sub>line 1641 · C181 · recomputed from the repository: vitest</sub>

## 09 · Data model and formats

- **220** · is words ÷ 220.  
  <sub>line 1725 · C183 · recomputed from the repository: `src/lib/server/content.ts`</sub>
- **the statement as a whole** · date: "2026-01-31"  
  <sub>line 1730 · C185 · defined on the page: an example front matter</sub>
- **27 13 6 5 3** · 27 entries: 13 pages, 6 labs, 5 journal entries and 3 case studies.  
  <sub>line 1739 · C186 · measured (see the methods): the search.json that `npm run build` prerenders</sub>
- **the statement as a whole** · 0mxx2qcw0:0003:A. It sorts as text in stamp order.  
  <sub>line 1765 · C187 · recomputed from the repository: same example as 8.7</sub>

## 10 · Reference

- **2** · vitest run: the unit suite, in about 2 s  
  <sub>line 1783 · C188 · read from the GitHub API: `gh run view 50770573784 --json jobs`, step 'npm run test:unit'</sub>
- **24 1 60** · Pressure iterations 24 1–60  
  <sub>line 1815 · C189 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- **28 0 60** · Vorticity confinement 28 0–60  
  <sub>line 1816 · C190 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- **0.90 0 4 0.05** · Dissipation 0.90 /s 0–4, step 0.05  
  <sub>line 1817 · C191 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- **0.22 0.05 0.8** · Splat radius 0.22 0.05–0.8  
  <sub>line 1818 · C192 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- **0.0367 0.01 0.10 0.0005** · Feed rate F 0.0367 0.01–0.10, step 0.0005  
  <sub>line 1821 · C193 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- **0.0649 0.045 0.070 0.0005** · Kill rate k 0.0649 0.045–0.070, step 0.0005  
  <sub>line 1822 · C194 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- **14 1 32** · Solver steps / frame 14 1–32  
  <sub>line 1823 · C195 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- **9 3 24** · Brush radius 9 texels 3–24  
  <sub>line 1824 · C196 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- **112 70 160** · Tempo 112 BPM 70–160  
  <sub>line 1826 · C197 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- **0.45 0 1 0.05** · Density 0.45 0–1, step 0.05  
  <sub>line 1827 · C198 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- **8 0 30** · Swing 8% 0–30%  
  <sub>line 1828 · C199 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- **720 100 900 10** · Weight 720 100–900, step 10  
  <sub>line 1833 · C200 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- **34 2 120** · Spring tension 34 /s² 2–120  
  <sub>line 1834 · C201 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- **0.35 0 1.5** · Curl turbulence 0.35 0–1.5  
  <sub>line 1835 · C202 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- **6 0.5 60** · Velocity kept / s 6% 0.5–60%  
  <sub>line 1836 · C203 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- **450 0 2,000** · Latency 450 ms 0–2,000 ms  
  <sub>line 1838 · C204 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- **10 0 60** · Packet loss 10% 0–60%  
  <sub>line 1839 · C205 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- **5 0 50** · Duplication 5% 0–50%  
  <sub>line 1840 · C206 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- **180 0 2,000 5** · scripts  
  <sub>line 1843 · C207 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **420 0 5,000 10** · images  
  <sub>line 1844 · C208 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **60 0 400 5** · fonts  
  <sub>line 1845 · C209 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **9 0.5 100 0.5** · bandwidth  
  <sub>line 1846 · C210 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- **150 5 600 5** · rtt  
  <sub>line 1847 · C211 · recomputed from the repository: QuantumDocs.svelte inputs</sub>

## 11 · Performance

- **10.7 16.7** · each lab adds 10.7–16.7 KB gzip  
  <sub>line 1857 · C212 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- **2026 12 22** · > Bytes were measured on 2026-12-22  
  <sub>line 1860 · C213 · defined on the page: date of the bundle measurement</sub>
- **9** · gzips each file at level 9.  
  <sub>line 1862 · C214 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- **300** · (#version 300 es, new AudioContext, …) on /  
  <sub>line 1870 · C215 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- **200 204,800** · Home page JavaScript, uncompressed < 200 KiB (204,800 characters)  
  <sub>line 1871 · C216 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- **2,500** · < 2,500 ms  
  <sub>line 1873 · C217 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- **0.1** · < 0.1  
  <sub>line 1874 · C218 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- **36 166 162 70.2** · The home page loads 36 files: 166 KB uncompressed (162 KiB), 70.2 KB gzip.  
  <sub>line 1876 · C219 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: the home page</sub>
- **the statement as a whole** · Beyond the 70.2 KB gzip of the home page, Holo Cascade loads 12.9 KB, Flicker Field 12.9…  
  <sub>line 1892 · C222 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- **0 20** · y-axis "KB" 0 --> 20  
  <sub>line 1895 · C220 · defined on the page: axis range</sub>
- **12.9 12.9 16.7 12.1 11.9 10.7** · bar 12.9, 12.9, 16.7, 12.1, 11.9, 10.7  
  <sub>line 1896 · C221 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- **12.9 12.9 16.7 12.1 11.9 10.7** · in KB gzip: Holo Cascade 12.9, Flicker Field 12.9, Sonic Orbit 16.7, Glyph Suite 12.1, S…  
  <sub>line 1904 · C223 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- **163.3** · 163.3 KB of client JavaScript so that every byte is counted once  
  <sub>line 1911 · C224 · measured (see the methods): `node docs/tools/measure-bundle.mjs` all</sub>
- **163.3 70.2 47.8 45.4 9.1 8.0 7.0 6.4 5.5 4.9 4.5** · Sankey diagram of 163.3 KB of client JavaScript, gzip: 70.2 KB for the home page and run…  
  <sub>line 1915 · C225 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **163.3 0.1 163.4** · The measured total is 163.3 KB; the parts are rounded to 0.1 KB, so they add to 163.4.  
  <sub>line 1918 · C236 · measured (see the methods): `node docs/tools/measure-bundle.mjs`; sum of the rounded parts</sub>
- **70.2** · Home page and runtime 70.2  
  <sub>line 1925 · C226 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition; same as the sankey</sub>
- **47.8** · Other pages 47.8  
  <sub>line 1926 · C227 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **45.4** · Lab chunks 45.4  
  <sub>line 1927 · C228 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **9.1** · shared by two or more labs 9.1  
  <sub>line 1928 · C229 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **8.0** · Sonic Orbit 8.0  
  <sub>line 1929 · C230 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **7.0** · Quantum Docs 7.0  
  <sub>line 1930 · C231 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **6.4** · Glyph Suite 6.4  
  <sub>line 1931 · C232 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **5.5** · Sense Grid 5.5  
  <sub>line 1932 · C233 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **4.9** · Flicker Field 4.9  
  <sub>line 1933 · C234 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **4.5** · Holo Cascade 4.5  
  <sub>line 1934 · C235 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- **the statement as a whole** · registry.ts you download one engine, not six  
  <sub>line 1943 · C248 · defined on the page: six entries in `src/lib/components/labs/registry.ts`, each its own `import()`</sub>
- **50770573784** · Run 50770573784  
  <sub>line 1946 · C237 · read from the GitHub API: gh run list</sub>
- **2026 12 21 3 40** · on main (2026-12-21) took 3 min 40 s.  
  <sub>line 1947 · C238 · read from the GitHub API: gh run view 50770573784 createdAt/updatedAt</sub>
- **the statement as a whole** · Checkout and setup-node take 10 s from 2 s, npm ci 4 s from 12 s, check 5 s from 16 s, l…  
  <sub>line 1959 · C243 · read from the GitHub API: `gh run view 50770573784 --json jobs`, the same steps</sub>
- **50770573784** · title CI job "verify", run 50770573784 (time from job start)  
  <sub>line 1960 · C239 · read from the GitHub API: gh run view</sub>
- **the statement as a whole** · checkout + setup-node :done, 00:00:02, 10s npm ci :done, 00:00:12, 4s  
  <sub>line 1965 · C240 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- **the statement as a whole** · check :s1, 00:00:16, 5s lint :s2, 00:00:21, 5s  
  <sub>line 1968 · C241 · read from the GitHub API: gh run view steps</sub>
- **the statement as a whole** · unit tests :u, 00:00:26, 2s playwright install :done, 00:00:28, 37s browser suite · buil…  
  <sub>line 1971 · C242 · read from the GitHub API: gh run view steps</sub>
- **28** · Unit tests finish 28 s into the job  
  <sub>line 1976 · C244 · read from the GitHub API: `gh run view 50770573784 --json jobs`: unit step start + duration</sub>
- **4173** · npm run preview # serves the build on :4173  
  <sub>line 1986 · C245 · recomputed from the repository: vite preview default port</sub>
- **9** · node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 1987 · C247 · recomputed from the repository: measure-bundle.mjs</sub>
- **50770573784 667700996** · gh run view 50770573784 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 1990 · C246 · recomputed from the repository: repository owner</sub>

## 12 · Quality and correctness

- **the statement as a whole** · Then Vitest beside the source, 96 tests.  
  <sub>line 2009 · C253 · recomputed from the repository: vitest</sub>
- **96** · subgraph Unit"② Vitest · beside the source · 96 tests"  
  <sub>line 2014 · C249 · recomputed from the repository: vitest</sub>
- **25 8** · crdt"CRDT 25 seeds × 8 orders"  
  <sub>line 2016 · C250 · recomputed from the repository: crdt.test.ts</sub>
- **32** · theory"Theory Euclid for k ≤ n ≤ 32"  
  <sub>line 2016 · C251 · recomputed from the repository: theory.test.ts</sub>
- **200** · smoke"smoke 200, one h1, no overflow"  
  <sub>line 2020 · C252 · recomputed from the repository: `tests/smoke.test.ts`</sub>
- **27** · a11y"a11y axe on 27 routes"  
  <sub>line 2020 · C309 · recomputed from the repository: `tests/routes.ts`</sub>
- **7** · The browser suite runs every file on desktop Chrome and on Pixel 7.  
  <sub>line 2032 · C254 · recomputed from the repository: `playwright.config.ts` projects</sub>
- **2026 12 22 218 10 147** · local run on 2026-12-22 gave 218 passed and 10 skipped; its duration depends on the mach…  
  <sub>line 2033 · C255 · measured (see the methods): `npx playwright test` on 2026-12-22 (Apple M4); CI run 50770573784, e2e step</sub>
- **7** · eight keyboard or audio tests don't run on Pixel 7, and two mobile-menu tests don't run…  
  <sub>line 2035 · C256 · recomputed from the repository: the Pixel 7 device in `playwright.config.ts`; the eight and two are the `test.skip` calls in `tests/interactions.test.ts` and `tests/labs.test.ts`:101, and `npx playwright test` reports 10 skipped</sub>
- **108** · a11y.test.ts 108  
  <sub>line 2040 · C257 · recomputed from the repository: npx playwright test --list</sub>
- **58** · smoke.test.ts 58  
  <sub>line 2041 · C258 · recomputed from the repository: npx playwright test --list</sub>
- **30** · interactions.test.ts 30  
  <sub>line 2042 · C259 · recomputed from the repository: npx playwright test --list</sub>
- **16** · labs.test.ts 16  
  <sub>line 2043 · C260 · recomputed from the repository: npx playwright test --list</sub>
- **6** · performance.test.ts 6  
  <sub>line 2044 · C261 · recomputed from the repository: npx playwright test --list</sub>
- **6** · seo.test.ts 6  
  <sub>line 2045 · C262 · recomputed from the repository: npx playwright test --list</sub>
- **4** · contact.test.ts 4  
  <sub>line 2046 · C263 · recomputed from the repository: npx playwright test --list</sub>
- **228** · All, on both devices 228  
  <sub>line 2047 · C264 · recomputed from the repository: npx playwright test --list</sub>
- **27 200** · each of the 27 routes in tests/routes.ts returns 200  
  <sub>line 2051 · C265 · recomputed from the repository: `tests/routes.ts`; smoke status</sub>
- **404** · Unknown routes return the 404 page.  
  <sub>line 2053 · C266 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## 13 · Accessibility

- **27 7 108** · on the 27 routes of tests/routes.ts, in light and dark, on desktop and Pixel 7: 108 tests.  
  <sub>line 2077 · C268 · recomputed from the repository: routes × 2 themes × 2 devices</sub>
- **32** · The list covers every page type of the 32 pages; three of the five journal entries and t…  
  <sub>line 2080 · C308 · measured (see the methods): `npm run build` pages against `tests/routes.ts`</sub>
- **8.1 8.1 81** · surface (8.1 · Surface)  
  <sub>line 2090 · C269 · defined on the page: chapter link</sub>
- **19.7 17.7** · --fg #0b0b0c #f3f3f4  
  <sub>line 2099 · C270 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- **2 8.6 8.2** · --fg-2 #4b4c52 #a6a7ad  
  <sub>line 2100 · C271 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- **3 5.0 5.5** · --fg-3 #6e6f76 #86878e  
  <sub>line 2101 · C272 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- **6.2 7.2** · --accent #2450e6 #7b96ff  
  <sub>line 2102 · C273 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- **3.3 3.7 1.4 3 1** · --line-control #8b8c93 #6a6b72 3.3 / 3.7, for controls (WCAG 1.4.11 asks 3:1)  
  <sub>line 2103 · C274 · recomputed from the repository: tokens.css; WCAG 1.4.11 non-text contrast</sub>

## 14 · Design decisions

- **0001 0001** · ADR 0001(docs/adr/0001-  
  <sub>line 2113 · C275 · defined on the page: `docs/adr/0001-`\*.md</sub>
- **0002 0002** · ADR 0002(docs/adr/0002-  
  <sub>line 2114 · C276 · defined on the page: `docs/adr/0002-`\*.md</sub>
- **0003 0003** · ADR 0003(docs/adr/0003-  
  <sub>line 2115 · C277 · defined on the page: `docs/adr/0003-`\*.md</sub>
- **0004 0004** · ADR 0004(docs/adr/0004-  
  <sub>line 2116 · C278 · defined on the page: `docs/adr/0004-`\*.md</sub>
- **0005 0005** · ADR 0005(docs/adr/0005-  
  <sub>line 2117 · C279 · defined on the page: `docs/adr/0005-`\*.md</sub>
- **the statement as a whole** · ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count read…  
  <sub>line 2191 · C267 · defined on the page: `docs/adr/0001`…0005</sub>
- **12** · and one 12-column grid  
  <sub>line 2197 · C280 · recomputed from the repository: tokens.css --columns</sub>

## 15 · Lineage

- **1891** · 1891 · Hilbert  
  <sub>line 2211 · C281 · published source: footnote [^hilbert]</sub>
- **1962** · 1962 · Kahn  
  <sub>line 2212 · C282 · published source: footnote [^kahn]</sub>
- **1972** · 1972 · Tarjan  
  <sub>line 2213 · C283 · published source: footnote [^tarjan]</sub>
- **1973** · 1973 · Pratt  
  <sub>line 2214 · C284 · published source: footnote [^pratt]</sub>
- **1973** · 1973 · Chowning  
  <sub>line 2215 · C285 · published source: footnote [^chowning]</sub>
- **1983** · 1983 · Gray  
  <sub>line 2216 · C286 · published source: footnote [^grayscott]</sub>
- **1993** · 1993 · Pearson  
  <sub>line 2217 · C287 · published source: footnote [^pearson]</sub>
- **1999** · 1999 · Stam  
  <sub>line 2218 · C288 · published source: footnote [^stam]</sub>
- **2001** · 2001 · Fedkiw  
  <sub>line 2219 · C289 · published source: footnote [^fedkiw]</sub>
- **2003** · 2003 · Bjorklund  
  <sub>line 2220 · C290 · published source: footnote [^bjorklund]</sub>
- **2005** · 2005 · Toussaint  
  <sub>line 2221 · C291 · published source: footnote [^toussaint]</sub>
- **2011** · 2011 · Shapiro  
  <sub>line 2222 · C292 · published source: footnote [^shapiro]</sub>
- **2013** · 2013 · Wilson  
  <sub>line 2223 · C293 · published source: footnote [^wilson]</sub>
- **2014** · 2014 · Kulkarni  
  <sub>line 2224 · C294 · published source: footnote [^kulkarni]</sub>
- **2020** · 2020 · Ottosson, OKLabottosson  
  <sub>line 2225 · C295 · published source: footnote [^ottosson]</sub>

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

- **15,000 127 2,908 3,295** · About 15,000 lines of source in 127 files, of which 2,908 lines of code (3,295 non-blank…  
  <sub>line 2231 · C296 · recomputed from the repository: cloc</sub>
- **2.12** · Counted with cloc 2.12 over git-tracked files.  
  <sub>line 2233 · C297 · recomputed from the repository: cloc --version</sub>
- **127 14,969** · src/ without tests 127 14,969  
  <sub>line 2238 · C298 · recomputed from the repository: cloc</sub>
- **48 9,556** · ↳ Svelte 48 9,556  
  <sub>line 2239 · C299 · recomputed from the repository: cloc</sub>
- **61 4,414** · ↳ TypeScript 61 4,414  
  <sub>line 2240 · C300 · recomputed from the repository: cloc</sub>
- **3 585** · ↳ CSS 3 585  
  <sub>line 2241 · C301 · recomputed from the repository: cloc</sub>
- **15 414** · ↳ JSON, Markdown, HTML 15 414  
  <sub>line 2242 · C302 · recomputed from the repository: cloc</sub>
- **19 2,908** · ↳ of which src/lib/engine 19 2,908  
  <sub>line 2243 · C303 · recomputed from the repository: cloc</sub>
- **8 510** · Unit tests 8 510  
  <sub>line 2244 · C304 · recomputed from the repository: cloc</sub>
- **8 481** · Browser tests and route list (tests/) 8 481  
  <sub>line 2245 · C305 · recomputed from the repository: cloc</sub>
- **2,028 699 322 387** · On top of the code, cloc counts 2,028 blank and 699 comment lines in src/ (322 and 387 o…  
  <sub>line 2247 · C306 · recomputed from the repository: cloc</sub>
- **32** · ├── routes/ 32 pages  
  <sub>line 2257 · C307 · measured (see the methods): `npm run build`: 30 prerendered pages, plus the server-rendered /blog and /contact</sub>
- **32 6** · 32 pages (6 still template copy)  
  <sub>line 2257 · C336 · measured (see the methods): `npm run build` pages; the six template routes in `src/routes`</sub>

## 17 · Development

- **1** · e"1 · Engine  
  <sub>line 2314 · C310 · defined on the page: step label</sub>
- **2** · s"2 · Drive the canvas  
  <sub>line 2314 · C311 · defined on the page: step label</sub>
- **3** · m"3 · Catalogue  
  <sub>line 2314 · C312 · defined on the page: step label</sub>
- **4** · c"4 · Component  
  <sub>line 2318 · C313 · defined on the page: step label</sub>
- **5** · r"5 · Register  
  <sub>line 2318 · C314 · defined on the page: step label</sub>
- **6** · t"6 · Prove it  
  <sub>line 2318 · C315 · defined on the page: step label</sub>

## 18 · History

- **15 285** · From a first commit with 15 page routes to six lab engines on a shared core, in 285 comm…  
  <sub>line 2374 · C316 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f</sub>
- **the statement as a whole** · 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.…  
  <sub>line 2383 · C324 · recomputed from the repository: git</sub>
- **the statement as a whole** · 2025-11-22 : First commit · 75601bf  
  <sub>line 2385 · C317 · recomputed from the repository: git rev-list --max-parents=0</sub>
- **the statement as a whole** · 2025-12-12 : svelte.config.ts : 12–16 Dec · 185 commits  
  <sub>line 2388 · C318 · recomputed from the repository: git log --diff-filter=A; commits per day</sub>
- **2025 12 12** · 2025-12-12 : svelte.config.ts  
  <sub>line 2388 · C319 · recomputed from the repository: git log --diff-filter=A</sub>
- **12 16 185** · 12–16 Dec · 185 commits  
  <sub>line 2389 · C320 · recomputed from the repository: commits per day</sub>
- **the statement as a whole** · 2026-10-08 : design tokens  
  <sub>line 2390 · C321 · recomputed from the repository: tokens.css first added</sub>
- **the statement as a whole** · 2026-12-16 : CI workflow  
  <sub>line 2393 · C322 · recomputed from the repository: ci.yml first added</sub>
- **the statement as a whole** · 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2394 · C323 · recomputed from the repository: surface.ts first added</sub>
- **2026 12 21** · Commits per month, from git log --date=format:%Y-%m at ac42e1f (2026-12-21)  
  <sub>line 2398 · C325 · recomputed from the repository: commit date of ac42e1f</sub>
- **the statement as a whole** · 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in July…  
  <sub>line 2413 · C330 · recomputed from the repository: git</sub>
- **2025 2026** · title "Commits per month, Nov 2025 – Dec 2026"  
  <sub>line 2414 · C326 · defined on the page: chart range</sub>
- **25 25 26 26** · x-axis "Nov 25", "Dec 25", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"…  
  <sub>line 2415 · C327 · defined on the page: month labels</sub>
- **0 220** · y-axis "commits" 0 --> 220  
  <sub>line 2416 · C328 · defined on the page: axis range</sub>
- **28 205 0 0 0 0 0 0 17 0 0 19 0 16** · line 28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16  
  <sub>line 2417 · C329 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- **28 2025 205 2025 2026 17 19 16 2026** · Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from Ja…  
  <sub>line 2425 · C331 · recomputed from the repository: git</sub>

## 19 · Roadmap

- **1 2026 12 22** · real domain. mk1.studio did not answer on 2026-12-22.  
  <sub>line 2437 · C339 · measured (see the methods): `curl -L https://mk1.studio` got no answer (000) on 2026-12-22</sub>
- **95** · docs/audit.md targets ≥ 95 in every category.  
  <sub>line 2450 · C338 · recomputed from the repository: `docs/audit.md`</sub>

## 20 · FAQ and troubleshooting

- **8.2 82** · (8.2 · GL toolkit)  
  <sub>line 2498 · C340 · defined on the page: chapter link</sub>

## 21 · Glossary

- **32** · Digest A 32-bit FNV-1a hash  
  <sub>line 2540 · C337 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- **512 256** · the analyser turns the last 512 samples into 256 frequency bins  
  <sub>line 2544 · C341 · recomputed from the repository: engine.ts fftSize</sub>
- **1,000 1,024** · KB, KiB 1,000 bytes; 1,024 bytes  
  <sub>line 2557 · C342 · defined on the page: unit definitions</sub>
- **2** · Laplacian The sum of second derivatives, $`\nabla^2`$  
  <sub>line 2559 · C332 · defined on the page: notation</sub>
- **2.2** · the tests check level AA of version 2.2  
  <sub>line 2581 · C343 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## 22 · The Mk series

- **15 19 65,536** · built with Next.js 15 and React 19. Its hero is a 65,536-particle GPU simulation  
  <sub>line 2593 · C344 · published source: github.com/667700996/Mk.02-React-WebStudio README tagline</sub>

## Licence and credits

- **2025** · © 2025 Hwan.  
  <sub>line 2602 · C345 · recomputed from the repository: `LICENSE`</sub>
- **the statement as a whole** · hilbert: D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Math…  
  <sub>line 2614 · C346 · published source: the published work itself (hilbert)</sub>
- **the statement as a whole** · kahn: A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(1…  
  <sub>line 2616 · C347 · published source: the published work itself (kahn)</sub>
- **the statement as a whole** · tarjan: R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Com…  
  <sub>line 2618 · C348 · published source: the published work itself (tarjan)</sub>
- **the statement as a whole** · pratt: V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in parser.ts.  
  <sub>line 2620 · C349 · published source: the published work itself (pratt)</sub>
- **the statement as a whole** · grayscott: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuo…  
  <sub>line 2622 · C350 · published source: the published work itself (grayscott)</sub>
- **the statement as a whole** · pearson: J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The pr…  
  <sub>line 2624 · C351 · published source: the published work itself (pearson)</sub>
- **the statement as a whole** · stam: J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in fluid/scene.ts.  
  <sub>line 2626 · C352 · published source: the published work itself (stam)</sub>
- **the statement as a whole** · fedkiw: R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 200…  
  <sub>line 2628 · C353 · published source: the published work itself (fedkiw)</sub>
- **the statement as a whole** · bjorklund: E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing Sy…  
  <sub>line 2630 · C354 · published source: the published work itself (bjorklund)</sub>
- **the statement as a whole** · toussaint: G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms,…  
  <sub>line 2632 · C355 · published source: the published work itself (toussaint)</sub>
- **the statement as a whole** · shapiro: M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated…  
  <sub>line 2634 · C356 · published source: the published work itself (shapiro)</sub>
- **the statement as a whole** · wilson: C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Ro…  
  <sub>line 2636 · C357 · published source: the published work itself (wilson)</sub>
- **the statement as a whole** · chowning: J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Mod…  
  <sub>line 2638 · C358 · published source: the published work itself (chowning)</sub>
- **the statement as a whole** · ottosson: B. Ottosson, "A perceptual color space for image processing," 2020. Cited in c…  
  <sub>line 2640 · C359 · published source: the published work itself (ottosson)</sub>
- **the statement as a whole** · kulkarni: S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical…  
  <sub>line 2642 · C360 · published source: the published work itself (kulkarni)</sub>
