/**
 * A dish with a reaction on it, and a word that is to grow there. Workers find the few seeds that
 * it grows from. Here they are sown, and a hand may move a seed or draw.
 */
import { createGL } from "../gl";
import { mulberry32 } from "../random";
import { paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { drawn } from "../writer/drawing";
import { createClock } from "../ground/clock";
import { createDish, type GpuDish } from "./dish";
import { handsOn } from "./hands";
import { createHunt, type Found } from "./hunt";
import { gather, type Layout, layoutOf, placed } from "./layout";
import { lettersOf, type Word } from "./letters";
import { createPicture } from "./picture";
import { type Recipe, SCRIPT, TERM } from "./recipe";
import { overlap } from "./search";
import { type Seed, sow } from "./seeds";

/** The last step that is shown. By then the dish is full. */
export const END = 6000;
/** How long the word is left to stand, in seconds. */
const HOLD = 5;
/** How long the full dish stands before the word grows once more, with all that a hand did to it. */
const AGAIN = 3;
/** So many times as fast it goes on then. */
const LATER = 4;
/** How large letters are, in cells to the height of a line, and those with many fine strokes. */
const LINE = { plain: 58, fine: 92 };
/** How well the seeds are still seen once the word has grown out of its shape. */
const PALE = 0.3;
/** How far a nudge moves a seed, and how near to the rim one may come, in cells. */
const NUDGE = 4;
const RIM = 4;
/** Steps that are taken in one frame at most, and at first, where somebody waits for a later one. */
const HURRY = { most: 600, first: 60 };
/** A frame that takes longer than this was too much, in seconds, and one shorter than this not enough. */
const FRAME = { long: 0.04, short: 0.02 };

export interface ReactionParams extends Recipe {
  word: string;
  /** Steps in a second. */
  pace: number;
  /** How thick a line is that a hand draws, in cells. */
  brush: number;
  /** Whether the seeds are marked. Only then can they be taken. */
  marks: boolean;
  /** Seeds that were looked for, or seeds as a rule would lay them. */
  from: "search" | "rule";
}

/** What is known of a word. Nothing of it is known at first. */
interface Known {
  /** Letters that seeds are known for, and how many there are. */
  letters: number;
  of: number;
  seeds: number;
  /** How much of the word and of what grows is in both, by seeds as a rule lays them and by those found. */
  rule: number | null;
  found: number | null;
  /** The same for what lies on this dish when the word is to stand, as it came out of the GPU. */
  here: number | null;
  touched: boolean;
  /** How long it took to find the seeds, in milliseconds. */
  took: number;
}
export interface ReactionStatus extends Known {
  phase: "blank" | "searching" | "growing" | "failed";
  word: string;
}
const UNKNOWN: Known = {
  letters: 0,
  of: 0,
  seeds: 0,
  rule: null,
  found: null,
  here: null,
  touched: false,
  took: 0,
};

export interface ReactionScene {
  seek(): void;
  /** Sows once more, with the seeds and the rates as they are asked for now. */
  sow(): void;
  nudge(): void;
  play(on: boolean): void;
  goTo(step: number): void;
  wake(): void;
  destroy(): void;
}

export function createReactionScene(
  canvas: HTMLCanvasElement,
  params: ReactionParams,
  events: {
    onStatus(status: ReactionStatus): void;
    /** The step that is seen, and whether time goes by. */
    onTime(step: number, going: boolean): void;
    onStats(fps: number): void;
  },
): ReactionScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const picture = createPicture(ctx);
  const clock = createClock({ term: TERM, end: END, hold: HOLD, later: LATER, again: AGAIN });
  const random = mulberry32(11);
  let surface: Surface | null = null;
  let palette: Palette;
  let status: ReactionStatus = { phase: "searching", word: "", ...UNKNOWN };
  const report = (change: Partial<ReactionStatus>) =>
    events.onStatus((status = { ...status, ...change }));
  const tell = () => {
    events.onTime(clock.step, clock.going);
    surface?.wake();
  };

  // What lies on the dish ----------------------------------------------------------------

  let dish: GpuDish | null = null;
  let word: Word | null = null;
  let layout: Layout;
  let found: readonly (Found | null)[] = [];
  let wanted: Float32Array = new Float32Array();
  let seeds: Seed[] = [];

  const lay = (touched: boolean) => {
    dish!.lay(sow(layout, seeds), { feed: params.feed, kill: params.kill });
    report({ seeds: seeds.length, here: null, touched });
  };
  const begin = () => {
    if (!word || status.phase !== "growing") return;
    const from = params.from === "rule" ? "rule" : "best";
    const known = found.map((one) => one?.[from]?.seeds);
    seeds = placed(layout, word.letters, known);
    lay(false);
    clock.set(surface!.reduced ? TERM : 0);
    if (!surface!.reduced) clock.play();
    tell();
  };
  /** A seed lies elsewhere: the word as it would have become with that, at once. */
  const move = (n: number, dx: number, dy: number) => {
    if (!clock.going && clock.step === TERM && dish!.step !== TERM) return false;
    const inside = (v: number, most: number) => Math.min(most - 1 - RIM, Math.max(RIM, v));
    const { width, height } = layout;
    seeds = seeds.map(([ax, ay, bx, by], k) =>
      k === n
        ? [
            inside(ax + dx, width),
            inside(ay + dy, height),
            inside(bx + dx, width),
            inside(by + dy, height),
          ]
        : [ax, ay, bx, by],
    );
    lay(true);
    clock.stop();
    clock.set(TERM);
    tell();
    return true;
  };

  // Who finds the seeds --------------------------------------------------------------------

  let began = 0;
  const hunt = createHunt({
    news(all) {
      if (!word || !dish) return;
      found = all;
      const { letters } = word;
      const sheet = (of: (one: Found) => ArrayLike<number> | undefined) =>
        gather(
          layout,
          letters,
          all.map((one) => one && of(one)),
        );
      wanted = sheet((one) => one.wanted);
      const best = sheet((one) => one.best?.grown);
      const ready = all.every((one) => one?.rule);
      // What grew from the best seeds so far: the search is there to be watched.
      dish.lay({ food: new Float32Array(best.length).fill(1), catalyst: best }, SCRIPT);
      seeds = placed(
        layout,
        letters,
        all.map((one) => one?.best?.seeds),
      );
      const byRule = ready ? sheet((one) => one.rule?.grown) : null;
      report({
        seeds: seeds.length,
        letters: all.filter((one) => one?.best).length,
        rule: byRule && overlap(byRule, wanted),
        found: byRule && overlap(best, wanted),
      });
      surface?.wake();
    },
    done() {
      report({ phase: "growing", took: performance.now() - began });
      begin();
    },
    failed: () => report({ phase: "failed" }),
  });
  let asked = 0;
  const seek = async () => {
    const mine = ++asked;
    const text = params.word.trim();
    await typeReady(canvas, text, 300);
    if (mine !== asked || !surface) return;
    hunt.stop();
    clock.stop();
    clock.set(0);
    dish?.release();
    [dish, word, seeds, found] = [null, null, [], []];
    const drawing = text ? drawn(text, getComputedStyle(canvas).fontFamily) : null;
    if (drawing) {
      // A line of text is fifteen strokes high, and letters that are drawn twice as large have finer ones.
      const line = drawing.thick > 12 ? LINE.fine : LINE.plain;
      word = lettersOf(drawing, (15 * drawing.thick) / line);
      layout = layoutOf(word, canvas.clientWidth / canvas.clientHeight);
      dish = createDish(ctx, layout);
      began = performance.now();
      hunt.start(word.letters, SCRIPT, TERM);
    }
    const phase = drawing ? "searching" : "blank";
    report({ ...UNKNOWN, phase, word: text, of: word?.letters.length ?? 0 });
    tell();
  };

  // Hands ------------------------------------------------------------------------------------

  const letGo = handsOn(canvas, {
    dish: () => (status.phase === "growing" ? dish : null),
    seeds: () => (params.marks ? seeds : []),
    move,
    draw(from, to) {
      dish!.draw([...from, ...to], params.brush);
      clock.set(Math.max(clock.step, dish!.step));
      if (!status.touched) report({ touched: true });
      tell();
    },
  });

  // A frame ------------------------------------------------------------------------------------

  let hurry = HURRY.first;
  const empty = () => {
    const { gl } = ctx;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(...palette.uPaper, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    stats: (fps) => events.onStats(fps),
    motion(reduced) {
      if (reduced && status.phase === "growing") {
        clock.stop();
        if (clock.step < TERM) clock.set(TERM);
      }
      tell();
    },
    frame({ dt }) {
      const marks = { seeds: params.marks ? seeds : [], clear: clock.step > TERM ? PALE : 1 };
      if (!dish) empty();
      if (dish && status.phase !== "growing") picture(dish, marks, palette);
      if (!dish || status.phase !== "growing") return false;
      clock.pass(dt, params.pace);
      const there = dish.go(clock.step, hurry);
      if (dt > FRAME.long) hurry = Math.max(1, hurry >> 1);
      else if (dt < FRAME.short) hurry = Math.min(HURRY.most, 2 * hurry);
      events.onTime(clock.step, clock.going);
      // What is on the way to another step is not shown. The last picture stays.
      if (!there) return true;
      if (clock.step === TERM && status.here === null)
        report({ here: overlap(dish.read(), wanted) });
      picture(dish, marks, palette);
      return clock.going;
    },
  });

  return {
    seek: () => void seek(),
    sow: begin,
    nudge() {
      if (status.phase !== "growing" || !seeds.length) return;
      const way = 2 * Math.PI * random();
      move(Math.floor(random() * seeds.length), NUDGE * Math.cos(way), NUDGE * Math.sin(way));
    },
    play(on) {
      if (status.phase !== "growing") return;
      if (on) clock.play();
      else clock.stop();
      tell();
    },
    goTo(step) {
      if (status.phase !== "growing") return;
      clock.stop();
      clock.set(step);
      tell();
    },
    wake: () => surface?.wake(),
    destroy() {
      asked++;
      letGo();
      hunt.destroy();
      surface?.destroy();
      surface = null;
      ctx.dispose();
    },
  };
}
