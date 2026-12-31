import { expect, test, type Page } from "@playwright/test";
import { moved } from "./still";

// Flicker Field looks for what a word came from in the Game of Life, and grows a garden of Eden.
test.describe.configure({ timeout: 150_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const reading = async (page: Page, name: string) => {
  const row = page.locator(".telemetry dl > div").filter({ hasText: name });
  return Number.parseFloat((await row.locator("dd").innerText()).replaceAll(",", ""));
};
const found = (word: string) =>
  new RegExp(`^\\d generations? back.* the oldest becomes “${word}” with 0 cells wrong\\.$`);
const open = async (page: Page, word: string) => {
  await page.goto(`/labs/flicker-field#word=${word}&life`);
  await expect(said(page)).toHaveText(found(word), { timeout: 90_000 });
};
/** Moves the slider as a hand does, and lets the picture follow. */
const turnTo = async (page: Page, generation: number) => {
  await page.getByLabel("Generation").fill(String(generation));
  await expect(page.locator(".hud")).toContainText(
    new RegExp(`Generation [−+]?${Math.abs(generation)}\\b`, "i"),
  );
};
test("finds patterns that become the word, generations back, with no cell wrong", async ({
  page,
}) => {
  await open(page, "ALIVE");
  const far = await reading(page, "Generations back");
  expect(far).toBeGreaterThanOrEqual(2);
  expect(await reading(page, "Cells wrong")).toBe(0);
  expect(await reading(page, "Alive in the oldest")).toBeGreaterThan(
    await reading(page, "Alive in the word"),
  );
  expect(await reading(page, "Dead ends")).toBeGreaterThan(100);
  // From there on it runs by itself, until somebody takes the slider.
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await turnTo(page, 0);
  await expect(page.locator(".hud")).toContainText(/the word/i);
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
});

test("a new word is a new search, and a blank one is none", async ({ page }) => {
  await open(page, "I");
  await page.getByLabel("Word", { exact: true }).fill("Z");
  await expect(said(page)).toHaveText(found("Z"), { timeout: 90_000 });
  await page.getByLabel("Word", { exact: true }).fill("  ");
  await expect(said(page)).toHaveText("Type a word to look for its past.");
  await expect(page.getByRole("button", { name: "One further back" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("one further back is one more generation, or it says that none was found", async ({
  page,
}) => {
  await open(page, "I");
  const far = await reading(page, "Generations back");
  await page.getByRole("button", { name: "One further back" }).click();
  await expect(said(page)).toHaveText(/^Looking/);
  await expect(said(page)).toHaveText(found("I"), { timeout: 90_000 });
  if ((await reading(page, "Generations back")) === far)
    await expect(said(page)).toContainText(`${far + 1} were asked for`);
  else expect(await reading(page, "Generations back")).toBe(far + 1);
  expect(await reading(page, "Cells wrong")).toBe(0);
});

test("grows a pattern that nothing can become, and proves it", async ({ page }) => {
  await page.goto("/labs/flicker-field#life");
  await page.getByRole("button", { name: "Eden", exact: true }).click();
  await expect(said(page)).toHaveText("Growing a pattern that nothing can become.");
  await expect(said(page)).toHaveText("Proven: nothing can become this pattern.", {
    timeout: 120_000,
  });
  expect(await reading(page, "Pasts left")).toBe(0);
  const steps = await reading(page, "Steps of the proof");
  expect(steps).toBeGreaterThan(1000);
  expect(await reading(page, "Checked")).toBe(steps);
  // Typing a word leaves the garden.
  await page.getByLabel("Word", { exact: true }).fill("I");
  await expect(said(page)).toHaveText(found("I"), { timeout: 90_000 });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the word stands still in front of its past, and the slider still moves it", async ({
    page,
  }) => {
    await open(page, "IT");
    await expect(page.locator(".hud")).toContainText(/Generation 0/i);
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    expect(await moved(page, () => page.waitForTimeout(700))).toBeLessThan(20);
    expect(await moved(page, () => turnTo(page, 20))).toBeGreaterThan(2000);
  });
});
