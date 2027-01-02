/** What a machine does when somebody turns its crank, by its cams and the lengths of its parts. */
import type { Point } from "../ground/planar";
import { extentOf, far, type Line } from "./lines";
import { penFor, pivotOf, SIDES, type Machine, type Side } from "./linkage";
import { RISE, slideOf, TEETH, TURN, type Cam, type Way, type Works } from "./machine";

/** Paper above this height meets the pen. */
const MEETS = RISE / 2;
/** News after so many steps of a turn. */
const OFTEN = 200;

/** How far an arm is pushed out by its cam when the crank has turned so far. A spring pulls the
 * roller in as far as the outline lets it: each point of that keeps it a radius away. */
export function pushed(machine: Machine, hand: Side, cam: Cam, crank: number): number {
  const at = pivotOf(machine, hand);
  let most = -Infinity;
  // Only what is near the roller can touch it.
  const middle = ((hand > 0 ? 0 : Math.PI) - crank) / TURN;
  const reach = Math.ceil(
    (((machine.roller + 0.2 * machine.short) / machine.side + 0.1) / TURN) * TEETH,
  );
  for (let k = -reach; k <= reach; k++) {
    const tooth = Math.round(middle * TEETH) + k;
    const place = ((tooth % TEETH) + TEETH) % TEETH;
    const angle = (tooth / TEETH) * TURN + crank;
    const point: Point = [cam[place] * Math.cos(angle), cam[place] * Math.sin(angle)];
    // The roller touches this point where its circle round the pivot meets one round the point.
    const [dx, dy] = [point[0] - at[0], point[1] - at[1]];
    const d = Math.hypot(dx, dy);
    if (d > machine.short + machine.roller || d < machine.short - machine.roller) continue;
    const cos = (machine.short ** 2 + d * d - machine.roller ** 2) / (2 * machine.short * d);
    const turn = Math.atan2(hand * dx, -dy) + Math.acos(Math.min(1, Math.max(-1, cos)));
    if (turn > most) most = turn;
  }
  return most;
}

function lifted(machine: Machine, cam: Cam, crank: number): number {
  const middle = ((Math.PI / 2 - crank) / TURN) * TEETH;
  const reach = Math.ceil((machine.roller / slideOf(machine) / 5) * TEETH);
  let most = -Infinity;
  for (let k = -reach; k <= reach; k++) {
    const tooth = Math.round(middle) + k;
    const angle = (tooth / TEETH) * TURN + crank;
    const far = cam[((tooth % TEETH) + TEETH) % TEETH];
    const beside = far * Math.cos(angle);
    if (Math.abs(beside) > machine.roller) continue;
    most = Math.max(most, far * Math.sin(angle) + Math.sqrt(machine.roller ** 2 - beside ** 2));
  }
  return most - slideOf(machine);
}

/** One turn of the crank, as the parts go: the arms, the height of the paper, and the pen. */
export interface Turn {
  arms: [Float64Array, Float64Array];
  paper: Float64Array;
  pen: Line;
  down: Uint8Array;
}
/** Turns the crank. Nothing is used but the outlines of the cams and the lengths of the parts. */
export function* run(
  machine: Machine,
  cams: Works["cams"],
  steps: number,
): Generator<number, Turn> {
  const turn: Turn = {
    arms: [new Float64Array(steps), new Float64Array(steps)],
    paper: new Float64Array(steps),
    pen: [],
    down: new Uint8Array(steps),
  };
  for (let i = 0; i < steps; i++) {
    const crank = (TURN * i) / steps;
    SIDES.forEach((hand, k) => (turn.arms[k][i] = pushed(machine, hand, cams[k], crank)));
    turn.paper[i] = lifted(machine, cams[2], crank);
    turn.down[i] = turn.paper[i] > MEETS ? 1 : 0;
    turn.pen.push(penFor(machine, turn.arms[0][i], turn.arms[1][i]));
    if (i % OFTEN === 0) yield i / steps;
  }
  return turn;
}

/** The lines that the pen has written, one for each time that the paper was up. */
export function writtenBy({ pen, down }: Turn): Line[] {
  const lines: Line[] = [];
  pen.forEach((point, i) => {
    if (!down[i]) return;
    if (!i || !down[i - 1]) lines.push([]);
    lines[lines.length - 1].push(point);
  });
  return lines;
}

/** How true the machine is to its plan, in millimetres: the largest distance from any point that it
 * wrote to the way it was to go, and back. Whether the plan is the word: see judge.ts. */
export function misses(way: Way, { pen, down }: Turn): number {
  const wanted = way.points.map((point, i) => (way.down[i] ? point : null));
  const written = pen.map((point, i) => (down[i] ? point : null));
  const farthest = (from: Gaps, to: Gaps) => {
    const pieces = piecesOf(to);
    return from.reduce((most, point) => (point ? Math.max(most, toLine(point, pieces)) : most), 0);
  };
  return Math.max(farthest(written, wanted), farthest(wanted, written));
}

/** A line with gaps in it. */
type Gaps = (Point | null)[];
/** So many steps of a line, and a circle that holds them: what is beyond it need not be looked at. */
interface Piece {
  steps: [Point, Point][];
  middle: Point;
  round: number;
}
/** Steps in one piece. */
const PIECE = 48;

function piecesOf(line: Gaps): Piece[] {
  const pieces: Piece[] = [];
  for (let from = 1; from < line.length; from += PIECE) {
    const steps: Piece["steps"] = [];
    for (let i = from; i < Math.min(line.length, from + PIECE); i++) {
      const [a, b] = [line[i - 1], line[i]];
      if (a && b) steps.push([a, b]);
    }
    if (!steps.length) continue;
    const { middle } = extentOf(steps.flat());
    pieces.push({ steps, middle, round: Math.max(...steps.flat().map((at) => far(at, middle))) });
  }
  return pieces;
}

/** The distance from a point to the nearest step of a line. */
function toLine(point: Point, pieces: Piece[]) {
  const [x, y] = point;
  let least = Infinity;
  for (const { steps, middle, round } of pieces) {
    if (far(point, middle) - round >= least) continue;
    for (const [[ax, ay], [bx, by]] of steps) {
      const [dx, dy] = [bx - ax, by - ay];
      const size = dx * dx + dy * dy;
      const part = size ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / size)) : 0;
      least = Math.min(least, Math.hypot(x - ax - part * dx, y - ay - part * dy));
    }
  }
  return least;
}

/** The same cams from a poor saw: every edge waves in and out by up to so many millimetres. */
export function sawn(cams: Works["cams"], off: number, random: () => number): Works["cams"] {
  return cams.map((cam) => {
    // A few waves of different lengths, from once round to one every five degrees.
    const waves = Array.from({ length: 12 }, () => ({
      often: 1 + Math.floor(71 * random()),
      at: TURN * random(),
      much: random(),
    }));
    const wave = Float64Array.from(cam, (_, tooth) =>
      waves.reduce((sum, { often, at, much }) => {
        return sum + much * Math.sin((often * TURN * tooth) / TEETH + at);
      }, 0),
    );
    const most = wave.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
    return cam.map((far, tooth) => far + (off * wave[tooth]) / most);
  }) as Works["cams"];
}
