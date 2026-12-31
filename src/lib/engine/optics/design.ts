/**
 * The whole job, from the picture of a word to a finished pane: find where the
 * light must go, shape the glass that sends it there, then drop rays through
 * the result and see where they really land.
 */
import type { Glass } from "./glass";
import { correlation, shapeLens, shrink, trace } from "./lens";
import { normalise, transport } from "./transport";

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

/**
 * Points spread more evenly than chance would (Roberts' R₂ sequence), x and y
 * in turn. Chance alone would leave a grain of 13% in the light it counts.
 */
export function scattered() {
  const G = 1.324717957244746; // g³ = g + 1
  let n = 1;
  return () => {
    const k = n++;
    return k % 2 ? (((k + 1) / 2) * (1 / G)) % 1 : ((k / 2) * (1 / (G * G))) % 1;
  };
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
  const relief = shapeLens(psi!, grid, { ...made, thick: 0 });
  const low = relief.reduce((a, b) => Math.min(a, b));
  const high = relief.reduce((a, b) => Math.max(a, b));
  const glass = { ...made, thick: THINNEST + high };
  yield {
    type: "lens",
    relief: Float32Array.from(relief),
    width,
    height,
    depth: high - low,
    thick: glass.thick,
    took: performance.now() - began,
  };

  const light = trace(relief, grid, glass, { rays: RAYS, random: scattered() });
  const on = (field: Float64Array) =>
    field.reduce((sum, l, i) => sum + l * coverage[i], 0) / field.length;
  yield {
    type: "proof",
    proof: {
      rays: RAYS,
      asked: on(wanted),
      flat: coverage.reduce((a, b) => a + b, 0) / coverage.length,
      landed: on(light),
      correlation: correlation(shrink(light, grid, 2), shrink(wanted, grid, 2)),
    },
  };
}
