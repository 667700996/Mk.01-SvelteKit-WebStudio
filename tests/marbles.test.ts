import { expect, test, type Page } from "@playwright/test";
import { moved } from "./still";

// Glyph Suite lets a gas of marbles come together as a word.
test.describe.configure({ timeout: 90_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const open = async (page: Page, word: string) => {
  await page.goto(`/labs/glyph-suite#word=${word}&marbles`);
  await expect(said(page)).toHaveText(
    new RegExp(`^A gas of [\\d,]+ marbles becomes “${word}” in 4,000 steps`),
    { timeout: 45_000 },
  );
};
const reading = async (page: Page, name: string) => {
  const row = page.locator(".telemetry dl > div").filter({ hasText: name });
  return Number.parseFloat((await row.locator("dd").innerText()).replaceAll(",", ""));
};
const step = (page: Page) => page.getByRole("slider", { name: "Step" });
/** Moves the slider, and waits until the marbles are there too. */
const goTo = async (page: Page, time: number) => {
  await step(page).fill(String(time));
  const text = Math.abs(time).toLocaleString("en");
  await expect(page.locator(".hud")).toContainText(new RegExp(`step [−+]?${text}\\b`, "i"), {
    timeout: 30_000,
  });
};

test("a gas becomes the word, and every marble finds its place", async ({ page }) => {
  await open(page, "Hi");
  expect(await reading(page, "Not in place")).toBe(0);
  expect(await reading(page, "Marbles")).toBeGreaterThan(300);
  // It runs by itself, until a hand takes the slider.
  await expect(page.getByRole("button", { name: "Stop time" })).toBeVisible();
  await goTo(page, -3000);
  await expect(page.getByRole("button", { name: "Let time run" })).toBeVisible();
  const gas = await reading(page, "Spread over");
  await goTo(page, 0);
  await expect(page.locator(".hud")).toContainText(/the word/i);
  expect(await reading(page, "Spread over")).toBeLessThan(gas / 2);
  await goTo(page, 2000);
  expect(await reading(page, "Spread over")).toBeGreaterThan(gas / 2);
});

test("the word stands first, flies apart, and comes back by itself", async ({ page }) => {
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => {
      const text = document.querySelector(".hud")?.textContent?.trim().replace(/\s+/g, " ") ?? "";
      if (text !== seen.at(-1)) seen.push(text);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await open(page, "Hi");
  await expect(page.locator(".hud")).toContainText(/Step 0 \/ the word/i, { timeout: 45_000 });
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  const line = page.locator(".stage .strip path.still");
  // No moment of the way is missing from the curve, though time ran too fast to show them all.
  expect((await line.getAttribute("d"))!.match(/M/g)).toHaveLength(1);
  const back = seen.flatMap((text) => text.match(/Time runs back \/ (?:−([\d,]+)|0)/)?.[0] ?? []);
  // It is shown on the way, not only at its end: the word, many moments, and the gas.
  expect(back[0]).toBe("Time runs back / 0");
  expect(new Set(back).size).toBeGreaterThan(10);
});

test("the strip under the box is as wide as the box, and reads and sets the time", async ({
  page,
}) => {
  await open(page, "Hi");
  await goTo(page, -4000);
  const strip = page.locator(".stage .strip");
  await expect(strip).toContainText(/Spread over (8|9)\d%/);
  await expect(strip).toContainText("the word");
  // The whole story is there before it has been shown: both lines run from end to end.
  const ends = (of: string) =>
    strip
      .locator(`path.${of}`)
      .evaluate((path: SVGPathElement) => [path.getBBox().x, path.getBBox().width]);
  expect(await ends("still")).toEqual([0, 200]);
  // All at once: the page may still be on its way to the slider.
  const room = await strip.evaluate((strip) => {
    const [own, stage] = [strip, strip.closest(".stage")!].map((e) => e.getBoundingClientRect());
    return [own.left - stage.left, stage.right - own.right, stage.bottom - own.bottom];
  });
  for (const left of room) expect(left).toBeGreaterThan(8);
  const { width, height } = (await strip.boundingBox())!;
  await strip.click({ position: { x: width / 2, y: height / 2 } });
  await expect(page.locator(".hud")).toContainText(/the word/i, { timeout: 30_000 });
  await expect(step(page)).toHaveValue("0");

  await page.getByRole("button", { name: "Nudge one" }).click();
  await expect(said(page)).toHaveText(/miss “Hi”/, { timeout: 30_000 });
  // Time stands still, so nothing but the look ahead can draw the rest of the line.
  await page.getByRole("button", { name: "Stop time" }).click();
  await expect.poll(() => ends("shown"), { timeout: 30_000 }).toEqual([0, 200]);
  await expect(strip).toContainText("nudged");
});

test("a hand on the slider stops time, even where it puts it where it is", async ({ page }) => {
  await open(page, "Hi");
  await expect(page.getByRole("button", { name: "Stop time" })).toBeVisible();
  // On a small screen the box is out of sight by now, and no frame could tell of the hand.
  const at = await step(page).evaluate((slider: HTMLInputElement) => {
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    return Number(slider.value);
  });
  await expect(page.getByRole("button", { name: "Let time run" })).toBeVisible();
  const text = Math.abs(at).toLocaleString("en");
  await expect(page.locator(".hud")).toContainText(new RegExp(`step [−+]?${text}\\b`, "i"));
  await expect(step(page)).toHaveValue(String(at));
});

test("one nudge, and the word never comes; undone, it does", async ({ page }) => {
  await open(page, "ORDER");
  const marbles = await reading(page, "Marbles");
  await page.getByRole("button", { name: "Nudge one" }).click();
  await expect(said(page)).toHaveText(
    /^One marble was moved by one unit, and 1,[12]\d\d of 1,2\d\d miss “ORDER”\.$/,
    { timeout: 30_000 },
  );
  // What the page foresees is what comes.
  const foreseen = await reading(page, "Will miss it");
  expect(foreseen).toBeGreaterThan(0.9 * marbles);
  await goTo(page, 0);
  await expect(page.locator(".hud")).toContainText(/1,[12]\d\d astray/i);
  expect(await reading(page, "Led astray")).toBe(foreseen);
  const spoilt = await reading(page, "Spread over");
  await expect(
    page.getByText(/The largest difference doubles about every [2-9]\d steps/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Put it back" }).click();
  await expect(page.locator(".hud")).toContainText(/the word/i);
  expect(await reading(page, "Led astray")).toBe(0);
  expect(await reading(page, "Spread over")).toBeLessThan(spoilt / 2);
});

test("a click nudges the marble under it", async ({ page }) => {
  await open(page, "I");
  await goTo(page, 0);
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  // The middle of the box is the middle of the letter.
  await page.locator(".stage canvas").click();
  // Too late to do harm: the word stands already.
  await expect(said(page)).toHaveText("One marble was moved by one unit.");
  await expect(page.locator(".hud")).toContainText(/the word/i);
  await page.locator(".stage canvas").click();
  await expect(said(page)).toHaveText("2 marbles were moved by one unit each.");
  await expect(page.getByRole("button", { name: "Put it back" })).toBeVisible();
});

test("a new word is a new gas, and a blank one is none", async ({ page }) => {
  await open(page, "I");
  const marbles = await reading(page, "Marbles");
  await page.getByLabel("Word", { exact: true }).fill("IIII");
  await expect(said(page)).toHaveText(/marbles becomes “IIII”/, { timeout: 45_000 });
  expect(await reading(page, "Marbles")).toBeGreaterThan(marbles);
  await page.getByLabel("Word", { exact: true }).fill("  ");
  await expect(said(page)).toHaveText("Type a word for the marbles.");
  await page.getByRole("button", { name: "Let time run" }).click({ force: true });
  await expect(page.getByRole("button", { name: "Let time run" })).toBeVisible();
});

test("swarm, marbles and drum are three addresses of one lab", async ({ page }) => {
  await page.goto("/labs/glyph-suite#word=Hi&marbles");
  await expect(page.getByRole("radio", { name: "Marbles" })).toBeChecked();
  await page.getByRole("radio", { name: "Drum" }).check();
  await expect(page).toHaveURL(/glyph-suite#word=Hi&drum$/);
  await page.getByRole("radio", { name: "Swarm" }).check();
  await expect(page).toHaveURL(/glyph-suite#word=Hi$/);
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("Hi");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the word stands, and nothing moves until the slider does", async ({ page }) => {
    await open(page, "Hi");
    await expect(page.locator(".hud")).toContainText(/the word/i, { timeout: 30_000 });
    // The line under the box comes in one piece, when all of it is known.
    await expect(page.locator(".stage .strip path.still")).toHaveAttribute("d", /L200[ ,.]/);
    expect(await moved(page, () => page.waitForTimeout(600))).toBeLessThan(20);
    expect(await moved(page, () => goTo(page, -2000))).toBeGreaterThan(500);
  });
});
