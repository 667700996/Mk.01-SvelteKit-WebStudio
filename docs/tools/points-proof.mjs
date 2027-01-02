/**
 * How complete Nine Points is, with the code of the page on one thread: for the points that it begins
 * with and for points by lot, how many of the 1,442 families arrive, how many can exist, and how many
 * get as far as each stage. Then the plain way for the same points: Newton's method with a brake, from
 * so many starts by lot, and how many of the machines that exist it comes upon: with as many starts as
 * in the page, in the time that the search itself took, and with ten times as many. At last, machines
 * are made up by lot, and nine places of each pen are given to the search: does it come upon the
 * machine again?
 *
 *   node docs/tools/points-proof.mjs [sets by lot, 40] [starts of the plain way, 20000]
 */
import { readFileSync } from "node:fs";
import { load } from "./bundle.mjs";

const [LOTS, STARTS] = [Number(process.argv[2] ?? 40), Number(process.argv[3] ?? 20_000)];
const parts = ["count", "find", "points", "cognates", "judge", "giveway", "plain", "machine"];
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
  const met = new E.Answers();
  for (const z of answers) met.put(z);
  const own = new Set();
  const said = [];
  let [last, inTime] = [0, null];
  for (const { tries, machines } of E.plainWay(given, 10 * STARTS, E.mulberry32(5))) {
    for (const z of machines) {
      const at = met.find(E.markOf(z));
      if (at < 0 || own.has(at)) continue;
      own.add(at);
      last = tries;
    }
    const spent = (performance.now() - began) / 1000;
    if (inTime === null && spent >= took) inTime = own.size;
    if (tries === STARTS || tries === 10 * STARTS)
      said.push(`${own.size} after ${tries.toLocaleString("en")} starts and ${spent.toFixed(1)} s`);
  }
  console.log(
    `  the plain way, of ${answers.length}: ${said.join(", ")}, the last one by start ${last.toLocaleString("en")}; ${inTime ?? own.size} in the ${took.toFixed(1)} s that the search took`,
  );

  if (counts[E.BUILT]) continue;
  let best = null;
  for (const news of E.giveWay(points, size, 2000, E.mulberry32(9))) best = news.best;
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

// Machines by lot, of which the search is told nine places of the pen and nothing else.
const offs = [];
const built = [];
for (let seed = 1; seed <= LOTS; seed++) {
  const { points, machine } = E.byLot(E.mulberry32(seed));
  const { answers, counts, size } = find(points);
  built.push(counts[E.BUILT]);
  const off = (z) =>
    Math.min(
      ...E.threeOf(E.machineOf(z, points, size)).flatMap(({ machine: one }) =>
        [one.pivots, one.pivots.toReversed()].map((pivots) =>
          Math.max(...pivots.map((pivot, i) => E.far(pivot, machine.pivots[i]))),
        ),
      ),
    );
  offs.push(Math.min(...answers.map(off)));
}
const again = offs.filter((off) => off < 1e-6);
console.log(
  `\n${LOTS} machines by lot: ${again.length} are found again, to ${Math.max(...again).toExponential(1)} mm at the pivots`,
);
console.log(
  `  can be built: ${Math.min(...built)} to ${Math.max(...built)}, ${middle(built)} in the middle`,
);
