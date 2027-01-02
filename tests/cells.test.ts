import { expect, test, type Page } from "@playwright/test";
import { moved } from "./still";

// Flicker Field grows a word out of single cells, and lets you cut it.
test.describe.configure({ timeout: 120_000 });

const say = (page: Page, text: RegExp, timeout = 45_000) =>
  expect(page.locator(".stage [aria-live]")).toHaveText(text, { timeout });
const reading = async (page: Page, name: string) => {
  const row = page.locator(".telemetry dl > div").filter({ hasText: name });
  return Number.parseFloat((await row.locator("dd").innerText()).replace(",", ""));
};
const off = (page: Page) => reading(page, "Off the drawing");

/** Presses a button, and looks at the stage again: cells rest while nobody sees them. */
async function press(page: Page, name: string) {
  const button = page.getByRole("button", { name });
  // The page scrolls smoothly, and a busy one in jerks: a click must not fall between two of them.
  await button.evaluate((one) => one.scrollIntoView({ block: "center", behavior: "instant" }));
  await button.click();
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
}

/** Says what every cell is to know, and looks at the stage again. */
async function tell(page: Page, name: string) {
  await page.getByRole("radio", { name }).check();
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
}

/**
 * Waits until this many steps have passed since the word was planted, and it stands still again.
 * A wound closes within seconds, and a busy machine may not get to see the page say so.
 */
const settled = async (page: Page, steps: number) => {
  await expect.poll(() => reading(page, "Steps since"), { timeout: 45_000 }).toBe(steps);
  await say(page, /is grown|has not healed/);
};

/** Drags to and fro over a part of the stage, all between two frames. */
const scrape = (page: Page, [left, right]: [number, number], [top, bottom]: [number, number]) =>
  page.locator(".stage canvas").evaluate(
    (canvas, { left, right, top, bottom }) => {
      const box = canvas.getBoundingClientRect();
      const stroke = (type: string, x: number, y: number) =>
        canvas.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            pointerType: "mouse",
            buttons: 1,
            clientX: box.x + x * box.width,
            clientY: box.y + y * box.height,
          }),
        );
      canvas.setPointerCapture = () => {};
      stroke("pointerdown", left, top);
      for (let y = top; y <= bottom; y += 0.03)
        for (let x = left; x <= right; x += 0.02) stroke("pointermove", x, y);
      stroke("pointerup", right, bottom);
    },
    { left, right, top, bottom },
  );

test("a word grows from one cell for each letter, and heals when it is cut", async ({ page }) => {
  await page.goto("/labs/flicker-field#word=ALIVE");
  await say(page, /“ALIVE” is grown, [\d.]+% off the drawing/);
  expect(await reading(page, "Began as")).toBe(5);
  const grown = await off(page);
  expect(grown).toBeLessThan(15);
  // Then it rests.
  expect(await reading(page, "Steps since")).toBe(96);

  // The lower half of all five letters: more than a lesson ever took away. Half of it comes back.
  await scrape(page, [0.02, 0.98], [0.54, 0.96]);
  await settled(page, 192);
  const wound = await reading(page, "Just after the cut");
  expect(wound).toBeGreaterThan(grown + 25);
  expect(await off(page)).toBeLessThan(grown + 0.6 * (wound - grown));
  // Healing took no lessons: the rule was not touched.
  expect(await reading(page, "Lessons")).toBe(0);

  await press(page, "Plant it again");
  await settled(page, 96);
  expect(await off(page)).toBe(grown);
  await press(page, "Cut a hole");
  await settled(page, 192);
  expect(await reading(page, "Just after the cut")).toBeGreaterThan(grown);
});

test("a word is only called grown when it is one, and the plain ways stand beside it", async ({
  page,
}) => {
  await page.goto("/labs/flicker-field#word=CELL");
  await say(page, /“CELL” is grown/);
  const taught = await off(page);

  // The same rule, but no cell is told its letter: something grows, and the page does not call it CELL.
  await tell(page, "Nothing");
  await say(page, /“CELL” has not come out: .*[\d.]+% off the drawing\.$/);
  await expect(page.locator(".hud")).toContainText(/not the word/i);
  expect(await off(page)).toBeGreaterThan(30);
  await expect(page.getByRole("button", { name: "Teach it this word" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );

  // Every cell is given the drawing: diffusion is exact then, after a cut as well.
  await tell(page, "The drawing");
  await say(page, /“CELL” is grown, 0\.0% off/);
  await press(page, "Cut a hole");
  await settled(page, 192);
  expect(await reading(page, "Just after the cut")).toBeGreaterThan(1);
  expect(await off(page)).toBe(0);
  expect(await reading(page, "Told: its genes")).toBe(taught);
  expect(await reading(page, "Told: nothing")).toBeGreaterThan(30);

  await press(page, "Reset");
  await say(page, /“LIGHT” is grown/);
  await expect(page.getByRole("radio", { name: "Its genes" })).toBeChecked();
});

test("a letter that is cut out whole stays away until it is planted again", async ({ page }) => {
  await page.goto("/labs/flicker-field#word=I");
  await say(page, /“I” is grown/);
  await scrape(page, [0.3, 0.7], [0.02, 0.98]);
  await say(page, /Nothing of “I” is left\./);
  await press(page, "Plant it again");
  await say(page, /“I” is grown, \d{1,2}\.\d% off/);
});

test("a finger scrolls the page up and down, and cuts sideways", async ({ page, isMobile }) => {
  test.skip(!isMobile, "needs a finger");
  await page.goto("/labs/flicker-field#word=LIGHT");
  await say(page, /“LIGHT” is grown/);
  const box = (await page.locator(".stage canvas").boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  const swipe = async (dx: number, dy: number) => {
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", part: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + dx * part, y: y + dy * part }],
      });
    await touch("touchStart", 0);
    for (let i = 1; i <= 8; i++) await touch("touchMove", i / 8);
    await touch("touchEnd", 1);
  };
  await swipe(0, -160);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(60);
  await expect(page.locator(".stage [aria-live]")).toHaveText(/“LIGHT” is grown/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await swipe(120, 0);
  await say(page, /Cut\. Healing\./);
});

test("a sign the rule does not know is taught, here, without being asked", async ({ page }) => {
  test.slow();
  await page.goto("/labs/flicker-field#word=★");
  await say(page, /“★”/);
  // Some GPUs, and the one that software plays here, cannot write enough layers at once.
  const able = !(await page.getByText("This GPU can grow words, but not teach them.").isVisible());
  if (!able) await expect(page.getByRole("button", { name: "Teach it this word" })).toBeDisabled();
  test.skip(
    !able,
    "this GPU cannot teach: docs/tools/cell-proof.mjs checks the lessons on one that can",
  );
  await say(page, /Teaching the cells “★”/);
  await expect(async () => expect(await reading(page, "Lessons")).toBeGreaterThan(4)).toPass({
    timeout: 90_000,
  });
  await press(page, "Stop the lessons");
  await say(page, /“★” (is grown,|has not come out:) .*[\d.]+% off the drawing, after \d+ lessons/);
  await expect(page.getByRole("button", { name: "Teach it this word" })).toBeEnabled();

  // A new word begins with the rule the page came with.
  await page.getByRole("textbox", { name: "Word" }).fill("CELL");
  await say(page, /“CELL” is grown, [\d.]+% off the drawing\.$/);
  // One new sign among known ones hardly shows in the sum, and is taught all the same.
  await page.getByRole("textbox", { name: "Word" }).fill("CELl");
  await say(page, /Teaching the cells “CELl”/);
  await page.getByRole("textbox", { name: "Word" }).fill(" ");
  await say(page, /Type a word to plant/);
});

test("cells, life and chemistry are three addresses of one lab", async ({ page }) => {
  await page.goto("/labs/flicker-field#word=CELL&chemistry");
  const side = (name: string) => expect(page.getByRole("radio", { name })).toBeChecked();
  await side("Chemistry");
  await expect(page.locator(".stage [aria-live]")).toContainText("“CELL”", { timeout: 30_000 });
  await page.getByRole("radio", { name: "Cells" }).check();
  await expect(page).toHaveURL(/flicker-field#word=CELL$/);
  await say(page, /“CELL”/);
  await page.getByRole("radio", { name: "Life" }).check();
  await expect(page).toHaveURL(/flicker-field#word=CELL&life$/);
  await expect(page.locator(".stage [aria-live]")).toContainText("“CELL”");
  // Only the hash changes: the same page has to notice.
  await page.goto("/labs/flicker-field#chemistry");
  await side("Chemistry");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("only the grown word is shown, and it holds still", async ({ page }) => {
    await page.goto("/labs/flicker-field");
    await say(page, /“LIGHT” is grown/);
    expect(await moved(page, () => page.waitForTimeout(700))).toBeLessThan(20);
  });
});
