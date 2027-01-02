/**
 * The surface of a solid made of cells. Every place where cells meet and disagree gets one point,
 * and every pair of neighbours that disagree one square between four points (surface nets). A point
 * begins where the edge of a letter is known to run, and moves towards the middle of its
 * neighbours, which takes the steps out, but never far (Gibson, 1998): so the surface is smooth and
 * true.
 */
import type { Face, Spot } from "../stl";
import { opennessOf } from "./open";
import { SHEETS } from "./sheets";

export { cast, check } from "./cast";

export interface Skin {
  /** Points in cells, from the middle of the plinth's underside. */
  points: Float32Array;
  normals: Float32Array;
  /** How open each point lies, from 0 to 1. */
  open: Float32Array;
  /** Three to a triangle, counter-clockwise seen from outside. */
  corners: Uint32Array;
}

/** Every other round moves the points back out a little further, or thin parts would waste away (Taubin, 1995). */
const ROUNDS = 24;
const IN = 0.5;
const OUT = -0.53;
/** How far a point may move from where it began, in cells, and one that lies on the edge of a letter. */
const LEASH = 0.3;
const TIGHT = 0.12;

/** A solid with empty cells all round it, so that nothing has to ask whether it is at the edge. */
export interface Room {
  cells: Uint8Array;
  /** How far inside of every word each cell lies, if that is known, and no number around it. */
  inside: Float32Array | null;
  side: number;
  height: number;
  /** Cells from one to the next across, back and up. */
  steps: readonly [number, number, number];
}

function roomOf(
  solid: Uint8Array,
  side: number,
  height: number,
  inside: Float32Array | null,
): Room {
  const wide = side + 2;
  const layer = wide * wide;
  const cells = new Uint8Array(layer * (height + 2));
  const deep = inside && new Float32Array(cells.length).fill(NaN);
  for (let z = 0; z < height; z++)
    for (let y = 0; y < side; y++) {
      const from = (z * side + y) * side;
      const to = ((z + 1) * wide + y + 1) * wide + 1;
      cells.set(solid.subarray(from, from + side), to);
      deep?.set(inside!.subarray(from, from + side), to);
    }
  return { cells, inside: deep, side, height, steps: [1, wide, layer] };
}

/** The points of the surface, where they begin, and how each corner of the grid finds its own. */
interface Points {
  start: Float32Array;
  leash: Float32Array;
  /** The first point of each corner, and which of its eight cells are full. */
  ids: Int32Array;
  kinds: Uint8Array;
}

/** The twelve edges between two of the eight cells round a corner: its direction, and the lower cell. */
const EDGES = [0, 1, 2].flatMap((axis) =>
  Array.from({ length: 8 }, (_, cell) => ({ axis, cell })).filter(
    ({ cell }) => !((cell >> axis) & 1),
  ),
);

/** A point for each corner of the grid where not all eight cells are alike, and one more for every
 * further sheet of the surface that passes there: two posts that touch at a corner stay two. */
function pointsOf({ cells, inside, side, height, steps }: Room): Points {
  const [, wide, layer] = steps;
  const round = Array.from(
    { length: 8 },
    (_, k) => -(k & 1) - ((k >> 1) & 1) * wide - (k >> 2) * layer,
  );
  const ids = new Int32Array(cells.length).fill(-1);
  const kinds = new Uint8Array(cells.length);
  const start: number[] = [];
  const leash: number[] = [];
  /** The middle of where a sheet crosses the edges round a corner, and how many of those are the edge of a letter. */
  const settle = (cell: number, kind: number, sheet: number) => {
    const middle = [0, 0, 0];
    let [crossed, known] = [0, 0];
    for (const { axis, cell: low } of EDGES) {
      if (SHEETS[kind].of[8 * axis + low] !== sheet) continue;
      const two = inside![cell + round[low]];
      const one = inside![cell + round[low] - steps[axis]];
      const edge = one * two < 0;
      crossed++;
      if (edge) known++;
      for (let n = 0; n < 3; n++)
        middle[n] += n === axis ? (edge ? one / (one - two) : 0.5) - 0.5 : 0.5 - ((low >> n) & 1);
    }
    return { middle: middle.map((v) => v / crossed), tight: known > 0 };
  };
  for (let z = 1; z <= height + 1; z++)
    for (let y = 1; y <= side + 1; y++)
      for (let x = 1; x <= side + 1; x++) {
        const cell = (z * wide + y) * wide + x;
        let kind = 0;
        for (let k = 0; k < 8; k++) kind |= cells[cell + round[k]] << k;
        if (kind === 0 || kind === 255) continue;
        kinds[cell] = kind;
        ids[cell] = leash.length;
        for (let sheet = 0; sheet < SHEETS[kind].count; sheet++) {
          const { middle, tight } = inside
            ? settle(cell, kind, sheet)
            : { middle: [0, 0, 0], tight: false };
          start.push(x - 1 + middle[0], y - 1 + middle[1], z - 1 + middle[2]);
          leash.push(tight ? TIGHT : LEASH);
        }
      }
  return { start: Float32Array.from(start), leash: Float32Array.from(leash), ids, kinds };
}

/** A square between every two cells that disagree, seen from the empty one. */
function squaresOf({ cells, steps }: Room, { ids, kinds }: Points) {
  const squares: number[] = [];
  for (let cell = steps[2]; cell < cells.length; cell++)
    for (let axis = 0; axis < 3; axis++) {
      const before = cells[cell - steps[axis]];
      if (cells[cell] === before) continue;
      const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
      const [u, v] = [steps[a], steps[b]];
      // The same edge between two cells, seen from the four corners round it.
      const corner = (by: number, at: number) =>
        ids[cell + by] + SHEETS[kinds[cell + by]].of[axis * 8 + at];
      const [one, two] = [corner(u, 1 << a), corner(v, 1 << b)];
      const [left, right] = before ? [one, two] : [two, one];
      squares.push(corner(0, 0), left, corner(u + v, (1 << a) | (1 << b)), right);
    }
  return squares;
}

/** Moves every point towards the middle of its neighbours and back out again, as far as its leash goes. */
function smoothed({ start, leash }: Points, squares: number[]) {
  const points = start.slice();
  const sums = new Float32Array(points.length);
  // Neighbours along the edges of the squares.
  const near = new Uint8Array(leash.length);
  for (const point of squares) near[point] += 2;
  for (let turn = 0; turn < ROUNDS; turn++) {
    sums.fill(0);
    for (let i = 0; i < squares.length; i += 4)
      for (let k = 0; k < 4; k++) {
        const p = 3 * squares[i + k];
        const q = 3 * squares[i + ((k + 1) & 3)];
        for (let n = 0; n < 3; n++) {
          sums[p + n] += points[q + n];
          sums[q + n] += points[p + n];
        }
      }
    const share = turn % 2 ? OUT : IN;
    for (let i = 0; i < points.length; i++) {
      const point = (i / 3) | 0;
      const wanted = points[i] + share * (sums[i] / near[point] - points[i]);
      points[i] = Math.min(start[i] + leash[point], Math.max(start[i] - leash[point], wanted));
    }
  }
  return points;
}

/** Two triangles to a square, 0 1 2 and 0 2 3, and which way the surface looks at every point. */
function trianglesOf(points: Float32Array, squares: number[]) {
  const corners = new Uint32Array((squares.length / 4) * 6);
  const normals = new Float32Array(points.length);
  for (let i = 0; i < corners.length; i += 3) {
    const at = ((i / 6) | 0) * 4;
    const second = i % 6 ? 1 : 0;
    const a = (corners[i] = squares[at]) * 3;
    const b = (corners[i + 1] = squares[at + 1 + second]) * 3;
    const c = (corners[i + 2] = squares[at + 2 + second]) * 3;
    for (let n = 0; n < 3; n++) {
      const [u, v] = [(n + 1) % 3, (n + 2) % 3];
      const normal =
        (points[b + u] - points[a + u]) * (points[c + v] - points[a + v]) -
        (points[b + v] - points[a + v]) * (points[c + u] - points[a + u]);
      normals[a + n] += normal;
      normals[b + n] += normal;
      normals[c + n] += normal;
    }
  }
  for (let p = 0; p < normals.length; p += 3) {
    const long = Math.hypot(normals[p], normals[p + 1], normals[p + 2]) || 1;
    for (let n = 0; n < 3; n++) normals[p + n] /= long;
  }
  return { corners, normals };
}

/** `inside` tells where between two cells the edge of a letter runs. Without it, it is in the middle. */
export function skin(
  solid: Uint8Array,
  side: number,
  height: number,
  inside: Float32Array | null = null,
): Skin {
  const room = roomOf(solid, side, height, inside);
  const found = pointsOf(room);
  const squares = squaresOf(room, found);
  const points = smoothed(found, squares);
  const { corners, normals } = trianglesOf(points, squares);
  const open = opennessOf(room, points, normals);
  for (let i = 0; i < points.length; i += 3) {
    points[i] -= side / 2;
    points[i + 1] -= side / 2;
  }
  return { points, normals, open, corners };
}

/** The same surface with one point for every cube of this size, for a machine without a GPU. */
export function coarser({ points, normals, open, corners }: Skin, size: number): Skin {
  const ids = new Map<number, number>();
  const one = new Uint32Array(points.length / 3);
  const sums: number[][] = [];
  for (let i = 0; i < one.length; i++) {
    const at = [0, 1, 2].map((n) => Math.floor(points[3 * i + n] / size) + 512);
    const cube = (at[2] * 1024 + at[1]) * 1024 + at[0];
    if (!ids.has(cube)) ids.set(cube, sums.push([0, 0, 0, 0, 0, 0, 0, 0]) - 1);
    const sum = sums[(one[i] = ids.get(cube)!)];
    for (let n = 0; n < 3; n++) {
      sum[n] += points[3 * i + n];
      sum[3 + n] += normals[3 * i + n];
    }
    sum[6] += open[i];
    sum[7]++;
  }
  const kept: number[] = [];
  for (let i = 0; i < corners.length; i += 3) {
    const [a, b, c] = [one[corners[i]], one[corners[i + 1]], one[corners[i + 2]]];
    if (a !== b && b !== c && c !== a) kept.push(a, b, c);
  }
  return {
    points: Float32Array.from(sums.flatMap((sum) => [0, 1, 2].map((n) => sum[n] / sum[7]))),
    normals: Float32Array.from(
      sums.flatMap((sum) => {
        const long = Math.hypot(sum[3], sum[4], sum[5]) || 1;
        return [3, 4, 5].map((n) => sum[n] / long);
      }),
    ),
    open: Float32Array.from(sums, (sum) => sum[6] / sum[7]),
    corners: Uint32Array.from(kept),
  };
}

/** The faces of the solid, `across` millimetres wide. */
export function facesOf({ points, corners }: Skin, width: number, across: number): Face[] {
  const scale = across / width;
  const spot = (i: number): Spot => [
    points[3 * i] * scale,
    points[3 * i + 1] * scale,
    points[3 * i + 2] * scale,
  ];
  return Array.from({ length: corners.length / 3 }, (_, i) => [
    spot(corners[3 * i]),
    spot(corners[3 * i + 1]),
    spot(corners[3 * i + 2]),
  ]);
}
