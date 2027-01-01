/**
 * The straight skeleton (Aichholzer, Aurenhammer, Alberts and Gärtner, 1995). All edges of a shape
 * move inwards at one speed, and stay straight. The corners between them draw lines: along each,
 * two edges are equally far away. Those are the lines along which paper has to be folded if two
 * edges are to come to lie on one line.
 *
 * Here time goes from one event to the next. At each, whatever happens at that moment happens at
 * once: the moving edges are cut wherever they touch, pieces that meet face to face go, and the
 * rest is joined again. So a word on a grid, where many things happen at the same time, is no harder
 * than any other shape.
 */
import type { Point } from "../ground/planar";
import type { Side } from "./shape";

/** A line that a corner drew: on it, both sides are equally far away. */
export interface Ridge {
  from: Point;
  to: Point;
  sides: [number, number];
  /** How far from those sides it begins. */
  since: number;
  /** It goes on without end: `to` is only as far as was asked for. */
  open: boolean;
}

/** A corner on its way. */
interface Corner {
  /** The side it ends, and the side it begins. */
  sides: [number, number];
  born: Point;
  since: number;
}
/** What is left of a side, from corner to corner. */
interface Rest {
  side: number;
  from: Corner;
  to: Corner;
}

/** Moments and places nearer than this are the same. */
const SAME = 1e-7;
const MOST_EVENTS = 4000;

const near = (a: Point, b: Point) => Math.abs(a[0] - b[0]) < SAME && Math.abs(a[1] - b[1]) < SAME;

/** The skeleton to the left of all sides, up to so far away from them. */
export function skeleton(sides: readonly Side[], reach: number): Ridge[] {
  const ridges: Ridge[] = [];
  let time = 0;

  const placeOf = ({ sides: [a, b], born, since }: Corner, when: number): Point => {
    const [p, q] = [sides[a], sides[b]];
    const [[px, py], [qx, qy]] = [p.across, q.across];
    const det = px * qy - py * qx;
    // Two sides in one line move as one.
    if (Math.abs(det) < 1e-9) return [born[0] + px * (when - since), born[1] + py * (when - since)];
    const [u, v] = [p.off + when, q.off + when];
    return [(u * qy - v * py) / det, (px * v - qx * u) / det];
  };
  const lengthOf = ({ side, from, to }: Rest, when: number) => {
    const [a, b] = [placeOf(from, when), placeOf(to, when)];
    const { along } = sides[side];
    return (b[0] - a[0]) * along[0] + (b[1] - a[1]) * along[1];
  };
  const draw = (corner: Corner, to: Point, open = false) => {
    if (near(corner.born, to)) return;
    ridges.push({ from: corner.born, to, sides: corner.sides, since: corner.since, open });
  };

  const corners = sides.map(
    ({ next, to }, i): Corner => ({ sides: [i, next], born: to, since: 0 }),
  );
  let rests: Rest[] = [];
  sides.forEach(({ next }, i) => rests.push({ side: next, from: corners[i], to: corners[next] }));

  /** When something happens next: a side is used up, or a corner runs into one. */
  const nextEvent = () => {
    let next = reach;
    const at = (when: number) => {
      if (when > time + 1e-9 && when < next) next = when;
    };
    for (const rest of rests) {
      const [now, then] = [lengthOf(rest, time), lengthOf(rest, time + 1)];
      if (then < now - 1e-12) at(time + now / (now - then));
    }
    for (const { from: corner } of rests) {
      const [a, b] = [placeOf(corner, time), placeOf(corner, time + 1)];
      for (const rest of rests) {
        if (rest.from === corner || rest.to === corner) continue;
        const { across, along, off } = sides[rest.side];
        const height = across[0] * a[0] + across[1] * a[1] - off - time;
        const rate = across[0] * (b[0] - a[0]) + across[1] * (b[1] - a[1]) - 1;
        if (rate > -1e-12 || height < -1e-9) continue;
        const when = time - height / rate;
        if (when <= time + 1e-9 || when >= next) continue;
        const hit = placeOf(corner, when);
        const start = placeOf(rest.from, when);
        const part = (hit[0] - start[0]) * along[0] + (hit[1] - start[1]) * along[1];
        if (part > -SAME && part < lengthOf(rest, when) + SAME) at(when);
      }
    }
    return next;
  };

  for (let events = 0; rests.length; events++) {
    if (events > MOST_EVENTS) throw new Error("the skeleton does not end");
    const next = nextEvent();
    const moving = new Set(rests.map(({ from }) => from));
    if (next >= reach) {
      for (const corner of moving) draw(corner, placeOf(corner, reach), true);
      break;
    }
    time = next;

    // Where everything is now. Corners at the same place get the same number.
    const spots: Point[] = [];
    const spotOf = new Map<Corner, number>();
    for (const corner of moving) {
      const place = placeOf(corner, time);
      const known = spots.findIndex((spot) => near(spot, place));
      spotOf.set(corner, known < 0 ? spots.push(place) - 1 : known);
    }

    // Cut what is left of every side at all spots on it.
    const cuts: { side: number; from: number; to: number }[] = [];
    for (const { side, from, to } of rests) {
      const [a, b] = [spotOf.get(from)!, spotOf.get(to)!];
      if (a === b) continue;
      const { along, across } = sides[side];
      const [start, end] = [spots[a], spots[b]];
      const length = (end[0] - start[0]) * along[0] + (end[1] - start[1]) * along[1];
      const on = spots
        .map(([x, y], spot) => ({
          spot,
          part: (x - start[0]) * along[0] + (y - start[1]) * along[1],
          beside: (x - start[0]) * across[0] + (y - start[1]) * across[1],
        }))
        .filter(
          ({ part, beside }) => Math.abs(beside) < SAME && part > -SAME && part < length + SAME,
        )
        .sort((p, q) => p.part - q.part);
      for (let i = 1; i < on.length; i++) cuts.push({ side, from: on[i - 1].spot, to: on[i].spot });
    }

    // Two that lie on each other have used up the paper between them, all along.
    const gone = new Set<(typeof cuts)[number]>();
    for (const cut of cuts) {
      if (gone.has(cut)) continue;
      const other = cuts.find(
        (one) => one !== cut && !gone.has(one) && one.from === cut.to && one.to === cut.from,
      );
      if (!other) continue;
      gone.add(cut).add(other);
      ridges.push({
        ...{ from: spots[cut.from], to: spots[cut.to], since: time, open: false },
        sides: [cut.side, other.side],
      });
    }
    const left = cuts.filter((cut) => !gone.has(cut));

    // Join the rest again. Whoever comes to a spot goes on along the first way clockwise from the
    // one he came, so that the paper on his left is not cut in two.
    const crowd = new Map<number, number>();
    for (const spot of spotOf.values()) crowd.set(spot, (crowd.get(spot) ?? 0) + 1);
    const free = new Set(left);
    const [begins, ends] = [new Map<object, Corner>(), new Map<object, Corner>()];
    const kept = new Set<Corner>();
    for (const cut of left) {
      const back = sides[cut.side].along;
      let [best, least] = [cut, Infinity];
      for (const other of free) {
        if (other.from !== cut.to) continue;
        const { along } = sides[other.side];
        const turn = Math.atan2(-back[1], -back[0]) - Math.atan2(along[1], along[0]);
        const angle = turn - 2 * Math.PI * Math.ceil(turn / (2 * Math.PI) - 1 - 1e-9);
        if (angle < least) [best, least] = [other, angle];
      }
      if (least === Infinity) throw new Error("the skeleton has come apart");
      free.delete(best);
      const same = [...moving].find(
        (corner) =>
          spotOf.get(corner) === cut.to &&
          corner.sides[0] === cut.side &&
          corner.sides[1] === best.side,
      );
      const goesOn = same && crowd.get(cut.to) === 1;
      const corner: Corner = goesOn
        ? same
        : { sides: [cut.side, best.side], born: spots[cut.to], since: time };
      if (goesOn) kept.add(same);
      ends.set(cut, corner);
      begins.set(best, corner);
    }
    for (const corner of moving) if (!kept.has(corner)) draw(corner, spots[spotOf.get(corner)!]);

    // A side that was only touched is one again.
    rests = left.map((cut) => ({ side: cut.side, from: begins.get(cut)!, to: ends.get(cut)! }));
    for (let i = 0; i < rests.length; i++) {
      const { to, side } = rests[i];
      if (to.sides[0] !== side || to.sides[1] !== side) continue;
      const on = rests.findIndex(({ from }) => from === to);
      if (on === i) continue;
      rests[i].to = rests[on].to;
      rests.splice(on, 1);
      i = -1;
    }
  }
  return ridges;
}
