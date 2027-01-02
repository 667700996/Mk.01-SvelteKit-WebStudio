/**
 * A pane of glass above a table, in parallel light: which word it is shaped for, how high it hangs,
 * and what moves. What the light does is in light.ts, and what is seen of it in view.ts. The word
 * is there only while the glass is as high as it was made for.
 */
import { createDesk } from "../desk";
import { createGL } from "../gl";
import { paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord, typeReady } from "../word";
import type { LensJob, LensNews, LensProof } from "./design";
import { createDetail } from "./detail";
import { DISTANCE, glassDefaults, PANE, paneFile } from "./glass";
import { createHand } from "./hand";
import { createLight } from "./light";
import { lookAt } from "./look";
import { createLift, createMelt } from "./moves";
import { createView } from "./view";

export interface LensParams {
  word: string;
  /** Light between the letters, against 1 on them. */
  floor: number;
  /** Millimetres from the glass to the table. */
  distance: number;
  /** Degrees across of the light. */
  size: number;
  /** Degrees that the viewer has walked round the table. */
  turn: number;
}

export interface LensStatus {
  phase: "blank" | "shaping" | "ready" | "failed";
  word: string;
  round: number;
  rounds: number;
  /** Of the pane on show: the relief in millimetres, and what it took. */
  lens: { depth: number; thick: number; took: number; grid: string } | null;
  proof: LensProof | null;
  thread: "worker" | "main";
}

interface LensEvents {
  onStatus(status: LensStatus): void;
  onStats(fps: number): void;
}

export interface LensScene {
  shape(): void;
  raise(): void;
  stl(): ArrayBuffer | null;
  wake(): void;
  destroy(): void;
}

const { across: ACROSS, focus: FOCUS } = glassDefaults;
const HALF = [ACROSS / 2, (ACROSS / 2) * (PANE.height / PANE.width)] as const;
const CELLS = PANE.width * PANE.height;
/** The word is drawn so many times finer than the cells, and then averaged. */
const WORD_FINER = 4;

/** Millimetres by which the edge of a shadow is soft. */
const softAt = ({ distance, size }: LensParams) => distance * Math.tan((size * Math.PI) / 360);

/** Draws the glass and its light, and works the light out again only when something about it is new. */
function createPicture(canvas: HTMLCanvasElement) {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const light = createLight(ctx, PANE, glassDefaults);
  const view = createView(ctx, canvas);
  let drawn = "";
  return {
    draw(
      params: LensParams,
      palette: Palette,
      thick: number,
      { stride, rays, coarser }: ReturnType<typeof createDetail>["now"],
      heights: Float32Array | null,
    ) {
      const { distance, size, turn } = params;
      const soft = softAt(params);
      if (heights) light.take(heights);
      const now = [distance, size, stride].join();
      if (heights || now !== drawn) light.fall({ distance, soft, stride });
      drawn = now;
      const glass = { ...glassDefaults, thick };
      const staged = { half: HALF, thick, high: Math.max(distance, FOCUS), turn };
      view.draw(
        {
          light: light.table,
          slope: light.slope,
          half: HALF,
          glass,
          distance,
          soft,
          palette,
          rays,
          coarser,
        },
        (wide, tall) => lookAt(staged, [wide, tall]),
      );
    },
    /** Waits until the last pixel is there. */
    finish: () =>
      ctx.gl.readPixels(0, 0, 1, 1, ctx.gl.RGBA, ctx.gl.UNSIGNED_BYTE, new Uint8Array(4)),
    dispose: () => ctx.dispose(),
  };
}

export function createLensScene(
  canvas: HTMLCanvasElement,
  params: LensParams,
  events: LensEvents,
): LensScene {
  const picture = createPicture(canvas);
  const melt = createMelt(CELLS);
  const lift = createLift(DISTANCE.min, FOCUS);
  let palette: Palette;
  let surface: Surface | null = null;
  const wake = () => surface?.wake();
  const detail = createDetail(wake);
  /** The relief on show is not the one that the light was worked out for. */
  let fresh = true;
  let destroyed = false;

  // The glass -----------------------------------------------------------------

  const status: LensStatus = {
    phase: "shaping",
    word: params.word,
    round: 0,
    rounds: 1,
    lens: null,
    proof: null,
    thread: "worker",
  };
  const report = (change: Partial<LensStatus>) => {
    Object.assign(status, change, { thread: desk.thread });
    events.onStatus({ ...status });
  };
  const become = (relief: Float32Array) => {
    melt.into(relief, !!surface?.reduced);
    fresh = true;
    wake();
  };
  const desk = createDesk<LensJob, LensNews>(
    () => new Worker(new URL("./lens.worker.ts", import.meta.url), { type: "module" }),
    () => import("./design").then(({ designLens }) => designLens),
    {
      news(news) {
        if (news.type === "round") return report({ round: news.round, rounds: news.rounds });
        if (news.type === "proof") return report({ proof: news.proof });
        const { depth, thick, took, width, height } = news;
        const first = !status.lens;
        become(news.relief);
        report({ phase: "ready", lens: { depth, thick, took, grid: `${width}×${height}` } });
        if (first) raise();
      },
      failed: () => report({ phase: "failed" }),
    },
  );

  let asked = 0;
  const shape = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    await typeReady(canvas, word);
    if (destroyed || mine !== asked) return;
    const font = (px: number) => `700 ${px}px ${getComputedStyle(canvas).fontFamily}`;
    const { width, height } = PANE;
    const { coverage, mass } = rasteriseWord(word, width, height, font, WORD_FINER);
    if (mass === 0) {
      desk.stop();
      // Nothing asked for: a plain, flat pane.
      if (melt.goal) become(new Float32Array(CELLS));
      return report({ phase: "blank", word, lens: null, proof: null });
    }
    report({ phase: "shaping", word, round: 0, proof: null });
    desk.start({ coverage, width, height, floor: params.floor, glass: glassDefaults });
  };
  const raise = () => {
    if (!melt.goal || surface?.reduced) params.distance = FOCUS;
    else {
      params.distance = lift.begin();
      detail.renew();
    }
    wake();
  };

  // A frame -------------------------------------------------------------------

  const unlisten = createHand(canvas, params, DISTANCE, { taken: lift.stop, moved: wake });
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme: () => void (palette = paletteOf(canvas)),
    motion(reduced) {
      if (!reduced) return;
      if (lift.going) params.distance = FOCUS;
      lift.stop();
      if (melt.going) fresh = true;
      melt.finish();
    },
    stats(fps) {
      if (lift.going || melt.going) detail.paced(fps);
      events.onStats(fps);
    },
    frame({ dt, now }) {
      const began = performance.now();
      const height = lift.step(params.distance, now);
      if (height !== params.distance) params.distance = height;
      if (melt.step(dt)) fresh = true;
      const thick = status.lens?.thick ?? glassDefaults.thick;
      picture.draw(params, palette, thick, detail.now, fresh ? melt.shown : null);
      fresh = false;
      if (detail.measuring) {
        picture.finish();
        detail.measured(performance.now() - began);
      }
      const moving = lift.going || melt.going;
      detail.rest(moving);
      return moving;
    },
  });
  void shape();

  return {
    shape,
    raise,
    stl: () =>
      melt.goal && status.lens && status.phase === "ready"
        ? paneFile(melt.goal, PANE, { ...glassDefaults, thick: status.lens.thick })
        : null,
    wake,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      detail.stop();
      desk.destroy();
      surface?.destroy();
      unlisten();
      picture.dispose();
    },
  };
}
