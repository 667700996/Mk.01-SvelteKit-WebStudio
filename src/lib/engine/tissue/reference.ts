/**
 * The rule and its slopes once more, on the CPU, in float64, written for clarity: the page
 * never loads it. Its slopes are checked against finite differences, and the GPU's against it.
 */
import type { Plan } from "./plan";
import {
  ALIVE,
  AROUND,
  BIAS_AT,
  CENTRE,
  CHANNELS,
  EXCESS,
  FILTERS,
  GENES,
  HELD,
  HIDDEN,
  INPUTS,
  inAt,
  lot,
  outAt,
  REACH,
  RULE_SIZE,
  weigh,
} from "./rule";

/** A dish; `left` and `below` say where it lies when several share a texture, and lots differ. */
type Shape = Pick<Plan, "width" | "height"> & { left?: number; below?: number };

/** Every cell's numbers, cell after cell. */
export const planted = ({ width, height, seeds }: Plan) => {
  const state = new Float64Array(width * height * HELD);
  for (const { x, y, holds } of seeds) state.set(holds, (y * width + x) * HELD);
  return state;
};

/** What a cell sees, whether it lives, and whether it is its turn. */
function look(state: Float64Array, shape: Shape, x: number, y: number, step: number) {
  const { width, height, left = 0, below = 0 } = shape;
  const seen = new Float64Array(INPUTS);
  const at = (y * width + x) * HELD;
  let most = state[at];
  /** The most solid neighbour, whose genes a new cell takes. */
  let [solid, parent] = [0, at];
  for (let i = 0; i < GENES; i++) seen[FILTERS * CHANNELS + i] = state[at + CHANNELS + i];
  for (let c = 0; c < CHANNELS; c++) {
    seen[c] = state[at + c];
    seen[3 * CHANNELS + c] = CENTRE * state[at + c];
  }
  for (const d of AROUND) {
    const [u, v] = [x + d.x, y + d.y];
    if (u < 0 || v < 0 || u >= width || v >= height) continue;
    const from = (v * width + u) * HELD;
    most = Math.max(most, state[from]);
    if (state[from] > solid) [solid, parent] = [state[from], from];
    const weights = weigh(d.x, d.y);
    for (let c = 0; c < CHANNELS; c++)
      for (let k = 1; k < FILTERS; k++) seen[k * CHANNELS + c] += weights[k - 1] * state[from + c];
  }
  const turn = (x & 1) === lot((left + x) >> 1, below + y, step);
  return { at, seen, alive: most > ALIVE, turn, parent };
}

const wake = (rule: ArrayLike<number>, seen: Float64Array) =>
  Float64Array.from({ length: HIDDEN }, (_, i) => {
    let sum = rule[BIAS_AT + i];
    for (let j = 0; j < INPUTS; j++) sum += rule[inAt(i, j)] * seen[j];
    return Math.max(0, sum);
  });

export function stepOnce(
  rule: ArrayLike<number>,
  state: Float64Array,
  shape: Shape,
  step: number,
): Float64Array {
  const next = new Float64Array(state.length);
  for (let y = 0; y < shape.height; y++)
    for (let x = 0; x < shape.width; x++) {
      const { at, seen, alive, turn, parent } = look(state, shape, x, y, step);
      if (!alive) continue;
      const blank = [0, 1, 2, 3].every((i) => !state[at + CHANNELS + i]);
      for (let i = CHANNELS; i < HELD; i++) next[at + i] = state[(blank ? parent : at) + i];
      const hidden = turn ? wake(rule, seen) : null;
      for (let c = 0; c < CHANNELS; c++) {
        next[at + c] = state[at + c];
        if (hidden) for (let i = 0; i < HIDDEN; i++) next[at + c] += rule[outAt(c, i)] * hidden[i];
      }
    }
  return next;
}

export function costOf(state: Float64Array, { target, care }: Pick<Plan, "target" | "care">) {
  let cost = 0;
  state.forEach((x, i) => {
    if (i % HELD >= CHANNELS) return;
    if (i % HELD === 0) cost += care[i / HELD] * (x - target[i / HELD]) ** 2;
    cost += EXCESS * (x - Math.min(REACH, Math.max(-REACH, x))) ** 2;
  });
  return cost;
}

/** Grows for some steps, then carries the blame back to every number of the rule. */
export function teachOnce(
  rule: ArrayLike<number>,
  from: Float64Array,
  plan: Plan & Shape,
  steps: number,
  time: number,
) {
  const states = [from];
  for (let t = 0; t < steps; t++) states.push(stepOnce(rule, states[t], plan, time + t));
  const last = states[steps];
  let blame = last.map((x, i) => {
    if (i % HELD >= CHANNELS) return 0;
    const over = 2 * EXCESS * (x - Math.min(REACH, Math.max(-REACH, x)));
    return over + (i % HELD ? 0 : 2 * plan.care[i / HELD] * (x - plan.target[i / HELD]));
  });

  const slopes = new Float64Array(RULE_SIZE);
  for (let t = steps - 1; t >= 0; t--) {
    const before = new Float64Array(blame.length);
    for (let y = 0; y < plan.height; y++)
      for (let x = 0; x < plan.width; x++) {
        const { at, seen, alive, turn } = look(states[t], plan, x, y, time + t);
        if (!alive) continue;
        for (let c = 0; c < CHANNELS; c++) before[at + c] += blame[at + c];
        if (!turn) continue;
        const hidden = wake(rule, seen);
        const back = new Float64Array(INPUTS);
        for (let i = 0; i < HIDDEN; i++) {
          let e = 0;
          for (let c = 0; c < CHANNELS; c++) {
            e += rule[outAt(c, i)] * blame[at + c];
            slopes[outAt(c, i)] += blame[at + c] * hidden[i];
          }
          if (!hidden[i]) continue;
          slopes[BIAS_AT + i] += e;
          for (let j = 0; j < INPUTS; j++) {
            slopes[inAt(i, j)] += e * seen[j];
            back[j] += e * rule[inAt(i, j)];
          }
        }
        for (let c = 0; c < CHANNELS; c++)
          before[at + c] += back[c] + CENTRE * back[3 * CHANNELS + c];
        for (const d of AROUND) {
          const [u, v] = [x + d.x, y + d.y];
          if (u < 0 || v < 0 || u >= plan.width || v >= plan.height) continue;
          const weights = weigh(d.x, d.y);
          for (let c = 0; c < CHANNELS; c++)
            for (let k = 1; k < FILTERS; k++)
              before[(v * plan.width + u) * HELD + c] += weights[k - 1] * back[k * CHANNELS + c];
        }
      }
    blame = before;
  }
  return { last, cost: costOf(last, plan), slopes };
}
