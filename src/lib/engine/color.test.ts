import { describe, expect, it } from "vitest";
import { fromOklab, luminance, mixOklab, parseHex, rotateHue, toOklab } from "./color";

const contrast = (a: string, b: string) => {
  const [la, lb] = [luminance(parseHex(a)), luminance(parseHex(b))].sort((x, y) => y - x);
  return (la + 0.05) / (lb + 0.05);
};

describe("colour", () => {
  it("parses short and long hex, and falls back on anything else", () => {
    expect(parseHex("#fff")).toEqual([1, 1, 1]);
    expect(parseHex(" #000000 ")).toEqual([0, 0, 0]);
    expect(parseHex("rgb(0 0 0)", [0.1, 0.2, 0.3])).toEqual([0.1, 0.2, 0.3]);
  });

  it("round-trips through OKLab", () => {
    for (const hex of ["#2450e6", "#7b96ff", "#0b0b0c", "#f3f3f4", "#c4271d"]) {
      const rgb = parseHex(hex);
      fromOklab(toOklab(rgb)).forEach((c, i) => expect(c).toBeCloseTo(rgb[i], 5));
    }
  });

  it("puts white at L = 1 and black at L = 0", () => {
    expect(toOklab([1, 1, 1])[0]).toBeCloseTo(1, 4);
    expect(toOklab([0, 0, 0])[0]).toBeCloseTo(0, 4);
  });

  it("mixes from one endpoint to the other", () => {
    const [a, b] = [parseHex("#2450e6"), parseHex("#f5f5f6")];
    mixOklab(a, b, 0).forEach((c, i) => expect(c).toBeCloseTo(a[i], 5));
    mixOklab(a, b, 1).forEach((c, i) => expect(c).toBeCloseTo(b[i], 5));
  });

  it("rotates hue without changing perceived lightness", () => {
    const accent = parseHex("#2450e6");
    for (const degrees of [30, 90, 180]) {
      expect(toOklab(rotateHue(accent, degrees))[0]).toBeCloseTo(toOklab(accent)[0], 1);
    }
  });

  it("agrees with the contrast ratios documented in the design system", () => {
    expect(contrast("#0b0b0c", "#ffffff")).toBeCloseTo(19.67, 1);
    expect(contrast("#f3f3f4", "#0b0b0c")).toBeCloseTo(17.74, 1);
    expect(contrast("#2450e6", "#ffffff")).toBeGreaterThan(4.5);
  });
});
