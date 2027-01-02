import { expect, test, type Page } from "@playwright/test";

import { bundle } from "../docs/tools/bundle.mjs";
import { reading } from "./page";
import { glows } from "./still";

// Caustic Lens, a hologram: one clear pane, and another word for every lamp and every distance.
test.describe.configure({ timeout: 300_000 });

const FOUND = { timeout: 180_000 };
const spoken = (page: Page) => page.locator(".stage [aria-live]");
const card = (page: Page) => page.getByRole("slider", { name: "Card" });
const ready = (page: Page) => expect(spoken(page)).toHaveText(/^The card/, FOUND);

/** The parts of the engine, in a page that has none of its own. */
type Parts = typeof import("../src/lib/engine/gl/index") &
  typeof import("../src/lib/engine/random") &
  typeof import("../src/lib/engine/hologram/fourier") &
  typeof import("../src/lib/engine/hologram/light") &
  typeof import("../src/lib/engine/hologram/search") &
  typeof import("../src/lib/engine/hologram/sum") &
  typeof import("../src/lib/engine/hologram/wish");
async function bring(page: Page) {
  await page.goto("/404");
  const parts = [
    "gl/index",
    "random",
    ...["fourier", "light", "search", "sum", "wish"].map((one) => `hologram/${one}`),
  ];
  await page.addScriptTag({ content: await bundle(parts, "parts") });
}

test("the transform is the sum that it stands for, and can be undone", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the same GPU as on a wide screen");
  await bring(page);
  const off = await page.evaluate(async () => {
    const { createFourier, createGL, createSwap, download, formats, mulberry32 } = (
      window as unknown as { parts: Parts }
    ).parts;
    const ctx = createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const random = mulberry32(1);
    const found: Record<string, number> = {};
    for (const many of [8, 32, 256]) {
      const fields = createSwap(ctx, many, many, { ...formats(gl).rgba32f, filter: gl.NEAREST });
      const before = Float32Array.from({ length: 4 * many * many }, () => random() - 0.5);
      gl.bindTexture(gl.TEXTURE_2D, fields.read.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, many, gl.RGBA, gl.FLOAT, before);
      const fourier = createFourier(ctx, many);
      fourier.run(fields);
      const after = await download(ctx, fields.read);
      // The long way, at some places, for both of the fields in a texel.
      let worst = 0;
      for (const [kx, ky] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [3, 5],
        [many - 1, many / 2],
      ])
        for (const field of [0, 2]) {
          let [re, im] = [0, 0];
          for (let y = 0; y < many; y++)
            for (let x = 0; x < many; x++) {
              const angle = (-2 * Math.PI * ((kx * x + ky * y) % many)) / many;
              const [a, b] = [0, 1].map((k) => before[4 * (y * many + x) + field + k]);
              re += a * Math.cos(angle) - b * Math.sin(angle);
              im += a * Math.sin(angle) + b * Math.cos(angle);
            }
          const at = 4 * (ky * many + kx) + field;
          worst = Math.max(worst, Math.hypot(after[at] - re / many, after[at + 1] - im / many));
        }
      found[`sum ${many}`] = worst;
      fourier.run(fields, true);
      const back = await download(ctx, fields.read);
      found[`back ${many}`] = before.reduce(
        (most, v, i) => Math.max(most, Math.abs(v - back[i])),
        0,
      );
    }
    ctx.dispose();
    return found;
  });
  for (const [name, worst] of Object.entries(off)) expect(worst, name).toBeLessThan(2e-5);
});

test("the advice that comes back is the slope of the mistake", async ({ page, isMobile }) => {
  test.skip(isMobile, "the same GPU as on a wide screen");
  await bring(page);
  const ratios = await page.evaluate(async () => {
    const H = (window as unknown as { parts: Parts }).parts;
    const ctx = H.createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const many = 64;
    // Four words, two of them at one place: a lamp also has to keep off where it has nothing to write.
    const words = [
      ["AB", "", "C"],
      ["", "D", ""],
      ["E", "", ""],
    ];
    const drawings = H.drawn(words, many, (px) => `800 ${px}px sans-serif`);
    const search = H.createSearch(ctx, many);
    search.begin(words, drawings, H.mulberry32(2));
    const first = await search.depths();
    const set = (depths: Float32Array) => {
      const texels = new Float32Array(4 * many * many);
      depths.forEach((deep, i) => (texels[4 * i] = deep));
      gl.bindTexture(gl.TEXTURE_2D, search.pane.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, many, gl.RGBA, gl.FLOAT, texels);
    };
    /** What the search makes smaller, from the light on the cards alone. */
    const mistake = async () => {
      let sum = 0;
      for (const [k, away] of H.PLACES.entries()) {
        // The first attempt looks a quarter of a step to the left of its points, and below them.
        const light = await H.download(ctx, search.light(away, 1, true, [-0.25, -0.25]));
        const { texels, ink } = drawings[k];
        const inkAt = (x: number, y: number, lamp: number) => {
          const one = (x: number, y: number) =>
            texels[4 * (Math.max(0, y) * many + Math.max(0, x)) + lamp];
          const row = (y: number) => 0.75 * one(x, y) + 0.25 * one(x - 1, y);
          return 0.75 * row(y) + 0.25 * row(y - 1);
        };
        for (const [lamp, kind] of H.LAMPS.entries()) {
          const bright = ink[lamp] ? (H.shareFor(5) * many ** 2) / ink[lamp] : 0;
          const half = H.CARD.map((share) => (share * H.shareOf(kind) * many) / 2);
          for (let y = 0; y < many; y++)
            for (let x = 0; x < many; x++) {
              const over = Math.max(
                Math.abs(x - many / 2) - half[0],
                Math.abs(y - many / 2) - half[1],
              );
              const inside = Math.min(1, Math.max(0, 0.5 - 0.1 * over));
              const at = 4 * (y * many + x) + lamp;
              const want = Math.sqrt((bright * inkAt(x, y, lamp)) / 255);
              sum += inside * (Math.sqrt(light[at]) - want) ** 2;
            }
        }
      }
      return sum;
    };
    search.attempt();
    // A tenth of the first advice goes into its mean.
    const state = await H.download(ctx, search.pane);
    const slope = first.map((_, i) => 10 * state[4 * i + 1]);
    const random = H.mulberry32(9);
    const found: number[] = [];
    for (let round = 0; round < 4; round++) {
      // A random half of the squares goes a little way uphill, and then the same way down.
      const way = first.map((deep, i) =>
        random() < 0.5 && deep > 0.1 && deep < H.DEEP - 0.1 ? 0.004 * Math.sign(slope[i]) : 0,
      );
      set(first.map((deep, i) => deep + way[i]));
      const up = await mistake();
      set(first.map((deep, i) => deep - way[i]));
      const down = await mistake();
      found.push((up - down) / (2 * way.reduce((sum, step, i) => sum + step * slope[i], 0)));
    }
    ctx.dispose();
    return found;
  });
  for (const ratio of ratios) expect(ratio).toBeCloseTo(1, 1);
});

test("every word is where it was asked for, in its own light, and in every piece", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "the same GPU as on a wide screen");
  await bring(page);
  const found = await page.evaluate(async () => {
    const H = (window as unknown as { parts: Parts }).parts;
    const ctx = H.createGL(document.createElement("canvas"));
    const { gl } = ctx;
    const many = 256;
    const words = [
      ["ONE", "HAS", "FOR"],
      ["CAN", "NINE", "ALL"],
      ["SAY", "WAYS", "LAMPS"],
    ];
    const drawings = H.drawn(words, many, (px) => `800 ${px}px sans-serif`);
    const search = H.createSearch(ctx, many);
    search.begin(words, drawings, H.mulberry32(1));
    while (search.attempts < H.ATTEMPTS) {
      for (let i = 0; i < 10; i++) search.attempt();
      await search.settled();
    }
    /** How alike the light of a lamp is to the letters of a word, wherever there is ink at all. */
    const alike = (light: Float32Array, k: number, lamp: number, mine: number) => {
      const inks = [k, mine].map((place) => drawings[place].texels);
      const [a, b]: number[][] = [[], []];
      for (let at = lamp; at < light.length; at += 4)
        if (inks.some((ink) => ink[at])) {
          a.push(light[at]);
          b.push(inks[1][at]);
        }
      const [ma, mb] = [a, b].map((row) => row.reduce((sum, v) => sum + v, 0) / row.length);
      const mixed = a.reduce((sum, v, i) => sum + (v - ma) * (b[i] - mb), 0);
      const [sa, sb] = [a.map((v) => v - ma), b.map((v) => v - mb)].map((row) =>
        Math.hypot(...row),
      );
      return mixed / (sa * sb);
    };
    /** The word with the least contrast, and the word that is most like one from another place. */
    const judge = async (beside: readonly [number, number] = [0, 0]) => {
      let [own, apart] = [Infinity, Infinity];
      for (const [k, away] of H.PLACES.entries()) {
        const light = await H.download(ctx, search.light(away, 1, false, beside));
        for (const { lamp, contrast } of H.judged(words, k, drawings[k], light)) {
          own = Math.min(own, contrast);
          for (const other of [(k + 1) % 3, (k + 2) % 3]) {
            // Both are asked at the places where either of the two has ink.
            const mine = alike(light, other, lamp, k);
            apart = Math.min(apart, mine - alike(light, k, lamp, other));
          }
        }
      }
      return { own, apart };
    };
    const whole = await judge();
    const between = await judge([0.5, 0.5]);
    // The same light without the shortcuts, through the middle of a word in the middle of them all.
    const light = await H.download(ctx, search.light(H.PLACES[1]));
    const row = { ...H.rowThrough(drawings[1].boxes[1], many), lamp: 1, away: H.PLACES[1] };
    const pane = { many, depths: await search.depths() };
    const [long] = [...H.sums({ pane, rows: [row] })];
    const at = (i: number) => (row.row + many / 2) * many + row.from + i * row.step + many / 2;
    const off = H.apart(
      long,
      long.map((_, i) => light[4 * at(i) + 1]),
    );
    const half = new Uint8Array(4 * many * many).map((_, i) =>
      (i >> 2) % many < many / 2 ? 255 : 0,
    );
    gl.bindTexture(gl.TEXTURE_2D, search.holes.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, many, many, gl.RGBA, gl.UNSIGNED_BYTE, half);
    const broken = await judge();
    const sum = (all: Float32Array) => all.reduce((a, v, i) => a + (i % 4 === 3 ? 0 : v), 0);
    const [covered, all] = [
      await H.download(ctx, search.light(H.PLACES[1])),
      await H.download(ctx, search.light(H.PLACES[1], 1, true)),
    ];
    const bound = drawings.flatMap(({ texels, boxes }) =>
      boxes.map(([left, right, low, high], lamp) => {
        const inked = (col: number, row: number) => texels[4 * (row * many + col) + lamp] > 0;
        const cols = Array.from({ length: many }, (_, x) => x).filter((x) =>
          Array.from({ length: many }, (_, y) => y).some((y) => inked(x, y)),
        );
        return {
          lamp,
          wide: cols[cols.length - 1] - cols[0],
          rim: Math.min(cols[0] - left, right - cols[cols.length - 1]) / (high - low),
        };
      }),
    );
    ctx.dispose();
    return {
      whole,
      between,
      broken,
      off,
      bound,
      // What is covered takes its light away, and nothing else. Without it all is as before.
      left: sum(covered) / sum(all),
      same: H.apart([...light.slice(0, 4 * many)], [...all.slice(0, 4 * many)]),
    };
  });
  expect(found.whole.own).toBeGreaterThan(4);
  expect(found.whole.apart).toBeGreaterThan(0.2);
  // And as well where no point of the picture is, in the middle between four of them.
  expect(found.between.own / found.whole.own).toBeGreaterThan(0.9);
  expect(found.broken.own).toBeGreaterThan(2.5);
  expect(found.off).toBeLessThan(0.05);
  expect(found.broken.own).toBeLessThan(found.whole.own);
  expect(found.left).toBeCloseTo(0.5, 1);
  expect(found.same).toBe(0);
  for (const { rim } of found.bound) expect(rim).toBeGreaterThan(0.05);
  // What one word needs more than another of its lamp would stay about it as a stain.
  for (const lamp of [0, 1, 2]) {
    const wide = found.bound.filter((one) => one.lamp === lamp).map((one) => one.wide);
    expect(Math.min(...wide) / Math.max(...wide)).toBeGreaterThan(0.7);
  }
});

test("the letters stand upright, and the rows in their order", async ({ page, isMobile }) => {
  test.skip(isMobile, "the same GPU as on a wide screen");
  await bring(page);
  const bright = await page.evaluate(async () => {
    const H = (window as unknown as { parts: Parts }).parts;
    const ctx = H.createGL(document.createElement("canvas"));
    const many = 128;
    // An L is no other letter upside down or in a mirror.
    const words = [["L"], ["L"]].map((row) => [...row, "", ""]).concat([["", "", ""]]);
    const drawings = H.drawn(words, many, (px) => `800 ${px}px sans-serif`);
    const search = H.createSearch(ctx, many);
    search.begin(words, drawings, H.mulberry32(1));
    while (search.attempts < H.ATTEMPTS) search.attempt();
    const pane = { many, depths: await search.depths() };
    // The long sum knows places on the card, in micrometres, and nothing of pictures or of steps.
    const [wide, high] = H.cardAt(H.PLACES[0]);
    const around = (lamp: number, x: number, y: number) => {
      let sum = 0;
      for (const dx of [-0.01, 0, 0.01])
        for (const dy of [-0.01, 0, 0.01])
          sum += H.lightAt(pane, lamp, [(x + dx) * wide, (y + dy) * high, H.PLACES[0]]);
      return sum / 9;
    };
    const [red, green] = H.linesAt(words, 0);
    const shape = (line: typeof red) => {
      const [left, right] = drawings[0].boxes[line.lamp].map(
        (step) => (step - many / 2) / (many * H.CARD[0] * H.shareOf(H.LAMPS[line.lamp])),
      );
      const [x, y] = [0.25 * (right - left), 0.36 * line.high];
      return [
        [-x, y],
        [x, y],
        [-x, -y],
        [x, -y],
      ].map(([across, up]) => around(line.lamp, across, line.up + up));
    };
    const found = { ups: [red.up, green.up], lamps: [red.lamp, green.lamp] };
    const shapes = [shape(red), shape(green)];
    ctx.dispose();
    return { ...found, shapes };
  });
  expect(bright.lamps).toEqual([0, 1]);
  expect(bright.ups[0]).toBeGreaterThan(0);
  expect(bright.ups[1]).toBeLessThan(0);
  for (const [topLeft, topRight, lowLeft, lowRight] of bright.shapes)
    for (const ink of [topLeft, lowLeft, lowRight]) expect(ink).toBeGreaterThan(2.5 * topRight);
});

test("the card shows other words at every place, and for every lamp", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/caustic-lens#hologram");
  // The light is on its way between the pane and the card from the first picture on.
  await expect(page.getByText(/^Polishing/)).toBeVisible();
  await expect
    .poll(async () => {
      const [beam, dark] = await glows(page, [
        [0.4, 0.4, 0.07, 0.15],
        [0.1, 0.15, 0.15, 0.1],
      ]);
      return beam / dark;
    })
    .toBeGreaterThan(2);
  await expect(spoken(page)).toHaveText("The card at 12 centimetres says ONE, CLEAR, PANE.", FOUND);
  await expect.poll(() => reading(page, "At worst"), FOUND).toBeGreaterThan(2.5);
  expect(await reading(page, "Letters to card")).toBeGreaterThan(4);

  await page.getByRole("button", { name: "18 cm" }).click();
  await expect(spoken(page)).toHaveText("The card at 18 centimetres says HAS, NINE, WORDS.");
  await expect(card(page)).toHaveValue("180");
  await page.getByRole("button", { name: "Green lamp" }).click();
  await expect(spoken(page)).toHaveText("The card at 18 centimetres says HAS, WORDS.");
  await card(page).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expect(card(page)).toHaveValue("183");
  await expect(spoken(page)).toContainText("The card at 18.3 centimetres");
  // Right behind the pane there is nothing to read. Beyond the last place there is, for a while.
  await card(page).fill("60");
  await expect(spoken(page)).toHaveText("The card at 6 centimetres shows no word that is sharp.");
  await card(page).fill("380");
  await expect(spoken(page)).toHaveText("The card at 38 centimetres says FOR, LAMPS.");

  // Half of the glass has all of the words, only not so clear.
  const whole = await reading(page, "Letters to card");
  await page.getByRole("button", { name: "Half" }).click();
  await expect.poll(() => reading(page, "Glass left")).toBeLessThan(60);
  await expect.poll(() => reading(page, "Letters to card"), FOUND).toBeLessThan(whole);
  expect(await reading(page, "At worst")).toBeGreaterThan(1.5);

  await expect(page.getByText(/^\s*One row through every word was added up again/)).toBeVisible(
    FOUND,
  );
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(spoken(page)).toHaveText("The card at 12 centimetres says ONE, CLEAR, PANE.", FOUND);
  await expect.poll(() => reading(page, "Glass left")).toBe(100);
  expect(problems).toEqual([]);
});

test("at first the card goes round by itself, and every place has its words", async ({ page }) => {
  await page.goto("/labs/caustic-lens#hologram");
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  for (const words of [
    "12 centimetres says ONE, CLEAR, PANE",
    "18 centimetres says HAS, NINE, WORDS",
  ])
    await expect(spoken(page)).toHaveText(`The card at ${words}.`, FOUND);
  await expect(spoken(page)).toHaveText(/^The card at 36 centimetres says/, FOUND);
  await expect(card(page)).toHaveValue("360");

  // Where a lamp has no word, the page says what its light is on the way to.
  const note = page.getByText(/^\s*Green has no word here/);
  await expect(note).toHaveCount(0);
  await page.getByLabel("Green, at 36 centimetres").fill("");
  await expect(note).toContainText("light on its way to CLEAR and NINE");
});

test("a hand is stronger than what moves by itself", async ({ page }) => {
  await page.goto("/labs/caustic-lens#hologram");
  const quarter = page.getByRole("button", { name: "A quarter" });
  // The pane is still being looked for, and is covered already.
  await quarter.click();
  await expect(quarter).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "36 cm" }).click();
  await card(page).focus();
  await page.keyboard.press("Home");
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveValue("60");
  // What has been covered is no mistake of the quick sum.
  const check = page.getByText(/^\s*One row through every word/);
  await expect(check).toBeVisible(FOUND);
  const worst = /by\s+(\d+)% in the worst row/.exec(await check.innerText());
  expect(Number(worst?.[1])).toBeLessThan(40);

  await page.getByRole("button", { name: "36 cm" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await page.waitForTimeout(1500);
  await expect(card(page)).toHaveValue("120");
  await expect(page.getByRole("button", { name: "Reset" })).toBeDisabled();
});

test("the words are in the address, and a pane may have one or none", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/caustic-lens#word=SUN&hologram");
  await expect(page.getByLabel("Blue, at 36 centimetres")).toHaveValue("NIGHT");
  await page.getByLabel("Red, at 18 centimetres").fill("HILL");
  await expect(page).toHaveURL(/#word=SUN&hologram&rest=MOON%0ASTARS%0AHILL%0A/);
  await page.reload();
  await expect(page.getByLabel("Red, at 18 centimetres")).toHaveValue("HILL");
  await expect(page.getByLabel("Blue, at 36 centimetres")).toHaveValue("NIGHT");

  // No first word is an answer too. And a link that names one word brings the others along.
  await page.getByLabel("Word", { exact: true }).fill("");
  await expect(page).toHaveURL(/#hologram&rest=%0AMOON%0ASTARS%0AHILL/);
  await page.reload();
  await expect(page.getByLabel("Red, at 18 centimetres")).toHaveValue("HILL");
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("");
  await page.evaluate(() => (location.hash = "#word=LIGHT&hologram"));
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("LIGHT");
  await expect(page.getByLabel("Red, at 18 centimetres")).toHaveValue("WAVES");
  // A word is a word, whatever signs are in it.
  await page.evaluate(() => (location.hash = "#word=A+$$&hologram"));
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("A $$");
  await expect(page.getByLabel("Green, at 12 centimetres")).toHaveValue("CLEAR");
  await expect(page.getByLabel("Blue, at 36 centimetres")).toHaveValue("LAMPS");

  await page.goto("/labs");
  await page.goto("/labs/caustic-lens#word=I&hologram&rest=");
  await expect(spoken(page)).toHaveText("The card at 12 centimetres says I.", FOUND);
  // A letter that is nothing but a bar still has something beside it.
  await expect.poll(() => reading(page, "At worst"), FOUND).toBeGreaterThan(5);
  expect(await reading(page, "At worst")).toBeLessThan(1e4);
  await page.getByRole("button", { name: "36 cm" }).click();
  await expect(spoken(page)).toHaveText("The card at 36 centimetres says nothing.");
  // The filler of Hangul is a letter, and nobody can see it.
  await page.getByLabel("Word", { exact: true }).fill(String.fromCodePoint(0x3164));
  await expect(spoken(page)).toHaveText("Type a word for the pane.");
  await expect(page.getByRole("button", { name: "Save the relief" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("the search goes on where nobody looks at the stage", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 500 });
  await page.goto("/labs/caustic-lens#hologram");
  await ready(page);
  // The card stays here. By itself it would go round.
  await page.getByRole("button", { name: "12 cm" }).click();
  const field = page.getByLabel("Blue, at 36 centimetres");
  await field.scrollIntoViewIfNeeded();
  await expect(page.locator(".stage")).not.toBeInViewport();
  await field.fill("NIGHT");
  await expect(spoken(page)).toHaveText("Looking for the relief of the pane.");
  await expect(spoken(page)).toHaveText("The card at 12 centimetres says ONE, CLEAR, PANE.", FOUND);
  await expect(page.locator(".stage")).not.toBeInViewport();
});

test("a hand moves the card and covers the glass, and the pane can be saved", async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob: Blob) => {
      Object.assign(window, { saved: blob });
      return create(blob);
    };
  });
  await page.goto("/labs/caustic-lens#hologram");
  await ready(page);
  const stage = page.locator(".stage canvas");
  await stage.scrollIntoViewIfNeeded();
  let box = (await stage.boundingBox())!;
  const at = (x: number, y: number) => [box.x + x * box.width, box.y + y * box.height] as const;
  await page.mouse.move(...at(0.6, 0.4));
  await page.mouse.down();
  await page.mouse.move(...at(0.75, 0.4), { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => Number(await card(page).inputValue())).toBeGreaterThan(150);

  await page.mouse.move(...at(isMobile ? 0.8 : 0.83, 0.8));
  await page.mouse.down();
  await page.mouse.move(...at(isMobile ? 0.84 : 0.87, 0.78), { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => reading(page, "Glass left")).toBeLessThan(100);
  // Where no glass is left there is no light, and nothing to compare.
  await page.getByRole("button", { name: "A quarter" }).click();
  await stage.scrollIntoViewIfNeeded();
  box = (await stage.boundingBox())!;
  const [x, y] = isMobile ? [0.84, 0.82] : [0.87, 0.79];
  await page.mouse.move(...at(x, y));
  await page.mouse.down();
  for (let k = 0; k <= 26; k++) {
    await page.mouse.move(...at(x - 0.09, y - 0.13 + k * 0.01));
    await page.mouse.move(...at(x + 0.09, y - 0.13 + k * 0.01));
  }
  await page.mouse.up();
  await expect.poll(() => reading(page, "Glass left")).toBe(0);
  await expect(spoken(page)).toHaveText(/ says nothing\.$/);
  await expect.poll(() => reading(page, "Letters to card")).toBe(0);

  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save the relief" }).click();
  expect((await saving).suggestedFilename()).toBe("mk01-hologram.png");
  const [wide, grey] = await page.evaluate(async () => {
    const image = await createImageBitmap((window as unknown as { saved: Blob }).saved);
    const g = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
    g.drawImage(image, 0, 0);
    const { data } = g.getImageData(0, 0, image.width, image.height);
    return [image.width, new Set(data.filter((_, i) => i % 4 === 0)).size];
  });
  expect(wide ** 2).toBe(await reading(page, "Squares"));
  expect(grey).toBeGreaterThan(200);
});
