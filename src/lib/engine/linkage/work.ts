/** What the workers of this lab do. Each job is one piece of a larger one, and short. */
import type { Point } from "../ground/planar";
import { mulberry32 } from "../random";
import { type Back, round } from "./count";
import { type Arrival, bend, type Errand, lead, machineIn, type Start } from "./find";
import { type Given, giveWay, rounded } from "./giveway";
import { type Family, judge, machineOf, within } from "./judge";
import { far, run } from "./machine";
import { plainWay } from "./plain";
import { givenBy } from "./points";

export type LinkJob =
  /** Leads some of the known answers to these points, and tries out what is a machine. */
  | { type: "find"; start: Start; errand: Errand; points: readonly Point[] }
  /** Leads some answers round in a circle, to see which others they turn into. */
  | { type: "round"; answers: Float64Array; way: Float64Array[] }
  /** Takes machines along with the points, for a picture while somebody pulls at one. */
  | { type: "bend"; machines: Float64Array[]; from: readonly Point[]; to: readonly Point[] }
  /** Looks for the smallest change that lets a motor drive it. */
  | { type: "give"; points: readonly Point[] }
  /** Solves the same equations the plain way. */
  | { type: "plain"; points: readonly Point[] };

export type LinkNews =
  | { type: "arrived"; arrivals: (Arrival & { family: Family | null })[] }
  | { type: "back"; back: Back[] }
  | { type: "bent"; paths: (Float32Array | null)[] }
  /** The best so far, and the last of them is the best there is. */
  | { type: "given"; tries: number; given: Offer | null }
  | { type: "plain"; tries: number; machines: Float64Array[] };

/** Where the points would have to go, and the path that they are on then. */
export interface Offer extends Pick<Given, "points" | "moved"> {
  path: Float64Array;
}

/** How many of a job's answers come back at once. */
const BATCH = 8;
/** Steps of the pen while somebody pulls: three times as long as they are afterwards. */
const COARSE = 0.036;
/** Starts for points that give way. More of them find nothing better. */
export const GIVING = 2000;
/** Starts for the plain way. */
export const PLAIN = 20_000;

export function* linker(job: LinkJob): Generator<LinkNews> {
  if (job.type === "find") {
    const { unit, size } = within(job.points);
    let arrivals: (Arrival & { family: Family | null })[] = [];
    for (const arrival of lead(job.start, givenBy(unit), job.errand)) {
      const machine = arrival.z && machineIn(arrival.z);
      const family = machine && judge(machineOf(machine, job.points, size), job.points, size);
      arrivals.push({ ...arrival, family });
      if (arrivals.length < BATCH) continue;
      yield { type: "arrived", arrivals };
      arrivals = [];
    }
    yield { type: "arrived", arrivals };
  } else if (job.type === "round") {
    for (const back of round(job.answers, job.way)) yield { type: "back", back };
  } else if (job.type === "bend") {
    // Both in the measure of the points as they were, or the answers would not fit them.
    const { unit, size } = within(job.from);
    const to = job.to.map(([x, y]): Point => [x / size, y / size]);
    const paths = job.machines.map((z) => {
      const bent = bend(z, givenBy(unit), givenBy(to));
      return bent && Float32Array.from(run(machineOf(bent, job.to, size), size, COARSE).pen);
    });
    yield { type: "bent", paths };
  } else if (job.type === "plain") {
    const given = givenBy(within(job.points).unit);
    for (const news of plainWay(given, PLAIN, mulberry32(5))) yield { type: "plain", ...news };
  } else {
    const { size } = within(job.points);
    let [last, given]: [Given | null, Offer | null] = [null, null];
    for (const { tries, best } of giveWay(job.points, size, GIVING, mulberry32(9))) {
      if (best && best !== last) {
        // The search makes up for what is rounded away.
        const points = best.points.map(rounded);
        const moved = Math.max(...points.map((p, i) => far(p, job.points[i])));
        given = { points, moved, path: run(best.machine, size).pen };
      }
      last = best;
      yield { type: "given", tries, given };
    }
  }
}
