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
const { all, Counting, mulberry32, pack, round } = await load([
  "linkage/count",
  "linkage/find",
  "random",
]);

for (const [at, seed] of (seeds.length ? seeds : [1]).entries()) {
  const began = performance.now();
  const counting = new Counting(mulberry32(seed));
  while (!counting.over) {
    for (const back of round(all(counting.answers.list), counting.way()))
      for (const { z } of back) counting.answers.put(z);
    counting.close();
  }
  const took = ((performance.now() - began) / 1000).toFixed(0);
  console.log(`seed ${seed}: ${counting.known.join(" ")} in ${took} s`);
  if (at) continue;
  writeFileSync(OUT, new Uint8Array(pack(counting.start).buffer));
}
