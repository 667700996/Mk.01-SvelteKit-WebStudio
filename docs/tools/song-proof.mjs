/**
 * Checks what the README claims of the sounds that Sonic Orbit finds (docs/deep/sonic-orbit.md). Two parts,
 * run alone or one after the other:
 *
 *   node docs/tools/song-proof.mjs rivals   # the page's search against Griffin and Lim's, at equal work
 *   node docs/tools/song-proof.mjs lab      # finds and sings words in the lab, and has ffmpeg look at the files
 *
 * Both open the production build: run `npm run build` and `npm run preview` first, or name another
 * address in LAB. `rivals` takes from it only the letters as the page draws them, and runs the rest
 * in Node. ffmpeg, which knows nothing of this page, is needed for the last column of `lab`.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { load } from "./bundle.mjs";
import { createFrame, griffinLim } from "./griffin-lim.mjs";

const LAB = `${process.env.LAB ?? "http://localhost:4173"}/labs/sonic-orbit`;
const WORDS = ["LIGHT", "SOUND", "Mk.01", "Quartz", "소리", "I", "WWWWWWWW", "Hello"];
/** What the page itself stops at, at the latest. */
const ROUNDS = 240;
const SEEDS = [1, 2, 3];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"],
});

/** The ink of a word, as the page hands it to its worker. */
async function inkOf(word) {
  const page = await browser.newPage();
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (message, ...rest) {
      if (message?.job?.letters) window.ink = [...message.job.letters];
      return post.call(this, message, ...rest);
    };
  });
  await page.goto(`${LAB}#word=${encodeURIComponent(word)}&sung`);
  const ink = await page.waitForFunction(() => window.ink, null, { timeout: 60_000 });
  const letters = Float32Array.from(await ink.jsonValue());
  await page.close();
  return letters;
}

async function rivals() {
  const { search, ask, COARSE, FINE, missOf, mulberry32, LENGTH, FRAMES, PITCHES, SPAN, BELL } =
    await load(["audio/find", "audio/picture", "random"]);
  const coarse = createFrame({ length: LENGTH, columns: FRAMES, size: SPAN, wide: BELL });
  // Everybody is judged on a raster twice as fine as the one that they work on.
  const fine = createFrame({ length: LENGTH, columns: 2 * FRAMES, size: 2 * SPAN, wide: BELL });
  /** How far a sound is off, by strength, which the page makes small, and by size, as they do. */
  const judge = (sound, asked) => {
    const { re, im } = fine.look(sound);
    const first = Math.round(FINE.from / FINE.step);
    const seen = asked.map((_, i) => {
      const at = Math.floor(i / FINE.pitches) * fine.size + first + (i % FINE.pitches);
      return re[at] ** 2 + im[at] ** 2;
    });
    return [missOf(seen, asked), missOf(seen.map(Math.sqrt), asked.map(Math.sqrt))];
  };
  const middle = (list) => list.toSorted((a, b) => a - b)[list.length >> 1];
  const rows = [];
  for (const word of WORDS) {
    const letters = await inkOf(word);
    for (const voice of ["solid", "note"]) {
      const asked = ask(letters, voice, COARSE);
      const aim = ask(letters, voice, FINE);
      // The mirrored half of every column is asked for the same.
      const loud = Float64Array.from({ length: FRAMES * SPAN }, (_, i) => {
        const k = i % SPAN;
        return Math.sqrt(asked[Math.floor(i / SPAN) * PITCHES + Math.min(k, SPAN - k)]);
      });
      const ends = { page: [], classic: [], faster: [] };
      const passed = { classic: [], faster: [] };
      for (const seed of SEEDS) {
        // All three set out from the same sound: the strengths asked for, with phases by lot.
        const random = mulberry32(seed);
        const lot = { re: loud.slice(), im: new Float64Array(loud.length) };
        for (let j = 0; j < FRAMES; j++)
          for (let k = 1; k < SPAN / 2; k++) {
            const phase = 2 * Math.PI * random();
            const [a, b] = [j * SPAN + k, (j + 1) * SPAN - k];
            lot.re[a] = lot.re[b] = loud[a] * Math.cos(phase);
            lot.im[a] = loud[a] * Math.sin(phase);
            lot.im[b] = -lot.im[a];
          }
        const start = coarse.back(lot);
        for (const [name, beyond] of [
          ["classic", 0],
          ["faster", 0.99],
        ]) {
          let [round, last] = [0, null];
          for (last of griffinLim(coarse, loud, start, beyond)) if (++round === ROUNDS) break;
          ends[name].push(judge(last, aim));
        }
        // Each round of the page looks once and goes back once, as a round of theirs does.
        let round = -1;
        const first = { classic: null, faster: null };
        for (const { sound } of search(asked, start.slice())) {
          const waiting = first.classic === null || first.faster === null;
          if (++round !== ROUNDS && (round % 6 || !waiting)) continue;
          const end = judge(sound, aim);
          for (const name of ["classic", "faster"])
            if (end[0] <= ends[name].at(-1)[0]) first[name] ??= round;
          if (round < ROUNDS) continue;
          ends.page.push(end);
          break;
        }
        for (const name of ["classic", "faster"]) passed[name].push(first[name] ?? Infinity);
      }
      const said = (name, of) => `${(100 * middle(ends[name].map((e) => e[of]))).toFixed(1)}%`;
      const row = {
        word,
        voice,
        page: said("page", 0),
        "Griffin–Lim": said("classic", 0),
        "fast G–L": said("faster", 0),
        "passed after": `${middle(passed.classic)} / ${middle(passed.faster)} rounds`,
        "page, by size": said("page", 1),
        "Griffin–Lim, by size": said("classic", 1),
        "fast G–L, by size": said("faster", 1),
      };
      console.log(JSON.stringify(row));
      rows.push(row);
    }
  }
  console.log(
    `${ROUNDS} rounds each, every one of them ${FRAMES} columns there and ${FRAMES} back; the middle of ${SEEDS.length} starts`,
  );
  console.table(rows);
}

/** How alike two pictures are, from -1 to 1, whatever their brightness and contrast. */
function likeness(a, b) {
  const mean = (x) => x.reduce((sum, v) => sum + v, 0) / x.length;
  const [ma, mb] = [mean(a), mean(b)];
  let [ab, aa, bb] = [0, 0, 0];
  for (let i = 0; i < a.length; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb);
}

/** The file as ffmpeg draws it: three seconds across, 2800 Hz up, in grey. */
function drawnBy(file, wide, high) {
  const filter = `showspectrumpic=s=${wide}x${high}:legend=0:scale=sqrt:fscale=lin:stop=2800:win_func=gauss,format=gray`;
  const args = ["-loglevel", "error", "-i", file, "-lavfi", filter, "-f", "rawvideo", "-"];
  return [...execFileSync("ffmpeg", args, { maxBuffer: 1 << 26 })];
}

async function lab() {
  const folder = mkdtempSync(join(tmpdir(), "song-"));
  const rows = [];
  for (const word of WORDS)
    for (const voice of ["Every pitch", "One note"]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      await page.goto(`${LAB}#word=${encodeURIComponent(word)}&sung`);
      const said = page.locator(".stage [aria-live]");
      const wait = (text) => said.filter({ hasText: text }).waitFor({ timeout: 60_000 });
      await wait(/is ready/);
      if (voice === "One note") {
        await page.getByRole("radio", { name: voice }).check();
        await wait(/is ready, (\d|1\d)\.\d%/);
      }
      const reading = async (name) => {
        const row = page.locator(".telemetry dl > div").filter({ hasText: name });
        return (await row.count())
          ? parseFloat((await row.locator("dd").innerText()).replace(",", ""))
          : null;
      };
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: "Save as WAV" }).click();
      const file = join(folder, "word.wav");
      await (await download).saveAs(file);
      await page.getByRole("button", { name: "Sing the word" }).click();
      await wait(/^Heard/);
      // The word as the page's own font draws it, laid over what ffmpeg sees.
      const [wide, high] = [384, 140];
      const letters = await page.evaluate(
        async ([text, w, h]) => {
          const canvas = Object.assign(document.createElement("canvas"), {
            width: 1536,
            height: 512,
          });
          const g = canvas.getContext("2d");
          const font = getComputedStyle(document.querySelector(".stage canvas")).fontFamily;
          await document.fonts.load(`700 64px ${font}`, text);
          g.font = `700 120px ${font}`;
          g.fillText(text, 40, 340);
          const { data } = g.getImageData(0, 0, 1536, 512);
          let [l, r, t, b] = [1536, 0, 512, 0];
          for (let y = 0; y < 512; y++)
            for (let x = 0; x < 1536; x++)
              if (data[4 * (y * 1536 + x) + 3] > 25) {
                [l, r] = [Math.min(l, x), Math.max(r, x + 1)];
                [t, b] = [Math.min(t, y), Math.max(b, y + 1)];
              }
          const out = Object.assign(document.createElement("canvas"), { width: w, height: h });
          out
            .getContext("2d")
            .drawImage(canvas, l, t, r - l, b - t, w / 8, h / 8, (w * 3) / 4, (h * 3) / 4);
          return [...out.getContext("2d").getImageData(0, 0, w, h).data].filter(
            (_, i) => i % 4 === 3,
          );
        },
        [word, wide, high],
      );
      let seen = null;
      try {
        // Cut both to the word itself before they are compared.
        const [W, H] = [768, 512];
        const picture = drawnBy(file, W, H);
        const most = picture.reduce((top, v) => Math.max(top, v), 0);
        let [l, r, t, b] = [W, 0, H, 0];
        for (let y = 0; y < H; y++)
          for (let x = 0; x < W; x++)
            if (picture[y * W + x] > most / 2) {
              [l, r] = [Math.min(l, x), Math.max(r, x + 1)];
              [t, b] = [Math.min(t, y), Math.max(b, y + 1)];
            }
        const cut = letters.map((_, i) => {
          // With a rim around it, an eighth of the picture on every side.
          const [x0, y0] = [i % wide, Math.floor(i / wide)].map(
            (at, axis) => (at / (axis ? high : wide) - 1 / 8) / (3 / 4),
          );
          const [x, y] = [Math.floor(l + x0 * (r - l)), Math.floor(t + y0 * (b - t))];
          return x < 0 || y < 0 || x >= W || y >= H ? 0 : picture[y * W + x];
        });
        seen = Number(likeness(cut, letters).toFixed(2));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
      rows.push({
        word,
        voice,
        miss: await reading("Off the drawing"),
        heard: await reading("Heard"),
        holes: await reading("Holes"),
        cells: await reading("Cells"),
        seconds: await reading("Found in"),
        ffmpeg: seen,
      });
      await page.close();
    }
  rmSync(folder, { recursive: true });
  console.table(rows);
  const of = (voice) => rows.filter((row) => row.voice === voice);
  const range = (list, key) => {
    const all = list.map((row) => row[key]).sort((a, b) => a - b);
    return `${all[0]} to ${all.at(-1)}, median ${all[Math.floor(all.length / 2)]}`;
  };
  for (const voice of ["Every pitch", "One note"])
    console.log(
      `${voice}: ${range(of(voice), "miss")}% off the drawing; heard ${range(of(voice), "heard")}% off; ` +
        `found in ${range(of(voice), "seconds")} s`,
    );
  const density = of("Every pitch").map(({ holes, cells }) => Math.abs(holes / cells - 1));
  console.log(`holes for each cell: at most ${(100 * Math.max(...density)).toFixed(1)}% from one`);
}

const parts = { rivals, lab };
const asked = process.argv.slice(2);
for (const [name, part] of Object.entries(parts))
  if (!asked.length || asked.includes(name)) await part();
await browser.close();
