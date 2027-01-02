/**
 * A state of the search, and what one move makes of it: what each clock has come to, what each
 * replica shows, and how often each write has arrived where. A move is made by a real replica
 * (replica.ts), set up from the world and read back into it: so the lab's own code is checked.
 */
import type { Rules, Stamp } from "./hlc";
import { Replica } from "./replica";

export const NAMES = ["A", "B", "C"];
export const CELL = "cell";

export interface Failure {
  kind: "agree" | "undone";
  /** The replicas that show it: two that differ, or one that went back. */
  who: number[];
  /** If one went back: a write that it has had, made in the knowledge of what it shows. */
  newer?: number;
}

export interface Move {
  kind: "write" | "delete" | "arrive";
  /** The replica that it happens to. */
  at: number;
  /** What that replica's clock says. */
  time: number;
  /** Which write is made, or arrives. */
  write: number;
}

export interface Write {
  by: number;
  deleted: boolean;
  stamp: Stamp;
  /** A bit for each write that its author had seen. */
  past: number;
}

interface Local {
  last: Stamp;
  /** The write it shows, or -1. */
  shows: number;
  /** How often each write has arrived. Its own have, once. */
  seen: number[];
}

export interface World {
  replicas: Local[];
  writes: Write[];
}

export const origin = (replicas: number): World => ({
  replicas: NAMES.slice(0, replicas).map((node) => ({
    last: { wall: 0, counter: 0, node },
    shows: -1,
    seen: [],
  })),
  writes: [],
});

const known = ({ seen }: Local) =>
  seen.reduce((bits, times, write) => (times ? bits | (1 << write) : bits), 0);

/** One move, made by a real replica that picks up where the state left off. */
export function step({ replicas, writes }: World, move: Move, rules: Rules): World {
  const { at, time, write, kind } = move;
  const local = replicas[at];
  const entry = (w: number) => ({ value: writes[w].deleted ? null : w, stamp: writes[w].stamp });
  const replica = new Replica<number>(NAMES[at], () => time, rules, {
    last: local.last,
    state: local.shows < 0 ? {} : { [CELL]: entry(local.shows) },
  });
  const next = [...writes];
  if (kind === "arrive") {
    replica.receive({
      kind: "delta",
      from: NAMES[writes[write].by],
      delta: { [CELL]: entry(write) },
    });
  } else {
    const message = replica.write(CELL, kind === "delete" ? null : write);
    // Deleting nothing says nothing.
    if (!message) return { replicas, writes };
    next.push({
      by: at,
      deleted: kind === "delete",
      stamp: message.delta[CELL].stamp,
      past: known(local),
    });
  }
  const now = replica.map.entry(CELL);
  const shows = !now
    ? -1
    : (now.value ??
      // A deletion has no value to be known by, but the stamp it came with.
      next.findIndex(({ deleted, stamp }) => deleted && stamp === now.stamp));
  const seen = [...local.seen];
  for (let w = seen.length; w < next.length; w++) seen[w] = 0;
  seen[write] += 1;
  return {
    replicas: replicas.map((other, i) =>
      i === at ? { last: replica.clock.last, shows, seen } : other,
    ),
    writes: next,
  };
}

/** What a visitor sees in the cell: the number of a write, or -1 for an empty one. */
export const visible = ({ writes }: World, { shows }: Local) =>
  shows < 0 || writes[shows].deleted ? -1 : shows;

/** What is wrong with a state, if anything is. */
export function wrong(world: World): Failure | null {
  const { replicas, writes } = world;
  for (const [i, local] of replicas.entries()) {
    const bits = known(local);
    if (!bits) continue;
    const seen = visible(world, local);
    // A write may be shown if no other that is known here was made in its knowledge.
    let allowed = false;
    for (let w = 0; w < writes.length && !allowed; w++) {
      if (!((bits >> w) & 1)) continue;
      if (writes.some(({ past }, x) => (bits >> x) & 1 && (past >> w) & 1)) continue;
      allowed = seen < 0 ? writes[w].deleted : seen === w;
    }
    if (!allowed) {
      const newer = writes.findIndex(
        ({ past }, x) =>
          (bits >> x) & 1 &&
          writes.some((w, v) => (past >> v) & 1 && (seen < 0 ? w.deleted : v === seen)),
      );
      return { kind: "undone", who: [i], newer };
    }
    for (let j = 0; j < i; j++)
      if (known(replicas[j]) === bits && visible(world, replicas[j]) !== seen)
        return { kind: "agree", who: [j, i] };
  }
  return null;
}
