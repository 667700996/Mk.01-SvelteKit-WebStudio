/** What is in the picture follows what should be in it, but never while somebody has a point in hand. */

/** Nearer than this, in millimetres, it has arrived. */
const ARRIVED = 0.1;

export function createFollow(start: readonly number[]) {
  let room = start;
  let wanted = start;
  let held = false;
  return {
    /** Left, low, right and high of what is in the picture now. */
    get room() {
      return room;
    },
    get wanted() {
      return wanted;
    },
    aim: (next: readonly number[]) => void (wanted = next),
    /** Keeps the picture where it is: what somebody has in hand must not go off by itself. */
    hold: (on: boolean) => void (held = on),
    /** Goes this part of the way. Returns whether it has moved. */
    step(part: number) {
      if (held || room.every((v, i) => v === wanted[i])) return false;
      room = room.map((v, i) =>
        Math.abs(wanted[i] - v) < ARRIVED ? wanted[i] : v + part * (wanted[i] - v),
      );
      return true;
    },
  };
}
