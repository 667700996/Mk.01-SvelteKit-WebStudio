<a id="top"></a>

<div align="center">

<h1>
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/hero-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/hero-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.svg">
  <img src="docs/media/hero-light.svg" width="100%" alt="MK.01 · SvelteKit WebStudio. A design-engineering portfolio. Digital matter, engineered. Eleven labs. Every engine hand-written. Zero runtime dependencies. Beside the words, Sonic Orbit's default score as four Euclidean rhythm rings under a playhead.">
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

Nothing is morphed or drawn by hand: every engine is given a result, finds what causes it, and runs that forwards to see. Each has a lab of its own, where you can take it apart. There a solid casts another word at every turn of its table. Letters of soft gel are cast so wrong that their own weight pulls them right. A sheet of paper folds until all edges of a word lie on one line, and one straight cut frees it. Nine points on paper bring up every machine of four bars whose pen goes through them. Letters grow from one cell each, all under one rule, and heal when you cut them. A bone holds the word up under a weight, with a proof of how little any other shape could do with. Ink flows into it, by forces found by differentiating the fluid solver on your GPU. The same turn works on a document, where you drag an answer and the numbers behind it move, and on two CRDT replicas, where the page plays every order in which their messages could arrive to find one that breaks them.

It is the portfolio of [Hwan](https://github.com/667700996), a design engineer: eleven interactive labs, a relay between them, and posters that carry what they found, on engines written for them from scratch. Together they are 39,541 lines of engine source and 106 GLSL shaders, with no runtime dependency.

It is for anyone who reviews front-end, graphics or systems work and wants to read the code behind the pictures. [Roadmap](#-roadmap) lists what remains, and the first of it is a deployment.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git
cd Mk.01-SvelteKit-WebStudio && npm install && npm run dev
```

It needs Node 22.18+ or 23.6+; [Quick start](#-quick-start) has the details.

## ◆ Demo

_Six posters hold six causes of one word, and let them happen. The relay follows, in which six engines pass the word on as a picture, and then each of the eleven labs._

<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/media/pieces-page-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/pieces-page-light.webp">
  <img src="docs/media/demo.webp" width="100%" alt="Screen recording, dark theme. Six dark posters hang in two rows: a tangle of short traces, the contour lines of a pane, three spun cams, rows of waves, a column of dots and a solid seen from above. None shows a word. Then all turn at once, and each becomes LIGHT in its own way. Next the page of the Relay scrolls by. The word LIGHT is printed at the top, and below it stand six engines in a column, each with what it found and what came of that. Three cams write the word, a gas of dots becomes it, a sound looks like it, glass throws it, a crowd of squares turns into it, and a solid casts it. The line on the left reads: LIGHT went in, and LIGHT is what the reader reads. Then the labs. In a dark room a small frosted pane writes ONE CLEAR PANE on a card, in red, green and blue light; the card slides away on its rail, and reads HAS NINE WORDS, and then FOR THREE LAMPS. A thicket of white posts turns on a table, and its shadow changes from LIGHT to SHADE. Five clear shapes hang bent from a rail; let go, they fall, flare up in bands of colour, swing, and come to rest as JELLY. A sheet of paper with LIGHT printed on it folds up into a small packet, a knife goes along it once, and it opens again with the five letters lying beside the sheet. Nine dots on squared paper make an eight; hundreds of small sparks rush about among them and settle, and a linkage of three bars begins to turn and draws the eight through all nine. A gas of dots draws together until it stands as LIGHT. An arm of rods writes LIGHT with a blue pen under a turning cam. Five single cells grow into the letters, lose a round piece and close the hole. Pale ink curls into the word, and a white line runs over it as its sound is heard. A disc of dots shows the one order of messages that breaks two replicas; a dragged answer moves the numbers behind it.">
</picture>

<sub>The recording plays once, for 69&nbsp;s; reload to replay. Under reduced motion a still of the posters replaces it, and [Gallery](#-gallery) holds a still of every lab.</sub>

</div>

<details>
<summary><b>How the recording was made</b></summary>

<br>

Fourteen takes of `npm run preview`, one of the Pieces, one of the Relay and one of each lab, with two for Caustic Lens, are cut together at their original speed and colour. Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4, taken after the page had run for a few seconds, and each starts and ends where something happens. In nine of them the word is LIGHT, handed over in the address. The posters were found before the camera ran, their window is larger, and a script presses all six, 0.14&nbsp;s apart. In the Relay the lap was over before the camera moved down the page. One Cut had found its folds, and plays all of it once. In Nine Points the script presses An eight, and everything after that happens before the camera. The cam machine starts at 288° of its one turn, the marbles 1,400 steps before the word, and the ink as it begins to move, after the attempts that found its forces. In Sense Grid the rule that settles a tie is switched off, and in Quantum Docs the pointer drags the answer, not an input. The rest keep their defaults. Caustic Lens's glass, Bone Script's bone and the drums are not in it as labs; [Gallery](#-gallery) has them. The file is 960 × 660, 681 frames, 7.1&nbsp;MB.

</details>

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/metrics-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/metrics-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/metrics-dark.svg">
  <img src="docs/media/metrics-light.svg" width="100%" alt="Eight figures: 39,541 lines of engine source; 106 hand-written GLSL shaders; up to 16,384 instanced particles in one draw call; 0 runtime dependencies; 71 kB of home page JavaScript, gzip; 656 unit tests; 580 browser tests; 24 routes checked by axe.">
</picture>

<details>
<summary><b>Where each number comes from</b></summary>

<br>

- **39,541 lines of engine source.** The colophon counts them from the source; the table in [Deep dives](#-deep-dives) splits them by module.
- **106 GLSL shaders.** The colophon counts them too; the same table in [Deep dives](#-deep-dives) splits them by module.
- **16,384 instanced particles.** This is the top of the instance ladder in [Sonic Orbit](docs/deep/sonic-orbit.md#cost).
- **0 runtime dependencies.** [`package.json`](package.json) has only `devDependencies`; the client source maps and font files of `npx vite build --sourcemap` show only what [Design decisions](#-design-decisions) names.
- **71&nbsp;kB of home page JavaScript.** The size is measured on the production build, gzip; see [Performance](#-performance).
- **656 unit tests and 580 browser tests.** [Quality and correctness](#-quality-and-correctness) describes both suites.
- **24 routes checked by axe.** [Accessibility](#-accessibility) says how they are checked.

[`evidence.md`](docs/evidence.md) lists each figure on this page that is written in digits, with its method and where to check it. Last checked on 2027-01-02.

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
<sub>[Surface](#surface)&nbsp;· [GL&nbsp;toolkit](#gl-toolkit)&nbsp;· [Caustic&nbsp;Lens](#caustic-lens)&nbsp;· [Hang&nbsp;True](#hang-true)&nbsp;· [One&nbsp;Cut](#one-cut)&nbsp;· [Nine&nbsp;Points](#nine-points)&nbsp;· [Bone&nbsp;Script](#bone-script)&nbsp;· [Holo&nbsp;Cascade](#holo-cascade)&nbsp;· [Flicker&nbsp;Field](#flicker-field)&nbsp;· [Sonic&nbsp;Orbit](#sonic-orbit)&nbsp;· [Glyph&nbsp;Suite](#glyph-suite)&nbsp;· [Sense&nbsp;Grid](#sense-grid)&nbsp;· [Quantum&nbsp;Docs](#quantum-docs)&nbsp;· [Relay](#relay)&nbsp;· [Pieces](#pieces)</sub>

◆&nbsp;**Check it**<br>
[Performance](#-performance)&nbsp;· [Quality&nbsp;and&nbsp;correctness](#-quality-and-correctness)&nbsp;· [Accessibility](#-accessibility)

◆&nbsp;**Behind it**<br>
[Design&nbsp;decisions](#-design-decisions)&nbsp;· [Lineage](#-lineage)&nbsp;· [Codebase](#-codebase)&nbsp;· [Development](#-development)&nbsp;· [History](#-history)&nbsp;· [Roadmap](#-roadmap)&nbsp;· [The&nbsp;Mk&nbsp;series](#-the-mk-series)&nbsp;· [Licence](#-licence-and-credits)

## ◆ At a glance

_Eleven labs on eighteen engines, a relay that runs through six of them, posters that hold what they found, one shared core beneath and two test suites around._

The relay and its posters come first, then the eleven labs and the four areas around them:

| Part                                | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **[Relay](#relay)**                 | Hands a word from engine to engine: cams, marbles, a sound, a pane of glass, the Game of Life and a solid, each found from the picture that the one before it made. A reader who does not know the word reads every picture. Beside each stands what comes of it when nobody looks for a cause.<br><sub>Source: [`stations.ts`](src/lib/engine/relay/stations.ts), [`reader.ts`](src/lib/engine/relay/reader.ts), [`picture.ts`](src/lib/engine/relay/picture.ts) · Tests: [`relay.test.ts`](src/lib/engine/relay/relay.test.ts), [`relay.test.ts`](tests/relay.test.ts) in the browser</sub>                                                                                                                                                                                                                                                                                                                                                                                              |
| **[Pieces](#pieces)**               | Makes six posters of a word that do not say it. Each shows what would cause it and holds that cause to the last bit, inside the PNG, under a seal. Press one, or open one that somebody gave you, and it happens; damage the cause and see how much it can take.<br><sub>Source: [`coder.ts`](src/lib/engine/works/pieces/coder.ts), [`piece.ts`](src/lib/engine/commission/piece.ts), [`director.ts`](src/lib/engine/commission/theatre/director.ts) · Tests: [`commission.test.ts`](src/lib/engine/commission/commission.test.ts), [`pieces.test.ts`](tests/pieces.test.ts) in the browser</sub>                                                                                                                                                                                                                                                                                                                                                                                         |
| **[Caustic Lens](#caustic-lens)**   | Shapes a pane of clear glass whose focused light is a word you type, by optimal transport and Snell's law in a Web Worker, and checks it with two million rays. In a second mode it carves one solid whose shadow is up to three words, one from each side. In a third it etches a clear pane that writes nine words, another one for each colour of light and each distance. All of them leave as files for a workshop.<br><sub>Source: [`transport.ts`](src/lib/engine/optics/transport.ts), [`lens.ts`](src/lib/engine/optics/lens.ts), [`carve.ts`](src/lib/engine/shadow/carve.ts), [`skin.ts`](src/lib/engine/shadow/skin.ts) · Tests: [`optics.test.ts`](src/lib/engine/optics/optics.test.ts), [`shadow.test.ts`](src/lib/engine/shadow/shadow.test.ts), [`lens.test.ts`](tests/lens.test.ts), [`shadow.test.ts`](tests/shadow.test.ts) in the browser</sub>                                                                                                                       |
| **[Hang True](#hang-true)**         | Casts each letter of a word as the wrong shape that its own weight pulls into the right one, by inverse elasticity in Web Workers, and lets it go: it falls, swings and comes to rest as the word, between polarisers that show where the weight is. You can pull at it, take gravity away, and save both halves of a mould for a printer.<br><sub>Source: [`rubber.ts`](src/lib/engine/soft/rubber.ts), [`rest.ts`](src/lib/engine/soft/rest.ts), [`swing.ts`](src/lib/engine/soft/swing.ts), [`fronts.ts`](src/lib/engine/ground/fronts.ts) · Tests: [`soft.test.ts`](src/lib/engine/soft/soft.test.ts), [`fronts.test.ts`](src/lib/engine/ground/fronts.test.ts), [`hang.test.ts`](tests/hang.test.ts) in the browser</sub>                                                                                                                                                                                                                                                             |
| **[One Cut](#one-cut)**             | Folds a sheet of paper so that one straight cut frees a word, by its straight skeleton. A sheet of a hundred layers and more needs an order in which no paper goes through paper: it is read off the sheet, or found by a SAT solver, in a Web Worker. The folds can be saved and printed.<br><sub>Source: [`creases.ts`](src/lib/engine/fold/creases.ts), [`corridors.ts`](src/lib/engine/fold/corridors.ts), [`stack.ts`](src/lib/engine/fold/stack.ts), [`layers.ts`](src/lib/engine/fold/layers.ts) · Tests: [`fold.test.ts`](src/lib/engine/fold/fold.test.ts), [`motion.test.ts`](src/lib/engine/fold/motion.test.ts), [`fold.test.ts`](tests/fold.test.ts) in the browser</sub>                                                                                                                                                                                                                                                                                                     |
| **[Nine Points](#nine-points)**     | Takes nine points and finds every machine of four bars whose pen goes through all of them, by following 1,442 answers through the complex numbers, on all cores. Then it runs each, says which a motor can drive and which can be built, and saves the parts. Or it counts from nothing how many there are.<br><sub>Source: [`count.ts`](src/lib/engine/linkage/count.ts), [`find.ts`](src/lib/engine/linkage/find.ts), [`homotopy.ts`](src/lib/engine/ground/homotopy.ts), [`machine.ts`](src/lib/engine/linkage/machine.ts) · Tests: [`linkage.test.ts`](src/lib/engine/linkage/linkage.test.ts), [`homotopy.test.ts`](src/lib/engine/ground/homotopy.test.ts), [`points.test.ts`](tests/points.test.ts) in the browser</sub>                                                                                                                                                                                                                                                            |
| **[Bone Script](#bone-script)**     | Hangs a weight on a word and grows the least bone it can between the letters, by topology optimisation on multigrid in a Web Worker. Then it proves a floor that no shape of plate can go under. In a second mode it cuts three cams for a machine that writes the word in one turn of its crank.<br><sub>Source: [`plate.ts`](src/lib/engine/bone/plate.ts), [`grow.ts`](src/lib/engine/bone/grow.ts), [`prove.ts`](src/lib/engine/bone/prove.ts), [`machine.ts`](src/lib/engine/writer/machine.ts) · Tests: [`bone.test.ts`](src/lib/engine/bone/bone.test.ts), [`writer.test.ts`](src/lib/engine/writer/writer.test.ts), [`bone.test.ts`](tests/bone.test.ts), [`machine.test.ts`](tests/machine.test.ts) in the browser</sub>                                                                                                                                                                                                                                                          |
| **[Holo Cascade](#holo-cascade)**   | Makes ink flow into a word you type: an adjoint of the fluid solver finds the forces, on the GPU. In a second mode you stir the fluid yourself (32 shaders for both).<br><sub>Source: [`inverse.ts`](src/lib/engine/fluid/inverse.ts), [`writing.ts`](src/lib/engine/fluid/writing.ts) · Tests: [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts), [`writing.test.ts`](tests/writing.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **[Flicker Field](#flicker-field)** | Grows the word you type from one cell for each letter, all under one rule of 3,864 numbers, and lets it heal when you cut it. A sign the rule does not know is taught in the page, by backpropagation in GLSL. In a second mode a SAT solver finds what the word was in the Game of Life, up to four generations back. In a third it finds a few seeds that two chemicals grow into the word, by Gray–Scott reaction–diffusion.<br><sub>Source: [`rule.ts`](src/lib/engine/tissue/rule.ts), [`logic.ts`](src/lib/engine/ground/logic.ts), [`eden.ts`](src/lib/engine/life/eden.ts), [`shaders.ts`](src/lib/engine/tissue/shaders.ts), [`cells.ts`](src/lib/engine/tissue/cells.ts), [`hunt.ts`](src/lib/engine/reaction/hunt.ts) · Tests: [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts), [`life.test.ts`](src/lib/engine/life/life.test.ts), [`cells.test.ts`](tests/cells.test.ts), [`life.test.ts`](tests/life.test.ts), [`chemistry.test.ts`](tests/chemistry.test.ts)</sub> |
| **[Sonic Orbit](#sonic-orbit)**     | Finds the sound whose spectrogram is a word you type, by phase retrieval in a Web Worker, shows the word in silence, and lights it again from what it hears when you have it sung. Or plays a generative score on the audio clock, whose spectrum steers up to 16,384 instanced particles on the GPU.<br><sub>Source: [`find.ts`](src/lib/engine/audio/find.ts), [`ring.ts`](src/lib/engine/audio/ring.ts), [`engine.ts`](src/lib/engine/audio/engine.ts) · Tests: [`find.test.ts`](src/lib/engine/audio/find.test.ts), [`sonic.test.ts`](tests/sonic.test.ts), [`theory.test.ts`](src/lib/engine/audio/theory.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                                                        |
| **[Glyph Suite](#glyph-suite)**     | Sends up to 4,000 grains to a word on the shortest way for all of them together, and proves that there is no shorter one. In a second mode it finds a gas whose marbles come together as the word, by the laws of motion alone. In a third every letter is a drum: it solves the shape for the pitches it can sound, rings it where you strike, and bends it until it has the chord you ask for.<br><sub>Source: [`pairs.ts`](src/lib/engine/swarm/pairs.ts), [`gas.ts`](src/lib/engine/gas/gas.ts), [`membrane.ts`](src/lib/engine/glyph/membrane.ts), [`tune.ts`](src/lib/engine/glyph/tune.ts) · Tests: [`swarm.test.ts`](src/lib/engine/swarm/swarm.test.ts), [`gas.test.ts`](src/lib/engine/gas/gas.test.ts), [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts), [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts), [`drum.test.ts`](tests/drum.test.ts)</sub>                                                                                                            |
| **[Sense Grid](#sense-grid)**       | Tries every order in which a few writes can reach two or three replicas, in a worker, and draws each state in WebGL2. In a second mode two people draw on copies of one picture, over a network that is slow, loses messages or is cut, and other tabs join in.<br><sub>Source: [`lww.ts`](src/lib/engine/crdt/lww.ts) · [`check.ts`](src/lib/engine/crdt/check.ts) · Tests: [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts), [`check.test.ts`](src/lib/engine/crdt/check.test.ts), [`labs.test.ts`](tests/labs.test.ts), [`orders.test.ts`](tests/orders.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                |
| **[Quantum Docs](#quantum-docs)**   | A document whose numbers are formulas, both ways: drag an input and only what depends on it recomputes, or drag an answer and the smallest change found to the inputs gives it, within limits proven by interval arithmetic.<br><sub>Source: [`sheet.ts`](src/lib/engine/calc/sheet.ts), [`question.ts`](src/lib/engine/calc/question.ts) · Tests: [`calc.test.ts`](src/lib/engine/calc/calc.test.ts), [`question.test.ts`](src/lib/engine/calc/question.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Pages**                           | Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View Transitions, a <kbd>⌘</kbd>+<kbd>K</kbd> command palette and JSON-LD.<br><sub>Try: `npm run dev` · Source: [`src/routes`](src/routes) · Tests: [`smoke.test.ts`](tests/smoke.test.ts), [`interactions.test.ts`](tests/interactions.test.ts), [`seo.test.ts`](tests/seo.test.ts), [`contact.test.ts`](tests/contact.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Shared core**                     | Gives the engines one canvas lifecycle, a desk for work off the main thread, a GL toolkit, OKLab colour maths and seeded random numbers.<br><sub>Source: [`surface.ts`](src/lib/engine/surface.ts), [`desk.ts`](src/lib/engine/desk.ts), [`gl/index.ts`](src/lib/engine/gl/index.ts), [`color.ts`](src/lib/engine/color.ts), [`random.ts`](src/lib/engine/random.ts) · Tests: [`surface.test.ts`](src/lib/engine/surface.test.ts), [`desk.test.ts`](src/lib/engine/desk.test.ts), [`gl.test.ts`](src/lib/engine/gl/gl.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts), [`random.test.ts`](src/lib/engine/random.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                   |
| **Craft**                           | Sets the design tokens, reduced motion and AA contrast.<br><sub>Source: [`tokens.css`](src/lib/styles/tokens.css) · Tests: [`a11y.test.ts`](tests/a11y.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Proof**                           | Runs Vitest beside the source, Playwright on two devices, axe in both themes, and LCP and CLS budgets.<br><sub>Try: `npm test` · Source: [`tests`](tests) · Tests: [`performance.test.ts`](tests/performance.test.ts), [`a11y.test.ts`](tests/a11y.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Why

_A portfolio is judged by what it shows about its author, so this one shows the parts that usually hide behind a library._

The first architecture decision record, [ADR 0001](docs/adr/0001-no-runtime-dependencies.md), puts the stance in one line: _"A WebGL fluid built on a library shows that the author can install it."_ So every lab runs on code written for it. Each claim names where it is checked:

- **Nobody tells the engines what to make.** In the Relay six of them pass on a word from picture to picture, and [`relay.test.ts`](src/lib/engine/relay/relay.test.ts) checks that an engine does the same with that picture alone. A reader that was not told either says what is left ([`relay.test.ts`](tests/relay.test.ts)).
- **What they find can leave the page.** A poster from Pieces is a PNG that shows the cause and holds it, and [`commission.test.ts`](src/lib/engine/commission/commission.test.ts) changes single bits all over such a file to see it refused.
- **The glass is solved for its light.** Caustic Lens finds the one pane that bends even light into a given word, and [`optics.test.ts`](src/lib/engine/optics/optics.test.ts) checks it by tracing rays that know nothing of how it was found.
- **The mould is wrong on purpose.** Hang True finds the shape that a soft letter has to be cast in to hang as the letter, and [`soft.test.ts`](src/lib/engine/soft/soft.test.ts) hangs up what was cast by a search that is never told of the letter.
- **The solid knows what it cannot do.** Caustic Lens also carves one thing that casts another word each time it turns, and [`shadow.test.ts`](tests/shadow.test.ts) projects the saved file and lays it over the words as the browser itself writes them.
- **The empty pane says nine things.** Caustic Lens also finds the relief of a pane that looks like frost and writes nine words in laser light, and [`hologram.test.ts`](tests/hologram.test.ts) adds up its waves again without any shortcut.
- **One cut is enough.** One Cut finds the folds that bring all edges of a word onto one line, and [`fold.test.ts`](src/lib/engine/fold/fold.test.ts) puts a knife through every layer, unfolds what it cut and holds that against the word.
- **All of them, not one.** Nine Points finds every machine of four bars that draws through nine points, and [`linkage.test.ts`](src/lib/engine/linkage/linkage.test.ts) goes on counting from the 1,442 families it comes with, to see that no other turns up.
- **The bone has a floor under it.** Bone Script grows the plate that holds a weight, and [`bone.test.ts`](src/lib/engine/bone/bone.test.ts) checks the bound that says how little any plate could weigh against plates of every kind.
- **The machine writes without knowing the word.** Bone Script also cuts three cams, and [`writer.test.ts`](src/lib/engine/writer/writer.test.ts) lets rollers down on their edges to see what the pen does.
- **The fluid is solved for its cause.** Holo Cascade works out which forces would make a given word, and [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts) checks its hand-derived gradient against finite differences.
- **The cells are taught, not drawn.** Flicker Field finds the one rule under which single cells become a word, and [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts) checks the slope of every sort of number in it against finite differences.
- **What cannot be found is proven, or left open.** Flicker Field looks for a word's past in the Game of Life. Where a pattern has none, [`life.test.ts`](src/lib/engine/life/life.test.ts) has a second program go through the proof, line by line.
- **The sound is found from its picture.** Sonic Orbit works out samples whose spectrogram is a given word, and [`sonic.test.ts`](tests/sonic.test.ts) plays them through the whole audio graph and compares what comes out with the drawing.
- **A letter's sound comes from its shape, and its shape from a chord.** Glyph Suite works out the pitches of a skin cut to the letter, and [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) checks them against shapes whose pitches are known. It also finds the outline that has the pitches you want, and [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts) solves that outline again, on a finer grid.
- **The shortest way is proven.** Glyph Suite sends thousands of grains to a word, and [`swarm.test.ts`](src/lib/engine/swarm/swarm.test.ts) checks the prices that show that no other sharing out of the places is shorter.
- **Time runs both ways, to the last bit.** Glyph Suite's marbles go 4,000 steps into the past and come back, and [`gas.test.ts`](src/lib/engine/gas/gas.test.ts) compares every one of them as a whole number.
- **No library does the hard part.** [`package.json`](package.json) has only `devDependencies`. The transport solvers, the carving, the folding, the path tracker, the plate solver, the cams, the fluid solver, the cells and their lessons, the logic solver, the marbles, the search for a sound, the drums, the synthesiser, the CRDT and the formula parser are all in [`src/lib/engine`](src/lib/engine), ready to read.
- **The site counts itself.** The colophon is the site's how-it-is-built page, and it counts its engine statistics from the source at build time ([`colophon/+page.server.ts`](src/routes/colophon/+page.server.ts)).
- **The home page stays light.** [`performance.test.ts`](tests/performance.test.ts) fails if GLSL, the synthesiser, the formula sheet or the swarm reaches it.
- **The replicas converge.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) replays 60 deltas in 8 delivery orders for each of 25 seeds, then brings three replicas together over a lossy network. [`check.test.ts`](src/lib/engine/crdt/check.test.ts) goes further: within small bounds it tries every order there is, and it fails if any of the three rules behind the agreement could be left out unnoticed.
- **The pictures are live, and the craft is checked.** [`labs.test.ts`](tests/labs.test.ts) stirs each GPU lab and requires the frame to change. Axe finds no serious WCAG 2.2 AA violation on 24 routes ([`a11y.test.ts`](tests/a11y.test.ts)), and the build fails on a broken link between prerendered pages ([`svelte.config.ts`](svelte.config.ts)).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Gallery

_This is what those engines draw: thirty-two screens of the production build, each following your GitHub theme._

A folded table shows both themes side by side.

<table>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/relay-page-dark.webp">
  <img src="docs/media/relay-page-light.webp" width="100%" alt="The Relay, under the headline: Pass it on. Seven tiles in a row show the word LIGHT: printed, in the round strokes of a pen, set in marbles, pierced with fine holes, as light on a table, in square cells, and as a shadow. Below them stand the word in its field, the sentence: LIGHT went in, and LIGHT is what the reader reads, and the first row of the line, with what goes in.">
</picture><br><sub><b>Relay.</b> Seven tiles show the word as it was printed, and after each engine. Further down, each engine has a row with the cause that it found.</sub>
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
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hang-true-dark.webp">
  <img src="docs/media/hang-true-light.webp" width="100%" alt="Hang True: the letters J, E, L, L and Y, of clear gel, hang by steel clamps from a rail. Narrow bands of colour run through them, close together in the stems and wide apart at the free ends. The readouts say 0.1 mm off, Still, and 60 FPS.">
</picture><br><sub><b>Hang True.</b> No letter was cast as it reads. Each was made as another shape, which its own weight has pulled right, and each band of colour is another kilopascal.</sub>
</td>
</tr>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hologram-dark.webp">
  <img src="docs/media/hologram-light.webp" width="100%" alt="Caustic Lens with a hologram: in a dark room a small square pane of frosted glass stands in a round mount. White light comes to it from the left, and behind it fans out into red, green and blue. On a card at the end of the beam stand the words FOR, THREE and LAMPS, one in each colour. A magnifier shows the pane as grey noise. The readouts say 36.0 cm / FOR THREE LAMPS and 60 FPS.">
</picture><br><sub><b>Caustic Lens, a hologram.</b> The pane only holds the light up, by less than the breadth of a hair. Move the card nearer, and it reads HAS NINE WORDS, and then ONE CLEAR PANE.</sub>
</td>
</tr>
<tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/shadow-dark.webp">
  <img src="docs/media/shadow-light.webp" width="100%" alt="Caustic Lens with a solid in the light: a thicket of white posts and arches stands on a round table before a wall. A lamp throws a bright circle on the wall, and in it the shadow of the thicket reads LIGHT, sharp and evenly dark. The readouts say Word 1 of 3 / LIGHT.">
</picture><br><sub><b>Caustic Lens, a solid.</b> One piece. A third of the way round, the same shadow reads SHADE, and then GLASS.</sub>
</td>
</tr><tr>
<td colspan="2" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/caustic-lens-dark.webp">
  <img src="docs/media/caustic-lens-light.webp" width="100%" alt="Caustic Lens: a thick pane of clear glass hangs above a table, and in its shadow the light it bends stands as the word LIGHT, brighter than the open table. The readouts say In focus / The word.">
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
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/nine-points-dark.webp">
  <img src="docs/media/nine-points-light.webp" width="100%" alt="Nine Points: a sheet of squared paper on a table, tilted in space, with nine numbered dots on it. A machine of two grey arms and a plate has drawn a closed blue line through all nine, and blue and violet lines fan out from it where its parts have been. Behind it, faintly, lie the paths of all the other machines. The readouts say Machine 1 of 3 and 60 FPS; the list beside it counts 84, 49, 21, 4 and 3.">
</picture><br><sub><b>Nine Points.</b> Nine points were given, and this is one of three machines that can be built for them. Each thin line is its plate at one moment, and all of them are straight.</sub>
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
  <img src="docs/media/marbles-page-light.webp" width="100%" alt="Glyph Suite, Marbles: a box filled evenly with some twelve hundred dark marbles, at step −3,272. The curve below runs level until shortly before the middle of time, and falls there.">
</picture><br><sub><b>Glyph Suite, Marbles.</b> A gas that will be the word ORDER in 3,272 steps, by the laws of motion alone.</sub>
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
  <img src="docs/media/sense-grid-light.webp" width="100%" alt="Sense Grid: two copies of one picture, a boat with a red and a blue sail on a blue sea, 16 × 16 cells each, with the same digest above them. The readouts say Both the same and 0 in flight.">
</picture><br><sub><b>Sense Grid, One network.</b> Two people have drawn on copies of one picture, over a bad network, and the copies agree.</sub>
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
  <img src="docs/media/flicker-field-light.webp" width="100%" alt="Flicker Field, Chemistry: the word Mk.01 in thick black strokes with round ends, as a liquid would draw it. Short blue lines lie inside the strokes, at the places where the seeds were laid. The chemistry grew from them alone.">
</picture><br><sub><b>Flicker Field, Chemistry.</b> The blue lines are the seeds that the page found. Two chemicals grew from them into the word, and will grow on into a maze.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-orbit-dark.webp">
  <img src="docs/media/sonic-orbit-light.webp" width="100%" alt="Sonic Orbit while playing: a tilted ring of instanced particles, brightest along its inner band, above a Stop button. The readouts say Bar 4 · step 10 and 60 FPS.">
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
</picture><br><sub><b>Home.</b> The LCP element is never animated in. Further down, the projects stand in pictures that the labs made.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/labs-dark.webp">
  <img src="docs/media/labs-light.webp" width="100%" alt="The labs index: the heading 'Living web experiments.' over a lead that begins 'Say what you want, and the page works out how'. Below, a field with the word LIGHT under 'One word, fifteen ways to make it', the line '0 of 15 checked', and a list that starts with Light, Shadow, Hologram and Ink, each with the lab that makes it.">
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
</picture><br><sub><b>Work.</b> The three projects of the Mk series; their facts come from each project's README. Further down, each name stands in a picture that one of the labs made: grains, cut paper and a sound.</sub>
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

| Light                                                                                                                                                                                                                                                                                 | Dark                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| <sub>Relay</sub><br><img src="docs/media/relay-page-light.webp" alt="Relay, light theme">                                                                                                                                                                                             | <sub>Relay</sub><br><img src="docs/media/relay-page-dark.webp" alt="Relay, dark theme">                                                            |
| <sub>Pieces</sub><br><img src="docs/media/pieces-page-light.webp" alt="Pieces, light theme">                                                                                                                                                                                          | <sub>Pieces</sub><br><img src="docs/media/pieces-page-dark.webp" alt="Pieces, dark theme">                                                         |
| <sub>Hang True</sub><br><img src="docs/media/hang-true-light.webp" alt="Hang True, light theme">                                                                                                                                                                                      | <sub>Hang True</sub><br><img src="docs/media/hang-true-dark.webp" alt="Hang True, dark theme">                                                     |
| <sub>Caustic Lens, a hologram</sub><br><img src="docs/media/hologram-light.webp" alt="Caustic Lens, a hologram, light theme">                                                                                                                                                         | <sub>Caustic Lens, a hologram</sub><br><img src="docs/media/hologram-dark.webp" alt="Caustic Lens, a hologram, dark theme">                        |
| <sub>Caustic Lens, a solid</sub><br><img src="docs/media/shadow-light.webp" alt="Caustic Lens, a solid, light theme">                                                                                                                                                                 | <sub>Caustic Lens, a solid</sub><br><img src="docs/media/shadow-dark.webp" alt="Caustic Lens, a solid, dark theme">                                |
| <sub>Caustic Lens</sub><br><img src="docs/media/caustic-lens-light.webp" alt="Caustic Lens, light theme">                                                                                                                                                                             | <sub>Caustic Lens</sub><br><img src="docs/media/caustic-lens-dark.webp" alt="Caustic Lens, dark theme">                                            |
| <sub>One Cut</sub><br><img src="docs/media/one-cut-light.webp" alt="One Cut, light theme">                                                                                                                                                                                            | <sub>One Cut</sub><br><img src="docs/media/one-cut-dark.webp" alt="One Cut, dark theme">                                                           |
| <sub>Nine Points</sub><br><img src="docs/media/nine-points-light.webp" alt="Nine Points, light theme">                                                                                                                                                                                | <sub>Nine Points</sub><br><img src="docs/media/nine-points-dark.webp" alt="Nine Points, dark theme">                                               |
| <sub>Bone Script</sub><br><img src="docs/media/bone-script-light.webp" alt="Bone Script, light theme">                                                                                                                                                                                | <sub>Bone Script</sub><br><img src="docs/media/bone-script-dark.webp" alt="Bone Script, dark theme">                                               |
| <sub>Bone Script, Written by cams</sub><br><img src="docs/media/machine-light.webp" alt="Bone Script, Written by cams, light theme">                                                                                                                                                  | <sub>Bone Script, Written by cams</sub><br><img src="docs/media/machine-dark.webp" alt="Bone Script, Written by cams, dark theme">                 |
| <sub>Flicker Field, Cells</sub><br><img src="docs/media/flicker-cells-light.webp" alt="Flicker Field, Cells, light theme">                                                                                                                                                            | <sub>Flicker Field, Cells</sub><br><img src="docs/media/flicker-cells-dark.webp" alt="Flicker Field, Cells, dark theme">                           |
| <sub>Flicker Field, Life</sub><br><img src="docs/media/life-page-light.webp" alt="Flicker Field, Life, light theme">                                                                                                                                                                  | <sub>Flicker Field, Life</sub><br><img src="docs/media/life-page-dark.webp" alt="Flicker Field, Life, dark theme">                                 |
| <sub>Glyph Suite, Marbles</sub><br><img src="docs/media/marbles-page-light.webp" alt="Glyph Suite, Marbles, light theme">                                                                                                                                                             | <sub>Glyph Suite, Marbles</sub><br><img src="docs/media/marbles-page-dark.webp" alt="Glyph Suite, Marbles, dark theme">                            |
| <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-light.webp" alt="Holo Cascade, light theme">                                                                                                                                                                             | <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-dark.webp" alt="Holo Cascade, dark theme">                                            |
| <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-light.webp" alt="Flicker Field, light theme">                                                                                                                                                                          | <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-dark.webp" alt="Flicker Field, dark theme">                                         |
| <sub>Sonic Orbit, A word</sub><br><img src="docs/media/sonic-word-light.webp" alt="Sonic Orbit singing LIGHT, light theme">                                                                                                                                                           | <sub>Sonic Orbit, A word</sub><br><img src="docs/media/sonic-word-dark.webp" alt="Sonic Orbit singing LIGHT, dark theme">                          |
| <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-light.webp" alt="Sonic Orbit, light theme">                                                                                                                                                                                | <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-dark.webp" alt="Sonic Orbit, dark theme">                                               |
| <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-light.webp" alt="Glyph Suite, light theme">                                                                                                                                                                                | <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-dark.webp" alt="Glyph Suite, dark theme">                                               |
| <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-light.webp" alt="Sense Grid, light theme: two copies of one picture, a boat with a red and a blue sail on a blue sea, 16 × 16 cells each, with the same digest above them. The readouts say Both the same and 0 in flight."> | <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-dark.webp" alt="Sense Grid, dark theme">                                                  |
| <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-light.webp" alt="Quantum Docs, light theme">                                                                                                                                                                             | <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-dark.webp" alt="Quantum Docs, dark theme">                                            |
| <sub>Home</sub><br><img src="docs/media/home-light.webp" alt="Home, light theme">                                                                                                                                                                                                     | <sub>Home</sub><br><img src="docs/media/home-dark.webp" alt="Home, dark theme">                                                                    |
| <sub>Labs index</sub><br><img src="docs/media/labs-light.webp" alt="Labs index, light theme">                                                                                                                                                                                         | <sub>Labs index</sub><br><img src="docs/media/labs-dark.webp" alt="Labs index, dark theme">                                                        |
| <sub>Work</sub><br><img src="docs/media/work-light.webp" alt="Work, light theme">                                                                                                                                                                                                     | <sub>Work</sub><br><img src="docs/media/work-dark.webp" alt="Work, dark theme">                                                                    |
| <sub>Project page</sub><br><img src="docs/media/case-study-light.webp" alt="Project page, light theme">                                                                                                                                                                               | <sub>Project page</sub><br><img src="docs/media/case-study-dark.webp" alt="Project page, dark theme">                                              |
| <sub>About</sub><br><img src="docs/media/about-light.webp" alt="About, light theme">                                                                                                                                                                                                  | <sub>About</sub><br><img src="docs/media/about-dark.webp" alt="About, dark theme">                                                                 |
| <sub>Colophon</sub><br><img src="docs/media/colophon-light.webp" alt="Colophon, light theme">                                                                                                                                                                                         | <sub>Colophon</sub><br><img src="docs/media/colophon-dark.webp" alt="Colophon, dark theme">                                                        |
| <sub>Contact</sub><br><img src="docs/media/contact-light.webp" alt="Contact, light theme">                                                                                                                                                                                            | <sub>Contact</sub><br><img src="docs/media/contact-dark.webp" alt="Contact, dark theme">                                                           |
| <sub>⌘K palette</sub><br><img src="docs/media/palette-light.webp" alt="⌘K palette, light theme">                                                                                                                                                                                      | <sub>⌘K palette</sub><br><img src="docs/media/palette-dark.webp" alt="⌘K palette, dark theme">                                                     |
| <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-light.webp" alt="Grid overlay, light theme">                                                                                                                                                                             | <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-dark.webp" alt="Grid overlay, dark theme">                                            |
| <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-light.webp" alt="Performance HUD, light theme">                                                                                                                                                                           | <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-dark.webp" alt="Performance HUD, dark theme">                                          |
| <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-light.webp" width="72%" alt="Home on Pixel 7, light theme">                                                                                                                                                             | <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-dark.webp" width="72%" alt="Home on Pixel 7, dark theme">                            |
| <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-light.webp" width="72%" alt="Flicker Field on Pixel 7, light theme">                                                                                                                                  | <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-dark.webp" width="72%" alt="Flicker Field on Pixel 7, dark theme"> |

<sub>Captured from <code>npm run preview</code> with the system colour scheme emulated: desktop at 1,280 × 900, the Relay at 1,280 × 1,200, and device pixel ratio 2, stored 1,400&nbsp;px wide (the home page 1,680&nbsp;px), Pixel 7 at its own profile. The Sense Grid stages were extended with their own background to match the height of the image beside them. Pages were captured with reduced motion so that scroll reveals are complete. Labs were captured running.</sub>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Quick start

_Four commands take you from a clone to all eleven labs running on your machine._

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

Every lab control is a native element or an ARIA slider that takes the keyboard, except the map of recipes in Flicker Field's Chemistry, whose two sliders do the same. The stages are for a pointer, but for Bone Script's weight and feet, the corners of an outline in One Cut, the points in Nine Points, the letters in Hang True and the two copies in Sense Grid.

| Keys                                                                                                               | Does                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <kbd>⌘</kbd>+<kbd>K</kbd><br><kbd>Ctrl</kbd>+<kbd>K</kbd><br><kbd>/</kbd>                                          | Search pages, projects and labs, and run commands                                                                                                                                                         |
| <kbd>G</kbd>                                                                                                       | Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin                                                                                                                             |
| <kbd>P</kbd>                                                                                                       | Show this visit's FPS, LCP, CLS, INP, TTFB, last route change, transfer and DOM size                                                                                                                      |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>Home</kbd> <kbd>End</kbd>                                                           | Move Holo Cascade's focused time slider, so the ink runs forwards or back                                                                                                                                 |
| <kbd>Esc</kbd>                                                                                                     | Close the palette or the mobile menu and return focus                                                                                                                                                     |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>PgUp</kbd> <kbd>PgDn</kbd> <kbd>Home</kbd> <kbd>End</kbd> | Step a focused Quantum Docs number, or an answer, (<kbd>PgUp</kbd> and <kbd>PgDn</kbd> ×10, <kbd>Home</kbd> and <kbd>End</kbd> to its limits); drag it, or hold <kbd>Shift</kbd> to drag ten times slower |

<kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>/</kbd>, <kbd>G</kbd> and <kbd>P</kbd> are handled in [`CommandPalette.svelte`](src/lib/components/layout/CommandPalette.svelte), which opens the [grid overlay](src/lib/components/layout/GridOverlay.svelte) and the [performance HUD](src/lib/components/layout/PerfHud.svelte). <kbd>Esc</kbd> closes the palette through its native `<dialog>`, and the mobile menu in [`SiteHeader.svelte`](src/lib/components/layout/SiteHeader.svelte). The keys that step a number are in [`drag.ts`](src/lib/components/labs/docs/drag.ts). [`interactions.test.ts`](tests/interactions.test.ts) presses <kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>G</kbd>, <kbd>P</kbd> and <kbd>Esc</kbd>, [`labs.test.ts`](tests/labs.test.ts) and [`document.test.ts`](tests/document.test.ts) step a Quantum Docs number and an answer with the arrow keys, and [`writing.test.ts`](tests/writing.test.ts) does the same to Holo Cascade's time.

Shortcuts are ignored while you type in a field or hold <kbd>⌘</kbd>, <kbd>Ctrl</kbd> or <kbd>Alt</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> and <kbd>Ctrl</kbd>+<kbd>K</kbd> still open the palette), and a held key does not repeat. The theme (Auto, Light or Dark) is set from the footer or the palette, and it is applied before the first paint.

On a lab's stage, the pointer does this:

- **Holo Cascade.** Drag across the ink to smear it, and the lab plans again from what you left. In Stir mode a mouse stirs the fluid as it moves; a pen or finger presses first.
- **Bone Script.** Drag the weight or a foot, or click where the weight should hang. Both also take the arrow keys, 4&nbsp;mm a step or 16&nbsp;mm with <kbd>Shift</kbd>. **Save as SVG** gives the plate as one outline in millimetres. Choose **Written by cams** for the machine: turn the crank with the slider or let it turn, make the saw worse, and **Save the parts** as one sheet. The link `/labs/bone-script#machine` opens that mode.
- **Glyph Suite.** Type a word and the grains go to it; drag through them, and they find back. Choose **Nearest first** or **By a curve** to see two quicker ways to share out the places, and how often those cross. In Drum mode, press a letter to strike it, or drag across the word to strike each letter in turn. Choose **Major**, **Minor** or **Song** to bend the letters into chords, and **Save outline as SVG** to take the word with you as one path, ready for a laser cutter. The link `/labs/glyph-suite#drum` opens that mode. In Marbles, drag the step from −4,000 to 4,000 to see a gas become the word and fly apart again, and click a marble to nudge it (`/labs/glyph-suite#marbles`).
- **Hang True.** Type a word and see it fall out of its moulds. Pull at a letter, or move it with the arrow keys. Take gravity down to the Moon's, or cast the word **As it reads** and see what it makes of itself. **Straight** polarisers show which way the gel is pulled. **Save mould** gives both halves of a mould for the letter you touched last, as STL.
- **Caustic Lens.** Drag to walk round the glass and to lift it. Choose **A solid** to carve a thing with another word on every side: type up to three, turn the table with the slider or by dragging, press **Turn it round** to see them in turn, and **Save as STL** to print it. A link such as `/labs/caustic-lens#word=SUN&shadow&second=MOON&third=STARS` holds all three. Choose **A hologram** for a pane with up to nine words: slide the card along its rail, switch the lamps in the table on and off, take a half or a quarter of the glass, or black parts of it out on the magnified pane, and **Save the relief as PNG**.
- **One Cut.** The sheet folds, is cut and opens by itself; drag **The sheet is** to do it by hand, and drag across the stage to see it from the side. Choose **An outline** to pull the corners of a shape of your own, or walk to one and move it with the arrow keys, half a unit a step or two with <kbd>Shift</kbd>. **Save the folds** gives a drawing with mountains, valleys and the outline, ready to print. The link `/labs/one-cut#outline=4_4-20_4-12_20` holds an outline.
- **Nine Points.** Pull a point, or walk to one and move it with the arrow keys, a millimetre a step or five with <kbd>Shift</kbd>; the machines follow. Press **Is drawn through your points** or another of the four lines to go through the machines that pass it, and **A**, **B** or **C** for the three that draw one path. **By lot** takes points from a machine that was made up. **Let the points give way** moves them onto the path of a machine that a motor can drive, **Count from nothing** finds all families without the list that the page brings along, and **Save the parts** gives every part at its size. The link `/labs/nine-points#points=…` holds your points.
- **Flicker Field.** Drag across the word to cut it, and watch it heal. **Cut a hole** does it for you, **Plant it again** starts from the first cells, and **Teach it this word** lets you watch the lessons; a word it cannot grow starts them by itself. Choose **Chemistry** for a word that a few seeds grow into: drag a seed and see what becomes of it, draw anywhere else, or take time back and forth. The link `/labs/flicker-field#chemistry` opens that mode. **Life** looks for the word's past: play it, ask for one generation **Further back**, or **Grow a garden of Eden** (`/labs/flicker-field#life`, `#life=eden`, and `#life=eden-7` for a certain one).
- **Sense Grid.** Press or drag over the dots to read the schedule behind each one, and switch off a rule to see the shortest way for things to go wrong. In **One network** two people draw until you do: drag over a copy, or walk to it and use the arrow keys, <kbd>Space</kbd> and <kbd>1</kbd> to <kbd>4</kbd>, and cut the line with **Partition the network**. The link `/labs/sense-grid#orders=one` opens that mode.
- **Sonic Orbit.** A mouse or pen moving over the stage tilts the ring. Type a word, and press **Sing the word** to hear it and see it light up from what is heard. **One note** makes a hum of it, **Score underneath** plays the two together, and **Save as WAV** writes the three seconds to a file for any spectrogram you like. Choose **Score** for the synthesiser; the link `/labs/sonic-orbit#sung=no` opens it.
- **Relay.** Type a word and watch it go down the line. Wipe over a picture with a finger or a mouse, or press **Wipe**; move an engine up or down, or leave it out; then send the word round again, or press **Until it cannot be read**. The link `/labs/relay#word=2026` holds a word.
- **Pieces.** Type a word, or choose **A drawing** and draw with a mouse, a finger or the arrow keys and <kbd>Space</kbd>. Press a poster to let it happen and again to go back. **Save poster** gives the PNG with the cause in it, and dropping that file anywhere on the page opens it. **Damage** spoils the cause by degrees. The link `/labs/pieces#word=2026` holds a word.

In those ten labs the controls sit in the Parameters panel next to the stage, or under it below 64&nbsp;rem (1,024&nbsp;px); [Accessibility](#-accessibility) says how each is operated. Sonic Orbit has two exceptions: its **Sing the word** button, which is **Play generative score** in Score, sits on the stage, and the step cells of the score sit below the Instrument. Quantum Docs has no stage: drag or key any number in its prose. A blue one is an input. A black one is an answer, and the panel below the prose shows what moved to give it, holds the inputs and keeps the answers you name, and asks for a word such as "over budget". Edit each formula in the source panel, and take a change back with **Undo**.

A word typed in one lab is there in the next one that takes a word, however you get to it. **Same word in**, under the field, lists them.

**Reset** restores the defaults listed in [Reference](#-reference) and forgets the word; Sonic Orbit keeps its current seed.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Architecture

_Behind every lab stand the same five layers and one rule: each layer depends only on the layers beneath it._

Engines import nothing from Svelte (`grep -rn svelte src/lib/engine` finds nothing), and components make no WebGL calls: they use the scene interface they receive. The block diagram shows the five layers, top to bottom: routes; the `Instrument` frame and its controls, and `registry.ts`; the eighteen engines; the shared core (`gl/`, `surface.ts`, `desk.ts`, `color.ts`, `random.ts`); and the browser platform.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93", "nodeTextColor": "#ffffff", "textColor": "#ffffff"}, "themeCSS": ".label, .label p, .label span, .nodeLabel { color: #ffffff !important; fill: #ffffff !important; }"}}%%
block-beta
  columns 48
  routes["Routes · pages, robots.txt, sitemap.xml, search.json"]:48
  space:48
  inst["Instrument · Range · Toggle · Segmented"]:24 reg["registry.ts · one import() per lab"]:24
  space:48
  optics["optics"]:6 shadow["shadow"]:6 hologram["hologram"]:6 soft["soft"]:6 fold["fold"]:6 linkage["linkage"]:6 bone["bone"]:6 writer["writer"]:6
  fluid["fluid"]:5 tissue["tissue"]:5 life["life"]:5 reaction["reaction"]:5 audio["audio"]:5 glyph["glyph"]:5 swarm["swarm"]:5 gas["gas"]:4 crdt["crdt"]:5 calc["calc"]:4
  space:48
  gl["gl/ · programs, targets, passes"]:14 surface["surface.ts · canvas lifecycle"]:12 desk["desk.ts · workers"]:10 color["color.ts · random.ts"]:12
  space:48
  platform["WebGL2 · Web Audio · Workers · OffscreenCanvas · BroadcastChannel · Observers"]:48
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  class routes ink
  class inst,reg accent
  class optics,shadow,hologram,soft,fold,linkage,bone,writer,fluid,tissue,life,reaction,audio,glyph,swarm,gas,crdt,calc violet
  class gl,surface,desk,color azure
  class platform ink
```

<sub>Colour key for the diagrams in this section: blue, components and the main thread; violet, lab engines; azure, the shared core; dark grey, routes, content and platform; grey, `$modules` and the build's output. In an engine's own diagrams, colour only groups related nodes, and every node is named.</sub>

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/layers-dark.svg">
  <img src="docs/media/diagrams/layers-light.svg" width="100%" alt="Layer diagram: routes on top; the Instrument frame and its controls, and registry.ts, below; then the eighteen engines optics, shadow, hologram, soft, fold, linkage, bone, writer, fluid, tissue, life, reaction, audio, glyph, swarm, gas, crdt and calc; then gl, surface.ts, desk.ts, color.ts and random.ts; and the platform APIs at the bottom.">
</picture>

</details>

At run time the work spreads over five execution contexts, four in each tab plus the other tabs. The diagram shows what each context runs and what travels between them:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart LR
  accTitle: Five execution contexts at run time
  accDescr: The main thread, which runs the UI, the CRDT and the formula sheet, sends work to the GPU (glass, bone, fluid, cells, orbits, drums, tree), the audio thread (the Web Audio graph) and module workers, which do the searches: for a glass, a bone, a fold, a pairing, seeds, drums, a sound, every order or a proof. Over a BroadcastChannel it exchanges messages with other tabs.
  tabs["Other tabs<br/>the same Sense Grid"]:::ink
  subgraph Tab["One browser tab"]
    main["Main thread<br/>UI · CRDT · formula sheet"]:::accent
    gpu["GPU<br/>glass · bone<br/>fluid · cells<br/>orbits · drums<br/>tree"]:::violet
    audio["Audio thread<br/>Web Audio graph"]:::violet
    worker["Module workers<br/>the searches: glass,<br/>bone, folds, pairs,<br/>seeds, drums, sound,<br/>orders, proofs"]:::violet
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
  <img src="docs/media/diagrams/contexts-light.svg" width="100%" alt="Execution contexts: the main thread (UI, CRDT, formula sheet) sends work to the GPU (glass, bone, fluid, cells, orbits, drums, tree), the audio thread (Web Audio graph) and module workers (the searches for glass, bone, folds, pairs, seeds, drums, sound, orders and proofs), and exchanges messages with other tabs over a BroadcastChannel.">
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

A lab page knows only a slug. Its `load` awaits the lab's own chunk, so the prerendered HTML already holds the whole instrument and **nothing moves when the engine starts**. On 2027-01-02 all thirteen pages, the Relay and the Pieces among them, kept their height to the pixel at 1,280 × 900, 1,920 × 1,080 and 390 × 844, with JavaScript off and on. A test in [`performance.test.ts`](tests/performance.test.ts) holds them to it.

If the device lacks a capability, the lab explains why instead of showing a blank stage. If the browser takes the GPU context away, the lab says it is paused and starts again when the context returns.

<details>
<summary><b>What happens when a lab opens</b></summary>

<br>

The sequence diagram opens Holo Cascade, from the prerendered page to its frame loop:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Opening a lab page
  accDescr: The prerendered page paints first, with the whole instrument in it, while registry.ts imports the lab chunk, 17.7 kB gzip of its own for Holo Cascade. The page hydrates in place at the same height. The chunk probes WebGL2. If a capability is missing it shows a written explanation; otherwise createSurface observes size, visibility, theme and motion and calls the scene's frame every visible frame. If the GPU context is lost, the lab shows that it is paused and builds a new scene when the context returns.
  autonumber
  participant V as Visitor
  participant P as labs/[slug] page
  participant G as registry.ts
  participant C as Lab chunk
  participant S as createSurface
  V->>P: open /labs/holo-cascade<br/>prerendered HTML<br/>paints first
  Note over P: the whole<br/>instrument is there
  P->>G: load() calls<br/>experiments[slug]()
  G-)C: import()<br/>its own chunk,<br/>17.7 kB gzip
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

| Lab                                 | You ask for                                        | The engine finds                          | Then it checks, forwards                                                       |
| ----------------------------------- | -------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------ |
| [Relay](#relay)                     | the picture that the engine before made            | a cause for it, six times over            | each cause, run; and a reader who does not know the word                       |
| [Pieces](#pieces)                   | a word or a drawing, and any poster made here      | the cause, written into the picture       | the cause, read back and run; damaged by degrees until it is lost              |
| [Caustic Lens](#caustic-lens)       | light in this word                                 | the relief of a pane of glass             | rays traced through the pane                                                   |
| Caustic Lens, a solid               | up to three words, one from each side              | one solid on a turntable                  | the shadows of its triangles, laid over the words                              |
| Caustic Lens, a hologram            | up to nine words, by colour and by distance        | the relief of a pane of glass             | its waves, added up one by one                                                 |
| [Hang True](#hang-true)             | gel that hangs as this word                        | the wrong shape to cast each letter in    | the same gel, hung up by a search that is not told of the word                 |
| [One Cut](#one-cut)                 | a sheet that one straight cut frees this word from | the folds, and the order of all layers    | the knife, through every layer; and a search for paper that goes through paper |
| [Nine Points](#nine-points)         | a pen that goes through these nine points          | all 1,442 families of machines            | each machine, run once round by the lengths of its bars                        |
| [Bone Script](#bone-script)         | a word that carries this weight                    | the bone between its letters              | the plate, solved again on a finer grid, and a floor under every other shape   |
| Bone Script, by cams                | a machine that writes this word                    | three cams                                | the finished edges, turned once                                                |
| [Holo Cascade](#holo-cascade)       | ink in this word                                   | the forces on a fluid, step by step       | the fluid, run with those forces                                               |
| [Flicker Field](#flicker-field)     | cells that become this word                        | the one rule they all follow              | the word, grown from a cell for each letter                                    |
| Flicker Field, Life                 | what this word was before                          | a pattern four generations older          | the Game of Life                                                               |
| Flicker Field, Chemistry            | this word, grown by two chemicals                  | a few seeds                               | the same chemistry, run from the seeds alone                                   |
| [Sonic Orbit](#sonic-orbit), A word | a sound that looks like this word                  | its 24,576 samples                        | the same picture, taken from what goes to the speakers                         |
| [Glyph Suite](#glyph-suite)         | grains that stand in this word                     | the shortest way for all of them together | every other way, by a price for each place                                     |
| Glyph Suite, Drum                   | a chord from each letter                           | the outline of the letter                 | the drum equation, solved again on a finer grid                                |
| Glyph Suite, Marbles                | marbles that end up as this word                   | a gas, 4,000 steps earlier                | the laws of motion, to the last bit                                            |
| [Sense Grid](#sense-grid)           | an order that breaks it                            | the shortest schedule that does           | the same schedule, on replicas that live all through it                        |
| [Quantum Docs](#quantum-docs)       | this answer                                        | the smallest change to the inputs         | the document, recomputed                                                       |

The word itself goes from lab to lab: type it in one, and the line **Same word in** under the field leads to the other materials it can be made of. It travels in the address, after the `#`, as in `/labs/holo-cascade#word=LIGHT`, so a link or a reload keeps it and the server is never sent it ([`word.ts`](src/lib/components/labs/word.ts), [`word.test.ts`](tests/word.test.ts)).

- [**Surface**](#surface): one lifecycle for every live canvas
- [**GL toolkit**](#gl-toolkit): one WebGL2 toolkit for every GPU scene
- [**Caustic Lens**](#caustic-lens): a glass solved for the light it throws, a solid solved for its shadows, and a pane that writes nine words
- [**Hang True**](#hang-true): letters of soft gel, cast so that their own weight pulls them right
- [**One Cut**](#one-cut): a sheet of paper folded so that one straight cut frees a word
- [**Nine Points**](#nine-points): all machines of four bars whose pen goes through nine points, and which of them work
- [**Bone Script**](#bone-script): a word that carries a weight, with a floor under every other shape, and a machine that writes it
- [**Holo Cascade**](#holo-cascade): ink that flows into any word, by a fluid solver run through its own adjoint
- [**Flicker Field**](#flicker-field): cells that grow into your word, heal when cut and are taught while you watch, the past of a word in the Game of Life, and the seeds that chemistry grows into one
- [**Sonic Orbit**](#sonic-orbit): a sound whose spectrogram is your word, and a score that holds its rhythm through main-thread stalls
- [**Glyph Suite**](#glyph-suite): grains on the shortest way to a word, marbles that run back to it, and letters that ring as drums
- [**Sense Grid**](#sense-grid): two replicas that agree over a bad network, and a search for any order that breaks them
- [**Quantum Docs**](#quantum-docs): a document whose numbers are formulas
- [**Relay**](#relay): one word through six engines, none of which is told what it says
- [**Pieces**](#pieces): six posters that hold the cause of a word, and let it happen

| Module                                                                                     | Lines¹ | Shaders | Unit tests² |
| ------------------------------------------------------------------------------------------ | -----: | ------: | ----------: |
| [core](#surface)<br><sub>surface, colour, random, workers</sub>                            |    651 |       0 |          22 |
| [gl](#gl-toolkit)<br><sub>shared by the GPU labs</sub>                                     |    887 |       3 |           5 |
| [optics](#caustic-lens)<br><sub>Caustic Lens, the glass</sub>                              |  1,467 |       6 |           9 |
| [shadow](#caustic-lens)<br><sub>Caustic Lens, the solid</sub>                              |  1,723 |       5 |          15 |
| [hologram](#caustic-lens)<br><sub>Caustic Lens, the hologram</sub>                         |  1,706 |       8 |          18 |
| [soft](#hang-true)<br><sub>Hang True</sub>                                                 |  3,218 |       7 |          42 |
| [fold](#one-cut)<br><sub>One Cut</sub>                                                     |  4,761 |      10 |         125 |
| [linkage](#nine-points)<br><sub>Nine Points</sub>                                          |  3,087 |       4 |          39 |
| [ground](#one-cut)<br><sub>planes, outlines, meshes and logic, under six of the labs</sub> |  2,052 |       0 |          38 |
| [bone](#bone-script)<br><sub>Bone Script, the plate</sub>                                  |  1,865 |       1 |          18 |
| [writer](#bone-script)<br><sub>Bone Script, the machine</sub>                              |  1,665 |       0 |          18 |
| [fluid](#holo-cascade)<br><sub>Holo Cascade</sub>                                          |  2,439 |      32 |           7 |
| [tissue](#flicker-field)<br><sub>Flicker Field, the cells</sub>                            |  1,577 |      12 |          11 |
| [life](#flicker-field)<br><sub>Flicker Field, the past</sub>                               |  1,205 |       2 |          13 |
| [reaction](#flicker-field)<br><sub>Flicker Field, the chemistry</sub>                      |    293 |       3 |           — |
| [audio](#sonic-orbit)<br><sub>Sonic Orbit</sub>                                            |  1,730 |       3 |          26 |
| [swarm](#glyph-suite)<br><sub>Glyph Suite, the grains</sub>                                |      0 |       0 |           0 |
| [glyph](#glyph-suite)<br><sub>Glyph Suite, the drums</sub>                                 |      0 |       0 |           0 |
| [gas](#glyph-suite)<br><sub>Glyph Suite, the marbles</sub>                                 |    825 |       4 |          12 |
| [commission](#pieces)<br><sub>Pieces, one question for all and the stages</sub>            |  1,620 |       0 |          44 |
| [works](#pieces)<br><sub>Pieces, the file that holds its cause</sub>                       |    397 |       0 |          12 |
| [relay](#relay)<br><sub>Relay</sub>                                                        |  1,019 |       0 |          26 |
| [crdt](#sense-grid)<br><sub>Sense Grid</sub>                                               |  1,030 |       4 |          45 |
| [calc](#quantum-docs)<br><sub>Quantum Docs</sub>                                           |  1,688 |       0 |          59 |

<sub>¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's code-only figure is 34,354 (see [Codebase](#-codebase)).<br>² Vitest cases after parameterised tests expand: `color.ts` has 6, `random.ts` 4, `desk.ts` 9 and `surface.ts` 3; the 4 search tests, the 3 on page data, the 3 on what the labs remember and the 6 on which engine may use which sit outside `src/lib/engine`. The fluid row includes `reference.ts`, 218 lines of float64 solver that only the tests and [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) run. The colophon counts `it()` blocks instead (481). [What the tests do not cover](#not-covered) lists the untested files, and the Tests line of each topic's file in [`docs/deep`](docs/deep) names its browser tests.</sub>

Each topic below is a short form: what it does, its most important source files, a picture or a diagram, its strongest figures and its limits. The equations, the structure, the costs and all tests are in a file of its own in [`docs/deep`](docs/deep), linked under **In full**. Longer notes with citations are in [`engines.md`](docs/engines.md), and the decisions are in [`docs/adr`](docs/adr).

### Surface

_One function, `createSurface`, owns sizing, scheduling, sleeping and preference handling for every live canvas, and leaves a scene only to draw._

**Source.** [`surface.ts`](src/lib/engine/surface.ts) · [`color.ts`](src/lib/engine/color.ts) · [`random.ts`](src/lib/engine/random.ts)<br>
**Tests.** [`color.test.ts`](src/lib/engine/color.test.ts) · [`surface.test.ts`](src/lib/engine/surface.test.ts) · [`random.test.ts`](src/lib/engine/random.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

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

**In short.** Twenty-one live scenes need the same sizing, scheduling, sleeping and preference handling, and written twenty-one times they would drift apart. So one function does all of it, with one `requestAnimationFrame` loop per canvas, and a scene only draws. The loop sleeps when the scene's `frame` returns false. It starts again on pointer input, a resize, a theme or motion change, or a return to view. Each time step is clamped, and animated time stops while reduced motion is requested, so a scene that animates from `elapsed` honours the preference without a branch. Unit tests check when a surface sleeps, how its time steps and how fine it draws, and in the browser suite every lab canvas runs through it.

| Figure                              | Value             |
| ----------------------------------- | ----------------- |
| The longest time step               | 1/20&nbsp;s       |
| The first step after a sleep        | 1/60&nbsp;s       |
| How often the frame rate is sampled | every 500&nbsp;ms |

**Limits.** Below 20&nbsp;fps, simulated time falls behind the clock, because each step is clamped. A change of pixel ratio alone waits for the next resize.

**In full.** [How a surface works](docs/deep/surface.md): the equations of its clock, the backing store, and the colour and random helpers.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### GL toolkit

_Ten labs share one WebGL2 toolkit instead of a 3D library._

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

**In short.** Every lab but Quantum Docs draws on the GPU, and needs only programs, render targets, ping-pong pairs, full-screen passes and a way back from a lost context. That is little enough to write by hand, so nothing is hidden behind a library. `createGL` probes the context before any scene runs, and a missing capability becomes a sentence that the lab shows. A shader that does not compile quotes its failing line with its neighbours. When the browser takes the context away, `mountScene` destroys the scene and creates a new one once it is back, with the parameters it had. Unit tests check the quoted line and the way back, and a browser test takes the context from eight labs and returns it.

| Figure                            | Value                        |
| --------------------------------- | ---------------------------- |
| The toolkit itself, `gl/index.ts` | 478 lines that are not blank |
| Layers that one pass can write    | up to eight                  |
| Uniform locations                 | looked up once, at link time |

**Limits.** The simulation's state lives on the GPU, so after a lost context the fluid and the pattern start over. If the browser never gives the context back, the lab stays paused until the visitor reloads it.

**In full.** [How the GL toolkit works](docs/deep/gl-toolkit.md): the probe, the details of passes, layers and errors, and what each test covers.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Caustic Lens

_Light in the shape of a word, three ways: through a pane of clear glass that bends it into the letters, around one solid that casts another word each time it turns, or through a flat pane that holds the waves up until they meet as nine words._

**Source.** [`transport.ts`](src/lib/engine/optics/transport.ts) · [`carve.ts`](src/lib/engine/shadow/carve.ts) · [`search.ts`](src/lib/engine/hologram/search.ts)<br>
**Tests.** [`optics.test.ts`](src/lib/engine/optics/optics.test.ts) · [`shadow.test.ts`](src/lib/engine/shadow/shadow.test.ts) · [`hologram.test.ts`](src/lib/engine/hologram/hologram.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/shadow-turns-dark.webp">
  <img src="docs/media/shadow-turns-light.webp" width="100%" alt="The same solid three times, each time turned by 60° on its table. It looks like a thicket of white posts. Its shadow on the wall reads LIGHT, then SHADE, then GLASS.">
</picture>
<br><sub>One solid at 0°, 60° and 120°. The scene holds triangles and a lamp, and no word.</sub>
</div>

The flowchart shows the way from three words to one solid, and the check that lays its shadows over them:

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

**In short.** You name the words, and the page looks for the object that makes them out of light. For the solid, every word forbids cells of a block; what is left is the largest solid there can be, the letters move until the words agree, a word that leaves the others no ground gets posts, and the rest is peeled to the bone. Where a word still loses more than 4%, the page says so. For the glass, optimal transport says where each ray must land, and Snell's law turns that into a slope. For the hologram, every square of a flat pane is etched to its own depth, until nine words stand on the card, by colour and by distance. Each is then checked forwards: the shadows of the finished triangles are laid over the words, rays are traced through the glass, and the waves are added up one by one.

| Figure                                             | Value                                                                               |
| -------------------------------------------------- | ----------------------------------------------------------------------------------- |
| The shadows of LIGHT, SHADE and GLASS in one solid | 99.5%, 99.1% and 99.1% of the letters dark; cut out plainly, 95.4%, 96.9% and 88.2% |
| The light of a glass, sixteen words                | correlation 0.996 in the median; the plain way, 0.23                                |
| Nine words in one hologram                         | 5.4–8.7 times as bright as the card beside them, in the median                      |
| To find them, on a busy Apple M4                   | solid 2.4–11.6&nbsp;s, glass 1.7&nbsp;s in the median, hologram 2.2–5.5&nbsp;s      |

**Limits.** No solid has been printed and no pane made yet. Something dark is always left beside the letters of a shadow, some sets of words forbid each other too much, and the depth of a hologram has to be right to about 5%.

**In full.** [How Caustic Lens works](docs/deep/caustic-lens.md): [the solid](docs/deep/caustic-lens.md#how-the-solid-works), [the hologram](docs/deep/caustic-lens.md#how-the-hologram-works) and [the glass](docs/deep/caustic-lens.md#how-the-glass-works), each with its formulas, costs, tests and limits.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Hang True

_Letters of soft gel, each cast as the one wrong shape that its own weight pulls right, and hung between two polarisers that show where the weight is._

**Source.** [`rubber.ts`](src/lib/engine/soft/rubber.ts) · [`rest.ts`](src/lib/engine/soft/rest.ts) · [`swing.ts`](src/lib/engine/soft/swing.ts)<br>
**Tests.** [`soft.test.ts`](src/lib/engine/soft/soft.test.ts) · [`mesh.test.ts`](src/lib/engine/ground/mesh.test.ts) · [`hang.test.ts`](tests/hang.test.ts)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hang-worlds-dark.webp">
  <img src="docs/media/hang-worlds-light.webp" width="100%" alt="The same five pieces of gel three times, with the word JELLY drawn in thin outline behind them. At the top, without weight, they are clear, and J, E and both Ls are bent far to the side: each L looks like a V with a broken arm. In the middle, on the Moon, they hang a little lower, and bands of colour run down their stems. At the bottom, on Earth, they fill the outlines, and read JELLY in dense bands of colour.">
</picture>
<br><sub>One cast, three places: without weight, on the Moon and on Earth. The top row is what the moulds look like.</sub>
</div>

The flowchart shows the way from a letter to its mould, the three tests it has to pass there, and what becomes of it when it is let go:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From a letter to its mould, and back
  accDescr: In a worker, a letter is cut into curved triangles. The search asks which shape the letter must have been made in, so that it is at rest as the letter under its own weight, for a third of the weight, then more, then all. The mould is tested: it must not go through itself, the letter must not lean out of its plane, and what was cast, hung up by a search that does not know the letter, must come back to it. If one test fails, the gel gets firmer by a quarter and the search begins again. Then the cast letter is let go, swings in time, and comes to rest. Its stresses become the colours on screen, and on request the mould is worked out again with finer triangles and saved as an STL file.
  letter(["a letter<br/>cut into triangles"]):::ink
  subgraph S["Backwards · find the mould"]
    direction LR
    load["Which shape sags into it?<br/>for a third of the weight,<br/>then more, then all"]:::violet --> test{"Free of itself? Upright?<br/>Does it hang back?"}:::violet
    test -. "no: a gel that is<br/>firmer by a quarter" .-> load
  end
  subgraph F["Forwards · let it go"]
    direction LR
    swing["It falls and swings,<br/>step by step,<br/>until it is still"]:::accent --> light["Its stress turns<br/>the light that<br/>goes through it"]:::accent
  end
  letter --> S --> mould[("the mould, on screen<br/>and, worked out finer, as STL")]:::ink
  mould --> F --> word(["the word again,<br/>in colour"]):::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#5b5c63,stroke:#8b8c93,color:#ffffff
```

**In short.** Cast an L in soft gel, hang it by its top, and its foot drops far below the line. So the lab turns the usual question round: the resting shape is known, for it is the letter, and the shape it was made in is not. Newton's method finds it, from the balance between the stretch of the gel and its weight. Every mould then has to pass three tests: it must not go through itself, the letter must not lean out of its plane, and what was cast, hung up by a search that is never told of the letter, must come back to it. Then the letters are let go, swing and come to rest as the word.

| Figure                                                     | Value                               |
| ---------------------------------------------------------- | ----------------------------------- |
| The mould of an L, 150&nbsp;mm high, in gel of 28&nbsp;kPa | 123&nbsp;mm wrong                   |
| What was cast hangs as the letter                          | all 79 pieces, to 7 × 10⁻¹²&nbsp;mm |
| The moulds of JELLY, on an Apple M4                        | 3.9&nbsp;s                          |

**Limits.** No mould has been cast in real gel yet. A letter moves in its own plane only, and letters pass through each other when one is pulled.

**In full.** [How Hang True works](docs/deep/hang-true.md): the energy of the gel, the three tests, the swing, the colours, the saved mould and its proof.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### One Cut

_Type a word, and the page folds a sheet of paper so that all edges of all letters lie on one line. One straight cut, and the word falls out._

**Source.** [`creases.ts`](src/lib/engine/fold/creases.ts) · [`corridors.ts`](src/lib/engine/fold/corridors.ts) · [`cut.ts`](src/lib/engine/fold/cut.ts)<br>
**Tests.** [`fold.test.ts`](src/lib/engine/fold/fold.test.ts) · [`letters.test.ts`](src/lib/engine/fold/letters.test.ts) · [`motion.test.ts`](src/lib/engine/fold/motion.test.ts)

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

**In short.** It is proven that every shape with straight edges can be freed by one straight cut, if the sheet is folded right. This lab finds those folds for the word you type, and the order in which a hundred layers of paper lie. All edges move sideways at one speed, and a fold where two of them meet brings one onto the other; plumb lines from the corners make the sheet lie flat. The order of the layers is read off the sheet by walking around its walls, and a SAT solver finds it where that walk has no beginning. Then a knife goes through every layer, and what it cut is unfolded and held against the word. A second check takes the folded sheet apart into strips and looks for paper that goes through paper.

| Figure                                                    | Value                                             |
| --------------------------------------------------------- | ------------------------------------------------- |
| Common nouns that fold, of 50 in English and 50 in Korean | all 50, and 47                                    |
| Outlines drawn by lot, with 5 to 12 corners               | 172 by the skeleton alone, and all 200 with disks |
| Layers that the knife meets, for 36 words                 | 38 to 281                                         |
| From the word to the first frame, on an Apple M4          | 1.9&nbsp;s in the median                          |

**Limits.** The theorem is about a sheet without thickness: no word has been folded from paper yet, and a hundred layers would be as thick as a book. Some words find no folds, and the lab says so. On the way to the fold the sheet passes through itself and gives.

**In full.** [How One Cut works](docs/deep/one-cut.md): the straight skeleton, the corridors, the second way with disks, the motion, and the figures of every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Nine Points

_Put nine points on a sheet of paper, and the page finds the machines of four bars whose pen goes through all of them: 1,442 families in all, most of them only as numbers. It says which can exist, which a motor can drive, and which can be built._

**Source.** [`count.ts`](src/lib/engine/linkage/count.ts) · [`homotopy.ts`](src/lib/engine/ground/homotopy.ts) · [`machine.ts`](src/lib/engine/linkage/machine.ts)<br>
**Tests.** [`linkage.test.ts`](src/lib/engine/linkage/linkage.test.ts) · [`homotopy.test.ts`](src/lib/engine/ground/homotopy.test.ts) · [`points.test.ts`](tests/points.test.ts)

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From nine points to a machine that can be built
  accDescr: The wish is nine points. All answers that are known for some other nine points, 1,442 of them, are led to these, each along its own path through the complex numbers. Where one is missing, its mirror or the number of the others says so, and it is led once more. Those that are real are machines. Then each machine is run. Does its pen meet all nine points without being taken apart, does it meet them in order, can a motor drive it, and do its parts get past each other? The known answers come from a count that begins with one machine that was made up, and goes round in circles until no new answer comes.
  wish(["nine points"]):::ink
  subgraph C["Once · count from nothing"]
    direction LR
    one["One machine<br/>made up"]:::violet --> round["Led round in circles<br/>1 → 2 → 4 → … → 1,442"]:::violet
  end
  subgraph G["Backwards · all answers at once"]
    direction LR
    lead["1,442 paths<br/>from there to here"]:::violet --> miss["Is one missing?<br/>lead it once more"]:::violet
    miss --> real["Those that are real<br/>are machines"]:::violet
  end
  subgraph F["Forwards · run every machine"]
    direction LR
    pen["Does its pen come by<br/>all nine, in order?"]:::accent --> motor["Does an arm<br/>go all the way round?"]:::accent
    motor --> parts["Do its parts<br/>get past each other?"]:::accent
  end
  sheet[("the machine, turning,<br/>and its parts to cut")]:::ink
  C --> G
  wish --> G --> F --> sheet
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style C fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style G fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

**In short.** Two arms on a table and a plate that joins their ends are the simplest machine whose pen draws anything but a circle. Where the pen goes is easy to find out; the page answers the other way round, for nine points that you choose. It knows all answers for some other nine points, and leads each along its own path through the complex numbers to yours. As it is known how many have to arrive, one that is missing is noticed and led once more. Then every machine is run by the lengths of its bars alone, which knows nothing of the equations: does its pen meet the points in order, can a motor drive it, and do its parts get past each other?

| Figure                                                  | Value                                               |
| ------------------------------------------------------- | --------------------------------------------------- |
| Families of machines, counted from nothing              | 1,442 after 14 rounds                               |
| Sets of nine points by lot                              | all 1,442 arrive, for all 40                        |
| Machines made up by lot, and looked for                 | all 40 are among those found                        |
| The plain way, from 20,000 starts, for the five sets    | 76 of 84, 64 of 73, 57 of 58, 40 of 42 and 58 of 67 |
| From letting a point go to all machines, on an Apple M4 | 1.1–2.7&nbsp;s                                      |

**Limits.** Nine points by lot hardly ever belong to a machine that works. Points that lie in some special way, as on a line or a grid, have fewer answers. That the number is 1,442 was counted, not proven here, and no machine has been built from its parts yet.

**In full.** [How Nine Points works](docs/deep/nine-points.md): the equations, the count, the paths, the mirrors, what happens when the points give way, and every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Bone Script

_Hang a weight on a word and say how far it may sag: bone grows between the letters until it holds, and a proof says how little any shape could do with. Or have the word written by a machine, whose three cams the page cuts for it._

**Source.** [`grow.ts`](src/lib/engine/bone/grow.ts) · [`prove.ts`](src/lib/engine/bone/prove.ts) · [`machine.ts`](src/lib/engine/writer/machine.ts)<br>
**Tests.** [`bone.test.ts`](src/lib/engine/bone/bone.test.ts) · [`writer.test.ts`](src/lib/engine/writer/writer.test.ts) · [`machine.test.ts`](tests/machine.test.ts)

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

**In short.** A stencil falls apart, so every cut-out word needs bridges, and somebody has to say where. Here bone does: cells that work hard for what they weigh get more of it, cells that idle lose theirs, and what has grown is drawn as struts that sag just as far as you allow. Whether there was a better shape, a search cannot say, but a bound can: a second worker raises a floor under every shape there is, found or not. The outline is then solved again on a finer grid. In a second mode three cams write the word. The page finds their edges, on the smallest cams that will do. The check turns the crank once, with nothing but those edges to go by, and holds what the pen wrote against the letters as they were drawn.

| Figure                                                 | Value                                                    |
| ------------------------------------------------------ | -------------------------------------------------------- |
| The plate, against the floor                           | 1.56 to 2.80 times, and 1.79 in the median               |
| A thinner sheet and the best truss, for the same sag   | 1.24 and 1.44 times as much bone in the median           |
| The same outline on a finer grid                       | at most 2.0% apart, in all sixteen                       |
| To grow a plate, on an Apple M4                        | a median of 7.9&nbsp;s                                   |
| What the cams write, against the letters, for 18 words | 3.1% stays bare and 2.5% goes beside them, in the median |

**Limits.** No plate has been cut or loaded yet, and nobody has built a machine. Only the sag is worked out, not the strength: before you hang anything on a plate, have someone check the stress.

**In full.** [How Bone Script works](docs/deep/bone-script.md): [the plate](docs/deep/bone-script.md#how-it-works) with the proof of its floor, and [the machine](docs/deep/bone-script.md#how-the-machine-works) with its cams, its pace and its parts.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Holo Cascade

_Type a word, and a bar of ink flows into it: the lab finds the forces by differentiating its own fluid solver, live, on the GPU._

**Source.** [`inverse.ts`](src/lib/engine/fluid/inverse.ts) · [`inverse-shaders.ts`](src/lib/engine/fluid/inverse-shaders.ts) · [`writing.ts`](src/lib/engine/fluid/writing.ts)<br>
**Tests.** [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts) · [`writing.test.ts`](tests/writing.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The flowchart shows one attempt at the word. The lab makes at least 60 before the ink moves, and up to 100 in all:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: One attempt at a word, four steps
  accDescr: Step 1 runs the fluid for 24 steps from a bar of ink: add the forces, project, carry velocity and ink. Step 2 compares the last frame with the word at three blurs. Step 3 goes through the same steps from last to first: pull and scatter the blame back along the flow, project with the same passes, and read the slope of every force. Step 4 moves every force a little and returns to step 1. Once the word can be read, after 60 attempts at the earliest, the ink plays the flow.
  bar(["a bar of ink"]):::ink
  subgraph F["① Forwards · 24 steps"]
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
  L -- "after 60<br/>or more" --> play[("the ink plays")]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style C fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style L fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

**In short.** A fluid is easy to push and hard to aim. A flow here is steered by 175,104 force coefficients, and nudging them one at a time would take as many runs of the fluid for a single slope. The adjoint method gets every slope from one extra run: the same steps, last first, carry back the blame for ink that is not where the word wants it. This lab writes that run by hand for its own solver, in fragment shaders, inside the page. A float64 solver checks the derivative and the shaders, and macOS Vision reads the last frame. Where the ink gets no nearer to a word, the lab says so. In a second mode you stir the fluid yourself.

| Figure                                            | Value                                                 |
| ------------------------------------------------- | ----------------------------------------------------- |
| The adjoint, against central differences          | within 1 part in 10⁶                                  |
| Loss with as many runs of the fluid, from 1,811.6 | 29.1, where SPSA gets to 672.5 and evolution to 725.9 |
| Words that macOS Vision reads, of 22              | all 22                                                |
| An attempt, against one run of the fluid          | 2.23 times as long                                    |

**Limits.** The search ends near a word, not on it: letters keep torn edges, and a long or dense word such as WWWWWWWW does not come out. The carry does not conserve ink. The flow is two-dimensional.

**In full.** [How Holo Cascade works](docs/deep/holo-cascade.md): the adjoint, written out, why it fits in fragment shaders, the equations of Stir mode, and the figures of every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Flicker Field

_A word that grows from one cell for each letter, and grows back when you cut it. Every cell follows the same rule of 3,864 numbers, and your browser can go on teaching it. Two other parts of the lab go backwards: one finds what the word was a few generations ago in the Game of Life, the other the few seeds from which a chemical reaction grows it._

**Source.** [`rule.ts`](src/lib/engine/tissue/rule.ts) · [`cells.ts`](src/lib/engine/tissue/cells.ts) · [`past.ts`](src/lib/engine/life/past.ts) · [`search.ts`](src/lib/engine/reaction/search.ts)<br>
**Tests.** [`tissue.test.ts`](src/lib/engine/tissue/tissue.test.ts) · [`life.test.ts`](src/lib/engine/life/life.test.ts) · [`reaction.test.ts`](src/lib/engine/reaction/reaction.test.ts)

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

**In short.** No cell in a hand knows what a hand looks like, and yet a hand comes out. This lab asks how little a cell has to know for a word to do the same. Every cell looks at itself and its eight neighbours and follows one small network. Nobody writes that rule: it is found by the slope of the result to every number in it, carried back step by step on the GPU, and the page can go on teaching it. **Life** asks the other way round, what the word was before: a SAT solver written from scratch finds a past, and the plain rule runs it forwards. Where a pattern has no past at all, a second program checks the proof. **Chemistry** sows a few short scratches in a dish, lets a reaction run for 450 steps, carries back what is wrong, and moves the scratches until the word grows out of them.

| Figure                                           | Value                                              |
| ------------------------------------------------ | -------------------------------------------------- |
| The rule, for 40 signs                           | 3,864 numbers, 7.7&nbsp;kB                         |
| Fourteen words of those signs, off their drawing | a median of 7.5% when grown, 10.2% once healed     |
| Until a word stands, on an Apple M4              | 2.0&nbsp;s                                         |
| Gardens without a past                           | 24, each with a proof that a second program checks |
| Letters that grow from the seeds found           | 88.5% alike, and 64.8% from seeds laid by a rule   |

**Limits.** A wound heals only from what is left around it: a letter that is cut out whole stays away. For a word, that no further past was found is no proof that there is none. The seeds lie along the strokes, so a person can guess the word from them.

**In full.** [How Flicker Field works](docs/deep/flicker-field.md): [the cells](docs/deep/flicker-field.md#how-it-works) and how they are taught, [the past](docs/deep/flicker-field.md#how-the-past-is-found) with its solver and its proofs, and [the seeds](docs/deep/flicker-field.md#how-the-seeds-are-found).

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sonic Orbit

_A sound whose spectrogram is the word you type, found by the page and heard back from its own synthesiser; under it, a generative score whose rhythm holds through main-thread stalls of up to 95&nbsp;ms._

**Source.** [`picture.ts`](src/lib/engine/audio/picture.ts) · [`find.ts`](src/lib/engine/audio/find.ts) · [`engine.ts`](src/lib/engine/audio/engine.ts)<br>
**Tests.** [`find.test.ts`](src/lib/engine/audio/find.test.ts) · [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) · [`sonic.test.ts`](tests/sonic.test.ts)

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

This is ffmpeg's view of LIGHT, on every pitch and on one note:

<img src="docs/media/sonic-ffmpeg.webp" width="100%" alt="Two spectrograms drawn by ffmpeg, white on black. Both read LIGHT in heavy capitals. In the upper one the letters are filled with fine ripples; in the lower one they are ruled in 22 level lines, one for each overtone.">

**In short.** A spectrogram is the picture of a sound: time across, pitch upwards, brighter where it is louder. The lab opens on **A word**, which draws that picture first and looks for a sound that has it. It is shown in silence until you press **Sing the word**. No formula leads back, since the picture drops all phases, so the samples are moved together until theirs comes near. The holes in the letters are what every sound must leave out, and they walk to their places by themselves. What lights up while the word plays is worked out again from the samples on their way to the speakers. The **Score**, the second mode, plays without a word: a timer looks ahead on the audio clock and schedules each step at an exact time, so a busy page does not break the rhythm.

| Figure                                                              | Value                                      |
| ------------------------------------------------------------------- | ------------------------------------------ |
| The least that an endless sheet can miss, by the best lattice known | 37.1%                                      |
| Eight words found, off the drawing                                  | every pitch 35.4–37.5%, one note 4.0–10.3% |
| The classic way by Griffin and Lim, with as many rounds             | every pitch 38.8–40.3%, one note 7.3–14.9% |
| To find a sound on every pitch, on a busy Apple M4                  | 3.6–5.2&nbsp;s                             |
| A stall that the score survives                                     | up to 95&nbsp;ms                           |

**Limits.** A sound on every pitch sounds like a rush of water, and not like a voice. Eight letters are all that fit. What a speaker, a room and a microphone do to the word is not measured.

**In full.** [How Sonic Orbit works](docs/deep/sonic-orbit.md): why a sound has holes, the search, the two clocks, the rhythms and orbits, the audio graph and every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Glyph Suite

_Every letter becomes a drum: the page works out the pitches that the letter's own shape can sound. Ask for a chord, and it works out the shape instead. In two other modes thousands of grains go from word to word with the least way in all, and marbles fly apart and come together again as the word, by the laws of motion alone._

**Source.** [`membrane.ts`](src/lib/engine/glyph/membrane.ts) · [`tune.ts`](src/lib/engine/glyph/tune.ts) · [`pairs.ts`](src/lib/engine/swarm/pairs.ts) · [`gas.ts`](src/lib/engine/gas/gas.ts)<br>
**Tests.** [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) · [`tune.test.ts`](src/lib/engine/glyph/tune.test.ts) · [`swarm.test.ts`](src/lib/engine/swarm/swarm.test.ts) · [`gas.test.ts`](src/lib/engine/gas/gas.test.ts)

The lab has three modes: Swarm, which opens first, Marbles and Drum. The flowchart shows Drum, which solves a word once and then only adds up what it found:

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

**In short.** The shape of a drum fixes its pitches, so every letter has a sound that nobody composed. The page solves each letter as a skin held still along its outline, and a count of signs shows whether any pitch was missed. Ask for a chord, and it goes backwards: every pitch has a slope against each point of the outline, and the letter swells as little as will do. In **Swarm**, 2,400 grains go from one word to the next, and an auction finds who goes where so that all ways together are as short as they can be. Its prices prove it, and no two ways cross. In **Marbles** the word is run into the past until it is a gas to the eye. Places are whole numbers and a push is rounded once, before anything is added, so nothing is lost on the way back, and every marble is compared with its place in the word.

| Figure                                              | Value                                             |
| --------------------------------------------------- | ------------------------------------------------- |
| Pitches, against a square and a disc                | the lowest within 0.01%, the first 20 within 0.2% |
| Letters bent into a chord, in 22 words              | within 2 cents in 21 words, and one A at 15       |
| To solve a word, on an Apple M4                     | a median of 0.5&nbsp;s                            |
| Ways that cross, for 2,400 grains that become Mk.01 | 0, and 78,754 where each takes the nearest place  |
| Marbles that come back, in each of eight words      | all of 278–1,499                                  |

**Limits.** The skin is ideal, and only the three lowest pitches are tuned, so a bent letter sounds like a drum with a chord in it, not like an organ. For the grains the way is least, and not the time. A gas that becomes a word exists only because it was made from the word.

**In full.** [How Glyph Suite works](docs/deep/glyph-suite.md): [the drums](docs/deep/glyph-suite.md#how-it-works), from the matrix to the chord, [the grains](docs/deep/glyph-suite.md#how-the-swarm-pairs-its-grains) with their auction and its proof, and [the marbles](docs/deep/glyph-suite.md#how-the-marbles-come-together).

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sense Grid

_Collaboration has to survive bad networks: here you make the network lossy, slow or partitioned and watch two replicas agree anyway, then try every order there is and see which rules they owe it to._

**Source.** [`hlc.ts`](src/lib/engine/crdt/hlc.ts) · [`lww.ts`](src/lib/engine/crdt/lww.ts) · [`check.ts`](src/lib/engine/crdt/check.ts)<br>
**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) · [`check.test.ts`](src/lib/engine/crdt/check.test.ts) · [`orders.test.ts`](tests/orders.test.ts)

The sequence diagram shows both replicas writing the same cell during a partition, then agreeing after it:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}, "sequence": {"actorMargin": 30, "messageAlign": "left", "mirrorActors": false}}}%%
sequenceDiagram
  accTitle: Two replicas agree after a partition
  accDescr: During a partition the network holds every message. Replica A writes blue at cell 3,4, and replica B writes red there with a later stamp. After heal, B receives the older blue and keeps red, and A receives the newer red and takes it. No cell then differs between them.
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
  Note over A,B: no cell differs: converged
```

**In short.** Two people can edit the same cell while the network between them is down, and both replicas must later reach one answer, with no server to decide it. Every entry carries a stamp from a hybrid logical clock, and a merge keeps the entry with the greater stamp. Messages that come twice or late therefore change nothing, and a lost one only delays the answer until the whole state is sent again. **One network** shows it with two copies of one picture. But one run only shows that they agreed this time; **Every order**, which opens first, asks whether they always do. It plays every schedule of a few writes on the same code that the lab runs, nearest first, and the shortest one that fails is played again on live replicas. Switch off one of three rules, and it shows what the rule was for.

| Figure                                          | Value                                      |
| ----------------------------------------------- | ------------------------------------------ |
| Every order, its first question, on an Apple M4 | 130,169 states and 548,640 moves in 0.9 s  |
| The same, trying each schedule by itself        | 165,399,432 moves                          |
| Without clocks that learn from messages         | wrong after 3 moves, in 18 of 402 states   |
| Without names that settle a tie                 | wrong after 4 moves, in 28 of 2,672 states |

**Limits.** The last writer wins, so one of two concurrent writes to a cell is lost. Every order proves what it says only within its bounds: one cell, at most three replicas, four writes and three times of day, and a million states.

**In full.** [How Sense Grid works](docs/deep/sense-grid.md): the clock and its stamp, loss and repair, the classes, the search and its two properties, and every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Quantum Docs

_A document whose numbers are formulas, and which runs both ways: drag an input and the answers follow, or drag an answer and the inputs move, by as little as will do._

**Source.** [`sheet.ts`](src/lib/engine/calc/sheet.ts) · [`ask.ts`](src/lib/engine/calc/ask.ts) · [`interval.ts`](src/lib/engine/calc/interval.ts)<br>
**Tests.** [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) · [`ask.test.ts`](src/lib/engine/calc/ask.test.ts) · [`question.test.ts`](src/lib/engine/calc/question.test.ts)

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

**In short.** A model that only runs forwards answers the wrong question: one wants to know what would have to change for the page to land in a second. Forwards, a changed input recomputes only the cells that depend on it, once each. Backwards, the formulas behind an answer are unrolled into a tape, and one sweep back gives the slope against every input. From those the page finds the smallest change that gives the wanted answer, and the sheet evaluates it like any edit: that is the check. Ranges read the same tape and prove how far the answer can go at all.

| Figure                                | Value                                                |
| ------------------------------------- | ---------------------------------------------------- |
| The tape, against the sheet           | the same for 2,000 random formulas                   |
| One edit in a sheet of 10,111 cells   | 6 recomputed in 0.017&nbsp;ms, all in 187&nbsp;ms    |
| The slopes against 5,000 inputs       | 5.5&nbsp;ms, against 11.9&nbsp;s by nudging each     |
| Values and slopes outside their range | none, for 3,000 more                                 |
| A question about lcp, on an Apple M4  | under 1&nbsp;ms                                      |
| With answers to keep                  | about 50&nbsp;ms for one, about 300&nbsp;ms for five |

**Limits.** The ends are proven, the change is not: it is the smallest that the search found. Where a question with answers to keep finds nothing, that may be the search's failure, and the lab says so. A formula has at most 1,000 parts.

**In full.** [How Quantum Docs works](docs/deep/quantum-docs.md): the parser, the three readings of the tape, words as answers, the proof, the sheet with its 13 cells, and every check.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Relay

_Six engines pass a word on. None of them is told that it is a word: each sees the picture that the one before it made, finds what would cause it, and lets it happen._

**Source.** [`picture.ts`](src/lib/engine/relay/picture.ts) · [`stations.ts`](src/lib/engine/relay/stations.ts) · [`reader.ts`](src/lib/engine/relay/reader.ts)<br>
**Tests.** [`relay.test.ts`](src/lib/engine/relay/relay.test.ts) beside the source · [`relay.test.ts`](tests/relay.test.ts) in the browser

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/relay-dark.webp">
  <img src="docs/media/relay-light.webp" width="100%" alt="The relay's pictures, one row for each of six engines, with three pictures in each row: the cause that it found, in blue, what came of it, and what comes of the picture itself when that is taken for the cause. Machine: the outlines of three cams, and LIGHT in round strokes. Marbles: a gas of dots, and LIGHT set in marbles. Sound: a waveform, and LIGHT pierced with fine holes. Light: the relief of a pane of glass, and LIGHT as it falls on a table. Life: scattered squares, and LIGHT in square cells. Shadow: a solid on a plate, and LIGHT as its shadow. In the third column no word can be read.">
</picture>
<br><sub>In blue, what each engine found. Beside it, what came of that, which is all that the next one gets. On the right, what comes of the picture when nobody looks for a cause.</sub>
</div>

The flowchart shows one lap. The arrows between the engines carry a grey picture and nothing else:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One lap of the relay
  accDescr: The word is printed once. The Machine finds cams that write that picture. Marbles finds a gas that comes together as what was written. Sound finds a sound that looks like the marbles. Light finds a pane of glass that throws the picture of the sound. Life finds the generation before that light. Shadow finds a solid with those cells in its shadow. The shadow may go round once more. Beside each engine, the picture that it was given is also taken for the cause as it is. A reader who does not know the word reads every picture.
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
  p["The picture itself<br/>taken for the cause"]:::ink
  A -.-> p
  B -.-> p
  p --> r
  A --> r["The reader<br/>knows 67 signs,<br/>and not the word"]:::accent
  B --> r
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style B fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

**In short.** Each lab says that it finds the cause of a word, but each also knows the word. In a row there is no place for that: what an engine gets is a sheet of greys, and what came of the cause it found is all that the next one sees. A reader that knows 67 signs, and not the word, reads every picture. Each engine also shows what comes of it when nobody looks for a cause, and the picture itself is taken for one: no word. A unit test spoils each cause by hand, and what comes out is no longer alike, for all six.

| Figure                                      | Value                                            |
| ------------------------------------------- | ------------------------------------------------ |
| Eight words, read after each of six engines | the page's reader 47 of 48 right, macOS 42 of 48 |
| The picture itself taken for the cause      | one of 60 read right by the page, none by macOS  |
| How like its picture is to the one it got   | Life 88–94%, Light 98–100%                       |
| A lap of six engines, on a busy Apple M4    | 15–36&nbsp;s                                     |

**Limits.** The reader knows Latin letters, digits and a few signs. Words wear out: LIGHT lasts two laps, Quartz one, and Hello reads as Hallo after the first.

**In full.** [How the relay works](docs/deep/relay.md): what every engine finds and loses, how the reader reads, and how long each word lasts.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Pieces

_A saved poster shows what causes a word, holds it to the last bit, and says nowhere what will come of it. Whoever opens the file has to let it happen._

**Source.** [`works/pieces/coder.ts`](src/lib/engine/works/pieces/coder.ts) · [`commission/piece.ts`](src/lib/engine/commission/piece.ts) · [`harm.ts`](src/lib/engine/commission/harm.ts)<br>
**Tests.** [`coder.test.ts`](src/lib/engine/works/pieces/coder.test.ts) · [`commission.test.ts`](src/lib/engine/commission/commission.test.ts) · [`pieces.test.ts`](tests/pieces.test.ts)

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

**In short.** What a lab finds is gone when the tab is closed, and a screenshot of it proves nothing. So a piece holds the cause itself: a gas, a pane, three cams, a sound, a field of cells or a solid, written in whole numbers into the PNG that shows it. A coder guesses every bit before it comes, so that only surprise costs space. A seal over picture and cause refuses the file if one bit has changed. Press a poster, and the cause runs; a slider damages it by degrees, and a reader says how long it can still be read.

| Figure                                                            | Value                         |
| ----------------------------------------------------------------- | ----------------------------- |
| The file of a solid, against the best other program               | 61% of its bytes              |
| The file of a sound, against the best other program               | 90% of its bytes              |
| A gas with one marble put aside by a four-millionth of its radius | most words gone               |
| A pane that is still read                                         | 10&nbsp;µm off at every point |

**Limits.** A poster survives only as the file it is: a service that compresses pictures again takes the cause out. The seal finds damage, not a forger. For Cells the coder does not pay.

**In full.** [How a piece works](docs/deep/pieces.md): the coder, the seal, the six plays, the degrees of damage, and the sizes and times of every kind.

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Data model and formats

_Around the engines, the content is plain files: JSON, Markdown and MDX, read at build time with TypeScript types._

At run time the browser reads one search index, and passes CRDT sync messages from tab to tab. A page and its workers exchange jobs and news, in the form that [`desk.ts`](src/lib/engine/desk.ts) gives them.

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

There are six formats, each shown with where it lives and what one looks like.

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

**Search index.** `/search.json` is prerendered and fetched on the first <kbd>⌘</kbd>+<kbd>K</kbd>. It holds 23 entries: 9 pages, 11 labs and 3 projects. Labs and projects add `keywords`, and so would a journal entry.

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

**Worker message.** The page posts a job, and the worker answers with as many pieces of news as it has, and then that it is done or why it failed. Answers to an older job are dropped by their `id`.

```ts
{ id, job } // page → worker
{ id, news } | { id, done: true } | { id, failed: reason } // worker → page
```

**Address of a lab.** What a lab holds stands after the `#`, so that a link carries it and no server is sent it ([`address.ts`](src/lib/components/labs/address.ts)): `#word=LIGHT`, `#drum`, `#orders=one`, `#life=eden-7`, or `#word=SUN&shadow&second=MOON&third=STARS`. [Usage](#-usage) says what each opens.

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

Each lab keeps its controls in one panel on the right, or below the stage on a phone, and what they do is shown at once. What they have in common:

- **Word.** Eight labs take one, of up to eight letters, or twelve for Glyph Suite's Swarm. It travels in the address, after `#word=`.
- **Reset** brings back the defaults, and is dimmed while nothing has been changed.
- **The stage.** In many labs it can be dragged as well; [Accessibility](#-accessibility) says what does the same from the keyboard.

[`docs/parameters.md`](docs/parameters.md) lists every control of the eleven labs with its default and its range.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Performance

_The home page carries no lab engine, and opening a lab adds 28.5–102.3&nbsp;kB gzip._

The browser suite fails if a home-page script carries one of four engine markers: GLSL, the synthesiser, the formula sheet or the swarm.

> [!NOTE]
> Bytes were measured on 2027-01-02 from `npm run build` and `npm run preview` with [`measure-bundle.mjs`](docs/tools/measure-bundle.mjs). It opens the home page and each lab, records every script each one requests and gzips each file at level 9. What a lab fetches only when it needs it, such as Drum or a solver for browsers without workers, counts as the lab's own; the build's remaining scripts make up "other pages". Bytes do not depend on the machine. Frame rates do, so none are quoted as benchmarks here.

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

The home page loads 35 JavaScript files: 170&nbsp;kB uncompressed (166&nbsp;KiB), 71.0&nbsp;kB gzip. The chart shows what each lab page loads beyond the home page's files:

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
  accDescr: Beyond the 71.0 kB gzip of the home page: Pieces 102.3 kB, One Cut 82.6 kB, Caustic Lens 70.1 kB, Flicker Field 67.8 kB, Nine Points 60.6 kB, Bone Script 54.7 kB, Relay 50.3 kB, Hang True 50.1 kB, Sonic Orbit 37.4 kB, Sense Grid 34.8 kB, Glyph Suite 34.7 kB, Holo Cascade 34.2 kB, Quantum Docs 28.5 kB.
  title "JavaScript a lab loads beyond the home page (kB, gzip)"
  x-axis ["Pieces", "One", "Caustic", "Flicker", "Nine", "Bone", "Relay", "Hang", "Sonic", "Sense", "Glyph", "Holo", "Quantum"]
  y-axis "kB" 0 --> 105
  bar [102.3, 82.6, 70.1, 67.8, 60.6, 54.7, 50.3, 50.1, 37.4, 34.8, 34.7, 34.2, 28.5]
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/lab-bytes-dark.svg">
  <img src="docs/media/diagrams/lab-bytes-light.svg" width="100%" alt="Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: Pieces 102.3, One Cut 82.6, Caustic Lens 70.1, Flicker Field 67.8, Nine Points 60.6, Bone Script 54.7, Relay 50.3, Hang True 50.1, Sonic Orbit 37.4, Sense Grid 34.8, Glyph Suite 34.7, Holo Cascade 34.2, Quantum Docs 28.5.">
</picture>

</details>

Glyph Suite's Drum mode adds 22.1&nbsp;kB more when you open it. The per-lab figures overlap, because forty-seven chunks, 62.1&nbsp;kB gzip together, are shared by two or more labs. The flow diagram splits all 724.2&nbsp;kB of client JavaScript so that every byte is counted once:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/js-flow-dark.svg">
  <img src="docs/media/diagrams/js-flow-light.svg" width="100%" alt="Sankey diagram of 724.2 kB of client JavaScript, gzip: 71.0 kB for the home page and runtime, 31.6 kB for other pages and 621.6 kB of lab chunks, of which 62.1 kB is shared by two or more labs. The folded table gives every part.">
</picture>

<sub>Drawn from the measurement by [`flow.py`](docs/media/tools/flow.py). Chunk names hash differently per build, so a rebuild moves the total by a few bytes.</sub>

<details>
<summary><b>The same split as a table</b></summary>

<br>

| Part                             | kB gzip |
| -------------------------------- | ------: |
| Home page and runtime            |    71.0 |
| Other pages                      |    31.6 |
| Lab chunks                       |   621.6 |
| &emsp;Pieces                     |    82.5 |
| &emsp;shared by two or more labs |    62.1 |
| &emsp;One Cut                    |    59.6 |
| &emsp;Bone Script                |    52.7 |
| &emsp;Caustic Lens               |    50.6 |
| &emsp;Flicker Field              |    50.1 |
| &emsp;Glyph Suite, Drum included |    45.4 |
| &emsp;Hang True                  |    44.2 |
| &emsp;Relay                      |    41.5 |
| &emsp;Nine Points                |    39.4 |
| &emsp;Quantum Docs               |    32.6 |
| &emsp;Sense Grid                 |    21.7 |
| &emsp;Sonic Orbit                |    21.5 |
| &emsp;Holo Cascade               |    17.7 |

</details>

**Where the savings come from.** Each engine's own savings are under Cost in its file in [`docs/deep`](docs/deep). The site adds two more:

| Technique                                                                       | What it saves                                    |
| ------------------------------------------------------------------------------- | ------------------------------------------------ |
| One `import()` per lab, in [`registry.ts`](src/lib/components/labs/registry.ts) | you download one lab's engines, not all eighteen |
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

_656 unit tests check the maths beside the source, and 580 browser tests check the built site the way a visitor meets it._

The unit tests cover the lens and its transport, the solid and its shadows, the plate and its floor, the cams, the machines for nine points and the way to them, the fluid's adjoint, the cells' rule and its slopes, the seeds and how they grow, the logic solver and its proofs, the search for a sound, the grains' pairing and its proof, the drums' pitches and sound, the marbles, the relay and its reader, the coder, seal and plays of the pieces, which engine may use which, the workers' order of business, music theory, the canvas lifecycle, the CRDT, the formula sheet, colour, random numbers, search, page metadata, shader-log annotation and recovery from a lost GPU context. Some are exhaustive, some property-based and some fixed examples. Pages, the GPU scenes and the audio engine are checked the way a visitor meets them.

The flowchart shows the checks that run on every push to `main` and every pull request. Here they stand in order; in CI the static checks, the unit tests and the browser tests run side by side, the last two split over several machines:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The checks in order
  accDescr: Static checks: svelte-check with strict TypeScript, then ESLint with Prettier. Then Vitest beside the source, 656 tests. Then the production build, whose prerender crawl fails on a broken page link, and Playwright against it on desktop Chrome and Pixel 7.
  static["<b>① Static · seconds</b><br/>svelte-check<br/>Prettier · ESLint"]:::soft
  unit["<b>② Vitest · 656 tests</b><br/>every engine against<br/>known answers, a second<br/>method or finite<br/>differences"]:::violet
  build["<b>③ vite build</b><br/>the prerender crawl fails<br/>on a broken page link"]:::soft
  e2e["<b>④ Playwright · 580 tests</b><br/>axe on 24 routes;<br/>every lab by pointer,<br/>keys and touch;<br/>budgets for bytes,<br/>LCP and CLS"]:::accent
  static --> unit --> build --> e2e
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
```

The browser suite runs every file on desktop Chrome and on Pixel 7. A full local run on 2027-01-02 gave 556 passed and 24 skipped, of the 580 tests that there were on that day; its duration depends on the machine. In CI, where nothing has a GPU, the suite takes many times longer ([Performance](#-performance)). The skips are declared: tests of keys, a mouse, audio or the ink solver do not run on Pixel 7, and tests of the mobile menu or of a finger do not run on desktop.

| Browser test file                                    |   Tests |
| ---------------------------------------------------- | ------: |
| [`a11y.test.ts`](tests/a11y.test.ts)                 |      96 |
| [`smoke.test.ts`](tests/smoke.test.ts)               |      52 |
| [`interactions.test.ts`](tests/interactions.test.ts) |      28 |
| [`labs.test.ts`](tests/labs.test.ts)                 |      62 |
| [`word.test.ts`](tests/word.test.ts)                 |      24 |
| [`relay.test.ts`](tests/relay.test.ts)               |      14 |
| [`lens.test.ts`](tests/lens.test.ts)                 |      10 |
| [`shadow.test.ts`](tests/shadow.test.ts)             |      10 |
| [`hologram.test.ts`](tests/hologram.test.ts)         |      18 |
| [`hang.test.ts`](tests/hang.test.ts)                 |      20 |
| [`fold.test.ts`](tests/fold.test.ts)                 |      18 |
| [`points.test.ts`](tests/points.test.ts)             |      40 |
| [`bone.test.ts`](tests/bone.test.ts)                 |       8 |
| [`machine.test.ts`](tests/machine.test.ts)           |      12 |
| [`writing.test.ts`](tests/writing.test.ts)           |      22 |
| [`cells.test.ts`](tests/cells.test.ts)               |      12 |
| [`life.test.ts`](tests/life.test.ts)                 |      14 |
| [`sonic.test.ts`](tests/sonic.test.ts)               |       8 |
| [`drum.test.ts`](tests/drum.test.ts)                 |      20 |
| [`swarm.test.ts`](tests/swarm.test.ts)               |      10 |
| [`chemistry.test.ts`](tests/chemistry.test.ts)       |      14 |
| [`marbles.test.ts`](tests/marbles.test.ts)           |      12 |
| [`orders.test.ts`](tests/orders.test.ts)             |      18 |
| [`document.test.ts`](tests/document.test.ts)         |      20 |
| [`performance.test.ts`](tests/performance.test.ts)   |       8 |
| [`seo.test.ts`](tests/seo.test.ts)                   |       8 |
| [`contact.test.ts`](tests/contact.test.ts)           |       4 |
| [`pieces.test.ts`](tests/pieces.test.ts)             |      22 |
| **All, on both devices**                             | **580** |

**What the other browser tests check.** The axe tests are in [Accessibility](#-accessibility), the lab tests in [`docs/deep`](docs/deep) and the budgets in [Performance](#-performance).

- **Smoke.** In [`smoke.test.ts`](tests/smoke.test.ts), each of the 24 routes in [`routes.ts`](tests/routes.ts) returns 200, has exactly one `<h1>` and a visible `<main>`, does not scroll sideways and logs no error. Unknown routes return the 404 page. The search index holds every page the site links to, and no other.
- **SEO.** In [`seo.test.ts`](tests/seo.test.ts), error pages are `noindex` with no canonical link and no JSON-LD. Each page's structured data says what it is (`WebSite`, `WebPage`, `Article`). Filtered journal views stay out of the index but pass their links. While the site has no address, no page claims one; [`seo.test.ts`](src/lib/utils/seo.test.ts) beside the source gives it an example address and checks the canonical links, the sitemap and `robots.txt`.
- **Contact.** In [`contact.test.ts`](tests/contact.test.ts), the form is validated on the server and returns a composed message, both enhanced and with JavaScript disabled.
- **Interactions.** [`interactions.test.ts`](tests/interactions.test.ts) covers the palette, the theme persisting and setting the browser chrome colour, the mobile menu, ARIA tabs, the HUD, the colophon's live contrast figures and the empty journal, which nothing links to. The shortcuts work while a radio has focus but not while typing. A tap on the Mk.02 page's hero plate sets its tempo, and the copy-email command reports that the clipboard is blocked.

<a id="not-covered"></a>**What the tests do not cover.** Seventeen gaps are known:

- the performance test's engine-marker check looks for four markers, and none covers the CRDT;
- `/blog` and `/contact` are not crawled, and broken paths under `/images/` only warn;
- layout shift is budgeted only on `/`; lab pages are held to their height, not to a shift score;
- unit tests cover only the areas listed at the head of this section; the fluid's adjoint is tested in float64, and `gl/` through `annotateShaderLog` and `mountScene`. The GPU scenes, the adjoint's shaders ([`inverse.ts`](src/lib/engine/fluid/inverse.ts)), and the rest of `gl/` have none. Nor have [`engine.ts`](src/lib/engine/audio/engine.ts) (the synthesiser, the scheduler and `patternsFor`), which [`sonic.test.ts`](tests/sonic.test.ts) listens to in the browser, [`orbit.ts`](src/lib/engine/audio/orbit.ts), [`ring.ts`](src/lib/engine/audio/ring.ts) and most scenes and workers of the other labs ([Deep dives](#-deep-dives)). Of Sense Grid's [`tree.ts`](src/lib/engine/crdt/tree.ts) only the places of the dots are tested. Outside `src/lib/engine` only `search.ts` and `seo.ts` in `src/lib/utils` have unit tests; `format.ts` and [`content.ts`](src/lib/server/content.ts) have none;
- no test reads the word in the ink or compares every GPU slope: [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) does both, by hand and outside CI;
- no test lays the slopes of a lesson on the GPU beside those of the CPU: [`cell-proof.mjs`](docs/tools/cell-proof.mjs) does, by hand;
- no test traces light through the glass on screen, or through the triangles of its STL: the unit tests trace the heights both are made from. No test reads the shadow on the wall either; one projects the saved solid instead;
- no hologram has been etched, and no test reads a word off the stage: the tests read the light that the stage is drawn from, and that the beam is there;
- no letter has been cast from gel, so the mould is right for the gel of the sums: nothing tests how real gel sets, shrinks or tears;
- no machine of bars has been built, so its checks are of geometry, and nothing tests weight, play in a joint or friction;
- no word has been folded from paper, and no test looks at the order in which the sheet is drawn on the way: the checks are of the folded sheet;
- no test loads a real plate, and none works out its stress: the bone's checks are of how it bends;
- no cam has been cut, so the machine's checks are of its geometry: nothing tests friction, springs or the bending of wood;
- no test hears a word through a speaker and a microphone, only on its way out of the page;
- no test listens to a drum: [`drum-proof.mjs`](docs/tools/drum-proof.mjs) compares the sound with known answers, by hand;
- the performance test that opens a lab opens only Holo Cascade ([Performance](#-performance));
- the journal has no entries, so no test renders one, filters a list or reads the feed.

The five architecture decisions are traced to the tests or inspections that check them in [Design decisions](#-design-decisions).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Accessibility

_The browser suite also runs axe on 24 routes in both themes, and under reduced motion every animation stops, settles or waits for you._

Every lab control is a native element or an ARIA slider, but for the map in Flicker Field's Chemistry, which two sliders and a row of buttons stand in for.

- **Automated.** [`a11y.test.ts`](tests/a11y.test.ts) runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` on the 24 routes of [`routes.ts`](tests/routes.ts), in light and dark, on desktop and Pixel 7: 96 tests. Any serious or critical violation fails the suite. The list is every page of the site.
- **Native first.** Lab controls are real range inputs, switches, radio groups, toggle buttons, buttons and text fields. Two lab controls are exceptions. Quantum Docs' inline numbers are `role="slider"` spans with their own pointer and key handlers; an answer is named as one ("Answer: lcp"), and its panel offers the same question through native controls. The map of recipes in Flicker Field's Chemistry is pointer only and hidden from assistive technology; the two sliders below it set the same values, and a button stands for each named recipe. The palette is a native `<dialog>` combobox. The home page's tabs follow the ARIA keyboard pattern, and a test checks it.
- **Pointer only.** The project pages' hero plate (`role="img"`) answers pointer moves and taps, and on the Mk.02 page a tap sets the tempo; it has no keyboard equivalent. A lab's stage is pointer only too, but for Bone Script's, whose weight and feet are buttons that take the arrow keys and say where they are, and One Cut's, Nine Points' and Hang True's, whose corners, points and letters are such buttons too. Sense Grid's two copies take the focus as a whole: the arrow keys move, <kbd>Space</kbd> paints, and what a cell holds is said. Caustic Lens has a slider for each way you can drag it, and buttons stand in for it where the lab needs one. They are **Burst** in Holo Cascade's Stir mode, **Scatter** and **Nudge one** in Glyph Suite's Swarm and Marbles, **Wipe** in the Relay, and **Cut a hole** and **Nudge a seed** in Flicker Field. Glyph Suite's Drum mode has a **Strike** key for each letter, and two sliders in Sense Grid's Every order reach each of its dots. Holo Cascade's word and time answer to the keyboard; dragging its ink does not. In Sonic Orbit a mouse or pen tilts the ring, and touch does not.
- **Screen readers.** Canvases are `aria-hidden`, each with a written description beside it. Caustic Lens announces when it shapes a glass, carves a solid or looks for a hologram, when it is ready, and which words of a hologram can be read where its card stands. Hang True announces when it casts a word, how far off the mould is, and when the word hangs still. One Cut announces the outline it is folding, that one cut frees it, or that no folds were found. Nine Points announces how many machines there are for your points and how many of them work, and whether the points gave way. Flicker Field announces when a word is planted, cut, taught and grown, and how far off the drawing it then is. Its Life announces how far back it got, and when a garden is proven, and its Chemistry when it looks for seeds. Holo Cascade announces when it plans a word and when the ink writes it. Bone Script's machine announces how far off the word it writes, and Glyph Suite's Swarm how many grains stand in the word and how many of their ways cross, and its Marbles how many make the word and how many a nudge will cost it. The Relay announces what its reader made of the word. Sonic Orbit announces when a word's sound is ready and, once it has played, how far off the drawing it was heard. Its Drum announces when a word is ready to strike or in tune, how far off it is if it is not, and which letter rings. Quantum Docs announces whether an answer was reached, was not found or is impossible. Sense Grid announces "Replicas converged." or how many cells differ through a polite live region, and what Every order found. The schedule itself is a list.
- **Motion.** Under `prefers-reduced-motion`, animated time stops in every surface ([Surface](docs/deep/surface.md#principle)). The project pages' hero plate settles and then sleeps, page transitions are skipped, and CSS animations and transitions end at once. The smoke and accessibility tests run that way.
- **Motion in the labs.** Under reduced motion the labs move only briefly or in answer to you. Flicker Field shows its cells only when they have grown or healed, and once for every 40 lessons, and its chemistry shows the word at once, and runs on only when you let it; Caustic Lens hangs its pane at the right height without lifting it there, turns its table and moves the card of a hologram in one jump, and shows a search only now and then, Hang True shows a word only once it hangs still, and moves with your hand, One Cut goes from act to act each time you press its button, Nine Points draws the whole path at once and sets its machine where you put the slider, and Holo Cascade shows the finished word and stays still until you play, scrub or stir it. Glyph Suite's grains are in their places at once. A struck drum shows one still pattern, and it still sounds; a letter that is bent changes once, when it is done. Sonic Orbit's ring no longer turns but still pulses with the music while the score plays; a word stands still, and only what is heard lights up. Sense Grid's messages and arrival flashes show while traffic is in flight or the replicas differ, and its tree of states opens without moving. The labs that show themselves, Sense Grid and Quantum Docs, wait for you instead.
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
- **Every live canvas goes through `createSurface` ([ADR 0002](docs/adr/0002-one-canvas-lifecycle.md)).** _Why:_ sizing, sleeping and reduced motion are fixed once for every scene. _Cost:_ simulations pause while scrolled away. _Held by:_ inspection of the `createSurface` callers, and three unit tests in [`surface.test.ts`](src/lib/engine/surface.test.ts).
- **`registry.ts` maps each slug to a dynamic `import()` ([ADR 0003](docs/adr/0003-code-split-labs.md)).** _Why:_ opening one lab downloads one engine, not all eleven. _Cost:_ a link to a lab waits for its chunk, and pointing at the link already fetches it. _Held by:_ three tests in [`performance.test.ts`](tests/performance.test.ts).
- **Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks ([ADR 0004](docs/adr/0004-state-based-crdt.md)).** _Why:_ convergence needs no delivery guarantees. _Cost:_ anti-entropy resends the full state. _Held by:_ two groups of unit tests in [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts), the search in [`check.test.ts`](src/lib/engine/crdt/check.test.ts) and a browser test in [`labs.test.ts`](tests/labs.test.ts).
- **Vitest sits beside pure modules, and Playwright runs against the production build ([ADR 0005](docs/adr/0005-tests-beside-code.md)).** _Why:_ invariants fail in seconds, and pages are tested as visitors meet them. _Held by:_ inspection of the 56 unit-test files, each beside its module.

<details>
<summary><b>Which test or inspection checks each decision</b></summary>

<br>

The requirement diagram ties each decision to the test or inspection that checks it, and gives each test a short name:

```mermaid
%%{init: {"themeVariables": {"mainBkg": "#8b8c9326", "nodeBorder": "#8b8c93", "relationColor": "#8b8c93", "relationLabelBackground": "#5b5c63", "relationLabelColor": "#ffffff", "lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
requirementDiagram
  accTitle: Architecture decisions and what checks them
  accDescr: ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count. ADR 0002, one canvas lifecycle, by inspection of the createSurface callers. ADR 0003, code splitting, is verified by three performance tests. ADR 0004, convergence, by the semilattice and adversarial-network unit tests and the partition browser test. ADR 0005, tests beside the code, is satisfied by inspection of the 56 unit-test files, each beside its module.
  direction LR
  requirement no_deps {
    id: ADR_0001
    text: "The client ships no npm runtime dependencies"
    verifymethod: inspection
  }
  requirement one_lifecycle {
    id: ADR_0002
    text: "Every live canvas uses createSurface"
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
    type: "twenty-one scenes"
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
    type: "56 unit-test files, each beside its module"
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

| Work                                                                        | What this project takes from it                                                                                                                                                                                                    |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1816** · Brewster, colours from a pull[^brewster]                         | two speeds of light in a gel under tension, seen between polarisers ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                |
| **1875** · Roberts, three machines for one path[^roberts]                   | why every answer stands for three machines, and how the other two are made from one ([Nine Points](docs/deep/nine-points.md#structure))                                                                                            |
| **1876** · Loschmidt, against Boltzmann[^loschmidt]                         | the question that Marbles answers ([Glyph Suite](docs/deep/glyph-suite.md#how-the-marbles-come-together))                                                                                                                          |
| **1891** · Hilbert, space-filling curve[^hilbert]                           | the quick way to pair grains and places, shown beside the shortest ([Glyph Suite](docs/deep/glyph-suite.md#how-the-swarm-pairs-its-grains))                                                                                        |
| **1904** · Michell, the limits of economy[^michell]                         | a frame that no other can beat, and a bound that proves it ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                                                  |
| **1908** · Hadamard, how a pitch depends on the outline[^hadamard]          | the slope that bends a letter into a chord ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                                  |
| **1923** · Alt, a machine for nine points[^alt]                             | the question of this lab, and why it ends at nine ([Nine Points](docs/deep/nine-points.md#why))                                                                                                                                    |
| **1934** · Delaunay, the empty sphere[^delaunay]                            | triangles of which none lies in another's circle ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                                   |
| **1944** · Levenberg, least squares with a brake[^levenberg]                | the way from a machine close by to one whose path comes nearest ([Nine Points](docs/deep/nine-points.md#forwards))                                                                                                                 |
| **1946** · Gabor, a sound in time and pitch at once[^gabor]                 | the picture that a word is drawn in, and its bell ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-word))                                                                                                                     |
| **1948** · Rivlin, large deformations[^rivlin]                              | the energy of a net of long molecules, drawn to twice its length and more ([Hang True](docs/deep/hang-true.md#principle))                                                                                                          |
| **1948** · Gabor, pictures held in waves[^hologram]                         | a flat thing that keeps a whole picture, and every piece of it too ([Caustic Lens](docs/deep/caustic-lens.md#how-the-hologram-works))                                                                                              |
| **1950** · Lanczos, eigenvalues by iteration[^lanczos]                      | finding the lowest modes of a letter, run on the inverse ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                    |
| **1951** · Richtmyer, points from square roots[^richtmyer]                  | starting points that are spread evenly, with any number of inputs ([Quantum Docs](docs/deep/quantum-docs.md#backwards))                                                                                                            |
| **1952** · Curtiss & Hirschfelder, stiff equations[^curtiss]                | steps in time that are never wild, however stiff the gel ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                           |
| **1955** · Kuhn, the Hungarian method[^kuhn]                                | prices that prove that no other pairing is shorter ([Glyph Suite](docs/deep/glyph-suite.md#how-the-swarm-pairs-its-grains))                                                                                                        |
| **1957** · Abrikosov, whirls in superconductors[^abrikosov]                 | why holes stand on a lattice, and what they cost ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-holes))                                                                                                                     |
| **1957** · Bellman, dynamic programming[^bellman]                           | reading a row of signs when nobody says where one ends ([Relay](docs/deep/relay.md#the-reader))                                                                                                                                    |
| **1960** · Kwan, the postman's round[^kwan]                                 | writing a letter in one go, with little of it twice ([Bone Script](docs/deep/bone-script.md#how-the-machine-works))                                                                                                                |
| **1962** · Kahn, topological sort[^kahn]                                    | recomputing only the affected cells, in order ([Quantum Docs](docs/deep/quantum-docs.md#principle))                                                                                                                                |
| **1964** · Kleiner, Roth & Autler, triangles beat squares[^kleiner]         | the 37.1% that a full sheet cannot get under ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-holes))                                                                                                                         |
| **1965** · Edmonds, matchings[^edmonds]                                     | which strokes a pen should go over twice, so that all are written in one go ([Bone Script](docs/deep/bone-script.md#how-the-machine-works))                                                                                        |
| **1965** · Malitson, how slow light is in silica[^malitson]                 | how much earlier a deeper square lets each colour through ([Caustic Lens](docs/deep/caustic-lens.md#how-the-hologram-works))                                                                                                       |
| **1966** · Stockham, a transform that sorts itself[^stockham]               | Fourier's transform in passes that a GPU likes ([Caustic Lens](docs/deep/caustic-lens.md#how-the-hologram-works))                                                                                                                  |
| **1966** · Kac, the shape of a drum[^kac]                                   | the question the Twins answer ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                                               |
| **1966** · Moore, interval analysis[^interval]                              | bounds that hold for every choice of inputs, so an answer can be proven out of reach ([Quantum Docs](docs/deep/quantum-docs.md#backwards))                                                                                         |
| **1969** · Cuthill & McKee, bandwidth reduction[^cuthill]                   | numbering a letter's grid points from one end to the other ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                  |
| **1972** · Gerchberg & Saxton, phase by going to and fro[^gerchberg]        | the plain way that the search for a hologram is measured against ([Caustic Lens](docs/deep/caustic-lens.md#how-the-hologram-works))                                                                                                |
| **1972** · Tarjan, strongly connected components[^tarjan]                   | reporting the cells in a cycle ([Quantum Docs](docs/deep/quantum-docs.md#principle))                                                                                                                                               |
| **1973** · Pratt, top-down operator precedence[^pratt]                      | the formula parser and its binding powers ([Quantum Docs](docs/deep/quantum-docs.md#principle))                                                                                                                                    |
| **1973** · Chowning, FM synthesis[^chowning]                                | the bell voice, two-operator FM; the code does not cite it ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-score))                                                                                                           |
| **1974** · Nagtegaal, Parks & Rice, volume by the piece[^nagtegaal]         | gel that keeps its volume and can still bend ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                                       |
| **1976** · Linnainmaa, reverse accumulation[^ad]                            | every slope of an answer from one sweep back through its formulas ([Quantum Docs](docs/deep/quantum-docs.md#backwards))                                                                                                            |
| **1979** · Bertsekas, the auction[^auction]                                 | grains that bid for their places ([Glyph Suite](docs/deep/glyph-suite.md#how-the-swarm-pairs-its-grains))                                                                                                                          |
| **1979** · Rissanen & Langdon, arithmetic coding[^rissanen]                 | a bit that costs as much as it was surprising ([Pieces](docs/deep/pieces.md#the-coder))                                                                                                                                            |
| **1979** · Otsu, where to cut a grey picture[^otsu]                         | how every engine in the relay looks at what it gets ([Relay](docs/deep/relay.md#principle))                                                                                                                                        |
| **1981** · Bowyer and Watson, triangles point by point[^bowyer]             | adding a point to a mesh by opening what it disturbs ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                               |
| **1983** · Gray & Scott, autocatalysis[^grayscott]                          | the reaction that grows a word from its seeds; the diffusion form is Pearson's ([Flicker Field](docs/deep/flicker-field.md#how-the-seeds-are-found))                                                                               |
| **1983** · Kirkpatrick, Gelatt & Vecchi, simulated annealing[^annealing]    | moving letters until three words agree, and taking a loss now and then on the way ([Caustic Lens](docs/deep/caustic-lens.md#how-the-solid-works))                                                                                  |
| **1983** · Duff & Reid, the multifrontal method[^duff]                      | solving for a whole letter without ever writing down its stiffness ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                 |
| **1984** · Griffin & Lim, sound from its spectrogram[^griffin]              | the problem, solved here in another way ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-word))                                                                                                                               |
| **1984** · Zhang & Suen, thinning[^zhang]                                   | the line down the middle of every strut ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                                                                     |
| **1985** · Bobrow, Dubowsky & Gibson, the fastest way along a path[^bobrow] | how much of its turn the crank gives to each stroke ([Bone Script](docs/deep/bone-script.md#how-the-machine-works))                                                                                                                |
| **1989** · Liu & Nocedal, L-BFGS[^lbfgs]                                    | the way down for 24,576 samples at once ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-word))                                                                                                                               |
| **1989** · Bendsøe, material as a density[^bendsoe]                         | growing a shape cell by cell, with half a cell made a bad bargain ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                                           |
| **1991** · Brenier, polar factorisation[^brenier]                           | the one map of light that never folds, as the gradient of a convex function ([Caustic Lens](docs/deep/caustic-lens.md#how-the-glass-works))                                                                                        |
| **1992** · Spall, SPSA[^spall]                                              | the gradient-free search the adjoint is measured against ([Holo Cascade](docs/deep/holo-cascade.md#tests))                                                                                                                         |
| **1992** · Gordon, Webb & Wolpert, isospectral drums[^gordon]               | the two shapes behind the Twins ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                                             |
| **1992** · Wampler, Morgan & Sommese, all nine-point machines[^wampler]     | the number 1,442, and following answers through the complex numbers to get there ([Nine Points](docs/deep/nine-points.md#why))                                                                                                     |
| **1992** · Zienkiewicz & Zhu, patch recovery[^zz]                           | colours without a seam, from stresses that jump between triangles ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                  |
| **1993** · Pearson, complex patterns[^pearson]                              | the plane of feed and kill rate that the recipes lie in, and the lab's map of it ([Flicker Field](docs/deep/flicker-field.md#how-the-seeds-are-found))                                                                             |
| **1993** · Levesque & Verlet, motion that can be undone[^verlet]            | a step in whole numbers that loses nothing ([Glyph Suite](docs/deep/glyph-suite.md#how-the-marbles-come-together))                                                                                                                 |
| **1995** · Taubin, fair surfaces[^taubin]                                   | smoothing that does not waste thin posts away ([Caustic Lens](docs/deep/caustic-lens.md#how-the-solid-works))                                                                                                                      |
| **1995** · Aichholzer et al., the straight skeleton[^aichholzer]            | the lines along which two edges of a letter meet when folded ([One Cut](docs/deep/one-cut.md#principle))                                                                                                                           |
| **1996** · Bern & Hayes, how hard flat folding is[^bernhayes]               | why the order of the layers may take a solver ([One Cut](docs/deep/one-cut.md#principle))                                                                                                                                          |
| **1996** · Marques-Silva & Sakallah, learning from dead ends[^grasp]        | the solver that looks for a word's past ([Flicker Field](docs/deep/flicker-field.md#how-the-past-is-found)) and for the order of layers ([One Cut](docs/deep/one-cut.md#structure))                                                |
| **1996** · Govindjee & Mihalic, inverse elastostatics[^govindjee]           | asking a body at rest how it was made; the search for a gel that stands, the free hanging and the moulds are this project's ([Hang True](docs/deep/hang-true.md#principle))                                                        |
| **1998** · Demaine, Demaine & Lubiw, fold and cut[^demaine]                 | the proof that one cut is always enough, and the plumb lines that make a sheet lie flat; the corridors, the reading of the layers and the letters are this project's ([One Cut](docs/deep/one-cut.md#why))                         |
| **1998** · Bern, Demaine, Eppstein & Hayes, folding by disks[^bern]         | the second way for an outline, which always ends ([One Cut](docs/deep/one-cut.md#structure))                                                                                                                                       |
| **1998** · Gibson, surface nets[^nets]                                      | a surface whose points never leave the cell they were born in ([Caustic Lens](docs/deep/caustic-lens.md#how-the-solid-works))                                                                                                      |
| **1999** · Stam, Stable Fluids[^stam]                                       | the unconditionally stable fluid solver ([Holo Cascade](docs/deep/holo-cascade.md#stir-mode))                                                                                                                                      |
| **1999** · Yu, Manolios & Lamport, TLC[^tlc]                                | states met once, nearest first, so that a counterexample is short ([Sense Grid](docs/deep/sense-grid.md#every-order))                                                                                                              |
| **2001** · Moskewicz et al., Chaff[^chaff]                                  | asking first about what has just made trouble ([Flicker Field](docs/deep/flicker-field.md#how-the-past-is-found))                                                                                                                  |
| **2001** · Fedkiw, Stam & Jensen, vorticity confinement[^fedkiw]            | the force that restores small swirls ([Holo Cascade](docs/deep/holo-cascade.md#stir-mode))                                                                                                                                         |
| **2001** · Osher & Santosa, shaping drums by level sets[^osher]             | an outline that moves as the zero line of a field ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                                           |
| **2002** · Gibou et al., irregular domains[^gibou]                          | a symmetric Laplacian that knows where an outline cuts a cell ([Glyph Suite](docs/deep/glyph-suite.md#how-it-works))                                                                                                               |
| **2002** · Musuvathi et al., CMC[^cmc]                                      | checking the code that runs, and no model of it ([Sense Grid](docs/deep/sense-grid.md#every-order))                                                                                                                                |
| **2003** · Bjorklund, even timing[^bjorklund]                               | the necklaces the closed-form rhythm reproduces ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-score))                                                                                                                      |
| **2004** · McNamara et al., the adjoint method[^mcnamara]                   | finding a fluid's control forces with one reverse run; the GPU passes are this project's ([Holo Cascade](docs/deep/holo-cascade.md#principle))                                                                                     |
| **2005** · Mahoney, mixing context models[^mahoney]                         | learning, bit by bit, which counter to believe ([Pieces](docs/deep/pieces.md#the-coder))                                                                                                                                           |
| **2005** · Toussaint, Euclidean rhythms[^toussaint]                         | the four voices' patterns ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-score))                                                                                                                                            |
| **2007** · Sorkine & Alexa, as rigid as possible[^sorkine]                  | paper that turns in stiff pieces and gives a little between them ([One Cut](docs/deep/one-cut.md#structure))                                                                                                                       |
| **2009** · Mitra & Pauly, Shadow Art[^shadowart]                            | several pictures in one solid's shadows, and bending them until they agree; moving letters, one connected piece and the proof of what cannot be are this project's ([Caustic Lens](docs/deep/caustic-lens.md#how-the-solid-works)) |
| **2009** · Audemard & Simon, which lessons to keep[^glucose]                | when the solver starts again, and what it forgets ([Flicker Field](docs/deep/flicker-field.md#how-the-past-is-found))                                                                                                              |
| **2010** · Donzé & Maler, robust satisfaction[^robust]                      | the margin that turns a test into a number, so that words can be asked for ([Quantum Docs](docs/deep/quantum-docs.md#a-word-can-be-wanted-too))                                                                                    |
| **2011** · Shapiro et al., CRDTs[^shapiro]                                  | the LWW-Map as a join-semilattice ([Sense Grid](docs/deep/sense-grid.md#principle))                                                                                                                                                |
| **2011** · Wang, Lazarov & Sigmund, projection[^wang]                       | the sharpening that leaves no strut too thin to cut ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                                                         |
| **2013** · Wilson, _A Tale of Two Clocks_[^wilson]                          | look-ahead scheduling on the audio clock ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-score))                                                                                                                             |
| **2013–2016** · Sims, reaction–diffusion tutorial[^sims]                    | the weights of the neighbours, the ranges of the two rates, and the recipes Mitosis and Coral; the code does not cite it ([Flicker Field](docs/deep/flicker-field.md#how-the-seeds-are-found))                                     |
| **2014** · Kulkarni et al., hybrid logical clocks[^kulkarni]                | wall time plus a counter, so stamps stay causal under clock skew ([Sense Grid](docs/deep/sense-grid.md#principle))                                                                                                                 |
| **2014** · Amir, Aage & Lazarov, multigrid for growing shapes[^amir]        | solving a plate of thin struts in a few rounds, on any grid ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                                                 |
| **2014** · Schwartzburg et al., caustic design[^schwartzburg]               | the idea of shaping a pane by optimal transport; the solver here is another ([Caustic Lens](docs/deep/caustic-lens.md#how-the-glass-works))                                                                                        |
| **2015** · Flandrin, zeros of a spectrogram[^flandrin]                      | counting the holes, and knowing that there is nothing else ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-holes))                                                                                                           |
| **2015** · Kingma & Ba, Adam[^adam]                                         | how far to move each number of the rule after a lesson ([Flicker Field](docs/deep/flicker-field.md#how-it-works)), and each square of a hologram ([Caustic Lens](docs/deep/caustic-lens.md#how-the-hologram-works))                |
| **2018** · Duff et al., answers from answers[^monodromy]                    | counting from one machine, by leading the question round in circles ([Nine Points](docs/deep/nine-points.md#structure))                                                                                                            |
| **2020** · Mordvintsev et al., growing cells[^nca]                          | a rule for cells that grows a picture, taught through its own steps, with a pool and with cuts; the passes, the derivative and genes for each letter are this project's ([Flicker Field](docs/deep/flicker-field.md#how-it-works)) |
| **2020** · Ottosson, OKLab[^ottosson]                                       | the engines' colour ramps and dye hues ([Surface](docs/deep/surface.md#structure), [Holo Cascade](docs/deep/holo-cascade.md#stir-mode))                                                                                            |
| **2020** · Jacobs & Léger, back-and-forth method[^bfm]                      | solving the transport on the grid, fast enough to do while you type ([Caustic Lens](docs/deep/caustic-lens.md#how-the-glass-works))                                                                                                |
| **2023** · Yokoyama et al., light in soft gelatine[^yokoyama]               | how many fringes a pull makes, as measured ([Hang True](docs/deep/hang-true.md#structure))                                                                                                                                         |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Codebase

_The whole site is about 54,000 lines of code in 347 files, and its engines are 34,354 of them._

Counted with cloc 2.12 over git-tracked files; the engine folder is 211 files, or 39,541 non-blank lines with comments. Tests are separated by file name (`*.test.ts`); the unit tests are the `src/**/*.test.ts` files.

| Scope                                   | Files | Code lines |
| --------------------------------------- | ----: | ---------: |
| `src/` without tests                    |   347 |     53,721 |
| ↳ Svelte                                |    68 |     16,727 |
| ↳ TypeScript                            |   261 |     36,055 |
| ↳ CSS                                   |     3 |        628 |
| ↳ JSON, HTML                            |    15 |        311 |
| `src/lib/engine` (all TypeScript)       |   211 |     34,354 |
| Unit tests                              |    46 |      8,457 |
| Browser tests and route list (`tests/`) |    28 |      4,018 |

On top of the code, cloc counts 4,558 blank and 6,078 comment lines in `src/` without tests (2,320 and 5,187 of them in the engine folder). The per-language blank and comment counts are in [`evidence.md`](docs/evidence.md#codebase).

The engine's share by module is in the [Deep dives](#-deep-dives) table. The annotated tree says what lives where.

<details>
<summary><b>The annotated folder tree</b></summary>

<br>

```text
src/
├── routes/                 24 pages, the journal's hidden while it is empty
│                           robots.txt · sitemap.xml · rss.xml · search.json
│   ├── labs/[slug]/        lab page: load the lab with the page
│   ├── labs/relay/         one word through six engines
│   ├── labs/pieces/        posters that hold a cause
│   ├── contact/            server form action (not prerendered)
│   └── colophon/           counts engine lines, shaders and tests at build
├── lib/
│   ├── engine/             every engine; unit tests beside the files they test
│   │   ├── surface.ts      canvas lifecycle
│   │   ├── desk.ts           work off the main thread
│   │   ├── color.ts        colour
│   │   ├── random.ts       seeded random
│   │   ├── gl/             context probe and recovery, programs, passes
│   │   ├── optics/         a glass and its light          → Caustic Lens
│   │   ├── shadow/         a solid and its shadows        → Caustic Lens
│   │   ├── hologram/       a pane that writes nine words  → Caustic Lens
│   │   ├── soft/           gel, moulds, motion, light     → Hang True
│   │   ├── fold/               folds, layers, a knife, the way there → One Cut
│   │   ├── linkage/        bars, every answer, a count    → Nine Points
│   │   ├── ground/             planes, outlines, logic for several engines
│   │   ├── bone/           plates, growth, struts, a floor → Bone Script
│   │   ├── writer/         strokes, cams, a machine       → Bone Script
│   │   ├── fluid/          Stable Fluids and an adjoint   → Holo Cascade
│   │   ├── tissue/         cells, their rule, its lessons → Flicker Field
│   │   ├── life/           a rule, a solver, checked proofs → Flicker Field
│   │   ├── reaction/       two chemicals, seeds, a hunt   → Flicker Field
│   │   ├── audio/          found sounds, synth, theory    → Sonic Orbit
│   │   ├── swarm/          grains, the shortest pairing   → Glyph Suite
│   │   ├── glyph/          drums: pitches, sound, chords  → Glyph Suite
│   │   ├── gas/            marbles, forwards and back     → Glyph Suite
│   │   ├── relay/          six engines in a row, a reader → Relay
│   │   ├── works/pieces/   a coder, a digest, a seal      → Pieces
│   │   ├── commission/     causes as files, their plays   → Pieces
│   │   ├── crdt/           clocks, copies, every order    → Sense Grid
│   │   └── calc/           parser, sheet, tape, intervals → Quantum Docs
│   ├── components/labs/    controls/ (Instrument frame; Range, Toggle, WordField…), a folder of
│   │                       parts for most labs, experiments/, registry, the shared word
│   ├── components/layout/  header, footer, palette, grid overlay, performance HUD
│   ├── components/home/    home lattice (SignalField), engineering record
│   ├── components/ui/      stills of the labs, live plates, page header, theme switch
│   ├── assets/stills/      what each lab made, photographed in both themes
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
├── deep/                   a file for each topic of Deep dives, in full
├── engines.md              the techniques, with citations
├── design-system.md        tokens, type, colour, grid, motion
├── evidence.md             every figure written in digits, with its evidence
├── adr/                    five architecture decision records
├── tools/                  a proof for every engine that finds a cause: relay-, pieces-,
│                           lens-, shadow-, hologram-, fold-, bone-, machine-, inverse-, cell-,
│                           life-, song-, drum-, marbles-, hang-, points-, reaction-, swarm-,
│                           document- and order-proof.mjs; lab-stills.mjs, the site's pictures;
│                           vision.mjs, a second reader for the relay;
│                           teach-alphabet.mjs, which taught the cells' rule;
│                           fold-compare.mjs, griffin-lim.mjs, bone- and machine-rivals.mjs: plainer ways;
│                           measure-bundle.mjs (bytes), layout-shift.mjs (lab
│                           page height), default-score.mjs, diagrams.mjs
├── audit.md, vision.md,    the historical planning documents, older than
│   overhaul-roadmap.md     this build
└── media/                  README art; tools/svgs.py draws the banner,
                            metric cards and dividers
tests/                      Playwright: a11y, smoke, interactions, labs, word,
                            relay, pieces, lens, shadow, hologram, hang, fold, points, bone, machine, writing, cells,
                            life, chemistry, sonic, swarm, drum, marbles, orders, document,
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

Create `src/content/projects/<slug>.json` with the fields shown in [Data model and formats](#-data-model-and-formats), and list it in [`work/index.ts`](src/modules/work/index.ts). Add its two stills, `<slug>-light.webp` and `<slug>-dark.webp`, to [`assets/stills`](src/lib/assets/stills), which [`Still.svelte`](src/lib/components/ui/Still.svelte) shows; [`lab-stills.mjs`](docs/tools/lab-stills.mjs) photographs them in the labs. Then add the route to [`routes.ts`](tests/routes.ts), so that the smoke and accessibility tests cover it.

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

The browser lacks WebGL2, or, for Caustic Lens, Holo Cascade, Flicker Field and Glyph Suite's Drum mode, float render targets, and the lab names the missing one ([GL toolkit](docs/deep/gl-toolkit.md#principle)). Try a current Chrome, Edge, Firefox or Safari with hardware acceleration on.

</details>

<details>
<summary><b>Sonic Orbit or a drum is silent</b></summary>

<br>

Browsers start audio only after a user gesture. Sonic Orbit shows its word in silence until you press **Sing the word** (or **Play generative score** in Score). Press it, or strike a letter in Glyph Suite's Drum mode with its **Sound** switch on. The roll that opens Drum is silent on purpose.

</details>

<details>
<summary><b>Why are <code>/blog</code> and <code>/contact</code> not prerendered?</b></summary>

<br>

`/contact` has a server form action, so it validates with JavaScript disabled. `/blog` reads a query string for search and filtering. Every other page is prerendered.

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Glossary

_The terms this page uses, in one line each._

| Term                          | Meaning here                                                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **ADR**                       | Architecture decision record: one decision, its context and its consequence, in `docs/adr`                                                                                                                                           |
| **Adjoint**                   | One run through a solver from last step to first, giving the slope of one result with respect to every input at once                                                                                                                 |
| **Advection**                 | Moving a quantity along the velocity field                                                                                                                                                                                           |
| **Annealing**                 | Trying small changes by lot, and keeping even some that make things worse, fewer and fewer as time goes on ([Caustic Lens](docs/deep/caustic-lens.md#how-the-solid-works))                                                           |
| **Anti-entropy**              | Replicas periodically resend full state to repair whatever the network lost                                                                                                                                                          |
| **BPM**                       | Beats per minute; Sonic Orbit counts four sixteenth-note steps to a beat                                                                                                                                                             |
| **Cell**                      | One square of a grid that holds a few numbers and changes them by looking at its neighbours ([Flicker Field](docs/deep/flicker-field.md#how-it-works))                                                                               |
| **Caustic**                   | The bright figure that a curved surface makes of the light it bends                                                                                                                                                                  |
| **Chunk**                     | A separately loaded JavaScript file; opening a lab loads, through `registry.ts`, its own chunks and those it shares with other labs; every worker starts from a file of its own, and a mode such as Drum is fetched when you open it |
| **CLS**                       | Cumulative Layout Shift: how far visible content jumps while a page loads                                                                                                                                                            |
| **Colophon**                  | The site's page on how it is built: its stack, type, grid and engine statistics ([the colophon's source](src/routes/colophon/+page.svelte))                                                                                          |
| **Corridor**                  | Of a sheet of paper: what lies between two walls of plumb lines, and folds as one strip ([One Cut](docs/deep/one-cut.md#principle))                                                                                                  |
| **Crank**                     | An arm that can turn all the way round, so that a motor can drive it ([Nine Points](docs/deep/nine-points.md#forwards))                                                                                                              |
| **CRDT**                      | Conflict-free replicated data type: replicas that merge without coordination                                                                                                                                                         |
| **Delta**                     | The entries a write changed, sent in a `delta` message; a `state` message carries the whole map for anti-entropy                                                                                                                     |
| **Digest**                    | A short name for data: a 32-bit FNV-1a hash above each copy in Sense Grid, and 16 bytes of a SHA-256 in the seal of a piece                                                                                                          |
| **Eigenmode**                 | A shape in which a skin can swing as a whole at one pitch; every other motion is a sum of these                                                                                                                                      |
| **Engine**                    | The framework-free code under `src/lib/engine` that computes a lab (simulation, synthesis, merge or parsing); "engine source" means the whole folder, shared core included                                                           |
| **Euclidean rhythm**          | _k_ onsets spread as evenly as possible over _n_ steps                                                                                                                                                                               |
| **Explicit Euler**            | Stepping a simulation forward by its current rate of change times the time step                                                                                                                                                      |
| **Family (of machines)**      | The three machines of four bars that draw one and the same path ([Nine Points](docs/deep/nine-points.md#structure))                                                                                                                  |
| **FFT**                       | Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency bins                                                                                                                                              |
| **Floor**                     | Of a plate: the bone that any shape at all would need, proven without looking at shapes ([Bone Script](docs/deep/bone-script.md#how-it-works))                                                                                       |
| **FM synthesis**              | One oscillator modulating another's frequency                                                                                                                                                                                        |
| **Hero plate**                | The live system at the top of each project page; it answers pointer moves and taps ([the plate's source](src/lib/components/ui/LivePlate.svelte))                                                                                    |
| **Hilbert curve**             | A path through a grid whose consecutive cells are always neighbours, so cells close in order are close in space; **By a curve** in Glyph Suite pairs grains and places along it                                                      |
| **HLC**                       | Hybrid logical clock: wall time plus a counter, ordered causally                                                                                                                                                                     |
| **Homotopy continuation**     | Changing a question bit by bit into another, and taking all its answers along ([Nine Points](docs/deep/nine-points.md#structure))                                                                                                    |
| **HUD**                       | Heads-up display: the performance overlay toggled with <kbd>P</kbd>                                                                                                                                                                  |
| **INP**                       | Interaction to Next Paint: the delay between an input and the next frame                                                                                                                                                             |
| **Inertia (of a matrix)**     | How many positive and negative numbers its factors hold; the lab counts pitches with it, so that none is missed                                                                                                                      |
| **Instancing**                | Drawing many copies of one shape in a single GPU call                                                                                                                                                                                |
| **Instrument**                | The frame ten of the eleven labs share (Quantum Docs is a document): the stage, its corner readouts, the Parameters panel of controls and the Telemetry panel of readouts                                                            |
| **IR**                        | Impulse response: the recorded (here, generated) echo a convolver applies                                                                                                                                                            |
| **Isospectral**               | Having the same pitches, every one of them, in spite of a different shape                                                                                                                                                            |
| **Jacobi iteration**          | Repeatedly averaging neighbours to solve the pressure equation                                                                                                                                                                       |
| **Join-semilattice**          | A set with a merge that is commutative, associative and idempotent, so any delivery order converges                                                                                                                                  |
| **Journal entry**             | A Markdown post in `src/posts` or an MDX article under `src/content`, listed in the journal at `/blog`; there are none yet                                                                                                           |
| **Interval arithmetic**       | Computing with ranges instead of numbers, so that one pass bounds every case                                                                                                                                                         |
| **Kahn's algorithm**          | Topological sort by repeatedly taking nodes with no remaining inputs                                                                                                                                                                 |
| **kB, KiB**                   | 1,000 bytes; 1,024 bytes                                                                                                                                                                                                             |
| **Kicker**                    | The short line set above a page's main heading                                                                                                                                                                                       |
| **Lab**                       | One of the eleven interactive pages under `/labs`; in the code and content files, an experiment                                                                                                                                      |
| **Laplacian**                 | The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a cell and its neighbours                                                                                                                      |
| **LCP**                       | Largest Contentful Paint: when the biggest element on screen finishes rendering                                                                                                                                                      |
| **Look-ahead scheduling**     | A coarse timer that books events a short window ahead on a precise clock                                                                                                                                                             |
| **LWW-Map**                   | Last-writer-wins map: for each key, the entry with the greatest stamp wins                                                                                                                                                           |
| **Monodromy**                 | That an answer, led round in a circle and back, may come home as another one ([Nine Points](docs/deep/nine-points.md#structure))                                                                                                     |
| **Mould**                     | The hollow that gel sets in; here it is as wrong as the letter needs to hang right ([Hang True](docs/deep/hang-true.md#principle))                                                                                                   |
| **Multigrid**                 | Solving on coarser copies of a grid, where long bends are short, to speed up the fine one                                                                                                                                            |
| **Neural cellular automaton** | Cells that all follow one small network, found by teaching ([Flicker Field](docs/deep/flicker-field.md#how-it-works))                                                                                                                |
| **Necklace**                  | A rhythm read as a circle, so its rotations count as one pattern                                                                                                                                                                     |
| **OffscreenCanvas**           | A canvas whose drawing context can live in a worker; the posters of Pieces play on such canvases                                                                                                                                     |
| **OKLab**                     | A perceptual colour space, used here for mixing and hue rotation                                                                                                                                                                     |
| **OKLCh**                     | OKLab in polar form (lightness, chroma, hue), used to rotate hues                                                                                                                                                                    |
| **Recipe map**                | The chart of feed and kill rate in Flicker Field's Chemistry, after Pearson's 1993 map ([Lineage](#-lineage)); a press on it sets both, and two sliders do the same                                                                  |
| **Phone**                     | Here, a viewport up to 48&nbsp;rem (768&nbsp;px) wide; the labs and the grid overlay switch to their phone settings there                                                                                                            |
| **Ping-pong**                 | Two textures that swap read and write roles each step                                                                                                                                                                                |
| **Plumb line**                | A fold that meets an edge at right angles and goes on from there until it leaves the sheet ([One Cut](docs/deep/one-cut.md#principle))                                                                                               |
| **Phase retrieval**           | Finding a signal when only the size of its transform is known, not the phase ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-word))                                                                                            |
| **Pratt parser**              | Operator-precedence parsing driven by binding powers                                                                                                                                                                                 |
| **Prerender**                 | Rendering a page to HTML at build time                                                                                                                                                                                               |
| **Schedule**                  | One order of writes, deletions and arrivals, with what each clock says as they happen ([Sense Grid](docs/deep/sense-grid.md#every-order))                                                                                            |
| **Scene**                     | The drawing code a surface drives; for a GPU lab, the engine object that owns the canvas through it, takes the component's input (params, or Sonic Orbit's pulses) and is destroyed when the page leaves                             |
| **Semi-Lagrangian**           | Advection by tracing backwards along the flow and sampling                                                                                                                                                                           |
| **Shared core**               | What the lab engines build on: `core` (`surface.ts`, `desk.ts`, `color.ts`, `random.ts`) and, for GPU labs, `gl/`                                                                                                                    |
| **Skin**                      | One connected piece of a word, held still along its outline and free inside: a drum                                                                                                                                                  |
| **Spectrogram**               | The picture of a sound: time across, pitch upwards, brighter where it is louder ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-word))                                                                                         |
| **Splat**                     | A Gaussian impulse of velocity and dye added where the pointer moves                                                                                                                                                                 |
| **Straight skeleton**         | The lines that the corners of a shape draw when all its edges move inwards at one speed ([One Cut](docs/deep/one-cut.md#principle))                                                                                                  |
| **Stage**                     | A lab's canvas, the area you work with the pointer (stir, push, strike, paint or tilt) or watch                                                                                                                                      |
| **Stamp**                     | The HLC value attached to each CRDT entry: wall time, counter and node                                                                                                                                                               |
| **Surface**                   | The canvas lifecycle from `createSurface`: sizing, sleeping and reduced motion for one canvas                                                                                                                                        |
| **Swing**                     | Delaying every second step by $`\sigma`$ of a step, so pairs of steps shuffle ([Sonic Orbit](docs/deep/sonic-orbit.md#principle-the-score))                                                                                          |
| **Tarjan's SCC**              | Finding strongly connected components (cycles) in one depth-first pass                                                                                                                                                               |
| **Texel**                     | One cell of a texture, the GPU's grid unit                                                                                                                                                                                           |
| **TTFB**                      | Time to First Byte: how long the first byte of the page takes to arrive                                                                                                                                                              |
| **Topology optimisation**     | Finding where a part needs material at all, rather than how thick a given shape should be                                                                                                                                            |
| **Vorticity confinement**     | A force that restores small swirls lost to numerical diffusion                                                                                                                                                                       |
| **WCAG**                      | Web Content Accessibility Guidelines; the tests check level AA of version 2.2                                                                                                                                                        |
| **Web Vitals**                | The page-experience metrics LCP, CLS and INP, plus TTFB                                                                                                                                                                              |
| **Wordmark**                  | The site's name set as a graphic: Flicker Field's chemistry and Glyph Suite's grains both start with Mk.01                                                                                                                           |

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

Each engine stands on published work, cited in [`docs/deep`](docs/deep), [Lineage](#-lineage) and [`engines.md`](docs/engines.md). The numbered references at the end of this page are those works.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

<div align="center">

<sub><b>MK.01</b> · Mk.01&nbsp;SvelteKit&nbsp;WebStudio<br>Mk&nbsp;series&nbsp;№&nbsp;1&nbsp;of&nbsp;3 · MIT</sub><br>
<sub><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></sub>

</div>

[^kuhn]: H. W. Kuhn, "The Hungarian method for the assignment problem," _Naval Research Logistics Quarterly_ 2, 1955. Cited in [`pairs.ts`](src/lib/engine/swarm/pairs.ts).

[^auction]: D. P. Bertsekas, "A distributed algorithm for the assignment problem," working paper, Laboratory for Information and Decision Systems, MIT, 1979. Cited in [`pairs.ts`](src/lib/engine/swarm/pairs.ts).

[^edmonds]: J. Edmonds, "Maximum matching and a polyhedron with 0,1-vertices," _Journal of Research of the National Bureau of Standards_ 69B, 1965. Cited in [`matching.ts`](src/lib/engine/writer/matching.ts).

[^richtmyer]: R. D. Richtmyer, "The evaluation of definite integrals, and a quasi-Monte-Carlo method based on the properties of algebraic numbers," Los Alamos report LA-1342, 1951. Cited in [`ask.ts`](src/lib/engine/calc/ask.ts).

[^hilbert]: D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," _Mathematische Annalen_ 38, 1891. Named in [`curve.ts`](src/lib/engine/swarm/curve.ts).

[^kahn]: A. B. Kahn, "Topological sorting of large networks," _Communications of the ACM_ 5(11), 1962. Named in [`sheet.ts`](src/lib/engine/calc/sheet.ts) and [`engines.md`](docs/engines.md).

[^tarjan]: R. Tarjan, "Depth-first search and linear graph algorithms," _SIAM Journal on Computing_ 1(2), 1972. Named in [`sheet.ts`](src/lib/engine/calc/sheet.ts) and [`engines.md`](docs/engines.md).

[^pratt]: V. R. Pratt, "Top Down Operator Precedence," _POPL_, 1973. Cited in [`parser.ts`](src/lib/engine/calc/parser.ts).

[^interval]: R. E. Moore, _Interval Analysis_, Prentice-Hall, 1966. Cited in [`interval.ts`](src/lib/engine/calc/interval.ts).

[^ad]: S. Linnainmaa, "Taylor expansion of the accumulated rounding error," _BIT Numerical Mathematics_ 16(2), 1976. Cited in [`tape.ts`](src/lib/engine/calc/tape.ts).

[^robust]: A. Donzé and O. Maler, "Robust Satisfaction of Temporal Logic over Real-Valued Signals," _FORMATS_, 2010. Cited in [`unroll.ts`](src/lib/engine/calc/unroll.ts).

[^grayscott]: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred tank reactor: Oscillations and instabilities in the system A + 2B → 3B; B → C," _Chemical Engineering Science_ 39(6), 1984. Cited in [`recipe.ts`](src/lib/engine/reaction/recipe.ts).

[^pearson]: J. E. Pearson, "Complex Patterns in a Simple System," _Science_ 261, 1993. Cited in [`recipe.ts`](src/lib/engine/reaction/recipe.ts).

[^sims]: K. Sims, "Reaction-Diffusion Tutorial," [karlsims.com](https://www.karlsims.com/rd.html), © 2013–2016. It gives the weights 0.2 and 0.05, a map over F 0.01 to 0.1 and k 0.045 to 0.07, and "mitosis" (0.0367, 0.0649) and "coral growth" (0.0545, 0.062). [`recipe.ts`](src/lib/engine/reaction/recipe.ts) uses the same values and does not cite it.

[^brenier]: Y. Brenier, "Polar factorization and monotone rearrangement of vector-valued functions," _Communications on Pure and Applied Mathematics_ 44(4), 1991. Cited in [`transport.ts`](src/lib/engine/optics/transport.ts) and [`distance.ts`](src/lib/engine/glyph/distance.ts).

[^bfm]: M. Jacobs and F. Léger, "A fast approach to optimal transport: the back-and-forth method," _Numerische Mathematik_ 146, 2020. Cited in [`transport.ts`](src/lib/engine/optics/transport.ts).

[^schwartzburg]: Y. Schwartzburg, R. Testuz, A. Tagliasacchi and M. Pauly, "High-contrast Computational Caustic Design," _ACM Transactions on Graphics_ 33(4), 2014. Cited in [`lens.ts`](src/lib/engine/optics/lens.ts).

[^roberts]: S. Roberts, "On Three-bar Motion in Plane Space," _Proceedings of the London Mathematical Society_ s1-7(1), 1875. The theorem is named in [`cognates.ts`](src/lib/engine/linkage/cognates.ts).

[^alt]: H. Alt, "Über die Erzeugung gegebener ebener Kurven mit Hilfe des Gelenkvierecks," _Zeitschrift für Angewandte Mathematik und Mechanik_ 3, 1923, pp. 13–19. The code does not cite it.

[^levenberg]: K. Levenberg, "A Method for the Solution of Certain Non-Linear Problems in Least Squares," _Quarterly of Applied Mathematics_ 2(2), 1944. Named in [`giveway.ts`](src/lib/engine/linkage/giveway.ts).

[^wampler]: C. W. Wampler, A. P. Morgan and A. J. Sommese, "Complete Solution of the Nine-Point Path Synthesis Problem for Four-Bar Linkages," _Journal of Mechanical Design_ 114(1), 1992. Named in [`points.ts`](src/lib/engine/linkage/points.ts).

[^monodromy]: T. Duff, C. Hill, A. Jensen, K. Lee, A. Leykin and J. Sommars, "Solving polynomial systems via homotopy continuation and monodromy," _IMA Journal of Numerical Analysis_, 2018. The code does not cite it.

[^brewster]: D. Brewster, "On the communication of the structure of doubly refracting crystals to glass, muriate of soda, fluor spar, and other substances, by mechanical compression and dilatation," _Philosophical Transactions of the Royal Society_ 106, 1816. Cited in [`light.ts`](src/lib/engine/soft/light.ts).

[^delaunay]: B. Delaunay, "Sur la sphère vide," _Bulletin de l'Académie des Sciences de l'URSS_, 1934. Cited in [`mesh.ts`](src/lib/engine/ground/mesh.ts).

[^rivlin]: R. S. Rivlin, "Large elastic deformations of isotropic materials," _Philosophical Transactions of the Royal Society A_ 240, 1948. Cited in [`rubber.ts`](src/lib/engine/soft/rubber.ts).

[^curtiss]: C. F. Curtiss and J. O. Hirschfelder, "Integration of Stiff Equations," _Proceedings of the National Academy of Sciences_ 38(3), 1952. Cited in [`swing.ts`](src/lib/engine/soft/swing.ts).

[^nagtegaal]: J. C. Nagtegaal, D. M. Parks and J. R. Rice, "On numerically accurate finite element solutions in the fully plastic range," _Computer Methods in Applied Mechanics and Engineering_ 4(2), 1974. Cited in [`rubber.ts`](src/lib/engine/soft/rubber.ts).

[^bowyer]: A. Bowyer, "Computing Dirichlet tessellations," and D. F. Watson, "Computing the n-dimensional Delaunay tessellation with application to Voronoi polytopes," _The Computer Journal_ 24(2), 1981. Cited in [`mesh.ts`](src/lib/engine/ground/mesh.ts).

[^duff]: I. S. Duff and J. K. Reid, "The multifrontal solution of indefinite sparse symmetric linear systems," _ACM Transactions on Mathematical Software_ 9(3), 1983. Cited in [`fronts.ts`](src/lib/engine/ground/fronts.ts).

[^zz]: O. C. Zienkiewicz and J. Z. Zhu, "The superconvergent patch recovery and a posteriori error estimates. Part 1: The recovery technique," _International Journal for Numerical Methods in Engineering_ 33, 1992. Cited in [`light.ts`](src/lib/engine/soft/light.ts).

[^govindjee]: S. Govindjee and P. A. Mihalic, "Computational methods for inverse finite elastostatics," _Computer Methods in Applied Mechanics and Engineering_ 136, 1996, [doi:10.1016/0045-7825(96)01045-6](https://doi.org/10.1016/0045-7825%2896%2901045-6). The code does not cite it.

[^yokoyama]: Y. Yokoyama, B. R. Mitchell, A. Nassiri, B. L. Kinsey, Y. P. Korkolis and Y. Tagawa, "Integrated photoelasticity in a soft material: phase retardation, azimuthal angle, and stress-optic coefficient," _Optics and Lasers in Engineering_ 161, 2023 ([arXiv:2208.00769](https://arxiv.org/abs/2208.00769)). Cited in [`light.ts`](src/lib/engine/soft/light.ts).

[^demaine]: E. D. Demaine, M. L. Demaine and A. Lubiw, "Folding and Cutting Paper," _Japan Conference on Discrete and Computational Geometry_, 1998. Cited in [`creases.ts`](src/lib/engine/fold/creases.ts).

[^aichholzer]: O. Aichholzer, F. Aurenhammer, D. Alberts and B. Gärtner, "A novel type of skeleton for polygons," _Journal of Universal Computer Science_ 1(12), 1995. Cited in [`skeleton.ts`](src/lib/engine/fold/skeleton.ts).

[^bernhayes]: M. Bern and B. Hayes, "The complexity of flat origami," _SODA_, 1996. Cited in [`layers.ts`](src/lib/engine/fold/layers.ts).

[^bern]: M. Bern, E. Demaine, D. Eppstein and B. Hayes, "A Disk-Packing Algorithm for an Origami Magic Trick," _Fun with Algorithms_, 1998. Cited in [`disks.ts`](src/lib/engine/fold/disks.ts) and [`molecules.ts`](src/lib/engine/fold/molecules.ts).

[^sorkine]: O. Sorkine and M. Alexa, "As-Rigid-As-Possible Surface Modeling," _Symposium on Geometry Processing_, 2007. Cited in [`motion.ts`](src/lib/engine/fold/motion.ts).

[^michell]: A. G. M. Michell, "The limits of economy of material in frame-structures," _Philosophical Magazine_ 8(47), 1904. Cited in [`prove.ts`](src/lib/engine/bone/prove.ts).

[^zhang]: T. Y. Zhang and C. Y. Suen, "A fast parallel algorithm for thinning digital patterns," _Communications of the ACM_ 27(3), 1984. Cited in [`thin.ts`](src/lib/engine/ground/thin.ts).

[^bendsoe]: M. P. Bendsøe, "Optimal shape design as a material distribution problem," _Structural Optimization_ 1, 1989. Cited in [`grow.ts`](src/lib/engine/bone/grow.ts).

[^wang]: F. Wang, B. S. Lazarov and O. Sigmund, "On projection methods, convergence and robust formulations in topology optimization," _Structural and Multidisciplinary Optimization_ 43, 2011. Cited in [`grow.ts`](src/lib/engine/bone/grow.ts).

[^amir]: O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology optimization," _Structural and Multidisciplinary Optimization_ 49, 2014. Cited in [`plate.ts`](src/lib/engine/bone/plate.ts).

[^nca]: A. Mordvintsev, E. Randazzo, E. Niklasson and M. Levin, "Growing Neural Cellular Automata," _Distill_, 2020, [doi:10.23915/distill.00023](https://distill.pub/2020/growing-ca). Cited in [`rule.ts`](src/lib/engine/tissue/rule.ts).

[^adam]: D. P. Kingma and J. Ba, "Adam: A Method for Stochastic Optimization," _ICLR_, 2015 ([arXiv:1412.6980](https://arxiv.org/abs/1412.6980)). Named in [`shaders.ts`](src/lib/engine/tissue/shaders.ts), [`reaction/search.ts`](src/lib/engine/reaction/search.ts) and [`hologram/search.ts`](src/lib/engine/hologram/search.ts).

[^annealing]: S. Kirkpatrick, C. D. Gelatt and M. P. Vecchi, "Optimization by Simulated Annealing," _Science_ 220(4598), 1983. Cited in [`arrange.ts`](src/lib/engine/shadow/arrange.ts).

[^nets]: S. F. F. Gibson, "Constrained Elastic Surface Nets: Generating Smooth Surfaces from Binary Segmented Data," _MICCAI_, 1998, [doi:10.1007/BFb0056277](https://doi.org/10.1007/BFb0056277). Cited in [`skin.ts`](src/lib/engine/shadow/skin.ts).

[^taubin]: G. Taubin, "A Signal Processing Approach to Fair Surface Design," _SIGGRAPH_, 1995. Cited in [`skin.ts`](src/lib/engine/shadow/skin.ts).

[^hologram]: D. Gabor, "A New Microscopic Principle," _Nature_ 161, 1948, [doi:10.1038/161777a0](https://doi.org/10.1038/161777a0). The code does not cite it.

[^malitson]: I. H. Malitson, "Interspecimen Comparison of the Refractive Index of Fused Silica," _Journal of the Optical Society of America_ 55(10), 1965. Cited in [`light.ts`](src/lib/engine/hologram/light.ts).

[^stockham]: T. G. Stockham, "High-Speed Convolution and Correlation," _AFIPS Spring Joint Computer Conference_, 1966, [doi:10.1145/1464182.1464209](https://doi.org/10.1145/1464182.1464209). Cited in [`fourier.ts`](src/lib/engine/hologram/fourier.ts).

[^gerchberg]: R. W. Gerchberg and W. O. Saxton, "A Practical Algorithm for the Determination of Phase from Image and Diffraction Plane Pictures," _Optik_ 35, 1972. Cited in [`hologram-proof.mjs`](docs/tools/hologram-proof.mjs).

[^shadowart]: N. J. Mitra and M. Pauly, "Shadow Art," _ACM Transactions on Graphics_ 28(5), 2009. Cited in [`carve.ts`](src/lib/engine/shadow/carve.ts).

[^loschmidt]: J. Loschmidt, "Über den Zustand des Wärmegleichgewichtes eines Systems von Körpern mit Rücksicht auf die Schwerkraft," _Sitzungsberichte der Kaiserlichen Akademie der Wissenschaften, Wien_ 73, 1876.

[^verlet]: D. Levesque and L. Verlet, "Molecular dynamics and time reversibility," _Journal of Statistical Physics_ 72, 1993. Cited in [`gas.ts`](src/lib/engine/gas/gas.ts).

[^kwan]: M.-K. Kwan, "Graphic programming using odd or even points," _Acta Mathematica Sinica_ 10, 1960; in English in _Chinese Mathematics_ 1, 1962. Cited in [`route.ts`](src/lib/engine/writer/route.ts).

[^bobrow]: J. E. Bobrow, S. Dubowsky and J. S. Gibson, "Time-Optimal Control of Robotic Manipulators Along Specified Paths," _The International Journal of Robotics Research_ 4(3), 1985. Cited in [`pace.ts`](src/lib/engine/writer/pace.ts).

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

[^cuthill]: E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices," _Proceedings of the 24th National Conference of the ACM_, 1969. Named in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).

[^gordon]: C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," _Bulletin of the American Mathematical Society_ 27(1), 1992. Cited in [`twins.ts`](src/lib/engine/glyph/twins.ts). The pitches are from T. A. Driscoll, "Eigenmodes of Isospectral Drums," _SIAM Review_ 39(1), 1997, cited in [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts).

[^gibou]: F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric Discretization of the Poisson Equation on Irregular Domains," _Journal of Computational Physics_ 176(1), 2002. Cited in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).
