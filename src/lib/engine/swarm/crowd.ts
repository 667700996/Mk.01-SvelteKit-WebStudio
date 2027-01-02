/** Where everybody is: a crowd of grains that stands, goes, or is pushed about. */

/** x and y of every grain, one after the other. */
export type Spots = Float64Array<ArrayBuffer>;

/** How long everybody is under way, in seconds. All of them leave and arrive together. */
export const TRIP = 2.6;
/** A hand takes along what is within this, and what is nearer to its middle farther. */
const HAND = 70;
/** So many small steps a push takes while it goes as far as a hand is wide. */
const STEPS = 6;

/** Slow at both ends: neither the pace nor its change jumps. */
const eased = (part: number) => part * part * part * (part * (6 * part - 15) + 10);

export function createCrowd(stage: { width: number; height: number }) {
  let from: Spots = new Float64Array();
  let to = from;
  /** How much of the stage each has for itself, at both ends. */
  let rooms: [number, number] = [1, 1];
  /** Seconds since they left. */
  let gone = Infinity;
  const along = () => eased(Math.min(1, gone / TRIP));

  return {
    /** Where the trip began, which is also where they stand if nobody goes. */
    get from() {
      return from;
    },
    get along() {
      return along();
    },
    get gone() {
      return gone;
    },
    get room() {
      return rooms[0] + along() * (rooms[1] - rooms[0]);
    },
    /** Both ends of every way, one grain after the other. */
    ends: () => {
      const all = new Float32Array(2 * from.length);
      for (let n = 0; n < from.length / 2; n++)
        all.set([from[2 * n], from[2 * n + 1], to[2 * n], to[2 * n + 1]], 4 * n);
      return all;
    },
    /** Others, who stand there. */
    replace(at: Spots, room: number) {
      [from, to, gone, rooms] = [at, at, Infinity, [room, room]];
    },
    halt() {
      const [part, room] = [along(), this.room];
      from = from.map((v, n) => v + part * (to[n] - v));
      [to, gone, rooms] = [from, Infinity, [room, room]];
    },
    /** Sends each to a place of its own, or puts it there at once. */
    send(places: Spots, pairs: Int32Array, room: number, atOnce: boolean) {
      to = from.map((_, n) => places[2 * pairs[n >> 1] + (n & 1)]);
      rooms = [rooms[0], room];
      gone = atOnce ? Infinity : 0;
    },
    step(seconds: number) {
      gone += seconds;
    },
    arrive() {
      gone = Infinity;
    },
    /** A hand goes from a to b, and everybody near its way goes along with it, as sand does. */
    push([ax, ay]: readonly [number, number], [bx, by]: readonly [number, number]) {
      const steps = Math.ceil((STEPS * Math.hypot(bx - ax, by - ay)) / HAND);
      const [dx, dy] = [(bx - ax) / steps, (by - ay) / steps];
      for (let step = 0; step < steps; step++) {
        const [x, y] = [ax + step * dx, ay + step * dy];
        for (let n = 0; n < from.length; n += 2) {
          const far = ((from[n] - x) ** 2 + (from[n + 1] - y) ** 2) / HAND ** 2;
          if (far >= 1) continue;
          from[n] = Math.min(stage.width, Math.max(0, from[n] + (1 - far) * dx));
          from[n + 1] = Math.min(stage.height, Math.max(0, from[n + 1] + (1 - far) * dy));
        }
      }
    },
  };
}
