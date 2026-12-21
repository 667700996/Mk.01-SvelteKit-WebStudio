<div align="center">

<a href="#-the-labs">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.svg">
    <img src="docs/media/hero-light.svg" width="100%" alt="MK.01: Digital matter, engineered. A 12-column grid, four Euclidean rhythm rings and orbiting particle shells.">
  </picture>
</a>

<br>

**A design engineering portfolio in which every interactive piece runs on an engine written for it.**<br>
<sub>Fluid dynamics in fragment shaders · a synthesiser on the audio clock · type on a worker thread · a CRDT on a network you can break · a language that recomputes prose</sub>

<br>

[![CI](https://github.com/299-792-458/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml/badge.svg)](https://github.com/299-792-458/Mk.01-SvelteKit-WebStudio/actions/workflows/ci.yml)
![SvelteKit 2](https://img.shields.io/badge/SvelteKit-2-FF3E00?logo=svelte&logoColor=white)
![Svelte 5 runes](https://img.shields.io/badge/Svelte_5-runes-FF3E00?logo=svelte&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![WebGL2](https://img.shields.io/badge/WebGL2-GLSL_ES_3.0-990000?logo=webgl&logoColor=white)
![Runtime dependencies](https://img.shields.io/badge/runtime_dependencies-0-2450e6)
<br>
![Unit tests](https://img.shields.io/badge/unit_tests-96-15803d?logo=vitest&logoColor=white)
![Browser tests](<https://img.shields.io/badge/browser_tests-228_(desktop_%2B_mobile)-15803d?logo=playwright&logoColor=white>)
![Accessibility](https://img.shields.io/badge/axe-WCAG_2.2_AA-7b96ff)
![License](https://img.shields.io/badge/license-MIT-0b0b0c)

<br>

[**The labs**](#-the-labs) ·
[**Architecture**](#-architecture) ·
[**Engines**](#-the-engines) ·
[**Performance**](#-performance-as-a-feature) ·
[**Quality**](#-proof-not-promises) ·
[**Lineage**](#-standing-on-shoulders) ·
[**Run it**](#-run-it)

</div>

<br>

> [!NOTE]
> Nothing on the client comes from npm at runtime. The WebGL2 toolkit, both GPU
> solvers, the synthesiser, the worker renderer, the CRDT and the formula
> language are all in [`src/lib/engine`](src/lib/engine), with unit tests beside
> them. The [colophon](src/routes/colophon/+page.server.ts) counts their lines,
> shader stages and specs **from source at build time**, so the claims on the
> site can't drift from the code.

<table>
<tr>
<td align="center" width="16%"><h3>3,295</h3><sub>lines of engine code<br>(blank lines and tests excluded)</sub></td>
<td align="center" width="16%"><h3>15</h3><sub>GLSL shader stages,<br>hand-written</sub></td>
<td align="center" width="16%"><h3>16,384</h3><sub>GPU-instanced particles<br>in one draw call</sub></td>
<td align="center" width="16%"><h3>0</h3><sub>runtime npm<br>dependencies</sub></td>
<td align="center" width="16%"><h3>70 KB</h3><sub>home page JavaScript,<br>gzip</sub></td>
<td align="center" width="16%"><h3>324</h3><sub>automated tests:<br>96 unit + 228 browser</sub></td>
</tr>
</table>

<br>

## ◐ The labs

Six instruments. Each is its own code-split chunk, runs through one shared
canvas lifecycle, follows the theme live, and has a still equivalent under
`prefers-reduced-motion`. Every screenshot below was taken from the production
build in a real browser, in your current colour scheme.

<table>
<tr>
<td width="50%" valign="top">
<a href="src/lib/engine/fluid/scene.ts">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/holo-cascade-dark.webp">
  <img src="docs/media/holo-cascade-light.webp" alt="Holo Cascade: dye swirling through an incompressible fluid with vorticity confinement">
</picture>
</a>

**01 · Holo Cascade** &nbsp;<sub>`WebGL2` `GLSL ES 3.0` `half-float targets`</sub><br>
Stam's _Stable Fluids_ with vorticity confinement, solved in nine fragment
programs every frame. It uses a 128-cell velocity grid and a 720-cell dye grid,
and drops its own resolution when frames run slow.

</td>
<td width="50%" valign="top">
<a href="src/lib/engine/reaction/scene.ts">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/flicker-field-dark.webp">
  <img src="docs/media/flicker-field-light.webp" alt="Flicker Field: Gray–Scott reaction–diffusion cells dividing from the MK.01 wordmark">
</picture>
</a>

**02 · Flicker Field** &nbsp;<sub>`RG32F ping-pong` `9-point Laplacian`</sub><br>
Gray–Scott reaction–diffusion seeded from the wordmark. You can drag across
Pearson's (F, k) map to move between mitosis, coral, labyrinths and solitons.

</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="src/lib/engine/audio">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonic-orbit-dark.webp">
  <img src="docs/media/sonic-orbit-light.webp" alt="Sonic Orbit: a cloud of particles on tilted orbital shells lit by the live audio spectrum">
</picture>
</a>

**03 · Sonic Orbit** &nbsp;<sub>`Web Audio` `instancing` `Euclidean rhythms`</sub><br>
A generative synthesiser (FM bells, filtered bass, a procedural reverb) whose
FFT steers 16,384 instanced particles. You can edit the score live.

</td>
<td width="50%" valign="top">
<a href="src/lib/engine/glyph">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/glyph-suite-dark.webp">
  <img src="docs/media/glyph-suite-light.webp" alt="Glyph Suite: the word Mk.01 drawn by nine thousand particles">
</picture>
</a>

**04 · Glyph Suite** &nbsp;<sub>`OffscreenCanvas` `Web Worker` `Hilbert curve`</sub><br>
Nine thousand particles are simulated and drawn off the main thread. When you
change the word, the particles are paired along a Hilbert curve, so one word
melts into the next.

</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="src/lib/engine/crdt">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/sense-grid-dark.webp">
  <img src="docs/media/sense-grid-light.webp" alt="Sense Grid: two replicas of a pixel grid that have converged to the same digest">
</picture>
</a>

**05 · Sense Grid** &nbsp;<sub>`LWW-Map CRDT` `HLC` `BroadcastChannel`</sub><br>
Two replicas are joined by a network you can break, with latency, loss,
duplication and partitions. Once you heal it, the replicas converge to the same
digest. It also syncs across your open tabs.

</td>
<td width="50%" valign="top">
<a href="src/lib/engine/calc">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/quantum-docs-dark.webp">
  <img src="docs/media/quantum-docs-light.webp" alt="Quantum Docs: prose with draggable numbers beside its formula cells and dependency graph">
</picture>
</a>

**06 · Quantum Docs** &nbsp;<sub>`Pratt parser` `Kahn` `Tarjan SCC`</sub><br>
In this living document every number is a formula. When you drag one, exactly
the cells downstream of it recompute, in topological order. If you write a
cycle, it is named and reported.

</td>
</tr>
</table>

<br>

### The labs side by side

| Lab               | Runs on                                    | Core technique                                            | State it keeps                                  | Proven by                                       |
| ----------------- | ------------------------------------------ | --------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| **Holo Cascade**  | GPU · 9 fragment programs                  | Stable Fluids, vorticity confinement, warm-started Jacobi | half-float velocity, pressure and dye ping-pong | frames differ after a stir                      |
| **Flicker Field** | GPU · 3 fragment programs                  | Gray–Scott, 9-point Laplacian                             | RG32F (RG16F fallback) on a torus               | frames differ after a stir                      |
| **Sonic Orbit**   | audio clock + GPU · 2 programs             | look-ahead scheduling, 2-op FM, Euclidean rhythms         | 4 floats per particle, 256-byte spectrum        | Euclid evenness · steps follow the audio clock  |
| **Glyph Suite**   | Web Worker · OffscreenCanvas               | Hilbert-rank pairing, curl-noise turbulence               | 9,000 particles in `Float32Array`s              | Hilbert adjacency · a worker thread is reported |
| **Sense Grid**    | main thread · Canvas 2D · BroadcastChannel | HLC + state-based LWW-Map, anti-entropy                   | 20 × 14 cells × 2 replicas                      | convergence over shuffles · partition → heal    |
| **Quantum Docs**  | DOM, no canvas                             | Pratt parsing, Kahn order, Tarjan SCC                     | 13 formula cells                                | precedence by printing · cycle → error → healed |

<br>

## ◑ Architecture

### The system at a glance

```mermaid
mindmap
  root((**MK.01**))
    Pages
      SvelteKit 2 · prerendered
      Svelte 5 runes
      View Transitions
      Scroll-driven reveals
      ⌘K command palette
    Engines
      GL toolkit
        Passes · targets · ping-pong
        Annotated shader logs
      Fluid
        Stable Fluids
        Vorticity confinement
      Reaction
        Gray–Scott
        Pearson map
      Audio
        Look-ahead scheduler
        FM synthesis
        Euclidean rhythms
      Glyph
        OffscreenCanvas worker
        Hilbert pairing
      CRDT
        Hybrid logical clock
        LWW-Map lattice
      Calc
        Pratt parser
        Kahn + Tarjan
    Craft
      Design tokens
      OKLab colour
      Reduced motion everywhere
      WCAG 2.2 AA
    Proof
      Vitest properties
      Playwright × 2 devices
      axe in both themes
      LCP · CLS budgets
```

### Layers

Each layer depends only on the layer beneath it. Engines know nothing about
Svelte. Components know nothing about WebGL beyond the scene interface they
receive.

```mermaid
block-beta
  columns 6
  routes["Routes · SvelteKit pages, feeds, search.json"]:6
  space:6
  inst["Instrument · Range · Toggle · Segmented"]:3 reg["registry.ts · one import() per lab"]:3
  space:6
  fluid["fluid"] reaction["reaction"] audio["audio"] glyph["glyph"] crdt["crdt"] calc["calc"]
  space:6
  gl["gl/ · programs, targets, passes"]:2 surface["surface.ts · canvas lifecycle"]:2 color["color · random"]:2
  space:6
  platform["WebGL2 · Web Audio · Workers · OffscreenCanvas · BroadcastChannel · Observers"]:6

  classDef top fill:#0b0b0c,stroke:#52525b,color:#f3f3f4
  classDef ui fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef eng fill:#0e7490,stroke:#4fd1e0,color:#ffffff
  classDef core fill:#6d28d9,stroke:#c58cff,color:#ffffff
  classDef base fill:#3f3f46,stroke:#a1a1aa,color:#ffffff
  class routes top
  class inst,reg ui
  class fluid,reaction,audio,glyph,crdt,calc eng
  class gl,surface,color core
  class platform base
```

### How the pieces connect

```mermaid
flowchart TB
  subgraph Content["📚 Content · build time"]
    direction TB
    posts["src/posts/*.md"]
    mdx["src/content/articles/*.mdx"]
    projects["src/content/projects/*.json"]
    labsjson["src/content/experiments/*.json"]
  end

  subgraph Kit["⚙️ SvelteKit"]
    direction TB
    modules["$modules · display order"]
    pages["+page.svelte routes"]
    feeds["rss.xml · sitemap.xml"]
    search["search.json · static index"]
    colophon["colophon · import.meta.glob ?raw"]
  end

  subgraph Client["🖥️ In the browser"]
    direction TB
    palette["⌘K palette · 4-tier fuzzy match"]
    registry["labs/registry.ts"]
    chunk["lab chunk · import()"]
    engine["src/lib/engine/*"]
    surface["createSurface"]
  end

  posts & mdx --> pages & feeds & search
  projects & labsjson --> modules --> pages & search
  engine -. "source counted" .-> colophon
  search --> palette
  pages --> registry --> chunk --> engine --> surface

  classDef c fill:#18181b,stroke:#52525b,color:#f3f3f4
  classDef k fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef b fill:#0e7490,stroke:#4fd1e0,color:#ffffff
  class posts,mdx,projects,labsjson c
  class modules,pages,feeds,search,colophon k
  class palette,registry,chunk,engine,surface b
  style Content fill:none,stroke:#71717a,stroke-dasharray:4 4
  style Kit fill:none,stroke:#71717a,stroke-dasharray:4 4
  style Client fill:none,stroke:#71717a,stroke-dasharray:4 4
```

### A lab, from click to first frame

The lab page knows only a slug. The engine arrives as its own chunk behind a
placeholder of identical geometry, so the layout never shifts. A failed load
shows a recoverable error instead of a blank stage.

```mermaid
sequenceDiagram
  autonumber
  actor V as Visitor
  participant R as SvelteKit router
  participant P as labs/[slug] page
  participant G as registry.ts
  participant C as Lab chunk
  participant S as createSurface
  participant GPU as WebGL2 / Web Audio

  V->>R: navigate to /labs/holo-cascade
  R->>P: render (prerendered HTML is already on screen)
  P->>G: experiments["holo-cascade"]()
  Note over P: an await block keeps a placeholder<br/>with the same aspect ratio
  G-)C: import() a ~13 KB gzip chunk
  C-->>P: <HoloCascade />
  P->>C: mount
  C->>GPU: createGL(): probe float targets
  alt capability missing
    GPU--xC: GLUnsupportedError
    C-->>V: an explanation instead of a blank stage
  else supported
    C->>S: createSurface(canvas, scene)
    S->>S: ResizeObserver · IntersectionObserver · theme · motion
    loop every frame while visible
      S->>C: frame({ dt, elapsed, reduced })
      C->>GPU: splat → curl → … → display
    end
  end
```

<br>

## ◒ The engines

<sub>Full engineering notes with citations: [docs/engines.md](docs/engines.md) · decisions: [docs/adr](docs/adr)</sub>

### Surface: one lifecycle for every canvas

Every live canvas on the site, from the home page's signal field to the six
labs, goes through [`createSurface`](src/lib/engine/surface.ts). It owns
sizing, scheduling, sleeping, theme and motion preferences, measurement and
teardown. A scene only draws. Animated time freezes under reduced motion, so a
scene that animates from `elapsed` honours the preference without branching.

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Asleep: createSurface()
  Asleep --> Running: wake() · resize · theme · pointer
  state Running {
    direction LR
    Scheduled --> Drawing: requestAnimationFrame
    Drawing --> Scheduled: frame() → true
  }
  Running --> Asleep: frame() → false (settled)
  Running --> Paused: off-screen · tab hidden
  Paused --> Running: visible again
  Running --> [*]: destroy() releases every observer
  note right of Paused
    dt clamped to 1/20 s
    elapsed frozen under reduced motion
    fps sampled twice a second
  end note
```

### GL: a toolkit small enough to read in one sitting

```mermaid
classDiagram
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
    +uniforms: Map~name, location~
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
    +run(target | null, uniforms)
  }
  class GLUnsupportedError {
    <<Error>>
  }
  GLContext ..> GLUnsupportedError : throws when a probe fails
  GLContext --> Program : createProgram + annotateShaderLog
  Pass --> Program : FULLSCREEN_VERTEX + fragment
  Swap *-- "2" Target : ping-pong
  Pass ..> Target : binds samplers to texture units
```

- **No vertex buffers.** A single oversized triangle gets its corners from
  `gl_VertexID`, so there is no diagonal seam and no buffer to bind.
- **Shader errors explain themselves.** A compile error quotes the offending
  GLSL line with a gutter and a caret.
- **Framebuffers are checked.** An incomplete target raises a typed error, so
  the lab says why it can't run and never shows a black rectangle.

### Fluid: Holo Cascade

Jos Stam's _Stable Fluids_ (1999) solves the incompressible Navier–Stokes
equations, with vorticity confinement (Fedkiw, Stam & Jensen, 2001) putting
back the small eddies that numerical diffusion removes:

$$
\frac{\partial \mathbf{u}}{\partial t} = -(\mathbf{u}\cdot\nabla)\mathbf{u} - \nabla p + \varepsilon\,(\mathbf{N}\times\boldsymbol{\omega}) + \mathbf{f},
\qquad \nabla\cdot\mathbf{u} = 0,
\qquad \mathbf{N} = \frac{\nabla|\boldsymbol{\omega}|}{\lVert\nabla|\boldsymbol{\omega}|\rVert}
$$

```mermaid
flowchart TB
  ptr(["🖱️ pointer · or a Lissajous emitter after 2.5 s idle"])
  subgraph F["① Forces · velocity grid ~128 cells"]
    direction LR
    splat["Splat<br/>Gaussian impulse"] --> curl["Curl<br/>ω = ∂v/∂x − ∂u/∂y"] --> vort["Vorticity<br/>ε (N × ω)"]
  end
  subgraph P["② Projection · make it incompressible"]
    direction LR
    div["Divergence<br/>∇·u"] --> damp["Warm start<br/>p ← 0.8 p"] --> jac{{"Jacobi × n<br/>∇²p = ∇·u"}} --> proj["Project<br/>u ← u − ∇p"]
    jac -. "n = 24" .-> jac
  end
  subgraph A["③ Advection · semi-Lagrangian, unconditionally stable"]
    direction LR
    adv["Advect velocity"] --> advd["Advect dye<br/>dye grid up to 720 cells"]
  end
  subgraph O["④ Display"]
    direction LR
    disp["Shade<br/>OKLab ramp from live tokens"] --> screen[("canvas")]
  end
  ptr --> F --> P --> A --> O

  classDef pass fill:#0e7490,stroke:#4fd1e0,color:#ffffff
  classDef hot fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef io fill:#18181b,stroke:#52525b,color:#f3f3f4
  class splat,curl,vort,div,damp,proj,adv,advd pass
  class jac,disp hot
  class ptr,screen io
  style F fill:none,stroke:#71717a,stroke-dasharray:4 4
  style P fill:none,stroke:#71717a,stroke-dasharray:4 4
  style A fill:none,stroke:#71717a,stroke-dasharray:4 4
  style O fill:none,stroke:#71717a,stroke-dasharray:4 4
```

Pressure is warm-started from last frame's solution, so 24 iterations do the
work of many more. The dye travels at up to 720 cells while velocity is solved
on 128, so the picture stays sharp and the solver stays cheap. When the tab
can't keep up, the scene lowers its own resolution and doesn't raise it again:

```mermaid
stateDiagram-v2
  Q0: 1.00 × dye · 128 velocity
  Q1: 0.70 × dye · 107 velocity
  Q2: 0.50 × dye · 91 velocity
  Q3: 0.35 × dye · 76 velocity
  [*] --> Q0
  Q0 --> Q1: two fps samples < 40
  Q1 --> Q2: two fps samples < 40
  Q2 --> Q3: two fps samples < 40
  note right of Q3
    One way only: re-allocating
    discards the flow, so the
    scene never oscillates.
  end note
```

### Reaction: Flicker Field

Gray–Scott on a torus, integrated with explicit Euler in float ping-pong
textures. The 9-point Laplacian (orthogonal 0.2, diagonal 0.05, centre −1) is
isotropic to second order, so patterns don't align to the grid.

$$
\frac{\partial u}{\partial t} = D_u\nabla^2 u - uv^2 + F(1-u),
\qquad
\frac{\partial v}{\partial t} = D_v\nabla^2 v + uv^2 - (F+k)\,v
$$

The six presets sit where Pearson (1993) charted them on the (F, k) plane.
Both axes are normalised to the ranges the lab's map draws (F ∈ [0.01, 0.10],
k ∈ [0.045, 0.070]):

```mermaid
---
config:
  themeVariables:
    quadrantPointFill: "#2450e6"
---
quadrantChart
  title Pearson's map, as the lab draws it
  x-axis Low kill rate k --> High kill rate k
  y-axis Low feed rate F --> High feed rate F
  Mitosis: [0.80, 0.30]
  Coral: [0.68, 0.49]
  Labyrinth: [0.48, 0.21]
  Solitons: [0.68, 0.22]
  Worms: [0.64, 0.76]
  Bubbles: [0.42, 0.98]
```

```mermaid
flowchart LR
  seed["Seed<br/>stroked MK.01 wordmark<br/>+ random nuclei"] --> s1
  subgraph sim["Simulation · RG32F (RG16F fallback)"]
    direction LR
    s1["Step<br/>9-point ∇² · Euler"] --> s2["swap read ⇄ write"] --> s1
  end
  brush(["🖌️ pointer brush"]) --> s1
  s1 --> shade["Display<br/>v as a height field<br/>central-difference normals"]
  shade --> ramp["OKLab ramp<br/>built from live tokens"]
  ramp --> out[("canvas")]

  classDef g fill:#6d28d9,stroke:#c58cff,color:#ffffff
  classDef io fill:#18181b,stroke:#52525b,color:#f3f3f4
  class s1,s2,shade,ramp g
  class seed,brush,out io
  style sim fill:none,stroke:#71717a,stroke-dasharray:4 4
```

> [!TIP]
> The state texture is 32-bit wherever the GPU can render it. The small
> per-step deltas of Gray–Scott survive in float32 but blur in float16. The lab
> reports which format your device granted.

### Audio: Sonic Orbit

Every sound is synthesised at runtime. Nothing is sampled, and the reverb's
impulse response is generated as exponentially decaying noise from a seeded PRNG.

```mermaid
flowchart LR
  subgraph Voices
    direction TB
    kick["Kick<br/>sine, pitch-swept"]
    hat["Hats<br/>noise → high-pass"]
    bass["Bass<br/>saw → enveloped low-pass"]
    bell["FM bell<br/>2-op · ratio 3.5"]
    pad["Pad<br/>detuned triangles ±7¢"]
  end
  bus(("bus<br/>0.8"))
  send(("send<br/>0.45"))
  rev["Convolver<br/>procedural IR · 3.2 s"]
  comp["Compressor<br/>−18 dB · 4:1"]
  master["Master gain"]
  fft["Analyser<br/>FFT 512"]
  out[("🔊 destination")]
  gpu[["16,384 particles<br/>256-byte spectrum / frame"]]

  kick & hat & bass --> bus
  bell & pad --> bus
  bell & pad --> send
  send --> rev --> comp
  bus --> comp --> master --> fft --> out
  fft -. getByteFrequencyData .-> gpu

  classDef v fill:#c2410c,stroke:#f08a4b,color:#ffffff
  classDef fx fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef io fill:#18181b,stroke:#52525b,color:#f3f3f4
  class kick,hat,bass,bell,pad v
  class rev,comp,master,fft fx
  class out,gpu,bus,send io
  style Voices fill:none,stroke:#71717a,stroke-dasharray:4 4
```

**Two clocks.** JavaScript timers drift and stall, but the audio clock doesn't.
Following Chris Wilson's _A Tale of Two Clocks_, a 25 ms interval schedules every
step that falls inside the next 120 ms, at sample-accurate times. The UI hears
about a step only once `currentTime` has reached it, so what you see matches
what you hear.

```mermaid
sequenceDiagram
  participant T as setInterval · every 25 ms
  participant E as GenerativeEngine
  participant A as AudioContext clock
  participant Q as step queue
  participant F as requestAnimationFrame

  loop each tick
    T->>E: tick()
    E->>A: read currentTime
    loop while nextTime < currentTime + 120 ms
      E->>A: kick / hat / bass / bell at exactly nextTime
      E->>Q: push { time: nextTime, step }
      E->>E: nextTime += 60 / bpm / 4 (± swing)
    end
  end
  loop each frame
    F->>Q: drain every event with time ≤ currentTime
    Q-->>F: onStep(): light the sequencer cell
  end
  Note over T,A: The main thread can stall for 100 ms<br/>and the groove still holds.
```

The look-ahead windows overlap, so a late tick never leaves a gap. Here are
the first ticks at 112 BPM, where one sixteenth note lasts 134 ms:

```mermaid
gantt
  title Look-ahead scheduling at 112 BPM
  dateFormat x
  axisFormat %L ms
  section Timer ticks (window = 120 ms)
    tick @ 0     :t0, 0, 120ms
    tick @ 25    :t1, 25, 120ms
    tick @ 50    :t2, 50, 120ms
    tick @ 75    :t3, 75, 120ms
    tick @ 100   :t4, 100, 120ms
    tick @ 125   :t5, 125, 120ms
    tick @ 150   :t6, 150, 120ms
  section Steps on the audio clock
    step 1 (scheduled by tick @ 0)   :milestone, 0, 0ms
    step 2 (scheduled by tick @ 25)  :milestone, 134, 0ms
    step 3 (scheduled by tick @ 150) :milestone, 268, 0ms
```

**Rhythm as arithmetic.** Each voice's pattern is a Euclidean rhythm computed
in closed form, _onset(i) ⇔ ((i + r)·k mod n) < k_. That spreads _k_ hits as
evenly as possible over _n_ steps, gives the same necklaces as Bjorklund's
algorithm, and is verified for every _k ≤ n ≤ 32_.

<table>
<tr><th align="left">Pattern</th><th align="left">Steps</th><th align="left">Heard as</th></tr>
<tr><td><code>E(4,16)</code></td><td><code>x . . . x . . . x . . . x . . .</code></td><td>four on the floor</td></tr>
<tr><td><code>E(3,8)</code></td><td><code>x . . x . . x . </code></td><td>tresillo</td></tr>
<tr><td><code>E(5,16)</code></td><td><code>x . . . x . . x . . x . . x . .</code></td><td>bossa-nova family</td></tr>
<tr><td><code>E(7,16)</code></td><td><code>x . . x . x . x . . x . x . x .</code></td><td>samba-like hats</td></tr>
</table>

**Orbits.** Each particle stores only four random numbers (shell, phase, band
and jitter). Its position is a closed-form function of time and the spectrum.
The instance count adapts to the device. Because the seeds are i.i.d., the
first _n_ instances are always a uniform subsample:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> n4096: slow start
  n4096: 4,096 particles
  n1024: 1,024 (floor)
  n2048: 2,048
  n8192: 8,192
  n16384: 16,384 (full)
  n4096 --> n8192: 2 samples ≥ 58 fps
  n8192 --> n16384: 2 samples ≥ 58 fps
  n16384 --> n8192: a sample < 45 fps
  n8192 --> n4096: a sample < 45 fps
  n4096 --> n2048: a sample < 45 fps
  n2048 --> n1024: a sample < 45 fps
  n1024 --> n2048: 2 samples ≥ 58 fps
  n2048 --> n4096: 2 samples ≥ 58 fps
```

### Glyph: Glyph Suite

The page rasterises the word with the loaded web fonts, then hands both the
points and the canvas to a module worker. Simulation and drawing happen there,
and the lab counts main-thread long tasks while it runs to prove it.

```mermaid
sequenceDiagram
  autonumber
  participant M as Main thread · host.ts
  participant W as glyph.worker.ts
  participant O as OffscreenCanvas

  M->>M: sampleText(): one jittered sample per cell inside the glyphs
  M->>W: init { canvas, count: 9000, width, height, dpr } (transferred)
  W->>O: own the 2D context
  M->>W: targets { points: Float32Array }
  W->>W: hilbertOrder(old) ⟷ hilbertOrder(new), paired by rank
  loop every frame, in the worker
    W->>W: spring + curl(ψ) turbulence + pointer repulsion
    W->>O: two fillRect passes
  end
  W--)M: stats { fps, simMs, settled } · twice a second
  M->>W: pointer { x, y, active } · params · colors · running
  Note over M: Without transferControlToOffscreen,<br/>the same GlyphField runs on the main thread
```

```mermaid
flowchart LR
  a["Old word<br/>n points"] --> ha["Sort by Hilbert index<br/>O(n log n)"]
  b["New word<br/>n points"] --> hb["Sort by Hilbert index<br/>O(n log n)"]
  ha --> pair{{"Pair rank i ↔ rank i"}}
  hb --> pair
  pair --> morph["Neighbours stay neighbours:<br/>no particle crosses the canvas"]
  classDef h fill:#0e7490,stroke:#4fd1e0,color:#ffffff
  classDef io fill:#18181b,stroke:#52525b,color:#f3f3f4
  class ha,hb,pair h
  class a,b,morph io
```

Turbulence is the curl of an analytic stream function, so the flow is
divergence-free and swirls without bunching:

$$
\psi = \sin(a + t)\cos(b - 0.7t) + \tfrac{1}{2}\sin(c + 1.3t),
\qquad
\mathbf{v}_{\text{turb}} = \left(\frac{\partial \psi}{\partial y},\; -\frac{\partial \psi}{\partial x}\right)
$$

### CRDT: Sense Grid

A state-based **LWW-Map** stamped with **hybrid logical clocks**. Merge keeps
the greater stamp for each key, which is a join on a semilattice, so loss,
duplication and reordering cannot make replicas diverge permanently.

```mermaid
sequenceDiagram
  autonumber
  participant A as Replica A
  participant N as Lossy network
  participant B as Replica B

  A->>A: write(3,4) = blue @ (t₁,0,A)
  A-)N: delta {3,4}
  N--xB: lost (loss 10%)
  B->>B: write(3,4) = orange @ (t₂,0,B)
  Note right of B: concurrent, t₂ > t₁
  B-)N: delta {3,4}
  N-)A: delivered twice (duplication)
  A->>A: merge × 2 → orange (idempotent)
  rect rgba(240, 138, 75, 0.15)
    Note over A,B: Partition: nothing gets through
    A->>A: write(0,0) = white
    B->>B: write(9,9) = teal
  end
  Note over N: heal()
  loop anti-entropy · every 1.5 s
    A-)N: full state
    N-)B: full state
    B-)N: full state
    N-)A: full state
  end
  Note over A,B: digest(A) = digest(B): converged
```

The clock's string form sorts in the same order as the stamps themselves, so
replicas can compare stamps as plain strings:

```mermaid
packet-beta
  title HLC stamp encoding (one cell = one character)
  0-8: "wall · ms since epoch · base 36 · zero-padded to 9"
  9: ":"
  10-13: "counter · base 36 · 4"
  14: ":"
  15-23: "node id · tie-breaker"
```

```mermaid
classDiagram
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
    +write(key, value) SyncMessage
    +snapshot() SyncMessage
    +receive(message) string[]
    +onChange(keys, origin)
  }
  class Network~M~ {
    +conditions: latency · loss · dup · partitioned
    +broadcast(from, message)
    +tick(now)
    +heal()
  }
  Replica *-- Clock
  Replica *-- LWWMap
  Clock ..> Stamp : issues
  LWWMap o-- Stamp : one per key
  Network ..> Replica : delivers SyncMessage
```

### Calc: Quantum Docs

A tokenizer, a **Pratt parser** with source spans, and a reactive sheet. When a
cell changes, the cells downstream of it are recomputed once each, in
topological order (**Kahn**, 1962). Cycles are found with **Tarjan's SCC**
algorithm (1972) and reported with their path.

```mermaid
flowchart LR
  src["lcp = handshake<br/>+ download<br/>+ parse * 0.4"] --> parse["Tokenize → Pratt parse<br/>spans on every node<br/>^ and ?: right-assoc"]
  parse --> dag["Dependency graph<br/>+ reverse index"]
  dag --> scc{"Tarjan SCC"}
  scc -- "cycle" --> cyc["cycle error, with path<br/>readers get 'upstream'"]
  scc -- "acyclic" --> kahn["Kahn order<br/>affected subgraph only"]
  kahn --> eval["evaluate<br/>each cell once"]
  eval --> prose["prose updates<br/>outputs flash"]

  classDef p fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef e fill:#b91c1c,stroke:#f87171,color:#ffffff
  classDef io fill:#18181b,stroke:#52525b,color:#f3f3f4
  class parse,dag,scc,kahn,eval p
  class cyc e
  class src,prose io
```

Below is the document's actual sheet: 13 cells, five of which are inputs you
can drag in the prose.

```mermaid
flowchart LR
  scripts([scripts · 180 KB]):::input
  images([images · 420 KB]):::input
  fonts([fonts · 60 KB]):::input
  bandwidth([bandwidth · 9 Mbps]):::input
  rtt([rtt · 150 ms]):::input
  budget([budget · 2500]):::const

  weight["weight = scripts + images + fonts"]
  handshake["handshake = rtt × 3"]
  download["download = weight × 8 / bandwidth"]
  parse["parse = scripts × 1.2"]
  lcp["lcp = handshake + download + parse × 0.4"]
  verdict{{"verdict = lcp ≤ budget ? …"}}
  headroom{{"headroom = abs(budget − lcp)"}}

  scripts & images & fonts --> weight
  rtt --> handshake
  weight & bandwidth --> download
  scripts --> parse
  handshake & download & parse --> lcp
  lcp & budget --> verdict
  lcp & budget --> headroom

  classDef input fill:#2450e6,stroke:#7b96ff,color:#ffffff
  classDef const fill:#3f3f46,stroke:#a1a1aa,color:#ffffff
  classDef default fill:#18181b,stroke:#52525b,color:#f3f3f4
```

<details>
<summary><b>Every state a cell can be in</b></summary>

<br>

```mermaid
stateDiagram-v2
  [*] --> Parsing: set(name, source)
  Parsing --> Linked: AST + references
  Linked --> Evaluating: in Kahn order
  Evaluating --> Value: number or text
  Value --> Evaluating: an input changed
  Parsing --> Failed: FormulaError(span)
  Linked --> Failed: Tarjan SCC · missing name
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

<br>

## ◓ Performance as a feature

The home page loads **no engine code**. The browser suite enforces this: it
fails if any engine marker (`#version 300 es`, `new AudioContext`, …) reaches
the home page, if its JavaScript exceeds 200 KB uncompressed, or if LCP or CLS
leave their budgets.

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
  title "JavaScript a lab page loads beyond the home page (KB, gzip)"
  x-axis ["Holo Cascade", "Flicker Field", "Sonic Orbit", "Glyph Suite", "Sense Grid", "Quantum Docs"]
  y-axis "KB" 0 --> 20
  bar [12.9, 12.9, 16.7, 12.1, 11.9, 10.7]
```

<sub>Measured from the production build by recording every script each page requests. The
home page itself loads 70 KB gzip (166 KB raw) across 36 files. The glyph worker ships as a
separate module worker.</sub>

Engine code by module, in non-blank lines excluding tests, as the colophon
counts it:

```mermaid
---
config:
  themeVariables:
    pie1: "#2450e6"
    pie2: "#0e7490"
    pie3: "#c2410c"
    pie4: "#6d28d9"
    pie5: "#15803d"
    pie6: "#b91c1c"
    pie7: "#a16207"
    pie8: "#52525b"
    pieSectionTextColor: "#ffffff"
    pieStrokeColor: "#ffffff"
    pieOuterStrokeColor: "#71717a"
---
pie showData
  title Engine source lines by module · 3,295 total
  "audio" : 592
  "calc" : 588
  "glyph" : 556
  "fluid" : 464
  "gl" : 312
  "reaction" : 283
  "crdt" : 263
  "core · surface, color, random" : 237
```

```mermaid
---
config:
  sankey:
    linkColor: source
    nodeAlignment: left
---
sankey-beta
Engines,GPU simulation,1059
GPU simulation,fluid,464
GPU simulation,gl toolkit,312
GPU simulation,reaction,283
Engines,audio,592
Engines,calc,588
Engines,glyph,556
Engines,crdt,263
Engines,core,237
```

**Budgets the code keeps:**

| Technique                                 | Where                | What it saves                                     |
| ----------------------------------------- | -------------------- | ------------------------------------------------- |
| Sleep when off-screen, hidden or settled  | `surface.ts`         | Every idle canvas costs zero frames               |
| Coarse velocity grid, fine dye grid       | `fluid/scene.ts`     | Sharp pictures at a fraction of the solver cost   |
| Warm-started Jacobi                       | `fluid/scene.ts`     | Fewer iterations for the same divergence          |
| Dynamic resolution, one-way               | `fluid/scene.ts`     | Holds frame rate on weak GPUs without oscillating |
| Slow-start instancing                     | `audio/orbit.ts`     | A weak GPU never opens on its heaviest frame      |
| Bounded bursts under reduced motion       | `reaction/scene.ts`  | Patterns still develop, then hold still           |
| OffscreenCanvas worker                    | `glyph/`             | A main thread free of long tasks                  |
| One `import()` per lab                    | `labs/registry.ts`   | You download one engine, not six                  |
| Static `search.json`, fetched on first ⌘K | `routes/search.json` | Search costs nothing until you use it             |

<br>

## ◔ Proof, not promises

Pure mathematics is checked fast and exhaustively, beside the code. Pages are
checked the way a visitor meets them: against the production build, on Desktop
Chrome and an emulated Pixel 7, in both themes.

```mermaid
flowchart TB
  subgraph Static["① Static · every push · seconds"]
    direction LR
    check["svelte-check<br/>0 errors · 0 warnings"] ~~~ lint["ESLint + Prettier"] ~~~ build["prerender crawl<br/>a broken link fails the build"]
  end
  subgraph Unit["② Vitest · beside the source · 96 tests"]
    direction LR
    crdt["CRDT<br/>25 seeds × 8 shuffles<br/>with duplicates"] ~~~ calc["Calc<br/>precedence by printing<br/>cycles · healing"] ~~~ theory["Theory<br/>Euclid evenness<br/>every k ≤ n ≤ 32"] ~~~ hil["Hilbert<br/>adjacency<br/>on every cell"] ~~~ misc["colour · random<br/>gl logs · search"]
  end
  subgraph E2E["③ Playwright · production build · Desktop Chrome + Pixel 7 · 228 runs"]
    direction LR
    labs["labs<br/>stir → frames differ<br/>partition → heal → converge<br/>formula → cycle → back"] ~~~ a11y["a11y<br/>axe · WCAG 2.2 AA<br/>every route × 2 themes"] ~~~ perf["performance<br/>no engine on home<br/>JS < 200 KB<br/>LCP < 2.5 s · CLS < 0.1"] ~~~ rest["smoke · seo<br/>interactions<br/>contact"]
  end
  Static ~~~ Unit ~~~ E2E

  classDef s fill:#3f3f46,stroke:#a1a1aa,color:#ffffff
  classDef u fill:#15803d,stroke:#4ade80,color:#ffffff
  classDef e fill:#2450e6,stroke:#7b96ff,color:#ffffff
  class check,lint,build s
  class crdt,calc,theory,hil,misc u
  class labs,a11y,perf,rest e
  style Static fill:none,stroke:#71717a,stroke-dasharray:4 4
  style Unit fill:none,stroke:#71717a,stroke-dasharray:4 4
  style E2E fill:none,stroke:#71717a,stroke-dasharray:4 4
```

The properties are checked over seeded random inputs without a library. For
example, 25 seeds each replay 60 conflicting deltas in 8 shuffled orders with
random duplicates, and every replay must reach the same digest. Three replicas
on a network with 35% loss and a partition must converge after anti-entropy.

### CI

```mermaid
gitGraph
  commit id: "push / PR"
  branch ci
  checkout ci
  commit id: "npm ci"
  commit id: "svelte-check"
  commit id: "eslint + prettier"
  commit id: "vitest (seconds)" type: HIGHLIGHT
  commit id: "playwright install"
  commit id: "build + prerender crawl"
  commit id: "playwright e2e" type: HIGHLIGHT
  checkout main
  merge ci id: "green" tag: "✓"
```

Unit tests run **before** the browser is installed, so a broken invariant fails
in seconds rather than minutes.

### Decisions, traced to their tests

Every architecture decision record names a consequence, and that consequence
has a test.

```mermaid
requirementDiagram
  requirement no_deps {
    id: ADR_0001
    text: "The client ships no runtime npm dependencies"
    risk: medium
    verifymethod: inspection
  }
  requirement one_lifecycle {
    id: ADR_0002
    text: "Every live canvas goes through createSurface"
    risk: low
    verifymethod: inspection
  }
  performanceRequirement code_split {
    id: ADR_0003
    text: "The home page requests no lab chunk"
    risk: high
    verifymethod: test
  }
  functionalRequirement crdt {
    id: ADR_0004
    text: "Replicas converge under loss, duplication and reordering"
    risk: high
    verifymethod: test
  }
  requirement tests_beside {
    id: ADR_0005
    text: "Pure modules are proven by property tests"
    risk: medium
    verifymethod: test
  }
  element colophon {
    type: "build-time count"
    docref: "src/routes/colophon/+page.server.ts"
  }
  element perf_spec {
    type: "e2e test"
    docref: "tests/performance.test.ts"
  }
  element crdt_spec {
    type: "unit test"
    docref: "src/lib/engine/crdt/crdt.test.ts"
  }
  element labs_spec {
    type: "e2e test"
    docref: "tests/labs.test.ts"
  }
  colophon - satisfies -> no_deps
  labs_spec - verifies -> one_lifecycle
  perf_spec - verifies -> code_split
  crdt_spec - verifies -> crdt
  labs_spec - verifies -> crdt
  crdt_spec - verifies -> tests_beside
```

### Built for every visitor

```mermaid
journey
  title A keyboard-first visit
  section Arrive
    LCP paints at once: 5: Visitor
    Theme before paint: 5: Visitor
  section Explore
    ⌘K or / searches: 5: Visitor
    G shows the grid: 4: Visitor
    P shows Web Vitals: 4: Visitor
  section Play
    Native controls: 5: Visitor
    Arrows scrub numbers: 5: Visitor
    Still if asked: 5: Visitor
```

- **Screen readers.** Canvases are `aria-hidden`, each with a written
  description beside it. Sense Grid announces "Replicas converged." through a
  live region.
- **Native first.** Ranges, switches and radio groups are real inputs. The
  palette is a native `<dialog>` combobox.
- **Contrast.** Every text token passes WCAG AA on both backgrounds in both
  themes, and axe checks every route in each.

<br>

## ◕ Standing on shoulders

The published work each engine implements, in the order it appeared.

```mermaid
timeline
  title Algorithms
  1891 : Hilbert · a space-filling curve
       : → glyph pairing
  1962 : Kahn · topological sorting
       : → sheet recompute
  1972 : Tarjan · strongly connected components
       : → cycle detection
  1973 : Pratt · top-down operator precedence
       : → formula parser
       : Chowning · FM synthesis
       : → the bell voice
```

```mermaid
timeline
  title Simulation, rhythm and sync
  1983 : Gray & Scott · autocatalysis
       : → Flicker Field
  1993 : Pearson · complex patterns
       : → the (F, k) map
  1999 : Stam · Stable Fluids
       : → Holo Cascade
  2001 : Fedkiw, Stam & Jensen
       : → vorticity confinement
  2005 : Toussaint · Euclidean rhythms
       : → the sequencer
```

```mermaid
timeline
  title Clocks, replicas and colour
  2011 : Shapiro et al. · CRDTs
       : → Sense Grid
  2013 : Wilson · A Tale of Two Clocks
       : → the scheduler
  2014 : Kulkarni et al. · hybrid logical clocks
       : → causal stamps
  2020 : Ottosson · OKLab
       : → every gradient
```

<br>

## ◖ Content model

```mermaid
erDiagram
  WORK_PROJECT ||--|| PROJECT_CONTENT : "slug → projects/slug.json"
  LAB_EXPERIMENT ||--|| EXPERIMENT_CONTENT : "slug → experiments/slug.json"
  LAB_EXPERIMENT ||--|| LAB_COMPONENT : "slug → registry import()"
  POST }o--|| CATEGORY : "filed under"
  SEARCH_ENTRY }o--|| WORK_PROJECT : indexes
  SEARCH_ENTRY }o--|| LAB_EXPERIMENT : indexes
  SEARCH_ENTRY }o--|| POST : indexes

  WORK_PROJECT {
    string slug PK
    string title
    string year
    string[] tags
    string industry
  }
  PROJECT_CONTENT {
    object hero
    object[] kpis
    string[] outcomes
    object[] chapters
    object[] timeline
  }
  LAB_EXPERIMENT {
    string slug PK
    string status "prototype | production | archived"
    string[] tech
    string highlight
  }
  EXPERIMENT_CONTENT {
    string demo
    string source
  }
  POST {
    string slug PK
    date date
    string description
    string[] tags
    boolean draft
  }
  SEARCH_ENTRY {
    string id PK
    string group "Pages | Work | Labs | Journal"
    string label
    string href
    string[] keywords
  }
```

<br>

## ◗ Run it

> [!IMPORTANT]
> Requires **Node 22.18 or later**: `svelte.config.ts` relies on Node's built-in
> TypeScript support.

```sh
npm install
npm run dev                         # http://localhost:5173
npx playwright install chromium     # once, before the first browser test run
npm test                            # unit first, then the browser suite
```

| Script              | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `npm run dev`       | Development server                                            |
| `npm run build`     | Production build. A broken internal link fails it.            |
| `npm run preview`   | Serves the production build                                   |
| `npm run check`     | Type-checks TypeScript and Svelte                             |
| `npm run lint`      | Prettier (everything but `.svelte`) and ESLint                |
| `npm run format`    | Applies Prettier                                              |
| `npm run test:unit` | Vitest: engines and utilities, property-based where it counts |
| `npm run test:e2e`  | Playwright against the production build, desktop and mobile   |
| `npm test`          | Both, unit first                                              |

### Keyboard

| Key                                                                      | Action                                                   |
| ------------------------------------------------------------------------ | -------------------------------------------------------- |
| <kbd>⌘</kbd> <kbd>K</kbd> / <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd> | Search and commands                                      |
| <kbd>G</kbd>                                                             | Overlay the live 12-column grid with its measured values |
| <kbd>P</kbd>                                                             | This visit's Web Vitals: FPS, LCP, CLS and more          |
| <kbd>←</kbd> <kbd>→</kbd> / <kbd>Shift</kbd>                             | Scrub a Quantum Docs number (Shift for finer steps)      |

### Where things live

```text
src
├── routes/                     pages · rss.xml · sitemap.xml · search.json
│   ├── labs/[slug]/            the lab page: await the chunk, mount the instrument
│   └── colophon/               counts engine lines, shaders and specs at build time
├── lib
│   ├── engine/                 ← every engine, each with tests beside it
│   │   ├── surface.ts          canvas lifecycle shared by every live canvas
│   │   ├── color.ts            tokens → floats, OKLab mixing, hue rotation
│   │   ├── random.ts           Mulberry32, FNV-1a, weighted choice
│   │   ├── gl/                 context probe, programs, targets, passes
│   │   ├── fluid/              Stable Fluids                    → Holo Cascade
│   │   ├── reaction/           Gray–Scott                       → Flicker Field
│   │   ├── audio/              synth, theory, orbits            → Sonic Orbit
│   │   ├── glyph/              worker, field, Hilbert           → Glyph Suite
│   │   ├── crdt/               HLC, LWW-Map, network, replica   → Sense Grid
│   │   └── calc/               parser, sheet                    → Quantum Docs
│   ├── components/labs/        Instrument, controls, registry, experiments
│   ├── styles/                 tokens, base styles, article typography
│   └── utils/                  search (4-tier fuzzy match), SEO
├── modules/                    project, lab and team lists, in display order
├── content/                    case studies and lab links, as JSON
└── posts/                      journal entries in Markdown
docs/
├── engines.md                  the techniques, with citations
├── design-system.md            tokens, type, colour, grid, motion
└── adr/                        five architecture decision records
tests/                          Playwright: labs, a11y, performance, SEO, smoke
```

### Recipes

<details>
<summary><b>Add a lab</b></summary>

<br>

```mermaid
flowchart LR
  e["1 · Engine<br/>src/lib/engine/&lt;name&gt;/<br/>pure parts + tests"] --> s["2 · Drive the canvas<br/>through createSurface"]
  s --> m["3 · Catalogue<br/>modules/labs/index.ts<br/>content/experiments/&lt;slug&gt;.json"]
  m --> c["4 · Component<br/>labs/experiments/&lt;Name&gt;.svelte<br/>Instrument · Range · Toggle · Segmented"]
  c --> r["5 · Register<br/>labs/registry.ts<br/>its own chunk"]
  r --> t["6 · Prove it<br/>tests/routes.ts · labs.test.ts"]
  classDef step fill:#2450e6,stroke:#7b96ff,color:#ffffff
  class e,s,m,c,r,t step
```

</details>

<details>
<summary><b>Add a journal entry</b></summary>

<br>

Create `src/posts/<slug>.md`. Reading time is measured from the text.

```md
---
title: "Title"
date: "2026-01-31"
description: "One sentence for the index, search and feeds."
category: "Process"
tags:
  - motion
draft: false
---
```

</details>

<details>
<summary><b>Add a case study</b></summary>

<br>

Add it to `src/modules/work/index.ts` and create
`src/content/projects/<slug>.json`. Then give it a drawing in `plateForProject`
(`src/lib/components/ui/Plate.svelte`) and its intro in `presentation`
(`src/routes/work/[slug]/+page.svelte`).

</details>

### Deploy

```mermaid
flowchart LR
  user(["🌐 Visitor"]) --> edge["Host detected by adapter-auto<br/>Vercel · Netlify · Cloudflare Pages"]
  edge --> static[("Prerendered pages<br/>/ · /work · /labs/* · /colophon · feeds")]
  edge --> server["Server routes<br/>/blog · /contact (form action)"]
  classDef n fill:#18181b,stroke:#52525b,color:#f3f3f4
  classDef a fill:#2450e6,stroke:#7b96ff,color:#ffffff
  class user,static n
  class edge,server a
```

Most pages are prerendered, while `/blog` and `/contact` need a server. Set the
public URL in `src/lib/config/site.ts` and `static/robots.txt`.

<br>

## ◘ Design

One neutral ramp, one accent, one sans, one mono, one grid. Components reference
tokens by name and never hard-code a colour, duration or size. GPU scenes read
the same tokens and interpolate between them in OKLab, so a WebGL fluid changes
theme with the page. Tokens, type, colour, grid and motion are documented in
[docs/design-system.md](docs/design-system.md).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/home-dark.webp">
    <img src="docs/media/home-light.webp" width="88%" alt="The MK.01 home page: the statement “Digital matter, engineered.” set large on the 12-column grid">
  </picture>
  <br>
  <sub>The home page: one statement, one accent, the grid showing through. It paints immediately and is never animated in.</sub>
</p>

<br>

<div align="center">

<sub>35 diagrams in 17 Mermaid types. Every number in them comes from the source or the production build.<br>MIT © 2025 · Made with SvelteKit, GLSL, the Web Audio API and a stubborn refusal to `npm install` the interesting parts.</sub>

</div>
