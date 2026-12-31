/** What a worker does for the scene: looks for the past of one letter, or grows a garden. */
import { eden, fieldOf, grow, verify } from "./eden";
import { past, type Past } from "./past";
import type { Field } from "./rule";

export type LifeJob =
  | { type: "past"; goal: Field; far: number; effort: number; seed: number }
  | { type: "eden" };

export type LifeNews =
  | { type: "looking"; far: number; conflicts: number }
  | { type: "past"; past: Past }
  /** A garden, so far, and how many pasts it could still have at its edge. */
  | { type: "growing"; field: Field; left: number }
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
    return;
  }
  let garden: Field | null = null;
  for (const growth of grow()) {
    garden = fieldOf(growth);
    yield { type: "growing", field: garden, left: growth.left };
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
