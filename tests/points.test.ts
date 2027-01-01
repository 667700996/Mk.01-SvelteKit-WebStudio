import { expect, test, type Page } from "@playwright/test";
import { inks, moved } from "./still";

// Nine Points finds all machines of four bars whose pen goes through nine points, and runs them.
test.describe.configure({ timeout: 150_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const hud = (page: Page) => page.locator(".hud");
const reading = (page: Page, name: string) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const point = (page: Page, n: number) => page.getByRole("button", { name: `Point ${n} of 9` });
const stages = (page: Page) =>
  page.getByRole("group", { name: "Machines that" }).getByRole("radio");
const turned = (page: Page) => page.getByRole("slider", { name: "Turned" });
/** Everything there is has been found for the points as they are now. */
const ready = async (page: Page) => {
  await expect(reading(page, "Families found")).toHaveText("1,442 / 1,442", { timeout: 90_000 });
  await expect(turned(page)).toBeEnabled();
};
const open = async (page: Page, hash = "") => {
  await page.goto(`/labs/nine-points${hash}`);
  await ready(page);
};
/** Four machines with a crank can go through these. In one of them the parts are in each other's way. */
const STEP =
  /^84 families of machines can exist for these points\. 4 have a crank, and 3 can be built\.$/;
/** None can go through these. */
const DROP = /^67 families of machines can exist for these points\. None has a crank\.$/;

test("finds all machines for nine points, and runs the best of them", async ({ page }) => {
  await open(page);
  await expect(said(page)).toHaveText(STEP);
  await expect(hud(page)).toContainText(/machine 1 of 3/i);
  await expect(stages(page)).toHaveCount(5);
  await expect(stages(page).last()).toBeChecked();
  // So near to the points that only its power is worth writing down.
  await expect(reading(page, "Pen off the points")).toHaveText(/^10⁻[⁰¹²³⁴-⁹]+ mm$/);
  await expect(reading(page, "Arms that go round")).toHaveText("1");
  // It runs by itself, until somebody takes the slider.
  await expect(button(page, "Pause")).toBeVisible();
  await turned(page).fill("10");
  await expect(button(page, "Turn it")).toBeVisible();
  expect((await inks(page)).blue).toBeGreaterThan(200);
  // A moment later the scene has drawn it.
  const changed = await moved(page, async () => {
    await turned(page).fill("60");
    await page.waitForTimeout(300);
  });
  expect(changed).toBeGreaterThan(1000);
  await button(page, "Next machine").click();
  await expect(hud(page)).toContainText(/machine 2 of 3/i);
  await button(page, "Next machine").click();
  await expect(hud(page)).toContainText(/machine 3 of 3/i);
  // After the last comes the first.
  await button(page, "Next machine").click();
  await expect(hud(page)).toContainText(/machine 1 of 3/i);
});

test("tells machines that only exist from those that work", async ({ page }) => {
  await open(page);
  await stages(page).first().check({ force: true });
  await expect(hud(page)).toContainText(/machine 1 of 84/i);
  // The last of them cannot do it without being taken apart.
  await button(page, "Previous").click();
  await expect(hud(page)).toContainText(/machine 84 of 84/i);
  await expect(page.getByText("This one has to be taken apart on the way")).toBeVisible();
  await expect(reading(page, "Pen off the points")).toHaveText("--");
});

test("three machines draw one path", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await turned(page).fill("30");
  for (const name of ["A", "B", "C"]) {
    await page.getByRole("radio", { name, exact: true }).check({ force: true });
    await expect(reading(page, "Pen off the points")).toHaveText(/^10⁻/);
  }
  const more = await moved(page, () =>
    page.getByRole("radio", { name: "All", exact: true }).check({ force: true }),
  );
  expect(more).toBeGreaterThan(1000);
  await expect(page.getByText("Three machines, and one path")).toBeVisible();
});

test("points give way until a motor can drive a machine, and the address knows", async ({
  page,
}) => {
  await open(page);
  await button(page, "A drop").click();
  await expect(said(page)).toHaveText(DROP, { timeout: 90_000 });
  await ready(page);
  await expect(button(page, "Let the points give way")).toHaveAttribute("aria-disabled", "false");
  await button(page, "Let the points give way").click();
  await expect(page.getByText(/^The points have moved by 0\.\d\d mm at most/)).toBeVisible({
    timeout: 90_000,
  });
  await expect(said(page)).toHaveText(/ [1-9] can be built\.$/);
  await expect(page).toHaveURL(/#points=-?\d+(\.\d{1,2})?_-?\d+(\.\d{1,2})?\*/);
  const name = await point(page, 1).getAttribute("aria-label");
  await page.reload();
  await ready(page);
  await expect(point(page, 1)).toHaveAccessibleName(name!);
  await expect(said(page)).toHaveText(/ [1-9] can be built\.$/);
  await button(page, "Reset").click();
  await expect(said(page)).toHaveText(STEP, { timeout: 90_000 });
  await expect(page).not.toHaveURL(/points=/);
});

test("a point can be moved with the keyboard, and the machines follow", async ({ page }) => {
  await open(page);
  const name = (await point(page, 3).getAttribute("aria-label"))!;
  const [, across, up] = /, (-?[\d.]+) across and (-?[\d.]+) up/.exec(name)!.map(Number);
  await point(page, 3).focus();
  await page.keyboard.press("Shift+ArrowUp");
  await expect(point(page, 3)).toHaveAccessibleName(
    `Point 3 of 9, ${across} across and ${up + 5} up`,
  );
  await expect(said(page)).not.toHaveText(STEP, { timeout: 90_000 });
  await ready(page);
  await expect(page).toHaveURL(/points=/);
  await page.keyboard.press("Shift+ArrowDown");
  await expect(said(page)).toHaveText(STEP, { timeout: 90_000 });
  await expect(page).not.toHaveURL(/points=/);
});

test("a point can be pulled, and no point onto another", async ({ page }) => {
  await open(page);
  const middle = async (n: number) => {
    const box = (await point(page, n).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  const before = await point(page, 2).getAttribute("aria-label");
  const [x, y] = await middle(2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 6, y + 10, { steps: 4 });
  await page.mouse.up();
  await expect(point(page, 2)).not.toHaveAccessibleName(before!);
  await ready(page);
  const [from, to] = [await middle(2), await middle(1)];
  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 12 });
  await page.mouse.up();
  await expect(point(page, 2)).not.toHaveAccessibleName(
    (await point(page, 1).getAttribute("aria-label"))!.replace("Point 1", "Point 2"),
  );
  // So close together one family or two may not be found, but the machines are there.
  await expect(turned(page)).toBeEnabled({ timeout: 90_000 });
});

test("keeps points in the address, and lets no nonsense in", async ({ page }) => {
  const nine = "-58_-20*-30_-19*-3_-17*25_-16*50_-14*38_8*12_18*-22_14*-45_-2";
  await open(page, `#points=${nine}`);
  await expect(point(page, 9)).toHaveAccessibleName("Point 9 of 9, -45 across and -2 up");
  for (const nonsense of ["1_1", nine.replace("50_", "900_"), nine.replace("-30_-19", "-58_-20")]) {
    await page.goto(`/labs/nine-points#points=${nonsense}`);
    await expect(point(page, 9)).not.toHaveAccessibleName("Point 9 of 9, -45 across and -2 up");
    await expect(said(page)).toHaveText(STEP, { timeout: 90_000 });
  }
});

test("counts from nothing, each round more, until no more come", async ({ page }) => {
  await open(page);
  await button(page, "Count from nothing").click();
  await expect(hud(page)).toContainText(/families known/i);
  // The number of answers doubles at first, as long as few are known.
  await expect(page.getByText(/2 → 4 → 8 → 16/)).toBeVisible({ timeout: 60_000 });
  // Other points are not held up by it, and are found with what the page comes with.
  await button(page, "A bean").click();
  await ready(page);
  await expect(said(page)).toHaveText(/^73 families/);
});

test("saves the parts at their size", async ({ page }) => {
  await open(page);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Save the parts").click(),
  ]);
  expect(download.suggestedFilename()).toBe("nine-points-parts.svg");
  const drawing: string[] = [];
  for await (const part of (await download.createReadStream()).setEncoding("utf8"))
    drawing.push(part as string);
  for (const part of ["Base", "First arm", "Plate", "Second arm"])
    expect(drawing.join("")).toContain(`<title>${part}</title>`);
  expect(drawing.join("")).toMatch(/<svg[^>]+width="[\d.]+mm"/);
});

test("without motion the path is there at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(turned(page)).toHaveValue("100");
  await button(page, "Turn it").click();
  await expect(turned(page)).toHaveValue("0");
  await expect(button(page, "Turn it")).toBeVisible();
});
