/**
 * Asks the running lab for the past of a list of words in the Game of Life: how many generations
 * back it gets, how many dead ends that takes, how long, and how many cells are wrong once the
 * oldest pattern has run forwards. Then it has the lab grow and prove a garden of Eden.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/life-proof.mjs         # in another
 */
import { chromium } from "@playwright/test";

const WORDS = [
  "LIGHT",
  "ALIVE",
  "HELLO",
  "MK.01",
  "2026",
  "QUARTZ",
  "BONES",
  "WHAT?",
  "빛",
  "שלום",
];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(`http://localhost:4173/labs/flicker-field#word=${WORDS[0]}&life`);
const reading = (name) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
const says = (text) =>
  page.waitForFunction(
    (text) => document.querySelector(".stage [aria-live]")?.textContent.includes(text),
    text,
    { timeout: 180_000 },
  );

for (const word of WORDS) {
  await page.getByLabel("Word", { exact: true }).fill(word);
  await says(`becomes “${word}”`);
  const [far, alive, oldest, wrong, conflicts, took] = await Promise.all(
    [
      "Generations back",
      "Alive in the word",
      "Alive in the oldest",
      "Cells wrong",
      "Dead ends",
      "Found in",
    ].map(reading),
  );
  console.log(
    `${word}: ${far} generations back; ${alive} cells came from ${oldest}, ${wrong} wrong; ${conflicts} dead ends, ${took}`,
  );
}

await page.getByRole("button", { name: "Grow a garden of Eden" }).click();
await says("Proven");
const [size, alive, steps, checked, took] = await Promise.all(
  ["Size", "Alive", "Steps of the proof", "Checked", "Found in"].map(reading),
);
console.log(
  `Eden: ${size}, ${alive} alive; a proof of ${steps} steps, ${checked} checked; ${took}`,
);
await browser.close();
