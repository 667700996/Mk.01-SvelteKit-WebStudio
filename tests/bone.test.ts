import { expect, test, type Page } from "@playwright/test";

// A word that carries a weight: grown, moved, saved, and proved.
test.describe.configure({ timeout: 120_000 });

const weight = (page: Page) => page.getByRole("button", { name: /^Weight, / });
const holds = (page: Page) => page.getByText(/^Holds [\d.]+ kg \/ sags [\d.]+ mm$/);
const grown = (page: Page) => expect(holds(page)).toBeVisible({ timeout: 80_000 });
const fact = async (page: Page, name: string) =>
  parseFloat(
    await page
      .locator("dl > div", { has: page.getByText(name, { exact: true }) })
      .locator("dd")
      .innerText(),
  );

test("bone grows, holds what it should, and both proofs arrive", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto("/labs/bone-script");
  await expect(page.getByText(/^Growing \/ round \d+ of \d+$/)).toBeVisible({ timeout: 30_000 });
  await grown(page);
  const sag = parseFloat((await holds(page).innerText()).split(/sags/i)[1]);
  expect(sag).toBeLessThanOrEqual(0.5);
  await expect(
    page.getByText(/^Solved on two grids, .* it sags 0\.\d\d mm and 0\.\d\d mm/),
  ).toBeVisible({ timeout: 60_000 });
  const [bone, least] = [await fact(page, "Bone"), await fact(page, "At least")];
  expect(least).toBeGreaterThan(0.3 * bone);
  expect(least).toBeLessThan(bone);
  expect(problems).toEqual([]);
});

test("the weight moves by keys, by hand and by a click, and bone follows", async ({
  page,
  isMobile,
}) => {
  await page.goto("/labs/bone-script");
  await expect(weight(page)).toBeVisible({ timeout: 30_000 });
  await expect(weight(page)).toHaveAccessibleName("Weight, 246 mm across, 44 mm up");
  await weight(page).focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Shift+ArrowUp");
  await expect(weight(page)).toHaveAccessibleName("Weight, 242 mm across, 60 mm up");
  await expect(page.getByText(/^Growing \/ round/)).toBeVisible();

  const foot = page.getByRole("button", { name: /^Second foot/ });
  await foot.focus();
  await page.keyboard.press("ArrowRight");
  await expect(foot).toHaveAccessibleName("Second foot, 10 mm across, 144 mm up");
  // Feet that stand elsewhere belong to none of the three.
  await expect(page.getByRole("radio", { name: "Wall" })).not.toBeChecked();

  const stage = page.locator("canvas").first();
  if (!isMobile) {
    const box = (await weight(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x - 60, box.y + box.height / 2 - 40, { steps: 6 });
    await page.mouse.up();
    await expect(weight(page)).not.toHaveAccessibleName(/^Weight, 242 mm/);
  }
  const { width, height } = (await stage.boundingBox())!;
  await stage.click({ position: { x: width / 2, y: height * 0.25 } });
  await expect(weight(page)).toHaveAccessibleName(/^Weight, 1(2|3)\d mm across, 1\d\d mm up/);
  await grown(page);
});

test("the outline is saved as one shape of a real size", async ({ page }) => {
  await page.goto("/labs/bone-script");
  await grown(page);
  await page.evaluate(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = (file: Blob) => create(Object.assign(window, { file }).file);
  });
  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as SVG" }).click();
  expect((await saved).suggestedFilename()).toBe("mk01-bone-script.svg");
  const svg = await page.evaluate(() => (window as unknown as { file: Blob }).file.text());
  expect(svg).toMatch(
    /^<svg [^>]+ width="2[45]\d\.\d\dmm" height="1[3-6]\d\.\d\dmm" [^>]+><path fill-rule="evenodd" d="M[MLZ\d. -]+"\/><\/svg>\n$/,
  );
});

test("a wish that no sheet can grant is answered with the least that one can", async ({ page }) => {
  await page.goto("/labs/bone-script");
  await expect(weight(page)).toBeVisible({ timeout: 30_000 });
  await page.getByLabel("Weight", { exact: true }).fill("12");
  await page.getByLabel("It may sag").fill("0.2");
  // Two feet close together give a long arm little to hold on to.
  await page.getByRole("button", { name: /^Second foot/ }).focus();
  for (let i = 0; i < 7; i++) await page.keyboard.press("Shift+ArrowDown");
  await expect(page.getByText(/^Even a solid sheet would sag \d\.\d\d mm here/)).toBeVisible({
    timeout: 60_000,
  });
  await grown(page);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText(/^Even a solid sheet/)).toHaveCount(0, { timeout: 60_000 });
});
