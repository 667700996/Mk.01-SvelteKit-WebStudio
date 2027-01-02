/**
 * A sheet of paper on a table: folded flat, cut once, and opened. Only what is inside the outline
 * is printed in colour, so the fold shows what the theorem says: it lies on one side of a line.
 */
import { readTokens, type RGB } from "../color";
import { createGL } from "../gl";
import type { Point } from "../ground/planar";
import { listenToPull, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { project, spot } from "../view";
import { typeReady } from "../word";
import { OPEN } from "./act";
import { type Creased, printed } from "./creases";
import { createFinder } from "./finder";
import { sheetsFor } from "./letters";
import { resting } from "./mesh";
import type { Motion, Stretch } from "./motion";
import { pattern } from "./pattern";
import { createPicture } from "./picture";
import { createPlayer } from "./player";
import { areaOf, tight, unbent } from "./shape";
import { type Shown, shownOf, sightOf } from "./sight";
import type { Sheet } from "./work";

export interface FoldParams {
  word: string;
  /** The corners of an outline of one's own, on a sheet of `OWN` by `OWN`, or a word. */
  own: Point[] | null;
  /** 0 flat, 1 folded, 2 cut, 3 open. */
  time: number;
  /** Degrees that the table is turned. */
  turn: number;
}
export interface FoldStatus {
  /** `tight`: edges of an outline cross, or nearly touch. `moving`: it is folded, and learns the way there. */
  phase: "blank" | "tight" | "looking" | "moving" | "ready" | "none" | "failed";
  word: string;
  /** Roots tried and dead ends met, on all sheets together. */
  roots: number;
  conflicts: number;
  facts: Sheet["facts"] | null;
  /** How much of the way is known. */
  share: number;
  /** How much the paper gives on the way, at the worst moment. */
  stretch: Stretch;
  took: number;
  running: boolean;
}
export interface FoldScene {
  make(): void;
  play(): void;
  pause(): void;
  wake(): void;
  drawing(): string | null;
  /** Where a point of the flat sheet is on the canvas, in CSS pixels, and back. */
  project(point: Point): Point | null;
  spot(place: Point): Point | null;
  destroy(): void;
}

/** The side of the sheet for an outline of one's own, and how near two edges may come. */
export const OWN = 24;
const NEAREST = 0.8;
export const TURN = 70;

/** What is known of a sheet before it is looked at. */
const NOTHING = {
  roots: 0,
  conflicts: 0,
  facts: null,
  share: 0,
  stretch: { whole: 0, most: 0 },
  took: 0,
};

/** A copy to hand over, with what falls out on its left. */
function outlineOf(corners: readonly Point[]): Point[] {
  const loop = corners.map(([x, y]): Point => [x, y]);
  return areaOf(loop) < 0 ? loop.reverse() : loop;
}

export function createFoldScene(
  canvas: HTMLCanvasElement,
  params: FoldParams,
  events: { onStatus(status: FoldStatus): void; onStats(fps: number): void; onTime(): void },
): FoldScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const picture = createPicture(ctx, canvas);
  let surface: Surface | null = null;
  let palette: Palette;
  let wrong: RGB;
  let shown: Shown | null = null;

  const status: FoldStatus = { phase: "looking", word: "", ...NOTHING, running: false };
  const report = (change: Partial<FoldStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };
  const put = (sheet: Creased, folded: Sheet | null, motion: Motion) => {
    shown = shownOf(sheet, folded, motion);
    picture.take(shown);
    surface?.wake();
  };

  const player = createPlayer(params, {
    moved() {
      events.onTime();
      surface?.wake();
    },
    running: (running) => report({ running }),
  });
  const play = () => {
    if (status.phase !== "ready") return;
    player.play(surface?.reduced);
    surface?.wake();
  };

  const finder = createFinder({
    laid: (sheet) => put(sheet, null, resting(sheet)),
    looking: (roots, conflicts) => report({ roots, conflicts }),
    folded(sheet) {
      put(sheet.creased, sheet, resting(sheet.creased));
      report({ phase: "moving", facts: sheet.facts });
    },
    moving: (share) => report({ share }),
    ready(sheet, motion, took) {
      put(sheet.creased, sheet, motion);
      report({ phase: "ready", stretch: motion.stretch, took });
      // A word shows by itself what it came to. An outline is somebody's, who may be at work on it.
      if (params.own) return;
      if (surface?.reduced) player.show(OPEN);
      else if (!params.time) play();
    },
    none: (took) => report({ phase: "none", took }),
    failed: () => report({ phase: "failed" }),
  });

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    const { own } = params;
    const word = own ? "" : params.word.trim();
    finder.stop();
    player.pause();
    if (!own) await typeReady(canvas, word, 700);
    if (mine !== asked) return;
    const shapes = own
      ? [{ loops: [outlineOf(own)], width: OWN, height: OWN }]
      : sheetsFor(word, getComputedStyle(canvas).fontFamily);
    if (!shapes.length) {
      shown = null;
      surface?.wake();
      return report({ phase: "blank", ...NOTHING, word });
    }
    const crossed = own ? tight(shapes[0], NEAREST) : [];
    if (!crossed.length) finder.look(shapes);
    // The word is on the sheet at once, whatever the search comes to.
    const plain = crossed.length ? printed(shapes[0], crossed) : printed(unbent(shapes[0]));
    put(plain, null, resting(plain));
    report({ phase: crossed.length ? "tight" : "looking", ...NOTHING, word });
  };

  const unlisten = listenToPull(canvas, (by) => {
    params.turn = Math.min(TURN, Math.max(-TURN, params.turn + 120 * by));
    events.onTime();
    surface?.wake();
  });

  surface = createSurface(canvas, {
    maxDpr: 2,
    // Fine lines side by side break up where a pixel is large.
    scale: devicePixelRatio < 1.5 ? 1.5 : 1,
    theme() {
      palette = paletteOf(canvas);
      wrong = readTokens(canvas, { wrong: "--danger" }).wrong;
    },
    motion(reduced) {
      if (!reduced || !player.running) return;
      player.pause();
      player.show(OPEN);
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      picture.clear(palette);
      if (!shown) return false;
      player.tick(dt);
      picture.draw(shown, sightOf(canvas, shown, params), palette, wrong);
      return player.running;
    },
  });

  return {
    make: () => void make(),
    play,
    pause: player.pause,
    wake: () => surface?.wake(),
    drawing: () =>
      shown?.folded ? pattern(shown.sheet, shown.folded.ways, status.word || "An outline") : null,
    project([x, y]) {
      if (!shown) return null;
      const { width, height } = shown.sheet.shape;
      const { camera } = sightOf(canvas, shown, params);
      return project(camera, canvas, [x - width / 2, y - height / 2, 0]);
    },
    spot(at) {
      if (!shown) return null;
      const { width, height } = shown.sheet.shape;
      const [x, y] = spot(sightOf(canvas, shown, params).camera, canvas, at);
      return [x + width / 2, y + height / 2];
    },
    destroy() {
      asked += 1;
      finder.stop();
      surface?.destroy();
      unlisten();
      ctx.dispose();
    },
  };
}
