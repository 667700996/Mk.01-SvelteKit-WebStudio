import { expect, test, type Page } from "@playwright/test";

const verdict = (page: Page) => page.locator(".verdict");
const row = (page: Page, name: string) =>
  page.locator(".line > li").filter({ has: page.getByRole("heading", { name, exact: true }) });
const names = (page: Page) => page.locator(".line h2 a").allInnerTexts();
/** Two decimals of what each hand passed on, to tell pictures apart. */
const inks = (page: Page) =>
  page.locator(".line .came canvas").evaluateAll((all) =>
    (all as HTMLCanvasElement[]).map((canvas) => {
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0;
      for (let i = 3; i < data.length; i += 4) sum += data[i] * ((i % 9973) + 1);
      return sum;
    }),
  );

async function open(page: Page, word: string) {
  await page.goto(`/labs/relay#word=${encodeURIComponent(word)}`);
  await expect(verdict(page)).toContainText(`“${word}”`, { timeout: 90_000 });
}

// Six engines work one after the other, on whatever machine this is.
test.describe.configure({ timeout: 180_000 });

test("a word goes through six engines, and comes out", async ({ page }) => {
  await open(page, "LIGHT");
  await expect(verdict(page)).toHaveText("“LIGHT” went in, and “LIGHT” is what the reader reads.");
  const [printed, ...said] = await page.locator(".line figcaption").allInnerTexts();
  expect(printed).toBe("Reads LIGHT");
  expect(said).toHaveLength(18);
  const like = (text: string) => Number(/(\d+)% like what it was given/.exec(text)![1]);
  for (let i = 0; i < said.length; i += 3) {
    const [cause, came] = said.slice(i);
    expect(cause).toMatch(/\d/);
    expect(came).toMatch(/^\d\d% like what it was given, reads LIGHT$/);
  }
  // What comes of the picture itself is something else, each time.
  const taken = page.locator(".line .taken figcaption");
  await expect(taken.last()).toContainText("like what it was given", { timeout: 90_000 });
  for (const [i, text] of (await taken.allInnerTexts()).entries()) {
    expect(like(text)).toBeLessThan(like(said[3 * i + 1]) - 15);
    expect(text).not.toContain("reads LIGHT");
  }
  expect(new Set(await inks(page)).size).toBe(6);

  // Once more round, from what is left of it.
  await page.getByRole("button", { name: "Another lap" }).click();
  await expect(page.getByRole("heading", { name: "What goes into lap 2" })).toBeVisible();
  await expect(page.locator(".ask [aria-live]").first()).toHaveText(
    "Lap 1 read “LIGHT”. Lap 2 begins.",
  );
  await expect(verdict(page)).toContainText("after 2 laps", { timeout: 90_000 });
  const laps = page.getByLabel("What was read after each lap").getByRole("listitem");
  await expect(laps).toHaveCount(2);

  // The same word again is no new word.
  await page.getByLabel("Word", { exact: true }).fill("LIGHT ");
  await page.waitForTimeout(900);
  await expect(laps).toHaveCount(2);
});

test("whoever stands before a change is not asked again", async ({ page }) => {
  await open(page, "Hi");
  const before = await inks(page);
  await row(page, "Shadow").getByRole("button", { name: "Move Shadow up" }).click();
  await expect(page.getByRole("button", { name: "Move Shadow up" })).toBeFocused();
  expect(await names(page)).toEqual(["Machine", "Marbles", "Sound", "Light", "Shadow", "Life"]);
  await expect(verdict(page)).toContainText("“Hi”", { timeout: 60_000 });
  expect((await inks(page)).slice(0, 4)).toEqual(before.slice(0, 4));

  // The other way, the row itself is moved, and the focus stays with it all the same.
  await page.getByRole("button", { name: "Move Shadow down" }).press("Enter");
  await expect(page.getByRole("button", { name: "Move Shadow down" })).toBeFocused();
  await expect(page.getByText("Shadow is number 6 of 6 now.")).toBeAttached();
  expect(await names(page)).toEqual(["Machine", "Marbles", "Sound", "Light", "Life", "Shadow"]);
  await expect(verdict(page)).toContainText("“Hi”", { timeout: 60_000 });

  const leave = row(page, "Shadow").getByRole("button", { name: "Leave out Shadow" });
  await leave.click();
  await expect(leave).toHaveAttribute("aria-pressed", "true");
  await expect(row(page, "Shadow").locator("canvas")).toHaveCount(0);
  await expect(verdict(page)).toContainText("“Hi”", { timeout: 60_000 });
  // Life got what it had got at first, and did the same with it.
  expect((await inks(page))[4]).toBe(before[4]);

  for (const name of ["Machine", "Marbles", "Sound", "Light", "Life"])
    await page.getByRole("button", { name: `Leave out ${name}` }).click();
  await expect(verdict(page)).toHaveText("Nobody is left to pass it on.");
  await expect(page.getByRole("button", { name: "Another lap" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("a wipe spoils it for all that follow", async ({ page }) => {
  await open(page, "HE");
  const before = await inks(page);
  await row(page, "Light").getByRole("button", { name: "Wipe what Light passed on" }).click();
  await expect(row(page, "Light").locator(".came figcaption")).toHaveText(
    /^Wiped over by hand, reads /,
    {
      timeout: 60_000,
    },
  );
  await expect(verdict(page)).toContainText("“HE”", { timeout: 60_000 });
  const after = await inks(page);
  expect(after.slice(0, 3)).toEqual(before.slice(0, 3));
  for (const i of [3, 4, 5]) expect(after[i]).not.toBe(before[i]);
});

test("a finger that scrolls wipes nothing, and one that goes sideways does", async ({ page }) => {
  await open(page, "I");
  const caption = row(page, "Shadow").locator(".came figcaption");
  const touch = (moves: [string, number, number][]) =>
    row(page, "Shadow")
      .locator(".came canvas")
      .evaluate((canvas, moves) => {
        const box = canvas.getBoundingClientRect();
        canvas.setPointerCapture = () => {};
        for (const [type, x, y] of moves)
          canvas.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 5,
              pointerType: "touch",
              clientX: box.x + x * box.width,
              clientY: box.y + y * box.height,
              bubbles: true,
            }),
          );
      }, moves);
  await touch([
    ["pointerdown", 0.5, 0.5],
    ["pointermove", 0.5, 0.8],
    ["pointercancel", 0.5, 0.8],
  ]);
  await touch([
    ["pointerdown", 0.5, 0.5],
    ["pointerup", 0.5, 0.5],
  ]);
  await expect(caption).toHaveText(/like what it was given/);
  await touch([
    ["pointerdown", 0.3, 0.5],
    ["pointermove", 0.5, 0.52],
    ["pointermove", 0.7, 0.5],
    ["pointerup", 0.7, 0.5],
  ]);
  await expect(caption).toHaveText(/^Wiped over by hand/);
});

test("a mouse wipes too, and the last picture is read again", async ({ page }) => {
  await open(page, "I");
  const last = row(page, "Shadow").locator(".came canvas");
  await last.scrollIntoViewIfNeeded();
  const box = (await last.boundingBox())!;
  for (const side of [0.44, 0.5, 0.56]) {
    await page.mouse.move(box.x + side * box.width, box.y + 0.1 * box.height);
    await page.mouse.down();
    await page.mouse.move(box.x + side * box.width, box.y + 0.9 * box.height, { steps: 8 });
    await page.mouse.up();
    await expect(verdict(page)).toContainText("“I”", { timeout: 30_000 });
  }
  await expect(verdict(page)).toHaveText("“I” went in. Nothing that can be read came out.");
});

test("a word that the reader does not know is passed on all the same", async ({ page }) => {
  await open(page, "빛");
  await expect(verdict(page)).toHaveText(
    "“빛” has been passed on. What is left of it is for you to say.",
  );
  await expect(row(page, "Shadow").locator(".came figcaption")).toHaveText(
    /^\d+% like what it was given$/,
  );
  await page.getByLabel("Word", { exact: true }).fill("");
  await expect(verdict(page)).toHaveText("Type a word to pass on.");
});

test("the bench sends its word to the relay, and the relay to a lab", async ({ page }) => {
  await page.goto("/labs#word=Hi");
  const link = page.getByRole("link", { name: "Pass it on" });
  await expect(link).toHaveAttribute("href", /word=Hi$/);
  await link.click();
  await expect(page).toHaveURL(/labs\/relay#word=Hi$/);
  await expect(page.getByLabel("Word", { exact: true })).toHaveValue("Hi");
  await row(page, "Machine").getByRole("link", { name: "Machine" }).click();
  await expect(page).toHaveURL(/bone-script#word=Hi&machine$/);
});
