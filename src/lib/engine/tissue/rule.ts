/**
 * The rule every cell follows, and nothing else: a few thousand numbers.
 *
 * A cell holds twelve numbers. The first says how solid it is; what the others mean, nobody
 * decides: teaching finds a use for them. It also carries the genes of the cell it descends
 * from, eight numbers more, which it can read and not change. At each step a cell looks at
 * itself and its eight neighbours through four filters, puts what it sees through one hidden
 * layer, and adds the answer to what it holds. Half the cells sit each step out, drawn by lot,
 * so there is no clock to rely on; and a cell with nothing solid next to it is dead.
 */

import { hashString, mulberry32, type Random } from "../random";

/** Numbers per cell, filters it sees them through, genes, and units of the hidden layer. */
export const CHANNELS = 12;
export const FILTERS = 4;
export const GENES = 8;
export const HIDDEN = 56;
/** All that a cell holds, and all that the rule is given: it sees no genes but the cell's own. */
export const HELD = CHANNELS + GENES;
export const INPUTS = CHANNELS * FILTERS + GENES;

/** How solid a cell or a neighbour must be for the cell to live. */
export const ALIVE = 0.1;
/** What a channel may reach before it costs something, and how much it costs. */
export const REACH = 2;
export const EXCESS = 0.01;

/**
 * The numbers of a rule, one after another: weights from inputs to hidden units, thresholds,
 * weights from hidden units to changes. Weights come in blocks of 4 × 4, column by column,
 * the way shaders keep matrices.
 */
export const BIAS_AT = HIDDEN * INPUTS;
export const OUT_AT = BIAS_AT + HIDDEN;
export const RULE_SIZE = OUT_AT + CHANNELS * HIDDEN;
const block = (row: number, column: number, across: number) =>
  4 * ((row >> 2) * across + 4 * (column >> 2)) + 4 * (column & 3) + (row & 3);
export const inAt = (unit: number, input: number) => block(unit, input, INPUTS);
export const outAt = (channel: number, unit: number) => OUT_AT + block(channel, unit, HIDDEN);

/** The eight neighbours, and what each weighs in the filters: slope across, slope up, curvature. */
export const AROUND = [-1, 0, 1].flatMap((y) =>
  [-1, 0, 1].filter((x) => x || y).map((x) => ({ x, y })),
);
export const weigh = (x: number, y: number) => [
  (x * (y ? 1 : 2)) / 8,
  (y * (x ? 1 : 2)) / 8,
  (x && y ? 1 : 2) / 16,
];
export const CENTRE = -12 / 16;

/** Of the two cells of a pair, the one whose turn it is: 0 or 1. Shaders have the same sum. */
export function lot(pair: number, y: number, step: number) {
  let [a, b, c] = [pair, y, step].map((v) => (Math.imul(v, 1664525) + 1013904223) | 0);
  a = (a + Math.imul(b, c)) | 0;
  b = (b + Math.imul(c, a)) | 0;
  c = (c + Math.imul(a, b)) | 0;
  [a, b, c] = [a, b, c].map((v) => v ^ (v >>> 16));
  return (a + Math.imul(b, c)) & 1;
}

/** A rule that knows nothing yet, and changes nothing. */
export function blankRule(random: Random) {
  const rule = new Float32Array(RULE_SIZE);
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const spread = Math.sqrt(2 / (INPUTS + HIDDEN));
  for (let i = 0; i < BIAS_AT; i++) rule[i] = spread * bell();
  return rule;
}

/** The three sorts of number in a rule: each has its own scale. */
const parts = (rule: Float32Array) => [
  rule.subarray(0, BIAS_AT),
  rule.subarray(BIAS_AT, OUT_AT),
  rule.subarray(OUT_AT, RULE_SIZE),
];

/** The signs the rule that comes with the page was taught. */
export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!?-";
/**
 * What the first cell of a piece holds: a one, for solid, and then numbers drawn by lot, the same
 * every time. The last of them are its genes. They say nothing about its shape: what to make of
 * them is for the rule to learn.
 */
export function firstCell(piece: string) {
  const random = mulberry32(hashString(piece));
  return Array.from({ length: HELD }, (_, i) => (i ? 3 * random() - 1.5 : 1));
}

/** A rule in a file: three scales, then every number in 16 bits. */
export function pack(rule: Float32Array) {
  const file = new DataView(new ArrayBuffer(12 + 2 * RULE_SIZE));
  let at = 12;
  parts(rule).forEach((part, i) => {
    const most = part.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
    file.setFloat32(4 * i, most, true);
    for (const v of part) {
      file.setInt16(at, Math.round((v / most) * 32767), true);
      at += 2;
    }
  });
  return file.buffer as ArrayBuffer;
}

export function unpack(data: ArrayBuffer) {
  if (data.byteLength !== 12 + 2 * RULE_SIZE)
    throw new Error("This is not a rule for these cells.");
  const file = new DataView(data);
  const rule = new Float32Array(RULE_SIZE);
  let at = 12;
  parts(rule).forEach((part, i) => {
    const most = file.getFloat32(4 * i, true);
    for (let k = 0; k < part.length; k++, at += 2)
      part[k] = (file.getInt16(at, true) / 32767) * most;
  });
  return rule;
}
