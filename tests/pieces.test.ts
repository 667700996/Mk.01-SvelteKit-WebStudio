import { expect, test, type Page } from "@playwright/test";

/** Six searches at once, on whatever machine this is. */
test.describe.configure({ timeout: 180_000 });

const KINDS = ["Gas", "Glass", "Cams", "Sound", "Cells", "Solid"];
const poster = (page: Page, kind: string) =>
  page
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: new RegExp(`^${kind}`) }) });
const plate = (page: Page, kind: string) =>
  page.getByRole("button", { name: `${kind}: let it happen` });
async function open(page: Page, word = "SUN") {
  await page.goto(`/labs/pieces#word=${word}`);
  await expect(page.getByText(`Six causes of “${word}”.`)).toBeVisible({ timeout: 120_000 });
}
async function saved(page: Page, kind: string) {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: `Save poster of ${kind}` }).click(),
  ]);
  return { name: download.suggestedFilename(), path: await download.path() };
}
const input = (page: Page) => page.locator("input[type=file]");
/** Hands the page the file it got last once more, with one bit of this chunk changed. */
const bend = (page: Page, chunk: string) =>
  input(page).evaluate(async (field: HTMLInputElement, chunk) => {
    const bytes = new Uint8Array(await (window as unknown as { held: File }).held.arrayBuffer());
    const at = new TextDecoder("latin1").decode(bytes).indexOf(chunk) + 40;
    bytes[at] ^= 1;
    const hand = new DataTransfer();
    hand.items.add(new File([bytes], "bent.png", { type: "image/png" }));
    field.files = hand.files;
    field.dispatchEvent(new Event("change", { bubbles: true }));
  }, chunk);

test("six posters are made, and each of them turns into the word", async ({ page }) => {
  const spoken = /^Reads “SUN”, \d+% like what was asked for$/;
  const verdict = (kind: string) => poster(page, kind).locator("[aria-live]");
  await page.addInitScript(() => {
    const said: string[] = ((window as unknown as { said: string[] }).said = []);
    new MutationObserver(() => {
      const text = document.querySelector("article [aria-live]")?.textContent ?? "";
      if (text !== (said.at(-1) ?? "")) said.push(text);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  await page.goto("/labs/pieces#word=SUN");
  // The first shows by itself what a poster does, once, and then says nothing again. It does not
  // wait for anybody to look, so all that it says is written down.
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
  await expect(async () => expect((await said()).at(-1)).toBe("")).toPass({ timeout: 120_000 });
  expect((await said()).filter((text) => spoken.test(text))).toHaveLength(1);
  await expect(page.getByText("Six causes of “SUN”.")).toBeVisible({ timeout: 120_000 });
  for (const kind of KINDS) {
    await expect(verdict(kind)).toHaveText("");
    await plate(page, kind).click();
    await expect(verdict(kind)).toHaveText(spoken, { timeout: 60_000 });
  }
  // And back, in the middle of it.
  await plate(page, "Glass").click();
  await expect(plate(page, "Glass")).toHaveAttribute("aria-pressed", "false");
  await expect(poster(page, "Glass").locator("[aria-live]")).toHaveText("");
});

test("a poster is a file that holds its cause, and a changed one is refused", async ({ page }) => {
  await open(page);
  const { name, path } = await saved(page, "Cells");
  expect(name).toMatch(/^life-[0-9a-f]{8}\.png$/);
  await page.getByRole("button", { name: "Hello", exact: true }).click();

  await input(page).evaluate((field) =>
    field.addEventListener(
      "change",
      () => ((window as unknown as { held: File }).held = (field as HTMLInputElement).files![0]),
      { capture: true, once: true },
    ),
  );
  await input(page).setInputFiles(path);
  const opened = page.getByRole("region", { name: "Open a piece" });
  await expect(opened.getByRole("article")).toContainText(name.slice(5, 13), { timeout: 60_000 });
  await opened.getByRole("button", { name: "Cells: let it happen" }).click();
  await expect(opened.locator("article [aria-live]")).toHaveText("Reads “SUN”", {
    timeout: 30_000,
  });

  // Nobody is told, not by the name and not by the file.
  const says = await page.evaluate(() => (window as unknown as { held: File }).held.text());
  expect(says).not.toContain("SUN");
  // Neither the cause nor the picture around it may have changed.
  for (const chunk of ["caUS", "IDAT"]) {
    await bend(page, chunk);
    await expect(opened.getByRole("status")).toHaveText(/This piece is damaged/);
    await expect(opened.getByRole("article")).toHaveCount(0);
  }
  const buffer = await page.screenshot({ clip: { x: 0, y: 0, width: 9, height: 9 } });
  await input(page).setInputFiles({ name: "other.png", mimeType: "image/png", buffer });
  await expect(opened.getByRole("status")).toHaveText(/There is no cause in this file/);
});

test("what is kept is still on the shelf after a reload", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Keep Glass" }).click();
  await expect(page.getByRole("button", { name: "On the shelf Glass" })).toBeVisible();
  await page.goto("/labs/pieces#word=");
  const shelf = page.getByRole("region", { name: "Open a piece" });
  await shelf.getByRole("button", { name: /^Glass/ }).click();
  await expect(shelf.getByRole("article")).toContainText("A pane of glass", { timeout: 60_000 });
  await shelf.getByRole("button", { name: /^Take Glass .* off the shelf$/ }).click();
  await expect(shelf).toContainText("Empty.");
});

test("a sound gets over a lot, and a gas gets over nothing", async ({ page }) => {
  await open(page);
  for (const [kind, ends] of [
    ["Sound", /^It can be read up to degree [3-7]\.$/],
    ["Gas", "The least damage there is, and it cannot be read."],
  ] as const) {
    await page.getByRole("button", { name: `Damage ${kind}` }).click();
    await expect(poster(page, kind).getByText(ends)).toBeVisible({ timeout: 90_000 });
  }
  const slider = poster(page, "Sound").getByRole("slider", { name: "Damage" });
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", "Degree 1");
  await expect(poster(page, "Sound").locator("[aria-live=polite]")).toHaveText(
    /^Noise, 40 dB below the sound\. Reads “SUN”, \d+% like what it was$/,
  );
});

test("damage may be asked for before it has been read", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page);
  await page.getByRole("button", { name: "Damage Cams" }).press("Enter");
  // The button is gone, and the slider that came for it has the focus.
  const slider = poster(page, "Cams").getByRole("slider", { name: "Damage" });
  await expect(slider).toBeFocused();
  await page.keyboard.press("End");
  await expect(poster(page, "Cams").locator("[aria-live=polite]")).toHaveText(
    /^The rims of the cams are bent, by up to 10,000 µm\. Reads “.*”, \d+% like what it was$/,
    { timeout: 90_000 },
  );
  expect(problems).toEqual([]);
});

test("a drawing has causes as well", async ({ page }) => {
  await page.goto("/labs/pieces");
  await page.getByRole("radio", { name: "A drawing" }).check({ force: true });
  await expect(page.getByText("Draw something to be made.")).toBeVisible({ timeout: 60_000 });
  const pad = page.locator(".pad canvas");
  await pad.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await pad.boundingBox())!;
  await page.mouse.move(x + 0.3 * width, y + 0.4 * height);
  await page.mouse.down();
  await page.mouse.move(x + 0.7 * width, y + 0.4 * height, { steps: 8 });
  await page.mouse.move(x + 0.5 * width, y + 0.7 * height, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("Six causes of your drawing.")).toBeVisible({ timeout: 120_000 });
  await plate(page, "Glass").click();
  await expect(poster(page, "Glass").locator("[aria-live]")).toHaveText(
    /^\d+% like what was asked for$/,
    { timeout: 60_000 },
  );
});

test("a drawing can be made without a pointer", async ({ page }) => {
  await page.goto("/labs/pieces");
  await page.getByRole("radio", { name: "A drawing" }).check({ force: true });
  await page.getByRole("application", { name: /^Drawing pad/ }).focus();
  await page.keyboard.press("Space");
  for (let k = 0; k < 6; k++) await page.keyboard.press("Shift+ArrowRight");
  await page.keyboard.press("Space");
  await expect(page.getByText(/ causes of your drawing/)).toBeVisible({ timeout: 120_000 });
});

test("a finger draws in every direction", async ({ page, isMobile }) => {
  test.skip(!isMobile, "fingers are for phones");
  await page.goto("/labs/pieces");
  await page.getByRole("radio", { name: "A drawing" }).check({ force: true });
  const pad = page.getByRole("application", { name: /^Drawing pad/ });
  await expect(page.getByText("Draw something to be made.")).toBeVisible({ timeout: 60_000 });
  await pad.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await pad.boundingBox())!;
  const scrolled = await page.evaluate(() => scrollY);
  const touch = await page.context().newCDPSession(page);
  const at = (part: number) => ({ touchPoints: [{ x: x + width / 2, y: y + part * height }] });
  // Straight up: this is how a page is scrolled, everywhere but here.
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", ...at(0.8) });
  for (let part = 0.75; part > 0.2; part -= 0.05)
    await touch.send("Input.dispatchTouchEvent", { type: "touchMove", ...at(part) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  expect(await page.evaluate(() => scrollY)).toBe(scrolled);
  const ink = await pad.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
    const rows = new Set<number>();
    data.forEach((v, i) => i % 4 === 3 && v > 128 && rows.add(Math.floor(i / 4 / canvas.width)));
    return rows.size / canvas.height;
  });
  expect(ink).toBeGreaterThan(0.55);
});

test("nothing moves when the posters come", async ({ browser, page }) => {
  const { viewport, userAgent, deviceScaleFactor, isMobile } = test.info().project.use;
  const inert = await browser.newContext({
    ...{ viewport, userAgent, deviceScaleFactor, isMobile },
    javaScriptEnabled: false,
  });
  const before = await inert.newPage();
  await before.goto("/labs/pieces");
  await open(page, "LIGHT");
  const tall = (on: Page) =>
    on
      .getByRole("list")
      .first()
      .getByRole("listitem")
      .evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().height)));
  expect(await tall(page)).toEqual(await tall(before));
  await inert.close();
});

test("where no workers are allowed, the page does it all itself", async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class {
      constructor() {
        throw new Error("blocked");
      }
    } as unknown as typeof Worker;
  });
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await open(page, "I");
  await plate(page, "Cells").click();
  await expect(poster(page, "Cells").locator("[aria-live]")).toHaveText(/^Reads “[Il1]”/, {
    timeout: 60_000,
  });
  // An empty plate has one colour.
  const colours = await poster(page, "Cells")
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      return new Set(new Uint32Array(data.buffer)).size;
    });
  expect(colours).toBeGreaterThan(5);
  expect(problems).toEqual([]);
});

test("with less motion it has simply happened", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await plate(page, "Solid").press("Enter");
  await expect(poster(page, "Solid").locator("[aria-live]")).toHaveText(/^Reads “SUN”/, {
    timeout: 1000,
  });
});
