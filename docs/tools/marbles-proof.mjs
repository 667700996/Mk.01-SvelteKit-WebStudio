/**
 * Has the running lab find a gas for each of a list of words, and reads how many marbles are not
 * back in their places once it has run forwards. Then it moves one marble of each gas by one unit.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/marbles-proof.mjs      # in another
 */
import { chromium } from "@playwright/test";

const WORDS = ["ORDER", "I", "Time", "Mk.01", "2026", "QUARTZXY", "구슬", "שלום"];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(`http://localhost:4173/labs/glyph-suite#word=${WORDS[0]}&marbles`);
const says = (text) =>
  page.waitForFunction(
    (text) => document.querySelector(".stage [aria-live]")?.textContent.includes(text),
    text,
    { timeout: 120_000 },
  );
const at = async (time) => {
  await page.getByRole("slider", { name: "Step" }).fill(String(time));
  await page.waitForTimeout(2500);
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
