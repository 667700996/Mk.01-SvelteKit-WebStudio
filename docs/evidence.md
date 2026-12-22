# Evidence for the README

Every number in [README.md](../README.md) is listed here with the evidence
behind it: a file, a test, a git command, the production build or a
published work. The repository figures were recomputed from that evidence
on the date the README's note gives; the others are defined on the page,
taken from a published source or the GitHub API, or read off a screenshot.

363 claims: 246 recomputed from the repository, 39 defined on the page, 35 published source, 27 measured (see the methods), 9 read from the GitHub API, 5 version in a name, 2 read off the screenshot.

Each entry quotes the README text that holds the figure, then gives its
README line and claim id, the kind of evidence, and where to check it. Line
numbers refer to the README in the same commit as this page.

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

- SvelteKit 2 · Svelte 5 runes  
  <sub>line 16 · C001 · version in a name: `package.json` @sveltejs/kit ^2, svelte ^5</sub>
- badge: Node 22.18+  
  <sub>line 19 · C002 · defined on the page: the Node floor for type stripping, see 04 (no engines field in `package.json`)</sub>
- badge: Svelte 5 runes  
  <sub>line 20 · C003 · version in a name: `package.json` svelte ^5</sub>
- Eight figures: 3,295 lines of engine source, comments included; 15 GLSL shaders; up to…  
  <sub>line 43 · C004 · measured (see the methods): colophon count, orbit.ts count, `package.json`, `node docs/tools/measure-bundle.mjs`, `npx vitest run`, `npx playwright test --list`, `tests/routes.ts`</sub>
- 04 · Quick start runs it locally.  
  <sub>line 66 · C023 · defined on the page: chapter link</sub>
- cited work; the last check was on 2026-12-22.  
  <sub>line 72 · C005 · defined on the page: the date every figure on the page was last recomputed</sub>
- KB means 1,000 bytes; KiB (1,024 bytes) appears only where  
  <sub>line 74 · C024 · defined on the page: unit definitions</sub>

## Demo

- A 22-second walk  
  <sub>line 79 · C006 · recomputed from the repository: `docs/media/demo.webp` frame durations</sub>
- Screen recording, 22 s, plays once  
  <sub>line 82 · C007 · recomputed from the repository: `docs/media/demo.webp` frame durations and loop count 1</sub>
- 960 × 600, 262 frames, 2.3 MB  
  <sub>line 92 · C008 · recomputed from the repository: `docs/media/demo.webp` header and size</sub>

## 01 · At a glance

- SvelteKit 2, mostly prerendered  
  <sub>line 169 · C009 · version in a name: `package.json` @sveltejs/kit ^2</sub>
- mostly prerendered; Svelte 5 runes;  
  <sub>line 169 · C010 · version in a name: `package.json` svelte ^5</sub>
- GPU · 9 fragment shaders  
  <sub>line 178 · C011 · recomputed from the repository: fluid/scene.ts: one `out vec4` per fragment program</sub>
- GPU · 3 fragment shaders  
  <sub>line 179 · C012 · recomputed from the repository: reaction/scene.ts</sub>
- steers up to 16,384 instanced particles audio clock + GPU · 1 program, 2 shaders  
  <sub>line 180 · C013 · recomputed from the repository: orbit.ts count default; one createProgram call</sub>
- A wordmark of 9,000 particles  
  <sub>line 181 · C014 · recomputed from the repository: glyph/host.ts</sub>

## 02 · Why

- ADR 0001, puts the stance  
  <sub>line 192 · C015 · defined on the page: `docs/adr/0001-no-runtime-dependencies.md`</sub>
- has only `devDependencies` (20 packages)  
  <sub>line 198 · C016 · recomputed from the repository: `package.json`</sub>
- 25 seeds × 8 delivery orders × 60 deltas  
  <sub>line 202 · C017 · recomputed from the repository: crdt.test.ts</sub>
- (WCAG 2.2 AA)  
  <sub>line 203 · C018 · version in a name: `tests/a11y.test.ts` tag wcag22aa</sub>

## 03 · Gallery

- which reports 7 cells recomputed in 0.10 ms  
  <sub>line 256 · C180 · read off the screenshot: `docs/media/quantum-docs-`\*.webp</sub>
- the 13-cell formula source  
  <sub>line 256 · C182 · recomputed from the repository: QuantumDocs sheet</sub>
- reading time counted at 220 words a minute  
  <sub>line 306 · C184 · recomputed from the repository: `src/lib/server/content.ts`</sub>

## 04 · Quick start

- Use Node 22.18 or later  
  <sub>line 414 · C019 · defined on the page: Node 22.18 strips types by default (Node release notes); `svelte.config.ts` is TypeScript</sub>
- types without a flag from 22.18 on.  
  <sub>line 416 · C020 · published source: Node.js 22.18.0 release notes: type stripping enabled by default</sub>

## 05 · Installation

- 22.18 or later (CI uses Node 22)  
  <sub>line 436 · C021 · recomputed from the repository: .github/workflows/ci.yml node-version</sub>
- see the note in 04 · Quick start  
  <sub>line 436 · C022 · defined on the page: chapter link</sub>
- \# builds, serves on :4173, runs desktop + Pixel 7  
  <sub>line 452 · C025 · recomputed from the repository: `playwright.config.ts` webServer port and the Pixel 7 project</sub>

## 06 · Usage

- Overlay the column grid (12 columns, 4 on a phone)  
  <sub>line 477 · C026 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte below 48 rem</sub>
- (PgUp and PgDn ×10, Home and End to its limits)  
  <sub>line 480 · C027 · recomputed from the repository: QuantumDocs.svelte key handler</sub>

## 07 · Architecture

- placeholder sized like the default stage (16 / 10, or 4 / 3.4 on a phone).  
  <sub>line 625 · C334 · recomputed from the repository: labs/[slug]/+page.svelte .placeholder-stage; Instrument.svelte defaults</sub>
- arrives; Sonic Orbit on a desktop (16 / 11), Sense Grid on a phone (4 / 5)  
  <sub>line 627 · C335 · recomputed from the repository: SonicOrbit.svelte aspect; SenseGrid.svelte aspectMobile</sub>
- imports the lab chunk, 4.5 KB gzip of its own for Holo Cascade  
  <sub>line 635 · C029 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>
- G-)C: import() its own chunk, 4.5 KB gzip  
  <sub>line 645 · C028 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: Holo Cascade's own chunk</sub>

## 08 · Engines

- core surface, colour, random 237 0 10  
  <sub>line 671 · C030 · recomputed from the repository: colophon method over the top-level surface.ts, color.ts and random.ts (its 'core' group); Vitest per file</sub>
- gl shared by the GPU labs 312 1 2  
  <sub>line 672 · C031 · recomputed from the repository: colophon method over `src/lib/engine/gl`; Vitest per file</sub>
- fluid Holo Cascade 464 9 —  
  <sub>line 673 · C032 · recomputed from the repository: colophon method over `src/lib/engine/fluid`; Vitest per file</sub>
- reaction Flicker Field 283 3 —  
  <sub>line 674 · C033 · recomputed from the repository: colophon method over `src/lib/engine/reaction`; Vitest per file</sub>
- audio Sonic Orbit 592 2 13  
  <sub>line 675 · C034 · recomputed from the repository: colophon method over `src/lib/engine/audio`; Vitest per file</sub>
- glyph Glyph Suite 556 0 5  
  <sub>line 676 · C035 · recomputed from the repository: colophon method over `src/lib/engine/glyph`; Vitest per file</sub>
- crdt Sense Grid 263 0 34  
  <sub>line 677 · C036 · recomputed from the repository: colophon method over `src/lib/engine/crdt`; Vitest per file</sub>
- calc Quantum Docs 588 0 28  
  <sub>line 678 · C037 · recomputed from the repository: colophon method over `src/lib/engine/calc`; Vitest per file</sub>
- `color.ts` has 6 and `random.ts` 4; the 4 search tests  
  <sub>line 680 · C038 · recomputed from the repository: Vitest per file</sub>
- cloc's code-only figure is 2,908  
  <sub>line 680 · C039 · recomputed from the repository: cloc over `src/lib/engine` without tests</sub>

## 8.1 · Surface

- the worker runs its own loop with $`\Delta t`$ clamped to 1/30 s.  
  <sub>line 691 · C040 · recomputed from the repository: glyph.worker.ts</sub>
- the formula at this line  
  <sub>line 701 · C041 · recomputed from the repository: surface.ts MAX_DT and first frame</sub>
- `min(devicePixelRatio, maxDpr ?? 2) × scale`, and the frame rate is sampled every 500 ms.  
  <sub>line 708 · C042 · recomputed from the repository: surface.ts</sub>

## 8.2 · GL toolkit

- \+texel: [1/w, 1/h]  
  <sub>line 782 · C043 · recomputed from the repository: gl/index.ts texel</sub>

## 8.3 · Holo Cascade

- the formula at this line  
  <sub>line 839 · C044 · defined on the page: incompressibility, the PROJECT pass</sub>
- the formula at this line  
  <sub>line 850 · C045 · recomputed from the repository: fluid/scene.ts uValue and JACOBI</sub>
- dissipation $`d`$: 0.2 /s for velocity, and the Dissipation control (0.90 /s by  
  <sub>line 859 · C053 · recomputed from the repository: fluid/scene.ts ADVECT uDissipation; HoloCascade.svelte fade</sub>
- the formula at this line  
  <sub>line 863 · C046 · recomputed from the repository: fluid/scene.ts ADVECT</sub>
- a Lissajous emitter after 2.5 s idle  
  <sub>line 873 · C047 · recomputed from the repository: fluid/scene.ts idle</sub>
- Warm start p ← 0.8 p  
  <sub>line 880 · C048 · recomputed from the repository: fluid/scene.ts</sub>
- `round(128 · √scale)` cells  
  <sub>line 903 · C049 · recomputed from the repository: fluid/scene.ts</sub>
- `min(720, canvas short side) · scale`  
  <sub>line 907 · C050 · recomputed from the repository: fluid/scene.ts</sub>
- rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120°  
  <sub>line 909 · C051 · recomputed from the repository: fluid/scene.ts hue offsets</sub>
- A frame costs iterations + 8 passes, plus two for each splat: 32 at the default 24…  
  <sub>line 913 · C052 · recomputed from the repository: HoloCascade.svelte default and HUD; fluid/scene.ts passes per frame</sub>
- "1.00 · 128  
  <sub>line 926 · C054 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- "0.70 · 107  
  <sub>line 926 · C055 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- "0.50 · 91  
  <sub>line 926 · C056 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- "0.35 · 76  
  <sub>line 926 · C057 · recomputed from the repository: fluid/scene.ts QUALITY and round(128·√scale)</sub>
- One step down after two samples under 40 fps; never back up.  
  <sub>line 931 · C058 · recomputed from the repository: fluid/scene.ts slow counter: two samples under 40</sub>

## 8.4 · Flicker Field

- with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped to $`[0, 1]`$  
  <sub>line 947 · C059 · recomputed from the repository: reaction/scene.ts STEP shader</sub>
- the formula at this line  
  <sub>line 953 · C060 · published source: Gray and Scott (1983); reaction/scene.ts STEP</sub>
- The Laplacian is a 9-point stencil $`L`$.  
  <sub>line 958 · C061 · recomputed from the repository: reaction/scene.ts comment and stencil</sub>
- grid it equals $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and 0.15 against the…  
  <sub>line 960 · C062 · recomputed from the repository: stencil applied to x²+y² (∇² = 4) and D_u, D_v times 0.3</sub>
- the formula at this line  
  <sub>line 964 · C063 · recomputed from the repository: reaction/scene.ts stencil weights</sub>
- F ∈ [0.01, 0.10] across and k ∈ [0.045, 0.070] up  
  <sub>line 975 · C064 · recomputed from the repository: reaction/scene.ts FEED_RANGE, KILL_RANGE</sub>
- inset by 5% on each side  
  <sub>line 976 · C065 · defined on the page: the chart's own inset, applied in the quadrant coordinates below</sub>
- Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300…  
  <sub>line 984 · C078 · recomputed from the repository: presets</sub>
- Mitosis: [0.32, 0.77]  
  <sub>line 988 · C066 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Coral: [0.50, 0.66]  
  <sub>line 989 · C068 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Labyrinth: [0.24, 0.48]  
  <sub>line 990 · C070 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Solitons: [0.25, 0.66]  
  <sub>line 991 · C072 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Worms: [0.73, 0.63]  
  <sub>line 992 · C074 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Bubbles: [0.93, 0.43]  
  <sub>line 993 · C076 · recomputed from the repository: preset (F, k) normalised to the map ranges with a 5% inset</sub>
- Mitosis 0.0367 0.0649  
  <sub>line 998 · C067 · recomputed from the repository: reaction/scene.ts presets</sub>
- Coral 0.0545 0.0620  
  <sub>line 999 · C069 · recomputed from the repository: reaction/scene.ts presets</sub>
- Labyrinth 0.0290 0.0570  
  <sub>line 1000 · C071 · recomputed from the repository: reaction/scene.ts presets</sub>
- Solitons 0.0300 0.0620  
  <sub>line 1001 · C073 · recomputed from the repository: reaction/scene.ts presets</sub>
- Worms 0.0780 0.0610  
  <sub>line 1002 · C075 · recomputed from the repository: reaction/scene.ts presets</sub>
- Bubbles 0.0980 0.0555  
  <sub>line 1003 · C077 · recomputed from the repository: reaction/scene.ts presets</sub>
- Step 9-point L Euler  
  <sub>line 1015 · C079 · recomputed from the repository: reaction/scene.ts</sub>
- pointer brush v → 0.5 u → 0.25  
  <sub>line 1017 · C080 · recomputed from the repository: reaction/scene.ts brush</sub>
- The state texture is `RG32F` wherever the GPU can render to it, and `RG16F`  
  <sub>line 1029 · C081 · recomputed from the repository: reaction/scene.ts precision: RG32F or RG16F</sub>
- Performance. 14 solver steps a frame by default (1–32 on the slider). Under reduced…  
  <sub>line 1034 · C082 · recomputed from the repository: FlickerField.svelte defaults and range; reaction/scene.ts budget</sub>

## 8.5 · Sonic Orbit

- envelope, $`(1 - t)^{3.5}`$, where $`t`$ runs from 0 to 1 across the 3.2 s  
  <sub>line 1054 · C083 · recomputed from the repository: audio/engine.ts impulse(ctx, 3.2, 3.5): (1 - i / length) \*\* decay</sub>
- a sine modulator at 3.5 times the carrier  
  <sub>line 1058 · C094 · recomputed from the repository: audio/engine.ts</sub>
- Its depth peaks at $`2.2f`$ after a 2 ms attack and decays over 0.6 s  
  <sub>line 1059 · C095 · recomputed from the repository: audio/engine.ts envelope(index.gain, time, frequency \* 2.2, 0.002, 0.6)</sub>
- the formula at this line  
  <sub>line 1064 · C096 · recomputed from the repository: audio/engine.ts bell</sub>
- a timer fires every 25 ms. It schedules every step that falls inside the next 120 ms of…  
  <sub>line 1070 · C097 · recomputed from the repository: audio/engine.ts TICK_MS, LOOKAHEAD</sub>
- $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$  
  <sub>line 1072 · C098 · recomputed from the repository: audio/engine.ts stepDuration</sub>
- swing $`\sigma`$ and steps $`i`$ counted from 0  
  <sub>line 1073 · C115 · defined on the page: the index the formula uses</sub>
- the formula at this line  
  <sub>line 1077 · C099 · recomputed from the repository: audio/engine.ts #schedule</sub>
- a main-thread stall of up to 95 ms (the 120 ms look-ahead minus one 25 ms tick)  
  <sub>line 1089 · C104 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- participant T as setInterval 25 ms  
  <sub>line 1090 · C100 · recomputed from the repository: TICK_MS</sub>
- loop while nextTime < currentTime + 120 ms  
  <sub>line 1098 · C101 · recomputed from the repository: LOOKAHEAD</sub>
- nextTime += Δ · (1 ± σ)  
  <sub>line 1101 · C102 · recomputed from the repository: audio/engine.ts swing</sub>
- the main thread can stall for up to 95 ms  
  <sub>line 1108 · C103 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- so a tick up to 95 ms late (look-ahead minus one tick)  
  <sub>line 1111 · C105 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- at the default 112 BPM, with swing at 0 so the arithmetic is plain: one sixteenth note…  
  <sub>line 1113 · C107 · recomputed from the repository: SonicOrbit.svelte tempo; 60/(4·112)</sub>
- `start()` schedules at once, putting the first step ($`i = 0`$) at 60 ms, and the 25 ms timer  
  <sub>line 1115 · C108 · recomputed from the repository: audio/engine.ts start(): now + 0.06</sub>
- so a tick up to 95 ms late leaves no gap.  
  <sub>line 1127 · C106 · recomputed from the repository: LOOKAHEAD − TICK_MS</sub>
- Times from Play. start() opens a 120 ms window at once and schedules step i = 0 at 60 ms  
  <sub>line 1127 · C112 · recomputed from the repository: same as the gantt</sub>
- title Look-ahead windows at 112 BPM, swing 0  
  <sub>line 1128 · C109 · recomputed from the repository: tempo</sub>
- section Look-ahead windows · 120 ms start() at 0 :t0, 0, 120ms tick at 25 :t1, 25, 120ms…  
  <sub>line 1132 · C110 · recomputed from the repository: TICK_MS multiples and LOOKAHEAD</sub>
- i = 0, scheduled by start() :milestone, 60, 0ms i = 1, scheduled by tick 75 :milestone…  
  <sub>line 1140 · C111 · recomputed from the repository: first + i·Δ and the first tick whose window covers it</sub>
- The pad has no pattern: it plays the bar's chord on step 0.  
  <sub>line 1153 · C114 · recomputed from the repository: audio/engine.ts #play: if (step === 0) this.#pad(...)</sub>
- The default score, `patternsFor(0.45, 0x2a)`  
  <sub>line 1155 · C113 · recomputed from the repository: SonicOrbit.svelte defaults</sub>
- E(4,16)  
  <sub>line 1159 · C116 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs` prints `patternsFor(0.45, 0x2a)` from `src/lib/engine/audio/engine.ts`</sub>
- E(9,16) , rotated 2  
  <sub>line 1160 · C117 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- E(5,16) , seeded rotation  
  <sub>line 1161 · C118 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- E(6,16) , seeded rotation  
  <sub>line 1162 · C119 · recomputed from the repository: `npx vite-node docs/tools/default-score.mjs`</sub>
- Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$  
  <sub>line 1165 · C120 · recomputed from the repository: orbit.ts seeds</sub>
- $`E`$ the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$ and $`P`$ the kick's pulse, which jumps to 1 on every…  
  <sub>line 1168 · C121 · recomputed from the repository: orbit.ts VERTEX; SonicOrbit pulse</sub>
- pulse, which jumps to 1 on every kick  
  <sub>line 1169 · C336 · recomputed from the repository: orbit.ts pulse = 1 on kick</sub>
- the formula at this line  
  <sub>line 1175 · C122 · recomputed from the repository: orbit.ts VERTEX</sub>
- Kick sine 150 → 42 Hz  
  <sub>line 1194 · C084 · recomputed from the repository: audio/engine.ts kick</sub>
- Hat noise → high-pass 7.8 kHz  
  <sub>line 1195 · C085 · recomputed from the repository: audio/engine.ts hat</sub>
- Bell 2-op FM ratio 3.5  
  <sub>line 1197 · C086 · recomputed from the repository: audio/engine.ts bell</sub>
- Pad triangles ±7 cents  
  <sub>line 1198 · C087 · recomputed from the repository: audio/engine.ts pad detune</sub>
- bus(["bus · 0.8"])  
  <sub>line 1200 · C088 · recomputed from the repository: audio/engine.ts</sub>
- send(["send · 0.45"])  
  <sub>line 1201 · C089 · recomputed from the repository: audio/engine.ts</sub>
- Convolver procedural IR · 3.2 s  
  <sub>line 1202 · C090 · recomputed from the repository: audio/engine.ts</sub>
- Compressor −18 dB · 4:1  
  <sub>line 1203 · C091 · recomputed from the repository: audio/engine.ts compressor</sub>
- Analyser FFT 512  
  <sub>line 1205 · C092 · recomputed from the repository: audio/engine.ts</sub>
- gpu[["up to 16,384 particles 256-bin spectrum each frame  
  <sub>line 1207 · C093 · recomputed from the repository: orbit.ts count; fftSize / 2</sub>
- so the only per-frame upload is 256  
  <sub>line 1223 · C126 · recomputed from the repository: fftSize/2</sub>
- The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to…  
  <sub>line 1232 · C125 · recomputed from the repository: orbit.ts</sub>
- 1,024 floor"] n2048["2,048"] n4096["4,096 start"] n8192["8,192"] n16384["16,384 full  
  <sub>line 1233 · C123 · recomputed from the repository: orbit.ts MIN/START/count, ×2 steps</sub>
- One step right (×2) after two samples at or above 58 fps; one step left (½) after one…  
  <sub>line 1238 · C124 · recomputed from the repository: orbit.ts thresholds</sub>
- On screens up to 48 rem wide the ladder's ceiling is 8,192  
  <sub>line 1240 · C127 · recomputed from the repository: SonicOrbit.svelte matchMedia</sub>
- Euclidean evenness for every $`k \le n \le 32`$  
  <sub>line 1244 · C128 · recomputed from the repository: theory.test.ts</sub>

## 8.6 · Glyph Suite

- $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the elapsed seconds  
  <sub>line 1263 · C129 · recomputed from the repository: glyph/field.ts curl()</sub>
- the formula at this line  
  <sub>line 1268 · C130 · recomputed from the repository: glyph/field.ts comment</sub>
- the formula at this line  
  <sub>line 1281 · C131 · recomputed from the repository: glyph/field.ts</sub>
- and it is 0 under reduced motion.  
  <sub>line 1287 · C132 · recomputed from the repository: glyph field: turbulence × (reduced ? 0 : 1)</sub>
- W--)M: stats fps, simMs, settled every 500 ms  
  <sub>line 1317 · C133 · recomputed from the repository: glyph.worker.ts</sub>
- Performance. 9,000 particles, or 5,000 on screens up to 48 rem wide.  
  <sub>line 1322 · C134 · recomputed from the repository: glyph/host.ts</sub>
- unit steps on 2², 4², 16² and 64² grids  
  <sub>line 1327 · C135 · recomputed from the repository: hilbert.test.ts</sub>

## 8.7 · Sense Grid

- the formula at this line  
  <sub>line 1354 · C136 · recomputed from the repository: crdt/hlc.ts tick()</sub>
- the formula at this line  
  <sub>line 1361 · C137 · recomputed from the repository: crdt/hlc.ts receive()</sub>
- anti-entropy exchanges full state every 1.5 s  
  <sub>line 1380 · C146 · recomputed from the repository: GOSSIP_MS</sub>
- A->>A: write(3,4) = blue, stamp (w₁, 0, A)  
  <sub>line 1385 · C138 · defined on the page: an illustrative write; the counter starts at 0 (hlc.ts)</sub>
- A-)N: delta 3,4  
  <sub>line 1386 · C139 · defined on the page: same cell as the write above</sub>
- N--xB: lost (loss 10%)  
  <sub>line 1387 · C142 · recomputed from the repository: SenseGrid.svelte loss default</sub>
- B->>B: write(3,4) = red, stamp (w₂, 0, B), w₂ > w₁  
  <sub>line 1388 · C140 · defined on the page: illustrative write</sub>
- B-)N: delta 3,4  
  <sub>line 1389 · C141 · defined on the page: same cell</sub>
- N-)A: delivered twice (duplication 5%)  
  <sub>line 1390 · C143 · recomputed from the repository: SenseGrid.svelte duplicate default</sub>
- A->>A: write(0,0) B->>B: write(9,9)  
  <sub>line 1394 · C144 · defined on the page: illustrative writes during the partition</sub>
- loop anti-entropy every 1.5 s  
  <sub>line 1398 · C145 · recomputed from the repository: SenseGrid.svelte GOSSIP_MS</sub>
- `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the…  
  <sub>line 1411 · C147 · recomputed from the repository: hlc.ts decode of the example</sub>
- 0-8: "wall · ms since epoch · base 36 · 9 digits" 9: ":" 10-13: "counter · base 36 · 4…  
  <sub>line 1420 · C148 · recomputed from the repository: hlc.ts encode padStart(9) and padStart(4)</sub>
- alt="HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a…  
  <sub>line 1432 · C149 · recomputed from the repository: same as the packet diagram</sub>
- at most 20 × 14 = 280 entries  
  <sub>line 1488 · C150 · recomputed from the repository: SenseGrid.svelte COLS, ROWS</sub>
- `crdt.test.ts` has 34 cases.  
  <sub>line 1491 · C151 · recomputed from the repository: vitest</sub>
- For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders  
  <sub>line 1493 · C152 · recomputed from the repository: crdt.test.ts</sub>
- converge after 35% loss, 20% duplication  
  <sub>line 1496 · C153 · recomputed from the repository: crdt.test.ts three-replica test</sub>

## 8.8 · Quantum Docs

- 10 `a ? b : c`  
  <sub>line 1521 · C154 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 20 `or`  
  <sub>line 1522 · C155 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 30 `and`  
  <sub>line 1523 · C156 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 40 `==` `!=`  
  <sub>line 1524 · C157 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 50 `<` `<=` `>` `>=`  
  <sub>line 1525 · C158 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 60 `+` `-`  
  <sub>line 1526 · C159 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 70 `*` `/` `%`  
  <sub>line 1527 · C160 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 80 unary `-a`, `+a`, `not a`  
  <sub>line 1528 · C161 · recomputed from the repository: calc/parser.ts binding powers</sub>
- 90 `^`  
  <sub>line 1529 · C162 · recomputed from the repository: calc/parser.ts binding powers</sub>
- \+ parse \* 0.4  
  <sub>line 1541 · C163 · recomputed from the repository: QuantumDocs.svelte lcp formula</sub>
- The document's sheet has 13 cells.  
  <sub>line 1554 · C164 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and…  
  <sub>line 1561 · C176 · recomputed from the repository: QuantumDocs.svelte</sub>
- scripts(["scripts · 180 KB"])  
  <sub>line 1562 · C166 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- images(["images · 420 KB"])  
  <sub>line 1563 · C167 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- fonts(["fonts · 60 KB"])  
  <sub>line 1564 · C168 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- bandwidth(["bandwidth 9 Mbps"])  
  <sub>line 1565 · C169 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- rtt(["rtt · 150 ms"])  
  <sub>line 1566 · C170 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- budget[/constant budget · 2,500 ms/]  
  <sub>line 1567 · C171 · recomputed from the repository: QuantumDocs.svelte</sub>
- handshake = rtt × 3  
  <sub>line 1569 · C172 · recomputed from the repository: QuantumDocs.svelte</sub>
- download = weight × 8 / bandwidth  
  <sub>line 1570 · C173 · recomputed from the repository: QuantumDocs.svelte</sub>
- parse = scripts × 1.2  
  <sub>line 1571 · C174 · recomputed from the repository: QuantumDocs.svelte</sub>
- lcp = handshake + download + parse × 0.4  
  <sub>line 1572 · C175 · recomputed from the repository: QuantumDocs.svelte</sub>
- the formula at this line  
  <sub>line 1593 · C177 · recomputed from the repository: the sheet's formulas over its defaults</sub>
- That is the "1.12 s … inside the budget, by 1.38 s" in the Quantum Docs screenshot.  
  <sub>line 1603 · C178 · recomputed from the repository: lcp and headroom in seconds</sub>
- 7 cells in 0.10 ms in the Quantum Docs screenshot  
  <sub>line 1639 · C179 · read off the screenshot: `docs/media/quantum-docs-`\*.webp source panel; time depends on the machine</sub>
- $`V'`$; at 13 cells that doesn't show.  
  <sub>line 1643 · C165 · recomputed from the repository: QuantumDocs.svelte sheet definition</sub>
- `calc.test.ts` has 28 cases.  
  <sub>line 1645 · C181 · recomputed from the repository: vitest</sub>

## 09 · Data model and formats

- is words ÷ 220.  
  <sub>line 1729 · C183 · recomputed from the repository: `src/lib/server/content.ts`</sub>
- date: "2026-01-31"  
  <sub>line 1734 · C185 · defined on the page: an example front matter</sub>
- 27 entries: 13 pages, 6 labs, 5 journal entries and 3 case studies.  
  <sub>line 1743 · C186 · measured (see the methods): the search.json that `npm run build` prerenders</sub>
- `0mxx2qcw0:0003:A`. It sorts as text in stamp order.  
  <sub>line 1769 · C187 · recomputed from the repository: same example as 8.7</sub>

## 10 · Reference

- `vitest run`: the unit suite, in about 2 s  
  <sub>line 1787 · C188 · read from the GitHub API: `gh run view 50770573784 --json jobs`, step 'npm run test:unit'</sub>
- Pressure iterations 24 1–60  
  <sub>line 1822 · C189 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Pressure iterations"</sub>
- Vorticity confinement 28 0–60  
  <sub>line 1823 · C190 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Vorticity confinement"</sub>
- Dissipation 0.90 /s 0–4, step 0.05  
  <sub>line 1824 · C191 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Dissipation"</sub>
- Splat radius 0.22 0.05–0.8  
  <sub>line 1825 · C192 · recomputed from the repository: HoloCascade.svelte defaults and &lt;Range&gt; for "Splat radius"</sub>
- Feed rate F 0.0367 0.01–0.10, step 0.0005  
  <sub>line 1828 · C193 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Feed rate F"</sub>
- Kill rate k 0.0649 0.045–0.070, step 0.0005  
  <sub>line 1829 · C194 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Kill rate k"</sub>
- Solver steps / frame 14 1–32  
  <sub>line 1830 · C195 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Solver steps / frame"</sub>
- Brush radius 9 texels 3–24  
  <sub>line 1831 · C196 · recomputed from the repository: FlickerField.svelte defaults and &lt;Range&gt; for "Brush radius"</sub>
- Tempo 112 BPM 70–160  
  <sub>line 1834 · C197 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Tempo"</sub>
- Density 0.45 0–1, step 0.05  
  <sub>line 1835 · C198 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Density"</sub>
- Swing 8% 0–30%  
  <sub>line 1836 · C199 · recomputed from the repository: SonicOrbit.svelte defaults and &lt;Range&gt; for "Swing"</sub>
- Weight 720 100–900, step 10  
  <sub>line 1843 · C200 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Weight"</sub>
- Spring tension 34 /s² 2–120  
  <sub>line 1844 · C201 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Spring tension"</sub>
- Curl turbulence 0.35 0–1.5  
  <sub>line 1845 · C202 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Curl turbulence"</sub>
- Velocity kept / s 6% 0.5–60%  
  <sub>line 1846 · C203 · recomputed from the repository: GlyphSuite.svelte defaults and &lt;Range&gt; for "Velocity kept / s"</sub>
- Latency 450 ms 0–2,000 ms  
  <sub>line 1848 · C204 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Latency"</sub>
- Packet loss 10% 0–60%  
  <sub>line 1849 · C205 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Packet loss"</sub>
- Duplication 5% 0–50%  
  <sub>line 1850 · C206 · recomputed from the repository: SenseGrid.svelte defaults and &lt;Range&gt; for "Duplication"</sub>
- `scripts`  
  <sub>line 1855 · C207 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `images`  
  <sub>line 1856 · C208 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `fonts`  
  <sub>line 1857 · C209 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `bandwidth`  
  <sub>line 1858 · C210 · recomputed from the repository: QuantumDocs.svelte inputs</sub>
- `rtt`  
  <sub>line 1859 · C211 · recomputed from the repository: QuantumDocs.svelte inputs</sub>

## 11 · Performance

- each lab adds 10.7–16.7 KB gzip  
  <sub>line 1869 · C212 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- Bytes were measured on 2026-12-22  
  <sub>line 1872 · C213 · defined on the page: date of the bundle measurement</sub>
- gzips each file at level 9.  
  <sub>line 1874 · C214 · recomputed from the repository: `docs/tools/measure-bundle.mjs` gzip level</sub>
- (`#version 300 es`, `new AudioContext`, …) on `/`  
  <sub>line 1882 · C215 · recomputed from the repository: `tests/performance.test.ts` markers</sub>
- Home page JavaScript, uncompressed < 200 KiB (204,800 characters)  
  <sub>line 1883 · C216 · recomputed from the repository: `tests/performance.test.ts`: length &lt; 200 \* 1024</sub>
- < 2,500 ms  
  <sub>line 1885 · C217 · recomputed from the repository: `tests/performance.test.ts` LCP</sub>
- < 0.1  
  <sub>line 1886 · C218 · recomputed from the repository: `tests/performance.test.ts` CLS</sub>
- The home page loads 36 files: 166 KB uncompressed (162 KiB), 70.2 KB gzip.  
  <sub>line 1888 · C219 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: the home page</sub>
- Beyond the 70.2 KB gzip of the home page, Holo Cascade loads 12.9 KB, Flicker Field…  
  <sub>line 1904 · C222 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- y-axis "KB" 0 --> 20  
  <sub>line 1907 · C220 · defined on the page: axis range</sub>
- bar [12.9, 12.9, 16.7, 12.1, 11.9, 10.7]  
  <sub>line 1908 · C221 · measured (see the methods): `node docs/tools/measure-bundle.mjs`: each lab page beyond the home page</sub>
- in KB gzip: Holo Cascade 12.9, Flicker Field 12.9, Sonic Orbit 16.7, Glyph Suite 12.1…  
  <sub>line 1916 · C223 · measured (see the methods): `node docs/tools/measure-bundle.mjs`</sub>
- 163.3 KB of client JavaScript so that every byte is counted once  
  <sub>line 1923 · C224 · measured (see the methods): `node docs/tools/measure-bundle.mjs` all</sub>
- Sankey diagram of 163.3 KB of client JavaScript, gzip: 70.2 KB for the home page and…  
  <sub>line 1927 · C225 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- The measured total is 163.3 KB; the parts are rounded to 0.1 KB, so they add to 163.4.  
  <sub>line 1930 · C236 · measured (see the methods): `node docs/tools/measure-bundle.mjs`; sum of the rounded parts</sub>
- Home page and runtime 70.2  
  <sub>line 1937 · C226 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition; same as the sankey</sub>
- Other pages 47.8  
  <sub>line 1938 · C227 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Lab chunks 45.4  
  <sub>line 1939 · C228 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- shared by two or more labs 9.1  
  <sub>line 1940 · C229 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sonic Orbit 8.0  
  <sub>line 1941 · C230 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Quantum Docs 7.0  
  <sub>line 1942 · C231 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Glyph Suite 6.4  
  <sub>line 1943 · C232 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Sense Grid 5.5  
  <sub>line 1944 · C233 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Flicker Field 4.9  
  <sub>line 1945 · C234 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- Holo Cascade 4.5  
  <sub>line 1946 · C235 · measured (see the methods): `node docs/tools/measure-bundle.mjs` partition</sub>
- `registry.ts` you download one engine, not six  
  <sub>line 1955 · C248 · defined on the page: six entries in `src/lib/components/labs/registry.ts`, each its own `import()`</sub>
- Run 50770573784  
  <sub>line 1958 · C237 · read from the GitHub API: gh run list</sub>
- on `main` (2026-12-21) took 3 min 40 s.  
  <sub>line 1959 · C238 · read from the GitHub API: gh run view 50770573784 createdAt/updatedAt</sub>
- Checkout and setup-node take 10 s from 2 s, npm ci 4 s from 12 s, check 5 s from 16 s…  
  <sub>line 1971 · C243 · read from the GitHub API: `gh run view 50770573784 --json jobs`, the same steps</sub>
- title CI job "verify", run 50770573784 (time from job start)  
  <sub>line 1972 · C239 · read from the GitHub API: gh run view</sub>
- checkout + setup-node :done, 00:00:02, 10s npm ci :done, 00:00:12, 4s  
  <sub>line 1977 · C240 · read from the GitHub API: gh run view steps actions/checkout..npm ci</sub>
- check :s1, 00:00:16, 5s lint :s2, 00:00:21, 5s  
  <sub>line 1980 · C241 · read from the GitHub API: gh run view steps</sub>
- unit tests :u, 00:00:26, 2s playwright install :done, 00:00:28, 37s browser suite ·…  
  <sub>line 1983 · C242 · read from the GitHub API: gh run view steps</sub>
- Unit tests finish 28 s into the job  
  <sub>line 1988 · C244 · read from the GitHub API: `gh run view 50770573784 --json jobs`: unit step start + duration</sub>
- npm run preview # serves the build on :4173  
  <sub>line 1998 · C245 · recomputed from the repository: vite preview default port</sub>
- node docs/tools/measure-bundle.mjs # in a second terminal: bytes per page, gzip level 9  
  <sub>line 1999 · C247 · recomputed from the repository: measure-bundle.mjs</sub>
- gh run view 50770573784 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs  
  <sub>line 2002 · C246 · recomputed from the repository: repository owner</sub>

## 12 · Quality and correctness

- Then Vitest beside the source, 96 tests.  
  <sub>line 2021 · C253 · recomputed from the repository: vitest</sub>
- subgraph Unit["② Vitest · beside the source · 96 tests  
  <sub>line 2026 · C249 · recomputed from the repository: vitest</sub>
- CRDT 25 seeds × 8 orders  
  <sub>line 2028 · C250 · recomputed from the repository: crdt.test.ts</sub>
- Theory Euclid for k ≤ n ≤ 32  
  <sub>line 2028 · C251 · recomputed from the repository: theory.test.ts</sub>
- smoke 200, one h1, no overflow  
  <sub>line 2032 · C252 · recomputed from the repository: `tests/smoke.test.ts`</sub>
- a11y axe on 27 routes  
  <sub>line 2032 · C310 · recomputed from the repository: `tests/routes.ts`</sub>
- The browser suite runs every file on desktop Chrome and on Pixel 7.  
  <sub>line 2044 · C254 · recomputed from the repository: `playwright.config.ts` projects</sub>
- local run on 2026-12-22 gave 218 passed and 10 skipped; its duration depends on the…  
  <sub>line 2045 · C255 · measured (see the methods): `npx playwright test` on 2026-12-22 (Apple M4); CI run 50770573784, e2e step</sub>
- eight keyboard or audio tests don't run on Pixel 7, and two mobile-menu tests don't run…  
  <sub>line 2047 · C256 · recomputed from the repository: the Pixel 7 device in `playwright.config.ts`; the eight and two are the `test.skip` calls in `tests/interactions.test.ts` and `tests/labs.test.ts`:101, and `npx playwright test` reports 10 skipped</sub>
- `a11y.test.ts` 108  
  <sub>line 2052 · C257 · recomputed from the repository: npx playwright test --list</sub>
- `smoke.test.ts` 58  
  <sub>line 2053 · C258 · recomputed from the repository: npx playwright test --list</sub>
- `interactions.test.ts` 30  
  <sub>line 2054 · C259 · recomputed from the repository: npx playwright test --list</sub>
- `labs.test.ts` 16  
  <sub>line 2055 · C260 · recomputed from the repository: npx playwright test --list</sub>
- `performance.test.ts` 6  
  <sub>line 2056 · C261 · recomputed from the repository: npx playwright test --list</sub>
- `seo.test.ts` 6  
  <sub>line 2057 · C262 · recomputed from the repository: npx playwright test --list</sub>
- `contact.test.ts` 4  
  <sub>line 2058 · C263 · recomputed from the repository: npx playwright test --list</sub>
- All, on both devices 228  
  <sub>line 2059 · C264 · recomputed from the repository: npx playwright test --list</sub>
- each of the 27 routes in `tests/routes.ts` returns 200  
  <sub>line 2063 · C265 · recomputed from the repository: `tests/routes.ts`; smoke status</sub>
- Unknown routes return the 404 page.  
  <sub>line 2065 · C266 · recomputed from the repository: `tests/smoke.test.ts`</sub>

## 13 · Accessibility

- on the 27 routes of `tests/routes.ts`, in light and dark, on desktop and Pixel 7: 108…  
  <sub>line 2089 · C268 · recomputed from the repository: routes × 2 themes × 2 devices</sub>
- The list covers every page type of the 32 pages; three of the five journal entries and…  
  <sub>line 2092 · C309 · measured (see the methods): `npm run build` pages against `tests/routes.ts`</sub>
- surface (8.1 · Surface)  
  <sub>line 2102 · C269 · defined on the page: chapter link</sub>
- text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11)  
  <sub>line 2107 · C275 · defined on the page: WCAG 2.2 SC 1.4.3 and 1.4.11</sub>
- `--fg` `#0b0b0c` `#f3f3f4`  
  <sub>line 2111 · C270 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-2` `#4b4c52` `#a6a7ad`  
  <sub>line 2112 · C271 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--fg-3` `#6e6f76` `#86878e`  
  <sub>line 2113 · C272 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--accent` `#2450e6` `#7b96ff`  
  <sub>line 2114 · C273 · recomputed from the repository: tokens.css; WCAG relative luminance against --bg</sub>
- `--line-control` `#8b8c93` `#6a6b72` 3.3 / 3.7, controls only  
  <sub>line 2115 · C274 · recomputed from the repository: tokens.css</sub>

## 14 · Design decisions

- ADR 0001  
  <sub>line 2125 · C276 · defined on the page: `docs/adr/0001-`\*.md</sub>
- ADR 0002  
  <sub>line 2126 · C277 · defined on the page: `docs/adr/0002-`\*.md</sub>
- ADR 0003  
  <sub>line 2127 · C278 · defined on the page: `docs/adr/0003-`\*.md</sub>
- ADR 0004  
  <sub>line 2128 · C279 · defined on the page: `docs/adr/0004-`\*.md</sub>
- ADR 0005  
  <sub>line 2129 · C280 · defined on the page: `docs/adr/0005-`\*.md</sub>
- ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count read…  
  <sub>line 2213 · C267 · defined on the page: `docs/adr/0001`…0005</sub>
- one column grid (12 columns, 4 below 48 rem)  
  <sub>line 2219 · C281 · recomputed from the repository: tokens.css --columns; GridOverlay.svelte @media (max-width: 47.99rem)</sub>

## 15 · Lineage

- 1891 · Hilbert  
  <sub>line 2233 · C282 · published source: footnote `[^hilbert]`</sub>
- 1962 · Kahn  
  <sub>line 2234 · C283 · published source: footnote `[^kahn]`</sub>
- 1972 · Tarjan  
  <sub>line 2235 · C284 · published source: footnote `[^tarjan]`</sub>
- 1973 · Pratt  
  <sub>line 2236 · C285 · published source: footnote `[^pratt]`</sub>
- 1973 · Chowning  
  <sub>line 2237 · C286 · published source: footnote `[^chowning]`</sub>
- 1983 · Gray  
  <sub>line 2238 · C287 · published source: footnote `[^grayscott]`</sub>
- 1993 · Pearson  
  <sub>line 2239 · C288 · published source: footnote `[^pearson]`</sub>
- 1999 · Stam  
  <sub>line 2240 · C289 · published source: footnote `[^stam]`</sub>
- 2001 · Fedkiw  
  <sub>line 2241 · C290 · published source: footnote `[^fedkiw]`</sub>
- 2003 · Bjorklund  
  <sub>line 2242 · C291 · published source: footnote `[^bjorklund]`</sub>
- 2005 · Toussaint  
  <sub>line 2243 · C292 · published source: footnote `[^toussaint]`</sub>
- 2011 · Shapiro  
  <sub>line 2244 · C293 · published source: footnote `[^shapiro]`</sub>
- 2013 · Wilson  
  <sub>line 2245 · C294 · published source: footnote `[^wilson]`</sub>
- 2014 · Kulkarni  
  <sub>line 2246 · C295 · published source: footnote `[^kulkarni]`</sub>
- 2020 · Ottosson, OKLab  
  <sub>line 2247 · C296 · published source: footnote `[^ottosson]`</sub>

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

- About 15,000 lines of code in 127 files, of which 2,908 lines of code (3,295 non-blank…  
  <sub>line 2253 · C297 · recomputed from the repository: cloc</sub>
- Counted with cloc 2.12 over git-tracked files.  
  <sub>line 2255 · C298 · recomputed from the repository: cloc --version</sub>
- `src/` without tests 127 14,969  
  <sub>line 2260 · C299 · recomputed from the repository: cloc</sub>
- ↳ Svelte 48 9,556  
  <sub>line 2261 · C300 · recomputed from the repository: cloc</sub>
- ↳ TypeScript 61 4,414  
  <sub>line 2262 · C301 · recomputed from the repository: cloc</sub>
- ↳ CSS 3 585  
  <sub>line 2263 · C302 · recomputed from the repository: cloc</sub>
- ↳ JSON, Markdown, HTML 15 414  
  <sub>line 2264 · C303 · recomputed from the repository: cloc</sub>
- ↳ of which `src/lib/engine` 19 2,908  
  <sub>line 2265 · C304 · recomputed from the repository: cloc</sub>
- Unit tests 8 510  
  <sub>line 2266 · C305 · recomputed from the repository: cloc</sub>
- Browser tests and route list (`tests/`) 8 481  
  <sub>line 2267 · C306 · recomputed from the repository: cloc</sub>
- On top of the code, cloc counts 2,028 blank and 699 comment lines in `src/` (322 and 387…  
  <sub>line 2269 · C307 · recomputed from the repository: cloc</sub>
- ├── routes/ 32 pages  
  <sub>line 2279 · C308 · measured (see the methods): `npm run build`: 30 prerendered pages, plus the server-rendered /blog and /contact</sub>
- 32 pages (6 still template copy)  
  <sub>line 2279 · C337 · measured (see the methods): `npm run build` pages; the six template routes in `src/routes`</sub>

## 17 · Development

- 1 · Engine  
  <sub>line 2336 · C311 · defined on the page: step label</sub>
- 2 · Drive the canvas  
  <sub>line 2336 · C312 · defined on the page: step label</sub>
- 3 · Catalogue  
  <sub>line 2336 · C313 · defined on the page: step label</sub>
- 4 · Component  
  <sub>line 2340 · C314 · defined on the page: step label</sub>
- 5 · Register  
  <sub>line 2340 · C315 · defined on the page: step label</sub>
- 6 · Prove it  
  <sub>line 2340 · C316 · defined on the page: step label</sub>

## 18 · History

- From a first commit with 15 page routes to six lab engines on a shared core, in 285…  
  <sub>line 2396 · C317 · recomputed from the repository: git ls-tree of the first commit; git rev-list --count ac42e1f</sub>
- 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs.…  
  <sub>line 2405 · C325 · recomputed from the repository: git</sub>
- 2025-11-22 : First commit · 75601bf  
  <sub>line 2407 · C318 · recomputed from the repository: git rev-list --max-parents=0</sub>
- 2025-12-12 : svelte.config.ts : 12–16 Dec · 185 commits  
  <sub>line 2410 · C319 · recomputed from the repository: git log --diff-filter=A; commits per day</sub>
- 2025-12-12 : svelte.config.ts  
  <sub>line 2410 · C320 · recomputed from the repository: git log --diff-filter=A</sub>
- 12–16 Dec · 185 commits  
  <sub>line 2411 · C321 · recomputed from the repository: commits per day</sub>
- 2026-10-08 : design tokens  
  <sub>line 2412 · C322 · recomputed from the repository: tokens.css first added</sub>
- 2026-12-16 : CI workflow  
  <sub>line 2415 · C323 · recomputed from the repository: ci.yml first added</sub>
- 2026-12-18 : src/lib/engine · Vitest  
  <sub>line 2416 · C324 · recomputed from the repository: surface.ts first added</sub>
- Commits per month, from `git log --date=format:%Y-%m` at `ac42e1f` (2026-12-21)  
  <sub>line 2420 · C326 · recomputed from the repository: commit date of ac42e1f</sub>
- 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in…  
  <sub>line 2435 · C331 · recomputed from the repository: git</sub>
- title "Commits per month, Nov 2025 – Dec 2026"  
  <sub>line 2436 · C327 · defined on the page: chart range</sub>
- x-axis ["Nov 25", "Dec 25", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"…  
  <sub>line 2437 · C328 · defined on the page: month labels</sub>
- y-axis "commits" 0 --> 220  
  <sub>line 2438 · C329 · defined on the page: axis range</sub>
- line [28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16]  
  <sub>line 2439 · C330 · recomputed from the repository: git log --date=format:%Y-%m at ac42e1f</sub>
- Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from…  
  <sub>line 2447 · C332 · recomputed from the repository: git</sub>

## 19 · Roadmap

- real domain. `mk1.studio` did not answer on 2026-12-22.  
  <sub>line 2459 · C340 · measured (see the methods): `curl -L https://mk1.studio` got no answer (000) on 2026-12-22</sub>
- commissions / 2026", [`+page.svelte`]  
  <sub>line 2471 · C345 · published source: `src/routes/+page.svelte`: 'Open to exceptional teams and selected commissions / 2026'</sub>
- studio hours and 24-hour reply  
  <sub>line 2475 · C346 · published source: `src/routes/contact/+page.svelte`: 'Usually within 24 hours'</sub>
- `docs/audit.md` targets ≥ 95 in every category.  
  <sub>line 2493 · C339 · recomputed from the repository: `docs/audit.md`</sub>

## 20 · FAQ and troubleshooting

- (8.2 · GL toolkit)  
  <sub>line 2543 · C341 · defined on the page: chapter link</sub>

## 21 · Glossary

- Digest A 32-bit FNV-1a hash  
  <sub>line 2585 · C338 · recomputed from the repository: lww.ts digest: Math.imul FNV-1a over 32 bits</sub>
- the analyser turns the last 512 samples into 256 frequency bins  
  <sub>line 2589 · C342 · recomputed from the repository: engine.ts fftSize</sub>
- KB, KiB 1,000 bytes; 1,024 bytes  
  <sub>line 2602 · C343 · defined on the page: unit definitions</sub>
- Laplacian The sum of second derivatives, $`\nabla^2`$  
  <sub>line 2604 · C333 · defined on the page: notation</sub>
- the tests check level AA of version 2.2  
  <sub>line 2626 · C344 · recomputed from the repository: `tests/a11y.test.ts` wcag22aa</sub>

## 22 · The Mk series

- where one exists, to the test or measurement that checks it.  
  <sub>line 2638 · C347 · published source: github.com/667700996/Mk.02-React-WebStudio README tagline (line 14, commit 8d1c8973)</sub>

## Licence and credits

- © 2025 Hwan.  
  <sub>line 2647 · C348 · recomputed from the repository: `LICENSE`</sub>
- D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," Mathematische…  
  <sub>line 2664 · C349 · published source: the published work itself (hilbert)</sub>
- A. B. Kahn, "Topological sorting of large networks," Communications of the ACM 5(11)…  
  <sub>line 2666 · C350 · published source: the published work itself (kahn)</sub>
- R. Tarjan, "Depth-first search and linear graph algorithms," SIAM Journal on Computing…  
  <sub>line 2668 · C351 · published source: the published work itself (tarjan)</sub>
- V. R. Pratt, "Top Down Operator Precedence," POPL, 1973. Cited in `parser.ts`.  
  <sub>line 2670 · C352 · published source: the published work itself (pratt)</sub>
- P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred…  
  <sub>line 2672 · C353 · published source: the published work itself (grayscott)</sub>
- J. E. Pearson, "Complex Patterns in a Simple System," Science 261, 1993. The presets are…  
  <sub>line 2674 · C354 · published source: the published work itself (pearson)</sub>
- J. Stam, "Stable Fluids," SIGGRAPH, 1999. Cited in `fluid/scene.ts`.  
  <sub>line 2676 · C355 · published source: the published work itself (stam)</sub>
- R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," SIGGRAPH, 2001. Cited…  
  <sub>line 2678 · C356 · published source: the published work itself (fedkiw)</sub>
- E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS…  
  <sub>line 2680 · C357 · published source: the published work itself (bjorklund)</sub>
- G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," BRIDGES…  
  <sub>line 2682 · C358 · published source: the published work itself (toussaint)</sub>
- M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data…  
  <sub>line 2684 · C359 · published source: the published work itself (shapiro)</sub>
- C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks…  
  <sub>line 2686 · C360 · published source: the published work itself (wilson)</sub>
- J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation,"…  
  <sub>line 2688 · C361 · published source: the published work itself (chowning)</sub>
- B. Ottosson, "A perceptual color space for image processing," 2020. Cited in `color.ts`.  
  <sub>line 2690 · C362 · published source: the published work itself (ottosson)</sub>
- S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks,"…  
  <sub>line 2692 · C363 · published source: the published work itself (kulkarni)</sub>
