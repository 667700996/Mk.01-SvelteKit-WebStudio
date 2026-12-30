import { expect, test, type Page } from "@playwright/test";

// Caustic Lens: the page shapes a pane of glass whose focused light is the word that was typed.
test.describe.configure({ timeout: 120_000 });

const SHAPED = { timeout: 60_000 };
const said = (page: Page, text: string | RegExp) => page.getByText(text).first();
const reading = (page: Page, name: string) =>
  page.locator(".telemetry div").filter({ hasText: name }).locator("dd");

async function open(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  await page.goto("/labs/caustic-lens");
  await page.locator("canvas").scrollIntoViewIfNeeded();
  await expect(said(page, "The glass for “LIGHT” is ready.")).toBeAttached(SHAPED);
  return problems;
}

test("shapes a glass for a word, and checks it by dropping rays through it", async ({ page }) => {
  const problems = await open(page);
  await expect(said(page, /^Checked with 2,000,000 rays/)).toBeVisible(SHAPED);
  expect(Number(await reading(page, "Correlation").textContent())).toBeGreaterThan(0.98);

  await page.getByLabel("Word", { exact: true }).fill("빛");
  await expect(said(page, "The glass for “빛” is ready.")).toBeAttached(SHAPED);
  await expect(said(page, /^Checked with/)).toBeVisible(SHAPED);
  expect(Number(await reading(page, "Correlation").textContent())).toBeGreaterThan(0.98);

  await page.getByLabel("Word", { exact: true }).fill(" ");
  await expect(said(page, "Type a word for the glass to throw.")).toBeAttached();
  await expect(reading(page, "Relief")).toHaveText("--", SHAPED);
  expect(problems).toEqual([]);
});

test("the word is in focus at one height only", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const problems = await open(page);
  const height = page.getByRole("slider", { name: "Height above the table" });
  // Without motion the glass is not lifted: it hangs where it was made for.
  await expect(height).toHaveValue("120");
  await expect(said(page, "In focus / the word")).toBeVisible();
  const stage = page.locator("canvas");
  const focus = await stage.screenshot();
  await height.fill("60");
  await expect(said(page, "60 mm too low")).toBeVisible();
  await expect.poll(async () => (await stage.screenshot()).equals(focus)).toBe(false);
  await page.getByRole("button", { name: "Lift the glass" }).click();
  await expect(height).toHaveValue("120");
  await expect(said(page, "In focus / the word")).toBeVisible();
  expect(problems).toEqual([]);
});

test("a hand on the height stops the lift", async ({ page }) => {
  const problems = await open(page);
  const height = page.getByRole("slider", { name: "Height above the table" });
  await page.getByRole("button", { name: "Lift the glass" }).click();
  await height.press("End");
  await page.waitForTimeout(600);
  await expect(height).toHaveValue("240");
  await expect(height).toHaveAttribute("aria-valuetext", "240 mm");
  expect(problems).toEqual([]);
});

test("saves the glass as a solid", async ({ page }) => {
  // Keeps what the page hands over, so that the test can look inside.
  await page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob: Blob) => {
      Object.assign(window, { solid: blob });
      return create(blob);
    };
  });
  await open(page);
  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as STL" }).click();
  expect((await saving).suggestedFilename()).toBe("mk01-caustic-lens.stl");
  const [bytes, triangles] = await page.evaluate(async () => {
    const solid = await (window as unknown as { solid: Blob }).solid.arrayBuffer();
    return [solid.byteLength, new DataView(solid).getUint32(80, true)];
  });
  expect(triangles).toBeGreaterThan(260_000);
  expect(bytes).toBe(84 + 50 * triangles);
});

test("shapes the glass without a worker as well", async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class {
      constructor() {
        throw new Error("no workers here");
      }
    } as unknown as typeof Worker;
  });
  expect(await open(page)).toEqual([]);
});
