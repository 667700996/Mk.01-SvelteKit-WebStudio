# Engines

Every lab on the site runs on an engine written for it. There are no runtime
dependencies: the WebGL2 toolkit, the GPU simulations, the synthesiser, the
render thread, the CRDT and the formula language are all in `src/lib/engine`,
each with unit tests beside it. The colophon counts their lines, shader stages
and specs from source at build time.

```
src/lib/engine
├── surface.ts      canvas lifecycle shared by every live canvas
├── desk.ts         one worker for a question, or a crew of them for many
├── word.ts         a word as cells, once its typeface has come
├── view.ts         a view that has everything in it
├── color.ts        design tokens → floats, OKLab mixing and hue rotation
├── random.ts       Mulberry32, FNV-1a, weighted choice
├── gl/             WebGL2: context probe, programs, targets, ping-pong, passes
├── optics/         a glass shaped for its light      → /labs/caustic-lens
├── shadow/         a solid with a word on every side → /labs/caustic-lens
├── fold/           folds that one cut frees a word from → /labs/one-cut
├── ground/         planes, outlines, envelopes and logic that several engines stand on
├── bone/           a plate grown for its weight      → /labs/bone-script
├── writer/         cams that write a word            → /labs/bone-script
├── fluid/          Stable Fluids and their adjoint   → /labs/holo-cascade
├── tissue/         cells that grow into a word       → /labs/flicker-field
├── life/           the past of a word in Conway's Life → /labs/flicker-field
├── reaction/       Gray–Scott reaction–diffusion     → /labs/flicker-field
├── audio/          found sounds, synthesiser, orbits → /labs/sonic-orbit
├── glyph/          letters as drums, particle type   → /labs/glyph-suite
├── gas/            marbles that run back to a word   → /labs/glyph-suite
├── relay/          one word through six engines   → /labs/relay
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

## Optics — Caustic Lens

One question: which pane of clear glass throws this word?

- **Transport** (`transport.ts`): the map that brings even light into the word and
  moves it least, by the back-and-forth method of Jacobs and Léger (2020). Rays that
  follow it never cross, so one smooth surface can do it. The c-transform is an
  envelope of parabolas, one sweep per row and column.
- **Cosine transform** (`cosine.ts`): solves the Poisson equations. Its waves meet the
  edges as light in a frame does.
- **Glass** (`lens.ts`): Snell's law solved for the slope of the surface, then slopes
  to heights. The check is written apart from it: rays refract, as vectors, at a
  surface known only by its heights. The same heights leave as an STL solid.

The tests hold the envelope to a search over all pairs, the map to the closed form in
one dimension, and the solid to being closed.

## Shadow — Caustic Lens

One question: which solid has this word in its shadow, and that one from the side?

- **Letters** (`letters.ts`, `arrange.ts`): each letter of a word by itself, so that it can
  be moved and stretched. Three words contradict each other here and there; simulated
  annealing (Kirkpatrick, Gelatt and Vecchi 1983) moves them until they agree: 240 moves from
  each of five starts, on a grid half as fine, and 100 more for the best on the real one. Each
  move is judged by the largest solid it allows. Scripts whose letters join move as a whole.
- **Carving** (`carve.ts`): the largest solid is every cell that no word forbids, as far
  as it hangs together with the plinth. What it leaves lit, no solid in one piece could
  darken. Then cells are peeled off while every ray through them still meets another, and
  while their neighbours hang together without them. Flesh goes back on inside the largest.
- **Surface** (`skin.ts`): surface nets whose points stay within 0.3 cells of home (Gibson
  1998), smoothed in and out by turns so that thin posts keep their width (Taubin 1995).
  Where two sheets of surface pass one corner there are two points, so the net never meets
  itself. The check casts its triangles, and compares them with the words at four times
  their resolution.
- **Scene** (`scene.ts`): the net as the lamp sees it, keeping how far each ray gets, and
  then as the visitor does. Sixteen looks at the lamp's picture soften the edges.

The idea of several pictures in one solid's shadows, and of bending them until they agree,
is Mitra and Pauly's (Shadow Art, 2009). Moving letters, one connected solid and the
statement of what cannot be are this project's.

## Fold — One Cut

Every edge of every letter has to come to lie on one line, so that one straight cut
frees the word. The way there is the fold and cut theorem (Demaine, Demaine and
Lubiw, 1998), and every step of it is written here:

- **Skeleton** (`skeleton.ts`). All edges move sideways at one speed. Their corners
  draw the straight skeleton (Aichholzer and others, 1995), and along each of its
  lines two edges are equally far away: fold there, and one comes to lie on the other.
- **Plumb lines** (`creases.ts`). From each corner of the skeleton a line is dropped
  onto each edge that meets there, and goes on from field to field until it leaves
  the sheet. A line that never ends is the first way in which a sheet can fail.
- **Corridors** (`corridors.ts`). Plumb lines that hang together are walls. On a sheet
  without holes, walls and the paper between them are a tree. With one corridor as the
  root, all paper opens like the pages of a book, and that says which lines are folded.
- **Layers** (`stack.ts`, `layers.ts`). A walk around each wall reads the order of the
  layers off the sheet. Where a wall closes paper in there is no place to begin, and
  a SAT solver (`ground/logic.ts`) looks for an order, or proves that there is none.
- **Disks** (`disks.ts`, `molecules.ts`). A single outline whose plumb lines never end
  is packed with disks instead (Bern, Demaine, Eppstein and Hayes, 1998).

**Two checks that know none of this.** `cut.ts` puts a knife through all layers along
the line, unfolds what it cut, and compares that with the outline; the pieces are what
the knife left in one. `strips.ts` cuts
the folded sheet into strips, from each of its corners to the next. Within a strip each layer
is a band and each fold joins two, so paper that goes through paper is a matter of
comparing numbers. It names the same shuffled orders as wrong as the rules of the search do.

**What reading the layers off is worth.** `node docs/tools/fold-compare.mjs` gives the
same sheets to the walk and to the solver alone, on an Apple M4:

| Word   | Facets | Read off |            Solver alone |
| ------ | -----: | -------: | ----------------------: |
| CUT    |     88 |    42 ms |                  166 ms |
| FOLD   |     90 |    13 ms |                   75 ms |
| HOUSE  |    162 |    22 ms |                  259 ms |
| LIGHT  |    178 |    36 ms |                  308 ms |
| GLASS  |    384 |   126 ms |   gives up after 909 ms |
| PAPER  |    300 |    59 ms |                  357 ms |
| WATER  |    388 |    93 ms |                  715 ms |
| MATTER |    426 |   112 ms |                  636 ms |
| SIGNAL |    422 |   125 ms |   gives up after 949 ms |
| STAR   |    770 |   409 ms | gives up after 1,622 ms |

Of 200 outlines with 5 to 12 corners, drawn by lot, the skeleton alone folds 172, and
all 200 can be folded with the disks behind it. For words there are no disks, since the
pages of separate letters cannot be brought into one order. So some words fail, after
about ten seconds: of fifty common nouns each, the page folds all in English and 47 in Korean
(`node docs/tools/fold-proof.mjs`).

**The way there** (`motion.ts`). Stiff panels would lock, so each panel turns to where
it fits best and the corners follow (Sorkine and Alexa, 2007). It starts from the
folded sheet and is played backwards. Nothing in it keeps paper from going through
paper, so `front.ts` looks at the picture twice: once for what is nearest, and once to
choose, of all that is hardly further away, what will lie on top in the end.

## Bone — Bone Script

One question: how little material joins these letters and carries this weight?

- **Plate** (`plate.ts`): plane stress on square cells, solved by conjugate gradients
  with one multigrid W-cycle as the preconditioner. The coarse grids are Galerkin
  products, so thin struts in empty space do not upset them.
- **Growth** (`grow.ts`): density-based topology optimisation (Bendsøe 1989). A cell
  gains by the energy it stores for what it weighs. A blur and a step that sharpens
  round by round keep struts from getting thinner than can be cut. The amount of bone
  follows the wish: how far the weight may sag. A second load knocks on the letters.
  Pads, loads and holds are laid out in millimetres and integrated over the cells, so
  that every grid is asked the same question.
- **Struts** (`struts.ts`): the grown field is thinned to its centre lines (Zhang and
  Suen 1984), loose ends are pruned, lines are pulled straight between joints, and a
  loose letter gets the shortest bridge there is. Painted back, each strut is as thick
  as the energy in it asks.
- **Proof** (`prove.ts`): a lower bound on the bone of _any_ shape. For every
  displacement v, compliance s satisfies (f·v)² ≤ s · Σ energy(v) over the bone, so the
  cells with the most energy, taken first, give the least number that could do. Each
  cell counts as hard as its hardest corner, which keeps the bound safe.
- **Order of events** (`design.ts`): grow on 128 × 80, draw and tune on 256 × 160, fit
  the thickness so that the sag on 512 × 320 is the one allowed.

The tests bend a textbook beam, check the slopes by small changes, and hold the floor
against plates of random bone and plain columns.

## Writer — Bone Script

One question: which cams make a machine write this word in one turn of its crank?

- **Strokes** (`strokes.ts`): the drawn word is thinned to its middle lines (Zhang and Suen
  1984). Short spurs go, crossings that thinning tears apart are joined again, and
  the lines are smoothed. A sign that is no stroke, such as a heart, gives its edge
  instead. Each connected piece is gone along in one line with the least gone over twice:
  the route inspection problem (Kwan 1960), by comparing all pairs of odd crossings.
- **Backwards** (`machine.ts` `build`): a pen on two rods has one position of the arms for
  each point, and so one place for each roller. How fast the crank may go there follows
  from two limits: a cam may lean by 32° from the way its roller goes, and its corners must
  be rounder than the roller. A pass forwards and one back keep changes of speed gentle, as in
  time-optimal paths for robots (Bobrow, Dubowsky and Gibson 1985). The smallest radius
  for which it all fits in one turn is found by halving. The edge of a cam is what is left
  after the roller, a circle, has been taken away all along its path.
- **Forwards** (`run`): only the finished edges are known. For 7,200 angles each roller is
  let down on its cam until it touches, the arms follow, and the rods say where the pen is.
  `misses` is the farthest any written point is from the word, or any of the word from
  what is written.
- **Parts** (`parts.ts`): one table of plates, with their holes and heights, for the picture
  and for the sheet that can be saved.

The tests hold the angle of push to the one that the finished path of the roller has, keep
every cam clear of every post, and let the pen leave something out to see it noticed.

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

## Tissue — Flicker Field

One question: what must every cell know for a word to grow, and to heal?

- **The rule** (`rule.ts`): a cell holds twelve numbers and eight genes. It sees itself and
  its eight neighbours through four filters, and one hidden layer of 56 units turns that
  into a change. 3,864 numbers, the same for every cell. Of each pair of cells one moves
  at a time, drawn by lot. A new cell takes the genes of its most solid neighbour.
- **Planting** (`plan.ts`): one cell for every connected piece of a letter, always at the
  same place in it, with genes that stand for the letter.
- **Steps and their derivative** (`shaders.ts`): the step and its adjoint, by hand, in GLSL.
  Only cells whose turn it was are worked out on the way back, in passes half as wide.
- **Lessons** (`cells.ts`): backpropagation through 48 steps, for eight dishes from a pool of 32. Every eighth state is kept, and the seven between are grown again. The slopes are
  summed by blending and scaled to length one, sort by sort; Adam moves the rule, which
  never leaves the GPU.
- **Reference** (`reference.ts`): both once more in float64 on the CPU. The tests hold it to
  finite differences, and `cell-proof.mjs` holds the GPU to it.

- **Scene** (`scene.ts`): a word grows for 96 steps, is measured and rests: the rule was taught
  to build and to mend, not to stand for ever. A word that is far off, or has a sign from
  outside the alphabet, is taught at once.

The recipe (a neural cellular automaton, a pool, damage) is that of Mordvintsev, Randazzo,
Niklasson and Levin (2020). Genes that are handed down, one rule for a whole alphabet and
teaching in the page are this project's.

## Life — Flicker Field

One question: what could have been here a moment ago?

The Game of Life says what comes next, and not what came before. Whether a pattern has a
past at all is a question of logic: each cell of it is a clause over nine cells of the past.

- **Clauses** (`rule.ts`): what a cell says of the nine that made it, as the prime clauses, worked out
  from the rule itself. The solver concludes as early as a neighbourhood allows.
- **Solver** (`logic.ts`): conflict-driven clause learning (Marques-Silva and Sakallah 1996), with
  two watched literals and activities (Moskewicz et al. 2001), restarts by the quality of what is
  learned (Audemard and Simon 2009), and learned clauses made as short as they go.
- **Further back** (`past.ts`): the word falls into plots that no cell sees two of, so each is a
  question of its own and a crew of workers asks them side by side. A pattern without a past
  that is found in time gives way to a sibling. What is found is run forwards by the plain rule.
- **Gardens of Eden** (`eden.ts` `grow`): a pattern without any past, grown cell by cell, seven rows
  high. All that the cells to come can see of a past are its last two columns and three cells, so
  one bit for each such ending holds every past there could be. The gardens with the
  fewest endings go on, and at none nothing can have come before.
- **Proof** (`eden`, `verify`): the solver is asked about the finished garden, and writes down every
  clause it learns on its way to "no". A second program goes through them: the clauses of
  the rule against all 512 neighbourhoods, and each lemma by plain conclusions from those before.

## Reaction — Flicker Field

Gray–Scott on a torus, integrated with explicit Euler in RG32F ping-pong textures:

```
∂u/∂t = Dᵤ∇²u − uv² + F(1 − u)        Dᵤ = 1.0
∂v/∂t = Dᵥ∇²v + uv² − (F + k)v        Dᵥ = 0.5,  Δt = 1
```

The Laplacian is the 9-point stencil (orthogonal 0.2, diagonal 0.05, centre −1),
which is isotropic to second order, so patterns don't align to the grid. The field
is seeded with beads along the outline of a word plus a sparse dusting of nuclei. The
display pass treats v as a height field: central differences give a normal, which
is lit and mapped through an OKLab ramp built from the live tokens. Under reduced
motion the solver runs in bounded bursts of up to 2,400 steps, then holds still.

## Audio — Sonic Orbit

The lab has two modes. **A word** finds a sound whose spectrogram is the word; **Score** plays.

### A word: from the picture to the sound

- **The picture** (`picture.ts`): a short-time Fourier transform at 8 kHz through a Gaussian window
  of σ = 60 samples (Gabor, 1946), 512 columns of 257 pitches, 48 samples apart. Any further apart,
  and the search hides its misses between the columns.
- **The search** (`find.ts`): the squared difference between |V|² and the drawing, over all 24,576
  samples, by L-BFGS with a memory of 8. Along a line the objective is a quartic whose coefficients
  come from one transform of the direction, so the step is exact. `transpose` is the exact adjoint of
  `analyse`, and a test checks it on random numbers.
- **What cannot be done**: an even patch has a zero for every unit of area in the time–frequency
  plane. On Abrikosov's triangular lattice β = ⟨|V|⁴⟩/⟨|V|²⟩² = 1.1596, and the miss is
  √(1 − 1/β) = 37.1%. `missOfLattice` sums it for any lattice; `holesIn` counts the zeros by the
  turns of the phase.
- **One note**: only overtones 3 to 24 of 110 Hz are asked for. The start is additive synthesis, and
  the search takes the last few points off.
- **The way back** (`ring.ts`): the word goes around the compressor. An analyser keeps the last 32,768
  samples, and each frame they are looked at through the same bell, stretched to the device's rate.
  What lights up is that picture, and "Heard" is its distance from the drawing.

### Score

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
(ratio 3.5) and a detuned triangle pad. All of them go through a compressor, and a soft
limiter catches what they and a word have too much together;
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

The lab has three modes. **Swarm** draws a word with particles; **Marbles** lets a gas come
together as one; **Drum** makes every letter of it a drum.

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
- **Tuning** (`tune.ts`, `distance.ts`, `chords.ts`): the way back, from a chord to a shape.
  Pushing the outline out by h changes the matrix only where a point looks across it, so
  ∂λ/∂h there is −φ²/θ², which is Hadamard's −(∂φ/∂n)² (1908) for this matrix. The slopes of
  the two intervals, spread by a Gaussian, are the swells; the least mix of them that closes
  every gap by the same share is the step. The outline is a level set, a signed distance
  (Felzenszwalb and Huttenlocher, 2012) plus the pushes so far. When its own grid is
  satisfied, the letter is cut afresh, solved on a finer grid, and aimed off by the
  difference. A last grid, finer again, has the final word.
- **Outline** (`outline.ts`): marching squares and Douglas–Peucker, saved as one SVG path.
- **Proof**: `node docs/tools/drum-proof.mjs` compares the solver with shapes of known pitch,
  the twins with Driscoll's published values (SIAM Review 39(1), 1997), the sound with the
  wave equation stepped through time, and the speed with Lanczos on A itself.

### Marbles: a gas that was a word

One question: how must a thousand marbles move now to stand as a word later?

- **Law** (`gas/gas.ts`): places are whole numbers, 2²² to the radius of a marble. A step is
  `next = 2 · now − before + push(now)`, where the push is rounded once for each pair and given to
  both. So `before = 2 · now − next + push(now)` holds to the last bit, whatever the push is:
  to go back is to swap two arrays (Levesque and Verlet 1993). Marbles press like springs
  while they overlap, and so do the walls.
- **Backwards**: the marbles stand in the word, get a small random speed, and are run
  4,000 steps into the past. What is there is a gas to the eye.
- **Forwards** (`gas/work.ts`): the same steps lead back. Every marble is compared with its place
  in the word, as whole numbers.
- **One unit** (`nudge`): one marble of the gas is moved by one unit, and both stories
  run side by side. The difference doubles at a steady pace, which `doubling` fits, and the page is
  told ahead how many marbles will miss their place (`fate`).
- **Spread** (`spreadOf`): e to the entropy of the marbles over 160 squares, as a share of
  the box. Loschmidt's question to Boltzmann (1876) is whether it can shrink. It does here.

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

- **Every order** (`check.ts`): an explicit-state search over a few writes to one
  cell. A move is a write, a deletion or an arrival at one replica, whose clock
  says any of a few times. The search is breadth-first, so a failure that it finds
  is among the shortest. Each state is handed to the `Replica` class itself, which
  makes the move, and is packed into four 32-bit words. Two properties are checked
  after each move: replicas that have had the same writes show the same, and no
  write gives way to one that its author had seen. Each of the three rules behind
  them (`Rules` in `hlc.ts`) can be switched off to see the shortest failure.
- **Tree** (`tree.ts`): the states as dots, a ring per move. A dot is one byte; its
  place follows from its number, in GLSL and in TypeScript alike.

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

## Relay

One question: what is left of a word when six engines pass it on, and none of them is told what it says?

- **Picture** (`picture.ts`): what goes from hand to hand is 512 × 256 greys, and nothing else. `eye` is
  how every engine looks at it: slightly out of focus, then cut into ink and paper where both halves
  are as even as can be (Otsu 1979). `likeness` is the correlation of two such pictures.
- **Hands** (`stations.ts`): each has three parts. `find` gets the picture and works out a cause;
  `happen` gets the cause and nothing else, and what it makes is passed on; `show` draws the cause.
  So no hand can hand on what it was given, and the tests spoil each cause to see that its picture
  is spoiled with it. The hands use the engines above as they are: `build` and `run` for the cams, the
  movers of the gas, `findSound`, `transport` with `shapeLens` and `trace`, `past` with `step`,
  and `carve` with `skin` and `cast`. For Life, a cell that is half ink may be either (`EITHER`
  in `life/past.ts`), and the cells are laid so that few are.
- **Reader** (`reader.ts`): an alphabet of printed signs, and the row of them that leaves the least of the
  picture over. Where a sign ends and which one it is are settled together, column by column
  (Bellman's principle). Rows added up in eights turn most signs away before they are compared in
  full (Cauchy and Schwarz). A bar may be an I, an l or a 1: `settled` goes by the signs beside it, and
  `sameWord` does not hold it against anybody.
- **Line** (`work.ts`): one worker goes from hand to hand. One that throws has found nothing: the page
  says so, and the next gets the same picture. The reader looks after each of them, and once before.
