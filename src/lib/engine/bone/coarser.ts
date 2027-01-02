/**
 * From a grid to one twice as coarse, and back. The stiffness of the coarse plate is the exact
 * product of the two (Galerkin), so thin struts in empty space do not upset it.
 */
import { CELL, CORNERS } from "./cell";
import { place, spot, type Grid } from "./grid";

/** A corner that is held: how hard, sideways and upwards. */
export interface Spring {
  x: number;
  y: number;
  hold: number;
}

/** How much of each corner of a coarse cell a corner of its child sees. Children go by row. */
const SHARES = [0, 1, 2, 3].map((child) =>
  CORNERS.map(([x, y]) => {
    const u = ((child & 1) + x) / 2;
    const v = ((child >> 1) + y) / 2;
    return CORNERS.map(([cx, cy]) => (cx ? u : 1 - u) * (cy ? v : 1 - v));
  }),
);

/** Adds a child's stiffness to that of the coarse cell it lies in. */
function gather(
  into: Float64Array,
  at: number,
  child: Float64Array,
  from: number,
  shares: number[][],
  scale = 1,
) {
  for (let m = 0; m < 4; m++)
    for (let a = 0; a < 4; a++) {
      const left = shares[m][a] * scale;
      if (!left) continue;
      for (let n = 0; n < 4; n++)
        for (let b = 0; b < 4; b++) {
          const w = left * shares[n][b];
          if (!w) continue;
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++)
              into[at + 8 * (2 * a + i) + 2 * b + j] +=
                w * child[from + 8 * (2 * m + i) + 2 * n + j];
        }
    }
}

/** What each child of a coarse cell gives it, if the child has stiffness 1. */
const FAMILY = SHARES.map((shares) => {
  const k = new Float64Array(64);
  gather(k, 0, CELL, 0, shares);
  return k;
});

/** The four children of a coarse cell. */
const child = (nx: number, x: number, y: number, which: number) =>
  (2 * y + (which >> 1)) * nx + 2 * x + (which & 1);

/** The cells of the first coarser grid, 64 numbers each, from how stiff the finest cells are. */
export function firstCells(
  { nx, ny }: Grid,
  stiffness: ArrayLike<number>,
  springs: Spring[],
  into: Float64Array,
) {
  into.fill(0);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      const at = 64 * (y * nx + x);
      for (let which = 0; which < 4; which++) {
        const k = FAMILY[which];
        const e = stiffness[child(2 * nx, x, y, which)];
        for (let i = 0; i < 64; i++) into[at + i] += e * k[i];
      }
    }
  for (const { x, y, hold } of springs) {
    const [cx, cy] = [Math.min(nx - 1, x >> 1), Math.min(ny - 1, y >> 1)];
    const [u, v] = [x / 2 - cx, y / 2 - cy];
    const w = CORNERS.map(([a, b]) => (a ? u : 1 - u) * (b ? v : 1 - v));
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 4; b++)
        for (let i = 0; i < 2; i++)
          into[64 * (cy * nx + cx) + 8 * (2 * a + i) + 2 * b + i] += hold * w[a] * w[b];
  }
}

/** The cells of every further grid, from those of the one before it. */
export function nextCells({ nx, ny }: Grid, above: Float64Array, into: Float64Array) {
  into.fill(0);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++)
      for (let which = 0; which < 4; which++)
        gather(into, 64 * (y * nx + x), above, 64 * child(2 * nx, x, y, which), SHARES[which]);
}

/** Puts cells on their grid, in place of what was there. */
export function lay(grid: Grid, cells: Float64Array) {
  for (let y = 0; y < grid.ny; y++)
    for (let x = 0; x < grid.nx; x++) place(grid, x, y, cells, 64 * (y * grid.nx + x), 1);
}

/** What the fine plate has not met becomes the load of the coarse one. */
export function restrict(fine: Grid, coarse: Grid) {
  coarse.f.fill(0);
  for (let y = 0; y <= coarse.ny; y++)
    for (let x = 0; x <= coarse.nx; x++) {
      const to = 2 * spot(coarse, x, y);
      const mid = spot(fine, 2 * x, 2 * y);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const w = (dx ? 0.5 : 1) * (dy ? 0.5 : 1);
          const from = 2 * (mid + dy * fine.row + dx);
          coarse.f[to] += w * fine.r[from];
          coarse.f[to + 1] += w * fine.r[from + 1];
        }
    }
}

/** How the coarse plate moved is added to how the fine one has. */
export function prolong(coarse: Grid, fine: Grid) {
  for (let y = 0; y <= fine.ny; y++)
    for (let x = 0; x <= fine.nx; x++) {
      const a = spot(coarse, x >> 1, y >> 1);
      const right = x & 1;
      const up = (y & 1) * coarse.row;
      const to = 2 * spot(fine, x, y);
      for (let i = 0; i < 2; i++)
        fine.x[to + i] +=
          (coarse.x[2 * a + i] +
            coarse.x[2 * (a + right) + i] +
            coarse.x[2 * (a + up) + i] +
            coarse.x[2 * (a + up + right) + i]) /
          4;
    }
}
