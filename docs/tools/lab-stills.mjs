/**
 * Photographs every lab for the lists of labs, and the names of the three projects as three of the labs
 * make them: what stands on the stage once the work is done, in both themes, under reduced motion. Run
 * it again when a lab looks different.
 *
 *   npm run build && npm run preview                 # in one terminal
 *   node docs/tools/lab-stills.mjs [name ...]        # in another: writes src/lib/assets/stills/
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const FOLDER = "src/lib/assets/stills";
/** A still is no heavier than this. Where it is, it is packed more tightly. */
const MOST = 60 * 1024;

/** What a lab says when it is done. Labs that say nothing get a moment. */
const live = (text) => (page) =>
  page.locator(".stage [aria-live]").filter({ hasText: text }).waitFor({ timeout: 120_000 });
const moment = (ms) => (page) => page.waitForTimeout(ms);
const both = (first, then) => async (page) => {
  await first(page);
  await then(page);
};

/** The address of each still, when it is ready, and what part of the height it shows: 0 is the top.
 * Some are taken from nearer. */
const STILLS = {
  "caustic-lens": ["/labs/caustic-lens", moment(6000), 0.7],
  "hang-true": ["/labs/hang-true", moment(12_000), 0.5],
  "one-cut": ["/labs/one-cut", moment(12_000), 0.5],
  "nine-points": ["/labs/nine-points", live(/can be built/), 0.5, 1.4],
  "bone-script": ["/labs/bone-script", moment(12_000), 0.5],
  "sonic-orbit": ["/labs/sonic-orbit#word=LIGHT&sung", live(/is ready/), 0.5],
  "holo-cascade": ["/labs/holo-cascade", both(live(/flows into/), moment(3000)), 0.5],
  "glyph-suite": ["/labs/glyph-suite#word=GLYPH", moment(9000), 0.5],
  "sense-grid": ["/labs/sense-grid", both(live(/./), moment(10_000)), 0.5],
  "quantum-docs": ["/labs/quantum-docs", moment(4000), 0],
  "flicker-field": ["/labs/flicker-field", moment(30_000), 0.5],
  "mk-01": ["/labs/glyph-suite#word=Mk.01", moment(9000), 0.5],
  "mk-02": ["/labs/one-cut#word=Mk.02", moment(20_000), 0.5],
  "mk-03": ["/labs/sonic-orbit#word=Mk.03&sung", live(/is ready/), 0.5],
};
/** How many pixels: the projects stand larger than the labs. */
const sizeOf = (name) => (name.startsWith("mk-") ? [1280, 800] : [720, 450]);

mkdirSync(FOLDER, { recursive: true });
const only = process.argv.slice(2);
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
for (const [name, [address, ready, part, near = 1]] of Object.entries(STILLS)) {
  if (only.length && !only.includes(name)) continue;
  const [WIDE, HIGH] = sizeOf(name);
  for (const colorScheme of ["light", "dark"]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 2,
      colorScheme,
      reducedMotion: "reduce",
    });
    await page.goto(`http://localhost:4173${address}`);
    await ready(page);
    const stage = page
      .locator(".stage canvas:visible, .document:visible, [role=grid]:visible")
      .first();
    await stage.evaluate((element) => element.scrollIntoView({ block: "center" }));
    // Only what the engine drew: no buttons, no notes over it.
    await page.addStyleTag({
      content: `
        .stage > :not(canvas), .document .head * { visibility: hidden !important }
        .header, .transport { display: none !important }
        .stage, .stage canvas { border-radius: 0 !important }`,
    });
    const { x, y, width, height } = await stage.boundingBox();
    const high = Math.min(height, (width * HIGH) / WIDE) / near;
    const wide = (high * WIDE) / HIGH;
    const png = await page.screenshot({
      clip: { x: x + (width - wide) / 2, y: y + part * (height - high), width: wide, height: high },
    });
    const webp = await page.evaluate(
      async ([png, wide, high, most]) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = Object.assign(document.createElement("canvas"), {
          width: wide,
          height: high,
        });
        const pen = canvas.getContext("2d");
        pen.imageSmoothingQuality = "high";
        pen.drawImage(image, 0, 0, wide, high);
        let data;
        for (const quality of [0.8, 0.65, 0.5, 0.35, 0.2]) {
          data = canvas.toDataURL("image/webp", quality).split(",")[1];
          if (data.length * 0.75 <= most) break;
        }
        return data;
      },
      [png.toString("base64"), WIDE, HIGH, MOST],
    );
    const path = `${FOLDER}/${name}-${colorScheme}.webp`;
    writeFileSync(path, Buffer.from(webp, "base64"));
    console.log(path, `${((webp.length * 0.75) / 1024).toFixed(1)} kB`);
    await page.close();
  }
}
await browser.close();
