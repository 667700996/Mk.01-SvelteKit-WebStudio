/** Lines as rows of points, and what can be said of every one of them. */
import type { Point } from "../ground/planar";

export type Line = Point[];

export const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = (line: Line) =>
  line.reduce((sum, point, i) => (i ? sum + far(line[i - 1], point) : 0), 0);

/** The direction from one point to another. Nowhere, if they are the same. */
export const towards = (a: Point, b: Point): Point => {
  const size = far(a, b) || 1;
  return [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
};

/** Evenly spaced points along a line, about so far apart, both ends included. */
export function spaced(line: Line, apart: number): Line {
  const marks = [0];
  for (let i = 1; i < line.length; i++) marks.push(marks[i - 1] + far(line[i], line[i - 1]));
  const total = marks[marks.length - 1];
  const count = Math.max(2, Math.ceil(total / apart));
  const out: Line = [];
  let k = 0;
  for (let i = 0; i <= count; i++) {
    const at = (total * i) / count;
    while (k < line.length - 2 && marks[k + 1] < at) k++;
    const part = marks[k + 1] > marks[k] ? (at - marks[k]) / (marks[k + 1] - marks[k]) : 0;
    out.push([
      line[k][0] + part * (line[k + 1][0] - line[k][0]),
      line[k][1] + part * (line[k + 1][1] - line[k][1]),
    ]);
  }
  return out;
}

/** Evens out the steps of the pixels. Ends stay where they are. */
export function smooth(line: Line, rounds: number): Line {
  let now = line;
  for (let round = 0; round < rounds; round++)
    now = now.map((point, i) =>
      i === 0 || i === now.length - 1
        ? point
        : [
            (now[i - 1][0] + 2 * point[0] + now[i + 1][0]) / 4,
            (now[i - 1][1] + 2 * point[1] + now[i + 1][1]) / 4,
          ],
    );
  return now;
}

/** How far some points reach, and the point in the middle of them. */
export function extentOf(points: Line) {
  const low: [number, number] = [Infinity, Infinity];
  const high: [number, number] = [-Infinity, -Infinity];
  for (const point of points)
    for (const k of [0, 1] as const) {
      low[k] = Math.min(low[k], point[k]);
      high[k] = Math.max(high[k], point[k]);
    }
  return {
    low,
    wide: high[0] - low[0],
    tall: high[1] - low[1],
    middle: [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2] as Point,
  };
}
