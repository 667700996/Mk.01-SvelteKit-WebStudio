/**
 * Reads a line of letters without being told what it should say.
 *
 * It knows how each sign of its alphabet looks in this typeface, and looks for the row of signs that,
 * printed side by side, leaves the least difference to the picture. Where one sign ends is as open
 * as what it is, so all of it is settled at once: the best reading up to a column is the best over
 * all signs that could end there (Bellman's principle).
 */
import { HIGH, soften, WIDE, type Picture } from "./picture";

/** The reader looks at the middle half of a picture, half as fine. */
export const LINE = { width: WIDE / 2, height: HIGH / 4 };

export interface Sign {
  sign: string;
  /** Columns to the next sign, and its ink: rows of so many columns, as high as a line. */
  width: number;
  ink: Float32Array;
}
/** All signs in one size. */
export type Alphabet = Sign[];

/** The line as the reader sees it. */
export function lineOf(mask: Uint8Array): Picture {
  const { width, height } = LINE;
  const ink = new Float32Array(width * height);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (2 * y + HIGH / 4) * WIDE + 2 * x;
      ink[y * width + x] = (mask[i] + mask[i + 1] + mask[i + WIDE] + mask[i + WIDE + 1]) / 4;
    }
  return soften({ width, height, ink }, 1);
}

export interface Reading {
  text: string;
  /** What the printed signs leave over of the picture, as a share of its ink. */
  left: number;
}

/**
 * The price of a sign: this share of the ink of a usual one, so that dust is not read. A full stop has
 * less ink than that to win, and costs less.
 */
const DUST = 0.12;
const SMALL = 0.35;

/** Rows that are added up to one, for a first look. */
const BAND = 8;
/** The ink of every so many rows together. */
function banded(ink: Float32Array, width: number, height: number, down = 0) {
  const bands = new Float32Array(width * Math.ceil(height / BAND));
  for (let y = Math.max(0, down); y < Math.min(height, height + down); y++)
    for (let x = 0; x < width; x++)
      bands[Math.floor(y / BAND) * width + x] += ink[(y - down) * width + x];
  return bands;
}

/** The best reading of a line in one size, moved down by so many rows. */
function readAs(line: Picture, alphabet: Alphabet, down: number): Reading {
  const { width, height, ink } = line;
  const columns = new Float64Array(width);
  for (let i = 0; i < ink.length; i++) columns[i % width] += ink[i] ** 2;
  const whole = columns.reduce((a, b) => a + b, 0);
  const usual =
    alphabet.reduce((sum, sign) => sum + sign.ink.reduce((s, v) => s + v * v, 0), 0) /
    alphabet.length;

  const prices = alphabet.map(({ ink }) =>
    Math.min(DUST * usual, SMALL * ink.reduce((s, v) => s + v * v, 0)),
  );

  const [mine, theirs] = [
    banded(ink, width, height),
    alphabet.map((sign) => banded(sign.ink, sign.width, height, down)),
  ];

  // The least difference up to a column, and the sign that ended there: -1 for none.
  const least = new Float64Array(width + 1).fill(Infinity);
  const last = new Int16Array(width + 1).fill(-1);
  least[0] = 0;
  for (let x = 0; x < width; x++) {
    if (least[x] + columns[x] < least[x + 1]) {
      least[x + 1] = least[x] + columns[x];
      last[x + 1] = -1;
    }
    for (let s = 0; s < alphabet.length; s++) {
      const sign = alphabet[s];
      if (x + sign.width > width) continue;
      const most = least[x + sign.width] - least[x] - prices[s];
      // Rows added up cannot differ by more than the rows themselves (Cauchy and Schwarz). That is
      // enough to turn most signs away.
      let off = 0;
      const [bands, wide] = [theirs[s], sign.width];
      for (let from = 0, row = x; from < bands.length && off < most; from += wide, row += width)
        for (let k = 0; k < wide; k++) off += (mine[row + k] - bands[from + k]) ** 2 / BAND;
      if (off >= most) continue;
      off = 0;
      for (let y = 0; y < height && off < most; y++) {
        const from = (y - down) * sign.width;
        const row = y * width + x;
        const inside = from >= 0 && from < sign.ink.length;
        for (let k = 0; k < sign.width; k++)
          off += (ink[row + k] - (inside ? sign.ink[from + k] : 0)) ** 2;
      }
      if (off < most) {
        least[x + sign.width] = least[x] + off + prices[s];
        last[x + sign.width] = s;
      }
    }
  }
  const signs: string[] = [];
  let paid = 0;
  for (let x = width, gap = 0; x > 0; ) {
    if (last[x] < 0) {
      x -= 1;
      gap += 1;
      continue;
    }
    // A gap as wide as a letter is a space.
    const { sign, width: wide } = alphabet[last[x]];
    if (signs.length && gap > height / 5) signs.push(" ");
    signs.push(sign);
    paid += prices[last[x]];
    gap = 0;
    x -= wide;
  }
  return { text: signs.reverse().join(""), left: whole ? (least[width] - paid) / whole : 1 };
}

/** Reads a picture in whichever size fits best. */
export function read(mask: Uint8Array, sizes: Alphabet[]): Reading {
  const line = lineOf(mask);
  const better = (a: Reading, b: Reading) => (b.left < a.left ? b : a);
  let best: Reading = { text: "", left: 1 };
  let size = 0;
  sizes.forEach((alphabet, i) => {
    const now = readAs(line, alphabet, 0);
    if (now.left < best.left) [best, size] = [now, i];
  });
  for (const down of [-2, -1, 1, 2]) best = better(best, readAs(line, sizes[size], down));
  return { ...best, text: settled(best.text) };
}

const KINDS = [/[A-HJ-NP-Z]/, /[a-km-z]/, /[2-9]/];
/**
 * A bar may be an I, an l or a 1, and a ring an O or a 0. Anybody who reads goes by the company it
 * keeps: the nearest signs to the left and to the right that can be only one thing.
 */
export function settled(text: string): string {
  const kindOf = (sign: string) => KINDS.findIndex((kind) => kind.test(sign));
  const open = (sign: string | undefined) => sign !== undefined && /[Il1O0]/.test(sign);
  return [...text]
    .map((sign, i, all) => {
      if (!open(sign)) return sign;
      let [left, right] = [i - 1, i + 1];
      while (open(all[left])) left -= 1;
      while (open(all[right])) right += 1;
      const near = [all[left], all[right]].filter((one) => one !== undefined).map(kindOf);
      const kind = near[0] ?? -1;
      if (kind < 0 || near.some((one) => one !== kind)) return sign;
      // What begins a word in small letters may well be a capital.
      if (kind === 1) return left < 0 || /[O0]/.test(sign) ? sign : "l";
      return /[O0]/.test(sign) ? "O0"[kind / 2] : "I1"[kind / 2];
    })
    .join("");
}

/** Some signs are the same but for their height, or the same altogether: a word cannot turn on them. */
const TWINS: [RegExp, string][] = [
  [/[Il|1]/g, "I"],
  [/[O0]/g, "O"],
  [/[o]/g, "o"],
];
const plain = (text: string) =>
  TWINS.reduce((now, [these, one]) => now.replace(these, one), text.replace(/\s/g, ""));
export const sameWord = (a: string, b: string) => plain(a) === plain(b);
