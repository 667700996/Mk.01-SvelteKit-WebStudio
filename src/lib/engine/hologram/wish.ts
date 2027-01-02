/**
 * What is asked of a pane: for every lamp and every place of the card a word, or none. Words at the
 * same place stand under each other, so that all lamps can shine at once.
 */
import { CARD, LAMPS, shareOf } from "./light";

/** By lamp, and then by place. */
export type Words = readonly (readonly string[])[];
export const wanted = (words: Words) => words.flat().filter((word) => word.trim()).length;

/** Every line gets this much of the card's height, and a word so much of its width, at most. */
const LINES = [0.5, 0.34, 0.225];
const WIDE = 0.84;
/** Light can be steered, but not left over: what one word needs more than another of the same lamp
 * stays about it as a stain. So they are made equally wide, as far as letters can be stretched. */
const STRETCH = 1.35;
/** What lies so near to a word belongs to it, in shares of its height. It is less than lies between two. */
const AROUND = 0.1;

/** One word on the card: how high above its middle, in shares of its height. */
export interface Line {
  lamp: number;
  word: string;
  up: number;
  high: number;
}
/** Every lamp that has a word anywhere keeps its own row at every place. What it cannot help shining
 * there falls into that row, and not on the word of another lamp. */
export function linesAt(words: Words, place: number): Line[] {
  const used = LAMPS.map((_, lamp) => lamp).filter((lamp) => wanted([words[lamp]]));
  const step = 0.87 / Math.max(1, used.length);
  return used
    .map((lamp, i) => ({
      lamp,
      word: words[lamp][place].trim(),
      up: ((used.length - 1) / 2 - i) * step,
      high: LINES[used.length - 1],
    }))
    .filter(({ word }) => word);
}

/** How much of each step of the picture is ink, lamp by lamp in red, green and blue, from the bottom up. */
export interface Drawing {
  texels: Uint8Array;
  /** Ink in the picture of each lamp, in steps. */
  ink: number[];
  /** Where the word of each lamp begins and ends, with a little of the card around it: across, and up. */
  boxes: [left: number, right: number, low: number, high: number][];
}
export function drawn(words: Words, many: number, font: (px: number) => string): Drawing[] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = many;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.textAlign = "center";
  const lines = [0, 1, 2].map((place) =>
    linesAt(words, place).map((line) => {
      const [wide, tall] = CARD.map((share) => share * shareOf(LAMPS[line.lamp]) * many);
      g.font = font(many);
      const box = g.measureText(line.word);
      const height = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
      const share = Math.min((WIDE * wide) / box.width, (line.high * tall) / Math.max(1, height));
      // Where the line of writing has to lie for the letters to stand in the middle.
      const low = (share * (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent)) / 2;
      return {
        ...line,
        px: many * share,
        width: share * box.width,
        y: many / 2 - line.up * tall + low,
      };
    }),
  );
  const widest = LAMPS.map((_, lamp) =>
    Math.max(...lines.flat().map((line) => (line.lamp === lamp ? line.width : 0))),
  );
  return lines.map((there) => {
    const texels = new Uint8Array(4 * many * many);
    const ink = LAMPS.map(() => 0);
    const boxes: Drawing["boxes"] = LAMPS.map(() => [many, 0, many, 0]);
    for (const { lamp, word, px, width, y } of there) {
      const stretch = Math.min(STRETCH, widest[lamp] / width);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, many, many);
      g.setTransform(stretch, 0, 0, 1, many / 2, 0);
      g.font = font(px);
      g.fillText(word, 0, y);
      const { data } = g.getImageData(0, 0, many, many);
      for (let y = 0; y < many; y++)
        for (let x = 0; x < many; x++) {
          const covered = data[4 * ((many - 1 - y) * many + x) + 3];
          if (!covered) continue;
          texels[4 * (y * many + x) + lamp] = covered;
          ink[lamp] += covered / 255;
          const [left, right, low, top] = boxes[lamp];
          boxes[lamp] = [Math.min(left, x), Math.max(right, x), Math.min(low, y), Math.max(top, y)];
        }
      const [left, right, low, top] = boxes[lamp];
      const around = Math.ceil((top - low) * AROUND);
      boxes[lamp] = [left - around, right + around, low - around, top + around];
    }
    return { texels, ink, boxes };
  });
}

/** The words that leave ink. Some signs are there and cannot be seen, and a word of them is none. */
export const withInk = (words: Words, drawings: readonly Drawing[]): string[][] =>
  words.map((row, lamp) => row.map((word, place) => (drawings[place].ink[lamp] > 0 ? word : "")));

/** So many places along a row are enough to tell a letter from what is beside it. */
const ENOUGH = 90;
/** The row through the middle of a word, and how to walk along it, in steps from the middle. */
export function rowThrough([left, right, low, high]: Drawing["boxes"][number], many: number) {
  return {
    row: Math.round((low + high - many) / 2),
    from: left - many / 2,
    to: right + 1 - many / 2,
    step: Math.max(1, Math.round((right - left) / ENOUGH)),
  };
}

/** How much of a lamp's light is to go into each of its words. The more words, the less of it obeys. */
export const shareFor = (many: number) => 0.55 / (1 + many / 10);

export interface Result {
  lamp: number;
  place: number;
  word: string;
  /** How many times brighter the letters are than the card around them. */
  contrast: number;
  /** Of all the light of the lamp, so much falls on the letters. */
  share: number;
}
/** How many times brighter it is on ink than beside it. Where a letter has its edge, nothing is counted. */
export function contrastOf(light: ArrayLike<number>, ink: ArrayLike<number>) {
  let [on, letters, off, beside] = [0, 0, 0, 0];
  for (let i = 0; i < ink.length; i++) {
    if (ink[i] > 250) {
      on += light[i];
      letters += 1;
    } else if (ink[i] < 5) {
      off += light[i];
      beside += 1;
    }
  }
  // No light is no contrast.
  return on && on / Math.max(1, letters) / (off / Math.max(1, beside));
}

/** `light` is a picture of a place: the brightness for each lamp, in red, green and blue. An eye
 * sees all lamps that are on, and so does this. Only what lies between the letters and right around
 * them counts as the card beside a word. */
export function judged(
  words: Words,
  place: number,
  { texels, boxes }: Drawing,
  light: Float32Array,
  on: readonly boolean[] = [true, true, true],
): Result[] {
  const many = Math.sqrt(texels.length / 4);
  return linesAt(words, place)
    .filter(({ lamp }) => on[lamp])
    .map(({ lamp, word }) => {
      const [seen, ink]: number[][] = [[], []];
      let share = 0;
      const [left, right, low, high] = boxes[lamp];
      // The same spot on the card is another step in the picture of another lamp.
      const others = LAMPS.map((other) => shareOf(other) / shareOf(LAMPS[lamp]));
      for (let y = low; y <= high; y++)
        for (let x = left; x <= right; x++) {
          const at = 4 * (y * many + x) + lamp;
          let sum = 0;
          others.forEach((ratio, other) => {
            if (!on[other]) return;
            const [col, row] = [x, y].map((step) =>
              Math.round((step - many / 2) * ratio + many / 2),
            );
            sum += light[4 * (row * many + col) + other];
          });
          seen.push(sum);
          ink.push(texels[at]);
          share += texels[at] > 250 ? light[at] / many ** 2 : 0;
        }
      return { lamp, place, word, contrast: contrastOf(seen, ink), share };
    });
}
