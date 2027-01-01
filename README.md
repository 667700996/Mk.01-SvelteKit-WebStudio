<a id="top"></a>

<div align="center">

<h1>
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/hero-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/hero-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.svg">
  <img src="docs/media/hero-light.svg" width="100%" alt="MK.01 · SvelteKit WebStudio. A design-engineering portfolio. Digital matter, engineered. Nine labs. Every engine hand-written. Zero runtime dependencies. Beside the words, Sonic Orbit's default score as four Euclidean rhythm rings under a playhead.">
</picture>
</h1>

**A design-engineering portfolio whose every lab runs on an engine written from scratch.**

<sub>By [Hwan](https://github.com/667700996) · Mk.01 of the three-part [Mk&nbsp;series](#-the-mk-series)</sub>

[![CI status](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml/badge.svg)](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml)
[![Node 22.18+ or 23.6+](https://img.shields.io/badge/node-22.18%2B%20%7C%2023.6%2B-2450e6?logo=nodedotjs&logoColor=white)](#-quick-start)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![Svelte 5 runes](https://img.shields.io/badge/Svelte_5-runes-FF3E00?logo=svelte&logoColor=white)](package.json)
[![axe: no serious violations](https://img.shields.io/badge/axe-no_serious_violations-2450e6)](tests/a11y.test.ts)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-5b5c63)](LICENSE)

**[Contents](#-contents)**&nbsp;· **[Why](#-why)**&nbsp;· **[Gallery](#-gallery)**&nbsp;· **[Quick&nbsp;start](#-quick-start)**&nbsp;· **[Architecture](#-architecture)**&nbsp;· **[Deep&nbsp;dives](#-deep-dives)**&nbsp;· **[Performance](#-performance)**&nbsp;· **[Quality](#-quality-and-correctness)**&nbsp;· **[Mk&nbsp;series](#-the-mk-series)**

</div>

**MK.01** takes one word and works out what would make it. Then six of its engines pass the word on, and none of them is told that it is a word. The first cuts three cams that write what it sees. The second sees only what was written, and finds a gas whose marbles come together as that picture. The third finds a sound that looks like the marbles, and the fourth a pane of clear glass that bends light into the look of that sound. The fifth finds what those lights were a generation ago in the Game of Life, and the sixth carves a solid with those cells for a shadow. A reader who does not know the word then reads what is left of it.

Nothing is morphed or drawn by hand: every engine is given a result, finds what causes it, and runs that forwards to see. Each has a lab of its own, where you can take it apart. There a solid casts another word at every turn of its table. A sheet of paper folds until all edges of a word lie on one line, and one straight cut frees it. Letters grow from one cell each, all under one rule, and heal when you cut them. A bone holds the word up under a weight, with a proof of how little any other shape could do with. Ink flows into it, by forces found by differentiating the fluid solver on your GPU. The same turn works on a document, where you drag an answer and the numbers behind it move, and on two CRDT replicas, where the page plays every order in which their messages could arrive to find one that breaks them.

It is the portfolio of [Hwan](https://github.com/667700996), a design engineer: nine interactive labs, a relay between them, and posters that carry what they found, on engines written for them from scratch. Together they are 30,093 lines of engine source and 87 GLSL shaders, with no runtime dependency.

It is for anyone who reviews front-end, graphics or systems work and wants to read the code behind the pictures. [Roadmap](#-roadmap) lists what remains, and the first of it is a deployment.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git
cd Mk.01-SvelteKit-WebStudio && npm install && npm run dev
```

It needs Node 22.18+ or 23.6+; [Quick start](#-quick-start) has the details.

## ◆ Demo

_Six posters hold six causes of one word, and let them happen. The relay follows, in which six engines pass the word on as a picture, and then each of the nine labs._

<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/media/pieces-page-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/pieces-page-light.webp">
  <img src="docs/media/demo.webp" width="100%" alt="Screen recording, dark theme. Six dark posters hang in two rows: a tangle of short traces, the contour lines of a pane, three spun cams, rows of waves, a column of dots and a solid seen from above. None shows a word. Then all turn at once, and each becomes LIGHT in its own way. Next the page of the Relay scrolls by. The word LIGHT is printed at the top, and below it stand six engines in a column, each with two pictures: what it found and what came of that. Three cams write the word, a gas of dots becomes it, a sound looks like it, glass throws it, a crowd of squares turns into it, and a solid casts it. The line on the left reads: LIGHT went in, and LIGHT is what the reader reads. Then the labs. A thicket of white posts turns on a table, and its shadow changes from LIGHT to SHADE. A sheet of paper with LIGHT printed on it folds up into a small packet, a knife goes along it once, and it opens again with the five letters lying beside the sheet. A gas of dots draws together until it stands as LIGHT. An arm of rods writes LIGHT with a blue pen under a turning cam. Five single cells grow into the letters, lose a round piece and close the hole. Pale ink curls into the word, and a white line runs over it as its sound is heard. A disc of dots shows the one order of messages that breaks two replicas; a dragged answer moves the numbers behind it.">
</picture>

<sub>The recording plays once, for 48&nbsp;s; reload to replay. Under reduced motion a still of the posters replaces it, and [Gallery](#-gallery) holds a still of every lab.</sub>

</div>

<details>
<summary><b>How the recording was made</b></summary>

<br>

Eleven takes of `npm run preview`, one of the Pieces, one of the Relay and one of each lab, are cut together at their original speed and colour. Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4, taken after the page had run for a few seconds, and each starts and ends where something happens. In the first nine the word is LIGHT, handed over in the address. The posters were found before the camera ran, their window is larger, and a script presses all six, 0.14&nbsp;s apart. In the Relay the lap was over before the camera moved down the page; it takes 6.6–10.5&nbsp;s. One Cut had found its folds, and plays all of it once. The machine starts at 288° of its one turn, the marbles 1,400 steps before the word, and the ink as it begins to move, after the attempts that found its forces. In Sense Grid the rule that settles a tie is switched off, and in Quantum Docs the pointer drags the answer, not an input. The rest keep their defaults. Caustic Lens's glass, Bone Script's bone and the drums are not in it as labs; [Gallery](#-gallery) has them. The file is 960 × 660, 492 frames, 6.4&nbsp;MB.

</details>

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/metrics-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/metrics-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/metrics-dark.svg">
  <img src="docs/media/metrics-light.svg" width="100%" alt="Eight figures: 30,093 lines of engine source; 87 hand-written GLSL shaders; up to 16,384 instanced particles in one draw call; 0 runtime dependencies; 69 kB of home page JavaScript, gzip; 526 unit tests; 478 browser tests; 22 routes checked by axe.">
</picture>

<details>
<summary><b>Where each number comes from</b></summary>

<br>

- **30,093 lines of engine source.** The colophon counts them from the source; the table in [Deep dives](#-deep-dives) splits them by module.
- **87 GLSL shaders.** The colophon counts them too; the same table in [Deep dives](#-deep-dives) splits them by module.
- **16,384 instanced particles.** This is the top of the instance ladder in [Sonic Orbit](#sonic-orbit).
- **0 runtime dependencies.** [`package.json`](package.json) has only `devDependencies`; the client source maps and font files of `npx vite build --sourcemap` show only what [Design decisions](#-design-decisions) names.
- **70&nbsp;kB of home page JavaScript.** The size is measured on the production build, gzip; see [Performance](#-performance).
- **526 unit tests and 478 browser tests.** [Quality and correctness](#-quality-and-correctness) describes both suites.
- **22 routes checked by axe.** [Accessibility](#-accessibility) says how they are checked.

[`evidence.md`](docs/evidence.md) lists each figure on this page that is written in digits, with its method and where to check it. Last checked on 2026-12-31.

kB means 1,000 bytes. KiB (1,024 bytes) appears only where a figure meets a browser test's own budget. KB, also 1,000 bytes, appears only in figures quoted from the Quantum Docs lab.

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

## ◆ Contents

_Every section, grouped by what you came for._

◆&nbsp;**See it**<br>
[Demo](#-demo)&nbsp;· [At&nbsp;a&nbsp;glance](#-at-a-glance)&nbsp;· [Why](#-why)&nbsp;· [Gallery](#-gallery)

◆&nbsp;**Use it**<br>
[Quick&nbsp;start](#-quick-start)&nbsp;· [Installation](#-installation)&nbsp;· [Usage](#-usage)&nbsp;· [Reference](#-reference)&nbsp;· [FAQ](#-faq-and-troubleshooting)&nbsp;· [Glossary](#-glossary)

◆&nbsp;**Understand it**<br>
[Architecture](#-architecture)&nbsp;· [Deep&nbsp;dives](#-deep-dives)&nbsp;· [Data&nbsp;model&nbsp;and&nbsp;formats](#-data-model-and-formats)<br>
<sub>[Surface](#surface)&nbsp;· [GL&nbsp;toolkit](#gl-toolkit)&nbsp;· [Caustic&nbsp;Lens](#caustic-lens)&nbsp;· [Bone&nbsp;Script](#bone-script)&nbsp;· [Holo&nbsp;Cascade](#holo-cascade)&nbsp;· [Flicker&nbsp;Field](#flicker-field)&nbsp;· [Sonic&nbsp;Orbit](#sonic-orbit)&nbsp;· [Glyph&nbsp;Suite](#glyph-suite)&nbsp;· [Sense&nbsp;Grid](#sense-grid)&nbsp;· [Quantum&nbsp;Docs](#quantum-docs)&nbsp;· [Relay](#relay)&nbsp;· [Pieces](#pieces)</sub>

◆&nbsp;**Check it**<br>
[Performance](#-performance)&nbsp;· [Quality&nbsp;and&nbsp;correctness](#-quality-and-correctness)&nbsp;· [Accessibility](#-accessibility)

◆&nbsp;**Behind it**<br>
[Design&nbsp;decisions](#-design-decisions)&nbsp;· [Lineage](#-lineage)&nbsp;· [Codebase](#-codebase)&nbsp;· [Development](#-development)&nbsp;· [History](#-history)&nbsp;· [Roadmap](#-roadmap)&nbsp;· [The&nbsp;Mk&nbsp;series](#-the-mk-series)&nbsp;· [Licence](#-licence-and-credits)

## ◆ At a glance

_Nine labs on fourteen engines, a relay that runs through six of them, posters that hold what they found, one shared core beneath and two test suites around._

The relay and its posters come first, then the nine labs and the four areas around them:

| Part                                | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[Relay](#relay)**                 | Hands a word from engine to engine: cams, marbles, a sound, a pane of glass, the Game of Life and a solid, each found from the picture that the one before it made. A reader who does not know the word reads every picture.<br><sub>Source: [`stations.ts`](src/lib/engine/relay/stations.ts), [`reader.ts`](src/lib/engine/relay/reader.ts), [`picture.ts`](src/lib/engine/relay/picture.ts) · Tests: [`relay.test.ts`](src/lib/engine/relay/relay.test.ts), [`relay.test.ts`](tests/relay.test.ts) in the browser</sub>                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **[Pieces](#pieces)**               | Makes six posters of a word that do not say it. Each shows what would cause it and holds that cause to the last bit, inside the PNG, under a seal. Press one, or open one that somebody gave you, and it happens; damage the cause and see how much it can take.<br><sub>Source: [`coder.ts`](src/lib/engine/works/pieces/coder.ts), [`piece.ts`](src/lib/engine/commission/piece.ts), [`director.ts`](src/lib/engine/commission/theatre/director.ts) · Tests: [`commission.test.ts`](src/lib/engine/commission/commission.test.ts), [`pieces.test.ts`](tests/pieces.test.ts) in the browser</sub>                                                                                                                                                                                                                                                                                                                                            |
| **[Caustic Lens](#caustic-lens)**   | Shapes a pane of clear glass whose focused light is a word you type, by optimal transport and Snell's law in a Web Worker, and checks it with two million rays. In a second mode it carves one solid whose shadow is up to three words, one from each side. Both leave as files for a workshop.<br><sub>Source: [`transport.ts`](src/lib/engine/optics/transport.ts), [`lens.ts`](src/lib/engine/optics/lens.ts), [`carve.ts`](src/lib/engine/shadow/carve.ts), [`skin.ts`](src/lib/engine/shadow/skin.ts) · Tests: [`optics.test.ts`](src/lib/engine/optics/optics.test.ts), [`shadow.test.ts`](src/lib/engine/shadow/shadow.test.ts), [`lens.test.ts`](tests/lens.test.ts), [`shadow.test.ts`](tests/shadow.test.ts) in the browser</sub>                                                                                                                                                                                                   |
| **[One Cut](#one-cut)**             | Folds a sheet of paper so that one straight cut frees a word, by its straight skeleton. A sheet of a hundred layers and more needs an order in which no paper goes through paper: it is read off the sheet, or found by a SAT solver, in a Web Worker. The folds can be saved and printed.<br><sub>Source: [`creases.ts`](src/lib/engine/fold/creases.ts), [`corridors.ts`](src/lib/engine/fold/corridors.ts), [`stack.ts`](src/lib/engine/fold/stack.ts), [`layers.ts`](src/lib/engine/fold/layers.ts) · Tests: [`fold.test.ts`](src/lib/engine/fold/fold.test.ts), [`motion.test.ts`](src/lib/engine/fold/motion.test.ts), [`fold.test.ts`](tests/fold.test.ts) in the browser</sub>                                                                                                                                                                                                                                                        |
| **[Bone Script](#bone-script)**     | Hangs a weight on a word and grows the least bone it can between the letters, by topology optimisation on multigrid in a Web Worker. Then it proves a floor that no shape of plate can go under. In a second mode it cuts three cams for a machine that writes the word in one turn of its crank.<br><sub>Source: [`plate.ts`](src/lib/engine/bone/plate.ts), [`grow.ts`](src/lib/engine/bone/grow.ts), [`prove.ts`](src/lib/engine/bone/prove.ts), [`machine.ts`](src/lib/engine/writer/machine.ts) · Tests: [`bone.test.ts`](src/lib/engine/bone/bone.test.ts), [`writer.test.ts`](src/lib/engine/writer/writer.test.ts), [`bone.test.ts`](tests/bone.test.ts), [`machine.test.ts`](tests/machine.test.ts) in the browser</sub>                                                                                                                                                                                                             |
| **[Holo Cascade](#holo-cascade)**   | Makes ink flow into a word you type: an adjoint of the fluid solver finds the forces, on the GPU. In a second mode you stir the fluid yourself (32 shaders for both).<br><sub>Source: [`inverse.ts`](src/lib/engine/fluid/inverse.ts), [`writing.ts`](src/lib/engine/fluid/writing.ts) · Tests: [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts), [`writing.test.ts`](tests/writing.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **[Flicker Field](#flicker-field)** | Grows the word you type from one cell for each letter, all under one rule of 3,864 numbers, and lets it heal when you cut it. A sign the rule does not know is taught in the page, by backpropagation in GLSL. In a second mode a SAT solver finds what the word was in the Game of Life, up to four generations back. In a third, Gray–Scott reaction–diffusion grows out of it.<br><sub>Source: [`rule.ts`](src/lib/engine/tissue/rule.ts), [`logic.ts`](src/lib/engine/ground/logic.ts), [`eden.ts`](src/lib/engine/life/eden.ts), [`shaders.ts`](src/lib/engine/tissue/shaders.ts), [`cells.ts`](src/lib/engine/tissue/cells.ts), [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) · Tests: [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts), [`life.test.ts`](src/lib/engine/life/life.test.ts), [`cells.test.ts`](tests/cells.test.ts), [`life.test.ts`](tests/life.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub> |
| **[Sonic Orbit](#sonic-orbit)**     | Finds the sound whose spectrogram is a word you type, by phase retrieval in a Web Worker, sings it, and lights the word again from what it hears. Or plays a generative score on the audio clock, whose spectrum steers up to 16,384 instanced particles on the GPU.<br><sub>Source: [`find.ts`](src/lib/engine/audio/find.ts), [`ring.ts`](src/lib/engine/audio/ring.ts), [`engine.ts`](src/lib/engine/audio/engine.ts) · Tests: [`find.test.ts`](src/lib/engine/audio/find.test.ts), [`sonic.test.ts`](tests/sonic.test.ts), [`theory.test.ts`](src/lib/engine/audio/theory.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                                            |
| **[Glyph Suite](#glyph-suite)**     | Makes every letter a drum: solves its shape for the pitches it can sound, in a Web Worker, and rings it where you strike (2 shaders). Ask for a chord, and it bends the letter until its shape has it. In a second mode, up to 9,000 particles draw a wordmark on an OffscreenCanvas.<br><sub>Source: [`membrane.ts`](src/lib/engine/glyph/membrane.ts), [`tune.ts`](src/lib/engine/glyph/tune.ts), [`field.ts`](src/lib/engine/glyph/field.ts) · Tests: [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts), [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts), [`drum.test.ts`](tests/drum.test.ts), [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts)</sub>                                                                                                                                                                                                                                                              |
| **[Sense Grid](#sense-grid)**       | Converges two replicas of a canvas over a lossy, partitionable network, with Canvas 2D and BroadcastChannel. Then tries every order of a few writes on the same replicas, in a worker, and draws each state in WebGL2.<br><sub>Source: [`lww.ts`](src/lib/engine/crdt/lww.ts) · [`check.ts`](src/lib/engine/crdt/check.ts) · Tests: [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts), [`check.test.ts`](src/lib/engine/crdt/check.test.ts), [`labs.test.ts`](tests/labs.test.ts), [`orders.test.ts`](tests/orders.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                            |
| **[Quantum Docs](#quantum-docs)**   | A document whose numbers are formulas, both ways: drag an input and only what depends on it recomputes, or drag an answer and the smallest change found to the inputs gives it, within limits proven by interval arithmetic.<br><sub>Source: [`sheet.ts`](src/lib/engine/calc/sheet.ts), [`question.ts`](src/lib/engine/calc/question.ts) · Tests: [`calc.test.ts`](src/lib/engine/calc/calc.test.ts), [`question.test.ts`](src/lib/engine/calc/question.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Pages**                           | Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View Transitions, a <kbd>⌘</kbd>+<kbd>K</kbd> command palette and JSON-LD.<br><sub>Try: `npm run dev` · Source: [`src/routes`](src/routes) · Tests: [`smoke.test.ts`](tests/smoke.test.ts), [`interactions.test.ts`](tests/interactions.test.ts), [`seo.test.ts`](tests/seo.test.ts), [`contact.test.ts`](tests/contact.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Shared core**                     | Gives the engines one canvas lifecycle, a GL toolkit, OKLab colour maths and seeded random numbers.<br><sub>Source: [`surface.ts`](src/lib/engine/surface.ts), [`gl/index.ts`](src/lib/engine/gl/index.ts), [`color.ts`](src/lib/engine/color.ts), [`random.ts`](src/lib/engine/random.ts) · Tests: [`gl.test.ts`](src/lib/engine/gl/gl.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts), [`random.test.ts`](src/lib/engine/random.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Craft**                           | Sets the design tokens, reduced motion and AA contrast.<br><sub>Source: [`tokens.css`](src/lib/styles/tokens.css) · Tests: [`a11y.test.ts`](tests/a11y.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Proof**                           | Runs Vitest beside the source, Playwright on two devices, axe in both themes, and LCP and CLS budgets.<br><sub>Try: `npm test` · Source: [`tests`](tests) · Tests: [`performance.test.ts`](tests/performance.test.ts), [`a11y.test.ts`](tests/a11y.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Why

_A portfolio is judged by what it shows about its author, so this one shows the parts that usually hide behind a library._

The first architecture decision record, [ADR 0001](docs/adr/0001-no-runtime-dependencies.md), puts the stance in one line: _"A WebGL fluid built on a library shows that the author can install it."_ So every lab runs on code written for it. Each claim names where it is checked:

- **Nobody tells the engines what to make.** In the Relay six of them pass on a word from picture to picture, and [`relay.test.ts`](src/lib/engine/relay/relay.test.ts) checks that an engine does the same with that picture alone. A reader that was not told either says what is left ([`relay.test.ts`](tests/relay.test.ts)).
- **What they find can leave the page.** A poster from Pieces is a PNG that shows the cause and holds it, and [`commission.test.ts`](src/lib/engine/commission/commission.test.ts) changes single bits all over such a file to see it refused.
- **The glass is solved for its light.** Caustic Lens finds the one pane that bends even light into a given word, and [`optics.test.ts`](src/lib/engine/optics/optics.test.ts) checks it by tracing rays that know nothing of how it was found.
- **The solid knows what it cannot do.** Caustic Lens also carves one thing that casts another word each time it turns, and [`shadow.test.ts`](tests/shadow.test.ts) projects the saved file and lays it over the words as the browser itself writes them.
- **One cut is enough.** One Cut finds the folds that bring all edges of a word onto one line, and [`fold.test.ts`](src/lib/engine/fold/fold.test.ts) puts a knife through every layer, unfolds what it cut and holds that against the word.
- **The bone has a floor under it.** Bone Script grows the plate that holds a weight, and [`bone.test.ts`](src/lib/engine/bone/bone.test.ts) checks the bound that says how little any plate could weigh against plates of every kind.
- **The machine writes without knowing the word.** Bone Script also cuts three cams, and [`writer.test.ts`](src/lib/engine/writer/writer.test.ts) lets rollers down on their edges to see what the pen does.
- **The fluid is solved for its cause.** Holo Cascade works out which forces would make a given word, and [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts) checks its hand-derived gradient against finite differences.
- **The cells are taught, not drawn.** Flicker Field finds the one rule under which single cells become a word, and [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts) checks the slope of every sort of number in it against finite differences.
- **What cannot be found is proven, or left open.** Flicker Field looks for a word's past in the Game of Life. Where a pattern has none, [`life.test.ts`](src/lib/engine/life/life.test.ts) has a second program go through the proof, line by line.
- **The sound is found from its picture.** Sonic Orbit works out samples whose spectrogram is a given word, and [`sonic.test.ts`](tests/sonic.test.ts) plays them through the whole audio graph and compares what comes out with the drawing.
- **A letter's sound comes from its shape, and its shape from a chord.** Glyph Suite works out the pitches of a skin cut to the letter, and [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) checks them against shapes whose pitches are known. It also finds the outline that has the pitches you want, and [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts) solves that outline again, on a finer grid.
- **Time runs both ways, to the last bit.** Glyph Suite's marbles go 4,000 steps into the past and come back, and [`gas.test.ts`](src/lib/engine/gas/gas.test.ts) compares every one of them as a whole number.
- **No library does the hard part.** [`package.json`](package.json) has only `devDependencies`. The transport solver, the carving, the folding, the plate solver, the cams, the fluid solver, the cells and their lessons, the logic solver, the marbles, the search for a sound, the drums, the synthesiser, the CRDT and the formula parser are all in [`src/lib/engine`](src/lib/engine), ready to read.
- **The site counts itself.** The colophon is the site's how-it-is-built page, and it counts its engine statistics from the source at build time ([`colophon/+page.server.ts`](src/routes/colophon/+page.server.ts)).
- **The home page stays light.** [`performance.test.ts`](tests/performance.test.ts) fails if GLSL, the synthesiser, the formula sheet or the glyph host reaches it.
- **The replicas converge.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) replays 60 deltas in 8 delivery orders for each of 25 seeds, then brings three replicas together over a lossy network. [`check.test.ts`](src/lib/engine/crdt/check.test.ts) goes further: within small bounds it tries every order there is, and it fails if any of the three rules behind the agreement could be left out unnoticed.
- **The pictures are live, and the craft is checked.** [`labs.test.ts`](tests/labs.test.ts) stirs each GPU lab and requires the frame to change. Axe finds no serious WCAG 2.2 AA violation on 22 routes ([`a11y.test.ts`](tests/a11y.test.ts)), and the build fails on a broken link between prerendered pages ([`svelte.config.ts`](svelte.config.ts)).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Gallery

_This is what those engines draw: thirty screens of the production build, each following your GitHub theme._

A folded table shows both themes side by side.

<table>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/relay-page-dark.webp">
  <img src="docs/media/relay-page-light.webp" width="100%" alt="The Relay. On the left the word LIGHT in its field, and the sentence: LIGHT went in, and LIGHT is what the reader reads. On the right a column of pictures: the word as it is printed; the outlines of three cams beside the round letters that they wrote; and a gas of small dots beside the word that it became. Under each word stands how like it is what it was given, and what the reader reads.">
</picture><br><sub><b>Relay.</b> Each engine sees only the picture to its upper right. What it found stands on the left, and what came of it on the right.</sub>
</td>
</tr>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/pieces-page-dark.webp">
  <img src="docs/media/pieces-page-light.webp" width="100%" alt="Pieces. The headline says: None of these says it. Beside it the word LIGHT in its field, and below, a wall of posters. On the left a gas of dots, each with a short trail, and on the right three discs ruled with rims, one inside the other. The poster between them has been pressed: light under a pane of glass reads LIGHT, and below it stands: reads LIGHT, 99% like what was asked for.">
</picture><br><sub><b>Pieces.</b> Glass has been pressed. The others still keep what they will become to themselves.</sub>
</td>
</tr>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/shadow-dark.webp">
  <img src="docs/media/shadow-light.webp" width="100%" alt="Caustic Lens with light around a solid: a thicket of white posts and arches stands on a round table before a wall. A lamp throws a bright circle on the wall, and in it the shadow of the thicket reads LIGHT, sharp and evenly dark. The readouts say Word 1 of 3 / LIGHT.">
</picture><br><sub><b>Caustic Lens, Around a solid.</b> One piece. A third of the way round, the same shadow reads SHADE, and then GLASS.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/caustic-lens-dark.webp">
  <img src="docs/media/caustic-lens-light.webp" width="100%" alt="Caustic Lens: a thick pane of clear glass hangs above a table, and in its shadow the light it bends stands as the word LIGHT, brighter than the open table. The readouts say In focus / The word and -- FPS, because the picture is at rest.">
</picture><br><sub><b>Caustic Lens.</b> The pane is clear, and its shadow is the word. The page solved for the glass that does it.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flicker-cells-dark.webp">
  <img src="docs/media/flicker-cells-light.webp" width="100%" alt="Flicker Field: the word LIGHT made of some hundred small blue cells with a bright nucleus each. A round piece is missing between the G and the H, and pale young cells stand at its rim. The readouts say Healing and 60 FPS, and the panel offers Cut a hole and Plant it again.">
</picture><br><sub><b>Flicker Field.</b> Every cell sees only its neighbours, and all follow one rule. The hole was cut a moment ago, and is closing.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/one-cut-dark.webp">
  <img src="docs/media/one-cut-light.webp" width="100%" alt="One Cut: a creased sheet of paper, half open again after the cut. Behind it lie the letters L, I, G, H and T in blue, still bent along their folds, and in the sheet stands the hole that each of them left. The readout says 327 creases, 62 % open.">
</picture><br><sub><b>One Cut.</b> All edges of all letters came to lie on one line. One straight cut went along it, and the sheet is open again.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/bone-script-dark.webp">
  <img src="docs/media/bone-script-light.webp" width="100%" alt="Bone Script: the letters of HOLD stand in a frame of slim struts that runs from two feet on the left to a weight marked 8 on the right. The struts above are pink, where they are pulled, and those below are blue, where they are pressed. The readouts say Holds 8 kg / Sags 0.50 mm.">
</picture><br><sub><b>Bone Script.</b> Eight kilograms may sag half a millimetre, and this is the bone that it took. Pink is pulled, blue is pressed.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-word-dark.webp">
  <img src="docs/media/sonic-word-light.webp" width="100%" alt="Sonic Orbit singing: the word LIGHT stands in relief on the inside of a ring of staff lines, its letters pierced by an even pattern of small holes. A thin line stands in the H; to its left the letters are bright, and just to its right they are pale. The readouts say Lit where it is heard and 60 FPS.">
</picture><br><sub><b>Sonic Orbit.</b> The word is the spectrogram of its own sound, lit as it is heard. The holes are what no sound can fill.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/machine-dark.webp">
  <img src="docs/media/machine-light.webp" width="100%" alt="Bone Script, written by cams: a small machine with a wavy dark disc on a crank shaft, two long arms and a blue pen that has written Hell and half an o on a sheet of paper.">
</picture><br><sub><b>Bone Script, Written by cams.</b> The word is in the edges of three cams, and nowhere else in the machine.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/marbles-page-dark.webp">
  <img src="docs/media/marbles-page-light.webp" width="100%" alt="Glyph Suite, Marbles: a box filled evenly with some twelve hundred dark marbles, at step −3,293. The curve below runs level until shortly before the middle of time, and falls there.">
</picture><br><sub><b>Glyph Suite, Marbles.</b> A gas that will be the word ORDER in 3,265 steps, by the laws of motion alone.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/life-page-dark.webp">
  <img src="docs/media/life-page-light.webp" width="100%" alt="Flicker Field, Life: five heaps of small black and grey cubes, tilted in space, that resemble no letter. The readout says Generation −4, and the word field says LIGHT.">
</picture><br><sub><b>Flicker Field, Life.</b> Four generations from now, by the rule of the Game of Life, this reads LIGHT.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-grid-dark.webp">
  <img src="docs/media/sense-grid-light.webp" width="100%" alt="Sense Grid: two grids of 20 × 14 cells with identical colours and the same digest, 034971ad. The readouts say Converged and 0 in flight.">
</picture><br><sub><b>Sense Grid, One network.</b> Two replicas that agree again after a bad network.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/holo-cascade-dark.webp">
  <img src="docs/media/holo-cascade-light.webp" width="100%" alt="Holo Cascade: ink with torn, curling edges spells FLUID, black in the light theme and near white in the dark. The corner readouts say Flow / The word and 60 FPS; a play button and a time slider sit below.">
</picture><br><sub><b>Holo Cascade.</b> A bar of ink has flowed into the word, under forces the page found for itself.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flicker-field-dark.webp">
  <img src="docs/media/flicker-field-light.webp" width="100%" alt="Flicker Field: Gray–Scott spots dividing in the Mitosis preset, seeded from the wordmark. The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.">
</picture><br><sub><b>Flicker Field, Chemistry.</b> The reaction steps an RG32F ping-pong pair with a 9-point Laplacian on a torus.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-orbit-dark.webp">
  <img src="docs/media/sonic-orbit-light.webp" width="100%" alt="Sonic Orbit while playing: a tilted ring of instanced particles, brightest along its inner band, above a Stop button. The readouts say Bar 4 · step 09 and 60 FPS.">
</picture><br><sub><b>Sonic Orbit, Score.</b> Web Audio plays Euclidean rhythms, and instancing draws the particles.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/glyph-suite-dark.webp">
  <img src="docs/media/glyph-suite-light.webp" width="100%" alt="Glyph Suite in Drum mode: the letters of DRUM, swollen and pinched, with a thin line where they were before, just after a blow: rounded patches of two colours with contour lines. Each letter has a row of pitch marks below, and the first three marks line up in all four rows. The readouts say Skin / Strike it and 58 FPS.">
</picture><br><sub><b>Glyph Suite.</b> Each letter is a drum, bent until its three lowest pitches are a major chord: the thick marks below. The thin line is the letter before.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-orders-dark.webp">
  <img src="docs/media/sense-orders-light.webp" width="100%" alt="Sense Grid, Every order: a disc of 130,169 dots, one for each state that three writes on two replicas can lead to, coloured by the write that both replicas show. A line leads from the middle to one dot, and its nine moves are listed beside it. The finding reads: No order goes wrong.">
</picture><br><sub><b>Sense Grid.</b> Every order in which three writes could reach two replicas, tried on the replicas themselves.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/quantum-docs-dark.webp">
  <img src="docs/media/quantum-docs-light.webp" width="100%" alt="Quantum Docs after its answer was moved: the paragraph reads 1 ms, inside the budget by 1.38 s. Under it, a table shows the change of each input: scripts down 12.8%, images down 18.3%, fonts down 2.7%, bandwidth up 20%, rtt down 26.7%. Beside it stand the 13-cell formula source and the dependency graph.">
</picture><br><sub><b>Quantum Docs.</b> The answer was moved from 1.12&nbsp;s to 819&nbsp;ms, and the five inputs shared the change.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/home-dark.webp">
  <img src="docs/media/home-light.webp" width="100%" alt="The home page: the statement 'Digital matter, engineered.' set large on the 12-column grid, under the kicker 'Making technology feel inevitable.'">
</picture><br><sub><b>Home.</b> The LCP element is never animated in.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/labs-dark.webp">
  <img src="docs/media/labs-light.webp" width="100%" alt="The labs index: the heading 'Living web experiments.' over a lead that begins 'Say what you want, and the page works out how'. Below, a field with the word LIGHT under 'One word, thirteen ways to make it', the line '0 of 11 checked', and a list that starts with Light, Shadow, Ink and Particles, each with the lab that makes it.">
</picture><br><sub><b>Labs index.</b> One word goes to all of them, and each brings back what its check found.</sub>
</td>
</tr>
</table>

<details>
<summary><b>Ten more screens: pages, tools and phone views</b></summary>

<br>

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/work-dark.webp">
  <img src="docs/media/work-light.webp" width="100%" alt="The work index: the heading 'Selected systems.', a lead, and a table of three projects: Mk.01, Mk.02 and Mk.03.">
</picture><br><sub><b>Work.</b> The three projects of the Mk series; their facts come from each project's README.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/case-study-dark.webp">
  <img src="docs/media/case-study-light.webp" width="100%" alt="The Mk.01 project page: the title, a one-line summary and a hero plate where orbits circle a central body over a dot grid.">
</picture><br><sub><b>Project page.</b> The hero plate is live, not a picture.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/about-dark.webp">
  <img src="docs/media/about-light.webp" width="100%" alt="The about page's profile header: 'I design the system and build the magic.'">
</picture><br><sub><b>About.</b> The frame shows the profile header; the working range and principles follow below it.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/colophon-dark.webp">
  <img src="docs/media/colophon-light.webp" width="100%" alt="The colophon's opening: 'How this site is built.', a button that shows the live metrics panel, and the first section, 'Measured, not claimed.'">
</picture><br><sub><b>Colophon.</b> Its numbers are computed, not typed.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/contact-dark.webp">
  <img src="docs/media/contact-light.webp" width="100%" alt="The contact page: the heading 'Write to Hwan.', a form with name, email, topic and message fields, and the email address beside it.">
</picture><br><sub><b>Contact.</b> The form is validated on the server, with or without JavaScript.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/palette-dark.webp">
  <img src="docs/media/palette-light.webp" width="100%" alt="The command palette open over the blurred home page. The query 'flu' has matched Holo Cascade, whose list of techniques names Stable Fluids.">
</picture><br><sub><b><kbd>⌘</kbd>+<kbd>K</kbd> palette.</b> Four-tier fuzzy matching runs over a static index.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/grid-overlay-dark.webp">
  <img src="docs/media/grid-overlay-light.webp" width="100%" alt="The grid overlay on Quantum Docs: twelve tinted columns and a caption reading 12 col, 24px gutter, 51px margin, press G to hide.">
</picture><br><sub><b>Grid overlay.</b> Pressing <kbd>G</kbd> shows it, and the values are measured live.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/perf-hud-dark.webp">
  <img src="docs/media/perf-hud-light.webp" width="100%" alt="The performance HUD over the Mk.03 project page, on a local preview, listing FPS, LCP, CLS, INP, TTFB, route, transfer and DOM size for this visit.">
</picture><br><sub><b>Performance HUD.</b> Pressing <kbd>P</kbd> shows this visit's Web Vitals, here on a local preview.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-home-dark.webp">
  <img src="docs/media/mobile-home-light.webp" width="72%" alt="The home page on a Pixel 7: the kicker 'Making technology feel inevitable.' above the statement 'Digital matter, engineered.'">
</picture><br><sub><b>Pixel 7 · home.</b> The frame shows the home page's statement on a phone.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-flicker-field-dark.webp">
  <img src="docs/media/mobile-flicker-field-light.webp" width="72%" alt="Flicker Field on a Pixel 7, the stage above its controls.">
</picture><br><sub><b>Pixel 7 · Flicker Field.</b> The stage sits above its controls.</sub>
</td>
</tr>
</table>

</details>

<details>
<summary><b>Every screen in both themes, side by side</b></summary>

<br>

| Light                                                                                                                                                                                                                             | Dark                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| <sub>Relay</sub><br><img src="docs/media/relay-page-light.webp" alt="Relay, light theme">                                                                                                                                         | <sub>Relay</sub><br><img src="docs/media/relay-page-dark.webp" alt="Relay, dark theme">                                                            |
| <sub>Pieces</sub><br><img src="docs/media/pieces-page-light.webp" alt="Pieces, light theme">                                                                                                                                      | <sub>Pieces</sub><br><img src="docs/media/pieces-page-dark.webp" alt="Pieces, dark theme">                                                         |
| <sub>Caustic Lens, Around a solid</sub><br><img src="docs/media/shadow-light.webp" alt="Caustic Lens, Around a solid, light theme">                                                                                               | <sub>Caustic Lens, Around a solid</sub><br><img src="docs/media/shadow-dark.webp" alt="Caustic Lens, Around a solid, dark theme">                  |
| <sub>Caustic Lens</sub><br><img src="docs/media/caustic-lens-light.webp" alt="Caustic Lens, light theme">                                                                                                                         | <sub>Caustic Lens</sub><br><img src="docs/media/caustic-lens-dark.webp" alt="Caustic Lens, dark theme">                                            |
| <sub>One Cut</sub><br><img src="docs/media/one-cut-light.webp" alt="One Cut, light theme">                                                                                                                                        | <sub>One Cut</sub><br><img src="docs/media/one-cut-dark.webp" alt="One Cut, dark theme">                                                           |
| <sub>Bone Script</sub><br><img src="docs/media/bone-script-light.webp" alt="Bone Script, light theme">                                                                                                                            | <sub>Bone Script</sub><br><img src="docs/media/bone-script-dark.webp" alt="Bone Script, dark theme">                                               |
| <sub>Bone Script, Written by cams</sub><br><img src="docs/media/machine-light.webp" alt="Bone Script, Written by cams, light theme">                                                                                              | <sub>Bone Script, Written by cams</sub><br><img src="docs/media/machine-dark.webp" alt="Bone Script, Written by cams, dark theme">                 |
| <sub>Flicker Field, Cells</sub><br><img src="docs/media/flicker-cells-light.webp" alt="Flicker Field, Cells, light theme">                                                                                                        | <sub>Flicker Field, Cells</sub><br><img src="docs/media/flicker-cells-dark.webp" alt="Flicker Field, Cells, dark theme">                           |
| <sub>Flicker Field, Life</sub><br><img src="docs/media/life-page-light.webp" alt="Flicker Field, Life, light theme">                                                                                                              | <sub>Flicker Field, Life</sub><br><img src="docs/media/life-page-dark.webp" alt="Flicker Field, Life, dark theme">                                 |
| <sub>Glyph Suite, Marbles</sub><br><img src="docs/media/marbles-page-light.webp" alt="Glyph Suite, Marbles, light theme">                                                                                                         | <sub>Glyph Suite, Marbles</sub><br><img src="docs/media/marbles-page-dark.webp" alt="Glyph Suite, Marbles, dark theme">                            |
| <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-light.webp" alt="Holo Cascade, light theme">                                                                                                                         | <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-dark.webp" alt="Holo Cascade, dark theme">                                            |
| <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-light.webp" alt="Flicker Field, light theme">                                                                                                                      | <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-dark.webp" alt="Flicker Field, dark theme">                                         |
| <sub>Sonic Orbit, A word</sub><br><img src="docs/media/sonic-word-light.webp" alt="Sonic Orbit singing LIGHT, light theme">                                                                                                       | <sub>Sonic Orbit, A word</sub><br><img src="docs/media/sonic-word-dark.webp" alt="Sonic Orbit singing LIGHT, dark theme">                          |
| <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-light.webp" alt="Sonic Orbit, light theme">                                                                                                                            | <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-dark.webp" alt="Sonic Orbit, dark theme">                                               |
| <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-light.webp" alt="Glyph Suite, light theme">                                                                                                                            | <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-dark.webp" alt="Glyph Suite, dark theme">                                               |
| <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-light.webp" alt="Sense Grid, light theme: two grids of 20 × 14 cells with identical colours and the same digest, 034971ad. The readouts say Converged and 0 in flight."> | <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-dark.webp" alt="Sense Grid, dark theme">                                                  |
| <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-light.webp" alt="Quantum Docs, light theme">                                                                                                                         | <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-dark.webp" alt="Quantum Docs, dark theme">                                            |
| <sub>Home</sub><br><img src="docs/media/home-light.webp" alt="Home, light theme">                                                                                                                                                 | <sub>Home</sub><br><img src="docs/media/home-dark.webp" alt="Home, dark theme">                                                                    |
| <sub>Labs index</sub><br><img src="docs/media/labs-light.webp" alt="Labs index, light theme">                                                                                                                                     | <sub>Labs index</sub><br><img src="docs/media/labs-dark.webp" alt="Labs index, dark theme">                                                        |
| <sub>Work</sub><br><img src="docs/media/work-light.webp" alt="Work, light theme">                                                                                                                                                 | <sub>Work</sub><br><img src="docs/media/work-dark.webp" alt="Work, dark theme">                                                                    |
| <sub>Project page</sub><br><img src="docs/media/case-study-light.webp" alt="Project page, light theme">                                                                                                                           | <sub>Project page</sub><br><img src="docs/media/case-study-dark.webp" alt="Project page, dark theme">                                              |
| <sub>About</sub><br><img src="docs/media/about-light.webp" alt="About, light theme">                                                                                                                                              | <sub>About</sub><br><img src="docs/media/about-dark.webp" alt="About, dark theme">                                                                 |
| <sub>Colophon</sub><br><img src="docs/media/colophon-light.webp" alt="Colophon, light theme">                                                                                                                                     | <sub>Colophon</sub><br><img src="docs/media/colophon-dark.webp" alt="Colophon, dark theme">                                                        |
| <sub>Contact</sub><br><img src="docs/media/contact-light.webp" alt="Contact, light theme">                                                                                                                                        | <sub>Contact</sub><br><img src="docs/media/contact-dark.webp" alt="Contact, dark theme">                                                           |
| <sub>⌘K palette</sub><br><img src="docs/media/palette-light.webp" alt="⌘K palette, light theme">                                                                                                                                  | <sub>⌘K palette</sub><br><img src="docs/media/palette-dark.webp" alt="⌘K palette, dark theme">                                                     |
| <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-light.webp" alt="Grid overlay, light theme">                                                                                                                         | <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-dark.webp" alt="Grid overlay, dark theme">                                            |
| <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-light.webp" alt="Performance HUD, light theme">                                                                                                                       | <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-dark.webp" alt="Performance HUD, dark theme">                                          |
| <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-light.webp" width="72%" alt="Home on Pixel 7, light theme">                                                                                                         | <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-dark.webp" width="72%" alt="Home on Pixel 7, dark theme">                            |
| <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-light.webp" width="72%" alt="Flicker Field on Pixel 7, light theme">                                                                              | <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-dark.webp" width="72%" alt="Flicker Field on Pixel 7, dark theme"> |

<sub>Captured from <code>npm run preview</code> with the system colour scheme emulated: desktop at 1,280 × 900, the Relay at 1,280 × 1,200, and device pixel ratio 2, stored 1,400&nbsp;px wide (the home page 1,680&nbsp;px), Pixel 7 at its own profile. The Sense Grid stages were extended with their own background to match the height of the image beside them. Pages were captured with reduced motion so that scroll reveals are complete. Labs were captured running.</sub>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Quick start

_Four commands take you from a clone to all nine labs running on your machine._

> [!IMPORTANT]
> Use **Node 22.18 or later on the 22 line, or 23.6 or later**; check with `node --version`. The configuration file is TypeScript ([`svelte.config.ts`](svelte.config.ts)), and Node strips its types without a flag from 23.6 on, and on the 22 line from 22.18; 23.0 to 23.5 need the `--experimental-strip-types` flag.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git
cd Mk.01-SvelteKit-WebStudio
npm install
npm run dev
```

Open <http://localhost:5173> and press <kbd>⌘</kbd>+<kbd>K</kbd> (or <kbd>Ctrl</kbd>+<kbd>K</kbd>) to jump to a page, project or lab.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Installation

_Node and a browser run the site; one more download runs every check that CI runs._

| Requirement | Version and why                                                                                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js     | 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in [Quick start](#-quick-start)                                                                                                       |
| npm         | ships with Node; the lockfile is `package-lock.json`                                                                                                                                                  |
| A browser   | WebGL2, with float render targets for Caustic Lens, Holo Cascade, Flicker Field and the drums; the other labs that draw need WebGL2 only, and the rest of the site, the Relay included, needs neither |
| Chromium    | installed by Playwright, for `npm run test:e2e` and the measuring scripts in [`docs/tools`](docs/tools)                                                                                               |

<details>
<summary><b>Full setup: the CI sequence, step by step</b></summary>

<br>

```sh
npm ci             # exact versions from package-lock.json
npm run check      # svelte-kit sync + svelte-check, strict TypeScript
npm run lint       # prettier --check . && eslint
npm run test:unit  # Vitest, beside the source
npx playwright install --with-deps chromium
npm run test:e2e   # builds, serves on :4173, runs desktop + Pixel 7
```

These are the `run` steps of [`ci.yml`](.github/workflows/ci.yml), after checkout and setup-node. There they run side by side: one job for the first two checks, two that share the unit tests and four that share the browser tests. The fifth installs the browser for the browser suite. On Linux, `--with-deps` also installs the system libraries that Chromium needs. On macOS and Windows you can leave it out.

While you work, `npm run verify` does the first three for what has changed: it checks types and style from where they stood last time, and runs the unit tests that a changed file can reach (`npm run test:changed`).

To serve the production build yourself:

```sh
npm run build
npm run preview    # http://localhost:4173
```

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Usage

_Once the site runs, one shortcut reaches every lab, and each lab answers to your pointer._

Every lab control is a native element or an ARIA slider that takes the keyboard, except Flicker Field's Pearson map. The map is pointer only, and so are the stages but for Bone Script's weight and feet and the corners of an outline in One Cut.

| Keys                                                                                                               | Does                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <kbd>⌘</kbd>+<kbd>K</kbd><br><kbd>Ctrl</kbd>+<kbd>K</kbd><br><kbd>/</kbd>                                          | Search pages, projects and labs, and run commands                                                                                                                                                         |
| <kbd>G</kbd>                                                                                                       | Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin                                                                                                                             |
| <kbd>P</kbd>                                                                                                       | Show this visit's FPS, LCP, CLS, INP, TTFB, last route change, transfer and DOM size                                                                                                                      |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>Home</kbd> <kbd>End</kbd>                                                           | Move Holo Cascade's focused time slider, so the ink runs forwards or back                                                                                                                                 |
| <kbd>Esc</kbd>                                                                                                     | Close the palette or the mobile menu and return focus                                                                                                                                                     |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>PgUp</kbd> <kbd>PgDn</kbd> <kbd>Home</kbd> <kbd>End</kbd> | Step a focused Quantum Docs number, or an answer, (<kbd>PgUp</kbd> and <kbd>PgDn</kbd> ×10, <kbd>Home</kbd> and <kbd>End</kbd> to its limits); drag it, or hold <kbd>Shift</kbd> to drag ten times slower |

<kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>/</kbd>, <kbd>G</kbd> and <kbd>P</kbd> are handled in [`CommandPalette.svelte`](src/lib/components/layout/CommandPalette.svelte), which opens the [grid overlay](src/lib/components/layout/GridOverlay.svelte) and the [performance HUD](src/lib/components/layout/PerfHud.svelte). <kbd>Esc</kbd> closes the palette through its native `<dialog>`, and the mobile menu in [`SiteHeader.svelte`](src/lib/components/layout/SiteHeader.svelte). The keys that step a number are in [`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte). [`interactions.test.ts`](tests/interactions.test.ts) presses <kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>G</kbd>, <kbd>P</kbd> and <kbd>Esc</kbd>, [`labs.test.ts`](tests/labs.test.ts) and [`document.test.ts`](tests/document.test.ts) step a Quantum Docs number and an answer with the arrow keys, and [`writing.test.ts`](tests/writing.test.ts) does the same to Holo Cascade's time.

Shortcuts are ignored while you type in a field or hold <kbd>⌘</kbd>, <kbd>Ctrl</kbd> or <kbd>Alt</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> and <kbd>Ctrl</kbd>+<kbd>K</kbd> still open the palette), and a held key does not repeat. The theme (Auto, Light or Dark) is set from the footer or the palette, and it is applied before the first paint.

On a lab's stage, the pointer does this:

- **Holo Cascade.** Drag across the ink to smear it, and the lab plans again from what you left. In Stir mode a mouse stirs the fluid as it moves; a pen or finger presses first.
- **Bone Script.** Drag the weight or a foot, or click where the weight should hang. Both also take the arrow keys, 4&nbsp;mm a step or 16&nbsp;mm with <kbd>Shift</kbd>. **Save as SVG** gives the plate as one outline in millimetres. Choose **Written by cams** for the machine: turn the crank with the slider or let it turn, make the saw worse, and **Save the parts** as one sheet. The link `/labs/bone-script#machine` opens that mode.
- **Glyph Suite.** A mouse or pen pushes the particles aside; a finger presses first. In Drum mode, press a letter to strike it, or drag across the word to strike each letter in turn. Choose **Major**, **Minor** or **Song** to bend the letters into chords, and **Save outline as SVG** to take the word with you as one path, ready for a laser cutter. The link `/labs/glyph-suite#drum` opens that mode. In Marbles, drag the step from −4,000 to 4,000 to see a gas become the word and fly apart again, and click a marble to nudge it (`/labs/glyph-suite#marbles`).
- **Caustic Lens.** Drag to walk round the glass and to lift it. Choose **Around a solid** to carve a thing with another word on every side: type up to three, turn the table with the slider or by dragging, press **Turn it round** to see them in turn, and **Save as STL** to print it. A link such as `/labs/caustic-lens#word=SUN&shadow&second=MOON&third=STARS` holds all three.
- **One Cut.** The sheet folds, is cut and opens by itself; drag **The sheet is** to do it by hand, and drag across the stage to see it from the side. Choose **An outline** to pull the corners of a shape of your own, or walk to one and move it with the arrow keys, half a unit a step or two with <kbd>Shift</kbd>. **Save the folds** gives a drawing with mountains, valleys and the outline, ready to print. The link `/labs/one-cut#outline=4_4-20_4-12_20` holds an outline.
- **Flicker Field.** Drag across the word to cut it, and watch it heal. **Cut a hole** does it for you, **Plant it again** starts from the first cells, and **Teach it this word** lets you watch the lessons; a word it cannot grow starts them by itself. Choose **Chemistry** to sow a reaction along the word instead, and drag to paint in it. The link `/labs/flicker-field#chemistry` opens that mode. **Life** looks for the word's past: play it, ask for one generation **Further back**, or **Grow a garden of Eden** (`/labs/flicker-field#life` and `#life=eden`).
- **Sense Grid.** Drag to paint. In **Every order** mode, press or drag over the dots to read the schedule behind each one, and switch off a rule to see the shortest way for things to go wrong. The link `/labs/sense-grid#orders` opens that mode.
- **Sonic Orbit.** A mouse or pen moving over the stage tilts the ring. Choose **A word** and press **Sing the word** to hear it and see it light up from what is heard. **One note** makes a hum of it, **Score underneath** plays the two together, and **Save as WAV** writes the three seconds to a file for any spectrogram you like. The link `/labs/sonic-orbit#word=LIGHT&sung` opens that mode.

- **Relay.** Type a word and watch it go down the line. Wipe over a picture with a finger or a mouse, or press **Wipe**; move an engine up or down, or leave it out; then send the word round again. The link `/labs/relay#word=2026` holds a word.
- **Pieces.** Type a word, or choose **A drawing** and draw with a mouse, a finger or the arrow keys and <kbd>Space</kbd>. Press a poster to let it happen and again to go back. **Save poster** gives the PNG with the cause in it, and dropping that file anywhere on the page opens it. **Damage** spoils the cause by degrees. The link `/labs/pieces#word=2026` holds a word.

In those eight labs the controls sit in the Parameters panel next to the stage, or under it below 64&nbsp;rem (1,024&nbsp;px); [Accessibility](#-accessibility) says how each is operated. Sonic Orbit has two exceptions: its **Play generative score** or **Sing the word** button sits on the stage, and the step cells of the score sit below the Instrument. Quantum Docs has no stage: drag or key any number in its prose. A blue one is an input. A black one is an answer, and the panel below the prose shows what moved to give it, holds the inputs and keeps the answers you name, and asks for a word such as "over budget". Edit each formula in the source panel.

A word typed in one lab is there in the next one that takes a word, however you get to it. **Same word in**, under the field, lists them.

**Reset** restores the defaults listed in [Reference](#-reference) and forgets the word; Sonic Orbit keeps its current seed. Sense Grid has it in Every order only, and Quantum Docs has **Put back** instead.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Architecture

_Behind every lab stand the same five layers and one rule: each layer depends only on the layers beneath it._

Engines import nothing from Svelte (`grep -rn svelte src/lib/engine` finds nothing), and components make no WebGL calls: they use the scene interface they receive. The block diagram shows the five layers, top to bottom: routes; the `Instrument` frame and its controls, and `registry.ts`; the fourteen engines; the shared core (`gl/`, `surface.ts`, `color.ts`, `random.ts`); and the browser platform.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93", "nodeTextColor": "#ffffff", "textColor": "#ffffff"}, "themeCSS": ".label, .label p, .label span, .nodeLabel { color: #ffffff !important; fill: #ffffff !important; }"}}%%
block-beta
  columns 48
  routes["Routes · pages, robots.txt, sitemap.xml, search.json"]:48
  space:48
  inst["Instrument · Range · Toggle · Segmented"]:24 reg["registry.ts · one import() per lab"]:24
  space:48
  optics["optics"]:6 bone["bone"]:6 fluid["fluid"]:6 reaction["reaction"]:6 audio["audio"]:6 glyph["glyph"]:6 crdt["crdt"]:6 calc["calc"]:6
  space:48
  gl["gl/ · programs, targets, passes"]:16 surface["surface.ts · canvas lifecycle"]:16 color["color.ts · random.ts"]:16
  space:48
  platform["WebGL2 · Web Audio · Workers · OffscreenCanvas · BroadcastChannel · Observers"]:48
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  class routes ink
  class inst,reg accent
  class optics,bone,fluid,reaction,audio,glyph,crdt,calc violet
  class gl,surface,color azure
  class platform ink
```

<sub>Colour key for the diagrams in this section: blue, components and the main thread; violet, lab engines; azure, the shared core; dark grey, routes, content and platform; grey, `$modules` and the build's output. In an engine's own diagrams, colour only groups related nodes, and every node is named.</sub>

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/layers-dark.svg">
  <img src="docs/media/diagrams/layers-light.svg" width="100%" alt="Layer diagram: routes on top; the Instrument frame and its controls, and registry.ts, below; then the fourteen engines optics, shadow, fold, bone, writer, fluid, tissue, life, reaction, audio, glyph, gas, crdt and calc; then gl, surface.ts, color.ts and random.ts; and the platform APIs at the bottom.">
</picture>

</details>

At run time the work spreads over five execution contexts, four in each tab plus the other tabs. The diagram shows what each context runs and what travels between them:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart LR
  accTitle: Five execution contexts at run time
  accDescr: The main thread, which runs the UI, the CRDT and the formula sheet, sends work to the GPU (glass, bone, fluid, reaction, orbits, drums, tree), the audio thread (the Web Audio graph) and a module worker (the glyph field, or the solver for the glass, the bone, the drums, the sound, every order or a proof). Over a BroadcastChannel it exchanges messages with other tabs.
  tabs["Other tabs<br/>the same Sense Grid"]:::ink
  subgraph Tab["One browser tab"]
    main["Main thread<br/>UI · CRDT · formula sheet"]:::accent
    gpu["GPU<br/>glass · bone<br/>fluid · reaction<br/>orbits · drums<br/>tree"]:::violet
    audio["Audio thread<br/>Web Audio graph"]:::violet
    worker["Module worker<br/>glyph field, or<br/>glass, bone, drums,<br/>sound, orders, proofs"]:::violet
    main -- "draw calls" --> gpu
    main -- "scheduled notes" --> audio
    main -- "messages" --> worker
  end
  tabs <-- "BroadcastChannel" --> main
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style Tab fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/contexts-dark.svg">
  <img src="docs/media/diagrams/contexts-light.svg" width="100%" alt="Execution contexts: the main thread (UI, CRDT, formula sheet) sends work to the GPU (glass, bone, fluid, reaction, orbits, drums, tree), the audio thread (Web Audio graph) and a module worker (glyph field, or the solver for glass, bone, drums, sound, orders and proofs), and exchanges messages with other tabs over a BroadcastChannel.">
</picture>

</details>

The content flow shows what enters at build time, and that a lab page in the browser pulls in exactly one engine:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart LR
  accTitle: Content at build time, one engine at run time
  accDescr: At build time, project and experiment JSON feed $modules, which holds the lab and project lists that pages, search.json and the sitemap read. Journal entries in Markdown or MDX would become prerendered pages and feed rss.xml, sitemap.xml and search.json; there are none yet. In the browser, the command palette reads search.json, and a lab page imports one engine through registry.ts.
  md["journal entries<br/>Markdown, MDX<br/>none yet"]:::ink
  json["projects · experiments<br/>JSON"]:::ink
  modules["$modules<br/>lab and<br/>project lists"]:::soft
  rss["rss.xml"]:::soft
  sitemap["sitemap.xml"]:::soft
  search["search.json"]:::soft
  pages["prerendered<br/>pages"]:::soft
  palette["⌘K palette"]:::accent
  chunk["registry.ts<br/>one import()"]:::accent
  engine["one lab<br/>engine"]:::violet
  md -.-> rss & sitemap & search & pages
  json --> modules
  modules --> sitemap & search & pages
  search -- "at run time" --> palette
  pages -- "at run time" --> chunk --> engine
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

A lab page knows only a slug. Its `load` awaits the lab's own chunk, so the prerendered HTML already holds the whole instrument and **nothing moves when the engine starts**. On 2026-12-31 all nine pages kept their height to the pixel at 1,280 × 900, 1,920 × 1,080 and 390 × 844, with JavaScript off and on. A test in [`performance.test.ts`](tests/performance.test.ts) holds them to it.

If the device lacks a capability, the lab explains why instead of showing a blank stage. If the browser takes the GPU context away, the lab says it is paused and starts again when the context returns.

<details>
<summary><b>What happens when a lab opens</b></summary>

<br>

The sequence diagram opens Holo Cascade, from the prerendered page to its frame loop:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Opening a lab page
  accDescr: The prerendered page paints first, with the whole instrument in it, while registry.ts imports the lab chunk, 17.0 kB gzip of its own for Holo Cascade. The page hydrates in place at the same height. The chunk probes WebGL2. If a capability is missing it shows a written explanation; otherwise createSurface observes size, visibility, theme and motion and calls the scene's frame every visible frame. If the GPU context is lost, the lab shows that it is paused and builds a new scene when the context returns.
  autonumber
  participant V as Visitor
  participant P as labs/[slug] page
  participant G as registry.ts
  participant C as Lab chunk
  participant S as createSurface
  V->>P: open /labs/holo-cascade<br/>prerendered HTML<br/>paints first
  Note over P: the whole<br/>instrument is there
  P->>G: load() calls<br/>experiments[slug]()
  G-)C: import()<br/>its own chunk,<br/>17.0 kB gzip
  C-->>P: HoloCascade<br/>component
  P->>C: hydrate in place,<br/>same height
  C->>C: createGL() probes<br/>WebGL2 and<br/>float render targets
  alt capability missing
    C-->>V: GLUnsupportedError,<br/>shown as a written<br/>explanation
  else supported
    C->>S: createSurface(<br/>canvas, scene)
    Note over S: observes size,<br/>theme, motion<br/>and visibility
    loop every frame while visible
      S->>C: frame({ now, dt,<br/>elapsed, reduced })
      C->>C: solve a little,<br/>carry the ink,<br/>display
    end
  end
  opt GPU context lost
    C-->>V: "Paused"
    C->>C: new scene<br/>on return
  end
```

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Deep dives

_Each lab comes down to one hard problem; each topic shows how its engine solves it, what that costs and where it stops._

Every lab runs backwards: you name the result, and the engine looks for what causes it. None is taken at its word, since each then runs its find forwards:

| Lab                                 | You ask for                                        | The engine finds                       | Then it checks, forwards                                                       |
| ----------------------------------- | -------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| [Relay](#relay)                     | the picture that the engine before made            | a cause for it, six times over         | each cause, run; and a reader who does not know the word                       |
| [Pieces](#pieces)                   | a word or a drawing, and any poster made here      | the cause, written into the picture    | the cause, read back and run; damaged by degrees until it is lost              |
| [Caustic Lens](#caustic-lens)       | light in this word                                 | the relief of a pane of glass          | rays traced through the pane                                                   |
| Caustic Lens, around a solid        | up to three words, one from each side              | one solid on a turntable               | the shadows of its triangles, laid over the words                              |
| [One Cut](#one-cut)                 | a sheet that one straight cut frees this word from | the folds, and the order of all layers | the knife, through every layer; and a search for paper that goes through paper |
| [Bone Script](#bone-script)         | a word that carries this weight                    | the bone between its letters           | the plate, solved again on a finer grid, and a floor under every other shape   |
| Bone Script, by cams                | a machine that writes this word                    | three cams                             | the finished edges, turned once                                                |
| [Holo Cascade](#holo-cascade)       | ink in this word                                   | the forces on a fluid, step by step    | the fluid, run with those forces                                               |
| [Flicker Field](#flicker-field)     | cells that become this word                        | the one rule they all follow           | the word, grown from a cell for each letter                                    |
| Flicker Field, Life                 | what this word was before                          | a pattern four generations older       | the Game of Life                                                               |
| [Sonic Orbit](#sonic-orbit), A word | a sound that looks like this word                  | its 24,576 samples                     | the same picture, taken from what goes to the speakers                         |
| [Glyph Suite](#glyph-suite), Drum   | a chord from each letter                           | the outline of the letter              | the drum equation, solved again on a finer grid                                |
| Glyph Suite, Marbles                | marbles that end up as this word                   | a gas, 4,000 steps earlier             | the laws of motion, to the last bit                                            |
| [Sense Grid](#sense-grid)           | an order that breaks it                            | the shortest schedule that does        | the same schedule, on replicas that live all through it                        |
| [Quantum Docs](#quantum-docs)       | this answer                                        | the smallest change to the inputs      | the document, recomputed                                                       |

The word itself goes from lab to lab: type it in one, and the line **Same word in** under the field leads to the other materials it can be made of. It travels in the address, after the `#`, as in `/labs/holo-cascade#word=LIGHT`, so a link or a reload keeps it and the server is never sent it ([`word.ts`](src/lib/components/labs/word.ts), [`word.test.ts`](tests/word.test.ts)).

- [**Surface**](#surface): one lifecycle for every live canvas
- [**GL toolkit**](#gl-toolkit): one WebGL2 toolkit for every GPU scene
- [**Caustic Lens**](#caustic-lens): a glass solved for the light it throws, and a solid solved for its shadows
- [**One Cut**](#one-cut): a sheet of paper folded so that one straight cut frees a word
- [**Bone Script**](#bone-script): a word that carries a weight, with a floor under every other shape, and a machine that writes it
- [**Holo Cascade**](#holo-cascade): ink that flows into any word, by a fluid solver run through its own adjoint
- [**Flicker Field**](#flicker-field): cells that grow into your word, heal when cut and are taught while you watch, and the past of a word in the Game of Life
- [**Sonic Orbit**](#sonic-orbit): a sound whose spectrogram is your word, and a score that holds its rhythm through main-thread stalls
- [**Glyph Suite**](#glyph-suite): letters that ring as drums, and marbles that run back to a word
- [**Sense Grid**](#sense-grid): two replicas that agree over a bad network, and a search for any order that breaks them
- [**Quantum Docs**](#quantum-docs): a document whose numbers are formulas
- [**Relay**](#relay): one word through six engines, none of which is told what it says
- [**Pieces**](#pieces): six posters that hold the cause of a word, and let it happen

| Module                                                                              | Lines¹ | Shaders | Unit tests² |
| ----------------------------------------------------------------------------------- | -----: | ------: | ----------: |
| [core](#surface)<br><sub>surface, colour, random, workers</sub>                     |    572 |       0 |          19 |
| [gl](#gl-toolkit)<br><sub>shared by the GPU labs</sub>                              |    534 |       1 |           5 |
| [optics](#caustic-lens)<br><sub>Caustic Lens, the glass</sub>                       |  1,467 |       6 |           9 |
| [shadow](#caustic-lens)<br><sub>Caustic Lens, the solid</sub>                       |  1,724 |       5 |          15 |
| [fold](#one-cut)<br><sub>One Cut</sub>                                              |  4,801 |      10 |         125 |
| [ground](#one-cut)<br><sub>planes, outlines and logic, under four of the labs</sub> |    781 |       0 |          10 |
| [bone](#bone-script)<br><sub>Bone Script, the plate</sub>                           |  1,865 |       1 |          18 |
| [writer](#bone-script)<br><sub>Bone Script, the machine</sub>                       |  1,874 |       2 |          18 |
| [fluid](#holo-cascade)<br><sub>Holo Cascade</sub>                                   |  2,439 |      32 |           7 |
| [tissue](#flicker-field)<br><sub>Flicker Field, the cells</sub>                     |  1,577 |      12 |          11 |
| [life](#flicker-field)<br><sub>Flicker Field, the past</sub>                        |  1,206 |       2 |          13 |
| [reaction](#flicker-field)<br><sub>Flicker Field, the chemistry</sub>               |    293 |       3 |           — |
| [audio](#sonic-orbit)<br><sub>Sonic Orbit</sub>                                     |  1,730 |       3 |          26 |
| [glyph](#glyph-suite)<br><sub>Glyph Suite, drums and particles</sub>                |  2,636 |       2 |          36 |
| [gas](#glyph-suite)<br><sub>Glyph Suite, the marbles</sub>                          |    829 |       4 |          12 |
| [commission](#pieces)<br><sub>Pieces, one question for all and the stages</sub>     |  1,620 |       0 |          44 |
| [works](#pieces)<br><sub>Pieces, the file that holds its cause</sub>                |    397 |       0 |          12 |
| [relay](#relay)<br><sub>Relay</sub>                                                 |  1,014 |       0 |          26 |
| [crdt](#sense-grid)<br><sub>Sense Grid</sub>                                        |  1,030 |       4 |          45 |
| [calc](#quantum-docs)<br><sub>Quantum Docs</sub>                                    |  1,704 |       0 |          59 |

<sub>¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's code-only figure is 26,355 (see [Codebase](#-codebase)).<br>² Vitest cases after parameterised tests expand: `color.ts` has 6, `random.ts` 4 and `desk.ts` 9; the 4 search tests, the 3 on page data, the 3 on what the labs remember and the 6 on which engine may use which sit outside `src/lib/engine`. The fluid row includes `reference.ts`, 218 lines of float64 solver that only the tests and [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) run. The colophon counts `it()` blocks instead (356). A dash means the module has no unit tests and is checked in the browser. [What the tests do not cover](#not-covered) lists the untested files, and each topic's Tests label names its browser tests.</sub>

Each topic opens with what it does, its source and one diagram; the equations, costs and tests unfold under **How it works**. Longer notes with citations are in [`engines.md`](docs/engines.md), and the decisions are in [`docs/adr`](docs/adr).

### Surface

_One function, `createSurface`, owns sizing, scheduling, sleeping and preference handling for the live canvases (Glyph Suite's worker mirrors it), and leaves a scene only to draw._

**Source.** [`surface.ts`](src/lib/engine/surface.ts) · [`color.ts`](src/lib/engine/color.ts) · [`random.ts`](src/lib/engine/random.ts)<br>
**Tests.** [`color.test.ts`](src/lib/engine/color.test.ts) · [`random.test.ts`](src/lib/engine/random.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The state diagram follows a surface, which sleeps until something wakes it, runs while visible and pauses when it leaves the viewport or the tab is hidden:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#5b5c63", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
stateDiagram-v2
  accTitle: States of a surface
  accDescr: createSurface starts Asleep. Wake, resize, theme, motion preference or pointer moves it to Running, where it alternates between Scheduled and Drawing on requestAnimationFrame until frame returns false, which puts it back to sleep. Going off-screen or hiding the tab pauses it, and becoming visible again resumes it; destroy releases every observer.
  direction TB
  [*] --> Asleep: createSurface()
  Asleep --> Running: wake(), resize, theme, motion, pointer
  state Running {
    direction LR
    Scheduled --> Drawing: requestAnimationFrame
    Drawing --> Scheduled: frame() keeps going
  }
  Running --> Asleep: frame() returns false
  Running --> Paused: off-screen · tab hidden
  Paused --> Running: visible again
  Running --> [*]: destroy(), from any state, releases every observer
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Seventeen live scenes (the home page's pointer-driven lattice, under "Live experiment", and sixteen in the eight labs that draw) need the same sizing, scheduling, sleeping and preference handling. Written seventeen times, they would drift apart, so [ADR 0002](docs/adr/0002-one-canvas-lifecycle.md) puts all of it in [`createSurface`](src/lib/engine/surface.ts) and leaves a scene only to draw. Glyph Suite is the exception on its default path: its canvas belongs to a worker, so [`host.ts`](src/lib/engine/glyph/host.ts) mirrors the observers on the page, and the worker runs its own loop with $`\Delta t`$ clamped to 1/30&nbsp;s. Only its main-thread fallback calls `createSurface`.

**Principle.** One `requestAnimationFrame` loop per canvas. The time step is clamped to 1/20&nbsp;s, and the first frame after a sleep counts as 1/60&nbsp;s. The loop sleeps when the scene's `frame` returns false. It starts again on `wake()`, which scenes call for pointer input, and on a resize, a theme or motion change, or a return to view. A scene that was running when the tab was hidden takes the clamp on its first frame back. Animated time stops while reduced motion is requested. A scene that animates from `elapsed` therefore honours the preference without a branch:

<div align="center">

$`\displaystyle \begin{aligned} \Delta t_0 &= \tfrac{1}{60}\,\mathrm{s}\\ \Delta t_n &= \min\!\left(t_n - t_{n-1},\ \tfrac{1}{20}\,\mathrm{s}\right)\\ \text{elapsed}_{n} &= \text{elapsed}_{n-1} + m\,\Delta t_n\\ m &= \begin{cases}1 & \text{motion allowed}\\ 0 & \text{reduced motion}\end{cases} \end{aligned}`$

</div>

The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and the frame rate is sampled every 500&nbsp;ms. Here $`\Delta t_0`$ is the step of the first frame after each sleep, not only of the page's first frame.

**Structure.** [`color.ts`](src/lib/engine/color.ts) holds sRGB ↔ OKLab[^ottosson], `mixOklab`, `rotateHue` and `readTokens`. [`random.ts`](src/lib/engine/random.ts) holds Mulberry32, FNV-1a and weighted choice.

**Cost.** A settled, hidden or off-screen canvas costs no frames.

**Tests.** `color.test.ts` and `random.test.ts` check colour and random numbers. `surface.ts` has no unit test of its own: it needs a real browser. Every lab canvas in the browser suite runs through it except the one Glyph Suite's particles are drawn on, which Chromium hands to the worker ([Glyph Suite](#glyph-suite)).

**Limits.** Below 20&nbsp;fps, simulated time falls behind the clock, because each step is clamped. A change of pixel ratio alone waits for the next resize. No unit test covers the file.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### GL toolkit

_Eight labs share one WebGL2 toolkit instead of a 3D library._

**Source.** [`gl/index.ts`](src/lib/engine/gl/index.ts)<br>
**Tests.** [`gl.test.ts`](src/lib/engine/gl/gl.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The class diagram shows the toolkit: programs, render targets, ping-pong pairs and full-screen passes:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}, "class": {"hideEmptyMembersBox": true}}}%%
classDiagram
  accTitle: Classes of the GL toolkit
  accDescr: GLContext holds the WebGL2 context and float capability flags and tracks every resource for dispose. Program keeps uniform locations by name; Target pairs a texture with a framebuffer and its texel size; Stack does the same for several layers at once; Swap holds a read and a write Target for ping-pong passes. A Pass draws a Program into a Target, and a missing capability raises GLUnsupportedError.
  direction LR
  class GLContext {
    +gl: WebGL2RenderingContext
    +halfFloat: boolean
    +fullFloat: boolean
    +floatLinear: boolean
    +track(release) untrack
    +dispose()
  }
  class Program {
    +program: WebGLProgram
    +uniforms: name → location
    +use()
  }
  class Target {
    +texture
    +framebuffer
    +width, height
    +texel: [1/w, 1/h]
    +release()
  }
  class Stack {
    +texture: layers
    +parts: framebuffers
    +width, height, layers
    +release()
  }
  class Swap {
    +read: Target
    +write: Target
    +swap()
    +release()
  }
  class Pass {
    +program: Program
    +run(target or null, uniforms)
  }
  class GLUnsupportedError {
    <<Error>>
  }
  GLContext ..> GLUnsupportedError : raises
  GLContext --> Program : tracks
  GLContext --> Target : tracks
  GLContext --> Stack : tracks
  Program <-- Pass : uses
  Target <.. Pass : draws into
  Target --* Swap : holds two
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Every lab but Quantum Docs draws on the GPU. They need only programs, render targets, ping-pong pairs, full-screen passes and a way back from a lost context. All of it fits in 460 lines, so nothing is hidden behind a library.

**Principle.** `createGL` probes the context before any scene runs. It needs WebGL2, and with `requireHalfFloat`, which the fluid, reaction and drum scenes set, at least one of `EXT_color_buffer_float` or `EXT_color_buffer_half_float`. It also records whether float textures filter linearly. A missing capability raises `GLUnsupportedError`, which the lab turns into a sentence.

**Structure.** Four details of the toolkit:

- **No vertex buffers.** One oversized triangle takes its corners from `gl_VertexID` (`FULLSCREEN_VERTEX`), so there is no diagonal seam and no buffer to bind.
- **Shader errors explain themselves.** `annotateShaderLog` quotes the failing GLSL line with its neighbours and line numbers, marked with `>`.
- **Up to eight layers at once.** A cell of [Flicker Field](#flicker-field) holds more than four numbers, so `createStack` makes a target of several layers, and one pass writes them all.
- **Framebuffers are checked.** An incomplete target raises a typed error, so a broken target fails with a message instead of drawing black.
- **Lost contexts come back.** `mountScene` destroys the scene on `webglcontextlost` and creates a new one on `webglcontextrestored`. Parameters live outside the scene, so they survive.

**Cost.** `createProgram` reflects every uniform location once, at link time, so a pass sets uniforms from a map and never queries the driver per frame. A pass binds one attribute-less vertex array and draws three vertices.

**Tests.** [`gl.test.ts`](src/lib/engine/gl/gl.test.ts) checks that the log quotes the failing line, and that logs it cannot parse pass through unchanged. It also checks that `mountScene` rebuilds a scene after a loss, stops listening once unmounted and reports why a scene cannot start. Context creation needs a real WebGL2 context (in CI, SwiftShader's), so the live-frames test in [`labs.test.ts`](tests/labs.test.ts) covers it, with a case each for Holo Cascade, Flicker Field and Sonic Orbit. A second test takes the context away from each of the three and gives it back, and [`drum.test.ts`](tests/drum.test.ts) does the same to a drum.

**Limits.** The simulation's state lives on the GPU, so after a lost context the fluid and the pattern start over. If the browser never gives the context back, the lab stays paused until the visitor reloads it.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Caustic Lens

_Light in the shape of a word, two ways: through a pane of clear glass that bends it into the letters, or around one solid that casts another word each time it turns._

**Source.** [`transport.ts`](src/lib/engine/optics/transport.ts) · [`cosine.ts`](src/lib/engine/optics/cosine.ts) · [`lens.ts`](src/lib/engine/optics/lens.ts) · [`design.ts`](src/lib/engine/optics/design.ts) · [`optics/scene.ts`](src/lib/engine/optics/scene.ts) · [`letters.ts`](src/lib/engine/shadow/letters.ts) · [`arrange.ts`](src/lib/engine/shadow/arrange.ts) · [`carve.ts`](src/lib/engine/shadow/carve.ts) · [`skin.ts`](src/lib/engine/shadow/skin.ts) · [`shadow/scene.ts`](src/lib/engine/shadow/scene.ts) · [`desk.ts`](src/lib/engine/desk.ts) · [`Glass.svelte`](src/lib/components/labs/caustic/Glass.svelte) · [`Shadow.svelte`](src/lib/components/labs/caustic/Shadow.svelte)<br>
**Tests.** [`optics.test.ts`](src/lib/engine/optics/optics.test.ts) and [`shadow.test.ts`](src/lib/engine/shadow/shadow.test.ts) beside the source · [`desk.test.ts`](src/lib/engine/desk.test.ts) · [`lens.test.ts`](tests/lens.test.ts) and [`shadow.test.ts`](tests/shadow.test.ts) in the browser · [`labs.test.ts`](tests/labs.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/shadow-turns-dark.webp">
  <img src="docs/media/shadow-turns-light.webp" width="100%" alt="The same solid three times, each time turned by 60° on its table. It looks like a thicket of white posts. Its shadow on the wall reads LIGHT, then SHADE, then GLASS.">
</picture>
<br><sub>One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word.</sub>
</div>

The first flowchart shows the way from three words to one solid, and the check that lays its shadows over them:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From three words to one solid, and back
  accDescr: In a worker, the letters of three words are moved by lot, and each move is judged by the largest solid the words allow. That solid is peeled from outside down to its bone, and flesh is put round it again within the largest. The surface of what remains is a net of triangles, which goes to the screen and into the STL file. Then the triangles are projected along each of the three directions and compared with the words.
  words(["three words<br/>one from each side"]):::ink
  subgraph S["Backwards · find the solid"]
    direction LR
    move["Move the letters<br/>until they agree"]:::violet --> hull["The largest solid<br/>that no word forbids"]:::violet --> peel["Peel it to the bone<br/>and put flesh round it"]:::violet
    hull -. judges each move .-> move
  end
  subgraph F["Forwards · check it"]
    direction LR
    cast["Project the triangles<br/>along each direction"]:::accent --> over["Lay the shadows<br/>over the words"]:::accent
  end
  words --> S --> net[("a net of triangles, on screen<br/>and as an STL solid")]:::ink
  net --> F --> same(["dark on the letters<br/>and dark beside them"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The second flowchart shows the way from a word to a pane, and the way back that checks it:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a glass, and back
  accDescr: In a worker, the word becomes a map of how much light each cell of the table should get. Optimal transport finds where every ray must land. Snell's law, solved for the surface, gives the slope of the glass at every cell, and a Poisson equation turns slopes into heights. Then the check runs the other way: rays fall on the finished heights, refract, and are counted on the table, and the count is compared with the word. The page draws the heights, throws light through them and saves them as a solid.
  word(["the word, as light wanted<br/>on every cell of the table"]):::ink
  subgraph S["Backwards · solve for the glass"]
    direction LR
    ot["Optimal transport<br/>where each ray must land"]:::violet --> snell["Snell's law, inverted<br/>the slope that sends it there"]:::violet --> poisson["Poisson equation<br/>slopes to heights"]:::violet
  end
  subgraph F["Forwards · check the glass"]
    direction LR
    rays["2,000,000 rays<br/>through both surfaces"]:::accent --> count["Count them<br/>on the table"]:::accent
  end
  word --> S --> pane[("the pane, on screen<br/>and as an STL solid")]:::ink
  pane --> F --> same(["compared with<br/>the word"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<details>
<summary><b>How the solid works</b></summary>

<br>

**Why.** A shadow says little about what casts it: endlessly many solids have the same one. So there is room to ask for a second word, and a third, of the same solid. The question is no longer only _which_ solid, but whether there is one at all.

**Principle.** Every word forbids. A ray that should reach the wall between two letters may meet nothing on its way, so every cell of the block that lies on such a ray has to go. What is left when all the words have had their say, as far as it hangs together with the plinth, is the _largest_ solid there can be. That settles the question:

- **It proves what cannot be.** Any solid in one piece that is made of these cells and keeps to these letters is a part of the largest one. If a spot of a letter is lit behind that, none of them could darken it, and the lab says how much of each word this is.
- **Two words agree** wherever both have ink at the same height. Three seldom do. In LIGHT, SHADE and GLASS as they are usually set, 5%, 3% and 11% of the letters could not be had.
- **So the letters move.** Nobody minds a letter a little to the left, or a little wider. Simulated annealing[^annealing] tries 240 moves from each of five starts, every one judged by the largest solid it allows. That happens on a grid half as fine; the best of the five goes on for another 100 moves on the real one. For these three words, no more than 1.5% of any is left.
- **One piece has one shadow.** The shadow of a connected thing is connected. So all letters stand on a plinth, and the dot of an i, or a stroke of 빛, gets a bridge two cells wide.
- **Some words do not come apart.** Hebrew, Arabic or Devanagari is drawn as a browser writes it, in one piece, and moves as a whole.

Then the solid is taken apart from the outside, cell by cell. A cell goes if every ray through it meets another, and if its neighbours hang together without it. What remains is bone: 9% of the largest solid, for these three words. The slider puts flesh round it again, but never outside the largest, so the shadows cannot tell.

There is a floor as well. At each height a word needs at least one cell for every column of ink, so the widest of the words at that height says how few cells could ever do:

<div align="center">

$`\displaystyle \text{cells} \;\ge\; \sum_{z} \max_k \bigl|\{\,u : \text{word}_k(u, z) \text{ is dark}\,\}\bigr|`$

</div>

**Structure.** The block has 186 × 186 × 76 cells, and all of this runs in a worker. Its surface is a net with one point for every corner where full and empty cells meet, and a second one where two sheets of surface pass there, so that posts which touch along an edge stay two. The points then settle between their neighbours, but none moves more than 0.3 cells from home[^nets], and every other round pushes them out again, or thin posts would waste away[^taubin]. The scene draws that net twice: once as the lamp sees it, keeping only how far each ray gets, and once as you do. The wall is dark where the lamp's ray ended early. **Save as STL** writes the same net, 100&nbsp;mm wide.

**Cost.** Three words take 3.6–5.0&nbsp;s on an Apple M4 and two take 1.8–3.1&nbsp;s, over the nine sets below. Turning costs two passes over some 242,000 triangles a frame, and nothing at rest. If four frames in a row take longer than 60&nbsp;ms each, no GPU is at work: the scene then draws a net of half as many triangles, at 40% of the size, and starts no frame before the last one is done.

**Tests.** The last two rows are printed by [`shadow-proof.mjs`](docs/tools/shadow-proof.mjs) for nine sets of words. The check behind them lays the triangles of the finished net over the word, at four times its resolution, and knows nothing of cells:

| Question                                | Against                                     | Result                                                                                                        |
| --------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Are the shadows of the cells the words? | every ray, one by one                       | the same to the cell (a unit test)                                                                            |
| Is the largest solid the largest?       | every cell that it leaves out               | each is forbidden, or does not touch it (a unit test)                                                         |
| Is any bone to spare?                   | the solid less one cell, for every cell     | no loose end is left (a unit test)                                                                            |
| Can the solid be made?                  | the edges of the net                        | each belongs to two triangles, which walk it in opposite ways (a unit test)                                   |
| Does the saved file cast them?          | the words as the browser itself writes them | of all the ink in either, 94% is in both for LIFE and 92% for שלום ([`shadow.test.ts`](tests/shadow.test.ts)) |
| Do the triangles still cast the words?  | the words, for five sets of three           | 98.5–99.9% of the letters dark, and 2–9% as much beside them                                                  |
| And two words?                          | the words, for four sets of two             | 98.4–99.9% dark, and 1–3% beside them                                                                         |

[`shadow.test.ts`](tests/shadow.test.ts) turns the table on both devices, leaves words out, checks that the table stops for a hand, and saves the solid.

**Limits.** No solid has been printed yet. The light is level and parallel, as from a low sun; a small lamp has to stand a few metres away, or the letters spread. Something dark is always left beside the letters, up to 9% as much as their ink, because smooth posts bulge past the steps of the cells. Posts at the thinnest setting are 1.2&nbsp;mm across, which not every printer can do. Letters are drawn tall to fill the block, and moving them changes how evenly they are spaced. The bone is light, but it is not the lightest there is: only the floor under it is proven, and only for cells of this size. Words that leave whole heights empty, such as a dash beside an I, can lose most of a letter, and three words in one-piece scripts lose half; the lab says so. A letter made of several floating strokes, as in 그림자, shows its bridges.

</details>

<details>
<summary><b>How the glass works</b></summary>

<br>

**Why.** The bright lines at the bottom of a pool are light that the surface has bent and gathered. To gather it into a chosen word, somebody has to decide which ray goes where. There are endless ways to share even light out over a word, and most of them need rays that cross, so no single smooth surface can do them.

**Principle.** One way moves the light least, counting distance squared, and Brenier showed that it is the gradient of a convex function[^brenier]. Rays that follow such a map never cross, which is just what one lens surface can do. The map is $`T(\mathbf{x}) = \mathbf{x} - \nabla\psi(\mathbf{x})`$, and $`\psi`$ maximises the dual of the transport problem:

<div align="center">

$`\displaystyle \begin{aligned} \max_{\varphi}\ & \int \varphi\, d\nu + \int \varphi^{c}\, d\mu\\ \varphi^{c}(\mathbf{x}) &= \min_{\mathbf{y}}\ \tfrac12\lVert\mathbf{x}-\mathbf{y}\rVert^2 - \varphi(\mathbf{y}) \end{aligned}`$

</div>

$`\mu`$ is the even light on the pane and $`\nu`$ the word on the table. Two facts keep this fast enough to do while you type:

- **The minimum over every pair of cells is an envelope of parabolas.** It splits into rows and columns, and each takes a single sweep[^felzenszwalb]. So the transform costs one pass over the grid, not one pass for each cell.
- **The right step is the solution of a Poisson equation.** The back-and-forth method[^bfm] climbs on $`\varphi`$ and on $`\psi`$ in turn and smooths each step with $`(-\Delta)^{-1}`$. A cosine transform solves that at once, because its waves already meet the edges as light in a frame does.

The glass follows from Snell's law. A ray that enters the flat top straight travels inside along $`-\hat{\mathbf{z}}`$ and has to leave along the unit vector $`\mathbf{r}`$ towards its landing spot. The surface that turns the one into the other has a normal along $`n(-\hat{\mathbf{z}}) - \mathbf{r}`$, so its slope is known without approximation:

<div align="center">

$`\displaystyle \nabla h = -\frac{\mathbf{r}_{xy}}{n + r_z}`$

</div>

Heights with those slopes solve one more Poisson equation. Where a ray leaves depends on the height itself, so the lab shapes the pane and aims again four times.

**Structure.** The page puts the word on a grid of 512 × 256 cells and hands it to a worker, which solves on coarser grids first and reports every round. `desk.ts` is the worker's desk: only the newest job counts, a busy worker is let go rather than waited for, and without workers the same generator runs on the page in small turns. The scene then lays the pane on the table as a net of triangles, each vertex where its ray lands. A triangle is as bright as it has shrunk, and where the net folds the brightness adds up. Nothing in the scene knows the word: at the wrong height the same net draws something else. The picture itself is one ray for every quarter of a pixel, traced through both faces of the pane.

**Cost.** Shaping took a median of 0.7&nbsp;s for sixteen words on an Apple M4, in the worker. If the second frame takes longer than 90&nbsp;ms, no GPU is at work, and the scene draws a net sixteen times as coarse at a third of the size.

**Tests.** The solver and the check share no formula: one inverts Snell's law for a slope, the other refracts vectors at a surface it has only heights for. The last row is printed by [`lens-proof.mjs`](docs/tools/lens-proof.mjs):

| Question                             | Against                                          | Result                                                                                         |
| ------------------------------------ | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Is the envelope the minimum?         | a search over every pair of cells                | equal to 12 decimals (a unit test)                                                             |
| Is the map the best one?             | the one-dimensional answer, known in closed form | every probe lands within half a hundredth of the width (a unit test)                           |
| Does any ray cross another?          | the order of the landing spots, along every row  | none (a unit test)                                                                             |
| Can the solid be made?               | the edges of the STL, each walked once each way  | closed, and as thick as it says (a unit test)                                                  |
| Does the light fall where it should? | the word, over sixteen words                     | correlation 0.989–0.996; the share of light on the letters within 0.2 points of what was asked |

[`lens.test.ts`](tests/lens.test.ts) shapes a Latin and a Korean word on both devices, moves the pane out of focus, saves the solid, and runs once with workers blocked.

**Limits.** No pane has been made yet, so everything here is computed light. The STL is acrylic (n&nbsp;=&nbsp;1.49), 120&nbsp;mm wide and made to hang 120&nbsp;mm above the table with its shaped side down; it has to be milled and polished, because the steps of a printed layer scatter the light. Reflections, colour fringes and the grain of a tool are not modelled. The glass is flat only to the eye: LIGHT needs 3.09&nbsp;mm of relief, and in raking light the letters show in the surface. The space between the letters cannot be quite dark, because one smooth surface cannot tear the light apart; the darkest setting leaves it 0% of what falls on the letters.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### One Cut

_Type a word, and the page folds a sheet of paper so that all edges of all letters lie on one line. One straight cut, and the word falls out._

**Source.** [`creases.ts`](src/lib/engine/fold/creases.ts) · [`corridors.ts`](src/lib/engine/fold/corridors.ts) · [`stack.ts`](src/lib/engine/fold/stack.ts) · [`layers.ts`](src/lib/engine/fold/layers.ts) · [`molecules.ts`](src/lib/engine/fold/molecules.ts) · [`cut.ts`](src/lib/engine/fold/cut.ts) · [`motion.ts`](src/lib/engine/fold/motion.ts) · [`front.ts`](src/lib/engine/fold/front.ts) · [`scene.ts`](src/lib/engine/fold/scene.ts)<br>
**Tests.** [`fold.test.ts`](src/lib/engine/fold/fold.test.ts), [`letters.test.ts`](src/lib/engine/fold/letters.test.ts), [`molecules.test.ts`](src/lib/engine/fold/molecules.test.ts) and [`motion.test.ts`](src/lib/engine/fold/motion.test.ts) beside the source · [`fold.test.ts`](tests/fold.test.ts) in the browser

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a folded sheet that one cut frees it from
  accDescr: The wish is a word or an outline. In a worker, the straight skeleton of its edges is found, and plumb lines are dropped from its corners until they end. Walls of plumb lines part the paper into corridors, which say what is folded and what lies on what. If nothing comes of that for a single outline, the sheet is packed with disks instead. Then two checks. A knife goes through all layers, and what it cut is unfolded and held against the wish. And the folded sheet is taken apart into strips, to see whether paper goes through paper.
  wish(["a word, or an outline"]):::ink
  subgraph G["Backwards · find the folds"]
    direction LR
    skeleton["Skeleton<br/>every edge moves in"]:::violet --> plumb["Plumb lines<br/>dropped until they end"]:::violet
    plumb --> tree["Walls and corridors<br/>what is folded, what lies on what"]:::violet
    plumb -. "an outline, and no end" .-> disks["Disks<br/>a second way, always there"]:::violet
  end
  sheet[("the folds, on screen<br/>and as a drawing to print")]:::ink
  subgraph F["Forwards · check it"]
    direction LR
    knife["Cut, and unfold<br/>is it the wish?"]:::accent
    strips["Take it apart in strips<br/>paper through paper?"]:::accent
  end
  wish --> G --> sheet --> F
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Fold a napkin a few times, snip off a corner, and there is a snowflake, or a star if you know how. In 1998 it was proven that this works for everything with straight edges, however many pieces and holes it has: there always is a way to fold the sheet so that one straight cut does it[^demaine]. That says that the folds exist. This lab finds them for the word you type, together with the order in which a hundred layers of paper lie.

**Principle.** Let all edges of the letters move sideways at one speed, inwards and outwards. The corners between them draw lines, the straight skeleton[^aichholzer], and along each of those lines two edges are equally far away. Fold there, and one edge comes to lie on the other. So on the folded sheet, a point at the distance $`d`$ from its edge lies at the height $`\pm d`$, and every edge at 0:

<div align="center">

$`\displaystyle y(\mathbf{p}) = \pm\min_{e}\ \mathbf{n}_e\cdot(\mathbf{p}-\mathbf{a}_e), \qquad y = 0\ \text{on every edge}`$

</div>

where the least is taken over the edges whose fields meet at $`\mathbf{p}`$, and the sign tells the inside from the outside. That alone does not lie flat. Around every point where folds meet, every second angle has to add up to half a turn, which is Kawasaki's condition. So from each corner of the skeleton a plumb line is dropped onto each edge that meets there, and goes on, at right angles to the next edge, from field to field until it leaves the sheet.

What is left is to say which of these lines are folded, and what lies on what. In general that is as hard as any riddle there is[^bernhayes]. But a sheet has a shape that helps. Plumb lines that hang together are walls, and the paper between two walls is a corridor. A sheet of paper has no holes, so walls and corridors are a tree. Take one corridor as the root, and let the paper open at every wall like the pages of a book. Then the order of the layers can be read off by walking around the walls, with no search at all.

**Structure.** Five steps, in a worker:

- **Letters.** Capitals, figures and Hangul are drawn with a broad pen of one width, because inside a stroke like that the only fold is the line itself. A syllable of Hangul is put together from its letters by rule, and there are three hands to draw it in, with a second N for words that do not fold with the first. Any other sign is traced from the page's typeface, with as few straight edges as will do.
- **Folds.** The skeleton, its plumb lines, and the corridors that they make. The page tries several sheets for a word, with even gaps between the letters and with uneven ones, and several roots for each.
- **Layers.** They are read off the sheet where that can be done. Where a wall closes a piece of paper in, the walk has no beginning, and a SAT solver finds the order[^grasp]. It is told about a circle only when it has walked into one.
- **A second way.** For an outline that you draw yourself, plumb lines may never end. Then the sheet is packed with disks that touch, along the outline first[^bern]. The folds run between their middles, and the folded paper is a book whose pages all hang on one spine. That takes more folds, but it always ends.
- **The way there.** Stiff panels on hinges would lock at once, so the paper bends and gives a little: each panel turns to where it fits best, then the corners follow, over and over[^sorkine]. The page starts from the folded sheet, unfolds it, and plays that backwards.

**Forwards.** Two checks follow, and neither knows how the folds were found. In the first, a knife goes along one line through every layer. Each cut is unfolded again, and only then is it held against the outline: how much is missing, how much was cut that should not be, and whether the pieces that fall out are the letters. The second looks for paper that goes through paper. It takes the folded sheet apart into strips, within which every layer is a band and every fold joins two of them, so that nothing is left to do but compare numbers.

What you see on the way is a drawing. Nothing there keeps paper from going through paper, and from halfway on some of it would. As it is known what will lie on top, the picture is looked at twice: first for what is nearest, then again to choose, of all that is hardly further away, what will be on top in the end. Only that gets its light. Towards the end the order alone decides, and the paper is drawn from the top down, so that hidden layers cost next to nothing ([`front.ts`](src/lib/engine/fold/front.ts)).

**Cost.** For the 36 words below, 0.5 to 8.1&nbsp;s from the word to the first frame, and 1.9&nbsp;s in the median, on an Apple M4. The page's own thread only draws. When no folds are found for a common noun, the page says so after about ten seconds: a sheet is left once the solver has given up on it twice, as nothing ever came after that. Reading the layers off the sheet took 13 to 409&nbsp;ms for ten words; the solver alone needed four to twelve times as long for seven of them and gave up on the other three ([`fold-compare.mjs`](docs/tools/fold-compare.mjs)).

**Tests.** The last five rows are printed by [`fold-proof.mjs`](docs/tools/fold-proof.mjs) and `fold-compare.mjs`; the rest are unit tests:

| Question                             | Against                                                   | Result                                                                           |
| ------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Does the sheet lie flat?             | Kawasaki's and Maekawa's conditions, at every point       | they hold for nine sheets                                                        |
| Does one cut free it?                | the outline that was wished for                           | nothing is missing, and nothing else is cut; a cut beside the line frees nothing |
| Would a wrong order be noticed?      | the right one, shuffled in three ways                     | two programs that share no rule name the same ones as wrong                      |
| Is there an order at all?            | a sheet for which there is none                           | the solver proves it                                                             |
| Which words can be folded?           | 20 in Latin letters and figures, and 17 in Hangul         | all but one, 종이접기                                                            |
| How many common nouns can be?        | 50 in English and 50 in Korean, of one to three syllables | all 50, and 47: not 여자, 경제 and 생활                                          |
| How many layers does the knife meet? | the same 36 words                                         | 38 to 281                                                                        |
| How much longer is the outline?      | the cut that made it                                      | 16 to 50 times as long                                                           |
| Can any outline be folded?           | 200 with 5 to 12 corners, drawn by lot                    | 172 by the skeleton alone, and all 200 with disks                                |

The browser tests cut out a word and an outline of their own, pull a corner by hand and with the keys, cross two edges, reload the page with an outline in its address, ask for a word without folds, step through the folding, and open the drawing that was saved.

**Limits.** The theorem is about a sheet without thickness. No word has been folded from paper yet, and a hundred layers would be as thick as a book: print **Save the folds** for the star or for a letter or two, not for a whole word. Some words find no folds on the sheets that are tried, and the lab says so. Longer ones fail more often, above all in Korean: 안녕하세요 and 컴퓨터 do. Either their slanted strokes send plumb lines around without end, or walls close in a piece of paper and no order is left. The sheet on the way to the fold passes through itself and gives, by 4 to 6&nbsp;% on the whole for the words above, but a short fold may give by a third of its length and more. The page prints both. Whether real paper could take that way is not known. The letters are chosen so that they fold well, which is why they are square.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Bone Script

_Hang a weight on a word and say how far it may sag: bone grows between the letters until it holds, and a proof says how little any shape could do with. Or have the word written by a machine, whose three cams the page cuts for it._

**Source.** [`plate.ts`](src/lib/engine/bone/plate.ts) · [`grow.ts`](src/lib/engine/bone/grow.ts) · [`struts.ts`](src/lib/engine/bone/struts.ts) · [`prove.ts`](src/lib/engine/bone/prove.ts) · [`design.ts`](src/lib/engine/bone/design.ts) · [`sheet.ts`](src/lib/engine/bone/sheet.ts) · [`bone/scene.ts`](src/lib/engine/bone/scene.ts) · [`strokes.ts`](src/lib/engine/writer/strokes.ts) · [`machine.ts`](src/lib/engine/writer/machine.ts) · [`parts.ts`](src/lib/engine/writer/parts.ts) · [`Plate.svelte`](src/lib/components/labs/bone/Plate.svelte) · [`Machine.svelte`](src/lib/components/labs/bone/Machine.svelte)<br>
**Tests.** [`bone.test.ts`](src/lib/engine/bone/bone.test.ts) and [`writer.test.ts`](src/lib/engine/writer/writer.test.ts) beside the source · [`bone.test.ts`](tests/bone.test.ts) and [`machine.test.ts`](tests/machine.test.ts) in the browser · [`labs.test.ts`](tests/labs.test.ts)

The flowchart shows how a wish becomes a plate, and the two checks that are made of it afterwards:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a weight on a word to the bone that holds it
  accDescr: The wish is a word, a weight, where it is held and how far it may sag. In a worker, bone grows for up to 45 rounds: solve how the plate gives, then give more bone to cells that work hard for what they weigh and take it from cells that idle. What has grown is thinned to the lines it runs along, and those become struts whose thickness follows the work they do until the plate sags just as far as it may. Then two checks. The outline is solved again on a grid twice as fine. And in a second worker a bound is raised round by round: the bone that any shape at all would need.
  wish(["a word, a weight, two feet<br/>and how far it may sag"]):::ink
  subgraph G["Backwards · find the plate"]
    direction LR
    solve["Solve the plate<br/>how each cell gives"]:::violet --> trade["Trade bone<br/>idle cells to busy ones"]:::violet
    trade -- "45 rounds" --> solve
    trade --> struts["Draw it as struts<br/>as thick as their work"]:::violet
  end
  plate[("the plate, on screen<br/>and as an SVG outline")]:::ink
  subgraph F["Forwards · check it"]
    direction LR
    twice["Solve it again<br/>on a grid twice as fine"]:::accent
    floor["Prove a floor<br/>no shape needs less"]:::accent
  end
  wish --> G --> plate --> F
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** A stencil falls apart: the middle of an O drops out, and nothing joins one letter to the next. So every cut-out word needs bridges, and somebody has to say where. Bone answers that question by growing where it is loaded and wasting where it is not. This lab asks it of a sheet of acrylic, 256 by 160&nbsp;mm and 5&nbsp;mm thick, in which the letters are given and the rest is up for grabs.

**Principle.** The sheet is cut into square cells, and each is filled by a share $`\rho_e`$ between nothing and all. How far every corner moves follows from linear elasticity: $`K(\rho)\,\mathbf{u} = \mathbf{f}`$. The lab looks for the least bone whose weight sags no further than you allow:

<div align="center">

$`\displaystyle \begin{aligned} \min_{\rho}\ & \sum_e \rho_e \quad \text{so that}\quad \mathbf{f}\cdot\mathbf{u} \le s\\ \frac{\partial\,(\mathbf{f}\cdot\mathbf{u})}{\partial \rho_e} &= -\,p\,\rho_e^{\,p-1}\ \mathbf{u}_e^{\top} K_0\,\mathbf{u}_e \end{aligned}`$

</div>

The slope for a cell is the energy it stores, so one solve gives all of them, and no second run is needed. Raising $`\rho`$ to the power $`p = 3`$ makes half a cell a bad bargain[^bendsoe], and a blur followed by a sharpening step that tightens round by round leaves nothing thinner than can be cut[^wang].

Whether there was a better shape is another question, and a search cannot answer it. A bound can. For any way $`\mathbf{v}`$ that the sheet might move, whatever the bone, the Cauchy–Schwarz inequality says:

<div align="center">

$`\displaystyle \sum_{e\ \in\ \text{bone}} \mathbf{v}_e^{\top} K_0\,\mathbf{v}_e \ \ge\ \frac{(\mathbf{f}\cdot\mathbf{v})^2}{s}`$

</div>

On the left, no choice of cells can beat taking the ones with the most energy first. So the number of cells that it takes to reach the right-hand side is a floor under every shape there is, grown or drawn, found or not. Each $`\mathbf{v}`$ gives one, and the lab climbs to a high one with the sag of the best sheet whose thickness may vary.

**Structure.** Four steps, all in a worker, and each shown as it happens:

- **Solve.** Conjugate gradients, with one cycle of multigrid in place of the inverse[^amir]. A bend as long as the plate is a few cells long on the coarsest grid, so a finer grid needs no more rounds.
- **Grow.** 45 rounds on 128 × 80 cells from an even sheet, or 32 from the bone that is there. That is why a weight you drag takes its bone along. A second, lighter load pulls at the letters, so that none hangs loose.
- **Draw.** The bone is thinned to the lines it runs along[^zhang]. Ends that lead nowhere go, lines between joints are pulled straight, and a letter that nothing has reached gets the shortest strut there is. Seven rounds then move thickness to the struts that work hardest.
- **Fit.** All struts are thickened or thinned together until the weight sags as far as it may on a grid twice as fine, and no further. None gets thinner than 4.2&nbsp;mm.

A second worker then raises the floor, in 24 rounds. Everything is laid out in millimetres and shared out over the cells, pads and loads too; otherwise each grid would be asked a slightly different question, and the floor would prove nothing. On screen, pink bone is pulled and blue bone is pressed, and the bend is drawn many times larger than it is; the line under **Show push and pull** says how many. The picture is one ray for each pixel through a field of heights, drawn only when something changes.

**Cost.** A plate took a median of 7.9&nbsp;s to grow for sixteen tasks on an Apple M4, with a picture after every round. The page's own thread only draws.

**Tests.** The last two rows are printed by [`bone-proof.mjs`](docs/tools/bone-proof.mjs), over ten words and six other tasks; the rest are unit tests:

| Question                                      | Against                                                     | Result                                              |
| --------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| Does the plate bend as it should?             | Timoshenko's beam and a stretched bar, known in closed form | within 5%, on a beam 32 cells deep                  |
| Is the slope of a cell right?                 | thickening and thinning that cell, and solving again        | equal to 3 decimals                                 |
| Does the floor hold?                          | twelve plates of random bone, and three plain columns       | under every one of them                             |
| Are the letters all held?                     | a word that nothing has reached                             | one piece, and no strut thinner than was asked      |
| Is the sag that of the plate, or of the grid? | the same outline on 256 × 160 and on 512 × 320 cells        | at most 2.0% apart, in all sixteen                  |
| How far from the best is it?                  | the floor                                                   | 1.56 to 2.84 times the floor, and 1.8 in the median |

The browser tests move the weight with keys, by hand and with a click, save the outline, and ask for what no sheet can give.

**Limits.** No plate has been cut or loaded yet, and only the sag is worked out, not the strength: before you hang anything on one, have someone check the stress, above all beside the feet. The sheet stays flat, so nothing is said of buckling or of a push from the side. Acrylic is taken as 3.2&nbsp;GPa and creeps under a load that stays, which is not modelled. The gap to the floor is partly the floor's: it lets bone be as thin and as finely spread as it likes, and the letters are not where a frame would want them. It counts for bone in this sheet, held in these places. The search finds a good plate, not a proven best, and a small change of the wish can lead to a plate of another shape.

</details>

<details>
<summary><b>How the machine works</b></summary>

<br>

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/machine-dark.webp">
  <img src="docs/media/machine-light.webp" width="100%" alt="Bone Script, written by cams: seen from above, a dark disc with a wavy edge sits on a shaft with a small crank, over a blue disc and a third one. Two arms rest on the edges and hold two long rods that meet in a blue pen. On the sheet below it the pen has written Hell, and is half-way round the o. The readouts say Crank / 300° and 62 FPS.">
</picture>
<br><sub>Three cams on one shaft, two arms, two rods and a pen. The word is nowhere in the machine but in the edges of the cams.</sub>
</div>

**Why.** A cam is a plate with an edge that is nowhere round. Something rests on the edge, and as the plate turns it is pushed up and let down. A program can be cut into such an edge, and once it is cut, nobody has to be told what it says. The second mode of the lab asks which three edges write your word.

**Principle.** The pen hangs from two rods, and each rod from the end of an arm. So every place of the pen asks for one position of either arm: with the hinge $`\mathbf{a}_k`$ of an arm, its length $`r`$ and the length $`\ell`$ of a rod,

<div align="center">

$`\displaystyle \bigl|\,\mathbf{a}_k + r\,(\cos\theta_k,\ \sin\theta_k) - \mathbf{p}\,\bigr| = \ell, \qquad k = 1, 2`$

</div>

Each arm carries a roller, and the roller rests on a cam. Seen from the turning cam, the roller goes once round it; what is left of a plate when that whole path has been cut away with a cutter as wide as the roller is the cam. A third cam lifts the pen between two lines.

**Structure.** Four steps lead from the word to the cams, all in a worker:

- **Lines.** The drawn word is thinned to the middle of its strokes[^zhang]. A sign that is no stroke, such as a heart, gives its edge instead. Every connected piece is then written without lifting the pen, going over as little as possible twice: that is a postman who has to walk every street[^kwan].
- **Pace.** The pen may not hurry. Where a cam would be too steep, more than 32° from the way its roller goes, or a corner sharper than the roller, the crank needs more of its turn. The fastest way along a path within such limits is known from robots[^bobrow]: once forwards and once back over the path.
- **Size.** Larger cams are gentler. The smallest at which a whole word fits into one turn is found by halving.
- **Parts.** One table of plates holds every hole and every height, and both the picture and the sheet are drawn from it. **Save the parts** writes all parts in millimetres, ready for a laser cutter.

**Forwards.** The check has nothing but the finished edges. For 7,200 angles of the crank it lets each roller down on its cam until it touches, turns the arms as far as that says, and asks the rods where the pen is. What has been written is compared with the word both ways: no written point may be far from the word, and no point of the word far from what is written.

**Cost.** 1.0–1.9&nbsp;s from the word to a checked machine, for ten words on an Apple M4. Turning it costs one frame of plates, and nothing at rest.

**Tests.** The last three rows are printed by [`machine-proof.mjs`](docs/tools/machine-proof.mjs), over ten words from **Hello** to שלום and 😀★:

| Question                          | Against                                               | Result                                         |
| --------------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| Is the angle of push right?       | the normal of the path that the finished roller takes | the same (a unit test)                         |
| Can it turn at all?               | every cam and arm against every post, at every angle  | at least 11&nbsp;mm between them (a unit test) |
| Would a mistake be noticed?       | a pen that leaves something out, or writes too much   | the check finds it (a unit test)               |
| Does it write the word?           | 7,200 angles of the finished cams                     | off by 0.007–0.060&nbsp;mm                     |
| What if the saw is not that good? | edges that are wrong by up to 0.1&nbsp;mm             | off by 0.43–0.78&nbsp;mm                       |
| How much is written twice?        | the length of all lines                               | 0–27&nbsp;mm of 154–276&nbsp;mm                |

[`machine.test.ts`](tests/machine.test.ts) turns the crank, works with a poor saw, saves the parts, and asks for a word that is too much.

**Limits.** Nobody has built one yet. Friction, the springs that hold the rollers down, and how far wood bends are not worked out. A saw that is off by a tenth of a millimetre costs half a millimetre at the pen, because the arms are longer than the cams are wide. Eight letters of many strokes, such as 鬱鬱鬱鬱鬱鬱鬱鬱, do not fit into one turn, and the lab says so.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Holo Cascade

_Type a word, and a bar of ink flows into it: the lab finds the forces by differentiating its own fluid solver, live, on the GPU._

**Source.** [`inverse.ts`](src/lib/engine/fluid/inverse.ts) · [`inverse-shaders.ts`](src/lib/engine/fluid/inverse-shaders.ts) · [`writing.ts`](src/lib/engine/fluid/writing.ts) · [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts) · [`HoloCascade.svelte`](src/lib/components/labs/experiments/HoloCascade.svelte)<br>
**Tests.** [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts) · [`writing.test.ts`](tests/writing.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The flowchart shows one attempt at the word. The lab makes 60 before the ink moves, and 40 more while it plays:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: One attempt at a word, four steps
  accDescr: Step 1 runs the fluid for 36 steps from a bar of ink: add the forces, project, carry velocity and ink. Step 2 compares the last frame with the word at three blurs. Step 3 goes through the same steps from last to first: pull and scatter the blame back along the flow, project with the same passes, and read the slope of every force. Step 4 moves every force a little and returns to step 1. After 60 attempts the ink plays the flow.
  bar(["a bar of ink"]):::ink
  subgraph F["① Forwards · 36 steps"]
    direction LR
    push["Add the forces<br/>f, two per mode"]:::violet --> proj["Project<br/>∇·u = 0"]:::violet --> carry["Carry velocity<br/>and ink"]:::violet
  end
  subgraph C["② Compare"]
    miss["Ink − word<br/>at three blurs"]:::accent
  end
  subgraph B["③ Adjoint · the same steps, last first"]
    direction LR
    scatter["Scatter blame<br/>up the flow"]:::violet --> again["Project,<br/>same passes"]:::violet --> slope["Slope for<br/>every force"]:::violet
  end
  subgraph L["④ Learn"]
    learn["Momentum,<br/>one rate a step"]:::accent
  end
  bar --> F --> C --> B --> L
  L -- "next attempt" --> F
  L -- "after 60" --> play[("the ink plays")]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style C fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style L fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** A fluid is easy to push and hard to aim. A flow here is 36 steps on a grid of 128 × 80 cells, steered by 262,656 force coefficients, and each of them changes the last frame. Nudging them one at a time would take a quarter of a million runs to learn one slope.

**Principle.** The adjoint method of McNamara et al.[^mcnamara] gets every slope from one extra run. This lab writes it by hand for its own solver and runs it in fragment shaders, inside the page. One step of the flow is:

<div align="center">

$`\displaystyle \begin{aligned} \mathbf{w} &= T^{\top} V P\,(T\mathbf{u}_k + S\mathbf{f}_k)\\ \mathbf{u}_{k+1} &= A(\mathbf{w})\,\mathbf{w}\\ \rho_{k+1} &= A(\mathbf{w})\,\rho_k \end{aligned}`$

</div>

$`T`$ is the sine and cosine transform whose waves fit free-slip walls. $`P`$ removes divergence, $`V`$ applies viscosity and $`S`$ smooths the forces. $`A(\mathbf{w})`$ reads each cell from where the flow brought it. The loss $`J`$ is the squared miss at three blurs, plus a small penalty, of slope $`\delta_k`$, when the total ink $`m_k`$ of any step is not the word's. The chain rule, from the last step to the first, gives the blame $`\lambda`$ of every value:

<div align="center">

$`\displaystyle \begin{aligned} \lambda_{\rho_k} &= A^{\top}\lambda_{\rho_{k+1}} + \delta_k\\ \lambda_{\mathbf{w}} &= A^{\top}\lambda_{\mathbf{u}_{k+1}} - \textstyle\sum_{c} \lambda_{c}\,\nabla c\\ \lambda_{\mathbf{u}_k} &= T^{\top} V P\,T\,\lambda_{\mathbf{w}}\\ \frac{\partial J}{\partial \mathbf{f}_k} &= S V P\,T\,\lambda_{\mathbf{w}} \end{aligned}`$

</div>

The sum runs over what the flow carries: both velocity components and the ink. Two facts make this fit in fragment shaders:

- **A projection is its own transpose.** The passes that make the flow incompressible serve both directions unchanged.
- **The transpose of a read is a write.** A bilinear read gathers from four cells, so its transpose scatters to four. A fragment shader cannot scatter, but a point sprite two pixels wide with additive blending can.

**Structure.** [`writing.ts`](src/lib/engine/fluid/writing.ts) runs the scene in three phases. While it plans, the latest attempt shows faintly behind a bar that has not moved. While it plays, every frame is the last one carried along the flow, at the resolution of the screen. A drag pushes the same fluid; when the ink settles, that mess becomes the new first frame and the forces are found again.

**Stir mode.** The lab's second mode hands the forces to the pointer. It is Jos Stam's _Stable Fluids_[^stam] with vorticity confinement[^fedkiw], in nine fragment shaders, in its inviscid form:

<div align="center">

$`\displaystyle \begin{aligned} \frac{\partial \mathbf{u}}{\partial t} &= -(\mathbf{u}\cdot\nabla)\mathbf{u} - \nabla p\\ &\quad + \varepsilon\,(\mathbf{N}\times\boldsymbol{\omega}) + \mathbf{f}\\ \nabla\cdot\mathbf{u} &= 0\\ \mathbf{N} &= \frac{\nabla|\boldsymbol{\omega}|}{\lVert\nabla|\boldsymbol{\omega}|\rVert} \end{aligned}`$

</div>

Pressure is the solution of a Poisson equation, which the `JACOBI` shader relaxes on a grid with unit cell size. Its starting guess is last frame's pressure, scaled by `DAMP`:

<div align="center">

$`\displaystyle \begin{aligned} p^{(0)} &= 0.8\,p_{\text{prev}}\\ p^{(k+1)}_{i,j} &= \tfrac14\big(p^{(k)}_{i-1,j} + p^{(k)}_{i+1,j}\\ &\qquad + p^{(k)}_{i,j-1} + p^{(k)}_{i,j+1} - (\nabla\cdot\mathbf{u})_{i,j}\big)\\ \mathbf{u} &\leftarrow \mathbf{u} - \nabla p \end{aligned}`$

</div>

Advection is semi-Lagrangian: trace back along the flow and sample what was there. That is stable for any $`\Delta t`$. The `ADVECT` shader also applies a dissipation $`d`$: 0.2&nbsp;/s for velocity, and the Dissipation control (0.90&nbsp;/s by default) for dye:

<div align="center">

$`\displaystyle q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}`$

</div>

Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells across the short side, in half floats. Dye is carried at up to 720. Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue` in [`color.ts`](src/lib/engine/color.ts)), so the fluid changes theme with the page.

**Cost.** An attempt costs about two runs of the fluid: 1.7–2.2 times one run in the medians measured. On an Apple M4 the ink begins to move a median of 2.4&nbsp;s after a new word, or 5.5&nbsp;s when other programs keep the machine busy. The median frame stays at 16.7&nbsp;ms throughout. The solver takes as many steps a frame as fit, and backs off when a frame is late. A slow GPU steps down through three coarser grids, to 48 × 30 cells and 16 steps, which even a software renderer finishes. In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with one splat at the default 24 iterations. After two samples under 40&nbsp;fps it lowers its grid from 128 cells to 107, 91 or 76, and never raises it again, because re-allocating discards the flow.

**Tests.** Each claim has its own check; the last three rows are printed by [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) on an Apple M4:

| Question                         | Against                                                         | Result                                                                                       |
| -------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Is the adjoint right?            | central differences in float64, in twelve directions            | within 1 part in 10⁶ (a unit test)                                                           |
| Do the shaders compute it?       | the float64 reference, 48 × 30 cells, every force               | relative error at most 2.4 × 10⁻⁶                                                            |
| Is the gradient worth its price? | SPSA[^spall] and a (1+1) evolution strategy, 16 searches in all | loss 11.0 times lower for the same cost, 8.6 times lower when the searches get twice as much |
| Does the ink spell the word?     | macOS Vision reading the last frame of 22 words                 | 18 read back; mean correlation 0.96                                                          |

The parameters were tuned while watching ten of those words, of which 8 are read; of twelve more, kept out of the tuning, 10 are. In the lab, **Check gradient** compares one slope with trial runs on your own GPU. [`writing.test.ts`](tests/writing.test.ts) waits for a real solve on both devices, scrubs time, drags the ink and changes the word during a check.

**Limits.** The search ends near a word, not on it: letters keep torn edges, and long or dense words come out rougher. The carry does not conserve ink. The loss asks for the right total at every step, and the total still drifts by up to 4.2% on the way. The flow is two-dimensional, and only the edges of the stage are walls. In Stir mode the pressure solve stops after a fixed number of iterations, so a little divergence always remains.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Flicker Field

_A word that grows from one cell for each letter, and grows back when you cut it. Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it. In the Game of Life the lab goes the other way, and finds what the word was a few generations ago._

**Source.** [`rule.ts`](src/lib/engine/tissue/rule.ts) · [`plan.ts`](src/lib/engine/tissue/plan.ts) · [`shaders.ts`](src/lib/engine/tissue/shaders.ts) · [`cells.ts`](src/lib/engine/tissue/cells.ts) · [`tissue/scene.ts`](src/lib/engine/tissue/scene.ts) · [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) · [`logic.ts`](src/lib/engine/ground/logic.ts) · [`past.ts`](src/lib/engine/life/past.ts) · [`eden.ts`](src/lib/engine/life/eden.ts) · [`Cells.svelte`](src/lib/components/labs/flicker/Cells.svelte) · [`Life.svelte`](src/lib/components/labs/flicker/Life.svelte)<br>
**Tests.** [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts) · [`life.test.ts`](src/lib/engine/life/life.test.ts) · [`cells.test.ts`](tests/cells.test.ts) · [`life.test.ts`](tests/life.test.ts) in the browser · [`labs.test.ts`](tests/labs.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/cells-dark.webp">
  <img src="docs/media/cells-light.webp" width="100%" alt="Six stages of one growth. Five small clumps of blue cells; the first strokes of letters; LICHT with a G that is still open; the word LIGHT, complete; the word with a round hole across the G and the H; and the hole closed again, with a slightly heavier H.">
</picture>
<br><sub>One cell a letter, and 96 steps later the word. The hole is cut at the fifth picture, and at the last one it has healed: the H is not quite what it was.</sub>
</div>

The flowchart shows one lesson. The arrows to the right grow the word, the arrows back carry the blame, and the thick one changes the rule:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One lesson in Flicker Field
  accDescr: Eight dishes are taken from a pool of 32. Two of them begin again from the seeds and four are cut. All eight grow for 48 steps under the rule. What they become is compared with the drawing of the word. The blame for the difference is carried back through the 48 steps, every step's share of it is summed into one slope for each of the 3,864 numbers, and the rule is moved against it. The grown dishes go back to the pool.
  pool[("pool of<br/>32 dishes")]:::ink --> eight["8 dishes<br/>2 reseeded<br/>4 of them cut"]:::ink
  eight --> grow["48 steps<br/>of the rule"]:::violet
  grow --> miss["compared with<br/>the drawing"]:::accent
  miss --> back["blame, carried<br/>back 48 steps"]:::violet
  back --> sum["3,864 slopes<br/>summed over<br/>cells and steps"]:::violet
  sum ==> rule["the rule<br/>3,864 numbers"]:::accent
  rule ==> grow
  grow --> pool
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** No cell in a hand knows what a hand looks like. It knows its neighbours, and a hand comes out; cut a salamander's off, and it comes out again. This lab asks how little a cell has to know for a word to do the same. Here nobody writes the rule: it is found, by the slope of the result to every number in it.

**Principle.** A cell holds twelve numbers $`\mathbf{x}`$ and eight genes $`\mathbf{g}`$. The first number says how solid it is, and what the others mean is left open. At each step a cell looks at itself and its eight neighbours through four filters $`K`$ (itself, two slopes and a curvature). What it sees, and its genes, go through one hidden layer of 56, and the outcome is added to what it holds:

<div align="center">

$`\displaystyle \mathbf{p} = \begin{bmatrix} K * \mathbf{x} \\ \mathbf{g} \end{bmatrix}, \qquad \mathbf{h} = \max(0,\; W\mathbf{p} + \mathbf{b}), \qquad \mathbf{x}' = a\,(\mathbf{x} + m\,V\mathbf{h})`$

</div>

$`W`$, $`\mathbf{b}`$ and $`V`$ are the rule: 3,136 + 56 + 672 numbers, the same for every cell of every letter. $`a`$ is 0 where neither the cell nor a neighbour is solid, so growth starts from what is there. $`m`$ is a lot, drawn anew for each pair of cells at each step: one of the two moves and the other waits. There is no clock to rely on, so the cells cannot count.

A letter begins as one cell. Its genes were drawn by lot, once, and stand for that letter wherever it turns up; every new cell takes over the genes of its most solid neighbour, and they never change. They say nothing about a shape. Eight numbers are far too few to draw a letter with, so what makes an A of them is the rule. The one in [`alphabet.rule`](src/lib/engine/tissue/alphabet.rule), 7.7&nbsp;kB, was taught 40 signs, A–Z, 0–9 and .!?-, in 51,000 lessons with this code ([`teach-alphabet.mjs`](docs/tools/teach-alphabet.mjs)).

**Teaching.** The cost is the sum of $`(x_1 - \text{drawing})^2`$ over the cells after 48 steps, and a little for numbers past ±2. Its slope $`\boldsymbol\lambda`$ to every cell's numbers is carried back one step at a time by the same filters turned round:

<div align="center">

$`\displaystyle \mathbf{e} = [\mathbf{h} > 0]\,V^\top(m\boldsymbol\lambda'), \qquad \boldsymbol\lambda = a\boldsymbol\lambda' + K^\top * W^\top\mathbf{e}, \qquad \frac{\partial J}{\partial W} = \sum_{\text{cells, steps}} \mathbf{e}\,\mathbf{p}^\top`$

</div>

and the rule takes a step against the sum, by Adam[^adam], with the slopes of $`W`$, $`\mathbf{b}`$ and $`V`$ each scaled to length one. This is a neural cellular automaton, and the recipe is Mordvintsev and colleagues'[^nca]: a pool of 32 dishes, from which each lesson takes eight and to which it returns them, teaches a word to stay when it is done, and cuts in four of the eight teach it to heal. Genes, one rule for a whole alphabet and lessons in the reader's own browser are this project's, and so are the derivative and the passes.

A word is planted, grows for 96 steps and is measured: the squared error over all cells, as a share of the drawing's own squares. Then it rests. Off by more than 25%, or with a sign from outside the alphabet, it is one the rule does not know, and the lab begins to teach it, up to 600 lessons, starting from the alphabet. **Teach it this word** does the same for a word that is known but could be neater.

**Structure.** Everything happens in WebGL2. The states are 32-bit float layers, up to eight written at once. Only every eighth state is kept, and the seven in between are grown again on the way back: one more run forwards for a third of the memory. The passes over cells that moved are half as wide, since of every pair one waited. What the sums need is laid out eight steps at a time, and blending adds the rows up. The rule is read back into the uniform buffer it is drawn from, and never leaves the GPU. A lesson is cut into twelve pieces, and each frame takes as many as the frame rate stands.

**Cost of a lesson and a word.** On an Apple M4 a word stands 2.0&nbsp;s after it is planted. A strange word takes longer: 400 lessons for Hello are 56&nbsp;s. A word at rest costs nothing.

**Tests of the cells.** The last three rows are printed by [`cell-proof.mjs`](docs/tools/cell-proof.mjs). "Off" is the squared error over all cells, as a share of the drawing's own squares:

| Question                             | Against                                                             | Result                                                                          |
| ------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Is the derivative right?             | finite differences, for every sort of number in the rule            | the same (a unit test)                                                          |
| Does a cell see only its neighbours? | cells without a solid neighbour, and genes at a gap                 | they stay dead, and no gene crosses (a unit test)                               |
| Do the shaders compute it?           | the same lesson in float64, by code written apart from them         | the slopes of $`W`$, $`\mathbf{b}`$ and $`V`$ are 8.1, 3.6 and 7.2 × 10⁻⁴ apart |
| Does the alphabet hold?              | the drawings of its 40 signs, one by one                            | off by 7.4% in the median and 23.6% at worst, a dash                            |
| Do words grow and heal?              | their drawings, for LIGHT, ALIVE, CELL, QUARTZ, 2026 and WWWWWWWW   | 6.4–15.1% off when grown, 10.9–19.7% after three cuts, 9.2–15.6% once healed    |
| And signs it was never taught?       | the same, for Hello, Mk.01, 새싹, ★ and 木, after up to 600 lessons | 1.7–5.3% off when grown; healed to 4.7–12.3%, and 木 to 28.2%                   |

[`cells.test.ts`](tests/cells.test.ts) cuts a word and waits until it heals, takes a letter out whole, and has a strange sign taught.

**Limits of the cells.** A wound heals only from what is left around it: a letter that is cut out whole stays away, and a large cut leaves a scar that can be seen. The word is not kept alive for ever. After 96 steps it rests, because the rule was taught to build and to mend, and left running it slowly loses its shape. A letter in several pieces, such as i or 빛, begins as one cell for each. Teaching needs a GPU that writes eight layers of 32-bit floats at once; without one, the lab says so and grows only the signs its rule knows. Lessons are drawn by lot, so the same word taught twice comes out a little different.

**Chemistry.** Another part of the lab grows the word by reaction and diffusion. Gray–Scott[^grayscott] runs on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped to $`[0, 1]`$ after each step:

<div align="center">

$`\displaystyle \begin{aligned} \frac{\partial u}{\partial t} &= D_u\nabla^2 u - uv^2 + F(1-u)\\ \frac{\partial v}{\partial t} &= D_v\nabla^2 v + uv^2 - (F+k)\,v \end{aligned}`$

</div>

The Laplacian is a 9-point stencil $`L`$. Its weights sum to zero and are isotropic to second order, so patterns do not align with the grid. On the unit grid it approximates $`0.3\,\nabla^2`$, so the code's $`D_u`$ and $`D_v`$ are in stencil units (0.3 and 0.15 against the true Laplacian):

<div align="center">

$`\displaystyle L = \begin{bmatrix} 0.05 & 0.2 & 0.05\\ 0.2 & -1 & 0.2\\ 0.05 & 0.2 & 0.05 \end{bmatrix} \approx 0.3\,\nabla^2`$

</div>

**Structure.** The six presets are points in the (F, k) plane that Pearson mapped[^pearson]. Karl Sims's tutorial[^sims] gives the same diffusion rates, time step, stencil weights and F and k ranges as the lab, and the values of Mitosis and Coral. The chart normalises both axes to the ranges that the lab's Pearson map draws: F ∈ [0.01, 0.10] across and k ∈ [0.045, 0.070] up ([`reaction/scene.ts`](src/lib/engine/reaction/scene.ts)), inset by 5% on each side so that no label touches the edge. The table under it gives the exact values.

```mermaid
%%{init: {"themeVariables": {"quadrant1Fill": "#8b8c931a", "quadrant2Fill": "#8b8c931a", "quadrant3Fill": "#8b8c931a", "quadrant4Fill": "#8b8c931a", "quadrantInternalBorderStrokeFill": "#8b8c9366", "quadrantExternalBorderStrokeFill": "#8b8c93", "quadrantPointFill": "#0070cf"}, "quadrantChart": {"pointTextPadding": 10}}}%%
quadrantChart
  accTitle: The six Gray–Scott presets on the lab's Pearson map
  accDescr: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300 0.0620, Worms 0.0780 0.0610 and Bubbles 0.0980 0.0555, plotted with F across from 0.01 to 0.10 and k up from 0.045 to 0.070.
  title The six presets on the lab's Pearson map
  x-axis Low feed F --> High feed F
  y-axis Low kill k --> High kill k
  Mitosis: [0.32, 0.77]
  Coral: [0.50, 0.66]
  Labyrinth: [0.24, 0.48]
  Solitons: [0.25, 0.66]
  Worms: [0.73, 0.63]
  Bubbles: [0.93, 0.43]
```

| Preset    | F      | k      |
| --------- | ------ | ------ |
| Mitosis   | 0.0367 | 0.0649 |
| Coral     | 0.0545 | 0.0620 |
| Labyrinth | 0.0290 | 0.0570 |
| Solitons  | 0.0300 | 0.0620 |
| Worms     | 0.0780 | 0.0610 |
| Bubbles   | 0.0980 | 0.0555 |

The seed is the outline of the word, laid down as a row of beads and not as a line: in most of the plane, close neighbours starve each other, and a whole line dies out before it can divide. A few square nuclei are scattered around it.

The state texture is `RG32F` wherever the GPU can render to it, and `RG16F` elsewhere. Gray–Scott's small per-step changes survive in float32 but blur in float16. The lab reports which format your device granted.

**Cost.** 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the lab runs a bounded burst of 2,400 steps, so patterns still develop, and then holds still. A brush stroke tops the budget up to 600 steps, and a parameter change tops it up to 1,200.

**Tests.** The live-frames test paints and requires the frame to change ([`labs.test.ts`](tests/labs.test.ts)).

**Limits.** The grid has one texel for every two CSS pixels and is at most 640 texels wide. A resize that changes the grid starts the pattern again from the word. The word is the seed and not the result: the pattern soon grows past it, and Mitosis keeps least of its shape.

</details>

<details>
<summary><b>How the past is found</b></summary>

<br>

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/life-dark.webp">
  <img src="docs/media/life-light.webp" width="100%" alt="Three generations of the Game of Life, as slabs of small cubes: five heaps of cubes that nobody could read; the same two generations later, with the older ones behind it in grey; and two more generations later the letters L, I, G, H and T in blue in front of all their past.">
</picture>
<br><sub>Four generations before the word, two before it, and the word. Each stands in front of what it was, and nothing but the rule leads from one to the next.</sub>
</div>

**Why.** Conway's Life says what comes next: a cell lives if three of its eight neighbours do, or two and itself. It is just as clear a question what came _before_, and there the rule is no help. Several pasts lead to the same present, and some patterns have none at all. The lab's **Life** asks what your word was a few generations ago.

**Principle.** A cell of the word says something about nine cells of the past, and all of them speak at once. That is a question of logic: is there a choice of yes and no for every cell of the past that makes all these sentences true?

<div align="center">

$`\displaystyle \exists\,\mathbf{x} \in \{0, 1\}^n : \quad \bigwedge_{c} \bigl(\,\text{next}(\mathbf{x}|_{N(c)}) = \text{word}_c\,\bigr)`$

</div>

Trying all choices is hopeless: round a word there are some hundreds of cells to choose. A solver concludes instead. When a choice leads to a contradiction, it works out which few choices were to blame, writes that down as a new sentence[^grasp], and never makes the same mistake again. Which cell to ask next[^chaff] and which sentences to keep[^glucose] is what makes it fast.

**Structure.** The solver is written from scratch, and so is everything round it:

- **The rule as sentences.** The clauses are worked out from the rule itself, by [`rule.ts`](src/lib/engine/life/rule.ts), and not copied from a table.
- **Plots.** Letters that no cell sees two of are questions of their own, and a crew of workers asks them side by side.
- **Further back.** Every past is asked for its own past. If none is found in time, the solver goes back and looks for a sibling, up to four generations.
- **Forwards.** What is found is then run by the plain rule, cell by cell, and must become the word.

**A pattern without a past.** **Grow a garden of Eden** turns the question round: is there a pattern that nothing can have come before? It is seven rows high, and grows cell by cell. All that later cells can see of a past are its last two columns and three cells, so one bit for each such ending stands for every past there could be. The gardens with the fewest endings go on. When there are none left, the pattern is finished.

"There is none" is a large claim, so it is proven. The solver is asked about the garden, answers no, and hands over every sentence it wrote on the way. A second, much simpler program then goes through them one by one: each must follow from those before it by plain conclusions, and the last one is a contradiction.

**Cost.** 1.3–2.9&nbsp;s for ten words on an Apple M4, with 32,183–131,195 dead ends on the way. The garden and its proof take 5.9&nbsp;s.

**Tests.** The last two rows are printed by [`life-proof.mjs`](docs/tools/life-proof.mjs):

| Question                        | Against                                                                 | Result                                                                      |
| ------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Does the solver answer right?   | a count of all choices, for 400 small riddles                           | the same answer every time (a unit test)                                    |
| Are the clauses the rule?       | all 512 neighbourhoods                                                  | they say the same (a unit test)                                             |
| Would a wrong proof be noticed? | the same proof for another field, and one for a pattern that has a past | both are thrown out (a unit test)                                           |
| Does the past become the word?  | the plain rule, for ten words                                           | every cell right; four generations back for seven words, three for the rest |
| Does the garden have no past?   | the second program                                                      | 24 × 7 cells, 127 alive: all 18,844 steps of the proof hold                 |

[`life.test.ts`](tests/life.test.ts) looks for the past of two words, asks for one further back, grows a garden, and checks that the page stays smooth while it does.

**Limits.** For a word the lab can only say that nothing _further_ back was found in the time it gives itself; that is no proof that there is nothing. Only the garden has one. The letters are drawn in cells seven rows high, or as a browser writes them if the lab has none of its own.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sonic Orbit

_A sound whose spectrogram is the word you type, found by the page and heard back from its own synthesiser; under it, a generative score whose rhythm holds through main-thread stalls of up to 95&nbsp;ms._

**Source.** [`picture.ts`](src/lib/engine/audio/picture.ts) · [`find.ts`](src/lib/engine/audio/find.ts) · [`fourier.ts`](src/lib/engine/audio/fourier.ts) · [`ring.ts`](src/lib/engine/audio/ring.ts) · [`engine.ts`](src/lib/engine/audio/engine.ts) · [`theory.ts`](src/lib/engine/audio/theory.ts) · [`orbit.ts`](src/lib/engine/audio/orbit.ts)<br>
**Tests.** [`find.test.ts`](src/lib/engine/audio/find.test.ts) · [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) · [`sonic.test.ts`](tests/sonic.test.ts) · [`labs.test.ts`](tests/labs.test.ts) · [`song-proof.mjs`](docs/tools/song-proof.mjs)

A spectrogram is the picture of a sound: time across, pitch upwards, brighter where it is louder. **A word** draws the picture first and then looks for a sound that has it. What you see while it plays is not that drawing. It is worked out again from the samples on their way to the speakers:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: From a word to a sound, and back to the word
  accDescr: The word is drawn as a picture of 512 moments by 257 pitches. A module worker starts from a guess, takes the picture of its sound, compares it with the drawing and moves all 24,576 samples to come nearer, for up to 240 rounds. The finished sound is played by the synthesiser. The samples that go out are looked at through the same bell, and the picture that they make lights up on the wall of a ring, with its distance from the drawing.
  word["the word"]:::ink --> ask["drawing:<br/>512 moments<br/>× 257 pitches"]:::accent
  ask -- "to a module worker" --> miss
  subgraph Worker[" "]
    sound["24,576<br/>samples"]:::violet --> see["their picture,<br/>phases included"]:::violet
    see --> miss["how far is it<br/>from the drawing?"]:::violet
    miss -- "up to 240 rounds" --> sound
  end
  sound -- "found" --> play["synthesiser"]:::accent
  play --> out[("speakers")]:::ink
  play -- "samples on their way out" --> hear["the same picture,<br/>taken anew"]:::azure
  hear --> ring["lit on the ring,<br/>with its distance<br/>from the drawing"]:::azure
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style Worker fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The holes in the letters are not a style. They are what a sound must leave out, and **How it works** says why. Any other program sees the same word in the file that **Save as WAV** writes. This is ffmpeg's view of LIGHT, on every pitch and on one note:

<img src="docs/media/sonic-ffmpeg.webp" width="100%" alt="Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In the upper one the letters are filled with fine ripples; in the lower one they are ruled in 22 level lines, one for each overtone.">

The **Score** plays without a word. Two clocks keep its groove: a timer looks ahead on the audio clock and schedules each step at an exact time, and the interface lights a step only when the audio clock reaches it:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Two clocks, one groove
  accDescr: A 25 ms timer asks the audio engine which steps fall in the next 120 ms and schedules them at exact audio times. The interface is told about a step only when currentTime reaches it, so a main-thread stall of up to 95 ms (the 120 ms look-ahead minus one 25 ms tick) does not break the groove.
  participant T as setInterval<br/>25 ms
  participant E as GenerativeEngine
  participant A as AudioContext<br/>clock
  participant Q as step queue
  participant F as requestAnimation-<br/>Frame
  loop each tick
    T->>E: schedule()
    E->>A: read currentTime
    loop while nextTime<br/>< currentTime + 120 ms
      E->>A: start voices<br/>at exactly nextTime
      E->>Q: push { time:<br/>nextTime, step }
      E->>E: nextTime +=<br/>Δ · (1 ± σ)
    end
  end
  loop each frame
    F->>Q: drain events with<br/>time ≤ currentTime
    Q-->>F: onStep() lights<br/>the step cell
  end
  Note over T,A: the main thread can stall for up to 95 ms<br/>and the groove still holds
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Sound is the one medium here that cannot be looked at, so the lab makes a sound that can. And JavaScript timers drift and stall, but music cannot.

**Principle: the word.** The picture is taken through a bell-shaped window $`g`$, which no other window beats at being short in time and narrow in pitch at once[^gabor]. A sound $`s`$ gives a complex number at each moment $`t`$ and pitch $`f`$, and the picture $`P`$ keeps its size and drops its phase:

<div align="center">

$`\displaystyle \begin{aligned} V(t, f) &= \sum_n s_n\, g(n - t)\, e^{-2\pi i f (n - t)}\\ P(t, f) &= |V(t, f)|^2 \end{aligned}`$

</div>

Without phases there is nothing to turn round: no formula leads from $`P`$ back to $`s`$. So the sound is searched for. Its 24,576 samples are moved together to make the sum of $`(P - \text{drawing})^2`$ over 131,584 places as small as it gets. The way down comes from L-BFGS[^lbfgs], and the length of each step from algebra: along a straight line the sum is a polynomial of degree four, one more picture gives its coefficients, and no step has to be tried twice. The classic way, by Griffin and Lim[^griffin], swaps back and forth between sound and picture instead.

**Principle: the holes.** No sound can fill a letter. Seen through a bell, a sound's picture is an analytic function in disguise, and such a function cannot be even over an area without zeros in it, one for each cell of 1&nbsp;s&nbsp;×&nbsp;1&nbsp;Hz[^flandrin]. Where should they go? Superconductors met the same question. In a strong magnetic field they let it through in whirls, which settle where the field is least uneven[^abrikosov]. For a lattice $`\Lambda`$ with one hole in each cell, the unevenness $`\beta`$ and the share $`m`$ of the drawing that is missed are

<div align="center">

$`\displaystyle \beta = \sum_{\lambda \in \Lambda} e^{-\pi |\lambda|^2} \qquad m = \sqrt{1 - \frac{1}{\beta}}`$

</div>

Squares give $`\beta = 1.1803`$. Triangles give 1.1596[^kleiner], the least of any lattice, and so a miss of 37.1%. The page never tells the solver any of this. It starts from phases drawn by lot, and the holes walk to their places by themselves, mostly on triangles. **Holes in the ink** counts them by following the phase around each place, next to the number of cells that the ink covers.

**One note** goes round the holes. It asks only for the overtones 3 to 24 of the A at 110&nbsp;Hz, with silence between them. Each overtone starts as loud as the word has ink at its height, and the search does the rest.

**Principle: the score.** Every sound of it is synthesised at run time. Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a power-law envelope, $`(1 - x)^{3.5}`$, where $`x`$ runs from 0 to 1 across the 3.2&nbsp;s buffer. Four pieces of arithmetic carry it: the voices, two clocks, the rhythms and the orbits.

**Voices:** The bell is two-operator FM[^chowning]: a sine modulator at 3.5 times the carrier frequency swings the carrier. Its depth peaks at $`2.2f`$ after a 2&nbsp;ms attack and decays over 0.6&nbsp;s:

<div align="center">

$`\displaystyle \begin{aligned} f_{\text{inst}}(t) &= f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)\\ D(2\,\mathrm{ms}) &= 2.2f \end{aligned}`$

</div>

**Two clocks:** Following Chris Wilson's _A Tale of Two Clocks_[^wilson], a timer fires every 25&nbsp;ms. It schedules every step that falls inside the next 120&nbsp;ms of the audio clock, at sample-accurate times. With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0:

<div align="center">

$`\displaystyle \begin{gathered} \text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}\\ t_{i+1} = t_i + \Delta\left(1 + (-1)^i \sigma\right) \end{gathered}`$

</div>

The interface hears about a step only once `currentTime` has reached it, so what you see matches what you hear.

The windows overlap, so a tick up to 95&nbsp;ms late (look-ahead minus one tick) leaves no gap. After a longer stop the score goes on from now instead of catching up, so that no word begins later than the picture thinks. Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$) at 60&nbsp;ms, and the 25&nbsp;ms timer ticks after that. A later Play goes on from the first step the scheduler had not yet booked.

The chart shows the first ticks at the default 112&nbsp;BPM, with swing at 0 so the arithmetic is plain: one sixteenth note is $`60 / (4 \cdot 112)\,\mathrm{s} \approx 134`$&nbsp;ms.

```mermaid
---
config:
  gantt:
    useWidth: 800
---
%%{init: {"themeVariables": {"taskBkgColor": "#2450e6", "taskBorderColor": "#7b96ff", "taskTextColor": "#ffffff", "taskTextLightColor": "#ffffff", "taskTextDarkColor": "#ffffff", "activeTaskBkgColor": "#832acd", "activeTaskBorderColor": "#bb80e7", "doneTaskBkgColor": "#0070cf", "doneTaskBorderColor": "#00aaf2", "critBkgColor": "#c4271d", "critBorderColor": "#ff6b5e", "gridColor": "#8b8c93", "todayLineColor": "#c4271d", "sectionBkgColor": "#8b8c931a", "altSectionBkgColor": "#8b8c930d", "sectionBkgColor2": "#8b8c931a"}, "gantt": {"barHeight": 24, "fontSize": 13, "sectionFontSize": 13, "leftPadding": 180}}}%%
gantt
  accTitle: Look-ahead windows at 112 BPM, swing 0
  accDescr: Times from the first Play. start() opens a 120 ms window at once and schedules step i = 0 at 60 ms; a timer then opens a new window every 25 ms. Step i = 1 at 194 ms is scheduled by the tick at 75 and step i = 2 at 328 ms by the tick at 225. The windows overlap, so a tick up to 95 ms late leaves no gap.
  title Look-ahead windows at 112 BPM, swing 0
  dateFormat x
  axisFormat %-L ms
  todayMarker off
  section Windows · 120 ms
    start() at 0  :t0, 0, 120ms
    tick at 25    :t1, 25, 120ms
    tick at 50    :t2, 50, 120ms
    tick at 75    :t3, 75, 120ms
    tick at 100 … 200 :t4, 100, 220ms
    tick at 225   :t5, 225, 120ms
  section Steps on the audio clock
    i = 0, scheduled by start()  :milestone, 60, 0ms
    i = 1, scheduled by tick 75  :milestone, 194, 0ms
    i = 2, scheduled by tick 225 :milestone, 328, 0ms
```

**Rhythm as arithmetic:** Kick, hat, bass and bell each follow a Euclidean rhythm[^toussaint] in closed form. It spreads $`k`$ onsets over $`n`$ steps as evenly as possible and gives the same necklaces as Bjorklund's algorithm[^bjorklund]:

<div align="center">

$`\displaystyle \text{onset}(i) \iff \big((i + r)\,k \bmod n\big) < k`$

</div>

The pad has no pattern: it plays the bar's chord on step 0.

The default score, `patternsFor(0.45, 0x2a)`, is the one the banner at the top of this page draws:

<table>
<tr><th align="left">Voice</th><th align="left">Pattern</th><th align="left">Steps</th></tr>
<tr><td>kick</td><td><code>E(4,16)</code></td><td><code>x...&nbsp;x...</code> <code>x...&nbsp;x...</code></td></tr>
<tr><td>hat</td><td><code>E(9,16)</code>, rotated 2</td><td><code>x.x.&nbsp;x.xx</code> <code>.x.x&nbsp;.xx.</code></td></tr>
<tr><td>bass</td><td><code>E(5,16)</code>, seeded rotation</td><td><code>..x.&nbsp;.x..</code> <code>x..x&nbsp;..x.</code></td></tr>
<tr><td>bell</td><td><code>E(6,16)</code>, seeded rotation</td><td><code>.x..&nbsp;x..x</code> <code>.x..&nbsp;x..x</code></td></tr>
</table>

**Orbits:** Each particle has four seeds in $`[0, 1]`$: shell $`s = \sqrt{u}`$ for a uniform $`u`$, phase $`\varphi`$, band $`b = \min(0.999,\ 0.8s + 0.2u')`$ for a second uniform $`u'`$, and jitter $`j`$. The vertex shader in [`orbit.ts`](src/lib/engine/audio/orbit.ts) places it in closed form. $`E`$ is the spectrum's energy at position $`0.01 + 0.7\,b^{1.7}`$. $`P`$ is the kick's pulse: it jumps to 1 on every kick (and when Play starts) and decays as $`e^{-7t_k}`$, with $`t_k`$ the time since that kick. $`t`$ is the surface's elapsed time in seconds, which stops under reduced motion:

<div align="center">

$`\displaystyle \begin{aligned} \omega &= 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j)\\ \theta &= 2\pi\varphi + \omega t\\ r &= (0.16 + 0.84s)\\ &\quad \times \bigl(1 + 0.22E + 0.08P(1 - s)\bigr) \end{aligned}`$

</div>

Inner shells orbit faster, as in Kepler's third law. Each band orbits on its own inclined plane.

**Structure.** [`picture.ts`](src/lib/engine/audio/picture.ts) says what the picture is, for the solver and the page alike. [`find.ts`](src/lib/engine/audio/find.ts) searches, in a module worker that sends its picture every six rounds, so you watch the letters come out of noise. [`ring.ts`](src/lib/engine/audio/ring.ts) draws them on the inside of a ring with one ray per pixel. While the word plays, it looks at the newest samples with 8,192-point transforms, at the rate your audio device runs at, and lights what it finds. The word that was found stands behind, dim.

The flowchart shows the five voices of the score feeding one bus. The word goes around the compressor, which would squeeze the picture in it. A soft limiter leaves everything below nine tenths of full scale alone and keeps the two together from clipping:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: The Sonic Orbit audio graph
  accDescr: Kick, hat and bass feed the bus at 0.8. Bell and pad feed both the bus and a 0.45 send into a convolver with a procedural 3.2 s impulse response. Both reach a compressor at minus 18 dB and 4 to 1, then the master gain. The word joins after it. Two analysers read the sum: a 512-point one whose spectrum drives up to 16,384 particles, and one that keeps the last 32,768 samples for the ring. A soft limiter stands before the speakers.
  kick["Kick<br/>sine<br/>150 → 42 Hz"]:::violet
  hat["Hat<br/>noise<br/>high-pass 7.8 kHz"]:::violet
  bass["Bass<br/>saw<br/>swept low-pass"]:::violet
  bell["Bell<br/>2-op FM<br/>ratio 3.5"]:::violet
  pad["Pad<br/>triangles<br/>±7 cents"]:::violet
  bus(["bus · 0.8"]):::ink
  send(["send · 0.45"]):::ink
  rev["Convolver<br/>procedural IR<br/>3.2 s"]:::accent
  comp["Compressor<br/>−18 dB · 4:1"]:::accent
  master["Master gain"]:::accent
  word["The word<br/>a found sound"]:::violet
  sum(["sum"]):::ink
  scope["Analyser<br/>last 32,768 samples"]:::accent
  soft["Soft limiter"]:::accent
  ring[["the ring:<br/>the word as heard"]]:::azure
  fft["Analyser<br/>FFT 512"]:::accent
  out[("destination")]:::ink
  gpu[["up to 16,384 particles<br/>256-bin spectrum each frame"]]:::azure
  kick & hat & bass --> bus
  bell & pad --> bus
  bell & pad --> send
  send --> rev --> comp
  bus --> comp --> master --> sum
  word --> sum --> soft --> out
  sum --> fft -. getByteFrequencyData .-> gpu
  sum --> scope -. getFloatTimeDomainData .-> ring
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

**Cost.** A round of the search is 768 transforms of 512 points. On an Apple M4 a sound on every pitch takes 1.4–2.6&nbsp;s, over 8 words, and one on a single note 0.2–0.3&nbsp;s. All of it runs in the worker. The WAV file is 49&nbsp;kB.

In the score, one `drawArraysInstanced` call draws every particle; the quad's corners come from `gl_VertexID`, so the only per-frame buffer or texture upload is the 256-byte spectrum. The instance count adapts to the device, and because the seeds are independent and identically distributed, the first _n_ instances are always a uniform subsample:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: Sonic Orbit instance ladder
  accDescr: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to 16,384; one sample below 45 fps halves it, down to a floor of 1,024.
  n1024["1,024<br/>floor"] <--> n2048["2,048"] <--> n4096["4,096<br/>start"] <--> n8192["8,192"] <--> n16384["16,384<br/>full"]
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  class n1024,n2048,n4096,n8192,n16384 accent
```

<sub>Instances. One step right (×2) after two samples at or above 58&nbsp;fps; one step left (½) after one sample below 45&nbsp;fps.</sub>

On a phone the ladder's ceiling is 8,192 ([`SonicOrbit.svelte`](src/lib/components/labs/experiments/SonicOrbit.svelte)).

**Tests.** [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic shift, equal temperament around A440, and melodies that stay in register. [`labs.test.ts`](tests/labs.test.ts) presses **Play generative score**, waits for the bar and step readout and toggles a step cell. For the word:

| Claim                                       | How it is checked                                                                                                                                                                                                                          |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The slope is the true one                   | The way from picture to sound is the exact transpose of the way from sound to picture, on random numbers ([`find.test.ts`](src/lib/engine/audio/find.test.ts))                                                                             |
| Every step has the best length              | Halving or stretching any of the first steps ends higher                                                                                                                                                                                   |
| An endless sheet is filled as well as known | From phases by lot, a sheet without edges ends within a twentieth of the 37.1% that triangles leave, and not below it                                                                                                                      |
| One hole for each cell                      | The holes of a solid letter are counted and compared with the area of its ink                                                                                                                                                              |
| What you hear is the word                   | In a browser the word plays through the whole audio graph, and its picture is as far off the drawing as the sound was when found, to 1.5 points ([`sonic.test.ts`](tests/sonic.test.ts))                                                   |
| The file is the word                        | The saved WAV is read back sample by sample, and its picture has the stem and the foot of an L                                                                                                                                             |
| Words never overlap, and nothing clips      | With the score underneath and the tempo changed on the way, two words never sound at once, a double press starts one, Stop leaves nothing to come, and no sample passes full scale                                                         |
| Another program agrees                      | [`song-proof.mjs`](docs/tools/song-proof.mjs) finds 8 words in both voices and has ffmpeg draw the files, by hand and outside CI: every pitch ended 35.4–37.5% off the drawing and one note 4.0–10.3%, with holes within 3.3% of the cells |

**Limits.** A sound on every pitch sounds like a rush of water, and not like a voice; one note hums. The picture depends on the bell it is taken through: another program shows the letters, but the holes only if its window has nearly the same width, as ffmpeg's ripples above show. A letter has edges, so its miss may fall to either side of the 37.1%, which holds for an endless sheet; and that is the best lattice known, not a proof that nothing else is better. The holes are not perfectly regular either, since the search stops in the first good arrangement. Eight letters are all that fit into three seconds and 22 overtones. The word is heard from inside the page: what a speaker, a room and a microphone do to it is not measured. In the score, a stall longer than 95&nbsp;ms can be heard: the scheduler then books steps at times that have already passed.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Glyph Suite

_Every letter becomes a drum: the page works out the pitches that the letter's own shape can sound. Ask for a chord, and it works out the shape instead. In a third mode marbles fly apart and come together again as the word, by the laws of motion alone._

**Source.** [`membrane.ts`](src/lib/engine/glyph/membrane.ts) · [`tune.ts`](src/lib/engine/glyph/tune.ts) · [`distance.ts`](src/lib/engine/glyph/distance.ts) · [`outline.ts`](src/lib/engine/ground/outline.ts) · [`chords.ts`](src/lib/engine/glyph/chords.ts) · [`skins.ts`](src/lib/engine/glyph/skins.ts) · [`strike.ts`](src/lib/engine/glyph/strike.ts) · [`twins.ts`](src/lib/engine/glyph/twins.ts) · [`drum.ts`](src/lib/engine/glyph/drum.ts) · [`field.ts`](src/lib/engine/glyph/field.ts) · [`hilbert.ts`](src/lib/engine/glyph/hilbert.ts) · [`host.ts`](src/lib/engine/glyph/host.ts) · [`gas.ts`](src/lib/engine/gas/gas.ts) · [`gas/work.ts`](src/lib/engine/gas/work.ts)<br>
**Tests.** [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) · [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts) · [`strike.test.ts`](src/lib/engine/glyph/strike.test.ts) · [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts) · [`gas.test.ts`](src/lib/engine/gas/gas.test.ts) · [`drum.test.ts`](tests/drum.test.ts) · [`marbles.test.ts`](tests/marbles.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The lab has three modes: Swarm, a wordmark of particles, which opens first, Marbles and Drum. The flowchart shows Drum, which solves a word once and then only adds up what it found:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a word to a struck drum
  accDescr: Once for each word, in a module worker: every connected piece of the word becomes a skin, the skin becomes a sparse matrix that knows where the outline cuts each cell, the matrix is factorised, a Lanczos iteration finds 40 modes, and a count of signs shows whether any was missed. At every blow, on the page: the mallet gives each mode a push, and the sum of the modes is both the sound and the picture.
  word(["a word"]):::ink
  subgraph S["① Once a word · in a worker"]
    direction LR
    skin["Skins, one per<br/>connected piece"]:::violet --> matrix["Matrix,<br/>outline cut<br/>into the cells"]:::violet --> factor["Factorise<br/>A = LDLᵀ"]:::violet --> modes["Lanczos<br/>40 modes"]:::violet --> count["Count signs:<br/>any missed?"]:::violet
  end
  subgraph B["② Every blow · on the page"]
    direction LR
    push["A push for each<br/>mode, by where<br/>the mallet lands"]:::accent --> sum["Add up<br/>the modes"]:::accent --> sound["Sound:<br/>fading sines"]:::accent
    sum --> picture["Picture:<br/>the same sum,<br/>in a shader"]:::accent
  end
  word --> S --> B
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style S fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** The shape of a drum fixes its pitches, so every letter has a sound that nobody composed. In 1966 Mark Kac asked whether the pitches also fix the shape[^kac]. They do not, and the **Twins** chip shows it: two different shapes with the same pitches[^gordon].

**Principle.** A skin held still along its outline moves in modes. Each mode has a shape $`\varphi_k`$ and a number $`\lambda_k`$, and its pitch goes as the square root of that number. A blow pushes each mode by the average $`a_k`$ of its shape under the mallet, and each then fades at a rate $`d_k`$ of its own. $`f_{\text{low}}`$ is the **Lowest pitch** slider and $`\lambda_{\text{low}}`$ the lowest number in the word, so the letters keep their intervals:

<div align="center">

$`\displaystyle \begin{aligned} -\nabla^2\varphi_k &= \lambda_k\,\varphi_k, \quad \varphi_k = 0 \text{ on the outline}\\ f_k &= f_{\text{low}}\,\sqrt{\lambda_k / \lambda_{\text{low}}}\\ u(\mathbf{x}, t) &\propto \textstyle\sum_k \dfrac{a_k}{f_k}\,\varphi_k(\mathbf{x})\,e^{-d_k t}\sin(2\pi f_k t) \end{aligned}`$

</div>

A soft mallet covers several ripples of a high mode, which cancel under it, so it sounds duller. The picture runs 60 times slower than the sound.

**Structure.** Five steps lead from the word to its pitches:

- **Skins.** Each connected piece of the word is a skin of its own, so an "i" is two drums and a "B" is one with two holes.
- **The matrix.** Between two grid points the outline can fall anywhere. A symmetric five-point Laplacian[^gibou] keeps the exact place, so a smooth letter is not solved as a staircase.
- **The factors.** Reverse Cuthill–McKee numbering[^cuthill] runs from one end of the letter to the other. It keeps the band of the matrix thin: an M then takes 2.8 million multiplications to factorise, not 15.3 million.
- **The modes.** A Lanczos iteration[^lanczos] on the inverse finds the lowest modes first, because there they are the largest.
- **The count.** Factorising $`A - \sigma I`$ shows how many pitches lie below $`\sigma`$: as many as there are negative signs in $`D`$ (Sylvester's law of inertia). While the count is higher than the number found, the search goes on, for up to 12 rounds. The lab shows the difference as **Missed**.

**Backwards: from a chord to a shape.** The intervals between a drum's pitches depend on its outline alone, since tension moves them all together. So a chord is a question about the outline. **Bend the letters into** asks it: major (4:5:6), minor (10:12:15) or **Song**, which gives one chord of I–vi–IV–V to each letter in turn.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: From a chord to the shape of a letter
  accDescr: A loop in the worker. The letter is solved for its three lowest modes. Each mode gives the slope of its pitch against every point of the outline. The least smooth swell that brings both intervals nearer moves the outline, and the letter is solved again. Once its own grid is satisfied, the letter is cut afresh and solved on a finer grid, and the aim is corrected by the difference. When both agree, a third grid checks the result.
  solve["Solve the letter,<br/>3 lowest modes"]:::violet --> slope["Slope of each<br/>pitch at every<br/>outline point"]:::violet --> move["Least smooth<br/>swell that closes<br/>both intervals"]:::accent --> solve
  solve -->|"satisfied"| finer["Cut afresh,<br/>ask a finer grid,<br/>correct the aim"]:::accent
  finer -->|"differs"| solve
  finer -->|"agrees"| check["Check on a<br/>third grid"]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

- **The slope.** Pushing the outline out by $`h`$ lowers a pitch by the square of how steeply its mode meets the outline there, as Hadamard found in 1908[^hadamard]. On the grid it is exact and costs nothing: with $`\varphi_i`$ the mode at the last point inside and $`\theta_i`$ its distance to the outline, in cells,

<div align="center">

$`\displaystyle \frac{\partial \lambda}{\partial h} = -\left(\frac{\partial \varphi}{\partial n}\right)^2 \;\longrightarrow\; \frac{\partial \lambda}{\partial h_i} = -\frac{\varphi_i^2}{\theta_i^2}`$

</div>

- **The step.** Countless swells would do. The lab takes the smallest one that is smooth on the scale of a stroke and closes both intervals by the same share, at most half a semitone a round. That is a system of two equations. If a step makes things worse, it starts again from the same place with half the share.
- **The outline.** It is the zero line of a signed distance[^felzenszwalb] plus the pushes so far, so it can move without points that tangle. It stops 1.5 cells short of the next letter, which may itself have moved. A notch narrower than 1.6 cells is filled, because no grid can tell how deep it goes.
- **The correction.** A coarse grid can be 35 cents wrong at the sharp notches of an M. So the lab asks a finer grid as well, and aims off by the difference, up to four times. The figure it shows comes from a third grid, which had no part in the tuning.
- **The strike.** Each note is strongest somewhere else on the letter, as on a steel pan. A letter's button drops three mallets at once, one where each note has the largest share of the blow, and equally loud. A single touch still sounds the place it hits.

[Osher and Santosa](#-lineage) had already shaped drums by level sets and slopes of this kind. Here the aim is a chord, and the shape has to stay a letter.

**Swarm mode.** Thousands of springs, each with its own draw call, would compete with the page for the main thread. The page therefore hands the canvas to a module worker ([`glyph.worker.ts`](src/lib/engine/glyph/glyph.worker.ts)), which simulates and draws there. The page rasterises the word with the loaded web fonts and sends one jittered sample per grid cell. When the word changes, both point clouds are sorted along a Hilbert curve[^hilbert] and paired by rank. Points that are close on the curve are close on the canvas, so neighbouring particles in one word are paired with neighbouring points in the next. Each particle is a damped spring towards its target $`\mathbf{g}`$, integrated semi-implicitly ([`field.ts`](src/lib/engine/glyph/field.ts) `step`):

<div align="center">

$`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$

</div>

Turbulence is the curl of an analytic stream function $`\psi`$, so the flow is divergence-free and swirls without bunching. There $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds. $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is 0 under reduced motion. $`\kappa`$ is the velocity kept per second ("Velocity kept / s"); raising it to the power $`\Delta t`$ makes the damping independent of the frame rate.

**Cost.** On an Apple M4 a word takes a median of 0.5&nbsp;s to solve, over 22 words, or 1.1&nbsp;s when other programs keep the machine busy. The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes. A blow then costs the page a median of 7–11&nbsp;ms, most of it for the sound. The first one takes 0.1–0.2&nbsp;s, while the browser opens the audio device. Frames stay at a median of 16.7&nbsp;ms while the letters ring. Bending a word into chords takes a median of about 5&nbsp;s, and up to 10&nbsp;s, on the same machine; every round is drawn as it comes. Drum's code is 20.7&nbsp;kB gzip and arrives only when you open the mode. Swarm draws 9,000 particles, or 5,000 on a phone, as squares with `fillRect`, one call per particle. The lab watches for main-thread long tasks while it runs and reports them.

**Tests.** Each claim has its own check. The first two rows and the sixth are also unit tests, on coarser grids or other shapes; all seven are printed by [`drum-proof.mjs`](docs/tools/drum-proof.mjs):

| Question                     | Against                                                                      | Result                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Are the pitches right?       | a square and a disc, whose pitches are known, on about 10,000 points         | the lowest within 0.01%, the first 20 within 0.2%; the error falls with the square of the cell                       |
| Do the twins match?          | each other, and the six pitches that Driscoll published[^gordon]             | 40 pitches within 0.03% of each other, the six within 0.11%; a rectangle of equal area and outline length is 35% off |
| Is a pitch missed?           | the count of signs, in every letter of 22 words                              | none                                                                                                                 |
| Does it sound like the wave? | the wave equation on the same grid, stepped through time                     | 12 of 12 peaks agree within 0.03 of a frequency bin                                                                  |
| Is the inverse worth it?     | the same Lanczos iteration on the matrix itself                              | 13–21 times slower, over several runs                                                                                |
| Is a bent letter in tune?    | a finer grid that had no part in it, for the four chords of Song in 22 words | up to 683 cents off before; after, every letter within 2 cents in 21 words, and one A at 15                          |
| Does it ring that chord?     | the wave equation, stepped through time on a bent F and a bent M             | all three notes within 1 cent of where they should be                                                                |

[`tune.test.ts`](src/lib/engine/glyph/tune.test.ts) compares the slopes with finite differences, and requires that two letters that swell into one gap stay apart. [`drum.test.ts`](tests/drum.test.ts) strikes the letters on both devices, bends a word into chords and saves its outline, compares the twins, and types blanks and symbols. It also removes the worker, takes the GPU context away and asks for reduced motion. For Swarm, [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts) checks that the curve is a bijection with unit steps on 2², 4², 16² and 64² grids, and that rank order keeps neighbours close. Glyph Suite has a case in the live-frames test, which stirs the stage and requires the frame to change. Another browser test requires the lab to report the Web Worker render thread, and checks that typing "Signal" into the Word field presses the matching preset chip.

**Limits.** Corners that point inwards are solved less exactly: the lowest pitch of an L is 0.14% off on 10,800 points. The wave check shares the grid with the solver, so it tests the modes and not the grid. The skin is ideal: it has no stiffness and moves no air, and how fast each mode fades is chosen, not derived. Two pieces less than a grid cell apart become one skin, and so do joined letters. Only the three lowest pitches are tuned. The others stay where the shape puts them, so a bent letter sounds like a drum with a chord in it, not like an organ. On the curve that Plomp and Levelt measured[^plomp], a bent F or M is only 3–25% less rough to the ear than before. Some shapes do not get there: a round 😀 stays 416 cents off, and a letter with no room beside it stops early. The lab then says how near it came. Swarm's count is fixed when the lab opens and does not adapt to a slow device. No test runs its main-thread fallback.

</details>

<details>
<summary><b>How the marbles come together</b></summary>

<br>

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/marbles-dark.webp">
  <img src="docs/media/marbles-light.webp" width="100%" alt="Three boxes of the same dark marbles: spread evenly over the box; drawing together in the middle; and standing as the word ORDER, every marble against its neighbours. A line under each box runs level and dips where the word is.">
</picture>
<br><sub>The same 1,242 marbles, 4,000 steps before the word, 700 steps before it, and on it. Below each, how far they spread over time.</sub>
</div>

**Why.** Every law of motion works as well backwards as forwards, and yet nobody has seen a gas gather into a word. Loschmidt put it to Boltzmann in 1876[^loschmidt]: turn every speed round, and the smoke must go back into the pipe. On a computer it does not, because each step is rounded, and going back the roundings are other ones. **Marbles** does what Loschmidt asked for.

**Principle.** Places are whole numbers, $`2^{22}`$ to the radius of a marble. A step takes where a marble is, where it was, and how its neighbours push it, and the push is rounded _once_, before anything is added:

<div align="center">

$`\displaystyle \mathbf{x}_{t+1} = 2\mathbf{x}_t - \mathbf{x}_{t-1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil \quad\Longleftrightarrow\quad \mathbf{x}_{t-1} = 2\mathbf{x}_t - \mathbf{x}_{t+1} + \bigl\lfloor \mathbf{f}(\mathbf{x}_t) \bigr\rceil`$

</div>

Both are the same sentence, whatever is rounded away[^verlet]. So to go back is to swap two lists of numbers, and nothing is lost: not a little, but nothing.

**Structure.** The marbles stand in the letters, get a small push each, drawn by lot, and are run 4,000 steps into the past. What stands there is a gas to the eye. Then it is run forwards by the same steps, and every marble is compared with its place in the word as a whole number, together with its speed. Marbles press each other like springs where they overlap, and the walls do too; a grid of squares finds who touches whom. No force pulls towards the word.

**One nudge.** **Nudge one**, or a click, moves one marble by one unit, a four-millionth of its radius. Both stories then run side by side. Early on, the word is lost; late, it comes all the same, and the lab looks ahead and says which. The line under the box is how far the marbles spread: e to the entropy of the marbles over 160 squares, as a share of the box. Without the nudge it dips at the word, which the second law allows, but only if somebody has seen to it.

**Cost.** Found and checked in 0.6–2.0&nbsp;s for eight words on an Apple M4.

**Tests.** The last three rows are printed by [`marbles-proof.mjs`](docs/tools/marbles-proof.mjs) for eight words:

| Question                               | Against                                    | Result                                                                                                                                                                  |
| -------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is a step really undone?               | the numbers before it, bit for bit         | the same, for any gas (a unit test)                                                                                                                                     |
| Would one wrong bit be noticed?        | a gas with one marble off by one unit      | it is counted (a unit test)                                                                                                                                             |
| How fast does a nudge grow?            | the largest difference, by hand            | the same doubling time (a unit test)                                                                                                                                    |
| Do all marbles come back?              | their places in the word, as whole numbers | all of 278–1,499 marbles in each of eight words                                                                                                                         |
| Is energy made on the way?             | the energy in the word                     | the same to 0.01–0.43%                                                                                                                                                  |
| Is it a gas before, and after a nudge? | how far the marbles spread                 | 90–96% of the box before and 16–29% in the word; after a nudge, 46–96% where the word should be. In I, the word of one letter, 68% and 7%, and the nudge undoes nothing |

[`marbles.test.ts`](tests/marbles.test.ts) drags time to both ends, nudges early and late, and asks for reduced motion.

**Limits.** Two dimensions, one size of marble, and springs instead of hard shells. A gas that becomes a word exists only because it was made from the word; that is what the lab is about. Another browser may set the type a little differently, and then starts from other places. Of an emoji only the outline is used.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sense Grid

_Collaboration has to survive bad networks: here you make the network lossy, slow or partitioned and watch two replicas agree anyway, then try every order there is and see which rules they owe it to._

**Source.** [`hlc.ts`](src/lib/engine/crdt/hlc.ts) · [`lww.ts`](src/lib/engine/crdt/lww.ts) · [`network.ts`](src/lib/engine/crdt/network.ts) · [`replica.ts`](src/lib/engine/crdt/replica.ts) · [`check.ts`](src/lib/engine/crdt/check.ts) · [`tree.ts`](src/lib/engine/crdt/tree.ts)<br>
**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) · [`check.test.ts`](src/lib/engine/crdt/check.test.ts) · [`labs.test.ts`](tests/labs.test.ts) · [`orders.test.ts`](tests/orders.test.ts)

The sequence diagram shows both replicas writing the same cell during a partition, then agreeing after it:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Two replicas agree after a partition
  accDescr: During a partition the network holds every message. Replica A writes blue at cell 3,4, and replica B writes red there with a later stamp. After heal, B receives the older blue and keeps red, and A receives the newer red and takes it. Their digests are then equal.
  participant A as Replica A
  participant N as Network
  participant B as Replica B
  rect rgba(139, 140, 147, 0.15)
    Note over A,B: partition: the network holds every message
    A->>A: write(3,4) = blue,<br/>stamp w₁
    A-)N: delta, held
    B->>B: write(3,4) = red,<br/>stamp w₂ > w₁
    B-)N: delta, held
  end
  Note over N: heal()
  N-)B: blue arrives
  B->>B: older stamp:<br/>keep red
  N-)A: red arrives
  A->>A: newer stamp:<br/>take red
  Note over A,B: digest(A) = digest(B): converged
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Two people can edit the same cell while the network between them is down. Both replicas must later reach one answer, with no server to decide it.

**Principle.** A state-based **LWW-Map**[^shapiro], with entries stamped by **hybrid logical clocks**[^kulkarni]. A stamp is $`(w, c, \text{node})`$, ordered lexicographically. With physical time $`p`$, a local event and a received stamp $`r`$ update the clock as [`hlc.ts`](src/lib/engine/crdt/hlc.ts) does:

<div align="center">

$`\displaystyle \begin{aligned} &\text{tick:}\\ (w, c) &\leftarrow \begin{cases} (p,\ 0) & p > w\\ (w,\ c+1) & \text{otherwise} \end{cases}\\[6pt] &\text{receive:}\\ w' &= \max(p,\ w,\ w_r)\\ c' &= \begin{cases} \max(c, c_r) + 1 & w' = w = w_r\\ c + 1 & w' = w \ne w_r\\ c_r + 1 & w' = w_r \ne w\\ 0 & \text{otherwise} \end{cases} \end{aligned}`$

</div>

Merge keeps the entry with the greater stamp for each key. That is a join on a semilattice: commutative, associative and idempotent. Duplication and reordering therefore cannot change the result, and a lost delta only delays convergence until anti-entropy resends the state.

**Structure.** A stamp's string form sorts in the same order as the stamp, so stamps compare correctly as text. The Telemetry panel's "HLC · A" readout shows replica A's latest one, without its node field. Merge itself compares stamp objects. `0mxx2qcw0:0003:A` is the fourth event in one millisecond at 2026-12-21 09:30 UTC (the counter starts at 0). The packet diagram counts one cell per character, for a single-letter node id; the lab's replicas are named `A-` and `B-` plus a random four-character tag, so their node field is six characters.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "packet": {"bitsPerRow": 16, "bitWidth": 48, "rowHeight": 40}}}%%
packet-beta
  accTitle: HLC stamp string, one cell per character
  accDescr: Characters 0 to 8 hold the wall clock in milliseconds since the epoch, base 36, nine digits. Character 9 is a colon, 10 to 13 hold the counter in base 36, 14 is a colon and 15 is the node id. The example 0mxx2qcw0, counter 0003, node A is the fourth event in one millisecond at 09:30 UTC on 2026-12-21.
  title HLC stamp string, one cell per character
  0-8: "wall · ms since epoch · base 36 · 9 digits"
  9: ":"
  10-13: "counter · base 36 · 4 digits"
  14: ":"
  15: "node"
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/hlc-packet-dark.svg">
  <img src="docs/media/diagrams/hlc-packet-light.svg" width="100%" alt="HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a colon, characters 10 to 13 the counter in base 36, character 14 a colon and character 15 the node id.">
</picture>

</details>

Without a partition, messages still get lost or arrive twice. The sequence diagram shows what repairs each case:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Loss, duplication and anti-entropy
  accDescr: A delta from replica A is lost, at 10% loss. A delta from replica B is delivered twice, at 5% duplication, and the second merge changes nothing. Every 1.5 s both sides send their full state, which repairs what loss dropped.
  participant A as Replica A
  participant N as Lossy network
  participant B as Replica B
  A-)N: delta {5,6}
  N--xB: lost (loss 10%)
  B-)N: delta {7,8}
  N-)A: delivered twice (duplication 5%)
  A->>A: the second merge<br/>changes nothing
  loop anti-entropy every 1.5 s
    A-)N: full state
    N-)B: the lost {5,6} arrives
    B-)N: full state
    N-)A: nothing new
  end
```

The class diagram shows the classes behind the lab. `Network` stands apart, because the lab, not a replica, holds it, and it carries the replicas' messages:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}, "class": {"hideEmptyMembersBox": true}}}%%
classDiagram
  accTitle: Classes behind Sense Grid
  accDescr: A Replica owns a hybrid logical Clock and an LWWMap. The Clock issues Stamps of wall time, counter and node. The map sets values, merges deltas, returns its full state or the entries since a stamp, and hashes its visible entries into a digest; Network, which the lab uses alongside them, simulates latency, loss, duplication and partitions.
  class Clock {
    +last: Stamp
    +tick() Stamp
    +receive(remote) Stamp
  }
  class Stamp {
    +wall: number
    +counter: number
    +node: string
  }
  class LWWMap~V~ {
    -entries: Map
    +set(key, value, stamp) Delta
    +merge(delta) string[]
    +state() Delta
    +since(stamp) Delta
    +digest() string
  }
  class Replica~V~ {
    +id: string
    +write(key, value) SyncMessage or null
    +snapshot() SyncMessage
    +receive(message)
  }
  class Network~M~ {
    +conditions: latency, loss, duplicate, partitioned
    +join(node, handler)
    +broadcast(from, message, now)
    +tick(now)
    +heal(now)
  }
  Replica *-- Clock : owns
  Replica *-- LWWMap : owns
  Clock ..> Stamp : issues
  LWWMap o-- Stamp : holds one per entry
```

Replica A also posts to a BroadcastChannel named `mk01-sense-grid`, so every open tab joins the same document. A new tab says hello, and the others answer with their full state.

**Every order.** One run over a bad network shows that the replicas agreed this time. **Every order** asks whether they always do. It takes a few writes to one cell and treats the network as an adversary: a message may be lost, late, doubled or out of order, and each clock may say any of a few times whenever it is read. That leaves a finite number of schedules, and the lab plays them all, nearest first.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The search through every order
  accDescr: Each state is taken out of store and one more move is made on a real replica: a write, a deletion or an arrival. If the new state is known, it is dropped. If not, two properties are checked. A sound state is stored for the next ring. A wrong one ends the search after its ring, and its schedule is played forwards on live replicas.
  take["Take a state<br/>from the last ring"]:::soft
  move["Make one move<br/>on a real replica"]:::accent
  known{"Seen<br/>before?"}:::soft
  check["Check both<br/>properties"]:::violet
  store["Pack it into<br/>16 bytes"]:::soft
  play["Play its schedule<br/>on live replicas"]:::ink
  take --> move --> known
  known -->|"yes"| take
  known -->|"no"| check
  check -->|"sound"| store --> take
  check -->|"wrong"| play
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

- **The moves.** A replica writes, deletes or receives, and its clock says one of up to three times as it does. Loss and delay need no moves of their own, since a schedule that goes on without a message is also in the list. A write can come back to its author, as it does when a whole state is sent.
- **The properties.** With $`K_r`$ the writes that replica $`r`$ has had, $`s_r`$ the write it shows and $`x \to y`$ if the author of $`y`$ had seen $`x`$, every state has to satisfy

<div align="center">

$`\displaystyle \begin{aligned} K_q = K_r &\Rightarrow s_q = s_r\\[4pt] \nexists\, y \in K_r &:\ s_r \to y \end{aligned}`$

</div>

- **Real code.** [`check.ts`](src/lib/engine/crdt/check.ts) has no model of the replica. It gives the state to the class that the lab runs, [`replica.ts`](src/lib/engine/crdt/replica.ts), lets it make the move and takes the state back, as CMC[^cmc] did for network protocols in C.
- **The shortest failure.** The search goes ring by ring, one move further each time, so a failure that it meets is among the shortest there are. This is how TLC[^tlc] finds short counterexamples for TLA+.
- **Forwards.** The schedule is then played on replicas that live from its first move to its last, which the search never does. **Played live** in Telemetry says whether both came to the same end.

Three rules make the replicas agree. Each has a switch, and without it the search needs less than a tenth of a second to find out what the rule was for. These are the first failures for three writes on two replicas:

| Without                    | Moves | Wrong states | What happens                                                                                                 |
| -------------------------- | ----: | -----------: | ------------------------------------------------------------------------------------------------------------ |
| Clocks learn from messages |     3 |    18 of 402 | A writes 1 with a fast clock. B gets it and writes 2 with a slow one, and still shows 1: its answer is lost. |
| Names settle a tie         |     4 |  28 of 2,672 | A and B write at the same time and swap messages. Each keeps its own write, for good.                        |
| Deleting leaves a mark     |     4 |  78 of 2,688 | A writes 1 and deletes it. The write comes back from B, and nothing says that it was deleted.                |

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-broken-dark.webp">
  <img src="docs/media/sense-broken-light.webp" width="100%" alt="Every order without the rule that names settle a tie. The tree has 3,225 states, and 28 of the 2,672 in its last ring are marked as wrong. The schedule reads: A writes 1 / B writes 2 / A gets 2 / B gets 1 / and A then shows 1 where B shows 2, though both have had the same writes.">
</picture>

In the picture every dot is a state, and each ring is one move further from the start. A dot is one byte on the GPU: [`tree.ts`](src/lib/engine/crdt/tree.ts) works out its place from its number alone, in the vertex shader for the picture and in TypeScript for the pointer.

**Cost.** A merge costs one stamp comparison per key in the delta. A local write sends a one-entry delta, so it costs one comparison on each receiving replica. Anti-entropy resends the full state, at most 20 × 14 = 280 entries. A merge returns only the keys whose visible value changed, so the lab flashes exactly those cells. On an Apple M4, Every order takes 0.9 s for its first question, 130,169 states and 548,640 moves, and 3.6 s to reach its bound of a million states. It runs in a worker, and frames stay at a median of 16.7 ms while it does.

**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) has 34 cases. The clock stays monotonic when wall time stands still or runs backwards. String order equals stamp order. For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with random duplicates, reach the same digest. Merge is commutative, associative and idempotent. Deletion converges. Three replicas converge after 35% loss, 20% duplication and a partition, once anti-entropy runs. In the browser, the replicas must diverge under a partition and converge when healed ([`labs.test.ts`](tests/labs.test.ts)).

The search has checks of its own in [`check.test.ts`](src/lib/engine/crdt/check.test.ts). A second search that remembers nothing, and tries every schedule in full on live replicas, must come to the same depth and the same failure with each rule in place and with each one gone. States packed into 16 bytes must be as many as states written out as text, and the largest one must come out as it went in. [`orders.test.ts`](tests/orders.test.ts) switches off each rule in the browser, reads the schedule, and does without the worker, the GPU and a wide screen. [`order-proof.mjs`](docs/tools/order-proof.mjs) prints the figures above.

**Limits.** The last writer wins, so one of two concurrent writes to a cell is lost. A deleted cell stays in the map as a tombstone, and nothing collects it. Every order proves what it says only within its bounds: one cell, at most three replicas, four writes and three times of day, and a million states. Where there are more, the lab says how far it got: with three replicas, four writes and doubled messages, that is every schedule of up to five moves. Losing one of two concurrent writes counts as sound, because that is what last-writer-wins means.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Quantum Docs

_A document whose numbers are formulas, and which runs both ways: drag an input and the answers follow, or drag an answer and the inputs move, by as little as will do._

**Source.** [`parser.ts`](src/lib/engine/calc/parser.ts) · [`sheet.ts`](src/lib/engine/calc/sheet.ts) · [`tape.ts`](src/lib/engine/calc/tape.ts) · [`interval.ts`](src/lib/engine/calc/interval.ts) · [`ask.ts`](src/lib/engine/calc/ask.ts) · [`question.ts`](src/lib/engine/calc/question.ts) · [`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte)<br>
**Tests.** [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) · [`ask.test.ts`](src/lib/engine/calc/ask.test.ts) · [`question.test.ts`](src/lib/engine/calc/question.test.ts) · [`document.test.ts`](tests/document.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The flowchart follows source text to updated prose, and a wanted answer back to the inputs:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: From formula to prose
  accDescr: Source text is tokenised and Pratt-parsed with spans on every node, then turned into a dependency graph with a reverse index. Tarjan's algorithm finds cycles, which become errors that mark their readers upstream. Otherwise Kahn's algorithm orders only the affected subgraph, each cell is evaluated once, and the prose updates. A wanted answer unrolls its formulas into a tape. Intervals read the tape forwards and prove how far the answer can go. A sweep backwards gives the slopes, from which a small change to the inputs is found. The new inputs go through the same evaluation, which checks them.
  src["lcp = handshake<br/>+ download<br/>+ parse * 0.4"]:::ink --> parse["Tokenise → Pratt parse<br/>spans on every node"]:::accent
  parse --> dag["Dependency graph<br/>+ reverse index"]:::accent
  dag --> scc{"Tarjan SCC"}:::accent
  scc -- "cycle" --> cyc["cycle error names its cells;<br/>readers get 'upstream'"]:::danger
  scc -- "acyclic" --> kahn["Kahn order<br/>affected subgraph only"]:::accent
  kahn --> evaluate["evaluate<br/>each cell once"]:::accent
  evaluate --> prose["prose updates"]:::ink
  want(["an answer<br/>you want"]):::ink --> tape["Unroll its formulas<br/>into a tape"]:::violet
  tape --> proof["Intervals, forwards<br/>how far it can go,<br/>proven"]:::violet
  tape --> slopes["One sweep, backwards<br/>a slope for<br/>every input"]:::violet
  proof & slopes --> least["Smallest change<br/>found to do it"]:::violet
  least -- "new inputs" --> kahn
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef danger fill:#c4271d,stroke:#ff6b5e,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** A drag changes one number many times a second. Recomputing everything each time is wasted work, and a formula that reads itself must not hang the page. And a model that only runs forwards answers the wrong question: nobody wants to know what 180&nbsp;KB of script costs so much as what would have to change for the page to land in a second.

**Principle.** A tokeniser, a **Pratt parser**[^pratt] with a source span on every node, and a reactive sheet. When a cell changes, the cells downstream of it are recomputed once each, in topological order (Kahn's algorithm[^kahn] on the affected subgraph). Cycles are found with Tarjan's strongly connected components[^tarjan] and reported with the cells in the cycle. Binding powers, from [`parser.ts`](src/lib/engine/calc/parser.ts), with higher binding tighter:

| Power | Operators                 | Associativity      |
| ----: | ------------------------- | ------------------ |
|    10 | `a ? b : c`               | right              |
|    20 | `or`                      | left               |
|    30 | `and`                     | left               |
|    40 | `==` `!=`                 | left               |
|    50 | `<` `<=` `>` `>=`         | left               |
|    60 | `+` `-`                   | left               |
|    70 | `*` `/` `%`               | left               |
|    80 | unary `-a`, `+a`, `not a` | prefix             |
|    90 | `^`                       | right, above unary |

Built-in functions: `min`, `max`, `abs`, `sqrt`, `floor`, `ceil`, `log`, `ln`, `exp`, `sin`, `cos`, `round`, `clamp`, `sum`, `avg`.

**Backwards.** Everything behind an answer is unrolled into a tape, a list of steps in which each reads earlier ones. That tape is read three ways:

- **Forwards with numbers**, it gives the answer, to the last bit what the sheet gives.
- **Backwards**, it gives the slope of the answer against every input in one sweep, however many inputs there are. This is reverse-mode differentiation[^ad]. The halos in the graph show how much each cell counts, and on a wide screen the One more column runs the tape again to show what one more of an input would do.
- **Forwards with ranges**, it bounds the answer for every choice of inputs at once[^interval].

Many inputs would give the answer, so the lab looks for the least change. With $`\mathbf{x}_0`$ the inputs as they were and $`s_i`$ the size of each, it solves

<div align="center">

$`\displaystyle \min_{\mathbf{x}} \sum_i \left( \frac{x_i - x_{0,i}}{s_i} \right)^2 \quad \text{with} \quad f(\mathbf{x}) = \text{wanted}, \quad g_j(\mathbf{x}) = g_j(\mathbf{x}_0), \quad \mathbf{l} \le \mathbf{x} \le \mathbf{u}`$

</div>

where the $`g_j`$ are the answers you chose to keep. Each round replaces the formulas by their tangents, and the nearest point on a set of tangents inside a box has a short answer: every input moves in proportion to its slope until it meets an end. One unknown per goal decides how far, so the size of that search does not grow with the inputs. Twelve starting points, and the furthest points that the proof below has met, guard against settling in the wrong valley, and the new inputs are told in the fewest digits that still give the answer.

A question always starts from the inputs as they were when you asked it. So dragging an answer down and back up leaves every input exactly where it began, and holding an input half-way asks the same question again from the start.

**A word can be wanted too.** Click the verdict and choose "over budget". A comparison has a margin, the distance from changing its mind; `and` takes the lesser of two margins and `or` the greater, as in the robust reading of temporal logic[^robust]. The words then hang on the sign of one number, which is asked for like any other.

**The proof.** The slider runs between the furthest answers the search has met, and the line under it says what lies beyond: not where a search gave up, but where an answer is impossible. Every step of the tape gets a range sure to contain it, with its ends pushed outwards by more than the rounding error. The same reading backwards bounds every slope, and where a slope never changes sign, the extreme is at that input's end. What is left is halved and bounded again. So a number past the proven ends, or a word crossed out, is impossible within the inputs' ranges and not just unfound. With answers to keep, the proof is Lagrange's: adding any multiple of how far a kept answer strays changes nothing wherever it stays, so a bound on the sum is a bound on the answer, and the slopes at the furthest point found say which multiple makes it close.

**Structure.** [`sheet.ts`](src/lib/engine/calc/sheet.ts) knows nothing of questions. [`question.ts`](src/lib/engine/calc/question.ts) opens one on a cell, and its reply is a set of new inputs, which go into the sheet like any edit and come out through the ordinary evaluation: that is the check forwards. The flowchart shows the 13 cells of the document's sheet. Five are inputs that you drag in the prose, and one is a constant:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: The 13 cells of the Quantum Docs sheet
  accDescr: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and the constant budget, 2,500 ms. weight sums scripts, images and fonts; handshake is rtt times 3; download is weight times 8 over bandwidth; parse is scripts times 1.2; lcp adds handshake, download and 0.4 of parse; verdict compares lcp with the budget and with 4,000 ms, and headroom is the distance between lcp and the budget.
  scripts(["scripts · 180 KB"]):::accent
  images(["images · 420 KB"]):::accent
  fonts(["fonts · 60 KB"]):::accent
  bandwidth(["bandwidth<br/>9 Mbps"]):::accent
  rtt(["rtt · 150 ms"]):::accent
  budget[/constant<br/>budget<br/>2,500 ms/]:::soft
  weight["weight =<br/>scripts + images + fonts"]:::ink
  handshake["handshake =<br/>rtt * 3"]:::ink
  download["download =<br/>weight * 8 / bandwidth"]:::ink
  parse["parse =<br/>scripts * 1.2"]:::ink
  lcp["lcp =<br/>handshake + download<br/>+ parse * 0.4"]:::ink
  verdict{{"verdict<br/>inside / over / far over budget"}}:::violet
  headroom{{"headroom =<br/>abs(budget<br/>- lcp)"}}:::violet
  scripts & images & fonts --> weight
  rtt --> handshake
  weight & bandwidth --> download
  scripts --> parse
  handshake & download & parse --> lcp
  lcp & budget --> verdict
  lcp & budget --> headroom
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

With the defaults the sheet gives:

<div align="center">

$`\displaystyle \begin{aligned} \text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\ \text{handshake} &= 150 \times 3 = 450\ \text{ms}\\ \text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\ \text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\ \text{lcp} &= 450 + 587 + 216 \times 0.4\\ &\approx 1{,}123\ \text{ms}\\ \text{headroom} &= \lvert 2{,}500 - 1{,}123 \rvert \approx 1{,}377\ \text{ms} \end{aligned}`$

</div>

That is the "1.12&nbsp;s … inside the budget, by 1.38&nbsp;s" of the page as it opens, which the [grid overlay](#-gallery) screenshot shows. The source panel cuts the lcp formula off after `parse`; the cell holds `handshake + download + parse * 0.4`.

<details>
<summary><b>Every state a cell can be in</b></summary>

<br>

The state diagram shows that a cell either reaches a value or fails with one of five typed errors:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#5b5c63", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
stateDiagram-v2
  accTitle: States of a sheet cell
  accDescr: A cell is set, parsed into an AST, linked to its references and evaluated in Kahn order to a number, text or boolean, re-evaluating when an input changes. Parse errors and cycles, then missing names, bad operands and broken inputs during evaluation, lead to Failed, with five kinds: syntax, reference, cycle, type and upstream. A healed cell returns to Linked.
  [*] --> Parsing: set(name, source)
  Parsing --> Linked: AST + references
  Linked --> Evaluating: in Kahn order
  Evaluating --> Value: number, text or boolean
  Value --> Evaluating: an input changed
  Parsing --> Failed: FormulaError with span
  Linked --> Failed: in a cycle
  Evaluating --> Failed: missing name,<br/>bad operand, broken input
  Failed --> Linked: healed
  state "Failed · syntax, reference, cycle, type or upstream" as Failed
```

</details>

**Cost.** The source panel reports how many cells were recomputed and how long it took: 12 cells in 0.10&nbsp;ms in the light [Quantum Docs screenshot](#-gallery). Kahn order is computed over the cells downstream of the edit only, so an edit touches $`V'`$ cells and $`E'`$ references rather than the whole sheet. In Node on an Apple M4, with the code warm, opening a question about lcp, bounds included, takes under 1&nbsp;ms and about the verdict 6&nbsp;ms. Every answer to keep adds a goal and a proof: one takes about 50&nbsp;ms, five about 300&nbsp;ms. So with answers kept the proof is a job for a worker ([`prove.worker.ts`](src/lib/engine/calc/prove.worker.ts)), sent once the hand has paused for 160&nbsp;ms. The wider ends, proven as if nothing were kept, are at hand at once and still true, so a question can be put before the closer ones arrive. With two answers kept, the longest task on the page's own thread fell from 90&nbsp;ms to none over 50&nbsp;ms, and from 364&nbsp;ms to 112&nbsp;ms on a CPU slowed four times.

**Tests.** Three files share 59 cases, and the browser adds its own:

- [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) has 32 on the sheet. Precedence is checked by printing the parse tree. Only downstream cells recompute, each once, in order. A cycle is named instead of overflowing the stack, the cells behind it settle once each, and all recover when it is broken. Errors keep their cause and point at the step that failed.
- [`ask.test.ts`](src/lib/engine/calc/ask.test.ts) has 15 on the three readings. For 2,000 random formulas the tape gives exactly what the sheet gives, and its slopes match small nudges. For 3,000 more, no value and no slope ever falls outside its range. The change found is as small as the least that a fine search of the whole curve can find.
- [`question.test.ts`](src/lib/engine/calc/question.test.ts) has 12 on whole questions. More than 40,000 points that keep an answer all lie inside the proven ends, which are at most a tenth of the span too wide, and the ends that stand in until then lie further out still.
- In the browser, [`document.test.ts`](tests/document.test.ts) drags an answer there and back, holds an input half-way, keeps an answer, asks for a word that can be said and for one that can't, checks that the number under the pointer never leaves its line, and has the slow proof done with a worker and without one. [`labs.test.ts`](tests/labs.test.ts) breaks a formula with a cycle and heals it.

**Limits.** Values are numbers, text and booleans; there are no ranges of cells. The change shown is the smallest that the search found: its size is checked against an exhaustive search in one test, not proven each time. The ends are proven, the change is not. Where a question with answers to keep finds nothing, that may be the search's failure, and the lab says so. Bounds can be wider than the truth, never narrower, given that `Math.exp`, `Math.sin` and their kind are right to 13 digits, which the language does not promise. Text that is joined from pieces can't be asked for. The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one before, overflows the stack; the document has 13.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Relay

_Six engines pass a word on. None of them is told that it is a word: each sees the picture that the one before it made, finds what would cause it, and lets it happen._

**Source.** [`picture.ts`](src/lib/engine/relay/picture.ts) · [`stations.ts`](src/lib/engine/relay/stations.ts) · [`reader.ts`](src/lib/engine/relay/reader.ts) · [`print.ts`](src/lib/engine/relay/print.ts) · [`relay/work.ts`](src/lib/engine/relay/work.ts) · [`Relay.svelte`](src/lib/components/labs/relay/Relay.svelte)<br>
**Tests.** [`relay.test.ts`](src/lib/engine/relay/relay.test.ts) beside the source · [`relay.test.ts`](tests/relay.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/relay-dark.webp">
  <img src="docs/media/relay-light.webp" width="100%" alt="Six engines in two columns, each with two pictures: what it found, in blue, and what came of it. Machine: the outlines of three cams, and LIGHT in round strokes. Marbles: a gas of dots, and LIGHT set in marbles. Sound: a waveform, and LIGHT pierced with fine holes. Light: the relief of a pane of glass, and LIGHT as it falls on a table. Life: scattered squares, and LIGHT in square cells. Shadow: a solid on a plate, and LIGHT as its shadow, with ragged edges. Under each result stands how like it is what was given, 88 to 99%, and that it reads LIGHT.">
</picture>
<br><sub>In blue, what each engine found. Beside it, what came of that, which is all that the next one gets. Read it row by row.</sub>
</div>

The flowchart shows one lap. The arrows between the engines carry a grey picture and nothing else:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One lap of the relay
  accDescr: The word is printed once. The Machine finds cams that write that picture. Marbles finds a gas that comes together as what was written. Sound finds a sound that looks like the marbles. Light finds a pane of glass that throws the picture of the sound. Life finds the generation before that light. Shadow finds a solid with those cells in its shadow. The shadow may go round once more. A reader who does not know the word reads every picture.
  word(["a word,<br/>printed once"]):::ink
  subgraph A[" "]
    direction LR
    m["Machine<br/>three cams"]:::violet --> g["Marbles<br/>a gas"]:::violet --> s["Sound<br/>its samples"]:::violet
  end
  subgraph B[" "]
    direction LR
    l["Light<br/>a pane of glass"]:::violet --> c["Life<br/>the past"]:::violet --> h["Shadow<br/>a solid"]:::violet
  end
  word --> A --> B
  B -. another lap .-> A
  A --> r["The reader<br/>knows 67 signs,<br/>and not the word"]:::accent
  B --> r
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Each lab says that it finds the cause of a word and proves it forwards. But each also knows the word, and a sceptic may ask how much of the result was put in by hand. In a row there is no place for that. What the third engine gets went through a machine and a gas, and if they had lost the word, it could not know what was meant.

**Principle.** What is passed on is a sheet of 512 × 256 greys. Every engine looks at it in the same way: slightly out of focus, and then ink or no ink, cut where the two halves are each as even as can be[^otsu]. From there on it does what its lab does:

| Engine      | What it finds                                         | What it passes on                                  | What it cannot keep                             |
| ----------- | ----------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------- |
| **Machine** | cams that take a pen along the middle of every stroke | the line of that pen, as thick as the strokes were | corners, and how thick each stroke was          |
| **Marbles** | the gas that comes together there after 4,000 steps   | the marbles, once the gas has run forwards         | anything narrower than a marble                 |
| **Sound**   | three seconds of sound whose picture this is          | that picture, worked out from the samples          | flat black: every sound is pierced with holes   |
| **Light**   | a pane of glass that bends light there                | where 600,000 rays land                            | a dark ground, and hard edges                   |
| **Life**    | what was there before, in the Game of Life            | the cells, after the rule has run                  | anything finer than a cell; half cells are free |
| **Shadow**  | a solid with this shadow from the front and the side  | the shadow of its triangles                        | loose parts, which it has to hold by a bridge   |

**The reader.** Nobody should take the page's word for it, so somebody else reads. The reader knows how 67 signs look in this typeface, in nine sizes, and not what it should find. It looks for the row of signs that leaves the least over of the picture. Where one sign ends is as open as what it is, so both are settled together, column by column[^bellman]:

<div align="center">

$`\displaystyle D(x) = \min\Bigl\{\, D(x-1) + \sum_y p(x, y)^2,\ \ \min_{s}\ \bigl[\, D(x - w_s) + \|p_{x,s} - s\|^2 + c \,\bigr] \Bigr\}`$

</div>

Here $`D(x)`$ is the least that can be left over up to column $`x`$, $`p`$ the picture, $`s`$ a printed sign and $`w_s`$ its width, and $`c`$ a small price for every sign, so that dust is not read as a full stop. A sign with little ink pays less, or no full stop would ever be worth its price. Every sign could stand at every column, in every size and a little higher or lower, so most are ruled out unseen: rows are first summed in bands of eight, and by Cauchy and Schwarz no sign can fit better than its bands do. What is only a bar may be an I, an l or a 1, and what is only a ring an O or a 0; there the neighbours decide, as they do for you. **Like what it was given** compares the two pictures point by point: 100% for the same, and 0% for no more than chance.

**Structure.** One worker does it all, engine by engine, and the page shows each result as it comes. An engine that finds nothing says so and passes on what it was given. Wipe over a picture, change the order or leave an engine out, and everybody after that starts again; those before keep what they have. **Another lap** puts the last picture in at the top.

**Cost.** A lap of six engines takes 6.6–10.5&nbsp;s for nine words on an Apple M4, all of it in a worker. The longest the page itself was held up was 76&nbsp;ms.

**Tests.** The last three rows are printed by [`relay-proof.mjs`](docs/tools/relay-proof.mjs):

| Question                                     | Against                                                                                                                                                                                                      | Result                                                                                                               |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Does an engine see more than the picture?    | the same engine, alone with that picture                                                                                                                                                                     | the same result, point for point (a unit test)                                                                       |
| Is what it passes on what came of its cause? | the same engine, with its cause spoiled by hand: a cam filed round, one marble moved by one unit, half of the sound silenced, the glass ground to a third, half the cells taken out, half the solid cut away | what comes out is no longer alike, for all six (a unit test)                                                         |
| Can the reader read?                         | other words in two sizes, with dust, and too low                                                                                                                                                             | every one, and nothing on an empty sheet (a unit test)                                                               |
| Does a word get through?                     | LIGHT, Hello, 2026, Quartz, MARBLE, Mk.01, BONES, I and WHAT?                                                                                                                                                | the print is read right nine times of nine, and what is left after a lap eight times: BONES comes out as BDNES       |
| How like is it, engine by engine?            | the picture it was given                                                                                                                                                                                     | Machine 89–93%, Marbles 94–97%, Sound 97–100%, Light 98–100%, Life 86–92%, Shadow 93–96%                             |
| How long does it last?                       | lap after lap, until the reader reads something else                                                                                                                                                         | three laps for LIGHT, two for Hello and I, one for the other words. Then LIGHT is read as Ll6HT and MARBLE as wAP8LE |

[`relay.test.ts`](tests/relay.test.ts) also wipes with a finger, changes the order, leaves an engine out, sends the word round until it cannot be read, and passes on a word that the reader does not know.

**Limits.** The reader knows Latin letters, digits and a few signs. Other words are passed on all the same, and you are the reader. Whether a bar is an I, an l or a 1, and a ring an O or a 0, it can only guess from what stands beside them. Marbles and cells have the size they have, so long words, whose letters are small, wear out first. Life may choose the cells that are half ink, because few patterns have a past otherwise, and leaves out a piece that has none; the row says so. The engines agree on where a sheet has its middle, and nothing else.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Pieces

_A saved poster shows what causes a word, holds it to the last bit, and says nowhere what will come of it. Whoever opens the file has to let it happen._

**Source.** [`works/pieces/coder.ts`](src/lib/engine/works/pieces/coder.ts) · [`fields.ts`](src/lib/engine/works/pieces/fields.ts) · [`png.ts`](src/lib/engine/works/pieces/png.ts) · [`commission/piece.ts`](src/lib/engine/commission/piece.ts) · [`kinds.ts`](src/lib/engine/commission/kinds.ts) · [`harm.ts`](src/lib/engine/commission/harm.ts) · [`theatre/director.ts`](src/lib/engine/commission/theatre/director.ts) · [`Pieces.svelte`](src/lib/components/labs/pieces/Pieces.svelte)<br>
**Tests.** [`coder.test.ts`](src/lib/engine/works/pieces/coder.test.ts), [`commission.test.ts`](src/lib/engine/commission/commission.test.ts) and [`theatre.test.ts`](src/lib/engine/commission/theatre/theatre.test.ts) beside the source · [`pieces.test.ts`](tests/pieces.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/pieces-dark.webp">
  <img src="docs/media/pieces-light.webp" width="100%" alt="Three rows of six posters, all made for the word LIGHT. In the first row nothing says so: a gas of dots, the contours of a pane of glass, three ribbed discs, the lines of a sound, scattered cells and a solid seen from above. In the second row each of them is on the way: the gas draws together, light gathers under the glass, the discs turn and a pen writes, the lines swing upright, the cells fall into place and the solid tips over. In the third row all six read LIGHT, with what caused it still faintly behind.">
</picture>
<br><sub>Six posters of LIGHT, before they are pressed, a second later, and in the end. Every frame is worked out from the cause alone.</sub>
</div>

The flowchart shows the life of one file. Between the two browsers there is only a PNG:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The life of a piece
  accDescr: In one browser a word is drawn, an engine finds a cause for it, a coder writes the cause down in whole numbers, and a seal is put on the picture and the cause together, in one PNG. In another browser the seal is checked, the same coder reads the cause, the cause runs, and a reader who has not been told the word reads what came of it.
  subgraph A["Your browser"]
    direction LR
    w(["a word"]):::ink --> f["an engine<br/>finds a cause"]:::violet --> c["a coder<br/>writes it down"]:::violet --> s["a seal on<br/>picture and cause"]:::violet
  end
  subgraph B["Any other browser"]
    direction LR
    k["the seal<br/>holds, or not"]:::violet --> r["the same coder<br/>reads it"]:::violet --> h["it happens"]:::violet --> v["the reader,<br/>not told the word"]:::accent
  end
  s --> p(["one PNG"]):::ink --> k
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** What a lab finds is gone when the tab is closed, and a screenshot of it proves nothing. A piece is meant to be given away. So the picture has to show the cause and not the word, the cause has to be in the file itself, and the receiver should not have to believe anybody: they press it and see.

**Principle: write it down once.** A cause is a gas of marbles, a pane of glass, three cams, the samples of a sound, a field of cells or a solid. Each is described by a single function that both writes and reads: `bit(value, …)` codes the value or, when the coder reads, ignores it and gives back the one that was written. A description can then not be right in one direction and wrong in the other. All of it is whole numbers, because a file from one browser has to open in every other, and their fractions may differ in the last digit.

**The coder.** Every bit costs as much as it was surprising[^rissanen]. Before each one, up to six counters say how likely a 1 is, each going by something else that the place reminds it of, and a mixer that has learned whom to believe weighs them[^mahoney]:

<div align="center">

$`\displaystyle p = \sigma\Bigl(\sum_i w_i \ln\frac{p_i}{1-p_i}\Bigr), \qquad w_i \leftarrow w_i + \eta\,(b - p)\,\ln\frac{p_i}{1-p_i}, \qquad \text{cost} = -\log_2 p(b)`$

</div>

Here $`p_i`$ is what counter $`i`$ expects, $`w_i`$ how far it is trusted, $`b`$ the bit that came, and $`\sigma`$ the logistic function. For rows of measures eight guessers go along, straight on, curved, like the row above or by a rule learned on the way, and only the distance from the one that did best lately is coded.

**The seal.** The bytes go into the PNG as a chunk of their own, `caUS`, before the last one. The PNG standard gives the small and large letters a meaning: the picture does not need it, and an editor may not carry it over into a changed picture. Behind the cause stand 16 bytes of a SHA-256 over everything before the chunk, the cause, and everything after it. One changed bit, in the picture or in the cause, and the file is refused. The seal finds damage, not a forger: whoever has the source can seal a cause of their own, which then has to work as well.

**It happens.** Pressing a poster does not fade one picture into another. The gas runs its 4,000 steps, light falls through the pane, the cams turn once, every line of the sound turns into the column of pitches that is in it, the cells live through their generations, and the solid is walked round until its shadow is in front. The six plays run in one worker on canvases handed over to it, forwards and backwards from any moment, and where a browser allows no workers, in the page.

**Damage.** A slider spoils the cause by eight degrees, in the way that such a thing gets spoiled, and lets it happen again. The bars show how like the unharmed one each result is, and are blue as long as the reader reads the same:

| Piece     | What the degrees do                               | From … to                        |
| --------- | ------------------------------------------------- | -------------------------------- |
| **Gas**   | put one marble aside, of about a thousand         | 1/4,194,304 to 2.4 of its radius |
| **Glass** | leave every point of the pane too high or too low | 0.1 to 300&nbsp;µm               |
| **Cams**  | bend waves into the three rims                    | 3&nbsp;µm to 10&nbsp;mm          |
| **Sound** | add noise                                         | −40 to +30&nbsp;dB               |
| **Cells** | turn cells round                                  | 1 to 128 of them                 |
| **Solid** | break off splinters, five cells across            | 3 to 10,000 of them              |

**Tests.** Unit tests hold the coder within 3% and fifteen bytes of Shannon's bound, flip single bits all over a file, hand over well-sealed files that no engine would make, and check that every play ends with what the engine itself works out. The figures below are printed by [`pieces-proof.mjs`](docs/tools/pieces-proof.mjs), medians of seven words (LIGHT, Hello, 2026, Quartz, BONES, I and WHAT?). The other programs are gzip, Brotli and xz at their strongest. They get the same whole numbers, prepared as an expert would do it: as they are, as first, second or third differences, in two dimensions and up to twice for the glass, with the sign folded in, with the bytes sorted by weight, and of all these ways the best.

| Piece     |  Bytes | of the best other program | of the plain numbers | Read up to                | To find it |  To open it | A frame, and the worst |
| --------- | -----: | ------------------------: | -------------------: | ------------------------- | ---------: | ----------: | ---------------------: |
| **Gas**   | 11,238 |                       99% |                  72% | no degree                 | 1.2&nbsp;s |  44&nbsp;ms |        17 · 34&nbsp;ms |
| **Glass** | 27,604 |                       96% |                  21% | degree 5, 10&nbsp;µm      | 0.8&nbsp;s | 113&nbsp;ms |        10 · 21&nbsp;ms |
| **Cams**  |  6,175 |                      103% |                  13% | degree 5, 0.3&nbsp;mm     | 1.4&nbsp;s |  36&nbsp;ms |        17 · 20&nbsp;ms |
| **Sound** | 29,991 |                       90% |                  61% | degree 5, 0&nbsp;dB       | 4.1&nbsp;s | 112&nbsp;ms |        14 · 18&nbsp;ms |
| **Cells** |    118 |                      115% |                  41% | degree 6, 32 cells        | 0.6&nbsp;s |  11&nbsp;ms |         5 · 18&nbsp;ms |
| **Solid** |  2,311 |                       61% |                   1% | degree 7, 3,000 splinters | 3.5&nbsp;s | 785&nbsp;ms |        33 · 43&nbsp;ms |

The times are medians on an Apple M4 that was busy with other work, for five of the words, a frame at 672 × 840 points including reading it back. So the coder gains where a cause has a structure that no general program looks for, in Solid and in Sound. Gas, Glass and Cams are a draw, but nobody had to try six ways first. For Cells it does not pay: the cause itself takes 90 bytes, and the seal and its frame 28 more.

What the engines are worth shows when a cause is looked for by trial and error: start from the cause of another word, change it at random, keep what makes the picture more like the wish, and go on for five times as long as the engine took. Medians of three words, where 0% is chance:

| How like the wish         | Gas | Glass | Cams | Sound | Cells | Solid |
| ------------------------- | --: | ----: | ---: | ----: | ----: | ----: |
| By the engine             | 95% |   99% |  93% |   98% |   86% |   95% |
| The cause of another word | 32% |   34% |  31% |   33% |   32% |   33% |
| After trial and error     | 32% |   42% |  34% |   37% |   37% |   33% |

The gas says something about the other five. Put one marble aside by a four-millionth of its radius, and after 4,000 steps most words are gone, because every collision multiplies the mistake. A pane of glass may be wrong by 10&nbsp;µm at every point, and the noise in a sound as loud as the sound.

**Limits.** A poster survives only as the file it is: a service that compresses pictures again takes the cause out, and the page then says that there is none. The bytes are checked in Chromium only, although nothing in them depends on the browser. Opening trusts a file to be of our making and checks its measures, not its meaning. The reader knows Latin letters, digits and a few signs; of a drawing the page says how like it is, and nothing more. What you keep on the shelf stays in this browser, and is gone with its data.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Data model and formats

_Around the engines, the content is plain files: JSON, Markdown and MDX, read at build time with TypeScript types._

At run time the browser reads one search index and passes CRDT sync messages; the worker protocol is in [Glyph Suite](#glyph-suite).

The entity diagram shows the entities and how they link:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93", "mainBkg": "#8b8c9326", "nodeBorder": "#8b8c93", "rowOdd": "#8b8c931a", "rowEven": "#8b8c9300"}, "er": {"entityPadding": 34}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
erDiagram
  accTitle: Content entities
  accDescr: A work project is one JSON file, and a lab experiment has one experiment JSON file and one component imported by the registry. Posts are filed under a category. Search entries index projects, experiments and posts.
  LAB_EXPERIMENT ||--|| EXPERIMENT_CONTENT : "experiments/slug.json"
  LAB_EXPERIMENT ||--|| LAB_COMPONENT : "registry import()"
  POST }o--|| CATEGORY : "filed under"
  SEARCH_ENTRY }o--o| WORK_PROJECT : indexes
  SEARCH_ENTRY }o--o| LAB_EXPERIMENT : indexes
  SEARCH_ENTRY }o--o| POST : indexes
```

<details>
<summary><b>Every field of every entity</b></summary>

<br>

The second diagram adds the fields, with the notes the types carry:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93", "mainBkg": "#8b8c9326", "nodeBorder": "#8b8c93", "rowOdd": "#8b8c931a", "rowEven": "#8b8c9300"}, "er": {"entityPadding": 34}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
erDiagram
  accTitle: Content entities with their fields
  accDescr: A work project is one JSON file, and a lab experiment has one experiment JSON file and one component imported by the registry. Posts are filed under a category. Search entries index projects, experiments and posts.
  LAB_EXPERIMENT ||--|| EXPERIMENT_CONTENT : "experiments/slug.json"
  LAB_EXPERIMENT ||--|| LAB_COMPONENT : "registry import()"
  POST }o--|| CATEGORY : "filed under"
  SEARCH_ENTRY }o--o| WORK_PROJECT : indexes
  SEARCH_ENTRY }o--o| LAB_EXPERIMENT : indexes
  SEARCH_ENTRY }o--o| POST : indexes
  WORK_PROJECT {
    string slug PK
    string title
    string name
    string summary
    string year
    string type
    string[] tags
    string source
    string licence
    string premise
    object hero
    object[] figures
    object[] chapters
    string[] system
    string[] checks
  }
  LAB_EXPERIMENT {
    string slug PK
    string title
    string summary
    string status "prototype, production, archived"
    string[] tech
    string highlight
  }
  EXPERIMENT_CONTENT {
    object links "demo, source"
  }
  POST {
    string slug PK
    string title
    string date
    string description
    string category
    string[] tags
    string author
    boolean draft
  }
  SEARCH_ENTRY {
    string id PK
    string group "Pages, Work, Labs, Journal"
    string label
    string description
    string href
    string[] keywords
  }
```

</details>

There are four formats, each shown with where it lives and what one looks like.

**Journal entry.** The files are `src/posts/*.md` or `src/content/articles/*.mdx`, read by [`content.ts`](src/lib/server/content.ts). There are none yet. Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute. Every key is optional. `title` defaults to the slug, and `date` to none; the entry then sorts last and shows no date. `description` defaults to `excerpt` and then to nothing, `category` to "Uncategorized", `tags` to none, `author` to "Hwan" and `draft` to false.

```yaml
---
title: "Title" # optional, as is every key
date: "2026-01-31"
description: "One sentence for the index, search and feeds."
category: "Process"
tags: [motion]
author: "Name"
draft: false
---
```

**Search index.** `/search.json` is prerendered and fetched on the first <kbd>⌘</kbd>+<kbd>K</kbd>. It holds 21 entries: 9 pages, 9 labs and 3 projects. Labs and projects add `keywords`, and so would a journal entry.

```json
{
  "id": "page:/colophon",
  "group": "Pages",
  "label": "Colophon",
  "description": "How this site is built, measured live",
  "href": "/colophon"
}
```

**Sync message.** The type is in [`replica.ts`](src/lib/engine/crdt/replica.ts). A `delta` follows a write, and a `state` carries anti-entropy. Both go through the simulated network and the BroadcastChannel.

```ts
type SyncMessage<V> = {
  kind: "delta" | "state";
  from: string;
  delta: Delta<V>; // key → { value, stamp }
};
```

**HLC stamp.** `encode` in [`hlc.ts`](src/lib/engine/crdt/hlc.ts) writes it, for example `0mxx2qcw0:0003:A`. It sorts as text in stamp order.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Reference

_Every script, site setting and lab parameter, with its default and what it changes; the keys are in [Usage](#-usage)._

### Scripts

The scripts in [`package.json`](package.json), each run as `npm run <name>` (`npm test` for `test`):

| Name           | What it does                                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `dev`          | `vite dev`, at <http://localhost:5173>                                                                                                   |
| `build`        | `vite build`: builds and prerenders every page except `/blog` and `/contact`, which render per request                                   |
| `preview`      | `vite preview`, at <http://localhost:4173>                                                                                               |
| `check`        | `svelte-kit sync`, then `svelte-check` on `tsconfig.json`: strict TypeScript and Svelte; from the second run on, only what has changed   |
| `lint`         | `prettier --check .`, then `eslint` on `.ts` and `.svelte`, both of which remember what was in order; `.svelte` files are left to ESLint |
| `format`       | `prettier --write .`, which rewrites files                                                                                               |
| `test:unit`    | `vitest run`: the unit suite, in a minute or two                                                                                         |
| `test:changed` | `vitest run --changed`: only the unit tests that a file changed since the last commit can reach                                          |
| `verify`       | `check`, `lint` and `test:changed`, one after the other: what to run while you work                                                      |
| `test:e2e`     | `playwright test`: builds and serves on :4173 (locally it reuses a server already there), then runs both devices                         |
| `test`         | unit, then browser: a unit failure stops it before the browser suite                                                                     |

### Environment

The app reads no environment variables. `CI` changes only the browser suite ([`playwright.config.ts`](playwright.config.ts)): it forbids `test.only`, retries once, uses the GitHub reporter and never reuses a running server.

### Site settings

The settings in [`site.ts`](src/lib/config/site.ts):

<details>
<summary><b>Every site setting, its default and its use</b></summary>

<br>

| Name           | Default                                            | What it does                                                                                  |
| -------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `name`         | MK.01 — Creative Technologist & Product Engineer   | Names the site in meta tags and structured data, and titles a page without a title of its own |
| `shortName`    | MK.01                                              | Ends every other page title and names the RSS feed                                            |
| `url.origin`   | `""`                                               | The address of the deployed site, and the only place to set it                                |
| `url.basePath` | `""`                                               | Sits between the origin and the path of an absolute URL                                       |
| `description`  | A one-line portfolio summary                       | Fills the meta tags of a page without a description of its own                                |
| `keywords`     | Eight search keywords                              | Fills the `keywords` meta tag                                                                 |
| `author`       | Hwan, with a link to the GitHub profile            | Names the author in meta tags, structured data and the feed; the link is on the contact page  |
| `contactEmail` | The address under [Contact](#-licence-and-credits) | The address behind every email link and the contact form                                      |
| `language`     | `en` (`locale` `en_US`)                            | Sets the language of the RSS feed and the `og:locale` tag                                     |

</details>

Set `url.origin` when you deploy. While it is empty, the site leaves out whatever needs a full address: canonical links, `og:url`, social images, the sitemap and the feed. The feed also waits for a first journal entry.

### Lab parameters

Every control of the nine labs, as its component sets it:

<details>
<summary><b>Every control, its default and its range</b></summary>

<br>

| Name                                  | Default                 | What it does                                                                                                                     |
| ------------------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Caustic Lens**                      |                         |                                                                                                                                  |
| Word                                  | `LIGHT`                 | Free text of up to eight letters, or a preset chip                                                                               |
| Height above the table                | 120&nbsp;mm             | Range 8–240&nbsp;mm; the word is sharp at 120&nbsp;mm                                                                            |
| Width of the light                    | 0.10°                   | Range 0–1.5°; the sun is 0.53°                                                                                                   |
| Walk round it                         | 14°                     | Range −60° to 60°                                                                                                                |
| Light between the letters             | 30%                     | Range 15–70% of the light on them, step 5%; shapes a new glass                                                                   |
| Lift the glass · Save as STL          | —                       | Buttons: raises the pane from the table to its height · downloads it as a solid                                                  |
| Light goes                            | Through glass           | Through glass or Around a solid; the rows above are the glass's, the next four the solid's                                       |
| Word · Second word · Third word       | `LIGHT` `SHADE` `GLASS` | Up to eight letters each; a preset chip brings all three, and an empty field leaves its word out                                 |
| Turntable                             | 0°                      | Range 0–180°; the words stand at 0°, 60° and 120°, or at 0° and 90° if there are two. A chip for each word turns the table to it |
| Thickness                             | 2.0 mm                  | Range 1.2–6.0 mm, step 0.4 mm; carves again                                                                                      |
| Turn it round · Save as STL           | —                       | Buttons: goes from word to word until it is stopped · downloads the solid                                                        |
| **One Cut**                           |                         |                                                                                                                                  |
| To be cut out                         | A word                  | A word or An outline; the outline is drawn on a sheet of 24 × 24 units                                                           |
| Word                                  | `LIGHT`                 | Up to eight letters, or a preset chip                                                                                            |
| Star · Fish · House · …               | Star                    | Outlines to begin with; pull a corner, or walk to it and use the arrow keys                                                      |
| Add a corner · Take it away           | —                       | Buttons: after the corner that was used last · that corner                                                                       |
| The sheet is                          | flat                    | Range from flat over folded and cut to open; the sheet folds by itself until you take it                                         |
| Fold and cut · Save the folds         | —                       | Buttons: plays it from the beginning, or stops · downloads the folds and the outline as a drawing                                |
| Seen from the side                    | 0°                      | Range −70° to 70°; dragging the stage does the same                                                                              |
| **Bone Script**                       |                         |                                                                                                                                  |
| The word is                           | Held by bone            | Held by bone or Written by cams; the rows down to Grow it again are the bone's, the next four the machine's                      |
| Word                                  | `HOLD`                  | Free text of up to eight letters, or a preset chip                                                                               |
| Weight                                | 8&nbsp;kg               | Range 1–12&nbsp;kg, step 0.5&nbsp;kg                                                                                             |
| It may sag                            | 0.5&nbsp;mm             | Range 0.2–2&nbsp;mm                                                                                                              |
| Held by                               | Wall                    | Wall, Ceiling or Floor: moves both feet and the weight                                                                           |
| Show push and pull                    | on                      | Colours bone that is pulled pink and bone that is pressed blue                                                                   |
| Grow it again · Save as SVG           | —                       | Buttons: starts from an even sheet · downloads the plate as one outline                                                          |
| Word, by cams                         | `Hello`                 | Up to eight letters, or a preset chip                                                                                            |
| Crank                                 | 0°                      | Range 0–360°                                                                                                                     |
| Turn the crank · Save the parts       | —                       | Buttons: turns it until it is stopped · downloads every plate on one sheet                                                       |
| The saw is off by                     | 0&nbsp;mm               | Range 0–0.3&nbsp;mm, step 0.05&nbsp;mm; every edge is wrong by up to this much                                                   |
| **Holo Cascade**                      |                         |                                                                                                                                  |
| Mode                                  | Write                   | Write or Stir; the next six rows are Write's                                                                                     |
| Word                                  | `FLUID`                 | Free text of up to eight letters, or a preset chip                                                                               |
| Time · Play / Pause                   | playing                 | Slider from the bar through the word and past it · button                                                                        |
| Steps per second                      | 9                       | Range 1–30                                                                                                                       |
| Show the forces                       | off                     | Switch                                                                                                                           |
| Restart                               | —                       | Button: lays a new bar and finds the forces again                                                                                |
| Check gradient                        | —                       | Button: compares the adjoint's slope with trial runs                                                                             |
| Pressure iterations                   | 24                      | Range 1–60                                                                                                                       |
| Vorticity confinement                 | 28                      | Range 0–60                                                                                                                       |
| Dissipation                           | 0.90&nbsp;/s            | Range 0–4, step 0.05                                                                                                             |
| Splat radius                          | 0.22                    | Range 0.05–0.8                                                                                                                   |
| Show velocity field                   | off                     | Switch                                                                                                                           |
| Burst · Clear                         | —                       | Buttons: eight splats in a ring · empty the field                                                                                |
| Reset                                 | —                       | Button: restores this lab's defaults                                                                                             |
| **Flicker Field**                     |                         |                                                                                                                                  |
| Grown by                              | Cells                   | Cells, Life or Chemistry                                                                                                         |
| Word                                  | `LIGHT`                 | Cells. Up to eight letters, or a preset chip                                                                                     |
| Cut a hole · Plant it again           | —                       | Cells. Buttons: take out a round piece · start from the first cells                                                              |
| Teach it this word                    | —                       | Cells. Button: up to 600 lessons, and stops them when pressed again                                                              |
| Word, in Life                         | `LIGHT`                 | Up to eight letters, or a preset chip                                                                                            |
| Generation                            | 0                       | Life. From the oldest found to 48 after the word                                                                                 |
| Play · Further back                   | —                       | Life. Buttons: runs from the oldest · looks for one generation more                                                              |
| Seen from the side                    | 29°                     | Life. Range −72° to 72°                                                                                                          |
| Grow a garden of Eden                 | —                       | Life. Button: a pattern that nothing can become, with a proof                                                                    |
| Word                                  | `MK.01`                 | Chemistry. Up to eight letters, or a preset chip                                                                                 |
| Feed rate F                           | 0.0367                  | Range 0.01–0.10, step 0.0001                                                                                                     |
| Kill rate k                           | 0.0649                  | Range 0.045–0.070, step 0.0001                                                                                                   |
| Solver steps / frame                  | 14                      | Range 1–32                                                                                                                       |
| Brush radius                          | 9&nbsp;texels           | Range 3–24                                                                                                                       |
| Preset                                | —                       | Six chips that set F and k: Mitosis (the defaults), Coral, Labyrinth, Solitons, Worms, Bubbles                                   |
| Pearson map                           | Mitosis                 | Drag to set F and k together; pointer only, so the sliders are the keyboard path                                                 |
| Grow it again                         | —                       | Button: sows the word again                                                                                                      |
| Reset                                 | —                       | Button: restores this lab's defaults                                                                                             |
| **Sonic Orbit**                       |                         |                                                                                                                                  |
| Show                                  | Score                   | One of Score and A word                                                                                                          |
| Word                                  | `LIGHT`                 | Up to eight letters, or a preset chip                                                                                            |
| Sing it on                            | Every pitch             | One of Every pitch and One note                                                                                                  |
| Score underneath                      | off                     | Switch: the score plays along, and a word begins with a bar                                                                      |
| Sing the word / Stop                  | stopped                 | Button                                                                                                                           |
| Save as WAV                           | —                       | Button: the found sound, 16&nbsp;bits at 8,000&nbsp;Hz                                                                           |
| Tempo                                 | 112&nbsp;BPM            | Range 70–160                                                                                                                     |
| Density                               | 0.45                    | Range 0–1, step 0.05                                                                                                             |
| Swing                                 | 8%                      | Range 0–30%                                                                                                                      |
| Mode                                  | Lydian                  | One of Lydian, Dorian, Aeolian and Penta, which is pentatonic                                                                    |
| Seed                                  | `0x2a`                  | Button "New seed": a random seed                                                                                                 |
| Play generative score / Stop          | stopped                 | Button                                                                                                                           |
| Step cells                            | the default score       | 4 × 16 toggle buttons (kick, hat, bass, bell)                                                                                    |
| Reset                                 | —                       | Button: restores this lab's defaults but keeps the seed                                                                          |
| **Glyph Suite**                       |                         |                                                                                                                                  |
| Mode                                  | Swarm                   | One of Swarm, Marbles and Drum; each keeps its own word                                                                          |
| Word, in Swarm                        | `Mk.01`                 | Free text or a preset chip                                                                                                       |
| Weight                                | 720                     | Range 100–900, step 10                                                                                                           |
| Spring tension                        | 34&nbsp;/s²             | Range 2–120                                                                                                                      |
| Curl turbulence                       | 0.35                    | Range 0–1.5                                                                                                                      |
| Velocity kept / s                     | 6%                      | Range 0.5–60%, step 0.5%                                                                                                         |
| Word, in Marbles                      | `ORDER`                 | Up to eight letters, or a preset chip                                                                                            |
| Step                                  | 0                       | Marbles. Range −4,000 to 4,000, step 20; the word is at 0                                                                        |
| Let time run · Nudge one              | —                       | Marbles. Buttons: runs through the word and back · moves one marble by one unit, and undoes it                                   |
| Word, in Drum                         | `DRUM`                  | Up to eight characters, a preset chip, or Twins                                                                                  |
| Bend the letters into                 | As drawn                | One of As drawn, Major, Minor and Song                                                                                           |
| Strike                                | —                       | A button for each letter, and Roll for all of them                                                                               |
| Lowest pitch                          | 82&nbsp;Hz              | Range 40–220                                                                                                                     |
| Ring                                  | 0.70&nbsp;s             | Range 0.1–2, step 0.05                                                                                                           |
| Mallet                                | felt                    | Range 0–1, step 0.05: from stick through felt to palm                                                                            |
| One mode alone                        | off                     | Range 0–40: shows where one mode rests                                                                                           |
| Sound                                 | on                      | Switch                                                                                                                           |
| Save outline as SVG                   | —                       | Button: the word as it stands, one path that fits a square of 300&nbsp;mm                                                        |
| Reset                                 | —                       | Button: restores this lab's defaults                                                                                             |
| **Sense Grid**                        |                         |                                                                                                                                  |
| Latency                               | 450&nbsp;ms             | Range 0–2,000&nbsp;ms, step 10                                                                                                   |
| Packet loss                           | 10%                     | Range 0–60%                                                                                                                      |
| Duplication                           | 5%                      | Range 0–50%                                                                                                                      |
| Partition the network                 | off                     | Switch                                                                                                                           |
| Ink                                   | Ink                     | One of Ink, Accent, Third, Fourth (toggle buttons)                                                                               |
| Concurrent edits on both sides        | —                       | Button                                                                                                                           |
| Mode                                  | One network             | One of One network, Every order. What follows is for Every order                                                                 |
| Clocks learn from messages            | on                      | Switch: a clock moves past each stamp that arrives                                                                               |
| Names settle a tie                    | on                      | Switch: equal times go in the order of the replicas' names                                                                       |
| Deleting leaves a mark                | on                      | Switch: a deleted cell keeps a stamp                                                                                             |
| Look at move, State after it          | last ring               | Ranges over every state found: which ring, and which dot in it                                                                   |
| Replicas                              | 2                       | Range 2–3                                                                                                                        |
| Writes                                | 3                       | Range 1–4; deletions count                                                                                                       |
| Times a clock can say                 | 3                       | Range 1–3                                                                                                                        |
| Arrivals per message                  | once                    | Range: once, or up to twice                                                                                                      |
| **Quantum Docs**                      |                         |                                                                                                                                  |
| `scripts`                             | 180&nbsp;KB             | Range 0–2,000, step 5                                                                                                            |
| `images`                              | 420&nbsp;KB             | Range 0–5,000, step 10                                                                                                           |
| `fonts`                               | 60&nbsp;KB              | Range 0–400, step 5                                                                                                              |
| `bandwidth`                           | 9&nbsp;Mbps             | Range 0.5–100, step 0.5                                                                                                          |
| `rtt`                                 | 150&nbsp;ms             | Range 5–600, step 5                                                                                                              |
| Formulas                              | 13 cells                | A text field per cell, including the five inputs                                                                                 |
| New cell · Add                        | —                       | A `name = formula` field and its button                                                                                          |
| Answer                                | lcp                     | A list of the cells that hold a formula                                                                                          |
| What it should be                     | 1.12&nbsp;s             | Range between the furthest answers found, by ratio when they are far apart; for a text, one button for each it can say           |
| Hold                                  | off                     | A box for each input                                                                                                             |
| Keep                                  | off                     | A button for each other answer that is a number                                                                                  |
| Put back                              | —                       | Button: the inputs as they were before the question                                                                              |
| **Pieces**                            |                         |                                                                                                                                  |
| Word · A drawing                      | `LIGHT`                 | Up to ten letters, or a preset chip · a pad for the pointer or the keys                                                          |
| Save poster · Keep · Listen           | —                       | For each poster. Buttons: a PNG with the cause in it · on the shelf of this browser · the samples, for Sound                     |
| Damage                                | None                    | Eight degrees, each of its own kind                                                                                              |
| Open a piece                          | —                       | A PNG from here, chosen or dropped anywhere on the page                                                                          |
| **Relay**                             |                         |                                                                                                                                  |
| Word                                  | `LIGHT`                 | Up to ten letters, or a preset chip                                                                                              |
| ↑ · ↓ · Leave out · Wipe              | —                       | For each engine. Buttons: move it in the line · pass it by · blot out the middle of what it passes on                            |
| Another lap · Until it cannot be read | —                       | Buttons: what came out goes in again · the same, lap after lap, 12 at most                                                       |

<sub>Read from each lab's component in [`labs/experiments`](src/lib/components/labs/experiments). `theory.ts` defines seven scales (lydian, ionian, dorian, aeolian, phrygian, pentatonic, hirajoshi), and the lab offers four of them.</sub>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Performance

_The home page carries no lab engine, and opening a lab adds 24.5–80.8&nbsp;kB gzip._

The browser suite fails if a home-page script carries one of four engine markers: GLSL, the synthesiser, the formula sheet or the glyph host.

> [!NOTE]
> Bytes were measured on 2026-12-31 from `npm run build` and `npm run preview` with [`measure-bundle.mjs`](docs/tools/measure-bundle.mjs). It opens the home page and each lab, records every script each one requests and gzips each file at level 9. What a lab fetches only when it needs it, such as Drum or a solver for browsers without workers, counts as the lab's own; the build's remaining scripts make up "other pages". Bytes do not depend on the machine. Frame rates do, so none are quoted as benchmarks here.

**Budgets.** [`performance.test.ts`](tests/performance.test.ts) enforces them on both devices:

| Rule                                                               | Budget                              |
| ------------------------------------------------------------------ | ----------------------------------- |
| Engine markers (`#version 300 es`, `new AudioContext`, …) on `/`   | none                                |
| Home page JavaScript, uncompressed                                 | < 200&nbsp;KiB (204,800 characters) |
| A lab's engine is requested only when the lab opens (Holo Cascade) | none before it opens                |
| Height each lab page gains when its engine starts                  | 0&nbsp;px                           |
| Largest Contentful Paint on `/`                                    | < 2,500&nbsp;ms                     |
| Cumulative Layout Shift on `/`                                     | < 0.1                               |

"Opens" starts at the pointer: links preload on hover, so pointing at a lab's link already fetches its engine.

The home page loads 35 JavaScript files: 166&nbsp;kB uncompressed (162&nbsp;KiB), 70.3&nbsp;kB gzip. The chart shows what each lab page loads beyond the home page's files:

```mermaid
---
config:
  xyChart:
    width: 760
    height: 360
    showDataLabel: true
  themeCSS: ".bar-plot-0 text { font-size: 15px; font-weight: 600; }"
  themeVariables:
    xyChart:
      plotColorPalette: "#2450e6"
      dataLabelColor: "#ffffff"
      backgroundColor: "transparent"
---
xychart-beta
  accTitle: JavaScript a lab loads beyond the home page, kB gzip
  accDescr: Beyond the 70.3 kB gzip of the home page: One Cut 80.8 kB, Pieces 76.3 kB, Bone Script 52.2 kB, Flicker Field 46.7 kB, Caustic Lens 43.5 kB, Relay 41.5 kB, Holo Cascade 32.1 kB, Sense Grid 27.3 kB, Sonic Orbit 26.3 kB, Glyph Suite 25.3 kB, Quantum Docs 24.5 kB.
  title "JavaScript a lab loads beyond the home page (kB, gzip)"
  x-axis ["One", "Pieces", "Bone", "Flicker", "Caustic", "Relay", "Holo", "Sense", "Sonic", "Glyph", "Quantum"]
  y-axis "kB" 0 --> 85
  bar [80.8, 76.3, 52.2, 46.7, 43.5, 41.5, 32.1, 27.3, 26.3, 25.3, 24.5]
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/lab-bytes-dark.svg">
  <img src="docs/media/diagrams/lab-bytes-light.svg" width="100%" alt="Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: One Cut 80.8, Pieces 76.3, Bone Script 52.2, Flicker Field 46.7, Caustic Lens 43.5, Relay 41.5, Holo Cascade 32.1, Sense Grid 27.3, Sonic Orbit 26.3, Glyph Suite 25.3, Quantum Docs 24.5.">
</picture>

</details>

Glyph Suite's Drum mode adds 20.7&nbsp;kB more when you open it. The per-lab figures overlap, because thirty-six chunks, 44.6&nbsp;kB gzip together, are shared by two or more labs. The flow diagram splits all 545.7&nbsp;kB of client JavaScript so that every byte is counted once:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/js-flow-dark.svg">
  <img src="docs/media/diagrams/js-flow-light.svg" width="100%" alt="Sankey diagram of 545.7 kB of client JavaScript, gzip: 70.3 kB for the home page and runtime, 33.1 kB for other pages and 442.3 kB of lab chunks, of which 44.6 kB is shared by two or more labs. The folded table gives every part.">
</picture>

<sub>Drawn from the measurement by [`flow.py`](docs/media/tools/flow.py). Chunk names hash differently per build, so a rebuild moves the total by a few bytes.</sub>

<details>
<summary><b>The same split as a table</b></summary>

<br>

| Part                             | kB gzip |
| -------------------------------- | ------: |
| Home page and runtime            |    70.3 |
| Other pages                      |    33.1 |
| Lab chunks                       |   442.3 |
| &emsp;Pieces                     |    76.4 |
| &emsp;One Cut                    |    60.5 |
| &emsp;Bone Script                |    46.1 |
| &emsp;shared by two or more labs |    44.6 |
| &emsp;Glyph Suite, Drum included |    38.6 |
| &emsp;Flicker Field              |    33.5 |
| &emsp;Relay                      |    32.6 |
| &emsp;Quantum Docs               |    29.0 |
| &emsp;Caustic Lens               |    26.3 |
| &emsp;Sonic Orbit                |    19.6 |
| &emsp;Sense Grid                 |    18.1 |
| &emsp;Holo Cascade               |    17.0 |

</details>

**Where the savings come from.** Each engine's own savings are under Cost in its "How it works" fold in [Deep dives](#-deep-dives). The site adds two more:

| Technique                                                                       | What it saves                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------ |
| One `import()` per lab, in [`registry.ts`](src/lib/components/labs/registry.ts) | you download one lab's engines, not all fourteen |
| A static [`search.json`](src/routes/search.json/+server.ts)                     | search costs nothing until you use it            |

**CI.** [Run 52489190431](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/runs/52489190431) on `main` (2026-12-29) took 14&nbsp;min 51&nbsp;s, with 260 of the browser tests. The suite has grown since: [run 52909662421](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/runs/52909662421) (2026-12-31) spent 22.9&nbsp;min on 370 of them, and three failed for reasons that have been put right here. No CI run has got through all 418 yet. The chart shows its step times, read from the step timestamps:

```mermaid
---
config:
  gantt:
    useWidth: 800
---
%%{init: {"themeVariables": {"taskBkgColor": "#832acd", "taskBorderColor": "#bb80e7", "taskTextColor": "#ffffff", "taskTextLightColor": "#ffffff", "taskTextDarkColor": "#ffffff", "activeTaskBkgColor": "#832acd", "activeTaskBorderColor": "#bb80e7", "doneTaskBkgColor": "#5b5c63", "doneTaskBorderColor": "#8b8c93", "critBkgColor": "#2450e6", "critBorderColor": "#7b96ff", "gridColor": "#8b8c93", "todayLineColor": "#c4271d", "sectionBkgColor": "#8b8c931a", "altSectionBkgColor": "#8b8c930d", "sectionBkgColor2": "#8b8c931a"}, "gantt": {"barHeight": 24, "fontSize": 13, "sectionFontSize": 13, "leftPadding": 120}}}%%
gantt
  accTitle: CI job verify, run 52489190431, time from job start
  accDescr: Checkout and setup-node take 2 s from 2 s, npm ci 3 s from 4 s, check 6 s from 7 s, lint 7 s from 13 s, unit tests 2 s from 20 s, the Playwright browser install 22 s from 22 s, and the build plus browser suite 842 s from 44 s.
  title CI job "verify", run 52489190431 (time from job start)
  dateFormat HH:mm:ss
  axisFormat %M:%S
  todayMarker off
  section Setup
    checkout + setup-node :done, 00:00:02, 2s
    npm ci                :done, 00:00:04, 3s
  section Static
    check                 :done, s1, 00:00:07, 6s
    lint                  :done, s2, 00:00:13, 7s
  section Tests
    unit tests            :u, 00:00:20, 2s
    playwright install    :done, 00:00:22, 22s
    browser suite · build + run :crit, e, 00:00:44, 842s
```

Unit tests finish 22&nbsp;s into the job, before the browser is installed. Most of the browser suite's time goes to [`writing.test.ts`](tests/writing.test.ts), where a software renderer solves the ink.

<details>
<summary><b>Reproduce these numbers</b></summary>

<br>

```sh
npx playwright install chromium      # once: the browser the scripts drive
npm run build
npm run preview                      # serves the build on :4173; leave it running
node docs/tools/measure-bundle.mjs   # in a second terminal: bytes per page, gzip level 9
node docs/tools/layout-shift.mjs     # how far each lab page grows when its engine starts
npx vitest run                       # timing per file
npx playwright test --reporter=line  # the full browser suite
gh run view 52489190431 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs
```

The last line prints the CI job's steps with their start and end times.

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Quality and correctness

_526 unit tests check the maths beside the source, and 478 browser tests check the built site the way a visitor meets it._

The unit tests cover the lens and its transport, the solid and its shadows, the plate and its floor, the cams, the fluid's adjoint, the cells' rule and its slopes, the logic solver and its proofs, the search for a sound, the drums' pitches and sound, the marbles, the relay and its reader, the coder, seal and plays of the pieces, which engine may use which, the workers' order of business, music theory, the Hilbert curve, the CRDT, the formula sheet, colour, random numbers, search, page metadata, shader-log annotation and recovery from a lost GPU context. Some are exhaustive, some property-based and some fixed examples. Pages and the GPU, audio and glyph engines are checked the way a visitor meets them.

The flowchart shows the checks that run on every push to `main` and every pull request. Here they stand in order; in CI the static checks, the unit tests and the browser tests run side by side, the last two split over several machines:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The checks in order
  accDescr: Static checks: svelte-check with strict TypeScript, then ESLint with Prettier. Then Vitest beside the source, 526 tests. Then the production build, whose prerender crawl fails on a broken page link, and Playwright against it on desktop Chrome and Pixel 7.
  static["<b>① Static · seconds</b><br/>svelte-check<br/>Prettier · ESLint"]:::soft
  unit["<b>② Vitest · 526 tests</b><br/>every engine against<br/>known answers, a second<br/>method or finite<br/>differences"]:::violet
  build["<b>③ vite build</b><br/>the prerender crawl fails<br/>on a broken page link"]:::soft
  e2e["<b>④ Playwright · 478 tests</b><br/>axe on 22 routes;<br/>every lab by pointer,<br/>keys and touch;<br/>budgets for bytes,<br/>LCP and CLS"]:::accent
  static --> unit --> build --> e2e
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
```

The browser suite runs every file on desktop Chrome and on Pixel 7. A full local run on 2027-01-01 gave 458 passed and 20 skipped; its duration depends on the machine. In CI, where nothing has a GPU, the suite takes many times longer ([Performance](#-performance)). The skips are declared: seventeen tests of keys, a mouse, audio or the ink solver do not run on Pixel 7, and three do not run on desktop: two of the mobile menu, one of a finger drawing.

| Browser test file                                    |   Tests |
| ---------------------------------------------------- | ------: |
| [`a11y.test.ts`](tests/a11y.test.ts)                 |      88 |
| [`smoke.test.ts`](tests/smoke.test.ts)               |      48 |
| [`interactions.test.ts`](tests/interactions.test.ts) |      28 |
| [`labs.test.ts`](tests/labs.test.ts)                 |      50 |
| [`word.test.ts`](tests/word.test.ts)                 |      24 |
| [`relay.test.ts`](tests/relay.test.ts)               |      14 |
| [`lens.test.ts`](tests/lens.test.ts)                 |      10 |
| [`shadow.test.ts`](tests/shadow.test.ts)             |      10 |
| [`fold.test.ts`](tests/fold.test.ts)                 |      18 |
| [`bone.test.ts`](tests/bone.test.ts)                 |       8 |
| [`machine.test.ts`](tests/machine.test.ts)           |      12 |
| [`writing.test.ts`](tests/writing.test.ts)           |      22 |
| [`cells.test.ts`](tests/cells.test.ts)               |      12 |
| [`life.test.ts`](tests/life.test.ts)                 |      14 |
| [`sonic.test.ts`](tests/sonic.test.ts)               |       8 |
| [`drum.test.ts`](tests/drum.test.ts)                 |      20 |
| [`marbles.test.ts`](tests/marbles.test.ts)           |      12 |
| [`orders.test.ts`](tests/orders.test.ts)             |      18 |
| [`document.test.ts`](tests/document.test.ts)         |      20 |
| [`performance.test.ts`](tests/performance.test.ts)   |       8 |
| [`seo.test.ts`](tests/seo.test.ts)                   |       8 |
| [`contact.test.ts`](tests/contact.test.ts)           |       4 |
| [`pieces.test.ts`](tests/pieces.test.ts)             |      22 |
| **All, on both devices**                             | **478** |

**What the other browser tests check.** The axe tests are in [Accessibility](#-accessibility), the lab tests in [Deep dives](#-deep-dives) and the budgets in [Performance](#-performance).

- **Smoke.** In [`smoke.test.ts`](tests/smoke.test.ts), each of the 22 routes in [`routes.ts`](tests/routes.ts) returns 200, has exactly one `<h1>` and a visible `<main>`, does not scroll sideways and logs no error. Unknown routes return the 404 page. The search index holds every page the site links to, and no other.
- **SEO.** In [`seo.test.ts`](tests/seo.test.ts), error pages are `noindex` with no canonical link and no JSON-LD. Each page's structured data says what it is (`WebSite`, `WebPage`, `Article`). Filtered journal views stay out of the index but pass their links. While the site has no address, no page claims one; [`seo.test.ts`](src/lib/utils/seo.test.ts) beside the source gives it an example address and checks the canonical links, the sitemap and `robots.txt`.
- **Contact.** In [`contact.test.ts`](tests/contact.test.ts), the form is validated on the server and returns a composed message, both enhanced and with JavaScript disabled.
- **Interactions.** [`interactions.test.ts`](tests/interactions.test.ts) covers the palette, the theme persisting and setting the browser chrome colour, the mobile menu, ARIA tabs, the HUD, the colophon's live contrast figures and the empty journal, which nothing links to. The shortcuts work while a radio has focus but not while typing. A tap on the Mk.02 page's hero plate sets its tempo, and the copy-email command reports that the clipboard is blocked.

<a id="not-covered"></a>**What the tests do not cover.** Fourteen gaps are known:

- the performance test's engine-marker check looks for four markers, and none covers the CRDT;
- `/blog` and `/contact` are not crawled, and broken paths under `/images/` only warn;
- layout shift is budgeted only on `/`; lab pages are held to their height, not to a shift score;
- unit tests cover only the areas listed at the head of this section; the fluid's adjoint is tested in float64, and `gl/` through `annotateShaderLog` and `mountScene`. The GPU scenes, the adjoint's shaders ([`inverse.ts`](src/lib/engine/fluid/inverse.ts)), the rest of `gl/` and `surface.ts` have none. Nor have [`engine.ts`](src/lib/engine/audio/engine.ts) (the synthesiser, the scheduler and `patternsFor`), which [`sonic.test.ts`](tests/sonic.test.ts) listens to in the browser, [`orbit.ts`](src/lib/engine/audio/orbit.ts), [`ring.ts`](src/lib/engine/audio/ring.ts) and Glyph Suite's scenes, host and workers ([Deep dives](#-deep-dives)). Of Sense Grid's [`tree.ts`](src/lib/engine/crdt/tree.ts) only the places of the dots are tested. Outside `src/lib/engine` only `search.ts` and `seo.ts` in `src/lib/utils` have unit tests; `format.ts` and [`content.ts`](src/lib/server/content.ts) have none;
- no test reads the word in the ink or compares every GPU slope: [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) does both, by hand and outside CI;
- no test lays the slopes of a lesson on the GPU beside those of the CPU: [`cell-proof.mjs`](docs/tools/cell-proof.mjs) does, by hand;
- no test traces light through the glass on screen, or through the triangles of its STL: the unit tests trace the heights both are made from. No test reads the shadow on the wall either; one projects the saved solid instead;
- no word has been folded from paper, and no test looks at the order in which the sheet is drawn on the way: the checks are of the folded sheet;
- no test loads a real plate, and none works out its stress: the bone's checks are of how it bends;
- no cam has been cut, so the machine's checks are of its geometry: nothing tests friction, springs or the bending of wood;
- no test hears a word through a speaker and a microphone, only on its way out of the page;
- no test listens to a drum: [`drum-proof.mjs`](docs/tools/drum-proof.mjs) compares the sound with known answers, by hand;
- no test runs Swarm's main-thread fallback, because Chromium hands its canvas to the worker ([Surface](#surface));
- the performance test that opens a lab opens only Holo Cascade ([Performance](#-performance));
- the journal has no entries, so no test renders one, filters a list or reads the feed.

The five architecture decisions are traced to the tests or inspections that check them in [Design decisions](#-design-decisions).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Accessibility

_The browser suite also runs axe on 22 routes in both themes, and under reduced motion every animation stops, settles or waits for you._

Every lab control but Flicker Field's Pearson map is a native element or an ARIA slider.

- **Automated.** [`a11y.test.ts`](tests/a11y.test.ts) runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` on the 22 routes of [`routes.ts`](tests/routes.ts), in light and dark, on desktop and Pixel 7: 88 tests. Any serious or critical violation fails the suite. The list is every page of the site.
- **Native first.** Lab controls are real range inputs, switches, radio groups, toggle buttons, buttons and text fields. Two lab controls are exceptions. Quantum Docs' inline numbers are `role="slider"` spans with their own pointer and key handlers; an answer is named as one ("Answer: lcp"), and its panel offers the same question through native controls. Flicker Field's Pearson map is pointer only and hidden from assistive technology; the F and k sliders beside it set the same values. The palette is a native `<dialog>` combobox. The home page's tabs follow the ARIA keyboard pattern, and a test checks it.
- **Pointer only.** The project pages' hero plate (`role="img"`) answers pointer moves and taps, and on the Mk.02 page a tap sets the tempo; it has no keyboard equivalent. A lab's stage is pointer only too, but for Bone Script's, whose weight and feet are buttons that take the arrow keys and say where they are, and One Cut's, whose corners are such buttons too. Caustic Lens has a slider for each way you can drag it, and buttons stand in for it where the lab needs one. They are **Burst** in Holo Cascade's Stir mode, **Nudge one** in Glyph Suite's Marbles, **Wipe** in the Relay, **Cut a hole** and, in Chemistry, **Grow it again** in Flicker Field and **Concurrent edits on both sides** in Sense Grid. Glyph Suite's Drum mode has a **Strike** key for each letter, and two sliders in Sense Grid's Every order reach each of its dots. Holo Cascade's word and time answer to the keyboard; dragging its ink does not. In Sonic Orbit a mouse or pen tilts the ring, and touch does not.
- **Screen readers.** Canvases are `aria-hidden`, each with a written description beside it. Caustic Lens announces when it shapes a glass or carves a solid, and when either is ready. One Cut announces the outline it is folding, that one cut frees it, or that no folds were found. Flicker Field announces when a word is planted, cut, taught and grown, and how far off the drawing it then is. Holo Cascade announces when it plans a word and when the ink writes it. Its Life announces how far back it got, and when a garden is proven. Bone Script's machine announces how far off the word it writes, and Glyph Suite's Marbles how many marbles make the word and how many a nudge will cost it. The Relay announces what its reader made of the word. Sonic Orbit announces when a word's sound is ready and, once it has played, how far off the drawing it was heard. Glyph Suite announces when a word is ready to strike or in tune, how far off it is if it is not, and which letter rings. Quantum Docs announces whether an answer was reached, was not found or is impossible. Sense Grid announces "Replicas converged." or how many cells differ through a polite live region, and what Every order found. The schedule itself is a list.
- **Motion.** Under `prefers-reduced-motion`, animated time stops in every surface ([Surface](#surface)). The project pages' hero plate and Glyph Suite's particles settle and then sleep, page transitions are skipped, and CSS animations and transitions end at once. The smoke and accessibility tests run that way.
- **Motion in the labs.** Under reduced motion the labs move only briefly or in answer to you. Flicker Field shows its cells only when they have grown or healed, and once for every 40 lessons, and its chemistry runs in bounded bursts (one on opening, then after a stroke or a change); Caustic Lens hangs its pane at the right height without lifting it there and turns its table in one jump, One Cut goes from act to act each time you press its button, and Holo Cascade shows the finished word and stays still until you play, scrub or stir it. A struck drum shows one still pattern, and it still sounds; a letter that is bent changes once, when it is done. Sonic Orbit's ring no longer turns but still pulses with the music while the score plays; a word stands still, and only what is heard lights up. Sense Grid's messages and arrival flashes show while traffic is in flight or the replicas differ, and its tree of states opens without moving.
- **Contrast.** Every text token passes WCAG AA on `--bg` and `--bg-raised` in both themes ([`design-system.md`](docs/design-system.md)). The colophon computes these ratios from the live tokens. A unit test pins two of them (`--fg` on `--bg` in each theme) and checks that the light accent clears 4.5:1 on white. Ratios are against `--bg`; text needs 4.5:1, and controls need 3:1 (WCAG 1.4.11):

| Token            | Light / dark           | Contrast, light / dark   |
| ---------------- | ---------------------- | ------------------------ |
| `--fg`           | `#0b0b0c`<br>`#f3f3f4` | 19.7 / 17.7              |
| `--fg-2`         | `#4b4c52`<br>`#a6a7ad` | 8.6 / 8.2                |
| `--fg-3`         | `#6e6f76`<br>`#86878e` | 5.0 / 5.5                |
| `--accent`       | `#2450e6`<br>`#7b96ff` | 6.2 / 7.2                |
| `--line-control` | `#8b8c93`<br>`#6a6b72` | 3.3 / 3.7, controls only |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Design decisions

_Five recorded decisions shape all of this, each with its reason, its cost and the check that holds it._

- **The client ships no npm runtime dependencies, and fonts are self-hosted ([ADR 0001](docs/adr/0001-no-runtime-dependencies.md)).** _Why:_ bundle size, supply-chain exposure and upgrade churn all grow with each runtime dependency. _Cost:_ every engine is written and tested here. The client takes only the Svelte and SvelteKit runtimes (with their dependencies `devalue` and `esm-env`), Vite's module-preload helper and the fonts from `node_modules`. _Held by:_ the dependency count that the colophon reads from `package.json`.
- **Every live canvas goes through `createSurface`, and Glyph Suite's particle worker mirrors it ([ADR 0002](docs/adr/0002-one-canvas-lifecycle.md)).** _Why:_ sizing, sleeping and reduced motion are fixed once for every scene. _Cost:_ simulations pause while scrolled away. _Held by:_ inspection of the `createSurface` callers.
- **`registry.ts` maps each slug to a dynamic `import()` ([ADR 0003](docs/adr/0003-code-split-labs.md)).** _Why:_ opening one lab downloads one engine, not all nine. _Cost:_ a link to a lab waits for its chunk, and pointing at the link already fetches it. _Held by:_ three tests in [`performance.test.ts`](tests/performance.test.ts).
- **Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks ([ADR 0004](docs/adr/0004-state-based-crdt.md)).** _Why:_ convergence needs no delivery guarantees. _Cost:_ anti-entropy resends the full state. _Held by:_ two groups of unit tests in [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts), the search in [`check.test.ts`](src/lib/engine/crdt/check.test.ts) and a browser test in [`labs.test.ts`](tests/labs.test.ts).
- **Vitest sits beside pure modules, and Playwright runs against the production build ([ADR 0005](docs/adr/0005-tests-beside-code.md)).** _Why:_ invariants fail in seconds, and pages are tested as visitors meet them. _Held by:_ inspection of the 27 unit-test files, each beside its module.

<details>
<summary><b>Which test or inspection checks each decision</b></summary>

<br>

The requirement diagram ties each decision to the test or inspection that checks it, and gives each test a short name:

```mermaid
%%{init: {"themeVariables": {"mainBkg": "#8b8c9326", "nodeBorder": "#8b8c93", "relationColor": "#8b8c93", "relationLabelBackground": "#5b5c63", "relationLabelColor": "#ffffff", "lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
requirementDiagram
  accTitle: Architecture decisions and what checks them
  accDescr: ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count. ADR 0002, one canvas lifecycle, by inspection of the createSurface callers. ADR 0003, code splitting, is verified by three performance tests. ADR 0004, convergence, by the semilattice and adversarial-network unit tests and the partition browser test. ADR 0005, tests beside the code, is satisfied by inspection of the 18 unit-test files, each beside its module.
  direction LR
  requirement no_deps {
    id: ADR_0001
    text: "The client ships no npm runtime dependencies"
    verifymethod: inspection
  }
  requirement one_lifecycle {
    id: ADR_0002
    text: "Every live canvas uses createSurface or its worker mirror"
    verifymethod: inspection
  }
  performanceRequirement code_split {
    id: ADR_0003
    text: "Home page ships no lab engine; each lab loads its own"
    verifymethod: test
  }
  functionalRequirement crdt {
    id: ADR_0004
    text: "Replicas converge under loss, duplication and reordering"
    verifymethod: test
  }
  requirement tests_beside {
    id: ADR_0005
    text: "Unit tests sit beside the code they test"
    verifymethod: inspection
  }
  element colophon {
    type: "dependency count read from package.json"
    docref: "src/routes/colophon/+page.server.ts"
  }
  element surface_users {
    type: "sixteen scenes, Glyph Suite's fallback and its worker"
    docref: "src/lib/engine/surface.ts"
  }
  element home_budget {
    type: "browser: no engine marker on the home page"
    docref: "tests/performance.test.ts"
  }
  element lazy_engine {
    type: "browser: engine loads with its lab"
    docref: "tests/performance.test.ts"
  }
  element steady_height {
    type: "browser: lab pages keep their prerendered height"
    docref: "tests/performance.test.ts"
  }
  element lossy {
    type: "unit: replicas over an adversarial network"
    docref: "src/lib/engine/crdt/crdt.test.ts"
  }
  element partition {
    type: "browser: partition, then heal"
    docref: "tests/labs.test.ts"
  }
  element semilattice {
    type: "unit: LWW map is a join-semilattice"
    docref: "src/lib/engine/crdt/crdt.test.ts"
  }
  element test_files {
    type: "27 unit-test files, each beside its module"
    docref: "src/lib"
  }
  colophon - satisfies -> no_deps
  surface_users - satisfies -> one_lifecycle
  home_budget - verifies -> code_split
  lazy_engine - verifies -> code_split
  steady_height - verifies -> code_split
  lossy - verifies -> crdt
  partition - verifies -> crdt
  semilattice - verifies -> crdt
  test_files - satisfies -> tests_beside
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/adr-tests-dark.svg">
  <img src="docs/media/diagrams/adr-tests-light.svg" width="100%" alt="Requirement diagram: ADR 0001 is satisfied by the colophon's dependency count, ADR 0002 and ADR 0005 by inspection; ADR 0003 is verified by three performance tests, and ADR 0004 by two unit-test groups and a browser test.">
</picture>

</details>

In full, the tests are:

- [`performance.test.ts`](tests/performance.test.ts): "the home page ships no lab engine, and stays inside its script budget", "a lab's engine arrives only when the lab is opened" and "lab pages keep the height they were prerendered with"
- [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts): the groups "LWW map is a join-semilattice" and "replicas over an adversarial network"
- [`labs.test.ts`](tests/labs.test.ts): "sense grid replicas diverge under partition and converge when healed"

</details>

The design system follows the same economy: one neutral ramp, one accent, one sans (Inter), one mono (IBM Plex Mono) and one 12-column grid. Components take most of their colours, durations and spacing from tokens by name; their styles still hold literal pixel sizes (borders, offsets and radii such as a 2&nbsp;px corner), a few colours and some fixed durations. GPU scenes read the same tokens through `readTokens` ([`design-system.md`](docs/design-system.md)).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Lineage

_The engines are new code for published ideas: each work, in the order it appeared, with what the code takes from it._

| Work                                                                        | What this project takes from it                                                                                                                                                                           |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1876** · Loschmidt, against Boltzmann[^loschmidt]                         | the question that Marbles answers ([Glyph Suite](#glyph-suite))                                                                                                                                           |
| **1891** · Hilbert, space-filling curve[^hilbert]                           | pairing old and new particles by curve rank ([Glyph Suite](#glyph-suite))                                                                                                                                 |
| **1904** · Michell, the limits of economy[^michell]                         | a frame that no other can beat, and a bound that proves it ([Bone Script](#bone-script))                                                                                                                  |
| **1908** · Hadamard, how a pitch depends on the outline[^hadamard]          | the slope that bends a letter into a chord ([Glyph Suite](#glyph-suite))                                                                                                                                  |
| **1946** · Gabor, a sound in time and pitch at once[^gabor]                 | the picture that a word is drawn in, and its bell ([Sonic Orbit](#sonic-orbit))                                                                                                                           |
| **1950** · Lanczos, eigenvalues by iteration[^lanczos]                      | finding the lowest modes of a letter, run on the inverse ([Glyph Suite](#glyph-suite))                                                                                                                    |
| **1957** · Abrikosov, whirls in superconductors[^abrikosov]                 | why holes stand on a lattice, and what they cost ([Sonic Orbit](#sonic-orbit))                                                                                                                            |
| **1957** · Bellman, dynamic programming[^bellman]                           | reading a row of signs when nobody says where one ends ([Relay](#relay))                                                                                                                                  |
| **1960** · Kwan, the postman's round[^kwan]                                 | writing a letter in one go, with little of it twice ([Bone Script](#bone-script))                                                                                                                         |
| **1962** · Kahn, topological sort[^kahn]                                    | recomputing only the affected cells, in order ([Quantum Docs](#quantum-docs))                                                                                                                             |
| **1964** · Kleiner, Roth & Autler, triangles beat squares[^kleiner]         | the 37.1% that a full sheet cannot get under ([Sonic Orbit](#sonic-orbit))                                                                                                                                |
| **1966** · Kac, the shape of a drum[^kac]                                   | the question the Twins answer ([Glyph Suite](#glyph-suite))                                                                                                                                               |
| **1966** · Moore, interval analysis[^interval]                              | bounds that hold for every choice of inputs, so an answer can be proven out of reach ([Quantum Docs](#quantum-docs))                                                                                      |
| **1969** · Cuthill & McKee, bandwidth reduction[^cuthill]                   | numbering a letter's grid points from one end to the other ([Glyph Suite](#glyph-suite))                                                                                                                  |
| **1972** · Tarjan, strongly connected components[^tarjan]                   | reporting the cells in a cycle ([Quantum Docs](#quantum-docs))                                                                                                                                            |
| **1973** · Pratt, top-down operator precedence[^pratt]                      | the formula parser and its binding powers ([Quantum Docs](#quantum-docs))                                                                                                                                 |
| **1973** · Chowning, FM synthesis[^chowning]                                | the bell voice, two-operator FM; the code does not cite it ([Sonic Orbit](#sonic-orbit))                                                                                                                  |
| **1976** · Linnainmaa, reverse accumulation[^ad]                            | every slope of an answer from one sweep back through its formulas ([Quantum Docs](#quantum-docs))                                                                                                         |
| **1979** · Rissanen & Langdon, arithmetic coding[^rissanen]                 | a bit that costs as much as it was surprising ([Pieces](#pieces))                                                                                                                                         |
| **1979** · Otsu, where to cut a grey picture[^otsu]                         | how every engine in the relay looks at what it gets ([Relay](#relay))                                                                                                                                     |
| **1983** · Gray & Scott, autocatalysis[^grayscott]                          | the autocatalytic reaction terms; the diffusion form is Pearson's ([Flicker Field](#flicker-field))                                                                                                       |
| **1983** · Kirkpatrick, Gelatt & Vecchi, simulated annealing[^annealing]    | moving letters until three words agree, and taking a loss now and then on the way ([Caustic Lens](#caustic-lens))                                                                                         |
| **1984** · Griffin & Lim, sound from its spectrogram[^griffin]              | the problem, solved here in another way ([Sonic Orbit](#sonic-orbit))                                                                                                                                     |
| **1984** · Zhang & Suen, thinning[^zhang]                                   | the line down the middle of every strut ([Bone Script](#bone-script))                                                                                                                                     |
| **1985** · Bobrow, Dubowsky & Gibson, the fastest way along a path[^bobrow] | how much of its turn the crank gives to each stroke ([Bone Script](#bone-script))                                                                                                                         |
| **1989** · Liu & Nocedal, L-BFGS[^lbfgs]                                    | the way down for 24,576 samples at once ([Sonic Orbit](#sonic-orbit))                                                                                                                                     |
| **1989** · Bendsøe, material as a density[^bendsoe]                         | growing a shape cell by cell, with half a cell made a bad bargain ([Bone Script](#bone-script))                                                                                                           |
| **1991** · Brenier, polar factorisation[^brenier]                           | the one map of light that never folds, as the gradient of a convex function ([Caustic Lens](#caustic-lens))                                                                                               |
| **1992** · Spall, SPSA[^spall]                                              | the gradient-free search the adjoint is measured against ([Holo Cascade](#holo-cascade))                                                                                                                  |
| **1992** · Gordon, Webb & Wolpert, isospectral drums[^gordon]               | the two shapes behind the Twins ([Glyph Suite](#glyph-suite))                                                                                                                                             |
| **1993** · Pearson, complex patterns[^pearson]                              | the (F, k) plane the presets sit in, and the lab's Pearson map ([Flicker Field](#flicker-field))                                                                                                          |
| **1993** · Levesque & Verlet, motion that can be undone[^verlet]            | a step in whole numbers that loses nothing ([Glyph Suite](#glyph-suite))                                                                                                                                  |
| **1995** · Taubin, fair surfaces[^taubin]                                   | smoothing that does not waste thin posts away ([Caustic Lens](#caustic-lens))                                                                                                                             |
| **1995** · Aichholzer et al., the straight skeleton[^aichholzer]            | the lines along which two edges of a letter meet when folded ([One Cut](#one-cut))                                                                                                                        |
| **1996** · Bern & Hayes, how hard flat folding is[^bernhayes]               | why the order of the layers may take a solver ([One Cut](#one-cut))                                                                                                                                       |
| **1996** · Marques-Silva & Sakallah, learning from dead ends[^grasp]        | the solver that looks for a word's past ([Flicker Field](#flicker-field)) and for the order of layers ([One Cut](#one-cut))                                                                               |
| **1998** · Demaine, Demaine & Lubiw, fold and cut[^demaine]                 | the proof that one cut is always enough, and the plumb lines that make a sheet lie flat; the corridors, the reading of the layers and the letters are this project's ([One Cut](#one-cut))                |
| **1998** · Bern, Demaine, Eppstein & Hayes, folding by disks[^bern]         | the second way for an outline, which always ends ([One Cut](#one-cut))                                                                                                                                    |
| **1998** · Gibson, surface nets[^nets]                                      | a surface whose points never leave the cell they were born in ([Caustic Lens](#caustic-lens))                                                                                                             |
| **1999** · Stam, Stable Fluids[^stam]                                       | the unconditionally stable fluid solver ([Holo Cascade](#holo-cascade))                                                                                                                                   |
| **1999** · Yu, Manolios & Lamport, TLC[^tlc]                                | states met once, nearest first, so that a counterexample is short ([Sense Grid](#sense-grid))                                                                                                             |
| **2001** · Moskewicz et al., Chaff[^chaff]                                  | asking first about what has just made trouble ([Flicker Field](#flicker-field))                                                                                                                           |
| **2001** · Fedkiw, Stam & Jensen, vorticity confinement[^fedkiw]            | the force that restores small swirls ([Holo Cascade](#holo-cascade))                                                                                                                                      |
| **2001** · Osher & Santosa, shaping drums by level sets[^osher]             | an outline that moves as the zero line of a field ([Glyph Suite](#glyph-suite))                                                                                                                           |
| **2002** · Gibou et al., irregular domains[^gibou]                          | a symmetric Laplacian that knows where an outline cuts a cell ([Glyph Suite](#glyph-suite))                                                                                                               |
| **2002** · Musuvathi et al., CMC[^cmc]                                      | checking the code that runs, and no model of it ([Sense Grid](#sense-grid))                                                                                                                               |
| **2003** · Bjorklund, even timing[^bjorklund]                               | the necklaces the closed-form rhythm reproduces ([Sonic Orbit](#sonic-orbit))                                                                                                                             |
| **2004** · McNamara et al., the adjoint method[^mcnamara]                   | finding a fluid's control forces with one reverse run; the GPU passes are this project's ([Holo Cascade](#holo-cascade))                                                                                  |
| **2005** · Mahoney, mixing context models[^mahoney]                         | learning, bit by bit, which counter to believe ([Pieces](#pieces))                                                                                                                                        |
| **2005** · Toussaint, Euclidean rhythms[^toussaint]                         | the four voices' patterns ([Sonic Orbit](#sonic-orbit))                                                                                                                                                   |
| **2007** · Sorkine & Alexa, as rigid as possible[^sorkine]                  | paper that turns in stiff pieces and gives a little between them ([One Cut](#one-cut))                                                                                                                    |
| **2009** · Mitra & Pauly, Shadow Art[^shadowart]                            | several pictures in one solid's shadows, and bending them until they agree; moving letters, one connected piece and the proof of what cannot be are this project's ([Caustic Lens](#caustic-lens))        |
| **2009** · Audemard & Simon, which lessons to keep[^glucose]                | when the solver starts again, and what it forgets ([Flicker Field](#flicker-field))                                                                                                                       |
| **2010** · Donzé & Maler, robust satisfaction[^robust]                      | the margin that turns a test into a number, so that words can be asked for ([Quantum Docs](#quantum-docs))                                                                                                |
| **2011** · Shapiro et al., CRDTs[^shapiro]                                  | the LWW-Map as a join-semilattice ([Sense Grid](#sense-grid))                                                                                                                                             |
| **2011** · Wang, Lazarov & Sigmund, projection[^wang]                       | the sharpening that leaves no strut too thin to cut ([Bone Script](#bone-script))                                                                                                                         |
| **2013** · Wilson, _A Tale of Two Clocks_[^wilson]                          | look-ahead scheduling on the audio clock ([Sonic Orbit](#sonic-orbit))                                                                                                                                    |
| **2013–2016** · Sims, reaction–diffusion tutorial[^sims]                    | the diffusion rates, time step, stencil, F and k ranges, and the Mitosis and Coral values; the code does not cite it ([Flicker Field](#flicker-field))                                                    |
| **2014** · Kulkarni et al., hybrid logical clocks[^kulkarni]                | wall time plus a counter, so stamps stay causal under clock skew ([Sense Grid](#sense-grid))                                                                                                              |
| **2014** · Amir, Aage & Lazarov, multigrid for growing shapes[^amir]        | solving a plate of thin struts in a few rounds, on any grid ([Bone Script](#bone-script))                                                                                                                 |
| **2014** · Schwartzburg et al., caustic design[^schwartzburg]               | the idea of shaping a pane by optimal transport; the solver here is another ([Caustic Lens](#caustic-lens))                                                                                               |
| **2015** · Flandrin, zeros of a spectrogram[^flandrin]                      | counting the holes, and knowing that there is nothing else ([Sonic Orbit](#sonic-orbit))                                                                                                                  |
| **2015** · Kingma & Ba, Adam[^adam]                                         | how far to move each number of the rule after a lesson ([Flicker Field](#flicker-field))                                                                                                                  |
| **2020** · Mordvintsev et al., growing cells[^nca]                          | a rule for cells that grows a picture, taught through its own steps, with a pool and with cuts; the passes, the derivative and genes for each letter are this project's ([Flicker Field](#flicker-field)) |
| **2020** · Ottosson, OKLab[^ottosson]                                       | the engines' colour ramps and dye hues ([Surface](#surface), [Holo Cascade](#holo-cascade))                                                                                                               |
| **2020** · Jacobs & Léger, back-and-forth method[^bfm]                      | solving the transport on the grid, fast enough to do while you type ([Caustic Lens](#caustic-lens))                                                                                                       |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Codebase

_The whole site is about 44,000 lines of code in 289 files, and its engines are 26,355 of them._

Counted with cloc 2.12 over git-tracked files; the engine folder is 161 files, or 30,093 non-blank lines with comments. Tests are separated by file name (`*.test.ts`); the unit tests are the `src/**/*.test.ts` files.

| Scope                                   | Files | Code lines |
| --------------------------------------- | ----: | ---------: |
| `src/` without tests                    |   289 |     44,076 |
| ↳ Svelte                                |    63 |     15,177 |
| ↳ TypeScript                            |   210 |     27,980 |
| ↳ CSS                                   |     3 |        628 |
| ↳ JSON, HTML                            |    13 |        291 |
| `src/lib/engine` (all TypeScript)       |   161 |     26,355 |
| Unit tests                              |    38 |      6,182 |
| Browser tests and route list (`tests/`) |    25 |      3,037 |

On top of the code, cloc counts 3,952 blank and 4,523 comment lines in `src/` without tests (1,824 and 3,738 of them in the engine folder). The per-language blank and comment counts are in [`evidence.md`](docs/evidence.md#codebase).

The engine's share by module is in the [Deep dives](#-deep-dives) table. The annotated tree says what lives where.

<details>
<summary><b>The annotated folder tree</b></summary>

<br>

```text
src/
├── routes/                 22 pages, the journal's hidden while it is empty
│                           robots.txt · sitemap.xml · rss.xml · search.json
│   ├── labs/[slug]/        lab page: load the lab with the page
│   ├── labs/relay/         one word through six engines
│   ├── labs/pieces/        posters that hold a cause
│   ├── contact/            server form action (not prerendered)
│   └── colophon/           counts engine lines, shaders and tests at build
├── lib/
│   ├── engine/             every engine; unit tests beside the files they test
│   │   ├── surface.ts      canvas lifecycle
│   │   ├── color.ts        colour
│   │   ├── random.ts       seeded random
│   │   ├── gl/             context probe and recovery, programs, passes
│   │   ├── optics/         a glass and its light          → Caustic Lens
│   │   ├── shadow/         a solid and its shadows        → Caustic Lens
│   │   ├── fold/               folds, layers, a knife, the way there → One Cut
│   │   ├── ground/             planes, outlines, logic for several engines
│   │   ├── bone/           plates, growth, struts, a floor → Bone Script
│   │   ├── writer/         strokes, cams, a machine       → Bone Script
│   │   ├── fluid/          Stable Fluids and an adjoint   → Holo Cascade
│   │   ├── tissue/         cells, their rule, its lessons → Flicker Field
│   │   ├── life/           a rule, a solver, checked proofs → Flicker Field
│   │   ├── reaction/       Gray–Scott                     → Flicker Field
│   │   ├── audio/          found sounds, synth, theory    → Sonic Orbit
│   │   ├── glyph/          drums, particles, workers      → Glyph Suite
│   │   ├── gas/            marbles, forwards and back     → Glyph Suite
│   │   ├── relay/          six engines in a row, a reader → Relay
│   │   ├── works/pieces/   a coder, a digest, a seal      → Pieces
│   │   ├── commission/     causes as files, their plays   → Pieces
│   │   ├── crdt/           HLC, LWW-Map, network, replica, every order → Sense Grid
│   │   └── calc/           parser, sheet, tape, interval… → Quantum Docs
│   ├── components/labs/    controls/ (Instrument frame; Range, Toggle, WordField…),
│   │                       registry, experiments, card glyph, the shared word
│   ├── components/layout/  header, footer, palette, grid overlay, performance HUD
│   ├── components/home/    home lattice (SignalField), engineering record
│   ├── components/ui/      plates, page header, theme switch
│   ├── components/journal/ the journal index
│   ├── config/site.ts      site name, address, author and contact email
│   ├── state/              UI state (palette, grid, HUD, theme), performance vitals
│   ├── actions/            keyboard-scrollable code blocks
│   ├── server/content.ts   journal loader: front matter, reading time
│   ├── styles/             tokens, base styles, article typography
│   └── utils/              search, SEO, formatting, clipboard, platform
├── config/                 navigation and the palette's page list
├── modules/                work and labs, in display order
└── content/                the three projects and the lab links (JSON)
docs/
├── engines.md              the techniques, with citations
├── design-system.md        tokens, type, colour, grid, motion
├── evidence.md             every figure written in digits, with its evidence
├── adr/                    five architecture decision records
├── tools/                  a proof for every engine that finds a cause: relay-, pieces-,
│                           lens-, shadow-, fold-, bone-, machine-, inverse-, cell-,
│                           life-, song-, drum-, marbles- and order-proof.mjs;
│                           teach-alphabet.mjs, which taught the cells' rule;
│                           fold-compare.mjs, two ways to order the layers;
│                           measure-bundle.mjs (bytes), layout-shift.mjs (lab
│                           page height), default-score.mjs, diagrams.mjs
├── audit.md, vision.md,    the historical planning documents, older than
│   overhaul-roadmap.md     this build
└── media/                  README art; tools/svgs.py draws the banner,
                            metric cards and dividers
tests/                      Playwright: a11y, smoke, interactions, labs, word,
                            relay, pieces, lens, shadow, fold, bone, machine, writing, cells,
                            life, sonic, drum, marbles, orders, document,
                            performance, seo, contact
```

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Development

_To extend it, follow one of three short paths: a lab, a journal entry or a project, each with the tests that cover it._

<details>
<summary><b>Add a lab</b></summary>

<br>

The flowchart shows six steps, each with the files it involves; the last one makes the browser tests cover the new page:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: Adding a lab in six steps
  accDescr: Write the engine and its tests under src/lib/engine, drive the canvas through createSurface, catalogue the lab in modules/labs/index.ts with its JSON content, write the component, register its chunk in registry.ts, and add it to tests/routes.ts and labs.test.ts.
  subgraph code["Write it"]
    direction LR
    e["1 · Engine<br/>src/lib/engine/name/<br/>pure parts + tests"]:::accent --> s["2 · Drive the canvas<br/>createSurface<br/>surface.ts"]:::accent --> m["3 · Catalogue<br/>modules/labs/index.ts<br/>content/experiments/slug.json"]:::accent
  end
  subgraph ship["Wire it and prove it"]
    direction LR
    c["4 · Component<br/>labs/experiments/Name.svelte<br/>Instrument · Range · Toggle"]:::accent --> r["5 · Register<br/>labs/registry.ts<br/>its own chunk"]:::accent --> t["6 · Prove it<br/>tests/routes.ts<br/>labs.test.ts"]:::accent
  end
  code --> ship
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  style code fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style ship fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

</details>

<details>
<summary><b>Add a journal entry</b></summary>

<br>

Create `src/posts/<slug>.md` (or an `.mdx` file in `src/content/articles/`) with the front matter shown in [Data model and formats](#-data-model-and-formats). Reading time is counted from the text, and `draft: true` keeps an entry out of every list. With the first entry, add the journal back to [`navigation.config.ts`](src/config/navigation.config.ts), where a comment shows the line.

</details>

<details>
<summary><b>Add a project</b></summary>

<br>

Create `src/content/projects/<slug>.json` with the fields shown in [Data model and formats](#-data-model-and-formats), and list it in [`work/index.ts`](src/modules/work/index.ts). Give it a drawing in `plateForProject` ([`Plate.svelte`](src/lib/components/ui/Plate.svelte)). Then add the route to [`routes.ts`](tests/routes.ts), so that the smoke and accessibility tests cover it.

</details>

**From commit to visitor.** A push to `main` or a pull request runs CI. Once an adapter is configured, the host serves the prerendered pages and the two server routes, `/blog` and the `/contact` form action.

> [!NOTE]
> No deployment target is configured. `npm run build` reports that `adapter-auto` "Could not detect a supported production environment" and builds anyway. To deploy, install the adapter for your host and set it in [`svelte.config.ts`](svelte.config.ts).

**Conventions.** Run `npm run format` before committing. Engines stay framework-free, and [`architecture.test.ts`](src/architecture.test.ts) fails if one uses another that it has not been promised, if two need each other, or if a page loads one before a visitor asks for it. Unit tests sit beside the files they test. A new page goes into [`routes.ts`](tests/routes.ts).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ History

_It grew from a first commit with 15 page routes to six lab engines on a shared core, in 285 commits up to [`ac42e1f`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/ac42e1f534c76ab4eb1463190013c71f5795e989) (2026-12-21)._

Most commit messages are a dash, so the timeline shows the day each key file first appeared:

```mermaid
%%{init: {"themeVariables": {"fontSize": "17px", "cScale0": "#2450e6", "cScale1": "#832acd", "cScale2": "#00589f", "cScale3": "#b0008e", "cScale4": "#2450e6", "cScale5": "#832acd", "cScale6": "#00589f", "cScale7": "#b0008e", "cScaleLabel0": "#ffffff", "cScaleLabel1": "#ffffff", "cScaleLabel2": "#ffffff", "cScaleLabel3": "#ffffff", "cScaleLabel4": "#ffffff", "cScaleLabel5": "#ffffff", "cScaleLabel6": "#ffffff", "cScale8": "#2450e6", "cScaleLabel7": "#ffffff", "cScaleLabel8": "#ffffff"}}}%%
timeline
  accTitle: Milestones from git history
  accDescr: 2025-11-22 first commit 75601bf with routes for work, labs and blog, and planning docs. 2025-12-12 svelte.config.ts, then 185 commits from 12 to 16 December. 2026-10-08 tokens.css (a TypeScript token set came with the first commit), the layout command palette (an earlier one came with the first commit), HUD, colophon and browser suite. 2026-12-16 CI workflow. 2026-12-18 the engine folder, Vitest, five ADRs and engines.md.
  title Milestones, from git log --diff-filter=A
  2025-11-22 : First commit · 75601bf
             : routes for work, labs, blog
             : planning docs
  2025-12-12 : svelte.config.ts
             : 12–16 Dec · 185 commits
  2026-10-08 : tokens.css
             : layout/ palette · HUD · colophon
             : browser suite
  2026-12-16 : CI workflow
  2026-12-18 : src/lib/engine · Vitest
             : five ADRs · engines.md
```

The table names the commit behind each milestone:

| Date       | Commit                                                                                                              | What changed                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 2025-11-22 | [`75601bf`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/75601bfa40ef407fb001009eb862f67172b34569) | First commit: routes for work, labs and blog, and planning docs   |
| 2025-12-12 | [`7085b8c`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/7085b8c9ee67083ef3b971e5ae9fe3d78df6fc48) | Moves the Svelte configuration to TypeScript                      |
| 2026-10-08 | [`92d72ce`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/92d72ce8b62cffe64b04fed819fbc3e4903c3ed2) | Adds `tokens.css`                                                 |
| 2026-10-08 | [`cbde675`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/cbde67504b3e004458729a382e39cec65694d11a) | Adds the palette in `layout/`                                     |
| 2026-10-08 | [`e39ad9d`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/e39ad9da807ba3315d7be089be505913e2524845) | Adds the browser suite                                            |
| 2026-10-08 | [`c454b03`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/c454b03794a4901bcd5ed6ce56df3e1544977241) | Adds the performance HUD                                          |
| 2026-10-08 | [`b353042`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/b353042bdba27942a3a811320f2dacb38806d953) | Adds the colophon                                                 |
| 2026-12-16 | [`4c37447`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/4c374471a177ec0d34b48f655596bf0a8146cee5) | Adds the CI workflow                                              |
| 2026-12-18 | [`9b5c6f7`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/9b5c6f7e7775ca85e3f3ee472d26112a69fe15d5) | Adds the engine folder, starting with `surface.ts` and `color.ts` |
| 2026-12-18 | [`bd01b92`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/bd01b920ff975c93ee3de3833881d375bdc838f1) | Adds the Vitest unit tests                                        |
| 2026-12-18 | [`07f4d21`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/07f4d21e0c0f0e86984184e924e2763f289ed257) | Adds five ADRs and `engines.md`                                   |

The chart shows commits per month, from `git log --date=format:%Y-%m` at [`ac42e1f`](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/commit/ac42e1f534c76ab4eb1463190013c71f5795e989) (2026-12-21):

```mermaid
---
config:
  xyChart:
    width: 760
    height: 360
  themeVariables:
    xyChart:
      plotColorPalette: "#2450e6"
      backgroundColor: "transparent"
---
xychart-beta
  accTitle: Commits per month, Nov 2025 to Dec 2026
  accDescr: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in July, none in August or September, 19 in October, none in November and 16 in December 2026; 285 in all at ac42e1f.
  title "Commits per month, Nov 2025 – Dec 2026"
  x-axis ["Nov 25", "Dec 25", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov 26", "Dec 26"]
  y-axis "commits" 0 --> 220
  line [28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16]
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

In figures: 28 in November 2025, 205 in December 2025, 17 in July 2026, 19 in October and 16 in December, and none in the other months.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/commits-dark.svg">
  <img src="docs/media/diagrams/commits-light.svg" width="100%" alt="Line chart of commits per month: 28 in November 2025, 205 in December 2025, none from January to June 2026, 17 in July, none in August or September, 19 in October, none in November and 16 in December 2026.">
</picture>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Roadmap

_What remains is a deployment, followed by the targets of the historical planning documents._

The planning documents are [`audit.md`](docs/audit.md), [`vision.md`](docs/vision.md) and [`overhaul-roadmap.md`](docs/overhaul-roadmap.md). They plan for a studio that never existed; the site is one person's work.

### Known limits

- **No address.** The site is not deployed, so `url.origin` in [`site.ts`](src/lib/config/site.ts) is empty. [Site settings](#site-settings) says what the site leaves out until it is set.
- **An empty journal.** The code behind `/blog` and the RSS feed is in place, but there is no entry. The page says so, and neither the menu nor the palette links to it.
- **No email of its own.** The contact form writes the email, and you send it from your own mail app.

### Next

- **A deployment.** Choose an adapter and host, and set `url.origin` to the address.
- **Measured Lighthouse scores.** [`audit.md`](docs/audit.md) targets ≥ 95 in every category. The suite enforces LCP and CLS, but no Lighthouse run is recorded.
- **Visual regression.** Screenshot diffs in Playwright ([`overhaul-roadmap.md`](docs/overhaul-roadmap.md)).
- **Internationalisation.** EN and KO at minimum ([`audit.md`](docs/audit.md)). The site is English only.
- **A mail service behind the contact form.** Today the server validates the message and returns a composed `mailto:`.
- **Privacy-friendly analytics.** The target comes from [`audit.md`](docs/audit.md).
- **Component documentation.** It would live in Storybook or Histoire ([`overhaul-roadmap.md`](docs/overhaul-roadmap.md)).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ FAQ and troubleshooting

_If something does not run as described, these five answers cover the usual causes._

<details>
<summary><b><code>npm run dev</code> fails while loading <code>svelte.config.ts</code></b></summary>

<br>

This Node version cannot strip types without a flag: see the Node requirement in [Quick start](#-quick-start).

</details>

<details>
<summary><b><code>npm run test:e2e</code> says the browser executable does not exist</b></summary>

<br>

Install it once: `npx playwright install chromium`. On Linux, add `--with-deps` to install the system libraries too.

</details>

<details>
<summary><b>A GPU lab shows a message instead of a picture</b></summary>

<br>

The browser lacks WebGL2, or, for Holo Cascade, Flicker Field and Glyph Suite's Drum mode, float render targets, and the lab names the missing one ([GL toolkit](#gl-toolkit)). Try a current Chrome, Edge, Firefox or Safari with hardware acceleration on.

</details>

<details>
<summary><b>Sonic Orbit or a drum is silent</b></summary>

<br>

Browsers start audio only after a user gesture. Press **Play generative score** or **Sing the word**, or strike a letter in Glyph Suite's Drum mode with its **Sound** switch on. The roll that opens Drum is silent on purpose.

</details>

<details>
<summary><b>Why are <code>/blog</code> and <code>/contact</code> not prerendered?</b></summary>

<br>

`/contact` has a server form action, so it validates with JavaScript disabled. `/blog` reads a query string for search and filtering. Every other page is prerendered.

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Glossary

_The terms this page uses, in one line each._

| Term                          | Meaning here                                                                                                                                                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ADR**                       | Architecture decision record: one decision, its context and its consequence, in `docs/adr`                                                                                                                                                                |
| **Adjoint**                   | One run through a solver from last step to first, giving the slope of one result with respect to every input at once                                                                                                                                      |
| **Advection**                 | Moving a quantity along the velocity field                                                                                                                                                                                                                |
| **Annealing**                 | Trying small changes by lot, and keeping even some that make things worse, fewer and fewer as time goes on ([Caustic Lens](#caustic-lens))                                                                                                                |
| **Anti-entropy**              | Replicas periodically resend full state to repair whatever the network lost                                                                                                                                                                               |
| **BPM**                       | Beats per minute; Sonic Orbit counts four sixteenth-note steps to a beat                                                                                                                                                                                  |
| **Cell**                      | One square of a grid that holds a few numbers and changes them by looking at its neighbours ([Flicker Field](#flicker-field))                                                                                                                             |
| **Caustic**                   | The bright figure that a curved surface makes of the light it bends                                                                                                                                                                                       |
| **Chunk**                     | A separately loaded JavaScript file; opening a lab loads, through `registry.ts`, its own chunk (two for Quantum Docs) and the chunks it shares with other labs; every worker starts from a file of its own, and Glyph Suite fetches Drum when you open it |
| **CLS**                       | Cumulative Layout Shift: how far visible content jumps while a page loads                                                                                                                                                                                 |
| **Colophon**                  | The site's page on how it is built: its stack, type, grid and engine statistics ([the colophon's source](src/routes/colophon/+page.svelte))                                                                                                               |
| **Corridor**                  | Of a sheet of paper: what lies between two walls of plumb lines, and folds as one strip ([One Cut](#one-cut))                                                                                                                                             |
| **CRDT**                      | Conflict-free replicated data type: replicas that merge without coordination                                                                                                                                                                              |
| **Delta**                     | The entries a write changed, sent in a `delta` message; a `state` message carries the whole map for anti-entropy                                                                                                                                          |
| **Digest**                    | A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests to show convergence                                                                                                                                                         |
| **Eigenmode**                 | A shape in which a skin can swing as a whole at one pitch; every other motion is a sum of these                                                                                                                                                           |
| **Engine**                    | The framework-free code under `src/lib/engine` that computes a lab (simulation, synthesis, merge or parsing); "engine source" means the whole folder, shared core included                                                                                |
| **Euclidean rhythm**          | _k_ onsets spread as evenly as possible over _n_ steps                                                                                                                                                                                                    |
| **Explicit Euler**            | Stepping a simulation forward by its current rate of change times the time step                                                                                                                                                                           |
| **FFT**                       | Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency bins                                                                                                                                                                   |
| **Floor**                     | Of a plate: the bone that any shape at all would need, proven without looking at shapes ([Bone Script](#bone-script))                                                                                                                                     |
| **FM synthesis**              | One oscillator modulating another's frequency                                                                                                                                                                                                             |
| **Hero plate**                | The live system at the top of each project page; it answers pointer moves and taps ([the plate's source](src/lib/components/ui/LivePlate.svelte))                                                                                                         |
| **Hilbert curve**             | A path through a grid whose consecutive cells are always neighbours, so cells close in order are close in space                                                                                                                                           |
| **HLC**                       | Hybrid logical clock: wall time plus a counter, ordered causally                                                                                                                                                                                          |
| **HUD**                       | Heads-up display: the performance overlay toggled with <kbd>P</kbd>                                                                                                                                                                                       |
| **INP**                       | Interaction to Next Paint: the delay between an input and the next frame                                                                                                                                                                                  |
| **Inertia (of a matrix)**     | How many positive and negative numbers its factors hold; the lab counts pitches with it, so that none is missed                                                                                                                                           |
| **Instancing**                | Drawing many copies of one shape in a single GPU call                                                                                                                                                                                                     |
| **Instrument**                | The frame eight of the nine labs share (Quantum Docs is a document): the stage, its corner readouts, the Parameters panel of controls and the Telemetry panel of readouts                                                                                 |
| **IR**                        | Impulse response: the recorded (here, generated) echo a convolver applies                                                                                                                                                                                 |
| **Isospectral**               | Having the same pitches, every one of them, in spite of a different shape                                                                                                                                                                                 |
| **Jacobi iteration**          | Repeatedly averaging neighbours to solve the pressure equation                                                                                                                                                                                            |
| **Join-semilattice**          | A set with a merge that is commutative, associative and idempotent, so any delivery order converges                                                                                                                                                       |
| **Journal entry**             | A Markdown post in `src/posts` or an MDX article under `src/content`, listed in the journal at `/blog`; there are none yet                                                                                                                                |
| **Interval arithmetic**       | Computing with ranges instead of numbers, so that one pass bounds every case                                                                                                                                                                              |
| **Kahn's algorithm**          | Topological sort by repeatedly taking nodes with no remaining inputs                                                                                                                                                                                      |
| **kB, KiB**                   | 1,000 bytes; 1,024 bytes                                                                                                                                                                                                                                  |
| **Kicker**                    | The short line set above a page's main heading                                                                                                                                                                                                            |
| **Lab**                       | One of the nine interactive pages under `/labs`; in the code and content files, an experiment                                                                                                                                                             |
| **Laplacian**                 | The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a cell and its neighbours                                                                                                                                           |
| **LCP**                       | Largest Contentful Paint: when the biggest element on screen finishes rendering                                                                                                                                                                           |
| **Look-ahead scheduling**     | A coarse timer that books events a short window ahead on a precise clock                                                                                                                                                                                  |
| **LWW-Map**                   | Last-writer-wins map: for each key, the entry with the greatest stamp wins                                                                                                                                                                                |
| **Multigrid**                 | Solving on coarser copies of a grid, where long bends are short, to speed up the fine one                                                                                                                                                                 |
| **Neural cellular automaton** | Cells that all follow one small network, found by teaching ([Flicker Field](#flicker-field))                                                                                                                                                              |
| **Necklace**                  | A rhythm read as a circle, so its rotations count as one pattern                                                                                                                                                                                          |
| **OffscreenCanvas**           | A canvas whose drawing context can live in a worker                                                                                                                                                                                                       |
| **OKLab**                     | A perceptual colour space, used here for mixing and hue rotation                                                                                                                                                                                          |
| **OKLCh**                     | OKLab in polar form (lightness, chroma, hue), used to rotate hues                                                                                                                                                                                         |
| **Pearson map**               | Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map ([Lineage](#-lineage)); dragging on it sets F and k together; pointer only                                                                                                      |
| **Phone**                     | Here, a viewport up to 48&nbsp;rem (768&nbsp;px) wide; the labs and the grid overlay switch to their phone settings there                                                                                                                                 |
| **Ping-pong**                 | Two textures that swap read and write roles each step                                                                                                                                                                                                     |
| **Plumb line**                | A fold that meets an edge at right angles and goes on from there until it leaves the sheet ([One Cut](#one-cut))                                                                                                                                          |
| **Phase retrieval**           | Finding a signal when only the size of its transform is known, not the phase ([Sonic Orbit](#sonic-orbit))                                                                                                                                                |
| **Pratt parser**              | Operator-precedence parsing driven by binding powers                                                                                                                                                                                                      |
| **Prerender**                 | Rendering a page to HTML at build time                                                                                                                                                                                                                    |
| **Schedule**                  | One order of writes, deletions and arrivals, with what each clock says as they happen ([Sense Grid](#sense-grid))                                                                                                                                         |
| **Scene**                     | The drawing code a surface drives; for a GPU lab, the engine object that owns the canvas through it, takes the component's input (params, or Sonic Orbit's pulses) and is destroyed when the page leaves                                                  |
| **Semi-Lagrangian**           | Advection by tracing backwards along the flow and sampling                                                                                                                                                                                                |
| **Shared core**               | What the lab engines build on: `core` (`surface.ts`, `color.ts`, `random.ts`) and, for GPU labs, `gl/`                                                                                                                                                    |
| **Skin**                      | One connected piece of a word, held still along its outline and free inside: a drum                                                                                                                                                                       |
| **Spectrogram**               | The picture of a sound: time across, pitch upwards, brighter where it is louder ([Sonic Orbit](#sonic-orbit))                                                                                                                                             |
| **Splat**                     | A Gaussian impulse of velocity and dye added where the pointer moves                                                                                                                                                                                      |
| **Straight skeleton**         | The lines that the corners of a shape draw when all its edges move inwards at one speed ([One Cut](#one-cut))                                                                                                                                             |
| **Stage**                     | A lab's canvas, the area you work with the pointer (stir, push, strike, paint or tilt) or watch                                                                                                                                                           |
| **Stamp**                     | The HLC value attached to each CRDT entry: wall time, counter and node                                                                                                                                                                                    |
| **Surface**                   | The canvas lifecycle from `createSurface`: sizing, sleeping and reduced motion for one canvas                                                                                                                                                             |
| **Swing**                     | Delaying every second step by $`\sigma`$ of a step, so pairs of steps shuffle ([Sonic Orbit](#sonic-orbit))                                                                                                                                               |
| **Tarjan's SCC**              | Finding strongly connected components (cycles) in one depth-first pass                                                                                                                                                                                    |
| **Texel**                     | One cell of a texture, the GPU's grid unit                                                                                                                                                                                                                |
| **TTFB**                      | Time to First Byte: how long the first byte of the page takes to arrive                                                                                                                                                                                   |
| **Topology optimisation**     | Finding where a part needs material at all, rather than how thick a given shape should be                                                                                                                                                                 |
| **Vorticity confinement**     | A force that restores small swirls lost to numerical diffusion                                                                                                                                                                                            |
| **WCAG**                      | Web Content Accessibility Guidelines; the tests check level AA of version 2.2                                                                                                                                                                             |
| **Web Vitals**                | The page-experience metrics LCP, CLS and INP, plus TTFB                                                                                                                                                                                                   |
| **Wordmark**                  | The site's name set as a graphic: Flicker Field's chemistry grows from MK.01, and Glyph Suite's particles draw Mk.01 by default                                                                                                                           |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ The Mk series

Three projects by [Hwan](https://github.com/667700996), each built in a different stack to show one kind of engineering end to end.

- **Mk.01** · [SvelteKit WebStudio](https://github.com/667700996/Mk.01-SvelteKit-WebStudio)<br>
  <sub>SvelteKit&nbsp;2 · Svelte&nbsp;5 · WebGL2</sub><br>
  A design-engineering portfolio whose every lab runs on an engine written from scratch.<br>◆&nbsp;**you&nbsp;are&nbsp;here**
- **Mk.02** · [React WebStudio](https://github.com/667700996/Mk.02-React-WebStudio)<br>
  <sub>Next.js&nbsp;15 · React&nbsp;19 · WebGPU&nbsp;/&nbsp;WebGL2</sub><br>
  A design-engineering portfolio with a GPU particle field, springs compiled to CSS and source code you can read as prose.
- **Mk.03** · [Rust SystemMonitor](https://github.com/667700996/Mk.03-Rust-SystemMonitor)<br>
  <sub>Rust&nbsp;2024 · ratatui</sub><br>
  A real-time system observatory for the terminal, with a memory.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Licence and credits

_Who may use this code, and whose work it builds on._

Released under the [MIT License](LICENSE), © 2025 [Hwan](https://github.com/667700996).

- **Built with.** SvelteKit, Svelte, Vite, mdsvex, TypeScript, Vitest, Playwright, axe-core, ESLint and Prettier.
- **Fonts.** [Inter](https://rsms.me/inter/) and [IBM Plex Mono](https://www.ibm.com/plex/), under the SIL Open Font License and self-hosted through Fontsource. The README art outlines their glyphs.
- **Contact.** [hwan@onnuripg.com](mailto:hwan@onnuripg.com)
- **README art.** The banner, metric cards and dividers are generated by [`svgs.py`](docs/media/tools/svgs.py). The folded diagram images are this README's Mermaid blocks rendered by [`diagrams.mjs`](docs/tools/diagrams.mjs); the bundle sankey is drawn from the measurement by [`flow.py`](docs/media/tools/flow.py). Screenshots and the recording come from the production build. [Demo](#-demo) says how the recording was made.

Each engine stands on published work, cited in [Deep dives](#-deep-dives), [Lineage](#-lineage) and [`engines.md`](docs/engines.md). The numbered references at the end of this page are those works.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

<div align="center">

<sub><b>MK.01</b> · Mk.01&nbsp;SvelteKit&nbsp;WebStudio<br>Mk&nbsp;series&nbsp;№&nbsp;1&nbsp;of&nbsp;3 · MIT</sub><br>
<sub><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></sub>

</div>

[^hilbert]: D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," _Mathematische Annalen_ 38, 1891. Named in [`hilbert.ts`](src/lib/engine/glyph/hilbert.ts) and [`engines.md`](docs/engines.md).

[^kahn]: A. B. Kahn, "Topological sorting of large networks," _Communications of the ACM_ 5(11), 1962. Named in [`sheet.ts`](src/lib/engine/calc/sheet.ts) and [`engines.md`](docs/engines.md).

[^tarjan]: R. Tarjan, "Depth-first search and linear graph algorithms," _SIAM Journal on Computing_ 1(2), 1972. Named in [`sheet.ts`](src/lib/engine/calc/sheet.ts) and [`engines.md`](docs/engines.md).

[^pratt]: V. R. Pratt, "Top Down Operator Precedence," _POPL_, 1973. Cited in [`parser.ts`](src/lib/engine/calc/parser.ts).

[^interval]: R. E. Moore, _Interval Analysis_, Prentice-Hall, 1966. Cited in [`interval.ts`](src/lib/engine/calc/interval.ts).

[^ad]: S. Linnainmaa, "Taylor expansion of the accumulated rounding error," _BIT Numerical Mathematics_ 16(2), 1976. Cited in [`tape.ts`](src/lib/engine/calc/tape.ts).

[^robust]: A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals," _FORMATS_, 2010. Cited in [`tape.ts`](src/lib/engine/calc/tape.ts).

[^grayscott]: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred tank reactor," _Chemical Engineering Science_ 38(1), 1983. Named in [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) and [`engines.md`](docs/engines.md).

[^pearson]: J. E. Pearson, "Complex Patterns in a Simple System," _Science_ 261, 1993. The presets are "points in Pearson's (F, k) map" ([`reaction/scene.ts`](src/lib/engine/reaction/scene.ts)).

[^sims]: K. Sims, "Reaction-Diffusion Tutorial," [karlsims.com](https://www.karlsims.com/rd.html), © 2013–2016. It gives D<sub>A</sub> = 1 and D<sub>B</sub> = 0.5 (the lab's D<sub>u</sub> and D<sub>v</sub>), with Δt = 1. It also gives the stencil of [Flicker Field](#flicker-field), a map over F 0.01 to 0.1 and k 0.045 to 0.07, and "mitosis" (0.0367, 0.0649) and "coral growth" (0.0545, 0.062). [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) uses the same values and does not cite it.

[^brenier]: Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions," _Communications on Pure and Applied Mathematics_ 44(4), 1991. Cited in [`transport.ts`](src/lib/engine/optics/transport.ts) and [`distance.ts`](src/lib/engine/glyph/distance.ts).

[^bfm]: M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth method," _Numerische Mathematik_ 146, 2020. Cited in [`transport.ts`](src/lib/engine/optics/transport.ts).

[^felzenszwalb]: P. F. Felzenszwalb and D. P. Huttenlocher, "Distance Transforms of Sampled Functions," _Theory of Computing_ 8, 2012. Cited in [`transport.ts`](src/lib/engine/optics/transport.ts).

[^schwartzburg]: Y. Schwartzburg, R. Testuz, A. Tagliasacchi and M. Pauly, "High-contrast Computational Caustic Design," _ACM Transactions on Graphics_ 33(4), 2014. Cited in [`lens.ts`](src/lib/engine/optics/lens.ts).

[^demaine]: E. D. Demaine, M. L. Demaine and A. Lubiw, "Folding and Cutting Paper," _Japan Conference on Discrete and Computational Geometry_, 1998. Cited in [`creases.ts`](src/lib/engine/fold/creases.ts).

[^aichholzer]: O. Aichholzer, F. Aurenhammer, D. Alberts and B. Gärtner, "A novel type of skeleton for polygons," _Journal of Universal Computer Science_ 1(12), 1995. Cited in [`skeleton.ts`](src/lib/engine/fold/skeleton.ts).

[^bernhayes]: M. Bern and B. Hayes, "The complexity of flat origami," _SODA_, 1996. Cited in [`layers.ts`](src/lib/engine/fold/layers.ts).

[^bern]: M. Bern, E. Demaine, D. Eppstein and B. Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," _Fun with Algorithms_, 1998. Cited in [`disks.ts`](src/lib/engine/fold/disks.ts) and [`molecules.ts`](src/lib/engine/fold/molecules.ts).

[^sorkine]: O. Sorkine and M. Alexa, "As-Rigid-As-Possible Surface Modeling," _Symposium on Geometry Processing_, 2007. Cited in [`motion.ts`](src/lib/engine/fold/motion.ts).

[^michell]: A. G. M. Michell, "The limits of economy of material in frame-structures," _Philosophical Magazine_ 8(47), 1904. Cited in [`prove.ts`](src/lib/engine/bone/prove.ts).

[^zhang]: T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns," _Communications of the ACM_ 27(3), 1984. Cited in [`struts.ts`](src/lib/engine/bone/struts.ts).

[^bendsoe]: M. P. Bendsøe, "Optimal shape design as a material distribution problem," _Structural Optimization_ 1, 1989. Cited in [`grow.ts`](src/lib/engine/bone/grow.ts).

[^wang]: F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust formulations in topology optimization," _Structural and Multidisciplinary Optimization_ 43, 2011. Cited in [`grow.ts`](src/lib/engine/bone/grow.ts).

[^amir]: O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology optimization," _Structural and Multidisciplinary Optimization_ 49, 2014. Cited in [`plate.ts`](src/lib/engine/bone/plate.ts).

[^nca]: A. Mordvintsev, E. Randazzo, E. Niklasson and M. Levin, "Growing Neural Cellular Automata," _Distill_, 2020, [doi:10.23915/distill.00023](https://distill.pub/2020/growing-ca). Cited in [`rule.ts`](src/lib/engine/tissue/rule.ts).

[^adam]: D. P. Kingma and J. Ba, "Adam: A Method for Stochastic Optimization," _ICLR_, 2015 ([arXiv:1412.6980](https://arxiv.org/abs/1412.6980)). Named in [`shaders.ts`](src/lib/engine/tissue/shaders.ts).

[^annealing]: S. Kirkpatrick, C. D. Gelatt and M. P. Vecchi, "Optimization by Simulated Annealing," _Science_ 220(4598), 1983. Cited in [`arrange.ts`](src/lib/engine/shadow/arrange.ts).

[^nets]: S. F. F. Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary Segmented Data," _MICCAI_, 1998, [doi:10.1007/BFb0056277](https://doi.org/10.1007/BFb0056277). Cited in [`skin.ts`](src/lib/engine/shadow/skin.ts).

[^taubin]: G. Taubin, "A Signal Processing Approach to Fair Surface Design," _SIGGRAPH_, 1995. Cited in [`skin.ts`](src/lib/engine/shadow/skin.ts).

[^shadowart]: N. J. Mitra and M. Pauly, "Shadow Art," _ACM Transactions on Graphics_ 28(5), 2009. Cited in [`carve.ts`](src/lib/engine/shadow/carve.ts).

[^loschmidt]: J. Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit Rücksicht auf die Schwerkraft," _Sitzungsberichte der Kaiserlichen Akademie der Wissenschaften, Wien_ 73, 1876.

[^verlet]: D. Levesque and L. Verlet, "Molecular dynamics and time reversibility," _Journal of Statistical Physics_ 72, 1993. Cited in [`gas.ts`](src/lib/engine/gas/gas.ts).

[^kwan]: M.-K. Kwan, "Graphic programming using odd or even points," _Acta Mathematica Sinica_ 10, 1960; in English in _Chinese Mathematics_ 1, 1962. Cited in [`strokes.ts`](src/lib/engine/writer/strokes.ts).

[^bobrow]: J. E. Bobrow, S. Dubowsky and J. S. Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," _The International Journal of Robotics Research_ 4(3), 1985. Cited in [`machine.ts`](src/lib/engine/writer/machine.ts).

[^grasp]: J. P. Marques-Silva and K. A. Sakallah, "GRASP: A New Search Algorithm for Satisfiability," _ICCAD_, 1996. Cited in [`logic.ts`](src/lib/engine/ground/logic.ts).

[^chaff]: M. W. Moskewicz, C. F. Madigan, Y. Zhao, L. Zhang and S. Malik, "Chaff: Engineering an Efficient SAT Solver," _DAC_, 2001. Cited in [`logic.ts`](src/lib/engine/ground/logic.ts).

[^glucose]: G. Audemard and L. Simon, "Predicting Learnt Clauses Quality in Modern SAT Solvers," _IJCAI_, 2009. Cited in [`logic.ts`](src/lib/engine/ground/logic.ts).

[^otsu]: N. Otsu, "A Threshold Selection Method from Gray-Level Histograms," _IEEE Transactions on Systems, Man, and Cybernetics_ 9(1), 1979. Cited in [`picture.ts`](src/lib/engine/relay/picture.ts).

[^rissanen]: J. Rissanen and G. G. Langdon, "[Arithmetic Coding](https://ieeexplore.ieee.org/document/5390830)," _IBM Journal of Research and Development_ 23(2), 149–162, 1979.

[^mahoney]: M. V. Mahoney, "[Adaptive Weighing of Context Models for Lossless Data Compression](https://cs.fit.edu/media/TechnicalReports/cs-2005-16.pdf)," Florida Institute of Technology, technical report CS-2005-16, 2005. Named in [`coder.ts`](src/lib/engine/works/pieces/coder.ts).

[^bellman]: R. Bellman, _Dynamic Programming_, Princeton University Press, 1957. Named in [`reader.ts`](src/lib/engine/relay/reader.ts).

[^stam]: J. Stam, "Stable Fluids," _SIGGRAPH_, 1999. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^fedkiw]: R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," _SIGGRAPH_, 2001. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^spall]: J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation Gradient Approximation," _IEEE Transactions on Automatic Control_ 37(3), 1992. Named in [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs).

[^mcnamara]: A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint Method," _ACM Transactions on Graphics_ 23(3), 2004. Cited in [`engines.md`](docs/engines.md).

[^bjorklund]: E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS ASD Tech Note, 2003. Named in [`theory.ts`](src/lib/engine/audio/theory.ts) and [`engines.md`](docs/engines.md).

[^toussaint]: G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," _BRIDGES_, 2005. Cited in [`theory.ts`](src/lib/engine/audio/theory.ts).

[^shapiro]: M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data Types," _SSS_, 2011. Cited in [`lww.ts`](src/lib/engine/crdt/lww.ts).

[^cmc]: M. Musuvathi, D. Y. W. Park, A. Chou, D. R. Engler and D. L. Dill, "CMC: A Pragmatic Approach to Model Checking Real Code," _OSDI_, 2002.

[^tlc]: Y. Yu, P. Manolios and L. Lamport, "Model Checking TLA+ Specifications," _CHARME_, 1999.

[^wilson]: C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks, 2013. Named in [`engine.ts`](src/lib/engine/audio/engine.ts) and [`engines.md`](docs/engines.md).

[^gabor]: D. Gabor, "Theory of Communication," _Journal of the Institution of Electrical Engineers_ 93(26), 1946. Named in [`picture.ts`](src/lib/engine/audio/picture.ts).

[^abrikosov]: A. A. Abrikosov, "On the Magnetic Properties of Superconductors of the Second Group," _Soviet Physics JETP_ 5(6), 1957. Named in [`picture.ts`](src/lib/engine/audio/picture.ts).

[^kleiner]: W. H. Kleiner, L. M. Roth and S. H. Autler, "Bulk Solution of Ginzburg–Landau Equations for Type II Superconductors: Upper Critical Field Region," _Physical Review_ 133(5A), 1964. Named in [`picture.ts`](src/lib/engine/audio/picture.ts).

[^griffin]: D. W. Griffin and J. S. Lim, "Signal Estimation from Modified Short-Time Fourier Transform," _IEEE Transactions on Acoustics, Speech, and Signal Processing_ 32(2), 1984. [`find.ts`](src/lib/engine/audio/find.ts) works in another way and does not cite it.

[^lbfgs]: D. C. Liu and J. Nocedal, "On the Limited Memory BFGS Method for Large Scale Optimization," _Mathematical Programming_ 45, 1989. The method is named in [`find.ts`](src/lib/engine/audio/find.ts), the paper is not.

[^flandrin]: P. Flandrin, "Time–Frequency Filtering Based on Spectrogram Zeros," _IEEE Signal Processing Letters_ 22(11), 2015. Named in [`find.ts`](src/lib/engine/audio/find.ts).

[^chowning]: J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation," _Journal of the Audio Engineering Society_ 21(7), 1973. [`engine.ts`](src/lib/engine/audio/engine.ts) uses two-operator FM and does not cite it.

[^ottosson]: B. Ottosson, "A perceptual color space for image processing," [bottosson.github.io](https://bottosson.github.io/posts/oklab/), 2020. Cited in [`color.ts`](src/lib/engine/color.ts).

[^kulkarni]: S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks," _OPODIS_, 2014. Cited in [`hlc.ts`](src/lib/engine/crdt/hlc.ts).

[^lanczos]: C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear differential and integral operators," _Journal of Research of the National Bureau of Standards_ 45(4), 1950. Named in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).

[^kac]: M. Kac, "Can One Hear the Shape of a Drum?," _The American Mathematical Monthly_ 73(4), 1966. Cited in [`twins.ts`](src/lib/engine/glyph/twins.ts).

[^hadamard]: J. Hadamard, "Mémoire sur le problème d'analyse relatif à l'équilibre des plaques élastiques encastrées," _Mémoires présentés par divers savants à l'Académie des sciences_ 33(4), 1908. Named in [`tune.ts`](src/lib/engine/glyph/tune.ts).

[^osher]: S. J. Osher and F. Santosa, "Level Set Methods for Optimization Problems Involving Geometry and Constraints I. Frequencies of a Two-Density Inhomogeneous Drum," _Journal of Computational Physics_ 171(1), 2001. Not cited in the code.

[^plomp]: R. Plomp and W. J. M. Levelt, "Tonal Consonance and Critical Bandwidth," _The Journal of the Acoustical Society of America_ 38(4), 1965. [`drum-proof.mjs`](docs/tools/drum-proof.mjs) uses the formula that W. A. Sethares fitted to their curve in "Local consonance and the relationship between timbre and scale," in the same journal, 94(3), 1993.

[^cuthill]: E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices," _Proceedings of the 24th National Conference of the ACM_, 1969. Named in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).

[^gordon]: C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," _Bulletin of the American Mathematical Society_ 27(1), 1992. Cited in [`twins.ts`](src/lib/engine/glyph/twins.ts). The pitches are from T. A. Driscoll, "Eigenmodes of Isospectral Drums," _SIAM Review_ 39(1), 1997, cited in [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts).

[^gibou]: F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric Discretization of the Poisson Equation on Irregular Domains," _Journal of Computational Physics_ 176(1), 2002. Cited in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).
