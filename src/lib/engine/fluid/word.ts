/**
 * A word as the solver sees it: how much of each cell its letters cover.
 * Drawn eight times finer than the grid and averaged down, so a cell on the
 * edge of a stroke knows how far in it lies.
 */
const FINER = 8;
/** Space added between letters, in ems: ink has to get in and out of there. */
const TRACKING = 0.04;

export interface WordShape {
  /** Coverage 0…1 per cell, row 0 at the bottom, as textures are. */
  coverage: Float32Array;
  /** Cells of ink the word needs. Zero when there is nothing to draw. */
  mass: number;
  /** Half the width of the word, in cells. */
  half: number;
}

export function rasteriseWord(
  text: string,
  width: number,
  height: number,
  font: (px: number) => string,
): WordShape {
  const coverage = new Float32Array(width * height);
  const canvas = document.createElement("canvas");
  canvas.width = width * FINER;
  canvas.height = height * FINER;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;

  const set = (px: number) => {
    g.font = font(px);
    if ("letterSpacing" in g) g.letterSpacing = `${px * TRACKING}px`;
  };
  const px = canvas.height * 0.62;
  set(px);
  set(px * Math.min(1, (canvas.width * 0.84) / Math.max(1, g.measureText(text).width)));
  g.textAlign = "center";
  const box = g.measureText(text);
  // Centre the ink itself, not the line box around it.
  const baseline = (canvas.height + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
  g.fillText(text, canvas.width / 2, baseline);

  const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
  let mass = 0;
  for (let y = 0; y < canvas.height; y++)
    for (let x = 0; x < canvas.width; x++) {
      const alpha = data[(y * canvas.width + x) * 4 + 3] / 255 / FINER ** 2;
      coverage[(height - 1 - Math.floor(y / FINER)) * width + Math.floor(x / FINER)] += alpha;
      mass += alpha;
    }
  return { coverage, mass, half: Math.max(4, box.width / 2 / FINER) };
}
