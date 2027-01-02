/**
 * Two people at one picture: what a visitor sees who only looks on. At first both repaint the sea.
 * Then the line is cut, and both paint the same sails, each in an ink of their own. When it is back
 * the later stroke wins in every cell: the sails have two colours that nobody painted.
 */

import type { Copies } from "./copies";

export const SIDE = 16;

// A boat under sail. j and s are its sails, k is black (white on a dark page), b blue, r red, t teal.
const ROWS = [
  "................",
  ".rr.....k.......",
  ".rr....jks......",
  ".......jks......",
  "......jjkss.....",
  ".....jjjksss....",
  ".....jjjksss....",
  "....jjjjkssss...",
  "...jjjjjksssss..",
  "........k.......",
  ".kkkkkkkkkkkkkk.",
  "..kkkkkkkkkkkk..",
  "bbbtbbbtbbbtbbbt",
  "tbbbtbbbtbbbtbbb",
  "btbbbtbbbtbbbtbb",
  "bbbbbbbbbbbbbbbb",
];
/** Inks are counted from one. The sails are red and blue until somebody paints them. */
const INKS: Record<string, number> = { k: 1, b: 2, r: 3, t: 4, j: 3, s: 2 };
const [BLUE, RED, TEAL] = [2, 3, 4];

const cells = ROWS.flatMap((row, y) =>
  [...row].flatMap((kind, x) => (kind === "." ? [] : [{ x, y, kind, key: `${x},${y}` }])),
);
/** The ink of every cell that has one. */
export const PICTURE: ReadonlyMap<string, number> = new Map(
  cells.map(({ key, kind }) => [key, INKS[kind]]),
);
const sails = cells.filter(({ kind }) => kind === "j" || kind === "s");
/** The three rows that have waves. */
const sea = cells.filter(({ y }) => y >= 12 && y < 15);

interface Stroke {
  /** ms from the start of the round. */
  at: number;
  who: 0 | 1;
  key: string;
  ink: number;
}

interface Round {
  /** In the order of their times. */
  strokes: Stroke[];
  /** When the line goes, when it comes back, and when the next round begins. */
  cut: number;
  heal: number;
  end: number;
}

/** ms between two strokes of one hand. */
const PACE = 85;
/** What a hand waits before it begins, and after it has done. */
const PAUSE = 500;
/** From the line coming back until the next round: time for what was lost to be sent again. */
const REST = 5_500;

export function round(n: number): Round {
  // The waves move on by one cell.
  const waves = sea
    .filter(({ x, y }) => [0, 3].includes((((x - y - n) % 4) + 4) % 4))
    .map(({ x, y, key }) => ({ x, key, ink: (((x - y - n) % 4) + 4) % 4 ? BLUE : TEAL }));
  const strokes: Stroke[] = [];
  const draw = (who: 0 | 1, from: number, marks: { key: string; ink: number }[]) =>
    marks.forEach(({ key, ink }, i) =>
      // The second hand falls between the strokes of the first.
      strokes.push({ at: from + (i + who / 2) * PACE, who, key, ink }),
    );
  const half = SIDE / 2;
  draw(
    0,
    PAUSE,
    waves.filter(({ x }) => x < half).sort((a, b) => a.x - b.x),
  );
  draw(
    1,
    PAUSE,
    waves.filter(({ x }) => x >= half).sort((a, b) => b.x - a.x),
  );
  const cut = PAUSE + (waves.length / 2) * PACE + PAUSE;

  const inks = [TEAL, RED, BLUE];
  const mine = sails.map(({ key }) => ({ key, ink: inks[n % 3] }));
  const yours = sails.map(({ key }) => ({ key, ink: inks[(n + 1) % 3] })).reverse();
  draw(0, cut + PAUSE, mine);
  draw(1, cut + PAUSE, yours);
  const heal = cut + PAUSE + sails.length * PACE + PAUSE;
  return { strokes: strokes.sort((a, b) => a.at - b.at), cut, heal, end: heal + REST };
}

/** Plays round after round on two copies, as if two people sat there. */
export class Duet {
  #count = 0;
  #round = round(0);
  #time = 0;
  #next = 0;

  constructor(private readonly copies: Copies) {}

  /** Goes on by this many ms. */
  play(ms: number) {
    this.#time += ms;
    const { strokes, cut, heal, end } = this.#round;
    const { partitioned } = this.copies.network.conditions;
    const gone = this.#time >= cut && this.#time < heal;
    if (gone && !partitioned) this.copies.cut();
    if (!gone && partitioned) this.copies.heal();
    while (this.#next < strokes.length && strokes[this.#next].at <= this.#time) {
      const { who, key, ink } = strokes[this.#next++];
      this.copies.write(who, key, ink);
    }
    if (this.#time < end) return;
    this.#round = round(++this.#count);
    [this.#time, this.#next] = [0, 0];
  }

  /** Leaves the line whole. The next play begins with another round. */
  stop() {
    if (this.copies.network.conditions.partitioned) this.copies.heal();
    this.#round = round(++this.#count);
    [this.#time, this.#next] = [0, 0];
  }
}
