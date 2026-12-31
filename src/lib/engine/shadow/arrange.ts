/**
 * Moves letters until the words agree.
 *
 * Two words always can: at every height, each has some ink for the other to stand on. Three
 * cannot, as a rule. Then a letter of one word stands in the light of another, and the largest
 * solid falls short of its shadows. Nobody minds a letter a little to the left, or a little
 * wider, so the letters are shifted and stretched by lot, and what helps is kept (Kirkpatrick,
 * Gelatt and Vecchi, 1983): at first now and then also what does not.
 */
import { mulberry32, type Random } from "../random";
import { brace, createBlock, hold, type Block, type Drawing } from "./carve";
import { FINE, type Lettering } from "./letters";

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

/** A word with its letters in their places, over the plinth. */
export function compose(
  { letters, tall }: Lettering,
  places: Places,
  width: number,
  height: number,
) {
  const ink = new Uint8Array(width * height).fill(1, 0, PLINTH * width);
  const rows = height - PLINTH;
  letters.forEach((letter, n) => {
    const [from, to] = [places[2 * n] * width, places[2 * n + 1] * width];
    for (let x = Math.max(0, Math.ceil(from - 0.5)); x < Math.min(width, to - 0.5); x++) {
      const u = Math.min(FINE - 1, Math.floor(((x + 0.5 - from) / (to - from)) * FINE));
      for (let y = 0; y < rows; y++) {
        const v = Math.floor(((y + 0.5) / rows) * tall);
        if (letter.ink[v * FINE + u] > 127) ink[(y + PLINTH) * width + x] = 1;
      }
    }
  });
  return { ink, width, height };
}

/** The share of the ink over the plinth that the largest solid in one piece leaves lit. */
function shortfall(drawings: Drawing[], block: Block) {
  const { width, height } = drawings[0];
  const { dark } = hold(drawings, block);
  let [wanted, lit] = [0, 0];
  drawings.forEach(({ ink }, k) => {
    for (let at = PLINTH * width; at < width * height; at++)
      if (ink[at]) {
        wanted++;
        if (!dark[k][at]) lit++;
      }
  });
  return wanted ? lit / wanted : 0;
}

/** An eighth of the width is as far as a letter jumps at once. */
const JUMP = 0.12;
const NARROW = 0.65;
const WIDE = 1.5;
const GAP = 0.015;
/** Starts, and moves from each, on a grid half as fine. Then the best goes on, on the real one. */
export const STARTS = 5;
const TRIES = 240;
const COARSE = 0.5;
const POLISH = 100;
export const MOVES = STARTS * TRIES + POLISH;

/** A line of moves: hot ones that also go wrong now and then, or cold ones that never do. */
function* walk(
  words: Lettering[],
  from: Places[],
  random: Random,
  tries: number,
  [width, height]: number[],
  { heat, jump, wide }: { heat: number; jump: number; wide: number },
) {
  const home = words.map(setOut);
  const block = createBlock(words.length, width, height);
  const draw = (k: number, places: Places) => {
    const drawing = compose(words[k], places, width, height);
    brace(drawing, wide);
    return drawing;
  };
  const drawings = words.map((_, k) => draw(k, from[k]));
  let places = from;
  let now = shortfall(drawings, block);
  let best = { places, missing: now };
  for (let tried = 0; tried < tries && best.missing > 0; tried++) {
    if (tried % 10 === 0) yield { tried, best };
    const k = Math.floor(random() * words.length);
    const moved = places[k].slice();
    const n = Math.floor(random() * moved.length);
    const by = (random() - 0.5) * jump;
    // One end of a letter, which makes it wider or narrower, or both, which moves it.
    if (random() < 0.5) moved[n] += by;
    else for (const end of [n & ~1, n | 1]) moved[end] += by;
    const legal = moved.every((v, i) => {
      if (v < 0 || v > 1) return false;
      if (i % 2 === 0) return i === 0 || v - moved[i - 1] >= GAP;
      const stretched = (v - moved[i - 1]) / (home[k][i] - home[k][i - 1]);
      return stretched >= NARROW && stretched <= WIDE;
    });
    if (!legal) continue;
    const before = drawings[k];
    drawings[k] = draw(k, moved);
    const missing = shortfall(drawings, block);
    if (
      missing <= now ||
      random() < Math.exp((now - missing) / (heat * (1 - tried / tries) + 1e-9))
    ) {
      now = missing;
      places = places.map((old, i) => (i === k ? moved : old));
      if (missing < best.missing) best = { places, missing };
    } else drawings[k] = before;
  }
  return best;
}

/** Letters in their places, and the share of the ink that the words forbid each other there. */
export interface Found {
  places: Places[];
  missing: number;
}
type Size = [width: number, height: number];
const COLD = { heat: 0, jump: JUMP / 4, wide: 2 };

/** What a coarse grid takes for a bridge may be none on the real one: that one decides. */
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
  const small = [2 * Math.round((size[0] * COARSE) / 2), Math.round(size[1] * COARSE)];
  const hot = { heat: 0.02, jump: JUMP, wide: 1 };
  const work = walk(words, words.map(setOut), mulberry32(start + 1), TRIES, small, hot);
  let step = work.next();
  for (; !step.done; step = work.next()) yield { tried: step.value.tried };
  return judge(words, step.value.places, size);
}

/** Goes on with the best of what was found, and never does worse than the words as they were set. */
export function* polish(
  words: Lettering[],
  found: Found[],
  size: Size,
): Generator<{ tried: number }, Found> {
  const best = [judge(words, words.map(setOut), size), ...found].reduce((a, b) =>
    b.missing < a.missing ? b : a,
  );
  const work = walk(words, best.places, mulberry32(STARTS + 1), POLISH, size, COLD);
  let step = work.next();
  for (; !step.done; step = work.next()) yield { tried: STARTS * TRIES + step.value.tried };
  return step.value;
}
