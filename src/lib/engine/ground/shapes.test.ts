import { describe, expect, it } from "vitest";
import { solve } from "./linear";
import type { Point } from "./planar";
import { bar, disc, skin } from "./shapes";
import { sheetOf } from "./sheet";

const area = (points: readonly Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    return sum + (x * v - u * y) / 2;
  }, 0);
const far = ([x, y]: Point, [u, v]: Point) => Math.hypot(x - u, y - v);

describe("flat shapes", () => {
  it("run to the left around what is inside, and are as large as they should be", () => {
    // Their corners lie on the true edge, so a little is missing, and nothing is too much.
    for (const [shape, size] of [
      [disc([3, 4], 10), 100 * Math.PI],
      [bar([0, 0], [30, 40], 5), 50 * 10 + 25 * Math.PI],
    ] as const) {
      expect(area(shape)).toBeLessThan(size);
      expect(area(shape)).toBeGreaterThan(0.99 * size);
    }
  });

  it("keep their distance from a bar's line all the way round", () => {
    const [a, b]: Point[] = [
      [-7, 2],
      [20, 11],
    ];
    for (const p of bar(a, b, 4)) {
      const along =
        ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / far(a, b) ** 2;
      const share = Math.min(1, Math.max(0, along));
      const foot: Point = [a[0] + share * (b[0] - a[0]), a[1] + share * (b[1] - a[1])];
      expect(far(p, foot)).toBeCloseTo(4, 9);
    }
  });

  it("have one skin around several places, with none of it pressed in", () => {
    const places: Point[] = [
      [0, 0],
      [40, 0],
      [20, 5],
      [20, 30],
    ];
    const plate = skin(places, 6);
    plate.forEach((p, i) => {
      const [q, r] = [plate[(i + 1) % plate.length], plate[(i + 2) % plate.length]];
      const bend = (q[0] - p[0]) * (r[1] - q[1]) - (q[1] - p[1]) * (r[0] - q[0]);
      expect(bend).toBeGreaterThanOrEqual(-1e-9);
      // The place in the middle has no part in it.
      expect(far(p, places[2])).toBeGreaterThan(6 + 1e-3);
      expect(Math.min(...places.map((place) => far(p, place)))).toBeCloseTo(6, 9);
    });
  });
});

describe("a sheet of parts", () => {
  const square: Point[] = [
    [0, 0],
    [150, 0],
    [150, 20],
    [0, 20],
  ];
  const part = (title: string) => ({ title, points: square, holes: [], note: "" });

  it("puts no part on another, and starts a new row when one is full", () => {
    const drawing = sheetOf("All", ["One", "Two", "Three", "Four"].map(part), []);
    const places = [...drawing.matchAll(/translate\(([\d.]+) ([\d.]+)\)/g)].map(
      ([, x, y]): Point => [Number(x), Number(y)],
    );
    expect(places).toHaveLength(4);
    places.forEach(([x, y], i) => {
      for (const [u, v] of places.slice(0, i))
        expect(Math.abs(x - u) >= 150 || Math.abs(y - v) >= 20).toBe(true);
    });
    expect(new Set(places.map(([, y]) => y)).size).toBe(2);
    const [, width, height] = /width="([\d.]+)mm" height="([\d.]+)mm"/.exec(drawing)!.map(Number);
    for (const [x, y] of places) {
      expect(x + 150).toBeLessThan(width);
      expect(y).toBeLessThan(height);
    }
  });

  it("writes names as they are, whatever is in them", () => {
    expect(sheetOf("<A & B>", [part("a<b")], ["&"])).toContain(
      "<title>&#60;A &#38; B&#62;</title>",
    );
  });
});

describe("linear equations", () => {
  it("are solved though the first number of all is nought", () => {
    const rows = [
      [0, 2, 1],
      [1, -1, 3],
      [4, 0, -2],
    ];
    const want = [3, -1, 2];
    const right = rows.map((row) => row.reduce((sum, v, i) => sum + v * want[i], 0));
    solve(rows, right).forEach((v, i) => expect(v).toBeCloseTo(want[i], 12));
  });
});
