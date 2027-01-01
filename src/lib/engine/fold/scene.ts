/**
 * A sheet of paper on a table: folded flat, cut once, and opened. What is inside the outline is printed
 * on the sheet in colour, and on nothing else. So when all is folded one can see what the theorem says:
 * the colour lies on one side of a straight line, and everything else on the other.
 */
import { readTokens, type RGB } from "../color";
import { createCrew } from "../desk";
import { createGL, createProgram, give, type Program } from "../gl";
import { columns, createShade, SUNLIT, turned } from "../gl/shade";
import { type Point } from "../ground/planar";
import { listen, paletteOf, type Palette } from "../stage";
import { createSurface, type Surface } from "../surface";
import { cameraAt, lensOf, project, spot } from "../view";
import { typeReady } from "../word";
import { momentOf, onwards, OPEN } from "./act";
import { BY_PLACE, createFront, depthAt, FRONT, SETTLED } from "./front";
import { sheetsFor } from "./letters";
import {
  type Batch,
  fallsOut,
  type Film,
  filmOf,
  LINE_LOOKS,
  type Mesh,
  meshOf,
  PAPER_LOOKS,
  resting,
  type Room,
  WIDE,
} from "./mesh";
import type { Motion, Stretch } from "./motion";
import { pattern } from "./pattern";
import { areaOf, type Shape, tight, unbent } from "./shape";
import { folder, type FoldNews, type Sheet } from "./work";
import { type Creased, printed } from "./creases";

export interface FoldParams {
  word: string;
  /** The corners of an outline of one's own, on a sheet of `OWN` by `OWN`, or a word. */
  own: Point[] | null;
  /** 0 flat, 1 folded, 2 cut, 3 open. */
  time: number;
  /** Degrees that the table is turned. */
  turn: number;
}
export interface FoldStatus {
  /** `tight`: edges of an outline cross, or nearly touch. `moving`: it is folded, and learns the way there. */
  phase: "blank" | "tight" | "looking" | "moving" | "ready" | "none" | "failed";
  word: string;
  /** Roots tried and dead ends met, on all sheets together. */
  roots: number;
  conflicts: number;
  facts: Sheet["facts"] | null;
  /** How much of the way is known. */
  share: number;
  /** How much the paper gives on the way, at the worst moment. */
  stretch: Stretch;
  took: number;
  running: boolean;
}
export interface FoldScene {
  /** Looks for the folds. */
  make(): void;
  play(): void;
  pause(): void;
  wake(): void;
  /** The folds as a drawing to print. */
  drawing(): string | null;
  /** Where a point of the flat sheet is on the canvas, in CSS pixels, and back. */
  project(point: Point): Point | null;
  spot(place: Point): Point | null;
  destroy(): void;
}

/** The side of the sheet for an outline of one's own, and how near two edges may come. */
export const OWN = 24;
const NEAREST = 0.8;
export const TURN = 70;

const PLACE = /* glsl */ `
uniform mat3 uLook, uSun;
uniform vec4 uView;             // tall, away, middle
uniform vec3 uMiddle;
uniform float uReach, uAspect;
uniform bool uCast;
out vec3 vNormal, vShade, vToEye;
vec3 toEye(vec3 p) { return vec3(0.0, 0.0, uView.y) * uLook - (p - uMiddle); }
/** How wide a pixel is there, in units of the paper. */
float pixelAt(vec3 p, float tall) {
  return 2.0 * uView.x * (uView.y - (uLook * (p - uMiddle)).z) / (uView.y * tall);
}
void place(vec3 p, vec3 normal) {
  vNormal = normal;
  vec3 q = uLook * (p - uMiddle);
  // The side that is seen is the one that must not lie in its own shadow.
  vToEye = toEye(p);
  vec3 off = dot(normal, vToEye) > 0.0 ? normal : -normal;
  vec3 sun = uSun * (p + (uCast ? 0.0 : 0.006 * uReach) * off - uMiddle) / uReach;
  vShade = sun * 0.5 + 0.5;
  float deep = uView.y - q.z;
  gl_Position = uCast
    ? vec4(sun.xy, -sun.z, 1.0)
    : vec4((q.x * uView.y - uView.z * deep) / (uView.x * uAspect), (q.y * uView.y - uView.w * deep) / uView.x, deep * 1.002 - 2.0, deep);
}`;
const UNBENT: Stretch = { whole: 0, most: 0 };

/** Where the points of the sheet are at this moment, with the thickness of the stack and the way of the cut. */
const FILM = /* glsl */ `
uniform highp sampler2D uFilm;
uniform float uFrame, uLayer;
uniform int uPoints;
uniform vec3 uShift;
uniform vec2 uCutTo; // how far along the cut has come, and how long it takes to come open
vec3 at(uint id, int frame) {
  int k = frame * uPoints + int(id);
  return texelFetch(uFilm, ivec2(k % ${WIDE}, k / ${WIDE}), 0).xyz;
}
vec3 now(uint id) {
  int frame = int(uFrame);
  float part = uFrame - float(frame);
  vec3 p = at(id, frame);
  return part > 0.0 ? mix(p, at(id, frame + 1), part) : p;
}
/** What a corner goes on top of its place in the film. */
vec3 more(vec3 p, float layers, float falls) {
  float open = smoothstep(0.0, 1.0, (uCutTo.x - p.x) / uCutTo.y);
  return vec3(0.0, 0.0, layers * uLayer) + falls * open * uShift;
}`;
const SHEET = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in uvec3 aIds;
layout(location = 1) in vec4 aLooks; // layers below, falls out, its place, which one is the middle beside a fold
${FILM}
${PLACE}
${BY_PLACE}
flat out float vFalls, vPlace;
/** Whether a fold is seen from inside, which means that paper hides it, or should. */
bool isInside(vec3 p, vec3 end, vec3 beside) {
  vec3 along = normalize(end - p), middle = 0.5 * (p + end), outward = middle - beside;
  return dot(outward - dot(outward, along) * along, toEye(middle)) < 0.0;
}
void main() {
  vec3 p = now(aIds.x), q = now(aIds.y), r = now(aIds.z);
  vec3 normal = cross(q - p, r - p);
  vFalls = aLooks.y;
  vPlace = aLooks.z;
  place(p + more(p, aLooks.x, aLooks.y), normal / max(length(normal), 1e-9));
  if (!uCast && aLooks.w > 0.0 && (aLooks.w > 1.5 ? isInside(p, q, r) : isInside(p, r, q))) gl_Position = vec4(0.0);
  if (uSettled && !uCast) gl_Position.z = (2.0 * depthOf(abs(vPlace), 0.0) - 1.0) * gl_Position.w;
}`;
/** Half of a line, on the face to its left, and as wide on the screen wherever it is. */
const LINE = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in uvec3 aIds;
layout(location = 1) in vec4 aLooks; // layers below, falls out, its place, its look
uniform vec2 uSize;
${FILM}
${PLACE}
flat out float vPlace, vLine;
void main() {
  vec3 from = now(aIds.x), to = now(aIds.y);
  vec3 along = to - from;
  vec3 normal = cross(along, now(aIds.z) - from);
  normal /= max(length(normal), 1e-9);
  vec3 across = normalize(cross(normal, along) + 1e-12);
  vec3 p = gl_VertexID < 2 ? from : to;
  // A face that is seen from the edge shows less of its line.
  vec2 way = normalize((uLook * along).xy + 1e-9), side = (uLook * across).xy;
  float seen = max(abs(way.x * side.y - way.y * side.x), 0.2);
  vPlace = aLooks.z;
  vLine = aLooks.w;
  vec3 shift = more(p, aLooks.x, aLooks.y);
  if ((gl_VertexID & 1) == 1) p += across * (aLooks.w > 4.5 ? 1.6 : 1.0) * uSize.x * pixelAt(p, uSize.y) / seen;
  place(p + shift, normal);
}`;
const SOLID = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
uniform vec3 uSize, uAt;
${PLACE}
void main() { place(aPoint * uSize + uAt, aNormal); }`;
const LIGHT = /* glsl */ `
in vec3 vNormal, vShade, vToEye;
uniform vec3 uToSun;
uniform float uDark;
out vec4 o;
${SUNLIT}
vec3 lit(vec3 tint, float ground, float inside) {
  vec3 n = normalize(vNormal);
  if (dot(n, vToEye) < 0.0) n = -n;
  float sun = sunlit(vShade, 0.004, 0.001 + inside);
  if (ground > 0.5) return tint * mix(uDark > 0.5 ? 0.42 : 0.8, 1.0, sun);
  return tint * (0.56 + 0.12 * n.z + 0.42 * max(0.0, dot(n, uToSun)) * sun);
}`;
const PRINT = /* glsl */ `
flat in float vFalls, vPlace;
uniform vec3 uFront, uBack, uPrint, uPrintBack;
uniform float uReach;
${LIGHT}
${FRONT}
/** What is not to be seen casts no shadow on what is. */
vec4 printed(bool close) {
  bool front = dot(vNormal, vToEye) > 0.0;
  vec3 tint = vFalls > 0.5 ? (front ? uPrint : uPrintBack) : (front ? uFront : uBack);
  return vec4(lit(tint, 0.0, close ? 0.5 * uDepth / uReach : 0.0), 1.0);
}`;
const SHEET_COLOUR = /* glsl */ `#version 300 es
precision highp float;
${PRINT}
void main() {
  bool close = isClose(isTurned(vPlace, vNormal, vToEye));
  gl_FragDepth = shownAt(abs(vPlace), close, 0.0);
  // Most paper lies under other paper. It is not worth its light.
  if (isCovered(gl_FragDepth)) discard;
  o = printed(close);
}`;
/** The same without the light, to find out what is on top. */
const SHEET_ORDER = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace;
${FRONT}
void main() { gl_FragDepth = shownAt(abs(vPlace), isClose(isTurned(vPlace, vNormal, vToEye)), 0.0); }`;
/** The same once the order alone counts. It leaves the depth as it is, so what is hidden is never begun. */
const SETTLED_COLOUR = /* glsl */ `#version 300 es
precision highp float;
${PRINT}
void main() { o = printed(true); }`;
/** For the first look, and for the light: only where the paper is, and whether it shows its last side. */
const SHEET_PLACE = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace;
out vec4 o;
${FRONT}
void main() { o = vec4(float(isTurned(vPlace, vNormal, vToEye))); }`;
const LINE_COLOUR = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace, vLine;
uniform vec3 uLines, uWrong;
uniform float uDrawn, uParted;
out vec4 o;
${FRONT}
void main() {
  gl_FragDepth = shownAt(abs(vPlace), isClose(isTurned(vPlace, vNormal, vToEye)), 1.0);
  // Mountains are darker than valleys.
  float dark = vLine < 1.5 ? 0.6 * uDrawn : vLine < 2.5 ? 0.28 * uDrawn : vLine < 3.5 ? 0.4 : vLine < 4.5 ? 0.4 * uParted : 1.0;
  o = vec4(vLine > 4.5 ? uWrong : uLines, dark);
}`;
const SOLID_COLOUR = /* glsl */ `#version 300 es
precision highp float;
uniform bool uCast;
uniform vec3 uTint;
uniform float uGround;
${LIGHT}
${FRONT}
void main() {
  // Whatever stands on the table may stand behind paper. Paper has other depths, but its nearest is known.
  if (!uCast && uGround < 0.5 && isBehind()) discard;
  gl_FragDepth = uCast ? gl_FragCoord.z : 0.5 + 0.5 * gl_FragCoord.z;
  o = uCast ? vec4(1.0) : vec4(lit(uTint, uGround, 0.0), 1.0);
}`;

/** Something on the table, by its corners: along the cut, up, and how thick it is there to either side. */
type Outline = readonly (readonly [number, number, number])[];
/** A knife that leans the way it goes: a blade with one sharp edge, and what it is held by. */
const [LEAN, RISE] = [0.55, 0.835];
const leaning = (up: number, back: number, thick: number) =>
  [up * LEAN - back * RISE, up * RISE + back * LEAN, thick] as const;
const EDGE: Outline = [
  leaning(0, 0, 0),
  leaning(2, 0, 0),
  leaning(2, 0.12, 0.02),
  leaning(0.1, 0.12, 0.02),
];
const BLADE: Outline = [
  leaning(0.1, 0.12, 0.02),
  leaning(2, 0.12, 0.02),
  leaning(2, 0.4, 0.02),
  leaning(0.34, 0.4, 0.02),
];
const GRIP: Outline = [
  leaning(1.75, -0.03, 0.06),
  leaning(3.9, -0.03, 0.06),
  leaning(4.02, 0.08, 0.06),
  leaning(4.02, 0.36, 0.06),
  leaning(3.9, 0.47, 0.06),
  leaning(1.57, 0.47, 0.06),
  leaning(1.57, 0.15, 0.06),
];

/** How large it is, and how high it is held, for a line of length 1. */
const [KNIFE, LIFT] = [0.075, 0.12];
/** The furthest places that it comes to: along the line, and up. */
const KNIFE_ROOM = [
  [-0.08, 0],
  [1.25, 0],
  [1.25, 0.4],
  [0.1, 0.4],
] as const;

/** The table, the blade and its grip, as triangles, and where each of them begins. */
function solids() {
  const data: number[] = [];
  const face = (corners: readonly (readonly number[])[]) => {
    const [b, c] = [1, 2].map((k) => corners[k].map((v, i) => v - corners[0][i]));
    const normal = [
      b[1] * c[2] - b[2] * c[1],
      b[2] * c[0] - b[0] * c[2],
      b[0] * c[1] - b[1] * c[0],
    ];
    for (let i = 2; i < corners.length; i++)
      for (const corner of [corners[0], corners[i - 1], corners[i]])
        data.push(...corner, ...normal);
  };
  const plate = (outline: Outline) => {
    const [near, far] = [-1, 1].map((side) => outline.map(([x, z, thick]) => [x, side * thick, z]));
    face(near);
    face(far);
    near.forEach((corner, i) => {
      const next = (i + 1) % near.length;
      face([corner, near[next], far[next], far[i]]);
    });
  };
  face([
    [-1, -1, 0],
    [1, -1, 0],
    [1, 1, 0],
    [-1, 1, 0],
  ]);
  const blade = data.length / 6;
  plate(EDGE);
  plate(BLADE);
  const grip = data.length / 6;
  plate(GRIP);
  return { data: new Float32Array(data), blade, grip, end: data.length / 6 };
}

const SUN = turned(0.5, 0.95);
const mix = (a: readonly number[], b: readonly number[], part: number) =>
  a.map((v, i) => v + part * (b[i] - v)) as unknown as RGB;

/** A copy to hand over, with what falls out on its left. */
function outlineOf(corners: readonly Point[]): Point[] {
  const loop = corners.map(([x, y]): Point => [x, y]);
  return areaOf(loop) < 0 ? loop.reverse() : loop;
}

/** What is on the table. */
interface Shown {
  sheet: Creased;
  folded: Sheet | null;
  mesh: Mesh;
  film: Film;
  count: number;
}

export function createFoldScene(
  canvas: HTMLCanvasElement,
  params: FoldParams,
  events: { onStatus(status: FoldStatus): void; onStats(fps: number): void; onTime(): void },
): FoldScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const paper = createProgram(ctx, SHEET, SHEET_COLOUR);
  const packet = createProgram(ctx, SHEET, SETTLED_COLOUR);
  const places = createProgram(ctx, SHEET, SHEET_PLACE);
  const order = createProgram(ctx, SHEET, SHEET_ORDER);
  const pencil = createProgram(ctx, LINE, LINE_COLOUR);
  const solid = createProgram(ctx, SOLID, SOLID_COLOUR);
  const shade = createShade(ctx);
  const front = createFront(ctx);
  const film = gl.createTexture();
  /** A batch on the GPU: one row of numbers for each corner, or for each line. */
  const store = (looks: number, each: number) => {
    const array = gl.createVertexArray();
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(array);
    buffers.forEach((buffer, at) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(at);
      if (at) gl.vertexAttribPointer(at, looks, gl.FLOAT, false, 0, 0);
      else gl.vertexAttribIPointer(at, 3, gl.UNSIGNED_INT, 0, 0);
      gl.vertexAttribDivisor(at, each);
    });
    return {
      array,
      buffers,
      fill({ ids, looks }: Batch) {
        [ids, looks].forEach((data, at) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffers[at]);
          gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        });
      },
    };
  };
  const [papers, lines] = [store(PAPER_LOOKS, 0), store(LINE_LOOKS, 1)];
  const { data, blade, grip, end } = solids();
  const [solidArray, solidBuffer] = [gl.createVertexArray(), gl.createBuffer()];
  gl.bindVertexArray(solidArray);
  gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindVertexArray(null);
  ctx.track(() => {
    for (const { array } of [papers, lines, { array: solidArray }]) gl.deleteVertexArray(array);
    for (const buffer of [...papers.buffers, ...lines.buffers, solidBuffer])
      gl.deleteBuffer(buffer);
    gl.deleteTexture(film);
  });

  let destroyed = false;
  let surface: Surface | null = null;
  const status: FoldStatus = {
    phase: "looking",
    word: "",
    roots: 0,
    conflicts: 0,
    facts: null,
    share: 0,
    stretch: UNBENT,
    took: 0,
    running: false,
  };
  const report = (change: Partial<FoldStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // The sheet -----------------------------------------------------------------------

  let shown: Shown | null = null;
  const put = (sheet: Creased, folded: Sheet | null, motion: Motion) => {
    const falls = fallsOut(sheet, folded?.pieces);
    const mesh = meshOf(sheet, folded, falls);
    const made = filmOf(sheet, motion, falls);
    shown = { sheet, folded, mesh, film: made, count: motion.count };
    papers.fill(mesh.paper);
    lines.fill(mesh.lines);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, film);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, WIDE, made.rows, 0, gl.RGBA, gl.FLOAT, made.texels);
    gl.activeTexture(gl.TEXTURE0);
    surface?.wake();
  };

  // Looking for the folds -------------------------------------------------------------

  /** What has come in of each sheet that was tried: the first that folds is taken, not the fastest. */
  let tried: {
    over?: boolean;
    roots: number;
    conflicts: number;
    sheet?: Sheet;
    motion?: Motion;
  }[] = [];
  let taken = -1;
  let began = 0;
  let fresh = false;
  const decide = () => {
    const first = tried.findIndex((one) => !one.over);
    const one = tried[first];
    if (!one?.sheet) return;
    if (taken < 0) {
      taken = first;
      put(one.sheet.creased, one.sheet, resting(one.sheet.creased));
      report({ phase: "moving", facts: one.sheet.facts });
    }
    if (!one.motion) return;
    crew.stop();
    put(one.sheet.creased, one.sheet, one.motion);
    report({
      phase: "ready",
      stretch: one.motion.stretch,
      took: performance.now() - began,
    });
    if (surface?.reduced) {
      if (fresh && !params.own) show(OPEN);
    } else if (fresh && !params.own && !params.time) play();
    fresh = false;
  };
  const crew = createCrew<Shape, FoldNews>(
    () => new Worker(new URL("./fold.worker.ts", import.meta.url), { type: "module" }),
    async () => folder,
    {
      news(part, news) {
        const one = tried[part];
        if (news.type === "laid") {
          if (taken < 0 && !tried.slice(0, part).some((other) => other.roots)) {
            one.roots ||= 1;
            put(news.sheet, null, resting(news.sheet));
          }
        } else if (news.type === "looking") {
          one.roots = news.roots;
          one.conflicts = news.conflicts;
          const sum = (key: "roots" | "conflicts") => tried.reduce((all, t) => all + t[key], 0);
          if (taken < 0) report({ roots: sum("roots"), conflicts: sum("conflicts") });
        } else if (news.type === "none") {
          one.over = true;
          decide();
        } else if (news.type === "folded") {
          one.sheet = news.sheet;
          decide();
        } else if (news.type === "moving") {
          if (part === taken) report({ share: news.share });
        } else if (news.type === "moved") {
          one.motion = news.motion;
          decide();
        }
      },
      nothing(part) {
        tried[part].over = true;
        decide();
      },
      done() {
        if (taken < 0) report({ phase: "none", took: performance.now() - began });
      },
      failed() {
        report({ phase: "failed" });
      },
    },
  );

  let asked = 0;
  const make = async () => {
    const mine = ++asked;
    const { own } = params;
    const word = own ? "" : params.word.trim();
    crew.stop();
    if (status.running) report({ running: false });
    if (!own) await typeReady(canvas, word, 700);
    if (destroyed || mine !== asked) return;
    const shapes = own
      ? [{ loops: [outlineOf(own)], width: OWN, height: OWN }]
      : sheetsFor(word, getComputedStyle(canvas).fontFamily);
    const nothing = {
      roots: 0,
      conflicts: 0,
      facts: null,
      share: 0,
      stretch: UNBENT,
      took: 0,
      word,
    };
    if (!shapes.length) {
      shown = null;
      surface?.wake();
      return report({ phase: "blank", ...nothing });
    }
    fresh = true;
    taken = -1;
    began = performance.now();
    tried = shapes.map(() => ({ roots: 0, conflicts: 0 }));
    // The word is on the sheet at once, whatever the search comes to.
    const wrong = own ? tight(shapes[0], NEAREST) : [];
    const plain = wrong.length ? printed(shapes[0], wrong) : printed(unbent(shapes[0]));
    put(plain, null, resting(plain));
    report({ phase: wrong.length ? "tight" : "looking", ...nothing });
    if (!wrong.length) crew.start(shapes);
  };

  // Time ------------------------------------------------------------------------------

  /** Where time was last put from in here. Anything else is somebody's hand. */
  let set = params.time;
  let rest = 0;
  const show = (time: number) => {
    params.time = set = time;
    events.onTime();
    surface?.wake();
  };
  const halt = () => {
    if (status.running) report({ running: false });
  };
  function play() {
    if (status.phase !== "ready" || status.running) return;
    // Without motion it goes from one end of an act to the next.
    if (surface?.reduced) return show(params.time >= OPEN ? 0 : Math.floor(params.time) + 1);
    if (params.time >= OPEN) show(0);
    rest = params.time ? 0 : 0.2;
    report({ running: true });
    surface?.wake();
  }

  let hand: { id: number; x: number } | null = null;
  const unlisten = listen(canvas, {
    pointerdown(event: PointerEvent) {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX };
      canvas.setPointerCapture(event.pointerId);
    },
    pointermove(event: PointerEvent) {
      if (hand?.id !== event.pointerId) return;
      const by = (120 * (event.clientX - hand.x)) / canvas.clientWidth;
      hand.x = event.clientX;
      params.turn = Math.min(TURN, Math.max(-TURN, params.turn + by));
      events.onTime();
      surface?.wake();
    },
    pointerup: () => void (hand = null),
    pointercancel: () => void (hand = null),
  });

  // A frame ----------------------------------------------------------------------------

  let palette: Palette;
  let wrong: RGB;

  /** Where the eye is, and what it sees, at the time that it is. */
  const viewOf = ({ sheet, folded, film, count }: Shown) => {
    // As long as there is no way to fold it, there is nothing to cut either.
    const moment = momentOf(count > 1 ? params.time : 0);
    const { width, height } = sheet.shape;
    const frame = moment.share * (count - 1);
    const [k, part] = [Math.min(count - 1, Math.floor(frame)), frame % 1];
    const roomAt = (side: 0 | 1): Room =>
      film.rooms[k][side].map(
        (v, i) => v + part * (film.rooms[Math.min(count - 1, k + 1)][side][i] - v),
      ) as Room;
    const [wanted, others] = [roomAt(0), roomAt(1)];
    // Layers have some thickness when they lie on each other, but the whole stack is never a tower.
    const most = folded ? folded.levels.reduce((a, b) => Math.max(a, b), 1) : 1;
    const [a, b] = film.rooms[count - 1];
    const packet = Math.max(
      ...[0, 1].map((i) => Math.max(a[i + 3], b[i + 3]) - Math.min(a[i], b[i])),
    );
    const settled = Math.max(0, (moment.share - 0.6) / 0.4) ** 2;
    const layer = Math.min(0.03, (0.06 * packet) / most) * settled;
    const high = most * layer;
    // The knife parts them by a little. When they are open, they lie one above the other, or side by side.
    const beside = width > 1.15 * height ? [0, 1.06 * height, 0] : [1.06 * width, 0, 0];
    const little = [0, 0.09 * Math.max(others[3] - others[0], 0.4 * width), 0];
    const shift = mix(little, beside, moment.open);
    const all = wanted.map((v, i) => {
      const place = v + shift[i % 3] * moment.apart;
      return i < 3 ? Math.min(place, others[i]) : Math.max(place, others[i]);
    });
    // The folded sheet is small. The eye comes nearer, but one should see that it is small.
    const least = 0.16 * Math.max(width, height);
    const room = all.map((v, i) => (i % 3 ? v : i ? Math.max(v, least) : Math.min(v, -least)));
    room[5] += high;
    const middle = [0, 1, 2].map((i) => (room[i] + room[i + 3]) / 2);
    const look = turned((params.turn * Math.PI) / 180, 1.14 - 0.46 * moment.share);
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => {
      const [x, y, z] = [0, 1, 2].map((i) => room[i + (n & (1 << i) ? 3 : 0)]);
      return [x, y, z] as const;
    });
    // From one end of the line to the other, and all the places that the knife comes to.
    const left = Math.min(others[0], wanted[0]);
    const wide = Math.max(others[3], wanted[3]) - left;
    const near = (from: number, to: number) => from + moment.back * (to - from);
    for (const [along, up] of KNIFE_ROOM)
      corners.push([
        near(middle[0], left + along * wide),
        near(middle[1], 0),
        near(middle[2], up * wide),
      ]);
    const camera = cameraAt(canvas, { look, middle }, corners, { label: 48, most: 0.12, far: 6 });
    const reach =
      (0.62 + 0.3 * moment.back) * Math.hypot(...[0, 1, 2].map((i) => room[i + 3] - room[i]));
    // A little air around it.
    camera.view[0] *= 1.08;
    const pile = { layer, high };
    return { moment, frame, shift, camera, reach, left, wide, pile };
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    // Fine lines side by side break up where a pixel is large.
    scale: devicePixelRatio < 1.5 ? 1.5 : 1,
    theme() {
      palette = paletteOf(canvas);
      wrong = readTokens(canvas, { wrong: "--danger" }).wrong;
    },
    motion(reduced) {
      if (reduced && status.running) {
        halt();
        show(OPEN);
      }
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      const { uPaper, uInk, uAccent, uDark } = palette;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...mix(uPaper, uInk, uDark ? 0.02 : 0.07), 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!shown) return false;
      if (params.time !== set) {
        // Somebody moved the slider.
        halt();
        set = params.time;
      }
      if (status.running) {
        const next = onwards(params.time, rest, dt);
        rest = next.rest;
        show(next.time);
        if (next.time >= OPEN) halt();
      }
      const { mesh, folded } = shown;
      const { moment, frame, shift, camera, reach, left, wide, pile } = viewOf(shown);
      const shared = {
        ...lensOf(camera),
        uSun: columns(SUN),
        uToSun: SUN[2],
        uReach: reach,
        uDark,
        uDepth: folded ? depthAt(moment.share) : 0,
        uPlaces: folded?.heights.length ?? 0,
        uSettled: !!folded && moment.share >= SETTLED,
      };
      const wood = (part: number) => mix(uPaper, uInk, part);
      // How long a piece of the cut hangs open behind the knife.
      const opens = 0.5 * wide;
      const sheet = {
        ...shared,
        uFrame: Math.min(frame, shown.count - 1),
        uLayer: pile.layer,
        uShift: shift,
        uCutTo: [left + moment.apart * (wide + opens), opens],
        uFront: uDark ? wood(0.86) : ([1.02, 1.02, 1.02] as RGB),
        uBack: wood(uDark ? 0.6 : 0.24),
        uPrint: uAccent,
        uPrintBack: mix(uAccent, uDark ? uInk : uPaper, 0.42),
        uLines: uDark ? uPaper : uInk,
        uWrong: wrong,
        // Once it has been cut, the folds are only marks in the paper.
        uDrawn: folded ? 1 - 0.55 * moment.open : 0.5,
        uParted: moment.apart,
        // So many pixels to either side of a line, and in the height of the picture.
        uSize: [Math.max(0.6, 0.32 * (canvas.width / canvas.clientWidth)), canvas.height],
      };
      for (const program of [paper, packet, places, order, pencil]) {
        program.use();
        give(gl, program, sheet);
        const { uniforms } = program;
        gl.uniform1i(uniforms.uPoints, mesh.points);
        gl.uniform1i(uniforms.uFilm, 1);
        gl.uniform1i(uniforms.uNearest, 2);
        gl.uniform1i(uniforms.uSwinging, 3);
        gl.uniform1i(uniforms.uChosen, 4);
        gl.uniform1i(uniforms.uShade, 0);
      }
      solid.use();
      give(gl, solid, shared);
      gl.uniform1i(solid.uniforms.uShade, 0);
      gl.uniform1i(solid.uniforms.uNearest, 2);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, film);
      gl.activeTexture(gl.TEXTURE0);

      const drawSheet = (by: Program, values: Record<string, boolean> = {}) => {
        by.use();
        give(gl, by, values);
        gl.bindVertexArray(papers.array);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.paper.count);
      };
      const drawLines = () => {
        pencil.use();
        gl.bindVertexArray(lines.array);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, mesh.lines.count);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      };
      const drawKnife = (cast: boolean) => {
        if (!moment.knife) return;
        const { along, lift, size } = moment.knife;
        const scale = KNIFE * size * wide;
        solid.use();
        gl.bindVertexArray(solidArray);
        give(gl, solid, {
          uCast: cast,
          uGround: 0,
          uTint: wood(uDark ? 0.8 : 0.3),
          uSize: [scale, scale, scale],
          uAt: [left + (1.12 * along - 0.06) * wide, 0, LIFT * lift * wide],
        });
        gl.drawArrays(gl.TRIANGLES, blade, grip - blade);
        give(gl, solid, { uTint: wood(uDark ? 0.3 : 0.86) });
        gl.drawArrays(gl.TRIANGLES, grip, end - grip);
      };
      gl.enable(gl.DEPTH_TEST);
      const looks = !!shared.uDepth && !shared.uSettled;
      if (looks || moment.knife)
        front.near(canvas.width, canvas.height, () =>
          drawSheet(places, { uCast: false, uSettled: false }),
        );
      if (looks) front.choose(() => drawSheet(order));
      shade.cast(() => {
        drawSheet(places, { uCast: true });
        drawKnife(true);
      });
      gl.viewport(0, 0, canvas.width, canvas.height);
      solid.use();
      gl.bindVertexArray(solidArray);
      give(gl, solid, {
        uCast: false,
        uGround: 1,
        uTint: wood(uDark ? 0.02 : 0.07),
        uSize: [40 * reach, 40 * reach, 1],
        uAt: [0, 0, -0.004 * reach],
      });
      gl.drawArrays(gl.TRIANGLES, 0, blade);
      drawSheet(shared.uSettled ? packet : paper);
      drawLines();
      if (moment.knife) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        drawKnife(false);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      return status.running;
    },
  });

  return {
    make: () => void make(),
    play,
    pause: halt,
    wake: () => surface?.wake(),
    drawing: () =>
      shown?.folded ? pattern(shown.sheet, shown.folded.ways, status.word || "An outline") : null,
    project([x, y]) {
      if (!shown) return null;
      const { width, height } = shown.sheet.shape;
      return project(viewOf(shown).camera, canvas, [x - width / 2, y - height / 2, 0]);
    },
    spot(at) {
      if (!shown) return null;
      const { width, height } = shown.sheet.shape;
      const [x, y] = spot(viewOf(shown).camera, canvas, at);
      return [x + width / 2, y + height / 2];
    },
    destroy() {
      destroyed = true;
      crew.stop();
      surface?.destroy();
      unlisten();
      ctx.dispose();
    },
  };
}
