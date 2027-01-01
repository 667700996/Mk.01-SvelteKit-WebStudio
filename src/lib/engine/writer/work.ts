/** What a worker does for the scene: makes the machine for a word, and turns its crank. */
import { mulberry32 } from "../random";
import { build, misses, run, sawn, type Turn, type Works } from "./machine";
import { SHEET } from "./parts";
import type { Point } from "../ground/planar";
import { lengthOf, write } from "./strokes";

/** Steps in one turn of the crank. */
export const STEPS = 7200;

export type WriterJob =
  /** A word, drawn in ink. The stroke is how thick its lines are. */
  | { type: "make"; shape: Uint8Array; width: number; height: number; stroke: number; off: number }
  /** A machine again, with cams from a saw that is off by so many millimetres. */
  | { type: "turn"; works: Works; off: number };

export interface WriterFacts {
  /** Strokes, their length, and how much of it is gone over twice, in millimetres. */
  strokes: number;
  ink: number;
  twice: number;
}
export type WriterNews =
  | { type: "making"; radius: number }
  | { type: "made"; works: Works; facts: WriterFacts }
  /** A turn of the crank, the cams that made it, and how far the pen was off. */
  | { type: "turned"; turn: Turn; cams: Works["cams"]; off: number; miss: number };

export function* machinist(job: WriterJob): Generator<WriterNews | null> {
  let works: Works;
  if (job.type === "make") {
    const { lines, twice } = write(job.shape, job.width, job.height, job.stroke);
    if (!lines.length) throw new Error("nothing to write");
    yield null;
    const all = lines.flat();
    const span = (side: 0 | 1) => {
      const values = all.map((point) => point[side]);
      return Math.max(...values) - Math.min(...values);
    };
    const scale = Math.min(
      SHEET.width / Math.max(1, span(0)),
      SHEET.height / Math.max(1, span(1)),
      // A dot is not a word as wide as the sheet.
      (0.3 * SHEET.height) / job.stroke,
    );
    const drawn = lines.map((line) => line.map(([x, y]): Point => [scale * x, scale * y]));
    const work = build(drawn);
    let step = work.next();
    for (; !step.done; step = work.next()) yield { type: "making", radius: step.value.radius };
    if (!step.value) throw new Error("no machine of this size writes that");
    works = step.value;
    const ink = drawn.reduce((sum, line) => sum + lengthOf(line), 0);
    yield { type: "made", works, facts: { strokes: lines.length, ink, twice: scale * twice } };
  } else works = job.works;

  const cams = job.off ? sawn(works.cams, job.off, mulberry32(11)) : works.cams;
  const work = run(works.machine, cams, STEPS);
  let step = work.next();
  for (; !step.done; step = work.next()) yield null;
  const turn = step.value;
  yield { type: "turned", turn, cams, off: job.off, miss: misses(works.way, turn) };
}
