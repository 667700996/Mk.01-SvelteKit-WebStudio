# 4. A state-based CRDT for Sense Grid

Status: accepted

## Context

The lab exists to show collaboration surviving a bad network. Operation-based
CRDTs need causal, exactly-once delivery, which is the property the demo sets
out to break.

## Decision

Use a state-based LWW-Map keyed by cell, stamped with hybrid logical clocks.
Deltas give speed and periodic full-state gossip gives repair. Merge is a
semilattice join, so loss, duplication and reordering cannot make replicas
diverge permanently.

## Consequences

- Concurrent writes to one cell resolve to the greater stamp, which is
  deterministic but not semantic. That is right for pixels and wrong for text,
  which would need a sequence CRDT.
- Tombstones are never collected. For a 280-cell grid that is free; at scale
  it would need causal stability tracking.
