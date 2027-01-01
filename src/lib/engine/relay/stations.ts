/**
 * Six hands that pass on a word. Each is given a picture and nothing else, not even that it is a word.
 * It works out what would make that picture, lets it happen by the laws of its own trade, and passes
 * on what came of it. All of them do in earnest what the labs do.
 */
import { glass } from "./hands/glass";
import type { Hand, Steps } from "./hands/hand";
import { life } from "./hands/life";
import { machine } from "./hands/machine";
import { marbles } from "./hands/marbles";
import { solid } from "./hands/solid";
import { sound } from "./hands/sound";
import { eye, type Picture } from "./picture";

/** What a hand has done. */
export interface Work {
  /** The cause it found, as something to look at. */
  cause: Picture;
  /** What came of it, to be passed on. */
  out: Picture;
  /** A measure or two of the cause. */
  said: string;
}

export const hands = { machine, marbles, sound, glass, life, solid };
export type HandName = keyof typeof hands;

function* use<Cause>({ find, happen, show }: Hand<Cause>, seen: Uint8Array): Steps<Work> {
  const cause = yield* find(seen);
  const come = happen(cause);
  const out = "next" in come ? yield* come : come;
  const { picture, said } = show(cause);
  return { cause: picture, out, said };
}
/** One hand's turn, from the picture that it is given. */
export function* pass(name: HandName, given: Picture): Steps<Work> {
  const seen = eye(given);
  if (!seen.includes(1)) throw new Error("nothing to see");
  return yield* use(hands[name] as Hand<unknown>, seen);
}
