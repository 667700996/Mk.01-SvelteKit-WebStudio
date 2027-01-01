/**
 * Has the running page make pieces of a list of words, and prints for each kind how many bytes its
 * cause takes in the poster, against the best that gzip, Brotli and xz do with the same numbers,
 * and how much damage it takes before the reader, who does not know the word, reads another one.
 * Then it takes the time: to find each cause, to open the file, and to draw a frame of the play. In
 * the end it looks for causes by trial and error, to see what the engines are worth.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/pieces-proof.mjs       # in another; words may follow,
 *                                          and --times leaves out the files
 *
 * The others get what an expert would give them: the first, second and third differences, in two
 * dimensions and up to twice for the glass, the two directions of the gas apart, the sign put last,
 * the bytes of one weight together, and of all these ways the best. xz comes with Python.
 */
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import { bundle, load } from "./bundle.mjs";

const QUICK = process.argv.includes("--times");
const WORDS = process.argv.slice(2).filter((word) => word !== "--times");
if (!WORDS.length) WORDS.push("LIGHT", "Hello", "2026", "Quartz", "BONES", "I", "WHAT?");
const KINDS = ["Gas", "Glass", "Cams", "Sound", "Cells", "Solid"];

const { unpack } = await load(["commission/piece"]);

/** The same rounded numbers, stored as anybody would: bits for cells, whole numbers for the rest. */
const bits = (cells) => {
  const row = new Uint8Array(Math.ceil(cells.length / 8));
  cells.forEach((v, i) => (row[i >> 3] |= v << (i & 7)));
  return row;
};
const whole = (values, fine) => Int32Array.from(values, (v) => Math.round(v * fine));
const PLAIN = {
  marbles: ({ now, before }) =>
    [0, 1].flatMap((k) => {
      const of = (row) => row.filter((_, i) => i % 2 === k);
      return [of(now), of(now.map((v, i) => v - before[i]))];
    }),
  glass: ({ relief }) => [whole(relief, 1e5)],
  machine: ({ works }) => works.cams.map((cam) => whole(cam, 1e5)),
  sound: (samples) => [Int16Array.from(samples, (v) => Math.round(v * 32767))],
  life: ({ before }) => [bits(before.cells)],
  solid: ({ solid }) => [bits(solid)],
};
/** Neighbours are alike, so whoever stores measures by hand stores the steps between them. */
const steps = (row) => row.map((v, i) => v - (row[i - 1] ?? 0));
const ACROSS = 256;
/** On a surface each point is about its neighbours to the left and above, less the one between. */
const slopes = (row) =>
  row.map((v, i) => {
    const left = i % ACROSS ? row[i - 1] : 0;
    const above = row[i - ACROSS] ?? 0;
    return v - left - above + (i % ACROSS ? (row[i - ACROSS - 1] ?? 0) : 0);
  });
const again = (way, times) => (row) => (times ? again(way, times - 1)(way(row)) : row);
/** Small numbers of either sign become small ones without: 0, -1, 1, -2, 2 … */
const folded = (row) => row.map((v) => (v << 1) ^ (v >> 31));
/** All the ways in which one would hand these rows to a general program. */
function waysOf(kind, rows) {
  if (rows[0] instanceof Uint8Array) return [join(rows)];
  const turns = [0, 1, 2, 3].map((times) => again(steps, times));
  if (kind === "glass") turns.push(again(slopes, 1), again(slopes, 2));
  const plain = turns.flatMap((turn) => {
    const turned = rows.map(turn);
    return [join(turned), join(turned.map(folded))];
  });
  return [...plain, ...plain.map((bytes) => planes(bytes, rows[0].BYTES_PER_ELEMENT))];
}
/** All first bytes, then all second ones. */
const planes = (bytes, size) =>
  Buffer.from(
    Array.from(
      bytes,
      (_, i) => bytes[((i * size) % bytes.length) + Math.floor((i * size) / bytes.length)],
    ),
  );
/** Our own file has a seal and the frame of a chunk around it. */
const FRAME = 28;
const join = (rows) =>
  Buffer.concat(rows.map((r) => Buffer.from(r.buffer, r.byteOffset, r.byteLength)));
const gzip = (bytes) => gzipSync(bytes, { level: 9 }).length;
const brotli = (bytes) =>
  brotliCompressSync(bytes, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_LGWIN]: 24,
      [constants.BROTLI_PARAM_SIZE_HINT]: bytes.length,
    },
  }).length;
const LZMA = `
import base64, lzma, sys
for line in sys.stdin:
    row = base64.b64decode(line)
    print(min(len(lzma.compress(row, format=lzma.FORMAT_ALONE, filters=[{"id": lzma.FILTER_LZMA1, "preset": 9 | lzma.PRESET_EXTREME, "lc": lc, "lp": lp, "pb": pb}])) for lc, lp, pb in ((3, 0, 2), (0, 2, 2), (0, 1, 1), (4, 0, 0))))
`;
/** How long each of them is after the best of four settings of LZMA. */
const xz = (all) =>
  execFileSync("python3", ["-c", LZMA], {
    input: all.map((bytes) => `${bytes.toString("base64")}\n`).join(""),
  })
    .toString()
    .trim()
    .split("\n")
    .map(Number);
const degreeOf = (text) => (/through/.test(text) ? 8 : Number(text.match(/\d+/)?.[0] ?? 0));
const middle = (row) => row.toSorted((a, b) => a - b)[row.length >> 1];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const all = Object.fromEntries(KINDS.map((kind) => [kind, []]));
for (const word of QUICK ? [] : WORDS) {
  const page = await browser.newPage();
  await page.goto(`http://localhost:4173/labs/pieces#word=${encodeURIComponent(word)}`);
  await page.getByText(/^(Six|Five|Four|Three|Two|One) causes? of/).waitFor({ timeout: 180_000 });
  for (const kind of KINDS) {
    const poster = page.locator("article", { has: page.getByRole("heading", { name: kind }) });
    const button = page.getByRole("button", { name: `Save poster of ${kind}` });
    if (!(await button.count())) {
      console.log(`${word}, ${kind}: none was found`);
      continue;
    }
    const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
    const file = await readFile(await download.path());
    const piece = unpack(new Uint8Array(file));
    const rows = PLAIN[piece.kind](piece.cause);
    const ways = waysOf(piece.kind, rows);
    await page.getByRole("button", { name: `Damage ${kind}` }).click();
    const verdict = poster.getByText(/^(It can be read|The least damage)/);
    await verdict.waitFor({ timeout: 180_000 });
    const one = {
      own: piece.bytes.length + FRAME,
      plain: ways[0].length,
      gzip: Math.min(...ways.map(gzip)),
      brotli: Math.min(...ways.map(brotli)),
      xz: Math.min(...xz(ways)),
      poster: file.length,
      degree: degreeOf(await verdict.innerText()),
    };
    all[kind].push(one);
    console.log(`${word}, ${kind}: ${JSON.stringify(one)}`);
  }
  await page.close();
}

/** On the main thread of a page that does nothing else, so that nobody is timed twice. */
const page = await browser.newPage();
await page.goto("http://localhost:4173/labs");
await page.addScriptTag({
  content: await bundle(
    [
      "commission/work",
      "commission/piece",
      "commission/theatre/director",
      "commission/theatre/stage",
      "commission/harm",
      "relay/picture",
      "relay/stations",
      "relay/hands/hand",
      "random",
      "relay/print",
    ],
    "engine",
  ),
});
const times = await page.evaluate(
  async (words) => {
    const { commission, unpack, playOf, tones, css, printed } = window.engine;
    const { fontFamily } = getComputedStyle(document.body);
    await document.fonts.load(`680 64px ${fontFamily}`);
    const ink = { paper: [0.08, 0.08, 0.09], ink: [0.96, 0.96, 0.97], accent: [0.48, 0.59, 1] };
    const middle = (row) => row.toSorted((a, b) => a - b)[row.length >> 1];
    const taken = async (of) => {
      const from = performance.now();
      const come = of();
      return [performance.now() - from, come];
    };
    const all = {};
    for (const kind of ["marbles", "glass", "machine", "sound", "life", "solid"]) {
      const [found, opened, frames, first] = [[], [], [], []];
      for (const word of words) {
        const picture = printed(word, fontFamily);
        const [took, [news]] = await taken(() => [
          ...commission({ type: "make", kind, picture, sizes: [] }),
        ]);
        found.push(took);
        opened.push((await taken(() => unpack(news.piece.bytes)))[0]);
        const [canvas, width] = [new OffscreenCanvas(672, 840), 578];
        const g = canvas.getContext("2d");
        const stage = {
          g,
          width,
          height: 746,
          ink: ink.ink,
          tone: tones(ink),
          paper: css(ink.paper),
          still: false,
        };
        const draw = (play, at) => {
          g.fillStyle = stage.paper;
          g.fillRect(0, 0, 672, 840);
          play.draw(stage, at);
          // Without a look at it, it would only be asked for.
          g.getImageData(0, 0, 1, 1);
        };
        let play;
        first.push((await taken(() => draw((play = playOf(news.piece)), 0)))[0]);
        while (!play.ahead.next().done);
        draw(play, 0.5);
        for (let i = 1; i < 60; i++) frames.push((await taken(() => draw(play, i / 60)))[0]);
        await new Promise((next) => setTimeout(next));
      }
      all[kind] = [found, opened, first, frames].map(middle).concat(Math.max(...frames));
    }
    return all;
  },
  WORDS.slice(0, 5),
);
/**
 * The plain way to find a cause: take one of something else, change it a little at random, keep what
 * makes the picture more like the wish, and go on for five times as long as the engine took.
 */
const trials = await page.evaluate(
  async (words) => {
    const { hands, through, harmed, eye, likeness, printed, mulberry32 } = window.engine;
    const { fontFamily } = getComputedStyle(document.body);
    const all = {};
    for (const kind of ["marbles", "glass", "machine", "sound", "life", "solid"]) {
      const { find, happen } = hands[kind];
      const come = (cause) => {
        const out = happen(cause);
        return eye("next" in out ? through(out) : out);
      };
      all[kind] = [];
      for (const word of words) {
        const wish = eye(printed(word, fontFamily));
        const from = performance.now();
        const like = likeness(wish, come(through(find(wish))));
        const long = 5 * (performance.now() - from);
        let cause = through(find(eye(printed("OTHER", fontFamily))));
        const start = likeness(wish, come(cause));
        let [best, tries] = [start, 0];
        const random = mulberry32(1);
        for (const until = performance.now() + long; performance.now() < until; tries++) {
          const other = harmed(kind, cause, Math.floor(8 * random()), Math.floor(1e9 * random()));
          // A machine that has been bent too far jams, and writes nothing.
          let now = 0;
          try {
            now = likeness(wish, come(other));
          } catch {}
          if (now > best) [cause, best] = [other, now];
          if (tries % 20 === 0) await new Promise((next) => setTimeout(next));
        }
        all[kind].push([like, start, best, tries]);
      }
    }
    return all;
  },
  WORDS.slice(0, 3),
);
await browser.close();
console.log(
  "Likeness, medians: by the engine; of another word; after trial and error; how many tries",
);
for (const [kind, rows] of Object.entries(trials))
  console.log(
    `${kind}: ${[0, 1, 2].map((k) => `${(100 * middle(rows.map((row) => row[k]))).toFixed(0)}%`).join(", ")}, ${middle(rows.map((row) => row[3]))}`,
  );
console.log(
  "Milliseconds, median: to find it, to open it, to draw the poster, to draw a frame; the worst frame",
);
for (const [kind, row] of Object.entries(times))
  console.log(`${kind}: ${row.map((v) => v.toFixed(1)).join(", ")}`);
for (const [kind, ones] of Object.entries(all)) {
  if (!ones.length) continue;
  const of = (key) => middle(ones.map((one) => one[key]));
  const share = (key) => `${(100 * middle(ones.map((one) => one.own / one[key]))).toFixed(0)}%`;
  console.log(
    `${kind}, median of ${ones.length}: ${of("own")} bytes, ${share("gzip")} of gzip, ${share("brotli")} of Brotli, ${share("xz")} of xz, ${share("plain")} of the plain numbers; read up to degree ${of("degree")}`,
  );
}
