import { RADIUS } from "./gas";
import { HIGH, WIDE } from "./layout";

/** Marbles side by side wherever there is ink, as in a box of oranges. */
export function placesIn(ink: (x: number, y: number) => boolean): Int32Array {
  const down = Math.sqrt(3);
  const lattice = (left: number, low: number) => {
    const places: number[] = [];
    for (let row = 0; 1 + low + row * down < HIGH - 1; row++)
      for (let x = 1 + left + (row % 2); x < WIDE - 1; x += 2) {
        const y = 1 + low + row * down;
        const over = [
          [0, 0],
          [0.6, 0],
          [-0.6, 0],
          [0, 0.6],
          [0, -0.6],
        ].filter(([dx, dy]) => ink(x + dx, y + dy));
        if (over.length > 3) places.push(Math.round(x * RADIUS), Math.round(y * RADIUS));
      }
    return places;
  };
  // The rows can start anywhere: where most marbles find room, the letters are best filled.
  let best: number[] = [];
  for (let u = 0; u < 4; u++)
    for (let v = 0; v < 4; v++) {
      const places = lattice(u / 2, (v * down) / 4);
      if (places.length > best.length) best = places;
    }
  return Int32Array.from(best);
}

/** A click finds the nearest marble, no more than so many radii away. */
const REACHED = 5;
/** Which marble somebody means who points there, or −1. All in radii. */
export function marbleAt(places: ArrayLike<number>, x: number, y: number) {
  let [best, off] = [-1, REACHED];
  for (let i = 0; i < places.length / 2; i++) {
    const far = Math.hypot(places[2 * i] - x, places[2 * i + 1] - y);
    if (far < off) [best, off] = [i, far];
  }
  return best;
}
