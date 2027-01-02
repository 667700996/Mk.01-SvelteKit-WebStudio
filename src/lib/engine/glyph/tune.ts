/**
 * Tuning a letter: "these should be its lowest pitches; what shape has them?"
 *
 * Push the outline out by h and the matrix changes only where a grid point looks across it, at 1/θ.
 * So every λ has its slope against every point of the outline for nothing: −φ²/θ², which is what
 * the matrix makes of Hadamard's −(∂φ/∂n)² (1908).
 *
 *   round    solve the letter; compare its lowest pitches with the wanted ratios
 *   slopes   one number per pitch and crossing, spread into smooth swells
 *   step     the least swell that brings every interval nearer by as much
 *   correct  solve the outline on a finer grid, and aim off by as much as that differs
 *   check    solve it once more, on a grid that none of this has seen
 *
 * The steps stay short: λ is not a straight line in h, and hardly a smooth one where two pitches
 * nearly meet. Only ratios are asked for, as a skin's tension moves all of its pitches together.
 */
import {
  crossing,
  discover,
  modes,
  STEPS,
  type Level,
  type Membrane,
  type Modes,
} from "./membrane";
import { between } from "../between";
import { distances } from "./distance";

export interface Tuning {
  round: number;
  /** The interval that is furthest off, in hundredths of a semitone, as far as is known by now. */
  cents: number;
  /** The furthest that the outline has moved, in cells. */
  moved: number;
  /** The shape as it is now, above zero inside, and as a picture in the pixels it was cut from. */
  level: Level;
  draw(): Uint8Array;
  skin: Membrane;
  found: Modes;
}

/** A letter cut out of its word, with room to swell. Lengths in cells. */
interface Cutting {
  /** Distance to the letter's own outline, positive inside. */
  own: Level;
  /** How far it could still go before it came too near to another letter. */
  room: Level;
  width: number;
  height: number;
  /** The letter pushed out, as opacities in the pixels it was cut from. */
  draw(push: Level): Uint8Array;
  /** Cut again from such a picture. */
  again(alpha: Uint8Array): Cutting;
}

const CENT = Math.log(2) / 1200;
/** Close enough: a good ear hears about five. */
const DONE = 1.5;
const ROUNDS = 45;
/** How often a finer grid is asked, and how many points it gives the letter, near enough. */
const LOOKS = 4;
const POINTS = 8000;
/** The grid that the finished letter is checked on is finer than that by as much again. */
const CHECK = 1.4;
/** At least so much finer, or it would hardly tell more, and at most so much, or a small letter would take long. */
const FINER = [1.4, 3];
const finer = ({ size }: Membrane) =>
  Math.min(FINER[1], Math.max(FINER[0], Math.sqrt(POINTS / size)));
/** The most that an interval moves in one round: a quarter of a tone. */
const PACE = 50 * CENT;
/** After a round that went well the next may go so much farther, and after one that went wrong half as far. */
const BOLDER = 1.3;
/** A round may make the worst interval this much worse: on a grid a pitch is only known so well. */
const WORSE = 1.02;
/** Swells are about as wide as a stroke, which is this share of the side of a square as large as
 * the letter. Narrower ones make a rough outline, and wider ones move letters whole. Thin, long
 * strokes bend in wider swells, up to a limit. */
const SWELL = 0.12;
const LANKY = 1.4;
/** The most that the outline moves in one round, in cells. */
const STRIDE = 0.8;
/** Left between two letters, in cells. */
const GAP = 1.5;

/** log pitch, less that of the lowest. */
const intervals = (values: ArrayLike<number>, count: number) =>
  Array.from({ length: count }, (_, k) => Math.log(values[k] / values[0]) / 2);

const apart = (a: number[], b: number[]) => Math.max(...a.map((v, k) => Math.abs(v - b[k]))) / CENT;
const wanted = (ratios: readonly number[]) => ratios.map((ratio) => Math.log(ratio / ratios[0]));

/** How far the furthest of the lowest pitches is from its ratio, in cents. */
export const mistuned = (values: ArrayLike<number>, ratios: readonly number[]) =>
  apart(intervals(values, ratios.length), wanted(ratios));

/** The lowest pitches of the same shape on a grid `by` times as fine, solved from nothing. */
function again(level: Level, { width, height }: Cutting, count: number, by: number) {
  const scaled: Level = (x, y) => level((x + 0.5) / by - 0.5, (y + 0.5) / by - 0.5);
  const pieces = discover(scaled, Math.ceil(width * by), Math.ceil(height * by));
  const [skin] = pieces.sort((a, b) => b.size - a.size);
  return modes(skin, count, 1e-5).values;
}

/** The finished letter on a grid that had no part in tuning it. */
export const check = ({ level, skin }: Tuning, cutting: Cutting, ratios: readonly number[]) =>
  mistuned(again(level, cutting, ratios.length, finer(skin) * CHECK), ratios);

/** Where a row of the grid crosses the outline, seen from the point inside. */
interface Crossing {
  /** Number of that point in the skin. */
  from: number;
  x: number;
  y: number;
  theta: number;
  /** How much θ grows when the level rises by one. */
  gain: number;
}

export function crossings(skin: Membrane, level: Level, width: number, height: number) {
  const inside = new Uint8Array(width * height);
  for (const cell of skin.cells) inside[cell] = 1;
  const found: Crossing[] = [];
  skin.cells.forEach((cell, from) => {
    const x = cell % width;
    const y = (cell - x) / width;
    for (const [dx, dy] of STEPS) {
      if (inside[cell + dy * width + dx]) continue;
      const theta = crossing(level, x, y, dx, dy);
      const near = (t: number) => level(x + dx * t, y + dy * t);
      const fall = (near(theta - 0.25) - near(theta + 0.25)) / 0.5;
      // Along the outline the level hardly falls, and θ would run away.
      const gain = 1 / Math.max(0.2, fall);
      found.push({ from, x: x + dx * theta, y: y + dy * theta, theta, gain });
    }
  });
  return found;
}

/** ∂(log pitch)/∂h of mode k at every crossing. */
export const slopesOf = ({ values, shapes }: Modes, k: number, at: Crossing[]) =>
  Float64Array.from(
    at,
    ({ from, theta, gain }) => (-gain * (shapes[k][from] / theta) ** 2) / (2 * values[k]),
  );

/** Every point becomes a round hill of radius `sigma`: rows, then columns. */
function spread(field: Float64Array, width: number, height: number, sigma: number) {
  const reach = Math.ceil(3 * sigma);
  const hill = Array.from({ length: 2 * reach + 1 }, (_, i) =>
    Math.exp(-((i - reach) ** 2) / (2 * sigma * sigma)),
  );
  const pass = (from: Float64Array, step: number, place: (i: number) => number, most: number) => {
    const to = new Float64Array(from.length);
    for (let i = 0; i < from.length; i++) {
      if (from[i] === 0) continue;
      const here = place(i);
      const last = Math.min(reach, most - 1 - here);
      for (let k = Math.max(-reach, -here); k <= last; k++)
        to[i + k * step] += from[i] * hill[k + reach];
    }
    return to;
  };
  const across = pass(field, 1, (i) => i % width, width);
  return pass(across, width, (i) => Math.floor(i / width), height);
}

function eliminate(matrix: number[][], right: number[]) {
  const rows = matrix.map((row, i) => [...row, right[i]]);
  const n = rows.length;
  for (let c = 0; c < n; c++) {
    for (let r = c + 1; r < n; r++) {
      const times = rows[r][c] / rows[c][c];
      for (let k = c; k <= n; k++) rows[r][k] -= times * rows[c][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    const known = x.reduce((sum, v, k) => (k > r ? sum + rows[r][k] * v : sum), 0);
    x[r] = (rows[r][n] - known) / rows[r][r];
  }
  return x;
}

/** Bends one letter until its lowest pitches stand in `ratios`, and says how far it
 * is after every round. The last word is the best one, whether it got there or not. */
export function* tune(cutting: Cutting, ratios: readonly number[]): Generator<Tuning> {
  const { width, height } = cutting;
  const count = ratios.length;
  const goals = wanted(ratios);
  let aims = goals;
  let shape = cutting;
  /** How far out it was when it was last cut, and how far since. */
  let past = new Float64Array(width * height);
  let h = new Float64Array(width * height);
  const look = (h: Float64Array, round: number): Tuning | null => {
    const { own, room, draw } = shape;
    const push = between(h, width, height);
    const level: Level = (x, y) => Math.min(own(x, y) + push(x, y), room(x, y));
    const pieces = discover(level, width, height);
    // A letter that came apart is no longer that letter.
    if (pieces.length !== 1) return null;
    const [skin] = pieces;
    // Not to the last digit: a pitch is right to twice as many places as its mode.
    const found = modes(skin, count, 1e-5);
    const before = between(past, width, height);
    let moved = 0;
    for (const { x, y } of crossings(skin, level, width, height))
      moved = Math.max(moved, Math.abs(before(x, y) + push(x, y)));
    return {
      round,
      cents: apart(intervals(found.values, count), aims),
      moved,
      level,
      draw: () => draw(push),
      skin,
      found,
    };
  };

  const first = look(h, 0);
  if (!first) return;
  let now = first;
  let pace = PACE;
  yield now;
  const { size } = now.skin;
  const sigma = SWELL * Math.sqrt(size) * Math.min(LANKY, Math.sqrt((width * height) / size) / 2);

  for (let [round, looks] = [1, 0]; round <= ROUNDS; round++) {
    if (now.cents <= DONE || pace <= PACE / 40) {
      if (looks++ === LOOKS) return;
      // The outline has moved, and a notch may have closed to less than a grid can see: cut it afresh.
      shape = shape.again(now.draw());
      past = past.map((v, i) => v + h[i]);
      h = new Float64Array(width * height);
      const fresh = look(h, now.round);
      if (!fresh) return;
      now = fresh;
      // What a finer grid says differently of this shape, it will say of the next one too.
      const here = intervals(now.found.values, count);
      const there = intervals(again(now.level, cutting, count, finer(now.skin)), count);
      aims = goals.map((goal, k) => goal - (there[k] - here[k]));
      now = { ...now, cents: apart(here, aims) };
      yield now;
      if (now.cents <= DONE || pace <= PACE / 40) return;
      pace = PACE;
    }
    const { found, skin, level } = now;
    const at = crossings(skin, level, width, height);
    const all = ratios.map((_, k) => slopesOf(found, k, at));
    const rows = all.slice(1).map((row) => row.map((v, i) => v - all[0][i]));
    const have = intervals(found.values, count);
    const off = aims.slice(1).map((aim, k) => aim - have[k + 1]);
    const swells = rows.map((row) => {
      const field = new Float64Array(width * height);
      at.forEach(({ x, y }, i) => {
        const [left, top] = [Math.floor(x), Math.floor(y)];
        const [a, b] = [x - left, y - top];
        const cell = top * width + left;
        field[cell] += row[i] * (1 - a) * (1 - b);
        field[cell + 1] += row[i] * a * (1 - b);
        field[cell + width] += row[i] * (1 - a) * b;
        field[cell + width + 1] += row[i] * a * b;
      });
      return spread(field, width, height, sigma);
    });
    const reads = swells.map((swell) => {
      const read = between(swell, width, height);
      return at.map(({ x, y }) => read(x, y));
    });
    const gram = rows.map((row) =>
      reads.map((read) => read.reduce((sum, v, i) => sum + v * row[i], 0)),
    );
    const largest = Math.max(...gram.map((row, k) => row[k]));
    gram.forEach((row, k) => (row[k] += 1e-6 * largest));
    const share = Math.min(1, pace / Math.max(...off.map(Math.abs)));
    const times = eliminate(
      gram,
      off.map((v) => v * share),
    );
    let stride = 0;
    for (let i = 0; i < at.length; i++)
      stride = Math.max(
        stride,
        Math.abs(reads.reduce((sum, read, k) => sum + times[k] * read[i], 0)),
      );
    const go = Math.min(1, STRIDE / stride);
    const next = h.map((v, cell) =>
      swells.reduce((sum, swell, k) => sum + go * times[k] * swell[cell], v),
    );
    const then = look(next, round);
    // Too far for a straight line: from the same place, a shorter step.
    if (!then || then.cents > now.cents * WORSE) {
      pace /= 2;
      continue;
    }
    pace = Math.min(PACE, pace * BOLDER);
    [h, now] = [next, then];
    yield now;
  }
}

/** A notch narrower than this, in cells, is filled: a grid can't tell how deep it goes. */
const NOTCH = 1.6;

/** A letter and its neighbours as opacities, `finer` pixels to a cell. It may swell as far as the
 * middle of the gap between them, less half of what has to be left. */
export function cut(
  drawn: Uint8Array,
  others: Uint8Array,
  across: number,
  down: number,
  finer: number,
): Cutting {
  const reach = (NOTCH / 2) * finer;
  const gap = GAP * finer;
  const level = (field: Float32Array): Level => {
    const read = between(field, across, down);
    return (x, y) => read((x + 0.5) * finer - 0.5, (y + 0.5) * finer - 0.5) / finer;
  };
  const home = distances(drawn, across, down);
  /** How far it may go from every pixel: to the others, or to the middle, whichever comes first. */
  const room = distances(others, across, down).map((beyond, i) =>
    Math.min(-beyond - gap, (home[i] - beyond - gap) / 2),
  );

  const shaped = (own: Uint8Array): Cutting => {
    /** Out by `reach`, and back in: what was narrower than twice that has closed. */
    const grown = distances(own, across, down);
    const swollen = Uint8Array.from(grown, (d) => 255 * Math.min(1, Math.max(0, d + reach + 0.5)));
    const closed = distances(swollen, across, down).map((d) => d - reach);
    return {
      own: level(closed),
      room: level(room),
      again: shaped,
      draw(push) {
        const out = new Uint8Array(across * down);
        for (let y = 0, i = 0; y < down; y++)
          for (let x = 0; x < across; x++, i++) {
            const swell = push((x + 0.5) / finer - 0.5, (y + 0.5) / finer - 0.5) * finer;
            const inside = Math.min(closed[i] + swell, room[i]) + 0.5;
            out[i] = 255 * Math.min(1, Math.max(0, inside));
          }
        return out;
      },
      width: across / finer,
      height: down / finer,
    };
  };
  return shaped(drawn);
}
