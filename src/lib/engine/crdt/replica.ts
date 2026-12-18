/**
 * A replica: one HLC, one LWW map, and the two messages of the sync protocol.
 *
 *   delta  sent on every local write — fast, but may be lost
 *   state  sent periodically (anti-entropy) — slow, but repairs any loss
 *
 * Because merge is a semilattice join, the protocol needs no acknowledgements,
 * no ordering, and no exactly-once delivery: eventually-delivered is enough.
 */
import { Clock } from './hlc';
import { LWWMap, type Delta } from './lww';

export type SyncMessage<V> = { kind: 'delta' | 'state'; from: string; delta: Delta<V> };

export class Replica<V> {
  readonly clock: Clock;
  readonly map = new LWWMap<V>();
  /** Called with the keys whose visible value changed, local or remote. */
  onChange: (keys: string[], origin: 'local' | 'remote') => void = () => {};

  constructor(
    readonly id: string,
    now?: () => number,
  ) {
    this.clock = new Clock(id, now);
  }

  write(key: string, value: V | null): SyncMessage<V> | null {
    if (this.map.get(key) === value) return null;
    const delta = this.map.set(key, value, this.clock.tick());
    this.onChange([key], 'local');
    return { kind: 'delta', from: this.id, delta };
  }

  snapshot(): SyncMessage<V> {
    return { kind: 'state', from: this.id, delta: this.map.state() };
  }

  receive(message: SyncMessage<V>) {
    for (const key in message.delta) this.clock.receive(message.delta[key].stamp);
    const changed = this.map.merge(message.delta);
    if (changed.length) this.onChange(changed, 'remote');
    return changed;
  }
}
