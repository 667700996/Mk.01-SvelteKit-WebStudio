/**
 * Cells on the GPU: dishes in which a rule is run, and a school in which it is taught.
 *
 * A lesson is backpropagation through time with nothing between it and the GPU. Eight dishes
 * grow for 48 steps; the last states are compared with the word; the blame is carried back
 * through all 48 steps; and the rule is moved a little against it. Only every eighth state
 * is kept: the seven in between are grown again when their turn comes, which costs one more
 * run forwards and a third of the memory.
 *
 * A pool of 32 dishes holds what earlier lessons left behind, and each lesson goes on from
 * there: this is what teaches a word to stay when it is done. Two dishes in eight begin
 * again from the seeds, and four get a hole cut into them first.
 *
 * The method is that of Mordvintsev, Randazzo, Niklasson and Levin (2020).
 */
import {
  createPass,
  createStack,
  createTarget,
  download,
  formats,
  LAYERS_AT_ONCE,
  type GLContext,
  type Pass,
  type Region,
  type Stack,
  type Target,
} from "../gl";
import type { Random } from "../random";
import type { Plan } from "./plan";
import { RULE_SIZE } from "./rule";
import {
  BACK,
  BLAME,
  C,
  COLUMNS,
  COPY,
  F,
  GATHER,
  L,
  LEARN,
  LENGTH,
  MISS,
  PAIR,
  RULE_HEIGHT,
  RULE_WIDTH,
  SPAN,
  SPREAD,
  STEP,
  SUM,
  TRACE,
} from "./shaders";

type Cut = readonly [x: number, y: number, radius: number];
const WHOLE: Cut = [0, 0, -1];

/** Dishes side by side in one texture, for a lesson and in the pool. */
const DESK = [2, 4] as const;
const SHELF = [4, 8] as const;
const DISHES = DESK[0] * DESK[1];
const POOL = SHELF[0] * SHELF[1];
const FRESH = 2;
const HURT = 4;
/** Spans of eight steps in a lesson. */
const SPANS = 6;
export const LESSON_STEPS = SPANS * SPAN;

export interface Dish {
  /** What the cells hold now. */
  readonly state: Stack;
  /** Steps taken since the seeds were planted. */
  readonly age: number;
  plant(): void;
  step(): void;
  cut(x: number, y: number, radius: number): void;
  /** How far it is from the drawing: squares of the difference over squares of the drawing. */
  miss(): Promise<number>;
  release(): void;
}

export interface School {
  /** What the eight dishes of the last lesson came to. */
  readonly state: Stack;
  readonly lessons: number;
  /** One lesson, in pieces small enough to share a frame with everything else. */
  lesson(rate: number): Generator<void>;
  /** The same measure as for a dish, over all eight. */
  miss(): Promise<number>;
  /** For checking: the slopes of the last lesson, in the order of the rule. */
  slopes(): Promise<Float32Array>;
  release(): void;
}

export interface Cells {
  /** Whether this GPU has what teaching needs. Growing needs less. */
  canTeach: boolean;
  setRule(rule: Float32Array): void;
  /** The rule as it stands. */
  rule(): Promise<Float32Array>;
  dish(plan: Plan): Dish;
  /** Teaches one word or, given a function, a new one of the same width whenever a dish begins again. */
  school(word: Plan | (() => Plan), random: Random): School;
}

export function createCells(ctx: GLContext): Cells {
  const { gl } = ctx;
  const fmt = formats(gl);
  const fine = ctx.fullFloat ? fmt.rgba32f : fmt.rgba16f;
  const room = (name: number) => gl.getParameter(name) as number;
  const canTeach =
    ctx.fullFloat &&
    !!gl.getExtension("EXT_float_blend") &&
    room(gl.MAX_DRAW_BUFFERS) >= LAYERS_AT_ONCE &&
    room(gl.MAX_COLOR_ATTACHMENTS) >= LAYERS_AT_ONCE;

  const step = createPass(ctx, STEP);
  const copy = createPass(ctx, COPY);
  const missed = createPass(ctx, MISS);

  // The rule lives in a buffer the shaders read, whether it was sent or taught.
  const buffer = gl.createBuffer();
  ctx.track(() => gl.deleteBuffer(buffer));
  const bytes = 16 * RULE_WIDTH * RULE_HEIGHT;
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
  gl.bufferData(gl.UNIFORM_BUFFER, bytes, gl.DYNAMIC_COPY);
  gl.bindBuffer(gl.UNIFORM_BUFFER, null);
  const withRule = (draw: () => void) => {
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
    draw();
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, null);
  };

  /** The rule, its mean slope and its mean square, twice over: a shader cannot write what it reads. */
  let taught: Stack[] | null = null;
  let now = 0;
  let lessons = 0;
  /** The rule as it was last given: every school begins from it. */
  const sent = new Float32Array(4 * RULE_WIDTH * RULE_HEIGHT);
  const send = () => {
    gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, sent);
    gl.bindBuffer(gl.UNIFORM_BUFFER, null);
  };

  const grow = (from: Stack, to: Stack, dish: readonly [number, number], time: number) =>
    withRule(() => step.run(to.parts[0], { uState: from, uDish: dish, uStep: time }));

  const exact = { ...fine, filter: gl.NEAREST };
  /** Puts what a word should look like into a texture, at (x, y). */
  const layTarget = (into: Target, { width, height, target }: Plan, x = 0, y = 0) => {
    const solid = new Float32Array(4 * target.length);
    target.forEach((t, i) => (solid[4 * i] = t));
    gl.bindTexture(gl.TEXTURE_2D, into.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x, y, width, height, gl.RGBA, gl.FLOAT, solid);
  };
  const laySeeds = (into: Stack, { width, height, seeds }: Plan) => {
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, into.texture);
    for (let c = 0; c < L; c++) {
      const layer = new Float32Array(4 * width * height);
      for (const { x, y, holds } of seeds)
        layer.set(holds.slice(4 * c, 4 * c + 4), 4 * (y * width + x));
      // prettier-ignore
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, c, width, height, 1, gl.RGBA, gl.FLOAT, layer);
    }
  };

  const measure = (state: Stack, target: Target, one: Target, power: number) => {
    missed.run(one, { uState: state, uTarget: target });
    return download(ctx, one).then(([sum]) => sum / Math.max(1, power));
  };

  // A dish -------------------------------------------------------------------

  function dish(plan: Plan): Dish {
    const size = [plan.width, plan.height] as const;
    const target = createTarget(ctx, ...size, exact);
    layTarget(target, plan);
    const seeds = createStack(ctx, ...size, L, fine);
    laySeeds(seeds, plan);
    let [state, spare] = [0, 1].map(() => createStack(ctx, ...size, L, fine));
    const one = createTarget(ctx, 1, 1, fine);
    let age = 0;
    // The lots must not repeat from one growth to the next.
    let time = 0;
    const lay = (from: Stack, cut: Cut) => {
      copy.run(spare.parts[0], { uState: from, uFrom: [0, 0], uTo: [0, 0], uCut: cut });
      [state, spare] = [spare, state];
    };
    lay(seeds, WHOLE);
    return {
      get state() {
        return state;
      },
      get age() {
        return age;
      },
      plant() {
        lay(seeds, WHOLE);
        age = 0;
      },
      step() {
        grow(state, spare, size, (time = (time + 1) % 1e6));
        [state, spare] = [spare, state];
        age++;
      },
      cut: (x, y, radius) => lay(state, [x, y, radius]),
      miss: () => measure(state, target, one, plan.power),
      release: () => [target, seeds, state, spare, one].forEach((held) => held.release()),
    };
  }

  // The school ---------------------------------------------------------------

  let lessonPasses: ReturnType<typeof compileLessons> | null = null;
  const compileLessons = () => ({
    blame: createPass(ctx, BLAME),
    back: BACK.map((source) => createPass(ctx, source)),
    spread: createPass(ctx, SPREAD),
    gather: GATHER.map((source) => createPass(ctx, source)),
    pair: createPass(ctx, PAIR),
    sum: createPass(ctx, SUM),
    length: createPass(ctx, LENGTH),
    learn: createPass(ctx, LEARN),
  });

  /** Runs the passes that together write one stack. */
  const fill = (passes: Pass[], to: Stack, uniforms: Parameters<Pass["run"]>[1], region?: Region) =>
    withRule(() => passes.forEach((pass, i) => pass.run(to.parts[i], uniforms, region)));

  const loadRule = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, taught![now].parts[0].framebuffer);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    // Straight from the texture into the buffer: the rule never leaves the GPU.
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
    gl.readPixels(0, 0, RULE_WIDTH, RULE_HEIGHT, gl.RGBA, gl.FLOAT, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  };

  function school(word: Plan | (() => Plan), random: Random): School {
    const passes = (lessonPasses ??= compileLessons());
    const next = typeof word === "function" ? word : () => word;
    const shelf = Array.from({ length: POOL }, next);
    const { width: w, height: h } = shelf[0];
    const size = [w, h] as const;
    const [wide, high] = [w * DESK[0], h * DESK[1]];
    const held: { release(): void }[] = [];
    const keep = <T extends { release(): void }>(resource: T) => (held.push(resource), resource);
    const stack = (layers = L, x = wide, y = high, format = fine) =>
      keep(createStack(ctx, x, y, layers, format));

    const target = keep(createTarget(ctx, wide, high, exact));
    const seeds = stack(L, w, h);
    const pool = stack(L, w * SHELF[0], h * SHELF[1]);
    const marks = Array.from({ length: SPANS + 1 }, () => stack());
    const states = Array.from({ length: SPAN + 1 }, () => stack());
    const blames = Array.from({ length: SPAN + 1 }, () => stack(C));
    // What is worked out along the way is only ever summed: half the precision will do.
    const back = stack(F, wide / 2, high, fmt.rgba16f);
    const trace = stack(TRACE, wide / 2, high * SPAN, fmt.rgba16f);
    const pairs = stack(LAYERS_AT_ONCE, COLUMNS, high * SPAN);
    const slopes = keep(createTarget(ctx, RULE_WIDTH, RULE_HEIGHT, exact));
    const length = keep(createTarget(ctx, 1, 1, exact));
    const one = keep(createTarget(ctx, 1, 1, exact));

    taught ??= [0, 1].map(() => createStack(ctx, RULE_WIDTH, RULE_HEIGHT, 3, fine));
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, taught[now].texture);
    [sent, new Float32Array(sent.length), new Float32Array(sent.length)].forEach((layer, i) =>
      // prettier-ignore
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, RULE_WIDTH, RULE_HEIGHT, 1, gl.RGBA, gl.FLOAT, layer),
    );
    lessons = 0;
    send();

    const place = (i: number, [across]: readonly [number, number]) =>
      [(i % across) * w, Math.floor(i / across) * h] as const;
    const move = (
      from: Stack,
      at: readonly [number, number],
      to: Stack,
      put: readonly [number, number],
      cut: Cut = WHOLE,
    ) => copy.run(to.parts[0], { uState: from, uFrom: at, uTo: put, uCut: cut }, [...put, w, h]);
    /** The word whose seeds are laid out, and the words on the desk. */
    let sown: Plan | null = null;
    const desk: Plan[] = [];
    const sow = (plan: Plan, to: Stack, put: readonly [number, number]) => {
      if (plan !== sown) laySeeds(seeds, (sown = plan));
      move(seeds, [0, 0], to, put);
    };
    shelf.forEach((plan, i) => sow(plan, pool, place(i, SHELF)));

    const whole = (from: Stack, to: Stack) =>
      copy.run(to.parts[0], { uState: from, uFrom: [0, 0], uTo: [0, 0], uCut: WHOLE });

    return {
      state: marks[SPANS],
      get lessons() {
        return lessons;
      },
      *lesson(rate) {
        const taken = new Set<number>();
        while (taken.size < DISHES) taken.add(Math.floor(random() * POOL));
        const from = [...taken];
        from.forEach((id, i) => {
          if (i < FRESH) shelf[id] = next();
          if (shelf[id] !== desk[i]) layTarget(target, (desk[i] = shelf[id]), ...place(i, DESK));
          if (i < FRESH) return sow(shelf[id], marks[0], place(i, DESK));
          const cut: Cut =
            i < DISHES - HURT ? WHOLE : [random() * w, random() * h, h * (0.15 + 0.3 * random())];
          move(pool, place(id, SHELF), marks[0], place(i, DESK), cut);
        });
        const time = Math.floor(random() * 1e6);
        const run = (span: number) => {
          whole(marks[span], states[0]);
          for (let i = 0; i < SPAN; i++)
            grow(states[i], states[i + 1], size, time + span * SPAN + i);
        };
        for (let span = 0; span < SPANS; span++) {
          run(span);
          whole(states[SPAN], marks[span + 1]);
          yield;
        }
        from.forEach((id, i) => move(marks[SPANS], place(i, DESK), pool, place(id, SHELF)));

        passes.blame.run(blames[0].parts[0], { uState: marks[SPANS], uTarget: target });
        gl.bindFramebuffer(gl.FRAMEBUFFER, pairs.parts[0].framebuffer);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        for (let span = SPANS - 1; span >= 0; span--) {
          if (span < SPANS - 1) run(span);
          for (let i = 0; i < SPAN; i++) {
            const at = SPAN - 1 - i;
            const uniforms = {
              uState: states[at],
              uBlame: blames[i],
              uDish: size,
              uStep: time + span * SPAN + at,
            };
            fill(passes.back, back, uniforms);
            passes.spread.run(blames[i + 1].parts[0], { ...uniforms, uBack: back });
          }
          for (let i = 0; i < SPAN; i++) {
            const at = SPAN - 1 - i;
            const uniforms = {
              uState: states[at],
              uBlame: blames[i],
              uDish: size,
              uStep: time + span * SPAN + at,
              uLift: i * high,
            };
            fill(passes.gather, trace, uniforms, [0, i * high, wide / 2, high]);
          }
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE);
          passes.pair.run(pairs.parts[0], { uTrace: trace });
          gl.disable(gl.BLEND);
          [blames[0], blames[SPAN]] = [blames[SPAN], blames[0]];
          yield;
        }

        passes.sum.run(slopes, { uPairs: pairs });
        passes.length.run(length, { uSlopes: slopes });
        lessons++;
        passes.learn.run(taught![1 - now].parts[0], {
          uRule: taught![now],
          uSlopes: slopes,
          uLength: length,
          uRate: [rate, 1 / (1 - 0.9 ** lessons), 1 / (1 - 0.999 ** lessons)],
        });
        now = 1 - now;
        loadRule();
      },
      miss() {
        const power = desk.reduce((sum, plan) => sum + plan.power, 0);
        return measure(marks[SPANS], target, one, power);
      },
      slopes: async () => (await download(ctx, slopes)).subarray(0, RULE_SIZE),
      release: () => held.forEach((resource) => resource.release()),
    };
  }

  return {
    canTeach,
    setRule(rule) {
      sent.set(rule);
      send();
    },
    async rule() {
      if (!taught) return sent.slice(0, RULE_SIZE);
      return (await download(ctx, taught[now].parts[0])).slice(0, RULE_SIZE);
    },
    dish,
    school,
  };
}
