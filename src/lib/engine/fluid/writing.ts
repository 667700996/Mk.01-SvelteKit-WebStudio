/**
 * Ink that writes a word. The flow of each step that the solver (inverse.ts) finds is replayed over
 * ink several times finer (ink.ts), so the picture shows filaments the solver never saw.
 *
 *   planning  the fluid rehearses: every sweep shows the newest attempt, as coarse as the solver sees it
 *   playing   the take, from the first frame through the word and out the other side
 *   smearing  the visitor's hand in the fluid
 */
import { readTokens, rotateHue } from "../color";
import { createGL, type Target } from "../gl";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord, typeReady, type WordShape } from "../word";
import { createHand } from "./hand";
import { createInk, type Inks } from "./ink";
import type { GradientCheck, InverseSolver } from "./inverse";
import { createPlanner, type Plan } from "./planner";
import { createReading } from "./reading";
import { barRadius, inverseDefaults } from "./spectral";
import { COAST, createRehearsal, createTake } from "./take";

export interface WritingParams {
  word: string;
  /** Solver steps shown per second. */
  pace: number;
  /** Colour the paper by the direction and strength of the solver's forces. */
  showForces: boolean;
}

type WritingPhase = "planning" | "playing" | "smearing" | "blank";

export interface WritingStatus {
  phase: WritingPhase;
  /** The word being written: the scene's, which a text field may run ahead of. */
  word: string;
  /** Whether the word can be read in the ink, as far as its correlation tells. Not known before the take was there. */
  written: boolean | null;
  /** Time is running, rather than held where someone left it. */
  running: boolean;
  /** Attempts so far, how many it takes before the ink moves, and how many there are to be. */
  attempt: number;
  ready: number;
  attempts: number;
  /** Pearson correlation with the word: of the latest plan while planning, then of
   * the last frame of the take on screen, from the moment it gets there. */
  correlation: number | null;
  /** Ink in that frame over the ink the word needs. */
  ink: number | null;
  /** Position in the take: the word is whole at `steps`. */
  step: number;
  steps: number;
  /** Where the take ends, some steps after the word. */
  length: number;
  /** The solver's grid, and the numbers it has to choose. */
  grid: string;
  unknowns: number;
}

export interface WritingScene {
  params: WritingParams;
  write(word: string): void;
  seek(step: number): void;
  pause(): void;
  play(): void;
  restart(): void;
  check(): Promise<GradientCheck>;
  wake(): void;
  destroy(): void;
}

/** Attempts before the take begins. The solver keeps improving the plan while it plays. */
const READY = 60;
/** How much of the pointer's own movement a drag gives the fluid. */
const PUSH = 0.4;
/** Seconds the ink settles for after a smear. */
const SETTLING = 0.5;
/** The share of the graphics chip that the solver gets while a take is playing. */
const ASIDE = 0.6;
/** Every so many attempts they are compared with the word. */
const LOOK = 4;
/** The ink is at most so many pixels wide, and a bar no longer than this share of the grid. */
const WIDEST = 1280;
const BAR = 0.42;
/** How heavy the letters are that the ink turns into. */
const WEIGHT = 660;
/** Degrees on the wheel of hues from ink that moves down to ink that moves up. */
const APART = 74;

const fontOf = (canvas: HTMLCanvasElement) => (px: number) =>
  `${WEIGHT} ${px}px ${getComputedStyle(canvas).fontFamily}`;
/** A bar with as much ink as the word, by half its length and its radius, on a grid so large. */
function barFor({ half, mass }: WordShape, width: number, height: number) {
  const long = Math.min(half, width * BAR);
  return [long, barRadius(width, height, long, mass)] as const;
}
const still = (flow: Target) => ({ flow, share: 0, glow: 0, force: null, rehearsed: false });

export function createWritingScene(
  canvas: HTMLCanvasElement,
  params: WritingParams,
  events: {
    onStats?: (fps: number) => void;
    onStatus?: (status: WritingStatus) => void;
    /** The scene stopped after it had started; the reason, for the visitor. */
    onError?: (reason: string) => void;
  } = {},
): WritingScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const ink = createInk(ctx);

  let word = params.word;
  let shape: WordShape | null = null;
  let surface: Surface | null = null;
  let colours: Inks;

  let phase: WritingPhase = "planning";
  let take = createTake(inverseDefaults.steps);
  let rehearsal = createRehearsal(inverseDefaults.steps);
  let running = true;
  let taken = 0; // attempts the current take was made from
  let settling = 0;

  const report = () => {
    const { solver, params: plan = inverseDefaults } = planner.plan ?? {};
    events.onStatus?.({
      phase,
      word,
      running,
      written: phase === "playing" ? reading.written : null,
      attempt: solver?.attempts ?? 0,
      ready: READY,
      attempts: plan.attempts,
      correlation: reading.fit && reading.fit.correlation,
      ink: reading.fit && reading.fit.ink,
      step: take.at,
      steps: plan.steps,
      length: plan.steps + COAST,
      grid: solver ? `${solver.width}×${solver.height}` : "",
      unknowns: solver?.unknowns ?? 0,
    });
  };
  const reading = createReading(report);
  /** A drag, a new word or a new size makes the answer one to a question nobody asks. */
  const measure = (solver: InverseSolver, seen?: Target) => {
    const [mark, began] = [word, phase];
    const wanted = () => solver === planner.plan?.solver && word === mark && began === phase;
    reading.measure(solver, wanted, seen);
  };

  /** The first frame, at rest, from the ink on screen; and the word to turn it into. */
  const pose = () => {
    if (!planner.plan || !shape) return;
    const { solver } = planner.plan;
    ink.keep(solver.start);
    solver.pose(shape.coverage);
    phase = shape.mass > 0 ? "planning" : "blank";
    take.set(0);
    rehearsal.restart();
    taken = 0;
    reading.clear();
    running = !surface?.reduced;
    report();
  };
  const layBar = () => {
    if (!planner.plan) return;
    void typeReady(canvas, word, WEIGHT, Infinity).then((late) => {
      if (late) layBar();
    });
    const { width, height } = planner.plan.solver;
    shape = rasteriseWord(word, width, height, fontOf(canvas));
    ink.bar([width, height], barFor(shape, width, height));
    pose();
    surface?.wake();
  };
  const planner = createPlanner(ctx, {
    built({ params: { steps } }) {
      take = createTake(steps);
      rehearsal = createRehearsal(steps);
      layBar();
    },
    failed: (reason) => events.onError?.(reason),
  });

  const begin = ({ solver }: Plan) => {
    solver.take();
    taken = solver.attempts;
    reading.anew();
    phase = "playing";
    ink.rewind(solver.start);
    take.set(0);
    if (running) take.play();
    report();
  };

  const rehearse = (plan: Plan, dt: number) => {
    const { solver } = plan;
    const { attempts } = solver;
    const close = reading.close && reading.fit!.attempt >= READY;
    const done = attempts >= plan.params.attempts || (attempts >= READY && close);
    if (done && !planner.checking) {
      begin(plan);
      // Under reduced motion the word is simply there. Play still plays it.
      if (!running) take.set(plan.params.steps);
      return play(plan, dt);
    }
    const finished = planner.work(1, dt);
    if (finished && (solver.attempts % LOOK === 0 || solver.attempts >= READY)) measure(solver);
    if (!attempts || surface!.reduced) {
      ink.show(still(solver.start), colours);
      return true;
    }
    // As the solver sees it, which is coarse.
    const { step, share } = rehearsal.pass(dt);
    const flow = solver.tried(step);
    ink.sketch(flow);
    ink.show({ flow, share, glow: 1, force: null, rehearsed: true }, colours);
    return true;
  };

  const play = (plan: Plan, dt: number) => {
    const { solver, seen } = plan;
    const { steps, attempts } = plan.params;
    if (running) {
      if (solver.attempts < attempts) planner.work(ASIDE, dt);
      take.pass(dt, params.pace);
      // Someone who asked for less motion, and then for this take, gets this take.
      if (surface!.reduced && take.at === steps) running = false;
      if (take.at >= take.length) begin(plan);
    }
    if (reading.due && take.at >= steps) {
      // Not what the solver thinks of it, which is coarse and smooths every thread away.
      ink.goTo(steps - 1, solver.start, solver.flow);
      ink.seen(solver.flow(steps - 1), seen);
      measure(solver, seen);
    }
    const { step, share, glow, force } = take.now(running);
    ink.goTo(step, solver.start, solver.flow);
    const push = params.showForces && force !== null ? solver.push(force) : null;
    ink.show({ flow: solver.flow(step), share, glow, force: push, rehearsed: false }, colours);
    report();
    return running;
  };

  const smear = ({ solver }: Plan, dt: number) => {
    const { width, height } = solver;
    const { x, y, dx, dy } = hand.take();
    const flow = solver.stir(x * width, y * height, dx * width * PUSH, dy * height * PUSH);
    ink.carry(flow, 1);
    ink.show({ ...still(flow), glow: 1 }, colours);
    settling = hand.down ? SETTLING : settling - dt;
    if (settling <= 0) pose();
    return true;
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    resize({ width, height, dpr }) {
      if (!width || !height) return;
      const across = Math.min(WIDEST, Math.round(width * dpr));
      const up = Math.round((across * height) / width);
      if (ink.fits(across, up)) return;
      planner.shape(width / Math.max(1, height), () => ink.resize(across, up));
    },
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      colours = { bg: t.bg, ink: t.fg, cool: t.accent, warm: rotateHue(t.accent, APART) };
    },
    stats: (fps) => events.onStats?.(fps),
    motion(reduced) {
      if (phase === "playing") return;
      running = !reduced;
      report();
    },
    frame({ dt }) {
      const { plan } = planner;
      if (!plan) return false;
      if (phase === "smearing") return smear(plan, dt);
      if (phase === "planning") return rehearse(plan, dt);
      if (phase === "playing") return play(plan, dt);
      ink.show(still(plan.solver.start), colours);
      return false;
    },
  });

  const hand = createHand(canvas, {
    able: () => !planner.checking && phase !== "blank",
    drag() {
      if (planner.plan && phase !== "smearing") {
        const { solver } = planner.plan;
        // Whatever is on screen is the ink that is pushed.
        ink.freeze(phase === "planning" ? 0 : take.at, solver.flow, solver.start);
        phase = "smearing";
        report();
      }
      surface?.wake();
    },
  });

  return {
    params,
    write(next) {
      word = next;
      layBar();
    },
    seek(step) {
      if (phase !== "playing") return;
      running = false;
      take.stop();
      take.set(step);
      surface?.wake();
    },
    pause() {
      running = false;
      take.stop();
      report();
    },
    play() {
      running = true;
      const { plan } = planner;
      if (plan && phase === "playing") {
        const isOver = take.at >= plan.params.steps;
        if (isOver || taken < plan.solver.attempts) begin(plan);
        else take.play();
      }
      report();
      surface?.wake();
    },
    restart: layBar,
    check: () => planner.check().finally(() => surface?.wake()),
    wake: () => surface?.wake(),
    destroy() {
      planner.destroy();
      hand.destroy();
      surface?.destroy();
      ctx.dispose();
    },
  };
}
