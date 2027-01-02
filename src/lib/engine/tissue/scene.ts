/**
 * A word grown from one cell for each letter.
 *
 * The page comes with a rule that knows an alphabet. A word is planted, grows for 96 steps,
 * and is judged against its drawing. If it is not what was meant, or if you ask, the rule is taught
 * this one word, here: eight dishes at a time, and the word is planted again and again while
 * it learns. Whatever you cut out has to grow back from what is left around it.
 */
import { createGL } from "../gl";
import { mulberry32 } from "../random";
import { createSurface, type Surface } from "../surface";
import alphabet from "./alphabet.rule?url";
import { createCells, type Dish, type Told } from "./cells";
import { judge, type Verdict } from "./judge";
import { createKnife, KNIFE } from "./knife";
import { createLook, type Place } from "./look";
import { planWord, type Plan } from "./plan";
import { ALPHABET, unpack } from "./rule";
import { createTeacher, LESSONS } from "./teacher";
import { typeReady } from "../word";

export { LESSONS, type Told };

export interface TissueParams {
  word: string;
  /** What every cell is told of what is to grow. */
  told: Told;
}

export interface TissueStatus {
  phase: "blank" | "growing" | "grown" | "healing" | "teaching" | "failed";
  word: string;
  /** How far the word is from its drawing, as judge.ts has it. Null until measured. */
  off: number | null;
  /** Whether it is what was meant, and if not, what is wrong with it. */
  verdict: Verdict | null;
  /** How far off this word came out, for each thing that its cells were told. */
  ways: Partial<Record<Told, number>>;
  /** The same, just before the last cut was made and just after it. */
  before: number | null;
  wound: number | null;
  /** Lessons in this one word so far, and how far off each few of them were. */
  lessons: number;
  course: number[];
  /** Cells the word begins with, and places for a cell in its dish. */
  seeds: number;
  room: number;
  age: number;
  canTeach: boolean;
}

/** Steps a word gets to grow or to heal before it is measured. */
export const SETTLED = 96;
/** Good enough to stop teaching, if the class is good as well. */
const TAUGHT = 0.03;
/** How long a grown word is shown while the rule is still learning. */
const LINGER = 48;
/** Dishes of a class, as they are shown. */
const DESK = [4, 2] as const;

export interface TissueScene {
  /** Plants the word in `params`, told what they say, with the rule the page came with. */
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
  const look = createLook(ctx);
  const random = mulberry32(Math.floor(Math.random() * 2 ** 32));

  let known: Float32Array | null = null;
  let plan: Plan | null = null;
  let dish: Dish | null = null;
  let taught = false;
  /** A word not seen before may turn out to be one the rule does not know. A cut is no such thing. */
  let untried = false;
  /** Steps to go until the word is measured. Then it rests: the rule was taught to build a word and
   * to mend it, not to stand for ever, and a lone ? or - would begin to stray. */
  let settling = 0;
  /** Counts plantings and cuts, so that no measurement speaks of a dish that is no longer so. */
  let turn = 0;
  let gone = false;
  let surface: Surface | null = null;

  const status: TissueStatus = {
    phase: "growing",
    word: params.word,
    off: null,
    verdict: null,
    ways: {},
    before: null,
    wound: null,
    lessons: 0,
    course: [],
    seeds: 0,
    room: 0,
    age: 0,
    canTeach: cells.canTeach,
  };
  const tell = (changes: Partial<TissueStatus> = {}) => {
    Object.assign(status, changes, { age: dish?.age ?? 0 });
    onStatus?.({ ...status, course: [...status.course] });
  };

  const teacher = createTeacher(cells, random, (lessons, course, isGood) => {
    tell({ lessons, course: [...course] });
    const isLearnt = (status.off ?? 1) < TAUGHT && !!status.verdict?.right;
    if (lessons >= LESSONS || (isGood && isLearnt)) stop();
  });

  const plant = () => {
    if (!dish) return;
    dish.plant();
    turn++;
    settling = SETTLED;
    tell({ phase: teacher.school ? "teaching" : "growing", before: null, wound: null });
    surface?.wake();
  };

  let asked = 0;
  const grow = async () => {
    const mine = ++asked;
    teacher.leave();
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
      // The same word, told otherwise: what came of the other ways still stands beside it.
      ways: plan.word === status.word ? status.ways : {},
      off: null,
      verdict: null,
      lessons: 0,
      course: [],
      seeds: plan.seeds.length,
      room: plan.width * plan.height,
    });
    surface?.wake();
    if (blank) return;
    cells.setRule(known);
    dish = cells.dish(plan, params.told);
    plant();
  };

  const teach = async () => {
    if (!plan || !dish || teacher.school || !cells.canTeach || params.told !== "genes") return;
    // Another round goes on from what the last one taught.
    const mine = dish;
    const learnt = taught ? await cells.rule() : null;
    if (gone || teacher.school || mine !== dish) return;
    if (learnt) cells.setRule(learnt);
    teacher.begin(plan);
    tell({ lessons: 0, course: [] });
    plant();
  };

  const stop = () => {
    if (!teacher.school) return;
    teacher.leave();
    taught = true;
    plant();
  };

  /** After a while of growing, how did it come out? */
  const measure = async () => {
    const mine = turn;
    const during = !!teacher.school;
    const verdict = judge(await dish!.solid(), plan!);
    if (gone || mine !== turn || during !== !!teacher.school) return;
    const { off, right } = verdict;
    if (!Number.isFinite(off)) return tell({ phase: "failed" });
    if (during) return tell({ off, verdict });
    // Only what the page came with is compared, and before any cut.
    const plain = status.before === null && !status.lessons;
    const ways = plain ? { ...status.ways, [params.told]: off } : status.ways;
    tell({ phase: "grown", off, verdict, ways });
    // One strange letter among many known ones hardly shows in the sum.
    const strange = [...status.word].some((sign) => sign.trim() && !ALPHABET.includes(sign));
    if (untried && (strange || !right)) void teach();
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

  /** Where the word lies on the canvas: a knife has to find it. */
  let view: Place | null = null;
  const draw = () => {
    look.clear();
    view = null;
    if (!dish || !plan) return;
    const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const size = [plan.width, plan.height] as const;
    const { school } = teacher;
    // The class sits in a band along the bottom.
    const rest = school ? Math.min(h * 0.36, (w * (2 * plan.height)) / (4 * plan.width) + 24) : 0;
    view = look.draw(dish.state, size, [1, 1], rest, h - rest, Math.max(0, 1 - dish.age / 24));
    if (school) look.draw(school.state, size, DESK, 0, rest, 0);
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    theme: () => look.theme(canvas),
    stats: (fps) => onStats?.(fps),
    frame({ reduced, dt }) {
      if (!dish) {
        draw();
        return false;
      }
      teacher.pass(dt);
      const { school } = teacher;
      if (reduced) {
        // Only what has settled is shown.
        if (school && settling <= 0 && school.lessons % 40 === 39) plant();
        const moved = settling > 0;
        if (moved) advance(8);
        if (settling <= 0 && (moved || !school)) draw();
        return settling > 0 || !!school;
      }
      if (school || settling > 0) advance(1);
      if (school && dish.age >= SETTLED + LINGER) plant();
      draw();
      return !!school || settling > 0;
    },
  });

  const cut = (x: number, y: number, radius: number) => {
    if (!dish || status.phase === "blank") return;
    if (!teacher.school && status.phase !== "healing")
      tell({ before: status.off, wound: null, phase: "healing" });
    untried = false;
    dish.cut(x, y, radius);
    turn++;
    settling = SETTLED;
    surface?.wake();
  };
  /** How deep did it go? Asked once the hand is off. */
  const probe = async () => {
    if (!dish || teacher.school || status.phase !== "healing") return;
    const mine = turn;
    const wound = await dish.miss();
    if (!gone && mine === turn && status.wound === null) tell({ wound });
  };
  const knife = createKnife(canvas, {
    place: (x, y) =>
      view && [
        (x * canvas.width - view.left) / view.size,
        (y * canvas.height - view.low) / view.size,
      ],
    cut,
    lifted: () => void probe(),
  });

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
      knife.destroy();
      teacher.leave();
      surface?.destroy();
      ctx.dispose();
    },
  };
}
