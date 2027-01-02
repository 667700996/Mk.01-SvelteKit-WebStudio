[← README](../../README.md#-deep-dives)

# Holo Cascade

_Type a word, and a bar of ink flows into it: the lab finds the forces by differentiating its own fluid solver, live, on the GPU._

**Source.** [`inverse.ts`](../../src/lib/engine/fluid/inverse.ts) · [`inverse-shaders.ts`](../../src/lib/engine/fluid/inverse-shaders.ts) · [`planner.ts`](../../src/lib/engine/fluid/planner.ts) · [`writing.ts`](../../src/lib/engine/fluid/writing.ts) · [`ink.ts`](../../src/lib/engine/fluid/ink.ts) · [`fluid/scene.ts`](../../src/lib/engine/fluid/scene.ts) · [`HoloCascade.svelte`](../../src/lib/components/labs/experiments/HoloCascade.svelte)<br>
**Tests.** [`inverse.test.ts`](../../src/lib/engine/fluid/inverse.test.ts) · [`writing.test.ts`](../../tests/writing.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts)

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

## Why

A fluid is easy to push and hard to aim. A flow here is 24 steps on a grid of 128 × 80 cells, steered by 175,104 force coefficients, and each of them changes the last frame. Nudging them one at a time would take as many runs of the fluid for a single slope.

## Principle

The adjoint method of McNamara et al.[^mcnamara] gets every slope from one extra run. This lab writes it by hand for its own solver and runs it in fragment shaders, inside the page. One step of the flow is:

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

## Structure

[`writing.ts`](../../src/lib/engine/fluid/writing.ts) runs the scene in three phases. While it plans, the newest attempt plays over and over, as coarse as the solver sees it, and the word comes out of it bit by bit. While it plays, every frame is the last one carried along the flow, on a grid several times finer, so the ink shows threads that the solver never saw. A drag pushes the same fluid; when the ink settles, that mess becomes the new first frame and the forces are found again. Then the last frame is held against the word. If the two correlate by less than 0.92, the lab says that the ink comes no nearer to this word. That mark was set with macOS Vision, which read 69 of 75 pictures above it and 17 of 86 below it.

## Stir mode

The lab's second mode hands the forces to the pointer. It is Jos Stam's _Stable Fluids_[^stam] with vorticity confinement[^fedkiw], in nine fragment shaders, in its inviscid form:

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

Velocity, pressure, divergence and curl live on a grid of `round(128 · √scale)` cells across the short side, in half floats. Dye is carried at up to 720. Its colours are the accent rotated in OKLCh by 0°, 38°, −42°, 74°, −86° and 120° (`rotateHue` in [`color.ts`](../../src/lib/engine/color.ts)), so the fluid changes theme with the page.

## Cost

An attempt costs about two runs of the fluid: 82.7&nbsp;ms on an Apple M4 and not 37.2&nbsp;ms, which is 2.23 times as much. The solver takes as many steps a frame as fit ([`budget.ts`](../../src/lib/engine/fluid/budget.ts)), and backs off when a frame is late. A slow GPU steps down through three coarser grids with 20, 18 and 16 steps. The smallest has 48 × 30 cells, which even a software renderer finishes. In Stir mode a frame costs iterations + 8 passes, plus two for each splat, so 34 with one splat at the default 24 iterations. After two samples under 40&nbsp;fps it lowers its grid from 128 cells to 107, 91 or 76, and never raises it again, because re-allocating discards the flow.

## Tests

Each claim has its own check; the last four rows are printed by [`inverse-proof.mjs`](../tools/inverse-proof.mjs) on an Apple M4:

| Question                         | Against                                                         | Result                                                                                       |
| -------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Is the adjoint right?            | central differences in float64, in twelve directions            | within 1 part in 10⁶ (a unit test)                                                           |
| Do the shaders compute it? | the float64 reference, 48 × 30 cells, every force | relative error 5 × 10⁻⁷ to 2 × 10⁻⁶ |
| Does the flow stay incompressible? | its divergence after the projection | at most 3.4 × 10⁻⁶ |
| Is the gradient worth its price? | SPSA[^spall] and a (1+1) evolution strategy, each at the best of three or four rates, with as many runs of the fluid | from a loss of 1,811.6 the adjoint gets down to 29.1, SPSA to 672.5 and evolution to 725.9 |
| Does the ink spell the word? | macOS Vision reading the last frame of 22 words | 22 read back, and nothing in the first frame; mean correlation 0.99 |

The parameters were tuned while watching ten of those words; twelve more were kept out of the tuning, and they are read as well. Both other searches were also tried with few unknowns, and ended at 717.3 and 831.3. In the lab, **Check gradient** compares one slope with trial runs on your own GPU: a median of 0.05% apart here, and 0.09% at worst. [`writing.test.ts`](../../tests/writing.test.ts) waits for a real solve on both devices, scrubs time, drags the ink and changes the word during a check.

## Limits

The search ends near a word, not on it: letters keep torn edges, and in long or dense words the strokes are finer than the currents that the grid can hold. Such a word, WWWWWWWW for one, does not come out, and the lab says so. The carry does not conserve ink. The loss asks for the right total at every step, and FLUID still ends with 0.45% more ink than its word. The flow is two-dimensional, and only the edges of the stage are walls. In Stir mode the pressure solve stops after a fixed number of iterations, so a little divergence always remains.

[← README](../../README.md#-deep-dives)

[^mcnamara]: A. McNamara, A. Treuille, Z. Popović and J. Stam, "Fluid Control Using the Adjoint Method," _ACM Transactions on Graphics_ 23(3), 2004. Cited in [`engines.md`](../engines.md).

[^stam]: J. Stam, "Stable Fluids," _SIGGRAPH_, 1999. Cited in [`fluid/scene.ts`](../../src/lib/engine/fluid/scene.ts).

[^fedkiw]: R. Fedkiw, J. Stam and H. W. Jensen, "Visual Simulation of Smoke," _SIGGRAPH_, 2001. Cited in [`fluid/scene.ts`](../../src/lib/engine/fluid/scene.ts).

[^spall]: J. C. Spall, "Multivariate Stochastic Approximation Using a Simultaneous Perturbation Gradient Approximation," _IEEE Transactions on Automatic Control_ 37(3), 1992. Named in [`inverse-proof.mjs`](../tools/inverse-proof.mjs).
