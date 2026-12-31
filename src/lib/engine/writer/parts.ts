/** The parts of the machine as flat shapes, for the picture and for the workshop. */
import {
  jointAt,
  penFor,
  rollerAt,
  slideOf,
  TEETH,
  type Cam,
  type Machine,
  type Works,
} from "./machine";
import type { Point } from "./strokes";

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

/** Every part flat on a sheet, in millimetres, for a laser or a saw. */
export function sheet(machine: Machine, cams: Works["cams"], word: string): string {
  const hole = ([x, y]: Point, radius: number) =>
    `<circle cx="${x.toFixed(3)}" cy="${y.toFixed(3)}" r="${radius}"/>`;
  const path = (points: Point[]) =>
    `<path d="M${points.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join("L")}Z"/>`;
  const parts: { name: string; shape: string; box: [number, number, number, number] }[] = [];
  const put = (name: string, points: Point[], holes: [Point, number][]) => {
    // On paper y runs down.
    const flip = ([x, y]: Point): Point => [x, -y];
    const flat = points.map(flip);
    const [xs, ys] = [flat.map(([x]) => x), flat.map(([, y]) => y)];
    parts.push({
      name,
      shape: path(flat) + holes.map(([at, radius]) => hole(flip(at), radius)).join(""),
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    });
  };
  // A second hole keeps the three cams from turning on their own, and shows which way they go.
  const key: Point = [0, 0.45 * machine.side];
  ["Cam for the left arm", "Cam for the right arm", "Cam for the paper"].forEach((name, k) =>
    put(name, outline(cams[k]), [
      [[0, 0], SHAFT],
      [key, PIN],
    ]),
  );
  for (const hand of [-1, 1] as const) {
    const [a, b] = [rollerAt(machine, hand, 0), jointAt(machine, hand, 0)];
    const pivot: Point = [hand * machine.side, machine.up];
    put(
      hand < 0 ? "Left arm" : "Right arm",
      arm(a, pivot, b),
      [a, pivot, b].map((at): [Point, number] => [at, PIN]),
    );
  }
  for (const name of ["Rod", "Rod"])
    put(name, bar([0, 0], [machine.rod, 0]), [
      [[0, 0], PIN],
      [[machine.rod, 0], PIN],
    ]);
  const rest = penFor(machine, 0, 0)!;
  const [wide, low, high] = [machine.side + 14, -14, rest[1] + 25];
  put(
    "Base",
    [
      [-wide, low],
      [wide, low],
      [wide, high],
      [-wide, high],
    ],
    [
      [[0, 0], SHAFT],
      [[-machine.side, machine.up], PIN],
      [[machine.side, machine.up], PIN],
      [[0, slideOf(machine) + 12], PIN],
      [[0, rest[1] - 14], PIN],
    ],
  );
  let [x, y, row, width] = [10, 10, 0, 0];
  const placed = parts.map(({ name, shape, box }) => {
    const [w, h] = [box[2] - box[0], box[3] - box[1]];
    if (x > 10 && x + w > 400) [x, y, row] = [10, y + row + 14, 0];
    const at = `<g><title>${name}</title><g transform="translate(${(x - box[0]).toFixed(3)} ${(y - box[1]).toFixed(3)})">${shape}</g><text x="${x.toFixed(1)}" y="${(y + h + 6).toFixed(1)}">${name}</text></g>`;
    x += w + 8;
    row = Math.max(row, h);
    width = Math.max(width, x);
    return at;
  });
  const height = y + row + 14;
  const safe = word.replace(/[&<>]/g, (sign) => `&#${sign.codePointAt(0)};`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width.toFixed(1)}mm" height="${height.toFixed(1)}mm" viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}"><title>Parts of a machine that writes ${safe}</title><g fill="none" stroke="#000" stroke-width="0.1">${placed.join("")}</g><style>text{font:4px sans-serif;fill:#d00;stroke:none}</style></svg>`;
}
