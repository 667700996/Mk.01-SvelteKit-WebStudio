/**
 * Every state that the search has met, once. Packed into sixteen bytes, equal states have equal
 * bytes, and a hash table finds them again. Nothing is rounded or hashed away: two states are only
 * taken for one if they are one.
 */
import { NAMES, type World, type Write } from "./world";

/** Four words for a state, so that a million of them fit, and equal states have equal words. */
const WORDS = 4;
export class States {
  count = 0;
  #words = new Uint32Array(WORDS * 4096);
  #slots = new Int32Array(16384);
  /** Bits not yet written out. */
  #word = 0;
  #bit = 0;
  readonly #fresh = new Uint32Array(WORDS);

  #put(value: number, bits: number) {
    // Never across two words: a few bits are lost, and shifts stay simple.
    if (this.#bit + bits > 32) [this.#word, this.#bit] = [this.#word + 1, 0];
    this.#fresh[this.#word] |= value << this.#bit;
    this.#bit += bits;
  }

  /** The state's number. It is new if `count` has grown. */
  add({ replicas, writes }: World): number {
    const fresh = this.#fresh.fill(0);
    [this.#word, this.#bit] = [0, 0];
    for (const { last, shows, seen } of replicas) {
      this.#put(last.wall, 2);
      this.#put(last.counter, 5);
      this.#put(shows + 1, 3);
      for (let w = 0; w < 4; w++) this.#put(seen[w] ?? 0, 2);
    }
    for (const { by, deleted, stamp, past } of writes) {
      this.#put(by + 1, 2);
      this.#put(Number(deleted), 1);
      this.#put(stamp.wall, 2);
      this.#put(stamp.counter, 5);
      this.#put(past, 3);
    }
    const mask = this.#slots.length - 1;
    let slot = this.#hash(fresh, 0) & mask;
    for (let at = this.#slots[slot]; at; at = this.#slots[slot]) {
      const from = (at - 1) * WORDS;
      let same = true;
      for (let i = 0; i < WORDS; i++) same &&= this.#words[from + i] === fresh[i];
      if (same) return at - 1;
      slot = (slot + 1) & mask;
    }
    if ((this.count + 1) * WORDS > this.#words.length) {
      const more = new Uint32Array(2 * this.#words.length);
      more.set(this.#words);
      this.#words = more;
    }
    this.#words.set(fresh, this.count * WORDS);
    this.#slots[slot] = ++this.count;
    if (2 * this.count > this.#slots.length) this.#grow();
    return this.count - 1;
  }

  world(number: number, replicas: number): World {
    let [word, bit] = [number * WORDS, 0];
    const get = (bits: number) => {
      if (bit + bits > 32) [word, bit] = [word + 1, 0];
      const value = (this.#words[word] >>> bit) & ((1 << bits) - 1);
      bit += bits;
      return value;
    };
    const end = (number + 1) * WORDS;
    const locals = NAMES.slice(0, replicas).map((node) => ({
      last: { wall: get(2), counter: get(5), node },
      shows: get(3) - 1,
      seen: [get(2), get(2), get(2), get(2)],
    }));
    const writes: Write[] = [];
    while (writes.length < 4) {
      if (bit + 2 > 32 && word + 1 >= end) break;
      const by = get(2) - 1;
      if (by < 0) break;
      const deleted = get(1) === 1;
      const stamp = { wall: get(2), counter: get(5), node: NAMES[by] };
      writes.push({ by, deleted, stamp, past: get(3) });
    }
    return { replicas: locals, writes };
  }

  #hash(words: Uint32Array, from: number) {
    let h = 0x9e3779b9;
    for (let i = 0; i < WORDS; i++) {
      h = Math.imul(h ^ words[from + i], 0x85ebca6b);
      h ^= h >>> 15;
    }
    return Math.imul(h, 0xc2b2ae35) >>> 7;
  }

  #grow() {
    this.#slots = new Int32Array(2 * this.#slots.length);
    const mask = this.#slots.length - 1;
    for (let i = 0; i < this.count; i++) {
      let slot = this.#hash(this.#words, i * WORDS) & mask;
      while (this.#slots[slot]) slot = (slot + 1) & mask;
      this.#slots[slot] = i + 1;
    }
  }
}
