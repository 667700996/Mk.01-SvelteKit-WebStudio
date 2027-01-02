import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { CLOSE, eyesOf, judge } from "./judge";
import { careOf, compose, HEIGHT, piecesOf, sow, type Plan } from "./plan";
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
  const seeds = sow({ sign: "L", width, height, ink: target });
  const care = careOf(target, width, height);
  const plan: Plan = { word: "L-", width, height, target, care, seeds, power: 18 };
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
      return costOf(state, plan);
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

  it("gives a letter the same genes and the same drawing wherever it stands", () => {
    // An upright and a bar that touch the next sign when they stand close.
    const ink = Float32Array.from({ length: 6 * HEIGHT }, (_, i) => (i % 6 < 2 || i < 12 ? 1 : 0));
    const glyph = (sign: string, at: number) => ({ sign, at, width: 6, height: HEIGHT, ink });
    const word = compose("ABA", 24, [glyph("A", 1), glyph("B", 7), glyph("A", 13)]);
    const [a, b, again] = word.seeds;
    expect(word.seeds).toHaveLength(3);
    expect(again).toEqual({ ...a, x: a.x + 12 });
    expect(a.holds).not.toEqual(b.holds);
    expect(piecesOf(word.target, 24, HEIGHT)).toHaveLength(1);
    const column = (x: number) => word.target.filter((_, i) => i % 24 === x);
    for (let x = 0; x < 6; x++) expect(column(13 + x)).toEqual(column(1 + x));
  });

  it("has genes for every letter of the alphabet that no other has", () => {
    const all = [...ALPHABET].map((letter) => firstCell(`${letter}0`));
    all.forEach((one, i) => {
      for (const other of all.slice(0, i))
        expect(Math.hypot(...one.map((v, k) => v - other[k]))).toBeGreaterThan(1);
    });
  });

  it("begins an O on its left, however it falls on the grid", () => {
    // A ring, and the same ring with its right side a little nearer.
    for (const nudge of [-0.4, 0, 0.4]) {
      const ring = Float32Array.from({ length: 169 }, (_, i) => {
        const [x, y] = [(i % 13) - 6 + nudge, Math.floor(i / 13) - 6];
        return Math.abs(Math.hypot(x, 0.8 * y) - 4) < 1 ? 1 : 0;
      });
      const [{ x }] = sow({ sign: "O", width: 13, height: 13, ink: ring });
      expect(x).toBeLessThan(5);
    }
  });

  it("cares the more for a gap the narrower it is, up to a limit", () => {
    const care = (gap: number, most?: number) => {
      const bars = Float32Array.from({ length: 30 * 9 }, (_, i) =>
        i % 30 < 8 || i % 30 >= 8 + gap ? 1 : 0,
      );
      return careOf(bars, 30, 9, most)[4 * 30 + 8];
    };
    // The bars are small pieces as well, and that counts for something by itself.
    const alone = care(9);
    expect(care(8) / alone).toBeCloseTo(2);
    expect(care(5)).toBeGreaterThan(care(8));
    expect(care(2) / alone).toBeCloseTo(4);
    expect(care(2, 8) / alone).toBeCloseTo(8);
  });

  it("cares most for the mouth of a C, and more for a small piece than for a large one", () => {
    const { ink } = drawing(C);
    const care = careOf(ink, WIDE, C.length);
    const at = (x: number, y: number) => care[y * WIDE + x];
    // The mouth, the paper to the left of the letter, and its ink.
    expect(at(8, 5)).toBeGreaterThan(2 * at(0, 5));
    expect(at(8, 5)).toBeGreaterThan(2 * at(3, 5));
    // A square as large as a full letter, and a dot.
    const block = careOf(
      new Float32Array(26 * 26).map((_, i) => inside(i, 26, 5, 20)),
      26,
      26,
    );
    const dot = careOf(
      new Float32Array(26 * 26).map((_, i) => inside(i, 26, 11, 14)),
      26,
      26,
    );
    expect(dot[12 * 26 + 12]).toBeGreaterThan(2 * block[12 * 26 + 12]);
  });
});

/** Row 0 is the lowest. The mouth is on the right. */
const C = [
  "............",
  "..########..",
  "..########..",
  "..###..###..",
  "..###.......",
  "..###.......",
  "..###.......",
  "..###..###..",
  "..########..",
  "..########..",
  "............",
];
const WIDE = C[0].length;
const inside = (i: number, width: number, from: number, to: number) => {
  const [x, y] = [i % width, Math.floor(i / width)];
  return Math.min(x, y) >= from && Math.max(x, y) < to ? 1 : 0;
};
function drawing(rows: readonly string[]) {
  const ink = Float32Array.from(rows.join(""), (sign) => (sign === "#" ? 1 : 0));
  return { ink, width: WIDE, height: rows.length, power: ink.reduce((a, b) => a + b) };
}

describe("whether a word has grown", () => {
  const { ink, width, height, power } = drawing(C);
  const plan = { target: ink, width, height, power };
  const changed = (rows: readonly string[]) => judge(drawing(rows).ink, plan);

  it("accepts the drawing, and a rough edge", () => {
    expect(judge(ink, plan)).toEqual({
      off: 0,
      closed: 0,
      filled: 0,
      lost: 0,
      stray: 0,
      right: true,
    });
    const rough = changed(C.map((row, y) => (y === 5 ? "..####......" : row)));
    expect(rough.right).toBe(true);
    expect(rough.off).toBeCloseTo(1 / power);
  });

  it("does not take an O for a C, though hardly a cell is wrong", () => {
    const shut = changed(C.map((row, y) => (y > 3 && y < 7 ? "..###....#.." : row)));
    expect(shut.off).toBeLessThan(CLOSE);
    expect(shut).toMatchObject({ closed: 1, filled: 0, lost: 0, right: false });
  });

  it("misses an eye that has filled up, and a piece that is not there", () => {
    const ring = C.map((row, y) => (y > 3 && y < 7 ? "..###..###.." : row));
    const meant = { ...plan, target: drawing(ring).ink, power: drawing(ring).power };
    const full = ring.map((row) => row.replace("###..###", "########"));
    expect(judge(drawing(full).ink, meant)).toMatchObject({ filled: 1, right: false });
    const blank = judge(new Float32Array(ink.length), plan);
    expect(blank).toMatchObject({ off: 1, lost: 1, right: false });
  });

  it("leaves open what the drawing itself leaves open", () => {
    // The mouth is half shut in the drawing, as that of a heavy e is: either way is right.
    const half = Float32Array.from(ink, (v, i) => (i === 5 * WIDE + 8 ? 0.5 : v));
    for (const at of [4, 5, 6]) half[at * WIDE + 8] = 0.5;
    const unsure = { ...plan, target: half };
    const shut = drawing(C.map((row, y) => (y > 3 && y < 7 ? "..###...#..." : row))).ink;
    expect(judge(shut, unsure)).toMatchObject({ closed: 0, filled: 0 });
    expect(judge(ink, unsure)).toMatchObject({ closed: 0, filled: 0 });
    expect(judge(shut, plan)).toMatchObject({ closed: 1 });
  });

  it("sees ink that grew where there should be none, unless it is a speck", () => {
    const beside = (ink: string) =>
      changed(C.map((row, y) => (y === 5 ? row.slice(0, 8) + ink : row)));
    expect(beside(".###")).toMatchObject({ stray: 1, lost: 0, right: false });
    expect(beside(".#..")).toMatchObject({ stray: 0, right: true });
  });

  it("does not count a pinhole as an eye", () => {
    const pierced = changed(C.map((row, y) => (y === 2 ? "..#.######.." : row)));
    expect(pierced).toMatchObject({ closed: 0, right: true });
    expect(eyesOf(drawing(C).ink, width, height)).toHaveLength(0);
  });
});
