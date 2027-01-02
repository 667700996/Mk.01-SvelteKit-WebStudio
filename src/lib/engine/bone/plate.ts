/**
 * How a flat plate gives under a load: linear elasticity in plane stress.
 *
 * The plate is a grid of square cells, each with its own stiffness between 0 and 1. Conjugate
 * gradients solve for how far every corner moves, and one pass of multigrid stands in for the
 * inverse: on grids two, four, eight… times coarser a bend across the plate is only a few cells
 * long.
 *
 *   cell       what it costs to move the corners of one cell
 *   grid       how corners pull on each other, and how they give way
 *   coarser    the same plate on a grid twice as coarse, and the way back
 *   outright   the coarsest plate, solved in one go
 *
 * O. Amir, N. Aage and B. S. Lazarov, "On multigrid-CG for efficient topology optimization," 2014.
 */
import { CELL, CORNERS } from "./cell";
import { firstCells, lay, nextCells, prolong, restrict, type Spring } from "./coarser";
import { apply, createGrid, invert, OWN, place, PULLS, spot, sweep, type Grid } from "./grid";
import { createOutright } from "./outright";

/** A grid with no more corners than this is solved outright. */
const FEW = 60;

/** A sheet of square cells, how stiff each of them is, and how far its corners move under a load. */
interface Plate {
  readonly nx: number;
  readonly ny: number;
  /** Index of the sideways move of a corner; the upward one is next to it. */
  at(x: number, y: number): number;
  /** An empty field of corner moves. */
  field(): Float64Array;
  /** Sets what the plate is made of, cell by cell, and where it is held. */
  make(stiffness: Float32Array | Float64Array, springs: Spring[]): void;
  /** Moves `u` until the forces balance to within `close` of the load. Returns the rounds it took. */
  solve(u: Float64Array, load: Float64Array, close?: number, most?: number): number;
  /** Twice the energy in each cell, had it stiffness 1. Adds to `into`. */
  energy(u: Float64Array, into: Float64Array): void;
}

/** Grids over the same plate, each twice as coarse as the one before, until one is small. */
function gridsOf(nx: number, ny: number): Grid[] {
  const grids = [createGrid(nx, ny)];
  for (let [w, h] = [nx, ny]; w % 2 === 0 && h % 2 === 0 && (w + 1) * (h + 1) > FEW; ) {
    [w, h] = [w / 2, h / 2];
    grids.push(createGrid(w, h));
  }
  return grids;
}

const dot = (a: Float64Array, b: Float64Array) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

export function createPlate(nx: number, ny: number): Plate {
  const grids = gridsOf(nx, ny);
  const [finest] = grids;
  const last = grids.length - 1;
  const outright = createOutright(grids[last]);
  /** 64 numbers for every cell of a coarser grid. The finest needs only its stiffnesses. */
  const cells = grids.map((grid, d) => new Float64Array(d ? 64 * grid.nx * grid.ny : 0));

  /** One pass over all the plates. The coarser ones are cheap, and each is visited twice. */
  const cycle = (depth: number, again = false) => {
    if (depth === last) return outright.solve();
    const grid = grids[depth];
    if (!again) grid.x.fill(0);
    sweep(grid, false);
    apply(grid, grid.x, grid.r, grid.f);
    restrict(grid, grids[depth + 1]);
    cycle(depth + 1);
    if (depth + 1 < last) cycle(depth + 1, true);
    prolong(grids[depth + 1], grid);
    sweep(grid, true);
  };

  const [way, pulled, rest] = [0, 1, 2].map(() => new Float64Array(finest.x.length));

  return {
    nx,
    ny,
    at: (x, y) => 2 * spot(finest, x, y),
    field: () => new Float64Array(finest.x.length),
    make(stiffness, springs) {
      for (const { pull } of grids) pull.fill(0);
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) place(finest, x, y, CELL, 0, stiffness[y * nx + x]);
      for (const { x, y, hold } of springs) {
        const own = PULLS * spot(finest, x, y) + OWN;
        finest.pull[own] += hold;
        finest.pull[own + 3] += hold;
      }
      invert(finest);
      for (let d = 1; d <= last; d++) {
        if (d === 1) firstCells(grids[1], stiffness, springs, cells[1]);
        else nextCells(grids[d], cells[d - 1], cells[d]);
        lay(grids[d], cells[d]);
        invert(grids[d]);
      }
      outright.factor();
    },
    solve(u, load, close = 1e-5, most = 200) {
      apply(finest, u, rest, load);
      const goal = close * Math.sqrt(dot(load, load));
      let before = 0;
      for (let round = 0; round < most; round++) {
        if (Math.sqrt(dot(rest, rest)) <= goal) return round;
        finest.f.set(rest);
        cycle(0);
        const now = dot(rest, finest.x);
        // Straight down first, and then never again along a way that has been gone.
        const more = round ? now / before : 0;
        before = now;
        if (!round) way.fill(0);
        for (let i = 0; i < way.length; i++) way[i] = finest.x[i] + more * way[i];
        apply(finest, way, pulled);
        const step = now / dot(way, pulled);
        // Nothing left to gain in these numbers.
        if (!(step > 0)) return round;
        for (let i = 0; i < way.length; i++) {
          u[i] += step * way[i];
          rest[i] -= step * pulled[i];
        }
      }
      return most;
    },
    energy(u, into) {
      const m = new Float64Array(8);
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          for (let c = 0; c < 4; c++) {
            const n = 2 * spot(finest, x + CORNERS[c][0], y + CORNERS[c][1]);
            m[2 * c] = u[n];
            m[2 * c + 1] = u[n + 1];
          }
          let e = 0;
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 8; j++) e += m[i] * CELL[8 * i + j] * m[j];
          // A cell that only moves along may come out a hair below nought.
          into[y * nx + x] += Math.max(0, e);
        }
    },
  };
}
