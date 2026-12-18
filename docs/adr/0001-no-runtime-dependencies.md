# 1. No runtime dependencies

Status: accepted

## Context

A portfolio is judged by what it shows about its author. A WebGL fluid built on
a library shows that the author can install it. Bundle size, supply-chain
exposure and upgrade churn all grow with each runtime dependency.

## Decision

The client ships no npm runtime dependencies. Fonts are self-hosted and listed
as dev dependencies because they are copied into the build. Every engine is
written in `src/lib/engine` with tests beside it. The colophon reads the
dependency count from `package.json` at build time, so the claim can't drift.

## Consequences

- More code to own. It is kept small by sharing one toolkit (`gl/`) and one
  lifecycle (`surface.ts`).
- Each technique is documented in `docs/engines.md` with its citation, because
  no library documentation stands behind it.
