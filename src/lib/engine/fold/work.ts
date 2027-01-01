/** What a worker does for the scene: finds the folds for one sheet, proves the cut, and lets it move. */
import { survey } from "./corridors";
import { type Creased, Endless, linesOf } from "./creases";
import { type Pieces, piecesOf, type Proof, prove } from "./cut";
import type { Flat } from "./flat";
import { packed } from "./molecules";
import { type Motion, motion, waysOf } from "./motion";
import { fold, type Folded, type Looking } from "./search";
import { type Shape, unbent } from "./shape";
import { strips } from "./strips";
import { levelsOf } from "./stack";

/** The folded sheet, without what only the search needs. */
export interface Sheet {
  creased: Creased;
  facetOf: Int32Array;
  /** Which facets lie as they did before, how many layers high each lies, and its place among all of them. */
  upright: boolean[];
  levels: Float32Array;
  heights: Int32Array;
  /** Which way every edge folds. */
  ways: Int8Array;
  pieces: Pieces;
  facts: Proof & {
    facets: number;
    /** Folds that go away from the eye, and towards it. */
    mountains: number;
    valleys: number;
    /** Strips of the folded sheet, in none of which paper goes through paper. */
    strips: number;
    how: Folded["how"];
  };
}
export type FoldNews =
  /** All the lines that might be folded, before it is known which. */
  | { type: "laid"; sheet: Creased }
  | ({ type: "looking" } & Looking)
  | { type: "none" }
  | { type: "folded"; sheet: Sheet }
  | { type: "moving"; share: number }
  | { type: "moved"; motion: Motion };

/** A folded sheet is one sheet if no two ways round to a corner disagree by more than this. */
const CLOSED = 1e-6;

/** Folds of each way. Whatever else crosses it, what joins two facets is one fold. */
function foldsOf({ edges }: Creased, { facetOf }: Flat, ways: ArrayLike<number>) {
  const joined = new Map<string, number>();
  edges.forEach(({ left, right }, i) => {
    if (ways[i]) joined.set([facetOf[left], facetOf[right]].sort((a, b) => a - b).join(), ways[i]);
  });
  const count = (way: number) => [...joined.values()].filter((one) => one === way).length;
  return { mountains: count(1), valleys: count(-1) };
}

/** By the skeleton, which needs the fewest folds, if it leads to anything. */
function* skeletal(shape: Shape): Generator<FoldNews, Folded | null> {
  const found = survey(linesOf(shape));
  yield { type: "laid", sheet: found.sheet };
  const search = fold(found);
  let step = search.next();
  for (; !step.done; step = search.next()) yield { type: "looking", ...step.value };
  return step.value;
}

export function* folder(drawn: Shape): Generator<FoldNews> {
  const shape = unbent(drawn);
  const single = shape.loops.length === 1;
  let folded: Folded | null = null;
  try {
    folded = yield* skeletal(shape);
  } catch (error) {
    if (!(error instanceof Endless && single)) throw error;
  }
  if (!folded && single) {
    folded = packed(shape);
    yield { type: "laid", sheet: folded.creased };
  }
  // Whichever way round one goes, the sheet has to come to lie in the same place, and its layers in order.
  if (!folded || folded.flat.gap > CLOSED) return yield { type: "none" };
  const checked = strips(folded.flat, folded.heights);
  if (checked.torn) return yield { type: "none" };
  const { creased, flat, heights, how } = folded;
  const ways = waysOf(creased, flat, heights);
  yield {
    type: "folded",
    sheet: {
      creased,
      facetOf: flat.facetOf,
      upright: flat.facets.map(({ upright }) => upright),
      levels: levelsOf(flat, heights),
      heights,
      ways,
      pieces: piecesOf(creased, flat),
      facts: {
        ...prove(creased, flat),
        facets: flat.facets.length,
        ...foldsOf(creased, flat, ways),
        strips: checked.looked,
        how,
      },
    },
  };
  // Around disks many folds meet in one point, and have to agree.
  const moves = motion(creased, flat, heights, how === "packed" ? 120 : undefined);
  let move = moves.next();
  for (; !move.done; move = moves.next()) yield { type: "moving", share: move.value };
  yield { type: "moved", motion: move.value };
}
