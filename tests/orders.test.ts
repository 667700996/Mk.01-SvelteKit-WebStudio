import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { entry, watch } from "./page";

// Sense Grid. A link that names a mode asks for no show, so most of these tests go by one.
const DONE = { timeout: 30_000 };
const schedule = (page: Page) => page.getByRole("list", { name: "The schedule" });
const rule = (page: Page, name: string) => page.getByRole("switch", { name });

async function open(page: Page) {
  const problems = watch(page);
  await page.goto("/labs/sense-grid#orders");
  await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  return problems;
}

test("tries every order, and tells the schedule behind any dot", async ({ page }) => {
  const problems = await open(page);
  await expect(page.locator(".finding")).toContainText("all 130,169 states are sound");
  await expect(entry(page, "Moves tried")).toHaveText("548,640");
  await expect(entry(page, "Without memory")).toHaveText("165,399,432");
  await expect(entry(page, "Played live")).toHaveText("Same end");
  await expect(schedule(page).getByRole("listitem")).toHaveCount(9);

  // The rim is the last ring; half way in, the schedules are shorter.
  const tree = page.locator(".tree canvas");
  await tree.scrollIntoViewIfNeeded();
  const box = (await tree.boundingBox())!;
  const reach = Math.min(box.width, box.height) * 0.47;
  await page.waitForTimeout(1_500);
  await page.mouse.click(box.x + box.width / 2 + reach * 0.5, box.y + box.height / 2);
  const moves = await schedule(page).getByRole("listitem").count();
  expect(moves).toBeGreaterThan(2);
  expect(moves).toBeLessThan(9);
  await expect(entry(page, "Played live")).toHaveText("Same end");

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
    await expect(entry(page, "Played live")).toHaveText("Same end");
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
  await expect(page.locator(".why")).toContainText("same writes show the same");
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
  await expect(entry(page, "Thread")).toHaveText("Main");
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

test("opens on every order, and shows by itself what a rule is for", async ({ page }) => {
  await page.goto("/labs/sense-grid");
  await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  await expect(page.locator(".finding")).toContainText("go wrong after 4 moves", DONE);
  await expect(page.getByText("Without “Names settle a tie”")).toBeVisible();
  await expect(rule(page, "Names settle a tie")).not.toBeChecked();
  // Then it comes to rest where it began.
  await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  await expect(rule(page, "Names settle a tie")).toBeChecked();
});

for (const who of ["somebody who takes over", "reduced motion"])
  test(`shows nothing by itself to ${who}`, async ({ page }) => {
    if (who === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/labs/sense-grid");
    await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
    if (who !== "reduced motion")
      await page.getByRole("slider", { name: "Look at move" }).press("Home");
    const changes = await page.evaluateHandle(() => {
      const seen: string[] = [];
      const finding = document.querySelector(".finding")!;
      new MutationObserver(() => seen.push(finding.textContent!)).observe(finding, {
        subtree: true,
        childList: true,
        characterData: true,
      });
      return seen;
    });
    await page.clock.runFor(10_000);
    expect(await changes.jsonValue()).toEqual([]);
    await expect(rule(page, "Names settle a tie")).toBeChecked();
  });

// One network ----------------------------------------------------------------------

const copy = (page: Page, name: "A" | "B") =>
  page.getByRole("application", { name: `Copy ${name}` });
const heard = (page: Page) =>
  page.locator("[aria-live='polite']").filter({ hasText: /Replicas|people/ });
const said = (page: Page) => page.locator("p[aria-live='assertive']");

async function still(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/sense-grid#orders=one");
  await expect(heard(page)).toHaveText("Replicas converged.");
}

test("has two people draw until a visitor does", async ({ page }) => {
  await page.goto("/labs/sense-grid#orders=one");
  const people = rule(page, "Two people draw");
  const line = rule(page, "Partition the network");
  await expect(people).toBeChecked();
  await expect(heard(page)).toContainText("Two people are drawing");
  // They lose the line, and it comes back.
  await expect(line).toBeChecked();
  await expect(entry(page, "Sent")).not.toHaveText("0");
  await expect(line).not.toBeChecked();

  await expect(line).toBeChecked();
  await copy(page, "A").press("ArrowRight");
  await expect(people).not.toBeChecked();
  // Whoever takes over finds the line whole, and both copies the same before long.
  await expect(line).not.toBeChecked();
  await expect(heard(page)).toHaveText("Replicas converged.");
});

test("is drawn on from the keyboard, and says where and with what", async ({ page }) => {
  await still(page);
  await expect(copy(page, "A")).toBeVisible();
  // The cell where the cursor starts, and 4 px around it: the rim of the copy lies further out.
  await copy(page, "A").scrollIntoViewIfNeeded();
  const { x, y, width } = (await copy(page, "A").boundingBox())!;
  const cell = () =>
    page.screenshot({
      clip: { x: x - 4, y: y - 4, width: width / 16 + 8, height: width / 16 + 8 },
    });
  const before = await cell();
  await copy(page, "A").focus();
  await expect.poll(async () => (await cell()).equals(before), "a cursor").toBe(false);

  for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "ArrowDown"])
    await page.keyboard.press(key);
  await expect(said(page)).toHaveText("Column 4, row 2: empty");
  await page.keyboard.press("2");
  await expect(said(page)).toHaveText("Ink: blue");
  await expect(page.getByRole("button", { name: "Blue" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(said(page)).toHaveText("Painted blue, column 4, row 2 on copy A");

  // It arrives on the other copy, and can be wiped away there.
  await copy(page, "B").focus();
  await page.keyboard.press("ArrowDown");
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(async () => {
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowRight");
    await expect(said(page)).toHaveText("Column 4, row 2: blue", { timeout: 200 });
  }).toPass();
  await page.keyboard.press("Enter");
  await expect(said(page)).toHaveText("Erased, column 4, row 2 on copy B");

  await page.keyboard.press("End");
  await page.keyboard.press("PageDown");
  await expect(said(page)).toHaveText("Column 16, row 16: blue");
  await page.keyboard.press("ArrowRight");
  await expect(said(page)).toHaveText("Column 16, row 16: blue");
});

test("calls every ink by its colour, in either theme", async ({ page }) => {
  const names = () =>
    page
      .getByRole("group", { name: "Ink" })
      .getByRole("button")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/labs/sense-grid#orders=one");
  await expect.poll(names).toEqual(["Black", "Blue", "Red", "Teal"]);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(names).toEqual(["White", "Blue", "Orange", "Teal"]);
});

test("stands finished under reduced motion, and Reset goes back to that", async ({ page }) => {
  await still(page);
  const reset = page.getByRole("button", { name: "Reset" });
  await expect(reset).toBeDisabled();
  await expect(rule(page, "Two people draw")).not.toBeChecked();

  await page.getByLabel("Packet loss").fill("0.6");
  await rule(page, "Partition the network").check();
  await copy(page, "A").press("Space");
  await copy(page, "B").press("End");
  await page.keyboard.press("Space");
  await expect(heard(page)).toHaveText("Replicas differ in 2 cells.");

  await reset.click();
  await expect(heard(page)).toHaveText("Replicas converged.");
  await expect(page.getByLabel("Packet loss")).toHaveValue("0.1");
  await expect(rule(page, "Partition the network")).not.toBeChecked();
  await expect(reset).toBeDisabled();
  for (const name of ["A", "B"] as const) {
    await copy(page, name).press("Home");
    await expect(said(page)).toHaveText("Column 1, row 1: empty");
    await copy(page, name).press("End");
    await expect(said(page)).toHaveText("Column 16, row 1: empty");
  }
});

test("keeps the drawing while the other mode is looked at", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await still(page);
  await copy(page, "A").press("Space");
  await page.getByRole("radio", { name: "Every order" }).check();
  await expect(page.locator(".finding")).toContainText("No order goes wrong", DONE);
  await page.getByRole("radio", { name: "One network" }).check();
  await copy(page, "A").press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await expect(said(page)).toHaveText(/Column 1, row 1: (black|white)/);
  expect(problems).toEqual([]);
});

for (const scheme of ["light", "dark"] as const)
  test(`one network has no accessibility violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await still(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
