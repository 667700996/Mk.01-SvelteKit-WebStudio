import { expect, test, type Page } from "@playwright/test";
import { entry } from "./page";
import { moved } from "./still";

// Hang True casts letters of gel as something else, so that their weight pulls them right.
test.describe.configure({ timeout: 150_000 });

const hud = (page: Page) => page.locator(".hud");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const millimetres = async (page: Page) => parseFloat(await entry(page, "Off the word").innerText());
/** Out of sight nothing moves. */
const still = async (page: Page) => {
  await page.locator(".stage").scrollIntoViewIfNeeded();
  await expect(hud(page)).toContainText(/mm off \/ still/i, { timeout: 120_000 });
};
const swings = (page: Page) => expect(hud(page)).toContainText(/swinging/i);
/** Without the swinging it is sooner over, and software that draws two pictures a second keeps up. */
const calm = (page: Page) => page.emulateMedia({ reducedMotion: "reduce" });
const open = async (page: Page, word: string) => {
  await calm(page);
  await page.goto(`/labs/hang-true#word=${encodeURIComponent(word)}`);
  await still(page);
};

test("letters fall out of their moulds and come to rest as the word", async ({ page }) => {
  await page.goto("/labs/hang-true#word=TL");
  await swings(page);
  // The foot of an L has far to fall.
  expect(await millimetres(page)).toBeGreaterThan(10);
  await calm(page);
  await still(page);
  expect(await millimetres(page)).toBeLessThan(0.15);
  await expect(page.locator(".stage [aria-live]")).toHaveText(
    /^“TL” hangs still, 0\.[01] millimetres off at most\.$/,
  );
  await expect(
    page.getByText(/The mould of L is up to [5-7]\d mm away from the letter\./),
  ).toBeVisible();
  // What was found is there for the other labs.
  await page.getByRole("link", { name: "Labs", exact: true }).first().click();
  await expect(
    page.locator(".bench").getByRole("listitem").filter({ hasText: "Hang True" }),
  ).toContainText(/Cast up to [5-7]\d mm off, and its own weight pulls it into the word/);
});

test("the word is right on Earth, and nowhere else", async ({ page }) => {
  await open(page, "T");
  await button(page, "No weight").click();
  await still(page);
  // Without any weight it is its own mould.
  await expect(entry(page, "Off the word")).toHaveText(
    await entry(page, "Mould off by").innerText(),
  );
  await expect(entry(page, "On the rail")).toHaveText("0.0 N");
  await expect(page.getByText("only there does it read right")).toBeVisible();
  await button(page, "Jupiter").click();
  await still(page);
  expect(await millimetres(page)).toBeGreaterThan(4);
  await button(page, "Earth").click();
  await still(page);
  expect(await millimetres(page)).toBeLessThan(0.15);
});

test("cast as it reads, it sags", async ({ page }) => {
  await open(page, "L");
  const sags = await moved(page, async () => {
    await page.getByRole("radio", { name: "As it reads" }).check({ force: true });
    await still(page);
  });
  expect(sags).toBeGreaterThan(2000);
  expect(await millimetres(page)).toBeGreaterThan(30);
  await button(page, "Reset").click();
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("JELLY");
});

test("a letter can be pulled by hand and by keyboard, and comes back", async ({ page }) => {
  await open(page, "I");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const handle = page.getByRole("button", { name: "I, piece 1 of 1" });
  const box = (await handle.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y + 10, { steps: 6 });
  await expect.poll(() => millimetres(page), { timeout: 60_000 }).toBeGreaterThan(10);
  await page.mouse.up();
  await calm(page);
  await still(page);
  expect(await millimetres(page)).toBeLessThan(0.15);

  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await swings(page);
  await still(page);
  expect(await millimetres(page)).toBeLessThan(0.15);
});

test("a gel too soft for its own mould is made firmer, and the page says so", async ({ page }) => {
  await open(page, "F");
  const firmer = page.getByText("In so soft a gel F would fall over, or go through itself");
  await expect(firmer).toBeVisible();
  await expect(firmer).toContainText(/It is firmer there: \d+ kPa\./);
  await page.getByLabel("Stiffness, at least").fill("200");
  await expect(hud(page)).toContainText(/casting/i);
  await still(page);
  await expect(page.getByText(/In so soft a gel/)).toHaveCount(0);
});

test("without a word there is nothing but the rail, and the page says what to do", async ({
  page,
}) => {
  await open(page, "I");
  await page.getByLabel("Word", { exact: true }).fill("");
  await expect(hud(page)).toContainText("Gel / none");
  await expect(page.locator(".stage [aria-live]")).toHaveText("Type a word to cast it.");
  await expect(page.getByText("Type a word, and the page works out how to cast it.")).toBeVisible();
  await expect(button(page, "Save mould")).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByRole("button", { name: /piece/ })).toHaveCount(0);
});

test("straight polarisers leave out what is pulled aslant", async ({ page }) => {
  await open(page, "V");
  const other = await moved(page, () =>
    page.getByRole("radio", { name: "Straight" }).check({ force: true }),
  );
  expect(other).toBeGreaterThan(1000);
  await expect(page.getByText("The bands without any are where it runs aslant.")).toBeVisible();
});

test("a letter that would fall over sideways in another place is named", async ({ page }) => {
  await open(page, "L");
  await still(page);
  const says = page.getByText("In truth L would turn aside here and fall over.");
  await expect(says).toHaveCount(0);
  await button(page, "Jupiter").click();
  await still(page);
  await expect(says).toBeVisible();
  await button(page, "Earth").click();
  await expect(says).toHaveCount(0);
});

test("a mould that is lost on the way can be asked for again", async ({ page }) => {
  await open(page, "S");
  const canvas = page.locator(".stage canvas");
  const lose = await canvas.evaluateHandle(
    (it: HTMLCanvasElement) => it.getContext("webgl2")!.getExtension("WEBGL_lose_context")!,
  );
  await button(page, "Save mould of S").click();
  await expect(button(page, "Working it out")).toBeVisible();
  await lose.evaluate((extension) => extension.loseContext());
  await expect(page.getByText("For S that came to nothing.")).toBeVisible();
  await lose.evaluate((extension) => extension.restoreContext());
  await still(page);
  await expect(button(page, "Save mould of S")).toHaveAttribute("aria-disabled", "false");
});

test("both halves of a mould can be saved for a printer", async ({ page }) => {
  // A letter that hangs in several parts has a mould for each of them.
  await open(page, "추");
  await expect(button(page, "Save mould of 추, part 1 of 3")).toBeVisible();
  await page.getByRole("button", { name: "추, piece 3 of 3" }).focus();
  await expect(button(page, "Save mould of 추, part 3 of 3")).toBeVisible();
  // Two letters that are alike are two letters, and no parts of one. Its name has room on the button.
  await open(page, "II");
  await page.getByRole("button", { name: "I, piece 2 of 2" }).focus();
  const save = button(page, "Save mould of I, letter 2");
  expect(await save.evaluate((it) => it.scrollWidth - it.clientWidth)).toBeLessThanOrEqual(0);
  await open(page, "I");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    button(page, "Save mould of I").click(),
  ]);
  expect(file.suggestedFilename()).toBe("I-1-mould-24kPa.stl");
  let bytes = "";
  for await (const part of (await file.createReadStream()).setEncoding("latin1"))
    bytes += part as string;
  const faces = [80, 81, 82, 83].reduce((sum, at, i) => sum + bytes.charCodeAt(at) * 256 ** i, 0);
  expect(faces).toBeGreaterThan(100);
  expect(bytes.length).toBe(84 + 50 * faces);
  // Both halves are in it, and the page says for which gel.
  expect(faces % 2).toBe(0);
  await expect(page.getByText("Saved I, for a gel of 24 kPa.")).toBeVisible();
});
