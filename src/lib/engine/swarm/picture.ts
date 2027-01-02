/**
 * What the swarm looks like. Every grain is a round dot in ink. Every way is a fine line with a
 * colour for each direction, and bright where the grain has just been. The GPU knows both ends of
 * every way, and is only told how far along everybody is.
 */
import { createGL, createInstances, createPass, createProgram, give } from "../gl";
import type { Palette } from "../stage";

/** How large the stage is, in its own units. All of it is always to be seen. */
export const STAGE = { width: 1000, height: 620 } as const;
/** How thick a way is drawn, in pixels of the screen. */
const THIN = 1.1;
/** How much of its way a grain leaves bright behind itself. */
const TAIL = 0.3;
/** So much of its room a grain fills across: they lie close, and do not touch. */
const FULL = 0.86;

const COMMON = /* glsl */ `#version 300 es
layout(location = 0) in vec4 iEnds;
uniform vec2 uScale;
uniform float uAlong;
vec2 seen(vec2 at) {
  return (at - vec2(${STAGE.width / 2}.0, ${STAGE.height / 2}.0)) * uScale * vec2(1.0, -1.0);
}`;

const GRAIN_VERTEX = /* glsl */ `${COMMON}
uniform float uRadius, uPixel;
out vec2 vAt;
flat out float vSoft;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float wide = uRadius + uPixel;
  vAt = corner * wide / uRadius;
  vSoft = uPixel / uRadius;
  gl_Position = vec4(seen(mix(iEnds.xy, iEnds.zw, uAlong) + corner * wide), 0.0, 1.0);
}`;
const GRAIN_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
flat in float vSoft;
uniform vec3 uInk;
out vec4 outColor;
void main() {
  float cover = clamp((1.0 - length(vAt)) / vSoft + 0.5, 0.0, 1.0);
  outColor = vec4(uInk * cover, cover);
}`;

const WAY_VERTEX = /* glsl */ `${COMMON}
uniform float uWide;
uniform vec2 uCanvas;
out float vGone;
flat out float vTurn;
void main() {
  vec2 a = seen(iEnds.xy), b = seen(iEnds.zw);
  vec2 along = (b - a) * uCanvas;
  float far = length(along);
  vec2 aside = far > 1e-4 ? vec2(-along.y, along.x) / far : vec2(0.0);
  vGone = float(gl_VertexID & 1);
  vTurn = atan(along.y, along.x);
  float side = float(gl_VertexID >> 1) * 2.0 - 1.0;
  gl_Position = vec4(mix(a, b, vGone) + side * uWide * aside / uCanvas, 0.0, 1.0);
}`;
const WAY_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in float vGone;
flat in float vTurn;
uniform float uAlong, uDark, uRest, uGoing;
out vec4 outColor;
void main() {
  // Round the compass, and round the colours. On light paper they are as dark as ink can be read.
  // Words lie down, and so do most ways: a little up or down makes more of a difference there.
  vec3 hue = 0.5 + 0.5 * cos(vTurn + 0.8 * sin(2.0 * vTurn) + vec3(0.4, 2.5, 4.4));
  vec3 colour = mix(vec3(0.78, 0.56, 0.74) * hue * hue, 0.25 + 0.75 * hue, uDark);
  float behind = uAlong - vGone;
  float tail = behind >= 0.0 ? exp(-behind / ${TAIL.toFixed(2)}) : 0.0;
  float much = uRest + uGoing * (0.1 + 0.9 * tail);
  outColor = vec4(colour * much, much * mix(1.0, 0.35, uDark));
}`;

const PAPER = /* glsl */ `#version 300 es
precision highp float;
uniform vec3 uPaper;
out vec4 outColor;
void main() { outColor = vec4(uPaper, 1.0); }`;

interface Scene {
  /** How far everybody is along their way, from 0 to 1. */
  along: number;
  /** How much of the stage every grain has for itself now. */
  room: number;
  /** How well all ways are seen, and how well those that somebody goes. */
  rest: number;
  going: number;
}

export function createPicture(canvas: HTMLCanvasElement) {
  const ctx = createGL(canvas, { antialias: true });
  const { gl } = ctx;
  const paper = createPass(ctx, PAPER);
  const grain = createProgram(ctx, GRAIN_VERTEX, GRAIN_FRAGMENT);
  const way = createProgram(ctx, WAY_VERTEX, WAY_FRAGMENT);
  const ends = createInstances(ctx, [4]);
  let count = 0;

  return {
    /** Both ends of every way: x and y of the grain, and of the place it goes to. */
    set(all: Float32Array) {
      count = all.length / 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, ends.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, all, gl.DYNAMIC_DRAW);
    },
    draw({ along, room, rest, going }: Scene, palette: Palette) {
      const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
      const each = Math.min(width / STAGE.width, height / STAGE.height);
      const common = {
        ...palette,
        uScale: [(2 * each) / width, (2 * each) / height],
        uAlong: along,
        uCanvas: [width, height],
      };
      const ratio = width / canvas.clientWidth;
      paper.run(null, { ...palette });
      if (!count) return;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(ends.vao);
      if (rest + going > 0.001) {
        way.use();
        give(gl, way, { ...common, uWide: THIN * ratio, uRest: rest, uGoing: going });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      }
      grain.use();
      const radius = FULL * Math.sqrt(room / (2 * Math.sqrt(3)));
      give(gl, grain, { ...common, uRadius: radius, uPixel: 1 / each });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    destroy: () => ctx.dispose(),
  };
}
