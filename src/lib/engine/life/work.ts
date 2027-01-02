/** What a worker does for the scene: looks for the past of one letter, or grows a garden. */
import { countPasts } from "./columns";
import { eden, fieldOf, grow, heightsOf, verify } from "./eden";
import { FINE, HIGHEST } from "./history";
import { past, roomFor, within, type Past, type Sofar } from "./past";
import type { Field } from "./rule";

export type LifeJob =
  | { type: "past"; goal: Field; far: number; effort: number; seed: number }
  | { type: "eden"; seed: number };

export type LifeNews =
  | ({ type: "looking" } & Sofar)
  /** How many patterns become the letter, one generation before it. */
  | { type: "ways"; ways: number }
  | { type: "past"; past: Past }
  /** A garden, so far, and how many pasts it could still have at its edge. */
  | { type: "growing"; field: Field; heights: Field; left: number }
  /** Clauses learned on the way to a proof, and those that were gone through again. */
  | { type: "proving"; learned: number }
  | { type: "checking"; checked: number; learned: number }
  | { type: "proven"; learned: number; holds: boolean };

/** Conflicts for the proof that a garden has no past. It takes a tenth of them. */
const EFFORT = 400_000;

export function* live(job: LifeJob): Generator<LifeNews> {
  if (job.type === "past") {
    const work = past(job.goal, job);
    let step = work.next();
    for (; !step.done; step = work.next()) yield { type: "looking", ...step.value };
    yield { type: "past", past: step.value };
    // For the curious, and last: nobody has to wait for it.
    if (within(job.goal, 1)) yield { type: "ways", ways: countPasts(job.goal, roomFor(1)) };
    return;
  }
  let garden: Field | null = null;
  for (const growth of grow(job.seed)) {
    garden = fieldOf(growth);
    yield {
      type: "growing",
      field: garden,
      heights: heightsOf(growth, FINE * HIGHEST),
      left: growth.left,
    };
  }
  const search = eden(garden!, EFFORT);
  let sought = search.next();
  for (; !sought.done; sought = search.next()) yield { type: "proving", learned: sought.value };
  if (!sought.value) throw new Error("no proof in time");
  const { lemmas } = sought.value;
  let learned = 0;
  for (let at = 0; at < lemmas.length; at += 1 + lemmas[at]) learned += 1;
  const check = verify(sought.value);
  let gone = check.next();
  for (; !gone.done; gone = check.next()) yield { type: "checking", checked: gone.value, learned };
  yield { type: "proven", learned, holds: gone.value };
}
