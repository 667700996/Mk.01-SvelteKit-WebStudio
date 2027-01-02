/**
 * Every way it could go, for a few writes to one cell.
 *
 * The network is an adversary: it may lose a message, or deliver it late, twice or in any order,
 * and each clock may say whatever it likes. A schedule is a list of moves, each a write, a deletion
 * or an arrival, and there are only so many. All are tried, nearest first, on the replicas that the
 * lab runs (replica.ts). After every move two things have to hold:
 *
 *   agree   replicas that have seen the same writes show the same
 *   undone  a write made in the knowledge of another is never beaten by it
 *
 * A lost message needs no move: a schedule that goes on without it is one of the list. A write can
 * also come back to its author, as it does when a whole state is sent. The search goes by length,
 * so a failure that it meets is one of the shortest. What can follow depends on the state alone:
 * each state is followed once, and the schedules are only counted.
 */
import type { Rules } from "./hlc";
import { States } from "./states";
import { origin, step, visible, wrong, type Failure, type Move, type World } from "./world";

export interface Question {
  replicas: number;
  writes: number;
  /** How many times of day a clock can say. */
  times: number;
  /** How often one message may arrive at one replica. */
  copies: number;
  rules: Rules;
}

/** The search is not done, and says so now and then, so that a page can draw. */
interface Working {
  type: "working";
  states: number;
}
export type News = Ring | Working | Verdict;

/** All the states that some shortest schedule reaches in `moves.length` moves. */
export interface Ring {
  type: "ring";
  depth: number;
  /** For each state, its place in the ring before, and the move that led here. */
  parents: Uint32Array;
  moves: Uint8Array;
  /** What all replicas show: 0 for nothing, else a write, plus one; or DIFFER. WRONG is added if it is. */
  shows: Uint8Array;
}

export interface Verdict {
  type: "verdict";
  states: number;
  /** Moves tried, most of which led to a state that was known. */
  tried: number;
  /** The moves that the same search would try if it knew no state again: one for every schedule.
   * Exact up to 2⁵³. Where the search gave up, those that it had met by then. */
  schedules: number;
  took: number;
  /** Every schedule within the bounds was followed to its end. */
  complete: boolean;
  /** The first failure, in the last ring, and how many states of that ring fail. */
  failure: (Failure & { place: number; among: number }) | null;
}

export const DIFFER = 5;
export const WRONG = 8;
/** Where the search gives up. It says so, and claims nothing about the rest. */
const MOST = 1_000_000;
/** Not much longer than a frame, in ms. */
const TURN = 12;

/** Every move that is open, in the order of their codes. */
function* open({ replicas, writes }: World, { writes: most, times, copies }: Question) {
  for (let at = 0; at < replicas.length; at++)
    for (let time = 0; time < times; time++) {
      const local = replicas[at];
      const write = writes.length;
      if (write < most) {
        yield { kind: "write", at, time, write } satisfies Move;
        if (local.shows >= 0 && !writes[local.shows].deleted)
          yield { kind: "delete", at, time, write } satisfies Move;
      }
      for (let w = 0; w < writes.length; w++) {
        const own = writes[w].by === at;
        if ((local.seen[w] ?? 0) >= copies + Number(own)) continue;
        if (own && !replicas.some((other, i) => i !== at && other.seen[w])) continue;
        yield { kind: "arrive", at, time, write: w } satisfies Move;
      }
    }
}

const encode = ({ kind, at, time, write }: Move) =>
  at + 3 * (time + 4 * (kind === "write" ? 0 : kind === "delete" ? 1 : 2 + write));

/** The moves behind their codes. The number of a new write is how many came before. */
export function decode(codes: number[]): Move[] {
  let writes = 0;
  return codes.map((code) => {
    const what = Math.floor(code / 12);
    const [at, time] = [code % 3, Math.floor(code / 3) % 4];
    if (what > 1) return { kind: "arrive", at, time, write: what - 2 };
    return { kind: what ? "delete" : "write", at, time, write: writes++ };
  });
}

/** Follows every schedule, one move further with each ring, until none is left or one fails. */
export function* check(question: Question): Generator<News> {
  const began = performance.now();
  let breath = began;
  const { replicas, rules } = question;
  const states = new States();
  states.add(origin(replicas));
  let [from, to, tried, schedules] = [0, 1, 0, 0];
  // How many schedules lead to each state. All are equally long, so its count is complete when its
  // turn comes.
  const ways = [1];
  let failure: Verdict["failure"] = null;
  let complete = true;
  for (let depth = 1; from < to && !failure; depth++) {
    const [parents, moves, shows]: number[][] = [[], [], []];
    // A ring is always finished, so that its failures can be counted.
    for (let i = from; i < to && complete; i++) {
      if (i % 256 === 0 && performance.now() - breath > TURN) {
        yield { type: "working", states: states.count };
        breath = performance.now();
      }
      const world = states.world(i, replicas);
      for (const move of open(world, question)) {
        tried += 1;
        schedules += ways[i];
        const next = step(world, move, rules);
        const number = states.add(next);
        if (number < ways.length) {
          ways[number] += ways[i];
          continue;
        }
        ways.push(ways[i]);
        parents.push(i - from);
        moves.push(encode(move));
        const [first, ...rest] = next.replicas.map((local) => visible(next, local));
        const show = rest.every((other) => other === first) ? first + 1 : DIFFER;
        const found = wrong(next);
        shows.push(found ? show + WRONG : show);
        if (found && failure) failure.among += 1;
        else if (found) failure = { ...found, place: parents.length - 1, among: 1 };
        if (states.count >= MOST) {
          complete = false;
          break;
        }
      }
    }
    if (parents.length)
      yield {
        type: "ring",
        depth,
        parents: Uint32Array.from(parents),
        moves: Uint8Array.from(moves),
        shows: Uint8Array.from(shows),
      };
    if (!complete) break;
    [from, to] = [to, states.count];
  }
  yield {
    type: "verdict",
    states: states.count,
    tried,
    schedules,
    took: performance.now() - began,
    complete: complete && !failure,
    failure,
  };
}
