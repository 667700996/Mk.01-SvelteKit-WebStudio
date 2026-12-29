<a id="top"></a>

<div align="center">

<h1>
<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/hero-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/hero-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.svg">
  <img src="docs/media/hero-light.svg" width="100%" alt="MK.01 · SvelteKit WebStudio. A design-engineering portfolio. Digital matter, engineered. Six labs. Every engine hand-written. Zero runtime dependencies. Beside the words, Sonic Orbit's default score as four Euclidean rhythm rings under a playhead.">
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

**MK.01** makes ink flow into any word you type. Nothing is morphed: the page finds the forces itself, by differentiating its own fluid solver on your GPU while you watch. It makes any letter a drum, too, with the pitches that the letter's own shape allows. The same site keeps a drum pattern steady through main-thread stalls, and makes two CRDT replicas agree over a network that loses their messages.

It is the portfolio of [Hwan](https://github.com/667700996), a design engineer: six interactive labs, each on an engine written for it from scratch. Together they are 6,864 lines of engine source and 40 GLSL shaders, with no runtime dependency.

It is for anyone who reviews front-end, graphics or systems work and wants to read the code behind the pictures. [Roadmap](#-roadmap) lists what remains: a deployment, and real content in place of the template copy.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git
cd Mk.01-SvelteKit-WebStudio && npm install && npm run dev
```

It needs Node 22.18+ or 23.6+; [Quick start](#-quick-start) has the details.

## ◆ Demo

_Six labs in 25 seconds, each running on its own engine in the production build._

<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/media/holo-cascade-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/holo-cascade-light.webp">
  <img src="docs/media/demo.webp" width="100%" alt="Screen recording, dark theme. In Holo Cascade a bar of pale ink bursts into curls that lock into the word FLUID; coral grows out of the letters MK.01; particles orbit to the music; two grids diverge and converge; a dragged number rewrites a document; the letters of DRUM ripple as they are struck, and two unlike shapes follow.">
</picture>

<sub>The recording plays once, for 25&nbsp;s; reload to replay. Under reduced motion a still of Holo Cascade replaces it, and [Gallery](#-gallery) holds a still of every lab.</sub>

</div>

<details>
<summary><b>How the recording was made</b></summary>

<br>

Six takes of `npm run preview`, one for each lab, are cut together at their original speed and colour. Each is a DevTools screencast from Chrome for Testing 143 (Metal ANGLE) on an Apple M4, taken after the lab had run for a few seconds. The first starts at the solver's fiftieth attempt, just before the ink moves. Flicker Field uses its Coral preset at 24 solver steps a frame, Sense Grid starts partitioned, and Glyph Suite opens in Drum mode, where the Twins follow four blows. The other labs keep their defaults. The file is 960 × 660, 253 frames, 2.5&nbsp;MB.

</details>

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/media/metrics-narrow-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/media/metrics-narrow-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/metrics-dark.svg">
  <img src="docs/media/metrics-light.svg" width="100%" alt="Eight figures: 6,864 lines of engine source; 40 hand-written GLSL shaders; up to 16,384 instanced particles in one draw call; 0 runtime dependencies; 70 kB of home page JavaScript, gzip; 123 unit tests; 276 browser tests; 27 routes checked by axe.">
</picture>

<details>
<summary><b>Where each number comes from</b></summary>

<br>

- **6,864 lines of engine source.** The colophon counts them from the source; the table in [Deep dives](#-deep-dives) splits them by module.
- **40 GLSL shaders.** The colophon counts them too; the same table in [Deep dives](#-deep-dives) splits them by module.
- **16,384 instanced particles.** This is the top of the instance ladder in [Sonic Orbit](#sonic-orbit).
- **0 runtime dependencies.** [`package.json`](package.json) has only `devDependencies`; the client source maps and font files of `npx vite build --sourcemap` show only what [Design decisions](#-design-decisions) names.
- **70&nbsp;kB of home page JavaScript.** The size is measured on the production build, gzip; see [Performance](#-performance).
- **123 unit tests and 276 browser tests.** [Quality and correctness](#-quality-and-correctness) describes both suites.
- **27 routes checked by axe.** [Accessibility](#-accessibility) says how they are checked.

[`evidence.md`](docs/evidence.md) lists each figure on this page that is written in digits, with its method and where to check it. Last checked on 2026-12-29.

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
<sub>[Surface](#surface)&nbsp;· [GL&nbsp;toolkit](#gl-toolkit)&nbsp;· [Holo&nbsp;Cascade](#holo-cascade)&nbsp;· [Flicker&nbsp;Field](#flicker-field)&nbsp;· [Sonic&nbsp;Orbit](#sonic-orbit)&nbsp;· [Glyph&nbsp;Suite](#glyph-suite)&nbsp;· [Sense&nbsp;Grid](#sense-grid)&nbsp;· [Quantum&nbsp;Docs](#quantum-docs)</sub>

◆&nbsp;**Check it**<br>
[Performance](#-performance)&nbsp;· [Quality&nbsp;and&nbsp;correctness](#-quality-and-correctness)&nbsp;· [Accessibility](#-accessibility)

◆&nbsp;**Behind it**<br>
[Design&nbsp;decisions](#-design-decisions)&nbsp;· [Lineage](#-lineage)&nbsp;· [Codebase](#-codebase)&nbsp;· [Development](#-development)&nbsp;· [History](#-history)&nbsp;· [Roadmap](#-roadmap)&nbsp;· [The&nbsp;Mk&nbsp;series](#-the-mk-series)&nbsp;· [Licence](#-licence-and-credits)

## ◆ At a glance

_Six labs on six engines, with one shared core beneath them and two test suites around them._

The six labs come first, then the four areas around them:

| Part                                | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[Holo Cascade](#holo-cascade)**   | Makes ink flow into a word you type: an adjoint of the fluid solver finds the forces, on the GPU. In a second mode you stir the fluid yourself (32 shaders for both).<br><sub>Source: [`inverse.ts`](src/lib/engine/fluid/inverse.ts), [`writing.ts`](src/lib/engine/fluid/writing.ts) · Tests: [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts), [`writing.test.ts`](tests/writing.test.ts)</sub>                                                                                                                                                |
| **[Flicker Field](#flicker-field)** | Grows Gray–Scott reaction–diffusion out of the wordmark, with 3 fragment shaders on the GPU.<br><sub>Source: [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) · Tests: [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                   |
| **[Sonic Orbit](#sonic-orbit)**     | Plays a generative score on the audio clock, whose spectrum steers up to 16,384 instanced particles on the GPU (1 program, 2 shaders).<br><sub>Source: [`engine.ts`](src/lib/engine/audio/engine.ts) · Tests: [`theory.test.ts`](src/lib/engine/audio/theory.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                          |
| **[Glyph Suite](#glyph-suite)**     | Makes every letter a drum: solves its shape for the pitches it can sound, in a Web Worker, and rings it where you strike (2 shaders). In a second mode, up to 9,000 particles draw a wordmark on an OffscreenCanvas.<br><sub>Source: [`membrane.ts`](src/lib/engine/glyph/membrane.ts), [`drum.ts`](src/lib/engine/glyph/drum.ts), [`field.ts`](src/lib/engine/glyph/field.ts) · Tests: [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts), [`drum.test.ts`](tests/drum.test.ts), [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts)</sub> |
| **[Sense Grid](#sense-grid)**       | Converges two replicas of a canvas over a lossy, partitionable network, on the main thread with Canvas 2D and BroadcastChannel.<br><sub>Source: [`lww.ts`](src/lib/engine/crdt/lww.ts) · Tests: [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                             |
| **[Quantum Docs](#quantum-docs)**   | Recomputes a document whose numbers are formulas through a dependency graph, in the DOM with no canvas.<br><sub>Source: [`sheet.ts`](src/lib/engine/calc/sheet.ts) · Tests: [`calc.test.ts`](src/lib/engine/calc/calc.test.ts), [`labs.test.ts`](tests/labs.test.ts)</sub>                                                                                                                                                                                                                                                                                 |
| **Pages**                           | Serves a SvelteKit 2 site, mostly prerendered, with Svelte 5 runes, View Transitions, a <kbd>⌘</kbd>+<kbd>K</kbd> command palette, RSS, a sitemap and JSON-LD.<br><sub>Try: `npm run dev` · Source: [`src/routes`](src/routes) · Tests: [`smoke.test.ts`](tests/smoke.test.ts), [`interactions.test.ts`](tests/interactions.test.ts), [`seo.test.ts`](tests/seo.test.ts), [`contact.test.ts`](tests/contact.test.ts)</sub>                                                                                                                                 |
| **Shared core**                     | Gives the engines one canvas lifecycle, a GL toolkit, OKLab colour maths and seeded random numbers.<br><sub>Source: [`surface.ts`](src/lib/engine/surface.ts), [`gl/index.ts`](src/lib/engine/gl/index.ts), [`color.ts`](src/lib/engine/color.ts), [`random.ts`](src/lib/engine/random.ts) · Tests: [`gl.test.ts`](src/lib/engine/gl/gl.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts), [`random.test.ts`](src/lib/engine/random.test.ts)</sub>                                                                                                 |
| **Craft**                           | Sets the design tokens, reduced motion and AA contrast.<br><sub>Source: [`tokens.css`](src/lib/styles/tokens.css) · Tests: [`a11y.test.ts`](tests/a11y.test.ts), [`color.test.ts`](src/lib/engine/color.test.ts)</sub>                                                                                                                                                                                                                                                                                                                                     |
| **Proof**                           | Runs Vitest beside the source, Playwright on two devices, axe in both themes, and LCP and CLS budgets.<br><sub>Try: `npm test` · Source: [`tests`](tests) · Tests: [`performance.test.ts`](tests/performance.test.ts), [`a11y.test.ts`](tests/a11y.test.ts)</sub>                                                                                                                                                                                                                                                                                          |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Why

_A portfolio is judged by what it shows about its author, so this one shows the parts that usually hide behind a library._

The first architecture decision record, [ADR 0001](docs/adr/0001-no-runtime-dependencies.md), puts the stance in one line: _"A WebGL fluid built on a library shows that the author can install it."_ So every lab runs on code written for it. Each claim names where it is checked:

- **The fluid is solved for its cause.** Holo Cascade works out which forces would make a given word, and [`inverse.test.ts`](src/lib/engine/fluid/inverse.test.ts) checks its hand-derived gradient against finite differences.
- **A letter's sound comes from its shape.** Glyph Suite works out the pitches of a skin cut to the letter. [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) checks them against shapes whose pitches are known.
- **No library does the hard part.** [`package.json`](package.json) has only `devDependencies`. The fluid solver, the drums, the synthesiser, the CRDT and the formula parser are all in [`src/lib/engine`](src/lib/engine), ready to read.
- **The site counts itself.** The colophon is the site's how-it-is-built page, and it counts its engine statistics from the source at build time ([`colophon/+page.server.ts`](src/routes/colophon/+page.server.ts)).
- **The home page stays light.** [`performance.test.ts`](tests/performance.test.ts) fails if GLSL, the synthesiser, the formula sheet or the glyph host reaches it.
- **The replicas converge.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) replays 60 deltas in 8 delivery orders for each of 25 seeds, then brings three replicas together over a lossy network.
- **The pictures are live, and the craft is checked.** [`labs.test.ts`](tests/labs.test.ts) stirs each GPU lab and requires the frame to change. Axe finds no serious WCAG 2.2 AA violation on 27 routes ([`a11y.test.ts`](tests/a11y.test.ts)), and the build fails on a broken link between prerendered pages ([`svelte.config.ts`](svelte.config.ts)).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Gallery

_This is what those engines draw: twenty screens of the production build, each following your GitHub theme._

A folded table shows both themes side by side. Copy in a studio's voice on these screens is template text; see [Roadmap](#-roadmap).

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/holo-cascade-dark.webp">
  <img src="docs/media/holo-cascade-light.webp" width="100%" alt="Holo Cascade: ink with torn, curling edges spells FLUID, black in the light theme and near white in the dark. The corner readouts say Flow / The word and 60 FPS; a play button and a time slider sit below.">
</picture><br><sub><b>Holo Cascade.</b> A bar of ink has flowed into the word, under forces the page found for itself.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flicker-field-dark.webp">
  <img src="docs/media/flicker-field-light.webp" width="100%" alt="Flicker Field: Gray–Scott spots dividing in the Mitosis preset, seeded from the wordmark. The readouts say Gray–Scott / Mitosis and 60 FPS · 0.8K steps/s.">
</picture><br><sub><b>Flicker Field.</b> The reaction steps an RG32F ping-pong pair with a 9-point Laplacian on a torus.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-orbit-dark.webp">
  <img src="docs/media/sonic-orbit-light.webp" width="100%" alt="Sonic Orbit while playing: a tilted ring of instanced particles, brightest along its inner band, above a Stop button. The readouts say Bar 4 · step 09 and 60 FPS.">
</picture><br><sub><b>Sonic Orbit.</b> Web Audio plays Euclidean rhythms, and instancing draws the particles.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/glyph-suite-dark.webp">
  <img src="docs/media/glyph-suite-light.webp" width="100%" alt="Glyph Suite in Drum mode: the letters of DRUM just after a blow, covered in rounded patches of two colours with contour lines. Each letter has a row of pitch marks below. The readouts say Skin / Strike it and 60 FPS.">
</picture><br><sub><b>Glyph Suite.</b> Each letter is a drum of its own shape. The marks below are the pitches it can sound.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-grid-dark.webp">
  <img src="docs/media/sense-grid-light.webp" width="100%" alt="Sense Grid: replica A and replica B, two grids of 20 × 14 cells with identical colours and the same digest, 034971ad. The readouts say Converged and 0 in flight.">
</picture><br><sub><b>Sense Grid.</b> An LWW-Map CRDT with a hybrid logical clock also syncs over BroadcastChannel.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/quantum-docs-dark.webp">
  <img src="docs/media/quantum-docs-light.webp" width="100%" alt="Quantum Docs: a paragraph whose blue numbers can be dragged, beside the 13-cell formula source, which reports 7 cells recomputed in 0.10 ms, and the dependency graph; the paragraph under the numbers reads 1.12 s, inside the budget by 1.38 s.">
</picture><br><sub><b>Quantum Docs.</b> A Pratt parser, Kahn order and Tarjan SCC stand behind the numbers.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/home-dark.webp">
  <img src="docs/media/home-light.webp" width="100%" alt="The home page: the statement 'Digital matter, engineered.' set large on the 12-column grid, under the kicker 'We make technology feel inevitable.'">
</picture><br><sub><b>Home.</b> The LCP element is never animated in.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/labs-dark.webp">
  <img src="docs/media/labs-light.webp" width="100%" alt="The labs index: the heading 'Living web experiments.', a lead, two buttons, the counts LIVE 04, PROTOTYPE 02 and ARCHIVED 00, and the tops of the first three lab cards.">
</picture><br><sub><b>Labs index.</b> Each entry loads its engine only when opened.</sub>
</td>
</tr>
</table>

<details>
<summary><b>Twelve more screens: pages, tools and phone views</b></summary>

<br>

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/work-dark.webp">
  <img src="docs/media/work-light.webp" width="100%" alt="The work index: the heading 'Selected systems.', a lead about three case studies, and the first two rows of the case-study table, Kinesis and Aether.">
</picture><br><sub><b>Work.</b> The copy and figures of the three sample case studies are placeholders.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/case-study-dark.webp">
  <img src="docs/media/case-study-light.webp" width="100%" alt="The Kinesis case study: the title, a one-line summary and a hero plate where orbits circle a central body over a dot grid.">
</picture><br><sub><b>Sample case study.</b> The hero plate is live, not a picture.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/journal-dark.webp">
  <img src="docs/media/journal-light.webp" width="100%" alt="The journal index: the heading 'Thoughts on code, craft, and chaos.', category filters with counts, a search field, '5 ENTRIES' and the top of the latest entry's title.">
</picture><br><sub><b>Journal (sample entries).</b> The entries are Markdown and MDX, read through mdsvex.</sub>
</td><td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/article-dark.webp">
  <img src="docs/media/article-light.webp" width="100%" alt="The sample article Expressive Motion Systems for the Modern Web, set in the site's long-form typography.">
</picture><br><sub><b>Sample article.</b> Reading time is counted at 220 words a minute.</sub>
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
  <img src="docs/media/contact-light.webp" width="100%" alt="The contact page with name, email, project type and brief fields.">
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
  <img src="docs/media/perf-hud-light.webp" width="100%" alt="The performance HUD over the sample Aether case study, on a local preview, listing FPS, LCP, CLS, INP, TTFB, route, transfer and DOM size for this visit.">
</picture><br><sub><b>Performance HUD.</b> Pressing <kbd>P</kbd> shows this visit's Web Vitals, here on a local preview.</sub>
</td>
</tr><tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-home-dark.webp">
  <img src="docs/media/mobile-home-light.webp" width="72%" alt="The home page on a Pixel 7: the kicker 'We make technology feel inevitable.' above the statement 'Digital matter, engineered.'">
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

| Light                                                                                                                                                | Dark                                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-light.webp" alt="Holo Cascade, light theme">                                            | <sub>Holo Cascade</sub><br><img src="docs/media/holo-cascade-dark.webp" alt="Holo Cascade, dark theme">                                            |
| <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-light.webp" alt="Flicker Field, light theme">                                         | <sub>Flicker Field</sub><br><img src="docs/media/flicker-field-dark.webp" alt="Flicker Field, dark theme">                                         |
| <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-light.webp" alt="Sonic Orbit, light theme">                                               | <sub>Sonic Orbit</sub><br><img src="docs/media/sonic-orbit-dark.webp" alt="Sonic Orbit, dark theme">                                               |
| <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-light.webp" alt="Glyph Suite, light theme">                                               | <sub>Glyph Suite</sub><br><img src="docs/media/glyph-suite-dark.webp" alt="Glyph Suite, dark theme">                                               |
| <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-light.webp" alt="Sense Grid, light theme">                                                  | <sub>Sense Grid</sub><br><img src="docs/media/sense-grid-dark.webp" alt="Sense Grid, dark theme">                                                  |
| <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-light.webp" alt="Quantum Docs, light theme">                                            | <sub>Quantum Docs</sub><br><img src="docs/media/quantum-docs-dark.webp" alt="Quantum Docs, dark theme">                                            |
| <sub>Home</sub><br><img src="docs/media/home-light.webp" alt="Home, light theme">                                                                    | <sub>Home</sub><br><img src="docs/media/home-dark.webp" alt="Home, dark theme">                                                                    |
| <sub>Labs index</sub><br><img src="docs/media/labs-light.webp" alt="Labs index, light theme">                                                        | <sub>Labs index</sub><br><img src="docs/media/labs-dark.webp" alt="Labs index, dark theme">                                                        |
| <sub>Work</sub><br><img src="docs/media/work-light.webp" alt="Work, light theme">                                                                    | <sub>Work</sub><br><img src="docs/media/work-dark.webp" alt="Work, dark theme">                                                                    |
| <sub>Sample case study</sub><br><img src="docs/media/case-study-light.webp" alt="Sample case study, light theme">                                    | <sub>Sample case study</sub><br><img src="docs/media/case-study-dark.webp" alt="Sample case study, dark theme">                                    |
| <sub>Journal (sample entries)</sub><br><img src="docs/media/journal-light.webp" alt="Journal (sample entries), light theme">                         | <sub>Journal (sample entries)</sub><br><img src="docs/media/journal-dark.webp" alt="Journal (sample entries), dark theme">                         |
| <sub>Sample article</sub><br><img src="docs/media/article-light.webp" alt="Sample article, light theme">                                             | <sub>Sample article</sub><br><img src="docs/media/article-dark.webp" alt="Sample article, dark theme">                                             |
| <sub>About</sub><br><img src="docs/media/about-light.webp" alt="About, light theme">                                                                 | <sub>About</sub><br><img src="docs/media/about-dark.webp" alt="About, dark theme">                                                                 |
| <sub>Colophon</sub><br><img src="docs/media/colophon-light.webp" alt="Colophon, light theme">                                                        | <sub>Colophon</sub><br><img src="docs/media/colophon-dark.webp" alt="Colophon, dark theme">                                                        |
| <sub>Contact</sub><br><img src="docs/media/contact-light.webp" alt="Contact, light theme">                                                           | <sub>Contact</sub><br><img src="docs/media/contact-dark.webp" alt="Contact, dark theme">                                                           |
| <sub>⌘K palette</sub><br><img src="docs/media/palette-light.webp" alt="⌘K palette, light theme">                                                     | <sub>⌘K palette</sub><br><img src="docs/media/palette-dark.webp" alt="⌘K palette, dark theme">                                                     |
| <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-light.webp" alt="Grid overlay, light theme">                                            | <sub>Grid overlay</sub><br><img src="docs/media/grid-overlay-dark.webp" alt="Grid overlay, dark theme">                                            |
| <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-light.webp" alt="Performance HUD, light theme">                                          | <sub>Performance HUD</sub><br><img src="docs/media/perf-hud-dark.webp" alt="Performance HUD, dark theme">                                          |
| <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-light.webp" width="72%" alt="Home on Pixel 7, light theme">                            | <sub>Pixel 7 · home</sub><br><img src="docs/media/mobile-home-dark.webp" width="72%" alt="Home on Pixel 7, dark theme">                            |
| <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-light.webp" width="72%" alt="Flicker Field on Pixel 7, light theme"> | <sub>Pixel 7 · Flicker Field</sub><br><img src="docs/media/mobile-flicker-field-dark.webp" width="72%" alt="Flicker Field on Pixel 7, dark theme"> |

<sub>Captured from <code>npm run preview</code> with the system colour scheme emulated: desktop at 1,280 × 900 and device pixel ratio 2, stored 1,400&nbsp;px wide (the home page 1,680&nbsp;px), Pixel 7 at its own profile. The Glyph Suite and Sense Grid stages were extended with their own background to match the height of the image beside them. Pages were captured with reduced motion so that scroll reveals are complete. Labs were captured running; the Pixel 7 Flicker Field capture came before its first frame-rate sample, so its corner reads "-- FPS".</sub>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Quick start

_Four commands take you from a clone to all six labs running on your machine._

> [!IMPORTANT]
> Use **Node 22.18 or later on the 22 line, or 23.6 or later**; check with `node --version`. The configuration file is TypeScript ([`svelte.config.ts`](svelte.config.ts)), and Node strips its types without a flag from 23.6 on, and on the 22 line from 22.18; 23.0 to 23.5 need the `--experimental-strip-types` flag.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git
cd Mk.01-SvelteKit-WebStudio
npm install
npm run dev
```

Open <http://localhost:5173> and press <kbd>⌘</kbd>+<kbd>K</kbd> (or <kbd>Ctrl</kbd>+<kbd>K</kbd>) to jump to a page, case study, lab or journal entry.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Installation

_Node and a browser run the site; one more download runs every check that CI runs._

| Requirement | Version and why                                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js     | 22.18+ on the 22 line, or 23.6+ (CI uses Node 22); see the note in [Quick start](#-quick-start)                                             |
| npm         | ships with Node; the lockfile is `package-lock.json`                                                                                        |
| A browser   | WebGL2, with float render targets for Holo Cascade and Flicker Field; Sonic Orbit needs WebGL2 only, and the rest of the site needs neither |
| Chromium    | installed by Playwright, for `npm run test:e2e` and the measuring scripts in [`docs/tools`](docs/tools)                                     |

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

These are the `run` steps of [`ci.yml`](.github/workflows/ci.yml), in its order, after checkout and setup-node. The fifth installs the browser for the browser suite. On Linux, `--with-deps` also installs the system libraries that Chromium needs. On macOS and Windows you can leave it out.

To serve the production build yourself:

```sh
npm run build
npm run preview    # http://localhost:4173
```

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Usage

_Once the site runs, one shortcut reaches every lab, and each lab answers to your pointer._

Every lab control is a native element or an ARIA slider that takes the keyboard, except Flicker Field's Pearson map. The map and the stages are pointer only.

| Keys                                                                                                               | Does                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <kbd>⌘</kbd>+<kbd>K</kbd><br><kbd>Ctrl</kbd>+<kbd>K</kbd><br><kbd>/</kbd>                                          | Search pages, case studies, labs and journal entries, and run commands                                                                                                                     |
| <kbd>G</kbd>                                                                                                       | Overlay the column grid (12 columns, 4 on a phone) with its gutter and margin                                                                                                              |
| <kbd>P</kbd>                                                                                                       | Show this visit's FPS, LCP, CLS, INP, TTFB, last route change, transfer and DOM size                                                                                                       |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>Home</kbd> <kbd>End</kbd>                                                           | Move Holo Cascade's focused time slider, so the ink runs forwards or back                                                                                                                  |
| <kbd>Esc</kbd>                                                                                                     | Close the palette or the mobile menu and return focus                                                                                                                                      |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>PgUp</kbd> <kbd>PgDn</kbd> <kbd>Home</kbd> <kbd>End</kbd> | Step a focused Quantum Docs number (<kbd>PgUp</kbd> and <kbd>PgDn</kbd> ×10, <kbd>Home</kbd> and <kbd>End</kbd> to its limits); drag it, or hold <kbd>Shift</kbd> to drag ten times slower |

<kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>/</kbd>, <kbd>G</kbd> and <kbd>P</kbd> are handled in [`CommandPalette.svelte`](src/lib/components/layout/CommandPalette.svelte), which opens the [grid overlay](src/lib/components/layout/GridOverlay.svelte) and the [performance HUD](src/lib/components/layout/PerfHud.svelte). <kbd>Esc</kbd> closes the palette through its native `<dialog>`, and the mobile menu in [`SiteHeader.svelte`](src/lib/components/layout/SiteHeader.svelte). The keys that step a number are in [`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte). [`interactions.test.ts`](tests/interactions.test.ts) presses <kbd>⌘</kbd>+<kbd>K</kbd>, <kbd>G</kbd>, <kbd>P</kbd> and <kbd>Esc</kbd>, [`labs.test.ts`](tests/labs.test.ts) steps a Quantum Docs number with the arrow keys, and [`writing.test.ts`](tests/writing.test.ts) does the same to Holo Cascade's time.

Shortcuts are ignored while you type in a field or hold <kbd>⌘</kbd>, <kbd>Ctrl</kbd> or <kbd>Alt</kbd> (<kbd>⌘</kbd>+<kbd>K</kbd> and <kbd>Ctrl</kbd>+<kbd>K</kbd> still open the palette), and a held key does not repeat. The theme (Auto, Light or Dark) is set from the footer or the palette, and it is applied before the first paint.

On a lab's stage, the pointer does this:

- **Holo Cascade.** Drag across the ink to smear it, and the lab plans again from what you left. In Stir mode a mouse stirs the fluid as it moves; a pen or finger presses first.
- **Glyph Suite.** A mouse or pen pushes the particles aside; a finger presses first. In Drum mode, press a letter to strike it, or drag across the word to strike each letter in turn. The link `/labs/glyph-suite#drum` opens that mode.
- **Flicker Field and Sense Grid.** Drag to paint.
- **Sonic Orbit.** A mouse or pen moving over the stage tilts the ring.

In those five labs the controls sit in the Parameters panel next to the stage, or under it below 64&nbsp;rem (1,024&nbsp;px); [Accessibility](#-accessibility) says how each is operated. Sonic Orbit has two exceptions: its **Play generative score** button sits on the stage, and its step cells sit below the Instrument. Quantum Docs has no stage: drag or key its blue numbers, and edit each formula in its source panel.

In Holo Cascade, Flicker Field, Sonic Orbit and Glyph Suite, **Reset** restores the defaults listed in [Reference](#-reference); Sonic Orbit keeps its current seed.

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Architecture

_Behind every lab stand the same five layers and one rule: each layer depends only on the layers beneath it._

Engines import nothing from Svelte (`grep -rn svelte src/lib/engine` finds nothing), and components make no WebGL calls: they use the scene interface they receive. The block diagram shows the five layers, top to bottom: routes; the `Instrument` frame and its controls, and `registry.ts`; the six engines; the shared core (`gl/`, `surface.ts`, `color.ts`, `random.ts`); and the browser platform.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93", "nodeTextColor": "#ffffff", "textColor": "#ffffff"}, "themeCSS": ".label, .label p, .label span, .nodeLabel { color: #ffffff !important; fill: #ffffff !important; }"}}%%
block-beta
  columns 6
  routes["Routes · pages, rss.xml, sitemap.xml, search.json"]:6
  space:6
  inst["Instrument · Range · Toggle · Segmented"]:3 reg["registry.ts · one import() per lab"]:3
  space:6
  fluid["fluid"] reaction["reaction"] audio["audio"] glyph["glyph"] crdt["crdt"] calc["calc"]
  space:6
  gl["gl/ · programs, targets, passes"]:2 surface["surface.ts · canvas lifecycle"]:2 color["color.ts · random.ts"]:2
  space:6
  platform["WebGL2 · Web Audio · Workers · OffscreenCanvas · BroadcastChannel · Observers"]:6
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  class routes ink
  class inst,reg accent
  class fluid,reaction,audio,glyph,crdt,calc violet
  class gl,surface,color azure
  class platform ink
```

<sub>Colour key for the diagrams in this section: blue, components and the main thread; violet, lab engines; azure, the shared core; dark grey, routes, content and platform; grey, `$modules` and the build's output. In an engine's own diagrams, colour only groups related nodes, and every node is named.</sub>

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/layers-dark.svg">
  <img src="docs/media/diagrams/layers-light.svg" width="100%" alt="Layer diagram: routes on top; the Instrument frame and its controls, and registry.ts, below; then the six engines fluid, reaction, audio, glyph, crdt and calc; then gl, surface.ts, color.ts and random.ts; and the platform APIs at the bottom.">
</picture>

</details>

At run time the work spreads over five execution contexts, four in each tab plus the other tabs. The diagram shows what each context runs and what travels between them:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart LR
  accTitle: Five execution contexts at run time
  accDescr: The main thread, which runs the UI, the CRDT and the formula sheet, sends work to the GPU (fluid, reaction, orbits, drums), the audio thread (the Web Audio graph) and a module worker (the glyph field or the drum solver). Over a BroadcastChannel it exchanges messages with other tabs.
  tabs["Other tabs<br/>the same Sense Grid"]:::ink
  subgraph Tab["One browser tab"]
    main["Main thread<br/>UI · CRDT · formula sheet"]:::accent
    gpu["GPU<br/>fluid · reaction<br/>orbits · drums"]:::violet
    audio["Audio thread<br/>Web Audio graph"]:::violet
    worker["Module worker<br/>glyph field<br/>or drum solver"]:::violet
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
  <img src="docs/media/diagrams/contexts-light.svg" width="100%" alt="Execution contexts: the main thread (UI, CRDT, formula sheet) sends work to the GPU (fluid, reaction, orbits, drums), the audio thread (Web Audio graph) and a module worker (glyph field or drum solver), and exchanges messages with other tabs over a BroadcastChannel.">
</picture>

</details>

The content flow shows what enters at build time, and that a lab page in the browser pulls in exactly one engine:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart LR
  accTitle: Content at build time, one engine at run time
  accDescr: At build time, posts and articles become prerendered pages and feed rss.xml, sitemap.xml and search.json; project and experiment JSON become pages, and the experiment JSON gives $modules each lab's links; $modules holds the lab, case-study and team lists that pages, the sitemap and search.json read. In the browser, the command palette reads search.json, and a lab page imports one engine through registry.ts.
  md["posts · articles<br/>Markdown, MDX"]:::ink
  json["projects · experiments<br/>JSON"]:::ink
  modules["$modules<br/>lab, case-study<br/>and team lists"]:::soft
  rss["rss.xml"]:::soft
  sitemap["sitemap.xml"]:::soft
  search["search.json"]:::soft
  pages["prerendered<br/>pages"]:::soft
  palette["⌘K palette"]:::accent
  chunk["registry.ts<br/>one import()"]:::accent
  engine["one lab<br/>engine"]:::violet
  md --> rss & sitemap & search & pages
  json --> pages
  json -- "lab links" --> modules
  modules --> sitemap & search & pages
  search -- "at run time" --> palette
  pages -- "at run time" --> chunk --> engine
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

A lab page knows only a slug. Its `load` awaits the lab's own chunk, so the prerendered HTML already holds the whole instrument and **nothing moves when the engine starts**. On 2026-12-29 all six pages kept their height to the pixel at 1,280 × 900, 1,920 × 1,080 and 390 × 844, with JavaScript off and on. A test in [`performance.test.ts`](tests/performance.test.ts) holds them to it.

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

- [**Surface**](#surface): one lifecycle for every live canvas
- [**GL toolkit**](#gl-toolkit): one WebGL2 toolkit for every GPU scene
- [**Holo Cascade**](#holo-cascade): ink that flows into any word, by a fluid solver run through its own adjoint
- [**Flicker Field**](#flicker-field): Gray–Scott reaction–diffusion growing out of the wordmark
- [**Sonic Orbit**](#sonic-orbit): a generative score that holds its rhythm through main-thread stalls
- [**Glyph Suite**](#glyph-suite): letters that ring as drums, each with the pitches of its own shape
- [**Sense Grid**](#sense-grid): two replicas that agree over a bad network
- [**Quantum Docs**](#quantum-docs): a document whose numbers are formulas

| Module                                                 | Lines¹ | Shaders | Unit tests² |
| ------------------------------------------------------ | -----: | ------: | ----------: |
| [core](#surface)<br><sub>surface, colour, random</sub> |    237 |       0 |          10 |
| [gl](#gl-toolkit)<br><sub>shared by the GPU labs</sub> |    369 |       1 |           5 |
| [fluid](#holo-cascade)<br><sub>Holo Cascade</sub>      |  2,517 |      32 |           7 |
| [reaction](#flicker-field)<br><sub>Flicker Field</sub> |    283 |       3 |           — |
| [audio](#sonic-orbit)<br><sub>Sonic Orbit</sub>        |    592 |       2 |          13 |
| [glyph](#glyph-suite)<br><sub>Glyph Suite</sub>        |  2,023 |       2 |          21 |
| [crdt](#sense-grid)<br><sub>Sense Grid</sub>           |    263 |       0 |          34 |
| [calc](#quantum-docs)<br><sub>Quantum Docs</sub>       |    580 |       0 |          29 |

<sub>¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's code-only figure is 5,975 (see [Codebase](#-codebase)).<br>² Vitest cases after parameterised tests expand: `color.ts` has 6 and `random.ts` 4; the 4 search tests sit outside `src/lib/engine`. The fluid row includes `reference.ts`, 218 lines of float64 solver that only the tests and [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) run. The colophon counts `it()` blocks instead (71). A dash means the module has no unit tests and is checked in the browser. [What the tests do not cover](#not-covered) lists the untested files, and each topic's Tests label names its browser tests.</sub>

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

**Why.** Six live canvases (the home page's pointer-driven lattice, under "Live experiment", and the five labs that draw) need the same sizing, scheduling, sleeping and preference handling. Written six times, they would drift apart, so [ADR 0002](docs/adr/0002-one-canvas-lifecycle.md) puts all of it in [`createSurface`](src/lib/engine/surface.ts) and leaves a scene only to draw. Glyph Suite is the exception on its default path: its canvas belongs to a worker, so [`host.ts`](src/lib/engine/glyph/host.ts) mirrors the observers on the page, and the worker runs its own loop with $`\Delta t`$ clamped to 1/30&nbsp;s. Only its main-thread fallback calls `createSurface`.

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

_Three GPU labs share one WebGL2 toolkit instead of a 3D library._

**Source.** [`gl/index.ts`](src/lib/engine/gl/index.ts)<br>
**Tests.** [`gl.test.ts`](src/lib/engine/gl/gl.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The class diagram shows the toolkit: programs, render targets, ping-pong pairs and full-screen passes:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}, "class": {"hideEmptyMembersBox": true}}}%%
classDiagram
  accTitle: Classes of the GL toolkit
  accDescr: GLContext holds the WebGL2 context and float capability flags and tracks every resource for dispose. Program keeps uniform locations by name; Target pairs a texture with a framebuffer and its texel size; Swap holds a read and a write Target for ping-pong passes. A Pass draws a Program into a Target, and a missing capability raises GLUnsupportedError.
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
  Program <-- Pass : uses
  Target <.. Pass : draws into
  Target --* Swap : holds two
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** Four labs draw on the GPU: Holo Cascade, Flicker Field, Sonic Orbit and Glyph Suite's Drum mode. They need only programs, render targets, ping-pong pairs, full-screen passes and a way back from a lost context. All of it fits in 369 lines, so nothing is hidden behind a library.

**Principle.** `createGL` probes the context before any scene runs. It needs WebGL2, and with `requireHalfFloat`, which the fluid, reaction and drum scenes set, at least one of `EXT_color_buffer_float` or `EXT_color_buffer_half_float`. It also records whether float textures filter linearly. A missing capability raises `GLUnsupportedError`, which the lab turns into a sentence.

**Structure.** Four details of the toolkit:

- **No vertex buffers.** One oversized triangle takes its corners from `gl_VertexID` (`FULLSCREEN_VERTEX`), so there is no diagonal seam and no buffer to bind.
- **Shader errors explain themselves.** `annotateShaderLog` quotes the failing GLSL line with its neighbours and line numbers, marked with `>`.
- **Framebuffers are checked.** An incomplete target raises a typed error, so a broken target fails with a message instead of drawing black.
- **Lost contexts come back.** `mountScene` destroys the scene on `webglcontextlost` and creates a new one on `webglcontextrestored`. Parameters live outside the scene, so they survive.

**Cost.** `createProgram` reflects every uniform location once, at link time, so a pass sets uniforms from a map and never queries the driver per frame. A pass binds one attribute-less vertex array and draws three vertices.

**Tests.** [`gl.test.ts`](src/lib/engine/gl/gl.test.ts) checks that the log quotes the failing line, and that logs it cannot parse pass through unchanged. It also checks that `mountScene` rebuilds a scene after a loss, stops listening once unmounted and reports why a scene cannot start. Context creation needs a real WebGL2 context (in CI, SwiftShader's), so the live-frames test in [`labs.test.ts`](tests/labs.test.ts) covers it, with a case each for Holo Cascade, Flicker Field and Sonic Orbit. A second test takes the context away from each of the three and gives it back, and [`drum.test.ts`](tests/drum.test.ts) does the same to a drum.

**Limits.** The simulation's state lives on the GPU, so after a lost context the fluid and the pattern start over. If the browser never gives the context back, the lab stays paused until the visitor reloads it.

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

_Gray–Scott reaction–diffusion growing out of the wordmark: two numbers decide what kind of pattern lives, and the lab lets you walk between them._

**Source.** [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) · [`FlickerField.svelte`](src/lib/components/labs/experiments/FlickerField.svelte)<br>
**Tests.** [`labs.test.ts`](tests/labs.test.ts)

The flowchart shows one frame, which steps the simulation several times and then shades the result:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: One Flicker Field frame
  accDescr: A seed of the wordmark mask and random nuclei, plus the pointer brush, feeds the simulation, which steps a 9-point Laplacian with Euler integration and swaps read and write textures several times per frame. The display treats v as a height field and colours it with an OKLab ramp mixed from live tokens.
  seed["Seed<br/>wordmark mask<br/>+ random nuclei"]:::ink --> sim
  subgraph sim["Simulation · RG32F"]
    direction LR
    s1["Step<br/>9-point L<br/>Euler"]:::violet --> s2["swap read ⇄ write"]:::violet --> s1
  end
  brush(["pointer brush<br/>v → 0.5<br/>u → 0.25"]):::ink --> sim
  sim --> shade["Display<br/>v as a height field"]:::violet
  shade --> ramp["OKLab ramp<br/>mixed from live tokens"]:::accent
  ramp --> out[("canvas")]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style sim fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** The pattern is not drawn: it grows from one local rule, so two sliders are enough to change what survives. Every texel takes hundreds of small steps a second, and only a GPU does that in real time.

**Principle.** Gray–Scott[^grayscott] on a torus, with $`D_u = 1`$, $`D_v = 0.5`$ and explicit Euler at $`\Delta t = 1`$. Both fields are clamped to $`[0, 1]`$ after each step:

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

The state texture is `RG32F` wherever the GPU can render to it, and `RG16F` elsewhere. Gray–Scott's small per-step changes survive in float32 but blur in float16. The lab reports which format your device granted.

**Cost.** 14 solver steps a frame by default (1–32 on the slider). Under reduced motion the lab runs a bounded burst of 2,400 steps, so patterns still develop, and then holds still. A brush stroke tops the budget up to 600 steps, and a parameter change tops it up to 1,200.

**Tests.** The live-frames test paints and requires the frame to change ([`labs.test.ts`](tests/labs.test.ts)).

**Limits.** The grid has one texel for every two CSS pixels and is at most 640 texels wide. A resize that changes the grid starts the pattern again from the wordmark.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sonic Orbit

_A generative score whose rhythm holds through main-thread stalls of up to 95&nbsp;ms, with every sound synthesised at run time._

**Source.** [`engine.ts`](src/lib/engine/audio/engine.ts) · [`theory.ts`](src/lib/engine/audio/theory.ts) · [`orbit.ts`](src/lib/engine/audio/orbit.ts)<br>
**Tests.** [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

Two clocks keep the groove: a timer looks ahead on the audio clock and schedules each step at an exact time, and the interface lights a step only when the audio clock reaches it:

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

**Why.** JavaScript timers drift and stall, but music cannot.

**Principle.** Every sound is synthesised at run time. Nothing is sampled, and the reverb's impulse response is seeded stereo noise under a power-law envelope, $`(1 - x)^{3.5}`$, where $`x`$ runs from 0 to 1 across the 3.2&nbsp;s buffer. Four pieces of arithmetic carry the lab: the voices, two clocks, the rhythms and the orbits.

**Voices:** The bell is two-operator FM[^chowning]: a sine modulator at 3.5 times the carrier frequency swings the carrier. Its depth peaks at $`2.2f`$ after a 2&nbsp;ms attack and decays over 0.6&nbsp;s:

<div align="center">

$`\displaystyle \begin{aligned} f_{\text{inst}}(t) &= f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right)\\ D(2\,\mathrm{ms}) &= 2.2f \end{aligned}`$

</div>

**Two clocks:** Following Chris Wilson's _A Tale of Two Clocks_[^wilson], a timer fires every 25&nbsp;ms. It schedules every step that falls inside the next 120&nbsp;ms of the audio clock, at sample-accurate times. With $`\Delta = \tfrac{60}{4\,\mathrm{BPM}}`$, swing $`\sigma`$ and steps $`i`$ counted from 0:

<div align="center">

$`\displaystyle \begin{gathered} \text{schedule step } i \iff t_i < t_{\text{audio}} + 120\,\mathrm{ms}\\ t_{i+1} = t_i + \Delta\left(1 + (-1)^i \sigma\right) \end{gathered}`$

</div>

The interface hears about a step only once `currentTime` has reached it, so what you see matches what you hear.

The windows overlap, so a tick up to 95&nbsp;ms late (look-ahead minus one tick) leaves no gap. Times count from the first Play: `start()` schedules at once, putting the first step ($`i = 0`$) at 60&nbsp;ms, and the 25&nbsp;ms timer ticks after that. A later Play goes on from the first step the scheduler had not yet booked.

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

**Structure.** The flowchart shows the five voices feeding one bus:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: The Sonic Orbit audio graph
  accDescr: Kick, hat and bass feed the bus at 0.8. Bell and pad feed both the bus and a 0.45 send into a convolver with a procedural 3.2 s impulse response. Both reach a compressor at minus 18 dB and 4 to 1, then the master gain and a 512-point analyser on the way to the speakers; the spectrum drives up to 16,384 particles.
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
  fft["Analyser<br/>FFT 512"]:::accent
  out[("destination")]:::ink
  gpu[["up to 16,384 particles<br/>256-bin spectrum each frame"]]:::azure
  kick & hat & bass --> bus
  bell & pad --> bus
  bell & pad --> send
  send --> rev --> comp
  bus --> comp --> master --> fft --> out
  fft -. getByteFrequencyData .-> gpu
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef azure fill:#0070cf,stroke:#00aaf2,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

**Cost.** One `drawArraysInstanced` call draws every particle; the quad's corners come from `gl_VertexID`, so the only per-frame buffer or texture upload is the 256-byte spectrum. The instance count adapts to the device, and because the seeds are independent and identically distributed, the first _n_ instances are always a uniform subsample:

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

**Tests.** [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) checks Euclidean evenness for every $`1 \le k \le n \le 32`$, that rotation is a cyclic shift, equal temperament around A440, and melodies that stay in register. The browser test presses **Play generative score**, waits for the bar and step readout and toggles a step cell ([`labs.test.ts`](tests/labs.test.ts)).

**Limits.** A stall longer than 95&nbsp;ms can be heard: the scheduler then books steps at times that have already passed. Only the theory has unit tests; no test listens to the sound.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Glyph Suite

_Every letter becomes a drum: the page works out the pitches that the letter's own shape can sound, and it rings where you strike it._

**Source.** [`membrane.ts`](src/lib/engine/glyph/membrane.ts) · [`skins.ts`](src/lib/engine/glyph/skins.ts) · [`strike.ts`](src/lib/engine/glyph/strike.ts) · [`twins.ts`](src/lib/engine/glyph/twins.ts) · [`drum.ts`](src/lib/engine/glyph/drum.ts) · [`field.ts`](src/lib/engine/glyph/field.ts) · [`hilbert.ts`](src/lib/engine/glyph/hilbert.ts) · [`host.ts`](src/lib/engine/glyph/host.ts)<br>
**Tests.** [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts) · [`strike.test.ts`](src/lib/engine/glyph/strike.test.ts) · [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts) · [`drum.test.ts`](tests/drum.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The lab has two modes: Swarm, a wordmark of particles, which opens first, and Drum. The flowchart shows Drum, which solves a word once and then only adds up what it found:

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

**Swarm mode.** Thousands of springs, each with its own draw call, would compete with the page for the main thread. The page therefore hands the canvas to a module worker ([`glyph.worker.ts`](src/lib/engine/glyph/glyph.worker.ts)), which simulates and draws there. The page rasterises the word with the loaded web fonts and sends one jittered sample per grid cell. When the word changes, both point clouds are sorted along a Hilbert curve[^hilbert] and paired by rank. Points that are close on the curve are close on the canvas, so neighbouring particles in one word are paired with neighbouring points in the next. Each particle is a damped spring towards its target $`\mathbf{g}`$, integrated semi-implicitly ([`field.ts`](src/lib/engine/glyph/field.ts) `step`):

<div align="center">

$`\displaystyle \begin{aligned} \psi &= \sin(a + t)\cos(b - 0.7t)\\ &\quad + \tfrac{1}{2}\sin(c + 1.3t)\\ \mathbf{v}_{\text{turb}} &= \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)\\ \mathbf{a} &= k(\mathbf{g} - \mathbf{x}) + 24{,}000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}}\\ \mathbf{v} &\leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t}\\ \mathbf{x} &\leftarrow \mathbf{x} + \mathbf{v}\,\Delta t \end{aligned}`$

</div>

Turbulence is the curl of an analytic stream function $`\psi`$, so the flow is divergence-free and swirls without bunching. There $`a = 0.011x`$, $`b = 0.013y`$ and $`c = 0.023x + 0.017y`$, and $`t`$ is 0.6 × the field's simulated time in seconds. $`k`$ is the tension, $`\mathbf{f}_{\text{ptr}}`$ the pointer's repulsion and $`\tau`$ the "Curl turbulence" slider, which is 0 under reduced motion. $`\kappa`$ is the velocity kept per second ("Velocity kept / s"); raising it to the power $`\Delta t`$ makes the damping independent of the frame rate.

**Cost.** On an Apple M4 a word takes a median of 0.5&nbsp;s to solve, over 22 words, or 1.1&nbsp;s when other programs keep the machine busy. The letters of a word share 12,000–12,500 grid points, and each skin has 40 modes. A blow then costs the page a median of 7–11&nbsp;ms, most of it for the sound. The first one takes 0.1–0.2&nbsp;s, while the browser opens the audio device. Frames stay at a median of 16.7&nbsp;ms while the letters ring. Drum's code is 13.5&nbsp;kB gzip and arrives only when you open the mode. Swarm draws 9,000 particles, or 5,000 on a phone, as squares with `fillRect`, one call per particle. The lab watches for main-thread long tasks while it runs and reports them.

**Tests.** Each claim has its own check. The first two rows are also unit tests on coarser grids; all five are printed by [`drum-proof.mjs`](docs/tools/drum-proof.mjs):

| Question                     | Against                                                              | Result                                                                                                               |
| ---------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Are the pitches right?       | a square and a disc, whose pitches are known, on about 10,000 points | the lowest within 0.01%, the first 20 within 0.2%; the error falls with the square of the cell                       |
| Do the twins match?          | each other, and the six pitches that Driscoll published[^gordon]     | 40 pitches within 0.03% of each other, the six within 0.11%; a rectangle of equal area and outline length is 35% off |
| Is a pitch missed?           | the count of signs, in every letter of 22 words                      | none                                                                                                                 |
| Does it sound like the wave? | the wave equation on the same grid, stepped through time             | 12 of 12 peaks agree within 0.03 of a frequency bin                                                                  |
| Is the inverse worth it?     | the same Lanczos iteration on the matrix itself                      | 13–21 times slower, over several runs                                                                                |

[`drum.test.ts`](tests/drum.test.ts) strikes the letters on both devices, compares the twins, and types blanks and symbols. It also removes the worker, takes the GPU context away and asks for reduced motion. For Swarm, [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts) checks that the curve is a bijection with unit steps on 2², 4², 16² and 64² grids, and that rank order keeps neighbours close. Glyph Suite has a case in the live-frames test, which stirs the stage and requires the frame to change. Another browser test requires the lab to report the Web Worker render thread, and checks that typing "Signal" into the Word field presses the matching preset chip.

**Limits.** Corners that point inwards are solved less exactly: the lowest pitch of an L is 0.14% off on 10,800 points. The wave check shares the grid with the solver, so it tests the modes and not the grid. The skin is ideal: it has no stiffness and moves no air, and how fast each mode fades is chosen, not derived. Two pieces less than a grid cell apart become one skin, and so do joined letters. Swarm's count is fixed when the lab opens and does not adapt to a slow device. No test runs its main-thread fallback.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Sense Grid

_Collaboration has to survive bad networks: here you make the network lossy, slow or partitioned and watch two replicas agree anyway._

**Source.** [`hlc.ts`](src/lib/engine/crdt/hlc.ts) · [`lww.ts`](src/lib/engine/crdt/lww.ts) · [`network.ts`](src/lib/engine/crdt/network.ts) · [`replica.ts`](src/lib/engine/crdt/replica.ts)<br>
**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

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

**Cost.** A merge costs one stamp comparison per key in the delta. A local write sends a one-entry delta, so it costs one comparison on each receiving replica. Anti-entropy resends the full state, at most 20 × 14 = 280 entries. A merge returns only the keys whose visible value changed, so the lab flashes exactly those cells.

**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) has 34 cases. The clock stays monotonic when wall time stands still or runs backwards. String order equals stamp order. For each of 25 seeds, 60 conflicting deltas replayed in eight shuffled orders, with random duplicates, reach the same digest. Merge is commutative, associative and idempotent. Deletion converges. Three replicas converge after 35% loss, 20% duplication and a partition, once anti-entropy runs. In the browser, the replicas must diverge under a partition and converge when healed ([`labs.test.ts`](tests/labs.test.ts)).

**Limits.** The last writer wins, so one of two concurrent writes to a cell is lost. A deleted cell stays in the map as a tombstone, and nothing collects it.

</details>

<p align="right"><a href="#-deep-dives">↑&nbsp;Deep&nbsp;dives</a> · <a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

### Quantum Docs

_A document whose numbers are formulas: drag one, and only the sentences that depend on it change._

**Source.** [`parser.ts`](src/lib/engine/calc/parser.ts) · [`sheet.ts`](src/lib/engine/calc/sheet.ts) · [`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte)<br>
**Tests.** [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) · [`labs.test.ts`](tests/labs.test.ts)

The flowchart follows source text to updated prose:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
flowchart TB
  accTitle: From formula to prose
  accDescr: Source text is tokenised and Pratt-parsed with spans on every node, then turned into a dependency graph with a reverse index. Tarjan's algorithm finds cycles, which become errors that mark their readers upstream. Otherwise Kahn's algorithm orders only the affected subgraph, each cell is evaluated once, and the prose updates.
  src["lcp = handshake<br/>+ download<br/>+ parse * 0.4"]:::ink --> parse["Tokenise → Pratt parse<br/>spans on every node"]:::accent
  parse --> dag["Dependency graph<br/>+ reverse index"]:::accent
  dag --> scc{"Tarjan SCC"}:::accent
  scc -- "cycle" --> cyc["cycle error names its cells;<br/>readers get 'upstream'"]:::danger
  scc -- "acyclic" --> kahn["Kahn order<br/>affected subgraph only"]:::accent
  kahn --> evaluate["evaluate<br/>each cell once"]:::accent
  evaluate --> prose["prose updates"]:::ink
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef danger fill:#c4271d,stroke:#ff6b5e,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

<details>
<summary><b>How it works</b></summary>

<br>

**Why.** A drag changes one number many times a second. Recomputing everything each time is wasted work, and a formula that reads itself must not hang the page.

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

**Structure.** The flowchart shows the 13 cells of the document's sheet. Five are inputs that you drag in the prose, and one is a constant:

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

That is the "1.12&nbsp;s … inside the budget, by 1.38&nbsp;s" in the [Quantum Docs screenshot](#-gallery). Its source panel cuts the lcp formula off after `parse`; the cell holds `handshake + download + parse * 0.4`.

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

**Cost.** The source panel reports how many cells were recomputed and how long it took: 7 cells in 0.10&nbsp;ms in the [Quantum Docs screenshot](#-gallery). Kahn order is computed over the cells downstream of the edit only, so an edit touches $`V'`$ cells and $`E'`$ references rather than the whole sheet.

**Tests.** [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) has 29 cases. Precedence and associativity are checked by printing the parse tree. The parse tree's root records its source span. Only downstream cells recompute, each once, in topological order. A cycle is named instead of overflowing the stack, the cells behind it settle once each, and all recover when it is broken. Errors propagate with their cause, and non-finite results are rejected. In the browser, editing an input recomputes the downstream cells, and a cycle is reported and then healed ([`labs.test.ts`](tests/labs.test.ts)).

**Limits.** Values are numbers, text and booleans; there are no ranges of cells. The cycle search is recursive, so in Node a chain of 4,000 cells, each reading the one before, overflows the stack; the document has 13.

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
  accDescr: A work project has one project-content JSON file and a lab experiment has one experiment JSON file and one component imported by the registry. Posts are filed under a category. Search entries index projects, experiments and posts.
  WORK_PROJECT ||--|| PROJECT_CONTENT : "projects/slug.json"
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
  accDescr: A work project has one project-content JSON file and a lab experiment has one experiment JSON file and one component imported by the registry. Posts are filed under a category. Search entries index projects, experiments and posts.
  WORK_PROJECT ||--|| PROJECT_CONTENT : "projects/slug.json"
  LAB_EXPERIMENT ||--|| EXPERIMENT_CONTENT : "experiments/slug.json"
  LAB_EXPERIMENT ||--|| LAB_COMPONENT : "registry import()"
  POST }o--|| CATEGORY : "filed under"
  SEARCH_ENTRY }o--o| WORK_PROJECT : indexes
  SEARCH_ENTRY }o--o| LAB_EXPERIMENT : indexes
  SEARCH_ENTRY }o--o| POST : indexes
  WORK_PROJECT {
    string slug PK
    string title
    string summary
    string year
    string industry
    string[] tags
  }
  PROJECT_CONTENT {
    object hero
    object[] kpis
    string[] outcomes
    string[] services
    object[] chapters
    object[] timeline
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

**Journal entry.** The files are `src/posts/*.md` or `src/content/articles/*.mdx`, read by [`content.ts`](src/lib/server/content.ts). Drafts are dropped, and reading time is words ÷ 220, rounded, at least 1 minute. Every key is optional. `title` defaults to the slug, and `date` to none; the entry then sorts last and shows no date. `description` defaults to `excerpt` (which the articles use) and then to nothing, `category` to "Uncategorized", `tags` to none, `author` to "Mk.01 Studio" and `draft` to false.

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

**Search index.** `/search.json` is prerendered and fetched on the first <kbd>⌘</kbd>+<kbd>K</kbd>. It holds 27 entries: 13 pages, 6 labs, 5 journal entries and 3 case studies. Labs, case studies and journal entries add `keywords`.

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

| Name        | What it does                                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `dev`       | `vite dev`, at <http://localhost:5173>                                                                           |
| `build`     | `vite build`: builds and prerenders every page except `/blog` and `/contact`, which render per request           |
| `preview`   | `vite preview`, at <http://localhost:4173>                                                                       |
| `check`     | `svelte-kit sync`, then `svelte-check` on `tsconfig.json`: strict TypeScript and Svelte                          |
| `lint`      | `prettier --check . && eslint --ext .ts,.svelte .`; `.svelte` files are left to ESLint                           |
| `format`    | `prettier --write .`, which rewrites files                                                                       |
| `test:unit` | `vitest run`: the unit suite, in about 2&nbsp;s                                                                  |
| `test:e2e`  | `playwright test`: builds and serves on :4173 (locally it reuses a server already there), then runs both devices |
| `test`      | unit, then browser: a unit failure stops it after about 2&nbsp;s, before the browser suite                       |

### Environment

The app reads no environment variables. `CI` changes only the browser suite ([`playwright.config.ts`](playwright.config.ts)): it forbids `test.only`, retries once, uses the GitHub reporter and never reuses a running server.

### Site settings

The settings in [`site.ts`](src/lib/config/site.ts):

<details>
<summary><b>Every site setting, its default and its use</b></summary>

<br>

| Name           | Default                                          | What it does                                                                                  |
| -------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `name`         | MK.01 — Creative Technologist & Product Engineer | Names the site in meta tags and structured data, and titles a page without a title of its own |
| `shortName`    | MK.01                                            | Ends every other page title and names the RSS feed                                            |
| `url.origin`   | `https://mk1.studio`                             | Feeds canonical URLs, the sitemap and the RSS feed                                            |
| `url.basePath` | `""`                                             | Sits between the origin and the path of an absolute URL                                       |
| `description`  | A one-line portfolio summary                     | Fills the meta tags of a page without a description of its own                                |
| `keywords`     | Eight search keywords                            | Fills the `keywords` meta tag                                                                 |
| `social`       | Twitter, GitHub, Dribbble and LinkedIn handles   | Placeholders ([Roadmap](#-roadmap))                                                           |
| `contactEmail` | `studio@mk1.dev`                                 | A placeholder ([Roadmap](#-roadmap))                                                          |
| `language`     | `en` (`locale` `en_US`)                          | Sets the language of the RSS feed and the `og:locale` tag                                     |

</details>

Set `url.origin` and [`robots.txt`](static/robots.txt) to your own domain before deploying; `robots.txt` names the sitemap.

### Lab parameters

Every control of the six labs, as its component sets it:

<details>
<summary><b>Every control, its default and its range</b></summary>

<br>

| Name                           | Default           | What it does                                                                                   |
| ------------------------------ | ----------------- | ---------------------------------------------------------------------------------------------- |
| **Holo Cascade**               |                   |                                                                                                |
| Mode                           | Write             | Write or Stir; the next six rows are Write's                                                   |
| Word                           | `FLUID`           | Free text of up to eight letters, or a preset chip                                             |
| Time · Play / Pause            | playing           | Slider from the bar through the word and past it · button                                      |
| Steps per second               | 9                 | Range 1–30                                                                                     |
| Show the forces                | off               | Switch                                                                                         |
| Restart                        | —                 | Button: lays a new bar and finds the forces again                                              |
| Check gradient                 | —                 | Button: compares the adjoint's slope with trial runs                                           |
| Pressure iterations            | 24                | Range 1–60                                                                                     |
| Vorticity confinement          | 28                | Range 0–60                                                                                     |
| Dissipation                    | 0.90&nbsp;/s      | Range 0–4, step 0.05                                                                           |
| Splat radius                   | 0.22              | Range 0.05–0.8                                                                                 |
| Show velocity field            | off               | Switch                                                                                         |
| Burst · Clear                  | —                 | Buttons: eight splats in a ring · empty the field                                              |
| Reset                          | —                 | Button: restores this lab's defaults                                                           |
| **Flicker Field**              |                   |                                                                                                |
| Feed rate F                    | 0.0367            | Range 0.01–0.10, step 0.0005                                                                   |
| Kill rate k                    | 0.0649            | Range 0.045–0.070, step 0.0005                                                                 |
| Solver steps / frame           | 14                | Range 1–32                                                                                     |
| Brush radius                   | 9&nbsp;texels     | Range 3–24                                                                                     |
| Preset                         | —                 | Six chips that set F and k: Mitosis (the defaults), Coral, Labyrinth, Solitons, Worms, Bubbles |
| Pearson map                    | Mitosis           | Drag to set F and k together; pointer only, so the sliders are the keyboard path               |
| Reseed from wordmark           | —                 | Button                                                                                         |
| Reset                          | —                 | Button: restores this lab's defaults                                                           |
| **Sonic Orbit**                |                   |                                                                                                |
| Tempo                          | 112&nbsp;BPM      | Range 70–160                                                                                   |
| Density                        | 0.45              | Range 0–1, step 0.05                                                                           |
| Swing                          | 8%                | Range 0–30%                                                                                    |
| Mode                           | Lydian            | One of Lydian, Dorian, Aeolian and Penta, which is pentatonic                                  |
| Seed                           | `0x2a`            | Button "New seed": a random seed                                                               |
| Play generative score / Stop   | stopped           | Button                                                                                         |
| Step cells                     | the default score | 4 × 16 toggle buttons (kick, hat, bass, bell)                                                  |
| Reset                          | —                 | Button: restores this lab's defaults but keeps the seed                                        |
| **Glyph Suite**                |                   |                                                                                                |
| Mode                           | Swarm             | One of Swarm and Drum; each keeps its own word                                                 |
| Word, in Swarm                 | `Mk.01`           | Free text or a preset chip                                                                     |
| Weight                         | 720               | Range 100–900, step 10                                                                         |
| Spring tension                 | 34&nbsp;/s²       | Range 2–120                                                                                    |
| Curl turbulence                | 0.35              | Range 0–1.5                                                                                    |
| Velocity kept / s              | 6%                | Range 0.5–60%, step 0.5%                                                                       |
| Word, in Drum                  | `DRUM`            | Up to eight characters, a preset chip, or Twins                                                |
| Strike                         | —                 | A button for each letter, and Roll for all of them                                             |
| Lowest pitch                   | 82&nbsp;Hz        | Range 40–220                                                                                   |
| Ring                           | 0.70&nbsp;s       | Range 0.1–2, step 0.05                                                                         |
| Mallet                         | felt              | Range 0–1, step 0.05: from stick through felt to palm                                          |
| One mode alone                 | off               | Range 0–40: shows where one mode rests                                                         |
| Sound                          | on                | Switch                                                                                         |
| Reset                          | —                 | Button: restores this lab's defaults                                                           |
| **Sense Grid**                 |                   |                                                                                                |
| Latency                        | 450&nbsp;ms       | Range 0–2,000&nbsp;ms, step 10                                                                 |
| Packet loss                    | 10%               | Range 0–60%                                                                                    |
| Duplication                    | 5%                | Range 0–50%                                                                                    |
| Partition the network          | off               | Switch                                                                                         |
| Ink                            | Ink               | One of Ink, Accent, Third, Fourth (toggle buttons)                                             |
| Concurrent edits on both sides | —                 | Button                                                                                         |
| **Quantum Docs**               |                   |                                                                                                |
| `scripts`                      | 180&nbsp;KB       | Range 0–2,000, step 5                                                                          |
| `images`                       | 420&nbsp;KB       | Range 0–5,000, step 10                                                                         |
| `fonts`                        | 60&nbsp;KB        | Range 0–400, step 5                                                                            |
| `bandwidth`                    | 9&nbsp;Mbps       | Range 0.5–100, step 0.5                                                                        |
| `rtt`                          | 150&nbsp;ms       | Range 5–600, step 5                                                                            |
| Formulas                       | 13 cells          | A text field per cell, including the five inputs                                               |
| New cell · Add                 | —                 | A `name = formula` field and its button                                                        |

<sub>Read from each lab's component in [`labs/experiments`](src/lib/components/labs/experiments). `theory.ts` defines seven scales (lydian, ionian, dorian, aeolian, phrygian, pentatonic, hirajoshi), and the lab offers four of them.</sub>

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Performance

_The home page carries no lab engine, and opening a lab adds 9.9–26.5&nbsp;kB gzip._

The browser suite fails if a home-page script carries one of four engine markers: GLSL, the synthesiser, the formula sheet or the glyph host.

> [!NOTE]
> Bytes were measured on 2026-12-29 from `npm run build` and `npm run preview` with [`measure-bundle.mjs`](docs/tools/measure-bundle.mjs). It opens the home page and each lab, records every script each one requests and gzips each file at level 9; the build's remaining scripts make up "other pages". Bytes do not depend on the machine. Frame rates do, so none are quoted as benchmarks here.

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

The home page loads 36 JavaScript files: 166&nbsp;kB uncompressed (163&nbsp;KiB), 70.3&nbsp;kB gzip. The chart shows what each lab page loads beyond the home page's files:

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
  accDescr: Beyond the 70.3 kB gzip of the home page, Holo Cascade loads 26.5 kB, Flicker Field 12.7, Sonic Orbit 16.7, Glyph Suite 15.7, Sense Grid 11.4 and Quantum Docs 9.9.
  title "JavaScript a lab loads beyond the home page (kB, gzip)"
  x-axis ["Holo Cascade", "Flicker Field", "Sonic Orbit", "Glyph Suite", "Sense Grid", "Quantum Docs"]
  y-axis "kB" 0 --> 30
  bar [26.5, 12.7, 16.7, 15.7, 11.4, 9.9]
```

<details>
<summary><b>Static image of this diagram</b></summary>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/lab-bytes-dark.svg">
  <img src="docs/media/diagrams/lab-bytes-light.svg" width="100%" alt="Bar chart of JavaScript each lab loads beyond the home page, in kB gzip: Holo Cascade 26.5, Flicker Field 12.7, Sonic Orbit 16.7, Glyph Suite 15.7, Sense Grid 11.4, Quantum Docs 9.9.">
</picture>

</details>

Glyph Suite's Drum mode adds 13.5&nbsp;kB more when you open it. The per-lab figures overlap, because eleven chunks, 9.5&nbsp;kB gzip together, are shared by two or more labs. The flow diagram splits all 192.4&nbsp;kB of client JavaScript so that every byte is counted once:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/js-flow-dark.svg">
  <img src="docs/media/diagrams/js-flow-light.svg" width="100%" alt="Sankey diagram of 192.4 kB of client JavaScript, gzip: 70.3 kB for the home page and runtime, 47.7 kB for other pages and 74.4 kB of lab chunks, of which 9.5 kB is shared by two or more labs. The folded table gives every part.">
</picture>

<sub>Drawn with Mermaid `sankey-beta` and committed as an image, because Mermaid blends sankey links with `multiply`, which turns them black on a dark page. Chunk names hash differently per build, so a rebuild moves the total by a few bytes. The source is [`js-flow.mmd`](docs/media/diagrams/js-flow.mmd), recoloured to match this page.</sub>

<details>
<summary><b>The same split as a table</b></summary>

<br>

| Part                             | kB gzip |
| -------------------------------- | ------: |
| Home page and runtime            |    70.3 |
| Other pages                      |    47.7 |
| Lab chunks                       |    74.4 |
| &emsp;Glyph Suite, Drum included |    22.2 |
| &emsp;Holo Cascade               |    17.7 |
| &emsp;shared by two or more labs |     9.5 |
| &emsp;Sonic Orbit                |     7.7 |
| &emsp;Quantum Docs               |     6.9 |
| &emsp;Sense Grid                 |     5.5 |
| &emsp;Flicker Field              |     4.9 |

</details>

**Where the savings come from.** Each engine's own savings are under Cost in its "How it works" fold in [Deep dives](#-deep-dives). The site adds two more:

| Technique                                                                       | What it saves                         |
| ------------------------------------------------------------------------------- | ------------------------------------- |
| One `import()` per lab, in [`registry.ts`](src/lib/components/labs/registry.ts) | you download one engine, not six      |
| A static [`search.json`](src/routes/search.json/+server.ts)                     | search costs nothing until you use it |

**CI.** [Run 52489190431](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/runs/52489190431) on `main` (2026-12-29) took 14&nbsp;min 51&nbsp;s, with 260 of the browser tests. The chart shows its step times, read from the step timestamps:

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

_123 unit tests check the maths beside the source, and 276 browser tests check the built site the way a visitor meets it._

The unit tests cover the fluid's adjoint, the drums' pitches and sound, music theory, the Hilbert curve, the CRDT, the formula sheet, colour, random numbers, search, shader-log annotation and recovery from a lost GPU context. Some are exhaustive, some property-based and some fixed examples. Pages and the GPU, audio and glyph engines are checked the way a visitor meets them.

The flowchart shows the checks that run on every push to `main` and every pull request, in order:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The checks in order
  accDescr: Static checks: svelte-check with strict TypeScript, then ESLint with Prettier. Then Vitest beside the source, 123 tests. Then the production build, whose prerender crawl fails on a broken page link, and Playwright against it on desktop Chrome and Pixel 7.
  static["<b>① Static · seconds</b><br/>svelte-check<br/>Prettier · ESLint"]:::soft
  unit["<b>② Vitest · 123 tests</b><br/>fluid adjoint, 12 directions<br/>drums of known pitch<br/>CRDT, 25 seeds × 8 orders<br/>rhythms, 1 ≤ k ≤ n ≤ 32<br/>Hilbert curve bijection<br/>formula cycles<br/>colour · random · search<br/>shader log · context loss"]:::violet
  build["<b>③ vite build</b><br/>the prerender crawl fails<br/>on a broken page link"]:::soft
  e2e["<b>④ Playwright · 276 tests</b><br/>a11y, axe on 27 routes<br/>smoke, 200 and one h1<br/>labs, frames and recovery<br/>writing, a real solve<br/>drum, every pitch found<br/>interactions, palette<br/>performance budgets<br/>SEO · contact form"]:::accent
  static --> unit --> build --> e2e
  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
```

The browser suite runs every file on desktop Chrome and on Pixel 7. A full local run on 2026-12-29 gave 262 passed and 14 skipped; its duration depends on the machine. In CI the build and suite take 842&nbsp;s. The skips are declared: twelve tests of keys, audio or the ink solver do not run on Pixel 7, and two mobile-menu tests do not run on desktop.

| Browser test file                                    |   Tests |
| ---------------------------------------------------- | ------: |
| [`a11y.test.ts`](tests/a11y.test.ts)                 |     108 |
| [`smoke.test.ts`](tests/smoke.test.ts)               |      58 |
| [`interactions.test.ts`](tests/interactions.test.ts) |      30 |
| [`labs.test.ts`](tests/labs.test.ts)                 |      24 |
| [`writing.test.ts`](tests/writing.test.ts)           |      22 |
| [`drum.test.ts`](tests/drum.test.ts)                 |      16 |
| [`performance.test.ts`](tests/performance.test.ts)   |       8 |
| [`seo.test.ts`](tests/seo.test.ts)                   |       6 |
| [`contact.test.ts`](tests/contact.test.ts)           |       4 |
| **All, on both devices**                             | **276** |

**What the other browser tests check.** The axe tests are in [Accessibility](#-accessibility), the lab tests in [Deep dives](#-deep-dives) and the budgets in [Performance](#-performance).

- **Smoke.** In [`smoke.test.ts`](tests/smoke.test.ts), each of the 27 routes in [`routes.ts`](tests/routes.ts) returns 200, has exactly one `<h1>` and a visible `<main>`, does not scroll sideways and logs no error. Unknown routes return the 404 page. The RSS feed and the sitemap answer with an XML declaration.
- **SEO.** In [`seo.test.ts`](tests/seo.test.ts), error pages are `noindex` with no canonical link and no JSON-LD. Each page's structured data says what it is (`WebSite`, `WebPage`, `Article`). Filtered journal views stay out of the index but pass their links.
- **Contact.** In [`contact.test.ts`](tests/contact.test.ts), the form is validated on the server and returns a composed message, both enhanced and with JavaScript disabled.
- **Interactions.** [`interactions.test.ts`](tests/interactions.test.ts) covers the palette, the theme persisting and setting the browser chrome colour, the mobile menu, ARIA tabs, the HUD, the colophon's live contrast figures, an MDX article's body and the journal search filter. The shortcuts work while a radio has focus but not while typing. A tap on the Mono/R sample case study's hero plate sets its tempo, and the copy-email command reports that the clipboard is blocked.

<a id="not-covered"></a>**What the tests do not cover.** Nine gaps are known:

- the performance test's engine-marker check looks for four markers, and none covers the CRDT;
- `/blog` and `/contact` are not crawled, and broken paths under `/images/` only warn;
- layout shift is budgeted only on `/`; lab pages are held to their height, not to a shift score;
- unit tests cover only the areas listed at the head of this section; the fluid's adjoint is tested in float64, and `gl/` through `annotateShaderLog` and `mountScene`. The GPU scenes, the adjoint's shaders ([`inverse.ts`](src/lib/engine/fluid/inverse.ts)), the rest of `gl/` and `surface.ts` have none. Nor have [`engine.ts`](src/lib/engine/audio/engine.ts) (the synthesiser, the scheduler and `patternsFor`), [`orbit.ts`](src/lib/engine/audio/orbit.ts) and Glyph Suite's scenes, host and workers ([Deep dives](#-deep-dives)). Outside `src/lib/engine` only `search.ts` in `src/lib/utils` has unit tests; `format.ts`, `seo.ts` and [`content.ts`](src/lib/server/content.ts) have none;
- no test reads the word in the ink or compares every GPU slope: [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs) does both, by hand and outside CI;
- no test listens to a drum or solves one at full size: [`drum-proof.mjs`](docs/tools/drum-proof.mjs) compares both with known answers, by hand;
- no test runs Swarm's main-thread fallback, because Chromium hands its canvas to the worker ([Surface](#surface));
- the performance test that opens a lab opens only Holo Cascade ([Performance](#-performance));
- the axe list leaves out three of the five journal entries and two of the three categories ([Accessibility](#-accessibility)).

The five architecture decisions are traced to the tests or inspections that check them in [Design decisions](#-design-decisions).

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Accessibility

_The browser suite also runs axe on 27 routes in both themes, and under reduced motion every animation stops, settles or waits for you._

Every lab control but Flicker Field's Pearson map is a native element or an ARIA slider.

- **Automated.** [`a11y.test.ts`](tests/a11y.test.ts) runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` on the 27 routes of [`routes.ts`](tests/routes.ts), in light and dark, on desktop and Pixel 7: 108 tests. Any serious or critical violation fails the suite. The list covers every page type of the 32 pages; three of the five journal entries and two of the three categories are left out.
- **Native first.** Lab controls are real range inputs, switches, radio groups, toggle buttons, buttons and text fields. Two lab controls are exceptions. Quantum Docs' inline numbers are `role="slider"` spans with their own pointer and key handlers. Flicker Field's Pearson map is pointer only and hidden from assistive technology; the F and k sliders beside it set the same values. The palette is a native `<dialog>` combobox. The home page's tabs follow the ARIA keyboard pattern, and a test checks it.
- **Pointer only.** The case studies' hero plate (`role="img"`) answers pointer moves and taps, and on the Mono/R sample case study a tap sets the tempo; it has no keyboard equivalent. A lab's stage is pointer only too, and buttons stand in for it where the lab needs one. They are **Burst** in Holo Cascade's Stir mode, **Reseed from wordmark** in Flicker Field and **Concurrent edits on both sides** in Sense Grid. Glyph Suite's Drum mode has a **Strike** key for each letter. Holo Cascade's word and time answer to the keyboard; dragging its ink does not. In Sonic Orbit a mouse or pen tilts the ring, and touch does not.
- **Screen readers.** Canvases are `aria-hidden`, each with a written description beside it. Holo Cascade announces when it plans a word and when the ink writes it. Glyph Suite announces when a word is ready to strike, and which letter rings. Sense Grid announces "Replicas converged." or how many cells differ through a polite live region.
- **Motion.** Under `prefers-reduced-motion`, animated time stops in every surface ([Surface](#surface)). The case studies' hero plate and Glyph Suite's particles settle and then sleep, page transitions are skipped, and CSS animations and transitions end at once. The smoke and accessibility tests run that way.
- **Motion in the labs.** Under reduced motion the labs move only briefly or in answer to you. Flicker Field runs in bounded bursts (one on opening, then after a stroke or a change), and Holo Cascade shows the finished word and stays still until you play, scrub or stir it. A struck drum shows one still pattern, and it still sounds. Sonic Orbit's ring no longer turns but still pulses with the music while the score plays. Sense Grid's messages and arrival flashes show while traffic is in flight or the replicas differ.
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
- **`registry.ts` maps each slug to a dynamic `import()` ([ADR 0003](docs/adr/0003-code-split-labs.md)).** _Why:_ opening one lab downloads one engine, not all six. _Cost:_ a link to a lab waits for its chunk, and pointing at the link already fetches it. _Held by:_ three tests in [`performance.test.ts`](tests/performance.test.ts).
- **Sense Grid is a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks ([ADR 0004](docs/adr/0004-state-based-crdt.md)).** _Why:_ convergence needs no delivery guarantees. _Cost:_ anti-entropy resends the full state. _Held by:_ two groups of unit tests in [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) and a browser test in [`labs.test.ts`](tests/labs.test.ts).
- **Vitest sits beside pure modules, and Playwright runs against the production build ([ADR 0005](docs/adr/0005-tests-beside-code.md)).** _Why:_ invariants fail in seconds, and pages are tested as visitors meet them. _Held by:_ inspection of the eleven unit-test files, each beside its module.

<details>
<summary><b>Which test or inspection checks each decision</b></summary>

<br>

The requirement diagram ties each decision to the test or inspection that checks it, and gives each test a short name:

```mermaid
%%{init: {"themeVariables": {"mainBkg": "#8b8c9326", "nodeBorder": "#8b8c93", "relationColor": "#8b8c93", "relationLabelBackground": "#5b5c63", "relationLabelColor": "#ffffff", "lineColor": "#8b8c93"}, "themeCSS": ".edgeLabel, .edgeLabel p, .edgeLabel span, .labelBkg { background-color: #5b5c63 !important; color: #ffffff !important; } .edgeLabel rect { fill: #5b5c63 !important; opacity: 1 !important; }"}}%%
requirementDiagram
  accTitle: Architecture decisions and what checks them
  accDescr: ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count. ADR 0002, one canvas lifecycle, by inspection of the createSurface callers. ADR 0003, code splitting, is verified by three performance tests. ADR 0004, convergence, by the semilattice and adversarial-network unit tests and the partition browser test. ADR 0005, tests beside the code, is satisfied by inspection of the eleven unit-test files, each beside its module.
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
    type: "six canvases, Glyph Suite's fallback and its worker"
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
    type: "nine unit-test files, each beside its module"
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

| Work                                                             | What this project takes from it                                                                                                                        |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1891** · Hilbert, space-filling curve[^hilbert]                | pairing old and new particles by curve rank ([Glyph Suite](#glyph-suite))                                                                              |
| **1950** · Lanczos, eigenvalues by iteration[^lanczos]           | finding the lowest modes of a letter, run on the inverse ([Glyph Suite](#glyph-suite))                                                                 |
| **1962** · Kahn, topological sort[^kahn]                         | recomputing only the affected cells, in order ([Quantum Docs](#quantum-docs))                                                                          |
| **1966** · Kac, the shape of a drum[^kac]                        | the question the Twins answer ([Glyph Suite](#glyph-suite))                                                                                            |
| **1969** · Cuthill & McKee, bandwidth reduction[^cuthill]        | numbering a letter's grid points from one end to the other ([Glyph Suite](#glyph-suite))                                                               |
| **1972** · Tarjan, strongly connected components[^tarjan]        | reporting the cells in a cycle ([Quantum Docs](#quantum-docs))                                                                                         |
| **1973** · Pratt, top-down operator precedence[^pratt]           | the formula parser and its binding powers ([Quantum Docs](#quantum-docs))                                                                              |
| **1973** · Chowning, FM synthesis[^chowning]                     | the bell voice, two-operator FM; the code does not cite it ([Sonic Orbit](#sonic-orbit))                                                               |
| **1983** · Gray & Scott, autocatalysis[^grayscott]               | the autocatalytic reaction terms; the diffusion form is Pearson's ([Flicker Field](#flicker-field))                                                    |
| **1992** · Spall, SPSA[^spall]                                   | the gradient-free search the adjoint is measured against ([Holo Cascade](#holo-cascade))                                                               |
| **1992** · Gordon, Webb & Wolpert, isospectral drums[^gordon]    | the two shapes behind the Twins ([Glyph Suite](#glyph-suite))                                                                                          |
| **1993** · Pearson, complex patterns[^pearson]                   | the (F, k) plane the presets sit in, and the lab's Pearson map ([Flicker Field](#flicker-field))                                                       |
| **1999** · Stam, Stable Fluids[^stam]                            | the unconditionally stable fluid solver ([Holo Cascade](#holo-cascade))                                                                                |
| **2001** · Fedkiw, Stam & Jensen, vorticity confinement[^fedkiw] | the force that restores small swirls ([Holo Cascade](#holo-cascade))                                                                                   |
| **2002** · Gibou et al., irregular domains[^gibou]               | a symmetric Laplacian that knows where an outline cuts a cell ([Glyph Suite](#glyph-suite))                                                            |
| **2003** · Bjorklund, even timing[^bjorklund]                    | the necklaces the closed-form rhythm reproduces ([Sonic Orbit](#sonic-orbit))                                                                          |
| **2004** · McNamara et al., the adjoint method[^mcnamara]        | finding a fluid's control forces with one reverse run; the GPU passes are this project's ([Holo Cascade](#holo-cascade))                               |
| **2005** · Toussaint, Euclidean rhythms[^toussaint]              | the four voices' patterns ([Sonic Orbit](#sonic-orbit))                                                                                                |
| **2011** · Shapiro et al., CRDTs[^shapiro]                       | the LWW-Map as a join-semilattice ([Sense Grid](#sense-grid))                                                                                          |
| **2013** · Wilson, _A Tale of Two Clocks_[^wilson]               | look-ahead scheduling on the audio clock ([Sonic Orbit](#sonic-orbit))                                                                                 |
| **2013–2016** · Sims, reaction–diffusion tutorial[^sims]         | the diffusion rates, time step, stencil, F and k ranges, and the Mitosis and Coral values; the code does not cite it ([Flicker Field](#flicker-field)) |
| **2014** · Kulkarni et al., hybrid logical clocks[^kulkarni]     | wall time plus a counter, so stamps stay causal under clock skew ([Sense Grid](#sense-grid))                                                           |
| **2020** · Ottosson, OKLab[^ottosson]                            | the engines' colour ramps and dye hues ([Surface](#surface), [Holo Cascade](#holo-cascade))                                                            |

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Codebase

_The whole site is about 19,000 lines of code in 139 files, and its engines are 5,975 of them._

Counted with cloc 2.12 over git-tracked files; the engine folder is 31 files, or 6,864 non-blank lines with comments. Tests are separated by file name (`*.test.ts`); the unit tests are the `src/**/*.test.ts` files.

| Scope                                   | Files | Code lines |
| --------------------------------------- | ----: | ---------: |
| `src/` without tests                    |   139 |     18,826 |
| ↳ Svelte                                |    48 |     10,337 |
| ↳ TypeScript                            |    73 |      7,496 |
| ↳ CSS                                   |     3 |        585 |
| ↳ JSON, Markdown, HTML                  |    15 |        408 |
| `src/lib/engine` (all TypeScript)       |    31 |      5,975 |
| Unit tests                              |    11 |        939 |
| Browser tests and route list (`tests/`) |    10 |        883 |

On top of the code, cloc counts 2,322 blank and 1,237 comment lines in `src/` without tests (558 and 889 of them in the engine folder). The per-language blank and comment counts are in [`evidence.md`](docs/evidence.md#codebase).

The engine's share by module is in the [Deep dives](#-deep-dives) table. The annotated tree says what lives where.

<details>
<summary><b>The annotated folder tree</b></summary>

<br>

```text
src/
├── routes/                 32 pages: 8 template or placeholder, 8 samples
│                           rss.xml · sitemap.xml · search.json
│   ├── labs/[slug]/        lab page: load the lab with the page
│   ├── contact/            server form action (not prerendered)
│   └── colophon/           counts engine lines, shaders and tests at build
├── lib/
│   ├── engine/             every engine; unit tests beside the files they test
│   │   ├── surface.ts      canvas lifecycle
│   │   ├── color.ts        colour
│   │   ├── random.ts       seeded random
│   │   ├── gl/             context probe and recovery, programs, passes
│   │   ├── fluid/          Stable Fluids and an adjoint   → Holo Cascade
│   │   ├── reaction/       Gray–Scott                     → Flicker Field
│   │   ├── audio/          synth, theory, orbits          → Sonic Orbit
│   │   ├── glyph/                 drums, particles, workers     → Glyph Suite
│   │   ├── crdt/           HLC, LWW-Map, network, replica → Sense Grid
│   │   └── calc/           parser, sheet                  → Quantum Docs
│   ├── components/labs/    controls/ (Instrument frame; Range, Toggle, Segmented),
│   │                       registry, experiments, card glyph
│   ├── components/layout/  header, footer, palette, grid overlay, performance HUD
│   ├── components/home/    home lattice (SignalField), engineering record
│   ├── components/ui/      plates, page header, theme switch, CTA band
│   ├── components/journal/ the journal index
│   ├── config/site.ts      site name, URL, handles and contact email
│   ├── state/              UI state (palette, grid, HUD, theme), performance vitals
│   ├── actions/            keyboard-scrollable code blocks
│   ├── server/content.ts   journal loader: front matter, reading time
│   ├── styles/             tokens, base styles, article typography
│   └── utils/              search, SEO, formatting, clipboard, platform
├── config/                 navigation and the palette's page list
├── modules/                work, labs and about, in display order
├── content/                sample case studies and lab links (JSON), MDX articles
└── posts/                  journal entries in Markdown
docs/
├── engines.md              the techniques, with citations
├── design-system.md        tokens, type, colour, grid, motion
├── evidence.md             every figure written in digits, with its evidence
├── adr/                    five architecture decision records
├── tools/                  measure-bundle.mjs (bytes), layout-shift.mjs (lab
│                           page height), default-score.mjs (Sonic Orbit),
│                           diagrams.mjs (diagram images), drum-proof.mjs
│                           (drums), inverse-proof.mjs (ink), ocr.swift
├── audit.md, vision.md,    the historical planning documents, older than
│   overhaul-roadmap.md     this build
└── media/                  README art; tools/svgs.py draws the banner,
                            metric cards and dividers
tests/                      Playwright: a11y, smoke, interactions, labs,
                            writing, drum, performance, seo, contact
```

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Development

_To extend it, follow one of three short paths: a lab, a journal entry or a case study, each with the tests that cover it._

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

Create `src/posts/<slug>.md` (or an `.mdx` file in `src/content/articles/`) with the front matter shown in [Data model and formats](#-data-model-and-formats). Reading time is counted from the text, and `draft: true` keeps an entry out of every list.

</details>

<details>
<summary><b>Add a case study</b></summary>

<br>

Add the project to [`work/index.ts`](src/modules/work/index.ts) and create `src/content/projects/<slug>.json`. Give it a drawing in `plateForProject` ([`Plate.svelte`](src/lib/components/ui/Plate.svelte)) and an intro in `presentation` ([`work/[slug]/+page.svelte`](src/routes/work/[slug]/+page.svelte)). Then add the route to [`routes.ts`](tests/routes.ts), so that the smoke and accessibility tests cover it.

</details>

**From commit to visitor.** A push to `main` or a pull request runs CI. Once an adapter is configured, the host serves the prerendered pages and the two server routes, `/blog` and the `/contact` form action.

> [!NOTE]
> No deployment target is configured. `npm run build` reports that `adapter-auto` "Could not detect a supported production environment" and builds anyway. To deploy, install the adapter for your host and set it in [`svelte.config.ts`](svelte.config.ts).

**Conventions.** Run `npm run format` before committing. Engines stay framework-free, and unit tests sit beside the files they test. A new page goes into [`routes.ts`](tests/routes.ts).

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

_What remains is real content and a deployment, followed by the targets of the historical planning documents._

The planning documents are [`audit.md`](docs/audit.md), [`vision.md`](docs/vision.md) and [`overhaul-roadmap.md`](docs/overhaul-roadmap.md).

### Known limits

- **Studio-template pages.** `/team`, `/open-source`, `/portfolio`, `/services`, `/capabilities` and `/stack` speak for a studio, with placeholder people, star counts and awards (for example [`about/index.ts`](src/modules/about/index.ts) and [`open-source/+page.svelte`](src/routes/open-source/+page.svelte)); the stack, open-source and capabilities pages' titles or descriptions also name "Mk.01 Studio".
- **Placeholder privacy and terms pages.** The privacy and terms pages ([`privacy/+page.svelte`](src/routes/privacy/+page.svelte), [`terms/+page.svelte`](src/routes/terms/+page.svelte)), linked from every footer, each say only that they are a placeholder; their meta descriptions name "Mk.01 Studio".
- **Sample journal entries.** The five entries in [`src/posts`](src/posts) and [`src/content/articles`](src/content/articles) are template samples: two by "John Doe" and "Jane Smith", one about daisyUI, which the site does not use, and dates before the first commit.
- **Studio voice outside the template pages.** These speak for a studio whose work ships, on a site that is not deployed:
  - the home page's kicker ("We make technology feel inevitable") and its "Selected work" section, which shows the three sample case studies with placeholder figures ("60&nbsp;FPS", "1.1&nbsp;s", "72 motion tokens"). Also the "Experiment 08 / Elastic topology" caption on a site with six labs, and its contact block ("selected commissions / 2026"): [`routes/+page.svelte`](src/routes/+page.svelte)
  - the labs index's lead, its "Live" labels on four labs (their Status rows say "Live" too; Sense Grid and Quantum Docs say "Prototype") and its "See launched work" and "Collaborate on R&D" buttons: [`labs/+page.svelte`](src/routes/labs/+page.svelte), [`labs/index.ts`](src/modules/labs/index.ts)
  - the contact page's kickoff promise, "Studio time" clock, 24-hour reply, "Selected commissions, 2026" availability and "Tell us about the opportunity…" placeholder, and the form's errors in the same voice ("Tell us who we're talking to."): [`contact/+page.svelte`](src/routes/contact/+page.svelte), [`form.ts`](src/routes/contact/form.ts)
  - the work index's "Selected systems / 2024—2026" and its closing "Have a difficult idea? Let's make it tangible.": [`work/+page.svelte`](src/routes/work/+page.svelte)
  - the footer's "Independent design engineering practice" and its "Practice" and "Studio" column headings: [`SiteFooter.svelte`](src/lib/components/layout/SiteFooter.svelte), [`navigation.config.ts`](src/config/navigation.config.ts)
  - the journal's "studio process" title, "studio lab" description and each entry's "Email the studio" button: [`blog/+page.server.ts`](src/routes/blog/+page.server.ts), [`blog/[slug]/+page.svelte`](src/routes/blog/[slug]/+page.svelte)
  - "Mk.01 Studio" in the contact page's title and meta description: [`contact/+page.server.ts`](src/routes/contact/+page.server.ts)
  - "the Mk.01 studio journal" in the journal entries' and categories' meta descriptions: [`blog/[slug]/+page.server.ts`](src/routes/blog/[slug]/+page.server.ts), [`blog/category/[category]/+page.server.ts`](src/routes/blog/category/[category]/+page.server.ts)
  - "Mk.01 Studio" as the default journal author: [`content.ts`](src/lib/server/content.ts)
- **Placeholder social handles.** `social` in [`site.ts`](src/lib/config/site.ts) holds placeholder handles; `@mk1studio` goes into every page's `twitter:site` and `twitter:creator` tags.
- **Sample case studies.** Kinesis, Aether and Mono/R are samples (`sampleProjects` in [`work/index.ts`](src/modules/work/index.ts)); the figures on their pages, such as retention and NPS, and on the home page are placeholders.
- **Placeholder contact address.** `contactEmail` in [`site.ts`](src/lib/config/site.ts) is `studio@mk1.dev`, on the same placeholder domain. It appears in the footer of every page, on the home, about, work and labs index pages, and in each journal entry. It is also on the contact page, in its form's `mailto:`, on the privacy and terms pages, and in the palette's copy-email command.

### Next

- **A deployment.** Choose an adapter and host, and point `url.origin` at the real domain. `mk1.studio` did not answer on 2026-12-22.
- **Real content.** Replace or remove the studio-template pages, and put real pages, entries, case studies, handles and a contact address in place of the placeholders and samples listed in [Known limits](#known-limits).
- **Measured Lighthouse scores.** [`audit.md`](docs/audit.md) targets ≥ 95 in every category. The suite enforces LCP and CLS, but no Lighthouse run is recorded.
- **Visual regression.** Screenshot diffs in Playwright ([`overhaul-roadmap.md`](docs/overhaul-roadmap.md)).
- **Internationalisation.** EN and KO at minimum ([`audit.md`](docs/audit.md)). The site is English only.
- **A mail service behind the contact form.** Today the server validates the brief and returns a composed `mailto:`.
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

Browsers start audio only after a user gesture. Press **Play generative score**, or strike a letter in Glyph Suite's Drum mode with its **Sound** switch on. The roll that opens Drum is silent on purpose.

</details>

<details>
<summary><b>Why are <code>/blog</code> and <code>/contact</code> not prerendered?</b></summary>

<br>

`/contact` has a server form action, so it validates with JavaScript disabled. `/blog` reads a query string for search and filtering. Every other page is prerendered.

</details>

<p align="right"><a href="#-contents">↑&nbsp;Contents</a> · <a href="#top">↑&nbsp;Back&nbsp;to&nbsp;top</a></p>

## ◆ Glossary

_The terms this page uses, in one line each._

| Term                      | Meaning here                                                                                                                                                                                                                                                              |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ADR**                   | Architecture decision record: one decision, its context and its consequence, in `docs/adr`                                                                                                                                                                                |
| **Adjoint**               | One run through a solver from last step to first, giving the slope of one result with respect to every input at once                                                                                                                                                      |
| **Advection**             | Moving a quantity along the velocity field                                                                                                                                                                                                                                |
| **Anti-entropy**          | Replicas periodically resend full state to repair whatever the network lost                                                                                                                                                                                               |
| **BPM**                   | Beats per minute; Sonic Orbit counts four sixteenth-note steps to a beat                                                                                                                                                                                                  |
| **Case study**            | A page under `/work`; in the code and content files, a project                                                                                                                                                                                                            |
| **Chunk**                 | A separately loaded JavaScript file; opening a lab loads, through `registry.ts`, its own chunk (two for Quantum Docs) and the chunks it shares with other labs; Glyph Suite also starts each of its two workers from a file of its own, and fetches Drum when you open it |
| **CLS**                   | Cumulative Layout Shift: how far visible content jumps while a page loads                                                                                                                                                                                                 |
| **Colophon**              | The site's page on how it is built: its stack, type, grid and engine statistics ([the colophon's source](src/routes/colophon/+page.svelte))                                                                                                                               |
| **CRDT**                  | Conflict-free replicated data type: replicas that merge without coordination                                                                                                                                                                                              |
| **Delta**                 | The entries a write changed, sent in a `delta` message; a `state` message carries the whole map for anti-entropy                                                                                                                                                          |
| **Digest**                | A 32-bit FNV-1a hash of a replica's visible entries; the lab compares digests to show convergence                                                                                                                                                                         |
| **Eigenmode**             | A shape in which a skin can swing as a whole at one pitch; every other motion is a sum of these                                                                                                                                                                           |
| **Engine**                | The framework-free code under `src/lib/engine` that computes a lab (simulation, synthesis, merge or parsing); "engine source" means the whole folder, shared core included                                                                                                |
| **Euclidean rhythm**      | _k_ onsets spread as evenly as possible over _n_ steps                                                                                                                                                                                                                    |
| **Explicit Euler**        | Stepping a simulation forward by its current rate of change times the time step                                                                                                                                                                                           |
| **FFT**                   | Fast Fourier transform: the analyser turns the last 512 samples into 256 frequency bins                                                                                                                                                                                   |
| **FM synthesis**          | One oscillator modulating another's frequency                                                                                                                                                                                                                             |
| **Hero plate**            | The live system at the top of each sample case study; it answers pointer moves and taps ([the plate's source](src/lib/components/ui/LivePlate.svelte))                                                                                                                    |
| **Hilbert curve**         | A path through a grid whose consecutive cells are always neighbours, so cells close in order are close in space                                                                                                                                                           |
| **HLC**                   | Hybrid logical clock: wall time plus a counter, ordered causally                                                                                                                                                                                                          |
| **HUD**                   | Heads-up display: the performance overlay toggled with <kbd>P</kbd>                                                                                                                                                                                                       |
| **INP**                   | Interaction to Next Paint: the delay between an input and the next frame                                                                                                                                                                                                  |
| **Inertia (of a matrix)** | How many positive and negative numbers its factors hold; the lab counts pitches with it, so that none is missed                                                                                                                                                           |
| **Instancing**            | Drawing many copies of one shape in a single GPU call                                                                                                                                                                                                                     |
| **Instrument**            | The frame five of the six labs share (Quantum Docs is a document): the stage, its corner readouts, the Parameters panel of controls and the Telemetry panel of readouts                                                                                                   |
| **IR**                    | Impulse response: the recorded (here, generated) echo a convolver applies                                                                                                                                                                                                 |
| **Isospectral**           | Having the same pitches, every one of them, in spite of a different shape                                                                                                                                                                                                 |
| **Jacobi iteration**      | Repeatedly averaging neighbours to solve the pressure equation                                                                                                                                                                                                            |
| **Join-semilattice**      | A set with a merge that is commutative, associative and idempotent, so any delivery order converges                                                                                                                                                                       |
| **Journal entry**         | A Markdown post in `src/posts` or an MDX article under `src/content`, listed in the journal at `/blog`                                                                                                                                                                    |
| **Kahn's algorithm**      | Topological sort by repeatedly taking nodes with no remaining inputs                                                                                                                                                                                                      |
| **kB, KiB**               | 1,000 bytes; 1,024 bytes                                                                                                                                                                                                                                                  |
| **Kicker**                | The short line set above a page's main heading                                                                                                                                                                                                                            |
| **Lab**                   | One of the six interactive pages under `/labs`; in the code and content files, an experiment                                                                                                                                                                              |
| **Laplacian**             | The sum of second derivatives, $`\nabla^2`$; on a grid, a weighted difference between a cell and its neighbours                                                                                                                                                           |
| **LCP**                   | Largest Contentful Paint: when the biggest element on screen finishes rendering                                                                                                                                                                                           |
| **Look-ahead scheduling** | A coarse timer that books events a short window ahead on a precise clock                                                                                                                                                                                                  |
| **LWW-Map**               | Last-writer-wins map: for each key, the entry with the greatest stamp wins                                                                                                                                                                                                |
| **Necklace**              | A rhythm read as a circle, so its rotations count as one pattern                                                                                                                                                                                                          |
| **OffscreenCanvas**       | A canvas whose drawing context can live in a worker                                                                                                                                                                                                                       |
| **OKLab**                 | A perceptual colour space, used here for mixing and hue rotation                                                                                                                                                                                                          |
| **OKLCh**                 | OKLab in polar form (lightness, chroma, hue), used to rotate hues                                                                                                                                                                                                         |
| **Pearson map**           | Flicker Field's chart of the (F, k) plane, named after Pearson's 1993 map ([Lineage](#-lineage)); dragging on it sets F and k together; pointer only                                                                                                                      |
| **Phone**                 | Here, a viewport up to 48&nbsp;rem (768&nbsp;px) wide; the labs and the grid overlay switch to their phone settings there                                                                                                                                                 |
| **Ping-pong**             | Two textures that swap read and write roles each step                                                                                                                                                                                                                     |
| **Pratt parser**          | Operator-precedence parsing driven by binding powers                                                                                                                                                                                                                      |
| **Prerender**             | Rendering a page to HTML at build time                                                                                                                                                                                                                                    |
| **Scene**                 | The drawing code a surface drives; for a GPU lab, the engine object that owns the canvas through it, takes the component's input (params, or Sonic Orbit's pulses) and is destroyed when the page leaves                                                                  |
| **Semi-Lagrangian**       | Advection by tracing backwards along the flow and sampling                                                                                                                                                                                                                |
| **Shared core**           | What the lab engines build on: `core` (`surface.ts`, `color.ts`, `random.ts`) and, for GPU labs, `gl/`                                                                                                                                                                    |
| **Skin**                  | One connected piece of a word, held still along its outline and free inside: a drum                                                                                                                                                                                       |
| **Splat**                 | A Gaussian impulse of velocity and dye added where the pointer moves                                                                                                                                                                                                      |
| **Stage**                 | A lab's canvas, the area you work with the pointer (stir, push, strike, paint or tilt) or watch                                                                                                                                                                           |
| **Stamp**                 | The HLC value attached to each CRDT entry: wall time, counter and node                                                                                                                                                                                                    |
| **Surface**               | The canvas lifecycle from `createSurface`: sizing, sleeping and reduced motion for one canvas                                                                                                                                                                             |
| **Swing**                 | Delaying every second step by $`\sigma`$ of a step, so pairs of steps shuffle ([Sonic Orbit](#sonic-orbit))                                                                                                                                                               |
| **Tarjan's SCC**          | Finding strongly connected components (cycles) in one depth-first pass                                                                                                                                                                                                    |
| **Texel**                 | One cell of a texture, the GPU's grid unit                                                                                                                                                                                                                                |
| **TTFB**                  | Time to First Byte: how long the first byte of the page takes to arrive                                                                                                                                                                                                   |
| **Vorticity confinement** | A force that restores small swirls lost to numerical diffusion                                                                                                                                                                                                            |
| **WCAG**                  | Web Content Accessibility Guidelines; the tests check level AA of version 2.2                                                                                                                                                                                             |
| **Web Vitals**            | The page-experience metrics LCP, CLS and INP, plus TTFB                                                                                                                                                                                                                   |
| **Wordmark**              | The site's name set as a graphic: Flicker Field grows from MK.01, and Glyph Suite's particles draw Mk.01 by default                                                                                                                                                       |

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
- **README art.** The banner, metric cards and dividers are generated by [`svgs.py`](docs/media/tools/svgs.py). The folded diagram images are this README's Mermaid blocks rendered by [`diagrams.mjs`](docs/tools/diagrams.mjs); the bundle sankey was rendered from [`js-flow.mmd`](docs/media/diagrams/js-flow.mmd), recoloured to the README's colours and given the measured total. Screenshots and the recording come from the production build. [Demo](#-demo) says how the recording was made.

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

[^grayscott]: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred tank reactor," _Chemical Engineering Science_ 38(1), 1983. Named in [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) and [`engines.md`](docs/engines.md).

[^pearson]: J. E. Pearson, "Complex Patterns in a Simple System," _Science_ 261, 1993. The presets are "points in Pearson's (F, k) map" ([`reaction/scene.ts`](src/lib/engine/reaction/scene.ts)).

[^sims]: K. Sims, "Reaction-Diffusion Tutorial," [karlsims.com](https://www.karlsims.com/rd.html), © 2013–2016. It gives D<sub>A</sub> = 1 and D<sub>B</sub> = 0.5 (the lab's D<sub>u</sub> and D<sub>v</sub>), with Δt = 1. It also gives the stencil of [Flicker Field](#flicker-field), a map over F 0.01 to 0.1 and k 0.045 to 0.07, and "mitosis" (0.0367, 0.0649) and "coral growth" (0.0545, 0.062). [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) uses the same values and does not cite it.

[^stam]: J. Stam, "Stable Fluids," _SIGGRAPH_, 1999. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^fedkiw]: R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," _SIGGRAPH_, 2001. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^spall]: J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation Gradient Approximation," _IEEE Transactions on Automatic Control_ 37(3), 1992. Named in [`inverse-proof.mjs`](docs/tools/inverse-proof.mjs).

[^mcnamara]: A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint Method," _ACM Transactions on Graphics_ 23(3), 2004. Cited in [`engines.md`](docs/engines.md).

[^bjorklund]: E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS ASD Tech Note, 2003. Named in [`theory.ts`](src/lib/engine/audio/theory.ts) and [`engines.md`](docs/engines.md).

[^toussaint]: G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," _BRIDGES_, 2005. Cited in [`theory.ts`](src/lib/engine/audio/theory.ts).

[^shapiro]: M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data Types," _SSS_, 2011. Cited in [`lww.ts`](src/lib/engine/crdt/lww.ts).

[^wilson]: C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks, 2013. Named in [`engine.ts`](src/lib/engine/audio/engine.ts) and [`engines.md`](docs/engines.md).

[^chowning]: J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation," _Journal of the Audio Engineering Society_ 21(7), 1973. [`engine.ts`](src/lib/engine/audio/engine.ts) uses two-operator FM and does not cite it.

[^ottosson]: B. Ottosson, "A perceptual color space for image processing," [bottosson.github.io](https://bottosson.github.io/posts/oklab/), 2020. Cited in [`color.ts`](src/lib/engine/color.ts).

[^kulkarni]: S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks," _OPODIS_, 2014. Cited in [`hlc.ts`](src/lib/engine/crdt/hlc.ts).

[^lanczos]: C. Lanczos, "An iteration method for the solution of the eigenvalue problem of linear differential and integral operators," _Journal of Research of the National Bureau of Standards_ 45(4), 1950. Named in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).

[^kac]: M. Kac, "Can One Hear the Shape of a Drum?," _The American Mathematical Monthly_ 73(4), 1966. Cited in [`twins.ts`](src/lib/engine/glyph/twins.ts).

[^cuthill]: E. Cuthill and J. McKee, "Reducing the bandwidth of sparse symmetric matrices," _Proceedings of the 24th National Conference of the ACM_, 1969. Named in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).

[^gordon]: C. Gordon, D. L. Webb and S. Wolpert, "One cannot hear the shape of a drum," _Bulletin of the American Mathematical Society_ 27(1), 1992. Cited in [`twins.ts`](src/lib/engine/glyph/twins.ts). The pitches are from T. A. Driscoll, "Eigenmodes of Isospectral Drums," _SIAM Review_ 39(1), 1997, cited in [`membrane.test.ts`](src/lib/engine/glyph/membrane.test.ts).

[^gibou]: F. Gibou, R. Fedkiw, L.-T. Cheng and M. Kang, "A Second-Order-Accurate Symmetric Discretization of the Poisson Equation on Irregular Domains," _Journal of Computational Physics_ 176(1), 2002. Cited in [`membrane.ts`](src/lib/engine/glyph/membrane.ts).
