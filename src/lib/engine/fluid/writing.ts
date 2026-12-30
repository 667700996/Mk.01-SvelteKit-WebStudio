/**
 * Ink that writes a word.
 *
 * The solver (inverse.ts) looks for forces on a coarse grid; this scene plays
 * what it finds. The flow of each step is replayed over ink several times
 * finer, so the picture shows filaments the solver never saw, and nothing in it
 * is morphed or keyframed: the bar is drawn, and after it every frame is the last
 * one, carried along the flow. Drag through the ink and the solver starts again from the mess.
 *
 *   planning  the ink waits; behind it, faint, where each attempt would take it
 *   playing   the take, from the first frame through the word and out the other side
 *   smearing  the visitor's hand in the fluid
 */
import { readTokens, rotateHue, type RGB } from "../color";
import {
  createGL,
  createPass,
  createSwap,
  createTarget,
  formats,
  type Swap,
  type Target,
} from "../gl";
import { createSurface, type Surface } from "../surface";
import {
  createInversePrograms,
  createInverseSolver,
  type Fit,
  type GradientCheck,
  type InverseSolver,
} from "./inverse";
import { barRadius, inverseDefaults, type InverseParams } from "./spectral";
import { rasteriseWord, type WordShape } from "../word";

const HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 outColor;
`;

/** The coarse flow, read between its cells, in units of the picture. */
const FLOW = /* glsl */ `
uniform sampler2D uFlow;
uniform float uShare; // of a step
vec2 between(sampler2D field, vec2 uv) {
  vec2 size = vec2(textureSize(field, 0));
  vec2 p = clamp(uv * size - 0.5, vec2(0.0), size - 1.0);
  ivec2 a = min(ivec2(p), ivec2(size) - 2);
  vec2 f = p - vec2(a);
  return mix(mix(texelFetch(field, a, 0).rg, texelFetch(field, a + ivec2(1, 0), 0).rg, f.x),
             mix(texelFetch(field, a + ivec2(0, 1), 0).rg, texelFetch(field, a + 1, 0).rg, f.x), f.y);
}
vec2 flowAt(vec2 uv) { return between(uFlow, uv) / vec2(textureSize(uFlow, 0)); }
`;

const BAR = `${HEADER}
uniform vec2 uGrid;
uniform vec2 uBar; // half length and radius, in cells
void main() {
  vec2 d = (vUv - 0.5) * uGrid;
  float edge = length(vec2(max(abs(d.x) - max(uBar.x - uBar.y, 0.0), 0.0), d.y)) - uBar.y;
  float soft = fwidth(d.y);
  outColor = vec4(uBar.y > 0.01 ? clamp(0.5 - edge / soft, 0.0, 1.0) : 0.0, 0.0, 0.0, 1.0);
}`;

const CARRY = `${HEADER}${FLOW}
uniform sampler2D uInk;
void main() { outColor = vec4(texture(uInk, vUv - uShare * flowAt(vUv)).r, 0.0, 0.0, 1.0); }`;

/** Fine ink to coarse: the average of every texel in the cell, at rest. */
const SETTLE = `${HEADER}
uniform sampler2D uInk;
void main() {
  ivec2 cell = ivec2(gl_FragCoord.xy);
  vec2 ratio = vec2(textureSize(uInk, 0)) * vec2(dFdx(vUv.x), dFdy(vUv.y));
  ivec2 from = ivec2(vec2(cell) * ratio), to = max(ivec2(vec2(cell + 1) * ratio), from + 1);
  float sum = 0.0;
  for (int y = from.y; y < to.y; y++)
    for (int x = from.x; x < to.x; x++) sum += texelFetch(uInk, ivec2(x, y), 0).r;
  outColor = vec4(0.0, 0.0, sum / float((to.x - from.x) * (to.y - from.y)), 1.0);
}`;

/** Coarse ink to fine, by cubic B-splines: an attempt is a sketch, and looks like one. */
const SKETCH = `${HEADER}
uniform sampler2D uDraft;
vec4 cubic(float f) {
  float g = 1.0 - f;
  return vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0;
}
void main() {
  ivec2 size = textureSize(uDraft, 0);
  vec2 p = vUv * vec2(size) - 0.5;
  ivec2 base = ivec2(floor(p));
  vec4 wx = cubic(fract(p.x)), wy = cubic(fract(p.y));
  float sum = 0.0;
  for (int y = 0; y < 4; y++)
    for (int x = 0; x < 4; x++)
      sum += wx[x] * wy[y] * texelFetch(uDraft, clamp(base + ivec2(x, y) - 1, ivec2(0), size - 1), 0).b;
  outColor = vec4(sum, 0.0, 0.0, 1.0);
}`;

const DISPLAY = `${HEADER}${FLOW}
uniform sampler2D uInk;
uniform sampler2D uForce;
uniform sampler2D uPlan;
uniform float uGhost;  // how much of the plan shows through
uniform vec3 uBg, uInkColor, uCool, uWarm;
uniform float uGlow;   // how much of the colour is speed
uniform float uForces; // how much of the force field to show
void main() {
  vec2 flow = flowAt(vUv);
  vec2 from = vUv - uShare * flow;
  vec2 texel = 1.0 / vec2(textureSize(uInk, 0));
  float ink = clamp(texture(uInk, from).r, 0.0, 1.0);
  vec2 slope = vec2(texture(uInk, from + vec2(texel.x, 0.0)).r - texture(uInk, from - vec2(texel.x, 0.0)).r,
                    texture(uInk, from + vec2(0.0, texel.y)).r - texture(uInk, from - vec2(0.0, texel.y)).r);
  vec2 cells = flow * vec2(textureSize(uFlow, 0));
  float speed = smoothstep(0.1, 4.0, length(cells)) * uGlow;
  vec3 swift = mix(uCool, uWarm, 0.5 + 0.5 * clamp(cells.y / (length(cells) + 0.4), -1.0, 1.0));
  vec3 color = mix(uInkColor, swift, speed);
  float light = clamp(dot(normalize(vec3(-slope * 1.5, 1.0)), normalize(vec3(-0.4, 0.5, 1.0))), 0.0, 1.0);
  vec3 paper = uBg;
  if (uForces > 0.0) {
    vec2 push = between(uForce, vUv);
    vec3 wheel = 0.5 + 0.5 * cos(atan(push.y, push.x) + vec3(0.0, 2.0944, 4.1888));
    paper = mix(paper, wheel, uForces * clamp(length(push) * 1.6, 0.0, 0.8));
  }
  paper = mix(paper, uInkColor, uGhost * clamp(texture(uPlan, vUv).r, 0.0, 1.0));
  outColor = vec4(mix(paper, color * mix(0.86, 1.06, light), smoothstep(0.0, 0.85, ink)), 1.0);
}`;

export interface WritingParams {
  word: string;
  /** Solver steps shown per second. */
  pace: number;
  /** Colour the paper by the direction and strength of the solver's forces. */
  showForces: boolean;
}

export type WritingPhase = "planning" | "playing" | "smearing" | "blank";

export interface WritingStatus {
  phase: WritingPhase;
  /** The word being written: the scene's, which a text field may run ahead of. */
  word: string;
  /** Time is running, rather than held where someone left it. */
  running: boolean;
  /** Attempts so far, how many it takes before the ink moves, and how many there are to be. */
  attempt: number;
  ready: number;
  attempts: number;
  /**
   * Pearson correlation with the word: of the latest plan while planning, then of
   * the last frame of the take on screen, from the moment it gets there.
   */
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
  /** Shows the take at a step, and holds it there. */
  seek(step: number): void;
  pause(): void;
  play(): void;
  /** Lays a new bar of ink, and plans again. */
  restart(): void;
  check(): Promise<GradientCheck>;
  wake(): void;
  destroy(): void;
}

/** Attempts before the ink moves. The solver keeps improving the plan while it plays. */
const READY = 60;
/** A plan this far from the word waits for the attempts that are left. */
const CLOSE = 0.85;
/** Steps the fluid runs on after the word, with no force left on it. */
const COAST = 14;
/** Seconds the word stands still. */
const HOLD = 2.4;
/** How much of the pointer's own movement a drag gives the fluid. */
const PUSH = 0.4;
/** Seconds the ink settles for after a smear. */
const SETTLING = 0.5;

/** Finest first. Slow GPUs, and software ones, step down until an attempt is affordable. */
const LEVELS: { cells: number; steps: number }[] = [
  { cells: 10240, steps: inverseDefaults.steps },
  { cells: 5760, steps: 30 },
  { cells: 2880, steps: 24 },
  { cells: 1440, steps: 16 }, // software rasterisers
];
/** Milliseconds of GPU time one attempt may take before the level steps down. */
const AFFORDABLE = 160;
/** A batch that comes back within this many milliseconds can grow quickly. */
const SLICE = 11;
/** Pixels a finger has to move sideways before it takes the ink, so that a swipe still scrolls. */
const TOUCH_SLACK = 12;
/** How much of a plan shows behind the ink that waits. */
const GHOST = 0.2;
/** Milliseconds a new size has to last before the solver is built again for it. */
const SETTLED = 250;

const even = (n: number) => 2 * Math.max(8, Math.round(n / 2));

export function createWritingScene(
  canvas: HTMLCanvasElement,
  params: WritingParams,
  {
    onStats,
    onStatus,
    onError,
  }: {
    onStats?: (fps: number) => void;
    onStatus?: (status: WritingStatus) => void;
    /** The scene stopped after it had started; the reason, for the visitor. */
    onError?: (reason: string) => void;
  } = {},
): WritingScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const inkFormat = formats(gl).r16f;
  const passes = {
    bar: createPass(ctx, BAR),
    carry: createPass(ctx, CARRY),
    settle: createPass(ctx, SETTLE),
    sketch: createPass(ctx, SKETCH),
    display: createPass(ctx, DISPLAY),
  };

  const programs = createInversePrograms(ctx);

  let word = params.word;
  let level = 0;
  let solver: InverseSolver | null = null;
  let plan: InverseParams = inverseDefaults;
  let shape: WordShape | null = null;
  let size = { width: 0, height: 0 };

  /** The ink on screen, and the ink the take begins with. */
  let ink: Swap | null = null;
  let origin: Target | null = null;
  /** The latest plan, enlarged. */
  let sketch: Target | null = null;
  /** The step `ink` stands at. The display carries it the last fraction of the way. */
  let inkAt = 0;

  let surface: Surface | null = null;
  let resizing = 0;

  let phase: WritingPhase = "planning";
  let clock = 0;
  let held = 0;
  let running = true;
  let taken = 0; // attempts the current take was made from
  let measured = false; // the take on screen has been compared with the word
  let sketched = false;
  let fit: Fit | null = null;
  let ghost = 0;
  let settling = 0;
  let busy = false; // the gradient check has the solver
  let alive = true;

  // The solver shares the GPU with the page: it gets as many steps a frame as fit.
  let units = 4;
  let pending = false;
  let cost = Infinity; // milliseconds a solver step takes, at best
  let batches = 0;
  let cadence = 1 / 60; // seconds between frames when nothing is late
  let quickest = Infinity;
  let sampled = 0;

  const hand = { x: 0, y: 0, dx: 0, dy: 0, down: false };
  let palette = {
    bg: [1, 1, 1] as RGB,
    ink: [0, 0, 0] as RGB,
    cool: [0, 0, 1] as RGB,
    warm: [1, 0, 0] as RGB,
  };

  const font = (px: number) => `660 ${px}px ${getComputedStyle(canvas).fontFamily}`;
  const length = () => plan.steps + COAST;

  const report = () =>
    onStatus?.({
      phase,
      word,
      running,
      attempt: solver?.attempts ?? 0,
      ready: READY,
      attempts: plan.attempts,
      correlation: fit && fit.correlation,
      ink: fit && fit.ink,
      step: Math.min(clock, length()),
      steps: plan.steps,
      length: length(),
      grid: solver ? `${solver.width}×${solver.height}` : "",
      unknowns: solver?.unknowns ?? 0,
    });
  const measure = (of?: Target) => {
    const mine = solver;
    const mark = word;
    const began = phase;
    mine?.fit(of).then((result) => {
      // A drag, a new word or a new size makes the answer one to a question nobody asks.
      if (!alive || mine !== solver || word !== mark || began !== phase) return;
      fit = result;
      report();
    });
  };

  // Setting the scene --------------------------------------------------------

  /** The first frame, at rest, from the ink on screen; and the word to turn it into. */
  const pose = () => {
    if (!solver || !ink || !origin || !shape) return;
    passes.carry.run(origin, { uInk: ink.read, uFlow: solver.start, uShare: 0 });
    passes.settle.run(solver.start, { uInk: ink.read });
    solver.pose(shape.coverage);
    phase = shape.mass > 0 ? "planning" : "blank";
    clock = held = taken = inkAt = 0;
    fit = null;
    sketched = false;
    running = !surface?.reduced;
    report();
  };

  /** A bar of ink with as much in it as the word needs. */
  const layBar = () => {
    if (!solver || !ink) return;
    shape = rasteriseWord(word, solver.width, solver.height, font);
    const half = Math.min(shape.half, solver.width * 0.42);
    const radius = barRadius(solver.width, solver.height, half, shape.mass);
    passes.bar.run(ink.read, { uGrid: [solver.width, solver.height], uBar: [half, radius] });
    pose();
  };

  const build = () => {
    const aspect = size.width / Math.max(1, size.height);
    const { cells, steps } = LEVELS[level];
    solver?.release();
    // Fewer steps have to push harder to get as far.
    plan = {
      ...inverseDefaults,
      steps,
      rate: (inverseDefaults.rate * inverseDefaults.steps) / steps,
    };
    solver = createInverseSolver(
      ctx,
      even(Math.sqrt(cells * aspect)),
      even(Math.sqrt(cells / aspect)),
      plan,
      programs,
    );
    units = 4;
    cost = Infinity;
    batches = 0;
    layBar();
  };

  // Solving ------------------------------------------------------------------

  /** The display's own rhythm: the quickest of the last thirty frames, whatever its rate. */
  const keepTime = (dt: number) => {
    quickest = Math.min(quickest, dt);
    if (++sampled % 30) return;
    cadence = Math.min(quickest, 0.036);
    quickest = Infinity;
  };

  /**
   * One batch is in flight at a time. How long it takes to come back says little,
   * since it may wait behind other programs' work; whether the page still keeps
   * its cadence says enough. So the batch grows until a frame is late.
   */
  const work = (share: number, dt: number) => {
    const whole = 2 * plan.steps + 2; // units in an attempt
    // Where every frame is late, small batches would only stretch the wait.
    const least = whole / (level === LEVELS.length - 1 ? 3 : 12);
    if (dt > cadence * 1.3) units = Math.max(least, units * 0.7);
    if (pending || busy || !solver || phase === "blank") return;
    const mine = solver;
    const batch = Math.max(1, Math.round(units * share));
    const began = performance.now();
    const finished = mine.work(batch);
    pending = true;
    mine.settled().then(() => {
      pending = false;
      if (!alive || mine !== solver) return;
      const took = performance.now() - began;
      if (took < SLICE) units = Math.min(80, units * 1.25);
      else units = Math.min(80, units + 0.5);
      // The first batches compile shaders, so the best one so far is the one to judge by.
      cost = Math.min(cost, took / batch);
      batches += 1;
      const price = cost * whole;
      if (level === LEVELS.length - 1 || mine.attempts > 1 || batches < 5) return;
      if (price > AFFORDABLE * 4 || (mine.attempts === 1 && price > AFFORDABLE)) {
        level = price > AFFORDABLE * 4 ? LEVELS.length - 1 : level + 1;
        rebuild();
      }
    });
    if (!finished) return;
    sketched = false;
    if (phase === "planning" && (mine.attempts % 4 === 0 || mine.attempts >= READY)) measure();
  };

  const fail = (error: unknown) => {
    solver = null;
    onError?.(error instanceof Error ? error.message : String(error));
  };

  const rebuild = () => {
    try {
      build();
    } catch (error) {
      fail(error);
    }
    surface?.wake();
  };

  const begin = () => {
    if (!solver) return;
    solver.take();
    taken = solver.attempts;
    measured = false;
    phase = "playing";
    clock = held = 0;
    rewind();
    report();
  };

  // Playing ------------------------------------------------------------------

  const rewind = () => {
    if (!ink || !origin || !solver) return;
    passes.carry.run(ink.read, { uInk: origin, uFlow: solver.start, uShare: 0 });
    inkAt = 0;
  };

  /** Brings the ink to the whole step before `clock`, one step of the flow at a time. */
  const carryTo = (step: number) => {
    if (!ink || !solver) return;
    if (step < inkAt) rewind();
    for (; inkAt < step; inkAt++) {
      passes.carry.run(ink.write, { uInk: ink.read, uFlow: solver.flow(inkAt), uShare: 1 });
      ink.swap();
    }
  };

  /** Fixes whatever is on screen as ink the visitor can push. */
  const grab = () => {
    if (!solver || !ink || phase === "smearing") return;
    if (phase === "playing" && clock > inkAt) {
      const uShare = Math.min(1, clock - inkAt);
      passes.carry.run(ink.write, { uInk: ink.read, uFlow: solver.flow(inkAt), uShare });
      ink.swap();
    }
    passes.settle.run(solver.start, { uInk: ink.read });
    phase = "smearing";
    report();
  };

  const smear = (dt: number) => {
    if (!solver || !ink) return;
    const { width, height } = solver;
    const flow = solver.stir(
      hand.x * width,
      hand.y * height,
      hand.dx * width * PUSH,
      hand.dy * height * PUSH,
    );
    hand.dx = hand.dy = 0;
    passes.carry.run(ink.write, { uInk: ink.read, uFlow: flow, uShare: 1 });
    ink.swap();
    settling = hand.down ? SETTLING : settling - dt;
    if (settling <= 0) pose();
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    resize({ width, height, dpr }) {
      if (!width || !height) return;
      const across = Math.min(1280, Math.round(width * dpr));
      const up = Math.round((across * height) / width);
      if (ink && Math.abs(ink.read.width - across) < 2 && Math.abs(ink.read.height - up) < 2)
        return;
      size = { width, height };
      clearTimeout(resizing);
      const remake = () => {
        ink?.release();
        origin?.release();
        sketch?.release();
        ink = createSwap(ctx, across, up, inkFormat);
        origin = createTarget(ctx, across, up, inkFormat);
        sketch = createTarget(ctx, across >> 1, up >> 1, inkFormat);
        build();
      };
      // The first size is the page's own. Later ones come in bursts, and the picture
      // stretches until the last: a new grid is a new problem.
      if (!solver) return remake();
      resizing = window.setTimeout(() => {
        try {
          remake();
        } catch (error) {
          fail(error);
        }
        surface?.wake();
      }, SETTLED);
    },
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      palette = { bg: t.bg, ink: t.fg, cool: t.accent, warm: rotateHue(t.accent, 74) };
    },
    stats(fps) {
      onStats?.(fps);
    },
    motion() {
      if (phase === "playing") return;
      running = !surface?.reduced;
      report();
    },
    frame({ dt, reduced }) {
      if (!solver || !ink || !sketch) return false;
      keepTime(dt);
      let flow = solver.start;
      let share = 0;
      let glow = 1;
      let more = true;

      if (phase === "smearing") {
        smear(dt);
      } else if (phase === "planning") {
        const { attempts } = solver;
        const close = fit !== null && fit.attempt >= READY && fit.correlation > CLOSE;
        if (!busy && (attempts >= plan.attempts || (attempts >= READY && close))) {
          begin();
          // Under reduced motion the word is simply there. Play still plays it.
          if (!running) clock = plan.steps;
        } else {
          work(1, dt);
          if (!sketched && attempts > 0 && !reduced) {
            passes.sketch.run(sketch, { uDraft: solver.draft });
            sketched = true;
          }
          glow = 0;
        }
      }
      if (phase === "playing") {
        if (running) {
          if (solver.attempts < plan.attempts) work(0.6, dt);
          const whole = clock >= plan.steps && held < HOLD;
          if (whole) held += dt;
          else clock = Math.min(length(), clock + dt * params.pace);
          if (!whole && held === 0 && clock >= plan.steps) {
            clock = plan.steps;
            // Someone who asked for less motion, and then for this take, gets this take.
            if (reduced) running = false;
          }
          if (clock >= length()) begin();
        } else {
          more = false;
        }
        const step = Math.min(length() - 1, Math.max(0, Math.ceil(clock) - 1));
        carryTo(step);
        flow = solver.flow(step);
        share = clock - step;
        // Still ink is plain ink: the colour of speed drains away as the word stands.
        glow = clock === plan.steps ? (running ? Math.max(0, 1 - held * 3) : 0) : 1;
        if (!measured && clock >= plan.steps) {
          // The first frame after the word has the ink of the word in it.
          measured = true;
          measure(solver.flow(plan.steps));
        }
        report();
      }
      if (phase === "blank") more = false;
      const haunt = phase === "planning" && sketched ? GHOST : 0;
      ghost += (haunt - ghost) * Math.min(1, dt * 8);
      if (!haunt && ghost < 0.004) ghost = 0;
      // A paused picture is not finished until the plan has gone from behind it.
      if (ghost && phase !== "blank") more = true;

      const forced = params.showForces && phase === "playing" && clock < plan.steps;
      passes.display.run(null, {
        uInk: ink.read,
        uFlow: flow,
        uForce: forced ? solver.push(Math.floor(clock)) : flow,
        uPlan: sketch,
        uGhost: ghost,
        uShare: share,
        uGlow: glow,
        uForces: forced ? 1 : 0,
        uBg: palette.bg,
        uInkColor: palette.ink,
        uCool: palette.cool,
        uWarm: palette.warm,
      });
      return more;
    },
  });

  // The visitor's hand -------------------------------------------------------

  let slack = 0;
  const local = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height];
  };
  const onDown = (event: PointerEvent) => {
    if (busy || phase === "blank") return;
    canvas.setPointerCapture(event.pointerId);
    [hand.x, hand.y] = local(event);
    hand.down = true;
    // A finger may only be on its way down the page.
    slack = event.pointerType === "touch" ? TOUCH_SLACK / canvas.clientWidth : 0;
  };
  const onMove = (event: PointerEvent) => {
    if (!hand.down) return;
    const [x, y] = local(event);
    hand.dx += x - hand.x;
    hand.dy += y - hand.y;
    [hand.x, hand.y] = [x, y];
    slack -= Math.abs(hand.dx);
    if (slack > 0) return;
    slack = 0;
    // A press alone changes nothing: the ink is only taken once it is dragged.
    grab();
    surface?.wake();
  };
  const onUp = () => {
    hand.down = false;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);

  // The page may draw its first word before its typeface has arrived.
  document.fonts?.ready.then(() => {
    if (alive && solver && solver.attempts < 4) layBar();
    surface?.wake();
  });

  return {
    params,
    write(next) {
      word = next;
      layBar();
      surface?.wake();
    },
    seek(step) {
      if (phase !== "playing") return;
      running = false;
      held = 0;
      clock = Math.min(length(), Math.max(0, step));
      surface?.wake();
    },
    pause() {
      running = false;
      report();
    },
    play() {
      running = true;
      if (phase === "playing" && (clock >= plan.steps || taken < (solver?.attempts ?? 0))) begin();
      report();
      surface?.wake();
    },
    restart() {
      layBar();
      surface?.wake();
    },
    async check() {
      if (!solver) throw new Error("There is no fluid to check.");
      busy = true;
      try {
        while (pending) await new Promise((resolve) => setTimeout(resolve, 4));
        return await solver.check(1 + Math.floor(Math.random() * 1000));
      } finally {
        busy = false;
        surface?.wake();
      }
    },
    wake() {
      surface?.wake();
    },
    destroy() {
      alive = false;
      clearTimeout(resizing);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      surface?.destroy();
      ctx.dispose();
    },
  };
}
