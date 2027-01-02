/**
 * What weight looks like. A gel that is pulled has two speeds of light, along the pull and across
 * it, and between two polarisers the difference shows as colour (Brewster, 1816). One wave of one
 * colour behind the other is one fringe.
 *
 * For gelatine it is 3.12 · 10⁻⁸ for every pascal (Yokoyama, Mitchell, Nassiri and others,
 * "Integrated photoelasticity in a soft material", 2023).
 */
import { type RGB, toGamma } from "../color";
import { solved } from "../ground/linear";
import type { Mesh } from "../ground/mesh";
import { type Body, fetched } from "./body";
import { strainsOf, type Stuff, WIDE } from "./rubber";

/** Nanometres that one way falls behind the other, for a pull of one N/mm across the thickness. */
export const BEHIND = 3.12e-8 * 1e6 * 1e6;

const X = new Float64Array(WIDE);
const x = new Float64Array(WIDE);
const some = new Float64Array(6);

/** Numbers that a bowl takes: its height at the corner, its slope, and how it bends, each twice. */
export const BOWL = 12;

/** For every corner of a triangle: which places inside of the triangles tell of it, and how much. */
export interface Tellers {
  from: Int32Array;
  places: Int32Array;
  /** For each of them how much it has to say about each of the six numbers. */
  shares: Float64Array;
}

/** As seen from a point: 1, x, y, and as they bend. */
const bent = (x: number, y: number) => [1, x, y, x * x, x * y, y * y];
const SIX = [0, 1, 2, 3, 4, 5];

/** A pull is known best at three places inside of every triangle, and jumps from one to the next.
 * So each corner lays the bowl or saddle that fits best through what is known up to two triangles
 * away (Zienkiewicz and Zhu, "The superconvergent patch recovery", 1992), and inside of a triangle
 * the three go over into one another. */
export function tellersOf({ points, triangles }: Mesh): Tellers {
  const near: number[][] = points.map(() => []);
  triangles.forEach((corners, k) => corners.slice(0, 3).forEach((p) => near[p].push(k)));
  const inside = triangles.flatMap(([a, b, c]) =>
    [
      [a, b, c],
      [b, c, a],
      [c, a, b],
    ].map(([p, q, r]) => [0, 1].map((i) => (4 * points[p][i] + points[q][i] + points[r][i]) / 6)),
  );
  const from = [0];
  const places: number[] = [];
  const shares: number[] = [];
  points.forEach(([x, y], p) => {
    const all = new Set(near[p].flatMap((k) => triangles[k].slice(0, 3).flatMap((q) => near[q])));
    const told = [...all].flatMap((k) => [3 * k, 3 * k + 1, 3 * k + 2]);
    const size = Math.max(...told.map((g) => Math.hypot(inside[g][0] - x, inside[g][1] - y)));
    const seen = told.map((g) => bent((inside[g][0] - x) / size, (inside[g][1] - y) / size));
    // What is nearer counts for more.
    const counts = seen.map(([, u, v]) => Math.exp(-4 * (u * u + v * v)));
    const answer = solved(
      SIX.map((i) => [
        ...SIX.map((j) => seen.reduce((sum, s, g) => sum + counts[g] * s[i] * s[j], 0)),
        ...SIX.map((j) => (i === j ? 1 : 0)),
      ]),
      1e-9,
    );
    told.forEach((g, n) => {
      places.push(g);
      for (const i of SIX) {
        const much = counts[n] * seen[n].reduce((sum, v, j) => sum + v * (answer?.[j][i] ?? 0), 0);
        // With too little to go by it is a plain that lies as high as the others do on average.
        const plain = i ? 0 : 1 / told.length;
        shares.push(answer ? much / size ** (i && (i < 3 ? 1 : 2)) : plain);
      }
    });
    from.push(places.length);
  });
  return {
    from: Int32Array.from(from),
    places: Int32Array.from(places),
    shares: Float64Array.from(shares),
  };
}

/** How much stronger the pull is one way than the other, summed from back to front, in N/mm: a bowl
 * for every corner, by where the gel would be in the letter as it is written. Every number is there
 * twice, as a pull has a direction: twice round for every turn of it. */
export function pulledApart(
  { pieces, flat, mesh }: Body,
  { from, places, shares }: Tellers,
  made: Float64Array,
  now: Float64Array,
  { shear }: Stuff,
): Float32Array {
  const known = new Float64Array(6 * mesh.triangles.length);
  pieces.forEach((corners, k) => {
    fetched(corners, made, X);
    fetched(corners, now, x);
    strainsOf(X, x, shear, some);
    const at = 6 * (k % mesh.triangles.length);
    for (let i = 0; i < 6; i++) known[at + i] += some[i];
  });
  const told = new Float32Array(BOWL * flat);
  for (let p = 0; p < flat; p++)
    for (let n = from[p]; n < from[p + 1]; n++)
      for (let i = 0; i < BOWL; i++)
        told[BOWL * p + i] += shares[6 * n + (i >> 1)] * known[2 * places[n] + (i & 1)];
  return told;
}

/** How the eye takes a wavelength in nanometres: X, Y and Z (Wyman, Sloan and Shirley, 2013). */
function seen(wave: number): RGB {
  const hill = (middle: number, before: number, after: number) =>
    Math.exp(-0.5 * ((wave - middle) * (wave < middle ? before : after)) ** 2);
  return [
    0.362 * hill(442, 0.0624, 0.0374) +
      1.056 * hill(599.8, 0.0264, 0.0323) -
      0.065 * hill(501.1, 0.049, 0.0382),
    0.821 * hill(568.8, 0.0213, 0.0247) + 0.286 * hill(530.9, 0.0613, 0.0322),
    1.217 * hill(437, 0.0845, 0.0278) + 0.681 * hill(459, 0.0385, 0.0725),
  ];
}

/** The lamp gives three narrow colours, the blue of mercury, the green of terbium and the red of
 * europium. In daylight many waves run into one another, and a strong pull would look white. */
const LINES = [436, 545, 611];
/** One fringe is a wave of the green one, in nanometres. */
export const GREEN = LINES[1];
/** How wide each of them is, in nanometres. */
const WIDTH = 1.5;
const WAVES = LINES.flatMap((line) =>
  [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2].map((off) => ({
    line,
    wave: line + off * WIDTH,
    much: Math.exp(-0.5 * off * off),
  })),
);
/** The white of a screen, in X, Y and Z. */
const WHITE = [0.95047, 1, 1.08883];
/** How bright each line has to be for all three to be white together. */
const BRIGHT = solved(
  WHITE.map((white, i) => [
    ...LINES.map((line) =>
      WAVES.reduce((sum, w) => sum + (w.line === line ? w.much * seen(w.wave)[i] : 0), 0),
    ),
    white,
  ]),
)!.flat();
const LAMP = WAVES.map(({ line, wave, much }) => ({
  wave,
  eye: seen(wave).map((v) => v * much * BRIGHT[LINES.indexOf(line)]),
}));

/** The colour of the lamp once its light has fallen behind by so many nanometres, as sRGB from 0 to
 * 1. Crossed polarisers let nothing through where nothing pulls, and parallel ones everything. */
export function colourOf(behind: number, crossed: boolean): RGB {
  const [x, y, z] = [0, 1, 2].map((i) =>
    LAMP.reduce((sum, { wave, eye }) => {
      const share = Math.sin((Math.PI * behind) / wave) ** 2;
      return sum + (crossed ? share : 1 - share) * eye[i];
    }, 0),
  );
  const rgb = [
    3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
    -0.969266 * x + 1.8760108 * y + 0.041556 * z,
    0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
  ];
  // What a screen cannot show is paled until it can.
  const least = Math.min(0, ...rgb);
  const pale = rgb.map((v) => v - least);
  const most = Math.max(1, ...pale);
  return pale.map((v) => toGamma(Math.max(0, v) / most)) as unknown as RGB;
}

/** The colours from nought to `most` nanometres, for a texture: first crossed, and then not. No line of
 * the lamp is quite narrow, so after a hundred waves they have all run into one pale grey. */
export function colours(most: number, steps: number): Uint8Array {
  return Uint8Array.from(
    [true, false].flatMap((crossed) =>
      Array.from({ length: steps }, (_, i) => [
        ...colourOf((most * i) / (steps - 1), crossed).map((v) => Math.round(255 * v)),
        255,
      ]).flat(),
    ),
  );
}
