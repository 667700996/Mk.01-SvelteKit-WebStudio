/** Words as cells: letters of one cell's stroke, seven high, far enough apart to be solved alone. */
import type { Field } from "./rule";
import { ROOM } from "./past";

/** Seven rows from the top, five cells to a digit. The last cell of a row is worth 1. */
const DRAWN: Record<string, string> = {
  A: "ehhvhhh",
  B: "uhhuhhu",
  C: "ehggghe",
  D: "uhhhhhu",
  E: "vgguggv",
  F: "vgguggg",
  G: "ehgnhhe",
  H: "hhhvhhh",
  I: "7222227",
  J: "72222ic",
  K: "hikokih",
  L: "ggggggv",
  M: "hrllhhh",
  N: "hhpljhh",
  O: "ehhhhhe",
  P: "uhhuggg",
  Q: "ehhhlid",
  R: "uhhukih",
  S: "fgge11u",
  T: "v444444",
  U: "hhhhhhe",
  V: "hhhhha4",
  W: "hhhllla",
  X: "hha4ahh",
  Y: "hha4444",
  Z: "v1248gv",
  0: "ehjlphe",
  1: "2622227",
  2: "eh1248v",
  3: "v2421he",
  4: "26aiv22",
  5: "vgu11he",
  6: "68guhhe",
  7: "v124888",
  8: "ehhehhe",
  9: "ehhf12c",
  ".": "0000033",
  "!": "1111101",
  "?": "eh12404",
  "-": "0007000",
};
const HIGH = 7;
/** Between two letters: room for the past of both, and two cells that see only one of them. */
const APART = 2 * ROOM.x + 2;

/** A sign as cells, and how many of its rows stand above the line that letters stand on. */
interface Sign {
  rows: number[][];
  above: number;
}

/** Any other sign, from the typeface, as well as so few cells can. */
function sampled(sign: string, fontFamily: string): Sign {
  const [tall, base] = [28, 18];
  const wide = 2 * tall + 12 * sign.length;
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [wide, tall];
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = `500 12px ${fontFamily}`;
  g.textAlign = "center";
  g.fillText(sign, wide / 2, base);
  const { data } = g.getImageData(0, 0, wide, tall);
  const solid = (x: number, y: number) => data[4 * (y * wide + x) + 3] > 110;
  const light = (x: number, y: number) => {
    const [r, green, b] = data.subarray(4 * (y * wide + x));
    return 0.3 * r + 0.6 * green + 0.1 * b;
  };
  let [sum, count] = [0, 0];
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < wide; x++) if (solid(x, y)) [sum, count] = [sum + light(x, y), count + 1];
  const mean = sum / Math.max(1, count);
  // The ink is black. A sign that is not has colours of its own, and would be one solid patch:
  // what counts there is its edge, and what is darker than the rest.
  const coloured = mean > 40;
  const on = (x: number, y: number) =>
    solid(x, y) &&
    (!coloured ||
      light(x, y) < mean - 30 ||
      !(solid(x - 1, y) && solid(x + 1, y) && solid(x, y - 1) && solid(x, y + 1)));
  const rows = Array.from({ length: tall }, (_, y) =>
    Array.from({ length: wide }, (_, x) => (on(x, y) ? 1 : 0)),
  );
  const used = rows.map((row) => row.some(Boolean));
  const [top, bottom] = [used.indexOf(true), used.lastIndexOf(true)];
  if (top < 0) return { rows: [], above: 0 };
  const columns = rows[0].map((_, x) => rows.some((row) => row[x]));
  const [left, right] = [columns.indexOf(true), columns.lastIndexOf(true)];
  return {
    rows: rows.slice(top, bottom + 1).map((row) => row.slice(left, right + 1)),
    // Capitals of the typeface are higher than the letters above. Nothing small may top those.
    above: Math.min(base - top, Math.max(HIGH, bottom + 1 - top)),
  };
}

function signOf(sign: string, fontFamily: string): Sign {
  const drawn = DRAWN[sign.toUpperCase()];
  if (!drawn) return sampled(sign, fontFamily);
  const rows = [...drawn].map((digit) => parseInt(digit, 32));
  const wide = Math.max(...rows).toString(2).length;
  return {
    rows: rows.map((row) => Array.from({ length: wide }, (_, i) => (row >> (wide - 1 - i)) & 1)),
    above: HIGH,
  };
}

/** Scripts that run from right to left, and scripts whose letters join or change side by side. */
const LEFTWARDS =
  /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
const JOINED =
  /^[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Nko}\p{Script=Mongolian}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** The signs of a word from left to right, as they are to stand. Letters that join are one sign. */
export function inOrder(word: string): string[] {
  const signs: string[] = [];
  for (const { segment } of new Intl.Segmenter().segment(word)) {
    const last = signs.length - 1;
    if (last >= 0 && JOINED.test(segment) && JOINED.test(signs[last])) signs[last] += segment;
    else signs.push(segment);
  }
  if (!signs.some((sign) => LEFTWARDS.test(sign))) return signs;
  // Everything runs the way of the first letter, but for runs that go the other way.
  const leftwards = (sign: string) =>
    LEFTWARDS.test(sign) ? true : /[\p{L}\p{N}]/u.test(sign) ? false : null;
  const whole = signs.map(leftwards).find((way) => way !== null)!;
  const runs: { way: boolean; signs: string[] }[] = [];
  for (const sign of signs) {
    const way = leftwards(sign) ?? whole;
    const run = runs[runs.length - 1];
    if (run?.way === way) run.signs.push(sign);
    else runs.push({ way, signs: [sign] });
  }
  if (whole) runs.reverse();
  return runs.flatMap((run) => (run.way ? run.signs.reverse() : run.signs));
}

/** The word on a field with this much room around it. */
export function sow(word: string, fontFamily: string, around: { x: number; y: number }): Field {
  const signs = inOrder(word).map((sign) => (sign.trim() ? signOf(sign, fontFamily) : null));
  const above = Math.max(HIGH, ...signs.map((sign) => sign?.above ?? 0));
  const below = Math.max(0, ...signs.map((sign) => (sign ? sign.rows.length - sign.above : 0)));
  const places = signs.reduce<number[]>(
    (at, sign) => [
      ...at,
      at[at.length - 1] + (sign?.rows[0]?.length ?? 0) + (sign?.rows.length ? APART : 4),
    ],
    [0],
  );
  const wide = Math.max(1, places[places.length - 1] - APART);
  const [width, height] = [wide + 2 * around.x, above + below + 2 * around.y];
  const cells = new Uint8Array(width * height);
  signs.forEach((sign, i) =>
    sign?.rows.forEach((row, y) =>
      row.forEach((on, x) => {
        if (on) cells[(around.y + above - sign.above + y) * width + around.x + places[i] + x] = 1;
      }),
    ),
  );
  return { width, height, cells };
}
