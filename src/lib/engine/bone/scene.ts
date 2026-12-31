/**
 * A plate cut from a sheet, hung in front of a wall, with a weight on it.
 *
 *   grow    a worker sends the bone, the forces in it and the bend, round by round
 *   settle  the picture follows, a little behind, so that bone seems to flow
 *   view    per pixel: the front of the plate, or its cut edge, or its shadow
 *
 * The bend is the one that was solved for, drawn several times larger.
 */
import { luminance, readTokens, rotateHue, type RGB } from "../color";
import { createDesk } from "../desk";
import { createGL, createPass } from "../gl";
import { toSvg } from "../glyph/outline";
import { createSurface, type Surface } from "../surface";
import { rasteriseWord, typeReady } from "../word";
import type { BoneJob, BoneNews, ProofJob, ProofNews } from "./design";
import { BEND, grams, HIGH, peek, WIDE, type Site, type Spot } from "./sheet";

export interface BoneParams {
  word: string;
  kilos: number;
  /** Millimetres. */
  may: number;
  weight: Spot;
  feet: Spot[];
  /** Colours for what is pulled and what is pressed. */
  forces: boolean;
}

export interface BoneStatus {
  phase: "growing" | "ready" | "failed";
  word: string;
  round: number;
  rounds: number;
  /** Millimetres the weight sags, and grams of bone. */
  sag: number;
  bone: number;
  /** Grams of letters. */
  letters: number;
  /** Even a solid sheet would sag this far, which is more than allowed. */
  never: number | null;
  /** What was asked of the bone in the end. */
  asked: number;
  /** The sag on the coarser of the two grids that the finished plate was solved on. */
  rough: number;
  /** Grams that no shape can do without. */
  floor: number | null;
  /** The floor is final. */
  proven: boolean;
  /** How many times larger the bend is drawn. */
  larger: number;
  /** Seconds. */
  took: number;
}

/** Where the sheet lies in the stage: CSS pixels of its lower left corner, and to a millimetre. */
export interface Layout {
  left: number;
  bottom: number;
  scale: number;
}

export interface BoneEvents {
  onStatus(status: BoneStatus): void;
  onLayout(layout: Layout): void;
  /** Millimetres that the weight hangs lower in the picture. */
  onDrop(drop: number): void;
  onStats(fps: number): void;
}

export interface BoneScene {
  /** Takes everything from the params again. Fresh: forgets the bone there was. */
  grow(fresh: boolean): void;
  /** The outline as a drawing, in millimetres. */
  svg(): string | null;
  wake(): void;
  destroy(): void;
}

export { HIGH, WIDE };

/** The bend is drawn so many times larger that nothing moves further than this, in millimetres. */
const FURTHEST = 7;
/** Letters are kept on a grid this much finer than a millimetre. */
const FINER = 4;
/** Room around the sheet, in millimetres: for the readouts above, and for the weight below. */
const ROOM = { side: 12, above: 15, below: 27 };
/** Rounds that every wish gets, however soon the next one comes. */
const AT_LEAST = 3;
/** Seconds in which the picture makes up most of what it is behind. */
const LAG = 0.12;

const VIEW = `#version 300 es
precision highp float;
uniform sampler2D uShape;
uniform sampler2D uForce;
uniform sampler2D uLetters;
uniform sampler2D uBend;
uniform vec2 uSheet;
uniform vec4 uFrame;   // where the picture begins, and its size, in mm
uniform vec2 uDeep;    // how far the back of the plate is shifted against its front
uniform float uPixel;
uniform float uFine;   // the level of the letters that has pixels as large
uniform float uForces;
uniform float uDark;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uPull;
uniform vec3 uPress;
in vec2 vUv;
out vec4 outColor;

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

float within(vec2 p) {
  vec2 rim = min(p, uSheet - p);
  return min(rim.x, rim.y);
}
/** More than a half inside the plate. */
float solid(vec2 p) {
  // No mip levels by themselves here: neighbouring pixels may be looking at far apart places.
  float s = max(textureLod(uShape, p / uSheet, 0.0).r, textureLod(uLetters, p / uSheet, uFine).r);
  return min(s, 0.5 + within(p));
}
/** The same with soft edges, for shadows. */
float cloud(vec2 p, float lod) {
  vec2 at = p / uSheet;
  float s = max(textureLod(uShape, at, lod).r, textureLod(uLetters, at, lod + 2.0).r);
  // Past the rim there is no plate, and the softer the look, the further it fades.
  return s * smoothstep(-2.5 * exp2(lod), 0.0, within(p));
}
vec2 slope(vec2 p) {
  const vec2 e = vec2(0.7, 0.0);
  return vec2(solid(p + e.xy) - solid(p - e.xy), solid(p + e.yx) - solid(p - e.yx));
}
/** Which way is out of the plate, near its edge. Smoother than the edge itself. */
vec2 outward(vec2 p) {
  const vec2 e = vec2(1.5, 0.0);
  vec2 g = vec2(cloud(p + e.xy, 1.0) - cloud(p - e.xy, 1.0), cloud(p + e.yx, 1.0) - cloud(p - e.yx, 1.0));
  return -normalize(g + 1e-6);
}

/** Colour of the material at a point of the plate. */
vec3 stuff(vec2 p) {
  float letter = smoothstep(0.35, 0.65, textureLod(uLetters, p / uSheet, uFine).r);
  float force = (textureLod(uForce, p / uSheet, 0.0).r * 255.0 - 128.0) / 127.0;
  vec3 plain = mix(linear(uPaper), linear(uInk), mix(0.32, 0.4, uDark));
  vec3 tint = linear(force > 0.0 ? uPull : uPress);
  float much = uForces * pow(min(abs(force), 1.0), 0.55);
  vec3 bone = mix(plain, tint, much);
  return mix(bone, mix(linear(uInk), tint, mix(0.02, 0.14, uDark) * much), letter);
}

void main() {
  vec2 p = uFrame.xy + vUv * uFrame.zw;
  // The picture is of the bent plate: look up where this point was before it bent.
  vec2 bend = texture(uBend, clamp(p, vec2(0.0), uSheet) / uSheet).xy;
  bend = texture(uBend, clamp(p - bend, vec2(0.0), uSheet) / uSheet).xy;
  p -= bend;

  vec3 paper = linear(uPaper);
  // The wall, a finger's breadth behind, in the shadow of the plate.
  vec2 behind = p - uDeep * 2.6;
  float shade = 0.4 * cloud(behind, 2.0) + 0.35 * cloud(behind - uDeep * 0.4, 3.0) + 0.25 * cloud(behind - uDeep * 0.8, 4.0);
  vec3 color = paper * (1.0 - mix(0.3, 0.7, uDark) * shade);

  // The cut edge: go from the front to the back until there is plate.
  const int STEPS = 20;
  float before = 0.0;
  for (int i = 1; i <= STEPS; i++) {
    float t = float(i) / float(STEPS);
    if (solid(p - uDeep * t) <= 0.5) { before = t; continue; }
    float after = t;
    for (int k = 0; k < 4; k++) {
      float mid = (before + after) / 2.0;
      if (solid(p - uDeep * mid) > 0.5) after = mid; else before = mid;
    }
    vec2 at = p - uDeep * after;
    vec2 away = outward(at);
    float light = 0.5 + 0.5 * dot(away, normalize(vec2(-0.5, 0.85)));
    vec3 side = stuff(at - away * 1.2);
    color = side * mix(mix(0.42, 0.25, uDark), mix(0.86, 0.75, uDark), light) * mix(1.0, 0.8, after);
    break;
  }

  // The front, with its edge as sharp as a pixel.
  float s = solid(p) - 0.5;
  float steep = max(length(slope(p)) / 1.4, 0.12);
  float cover = clamp(0.5 + s / steep / uPixel, 0.0, 1.0);
  vec3 front = stuff(p);
  // A thin bevel catches the light.
  vec2 turn = -slope(p);
  float rim = 1.0 - smoothstep(0.0, 0.9, s / steep);
  front *= 1.0 + mix(0.12, 0.3, uDark) * rim * dot(turn, vec2(-0.5, 0.85));
  color = mix(color, front, cover);
  outColor = vec4(gamma(clamp(color, 0.0, 1.0)), 1.0);
}`;

/** Spreads a picture `nx` cells wide over one of another size. */
function spread(from: Uint8Array | Float32Array, nx: number, to: Float32Array, wide = WIDE) {
  const step = nx / wide;
  const ny = (nx * HIGH) / WIDE;
  for (let i = 0; i < to.length; i++)
    to[i] = peek(from, nx, ny, ((i % wide) + 0.5) * step, (Math.floor(i / wide) + 0.5) * step);
}

/** A round number of times that makes a bend easy to see, and no more. */
function enlarge(bend: Float32Array) {
  let most = 1e-6;
  for (let i = 0; i < bend.length; i += 2) most = Math.max(most, Math.hypot(bend[i], bend[i + 1]));
  const steps = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
  return steps.findLast((step) => step * most <= FURTHEST) ?? 0;
}

export function createBoneScene(
  canvas: HTMLCanvasElement,
  params: BoneParams,
  events: BoneEvents,
): BoneScene {
  const ctx = createGL(canvas);
  const { gl } = ctx;
  const view = createPass(ctx, VIEW);

  const texture = (format: number, width: number, height: number, levels: number) => {
    const made = gl.createTexture()!;
    ctx.track(() => gl.deleteTexture(made));
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
    const min = levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { texture: made };
  };
  const rows = ((BEND - 1) * HIGH) / WIDE + 1;
  const uShape = texture(gl.R8, WIDE, HIGH, 6);
  const uForce = texture(gl.R8, WIDE, HIGH, 1);
  const uLetters = texture(gl.R8, WIDE * FINER, HIGH * FINER, 8);
  // Halves: every GPU can go smoothly from one to the next.
  const uBend = texture(gl.RG16F, BEND, rows, 1);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const upload = (
    into: { texture: WebGLTexture },
    width: number,
    height: number,
    data: Uint8Array,
    mips: boolean,
  ) => {
    gl.bindTexture(gl.TEXTURE_2D, into.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RED, gl.UNSIGNED_BYTE, data);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  };

  // What is on show follows what was found.
  const shape = { now: new Float32Array(WIDE * HIGH), goal: new Float32Array(WIDE * HIGH) };
  const force = {
    now: new Float32Array(WIDE * HIGH).fill(128),
    goal: new Float32Array(WIDE * HIGH).fill(128),
  };
  const bend = { now: new Float32Array(2 * BEND * rows), goal: new Float32Array(2 * BEND * rows) };
  const bytes = new Uint8Array(WIDE * HIGH);
  const fine = { letters: new Uint8Array(WIDE * HIGH * FINER ** 2) };
  let settled = false;
  let finished = false;
  let surface: Surface | null = null;
  let destroyed = false;
  let began = 0;
  let frame = { x: 0, y: 0, width: 1, height: 1 };
  let palette = {
    uPaper: [1, 1, 1] as RGB,
    uInk: [0, 0, 0] as RGB,
    uPull: [1, 0, 1] as RGB,
    uPress: [0, 0, 1] as RGB,
    uDark: 0,
  };

  const status: BoneStatus = {
    phase: "growing",
    word: params.word,
    round: 0,
    rounds: 0,
    sag: 0,
    bone: 0,
    letters: 0,
    never: null,
    asked: params.may,
    rough: 0,
    floor: null,
    proven: false,
    larger: 1,
    took: 0,
  };
  const report = (change: Partial<BoneStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  const desk = createDesk<BoneJob, BoneNews>(
    () => new Worker(new URL("./bone.worker.ts", import.meta.url), { type: "module" }),
    () => import("./design").then(({ createGrower }) => createGrower()),
    {
      news(news) {
        if (news.type === "never") return report({ never: news.sag });
        spread(news.shape, news.nx, shape.goal);
        spread(news.force, news.nx, force.goal);
        const larger = enlarge(news.bend);
        for (let i = 0; i < news.bend.length; i++) bend.goal[i] = news.bend[i] * larger;
        settled = false;
        finished = news.type === "done";
        surface?.wake();
        const { sag } = news;
        const bone = grams(news.bone);
        if (news.type === "live") rounds += 1;
        if (waiting && rounds >= AT_LEAST) return void grow(false);
        if (news.type === "live")
          return report({
            phase: "growing",
            round: news.round,
            rounds: news.rounds,
            sag,
            bone,
            larger,
          });
        const took = (performance.now() - began) / 1000;
        const { asked, rough } = news;
        report({ phase: "ready", sag, rough, bone, asked, took, larger });
        prover.start({ ...site!, field: news.field, may: asked, kilos: params.kilos });
      },
      failed: () => report({ phase: "failed" }),
    },
    true,
  );

  const prover = createDesk<ProofJob, ProofNews>(
    () => new Worker(new URL("./bone.worker.ts", import.meta.url), { type: "module" }),
    () => import("./design").then(({ proveShape }) => proveShape),
    {
      news: ({ bone }) => report({ floor: grams(bone) }),
      done: () => report({ proven: true }),
      // Without a floor there is still a plate.
      failed: () => report({ floor: null, proven: true }),
    },
  );

  let site: Site | null = null;
  /** Rounds heard of since the last start, and whether something has changed since. */
  let rounds = 0;
  let waiting = false;
  let asked = 0;
  let drawn = "";
  let letters = new Float32Array(WIDE * HIGH);
  const grow = async (fresh: boolean) => {
    const word = params.word.trim();
    // A hand moves faster than bone grows: let the last wish have a few rounds before the next.
    if (site && status.phase === "growing" && !fresh && word === drawn && rounds < AT_LEAST)
      return void (waiting = true);
    waiting = false;
    rounds = 0;
    const mine = ++asked;
    if (word !== drawn || !site) {
      await typeReady(canvas, word);
      if (destroyed || mine !== asked) return;
      const font = (px: number) => `700 ${px}px ${getComputedStyle(canvas).fontFamily}`;
      const { coverage } = rasteriseWord(word, WIDE * FINER, HIGH * FINER, font, 1);
      fine.letters = Uint8Array.from(coverage, (c) => 255 * c);
      letters = new Float32Array(WIDE * HIGH);
      for (let y = 0; y < HIGH * FINER; y++)
        for (let x = 0; x < WIDE * FINER; x++)
          letters[Math.floor(y / FINER) * WIDE + Math.floor(x / FINER)] +=
            coverage[y * WIDE * FINER + x] / FINER ** 2;
      drawn = word;
      fresh = true;
      upload(uLetters, WIDE * FINER, HIGH * FINER, fine.letters, true);
      surface?.wake();
    }
    began = performance.now();
    finished = false;
    report({
      phase: "growing",
      word,
      never: null,
      floor: null,
      proven: false,
      letters: grams(letters.reduce((a, b) => a + b, 0)),
    });
    const { kilos, may } = params;
    const weight = { ...params.weight };
    const feet = params.feet.map((foot) => ({ ...foot }));
    site = { letters, weight, feet };
    prover.stop();
    desk.start({ ...site, kilos, may, fresh });
  };

  const layout = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    const across = WIDE + 2 * ROOM.side;
    const up = HIGH + ROOM.above + ROOM.below;
    const scale = Math.min(w / across, h / up);
    frame = {
      width: w / scale,
      height: h / scale,
      x: -(w / scale - WIDE) / 2,
      y: -ROOM.below - (h / scale - up) / 2,
    };
    events.onLayout({ left: -frame.x * scale, bottom: -frame.y * scale, scale });
  };

  let hung = -1;
  const settle = (pace: number) => {
    let most = 0;
    for (const { now, goal } of [shape, force, bend])
      for (let i = 0; i < now.length; i++) {
        const step = (goal[i] - now[i]) * pace;
        now[i] += step;
        most = Math.max(most, Math.abs(step));
      }
    settled = pace === 1 || most < 0.05;
    if (settled) for (const { now, goal } of [shape, force, bend]) now.set(goal);
    for (let i = 0; i < bytes.length; i++) bytes[i] = shape.now[i] + 0.5;
    upload(uShape, WIDE, HIGH, bytes, true);
    for (let i = 0; i < bytes.length; i++) bytes[i] = force.now[i] + 0.5;
    upload(uForce, WIDE, HIGH, bytes, false);
    gl.bindTexture(gl.TEXTURE_2D, uBend.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BEND, rows, gl.RG, gl.FLOAT, bend.now);
    const { x, y } = params.weight;
    const at = Math.round((y / HIGH) * (rows - 1)) * BEND + Math.round((x / WIDE) * (BEND - 1));
    const drop = -bend.now[2 * at + 1];
    if (Math.abs(drop - hung) > 0.02) events.onDrop((hung = drop));
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    resize: layout,
    theme() {
      const { paper, ink, accent } = readTokens(canvas, {
        paper: "--bg-raised",
        ink: "--fg",
        accent: "--accent",
      });
      palette = {
        uPaper: paper,
        uInk: ink,
        uPull: rotateHue(accent, 78),
        uPress: accent,
        uDark: luminance(paper) < 0.2 ? 1 : 0,
      };
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      if (!settled) settle(reduced ? 1 : 1 - Math.exp(-dt / LAG));
      view.run(null, {
        uShape,
        uForce,
        uLetters,
        uBend,
        uSheet: [WIDE, HIGH],
        uFrame: [frame.x, frame.y, frame.width, frame.height],
        uDeep: [3.4, -4.2],
        uPixel: frame.width / canvas.width,
        uFine: Math.max(0, Math.log2((frame.width / canvas.width) * FINER)),
        uForces: params.forces ? 1 : 0,
        ...palette,
      });
      return !settled;
    },
  });
  void grow(true);

  return {
    grow: (fresh) => void grow(fresh),
    svg() {
      if (!finished) return null;
      const [w, h] = [WIDE * FINER, HIGH * FINER];
      const all = new Float32Array(w * h);
      spread(shape.goal, WIDE, all, w);
      const alpha = new Uint8Array(w * h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          // Drawings run from the top.
          alpha[(h - 1 - y) * w + x] = Math.max(fine.letters[i], all[i]);
        }
      return toSvg(alpha, w, h, 0, 1 / FINER);
    },
    wake: () => surface?.wake(),
    destroy() {
      destroyed = true;
      surface?.destroy();
      desk.destroy();
      prover.destroy();
      ctx.dispose();
    },
  };
}
