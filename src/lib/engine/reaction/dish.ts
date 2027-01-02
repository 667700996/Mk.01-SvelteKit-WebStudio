/**
 * The dish on the GPU: the steps of grow.ts, for all cells at once. Nothing here runs backwards, so
 * it remembers what it looked like now and then, and going back is starting again from there.
 */
import { createPass, createSwap, createTarget, formats, type GLContext, type Target } from "../gl";
import type { Box, Dish } from "./grow";
import { CORNER, PACE, type Recipe, SIDE, SLOW } from "./recipe";

/** So many steps lie between two looks that are kept. */
const KEPT = 300;
/** How much catalyst a hand brings, for one part of food that it takes. */
const BROUGHT = 0.5;

const STEP = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uRates;   // feed, kill
uniform vec4 uStroke;  // a hand goes from xy to zw
uniform float uBrush;  // and is so thick, in cells. Nought: there is none
out vec4 outState;

// The rim is a wall, and what would leave comes back.
vec2 at(ivec2 p) { return texelFetch(uState, clamp(p, ivec2(0), textureSize(uState, 0) - 1), 0).rg; }

void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  float much = at(p).g;
  const ivec2 X = ivec2(1, 0), Y = ivec2(0, 1);
  vec2 near = ${SIDE} * (at(p + X) + at(p - X) + at(p + Y) + at(p - Y))
            + ${CORNER} * (at(p + X + Y) + at(p + X - Y) + at(p - X + Y) + at(p - X - Y));
  float gain = ${PACE.toFixed(1)} * uRates.x, loss = gain + ${PACE.toFixed(1)} * uRates.y;
  float hunger = ${PACE.toFixed(1)} * much * much;
  float left = (near.r + gain) / (1.0 + hunger + gain);
  vec2 next = vec2(left, much + ${SLOW} * (near.g - much) + hunger * left - loss * much);
  if (uBrush > 0.0) {
    vec2 way = uStroke.zw - uStroke.xy, off = gl_FragCoord.xy - 0.5 - uStroke.xy;
    float part = clamp(dot(off, way) / max(dot(way, way), 1e-6), 0.0, 1.0);
    float cover = 1.0 - smoothstep(0.6 * uBrush, uBrush, length(off - part * way));
    next = mix(next, vec2(1.0 - ${BROUGHT}, ${BROUGHT}), cover);
  }
  outState = vec4(next, 0.0, 1.0);
}`;

const COPY = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uState;
out vec4 outState;
void main() { outState = texelFetch(uState, ivec2(gl_FragCoord.xy), 0); }`;

/** A line that a hand drew after a step, in cells. */
interface Stroke {
  after: number;
  line: readonly [number, number, number, number];
  brush: number;
}

export function createDish(ctx: GLContext, { width, height }: Box) {
  const { gl } = ctx;
  const known = formats(gl);
  const format = { ...(ctx.fullFloat ? known.rg32f : known.rg16f), filter: gl.NEAREST };
  const stepping = createPass(ctx, STEP);
  const copying = createPass(ctx, COPY);
  const state = createSwap(ctx, width, height, format);
  /** One for every KEPT steps, from nought on. */
  const kept: Target[] = [];
  let looks = 0;
  let recipe: Recipe = { feed: 0, kill: 0 };
  let strokes: Stroke[] = [];
  let now = 0;

  const copy = (from: Target, to: Target) => copying.run(to, { uState: from });
  const keep = () => {
    const n = now / KEPT;
    kept[n] ??= createTarget(ctx, width, height, format);
    copy(state.read, kept[n]);
    looks = n + 1;
  };
  const forth = () => {
    // A hand takes a step to draw a line, so there is never more than one to a step.
    const hand = strokes.find(({ after }) => after === now);
    stepping.run(state.write, {
      uState: state.read,
      uRates: [recipe.feed, recipe.kill],
      uStroke: hand?.line ?? [0, 0, 0, 0],
      uBrush: hand?.brush ?? 0,
    });
    state.swap();
    now++;
    if (now % KEPT === 0 && now / KEPT >= looks) keep();
  };

  return {
    width,
    height,
    get step() {
      return now;
    },
    /** What lies there, and what lay there a step before. */
    get state(): { now: Target; before: Target } {
      return { now: state.read, before: now ? state.write : state.read };
    },
    lay({ food, catalyst }: Dish, rates: Recipe) {
      const both = new Float32Array(2 * width * height);
      for (let i = 0; i < food.length; i++) [both[2 * i], both[2 * i + 1]] = [food[i], catalyst[i]];
      gl.bindTexture(gl.TEXTURE_2D, state.read.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RG, gl.FLOAT, both);
      [recipe, strokes, now] = [rates, [], 0];
      keep();
    },
    /** A hand draws a line in the next step. All that was known of the time after that is so no more. */
    draw(line: Stroke["line"], brush: number) {
      strokes = [...strokes.filter(({ after }) => after < now), { after: now, line, brush }];
      looks = Math.min(looks, Math.floor(now / KEPT) + 1);
      forth();
    },
    /** Goes towards a step, but no more than so many at a time. Says whether it is there. */
    go(step: number, most: number): boolean {
      if (step < now || (step - now > KEPT && Math.floor(step / KEPT) < looks)) {
        // From the look before it, so that there is always a step before the one that is seen.
        const n = Math.min(looks - 1, Math.max(0, Math.ceil(step / KEPT) - 1));
        if (step < now || n * KEPT > now) {
          copy(kept[n], state.read);
          now = n * KEPT;
        }
      }
      for (let n = 0; n < most && now < step; n++) forth();
      return now === step;
    },
    /** How much catalyst lies on every cell. This waits for the GPU. */
    read(): Float32Array {
      const all = new Float32Array(4 * width * height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, state.read.framebuffer);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, all);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return Float32Array.from({ length: width * height }, (_, i) => all[4 * i + 1]);
    },
    release() {
      state.release();
      for (const look of kept) look.release();
    },
  };
}
export type GpuDish = ReturnType<typeof createDish>;
