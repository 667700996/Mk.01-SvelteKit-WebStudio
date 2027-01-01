import { expect, test, type Page } from "@playwright/test";
import { inks, moved } from "./still";

// One Cut finds how to fold a sheet so that one straight cut frees a word, and does it.
test.describe.configure({ timeout: 150_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const hud = (page: Page) => page.locator(".hud");
const reading = async (page: Page, name: string) => {
  const row = page.locator(".telemetry dl > div").filter({ hasText: name });
  return Number.parseFloat((await row.locator("dd").innerText()).replaceAll(",", ""));
};
const freed = (what: string) =>
  new RegExp(
    `^\\d+ facets fold flat\\. One straight cut through \\d+ layers frees ${what}, with nothing left of it uncut\\.$`,
  );
const open = async (page: Page, hash: string, what: string) => {
  await page.goto(`/labs/one-cut#${hash}`);
  await expect(said(page)).toHaveText(freed(what), { timeout: 90_000 });
  // The way there takes a moment longer than the folds.
  await expect(page.getByRole("button", { name: /^(Fold and cut|Pause)$/ })).toHaveAttribute(
    "aria-disabled",
    "false",
  );
};
const turnTo = (page: Page, time: number) =>
  page.getByRole("slider", { name: "The sheet is" }).fill(String(time));
const corner = (page: Page, n: number) => page.getByRole("button", { name: `Corner ${n} of` });

test("folds a word flat, cuts once, and opens it", async ({ page }) => {
  await open(page, "word=FOLD", "“FOLD”");
  expect(await reading(page, "Facets")).toBeGreaterThan(50);
  expect(await reading(page, "Layers under the knife")).toBeGreaterThan(10);
  expect(await reading(page, "Outline to one cut")).toBeGreaterThan(5);
  // It runs by itself, until somebody takes the slider.
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  for (const [time, name] of [
    [0.3, "30 % folded"],
    [0.7, "70 % folded"],
    [1, "folded"],
    [1.3, "cutting"],
    [2, "cut"],
    [2.5, "50 % open"],
    [3, "open"],
  ] as const) {
    await turnTo(page, time);
    await expect(hud(page)).toContainText(new RegExp(`creases / ${name}`, "i"));
    // However it is drawn, some of the print is always to be seen.
    await expect.poll(async () => (await inks(page)).blue).toBeGreaterThan(200);
  }
  // The knife stands on top of what it cuts. It is the only black thing there, besides what is written.
  await page.emulateMedia({ colorScheme: "light" });
  await turnTo(page, 1);
  const { black } = await inks(page);
  await turnTo(page, 1.5);
  await expect.poll(async () => (await inks(page)).black).toBeGreaterThan(black + 150);
  await expect(page.getByRole("button", { name: "Fold and cut" })).toBeVisible();
  // Open, the letters stand out from the sheet. Flat, they are still in it.
  const changed = await moved(page, async () => {
    await turnTo(page, 0);
    await expect(hud(page)).toContainText(/flat/i);
  });
  expect(changed).toBeGreaterThan(2000);
});

test("a new word is a new sheet, and a blank one is none", async ({ page }) => {
  await open(page, "word=T", "“T”");
  await page.getByLabel("Word", { exact: true }).fill("빛");
  await expect(said(page)).toHaveText(freed("“빛”"), { timeout: 90_000 });
  await page.getByLabel("Word", { exact: true }).fill("  ");
  await expect(said(page)).toHaveText("Type a word to cut it out.");
  for (const name of ["Fold and cut", "Save the folds"])
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-disabled", "true");
});

test("cuts nothing where it has found no folds", async ({ page }) => {
  await page.goto("/labs/one-cut#word=EXTRA");
  await expect(said(page)).toHaveText("No folds were found for “EXTRA”.", { timeout: 90_000 });
  await expect(page.getByLabel("The sheet is")).toBeDisabled();
  for (const name of ["Fold and cut", "Save the folds"])
    await expect(page.getByRole("button", { name })).toHaveAttribute("aria-disabled", "true");
  // Another word is not held back by it.
  await page.getByLabel("Word", { exact: true }).fill("T");
  await expect(said(page)).toHaveText(freed("“T”"), { timeout: 90_000 });
  await expect(page.getByLabel("The sheet is")).toBeEnabled();
});

test("saves the folds as a drawing with mountains, valleys and the outline", async ({ page }) => {
  await open(page, "word=T", "“T”");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Save the folds" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("T-one-cut.svg");
  const drawing: string[] = [];
  for await (const part of (await download.createReadStream()).setEncoding("utf8"))
    drawing.push(part as string);
  for (const part of ["<title>T</title>", "#b3261e", "#1c4fa3", "fold towards you"])
    expect(drawing.join("")).toContain(part);
});

test("an outline of one's own can be changed with the keyboard, and the folds follow", async ({
  page,
}) => {
  await open(page, "outline", "the outline");
  await expect(corner(page, 10)).toBeVisible();
  const facets = await reading(page, "Facets");
  await corner(page, 1).focus();
  await page.keyboard.press("Shift+ArrowRight");
  await expect(corner(page, 1)).toHaveAccessibleName(/14 across and 21.5 up/);
  await expect.poll(() => reading(page, "Facets")).not.toBe(facets);
  await expect(said(page)).toHaveText(freed("the outline"));
  await page.keyboard.press("Delete");
  await expect(corner(page, 9)).toHaveAccessibleName(/^Corner 9 of 9/);
  // Whoever takes away the last corner goes on from the one before it.
  await corner(page, 9).focus();
  await page.keyboard.press("Delete");
  await expect(corner(page, 8)).toBeFocused();
  await page.getByRole("button", { name: "Add a corner" }).click();
  await expect(corner(page, 9)).toBeVisible();
  // The corners are part of the flat sheet. Once it moves, they are gone.
  await turnTo(page, 1);
  await expect(corner(page, 1)).toHaveCount(0);
});

test("a corner can be pulled, and says when it is pulled too far", async ({ page }) => {
  await open(page, "outline", "the outline");
  const box = (await corner(page, 1).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 20, y + 12, { steps: 4 });
  await expect(corner(page, 1)).not.toHaveAccessibleName(/12 across and 21.5 up/);
  const other = (await corner(page, 6).boundingBox())!;
  await page.mouse.move(other.x + other.width / 2, other.y + other.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(said(page)).toHaveText("Two edges cross, or nearly touch.");
  await page.getByRole("button", { name: "Fish" }).click();
  await expect(said(page)).toHaveText(freed("the outline"));
});

test("keeps an outline in the address, and lets no nonsense in", async ({ page }) => {
  await open(page, "outline", "the outline");
  await corner(page, 1).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#outline=12.5_21.5-/);
  await page.reload();
  await expect(corner(page, 1)).toHaveAccessibleName(/12.5 across and 21.5 up/);
  await page.goto("/labs/one-cut#outline=4_4-20_4-12_20");
  await expect(corner(page, 3)).toHaveAccessibleName(/Corner 3 of 3, 12 across and 20 up/);
  for (const nonsense of ["1_1-2", "4_4-20_4-12_900", "a_b-c_d-e_f"]) {
    await page.goto(`/labs/one-cut#outline=${nonsense}`);
    await expect(corner(page, 1)).toHaveAccessibleName(/Corner 1 of 10, 12 across and 21.5 up/);
  }
});

test("goes back to the word, and takes the address along", async ({ page }) => {
  await open(page, "outline", "the outline");
  await page.getByRole("radio", { name: "A word" }).check();
  await expect(page).not.toHaveURL(/outline/);
  await expect(said(page)).toHaveText(freed("“LIGHT”"), { timeout: 90_000 });
  await page.getByRole("radio", { name: "An outline" }).check();
  await expect(page).toHaveURL(/#outline$/);
  await expect(corner(page, 1)).toBeVisible();
});

test("without motion it goes from act to act", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "word=T", "“T”");
  await expect(hud(page)).toContainText(/open/i);
  const step = page.getByRole("button", { name: "Fold and cut" });
  for (const name of ["flat", "folded", "cut", "open"]) {
    await step.click();
    await expect(hud(page)).toContainText(new RegExp(`/ ${name}\\b`, "i"));
  }
});
