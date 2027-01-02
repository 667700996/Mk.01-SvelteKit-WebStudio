/**
 * How well one pane keeps its words apart, with the code of the page. For several sets of nine words: how
 * bright the letters are against what is right beside them, and how much of the light is in them; the same
 * from a sum over all waves without a shortcut, along a row through every word; the same in the middle
 * between four points of the picture, and how much the light varies within a letter; the same for a half, for
 * each quarter, and with a hole in the middle; and for a pane that came out too deep, too shallow, or in
 * few steps. At last the plain way (Gerchberg and Saxton 1972): send the light to a card, put the brightness
 * right there and keep the phase, send it back, and etch what comes nearest to what all cards ask for.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/hologram-proof.mjs [squares along a side, 512]   # in another
 */
import { chromium } from "@playwright/test";
import { bundle } from "./bundle.mjs";

const MANY = Number(process.argv[2] ?? 512);
/** In the order in which they are read: card by card, and red, green and blue on each. */
const SETS = [
  "ONE CLEAR PANE HAS NINE WORDS FOR THREE LAMPS",
  "LIGHT GOES IN WAVES MEET AS WORDS COME OUT",
  "SUN MOON STARS SEA SAND STONE DAY DUSK NIGHT",
  "Mk.01 TAKES WORDS FINDS THEIR CAUSE LIGHT SHOWS THEM",
  "빛 소리 물결 해 바람 구름 달 이슬 안개",
  // Words of any length, as somebody may type them.
  "A LONGEST WORD INTERVAL IS ME OK HOLOGRAM I",
  "red green blue near middle far one two three",
];

const browser = await chromium.launch({
  channel: "chromium",
  args: [
    "--enable-gpu",
    "--ignore-gpu-blocklist",
    ...(process.platform === "darwin" ? ["--use-angle=metal"] : []),
  ],
});
const page = await browser.newPage();
await page.goto("http://localhost:4173/404");
const parts = [
  "gl/index",
  "random",
  ...["fourier", "light", "search", "sum", "wish"].map((one) => `hologram/${one}`),
];
await page.addScriptTag({ content: await bundle(parts, "H") });

const report = await page.evaluate(
  async ([sets, many]) => {
    const H = window.H;
    const ctx = H.createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const { fontFamily } = getComputedStyle(document.body);
    const font = (px) => `800 ${px}px ${fontFamily}`;
    const search = H.createSearch(ctx, many);
    const exact = { ...H.formats(gl).rgba32f, filter: gl.NEAREST };
    const put = (to, texels) => {
      gl.bindTexture(gl.TEXTURE_2D, to.texture);
      const type = texels instanceof Uint8Array ? gl.UNSIGNED_BYTE : gl.FLOAT;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, many, gl.RGBA, type, texels);
    };
    const etch = (depths) =>
      put(
        search.pane,
        Float32Array.from({ length: 4 * many ** 2 }, (_, i) => (i % 4 ? 0 : depths[i >> 2])),
      );
    const leave = (there) =>
      put(
        search.holes,
        Uint8Array.from({ length: 4 * many ** 2 }, (_, i) =>
          there((i >> 2) % many, Math.floor((i >> 2) / many)) ? 255 : 0,
        ),
      );
    const mean = (row) => row.reduce((a, b) => a + b, 0) / row.length;
    const brief = (results) => {
      const contrasts = results.map(({ contrast }) => contrast);
      return {
        mean: mean(contrasts),
        least: Math.min(...contrasts),
        share: mean(results.map(({ share }) => share)),
      };
    };

    /** The plain way, for every lamp three cards at once. */
    const fourier = H.createFourier(ctx, many);
    const fields = H.createSwap(ctx, many, many, exact);
    const plainly = async (drawings, words, rounds) => {
      const random = H.mulberry32(1);
      let depths = Float32Array.from({ length: many ** 2 }, () => H.DEEP * random());
      const far = Float32Array.from(
        { length: many ** 2 },
        (_, i) =>
          (((i % many) + 0.5 - many / 2) ** 2 + (Math.floor(i / many) + 0.5 - many / 2) ** 2) *
          H.PIXEL ** 2,
      );
      const odd = (i) => 0.5 * (((i % many) + Math.floor(i / many)) & 1);
      const options = 96;
      const gain = many * Math.sqrt(H.shareFor(H.wanted(words)));
      for (let round = 0; round < rounds; round++) {
        // What each lamp would like to leave the pane as, summed over its cards.
        const asked = H.LAMPS.map(() => new Float32Array(2 * many ** 2));
        for (const [lamp, { wave, ahead }] of H.LAMPS.entries())
          for (const [place, away] of H.PLACES.entries()) {
            if (!drawings[place].ink[lamp]) continue;
            const turn = (i) => 2 * Math.PI * (((far[i] / (2 * wave * away)) % 1) + odd(i));
            const sent = new Float32Array(4 * many ** 2);
            for (let i = 0; i < many ** 2; i++) {
              const angle = turn(i) - 2 * Math.PI * ahead * depths[i];
              sent[4 * i] = Math.cos(angle);
              sent[4 * i + 1] = Math.sin(angle);
            }
            put(fields.read, sent);
            fourier.run(fields);
            const there = await H.download(ctx, fields.read);
            const half = H.CARD.map((share) => (share * H.shareOf(H.LAMPS[lamp]) * many) / 2);
            const bright = gain / Math.sqrt(drawings[place].ink[lamp]);
            for (let i = 0; i < many ** 2; i++) {
              const [x, y] = [(i % many) - many / 2, Math.floor(i / many) - many / 2];
              // Beside the card the light may do as it likes.
              if (Math.abs(x) > half[0] || Math.abs(y) > half[1]) continue;
              const size = Math.hypot(there[4 * i], there[4 * i + 1]) || 1;
              const want = bright * Math.sqrt(drawings[place].texels[4 * i + lamp] / 255);
              there[4 * i] *= want / size;
              there[4 * i + 1] *= want / size;
            }
            put(fields.read, there);
            fourier.run(fields, true);
            const back = await H.download(ctx, fields.read);
            for (let i = 0; i < many ** 2; i++) {
              const [c, s] = [Math.cos(turn(i)), Math.sin(turn(i))];
              asked[lamp][2 * i] += back[4 * i] * c + back[4 * i + 1] * s;
              asked[lamp][2 * i + 1] += back[4 * i + 1] * c - back[4 * i] * s;
            }
          }
        // No depth gives all three lamps what they ask for. Take the one that disappoints them least.
        const table = H.LAMPS.map(({ ahead }) =>
          Array.from({ length: options }, (_, k) => {
            const angle = -2 * Math.PI * ahead * ((k * H.DEEP) / (options - 1));
            return [Math.cos(angle), Math.sin(angle)];
          }),
        );
        depths = depths.map((_, i) => {
          let [best, at] = [-Infinity, 0];
          for (let k = 0; k < options; k++) {
            let sum = 0;
            for (let lamp = 0; lamp < 3; lamp++)
              sum +=
                asked[lamp][2 * i] * table[lamp][k][0] + asked[lamp][2 * i + 1] * table[lamp][k][1];
            if (sum > best) [best, at] = [sum, k];
          }
          return (at * H.DEEP) / (options - 1);
        });
      }
      return depths;
    };

    const report = [];
    for (const set of sets) {
      const read = set.split(" ");
      await document.fonts.load(font(64), read.join(""));
      const words = [0, 1, 2].map((lamp) => [0, 1, 2].map((place) => read[3 * place + lamp]));
      const drawings = H.drawn(words, many, font);
      const judge = async (etched, beside) => {
        const all = [];
        for (const [place, away] of H.PLACES.entries())
          all.push(
            ...H.judged(
              words,
              place,
              drawings[place],
              await H.download(ctx, search.light(away, etched, false, beside)),
            ),
          );
        return all;
      };
      leave(() => true);
      const times = [];
      for (let i = 0; i < 3; i++) {
        const began = performance.now();
        search.begin(words, drawings, H.mulberry32(1));
        for (let k = 0; k < H.ATTEMPTS; k++) search.attempt();
        await search.settled();
        times.push(performance.now() - began);
      }
      const depths = await search.depths();
      const whole = await judge();
      const entry = {
        set,
        ms: times.sort((a, b) => a - b)[1],
        whole: brief(whole),
        words: whole.map(({ word, contrast }) => `${word} ${contrast.toFixed(1)}`),
      };

      // How much the light on ink varies, in shares of its mean: at the points, and between them.
      const grain = async (beside) => {
        const all = [];
        for (const [place, away] of H.PLACES.entries()) {
          const light = await H.download(ctx, search.light(away, 1, false, beside));
          for (const { lamp } of H.linesAt(words, place)) {
            const on = light.filter((_, i) => i % 4 === lamp && drawings[place].texels[i] > 250);
            const middle = mean(on);
            all.push(Math.sqrt(mean(on.map((v) => (v - middle) ** 2))) / middle);
          }
        }
        return mean(all);
      };
      entry.between = brief(await judge(1, [0.5, 0.5]));
      entry.grain = [await grain(), await grain([0.5, 0.5])];

      // Without a shortcut.
      const offs = [],
        longs = [];
      for (const [place, away] of H.PLACES.entries()) {
        const light = await H.download(ctx, search.light(away));
        for (const { lamp } of H.linesAt(words, place)) {
          const row = { ...H.rowThrough(drawings[place].boxes[lamp], many), lamp, away };
          const [long] = [...H.sums({ pane: { many, depths }, rows: [row] })];
          const at = long.map(
            (_, i) => 4 * ((row.row + many / 2) * many + row.from + i * row.step + many / 2) + lamp,
          );
          offs.push(
            H.apart(
              long,
              at.map((i) => light[i]),
            ),
          );
          const ink = at.map((i) => drawings[place].texels[i]);
          longs.push([
            H.contrastOf(long, ink),
            H.contrastOf(
              at.map((i) => light[i]),
              ink,
            ),
          ]);
        }
      }
      entry.long = {
        off: mean(offs),
        worst: Math.max(...offs),
        contrast: mean(longs.map(([a]) => a)),
        quick: mean(longs.map(([, b]) => b)),
      };

      const middle = many / 2;
      const pieces = {
        half: [(x) => x < middle, (x) => x >= middle],
        quarter: [0, 1, 2, 3].map(
          (k) => (x, y) => x < middle === !(k & 1) && y < middle === !(k & 2),
        ),
        hole: [(x, y) => Math.hypot(x - middle, y - middle) > many / 4],
      };
      entry.pieces = {};
      for (const [name, all] of Object.entries(pieces)) {
        const found = [];
        for (const there of all) {
          leave(there);
          found.push(...(await judge()));
        }
        entry.pieces[name] = brief(found);
      }
      leave(() => true);
      entry.etched = {};
      for (const etched of [0.9, 0.95, 1.05, 1.1])
        entry.etched[etched] = brief(await judge(etched));
      for (const steps of [8, 16, 32, 256]) {
        etch(
          depths.map((deep) => (Math.round((deep / H.DEEP) * (steps - 1)) * H.DEEP) / (steps - 1)),
        );
        entry.etched[`${steps} steps`] = brief(await judge());
      }
      const started = performance.now();
      const plain = await plainly(drawings, words, 60);
      entry.plainly = performance.now() - started;
      etch(plain);
      entry.plain = brief(await judge());
      report.push(entry);
    }
    return report;
  },
  [SETS, MANY],
);
await browser.close();

const say = ({ mean, least, share }) =>
  `${mean.toFixed(1)} (worst ${least.toFixed(1)}), ${(100 * share).toFixed(1)}% in each word`;
for (const {
  set,
  ms,
  whole,
  between,
  grain,
  words,
  long,
  pieces,
  etched,
  plain,
  plainly,
} of report) {
  console.log(
    `\n${set}\n  found in ${(ms / 1000).toFixed(2)} s: letters to card ${say(whole)}\n  ${words.join("  ")}`,
  );
  console.log(
    `  between the points: ${say(between)}; within a letter the light varies by ${grain.map((v) => v.toFixed(2)).join(" and ")} of its mean`,
  );
  console.log(
    `  every wave added up: ${long.contrast.toFixed(1)} along the rows, where the quick sum has ${long.quick.toFixed(1)}; off by ${(100 * long.off).toFixed(1)}%, at worst ${(100 * long.worst).toFixed(1)}%`,
  );
  for (const [name, found] of Object.entries(pieces)) console.log(`  ${name}: ${say(found)}`);
  for (const [name, found] of Object.entries(etched))
    console.log(
      `  ${name.includes("steps") ? name : `etched to ${Math.round(100 * name)}%`}: ${say(found)}`,
    );
  console.log(
    `  the plain way, on one thread and not made quick, ${(plainly / 1000).toFixed(0)} s: ${say(plain)}`,
  );
}
