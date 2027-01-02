/**
 * A last-writer-wins map: a state-based CRDT (Shapiro et al., 2011).
 *
 * Each key holds the value with the greatest HLC stamp. Merge is a join on a semilattice, so it is
 * commutative, associative and idempotent: updates may come late, twice, or in any order. Deletion
 * is a write of `null` (a tombstone), so it converges too. `merge` returns the keys whose visible
 * value changed, for a renderer to repaint.
 */
import { compare, RULES, type Stamp } from "./hlc";

interface Entry<V> {
  value: V | null;
  stamp: Stamp;
}

export type Delta<V> = Record<string, Entry<V>>;

export class LWWMap<V> {
  #entries = new Map<string, Entry<V>>();

  constructor(private readonly rules = RULES) {}

  /** Keys with something to see: deleted ones are kept, but not counted. */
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

  /** How many keys show something else here than there. At none, the two have converged. */
  differing(other: LWWMap<V>): number {
    let n = 0;
    for (const key of this.#entries.keys()) if (this.get(key) !== other.get(key)) n++;
    for (const [key, { value }] of other.#entries)
      if (value !== null && !this.#entries.has(key)) n++;
    return n;
  }

  /** A short name for what can be seen (FNV-1a over the sorted entries). Different digests prove a
   * difference. Equal ones prove nothing: 32 bits can't tell all pictures apart, and deletions
   * leave no trace. differing() is exact. */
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
