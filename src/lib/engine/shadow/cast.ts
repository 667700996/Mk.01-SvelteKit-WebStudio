/** The shadow of a surface, cast by its very triangles, and how it compares with the word that it should be. */
import type { Drawing } from "./drawing";
import type { Skin } from "./skin";

/** Cells of the check to a cell of the drawing. */
const FINER = 4;

/** The shadow that the triangles cast on a wall of so many cells, drawn finer than they are. */
export function cast({ points, corners }: Skin, angle: number, width: number, height: number) {
  const [w, h] = [width * FINER, height * FINER];
  const dark = new Uint8Array(w * h);
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const across = (i: number) => (points[3 * i] * c + points[3 * i + 1] * s) * FINER + w / 2;
  const up = (i: number) => points[3 * i + 2] * FINER;
  for (let i = 0; i < corners.length; i += 3) {
    const [ax, bx, cx] = [across(corners[i]), across(corners[i + 1]), across(corners[i + 2])];
    const [ay, by, cy] = [up(corners[i]), up(corners[i + 1]), up(corners[i + 2])];
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    // Every triangle has a twin on the far side of the solid that is turned the other way.
    if (area <= 0) continue;
    const [left, right] = [Math.max(0, Math.floor(Math.min(ax, bx, cx))), Math.max(ax, bx, cx)];
    const [low, high] = [Math.max(0, Math.floor(Math.min(ay, by, cy))), Math.max(ay, by, cy)];
    for (let y = low; y < Math.min(h, high); y++)
      for (let x = left; x < Math.min(w, right); x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        if (
          (bx - ax) * (py - ay) - (px - ax) * (by - ay) >= 0 &&
          (cx - bx) * (py - by) - (px - bx) * (cy - by) >= 0 &&
          (ax - cx) * (py - cy) - (px - cx) * (ay - cy) >= 0
        )
          dark[y * w + x] = 1;
      }
  }
  return { dark, width: w, height: h };
}

/** Whether the word is at a place of the finer wall. Where its tone is known, its edge runs between cells. */
function writer({ ink, tone, width, height }: Drawing) {
  if (!tone)
    return (x: number, y: number) => !!ink[Math.floor(y / FINER) * width + Math.floor(x / FINER)];
  const at = (x: number, y: number) =>
    tone[Math.min(height - 1, Math.max(0, y)) * width + Math.min(width - 1, Math.max(0, x))];
  return (x: number, y: number) => {
    const [u, v] = [(x + 0.5) / FINER - 0.5, (y + 0.5) / FINER - 0.5];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [p, q] = [u - i, v - j];
    const low = at(i, j) * (1 - p) + at(i + 1, j) * p;
    const high = at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p;
    return low * (1 - q) + high * q > 127.5;
  };
}

/** How that shadow compares with the word: the shares of the word that stay lit, and that are dark
 * beside it. It knows nothing of the cells of the solid. */
export function check(solid: Skin, angle: number, drawing: Drawing, base = 0) {
  const { dark, width: w, height: h } = cast(solid, angle, drawing.width, drawing.height);
  const { aside, width } = drawing;
  const written = writer(drawing);
  let [ink, lit, spilt] = [0, 0, 0];
  for (let y = base * FINER; y < h; y++)
    for (let x = 0; x < w; x++) {
      // What stands beside the word for the sake of the others is neither of it nor spilt.
      if (aside?.[Math.floor(y / FINER) * width + Math.floor(x / FINER)]) continue;
      if (written(x, y)) {
        ink++;
        if (!dark[y * w + x]) lit++;
      } else if (dark[y * w + x]) spilt++;
    }
  return { lit: ink ? lit / ink : 0, spilt: ink ? spilt / ink : 0 };
}
