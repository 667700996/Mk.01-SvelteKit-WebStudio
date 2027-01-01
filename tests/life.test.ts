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
  await page.getByRole("slider", { name: "Generation" }).fill(String(generation));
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
  await expect(page.getByRole("button", { name: "Further back" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("one further back is one more generation, or it says that none was found", async ({
  page,
}) => {
  await open(page, "I");
  const far = await reading(page, "Generations back");
  await page.getByRole("button", { name: "Further back" }).click();
  await expect(said(page)).toHaveText(/^Looking/);
  await expect(said(page)).toHaveText(found("I"), { timeout: 90_000 });
  if ((await reading(page, "Generations back")) === far)
    await expect(said(page)).toContainText(`${far + 1} were asked for`);
  else expect(await reading(page, "Generations back")).toBe(far + 1);
  expect(await reading(page, "Cells wrong")).toBe(0);
});

test("grows a pattern that nothing can become, and proves it", async ({ page }) => {
  await page.goto("/labs/flicker-field#life");
  await page.getByRole("button", { name: "Grow a garden of Eden" }).click();
  await expect(page).toHaveURL(/life=eden$/);
  await expect(said(page)).toHaveText("Growing a pattern that nothing can become.");
  await expect(said(page)).toHaveText("Proven: nothing can become this pattern.", {
    timeout: 120_000,
  });
  expect(await reading(page, "Open ends")).toBe(0);
  const steps = await reading(page, "Steps of the proof");
  expect(steps).toBeGreaterThan(1000);
  expect(await reading(page, "Checked")).toBe(steps);
  // The button has nothing more to do, and a link to the word leaves the garden.
  await page.getByRole("button", { name: "Grow a garden of Eden" }).click({ force: true });
  await expect(said(page)).toHaveText("Proven: nothing can become this pattern.");
  await page.getByLabel("Word", { exact: true }).fill("I");
  await expect(said(page)).toHaveText(found("I"), { timeout: 90_000 });
  await expect(page).toHaveURL(/#word=I&life$/);
});

test("a link opens the garden, and the page stays smooth while it grows", async ({ page }) => {
  await page.goto("/labs/flicker-field#life=eden");
  await expect(page.locator(".hud")).toContainText(/Open ends \/ [1-9]/i, { timeout: 30_000 });
  // Its future is worked out when somebody asks for it, and not for each of its cells.
  const stalls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let [last, late] = [performance.now(), 0];
        const end = last + 2000;
        const look = (now: number) => {
          if (now - last > 34) late += now - last;
          last = now;
          if (now < end) requestAnimationFrame(look);
          else resolve(late);
        };
        requestAnimationFrame(look);
      }),
  );
  expect(stalls).toBeLessThan(700);
});

test("nothing plays before there is a past, and the view turns by keys", async ({ page }) => {
  await page.goto("/labs/flicker-field#life");
  // The page opens with the cells, and Life takes their place.
  await expect(said(page)).toContainText("LIGHT", { timeout: 20_000 });
  await page.getByLabel("Word", { exact: true }).fill("  ");
  await expect(said(page)).toHaveText("Type a word to look for its past.");
  await page.getByRole("button", { name: "Play" }).click({ force: true });
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(page.getByRole("slider", { name: "Generation" })).toHaveValue("0");
  const side = page.getByRole("slider", { name: "Seen from the side" });
  await side.focus();
  await side.press("ArrowRight");
  await expect(side).toHaveValue("30");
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
