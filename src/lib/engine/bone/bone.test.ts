import { describe, expect, it } from "vitest";
import { createPlate, POISSON } from "./plate";
import { createBench, createBlur, grow, regrid, work } from "./grow";
import { createGrower, proveShape, type BoneJob, type BoneNews } from "./design";
import { HIGH, unit, WIDE, type Site, type Spot } from "./sheet";
import { cut, edged, floor, leastBone, sagOf } from "./prove";
import { paint, thin, toStruts } from "./struts";

/** Three letters made of boxes: an L, an I and an O. */
const letters = (() => {
  const field = new Float32Array(WIDE * HIGH);
  const box = (x0: number, y0: number, x1: number, y1: number, value = 1) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) field[y * WIDE + x] = value;
  };
  box(40, 55, 52, 105);
  box(40, 55, 80, 67);
  box(96, 55, 108, 105);
  box(130, 55, 190, 105);
  box(142, 67, 178, 93, 0);
  return field;
})();
const wall: Spot[] = [
  { x: 6, y: 16 },
  { x: 6, y: 144 },
];
const site: Site = { letters, weight: { x: 240, y: 44 }, feet: wall };
const job = (change: Partial<BoneJob> = {}): BoneJob => ({
  ...site,
  kilos: 5,
  may: 0.5,
  fresh: true,
  ...change,
});
const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe("a plate", () => {
  /** A bar across the grid, held at its left end and pushed at its right. */
  const bar = (nx: number, ny: number, from: number, to: number) => {
    const plate = createPlate(nx, ny);
    const stiff = new Float64Array(nx * ny).fill(1e-9);
    for (let y = from; y < to; y++) for (let x = 0; x < nx; x++) stiff[y * nx + x] = 1;
    const corners = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    plate.make(
      stiff,
      corners.map((y) => ({ x: 0, y, hold: 1e5 })),
    );
    const load = (dx: number, dy: number) => {
      const f = plate.field();
      for (const y of corners) {
        const part = (y === from || y === to ? 0.5 : 1) / (to - from);
        f[plate.at(nx, y)] = dx * part;
        f[plate.at(nx, y) + 1] = dy * part;
      }
      return f;
    };
    return { plate, load };
  };

  it("bends like the beam in the textbook, and stretches like the bar", () => {
    const [long, deep] = [256, 32];
    const { plate, load } = bar(long, 64, 16, 48);
    const down = load(0, -1);
    const u = plate.field();
    plate.solve(u, down, 1e-8);
    // Timoshenko: bending, and a little shear.
    const shear = long / ((5 / 6) * deep * (1 / (2 * (1 + POISSON))));
    expect(work(down, u) / (long ** 3 / (3 * (deep ** 3 / 12)) + shear)).toBeCloseTo(1, 1);

    const pull = load(1, 0);
    const v = plate.field();
    plate.solve(v, pull, 1e-8);
    expect(work(pull, v) / (long / deep)).toBeCloseTo(1, 1);
  });

  it("answers a push at A, felt at B, as it answers one at B, felt at A", () => {
    const { plate } = bar(64, 32, 8, 24);
    const [a, b] = [plate.field(), plate.field()];
    a[plate.at(60, 20) + 1] = 1;
    b[plate.at(31, 9)] = 1;
    const [ua, ub] = [plate.field(), plate.field()];
    plate.solve(ua, a, 1e-9, 400);
    plate.solve(ub, b, 1e-9, 400);
    expect(work(a, ub) / work(b, ua)).toBeCloseTo(1, 6);
  });

  it("keeps in its cells the work that the load has done", () => {
    const { plate, load } = bar(64, 32, 8, 24);
    const push = load(0.3, -1);
    const u = plate.field();
    plate.solve(u, push, 1e-9, 400);
    const energy = new Float64Array(64 * 32);
    plate.energy(u, energy);
    let sum = 0;
    for (let y = 8; y < 24; y++) for (let x = 0; x < 64; x++) sum += energy[y * 64 + x];
    expect(sum / work(push, u)).toBeCloseTo(1, 3);
  });

  it("takes no more rounds on a grid four times as fine, and few for struts in empty space", () => {
    const rounds = (nx: number, shape: (given: Float64Array) => Float64Array, close: number) => {
      const { plate, given, springs, weight } = createBench(site, nx);
      plate.make(shape(given), springs);
      return plate.solve(plate.field(), weight, close);
    };
    const solid = (given: Float64Array) => given.map(() => 1);
    const coarse = rounds(64, solid, 1e-6);
    expect(rounds(256, solid, 1e-6)).toBeLessThanOrEqual(coarse + 3);
    expect(coarse).toBeLessThan(20);
    const frame = (given: Float64Array) => {
      const stiff = given.map((g) => 1e-4 + g);
      for (let x = 2; x < 124; x++) for (const y of [8, 9, 29, 30, 70, 71]) stiff[y * 128 + x] = 1;
      for (let y = 8; y < 72; y++) for (const x of [2, 3, 60, 61, 119, 120]) stiff[y * 128 + x] = 1;
      return stiff;
    };
    expect(rounds(128, frame, 0.03)).toBeLessThan(60);
  });
});

describe("growing bone", () => {
  it("knows which way every cell pulls: the slopes match a small change", () => {
    // What a cell's energy says the sag will do, against doing it.
    const bench = createBench(site, 64);
    const { nx, ny, plate, springs, weight } = bench;
    const next = random(7);
    const stiff = Float64Array.from({ length: nx * ny }, () => 0.2 + 0.8 * next());
    const sag = () => {
      const u = plate.field();
      plate.make(stiff, springs);
      plate.solve(u, weight, 1e-10, 400);
      return { u, sag: work(weight, u) };
    };
    const { u } = sag();
    const energy = new Float64Array(nx * ny);
    plate.energy(u, energy);
    for (const cell of [5 * nx + 3, 20 * nx + 40, 11 * nx + 60]) {
      const was = stiff[cell];
      stiff[cell] = was + 1e-3;
      const more = sag().sag;
      stiff[cell] = was - 1e-3;
      const less = sag().sag;
      stiff[cell] = was;
      expect((more - less) / 2e-3 / -energy[cell]).toBeCloseTo(1, 3);
    }
  });

  it("turns a blur round without losing any of it", () => {
    const next = random(3);
    const field = () => Float64Array.from({ length: 24 * 15 }, next);
    const [a, b, ba, bb] = [field(), field(), field(), field()];
    const { blur, back } = createBlur(24, 15, 3.4);
    blur(a, ba);
    back(b, bb);
    expect(work(ba, b)).toBeCloseTo(work(a, bb), 9);
  });

  it("gives more bone to a smaller sag, and keeps its word", { timeout: 60_000 }, () => {
    const shares = [90, 180].map((may) => {
      const bench = createBench(site, 64);
      const plan = new Float64Array(bench.given.length).fill(0.3);
      const pace = { rounds: 45, from: 1, to: 10 };
      let last = { sag: 0, share: 0 };
      for (const now of grow(bench, may, plan, 0.3, pace)) last = now;
      expect(last.sag / may).toBeGreaterThan(0.75);
      expect(last.sag / may).toBeLessThan(1.25);
      return last.share;
    });
    expect(shares[0]).toBeGreaterThan(1.3 * shares[1]);
  });
});

describe("the struts", () => {
  const bench = createBench(site, WIDE);
  const blank = () => new Float64Array(WIDE * HIGH);
  const line = (into: Float64Array, x0: number, x1: number, y0: number, y1: number) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) into[y * WIDE + x] = 1;
  };
  /** How many pieces a shape is in. */
  const pieces = (shape: ArrayLike<number>) => {
    const left = Uint8Array.from(shape, (s) => (s > 0.5 ? 1 : 0));
    let count = 0;
    for (let start = 0; start < left.length; start++) {
      if (!left[start]) continue;
      count += 1;
      const next = [start];
      for (let i = next.pop(); i !== undefined; i = next.pop()) {
        if (!left[i]) continue;
        left[i] = 0;
        const x = i % WIDE;
        if (x) next.push(i - 1);
        if (x < WIDE - 1) next.push(i + 1);
        if (i >= WIDE) next.push(i - WIDE);
        if (i < WIDE * (HIGH - 1)) next.push(i + WIDE);
      }
    }
    return count;
  };
  const withLetters = (field: Float64Array) => field.map((f, i) => Math.max(f, bench.given[i]));

  it("thins a thick ring to a line that is still a ring", () => {
    const shape = new Uint8Array(40 * 40);
    for (let y = 0; y < 40; y++)
      for (let x = 0; x < 40; x++) {
        const away = Math.hypot(x - 20, y - 20);
        if (away > 7 && away < 14) shape[y * 40 + x] = 1;
      }
    const lines = thin(shape, () => false, 40, 40);
    expect(lines.length).toBeGreaterThan(40);
    expect(lines.length).toBeLessThan(80);
    // Every cell of a closed line has a cell before it and one after.
    for (const i of lines) {
      const near = [-41, -40, -39, -1, 1, 39, 40, 41].filter((step) => shape[i + step]).length;
      expect(near).toBeGreaterThan(1);
    }
  });

  it("cuts loose ends, drops crumbs, and is as thick as is asked", () => {
    const bone = blank();
    // From the lower foot along the bottom, and up into the weight: with a step in it.
    line(bone, 4, 130, 14, 20);
    line(bone, 120, 245, 18, 24);
    line(bone, 238, 246, 18, 44);
    line(bone, 60, 66, 14, 56);
    line(bone, 4, 10, 14, 146);
    // A dead end, a crumb, and a hole too small to keep.
    line(bone, 200, 206, 18, 40);
    line(bone, 210, 218, 130, 138);
    bone[17 * WIDE + 40] = 0;
    const struts = toStruts(bench, bone);
    const field = paint(bench, struts, 1);
    expect(field[36 * WIDE + 203]).toBe(0);
    expect(field[134 * WIDE + 214]).toBe(0);
    expect(field[17 * WIDE + 40]).toBeGreaterThan(0.5);
    expect(pieces(withLetters(field))).toBe(1);
    const across = (f: Float64Array) => {
      let n = 0;
      for (let y = 0; y < 50; y++) n += f[y * WIDE + 170] > 0.5 ? 1 : 0;
      return n;
    };
    expect(across(field)).toBeGreaterThanOrEqual(5);
    expect(across(paint(bench, struts, 2)) / across(field)).toBeCloseTo(2, 0);
    // And never a hair, however little is asked.
    expect(across(paint(bench, struts, 0.01))).toBeGreaterThanOrEqual(4);
  });

  it("ties on every letter that nothing had reached", () => {
    const bone = blank();
    line(bone, 4, 245, 40, 47);
    line(bone, 4, 10, 14, 146);
    const struts = toStruts(bench, bone);
    expect(struts.bridges).toBe(3);
    expect(pieces(withLetters(paint(bench, struts, 1)))).toBe(1);
  });
});

describe("the finished plate", () => {
  it("sags as far as it may and no further, on two grids", { timeout: 120_000 }, () => {
    const news = [...createGrower()(job())];
    const done = news[news.length - 1] as Extract<BoneNews, { type: "done" }>;
    expect(done.type).toBe("done");
    expect(done.sag).toBeLessThanOrEqual(0.5);
    expect(done.sag).toBeGreaterThan(0.47);
    expect(done.rough / done.sag).toBeGreaterThan(0.97);
    expect(done.rough / done.sag).toBeLessThan(1.03);
    expect(done.asked).toBe(0.5);

    const floors = [...proveShape({ ...site, kilos: 5, may: 0.5, field: done.field })];
    const least = Math.max(...floors.map(({ bone }) => bone));
    expect(least).toBeGreaterThan(0.35 * done.bone);
    expect(least).toBeLessThan(done.bone);
  });

  it("says when not even a solid sheet would do", { timeout: 120_000 }, () => {
    const news = createGrower()(job({ kilos: 12, may: 0.05 }));
    const { value } = news.next() as { value: Extract<BoneNews, { type: "never" }> };
    expect(value.type).toBe("never");
    const solid = createBench(site, WIDE);
    const least = sagOf(solid, new Float64Array(WIDE * HIGH).fill(1)) * unit(12);
    expect(value.sag).toBeCloseTo(least, 6);
    const rest = [...news];
    const done = rest[rest.length - 1] as Extract<BoneNews, { type: "done" }>;
    // Then it names what it was grown for instead, and keeps to that.
    expect(done.asked).toBeGreaterThan(1.5 * least);
    expect(done.sag).toBeLessThanOrEqual(done.asked);
  });
});

describe("the floor", () => {
  const bench = createBench(site, 64);
  const { nx, ny, plate, given, springs, weight } = bench;
  const area = (shape: Float64Array) => shape.reduce((sum, s, i) => sum + s - given[i], 0);

  it("is under every plate one can think of", { timeout: 60_000 }, () => {
    const next = random(11);
    for (let trial = 0; trial < 12; trial++) {
      // Bone at random: noise, blurred and cut at a random level.
      const noise = Float64Array.from({ length: nx * ny }, next);
      const soft = new Float64Array(nx * ny);
      createBlur(nx, ny, 3 + 3 * next()).blur(noise, soft);
      const shape = edged(soft, 0.42 + 0.1 * next()).map((s, i) =>
        Math.max(given[i], s > 0.5 ? 1 : 0),
      );
      const sag = sagOf(bench, shape);
      let best = 0;
      for (const bone of floor(bench, shape, sag, 6)) best = Math.max(best, bone);
      expect(best).toBeLessThanOrEqual(area(shape) * (1 + 1e-6));
    }
  });

  it("holds for any way to move, however wild", () => {
    const next = random(5);
    const solid = new Float64Array(nx * ny).fill(1);
    const sag = sagOf(bench, solid) * 1.5;
    // A plate that sags this far, by the grower's own count.
    let last = { share: 1 };
    for (const now of grow(bench, sag, new Float64Array(nx * ny).fill(0.6), 0.6, {
      rounds: 30,
      from: 1,
      to: 10,
    }))
      last = now;
    const room = given.reduce((sum, g) => sum + 1 - g, 0);
    for (let trial = 0; trial < 5; trial++) {
      const u = plate.field();
      for (let y = 0; y <= ny; y++)
        for (let x = 0; x <= nx; x++) {
          u[plate.at(x, y)] = next() - 0.5;
          u[plate.at(x, y) + 1] = next() - 0.5 - x / 8;
        }
      expect(leastBone(bench, u, sag)).toBeLessThan(last.share * room);
    }
  });

  it("is under a plain column too, though the grids differ", { timeout: 60_000 }, () => {
    // The weight stands right above a foot, off the lines of the coarser grid, on a column as wide as they are.
    for (const y of [13, 21, 45]) {
      const column: Site = {
        letters: new Float32Array(WIDE * HIGH),
        weight: { x: 130, y },
        feet: [
          { x: 130, y: 3 },
          { x: 30, y: 3 },
        ],
      };
      const field = new Float64Array(WIDE * HIGH);
      for (let j = 0; j < y + 3; j++) for (let i = 125; i < 135; i++) field[j * WIDE + i] = 1;
      const fine = createBench(column, 512);
      const sag = sagOf(fine, cut(field, WIDE, fine)) * unit(5);
      // The column, and the pad of the foot that is not used.
      const bone = 10 * (y + 3) + 60;
      const plate = { ...column, kilos: 5, may: sag, field: Float32Array.from(field) };
      const least = Math.max(...[...proveShape(plate)].map((f) => f.bone));
      expect(least).toBeLessThanOrEqual(bone);
      expect(least).toBeGreaterThan(0.5 * bone);
    }
  });

  it("asks one question on every grid", () => {
    const odd: Site = { ...site, weight: { x: 238.4, y: 45.7 }, feet: [{ x: 7.3, y: 21.9 }] };
    for (const nx of [64, 128, 256]) {
      const at = createBench(odd, nx);
      expect(at.weight.reduce((a, b) => a + b, 0)).toBeCloseTo(-1, 9);
      let lever = 0;
      for (let y = 0; y <= at.ny; y++)
        for (let x = 0; x <= nx; x++) lever -= (at.weight[at.plate.at(x, y) + 1] * x) / at.mm;
      expect(lever).toBeCloseTo(238.4, 6);
      const hold = at.springs.reduce((sum, s) => sum + s.hold, 0);
      expect(hold).toBeCloseTo(100, 9);
      const middle = at.springs.reduce((sum, s) => sum + (s.hold * s.y) / at.mm, 0) / hold;
      expect(middle).toBeCloseTo(21.9, 6);
      const pads = at.given.reduce((sum, g, i) => sum + g - at.letters[i], 0) / at.mm ** 2;
      expect(pads).toBeCloseTo(120, 4);
    }
  });

  it("is never found when no amount would do", () => {
    const solid = new Float64Array(nx * ny).fill(1);
    const u = plate.field();
    const least = sagOf(bench, solid, u);
    expect(leastBone(bench, u, least * 0.5)).toBe(Infinity);
    expect(springs.length).toBeGreaterThan(0);
    expect(work(weight, u)).toBeCloseTo(least, 9);
  });
});

it("cuts an outline into shares of cells, on any grid", () => {
  const field = new Float64Array(WIDE * HIGH);
  // A half plane: the edge lies where the field is a half.
  for (let y = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++) field[y * WIDE + x] = (x + 0.5) / WIDE;
  const none: Site = {
    letters: new Float32Array(WIDE * HIGH),
    weight: { x: 250, y: 20 },
    feet: [{ x: 250, y: 8 }],
  };
  for (const nx of [64, 128, 256]) {
    const bench = createBench(none, nx);
    const shape = cut(field, WIDE, bench);
    const row = shape.subarray(((nx * 5) / 8 / 2) * nx, ((nx * 5) / 8 / 2 + 1) * nx);
    expect(row[nx / 4]).toBe(0);
    expect(row[(3 * nx) / 4]).toBe(1);
    expect(row.reduce((a, b) => a + b, 0) / nx).toBeCloseTo(0.5, 2);
  }
  expect(regrid(field, WIDE, 64)[10]).toBeCloseTo(10.5 / 64, 6);
});
