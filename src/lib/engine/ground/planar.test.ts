import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { type Line, plan, type Point } from "./planar";

const line = (from: Point, to: Point, kind = "line"): Line<string> => ({ from, to, kind });
const areaOf = (points: Point[], corners: number[]) =>
  corners.reduce((sum, a, i) => {
    const [p, q] = [points[a], points[corners[(i + 1) % corners.length]]];
    return sum + (p[0] * q[1] - p[1] * q[0]) / 2;
  }, 0);

describe("lines on a sheet", () => {
  // Rays from points on the rim to one point inside, all with their ends on each other.
  const random = mulberry32(11);
  const rim: Point[] = Array.from({ length: 9 }, (_, i) => [
    10 * Math.cos((2 * Math.PI * (i + 0.6 * random())) / 9),
    10 * Math.sin((2 * Math.PI * (i + 0.6 * random())) / 9),
  ]);
  const middle: Point = [1.3, -0.4];
  const sheet = plan(
    [
      ...rim.map((point, i) => line(point, rim[(i + 1) % 9], "rim")),
      ...rim.map((point) => line(point, middle)),
    ],
    ["line", "rim"],
  );

  it("counts as Euler did: points and faces are two more than edges", () => {
    expect(sheet.points.length + sheet.faces.length).toBe(sheet.edges.length + 2);
    expect(sheet.faces).toHaveLength(10);
  });

  it("walks around every face with the face on the left, and around them all the other way", () => {
    const areas = sheet.faces.map((corners) => areaOf(sheet.points, corners));
    expect(areas[0]).toBeLessThan(0);
    expect(Math.min(...areas.slice(1))).toBeGreaterThan(0);
    expect(areas.slice(1).reduce((a, b) => a + b)).toBeCloseTo(-areas[0], 9);
    for (const { from, to, left, right } of sheet.edges) {
      const follows = (corners: number[], a: number, b: number) =>
        corners.some((corner, i) => corner === a && corners[(i + 1) % corners.length] === b);
      expect(follows(sheet.faces[left], from, to)).toBe(true);
      expect(follows(sheet.faces[right], to, from)).toBe(true);
    }
  });

  it("cuts a line where another one ends on it, and keeps the kind that ranks higher", () => {
    const cross = plan(
      [
        line([0, 0], [4, 0], "low"),
        line([1, 0], [2, 0], "high"),
        line([3, 0], [3, 2], "low"),
        line([3 + 1e-7, 1e-7], [5, 1], "low"),
      ],
      ["low", "high"],
    );
    expect(cross.points).toHaveLength(7);
    expect(cross.edges.filter(({ kind }) => kind === "high")).toHaveLength(1);
    expect(cross.edges).toHaveLength(6);
    // Nothing is closed in: there is only the outside.
    expect(cross.faces).toHaveLength(1);
    const meeting = cross.points.findIndex(([x, y]) => Math.hypot(x - 3, y) < 1e-3);
    expect(cross.around[meeting]).toHaveLength(4);
  });
});
