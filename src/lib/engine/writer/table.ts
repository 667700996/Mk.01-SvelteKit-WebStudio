/**
 * What lies on the table: first the paper with the word in pencil, and then the machine on it, and
 * the word in ink as far as the crank has come. It keeps their shapes on the graphics card.
 */
import type { RGB } from "../color";
import { type createWorkshop, type Piece, type Solid, tintsOf } from "../gl/workshop";
import type { Point } from "../ground/planar";
import type { Palette } from "../stage";
import { FALL } from "./crank";
import { type Extent, extentOfBase } from "./eye";
import { extentOf, type Line } from "./lines";
import { type Machine, machineOf, restOf } from "./linkage";
import { LEAST, type Works } from "./machine";
import { PAPER, partsOf, piecesAt, type Solids, strips } from "./model";
import { type Turn, writtenBy } from "./turn";
import { STEPS } from "./work";

/** How high above their places the parts hang before, in millimetres. */
const HIGH = 90;
/** How thick a pencil writes, in millimetres, and how dark it is. */
const PENCIL = 0.5;
const GREY = 0.5;

/** A machine, for which word, and how far the ink reaches after every step. */
interface Shown {
  word: string;
  machine: Machine;
  extent: Extent;
  turn: Turn;
  line: Solid;
  reach: Uint32Array;
}
/** Before there is a machine, its paper lies here. */
const NOTHING = { machine: machineOf(LEAST), extent: { wide: LEAST, low: 0, high: 1 } };

export const ease = (x: number) => {
  const part = Math.min(1, Math.max(0, x));
  return part * part * (3 - 2 * part);
};

export function createTable(workshop: ReturnType<typeof createWorkshop>) {
  const [body, ink, pencil] = [workshop.block(), workshop.block(), workshop.block()];
  /** The lines in pencil, as soon as they are known. */
  let plan: { solid: Solid; pen: number } | null = null;
  let shown: Shown | null = null;
  let solids: Solids = {};

  const cut = (block: typeof ink, points: readonly number[]) =>
    block.cut({ line: (into) => points.forEach((value) => into.push(value)) }).line;
  const inked = (machine: Machine, turn: Turn, pen: number) => {
    const { points, reach } = strips(writtenBy(turn), restOf(machine), pen);
    let written = 0;
    const reached = Uint32Array.from(turn.down, (on) => reach[(written += on) - 1] ?? 0);
    return { line: cut(ink, points), reach: reached };
  };
  return {
    get isEmpty() {
      return plan === null;
    },
    get word() {
      return shown?.word;
    },
    get scene() {
      return shown ?? NOTHING;
    },
    get ground() {
      return solids.ground;
    },
    clear() {
      shown = plan = null;
    },
    /** Lays a new sheet of paper with these lines on it, for a pen as thick as this. */
    sketch(lines: Line[], pen: number) {
      const [u, v] = extentOf(lines.flat()).middle;
      // As on the paper: for somebody who sits across from the shaft.
      const seen = lines.map((line) => line.map(([x, y]): Point => [u - x, y - v]));
      plan = { solid: cut(pencil, strips(seen, [0, 0], PENCIL).points), pen };
      solids = body.cut(PAPER);
      shown = null;
    },
    /** Puts a machine on it, with cams as they were cut, and what a turn of its crank writes. */
    put(word: string, machine: Machine, cams: Works["cams"], turn: Turn) {
      const pen = plan?.pen ?? 1;
      solids = body.cut(partsOf(machine, cams, pen));
      const extent = extentOfBase(machine, cams);
      shown = { word, machine, extent, turn, ...inked(machine, turn, pen) };
    },
    /** All there is after such a share of a turn. `settling`: how much of the way down is still to go
     * for the parts of a new machine. */
    pieces(share: number, settling: number, palette: Palette): Piece[] {
      const tints = tintsOf(palette);
      const [, rest] = restOf((shown ?? NOTHING).machine);
      const step = Math.min(STEPS - 1, Math.floor(share * STEPS));
      /** The first parts are down first. */
      const fall = (place: number) => HIGH * ease((settling - (1 - FALL) * (1 - place)) / FALL);
      const all: Piece[] = shown
        ? piecesAt(solids, shown.machine, shown.turn, share, palette, tints, fall)
        : [
            { solid: solids.bed, tint: tints.bed, y: rest },
            { solid: solids.paper, tint: tints.page, y: rest },
          ];
      const height = shown?.turn.paper[step] ?? 0;
      // The pencil fades as the machine comes.
      const grey = GREY * (shown ? settling : 1);
      if (plan && grey > 0) {
        const tint = tints.page.map((v, k) => v + grey * (palette.uInk[k] - v)) as unknown as RGB;
        all.push({ solid: plan.solid, tint, y: rest, height, flat: true });
      }
      if (shown?.reach[step]) {
        const line = { ...shown.line, count: shown.reach[step] };
        all.push({ solid: line, tint: palette.uAccent, y: rest, height, flat: true });
      }
      return all;
    },
  };
}
