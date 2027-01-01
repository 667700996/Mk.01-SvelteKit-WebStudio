/**
 * Hangul for a broad pen. There are 11,172 syllables, and no list of them here: a syllable is put
 * together from its two to six letters as it is when written by hand. Its first letters stand at the top,
 * the vowel beside them or below, and the last letters at the foot. Each letter is told its place and
 * draws itself to fill it.
 *
 * A word that cannot be folded in one hand often can in another, where a tick is a little shorter or a
 * leg a little wider. So there are three hands. Of the letters in alphabet.ts, only the N has a second form.
 */
import type { Stroke } from "./pen";

/** Two lines nearer than this would run into each other. */
const APART = 4;

export interface Hand {
  /** How long the ticks of a bar and of a roof are, and those to the left and right of a stem. */
  tick: number;
  left: number;
  right: number;
  /** How far the ticks of a stem are above its middle, and two of them from there. */
  above: number;
  pair: number;
  /** How wide two legs stand, how high a ring may be for its width, and how far a roof juts out. */
  legs: number;
  ring: number;
  eaves: number;
  /** The bar of an N is steep. */
  steep: boolean;
}
export const HANDS: readonly Hand[] = [
  { tick: 2.5, left: 3, right: 2, above: -0.5, pair: 2, legs: 7, ring: 1, eaves: 1, steep: false },
  { tick: 3, left: 3, right: 3, above: 0, pair: 2, legs: 6, ring: 1.5, eaves: 1, steep: true },
  {
    tick: 3.5,
    left: 2.5,
    right: 3,
    above: 1,
    pair: 2.25,
    legs: 7,
    ring: 1,
    eaves: 0,
    steep: false,
  },
];

/** A letter, by how wide and how high it is to be. */
type Draw = (w: number, h: number) => number[][];
interface Letter {
  draw: Draw;
  /** The least that it can be drawn in. */
  wide: number;
  high: number;
}

/** Two legs that part from a stem. It hangs from the top, and the bar above them is so high. */
const legs = (w: number, h: number, bar = h) => {
  const knee = Math.min(w / 2, bar - 2);
  return [
    [w / 2, h, w / 2, knee, w / 2 - knee, 0],
    [w / 2, knee, w / 2 + knee, 0],
  ];
};
const letter = (wide: number, high: number, draw: Draw): Letter => ({ wide, high, draw });
const [ONE, TWO] = [APART, 2 * APART];

const consonants = ({ tick, legs: stance, ring: tall, eaves }: Hand): Record<string, Letter> => ({
  ㄱ: letter(5, ONE, (w, h) => [[0, h, w, h, w, 0]]),
  ㄴ: letter(5, ONE, (w, h) => [[0, h, 0, 0, w, 0]]),
  ㄷ: letter(5, ONE, (w, h) => [[w, h, 0, h, 0, 0, w, 0]]),
  ㄹ: letter(5, TWO, (w, h) => [[0, h, w, h, w, h / 2, 0, h / 2, 0, 0, w, 0]]),
  ㅁ: letter(5, ONE, (w, h) => [[0, 0, 0, h, w, h, w, 0, 0, 0]]),
  ㅂ: letter(5, 7, (w, h) => [
    [0, h, 0, 0, w, 0, w, h],
    [0, APART, w, APART],
  ]),
  ㅅ: letter(stance, 5, (w, h) => legs(w, h)),
  ㅇ: letter(5, 5, (w, height) => {
    // A ring stays a ring: it does not fill all of a high place.
    const h = Math.min(height, Math.round(tall * w));
    const ring = [1, 0, 0, 1, 0, h - 1, 1, h, w - 1, h, w, h - 1, w, 1, w - 1, 0, 1, 0];
    return shifted([ring], 0, Math.round((height - h) / 2));
  }),
  ㅈ: letter(stance, 6, (w, h) => [[0, h, w, h], ...legs(w, h)]),
  ㅊ: letter(stance, tick + 6, (w, h) => [[0, h - tick, w, h - tick], ...legs(w, h, h - tick)]),
  ㅋ: letter(5, TWO, (w, h) => [
    [0, h, w, h, w, 0],
    [0, h / 2, w, h / 2],
  ]),
  ㅌ: letter(5, TWO, (w, h) => [
    [w, h, 0, h, 0, 0, w, 0],
    [0, h / 2, w, h / 2],
  ]),
  ㅍ: letter(6, ONE, (w, h) => [
    [0, h, w, h],
    [0, 0, w, 0],
    [w / 2 - 2, h, w / 2 - 2, 0],
    [w / 2 + 2, h, w / 2 + 2, 0],
  ]),
  ㅎ: letter(7, tick + 5, (w, h) => {
    const bar = h - tick;
    return [
      [w / 2, h, w / 2, bar],
      [0, bar, w, bar],
      [eaves, bar, eaves, 0, w - eaves, 0, w - eaves, bar],
    ];
  }),
});
/** Letters that are written as two, side by side. */
const PAIRS: Record<string, string> = {
  ㄲ: "ㄱㄱ",
  ㄸ: "ㄷㄷ",
  ㅃ: "ㅂㅂ",
  ㅆ: "ㅅㅅ",
  ㅉ: "ㅈㅈ",
  ㄳ: "ㄱㅅ",
  ㄵ: "ㄴㅈ",
  ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ",
  ㄻ: "ㄹㅁ",
  ㄼ: "ㄹㅂ",
  ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ",
  ㄿ: "ㄹㅍ",
  ㅀ: "ㄹㅎ",
  ㅄ: "ㅂㅅ",
};
const paired = (name: string, hand: Hand): Letter => {
  const single = consonants(hand);
  const pair = PAIRS[name];
  if (!pair) return single[name];
  const [a, b] = [...pair].map((one) => single[one]);
  return {
    wide: a.wide + APART + b.wide,
    high: Math.max(a.high, b.high),
    draw(w, h) {
      return [...a.draw(a.wide, h), ...shifted(b.draw(b.wide, h), w - b.wide, 0)];
    },
  };
};

/** A vowel's bar below the first letters: ticks that go up from it, or down. */
interface Below {
  ticks: number;
  up: boolean;
}
/** A vowel's stems beside them: ticks to the left of the first stem, or to the right of it. */
interface Beside {
  stems: number;
  ticks: number;
  left: boolean;
}
const below = (ticks: number, up = true): Below => ({ ticks, up });
const beside = (stems: number, ticks: number, left = false): Beside => ({ stems, ticks, left });
const VOWELS: Record<string, [Below | null, Beside | null]> = {
  ㅏ: [null, beside(1, 1)],
  ㅐ: [null, beside(2, 1)],
  ㅑ: [null, beside(1, 2)],
  ㅒ: [null, beside(2, 2)],
  ㅓ: [null, beside(1, 1, true)],
  ㅔ: [null, beside(2, 1, true)],
  ㅕ: [null, beside(1, 2, true)],
  ㅖ: [null, beside(2, 2, true)],
  ㅗ: [below(1), null],
  ㅘ: [below(1), beside(1, 1)],
  ㅙ: [below(1), beside(2, 1)],
  ㅚ: [below(1), beside(1, 0)],
  ㅛ: [below(2), null],
  ㅜ: [below(1, false), null],
  ㅝ: [below(1, false), beside(1, 1, true)],
  ㅞ: [below(1, false), beside(2, 1, true)],
  ㅟ: [below(1, false), beside(1, 0)],
  ㅠ: [below(2, false), null],
  ㅡ: [below(0), null],
  ㅢ: [below(0), beside(1, 0)],
  ㅣ: [null, beside(1, 0)],
};

const FIRST = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const MIDDLE = Object.keys(VOWELS);
const LAST = "ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";

const shifted = (strokes: readonly number[][], x: number, y: number) =>
  strokes.map((stroke) => stroke.map((v, i) => v + (i % 2 ? y : x)));

const partsOf = (syllable: string, hand: Hand) => {
  const code = syllable.codePointAt(0)! - 0xac00;
  if (syllable.length !== 1 || !(code >= 0 && code < 11172)) return null;
  const last = LAST[(code % 28) - 1];
  const first = paired(FIRST[Math.floor(code / 588)], hand);
  const vowel = VOWELS[MIDDLE[Math.floor(code / 28) % 21]];
  // Two ticks beside a flat letter need more height than it does.
  const ticks = vowel[1]?.ticks === 2 ? 2 * hand.pair : 0;
  return {
    first: { ...first, high: Math.max(first.high, ticks) },
    vowel,
    last: last ? paired(last, hand) : null,
  };
};

/** What the vowel needs below the first letters: up to its bar, and down from it. */
const roomOf = (bar: Below | null, { tick }: Hand) => ({
  over: bar ? APART + (bar.ticks && bar.up ? tick : 0) : 0,
  under: bar?.ticks && !bar.up ? tick : 0,
});

/** The least height in which a syllable can be drawn. 0 for anything else. */
export function heightOf(syllable: string, hand: Hand) {
  const parts = partsOf(syllable, hand);
  if (!parts) return 0;
  const { over, under } = roomOf(parts.vowel[0], hand);
  return parts.first.high + over + under + (parts.last ? APART + parts.last.high : 0);
}

/** How much of the room that is left goes to the foot. */
const SHARE = 0.4;

export function hangul(syllable: string, height: number, hand: Hand): Stroke[] | null {
  const parts = partsOf(syllable, hand);
  if (!parts) return null;
  const { first, vowel, last } = parts;
  const [bar, side] = vowel;
  const { over, under } = roomOf(bar, hand);
  // What is left of the height goes to the letters, most of it to the first.
  const more = Math.max(0, height - heightOf(syllable, hand));
  const foot = last ? last.high + Math.floor(SHARE * more) : 0;
  const high =
    first.high +
    (last ? Math.ceil((1 - SHARE) * more) : bar ? more : Math.round((1 - SHARE / 2) * more));
  const base = last ? foot + APART : 0;
  const floor = base + over + under + (!last && !bar ? Math.round((SHARE / 3) * more) : 0);
  const wide = Math.max(first.wide, bar ? (bar.ticks > 1 ? 6 : 5) : 0) + (last || side ? 0 : 1);
  const strokes = shifted(first.draw(wide, high), bar ? 1 : 0, floor);

  let right = wide + (bar ? 2 : 0);
  if (bar) {
    const y = base + under;
    strokes.push([0, y, right, y]);
    const to = bar.up ? y + hand.tick : y - hand.tick;
    const middles = [[], [right / 2], [right / 2 - 2, right / 2 + 2]][bar.ticks];
    for (const x of middles) strokes.push([x, y, x, to]);
  }
  if (side) {
    const top = floor + high;
    let x = right + APART + (side.left && side.ticks ? hand.left : 0);
    // A tick to the left may stand over the bar, if there is one.
    const low = side.left && bar ? floor : base;
    const spread = side.ticks > 1 ? hand.pair : 0;
    const wished = Math.round((low + top) / 2) + hand.above;
    const middle = Math.min(top - spread, Math.max(low + spread, wished));
    const ys = [[], [middle], [middle - spread, middle + spread]][side.ticks];
    const end = side.stems > 1 ? x + APART : x + hand.right;
    for (const y of ys) strokes.push(side.left ? [x - hand.left, y, x, y] : [x, y, end, y]);
    for (let stem = 0; stem < side.stems; stem++, x += APART) strokes.push([x, base, x, top]);
    right = x - APART + (!side.left && side.ticks && side.stems < 2 ? hand.right : 0);
  }
  if (last) {
    const across = Math.max(last.wide, Math.min(right - 1, Math.round(1.8 * last.wide)));
    strokes.push(...shifted(last.draw(across, foot), Math.max(0, right - across), 0));
  }
  return strokes;
}
