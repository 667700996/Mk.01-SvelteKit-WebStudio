/** How cells look: each a dome with a wall and a nucleus, in a shade of what it holds besides. */
import { mixOklab, readTokens, type RGB } from "../color";
import { createPass, type GLContext, type Stack } from "../gl";

/** Cells of room between two dishes. */
const GAP = 3;

const DISPLAY = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uState;
uniform vec3 uFrame;     // where the first cell lies, in pixels, and the size of a cell
uniform vec2 uDish;      // cells in a dish
uniform vec2 uShown;     // dishes across and upwards on the screen; in the texture, two across
uniform float uYoung;    // one just after planting, zero later
uniform vec3 uBg, uLow, uMid, uHigh, uFg;
out vec4 outColor;

vec2 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}

void main() {
  vec2 g = (gl_FragCoord.xy - uFrame.xy) / uFrame.z;
  vec2 room = uDish + ${GAP.toFixed(1)};
  vec2 which = uShown.x > 1.0 ? floor(g / room) : vec2(0.0);
  vec2 l = g - which * room;
  int dish = int(which.x) + int(which.y) * int(uShown.x);
  ivec2 base = ivec2(dish % 2, dish / 2) * ivec2(uDish);
  vec3 color = uBg;

  // The nearest cell and the one after it, the solid ones reaching further.
  vec2 at = floor(l);
  float first = 9.0, second = 9.0;
  vec4 cell = vec4(0.0);
  vec2 away = vec2(0.0), id = vec2(0.0);
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      vec2 c = at + vec2(x, y);
      if (any(lessThan(c, vec2(0.0))) || any(greaterThanEqual(c, uDish))) continue;
      vec4 s = texelFetch(uState, ivec3(base + ivec2(c), 0), 0);
      float solid = clamp(s.x, 0.0, 1.0);
      vec2 middle = c + 0.5 + 0.34 * (hash(c) - 0.5) * 2.0 * 0.9 + 0.07 * tanh(s.zw);
      vec2 to = l - middle;
      float d = length(to) - 0.3 * solid;
      if (d < first) { second = first; first = d; cell = s; away = to; id = c; }
      else if (d < second) second = d;
    }

  if (first < 8.0) {
    float solid = smoothstep(0.1, 0.75, cell.x);
    float px = 1.0 / uFrame.z;
    float fine = smoothstep(3.0, 7.0, uFrame.z);
    // What the cell holds besides decides its shade, so parts of a letter tell themselves apart.
    float shade = 0.5 + 0.5 * tanh(0.8 * cell.y + 0.35 * cell.z);
    vec3 ink = shade < 0.5 ? mix(uLow, uMid, shade * 2.0) : mix(uMid, uHigh, shade * 2.0 - 1.0);
    float r = length(away);
    // A dome, lit from above on the left.
    float light = 1.0 + fine * (0.22 * dot(away, normalize(vec2(-0.6, 0.8))) / 0.6 - 0.3 * r * r);
    float wall = mix(1.0, smoothstep(0.02, 0.09 + 1.5 * px, second - first), fine);
    float nucleus = fine * (1.0 - smoothstep(0.13, 0.13 + 1.6 * px, length(away - 0.07 * (hash(id + 7.0) - 0.5))));
    vec3 body = ink * light;
    body = mix(body, mix(uBg, uLow, 0.4) , 0.55 * nucleus);
    color = mix(color, body, solid * mix(0.25, 1.0, wall));
    // Empty places are marked, faintly: this is where cells may go.
    float dot_ = fine * (1.0 - smoothstep(0.05, 0.05 + 1.5 * px, r));
    color = mix(color, uFg, 0.13 * dot_ * (1.0 - solid));
    // The cells it all begins from.
    float ring = (1.0 - smoothstep(0.0, 2.0 * px, abs(r - 0.75 + 0.35 * uYoung) - 0.05)) * uYoung;
    color = mix(color, uMid, ring * step(0.5, cell.x));
  }
  outColor = vec4(color, 1.0);
}`;

type Colors = Record<"uBg" | "uLow" | "uMid" | "uHigh" | "uFg", RGB>;

/** Where a dish lies on the canvas, in its own pixels, and the size of a cell. */
export interface Place {
  left: number;
  low: number;
  size: number;
}

export function createLook(ctx: GLContext) {
  const { gl } = ctx;
  const display = createPass(ctx, DISPLAY);
  let colors: Colors | null = null;
  return {
    theme(canvas: HTMLCanvasElement) {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      colors = {
        uBg: t.bg,
        uLow: mixOklab(t.bg, t.accent, 0.62),
        uMid: t.accent,
        uHigh: mixOklab(t.accent, t.fg, 0.6),
        uFg: t.fg,
      };
    },
    clear() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(...(colors?.uBg ?? [0, 0, 0]), 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    /** Draws dishes side by side into a band of the canvas, as large as they fit. */
    draw(
      state: Stack,
      dish: readonly [width: number, height: number],
      shown: readonly [across: number, up: number],
      bottom: number,
      high: number,
      young: number,
    ): Place {
      const wide = gl.drawingBufferWidth;
      const across = shown[0] * dish[0] + (shown[0] - 1) * GAP;
      const up = shown[1] * dish[1] + (shown[1] - 1) * GAP;
      const size = Math.min((wide * 0.95) / across, (high * 0.95) / up);
      const left = (wide - size * across) / 2;
      const low = bottom + (high - size * up) / 2;
      display.run(
        null,
        {
          uState: state,
          uFrame: [left, low, size],
          uDish: dish,
          uShown: shown,
          uYoung: young,
          ...colors!,
        },
        [Math.floor(left), Math.floor(low), Math.ceil(size * across) + 1, Math.ceil(size * up) + 1],
      );
      return { left, low, size };
    },
  };
}
