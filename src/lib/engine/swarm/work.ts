/** What a worker does for the swarm: spreads grains over a word, and finds who of the others goes where. */
import { crossings } from "./crossings";
import { spread } from "./grains";
import { pair, type Places, proven, sumOf } from "./pairs";
import { inOrder, nearest } from "./rivals";

export interface SwarmJob {
  /** The word as it is drawn, in units of the stage, and how wide the picture is. */
  ink: Uint8Array;
  width: number;
  from: Float64Array;
}

/** How to pair them: with the least way in all, each in turn with the nearest, or along a curve. */
export type Kind = "shortest" | "nearest" | "curve";

export interface Found {
  /** For every grain the place it goes to. */
  pairs: Int32Array;
  /** All ways together, and the longest. */
  whole: number;
  longest: number;
  crossings: number;
}
export type SwarmNews =
  /** How much of the search is done, from 0 to 1. */
  | { type: "looking"; share: number }
  | {
      type: "found";
      places: Float64Array;
      /** How much of the stage every grain has for itself, in square units. */
      room: number;
      found: Record<Kind, Found>;
      /** Ways that were looked at for the proof, or nothing if it does not hold. */
      proof: number | null;
    };

const foundBy = (from: Places, to: Places, pairs: Int32Array): Found => ({
  pairs,
  ...sumOf(from, to, pairs),
  crossings: crossings(from, to, pairs),
});

export function* swarmWork({ ink, width, from }: SwarmJob): Generator<SwarmNews> {
  const count = from.length / 2;
  const places = spread(ink, width, count);
  yield { type: "looking", share: 0 };
  const search = pair(from, places);
  let step = search.next();
  for (; !step.done; step = search.next()) yield { type: "looking", share: step.value };
  const pairing = step.value;
  yield {
    type: "found",
    places,
    room: ink.reduce((sum, v) => sum + (v > 127 ? 1 : 0), 0) / count,
    found: {
      shortest: foundBy(from, places, pairing.to),
      nearest: foundBy(from, places, nearest(from, places)),
      curve: foundBy(from, places, inOrder(from, places)),
    },
    proof: proven(from, places, pairing),
  };
}
