/** For the tests: letters drawn with a round pen along lines that are known. */
import type { Point } from "../ground/planar";
import type { Line } from "./lines";

const away = ([x, y]: Point, line: Line) =>
  line.reduce((least, [bx, by], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)];
    const [dx, dy] = [bx - ax, by - ay];
    const size = dx * dx + dy * dy;
    const part = size ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / size)) : 0;
    return Math.min(least, Math.hypot(x - ax - part * dx, y - ay - part * dy));
  }, Infinity);
export const fromAny = (point: Point, lines: Line[]) =>
  Math.min(...lines.map((line) => away(point, line)));

/** Lines drawn with a round pen: how opaque every pixel is. So their true middle is known. */
export const inked = (width: number, height: number, lines: Line[], half = 4) =>
  Uint8Array.from({ length: width * height }, (_, i) => {
    const off = fromAny([(i % width) + 0.5, Math.floor(i / width) + 0.5], lines);
    return 255 * Math.min(1, Math.max(0, half + 0.5 - off));
  });
/** Two strokes that meet, three that meet twice, and one that meets itself. */
export const T: Line[] = [
  [
    [20, 20],
    [80, 20],
  ],
  [
    [50, 20],
    [50, 90],
  ],
];
export const H: Line[] = [
  [
    [20, 15],
    [20, 85],
  ],
  [
    [70, 15],
    [70, 85],
  ],
  [
    [20, 50],
    [70, 50],
  ],
];
export const O: Line[] = [
  Array.from(
    { length: 41 },
    (_, i): Point => [
      50 + 30 * Math.cos((2 * Math.PI * i) / 40),
      50 + 30 * Math.sin((2 * Math.PI * i) / 40),
    ],
  ),
];
