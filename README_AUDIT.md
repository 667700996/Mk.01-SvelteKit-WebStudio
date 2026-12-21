# README audit

An audit of the previous README, saved as `README.backup.md` (1,412 lines).
Line numbers refer to that file. The evidence for every value is in
[README_FACTS.md](README_FACTS.md).

## 1. Numeric claims

Verdicts: **re-verified** means recomputed or re-run and matching. **Fix** means
the value or the wording is wrong. **Unreproducible** means it can't be measured
in this environment.

| Line(s)     | Claim                                                               | Verdict                 | Evidence / action                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 24, 58      | 96 unit tests                                                       | re-verified             | `npx vitest run`: 8 files, 96 passed                                                                                                                                                                                                    |
| 25, 58      | 228 browser tests (desktop + mobile)                                | re-verified             | `npx playwright test --list`: 228; full run 218 passed, 10 skipped. The README should state the 10 declared skips                                                                                                                       |
| 58          | 324 automated tests                                                 | re-verified             | 96 + 228                                                                                                                                                                                                                                |
| 53          | 3,295 lines of engine code, "(blank lines and tests excluded)"      | re-verified             | Colophon method gives 3,295 non-blank lines, comments included. cloc code-only is 2,908. Label both numbers                                                                                                                             |
| 54          | 15 GLSL shader stages                                               | re-verified             | `void main()` count: fluid 9, reaction 3, audio 2, gl 1                                                                                                                                                                                 |
| 55, 112     | 16,384 particles in one draw call                                   | re-verified             | `orbit.ts` `count = 16384`; one `drawArraysInstanced` per frame. Starts at 4,096 and adapts (should be said near the claim)                                                                                                             |
| 56          | 0 runtime dependencies                                              | re-verified             | `package.json` has no `dependencies`                                                                                                                                                                                                    |
| 57, 932     | 70 KB home JS gzip; 166 KB raw; 36 files                            | re-verified             | `sizes.mjs`: 70,217 B gzip, 166,200 B raw, 36 files                                                                                                                                                                                     |
| 83, 473–474 | 128-cell velocity grid, dye up to 720                               | re-verified             | `fluid/scene.ts` `grid(128)`, `Math.min(720, …)`                                                                                                                                                                                        |
| 472–473     | "24 iterations do the work of many more"                            | fix (wording)           | Warm start is real (`DAMP`, 0.8), but "the work of many more" isn't measured. Reword without the comparison                                                                                                                             |
| 506–508     | Presets "where Pearson charted them"; quadrant axes x = k, y = F    | **fix**                 | The lab's map puts **F on x and k on y** (`FlickerField.svelte` `toX(feed)`, `toY(kill)`). The chart claims "as the lab draws it", so its axes are swapped. Pearson attribution is supported by the code comment `reaction/scene.ts:34` |
| 548–549     | 32-bit state, 16-bit fallback                                       | re-verified             | `reaction/scene.ts` `ctx.fullFloat ? fmt.rg32f : fmt.rg16f`                                                                                                                                                                             |
| 593–594     | 25 ms interval, 120 ms look-ahead                                   | re-verified             | `engine.ts` `TICK_MS = 25`, `LOOKAHEAD = 0.12`, `setInterval`                                                                                                                                                                           |
| 623         | 112 BPM, a sixteenth = 134 ms                                       | re-verified             | default tempo 112 (`SonicOrbit.svelte`); 60 / 112 / 4 = 0.1339 s                                                                                                                                                                        |
| 647         | Euclid verified for every k ≤ n ≤ 32                                | re-verified             | `theory.test.ts` line 28                                                                                                                                                                                                                |
| 651–654     | E(4,16), E(3,8), E(5,16), E(7,16) strings                           | re-verified             | closed form `((i·k) mod n) < k` evaluated                                                                                                                                                                                               |
| 168–173     | 9 / 3 / 2 programs; 9,000 particles; 20 × 14; 13 cells              | re-verified             | shader count; `host.ts` line 39; `SenseGrid.svelte` `COLS = 20`, `ROWS = 14`; `QuantumDocs.svelte` `definitions`                                                                                                                        |
| 823–824     | Kahn 1962, Tarjan 1972                                              | re-verified             | publication years of the cited algorithms                                                                                                                                                                                               |
| 910–911     | home budget: < 200 KB raw, LCP < 2.5 s, CLS < 0.1                   | re-verified             | `tests/performance.test.ts`                                                                                                                                                                                                             |
| 1035–1037   | 25 seeds × 60 deltas × 8 shuffles; 3 replicas, 35 % loss, partition | re-verified             | `crdt.test.ts` lines 85–91, 128–162                                                                                                                                                                                                     |
| 1255        | Node 22.18 or later                                                 | re-verified (reasoning) | `svelte.config.ts` is TypeScript and is loaded without a loader. Node 22.18 unflagged type stripping. CI uses Node 22                                                                                                                   |
| xychart     | lab chunk sizes 12.9, 12.9, 16.7, 12.1, 11.9, 10.7 KB               | re-verified             | `sizes.mjs` "beyond home" column                                                                                                                                                                                                        |
| pie, sankey | module line counts                                                  | re-verified             | colophon method, same as README_FACTS §8                                                                                                                                                                                                |
| packet      | HLC string 9 : 4 : node                                             | re-verified             | `hlc.ts` `encode`                                                                                                                                                                                                                       |
| 1410        | "35 diagrams in 17 Mermaid types"                                   | will change             | recount after rewrite                                                                                                                                                                                                                   |

No figure was unreproducible. The frame rates in the screenshots (60 fps) were
measured on Apple M4 with the Metal ANGLE backend, so the README must label them
as screenshots, not benchmarks.

## 2. Links

| Line | Link                                                                                   | Problem                                                            | Action                                              |
| ---- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| 17   | `https://github.com/299-792-458/…/actions/workflows/ci.yml/badge.svg` and the run link | wrong owner (`299-792-458`)                                        | point both at `667700996/Mk.01-SvelteKit-WebStudio` |
| all  | 27 relative links (`docs/…`, `src/…`, `tests/…`)                                       | none missing (script check: `os.path.exists` on every target)      | keep, re-check after rewrite                        |
| all  | 8 anchor links (`#-the-labs`, …)                                                       | all match GitHub's slug rule (symbol removed, leading hyphen kept) | re-check after rewrite                              |
| —    | Lab pages' "Live demo" and "Source code" URLs (site, not README)                       | placeholders `mk1.dev/experiments/*`, `github.com/your-handle/*`   | report only (source content, not README)            |

## 3. Commands

All commands in the scripts table match `package.json`. `npm run dev` is
documented with port 5173, which is Vite's default (`vite.config.ts` sets no
port). The Playwright browser note matches `playwright.config.ts`. Every
command was run except `dev` and `format`; see README_FACTS §4.

## 4. Diagrams (35 in 17 types)

| #     | Type               | Content                   | Problems found                                                                                        |
| ----- | ------------------ | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| 1     | mindmap            | system overview           | no shared palette; keep                                                                               |
| 2     | block-beta         | layers                    | beta syntax: GitHub support unverified; needs a fallback image                                        |
| 3     | flowchart          | content → kit → client    | readable; dense at full width                                                                         |
| 4     | sequenceDiagram    | click to first frame      | good; keep                                                                                            |
| 5     | stateDiagram-v2    | surface lifecycle         | good                                                                                                  |
| 6     | classDiagram       | GL toolkit                | good                                                                                                  |
| 7     | flowchart          | fluid passes              | "Shade · OKLab ramp from live tokens" is **inaccurate**: fluid rotates hues in OKLCh and mixes in RGB |
| 8     | stateDiagram-v2    | fluid quality levels      | good                                                                                                  |
| 9     | quadrantChart      | Pearson presets           | **axes swapped** (see §1)                                                                             |
| 10    | flowchart          | reaction pipeline         | good                                                                                                  |
| 11    | flowchart          | audio graph               | good                                                                                                  |
| 12    | sequenceDiagram    | two clocks                | good                                                                                                  |
| 13    | gantt              | look-ahead windows        | good (computed from constants)                                                                        |
| 14    | stateDiagram-v2    | particle adaptation       | good                                                                                                  |
| 15    | sequenceDiagram    | glyph worker protocol     | good                                                                                                  |
| 16    | flowchart          | Hilbert pairing           | thin: three nodes say what a sentence says. Merge into a richer diagram                               |
| 17    | sequenceDiagram    | CRDT convergence          | good                                                                                                  |
| 18    | packet-beta        | HLC encoding              | beta: fallback needed                                                                                 |
| 19    | classDiagram       | CRDT classes              | good                                                                                                  |
| 20    | flowchart          | calc pipeline             | good                                                                                                  |
| 21    | flowchart          | actual sheet graph        | good                                                                                                  |
| 22    | stateDiagram-v2    | cell states               | good, collapsed                                                                                       |
| 23    | xychart-beta       | lab chunk sizes           | beta: fallback needed                                                                                 |
| 24    | pie                | lines by module           | fine. Sankey #25 repeats the same numbers, so one of the two must change                              |
| 25    | sankey-beta        | lines by category         | **duplicate information** of #24. Replace with a real flow (JS bytes per lab page)                    |
| 26    | flowchart          | test layers               | good                                                                                                  |
| 27    | gitGraph           | CI steps drawn as commits | **misuse**: no branch history is shown. Replace with a gantt of real CI step timings                  |
| 28    | requirementDiagram | ADR → tests               | renders; GitHub support unverified; fallback needed                                                   |
| 29    | journey            | keyboard-first visit      | scores (4–5) are opinions, not data. Keep the steps, explain the scale or drop the scores             |
| 30–32 | timeline ×3        | lineage                   | good                                                                                                  |
| 33    | erDiagram          | content model             | good                                                                                                  |
| 34    | flowchart          | add-a-lab recipe          | good                                                                                                  |
| 35    | flowchart          | deploy                    | good                                                                                                  |

Rendering: all 35 rendered without errors in Mermaid 11.17.2 (previous
session). Style: only a few diagrams set `themeVariables`. Most rely on
`classDef`. There is no shared `init` per diagram type.

## 5. Stale or inaccurate wording

- Line 17: CI badge owner (above).
- Fluid "OKLab ramp" (diagram 7, line ~455) contradicts `fluid/scene.ts`.
- "Pearson's map, as the lab draws it": wrong axes.
- Line 1005: "in both themes" applies to a11y only. Labs and smoke run in the
  default scheme. Clarify.
- The test-layer diagram says "smoke · seo · interactions · contact" without
  counts; the counts are known (58, 6, 30, 4).
- The hero art drew four rings labelled as rhythms, E(4,16), E(7,16), E(5,16)
  and E(3,16), that Sonic Orbit never plays. Its default score is
  `patternsFor(0.45, 0x2a)`: E(4,16), E(9,16) rotated by 2, E(5,16) and
  E(6,16) (README_FACTS §9). The new hero draws that score.
- "Seven canvases": six surfaces call `createSurface` (signal field, Sense
  Grid, reaction, orbits, fluid, the glyph host). Quantum Docs has no canvas.
- "404 and smoke tests" merged two different tests; the smoke test checks
  status 200, one `h1`, a visible `main`, no sideways scroll and no console
  errors, and a separate test checks the 404 page.
- Flicker Field's budget wording: a pointer press keeps at least 600 steps
  in hand and a wake or parameter change at least 1,200
  (`Math.max(…, 600)` and `Math.max(…, 1200)` in `reaction/scene.ts`).

**Rendering defects found while validating the new diagrams** (Mermaid
11.17.2 and mmdc 12.2.0):

- `xychart-beta` merges duplicate x-axis labels into one band, so a month axis
  labelled `"12"` twice silently drops a bar. The new commits chart uses
  unique labels and was checked for 14 bars.
- `sankey-beta` draws links with `mix-blend-mode: multiply`, which turns them
  black on GitHub's dark background. The new README shows the sankey as a
  committed light/dark SVG, and the dark copy is rendered with normal
  blending.

## 6. Missing from the previous README

- The other 21 pages: work, case studies (LivePlate), portfolio, journal and
  articles, about, team, services, capabilities, stack, open source, contact,
  colophon, privacy, terms; no gallery of them.
- Contact form behaviour (server validation, composed `mailto:`).
- SEO: JSON-LD types, RSS, sitemap, noindex on error and filtered pages
  (`tests/seo.test.ts`).
- Full parameter reference for every lab (README_FACTS §5).
- Search algorithm tiers in detail; theme switching before first paint; View
  Transitions; scroll-driven reveals.
- Code statistics by language; history; roadmap; FAQ; glossary; the Mk series;
  credits; social preview; a demo recording.
- CI step timings; Playwright configuration (devices, retries, trace).
- Build gate details (`handleHttpError`, `handleMissingId: "fail"`).
