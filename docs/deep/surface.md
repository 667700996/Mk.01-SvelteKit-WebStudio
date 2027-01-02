[← README](../../README.md#-deep-dives)

# Surface

_One function, `createSurface`, owns sizing, scheduling, sleeping and preference handling for every live canvas, and leaves a scene only to draw._

**Source.** [`surface.ts`](../../src/lib/engine/surface.ts) · [`color.ts`](../../src/lib/engine/color.ts) · [`random.ts`](../../src/lib/engine/random.ts)<br>
**Tests.** [`surface.test.ts`](../../src/lib/engine/surface.test.ts) · [`color.test.ts`](../../src/lib/engine/color.test.ts) · [`random.test.ts`](../../src/lib/engine/random.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts)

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

## Why

Twenty-one live scenes (the home page's pointer-driven lattice, under "Live experiment", and twenty in the ten labs that draw) need the same sizing, scheduling, sleeping and preference handling. Written twenty-one times, they would drift apart, so [ADR 0002](../adr/0002-one-canvas-lifecycle.md) puts all of it in [`createSurface`](../../src/lib/engine/surface.ts) and leaves a scene only to draw.

## Principle

One `requestAnimationFrame` loop per canvas. The time step is clamped to 1/20&nbsp;s, and the first frame after a sleep counts as 1/60&nbsp;s. The loop sleeps when the scene's `frame` returns false. It starts again on `wake()`, which scenes call for pointer input, and on a resize, a theme or motion change, or a return to view. A scene that was running when the tab was hidden takes the clamp on its first frame back. Animated time stops while reduced motion is requested. A scene that animates from `elapsed` therefore honours the preference without a branch:

<div align="center">

$`\displaystyle \begin{aligned} \Delta t_0 &= \tfrac{1}{60}\,\mathrm{s}\\ \Delta t_n &= \min\!\left(t_n - t_{n-1},\ \tfrac{1}{20}\,\mathrm{s}\right)\\ \text{elapsed}_{n} &= \text{elapsed}_{n-1} + m\,\Delta t_n\\ m &= \begin{cases}1 & \text{motion allowed}\\ 0 & \text{reduced motion}\end{cases} \end{aligned}`$

</div>

The backing store is the CSS size × `min(devicePixelRatio, maxDpr ?? 2) × scale`, and the frame rate is sampled every 500&nbsp;ms. Here $`\Delta t_0`$ is the step of the first frame after each sleep, not only of the page's first frame.

## Structure

[`color.ts`](../../src/lib/engine/color.ts) holds sRGB ↔ OKLab[^ottosson], `mixOklab`, `rotateHue` and `readTokens`. [`random.ts`](../../src/lib/engine/random.ts) holds Mulberry32, FNV-1a and weighted choice.

## Cost

A settled, hidden or off-screen canvas costs no frames.

## Tests

[`surface.test.ts`](../../src/lib/engine/surface.test.ts) plays a page that does nothing by itself: a surface draws only while it is seen, sleeps when its scene has settled, wakes without a jump in time, and is as fine as the screen up to a limit. `color.test.ts` and `random.test.ts` check colour and random numbers. In the browser suite every lab canvas runs through it.

## Limits

Below 20&nbsp;fps, simulated time falls behind the clock, because each step is clamped. A change of pixel ratio alone waits for the next resize.

[← README](../../README.md#-deep-dives)

[^ottosson]: B. Ottosson, "A perceptual color space for image processing," [bottosson.github.io](https://bottosson.github.io/posts/oklab/), 2020. Cited in [`color.ts`](../../src/lib/engine/color.ts).
