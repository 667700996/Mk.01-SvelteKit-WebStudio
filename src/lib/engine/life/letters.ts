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

/** Any other sign, from the typeface, as well as so few cells can. */
function sampled(sign: string, fontFamily: string): number[][] {
  const canvas = document.createElement("canvas");
  const size = 13;
  canvas.width = canvas.height = 2 * size;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.font = `500 ${size - 1}px ${fontFamily}`;
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.fillText(sign, size, size);
  const { data } = g.getImageData(0, 0, 2 * size, 2 * size);
  const rows = Array.from({ length: 2 * size }, (_, y) =>
    Array.from({ length: 2 * size }, (_, x) => (data[4 * (y * 2 * size + x) + 3] > 110 ? 1 : 0)),
  );
  const used = rows.filter((row) => row.some(Boolean));
  const columns = used[0]?.map((_, x) => used.some((row) => row[x])) ?? [];
  const [from, to] = [columns.indexOf(true), columns.lastIndexOf(true)];
  return from < 0 ? [] : used.map((row) => row.slice(from, to + 1));
}

const rowsOf = (sign: string, fontFamily: string) => {
  const drawn = DRAWN[sign.toUpperCase()];
  if (!drawn) return sampled(sign, fontFamily);
  const rows = [...drawn].map((digit) => parseInt(digit, 32));
  const wide = Math.max(...rows).toString(2).length;
  return rows.map((row) => Array.from({ length: wide }, (_, i) => (row >> (wide - 1 - i)) & 1));
};

/** The word on a field with this much room around it. */
export function sow(word: string, fontFamily: string, around: { x: number; y: number }): Field {
  const signs = [...new Intl.Segmenter().segment(word)].map(({ segment }) =>
    segment.trim() ? rowsOf(segment, fontFamily) : null,
  );
  const tall = Math.max(HIGH, ...signs.map((rows) => rows?.length ?? 0));
  const places = signs.reduce<number[]>(
    (at, rows) => [
      ...at,
      at[at.length - 1] + (rows?.[0]?.length ?? 0) + (rows?.length ? APART : 4),
    ],
    [0],
  );
  const wide = Math.max(1, places[places.length - 1] - APART);
  const [width, height] = [wide + 2 * around.x, tall + 2 * around.y];
  const cells = new Uint8Array(width * height);
  signs.forEach((rows, i) =>
    rows?.forEach((row, y) =>
      row.forEach((on, x) => {
        // All stand on one line.
        if (on) cells[(around.y + tall - rows.length + y) * width + around.x + places[i] + x] = 1;
      }),
    ),
  );
  return { width, height, cells };
}
