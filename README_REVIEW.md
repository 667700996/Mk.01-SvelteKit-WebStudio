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

| #   | Criterion            | Score | Reason                                                                                                                                                                           |
| --- | -------------------- | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | First-screen impact  |     9 | Hero, tagline, true badges and the metric wall fit above the fold; the badge rows are dense.                                                                                     |
| 2   | Awe by the end       |     9 | Eight engine deep dives with maths, diagrams and tests; the codebase and history chapters back the scale with counts.                                                            |
| 3   | 10-second clarity    |    10 | The tagline and a three-sentence intro say what, for whom and why.                                                                                                               |
| 4   | First success        |     9 | Quick start was run (install, build, tests). The Node 22.18 requirement is flagged, but `npm run test:e2e` also needs a Playwright browser, which only the FAQ and install cover. |
| 5   | Depth                |     9 | Every engine has motivation, maths, structure, performance, tests and source. Some performance paragraphs are thin.                                                              |
| 6   | Diagrams             |     9 | 17 Mermaid types, each with a lead sentence. The journey and packet diagrams render small.                                                                                       |
| 7   | Visual consistency   |     9 | One palette across the hero, cards, icons and classDefs. ER and requirement diagrams keep Mermaid's default theme for contrast, so they look different.                          |
| 8   | Accuracy             |     9 | Facts were cross-checked against README_FACTS; the independent reviewer should spot-check.                                                                                       |
| 9   | Navigation           |    10 | Numbered chapters, a three-column TOC with icons, Back to top after every chapter, long material folded.                                                                         |
| 10  | Light/dark quality   |     9 | Every block was rendered in both themes. Sankey needed a committed image, because Mermaid's multiply blend fails on dark.                                                       |
| 11  | Accessibility        |     9 | Alt text on every image and fallback; tables carry the same data as the charts. Some diagrams rely on colour groups, but they are also labelled.                                 |
| 12  | No repetition        |     9 | The sankey and the per-lab bar chart answer different questions; the ADR table and requirement diagram overlap on purpose (one for exact test names).                           |

Average: 9.25. Not yet at target.
