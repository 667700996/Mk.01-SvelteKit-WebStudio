/**
 * Has the running lab make a machine for each of a list of words, turns it once, and reads how well it
 * has written the word. Then it cuts the cams with a poor saw, and reads that again. At last it makes
 * the same machines in plainer ways: see machine-rivals.mjs for what they are.
 *
 *   npm run build && npm run preview       # in one terminal
 *   node docs/tools/machine-proof.mjs      # in another
 *
 * With `lab` or `rivals` after it, it does only the one or the other. LAB=http://… asks another server.
 */
import { chromium } from "@playwright/test";
import { bundle } from "./bundle.mjs";
import { compare } from "./machine-rivals.mjs";

const LAB = `${process.env.LAB ?? "http://localhost:4173"}/labs/bone-script`;
const WORDS = [
  "Hello",
  "WRITE",
  "LIGHT",
  "Mk.01",
  "Quartz",
  "IMPOSSIB",
  "Ünïcödé",
  "Привет",
  "Ωμέγα",
  "שלום",
  "مرحبا",
  "नमस्ते",
  "안녕",
  "한글날",
  "こんにちは",
  "愛",
  "鬱",
  "I♥한글",
  "鬱鬱鬱鬱",
];
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const median = (values) => values.toSorted((a, b) => a - b)[values.length >> 1];

/** What the page says of itself. */
async function told() {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(`${LAB}#word=${encodeURIComponent(WORDS[0])}&machine`);
  const reading = (name) =>
    page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd").innerText();
  const said = (start) =>
    page.waitForFunction(
      (start) => {
        const text = document.querySelector(".stage [aria-live]")?.textContent ?? "";
        return start.some((one) => text.startsWith(one)) && text;
      },
      start,
      { timeout: 120_000 },
    );
  const note = (text) => page.locator(".note").getByText(text).waitFor({ timeout: 60_000 });
  const rows = {};
  for (const word of WORDS) {
    await page.getByLabel("Word", { exact: true }).fill(word);
    const heard = await said([
      `The machine for “${word}” is ready`,
      `No machine was made. “${word}”`,
    ]);
    const text = await heard.jsonValue();
    if (text.startsWith("No")) {
      rows[word] = { "Left bare": text.match(/go round [\d.]+ times/)[0] };
      continue;
    }
    const facts = ["Left bare", "Put beside", "Off the middle", "Off its plan", "Cams", "Strokes"];
    const row = {};
    for (const name of [...facts, "Ink", "Written twice", "Made in"])
      row[name] = await reading(name);
    const saw = page.getByRole("slider", { name: "The saw is off by" });
    await saw.fill("0.1");
    await note(/The arms make every fault/);
    row["bare, poor saw"] = await reading("Left bare");
    row["off its plan, poor saw"] = await reading("Off its plan");
    await saw.fill("0");
    await note(/The smallest cams that write it/);
    rows[word] = row;
  }
  await page.close();
  console.table(rows);
}

/** Every word as the lab draws it, by its own hand in the page. */
async function drawings() {
  const page = await browser.newPage();
  await page.goto(`${LAB}#machine`);
  await page.locator(".stage canvas").waitFor();
  await page.addScriptTag({ content: await bundle(["word", "writer/drawing"], "engine") });
  const all = await page.evaluate(async (words) => {
    /* global engine */
    const canvas = document.querySelector(".stage canvas");
    const out = [];
    for (const word of words) {
      await engine.typeReady(canvas, word, 300);
      const drawing = engine.drawn(word, getComputedStyle(canvas).fontFamily);
      out.push({ ...drawing, ink: Array.from(drawing.ink) });
    }
    return out;
  }, WORDS);
  await page.close();
  return all.map((one) => ({ ...one, ink: Uint8Array.from(one.ink) }));
}

/** The same words by plainer ways. Each says what stays bare, what is put beside, and how far it is off. */
async function plainer() {
  const rows = {};
  const all = [];
  for (const [k, drawing] of (await drawings()).entries()) {
    const { refused, row, times } = compare(drawing);
    rows[WORDS[k]] = row ?? { lab: `${refused.toFixed(1)} turns` };
    if (times) all.push(times);
  }
  console.table(rows);
  for (const way of Object.keys(all[0])) {
    const each = all.map((times) => times[way]);
    const [least, most] = [Math.min(...each).toFixed(2), Math.max(...each).toFixed(2)];
    console.log(`${way}: ${least} to ${most} times as wide, median ${median(each).toFixed(2)}`);
  }
}

const only = process.argv[2];
if (only !== "rivals") await told();
if (only !== "lab") await plainer();
await browser.close();
