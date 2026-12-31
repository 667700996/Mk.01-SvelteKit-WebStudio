/**
 * Life, with time for a third dimension. Each generation is a layer of cubes: the newest in front,
 * the ones before it behind, so that a pattern's history is a solid, and the word a layer in it.
 */
import { luminance, readTokens, type RGB } from "../color";
import { createCrew, createDesk } from "../desk";
import { createGL, createProgram, setUniform } from "../gl";
import { createSurface, type Surface } from "../surface";
import { framed } from "../view";
import { typeReady } from "../word";
import { TALL } from "./eden";
import { sow } from "./letters";
import { plotsOf, type Past } from "./past";
import { step, type Field } from "./rule";
import { live, type LifeJob, type LifeNews } from "./work";

export interface LifeParams {
  word: string;
  /** Generations to go back. */
  far: number;
  /** Grow a pattern without a past instead of a word. */
  eden: boolean;
  /** The generation on show: 0 is the word. */
  time: number;
  /** Degrees from the front. */
  turn: number;
}

export interface LifeStatus {
  phase: "blank" | "looking" | "ready" | "growing" | "proving" | "checking" | "proven" | "failed";
  word: string;
  /** Generations that were found, and that were asked for. */
  far: number;
  wish: number;
  /** Letters, or whatever else can be solved by itself, and those that are done. */
  plots: number;
  done: number;
  conflicts: number;
  /** Live cells in the oldest generation, and in the word. */
  first: number;
  cells: number;
  /** Cells that differ from the word once the oldest generation has run forwards. */
  wrong: number;
  /** Milliseconds of searching until the oldest was found. */
  took: number;
  /** Of a garden: in how many ways a past can end where it grows, its size, and its proof. */
  left: number;
  size: [width: number, height: number];
  learned: number;
  checked: number;
  running: boolean;
}

export interface LifeScene {
  /** Takes the word and the wish from the params again. */
  seek(): void;
  play(): void;
  pause(): void;
  wake(): void;
  destroy(): void;
}

/** Generations shown after the word. */
export const AHEAD = 48;
/** Cells around the word: no generation gets out of them. */
const AROUND = AHEAD + 8;
/** Degrees it can be turned to either side. */
export const TURN = 72;
/** Layers of the past that stay in sight. */
const TRAIL = 26;
/** Conflicts that a letter may cost for each time it is asked for one more generation. */
const EFFORT = 40_000;
/** Seconds: a generation of the past, a look at the word and at an end. */
const PACE = { past: 0.62, ahead: 1 / 9, back: 1 / 40, word: 2.4, end: 1.1 };

const VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aCell;   // column, row, generation
uniform float uNow, uTrail, uAspect;
uniform vec2 uMiddle, uTurn, uTilt;   // of the word; cosine and sine
uniform vec4 uView;                   // half of the height at the word, distance, middle
flat out vec3 vNormal;
flat out float vAge, vWord;
out vec2 vOn;
const vec3 NORMALS[6] = vec3[6](vec3(0,0,1), vec3(1,0,0), vec3(0,1,0), vec3(-1,0,0), vec3(0,-1,0), vec3(0,0,-1));
void main() {
  int face = gl_VertexID / 6, corner = gl_VertexID % 6;
  vec2 at = vec2(corner == 1 || corner == 2 || corner == 4 ? 1.0 : -1.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : -1.0);
  vec3 n = NORMALS[face];
  vec3 side = abs(n.z) > 0.5 ? vec3(1, 0, 0) : vec3(0, 0, 1);
  vec3 p = n + side * at.x + cross(n, side) * at.y;
  float age = uNow - aCell.z;
  // The newest generation comes out of the front as the others make room for it.
  float front = min(0.0, -age), back = min(0.0, -age - 0.86);
  float grown = clamp(age + 1.0, 0.0, 1.0);
  vec3 q = vec3(aCell.x + 0.5 - uMiddle.x, uMiddle.y - aCell.y - 0.5, 0.0);
  q.xy += p.xy * 0.44;
  q.z = age < 0.0 ? mix(-grown * 0.86, 0.0, step(0.0, p.z)) : (p.z > 0.0 ? front : back);
  vec3 r = vec3(q.x * uTurn.x + q.z * uTurn.y, q.y, q.z * uTurn.x - q.x * uTurn.y);
  r = vec3(r.x, r.y * uTilt.x - r.z * uTilt.y, r.z * uTilt.x + r.y * uTilt.y);
  float deep = uView.y - r.z;
  vec2 seen = r.xy * uView.y - uView.zw * deep;
  gl_Position = vec4(seen.x / (uView.x * uAspect), seen.y / uView.x, deep * 1.001 - 1.0, deep);
  vNormal = n;
  vAge = clamp(age / uTrail, 0.0, 1.0);
  vWord = aCell.z == 0.0 ? 1.0 : 0.0;
  vOn = at;
}`;
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
flat in vec3 vNormal;
flat in float vAge, vWord;
in vec2 vOn;
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark, uCounts;   // the generation 0 is the word, rather than just the first
out vec4 o;
void main() {
  vec3 own = mix(uInk, uAccent, vWord * uCounts);
  float lit = vNormal.z > 0.5 ? 1.0 : vNormal.y > 0.5 ? 0.62 : vNormal.x > 0.5 ? 0.4 : 0.3;
  // Light ink on dark paper loses light at the sides, dark ink on light paper gains some.
  vec3 color = uDark > 0.5 ? mix(uPaper, own, lit * 0.94) : mix(own, uPaper, (1.0 - lit) * 0.62);
  float edge = max(abs(vOn.x), abs(vOn.y));
  color = mix(color, uPaper, 0.12 * smoothstep(0.86, 0.98, edge));
  float far = pow(vAge, 0.42) * mix(0.97, 0.5, vWord * uCounts);
  o = vec4(mix(color, uPaper, far), 1.0);
}`;

export function createLifeScene(
  canvas: HTMLCanvasElement,
  params: LifeParams,
  events: { onStatus(status: LifeStatus): void; onStats(fps: number): void; onTime(): void },
): LifeScene {
  const ctx = createGL(canvas, { antialias: true, depth: true });
  const { gl } = ctx;
  const program = createProgram(ctx, VERTEX, FRAGMENT);
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
  });

  let destroyed = false;
  let surface: Surface | null = null;
  const status: LifeStatus = {
    phase: "looking",
    word: "",
    far: 0,
    wish: params.far,
    plots: 0,
    done: 0,
    conflicts: 0,
    first: 0,
    cells: 0,
    wrong: 0,
    took: 0,
    left: 0,
    size: [0, 0],
    learned: 0,
    checked: 0,
    running: false,
  };
  const report = (change: Partial<LifeStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  // Generations ---------------------------------------------------------------------

  /** Every cell that lives, generation by generation, and where each one begins. */
  let cells: number[] = [];
  let starts: number[] = [0];
  let from = 0;
  let newest: Field | null = null;
  /** Set when the graphics card has not seen the newest generations yet. */
  let stale = false;
  let middle = [0, 0];
  /** Half the width and height that have to be seen. */
  let half = [20, 12];
  const add = (field: Field) => {
    const at = from + starts.length - 1;
    field.cells.forEach((on, i) => {
      if (on) cells.push(i % field.width, Math.floor(i / field.width), at);
    });
    starts.push(cells.length / 3);
    newest = field;
    stale = true;
  };
  const load = (line: Field[], first: number) => {
    [cells, starts, from] = [[], [0], first];
    line.forEach(add);
    surface?.wake();
  };
  /** What comes of the last one, as far as the clock has got: none of it takes a search. */
  const follow = (time: number) => {
    while (newest && from + starts.length - 2 < Math.min(AHEAD, time)) add(step(newest));
    if (!stale) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, Int16Array.from(cells), gl.DYNAMIC_DRAW);
    stale = false;
  };
  const alive = ({ cells }: Field) => cells.reduce((sum, on) => sum + on, 0);
  const onwards = (field: Field, generations: number) => {
    const line = [field];
    while (line.length <= generations) line.push(step(line[line.length - 1]));
    return line;
  };

  let goal: Field | null = null;
  let plots: ReturnType<typeof plotsOf> = [];
  let pasts: (Past | null)[] = [];
  /** The whole field, so many generations back, from the plots that are known so far. */
  const back = (far: number): Field => {
    const cells = new Uint8Array(goal!.cells.length);
    plots.forEach(({ x, y, goal: own }, k) => {
      const field = pasts[k]?.line[far];
      field?.cells.forEach((on, i) => {
        if (on) cells[(y + Math.floor(i / own.width)) * goal!.width + x + (i % own.width)] = 1;
      });
    });
    return { ...goal!, cells };
  };
  /** Shows what there is of the past while the rest is looked for. */
  const sketch = () => {
    const far = Math.max(0, ...pasts.map((one) => (one ? one.line.length - 1 : 0)));
    load([...Array.from({ length: far }, (_, k) => back(far - k)), goal!], -far);
  };

  // Searching -----------------------------------------------------------------------

  const hire = () => new Worker(new URL("./life.worker.ts", import.meta.url), { type: "module" });
  const here = async () => live;
  const failed = () => {
    halt();
    report({ phase: "failed" });
  };
  let began = 0;
  /** How long this word was looked at, over all its searches. */
  let sought = 0;
  let spent: number[] = [];
  /** Which plots are out for work. */
  let parts: number[] = [];
  const crew = createCrew<LifeJob, LifeNews>(hire, here, {
    news(part, news) {
      const k = parts[part];
      if (news.type === "looking") spent[k] = news.conflicts;
      if (news.type === "past") {
        const { past } = news;
        spent[k] = past.conflicts;
        if (past.line.length > (pasts[k]?.line.length ?? 0)) pasts[k] = past;
        status.done += 1;
        sketch();
      }
      report({ conflicts: spent.reduce((a, b) => a + b, 0) });
    },
    done: settle,
    failed,
  });

  function settle() {
    const far = Math.min(...pasts.map((one) => (one ? one.line.length - 1 : 0)));
    const oldest = back(far);
    // What counts is not what the solver says, but what the rule makes of it.
    const line = onwards(oldest, far);
    const wrong = line[far].cells.reduce((sum, on, i) => sum + (on === goal!.cells[i] ? 0 : 1), 0);
    load(line, -far);
    sought += performance.now() - began;
    report({
      phase: "ready",
      far,
      wrong,
      first: alive(oldest),
      // A search that finds nothing new does not count.
      took: far > status.far ? sought : status.took,
    });
    if (far && !surface?.reduced) {
      show(-far);
      play();
    } else show(0);
  }

  const desk = createDesk<LifeJob, LifeNews>(hire, here, {
    news(news) {
      if (news.type === "growing") {
        const { width, height, cells } = news.field;
        const field = room(width, height, cells);
        load([field], 0);
        const phase = news.left ? "growing" : "proving";
        report({ phase, left: news.left, size: [width, height], cells: alive(news.field) });
      } else if (news.type === "proving") report({ learned: news.learned });
      else if (news.type === "checking") report({ ...news, phase: "checking" });
      else if (news.type === "proven") {
        if (!news.holds) return failed();
        report({
          phase: "proven",
          learned: news.learned,
          checked: news.learned,
          took: performance.now() - began,
        });
      }
    },
    failed,
  });
  /** A garden in the middle of its field, which does not move while the garden grows. */
  const GARDEN = 34;
  const room = (width: number, height: number, cells: Uint8Array): Field => {
    const field = {
      width: GARDEN + 2 * AROUND,
      height: TALL + 2 * AROUND,
      cells: new Uint8Array((GARDEN + 2 * AROUND) * (TALL + 2 * AROUND)),
    };
    const left = AROUND + Math.max(0, Math.round((GARDEN - width) / 2));
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        field.cells[(AROUND + y) * field.width + left + x] = cells[y * width + x];
    return field;
  };

  let asked = 0;
  /** How often this word was asked for: another time looks elsewhere. */
  let turns = 0;
  const seek = async () => {
    const mine = ++asked;
    crew.stop();
    desk.stop();
    halt();
    const word = params.word.trim();
    const wish = params.far;
    if (params.eden) {
      show(0);
      began = performance.now();
      const field = room(0, 0, new Uint8Array(0));
      middle = [field.width / 2, field.height / 2];
      half = [GARDEN / 2 + 1, TALL / 2 + 4];
      goal = null;
      load([field], 0);
      report({ phase: "growing", word: "", far: 0, left: 0, learned: 0, checked: 0, cells: 0 });
      return desk.start({ type: "eden" });
    }
    const same = goal !== null && status.word === word;
    if (!same) {
      await typeReady(canvas, word, 500);
      if (destroyed || mine !== asked) return;
      goal = sow(word, getComputedStyle(canvas).fontFamily, { x: AROUND, y: AROUND });
      plots = plotsOf(goal);
      pasts = plots.map(() => null);
      spent = plots.map(() => 0);
      const { width, height } = goal;
      middle = [width / 2, height / 2];
      half = [width / 2 - AROUND + 4, height / 2 - AROUND + 6];
      turns = sought = 0;
      load([goal], 0);
      show(0);
      report({ word, far: 0, first: 0, cells: alive(goal), wrong: 0, conflicts: 0, took: 0 });
    }
    if (!plots.length) return report({ phase: "blank", word, plots: 0, done: 0 });
    began = performance.now();
    parts = plots.flatMap((_, k) => ((pasts[k]?.line.length ?? 0) <= wish ? [k] : []));
    report({
      phase: "looking",
      wish,
      plots: plots.length,
      done: plots.length - parts.length,
    });
    turns += 1;
    crew.start(
      parts.map((k) => ({
        type: "past",
        goal: plots[k].goal,
        far: wish,
        effort: EFFORT * Math.max(1, wish - 3),
        seed: 1 + k + 64 * turns,
      })),
    );
  };

  // Time ----------------------------------------------------------------------------

  let running = false;
  /** Where the clock stands by itself. Anything else in the params is somebody's hand. */
  let set = 0;
  let wait = 0;
  let rewinding = false;
  function show(time: number) {
    params.time = set = time;
    events.onTime();
    surface?.wake();
  }
  function halt() {
    if (!running) return;
    running = false;
    report({ running });
  }
  function play() {
    if (running || (status.phase !== "ready" && status.phase !== "proven")) return;
    running = true;
    rewinding = false;
    wait = 0.9;
    if (params.time >= AHEAD) show(-status.far);
    report({ running });
    surface?.wake();
  }
  /** Moves the clock: slowly up to the word, a look at it, and on. Then all of it runs back. */
  const tick = (dt: number) => {
    const { far } = status;
    if (wait > 0) return void (wait -= dt);
    let time = params.time;
    if (rewinding) {
      time -= dt / PACE.back;
      if (time <= -far) {
        time = -far;
        rewinding = false;
        wait = PACE.end;
      }
    } else {
      const next = Math.floor(time + 1e-6) + 1;
      time = Math.min(next, time + dt / (time < 0 ? PACE.past : PACE.ahead));
      if (time === 0) wait = PACE.word;
      if (time >= AHEAD) {
        rewinding = true;
        wait = PACE.end;
      }
    }
    show(time);
  };

  // A hand --------------------------------------------------------------------------

  /** From above or below. How far round it is seen from is in the params, for the slider. */
  let tilt = 0.2;
  let hand: { id: number; x: number; y: number } | null = null;
  const listeners = {
    pointerdown(event: PointerEvent) {
      if (event.button) return;
      hand = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
    },
    pointermove(event: PointerEvent) {
      if (hand?.id !== event.pointerId) return;
      const limit = (v: number, most: number) => Math.min(most, Math.max(-most, v));
      params.turn = limit(params.turn + (event.clientX - hand.x) / 4, TURN);
      if (event.pointerType !== "touch") tilt = limit(tilt + (event.clientY - hand.y) / 260, 1.1);
      events.onTime();
      hand = { id: hand.id, x: event.clientX, y: event.clientY };
      surface?.wake();
    },
    pointerup: () => void (hand = null),
    pointercancel: () => void (hand = null),
  };
  for (const [name, listener] of Object.entries(listeners))
    canvas.addEventListener(name, listener as EventListener);

  // A frame -------------------------------------------------------------------------

  let palette: { uPaper: RGB; uInk: RGB; uAccent: RGB; uDark: number } | null = null;
  const turned = () => {
    const angle = (params.turn * Math.PI) / 180;
    return [Math.cos(angle), Math.sin(angle)];
  };
  /** The block of cells that has to be in the picture, as it is seen. */
  const frame = (across: number, down: number, deep: number, aspect: number) => {
    const [c, s] = turned();
    const [d, t] = [Math.cos(tilt), Math.sin(tilt)];
    const corners = [-across, across].flatMap((x) =>
      [-down, down].flatMap((y) =>
        [-deep, 0].map((z): [number, number, number] => {
          const back = z * c - x * s;
          return [x * c + z * s, y * d - back * t, back * d + y * t];
        }),
      ),
    );
    return framed(corners, { aspect, label: Math.min(0.12, 44 / (canvas.clientHeight || 600)) });
  };
  /** The clock's own time goes from one generation to the next with a start and a stop. */
  const eased = (time: number) => {
    const whole = Math.floor(time);
    const part = time - whole;
    if (time >= 0 || part === 0) return time;
    const quick = Math.min(1, part / 0.6);
    return whole + quick * quick * (3 - 2 * quick);
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { uPaper: "--bg-raised", uInk: "--fg", uAccent: "--accent" });
      palette = { ...t, uDark: luminance(t.uPaper) < 0.2 ? 1 : 0 };
    },
    motion(reduced) {
      if (!reduced) return;
      halt();
      show(Math.round(params.time));
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt }) {
      if (params.time !== set) {
        // Somebody moved the slider.
        halt();
        set = params.time;
      }
      if (running) tick(dt);
      const now = eased(params.time);
      const aspect = canvas.width / canvas.height;
      // Room for the word and its past, and more of it for what comes of the word.
      const wide = 1 + 0.35 * Math.min(1, Math.max(0, now) / AHEAD);
      const deep = 1 + Math.min(12, Math.max(0, now - from));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...palette!.uPaper, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      follow(Math.ceil(now) + 1);
      const first = Math.max(0, Math.floor(now) - TRAIL - from);
      const last = Math.min(starts.length - 1, Math.ceil(now) - from + 1);
      if (last > first) {
        program.use();
        const uniforms = {
          ...palette!,
          uNow: now,
          uTrail: TRAIL,
          uAspect: aspect,
          uMiddle: middle,
          uTurn: turned(),
          uTilt: [Math.cos(tilt), Math.sin(tilt)],
          uView: frame(half[0] * wide, half[1] * wide, deep, aspect),
          uCounts: params.eden ? 0 : 1,
        };
        for (const [name, value] of Object.entries(uniforms))
          if (program.uniforms[name]) setUniform(gl, program.uniforms[name], value, () => 0);
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.SHORT, false, 0, 6 * starts[first]);
        gl.vertexAttribDivisor(0, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, starts[last] - starts[first]);
        gl.bindVertexArray(null);
      }
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      return running;
    },
  });

  return {
    seek: () => void seek(),
    play,
    pause: halt,
    wake: () => surface?.wake(),
    destroy() {
      destroyed = true;
      crew.stop();
      desk.destroy();
      surface?.destroy();
      for (const [name, listener] of Object.entries(listeners))
        canvas.removeEventListener(name, listener as EventListener);
      ctx.dispose();
    },
  };
}
