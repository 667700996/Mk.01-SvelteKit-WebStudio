# 3. Each lab is its own chunk

Status: accepted

## Context

The six labs together hold a synthesiser, two GPU solvers, a worker and a
parser. Loading all of them on any lab page would charge every visitor for
code they never run.

## Decision

`src/lib/components/labs/registry.ts` maps each slug to a dynamic `import()`.
The lab page awaits it behind a placeholder of identical geometry, so the
layout doesn't shift when the chunk arrives. The glyph worker is emitted as a
separate module worker.

## Consequences

- Visiting one experiment downloads one engine. The e2e suite checks that the
  home page requests no lab chunk.
- A failed chunk load renders an explicit error with a recovery instruction,
  not a blank stage.
