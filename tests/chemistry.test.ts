import { expect, test, type Page } from "@playwright/test";

// The seeds of a letter take seconds to find, and more where there is no time to spare.
const PATIENCE = { timeout: 90_000 };
const said = (page: Page) => page.locator(".stage [aria-live]");
const hud = (page: Page) => page.locator(".stage").getByText(/^(Step|Searching|Chemistry)/i);
const time = (page: Page) => page.getByRole("slider", { name: "Time" });
const press = (page: Page, name: string) => page.getByRole("button", { name }).press("Enter");
const share = async (page: Page, name: string) => {
  const row = page.locator("dl.both div", { hasText: name }).locator("dd");
  await expect(row).toHaveText(/^\d+% alike$/, PATIENCE);
  return parseInt(await row.innerText());
};
/** How much of the word stands when its time has come, as it is on this dish. */
const alike = async (page: Page) => {
  await press(page, "The word");
  // A dish that nobody sees sleeps, and on a phone the buttons lie far below it.
  await look(page);
  await expect(hud(page)).toHaveText(/^Step 450 \/ \d+% alike$/i, PATIENCE);
  return Number((await hud(page).innerText()).match(/(\d+)%/)![1]);
};
type Spot = [across: number, down: number];
/** Where the seed that lies highest begins, in parts of the dish: seeds are drawn in the accent colour. */
const highestSeed = async (page: Page): Promise<Spot> => {
  const shot = await page.locator(".stage canvas").screenshot({ style: ".hud { opacity: 0 }" });
  const spot = await page.evaluate(async (png) => {
    const image = await createImageBitmap(
      await (await fetch(`data:image/png;base64,${png}`)).blob(),
    );
    const sheet = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
    sheet.drawImage(image, 0, 0);
    const { data } = sheet.getImageData(0, 0, image.width, image.height);
    const first = data.findIndex((blue, i) => i % 4 === 2 && blue - data[i - 2] > 120) >> 2;
    return [(first % image.width) / image.width, Math.floor(first / image.width) / image.height];
  }, shot.toString("base64"));
  expect(spot[0], "a seed is to be seen").toBeGreaterThan(0);
  return spot as Spot;
};
const drag = async (page: Page, from: Spot, to: Spot) => {
  const { x, y, width, height } = (await page.locator(".stage canvas").boundingBox())!;
  await page.mouse.move(x + from[0] * width, y + from[1] * height);
  await page.mouse.down();
  await page.mouse.move(x + to[0] * width, y + to[1] * height, { steps: 4 });
  await page.mouse.up();
};
/** The dish comes to life a moment after the page does, and the canvas is another one then. */
const look = (page: Page) =>
  expect(() => page.locator(".stage canvas").scrollIntoViewIfNeeded({ timeout: 3000 })).toPass();
const grown = async (page: Page, word = "L") => {
  test.slow();
  await page.goto(`/labs/flicker-field#word=${word}&chemistry`);
  await look(page);
  await expect(said(page)).toHaveText(new RegExp(`^\\d+ seeds were found .* “${word}”`), PATIENCE);
};

test("seeds are found that grow into the word, and better than a rule lays them", async ({
  page,
}) => {
  await grown(page);
  const [found, rule] = [await share(page, "Found"), await share(page, "By a rule")];
  expect(found).toBeGreaterThan(80);
  expect(found).toBeGreaterThan(rule);
  // The graphics chip takes the same steps as the search did, with numbers of its own.
  expect(Math.abs((await alike(page)) - found)).toBeLessThanOrEqual(2);

  await page.getByRole("radio", { name: "By a rule" }).check();
  expect(Math.abs((await alike(page)) - rule)).toBeLessThanOrEqual(2);
});

test("time goes by, stands still and goes back", async ({ page }) => {
  await grown(page);
  await expect(time(page)).not.toHaveValue("0", PATIENCE);
  await press(page, "Pause");
  const at = await time(page).inputValue();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(time(page)).toHaveValue(at);

  const word = await alike(page);
  await time(page).fill("1200");
  await expect(hud(page)).toHaveText(/^Step 1,200$/i);
  await time(page).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(hud(page)).toHaveText(/^Step 1,199$/i);
  expect(await alike(page)).toBe(word);
});

test("a seed that is moved makes another word, and sowing again brings it back", async ({
  page,
}) => {
  await grown(page);
  const word = await alike(page);
  for (let n = 0; n < 4; n++) await press(page, "Nudge a seed");
  await look(page);
  await expect(hud(page)).toHaveText(/alike$/i, PATIENCE);
  expect(await alike(page)).toBeLessThan(word);
  await press(page, "Sow again");
  expect(await alike(page)).toBe(word);

  // A hand that takes a seed moves it too.
  const seed = await highestSeed(page);
  await drag(page, seed, [seed[0] + 0.08, seed[1]]);
  await expect.poll(() => alike(page), PATIENCE).toBeLessThan(word);
});

test("a hand that takes no seed draws, and the word gets over it", async ({ page }) => {
  await grown(page);
  const word = await alike(page);
  await drag(page, [0.08, 0.1], [0.3, 0.12]);
  await expect(time(page)).not.toHaveValue("450");
  // The seeds are where they were, and make the same word when they are sown again.
  expect(await alike(page)).toBe(word);
});

test("another recipe makes something else of the same seeds", async ({ page }) => {
  await grown(page);
  const word = await alike(page);
  await page.getByRole("button", { name: "Solitons" }).press("Enter");
  await expect(page.getByRole("slider", { name: "Food fed in" })).toHaveValue("0.03");
  await expect(time(page)).not.toHaveValue("450");
  expect(await alike(page)).toBeLessThan(word - 10);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("slider", { name: "Food fed in" })).toHaveValue("0.068");
});

test("nothing grows of no word", async ({ page }) => {
  await grown(page, "I");
  await page.getByRole("textbox", { name: "Word" }).fill(" ");
  await expect(said(page)).toHaveText("Type a word to grow.");
  await expect(time(page)).toBeDisabled();
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the word is there at once, and time stands still", async ({ page }) => {
    await grown(page, "I");
    await expect(hud(page)).toHaveText(/^Step 450 \/ \d+% alike$/i, PATIENCE);
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    await page.waitForTimeout(600);
    await expect(time(page)).toHaveValue("450");
  });
});
