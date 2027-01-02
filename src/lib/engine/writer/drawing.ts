/** A word drawn by the browser, large and thin, for its strokes to be found. */

/** Pixels: how large a letter is drawn. Signs with many fine strokes are drawn twice as large. */
const SIZE = 150;
const FINE = /[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/** How thick a stroke of a light typeface is, for the size of a letter. */
const THICK = 1 / 15;
const WEIGHT = 300;
/** No picture gets larger than this, in pixels. */
const MOST = { width: 3600, height: 900 };
/** A sign with colours of its own gets a rim as thick as a stroke. */
const RIM = 0.08;
/** Of such a sign, what is darker than this is ink anyway (0 to 255), and so is what is darker than most by as much. */
const DARK = 40;

/** Ink is black. A sign with colours of its own keeps its rim, and what is darker than the rest. */
function keepLines(ink: Uint8Array, width: number, size: number, data: Uint8ClampedArray) {
  const light = (i: number) => 0.3 * data[4 * i] + 0.6 * data[4 * i + 1] + 0.1 * data[4 * i + 2];
  let [sum, count] = [0, 0];
  ink.forEach((opaque, i) => {
    if (opaque > 127 && light(i) > DARK) [sum, count] = [sum + light(i), count + 1];
  });
  if (!count) return;
  const reach = Math.round(RIM * size);
  const whole = ink.slice();
  for (let i = 0; i < ink.length; i++)
    if (whole[i] && light(i) > DARK && light(i) > sum / count - DARK)
      ink[i] = [-reach, reach, -reach * width, reach * width].some((by) => !whole[i + by])
        ? whole[i]
        : 0;
}

interface Drawing {
  /** How opaque every pixel is, up to 255. */
  ink: Uint8Array;
  width: number;
  height: number;
  /** How thick a stroke of this typeface mostly is here. */
  thick: number;
}

/** Draws the word. Gives nothing for a word without any ink. */
export function drawn(word: string, fontFamily: string): Drawing | null {
  const size = FINE.test(word) ? 2 * SIZE : SIZE;
  const canvas = document.createElement("canvas");
  const font = `${WEIGHT} ${size}px ${fontFamily}`;
  let g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font;
  const metrics = g.measureText(word);
  const room = size / 2;
  const [left, up] = [metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent];
  canvas.width = Math.min(MOST.width, Math.ceil(left + metrics.actualBoundingBoxRight + 2 * room));
  canvas.height = Math.min(
    MOST.height,
    Math.ceil(up + metrics.actualBoundingBoxDescent + 2 * room),
  );
  g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = font;
  g.fillText(word, left + room, up + room);
  const { width, height } = canvas;
  const { data } = g.getImageData(0, 0, width, height);
  const ink = Uint8Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
  keepLines(ink, width, size, data);
  return ink.some((opaque) => opaque > 127) ? { ink, width, height, thick: THICK * size } : null;
}
