/**
 * What is seen of it all: one ray for each pixel, or four, through both surfaces of the glass to
 * the table. It knows nothing of the word, only how much light fell where.
 */
import { createPass, createTarget, formats, type GLContext, type Target } from "../gl";
import type { Palette } from "../stage";
import type { Glass } from "./glass";
import type { Look } from "./look";

const VIEW = `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform sampler2D uSlope;
uniform vec3 uEye;
uniform vec3 uRight;
uniform vec3 uUp;
uniform vec3 uAhead;
uniform vec2 uField;
uniform float uShift; // of the picture's middle, upwards
uniform vec2 uPane;   // half its sides
uniform float uDistance;
uniform float uThick;
uniform float uIndex;
uniform float uSoft;  // half the width of the edge of a shadow, mm
uniform float uPixel; // the size of a pixel, mm
uniform vec2 uPixels; // and how many there are
uniform float uRays;  // to a pixel: 1 or 4
uniform float uDark;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uAccent;
in vec2 vUv;
out vec4 outColor;

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

/** What glass mirrors of light that falls on it straight. */
const float MIRROR = 0.04;
/** And what comes through two surfaces of it. */
const float THROUGH = 0.92;
/** The open table is a little darker than the page by day, so that there is room above it for the word. */
const float OPEN_DAY = 0.86;
/** What is left of the colour of the table where no light falls, by night. */
const float SHADE_NIGHT = 0.15;
/** How fast it gets dark where there is less light than on the open table, as a power: hard by day,
 * where the eye is used to brightness, and soft by night. Less light is never brighter. */
const float HARD_DAY = 8.0, HARD_NIGHT = 1.6;
/** And how fast it gets white where there is more. */
const float GLARE_DAY = 2.4, GLARE_NIGHT = 0.75;

/** Light on the table, against the open table's 1. */
float lit(vec2 p, float lod) {
  vec2 rim = uPane - abs(p);
  float under = smoothstep(-uSoft - uPixel, uSoft + uPixel, min(rim.x, rim.y));
  return mix(1.0, THROUGH * textureLod(uLight, p / uPane * 0.5 + 0.5, lod).r, under);
}

vec3 table(vec2 p) {
  float light = lit(p, 0.0);
  vec3 open = linear(uPaper) * mix(OPEN_DAY, 1.0, uDark), white = mix(vec3(1.0), linear(uInk), uDark);
  // By day a shadow is blue, for the sky still shines into it.
  vec3 shade = mix(mix(linear(uInk), linear(uAccent), 0.14), open * SHADE_NIGHT, uDark);
  vec3 color = mix(shade, open, pow(min(light, 1.0), mix(HARD_DAY, HARD_NIGHT, uDark)));
  float over = max(light - 1.0, 0.0);
  color = mix(color, white, 1.0 - exp(-mix(GLARE_DAY, GLARE_NIGHT, uDark) * pow(over, 1.15)));
  // Bright light spills a little, in the eye as in a lens.
  vec2 beside = max(abs(p) - uPane, 0.0);
  float spill = max(textureLod(uLight, clamp(p / uPane * 0.5 + 0.5, 0.02, 0.98), 5.0).r - 0.5, 0.0);
  return color + uDark * mix(linear(uAccent), white, 0.3) * 0.05 * spill * exp(-dot(beside, beside) / 60.0);
}

/** Where the window is, as a direction across and back from the table, and half of its size. */
const vec2 WINDOW = vec2(0.13, 0.46), PANES = vec2(0.19, 0.13);
/** What the glass mirrors: an even room with one window of four panes. */
vec3 room(vec3 d) {
  vec2 at = abs(d.xy - WINDOW);
  float window = smoothstep(PANES.x, PANES.x - 0.03, at.x) * smoothstep(PANES.y, PANES.y - 0.03, at.y);
  float bars = smoothstep(0.004, 0.012, at.x) * smoothstep(0.004, 0.012, at.y);
  return linear(uPaper) + window * bars * mix(1.0, 0.45, uDark);
}

/** Mirrored inside more often than this, light is given up. */
const int BOUNCES = 5;
/** How much of its colour the glass gives to light, for each millimetre. */
const float TINT = 0.006;

/** Leaves a box from inside: how far, and through which wall. */
float leave(vec3 o, vec3 d, vec3 low, vec3 high, out vec3 normal) {
  vec3 far = abs(mix(low, high, step(0.0, d)) - o) / (abs(d) + 1e-9);
  float t = min(far.x, min(far.y, far.z));
  normal = -sign(d) * vec3(equal(vec3(t), far));
  return t;
}

vec3 sight(vec3 ray) {
  vec3 low = vec3(-uPane, uDistance), high = vec3(uPane, uDistance + uThick);
  vec3 a = (low - uEye) / ray, b = (high - uEye) / ray;
  vec3 near = min(a, b), far = max(a, b);
  float enter = max(near.x, max(near.y, near.z)), exit = min(far.x, min(far.y, far.z));
  if (enter >= exit) return table((uEye + ray * (uEye.z / -ray.z)).xy);

  vec3 first = uEye + ray * enter, at = first;
  vec3 normal = -sign(ray) * vec3(equal(vec3(enter), near));
  float mirror = MIRROR + (1.0 - MIRROR) * pow(1.0 - dot(-ray, normal), 5.0);
  vec3 inside = refract(ray, normal, 1.0 / uIndex);
  // Light that never finds a way out has gone through a lot of glass.
  vec3 deep = mix(linear(uPaper), linear(uAccent), 0.35);
  vec3 through = deep;
  float path = 0.0;
  for (int bounce = 0; bounce < BOUNCES; bounce++) {
    vec3 wall;
    float t = leave(at, inside, low, high, wall);
    at += inside * t;
    path += t;
    if (wall.z > 0.5) {
      // The underside, which carries the relief.
      vec2 s = texture(uSlope, at.xy / uPane * 0.5 + 0.5).xy;
      wall = normalize(vec3(-s, 1.0));
    }
    vec3 beyond = refract(inside, wall, uIndex);
    if (dot(beyond, beyond) > 0.0) {
      through = beyond.z < -1e-3 ? table((at + beyond * (at.z / -beyond.z)).xy) : room(beyond);
      break;
    }
    inside = reflect(inside, wall);
  }
  // A thick piece of glass has a colour of its own.
  vec3 color = mix(deep, through, exp(-path * TINT));
  color = mix(color, room(reflect(ray, normal)), mirror);
  // The edges of the box, where two of its faces meet.
  vec3 rim = min(first - low, high - first) + abs(normal) * 1e3;
  float edge = 1.0 - smoothstep(0.35, 0.35 + 1.5 * uPixel, min(rim.x, min(rim.y, rim.z)));
  return mix(color, mix(linear(uInk), linear(uAccent), 0.3), 0.5 * edge);
}

void main() {
  // Up to four rays to a pixel, on a turned square.
  vec3 sum = vec3(0.0);
  for (float i = 0.0; i < uRays; i++) {
    vec2 off = i < 1.0 ? vec2(-0.125, -0.375) : i < 2.0 ? vec2(0.375, -0.125) : i < 3.0 ? vec2(0.125, 0.375) : vec2(-0.375, 0.125);
    vec2 screen = (vUv * 2.0 - 1.0 + off * 2.0 / uPixels) * uField + vec2(0.0, uShift);
    sum += min(sight(normalize(uAhead + screen.x * uRight + screen.y * uUp)), 1.0);
  }
  outColor = vec4(gamma(max(sum / uRays, 0.0)), 1.0);
}`;

interface Seen {
  light: Target;
  slope: Target;
  half: readonly [number, number];
  glass: Glass;
  distance: number;
  /** Millimetres by which the edge of a shadow is soft. */
  soft: number;
  palette: Palette;
  /** Rays to a pixel, and how much coarser the picture is than the stage. */
  rays: number;
  coarser: number;
}

export function createView(ctx: GLContext, canvas: HTMLCanvasElement) {
  const { gl } = ctx;
  const view = createPass(ctx, VIEW);
  /** Where a slow machine draws, to be stretched over the stage. */
  let sketch: Target | null = null;
  const sketchOf = (wide: number, tall: number) => {
    if (sketch?.width === wide && sketch.height === tall) return sketch;
    sketch?.release();
    return (sketch = createTarget(ctx, wide, tall, formats(gl).rgba8));
  };

  return {
    draw(
      { light, slope, half, glass, distance, soft, palette, rays, coarser }: Seen,
      look: (wide: number, tall: number) => Look,
    ) {
      const [wide, tall] = [Math.ceil(canvas.width / coarser), Math.ceil(canvas.height / coarser)];
      const on = coarser > 1 ? sketchOf(wide, tall) : null;
      view.run(on, {
        uLight: light,
        uSlope: slope,
        uPane: half,
        uDistance: distance,
        uThick: glass.thick,
        uIndex: glass.index,
        uSoft: soft,
        uRays: rays,
        uPixels: [wide, tall],
        ...look(wide, tall),
        ...palette,
      });
      if (!on) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, on.framebuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      const all = [0, 0, canvas.width, canvas.height] as const;
      gl.blitFramebuffer(0, 0, wide, tall, ...all, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    },
  };
}
