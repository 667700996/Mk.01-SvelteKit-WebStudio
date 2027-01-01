/** Cams: a machine with one crank whose pen writes the picture. */
import { distances } from "../../glyph/distance";
import { build, run, TEETH, type Works } from "../../writer/machine";
import type { Point } from "../../ground/planar";
import { SHEET } from "../../writer/parts";
import { thin, write } from "../../writer/strokes";
import { blank, HIGH, stroke, WIDE } from "../picture";
import type { Hand } from "./hand";

/** Three cams, and how the paper lies under the pen. */
export interface Writer {
  works: Pick<Works, "machine" | "cams">;
  /** How thick the pen writes, in points of the picture. */
  thick: number;
  /** Millimetres to a point, and the point in the middle of what is written. */
  scale: number;
  middle: Point;
}
const middleOf = (spots: Point[]) => {
  const [low, high] = [
    [Infinity, Infinity],
    [-Infinity, -Infinity],
  ];
  for (const spot of spots)
    for (const k of [0, 1]) {
      low[k] = Math.min(low[k], spot[k]);
      high[k] = Math.max(high[k], spot[k]);
    }
  return {
    middle: [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2] as Point,
    wide: high[0] - low[0],
    tall: high[1] - low[1],
  };
};

/** Where the pen goes on the sheet in one turn of the crank, and when it is down. */
export function turned({ works, scale, middle: [across, down] }: Writer) {
  const turning = run(works.machine, works.cams, 7200);
  let one = turning.next();
  while (!one.done) one = turning.next();
  const { pen, down: writes } = one.value;
  // The paper lies so that the middle of what is written comes to the middle of the place for it.
  const { middle } = middleOf(pen.filter((_, i) => writes[i]));
  return {
    writes,
    pen: pen.map(
      ([x, y]): Point => [across - (x - middle[0]) / scale, down + (y - middle[1]) / scale],
    ),
  };
}
/** What stands on the paper after so many steps. */
function written({ thick }: Writer, pen: Point[], writes: Uint8Array, steps = pen.length) {
  const out = blank();
  let line: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    if (i < steps && writes[i]) line.push(pen[i]);
    else if (line.length) {
      stroke(out, line, thick);
      line = [];
    }
  }
  return out;
}

/** A machine that writes along the middle of all lines, with a pen as thick as most of them are. */
export const machine: Hand<Writer> = {
  *find(seen) {
    const inside = distances(
      seen.map((on) => 255 * on),
      WIDE,
      HIGH,
    );
    const thinned = thin(seen, WIDE, HIGH);
    const halves = inside.filter((_, i) => thinned[i]).sort();
    const thick = 2 * halves[Math.floor(halves.length / 2)];
    const { lines } = write(seen, WIDE, HIGH, thick);
    yield;
    const { middle, wide, tall } = middleOf(lines.flat());
    const scale = Math.min(SHEET.width / Math.max(1, wide), SHEET.height / Math.max(1, tall));
    const work = build(lines.map((line) => line.map(([u, v]) => [scale * u, scale * v])));
    let one = work.next();
    for (; !one.done; one = work.next()) yield;
    if (!one.value) throw new Error("no machine");
    return { works: one.value, thick, scale, middle };
  },
  happen: (cause) => {
    const { pen, writes } = turned(cause);
    return written(cause, pen, writes);
  },
  show({ works: { cams } }) {
    const picture = blank();
    const most = Math.max(...cams.map((cam) => cam.reduce((a, b) => Math.max(a, b))));
    const large = Math.min(WIDE / 6.6, HIGH / 2.2) / most;
    cams.forEach((cam, k) => {
      const [x, y] = [(WIDE * (2 * k + 1)) / 6, HIGH / 2];
      const rim = Array.from({ length: TEETH / 8 + 1 }, (_, i): Point => {
        const angle = (2 * Math.PI * i * 8) / TEETH;
        const far = large * cam[(8 * i) % TEETH];
        return [x + far * Math.cos(angle), y - far * Math.sin(angle)];
      });
      stroke(picture, rim, 2.5);
      stroke(picture, [[x, y]], 9);
    });
    return { picture, said: `Three cams, ${Math.round(2 * most)} mm wide, turned once` };
  },
};
