import { describe, expect, it } from "vitest";
import { blow, synthesise, voice } from "./strike";

/** A square skin whose modes are known: products of sines. */
const width = 41;
const [cells, orders] = [new Int32Array(39 * 39), [1, 2, 3, 6]];
for (let i = 0; i < cells.length; i++) cells[i] = (Math.floor(i / 39) + 1) * width + (i % 39) + 1;
const shapes = new Float32Array(cells.length * orders.length);
orders.forEach((m, k) =>
  cells.forEach((cell, i) => {
    const [x, y] = [cell % width, Math.floor(cell / width)];
    shapes[k * cells.length + i] = Math.sin((m * Math.PI * x) / 40) * Math.sin((Math.PI * y) / 40);
  }),
);
const skin = { cells, shapes, width };

describe("a blow", () => {
  it("pushes a mode as far as it moves under the mallet", () => {
    const middle = blow(skin, 20, 20, 0.5);
    expect(middle[0]).toBeCloseTo(1, 1);
    expect(middle[1]).toBeCloseTo(0, 6); // struck where it stands still
    expect(middle[2]).toBeCloseTo(-1, 1);
    expect(blow(skin, 10, 20, 0.5)[1]).toBeCloseTo(1, 1);
  });

  it("is duller with a softer mallet", () => {
    const share = (soft: number) => {
      const push = blow(skin, 9, 17, soft);
      return Math.abs(push[3] / push[0]);
    };
    expect(share(5)).toBeLessThan(0.6 * share(1));
  });

  it("leaves a skin alone that it does not touch", () => {
    expect([...blow(skin, 400, 400, 2)]).toEqual([0, 0, 0, 0]);
  });
});

describe("the sound", () => {
  const drum = voice([4, 9, 16], 4, 110, 0.4);

  it("goes up as the square root of λ, and the high notes die first", () => {
    expect([...drum.pitches]).toEqual([110, 165, 220]);
    expect(drum.decays[0]).toBeCloseTo(2.5, 9);
    expect(drum.decays[2]).toBeGreaterThan(drum.decays[1]);
  });

  it("is the sum of fading sines, past the point where each is dropped", () => {
    const rate = 8_000;
    const drum = voice([4, 9, 16, 21, 30, 41, 55], 4, 110, 0.4);
    const gains = [0.5, -0.3, 0.2, 0.1, -0.2, 0.15, 0.1];
    const wave = synthesise(drum, gains, rate, 3.2);
    expect(7 / drum.decays[0]).toBeLessThan(2.9);
    let worst = 0;
    for (let i = 0; i < 3 * rate; i++) {
      const t = i / rate;
      const truth = gains.reduce(
        (sum, gain, k) =>
          sum + gain * Math.exp(-drum.decays[k] * t) * Math.sin(2 * Math.PI * drum.pitches[k] * t),
        0,
      );
      worst = Math.max(worst, Math.abs(wave[i] - truth));
    }
    // Each is dropped at a thousandth of itself, and that is all that is missing.
    expect(worst).toBeLessThan(1.1e-3 * 0.5);
    expect(wave[wave.length - 1]).toBeCloseTo(0, 12);
  });

  it("leaves out what the sample rate cannot carry", () => {
    const wave = synthesise(
      { pitches: Float64Array.of(5_000), decays: Float64Array.of(1) },
      [1],
      8_000,
      0.1,
    );
    expect(wave.every((sample) => sample === 0)).toBe(true);
  });
});
