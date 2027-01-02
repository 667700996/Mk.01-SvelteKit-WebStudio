/**
 * What the dish looks like: the catalyst stands up like a bead of glaze, lit from the upper left.
 * Around it the food is eaten up, and where it grows at this moment it is bright.
 */
import { createInstances, createPass, createProgram, give, type GLContext } from "../gl";
import type { Palette } from "../stage";
import type { GpuDish } from "./dish";
import { SEEN } from "./recipe";
import type { Seed } from "./seeds";

/** A change of so much in one step shines as bright as it can. */
const QUICK = 0.004;
/** How thick a seed is drawn, in cells. */
const MARK = 0.45;

/** Smooth between the cells, slopes and all: a cubic B-spline over four by four of them. */
const SPLINE = /* glsl */ `
vec4 weights(float t) {
  float s = 1.0 - t;
  return vec4(s * s * s, 4.0 - 3.0 * t * t * (2.0 - t), 4.0 - 3.0 * s * s * (2.0 - s), t * t * t) / 6.0;
}
vec4 slopes(float t) {
  float s = 1.0 - t;
  return vec4(-0.5 * s * s, 1.5 * t * t - 2.0 * t, 2.0 * s - 1.5 * s * s, 0.5 * t * t);
}
/** Food, catalyst, and how steep the catalyst is across and down. */
vec4 smoothed(sampler2D sheet, vec2 cell) {
  vec2 corner = floor(cell), t = cell - corner;
  vec4 wx = weights(t.x), wy = weights(t.y), sx = slopes(t.x), sy = slopes(t.y);
  ivec2 last = textureSize(sheet, 0) - 1;
  vec4 sum = vec4(0.0);
  for (int y = 0; y < 4; y++)
    for (int x = 0; x < 4; x++) {
      vec2 v = texelFetch(sheet, clamp(ivec2(corner) + ivec2(x - 1, y - 1), ivec2(0), last), 0).rg;
      sum += vec4(v * wx[x] * wy[y], v.g * sx[x] * wy[y], v.g * wx[x] * sy[y]);
    }
  return sum;
}`;

const LOOK = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uNow, uBefore;
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark;
in vec2 vUv;
out vec4 outColor;
${SPLINE}
void main() {
  vec2 cell = vec2(vUv.x, 1.0 - vUv.y) * vec2(textureSize(uNow, 0)) - 0.5;
  vec4 here = smoothed(uNow, cell);
  float grows = clamp((here.g - smoothed(uBefore, cell).g) / ${QUICK}, 0.0, 1.0);
  float soft = max(fwidth(here.g), 1e-4);
  float body = smoothstep(${SEEN} - soft, ${SEEN} + soft, here.g);

  // The height of the bead: round at its rim, and flat on top.
  float high = sqrt(clamp(here.g - 0.5 * ${SEEN}, 0.0, 1.0));
  vec3 normal = normalize(vec3(-here.ba * 2.6 / max(high, 0.2), 1.0));
  vec3 light = normalize(vec3(-0.45, -0.7, 0.75));
  float lit = clamp(dot(normal, light), 0.0, 1.0);
  float shine = pow(clamp(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 40.0);

  float eaten = clamp(1.0 - here.r, 0.0, 1.0);
  vec3 dish = mix(uPaper, mix(uInk, uAccent, 0.55), mix(0.16, 0.24, uDark) * smoothstep(0.0, 0.75, eaten));
  vec3 bead = mix(uInk * mix(0.9, 0.62, uDark), uInk, lit);
  bead = mix(bead, uAccent, 0.85 * grows);
  vec3 colour = mix(dish, bead, body);
  colour += body * shine * mix(0.5, 0.35, uDark);
  outColor = vec4(colour, 1.0);
}`;

const SEED_VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec4 iLine;
uniform vec2 uDish;
uniform float uThick;
out vec2 vAt;
flat out float vLong;
void main() {
  vec2 a = iLine.xy, way = iLine.zw - a;
  float far = length(way);
  vec2 along = far > 1e-5 ? way / far : vec2(1.0, 0.0);
  float wide = uThick * 2.0;
  vAt = vec2(mix(-wide, far + wide, float(gl_VertexID & 1)), mix(-wide, wide, float(gl_VertexID >> 1)));
  vLong = far;
  vec2 cell = a + along * vAt.x + vec2(-along.y, along.x) * vAt.y + 0.5;
  gl_Position = vec4((cell / uDish * 2.0 - 1.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`;
const SEED_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
flat in float vLong;
uniform float uThick, uClear;
uniform vec3 uAccent;
out vec4 outColor;
void main() {
  float away = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLong), vAt.y));
  float soft = fwidth(away);
  float cover = uClear - uClear * smoothstep(uThick - soft, uThick + soft, away);
  outColor = vec4(uAccent * cover, cover);
}`;

export function createPicture(ctx: GLContext) {
  const { gl } = ctx;
  const look = createPass(ctx, LOOK);
  const marks = createProgram(ctx, SEED_VERTEX, SEED_FRAGMENT);
  const lines = createInstances(ctx, [4]);
  return (
    dish: GpuDish,
    { seeds, clear }: { seeds: readonly Seed[]; clear: number },
    palette: Palette,
  ) => {
    const { now, before } = dish.state;
    look.run(null, { ...palette, uNow: now, uBefore: before });
    if (!seeds.length) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, lines.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(seeds.flat()), gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(lines.vao);
    marks.use();
    give(gl, marks, { ...palette, uDish: [dish.width, dish.height], uThick: MARK, uClear: clear });
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, seeds.length);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  };
}
