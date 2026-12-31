/**
 * Has the running relay pass a list of words on, and prints what the reader, who does not know them,
 * reads after each engine, how like the picture each engine was given is to the one it passes on, and
 * after how many laps a word is lost.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/relay-proof.mjs        # in another
 */
import { chromium } from "@playwright/test";

const WORDS = ["LIGHT", "Hello", "2026", "Quartz", "BONES", "MARBLE", "Mk.01", "I", "WHAT?", "빛"];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
for (const word of WORDS) {
  const page = await browser.newPage();
  await page.goto(`http://localhost:4173/labs/relay#word=${encodeURIComponent(word)}`);
  const verdict = page.locator(".verdict:not(.now)");
  const done = async (text) => {
    await page.waitForFunction(
      (text) => document.querySelector(".verdict:not(.now)")?.textContent.includes(text),
      text,
      { timeout: 180_000 },
    );
    return verdict.innerText();
  };
  await page.waitForFunction(() => document.querySelector(".line .busy"));
  const from = Date.now();
  await done(`“${word}”`);
  const took = ((Date.now() - from) / 1000).toFixed(1);
  const printed = await page.locator(".line figcaption").first().innerText();
  const said = await page
    .locator(".line > li:not(:first-child) figure:last-child figcaption")
    .allInnerTexts();
  console.log(
    `${word}, ${took} s, printed ${printed.trim() || "not read"}: ${said.map((text) => text.replace(" like what it was given", "")).join("; ")}`,
  );
  const all = page.getByRole("button", { name: "Until it cannot be read" });
  if ((await all.getAttribute("aria-disabled")) !== "true") {
    await all.click();
    await page.waitForFunction(
      () => !document.querySelector(".line .busy") && document.querySelector(".laps li:not(.same)"),
      null,
      { timeout: 600_000 },
    );
  }
  const laps = await page.locator(".laps li").allInnerTexts();
  if (laps.length) console.log(`${word}, lap after lap: ${laps.join(", ")}`);
  await page.close();
}
await browser.close();
