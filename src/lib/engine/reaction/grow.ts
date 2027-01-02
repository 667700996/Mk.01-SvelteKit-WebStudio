/**
 * The reaction on a part of the dish, and the way back: what at the beginning is to blame for what
 * is wrong in the end, and how much. At the rim there is always food and never catalyst.
 */
import { CORNER, PACE, type Recipe, SIDE, SLOW } from "./recipe";

/** What lies where: food and catalyst, row by row. */
export interface Dish {
  food: Float32Array;
  catalyst: Float32Array;
}
export interface Box {
  width: number;
  height: number;
}

export const emptyDish = ({ width, height }: Box): Dish => ({
  food: new Float32Array(width * height).fill(1),
  catalyst: new Float32Array(width * height),
});

/** One step of time. Food is eaten by what is left of it after the step, so there is never more
 * eaten than there was. `next` needs a rim of its own as it is to be. */
export function step({ width, height }: Box, { feed, kill }: Recipe, now: Dish, next: Dish) {
  const { food: u, catalyst: v } = now;
  const { food, catalyst } = next;
  const [gain, loss] = [PACE * feed, PACE * (feed + kill)];
  for (let y = 1; y < height - 1; y++)
    for (let i = y * width + 1, end = (y + 1) * width - 1; i < end; i++) {
      const [up, down] = [i - width, i + width];
      const much = v[i];
      const foodNear =
        SIDE * (u[i - 1] + u[i + 1] + u[up] + u[down]) +
        CORNER * (u[up - 1] + u[up + 1] + u[down - 1] + u[down + 1]);
      const catalystNear =
        SIDE * (v[i - 1] + v[i + 1] + v[up] + v[down]) +
        CORNER * (v[up - 1] + v[up + 1] + v[down - 1] + v[down + 1]);
      const hunger = PACE * much * much;
      const left = (foodNear + gain) / (1 + hunger + gain);
      food[i] = left;
      catalyst[i] = much + SLOW * (catalystNear - much) + hunger * left - loss * much;
    }
}

/** The same step for blame: in comes how much worse the end gets with a little more of each
 * substance after the step, out how much with a little more before it. `left` is the food after the
 * step, and `spread` room to reckon in. */
function stepBack(
  { width, height }: Box,
  { feed, kill }: Recipe,
  catalyst: Float32Array,
  left: Float32Array,
  [p, q]: Blame,
  [food, more]: Blame,
  spread: Float64Array,
) {
  const [gain, loss] = [PACE * feed, PACE * (feed + kill)];
  const inner = (work: (i: number, up: number, down: number) => void) => {
    for (let y = 1; y < height - 1; y++)
      for (let i = y * width + 1, end = (y + 1) * width - 1; i < end; i++)
        work(i, i - width, i + width);
  };
  // What is left of the food counts for itself, and for the catalyst that was made of it.
  inner((i) => {
    const hunger = PACE * catalyst[i] * catalyst[i];
    spread[i] = (p[i] + hunger * q[i]) / (1 + hunger + gain);
  });
  inner((i, up, down) => {
    const catalystNear =
      SIDE * (q[i - 1] + q[i + 1] + q[up] + q[down]) +
      CORNER * (q[up - 1] + q[up + 1] + q[down - 1] + q[down + 1]);
    food[i] =
      SIDE * (spread[i - 1] + spread[i + 1] + spread[up] + spread[down]) +
      CORNER * (spread[up - 1] + spread[up + 1] + spread[down - 1] + spread[down + 1]);
    more[i] =
      q[i] +
      SLOW * (catalystNear - q[i]) -
      loss * q[i] +
      2 * PACE * catalyst[i] * left[i] * (q[i] - spread[i]);
  });
}
/** How much worse the end gets with a little more food here, and with a little more catalyst. */
type Blame = [food: Float64Array, catalyst: Float64Array];

/** What the dish looked like now and then, so that every moment can be had again at little cost. */
export function createGrowth(box: Box, recipe: Recipe, term: number) {
  const stride = Math.ceil(Math.sqrt(term));
  const marks = Array.from({ length: Math.ceil(term / stride) }, () => emptyDish(box));
  const row = Array.from({ length: stride + 1 }, () => emptyDish(box));
  const size = box.width * box.height;
  const copy = (from: Dish, to: Dish) => {
    to.food.set(from.food);
    to.catalyst.set(from.catalyst);
  };
  /** Goes from a mark to the next one and keeps every step between them. Gives how many there were. */
  const along = (mark: number) => {
    const steps = Math.min(stride, term - mark * stride);
    copy(marks[mark], row[0]);
    for (let n = 0; n < steps; n++) step(box, recipe, row[n], row[n + 1]);
    return steps;
  };

  return {
    /** What becomes of this dish in the end. */
    forth(start: Dish): Float32Array {
      copy(start, marks[0]);
      for (let mark = 0; ; mark++) {
        const end = row[along(mark)];
        if (mark === marks.length - 1) return end.catalyst.slice();
        copy(end, marks[mark + 1]);
      }
    },
    /** From how much worse a little more catalyst makes the end, everywhere, to how much worse a little
     * more of each substance at the beginning does. For the dish that went `forth` last. */
    back(blame: ArrayLike<number>): { food: Float64Array; catalyst: Float64Array } {
      let here: Blame = [new Float64Array(size), Float64Array.from(blame)];
      let spare: Blame = [new Float64Array(size), new Float64Array(size)];
      const room = new Float64Array(size);
      for (let mark = marks.length - 1; mark >= 0; mark--)
        for (let n = along(mark) - 1; n >= 0; n--) {
          stepBack(box, recipe, row[n].catalyst, row[n + 1].food, here, spare, room);
          [here, spare] = [spare, here];
        }
      return { food: here[0], catalyst: here[1] };
    },
  };
}
