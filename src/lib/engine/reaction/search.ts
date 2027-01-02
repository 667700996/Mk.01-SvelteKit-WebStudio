/**
 * Looks for the seeds of a letter: it sows, lets the reaction run to its term, carries the blame
 * for what is wrong back to the seeds, and moves them a little, again and again.
 */
import type { Point } from "../ground/planar";
import { createGrowth } from "./grow";
import type { Letter } from "./letters";
import { type Recipe, SEEN } from "./recipe";
import { type Seed, slopesOf, sow } from "./seeds";

/** Rounds of the search. Later ones move the seeds less and less, by so many cells at first. */
const ROUNDS = 48;
/** So many of them every beginning is given. */
const TRIAL = 10;
const STRIDE = 0.85;
/** How much of what was learnt is kept from one round to the next: the direction, and the size. */
const KEEP = { way: 0.8, size: 0.9 };
/** About so many steps an end takes for a cell, as measured on a line that lies by itself. */
const SPEED = 92;
/** How far to trust that ends will meet: a search begins with what is best of these, and tells of the first. */
const TRUST = [1, 0.6, 0.3];
/** So far from the middle of a line there is nothing of it any more, in cells. */
const REACH = 10;

/** How much catalyst lies there by the distance from the middle, for a line and for a dot by itself. */
interface Profile {
  line(away: number): number;
  dot(away: number): number;
}

/** Lets a line and a dot grow, each where nothing else is near, and looks what has become of them. */
export function profileOf(recipe: Recipe, term: number): Profile {
  const box = { width: 2 * REACH + 15, height: 2 * REACH + 15 };
  const middle = (box.width - 1) / 2;
  const grown = (ax: number, bx: number) => {
    const end = createGrowth(box, recipe, term).forth(sow(box, [[ax, middle, bx, middle]]));
    // From the middle down. What is in the middle of a dot may be less than what is around it.
    const half = Array.from(
      { length: REACH + 2 },
      (_, n) => end[(middle + n) * box.width + middle],
    );
    return (away: number) => {
      if (away >= REACH) return 0;
      const [n, part] = [Math.floor(away), away % 1];
      return half[n] + part * (half[n + 1] - half[n]);
    };
  };
  return { line: grown(0, box.width - 1), dot: grown(middle, middle) };
}

/** What is to be on the dish in the end: every line of the letter as the reaction itself would keep it. */
export function wantedOf({ width, height, lines, dots }: Letter, profile: Profile): Float32Array {
  const wanted = new Float32Array(width * height);
  lines.forEach((line, k) => {
    const much = profile[dots[k] ? "dot" : "line"];
    for (const [n, [ax, ay]] of line.entries()) {
      const [bx, by] = line[n + 1] ?? [ax, ay];
      const [dx, dy] = [bx - ax, by - ay];
      const size = dx * dx + dy * dy || 1;
      for (let y = Math.max(0, Math.ceil(ay - REACH)); y < Math.min(height, ay + REACH); y++)
        for (let x = Math.max(0, Math.ceil(ax - REACH)); x < Math.min(width, ax + REACH); x++) {
          const part = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / size));
          const far = Math.hypot(x - ax - part * dx, y - ay - part * dy);
          // Where lines meet there is no more than one of them would bring.
          const i = y * width + x;
          wanted[i] = Math.max(wanted[i], much(far));
        }
    }
  });
  return wanted;
}

/** How much of both pictures together is in both, from 0 to 1. */
export function overlap(one: ArrayLike<number>, other: ArrayLike<number>) {
  let [both, any] = [0, 0];
  for (let i = 0; i < one.length; i++) {
    const [a, b] = [one[i] > SEEN, other[i] > SEEN];
    if (a && b) both++;
    if (a || b) any++;
  }
  return any ? both / any : 1;
}

/** Seeds as one would lay them without a search: in the middle of every piece, and shorter at both
 * ends by as far as an end goes in that time. With less `trust` in that ends meet, seeds begin
 * nearer to each other there. */
export function byRule({ pieces }: Letter, term: number, trust = 1): Seed[] {
  const grows = term / SPEED;
  return pieces.map(({ line, joined }) => {
    const all = line.length - 1;
    const at = (mark: number): Point => {
      const n = Math.min(all, Math.max(0, mark));
      const [a, b] = [line[Math.floor(n)], line[Math.ceil(n)]];
      const part = n % 1;
      return [a[0] + part * (b[0] - a[0]), a[1] + part * (b[1] - a[1])];
    };
    const back = (meets: boolean) => (meets ? trust * grows : grows);
    const [from, to] = [back(joined[0]), all - back(joined[1])];
    const ends = to - from > 1.4 ? [from, to] : [all / 2 - 0.7, all / 2 + 0.7];
    return [...at(ends[0]), ...at(ends[1])] as const;
  });
}

/** A try: where the seeds were, what grew out of them, and how much of the letter that is. */
export interface Try {
  seeds: Seed[];
  grown: Float32Array;
  overlap: number;
}

interface Climb {
  seeds: Seed[];
  way: Float64Array;
  size: Float64Array;
  round: number;
  /** How wrong its best try was. */
  least: number;
}

/** Tells of every try that is better than all before it. The first is by rule alone. Seeds too far
 * apart push each other away for good, and too near they grow into one. So several beginnings are
 * followed for a while, and then only the best of them. */
export function* search(
  letter: Letter,
  wanted: Float32Array,
  recipe: Recipe,
  term: number,
): Generator<Try> {
  const growth = createGrowth(letter, recipe, term);
  let least = Infinity;

  function* follow(climb: Climb, until: number): Generator<Try> {
    const { way, size } = climb;
    for (; climb.round < until; climb.round++) {
      const { round, seeds } = climb;
      const grown = growth.forth(sow(letter, seeds));
      const wrong = grown.reduce((sum, much, i) => sum + (much - wanted[i]) ** 2, 0);
      climb.least = Math.min(climb.least, wrong);
      if (wrong < least) {
        least = wrong;
        yield { seeds, grown, overlap: overlap(grown, wanted) };
      }
      const blame = growth.back(Float64Array.from(grown, (much, i) => 2 * (much - wanted[i])));
      // Each number by its own measure: as far as its slope is large for what it mostly is (Kingma and Ba, 2014).
      const stride = STRIDE * (0.5 + 0.5 * Math.cos((Math.PI * round) / ROUNDS));
      const moves = slopesOf(letter, seeds, blame)
        .flat()
        .map((slope, n) => {
          way[n] += (1 - KEEP.way) * (slope - way[n]);
          size[n] += (1 - KEEP.size) * (slope * slope - size[n]);
          const mean = way[n] / (1 - KEEP.way ** (round + 1));
          return (stride * mean) / Math.sqrt(size[n] / (1 - KEEP.size ** (round + 1)) + 1e-9);
        });
      climb.seeds = seeds.map(([a, b, c, d], n): Seed => {
        const [p, q, r, s] = moves.slice(4 * n, 4 * n + 4);
        return [a - p, b - q, c - r, d - s];
      });
    }
  }

  const climbs = TRUST.map((trust): Climb => {
    const seeds = byRule(letter, term, trust);
    const many = 4 * seeds.length;
    return {
      seeds,
      way: new Float64Array(many),
      size: new Float64Array(many),
      round: 0,
      least: Infinity,
    };
  });
  for (const climb of climbs) yield* follow(climb, TRIAL);
  yield* follow(
    climbs.reduce((a, b) => (b.least < a.least ? b : a)),
    ROUNDS,
  );
}
