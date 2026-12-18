# 2. One lifecycle for every live canvas

Status: accepted

## Context

The first two canvases on the site each had their own copy of the same seventy
lines: resize observer, intersection observer, visibility listener, theme
observer, reduced-motion listener, rAF bookkeeping and teardown. Each copy had
slightly different bugs.

## Decision

Every live canvas goes through `createSurface` (`src/lib/engine/surface.ts`).
Scenes receive `FrameTime` and draw, and they return `false` to sleep. Animated
time (`elapsed`) freezes under reduced motion, so a scene honours the preference
just by animating from it.

## Consequences

- Off-screen, hidden-tab and settled scenes cost nothing, everywhere at once.
- Simulations pause while scrolled away. Sense Grid's network clock keeps real
  time, so messages that came due while it was paused are delivered on return.
