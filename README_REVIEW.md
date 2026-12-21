# README review log

Each round scores the README against the same twelve criteria, out of 10.
The target is at least 9 on every criterion and an average of at least 9.5.
Where an independent reviewer (a subagent that had not seen the draft) scored a
round, its scores take precedence over the author's.

Criteria: 1 first-screen impact · 2 awe by the end · 3 ten-second
comprehension · 4 time to first success · 5 depth · 6 diagrams · 7 visual
consistency · 8 accuracy · 9 navigation · 10 light/dark quality ·
11 accessibility · 12 no repetition.

## Round 1 · author's self-assessment (before independent review)

Draft state: 22 chapters, 36 Mermaid blocks plus one committed sankey image,
markdownlint 0 issues, `npm run lint` passes, 368 relative links and anchors
resolve.

| #   | Criterion           | Score | Reason                                                                                                                                                                            |
| --- | ------------------- | ----: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | Hero, tagline, true badges and the metric wall fit above the fold; the badge rows are dense.                                                                                      |
| 2   | Awe by the end      |     9 | Eight engine deep dives with maths, diagrams and tests; the codebase and history chapters back the scale with counts.                                                             |
| 3   | 10-second clarity   |    10 | The tagline and a three-sentence intro say what, for whom and why.                                                                                                                |
| 4   | First success       |     9 | Quick start was run (install, build, tests). The Node 22.18 requirement is flagged, but `npm run test:e2e` also needs a Playwright browser, which only the FAQ and install cover. |
| 5   | Depth               |     9 | Every engine has motivation, maths, structure, performance, tests and source. Some performance paragraphs are thin.                                                               |
| 6   | Diagrams            |     9 | 17 Mermaid types, each with a lead sentence. The journey and packet diagrams render small.                                                                                        |
| 7   | Visual consistency  |     9 | One palette across the hero, cards, icons and classDefs. ER and requirement diagrams keep Mermaid's default theme for contrast, so they look different.                           |
| 8   | Accuracy            |     9 | Facts were cross-checked against README_FACTS; the independent reviewer should spot-check.                                                                                        |
| 9   | Navigation          |    10 | Numbered chapters, a three-column TOC with icons, Back to top after every chapter, long material folded.                                                                          |
| 10  | Light/dark quality  |     9 | Every block was rendered in both themes. Sankey needed a committed image, because Mermaid's multiply blend fails on dark.                                                         |
| 11  | Accessibility       |     9 | Alt text on every image and fallback; tables carry the same data as the charts. Some diagrams rely on colour groups, but they are also labelled.                                  |
| 12  | No repetition       |     9 | The sankey and the per-lab bar chart answer different questions; the ADR table and requirement diagram overlap on purpose (one for exact test names).                             |

Average: 9.25. Not yet at target.

## Round 1 · independent reviewer

A subagent that had not seen the draft checked 31 claims against the source and
real runs (Vitest, `playwright test --list`, `gh run view`, git log, a scratch
script that recomputed the Euclidean patterns and the HLC stamp). It also
read light and dark preview slices.

| #   | Criterion           | Score | Main finding                                                                                                   |
| --- | ------------------- | ----: | -------------------------------------------------------------------------------------------------------------- |
| 1   | First-screen impact |     8 | 13 badges in two rows; badges repeat the metric cards                                                          |
| 2   | Awe by the end      |     8 | Filler diagrams (journey, duplicate pie, requirement diagram plus the same table)                              |
| 3   | 10-second clarity   |     9 | The badge wall delays the intro paragraph                                                                      |
| 4   | First success       |     8 | The Node 22.18 requirement came after the commands                                                             |
| 5   | Depth               |     8 | No orbit formula, no spring integration, no GL performance, no merge cost, no recompute complexity             |
| 6   | Diagrams            |     7 | Several unreadable at GitHub width; some without a lead sentence                                               |
| 7   | Visual consistency  |     7 | Sankey, journey and pie colours off the palette                                                                |
| 8   | Accuracy            |     8 | 4 errors (2 programs, "exponential" reverb, HLC "third event", axe overclaim) and 5 overclaims                 |
| 9   | Navigation          |     8 | Chapter 08 is about 860 lines with no way back inside it                                                       |
| 10  | Light/dark quality  |     7 | `ink` nodes (#141416) vanish on #0d1117; `soft` nodes and notes glare                                          |
| 11  | Accessibility       |     7 | No `accTitle`/`accDescr`; colour carries meaning without a legend; the demo loops with no still alternative    |
| 12  | No repetition       |     5 | Test counts stated about 12 times; pie repeats flowchart; requirement diagram repeats a table; FAQ repeats 8.x |

Average: 7.5.

**Changes after round 1:**

- **Accuracy.**
  - Sonic Orbit runs on 1 program, not 2.
  - The reverb envelope is the power law $(1 - t)^{3.5}$.
  - HLC counter 0003 is the fourth event.
  - axe is "no serious violation", and the badge was renamed to match.
  - "Each GPU lab" replaces "every lab".
  - The search entry now shows its real `description`.
  - Reset keeps Sonic Orbit's seed.
  - The requirement diagram lost the invented `risk` values; ADR 0002 is satisfied by inspection.
  - `write` returns `SyncMessage or null`.
  - The 8,192 cap on small screens is stated.
  - The CI run is named by id.
- **Depth.** Added:
  - the orbit position formula from the vertex shader
  - the damped-spring integration from `field.ts`
  - GL toolkit performance (uniforms reflected at link time, three-vertex passes)
  - merge cost and anti-entropy size
  - the $O(V' + E')$ recompute cost
  - why `surface.ts` has no unit test
- **Repetition.**
  - Test counts kept in the metric cards, chapter 08's table and chapter 12 only.
  - Removed the journey, the engine pie (it duplicated chapter 08's table) and the ADR table that duplicated the requirement diagram.
  - Removed the lineage prose and four FAQ entries that repeated chapters 8.2, 8.6, 8.7 and 17.
  - Removed the footer's repeated proof line and a verbatim duplicate sentence.
- **Diagrams.**
  - The content flowchart dropped from 14 to 9 nodes.
  - The quality layers became three vertical columns.
  - The Quantum Docs pipeline runs top to bottom.
  - The 9-column timeline was split in two.
  - Lead sentences added where missing.
- **Light/dark.** `ink` became `#2b2c31` and `soft` became `#5b5c63`, both with an `#8b8c93` stroke. Sequence and state notes became `#5b5c63` with white text.
- **Palette.** The pie uses palette tones only. The sankey image was recoloured to the palette.
- **Accessibility.**
  - `accTitle` and `accDescr` added to the 33 blocks whose types accept them; `mindmap` and `block-beta` reject them, so they have prose leads and, for the block diagram, an alt-texted image.
  - A colour legend sits under the first diagram.
  - The demo has a still under `prefers-reduced-motion`.
- **Navigation and first screen.**
  - Six badges in one row.
  - Node 22.18 above the Quick start commands.
  - "↑ Engines" after every 8.x subsection.
  - The quick link "Proof" renamed "Quality".
  - The IBM Plex link now goes to ibm.com, so every github.com link is 667700996's.

## Round 2 · independent reviewer

A second subagent, new to the draft and kept away from this file, verified 33
claims. It recomputed the Euclidean patterns with vite-node, decoded the HLC
stamp, re-derived the quadrant coordinates and the Quantum Docs sheet, ran
Vitest (96 passed) and `playwright test --list` (228), and read the CI job
log. 31 claims were correct and 2 were wrong.

| #   | Criterion           | Score | Main finding                                                                                        |
| --- | ------------------- | ----: | --------------------------------------------------------------------------------------------------- |
| 1   | First-screen impact |     8 | The live CI badge reads "failing" (run 50784282179 on 7196a25, Prettier on this file)               |
| 2   | Awe by the end      |     9 | Seven hand-written engines down to the shader maths                                                 |
| 3   | 10-second clarity   |     9 | Slightly crowded above the intro                                                                    |
| 4   | First success       |     9 | `package.json` has no `engines` field, so old Node fails late                                       |
| 5   | Depth               |     9 | Fluid and reaction have no numeric verification                                                     |
| 6   | Diagrams            |     8 | CI gantt bars all started at 0; three diagrams had 6–7 px text                                      |
| 7   | Visual consistency  |     9 | Sankey mixed "8" and "8.0"; the hero playhead crossed its caption                                   |
| 8   | Accuracy            |     7 | Quantum Docs Shift key, five-voice sequencer alt, Glyph's worker bypasses `createSurface`, and more |
| 9   | Navigation          |     9 | No 8.x anchors in the top row                                                                       |
| 10  | Light/dark quality  |     8 | Mindmap root grey on grey in dark; quadrant labels dim                                              |
| 11  | Accessibility       |     7 | Gallery alts described panels that the crops don't show; accDescr repeated titles or were garbled   |
| 12  | No repetition       |     7 | "Fails in seconds", the crawl and Node 22.18 stated several times                                   |

Average: 8.25.

**Changes after round 2:**

- **Accuracy.**
  - Quantum Docs keys: the arrows, Page Up/Down (×10), Home and End step a number. Shift only refines dragging. README_FACTS was corrected too.
  - 8.1 says that Glyph Suite's worker path mirrors the observers by hand and clamps $\Delta t$ to 1/30 s. Only its main-thread fallback calls `createSurface`. The requirement element and the ADR table now say so.
  - Float render targets are needed only by Holo Cascade and Flicker Field (`requireHalfFloat`). This is fixed in chapter 05, 8.2, the FAQ and the sequence diagram.
  - The Sonic Orbit browser test is described by what it checks: Play, the step readout and a cell toggle.
  - Requirement elements quote the test names verbatim.
  - The crawl fails on a broken page link; missing `/images/*` only warn.
  - The fluid equations are named as the inviscid form.
  - ψ's time is 0.6 × elapsed.
  - The first scheduled step is 60 ms after Play.
  - The Quantum Docs recompute time is 0.10 ms, as in both screenshots.
  - The intro says that no npm package ships JavaScript, and that the fonts come from Fontsource.
- **Diagrams.**
  - The CI gantt uses `dateFormat HH:mm:ss` with offsets from the job start: 2, 12, 16, 21, 26, 28 and 65 s. Every bar was checked in the rendered SVG.
  - The architecture diagram routes through two junctions, so no edge crosses a label.
  - The surface state diagram runs top to bottom, and its note, which repeated the prose, was dropped.
  - The audio graph runs top to bottom; bus and send are pills that fit their text.
  - The lab-page sequence uses shorter messages and a boxed Visitor, which had been invisible in light mode.
  - The mindmap root is `#2b2c31` with white text.
  - Quadrant labels take the theme's text colour.
  - Sankey labels all show one decimal.
  - The hero playhead stops 4 px past the outer ring, and the caption moved down. The image was regenerated by `svgs.py`.
- **Accessibility.**
  - The six gallery alts describe what each crop shows, readouts included.
  - All 33 `accTitle`/`accDescr` pairs were rewritten to describe their diagram's content. They have no LaTeX and none is truncated.
- **Repetition.**
  - "Fails in seconds" is gone from chapter 11 and the layer diagram.
  - The FAQ links to the Node box instead of restating it.
  - "Desktop only" appears once.
  - The Why table links to chapter 13 instead of repeating 27 × 2 × 2.
  - The 8.7 merge-cost sentence was rewritten.
- **Math.** All 14 display formulas use fenced `math` blocks, so github.com can't turn their underscores into emphasis.
- **Kept on purpose.**
  - The Flicker preset table stays under the quadrant chart. Putting the exact values in the point labels made them collide; the chart shows the layout and the table the values.
  - The ADR table (decision and consequence) and the requirement diagram (what checks it) share only the decision titles.
- **Not changeable here.**
  - The red CI badge comes from commit 7196a25, which carried an unformatted copy of this file. The working tree passes `npm run lint`, so the next push should turn it green.
  - Adding an `engines` field would change `package.json`, which this task may not touch.

## Round 3 · independent reviewer

A third subagent, new to the draft and kept away from this file and the plan,
checked 40 claims. It chose areas that the earlier rounds had sampled less:
the keyboard table, formats, commands, budgets, contrast ratios (recomputed),
cloc, history, the roadmap, the FAQ, the footnotes and the Mk series. 35 were
correct and 5 were wrong.

| #   | Criterion           | Score | Main finding                                                                          |
| --- | ------------------- | ----: | ------------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | The metric card "nothing from npm ships" is false; no `<h1>`                          |
| 2   | Awe by the end      |     9 | Repetition and length dilute the end                                                  |
| 3   | 10-second clarity   |     9 | The pitch paragraph is long and carried the false claim                               |
| 4   | First success       |     9 | No `engines` field to back the Node requirement (config, out of scope)                |
| 5   | Depth               |    10 | Every engine from motivation to source                                                |
| 6   | Diagrams            |     8 | Look-ahead gantt idealised the tick phases; ADR 0002 wording disagreed with 8.1       |
| 7   | Visual consistency  |     9 | Gantt axis "000 ms"                                                                   |
| 8   | Accuracy            |     7 | Svelte's runtime does ship; stale Mk.02 tagline; 21 s demo is 22.3 s; unit suite ~2 s |
| 9   | Navigation          |     9 | The outline starts at h3                                                              |
| 10  | Light/dark quality  |     9 | axe badge white on `#7b96ff` is 2.75 : 1                                              |
| 11  | Accessibility       |     8 | No h1; six accDescr repeated their lead                                               |
| 12  | No repetition       |     7 | The savings table restated chapter 8; "218 passed, 10 skipped" three times            |

Average: 8.58.

**Changes after round 3:**

- **Accuracy.**
  - The intro, the Why table and the credits now say that only the Svelte and SvelteKit runtimes reach the client, compiled into the bundle. The metric card reads "devDependencies only" (`svgs.py` regenerated).
  - The Mk.02 tagline is copied from Mk.02's README as published on GitHub.
  - The demo is described as 22 seconds and the unit suite as about 2 s.
  - Chapter 11 says that the browser suite fails, not the build.
  - The Holo Cascade HUD is described as iterations + 10.
  - The keyboard table lists ↑ ↓ and says five keys.
  - The contrast table says it is against `--bg`.
- **Diagrams.**
  - The look-ahead gantt now follows `start()`. It schedules at once and puts step 1 at 60 ms. Ticks follow every 25 ms, so step 2 (194 ms) comes from the tick at 75 and step 3 (328 ms) from the tick at 225.
  - The axis reads "0 ms, 50 ms …".
  - ADR 0002 in the requirement diagram reads "every main-thread canvas", and its static image and alt match.
- **Navigation and accessibility.**
  - An `<h1>` heads the page.
  - The axe badge uses `#2450e6`.
  - accDescr for the sheet graph, the test pie, the three lineage timelines and the milestones list their data.
  - The collapsed cell-state diagram has a lead.
- **Repetition.**
  - The savings table keeps only the two site-level rows and points to 8.1–8.6 for the rest.
  - The reproduce block no longer repeats the pass count.
- **Kept.**
  - The nine shared chunks are already in README_FACTS, under the bundle partition.
  - Lab defaults appear in the engine prose, where they explain the maths, and again in the reference table, where they are looked up.

## Round 4 · independent reviewer

A fourth fresh subagent checked 38 claims, 34 of them correct. Among them it
re-derived the look-ahead tick arithmetic, the orbit formula, the
default-score strings and every contrast ratio, and parsed the demo WebP.

| #   | Criterion           | Score | Main finding                                                                           |
| --- | ------------------- | ----: | -------------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | "Zero runtime dependencies" said three times above the fold                            |
| 2   | Awe by the end      |     9 | A few diagrams feel decorative                                                         |
| 3   | 10-second clarity   |     9 | The intro paragraph is dense                                                           |
| 4   | First success       |     9 | No word on what you should see                                                         |
| 5   | Depth               |    10 | Parameters, formats, budgets, ADRs, tests, lineage, history                            |
| 6   | Diagrams            |     8 | The colour legend claimed "every diagram"; the prerender crawl sat in the static layer |
| 7   | Visual consistency  |     8 | Engine diagrams colour main steps blue, against the legend                             |
| 8   | Accuracy            |     8 | $60/(4\cdot112) = 134$ as an equation; ⌘K palette dated 2026-10; FM depth at 0⁺        |
| 9   | Navigation          |     9 | Harmless nits                                                                          |
| 10  | Light/dark quality  |     9 | Sankey labels on top of its bands                                                      |
| 11  | Accessibility       |     9 | Pie slices 1/6 and 2/7 too similar; packet text small                                  |
| 12  | No repetition       |     7 | Lineage timelines restated the footnotes; several facts twice                          |

Average: 8.67.

**Changes after round 4:**

- **Accuracy.**
  - The sixteenth-note arithmetic reads $60/(4 \cdot 112)\,\mathrm{s} \approx 134$ ms.
  - FM depth peaks at $2.2f$ after a 2 ms attack.
  - The milestone says the palette was rebuilt in `layout/` (it existed from the first commit).
  - The history lead gives "285 commits at `ac42e1f`" (HEAD is now 286).
  - "Checked exhaustively" became "exhaustive and property tests".
  - The lazy-engine budget names Holo Cascade, the lab it measures.
  - Orbit seeds: $s = \sqrt{u}$ and $b = \min(0.999, 0.8s + 0.2u')$.
  - Unary `+` is listed. The engine call is `#schedule()`.
  - The tree lists `src/config/` and calls `modules/about` the about page.
- **Diagrams.**
  - The legend now covers only chapter 07; the engine diagrams use blue for main steps, and the text says so.
  - The prerender crawl moved into layer ③ with `vite build`, and the lead no longer claims "fastest first".
  - The three lineage timelines became one table (year, work, what the code takes, link to the section), so they no longer restate the footnotes.
  - The packet uses 16 bits per row at 48 px.
  - Pie slices 6 and 7 are `#c4271d` and `#2b2c31`.
  - The sankey puts right-column labels beside their nodes, and every label has a background-coloured halo.
- **Repetition.**
  - "Zero runtime dependencies" left the stack line.
  - The Node row in chapter 05 points to the note in 04.
  - The reduced-motion suites are named once (chapter 13).
  - The ladder start is stated once (in the state diagram).
- **Kept.** The sankey total stays 163.4. Its links are rounded and the node is their sum, so showing 163.3 would mean changing a link; the caption explains the rounding.

## Round 5 · independent reviewer

A fifth fresh subagent checked 42 claims. All of the maths, the citations, the
lineage table, the CI and history figures and the alt texts matched. Three
claims were wrong and three were loosely worded.

| #   | Criterion           | Score | Main finding                                                                                                 |
| --- | ------------------- | ----: | ------------------------------------------------------------------------------------------------------------ |
| 1   | First-screen impact |     9 | A little busy: MK.01 three times before the prose                                                            |
| 2   | Awe by the end      |     9 | Length costs a little                                                                                        |
| 3   | 10-second clarity   |     9 | The hero headline is marketing copy; the tagline makes up for it                                             |
| 4   | First success       |    10 | Node note before the commands, then three commands, port and ⌘K                                              |
| 5   | Depth               |    10 | Every engine from motivation to source                                                                       |
| 6   | Diagrams            |     8 | The mindmap repeated the lab table; the deploy flowchart restated its lead; the content flowchart tangled    |
| 7   | Visual consistency  |     9 | The quadrant keeps Mermaid's default fills                                                                   |
| 8   | Accuracy            |     8 | "Only the layer beneath" (components use the core directly); "about 20 routes" (15); "opens each lab" (four) |
| 9   | Navigation          |     9 | GitHub places footnotes after the footer                                                                     |
| 10  | Light/dark quality  |     9 | The reduced-motion still was always the dark one                                                             |
| 11  | Accessibility       |     9 | An h3 directly under the h1                                                                                  |
| 12  | No repetition       |     8 | Runtime dependencies, the crawl and the 4-tier matcher each said 3–4 times                                   |

Average: 8.9.

**Changes after round 5:**

- **Accuracy.**
  - Each layer depends only on layers beneath it.
  - The first commit had 15 page routes.
  - The demo opens four of the labs.
  - The feeds "answer with an XML declaration".
  - "Opening a lab from the home page adds".
  - An axe violation fails the suite.
- **Diagrams.**
  - The mindmap's Engines branch, which repeated the lab table, became the shared core (lifecycle, GL toolkit, seeded random, worker path).
  - The content flowchart lost the colophon edge that crossed every layer.
  - The deploy flowchart was cut; its prose and the WARNING remain.
- **Repetition.**
  - The credits no longer restate the runtime point.
  - The commands table says what `build` does instead of repeating the crawl.
  - The tree's comments for `surface.ts`, `color.ts`, `random.ts` and `utils/` are short, because 8.1 explains them.
  - The design-system paragraph no longer repeats 8.3's theme sentence.
- **Accessibility and light/dark.**
  - The tagline is a bold paragraph under the h1.
  - The reduced-motion still follows the colour scheme.
- **Kept.** Footnotes after the footer are GitHub's layout and can't be moved from Markdown.

## Round 6 · independent reviewer

A sixth fresh subagent checked 48 claims, 46 exactly right, and judged four
criteria clean.

| #   | Criterion           | Score | Main finding                                                                     |
| --- | ------------------- | ----: | -------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | Badges, metrics and nav push the plain intro below the first screen              |
| 2   | Awe by the end      |     9 | "Few portfolio READMEs reach this"                                               |
| 3   | 10-second clarity   |     9 | The first plain description is a few scrolls down                                |
| 4   | First success       |    10 | Clean                                                                            |
| 5   | Depth               |    10 | Clean                                                                            |
| 6   | Diagrams            |     9 | The lab-page sequence renders small; the instance ladder's edge labels cross     |
| 7   | Visual consistency  |     9 | HTML and Markdown tables mixed                                                   |
| 8   | Accuracy            |     9 | "Every GPU scene test runs through a surface" includes Glyph Suite's worker path |
| 9   | Navigation          |    10 | 111 anchors and 261 relative links resolve                                       |
| 10  | Light/dark quality  |     9 | The dark sankey touches its top edge                                             |
| 11  | Accessibility       |    10 | Clean                                                                            |
| 12  | No repetition       |     9 | The ADRs appear in three views                                                   |

Average: 9.33. Every criterion is at 9 or above for the first time.

**Changes after round 6:**

- **Accuracy.**
  - The surface and GL test notes name the three scene tests that do run through a surface: Holo Cascade, Flicker Field and Sonic Orbit.
  - The worker protocol pairs particles "by rank scaled to the target count".
  - The class diagram shows `uniforms: name → location`, `Program.use()` and `Swap.release()`.
  - The Prettier sentence matches the commands table.
  - "Five shortcuts".
- **Diagrams.**
  - The lab-page sequence dropped the WebGL2 participant, so five columns render larger.
  - The instance ladder is a straight chain, ×2 up and ½ down, with the thresholds in a note.
  - The sankey has 10 px of padding above and below.
  - The requirement fallback is titled like the others.
- **Kept.** The ADRs appear as claim → proof (02), decision → test (12) and decision → consequence (14). Each view answers a different question, and the reviewer agreed that each adds something.

## Round 7 · independent reviewer

A seventh fresh subagent checked 40 claims and found no wrong figure. It found
one render defect, which round 6 had introduced.

| #   | Criterion           | Score | Main finding                                                                    |
| --- | ------------------- | ----: | ------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | The nav row is cramped under the metric cards                                   |
| 2   | Awe by the end      |     9 | Length; the timeline text is tiny                                               |
| 3   | 10-second clarity   |    10 | Clean                                                                           |
| 4   | First success       |    10 | Clean                                                                           |
| 5   | Depth               |    10 | Clean                                                                           |
| 6   | Diagrams            |     8 | `#schedule()` rendered as an empty arrow label (Mermaid reads `#` as an entity) |
| 7   | Visual consistency  |     9 | One icon repeated for 8.1–8.8                                                   |
| 8   | Accuracy            |     9 | Wording: "every lab test", "morph", "the feeds", "job log", "four layers"       |
| 9   | Navigation          |    10 | Clean                                                                           |
| 10  | Light/dark quality  |     9 | Pie slice `#2b2c31` vanished on dark                                            |
| 11  | Accessibility       |     9 | Timeline text about 8 px; a link that was only a run number                     |
| 12  | No repetition       |     9 | Unit counts in three places; the ESLint note twice                              |

Average: 9.25.

**Changes after round 7:**

- **Render defects.**
  - The arrow is labelled `schedule()`.
  - Pie slice 7 is `#8b8c93`.
- **Accuracy.**
  - Core's browser tests are the canvas labs.
  - The Glyph test selects the typed word.
  - `url.origin` feeds canonical URLs, the sitemap and the RSS feed, and `robots.txt` names the sitemap.
  - "The RSS feed".
  - The CI step times come from step timestamps.
  - "Four layers over the platform".
  - The sankey's root reads the measured 163.3, and the caption says that the rounded parts add to 163.4.
- **Repetition.**
  - The unit counts left the layer flowchart; they live in chapter 08's table.
  - The ESLint note is stated once.
  - "Fetched on first ⌘K" is stated once.
  - The `docs/media` milestone, which was this README work itself, was dropped.
- **Accessibility.** The CI link reads "Run 50770573784".
- **Kept.**
  - The timeline's box text is Mermaid's fixed size, and `fontSize` does not reach it.
  - The commits chart draws zero months as stubs, a Mermaid quirk; its static image and alt give the exact values.
  - The repeated engine icon in the contents marks the eight 8.x entries as one group.

## Round 8 · independent reviewer

An eighth fresh subagent checked about 60 claims and found no wrong number or
formula. It rendered all 31 Mermaid blocks itself with mmdc in both themes and
found no empty labels or broken layouts.

| #   | Criterion           | Score | Main finding                                                                      |
| --- | ------------------- | ----: | --------------------------------------------------------------------------------- |
| 1   | First-screen impact |     9 | The icon row sits tight against the metric cards                                  |
| 2   | Awe by the end      |     9 | "Rare depth with real polish"                                                     |
| 3   | 10-second clarity   |     9 | The intro paragraph is dense                                                      |
| 4   | First success       |    10 | Clean                                                                             |
| 5   | Depth               |    10 | Clean                                                                             |
| 6   | Diagrams            |     9 | The content flow broke the legend; the sequence gave the chunk the page's 12.9 KB |
| 7   | Visual consistency  |     9 | The same legend contradiction                                                     |
| 8   | Accuracy            |     9 | The Roadmap subtitle; "the host, which adapter-auto detects"                      |
| 9   | Navigation          |    10 | Clean                                                                             |
| 10  | Light/dark quality  |     9 | GitHub's own Mermaid build not confirmable before push                            |
| 11  | Accessibility       |     9 | The demo alt is long                                                              |
| 12  | No repetition       |     9 | The savings paragraph re-listed 8.x                                               |

Average: 9.25.

**Changes after round 8:**

- **Diagrams.**
  - The content flow follows the legend: build outputs are grey, the palette and registry blue, the engine violet. The legend names the two diagrams it covers.
  - The sequence labels Holo Cascade's own chunk, 4.5 KB gzip.
  - The surface loop says `frame()` "keeps going".
  - The worker protocol lists `resize`.
- **Accuracy.**
  - The Roadmap subtitle names both of its sources.
  - The deploy sentence starts "Once an adapter is configured".
- **Repetition.** The savings paragraph points to each engine's Performance heading.

## Where the scores stand

| Round       | 1   | 2    | 3    | 4    | 5   | 6    | 7    | 8    |
| ----------- | --- | ---- | ---- | ---- | --- | ---- | ---- | ---- |
| Independent | 7.5 | 8.25 | 8.58 | 8.67 | 8.9 | 9.33 | 9.25 | 9.25 |
| Lowest      | 5   | 7    | 7    | 7    | 8   | 9    | 8    | 9    |

From round 6 on, every criterion scored 9 or 10 except one 8 in round 7. That
8 was a render defect introduced in round 6, and it is fixed. The average target
of 9.5 was **not** reached. Each fresh reviewer found a few new nits: two
consecutive rounds of 9.25 after the fixes, one of them with a reviewer who
rendered every block itself.

Gaps the remaining scores point to, and why they stay:

- **Above the fold.** The icon row is tight against the metric cards. GitHub's HTML allowlist can't add margin, and another `<br>` would leave too large a gap.
- **Light/dark.** It can't score 10 until github.com renders the beta Mermaid types. Each has a static fallback below it.
- **Density.** About 2,500 lines are what eight engine deep dives cost. Every chapter is folded or numbered for skimming.
- **Out of scope.** These need source or config changes, which this task may not make: `package.json` `engines`, the stale reverb comment in `engine.ts`, and the "eight passes" comment in `fluid/scene.ts`.
