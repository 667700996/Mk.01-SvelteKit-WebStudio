/** A machine on show: how it goes through its run, how much room it takes, and what it hides. */
import type { Point } from "../ground/planar";
import { HALF } from "./build";
import { type Form, PAPER } from "./judge";
import { type Kind, poseOf, type Run, type Three } from "./machine";
import { floorAt, THICK } from "./parts";

/** How high the next machine stands where all three are on show. */
export const STOREY = 15;
/** A machine may take the picture this much farther out than the paper. A longer part runs out of it. */
const AROUND = 2.1;
/** Moments of a run that are looked at to see where a machine gets to. */
const LOOKS = 60;

export interface Play {
  turns: Run;
  three: readonly [Three, Three, Three];
  forms: readonly Form[];
  /** How far along the run each step is, from 0 to 1. */
  beat: Float64Array;
  /** The one of the three that is on show, or the first of them if all are. */
  main: number;
  all: boolean;
}

/** Even steps of the crank where there is one, and even steps of the run where not. */
export function beatOf(turns: Run, { by }: Three, kind: Kind): Float64Array {
  const steps = turns.pen.length / 2;
  const angles = [turns[by[0]], turns[by[2]]] as Float64Array[];
  const wound = (angle: Float64Array) => Math.abs(angle[steps - 1]);
  const crank = angles[wound(angles[0]) > wound(angles[1]) ? 0 : 1];
  const beat = new Float64Array(steps + 1);
  for (let i = 1; i <= steps; i++)
    beat[i] =
      beat[i - 1] + (kind === "rockers" || i === steps ? 1 : Math.abs(crank[i] - crank[i - 1]));
  if (kind !== "rockers") beat[steps] = beat[steps - 1] + (beat[steps - 1] - beat[steps - 2]);
  return beat.map((v) => v / beat[steps]);
}

export function stepAt(beat: Float64Array, share: number) {
  let [low, high] = [0, beat.length - 1];
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (beat[middle] <= share) low = middle;
    else high = middle;
  }
  return low + Math.min(1, (share - beat[low]) / (beat[high] - beat[low] || 1));
}

/** The machines that are on show, each with its number. They stand on each other in this order. */
export const shownOf = ({ main, all }: Play) => (all ? [0, 1, 2] : [main]);

/** Where the ends of the arms, the pivots and the pen are, at some moments of a whole run. */
function* posesOf(play: Play) {
  const { three, turns } = play;
  const steps = turns.pen.length / 2;
  for (const [storey, k] of shownOf(play).entries())
    for (let look = 0; look < LOOKS; look++)
      yield {
        ...poseOf(three[k], turns, (look * (steps - 1)) / LOOKS),
        pivots: three[k].machine.pivots,
        floors: play.forms[k].floors,
        storey,
        look,
      };
}

/** Everywhere that these machines get to in a whole run: left, low, right, high. */
export function roomOf(play: Play): number[] {
  const room = [-PAPER[0], -PAPER[1], ...PAPER];
  for (const { joints, pivots, pen } of posesOf(play))
    for (const at of [...joints, ...pivots, pen])
      at.forEach((v, i) => {
        room[i] = Math.min(room[i], v - 1.5 * HALF);
        room[i + 2] = Math.max(room[i + 2], v + 1.5 * HALF);
      });
  if (!play.all && play.forms[play.main].built) return room;
  return room.map((v, i) => {
    const most = AROUND * PAPER[i % 2];
    return Math.min(most, Math.max(-most, v));
  });
}

/** A bar over the paper at one moment: from where to where, and how high its upper side is. */
export interface Cover {
  ends: readonly [Point, Point];
  high: number;
  look: number;
}
/** Every bar of the machines on show, at some moments of a whole run. */
export const coversOf = (play: Play): Cover[] =>
  [...posesOf(play)].flatMap(({ joints: [c, d], pivots: [a, b], pen, floors, storey, look }) => {
    const [first, plate, second] = floors.map((floor) => floorAt(floor) + THICK + STOREY * storey);
    return [
      { ends: [a, c], high: first, look },
      { ends: [b, d], high: second, look },
      { ends: [c, d], high: plate, look },
      { ends: [d, pen], high: plate, look },
      { ends: [pen, c], high: plate, look },
    ] as Cover[];
  });
