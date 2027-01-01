/**
 * How complete Nine Points is, with the code of the page on one thread: for the points that it begins
 * with and for points by lot, how many of the 1,442 families arrive, how many can exist, and how many
 * get as far as each stage. Then the plain way for the same points: Newton's method from so many
 * starts by lot, and how many of the machines that exist it comes upon.
 *
 *   node docs/tools/points-proof.mjs [sets by lot, 40] [starts of the plain way, 20000]
 */
import { readFileSync } from "node:fs";
import { load } from "./bundle.mjs";

const [LOTS, STARTS] = [Number(process.argv[2] ?? 40), Number(process.argv[3] ?? 20_000)];
const parts = ["count", "find", "points", "cognates", "judge", "giveway", "numbers"];
const E = await load([
  ...parts.map((part) => `linkage/${part}`),
  "random",
  "../components/labs/linkage/sets",
]);
const file = readFileSync("src/lib/engine/linkage/known.answers");
const known = E.unpack(file.buffer.slice(file.byteOffset, file.byteOffset + file.length));

/** All machines for these points, and how long it took. */
function find(points) {
  const began = performance.now();
  const { unit, size } = E.within(points);
  const given = E.givenBy(unit);
  const gathering = new E.Gathering(given, E.ALL);
  const answers = [];
  const families = [];
  let rounds = 0;
  for (let errand = gathering.next(); errand; errand = gathering.next()) {
    rounds += 1;
    for (const arrival of E.lead(known, given, errand)) {
      const z = gathering.take(arrival);
      if (!z) continue;
      answers.push(z);
      families.push(E.judge(E.machineOf(z, points, size), points, size));
    }
  }
  const counts = Array.from(
    { length: E.STAGES },
    (_, stage) => families.filter((family) => family.stage >= stage).length,
  );
  const off = Math.max(0, ...families.filter(({ stage }) => stage).map((family) => family.off));
  const took = (performance.now() - began) / 1000;
  return { arrived: gathering.count, rounds, counts, answers, off, took, given, size };
}
const middle = (numbers) => numbers.toSorted((a, b) => a - b)[numbers.length >> 1];

console.log(
  "arrived · exist / in one go / in order / with a crank / can be built · pen off at most",
);
for (const [name, points] of Object.entries(E.sets)) {
  const { arrived, counts, off, took, answers, given, size } = find(points);
  console.log(
    `${name}: ${arrived} · ${counts.join(" / ")} · ${off.toExponential(1)} mm · ${took.toFixed(1)} s`,
  );

  // The plain way.
  const began = performance.now();
  const random = E.mulberry32(5);
  const met = new E.Answers();
  for (const z of answers) met.put(z);
  const own = new Set();
  let after = 0;
  for (let n = 0; n < STARTS; n++) {
    const z = new Float64Array(E.WIDE);
    for (let i = 0; i < 4; i++) {
      const [x, y] = [0, 1].map(() => 4 * random() - 2);
      z.set([x, y, x, -y], 4 * i);
    }
    let step = 1;
    for (let round = 0; round < 25 && step > 1e-10 && step < 1e6; round++)
      step = E.tracker.polish(z, given);
    if (!(step <= 1e-10) || E.astray(z)) continue;
    const machine = E.machineIn(z);
    const at = machine ? met.find(E.markOf(machine)) : -1;
    if (at < 0 || own.has(at)) continue;
    own.add(at);
    after = n + 1;
  }
  console.log(
    `  the plain way: ${own.size} of ${answers.length} after ${STARTS} starts and ${((performance.now() - began) / 1000).toFixed(1)} s, the last one at start ${after}`,
  );

  if (counts[E.BUILT]) continue;
  let best = null;
  for (best of E.giveWay(points, size, 2000, E.mulberry32(9)));
  console.log(
    `  gives way by ${best ? `${best.moved.toFixed(2)} mm` : "nothing: no such machine is near"}`,
  );
}

const lots = Array.from({ length: LOTS }, (_, i) => find(E.scattered(E.mulberry32(i + 1))));
const whole = lots.filter(({ arrived }) => arrived === E.ALL).length;
console.log(`\n${LOTS} sets by lot: all ${E.ALL} arrive for ${whole}`);
console.log(
  `  otherwise: ${
    lots
      .filter(({ arrived }) => arrived !== E.ALL)
      .map(({ arrived }) => arrived)
      .join(", ") || "none"
  }`,
);
console.log(
  `  rounds: ${[1, 2, 3].map((n) => lots.filter(({ rounds }) => rounds === n).length).join(" / ")}`,
);
console.log(`  ${middle(lots.map(({ took }) => took)).toFixed(1)} s on one thread, in the middle`);
for (const [stage, name] of [
  "exist",
  "in one go",
  "in order",
  "with a crank",
  "can be built",
].entries()) {
  const counts = lots.map((lot) => lot.counts[stage]);
  console.log(
    `  ${name}: ${Math.min(...counts)} to ${Math.max(...counts)}, ${middle(counts)} in the middle`,
  );
}
