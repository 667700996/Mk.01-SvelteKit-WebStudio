import { describe, expect, it } from "vitest";
import { createTracker, type Equations, SLOW } from "./homotopy";

/** z³ = g, whose answers are known to everybody. */
const cube: Equations = {
  unknowns: 1,
  givens: 1,
  at([x, y], [g, h], values, slopes, way, drift) {
    values.set([x * x * x - 3 * x * y * y - g, 3 * x * x * y - y * y * y - h]);
    slopes?.set([3 * (x * x - y * y), 6 * x * y]);
    if (way) drift?.set(way);
  },
};
/**
 * The line y = h x, and a circle of the radius √g about the middle: two answers, one against the other.
 * While the line lies flat, the first number of the first row is nought.
 */
const crossing: Equations = {
  unknowns: 2,
  givens: 2,
  at([a, b, c, d], [g, , h], values, slopes, way, drift) {
    values.set([c - h * a, d - h * b, a * a - b * b + c * c - d * d - g, 2 * (a * b + c * d)]);
    slopes?.set([-h, 0, 1, 0, 2 * a, 2 * b, 2 * c, 2 * d]);
    if (way) drift?.set([way[2] * a, way[2] * b, way[0], way[1]]);
  },
};
const at = (angle: number, far = 1) =>
  Float64Array.of(far * Math.cos(angle), far * Math.sin(angle));
const third = (2 * Math.PI) / 3;

describe("following an answer", () => {
  const tracker = createTracker(cube);

  it("brings each root of 1 to another root of 8, and no two to one", () => {
    const ends = [0, 1, 2].map((k) => tracker.follow(at(k * third), at(0), at(0, 8))!);
    ends.forEach((end, k) => at(k * third, 2).forEach((v, i) => expect(end[i]).toBeCloseTo(v, 10)));
  });

  it("changes the roots by turns when what is given goes once round nought", () => {
    // Three straight ways around the middle, where all three roots are one.
    let z: Float64Array = at(0);
    for (const k of [0, 1, 2]) z = tracker.follow(z, at(k * third), at((k + 1) * third))!;
    at(third).forEach((v, i) => expect(z[i]).toBeCloseTo(v, 10));
  });

  it("says so when the way leads through a place where answers meet", () => {
    expect(tracker.follow(at(0), at(0), at(Math.PI))).toBeNull();
    // A hair to the side, and they pass each other.
    const [x, y] = tracker.follow(at(0), at(0), at(Math.PI - 1e-3), SLOW)!;
    expect(Math.hypot(x - 0.5, y - Math.sqrt(0.75))).toBeLessThan(1e-3);
  });

  it("takes several unknowns along, one against the other", () => {
    const both = createTracker(crossing);
    for (const side of [1, -1]) {
      const end = both.follow(
        Float64Array.of(side, 0, 0, 0),
        Float64Array.of(1, 0, 0, 0),
        Float64Array.of(25, 0, 0.75, 0),
      )!;
      [4 * side, 0, 3 * side, 0].forEach((v, i) => expect(end[i]).toBeCloseTo(v, 9));
    }
  });
});

describe("polishing an answer", () => {
  const tracker = createTracker(cube);

  it("finds the digits that are missing, and says how good it is", () => {
    const near = Float64Array.of(1.26, 0.001);
    expect(tracker.polish(near, Float64Array.of(2, 0))).toBeLessThan(1e-15);
    expect(near[0]).toBeCloseTo(Math.cbrt(2), 14);
  });

  it("says that there is no step to take where the slope is nought", () => {
    expect(tracker.polish(Float64Array.of(0, 0), Float64Array.of(2, 0))).toBe(Infinity);
  });
});
