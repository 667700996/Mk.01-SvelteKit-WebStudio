/**
 * Marbles that become a word. They stand in it for one moment. The page lets them fly apart
 * backwards in time, until they are a gas like any other, and then shows time as it runs: by
 * Newton's laws alone they come together. Nudge one, and the word never comes.
 */
import { readTokens, type RGB } from "../color";
import { createGL } from "../gl";
import { hashString } from "../random";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord, typeReady } from "../word";
import { createBalls } from "./balls";
import { createClock } from "./clock";
import { createFlight, type Flown } from "./flight";
import { RADIUS } from "./gas";
import { createKeeping } from "./keeping";
import { HIGH, layOut, REACH, WIDE } from "./layout";
import { marbleAt, placesIn } from "./places";
import { createStory, type GasCurve } from "./story";
import type { Frame } from "./work";

export type { GasCurve };

export interface GasParams {
  word: string;
  /** Steps after the word, or before it. */
  time: number;
}

export interface GasStatus {
  phase: "blank" | "back" | "checking" | "ready" | "failed";
  word: string;
  marbles: number;
  /** The part of the box that is ink. */
  ink: number;
  /** Marbles that did not come back to their place to the last bit, and energy that got lost. */
  wrong: number;
  drift: number;
  /** The part of the box that the marbles take now. */
  spread: number;
  /** How many marbles have been moved by one unit. */
  nudges: number;
  /** How many will miss the word for it. Null while that is worked out, or if the word has been. */
  fate: number | null;
  /** Marbles more than a radius from where they would be. */
  lost: number;
  /** Steps in which the difference that a nudge makes gets twice as large. */
  doubling: number | null;
  /** Milliseconds of work, without the time in which it is shown. */
  took: number;
  running: boolean;
}

export interface GasScene {
  make(): void;
  play(): void;
  pause(): void;
  turn(time: number): void;
  /** Back to the start, with one marble moved by one unit. */
  nudge(): void;
  undo(): void;
  destroy(): void;
}

/** Points to the radius of a marble, where the letters are drawn to be filled. */
const FINE = 2;

/** What is known of marbles that nobody has touched. */
const UNTOUCHED = { nudges: 0, fate: null, lost: 0, doubling: null };

const FIRST: GasStatus = {
  phase: "back",
  word: "",
  marbles: 0,
  ink: 0,
  wrong: 0,
  drift: 0,
  spread: 0,
  ...UNTOUCHED,
  took: 0,
  running: false,
};

/** The marbles that fill the letters, and the part of the box that the letters take. */
function filled(word: string, family: string) {
  const font = (px: number) => `700 ${px}px ${family}`;
  const { coverage, mass } = rasteriseWord(word, FINE * WIDE, FINE * HIGH, font, 2);
  const inked = (x: number, y: number) =>
    coverage[Math.floor(FINE * y) * FINE * WIDE + Math.floor(FINE * x)] > 0.5;
  return { spots: placesIn(inked), ink: mass / (FINE * FINE * WIDE * HIGH) };
}

/** Where in the box an event was, in radii of a marble, from the bottom left. */
function inBox(canvas: HTMLCanvasElement, event: MouseEvent): [x: number, y: number] {
  const seen = canvas.getBoundingClientRect();
  const { box } = layOut(seen.width, seen.height);
  return [
    ((event.clientX - seen.left - box.left) / box.width) * WIDE,
    HIGH - ((event.clientY - seen.top - box.top) / box.height) * HIGH,
  ];
}

export function createGasScene(
  canvas: HTMLCanvasElement,
  params: GasParams,
  events: {
    onStatus(status: GasStatus): void;
    onStats(fps: number): void;
    onTime(curve: GasCurve): void;
  },
): GasScene {
  const ctx = createGL(canvas, { antialias: true });
  const balls = createBalls(ctx);
  const clock = createClock();
  const story = createStory();
  const { curve } = story;
  const flight = createFlight();
  let surface: Surface | null = null;

  const status: GasStatus = { ...FIRST };
  const report = (change: Partial<GasStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  let places: Float32Array = new Float32Array(0);
  /** A time that somebody wants to see, until the marbles are there. */
  let wish: number | null = null;
  const lay = (next: Float32Array, strayed: Float32Array | null) => {
    places = next;
    balls.lay(places, strayed);
    surface?.wake();
  };
  const take = (frame: Frame) => {
    lay(frame.places, frame.strayed);
    if (frame.nudges > status.nudges) story.part();
    story.mark({ time: frame.time, spread: frame.still });
    story.stray(frame);
    curve.at = frame.time;
    // A hand that has just moved the slider is not to be overruled.
    if (wish === null || wish === frame.time) {
      wish = null;
      params.time = frame.time;
    }
    const { spread, nudges, lost, doubling } = frame;
    report({ spread, nudges, lost, doubling, ...(nudges === status.nudges ? {} : { fate: null }) });
    events.onTime(curve);
  };

  const show = (news: Flown) => {
    lay(news.places, null);
    story.mark(news);
    params.time = curve.at = news.time;
    report({ spread: news.spread });
    events.onTime(curve);
  };
  /** Shows where the marbles were at the time of the clock, as far as that is known. */
  const fly = (dt: number) => {
    clock.tick(dt, curve.at);
    const over = flight.pass(clock.time);
    // Where time runs fast some are never on show, but the curve has them all.
    over.forEach(story.mark);
    const last = over.at(-1);
    if (last) show(last);
    if (curve.at === -REACH) land();
  };
  /** The marbles are a gas. What is left is to see whether they come back. */
  const land = () => {
    flight.land();
    if (checked) ready();
    else report({ phase: "checking" });
  };

  /** What came of the test, until the way back has been shown. */
  let checked: Partial<GasStatus> | null = null;
  /** Time is to run once the marbles are where it begins. */
  let resume = false;
  const ready = () => {
    report({ phase: "ready", ...checked });
    checked = null;
    flight.clear();
    events.onTime(curve);
    // Whoever wants no motion has the word before them all the while.
    resume = !surface?.reduced;
    if (!keeping.busy) settle();
  };
  const settle = () => {
    if (status.phase !== "ready") return;
    if (resume && surface?.reduced) go((params.time = 0));
    else if (resume) play();
    // A nudge came while the marbles were on their way.
    else if (wish !== null && wish !== curve.at) go(wish);
    resume = false;
    surface?.wake();
  };
  const keeping = createKeeping({
    frame: take,
    back(moment) {
      flight.add(moment);
      // Whoever wants no motion keeps the word.
      if (flight.flying) surface?.wake();
      else if (moment.time) story.mark(moment);
      else show(moment);
    },
    course(news) {
      if (news.nudged) story.stray(news);
      else story.mark(news);
      // Without motion the line does not grow either: it is there once it is done.
      if (status.phase === "ready" && !surface?.reduced) events.onTime(curve);
    },
    fate: (fate) => report({ fate }),
    checked(found) {
      checked = found;
      // Out of sight there is no frame, and nothing to wait for.
      const { unseen, flying, moments } = flight;
      if (unseen) show(moments[moments.length - 1]);
      if (unseen || !flying) land();
    },
    free() {
      events.onTime(curve);
      settle();
    },
    failed() {
      flight.land();
      halt();
      report({ phase: "failed" });
    },
  });
  const go = (time: number) => {
    wish = time;
    keeping.ask({ type: "to", time });
  };

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    halt();
    keeping.stop();
    flight.clear();
    wish = checked = null;
    resume = false;
    const word = params.word.trim();
    await typeReady(canvas, word, 700);
    if (mine !== asked) return;
    const { spots, ink } = filled(word, getComputedStyle(canvas).fontFamily);
    const marbles = spots.length / 2;
    story.clear();
    params.time = 0;
    lay(
      Float32Array.from(spots, (at) => at / RADIUS),
      null,
    );
    const spread = marbles ? status.spread : 0;
    report({ phase: marbles ? "back" : "blank", word, marbles, ink, spread, ...UNTOUCHED });
    events.onTime(curve);
    if (!marbles) return;
    if (!surface?.reduced) {
      flight.start();
      clock.from(0, true);
    }
    keeping.make(spots, hashString(word));
  };

  let running = false;
  const halt = () => {
    if (!running) return;
    running = false;
    report({ running });
  };
  const play = () => {
    if (running || status.phase !== "ready") return;
    running = true;
    wish = null;
    clock.from(curve.at);
    report({ running });
    surface?.wake();
  };

  const unlisten = listen(canvas, {
    click(event) {
      if (status.phase !== "ready") return;
      const marble = marbleAt(places, ...inBox(canvas, event));
      if (marble >= 0) keeping.ask({ type: "nudge", marble });
    },
  });

  let palette: Palette & { uLine: RGB };
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = { ...paletteOf(canvas), ...readTokens(canvas, { uLine: "--line-control" }) };
    },
    motion(reduced) {
      if (!reduced) return;
      halt();
      // The way back need not be seen, and the word can stand.
      if (!flight.flying) return;
      const { moments } = flight;
      moments.forEach(story.mark);
      if (moments.length) show(moments[0]);
      land();
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      if (flight.flying) fly(dt);
      if (running) {
        clock.tick(dt, curve.at);
        const time = Math.round(clock.time);
        if (!keeping.busy && time !== curve.at) keeping.ask({ type: "to", time });
      }
      const [width, height] = [canvas.clientWidth, canvas.clientHeight];
      balls.draw(palette, layOut(width, height).box, width, height);
      return running || flight.flying;
    },
  });

  return {
    make: () => void make(),
    play,
    pause: halt,
    turn(time) {
      if (status.phase !== "ready") return;
      halt();
      resume = false;
      params.time = time;
      // Not left to the next frame: there is none while the box is out of sight.
      go(time);
      surface?.wake();
    },
    nudge() {
      if (status.phase !== "ready") return;
      halt();
      wish = null;
      keeping.ask({ type: "again", time: -REACH });
      resume = true;
    },
    undo() {
      if (status.phase !== "ready") return;
      story.join();
      keeping.ask({ type: "undo" });
    },
    destroy() {
      asked += 1;
      keeping.destroy();
      surface?.destroy();
      unlisten();
      ctx.dispose();
    },
  };
}
