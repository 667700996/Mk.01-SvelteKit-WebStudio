// Prints Sonic Orbit's default score, the patterns docs/deep/sonic-orbit.md and
// the hero banner show:
//
//   npx vite-node docs/tools/default-score.mjs
//
// vite-node ships with Vitest, so `npm ci` installs it.
import { patternsFor } from "../../src/lib/engine/audio/engine.ts";

const score = patternsFor(0.45, 0x2a);
for (const [voice, steps] of Object.entries(score)) {
  const onsets = steps.filter(Boolean).length;
  console.log(
    `${voice.padEnd(4)}  E(${onsets},${steps.length})  ${steps.map((on) => (on ? "x" : ".")).join("")}`,
  );
}
