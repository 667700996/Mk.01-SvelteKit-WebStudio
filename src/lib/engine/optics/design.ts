/**
 * The whole job: where the light must go, the glass that sends it there, and rays through the
 * result to see where they really land.
 */
import type { Glass } from "./glass";
import { soften, solvePoisson } from "./cosine";
import { correlation, shapeLens, shrink, trace } from "./lens";
import { type Grid, normalise, transport } from "./transport";

export interface LensJob {
  /** 0…1 per cell, row 0 nearest to the reader. */
  coverage: Float32Array;
  width: number;
  height: number;
  /** Light between the letters, against 1 on them. */
  floor: number;
  /** Its thickness is found here. */
  glass: Omit<Glass, "thick">;
}

export interface LensProof {
  rays: number;
  /** Share of the light that should fall on the letters, and that did. */
  asked: number;
  /** What a flat pane would leave there: the part of the table they cover. */
  flat: number;
  landed: number;
  /** Of the light on the table with the light that was asked for. */
  correlation: number;
  /** The same of a pane that was made the plain way, with the same rays. */
  plain: { landed: number; correlation: number } | null;
}

export type LensNews =
  | { type: "round"; round: number; rounds: number; misplaced: number }
  | {
      type: "lens";
      /** Millimetres above the mean of the underside. */
      relief: Float32Array;
      width: number;
      height: number;
      /** Millimetres from the lowest point of the underside to the highest. */
      depth: number;
      thick: number;
      took: number;
    }
  | { type: "proof"; proof: LensProof };

/** Millimetres of glass where it is thinnest. */
const THINNEST = 2;
const RAYS = 2_000_000;
/** The search knows where light goes from cell to cell, and no better: steps in the glass, and a
 * grain in the light. Spread over so many cells, most of it is gone, but no edge. */
const SMOOTH = 0.7;

/** Points spread more evenly than chance would (Roberts' R₂ sequence), x and y
 * in turn. Chance alone would leave a grain of 13% in the light it counts. */
export function scattered() {
  const G = 1.324717957244746; // g³ = g + 1
  let n = 1;
  return () => {
    const k = n++;
    return k % 2 ? (((k + 1) / 2) * (1 / G)) % 1 : ((k / 2) * (1 / (G * G))) % 1;
  };
}

/** Strengths at which the plain way is tried, and the rays that tell which of them is the best. */
const STRENGTHS = [0.5, 0.6, 0.7, 0.8, 0.9, 1];
const TRIAL = 200_000;

/** The plain way: glass bends light together as much as it is curved, so curve it as much as the
 * word is bright. That leaves out that light which has moved is not where it was: with a strong
 * word the rays cross before they arrive, and a little less is better than all of it. */
function plainly(wanted: Float64Array, { width, height }: Grid, strength: number) {
  const psi = wanted.map((light) => strength * (1 - light));
  solvePoisson(psi, width, height, 1 / height);
  return psi;
}

export function* designLens({
  coverage,
  width,
  height,
  floor,
  glass: made,
}: LensJob): Generator<LensNews> {
  const began = performance.now();
  const grid = { width, height };
  const wanted = normalise(Float64Array.from(coverage, (c) => floor + (1 - floor) * c));
  let psi: Float64Array | null = null;
  for (const step of transport(wanted, grid)) {
    psi = step.psi;
    yield { type: "round", round: step.round, rounds: step.rounds, misplaced: step.misplaced };
  }
  const pane = paneOf(psi!, grid, made);
  const took = performance.now() - began;
  yield {
    type: "lens",
    relief: Float32Array.from(pane.relief),
    ...grid,
    depth: pane.depth,
    thick: pane.glass.thick,
    took,
  };

  const check = ({ relief, glass }: Pane, rays = RAYS) => {
    const light = trace(relief, grid, glass, { rays, random: scattered() });
    return {
      landed: on(light),
      correlation: correlation(shrink(light, grid, 2), shrink(wanted, grid, 2)),
    };
  };
  const on = (field: Float64Array) =>
    field.reduce((sum, l, i) => sum + l * coverage[i], 0) / field.length;
  const flat = coverage.reduce((a, b) => a + b, 0) / coverage.length;
  const proof = { rays: RAYS, asked: on(wanted), flat, ...check(pane), plain: null };
  yield { type: "proof", proof };
  const others = STRENGTHS.map((strength) => paneOf(plainly(wanted, grid, strength), grid, made));
  const trials = others.map((other) => check(other, TRIAL).landed);
  const best = others[trials.indexOf(Math.max(...trials))];
  yield { type: "proof", proof: { ...proof, plain: check(best) } };
}

interface Pane {
  relief: Float64Array;
  depth: number;
  glass: Glass;
}

/** The pane that throws light as far as this says, as thin as it can be. */
function paneOf(psi: Float64Array, grid: Grid, made: LensJob["glass"]): Pane {
  const smooth = soften(psi, grid.width, grid.height, SMOOTH);
  const relief = shapeLens(smooth, grid, { ...made, thick: 0 });
  const low = relief.reduce((a, b) => Math.min(a, b));
  const high = relief.reduce((a, b) => Math.max(a, b));
  return { relief, depth: high - low, glass: { ...made, thick: THINNEST + high } };
}
