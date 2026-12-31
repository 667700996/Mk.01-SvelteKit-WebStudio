import { expect, test, type Locator, type Page } from "@playwright/test";

/** Keys and drags count from the moment the page is live. */
const open = async (page: Page) => {
  await page.goto("/labs/quantum-docs");
  await page.waitForLoadState("networkidle");
};

// Quantum Docs run backwards: an answer is asked for, and the inputs move.
const answer = (page: Page, name: string) => page.getByRole("slider", { name: `Answer: ${name}` });
const input = (page: Page, name: string) => page.getByRole("slider", { name, exact: true });
const amount = async (slider: Locator) => Number(await slider.getAttribute("aria-valuenow"));
const lcpNow = (page: Page) => amount(answer(page, "lcp"));
const NAMES = ["scripts", "images", "fonts", "bandwidth", "rtt"];

test("opens without asking anything", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  await expect(page.getByRole("button", { name: "Put back" })).toBeDisabled();
  await expect(input(page, "images")).toHaveText("420");
  await expect(answer(page, "lcp")).toHaveText("1.12 s");
});

test("dragging an answer moves every input a little, and dragging back undoes it", async ({
  page,
}) => {
  await open(page);
  const lcp = answer(page, "lcp");
  await lcp.scrollIntoViewIfNeeded();
  const before = await Promise.all(NAMES.map((name) => amount(input(page, name))));
  const box = (await lcp.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y, { steps: 12 });
  // A hundredth for every 2 px: 30 hundredths down.
  expect(await lcpNow(page)).toBeCloseTo(1123.07 * 1.01 ** -30, -1);
  const after = await Promise.all(NAMES.map((name) => amount(input(page, name))));
  for (const i of [0, 1, 2, 4]) expect(after[i], NAMES[i]).toBeLessThan(before[i]);
  expect(after[3], "bandwidth").toBeGreaterThan(before[3]);

  await page.mouse.move(x, y, { steps: 12 });
  await page.mouse.up();
  expect(await Promise.all(NAMES.map((name) => amount(input(page, name))))).toEqual(before);
});

test("an answer takes the arrow keys, and stops where the proof says", async ({ page }) => {
  await open(page);
  const lcp = answer(page, "lcp");
  await lcp.focus();
  await page.keyboard.press("PageDown");
  expect(await lcpNow(page)).toBeCloseTo(1011, -1);
  await page.keyboard.press("Home");
  const least = Number(await lcp.getAttribute("aria-valuemin"));
  expect(least).toBeCloseTo(15, 6);
  expect(await lcpNow(page)).toBeCloseTo(least, 0);
  await expect(input(page, "scripts")).toHaveText("0");
  await expect(page.getByText("at its limit").first()).toBeVisible();

  await page.getByRole("button", { name: "Put back" }).click();
  await expect(input(page, "scripts")).toHaveText("180");
  await expect(lcp).toHaveText("1.12 s");
});

test("holds an input, keeps an answer, and moves the rest", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  await page.getByRole("checkbox", { name: "Hold rtt" }).check();
  await page.getByRole("button", { name: "weight", exact: true }).click();
  await page.getByRole("slider", { name: "What it should be" }).focus();
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowLeft");
  expect(await lcpNow(page)).toBeLessThan(1060);
  await expect(input(page, "rtt")).toHaveText("150");
  await expect(answer(page, "weight")).toHaveText("660 KB");
  expect(await amount(input(page, "scripts"))).toBeLessThan(180);
  expect(await amount(input(page, "images"))).toBeGreaterThan(420);
});

test("holding an input asks the same question again, from the start", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  await answer(page, "lcp").focus();
  await page.keyboard.press("PageUp");
  const wanted = await lcpNow(page);
  expect(await amount(input(page, "bandwidth"))).toBeLessThan(9);
  await page.getByRole("checkbox", { name: "Hold bandwidth" }).check();
  await expect(input(page, "bandwidth")).toHaveText("9");
  expect(Math.abs((await lcpNow(page)) - wanted)).toBeLessThan(3);
  await page.getByRole("button", { name: "Put back" }).click();
  await expect(answer(page, "lcp")).toHaveText("1.12 s");
});

test("the number under the pointer stays on its line", async ({ page, isMobile }) => {
  test.skip(isMobile, "a wide line is where a number could hop");
  await page.goto("/labs/quantum-docs");
  const lcp = answer(page, "lcp");
  const box = (await lcp.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 15);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(box.x + 20 + 14 * i, box.y + 15);
    expect(Math.round((await lcp.boundingBox())!.y)).toBe(Math.round(box.y));
  }
  await page.mouse.up();
});

test("a word can be asked for, or is proven impossible", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  await page.getByRole("button", { name: "inside the budget: ask for another" }).click();
  await page.getByRole("button", { name: "far over budget", exact: true }).click();
  expect(await lcpNow(page)).toBeGreaterThan(4000);
  expect(await lcpNow(page)).toBeLessThan(4010);
  await expect(
    page.getByText("The smallest change found that makes verdict “far over budget”."),
  ).toBeVisible();

  // With only the fonts free to move, no page is that heavy.
  await page.getByRole("button", { name: "Put back" }).click();
  for (const name of ["scripts", "images", "bandwidth", "rtt"])
    await page.getByRole("checkbox", { name: `Hold ${name}` }).check();
  await page.getByRole("button", { name: /^far over budget.*proven impossible/ }).click();
  await expect(page.getByText("every choice of inputs is ruled out").first()).toBeVisible();
  await expect(input(page, "fonts")).toHaveText("60");
});

for (const thread of ["a worker", "the page itself"])
  test(`${thread} proves how far an answer goes with others kept`, async ({ page }) => {
    if (thread !== "a worker") await page.addInitScript("delete window.Worker");
    await page.goto("/labs/quantum-docs");
    const proof = page.getByText(/^Proven: nothing/);
    await expect(proof).toHaveText("Proven: nothing below 15 ms or above 121 s");
    const keep = page.getByRole("group", { name: "Answers to keep as they are" });
    await keep.getByRole("button", { name: "weight", exact: true }).click();
    // By hand: 5 ms of rtt and a fast line give 67.8 ms; the slowest of all is 12.68 s. A proof may
    // stand a little outside of that, and never inside.
    await expect(proof).toHaveText(/below 6[5-8] ms or above (12\.[7-9]|13\.0) s$/);
    expect(page.workers().length).toBe(thread === "a worker" ? 1 : 0);
    // An edit makes the last proof old at once, not when the next one starts.
    // The new proof may be there within a few frames, so the page itself keeps watch.
    const stale = page.evaluate(
      (text) =>
        new Promise((seen) =>
          new MutationObserver((_, watch) => {
            if (!document.body.textContent!.includes(text)) return;
            watch.disconnect();
            seen(true);
          }).observe(document.body, { subtree: true, childList: true, characterData: true }),
        ),
      "Proving how far, with the rest kept",
    );
    await input(page, "rtt").press("ArrowRight");
    expect(await stale).toBe(true);
    await expect(proof).toBeVisible();
    // An answer asked for while the proof was under way still keeps the other.
    await page.getByRole("slider", { name: "What it should be" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(answer(page, "weight")).toHaveText("660 KB");
  });

test("a formula that is broken, or that joins words, says so", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  await page.getByLabel("lcp", { exact: true }).and(page.locator("input")).fill("handshake +");
  await expect(page.getByText("“lcp” has an error to put right first")).toBeVisible();
  await page.getByLabel("New cell").fill('line = "about " + weight');
  await page.getByRole("button", { name: "Add" }).click();
  await page.getByLabel("Answer", { exact: true }).selectOption("line");
  await expect(page.getByText("This text is put together, not chosen")).toBeVisible();
});
