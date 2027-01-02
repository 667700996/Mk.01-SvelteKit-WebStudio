import { describe, expect, it } from "vitest";
import { delaunay, meshed, type Mesh, type Point, twice } from "./mesh";
import { loops } from "./outline";

const ring = (r: number, n: number, way: 1 | -1): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (way * 2 * Math.PI * i) / n;
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  });
const notch: Point[] = [
  [0, 0],
  [90, 0],
  [90, 30],
  [30, 30],
  [30, 120],
  [0, 120],
];
const areaOf = (mesh: Mesh) =>
  mesh.triangles.reduce(
    (sum, t) => sum + twice(mesh.points[t[0]], mesh.points[t[1]], mesh.points[t[2]]) / 2,
    0,
  );
const longest = (mesh: Mesh, [a, b, c]: readonly number[]) =>
  Math.max(
    ...[
      [a, b],
      [b, c],
      [c, a],
    ].map(([p, q]) =>
      Math.hypot(mesh.points[p][0] - mesh.points[q][0], mesh.points[p][1] - mesh.points[q][1]),
    ),
  );

describe("triangles for a flat shape", () => {
  it("joins points so that none lies in the circle of three others", () => {
    const points = Array.from(
      { length: 60 },
      (_, i): Point => [100 * ((i * 0.754877666) % 1), 100 * ((i * 0.569840291) % 1)],
    );
    const all = delaunay(points);
    for (const [a, b, c] of all) {
      const [p, q, r] = [points[a], points[b], points[c]];
      const d = 2 * twice(p, q, r);
      const square = ([x, y]: Point) => x * x + y * y;
      const x =
        (square(p) * (q[1] - r[1]) + square(q) * (r[1] - p[1]) + square(r) * (p[1] - q[1])) / d;
      const y =
        (square(p) * (r[0] - q[0]) + square(q) * (p[0] - r[0]) + square(r) * (q[0] - p[0])) / d;
      const reach = Math.hypot(p[0] - x, p[1] - y);
      points.forEach((s) => expect(Math.hypot(s[0] - x, s[1] - y)).toBeGreaterThan(reach - 1e-9));
    }
    // As many as Euler says, for the hull that they have.
    const sides = new Map<string, number>();
    for (const t of all)
      t.forEach((p, i) => {
        const key = [p, t[(i + 1) % 3]].sort((u, v) => u - v).join();
        sides.set(key, (sides.get(key) ?? 0) + 1);
      });
    const hull = [...sides.values()].filter((count) => count === 1).length;
    expect(all.length).toBe(2 * points.length - 2 - hull);
  });

  it("fills a shape with a notch, and nothing else", () => {
    const mesh = meshed([notch], 12)!;
    expect(areaOf(mesh)).toBeCloseTo(90 * 30 + 30 * 90, 6);
    for (const [a, b, c] of mesh.triangles)
      expect(twice(mesh.points[a], mesh.points[b], mesh.points[c])).toBeGreaterThan(0);
  });

  it("leads the line round a notch where that is asked for, and leaves every other corner", () => {
    const mesh = meshed([notch], 12, [], 6)!;
    // Behind a curve that leaves both sides 6 before the corner lies a sixth of the square of that, and
    // a little more, as the triangles keep to it with a few sides only.
    const more = areaOf(mesh) - (90 * 30 + 30 * 90);
    expect(more).toBeGreaterThan(6);
    expect(more).toBeLessThan(9);
    const has = ([x, y]: Point) => mesh.points.some(([u, v]) => Math.hypot(u - x, v - y) < 1e-9);
    expect(notch.filter((p) => !has(p))).toEqual([[30, 30]]);
    // Two notches side by side, a hair from one another, are led round as well: part of a 네.
    const stroke: Point[] = [
      [34, 172],
      [33.9, 119],
      [33.5, 118.6],
      [0, 118.6],
      [0, 96.8],
      [33.5, 96.8],
      [33.9, 96.5],
      [33.9, 0],
      [59, 0],
      [59, 172],
    ];
    const plain = areaOf(meshed([stroke], 8)!);
    expect(areaOf(meshed([stroke], 8, [], 4)!)).toBeGreaterThan(plain);
    expect(areaOf(meshed([stroke], 8, [], 4)!)).toBeLessThan(plain + 20);
  });

  it("is fine in the notch and where it is asked to be, and coarse elsewhere", () => {
    const mesh = meshed([notch], 12, [[0, 120]])!;
    const at = ([x, y]: Point) =>
      mesh.triangles
        .filter((t) =>
          t.slice(0, 3).some((p) => mesh.points[p][0] === x && mesh.points[p][1] === y),
        )
        .map((t) => longest(mesh, t));
    const coarse = Math.min(...at([90, 0]));
    expect(Math.max(...at([30, 30]))).toBeLessThan(0.7 * coarse);
    expect(Math.max(...at([0, 120]))).toBeLessThan(0.9 * coarse);
  });

  it("finds its way between two sides that nearly touch", () => {
    const slit: Point[] = [
      [0, 0],
      [60, 0],
      [60, 20],
      [20, 20],
      [20, 20.5],
      [85, 20.5],
      [85, 40.5],
      [0, 40.5],
    ];
    expect(areaOf(meshed([slit], 16)!)).toBeCloseTo(60 * 20 + 20 * 0.5 + 85 * 20, 6);
  });

  it("keeps a round shape round, hole and all, with the rim in one piece", () => {
    const mesh = meshed([ring(45, 90, 1), ring(20, 60, -1)], 14)!;
    const next = new Map(mesh.rim.map(([from, , to]) => [from, to]));
    expect(next.size).toBe(mesh.rim.length);
    expect(new Set(next.values()).size).toBe(mesh.rim.length);
    for (const [, middle] of mesh.rim) {
      const [x, y] = mesh.points[middle];
      const r = Math.hypot(x - 50, y - 50);
      expect(Math.min(Math.abs(r - 45), Math.abs(r - 20))).toBeLessThan(0.25);
    }
  });

  it("bends no triangle so far that it folds, however small and round the shape is", () => {
    // A full stop as it is traced from its pixels, with its top cut off for a clamp.
    const wide = 84;
    const ink = Uint8Array.from({ length: wide ** 2 }, (_, i) => {
      const [x, y] = [i % wide, Math.floor(i / wide)];
      return y > 9 && Math.hypot(x - 42, y - 42) < 37.5 ? 255 : 0;
    });
    const top = (wide - 9.5) / 2;
    const dot = loops(ink, wide, wide)[0].map(([x, y]): Point => {
      const up = (wide - y) / 2;
      return [x / 2, up > top - 0.6 ? top : up];
    });
    const ends = dot.filter(
      ([, y], i) => y === top && dot.at(i - 1)![1] !== dot[(i + 1) % dot.length][1],
    );
    for (let size = 9; size < 14; size += 0.1) {
      const { points, triangles } = meshed([dot], size, ends)!;
      for (const [a, b, c, ab, bc, ca] of triangles)
        for (const [p, q, r, next, last] of [
          [a, b, c, ab, ca],
          [b, c, a, bc, ab],
          [c, a, b, ca, bc],
        ].map((six) => six.map((i) => points[i]))) {
          // How the sides leave the corner p.
          const [ux, uy] = [0, 1].map((i) => 4 * next[i] - 3 * p[i] - q[i]);
          const [vx, vy] = [0, 1].map((i) => 4 * last[i] - 3 * p[i] - r[i]);
          expect(ux * vy - uy * vx).toBeGreaterThan(0);
        }
    }
  });

  it("puts a corner back that was cut off when it was traced", () => {
    const traced = notch.flatMap(([x, y], i): Point[] => {
      const [[a, b], [c, d]] = [notch.at(i - 1)!, notch[(i + 1) % notch.length]];
      const to = (u: number, v: number): Point => {
        const long = Math.hypot(u - x, v - y);
        return [x + (0.3 * (u - x)) / long, y + (0.3 * (v - y)) / long];
      };
      return [to(a, b), to(c, d)];
    });
    const mesh = meshed([traced], 12)!;
    for (const [x, y] of notch)
      expect(Math.min(...mesh.points.map(([u, v]) => Math.hypot(u - x, v - y)))).toBeLessThan(1e-6);
  });

  it.each([
    ["with room", 12],
    ["hardly wider than one triangle", 30],
  ])("gives every corner two triangles to bend with, in a shape %s", (_, size) => {
    const mesh = meshed([notch], size)!;
    const own = new Set(mesh.rim.flatMap(([a, , b]) => [`${a},${b}`]));
    const ears = mesh.triangles.filter(
      ([a, b, c]) =>
        [`${a},${b}`, `${b},${c}`, `${c},${a}`].filter((side) => own.has(side)).length > 1,
    );
    expect(ears).toEqual([]);
  });
});
