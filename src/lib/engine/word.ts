/**
 * A word as the engines see it: how much of each cell its letters cover.
 * Drawn several times finer than the grid and averaged down, so a cell on the
 * edge of a stroke knows how far in it lies.
 */
/** Space added between letters, in ems: ink has to get in and out of there. */
const TRACKING = 0.04;

/**
 * Waits for the typeface, and says whether it was late. A font comes in parts, one for each
 * alphabet, and this word may be the first to need one of them. A slow line does not hold a lab up:
 * after `patience` milliseconds the word is drawn in what the system has.
 */
export async function typeReady(canvas: Element, word: string, weight = 700, patience = 1500) {
  const font = `${weight} 64px ${getComputedStyle(canvas).fontFamily}`;
  const text = word || "A";
  if (document.fonts.check(font, text)) return false;
  const loaded = document.fonts.load(font, text).then(
    () => true,
    () => false,
  );
  if (patience === Infinity) return loaded;
  return Promise.race([loaded, new Promise<boolean>((turn) => setTimeout(turn, patience, false))]);
}

/**
 * Letters that stand side by side, from left to right. In other scripts they join, stack or run
 * the other way: a word in one of those is drawn whole, as a browser writes it, and stays whole.
 */
const APART =
  /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Common}\p{Script=Inherited}]*$/u;

/** The parts of a word that can be moved apart, as people count letters. */
export function partsOf(word: string) {
  const whole = word.normalize("NFC").trim();
  if (!APART.test(whole)) return [whole];
  return [...new Intl.Segmenter().segment(whole)].map(({ segment }) => segment);
}

export interface WordShape {
  /** Coverage 0…1 per cell, row 0 at the bottom, as textures are. */
  coverage: Float32Array;
  /** Cells of ink the word needs. Zero when there is nothing to draw. */
  mass: number;
  /** Half the width of the word, in cells. */
  half: number;
  /** Where the middle of each letter lies across, in cells. */
  middles: number[];
}

export function rasteriseWord(
  text: string,
  width: number,
  height: number,
  font: (px: number) => string,
  finer = 8,
): WordShape {
  const coverage = new Float32Array(width * height);
  const canvas = document.createElement("canvas");
  canvas.width = width * finer;
  canvas.height = height * finer;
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
      const alpha = data[(y * canvas.width + x) * 4 + 3] / 255 / finer ** 2;
      coverage[(height - 1 - Math.floor(y / finer)) * width + Math.floor(x / finer)] += alpha;
      mass += alpha;
    }
  const wide = (part: string) => g.measureText(part).width;
  const letters = [...text];
  const middles = letters.map((letter, i) => {
    const before = wide(letters.slice(0, i).join(""));
    return (canvas.width / 2 - box.width / 2 + before + wide(letter) / 2) / finer;
  });
  return { coverage, mass, half: Math.max(4, box.width / 2 / finer), middles };
}
