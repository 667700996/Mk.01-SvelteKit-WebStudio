/**
 * The whole job: words in, a solid out, and then its shadows, cast by the very triangles that
 * would be printed and laid over the words.
 */
import { compose, MOVES, PLINTH, polish, search, setOut, type Found, type Places } from "./arrange";
import { brace, carve, facing, type Drawing } from "./carve";
import type { Lettering } from "./letters";
import { check, skin, type Skin } from "./skin";

/** Cells of a drawing. The letters fill the width and stand on the plinth. */
export const WIDTH = 160;
export const HEIGHT = 76;

export type SolidJob =
  /** One of the starts from which letters are moved. They may run side by side. */
  | { type: "search"; words: Lettering[]; start: number }
  | {
      type: "carve";
      words: Lettering[];
      /** How far flesh goes round the bone, in cells. */
      thick: number;
      /** Where the letters stand, if that is settled, or else what the searches found. */
      letters: { places: Places[] } | { found: Found[] };
    };

export interface SolidFacts {
  /** Cells over the plinth: of the largest solid there can be, of the lightest found, of this one. */
  largest: number;
  lightest: number;
  cells: number;
  /** Fewer cells of this size cannot cast these shadows. */
  floor: number;
  /** For each word, the share of its ink that the others forbid, with the letters where they are. */
  missed: number[];
  bridges: number;
}

export type SolidNews =
  | { type: "moving"; tried: number; tries: number }
  | { type: "found"; found: Found }
  | { type: "solid"; skin: Skin; places: Places[]; facts: SolidFacts }
  | { type: "shadows"; shadows: { lit: number; spilt: number }[] };

/** What a word that stands alone looks like from the side: a post in the middle of the plinth. */
function post(deep: number): Drawing {
  const ink = new Uint8Array(WIDTH * HEIGHT).fill(1, 0, PLINTH * WIDTH);
  for (let z = PLINTH; z < HEIGHT; z++) {
    const from = z * WIDTH + (WIDTH - deep) / 2;
    ink.fill(1, from, from + deep);
  }
  return { ink, width: WIDTH, height: HEIGHT };
}

export function* designSolid(job: SolidJob): Generator<SolidNews> {
  const { words } = job;
  /** Does some of the moving, and says how far it is. */
  function* moving(work: Generator<{ tried: number }, Found>): Generator<SolidNews, Found> {
    let step = work.next();
    for (; !step.done; step = work.next())
      yield { type: "moving", tries: MOVES, tried: step.value.tried };
    return step.value;
  }
  const size: [number, number] = [WIDTH, HEIGHT];
  if (job.type === "search") {
    yield { type: "found", found: yield* moving(search(words, job.start, size)) };
    return;
  }
  const { thick, letters } = job;
  const places =
    "places" in letters
      ? letters.places
      : // Two words need no help: wherever both have ink at the same height, they agree.
        words.length < 3
        ? words.map(setOut)
        : (yield* moving(polish(words, letters.found, size))).places;
  const drawings = words.map((word, k) => compose(word, places[k], WIDTH, HEIGHT));
  const bridges = drawings.reduce((all, drawing) => all + brace(drawing), 0);
  const sides = words.length > 1 ? drawings : [...drawings, post(12)];
  const { solid, side, height, ...facts } = carve({ drawings: sides, thick, base: PLINTH });
  const surface = skin(solid, side, height);
  yield { type: "solid", skin: surface, places, facts: { ...facts, bridges } };
  yield {
    type: "shadows",
    shadows: drawings.map((drawing, k) => check(surface, facing(k, sides.length), drawing, PLINTH)),
  };
}
