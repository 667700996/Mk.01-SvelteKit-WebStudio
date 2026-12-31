/**
 * Words for the shadows. The engine moves letters to help the words agree, so each comes alone:
 * as wide as the grid it is drawn on, and as high as its word lets it be.
 */
export interface Letter {
  /** Ink from 0 to 1, FINE cells wide and `tall` high, row 0 at the bottom. */
  ink: Uint8Array;
  /** How wide it is meant to be, and how far from the one before it. */
  wide: number;
  gap: number;
}
export interface Lettering {
  letters: Letter[];
  tall: number;
  /** How much of the width the word takes. A short one is not pulled out of shape to fill it. */
  share: number;
}

/** Columns a letter is drawn with. It is stretched to its place later. */
export const FINE = 96;
const PX = 200;
const FINER = 4;
/** How much wider than drawn a word may get. */
const STRETCH = 1.6;
const GAP = 0.09 * PX;
const SPACE = 0.32 * PX;

/**
 * Letters that stand side by side, from left to right. In other scripts they join, stack or run
 * the other way: a word in one of those is drawn whole, as a browser writes it, and stays whole.
 */
const APART =
  /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Common}\p{Script=Inherited}]*$/u;

/** The parts of a word that can be moved apart, as people count letters. */
export function partsOf(word: string) {
  const whole = word.normalize("NFC").trim();
  if (!APART.test(whole)) return [whole];
  return [...new Intl.Segmenter().segment(whole)].map(({ segment }) => segment);
}

/** The word for a drawing `across` cells wide, with `tall` rows for the letters. */
export function lettering(word: string, tall: number, across: number, family: string): Lettering {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  const font = `800 ${PX}px ${family}`;

  // The ink of every part, found by drawing it: the box a font states may be too large.
  const inks: { gap: number; part: string; box: number[] }[] = [];
  let gap = 0;
  const reach = 2 * PX;
  for (const part of partsOf(word)) {
    if (!part.trim()) {
      gap = SPACE;
      continue;
    }
    g.font = font;
    canvas.width = Math.ceil(g.measureText(part).width) + 2 * reach;
    canvas.height = 2 * reach;
    g.font = font;
    g.fillText(part, reach, reach);
    const { data, width, height } = g.getImageData(0, 0, canvas.width, canvas.height);
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < width * height; i++)
      if (data[4 * i + 3] > 127) {
        const [x, y] = [i % width, Math.floor(i / width)];
        box[0] = Math.min(box[0], x);
        box[1] = Math.min(box[1], y);
        box[2] = Math.max(box[2], x + 1);
        box[3] = Math.max(box[3], y + 1);
      }
    if (box[2] < box[0]) continue;
    inks.push({ gap: inks.length ? GAP + gap : 0, part, box: box.map((v) => v - reach) });
    gap = 0;
  }
  if (!inks.length) return { letters: [], tall, share: 0 };

  // Round letters reach a little below the line that straight ones stand on. Here all stand on
  // it. And a word without a tall letter, such as a dash, keeps its place in the line.
  const deepest = Math.max(...inks.map(({ box }) => box[3]));
  const near = 0.05 * PX;
  const line = Math.min(...inks.map(({ box }) => box[3]).filter((y) => y > -near));
  const bottom = line < Infinity ? (deepest - line < near ? line : deepest) : 0;
  const top = Math.min(-0.7 * PX, ...inks.map(({ box }) => box[1]));
  const high = bottom - top;

  canvas.width = FINE * FINER;
  canvas.height = tall * FINER;
  const letters = inks.map(({ part, box, gap: before }) => {
    const wide = box[2] - box[0];
    const [sx, sy] = [canvas.width / wide, canvas.height / high];
    g.resetTransform();
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.font = font;
    g.setTransform(sx, 0, 0, sy, -box[0] * sx, -top * sy);
    g.fillText(part, 0, 0);
    const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
    const ink = new Uint8Array(FINE * tall);
    for (let y = 0; y < tall; y++)
      for (let x = 0; x < FINE; x++) {
        let sum = 0;
        for (let dy = 0; dy < FINER; dy++)
          for (let dx = 0; dx < FINER; dx++)
            sum += data[4 * ((y * FINER + dy) * canvas.width + x * FINER + dx) + 3];
        ink[(tall - 1 - y) * FINE + x] = Math.round(sum / FINER ** 2);
      }
    return { ink, wide, gap: before };
  });
  const natural = letters.reduce((sum, letter) => sum + letter.gap + letter.wide, 0) / high;
  return { letters, tall, share: Math.min(1, (STRETCH * natural * tall) / across) };
}
