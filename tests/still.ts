import type { Page } from "@playwright/test";

const shoot = async (page: Page) =>
  (await page.locator(".stage canvas").screenshot()).toString("base64");

/** The pixels of some screenshots, read in the page itself. */
const pixelsOf = (page: Page, shots: string[]) =>
  page.evaluateHandle(
    (shots) =>
      Promise.all(
        shots.map(async (shot) => {
          const bytes = Uint8Array.from(atob(shot), (sign) => sign.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const g = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          g.drawImage(image, 0, 0);
          return g.getImageData(0, 0, image.width, image.height).data;
        }),
      ),
    shots,
  );

/**
 * How many pixels of the stage look different after a while. A screenshot on a scaled screen may
 * differ by a shade along an edge though nothing has moved, so only clear differences count.
 */
export async function moved(page: Page, during: () => Promise<unknown>) {
  const before = await shoot(page);
  await during();
  const pixels = await pixelsOf(page, [before, await shoot(page)]);
  return pixels.evaluate(([a, b]) => {
    let different = 0;
    for (let i = 0; i < a.length; i += 4)
      if ([0, 1, 2].some((k) => Math.abs(a[i + k] - b[i + k]) > 40)) different += 1;
    return different;
  });
}

/** How many pixels of the stage are plainly blue, and how many nearly black. */
export async function inks(page: Page) {
  const pixels = await pixelsOf(page, [await shoot(page)]);
  return pixels.evaluate(([a]) => {
    let [blue, black] = [0, 0];
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 2] - a[i] > 80) blue += 1;
      if (a[i] + a[i + 1] + a[i + 2] < 150) black += 1;
    }
    return { blue, black };
  });
}
