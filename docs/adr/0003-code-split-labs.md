# 3. Each lab is its own chunk

Status: accepted

## Context

The seven labs together hold a synthesiser, two GPU solvers, a worker and a
parser. Loading all of them on any lab page would charge every visitor for
code they never run.

## Decision

`src/lib/components/labs/registry.ts` maps each slug to a dynamic `import()`.
The lab page's `load` awaits it, so the prerendered HTML holds the whole
instrument and the page keeps its height when the engine starts. The glyph
worker is emitted as a separate module worker.

Until 2026-12-29 the page awaited the import itself, behind a placeholder of
the default stage's size. No single box fits seven different instruments, so
every lab page grew when its chunks arrived.

## Consequences

- Visiting one experiment downloads one engine. The e2e suite checks that the
  home page requests no lab chunk, and that each lab page keeps the height it
  was prerendered with.
- Opening a lab from a link waits for its chunk before the page changes. Links
  preload on hover, so pointing at a lab's link already downloads that lab.
- Lab components render on the server too: they may touch the DOM, the GPU and
  the clock only from `onMount` onwards.
- A failed chunk load renders an explicit error with a recovery instruction,
  not a blank stage.
