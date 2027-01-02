/**
 * The ink that is seen: several times finer than the grid of the solver, and carried along by its
 * flow. Nothing is morphed: every picture is the last one, moved on by one step.
 */
import { type RGB } from "../color";
import {
  createPass,
  createSwap,
  createTarget,
  formats,
  type GLContext,
  type Swap,
  type Target,
} from "../gl";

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
  outColor = vec4(mix(paper, color * mix(0.86, 1.06, light), smoothstep(0.0, 0.85, ink)), 1.0);
}`;

export interface Inks {
  bg: RGB;
  ink: RGB;
  /** Ink that moves down, and up. */
  cool: RGB;
  warm: RGB;
}

interface Look {
  /** The flow that carries the picture on, and by how much of a step. */
  flow: Target;
  share: number;
  /** How much of the colour is speed. */
  glow: number;
  /** The force that pushes here, if it is to be seen. */
  force: Target | null;
  /** Whether the sketch is seen in place of the ink. */
  rehearsed: boolean;
}

/** How wide the picture of a sketch is, for one of the ink. */
const ROUGH = 0.5;

export function createInk(ctx: GLContext) {
  const { gl } = ctx;
  const format = formats(gl).r16f;
  const passes = {
    bar: createPass(ctx, BAR),
    carry: createPass(ctx, CARRY),
    settle: createPass(ctx, SETTLE),
    sketch: createPass(ctx, SKETCH),
    display: createPass(ctx, DISPLAY),
  };
  /** The ink on screen, the ink that a take begins with, and a rough one that is only tried. */
  let now: Swap | null = null;
  let first: Target | null = null;
  let rough: Target | null = null;
  /** The step that the ink stands at. */
  let at = 0;

  const carry = (flow: Target, share: number) => {
    passes.carry.run(now!.write, { uInk: now!.read, uFlow: flow, uShare: share });
    now!.swap();
  };
  const copy = (from: Target, to: Target, still: Target) =>
    passes.carry.run(to, { uInk: from, uFlow: still, uShare: 0 });

  return {
    /** Whether a picture of this size would be the one that is there. */
    fits: (across: number, up: number) =>
      now !== null && Math.abs(now.read.width - across) < 2 && Math.abs(now.read.height - up) < 2,
    resize(across: number, up: number) {
      for (const old of [now, first, rough]) old?.release();
      now = createSwap(ctx, across, up, format);
      first = createTarget(ctx, across, up, format);
      rough = createTarget(ctx, Math.round(ROUGH * across), Math.round(ROUGH * up), format);
      at = 0;
    },
    /** Draws a bar with round ends into the middle, by half its length and its radius in cells. */
    bar(grid: readonly [number, number], bar: readonly [half: number, radius: number]) {
      passes.bar.run(now!.read, { uGrid: [...grid], uBar: [...bar] });
    },
    /** What is there now is the beginning of the next take, and of the first frame of the solver. */
    keep(start: Target) {
      copy(now!.read, first!, start);
      passes.settle.run(start, { uInk: now!.read });
      at = 0;
    },
    rewind(still: Target) {
      copy(first!, now!.read, still);
      at = 0;
    },
    /** Brings the ink to a whole step, one step of the flow at a time. */
    goTo(step: number, still: Target, flow: (step: number) => Target) {
      if (step < at) this.rewind(still);
      for (; at < step; at++) carry(flow(at), 1);
    },
    /** Makes what is on screen between two steps the ink that is there, for a hand to push. */
    freeze(time: number, flow: (step: number) => Target, start: Target) {
      if (time > at) carry(flow(at), Math.min(1, time - at));
      passes.settle.run(start, { uInk: now!.read });
    },
    carry,
    /** What is seen a whole step on, as much ink as lies in every cell of the solver. */
    seen(flow: Target, to: Target) {
      passes.carry.run(now!.write, { uInk: now!.read, uFlow: flow, uShare: 1 });
      passes.settle.run(to, { uInk: now!.write });
    },
    sketch(draft: Target) {
      passes.sketch.run(rough!, { uDraft: draft });
    },
    show({ flow, share, glow, force, rehearsed }: Look, colours: Inks) {
      passes.display.run(null, {
        uInk: (rehearsed ? rough : now!.read)!,
        uFlow: flow,
        uForce: force ?? flow,
        uShare: share,
        uGlow: glow,
        uForces: force ? 1 : 0,
        uBg: colours.bg,
        uInkColor: colours.ink,
        uCool: colours.cool,
        uWarm: colours.warm,
      });
    },
  };
}
