/**
 * A Garden of Eden: a pattern that nothing can become, so that it can only stand at a beginning.
 *
 * That a search found nothing proves little. This one writes down every clause it learns on its way
 * to "no", and a second program, which shares no line with the solver, goes through them one by one.
 */
import { createSolver } from "../ground/logic";
import { mulberry32 } from "../random";
import { advance, ANY, gate } from "./columns";
import { AROUND, clausesFor, EITHER, lives, type Field } from "./rule";

export interface Proof {
  /** Whose past is asked for. Nothing is assumed about the cells around it. */
  field: Field;
  /** Learned clauses, end to end, each with its length in front. The last one is empty. */
  lemmas: Int32Array;
}

/** The nine cells of the past that decide about a cell, as variables. The past is wider by a ring. */
const around = ({ width }: Field, x: number, y: number) =>
  AROUND.map(([dx, dy]) => (y + dy + 1) * (width + 2) + x + dx + 1);

/** What the field asks of its past: every clause of the rule, at every cell. */
function* asked(field: Field) {
  const rules = [clausesFor(0), clausesFor(1)];
  for (let y = 0; y < field.height; y++)
    for (let x = 0; x < field.width; x++) {
      const places = around(field, x, y);
      for (const terms of rules[field.cells[y * field.width + x]])
        yield terms.map(([place, alive]) => 2 * places[place] + (alive ? 0 : 1));
    }
}

/** Rows of a garden that is grown here: as high as the letters. */
export const TALL = 7;
/** How many gardens are grown side by side. */
const BEDS = 24;
/** Gardens that can be asked for by number. docs/tools/life-proof.mjs grows and proves every one. */
export const GARDENS = 24;
/** How far chance may overrule the count when the beds are ranked: another lot, another garden. */
const WHIM = 0.05;

export interface Growth {
  /** Column by column. The last one may be short: whatever stands there, it is impossible. */
  cells: number[];
  /** In how many ways a past of these cells can end at the edge where they grow. */
  left: number;
  /** The same for each of its cells, when that cell was the last. */
  course: number[];
}

const count = (bits: Uint32Array) => {
  let sum = 0;
  for (let i = 0; i < bits.length; i++) {
    let v = bits[i];
    v -= (v >>> 1) & 0x55555555;
    v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
    sum += Math.imul((v + (v >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
  }
  return sum;
};

/**
 * Grows a garden cell by cell. Every past is read along with it, as columns.ts does, but nothing is
 * assumed about the cells around. Each new cell, alive or dead, rules some endings out, and the
 * gardens with the fewest left go on. At none, nothing can have come before.
 */
export function* grow(seed = 0): Generator<Growth> {
  const random = mulberry32(seed);
  const rows = TALL + 2;
  const words = 2 ** (2 * rows + 2 - 5);
  /** By row: the endings that are right when the cell there is to be dead, or alive, or is none. */
  const gates = [0, 1, EITHER].map((cell) =>
    Array.from({ length: rows }, (_, row) =>
      gate(rows, row, (at) => (at >= 1 && at <= TALL && at < row ? cell : EITHER)),
    ),
  );
  type Bed = Growth & { pasts: Uint32Array; rank: number };
  const spare: Uint32Array[] = [];
  let beds: Bed[] = [
    { pasts: new Uint32Array(words).fill(ANY), cells: [], left: 32 * words, course: [], rank: 0 },
  ];
  for (;;) {
    for (let step = 0; step < rows; step++) {
      // The third row of a past is the first to settle a cell. Past the last there is none to settle.
      const row = (step + 2) % rows;
      const options = step < TALL ? [0, 1] : [EITHER];
      let grown: Bed[] = [];
      for (const { pasts, cells, course } of beds) {
        for (const cell of options) {
          const on = spare.pop() ?? new Uint32Array(words);
          advance(pasts, on, rows, gates[cell][row], ANY);
          const left = count(on);
          const rank = left * (1 + WHIM * random());
          grown.push(
            step < TALL
              ? { pasts: on, left, rank, cells: [...cells, cell], course: [...course, left] }
              : { pasts: on, left, rank, cells, course },
          );
        }
        spare.push(pasts);
      }
      // Two with as many pasts left are the same garden, more often than not.
      const counts = new Set<number>();
      grown.sort((a, b) => a.rank - b.rank);
      grown = grown.filter(({ pasts, left }) => {
        const fresh = step >= TALL || (!counts.has(left) && counts.size < BEDS);
        counts.add(left);
        if (!fresh) spare.push(pasts);
        return fresh;
      });
      beds = grown;
      const { cells, left, course } = beds.reduce((a, b) => (b.left < a.left ? b : a));
      yield { cells, left, course };
      if (!left) return;
    }
  }
}

/** A garden as a field. */
export function fieldOf({ cells }: Pick<Growth, "cells">): Field {
  const width = Math.max(1, Math.ceil(cells.length / TALL));
  const field = { width, height: TALL, cells: new Uint8Array(width * TALL) };
  cells.forEach((value, i) => {
    field.cells[(i % TALL) * width + Math.floor(i / TALL)] = value;
  });
  return field;
}

/**
 * How high each cell of a garden stands, in parts of the highest: the logarithm of the pasts that were left when
 * it grew. At first anything could have been, and at the lowest place nothing can.
 */
export const heightsOf = ({ course }: Growth, highest: number): Field =>
  fieldOf({ cells: course.map((left) => (highest * Math.log2(left + 1)) / (2 * TALL + 6)) });

/** Looks for any past at all: a proof that there is none, or null if there is one, or none in time. */
export function* eden(field: Field, effort: number): Generator<number, Proof | null> {
  const lemmas: number[] = [];
  const solver = createSolver((field.width + 2) * (field.height + 2), (clause) => {
    lemmas.push(clause.length, ...clause);
  });
  for (const clause of asked(field)) solver.add(clause);
  while (solver.conflicts < effort) {
    const answer = solver.search(500);
    if (answer === "yes") return null;
    if (answer === "no") return { field, lemmas: Int32Array.from(lemmas) };
    yield solver.conflicts;
  }
  return null;
}

/**
 * Goes through a proof. The clauses of the rule are checked against all 512 neighbourhoods. Then
 * each lemma has to follow at once from those before it: say that it is false, draw the plain
 * conclusions, and something must break. Gives the steps so far, and then whether they reach the end.
 */
export function* verify({ field, lemmas }: Proof): Generator<number, boolean> {
  const variables = (field.width + 2) * (field.height + 2);
  for (const alive of [0, 1] as const)
    for (const terms of clausesFor(alive))
      for (let states = 0; states < 512; states++) {
        const on = (place: number) => (states >> place) & 1;
        const neighbours = [0, 1, 2, 3, 4, 5, 6, 7].reduce((sum, place) => sum + on(place), 0);
        // Whatever leads to this state has to satisfy the clause.
        if (lives(on(8), neighbours) !== (alive === 1)) continue;
        if (!terms.some(([place, wanted]) => on(place) === wanted)) return false;
      }

  /** Every clause with its length in front. The two literals after that are watched. */
  let block = new Int32Array(1 << 20);
  let used = 0;
  const watched: number[][] = Array.from({ length: 2 * variables }, () => []);
  const truth = new Int8Array(2 * variables); // 1 true, -1 false, by literal
  const order: number[] = [];
  const hold = (literal: number) => {
    if (truth[literal]) return truth[literal] > 0;
    truth[literal] = 1;
    truth[literal ^ 1] = -1;
    order.push(literal);
    return true;
  };
  /** Draws the conclusions from `from` on. False as soon as something breaks. */
  const conclude = (from: number) => {
    for (let at = from; at < order.length; at++) {
      const lost = order[at] ^ 1;
      const list = watched[lost];
      let kept = 0;
      for (let i = 0; i < list.length; i++) {
        const clause = list[i];
        list[kept++] = clause;
        const other = block[clause + 1] === lost ? block[clause + 2] : block[clause + 1];
        if (truth[other] > 0) continue;
        const end = clause + block[clause];
        let spare = clause + 3;
        while (spare <= end && truth[block[spare]] < 0) spare++;
        if (spare <= end) {
          block[clause + 1] = other;
          block[clause + 2] = block[spare];
          block[spare] = lost;
          watched[block[clause + 2]].push(clause);
          kept -= 1;
        } else if (!hold(other)) {
          while (++i < list.length) list[kept++] = list[i];
          list.length = kept;
          return false;
        }
      }
      list.length = kept;
    }
    return true;
  };
  /** Adds a clause. False when nothing is left that could satisfy it. */
  const add = (given: number[]) => {
    if (given.some((literal) => truth[literal] > 0)) return true;
    const clause = given.filter((literal) => !truth[literal]);
    if (clause.length < 2) return clause.length === 1 && hold(clause[0]);
    if (used + clause.length >= block.length) {
      const larger = new Int32Array(2 * block.length);
      larger.set(block);
      block = larger;
    }
    watched[clause[0]].push(used);
    watched[clause[1]].push(used);
    block[used] = clause.length;
    block.set(clause, used + 1);
    used += 1 + clause.length;
    return true;
  };

  for (const clause of asked(field)) if (!add(clause)) return true;
  let certain = 0;
  let steps = 0;
  for (let at = 0; at < lemmas.length; at += 1 + lemmas[at]) {
    const lemma = [...lemmas.subarray(at + 1, at + 1 + lemmas[at])];
    if (!conclude(certain)) return true;
    certain = order.length;
    steps += 1;
    const follows = !lemma.every((literal) => hold(literal ^ 1)) || !conclude(certain);
    while (order.length > certain) {
      const literal = order.pop()!;
      truth[literal] = truth[literal ^ 1] = 0;
    }
    if (!follows) return false;
    if (steps % 64 === 0) yield steps;
    if (!add(lemma)) return true;
  }
  return false;
}
