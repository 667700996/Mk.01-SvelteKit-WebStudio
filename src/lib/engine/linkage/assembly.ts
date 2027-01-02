/** The parts of the machines on show: cut once for each family, and then only turned and moved. */
import type { RGB } from "../color";
import { type Block, frame, type Piece, prism, type Solid, tintsOf } from "../gl/workshop";
import type { Point } from "../ground/planar";
import { disc, skin } from "../ground/shapes";
import type { Palette } from "../stage";
import { HALF, PEN, PIN } from "./build";
import { lengthsOf, poseOf } from "./machine";
import { armOf, cornersOf, floorAt, middleOf, THICK, windowOf } from "./parts";
import { type Play, shownOf, STOREY } from "./play";

type Build = (into: number[]) => void;

/** Millimetres: the edge that is taken off a bar, and off a pin. */
const BEVEL = 0.6;
const ROUNDED = 0.5;
/** How far the head of a pin stands out of the part that it holds. */
const HEAD = 0.8;
const HUB = { radius: 1.5 * HALF, high: 1.6 };
/** The pen tapers from here down to its point, which ends just over the paper. */
const TIP = { radius: 0.7, from: 0.2, to: 2.2 };

/** One machine, as the `k`th of the three. */
function partsOf({ three, forms }: Play, k: number): Record<string, Build> {
  const { machine } = three[k];
  const { left, right } = lengthsOf(machine);
  const [first, plate, second] = forms[k].floors.map(floorAt);
  const round =
    (radius: number, low: number, high: number): Build =>
    (into) =>
      prism(into, [0, 0], disc([0, 0], radius), low, high, Math.min(ROUNDED, (high - low) / 3));
  // Where all three are on show, this one stands on the others, and its posts have to get down to the
  // table. Where it is alone, that part of them is under the paper.
  const foot = -STOREY * k;
  const arm =
    (long: number, low: number): Build =>
    (into) =>
      prism(into, [long / 2, 0], armOf(long), low, low + THICK, BEVEL);
  const pin = (a: number, b: number) =>
    round(PIN, Math.min(a, b) - HEAD, Math.max(a, b) + THICK + HEAD);
  const post = (high: number) => round(PIN, foot, high + THICK + HEAD);
  const stem = (low: number) => round(PEN, low, plate + THICK + HEAD);
  const corners = cornersOf(machine);
  const window = windowOf(corners);
  return {
    first: arm(left, first),
    second: arm(right, second),
    plate(into) {
      const from = [middleOf(corners), skin(corners, HALF)] as const;
      if (window.length) frame(into, ...from, window, plate, plate + THICK, BEVEL);
      else prism(into, ...from, plate, plate + THICK, BEVEL);
    },
    firstPost: post(first),
    secondPost: post(second),
    firstPin: pin(first, plate),
    secondPin: pin(second, plate),
    hub: round(HUB.radius, 0, HUB.high),
    stem: stem(foot + TIP.to),
    pen(into) {
      stem(TIP.to)(into);
      round(TIP.radius, TIP.from, TIP.to)(into);
    },
  };
}

const wayTo = (from: Point, to: Point) => Math.atan2(to[1] - from[1], to[0] - from[0]);

export function createAssembly(block: Block) {
  let solids: Record<string, Solid> = {};
  /** The machines that the parts were cut for. */
  let cut: Play["three"] | null = null;

  /** The parts of one machine where they are at a step of the run, on top of how many others. */
  const piecesOf = (play: Play, k: number, palette: Palette, step: number, storey: number) => {
    const { three, turns, forms, main } = play;
    const tints = tintsOf(palette);
    const { machine } = three[k];
    const {
      pivots: [a, b],
    } = machine;
    const {
      joints: [c, d],
      pen,
    } = poseOf(three[k], turns, step);
    const { left, right } = lengthsOf(machine);
    const { kind } = forms[k];
    const steel = k === main ? tints.steel : tints.bed;
    // Whatever a motor can turn has the colour of the page.
    const armTint = (long: number, other: number) =>
      k === main && kind !== "rockers" && (kind === "two cranks" || long < other)
        ? palette.uAccent
        : steel;
    const above = STOREY * storey;
    const bar = (name: string, tint: RGB, [x, y]: Point, turned: number): Piece => ({
      ...{ solid: solids[name + k], tint, x, y, turned, height: above, grain: "along" },
    });
    const pin = (name: string, tint: RGB, [x, y]: Point, height = above): Piece => ({
      ...{ solid: solids[name + k], tint, x, y, height, grain: "round" },
    });
    return [
      bar("first", armTint(left, right), a, wayTo(a, c)),
      bar("second", armTint(right, left), b, wayTo(b, d)),
      bar("plate", steel, c, wayTo(c, d) - wayTo(...machine.joints)),
      pin("firstPost", tints.metal, a),
      pin("secondPost", tints.metal, b),
      pin("hub", tints.metal, a, 0),
      pin("hub", tints.metal, b, 0),
      pin("firstPin", tints.metal, c),
      pin("secondPin", tints.metal, d),
      pin(above ? "stem" : "pen", palette.uAccent, pen),
    ];
  };

  return {
    cut(play: Play) {
      if (play.three === cut) return;
      const all = play.three.flatMap((_, k) =>
        Object.entries(partsOf(play, k)).map(([name, build]) => [name + k, build]),
      );
      solids = block.cut(Object.fromEntries(all) as Record<string, Build>);
      cut = play.three;
    },
    pieces: (play: Play, palette: Palette, step: number): Piece[] =>
      shownOf(play).flatMap((k, storey) => piecesOf(play, k, palette, step, storey)),
  };
}
