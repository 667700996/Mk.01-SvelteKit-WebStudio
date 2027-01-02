import { expect, test, type Page } from "@playwright/test";
import { entry } from "./page";
import { inks, moved } from "./still";

// Nine Points finds all machines of four bars whose pen goes through nine points, and runs them.
test.describe.configure({ timeout: 150_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const hud = (page: Page) => page.locator(".hud");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const point = (page: Page, n: number) => page.getByRole("button", { name: `Point ${n} of 9` });
const stages = (page: Page) =>
  page.getByRole("group", { name: "Machines that" }).getByRole("radio");
const turned = (page: Page) => page.getByRole("slider", { name: "Turned" });
/** Everything there is has been found for the points as they are now. */
const ready = async (page: Page) => {
  await expect(entry(page, "Families found")).toHaveText("1,442 / 1,442", { timeout: 90_000 });
  await expect(turned(page)).toBeEnabled();
};
const open = async (page: Page, hash = "") => {
  await page.goto(`/labs/nine-points${hash}`);
  await ready(page);
};
/** A motor can drive four of them. In one of those the parts are in each other's way. */
const STEP =
  "84 families of machines can exist for these points. 49 meet all nine in one go. 21 in their order. A motor can drive 4 of those, and 3 can be built.";
/** None of these goes past the points in their order and has a crank. */
const DROP =
  "67 families of machines can exist for these points. 33 meet all nine in one go. 4 in their order. No motor can drive any of those.";

test("finds all machines for nine points, and runs the best of them", async ({ page }) => {
  await open(page);
  await expect(said(page)).toHaveText(STEP);
  await expect(hud(page)).toContainText(/machine 1 of 3/i);
  await expect(stages(page)).toHaveCount(5);
  await expect(stages(page).last()).toBeChecked();
  // So near to the points that only its power is worth writing down.
  await expect(entry(page, "Pen off the points")).toHaveText(/^10⁻[⁰¹²³⁴-⁹]+ mm$/);
  await expect(entry(page, "Arms that go round")).toHaveText("1");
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
  await expect(entry(page, "Pen off the points")).toHaveText("--");
});

test("three machines draw one path", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await turned(page).fill("30");
  for (const name of ["A", "B", "C"]) {
    await page.getByRole("radio", { name, exact: true }).check({ force: true });
    await expect(entry(page, "Pen off the points")).toHaveText(/^10⁻/);
  }
  const more = await moved(page, () =>
    page.getByRole("radio", { name: "All", exact: true }).check({ force: true }),
  );
  expect(more).toBeGreaterThan(1000);
  await expect(page.getByText("Three machines, and one path")).toBeVisible();
});

test("points give way until a machine can be built, and the address knows", async ({ page }) => {
  await open(page);
  await button(page, "A drop").click();
  await expect(said(page)).toHaveText(DROP, { timeout: 90_000 });
  await ready(page);
  await expect(button(page, "Let the points give way")).toHaveAttribute("aria-disabled", "false");
  await button(page, "Let the points give way").click();
  await expect(page.getByText(/^The points have moved by 0\.\d\d mm at most/)).toBeVisible({
    timeout: 90_000,
  });
  await expect(said(page)).toHaveText(/and [1-9] can be built\.$/);
  await expect(page).toHaveURL(/#points=-?\d+(\.\d{1,2})?_-?\d+(\.\d{1,2})?\*/);
  const name = await point(page, 1).getAttribute("aria-label");
  await page.reload();
  await ready(page);
  await expect(point(page, 1)).toHaveAccessibleName(name!);
  await expect(said(page)).toHaveText(/and [1-9] can be built\.$/);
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
    await expect(page).not.toHaveURL(/points=/);
  }
});

test("counts from nothing, each round more, until no more come", async ({ page }) => {
  await open(page);
  await button(page, "Count from nothing").click();
  await expect(hud(page)).toContainText(/families known/i);
  // The number of answers doubles at first, as long as few are known.
  await expect(page.getByText(/2 → 4 → 8 → 16/)).toBeVisible({ timeout: 60_000 });
  // Every answer is a dot, and they are all over the paper long before there is a machine.
  await expect.poll(async () => (await inks(page)).blue, { timeout: 60_000 }).toBeGreaterThan(150);
  await button(page, "Stop counting").click();
  await ready(page);
  await expect(said(page)).toHaveText(STEP);
  await button(page, "Count from nothing").click();
  await expect(button(page, "Stop counting")).toBeVisible();
  // Other points are not held up by it, and are found with what the page comes with.
  await button(page, "A bean").click();
  await ready(page);
  await expect(said(page)).toHaveText(/^73 families/);

  // A point that was moved a moment ago would have been searched for by now.
  await point(page, 3).press("ArrowUp");
  await button(page, "Count from nothing").click();
  await page.waitForTimeout(1200);
  await expect(button(page, "Stop counting")).toBeVisible();
  // And nobody knows yet how many there are.
  for (const count of await stages(page).locator("xpath=../span[last()]").allInnerTexts())
    expect(count).toBe("--");
});

test("says that nothing could be loaded, and can still count", async ({ page }) => {
  await page.route(/known.*\.answers/, (route) => route.abort());
  await page.goto("/labs/nine-points");
  await expect(said(page)).toHaveText("The search has failed.");
  await expect(hud(page)).toContainText(/nothing loaded/i);
  await expect(stages(page).first().locator("xpath=../span[last()]")).toHaveText("--");
  await button(page, "Count from nothing").click();
  await expect(hud(page)).toContainText(/families known/i);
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

test("without motion, every number and handle stays with its point", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const places = () =>
    page
      .getByRole("button", { name: /^Point \d of 9/ })
      .evaluateAll((all) =>
        all.map((each) =>
          [...each.getAttribute("aria-label")!.matchAll(/-?[\d.]+(?= )/g)].map(Number),
        ),
      );
  // The camera has gone back to take in the whole machine, and the handles have to go with it. What is
  // under the middle of a handle is the point itself, so whoever takes it there does not pull at all.
  const before = await places();
  for (const n of [1, 5, 9]) {
    const box = (await point(page, n).boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 0.4, y);
    await page.mouse.up();
  }
  const after = await places();
  before.flat().forEach((v, i) => expect(Math.abs(after.flat()[i] - v)).toBeLessThanOrEqual(1));
});

test("says nothing of machines while a point is in the hand", async ({ page }) => {
  await open(page);
  const box = (await point(page, 7).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 8, y + 6, { steps: 4 });
  await expect(hud(page)).toContainText(/let go to search/i);
  await expect(page.getByText(/of those that were there still go(es)? along/)).toBeVisible();
  await expect(page.getByText(/No machine/)).toHaveCount(0);
  for (const count of await stages(page).locator("xpath=../span[last()]").allInnerTexts())
    expect(count).toBe("--");
  await page.mouse.up();
  await ready(page);
  await expect(hud(page)).toContainText(/machine 1 of/i);
});

test("points at the edge may give way a little farther, and are still there after a reload", async ({
  page,
}) => {
  const edge = "108_1.5*96.5_52*22.5_68*-62.5_68*-108_24.5*-108_-30*-61.5_-67.5*22.5_-68*95_-52.5";
  await open(page, `#points=${edge}`);
  await button(page, "Let the points give way").click();
  await expect(page.getByText(/^The points have moved by \d\.\d\d mm at most/)).toBeVisible({
    timeout: 90_000,
  });
  await ready(page);
  const names = () =>
    page
      .getByRole("button", { name: /^Point \d of 9/ })
      .evaluateAll((all) => all.map((one) => one.getAttribute("aria-label")));
  const before = await names();
  expect(before.join()).not.toContain("Point 1 of 9, 108 across");
  await page.reload();
  await ready(page);
  expect(await names()).toEqual(before);

  // An arrow key moves it one way and leaves the other number alone.
  const [, across, up] = /, (-?[\d.]+) across and (-?[\d.]+) up/.exec(before[6]!)!;
  await point(page, 7).press("ArrowRight");
  await expect(point(page, 7)).toHaveAccessibleName(
    `Point 7 of 9, ${Math.round(2 * (Number(across) + 1)) / 2} across and ${up} up`,
  );
});

test("says so when no points close by will do", async ({ page }) => {
  // To and fro: no path goes like that.
  const points = Array.from({ length: 9 }, (_, i) =>
    [(i % 2 ? -70 : 70) + i, (i % 3) * 30 - 30 + i].join("_"),
  );
  await open(page, `#points=${points.join("*")}`);
  await button(page, "Let the points give way").click();
  await expect(page.getByText(/^From 2,000 starts, none led to points close by/)).toBeVisible({
    timeout: 90_000,
  });
});

test("anything that is chosen can be put back", async ({ page }) => {
  await open(page);
  await expect(button(page, "Reset")).toBeDisabled();
  await stages(page).nth(1).check({ force: true });
  await button(page, "Reset").click();
  await expect(stages(page).last()).toBeChecked({ timeout: 90_000 });
  await expect(button(page, "Reset")).toBeDisabled();
});

test("other points do not wait for those that give way", async ({ page }) => {
  await open(page);
  await button(page, "A drop").click();
  await expect(said(page)).toHaveText(DROP, { timeout: 90_000 });
  await button(page, "Let the points give way").click();
  await button(page, "A heart").click();
  await expect(said(page)).toHaveText(/^42 families/, { timeout: 90_000 });
  await expect(hud(page)).toContainText(/machine 1 of 1/i);
  await expect(page.getByText(/points have moved/)).toHaveCount(0);
  await button(page, "A drop").click();
  await expect(said(page)).toHaveText(DROP, { timeout: 90_000 });
  await expect(button(page, "Let the points give way")).toHaveAttribute("aria-disabled", "false");
});

test("the plain way comes upon most of them, and cannot say what it missed", async ({ page }) => {
  await open(page);
  await button(page, "Try the plain way").click();
  await expect(page.getByText(/starts? so far:\s+\d+ of the 84 families/)).toBeVisible();
  await expect(page.getByText(/It missed \d+, and it has no way to know\./)).toBeVisible({
    timeout: 120_000,
  });
  await button(page, "Put it away").click();
  await expect(page.getByText(/so far:/)).toHaveCount(0);
});

test("points by lot come from a machine, and a machine can be built for them", async ({ page }) => {
  await open(page);
  await button(page, "By lot").click();
  await expect(page.getByText(/^A machine was made up by lot/)).toBeVisible();
  await expect(said(page)).toHaveText(/and [1-9] can be built\.$/, { timeout: 90_000 });
  await expect(button(page, "By lot")).toHaveAttribute("aria-pressed", "true");
  await button(page, "A bean").click();
  await expect(page.getByText(/^A machine was made up by lot/)).toHaveCount(0);
});

test("says so when not all families can be followed to the points", async ({ page }) => {
  // Nine points on one line ask nothing of the plate, and no family arrives.
  const line = Array.from({ length: 9 }, (_, i) => `${20 * i - 80}_0`).join("*");
  await page.goto(`/labs/nine-points#points=${line}`);
  await expect(said(page)).toHaveText(/could not be followed to these points\.$/, {
    timeout: 120_000,
  });
  await expect(said(page)).not.toContainText("No machine of four bars can exist");
  await expect(page.getByText(/^Only [\d,]+ of 1,442 families could be followed/)).toBeVisible();
});
