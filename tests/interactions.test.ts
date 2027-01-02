import { expect, test, type Page } from "@playwright/test";

/** Opens the palette with its shortcut, retried until the page has hydrated. */
async function openPalette(page: Page) {
  const dialog = page.getByRole("dialog", { name: "Search and commands" });
  await expect(async () => {
    if (!(await dialog.isVisible())) await page.keyboard.press("ControlOrMeta+k");
    await expect(dialog).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  return dialog;
}

test.describe("command palette", () => {
  test.skip(({ isMobile }) => isMobile, "keyboard-driven");

  test("opens with the shortcut, fuzzy-matches, and navigates", async ({ page }) => {
    await page.goto("/");
    const dialog = await openPalette(page);

    const input = dialog.getByRole("combobox");
    await expect(input).toBeFocused();
    await input.fill("rust");

    const first = dialog.getByRole("option").first();
    await expect(first).toContainText("Rust SystemMonitor");
    await expect(first).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/work\/mk-03$/);
    await expect(dialog).toBeHidden();
  });

  test("closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/work");
    const trigger = page.getByRole("button", { name: "Search the site" });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("searches the labs from the prerendered index", async ({ page }) => {
    await page.goto("/");
    await openPalette(page);
    await page.getByRole("combobox").fill("flicker field");
    await expect(page.getByRole("option").first()).toContainText("Flicker Field");
  });
});

test("appearance preference persists across reloads", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");

  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(html).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();

  await page.getByRole("radio", { name: "Auto" }).check();
  await expect(html).not.toHaveAttribute("data-theme", /.+/);
});

test("every lab stands in the lists as what it made, in the colours of the page", async ({
  page,
}) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    const still = /([a-z0-9-]+)-(light|dark)\.[^/]*webp$/.exec(request.url());
    if (still) asked.push(`${still[1]} ${still[2]}`);
  });
  await page.emulateMedia({ colorScheme: "light" });
  for (const [path, list] of [
    ["/labs", ".experiments"],
    ["/", ".engine-list"],
  ]) {
    await page.goto(path);
    const rows = page.locator(`${list} li`);
    const count = await rows.count();
    expect(count).toBeGreaterThan(9);
    for (let i = 0; i < count; i++) {
      const picture = rows.nth(i).locator("img:visible");
      await picture.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth),
        )
        .toBe(720);
      await expect(rows.nth(i).locator(".tabular")).toHaveText(String(i + 1).padStart(2, "0"));
    }
    // Nobody pays for the other theme, until it is asked for.
    expect(asked.filter((still) => still.endsWith("dark"))).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await expect
    .poll(() => asked.filter((still) => still.endsWith("dark")).length)
    .toBeGreaterThan(0);
  await page.locator("html").evaluate((html) => (html.dataset.theme = "light"));
  await expect(page.locator(".engine-list img.light").first()).toBeVisible();
  await expect(page.locator(".engine-list img.dark").first()).toBeHidden();
});

test("mobile menu opens, lists destinations, and closes on navigation", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu" });
  await toggle.click();
  const menu = page.getByRole("navigation", { name: "Mobile" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Labs" }).click();
  await expect(page).toHaveURL(/\/labs$/);
  await expect(menu).toBeHidden();
});

test("engineering tabs follow the ARIA keyboard pattern", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard-driven");
  await page.goto("/");
  const first = page.getByRole("tab", { name: /Architecture/ });
  await first.focus();
  await page.keyboard.press("ArrowDown");
  const second = page.getByRole("tab", { name: /Runtime/ });
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel")).toContainText("Alive, by design.");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: /Quality/ })).toHaveAttribute("aria-selected", "true");
});

test("the empty journal says so, and nothing links to it", async ({ page }) => {
  await page.goto("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing published yet.");
  await expect(page.locator('a[href^="/blog"], a[href="/rss.xml"]')).toHaveCount(0);
  expect((await page.goto("/blog/first-post"))?.status()).toBe(404);
});

test("performance HUD reports real measurements and persists", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard-driven");
  await page.goto("/");
  await page.locator("body").click({ position: { x: 5, y: 400 } });
  await page.keyboard.press("p");

  const hud = page.getByRole("complementary", { name: "Performance of this visit" });
  await expect(hud).toBeVisible();
  // The LCP row: a measured duration, never the "—" placeholder.
  await expect(hud.locator("dd").nth(1)).toHaveText(/\d+ ms|\d\.\d\d s/);

  await page.reload();
  await expect(hud).toBeVisible();
  await hud.getByRole("button", { name: "Close performance panel" }).click();
  await expect(hud).toBeHidden();
});

test("colophon computes contrast from the live tokens", async ({ page }) => {
  await page.goto("/colophon");
  await expect(page.getByText("19.67 : 1")).toBeVisible();
  await page.getByRole("radio", { name: "Dark" }).check();
  await expect(page.getByText("17.74 : 1")).toBeVisible();
});

test("tapping the Mk.02 plate sets its tempo", async ({ page }) => {
  await page.goto("/work/mk-02");
  const plate = page.getByRole("img", { name: /pulses to a tempo/ });
  await plate.scrollIntoViewIfNeeded();
  for (let i = 0; i < 4; i++) {
    await plate.click({ position: { x: 200, y: 120 } });
    await page.waitForTimeout(400);
  }
  await expect(plate).not.toContainText("72 BPM");
  await expect(plate).toContainText(/\d+ BPM/);
});

test("a manual theme also sets the browser chrome colour", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const active = () =>
    page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].find(
          (meta) => matchMedia(meta.media).matches,
        )?.content,
    );

  await page.getByRole("radio", { name: "Dark" }).check();
  expect(await active()).toBe("#0b0b0c");
  await page.reload();
  expect(await active()).toBe("#0b0b0c");
  await page.getByRole("radio", { name: "Auto" }).check();
  expect(await active()).toBe("#ffffff");
});

test("shortcuts work while a radio has focus, but not while typing", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard-driven");
  await page.goto("/contact");
  const overlay = page.getByText(/press G to hide/);

  await page.getByRole("radio", { name: "Dark" }).check();
  await page.keyboard.press("g");
  await expect(overlay).toBeVisible();
  await page.keyboard.press("g");
  await expect(overlay).toBeHidden();

  await page.getByLabel("Name").press("g");
  await expect(overlay).toBeHidden();
});

test("Escape closes the mobile menu and returns focus", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link").first().focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
});

test("copying reports failure when the clipboard is blocked", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard-driven");
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("denied"));
  });
  await page.goto("/");
  await openPalette(page);
  await page.getByRole("combobox").fill("copy email");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Copying is blocked by this browser")).toBeVisible();
});
