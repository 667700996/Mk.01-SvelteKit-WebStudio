/**
 * The pane as a thing to make. It is apart from `lens.ts`, which only the worker needs: if the page
 * and the worker's stand-in shared a module, the bundler would fold it into the lab's chunk, and
 * SvelteKit would no longer find the styles of that chunk.
 */
import { type Face, type Spot, toStl } from "../stl";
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

/** Cells of the pane. The word is found, drawn and exported on this grid. */
export const PANE: Grid = { width: 512, height: 256 };
/** Millimetres that it can hang above the table. */
export const DISTANCE = { min: 8, max: 2 * glassDefaults.focus };

/** The sun is not a point: seen from here it is about half a degree across. */
export const SUN = 0.53;

/** The pane as a closed solid, for a printer or a mill: binary STL, in
 * millimetres. The shaped side is up, because that is how it would be cut. */
export function paneFile(
  relief: ArrayLike<number>,
  { width, height }: Grid,
  glass: Glass,
): ArrayBuffer {
  const cell = glass.across / width;
  const faces: Face[] = [];
  const face = (...corners: Face) => void faces.push(corners);
  // Turned over about its length: the underside faces up, and y runs the other way.
  const top = (x: number, y: number): Spot => [
    (x + 0.5) * cell,
    (height - 0.5 - y) * cell,
    glass.thick - relief[y * width + x],
  ];
  const flat = ([x, y]: Spot): Spot => [x, y, 0];
  for (let y = 0; y < height - 1; y++)
    for (let x = 0; x < width - 1; x++) {
      const [a, b, c, d] = [top(x, y), top(x + 1, y), top(x, y + 1), top(x + 1, y + 1)];
      face(a, c, b);
      face(b, c, d);
    }
  const rim: Spot[] = [];
  for (let x = 0; x < width - 1; x++) rim.push(top(x, height - 1));
  for (let y = height - 1; y > 0; y--) rim.push(top(width - 1, y));
  for (let x = width - 1; x > 0; x--) rim.push(top(x, 0));
  for (let y = 0; y < height - 1; y++) rim.push(top(0, y));
  const middle: Spot = [glass.across / 2, (cell * height) / 2, 0];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % rim.length];
    face(flat(a), b, a);
    face(flat(a), flat(b), b);
    face(middle, flat(b), flat(a));
  });
  return toStl(faces, "MK.01 Caustic Lens, millimetres, shaped side up");
}
