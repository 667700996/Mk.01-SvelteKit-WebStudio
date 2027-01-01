/**
 * The sheet for the GPU. Each face is a fan of triangles around its middle, and every corner knows its
 * place in all moments by its number alone. Folds get a narrow strip of their own, which closes the
 * step between two layers when they lie on each other. The lines on the paper are drawn apart from it:
 * half of each on either face beside it, so that they stay whole however near they come to each other.
 */
import type { Creased } from "./creases";
import type { Pieces } from "./cut";
import type { Motion } from "./motion";
import { isInside } from "./shape";

/** What is known of a sheet once it is folded. Before that it can only lie flat. */
export interface Folding {
  facetOf: ArrayLike<number>;
  upright: readonly boolean[];
  /** How many layers lie under each facet, and its place among all of them. */
  levels: ArrayLike<number>;
  heights: ArrayLike<number>;
  ways: ArrayLike<number>;
}
/** Things of one sort: the numbers of three points for each, and how each looks. */
export interface Batch {
  ids: Uint32Array;
  looks: Float32Array;
  count: number;
}
export interface Mesh {
  /**
   * Corners of triangles, each with the other two, anticlockwise. Looks: layers below, whether it falls
   * out, its place in the stack from 1 up, with a minus if it will lie on its face, and for the strips
   * along folds which of the other two is the middle of the paper beside it.
   */
  paper: Batch;
  /** Halves of lines, by two ends and the middle of the face on their left. Looks: the same, and what line it is. */
  lines: Batch;
  /** Points in each moment: the corners of the sheet, and then the middles of its faces. */
  points: number;
}
/** What a line on the paper is. */
export const LOOKS = { none: 0, away: 1, towards: 2, rim: 3, cut: 4, tight: 5 };
/** So many numbers for the looks of each corner, and of each line. */
export const [PAPER_LOOKS, LINE_LOOKS] = [4, 4];

/** The middle of a face. All its corners count the same. */
const middleOf = ({ points, faces }: Creased, face: number) =>
  [0, 1].map((k) => faces[face].reduce((sum, i) => sum + points[i][k], 0) / faces[face].length) as [
    number,
    number,
  ];

/** Whether each face falls out. Once the sheet is folded, the cut says so, and nobody asks the outline. */
export function fallsOut(sheet: Creased, pieces?: Pieces): boolean[] {
  return sheet.faces.map((_, face) => {
    if (!face) return false;
    return pieces ? pieces.wanted[pieces.of[face]] : isInside(sheet.shape, middleOf(sheet, face));
  });
}

/** The triangles in the order of their places, the highest first: what is drawn under them is hidden at once. */
function fromTheTop({ ids, looks }: { ids: number[]; looks: number[] }) {
  const [points, all] = [9, 3 * PAPER_LOOKS];
  const placeOf = (triangle: number) => Math.abs(looks[all * triangle + 2]);
  const order = Array.from({ length: ids.length / points }, (_, i) => i);
  order.sort((a, b) => placeOf(b) - placeOf(a) || a - b);
  const sorted = (from: number[], size: number) =>
    order.flatMap((i) => from.slice(size * i, size * (i + 1)));
  return { ids: sorted(ids, points), looks: sorted(looks, all) };
}

export function meshOf(sheet: Creased, folding: Folding | null, falls = fallsOut(sheet)): Mesh {
  const { points, edges, faces } = sheet;
  const looksOf = (face: number, side = face) => {
    if (!folding) return [0, Number(falls[side]), 0];
    const facet = folding.facetOf[face];
    const place = (folding.heights[facet] + 1) * (folding.upright[facet] ? 1 : -1);
    return [folding.levels[facet], Number(falls[side]), place];
  };
  const heart = (face: number) => points.length + face - 1;
  const [paper, lines] = [0, 1].map(() => ({ ids: [] as number[], looks: [] as number[] }));

  for (let face = 1; face < faces.length; face++)
    faces[face].forEach((a, i) => {
      const b = faces[face][(i + 1) % faces[face].length];
      const own = heart(face);
      paper.ids.push(own, a, b, a, b, own, b, own, a);
      for (let k = 0; k < 3; k++) paper.looks.push(...looksOf(face), 0);
    });

  edges.forEach(({ from, to, left, right, kind }, edge) => {
    const way = folding?.ways[edge] ?? 0;
    const look =
      kind === "rim" || kind === "cut" || kind === "tight"
        ? LOOKS[kind]
        : way || (!folding && kind !== "seam")
          ? LOOKS[way > 0 ? "away" : "towards"]
          : LOOKS.none;
    if (look)
      for (const [face, one, other] of [
        [left, from, to],
        [right, to, from],
      ]) {
        if (!face) continue;
        lines.ids.push(one, other, heart(face));
        lines.looks.push(...looksOf(face), look);
      }
    if (!way) return;
    // Seen from outside, a fold belongs to the upper of its two layers: it looks like that one, and hides
    // every fold that lies inside it.
    const isLeft =
      folding!.heights[folding!.facetOf[left]] > folding!.heights[folding!.facetOf[right]];
    const upper = isLeft ? left : right;
    const h = heart(upper);
    // The line goes on from its first point to its second on the left, and back on the right.
    const [first, second] = isLeft
      ? [
          [from, to, h],
          [to, h, from],
        ]
      : [
          [from, h, to],
          [to, from, h],
        ];
    const [, out, place] = looksOf(upper, left);
    for (const [corner, face] of [
      [first, left],
      [second, left],
      [second, right],
      [first, left],
      [second, right],
      [first, right],
    ] as const) {
      paper.ids.push(...corner);
      paper.looks.push(looksOf(face)[0], out, place, corner[1] === h ? 1 : 2);
    }
  });
  const batch = ({ ids, looks }: typeof paper): Batch => ({
    ids: Uint32Array.from(ids),
    looks: Float32Array.from(looks),
    count: ids.length / 3,
  });
  return {
    paper: batch(fromTheTop(paper)),
    lines: batch(lines),
    points: points.length + faces.length - 1,
  };
}

/** The sheet lying flat, for as long as nothing else is known. */
export function resting({ points, shape }: Creased): Motion {
  const frames = Float32Array.from(
    points.flatMap(([x, y]) => [x - shape.width / 2, y - shape.height / 2, 0]),
  );
  return { frames, count: 1, points: points.length, stretch: { whole: 0, most: 0 } };
}

/** The lowest and the highest place along each axis: x, y, z, x, y, z. */
export type Room = [number, number, number, number, number, number];

export interface Film {
  /** Four numbers for every point of every moment, in rows of `WIDE`. */
  texels: Float32Array;
  rows: number;
  /** How much room what falls out takes at each moment, and the rest. */
  rooms: [wanted: Room, rest: Room][];
}
export const WIDE = 2048;

export function filmOf(sheet: Creased, motion: Motion, falls = fallsOut(sheet)): Film {
  const { faces } = sheet;
  const each = motion.points + faces.length - 1;
  const rows = Math.ceil((each * motion.count) / WIDE);
  const texels = new Float32Array(rows * WIDE * 4);
  const rooms: Film["rooms"] = [];
  for (let k = 0; k < motion.count; k++) {
    const place = (i: number, axis: number) => motion.frames[3 * (k * motion.points + i) + axis];
    const start = 4 * k * each;
    const both = [0, 1].map(
      (): Room => [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity],
    );
    for (let i = 0; i < motion.points; i++)
      for (let axis = 0; axis < 3; axis++) texels[start + 4 * i + axis] = place(i, axis);
    for (let face = 1; face < faces.length; face++) {
      const room = both[falls[face] ? 0 : 1];
      for (let axis = 0; axis < 3; axis++) {
        let sum = 0;
        for (const i of faces[face]) {
          const at = place(i, axis);
          sum += at;
          room[axis] = Math.min(room[axis], at);
          room[3 + axis] = Math.max(room[3 + axis], at);
        }
        texels[start + 4 * (motion.points + face - 1) + axis] = sum / faces[face].length;
      }
    }
    rooms.push([both[0], both[1]]);
  }
  return { texels, rows, rooms };
}
