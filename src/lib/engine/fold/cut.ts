/**
 * One straight cut through the folded sheet, and what comes of it. Nothing here knows the outline that was
 * wished for: the knife goes along y = 0 through every layer, each layer is unfolded again, and what is
 * still in one piece is a piece. Only then is what was cut held against the wish.
 */
import type { Point } from "../ground/planar";
import type { Creased } from "./creases";
import { type Flat, movedBack } from "./flat";
import { type Line, lineOf, seenFrom, type Side } from "./shape";

/** Where the knife went, on the flat sheet. */
export function cutThrough({ facets }: Flat): [Point, Point][] {
  return facets.flatMap(({ corners, move }): [Point, Point][] => {
    const met = corners.flatMap(([x, y], i): number[] => {
      const [u, v] = corners[(i + 1) % corners.length];
      if (Math.abs(y) < 1e-9) return [x];
      return y * v < 0 && Math.abs(v) >= 1e-9 ? [x + ((u - x) * y) / (y - v)] : [];
    });
    if (met.length < 2) return [];
    const [from, to] = [Math.min(...met), Math.max(...met)];
    // Paper that only touches the line with an edge is not cut in two.
    const parts = corners.some(([, y]) => y > 1e-9) && corners.some(([, y]) => y < -1e-9);
    if (to - from < 1e-9 || !parts) return [];
    return [[movedBack(move, [from, 0]), movedBack(move, [to, 0])]];
  });
}

/** How far a point is from a line between two others. */
const awayFrom = (line: Line, point: Point) => {
  const [u, v] = seenFrom(line, point);
  return Math.hypot(Math.max(0, -u, u - line.length), v);
};
/** What is nearer than this is in the same place. */
const SAME = 1e-6;

export interface Proof {
  /** How long the straight cut is, and the way that it goes on the flat sheet. */
  cut: number;
  way: number;
  /** Layers under the knife where there are the most. */
  layers: number;
  /** The furthest that the way strays from the wish, and how much of the wish it leaves out. */
  strays: number;
  missing: number;
}

export function prove({ sides }: Creased, lying: Flat): Proof {
  const ways = cutThrough(lying);
  const length = ([[x, y], [u, v]]: [Point, Point]) => Math.hypot(u - x, v - y);
  let strays = 0;
  // Both ends on the same side of the outline, or it went across.
  for (const [from, to] of ways)
    strays = Math.max(
      strays,
      Math.min(...sides.map((side) => Math.max(awayFrom(side, from), awayFrom(side, to)))),
    );
  const way = ways.reduce((sum, one) => sum + length(one), 0);
  /** Of one edge that was wished for, what the knife never came along. */
  const missed = (side: Side) => {
    const met = ways
      .filter((one) => one.every((point) => awayFrom(side, point) < SAME))
      .map((one) => one.map((point) => seenFrom(side, point)[0]).sort((a, b) => a - b))
      .sort((a, b) => a[0] - b[0]);
    let [left, at] = [0, 0];
    for (const [from, to] of met) {
      left += Math.max(0, from - at);
      at = Math.max(at, to);
    }
    return left + Math.max(0, side.length - at);
  };

  const ends = lying.facets.flatMap(({ corners }) => {
    const xs = corners.flatMap(([x], i) => {
      const [[, y], [u, v]] = [corners[i], corners[(i + 1) % corners.length]];
      return y * v <= 0 && y !== v ? [x + ((u - x) * y) / (y - v)] : [];
    });
    return xs.length ? [[Math.min(...xs), 1] as const, [Math.max(...xs), -1] as const] : [];
  });
  ends.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let [layers, most] = [0, 0];
  for (const [, step] of ends) {
    layers += step;
    most = Math.max(most, layers);
  }
  return {
    cut: ends.length ? ends.at(-1)![0] - ends[0][0] : 0,
    way,
    layers: most,
    strays,
    missing: sides.reduce((sum, side) => sum + missed(side), 0),
  };
}

export interface Pieces {
  /** The piece that every face of the sheet belongs to after the cut. The face around it has none. */
  of: Int32Array;
  /** For each piece, whether it lies above the line, with what was wished for. */
  wanted: boolean[];
}

/** What is still in one piece after the cut: faces hang together wherever the knife did not go between them. */
export function piecesOf({ edges, faces, points }: Creased, lying: Flat): Pieces {
  const { facets, facetOf } = lying;
  const ways = cutThrough(lying).map(([from, to]) => lineOf(from, to));
  const isParted = (from: number, to: number) => {
    const middle: Point = [
      (points[from][0] + points[to][0]) / 2,
      (points[from][1] + points[to][1]) / 2,
    ];
    return ways.some((way) => awayFrom(way, middle) < SAME);
  };
  const beside: number[][] = faces.map(() => []);
  for (const { from, to, left, right } of edges)
    if (left && right && !isParted(from, to)) {
      beside[left].push(right);
      beside[right].push(left);
    }
  const of = new Int32Array(faces.length).fill(-1);
  const wanted: boolean[] = [];
  for (let first = 1; first < faces.length; first++) {
    if (of[first] >= 0) continue;
    const together = [first];
    of[first] = wanted.length;
    for (const face of together)
      for (const other of beside[face])
        if (of[other] < 0) {
          of[other] = wanted.length;
          together.push(other);
        }
    const [, , c, d, , f] = facets[facetOf[first]].move;
    const high = faces[first].reduce((sum, i) => sum + c * points[i][0] + d * points[i][1] + f, 0);
    wanted.push(high > 0);
  }
  return { of, wanted };
}
