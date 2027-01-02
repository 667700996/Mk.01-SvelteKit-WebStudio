import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { alongCurve, curveOrder } from "./curve";
import { heap, spread } from "./grains";
import { FINE, pair, type Pairing, proven, sumOf } from "./pairs";
import { crossings } from "./crossings";
import { byLot, inOrder, nearest } from "./rivals";

const last = <T>(work: Generator<unknown, T>): T => {
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
};
const some = (count: number, seed: number, wide = 1000, high = 400) => {
  const random = mulberry32(seed);
  return Float64Array.from({ length: 2 * count }, (_, i) => random() * (i % 2 ? high : wide));
};
/** Two far apart, as two letters are. */
const apart = (count: number, seed: number) =>
  some(count, seed, 300, 300).map((v, i) => (i % 2 || i % 4 ? v : v + 700));

/** Every pairing there is. */
function* all(count: number): Generator<Int32Array> {
  const own = Array.from({ length: count }, (_, i) => i);
  function* rest(from: number): Generator<Int32Array> {
    if (from === count) yield Int32Array.from(own);
    for (let i = from; i < count; i++) {
      [own[from], own[i]] = [own[i], own[from]];
      yield* rest(from + 1);
      [own[from], own[i]] = [own[i], own[from]];
    }
  }
  yield* rest(0);
}

describe("the shortest pairing", () => {
  it("is as short as the best of all that there are", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const [from, to] = [some(7, seed), apart(7, 100 + seed)];
      let least = Infinity;
      for (const pairs of all(7)) least = Math.min(least, sumOf(from, to, pairs).whole);
      expect(sumOf(from, to, last(pair(from, to)).to).whole).toBe(least);
    }
  });

  it("comes with a proof that holds, and that no other pairing has", () => {
    const [from, to] = [some(600, 1), apart(600, 2)];
    const found = last(pair(from, to));
    expect(proven(from, to, found)).toBe(600 * 600);
    // Two that swap their places go farther, and the prices say so.
    const other = { ...found, to: found.to.slice() };
    [other.to[0], other.to[1]] = [other.to[1], other.to[0]];
    expect(proven(from, to, other)).toBeNull();
    // Two in one place are no pairing, however short.
    const twice = { ...found, to: found.to.slice() };
    twice.to[0] = twice.to[1];
    expect(proven(from, to, twice)).toBeNull();
    const same = { to: new Int32Array(2), prices: new Float64Array(2) };
    expect(proven([0, 0, 0, 0], [0, 0, 9, 0], same)).toBeNull();
    // And a price that is a step too high proves nothing.
    const dear: Pairing = { ...found, prices: found.prices.map((p, j) => (j ? p : p + 2 * FINE)) };
    expect(proven(from, to, dear)).toBeNull();
  });

  it("has no two ways that cross, where every quick way has many", () => {
    const [from, to] = [heap(500, [500, 200], 150), apart(500, 3)];
    const best = last(pair(from, to)).to;
    expect(crossings(from, to, best)).toBe(0);
    const { whole } = sumOf(from, to, best);
    const lot = byLot(500, mulberry32(4));
    for (const pairs of [nearest(from, to), inOrder(from, to), lot]) {
      expect(new Set(pairs).size).toBe(500);
      expect(crossings(from, to, pairs)).toBeGreaterThan(100);
      expect(sumOf(from, to, pairs).whole).toBeGreaterThan(whole);
    }
  });

  it("leaves everybody in place where both pictures are the same", () => {
    const from = some(300, 5);
    expect(sumOf(from, from, last(pair(from, from)).to)).toEqual({ whole: 0, longest: 0 });
  });

  it("pairs one with one, and nobody with nobody", () => {
    expect([...last(pair([1, 2], [3, 4])).to]).toEqual([0]);
    expect([...last(pair([], [])).to]).toEqual([]);
  });
});

describe("two ways that cross at next to no angle", () => {
  it("are swapped, though that gains less than a step", () => {
    const from = [598.0186420102079, 175.0589172324651, 532.5825479069528, 155.20779227657766];
    const to = [901.3461538461538, 267.0897435897436, 710, 209.03125];
    const found = last(pair(from, to));
    expect(crossings(from, to, found.to)).toBe(0);
    expect(proven(from, to, found)).toBe(4);
  });
});

describe("ways that cross", () => {
  it("are counted once each, and a meeting at the end is none", () => {
    const from = [0, 0, 0, 10, 0, 20];
    const to = [10, 0, 10, 10, 10, 20];
    expect(crossings(from, to, Int32Array.of(0, 1, 2))).toBe(0);
    expect(crossings(from, to, Int32Array.of(1, 0, 2))).toBe(1);
    expect(crossings(from, to, Int32Array.of(2, 1, 0))).toBe(3);
    expect(crossings([0, 0, 0, 10], [5, 5, 5, 5], Int32Array.of(0, 1))).toBe(0);
  });
});

describe("the curve", () => {
  it("goes through every cell of a grid once, from each to the next one", () => {
    const side = 32;
    const cells: [number, number][] = [];
    for (let x = 0; x < side; x++)
      for (let y = 0; y < side; y++) cells[alongCurve(side, x, y)] = [x, y];
    expect(Object.keys(cells)).toHaveLength(side * side);
    for (let i = 1; i < cells.length; i++)
      expect(
        Math.abs(cells[i][0] - cells[i - 1][0]) + Math.abs(cells[i][1] - cells[i - 1][1]),
      ).toBe(1);
  });

  it("puts what is near each other near each other", () => {
    const places = some(2000, 6);
    const tour = (order: ArrayLike<number>) => {
      let sum = 0;
      for (let n = 1; n < order.length; n++)
        sum += Math.hypot(
          places[2 * order[n]] - places[2 * order[n - 1]],
          places[2 * order[n] + 1] - places[2 * order[n - 1] + 1],
        );
      return sum;
    };
    const order = curveOrder(places);
    expect(new Set(order).size).toBe(2000);
    expect(tour(order)).toBeLessThan(tour(Array.from(order.keys())) / 10);
  });
});

describe("grains in a shape", () => {
  const [width, height] = [120, 60];
  /** A ring. */
  const ink = Uint8Array.from({ length: width * height }, (_, i) => {
    const far = Math.hypot((i % width) + 0.5 - 60, Math.floor(i / width) + 0.5 - 30);
    return far < 28 && far > 14 ? 255 : 0;
  });
  const gaps = (grains: Float64Array) =>
    Array.from({ length: grains.length / 2 }, (_, i) => {
      let least = Infinity;
      for (let j = 0; j < grains.length / 2; j++)
        if (j !== i)
          least = Math.min(
            least,
            Math.hypot(grains[2 * i] - grains[2 * j], grains[2 * i + 1] - grains[2 * j + 1]),
          );
      return least;
    }).sort((a, b) => a - b);

  it("are as many as were asked for, all of them in the ink and none near another", () => {
    const grains = spread(ink, width, 200);
    expect(grains).toHaveLength(400);
    for (let i = 0; i < 200; i++)
      expect(ink[Math.floor(grains[2 * i + 1]) * width + Math.floor(grains[2 * i])]).toBe(255);
    const own = gaps(grains);
    // By lot, some would nearly touch. Here the one with the least room has more than half of the mean.
    expect(own[0]).toBeGreaterThan(0.55 * own[100]);
  });

  it("find room even where there is less ink than grains, and none where there is no ink", () => {
    const few = new Uint8Array(100);
    few.set([255, 255, 255], 44);
    const grains = spread(few, 10, 12);
    expect(grains.every((v) => Number.isFinite(v) && v > 3 && v < 8)).toBe(true);
    expect(spread(new Uint8Array(100), 10, 5)).toEqual(new Float64Array(10));
  });

  it("make a round heap with as much room for each", () => {
    const own = gaps(heap(400, [0, 0], 50));
    expect(own[0]).toBeGreaterThan(0.75 * own[399]);
  });
});
