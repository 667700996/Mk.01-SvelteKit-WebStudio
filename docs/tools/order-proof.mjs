/**
 * Two checks of Sense Grid's search through every order:
 *
 *   node docs/tools/order-proof.mjs count
 *   npm run build && npm run preview       # in one terminal, and then in another:
 *   node docs/tools/order-proof.mjs lab    # or with another address: lab http://localhost:5173
 *
 * `count` needs no browser. It holds the search against the plain way, which follows every schedule
 * to its end and remembers no state. The replicas are modelled here once more, from the definitions
 * of a hybrid clock and a last-writer-wins cell, so the two counts share no code.
 * `lab` asks the running lab, within several bounds, with each rule in place and with each one
 * gone, and prints what it found and what it cost.
 */
import { chromium } from "@playwright/test";
import { load } from "./bundle.mjs";

// Replicas, writes, times a clock can say, arrivals per message.
const BOUNDS = [
  [2, 2, 2, 2],
  [2, 3, 3, 1],
  [2, 4, 1, 1],
  [3, 2, 3, 1],
  [3, 3, 1, 1],
  [2, 3, 3, 2],
  [3, 4, 3, 2],
];
const RULES = ["Clocks learn from messages", "Names settle a tie", "Deleting leaves a mark"];
const SLIDERS = ["Replicas", "Writes", "Times a clock can say", "Arrivals per message"];

// Count ------------------------------------------------------------------------------

/** Whether the first stamp of [wall, counter, replica] comes after the other. */
function later([wall, counter, by], [otherWall, otherCounter, other]) {
  if (wall !== otherWall) return wall > otherWall;
  return counter === otherCounter ? by > other : counter > otherCounter;
}

/** Every world one move on. A replica is [wall, counter, write shown or -1, arrivals of each write]. */
function* after(world, [replicas, most, times, copies]) {
  const { writes } = world;
  for (let at = 0; at < replicas; at++)
    for (let time = 0; time < times; time++) {
      const [wall, counter, shown, seen] = world.replicas[at];
      const turned = (clock, shows, write, made) => ({
        replicas: world.replicas.with(at, [
          ...clock,
          shows,
          seen.map((times, w) => times + Number(w === write)),
        ]),
        writes: made,
      });
      if (writes.length < most) {
        const clock = time > wall ? [time, 0] : [wall, counter + 1];
        const number = writes.length;
        for (const deleted of shown >= 0 && !writes[shown].deleted ? [false, true] : [false])
          yield turned(clock, number, number, [
            ...writes,
            // What its author knew is part of the world: it decides what may beat what.
            { deleted, stamp: [...clock, at], knew: seen.map(Boolean) },
          ]);
      }
      for (const [w, { stamp }] of writes.entries()) {
        const own = stamp[2] === at;
        if (seen[w] >= copies + Number(own)) continue;
        // A write comes back to its author from a replica that has it.
        if (own && !world.replicas.some(([, , , theirs], i) => i !== at && theirs[w])) continue;
        const top = Math.max(time, wall, stamp[0]);
        const past = [...(top === wall ? [counter] : []), ...(top === stamp[0] ? [stamp[1]] : [])];
        const clock = [top, past.length ? Math.max(...past) + 1 : 0];
        const wins = shown < 0 || later(stamp, writes[shown].stamp);
        yield turned(clock, wins ? w : shown, w, writes);
      }
    }
}
const start = ([replicas, most]) => ({
  replicas: Array.from({ length: replicas }, () => [0, 0, -1, Array(most).fill(0)]),
  writes: [],
});

/** Every schedule, without following one: how many lead to a state is the sum over those before it. */
function counted(bounds) {
  let [states, tried, schedules] = [1, 0, 0];
  let ring = new Map([["", { world: start(bounds), ways: 1 }]]);
  while (ring.size) {
    const next = new Map();
    for (const { world, ways } of ring.values())
      for (const to of after(world, bounds)) {
        tried += 1;
        schedules += ways;
        const text = JSON.stringify(to);
        const known = next.get(text);
        if (known) known.ways += ways;
        else next.set(text, { world: to, ways });
      }
    states += next.size;
    ring = next;
  }
  return { states, tried, schedules };
}
/** The same by hand: every schedule is followed to its end. */
function walked(bounds) {
  let steps = 0;
  const open = [start(bounds)];
  while (open.length)
    for (const to of after(open.pop(), bounds)) {
      steps += 1;
      open.push(to);
    }
  return steps;
}

async function count() {
  const { check, RULES } = await load(["crdt/check", "crdt/hlc"]);
  const RUNS = 5;
  /** Above this many, following each schedule would take minutes. */
  const WALKED = 6_000_000;
  const median = (job) =>
    Array.from({ length: RUNS }, () => {
      const began = performance.now();
      job();
      return performance.now() - began;
    }).sort((a, b) => a - b)[RUNS >> 1];
  console.table(
    [
      [2, 2, 2, 1],
      [2, 2, 2, 2],
      [2, 3, 1, 1],
      [3, 2, 2, 1],
      [2, 3, 2, 1],
      [2, 3, 3, 1],
      [2, 4, 1, 1],
    ].map((bounds) => {
      const [replicas, writes, times, copies] = bounds;
      const question = { replicas, writes, times, copies, rules: RULES };
      let verdict;
      const search = median(() => (verdict = [...check(question)].at(-1)));
      const here = counted(bounds);
      const short = here.schedules <= WALKED;
      for (const name of Object.keys(here))
        if (here[name] !== verdict[name]) throw new Error(`${bounds}: ${name} do not agree`);
      if (short && walked(bounds) !== here.schedules)
        throw new Error(`${bounds}: a schedule is lost`);
      return {
        bounds: bounds.join(" "),
        states: here.states,
        "moves tried": here.tried,
        "moves without memory": here.schedules,
        "times fewer": +(here.schedules / here.tried).toPrecision(3),
        "ms, search": +search.toPrecision(3),
        "ms, every schedule": short ? +median(() => walked(bounds)).toPrecision(3) : "not walked",
      };
    }),
  );
  console.log("The search, the count and the walk agree, and the two models share no code.");
}

// Lab --------------------------------------------------------------------------------

async function lab(base) {
  const browser = await chromium.launch({
    channel: "chromium",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    const seen = { long: 0, gaps: [] };
    Object.assign(window, { seen });
    new PerformanceObserver((list) => {
      for (const { duration } of list.getEntries()) seen.long = Math.max(seen.long, duration);
    }).observe({ type: "longtask" });
    let last = 0;
    const frame = (now) => {
      seen.gaps.push(now - last);
      last = now;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const finding = page.locator(".finding");
  const settled = () => finding.filter({ hasNotText: "Trying every order" }).waitFor();
  const reading = (name) =>
    page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText();
  await page.goto(`${base}/labs/sense-grid#orders`);
  await settled();

  const rows = [];
  for (const bounds of BOUNDS) {
    for (const [i, label] of SLIDERS.entries())
      await page.getByRole("slider", { name: label, exact: true }).fill(String(bounds[i]));
    await page.waitForTimeout(100);
    await page.evaluate(() => Object.assign(window.seen, { long: 0, gaps: [] }));
    await settled();
    await page.waitForTimeout(1_500);
    const { long, gaps } = await page.evaluate(() => window.seen);
    gaps.sort((a, b) => a - b);
    rows.push({
      bounds: bounds.join(" "),
      states: await reading("States"),
      tried: await reading("Moves tried"),
      "without memory": await reading("Without memory"),
      moves: await reading(/Longest|Reached/),
      time: await reading("Search time"),
      live: await reading("Played live"),
      frame: gaps[gaps.length >> 1]?.toFixed(1),
      "long task": Math.round(long),
      finding: await finding.innerText(),
    });
  }
  console.table(rows);

  for (const bounds of [
    [2, 3, 3, 1],
    [3, 3, 3, 2],
  ])
    for (const rule of RULES) {
      for (const [i, label] of SLIDERS.entries())
        await page.getByRole("slider", { name: label, exact: true }).fill(String(bounds[i]));
      await page.getByRole("switch", { name: rule }).uncheck();
      await finding.filter({ hasText: "go wrong after" }).waitFor();
      console.log(`\nWithout "${rule}", ${bounds.join(" ")}: ${await finding.innerText()}`);
      for (const row of await page
        .getByRole("list", { name: "The schedule" })
        .getByRole("listitem")
        .allInnerTexts())
        console.log("  " + row.replace(/\s+/g, " ").trim());
      console.log("  " + (await page.locator(".why").last().innerText()));
      await page.getByRole("switch", { name: rule }).check();
      await finding.filter({ hasNotText: "go wrong after" }).waitFor();
      await settled();
    }
  await browser.close();
}

const [part = "count", base = "http://localhost:4173"] = process.argv.slice(2);
if (part === "count") await count();
else await lab(base);
