import { expect, test, type Page } from "@playwright/test";
import { printOf } from "../src/lib/engine/audio/find";
import { FINE, LENGTH, strength } from "../src/lib/engine/audio/picture";
import { reading } from "./page";
import { glows } from "./still";

// Sonic Orbit finds a sound whose picture is a word, and draws what it hears.
test.describe.configure({ timeout: 180_000 });

const say = (page: Page, text: RegExp) =>
  expect(page.locator(".stage [aria-live]")).toHaveText(text, { timeout: 45_000 });

test("opens on a word, finds its sound, and shows it in silence", async ({ page }) => {
  await page.addInitScript(() => {
    const made = { contexts: 0 };
    Object.assign(window, { made });
    window.AudioContext = class extends AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        made.contexts += 1;
      }
    };
  });
  await page.goto("/labs/sonic-orbit");
  await expect(page.getByRole("radio", { name: "A word" })).toBeChecked();
  await say(page, /The sound of “LIGHT” is ready/);
  await expect(page.locator(".hud")).toContainText(/shown in silence/i);
  // A line passes over the word and lights it from left to right: for a while one half of the picture
  // is far paler than the other. The sway of the ring alone hardly changes that.
  const seen: number[] = [];
  await expect
    .poll(
      async () => {
        const [left, right] = await glows(page, [
          [0, 0.15, 0.5, 0.6],
          [0.5, 0.15, 0.5, 0.6],
        ]);
        seen.push(right - left);
        return Math.max(...seen) - Math.min(...seen);
      },
      { timeout: 40_000, intervals: [400] },
    )
    .toBeGreaterThan(12);
  expect(await page.evaluate(() => (window as unknown as { made: object }).made)).toEqual({
    contexts: 0,
  });
  await expect(page.getByRole("button", { name: "Sing the word" })).toBeVisible();
});

test("says so when only the outline of a sign is sung", async ({ page }) => {
  await page.goto(`/labs/sonic-orbit#word=${encodeURIComponent("😀")}`);
  await say(page, /The sound of the outline of “😀” is ready/);
  await expect(page.getByText("only its outline is left")).toBeVisible();
  // A sign that is written like a letter is one.
  await page.getByRole("textbox", { name: "Word" }).fill("©1");
  await say(page, /The sound of “©1” is ready/);
});

test("a cell or a new seed can be taken back", async ({ page }) => {
  await page.goto("/labs/sonic-orbit#sung=no");
  const reset = page.getByRole("button", { name: "Reset" });
  const cells = () =>
    page
      .locator(".sequencer .cell")
      .evaluateAll((all) => all.map((cell) => cell.getAttribute("aria-pressed")).join());
  await expect(page.locator(".sequencer .cell")).toHaveCount(64);
  await expect(reset).toBeDisabled();
  const before = await cells();

  const cell = page.getByRole("button", { name: "Kick, step 2" });
  await cell.click();
  await expect(reset).toBeEnabled();
  // Put back by hand, there is nothing to reset.
  await cell.click();
  await expect(reset).toBeDisabled();
  await cell.click();
  await reset.click();
  expect(await cells()).toBe(before);
  await expect(reset).toBeDisabled();

  const seed = page.getByText(/^Seed /);
  await expect(seed).toHaveText("Seed 002a");
  await page.getByRole("button", { name: "New seed" }).click();
  await expect(reset).toBeEnabled();
  await reset.click();
  await expect(seed).toHaveText("Seed 002a");
  expect(await cells()).toBe(before);
  await expect(reset).toBeDisabled();
});

test("a word gets a sound, with a hole for every cell of its ink", async ({ page }) => {
  await page.goto("/labs/sonic-orbit#word=SOUND&sung");
  await say(page, /The sound of “SOUND” is ready, [\d.]+% off the drawing/);
  // An endless sheet misses 37.1% at best. Letters have edges besides.
  const miss = await reading(page, "Off the drawing");
  expect(miss).toBeGreaterThan(30);
  expect(miss).toBeLessThan(42);
  const [holes, cells] = [await reading(page, "Holes"), await reading(page, "Cells")];
  expect(cells).toBeGreaterThan(1000);
  expect(Math.abs(holes / cells - 1)).toBeLessThan(0.05);

  await page.getByRole("radio", { name: "One note" }).check();
  await say(page, /The sound of “SOUND” is ready, \d\.\d% off/);

  await page.getByRole("textbox", { name: "Word" }).fill(" ");
  await say(page, /Type a word to sing/);
  await expect(page.getByRole("button", { name: "Save as WAV" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("what comes out of the synthesiser is the word", async ({ page, isMobile }) => {
  test.skip(isMobile, "audio output in mobile emulation is not representative");
  await page.goto("/labs/sonic-orbit#word=HEAR&sung");
  await expect(page.locator(".hud")).toContainText(/found|finding/i);
  await page.getByRole("button", { name: "Sing the word" }).click();
  // It may be asked to sing before there is a sound, and sings once there is.
  await say(page, /Heard “HEAR”, [\d.]+% off the drawing/);
  // It sings on and on, and hears itself each time. A machine without a sound card may stutter
  // through one of them, but a sound that is late or wrong is so every time.
  const near = () =>
    expect
      .poll(
        async () =>
          Math.abs((await reading(page, "Heard")) - (await reading(page, "Off the drawing"))),
        { timeout: 30_000, intervals: [500] },
      )
      .toBeLessThan(1.5);
  await near();
  // A page that is held up sings later, and has to know it: no round of it may be heard wrong.
  const held = await page.evaluate(async () => {
    const said: number[] = [];
    const rows = [...document.querySelectorAll(".telemetry dl > div")];
    const row = rows.find((each) => each.textContent!.includes("Heard"))!;
    const note = () => said.push(Number.parseFloat(row.querySelector("dd")!.textContent!));
    const watch = new MutationObserver(note);
    watch.observe(row, { subtree: true, childList: true, characterData: true });
    for (let stop = 0; stop < 5; stop++) {
      const until = performance.now() + 1800;
      while (performance.now() < until);
      await new Promise((go) => setTimeout(go, 150));
    }
    await new Promise((go) => setTimeout(go, 6000));
    note();
    return said.filter(Number.isFinite);
  });
  const found = await reading(page, "Off the drawing");
  for (const heard of held) expect(Math.abs(heard - found)).toBeLessThan(1.5);
  // On one note there is little to miss, and being late by half a column would double it.
  await page.getByRole("radio", { name: "One note" }).check();
  await say(page, /Heard “HEAR”, \d\.\d% off the drawing/);
  await near();

  await page.getByRole("switch", { name: "Score underneath" }).check();
  await expect(page.getByRole("button", { name: "Kick, step 2" })).toBeVisible();
  await expect(page.locator(".telemetry")).toContainText(/with the score/i);

  // The other side of the lab starts in silence.
  await page.getByRole("radio", { name: "Score" }).check();
  await expect(page.getByRole("button", { name: /Play generative score/ })).toBeVisible();
  await expect(page).toHaveURL(/sonic-orbit#word=HEAR&sung=no$/);
  await page.reload();
  await expect(page.getByRole("radio", { name: "Score" })).toBeChecked();
});

test("words never overlap, nothing plays on after Stop, and the sum does not clip", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "audio output in mobile emulation is not representative");
  await page.addInitScript(() => {
    const started: { at: number; long: number }[] = [];
    let peak = 0;
    Object.assign(window, { heardOf: () => ({ started, peak }) });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (at = 0, ...rest) {
      started.push({ at, long: this.buffer!.duration });
      return start.call(this, at, ...rest);
    };
    // Whatever goes to the speakers goes past here as well.
    const connect = AudioNode.prototype.connect as (...to: unknown[]) => unknown;
    AudioNode.prototype.connect = function (this: AudioNode, ...to: unknown[]) {
      if (to[0] instanceof AudioDestinationNode) {
        const probe = new AnalyserNode(this.context, { fftSize: 32768 });
        connect.call(this, probe);
        const samples = new Float32Array(probe.fftSize);
        setInterval(() => {
          probe.getFloatTimeDomainData(samples);
          for (const s of samples) peak = Math.max(peak, Math.abs(s));
        }, 200);
      }
      return connect.apply(this, to);
    } as typeof AudioNode.prototype.connect;
  });
  type Heard = { started: { at: number; long: number }[]; peak: number };
  const heardOf = () => page.evaluate(() => (window as unknown as { heardOf(): Heard }).heardOf());

  await page.goto("/labs/sonic-orbit#word=HEAR&sung");
  await say(page, /is ready/);
  await page.getByRole("switch", { name: "Score underneath" }).check();
  // Twice in one breath, before the audio is awake.
  const play = page.getByRole("button", { name: "Sing the word" });
  await play.evaluate((button: HTMLElement) => (button.click(), button.click()));
  await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
  await page.waitForTimeout(5000);
  await page.getByRole("slider", { name: "Tempo" }).fill("160");
  await page.waitForTimeout(7000);
  await page.getByRole("button", { name: "Stop" }).click();

  const { started, peak } = await heardOf();
  const words = started.filter(({ long }) => long > 3).map(({ at }) => at);
  expect(words.length).toBeGreaterThan(2);
  for (let i = 1; i < words.length; i++) expect(words[i] - words[i - 1]).toBeGreaterThan(3.072);
  expect(peak).toBeGreaterThan(0.2);
  expect(peak).toBeLessThanOrEqual(1);
  await page.waitForTimeout(1500);
  expect((await heardOf()).started.length).toBe(started.length);
});

test("the sound is saved as a file that any program can read", async ({ page }) => {
  await page.goto("/labs/sonic-orbit#sung");
  await say(page, /The sound of “LIGHT” is ready/);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as WAV" }).click();
  expect((await download).suggestedFilename()).toBe("mk01-word.wav");
  const stream = await (await download).createReadStream();
  const bytes: number[] = [];
  for await (const chunk of stream) for (const byte of chunk as Uint8Array) bytes.push(byte);
  const file = new DataView(Uint8Array.from(bytes).buffer);
  const letters = (at: number) => String.fromCharCode(...bytes.slice(at, at + 4));
  expect([letters(0), letters(8), letters(36)]).toEqual(["RIFF", "WAVE", "data"]);
  expect(file.getUint32(24, true)).toBe(8000);
  // Three seconds and a little of single samples of two bytes.
  expect(file.getUint32(40, true)).toBe(2 * LENGTH);
  expect(bytes.length).toBe(44 + 2 * LENGTH);

  // The word is LIGHT: its L stands on the left, all the way up, and only its foot goes on.
  const print = printOf(
    Float64Array.from({ length: LENGTH }, (_, i) => file.getInt16(44 + 2 * i, true) / 32000),
  );
  const loud = (from: number, to: number, low: number, high: number) => {
    let sum = 0;
    let places = 0;
    for (let j = Math.round(from * FINE.columns); j < to * FINE.columns; j++)
      for (let k = Math.round(low * FINE.pitches); k < high * FINE.pitches; k++) {
        sum += strength(print[j * FINE.pitches + k]);
        places += 1;
      }
    return sum / places;
  };
  const stem = loud(0.045, 0.06, 0.2, 0.8);
  expect(loud(0.12, 0.16, 0.06, 0.12)).toBeGreaterThan(stem / 2);
  expect(loud(0.12, 0.16, 0.4, 0.9)).toBeLessThan(stem / 50);
});
