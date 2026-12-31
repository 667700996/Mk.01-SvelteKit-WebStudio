import type { Page } from "@playwright/test";

/**
 * How many pixels of the stage look different after a while. A screenshot on a scaled screen may
 * differ by a shade along an edge though nothing has moved, so only clear differences count.
 */
export async function moved(page: Page, during: () => Promise<unknown>) {
  const stage = page.locator(".stage canvas");
  const shoot = async () => (await stage.screenshot()).toString("base64");
  const before = await shoot();
  await during();
  const after = await shoot();
  return page.evaluate(
    async (shots: string[]) => {
      const [a, b] = await Promise.all(
        shots.map(async (shot) => {
          const bytes = Uint8Array.from(atob(shot), (sign) => sign.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const g = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          g.drawImage(image, 0, 0);
          return g.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let different = 0;
      for (let i = 0; i < a.length; i += 4)
        if ([0, 1, 2].some((k) => Math.abs(a[i + k] - b[i + k]) > 40)) different += 1;
      return different;
    },
    [before, after],
  );
}
