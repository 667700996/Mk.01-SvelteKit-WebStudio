/**
 * A last-writer-wins map: a state-based CRDT (Shapiro et al., 2011).
 *
 * Each key holds the value written with the greatest HLC stamp. Merge takes,
 * per key, the entry with the greater stamp — a join on a semilattice, so it
 * is commutative, associative and idempotent. Replicas may receive updates
 * late, twice, or in any order, and still converge to identical state.
 * Deletion is a write of `null` (a tombstone), so it, too, converges.
 *
 * `merge` returns the keys whose visible value changed, which is what a
 * renderer needs to repaint incrementally.
 */
import { compare, RULES, type Stamp } from "./hlc";

export interface Entry<V> {
  value: V | null;
  stamp: Stamp;
}

export type Delta<V> = Record<string, Entry<V>>;

export class LWWMap<V> {
  #entries = new Map<string, Entry<V>>();

  constructor(private readonly rules = RULES) {}

  get size() {
    let n = 0;
    for (const entry of this.#entries.values()) if (entry.value !== null) n++;
    return n;
  }

  get(key: string): V | null {
    return this.#entries.get(key)?.value ?? null;
  }

  entry(key: string) {
    return this.#entries.get(key);
  }

  /** Local write. Returns the delta to broadcast. */
  set(key: string, value: V | null, stamp: Stamp): Delta<V> {
    const entry = { value, stamp };
    this.#apply(key, entry);
    return { [key]: entry };
  }

  /** Joins another replica's state (or any delta of it). Returns the keys that changed. */
  merge(delta: Delta<V>): string[] {
    const changed: string[] = [];
    for (const key in delta) if (this.#apply(key, delta[key])) changed.push(key);
    return changed;
  }

  /** The whole state as a delta: what anti-entropy sends. */
  state(): Delta<V> {
    return Object.fromEntries(this.#entries);
  }

  /** Entries newer than a stamp: a cheaper anti-entropy round. */
  since(stamp: Stamp): Delta<V> {
    const out: Delta<V> = {};
    for (const [key, entry] of this.#entries) if (compare(entry.stamp, stamp) > 0) out[key] = entry;
    return out;
  }

  /**
   * An order-independent fingerprint of the visible state (FNV-1a over sorted
   * entries). Two replicas with equal digests hold equal state.
   */
  digest(): string {
    const keys = [...this.#entries.keys()]
      .filter((k) => this.#entries.get(k)!.value !== null)
      .sort();
    let h = 0x811c9dc5;
    for (const key of keys) {
      const text = `${key}=${JSON.stringify(this.#entries.get(key)!.value)};`;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  #apply(key: string, incoming: Entry<V>) {
    const current = this.#entries.get(key);
    if (current && compare(current.stamp, incoming.stamp, this.rules) >= 0) return false;
    if (incoming.value === null && !this.rules.marks) this.#entries.delete(key);
    else this.#entries.set(key, incoming);
    return (current?.value ?? null) !== incoming.value;
  }
}
