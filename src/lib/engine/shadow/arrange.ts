/**
 * Moves letters until the words agree. Two words always can, if each has some ink at every height.
 * Three cannot, as a rule: a letter of one stands in the light of another, and the largest solid
 * falls short of its shadows. So letters are stretched and shifted by lot, and what helps is kept
 * (Kirkpatrick, Gelatt and Vecchi, 1983): at first now and then also what does not. The room
 * between the letters stays as the type sets it.
 */
import { mulberry32, type Random } from "../random";
import { createBlock, hold, type Block } from "./block";
import { lostOf } from "./carve";
import { brace, type Drawing } from "./drawing";
import { FINE, type Letter, type Lettering } from "./letters";

/** Rows under the letters that are dark all across: what everything stands on. */
export const PLINTH = 3;
/** The left and the right end of every letter of a word, in shares of the width. */
export type Places = number[];

/** The letters side by side, as they were meant to be, in the middle. */
export function setOut({ letters, share }: Lettering): Places {
  const all = letters.reduce((sum, { gap, wide }) => sum + gap + wide, 0);
  const scale = (0.98 * share) / all;
  let at = 0.5 - 0.49 * share;
  return letters.flatMap(({ gap, wide }) => {
    const from = at + gap * scale;
    at = from + wide * scale;
    return [from, at];
  });
}

/** Looks at a letter for every column of a drawing. */
const LOOKS = 4;

/** Ink of a letter that spans `from` to `to`, in the column `x` and the rows `low` to `high` of its own. */
function inkAt({ ink }: Letter, [from, to]: number[], x: number, low: number, high: number) {
  let sum = 0;
  for (let look = 0; look < LOOKS; look++) {
    const u = Math.floor(((x + (look + 0.5) / LOOKS - from) / (to - from)) * FINE);
    if (u >= 0 && u < FINE) for (let v = low; v < high; v++) sum += ink[v * FINE + u];
  }
  return sum / (LOOKS * (high - low));
}

/** A word with its letters in their places, over the plinth. */
export function compose(
  { letters, tall }: Lettering,
  places: Places,
  width: number,
  height: number,
): Drawing {
  const tone = new Uint8Array(width * height).fill(255, 0, PLINTH * width);
  const aside = new Uint8Array(width * height);
  const rows = height - PLINTH;
  letters.forEach((letter, n) => {
    const ends = [places[2 * n] * width, places[2 * n + 1] * width];
    for (let y = 0; y < rows; y++) {
      const low = Math.floor((y / rows) * tall);
      const high = Math.max(low + 1, Math.floor(((y + 1) / rows) * tall));
      for (let x = Math.max(0, Math.floor(ends[0])); x < Math.min(width, ends[1]); x++) {
        const at = (y + PLINTH) * width + x;
        tone[at] = Math.min(255, tone[at] + inkAt(letter, ends, x, low, high));
        if (letter.post) aside[at] = 1;
      }
    }
  });
  return { ink: tone.map((v) => (v > 127 ? 1 : 0)), tone, aside, width, height };
}

export interface Found {
  places: Places[];
  /** The share of a word that the largest solid in one piece leaves lit, on the average of the words: a dash
   * has little ink, and is no less a word for that. And the same of the word that loses most. */
  missing: number;
  worst: number;
  /** What the moves try to make small: what is missing, and a little for letters out of shape. */
  cost: number;
}
/** Cells across and up. */
export type Size = [width: number, height: number];

/** A letter gets wider or narrower, or a word moves aside, by up to half of this share of the width. */
const JUMP = 0.12;
/** How much narrower and wider than it was set a letter may get. */
const NARROW = 0.7;
const WIDE = 1.45;
/** What letters cost that are all a third wider or narrower than they were set: a fifth of a hundredth of a word. */
const CALM = 0.025;
/** Starts, and moves from each, on a grid half as fine. Then the best goes on, on the real one. */
export const STARTS = 5;
const TRIES = 240;
const COARSE = 0.5;
const POLISH = 100;
export const MOVES = STARTS * TRIES + POLISH;

/** How wide every letter is, as a share of how wide it was set. */
const stretchesOf = (places: Places, home: Places) =>
  Array.from({ length: places.length / 2 }, (_, n) => {
    const [from, to] = [2 * n, 2 * n + 1];
    return (places[to] - places[from]) / (home[to] - home[from]);
  });

function judged(drawings: Drawing[], block: Block, places: Places[], home: Places[]): Found {
  const { dark } = hold(drawings, block);
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const lost = drawings.map((drawing, k) => lostOf(drawing, dark[k], PLINTH));
  const strain = places.flatMap((ends, k) =>
    stretchesOf(ends, home[k]).map((stretch) => Math.log(stretch) ** 2),
  );
  const missing = mean(lost);
  return { places, missing, worst: Math.max(...lost), cost: missing + CALM * mean(strain) };
}

/** One letter wider or narrower, with those before and after it making room, or the whole word aside. */
function nudged(places: Places, home: Places, by: number, random: Random): Places | null {
  const letters = places.length / 2;
  const n = Math.floor(random() * (letters + 1));
  const left = n === letters ? by : -by * random();
  const moved = places.map((v, i) => v + (i <= 2 * n ? left : left + by));
  const legal =
    moved[0] >= 0 &&
    moved.at(-1)! <= 1 &&
    stretchesOf(moved, home).every((stretch) => stretch >= NARROW && stretch <= WIDE);
  return legal ? moved : null;
}

/** A line of moves: hot ones that also go wrong now and then, or cold ones that never do. */
function* walk(
  words: Lettering[],
  from: Places[],
  random: Random,
  tries: number,
  [width, height]: Size,
  { heat, jump, wide }: { heat: number; jump: number; wide: number },
) {
  const home = words.map(setOut);
  const block = createBlock(words.length, width, height);
  const draw = (k: number, places: Places) => {
    const drawing = compose(words[k], places, width, height);
    brace(drawing, wide);
    return drawing;
  };
  let drawings = words.map((_, k) => draw(k, from[k]));
  let now = judged(drawings, block, from, home);
  let best = now;
  for (let tried = 0; tried < tries; tried++) {
    if (tried % 10 === 0) yield { tried, best };
    const k = Math.floor(random() * words.length);
    const moved = nudged(now.places[k], home[k], (random() - 0.5) * jump, random);
    if (!moved) continue;
    const other = drawings.with(k, draw(k, moved));
    const then = judged(other, block, now.places.with(k, moved), home);
    const warm = heat * (1 - tried / tries) + 1e-9;
    if (then.cost > now.cost && random() >= Math.exp((now.cost - then.cost) / warm)) continue;
    [now, drawings] = [then, other];
    if (now.cost < best.cost) best = now;
  }
  return best;
}

const COLD = { heat: 0, jump: JUMP / 4, wide: 2 };

export function judge(words: Lettering[], places: Places[], size: Size): Found {
  const step = walk(words, places, () => 0, 0, size, COLD).next();
  return step.done ? step.value : step.value.best;
}

/** One start: hot moves on the coarse grid. Any of them can be made without the others. */
export function* search(
  words: Lettering[],
  start: number,
  size: Size,
): Generator<{ tried: number }, Found> {
  const small: Size = [2 * Math.round((size[0] * COARSE) / 2), Math.round(size[1] * COARSE)];
  const hot = { heat: 0.02, jump: JUMP, wide: 1 };
  const work = walk(words, words.map(setOut), mulberry32(start + 1), TRIES, small, hot);
  let step = work.next();
  for (; !step.done; step = work.next()) yield { tried: step.value.tried };
  // A bridge, or a gap, may be there on the coarse grid only. The real one decides.
  return judge(words, step.value.places, size);
}

/** Goes on with the best of what was found, and never does worse than the words as they were set. */
export function* polish(
  words: Lettering[],
  found: Found[],
  size: Size,
): Generator<{ tried: number }, Found> {
  const best = [judge(words, words.map(setOut), size), ...found].reduce((a, b) =>
    b.cost < a.cost ? b : a,
  );
  const work = walk(words, best.places, mulberry32(STARTS + 1), POLISH, size, COLD);
  let step = work.next();
  for (; !step.done; step = work.next()) yield { tried: STARTS * TRIES + step.value.tried };
  return step.value;
}
