/**
 * Sparks that leap from one place on the paper to another and stay there as a dot: one for every answer
 * that has arrived. They tell what the search is doing while there is no machine to be seen yet.
 */
import type { RGB } from "../color";
import { createProgram, type GLContext, give } from "../gl";
import type { Point } from "../ground/planar";
import { type Camera, lensOf, SEEN } from "../view";

/** Seconds that a spark is on its way. */
export const LEAP = 0.9;

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec4 aWay;
layout(location = 1) in vec3 aWhen;     // when it leaps, how warm it is, how large
uniform vec2 uScreen;
uniform float uNow, uSize;
${SEEN}
out vec2 vAt;
out float vLong, vWarm, vGoing, vWide;
vec3 placeAt(float t) {
  float s = t * t * (3.0 - 2.0 * t);
  return vec3(mix(aWay.xy, aWay.zw, s), 0.3 + 0.45 * distance(aWay.xy, aWay.zw) * s * (1.0 - s));
}
void main() {
  float t = clamp((uNow - aWhen.x) / ${LEAP.toFixed(2)}, 0.0, 1.0);
  vGoing = uNow < aWhen.x ? 0.0 : 1.0;
  vWarm = mix(1.0, aWhen.y, t * t);
  vec4 head = seen(placeAt(t)), tail = seen(placeAt(max(0.0, t - 0.09)));
  vec2 along = (head.xy / head.w - tail.xy / tail.w) * uScreen * 0.5;
  vLong = length(along);
  along = vLong > 1e-3 ? along / vLong : vec2(1.0, 0.0);
  vWide = uSize * aWhen.z * (1.0 + 0.8 * (1.0 - t));
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float reach = 3.0 * vWide;
  vAt = vec2(corner.x * reach + (corner.x > 0.0 ? 0.0 : -vLong), corner.y * reach);
  vec2 off = along * vAt.x + vec2(-along.y, along.x) * vAt.y;
  gl_Position = head + vec4(off * 2.0 / uScreen * head.w, 0.0, 0.0);
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
in float vLong, vWarm, vGoing, vWide;
uniform vec3 uInk, uAccent;
uniform float uThere, uDark;
out vec4 o;
void main() {
  float back = clamp(-vAt.x, 0.0, vLong);
  float off = length(vAt + vec2(back, 0.0));
  float dot_ = 1.0 - smoothstep(vWide - 0.7, vWide + 0.7, off);
  float glow = exp(-2.2 * off / vWide) * mix(0.25, 0.5, uDark) * (0.3 + 0.7 * vWarm);
  float fade = 1.0 - 0.85 * back / max(vLong, 1.0);
  float a = min(1.0, dot_ * mix(0.5, 1.0, vWarm) + glow) * fade * uThere * vGoing;
  o = vec4(mix(uInk, uAccent, vWarm), 1.0) * a;
}`;

const NUMBERS = 7;

export interface Spark {
  from: Point;
  to: Point;
  /** Seconds, on the clock that `draw` goes by. */
  at: number;
  /** From the colour of the ink to that of the page, from 0 to 1. */
  warm: number;
  size: number;
}

/** As many as there can ever be are kept room for. */
export function createStars(ctx: GLContext, most: number) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const [vao, buffer] = [gl.createVertexArray()!, gl.createBuffer()];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, 4 * NUMBERS * most, gl.DYNAMIC_DRAW);
  for (const [at, size] of [4, 3].entries()) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 4 * NUMBERS, 16 * at);
    gl.vertexAttribDivisor(at, 1);
  }
  gl.bindVertexArray(null);
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
  });
  let count = 0;
  let last = -Infinity;
  return {
    clear() {
      count = 0;
      last = -Infinity;
    },
    add(sparks: readonly Spark[]) {
      const some = sparks.slice(0, most - count);
      if (!some.length) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const numbers = some.flatMap(({ from, to, at, warm, size }) => [
        ...from,
        ...to,
        at,
        warm,
        size,
      ]);
      gl.bufferSubData(gl.ARRAY_BUFFER, 4 * NUMBERS * count, Float32Array.from(numbers));
      count += some.length;
      for (const { at } of some) last = Math.max(last, at + LEAP);
    },
    /** Whether any is still on its way. */
    going: (now: number) => now < last,
    draw(
      canvas: HTMLCanvasElement,
      camera: Camera,
      look: { now: number; size: number; there: number; ink: RGB; accent: RGB; dark: number },
    ) {
      if (!count || look.there <= 0) return;
      program.use();
      give(gl, program, {
        ...lensOf(camera),
        uScreen: [canvas.width, canvas.height],
        uNow: look.now,
        uSize: (look.size * canvas.width) / canvas.clientWidth,
        uThere: look.there,
        uInk: look.ink,
        uAccent: look.accent,
        uDark: look.dark,
      });
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
