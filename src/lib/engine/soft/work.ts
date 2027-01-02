/** What the workers do: each finds how some of the letters are to be cast, and lets them swing. */
import { meant, type Mesh, meshed } from "../ground/mesh";
import { type Body, bodyOf, fetched } from "./body";
import type { Piece } from "./letters";
import { pulledApart, type Tellers, tellersOf } from "./light";
import { castOf, type Hung, hung, leans, NARROW } from "./rest";
import { type Pull, type Stuff, unfolded, WIDE } from "./rubber";
import { createSwing, type Grip } from "./swing";
import { crossed, fenceOf, necksOf } from "./touch";

/** Gelatine: in t/mm³, and how thick the letters are, in millimetres. */
export const DENSITY = 1.01e-9;
export const THICK = 12;
/** It is a thousand times as hard to squeeze as to shear. Real gel is harder still. */
const SQUEEZE = 1000;
/** What the letters are cast for, in mm/s². */
export const EARTH = 9810;
const DOWN: Pull = [0, -EARTH, 0];
/** Triangles for a letter as high as a capital have sides of so many millimetres. */
const SIZE = 16;
/** More parts of the weight than this are only tried where they are needed. */
const PARTS = 3;

/** A gel that is so many times stiffer when it is drawn out than when it is turned. */
export const gel = (kPa: number): Stuff => {
  const shear = kPa / 3000;
  return { shear, bulk: SQUEEZE * shear, density: DENSITY };
};

export type GelJob =
  | { type: "cast"; piece: number; from: Piece; kPa: number }
  /** Works out a mould once more, with finer pieces: for what is to be made, and not only looked at. */
  | { type: "finish"; from: Piece; kPa: number }
  /** Lets the letters go from where they were made, or from where they would be if made as they read. */
  | { type: "begin"; plain: boolean }
  | {
      type: "step";
      /** Steps that are to be taken back first. */
      back: number;
      dt: number;
      pull: number;
      calm: number;
      /** For every letter that is not at rest. */
      pieces: { piece: number; grip: Grip | null }[];
    }
  /** Which of them would lean out of their planes, if somebody breathed at them where they are. */
  | { type: "ask" };

/** What can be seen of a letter: its front, and its colours. */
export interface Look {
  piece: number;
  /** x, y, z for every point of a floor. */
  front: Float32Array;
  apart: Float32Array;
}
export interface Cast {
  piece: number;
  mesh: Mesh;
  floors: number;
  made: Float64Array;
  /** What it is made of: the gel that was asked for, or the first firmer one that does. */
  kPa: number;
  /** How far its mould is from the letter, at most, in millimetres. */
  moved: number;
}
export type GelNews =
  /** The mould so far, for a share of the weight. */
  | { type: "casting"; mesh: Mesh; look: Look }
  | { type: "cast"; cast: Cast; look: Look }
  /** There is no mould for it: it is too thin for this page to cut it into pieces. */
  | { type: "none"; piece: number }
  | { type: "moved"; looks: Look[]; speeds: number[]; offs: number[]; stuck: boolean }
  | { type: "leaning"; pieces: number[] }
  | { type: "finished"; mould: Pick<Cast, "mesh" | "made" | "floors" | "kPa"> };

interface Held {
  body: Body;
  tellers: Tellers;
  made: Float64Array;
  kPa: number;
  plain: boolean;
  swing: ReturnType<typeof createSwing> | null;
}
const letters = new Map<number, Held>();

const look = (
  piece: number,
  { body, tellers, kPa }: Pick<Held, "body" | "tellers" | "kPa">,
  made: Float64Array,
  now: Float64Array,
): Look => ({
  piece,
  front: Float32Array.from(now.subarray(3 * (body.floors - 1) * body.flat)),
  apart: pulledApart(body, tellers, made, now, gel(kPa)),
});
/** The front of a letter before anything was done to it. */
export const asWritten = ({ points }: Mesh) =>
  Float32Array.from(points.flatMap(([x, y]) => [x, y, THICK / 2]));
const farthest = (a: Float64Array, b: Float64Array) => {
  let most = 0;
  for (let i = 0; i < a.length; i += 3)
    most = Math.max(most, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1], a[i + 2] - b[i + 2]));
  return most;
};

/** How much smaller the pieces of a mould are that is to be made, and how far its notches are led round. */
export const FINE = 2;
export const ROUND = 4;
/** Cuts a letter into pieces, which are smaller for a small one. */
export function cutUp({ outline, ends, top }: Piece, finer = 1, round = 0): Body | null {
  const ys = outline.flat().map(([, y]) => y);
  const size = Math.min(SIZE, (top - Math.min(...ys)) / 3);
  // Finer triangles would else take the steps between two pixels for notches.
  const mesh = meshed(meant(outline, size), size / finer, ends, round);
  return mesh && bodyOf(mesh, THICK, (_, y) => y > top - 1e-6);
}

/** Every gel is firmer by this than the one before it. Where the one that was asked for does not do, the
 *  next ones are tried, and so many at most. */
const FIRMER = 1.25;
const TRIES = 12;
const firmerThan = (kPa: number) =>
  FIRMER ** (Math.floor(Math.log(kPa) / Math.log(FIRMER) + 1e-6) + 1);
/** So near to the letter has to be what was hung up again, in millimetres. */
const SAME = 0.01;

interface Mould {
  made: Float64Array;
  /** What it is cast in: the gel that was asked for, or the first firmer one that does. */
  kPa: number;
  /** Whether that is a mould, and not only one for a part of the weight. */
  done: boolean;
}

/** The mould of a letter, for more and more of its weight. It ends with all of it, or sooner, where
 * the gel would have to be in one place twice. What is half of the weight for one gel is all of it
 * for another half as firm, so this share also tells how firm the gel has to be at least.
 *
 * Then what comes out of the mould is hung up. A soft letter may have more than one way to hang,
 * and has to find the right one, nor may it be so limp that it leans over. */
export function* mouldFor(body: Body, kPa: number): Generator<Mould> {
  const necks = necksOf(body);
  const piece = new Float64Array(WIDE);
  const can = (made: Float64Array) =>
    [0, body.floors - 1].every(
      (floor) => !crossed(Float64Array.of(...fenceOf(body, made, floor), ...necks)),
    ) &&
    body.pieces.every((corners) => {
      fetched(corners, made, piece);
      return unfolded(piece);
    });
  let own = kPa;
  let near: Float64Array | null = null;
  for (let tries = 0; tries < TRIES; tries++) {
    let made: Float64Array | null = null;
    let share = 0;
    for (const cast of castOf(body, gel(own), DOWN, PARTS, can, near)) {
      ({ made, share } = cast);
      yield { made, kPa: own, done: false };
    }
    if (!made) return;
    if (share === 1 && !leans(body, made, body.wish, gel(own))) {
      let back: Hung | null = null;
      for (const there of hung(body, made, gel(own), DOWN, PARTS)) back = there;
      if (back?.share === 1 && !back.loose && farthest(back.now, body.wish) < SAME)
        return yield { made, kPa: own, done: true };
    }
    // How much weight is too much is only known so well, and the next gel may do after all.
    const next = Math.max(firmerThan(own), firmerThan(own / share / (1 + NARROW)));
    // For a firmer gel the mould is as much nearer to the letter, more or less.
    const less = own / share / next;
    near = body.wish.map((v, i) => v + less * (made![i] - v));
    own = next;
  }
}

export function* gelWork(job: GelJob): Generator<GelNews> {
  if (job.type === "cast") {
    const { piece, kPa } = job;
    const body = cutUp(job.from);
    letters.delete(piece);
    if (!body) return yield { type: "none", piece };
    const tellers = tellersOf(body.mesh);
    const { mesh, floors, wish } = body;
    let mould: Mould | null = null;
    for (mould of mouldFor(body, kPa)) {
      const { made } = mould;
      if (!mould.done)
        yield { type: "casting", mesh, look: look(piece, { body, tellers, kPa }, made, made) };
    }
    if (!mould?.done) return yield { type: "none", piece };
    const { made, kPa: own } = mould;
    const held = { body, tellers, made, kPa: own, plain: false, swing: null };
    letters.set(piece, held);
    const moved = farthest(made, wish);
    yield {
      type: "cast",
      cast: { piece, mesh, floors, made, kPa: own, moved },
      look: look(piece, held, made, made),
    };
  } else if (job.type === "finish") {
    const body = cutUp(job.from, FINE, ROUND);
    let mould: Mould | null = null;
    if (body) for (mould of mouldFor(body, job.kPa));
    if (!body || !mould?.done) throw new Error("no finer mould");
    const { made, kPa } = mould;
    yield { type: "finished", mould: { mesh: body.mesh, made, floors: body.floors, kPa } };
  } else if (job.type === "begin") {
    for (const letter of letters.values()) Object.assign(letter, { plain: job.plain, swing: null });
  } else if (job.type === "ask") {
    const pieces = [...letters].flatMap(([piece, { body, made, plain, kPa, swing }]) =>
      swing && leans(body, plain ? body.wish : made, swing.now, gel(kPa)) ? [piece] : [],
    );
    yield { type: "leaning", pieces };
  } else {
    const news = { looks: [] as Look[], speeds: [] as number[], offs: [] as number[] };
    let stuck = false;
    for (const { piece, grip } of job.pieces) {
      const letter = letters.get(piece)!;
      const { body, kPa } = letter;
      const made = letter.plain ? body.wish : letter.made;
      const swing = (letter.swing ??= createSwing(body, made, gel(kPa)));
      const { dt, calm } = job;
      swing.back(job.back);
      if (!swing.step(dt, { pull: [0, -job.pull, 0], grip, calm })) stuck = true;
      news.looks.push(look(piece, letter, made, swing.now));
      news.speeds.push(swing.speed);
      news.offs.push(farthest(swing.now, body.wish));
    }
    yield { type: "moved", ...news, stuck };
  }
}
