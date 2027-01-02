/** What the search through every order has to say, in words. */
import type { Question, Ring, Verdict } from "$lib/engine/crdt/check";
import type { Told } from "$lib/engine/crdt/schedule";
import { NAMES, type Failure } from "$lib/engine/crdt/world";

export const number = (n: number) => n.toLocaleString("en");
export const plural = (n: number, word: string) => `${number(n)} ${word}${n === 1 ? "" : "s"}`;
/** In full as long as every digit is right, then only its size. */
export const size = (n: number) =>
  n <= Number.MAX_SAFE_INTEGER ? number(n) : n.toExponential(1).replace("e+", " × 10^");

/** The three rules, by what they are for. */
export const RULE_NAMES = {
  learn: "Clocks learn from messages",
  names: "Names settle a tie",
  marks: "Deleting leaves a mark",
} as const;

export const tell = ({ kind, write, again }: Told) =>
  kind === "write"
    ? `writes ${write + 1}`
    : kind === "delete"
      ? `deletes, as ${write + 1}`
      : `gets ${write + 1}${again ? " again" : ""}`;
export const showing = (write: number | null) => (write === null ? "nothing" : String(write + 1));

/** What was asked, or which rules are missing from it. */
export function asking({ replicas, writes, rules }: Question) {
  const gone = (Object.keys(RULE_NAMES) as (keyof typeof RULE_NAMES)[]).filter(
    (rule) => !rules[rule],
  );
  if (gone.length) return `Without “${gone.map((rule) => RULE_NAMES[rule]).join("” and “")}”`;
  return `${replicas} copies, ${plural(writes, "write")}, no server`;
}

export function finding(verdict: Verdict | null, rings: readonly Ring[], states: number) {
  if (!verdict) return "Trying every order…";
  const { failure, complete } = verdict;
  const last = rings[rings.length - 1].moves.length;
  if (failure)
    return `It can go wrong after ${plural(rings.length, "move")}, in ${plural(failure.among, "state")} of ${number(last)}.`;
  if (complete) return `No order goes wrong: all ${number(states)} states are sound.`;
  return `Nothing wrong in the first ${number(states)} states, nor in any schedule of up to ${plural(rings.length - 1, "move")}. There are more.`;
}

/** What a result without a failure is worth. */
export const worth = ({ rules }: Question) =>
  Object.values(rules).every(Boolean)
    ? "Sound: replicas that have had the same writes show the same, and no write gives way to one that its author had seen."
    : "This case is too small to show what the missing rule is for. Try more writes.";

/** What is wrong with a state, from what its replicas show. */
export function blame({ kind, who, newer }: Failure, shows: (number | null)[]) {
  const has = who.map((at) => `${NAMES[at]} shows ${showing(shows[at])}`).join(" and ");
  return kind === "agree"
    ? `${has}, though both have had the same writes. Sending them again will not settle it.`
    : `${has}, though it has had ${newer! + 1}, made by a replica that had seen ${shows[who[0]] === null ? "the deletion" : "it"}.`;
}
