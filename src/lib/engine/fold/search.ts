/**
 * Looks for a way to fold a sheet so that all edges of an outline lie on one line, and no paper
 * goes through paper. Any corridor may be the root of all others; those with the least folding come
 * first. The layers are read off the sheet, or left to the solver, and checked.
 */
import { choices, type Survey } from "./corridors";
import { type Creased, creased } from "./creases";
import { type Flat, flat } from "./flat";
import { clashes, layers } from "./layers";
import { heightsOf } from "./stack";

export interface Folded {
  creased: Creased;
  flat: Flat;
  heights: Int32Array;
  /** The layers were read off the sheet, or found by the solver, or the sheet was packed with disks. */
  how: "read" | "solved" | "packed";
}
export interface Looking {
  /** Roots that were tried, and dead ends in the riddles of their layers. */
  roots: number;
  conflicts: number;
}

/** Roots to try, and how much work for each: dead ends, times the pairs of facets that each has to
 * think of. What works is found long before this, or rarely after. Where there is another way, as
 * for a single loop, it is not worth so long a look. On none of 344 sheets for Korean words did
 * anything come after the solver had given up twice: that is the end of a sheet. */
const PATIENT = { roots: 4, work: 8e7 };
const HASTY = { roots: 2, work: 5e6 };
const GIVEN_UP = 2;

export function* fold(found: Survey): Generator<Looking, Folded | null> {
  const { roots, work } = found.lines.shape.loops.length > 1 ? PATIENT : HASTY;
  const looking: Looking = { roots: 0, conflicts: 0 };
  yield looking;
  let readable = true;
  let left = GIVEN_UP;
  for (const choice of choices(found).slice(0, roots)) {
    looking.roots += 1;
    const sheet = creased(found.lines, choice.folded);
    const lying = flat(sheet);
    const heights: Int32Array | null = readable ? heightsOf(found, choice, lying, sheet) : null;
    if (heights && !clashes(lying, heights))
      return { creased: sheet, flat: lying, heights, how: "read" };
    // A wall that closes something in does so for every root.
    readable = !!heights;
    const riddle = layers(lying);
    const before = looking.conflicts;
    let step = riddle.next();
    for (; !step.done; step = riddle.next()) {
      looking.conflicts = before + step.value.conflicts;
      yield looking;
      if (step.value.conflicts * step.value.pairs > work) break;
    }
    if (!step.done || step.value.answer === "open") {
      if (--left) continue;
      return null;
    }
    looking.conflicts = before + step.value.riddle.conflicts;
    if (step.value.answer === "yes" && !clashes(lying, step.value.heights))
      return { creased: sheet, flat: lying, heights: step.value.heights, how: "solved" };
    yield looking;
  }
  return null;
}
