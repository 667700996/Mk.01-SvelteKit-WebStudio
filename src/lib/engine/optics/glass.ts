/**
 * The pane itself: what it is made of, and the pane as a thing to make.
 *
 * Kept apart from `lens.ts`, which only the worker needs. If the page and the
 * worker's stand-in shared a module, the bundler would fold it into the lab's
 * chunk, and SvelteKit would no longer find the styles of that chunk.
 */
import type { Grid } from "./transport";

export interface Glass {
  /** Width of the pane; its height follows from the grid. */
  across: number;
  /** Thickness, on average. */
  thick: number;
  /** Refractive index. */
  index: number;
  /** Distance from the underside to the table at which the word is sharp. */
  focus: number;
}

/** Acrylic, the size of a phone. */
export const glassDefaults: Glass = { across: 120, thick: 8, index: 1.49, focus: 120 };

/** The sun is not a point: seen from here it is about half a degree across. */
export const SUN = 0.53;

type Point = [number, number, number];

/**
 * The pane as a closed solid, for a printer or a mill: binary STL, in
 * millimetres. The shaped side is up, because that is how it would be cut.
 */
export function toStl(
  relief: ArrayLike<number>,
  { width, height }: Grid,
  glass: Glass,
): ArrayBuffer {
  const cell = glass.across / width;
  const around = 2 * (width - 1) + 2 * (height - 1);
  const count = 2 * (width - 1) * (height - 1) + 2 * around + around;
  const buffer = new ArrayBuffer(84 + 50 * count);
  const view = new DataView(buffer);
  "MK.01 Caustic Lens, millimetres, shaped side up"
    .split("")
    .forEach((letter, i) => view.setUint8(i, letter.charCodeAt(0)));
  view.setUint32(80, count, true);
  let at = 84;
  const face = (...points: Point[]) => {
    const [a, b, c] = points;
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const length = Math.hypot(...n) || 1;
    for (const v of [...n.map((k) => k / length), ...a, ...b, ...c]) {
      view.setFloat32(at, v, true);
      at += 4;
    }
    at += 2;
  };
  // Turned over about its length: the underside faces up, and y runs the other way.
  const top = (x: number, y: number): Point => [
    (x + 0.5) * cell,
    (height - 0.5 - y) * cell,
    glass.thick - relief[y * width + x],
  ];
  const flat = ([x, y]: Point): Point => [x, y, 0];
  for (let y = 0; y < height - 1; y++)
    for (let x = 0; x < width - 1; x++) {
      const [a, b, c, d] = [top(x, y), top(x + 1, y), top(x, y + 1), top(x + 1, y + 1)];
      face(a, c, b);
      face(b, c, d);
    }
  const rim: Point[] = [];
  for (let x = 0; x < width - 1; x++) rim.push(top(x, height - 1));
  for (let y = height - 1; y > 0; y--) rim.push(top(width - 1, y));
  for (let x = width - 1; x > 0; x--) rim.push(top(x, 0));
  for (let y = 0; y < height - 1; y++) rim.push(top(0, y));
  const middle: Point = [glass.across / 2, (cell * height) / 2, 0];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    face(flat(a), b, a);
    face(flat(a), flat(b), b);
    face(middle, flat(b), flat(a));
  });
  return buffer;
}
