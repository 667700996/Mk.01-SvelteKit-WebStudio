/**
 * Checks the solids of Caustic Lens in the running lab, a few sets of words at a time: how much of
 * each word is dark, how much beside it, what no solid in one piece could have, and what the solid
 * weighs against the largest, its own bone and the least there can be. Then the plain way, the words cut
 * out of one block as they are: what it weighs, how many pieces hang in the air, and what is dark without
 * those. The last sets are words that leave each other little or nothing.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/shadow-proof.mjs       # in another
 */
import { chromium } from "@playwright/test";

const SETS = [
  ["LIGHT", "SHADE", "GLASS"],
  ["SUN", "MOON", "STARS"],
  ["ONE", "TWO", "THREE"],
  ["Mk.01", "Mk.02", "Mk.03"],
  ["ALIVE", "BONES", "CELLS"],
  ["HOT", "COLD"],
  ["Hello", "world"],
  ["빛", "어둠"],
  ["LIFE", "שלום"],
  ["...", "SHADE", "GLASS"],
  ["-", "WORD"],
  ["مرحبا", "SHADE", "GLASS"],
  ["你好", "世界", "光"],
];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto("http://localhost:4173/labs/caustic-lens#shadow");
const reading = (name) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
const ready = (words) =>
  page.waitForFunction(
    (named) =>
      document
        .querySelector(".stage [aria-live]")
        ?.textContent.startsWith(`The solid for ${named} is ready.`) &&
      /^Its triangles.*The plain way/s.test(document.querySelector(".check").textContent.trim()),
    words.map((word) => `“${word}”`).join(", "),
    { timeout: 120_000 },
  );
await ready(SETS[0]);

for (const words of SETS) {
  await page.getByLabel("Word", { exact: true }).fill(words[0]);
  await page.getByLabel("Second word").fill(words[1]);
  await page.getByLabel("Third word").fill(words[2] ?? "");
  await ready(words);
  const note = (await page.locator(".check").innerText()).replace(/\s+/g, " ");
  const [, first, second] = note.match(/Dark: (.*?) Dark beside them: (.*?) of as much ink/);
  const shares = (text) => [...text.matchAll(/([\d.]+)%/g)].map(([, share]) => share).join(", ");
  const [, block, , loose = "0", fallen] = note.match(
    /leaves ([\d,]+) cells( and (\d+) loose pieces in the air\. Once those have fallen,|:) (.*?) are dark/,
  );
  const posts = (await page.getByText(/Two posts stand beside/).count())
    ? (await page.getByText(/Two posts stand beside/).innerText()).match(/beside (.*?), which/)[1]
    : "none";
  const never = note.match(/up to ([\d.]+)% of a word/)?.[1] ?? "0";
  const [largest, cells, bone, floor, bridges, took] = await Promise.all(
    ["Largest solid", "This one", "Its bone", "Never under", "Bridges", "Found in"].map(reading),
  );
  console.log(
    `${words.join(" · ")}: ${shares(first)}% dark, ${shares(second)}% beside; forbidden ${never}%; largest ${largest}, this one ${cells}, bone ${bone}, never under ${floor}; ${bridges} bridges, posts: ${posts}; ${took}; the plain way ${block} cells, ${loose} loose, without them ${shares(fallen)}% dark`,
  );
}
await browser.close();
