/** Sound: a few seconds whose picture, pitch over time, is the picture. */
import { findSound, printOf, SOLD } from "../../audio/find";
import { FINE, HIGHEST, LETTERS, LOWEST, NOTE, RATE, strength } from "../../audio/picture";
import { at, blank, HIGH, pictureOf, WIDE } from "../picture";
import { Nothing, type Hand } from "./hand";

/** A sound that looks like the picture: its samples, `RATE` a second. */
export const sound: Hand<Float32Array> = {
  *find(seen) {
    const { width, height } = LETTERS;
    const middle = pictureOf(seen);
    const letters = new Float32Array(width * height);
    const scale = WIDE / width;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        letters[(height - 1 - y) * width + x] = at(
          middle,
          (x + 0.5) * scale,
          HIGH / 4 + (y + 0.5) * scale,
        );
    for (const news of findSound({ letters, voice: "solid" })) {
      // What is sold has six samples for each of these, and says no more.
      if (news.type === "done") return news.samples.filter((_, i) => i % (SOLD / RATE) === 0);
      yield;
    }
    throw new Nothing("no sound");
  },
  /** How it looks: when, and at which pitch, there is how much of it. */
  happen(samples) {
    const seen = printOf(samples);
    const { columns, pitches, from, step: apart } = FINE;
    const print = blank(columns, pitches);
    for (let j = 0; j < columns; j++)
      for (let k = 0; k < pitches; k++)
        print.ink[k * columns + j] = Math.min(1, strength(seen[j * pitches + k]));
    const [bottom, top] = [(LOWEST - 0.5) * NOTE, (HIGHEST + 0.5) * NOTE];
    const out = blank();
    for (let y = HIGH / 4; y < (3 * HIGH) / 4; y++)
      for (let x = 0; x < WIDE; x++) {
        const pitch = top - ((y + 0.5 - HIGH / 4) / (HIGH / 2)) * (top - bottom);
        out.ink[y * WIDE + x] = at(
          print,
          ((x + 0.5) / WIDE) * columns,
          (pitch - from) / apart + 0.5,
        );
      }
    return out;
  },
  show(samples) {
    const picture = blank();
    const loudest = samples.reduce((a, b) => Math.max(a, Math.abs(b)), 1e-9);
    const each = samples.length / WIDE;
    for (let x = 0; x < WIDE; x++) {
      let most = 0;
      for (let i = Math.floor(x * each); i < (x + 1) * each; i++)
        most = Math.max(most, Math.abs(samples[i] ?? 0));
      const tall = 1 + 0.9 * (HIGH / 2) * (most / loudest);
      for (let y = Math.ceil(HIGH / 2 - tall); y < HIGH / 2 + tall; y++)
        picture.ink[y * WIDE + x] = 1;
    }
    return { picture, said: `${(samples.length / RATE).toFixed(1)} seconds of sound` };
  },
  /** The picture read out column by column, as loud as it is dark: a groove that is the picture. */
  take(seen, { length }) {
    const tall = HIGH / 2;
    return Float32Array.from({ length }, (_, i) => {
      const place = Math.floor((i / length) * WIDE * tall);
      const [x, y] = [Math.floor(place / tall), HIGH / 4 + (place % tall)];
      return seen[y * WIDE + x] - 0.5;
    });
  },
};
