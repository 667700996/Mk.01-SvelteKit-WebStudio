/**
 * Marbles in a box that push each other apart where they touch: Newton's laws, in whole numbers. A
 * step is `next = 2 now - before + push(now)`, with every push rounded (Levesque and Verlet, 1993).
 * Written the other way round it is the same step, so any moment leads back to the one before,
 * exactly.
 */
import { HIGH, WIDE } from "./layout";

/** The radius of a marble. One unit is the least that can be told apart. */
export const RADIUS = 2 ** 22;
/** The box, in units: 1.6 to 1. */
export const BOX = { width: WIDE * RADIUS, height: HIGH * RADIUS };
/** How hard two marbles push for each unit that they overlap. */
const STIFF = 0.06;
const ACROSS = 2 * RADIUS;

/** Where the marbles are, and where they were or will be one step to the side: x, y, x, y … */
export interface Gas {
  now: Int32Array;
  /** One step before now or, for a gas that runs backwards, one step after. */
  before: Int32Array;
}

/** Cells as wide as a marble: whoever touches one is in the same cell, or in one beside it. */
const COLUMNS = Math.floor(BOX.width / ACROSS);
const ROWS = Math.floor(BOX.height / ACROSS);
/** An empty cell on either side and a row above spare every look across the edge a question. */
const LINE = COLUMNS + 2;
/** Half of the cells around one. The other half looks back. */
const BESIDE = [1, LINE - 1, LINE, LINE + 1];

/** Moves a gas by so many steps. Its memory is its own, and is used again. */
export function createMover(count: number) {
  const first = new Int32Array(LINE * (ROWS + 1));
  const next = new Int32Array(count);
  const cell = new Int32Array(count);
  const push = new Int32Array(2 * count);
  const wall = (at: number, end: number) =>
    at < RADIUS
      ? Math.round(2 * STIFF * (RADIUS - at))
      : at > end - RADIUS
        ? -Math.round(2 * STIFF * (at - end + RADIUS))
        : 0;

  /** One marble, and a list of others that may touch it. */
  const meet = (now: Int32Array, i: number, from: number) => {
    for (let j = from; j >= 0; j = next[j]) {
      const dx = now[2 * i] - now[2 * j];
      const dy = now[2 * i + 1] - now[2 * j + 1];
      const square = dx * dx + dy * dy;
      if (square >= ACROSS * ACROSS || !square) continue;
      // Whole numbers on both sides of the root, which every machine rounds alike.
      const share = STIFF * (ACROSS / Math.sqrt(square) - 1);
      const px = Math.round(share * dx);
      const py = Math.round(share * dy);
      push[2 * i] += px;
      push[2 * i + 1] += py;
      push[2 * j] -= px;
      push[2 * j + 1] -= py;
    }
  };

  function step({ now, before }: Gas) {
    first.fill(-1);
    for (let i = 0; i < count; i++) {
      const x = now[2 * i];
      const y = now[2 * i + 1];
      push[2 * i] = wall(x, BOX.width);
      push[2 * i + 1] = wall(y, BOX.height);
      const column = Math.min(COLUMNS - 1, Math.max(0, Math.floor(x / ACROSS)));
      const row = Math.min(ROWS - 1, Math.max(0, Math.floor(y / ACROSS)));
      cell[i] = row * LINE + column + 1;
      next[i] = first[cell[i]];
      first[cell[i]] = i;
    }
    for (let i = 0; i < count; i++) {
      meet(now, i, next[i]);
      for (let k = 0; k < BESIDE.length; k++) meet(now, i, first[cell[i] + BESIDE[k]]);
    }
    for (let k = 0; k < 2 * count; k++) {
      const at = now[k];
      now[k] = 2 * at - before[k] + push[k];
      before[k] = at;
    }
  }
  return (gas: Gas, steps: number) => {
    for (let s = 0; s < steps; s++) step(gas);
  };
}

/** Turns time round: what was before comes next. */
export function turnRound(gas: Gas) {
  [gas.now, gas.before] = [gas.before, gas.now];
}

export const copyOf = ({ now, before }: Gas): Gas => ({
  now: now.slice(),
  before: before.slice(),
});

/** How hard they move, and how hard they are pressed, in radii. The law keeps the sum nearly the same. */
export function energyOf(gas: Gas) {
  const { now, before } = copyOf(gas);
  const count = now.length / 2;
  const next = { now: now.slice(), before: before.slice() };
  createMover(count)(next, 1);
  let sum = 0;
  for (let k = 0; k < 2 * count; k++) {
    const end = k % 2 ? BOX.height : BOX.width;
    const past = Math.max(0, RADIUS - now[k], now[k] - end + RADIUS) / RADIUS;
    sum += ((next.now[k] - before[k]) / RADIUS) ** 2 / 8 + STIFF * past ** 2;
  }
  for (let i = 0; i < count; i++)
    for (let j = 0; j < i; j++) {
      const far = Math.hypot(now[2 * i] - now[2 * j], now[2 * i + 1] - now[2 * j + 1]);
      if (far < ACROSS) sum += (STIFF / 2) * ((ACROSS - far) / RADIUS) ** 2;
    }
  return sum;
}

/** The side of a square of the box in which marbles are counted. */
const SQUARE = 15;
const SQUARES = [WIDE / SQUARE, HIGH / SQUARE];
/** How much of the box the marbles take: e to the power of their entropy, over squares of the box.
 * It is 1 when they are spread evenly, and what the word covers when they stand in it. */
export function spreadOf(now: Int32Array): number {
  const counts = new Uint16Array(SQUARES[0] * SQUARES[1]);
  const side = SQUARE * RADIUS;
  for (let i = 0; i < now.length; i += 2) {
    const u = Math.min(SQUARES[0] - 1, Math.max(0, Math.floor(now[i] / side)));
    const v = Math.min(SQUARES[1] - 1, Math.max(0, Math.floor(now[i + 1] / side)));
    counts[v * SQUARES[0] + u] += 1;
  }
  const total = now.length / 2;
  let entropy = 0;
  for (const n of counts) if (n) entropy -= (n / total) * Math.log(n / total);
  return Math.exp(entropy) / counts.length;
}
