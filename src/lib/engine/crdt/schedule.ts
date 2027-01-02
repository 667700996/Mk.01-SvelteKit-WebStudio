/** One schedule out of all: the way to a state, and how it goes on live replicas. */
import { decode, type Ring } from "./check";
import type { Rules } from "./hlc";
import { Replica } from "./replica";
import { CELL, NAMES, type Move } from "./world";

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

/** Plays a schedule with real replicas that pass real messages. The search packs every state away
 * and takes it out again, so this is a check on it. */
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
