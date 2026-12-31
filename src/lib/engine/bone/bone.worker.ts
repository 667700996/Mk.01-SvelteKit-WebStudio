/// <reference lib="webworker" />
import { serve } from "../desk";
import { createGrower, proveShape, type BoneJob, type BoneNews, type ProofJob } from "./design";

// Two desks hire this file, one to grow and one to prove, so that it is fetched only once.
const grow = createGrower();
serve(
  (job: BoneJob | ProofJob): Iterable<BoneNews | { bone: number }> =>
    "field" in job ? proveShape(job) : grow(job),
  (news) =>
    "shape" in news
      ? [
          news.shape.buffer,
          news.force.buffer,
          news.bend.buffer,
          ...("field" in news ? [news.field.buffer] : []),
        ]
      : [],
);
