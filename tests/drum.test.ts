import { expect, test, type Page } from "@playwright/test";
import { entry, savedBy, watch } from "./page";
import { moved, shoot } from "./still";

// Glyph Suite's Drum mode: every letter is a skin, and the page works out what its shape can sound.
test.describe.configure({ timeout: 120_000 });

const SOLVED = { timeout: 60_000 };
const said = (page: Page, text: string | RegExp) => page.getByText(text).first();

async function open(page: Page) {
  const problems = watch(page);
  // Counts what the page sends to the speakers, and when it starts to.
  await page.addInitScript(() => {
    const heard = { contexts: 0, sounds: 0 };
    Object.assign(window, { heard });
    window.AudioContext = class extends AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        heard.contexts += 1;
      }
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...when) {
      heard.sounds += 1;
      return start.apply(this, when);
    };
  });
  await page.goto("/labs/glyph-suite");
  // A press before the lab is alive is lost, so it is pressed until the drums bring their own
  // canvas.
  await expect(async () => {
    await page.getByRole("radio", { name: "Swarm" }).check();
    await page.getByRole("radio", { name: "Drum" }).check();
    await expect(page.getByRole("group", { name: "Strike" })).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 30_000 });
  await page.locator("canvas").scrollIntoViewIfNeeded();
  return problems;
}
const heard = (page: Page) =>
  page.evaluate(() => (window as unknown as { heard: { contexts: number; sounds: number } }).heard);
/** A new audio context takes a moment to start, and the blow waits for it. */
const sounds = (page: Page) => expect.poll(async () => (await heard(page)).sounds);

test("works out every pitch of a word, and sounds only when struck", async ({ page }) => {
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  await expect(entry(page, "Missed")).toHaveText(/^0 of 1[6-9]\d$/);
  await expect(entry(page, "Thread")).toHaveText("worker");
  expect(await heard(page)).toEqual({ contexts: 0, sounds: 0 });

  await page.getByRole("button", { name: "Strike R" }).click();
  await expect(said(page, /^R rings, lowest at \d+(\.\d)? Hz\.$/)).toBeAttached();
  await sounds(page).toBe(1);

  await page.getByRole("switch", { name: "Sound" }).uncheck();
  await page.getByRole("button", { name: "Strike D" }).click();
  await expect(said(page, /^D rings/)).toBeAttached();
  expect(await heard(page)).toEqual({ contexts: 1, sounds: 1 });
  expect(problems).toEqual([]);
});

test("bends every letter until its shape has the chord", async ({ page }) => {
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  const word = page.getByLabel("Word", { exact: true });
  await word.fill("Lo");
  await expect(said(page, "“Lo” is ready to strike.")).toBeAttached(SOLVED);
  await page.getByRole("radio", { name: "Song" }).check();
  await expect(said(page, "Bending the letters of “Lo” into tune.")).toBeAttached(SOLVED);
  await expect(said(page, "“Lo” is in tune, ready to strike.")).toBeAttached(SOLVED);
  const cents = async (name: string) => parseFloat(await entry(page, name).innerText());
  expect(await cents("Out of tune")).toBeLessThan(5);
  await expect(entry(page, "Missed")).toHaveText("0 of 80");

  // A major chord on the lowest pitch, then a minor one on the sixth above it, a mallet to a note.
  const chord = async (letter: string) => {
    await page.getByRole("button", { name: "Strike " + letter }).click();
    const line = said(page, new RegExp(`^${letter} rings a chord: `));
    await expect(line).toBeAttached();
    return Array.from((await line.innerText()).matchAll(/[\d.]+(?= Hz)/g), Number);
  };
  const [major, minor] = [await chord("L"), await chord("o")];
  [82, 102.5, 123].forEach((hz, i) => expect(Math.abs(major[i] / hz - 1)).toBeLessThan(0.006));
  [136.7, 164, 205].forEach((hz, i) => expect(Math.abs(minor[i] / hz - 1)).toBeLessThan(0.006));
  await sounds(page).toBe(2);

  // The bent word can be cut out: one path, with the hole of the o.
  const svg = await savedBy(page, "Save outline as SVG", "mk01-drum.svg");
  expect(svg).toMatch(/^<svg [^>]+><path fill-rule="evenodd" d="[MLZ\d. -]+"\/><\/svg>\n$/);
  expect(svg.split("M")).toHaveLength(4);

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("radio", { name: "As drawn" })).toBeChecked();
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  expect(problems).toEqual([]);
});

test("a new word may come while the last is still bending", async ({ page }) => {
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  await page.getByRole("radio", { name: "Major" }).check();
  await expect(said(page, "Bending the letters of “DRUM” into tune.")).toBeAttached(SOLVED);
  await page.getByLabel("Word", { exact: true }).fill("I");
  await expect(said(page, "“I” is in tune, ready to strike.")).toBeAttached(SOLVED);
  await page.getByRole("button", { name: "Twins" }).click();
  await expect(said(page, "Two drums, ready to strike.")).toBeAttached(SOLVED);
  await expect(page.getByRole("radio", { name: "Major" })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test("a letter rings where it is hit", async ({ page }) => {
  const problems = await open(page);
  await page.getByLabel("Word", { exact: true }).fill("II");
  await expect(said(page, "“II” is ready to strike.")).toBeAttached(SOLVED);
  const stage = page.locator("canvas");
  const { width, height } = (await stage.boundingBox())!;
  const touch = test.info().project.name === "mobile";
  const hit = (x: number, y: number) => {
    const position = { x: x * width, y: y * height };
    return touch ? stage.tap({ position }) : stage.click({ position });
  };
  // Off the letters nothing happens. Then along the middle line, until one is hit.
  await hit(0.02, 0.02);
  expect(await heard(page)).toEqual({ contexts: 0, sounds: 0 });
  const rung = said(page, /^I rings, lowest at/);
  for (let x = 0.5; x < 0.9 && !(await rung.count()); x += 0.02) await hit(x, 0.46);
  await expect(rung).toBeAttached();
  await sounds(page).toBe(1);
  expect(problems).toEqual([]);
});

test("two shapes have one spectrum", async ({ page }) => {
  const problems = await open(page);
  await page.getByRole("button", { name: "Twins" }).click();
  await expect(said(page, "Two drums, ready to strike.")).toBeAttached(SOLVED);
  await expect(entry(page, "Twins apart")).toHaveText(/^0\.0\d%$/);
  await expect(entry(page, "Missed")).toHaveText("0 of 80");
  await page.getByRole("button", { name: "Roll" }).click();
  await expect(said(page, /^B rings, lowest at 82\.0 Hz\.$/)).toBeAttached();
  await sounds(page).toBe(2);

  // The keys can be used with the stage off the screen, where it draws no frames.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("canvas")).not.toBeInViewport();
  await page.getByRole("button", { name: "Roll" }).dispatchEvent("click");
  await sounds(page).toBe(4);
  expect(problems).toEqual([]);
});

test("any text is fair game, and none", async ({ page }) => {
  const problems = await open(page);
  const word = page.getByLabel("Word", { exact: true });
  for (const text of ["i", "북소리", "a&@é", "WWWWWWWW"]) {
    await word.fill(text);
    await expect(said(page, `“${text}” is ready to strike.`)).toBeAttached(SOLVED);
    await expect(entry(page, "Missed")).toHaveText(/^0 of /);
  }
  await word.fill("  ");
  await expect(said(page, "Type a word to string.")).toBeAttached();
  await expect(page.getByRole("button", { name: "Roll" })).toBeDisabled();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  expect(problems).toEqual([]);
});

test("letters that are written as one have one key", async ({ page }) => {
  const problems = await open(page);
  const word = page.getByLabel("Word", { exact: true });
  const keys = () => page.locator(".keys .key:not(.all)").allInnerTexts();
  const text = "مرحبا";
  await word.fill(text);
  await expect(said(page, `“${text}” is ready to strike.`)).toBeAttached(SOLVED);
  // Two strokes, and a dot that belongs to the second.
  expect(await keys()).toEqual(["مر", "حبا"]);
  for (const name of await keys()) {
    await page.getByRole("button", { name: `Strike ${name}` }).click();
    await expect(said(page, new RegExp(`^${name} rings, lowest at`))).toBeAttached();
  }
  await word.fill("북i");
  await expect(said(page, "“북i” is ready to strike.")).toBeAttached(SOLVED);
  expect(await keys()).toEqual(["북", "i"]);
  expect(problems).toEqual([]);
});

test("stands still for visitors who ask for less motion, and still sounds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  const picture = () => shoot(page);
  const before = await picture();
  await page.getByRole("button", { name: "Strike U" }).click();
  await expect.poll(picture).not.toBe(before);
  // The pulse of a ring would show as many pixels as a letter has.
  expect(await moved(page, () => page.waitForTimeout(500))).toBeLessThan(20);
  await sounds(page).toBe(1);
  expect(problems).toEqual([]);
});

test("solves on the page where there are no workers", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "Worker", { value: undefined });
  });
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  await expect(entry(page, "Thread")).toHaveText("main");
  await expect(entry(page, "Missed")).toHaveText(/^0 of 1[6-9]\d$/);
  expect(problems).toEqual([]);
});

test("strings the word again after the GPU was lost", async ({ page }) => {
  const problems = await open(page);
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  const lose = await page
    .locator("canvas")
    .evaluateHandle(
      (canvas: HTMLCanvasElement) =>
        canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")!,
    );
  await lose.evaluate((extension) => extension.loseContext());
  await expect(page.getByRole("status").filter({ hasText: "Paused" })).toBeVisible();
  await lose.evaluate((extension) => extension.restoreContext());
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
  expect(problems).toEqual([]);
});

test("a link opens the drums", async ({ page }) => {
  await page.goto("/labs/glyph-suite#drum");
  await expect(page.getByRole("radio", { name: "Drum" })).toBeChecked();
  await expect(said(page, "“DRUM” is ready to strike.")).toBeAttached(SOLVED);
});
