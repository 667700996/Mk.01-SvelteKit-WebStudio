import { describe, expect, it } from "vitest";
import { patiently } from "../../../unit";
import { mulberry32 } from "../random";
import {
  analyse,
  findSound,
  holesIn,
  printOf,
  quicken,
  search,
  SOLD,
  transpose,
  waves,
} from "./find";
import { createFFT } from "./fourier";
import {
  ask,
  bell,
  COARSE,
  createLook,
  FINE,
  FRAMES,
  HOP,
  LENGTH,
  LETTERS,
  missOf,
  missOfLattice,
  NOTE,
  PITCHES,
  RATE,
  strength,
  toByte,
} from "./picture";

const random = mulberry32(7);
const noise = (length: number) => Float64Array.from({ length }, () => random() - 0.5);

/** A block with a slot in it, so that there are edges along both axes. */
const block = new Float32Array(LETTERS.width * LETTERS.height);
for (let y = 0; y < LETTERS.height; y++)
  for (let x = 90; x < 294; x++) if (x < 170 || x > 214 || y < 30) block[y * LETTERS.width + x] = 1;

describe("transform", () => {
  // An odd and an even number of doublings: one begins with pairs, the other does not.
  it.each([32, 64])("is the sum it stands for, for %i numbers, and comes back", (size) => {
    const [re, im] = [noise(size), noise(size)];
    const [a, b] = [re.slice(), im.slice()];
    createFFT(size)(a, b);
    for (const k of [0, 1, 17, size - 1]) {
      let [x, y] = [0, 0];
      for (let n = 0; n < size; n++) {
        const [c, s] = [
          Math.cos((2 * Math.PI * k * n) / size),
          Math.sin((2 * Math.PI * k * n) / size),
        ];
        x += re[n] * c + im[n] * s;
        y += im[n] * c - re[n] * s;
      }
      expect(a[k]).toBeCloseTo(x, 10);
      expect(b[k]).toBeCloseTo(y, 10);
    }
    createFFT(size)(b, a);
    for (const k of [0, 5, size - 1]) expect(a[k] / size).toBeCloseTo(re[k], 10);
  });

  it("has the transpose it says it has", () => {
    const sound = noise(LENGTH);
    const [seen, other] = [waves(), waves()];
    analyse(sound, seen);
    for (let i = 0; i < other.re.length; i++) {
      other.re[i] = random() - 0.5;
      other.im[i] = random() - 0.5;
    }
    let left = 0;
    for (let i = 0; i < other.re.length; i++)
      left += seen.re[i] * other.re[i] + seen.im[i] * other.im[i];
    const back = new Float64Array(LENGTH);
    transpose(other, back);
    const right = back.reduce((sum, b, i) => sum + b * sound[i], 0);
    expect(right).toBeCloseTo(left, 8);
  });
});

describe("picture", () => {
  it("shows a steady tone as a line at its pitch, as strong and as wide as asked", () => {
    const tone = 9 * NOTE;
    const look = createLook(512, bell(512));
    const column: number[] = [];
    // A tone of this size has a strength of 1.
    const size = 2 / Math.abs(bell(512).reduce((sum, w) => sum + w, 0));
    const sample = (at: number) => size * Math.cos((2 * Math.PI * tone * at) / RATE);
    look(sample, [4000, 4064], (which, k, much) => void (which || (column[k] = much)));
    const full = new Float32Array(block.length).fill(1);
    const asked = ask(full, "note", COARSE);
    const from = Math.round(tone / COARSE.step) - 3;
    for (let k = from; k < from + 7; k++)
      expect(column[k]).toBeCloseTo(asked[200 * PITCHES + k], 2);
  });

  it("keeps a strength in a byte to within a hundredth", () => {
    for (const s of [0, 0.01, 0.2, 0.9, 1.5]) expect(strength(toByte(s))).toBeCloseTo(s, 1.7);
  });

  it("measures a miss whatever the loudness", () => {
    expect(missOf([2, 4, 0], [1, 2, 0])).toBeCloseTo(0, 6);
    expect(missOf([0, 0, 1], [1, 2, 0])).toBe(1);
    expect(missOf([0, 0, 0], [1, 2, 0])).toBe(1);
  });

  it("knows what a lattice of holes leaves: least on triangles", () => {
    // The two numbers that the literature on superconductors gives: 1.1596 and 1.1803.
    expect(1 / (1 - missOfLattice() ** 2)).toBeCloseTo(1.1596, 4);
    expect(1 / (1 - missOfLattice(1, 0) ** 2)).toBeCloseTo(1.1803, 4);
    for (const [tall, lean] of [
      [0.8, 0.5],
      [0.95, 0.5],
      [0.88, 0.4],
    ])
      expect(missOfLattice(tall, lean)).toBeGreaterThan(missOfLattice());
  });
});

describe("search", () => {
  it("gets nearer with every round", () => {
    const asked = ask(block, "solid", COARSE);
    let before = Infinity;
    let rounds = 0;
    for (const { miss } of search(asked)) {
      expect(miss).toBeLessThan(before);
      before = miss;
      if (++rounds === 40) break;
    }
    expect(before).toBeLessThan(0.4);
  });

  it("goes neither too far nor too short in any round", () => {
    const asked = ask(block, "solid", COARSE);
    const seen = waves();
    const cost = (sound: Float64Array) => {
      analyse(sound, seen);
      return asked.reduce((sum, a, i) => sum + (seen.re[i] ** 2 + seen.im[i] ** 2 - a) ** 2, 0);
    };
    let before: Float64Array | null = null;
    let rounds = 0;
    for (const { sound } of search(asked)) {
      if (before) {
        const from = before;
        const at = (share: number) => cost(from.map((s, i) => s + share * (sound[i] - s)));
        const [short, there, far] = [at(0.9), at(1), at(1.1)];
        // The vertex of the parabola through the three.
        const off = (0.1 * (short - far)) / (2 * (short + far - 2 * there));
        expect(Math.abs(off)).toBeLessThan(0.01);
      }
      before = sound.slice();
      if (++rounds === 6) break;
    }
  });

  it("sings on one note with hardly a miss, and nowhere else", async () => {
    const news = await patiently(findSound({ letters: block, voice: "note" }));
    if (news.type !== "done") throw new Error("not finished");
    const asked = ask(block, "note", FINE);
    expect(missOf(Float32Array.from(news.print, strength), asked)).toBeLessThan(0.045);
  });

  it("fills an endless sheet to within a twentieth of the best lattice known, and no better", async () => {
    const asked = new Float32Array(FRAMES * PITCHES).fill(1);
    const { sound, seen } = await patiently(search(asked), 120);
    // Measured between the columns that the search could see, or it would seem to do better.
    const print = Float32Array.from(printOf(sound), strength);
    const miss = missOf(print, new Float32Array(print.length).fill(1));
    expect(miss).toBeGreaterThan(missOfLattice());
    expect(miss).toBeLessThan(missOfLattice() * 1.05);
    // One hole for each cell, on a sheet that is as large as all pitches for all of the time.
    const { holes, cells } = holesIn(seen, asked);
    expect(cells).toBeCloseTo(((FRAMES - 1) * HOP * 256) / 512, 6);
    expect(Math.abs(holes / cells - 1)).toBeLessThan(0.01);
  });

  it("leaves one hole for each cell of a solid letter", async () => {
    const news = await patiently(findSound({ letters: block, voice: "solid" }));
    if (news.type !== "done") throw new Error("not finished");
    expect(news.holes.cells).toBeGreaterThan(900);
    expect(Math.abs(news.holes.holes / news.holes.cells - 1)).toBeLessThan(0.05);
  });

  it("finds nothing for no word", () => {
    const letters = new Float32Array(block.length);
    expect([...findSound({ letters, voice: "solid" })]).toEqual([]);
  });
});

describe("samples", () => {
  it("are the same sound at a higher rate", () => {
    // A whole number of turns, for the sound is a ring.
    const turns = 5000;
    const slow = Float64Array.from({ length: LENGTH }, (_, i) =>
      Math.sin((2 * Math.PI * turns * i) / LENGTH),
    );
    const fast = quicken(slow);
    expect(fast.length).toBe((LENGTH * SOLD) / RATE);
    for (const i of [0, 7, 1003, 90001, fast.length - 1])
      expect(fast[i]).toBeCloseTo(Math.sin((2 * Math.PI * turns * i) / fast.length), 3);
  });
});
