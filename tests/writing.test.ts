import { expect, test, type Page } from "@playwright/test";

// Holo Cascade's Write mode: the fluid finds the forces for a word. Every test waits for a real
// solve on whatever GPU, or software rasteriser, the machine has.
test.describe.configure({ mode: "serial", timeout: 240_000 });

const SOLVED = { timeout: 120_000 };
const word = (page: Page) => page.getByLabel("Word", { exact: true });
/** Software rasterisers take their time over a solve, so what no phone changes runs once. */
const once = () =>
  test.skip(test.info().project.name === "mobile", "nothing here depends on the device");
const time = (page: Page) => page.getByRole("slider", { name: "Time" });

async function open(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  await page.goto("/labs/holo-cascade");
  await page.locator("canvas").scrollIntoViewIfNeeded();
  return problems;
}

/** One number from the telemetry panel. */
const reading = async (page: Page, name: string) =>
  parseFloat(
    (
      await page.locator(".telemetry div").filter({ hasText: name }).locator("dd").innerText()
    ).replaceAll(",", ""),
  );

/** The ink alone: the readout changes by the moment, and the time bar's focus ring settles late. */
const picture = async (page: Page) =>
  (await page.locator("canvas").screenshot({ style: ".hud, .transport { opacity: 0 }" })).toString(
    "base64",
  );

/** The stage once two looks at it agree: a software rasteriser can lag behind the keys. */
async function still(page: Page) {
  let last = "";
  await expect
    .poll(
      async () => {
        const [now, before] = [await picture(page), last];
        last = now;
        return now === before;
      },
      { intervals: [400], timeout: 20_000 },
    )
    .toBe(true);
  return last;
}

test("finds the forces for a word, and plays them", async ({ page }) => {
  const problems = await open(page);
  await expect(page.getByRole("progressbar", { name: "Attempts at the word" })).toBeVisible(SOLVED);
  await expect(page.getByText("The ink flows into the word “FLUID”.")).toBeAttached(SOLVED);

  expect(await reading(page, "Correlation")).toBeGreaterThan(0.85);
  const ink = await reading(page, "Ink / word’s");
  expect(Math.abs(ink - 100), "ink too much or too little, %").toBeLessThanOrEqual(5);
  expect(await reading(page, "Forces found")).toBeGreaterThan(10_000);
  expect(problems).toEqual([]);
});

test("solves again for another word, and says when there is none", async ({ page }) => {
  const problems = await open(page);
  await expect(time(page)).toBeVisible(SOLVED);

  await word(page).fill("INK");
  // Until the scene has the new word, the page goes on naming the one it plays.
  expect(await page.getByText("The ink flows into the word “INK”.").count()).toBe(0);
  await expect(page.getByText("The ink flows into the word “INK”.")).toBeAttached(SOLVED);
  await expect(page.getByRole("button", { name: "INK", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await word(page).fill("  ");
  await expect(page.getByText("Type a word for the ink to write.")).toBeAttached();
  await expect(time(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("The ink flows into the word “FLUID”.")).toBeAttached(SOLVED);
  expect(problems).toEqual([]);
});

test("any text is fair game: the longest word, and a glyph no font has", async ({ page }) => {
  once();
  const problems = await open(page);
  const flows = (text: string) =>
    page.getByText(
      new RegExp(`The ink (flows into the word|gets no closer than this to) “${text}”`, "u"),
    );
  await expect(word(page)).toHaveAttribute("maxlength", "8");
  await word(page).fill("WWWWWWWW");
  await expect(flows("WWWWWWWW")).toBeAttached(SOLVED);
  expect(await reading(page, "Correlation")).toBeGreaterThan(0.6);
  // So little ink that a full-size step would throw it out of sight of its target.
  await word(page).fill("-");
  await expect(flows("-")).toBeAttached(SOLVED);
  expect(await reading(page, "Correlation")).toBeGreaterThan(0.6);
  await word(page).fill("\u{E000}");
  // Some fonts draw a box for it and some draw nothing: both are answers.
  await expect(flows("\u{E000}").or(page.getByText("Type a word for"))).toBeAttached(SOLVED);
  expect(problems).toEqual([]);
});

test("time runs under the arrow keys, both ways", async ({ page }) => {
  once();
  await open(page);
  await expect(time(page)).toBeVisible(SOLVED);

  await time(page).focus();
  await page.keyboard.press("Home");
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(time(page)).toHaveAttribute("aria-valuetext", /^Step 0 of \d+$/);
  const bar = await still(page);

  for (let i = 0; i < 16; i++) await page.keyboard.press("ArrowRight");
  await expect(time(page)).toHaveAttribute("aria-valuetext", /^Step 8 of \d+$/);
  expect((await still(page)) === bar, "the ink stayed").toBe(false);

  await page.keyboard.press("Home");
  expect((await still(page)) === bar, "and came back").toBe(true);

  // The button says what time is doing, whoever stopped it.
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeEnabled(SOLVED);
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
});

test("checks its own gradient in the browser", async ({ page }) => {
  once();
  await open(page);
  await expect(time(page)).toBeVisible(SOLVED);
  await page.getByRole("button", { name: "Check gradient" }).click();
  const answer = page.getByText(/% apart\.$/);
  await expect(answer).toBeVisible(SOLVED);
  const apart = parseFloat(/([\d.]+)% apart/.exec(await answer.innerText())![1]);
  expect(apart, "adjoint against finite differences, %").toBeLessThan(10);
  await expect(page.getByRole("button", { name: "Check gradient" })).toBeFocused();
});

test("a new word calls off a check of the last one", async ({ page }) => {
  once();
  const problems = await open(page);
  await expect(time(page)).toBeVisible(SOLVED);
  await page.getByRole("button", { name: "Check gradient" }).click();
  await page.getByRole("button", { name: "INK", exact: true }).click();
  await expect(page.getByText("The ink flows into the word “INK”.")).toBeAttached(SOLVED);
  await expect(page.getByText(/% apart\.$/)).toHaveCount(0);
  await expect(page.getByText(/^Tests the maths/)).toBeVisible();
  expect(problems).toEqual([]);
});

test("a drag through the ink makes it plan again", async ({ page }) => {
  const problems = await open(page);
  await expect(time(page)).toBeVisible(SOLVED);
  const box = (await page.locator("canvas").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.4);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++)
    await page.mouse.move(box.x + box.width * (0.2 + i * 0.04), box.y + box.height * 0.5);
  await expect(time(page)).toHaveCount(0);
  await page.mouse.up();
  await expect(page.getByRole("progressbar")).toBeVisible();
  await expect(time(page)).toBeVisible(SOLVED);
  expect(problems).toEqual([]);
});

test("a finger that moves up the page scrolls it, and leaves the ink alone", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "touch input comes from the DevTools protocol");
  await open(page);
  await expect(time(page)).toBeVisible(SOLVED);
  const box = (await page.locator("canvas").boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const before = await page.evaluate(() => scrollY);
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.8;
  await touch.send("Input.synthesizeScrollGesture", { x, y, yDistance: -160, speed: 400 });
  expect(await page.evaluate(() => scrollY), "scrolled").toBeGreaterThan(before + 60);
  await expect(time(page)).toBeVisible();
});

test("the other mode keeps its controls and the focus", async ({ page }) => {
  await open(page);
  await page.getByRole("radio", { name: "Write" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Stir" })).toBeFocused();
  await expect(page.getByLabel("Pressure iterations")).toHaveValue("24");
  await expect(page.getByText(/\d+ fps · 34 passes/)).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("FLUID");
});

test("a GPU without float targets gets a reason, not a blank stage", async ({ page }) => {
  await page.addInitScript(() => {
    const get = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (this: unknown, name: string) {
      return name === "EXT_color_buffer_float"
        ? null
        : (get as (n: string) => unknown).call(this, name);
    } as typeof get;
  });
  await open(page);
  await expect(page.getByRole("status").filter({ hasText: "Can’t run here" })).toBeVisible();
  await page.getByRole("radio", { name: "Stir" }).check({ force: true });
  await expect(page.getByText("Can’t run here")).toHaveCount(0);
});

test.describe("under reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the finished word stands still, and time still answers the keys", async ({ page }) => {
    await open(page);
    await expect(time(page)).toBeVisible(SOLVED);
    await expect(time(page)).toHaveAttribute("aria-valuetext", "The word");
    // The solver goes on polishing out of sight; the picture it plays does not move.
    const before = await still(page);
    await page.waitForTimeout(600);
    expect((await picture(page)) === before, "nothing moved").toBe(true);

    await time(page).focus();
    await page.keyboard.press("PageDown");
    await expect(time(page)).toHaveAttribute("aria-valuetext", /^Step \d+ of \d+$/);
    expect((await still(page)) === before).toBe(false);
  });
});
