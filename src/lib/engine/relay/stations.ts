/**
 * Six hands that pass on a word. Each is given a picture, works out what would make it, lets that
 * happen by the laws of its own trade, and passes on what came of it.
 */
import { glass } from "./hands/glass";
import { Nothing, type Hand, type Steps } from "./hands/hand";
import { life } from "./hands/life";
import { machine } from "./hands/machine";
import { marbles } from "./hands/marbles";
import { solid } from "./hands/solid";
import { sound } from "./hands/sound";
import { eye, type Picture } from "./picture";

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

/** One hand's turn. `taken` is what would have come of it without looking for a cause. */
export interface Turn {
  work: Work;
  taken(): Steps<Picture>;
}
function* use<Cause>(hand: Hand<Cause>, seen: Uint8Array): Steps<Turn> {
  function* happen(cause: Cause): Steps<Picture> {
    const come = hand.happen(cause);
    return "next" in come ? yield* come : come;
  }
  const cause = yield* hand.find(seen);
  const out = yield* happen(cause);
  const { picture, said } = hand.show(cause);
  return { work: { cause: picture, out, said }, taken: () => happen(hand.take(seen, cause)) };
}
export function* pass(name: HandName, given: Picture): Steps<Turn> {
  const seen = eye(given);
  if (!seen.includes(1)) throw new Nothing("nothing to see");
  return yield* use(hands[name] as Hand<unknown>, seen);
}
