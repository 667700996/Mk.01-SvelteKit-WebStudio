/**
 * A plate on one grid: how its corners pull on each other, and how far each has moved. Every corner
 * knows nine tables, one for itself and one for each neighbour, on every grid.
 */
import { CORNERS } from "./cell";

export interface Grid {
  /** Cells across and up. */
  nx: number;
  ny: number;
  /** Corners in a row, with one spare on either side so that no edge needs care. */
  row: number;
  /** Nine 2 × 2 blocks per corner: how the corner pulls on itself and its neighbours. */
  pull: Float64Array;
  /** The middle block, inverted. */
  settle: Float64Array;
  /** How far the corners have moved, what pushes them, and how much of that is not yet met. */
  x: Float64Array;
  f: Float64Array;
  r: Float64Array;
  /** Where each of the 64 numbers of a cell goes, seen from the pulls of its first corner. */
  home: Int32Array;
}

/** Numbers that a corner has in `pull`, and the first of those for the pull on itself. */
export const PULLS = 36;
export const OWN = 16;

export function createGrid(nx: number, ny: number): Grid {
  const row = nx + 3;
  const size = row * (ny + 3);
  return {
    nx,
    ny,
    row,
    pull: new Float64Array(PULLS * size),
    settle: new Float64Array(4 * size),
    x: new Float64Array(2 * size),
    f: new Float64Array(2 * size),
    r: new Float64Array(2 * size),
    home: Int32Array.from({ length: 64 }, (_, i) => {
      const [[ax, ay], [bx, by]] = [CORNERS[i >> 4], CORNERS[(i & 7) >> 1]];
      const near = 4 * (3 * (by - ay + 1) + bx - ax + 1);
      return PULLS * (ay * row + ax) + near + 2 * ((i >> 3) & 1) + (i & 1);
    }),
  };
}

/** The number of a corner. Its two moves are at twice that, and next to it. */
export const spot = ({ row }: Grid, x: number, y: number) => (y + 1) * row + x + 1;

/** Writes a cell's stiffness, 64 numbers of `k` on from `from`, into the pulls of its corners. */
export function place(
  grid: Grid,
  x: number,
  y: number,
  k: Float64Array,
  from: number,
  scale: number,
) {
  const { pull, home } = grid;
  const node = PULLS * spot(grid, x, y);
  for (let i = 0; i < 64; i++) pull[node + home[i]] += scale * k[from + i];
}

/** Gets ready to let every corner go where its neighbours want it. Call it when all is placed. */
export function invert(grid: Grid) {
  const { nx, ny, pull, settle } = grid;
  for (let y = 0; y <= ny; y++)
    for (let x = 0; x <= nx; x++) {
      const node = spot(grid, x, y);
      const m = PULLS * node + OWN;
      const [a, b, c, d] = [pull[m], pull[m + 1], pull[m + 2], pull[m + 3]];
      const det = a * d - b * c || 1;
      const s = 4 * node;
      settle[s] = d / det;
      settle[s + 1] = -b / det;
      settle[s + 2] = -c / det;
      settle[s + 3] = a / det;
    }
}

/** What the pulls add up to at every corner, or with `f`, what is left of the load. */
export function apply(grid: Grid, x: Float64Array, out: Float64Array, f?: Float64Array) {
  const { nx, ny, pull, row } = grid;
  for (let y = 0; y <= ny; y++) {
    let node = spot(grid, 0, y);
    for (let i = 0; i <= nx; i++, node++) {
      let s = 0;
      let t = 0;
      let p = 36 * node;
      let n = 2 * (node - row - 1);
      for (let dy = 0; dy < 3; dy++, p += 12, n += 2 * row) {
        const a = x[n];
        const b = x[n + 1];
        const c = x[n + 2];
        const d = x[n + 3];
        const e = x[n + 4];
        const g = x[n + 5];
        s += pull[p] * a + pull[p + 1] * b + pull[p + 4] * c;
        s += pull[p + 5] * d + pull[p + 8] * e + pull[p + 9] * g;
        t += pull[p + 2] * a + pull[p + 3] * b + pull[p + 6] * c;
        t += pull[p + 7] * d + pull[p + 10] * e + pull[p + 11] * g;
      }
      out[2 * node] = f ? f[2 * node] - s : s;
      out[2 * node + 1] = f ? f[2 * node + 1] - t : t;
    }
  }
}

/** Lets every corner in turn go to where its neighbours want it, one way over the plate or back. */
export function sweep(grid: Grid, back: boolean) {
  const { nx, ny, pull, settle, row, x, f } = grid;
  const step = back ? -1 : 1;
  for (let line = 0; line <= ny; line++) {
    let node = back ? spot(grid, nx, ny - line) : spot(grid, 0, line);
    for (let i = 0; i <= nx; i++, node += step) {
      const here = 2 * node;
      // The corner's own pull must not count, so it moves to nought first.
      x[here] = x[here + 1] = 0;
      let s = f[here];
      let t = f[here + 1];
      let p = 36 * node;
      let n = 2 * (node - row - 1);
      for (let dy = 0; dy < 3; dy++, p += 12, n += 2 * row) {
        const a = x[n];
        const b = x[n + 1];
        const c = x[n + 2];
        const d = x[n + 3];
        const e = x[n + 4];
        const g = x[n + 5];
        s -= pull[p] * a + pull[p + 1] * b + pull[p + 4] * c;
        s -= pull[p + 5] * d + pull[p + 8] * e + pull[p + 9] * g;
        t -= pull[p + 2] * a + pull[p + 3] * b + pull[p + 6] * c;
        t -= pull[p + 7] * d + pull[p + 10] * e + pull[p + 11] * g;
      }
      const k = 4 * node;
      x[here] = settle[k] * s + settle[k + 1] * t;
      x[here + 1] = settle[k + 2] * s + settle[k + 3] * t;
    }
  }
}
