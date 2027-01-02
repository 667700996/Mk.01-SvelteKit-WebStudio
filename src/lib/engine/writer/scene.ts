/**
 * The machine on a table, and how it is shown. First the paper from near, with the word in pencil.
 * As soon as there is a machine for it the parts come down on the table, and the crank begins to
 * turn. Towards the end the eye goes back to the paper, and the word stands there in ink.
 */
import { createDesk } from "../desk";
import { createGL } from "../gl";
import { createWorkshop } from "../gl/workshop";
import { listenToPull, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { createCrank, ROUND } from "./crank";
import { drawn } from "./drawing";
import { eyeAt } from "./eye";
import type { Works } from "./machine";
import { sheet } from "./parts";
import { createTable, ease } from "./table";
import {
  machinist,
  type Result,
  type Task,
  type WriterFacts,
  type WriterJob,
  type WriterNews,
} from "./work";

export interface WriterParams {
  word: string;
  /** Degrees that the crank has turned, 0 to 360. */
  crank: number;
  /** How far the saw is off that cuts the cams, in millimetres. */
  off: number;
}

export interface WriterStatus {
  /** `refused`: no machine of this size writes the word in one turn. `failed`: something went wrong. */
  phase: "blank" | "making" | "ready" | "refused" | "failed";
  word: string;
  /** The radius that is tried, and then the one of the machine, in millimetres. */
  radius: number;
  facts: WriterFacts | null;
  /** How well the word is written, and the saw that was behind it. */
  result: Result | null;
  saw: number;
  /** How often the largest cams would have to go round, if they are refused. */
  turns: number;
  took: number;
  turning: boolean;
}

export interface WriterScene {
  make(): void;
  saw(): void;
  play(): void;
  pause(): void;
  wake(): void;
  parts(): string | null;
  destroy(): void;
}

/** From this angle of the crank on, in degrees, the eye goes to the paper. */
const NEARING = 285;
/** A hand turns the crank once round on so much of the canvas. */
const PULL = 0.9;

export function createWriterScene(
  canvas: HTMLCanvasElement,
  params: WriterParams,
  events: { onStatus(status: WriterStatus): void; onStats(fps: number): void; onTurn(): void },
): WriterScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const workshop = createWorkshop(ctx);
  const table = createTable(workshop);
  let surface: Surface | null = null;
  let palette: Palette;
  let made: { works: Works; task: Task } | null = null;

  const status: WriterStatus = {
    phase: "making",
    word: "",
    radius: 0,
    facts: null,
    result: null,
    saw: 0,
    turns: 0,
    took: 0,
    turning: false,
  };
  const report = (change: Partial<WriterStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };
  const crank = createCrank(params, {
    moved() {
      events.onTurn();
      surface?.wake();
    },
    turning: (turning) => report({ turning }),
  });

  let began = 0;
  const clear = () => {
    crank.halt();
    made = null;
    table.clear();
    surface?.wake();
  };
  const hear = (news: WriterNews) => {
    if (news.type === "making") report({ radius: news.radius });
    else if (news.type === "planned") table.sketch(news.lines, news.pen);
    else if (news.type === "refused") report({ phase: "refused", turns: news.turns });
    else if (news.type === "made") {
      made = { works: news.works, task: news.task };
      report({ facts: news.facts, radius: news.works.radius });
    } else if (news.type === "turned") {
      const isNew = table.word !== status.word;
      table.put(status.word, made!.works.machine, news.cams, news.turn);
      if (isNew && surface?.reduced) crank.finish();
      else if (isNew) crank.begin();
    } else {
      const { result, saw } = news;
      const took = status.phase === "ready" ? status.took : performance.now() - began;
      report({ phase: "ready", result, saw, took });
    }
    surface?.wake();
  };
  const desk = createDesk<WriterJob, WriterNews | null>(
    () => new Worker(new URL("./writer.worker.ts", import.meta.url), { type: "module" }),
    async () => machinist,
    {
      news(news) {
        if (news) hear(news);
      },
      failed() {
        clear();
        report({ phase: "failed" });
      },
    },
  );

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    desk.stop();
    made = null;
    if (status.word && status.word !== word) {
      crank.halt();
      crank.show(0);
    }
    await typeReady(canvas, word, 300);
    if (mine !== asked) return;
    const drawing = word ? drawn(word, getComputedStyle(canvas).fontFamily) : null;
    const change = { word, facts: null, result: null };
    if (!drawing) {
      clear();
      return report({ phase: "blank", ...change });
    }
    began = performance.now();
    report({ phase: "making", ...change });
    desk.start({ type: "make", ...drawing, off: params.off });
  };

  const unlisten = listenToPull(
    canvas,
    (by) => {
      crank.halt();
      crank.show(params.crank + (ROUND * by) / PULL);
    },
    () => table.word !== undefined,
  );

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion(reduced) {
      if (!reduced) return;
      crank.settle();
      if (!crank.turning) return;
      crank.halt();
      crank.show(ROUND);
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...palette.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (table.isEmpty) return false;
      crank.pass(dt);
      const { settling, first, turning } = crank;
      const { machine, extent } = table.scene;
      const from = (params.crank - NEARING) / (ROUND - NEARING);
      const near = table.word === undefined ? 1 : Math.max(ease(from), ease(settling));
      const scene = { ground: table.ground, reach: 0.72 * (extent.high - extent.low) };
      // Only a new machine is put together.
      const pieces = table.pieces(params.crank / ROUND, first ? settling : 0, palette);
      workshop.render(canvas, eyeAt(canvas, machine, extent, near), palette, scene, pieces);
      return turning || settling > 0;
    },
  });

  return {
    make: () => void make(),
    saw() {
      // Before the machine is made there is nothing to cut, and then it is cut like this at once.
      if (!made || params.word.trim() !== status.word) return void make();
      desk.start({ type: "turn", ...made, off: params.off });
    },
    play() {
      if (table.word !== undefined) crank.play();
      surface?.wake();
    },
    pause: crank.halt,
    wake: () => surface?.wake(),
    // As they should be cut: the next saw will be off by itself.
    parts: () => made && sheet(made.works.machine, made.works.cams, status.word),
    destroy() {
      asked += 1;
      desk.destroy();
      surface?.destroy();
      unlisten();
      ctx.dispose();
    },
  };
}
