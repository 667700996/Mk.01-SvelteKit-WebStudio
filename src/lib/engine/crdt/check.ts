/**
 * Every way it could go, for a few writes to one cell.
 *
 * The network is an adversary: it may lose a message, hold it for ever, deliver
 * it late, twice or in any order, and each clock may say whatever it likes at
 * every reading. So a schedule is a list of moves, each of them a write, a
 * deletion or an arrival, and there are only so many. This file tries them all,
 * nearest first, on the replicas that the lab runs (replica.ts), not on a model
 * of them. After every move two things have to hold:
 *
 *   agree   replicas that have seen the same writes show the same
 *   undone  a write made in the knowledge of another is never beaten by it
 *
 * Lost and late messages need no moves of their own: a schedule that stops, or
 * goes on without them, is one of the list. A write can also come back to its
 * author, once another replica has it, as it does when a whole state is sent. Because the search goes by length,
 * a failure that it meets is one of the shortest there are.
 */
import { type Rules, type Stamp } from "./hlc";
import { Replica } from "./replica";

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
export interface Working {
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
  took: number;
  /** Every schedule within the bounds was followed to its end. */
  complete: boolean;
  /** The first failure, in the last ring, and how many states of that ring fail. */
  failure: (Failure & { place: number; among: number }) | null;
}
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

export const NAMES = ["A", "B", "C"];
export const DIFFER = 5;
export const WRONG = 8;
/** Where the search gives up. It says so, and claims nothing about the rest. */
const MOST = 1_000_000;
/** Not much longer than a frame, in ms. */
const TURN = 12;
const CELL = "cell";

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

/** Four words for a state, so that a million of them fit, and equal states have equal words. */
const WORDS = 4;
export class States {
  count = 0;
  #words = new Uint32Array(WORDS * 4096);
  #slots = new Int32Array(16384);
  /** Bits not yet written out. */
  #word = 0;
  #bit = 0;
  readonly #fresh = new Uint32Array(WORDS);

  #put(value: number, bits: number) {
    // Never across two words: a few bits are lost, and shifts stay simple.
    if (this.#bit + bits > 32) [this.#word, this.#bit] = [this.#word + 1, 0];
    this.#fresh[this.#word] |= value << this.#bit;
    this.#bit += bits;
  }

  /** The state's number if it is new, or -1. */
  add({ replicas, writes }: World): number {
    const fresh = this.#fresh.fill(0);
    [this.#word, this.#bit] = [0, 0];
    for (const { last, shows, seen } of replicas) {
      this.#put(last.wall, 2);
      this.#put(last.counter, 5);
      this.#put(shows + 1, 3);
      for (let w = 0; w < 4; w++) this.#put(seen[w] ?? 0, 2);
    }
    for (const { by, deleted, stamp, past } of writes) {
      this.#put(by + 1, 2);
      this.#put(Number(deleted), 1);
      this.#put(stamp.wall, 2);
      this.#put(stamp.counter, 5);
      this.#put(past, 3);
    }
    const mask = this.#slots.length - 1;
    let slot = this.#hash(fresh, 0) & mask;
    for (let at = this.#slots[slot]; at; at = this.#slots[slot]) {
      const from = (at - 1) * WORDS;
      let same = true;
      for (let i = 0; i < WORDS; i++) same &&= this.#words[from + i] === fresh[i];
      if (same) return -1;
      slot = (slot + 1) & mask;
    }
    if ((this.count + 1) * WORDS > this.#words.length) {
      const more = new Uint32Array(2 * this.#words.length);
      more.set(this.#words);
      this.#words = more;
    }
    this.#words.set(fresh, this.count * WORDS);
    this.#slots[slot] = ++this.count;
    if (2 * this.count > this.#slots.length) this.#grow();
    return this.count - 1;
  }

  world(number: number, replicas: number): World {
    let [word, bit] = [number * WORDS, 0];
    const get = (bits: number) => {
      if (bit + bits > 32) [word, bit] = [word + 1, 0];
      const value = (this.#words[word] >>> bit) & ((1 << bits) - 1);
      bit += bits;
      return value;
    };
    const end = (number + 1) * WORDS;
    const locals = NAMES.slice(0, replicas).map((node) => ({
      last: { wall: get(2), counter: get(5), node },
      shows: get(3) - 1,
      seen: [get(2), get(2), get(2), get(2)],
    }));
    const writes: Write[] = [];
    while (writes.length < 4) {
      if (bit + 2 > 32 && word + 1 >= end) break;
      const by = get(2) - 1;
      if (by < 0) break;
      const deleted = get(1) === 1;
      const stamp = { wall: get(2), counter: get(5), node: NAMES[by] };
      writes.push({ by, deleted, stamp, past: get(3) });
    }
    return { replicas: locals, writes };
  }

  #hash(words: Uint32Array, from: number) {
    let h = 0x9e3779b9;
    for (let i = 0; i < WORDS; i++) {
      h = Math.imul(h ^ words[from + i], 0x85ebca6b);
      h ^= h >>> 15;
    }
    return Math.imul(h, 0xc2b2ae35) >>> 7;
  }

  #grow() {
    this.#slots = new Int32Array(2 * this.#slots.length);
    const mask = this.#slots.length - 1;
    for (let i = 0; i < this.count; i++) {
      let slot = this.#hash(this.#words, i * WORDS) & mask;
      while (this.#slots[slot]) slot = (slot + 1) & mask;
      this.#slots[slot] = i + 1;
    }
  }
}

/** Follows every schedule, one move further with each ring, until none is left or one fails. */
export function* check(question: Question): Generator<News> {
  const began = performance.now();
  let breath = began;
  const { replicas, rules } = question;
  const states = new States();
  states.add(origin(replicas));
  let [from, to, tried] = [0, 1, 0];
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
        const next = step(world, move, rules);
        if (states.add(next) < 0) continue;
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
    took: performance.now() - began,
    complete: complete && !failure,
    failure,
  };
}

/** The way to one state: its place in every ring, and the moves, first to last. */
export function schedule(rings: Ring[], depth: number, place: number) {
  const places: number[] = [];
  for (let d = depth; d > 0; d--) {
    places.unshift(place);
    place = rings[d - 1].parents[place];
  }
  return { places, moves: decode(places.map((at, d) => rings[d].moves[at])) };
}

/** A move as it went on replicas that lived through the whole schedule. */
export interface Told extends Move {
  /** What the replica shows after it: the number of a write, or null. */
  shows: number | null;
  /** The write had arrived there before. */
  again: boolean;
}

/**
 * Plays a schedule forwards, with real replicas that pass real messages from the
 * first move to the last. The search never does that: it packs every state away
 * and takes it out again. So this is a check on the search.
 */
export function play(moves: Move[], replicas: number, rules: Rules) {
  let time = 0;
  const live = NAMES.slice(0, replicas).map((id) => new Replica<number>(id, () => time, rules));
  const messages: ReturnType<Replica<number>["write"]>[] = [];
  /** What each replica has had, by its own hand or by a message. */
  const arrived = new Set<string>();
  const told = moves.map((move): Told => {
    const replica = live[move.at];
    time = move.time;
    const tag = `${move.at} ${move.write}`;
    const again = arrived.has(tag);
    if (move.kind === "arrive") {
      replica.receive(messages[move.write]!);
    } else messages.push(replica.write(CELL, move.kind === "delete" ? null : move.write));
    arrived.add(tag);
    return { ...move, shows: replica.map.get(CELL), again };
  });
  return { told, shows: live.map(({ map }) => map.get(CELL)) };
}
