/**
 * A word of clear gel that hangs from a rail: which word is being cast, how strong gravity is, and
 * who has a letter in hand. What it looks like is in picture.ts, and who works it out in bench.ts.
 */
import { paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { createBench, type Forces } from "./bench";
import { createBetween } from "./between";
import { createFinisher, type Saved } from "./finisher";
import { createHands } from "./hands";
import { area, hangable, type Piece } from "./letters";
import { BEHIND, GREEN } from "./light";
import { createPicture } from "./picture";
import { rigged } from "./rig";
import { SIDE, sightOf } from "./sight";
import { type Cast, DENSITY, THICK } from "./work";

export interface GelParams {
  word: string;
  /** How stiff the gel is, in kPa. */
  kPa: number;
  /** In m/s². */
  gravity: number;
  /** Cast as it reads, and not so that it hangs true. */
  plain: boolean;
  /** Between two plain polarisers, and not between two round ones. */
  straight: boolean;
}

/** A letter that could be cast, or not. */
interface Lettered {
  /** As it is written. */
  name: string;
  /** What it is made of, in kPa, or nothing if no mould was found. */
  kPa: number | null;
  /** How far its mould is from it, in millimetres. */
  moved: number;
}
export interface GelStatus {
  /** `none`: there is not one letter that could be cast. */
  phase: "blank" | "casting" | "hanging" | "none" | "failed";
  word: string;
  /** Pieces that are not cast yet, of how many. */
  left: number;
  all: number;
  /** Which letter each piece is of, and the how manieth of the word that is. */
  names: readonly string[];
  places: readonly number[];
  /** One for each letter, once all are cast. */
  letters: Lettered[];
  /** Milliseconds for all moulds. */
  took: number;
  still: boolean;
  /** One of them got caught, and how it goes on could not be worked out. */
  stuck: boolean;
  /** Letters that would fall over sideways where they hang still, if they could leave their plane. */
  leaning: readonly string[];
  /** How far the word is from what it should read, in millimetres. */
  off: number;
  /** What the rail has to carry, in newtons. */
  weight: number;
  /** How fast time runs for the gel, by ours. Nothing while it stands still. */
  pace: number | null;
}

export interface GelScene {
  cast(): void;
  drop(): void;
  /** Something else pulls at them now. */
  pull(): void;
  /** Other polarisers stand there now. */
  light(): void;
  /** Where every piece can be taken in hand, on the screen. */
  places(): (readonly [number, number])[];
  /** Somebody pulls at a piece, towards a place on the screen, or lets go of all. */
  take(piece: number, to: readonly [number, number] | null): void;
  /** The mould for one piece, worked out once more, and finer. Nothing if that fails. */
  mould(piece: number): Promise<Saved | null>;
  wake(): void;
  destroy(): void;
}

/** How much stronger the pull is for each fringe, in kPa. */
export const KPA_EACH = (1000 * GREEN) / (BEHIND * THICK);
/** The air, when somebody would rather not see things swing. */
const CALM = 20;
/** The rail is no shorter than this, and ends so far inside of the picture, in millimetres. */
const RAIL = 200;
const INSIDE = 12;
/** Off by so many millimetres, the word is as warm as it gets. */
const ASTRAY = 2;
/** Milliseconds between two reports of how they swing. */
const OFTEN = 200;

/** What became of every letter, by the pieces that it is cut into. */
function letteredOf(
  names: readonly string[],
  pieces: readonly Piece[],
  casts: readonly (Cast | null)[],
): Lettered[] {
  return [...new Set(pieces.map(({ letter }) => letter))].map((letter) => {
    const own = casts.filter((_, i) => pieces[i].letter === letter);
    const good = own.filter((cast) => cast !== null);
    return {
      name: names[letter],
      kPa: good.length < own.length ? null : Math.max(...good.map(({ kPa }) => kPa)),
      moved: Math.max(0, ...good.map(({ moved }) => moved)),
    };
  });
}

export function createGelScene(
  canvas: HTMLCanvasElement,
  params: GelParams,
  events: {
    onStatus(status: GelStatus): void;
    onStats(fps: number): void;
    onMove(): void;
  },
): GelScene {
  const picture = createPicture(canvas);
  let surface: Surface | null = null;
  let palette: Palette;
  const status: GelStatus = {
    phase: "blank",
    word: "",
    left: 0,
    all: 0,
    names: [],
    places: [],
    letters: [],
    took: 0,
    still: false,
    stuck: false,
    leaning: [],
    off: 0,
    weight: 0,
    pace: null,
  };
  const report = (change: Partial<GelStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  let pieces: readonly Piece[] = [];
  let names: readonly string[] = [];
  let wide = 0;
  let rig = rigged([]);
  let began = 0;
  const forces: Forces = { pull: 0, calm: 1, grip: null };
  const weigh = () => {
    forces.pull = 1000 * params.gravity;
    forces.calm = surface?.reduced ? CALM : 1;
  };
  const measure = () => {
    const gel = pieces
      .filter((_, piece) => bench.casts[piece])
      .reduce((sum, { outline }) => outline.reduce((own, loop) => own + area(loop), sum), 0);
    return { off: bench.shown.off, weight: gel * THICK * DENSITY * forces.pull, pace: bench.pace };
  };

  const hire = () => new Worker(new URL("./soft.worker.ts", import.meta.url), { type: "module" });
  const bench = createBench(hire, forces, {
    cast(all, left) {
      surface?.wake();
      if (left) return report({ left });
      const letters = letteredOf(names, pieces, all);
      const took = performance.now() - began;
      if (!all.some(Boolean)) return report({ phase: pieces.length ? "none" : "blank", letters });
      bench.begin(params.plain);
      report({ phase: "hanging", left, letters, took, still: false, ...measure() });
    },
    still: (stuck) => report({ still: true, stuck, ...measure() }),
    leaning: (some) => report({ leaning: some.map((piece) => status.names[piece]) }),
    failed: () => report({ phase: "failed" }),
  });
  const between = createBetween();
  const finisher = createFinisher(hire);
  const sight = () => sightOf(surface!.size, wide, rig.rail);

  /** They are to move. `anew`: what pulls at them is not what pulled at them until now. */
  const stir = (anew = false) => {
    if (status.phase !== "hanging") return;
    weigh();
    if (anew) bench.turn();
    else bench.wake();
    if (status.still) report({ still: false, stuck: false, leaning: [] });
    surface?.wake();
  };
  const hands = createHands(canvas, bench, forces, {
    able: () => status.phase === "hanging",
    placeAt: (at) => sight().placeAt(at),
    drawn: between.drawn,
    changed: () => stir(true),
    led: stir,
  });

  let asked = 0;
  const cast = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    if (word) await typeReady(canvas, word, 800);
    if (mine !== asked || !surface) return;
    began = performance.now();
    const family = getComputedStyle(canvas).fontFamily;
    ({ pieces, wide, names } = word ? hangable(word, family) : { pieces: [], wide: 0, names: [] });
    between.clear();
    forces.grip = null;
    weigh();
    rig = rigged(pieces);
    picture.set(
      pieces,
      rig,
      Math.min(0, (wide - RAIL) / 2) - SIDE + INSIDE,
      Math.max(wide, (wide + RAIL) / 2) + SIDE - INSIDE,
    );
    report({
      phase: pieces.length ? "casting" : "blank",
      word,
      left: pieces.length,
      all: pieces.length,
      names: pieces.map(({ letter }) => names[letter]),
      places: pieces.map(({ letter }) => letter + 1),
      letters: [],
      leaning: [],
      still: false,
    });
    bench.cast(pieces, params.kPa);
    surface.wake();
  };

  let told = 0;
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion: () => stir(),
    resize: () => events.onMove(),
    stats: (fps) => events.onStats(fps),
    frame({ dt, now, reduced }) {
      const passing = reduced ? bench.skip() : bench.pass(dt);
      const casting = status.phase === "casting";
      const easing = !reduced && (casting || bench.holding) ? dt : null;
      const shapes = between.shapes(passing, bench.meshes, easing);
      const astray = status.phase === "hanging" ? Math.min(1, passing.from.off / ASTRAY) : 1;
      picture.draw(shapes, sight().frame, palette, astray, params.straight);
      if (bench.moving) {
        events.onMove();
        if (now - told > OFTEN) {
          told = now;
          report(measure());
        }
      }
      return bench.moving || (casting && !reduced);
    },
  });

  return {
    cast: () => void cast(),
    drop() {
      if (status.phase !== "hanging") return;
      forces.grip = null;
      weigh();
      report({ still: false, leaning: [] });
      bench.begin(params.plain);
      surface?.wake();
    },
    pull: () => stir(true),
    light: () => surface?.wake(),
    places() {
      if (status.phase !== "hanging") return [];
      const { seenAt } = sight();
      return pieces.map((_, piece) => seenAt(hands.handle(piece)));
    },
    take(piece, to) {
      if (to) hands.pull(piece, sight().placeAt(to));
      else hands.letGo();
    },
    async mould(piece) {
      const cast = bench.casts[piece];
      if (cast) return finisher.finish(pieces[piece], cast.kPa);
      finisher.dismiss();
      return null;
    },
    wake: () => surface?.wake(),
    destroy() {
      hands.destroy();
      surface?.destroy();
      surface = null;
      bench.destroy();
      finisher.dismiss();
      picture.destroy();
    },
  };
}
