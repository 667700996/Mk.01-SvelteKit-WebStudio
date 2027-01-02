/** Where the letters lie on the dish, and how their own little sheets come together on it. */
import type { Box } from "./grow";
import type { Letter, Word } from "./letters";
import type { Seed } from "./seeds";

/** How much of the dish stays free around the word at least, in cells, and how wide it is at least. */
const AROUND = { aside: 24, above: 22 };
const WIDE = 190;

export interface Layout extends Box {
  left: number;
  top: number;
}

/** A dish of the shape of the stage, with the word in its middle. */
export function layoutOf(word: Word, aspect: number): Layout {
  const wide = Math.max(
    WIDE,
    word.width + 2 * AROUND.aside,
    aspect * (word.height + 2 * AROUND.above),
  );
  const [width, height] = [Math.round(wide), Math.round(wide / aspect)];
  return {
    width,
    height,
    left: Math.round((width - word.width) / 2),
    top: Math.round((height - word.height) / 2),
  };
}

/** Lays the sheet of every letter on a large one. Where two of them overlap, the one with more counts. */
export function gather(
  { width, height, left, top }: Layout,
  letters: readonly Letter[],
  sheets: readonly (ArrayLike<number> | null | undefined)[],
): Float32Array {
  const all = new Float32Array(width * height);
  letters.forEach((letter, n) => {
    const sheet = sheets[n];
    if (!sheet) return;
    const [x0, y0] = [left + letter.left, top + letter.top];
    for (let y = Math.max(0, -y0); y < Math.min(letter.height, height - y0); y++)
      for (let x = Math.max(0, -x0); x < Math.min(letter.width, width - x0); x++) {
        const i = (y0 + y) * width + x0 + x;
        all[i] = Math.max(all[i], sheet[y * letter.width + x]);
      }
  });
  return all;
}

/** The seeds of every letter, in cells of the dish. */
export const placed = (
  { left, top }: Layout,
  letters: readonly Letter[],
  seeds: readonly (readonly Seed[] | undefined)[],
): Seed[] =>
  letters.flatMap((letter, n) =>
    (seeds[n] ?? []).map(([ax, ay, bx, by]): Seed => {
      const [x, y] = [left + letter.left, top + letter.top];
      return [ax + x, ay + y, bx + x, by + y];
    }),
  );
