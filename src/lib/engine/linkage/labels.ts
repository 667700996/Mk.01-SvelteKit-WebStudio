/** Numbers on the paper: upright and sharp like the page's own, but hidden by whatever stands over them. */
import { createInstances, createProgram, type GLContext, give, uploadTexture } from "../gl";
import type { Point } from "../ground/planar";
import type { Palette } from "../stage";
import { type Camera, lensOf, SEEN } from "../view";
import { over } from "./ink";

/** In pixels of the page: how high the numbers are written, and half of the round patch under each. */
const WRITTEN = 12;
export const PATCH = 9;
/** Millimetres over the paper, so that it does not show through. Every bar is much higher. */
const LIFT = 2;

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aSpot;     // where on the paper, and which number
uniform vec2 uScreen;
uniform float uHalf, uMany, uMillimetres;
const float LIFT = ${LIFT.toFixed(1)};
${SEEN}
out vec2 vAt, vUv;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec4 at = seen(vec3(aSpot.xy, 0.2));
  // It looks at the viewer, but lies as deep as the paper under it, or its lower half would be in there.
  vec2 off = (corner * 2.0 - 1.0) * uHalf * uMillimetres;
  vec2 right = vec2(uLook[0].x, uLook[1].x), up = vec2(uLook[0].y, uLook[1].y);
  vec4 under = seen(vec3(aSpot.xy + off.x * right + off.y * up / dot(up, up), LIFT));
  // To whole pixels, or the numbers would be blurred.
  vec2 place = (floor((at.xy / at.w * 0.5 + 0.5) * uScreen) + (corner * 2.0 - 1.0) * uHalf) / uScreen;
  gl_Position = vec4(place * 2.0 - 1.0, under.z / under.w, 1.0);
  vAt = corner * 2.0 - 1.0;
  vUv = vec2((aSpot.z + corner.x) / uMany, 1.0 - corner.y);
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uSigns;
uniform vec3 uInk, uPage;
in vec2 vAt, vUv;
out vec4 o;
void main() {
  float sign_ = texture(uSigns, vUv).a;
  float patch_ = 0.85 * (1.0 - smoothstep(0.6, 1.0, length(vAt)));
  o = vec4(uInk * sign_ + uPage * patch_ * (1.0 - sign_), sign_ + patch_ * (1.0 - sign_));
}`;

/** Numbers from one to so many. `fresh` is called when the page's font has come, and they look better. */
export function createLabels(
  ctx: GLContext,
  canvas: HTMLCanvasElement,
  many: number,
  fresh: () => void,
) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const { vao, buffer } = createInstances(ctx, [3]);
  const signs = Array.from({ length: many }, (_, i) => String(i + 1));
  const fontOf = (px: number) =>
    `500 ${px}px ${getComputedStyle(canvas).getPropertyValue("--font-mono") || "monospace"}`;
  let written: { half: number; texture: WebGLTexture; release(): void } | null = null;
  const write = (half: number) => {
    written?.release();
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = [2 * half * many, 2 * half];
    const g = sheet.getContext("2d")!;
    g.font = fontOf((WRITTEN * half) / PATCH);
    g.textAlign = "center";
    g.textBaseline = "middle";
    signs.forEach((sign, i) => g.fillText(sign, (2 * i + 1) * half, half));
    written = { half, ...uploadTexture(ctx, sheet) };
  };
  void document.fonts.load(fontOf(WRITTEN), signs.join("")).then(() => {
    if (!written) return;
    written.release();
    written = null;
    fresh();
  });
  ctx.track(() => written?.release());

  return {
    draw(camera: Camera, { uInk }: Palette, page: readonly number[], spots: readonly Point[]) {
      const half = Math.round((PATCH * canvas.width) / canvas.clientWidth);
      if (written?.half !== half) write(half);
      program.use();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      const numbers = Float32Array.from(spots.flatMap(([x, y], i) => [x, y, i]));
      gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, written!.texture);
      gl.uniform1i(program.uniforms.uSigns, 0);
      const uScreen = [canvas.width, canvas.height];
      give(gl, program, {
        ...lensOf(camera),
        uScreen,
        uHalf: half,
        uMillimetres: (2 * camera.view[0]) / canvas.height,
        uMany: many,
        uInk,
        uPage: page,
      });
      over(gl, () => {
        gl.bindVertexArray(vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, spots.length);
      });
    },
  };
}
