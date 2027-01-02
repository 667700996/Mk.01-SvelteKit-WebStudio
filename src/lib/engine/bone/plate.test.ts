/** The parts of the plate's sums, one by one. What they do together is in bone.test.ts. */
import { describe, expect, it } from "vitest";
import { mulberry32 } from "../random";
import { CELL, CORNERS, POISSON } from "./cell";
import { firstCells, lay, nextCells, prolong, restrict } from "./coarser";
import { apply, createGrid, invert, place, spot, sweep, type Grid } from "./grid";
import { createOutright } from "./outright";

const dot = (a: Float64Array, b: Float64Array) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const size = (a: Float64Array) => Math.sqrt(dot(a, a));
/** Writes a move, or a load, at every corner of a grid that is really there. */
const scatter = ({ nx, ny }: Grid, into: Float64Array, grid: Grid, value: () => number) => {
  for (let y = 0; y <= ny; y++)
    for (let x = 0; x <= nx; x++) for (const k of [0, 1]) into[2 * spot(grid, x, y) + k] = value();
};
const even = (random: () => number) => () => random() - 0.5;

/** A plate of uneven stuff, held at two corners on its left. */
function plate(nx: number, ny: number, random: () => number) {
  const grid = createGrid(nx, ny);
  const stiffness = Float64Array.from({ length: nx * ny }, () => 0.01 + random());
  stiffness.forEach((e, i) => place(grid, i % nx, Math.floor(i / nx), CELL, 0, e));
  const springs = [
    { x: 0, y: 0, hold: 3 },
    { x: 1, y: ny, hold: 5 },
  ];
  for (const { x, y, hold } of springs)
    for (const own of [16, 19]) grid.pull[36 * spot(grid, x, y) + own] += hold;
  return { grid, stiffness, springs };
}

describe("a cell", () => {
  const cost = (move: (x: number, y: number) => [number, number]) => {
    const u = CORNERS.flatMap(([x, y]) => move(x, y));
    return u.reduce((sum, a, i) => sum + u.reduce((s, b, j) => s + a * CELL[8 * i + j] * b, 0), 0);
  };

  it("costs nothing to carry about or to turn", () => {
    expect(cost(() => [1, 0])).toBeCloseTo(0, 12);
    expect(cost(() => [0, 1])).toBeCloseTo(0, 12);
    expect(cost((x, y) => [-y, x])).toBeCloseTo(0, 12);
  });

  it("costs what the book says to stretch and to shear", () => {
    expect(cost((x) => [x, 0])).toBeCloseTo(1 / (1 - POISSON ** 2), 12);
    // Free to get thinner, it costs less: that is what the stiffness of a bar means.
    expect(cost((x, y) => [x, -POISSON * y])).toBeCloseTo(1, 12);
    expect(cost((x, y) => [y, 0])).toBeCloseTo(1 / (2 * (1 + POISSON)), 12);
  });
});

describe("a grid", () => {
  it("pulls as all of its cells together do", () => {
    const random = mulberry32(3);
    const { grid, stiffness, springs } = plate(7, 5, random);
    const [x, out] = [grid.x.slice(), grid.x.slice()];
    scatter(grid, x, grid, even(random));
    apply(grid, x, out);
    let sum = 0;
    stiffness.forEach((e, i) => {
      const u = CORNERS.flatMap(([a, b]) => {
        const at = 2 * spot(grid, (i % 7) + a, Math.floor(i / 7) + b);
        return [x[at], x[at + 1]];
      });
      for (let a = 0; a < 8; a++)
        for (let b = 0; b < 8; b++) sum += e * u[a] * CELL[8 * a + b] * u[b];
    });
    for (const { x: a, y: b, hold } of springs) {
      const at = 2 * spot(grid, a, b);
      sum += hold * (x[at] ** 2 + x[at + 1] ** 2);
    }
    expect(dot(x, out)).toBeCloseTo(sum, 10);
  });

  it("leaves no corner unhappy that has just been let go", () => {
    const random = mulberry32(4);
    const { grid } = plate(6, 6, random);
    invert(grid);
    scatter(grid, grid.f, grid, even(random));
    // The last corner of a sweep sees all others where they stay.
    for (const [back, x, y] of [
      [false, 6, 6],
      [true, 0, 0],
    ] as const) {
      // prettier-ignore
      sweep(grid, back);
      apply(grid, grid.x, grid.r, grid.f);
      const at = 2 * spot(grid, x, y);
      expect(Math.hypot(grid.r[at], grid.r[at + 1])).toBeLessThan(1e-12);
    }
    const before = size(grid.r);
    for (let k = 0; k < 20; k++) sweep(grid, k % 2 > 0);
    apply(grid, grid.x, grid.r, grid.f);
    expect(size(grid.r)).toBeLessThan(0.5 * before);
  });
});

describe("a grid twice as coarse", () => {
  it("is as stiff as the fine one, moved only as the coarse one can move", () => {
    const random = mulberry32(5);
    const { grid, stiffness, springs } = plate(16, 8, random);
    const grids = [grid, createGrid(8, 4), createGrid(4, 2)];
    const cells = [new Float64Array(64 * 32), new Float64Array(64 * 8)];
    firstCells(grids[1], stiffness, springs, cells[0]);
    nextCells(grids[2], cells[0], cells[1]);
    lay(grids[1], cells[0]);
    lay(grids[2], cells[1]);
    const cost = (one: Grid) => {
      apply(one, one.x, one.r);
      return dot(one.x, one.r);
    };
    scatter(grids[2], grids[2].x, grids[2], even(random));
    prolong(grids[2], grids[1]);
    prolong(grids[1], grids[0]);
    expect(cost(grids[1])).toBeCloseTo(cost(grids[2]), 10);
    expect(cost(grids[0])).toBeCloseTo(cost(grids[2]), 10);
  });

  it("is pushed by as much as the fine one: down is the mirror image of up", () => {
    const random = mulberry32(6);
    const [fine, coarse] = [createGrid(8, 8), createGrid(4, 4)];
    scatter(fine, fine.r, fine, even(random));
    scatter(coarse, coarse.x, coarse, even(random));
    restrict(fine, coarse);
    prolong(coarse, fine);
    expect(dot(coarse.x, coarse.f)).toBeCloseTo(dot(fine.x, fine.r), 12);
  });
});

it("the coarsest grid is solved outright", () => {
  const random = mulberry32(7);
  const { grid } = plate(8, 5, random);
  const outright = createOutright(grid);
  outright.factor();
  scatter(grid, grid.f, grid, even(random));
  outright.solve();
  apply(grid, grid.x, grid.r, grid.f);
  expect(size(grid.r)).toBeLessThan(1e-10 * size(grid.f));
});
