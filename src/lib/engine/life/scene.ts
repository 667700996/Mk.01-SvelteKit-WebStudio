/** Life on a canvas: what is searched for, the clock, the hand on it, and a frame of it all. */
import { createGL } from "../gl";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import { AHEAD, createClock, eased } from "./clock";
import { GARDENS, TALL } from "./eden";
import { createHistory, HIGHEST } from "./history";
import { createPicture } from "./picture";
import { createSeeker, GARDEN, type Found } from "./seek";

export { AHEAD, GARDENS };

export interface LifeParams {
  word: string;
  /** Generations to go back. */
  far: number;
  /** The number of a garden to grow instead of a word: a pattern without a past. */
  eden: number | null;
  /** The generation on show: 0 is the word. */
  time: number;
  /** Degrees from the front. */
  turn: number;
}

export interface LifeStatus extends Found {
  running: boolean;
}

export interface LifeScene {
  /** Takes the word and the wish from the params again. */
  seek(): void;
  play(): void;
  pause(): void;
  wake(): void;
  destroy(): void;
}

/** Cells around the word: no generation gets out of them. */
const AROUND = AHEAD + 8;
/** Degrees it can be turned to either side. */
export const TURN = 72;
/** Cells of room in the picture, beside a word and above it. */
const BESIDE = [4, 6] as const;
/** What comes of a word spreads: so much more room it gets in the end. */
const SPREAD = 0.35;
/** Generations of the past that come out from behind the word in a second. */
const EMERGE = 5;

export function createLifeScene(
  canvas: HTMLCanvasElement,
  params: LifeParams,
  events: { onStatus(status: LifeStatus): void; onStats(fps: number): void; onTime(): void },
): LifeScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const picture = createPicture(ctx, canvas);
  const history = createHistory();
  const clock = createClock();
  let destroyed = false;
  let surface: Surface | null = null;
  let palette: Palette;
  let middle = [0, 0];
  let half = [20, 12];
  /** Generations behind the newest that have come out already. */
  let reach = 0;
  /** Set when the graphics card has not seen the newest generations yet. */
  let stale = false;

  const status: LifeStatus = {
    phase: "looking",
    word: "",
    far: 0,
    wish: params.far,
    plots: 0,
    done: 0,
    conflicts: 0,
    none: false,
    ways: null,
    first: 0,
    cells: 0,
    wrong: 0,
    took: 0,
    left: null,
    size: [0, 0],
    learned: 0,
    checked: 0,
    running: false,
  };
  const report = (change: Partial<LifeStatus> = {}) => {
    Object.assign(status, change, { running: clock.running });
    events.onStatus({ ...status });
  };
  /** Writes the clock's time where the slider reads it. Any other time there is somebody's hand. */
  const show = () => {
    params.time = clock.time;
    events.onTime();
    surface?.wake();
  };
  const halt = () => {
    const was = clock.running;
    clock.pause();
    if (was) report();
  };
  const play = () => {
    if (clock.running || (status.phase !== "ready" && status.phase !== "proven")) return;
    clock.play(status.far);
    report();
    surface?.wake();
  };

  const seeker = createSeeker(AROUND, {
    line(line, back, heights) {
      history.load(line, -back, heights);
      stale = true;
      surface?.wake();
    },
    status(change) {
      if (change.phase === "failed") halt();
      report(change);
    },
    settled(far) {
      if (far && !surface?.reduced) play();
    },
  });

  let asked = 0;
  const seek = async () => {
    const mine = ++asked;
    seeker.stop();
    halt();
    if (params.eden !== null) {
      half = [GARDEN / 2 + 1, TALL / 2 + 4];
      middle = [GARDEN / 2 + AROUND, TALL / 2 + AROUND];
      clock.set(0);
      show();
      return seeker.grow(params.eden);
    }
    const word = params.word.trim();
    if (!seeker.knows(word)) {
      await typeReady(canvas, word, 500);
      if (destroyed || mine !== asked) return;
      const size = seeker.take(word, getComputedStyle(canvas).fontFamily);
      half = size.map((cells, i) => cells / 2 + BESIDE[i]);
      middle = size.map((cells) => cells / 2 + AROUND);
      reach = 0;
      clock.set(0);
      show();
    }
    seeker.look(params.far);
  };

  /** From above or below. How far round it is seen from is in the params, for the slider. */
  let tilt = 0.2;
  let hand: { id: number; x: number; y: number } | null = null;
  const unlisten = listen(canvas, {
    pointerdown(event: PointerEvent) {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    },
    pointermove(event: PointerEvent) {
      if (hand?.id !== event.pointerId) return;
      const limit = (v: number, most: number) => Math.min(most, Math.max(-most, v));
      params.turn = limit(params.turn + (event.clientX - hand.x) / 4, TURN);
      if (event.pointerType !== "touch") tilt = limit(tilt + (event.clientY - hand.y) / 260, 1.1);
      events.onTime();
      hand = { id: hand.id, x: event.clientX, y: event.clientY };
      surface?.wake();
    },
    pointerup: () => void (hand = null),
    pointercancel: () => void (hand = null),
  });

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion(reduced) {
      if (!reduced) return;
      halt();
      clock.set(Math.round(params.time));
      show();
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      if (params.time !== clock.time) {
        // Somebody moved the slider.
        halt();
        clock.set(params.time);
      }
      const time = clock.time;
      clock.tick(dt);
      if (clock.time !== time) show();
      const depth = Math.max(0, history.last, AHEAD) - history.first;
      reach = reduced ? depth : Math.min(depth, reach + EMERGE * dt);
      const now = eased(clock.time);
      // What comes of the last one, as far as the clock has got: none of it takes a search.
      if (history.follow(Math.min(AHEAD, Math.ceil(now) + 1)) || stale) picture.load(history);
      stale = false;
      const wide = 1 + SPREAD * Math.min(1, Math.max(0, now) / AHEAD);
      picture.draw(history, {
        now,
        reach,
        middle,
        half: half.map((cells) => cells * wide),
        turn: (params.turn * Math.PI) / 180,
        tilt,
        high: params.eden === null ? 1 : HIGHEST,
        word: params.eden === null,
        palette,
      });
      return clock.running || status.phase === "looking" || reach < Math.min(depth, -history.first);
    },
  });

  return {
    seek: () => void seek(),
    play,
    pause: halt,
    wake: () => surface?.wake(),
    destroy() {
      destroyed = true;
      seeker.destroy();
      surface?.destroy();
      unlisten();
      ctx.dispose();
    },
  };
}
