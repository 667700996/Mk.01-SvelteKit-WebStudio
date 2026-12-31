/**
 * A word grown from one cell for each letter.
 *
 * The page comes with a rule that knows an alphabet. A word is planted, grows for 96 steps,
 * and is measured against its drawing. If it came out badly, or if you ask, the rule is taught
 * this one word, here: eight dishes at a time, and the word is planted again and again while
 * it learns. Whatever you cut out has to grow back from what is left around it.
 */
import { mixOklab, readTokens, type RGB } from "../color";
import { createGL, createPass } from "../gl";
import { mulberry32 } from "../random";
import { createSurface, type Surface } from "../surface";
import alphabet from "./alphabet.rule?url";
import { createCells, type Dish, type School } from "./cells";
import { planWord, type Plan } from "./plan";
import { ALPHABET, unpack } from "./rule";
import { typeReady } from "../word";

export interface TissueParams {
  word: string;
}

export interface TissueStatus {
  phase: "blank" | "growing" | "grown" | "healing" | "teaching" | "failed";
  word: string;
  /**
   * How far the word is from its drawing: the squared error of all cells, as a share of the
   * drawing's own squares. An empty dish is 1 off, one that is overrun more. Null until measured.
   */
  off: number | null;
  /** The same, just before the last cut was made and just after it. */
  before: number | null;
  wound: number | null;
  /** Lessons in this one word so far, and how far off each few of them were. */
  lessons: number;
  course: number[];
  /** Cells the word begins with, and cells alive once it is there. */
  seeds: number;
  age: number;
  canTeach: boolean;
}

/** Steps a word gets to grow or to heal before it is measured. */
export const SETTLED = 96;
/** Worse than this, or with a sign that is not in the alphabet, a word is taught without being asked. */
export const STRANGE = 0.25;
/** Good enough to stop teaching: the word as it is planted, and the dishes in class, cut ones too. */
const TAUGHT = { word: 0.03, dishes: 0.07 };
export const LESSONS = 600;
const RATE = 0.002;
/** How long a grown word is shown while the rule is still learning. */
const LINGER = 48;
/** Radius of a cut, in cells. */
const KNIFE = 3.2;
const DESK = [4, 2] as const;
const GAP = 3;

const DISPLAY = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uState;
uniform vec3 uFrame;     // where the first cell lies, in pixels, and the size of a cell
uniform vec2 uDish;      // cells in a dish
uniform vec2 uShown;     // dishes across and upwards on the screen; in the texture, two across
uniform float uYoung;    // one just after planting, zero later
uniform vec3 uBg, uLow, uMid, uHigh, uFg;
out vec4 outColor;

vec2 hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy);
}

void main() {
  vec2 g = (gl_FragCoord.xy - uFrame.xy) / uFrame.z;
  vec2 room = uDish + ${GAP.toFixed(1)};
  vec2 which = uShown.x > 1.0 ? floor(g / room) : vec2(0.0);
  vec2 l = g - which * room;
  int dish = int(which.x) + int(which.y) * int(uShown.x);
  ivec2 base = ivec2(dish % 2, dish / 2) * ivec2(uDish);
  vec3 color = uBg;

  // The nearest cell and the one after it, the solid ones reaching further.
  vec2 at = floor(l);
  float first = 9.0, second = 9.0;
  vec4 cell = vec4(0.0);
  vec2 away = vec2(0.0), id = vec2(0.0);
  for (int y = -1; y <= 1; y++)
    for (int x = -1; x <= 1; x++) {
      vec2 c = at + vec2(x, y);
      if (any(lessThan(c, vec2(0.0))) || any(greaterThanEqual(c, uDish))) continue;
      vec4 s = texelFetch(uState, ivec3(base + ivec2(c), 0), 0);
      float solid = clamp(s.x, 0.0, 1.0);
      vec2 middle = c + 0.5 + 0.34 * (hash(c) - 0.5) * 2.0 * 0.9 + 0.07 * tanh(s.zw);
      vec2 to = l - middle;
      float d = length(to) - 0.3 * solid;
      if (d < first) { second = first; first = d; cell = s; away = to; id = c; }
      else if (d < second) second = d;
    }

  if (first < 8.0) {
    float solid = smoothstep(0.1, 0.75, cell.x);
    float px = 1.0 / uFrame.z;
    float fine = smoothstep(3.0, 7.0, uFrame.z);
    // What the cell holds besides decides its shade, so parts of a letter tell themselves apart.
    float shade = 0.5 + 0.5 * tanh(0.8 * cell.y + 0.35 * cell.z);
    vec3 ink = shade < 0.5 ? mix(uLow, uMid, shade * 2.0) : mix(uMid, uHigh, shade * 2.0 - 1.0);
    float r = length(away);
    // A dome, lit from above on the left.
    float light = 1.0 + fine * (0.22 * dot(away, normalize(vec2(-0.6, 0.8))) / 0.6 - 0.3 * r * r);
    float wall = mix(1.0, smoothstep(0.02, 0.09 + 1.5 * px, second - first), fine);
    float nucleus = fine * (1.0 - smoothstep(0.13, 0.13 + 1.6 * px, length(away - 0.07 * (hash(id + 7.0) - 0.5))));
    vec3 body = ink * light;
    body = mix(body, mix(uBg, uLow, 0.4) , 0.55 * nucleus);
    color = mix(color, body, solid * mix(0.25, 1.0, wall));
    // Empty places are marked, faintly: this is where cells may go.
    float dot_ = fine * (1.0 - smoothstep(0.05, 0.05 + 1.5 * px, r));
    color = mix(color, uFg, 0.13 * dot_ * (1.0 - solid));
    // The cells it all begins from.
    float ring = (1.0 - smoothstep(0.0, 2.0 * px, abs(r - 0.75 + 0.35 * uYoung) - 0.05)) * uYoung;
    color = mix(color, uMid, ring * step(0.5, cell.x));
  }
  outColor = vec4(color, 1.0);
}`;

export interface TissueScene {
  /** Plants the word in `params`, with the rule the page came with. */
  grow(): void;
  /** Plants the same word again, with the rule as it is now. */
  plant(): void;
  teach(): void;
  stop(): void;
  /** Cuts a hole somewhere into the ink. */
  hurt(): void;
  destroy(): void;
}

export function createTissueScene(
  canvas: HTMLCanvasElement,
  params: TissueParams,
  {
    onStatus,
    onStats,
  }: { onStatus?(status: TissueStatus): void; onStats?(fps: number): void } = {},
): TissueScene {
  const ctx = createGL(canvas, {}, { requireHalfFloat: true });
  const { gl } = ctx;
  const cells = createCells(ctx);
  const display = createPass(ctx, DISPLAY);
  const random = mulberry32(Math.floor(Math.random() * 2 ** 32));

  let known: Float32Array | null = null;
  let plan: Plan | null = null;
  let dish: Dish | null = null;
  let school: School | null = null;
  let lesson: Generator<void> | null = null;
  /** Pieces of a lesson per frame: as many as the frame rate stands. */
  let pace = 2;
  let taught = false;
  /** A word not seen before may turn out to be one the rule does not know. A cut is no such thing. */
  let untried = false;
  /** Steps to go until the word is measured. Then it rests: the rule was taught to build a word and
   * to mend it, not to stand for ever, and a lone ? or - would begin to stray. */
  let settling = 0;
  /** Counts plantings and cuts, so that no measurement speaks of a dish that is no longer so. */
  let turn = 0;
  let gone = false;
  let colors: Record<"uBg" | "uLow" | "uMid" | "uHigh" | "uFg", RGB> | null = null;
  let surface: Surface | null = null;

  const status: TissueStatus = {
    phase: "growing",
    word: params.word,
    off: null,
    before: null,
    wound: null,
    lessons: 0,
    course: [],
    seeds: 0,
    age: 0,
    canTeach: cells.canTeach,
  };
  const tell = (changes: Partial<TissueStatus> = {}) => {
    Object.assign(status, changes, { age: dish?.age ?? 0 });
    onStatus?.({ ...status, course: [...status.course] });
  };

  const leaveSchool = () => {
    school?.release();
    school = lesson = null;
  };

  const plant = () => {
    if (!dish) return;
    dish.plant();
    turn++;
    settling = SETTLED;
    tell({ phase: school ? "teaching" : "growing", before: null, wound: null });
    surface?.wake();
  };

  let asked = 0;
  const grow = async () => {
    const mine = ++asked;
    leaveSchool();
    dish?.release();
    dish = null;
    taught = false;
    untried = true;
    if (!known) return;
    const word = params.word.trim().normalize("NFC");
    await typeReady(canvas, word, 800);
    if (gone || mine !== asked) return;
    plan = planWord(word, getComputedStyle(canvas).fontFamily);
    const blank = !plan.seeds.length;
    tell({
      phase: "blank",
      word: plan.word,
      off: null,
      lessons: 0,
      course: [],
      seeds: plan.seeds.length,
    });
    surface?.wake();
    if (blank) return;
    cells.setRule(known);
    dish = cells.dish(plan);
    plant();
  };

  const teach = async () => {
    if (!plan || !dish || school || !cells.canTeach) return;
    // Another round goes on from what the last one taught.
    const mine = dish;
    const learnt = taught ? await cells.rule() : null;
    if (gone || school || mine !== dish) return;
    if (learnt) cells.setRule(learnt);
    school = cells.school(plan, random);
    lesson = null;
    pace = 2;
    tell({ lessons: 0, course: [] });
    plant();
  };

  const stop = () => {
    if (!school) return;
    leaveSchool();
    taught = true;
    plant();
  };

  /** Goes on teaching for as long as a frame allows. */
  const learn = (dt: number) => {
    pace = dt < 1 / 40 ? Math.min(24, pace + 1) : dt > 1 / 25 ? Math.max(1, pace >> 1) : pace;
    for (let i = 0; i < pace && school; i++) {
      const { lessons } = school;
      const rate =
        RATE * Math.min(1, (lessons + 1) / 20) * Math.min(1, 0.1 + 1.8 * (1 - lessons / LESSONS));
      lesson ??= school.lesson(rate);
      if (!lesson.next().done) continue;
      lesson = null;
      if (school.lessons % 5) continue;
      const mine = school;
      const count = mine.lessons;
      void mine.miss().then((off) => {
        if (gone || mine !== school || !Number.isFinite(off)) return;
        status.course.push(off);
        tell({ lessons: count });
        const late = status.course.slice(-6);
        const mean = late.reduce((sum, v) => sum + v, 0) / late.length;
        const good = late.length === 6 && mean < TAUGHT.dishes && (status.off ?? 1) < TAUGHT.word;
        if (count >= LESSONS || good) stop();
      });
    }
  };

  /** After a while of growing, how did it come out? */
  const measure = async () => {
    const mine = turn;
    const during = !!school;
    const off = await dish!.miss();
    if (gone || mine !== turn || during !== !!school) return;
    if (!Number.isFinite(off)) return tell({ phase: "failed" });
    if (during) return tell({ off });
    tell({ phase: "grown", off });
    // One strange letter among many known ones hardly shows in the sum.
    const strange = [...status.word].some((sign) => sign.trim() && !ALPHABET.includes(sign));
    if (untried && (strange || off > STRANGE)) void teach();
    untried = false;
  };

  const advance = (steps: number) => {
    if (!dish) return;
    for (let i = 0; i < steps; i++) dish.step();
    if (settling <= 0) return;
    settling -= steps;
    if (settling <= 0) void measure();
    else if (dish.age % 8 === 0) tell();
  };

  const frame = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(...(colors?.uBg ?? [0, 0, 0]), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    view = null;
    if (!dish || !plan || !colors) return;
    const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const look = (
      { state }: Dish | School,
      shown: readonly [number, number],
      bottom: number,
      high: number,
      young: number,
    ) => {
      const across = shown[0] * plan!.width + (shown[0] - 1) * GAP;
      const up = shown[1] * plan!.height + (shown[1] - 1) * GAP;
      const size = Math.min((w * 0.95) / across, (high * 0.95) / up);
      const left = (w - size * across) / 2;
      const low = bottom + (high - size * up) / 2;
      const [x, y] = [Math.floor(left), Math.floor(low)];
      display.run(
        null,
        {
          uState: state,
          uFrame: [left, low, size],
          uDish: [plan!.width, plan!.height],
          uShown: shown,
          uYoung: young,
          ...colors,
        },
        [x, y, Math.ceil(size * across) + 1, Math.ceil(size * up) + 1],
      );
      return { left, low, size };
    };
    const rest = school ? Math.min(h * 0.36, (w * (2 * plan.height)) / (4 * plan.width) + 24) : 0;
    const main = look(dish, [1, 1], rest, h - rest, Math.max(0, 1 - dish.age / 24));
    if (school) look(school, DESK, 0, rest, 0);
    view = main;
  };
  let view: { left: number; low: number; size: number } | null = null;

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      const t = readTokens(canvas, { bg: "--bg-raised", fg: "--fg", accent: "--accent" });
      colors = {
        uBg: t.bg,
        uLow: mixOklab(t.bg, t.accent, 0.62),
        uMid: t.accent,
        uHigh: mixOklab(t.accent, t.fg, 0.6),
        uFg: t.fg,
      };
    },
    stats: (fps) => onStats?.(fps),
    frame({ reduced, dt }) {
      if (!dish) {
        frame();
        return false;
      }
      if (school) learn(dt);
      if (reduced) {
        // Only what has settled is shown.
        if (school && settling <= 0 && school.lessons % 40 === 39) plant();
        const moved = settling > 0;
        if (moved) advance(8);
        if (settling <= 0 && (moved || !school)) frame();
        return settling > 0 || !!school;
      }
      if (school || settling > 0) advance(1);
      if (school && dish.age >= SETTLED + LINGER) plant();
      frame();
      return !!school || settling > 0;
    },
  });

  // Cutting --------------------------------------------------------------------

  const cut = (x: number, y: number, radius: number) => {
    if (!dish || status.phase === "blank") return;
    if (!school && status.phase !== "healing")
      tell({ before: status.off, wound: null, phase: "healing" });
    untried = false;
    dish.cut(x, y, radius);
    turn++;
    settling = SETTLED;
    surface?.wake();
  };
  /** How deep did it go? Asked once the hand is off. */
  const probe = async () => {
    if (!dish || school || status.phase !== "healing") return;
    const mine = turn;
    const wound = await dish.miss();
    if (!gone && mine === turn && status.wound === null) tell({ wound });
  };
  let last: [number, number] | null = null;
  /** A finger may be on its way through the page: it cuts once it moves sideways, or is lifted. */
  let waits = false;
  const place = (event: PointerEvent): [number, number] | null => {
    if (!view) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = (1 - (event.clientY - rect.top) / rect.height) * canvas.height;
    return [(x - view.left) / view.size, (y - view.low) / view.size];
  };
  const slice = (event: PointerEvent) => {
    const to = place(event);
    if (!to) return;
    const from = last ?? to;
    const pieces = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / KNIFE));
    for (let i = 1; i <= pieces; i++)
      cut(
        from[0] + ((to[0] - from[0]) * i) / pieces,
        from[1] + ((to[1] - from[1]) * i) / pieces,
        KNIFE,
      );
    last = to;
  };
  const down = (event: PointerEvent) => {
    canvas.setPointerCapture(event.pointerId);
    last = null;
    waits = event.pointerType === "touch";
    if (waits) last = place(event);
    else slice(event);
  };
  const move = (event: PointerEvent) => {
    if (!last) return;
    waits = false;
    slice(event);
  };
  const drop = () => {
    last = null;
    waits = false;
    void probe();
  };
  const up = (event: PointerEvent) => {
    if (waits) slice(event);
    drop();
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", drop);

  fetch(alphabet)
    .then((answer) => {
      if (!answer.ok) throw new Error(String(answer.status));
      return answer.arrayBuffer();
    })
    .then((data) => {
      if (gone) return;
      known = unpack(data);
      void grow();
    })
    .catch(() => !gone && tell({ phase: "failed" }));

  return {
    grow: () => void grow(),
    plant,
    teach: () => void teach(),
    stop,
    hurt() {
      if (!plan) return;
      const ink = [...plan.target.keys()].filter((i) => plan!.target[i] > 0.5);
      const at = ink[Math.floor(random() * ink.length)];
      cut(at % plan.width, Math.floor(at / plan.width), 2 * KNIFE);
      void probe();
    },
    destroy() {
      gone = true;
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", drop);
      surface?.destroy();
      ctx.dispose();
    },
  };
}
