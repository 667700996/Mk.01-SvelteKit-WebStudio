/**
 * Every schedule, drawn: one dot for each state that the check has met. Each ring is one move
 * further out, its dots in the order in which they were found, so what grew from one move stays
 * together. Across it they lie in layers, one for each thing that the replicas can show. The vertex
 * shader works out the place of a dot, and place() does the same for the pointer.
 */
import { rotateHue, readTokens, type RGB } from "../color";
import { createGL, createProgram } from "../gl";
import { createSurface } from "../surface";
import { DIFFER, WRONG, type Ring } from "./check";

interface TreeEvents {
  /** The colours in use, as CSS: of an empty state, of each write, and of a wrong one. */
  onInks(inks: { empty: string; writes: string[]; differ: string; wrong: string }): void;
  onPick(depth: number, place: number): void;
}

export interface TreeScene {
  /** Shows these rings. Those that were here already stay where they are. */
  show(rings: Ring[]): void;
  /** Lights the way to one state: its place in each ring, innermost first. */
  light(places: number[], broken: boolean): void;
  destroy(): void;
}

/** Half of the shorter side, less a margin. */
const REACH = 0.47;
/** The rings with fewer states than this also get their branches drawn. */
const BRANCHES = 700;
/** Up to here all dots of a ring stand in a line; further on they fill its width. */
const LINED = 80;
/** How much of its room a dot takes up. */
const CLOSE = 0.72;
/** ms that a new ring takes to appear. */
const FRESH_MS = 420;

/** Mixes the bits of a number, so that a ring shows no pattern of its own. The shader has the same. */
const scatter = (index: number) => {
  let h = Math.imul(index ^ (index >>> 15), 2654435769);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
};
const spread = (count: number) => Math.min(1, Math.max(0, (count - LINED) / (4 * LINED)));

/** From the inside of a ring outwards: where they differ, then nothing, then each write. */
const ORDER = [DIFFER, 0, 1, 2, 3, 4];

/** Where the layer of each show begins within its ring, and how wide it is, as shares of the whole. */
export function layers(shows: Uint8Array): number[] {
  const counts = ORDER.map(() => 0);
  for (const show of shows) counts[show & ~WRONG] += 1;
  const out = ORDER.map(() => 0).flatMap(() => [0, 0]);
  let at = 0;
  for (const show of ORDER) {
    out[2 * show] = at;
    at += out[2 * show + 1] = counts[show] / shows.length;
  }
  return out;
}

/** Where a dot is: an angle, and a distance between the edges of its ring. */
export function place(
  index: number,
  count: number,
  inner: number,
  outer: number,
  layer: readonly [from: number, width: number] = [0, 1],
) {
  const angle = ((index + 0.5) / count) * 2 * Math.PI - Math.PI / 2;
  const across = 0.5 + (layer[0] + layer[1] * scatter(index) - 0.5) * spread(count);
  const radius = Math.sqrt(inner * inner + (outer * outer - inner * inner) * across);
  return [Math.cos(angle) * radius, Math.sin(angle) * radius] as const;
}

/** How far out each ring ends, from 0 to 1: wide enough for its dots, but the first ones not lost. */
export function edges(counts: number[]) {
  const widths = counts.map((count) => count ** 0.3);
  const whole = widths.reduce((sum, width) => sum + width, 1);
  let at = 1;
  return widths.map((width) => (at += width) / whole);
}

const DOTS = /* glsl */ `#version 300 es
layout(location = 0) in uint aShows;
uniform uint uCount;
uniform vec2 uBand;   // inner and outer edge, device px
uniform float uSpread;
uniform vec2 uLayers[6]; // of each show: where it begins across the ring, and its width
uniform vec2 uHalf;   // half the canvas, device px
uniform float uSize;
uniform float uAlpha;
uniform vec3 uInks[6];
uniform vec3 uWrong;
uniform float uLeast; // of a wrong state, device px
out vec4 vInk;
flat out float vSize;
flat out float vHole;

void main() {
  uint i = uint(gl_VertexID);
  float angle = (float(i) + 0.5) / float(uCount) * 6.28318530718 - 1.57079632679;
  // In whole numbers, so that the pointer finds the same place.
  uint h = (i ^ (i >> 15)) * 2654435769u;
  h = (h ^ (h >> 13)) * 3266489917u;
  uint shows = aShows & 7u;
  vec2 layer = uLayers[shows];
  float across = 0.5 + (layer.x + layer.y * float(h ^ (h >> 16)) / 4294967296.0 - 0.5) * uSpread;
  float radius = sqrt(mix(uBand.x * uBand.x, uBand.y * uBand.y, across));
  gl_Position = vec4(vec2(cos(angle), -sin(angle)) * radius / uHalf, 0.0, 1.0);
  bool wrong = (aShows & ${WRONG}u) != 0u;
  vInk = wrong ? vec4(uWrong, 1.0)
    : vec4(uInks[shows], uAlpha * (shows == ${DIFFER}u ? 0.55 : 1.0));
  // A wrong state is a ring, so that it does not take its colour alone to see it.
  gl_PointSize = vSize = max(wrong ? max(uSize * 1.5, uLeast) : uSize, 1.0);
  vHole = wrong ? 0.22 : -1.0;
}`;

const DOT = /* glsl */ `#version 300 es
precision mediump float;
in vec4 vInk;
flat in float vSize;
flat in float vHole;
out vec4 color;
void main() {
  float far = length(gl_PointCoord - 0.5);
  float edge = vSize < 3.0 ? 1.0 : clamp((0.5 - far) * vSize + 0.5, 0.0, 1.0);
  edge *= clamp((far - vHole) * vSize + 0.5, 0.0, 1.0);
  color = vec4(vInk.rgb, vInk.a * edge);
}`;

const LINES = /* glsl */ `#version 300 es
layout(location = 0) in vec4 aEnds; // device px from the middle, y down
uniform vec2 uHalf;
uniform float uWidth;
out vec2 vAt;
flat out float vLength;
void main() {
  vec2 along = aEnds.zw - aEnds.xy;
  vLength = length(along);
  vec2 u = vLength > 0.001 ? along / vLength : vec2(1.0, 0.0);
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  float reach = uWidth * 0.5 + 1.0;
  vAt = vec2(mix(-reach, vLength + reach, corner.x), mix(-reach, reach, corner.y));
  vec2 p = aEnds.xy + u * vAt.x + vec2(-u.y, u.x) * vAt.y;
  gl_Position = vec4(p.x / uHalf.x, -p.y / uHalf.y, 0.0, 1.0);
}`;

const LINE = /* glsl */ `#version 300 es
precision highp float;
in vec2 vAt;
flat in float vLength;
uniform float uWidth;
uniform vec4 uInk;
out vec4 color;
void main() {
  float d = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLength), vAt.y)) - uWidth * 0.5;
  color = vec4(uInk.rgb, uInk.a * clamp(0.5 - d, 0.0, 1.0));
}`;

interface Band {
  ring: Ring;
  layers: number[];
  count: number;
  inner: number;
  outer: number;
  born: number;
}

export function createTree(canvas: HTMLCanvasElement, on: TreeEvents): TreeScene {
  const ctx = createGL(canvas);
  const { gl } = ctx;
  const dots = createProgram(ctx, DOTS, DOT);
  const lines = createProgram(ctx, LINES, LINE);

  const makeArray = () => {
    const [array, buffer] = [gl.createVertexArray()!, gl.createBuffer()!];
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(0);
    ctx.track(() => {
      gl.deleteVertexArray(array);
      gl.deleteBuffer(buffer);
    });
    return { array, buffer };
  };
  const forDots = makeArray();
  const forLines = makeArray();
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(0, 1);

  let bands: Band[] = [];
  let path: number[] = [];
  let broken = false;
  let palette = { bg: [1, 1, 1] as RGB, accent: [0, 0, 1] as RGB, line: [0.8, 0.8, 0.8] as RGB };
  let inks: RGB[] = [];
  let red: RGB = [0.8, 0, 0];

  /** Of the middle, and of the rim, in device px. */
  const reach = () => {
    const { width, height, dpr } = surface.size;
    return REACH * Math.min(width, height) * dpr;
  };

  const spotOf = (depth: number, index: number) => {
    const { ring, count, inner, outer, layers } = bands[depth];
    const r = reach();
    const show = ring.shows[index] & ~WRONG;
    return place(index, count, inner * r, outer * r, [layers[2 * show], layers[2 * show + 1]]);
  };

  const drawLines = (ends: number[], width: number, ink: RGB, alpha: number) => {
    if (!ends.length) return;
    gl.bindVertexArray(forLines.array);
    gl.bindBuffer(gl.ARRAY_BUFFER, forLines.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ends), gl.STREAM_DRAW);
    lines.use();
    gl.uniform2f(lines.uniforms.uHalf, canvas.width / 2, canvas.height / 2);
    gl.uniform1f(lines.uniforms.uWidth, width);
    gl.uniform4f(lines.uniforms.uInk, ...ink, alpha);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ends.length / 4);
  };

  const surface = createSurface(canvas, {
    theme() {
      const t = readTokens(canvas, {
        bg: "--bg-raised",
        line: "--line-strong",
        fg: "--fg",
        fg3: "--fg-3",
        accent: "--accent",
      });
      palette = t;
      // Two hues mean something else: the accent is the way to a state, and red is a wrong one.
      const writes = [t.fg, ...[-70, 55, -125].map((turn) => rotateHue(t.accent, turn))];
      red = rotateHue(t.accent, 140);
      // Empty, then the writes, then a state in which the replicas differ.
      inks = [t.fg3, ...writes, t.line];
      const css = (ink: RGB) => `rgb(${ink.map((c) => Math.round(c * 255)).join(" ")})`;
      on.onInks({
        empty: css(t.fg3),
        writes: writes.map(css),
        differ: css(t.line),
        wrong: css(red),
      });
    },
    frame({ now, dt, reduced }) {
      const goals = edges(bands.map(({ count }) => count));
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 9);
      let moving = false;
      bands.forEach((band, i) => {
        const inner = i ? bands[i - 1].outer : goals[0] / 3;
        band.outer += (goals[i] - band.outer) * ease;
        if (Math.abs(goals[i] - band.outer) < 0.0005) band.outer = goals[i];
        else moving = true;
        band.inner = Math.min(inner, band.outer);
        if (now - band.born < FRESH_MS) moving = true;
      });

      const { dpr } = surface.size;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...palette.bg, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const branches: number[] = [];
      bands.forEach(({ ring, count }, depth) => {
        if (count > BRANCHES) return;
        for (let i = 0; i < count; i++)
          branches.push(
            ...(depth ? spotOf(depth - 1, ring.parents[i]) : [0, 0]),
            ...spotOf(depth, i),
          );
      });
      drawLines(branches, dpr, palette.line, 0.6);

      gl.bindVertexArray(forDots.array);
      gl.bindBuffer(gl.ARRAY_BUFFER, forDots.buffer);
      dots.use();
      gl.uniform2f(dots.uniforms.uHalf, canvas.width / 2, canvas.height / 2);
      gl.uniform3fv(dots.uniforms.uInks, inks.flat());
      gl.uniform3f(dots.uniforms.uWrong, ...red);
      gl.uniform1f(dots.uniforms.uLeast, 5 * dpr);
      let first = 0;
      for (const { count, inner, outer, born, layers } of bands) {
        const [a, b] = [inner * reach(), outer * reach()];
        const apart = Math.sqrt((Math.PI * (b * b - a * a)) / count);
        const size = Math.min(9 * dpr, CLOSE * apart);
        const age = reduced ? 1 : Math.min(1, (now - born) / FRESH_MS);
        gl.vertexAttribIPointer(0, 1, gl.UNSIGNED_BYTE, 0, first);
        gl.uniform1ui(dots.uniforms.uCount, count);
        gl.uniform2f(dots.uniforms.uBand, a, b);
        gl.uniform1f(dots.uniforms.uSpread, spread(count));
        gl.uniform2fv(dots.uniforms.uLayers, layers);
        gl.uniform1f(dots.uniforms.uSize, size);
        // Dots smaller than a pixel take less of its colour instead.
        gl.uniform1f(
          dots.uniforms.uAlpha,
          age * Math.min(1, Math.max(0.12, size * size)) * (broken ? 0.35 : 1),
        );
        gl.drawArrays(gl.POINTS, 0, count);
        first += count;
      }

      const way: number[] = [];
      let from: readonly [number, number] = [0, 0];
      const stops = path.slice(0, bands.length).map((index, depth) => {
        const to = spotOf(depth, index);
        way.push(...from, ...to);
        return (from = to);
      });
      const round = (at: readonly [number, number]) => [...at, ...at];
      drawLines(way, 4.5 * dpr, palette.bg, 0.9);
      drawLines(way, 2 * dpr, palette.accent, 1);
      drawLines([round([0, 0]), ...stops.map(round)].flat(), 7 * dpr, palette.accent, 1);
      if (stops.length) {
        const end = round(stops[stops.length - 1]);
        drawLines(end, 17 * dpr, palette.accent, 1);
        drawLines(end, 12 * dpr, palette.bg, 1);
        drawLines(end, 6 * dpr, palette.accent, 1);
      }
      return moving;
    },
  });

  const pick = (event: PointerEvent) => {
    if (event.type === "pointermove" && !(event.buttons & 1)) return;
    const box = canvas.getBoundingClientRect();
    const { dpr } = surface.size;
    const x = (event.clientX - box.left - box.width / 2) * dpr;
    const y = (event.clientY - box.top - box.height / 2) * dpr;
    let best = { away: 24 * dpr, depth: -1, index: 0 };
    bands.forEach(({ count, inner, outer }, depth) => {
      const [a, b] = [inner * reach(), outer * reach()];
      const far = Math.hypot(x, y);
      if (far < a - best.away || far > b + best.away) return;
      // Only the dots at about this angle can be near.
      const middle = ((Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI)) * count;
      const window = Math.ceil((count * best.away) / (2 * Math.PI * Math.max(a, 1))) + 1;
      for (let i = -Math.min(window, count / 2); i <= Math.min(window, count / 2); i++) {
        const index = (Math.floor(middle + i) + 2 * count) % count;
        const at = spotOf(depth, index);
        const away = Math.hypot(at[0] - x, at[1] - y);
        if (away < best.away) best = { away, depth, index };
      }
    });
    if (best.depth >= 0) on.onPick(best.depth + 1, best.index);
  };
  canvas.addEventListener("pointerdown", pick);
  canvas.addEventListener("pointermove", pick);

  return {
    show(rings) {
      const kept = bands.findIndex(({ ring }, i) => ring !== rings[i]);
      bands = kept < 0 ? bands : bands.slice(0, kept);
      for (const ring of rings.slice(bands.length))
        bands.push({
          ring,
          layers: layers(ring.shows),
          count: ring.shows.length,
          inner: 1,
          outer: 1,
          born: performance.now(),
        });
      const bytes = new Uint8Array(bands.reduce((sum, { count }) => sum + count, 0));
      let at = 0;
      for (const { ring, count } of bands) {
        bytes.set(ring.shows, at);
        at += count;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, forDots.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
      surface.wake();
    },
    light(places, failed) {
      path = places;
      broken = failed;
      surface.wake();
    },
    destroy() {
      canvas.removeEventListener("pointerdown", pick);
      canvas.removeEventListener("pointermove", pick);
      surface.destroy();
      ctx.dispose();
    },
  };
}
