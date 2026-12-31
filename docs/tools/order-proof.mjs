/**
 * Asks the running lab for every order, within several bounds, with each rule
 * in place and with each one gone, and prints what it found and what it cost:
 *
 *   npm run build && npm run preview     # in one terminal
 *   node docs/tools/order-proof.mjs      # in another
 */
import { chromium } from "@playwright/test";

const LAB = "http://localhost:4173/labs/sense-grid#orders";
// Replicas, writes, times a clock can say, arrivals per message.
const BOUNDS = [
  [2, 2, 2, 2],
  [2, 3, 3, 1],
  [2, 4, 1, 1],
  [3, 2, 3, 1],
  [3, 3, 1, 1],
  [2, 3, 3, 2],
  [3, 4, 3, 2],
];
const RULES = ["Clocks learn from messages", "Names settle a tie", "Deleting leaves a mark"];
const SLIDERS = ["Replicas", "Writes", "Times a clock can say", "Arrivals per message"];

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.addInitScript(() => {
  const seen = { long: 0, gaps: [] };
  Object.assign(window, { seen });
  new PerformanceObserver((list) => {
    for (const { duration } of list.getEntries()) seen.long = Math.max(seen.long, duration);
  }).observe({ type: "longtask" });
  let last = 0;
  const frame = (now) => {
    seen.gaps.push(now - last);
    last = now;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
});
const finding = page.locator(".finding");
const settled = () => finding.filter({ hasNotText: "Trying every order" }).waitFor();
const reading = (name) =>
  page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText();
await page.goto(LAB);
await settled();

const rows = [];
for (const bounds of BOUNDS) {
  for (const [i, label] of SLIDERS.entries())
    await page.getByRole("slider", { name: label, exact: true }).fill(String(bounds[i]));
  await page.waitForTimeout(100);
  await page.evaluate(() => Object.assign(window.seen, { long: 0, gaps: [] }));
  await settled();
  await page.waitForTimeout(1_500);
  const { long, gaps } = await page.evaluate(() => window.seen);
  gaps.sort((a, b) => a - b);
  rows.push({
    bounds: bounds.join(" "),
    states: await reading("States"),
    tried: await reading("Moves tried"),
    moves: await reading(/Longest|Reached/),
    time: await reading("Search time"),
    live: await reading("Played live"),
    frame: gaps[gaps.length >> 1]?.toFixed(1),
    "long task": Math.round(long),
    finding: await finding.innerText(),
  });
}
console.table(rows);

for (const bounds of [
  [2, 3, 3, 1],
  [3, 3, 3, 2],
])
  for (const rule of RULES) {
    for (const [i, label] of SLIDERS.entries())
      await page.getByRole("slider", { name: label, exact: true }).fill(String(bounds[i]));
    await page.getByRole("switch", { name: rule }).uncheck();
    await finding.filter({ hasText: "go wrong after" }).waitFor();
    console.log(`\nWithout "${rule}", ${bounds.join(" ")}: ${await finding.innerText()}`);
    for (const row of await page.locator(".schedule li").allInnerTexts())
      console.log("  " + row.replace(/\s+/g, " ").trim());
    console.log("  " + (await page.locator(".why").last().innerText()));
    await page.getByRole("switch", { name: rule }).check();
    await finding.filter({ hasNotText: "go wrong after" }).waitFor();
    await settled();
  }
await browser.close();
