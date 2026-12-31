/** Words and alphabets in the typeface of the page, for the first hand and for the reader. */
import { LINE, type Alphabet } from "./reader";
import { blank, HIGH, soften, WIDE, type Picture } from "./picture";

/** Sizes that a word may have, largest first. The reader tries them all. */
export const SIZES = [128, 112, 98, 86, 75, 66, 57, 50, 44];
const WEIGHT = 680;
/** The room between two letters, in ems: marbles and glass need some. */
const TRACKING = 0.07;
/** How high a capital stands, in ems. Half of that lies under the middle of the picture. */
const TALL = 0.727;

const SIGNS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.!?&-"];
export const knows = (word: string) =>
  [...word].every((sign) => sign === " " || SIGNS.includes(sign));

function sheet(width: number, height: number, size: number, family: string) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [width, height];
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = `${WEIGHT} ${size}px ${family}`;
  if ("fontKerning" in g) g.fontKerning = "none";
  if ("letterSpacing" in g) g.letterSpacing = `${TRACKING * size}px`;
  return g;
}
const inkOf = (g: CanvasRenderingContext2D) => {
  const { width, height } = g.canvas;
  const { data } = g.getImageData(0, 0, width, height);
  return Float32Array.from({ length: width * height }, (_, i) => data[4 * i + 3] / 255);
};

/** The word in the middle of a picture, as large as it fits. */
export function printed(word: string, family: string): Picture {
  const fits = (size: number) => sheet(1, 1, size, family).measureText(word).width <= 0.94 * WIDE;
  const size = SIZES.find(fits) ?? SIZES[SIZES.length - 1];
  const g = sheet(WIDE, HIGH, size, family);
  // A word that is too long for the least size is pressed together.
  const wide = Math.min(1, (0.94 * WIDE) / Math.max(1, g.measureText(word).width));
  g.translate(WIDE / 2, HIGH / 2 + (TALL / 2) * size);
  g.scale(wide, 1);
  g.textAlign = "center";
  g.fillText(word, (TRACKING * size) / 2, 0);
  return { ...blank(), ink: inkOf(g) };
}

/**
 * Every sign that the reader knows, in every size, as it looks at half the scale. The page gets a
 * turn between two sizes.
 */
export async function alphabets(family: string): Promise<Alphabet[]> {
  const all: Alphabet[] = [];
  for (const size of SIZES) {
    await new Promise((turn) => setTimeout(turn));
    const probe = sheet(1, 1, size / 2, family);
    const widths = SIGNS.map((sign) => Math.max(2, Math.floor(probe.measureText(sign).width)));
    // Side by side with room between them, so that one look at the canvas does for all.
    const lefts: number[] = [];
    let whole = 0;
    for (const width of widths) {
      lefts.push(whole);
      whole += width + size;
    }
    const g = sheet(whole, LINE.height, size / 2, family);
    // Half of the room between letters on either side.
    SIGNS.forEach((sign, i) =>
      g.fillText(sign, lefts[i] + (TRACKING * size) / 4, LINE.height / 2 + (TALL / 4) * size),
    );
    const ink = inkOf(g);
    all.push(
      SIGNS.map((sign, i) => {
        const [width, own] = [widths[i], new Float32Array(widths[i] * LINE.height)];
        for (let y = 0; y < LINE.height; y++)
          own.set(ink.subarray(y * whole + lefts[i], y * whole + lefts[i] + width), y * width);
        return { sign, width, ink: soften({ width, height: LINE.height, ink: own }, 1).ink };
      }),
    );
  }
  return all;
}
