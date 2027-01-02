import { describe, expect, it } from "vitest";
import { checksum } from "../works/pieces/png";
import { mulberry32 } from "../random";
import { radices } from "./fourier";
import { cardAt, DEEP, LAMPS, landing, nearest, PIXEL, PLACES, slowed } from "./light";
import { shades, toPng } from "./pane";
import { apart, lightAt, type Pane, sums } from "./sum";
import {
  contrastOf,
  type Drawing,
  judged,
  linesAt,
  rowThrough,
  shareFor,
  wanted,
  withInk,
} from "./wish";

const pane = (many: number, deep: (x: number, y: number) => number): Pane => ({
  many,
  depths: Float32Array.from({ length: many * many }, (_, i) =>
    deep(((i % many) + 0.5 - many / 2) * PIXEL, (Math.floor(i / many) + 0.5 - many / 2) * PIXEL),
  ),
});
/** What `lightAt` calls 1, as a share of the light that falls on the pane. */
const meanOf = (many: number, wave: number, away: number) =>
  ((many * PIXEL ** 2) / (wave * away)) ** 2;

describe("light", () => {
  it("goes through fused silica as slowly as the tables say", () => {
    // The yellow line of helium, the red and the blue one of hydrogen (Malitson 1965).
    expect(slowed(0.5875618)).toBeCloseTo(1.45846, 5);
    expect(slowed(0.6562725)).toBeCloseTo(1.45637, 5);
    expect(slowed(0.4861327)).toBeCloseTo(1.46313, 5);
  });

  it("gets a whole wave ahead where two waves of glass or so are gone", () => {
    for (const { wave, ahead } of LAMPS) {
      const whole = 1 / ahead;
      expect(whole / wave).toBeCloseTo(1 / (slowed(wave) - 1), 9);
      // Or the pane could not hold three colours apart.
      expect(DEEP / whole).toBeGreaterThan(3.5);
    }
  });

  it("lands where a grating would send it", () => {
    // Every fourth square alike is a grating with lines 24 micrometres apart.
    const [x, y] = landing(LAMPS[1], 64, 180_000, 16, 0);
    expect(Math.sin(Math.atan2(x, 180_000))).toBeCloseTo(0.532 / 24, 9);
    expect(y).toBe(0);
    const [left, down] = landing(LAMPS[1], 64, 180_000, -16, -16);
    expect(left).toBeCloseTo(down, 9);
    expect(left).toBeLessThan(-x);
  });

  it("knows the nearest place as waves do, by how much they bend", () => {
    expect([60, 130, 200, 255, 400].map((mm) => nearest(1000 * mm))).toEqual([0, 0, 1, 2, 2]);
  });

  it("finds a card that grows with the distance", () => {
    for (const away of PLACES) expect(cardAt(away)[0] / away).toBeCloseTo((0.8 * 0.45) / PIXEL, 12);
  });
});

describe("the long sum", () => {
  it("finds the light behind a square hole that Fresnel's integrals give", () => {
    const [many, away] = [32, 12_000];
    for (const [lamp, { wave }] of LAMPS.entries()) {
      const edge = ((many * PIXEL) / 2) * Math.sqrt(2 / (wave * away));
      let [c, s] = [0, 0];
      const parts = 20_000;
      for (let i = 0; i < parts; i++) {
        const t = ((i + 0.5) / parts) * edge;
        c += (Math.cos((Math.PI / 2) * t * t) * edge) / parts;
        s += (Math.sin((Math.PI / 2) * t * t) * edge) / parts;
      }
      const light =
        lightAt(
          pane(many, () => 0),
          lamp,
          [0, 0, away],
        ) * meanOf(many, wave, away);
      expect(light / (4 * (c * c + s * s) ** 2)).toBeCloseTo(1, 2);
    }
  });

  it("gets weaker to the side and with the distance, as the waves of one small square do", () => {
    const one = pane(1, () => 0);
    const { wave } = LAMPS[0];
    const bright = (x: number, away: number) =>
      lightAt(one, 0, [x, 0, away]) * meanOf(1, wave, away);
    expect(bright(0, 2e5) / bright(0, 1e5)).toBeCloseTo(1 / 4, 6);
    // At 30 degrees: as far as light goes, and how much of the square one sees from there.
    const [slant, angle] = [Math.cos(Math.PI / 6), (Math.PI * PIXEL * 0.5) / wave];
    const aside = bright(1e5 * Math.tan(Math.PI / 6), 1e5) / bright(0, 1e5);
    expect(aside / (slant ** 4 * (Math.sin(angle) / angle) ** 2)).toBeCloseTo(1, 6);
  });

  it("brings all the waves of a lens together in one point, for one lamp only", () => {
    const [many, away] = [64, 60_000];
    const { wave, ahead } = LAMPS[1];
    const random = mulberry32(5);
    // What is farther from the middle has a longer way, and gets less glass for it. Whole waves more or
    // less are nothing to this lamp, but they are no whole waves to another.
    const lens = pane(many, (x, y) => {
      const late = (Math.hypot(x, y, away) - away) / wave;
      return ((late % 1) + Math.floor(4 * random())) / ahead;
    });
    const all = many ** 2;
    expect(lightAt(lens, 1, [0, 0, away]) / all).toBeGreaterThan(0.99);
    expect(lightAt(lens, 0, [0, 0, away]) / all).toBeLessThan(0.3);
    expect(lightAt(lens, 2, [0, 0, away]) / all).toBeLessThan(0.3);
    // The first ring of darkness round the point.
    const dark = (wave * away) / (many * PIXEL);
    expect(lightAt(lens, 1, [dark, 0, away]) / all).toBeLessThan(1e-3);
  });

  it("sends the waves of a slope aside", () => {
    // A wave deeper every eight squares: what gets ahead there turns to the side that falls behind.
    const [many, away] = [64, 400_000];
    const { ahead } = LAMPS[2];
    const slope = pane(many, (x) => {
      const steps = x / PIXEL + many / 2 - 0.5;
      return (steps % 8) / 8 / ahead;
    });
    const found = [-8, 0, 8].map((step) =>
      lightAt(slope, 2, [...landing(LAMPS[2], many, away, step, 0), away]),
    );
    expect(found[0]).toBeGreaterThan(0.8 * many ** 2);
    expect(found[1] + found[2]).toBeLessThan(0.01 * many ** 2);
  });

  it("walks along a row, and says how far two rows are apart", () => {
    const random = mulberry32(3);
    const rough = pane(16, () => DEEP * random());
    const row = { lamp: 0, away: PLACES[0], row: 2, from: -6, to: 7, step: 4 };
    const found = [...sums({ pane: rough, rows: [row, { ...row, row: 3 }] })];
    expect(found.map((light) => light.length)).toEqual([4, 4]);
    const at = landing(LAMPS[0], 16, PLACES[0], -2, 2);
    expect(found[0][1]).toBe(lightAt(rough, 0, [...at, PLACES[0]]));
    expect(found[1]).not.toEqual(found[0]);
    expect(apart(found[0], found[0])).toBe(0);
    expect(apart([2, 6, 2, 6], [3, 5, 3, 5])).toBe(0.25);
  });
});

describe("the pane for a workshop", () => {
  it("is a grey picture that knows how large it is, with the first row at the top", async () => {
    const made = pane(16, (x, y) => (x > 0 && y > 0 ? DEEP : y > 0 ? DEEP / 5 : 0));
    const file = new Uint8Array(await (await toPng(made)).arrayBuffer());
    const view = new DataView(file.buffer);
    const chunks: Record<string, Uint8Array<ArrayBuffer>> = {};
    for (let at = 8; at < file.length; ) {
      const long = view.getUint32(at);
      const name = String.fromCharCode(...file.subarray(at + 4, at + 8));
      chunks[name] = file.slice(at + 8, at + 8 + long);
      expect(checksum(file.subarray(at + 4, at + 8 + long)), name).toBe(
        view.getUint32(at + 8 + long),
      );
      at += 12 + long;
    }
    expect(Object.keys(chunks)).toEqual(["IHDR", "pHYs", "IDAT", "IEND"]);
    expect([...chunks.IHDR]).toEqual([0, 0, 0, 16, 0, 0, 0, 16, 8, 0, 0, 0, 0]);
    // Squares per metre.
    expect(new DataView(chunks.pHYs.buffer).getUint32(0) * PIXEL * 1e-6).toBeCloseTo(1, 5);
    const body = new Blob([chunks.IDAT]).stream().pipeThrough(new DecompressionStream("deflate"));
    const rows = new Uint8Array(await new Response(body).arrayBuffer());
    expect(rows).toEqual(shades(made));
    expect([rows[0], rows[1], rows[16]]).toEqual([0, 51, 255]);
    expect([rows[17 * 15], rows[17 * 15 + 1], rows[17 * 15 + 16]]).toEqual([0, 0, 0]);
  });
});

describe("what is asked of a pane", () => {
  const words = [
    ["ONE", " ", "FOR"],
    ["CLEAR", "NINE", ""],
    ["PANE", "", ""],
  ];

  it("puts the words of a place under each other, and makes them larger for fewer lamps", () => {
    expect(wanted(words)).toBe(5);
    const [three, one] = [linesAt(words, 0), linesAt(words, 1)];
    expect(three.map(({ word }) => word)).toEqual(["ONE", "CLEAR", "PANE"]);
    expect(three.map(({ lamp }) => lamp)).toEqual([0, 1, 2]);
    expect(three[0].up).toBeCloseTo(-three[2].up, 9);
    for (const [i, line] of three.entries()) {
      expect(line.up + line.high / 2).toBeLessThanOrEqual(0.5);
      if (i) expect(three[i - 1].up - line.up).toBeGreaterThan(line.high);
    }
    expect(one).toEqual([{ lamp: 1, word: "NINE", up: 0, high: one[0].high }]);
    // A row belongs to its lamp, wherever the card stands. With fewer lamps there is room for larger ones.
    const [alone] = linesAt([["ONE"], [""], [""]], 0);
    expect(alone.up).toBe(0);
    expect(alone.high).toBeGreaterThan(three[0].high);
    expect(shareFor(9)).toBeLessThan(shareFor(1));
  });

  it("takes a word that leaves no ink for none", () => {
    const drawing = (ink: number[]) => ({ texels: new Uint8Array(), ink, boxes: [] });
    const seen = withInk(words, [drawing([4, 0, 3]), drawing([0, 5, 0]), drawing([6, 0, 0])]);
    expect(seen).toEqual([
      ["ONE", "", "FOR"],
      ["", "NINE", ""],
      ["PANE", "", ""],
    ]);
    expect(wanted(seen)).toBe(4);
  });

  it("does not count the edge of a letter", () => {
    expect(contrastOf([8, 100, 2, 6], [255, 128, 0, 255])).toBe(3.5);
    expect(contrastOf([0, 0], [255, 0])).toBe(0);
  });

  it("walks through the middle of a word from its first letter to its last", () => {
    const way = rowThrough([100, 400, 290, 320], 512);
    expect(way).toEqual({ row: 49, from: -156, to: 145, step: 3 });
    expect(rowThrough([60, 70, 64, 66], 128)).toEqual({ row: 1, from: -4, to: 7, step: 1 });
  });

  it("judges every word by its own lamp, and only from where it stands", () => {
    const many = 8;
    const texels = new Uint8Array(4 * many * many);
    const light = new Float32Array(4 * many * many).fill(50);
    // A red letter two steps wide, between two dark columns.
    for (let y = 2; y < 5; y++)
      for (let x = 2; x < 6; x++) {
        const letter = x > 2 && x < 5;
        texels[4 * (y * many + x)] = letter ? 255 : 0;
        light[4 * (y * many + x)] = letter ? 4 : 0.5;
      }
    const none: Drawing["boxes"][number] = [many, 0, many, 0];
    const drawing: Drawing = { texels, ink: [6, 0, 0], boxes: [[2, 5, 2, 4], none, none] };
    const alone = [true, false, false];
    const [found, ...others] = judged([["I"], [""], [""]], 0, drawing, light, alone);
    expect(others).toEqual([]);
    expect(found).toMatchObject({ lamp: 0, place: 0, word: "I", contrast: 8 });
    expect(found.share).toBeCloseTo(24 / 64, 9);
    // The others are on as well, and as bright beside the letter as on it.
    const [pale] = judged([["I"], [""], [""]], 0, drawing, light);
    expect(pale.contrast).toBeCloseTo((4 + 100) / (0.5 + 100), 9);
    expect(judged([["I"], [""], [""]], 0, drawing, light, [false, true, true])).toEqual([]);
  });
});

describe("the card as an eye sees it", () => {
  it("adds the light of each lamp at the same spot, not at the same step", () => {
    const many = 64;
    const texels = new Uint8Array(4 * many * many);
    const light = new Float32Array(4 * many * many);
    const at = (x: number, y: number, lamp: number) => 4 * (y * many + x) + lamp;
    // One step of a red letter, ten steps right of the middle and five above it.
    texels[at(42, 37, 0)] = 255;
    for (const x of [40, 41, 43, 44]) light[at(x, 37, 0)] = 1;
    // Green waves are shorter, and take 12 steps and 6 for the same way. In step 42 they are elsewhere.
    light[at(44, 38, 1)] = 6;
    light[at(42, 37, 1)] = 100;
    const none: Drawing["boxes"][number] = [many, 0, many, 0];
    const drawing: Drawing = { texels, ink: [1, 0, 0], boxes: [[40, 44, 37, 37], none, none] };
    const [found] = judged([["I"], [""], [""]], 0, drawing, light);
    expect(found.contrast).toBeCloseTo(6, 9);
  });
});

describe("the transform", () => {
  it("goes in as few passes as are quick", () => {
    for (const many of [16, 128, 256, 512, 1024, 2048]) {
      const steps = radices(many);
      expect(steps.reduce((a, b) => a * b)).toBe(many);
      expect(Math.max(...steps)).toBeLessThanOrEqual(many > 512 ? 8 : 16);
    }
    expect(radices(512).length).toBe(3);
    expect(() => radices(96)).toThrow("no power of two");
  });
});
