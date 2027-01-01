/**
 * The plain way to solve the same equations: begin with any real numbers, and let Newton's method go
 * where it goes. Each start ends at one machine or at none. It is quick and short, and it finds many of
 * them. But it comes to some again and again and to others hardly ever, and it cannot say how many are
 * missing. The page has it run against its own way, and points-proof.mjs measures the two.
 */
import type { Random } from "../random";
import { astray } from "./cognates";
import { machineIn } from "./find";
import { WIDE } from "./numbers";
import { tracker } from "./points";

/** Steps until a start has to have come to something. */
const STEPS = 25;
/** As many starts for one piece of news. */
const BATCH = 250;

/** All machines that so many starts come to, each as often as it is come to. */
export function* plainWay(
  given: Float64Array,
  starts: number,
  random: Random,
): Generator<{ tries: number; machines: Float64Array[] }> {
  let machines: Float64Array[] = [];
  for (let tries = 1; tries <= starts; tries++) {
    const z = new Float64Array(WIDE);
    for (let i = 0; i < WIDE; i += 4) {
      const [x, y] = [4 * random() - 2, 4 * random() - 2];
      z.set([x, y, x, -y], i);
    }
    let step = 1;
    for (let round = 0; round < STEPS && step > 1e-10 && step < 1e6; round++)
      step = tracker.polish(z, given);
    const machine = step <= 1e-10 && !astray(z) && machineIn(z);
    if (machine) machines.push(machine);
    if (tries % BATCH && tries < starts) continue;
    yield { tries, machines };
    machines = [];
  }
}
