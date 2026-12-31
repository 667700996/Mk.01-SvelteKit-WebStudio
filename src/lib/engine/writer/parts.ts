/** The parts of the machine as flat shapes, for the picture and for the workshop. */
import {
  jointAt,
  restOf,
  rollerAt,
  slideOf,
  TEETH,
  type Cam,
  type Machine,
  type Works,
} from "./machine";
import type { Point } from "./strokes";

/** The most a word may take up, in millimetres. */
export const SHEET = { width: 84, height: 21 };

/** Millimetres: half the width of arms and rods, and the holes for the shaft and for the pins. */
export const HALF = 4;
export const SHAFT = 3;
export const PIN = 1.5;

const arc = ([x, y]: Point, radius: number, from: number, to: number): Point[] => {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / 0.2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [x + radius * Math.cos(a), y + radius * Math.sin(a)];
  });
};
export const disc = (at: Point, radius: number): Point[] =>
  arc(at, radius, 0, 2 * Math.PI).slice(1);

/** A bar with round ends. */
export function bar(a: Point, b: Point, half = HALF): Point[] {
  const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [
    ...arc(b, half, way - Math.PI / 2, way + Math.PI / 2),
    ...arc(a, half, way + Math.PI / 2, way + (3 * Math.PI) / 2),
  ];
}

/** An arm in one piece: two bars that meet at an angle, round at both ends and round the pivot. */
export function arm(a: Point, pivot: Point, b: Point): Point[] {
  const [first, second] = [
    Math.atan2(pivot[1] - a[1], pivot[0] - a[0]),
    Math.atan2(b[1] - pivot[1], b[0] - pivot[0]),
  ];
  const bend = Math.atan2(Math.sin(second - first), Math.cos(second - first));
  const quarter = Math.PI / 2;
  /** On the inside of the bend the edges cross, on the outside they go round the pivot. */
  const inner: Point = [
    pivot[0] + (HALF / Math.cos(bend / 2)) * Math.cos(first + bend / 2 + Math.sign(bend) * quarter),
    pivot[1] + (HALF / Math.cos(bend / 2)) * Math.sin(first + bend / 2 + Math.sign(bend) * quarter),
  ];
  const right = bend > 0 ? arc(pivot, HALF, first - quarter, second - quarter) : [inner];
  const left = bend > 0 ? [inner] : arc(pivot, HALF, second + quarter, first + quarter);
  return [
    ...right,
    ...arc(b, HALF, second - quarter, second + quarter),
    ...left,
    ...arc(a, HALF, first + quarter, first + 3 * quarter),
  ];
}

export const outline = (cam: Cam): Point[] =>
  Array.from(cam, (far, i) => {
    const angle = (2 * Math.PI * i) / TEETH;
    return [far * Math.cos(angle), far * Math.sin(angle)];
  });

/** A part that is cut from a plate: its shape, its holes, and how high it lies in the machine. */
export interface Plate {
  title: string;
  points: Point[];
  holes: [Point, number][];
  low: number;
  high: number;
}
export type PlateName =
  | "base"
  | "slide"
  | "bed"
  | "lift"
  | "left"
  | "right"
  | "leftArm"
  | "rightArm"
  | "leftRod"
  | "rightRod"
  | "bracket"
  | "handle";
/** The pen, where a rod holds it. */
export const PEN = 2.5;
/** The right arm hangs from above, or its post would stand in the way of the cams. */
export const BRACKET = 24;
/** Half the width and height of the paper on its bed. */
export const PAGE = { width: SHEET.width / 2 + 9, height: SHEET.height / 2 + 9 };
/** How long the crank is. */
export const CRANK = 20;

const block = (left: number, low: number, right: number, high: number): Point[] => [
  [left, low],
  [right, low],
  [right, high],
  [left, high],
];

/** All flat parts, one table for the picture and for the workshop. Arms lie round their pivots. */
export function plates(machine: Machine, cams: Works["cams"]): Record<PlateName, Plate> {
  const { side, up, rod } = machine;
  const rest = restOf(machine);
  const slide = slideOf(machine);
  const plate = (
    title: string,
    [low, high]: [number, number],
    points: Point[],
    holes: [Point, number][],
  ): Plate => ({ title, points, holes, low, high });
  // Two pins turn the cams with the shaft. They are not opposite each other, so that no cam fits
  // the wrong way round.
  const near = Math.min(...cams.map((cam) => cam.reduce((a, b) => Math.min(a, b))));
  const pins = [90, 205].map((angle): [Point, number] => {
    const a = (angle * Math.PI) / 180;
    const far = (SHAFT + near) / 2;
    return [[far * Math.cos(a), far * Math.sin(a)], PIN];
  });
  const cam = (title: string, k: number, low: number) =>
    plate(title, [low, low + 3], outline(cams[k]), [[[0, 0], SHAFT], ...pins]);
  const armOf = (title: string, hand: -1 | 1, low: number) => {
    const own = ([x, y]: Point): Point => [x - hand * side, y - up];
    const [a, b] = [own(rollerAt(machine, hand, 0)), own(jointAt(machine, hand, 0))];
    return plate(
      title,
      [low, low + 2],
      arm(a, [0, 0], b),
      [a, [0, 0], b].map((at): [Point, number] => [at as Point, PIN]),
    );
  };
  const rodOf = (title: string, low: number) =>
    plate(title, [low, low + 2], bar([0, 0], [rod, 0]), [
      [[0, 0], PIN],
      [[rod, 0], PEN],
    ]);
  const wide = Math.max(side + BRACKET + 8, PAGE.width + 5);
  return {
    base: plate("Base", [-6, -3], block(-wide, -14, wide, rest[1] + PAGE.height + 5), [
      [[0, 0], SHAFT],
      [[-side, up], PIN],
      [[side + BRACKET, up], PIN],
    ]),
    slide: plate("Slide", [-2.6, -0.6], bar([0, slide], [0, rest[1] - 6], 4), [[[0, slide], PIN]]),
    bed: plate(
      "Paper bed",
      [2, 4],
      block(-PAGE.width - 2, -PAGE.height - 2, PAGE.width + 2, PAGE.height + 2),
      [],
    ),
    lift: cam("Cam for the paper", 2, 0),
    left: cam("Cam for the left arm", 0, 7),
    right: cam("Cam for the right arm", 1, 12),
    leftArm: armOf("Left arm", -1, 4),
    rightArm: armOf("Right arm", 1, 16),
    leftRod: rodOf("Left rod", 7),
    rightRod: rodOf("Right rod", 10),
    bracket: plate("Bracket for the right arm", [18.4, 20.4], bar([0, 0], [BRACKET, 0]), [
      [[0, 0], PIN],
      [[BRACKET, 0], PIN],
    ]),
    handle: plate("Crank", [21, 23], bar([0, 0], [CRANK, 0]), [
      [[0, 0], SHAFT],
      [[CRANK, 0], PIN],
    ]),
  };
}

/** Every flat part on one sheet, in millimetres, for a laser or a saw. */
export function sheet(machine: Machine, cams: Works["cams"], word: string): string {
  const round = (v: number) => v.toFixed(3);
  const all = Object.values(plates(machine, cams));
  for (let k = 0; k < 3; k++)
    all.push({
      title: "Roller",
      points: disc([0, 0], machine.roller),
      holes: [[[0, 0], PIN]],
      low: 0,
      high: 3,
    });
  let [x, y, row, width] = [10, 10, 0, 0];
  const placed = all.map(({ title, points, holes, low, high }) => {
    // On paper y runs down.
    const flat = points.map(([u, v]): Point => [u, -v]);
    const [us, vs] = [flat.map(([u]) => u), flat.map(([, v]) => v)];
    const [left, top] = [Math.min(...us), Math.min(...vs)];
    const [w, h] = [Math.max(...us) - left, Math.max(...vs) - top];
    if (x > 10 && x + w > 400) [x, y, row] = [10, y + row + 18, 0];
    const cut =
      `<path d="M${flat.map(([u, v]) => `${round(u)} ${round(v)}`).join("L")}Z"/>` +
      holes.map(([[u, v], r]) => `<circle cx="${round(u)}" cy="${round(-v)}" r="${r}"/>`).join("");
    const lies =
      title === "Roller" || title === "Base" ? "" : `, ${(low + 3).toFixed(1)} above the base`;
    const at = `<g><title>${title}</title><g transform="translate(${round(x - left)} ${round(y - top)})">${cut}</g><text x="${x.toFixed(1)}" y="${(y + h + 6).toFixed(1)}">${title}</text><text x="${x.toFixed(1)}" y="${(y + h + 10).toFixed(1)}">${(high - low).toFixed(0)} thick${lies}</text></g>`;
    x += Math.max(w, 34) + 8;
    row = Math.max(row, h);
    width = Math.max(width, x);
    return at;
  });
  const height = y + row + 32;
  const safe = word.replace(/[&<>]/g, (sign) => `&#${sign.codePointAt(0)};`);
  const notes = [
    `A machine that writes ${safe}. Millimetres, seen from above: this side up.`,
    "Not on this sheet: a shaft of 6, pins of 3, a pen of 5, two wedges of 45 degrees between slide and bed, and springs that pull the arms and the slide to their cams.",
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(1)}mm" height="${height.toFixed(1)}mm" viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}"><title>Parts of a machine that writes ${safe}</title><g fill="none" stroke="#000" stroke-width="0.1">${placed.join("")}${notes.map((note, i) => `<text x="10" y="${(height - 12 + 5 * i).toFixed(1)}">${note}</text>`).join("")}</g><style>text{font:3px sans-serif;fill:#d00;stroke:none}</style></svg>`;
}
