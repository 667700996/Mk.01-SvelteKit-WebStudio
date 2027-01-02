/** What a worker does for the scene: makes the machine for a word, and turns its crank. */
import { mulberry32 } from "../random";
import { judged, type Drawn } from "./judge";
import { extentOf, lengthOf, type Line } from "./lines";
import { build, TURN, unplaced, type Works } from "./machine";
import { SHEET } from "./parts";
import { write } from "./strokes";
import { misses, run, sawn, writtenBy, type Turn } from "./turn";

/** Steps in one turn of the crank. */
export const STEPS = 7200;
/** A stroke is never thicker than this share of the sheet is high: a dot is no word as wide as the sheet. */
const THICKEST = 0.3;
/** Every poor saw is poor in the same way. */
const SAW = 11;

/** The word as it was drawn, and how many millimetres of the sheet a pixel of it is. */
export interface Task {
  drawn: Drawn;
  scale: number;
}
export type WriterJob =
  /** A word as it was drawn: how opaque every pixel is, and how thick its typeface mostly is there. */
  | { type: "make"; ink: Uint8Array; width: number; height: number; thick: number; off: number }
  /** A machine again, with cams from a saw that is off by so many millimetres. */
  | { type: "turn"; works: Works; task: Task; off: number };

export interface WriterFacts {
  /** Strokes, their length, and how much of it is gone over twice, in millimetres. */
  strokes: number;
  ink: number;
  twice: number;
  /** How thick the pen is, in millimetres. */
  pen: number;
}
/** What was written, held against the word as it was drawn, and against the machine's own plan. */
export interface Result {
  /** Shares of the letters: what stays bare, and what is put beside them. */
  bare: number;
  over: number;
  /** How far the pen is from the middle of the strokes, at most and mostly, in millimetres. */
  off: number;
  usual: number;
  /** How far it is from the way that the cams were made for. */
  plan: number;
}
export type WriterNews =
  /** What is to be written, in millimetres, and how thick the pen for it is. */
  | { type: "planned"; lines: Line[]; pen: number }
  | { type: "making"; radius: number }
  /** No machine. Even the largest cams would have to go round so often. */
  | { type: "refused"; turns: number }
  | { type: "made"; works: Works; task: Task; facts: WriterFacts }
  /** A turn of the crank, and the cams that made it. */
  | { type: "turned"; turn: Turn; cams: Works["cams"] }
  /** How well that turn has written the word, and the saw behind it. */
  | { type: "judged"; result: Result; saw: number };

/** From a drawn word to the smallest machine that writes it. */
function* made(
  job: Extract<WriterJob, { type: "make" }>,
): Generator<WriterNews | null, { works: Works; task: Task } | null> {
  const { ink, width, height, thick } = job;
  const { lines, twice, stroke } = write(ink, width, height, thick);
  if (!lines.length) throw new Error("nothing to write");
  const { wide, tall } = extentOf(lines.flat());
  const scale = Math.min(
    SHEET.width / Math.max(1, wide),
    SHEET.height / Math.max(1, tall),
    (THICKEST * SHEET.height) / stroke,
  );
  const scaled = lines.map((line) => line.map(([x, y]): Line[number] => [scale * x, scale * y]));
  const pen = scale * stroke;
  yield { type: "planned", lines: scaled, pen };
  const work = build(scaled);
  let turn = 0;
  let step = work.next();
  for (; !step.done; step = work.next()) {
    ({ turn } = step.value);
    yield { type: "making", radius: step.value.radius };
  }
  if (!step.value) {
    yield { type: "refused", turns: turn / TURN };
    return null;
  }
  const task = { drawn: { ink, width, height, stroke }, scale };
  const length = scaled.reduce((sum, line) => sum + lengthOf(line), 0);
  const facts = { strokes: lines.length, ink: length, twice: scale * twice, pen };
  yield { type: "made", works: step.value, task, facts };
  return { works: step.value, task };
}

/** Holds a turn against the word. The pen writes in millimetres, and the word was drawn in pixels. */
function resultOf(works: Works, { drawn, scale }: Task, turn: Turn): Result {
  const lines = writtenBy(turn).map((line) =>
    line.map((point): Line[number] => {
      const [x, y] = unplaced(works, point);
      return [x / scale, y / scale];
    }),
  );
  const { bare, over, off, usual } = judged(lines, drawn);
  return { bare, over, off: scale * off, usual: scale * usual, plan: misses(works.way, turn) };
}

export function* machinist(job: WriterJob): Generator<WriterNews | null> {
  const ready = job.type === "make" ? yield* made(job) : job;
  if (!ready) return;
  const { works, task } = ready;
  const cams = job.off ? sawn(works.cams, job.off, mulberry32(SAW)) : works.cams;
  const work = run(works.machine, cams, STEPS);
  let step = work.next();
  for (; !step.done; step = work.next()) yield null;
  const turn = step.value;
  yield { type: "turned", turn, cams };
  yield { type: "judged", result: resultOf(works, task, turn), saw: job.off };
}
