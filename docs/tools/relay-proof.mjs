/**
 * Has the running relay pass a list of words on, and prints what is read after each engine: by the
 * page's own reader, and by macOS Vision, which has nothing to do with this site. Beside that stands
 * what comes of each picture when it is itself taken for the cause. Then it goes round until a word is
 * lost, and says after how many laps.
 *
 *   npm run build && npm run preview                 # in one terminal
 *   node docs/tools/relay-proof.mjs [folder]         # in another
 *
 * Without macOS there is only the page's reader. The pictures stay in the folder.
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { alike, folderFor, vision } from "./vision.mjs";

const WORDS = ["LIGHT", "Hello", "2026", "Quartz", "STONE", "MARBLE", "Mk.01", "I", "WHAT?", "빛"];
const folder = process.argv[2] ?? folderFor("relay");
mkdirSync(folder, { recursive: true });

const count = { page: 0, vision: 0, itself: 0, itselfVision: 0, of: 0 };

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
for (const word of WORDS) {
  const page = await browser.newPage();
  await page.goto(`http://localhost:4173/labs/relay#word=${encodeURIComponent(word)}`);
  const settled = (text) =>
    page.waitForFunction(
      (text) => document.querySelector(".verdict:not(.now)")?.textContent.includes(text),
      text,
      { timeout: 180_000 },
    );
  await page.waitForFunction(() => document.querySelector(".line .busy"));
  const from = Date.now();
  await settled(`“${word}”`);
  const took = ((Date.now() - from) / 1000).toFixed(1);
  const printed = await page.locator(".line figcaption").first().innerText();
  console.log(`\n${word}, ${took} s, printed: ${printed.trim() || "not read"}`);

  // The last of the six is the last whose own picture is tried.
  await page
    .locator(".line .taken figcaption")
    .last()
    .filter({ hasText: "like what it was given" })
    .waitFor({ timeout: 180_000 });
  const rows = await page.locator(".line > li:has(.came)").evaluateAll((all) =>
    all.map((row) => ({
      hand: row.querySelector("h2").textContent.trim(),
      ...Object.fromEntries(
        ["came", "taken"].map((kind) => [
          kind,
          {
            said: row.querySelector(`.${kind} figcaption`).textContent,
            data: row.querySelector(`.${kind} canvas`).toDataURL(),
          },
        ]),
      ),
    })),
  );
  const pictures = rows.flatMap(({ hand, came, taken }) =>
    Object.entries({ came, taken }).map(([kind, { said, data }]) => {
      const path = join(folder, `${word.replace(/\W/g, "_")}-${hand}-${kind}.png`);
      writeFileSync(path, Buffer.from(data.split(",")[1], "base64"));
      return {
        path,
        kind,
        like: /(\d+%) like/.exec(said)?.[1] ?? "passed on",
        reads: /reads (.*)/.exec(said)?.[1].trim() ?? "",
      };
    }),
  );
  const eyes = vision(
    pictures.map(({ path }) => path),
    word,
  );
  rows.forEach(({ hand }, i) => {
    const [came, taken] = [2 * i, 2 * i + 1].map((at) => ({ ...pictures[at], vision: eyes[at] }));
    const show = ({ like, reads, vision }) =>
      `${like}, reads ${reads || "-"}${vision === null ? "" : `, Vision "${vision}"`}`;
    console.log(
      `  ${hand.padEnd(8)} ${show(came).padEnd(48)} | the picture itself: ${show(taken)}`,
    );
    count.of += 1;
    count.page += alike(came.reads, word);
    count.itself += alike(taken.reads, word);
    count.vision += alike(came.vision, word);
    count.itselfVision += alike(taken.vision, word);
  });

  const all = page.getByRole("button", { name: "Until it cannot be read" });
  if ((await all.getAttribute("aria-disabled")) !== "true") {
    await all.click();
    await page.waitForFunction(
      // The page gives up after twelve laps: an I is hardly ever lost.
      () =>
        !document.querySelector(".line .busy") &&
        (document.querySelector(".laps li:not(.same)") ||
          document.querySelectorAll(".laps li").length === 12),
      null,
      { timeout: 600_000 },
    );
  }
  const laps = await page.locator(".laps li").allInnerTexts();
  if (laps.length) console.log(`  lap after lap: ${laps.join(", ")}`);
  await page.close();
}
await browser.close();
console.log(
  `\nOf ${count.of} pictures the page reads ${count.page} right and Vision ${count.vision}.` +
    ` Of those that the picture itself makes, ${count.itself} and ${count.itselfVision}.`,
);
console.log("pictures in", folder);
