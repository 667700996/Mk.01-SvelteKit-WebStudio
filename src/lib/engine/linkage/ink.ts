/**
 * Thin lines on paper: each piece of a line is drawn as wide as the eye wants it, however far away. They
 * can go from one colour to another, and out over the edge of the paper until the mist takes them.
 */
import { createProgram, type GLContext, give } from "../gl";
import type { Point } from "../ground/planar";
import type { RGB } from "../color";
import { type Camera, lensOf, SEEN } from "../view";
import { MIST, type Mist } from "../gl/workshop";

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec4 aEnds;
layout(location = 1) in vec2 aLong;     // millimetres from the start, and its share of all lines
uniform vec2 uScreen;           // in pixels
uniform float uWidth;
${SEEN}
out vec2 vPlace;
out float vAcross, vLong, vShare;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec4 a = seen(vec3(aEnds.xy, 0.1)), b = seen(vec3(aEnds.zw, 0.1));
  vec2 along = (b.xy / b.w - a.xy / a.w) * uScreen;
  float size = length(along);
  along = size > 1e-6 ? along / size : vec2(1.0, 0.0);
  float half_ = 0.5 * uWidth + 1.0;
  vec2 off = vec2(-along.y, along.x) * (corner.y * 2.0 - 1.0) * half_;
  vec4 at = corner.x > 0.5 ? b : a;
  gl_Position = at + vec4(off * 2.0 / uScreen * at.w, 0.0, 0.0);
  vPlace = mix(aEnds.xy, aEnds.zw, corner.x);
  vAcross = (corner.y * 2.0 - 1.0) * half_;
  vShare = aLong.y;
  vLong = aLong.x + corner.x * distance(aEnds.xy, aEnds.zw);
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPlace;
in float vAcross, vLong, vShare;
uniform vec3 uTint, uTo;
uniform vec2 uPaperSize;
uniform vec4 uMist;
uniform float uWidth, uDark, uDash;
uniform bool uFree;
out vec4 o;
${MIST}
void main() {
  vec2 inside = uPaperSize - abs(vPlace);
  if (!uFree && min(inside.x, inside.y) < 0.0) discard;
  float cover = clamp(0.5 * uWidth + 0.5 - abs(vAcross), 0.0, 1.0);
  if (uDash > 0.0) cover *= step(fract(vLong / uDash), 0.55);
  if (uFree) cover *= 1.0 - misty(vPlace, uMist);
  o = vec4(mix(uTint, uTo, vShare), 1.0) * cover * uDark;
}`;

/** Lines that are kept together: from where to where, and how long it was up to there. */
export interface Lines {
  fill(paths: readonly { points: ArrayLike<number>; closed: boolean }[]): void;
  readonly count: number;
}
export interface Look {
  tint: RGB;
  /** The colour that the last of them has, if it is another. */
  to?: RGB;
  /** They do not end at the edge of the paper. */
  free?: boolean;
  /** In pixels of the page. */
  width: number;
  /** How dark the ink is. */
  dark: number;
  /** How long a dash and its gap are together, if it is a broken line. */
  dash?: number;
  /** How many pieces of it, if not all, and how many are left out before them. */
  count?: number;
  from?: number;
}

const NUMBERS = 6;

/** `paper`: half the width and height of the sheet. No ink gets past its edge. */
export function createInk(ctx: GLContext, paper: Point) {
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const kept = new WeakMap<Lines, { vao: WebGLVertexArrayObject; buffer: WebGLBuffer }>();
  /** Where the lines lie in their buffer, from the first one that is to be drawn. */
  const pointers = (buffer: WebGLBuffer, from: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [at, size] of [4, 2].entries())
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 4 * NUMBERS, 4 * (NUMBERS * from + 4 * at));
  };
  return {
    lines(): Lines {
      const [vao, buffer] = [gl.createVertexArray()!, gl.createBuffer()!];
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (const at of [0, 1]) {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribDivisor(at, 1);
      }
      pointers(buffer, 0);
      gl.bindVertexArray(null);
      ctx.track(() => {
        gl.deleteVertexArray(vao);
        gl.deleteBuffer(buffer);
      });
      let count = 0;
      const lines: Lines = {
        fill(paths) {
          const numbers = paths.flatMap(({ points, closed }, n) => {
            const share = n / Math.max(1, paths.length - 1);
            const steps = points.length / 2;
            let long = 0;
            return Array.from({ length: closed ? steps : steps - 1 }, (_, i) => {
              const j = (i + 1) % steps;
              const ends = [points[2 * i], points[2 * i + 1], points[2 * j], points[2 * j + 1]];
              const from = long;
              long += Math.hypot(ends[2] - ends[0], ends[3] - ends[1]);
              return [...ends, from, share];
            });
          });
          count = numbers.length;
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from(numbers.flat()), gl.DYNAMIC_DRAW);
        },
        get count() {
          return count;
        },
      };
      kept.set(lines, { vao, buffer });
      return lines;
    },

    /** Draws lines over what is there, behind whatever stands in front of the paper. */
    draw(
      canvas: HTMLCanvasElement,
      camera: Camera,
      mist: Mist,
      all: readonly (readonly [Lines, Look])[],
    ) {
      program.use();
      const uScreen = [canvas.width, canvas.height];
      give(gl, program, { ...lensOf(camera), uScreen, uPaperSize: paper, uMist: mist });
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const [lines, look] of all) {
        const { tint, to = tint, free = false, width, dark, dash = 0, from = 0 } = look;
        const count = Math.min(look.count ?? lines.count, lines.count - from);
        if (count <= 0 || dark <= 0) continue;
        give(gl, program, {
          uTint: tint,
          uTo: to,
          uFree: free,
          uWidth: width * (canvas.width / canvas.clientWidth),
          uDark: dark,
          uDash: dash,
        });
        const { vao, buffer } = kept.get(lines)!;
        gl.bindVertexArray(vao);
        pointers(buffer, from);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
