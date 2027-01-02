# 5. Unit tests beside the code, browser tests against the build

Status: accepted

## Context

Most of the engines are pure mathematics: clocks, lattices, parsers, curves,
rhythms and colour spaces. These are best proven exhaustively and fast. The
pages are best proven the way a visitor meets them.

## Decision

- **Vitest** (`*.test.ts` beside the source) for pure modules. Properties are
  checked over seeded random inputs instead of single examples: convergence
  under any delivery order, no shorter pairing of grains and places, Euclidean evenness
  for every k ≤ n ≤ 32.
- **Playwright** (`tests/`) runs against the production build, on desktop and
  mobile, with axe for accessibility. Lab tests drive the instruments: they
  reach for the picture and compare frames, partition and heal the network, and edit a
  formula into a cycle and back.

## Consequences

CI runs unit tests before installing a browser, so a broken invariant fails in
seconds.
