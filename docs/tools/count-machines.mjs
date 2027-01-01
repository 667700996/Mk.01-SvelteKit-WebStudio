/**
 * Counts the machines of four bars for nine points from nothing, with the code of the page, and writes
 * what it found to src/lib/engine/linkage/known.answers: what Nine Points begins from. It takes about
 * a minute for each seed, and every seed must come to the same number.
 *
 *   node docs/tools/count-machines.mjs [seed …]     # the first one is written
 */
import { writeFileSync } from "node:fs";
import { load } from "./bundle.mjs";

const OUT = process.env.OUT ?? "src/lib/engine/linkage/known.answers";
const seeds = process.argv.slice(2).map(Number);
const { Answers, atRandom, madeUp, mulberry32, pack, QUIET, round, WIDE } = await load([
  "linkage/count",
  "linkage/find",
  "linkage/numbers",
  "random",
]);

for (const [at, seed] of (seeds.length ? seeds : [1]).entries()) {
  const began = performance.now();
  const random = mulberry32(seed);
  const { given, answers: first } = madeUp(random);
  const answers = new Answers();
  answers.put(first);
  const steps = [];
  for (let quiet = 0; quiet < QUIET; ) {
    const before = answers.list.length;
    const all = new Float64Array(before * WIDE);
    answers.list.forEach((z, i) => all.set(z, i * WIDE));
    const way = [given, atRandom(random), atRandom(random)];
    for (const back of round(all, way)) for (const z of back) answers.put(z);
    quiet = answers.list.length > before ? 0 : quiet + 1;
    steps.push(answers.list.length);
  }
  const took = ((performance.now() - began) / 1000).toFixed(0);
  console.log(`seed ${seed}: ${steps.join(" ")} in ${took} s`);
  if (at) continue;
  const all = Float32Array.from(answers.list.flatMap((z) => [...z]));
  writeFileSync(OUT, new Uint8Array(pack({ given, answers: all }).buffer));
}
