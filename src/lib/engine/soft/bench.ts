/**
 * The letters of a word, from the casting to where they hang still. All move on together in equal
 * steps, some of which are worked out before they are shown. The bench keeps those moments, and
 * takes them back when something else begins to pull at the letters.
 */
import type { Mesh } from "../ground/mesh";
import { BOWL } from "./light";
import type { Piece } from "./letters";
import { createStillness } from "./stillness";
import type { Grip } from "./swing";
import { createTempo, LEAP, STEP } from "./tempo";
import { asWritten, type Cast, type GelNews, type Look } from "./work";
import { createWorkers } from "./workers";

/** How quickly a weight changes that was changed, in mm/s² for every second. */
const TURN = 15_000;
/** So many steps are worked out before they are shown, and so many while a hand is in the way. */
const AHEAD = 10;
const AT_HAND = 2;

interface Moment {
  looks: (Look | null)[];
  /** How far the word is from what it should read, at most, in millimetres. */
  off: number;
  /** How heavy everything is, in mm/s². */
  pull: number;
}
/** The picture is between `from` and `to`, and comes from `last` on its way to `after`. */
export interface Passing {
  last: Moment;
  from: Moment;
  to: Moment;
  after: Moment;
  /** How far it is, from 0 to 1. */
  along: number;
}
interface BenchEvents {
  /** Something became known of a mould: of one that is being looked for, or of one that is done. */
  cast(casts: readonly (Cast | null)[], left: number): void;
  /** They hang still, or one of them got `stuck` and nobody knows how it would go on. */
  still(stuck: boolean): void;
  /** Where they hang still now, these would rather lean out of their planes. */
  leaning(pieces: readonly number[]): void;
  failed(reason: string): void;
}
export interface Forces {
  pull: number;
  calm: number;
  grip: (Grip & { piece: number }) | null;
}

/** What the workers are working out now. */
interface Working {
  moment: Moment;
  waiting: number;
  fastest: number;
  stuck: boolean;
  asked: number;
  /** Something else has happened since, so nobody is to see it. */
  late: boolean;
}

const nothing = (many: number): null[] => Array.from({ length: many }, () => null);

/** A letter that was made as it reads, before anything pulls at it. */
const asItReads = ({ piece, mesh }: Cast): Look => ({
  piece,
  front: asWritten(mesh),
  apart: new Float32Array(BOWL * mesh.points.length),
});

export function createBench(hire: () => Worker, forces: Forces, on: BenchEvents) {
  const tempo = createTempo();
  const stillness = createStillness();
  let casts: (Cast | null)[] = [];
  let meshes: (Mesh | null)[] = [];
  let moulds: (Look | null)[] = [];
  let left = 0;
  /** What is shown, what was shown before it for a way without corners, and what comes after it. */
  let shown: Moment = { looks: [], off: 0, pull: 0 };
  let last = shown;
  let coming: Moment[] = [];
  let working: Working | null = null;
  let running = false;
  let hidden = false;
  /** Moments that the workers have to take back before the next. */
  let undone = 0;
  let leaning: number[] = [];

  const begin = (moment: Moment) => {
    last = shown = moment;
    [coming, working, running, undone] = [[], null, false, 0];
  };
  const hear = (news: GelNews) => {
    switch (news.type) {
      case "moved":
        if (!working) return;
        news.looks.forEach((look) => (working!.moment.looks[look.piece] = look));
        working.moment.off = Math.max(working.moment.off, ...news.offs);
        working.fastest = Math.max(working.fastest, ...news.speeds);
        working.stuck ||= news.stuck;
        working.waiting -= 1;
        if (!working.waiting) moved(working);
        return;
      case "leaning":
        leaning.push(...news.pieces);
        if (!running) on.leaning(leaning);
        return;
      case "casting":
        meshes[news.look.piece] ??= news.mesh;
        shown.looks[news.look.piece] = news.look;
        break;
      case "cast":
        casts[news.cast.piece] = news.cast;
        shown.looks[news.cast.piece] = moulds[news.cast.piece] = news.look;
        left -= 1;
        break;
      case "none":
        left -= 1;
    }
    on.cast(casts, left);
  };
  const room = () => (forces.grip ? AT_HAND : AHEAD);

  /** Asks for the next moment, if there is room for it. */
  const go = () => {
    if (!running || working || coming.length >= room() || workers.busy) return;
    const { looks, pull: was } = coming.at(-1) ?? shown;
    const dt = hidden ? LEAP : STEP;
    const pull = was + Math.max(-TURN * dt, Math.min(TURN * dt, forces.pull - was));
    const { calm, grip } = forces;
    const [back, asked] = [undone, performance.now()];
    undone = 0;
    const waiting = workers.give(
      (piece) => casts[piece] !== null,
      (own) => ({
        type: "step",
        back,
        dt,
        pull,
        calm,
        pieces: own.map((piece) => ({ piece, grip: grip?.piece === piece ? grip : null })),
      }),
    );
    const moment = { looks: looks.slice(), off: 0, pull };
    working = { moment, waiting, fastest: 0, stuck: false, asked, late: false };
  };
  const moved = ({ moment, fastest, stuck, asked, late }: Working) => {
    working = null;
    tempo.took((performance.now() - asked) / 1000);
    if (late) {
      undone += 1;
      return;
    }
    coming.push(moment);
    const changing = moment.pull !== forces.pull || forces.grip !== null;
    if (!stillness.after({ speed: fastest, changing, stuck })) return;
    running = false;
    leaning = [];
    if (!stillness.stuck)
      workers.give(
        () => true,
        () => ({ type: "ask" }),
      );
  };
  const wake = () => {
    stillness.disturb();
    if (left || running || !casts.some(Boolean)) return;
    running = true;
    tempo.compare();
    go();
  };
  const forth = () => {
    last = shown;
    shown = coming.shift()!;
    if (!running && !coming.length) on.still(stillness.stuck);
  };
  const workers = createWorkers(hire, { news: hear, done: go, failed: on.failed });
  return {
    /** Forgets what hangs there, and casts these. */
    cast(pieces: readonly Piece[], kPa: number) {
      left = pieces.length;
      [casts, moulds, meshes] = [nothing(left), nothing(left), nothing(left)];
      begin({ looks: nothing(left), off: 0, pull: 0 });
      tempo.stop();
      workers.cast(pieces, kPa);
      on.cast(casts, left);
    },
    /** Takes them back to how they were made, and lets go: cast to hang true, or just as they read. */
    begin(plain: boolean) {
      if (left) return;
      begin({
        looks: moulds.map((look, i) => (plain && look ? asItReads(casts[i]!) : look)),
        // At first they are as far from the word as their moulds.
        off: plain ? 0 : Math.max(0, ...casts.map((cast) => cast?.moved ?? 0)),
        pull: forces.pull,
      });
      tempo.begin();
      workers.interrupt({ type: "begin", plain });
      wake();
    },
    wake,
    /** Something else pulls at them from now on. What was worked out without it is taken back. */
    turn() {
      if (working) working.late = true;
      undone += Math.max(0, coming.length - 1);
      coming = coming.slice(0, 1);
      wake();
    },
    /** Time goes on by so many seconds. Gives the moments that the picture is between. */
    pass(seconds: number): Passing {
      hidden = false;
      go();
      const over = tempo.pass(seconds, { ready: coming.length, room: room(), running });
      for (let i = 0; i < over; i++) forth();
      if (tempo.holding) return { last: shown, from: shown, to: shown, after: shown, along: 0 };
      const to = coming[0] ?? shown;
      return { last, from: shown, to, after: coming[1] ?? to, along: tempo.along };
    },
    /** To the end of it at once, as soon as it is known. Only a hand is followed on its way. */
    skip(): Passing {
      hidden = true;
      while (coming.length && (!running || forces.grip)) {
        tempo.leap();
        forth();
      }
      // What comes before the end is only there to go on from.
      coming = coming.slice(-1);
      go();
      return { last: shown, from: shown, to: shown, after: shown, along: 0 };
    },
    get shown() {
      return shown;
    },
    get casts(): readonly (Cast | null)[] {
      return casts;
    },
    get meshes(): readonly (Mesh | null)[] {
      return meshes;
    },
    get moving() {
      return running || coming.length > 0;
    },
    get holding() {
      return tempo.holding;
    },
    /** How fast their time runs, by ours. */
    get pace() {
      return tempo.pace;
    },
    destroy: workers.destroy,
  };
}
