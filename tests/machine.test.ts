import { expect, test, type Page } from "@playwright/test";
import { moved } from "./still";

// Bone Script makes a machine that writes a word when its crank is turned.
test.describe.configure({ timeout: 90_000 });

const said = (page: Page) => page.locator(".stage [aria-live]");
const open = async (page: Page, word: string) => {
  await page.goto(`/labs/bone-script#word=${word}&machine`);
  await expect(said(page)).toHaveText(new RegExp(`^The machine for “${word}” is ready`), {
    timeout: 45_000,
  });
};
const reading = async (page: Page, name: string) => {
  const row = page.locator(".telemetry dl > div").filter({ hasText: name });
  return Number.parseFloat(await row.locator("dd").innerText());
};
const crank = (page: Page) => page.getByRole("slider", { name: "Crank" });

test("one turn of the crank writes the word", async ({ page }) => {
  await open(page, "Quartz");
  expect(await reading(page, "Off by")).toBeLessThan(0.1);
  expect(await reading(page, "Strokes")).toBe(6);
  expect(await reading(page, "Cams")).toBeGreaterThan(44);

  // It turns by itself until a hand takes the crank.
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect.poll(async () => Number(await crank(page).inputValue())).toBeGreaterThan(5);
  await crank(page).fill("30");
  await expect(page.getByRole("button", { name: "Turn the crank" })).toBeVisible();
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  expect(await moved(page, () => page.waitForTimeout(400))).toBeLessThan(20);
  await expect(crank(page)).toHaveValue("30");
  expect(await moved(page, () => crank(page).fill("359"))).toBeGreaterThan(500);
});

test("a poor saw makes a poor hand, and a new word a new machine", async ({ page }) => {
  await open(page, "I");
  const cams = await reading(page, "Cams");
  const fine = await reading(page, "Off by");
  await page.getByRole("slider", { name: "The saw is off by" }).fill("0.3");
  await expect.poll(() => reading(page, "Off by")).toBeGreaterThan(fine + 0.1);
  await expect(page.getByText(/The arms make every fault of the saw larger/)).toBeVisible();
  // A better saw right after a new word does not bring the old one back.
  await page.getByLabel("Word", { exact: true }).fill("LONGER");
  await page.getByRole("slider", { name: "The saw is off by" }).fill("0.1");
  await expect(said(page)).toHaveText(/^The machine for “LONGER” is ready/, { timeout: 45_000 });
  expect(await reading(page, "Cams")).toBeGreaterThan(cams);
  await page.getByLabel("Word", { exact: true }).fill(" ");
  await expect(said(page)).toHaveText("Type a word for the machine to write.");
});

test("the parts can be saved, in millimetres", async ({ page }) => {
  await open(page, "Hi");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save the parts" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("mk01-machine.svg");
  const chunks: Uint8Array[] = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk as Uint8Array);
  const svg = chunks.map((chunk) => new TextDecoder().decode(chunk)).join("");
  expect(svg).toMatch(/^<svg [^>]*width="[\d.]+mm"/);
  expect(svg.match(/<path /g)).toHaveLength(15);
  expect(svg).toContain("Paper bed");
});

test("a word that is too much says so", async ({ page }) => {
  await open(page, "Hi");
  await page.getByLabel("Word", { exact: true }).fill("鬱鬱鬱鬱鬱鬱鬱鬱");
  await expect(said(page)).toHaveText("No machine was found for this word.", { timeout: 45_000 });
  await expect(page.getByText(/A word with fewer lines may do/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save the parts" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("bone and machine are two addresses of one lab", async ({ page }) => {
  await page.goto("/labs/bone-script#word=HOLD&machine");
  await expect(page.getByRole("radio", { name: "Written by cams" })).toBeChecked();
  await page.getByRole("radio", { name: "Held by bone" }).check();
  await expect(page).toHaveURL(/bone-script#word=HOLD$/);
  await expect(page.getByRole("slider", { name: "It may sag" })).toBeVisible();
  await page.goto("/labs/bone-script#machine");
  await expect(page.getByRole("radio", { name: "Written by cams" })).toBeChecked();
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the word is written already, and nothing moves", async ({ page }) => {
    await open(page, "Hi");
    await expect(crank(page)).toHaveValue("360");
    expect(await moved(page, () => page.waitForTimeout(600))).toBeLessThan(20);
  });
});
