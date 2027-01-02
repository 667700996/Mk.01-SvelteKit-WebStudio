/** Draws the marbles: every one a ball in the light, with a soft shadow, in one call for all. */
import type { RGB } from "../color";
import { createProgram, give, type GLContext } from "../gl";
import type { Palette } from "../stage";
import { HIGH, WIDE, type Rect } from "./layout";

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPlace;
layout(location = 1) in float aStrayed;
uniform vec2 uScale, uShift;   // from radii to the picture
uniform float uShadow;
out vec2 vOn;
flat out float vStrayed;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vOn = corner * mix(1.12, 2.1, uShadow);
  vStrayed = aStrayed;
  vec2 at = aPlace + vOn + uShadow * vec2(0.45, -0.75);
  gl_Position = vec4(at * uScale + uShift, 0.0, 1.0);
}`;
/** The box: a line round it, a little outside of where marbles turn back. */
const EDGE = /* glsl */ `#version 300 es
uniform vec2 uScale, uShift, uBox;
void main() {
  vec2 at = vec2(gl_VertexID == 1 || gl_VertexID == 2, gl_VertexID > 1) * uBox;
  gl_Position = vec4(at * uScale + uShift, 0.0, 1.0);
}`;
const LINE = /* glsl */ `#version 300 es
precision highp float;
uniform vec3 uLine;
out vec4 o;
void main() { o = vec4(uLine, 1.0); }`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vOn;
flat in float vStrayed;
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark, uShadow;
out vec4 o;
void main() {
  float r = length(vOn);
  if (uShadow > 0.5) {
    float deep = smoothstep(2.05, 0.4, r);
    o = vec4(vec3(0), deep * deep * mix(0.2, 0.5, uDark));
    return;
  }
  float edge = fwidth(r);
  float cover = 1.0 - smoothstep(0.98 - edge, 0.98 + 0.4 * edge, r);
  if (cover <= 0.0) discard;
  vec3 n = vec3(vOn, sqrt(max(0.0, 1.0 - min(1.0, r * r))));
  vec3 sun = normalize(vec3(-0.45, 0.7, 0.75));
  float lit = max(0.0, dot(n, sun));
  float shine = pow(max(0.0, dot(n, normalize(sun + vec3(0, 0, 1)))), 60.0);
  // From the first that an eye could see to most of a radius.
  vec3 own = mix(uInk, uAccent, smoothstep(0.05, 0.6, vStrayed));
  vec3 color = uDark > 0.5
    ? own * (0.24 + 0.72 * lit) + 0.25 * shine
    : mix(own * 0.82, vec3(1), 0.05 + 0.2 * lit) + 0.45 * shine;
  o = vec4(color, cover);
}`;

interface Balls {
  /** x, y, x, y … in radii, and how far each has strayed, from 0 to 1. */
  lay(places: Float32Array, strayed: Float32Array | null): void;
  /** `box` lies in a picture of `width` by `height`, all in the same pixels. */
  draw(palette: Palette & { uLine: RGB }, box: Rect, width: number, height: number): void;
}

export function createBalls(ctx: GLContext): Balls {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const edge = createProgram(ctx, EDGE, LINE);
  const [vao, none] = [gl.createVertexArray(), gl.createVertexArray()];
  const [placeBuffer, strayBuffer] = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  for (const [slot, buffer, size] of [
    [0, placeBuffer, 2],
    [1, strayBuffer, 1],
  ] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(slot, 1);
  }
  gl.bindVertexArray(null);
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteVertexArray(none);
    gl.deleteBuffer(placeBuffer);
    gl.deleteBuffer(strayBuffer);
  });
  let count = 0;

  return {
    lay(places, strayed) {
      count = places.length / 2;
      gl.bindBuffer(gl.ARRAY_BUFFER, placeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, places, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, strayBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, strayed ?? new Float32Array(count), gl.DYNAMIC_DRAW);
    },
    draw(palette, box, width, height) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(...palette.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const own = {
        ...palette,
        uScale: [(2 * box.width) / WIDE / width, (2 * box.height) / HIGH / height],
        uShift: [(2 * box.left) / width - 1, 1 - (2 * (box.top + box.height)) / height],
        uBox: [WIDE, HIGH],
      };
      edge.use();
      give(gl, edge, own);
      gl.bindVertexArray(none);
      gl.drawArrays(gl.LINE_LOOP, 0, 4);
      program.use();
      gl.bindVertexArray(vao);
      for (const uShadow of [1, 0]) {
        give(gl, program, { ...own, uShadow });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
  };
}
