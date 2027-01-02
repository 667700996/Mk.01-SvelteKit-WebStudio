import { expect, test, type Page } from "@playwright/test";

// The shortest way for all: pairing takes a second or two, and more where there is no time to spare.
const PATIENCE = { timeout: 60_000 };
const said = (page: Page) => page.locator(".stage p[aria-live]");
const row = (page: Page, name: string) => page.getByRole("row", { name });
const number = async (page: Page, name: string, column: number) => {
  const cell = row(page, name).getByRole("cell").nth(column);
  await expect(cell).not.toHaveText("--", PATIENCE);
  return Number((await cell.innerText()).replace(/[,%]/g, ""));
};
/** Few enough to be paired in no time. */
const sixHundred = async (page: Page) => {
  test.slow();
  await page.goto("/labs/glyph-suite#word=Hi");
  await page.getByRole("slider", { name: "Grains" }).fill("600");
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect(said(page)).toHaveText(/^600 grains stand/, PATIENCE);
};

test("everybody goes the shortest way in all, and the page says that it is proven", async ({
  page,
}) => {
  test.slow();
  await page.goto("/labs/glyph-suite#word=Hi");
  await expect(said(page)).toHaveText(
    "2,400 grains stand in “Hi”, and no two of their ways cross.",
    PATIENCE,
  );
  await expect(page.getByText(/^Proven: .* all 5,760,000 ways/)).toBeVisible();
  expect(await number(page, "Shortest", 0)).toBe(0);
  expect(await number(page, "Shortest", 1)).toBe(0);
  for (const other of ["Nearest first", "By a curve"]) {
    expect(await number(page, other, 0), other).toBeGreaterThan(1);
    expect(await number(page, other, 1), other).toBeGreaterThan(1000);
  }
});

test("another way to pair them sends everybody again, and the ways cross", async ({ page }) => {
  await sixHundred(page);
  await page.getByRole("radio", { name: "Nearest first" }).check();
  await expect(page.locator(".stage")).toContainText(/[1-9][\d,]* ways cross/i);
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect(said(page)).toHaveText(
    /^600 grains stand in “Hi”, and [\d,]+ of their ways/,
    PATIENCE,
  );
});

test("grains that are scattered, or pushed by a hand, find back", async ({ page }) => {
  await sixHundred(page);
  const way = page.locator("dl div", { hasText: "All ways" }).locator("dd");
  const first = await way.innerText();

  await page.getByRole("button", { name: "Scatter" }).press("Enter");
  await expect(way).not.toHaveText(first, PATIENCE);
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect(said(page)).toHaveText(/^600 grains stand/, PATIENCE);

  const second = await way.innerText();
  const { x, y, width, height } = (await page.locator(".stage canvas").boundingBox())!;
  await page.mouse.move(x + 0.3 * width, y + 0.5 * height);
  await page.mouse.down();
  await page.mouse.move(x + 0.7 * width, y + 0.55 * height, { steps: 5 });
  await expect(page.locator(".stage")).toContainText(/Pushed about/i);
  await page.mouse.up();
  await expect(way).not.toHaveText(second, PATIENCE);
  await expect(said(page)).toHaveText(/^600 grains stand/, PATIENCE);
});

test("a word without ink sends nobody, and the next one everybody", async ({ page }) => {
  test.slow();
  await page.goto("/labs/glyph-suite#word=Hi");
  await page.getByLabel("Word", { exact: true }).fill("");
  await expect(said(page)).toHaveText("Type a word for the grains.", PATIENCE);
  await page.getByRole("button", { name: "한글" }).click();
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect(said(page)).toHaveText(/stand in “한글”, and no two/, PATIENCE);
});

test("with reduced motion everybody is there at once, and their ways are to be seen", async ({
  page,
}) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/glyph-suite#word=Hi");
  await expect(said(page)).toHaveText(/^2,400 grains stand/, PATIENCE);
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const seen = () => page.locator(".stage canvas").screenshot();
  const still = await seen();
  await page.waitForTimeout(400);
  expect((await seen()).equals(still)).toBe(true);
  await page.getByRole("switch", { name: "Keep the ways in sight" }).uncheck();
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect.poll(async () => (await seen()).equals(still)).toBe(false);
});
