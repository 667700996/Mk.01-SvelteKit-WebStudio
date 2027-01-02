import { describe, expect, it } from "vitest";
import { leastChange, project, spread, tidy } from "./ask";
import { enclose, encloseSlopes, reach, type Range } from "./interval";
import { Sheet } from "./sheet";
import { answer, run, slopes } from "./tape";
import { choices, compile, NotAsked } from "./unroll";

/** A small generator with a seed, so that a failure can be repeated. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random formulas over x, y and z, using everything the language has. */
function formula(next: () => number, depth: number): string {
  const pick = <T>(items: T[]) => items[Math.floor(next() * items.length)];
  if (depth === 0) return pick(["x", "y", "z", "2", "0.5", "3"]);
  const f = () => formula(next, depth - 1);
  switch (Math.floor(next() * 6)) {
    case 0:
    case 1:
      return `(${f()} ${pick(["+", "-", "*", "/", "%", "^"])} ${f()})`;
    case 2:
      return `${pick(["abs", "sqrt", "ln", "log", "exp", "sin", "cos", "floor", "ceil", "round"])}(${f()})`;
    case 3:
      return `${pick(["min", "max", "sum", "avg"])}(${f()}, ${f()}, ${f()})`;
    case 4:
      return `(${f()} ${pick(["<", "<=", ">", ">=", "==", "!="])} ${f()} ${pick(["and", "or"])} not ${f()} ? ${f()} : ${f()})`;
    default:
      return `clamp(${f()}, -1, round(${f()}, 1)) - -${f()}`;
  }
}

const NAMES = ["x", "y", "z"];
const BOX: Range[] = [
  [-3, 4],
  [0.5, 2],
  [-1, 1],
];
const inside = (next: () => number, box: readonly Range[]) =>
  box.map(([low, high]) => low + next() * (high - low));

describe("the tape", () => {
  it("gives exactly what the sheet gives, for 2,000 random formulas", () => {
    const next = random(1);
    let numbers = 0;
    for (let n = 0; n < 2000; n++) {
      const source = formula(next, 3);
      const x = inside(next, BOX);
      const sheet = new Sheet({
        x: `${x[0]}`,
        y: `${x[1]}`,
        z: `${x[2]}`,
        half: source,
        f: "half * 2",
      });
      const value = answer(compile(sheet, "f", NAMES), x);
      const shown = sheet.get("f");
      if (shown === null) expect(value, source).toBeNaN();
      else expect(value, source).toBe(shown);
      if (shown !== null) numbers++;
    }
    expect(numbers).toBeGreaterThan(1000);
  });

  it("finds the slopes that small nudges find", () => {
    const sheet = new Sheet({
      x: "1.7",
      y: "0.8",
      z: "0.3",
      a: "x * y / (z + 2) + x ^ y",
      b: "sin(a) * exp(z) - sqrt(x * y) + ln(a + 3)",
      f: "x > 1 ? max(b, a * z) + abs(y - 2) : 7",
    });
    const tape = compile(sheet, "f", NAMES);
    const x = [1.7, 0.8, 0.3];
    const { slope } = slopes(tape, x);
    x.forEach((v, i) => {
      const h = 1e-6;
      const nudged = (answer(tape, x.with(i, v + h)) - answer(tape, x.with(i, v - h))) / (2 * h);
      expect(slope[i]).toBeCloseTo(nudged, 6);
    });
  });

  it("knows how far a word is from being said", () => {
    const sheet = new Sheet({
      x: "5",
      y: "1",
      z: "1",
      word: 'x < 2 ? "low" : x <= 8 and y > 0 ? "middle" : "high"',
    });
    const margin = (word: string, x: number) =>
      answer(compile(sheet, "word", NAMES, word), [x, 1, 1]);
    expect(choices(sheet, "word")).toEqual(["low", "middle", "high"]);
    expect(margin("low", 5)).toBe(-3);
    expect(margin("low", 1.5)).toBe(0.5);
    expect(margin("high", 5)).toBe(-1);
    expect(margin("nothing", 5)).toBe(-Number.MAX_VALUE);
  });

  it("refuses text that is put together, and says why", () => {
    const sheet = new Sheet({ x: "1", label: '"total " + x', size: "missing * 2" });
    expect(() => compile(sheet, "label", ["x"], "total 2")).toThrow(NotAsked);
    expect(() => compile(sheet, "size", ["x"])).toThrow(/missing/);
  });
});

describe("intervals", () => {
  it("hold every value and every slope of 3,000 random formulas", () => {
    const next = random(7);
    const escaped: string[] = [];
    let looked = 0;
    for (let n = 0; n < 3000; n++) {
      const source = formula(next, 3);
      const sheet = new Sheet({ x: "1", y: "1", z: "1", f: source });
      const tape = compile(sheet, "f", NAMES);
      const box = BOX.map(([low, high]): Range => {
        const [a, b] = [low + next() * (high - low), low + next() * (high - low)];
        return [Math.min(a, b), Math.max(a, b)];
      });
      const { v, holes } = enclose(tape, box);
      if (v.some(([low, high]) => !(low <= high))) escaped.push(`upside down: ${source}`);
      const steep = encloseSlopes(tape, v);
      for (let i = 0; i < 12; i++) {
        const x = inside(next, box);
        run(tape, x).forEach((value, step) => {
          if (!Number.isFinite(value)) return;
          looked++;
          if (value < v[step][0] || value > v[step][1]) escaped.push(source);
        });
        // Over any distance, jumps and all: the average slope between two points of the box.
        if (holes) continue;
        const axis = i % 3;
        const y = x.with(axis, box[axis][0] + next() * (box[axis][1] - box[axis][0]));
        const rise = (answer(tape, y) - answer(tape, x)) / (y[axis] - x[axis]);
        if (!Number.isFinite(rise) || Math.abs(y[axis] - x[axis]) < 1e-3) continue;
        const room = 1e-9 * (1 + Math.abs(rise));
        if (rise < steep[axis][0] - room || rise > steep[axis][1] + room) escaped.push(source);
      }
    }
    expect(escaped).toEqual([]);
    expect(looked).toBeGreaterThan(100_000);
  });

  it("hold a remainder whose divisor has no exact form", () => {
    // 1 / 0.1 rounds to 10, but nine tenths fit in 1 and very nearly a tenth is left.
    const sheet = new Sheet({ x: "1", f: "x % 0.1" });
    const { low, high } = reach(compile(sheet, "f", ["x"]), [[1, 1.05]]);
    expect(low).toBeLessThanOrEqual(1.0001 % 0.1);
    expect(high).toBeGreaterThanOrEqual(1 % 0.1);
  });

  it("know that a divisor that only reaches nought still has a sign", () => {
    const sheet = new Sheet({ x: "1", y: "1", f: "x / y", g: "x / (y - 1)" });
    const box: Range[] = [
      [2, 6],
      [0, 2],
    ];
    expect(reach(compile(sheet, "f", ["x", "y"]), box).low).toBeCloseTo(1, 9);
    expect(reach(compile(sheet, "f", ["x", "y"]), box).high).toBe(Infinity);
    expect(reach(compile(sheet, "g", ["x", "y"]), box).low).toBe(-Infinity);
  });

  it("close in on the true extremes, where nothing is monotone", () => {
    const sheet = new Sheet({ x: "0", y: "1", z: "0", f: "sin(x * 2) * y - (x - z) ^ 2 / 10" });
    const { low, high, found, boxes } = reach(compile(sheet, "f", NAMES), BOX);
    const next = random(3);
    const tape = compile(sheet, "f", NAMES);
    for (let n = 0; n < 20_000; n++) {
      const value = answer(tape, inside(next, BOX));
      expect(value >= low && value <= high).toBe(true);
    }
    expect(high - found[1]).toBeLessThan(0.03);
    expect(found[0] - low).toBeLessThan(0.03);
    expect(boxes).toBeLessThanOrEqual(900);
  });

  it("need no search where every input pulls one way", () => {
    const sheet = new Sheet({ x: "1", y: "1", f: "x * 3 + x / y" });
    const { low, high, boxes } = reach(compile(sheet, "f", ["x", "y"]), [
      [1, 10],
      [2, 4],
    ]);
    expect(low).toBeCloseTo(3.25, 9);
    expect(high).toBeCloseTo(35, 9);
    expect(boxes).toBeLessThanOrEqual(6);
  });
});

describe("the least change", () => {
  const goal = (sheet: Sheet, name: string, inputs: string[], want: number, within = 1e-6) => ({
    tape: compile(sheet, name, inputs),
    want,
    within,
  });

  it("projects onto a plane inside a box", () => {
    const [x, y] = project([{ row: [1, 1], aim: 10 }], [-20, -20], [20, 3]);
    expect(x).toBeCloseTo(7, 9);
    expect(y).toBeCloseTo(3, 9);
  });

  it("sets out from any corner of the box", () => {
    const sheet = new Sheet({ x: "0", y: "0", z: "0", f: "x + 2 * y + z * x / 5" });
    const box = ["x", "y", "z"].map((): Range => [0, 10]);
    for (let corner = 0; corner < 8; corner++) {
      const start = [0, 1, 2].map((i) => (corner >> i) & 1 && 10);
      for (const want of [1, 7, 19, 33, 49]) {
        const change = leastChange(
          [goal(sheet, "f", ["x", "y", "z"], want)],
          start,
          box,
          [5, 5, 5],
        );
        expect(change, `${want} from ${start}`).not.toBeNull();
      }
    }
  });

  it("is as small as any that a search of the whole curve can find", () => {
    const sheet = new Sheet({ x: "4", y: "3", f: "x * y + x ^ 2 / 4" });
    const box: Range[] = [
      [0.1, 10],
      [0.1, 10],
    ];
    for (const want of [4, 9, 30, 60]) {
      const change = leastChange([goal(sheet, "f", ["x", "y"], want)], [4, 3], box, [4, 3])!;
      let least = Infinity;
      for (let x = 0.1; x <= 10; x += 1e-4) {
        const y = (want - (x * x) / 4) / x;
        if (y >= 0.1 && y <= 10) least = Math.min(least, Math.hypot((x - 4) / 4, (y - 3) / 3));
      }
      expect(change.size, `for ${want}`).toBeCloseTo(least, 4);
    }
  });

  it("keeps one answer still while it moves another", () => {
    const sheet = new Sheet({ x: "4", y: "3", z: "2", sum: "x + y + z", f: "x * y / z" });
    const names = ["x", "y", "z"];
    const goals = [goal(sheet, "f", names, 9), goal(sheet, "sum", names, 9)];
    const change = leastChange(
      goals,
      [4, 3, 2],
      names.map((): Range => [0.5, 10]),
      [4, 3, 2],
    )!;
    const [x, y, z] = change.x;
    expect((x * y) / z).toBeCloseTo(9, 5);
    expect(x + y + z).toBeCloseTo(9, 5);
  });

  it("finds a way through a kink, and none where there is none", () => {
    const sheet = new Sheet({ x: "4", f: "abs(x - 1)" });
    const ask = (want: number) => leastChange([goal(sheet, "f", ["x"], want)], [4], [[-3, 5]], [4]);
    expect(ask(0)!.x[0]).toBeCloseTo(1, 5);
    // Both 3.5 above and 3.5 below would do, but above is out of range.
    expect(ask(3.5)!.x[0]).toBeCloseTo(4.5, 5);
    expect(ask(4)!.x[0]).toBeCloseTo(5, 5);
    expect(ask(9)).toBeNull();
  });

  it("sets out from points that are spread evenly, and never in step, for any number of inputs", () => {
    const points = spread(11, 12);
    for (let i = 0; i < 12; i++) {
      // On every axis, each third of the range has some of them.
      const thirds = points.map((point) => Math.floor(point[i] * 3));
      expect(new Set(thirds), `axis ${i}`).toEqual(new Set([0, 1, 2]));
      for (let j = 0; j < i; j++)
        expect(
          Math.max(...points.map((point) => Math.abs(point[i] - point[j]))),
          `axes ${j} and ${i}`,
        ).toBeGreaterThan(0.1);
    }
  });

  it("is told in the fewest digits that will do", () => {
    const sheet = new Sheet({ x: "10", f: "x / 3" });
    const goals = [goal(sheet, "f", ["x"], 4, 0.01)];
    expect(tidy(goals, [10], [12.004321])).toEqual([12]);
    expect(tidy([{ ...goals[0], want: 4.1 }], [10], [12.3])).toEqual([12.3]);
  });
});
