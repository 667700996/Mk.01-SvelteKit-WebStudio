/**
 * Gray–Scott reaction–diffusion, integrated on the GPU.
 *
 * Two virtual chemicals U and V share a surface. V eats U to make more of
 * itself (U + 2V → 3V); U is fed in at rate F; V is killed at rate F + k.
 *
 *   ∂u/∂t = Dᵤ∇²u − uv² + F(1 − u)
 *   ∂v/∂t = Dᵥ∇²v + uv² − (F + k)v
 *
 * Each frame runs `steps` explicit-Euler iterations in a ping-pong pair of
 * RG32F textures, using a 9-point isotropic Laplacian on a torus. The display
 * pass lights V as a height field and maps it through an OKLab ramp built
 * from the live design tokens.
 */
import { mixOklab, readTokens, type RGB } from "../color";
import { createGL, createPass, createSwap, formats, uploadTexture, type Swap } from "../gl";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";

export interface ReactionParams {
  /** What the pattern grows out of. */
  word: string;
  feed: number;
  kill: number;
  /** Solver iterations per frame. */
  steps: number;
  /** Brush radius in simulation texels. */
  brush: number;
}

export interface Preset {
  name: string;
  feed: number;
  kill: number;
}

/** Points in Pearson's (F, k) map, tuned for Dᵤ = 1, Dᵥ = 0.5, Δt = 1. */
export const presets: Preset[] = [
  { name: "Mitosis", feed: 0.0367, kill: 0.0649 },
  { name: "Coral", feed: 0.0545, kill: 0.062 },
  { name: "Labyrinth", feed: 0.029, kill: 0.057 },
  { name: "Solitons", feed: 0.03, kill: 0.062 },
  { name: "Worms", feed: 0.078, kill: 0.061 },
  { name: "Bubbles", feed: 0.098, kill: 0.0555 },
];

export const FEED_RANGE = [0.01, 0.1] as const;
export const KILL_RANGE = [0.045, 0.07] as const;

const STEP = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uFeedKill;
uniform vec3 uBrush;      // xy in texels, z = radius (0 = none)
out vec4 outState;

vec2 at(ivec2 p, ivec2 size) { return texelFetch(uState, (p + size) % size, 0).rg; }

void main() {
  ivec2 size = textureSize(uState, 0);
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 c = at(p, size);

  // 9-point stencil: orthogonal 0.2, diagonal 0.05, centre −1 — isotropic to second order.
  vec2 lap = -c
    + 0.2 * (at(p + ivec2(1, 0), size) + at(p - ivec2(1, 0), size)
           + at(p + ivec2(0, 1), size) + at(p - ivec2(0, 1), size))
    + 0.05 * (at(p + ivec2(1, 1), size) + at(p - ivec2(1, 1), size)
            + at(p + ivec2(1, -1), size) + at(p - ivec2(1, -1), size));

  float u = c.r, v = c.g;
  float uvv = u * v * v;
  float F = uFeedKill.x, k = uFeedKill.y;
  u += 1.0 * lap.r - uvv + F * (1.0 - u);
  v += 0.5 * lap.g + uvv - (F + k) * v;

  if (uBrush.z > 0.0) {
    float d = distance(gl_FragCoord.xy, uBrush.xy);
    float stroke = 1.0 - smoothstep(uBrush.z * 0.6, uBrush.z, d);
    v = mix(v, 0.5, stroke);
    u = mix(u, 0.25, stroke);
  }
  outState = vec4(clamp(u, 0.0, 1.0), clamp(v, 0.0, 1.0), 0.0, 1.0);
}`;

const SEED = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uMask;
uniform float uSeed;
in vec2 vUv;
out vec4 outState;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }

void main() {
  float mask = texture(uMask, vec2(vUv.x, 1.0 - vUv.y)).a;
  // A sparse dusting of square nuclei so the field also grows away from the word.
  vec2 cell = floor(gl_FragCoord.xy / 9.0);
  float nucleus = step(0.9965, hash(cell));
  float v = max(step(0.5, mask), nucleus) * 0.5;
  outState = vec4(1.0 - v, v, 0.0, 1.0);
}`;

const DISPLAY = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec3 uBg, uLow, uMid, uHigh;
uniform float uDark;
in vec2 vUv;
out vec4 outColor;

float v(vec2 uv) { return texture(uState, uv).g; }

void main() {
  float h = v(vUv);
  // V as a height field: central differences give a normal to light.
  vec2 grad = vec2(v(vUv + vec2(uTexel.x, 0.0)) - v(vUv - vec2(uTexel.x, 0.0)),
                   v(vUv + vec2(0.0, uTexel.y)) - v(vUv - vec2(0.0, uTexel.y)));
  vec3 n = normalize(vec3(-grad * 6.0, 0.25));
  vec3 light = normalize(vec3(-0.5, 0.6, 0.8));
  float diffuse = clamp(dot(n, light), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 24.0);

  float t = smoothstep(0.08, 0.42, h);
  vec3 ink = t < 0.5 ? mix(uLow, uMid, t * 2.0) : mix(uMid, uHigh, t * 2.0 - 1.0);
  vec3 color = mix(uBg, ink, smoothstep(0.02, 0.2, h));
  color *= mix(1.0, 0.72 + 0.4 * diffuse, t);
  color += spec * t * mix(0.35, 0.55, uDark);
  outColor = vec4(color, 1.0);
}`;

export interface ReactionScene {
  params: ReactionParams;
  /** The state texture format the GPU allowed. */
  precision: "RG32F" | "RG16F";
  reseed(): void;
  wake(): void;
  destroy(): void;
}

export function createReactionScene(
  canvas: HTMLCanvasElement,
  params: ReactionParams,
  { onStats }: { onStats?: (fps: number, stepsPerSecond: number) => void } = {},
): ReactionScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const fmt = formats(gl);
  // 32-bit where the GPU can render it: Gray–Scott's small per-step deltas
  // survive in float32; half floats work but blur the finest patterns.
  const stateFormat = {
    ...(ctx.fullFloat ? fmt.rg32f : fmt.rg16f),
    filter: !ctx.fullFloat || ctx.floatLinear ? gl.LINEAR : gl.NEAREST,
    wrap: gl.REPEAT,
  };

  const step = createPass(ctx, STEP);
  const seed = createPass(ctx, SEED);
  const display = createPass(ctx, DISPLAY);

  let state: Swap | null = null;
  let palette = {
    bg: [1, 1, 1] as RGB,
    low: [0, 0, 0] as RGB,
    mid: [0, 0, 0] as RGB,
    high: [0, 0, 0] as RGB,
    dark: 0,
  };
  let seedValue = Math.random() * 100;
  // Under reduced motion the field evolves in bounded bursts, then holds still.
  let budget = 0;
  let stepsDone = 0;
  // Steps per reduced-motion frame, governed by the frame interval: rAF waits on the
  // GPU, so a long interval means the burst is too big for this device.
  let burst = 32;
  const brush = { x: 0, y: 0, down: false };
  let gone = false;

  const maskTexture = (width: number, height: number) => {
    const mask = document.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const g = mask.getContext("2d")!;
    const font = (px: number) => `640 ${px}px ${getComputedStyle(canvas).fontFamily}`;
    g.font = font(100);
    const size = Math.min(
      height * 0.42,
      (100 * width * 0.9) / Math.max(1, g.measureText(params.word).width),
    );
    g.font = font(size);
    g.textAlign = "center";
    g.textBaseline = "middle";
    // A thinner line than this is too little to live on, and the word would die out.
    g.lineWidth = Math.max(5, size * 0.05);
    // Beads, not a line: close neighbours starve each other, and a whole line dies out.
    g.setLineDash([8, 10]);
    g.strokeText(params.word, width / 2, height / 2);
    return uploadTexture(ctx, mask);
  };

  const reseed = () => {
    if (!state) return;
    void typeReady(canvas, params.word, 640, Infinity).then((late) => late && !gone && reseed());
    const mask = maskTexture(state.read.width, state.read.height);
    seed.run(state.read, { uMask: mask, uSeed: (seedValue = (seedValue + 17.31) % 1000) });
    mask.release();
    budget = 2400;
    surface?.wake();
  };

  const simulate = (iterations: number) => {
    if (!state) return;
    for (let i = 0; i < iterations; i++) {
      step.run(state.write, {
        uState: state.read,
        uFeedKill: [params.feed, params.kill],
        uBrush: brush.down && i === 0 ? [brush.x, brush.y, params.brush] : [0, 0, 0],
      });
      state.swap();
    }
    stepsDone += iterations;
  };

  let lastStats = performance.now();
  let surface: Surface | null = null;
  surface = createSurface(canvas, {
    maxDpr: 1.5,
    resize({ width, height }) {
      // One texel per two CSS pixels: fine enough to read as texture, cheap enough to run 20×/frame.
      const w = Math.max(64, Math.min(640, Math.round(width / 2)));
      const h = Math.max(64, Math.round((w * height) / Math.max(width, 1)));
      if (state && state.read.width === w && state.read.height === h) return;
      state?.release();
      state = createSwap(ctx, w, h, stateFormat);
      reseed();
    },
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      const dark = t.bg[0] + t.bg[1] + t.bg[2] < 1.5 ? 1 : 0;
      palette = {
        bg: t.bg,
        low: mixOklab(t.bg, t.accent, 0.35),
        mid: t.accent,
        high: mixOklab(t.accent, t.fg, 0.55),
        dark,
      };
    },
    stats(fps) {
      const now = performance.now();
      onStats?.(fps, Math.round((stepsDone * 1000) / (now - lastStats)));
      stepsDone = 0;
      lastStats = now;
    },
    frame({ reduced, dt }) {
      if (!state) return false;
      let more = true;
      if (reduced) {
        burst = Math.round(Math.min(240, Math.max(4, burst * (dt < 1 / 45 ? 1.25 : 0.5))));
        const steps = Math.min(budget, burst);
        simulate(steps);
        budget -= steps;
        more = budget > 0 || brush.down;
      } else {
        simulate(Math.round(params.steps));
      }
      display.run(null, {
        uState: state.read,
        uTexel: state.read.texel,
        uBg: palette.bg,
        uLow: palette.low,
        uMid: palette.mid,
        uHigh: palette.high,
        uDark: palette.dark,
      });
      return more;
    },
  });

  const toTexels = (event: PointerEvent) => {
    if (!state) return;
    const rect = canvas.getBoundingClientRect();
    brush.x = ((event.clientX - rect.left) / rect.width) * state.read.width;
    brush.y = (1 - (event.clientY - rect.top) / rect.height) * state.read.height;
  };
  const down = (event: PointerEvent) => {
    canvas.setPointerCapture(event.pointerId);
    toTexels(event);
    brush.down = true;
    budget = Math.max(budget, 600);
    surface?.wake();
  };
  const move = (event: PointerEvent) => {
    if (!brush.down) return;
    toTexels(event);
    surface?.wake();
  };
  const up = () => {
    brush.down = false;
  };

  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  return {
    params,
    precision: ctx.fullFloat ? "RG32F" : "RG16F",
    reseed,
    wake() {
      budget = Math.max(budget, 1200);
      surface?.wake();
    },
    destroy() {
      gone = true;
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      surface?.destroy();
      ctx.dispose();
    },
  };
}
