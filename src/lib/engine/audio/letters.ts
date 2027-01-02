/** The word as ink, drawn with the page's own type to fill the picture that it is to be sung from. */
import { LETTERS } from "./picture";
import { ARC, TALL } from "./wall";

/** Pixels of the drawing to a cell of ink, each way. */
const FINER = 4;
/** The most of the width that a word takes: a little silence is left before and after it. */
const WIDEST = 0.94;
/** A word is stretched until it stands at least this high for its own shape, and not made small. */
const STRETCH = 0.55;

/** Signs that a browser paints in colours. Painted in one, as ink is, they are filled from edge to
 * edge, and only their outline is left. */
const PAINTED = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\u{FE0F}/u;
export const isPainted = (word: string) => PAINTED.test(word);

/** Letters as wide as they are, unless there is no room, and capitals as high as the picture. */
export function lettersOf(word: string, font: (px: number) => string) {
  const { width, height } = LETTERS;
  const canvas = document.createElement("canvas");
  canvas.width = width * FINER;
  canvas.height = height * FINER;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font(200);
  const ink = g.measureText(word);
  // A full stop stays small: there is always room for a capital beside it.
  const up = Math.max(ink.actualBoundingBoxAscent, g.measureText("H").actualBoundingBoxAscent);
  const down = Math.max(ink.actualBoundingBoxDescent, 0);
  const across = Math.max(1, ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight);

  // The wall is this many times wider than high, where the word is.
  const wall = ARC / TALL;
  const wide = Math.min(WIDEST, across / (up + down) / wall);
  // A long word gets less high too, but is stretched rather than made small.
  const rise = Math.min(1, (wide * wall * (up + down)) / across / STRETCH);
  const [sx, sy] = [(wide * canvas.width) / across, (rise * canvas.height) / (up + down)];
  g.setTransform(
    sx,
    0,
    0,
    sy,
    ((1 - wide) / 2) * canvas.width + ink.actualBoundingBoxLeft * sx,
    ((1 - rise) / 2) * canvas.height + up * sy,
  );
  g.fillText(word, 0, 0);

  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  const letters = new Float32Array(width * height);
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++)
      letters[(height - 1 - Math.floor(y / FINER)) * width + Math.floor(x / FINER)] +=
        data[(y * canvas.width + x) * 4 + 3] / 255 / FINER ** 2;
  return letters;
}
