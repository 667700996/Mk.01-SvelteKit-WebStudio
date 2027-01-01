/**
 * What a cause is shown on, and how. A play has one length, from 0, where there is only the cause, to
 * 1, where all of it has happened, and can be shown at any point of it in any order.
 */
import { fromOklab, mixOklab, toOklab, type RGB } from "../../color";
import { HIGH, WIDE } from "../../relay/picture";

export interface Ink {
  paper: RGB;
  ink: RGB;
  accent: RGB;
}
export type Brush = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface Stage {
  g: Brush;
  width: number;
  height: number;
  /** The colour for a value from 0 to 1. */
  tone(at: number, alpha?: number): string;
  ink: RGB;
  paper: string;
  /** Nothing moves: there is time to be exact. */
  still: boolean;
}
export interface Play {
  /** Whether this point can be shown at once. Any other can be shown too, but may take its time. */
  can(at: number): boolean;
  /** Works ahead, a little with every step. */
  ahead: Iterator<void>;
  draw(stage: Stage, at: number): void;
}

export const css = (color: RGB, alpha = 1) =>
  `rgb(${color.map((v) => Math.round(255 * v)).join(" ")} / ${alpha})`;

/** From the accent over its neighbours on the wheel to the ink. */
export function tones({ paper, ink, accent }: Ink) {
  const [L, a, b] = toOklab(accent);
  const aside = (turn: number, lighter: number): RGB =>
    fromOklab([
      L + lighter,
      1.05 * (a * Math.cos(turn) - b * Math.sin(turn)),
      1.05 * (a * Math.sin(turn) + b * Math.cos(turn)),
    ]);
  const dark = toOklab(paper)[0] < 0.5;
  // Violet, the accent, and a cold green, darker or lighter as the paper needs it.
  const stops = [
    aside(0.75, 0),
    accent,
    aside(-1.1, dark ? 0.08 : -0.02),
    mixOklab(accent, ink, 0.8),
  ];
  const steps = Array.from({ length: 64 }, (_, i) => {
    const at = (i / 63) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(at));
    return mixOklab(stops[k], stops[k + 1], at - k);
  });
  return (at: number, alpha = 1) =>
    css(steps[Math.round(63 * Math.min(1, Math.max(0, at || 0)))], alpha);
}

export const mix = (a: number, b: number, part: number) => a + (b - a) * part;
/** 0 before the one moment, 1 after the other, with a soft start and a soft end between them. */
export function ramp(at: number, from: number, to: number) {
  const part = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return part * part * (3 - 2 * part);
}

/**
 * Things that lie wider than high stand on their side on a poster, and lie down when they happen.
 * This is where their points are on the way from the one to the other: `x` and `y` from their middle,
 * with y up. `size` is how large the whole thing is, and it gets no larger than the plate on the way.
 */
export function lying(
  { width, height }: Stage,
  down: number,
  standing: number,
  flat: number,
  size: { width: number; height: number },
) {
  const turn = (Math.PI / 2) * (1 - down);
  const [across, upright] = [Math.cos(turn), Math.sin(turn)];
  const scale = Math.min(
    mix(standing, flat, down),
    (1.08 * width) / (size.width * across + size.height * upright),
    (1.08 * height) / (size.width * upright + size.height * across),
  );
  const [c, s] = [scale * across, scale * upright];
  return {
    scale,
    x: (x: number, y: number) => width / 2 + c * x + s * y,
    y: (x: number, y: number) => height / 2 + s * x - c * y,
    /** The same for a whole drawing. */
    lay: (g: Brush) => g.transform(c, s, s, -c, width / 2, height / 2),
  };
}

/** What comes of it is shown across the whole stage, in its middle: this is a point of that picture. */
export const pointOf = ({ width }: Stage) => width / WIDE;
export const topOf = (stage: Stage) => (stage.height - HIGH * pointOf(stage)) / 2;

/**
 * So many shapes, those of one colour all at once. The value of a shape lies between 0 and 1, and one
 * below 0 is left out. They go straight to the canvas: lists or `Path2D` objects made for every frame
 * pile up, and when the browser clears them away, the picture stands still for a fifth of a second.
 */
export function byTone(
  { g, tone }: Stage,
  alpha: number,
  values: Float32Array,
  shape: (g: Brush, i: number) => void,
  count = 14,
) {
  for (let k = 0; k < count; k++) {
    g.beginPath();
    for (let i = 0; i < values.length; i++)
      if (values[i] >= 0 && Math.round((count - 1) * Math.min(1, values[i])) === k) shape(g, i);
    g.fillStyle = tone(k / (count - 1), alpha);
    g.fill();
  }
}

/** A picture in points, to be drawn at any size. */
export function plate(width: number, height: number) {
  const canvas = new OffscreenCanvas(width, height);
  const g = canvas.getContext("2d")!;
  const image = g.createImageData(width, height);
  return {
    canvas,
    data: image.data,
    put: () => g.putImageData(image, 0, 0),
  };
}

/** The numbers of a colour that `css` has written. */
export const partsOf = (colour: string) => colour.match(/\d+/g)!.slice(0, 3).map(Number);
