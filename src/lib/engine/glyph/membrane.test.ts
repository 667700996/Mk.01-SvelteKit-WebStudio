import { describe, expect, it } from "vitest";
import { apply } from "../ground/envelope";
import { countBelow, discover, modes, type Level, type Membrane } from "./membrane";
import { solveSkins } from "./skins";
import { polygonLevel, twins, type Point } from "./twins";

const { PI } = Math;
/** One shape on a grid with `fine` cells to its unit, and its lowest λ in those units. */
function solve(shape: Level, across: number, down: number, fine: number, wanted: number) {
  const at: Level = (x, y) => shape((x - 2.37) / fine, (y - 2.41) / fine);
  const [skin] = discover(at, Math.ceil(across * fine) + 6, Math.ceil(down * fine) + 6);
  const found = modes(skin, wanted);
  return { skin, found, values: Array.from(found.values, (value) => value * fine * fine) };
}
const off = (got: number, truth: number) => Math.abs(got / truth - 1);

const square: Level = (x, y) => Math.min(x, 1 - x, y, 1 - y);
const disc: Level = (x, y) => 1 - Math.hypot(x - 1, y - 1);
const corner: Level = (x, y) => Math.min(x, 2 - x, y, 2 - y, Math.max(1 - x, 1 - y));

describe("the drum equation", () => {
  it("gives a square its pitches, equal pairs included", () => {
    const truth = Array.from({ length: 100 }, (_, i) => {
      const [m, n] = [(i % 10) + 1, Math.floor(i / 10) + 1];
      return PI * PI * (m * m + n * n);
    }).sort((a, b) => a - b);
    const { values, found } = solve(square, 1, 1, 64, 20);
    expect(off(values[0], truth[0])).toBeLessThan(1e-3);
    values.forEach((value, i) => expect(off(value, truth[i])).toBeLessThan(6e-3));
    expect(found.counted).toBe(values.length);
    expect(found.residual).toBeLessThan(1e-6);
  });

  it("gives a disc the zeros of the Bessel functions, to second order", () => {
    // j₀₁, j₁₁ twice, j₂₁ twice, j₀₂
    const zeros = [2.404825557695773, 3.831705970207512, 3.831705970207512];
    zeros.push(5.135622301840683, 5.135622301840683, 5.520078110286311);
    const error = [14, 28].map((fine) => {
      const { values } = solve(disc, 2, 2, fine, 6);
      zeros.forEach((zero, i) => expect(off(values[i], zero * zero)).toBeLessThan(0.02));
      return off(values[0], zeros[0] ** 2);
    });
    expect(Math.log2(error[0] / error[1])).toBeGreaterThan(1.8);
  });

  it("copes with a corner that points inwards, where the skin has a kink", () => {
    // Fox, Henrici and Moler, 1967; the digits are from later work on their method.
    const { values } = solve(corner, 2, 2, 40, 1);
    expect(off(values[0], 9.6397238440219)).toBeLessThan(4e-3);
  });

  it("counts exactly how many pitches lie below any other", () => {
    // Against a dense solver that shares nothing with it: Jacobi rotations.
    const blob: Level = (x, y) => 1 - Math.hypot(x - 1.1, (y - 1) * 1.3) + 0.3 * Math.sin(5 * x);
    const { skin } = solve(blob, 2.6, 2, 6, 1);
    const all = jacobi(skin);
    for (let k = 0; k < all.length - 1; k++) {
      const [a, b] = [all[k], all[k + 1]];
      if (b - a > 1e-9) expect(countBelow(skin, (a + b) / 2)).toBe(k + 1);
    }
    modes(skin, 12).values.forEach((value, k) => expect(off(value, all[k])).toBeLessThan(1e-7));
  });
});

/** ‖Aφ − λφ‖ / λ, worked out again from the matrix. */
function residual(skin: Membrane, shape: ArrayLike<number>, value: number) {
  const x = Float64Array.from(shape);
  const length = Math.hypot(...x);
  return Math.hypot(...apply(skin, x).map((y, i) => y - value * x[i])) / length / value;
}

describe("shapes that are hard on Lanczos", () => {
  it("finds the modes of a long bar, whose pitches crowd together", () => {
    const bar: Level = (x, y) => Math.min(x - 1.3, 340.3 - x, y - 1.6, 3.8 - y);
    const [skin] = discover(bar, 344, 7);
    const { values, shapes, counted } = modes(skin, 40);
    expect(values.length).toBeGreaterThanOrEqual(40);
    expect(counted).toBe(values.length);
    shapes.forEach((shape, k) => expect(residual(skin, shape, values[k])).toBeLessThan(1e-6));
  });

  it("finds as many as the count says there are, on a comb of twenty equal teeth", () => {
    const comb: Level = (x, y) =>
      Math.max(
        Math.min(x - 1.5, 121.5 - x, y - 1.5, 5.5 - y),
        Math.min(x - 1.5, 121.5 - x, y - 1.5, 30.5 - y, 1.6 - Math.abs(((x - 1.5) % 6) - 3)),
      );
    const [skin] = discover(comb, 124, 33);
    const { values, counted } = modes(skin, 40);
    expect(values.length).toBeGreaterThanOrEqual(40);
    expect(counted).toBe(values.length);
    // The same count, taken in the middle of the gap above the last of them.
    const [next] = modes(skin, values.length + 1).values.slice(values.length);
    expect(countBelow(skin, (values[values.length - 1] + next) / 2)).toBe(values.length);
  });
});

describe("two drums that sound the same", () => {
  const spectrum = (points: Point[], fine: number, wanted: number) => {
    const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
    const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
    const level = polygonLevel(points);
    const [w, h] = [Math.max(...xs) - x0, Math.max(...ys) - y0];
    return solve((x, y) => fine * level(x + x0, y + y0), w, h, fine, wanted).values;
  };
  const [a, b] = twins.map((points) => spectrum(points, 30, 25));

  it("are different shapes", () => {
    /** Without the points where the outline goes straight on. */
    const corners = (points: Point[]) =>
      points.filter(([x, y], i) => {
        const [[ax, ay], [bx, by]] = [points.at(i - 1)!, points[(i + 1) % points.length]];
        return Math.abs((x - ax) * (by - y) - (y - ay) * (bx - x)) > 1e-9;
      });
    /** Side lengths and turns, read from every corner and in both directions. */
    const readings = (points: Point[]) =>
      [points, [...points].reverse()].flatMap((path) => {
        const n = path.length;
        const signs = path.map((q, i) => {
          const [p, r] = [path[(i + n - 1) % n], path[(i + 1) % n]];
          const [ax, ay, bx, by] = [q[0] - p[0], q[1] - p[1], r[0] - q[0], r[1] - q[1]];
          const turn = Math.atan2(Math.abs(ax * by - ay * bx), ax * bx + ay * by);
          return [Math.hypot(ax, ay).toFixed(3), turn.toFixed(3)].join();
        });
        return signs.map((_, i) => [...signs.slice(i), ...signs.slice(0, i)].join(" "));
      });
    const [first, second] = twins.map(corners);
    expect(readings(first.map(([x, y]) => [3 - y, x + 1] as const))).toContain(readings(first)[0]);
    expect(readings(second)).not.toContain(readings(first)[0]);
  });

  it("have the same pitches, and the published ones", () => {
    a.forEach((value, i) => expect(off(value, b[i])).toBeLessThan(2e-3));
    // Driscoll (1997), for tiles with legs of 2: four times the area, a quarter of the λ.
    const published = [2.5379439998, 3.6555097135, 5.1755593562, 6.5375574438, 7.2480778626];
    published.forEach((value, i) => expect(off(a[i] / 4, value)).toBeLessThan(4e-3));
  });

  it("which a rectangle of the same area and outline does not", () => {
    // Weyl's law hears area and outline, so only the rest of the shape is left to differ.
    const [area, around] = [3.5, outlineOf(twins[0])];
    expect(outlineOf(twins[1])).toBeCloseTo(around, 9);
    const long = around / 4 + Math.sqrt((around / 4) ** 2 - area);
    const high = area / long;
    const box = Array.from({ length: 400 }, (_, i) => {
      const [m, n] = [(i % 20) + 1, Math.floor(i / 20) + 1];
      return PI * PI * ((m / long) ** 2 + (n / high) ** 2);
    }).sort((p, q) => p - q);
    expect(Math.max(...a.map((value, i) => off(value, box[i])))).toBeGreaterThan(0.01);
  });
});

it("takes a picture of letters apart into skins, left to right", () => {
  const [width, height, finer] = [60, 30, 4];
  const alpha = new Uint8Array(width * height * finer * finer);
  const paint = (x0: number, x1: number) => {
    for (let y = 20; y < 100; y++) alpha.fill(255, y * 240 + x0, y * 240 + x1);
  };
  paint(20, 100);
  paint(130, 210);
  const skins = [...solveSkins({ alpha, width, height, finer, wanted: 40 })].filter(
    (news) => news.type === "skin",
  );
  expect(skins.map(({ index, count }) => [index, count])).toEqual([
    [0, 2],
    [1, 2],
  ]);
  for (const { values, shapes, cells, counted } of skins) {
    expect(shapes.length).toBe(values.length * cells.length);
    expect(counted).toBe(values.length);
    // Twenty cells a side: the outline sits where the opacity is a half, also between cells.
    expect(off(values[0], (2 * PI * PI) / 400)).toBeLessThan(5e-3);
  }
  // Each shape of the first is a mode of a box solved on its own, as exact as a Float32Array.
  const [{ values, shapes, cells }] = skins;
  const [box] = discover((x, y) => Math.min(x - 4.5, 24.5 - x, y - 4.5, 24.5 - y), 30, 30);
  values.forEach((value, k) => {
    const shape = shapes.subarray(k * cells.length, (k + 1) * cells.length);
    expect(residual(box, shape, value)).toBeLessThan(1e-4);
  });
});

function outlineOf(points: Point[]) {
  return points.reduce((sum, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return sum + Math.hypot(u - x, v - y);
  }, 0);
}

/** All eigenvalues of the matrix, written out in full. */
function jacobi(skin: Membrane) {
  const n = skin.size;
  const A = Array.from({ length: n }, (_, i) => {
    const unit = new Float64Array(n);
    unit[i] = 1;
    return apply(skin, unit);
  });
  for (let sweep = 0; sweep < 14; sweep++)
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-15) continue;
        const theta = 0.5 * Math.atan2(2 * A[p][q], A[p][p] - A[q][q]);
        const [c, s] = [Math.cos(theta), Math.sin(theta)];
        for (let k = 0; k < n; k++) {
          const [x, y] = [A[p][k], A[q][k]];
          A[p][k] = c * x + s * y;
          A[q][k] = c * y - s * x;
        }
        for (let k = 0; k < n; k++) {
          const [x, y] = [A[k][p], A[k][q]];
          A[k][p] = c * x + s * y;
          A[k][q] = c * y - s * x;
        }
      }
  return A.map((row, i) => row[i]).sort((x, y) => x - y);
}
