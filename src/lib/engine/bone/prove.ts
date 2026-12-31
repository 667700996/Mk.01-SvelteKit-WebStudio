/**
 * What the finished plate is worth: solved again with clean edges, then held against a floor that
 * no shape at all can go under.
 */
import { energyAt } from "./plate";
import { type Bench, work } from "./grow";
import { clamp, HIGH, peek, WIDE } from "./sheet";

/** How much of every cell lies inside the outline, which runs where the field is a half. */
export function cut(field: ArrayLike<number>, from: number, bench: Bench) {
  const { nx, ny, given } = bench;
  const fine = 4;
  const high = (from * HIGH) / WIDE;
  const out = new Float64Array(nx * ny);
  const step = from / nx / fine;
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      let n = 0;
      for (let j = 0; j < fine; j++)
        for (let i = 0; i < fine; i++)
          if (
            peek(field, from, high, (x * fine + i + 0.5) * step, (y * fine + j + 0.5) * step) > 0.5
          )
            n += 1;
      out[y * nx + x] = Math.max(given[y * nx + x], n / fine ** 2);
    }
  return out;
}

/** The bone as a field whose edge runs at a half: where `soft` is more than `level`. */
export const edged = (soft: Float64Array, level: number) =>
  soft.map((s) => clamp(0.5 + 3 * (s - level), 0, 1));

/** How far the weight sags on a finished shape, for a push of 1 on a stiffness of 1. */
export function sagOf(bench: Bench, shape: Float64Array, u = bench.plate.field()) {
  const stiff = shape.map((s) => 1e-6 + (1 - 1e-6) * s);
  bench.plate.make(stiff, bench.springs);
  bench.plate.solve(u, bench.weight, 1e-3, 150);
  return work(bench.weight, u);
}

const FORMS = [0, 0.5, 1].flatMap((y) => [0, 0.5, 1].map((x) => energyAt(x, y)));

/**
 * The least bone that could do, whatever its shape.
 *
 * For any way `u` the sheet might move at all, a plate that lets the weight sag no more than `may`
 * satisfies (push · u)² ≤ may × (the energy that u costs in that plate). The energy is a sum over
 * the bone, so the most that a given amount can cost is what the hardest strained places cost.
 * Turned round: with less bone than this, no choice of places is enough. It holds for every `u`;
 * a good one, the sag of the best sheet of varying thickness, makes it tight.
 *
 * The idea of a frame that no other can beat is A. G. M. Michell's, "The limits of economy of
 * material in frame-structures," 1904.
 */
export function leastBone(bench: Bench, u: Float64Array, may: number) {
  const { nx, ny, plate, given, springs } = bench;
  const push = work(bench.weight, u);
  let need = push ** 2 / may;
  for (const { x, y, hold } of springs)
    need -= hold * (u[plate.at(x, y)] ** 2 + u[plate.at(x, y) + 1] ** 2);
  const hard = new Float64Array(nx * ny);
  const m = new Float64Array(8);
  // Four quarters to a cell, each as hard as its hardest corner: energy bulges upwards in between.
  const quarters = new Float64Array(4 * nx * ny);
  const at = new Float64Array(9);
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) {
      [plate.at(x, y), plate.at(x + 1, y), plate.at(x + 1, y + 1), plate.at(x, y + 1)].forEach(
        (n, c) => {
          m[2 * c] = u[n];
          m[2 * c + 1] = u[n + 1];
        },
      );
      for (let f = 0; f < 9; f++) {
        let e = 0;
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) e += m[i] * FORMS[f][8 * i + j] * m[j];
        at[f] = e;
      }
      const k = y * nx + x;
      for (let q = 0; q < 4; q++) {
        const c = (q >> 1) * 3 + (q & 1);
        quarters[4 * k + q] = Math.max(at[c], at[c + 1], at[c + 3], at[c + 4]);
        hard[k] = Math.max(hard[k], quarters[4 * k + q]);
      }
      need -=
        given[k] *
        (given[k] < 1
          ? hard[k]
          : quarters.subarray(4 * k, 4 * k + 4).reduce((a, b) => a + b, 0) / 4);
    }
  const order = Array.from(quarters.keys()).sort((a, b) => quarters[b] - quarters[a]);
  let bone = 0;
  for (const q of order) {
    if (need <= 0) return bone;
    const room = (1 - given[q >> 2]) / 4;
    bone += Math.min(room, need / quarters[q]);
    need -= room * quarters[q];
  }
  return need > 0 ? Infinity : bone;
}

/** Improves the floor round by round, on the best sheet whose thickness may vary. Yields it in cells. */
export function* floor(bench: Bench, start: Float64Array, may: number, rounds: number) {
  const { nx, ny, plate, given, springs } = bench;
  const cells = nx * ny;
  const sheet = start.slice();
  const u = plate.field();
  const stiff = new Float64Array(cells);
  const effort = new Float64Array(cells);
  let best = 0;
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < cells; i++) stiff[i] = 1e-4 + (1 - 1e-4) * sheet[i];
    plate.make(stiff, springs);
    plate.solve(u, bench.weight, 1e-3, 60);
    best = Math.max(best, leastBone(bench, u, may));
    yield best;
    const sag = work(bench.weight, u);
    effort.fill(0);
    plate.energy(u, effort);
    // At the best sheet every part of it works equally hard, and just hard enough.
    let [low, high] = [-60, 60];
    let mass = 0;
    for (let i = 0; i < cells; i++) mass += sheet[i] - given[i];
    const goal = mass * Math.min(1.3, Math.max(0.75, sag / may));
    const old = sheet.slice();
    for (let k = 0; k < 50; k++) {
      const price = Math.exp((low + high) / 2);
      let sum = 0;
      for (let i = 0; i < cells; i++) {
        sheet[i] = Math.min(1, Math.max(given[i], 1e-3, old[i] * Math.sqrt(effort[i] / price)));
        sum += sheet[i] - given[i];
      }
      if (sum > goal) low = (low + high) / 2;
      else high = (low + high) / 2;
    }
  }
}
