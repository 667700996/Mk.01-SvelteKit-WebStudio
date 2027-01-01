import { expect, test, type Page } from "@playwright/test";

/** Collects page errors and console errors for the duration of a test. */
const watch = (page: Page) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  return problems;
};

/** Drags across the first canvas on the page, around height `y` (0…1). */
async function stir(page: Page, y = 0.5) {
  const canvas = page.locator("canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * y);
  await page.mouse.down();
  for (let i = 0; i <= 24; i++) {
    await page.mouse.move(
      box.x + box.width * (0.25 + i * 0.02),
      box.y + box.height * (y + Math.sin(i / 4) * 0.1),
    );
  }
  await page.mouse.up();
}

test.describe("GPU scenes", () => {
  // One at a time: CI rasterises WebGL in software, and four solvers at once starve each other.
  test.describe.configure({ mode: "serial" });

  for (const slug of [
    "caustic-lens",
    "holo-cascade",
    "flicker-field",
    "sonic-orbit",
    "glyph-suite",
    "one-cut",
    "nine-points",
  ]) {
    test(`${slug} renders live frames that answer input`, async ({ page }) => {
      // CI renders WebGL in software (SwiftShader): GPU scenes get the slow-test budget.
      test.slow();
      const problems = watch(page);
      await page.goto(`/labs/${slug}`);
      const stage = page.locator("canvas").first();
      await expect(stage).toBeVisible();
      await expect(page.getByText(/\d+ fps/).first()).toBeVisible({ timeout: 20_000 });

      const before = await stage.screenshot();
      await stir(page);
      await page.waitForTimeout(600);
      const after = await stage.screenshot();
      expect(after, "the frame changed").not.toEqual(before);
      expect(problems).toEqual([]);
    });
  }
});

test.describe("a lost GPU context", () => {
  test.describe.configure({ mode: "serial" });

  for (const slug of [
    "caustic-lens",
    "bone-script",
    "holo-cascade",
    "flicker-field",
    "sonic-orbit",
    "one-cut",
    "nine-points",
  ]) {
    test(`${slug} says it is paused, then draws again`, async ({ page }) => {
      test.slow();
      const problems = watch(page);
      await page.goto(`/labs/${slug}`);
      const running = page.getByText(/\d+ fps/).first();
      const paused = page.getByRole("status").filter({ hasText: "Paused" });
      await expect(running).toBeVisible({ timeout: 20_000 });

      const lose = await page
        .locator("canvas")
        .first()
        .evaluateHandle(
          (canvas: HTMLCanvasElement) =>
            canvas.getContext("webgl2")!.getExtension("WEBGL_lose_context")!,
        );
      await lose.evaluate((extension) => extension.loseContext());
      await expect(paused).toBeVisible();

      await lose.evaluate((extension) => extension.restoreContext());
      await expect(paused).toHaveCount(0);
      await expect(running).toBeVisible({ timeout: 20_000 });
      expect(problems).toEqual([]);
    });
  }
});

for (const slug of [
  "caustic-lens",
  "bone-script",
  "holo-cascade",
  "flicker-field",
  "sonic-orbit",
  "glyph-suite",
  "one-cut",
  "nine-points",
])
  test(`${slug} opens on its own defaults, so there is nothing to reset`, async ({ page }) => {
    await page.goto(`/labs/${slug}`);
    await expect(page.getByText(/\d+ fps/).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("button", { name: "Reset" })).toBeDisabled();
  });

test("a lab whose chunk cannot be fetched says so", async ({ page }) => {
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if (/uDissipation/.test(await response.text())) await route.abort();
    else await route.fulfill({ response });
  });
  await page.goto("/labs/holo-cascade");
  // Every script goes through the test on its way, which takes a while on a busy machine.
  await expect(page.getByRole("alert")).toHaveText(/failed to load/, { timeout: 20_000 });
});

test("glyph suite renders off the main thread and morphs to typed text", async ({ page }) => {
  await page.goto("/labs/glyph-suite");
  await expect(page.getByText("Render thread / Web Worker")).toBeVisible({ timeout: 10_000 });
  await page.getByLabel("Word", { exact: true }).fill("Signal");
  await expect(page.getByRole("button", { name: "Signal" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("sense grid replicas diverge under partition and converge when healed", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/labs/sense-grid");
  const status = page.locator("[aria-live='polite']").filter({ hasText: /Replicas/ });
  await expect(status).toHaveText("Replicas converged.");

  await page.getByLabel("Packet loss").fill("0");
  await page.getByRole("switch", { name: "Partition the network" }).check();
  // Upper third: crosses both grids side by side, or replica A when they stack.
  await stir(page, 0.3);
  await expect(status).toHaveText(/Replicas differ in \d+ cells\./);

  await page.getByRole("switch", { name: "Partition the network" }).uncheck();
  // The simulation sleeps off-screen (on phones the switch sits below the stage).
  await page.locator("canvas").first().scrollIntoViewIfNeeded();
  await expect(status).toHaveText("Replicas converged.", { timeout: 10_000 });
  expect(problems).toEqual([]);
});

test("quantum docs recomputes downstream cells and reports cycles", async ({ page }) => {
  await page.goto("/labs/quantum-docs");
  const scripts = page.getByRole("slider", { name: "scripts" });
  const weight = page.locator("output").filter({ hasText: /KB$/ }).first();
  await expect(weight).toHaveText("660 KB");

  await scripts.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await expect(scripts).toHaveAttribute("aria-valuenow", "200");
  await expect(weight).toHaveText("680 KB");

  const handshake = page.getByLabel("handshake", { exact: true });
  await handshake.fill("lcp * 2");
  await expect(page.getByText(/Circular reference: .*→/).first()).toBeVisible();
  await handshake.fill("rtt * 3");
  await expect(page.getByText(/Circular reference/)).toHaveCount(0);
});

test("sonic orbit plays a score whose steps follow the audio clock", async ({ page, isMobile }) => {
  test.skip(isMobile, "audio output in mobile emulation is not representative");
  test.slow();
  const problems = watch(page);
  await page.goto("/labs/sonic-orbit");
  const play = page.getByRole("button", { name: /Play generative score/ });
  await play.click();
  await expect(page.getByRole("button", { name: "Stop" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/Bar \d+ · step \d\d/)).toBeVisible({ timeout: 10_000 });

  const cell = page.getByRole("button", { name: "Kick, step 2" });
  const before = await cell.getAttribute("aria-pressed");
  await cell.click();
  await expect(cell).toHaveAttribute("aria-pressed", before === "true" ? "false" : "true");

  await page.getByRole("button", { name: "Stop" }).click();
  expect(problems).toEqual([]);
});

test("a finger can scroll the page past every lab that only turns sideways", async ({ page }) => {
  for (const [address, action] of [
    ["caustic-lens", "pan-y"],
    ["caustic-lens#shadow", "pan-y"],
    ["bone-script", "pan-y"],
    ["bone-script#machine", "pan-y"],
    ["sonic-orbit", "pan-y"],
    ["holo-cascade", "pan-y"],
    ["glyph-suite#drum", "pan-y"],
    ["one-cut", "pan-y"],
    ["nine-points", "pan-y"],
    ["glyph-suite#marbles", "pan-y"],
    ["flicker-field", "pan-y"],
    ["flicker-field#life", "pan-y"],
    // Here a finger draws, stirs or scatters in every direction.
    ["flicker-field#chemistry", "none"],
    ["glyph-suite", "none"],
    ["sense-grid", "none"],
  ]) {
    await page.goto("about:blank");
    await page.goto(`/labs/${address}`);
    await expect(page.locator(".stage canvas").first(), address).toHaveCSS("touch-action", action);
  }
});
