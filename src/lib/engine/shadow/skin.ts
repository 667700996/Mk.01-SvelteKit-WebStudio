/**
 * The surface of a solid made of cells, and its shadow.
 *
 * Every place where cells meet and disagree gets one point, and every pair of neighbours that
 * disagree one square between four points (surface nets). The points then move towards the middle
 * of their neighbours, which takes the steps out, but none leaves the cube it was born in
 * (Gibson, 1998): so the surface is smooth and never half a cell from where it should be.
 */
import type { Drawing } from "./carve";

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
/** How far a point may move from the middle of its cube, in cells. */
const LEASH = 0.3;

/**
 * For each of the 256 ways to fill the eight cells round a corner: the sheets of surface that pass
 * there, and which of them crosses each of the twelve edges between two cells. An edge is known by
 * its direction and the lower of its two cells: 8 · axis + cell. Where a face of the cube is full
 * at two opposite cells only, the surface goes round each of them, on both sides of that face.
 */
const SHEETS = Array.from({ length: 256 }, (_, kind) => {
  const full = (cell: number) => (kind >> cell) & 1;
  const of = new Int8Array(24).fill(-1);
  const crossed = (axis: number, cell: number) => full(cell) !== full(cell | (1 << axis));
  const links = new Map<number, number[]>();
  for (let axis = 0; axis < 3; axis++)
    for (let cell = 0; cell < 8; cell++)
      if (!((cell >> axis) & 1) && crossed(axis, cell)) links.set(8 * axis + cell, []);
  // The six faces, each with its four cells in a ring: the edges it shares with its neighbours.
  for (let axis = 0; axis < 3; axis++)
    for (const deep of [0, 1 << axis]) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      const ring = [deep, deep | (1 << u), deep | (1 << u) | (1 << v), deep | (1 << v)];
      const edges = [8 * u + ring[0], 8 * v + ring[1], 8 * u + ring[3], 8 * v + ring[0]];
      const cut = edges.filter((edge) => links.has(edge));
      if (cut.length === 2) {
        links.get(cut[0])!.push(cut[1]);
        links.get(cut[1])!.push(cut[0]);
      } else if (cut.length === 4)
        for (let k = 0; k < 4; k++)
          if (full(ring[k])) {
            const [before, after] = [edges[(k + 3) % 4], edges[k]];
            links.get(before)!.push(after);
            links.get(after)!.push(before);
          }
    }
  let count = 0;
  for (const edge of links.keys()) {
    if (of[edge] >= 0) continue;
    const stack = [edge];
    of[edge] = count++;
    while (stack.length)
      for (const other of links.get(stack.pop()!)!)
        if (of[other] < 0) {
          of[other] = of[edge];
          stack.push(other);
        }
  }
  return { count, of };
});

export function skin(solid: Uint8Array, side: number, height: number): Skin {
  // The cells with an empty one all round, so that nothing has to ask whether it is at the edge.
  const wide = side + 2;
  const layer = wide * wide;
  const room = new Uint8Array(layer * (height + 2));
  for (let z = 0; z < height; z++)
    for (let y = 0; y < side; y++) {
      const from = (z * side + y) * side;
      room.set(solid.subarray(from, from + side), ((z + 1) * wide + y + 1) * wide + 1);
    }
  const steps = [1, wide, layer];
  /** The eight cells round the lowest corner of a cell. */
  const round = Array.from(
    { length: 8 },
    (_, k) => -(k & 1) - ((k >> 1) & 1) * wide - (k >> 2) * layer,
  );

  // A point for each corner of the grid where not all eight are alike, and one more for every
  // further sheet of the surface that passes there: two posts that touch at a corner stay two.
  const ids = new Int32Array(room.length).fill(-1);
  const kinds = new Uint8Array(room.length);
  const start: number[] = [];
  let count = 0;
  for (let z = 1; z <= height + 1; z++)
    for (let y = 1; y <= side + 1; y++)
      for (let x = 1; x <= side + 1; x++) {
        const cell = (z * wide + y) * wide + x;
        let kind = 0;
        for (let k = 0; k < 8; k++) kind |= room[cell + round[k]] << k;
        if (kind === 0 || kind === 255) continue;
        kinds[cell] = kind;
        ids[cell] = count;
        for (let sheet = 0; sheet < SHEETS[kind].count; sheet++, count++)
          start.push(x - 1, y - 1, z - 1);
      }

  // A square between every two cells that disagree, seen from the empty one.
  const squares: number[] = [];
  for (let cell = layer; cell < room.length; cell++)
    for (let axis = 0; axis < 3; axis++) {
      const before = room[cell - steps[axis]];
      if (room[cell] === before) continue;
      const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
      const [u, v] = [steps[a], steps[b]];
      // The same edge between two cells, seen from the four corners round it.
      const corner = (by: number, at: number) =>
        ids[cell + by] + SHEETS[kinds[cell + by]].of[axis * 8 + at];
      const [one, two] = [corner(u, 1 << a), corner(v, 1 << b)];
      const [left, right] = before ? [one, two] : [two, one];
      squares.push(corner(0, 0), left, corner(u + v, (1 << a) | (1 << b)), right);
    }

  const points = Float32Array.from(start);
  const sums = new Float32Array(3 * count);
  // Neighbours along the edges of the squares.
  const near = new Uint8Array(count);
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
    for (let i = 0; i < 3 * count; i++) {
      const now = points[i];
      const wanted = now + share * (sums[i] / near[(i / 3) | 0] - now);
      points[i] = Math.min(start[i] + LEASH, Math.max(start[i] - LEASH, wanted));
    }
  }

  const corners = new Uint32Array((squares.length / 4) * 6);
  const normals = new Float32Array(3 * count);
  for (let i = 0; i < corners.length; i += 3) {
    // Two triangles to a square: 0 1 2 and 0 2 3.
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

  // Looks out of the surface in a few directions, and counts what is in the way.
  const open = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const p = 3 * i;
    const size = Math.hypot(normals[p], normals[p + 1], normals[p + 2]) || 1;
    for (let n = 0; n < 3; n++) normals[p + n] /= size;
    // Half a cell off the surface, and one more for the empty rim.
    const [x, y, z] = [0, 1, 2].map((n) => points[p + n] + normals[p + n] + 1);
    let [free, all] = [0, 0];
    for (const [dx, dy, dz] of RAYS) {
      const facing = dx * normals[p] + dy * normals[p + 1] + dz * normals[p + 2];
      if (facing <= 0.1) continue;
      all += facing;
      let clear = facing;
      for (let t = 2; t < 26; t += 2) {
        const [u, v, w] = [(x + dx * t) | 0, (y + dy * t) | 0, (z + dz * t) | 0];
        if (u <= 0 || v <= 0 || w <= 0 || u > side || v > side || w > height) break;
        if (room[(w * wide + v) * wide + u]) {
          clear = 0;
          break;
        }
      }
      free += clear;
    }
    open[i] = all ? free / all : 1;
  }
  for (let i = 0; i < count; i++) {
    points[3 * i] -= side / 2;
    points[3 * i + 1] -= side / 2;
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

/** Directions over the whole sphere, evenly spread (Fibonacci). */
const RAYS = Array.from({ length: 32 }, (_, i) => {
  const z = 1 - (2 * i + 1) / 32;
  const turn = i * Math.PI * (3 - Math.sqrt(5));
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(turn), r * Math.sin(turn), z] as const;
});

/** Cells of the check to a cell of the drawing. */
const FINER = 4;

/** The shadow that the triangles cast on a wall of so many cells, drawn finer than they are. */
export function cast({ points, corners }: Skin, angle: number, width: number, height: number) {
  const [w, h] = [width * FINER, height * FINER];
  const dark = new Uint8Array(w * h);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const across = (i: number) => (points[3 * i] * c + points[3 * i + 1] * s) * FINER + w / 2;
  const up = (i: number) => points[3 * i + 2] * FINER;
  for (let i = 0; i < corners.length; i += 3) {
    const [ax, bx, cx] = [across(corners[i]), across(corners[i + 1]), across(corners[i + 2])];
    const [ay, by, cy] = [up(corners[i]), up(corners[i + 1]), up(corners[i + 2])];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    // Every triangle has a twin on the far side of the solid that is turned the other way.
    if (area <= 0) continue;
    const [left, right] = [Math.max(0, Math.floor(Math.min(ax, bx, cx))), Math.max(ax, bx, cx)];
    const [low, high] = [Math.max(0, Math.floor(Math.min(ay, by, cy))), Math.max(ay, by, cy)];
    for (let y = low; y < Math.min(h, high); y++)
      for (let x = left; x < Math.min(w, right); x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        if (
          (bx - ax) * (py - ay) - (px - ax) * (by - ay) >= 0 &&
          (cx - bx) * (py - by) - (px - bx) * (cy - by) >= 0 &&
          (ax - cx) * (py - cy) - (px - cx) * (ay - cy) >= 0
        )
          dark[y * w + x] = 1;
      }
  }
  return { dark, width: w, height: h };
}

/**
 * How that shadow compares with the word: the shares of the word that stay lit, and that are dark
 * beside it. It knows nothing of the cells.
 */
export function check(solid: Skin, angle: number, drawing: Drawing, base = 0) {
  const { dark, width: w, height: h } = cast(solid, angle, drawing.width, drawing.height);
  let [ink, lit, spilt] = [0, 0, 0];
  for (let y = base * FINER; y < h; y++)
    for (let x = 0; x < w; x++) {
      const wanted = drawing.ink[Math.floor(y / FINER) * drawing.width + Math.floor(x / FINER)];
      if (wanted) {
        ink++;
        if (!dark[y * w + x]) lit++;
      } else if (dark[y * w + x]) spilt++;
    }
  return { lit: lit / ink, spilt: spilt / ink };
}

/** The solid as a binary STL file, `across` millimetres wide. */
export function toStl({ points, corners }: Skin, width: number, across: number) {
  const scale = across / width;
  const count = corners.length / 3;
  const file = new DataView(new ArrayBuffer(84 + 50 * count));
  file.setUint32(80, count, true);
  const point = (i: number) => [0, 1, 2].map((n) => points[3 * i + n] * scale);
  for (let i = 0; i < count; i++) {
    const [a, b, c] = [0, 1, 2].map((k) => point(corners[3 * i + k]));
    const [u, v] = [b, c].map((p) => p.map((x, n) => x - a[n]));
    const normal = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ];
    const size = Math.hypot(...normal) || 1;
    [...normal.map((x) => x / size), ...a, ...b, ...c].forEach((x, k) =>
      file.setFloat32(84 + 50 * i + 4 * k, x, true),
    );
  }
  return file.buffer as ArrayBuffer;
}
