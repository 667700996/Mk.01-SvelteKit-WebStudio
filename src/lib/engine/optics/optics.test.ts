import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { cosineTransform, inverseCosineTransform, soften, solvePoisson } from "./cosine";
import { designLens, type LensNews, scattered } from "./design";
import { glassDefaults, PANE, paneFile, type Glass } from "./glass";
import { correlation, refract, shapeLens, shrink, trace } from "./lens";
import { type Look, lookAt } from "./look";
import { createLift, createMelt } from "./moves";
import { cTransform, normalise, pushForward, transport } from "./transport";

const noise = (n: number, seed = 1) => {
  const random = mulberry32(seed);
  return Float64Array.from({ length: n }, () => random() - 0.5);
};

/** Blocks and a ring: straight edges, a corner and a curve. */
const sign = (width: number, height: number) =>
  Float32Array.from({ length: width * height }, (_, i) => {
    const x = ((i % width) + 0.5) / height;
    const y = (Math.floor(i / width) + 0.5) / height;
    const bar = Math.abs(x - 0.45) < 0.09 && Math.abs(y - 0.5) < 0.28;
    const foot = Math.abs(x - 0.62) < 0.2 && Math.abs(y - 0.3) < 0.08;
    const ring = Math.abs(Math.hypot(x - 1.4, y - 0.5) - 0.2) < 0.07;
    return Number(bar || foot || ring);
  });

describe("the cosine transform", () => {
  it("is the sum it stands for", () => {
    const [w, h] = [8, 4];
    const field = noise(w * h);
    const fast = field.slice();
    cosineTransform(fast, w, h);
    const slow = Array.from(fast, (_, at) => {
      const [k, l] = [at % w, Math.floor(at / w)];
      let sum = 0;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          sum +=
            field[y * w + x] *
            Math.cos((Math.PI * k * (x + 0.5)) / w) *
            Math.cos((Math.PI * l * (y + 0.5)) / h);
      return sum;
    });
    // Whatever the scale, it is one scale.
    const scale = fast[0] / slow[0];
    fast.forEach((v, i) => expect(v).toBeCloseTo(slow[i] * scale, 10));
    inverseCosineTransform(fast, w, h);
    fast.forEach((v, i) => expect(v).toBeCloseTo(field[i], 12));
  });

  it("solves for a field whose five-point Laplacian is the one it was given", () => {
    const [w, h, side] = [32, 16, 1 / 16];
    const given = noise(w * h, 2);
    const mean = given.reduce((a, b) => a + b) / given.length;
    const u = given.slice();
    solvePoisson(u, w, h, side);
    const at = (x: number, y: number) =>
      u[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const around = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1);
        const back = (4 * at(x, y) - around) / side ** 2;
        expect(back).toBeCloseTo(given[y * w + x] - mean, 8);
      }
  });
});

describe("softening", () => {
  it("takes away what is as fine as a cell, and leaves what is not", () => {
    const [w, h] = [64, 32];
    const wave = (long: number) =>
      Float64Array.from({ length: w * h }, (_, i) =>
        Math.cos((Math.PI * ((i % w) + 0.5)) / (long / 2)),
      );
    const left = (field: Float64Array) =>
      Math.max(...soften(field, w, h, 1).map(Math.abs)) / Math.max(...field.map(Math.abs));
    expect(left(wave(4))).toBeCloseTo(Math.exp(-(Math.PI ** 2) / 8), 6);
    expect(left(wave(64))).toBeGreaterThan(0.99);
  });
});

describe("optimal transport", () => {
  it("finds the lower envelope that a search over every pair finds", () => {
    const grid = { width: 16, height: 8 };
    const phi = noise(128, 3).map((v) => v * 0.2);
    const fast = cTransform(phi, grid);
    fast.forEach((value, i) => {
      let least = Infinity;
      phi.forEach((f, j) => {
        const dx = ((i % 16) - (j % 16)) / 8;
        const dy = (Math.floor(i / 16) - Math.floor(j / 16)) / 8;
        least = Math.min(least, (dx * dx + dy * dy) / 2 - f);
      });
      expect(value).toBeCloseTo(least, 12);
    });
  });

  it("carries even light into a ramp the one way there is", () => {
    // On a line, the light left of x must be the light left of T(x): T = F⁻¹.
    const grid = { width: 128, height: 64 };
    const ramp = normalise(
      Float64Array.from({ length: 128 * 64 }, (_, i) => 0.5 + (i % 128) / 128),
    );
    let psi: Float64Array = new Float64Array();
    for (const step of transport(ramp, grid, { rounds: 24, enough: 1e-4 })) psi = step.psi;
    const row = 32 * 128;
    for (let x = 8; x < 120; x += 8) {
      const u = (x + 0.5) / 128;
      // F(t) = (t + t²) / 2 on 0…1, so F⁻¹(u) = (√(1 + 8u) − 1) / 2.
      const lands = (Math.sqrt(1 + 8 * u) - 1) / 2;
      const slope = ((psi[row + x + 1] - psi[row + x - 1]) / 2) * 64;
      expect(u - slope / 2).toBeCloseTo(lands, 2);
    }
  });

  it("loses no light, and never crosses two rays", () => {
    const grid = { width: 128, height: 64 };
    const target = normalise(Float64Array.from(sign(128, 64), (c) => 0.3 + 0.7 * c));
    let last: { psi: Float64Array; misplaced: number } = { psi: target, misplaced: 1 };
    for (const step of transport(target, grid)) last = step;
    const landed = pushForward(new Float64Array(128 * 64).fill(1), last.psi, grid);
    expect(landed.reduce((a, b) => a + b)).toBeCloseTo(128 * 64, 6);
    expect(last.misplaced).toBeLessThan(0.05);
    // x ↦ x − ∇ψ is the gradient of a convex function: it keeps left of right.
    const place = (at: number, x: number) => x - (last.psi[at + 1] - last.psi[at]) * 64 * 64;
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 126; x++)
        expect(place(y * 128 + x + 1, x + 1)).toBeGreaterThanOrEqual(place(y * 128 + x, x) - 1e-9);
  });
});

describe("the glass", () => {
  const grid = { width: 128, height: 64 };
  const coverage = sign(grid.width, grid.height);
  /** One pane for all that is asked of it here. */
  let done: LensNews[] | null = null;
  const made = () => {
    done ??= [...designLens({ coverage, ...grid, floor: 0.3, glass: glassDefaults })];
    const [lens, proof] = [done.find(({ type }) => type === "lens"), done.at(-1)];
    if (lens?.type !== "lens" || proof?.type !== "proof") throw new Error("unfinished");
    return { lens, proof };
  };

  it("bends a ray as Snell's law does, and keeps one that is too steep", () => {
    const sine = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
    const ray = (degrees: number): [number, number, number] => [
      sine(degrees),
      0,
      -Math.sqrt(1 - sine(degrees) ** 2),
    ];
    const out: [number, number, number] = [0, 0, 0];
    expect(refract(ray(30), [0, 0, 1], 1.49, out)).toBe(true);
    expect(out[0]).toBeCloseTo(1.49 * sine(30), 12);
    expect(Math.hypot(...out)).toBeCloseTo(1, 12);
    // The critical angle of acrylic is 42.2°.
    expect(refract(ray(42), [0, 0, 1], 1.49, out)).toBe(true);
    expect(refract(ray(43), [0, 0, 1], 1.49, out)).toBe(false);
  });

  it("throws light aside by a wedge as far as the wedge should", () => {
    const grid = { width: 32, height: 16 };
    const glass: Glass = { across: 32, thick: 8, index: 1.49, focus: 40 };
    const tilt = (10 * Math.PI) / 180;
    const wedge = Float64Array.from(
      { length: 512 },
      (_, i) => ((i % 32) + 0.5 - 16) * Math.tan(tilt),
    );
    // One narrow beam, down the middle.
    let turn = 0;
    const light = trace(wedge, grid, glass, { rays: 2, random: () => (turn++ % 2 ? 0.51 : 0.5) });
    const leaves = Math.asin(1.49 * Math.sin(tilt)) - tilt;
    const x = 16 + 40 * Math.tan(leaves);
    const hit = light.findIndex((l) => l > 0) % 32;
    // The underside falls away to the left, so the thick side is there, and light bends to it.
    expect([Math.floor(x), Math.floor(32 - x)]).toContain(hit);
    expect(hit).not.toBe(16);
  });

  it("writes the word that was asked for, at one height and no other", () => {
    const { lens, proof } = made();
    const { correlation: alike, landed, asked, flat, plain } = proof.proof;
    expect(alike).toBeGreaterThan(0.97);
    // The edges of the letters give a little of it away, and here a cell is a fifth of a stroke.
    expect(Math.abs(landed - asked)).toBeLessThan(0.015);
    // The plain way brings light to the letters as well, but not as much, and not in their shape.
    expect(plain!.landed).toBeGreaterThan(flat + 0.03);
    expect(plain!.landed).toBeLessThan(landed - 0.03);
    expect(plain!.correlation).toBeLessThan(alike - 0.2);

    const wanted = shrink(coverage, grid, 2);
    const glass = { ...glassDefaults, thick: lens.thick };
    const seen = (distance: number) =>
      correlation(
        shrink(
          trace(lens.relief, grid, glass, { rays: 4e5, distance, random: mulberry32(5) }),
          grid,
          2,
        ),
        wanted,
      );
    const focus = seen(glass.focus);
    expect(focus).toBeGreaterThan(seen(glass.focus * 0.4) + 0.1);
    expect(focus).toBeGreaterThan(seen(glass.focus * 2) + 0.1);
  });

  it("leaves the ground between the letters even, without the grain of the cells", () => {
    const { lens } = made();
    const glass = { ...glassDefaults, thick: lens.thick };
    const light = trace(lens.relief, grid, glass, { rays: 2e6, random: scattered() });
    // To the left of everything, and clear of its edges.
    const ground: number[] = [];
    for (let y = 8; y < 56; y++) for (let x = 4; x < 18; x++) ground.push(light[y * 128 + x]);
    const mean = ground.reduce((a, b) => a + b) / ground.length;
    const off = Math.sqrt(ground.reduce((sum, v) => sum + (v - mean) ** 2, 0) / ground.length);
    expect(off / mean).toBeLessThan(0.05);
  });

  it("is a closed solid with the thickness it says", () => {
    const grid = { width: 32, height: 16 };
    const psi = noise(512, 8).map((v) => v * 1e-3);
    const glass = { ...glassDefaults, across: 32 };
    const relief = shapeLens(psi, grid, glass);
    const view = new DataView(paneFile(relief, grid, glass));
    const count = view.getUint32(80, true);
    expect(view.byteLength).toBe(84 + 50 * count);
    const edges = new Map<string, number>();
    let volume = 0;
    for (let t = 0; t < count; t++) {
      const corners = [0, 1, 2].map((c) =>
        [0, 1, 2].map((k) => view.getFloat32(84 + 50 * t + 12 + 12 * c + 4 * k, true)),
      );
      const [a, b, c] = corners;
      volume +=
        (a[0] * (b[1] * c[2] - b[2] * c[1]) +
          a[1] * (b[2] * c[0] - b[0] * c[2]) +
          a[2] * (b[0] * c[1] - b[1] * c[0])) /
        6;
      corners.forEach((from, i) => {
        const to = corners[(i + 1) % 3];
        const [there, back] = [`${from}|${to}`, `${to}|${from}`];
        edges.set(there, (edges.get(there) ?? 0) + 1);
        edges.set(back, (edges.get(back) ?? 0) - 1);
      });
    }
    // Every edge is walked once each way: no hole, and every face looks outwards.
    expect([...edges.values()].every((n) => n === 0)).toBe(true);
    expect(volume).toBeGreaterThan(0.95 * 31 * 15 * glass.thick);
    expect(volume).toBeLessThan(1.05 * 31 * 15 * glass.thick);
  });
});

describe("the picture", () => {
  const half = [glassDefaults.across / 2, (glassDefaults.across * PANE.height) / PANE.width / 2];
  const staged = { half: half as [number, number], thick: 5, high: glassDefaults.focus };
  /** Where a point is in the picture, from −1 to 1 both ways. */
  const seen = ({ uEye, uAhead, uRight, uUp, uField, uShift }: Look, point: number[]) => {
    const to = point.map((v, i) => v - uEye[i]);
    const dot = (a: readonly number[]) => a.reduce((sum, v, i) => sum + v * to[i], 0);
    return [dot(uRight) / dot(uAhead) / uField[0], (dot(uUp) / dot(uAhead) - uShift) / uField[1]];
  };
  const corners = (z: number, x = half[0], y = half[1]) =>
    [-x, x].flatMap((u) => [-y, y].map((v) => [u, v, z]));
  const sizes = [
    [1000, 625],
    [412, 395],
  ] as const;

  it("has all of the light on the table in it, from wherever it is looked at", () => {
    for (const size of sizes)
      for (let turn = -60; turn <= 60; turn += 15)
        for (const high of [glassDefaults.focus, 2 * glassDefaults.focus])
          for (const corner of corners(0)) {
            const [x, y] = seen(lookAt({ ...staged, high, turn }, size), corner);
            expect(Math.abs(x)).toBeLessThan(1);
            expect(Math.abs(y)).toBeLessThan(1);
          }
  });
  it("gives the word room, and the glass does not stand before it", () => {
    // A word takes up to 84% of the pane across, and up to 62% of it up.
    const word = corners(0, 0.84 * half[0], 0.62 * half[1]);
    for (const size of sizes) {
      const look = lookAt({ ...staged, turn: 14 }, size);
      const across = word.map((corner) => seen(look, corner)[0]);
      expect(Math.max(...across) - Math.min(...across)).toBeGreaterThan(0.9);
      // The front edge of the pane, at the same place across.
      const edge = (share: number) =>
        seen(look, [(2 * share - 1) * half[0], -half[1], glassDefaults.focus]);
      const [left, right] = [edge(0), edge(1)];
      for (const corner of word) {
        const [x, y] = seen(look, corner);
        const share = (x - left[0]) / (right[0] - left[0]);
        expect(y).toBeLessThan(left[1] + share * (right[1] - left[1]));
      }
    }
  });
});

describe("what moves by itself", () => {
  it("lifts the glass by the clock, and lets anybody stop it", () => {
    const lift = createLift(8, 120);
    let height = lift.begin();
    expect(height).toBe(8);
    height = lift.step(height, 1000);
    expect(height).toBe(8);
    height = lift.step(height, 3250);
    expect(height).toBe(64);
    // Somebody has moved the slider.
    expect(lift.step(200, 3300)).toBe(200);
    expect(lift.going).toBe(false);
    height = lift.step(lift.begin(), 5000);
    expect(lift.step(height, 99_000)).toBe(120);
    expect(lift.going).toBe(false);
  });
  it("melts one relief into the next, and the first one into nothing", () => {
    const melt = createMelt(2);
    melt.into(Float32Array.of(1, 2), false);
    expect([...melt.shown]).toEqual([1, 2]);
    expect(melt.going).toBe(false);
    melt.into(Float32Array.of(3, 0), false);
    expect([...melt.shown]).toEqual([1, 2]);
    expect(melt.step(0.8)).toBe(true);
    expect([...melt.shown]).toEqual([2, 1]);
    melt.step(5);
    expect([...melt.shown]).toEqual([3, 0]);
    expect(melt.step(1)).toBe(false);
    melt.into(Float32Array.of(5, 5), false);
    melt.finish();
    expect([...melt.shown]).toEqual([5, 5]);
  });
});
