/**
 * The plain way back: every past there could be, column by column, all of them at once.
 *
 * Two columns of a past are all that the next ones can see of it. So it is enough to know which
 * pairs of columns some past of everything so far can end in, one bit for each pair, and to go on
 * from there cell by cell. At the right edge the answer is certain: a past, or that there is none
 * within the room. A search by trial may miss the one, and can never say the other.
 *
 * What it costs is the height of a column and nothing else: twice the rows, twice in the exponent.
 * So the shorter side of a pattern is taken for the columns.
 */
import type { Random } from "../random";
import { EITHER, lives, type Field } from "./rule";
/** Rows a word of 32 bits needs at least, and the most that still fit: 2²⁴ endings, 2 MB. */
const FEWEST = 5;
export const MOST = 11;

/** The part of a field in which a past may live: so many cells from its left, and from its top. */
export interface Room {
  side: number;
  end: number;
}

/** How high the columns are, for a past of this field within this room. */
export const rowsIn = ({ width, height }: Field, { side, end }: Room) =>
  Math.max(FEWEST, Math.min(width - 2 * side, height - 2 * end));

/** Each of sixteen bits, twice: an ending goes on with a dead cell and with a live one. */
const TWICE = /* @__PURE__ */ Uint32Array.from({ length: 65536 }, (_, half) => {
  let wide = 0;
  for (let i = 0; i < 16; i++) if ((half >> i) & 1) wide |= 3 << (2 * i);
  return wide;
});

/**
 * Which endings are right, once the cell in this row is placed. An ending is a number: its lowest
 * bit is the new cell, and each higher one the cell placed before. The cell of the goal that is
 * settled now lies one column back and one row up, and next to an edge a second one with it.
 * The answer is a table: six bits of the older columns choose a word, the newest three a bit in it.
 */
export function gate(rows: number, row: number, wanted: (row: number) => number) {
  const asks = [row - 1, ...(row === rows - 1 ? [row, row + 1] : [])];
  return Uint32Array.from({ length: 64 }, (_, older) => {
    let word = 0;
    for (let newest = 0; newest < 32; newest++) {
      const columns = [newest & 7, older & 7, older >> 3];
      const right = asks.every((ask) => {
        const want = wanted(ask);
        if (want === EITHER) return true;
        let [sum, self] = [0, 0];
        columns.forEach((column, k) => {
          for (let up = 0; up < 3; up++) {
            // Beyond the edges nothing lives, whatever bit lies there.
            const at = row - up;
            if (at < 0 || Math.abs(at - ask) > 1 || !((column >> up) & 1)) continue;
            if (k === 1 && at === ask) self = 1;
            else sum += 1;
          }
        });
        return lives(self, sum) === (want === 1);
      });
      if (right) word |= 1 << newest;
    }
    return word;
  });
}

/** Cells that may be alive, and only dead, as the newest of an ending. */
export const ANY = 0xffffffff;
const DEAD = 0x55555555;

/** All endings one cell on, each with a dead cell and with a live one, and of those the right ones. */
export function advance(
  from: Uint32Array,
  to: Uint32Array,
  rows: number,
  right: Uint32Array,
  open: number,
) {
  const half = from.length / 2;
  // The older columns stay the same over a run of words.
  const run = 2 ** (rows - 5);
  for (let start = 0; start < to.length; start += run) {
    const older = ((start >> (rows - 5)) & 7) | (((start >> (2 * rows - 5)) & 3) << 3);
    const dead = right[older] & open;
    const alive = right[older | 32] & open;
    for (let at = start; at < start + run; at++) {
      const shift = (at & 1) << 4;
      to[at] =
        (TWICE[(from[at >> 1] >>> shift) & 65535] & dead) |
        (TWICE[(from[half + (at >> 1)] >>> shift) & 65535] & alive);
    }
  }
}

/** A goal as the columns take it: lying down or standing up, the rule is the same. */
function lay(goal: Field, room: Room) {
  const [wide, high] = [goal.width - 2 * room.side, goal.height - 2 * room.end];
  const upright = high <= wide;
  const [across, tall] = upright ? [wide, high] : [high, wide];
  const rows = rowsIn(goal, room);
  if (rows > MOST) throw new Error("too high for this");
  const cellAt = (x: number, y: number) =>
    upright
      ? (room.end + y) * goal.width + room.side + x
      : (room.end + x) * goal.width + room.side + y;
  // One cell around the room can still come alive, by what is in it.
  const outside = (x: number, y: number) => x < 0 || y < 0 || x >= goal.width || y >= goal.height;
  const goalAt = (x: number, y: number) => {
    const [u, v] = [room.side + (upright ? x : y), room.end + (upright ? y : x)];
    return outside(u, v) || x > across || y > tall ? 0 : goal.cells[v * goal.width + u];
  };
  // Further out nothing can, and no column would notice that it should.
  let beyond = false;
  goal.cells.forEach((on, i) => {
    const [x, y] = [(i % goal.width) - room.side, Math.floor(i / goal.width) - room.end];
    if (on === 1 && (x < -1 || y < -1 || x > wide || y > high)) beyond = true;
  });
  return { across, tall, rows, cellAt, goalAt, beyond };
}

/** Draws one past after another, or null: then there is none within the room. */
export function* columns(
  goal: Field,
  room: Room,
): Generator<void, ((random: Random) => Field) | null> {
  const { across, tall, rows, cellAt, goalAt, beyond } = lay(goal, room);
  if (beyond) return null;
  const words = 2 ** (2 * rows + 2 - 5);
  let [from, to] = [new Uint32Array(words), new Uint32Array(words)];
  from[0] = 1;
  /** Column by column: the pairs, of it and the one before it, in which a past can end. */
  const ends: Uint32Array[] = [];
  // Two dead columns more, to see that nothing is born at the edge.
  for (let x = 0; x < across + 2; x++) {
    for (let row = 0; row < rows; row++) {
      const right = gate(rows, row, (y) => goalAt(x - 1, y));
      advance(from, to, rows, right, x < across && row < tall ? ANY : DEAD);
      [from, to] = [to, from];
    }
    yield;
    // What lay before these two columns no longer matters.
    const pairs = words / 4;
    for (let i = 0; i < pairs; i++)
      from[i] |= from[pairs + i] | from[2 * pairs + i] | from[3 * pairs + i];
    from.fill(0, pairs);
    ends.push(from.slice(0, pairs));
  }
  if (!(from[0] & 1)) return null;

  // Back from the far edge: any column that fits in front of the two after it will do.
  return (random) => {
    const cells = new Uint8Array(goal.cells.length);
    let [near, last] = [0, 0];
    for (let x = across - 1; x >= 0; x--) {
      let [chosen, least] = [0, Infinity];
      for (let column = 0; column < 2 ** rows; column++) {
        const pair = column * 2 ** rows + near;
        if (!((ends[x + 1][pair >>> 5] >>> (pair & 31)) & 1)) continue;
        if (!becomes([column, near, last], rows, (y) => goalAt(x + 1, y))) continue;
        const draw = random();
        if (draw < least) [chosen, least] = [column, draw];
      }
      for (let y = 0; y < tall; y++) if ((chosen >> (rows - 1 - y)) & 1) cells[cellAt(x, y)] = 1;
      [near, last] = [chosen, near];
    }
    return { ...goal, cells };
  };
}

/** How many pasts the goal has within the room: the same walk, with a number for every ending. */
export function countPasts(goal: Field, room: Room) {
  const { across, tall, rows, goalAt, beyond } = lay(goal, room);
  if (beyond) return 0;
  const size = 2 ** (2 * rows + 2);
  let [from, to] = [new Float64Array(size), new Float64Array(size)];
  from[0] = 1;
  for (let x = 0; x < across + 2; x++)
    for (let row = 0; row < rows; row++) {
      const right = gate(rows, row, (y) => goalAt(x - 1, y));
      const open = x < across && row < tall ? ANY : DEAD;
      for (let end = 0; end < size; end++) {
        const older = ((end >> rows) & 7) | (((end >> (2 * rows)) & 3) << 3);
        const fits = (table: number) => (right[table] & open & (1 << (end & 31))) !== 0;
        to[end] =
          (fits(older) ? from[end >> 1] : 0) + (fits(older | 32) ? from[size / 2 + (end >> 1)] : 0);
      }
      [from, to] = [to, from];
    }
  // The last two columns are dead, so all ways end alike, but for what fell out of sight last.
  return from[0] + from[size / 4] + from[size / 2] + from[(3 * size) / 4];
}

/** Whether three columns give the middle one these cells next, and none beyond its ends. */
function becomes(three: number[], rows: number, wanted: (row: number) => number) {
  for (let y = -1; y <= rows; y++) {
    const want = wanted(y);
    if (want === EITHER) continue;
    const on = (k: number, at: number) =>
      at < 0 || at >= rows ? 0 : (three[k] >> (rows - 1 - at)) & 1;
    let sum = 0;
    for (let k = 0; k < 3; k++) for (let at = y - 1; at <= y + 1; at++) sum += on(k, at);
    const self = on(1, y);
    if (lives(self, sum - self) !== (want === 1)) return false;
  }
  return true;
}
