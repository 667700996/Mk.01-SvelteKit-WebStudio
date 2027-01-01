/**
 * How the cause of each kind is written down. Every description runs both ways: with a cause and a
 * coder that writes, or with nothing and a coder that reads.
 *
 * What is measured is rounded to what a workshop could never tell apart: a hundredth of a micrometre
 * of glass, the sixteen bits of a sound file. A piece is made from the rounded cause, so what was
 * proven is what is in the file. The gas and the cells of Life are whole numbers to begin with.
 */
import { BOX, RADIUS, type Gas } from "../gas/gas";
import { glassDefaults } from "../optics/glass";
import { PANE, type Relief } from "../relay/hands/glass";
import type { Past } from "../relay/hands/life";
import type { Writer } from "../relay/hands/machine";
import { FACE, type Solid } from "../relay/hands/solid";
import { HIGH } from "../relay/picture";
import type { HandName } from "../relay/stations";
import type { Coder } from "../works/pieces/coder";
import { cells, count, numbers } from "../works/pieces/fields";
import { TEETH, type Works } from "../writer/machine";

export interface Causes {
  machine: Writer;
  marbles: Gas;
  sound: Float32Array;
  glass: Relief;
  life: Past;
  solid: Solid;
}
export type Kind = HandName;
type Note<Cause> = (coder: Coder, cause: Cause | null) => Cause;

/** Steps to the millimetre. */
const FINE = 1e5;
/** A row of measures in so many steps to the unit. */
function rounded(coder: Coder, values: ArrayLike<number>, fine: number, across = 0) {
  const row = numbers(
    coder,
    Int32Array.from(values, (v) => Math.round(v * fine)),
    across,
  );
  return Float64Array.from(row, (v) => v / fine);
}

/** No size that a file says may be more than is ever made here, or a false one would ask for all of the memory. */
const sized = (coder: Coder, value: number | null | undefined, most: number, least = 0) => {
  const size = count(coder, value ?? 0);
  if (size > most || size < least) throw new Error("damaged");
  return size;
};

/** Nor may a measure be one that no workshop could make, or that would never come to an end. */
const within = (values: ArrayLike<number>, least: number, most: number) => {
  for (let i = 0; i < values.length; i++)
    if (!(values[i] >= least && values[i] <= most)) throw new Error("damaged");
};

const glass: Note<Relief> = (coder, cause) => {
  const { width, height } = PANE;
  const relief = rounded(coder, cause?.relief ?? new Float64Array(width * height), FINE, width);
  const own = cause?.pane ?? glassDefaults;
  const [across, thick, index, focus] = rounded(
    coder,
    [own.across, own.thick, own.index, own.focus],
    FINE,
  );
  within(relief, -100, 100);
  within([across, thick, focus], 1, 1000);
  within([index], 1.1, 3);
  return { relief, pane: { across, thick, index, focus } };
};

const LOUDEST = 32767;
const sound: Note<Float32Array> = (coder, samples) => {
  const length = sized(coder, samples?.length, 2 ** 15, 1);
  return Float32Array.from(rounded(coder, samples ?? new Float32Array(length), LOUDEST));
};

const machine: Note<Writer> = (coder, cause) => {
  const works = cause?.works;
  const cams = [0, 1, 2].map((k) =>
    rounded(coder, works?.cams[k] ?? new Float64Array(TEETH), FINE),
  ) as Works["cams"];
  const own = works?.machine;
  const [roller, short, long, splay, rod, side, up, thick, scale, x, y] = rounded(
    coder,
    cause && own
      ? [
          ...[own.roller, own.short, own.long, own.splay, own.rod, own.side, own.up],
          ...[cause.thick, cause.scale, ...cause.middle],
        ]
      : new Float64Array(11),
    // Some of them are angles, and matter more.
    1e6,
  );
  for (const cam of cams) within(cam, 1, 500);
  within([roller, short, long, rod, thick, scale], 0.001, 1000);
  return {
    works: { machine: { roller, short, long, splay, rod, side, up }, cams },
    ...{ thick, scale, middle: [x, y] },
  };
};

/**
 * In which order the marbles are listed says nothing, so they are put in one that is cheap to say:
 * line by line across the box, each as high as a marble.
 */
const marbles: Note<Gas> = (coder, gas) => {
  const many = sized(coder, gas && gas.now.length / 2, 2 ** 13, 1);
  const [now, before] = [gas?.now, gas?.before];
  const order = Array.from({ length: many }, (_, i) => i);
  const line = (i: number) => Math.floor(now![2 * i + 1] / (2 * RADIUS));
  if (now) order.sort((a, b) => line(a) - line(b) || now[2 * a] - now[2 * b]);
  const field = (of: (at: number) => number) => numbers(coder, Int32Array.from(order, of));
  const places = [0, 1].map((k) => field((i) => (now ? now[2 * i + k] : 0)));
  const paces = [0, 1].map((k) => field((i) => (now ? now[2 * i + k] - before![2 * i + k] : 0)));
  const all = (of: (i: number, k: number) => number) =>
    Int32Array.from({ length: 2 * many }, (_, i) => of(i >> 1, i % 2));
  const own = all((i, k) => places[k][i]);
  within(places[0], 0, BOX.width);
  within(places[1], 0, BOX.height);
  // No marble goes further than its own size in a step, and no more than a few have room in one place.
  for (const pace of paces) within(pace, -RADIUS, RADIUS);
  const there = new Map<number, number>();
  for (let i = 0; i < many; i++) {
    const [x, y] = [0, 1].map((k) => Math.floor(places[k][i] / (2 * RADIUS)));
    const at = y * BOX.width + x;
    there.set(at, (there.get(at) ?? 0) + 1);
    within([there.get(at)!], 0, 6);
  }
  return { now: own, before: all((i, k) => places[k][i] - paces[k][i]) };
};

const life: Note<Past> = (coder, cause) => {
  const width = sized(coder, cause?.before.width, 128, 1);
  const height = sized(coder, cause?.before.height, 128, 1);
  const back = sized(coder, cause?.back, 9, 1);
  const without = sized(coder, cause?.without, 999);
  const [left, top] = rounded(coder, [cause?.left ?? 0, cause?.top ?? 0], 1);
  const own = cause?.before.cells.slice() ?? new Uint8Array(width * height);
  const before = { width, height, cells: cells(coder, own, width, height) };
  return { before, back, left, top, without };
};

const solid: Note<Solid> = (coder, cause) => {
  const side = sized(coder, cause?.side, FACE.width, 1);
  const height = sized(coder, cause?.height, FACE.height, 1);
  const ground = sized(coder, cause?.ground, HIGH);
  const own = cause?.solid.slice() ?? new Uint8Array(side * side * height);
  return { solid: cells(coder, own, side, side), side, height, ground };
};

export const notes: { [K in Kind]: Note<Causes[K]> } = {
  machine,
  marbles,
  sound,
  glass,
  life,
  solid,
};
/** A file holds the number of its kind. New kinds go to the end, and none ever leaves. */
export const KINDS: Kind[] = ["machine", "marbles", "sound", "glass", "life", "solid"];
