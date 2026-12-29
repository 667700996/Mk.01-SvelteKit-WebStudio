# Engines

Every lab on the site runs on an engine written for it. There are no runtime
dependencies: the WebGL2 toolkit, the GPU simulations, the synthesiser, the
render thread, the CRDT and the formula language are all in `src/lib/engine`,
each with unit tests beside it. The colophon counts their lines, shader stages
and specs from source at build time.

```
src/lib/engine
├── surface.ts      canvas lifecycle shared by every live canvas
├── color.ts        design tokens → floats, OKLab mixing and hue rotation
├── random.ts       Mulberry32, FNV-1a, weighted choice
├── gl/             WebGL2: context probe, programs, targets, ping-pong, passes
├── fluid/          Stable Fluids and their adjoint   → /labs/holo-cascade
├── reaction/       Gray–Scott reaction–diffusion     → /labs/flicker-field
├── audio/          synthesiser, sequencer, orbits    → /labs/sonic-orbit
├── glyph/          letters as drums, particle type   → /labs/glyph-suite
├── crdt/           HLC, LWW-Map, lossy network       → /labs/sense-grid
└── calc/           Pratt parser, reactive sheet      → /labs/quantum-docs
```

## Surface

`createSurface(canvas, { frame, resize, theme, stats, motion })` owns everything a
live canvas needs that isn't drawing. It sizes the backing store to CSS size ×
a capped device-pixel ratio (observed with `ResizeObserver`, never polled), keeps at
most one `requestAnimationFrame` pending, and sleeps when the canvas is off-screen,
the tab is hidden, or the scene returns `false` from `frame`. It forwards theme
changes (the `data-theme` attribute and the OS scheme) and reduced-motion changes,
samples the frame rate, and releases every observer in `destroy()`.

`FrameTime.elapsed` is _animated_ time: it stops while reduced motion is requested,
so a scene that animates from `elapsed` honours the preference without branching.

## GL

The toolkit is the few abstractions all the GPU scenes share. Each one is small
enough to read in a sitting.

- `createGL` asks for WebGL2 without depth, stencil or MSAA, then probes
  `EXT_color_buffer_float` (float render targets) and `OES_texture_float_linear`.
  A missing capability throws a typed `GLUnsupportedError`, and the lab shows its
  message instead of a blank stage.
- `createProgram` compiles, links and reflects every active uniform once. A
  compile error quotes the offending GLSL line with a gutter
  (`annotateShaderLog`), so a broken shader explains itself.
- `createTarget` / `createSwap` give framebuffer-backed textures and ping-pong
  pairs. Each one can be released early: resizing a simulation frees the old
  grids immediately rather than at context loss.
- `createPass` draws one oversized triangle whose corners come from
  `gl_VertexID`. It needs no vertex buffer and leaves no diagonal seam. Target
  uniforms bind to texture units automatically.
- `mountScene` runs a scene for as long as its canvas lives. When the browser
  takes the context away (`webglcontextlost`) it destroys the scene, and when the
  context comes back it creates a new one. Parameters survive; the simulation's
  state was on the GPU, so it starts over.

## Fluid — Holo Cascade

The lab has two modes, and a solver for each. **Write** is given a word and finds the
forces; **Stir** is given the forces by the pointer.

### Write: the inverse problem

`inverse.ts` looks for the forces under which a bar of ink becomes a word: two
coefficients for every mode of the flow at every step, 262,656 of them on 128 × 80
cells and 36 steps. Projection keeps one combination of each two, so about half are
independent. It follows the adjoint method of McNamara, Treuille, Popović and Stam
("Fluid Control Using the Adjoint Method", ACM TOG 23(3), 2004), derived again by hand
for this solver.

- **Solver**: one step is **w** = TᵀVP(T**u** + S**f**), then **u**′ = A(**w**)**w** and
  ρ′ = A(**w**)ρ. T is a sine and cosine transform that builds free-slip walls in, P
  projects, V is viscosity, S smooths the force, and A(**w**) is a semi-Lagrangian read.
  The projection is exact for the modes it keeps, so no pressure solve is iterated.
- **Adjoint**: from the last step to the first, λ*ρ = Aᵀλ*ρ′,
  λ_w = Aᵀλ_u′ − Σ_c λ_c′ ∇c, λ_u = TᵀVPT λ_w and ∂J/∂**f** = SVPT λ_w. TᵀVPT is its
  own transpose, so the forward passes serve the reverse run. Aᵀ is a bilinear write:
  one two-pixel point sprite per cell, drawn with additive blending.
- **Loss**: the squared difference between ink and word at three blurs, plus a term for
  the total of every step, which adds one constant a step to λ\*ρ. The widest blur tells
  far-off ink which way to go.
- **Optimiser**: momentum with one RMS scale per solver step, held for 40 attempts and
  then decayed. A word with little ink in it learns more slowly.
- **Schedule** (`writing.ts`): one batch of solver steps is in flight at a time. It
  grows until a frame is late, by the display's own rhythm, and then backs off. A GPU
  that takes too long over one attempt steps down through four grids.
- **Picture**: ink at screen resolution is carried along the coarse flow. Only the first
  frame is drawn; the word is never blended in.
- **Proof**: `reference.ts` is the same solver and adjoint in float64. Its gradient is
  checked against central differences in `inverse.test.ts`, and the GPU's against it by
  `node docs/tools/inverse-proof.mjs gradient`. The lab's Check gradient button compares
  one directional slope by Ridders' extrapolation; it catches most mistakes, not all.

### Stir: Stable Fluids

Jos Stam's _Stable Fluids_ (SIGGRAPH 1999) in its GPU Gems form, with vorticity
confinement (Fedkiw, Stam & Jensen 2001). Each frame:

1. **Splat**: Gaussian impulses of velocity and dye where the pointer moved.
2. **Curl**: ω = ∂v/∂x − ∂u/∂y.
3. **Vorticity**: force ε (N × ω), N = ∇|ω| / |∇|ω||. This puts back the small
   eddies that numerical diffusion removes.
4. **Divergence** ∇·**u**, with free-slip walls.
5. **Pressure**: n Jacobi iterations of ∇²p = ∇·**u**, warm-started from last
   frame's pressure damped by 0.8.
6. **Project**: **u** ← **u** − ∇p, which leaves the field divergence-free.
7. **Advect**: semi-Lagrangian back-trace, first of velocity, then of dye. It is
   unconditionally stable at any time step.

Velocity is solved on a coarse grid of about 128 cells across the short side. Dye
is carried at up to 720, so the picture stays sharp while the solver stays cheap.
When idle, an emitter moves along a Lissajous path; each splat's velocity is the
path's analytic derivative, so the stream always flows along its own wake.

## Reaction — Flicker Field

Gray–Scott on a torus, integrated with explicit Euler in RG32F ping-pong textures:

```
∂u/∂t = Dᵤ∇²u − uv² + F(1 − u)        Dᵤ = 1.0
∂v/∂t = Dᵥ∇²v + uv² − (F + k)v        Dᵥ = 0.5,  Δt = 1
```

The Laplacian is the 9-point stencil (orthogonal 0.2, diagonal 0.05, centre −1),
which is isotropic to second order, so patterns don't align to the grid. The field
is seeded from the stroked `MK.01` wordmark plus a sparse dusting of nuclei. The
display pass treats v as a height field: central differences give a normal, which
is lit and mapped through an OKLab ramp built from the live tokens. Under reduced
motion the solver runs in bounded bursts of up to 2,400 steps, then holds still.

## Audio — Sonic Orbit

**Theory** (`theory.ts`, pure and unit-tested):

- Euclidean rhythms via the closed form _onset ⇔ (i·k mod n) < k_. This gives the
  same necklaces as Bjorklund's algorithm, always starts on the downbeat, and keeps
  every gap within one step of every other. The tests check this for every
  k ≤ n ≤ 32.
- The melodic walk prefers steps to leaps, fills gaps after a leap, and is pulled
  toward home by a Gaussian weight.

**Engine** (`engine.ts`): every 25 ms a JavaScript timer schedules every step that
falls within the next 120 ms against the audio clock, following Chris Wilson's
"A Tale of Two Clocks". The voices are a pitch-swept sine kick, high-passed noise
hats, a sawtooth bass through an enveloped low-pass, a two-operator FM bell
(ratio 3.5) and a detuned triangle pad. All of them go through a compressor, and
the bell and pad also go through a convolver whose impulse response is
exponentially decaying noise generated at runtime. The UI learns about steps from
`requestAnimationFrame`, and only once `currentTime` has reached each one, so what
you see matches what you hear.

**Orbits** (`orbit.ts`): 16,384 particles in one instanced draw: a 4-vertex
triangle strip instanced once per particle. A particle stores only four random
numbers on the GPU (shell, phase, band, jitter). Its position is a closed-form
function of time and the FFT, which is uploaded as 256 bytes per frame. The
instance count adapts. It starts at 4,096 (slow start), halves while frames miss
their budget (down to 1,024), and doubles with sustained headroom up to 16,384. Because the seeds are i.i.d., the
first n instances are always a uniform subsample.

## Glyph — Glyph Suite

The lab has two modes. **Swarm** draws a word with particles; **Drum** makes every letter
of it a drum.

### Drum: the pitches of a shape

A skin held along its outline swings in modes: −∇²φ = λφ inside, φ = 0 on the outline, at
pitches that go as √λ. The question is Mark Kac's, "Can One Hear the Shape of a Drum?"
(Amer. Math. Monthly 73(4), 1966).

- **Skins** (`skins.ts`): the page draws the word at four pixels to a grid cell. Every
  connected piece is a skin of its own, and a word shares at most about 13,000 points.
- **Matrix** (`membrane.ts` `discover`): the five-point Laplacian. Where the outline runs
  between two points, the matrix knows the exact place and stays symmetric (Gibou, Fedkiw,
  Cheng and Kang, JCP 176(1), 2002). The error falls with the square of the cell on smooth
  outlines, and more slowly at corners that point inwards.
- **Factors**: reverse Cuthill–McKee numbering (1969), then A = LDLᵀ in a skyline.
- **Modes**: Lanczos (1950) on A⁻¹, whose largest values are the lowest pitches, with every
  vector kept orthogonal to all the others.
- **Count**: A − σI has as many negative numbers in D as there are λ below σ (Sylvester's
  law of inertia). While fewer modes are found than counted, another run looks where the
  found ones are not. One run can meet only one of two equal pitches.
- **Sound** (`strike.ts`): a blow pushes each mode by its shape averaged under the mallet.
  A mode is heard as much as it is pushed and as much as it moves under the mallet, so its
  gain is that average squared, over its pitch. Each sine is a two-term recurrence.
- **Picture** (`drum.ts`): a fragment shader adds the same modes, 60 times slower than the
  sound.
- **Twins** (`twins.ts`): seven copies of one triangle, unfolded in two orders, make two
  shapes with one spectrum (Gordon, Webb and Wolpert, Bull. AMS 27(1), 1992; Buser, Conway,
  Doyle and Semmler, 1994).
- **Proof**: `node docs/tools/drum-proof.mjs` compares the solver with shapes of known pitch,
  the twins with Driscoll's published values (SIAM Review 39(1), 1997), the sound with the
  wave equation stepped through time, and the speed with Lanczos on A itself.

### Swarm: particles off the main thread

The page rasterises the word with the loaded web fonts and takes one jittered
sample per grid cell inside the glyphs, with the pitch chosen so the sample count
lands near the particle budget. It transfers the points to a worker that owns an
`OffscreenCanvas`; simulation and drawing happen there. Browsers without
`transferControlToOffscreen` run the same `GlyphField` on the main thread.

- **Assignment**: both point clouds are sorted along a Hilbert curve and paired
  by rank. This is an O(n log n) matching that preserves locality, so one word
  melts into the next without particles crossing the canvas.
- **Dynamics**: a damped spring toward the target, a radial pointer repulsion,
  and turbulence equal to the curl of an analytic stream function
  ψ = sin(a + t)·cos(b − 0.7t) + ½·sin(c + 1.3t). The flow is divergence-free,
  so it swirls without bunching. Integration is semi-implicit Euler.
- **Proof**: the lab counts long tasks (> 50 ms) on the main thread while it runs.

## CRDT — Sense Grid

- **Hybrid logical clock** (Kulkarni et al. 2014). It follows wall time when
  clocks agree, and still orders events causally when they don't. Stamps are
  totally ordered by (wall, counter, node), and their string encoding sorts in
  the same order.
- **LWW-Map**: a state-based CRDT. For each key, merge keeps the entry with the
  greater stamp, which is a join on a semilattice. Deletes are tombstone writes,
  so they converge too. `merge` returns only the keys whose visible value changed,
  which is what an incremental renderer needs.
- **Protocol**: a delta on every write, plus full-state anti-entropy every 1.5 s.
  It needs no acknowledgements, ordering or exactly-once delivery.
- **Network**: a deterministic simulator with latency jitter (which reorders
  messages), loss, duplication and partitions. Time is passed in, so a test can
  drive it as easily as `requestAnimationFrame` does.

The tests are property-based without a library. 25 seeds each replay 60 conflicting
deltas in 8 shuffled orders with random duplicates, and all of them must reach the
same digest. Three replicas over a 35 %-loss network with a partition must
converge after anti-entropy.

## Calc — Quantum Docs

- **Parser**: a tokenizer and a Pratt parser. Every node carries its source span,
  and errors point at the character that caused them. `^` and `?:` are
  right-associative, and `-2 ^ 2` is −4. `print` writes a tree back out fully
  parenthesised, which is how the tests check precedence.
- **Sheet**: a dependency graph with a reverse index. Changing a cell recomputes
  the cells downstream of it, each once, in topological order (Kahn's algorithm on
  the affected subgraph). Cycles are found with Tarjan's SCC algorithm and
  reported with their path. Cells downstream of a cycle get an "upstream" error.
  Defining a missing name heals the cells that read it.
