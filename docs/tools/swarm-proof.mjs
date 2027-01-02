/**
 * The swarm's shortest way, checked by others than itself. For every word the page's own code pairs 2,400
 * grains with their places. Then, with nothing of the engine:
 *
 *   · the prices that it gives are a proof: no grain could do better anywhere, by exact sums of its own;
 *   · on a smaller crowd a plain solver of another kind, which grows one shortest path for each grain
 *     in turn (Jonker and Volgenant), has to find the same length;
 *   · crossings are counted by trying every two ways.
 *
 *   node docs/tools/swarm-proof.mjs
 *
 * Letters are drawn by Chromium, which has to be installed for Playwright. Times are medians of three.
 */
import { chromium } from "@playwright/test";
import { load } from "./bundle.mjs";

const WORDS = ["Mk.01", "Svelte", "Signal", "Matter", "한글", "Hello"];
const COUNT = 2400;
const SMALL = 500;
const [WIDTH, HEIGHT] = [1000, 620];

const { spread, heap, pair, nearest, inOrder } = await load([
  ...["swarm/grains", "swarm/pairs", "swarm/rivals"],
]);
const last = (work) => {
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
};

/** The word as the page draws it, near enough: what is checked is the pairing, and not the letters. */
async function inked(page, word) {
  const row = await page.evaluate(
    ([word, width, height]) => {
      const canvas = new OffscreenCanvas(width, height);
      const g = canvas.getContext("2d");
      g.font = "800 100px Inter, sans-serif";
      const size = (100 * 0.9 * width) / g.measureText(word).width;
      g.font = `800 ${Math.min(size, 0.56 * height)}px Inter, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(word, width / 2, height / 2);
      const { data } = g.getImageData(0, 0, width, height);
      return Array.from({ length: width * height }, (_, i) => data[4 * i + 3]);
    },
    [word, WIDTH, HEIGHT],
  );
  return Uint8Array.from(row);
}

const far = (from, to, i, j) =>
  Math.sqrt((from[2 * i] - to[2 * j]) ** 2 + (from[2 * i + 1] - to[2 * j + 1]) ** 2);
const whole = (from, to, pairs) => pairs.reduce((sum, j, i) => sum + far(from, to, i, j), 0);

/** So much shorter than found the way could be at most, by the prices alone. */
function slack(from, to, { to: pairs, prices }, fine) {
  let most = 0;
  for (let i = 0; i < pairs.length; i++) {
    const own = far(from, to, i, pairs[i]) + prices[pairs[i]] / fine;
    let best = Infinity;
    for (let j = 0; j < pairs.length; j++)
      best = Math.min(best, far(from, to, i, j) + prices[j] / fine);
    most += own - best;
  }
  return most;
}

/** The plain solver: shortest paths that swap along, one more grain at a time. */
function plain(from, to) {
  const n = from.length / 2;
  const [u, v] = [new Float64Array(n + 1), new Float64Array(n + 1)];
  const [owner, way] = [new Int32Array(n + 1), new Int32Array(n + 1)];
  for (let i = 1; i <= n; i++) {
    owner[0] = i;
    let j0 = 0;
    const least = new Float64Array(n + 1).fill(Infinity);
    const used = new Uint8Array(n + 1);
    do {
      used[j0] = 1;
      let [delta, next] = [Infinity, 0];
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cost = far(from, to, owner[j0] - 1, j - 1) - u[owner[j0]] - v[j];
        if (cost < least[j]) [least[j], way[j]] = [cost, j0];
        if (least[j] < delta) [delta, next] = [least[j], j];
      }
      for (let j = 0; j <= n; j++)
        if (used[j]) {
          u[owner[j]] += delta;
          v[j] -= delta;
        } else least[j] -= delta;
      j0 = next;
    } while (owner[j0]);
    for (; j0; j0 = way[j0]) owner[j0] = owner[way[j0]];
  }
  const pairs = new Int32Array(n);
  for (let j = 1; j <= n; j++) pairs[owner[j] - 1] = j - 1;
  return pairs;
}

/** Ways that cross, by trying every two. */
function crossing(from, to, pairs) {
  const side = (a, b, c) =>
    Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const ways = Array.from(pairs, (j, i) => [
    [from[2 * i], from[2 * i + 1]],
    [to[2 * j], to[2 * j + 1]],
  ]);
  let count = 0;
  for (let i = 0; i < ways.length; i++)
    for (let j = 0; j < i; j++) {
      const [[a, b], [c, d]] = [ways[i], ways[j]];
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) count++;
    }
  return count;
}

const { FINE } = await load(["swarm/pairs"]);
const browser = await chromium.launch();
const page = await browser.newPage();
const middle = [WIDTH / 2, HEIGHT / 2];
console.log(
  `${COUNT} grains from a round heap to a word. Lengths in units of a stage ${WIDTH} wide.\n`,
);
console.log(
  "word     shortest   could be less by   crossings   nearest first    by a curve       time",
);
let good = true;
for (const word of WORDS) {
  const ink = await inked(page, word);
  const [from, to] = [heap(COUNT, middle, 180), spread(ink, WIDTH, COUNT)];
  let found;
  const times = [0, 1, 2].map(() => {
    const start = performance.now();
    found = last(pair(from, to));
    return performance.now() - start;
  });
  const least = whole(from, to, found.to);
  const less = slack(from, to, found, FINE);
  const own = crossing(from, to, found.to);
  const others = [nearest(from, to), inOrder(from, to)].map((pairs) => {
    const over = 100 * (whole(from, to, pairs) / least - 1);
    return `+${over.toFixed(1)} % ${crossing(from, to, pairs)}`.padStart(16);
  });
  good &&= less < 1e-2 && own === 0;
  const time = times.sort((a, b) => a - b)[1] / 1000;
  console.log(
    `${word.padEnd(7)}${least.toFixed(0).padStart(10)}${less.toExponential(1).padStart(19)}${String(own).padStart(12)}${others.join("")}${time.toFixed(2).padStart(9)} s`,
  );
}
console.log(`\nThe same with ${SMALL} grains, by a plain solver of another kind:`);
for (const word of WORDS) {
  const [from, to] = [heap(SMALL, middle, 180), spread(await inked(page, word), WIDTH, SMALL)];
  const own = whole(from, to, last(pair(from, to)).to);
  const other = whole(from, to, plain(from, to));
  good &&= Math.abs(own - other) < 1e-2;
  console.log(`${word.padEnd(7)} ${own.toFixed(3)} and ${other.toFixed(3)}`);
}
await browser.close();
console.log(good ? "\nEverything holds." : "\nSomething does not hold.");
process.exit(good ? 0 : 1);
