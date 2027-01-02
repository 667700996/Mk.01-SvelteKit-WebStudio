/** Everything that has to be known to put one of the machines that were found on show. */
import type { Point } from "../ground/planar";
import { type Form, machineOf, within } from "./judge";
import { assembled, run, threeOf } from "./machine";
import { beatOf, type Play } from "./play";
import { bestOf, type Found } from "./search";
import { visits } from "./verdict";

export const ALL_THREE = 3;

export interface Shown {
  stage: number;
  /** How far the pen stays away from the points at most, in millimetres. */
  off: number;
  /** The points that it only reaches when it is put together the other way, by their number. */
  misses: number[];
  forms: readonly Form[];
  /** Which of them is on show, or the first to look at where all are. */
  main: number;
}

interface Exhibit {
  play: Play;
  /** Where the pen goes if the same parts are put together the other way, if it misses points in this one. */
  apart: { points: ArrayLike<number>; closed: boolean } | null;
  shown: Shown;
}

/** As it was found for these points, in one of its three forms or in all of them. Another form of the
 * family that was on show before takes the same three machines, so that no part is cut twice. */
export function exhibitOf(
  found: Found,
  points: readonly Point[],
  form: number,
  before: Play["three"] | null,
): Exhibit {
  const { stage, off, forms, z } = found;
  const { size } = within(points);
  const machine = machineOf(z, points, size);
  const turns = run(machine, size);
  const three = before ?? threeOf(machine);
  const all = form === ALL_THREE;
  const main = all ? bestOf(found) : form;
  const beat = beatOf(turns, three[main], forms[main].kind);
  const misses = visits(machine, turns, points, size).at.flatMap((at, i) => (at.length ? [] : [i]));
  const other = misses.length ? run(assembled(machine, points[misses[0]]), size) : null;
  return {
    play: { turns, three, forms, beat, main, all },
    apart: other && { points: other.pen, closed: other.closed },
    shown: { stage, off, misses, forms, main },
  };
}
