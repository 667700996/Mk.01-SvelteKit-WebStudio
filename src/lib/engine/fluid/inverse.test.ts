import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { createField, Reference, type Field } from "./reference";
import {
  barCoverage,
  barRadius,
  createBasis,
  inverseDefaults,
  schedule,
  type InverseParams,
} from "./spectral";

const params: InverseParams = { ...inverseDefaults, steps: 5, coarse: 1.2, fine: 0.4 };
const W = 20;
const H = 14;
const random = mulberry32(7);
const noise = (n: number, scale = 1) =>
  Float64Array.from({ length: n }, () => (random() * 2 - 1) * scale);
const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};
const dotField = (a: Field, b: Field) => a.reduce((sum, plane, c) => sum + dot(plane, b[c]), 0);
const noiseField = (scale = 1) => createField(W * H).map((p) => noise(p.length, scale)) as Field;

describe("sine and cosine bases", () => {
  it("are orthonormal: transforming there and back changes nothing", () => {
    const { n, cos, sin } = createBasis(17);
    for (let a = 0; a < n; a++)
      for (let b = 0; b < n; b++) {
        const row = (m: Float64Array, k: number) => m.subarray(k * n, k * n + n);
        expect(dot(row(cos, a), row(cos, b))).toBeCloseTo(a === b ? 1 : 0, 12);
        expect(dot(row(sin, a), row(sin, b))).toBeCloseTo(a === b && a > 0 ? 1 : 0, 12);
      }
  });
});

describe("pressure projection", () => {
  const solver = new Reference(W, H, { ...params, viscosity: 0 });
  const project = (f: Field) => solver.transform(solver.filter(solver.transform(f), 0, null), true);

  it("leaves no divergence, and projecting twice is projecting once", () => {
    const once = solver.filter(solver.transform(noiseField()), 0, null);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        expect(Math.abs((x / W) * once[0][i] + (y / H) * once[1][i])).toBeLessThan(1e-12);
      }
    const field = project(noiseField());
    project(field).forEach((plane, c) =>
      plane.forEach((value, i) => expect(value).toBeCloseTo(field[c][i], 12)),
    );
  });

  it("is its own transpose, which is what lets one shader run both ways", () => {
    const [a, b] = [noiseField(), noiseField()];
    expect(dotField(project(a), b)).toBeCloseTo(dotField(a, project(b)), 10);
  });
});

describe("advection", () => {
  it("scatter is the exact transpose of gather, walls included", () => {
    const solver = new Reference(W, H, params);
    const flow = noiseField(6); // six cells a step: many traces end against a wall
    for (let trial = 0; trial < 5; trial++) {
      const [q, lambda] = [noise(W * H), noise(W * H)];
      expect(dot(solver.gather(q, flow), lambda)).toBeCloseTo(
        dot(q, solver.scatter(lambda, flow)),
        10,
      );
    }
  });
});

describe("the adjoint of the whole flow", () => {
  const solver = new Reference(W, H, params);
  const blob = (cx: number, cy: number) =>
    Float64Array.from({ length: W * H }, (_, i) =>
      Math.exp(-(((i % W) - cx) ** 2 + (Math.floor(i / W) - cy) ** 2) / 9),
    );
  const problem = { width: W, height: H, ink: blob(6, 7), target: blob(13, 6) };
  const forces = Array.from({ length: params.steps }, () => noise(2 * W * H, 0.6));
  const J = (f: Float64Array[]) =>
    solver.loss(solver.forward(problem.ink, f).ink, problem.target).value;

  it("agrees with finite differences to six digits in twelve random directions", () => {
    const { gradient } = solver.gradient(problem, forces);
    for (let trial = 0; trial < 12; trial++) {
      const direction = forces.map((f) => noise(f.length));
      const h = 1e-6;
      const move = (s: number) => forces.map((f, k) => f.map((v, i) => v + s * direction[k][i]));
      const measured = (J(move(h)) - J(move(-h))) / (2 * h);
      const predicted = gradient.reduce((sum, g, k) => sum + dot(g, direction[k]), 0);
      expect(Math.abs(measured - predicted) / Math.abs(measured)).toBeLessThan(1e-6);
    }
  });

  it("finds forces that carry the ink to its target", () => {
    const plan = { ...params, attempts: 40, rate: 0.15 };
    const f = forces.map((x) => new Float64Array(x.length));
    const momentum = f.map((x) => new Float64Array(x.length));
    const scale = f.map(() => 0);
    const first = J(f);
    for (let i = 0; i < plan.attempts; i++) {
      const { gradient } = solver.gradient(problem, f);
      gradient.forEach((g, k) => {
        scale[k] = 0.99 * scale[k] + (0.01 * dot(g, g)) / (W * H);
        const step = schedule(plan, i) / Math.sqrt(scale[k] / (1 - 0.99 ** (i + 1)) + 1e-12);
        g.forEach((v, j) => {
          momentum[k][j] = 0.9 * momentum[k][j] + 0.1 * v;
          f[k][j] -= (step * momentum[k][j]) / (1 - 0.9 ** (i + 1));
        });
      });
    }
    expect(J(f)).toBeLessThan(first / 20);
  });
});

describe("the bar of ink", () => {
  it("holds as much ink as the word it will become", () => {
    for (const mass of [0, 40, 300, 700]) {
      const [w, h, half] = [64, 40, 26];
      const radius = barRadius(w, h, half, mass);
      let sum = 0;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          sum += barCoverage(x - (w - 1) / 2, y - (h - 1) / 2, half, radius);
      expect(sum).toBeCloseTo(mass, 3);
    }
  });
});
