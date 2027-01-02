/** Life: a pattern that becomes the picture by Conway's rule. */
import { EITHER, past, plotsOf, ROOM, type Plot } from "../../life/past";
import { step, type Field } from "../../life/rule";
import { blank, HIGH, WIDE } from "../picture";
import { count, Nothing, type Hand } from "./hand";

/** Points of the picture to a cell of Life. */
export const CELL = 10;
/** How many ways to lay the cells are tried. */
const WAYS = 2;
/** A cell that is half ink may come out either way, and what comes of that looks frayed. So only
 * where no past is found are those cells left open that are this close to half. */
const OPEN = [0, 0.06, 0.12, 0.2];

/** How many generations back a past is looked for. For hardly any word is a second one found. */
const BACK = 1;

/** A pattern, and how many generations later it is a picture. */
export interface Past {
  before: Field;
  back: number;
  /** Where its cells lie on the sheet, and how many pieces of the picture are not in it. */
  left: number;
  top: number;
  without: number;
}
const onSheet = (from: Field, left: number, top: number) => {
  const to = blank();
  from.cells.forEach((on, i) => {
    if (!on) return;
    const x = (i % from.width) * CELL + left;
    const y = Math.floor(i / from.width) * CELL + top;
    for (let v = Math.max(0, y); v < Math.min(HIGH, y + CELL); v++)
      for (let u = Math.max(0, x); u < Math.min(WIDE, x + CELL); u++) to.ink[v * WIDE + u] = 1;
  });
  return to;
};

/** A pattern that becomes the picture, in cells, by the rule of the Game of Life. */
function* pastOf(seen: Uint8Array): Generator<void, Past> {
  // The cells can lie in many ways on the picture. The best has the fewest that are half ink.
  const [wide, high] = [Math.floor(WIDE / CELL) - 1, Math.floor(HIGH / CELL) - 1];
  const sums = new Uint32Array((WIDE + 1) * (HIGH + 1));
  for (let y = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++)
      sums[(y + 1) * (WIDE + 1) + x + 1] =
        seen[y * WIDE + x] +
        sums[y * (WIDE + 1) + x + 1] +
        sums[(y + 1) * (WIDE + 1) + x] -
        sums[y * (WIDE + 1) + x];
  const share = (x: number, y: number) =>
    (sums[(y + CELL) * (WIDE + 1) + x + CELL] -
      sums[y * (WIDE + 1) + x + CELL] -
      sums[(y + CELL) * (WIDE + 1) + x] +
      sums[y * (WIDE + 1) + x]) /
    CELL ** 2;
  const ways: { sharp: number; x: number; y: number }[] = [];
  for (let y = 0; y < CELL; y++)
    for (let x = 0; x < CELL; x++) {
      let sharp = 0;
      for (let row = 0; row < high; row++)
        for (let column = 0; column < wide; column++)
          sharp += (share(x + column * CELL, y + row * CELL) - 0.5) ** 2;
      ways.push({ sharp, x, y });
    }
  ways.sort((a, b) => b.sharp - a.sharp);
  yield;

  // Not every pattern has a past, or one that is found in time. Then the next best way is tried.
  type Tried = { x: number; y: number; plots: Plot[]; pasts: (Field | null)[]; without: number };
  let best: Tried | null = null;
  const known = new Set<string>();
  for (const open of OPEN)
    for (let k = 0, tries = 0; k < ways.length && tries < WAYS && best?.without !== 0; k++) {
      const { x, y } = ways[k];
      const goal: Field = {
        width: wide,
        height: high,
        cells: Uint8Array.from({ length: wide * high }, (_, i) => {
          const ink = share(x + (i % wide) * CELL, y + Math.floor(i / wide) * CELL);
          return ink > 0.5 + open ? 1 : ink > 0.5 - open ? EITHER : 0;
        }),
      };
      const name = goal.cells.join("");
      if (known.has(name)) continue;
      known.add(name);
      tries += 1;
      const plots = plotsOf(goal);
      const pasts: (Field | null)[] = [];
      for (const [i, plot] of plots.entries()) {
        const work = past(plot.goal, { far: BACK, effort: 2500, seed: i + 1 });
        let one = work.next();
        for (; !one.done; one = work.next()) yield;
        pasts.push(one.value.line[BACK] ?? null);
      }
      const without = pasts.filter((one) => !one).length;
      if (without < plots.length && (!best || without < best.without))
        best = { x, y, plots, pasts, without };
    }
  if (!best) throw new Nothing("no past was found");
  const { plots, pasts, without } = best;

  // One field for all plots, with room for what stands beside the word. Those without a past are not
  // in it: they will be missing.
  const room = { width: wide + 2 * ROOM.x + 4, height: high + 2 * ROOM.y + 4 };
  const before: Field = { ...room, cells: new Uint8Array(room.width * room.height) };
  plots.forEach((plot, k) => {
    pasts[k]?.cells.forEach((on, i) => {
      const x = plot.x + (i % plot.goal.width) + ROOM.x + 2;
      const y = plot.y + Math.floor(i / plot.goal.width) + ROOM.y + 2;
      if (on === 1 && x >= 0 && y >= 0 && x < room.width && y < room.height)
        before.cells[y * room.width + x] = 1;
    });
  });
  return {
    before,
    back: BACK,
    left: best.x - (ROOM.x + 2) * CELL,
    top: best.y - (ROOM.y + 2) * CELL,
    without,
  };
}
export const life: Hand<Past> = {
  find: pastOf,
  happen({ before, back, left, top }) {
    let now = before;
    for (let k = 0; k < back; k++) now = step(now);
    return onSheet(now, left, top);
  },
  show({ before, back, left, top, without }) {
    const cells = before.cells.reduce((a, b) => a + b, 0);
    const missing = without
      ? `. For ${count(without, "piece")} of the picture no past was found`
      : "";
    return {
      picture: onSheet(before, left, top),
      said: `What it was ${count(back, "generation")} ago, ${count(cells, "cell")}${missing}`,
    };
  },
  /** Its cells where the picture has ink. */
  take(seen, found) {
    const { width, cells } = found.before;
    const dark = cells.map((_, i) => {
      const x = found.left + (i % width) * CELL;
      const y = found.top + Math.floor(i / width) * CELL;
      let ink = 0;
      for (let v = Math.max(0, y); v < Math.min(HIGH, y + CELL); v++)
        for (let u = Math.max(0, x); u < Math.min(WIDE, x + CELL); u++) ink += seen[v * WIDE + u];
      return ink > CELL ** 2 / 2 ? 1 : 0;
    });
    return { ...found, before: { ...found.before, cells: dark }, without: 0 };
  },
};
