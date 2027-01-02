import { expect, test, type Page } from "@playwright/test";
import { reading } from "./page";

// Caustic Lens, a solid: one thing on a turntable, and another word in its shadow at every stop.
test.describe.configure({ timeout: 120_000 });

const FOUND = { timeout: 75_000 };
const spoken = (page: Page) => page.locator(".stage [aria-live]");
const turntable = (page: Page) => page.getByRole("slider", { name: "Turntable" });
const stops = (page: Page) => page.getByRole("group", { name: "Turn it to" }).getByRole("button");

/** Keeps the file that the page hands over, so that a test can look inside. */
const keepSolid = (page: Page) =>
  page.addInitScript(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob: Blob) => {
      Object.assign(window, { solid: blob });
      return create(blob);
    };
  });

/** The stage without its readouts, small. */
const picture = (page: Page) =>
  page.locator(".stage canvas").evaluate(
    (canvas: HTMLCanvasElement) =>
      new Promise<number[]>((resolve) => {
        requestAnimationFrame(() => {
          const small = document.createElement("canvas");
          [small.width, small.height] = [64, 40];
          const g = small.getContext("2d")!;
          g.drawImage(canvas, 0, 0, 64, 40);
          resolve([...g.getImageData(0, 0, 64, 40).data]);
        });
      }),
  );

test("one solid casts three words, and says how well", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/caustic-lens#shadow");
  await expect(spoken(page)).toHaveText("The solid for “LIGHT”, “SHADE”, “GLASS” is ready.", FOUND);
  const check = page.getByText(/^Its triangles were laid over the words/);
  await expect(check).toBeVisible(FOUND);
  const shares = [...(await check.innerText()).matchAll(/([\d.]+)% of ([A-Z]+)/g)];
  expect(shares.map(([, , word]) => word)).toEqual(["LIGHT", "SHADE", "GLASS"]);
  for (const [, share] of shares) expect(Number(share)).toBeGreaterThan(98);

  // The weights stand in the order that they must.
  const [largest, cells, bone, floor] = [
    await reading(page, "Largest solid"),
    await reading(page, "This one"),
    await reading(page, "Its bone"),
    await reading(page, "Never under"),
  ];
  expect(largest).toBeGreaterThan(cells);
  expect(cells).toBeGreaterThan(bone);
  expect(bone).toBeGreaterThan(floor);
  expect(floor).toBeGreaterThan(0);

  // Without motion the table stands still, and jumps when it is told to.
  await expect(turntable(page)).toHaveValue("0");
  await stops(page).filter({ hasText: "GLASS" }).click();
  await expect(turntable(page)).toHaveValue("120");
  await expect(page.locator(".stage")).toContainText(/word 3 of 3 \/ glass/i);
  await page.getByRole("button", { name: "Turn it round" }).click();
  await expect(turntable(page)).toHaveValue("0");
  await turntable(page).fill("30");
  await expect(page.locator(".stage")).toContainText(/between words/i);
  expect(problems).toEqual([]);
});

test("the table turns by itself, and stops for a hand", async ({ page }) => {
  await page.goto("/labs/caustic-lens#word=SUN&shadow");
  await expect(spoken(page)).toHaveText(/The solid for “SUN”.* is ready\./, FOUND);
  await expect
    .poll(async () => Number(await turntable(page).inputValue()), FOUND)
    .toBeGreaterThan(20);
  await turntable(page).fill("90");
  await page.waitForTimeout(3500);
  await expect(turntable(page)).toHaveValue("90");
  await page.getByRole("button", { name: "Turn it round" }).click();
  // It turns while somebody can see it.
  await page.locator(".stage canvas").scrollIntoViewIfNeeded();
  await expect(turntable(page)).not.toHaveValue("90", { timeout: 20_000 });
  await page.getByRole("button", { name: "Stop turning" }).click();
  const at = await turntable(page).inputValue();
  await page.waitForTimeout(3000);
  await expect(turntable(page)).toHaveValue(at);
});

test("two words, one, or none are fine as well, and the address keeps them", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/caustic-lens#word=ALIVE&shadow");
  await page.getByLabel("Second word").fill("Hello");
  await page.getByLabel("Third word").fill("");
  await expect(spoken(page)).toHaveText("The solid for “ALIVE”, “Hello” is ready.", FOUND);
  await expect(page.getByText("The words do not get in each other’s way.")).toBeVisible(FOUND);
  await expect(stops(page)).toHaveText(["ALIVE", "Hello"]);
  await stops(page).last().click();
  await expect(turntable(page)).toHaveValue("90");
  await expect(page).toHaveURL(/#word=ALIVE&shadow&second=Hello&third$/);
  await page.reload();
  await expect(spoken(page)).toHaveText("The solid for “ALIVE”, “Hello” is ready.", FOUND);
  // They wait while the light goes through glass, whose address does not speak of them.
  await page.getByRole("radio", { name: "A lens" }).check();
  await expect(page).toHaveURL(/caustic-lens#word=ALIVE$/);
  await page.getByRole("radio", { name: "A solid" }).check();
  await expect(page.getByLabel("Second word")).toHaveValue("Hello");
  await expect(page.getByLabel("Third word")).toHaveValue("");

  await page.getByLabel("Second word").fill(" ");
  await expect(spoken(page)).toHaveText("The solid for “ALIVE” is ready.", FOUND);
  await page.getByLabel("Word", { exact: true }).fill(" ");
  await expect(spoken(page)).toHaveText("Type a word for the shadow.");
  await expect(page.getByRole("button", { name: "Save as STL" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("words that destroy each other are helped, or the page says what is lost", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Above a dash nothing may stop the light, so nothing could stand there but for the posts.
  await page.goto("/labs/caustic-lens#word=-&shadow&second=WORD&third");
  await expect(spoken(page)).toHaveText("The solid for “-”, “WORD” is ready.", FOUND);
  await expect(page.getByText(/Two posts stand beside “-”/)).toBeVisible();
  const check = page.getByText(/^Its triangles were laid over the words/);
  await expect(check).toContainText(/Dark: 9\d\.\d% of -, (9\d|100)\.\d% of WORD/, FOUND);
  // What the plain way comes to follows when there is time for it.
  await expect(check).toContainText(
    /loose pieces in the air\. Once those have fallen,\s+0\.0%/,
    FOUND,
  );

  // Three such words are beyond help. It is said aloud, below, and over the picture.
  const lost = /\d+% of “=”.* stays lit: the words forbid each other that much\./;
  await page.getByLabel("Word", { exact: true }).fill("~");
  await page.getByLabel("Second word").fill("=");
  await page.getByLabel("Third word").fill("+");
  await expect(spoken(page)).toHaveText(
    new RegExp(`^The solid for “~”, “=”, “\\+” is ready\\. .*${lost.source}`),
    FOUND,
  );
  await expect(page.locator(".note").filter({ hasText: lost })).toBeVisible();
  await stops(page).nth(1).click();
  await expect(page.locator(".stage")).toContainText(/word 2 of 3 \/ = \/ \d+% lost/i);
});

test("the picture turns with the slider, and the solid can be saved", async ({ page }) => {
  await keepSolid(page);
  await page.addInitScript(() => {
    // The test looks at the picture after it was drawn.
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      options?: object,
    ) {
      return get.call(this, id, { ...options, preserveDrawingBuffer: true });
    } as typeof get;
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/labs/caustic-lens#word=LIGHT&shadow");
  await expect(spoken(page)).toHaveText(/is ready/, FOUND);
  const first = await picture(page);
  await turntable(page).fill("60");
  await expect
    .poll(async () => {
      const now = await picture(page);
      return now.filter((v, i) => Math.abs(v - first[i]) > 24).length / now.length;
    })
    .toBeGreaterThan(0.03);

  const saving = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as STL" }).click();
  expect((await saving).suggestedFilename()).toBe("mk01-shadow.stl");
  const [triangles, bytes] = await page.evaluate(async () => {
    const data = await (window as unknown as { solid: Blob }).solid.arrayBuffer();
    return [new DataView(data).getUint32(80, true), data.byteLength];
  });
  expect(triangles).toBeGreaterThan(10_000);
  expect(bytes).toBe(84 + 50 * triangles);
});

test("the saved solid casts the words as a browser writes them", async ({ page, isMobile }) => {
  test.skip(isMobile, "the same file as on a wide screen");
  await keepSolid(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const words = ["LIFE", "שלום"];
  await page.goto(
    `/labs/caustic-lens#word=LIFE&shadow&second=${encodeURIComponent(words[1])}&third`,
  );
  await expect(spoken(page)).toHaveText("The solid for “LIFE”, “שלום” is ready.", FOUND);
  await page.getByRole("button", { name: "Save as STL" }).click();
  await expect.poll(() => page.evaluate(() => "solid" in window)).toBe(true);
  const alike = await page.evaluate(async (names) => {
    const data = new DataView(await (window as unknown as { solid: Blob }).solid.arrayBuffer());
    const { fontFamily } = getComputedStyle(document.body);
    const [w, h] = [400, 200];
    const sheet = () => {
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [w, h];
      return canvas.getContext("2d", { willReadFrequently: true })!;
    };
    const inked = (g: CanvasRenderingContext2D) => {
      const { data: px } = g.getImageData(0, 0, w, h);
      return Array.from({ length: w * h }, (_, i) => px[4 * i + 3] > 127);
    };
    return names.map((name, k) => {
      // The solid is lit along y first, and after a quarter turn along x. Its letters begin
      // over the plinth, 3 of 160 cells of 100 mm.
      const cast = sheet();
      const base = (3 / 160) * 100;
      const tall = (73 / 160) * 100;
      for (let i = 0; i < data.getUint32(80, true); i++) {
        const [a, b, c] = [0, 1, 2].map((n) => {
          const at = 84 + 50 * i + 12 + 12 * n;
          return [
            w / 2 + (data.getFloat32(at + 4 * k, true) / 100) * w,
            h - ((data.getFloat32(at + 8, true) - base) / tall) * h,
          ];
        });
        // Every triangle has a twin on the other side of the solid, turned the other way.
        if ((b[0] - a[0]) * (c[1] - a[1]) > (c[0] - a[0]) * (b[1] - a[1])) {
          cast.moveTo(a[0], a[1]);
          cast.lineTo(b[0], b[1]);
          cast.lineTo(c[0], c[1]);
        }
        if (i % 2000 === 1999) {
          cast.fill();
          cast.beginPath();
        }
      }
      cast.fill();
      const shadow = inked(cast);
      const like = (mirrored: boolean) => {
        const g = sheet();
        g.font = `800 100px ${fontFamily}`;
        const box = g.measureText(name);
        const wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
        const high = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
        if (mirrored) g.setTransform(-1, 0, 0, 1, w, 0);
        g.transform((0.98 * w) / wide, 0, 0, h / high, 0.01 * w, 0);
        g.fillText(name, box.actualBoundingBoxLeft, box.actualBoundingBoxAscent);
        const written = inked(g);
        let [both, either] = [0, 0];
        written.forEach((ink, i) => {
          if (ink && shadow[i]) both++;
          if (ink || shadow[i]) either++;
        });
        return both / either;
      };
      return [like(false), like(true)];
    });
  }, words);
  for (const [right, mirrored] of alike) {
    expect(right).toBeGreaterThan(0.88);
    expect(mirrored).toBeLessThan(0.6);
  }
});
