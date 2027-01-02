/**
 * A lesson is backpropagation through time with nothing between it and the GPU. Eight dishes
 * grow for 48 steps; the last states are compared with the word; the blame is carried back
 * through all 48 steps; and the rule is moved a little against it. Only every eighth state
 * is kept: the seven in between are grown again when their turn comes, which costs one more
 * run forwards and a third of the memory.
 *
 * The method is that of Mordvintsev, Randazzo, Niklasson and Levin (2020).
 */
import {
  createPass,
  createStack,
  createTarget,
  download,
  formats,
  type GLContext,
  LAYERS_AT_ONCE,
  type Pass,
  type Region,
  type Stack,
} from "../gl";
import type { Random } from "../random";
import type { Growth } from "./growth";
import type { Plan } from "./plan";
import { createPool, DESK } from "./pool";
import { RULE_SIZE } from "./rule";
import type { Rulebook } from "./rulebook";
import {
  BACK,
  BLAME,
  C,
  COLUMNS,
  F,
  GATHER,
  L,
  LEARN,
  LENGTH,
  PAIR,
  RULE_HEIGHT,
  RULE_WIDTH,
  SPAN,
  SPREAD,
  SUM,
  TRACE,
} from "./shaders";

/** Spans of eight steps in a lesson. */
const SPANS = 6;
/** How much of its mean slope, and of its mean square, each number of the rule remembers. */
const MEMORY = [0.9, 0.999];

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

/** They know no size, so every school can use the same. */
export const compileLessons = (ctx: GLContext) => ({
  blame: createPass(ctx, BLAME),
  back: BACK.map((source) => createPass(ctx, source)),
  spread: createPass(ctx, SPREAD),
  gather: GATHER.map((source) => createPass(ctx, source)),
  pair: createPass(ctx, PAIR),
  sum: createPass(ctx, SUM),
  length: createPass(ctx, LENGTH),
  learn: createPass(ctx, LEARN),
});

export function createSchool(
  ctx: GLContext,
  {
    growth,
    rulebook,
    passes,
  }: { growth: Growth; rulebook: Rulebook; passes: ReturnType<typeof compileLessons> },
  next: () => Plan,
  random: Random,
): School {
  const { gl } = ctx;
  const { fine, exact } = growth;
  const pool = createPool(ctx, growth, next, random);
  const { size } = pool;
  const [wide, high] = [size[0] * DESK[0], size[1] * DESK[1]];
  const held: { release(): void }[] = [pool];
  const keep = <T extends { release(): void }>(resource: T) => (held.push(resource), resource);
  const stack = (layers = L, x = wide, y = high, format = fine) =>
    keep(createStack(ctx, x, y, layers, format));

  const target = keep(createTarget(ctx, wide, high, exact));
  const marks = Array.from({ length: SPANS + 1 }, () => stack());
  const states = Array.from({ length: SPAN + 1 }, () => stack());
  const blames = Array.from({ length: SPAN + 1 }, () => stack(C));
  // What is worked out along the way is only ever summed: half the precision will do.
  const { rgba16f } = formats(gl);
  const back = stack(F, wide / 2, high, rgba16f);
  const trace = stack(TRACE, wide / 2, high * SPAN, rgba16f);
  const pairs = stack(LAYERS_AT_ONCE, COLUMNS, high * SPAN);
  const slopes = keep(createTarget(ctx, RULE_WIDTH, RULE_HEIGHT, exact));
  const length = keep(createTarget(ctx, 1, 1, exact));
  const one = keep(createTarget(ctx, 1, 1, exact));
  rulebook.open();
  let lessons = 0;

  /** Runs the passes that together write one stack. */
  const fill = (all: Pass[], to: Stack, uniforms: Parameters<Pass["run"]>[1], region?: Region) =>
    rulebook.apply(() => all.forEach((pass, i) => pass.run(to.parts[i], uniforms, region)));
  /** Lets the dishes grow through one span, which began at this `time`, and keeps every state. */
  const run = (span: number, time: number) => {
    growth.move(marks[span], states[0]);
    for (let i = 0; i < SPAN; i++) growth.grow(states[i], states[i + 1], size, time + i);
  };
  /** Carries the blame back through one span, and adds up what it says of the rule. */
  const carry = (time: number) => {
    const steps = Array.from({ length: SPAN }, (_, i) => {
      const at = SPAN - 1 - i;
      return { uState: states[at], uBlame: blames[i], uDish: size, uStep: time + at };
    });
    steps.forEach((uniforms, i) => {
      fill(passes.back, back, uniforms);
      passes.spread.run(blames[i + 1].parts[0], { ...uniforms, uBack: back });
    });
    steps.forEach((uniforms, i) =>
      fill(passes.gather, trace, { ...uniforms, uLift: i * high }, [0, i * high, wide / 2, high]),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    passes.pair.run(pairs.parts[0], { uTrace: trace });
    gl.disable(gl.BLEND);
    [blames[0], blames[SPAN]] = [blames[SPAN], blames[0]];
  };
  /** Moves the rule against its slopes, by a step of its own for every number (Kingma and Ba 2015). */
  const learn = (rate: number) => {
    passes.sum.run(slopes, { uPairs: pairs });
    passes.length.run(length, { uSlopes: slopes });
    lessons++;
    const warm = MEMORY.map((memory) => 1 / (1 - memory ** lessons));
    rulebook.learn((from, to) =>
      passes.learn.run(to.parts[0], {
        uRule: from,
        uSlopes: slopes,
        uLength: length,
        uRate: [rate, ...warm],
      }),
    );
  };
  return {
    state: marks[SPANS],
    get lessons() {
      return lessons;
    },
    *lesson(rate) {
      const numbers = pool.take(marks[0], target);
      const time = Math.floor(random() * 1e6);
      for (let span = 0; span < SPANS; span++) {
        run(span, time + span * SPAN);
        growth.move(states[SPAN], marks[span + 1]);
        yield;
      }
      pool.putBack(numbers, marks[SPANS]);

      passes.blame.run(blames[0].parts[0], { uState: marks[SPANS], uTarget: target });
      gl.bindFramebuffer(gl.FRAMEBUFFER, pairs.parts[0].framebuffer);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let span = SPANS - 1; span >= 0; span--) {
        // The last span is still there.
        if (span < SPANS - 1) run(span, time + span * SPAN);
        carry(time + span * SPAN);
        yield;
      }
      learn(rate);
    },
    miss: () => growth.miss(marks[SPANS], target, one, pool.power),
    slopes: async () => (await download(ctx, slopes)).subarray(0, RULE_SIZE),
    release: () => held.forEach((resource) => resource.release()),
  };
}
