import { expect, type Page } from "@playwright/test";

/** Collects page errors and console errors for the duration of a test. */
export const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  return problems;
};

/** The place of a number in the telemetry panel. */
export const entry = (page: Page, name: string) =>
  page.locator(".telemetry dl > div").filter({ hasText: name }).locator("dd");

/** And the number in it. */
export const reading = async (page: Page, name: string) =>
  Number.parseFloat((await entry(page, name).innerText()).replaceAll(",", ""));

/** What is in the file that a button hands over. */
export async function savedBy(page: Page, button: string, name: string) {
  await page.evaluate(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = (file: Blob) => create(Object.assign(window, { file }).file);
  });
  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: button }).click();
  expect((await saved).suggestedFilename()).toBe(name);
  return page.evaluate(() => (window as unknown as { file: Blob }).file.text());
}
