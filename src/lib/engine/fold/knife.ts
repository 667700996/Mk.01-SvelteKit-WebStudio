/** The table and the knife, as triangles, and where the knife is while it goes along the line. */
import type { Moment } from "./act";

/** Something on the table, by its corners: along the cut, up, and how thick it is there to either side. */
type Outline = readonly (readonly [number, number, number])[];
/** A knife that leans the way it goes: a blade with one sharp edge, and what it is held by. */
const [LEAN, RISE] = [0.55, 0.835];
const leaning = (up: number, back: number, thick: number) =>
  [up * LEAN - back * RISE, up * RISE + back * LEAN, thick] as const;
const EDGE: Outline = [
  leaning(0, 0, 0),
  leaning(2, 0, 0),
  leaning(2, 0.12, 0.02),
  leaning(0.1, 0.12, 0.02),
];
const BLADE: Outline = [
  leaning(0.1, 0.12, 0.02),
  leaning(2, 0.12, 0.02),
  leaning(2, 0.4, 0.02),
  leaning(0.34, 0.4, 0.02),
];
const GRIP: Outline = [
  leaning(1.75, -0.03, 0.06),
  leaning(3.9, -0.03, 0.06),
  leaning(4.02, 0.08, 0.06),
  leaning(4.02, 0.36, 0.06),
  leaning(3.9, 0.47, 0.06),
  leaning(1.57, 0.47, 0.06),
  leaning(1.57, 0.15, 0.06),
];

/** How large the knife is, and how high it is held, for a line of length 1. */
const [KNIFE, LIFT] = [0.075, 0.12];
/** The furthest places that the knife comes to: along the line, and up. */
export const KNIFE_ROOM = [
  [-0.08, 0],
  [1.25, 0],
  [1.25, 0.4],
  [0.1, 0.4],
] as const;

/** The table, the blade and its grip, as triangles, and where each of them begins. */
export function solids() {
  const data: number[] = [];
  const face = (corners: readonly (readonly number[])[]) => {
    const [b, c] = [1, 2].map((k) => corners[k].map((v, i) => v - corners[0][i]));
    const normal = [
      b[1] * c[2] - b[2] * c[1],
      b[2] * c[0] - b[0] * c[2],
      b[0] * c[1] - b[1] * c[0],
    ];
    for (let i = 2; i < corners.length; i++)
      for (const corner of [corners[0], corners[i - 1], corners[i]])
        data.push(...corner, ...normal);
  };
  const plate = (outline: Outline) => {
    const [near, far] = [-1, 1].map((side) => outline.map(([x, z, thick]) => [x, side * thick, z]));
    face(near);
    face(far);
    near.forEach((corner, i) => {
      const next = (i + 1) % near.length;
      face([corner, near[next], far[next], far[i]]);
    });
  };
  face([
    [-1, -1, 0],
    [1, -1, 0],
    [1, 1, 0],
    [-1, 1, 0],
  ]);
  const blade = data.length / 6;
  plate(EDGE);
  plate(BLADE);
  const grip = data.length / 6;
  plate(GRIP);
  return { data: new Float32Array(data), blade, grip, end: data.length / 6 };
}

/** How large the knife is, and where its point is, over a line that begins at `left`. */
export function knifeAt(
  { along, lift, size }: NonNullable<Moment["knife"]>,
  left: number,
  wide: number,
) {
  const scale = KNIFE * size * wide;
  // It begins before the paper does, and goes on until it is past it.
  const at = [left + (1.12 * along - 0.06) * wide, 0, LIFT * lift * wide];
  return { uSize: [scale, scale, scale], uAt: at };
}
