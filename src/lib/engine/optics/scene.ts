/**
 * A pane of glass above a table, in parallel light.
 *
 *   slope   how steep the underside is, at every cell of the pane
 *   land    where the ray through each cell meets the table, by Snell's law
 *   caustic the pane as a net of triangles, laid on the table where its rays
 *           land: each is as bright as it has shrunk, and folds add up
 *   blur    the same light from a source that is not a point
 *   view    one ray per pixel: through the glass, both surfaces, to the table
 *
 * The word is nowhere in here. It is on the table because the glass is shaped
 * to send light there, and only while the glass is as high as it was made for.
 */
import { luminance, readTokens, type RGB } from "../color";
import { createDesk } from "../desk";
import {
  createGL,
  createPass,
  createProgram,
  createSwap,
  createTarget,
  formats,
  type Swap,
  type Target,
} from "../gl";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord } from "../word";
import type { LensJob, LensNews, LensProof } from "./design";
import { glassDefaults, toStl } from "./glass";

export interface LensParams {
  word: string;
  /** Light between the letters, against 1 on them. */
  floor: number;
  /** Millimetres from the glass to the table. */
  distance: number;
  /** Degrees across of the light. */
  size: number;
  /** Degrees that the viewer has walked round the table. */
  turn: number;
}

export interface LensStatus {
  phase: "blank" | "shaping" | "ready" | "failed";
  word: string;
  round: number;
  rounds: number;
  /** Of the pane on show: the relief in millimetres, and what it took. */
  lens: { depth: number; thick: number; took: number; grid: string } | null;
  proof: LensProof | null;
  thread: "worker" | "main";
}

export interface LensEvents {
  onStatus(status: LensStatus): void;
  onStats(fps: number): void;
}

export interface LensScene {
  /** Takes the word and the contrast from the params again. */
  shape(): void;
  /** Lifts the glass from the table to the height it was made for. */
  raise(): void;
  /** The pane as a solid, for a printer or a mill. */
  stl(): ArrayBuffer | null;
  wake(): void;
  destroy(): void;
}

/** Cells of the pane. The word is found, drawn and exported on this grid. */
export const PANE = { width: 512, height: 256 };
const { across: ACROSS, focus: FOCUS, index: INDEX } = glassDefaults;
const HALF = [ACROSS / 2, (ACROSS / 2) * (PANE.height / PANE.width)] as const;
export const DISTANCE = { min: 8, max: 2 * FOCUS };
/** Pixels of the table under the pane, to a cell of it. */
const FINER = 2;
/**
 * The net's mesh in cells, rays to a pixel, and how much coarser the picture
 * is than the stage. A GPU that cannot keep up takes the next line, and a
 * processor that has to play the GPU goes straight to the last.
 */
const DETAIL = [
  { stride: 1, rays: 4, coarser: 1 },
  { stride: 2, rays: 1, coarser: 1 },
  { stride: 4, rays: 1, coarser: 3 },
];
const LAST = DETAIL.length - 1;
/** Seconds to lift the glass, and to melt one word into the next. */
const LIFT = 4.5;
const MELT = 1.6;

const SLOPE = `#version 300 es
precision highp float;
uniform highp sampler2D uRelief;
uniform float uCell;
out vec4 outColor;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), last = textureSize(uRelief, 0) - 1;
  float left = texelFetch(uRelief, ivec2(max(at.x - 1, 0), at.y), 0).r;
  float right = texelFetch(uRelief, ivec2(min(at.x + 1, last.x), at.y), 0).r;
  float near = texelFetch(uRelief, ivec2(at.x, max(at.y - 1, 0)), 0).r;
  float far = texelFetch(uRelief, ivec2(at.x, min(at.y + 1, last.y)), 0).r;
  outColor = vec4(right - left, far - near, texelFetch(uRelief, at, 0).r, 0.0) / vec4(vec2(2.0 * uCell), 1.0, 1.0);
}`;

const LAND = `#version 300 es
precision highp float;
uniform highp sampler2D uSlope;
uniform float uCell;
uniform float uDistance;
out vec4 outColor;
void main() {
  vec4 here = texelFetch(uSlope, ivec2(gl_FragCoord.xy), 0);
  vec3 normal = normalize(vec3(-here.xy, 1.0));
  vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, ${INDEX});
  outColor = vec4(gl_FragCoord.xy * uCell + ray.xy * (uDistance + here.z) / -ray.z, 0.0, 1.0);
}`;

const NET_VERTEX = `#version 300 es
precision highp float;
uniform highp sampler2D uLand;
uniform vec2 uPane;
uniform float uCell;
uniform int uStride;
flat out float vLight;

/** Where a knot of the net lands, and where in the pane it began. The rim of the pane lands on its rim. */
vec4 knot(ivec2 at) {
  ivec2 last = textureSize(uLand, 0) - 1;
  at = min(at * uStride, last);
  vec4 k = vec4(texelFetch(uLand, at, 0).xy, (vec2(at) + 0.5) * uCell);
  k.xz = at.x == 0 ? vec2(0.0) : at.x == last.x ? uPane.xx : k.xz;
  k.yw = at.y == 0 ? vec2(0.0) : at.y == last.y ? uPane.yy : k.yw;
  return k;
}

void main() {
  int across = (textureSize(uLand, 0).x - 2) / uStride + 1;
  int cell = gl_VertexID / 6, corner = gl_VertexID % 6;
  ivec2 at = ivec2(cell % across, cell / across);
  // Two triangles; which one, and which of its corners.
  bool second = corner > 2;
  vec4 a = knot(at + (second ? ivec2(1) : ivec2(0)));
  vec4 b = knot(at + (second ? ivec2(0, 1) : ivec2(1, 0)));
  vec4 c = knot(at + (second ? ivec2(1, 0) : ivec2(0, 1)));
  float before = abs((b.z - a.z) * (c.w - a.w) - (b.w - a.w) * (c.z - a.z));
  float after = abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  // At a fold a triangle has no area left. Its light is finite all the same.
  vLight = min(before / max(after, 1e-6), 60.0);
  int which = corner % 3;
  vec2 p = which == 0 ? a.xy : which == 1 ? b.xy : c.xy;
  gl_Position = vec4(p / uPane * 2.0 - 1.0, 0.0, 1.0);
}`;

const NET_FRAGMENT = `#version 300 es
precision highp float;
flat in float vLight;
out vec4 outColor;
void main() { outColor = vec4(vLight); }`;

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uAlong;
uniform float uSigma;
in vec2 vUv;
out vec4 outColor;
void main() {
  float sum = texture(uLight, vUv).r, weight = 1.0;
  int reach = int(min(48.0, ceil(uSigma * 2.6)));
  for (int i = 1; i <= reach; i++) {
    float w = exp(-0.5 * float(i * i) / (uSigma * uSigma));
    vec2 off = uAlong * float(i);
    // The light beyond the rim is as even as the light that comes in.
    sum += w * (texture(uLight, vUv + off).r + texture(uLight, vUv - off).r);
    weight += 2.0 * w;
  }
  outColor = vec4(sum / weight);
}`;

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

/** Light on the table, against the open table's 1. */
float lit(vec2 p, float lod) {
  vec2 rim = uPane - abs(p);
  float under = smoothstep(-uSoft - uPixel, uSoft + uPixel, min(rim.x, rim.y));
  return mix(1.0, 0.92 * textureLod(uLight, p / uPane * 0.5 + 0.5, lod).r, under);
}

vec3 table(vec2 p) {
  float light = lit(p, 0.0);
  // By day the table is exposed for the light on it, not for the page around it.
  vec3 paper = linear(uPaper) * mix(0.72, 1.0, uDark), white = mix(vec3(1.0), linear(uInk), uDark);
  // By day the glass casts a shadow of what it has gathered; by night the shadow is all there is.
  vec3 shade = mix(mix(paper, linear(uInk), 0.72), paper * 0.15, uDark);
  vec3 color = mix(shade, paper, pow(min(light, 1.0), mix(0.8, 1.6, uDark)));
  float over = max(light - 1.0, 0.0);
  color = mix(color, white, 1.0 - exp(-mix(2.4, 0.75, uDark) * pow(over, 1.15)));
  // Bright light spills a little, in the eye as in a lens.
  vec2 beside = max(abs(p) - uPane, 0.0);
  float spill = max(textureLod(uLight, clamp(p / uPane * 0.5 + 0.5, 0.02, 0.98), 5.0).r - 0.5, 0.0);
  return color + uDark * mix(linear(uAccent), white, 0.3) * 0.05 * spill * exp(-dot(beside, beside) / 60.0);
}

/** What the glass mirrors: an even room with one tall window. */
vec3 room(vec3 d) {
  float window = smoothstep(0.02, 0.06, d.x) * smoothstep(0.42, 0.38, d.x) * smoothstep(0.52, 0.56, d.y) * smoothstep(0.86, 0.82, d.y);
  float bars = smoothstep(0.004, 0.012, abs(d.x - 0.22)) * smoothstep(0.004, 0.012, abs(d.y - 0.69));
  return linear(uPaper) + window * bars * mix(1.0, 0.45, uDark);
}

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
  float mirror = 0.04 + 0.96 * pow(1.0 - dot(-ray, normal), 5.0);
  vec3 inside = refract(ray, normal, 1.0 / ${INDEX});
  // Light that never finds a way out has gone through a lot of glass.
  vec3 deep = mix(linear(uPaper), linear(uAccent), 0.35);
  vec3 through = deep;
  float path = 0.0;
  for (int bounce = 0; bounce < 5; bounce++) {
    vec3 wall;
    float t = leave(at, inside, low, high, wall);
    at += inside * t;
    path += t;
    if (wall.z > 0.5) {
      // The underside, which carries the relief.
      vec2 s = texture(uSlope, at.xy / uPane * 0.5 + 0.5).xy;
      wall = normalize(vec3(-s, 1.0));
    }
    vec3 beyond = refract(inside, wall, ${INDEX});
    if (dot(beyond, beyond) > 0.0) {
      through = beyond.z < -1e-3 ? table((at + beyond * (at.z / -beyond.z)).xy) : room(beyond);
      break;
    }
    inside = reflect(inside, wall);
  }
  // A thick piece of glass has a colour of its own.
  vec3 color = mix(deep, through, exp(-path * 0.006));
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

export function createLensScene(
  canvas: HTMLCanvasElement,
  params: LensParams,
  events: LensEvents,
): LensScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const { width, height } = PANE;
  const cell = ACROSS / width;
  const kinds = formats(gl);
  const exact = { ...(ctx.fullFloat ? kinds.rgba32f : kinds.rgba16f), filter: gl.NEAREST };

  const passes = {
    slope: createPass(ctx, SLOPE),
    land: createPass(ctx, LAND),
    blur: createPass(ctx, BLUR),
    view: createPass(ctx, VIEW),
  };
  const net = createProgram(ctx, NET_VERTEX, NET_FRAGMENT);
  const empty = gl.createVertexArray()!;
  ctx.track(() => gl.deleteVertexArray(empty));

  const relief = gl.createTexture()!;
  ctx.track(() => gl.deleteTexture(relief));
  gl.bindTexture(gl.TEXTURE_2D, relief);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

  /** Exact for the light, and once more in halves, which every GPU can interpolate, for the eye. */
  const slope: Target = createTarget(ctx, width, height, exact);
  const smooth: Target = createTarget(ctx, width, height, kinds.rgba16f);
  const land: Target = createTarget(ctx, width, height, exact);
  const light: Swap = createSwap(ctx, width * FINER, height * FINER, kinds.r16f);

  let sketch: Target | null = null;

  let palette = {
    uPaper: [1, 1, 1] as RGB,
    uInk: [0, 0, 0] as RGB,
    uAccent: [0, 0, 1] as RGB,
    uDark: 0,
  };

  // The glass -----------------------------------------------------------------

  /** Heights on show, and those they are turning into. */
  const shown = new Float32Array(width * height);
  let from: Float32Array | null = null;
  let goal: Float32Array | null = null;
  let melt = 1;
  /** When the lift began, 0 before its first frame, or none. By the clock: a slow GPU skips, it does not dawdle. */
  let lift: number | null = null;
  /** The height the lift last set. Any other is somebody's wish, and ends it. */
  let lifted = 0;
  let resting = 0;
  /** Milliseconds of the first frames, waited out to the last pixel. */
  const cost: number[] = [];
  let slow = false;
  let fresh = true; // the relief on the GPU is not the one shown
  let drawn = ""; // what the light on the table was worked out for
  let detail = 0;
  /** The detail to go back to after one finer frame, or 0. */
  let fine = 0;
  let destroyed = false;
  let surface: Surface | null = null;

  const status: LensStatus = {
    phase: "shaping",
    word: params.word,
    round: 0,
    rounds: 1,
    lens: null,
    proof: null,
    thread: "worker",
  };
  const report = (change: Partial<LensStatus>) => {
    Object.assign(status, change, { thread: desk.thread });
    events.onStatus({ ...status });
  };

  const desk = createDesk<LensJob, LensNews>(
    () => new Worker(new URL("./lens.worker.ts", import.meta.url), { type: "module" }),
    () => import("./design").then(({ designLens }) => designLens),
    {
      news(news) {
        if (news.type === "round") return report({ round: news.round, rounds: news.rounds });
        if (news.type === "proof") return report({ proof: news.proof });
        const { depth, thick, took } = news;
        const first = !status.lens;
        become(news.relief);
        report({
          phase: "ready",
          lens: { depth, thick, took, grid: `${news.width}×${news.height}` },
        });
        if (first) raise();
      },
      failed: () => report({ phase: "failed" }),
    },
  );

  /** Turns the pane on show into another. */
  const become = (relief: Float32Array) => {
    from = !goal || surface?.reduced ? null : shown.slice();
    goal = relief;
    melt = from ? 0 : 1;
    if (!from) shown.set(goal);
    fresh = true;
    surface?.wake();
  };

  let asked = 0;
  const shape = async () => {
    const mine = ++asked;
    const word = params.word.trim();
    // A font comes in parts, and this word may be the first to need one of them.
    await document.fonts
      .load(`700 64px ${getComputedStyle(canvas).fontFamily}`, word || "A")
      .catch(() => {});
    if (destroyed || mine !== asked) return;
    const font = (px: number) => `700 ${px}px ${getComputedStyle(canvas).fontFamily}`;
    const { coverage, mass } = rasteriseWord(word, width, height, font, 4);
    if (mass === 0) {
      desk.stop();
      // Nothing asked for: a plain, flat pane.
      if (goal) become(new Float32Array(width * height));
      return report({ phase: "blank", word, lens: null, proof: null });
    }
    report({ phase: "shaping", word, round: 0, proof: null });
    desk.start({ coverage, width, height, floor: params.floor, glass: glassDefaults });
  };

  const raise = () => {
    if (!goal || surface?.reduced) {
      params.distance = FOCUS;
    } else {
      params.distance = lifted = DISTANCE.min;
      lift = 0;
      if (!slow) detail = 0;
    }
    surface?.wake();
  };

  // The hand ------------------------------------------------------------------

  const hands = new Map<number, { x: number; y: number }>();
  const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
  const listeners = {
    pointerdown(event: PointerEvent) {
      if (!(event.buttons & 1)) return;
      hands.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      lift = null;
    },
    pointermove(event: PointerEvent) {
      const hand = hands.get(event.pointerId);
      if (!hand || hands.size > 1) return;
      const turn = params.turn - (event.clientX - hand.x) * 0.25;
      const distance = params.distance - (event.clientY - hand.y) * 0.4;
      params.turn = Math.round(clamp(turn, -60, 60));
      // A finger that moves up or down is on its way through the page.
      if (event.pointerType !== "touch")
        params.distance = Math.round(clamp(distance, DISTANCE.min, DISTANCE.max));
      // Whole steps leave a remainder for the next move.
      hand.x =
        event.clientX + (params.turn === clamp(turn, -60, 60) ? 0 : (turn - params.turn) * 4);
      hand.y = event.clientY;
      surface?.wake();
    },
    pointerup: (event: PointerEvent) => void hands.delete(event.pointerId),
    pointercancel: (event: PointerEvent) => void hands.delete(event.pointerId),
  };
  for (const [name, listener] of Object.entries(listeners))
    canvas.addEventListener(name, listener as EventListener);

  // A frame -------------------------------------------------------------------

  /** Lays the net of rays on the table, and spreads it by the width of the source. */
  const illuminate = () => {
    const { stride } = DETAIL[detail];
    passes.land.run(land, { uSlope: slope, uCell: cell, uDistance: params.distance });
    gl.bindFramebuffer(gl.FRAMEBUFFER, light.write.framebuffer);
    gl.viewport(0, 0, light.write.width, light.write.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    net.use();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, land.texture);
    gl.uniform1i(net.uniforms.uLand, 0);
    gl.uniform2f(net.uniforms.uPane, 2 * HALF[0], 2 * HALF[1]);
    gl.uniform1f(net.uniforms.uCell, cell);
    gl.uniform1i(net.uniforms.uStride, stride);
    gl.bindVertexArray(empty);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const cells = Math.ceil((width - 1) / stride) * Math.ceil((height - 1) / stride);
    gl.drawArrays(gl.TRIANGLES, 0, 6 * cells);
    gl.disable(gl.BLEND);
    light.swap();

    // A disc of radius r is as wide, in the mean square, as a bell of r / 2.
    const sigma = Math.max(1.5, (spread() / 2 / cell) * FINER);
    const { texel } = light.read;
    // Wide bells in longer steps: 48 of them are enough for any.
    const pace = Math.max(1, (sigma * 2.6) / 48);
    passes.blur.run(light.write, {
      uLight: light.read,
      uAlong: [texel[0] * pace, 0],
      uSigma: sigma / pace,
    });
    light.swap();
    passes.blur.run(light.write, {
      uLight: light.read,
      uAlong: [0, texel[1] * pace],
      uSigma: sigma / pace,
    });
    light.swap();
    gl.bindTexture(gl.TEXTURE_2D, light.read.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  /** Millimetres by which the edge of a shadow is soft. */
  const spread = () => params.distance * Math.tan((params.size * Math.PI) / 360);

  const look = (across: number, down: number) => {
    const aspect = across / down;
    const turn = (params.turn * Math.PI) / 180;
    const pitch = (47 * Math.PI) / 180;
    const ahead = [
      Math.sin(turn) * Math.cos(pitch),
      Math.cos(turn) * Math.cos(pitch),
      -Math.sin(pitch),
    ];
    const right = [Math.cos(turn), -Math.sin(turn), 0];
    const up = [
      Math.sin(turn) * Math.sin(pitch),
      Math.cos(turn) * Math.sin(pitch),
      Math.cos(pitch),
    ];
    const away = 460;
    const top = Math.max(params.distance, FOCUS);
    const eye = (height: number) => [-ahead[0] * away, -ahead[1] * away, height - ahead[2] * away];
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // The corners of the pane, and of its light on the table: all of them stay in the picture.
    let [low, high, wide] = [Infinity, -Infinity, 0];
    const middle = top / 2;
    for (const z of [0, top + (status.lens?.thick ?? glassDefaults.thick)])
      for (const x of [-HALF[0], HALF[0]])
        for (const y of [-HALF[1], HALF[1]]) {
          const o = eye(middle);
          const to = [x - o[0], y - o[1], z - o[2]];
          const deep = dot(to, ahead) / away;
          low = Math.min(low, dot(to, up) / deep);
          high = Math.max(high, dot(to, up) / deep);
          wide = Math.max(wide, Math.abs(dot(to, right)) / deep);
        }
    // Room for the readouts above, and a rim all round.
    const label = Math.min(0.12, 46 / (canvas.clientHeight || 600));
    const half = Math.max((high - low) / (2 * (0.95 - label)), (wide * 1.07) / aspect);
    const shift = (high + low) / 2 + half * label;
    return {
      uEye: eye(middle),
      uShift: shift / away,
      uAhead: ahead,
      uRight: right,
      uUp: up,
      uField: [(half * aspect) / away, half / away],
      uPixel: (2 * half) / down,
      uPixels: [across, down],
    };
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { uPaper: "--bg-raised", uInk: "--fg", uAccent: "--accent" });
      palette = { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
    },
    motion(reduced) {
      if (!reduced) return;
      if (lift !== null) params.distance = FOCUS;
      lift = null;
      if (goal && melt < 1) {
        shown.set(goal);
        melt = 1;
        fresh = true;
      }
    },
    stats(fps) {
      if ((lift !== null || melt < 1) && fps < 30 && detail < LAST) detail += 1;
      events.onStats(fps);
    },
    frame({ dt, now: clock }) {
      const began = performance.now();
      if (params.distance !== lifted) lift = null;
      if (lift !== null) {
        lift ||= clock;
        const t = Math.min(1, (clock - lift) / 1000 / LIFT);
        const eased = t * t * (3 - 2 * t);
        lifted = Math.round(10 * (DISTANCE.min + (FOCUS - DISTANCE.min) * eased)) / 10;
        params.distance = lifted;
        if (t === 1) lift = null;
      }
      if (goal && from && melt < 1) {
        melt = Math.min(1, melt + dt / MELT);
        const t = melt * melt * (3 - 2 * melt);
        for (let i = 0; i < shown.length; i++) shown[i] = from[i] + (goal[i] - from[i]) * t;
        fresh = true;
        if (melt === 1) from = null;
      }
      if (fresh) {
        gl.bindTexture(gl.TEXTURE_2D, relief);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RED, gl.FLOAT, shown);
        for (const target of [slope, smooth])
          passes.slope.run(target, { uRelief: { texture: relief }, uCell: cell });
      }
      const now = `${params.distance} ${params.size} ${detail}`;
      if (fresh || now !== drawn) illuminate();
      fresh = false;
      drawn = now;
      const { rays, coarser } = DETAIL[detail];
      const w = Math.ceil(canvas.width / coarser);
      const h = Math.ceil(canvas.height / coarser);
      if (coarser > 1 && (sketch?.width !== w || sketch.height !== h)) {
        sketch?.release();
        sketch = createTarget(ctx, w, h, kinds.rgba8);
      }
      passes.view.run(coarser > 1 ? sketch : null, {
        uLight: light.read,
        uSlope: smooth,
        uPane: HALF,
        uDistance: params.distance,
        uThick: status.lens?.thick ?? glassDefaults.thick,
        uSoft: spread(),
        uRays: rays,
        ...look(w, h),
        ...palette,
      });
      if (coarser > 1 && sketch) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sketch.framebuffer);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
        const all = [0, 0, canvas.width, canvas.height] as const;
        gl.blitFramebuffer(0, 0, w, h, ...all, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      }
      const moving = lift !== null || melt < 1;
      // The first frame also pays for the shaders. The second tells whether a GPU is at work here.
      if (cost.length < 2) {
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        cost.push(performance.now() - began);
        if (cost[1] > 90) {
          detail = LAST;
          slow = true;
        }
      }
      clearTimeout(resting);
      // Nothing moves, so there is time to draw it once as finely as it can be.
      if (!moving && detail > 0 && !slow)
        resting = window.setTimeout(() => {
          const coarse = detail;
          detail = 0;
          fine = coarse;
          surface?.wake();
        }, 400);
      else if (fine) {
        detail = fine;
        fine = 0;
      }
      return moving;
    },
  });
  shape();

  return {
    shape,
    raise,
    stl: () =>
      goal && status.lens && status.phase === "ready"
        ? toStl(goal, PANE, { ...glassDefaults, thick: status.lens.thick })
        : null,
    wake: () => surface?.wake(),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearTimeout(resting);
      desk.destroy();
      surface?.destroy();
      for (const [name, listener] of Object.entries(listeners))
        canvas.removeEventListener(name, listener as EventListener);
      ctx.dispose();
    },
  };
}
