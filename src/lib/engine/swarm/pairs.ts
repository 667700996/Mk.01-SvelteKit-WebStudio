/**
 * Who goes where: of all ways to pair grains and places, this finds one where all together have the
 * least way to go. For 4,000 grains there are more pairings than a 1 with 12,000 noughts.
 *
 * It is done by auction (Bertsekas, "A distributed algorithm for the assignment problem", 1979).
 * Every place has a price. A grain without a place looks for the one where way and price together
 * are least, and bids what makes it just as dear as its second best. Whoever was there has to look
 * again.
 *
 * The prices are also the proof. Give every grain what its cheapest place costs, way and price. The
 * sum of that, less all prices, is at most what any pairing has to go, and the one that was found
 * has just as much (Kuhn, 1955), but for rounding. And as two ways that cross could be swapped for
 * two shorter ones, no two of them cross.
 *
 * All ways are whole numbers of small steps, so that nothing is ever nearly the same.
 */
import { crossed } from "./crossings";
import { curveOrder } from "./curve";

/** Places in the plane: x and y, one after the other. */
export type Places = ArrayLike<number>;

/** Steps to a unit of length. So many, because two long ways that cross at a narrow angle can only be
 * swapped for two that are shorter by next to nothing. */
export const FINE = 2 ** 22;
const way = (from: Places, i: number, to: Places, j: number) => {
  const x = from[2 * i] - to[2 * j];
  const y = from[2 * i + 1] - to[2 * j + 1];
  return Math.round(FINE * Math.sqrt(x * x + y * y));
};

export interface Pairing {
  /** For every grain, the place it goes to. */
  to: Int32Array;
  /** What every place costs, in steps. */
  prices: Float64Array;
}

/** So many places that lie near each other are looked at together, or passed by together. */
const BLOCK = 16;
/** At first a bid goes this much higher than it has to, as a share of the longest way, and in every
 * later round so many times less. Bold bids settle quickly, and small ones settle it right. */
const BOLD = 0.5;
const CALMER = 7;

/** Places that lie together: who they are, the box around them, and the lowest price in it. */
interface Block {
  names: Int32Array;
  box: readonly [left: number, top: number, right: number, bottom: number];
}
function blocksOf(to: Places): Block[] {
  const order = curveOrder(to);
  return Array.from({ length: Math.ceil(order.length / BLOCK) }, (_, k) => {
    const names = Int32Array.from(order.subarray(BLOCK * k, BLOCK * (k + 1)));
    const [xs, ys] = [0, 1].map((side) => Array.from(names, (j) => to[2 * j + side]));
    return {
      names,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    };
  });
}

/** So many of the cheapest places are kept in mind for every grain, with the way to each. */
const KEPT = 8;

/** Looks for what is cheapest by way and price. No block is opened that cannot have it. As prices
 * only rise, the cheapest places of last time and the price of the next one will do, for as long as
 * two of them are still cheaper than that one was. */
class Market {
  readonly #blocks: Block[];
  /** The lowest price in every block, and the block of every place. */
  readonly #lowest: Float64Array;
  readonly #block: Int32Array;
  readonly #names: Int32Array;
  readonly #ways: Float64Array;
  /** What the next one cost, when somebody looked last. */
  readonly #rest: Float64Array;
  /** The list that is being made, the cheapest first. */
  readonly #list = new Float64Array(KEPT + 1);
  readonly #listed = new Int32Array(KEPT + 1);
  /** What was found: the best place, what it costs, and what the second best costs. */
  best = -1;
  cost = 0;
  second = 0;

  constructor(
    readonly from: Places,
    readonly to: Places,
    /** Prices here are in parts of a step: so many to one. */
    readonly parts: number,
    readonly prices: Float64Array,
  ) {
    const count = prices.length;
    this.#blocks = blocksOf(to);
    this.#block = new Int32Array(count);
    this.#lowest = new Float64Array(this.#blocks.length);
    this.#names = new Int32Array(KEPT * count).fill(-1);
    this.#ways = new Float64Array(KEPT * count);
    this.#rest = new Float64Array(count).fill(-Infinity);
    this.#blocks.forEach(({ names }, k) => {
      for (const j of names) this.#block[j] = k;
      this.#note(k);
    });
  }
  #note(k: number) {
    let least = Infinity;
    for (const j of this.#blocks[k].names) least = Math.min(least, this.prices[j]);
    this.#lowest[k] = least;
  }
  raise(j: number, price: number) {
    const k = this.#block[j];
    const was = this.prices[j];
    this.prices[j] = price;
    if (was === this.#lowest[k]) this.#note(k);
  }
  /** The two cheapest of those in mind. */
  #recall(i: number) {
    this.best = -1;
    this.cost = this.second = Infinity;
    for (let n = KEPT * i; n < KEPT * (i + 1); n++) {
      const j = this.#names[n];
      if (j < 0) break;
      const cost = this.#ways[n] + this.prices[j];
      if (cost < this.cost) {
        this.second = this.cost;
        this.cost = cost;
        this.best = j;
      } else if (cost < this.second) this.second = cost;
    }
  }
  #open(i: number, k: number) {
    const [list, listed] = [this.#list, this.#listed];
    const { names } = this.#blocks[k];
    for (let n = 0; n < names.length; n++) {
      const j = names[n];
      const cost = this.parts * way(this.from, i, this.to, j) + this.prices[j];
      if (cost >= list[KEPT]) continue;
      let at = KEPT;
      for (; at && list[at - 1] > cost; at--) {
        list[at] = list[at - 1];
        listed[at] = listed[at - 1];
      }
      list[at] = cost;
      listed[at] = j;
    }
  }
  seek(i: number) {
    this.#recall(i);
    if (this.second <= this.#rest[i]) return;
    const first = this.best < 0 ? 0 : this.#block[this.best];
    this.#list.fill(Infinity);
    this.#listed.fill(-1);
    this.#open(i, first);
    const [x, y] = [this.from[2 * i], this.from[2 * i + 1]];
    for (let k = 0; k < this.#blocks.length; k++) {
      if (k === first) continue;
      const box = this.#blocks[k].box;
      const aside = x < box[0] ? box[0] - x : x > box[2] ? x - box[2] : 0;
      const above = y < box[1] ? box[1] - y : y > box[3] ? y - box[3] : 0;
      // A step less, as ways are rounded.
      const least = this.parts * (FINE * Math.sqrt(aside * aside + above * above) - 1);
      if (least + this.#lowest[k] < this.#list[KEPT]) this.#open(i, k);
    }
    for (let n = 0; n < KEPT; n++) {
      const j = this.#listed[n];
      this.#names[KEPT * i + n] = j;
      if (j >= 0) this.#ways[KEPT * i + n] = this.#list[n] - this.prices[j];
    }
    this.#rest[i] = this.#list[KEPT];
    this.#recall(i);
  }
}

/** So many bids between two looks at the clock. */
const BIDS = 2000;

/** The pairing with the least way in all. Yields now and then, with a number that tells how far it
 * is. With more parts to a step than there are grains, all bids together are less than a step too
 * high. */
export function* pair(from: Places, to: Places, before?: Float64Array): Generator<number, Pairing> {
  const count = from.length / 2;
  const parts = count + 1;
  const prices = Float64Array.from({ length: count }, (_, j) => parts * (before?.[j] ?? 0));
  const market = new Market(from, to, parts, prices);
  let longest = 1;
  for (let i = 0; i < count; i++) {
    market.seek(i);
    longest = Math.max(longest, market.cost);
  }
  const rounds = Math.max(1, Math.ceil(Math.log(BOLD * longest) / Math.log(CALMER)));
  const pairs = new Int32Array(count);
  const by = new Int32Array(count);
  let bids = 0;
  for (let round = rounds; round >= 0; round--) {
    const more = CALMER ** round;
    pairs.fill(-1);
    by.fill(-1);
    const waiting = Array.from(pairs.keys());
    for (let i = waiting.pop(); i !== undefined; i = waiting.pop()) {
      market.seek(i);
      const { best, cost, second } = market;
      const out = by[best];
      if (out >= 0) {
        pairs[out] = -1;
        waiting.push(out);
      }
      pairs[i] = best;
      by[best] = i;
      market.raise(best, prices[best] + (second < Infinity ? second - cost : 0) + more);
      if (++bids % BIDS === 0) yield (rounds - round + 1 - waiting.length / count) / (rounds + 1);
    }
  }
  untangle(from, to, pairs);
  return { to: pairs, prices: prices.map((price) => price / parts) };
}

/** Where two ways cross at next to no angle, swapping them gains less than a step, and the auction
 * does not care. This does. Every swap makes all ways together shorter, so it comes to an end. */
function untangle(from: Places, to: Places, pairs: Int32Array) {
  const far = (i: number, j: number) =>
    Math.hypot(from[2 * i] - to[2 * j], from[2 * i + 1] - to[2 * j + 1]);
  for (let swaps = 1; swaps; ) {
    swaps = 0;
    for (const [i, j] of crossed(from, to, pairs)) {
      // An earlier swap of this round may have sent one of them elsewhere.
      const [a, b] = [pairs[i], pairs[j]];
      if (far(i, b) + far(j, a) < far(i, a) + far(j, b))
        [pairs[i], pairs[j], swaps] = [b, a, swaps + 1];
    }
  }
}

/** What a pairing comes to, whoever made it. */
interface Sum {
  /** All ways together, and the longest. */
  whole: number;
  longest: number;
}
export function sumOf(from: Places, to: Places, pairs: Int32Array): Sum {
  let [whole, longest] = [0, 0];
  pairs.forEach((j, i) => {
    const own = way(from, i, to, j);
    whole += own;
    longest = Math.max(longest, own);
  });
  return { whole: whole / FINE, longest: longest / FINE };
}

/** Checks the proof, and trusts nobody: everybody has a place of their own, and no pairing can have
 * less to go than this one by a step for each, the least that rounding leaves: for 4,000 a
 * thousandth of a unit in all. Gives how many ways it looked at, or nothing if it does not hold. */
export function proven(from: Places, to: Places, { to: pairs, prices }: Pairing) {
  const count = from.length / 2;
  if (new Set(pairs).size !== count) return null;
  let over = 0;
  for (let i = 0; i < count; i++) {
    let least = Infinity;
    for (let j = 0; j < count; j++) least = Math.min(least, way(from, i, to, j) + prices[j]);
    over += way(from, i, to, pairs[i]) - least + prices[i];
  }
  return over < count ? count * count : null;
}
