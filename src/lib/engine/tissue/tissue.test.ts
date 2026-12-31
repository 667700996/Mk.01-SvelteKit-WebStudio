import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { piecesOf, sow, type Plan } from "./plan";
import { costOf, planted, stepOnce, teachOnce } from "./reference";
import {
  ALPHABET,
  BIAS_AT,
  blankRule,
  CHANNELS,
  firstCell,
  HELD,
  HIDDEN,
  inAt,
  INPUTS,
  lot,
  OUT_AT,
  outAt,
  pack,
  RULE_SIZE,
  unpack,
} from "./rule";

/** A small dish, a drawing of two strokes, and a rule that does something. */
function setting() {
  const [width, height] = [12, 8];
  const target = Float32Array.from({ length: width * height }, (_, i) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    return (x >= 2 && x <= 3 && y >= 1 && y <= 6) || (x >= 7 && x <= 9 && y >= 3 && y <= 4) ? 1 : 0;
  });
  const seeds = sow(target, width, height, ["L", "-"], [3, 8]);
  const plan: Plan = { word: "L-", width, height, target, seeds, power: 18 };
  const random = mulberry32(5);
  const rule = blankRule(random);
  for (let i = BIAS_AT; i < RULE_SIZE; i++) rule[i] = 0.04 * (random() - 0.5);
  return { plan, rule };
}

describe("the rule", () => {
  it("gives every number a place of its own", () => {
    const places = new Set<number>();
    for (let i = 0; i < HIDDEN; i++) {
      for (let j = 0; j < INPUTS; j++) places.add(inAt(i, j));
      places.add(BIAS_AT + i);
      for (let c = 0; c < CHANNELS; c++) places.add(outAt(c, i));
    }
    expect(places.size).toBe(RULE_SIZE);
    expect(Math.max(...places)).toBe(RULE_SIZE - 1);
    expect(outAt(0, 0)).toBe(OUT_AT);
  });

  it("comes back from a file as it was, to 16 bits", () => {
    const { rule } = setting();
    const back = unpack(pack(rule));
    rule.forEach((v, i) => expect(Math.abs(v - back[i])).toBeLessThan(5e-5));
    expect(() => unpack(new ArrayBuffer(8))).toThrow();
  });

  it("gives each cell of a pair about half the turns", () => {
    let first = 0;
    for (let pair = 0; pair < 40; pair++)
      for (let y = 0; y < 30; y++)
        for (let step = 0; step < 10; step++) first += lot(pair, y, step);
    expect(first / 12000).toBeCloseTo(0.5, 1);
  });

  it("leaves cells without a solid neighbour dead", () => {
    const { plan, rule } = setting();
    const next = stepOnce(rule, planted(plan), plan, 3);
    const near = (i: number) =>
      plan.seeds.some(
        ({ x, y }) =>
          Math.abs((i % plan.width) - x) < 2 && Math.abs(Math.floor(i / plan.width) - y) < 2,
      );
    let awake = 0;
    for (let i = 0; i < plan.width * plan.height; i++) {
      const cell = next.subarray(i * HELD, (i + 1) * HELD);
      if (near(i)) awake += cell.some(Boolean) ? 1 : 0;
      else expect(cell.every((v) => v === 0)).toBe(true);
    }
    expect(awake).toBeGreaterThan(plan.seeds.length);
  });

  it("hands genes down unchanged, and never across a gap", () => {
    const { plan, rule } = setting();
    rule[BIAS_AT] = 1;
    for (let i = 0; i < 4; i++) rule[outAt(0, i)] = 0.3;
    let state: Float64Array = planted(plan);
    for (let step = 0; step < 6; step++) state = stepOnce(rule, state, plan, step);
    const known = plan.seeds.map(({ holds }) => holds.slice(CHANNELS).join());
    const found = [0, 0];
    for (let i = 0; i < state.length; i += HELD) {
      const genes = state.slice(i + CHANNELS, i + HELD);
      if (!genes.some(Boolean)) continue;
      const parent = known.indexOf(genes.join());
      expect(parent).not.toBe(-1);
      found[parent]++;
    }
    expect(Math.min(...found)).toBeGreaterThan(8);
  });
});

describe("the slopes of the rule", () => {
  it("agree with finite differences, for every sort of number", () => {
    const { plan, rule } = setting();
    const [steps, time] = [6, 40];
    const from = planted(plan);
    const { slopes } = teachOnce(rule, from, plan, steps, time);
    const cost = (at: number, by: number) => {
      const moved = Float64Array.from(rule);
      moved[at] += by;
      let state: Float64Array = from;
      for (let t = 0; t < steps; t++) state = stepOnce(moved, state, plan, time + t);
      return costOf(state, plan.target);
    };
    const random = mulberry32(9);
    const some = [
      ...Array.from({ length: 12 }, () => Math.floor(random() * BIAS_AT)),
      ...Array.from({ length: 6 }, () => BIAS_AT + Math.floor(random() * HIDDEN)),
      ...Array.from({ length: 12 }, () => OUT_AT + Math.floor(random() * CHANNELS * HIDDEN)),
    ];
    const by = 1e-6;
    let steepest = 0;
    for (const at of some) {
      const measured = (cost(at, by) - cost(at, -by)) / (2 * by);
      steepest = Math.max(steepest, Math.abs(measured));
      expect(Math.abs(slopes[at] - measured)).toBeLessThan(1e-6 * (1 + Math.abs(measured)));
    }
    expect(steepest).toBeGreaterThan(0.01);
  });
});

describe("what is to grow", () => {
  it("finds the pieces of a word, touching corners included", () => {
    const ink = [1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1];
    expect(piecesOf(ink, 4, 3).map((piece) => piece.length)).toEqual([2, 3]);
  });

  it("plants one seed in the ink of each piece", () => {
    const { plan } = setting();
    expect(plan.seeds).toHaveLength(2);
    for (const { x, y, holds } of plan.seeds) {
      expect(plan.target[y * plan.width + x]).toBe(1);
      expect(holds[0]).toBe(1);
      expect(holds).toHaveLength(HELD);
    }
  });

  it("gives a letter the same genes wherever it stands, and no other the same", () => {
    const ink = Float32Array.from({ length: 16 }, (_, i) => (i < 8 && i % 2 === 0 ? 1 : 0));
    const [a, b, again] = sow(ink, 8, 2, [..."ABAC"], [0, 2, 4, 6]);
    expect(a.holds).toEqual(again.holds);
    expect(a.holds).not.toEqual(b.holds);
    const all = [...ALPHABET].map((letter) => firstCell(`${letter}0`));
    all.forEach((one, i) => {
      for (const other of all.slice(0, i))
        expect(Math.hypot(...one.map((v, k) => v - other[k]))).toBeGreaterThan(1);
    });
  });

  it("cuts two letters apart that touch, where the least ink joins them", () => {
    // Two stems under one bar, as in TT, and the same as one letter, as in a Π.
    const both = Float32Array.from({ length: 20 * 8 }, (_, i) => {
      const [x, y] = [i % 20, Math.floor(i / 20)];
      const bar =
        y === 7 && x > 0 && x < 19 && !(x === 10) ? 1 : y === 6 && x > 0 && x < 19 ? 0.8 : 0;
      return x === 5 || x === 14 ? 1 : bar;
    });
    const two = sow(both, 20, 8, ["T", "T"], [5, 14]);
    expect(two.map(({ x }) => x)).toEqual([5, 14]);
    expect(two[0].holds).toEqual(two[1].holds);
    expect(sow(both, 20, 8, ["Π"], [9.5])).toHaveLength(1);
  });

  it("begins an O on its left, however it falls on the grid", () => {
    // A ring, and the same ring with its right side a little nearer.
    for (const nudge of [-0.4, 0, 0.4]) {
      const ring = Float32Array.from({ length: 169 }, (_, i) => {
        const [x, y] = [(i % 13) - 6 + nudge, Math.floor(i / 13) - 6];
        return Math.abs(Math.hypot(x, 0.8 * y) - 4) < 1 ? 1 : 0;
      });
      const [{ x }] = sow(ring, 13, 13, ["O"], [6]);
      expect(x).toBeLessThan(5);
    }
  });
});
