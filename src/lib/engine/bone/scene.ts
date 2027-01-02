/**
 * A plate cut from a sheet, hung in front of a wall, with a weight on it. The bend is the one that
 * was solved for, drawn several times larger.
 *
 *   grow    a worker sends the bone, the forces in it and the bend, round by round
 *   settle  the picture follows, a little behind, so that bone seems to flow
 *   view    per pixel: the front of the plate, or its cut edge, or its shadow
 */
import { createDesk } from "../desk";
import { createGL } from "../gl";
import { paletteOf } from "../stage";
import { createSurface, type Surface } from "../surface";
import { typeReady } from "../word";
import type { BoneJob, BoneNews, ProofJob, ProofNews } from "./design";
import { createFollow } from "./follow";
import { type Letters, lettersOf, outlined } from "./letters";
import { createPicture, frameOf, inksOf } from "./picture";
import { grams, HIGH, WIDE, type Site, type Spot } from "./sheet";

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

interface BoneEvents {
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

/** Rounds that every wish gets, however soon the next one comes. */
const AT_LEAST = 3;
/** News of the weight is worth telling if it hangs so much lower or higher, in millimetres. */
const NEWS = 0.02;

const hire = () => new Worker(new URL("./bone.worker.ts", import.meta.url), { type: "module" });

export function createBoneScene(
  canvas: HTMLCanvasElement,
  params: BoneParams,
  events: BoneEvents,
): BoneScene {
  const ctx = createGL(canvas);
  const picture = createPicture(ctx, canvas);
  const follow = createFollow();
  let surface: Surface | null = null;
  let frame = frameOf({ width: 1, height: 1 });
  let inks: ReturnType<typeof inksOf>;
  let hung = -1;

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

  let letters: Letters | null = null;
  let site: Site | null = null;
  let finished = false;
  let began = 0;
  /** Rounds heard of since the last start, and whether something has changed since. */
  let rounds = 0;
  let waiting = false;
  const hear = (news: BoneNews) => {
    if (news.type === "never") return report({ never: news.sag });
    const larger = follow.to(news);
    finished = news.type === "done";
    surface?.wake();
    if (news.type === "live") rounds += 1;
    if (waiting && rounds >= AT_LEAST) return void grow(false);
    const found = { sag: news.sag, bone: grams(news.bone), larger };
    if (news.type === "live")
      return report({ phase: "growing", round: news.round, rounds: news.rounds, ...found });
    const took = (performance.now() - began) / 1000;
    const { asked, rough, field } = news;
    report({ phase: "ready", rough, asked, took, ...found });
    prover.start({ ...site!, field, may: asked, kilos: params.kilos });
  };
  const grower = createDesk<BoneJob, BoneNews>(
    hire,
    () => import("./design").then(({ createGrower }) => createGrower()),
    { news: hear, failed: () => report({ phase: "failed" }) },
    true,
  );
  const prover = createDesk<ProofJob, ProofNews>(
    hire,
    () => import("./design").then(({ proveShape }) => proveShape),
    {
      news: ({ bone }) => report({ floor: grams(bone) }),
      done: () => report({ proven: true }),
      // Without a floor there is still a plate.
      failed: () => report({ floor: null, proven: true }),
    },
  );

  let asked = 0;
  const grow = async (fresh: boolean) => {
    const word = params.word.trim();
    const isOld = site !== null && word === letters?.word;
    // A hand moves faster than bone grows: let the last wish have a few rounds before the next.
    if (isOld && status.phase === "growing" && !fresh && rounds < AT_LEAST)
      return void (waiting = true);
    waiting = false;
    rounds = 0;
    const mine = ++asked;
    if (!letters || !isOld) {
      await typeReady(canvas, word);
      if (mine !== asked) return;
      letters = lettersOf(word, getComputedStyle(canvas).fontFamily);
      fresh = true;
      picture.letters(letters);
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
      letters: grams(letters.coarse.reduce((a, b) => a + b, 0)),
    });
    const { kilos, may } = params;
    const feet = params.feet.map((foot) => ({ ...foot }));
    site = { letters: letters.coarse, weight: { ...params.weight }, feet };
    prover.stop();
    grower.start({ ...site, kilos, may, fresh });
  };

  surface = createSurface(canvas, {
    maxDpr: 2,
    resize() {
      frame = frameOf({ width: canvas.clientWidth, height: canvas.clientHeight });
      const { x, y, scale } = frame;
      events.onLayout({ left: -x * scale, bottom: -y * scale, scale });
    },
    theme() {
      inks = inksOf(paletteOf(canvas));
    },
    stats: (fps) => events.onStats(fps),
    frame({ dt, reduced }) {
      if (!follow.settled) {
        follow.pass(dt, reduced);
        picture.plate(follow);
        const drop = follow.dropAt(params.weight);
        if (Math.abs(drop - hung) > NEWS) events.onDrop((hung = drop));
      }
      picture.draw(frame, inks, params.forces);
      return !follow.settled;
    },
  });
  void grow(true);

  return {
    grow: (fresh) => void grow(fresh),
    svg: () => (finished && letters ? outlined(letters, follow.found) : null),
    wake: () => surface?.wake(),
    destroy() {
      asked += 1;
      surface?.destroy();
      grower.destroy();
      prover.destroy();
      ctx.dispose();
    },
  };
}
