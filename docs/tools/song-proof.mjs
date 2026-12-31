/**
 * Finds sounds for words in the running lab, sings them, and prints what the page itself says of
 * each. Then it saves the sound, and has ffmpeg look at the file: a program that knows nothing of
 * this one.
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/song-proof.mjs       # in another; ffmpeg is needed for the last column
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const LAB = "http://localhost:4173/labs/sonic-orbit";
const WORDS = ["LIGHT", "SOUND", "Mk.01", "Quartz", "소리", "I", "WWWWWWWW", "Hello"];
const folder = mkdtempSync(join(tmpdir(), "song-"));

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

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"],
});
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
await browser.close();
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
