/**
 * Checks what the README claims of the marbles of Glyph Suite (docs/deep/glyph-suite.md). Two parts, run
 * alone or one after the other:
 *
 *   node docs/tools/marbles-proof.mjs law   # the law by itself: whole numbers against floats, cells against all pairs
 *   node docs/tools/marbles-proof.mjs lab   # finds a gas for each of a list of words in the lab, and nudges it
 *
 * `law` needs no browser. It has the law written down once more, from its description and not from
 * the page's code, in the plainest way: every pair is looked at. The page's own stepper then has to
 * agree with it, bit for bit. `lab` opens the production build: run `npm run build` and
 * `npm run preview` first, or name another address in LAB.
 */
import { performance } from "node:perf_hooks";
import { chromium } from "@playwright/test";
import { load } from "./bundle.mjs";

/** The radius of a marble in units, and the box in radii. */
const RADIUS = 2 ** 22;
const WIDE = 240;
const HIGH = 150;
/** A marble is pushed out of another by this part of the depth, in each step. A wall is twice as stiff. */
const STIFF = 0.06;

/** Two letters made of marbles side by side, H and I, in rows that lie in each other's gaps.
 * They set out as in a gas, each with a push of its own. */
function letters() {
  const spots = [];
  for (const left of [70, 145])
    for (let row = 0; row < 34; row++)
      for (let x = left + (row % 2); x < left + 58; x += 2.02) {
        const y = 46 + row * 1.76;
        const [u, v] = [x - left, y - 75];
        const wide = left === 145 ? 14 : 58;
        const bar = left !== 145 && Math.abs(v) < 7;
        if (u < wide && (u < 14 || u > wide - 14 || bar)) spots.push([x, y]);
      }
  let state = 1;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const push = () => 0.03 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
  return spots.flatMap(([x, y]) => [
    { at: Math.round(x * RADIUS), speed: Math.round(push() * RADIUS) },
    { at: Math.round(y * RADIUS), speed: Math.round(push() * RADIUS) },
  ]);
}

/** The law for one kind of number: next = 2 now - before + push. `Store` holds the places, `round`
 * is what happens to every push. With whole numbers all of it can be turned round without a rest.
 */
function world(start, Store, round) {
  const places = (of) => Store.from(start, of);
  let now = places(({ at }) => at);
  let before = places(({ at, speed }) => at - speed);
  const count = start.length / 2;
  const ends = [WIDE * RADIUS, HIGH * RADIUS];
  const wall = (at, end) =>
    at < RADIUS
      ? 2 * STIFF * (RADIUS - at)
      : at > end - RADIUS
        ? 2 * STIFF * (end - RADIUS - at)
        : 0;

  function step() {
    const push = new Float64Array(2 * count);
    for (let k = 0; k < 2 * count; k++) push[k] = round(wall(now[k], ends[k % 2]));
    for (let i = 0; i < count; i++)
      for (let j = 0; j < i; j++) {
        const x = now[2 * i] - now[2 * j];
        if (x >= 2 * RADIUS || x <= -2 * RADIUS) continue;
        const y = now[2 * i + 1] - now[2 * j + 1];
        const far = Math.sqrt(x * x + y * y);
        if (far >= 2 * RADIUS || !far) continue;
        // So much of the way between the two as they lie too deep in each other.
        const share = STIFF * ((2 * RADIUS) / far - 1);
        const [px, py] = [round(share * x), round(share * y)];
        push[2 * i] += px;
        push[2 * i + 1] += py;
        push[2 * j] -= px;
        push[2 * j + 1] -= py;
      }
    const next = new Store(2 * count);
    for (let k = 0; k < 2 * count; k++) next[k] = 2 * now[k] - before[k] + push[k];
    [before, now] = [now, next];
  }
  return {
    run(steps) {
      for (let n = 0; n < steps; n++) step();
    },
    /** From here on, everything goes back the way it came. */
    turn() {
      [now, before] = [before, now];
    },
    get now() {
      return now;
    },
    get before() {
      return before;
    },
  };
}

async function law() {
  const start = letters();
  const count = start.length / 2;
  const kinds = {
    "whole numbers": [Int32Array, Math.round],
    "64-bit floats": [Float64Array, (v) => v],
    "32-bit floats": [Float32Array, Math.fround],
  };
  const rows = [];
  for (const steps of [1000, 2000, 4000]) {
    const row = { "steps there and back": steps };
    for (const [name, [Store, round]] of Object.entries(kinds)) {
      const gas = world(start, Store, round);
      gas.run(steps);
      gas.turn();
      gas.run(steps);
      gas.turn();
      let off = 0;
      for (let i = 0; i < count; i++) {
        const [x, y] = [0, 1].map((k) => gas.now[2 * i + k] - start[2 * i + k].at);
        if (Math.hypot(x, y) > RADIUS / 2) off += 1;
      }
      row[name] = off;
    }
    rows.push(row);
  }
  console.log(`${count} marbles; how many are more than half a radius off when they are back:`);
  console.table(rows);

  // The page's stepper looks only into the cells beside a marble. It must come to the same.
  const { createMover } = await load(["gas/gas"]);
  const plain = world(start, Int32Array, Math.round);
  const gas = { now: plain.now.slice(), before: plain.before.slice() };
  const move = createMover(count);
  const times = { cells: [], pairs: [] };
  /** Steps at a time, and how often. */
  const [STRETCH, TIMES] = [200, 20];
  let differ = 0;
  for (let n = 0; n < TIMES; n++) {
    let from = performance.now();
    plain.run(STRETCH);
    times.pairs.push(performance.now() - from);
    from = performance.now();
    move(gas, STRETCH);
    times.cells.push(performance.now() - from);
    differ += gas.now.reduce((sum, v, k) => sum + (v === plain.now[k] ? 0 : 1), 0);
  }
  const middle = (list) => list.toSorted((a, b) => a - b)[list.length >> 1] / STRETCH;
  const [cells, pairs] = [middle(times.cells), middle(times.pairs)];
  console.log(
    `The page's stepper against every pair, looked at after every ${STRETCH} of ${STRETCH * TIMES} steps: ${differ} numbers differ.\n` +
      `A step takes ${cells.toFixed(3)} ms with cells and ${pairs.toFixed(3)} ms with every pair: ${(pairs / cells).toFixed(1)} times as long.`,
  );
}

/** Read from the page: what it says itself, for words of several scripts. */
async function lab() {
  const WORDS = ["ORDER", "I", "Time", "Mk.01", "2026", "QUARTZXY", "구슬", "שלום"];
  const browser = await chromium.launch({
    channel: "chromium",
    args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const host = process.env.LAB ?? "http://localhost:4173";
  await page.goto(`${host}/labs/glyph-suite#word=${WORDS[0]}&marbles`);
  const says = (text) =>
    page.waitForFunction(
      (text) => document.querySelector(".stage [aria-live]")?.textContent.includes(text),
      text,
      { timeout: 120_000 },
    );
  const at = async (time) => {
    await page.getByRole("slider", { name: "Step" }).fill(String(time));
    await page.waitForFunction(
      (text) => document.querySelector(".hud").textContent.includes(text),
      `Step ${time < 0 ? "−" : ""}${Math.abs(time).toLocaleString("en")}`,
      { timeout: 60_000 },
    );
  };
  const read = async () => {
    const rows = await page.locator(".telemetry dl > div").allInnerTexts();
    return rows.map((row) => row.replace(/\s+/g, " ")).join("; ");
  };

  for (const word of WORDS) {
    await page.getByLabel("Word", { exact: true }).fill(word);
    await says(`marbles becomes “${word}”`);
    await at(-4000);
    console.log(`${word}, 4,000 steps before: ${await read()}`);
    await at(0);
    console.log(`${word}, the word: ${await read()}`);
    await page.getByRole("button", { name: "Nudge one" }).click();
    await says("marble was moved by one unit, and");
    await at(0);
    console.log(`${word}, after a nudge: ${await read()}`);
    await page.getByRole("button", { name: "Put it back" }).click();
  }
  await browser.close();
}

const parts = { law, lab };
const asked = process.argv.slice(2);
for (const name of asked.length ? asked : Object.keys(parts)) {
  if (!parts[name])
    throw new Error(`No part is called ${name}. There are: ${Object.keys(parts).join(", ")}.`);
  await parts[name]();
}
