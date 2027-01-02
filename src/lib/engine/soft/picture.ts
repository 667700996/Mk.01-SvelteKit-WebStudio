/**
 * Letters of clear gel between two polarisers, with a lamp behind them. By day both let the same
 * light through, and the gel is clear where nothing pulls at it. By night they are crossed, and it
 * is black there.
 *
 * Round polarisers show how strong a pull is and not which way it goes. Between straight ones that
 * stand aslant, a pull along either does nothing: dark bands by night, and clear ones by day, that
 * wander when the letter moves.
 *
 * All of the metal stands behind the gel. Where two letters overlap, each takes its share of the
 * light by day, and adds its own by night. In truth the second would act on what the first has
 * done.
 */
import type { Mesh } from "../ground/mesh";
import {
  createGL,
  createInstances,
  createPass,
  createProgram,
  setUniform,
  uploadTexture,
} from "../gl";
import type { Palette } from "../stage";
import { BEHIND, BOWL, colours, GREEN } from "./light";
import { createDepths } from "./depths";
import type { Piece } from "./letters";
import { type Metal, railOf, type Rig } from "./rig";

/** The last colour of the table is for light that has fallen so many nanometres behind: a pale grey. */
const MOST = 80_000;
const STEPS = 4096;
/** Every curved triangle is drawn as so many rows of flat ones. */
const ROWS = 8;
/** Numbers that the shader gets for each: where it is, where it is written, and three bowls. */
const EACH = 24 + 3 * BOWL;

/** One letter as it is to be drawn: where its points are, and what pulls at its corners. */
export interface Shape {
  mesh: Mesh;
  at: Float32Array;
  apart: Float32Array;
}

/** Where a millimetre is on the canvas: the middle of it, and how many clip units one is. */
export interface Frame {
  middle: readonly [number, number];
  scale: readonly [number, number];
}

/** The corners of the flat triangles that a curved one is drawn as: how near to b, and to c. */
const SPOTS = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: 2 * (ROWS - row) - 1 }, (_, k) => {
    const across = k >> 1;
    return k % 2
      ? [across + 1, row, across + 1, row + 1, across, row + 1]
      : [across, row, across + 1, row, across, row + 1];
  }),
).flat(2);
const CORNERS = SPOTS.length / 2;

const GEL_VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec4 iP0;
layout(location = 1) in vec4 iP1;
layout(location = 2) in vec4 iP2;
layout(location = 3) in vec4 iR0;
layout(location = 4) in vec4 iR1;
layout(location = 5) in vec4 iR2;
layout(location = 6) in vec4 iA0;
layout(location = 7) in vec4 iA1;
layout(location = 8) in vec4 iA2;
layout(location = 9) in vec4 iB0;
layout(location = 10) in vec4 iB1;
layout(location = 11) in vec4 iB2;
layout(location = 12) in vec4 iC0;
layout(location = 13) in vec4 iC1;
layout(location = 14) in vec4 iC2;
uniform vec2 uMiddle, uScale;
out vec2 vApart;
/** Where it is in the letter as it is written. */
out vec2 vWritten;
const float spots[${SPOTS.length}] = float[](${SPOTS.map((v) => (v / ROWS).toFixed(4)).join(", ")});
vec2 bowl(vec4 a, vec4 b, vec4 c, vec2 d) {
  return a.xy + a.zw * d.x + b.xy * d.y + b.zw * d.x * d.x + c.xy * d.x * d.y + c.zw * d.y * d.y;
}
void main() {
  float s = spots[2 * gl_VertexID], t = spots[2 * gl_VertexID + 1], r = 1.0 - s - t;
  vec3 corner = vec3(r * (2.0 * r - 1.0), s * (2.0 * s - 1.0), t * (2.0 * t - 1.0));
  vec3 side = 4.0 * vec3(r * s, s * t, t * r);
  vec2 place = corner.x * iP0.xy + corner.y * iP0.zw + corner.z * iP1.xy
    + side.x * iP1.zw + side.y * iP2.xy + side.z * iP2.zw;
  vWritten = corner.x * iR0.xy + corner.y * iR0.zw + corner.z * iR1.xy
    + side.x * iR1.zw + side.y * iR2.xy + side.z * iR2.zw;
  // At a corner its own bowl counts alone, and on a side those of its two ends.
  vec3 much = vec3(r * r * r, s * s * s, t * t * t);
  vApart = (much.x * bowl(iA0, iA1, iA2, vWritten - iR0.xy)
    + much.y * bowl(iB0, iB1, iB2, vWritten - iR0.zw)
    + much.z * bowl(iC0, iC1, iC2, vWritten - iR1.xy)) / (much.x + much.y + much.z);
  gl_Position = vec4((place - uMiddle) * uScale, 0.0, 1.0);
}`;

const GEL_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vApart;
in vec2 vWritten;
uniform sampler2D uColours, uDepths;
/** Where the map of the depths begins, and how wide and high it is. */
uniform vec4 uMap;
uniform vec3 uPaper;
/** With a glint there is only what shines on it, and not what comes through. */
uniform float uDark, uStraight, uGlint;
out vec4 outColor;
void main() {
  float behind = ${BEHIND.toFixed(1)} * length(vApart) / ${MOST.toFixed(1)};
  // Where the fringes are finer than a pixel, it sees several of them.
  float across = fwidth(behind);
  vec3 light = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    float at = clamp(behind + across * (float(i) - 1.5) / 4.0, 0.0, 0.9995);
    light += 0.25 * pow(texture(uColours, vec2(at, uDark > 0.5 ? 0.25 : 0.75)).rgb, vec3(2.2));
  }
  // Where there are too many of them in one pixel, it sees the mean of all.
  vec3 mean = pow(texture(uColours, vec2(0.9995, uDark > 0.5 ? 0.25 : 0.75)).rgb, vec3(2.2));
  light = mix(light, mean, smoothstep(1.5, 4.0, across * ${(MOST / GREEN).toFixed(1)}));
  // How much of it a polariser at half a right angle sees: all, if the pull goes straight down.
  float askew = mix(1.0, vApart.x * vApart.x / max(dot(vApart, vApart), 1e-12), uStraight);
  light = pow(mix(vec3(1.0 - uDark), light, askew), vec3(1.0 / 2.2));
  // Its edges are round: seen through them, the lamp is bent away, and a window shines on them.
  vec2 at = (vWritten - uMap.xy) / uMap.zw, mm = 1.0 / uMap.zw;
  float inner = max(texture(uDepths, at).r, 0.0);
  // Which way it gets deeper in the letter as it is written, and from there on the screen.
  vec2 rise = vec2(
    texture(uDepths, at + vec2(mm.x, 0.0)).r - texture(uDepths, at - vec2(mm.x, 0.0)).r,
    texture(uDepths, at + vec2(0.0, mm.y)).r - texture(uDepths, at - vec2(0.0, mm.y)).r);
  vec2 down = vec2(dot(rise, dFdx(vWritten)), dot(rise, dFdy(vWritten)));
  vec2 away = -down / max(length(down), 1e-6);
  float turn = clamp(1.0 - inner / 5.0, 0.0, 1.0);
  float up = sqrt(1.0 - turn * turn * 0.96);
  vec3 normal = vec3(away * turn * 0.98, up);
  float shine = pow(max(dot(normal, normalize(vec3(-0.42, 0.66, 0.62))), 0.0), 26.0);
  float under = pow(max(dot(normal, normalize(vec3(0.5, -0.72, 0.48))), 0.0), 9.0);
  float dim = mix(0.42, 1.0, smoothstep(0.1, 0.75, up));
  vec3 day = mix(vec3(1.0), light, 0.94) * dim * mix(vec3(0.965, 0.98, 1.0), vec3(1.0), up);
  day = mix(day * (1.0 - 0.14 * under), vec3(0.8 * shine), uGlint);
  // What is left in the dark is a little haze in the gel, and light along its rim.
  float rim = 1.0 - smoothstep(0.1, 0.62, up);
  vec3 night = light * mix(0.5, 1.0, smoothstep(0.1, 0.75, up))
    + vec3(0.03, 0.036, 0.048) + vec3(0.55, 0.62, 0.75) * (0.34 * rim + 0.7 * shine + 0.1 * under);
  outColor = vec4(min(mix(day, night, uDark), 1.0), 1.0);
}`;

const LINE_VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec4 iEnds;
uniform vec2 uMiddle, uScale, uPixel;
void main() {
  vec2 a = (iEnds.xy - uMiddle) * uScale, b = (iEnds.zw - uMiddle) * uScale;
  vec2 way = normalize((b - a) / uPixel + 1e-9);
  float end = float(gl_VertexID & 1), side = float(gl_VertexID >> 1) * 2.0 - 1.0;
  gl_Position = vec4(mix(a, b, end) + side * 0.75 * vec2(-way.y, way.x) * uPixel, 0.0, 1.0);
}`;
const LINE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
uniform vec4 uColour;
out vec4 outColor;
void main() { outColor = uColour; }`;

/** The bench: the rail, and what hangs from it. Everything is metal with a rounded back. */
const METAL_VERTEX = /* glsl */ `#version 300 es
layout(location = 0) in vec4 iBox;
layout(location = 1) in float iRound;
uniform vec2 uMiddle, uScale;
out vec2 vAt;
flat out vec2 vHalf;
flat out float vRound;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vHalf = iBox.zw;
  vRound = iRound;
  vAt = corner * (iBox.zw + 1.0);
  gl_Position = vec4((iBox.xy + vAt - uMiddle) * uScale, 0.0, 1.0);
}`;
const METAL_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
flat in vec2 vHalf;
flat in float vRound;
uniform vec3 uPaper, uInk;
uniform float uDark;
out vec4 outColor;
void main() {
  vec2 q = abs(vAt) - vHalf + vRound;
  float off = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vRound;
  float cover = clamp(0.5 - off / fwidth(off), 0.0, 1.0);
  float up = vHalf.y < vHalf.x ? vAt.y / vHalf.y : -vAt.x / vHalf.x;
  float light = 0.5 + 0.34 * up - 0.2 * smoothstep(0.55, 1.0, abs(up)) + 0.22 * exp(-30.0 * (up - 0.45) * (up - 0.45));
  vec3 metal = mix(uInk, uPaper, mix(0.25 + 0.5 * light, 0.62 - 0.34 * light, uDark));
  outColor = vec4(metal * cover, cover);
}`;

const LAMP = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec3 uPaper, uInk;
uniform float uDark;
out vec4 outColor;
void main() {
  // The lamp is brightest in the middle. Crossed polarisers let next to nothing of it through.
  float far = length((vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.8));
  vec3 day = mix(uPaper, uInk, 0.1 * smoothstep(0.15, 0.75, far));
  vec3 night = uPaper * (1.0 - 0.35 * smoothstep(0.1, 0.8, far));
  outColor = vec4(mix(day, night, uDark), 1.0);
}`;

export function createPicture(canvas: HTMLCanvasElement) {
  const ctx = createGL(canvas, { antialias: true });
  const { gl } = ctx;
  const lamp = createPass(ctx, LAMP);
  const gel = createProgram(ctx, GEL_VERTEX, GEL_FRAGMENT);
  const line = createProgram(ctx, LINE_VERTEX, LINE_FRAGMENT);
  const metal = createProgram(ctx, METAL_VERTEX, METAL_FRAGMENT);
  const patches = createInstances(ctx, Array(EACH / 4).fill(4));
  const lines = createInstances(ctx, [4]);
  const bench = createInstances(ctx, [4, 1]);
  const table = uploadTexture(
    ctx,
    new ImageData(Uint8ClampedArray.from(colours(MOST, STEPS)), STEPS, 2),
  );
  const depths = createDepths(ctx);
  let [lineCount, metalCount] = [0, 0];

  const fill = (buffer: WebGLBuffer, data: Float32Array, usage: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
  };
  const use = (
    program: typeof gel,
    uniforms: Record<string, Parameters<typeof setUniform>[2]>,
    { vao }: typeof patches,
    mode: number,
    vertices: number,
    count: number,
  ) => {
    if (!count) return;
    program.use();
    let unit = 0;
    for (const [name, value] of Object.entries(uniforms))
      if (program.uniforms[name]) setUniform(gl, program.uniforms[name], value, () => unit++);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(mode, 0, vertices, count);
    gl.bindVertexArray(null);
  };

  return {
    /** What does not move: the word as it is to read, and the bench. */
    set(pieces: readonly Piece[], rig: Rig, left: number, right: number) {
      depths.clear(left, right);
      const ghost = pieces.flatMap(({ outline }) =>
        outline.flatMap((loop) => loop.flatMap((p, i) => [...p, ...loop[(i + 1) % loop.length]])),
      );
      lineCount = ghost.length / 4;
      fill(lines.buffer, Float32Array.from(ghost), gl.STATIC_DRAW);
      const box = ({ x, y, wide, high, round }: Metal) => [x, y, wide / 2, high / 2, round];
      const screws = rig.clamps.flatMap(({ x, y, wide, high }) => {
        const size = Math.min(4.6, 0.42 * high);
        return [-1, 1].map((side) => ({
          x: x + side * Math.max(0, wide / 2 - 8),
          y: y + 0.09 * high,
          wide: size,
          high: size,
          round: size / 2,
        }));
      });
      const metals = [railOf(rig, left, right), ...rig.rods, ...rig.clamps, ...screws].flatMap(box);
      metalCount = metals.length / 5;
      fill(bench.buffer, Float32Array.from(metals), gl.STATIC_DRAW);
    },
    /** `ghost`: how well the word is to be seen as it should read. */
    draw(
      shapes: readonly Shape[],
      { middle, scale }: Frame,
      palette: Palette,
      ghost: number,
      straight: boolean,
    ) {
      const seen = { ...palette, uMiddle: middle, uScale: scale };
      lamp.run(null, { ...palette });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const count = shapes.reduce((sum, { mesh }) => sum + mesh.triangles.length, 0);
      const data = new Float32Array(EACH * count);
      let to = 0;
      for (const { mesh, at, apart } of shapes) {
        depths.add(mesh);
        for (const corners of mesh.triangles) {
          corners.forEach((p, i) => {
            data[to + 2 * i] = at[3 * p];
            data[to + 2 * i + 1] = at[3 * p + 1];
            data.set(mesh.points[p], to + 12 + 2 * i);
            if (i < 3) data.set(apart.subarray(BOWL * p, BOWL * (p + 1)), to + 24 + BOWL * i);
          });
          to += EACH;
        }
      }
      fill(patches.buffer, data, gl.STREAM_DRAW);
      const ink = palette.uInk.map((c) => 0.42 * ghost * c);
      const pixel = [2 / gl.drawingBufferWidth, 2 / gl.drawingBufferHeight];
      const thin = { ...seen, uPixel: pixel, uColour: [...ink, 0.42 * ghost] };
      use(metal, seen, bench, gl.TRIANGLE_STRIP, 4, metalCount);
      use(line, thin, lines, gl.TRIANGLE_STRIP, 4, ghost ? lineCount : 0);
      const clear = {
        ...seen,
        uColours: table,
        uDepths: depths,
        uMap: depths.map,
        uStraight: straight ? 1 : 0,
      };
      const through = (from: number, to: number, uGlint: number) => {
        gl.blendFunc(from, to);
        use(gel, { ...clear, uGlint }, patches, gl.TRIANGLES, CORNERS, count);
      };
      if (palette.uDark) through(gl.ONE, gl.ONE_MINUS_SRC_COLOR, 0);
      else {
        through(gl.DST_COLOR, gl.ZERO, 0);
        through(gl.ONE, gl.ONE, 1);
      }
      gl.disable(gl.BLEND);
    },
    destroy: () => ctx.dispose(),
  };
}
