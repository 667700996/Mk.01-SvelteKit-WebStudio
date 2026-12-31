import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Sense Grid's "Every order": the page tries every schedule, and tells the shortest that fails.
const DONE = { timeout: 30_000 };
const reading = (page: Page, name: string) =>
  page.locator(".telemetry div").filter({ hasText: name }).locator("dd");
const schedule = (page: Page) => page.getByRole("list", { name: "The schedule" });
const rule = (page: Page, name: string) => page.getByRole("switch", { name });

async function open(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  await page.goto("/labs/sense-grid#orders");
  await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  return problems;
}

test("tries every order, and tells the schedule behind any dot", async ({ page }) => {
  const problems = await open(page);
  await expect(page.locator(".finding")).toContainText("all 130,169 states are sound");
  await expect(reading(page, "Moves tried")).toHaveText("548,640");
  await expect(reading(page, "Played live")).toHaveText("Same end");
  await expect(schedule(page).getByRole("listitem")).toHaveCount(9);

  // The rim is the last ring; half way in, the schedules are shorter.
  const tree = page.locator(".tree canvas");
  await tree.scrollIntoViewIfNeeded();
  const box = (await tree.boundingBox())!;
  const reach = Math.min(box.width, box.height) * 0.46;
  await page.waitForTimeout(1_500);
  await page.mouse.click(box.x + box.width / 2 + reach * 0.5, box.y + box.height / 2);
  const moves = await schedule(page).getByRole("listitem").count();
  expect(moves).toBeGreaterThan(2);
  expect(moves).toBeLessThan(9);
  await expect(reading(page, "Played live")).toHaveText("Same end");

  // The same from the keyboard.
  const depth = page.getByRole("slider", { name: "Look at move" });
  await depth.press("Home");
  await expect(schedule(page).getByRole("listitem")).toHaveCount(1);
  await expect(schedule(page)).toContainText(/[AB] writes 1/);
  await depth.press("ArrowRight");
  await expect(schedule(page).getByRole("listitem")).toHaveCount(2);
  const before = await schedule(page).innerText();
  await page.getByRole("slider", { name: "State after it" }).press("End");
  await expect(schedule(page)).not.toHaveText(before);
  expect(problems).toEqual([]);
});

test("finds the shortest way to go wrong without each of the rules", async ({ page }) => {
  const problems = await open(page);
  for (const [name, moves, why] of [
    ["Clocks learn from messages", 3, "B shows 1, though it has had 2"],
    ["Names settle a tie", 4, "A shows 1 and B shows 2, though both have had the same writes"],
    ["Deleting leaves a mark", 4, "shows 1, though it has had 2"],
  ] as const) {
    await rule(page, name).uncheck();
    await expect(page.locator(".finding")).toContainText(`go wrong after ${moves} moves`, DONE);
    await expect(page.locator(".why")).toContainText(why);
    await expect(schedule(page).getByRole("listitem")).toHaveCount(moves);
    await expect(reading(page, "Played live")).toHaveText("Same end");
    await expect(page.locator("[aria-live='polite']").filter({ hasText: why })).toHaveCount(1);

    // Any schedule can be asked about, and the failure is one press away.
    await page.getByRole("slider", { name: "Look at move" }).press("Home");
    await expect(page.locator(".why")).toHaveText(/this schedule is sound/);
    await page.getByRole("button", { name: "Show the failure" }).click();
    await expect(page.locator(".why")).toContainText(why);
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(rule(page, name)).toBeChecked();
    await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  }
  expect(problems).toEqual([]);
});

test("says what a sound result is worth", async ({ page }) => {
  await open(page);
  await expect(page.locator(".why")).toContainText("same writes show the same");
  await rule(page, "Names settle a tie").uncheck();
  await page.getByRole("slider", { name: "Writes" }).press("Home");
  await expect(page.locator(".why")).toContainText("too small to show");

  await rule(page, "Names settle a tie").check();
  await page.getByRole("slider", { name: "Writes" }).press("End");
  await page.getByRole("slider", { name: "Replicas" }).press("End");
  const finding = page.locator(".finding");
  await expect(finding).toContainText("the first 1,000,000 states", { timeout: 90_000 });
  await expect(finding).toContainText("There are more.");
  await expect(page.locator(".telemetry")).toContainText("Reached");
});

test("does without the picture where there is no WebGL2", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      return args[0] === "webgl2" ? null : get.apply(this, args as Parameters<typeof get>);
    } as typeof get;
  });
  await open(page);
  await expect(page.locator(".blank")).toContainText("WebGL2 is not available");
  await expect(schedule(page).getByRole("listitem")).toHaveCount(9);
});

test("keeps every line apart on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  const rows = await schedule(page)
    .getByRole("listitem")
    .evaluateAll((items) =>
      items.map((item) => {
        const { bottom } = item.getBoundingClientRect();
        const stage = item.closest(".stage")!.getBoundingClientRect();
        const inside = [...item.children].every(
          (part) => part.getBoundingClientRect().bottom <= bottom + 1,
        );
        return inside && item.scrollWidth <= item.clientWidth && bottom <= stage.bottom;
      }),
    );
  expect(rows).toEqual(Array(9).fill(true));
});

test("searches on the main thread where no worker can start", async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { Worker: undefined });
  });
  await open(page);
  await expect(reading(page, "Thread")).toHaveText("Main");
});

test("opens the tree at once for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const tree = page.locator(".tree canvas");
  await tree.scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  const first = await tree.screenshot();
  await page.waitForTimeout(300);
  expect(await tree.screenshot()).toEqual(first);
});

for (const scheme of ["light", "dark"] as const)
  test(`has no accessibility violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page);
    await rule(page, "Names settle a tie").uncheck();
    await expect(page.locator(".why")).toBeVisible(DONE);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
