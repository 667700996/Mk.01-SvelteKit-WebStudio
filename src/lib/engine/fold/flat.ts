/**
 * The sheet when it is folded: where every part of it lies. Each fold turns over whatever is behind
 * it, so every part is moved, and perhaps turned over, but never bent. The outline lies on the line
 * y = 0 then, and what is to fall out lies above it.
 */
import type { Point } from "../ground/planar";
import { type Creased, isFold } from "./creases";
import { seenFrom } from "./shape";

/** x' = a·x + b·y + e, y' = c·x + d·y + f. */
export type Move = readonly [a: number, b: number, c: number, d: number, e: number, f: number];

export const moved = ([a, b, c, d, e, f]: Move, [x, y]: Point): Point => [
  a * x + b * y + e,
  c * x + d * y + f,
];
/** Back from the folded sheet to the flat one. */
export const movedBack = ([a, b, c, d, e, f]: Move, [x, y]: Point): Point => [
  a * (x - e) + c * (y - f),
  b * (x - e) + d * (y - f),
];

export interface Fold {
  /** The facets on its two sides. */
  between: [number, number];
  /** Where it lies on the folded sheet. */
  from: Point;
  to: Point;
  /** The edge of the plan. */
  edge: number;
}
/** A part of the sheet with no fold in it. The outline may run through. */
export interface Facet {
  faces: number[];
  move: Move;
  /** It lies as it did before, and not on its face. */
  upright: boolean;
  /** Its corners on the folded sheet, anticlockwise. */
  corners: Point[];
}
export interface Flat {
  facets: Facet[];
  /** The facet of every face of the plan. The face around the sheet has none. */
  facetOf: Int32Array;
  folds: Fold[];
  /** The furthest that two ways round to the same place disagree. */
  gap: number;
}

/** First this move, and then everything over the line through a and b. */
function mirrored(move: Move, a: Point, b: Point): Move {
  const [p, q] = [moved(move, a), moved(move, b)];
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [c, s] = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
  const [k, l] = [c * c - s * s, 2 * c * s];
  const over: Move = [k, l, l, -k, p[0] - k * p[0] - l * p[1], p[1] - l * p[0] + k * p[1]];
  const [x, y] = [moved(over, [move[0], move[2]]), moved(over, [move[1], move[3]])];
  const [e, f] = moved(over, [move[4], move[5]]);
  return [x[0] - over[4], y[0] - over[4], x[1] - over[5], y[1] - over[5], e, f];
}

export function flat({ points, edges, faces, sides }: Creased): Flat {
  const beside: { edge: number; face: number }[][] = faces.map(() => []);
  edges.forEach(({ left, right }, edge) => {
    beside[left].push({ edge, face: right });
    beside[right].push({ edge, face: left });
  });

  // Begin inside the outline: there, away from the side is up.
  const first = edges.findIndex(({ kind }) => kind === "cut");
  const middle = (edge: number): Point => {
    const [[x, y], [u, v]] = [points[edges[edge].from], points[edges[edge].to]];
    return [(x + u) / 2, (y + v) / 2];
  };
  const own = sides.find((side) => {
    const [u, v] = seenFrom(side, middle(first));
    return Math.abs(v) < 1e-6 && u > 0 && u < side.length;
  })!;
  const { along, across, from, off } = own;
  const [a, b] = [points[edges[first].from], points[edges[first].to]];
  const ahead = (b[0] - a[0]) * along[0] + (b[1] - a[1]) * along[1] > 0;
  const moves: (Move | null)[] = faces.map(() => null);
  const start = ahead ? edges[first].left : edges[first].right;
  moves[start] = [...along, ...across, -(from[0] * along[0] + from[1] * along[1]), -off] as Move;

  let gap = 0;
  const queue = [start];
  for (let face = queue.pop(); face !== undefined; face = queue.pop()) {
    for (const { edge, face: other } of beside[face]) {
      if (!other) continue;
      const { from: p, to: q, kind } = edges[edge];
      const move = isFold(kind) ? mirrored(moves[face]!, points[p], points[q]) : moves[face]!;
      const known = moves[other];
      if (!known) {
        moves[other] = move;
        queue.push(other);
        continue;
      }
      for (const corner of faces[other]) {
        const [u, v] = [moved(move, points[corner]), moved(known, points[corner])];
        gap = Math.max(gap, Math.hypot(u[0] - v[0], u[1] - v[1]));
      }
    }
  }

  const facetOf = new Int32Array(faces.length).fill(-1);
  const facets: Facet[] = [];
  for (let face = 1; face < faces.length; face++) {
    if (facetOf[face] >= 0) continue;
    const together = [face];
    facetOf[face] = facets.length;
    for (const one of together)
      for (const { edge, face: other } of beside[one])
        if (other && !isFold(edges[edge].kind) && facetOf[other] < 0) {
          facetOf[other] = facets.length;
          together.push(other);
        }
    const move = moves[face]!;
    facets.push({
      faces: together,
      move,
      upright: move[0] * move[3] - move[1] * move[2] > 0,
      corners: around(
        [...new Set(together.flatMap((one) => faces[one]))].map((corner) =>
          moved(move, points[corner]),
        ),
      ),
    });
  }
  const folds = edges.flatMap(({ from: p, to: q, kind, left, right }, edge): Fold[] => {
    if (!isFold(kind)) return [];
    const between: [number, number] = [facetOf[left], facetOf[right]];
    const move = facets[between[0]].move;
    return [{ between, from: moved(move, points[p]), to: moved(move, points[q]), edge }];
  });
  return { facets, facetOf, folds, gap };
}

/** The corners of what is stretched around these points, anticlockwise (Andrew, 1979). */
function around(points: Point[]): Point[] {
  // Corners that stand on each other differ in their last digits.
  const sorted = points.toSorted((a, b) =>
    Math.abs(a[0] - b[0]) < 1e-7 ? a[1] - b[1] : a[0] - b[0],
  );
  const half = (list: Point[]) => {
    const kept: Point[] = [];
    for (const r of list) {
      while (kept.length > 1) {
        const [p, q] = kept.slice(-2);
        if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 1e-9) break;
        kept.pop();
      }
      kept.push(r);
    }
    return kept.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.toReversed())];
}
