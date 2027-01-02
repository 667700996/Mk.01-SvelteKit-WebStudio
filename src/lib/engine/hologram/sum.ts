/**
 * The light on a card the long way: the wave of every square of the pane, added up at one point
 * (Rayleigh and Sommerfeld). It knows neither the Fourier transforms nor Fresnel's shortcut of the
 * search, so it can tell whether they were right.
 */
import { LAMPS, landing, PIXEL } from "./light";

/** How deep the glass is etched, row by row from the bottom. */
export interface Pane {
  many: number;
  depths: Float32Array;
}

const sinc = (x: number) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));

/** How bright it is at a point, where 1 is the mean over all that one lamp can light there. A square is
 * so small that its own waves only differ by the angle: they add up to a product of two sines. */
export function lightAt(
  { many, depths }: Pane,
  lamp: number,
  [x, y, away]: readonly [number, number, number],
) {
  const { wave, ahead } = LAMPS[lamp];
  const turn = (2 * Math.PI) / wave;
  const early = 2 * Math.PI * ahead;
  let [re, im] = [0, 0];
  for (let row = 0; row < many; row++) {
    const dy = y - (row + 0.5 - many / 2) * PIXEL;
    const flat = dy * dy + away * away;
    for (let col = 0; col < many; col++) {
      const dx = x - (col + 0.5 - many / 2) * PIXEL;
      const far = Math.sqrt(dx * dx + flat);
      const own = sinc((PIXEL * dx) / (wave * far)) * sinc((PIXEL * dy) / (wave * far));
      const size = (own * away) / (far * far);
      const angle = turn * far - early * depths[row * many + col];
      const [c, s] = [Math.cos(angle), Math.sin(angle)];
      re += size * s;
      im -= size * c;
    }
  }
  const field = PIXEL ** 2 / wave;
  const mean = ((many * PIXEL ** 2) / (wave * away)) ** 2;
  return ((re * re + im * im) * field ** 2) / mean;
}

/** One row of a picture: every `step`th place from `from` to `to`, in steps from the middle. */
export interface Row {
  lamp: number;
  away: number;
  row: number;
  from: number;
  to: number;
  step: number;
}
export interface SumJob {
  pane: Pane;
  rows: Row[];
}
export function* sums({ pane, rows }: SumJob): Generator<number[]> {
  for (const { lamp, away, row, from, to, step } of rows) {
    const found: number[] = [];
    for (let col = from; col < to; col += step)
      found.push(lightAt(pane, lamp, [...landing(LAMPS[lamp], pane.many, away, col, row), away]));
    yield found;
  }
}

/** How far two rows are apart, as a share of the brightness in the first. */
export function apart(row: readonly number[], other: readonly number[]) {
  const mean = row.reduce((a, b) => a + b, 0) / row.length;
  const square = row.reduce((sum, light, i) => sum + (light - other[i]) ** 2, 0) / row.length;
  return Math.sqrt(square) / mean;
}
