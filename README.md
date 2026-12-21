<a id="top"></a>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.svg">
  <img src="docs/media/hero-light.svg" width="100%" alt="MK.01 · Digital matter, engineered. Six labs. Every engine hand-written. Zero runtime dependencies. Beside the words, Sonic Orbit's default score (kick, hat, bass and bell as four Euclidean rhythm rings) turns under a playhead, wrapped in dotted orbital shells, over a 12-column grid.">
</picture>

<h1>MK.01 · SvelteKit WebStudio</h1>

<p><b>A design engineering portfolio whose every lab runs on an engine written from scratch.</b></p>

<p>SvelteKit 2 · Svelte 5 runes · WebGL2 · Web Audio · Web Workers · CRDT · Pratt parser</p>

[![CI](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml/badge.svg)](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml)
![Node 22.18+](https://img.shields.io/badge/node-22.18%2B-2450e6?logo=nodedotjs&logoColor=white)
![Svelte 5 runes](https://img.shields.io/badge/Svelte_5-runes-FF3E00?logo=svelte&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![axe: no serious violations](https://img.shields.io/badge/axe-no_serious_violations-2450e6)
[![License: MIT](https://img.shields.io/badge/license-MIT-0b0b0c)](LICENSE)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/metrics-dark.svg">
  <img src="docs/media/metrics-light.svg" width="100%" alt="Eight measured figures: 3,295 lines of engine code; 15 GLSL shader stages; up to 16,384 instanced particles in one draw call; 0 runtime dependencies; 70 KB of home page JavaScript, gzip; 96 unit tests; 228 browser tests on desktop and Pixel 7; 27 routes checked by axe in light and dark.">
</picture>

<br>

<img src="docs/media/icons/demo.svg" width="16" height="16" alt=""> <a href="#demo"><b>Demo</b></a> &nbsp;·&nbsp;
<img src="docs/media/icons/start.svg" width="16" height="16" alt=""> <a href="#04--quick-start"><b>Quick start</b></a> &nbsp;·&nbsp;
<img src="docs/media/icons/architecture.svg" width="16" height="16" alt=""> <a href="#07--architecture"><b>Architecture</b></a> &nbsp;·&nbsp;
<img src="docs/media/icons/engines.svg" width="16" height="16" alt=""> <a href="#08--engines"><b>Engines</b></a> &nbsp;·&nbsp;
<img src="docs/media/icons/quality.svg" width="16" height="16" alt=""> <a href="#12--quality-and-correctness"><b>Quality</b></a> &nbsp;·&nbsp;
<img src="docs/media/icons/series.svg" width="16" height="16" alt=""> <a href="#22--the-mk-series"><b>Mk series</b></a>

</div>

<br>

**MK.01** is a design engineer's portfolio with case studies, a journal and
six interactive labs: a fluid, a reaction–diffusion system, a generative
synthesiser, a particle wordmark, a pair of replicating CRDTs and a reactive
document. It is for anyone who reviews front-end, graphics or systems work and
wants to read the code behind the pictures. Each lab runs on an engine written
for it. Apart from the Svelte and SvelteKit runtimes that the compiler bundles,
every line of browser code is written here (the fonts are self-hosted from
Fontsource), and every claim links to the source or test that proves it.

> [!NOTE]
> Every figure on this page was counted from the source, measured on the
> production build or read from a test run on 2026-12-21. The method for each
> one is in [README_FACTS.md](README_FACTS.md).

<h2 id="demo">Demo</h2>

_A 22-second walk through the production build: the ⌘K palette opens four of the labs, and the pointer stirs each one._

<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="docs/media/home-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/media/home-light.webp">
  <img src="docs/media/demo.webp" width="100%" alt="Screen recording, dark theme. The home page shows “Digital matter, engineered.” The visitor presses Command-K, types “holo” and opens Holo Cascade, then drags through the fluid, which curls into pale smoke. The palette then opens Flicker Field, where a circular brush stroke starts new reaction–diffusion spots, then Glyph Suite, whose Mk.01 wordmark is made of thousands of particles, and finally Quantum Docs.">
</picture>

<sub>Recorded with the DevTools screencast from <code>npm run preview</code> on an Apple M4 (Chrome for Testing, Metal ANGLE). 960 × 600, 262 frames, 2.3 MB.</sub>

</div>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

## Contents

_Twenty-two chapters, from a ten-second overview to the equations inside the shaders._

<table>
<tr>
<td width="33%" valign="top">
<img src="docs/media/icons/glance.svg" width="18" height="18" alt=""> <a href="#01--at-a-glance">01 · At a glance</a><br>
<img src="docs/media/icons/why.svg" width="18" height="18" alt=""> <a href="#02--why">02 · Why</a><br>
<img src="docs/media/icons/gallery.svg" width="18" height="18" alt=""> <a href="#03--gallery">03 · Gallery</a><br>
<img src="docs/media/icons/start.svg" width="18" height="18" alt=""> <a href="#04--quick-start">04 · Quick start</a><br>
<img src="docs/media/icons/install.svg" width="18" height="18" alt=""> <a href="#05--installation">05 · Installation</a><br>
<img src="docs/media/icons/usage.svg" width="18" height="18" alt=""> <a href="#06--usage">06 · Usage</a><br>
<img src="docs/media/icons/architecture.svg" width="18" height="18" alt=""> <a href="#07--architecture">07 · Architecture</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#08--engines">08 · Engines</a>
</td>
<td width="33%" valign="top">
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#81--surface">8.1 · Surface</a> · <a href="#82--gl-toolkit">8.2 · GL toolkit</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#83--holo-cascade">8.3 · Holo Cascade</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#84--flicker-field">8.4 · Flicker Field</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#85--sonic-orbit">8.5 · Sonic Orbit</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#86--glyph-suite">8.6 · Glyph Suite</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#87--sense-grid">8.7 · Sense Grid</a><br>
<img src="docs/media/icons/engines.svg" width="18" height="18" alt=""> <a href="#88--quantum-docs">8.8 · Quantum Docs</a><br>
<img src="docs/media/icons/data.svg" width="18" height="18" alt=""> <a href="#09--data-model-and-formats">09 · Data model and formats</a>
</td>
<td width="33%" valign="top">
<img src="docs/media/icons/reference.svg" width="18" height="18" alt=""> <a href="#10--reference">10 · Reference</a><br>
<img src="docs/media/icons/performance.svg" width="18" height="18" alt=""> <a href="#11--performance">11 · Performance</a><br>
<img src="docs/media/icons/quality.svg" width="18" height="18" alt=""> <a href="#12--quality-and-correctness">12 · Quality and correctness</a><br>
<img src="docs/media/icons/access.svg" width="18" height="18" alt=""> <a href="#13--accessibility">13 · Accessibility</a><br>
<img src="docs/media/icons/decisions.svg" width="18" height="18" alt=""> <a href="#14--design-decisions">14 · Design decisions</a><br>
<img src="docs/media/icons/lineage.svg" width="18" height="18" alt=""> <a href="#15--lineage">15 · Lineage</a><br>
<img src="docs/media/icons/codebase.svg" width="18" height="18" alt=""> <a href="#16--codebase">16 · Codebase</a><br>
<img src="docs/media/icons/dev.svg" width="18" height="18" alt=""> <a href="#17--development">17 · Development</a>
</td>
</tr>
<tr>
<td valign="top">
<img src="docs/media/icons/history.svg" width="18" height="18" alt=""> <a href="#18--history">18 · History</a><br>
<img src="docs/media/icons/roadmap.svg" width="18" height="18" alt=""> <a href="#19--roadmap">19 · Roadmap</a>
</td>
<td valign="top">
<img src="docs/media/icons/faq.svg" width="18" height="18" alt=""> <a href="#20--faq-and-troubleshooting">20 · FAQ and troubleshooting</a><br>
<img src="docs/media/icons/glossary.svg" width="18" height="18" alt=""> <a href="#21--glossary">21 · Glossary</a>
</td>
<td valign="top">
<img src="docs/media/icons/series.svg" width="18" height="18" alt=""> <a href="#22--the-mk-series">22 · The Mk series</a><br>
<img src="docs/media/icons/license.svg" width="18" height="18" alt=""> <a href="#license-and-credits">License and credits</a>
</td>
</tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

## 01 · At a glance

_One site, six labs, seven engines and two test suites, all on one page._

Around the six labs in the table below, the repository holds four kinds of
work: pages, a shared core, craft and proof.

```mermaid
%%{init: {"themeVariables": {"cScale0": "#2450e6", "cScale1": "#832acd", "cScale2": "#0070cf", "cScale3": "#b0008e", "cScale4": "#2450e6", "cScale5": "#832acd", "cScale6": "#0070cf", "cScale7": "#b0008e", "cScaleLabel0": "#ffffff", "cScaleLabel1": "#ffffff", "cScaleLabel2": "#ffffff", "cScaleLabel3": "#ffffff", "cScaleLabel4": "#ffffff", "cScaleLabel5": "#ffffff", "cScaleLabel6": "#ffffff", "cScale8": "#2450e6", "cScaleLabel7": "#ffffff", "cScaleLabel8": "#ffffff", "git0": "#2b2c31", "gitBranchLabel0": "#ffffff"}}}%%
mindmap
  root((MK.01))
    Pages
      SvelteKit 2, prerendered
      Svelte 5 runes
      View Transitions
      ⌘K command palette
      RSS, sitemap, JSON-LD
    Shared core
      One canvas lifecycle
      GL toolkit
      Seeded random
      Worker path
    Craft
      Design tokens
      OKLab colour
      Reduced motion
      AA contrast tokens
    Proof
      Vitest beside the code
      Playwright on two devices
      axe in both themes
      LCP and CLS budgets
```

| Lab                                 | In one line                                                                  | Engine                                          | Runs on                                    |
| ----------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------ |
| [Holo Cascade](#83--holo-cascade)   | An incompressible fluid you stir with the pointer                            | [`fluid/`](src/lib/engine/fluid/scene.ts)       | GPU · 9 fragment programs                  |
| [Flicker Field](#84--flicker-field) | Gray–Scott reaction–diffusion growing out of the wordmark                    | [`reaction/`](src/lib/engine/reaction/scene.ts) | GPU · 3 fragment programs                  |
| [Sonic Orbit](#85--sonic-orbit)     | A generative score whose spectrum steers up to 16,384 instanced particles    | [`audio/`](src/lib/engine/audio/engine.ts)      | audio clock + GPU · 1 program              |
| [Glyph Suite](#86--glyph-suite)     | A wordmark of 9,000 particles, simulated and drawn in a Web Worker           | [`glyph/`](src/lib/engine/glyph/field.ts)       | Web Worker · OffscreenCanvas               |
| [Sense Grid](#87--sense-grid)       | Two replicas of a canvas converging over a lossy, partitionable network      | [`crdt/`](src/lib/engine/crdt/lww.ts)           | main thread · Canvas 2D · BroadcastChannel |
| [Quantum Docs](#88--quantum-docs)   | A document whose numbers are formulas, recomputed through a dependency graph | [`calc/`](src/lib/engine/calc/sheet.ts)         | DOM, no canvas                             |

<div align="right"><a href="#top">↑ Back to top</a></div>

## 02 · Why

_A portfolio is judged by what it shows about its author, so this one shows the parts that usually hide behind a library._

[ADR 0001](docs/adr/0001-no-runtime-dependencies.md) puts the stance in one
line: _"a WebGL fluid built on a library shows that the author can install
it."_ So every lab runs on code written for it:

| Claim                                                              | Where it is proven                                                                                   |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| No runtime npm dependencies; only the framework runtime is bundled | [`package.json`](package.json) has only `devDependencies` (20 packages)                              |
| The colophon's engine statistics are real                          | counted from source at build time: [`colophon/+page.server.ts`](src/routes/colophon/+page.server.ts) |
| The home page loads no engine                                      | [`tests/performance.test.ts`](tests/performance.test.ts) fails on any engine marker                  |
| Each GPU lab draws and answers input                               | [`tests/labs.test.ts`](tests/labs.test.ts) compares frames before and after a stir                   |
| Replicas converge under loss, duplication and reorder              | [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts): 25 seeds × 8 delivery orders × 60 deltas         |
| No route has a serious axe violation (WCAG 2.2 AA)                 | [`tests/a11y.test.ts`](tests/a11y.test.ts), see [13 · Accessibility](#13--accessibility)             |
| A broken page link cannot ship                                     | the prerender crawl fails the build: [`svelte.config.ts`](svelte.config.ts)                          |

<div align="right"><a href="#top">↑ Back to top</a></div>

## 03 · Gallery

_Every major screen of the production build. Each image follows your GitHub theme, and the folded table shows both themes side by side._

<table>
<tr>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/holo-cascade-dark.webp">
  <img src="docs/media/holo-cascade-light.webp" width="100%" alt="Holo Cascade: curls of dye fill the stage, violet in the light theme and pale blue in the dark. The corner readouts say Field / Dye and 60 FPS · 34 passes.">
</picture>
<b>01 · Holo Cascade</b> · <sub><code>WebGL2</code> <code>half-float targets</code> <code>vorticity confinement</code></sub>
</td>
<td width="50%" valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flicker-field-dark.webp">
  <img src="docs/media/flicker-field-light.webp" width="100%" alt="Flicker Field: Gray–Scott spots dividing in the Mitosis preset, seeded from the wordmark. The readouts say Gray-Scott / Mitosis and 60 FPS · 0.8K steps/s.">
</picture>
<b>02 · Flicker Field</b> · <sub><code>RG32F ping-pong</code> <code>9-point Laplacian</code> <code>torus</code></sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-orbit-dark.webp">
  <img src="docs/media/sonic-orbit-light.webp" width="100%" alt="Sonic Orbit while playing: a tilted ring of instanced particles, brightest along its inner band, above a Stop button. The readouts say Bar 4 · step 09 and 60 FPS.">
</picture>
<b>03 · Sonic Orbit</b> · <sub><code>Web Audio</code> <code>instancing</code> <code>Euclidean rhythms</code></sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/glyph-suite-dark.webp">
  <img src="docs/media/glyph-suite-light.webp" width="100%" alt="Glyph Suite: the word Mk.01 drawn by thousands of particles. The readouts say Render thread / Web worker and 60 FPS.">
</picture>
<b>04 · Glyph Suite</b> · <sub><code>OffscreenCanvas</code> <code>Web Worker</code> <code>Hilbert curve</code></sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-grid-dark.webp">
  <img src="docs/media/sense-grid-light.webp" width="100%" alt="Sense Grid: replica A and replica B, two 20 by 14 pixel canvases with identical colours and the same digest, 034971ad. The readouts say Converged and 0 in flight.">
</picture>
<b>05 · Sense Grid</b> · <sub><code>LWW-Map CRDT</code> <code>hybrid logical clock</code> <code>BroadcastChannel</code></sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/quantum-docs-dark.webp">
  <img src="docs/media/quantum-docs-light.webp" width="100%" alt="Quantum Docs: a paragraph whose blue numbers can be dragged, beside the 13-cell formula source, which reports 7 cells recomputed in 0.10 ms, and the dependency graph.">
</picture>
<b>06 · Quantum Docs</b> · <sub><code>Pratt parser</code> <code>Kahn order</code> <code>Tarjan SCC</code></sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/home-dark.webp">
  <img src="docs/media/home-light.webp" width="100%" alt="The home page: the statement “Digital matter, engineered.” set large on the 12-column grid.">
</picture>
<b>Home</b> · <sub>the largest paint is never animated in</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/labs-dark.webp">
  <img src="docs/media/labs-light.webp" width="100%" alt="The labs index: six experiments listed with their number, title and technology.">
</picture>
<b>Labs index</b> · <sub>each entry loads its engine only when opened</sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/work-dark.webp">
  <img src="docs/media/work-light.webp" width="100%" alt="The work index: selected case studies Kinesis, Aether and Mono/R with their plates.">
</picture>
<b>Work</b> · <sub>three case studies</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/case-study-dark.webp">
  <img src="docs/media/case-study-light.webp" width="100%" alt="The Kinesis case study: the title, a one-line summary and a live plate where orbits circle a central body over a dot grid.">
</picture>
<b>Case study</b> · <sub>the hero plate is a working system, not a picture</sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/journal-dark.webp">
  <img src="docs/media/journal-light.webp" width="100%" alt="The journal index with a search field and its entries.">
</picture>
<b>Journal</b> · <sub>Markdown and MDX through mdsvex</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/article-dark.webp">
  <img src="docs/media/article-light.webp" width="100%" alt="The article Expressive Motion, set in the site's long-form typography.">
</picture>
<b>Article</b> · <sub>reading time counted at 220 words a minute</sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/about-dark.webp">
  <img src="docs/media/about-light.webp" width="100%" alt="The about page: profile and principles.">
</picture>
<b>About</b> · <sub>profile and principles</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/colophon-dark.webp">
  <img src="docs/media/colophon-light.webp" width="100%" alt="The colophon: how the site is built, with engine statistics counted from source at build time.">
</picture>
<b>Colophon</b> · <sub>its numbers are computed, not typed</sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/contact-dark.webp">
  <img src="docs/media/contact-light.webp" width="100%" alt="The contact page with name, email, project type and brief fields.">
</picture>
<b>Contact</b> · <sub>validated on the server, with or without JavaScript</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/palette-dark.webp">
  <img src="docs/media/palette-light.webp" width="100%" alt="The command palette open over the blurred home page. The query “flu” has matched Holo Cascade, whose description mentions Stable Fluids.">
</picture>
<b>⌘K palette</b> · <sub>four-tier fuzzy matching over a static index</sub>
</td>
</tr>
<tr>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/grid-overlay-dark.webp">
  <img src="docs/media/grid-overlay-light.webp" width="100%" alt="The grid overlay on Quantum Docs: twelve tinted columns and a caption reading 12 col, 24px gutter, 51px margin, press G to hide.">
</picture>
<b>Grid overlay</b> · <sub>press <kbd>G</kbd>; the values are measured live</sub>
</td>
<td valign="top">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/perf-hud-dark.webp">
  <img src="docs/media/perf-hud-light.webp" width="100%" alt="The performance HUD over the Aether case study, listing FPS, LCP, CLS, INP, TTFB, route, transfer and DOM size for this visit.">
</picture>
<b>Performance HUD</b> · <sub>press <kbd>P</kbd>; this visit's Web Vitals</sub>
</td>
</tr>
<tr>
<td valign="top" align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-home-dark.webp">
  <img src="docs/media/mobile-home-light.webp" width="46%" alt="The home page on a Pixel 7.">
</picture>
<br><b>Pixel 7 · home</b>
</td>
<td valign="top" align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/mobile-flicker-field-dark.webp">
  <img src="docs/media/mobile-flicker-field-light.webp" width="46%" alt="Flicker Field on a Pixel 7, the stage above its controls.">
</picture>
<br><b>Pixel 7 · Flicker Field</b>
</td>
</tr>
</table>

<details>
<summary><b>Every screen in both themes, side by side</b></summary>

<br>

| Light                                                                                                          | Dark                                                                                                         |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| <img src="docs/media/home-light.webp" alt="Home, light theme">                                                 | <img src="docs/media/home-dark.webp" alt="Home, dark theme">                                                 |
| <img src="docs/media/holo-cascade-light.webp" alt="Holo Cascade, light theme">                                 | <img src="docs/media/holo-cascade-dark.webp" alt="Holo Cascade, dark theme">                                 |
| <img src="docs/media/flicker-field-light.webp" alt="Flicker Field, light theme">                               | <img src="docs/media/flicker-field-dark.webp" alt="Flicker Field, dark theme">                               |
| <img src="docs/media/sonic-orbit-light.webp" alt="Sonic Orbit, light theme">                                   | <img src="docs/media/sonic-orbit-dark.webp" alt="Sonic Orbit, dark theme">                                   |
| <img src="docs/media/glyph-suite-light.webp" alt="Glyph Suite, light theme">                                   | <img src="docs/media/glyph-suite-dark.webp" alt="Glyph Suite, dark theme">                                   |
| <img src="docs/media/sense-grid-light.webp" alt="Sense Grid, light theme">                                     | <img src="docs/media/sense-grid-dark.webp" alt="Sense Grid, dark theme">                                     |
| <img src="docs/media/quantum-docs-light.webp" alt="Quantum Docs, light theme">                                 | <img src="docs/media/quantum-docs-dark.webp" alt="Quantum Docs, dark theme">                                 |
| <img src="docs/media/labs-light.webp" alt="Labs index, light theme">                                           | <img src="docs/media/labs-dark.webp" alt="Labs index, dark theme">                                           |
| <img src="docs/media/work-light.webp" alt="Work, light theme">                                                 | <img src="docs/media/work-dark.webp" alt="Work, dark theme">                                                 |
| <img src="docs/media/case-study-light.webp" alt="Case study, light theme">                                     | <img src="docs/media/case-study-dark.webp" alt="Case study, dark theme">                                     |
| <img src="docs/media/journal-light.webp" alt="Journal, light theme">                                           | <img src="docs/media/journal-dark.webp" alt="Journal, dark theme">                                           |
| <img src="docs/media/article-light.webp" alt="Article, light theme">                                           | <img src="docs/media/article-dark.webp" alt="Article, dark theme">                                           |
| <img src="docs/media/about-light.webp" alt="About, light theme">                                               | <img src="docs/media/about-dark.webp" alt="About, dark theme">                                               |
| <img src="docs/media/colophon-light.webp" alt="Colophon, light theme">                                         | <img src="docs/media/colophon-dark.webp" alt="Colophon, dark theme">                                         |
| <img src="docs/media/contact-light.webp" alt="Contact, light theme">                                           | <img src="docs/media/contact-dark.webp" alt="Contact, dark theme">                                           |
| <img src="docs/media/palette-light.webp" alt="Command palette, light theme">                                   | <img src="docs/media/palette-dark.webp" alt="Command palette, dark theme">                                   |
| <img src="docs/media/grid-overlay-light.webp" alt="Grid overlay, light theme">                                 | <img src="docs/media/grid-overlay-dark.webp" alt="Grid overlay, dark theme">                                 |
| <img src="docs/media/perf-hud-light.webp" alt="Performance HUD, light theme">                                  | <img src="docs/media/perf-hud-dark.webp" alt="Performance HUD, dark theme">                                  |
| <img src="docs/media/mobile-home-light.webp" width="50%" alt="Home on Pixel 7, light theme">                   | <img src="docs/media/mobile-home-dark.webp" width="50%" alt="Home on Pixel 7, dark theme">                   |
| <img src="docs/media/mobile-flicker-field-light.webp" width="50%" alt="Flicker Field on Pixel 7, light theme"> | <img src="docs/media/mobile-flicker-field-dark.webp" width="50%" alt="Flicker Field on Pixel 7, dark theme"> |

<sub>Captured from <code>npm run preview</code> with the system colour scheme emulated: desktop at 1280 × 900 and device pixel ratio 2, Pixel 7 at its own profile. Pages were captured with reduced motion so that scroll reveals are complete. Labs were captured running.</sub>

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 04 · Quick start

_Three commands from clone to a running site._

> [!IMPORTANT]
> Use **Node 22.18 or later** (`node --version`). The configuration file is
> TypeScript ([`svelte.config.ts`](svelte.config.ts)), and Node strips its
> types without a flag from 22.18 on.

```sh
git clone https://github.com/667700996/Mk.01-SvelteKit-WebStudio.git && cd Mk.01-SvelteKit-WebStudio
npm install
npm run dev
```

Open <http://localhost:5173> and press <kbd>⌘</kbd> <kbd>K</kbd> (or
<kbd>Ctrl</kbd> <kbd>K</kbd>) to jump to any page or lab.

<div align="right"><a href="#top">↑ Back to top</a></div>

## 05 · Installation

_What you need, and how to run every check that CI runs._

| Requirement | Version                                                         | Why                                       |
| ----------- | --------------------------------------------------------------- | ----------------------------------------- |
| Node.js     | 22.18 or later (CI uses Node 22)                                | see the note in [04](#04--quick-start)    |
| npm         | ships with Node                                                 | the lockfile is `package-lock.json`       |
| A browser   | WebGL2; float render targets for Holo Cascade and Flicker Field | for the GPU labs; the rest works anywhere |
| Chromium    | installed by Playwright                                         | only for `npm run test:e2e`               |

<details>
<summary><b>Full setup: the CI sequence, step by step</b></summary>

<br>

```sh
npm ci                                       # exact versions from package-lock.json
npm run check                                # svelte-kit sync + svelte-check (TypeScript strict)
npm run lint                                 # prettier --check . && eslint
npm run test:unit                            # Vitest, beside the source
npx playwright install --with-deps chromium  # the browser for the e2e suite
npm run test:e2e                             # builds, serves on :4173, runs desktop + Pixel 7
```

These are the steps of [`.github/workflows/ci.yml`](.github/workflows/ci.yml),
in its order. On Linux, `--with-deps` also installs the system libraries that
Chromium needs. On macOS and Windows you can leave it out.

To serve the production build yourself:

```sh
npm run build
npm run preview                              # http://localhost:4173
```

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 06 · Usage

_The site is keyboard-first: five shortcuts reach everything, and every lab is played with ordinary controls._

| Keys                                                                                                               | Does                                                                                                                        | Source                                                                         |
| ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| <kbd>⌘</kbd> <kbd>K</kbd> · <kbd>Ctrl</kbd> <kbd>K</kbd> · <kbd>/</kbd>                                            | Search pages, work, labs and journal entries, and run commands                                                              | [`CommandPalette.svelte`](src/lib/components/layout/CommandPalette.svelte)     |
| <kbd>G</kbd>                                                                                                       | Overlay the 12-column grid with its measured gutter and margin                                                              | [`GridOverlay.svelte`](src/lib/components/layout/GridOverlay.svelte)           |
| <kbd>P</kbd>                                                                                                       | Show this visit's FPS, LCP, CLS, INP, TTFB, transfer and DOM size                                                           | [`PerfHud.svelte`](src/lib/components/layout/PerfHud.svelte)                   |
| <kbd>Esc</kbd>                                                                                                     | Close the palette or the mobile menu and return focus                                                                       | [`interactions.test.ts`](tests/interactions.test.ts)                           |
| <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>PgUp</kbd> <kbd>PgDn</kbd> <kbd>Home</kbd> <kbd>End</kbd> | Step a focused Quantum Docs number (PgUp and PgDn ×10, Home and End to its limits); drag it with Shift held for finer steps | [`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte) |

Shortcuts are ignored while you type in a field or hold a modifier, and a held
key doesn't repeat. The theme (Auto, Light or Dark) is set from the footer or
the palette, and it is applied before the first paint.

**In a lab**, drag on the stage to stir, paint or repel. The panel beside it
holds real range inputs, switches and radio groups. **Reset** restores the
defaults listed in [10 · Reference](#10--reference); Sonic Orbit keeps its
current seed.

<div align="right"><a href="#top">↑ Back to top</a></div>

## 07 · Architecture

_Four layers over the platform, five execution contexts and one rule: each layer depends only on layers beneath it._

Engines import nothing from Svelte (`grep "from 'svelte" src/lib/engine` finds
nothing). Components know nothing about WebGL beyond the scene interface they
receive. The block diagram shows the layers from routes down to the platform. In it and
in the content flow below, blue marks the component layer, violet the engines,
azure the shared core and grey the routes, content and platform. Inside an
engine's own diagrams, blue marks the main steps instead.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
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

<details>
<summary>Static image of this diagram (<code>block-beta</code> is a beta Mermaid type)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/layers-dark.svg">
  <img src="docs/media/diagrams/layers-light.svg" width="100%" alt="Layer diagram: routes on top; Instrument controls and registry.ts below; then the six engines fluid, reaction, audio, glyph, crdt and calc; then gl, surface.ts, color.ts and random.ts; and the platform APIs at the bottom.">
</picture>

</details>

At run time the work spreads over five execution contexts:

```mermaid
%%{init: {"themeVariables": {"archEdgeColor": "#8b8c93", "archGroupBorderColor": "#8b8c93"}}}%%
architecture-beta
  accTitle: Five execution contexts at run time
  accDescr: The main thread, which runs the UI, the CRDT and the calculator, talks to the GPU (fluid, reaction, orbits), the audio thread (the Web Audio graph), a module worker (the glyph field) and, over a BroadcastChannel, other tabs.
  group tab(cloud)[One browser tab]
  service main(server)[Main thread UI CRDT calc] in tab
  service gpu(disk)[GPU fluid reaction orbits] in tab
  service audio(server)[Audio thread Web Audio graph] in tab
  service worker(server)[Module worker glyph field] in tab
  junction j1 in tab
  junction j2 in tab
  service tabs(internet)[Other tabs]
  tabs:R <--> L:main
  main:R -- L:j1
  j1:R --> L:gpu
  j1:B -- T:j2
  j2:L --> R:audio
  j2:R --> L:worker
```

<details>
<summary>Static image of this diagram (<code>architecture-beta</code> is a beta Mermaid type)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/contexts-dark.svg">
  <img src="docs/media/diagrams/contexts-light.svg" width="100%" alt="Execution contexts: the main thread exchanges messages with other tabs, and through one junction sends work to the GPU, the audio thread and a module worker.">
</picture>

</details>

Content enters at build time; in the browser, a lab page pulls in exactly one
engine.

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: Content at build time, one engine at run time
  accDescr: Posts, articles and project and experiment JSON become prerendered pages, rss.xml, sitemap.xml and search.json at build time. In the browser, the command palette reads search.json, and a lab page imports one engine through registry.ts.
  subgraph Content["Content · build time"]
    md["posts and articles<br/>src/posts · src/content/articles"]:::ink
    json["projects and experiments<br/>src/content/*.json"]:::ink
  end
  subgraph Kit["SvelteKit"]
    modules["$modules<br/>display order"]:::soft
    pages["prerendered pages"]:::soft
    feeds["rss.xml · sitemap.xml<br/>search.json"]:::soft
  end
  subgraph Client["In the browser"]
    palette["⌘K palette"]:::accent
    chunk["registry.ts<br/>one import() per lab"]:::accent
    engine["src/lib/engine"]:::violet
  end
  md --> pages & feeds
  json --> modules --> pages & feeds
  feeds --> palette
  pages --> chunk --> engine

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style Content fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style Kit fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style Client fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

A lab page knows only a slug. Its engine arrives as a separate chunk behind a
placeholder of the same geometry, so the layout never shifts. If the device
lacks a capability, the lab explains why instead of showing a blank stage.

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}}}%%
sequenceDiagram
  accTitle: Opening a lab page
  accDescr: The prerendered page paints first and shows a placeholder of the same aspect ratio while registry.ts imports the lab chunk, 4.5 KB gzip of its own for Holo Cascade. The chunk probes WebGL2. If a capability is missing it shows a written explanation; otherwise createSurface observes size, visibility, theme and motion and calls the scene's frame every visible frame.
  autonumber
  participant V as Visitor
  participant P as labs/[slug] page
  participant G as registry.ts
  participant C as Lab chunk
  participant S as createSurface
  V->>P: open /labs/holo-cascade<br/>prerendered HTML paints first
  P->>G: experiments["holo-cascade"]()
  Note over P: placeholder,<br/>same aspect ratio
  G-)C: import()<br/>its own chunk, 4.5 KB gzip
  C-->>P: HoloCascade component
  P->>C: mount
  C->>C: createGL() probes WebGL2<br/>and float targets
  alt capability missing
    C-->>V: GLUnsupportedError,<br/>shown as a written explanation
  else supported
    C->>S: createSurface(canvas, scene)
    S->>S: observe size, visibility,<br/>theme and motion
    loop every frame while visible
      S->>C: frame({ dt, elapsed, reduced })
      C->>C: splat → curl → … → display
    end
  end
```

<div align="right"><a href="#top">↑ Back to top</a></div>

## 08 · Engines

_Seven engines and one shared core, each told the same way: motivation, principle, structure, performance, tests and source._

<sub>Longer notes with citations are in [docs/engines.md](docs/engines.md), and the decisions are in [docs/adr](docs/adr).</sub>

| Engine                         | Lab           | Code lines¹ | Shaders | Unit tests² | Browser tests   |
| ------------------------------ | ------------- | ----------: | ------: | ----------: | --------------- |
| [core](#81--surface)           | all canvases  |         237 |       0 |          10 | canvas labs     |
| [gl](#82--gl-toolkit)          | GPU labs      |         312 |       1 |           2 | GPU scenes      |
| [fluid](#83--holo-cascade)     | Holo Cascade  |         464 |       9 |           — | GPU scenes      |
| [reaction](#84--flicker-field) | Flicker Field |         283 |       3 |           — | GPU scenes      |
| [audio](#85--sonic-orbit)      | Sonic Orbit   |         592 |       2 |          13 | play, toggle    |
| [glyph](#86--glyph-suite)      | Glyph Suite   |         556 |       0 |           5 | worker, morph   |
| [crdt](#87--sense-grid)        | Sense Grid    |         263 |       0 |          34 | partition, heal |
| [calc](#88--quantum-docs)      | Quantum Docs  |         588 |       0 |          28 | cycle, heal     |

<sub>¹ Non-blank lines without tests, comments included: the colophon's own count. cloc's code-only figure is 2,908 (see [16 · Codebase](#16--codebase)). ² Vitest cases after parameterised tests expand. The core count is color 6 + random 4, and search's 4 sit outside the engine.</sub>

### 8.1 · Surface

**Motivation.** Six live canvases (the home page's signal field and the five
labs that draw) need the same sizing, scheduling, sleeping and preference
handling. Written six times, they would drift apart, so
[ADR 0002](docs/adr/0002-one-canvas-lifecycle.md) puts all of it in
[`createSurface`](src/lib/engine/surface.ts) and leaves a scene only to draw.
Glyph Suite is the exception on its default path: its canvas belongs to a
worker, so [`host.ts`](src/lib/engine/glyph/host.ts) mirrors the observers on
the page, and the worker runs its own loop with $\Delta t$ clamped to 1/30 s.
Only its main-thread fallback calls `createSurface`.

**Principle.** One `requestAnimationFrame` loop per canvas. The time step is
clamped, and animated time stops while reduced motion is requested. A scene
that animates from `elapsed` therefore honours the preference without a branch:

```math
\Delta t_n = \min\!\left(t_n - t_{n-1},\ \tfrac{1}{20}\,\mathrm{s}\right),\qquad
\Delta t_0 = \tfrac{1}{60}\,\mathrm{s},\qquad
\text{elapsed}_{n} = \text{elapsed}_{n-1} + \begin{cases}\Delta t_n & \text{motion allowed}\\ 0 & \text{reduced motion}\end{cases}
```

The backing store is sized at `min(devicePixelRatio, maxDpr ?? 2) × scale`,
and the frame rate is sampled every 500 ms.

**Structure.** A surface sleeps until something wakes it. It runs while
visible and pauses when it leaves the viewport or the tab is hidden.

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#8b8c931a", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}}}%%
stateDiagram-v2
  accTitle: States of a surface
  accDescr: createSurface starts Asleep. Wake, resize, theme or pointer moves it to Running, where it alternates between Scheduled and Drawing on requestAnimationFrame until frame returns false. Going off-screen or hiding the tab pauses it; destroy releases every observer.
  direction TB
  [*] --> Asleep: createSurface()
  Asleep --> Running: wake() · resize · theme · pointer
  state Running {
    direction LR
    Scheduled --> Drawing: requestAnimationFrame
    Drawing --> Scheduled: frame() keeps going
  }
  Running --> Asleep: frame() returns false
  Running --> Paused: off-screen · tab hidden
  Paused --> Running: visible again
  Running --> [*]: destroy() releases every observer
```

**Performance.** A settled, hidden or off-screen canvas costs no frames at all.

**Tests.** `surface.ts` has no unit test of its own, because its job is to
drive a real browser. The Holo Cascade, Flicker Field and Sonic Orbit scene
tests in [`tests/labs.test.ts`](tests/labs.test.ts) each run through one.

**Source.** [`surface.ts`](src/lib/engine/surface.ts) ·
[`color.ts`](src/lib/engine/color.ts) (sRGB ↔ OKLab[^ottosson], `mixOklab`, `rotateHue`,
`readTokens`) · [`random.ts`](src/lib/engine/random.ts) (Mulberry32, FNV-1a,
weighted choice).

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.2 · GL toolkit

**Motivation.** Three GPU labs share one small toolkit instead of a 3D library.

**Principle.** `createGL` probes the context before any scene runs. It needs
WebGL2, and with `requireHalfFloat`, which the fluid and reaction scenes set,
at least one of `EXT_color_buffer_float` or `EXT_color_buffer_half_float`. It also records whether float textures filter
linearly. A missing capability raises `GLUnsupportedError`, which the lab turns
into a sentence.

**Structure.** Programs, render targets, ping-pong pairs and full-screen
passes:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}}}%%
classDiagram
  accTitle: Classes of the GL toolkit
  accDescr: GLContext holds the WebGL2 context and float capability flags and tracks every resource for dispose. Program keeps uniform locations by name; Target pairs a texture with a framebuffer and its texel size; Swap holds a read and a write Target for ping-pong passes.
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
    +run(target or null, uniforms)
  }
  class GLUnsupportedError {
    <<Error>>
  }
  GLContext ..> GLUnsupportedError
  GLContext --> Program
  Pass --> Program
  Swap *-- "2" Target
  Pass ..> Target
```

- **No vertex buffers.** One oversized triangle takes its corners from
  `gl_VertexID` (`FULLSCREEN_VERTEX`), so there is no diagonal seam and no
  buffer to bind.
- **Shader errors explain themselves.** `annotateShaderLog` quotes the failing
  GLSL line with its neighbours, a gutter and a caret.
- **Framebuffers are checked.** An incomplete target raises a typed error, so
  the lab never shows a black rectangle.

**Performance.** `createProgram` reflects every uniform location once, at link
time, so a pass sets uniforms from a map and never queries the driver per
frame. A pass binds one attribute-less vertex array and draws three vertices.

**Tests.** [`gl.test.ts`](src/lib/engine/gl/gl.test.ts) checks that the log
quotes the failing line, and that logs it cannot parse pass through unchanged.
Context creation needs a GPU, so the Holo Cascade, Flicker Field and Sonic
Orbit scene tests in [`tests/labs.test.ts`](tests/labs.test.ts) cover it.

**Source.** [`gl/index.ts`](src/lib/engine/gl/index.ts)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.3 · Holo Cascade

**Motivation.** A real fluid is the classic hard problem of real-time graphics:
it must be stable at any time step and cheap enough for a phone.

**Principle.** Jos Stam's _Stable Fluids_[^stam] solves the incompressible
Navier–Stokes equations, here in their inviscid (Euler) form: the code has no
viscosity term, and numerical diffusion stands in for it. Vorticity
confinement[^fedkiw] puts back the small eddies that diffusion removes:

```math
\frac{\partial \mathbf{u}}{\partial t} = -(\mathbf{u}\cdot\nabla)\mathbf{u} - \nabla p + \varepsilon\,(\mathbf{N}\times\boldsymbol{\omega}) + \mathbf{f},
\qquad \nabla\cdot\mathbf{u} = 0,
\qquad \mathbf{N} = \frac{\nabla|\boldsymbol{\omega}|}{\lVert\nabla|\boldsymbol{\omega}|\rVert}
```

Each frame splits that equation into passes. Pressure is the solution of a
Poisson equation, which the `JACOBI` shader relaxes on a grid with unit cell
size. Its starting guess is last frame's pressure, scaled by `DAMP`:

```math
p^{(0)} = 0.8\,p_{\text{prev}},\qquad
p^{(k+1)}_{i,j} = \tfrac14\!\left(p^{(k)}_{i-1,j} + p^{(k)}_{i+1,j} + p^{(k)}_{i,j-1} + p^{(k)}_{i,j+1} - (\nabla\cdot\mathbf{u})_{i,j}\right),\qquad
\mathbf{u} \leftarrow \mathbf{u} - \nabla p
```

Advection is semi-Lagrangian: trace back along the flow and sample what was
there. That is stable for any $\Delta t$. The `ADVECT` shader also applies the
dissipation $d$:

```math
q^{\,n+1}(\mathbf{x}) = \frac{q^{\,n}\!\left(\mathbf{x} - \Delta t\,\mathbf{u}(\mathbf{x})\right)}{1 + d\,\Delta t}
```

**Structure.** Four stages, nine fragment programs:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: One Holo Cascade frame, four stages
  accDescr: Pointer or idle emitter input feeds stage 1, forces: splat, curl and vorticity confinement on the velocity grid. Stage 2 projects: divergence, a warm start of 0.8 p, n Jacobi iterations and the gradient subtraction. Stage 3 advects velocity and then dye on the finer dye grid. Stage 4 shades dye density with rotated accent hues.
  ptr(["pointer, or a Lissajous emitter after 2.5 s idle"]):::ink
  subgraph F["① Forces · velocity grid"]
    direction LR
    splat["Splat<br/>Gaussian impulse"]:::violet --> curl["Curl<br/>ω = ∂v/∂x − ∂u/∂y"]:::violet --> vort["Vorticity<br/>ε (N × ω)"]:::violet
  end
  subgraph P["② Projection · make it incompressible"]
    direction LR
    div["Divergence<br/>∇·u"]:::violet --> damp["Warm start<br/>p ← 0.8 p"]:::violet --> jac{{"Jacobi × n<br/>∇²p = ∇·u"}}:::accent --> proj["Project<br/>u ← u − ∇p"]:::violet
  end
  subgraph A["③ Advection · semi-Lagrangian"]
    direction LR
    adv["Advect velocity"]:::violet --> advd["Advect dye<br/>on the finer dye grid"]:::violet
  end
  subgraph O["④ Display"]
    direction LR
    disp["Shade<br/>dye density × rotated accent hues"]:::accent --> screen[("canvas")]:::ink
  end
  ptr --> F --> P --> A --> O

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style F fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style P fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style A fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style O fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

| Field      | Format    | Grid (short side)                     |
| ---------- | --------- | ------------------------------------- |
| velocity   | `RG16F`   | `round(128 · √scale)` cells           |
| pressure   | `R16F`    | same as velocity                      |
| divergence | `R16F`    | same as velocity                      |
| curl       | `R16F`    | same as velocity                      |
| dye        | `RGBA16F` | `min(720, canvas short side) · scale` |

The dye colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86°
and 120° (`rotateHue` in [`color.ts`](src/lib/engine/color.ts)), so the fluid
changes theme with the page.

**Performance.** At the default 24 iterations a frame costs 32 passes, plus two
for each splat. The stage's corner reports iterations + 10, so 34 at the
default: 32 plus one splat. Velocity is solved on
a coarse grid while dye moves on a fine one, so the picture stays sharp and the
solver stays cheap. When the tab can't keep up, the scene lowers its own
resolution, and it never raises it again:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#8b8c931a", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}}}%%
stateDiagram-v2
  accTitle: Holo Cascade resolution ladder
  accDescr: The scene starts at scale 1.00 with a 128-cell velocity grid. Two samples under 40 fps step it down to 0.70 (107 cells), then 0.50 (91), then 0.35 (76). It never steps back up, because re-allocating discards the flow.
  Q0: scale 1.00 · velocity 128
  Q1: scale 0.70 · velocity 107
  Q2: scale 0.50 · velocity 91
  Q3: scale 0.35 · velocity 76
  [*] --> Q0
  Q0 --> Q1: 2 samples under 40 fps
  Q1 --> Q2: 2 samples under 40 fps
  Q2 --> Q3: 2 samples under 40 fps
  note right of Q3
    One way only: re-allocating
    discards the flow, so the
    scene never oscillates.
  end note
```

**Tests.** The GPU scene test stirs the stage and requires the frame to change
([`tests/labs.test.ts`](tests/labs.test.ts)). The smoke test loads the page
without a console error on both devices.

**Source.** [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts) ·
[`HoloCascade.svelte`](src/lib/components/labs/experiments/HoloCascade.svelte)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.4 · Flicker Field

**Motivation.** Reaction–diffusion turns two numbers into very different kinds
of life. The lab lets you walk between them.

**Principle.** Gray–Scott[^grayscott] on a torus, with $D_u = 1$, $D_v = 0.5$
and explicit Euler at $\Delta t = 1$. Both fields are clamped to $[0, 1]$ after
each step:

```math
\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u),
\qquad
\frac{\partial v}{\partial t} = D_v\nabla^2 v + uv^2 - (F+k)\,v
```

The Laplacian is a 9-point stencil. Its weights sum to zero and are isotropic
to second order, so patterns don't align with the grid:

```math
\nabla^2 \approx
\begin{bmatrix}
0.05 & 0.2 & 0.05\\
0.2 & -1 & 0.2\\
0.05 & 0.2 & 0.05
\end{bmatrix}
```

**Structure.** The six presets are points on Pearson's map[^pearson] of the
(F, k) plane. The chart normalises both axes to the ranges that the lab's own
map draws: F ∈ [0.01, 0.10] across and k ∈ [0.045, 0.070] up
([`reaction/scene.ts`](src/lib/engine/reaction/scene.ts)), inset by 5% on
each side so that no label touches the edge. The table under it gives the
exact values.

```mermaid
%%{init: {"themeVariables": {"quadrantPointFill": "#2450e6"}}}%%
quadrantChart
  accTitle: The six Gray–Scott presets on the (F, k) map
  accDescr: Mitosis F 0.0367 k 0.0649, Coral 0.0545 0.0620, Labyrinth 0.0290 0.0570, Solitons 0.0300 0.0620, Worms 0.0780 0.0610 and Bubbles 0.0980 0.0555, plotted with F across from 0.01 to 0.10 and k up from 0.045 to 0.070.
  title The six presets on the lab's (F, k) map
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

Each frame steps the simulation several times, then shades the result:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: One Flicker Field frame
  accDescr: A seed of the wordmark mask and random nuclei, plus the pointer brush, feeds the simulation, which steps a 9-point Laplacian with Euler integration and swaps read and write textures several times per frame. The display treats v as a height field and colours it with an OKLab ramp mixed from live tokens.
  seed["Seed<br/>wordmark mask<br/>+ random nuclei"]:::ink --> s1
  subgraph sim["Simulation · RG32F, or RG16F without float32 targets"]
    direction LR
    s1["Step<br/>9-point ∇² · Euler"]:::violet --> s2["swap read ⇄ write"]:::violet --> s1
  end
  brush(["pointer brush<br/>v → 0.5, u → 0.25"]):::ink --> s1
  s1 --> shade["Display<br/>v as a height field"]:::violet
  shade --> ramp["OKLab ramp<br/>mixed from live tokens"]:::accent
  ramp --> out[("canvas")]:::ink

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
  style sim fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

> [!TIP]
> The state texture is 32-bit wherever the GPU can render to it. Gray–Scott's
> small per-step changes survive in float32 but blur in float16. The lab
> reports which format your device granted.

**Performance.** 14 solver steps a frame by default (1–32 on the slider). Under
reduced motion the lab runs a bounded burst of 2,400 steps, so patterns still
develop, and then holds still. A brush stroke tops the budget up to 600 steps,
and a parameter change tops it up to 1,200.

**Tests.** The GPU scene test paints and requires the frame to change
([`tests/labs.test.ts`](tests/labs.test.ts)).

**Source.** [`reaction/scene.ts`](src/lib/engine/reaction/scene.ts) ·
[`FlickerField.svelte`](src/lib/components/labs/experiments/FlickerField.svelte)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.5 · Sonic Orbit

**Motivation.** JavaScript timers drift and stall, but music can't. The lab is
a generative score whose rhythm holds even when the main thread stalls.

**Principle.** Every sound is synthesised at run time. Nothing is sampled, and
the reverb's impulse response is seeded stereo noise under a power-law
envelope, $(1 - t)^{3.5}$ over 3.2 s. The voices feed one bus:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: The Sonic Orbit audio graph
  accDescr: Kick, hat and bass feed the bus at 0.8. Bell and pad feed both the bus and a 0.45 send into a convolver with a procedural 3.2 s impulse response. Both reach a compressor at minus 18 dB and 4 to 1, then the master gain and a 512-point analyser, whose spectrum drives up to 16,384 particles.
  subgraph Voices
    direction LR
    kick["Kick<br/>sine 150 → 42 Hz"]:::violet
    hat["Hat<br/>noise → high-pass 7.8 kHz"]:::violet
    bass["Bass<br/>saw → swept low-pass"]:::violet
    bell["Bell<br/>2-op FM · ratio 3.5"]:::violet
    pad["Pad<br/>triangles, ±7 cents"]:::violet
  end
  bus(["bus · 0.8"]):::ink
  send(["send · 0.45"]):::ink
  rev["Convolver<br/>procedural IR · 3.2 s"]:::accent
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
  style Voices fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The bell is two-operator FM[^chowning]: a sine modulator at 3.5 times the carrier
frequency swings the carrier. Its depth peaks at $2.2f$ after a 2 ms attack
and decays over 0.6 s:

```math
f_{\text{inst}}(t) = f + D(t)\,\sin\!\left(2\pi \cdot 3.5f\,t\right),\qquad D(2\,\mathrm{ms}) = 2.2f
```

**Two clocks.** Following Chris Wilson's _A Tale of Two Clocks_[^wilson], a
timer fires every 25 ms. It schedules every step that falls inside the next
120 ms of the audio clock, at sample-accurate times. With
$\Delta = \tfrac{60}{4\,\mathrm{BPM}}$ and swing $s$:

```math
\text{schedule step } n \iff t_n < t_{\text{audio}} + 0.12\,\mathrm{s},\qquad
t_{n+1} = t_n + \Delta\left(1 + (-1)^n s\right)
```

The interface hears about a step only once `currentTime` has reached it, so
what you see matches what you hear.

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}}}%%
sequenceDiagram
  accTitle: Two clocks, one groove
  accDescr: A 25 ms timer asks the audio engine which steps fall in the next 120 ms and schedules them at exact audio times. The interface is told about a step only when currentTime reaches it, so a 100 ms main-thread stall does not break the groove.
  participant T as setInterval · 25 ms
  participant E as GenerativeEngine
  participant A as AudioContext clock
  participant Q as step queue
  participant F as requestAnimationFrame
  loop each tick
    T->>E: schedule()
    E->>A: read currentTime
    loop while nextTime < currentTime + 120 ms
      E->>A: start voices at exactly nextTime
      E->>Q: push { time: nextTime, step }
      E->>E: nextTime += Δ · (1 ± swing)
    end
  end
  loop each frame
    F->>Q: drain events with time ≤ currentTime
    Q-->>F: onStep() lights the sequencer cell
  end
  Note over T,A: the main thread can stall for 100 ms<br/>and the groove still holds
```

The windows overlap, so a late tick never leaves a gap. Here are the first
ticks at the default 112 BPM, with swing at 0 so the arithmetic is plain: one
sixteenth note is $60 / (4 \cdot 112)\,\mathrm{s} \approx 134$ ms. Times count from Play:
`start()` schedules at once and puts step 1 60 ms ahead, and the 25 ms timer
ticks after that.

```mermaid
%%{init: {"themeVariables": {"taskBkgColor": "#2450e6", "taskBorderColor": "#7b96ff", "taskTextColor": "#ffffff", "taskTextLightColor": "#ffffff", "taskTextDarkColor": "#ffffff", "activeTaskBkgColor": "#832acd", "activeTaskBorderColor": "#bb80e7", "doneTaskBkgColor": "#0070cf", "doneTaskBorderColor": "#00aaf2", "critBkgColor": "#c4271d", "critBorderColor": "#ff6b5e", "gridColor": "#8b8c93", "todayLineColor": "#c4271d"}, "gantt": {"barHeight": 24, "fontSize": 13, "sectionFontSize": 13, "leftPadding": 120}}}%%
gantt
  accTitle: Look-ahead windows at 112 BPM, swing 0
  accDescr: Times from Play. start() opens a 120 ms window at once and schedules step 1 at 60 ms; a timer then opens a new window every 25 ms. Step 2 at 194 ms is scheduled by the tick at 75 and step 3 at 328 ms by the tick at 225. The windows overlap, so a late tick leaves no gap.
  title Look-ahead windows at 112 BPM, swing 0
  dateFormat x
  axisFormat %-L ms
  section Look-ahead windows · 120 ms
    start() at 0  :t0, 0, 120ms
    tick at 25    :t1, 25, 120ms
    tick at 50    :t2, 50, 120ms
    tick at 75    :t3, 75, 120ms
    tick at 100 … 200 :t4, 100, 220ms
    tick at 225   :t5, 225, 120ms
  section Steps on the audio clock
    step 1, scheduled by start()  :milestone, 60, 0ms
    step 2, scheduled by tick 75  :milestone, 194, 0ms
    step 3, scheduled by tick 225 :milestone, 328, 0ms
```

**Rhythm as arithmetic.** Each voice's pattern is a Euclidean rhythm[^toussaint]
in closed form. It spreads $k$ onsets over $n$ steps as evenly as possible and
gives the same necklaces as Bjorklund's algorithm[^bjorklund]:

```math
\text{onset}(i) \iff \big((i + r)\,k \bmod n\big) < k
```

The default score, `patternsFor(0.45, 0x2a)`, is the one the hero banner draws:

<table>
<tr><th align="left">Voice</th><th align="left">Pattern</th><th align="left">Steps</th></tr>
<tr><td>kick</td><td><code>E(4,16)</code></td><td><code>x . . . x . . . x . . . x . . .</code></td></tr>
<tr><td>hat</td><td><code>E(9,16)</code>, rotated 2</td><td><code>x . x . x . x x . x . x . x x .</code></td></tr>
<tr><td>bass</td><td><code>E(5,16)</code>, seeded rotation</td><td><code>. . x . . x . . x . . x . . x .</code></td></tr>
<tr><td>bell</td><td><code>E(6,16)</code>, seeded rotation</td><td><code>. x . . x . . x . x . . x . . x</code></td></tr>
</table>

**Orbits.** Each particle has four seeds in $[0, 1]$: shell $s = \sqrt{u}$ for a
uniform $u$, phase $\varphi$, band $b = \min(0.999,\ 0.8s + 0.2u')$ and jitter $j$. The vertex shader in
[`orbit.ts`](src/lib/engine/audio/orbit.ts) places it in closed form, with
$E$ the spectrum's energy at position $0.01 + 0.7\,b^{1.7}$ and $P$ the kick's
pulse, which jumps to 1 on every kick and decays as $e^{-7t}$:

```math
\omega = 0.066\,(0.15 + s)^{-3/2}\,(0.7 + 0.6j),\qquad
\theta = 2\pi\varphi + \omega t,\qquad
r = (0.16 + 0.84s)\,\bigl(1 + 0.22E + 0.08P(1 - s)\bigr)
```

Inner shells orbit faster, as in Kepler's third law. Each band orbits on its
own inclined plane. The instance count adapts to the device, and because the
seeds are independent and identically distributed, the first _n_ instances are
always a uniform subsample:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#8b8c931a", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}}}%%
stateDiagram-v2
  accTitle: Sonic Orbit instance ladder
  accDescr: The count starts at 4,096 particles. Two samples at or above 58 fps double it, up to 16,384; one sample below 45 fps halves it, down to a floor of 1,024.
  direction LR
  n1024: 1,024 · floor
  n2048: 2,048
  n4096: 4,096 · start
  n8192: 8,192
  n16384: 16,384 · full
  [*] --> n4096
  n1024 --> n2048: ×2
  n2048 --> n4096: ×2
  n4096 --> n8192: ×2
  n8192 --> n16384: ×2
  n16384 --> n8192: ½
  n8192 --> n4096: ½
  n4096 --> n2048: ½
  n2048 --> n1024: ½
  note right of n16384
    ×2 after 2 samples ≥ 58 fps
    ½ after a sample < 45 fps
  end note
```

**Performance.** One `drawArraysInstanced` call draws every particle; the
quad's corners come from `gl_VertexID`, so the only per-frame upload is 256
bytes of spectrum. On screens up to 48 rem wide the ladder's ceiling is 8,192
([`SonicOrbit.svelte`](src/lib/components/labs/experiments/SonicOrbit.svelte)).

**Tests.** [`theory.test.ts`](src/lib/engine/audio/theory.test.ts) checks
Euclidean evenness for every $k \le n \le 32$, that rotation is a cyclic shift,
equal temperament around A440, and melodies that stay in register. The browser
test presses Play, waits for the bar and step readout and toggles a sequencer
cell ([`tests/labs.test.ts`](tests/labs.test.ts)).

**Source.** [`audio/engine.ts`](src/lib/engine/audio/engine.ts) ·
[`audio/theory.ts`](src/lib/engine/audio/theory.ts) ·
[`audio/orbit.ts`](src/lib/engine/audio/orbit.ts)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.6 · Glyph Suite

**Motivation.** Prove that a busy simulation can leave the main thread alone.

**Principle.** The page rasterises the word with the loaded web fonts. It then
hands the points and the canvas itself to a module worker, which simulates and
draws there. Turbulence is the curl of an analytic stream function, so the flow
is divergence-free and swirls without bunching. In
[`field.ts`](src/lib/engine/glyph/field.ts), $a = 0.011x$, $b = 0.013y$ and
$c = 0.023x + 0.017y$, and $t$ is 0.6 × the elapsed seconds:

```math
\psi = \sin(a + t)\cos(b - 0.7t) + \tfrac{1}{2}\sin(c + 1.3t),
\qquad
\mathbf{v}_{\text{turb}} = \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)
```

Each particle is a damped spring toward its target $\mathbf{g}$, with tension
$k$, the "velocity kept per second" $\kappa$ and the pointer's repulsion
$\mathbf{f}_{\text{ptr}}$, integrated semi-implicitly
([`field.ts`](src/lib/engine/glyph/field.ts) `step`):

```math
\mathbf{a} = k(\mathbf{g} - \mathbf{x}) + 24000\,\tau\,\mathbf{v}_{\text{turb}} + \mathbf{f}_{\text{ptr}},\qquad
\mathbf{v} \leftarrow (\mathbf{v} + \mathbf{a}\,\Delta t)\,\kappa^{\Delta t},\qquad
\mathbf{x} \leftarrow \mathbf{x} + \mathbf{v}\,\Delta t
```

Here $\tau$ is the turbulence slider, and it is 0 under reduced motion.
Raising $\kappa$ to the power $\Delta t$ makes the damping independent of the
frame rate.

When the word changes, both point clouds are sorted along a Hilbert
curve[^hilbert] and paired by rank. Neighbours stay neighbours, so no particle
crosses the canvas.

**Structure.** The worker protocol:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}}}%%
sequenceDiagram
  accTitle: The Glyph Suite worker protocol
  accDescr: The main thread samples the text, transfers the canvas to the worker in an init message, then sends target points. The worker Hilbert-sorts old and new points, pairs them by rank and, every frame, integrates springs, curl turbulence and pointer repulsion and draws two fillRect passes. It reports fps every 500 ms; the page sends pointer, parameter, colour and running messages.
  autonumber
  participant M as Main thread · host.ts
  participant W as glyph.worker.ts
  participant O as OffscreenCanvas
  M->>M: sampleText() · one jittered sample per cell
  M->>W: init { canvas, count, width, height, dpr } (transferred)
  W->>O: take the 2D context
  M->>W: targets { points: Float32Array }
  W->>W: Hilbert-sort old and new, pair by rank scaled to the target count
  loop every frame, in the worker
    W->>W: spring + curl(ψ) + pointer repulsion
    W->>O: background, then two fillRect passes
  end
  W--)M: stats { fps, simMs, settled } every 500 ms
  M->>W: pointer · resize · params · colors · running
  Note over M: without transferControlToOffscreen,<br/>the same GlyphField runs on the main thread
```

**Performance.** 9,000 particles, or 5,000 on screens up to 48 rem wide. The
lab watches for main-thread long tasks while it runs and reports them.
Particles are drawn as squares, because `fillRect` is the fastest Canvas 2D
primitive. Slow particles are drawn in ink and fast ones in the accent.

**Tests.** [`hilbert.test.ts`](src/lib/engine/glyph/hilbert.test.ts) checks
that the curve is a bijection with unit steps on 2², 4², 16² and 64² grids,
and that rank order keeps neighbours close. The browser test requires the lab
to report a worker thread and to select the typed word.

**Source.** [`glyph/host.ts`](src/lib/engine/glyph/host.ts) ·
[`glyph/glyph.worker.ts`](src/lib/engine/glyph/glyph.worker.ts) ·
[`glyph/field.ts`](src/lib/engine/glyph/field.ts) ·
[`glyph/hilbert.ts`](src/lib/engine/glyph/hilbert.ts)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.7 · Sense Grid

**Motivation.** Collaboration has to survive bad networks. Here you can make
the network as bad as you like and watch two replicas agree anyway.

**Principle.** A state-based **LWW-Map**[^shapiro], with entries stamped by
**hybrid logical clocks**[^kulkarni]. A stamp is $(w, c, \text{node})$, ordered
lexicographically. With physical time $p$, a local event and a received stamp
$r$ update the clock as [`hlc.ts`](src/lib/engine/crdt/hlc.ts) does:

```math
\text{tick:}\ (w, c) \leftarrow
\begin{cases}
(p,\ 0) & p > w\\
(w,\ c+1) & \text{otherwise}
\end{cases}
\qquad
\text{receive:}\ w' = \max(p,\ w,\ w_r),\quad
c' =
\begin{cases}
\max(c, c_r) + 1 & w' = w = w_r\\
c + 1 & w' = w \ne w_r\\
c_r + 1 & w' = w_r \ne w\\
0 & \text{otherwise}
\end{cases}
```

Merge keeps the entry with the greater stamp for each key. That is a join on a
semilattice: commutative, associative and idempotent. Loss, duplication and
reordering therefore delay convergence but can't prevent it.

**Structure.** Two replicas, a lossy network between them, and a partition:

```mermaid
%%{init: {"themeVariables": {"actorBkg": "#2450e6", "actorBorder": "#7b96ff", "actorTextColor": "#ffffff", "actorLineColor": "#8b8c93", "signalColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteBorderColor": "#8b8c93", "noteTextColor": "#ffffff", "labelBoxBkgColor": "#2b2c31", "labelBoxBorderColor": "#8b8c93", "labelTextColor": "#f3f3f4", "sequenceNumberColor": "#0b0b0c", "activationBkgColor": "#7b96ff", "activationBorderColor": "#2450e6"}}}%%
sequenceDiagram
  accTitle: Sense Grid convergence
  accDescr: Replica A writes blue at cell 3,4; the delta is lost. Replica B writes orange there with a later stamp; its delta is delivered twice and A merges it idempotently to orange. During a partition each side writes alone. After heal, anti-entropy exchanges full state every 1.5 s until the digests match.
  autonumber
  participant A as Replica A
  participant N as Lossy network
  participant B as Replica B
  A->>A: write(3,4) = blue, stamp (t₁, 0, A)
  A-)N: delta {3,4}
  N--xB: lost (loss 10%)
  B->>B: write(3,4) = orange, stamp (t₂, 0, B), t₂ > t₁
  B-)N: delta {3,4}
  N-)A: delivered twice (duplication 5%)
  A->>A: merge twice → orange (idempotent)
  rect rgba(139, 140, 147, 0.15)
    Note over A,B: partition: nothing gets through
    A->>A: write(0,0)
    B->>B: write(9,9)
  end
  Note over N: heal()
  loop anti-entropy every 1.5 s
    A-)N: full state
    N-)B: full state
    B-)N: full state
    N-)A: full state
  end
  Note over A,B: digest(A) = digest(B): converged
```

A stamp's string form sorts in the same order as the stamp, so replicas can
compare stamps as plain strings. The layout below counts one cell per
character, for a single-letter node id. `0mxx2qcw0:0003:A` is the fourth event
in one millisecond at 2026-12-21 09:30 UTC (the counter starts at 0).

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}, "packet": {"bitsPerRow": 16, "bitWidth": 48, "rowHeight": 40}}}%%
packet-beta
  accTitle: HLC stamp string, one cell per character
  accDescr: Characters 0 to 8 hold the wall clock in milliseconds since the epoch, base 36, nine digits. Character 9 is a colon, 10 to 13 hold the counter in base 36, 14 is a colon and 15 is the node id. The example 0mxx2qcw0, counter 0003, node A is the fourth event in one millisecond at 09:30 UTC on 2026-12-21.
  title HLC stamp string, one cell per character
  0-8: "wall · ms since epoch · base 36 · 9 digits"
  9: ":"
  10-13: "counter · base 36 · 4"
  14: ":"
  15: "node"
```

<details>
<summary>Static image of this diagram (<code>packet-beta</code> is a beta Mermaid type)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/hlc-packet-dark.svg">
  <img src="docs/media/diagrams/hlc-packet-light.svg" width="100%" alt="HLC stamp string layout: characters 0 to 8 hold wall time in base 36, character 9 a colon, characters 10 to 13 the counter in base 36, character 14 a colon and character 15 the node id.">
</picture>

</details>

The classes behind the lab:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}}}%%
classDiagram
  accTitle: Classes behind Sense Grid
  accDescr: A Replica owns a hybrid logical Clock and an LWWMap. The Clock issues Stamps of wall time, counter and node. The map sets, merges and digests deltas; Network simulates latency, loss, duplication and partitions between replicas.
  direction LR
  class Clock {
    -last: Stamp
    +tick() Stamp
    +receive(remote) Stamp
  }
  class Stamp {
    +wall: number
    +counter: number
    +node: string
  }
  class LWWMap~V~ {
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
  Replica *-- Clock
  Replica *-- LWWMap
  Clock ..> Stamp
  LWWMap o-- Stamp
  Network ..> Replica
```

Replica A also posts to a BroadcastChannel named `mk01-sense-grid`, so every
open tab joins the same document. A new tab says hello, and the others answer
with their full state.

**Performance.** A merge costs one stamp comparison per key in the delta. A
local write sends a one-entry delta, so it costs one comparison on each
receiving replica. Anti-entropy resends the whole state, at most
20 × 14 = 280 entries. A merge returns only the keys whose visible value
changed, so the lab flashes exactly those cells.

**Tests.** [`crdt.test.ts`](src/lib/engine/crdt/crdt.test.ts) has 34 cases. The
clock stays monotonic when wall time stands still or runs backwards. String
order equals causal order. For each of 25 seeds, 60 conflicting deltas replayed
in 8 shuffled orders, with random duplicates, reach the same digest. Merge is
commutative, associative and idempotent. Deletion converges. Three replicas
converge after 35% loss, 20% duplication and a partition, once anti-entropy
runs. In the browser, the replicas must diverge under a partition and converge
when healed ([`tests/labs.test.ts`](tests/labs.test.ts)).

**Source.** [`crdt/hlc.ts`](src/lib/engine/crdt/hlc.ts) ·
[`crdt/lww.ts`](src/lib/engine/crdt/lww.ts) ·
[`crdt/network.ts`](src/lib/engine/crdt/network.ts) ·
[`crdt/replica.ts`](src/lib/engine/crdt/replica.ts)

<div align="right"><a href="#08--engines">↑ Engines</a></div>

### 8.8 · Quantum Docs

**Motivation.** A document whose numbers are formulas. Drag one, and only the
sentences that depend on it change.

**Principle.** A tokenizer, a **Pratt parser**[^pratt] with a source span on
every node, and a reactive sheet. When a cell changes, the cells downstream of
it are recomputed once each, in topological order (Kahn's algorithm[^kahn] on
the affected subgraph). Cycles are found with Tarjan's strongly connected
components[^tarjan] and reported with their path. Binding powers, from
[`parser.ts`](src/lib/engine/calc/parser.ts), with higher binding tighter:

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

Built-in functions: `min`, `max`, `abs`, `sqrt`, `floor`, `ceil`, `log`, `ln`,
`exp`, `sin`, `cos`, `round`, `clamp`, `sum`, `avg`.

**Structure.** From source text to updated prose:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart TB
  accTitle: From formula to prose
  accDescr: Source text is tokenised and Pratt-parsed with spans on every node, then turned into a dependency graph with a reverse index. Tarjan's algorithm finds cycles, which become errors that mark their readers upstream. Otherwise Kahn's algorithm orders only the affected subgraph, each cell is evaluated once, and the prose updates.
  src["lcp = handshake<br/>+ download<br/>+ parse * 0.4"]:::ink --> parse["Tokenize → Pratt parse<br/>spans on every node"]:::accent
  parse --> dag["Dependency graph<br/>+ reverse index"]:::accent
  dag --> scc{"Tarjan SCC"}:::accent
  scc -- "cycle" --> cyc["cycle error with its path<br/>readers get 'upstream'"]:::danger
  scc -- "acyclic" --> kahn["Kahn order<br/>affected subgraph only"]:::accent
  kahn --> evaluate["evaluate<br/>each cell once"]:::accent
  evaluate --> prose["prose updates"]:::ink

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef danger fill:#c4271d,stroke:#ff6b5e,color:#ffffff
  classDef ink fill:#2b2c31,stroke:#8b8c93,color:#f3f3f4
```

The document's actual sheet has 13 cells. Five are inputs that you drag in the
prose, and one is a constant:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: The 13 cells of the Quantum Docs sheet
  accDescr: Inputs: scripts 180 KB, images 420 KB, fonts 60 KB, bandwidth 9 Mbps, rtt 150 ms, and the constant budget 2500. weight sums scripts, images and fonts; handshake is rtt times 3; download is weight times 8 over bandwidth; parse is scripts times 1.2; lcp adds handshake, download and 0.4 of parse; verdict and headroom compare lcp with the budget.
  scripts(["scripts · 180 KB"]):::accent
  images(["images · 420 KB"]):::accent
  fonts(["fonts · 60 KB"]):::accent
  bandwidth(["bandwidth · 9 Mbps"]):::accent
  rtt(["rtt · 150 ms"]):::accent
  budget(["budget · 2500"]):::soft
  weight["weight = scripts + images + fonts"]:::ink
  handshake["handshake = rtt × 3"]:::ink
  download["download = weight × 8 / bandwidth"]:::ink
  parse["parse = scripts × 1.2"]:::ink
  lcp["lcp = handshake + download + parse × 0.4"]:::ink
  verdict{{"verdict = lcp ≤ budget ? …"}}:::violet
  headroom{{"headroom = abs(budget − lcp)"}}:::violet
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

```math
\begin{aligned}
\text{weight} &= 180 + 420 + 60 = 660\ \text{KB}\\
\text{handshake} &= 150 \times 3 = 450\ \text{ms}\\
\text{download} &= 660 \times 8 / 9 \approx 587\ \text{ms}\\
\text{parse} &= 180 \times 1.2 = 216\ \text{ms}\\
\text{lcp} &= 450 + 587 + 216 \times 0.4 \approx 1123\ \text{ms}\\
\text{headroom} &= \lvert 2500 - 1123 \rvert \approx 1377\ \text{ms}
\end{aligned}
```

That is the "1.12 s … inside the budget, by 1.38 s" in the screenshot.

<details>
<summary><b>Every state a cell can be in</b></summary>

<br>

A cell either reaches a value or fails with one of five typed errors:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "stateBkg": "#2450e6", "stateBorder": "#7b96ff", "stateLabelColor": "#ffffff", "nodeTextColor": "#ffffff", "compositeBackground": "#8b8c931a", "compositeTitleBackground": "#2450e6", "compositeBorder": "#8b8c93", "altBackground": "#8b8c931a", "lineColor": "#8b8c93", "transitionColor": "#8b8c93", "noteBkgColor": "#5b5c63", "noteTextColor": "#ffffff", "noteBorderColor": "#8b8c93", "specialStateColor": "#8b8c93", "innerEndBackground": "#8b8c93"}}}%%
stateDiagram-v2
  accTitle: States of a sheet cell
  accDescr: A cell is set, parsed into an AST, linked to its references and evaluated in Kahn order to a number or text, re-evaluating when an input changes. Parse errors, cycles, missing names, bad operands and broken inputs lead to Failed, with five kinds: syntax, reference, cycle, type and upstream. A healed cell returns to Linked.
  [*] --> Parsing: set(name, source)
  Parsing --> Linked: AST + references
  Linked --> Evaluating: in Kahn order
  Evaluating --> Value: number or text
  Value --> Evaluating: an input changed
  Parsing --> Failed: FormulaError with span
  Linked --> Failed: cycle · missing name
  Evaluating --> Failed: bad operand · broken input
  Failed --> Linked: healed
  state Failed {
    direction LR
    syntax
    reference
    cycle
    type
    upstream
  }
```

</details>

**Performance.** The source panel reports how many cells were recomputed and
how long it took: 7 cells in 0.10 ms in the screenshot above. An edit costs
$O(V' + E')$, where $V'$ and $E'$ are the cells and references downstream of
it, because Kahn's order is computed over that subgraph only.

**Tests.** [`calc.test.ts`](src/lib/engine/calc/calc.test.ts) has 28 cases.
Precedence and associativity are checked by printing the parse tree. Spans are
recorded on every node. Only downstream cells recompute, each once, in
topological order. A cycle is named instead of overflowing the stack, and
recovers when broken. Errors propagate with their cause, and non-finite results
are rejected. In the browser, editing an input recomputes the downstream cells,
and a cycle is reported and then healed
([`tests/labs.test.ts`](tests/labs.test.ts)).

**Source.** [`calc/parser.ts`](src/lib/engine/calc/parser.ts) ·
[`calc/sheet.ts`](src/lib/engine/calc/sheet.ts) ·
[`QuantumDocs.svelte`](src/lib/components/labs/experiments/QuantumDocs.svelte)

<div align="right"><a href="#top">↑ Back to top</a></div>

## 09 · Data model and formats

_Content is typed JSON and Markdown checked at build time; the only run-time formats are a search index and the CRDT's messages._

The entities and how they link:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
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
    string status "prototype, production, archived"
    string[] tech
    string highlight
  }
  EXPERIMENT_CONTENT {
    string summary
    object links "demo, source"
  }
  POST {
    string slug PK
    string date
    string description
    string category
    string[] tags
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

<table>
<tr><th align="left">Format</th><th align="left">Where</th><th align="left">Example</th></tr>
<tr>
<td>Journal entry</td>
<td><code>src/posts/*.md</code>, <code>src/content/articles/*.mdx</code><br><sub>read by <a href="src/lib/server/content.ts"><code>content.ts</code></a>. Drafts are dropped, and reading time is words ÷ 220.</sub></td>
<td>

```yaml
---
title: "Title"
date: "2026-01-31"
description: "One sentence for the index, search and feeds."
category: "Process"
tags: [motion]
draft: false
---
```

</td>
</tr>
<tr>
<td>Search index</td>
<td><code>/search.json</code><br><sub>prerendered, fetched on the first ⌘K. 27 entries: 13 pages, 6 labs, 5 journal, 3 work. Labs, work and journal entries add <code>keywords</code>.</sub></td>
<td>

```json
{
  "id": "page:/colophon",
  "group": "Pages",
  "label": "Colophon",
  "description": "How this site is built, measured live",
  "href": "/colophon"
}
```

</td>
</tr>
<tr>
<td>Sync message</td>
<td><a href="src/lib/engine/crdt/replica.ts"><code>replica.ts</code></a><br><sub><code>delta</code> after a write, <code>state</code> for anti-entropy. Sent through the simulated network and the BroadcastChannel.</sub></td>
<td>

```ts
type SyncMessage<V> = {
  kind: "delta" | "state";
  from: string;
  delta: Delta<V>; // key → { value, stamp }
};
```

</td>
</tr>
<tr>
<td>HLC stamp</td>
<td><a href="src/lib/engine/crdt/hlc.ts"><code>hlc.ts</code></a> <code>encode</code><br><sub>sorts as text in causal order</sub></td>
<td><code>0mxx2qcw0:0003:A</code></td>
</tr>
</table>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 10 · Reference

_Every script, key, setting and lab parameter, with its default and range._

**Scripts** ([`package.json`](package.json)):

| Script              | Runs                                                         | Notes                                |
| ------------------- | ------------------------------------------------------------ | ------------------------------------ |
| `npm run dev`       | `vite dev`                                                   | <http://localhost:5173>              |
| `npm run build`     | `vite build`                                                 | builds and prerenders every page     |
| `npm run preview`   | `vite preview`                                               | <http://localhost:4173>              |
| `npm run check`     | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json` | strict TypeScript and Svelte         |
| `npm run lint`      | `prettier --check . && eslint --ext .ts,.svelte .`           | `.svelte` files are left to ESLint   |
| `npm run format`    | `prettier --write .`                                         | rewrites files                       |
| `npm run test:unit` | `vitest run`                                                 | the unit suite, in about 2 s         |
| `npm run test:e2e`  | `playwright test`                                            | builds, then runs both devices       |
| `npm test`          | unit, then e2e                                               | the unit suite fails first, and fast |

**Environment.** The app reads no environment variables. `CI` changes only the
browser suite ([`playwright.config.ts`](playwright.config.ts)): it forbids
`test.only`, retries once, uses the GitHub reporter and never reuses a running
server.

**Site settings** ([`src/lib/config/site.ts`](src/lib/config/site.ts)):

| Key            | Value                                            |
| -------------- | ------------------------------------------------ |
| `name`         | MK.01 — Creative Technologist & Product Engineer |
| `shortName`    | MK.01                                            |
| `url.origin`   | `https://mk1.studio`                             |
| `url.basePath` | `""`                                             |
| `contactEmail` | `studio@mk1.dev`                                 |
| `language`     | `en` (`locale` `en_US`)                          |

Set `url.origin` and [`static/robots.txt`](static/robots.txt) to your own domain
before deploying. `url.origin` feeds canonical URLs, the sitemap and the RSS
feed; `robots.txt` names the sitemap.

<details>
<summary><b>Lab parameters: every control, its default and its range</b></summary>

<br>

| Lab           | Control               | Default  | Range                               |
| ------------- | --------------------- | -------- | ----------------------------------- |
| Holo Cascade  | Pressure iterations   | 24       | 1 – 60                              |
|               | Vorticity confinement | 28       | 0 – 60                              |
|               | Dissipation           | 0.90 /s  | 0 – 4, step 0.05                    |
|               | Splat radius          | 0.22     | 0.05 – 0.8                          |
|               | Show velocity field   | off      | switch                              |
| Flicker Field | Feed rate F           | 0.0367   | 0.01 – 0.10, step 0.0005            |
|               | Kill rate k           | 0.0649   | 0.045 – 0.070, step 0.0005          |
|               | Solver steps / frame  | 14       | 1 – 32                              |
|               | Brush radius          | 9 texels | 3 – 24                              |
| Sonic Orbit   | Tempo                 | 112 BPM  | 70 – 160                            |
|               | Density               | 0.45     | 0 – 1, step 0.05                    |
|               | Swing                 | 8%       | 0 – 30%                             |
|               | Mode                  | Lydian   | Lydian, Dorian, Aeolian, Pentatonic |
|               | Seed                  | `0x2a`   | "New seed"                          |
| Glyph Suite   | Word                  | `Mk.01`  | free text or a preset chip          |
|               | Weight                | 720      | 100 – 900, step 10                  |
|               | Spring tension        | 34 /s²   | 2 – 120                             |
|               | Curl turbulence       | 0.35     | 0 – 1.5                             |
|               | Velocity kept / s     | 6%       | 0.5 – 60%                           |
| Sense Grid    | Latency               | 450 ms   | 0 – 2000 ms                         |
|               | Packet loss           | 10%      | 0 – 60%                             |
|               | Duplication           | 5%       | 0 – 50%                             |
|               | Partition the network | off      | switch                              |
| Quantum Docs  | `scripts`             | 180 KB   | 0 – 2000, step 5                    |
|               | `images`              | 420 KB   | 0 – 5000, step 10                   |
|               | `fonts`               | 60 KB    | 0 – 400, step 5                     |
|               | `bandwidth`           | 9 Mbps   | 0.5 – 100, step 0.5                 |
|               | `rtt`                 | 150 ms   | 5 – 600, step 5                     |

<sub>Read from each lab's component in <a href="src/lib/components/labs/experiments"><code>labs/experiments/</code></a>. <code>theory.ts</code> defines seven scales (lydian, ionian, dorian, aeolian, phrygian, pentatonic, hirajoshi), and the lab offers four of them.</sub>

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 11 · Performance

_The home page carries no engine, each lab adds about 11–17 KB, and the browser suite fails if the home page gains one._

> [!NOTE]
> Bytes were measured on 2026-12-21 from `npm run build` and `npm run preview`.
> A Playwright script recorded every script each page requests, and each file
> was gzipped at level 9. Bytes don't depend on the machine. Frame rates do, so
> none are quoted as benchmarks here.

**Budgets enforced by [`tests/performance.test.ts`](tests/performance.test.ts),
on both devices:**

| Rule                                                               | Budget     |
| ------------------------------------------------------------------ | ---------- |
| Engine markers (`#version 300 es`, `new AudioContext`, …) on `/`   | none       |
| Home page JavaScript, uncompressed                                 | < 200 KB   |
| A lab's engine is requested only when the lab opens (Holo Cascade) | required   |
| Largest Contentful Paint on `/`                                    | < 2,500 ms |
| Cumulative Layout Shift on `/`                                     | < 0.1      |

The home page loads 36 files: 166 KB raw, 70.2 KB gzip. Opening a lab from the
home page adds:

```mermaid
---
config:
  xyChart:
    width: 760
    height: 360
  themeVariables:
    xyChart:
      plotColorPalette: "#2450e6"
---
xychart-beta
  accTitle: JavaScript a lab loads beyond the home page, KB gzip
  accDescr: Beyond the 70.2 KB gzip of the home page, Holo Cascade loads 12.9 KB, Flicker Field 12.9, Sonic Orbit 16.7, Glyph Suite 12.1, Sense Grid 11.9 and Quantum Docs 10.7.
  title "JavaScript a lab loads beyond the home page (KB, gzip)"
  x-axis ["Holo Cascade", "Flicker Field", "Sonic Orbit", "Glyph Suite", "Sense Grid", "Quantum Docs"]
  y-axis "KB" 0 --> 20
  bar [12.9, 12.9, 16.7, 12.1, 11.9, 10.7]
```

<details>
<summary>Static image of this chart (<code>xychart-beta</code> is a beta Mermaid type)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/lab-bytes-dark.svg">
  <img src="docs/media/diagrams/lab-bytes-light.svg" width="100%" alt="Bar chart of JavaScript each lab loads beyond the home page, in KB gzip: Holo Cascade 12.9, Flicker Field 12.9, Sonic Orbit 16.7, Glyph Suite 12.1, Sense Grid 11.9, Quantum Docs 10.7.">
</picture>

</details>

Those per-lab figures overlap, because nine small chunks are shared by two or
more labs. The flow below splits all
163.3 KB of client JavaScript so that every byte is counted once:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/js-flow-dark.svg">
  <img src="docs/media/diagrams/js-flow-light.svg" width="100%" alt="Sankey diagram of 163.3 KB of client JavaScript, gzip: 70.2 KB for the home page and runtime, 47.8 KB for other pages, and 45.4 KB of lab chunks, which split into 9.1 KB shared by labs, then Sonic Orbit 8.0, Quantum Docs 7.0, Glyph Suite 6.4, Sense Grid 5.5, Flicker Field 4.9 and Holo Cascade 4.5.">
</picture>

<sub>Drawn with Mermaid <code>sankey-beta</code> and committed as an image, because Mermaid blends sankey links with <code>multiply</code>, which turns them black on a dark page. The total is the measured 163,349 B; the parts are rounded to 0.1 KB, so they add to 163.4. The source is <a href="docs/media/diagrams/js-flow.mmd"><code>js-flow.mmd</code></a>; its nodes and links were recoloured to the README palette.</sub>

**Where the savings come from.** Each engine's own savings are under its
Performance heading in [08](#08--engines). The site adds two more:

| Technique              | Where                                                | What it saves                         |
| ---------------------- | ---------------------------------------------------- | ------------------------------------- |
| One `import()` per lab | [`registry.ts`](src/lib/components/labs/registry.ts) | you download one engine, not six      |
| Static `search.json`   | [`search.json`](src/routes/search.json/+server.ts)   | search costs nothing until you use it |

**CI.** [Run 50770573784](https://github.com/667700996/Mk.01-SvelteKit-WebStudio/actions/runs/50770573784)
on `main` (2026-12-21) took 3 min 40 s. The step times below come from its step
timestamps:

```mermaid
%%{init: {"themeVariables": {"taskBkgColor": "#2450e6", "taskBorderColor": "#7b96ff", "taskTextColor": "#ffffff", "taskTextLightColor": "#ffffff", "taskTextDarkColor": "#ffffff", "activeTaskBkgColor": "#832acd", "activeTaskBorderColor": "#bb80e7", "doneTaskBkgColor": "#0070cf", "doneTaskBorderColor": "#00aaf2", "critBkgColor": "#c4271d", "critBorderColor": "#ff6b5e", "gridColor": "#8b8c93", "todayLineColor": "#c4271d"}, "gantt": {"barHeight": 24, "fontSize": 13, "sectionFontSize": 13, "leftPadding": 120}}}%%
gantt
  accTitle: CI job verify, run 50770573784, seconds from job start
  accDescr: Checkout and setup-node take 10 s from 2 s, npm ci 4 s from 12 s, check 5 s from 16 s, lint 5 s from 21 s, unit tests 2 s from 26 s, the Playwright browser install 37 s from 28 s, and the build plus browser suite 147 s from 65 s.
  title CI job "verify", run 50770573784 (seconds from job start)
  dateFormat HH:mm:ss
  axisFormat %M:%S
  section Setup
    checkout + setup-node :done, 00:00:02, 10s
    npm ci                :done, 00:00:12, 4s
  section Static
    check                 :s1, 00:00:16, 5s
    lint                  :s2, 00:00:21, 5s
  section Tests
    unit tests            :active, u, 00:00:26, 2s
    playwright install    :done, 00:00:28, 37s
    e2e · build + browser suite :crit, e, 00:01:05, 147s
```

Unit tests finish 28 s into the job, before the browser is even installed.

<details>
<summary><b>Reproduce these numbers</b></summary>

<br>

```sh
npm run build && npm run preview &          # serves the build on :4173
npx vitest run                              # timing per file
npx playwright test --reporter=line         # the full browser suite
gh run view 50770573784 -R 667700996/Mk.01-SvelteKit-WebStudio --json jobs   # CI step times
```

The bytes come from opening each page in Playwright, collecting every `.js`
request and gzipping each file at level 9.

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 12 · Quality and correctness

_Mathematics is checked by exhaustive and property tests beside the code; pages are checked the way a visitor meets them, against the production build on two devices._

Three layers run on every push, in this order:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: Three quality layers
  accDescr: Static checks: svelte-check with strict TypeScript, then ESLint with Prettier. Then Vitest beside the source, 96 tests. Then the production build, whose prerender crawl fails on a broken page link, and Playwright against it on desktop Chrome and Pixel 7.
  subgraph Static["① Static · seconds"]
    direction TB
    check["svelte-check<br/>strict TypeScript"]:::soft ~~~ lint["ESLint + Prettier"]:::soft
  end
  subgraph Unit["② Vitest · beside the source · 96 tests"]
    direction TB
    crdt["CRDT<br/>25 seeds × 8 orders"]:::violet ~~~ calc["Calc<br/>precedence, cycles"]:::violet ~~~ theory["Theory<br/>Euclid for k ≤ n ≤ 32"]:::violet ~~~ hil["Hilbert<br/>bijection, adjacency"]:::violet ~~~ misc["colour · random<br/>search · gl"]:::violet
  end
  subgraph E2E["③ Playwright · production build"]
    direction TB
    build["vite build<br/>prerender crawl fails on a broken page link"]:::soft ~~~ a11y["a11y<br/>axe on every route"]:::accent ~~~ smoke["smoke<br/>200, one h1, no overflow"]:::accent ~~~ inter["interactions<br/>palette, theme, HUD"]:::accent ~~~ labs["labs<br/>frames, CRDT, sheet, audio"]:::accent ~~~ rest["performance · seo<br/>contact"]:::accent
  end
  Static --> Unit --> E2E

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
  classDef soft fill:#5b5c63,stroke:#8b8c93,color:#ffffff
  style Static fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style Unit fill:none,stroke:#8b8c93,stroke-dasharray:4 4
  style E2E fill:none,stroke:#8b8c93,stroke-dasharray:4 4
```

The browser suite runs every file on desktop Chrome and on Pixel 7. A full
local run gave 218 passed and 10 skipped in 54.7 s. The skips are declared:
eight keyboard or audio tests don't run on Pixel 7, and two mobile-menu tests
don't run on desktop.

```mermaid
%%{init: {"themeVariables": {"pie1": "#2450e6", "pie2": "#832acd", "pie3": "#0070cf", "pie4": "#b0008e", "pie5": "#5b5c63", "pie6": "#c4271d", "pie7": "#8b8c93", "pieSectionTextColor": "#ffffff", "pieStrokeColor": "#ffffff", "pieOuterStrokeColor": "#8b8c93", "pieOpacity": "1"}}}%%
pie showData
  accTitle: Browser tests by file, 228 in all
  accDescr: a11y 108, smoke 58, interactions 30, labs 16, performance 6, seo 6 and contact 4.
  title Browser tests by file · 228 in all
  "a11y" : 108
  "smoke" : 58
  "interactions" : 30
  "labs" : 16
  "performance" : 6
  "seo" : 6
  "contact" : 4
```

**What each layer guarantees:**

- **Smoke** ([`smoke.test.ts`](tests/smoke.test.ts)): each of the 27 routes
  returns 200, has exactly one `<h1>` and a visible `<main>`, doesn't scroll
  sideways, and logs no error. Unknown routes return the 404 page. The RSS
  feed and the sitemap answer with an XML declaration.
- **SEO** ([`seo.test.ts`](tests/seo.test.ts)): error pages are `noindex` with
  no canonical link and no JSON-LD. Each page's structured data says what it
  is (`WebSite`, `WebPage`, `Article`). Filtered journal views stay out of the
  index but pass their links.
- **Contact** ([`contact.test.ts`](tests/contact.test.ts)): the form is
  validated on the server and returns a composed message, both enhanced and
  with JavaScript disabled.
- **Interactions** ([`interactions.test.ts`](tests/interactions.test.ts)): the
  palette, the theme persisting and setting the browser chrome colour, the
  mobile menu, ARIA tabs, the HUD, the colophon's live contrast figures, and
  copy failing gracefully when the clipboard is blocked.

**Decisions, traced to their tests.** Each architecture decision record names
a consequence, and a test or an inspection checks it. Element labels quote the
test names:

```mermaid
%%{init: {"themeVariables": {"relationColor": "#8b8c93", "lineColor": "#8b8c93"}}}%%
requirementDiagram
  accTitle: Architecture decisions and what checks them
  accDescr: ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count. ADR 0002, one canvas lifecycle, by inspection of the createSurface callers. ADR 0003, code splitting, is verified by two performance tests. ADR 0004, convergence, by the semilattice unit tests and the partition browser test. ADR 0005, property tests, by the semilattice tests.
  direction LR
  requirement no_deps {
    id: ADR_0001
    text: "The client ships no runtime npm dependencies"
    verifymethod: inspection
  }
  requirement one_lifecycle {
    id: ADR_0002
    text: "Every main-thread canvas goes through createSurface"
    verifymethod: inspection
  }
  performanceRequirement code_split {
    id: ADR_0003
    text: "The home page requests no lab chunk"
    verifymethod: test
  }
  functionalRequirement crdt {
    id: ADR_0004
    text: "Replicas converge under loss, duplication and reordering"
    verifymethod: test
  }
  requirement tests_beside {
    id: ADR_0005
    text: "Pure modules are proven by property tests"
    verifymethod: test
  }
  element colophon {
    type: "dependency count read from package.json"
    docref: "src/routes/colophon/+page.server.ts"
  }
  element surface_users {
    type: "five canvases and Glyph's fallback call createSurface"
    docref: "src/lib/engine/surface.ts"
  }
  element home_budget {
    type: "e2e: the home page ships no lab engine, and stays inside its script budget"
    docref: "tests/performance.test.ts"
  }
  element lazy_engine {
    type: "e2e: a lab's engine arrives only when the lab is opened"
    docref: "tests/performance.test.ts"
  }
  element semilattice {
    type: "unit: LWW map is a join-semilattice"
    docref: "src/lib/engine/crdt/crdt.test.ts"
  }
  element partition {
    type: "e2e: sense grid replicas diverge under partition and converge when healed"
    docref: "tests/labs.test.ts"
  }
  colophon - satisfies -> no_deps
  surface_users - satisfies -> one_lifecycle
  home_budget - verifies -> code_split
  lazy_engine - verifies -> code_split
  semilattice - verifies -> crdt
  partition - verifies -> crdt
  semilattice - verifies -> tests_beside
```

<details>
<summary>Static image of this diagram</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/adr-tests-dark.svg">
  <img src="docs/media/diagrams/adr-tests-light.svg" width="100%" alt="Requirement diagram. ADR 0001, no runtime dependencies, is satisfied by the colophon's dependency count read from package.json. ADR 0002, one canvas lifecycle, is satisfied by inspection: every main-thread canvas goes through createSurface, five canvases and Glyph's fallback. ADR 0003, code-split labs, is verified by two performance tests: the home page ships no lab engine, and a lab's engine arrives only when the lab is opened. ADR 0004, CRDT convergence, is verified by the unit test LWW map is a join-semilattice and by the browser test in which replicas diverge under partition and converge when healed. ADR 0005, property tests beside the code, is verified by the same unit test.">
</picture>

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 13 · Accessibility

_Every route is checked by axe in both themes, every control is a native element, and every animation has a still equivalent._

- **Automated.** [`a11y.test.ts`](tests/a11y.test.ts) runs axe with the tags
  `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` on all 27 routes, in
  light and dark, on desktop and Pixel 7: 108 tests. Any serious or critical
  violation fails the suite.
- **Native first.** Lab controls are real range inputs, switches and radio
  groups. The palette is a native `<dialog>` combobox. Engineering tabs follow
  the ARIA keyboard pattern, and a test checks it.
- **Screen readers.** Canvases are `aria-hidden`, each with a written
  description beside it. Sense Grid announces "Replicas converged." or how many
  cells differ through a polite live region.
- **Motion.** Under `prefers-reduced-motion`, animated time stops in every
  surface ([8.1](#81--surface)), and the smoke and accessibility suites run that
  way.
- **Contrast.** Every text token passes WCAG AA on `--bg` and `--bg-raised` in
  both themes ([`design-system.md`](docs/design-system.md)). The colophon
  computes these ratios from the live tokens, and a unit test agrees with the
  documented values. Ratios are against `--bg`:

| Token            | Light     | Dark      | Contrast, light / dark |
| ---------------- | --------- | --------- | ---------------------- |
| `--fg`           | `#0b0b0c` | `#f3f3f4` | 19.7 / 17.7            |
| `--fg-2`         | `#4b4c52` | `#a6a7ad` | 8.6 / 8.2              |
| `--fg-3`         | `#6e6f76` | `#86878e` | 5.0 / 5.5              |
| `--accent`       | `#2450e6` | `#7b96ff` | 6.2 / 7.2              |
| `--line-control` | `#8b8c93` | `#6a6b72` | ≥ 3 : 1 (WCAG 1.4.11)  |

<div align="right"><a href="#top">↑ Back to top</a></div>

## 14 · Design decisions

_Five recorded decisions shape the code; each one names what it costs._

| ADR                                              | Decision                                                                   | Consequence                                                                 |
| ------------------------------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [0001](docs/adr/0001-no-runtime-dependencies.md) | The client ships no npm runtime dependencies; fonts are self-hosted        | every engine is written and tested here; nothing to audit in `node_modules` |
| [0002](docs/adr/0002-one-canvas-lifecycle.md)    | Every live canvas goes through `createSurface` (Glyph's worker mirrors it) | sizing, sleeping and reduced motion are fixed once for every scene          |
| [0003](docs/adr/0003-code-split-labs.md)         | `registry.ts` maps each slug to a dynamic `import()`                       | the home page carries no engine; a lab shows a placeholder while it loads   |
| [0004](docs/adr/0004-state-based-crdt.md)        | A state-based LWW-Map keyed by cell, stamped with hybrid logical clocks    | convergence needs no delivery guarantees; anti-entropy resends whole state  |
| [0005](docs/adr/0005-tests-beside-code.md)       | Vitest beside pure modules; Playwright against the production build        | invariants fail in seconds, pages are tested as visitors meet them          |

The design system follows the same economy: one neutral ramp, one accent, one
sans (Inter), one mono (IBM Plex Mono) and one 12-column grid. Components
reference tokens by name and never hard-code a colour, duration or size; GPU
scenes read the same tokens through `readTokens`
([`docs/design-system.md`](docs/design-system.md)).

<div align="right"><a href="#top">↑ Back to top</a></div>

## 15 · Lineage

_The published work each engine implements, in the order it appeared._

Fifteen published works, by year, each with what the code takes from it:

| Year | Work                                                  | What MK.01 takes from it                                                   |
| ---- | ----------------------------------------------------- | -------------------------------------------------------------------------- |
| 1891 | Hilbert, space-filling curve[^hilbert]                | pairing old and new particles by curve rank ([8.6](#86--glyph-suite))      |
| 1962 | Kahn, topological sort[^kahn]                         | recomputing only the affected cells, in order ([8.8](#88--quantum-docs))   |
| 1972 | Tarjan, strongly connected components[^tarjan]        | reporting a cycle with its path ([8.8](#88--quantum-docs))                 |
| 1973 | Pratt, top-down operator precedence[^pratt]           | the formula parser and its binding powers ([8.8](#88--quantum-docs))       |
| 1973 | Chowning, FM synthesis[^chowning]                     | the bell voice ([8.5](#85--sonic-orbit))                                   |
| 1983 | Gray & Scott, autocatalysis[^grayscott]               | the reaction–diffusion equations ([8.4](#84--flicker-field))               |
| 1993 | Pearson, complex patterns[^pearson]                   | the (F, k) preset map ([8.4](#84--flicker-field))                          |
| 1999 | Stam, Stable Fluids[^stam]                            | the unconditionally stable fluid solver ([8.3](#83--holo-cascade))         |
| 2001 | Fedkiw, Stam & Jensen, vorticity confinement[^fedkiw] | the force that restores small eddies ([8.3](#83--holo-cascade))            |
| 2003 | Bjorklund, even timing[^bjorklund]                    | the necklaces the closed-form rhythm reproduces ([8.5](#85--sonic-orbit))  |
| 2005 | Toussaint, Euclidean rhythms[^toussaint]              | the four voices' patterns ([8.5](#85--sonic-orbit))                        |
| 2011 | Shapiro et al., CRDTs[^shapiro]                       | the LWW-Map as a join-semilattice ([8.7](#87--sense-grid))                 |
| 2013 | Wilson, _A Tale of Two Clocks_[^wilson]               | look-ahead scheduling on the audio clock ([8.5](#85--sonic-orbit))         |
| 2014 | Kulkarni et al., hybrid logical clocks[^kulkarni]     | causal stamps that sort as strings ([8.7](#87--sense-grid))                |
| 2020 | Ottosson, OKLab[^ottosson]                            | every gradient and dye hue ([8.1](#81--surface), [8.3](#83--holo-cascade)) |

<div align="right"><a href="#top">↑ Back to top</a></div>

## 16 · Codebase

_About 15,000 lines of source in 127 files, of which 2,908 lines of code are the engines._

Counted with cloc 2.12 over git-tracked files. Tests are separated by file
name (`*.test.ts`).

| Scope                           | Files | Blank | Comment |   Code |
| ------------------------------- | ----: | ----: | ------: | -----: |
| `src/` without tests            |   127 | 2,028 |     699 | 14,969 |
| ↳ Svelte                        |    48 | 1,362 |     194 |  9,556 |
| ↳ TypeScript                    |    61 |   527 |     463 |  4,414 |
| ↳ CSS                           |     3 |   105 |      42 |    585 |
| ↳ JSON, Markdown, HTML          |    15 |    34 |       0 |    414 |
| ↳ of which `src/lib/engine`     |    19 |   322 |     387 |  2,908 |
| Unit tests (`src/**/*.test.ts`) |     8 |    64 |       5 |    510 |
| Browser tests (`tests/`)        |     8 |    74 |      14 |    481 |

The engine's share by module is in the [08 · Engines](#08--engines) table.
The tree below says what lives where:

```text
src
├── routes/                     27 pages · rss.xml · sitemap.xml · search.json
│   ├── labs/[slug]/            the lab page: await the chunk, mount the instrument
│   ├── contact/                server form action (not prerendered)
│   └── colophon/               counts engine lines, shaders and specs at build time
├── lib
│   ├── engine/                 every engine, with its tests beside it
│   │   ├── surface.ts          canvas lifecycle
│   │   ├── color.ts            colour
│   │   ├── random.ts           seeded random
│   │   ├── gl/                 context probe, programs, targets, passes
│   │   ├── fluid/              Stable Fluids                    → Holo Cascade
│   │   ├── reaction/           Gray–Scott                       → Flicker Field
│   │   ├── audio/              synth, theory, orbits            → Sonic Orbit
│   │   ├── glyph/              worker, field, Hilbert           → Glyph Suite
│   │   ├── crdt/               HLC, LWW-Map, network, replica   → Sense Grid
│   │   └── calc/               parser, sheet                    → Quantum Docs
│   ├── components/labs/        Instrument, controls, registry, experiments
│   ├── components/layout/      header, palette, grid overlay, performance HUD
│   ├── server/content.ts       journal loader: front matter, reading time, drafts
│   ├── styles/                 tokens, base styles, article typography
│   └── utils/                  search, SEO
├── config/                     navigation and the palette's page list
├── modules/                    work, labs and the about page, in display order
├── content/                    case studies and lab links as JSON, MDX articles
└── posts/                      journal entries in Markdown
docs/
├── engines.md                  the techniques, with citations
├── design-system.md            tokens, type, colour, grid, motion
├── adr/                        five architecture decision records
└── media/                      README art; tools/ rebuilds the vector files
tests/                          Playwright: a11y, smoke, interactions, labs, performance, seo, contact
```

<div align="right"><a href="#top">↑ Back to top</a></div>

## 17 · Development

_How to add to the site without breaking its promises._

<details>
<summary><b>Add a lab</b></summary>

<br>

Six steps, each with the file it touches; the last one makes the suites cover
the new page:

```mermaid
%%{init: {"themeVariables": {"lineColor": "#8b8c93"}}}%%
flowchart LR
  accTitle: Adding a lab in six steps
  accDescr: Write the engine and its tests under src/lib/engine, drive the canvas through createSurface, catalogue the lab in modules/labs/index.ts with its JSON content, write the component, register its chunk in registry.ts, and add it to tests/routes.ts and labs.test.ts.
  e["1 · Engine<br/>src/lib/engine/name/<br/>pure parts + tests"]:::accent --> s["2 · Drive the canvas<br/>through createSurface"]:::accent
  s --> m["3 · Catalogue<br/>modules/labs/index.ts<br/>content/experiments/slug.json"]:::accent
  m --> c["4 · Component<br/>labs/experiments/Name.svelte<br/>Instrument · Range · Toggle"]:::accent
  c --> r["5 · Register<br/>labs/registry.ts<br/>its own chunk"]:::accent
  r --> t["6 · Prove it<br/>tests/routes.ts · labs.test.ts"]:::violet

  classDef accent fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef violet fill:#832acd,stroke:#bb80e7,color:#ffffff
```

</details>

<details>
<summary><b>Add a journal entry</b></summary>

<br>

Create `src/posts/<slug>.md` (or an `.mdx` file in `src/content/articles/`)
with the front matter shown in [09 · Data model](#09--data-model-and-formats).
Reading time is counted from the text, and `draft: true` keeps an entry out of
every list.

</details>

<details>
<summary><b>Add a case study</b></summary>

<br>

Add the project to [`src/modules/work/index.ts`](src/modules/work/index.ts)
and create `src/content/projects/<slug>.json`. Give it a drawing in
`plateForProject` ([`Plate.svelte`](src/lib/components/ui/Plate.svelte)) and an
intro in `presentation` ([`work/[slug]/+page.svelte`](src/routes/work/[slug]/+page.svelte)).
Then add the route to [`tests/routes.ts`](tests/routes.ts), so that the smoke
and accessibility suites cover it.

</details>

**From commit to visitor.** A push runs CI. Once an adapter is configured, the
host serves the prerendered pages and the two server routes, `/blog` and
the `/contact` form action.

> [!WARNING]
> No deployment target is configured. `npm run build` reports that
> `adapter-auto` "could not detect a supported production environment" and
> builds anyway. To deploy, install the adapter for your host and set it in
> [`svelte.config.ts`](svelte.config.ts).

**Conventions.** Run `npm run format` before committing. Engines stay framework-free
and keep their tests beside them. A new page goes into
[`tests/routes.ts`](tests/routes.ts).

<div align="right"><a href="#top">↑ Back to top</a></div>

## 18 · History

_From a first commit with 15 page routes to seven engines, in 285 commits at `ac42e1f`._

Most commit messages are a dash, so the milestones come from the day each key
file first appeared:

```mermaid
%%{init: {"themeVariables": {"fontSize": "17px", "cScale0": "#2450e6", "cScale1": "#832acd", "cScale2": "#0070cf", "cScale3": "#b0008e", "cScale4": "#2450e6", "cScale5": "#832acd", "cScale6": "#0070cf", "cScale7": "#b0008e", "cScaleLabel0": "#ffffff", "cScaleLabel1": "#ffffff", "cScaleLabel2": "#ffffff", "cScaleLabel3": "#ffffff", "cScaleLabel4": "#ffffff", "cScaleLabel5": "#ffffff", "cScaleLabel6": "#ffffff", "cScale8": "#2450e6", "cScaleLabel7": "#ffffff", "cScaleLabel8": "#ffffff"}}}%%
timeline
  accTitle: Milestones from git history
  accDescr: 2025-11-22 first commit 75601bf with routes for work, labs and blog. 2025-12-12 svelte.config.ts, then 185 commits from Dec 12 to 16. 2026-10-08 design tokens, the command palette, HUD, colophon and Playwright suite. 2026-12-16 CI workflow. 2026-12-18 the engine folder, Vitest, five ADRs and engines.md.
  title Milestones, from git log --diff-filter=A
  2025-11-22 : First commit · 75601bf
             : routes for work, labs, blog
             : planning docs
  2025-12-12 : svelte.config.ts
             : Dec 12–16 · 185 commits
  2026-10-08 : design tokens
             : layout/ palette · HUD · colophon
             : Playwright suite
  2026-12-16 : CI workflow
  2026-12-18 : src/lib/engine · Vitest
             : five ADRs · engines.md
```

Commits per month, from `git log --date=format:%Y-%m` at `ac42e1f` (2026-12-21):

```mermaid
---
config:
  xyChart:
    width: 760
    height: 360
  themeVariables:
    xyChart:
      plotColorPalette: "#2450e6"
---
xychart-beta
  accTitle: Commits per month, Nov 2025 to Dec 2026
  accDescr: 28 in November 2025 and 205 in December 2025, none from January to June 2026, 17 in July, none in August or September, 19 in October, none in November and 16 in December 2026; 285 in all at ac42e1f.
  title "Commits per month, Nov 2025 – Dec 2026"
  x-axis ["Nov ’25", "Dec ’25", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec ’26"]
  y-axis "commits" 0 --> 220
  bar [28, 205, 0, 0, 0, 0, 0, 0, 17, 0, 0, 19, 0, 16]
```

<details>
<summary>Static image of this chart (<code>xychart-beta</code> is a beta Mermaid type)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/diagrams/commits-dark.svg">
  <img src="docs/media/diagrams/commits-light.svg" width="100%" alt="Bar chart of commits per month: 28 in November 2025, 205 in December 2025, none from January to June 2026, 17 in July, 19 in October and 16 in December 2026.">
</picture>

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 19 · Roadmap

_Only what is not built yet, from the targets in the historical planning documents and the placeholders still in the code._

- [ ] **A deployment.** Choose an adapter and host, and point `url.origin` at the
      real domain. `mk1.studio` doesn't answer today.
- [ ] **Real lab links.** Each lab's "Live demo" and "Source code" still point
      to placeholders (`mk1.dev/experiments/*`, a `your-handle` GitHub URL) in
      [`src/content/experiments`](src/content/experiments).
- [ ] **Measured Lighthouse scores.** [`docs/audit.md`](docs/audit.md) targets
      ≥ 95 in every category. The suite enforces LCP and CLS, but no Lighthouse
      run is recorded.
- [ ] **Visual regression.** Screenshot diffs in Playwright
      ([`docs/overhaul-roadmap.md`](docs/overhaul-roadmap.md)).
- [ ] **Internationalisation.** EN and KO at minimum
      ([`docs/audit.md`](docs/audit.md)). The site is English only.
- [ ] **A mail service behind the contact form.** Today the server validates
      the brief and returns a composed `mailto:`.
- [ ] **Privacy-friendly analytics** ([`docs/audit.md`](docs/audit.md)).
- [ ] **Component documentation** in Storybook or Histoire
      ([`docs/overhaul-roadmap.md`](docs/overhaul-roadmap.md)).

<div align="right"><a href="#top">↑ Back to top</a></div>

## 20 · FAQ and troubleshooting

_Short answers to the questions the code raises most often._

<details>
<summary><b><code>npm run dev</code> fails while loading <code>svelte.config.ts</code></b></summary>

<br>

Node is too old: see the [Node requirement](#04--quick-start) above the Quick
start commands.

</details>

<details>
<summary><b><code>npm run test:e2e</code> says the browser executable doesn't exist</b></summary>

<br>

Install it once: `npx playwright install chromium`. On Linux, add
`--with-deps` to install the system libraries too.

</details>

<details>
<summary><b>A GPU lab shows a message instead of a picture</b></summary>

<br>

The browser lacks WebGL2, or, for Holo Cascade and Flicker Field, a float
colour buffer, and the lab names the missing one ([8.2](#82--gl-toolkit)). Try a current Chrome, Edge, Firefox or
Safari with hardware acceleration on.

</details>

<details>
<summary><b>Sonic Orbit is silent</b></summary>

<br>

Browsers start audio only after a user gesture. Press **Play generative
score**.

</details>

<details>
<summary><b>Why aren't <code>/blog</code> and <code>/contact</code> prerendered?</b></summary>

<br>

`/contact` has a server form action, so it validates with JavaScript disabled.
`/blog` reads a query string for search and filtering. Every other page is
prerendered.

</details>

<div align="right"><a href="#top">↑ Back to top</a></div>

## 21 · Glossary

_The terms this page uses, in one line each._

| Term                  | Meaning here                                                                 |
| --------------------- | ---------------------------------------------------------------------------- |
| Advection             | Moving a quantity along the velocity field                                   |
| Anti-entropy          | Replicas periodically resend full state to repair whatever the network lost  |
| CRDT                  | Conflict-free replicated data type: replicas that merge without coordination |
| Euclidean rhythm      | _k_ onsets spread as evenly as possible over _n_ steps                       |
| FM synthesis          | One oscillator modulating another's frequency                                |
| HLC                   | Hybrid logical clock: wall time plus a counter, ordered causally             |
| Hilbert curve         | A path through a grid that keeps nearby cells close in order                 |
| Instancing            | Drawing many copies of one shape in a single GPU call                        |
| Jacobi iteration      | Repeatedly averaging neighbours to solve the pressure equation               |
| Kahn's algorithm      | Topological sort by repeatedly taking nodes with no remaining inputs         |
| LWW-Map               | Last-writer-wins map: for each key, the entry with the greatest stamp wins   |
| OffscreenCanvas       | A canvas whose drawing context can live in a worker                          |
| OKLab                 | A perceptual colour space, used here for mixing and hue rotation             |
| Ping-pong             | Two textures that swap read and write roles each step                        |
| Pratt parser          | Operator-precedence parsing driven by binding powers                         |
| Prerender             | Rendering a page to HTML at build time                                       |
| Semi-Lagrangian       | Advection by tracing backwards along the flow and sampling                   |
| Tarjan's SCC          | Finding strongly connected components (cycles) in one depth-first pass       |
| Vorticity confinement | A force that restores small swirls lost to numerical diffusion               |

<div align="right"><a href="#top">↑ Back to top</a></div>

## 22 · The Mk series

_MK.01 is the first of three projects, each built to show one kind of engineering end to end._

<table>
<tr>
<td valign="top" width="33%">

**Mk.01**<br>
[SvelteKit WebStudio](https://github.com/667700996/Mk.01-SvelteKit-WebStudio)

<sub>"A design engineering portfolio whose every lab runs on an engine written from scratch."</sub>

◆ **you are here**

</td>
<td valign="top" width="33%">

**Mk.02**<br>
[React WebStudio](https://github.com/667700996/Mk.02-React-WebStudio)

<sub>"A design-engineering portfolio built with Next.js 15 and React 19, whose hero is a 65,536-particle GPU simulation and whose every claim links to the code that makes it true."</sub>

</td>
<td valign="top" width="33%">

**Mk.03**<br>
[Rust SystemMonitor](https://github.com/667700996/Mk.03-Rust-SystemMonitor)

<sub>"A real-time system observatory for the terminal, with a memory."</sub>

</td>
</tr>
</table>

<div align="right"><a href="#top">↑ Back to top</a></div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/divider-dark.svg">
  <img src="docs/media/divider-light.svg" width="100%" alt="">
</picture>

<h2 id="license-and-credits">License and credits</h2>

Released under the [MIT License](LICENSE), © 2025 Hwan.

- **Fonts.** [Inter](https://rsms.me/inter/) and
  [IBM Plex Mono](https://www.ibm.com/plex/), under the SIL Open Font License
  and self-hosted through Fontsource. The README art outlines their glyphs.
- **Tooling.** SvelteKit, Svelte, Vite, mdsvex, TypeScript, Vitest, Playwright,
  axe-core, ESLint and Prettier.
- **Research.** Each engine stands on published work, cited below and in
  [`docs/engines.md`](docs/engines.md).
- **README art.** Generated by [`docs/media/tools/svgs.py`](docs/media/tools/svgs.py).
  Screenshots and the recording come from the production build.

[^hilbert]: D. Hilbert, "Über die stetige Abbildung einer Linie auf ein Flächenstück," _Mathematische Annalen_ 38, 1891.

[^kahn]: A. B. Kahn, "Topological sorting of large networks," _Communications of the ACM_ 5(11), 1962.

[^tarjan]: R. Tarjan, "Depth-first search and linear graph algorithms," _SIAM Journal on Computing_ 1(2), 1972.

[^pratt]: V. R. Pratt, "Top Down Operator Precedence," _POPL_, 1973. Cited in [`parser.ts`](src/lib/engine/calc/parser.ts).

[^grayscott]: P. Gray and S. K. Scott, "Autocatalytic reactions in the isothermal, continuous stirred tank reactor," _Chemical Engineering Science_ 38(1), 1983.

[^pearson]: J. E. Pearson, "Complex Patterns in a Simple System," _Science_ 261, 1993. The presets are "points in Pearson's (F, k) map" ([`reaction/scene.ts`](src/lib/engine/reaction/scene.ts)).

[^stam]: J. Stam, "Stable Fluids," _SIGGRAPH_, 1999. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^fedkiw]: R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," _SIGGRAPH_, 2001. Cited in [`fluid/scene.ts`](src/lib/engine/fluid/scene.ts).

[^bjorklund]: E. Bjorklund, "The Theory of Rep-Rate Pattern Generation in the SNS Timing System," SNS ASD Tech Note, 2003. Named in [`docs/engines.md`](docs/engines.md).

[^toussaint]: G. Toussaint, "The Euclidean Algorithm Generates Traditional Musical Rhythms," _BRIDGES_, 2005. Cited in [`theory.ts`](src/lib/engine/audio/theory.ts).

[^shapiro]: M. Shapiro, N. Preguiça, C. Baquero and M. Zawirski, "Conflict-free Replicated Data Types," _SSS_, 2011.

[^wilson]: C. Wilson, "A Tale of Two Clocks: Scheduling Web Audio with Precision," HTML5 Rocks, 2013. Named in [`docs/engines.md`](docs/engines.md).

[^chowning]: J. Chowning, "The Synthesis of Complex Audio Spectra by Means of Frequency Modulation," _Journal of the Audio Engineering Society_ 21(7), 1973.

[^ottosson]: B. Ottosson, "A perceptual color space for image processing," 2020. Cited in [`color.ts`](src/lib/engine/color.ts).

[^kulkarni]: S. Kulkarni, M. Demirbas, D. Madappa, B. Avva and M. Leone, "Logical Physical Clocks," _OPODIS_, 2014. Cited in [`hlc.ts`](src/lib/engine/crdt/hlc.ts).

<br>

<div align="center">

<sub>MK.01 · Mk series № 1 of 3 · MIT</sub>

<a href="#top">↑ Back to top</a>

</div>
