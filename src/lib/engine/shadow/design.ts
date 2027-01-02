/** The whole job: words in, a solid out, and then the shadows of the triangles to be printed. */
import {
  compose,
  MOVES,
  PLINTH,
  polish,
  search,
  setOut,
  type Found,
  type Places,
  type Size,
} from "./arrange";
import { createBlock, facing, hold, insideOf, loosePieces, solidOf } from "./block";
import { carve } from "./carve";
import { brace, type Drawing } from "./drawing";
import type { Lettering } from "./letters";
import { prop } from "./posts";
import { check, skin, type Skin } from "./skin";

/** Cells of a drawing. The letters fill the width and stand on the plinth. */
export const WIDTH = 160;
export const HEIGHT = 76;
const SIZE: Size = [WIDTH, HEIGHT];

export type SolidJob =
  /** The words as they are set, cut out of one block, and nothing else done: roughly, to be there at once. */
  | { type: "rough"; words: Lettering[] }
  /** The same on the real grid, to compare with. */
  | { type: "plain"; words: Lettering[] }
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

/** What the light says about a shadow: the shares of the word that are lit, and that are dark beside it. */
export interface Checked {
  lit: number;
  spilt: number;
}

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
  /** For each word, whether it stands between posts. */
  posts: boolean[];
}

/** What comes of it if the words are cut out of a block as they are. */
export interface Plain {
  cells: number;
  /** Pieces that hang in the air. */
  loose: number;
  shadows: Checked[];
  /** The same once those have fallen down. */
  fallen: Checked[];
}

export type SolidNews =
  | { type: "rough"; skin: Skin }
  | { type: "plain"; plain: Plain }
  | { type: "moving"; tried: number; tries: number }
  | { type: "found"; found: Found }
  | { type: "solid"; skin: Skin; places: Places[]; facts: SolidFacts }
  | { type: "shadows"; shadows: Checked[] };

/** How deep a word is that stands alone, as a share of the width. */
const DEEP = 0.075;

/** What a word that stands alone looks like from the side: a post in the middle of the plinth. */
function sideView(width: number, height: number): Drawing {
  const ink = new Uint8Array(width * height).fill(1, 0, PLINTH * width);
  const deep = 2 * Math.round((DEEP * width) / 2);
  for (let z = PLINTH; z < height; z++) {
    const from = z * width + (width - deep) / 2;
    ink.fill(1, from, from + deep);
  }
  return { ink, width, height };
}

/** What the solid is cut by: the words, and for one alone its side as well. */
const sidesOf = (drawings: Drawing[]) =>
  drawings.length > 1 ? drawings : [...drawings, sideView(drawings[0].width, drawings[0].height)];

const checked = (surface: Skin, drawings: Drawing[]) =>
  drawings.map((drawing, k) =>
    check(surface, facing(k, sidesOf(drawings).length), drawing, PLINTH),
  );

/** The words as they are set, cut out of a block of this size, and what hangs in the air in it. */
function cutOut(words: Lettering[], width: number, height: number) {
  const drawings = words.map((word) => compose(word, setOut(word), width, height));
  const sides = sidesOf(drawings);
  const block = createBlock(sides.length, width, height);
  const inside = insideOf(sides, block.side);
  const surfaceOf = (solid: Uint8Array) => skin(solid, block.side, height, inside);
  hold(sides, block);
  const held = solidOf(block);
  const loose = loosePieces(block);
  return { drawings, side: block.side, held, whole: solidOf(block), loose, surfaceOf };
}

/** Half of the cells each way: an eighth of the work, and there before anybody has had to wait. */
const ROUGH = 2;

/** A surface from that rougher grid, as large as from the real one. Both plinths have the same number of rows. */
function grown({ points, ...rest }: Skin, height: number): Skin {
  const up = (height - PLINTH) / (height / ROUGH - PLINTH);
  return {
    ...rest,
    points: points.map((v, i) => {
      if (i % 3 < 2) return v * ROUGH;
      return v > PLINTH ? PLINTH + (v - PLINTH) * up : v;
    }),
  };
}

export function roughly(words: Lettering[], [width, height]: Size): Skin {
  const { whole, surfaceOf } = cutOut(words, width / ROUGH, height / ROUGH);
  return grown(surfaceOf(whole), height);
}

export function plainly(words: Lettering[], [width, height]: Size): Plain {
  const { drawings, side, held, whole, loose, surfaceOf } = cutOut(words, width, height);
  const shadows = checked(surfaceOf(whole), drawings);
  return {
    cells: whole.subarray(PLINTH * side ** 2).reduce((all, v) => all + v, 0),
    loose,
    shadows,
    fallen: loose ? checked(surfaceOf(held), drawings) : shadows,
  };
}

export function* designSolid(job: SolidJob): Generator<SolidNews> {
  if (job.type === "rough") return yield { type: "rough", skin: roughly(job.words, SIZE) };
  if (job.type === "plain") return yield { type: "plain", plain: plainly(job.words, SIZE) };
  /** Does some of the moving, and says how far it is. */
  function* moving(work: Generator<{ tried: number }, Found>): Generator<SolidNews, Found> {
    let step = work.next();
    for (; !step.done; step = work.next())
      yield { type: "moving", tries: MOVES, tried: step.value.tried };
    return step.value;
  }
  const words = prop(job.words, SIZE);
  if (job.type === "search") {
    yield { type: "found", found: yield* moving(search(words, job.start, SIZE)) };
    return;
  }
  const { thick, letters } = job;
  const places =
    "places" in letters
      ? letters.places
      : // Two words need no more help: wherever both have ink at the same height, they agree.
        words.length < 3
        ? words.map(setOut)
        : (yield* moving(polish(words, letters.found, SIZE))).places;
  const drawings = words.map((word, k) => compose(word, places[k], WIDTH, HEIGHT));
  const bridges = drawings.reduce((all, drawing) => all + brace(drawing), 0);
  const sides = sidesOf(drawings);
  const { solid, side, height, ...facts } = carve({ drawings: sides, thick, base: PLINTH });
  const surface = skin(solid, side, height, insideOf(sides, side));
  const posts = words.map(({ letters }) => letters.some(({ post }) => post));
  yield { type: "solid", skin: surface, places, facts: { ...facts, bridges, posts } };
  yield { type: "shadows", shadows: checked(surface, drawings) };
}
