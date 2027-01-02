import { expect, test, type Locator, type Page } from "@playwright/test";

// One word goes through every lab that takes one, and the address keeps it.
test.describe.configure({ timeout: 90_000 });

const word = (page: Page) => page.getByLabel("Word", { exact: true });
const media = (page: Page) => page.getByRole("navigation", { name: "The same word in" });

/** The keys that move a caret to an end differ from system to system. */
const caretAt = async (page: Page, at: number) => {
  await word(page).focus();
  await word(page).evaluate(
    (field: HTMLInputElement, place) => field.setSelectionRange(place, place),
    at,
  );
};

/** Types a word and clicks in the same breath, sooner than the address takes the word in. */
const typeAndClick = (page: Page, text: string, target: Locator) =>
  target.evaluate((element: HTMLElement, typed) => {
    const field = document.querySelector<HTMLInputElement>("input[id$='-word']")!;
    field.value = typed;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    element.click();
  }, text);

/** The field listens once the links beside it hold the word. */
async function open(page: Page, address: string) {
  await page.goto(address);
  await expect(media(page).getByRole("link", { name: "Light" })).toHaveAttribute("href", /#word=/);
}

test("a word goes from lab to lab, and a reload keeps it", async ({ page }) => {
  await open(page, "/labs/caustic-lens");
  await word(page).fill("Quartz");
  await expect(page).toHaveURL(/caustic-lens#word=Quartz$/);

  for (const [medium, address] of [
    ["Shadow", /caustic-lens#word=Quartz&shadow$/],
    ["Ink", /holo-cascade#word=Quartz$/],
    ["Particles", /glyph-suite#word=Quartz$/],
    ["Marbles", /glyph-suite#word=Quartz&marbles$/],
    ["Drums", /glyph-suite#word=Quartz&drum$/],
    ["Sound", /sonic-orbit#word=Quartz&sung$/],
    ["Bone", /bone-script#word=Quartz$/],
    ["Machine", /bone-script#word=Quartz&machine$/],
    ["Cells", /flicker-field#word=Quartz$/],
    ["Life", /flicker-field#word=Quartz&life$/],
    ["Chemistry", /flicker-field#word=Quartz&chemistry$/],
    ["Light", /caustic-lens#word=Quartz$/],
  ] as const) {
    await media(page).getByRole("link", { name: medium }).click();
    await expect(page).toHaveURL(address);
    await expect(word(page)).toHaveValue("Quartz");
    await expect(media(page).getByRole("link", { name: medium })).toHaveAttribute(
      "aria-current",
      "true",
    );
  }
  await expect(page.getByText("The glass for “Quartz” is ready.")).toBeAttached({
    timeout: 60_000,
  });

  await page.reload();
  await expect(word(page)).toHaveValue("Quartz");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(word(page)).toHaveValue("LIGHT");
  await expect(page).toHaveURL(/caustic-lens$/);
});

test("the word comes along by any other way too, until it is reset", async ({ page }) => {
  await open(page, "/labs/holo-cascade");
  await word(page).fill("물결");
  await expect(page).toHaveURL(/#word=/);
  await page.getByRole("link", { name: /^Next/ }).click();
  await expect(page).toHaveURL(/glyph-suite/);
  await expect(word(page)).toHaveValue("물결");
  await page.getByRole("radio", { name: "Drum" }).check();
  await expect(word(page)).toHaveValue("물결");
  await expect(page).toHaveURL(/#word=.*&drum$/);

  await page.getByRole("button", { name: "Reset" }).click();
  await page.goBack();
  await expect(page).toHaveURL(/holo-cascade/);
  for (const lab of [
    /sonic-orbit/,
    /bone-script/,
    /nine-points/,
    /one-cut/,
    /hang-true/,
    /caustic-lens/,
  ]) {
    await page.getByRole("link", { name: /^Previous/ }).click();
    await expect(page).toHaveURL(lab);
  }
});

test("a link with a word opens a lab with it, however odd the word", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push(request.url()));
  await open(
    page,
    "/labs/flicker-field#word=%3Cb%3E%F0%9F%91%A9%E2%80%8D%F0%9F%9A%80abcdefgh&chemistry",
  );
  await expect(word(page)).toHaveValue("<b>👩‍🚀abcd");
  await expect(page.locator(".stage [aria-live]")).toContainText("“<b>👩‍🚀abcd”", {
    timeout: 30_000,
  });
  // Another link to the same page changes the word without a reload.
  await page.evaluate(() => (location.hash = "#word=CELL"));
  await expect(word(page)).toHaveValue("CELL");
  expect(sent.filter((url) => /word=|CELL/.test(url))).toEqual([]);
});

test("links between the two sides of one lab work in any order", async ({ page }) => {
  await open(page, "/labs/glyph-suite#word=Quartz");
  const side = (name: string) => expect(page.getByRole("radio", { name })).toBeChecked();
  await page.getByRole("radio", { name: "Drum" }).check();
  await media(page).getByRole("link", { name: "Particles" }).click();
  await side("Swarm");
  await expect(page).toHaveURL(/#word=Quartz$/);
  await media(page).getByRole("link", { name: "Drums" }).press("Enter");
  await side("Drum");
  await expect(media(page).getByRole("link", { name: "Drums" })).toBeFocused();
  // And so does the choice itself, with the keys that every radio group has.
  await page.getByRole("radio", { name: "Drum" }).focus();
  await page.keyboard.press("ArrowLeft");
  await side("Marbles");
  await page.keyboard.press("ArrowRight");
  await side("Drum");
  await expect(page.getByRole("radio", { name: "Drum" })).toBeFocused();
  // A link to a place on the page says nothing of the lab.
  await page.getByRole("link", { name: "Skip to content" }).press("Enter");
  await side("Drum");
  await expect(word(page)).toHaveValue("Quartz");
});

test("what is chosen and typed before the page is live stays", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.addInitScript(() => {
    const hurry = () => {
      const drum = document.querySelector<HTMLInputElement>("input[type=radio][value=drum]");
      const field = document.querySelector<HTMLInputElement>("#gs-word");
      if (!drum || !field) return requestAnimationFrame(hurry);
      drum.checked = true;
      field.value = "Lo";
    };
    hurry();
  });
  await page.goto("/labs/glyph-suite");
  await expect(page.getByText("“Lo” is ready to strike.").first()).toBeAttached({
    timeout: 60_000,
  });
  await expect(page.getByRole("radio", { name: "Drum" })).toBeChecked();
  await expect(page).toHaveURL(/#word=Lo&drum$/);
  expect(problems).toEqual([]);
});

test("a word deleted before the page is live stays deleted", async ({ page }) => {
  await page.addInitScript(() => {
    const hurry = () => {
      const field = document.querySelector<HTMLInputElement>("#bs-word");
      if (!field) return requestAnimationFrame(hurry);
      field.value = "";
    };
    hurry();
  });
  await page.goto("/labs/bone-script");
  // The page is live, and has understood: before that the suggestion is marked as the word.
  await expect(page.getByRole("button", { name: "HOLD", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
    { timeout: 30_000 },
  );
  await expect(page.locator("#bs-word")).toHaveValue("");
});

test("a word is kept by whoever leaves at once, and forgotten by whoever resets at once", async ({
  page,
}) => {
  await open(page, "/labs/holo-cascade");
  await typeAndClick(page, "Quartz", page.getByRole("link", { name: /^Next/ }));
  await expect(page).toHaveURL(/glyph-suite#word=Quartz$/);
  await expect(word(page)).toHaveValue("Quartz");

  await typeAndClick(page, "Signal", page.getByRole("radio", { name: "Drum" }));
  await expect(word(page)).toHaveValue("Signal");
  await typeAndClick(page, "Matter", page.getByRole("button", { name: "Reset" }));
  // Longer than the address waits for more letters.
  await page.waitForTimeout(400);
  await expect(page).toHaveURL(/glyph-suite#drum$/);
  await page.getByRole("radio", { name: "Swarm" }).check();
  await expect(word(page)).toHaveValue("Mk.01");
});

test("the address decides, even with a word that the lab opens with", async ({ page }) => {
  await open(page, "/labs/holo-cascade#word=FLUID");
  await page.getByRole("link", { name: /^Next/ }).click();
  await expect(word(page)).toHaveValue("FLUID");
});

test("a word too long for one lab is whole again in the next", async ({ page }) => {
  await open(page, "/labs/glyph-suite#word=ABCDEFGHIJKL");
  await expect(word(page)).toHaveValue("ABCDEFGHIJKL");
  await media(page).getByRole("link", { name: "Light" }).click();
  await expect(word(page)).toHaveValue("ABCDEFGH");
  await media(page).getByRole("link", { name: "Particles" }).click();
  await expect(word(page)).toHaveValue("ABCDEFGHIJKL");
});

test("a full field takes no more letters, and leaves the ones it has", async ({ page }) => {
  await open(page, "/labs/caustic-lens#word=ABCDEFGH");
  await expect(word(page)).toHaveValue("ABCDEFGH");
  await caretAt(page, 0);
  await word(page).pressSequentially("XY");
  await expect(word(page)).toHaveValue("ABCDEFGH");
  await word(page).press("Delete");
  await word(page).pressSequentially("XY");
  await expect(word(page)).toHaveValue("XBCDEFGH");
});

test("a syllable is not cut while it is composed", async ({ page }) => {
  await open(
    page,
    "/labs/caustic-lens#word=%EA%B0%80%EB%82%98%EB%8B%A4%EB%9D%BC%EB%A7%88%EB%B0%94%EC%82%AC",
  );
  await expect(word(page)).toHaveValue("가나다라마바사");
  await caretAt(page, 7);
  const keys = await page.context().newCDPSession(page);
  const compose = (text: string) =>
    keys.send("Input.imeSetComposition", { text, selectionStart: 1, selectionEnd: 1 });
  for (const part of ["ㅎ", "하", "한"]) await compose(part);
  await expect(word(page)).toHaveValue("가나다라마바사한");
  // Without waiting for the end of the syllable, the glass is already on its way.
  await expect(page).toHaveURL(new RegExp(encodeURIComponent("한")));
  await keys.send("Input.insertText", { text: "한" });
  await compose("ㄱ");
  await expect(word(page)).toHaveValue("가나다라마바사한ㄱ");
  await keys.send("Input.insertText", { text: "글" });
  await expect(word(page)).toHaveValue("가나다라마바사한");
});

test("the bench hands the word to every lab, and keeps what was made of it", async ({ page }) => {
  await page.goto("/labs");
  const bench = page.getByRole("region", { name: "One word, fifteen ways to make it" });
  const links = bench.getByRole("listitem").getByRole("link");
  await expect(links).toHaveCount(15);
  await expect(links.first()).toHaveAttribute("href", /#word=/);
  await word(page).fill("Quartz");
  await expect(bench.getByText("0 of 15 checked")).toBeVisible();
  await expect(page).toHaveURL(/labs#word=Quartz$/);

  await bench.getByRole("link", { name: /^Light/ }).click();
  await expect(page).toHaveURL(/caustic-lens#word=Quartz$/);
  await expect(page.getByText(/^Checked with/)).toBeVisible({ timeout: 60_000 });
  await page.goBack();
  await expect(word(page)).toHaveValue("Quartz");
  await expect(bench.getByText("1 of 15 checked")).toBeVisible();
  await expect(bench.getByRole("link", { name: /^Light/ })).toContainText(
    /% of the light on the letters, of .*% asked for/,
  );

  // Of another word nothing is made yet, and the first one is not forgotten for it.
  await word(page).fill("OTHER");
  await expect(bench.getByText("0 of 15 checked")).toBeVisible();
  await word(page).fill("Quartz");
  await expect(bench.getByText("1 of 15 checked")).toBeVisible();
});
