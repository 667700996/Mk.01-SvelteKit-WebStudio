/**
 * Incompressible fluid on the GPU — Jos Stam's "Stable Fluids" (SIGGRAPH 1999),
 * in the form GPU Gems 1, ch. 38 made canonical, with vorticity confinement
 * (Fedkiw, Stam & Jensen 2001) to restore the curl that numerical diffusion eats.
 *
 * One frame, eight passes:
 *
 *   splat      inject velocity + dye where the pointer moved
 *   curl       ω = ∂v/∂x − ∂u/∂y
 *   vorticity  push velocity along N × ω, N = ∇|ω| / |∇|ω||
 *   divergence ∇·u
 *   pressure   Jacobi-solve ∇²p = ∇·u   (n iterations, warm-started)
 *   project    u ← u − ∇p                (now divergence-free)
 *   advect     semi-Lagrangian back-trace, velocity then dye
 *   display    dye → OKLab ramp of the theme, with a soft light from ∇dye
 *
 * Velocity is simulated at a coarse grid; dye at a finer one, so the picture
 * stays sharp while the solver stays cheap.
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

export interface FluidParams {
  /** Jacobi iterations per frame. More = closer to truly incompressible. */
  iterations: number;
  /** Vorticity confinement strength. */
  curl: number;
  /** Dye dissipation per second (0 = never fades). */
  fade: number;
  /** Splat radius as a fraction of the shorter side. */
  radius: number;
  /** Draw the velocity field instead of the dye. */
  showVelocity: boolean;
}

const HEADER = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
`;

const SPLAT = `${HEADER}
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
uniform float uAspect;
out vec4 outColor;
void main() {
  vec2 d = vUv - uPoint;
  d.x *= uAspect;
  vec3 splat = exp(-dot(d, d) / uRadius) * uValue;
  outColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`;

const CURL = `${HEADER}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  float l = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float r = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float b = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4(0.5 * (r - l - t + b), 0.0, 0.0, 1.0);
}`;

const VORTICITY = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uStrength;
uniform float uDt;
out vec4 outColor;
void main() {
  float l = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float c = texture(uCurl, vUv).x;
  vec2 n = 0.5 * vec2(abs(t) - abs(b), abs(r) - abs(l));
  n /= length(n) + 1e-4;
  vec2 force = uStrength * c * n * vec2(1.0, -1.0);
  vec2 v = texture(uVelocity, vUv).xy + force * uDt;
  outColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`;

const DIVERGENCE = `${HEADER}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  vec2 c = texture(uVelocity, vUv).xy;
  // Free-slip walls: mirror the normal component at the boundary.
  float l = vUv.x - uTexel.x < 0.0 ? -c.x : texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float r = vUv.x + uTexel.x > 1.0 ? -c.x : texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float b = vUv.y - uTexel.y < 0.0 ? -c.y : texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float t = vUv.y + uTexel.y > 1.0 ? -c.y : texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  outColor = vec4(0.5 * (r - l + t - b), 0.0, 0.0, 1.0);
}`;

const DAMP = `${HEADER}
uniform sampler2D uPressure;
uniform float uValue;
out vec4 outColor;
void main() { outColor = vec4(texture(uPressure, vUv).x * uValue, 0.0, 0.0, 1.0); }`;

const JACOBI = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float div = texture(uDivergence, vUv).x;
  outColor = vec4((l + r + b + t - div) * 0.25, 0.0, 0.0, 1.0);
}`;

const PROJECT = `${HEADER}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
out vec4 outColor;
void main() {
  float l = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float r = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float b = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float t = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 v = texture(uVelocity, vUv).xy - 0.5 * vec2(r - l, t - b);
  outColor = vec4(v, 0.0, 1.0);
}`;

const ADVECT = `${HEADER}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
out vec4 outColor;
void main() {
  // Trace backwards along the flow and sample what was there: unconditionally stable.
  vec2 from = vUv - uDt * texture(uVelocity, vUv).xy * uTexel;
  vec4 value = texture(uSource, from);
  outColor = value / (1.0 + uDissipation * uDt);
}`;

const DISPLAY = `${HEADER}
uniform sampler2D uDye;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
uniform vec3 uBg;
uniform vec3 uInk;
uniform bool uShowVelocity;
out vec4 outColor;

void main() {
  if (uShowVelocity) {
    // Direction as hue, speed as opacity: the classic flow-field colour wheel.
    vec2 v = texture(uVelocity, vUv).xy;
    float angle = atan(v.y, v.x);
    vec3 wheel = 0.5 + 0.5 * cos(angle + vec3(0.0, 2.0944, 4.1888));
    outColor = vec4(mix(uBg, wheel, clamp(length(v) * 0.012, 0.0, 1.0)), 1.0);
    return;
  }
  vec3 dye = texture(uDye, vUv).rgb;
  float l = length(texture(uDye, vUv - vec2(uTexel.x, 0.0)).rgb);
  float r = length(texture(uDye, vUv + vec2(uTexel.x, 0.0)).rgb);
  float b = length(texture(uDye, vUv - vec2(0.0, uTexel.y)).rgb);
  float t = length(texture(uDye, vUv + vec2(0.0, uTexel.y)).rgb);
  vec3 n = normalize(vec3(l - r, b - t, 0.6));
  float light = clamp(dot(n, normalize(vec3(-0.4, 0.5, 1.0))), 0.0, 1.0);

  // Dye is premultiplied colour: its magnitude is density, its direction is hue.
  float density = 1.0 - exp(-length(dye) * 1.6);
  vec3 hue = dye / (length(dye) + 1e-4) * 1.7320508;
  vec3 ink = mix(uInk, clamp(hue, 0.0, 1.0), 0.85);
  vec3 color = mix(uBg, ink * mix(0.82, 1.08, light), density);
  outColor = vec4(color, 1.0);
}`;

/** Dye-resolution multipliers, best first. The velocity grid scales by the square root. */
const QUALITY = [1, 0.7, 0.5, 0.35];

export interface FluidScene {
  params: FluidParams;
  /** Throws a ring of splats from the centre. */
  burst(): void;
  clear(): void;
  wake(): void;
  destroy(): void;
}

interface Pointer {
  x: number;
  y: number;
  dx: number;
  dy: number;
  moved: boolean;
  down: boolean;
  /** False until the first move after entering, so a re-entry doesn't fling the fluid. */
  inside: boolean;
}

export function createFluidScene(
  canvas: HTMLCanvasElement,
  params: FluidParams,
  { onStats }: { onStats?: (fps: number, grid: string) => void } = {},
): FluidScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const fmt = formats(gl);

  const passes = {
    splat: createPass(ctx, SPLAT),
    curl: createPass(ctx, CURL),
    vorticity: createPass(ctx, VORTICITY),
    divergence: createPass(ctx, DIVERGENCE),
    damp: createPass(ctx, DAMP),
    jacobi: createPass(ctx, JACOBI),
    project: createPass(ctx, PROJECT),
    advect: createPass(ctx, ADVECT),
    display: createPass(ctx, DISPLAY),
  };

  let quality = 0;
  let velocity: Swap | null = null;
  let dye: Swap | null = null;
  let pressure: Swap | null = null;
  let divergence: Target | null = null;
  let curl: Target | null = null;
  let aspect = 1;
  let palette: { bg: RGB; ink: RGB; hues: RGB[] } = { bg: [1, 1, 1], ink: [0, 0, 1], hues: [] };
  let hueIndex = 0;
  let quiet = 0; // seconds since the last splat: under reduced motion the loop sleeps after 1.5
  let idle = 0; // seconds since the visitor last touched the field: ambient motion starts at 2.5
  const phase = Math.random() * 10;
  const pointer: Pointer = { x: 0, y: 0, dx: 0, dy: 0, moved: false, down: false, inside: false };

  const allocate = (width: number, height: number) => {
    aspect = width / Math.max(height, 1);
    const grid = (base: number) => {
      const w = aspect >= 1 ? Math.round(base * aspect) : base;
      const h = aspect >= 1 ? base : Math.round(base / aspect);
      return [w, h] as const;
    };
    const scale = QUALITY[quality];
    const [sw, sh] = grid(Math.round(128 * Math.sqrt(scale)));
    const [dw, dh] = grid(Math.round(Math.min(720, Math.min(width, height)) * scale));
    for (const resource of [velocity, dye, pressure, divergence, curl]) resource?.release();
    velocity = createSwap(ctx, sw, sh, fmt.rg16f);
    pressure = createSwap(ctx, sw, sh, { ...fmt.r16f, filter: gl.NEAREST });
    divergence = createTarget(ctx, sw, sh, { ...fmt.r16f, filter: gl.NEAREST });
    curl = createTarget(ctx, sw, sh, { ...fmt.r16f, filter: gl.NEAREST });
    dye = createSwap(ctx, dw, dh, fmt.rgba16f);
    return `${sw}×${sh} / ${dw}×${dh}`;
  };

  const nextColor = (): RGB => {
    const hue = palette.hues[hueIndex++ % palette.hues.length] ?? palette.ink;
    return [hue[0] * 0.9, hue[1] * 0.9, hue[2] * 0.9];
  };

  const splat = (x: number, y: number, dx: number, dy: number, color: RGB, scale = 1) => {
    if (!velocity || !dye) return;
    const radius = (params.radius / 100) * scale * Math.max(aspect, 1);
    passes.splat.run(velocity.write, {
      uTarget: velocity.read,
      uPoint: [x, y],
      uValue: [dx, dy, 0],
      uRadius: radius,
      uAspect: aspect,
    });
    velocity.swap();
    passes.splat.run(dye.write, {
      uTarget: dye.read,
      uPoint: [x, y],
      uValue: color,
      uRadius: radius,
      uAspect: aspect,
    });
    dye.swap();
    quiet = 0;
  };

  const step = (dt: number) => {
    if (!velocity || !dye || !pressure || !divergence || !curl) return;
    const texel = velocity.read.texel;

    passes.curl.run(curl, { uVelocity: velocity.read, uTexel: texel });
    passes.vorticity.run(velocity.write, {
      uVelocity: velocity.read,
      uCurl: curl,
      uTexel: texel,
      uStrength: params.curl,
      uDt: dt,
    });
    velocity.swap();

    passes.divergence.run(divergence, { uVelocity: velocity.read, uTexel: texel });

    // Warm start: last frame's pressure, damped, converges in far fewer iterations.
    passes.damp.run(pressure.write, { uPressure: pressure.read, uValue: 0.8 });
    pressure.swap();
    for (let i = 0; i < params.iterations; i++) {
      passes.jacobi.run(pressure.write, {
        uPressure: pressure.read,
        uDivergence: divergence,
        uTexel: texel,
      });
      pressure.swap();
    }

    passes.project.run(velocity.write, {
      uPressure: pressure.read,
      uVelocity: velocity.read,
      uTexel: texel,
    });
    velocity.swap();

    passes.advect.run(velocity.write, {
      uVelocity: velocity.read,
      uSource: velocity.read,
      uTexel: texel,
      uDt: dt,
      uDissipation: 0.2,
    });
    velocity.swap();

    passes.advect.run(dye.write, {
      uVelocity: velocity.read,
      uSource: dye.read,
      uTexel: texel,
      uDt: dt,
      uDissipation: params.fade,
    });
    dye.swap();
  };

  const ambient = (elapsed: number) => {
    // An idle field breathes: an emitter on a slow Lissajous path, its velocity the
    // path's analytic derivative, so the stream always flows along its own wake.
    const t = elapsed * 0.45 + phase;
    const x = 0.5 + Math.sin(t * 1.3) * 0.3;
    const y = 0.5 + Math.sin(t * 0.9 + 1.2) * 0.26;
    const dx = Math.cos(t * 1.3) * 1.3 * 0.3 * 700;
    const dy = Math.cos(t * 0.9 + 1.2) * 0.9 * 0.26 * 700;
    const [r, g, b] = palette.hues[Math.floor(t / 3) % palette.hues.length] ?? palette.ink;
    splat(x, y, dx, dy, [r * 0.12, g * 0.12, b * 0.12], 0.35);
  };

  let grid = "";
  let size = { width: 0, height: 0 };
  let slow = 0;
  let surface: Surface | null = null;
  surface = createSurface(canvas, {
    maxDpr: 1,
    resize({ width, height }) {
      size = { width, height };
      grid = allocate(width, height);
    },
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", accent: "--accent" });
      const ink = t.accent;
      palette = {
        bg: t.bg,
        ink,
        // Companions for the accent at fixed hue steps in OKLCh: one family, many voices.
        hues: [0, 38, -42, 74, -86, 120].map((deg) => rotateHue(ink, deg)),
      };
    },
    // Dynamic resolution: two slow samples in a row step the grids down a level.
    // Levels only go down: re-allocating discards the flow, so we don't oscillate.
    stats(fps) {
      slow = fps < 40 ? slow + 1 : 0;
      if (slow >= 2 && quality < QUALITY.length - 1) {
        quality += 1;
        slow = 0;
        grid = allocate(size.width, size.height);
      }
      onStats?.(fps, grid);
    },
    frame({ dt, elapsed, reduced }) {
      if (!velocity || !dye) return false;
      if (pointer.moved) {
        pointer.moved = false;
        splat(pointer.x, pointer.y, pointer.dx * 6000, pointer.dy * 6000, nextColor());
      }
      quiet += dt;
      idle += dt;
      if (!reduced && idle > 2.5 && !pointer.down) ambient(elapsed);
      step(reduced ? 1 / 60 : dt);
      passes.display.run(null, {
        uDye: dye.read,
        uVelocity: velocity.read,
        uTexel: dye.read.texel,
        uBg: palette.bg,
        uInk: palette.ink,
        uShowVelocity: params.showVelocity,
      });
      // Under reduced motion the flow runs only while it's being stirred, then settles.
      return !reduced || quiet < 1.5;
    },
  });

  const local = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, 1 - (event.clientY - rect.top) / rect.height];
  };
  const onMove = (event: PointerEvent) => {
    const [x, y] = local(event);
    if (pointer.inside && (event.pointerType === "mouse" || pointer.down)) {
      pointer.dx = x - pointer.x;
      pointer.dy = y - pointer.y;
      pointer.moved = pointer.dx !== 0 || pointer.dy !== 0;
      idle = 0;
    }
    pointer.inside = true;
    pointer.x = x;
    pointer.y = y;
    surface?.wake();
  };
  const onDown = (event: PointerEvent) => {
    const [x, y] = local(event);
    pointer.down = true;
    pointer.inside = true;
    idle = 0;
    pointer.x = x;
    pointer.y = y;
    splat(x, y, 0, 0, nextColor(), 1.6);
    surface?.wake();
  };
  const onUp = () => {
    pointer.down = false;
  };
  const onLeave = () => {
    pointer.inside = false;
    pointer.moved = false;
  };

  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("pointerup", onUp);

  return {
    params,
    burst() {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        splat(
          0.5 + Math.cos(a) * 0.04,
          0.5 + Math.sin(a) * 0.04,
          Math.cos(a) * 1400,
          Math.sin(a) * 1400,
          nextColor(),
        );
      }
      surface?.wake();
    },
    clear() {
      if (velocity && dye) {
        for (const pair of [velocity, dye, pressure!]) {
          for (const target of [pair.read, pair.write]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
        }
      }
      quiet = 0;
      surface?.wake();
    },
    wake() {
      quiet = 0;
      surface?.wake();
    },
    destroy() {
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerup", onUp);
      surface?.destroy();
      ctx.dispose();
    },
  };
}
