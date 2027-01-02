/** Marbles: a gas that comes together as the picture, by the laws of motion alone. */
import { BOX, copyOf, createMover, RADIUS, turnRound, type Gas } from "../../gas/gas";
import { placesIn } from "../../gas/places";
import { REACH, warmed } from "../../gas/work";
import { hashString } from "../../random";
import { blank, HIGH, stroke, WIDE, type Picture } from "../picture";
import { count, Nothing, type Hand, type Steps } from "./hand";

/** Points of the picture to the radius of a marble. */
const MARBLE = (WIDE * RADIUS) / BOX.width;
/** Steps between two turns of the others. */
const STRIDE = 200;

function* go(gas: Gas, steps: number): Steps<void> {
  const move = createMover(gas.now.length / 2);
  for (let done = 0; done < steps; done += STRIDE) {
    move(gas, STRIDE);
    yield;
  }
}
const drawn = ({ now }: Gas, to: Picture) => {
  for (let i = 0; i < now.length; i += 2)
    stroke(
      to,
      [
        [
          (now[i] / RADIUS) * MARBLE,
          to.height / 2 - ((now[i + 1] - BOX.height / 2) / RADIUS) * MARBLE,
        ],
      ],
      2 * MARBLE,
    );
  return to;
};

/** Marbles that stand in the picture, and move there as in a gas. */
function warm(seen: Uint8Array): Gas {
  const high = BOX.height / RADIUS;
  const places = placesIn((x, y) => {
    const [u, v] = [Math.floor(x * MARBLE), Math.floor(HIGH / 2 - (y - high / 2) * MARBLE)];
    return v >= 0 && v < HIGH && seen[v * WIDE + u] === 1;
  });
  if (!places.length) throw new Nothing("no marbles");
  return warmed(places, hashString(String(places.length)));
}

export const marbles: Hand<Gas> = {
  *find(seen) {
    // Run backwards, they get to where they come from.
    const gas = warm(seen);
    turnRound(gas);
    yield* go(gas, REACH);
    turnRound(gas);
    return gas;
  },
  *happen(gas) {
    const now = copyOf(gas);
    yield* go(now, REACH);
    return drawn(now, blank());
  },
  show: (gas) => ({
    picture: drawn(gas, blank(WIDE, Math.round((BOX.height / RADIUS) * MARBLE))),
    said: `A gas of ${count(gas.now.length / 2, "marble")}, 4,000 steps before`,
  }),
  /** Marbles that begin in the picture, and not where they would have to. */
  take: warm,
};
