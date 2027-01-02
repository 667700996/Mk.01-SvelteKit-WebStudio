/**
 * Large systems of equations that come in patches, each a small full matrix that joins a few
 * unknowns. Their sum is never written down. The unknowns are solved for one small group after the
 * other, and only what touches the group has to be at hand: a front that moves through the whole
 * (Duff and Reid, "The multifrontal solution of indefinite sparse symmetric linear systems", 1983).
 *
 * The group with the fewest neighbours is always next: the minimum degree rule, on cliques instead
 * of edges (George and Liu, "The evolution of the minimum degree ordering algorithm", 1989).
 */

/** An unknown that is known already. */
export const HELD = -1;

interface Front {
  /** The unknowns in it: first those that it is solved for, then those that are left to others. */
  all: Int32Array;
  own: number;
  /** The front that takes what is left over, and where each of its unknowns stands there. */
  parent: number;
  there: Int32Array;
  /** The patches that come in here, and where their unknowns stand. */
  patches: { patch: number; at: Int32Array }[];
  children: number[];
}

export interface Plan {
  readonly size: number;
  readonly fronts: readonly Front[];
  /** The size of the largest front, and how many numbers wait at the same time. */
  readonly widest: number;
  readonly waiting: number;
  readonly largestPatch: number;
  /** How many numbers the factors have, if the matrix is symmetric. */
  readonly fill: number;
}

/** Unknowns that are in the same patches are one to the ordering. */
interface Group {
  members: number[];
  cliques: number[];
  gone: boolean;
}

interface Step {
  own: number[];
  rest: number[];
  patches: number[];
  children: number[];
}

/** Who is solved for when. Every step takes one group, and all that has no other neighbours. */
function ordered(size: number, patches: readonly Int32Array[]): Step[] {
  const within: number[][] = Array.from({ length: size }, () => []);
  patches.forEach((patch, k) => {
    for (const unknown of patch)
      if (unknown !== HELD && within[unknown].at(-1) !== k) within[unknown].push(k);
  });
  const alike = new Map<string, Group>();
  within.forEach((cliques, unknown) => {
    const key = cliques.join();
    const group = alike.get(key);
    if (group) group.members.push(unknown);
    else alike.set(key, { members: [unknown], cliques, gone: false });
  });
  const groups = [...alike.values()];
  // A clique is a patch, or what the step with the number less the patches has left behind.
  const cliques: number[][] = patches.map(() => []);
  groups.forEach((group, g) => group.cliques.forEach((clique) => cliques[clique].push(g)));

  const seen = new Int32Array(groups.length).fill(-1);
  let round = 0;
  const around = (g: number) => {
    round += 1;
    seen[g] = round;
    const found: number[] = [];
    for (const clique of groups[g].cliques)
      for (const other of cliques[clique])
        if (seen[other] !== round && !groups[other].gone) {
          seen[other] = round;
          found.push(other);
        }
    return found;
  };
  const weigh = (some: readonly number[]) =>
    some.reduce((sum, g) => sum + groups[g].members.length, 0);

  // Groups by how many unknowns they touch. Whoever has moved since is found out when its turn comes.
  const degrees = groups.map((_, g) => weigh(around(g)));
  const shelves: number[][] = [];
  const shelve = (g: number, degree: number) => {
    degrees[g] = degree;
    (shelves[degree] ??= []).push(g);
  };
  degrees.forEach((degree, g) => shelve(g, degree));

  const steps: Step[] = [];
  for (let least = 0; least < shelves.length; ) {
    const g = shelves[least]?.pop();
    if (g === undefined) {
      least += 1;
      continue;
    }
    if (groups[g].gone || degrees[g] !== least) continue;
    const rest = around(g);
    const taken = groups[g].cliques;
    const clique = patches.length + steps.length;
    groups[g].gone = true;
    const own = [...groups[g].members];
    const left = new Map<string, number>();
    for (const other of rest) {
      const group = groups[other];
      group.cliques = [...group.cliques.filter((one) => !taken.includes(one)), clique];
      if (group.cliques.length === 1) {
        // Nobody else knows it. It costs nothing to take it along.
        own.push(...group.members);
        group.gone = true;
        continue;
      }
      const key = group.cliques.join();
      const twin = left.get(key);
      if (twin === undefined) {
        left.set(key, other);
      } else {
        groups[twin].members.push(...group.members);
        group.gone = true;
      }
    }
    const still = [...left.values()];
    cliques[clique] = still;
    for (const one of taken) cliques[one] = [];
    for (const other of still) {
      const degree = weigh(around(other));
      shelve(other, degree);
      least = Math.min(least, degree);
    }
    steps.push({
      own,
      rest: still.flatMap((other) => groups[other].members),
      patches: taken.filter((one) => one < patches.length),
      children: taken.filter((one) => one >= patches.length).map((one) => one - patches.length),
    });
  }
  return steps;
}

/** Small fronts are more work to set up than to solve: one that hardly differs joins its parent. */
function joined(steps: Step[]) {
  const parents = new Int32Array(steps.length).fill(-1);
  steps.forEach(({ children }, k) => children.forEach((child) => (parents[child] = k)));
  for (let k = 0; k < steps.length; k++) {
    const parent = steps[parents[k]];
    if (!parent) continue;
    const { own, rest, patches, children } = steps[k];
    const wide = parent.own.length + parent.rest.length;
    const zeros = own.length * (wide - rest.length);
    const few = own.length < 12 && zeros < 0.35 * own.length * (own.length + wide);
    if (zeros && !few) continue;
    parent.own = [...own, ...parent.own];
    parent.patches.push(...patches);
    parent.children = [...parent.children.filter((one) => one !== k), ...children];
    for (const child of children) parents[child] = parents[k];
    own.length = 0;
  }
  return steps;
}

/** What can be known before the numbers are: the same for every matrix of the same patches. */
export function planned(size: number, patches: readonly Int32Array[]): Plan {
  const steps = joined(ordered(size, patches));
  const fronts: Front[] = [];
  const place = new Int32Array(size);
  let [widest, waiting, fill] = [0, 0, 0];
  /** Children first, so that what they leave lies on top when their parent comes for it. */
  const visit = (root: number) => {
    const numbers = new Map<number, number>();
    const stack = [{ step: root, next: 0 }];
    while (stack.length) {
      const top = stack[stack.length - 1];
      const { own, rest, patches: some, children } = steps[top.step];
      if (top.next < children.length) {
        stack.push({ step: children[top.next++], next: 0 });
        continue;
      }
      stack.pop();
      const all = Int32Array.from([...own, ...rest]);
      all.forEach((unknown, i) => (place[unknown] = i));
      const at = (some: Int32Array) =>
        some.map((unknown) => (unknown === HELD ? HELD : place[unknown]));
      const ids = children.map((child) => numbers.get(child)!);
      for (const id of ids) {
        const child = fronts[id];
        child.parent = fronts.length;
        child.there = at(child.all.subarray(child.own));
      }
      numbers.set(top.step, fronts.length);
      fronts.push({
        all,
        own: own.length,
        parent: -1,
        there: new Int32Array(0),
        patches: some.map((patch) => ({ patch, at: at(patches[patch]) })),
        children: ids,
      });
      widest = Math.max(widest, all.length);
      fill += (own.length * (2 * all.length - own.length + 1)) / 2;
    }
  };
  const inner = new Set(steps.flatMap(({ children }) => children));
  steps.forEach(({ own }, k) => own.length && !inner.has(k) && visit(k));
  let high = 0;
  for (const { all, own, children } of fronts) {
    for (const child of children) high -= (fronts[child].all.length - fronts[child].own) ** 2;
    high += (all.length - own) ** 2;
    waiting = Math.max(waiting, high);
  }
  const largestPatch = patches.reduce((most, { length }) => Math.max(most, length), 0);
  return { size, fronts, widest, waiting, largestPatch, fill };
}

interface Factors {
  /** Solves for the unknowns in place. */
  solve(x: Float64Array): void;
  /** Of a symmetric matrix: how many of its eigenvalues are below nought (Sylvester). */
  below: number;
}

/** Takes the rows `from` to `n` of four columns away from all columns right of them, each as often as
 * the row above says. Four at once, since every number that is fetched is then used four times. */
function lessFour(
  F: Float64Array,
  n: number,
  at: number,
  count: number,
  until: number,
  symmetric: boolean,
) {
  const to = at + count;
  for (let j = to; j < until; j++) {
    const column = j * n;
    const begin = symmetric ? j : to;
    if (count === 4) {
      const u0 = F[column + at];
      const u1 = F[column + at + 1];
      const u2 = F[column + at + 2];
      const u3 = F[column + at + 3];
      if (u0 === 0 && u1 === 0 && u2 === 0 && u3 === 0) continue;
      const c0 = at * n;
      const c1 = c0 + n;
      const c2 = c1 + n;
      const c3 = c2 + n;
      for (let i = begin; i < n; i++)
        F[column + i] -= F[c0 + i] * u0 + F[c1 + i] * u1 + F[c2 + i] * u2 + F[c3 + i] * u3;
    } else {
      for (let k = at; k < to; k++) {
        const u = F[column + k];
        if (u !== 0) for (let i = begin; i < n; i++) F[column + i] -= F[k * n + i] * u;
      }
    }
  }
}

/** Solves a full front for its own unknowns, and leaves in the rest what the others are to know. */
function eliminate(F: Float64Array, n: number, own: number, turns: Int32Array): boolean {
  for (let at = 0; at < own; at += 4) {
    const count = Math.min(4, own - at);
    for (let k = at; k < at + count; k++) {
      // The largest number that this front may divide by.
      let best = k;
      for (let i = k + 1; i < own; i++)
        if (Math.abs(F[k * n + i]) > Math.abs(F[k * n + best])) best = i;
      turns[k] = best;
      if (best !== k)
        for (let j = 0; j < n; j++) {
          const held = F[j * n + k];
          F[j * n + k] = F[j * n + best];
          F[j * n + best] = held;
        }
      const pivot = F[k * n + k];
      if (!(Math.abs(pivot) > 0)) return false;
      for (let i = k + 1; i < n; i++) F[k * n + i] /= pivot;
      for (let j = k + 1; j < at + count; j++) {
        const u = F[j * n + k];
        for (let i = k + 1; i < n; i++) F[j * n + i] -= F[k * n + i] * u;
      }
    }
    for (let j = at + count; j < n; j++)
      for (let k = at; k < at + count; k++) {
        const u = F[j * n + k];
        for (let i = k + 1; i < at + count; i++) F[j * n + i] -= F[k * n + i] * u;
      }
    lessFour(F, n, at, count, n, false);
  }
  return true;
}

/** The same for a symmetric one, in half the time: L D Lᵀ, of which D stays on the diagonal. */
function halve(F: Float64Array, n: number, own: number): number {
  let below = 0;
  for (let at = 0; at < own; at += 4) {
    const count = Math.min(4, own - at);
    for (let k = at; k < at + count; k++) {
      const pivot = F[k * n + k];
      if (!(Math.abs(pivot) > 0)) return -1;
      if (pivot < 0) below += 1;
      for (let i = k + 1; i < n; i++) {
        // The number as it was, above the diagonal, for those who take it away from others.
        F[i * n + k] = F[k * n + i];
        F[k * n + i] /= pivot;
      }
      for (let j = k + 1; j < at + count; j++) {
        const u = F[j * n + k];
        for (let i = j; i < n; i++) F[j * n + i] -= F[k * n + i] * u;
      }
    }
    lessFour(F, n, at, count, n, true);
  }
  return below;
}

/** Solves a system once for all right-hand sides. `fill` writes the matrix of a patch, row by row, over
 * whatever is there. Gives nothing if it has to divide by nought on the way. */
export function factorised(
  { size, fronts, widest, waiting, largestPatch }: Plan,
  fill: (patch: number, into: Float64Array) => void,
  symmetric: boolean,
): Factors | null {
  const F = new Float64Array(widest * widest);
  const left = new Float64Array(waiting);
  const patch = new Float64Array(largestPatch * largestPatch);
  const turns = new Int32Array(widest);
  let high = 0;
  let below = 0;
  const kept: { lower: Float64Array; upper: Float64Array | null; turns: Int32Array | null }[] = [];
  for (const { all, own, patches, children } of fronts) {
    const n = all.length;
    F.fill(0, 0, n * n);
    for (const { patch: k, at } of patches) {
      fill(k, patch);
      const m = at.length;
      for (let a = 0; a < m; a++) {
        if (at[a] === HELD) continue;
        for (let b = 0; b < m; b++) if (at[b] !== HELD) F[at[b] * n + at[a]] += patch[a * m + b];
      }
    }
    for (let c = children.length - 1; c >= 0; c--) {
      const { there } = fronts[children[c]];
      const m = there.length;
      high -= m * m;
      for (let j = 0; j < m; j++) {
        const column = there[j] * n;
        for (let i = symmetric ? j : 0; i < m; i++) {
          // Of a symmetric one only the lower half is there, and it may come to lie in the upper.
          if (symmetric && there[i] < there[j])
            F[there[i] * n + there[j]] += left[high + j * m + i];
          else F[column + there[i]] += left[high + j * m + i];
        }
      }
    }
    if (symmetric) {
      const some = halve(F, n, own);
      if (some < 0) return null;
      below += some;
    } else if (!eliminate(F, n, own, turns)) return null;
    const m = n - own;
    for (let j = 0; j < m; j++)
      for (let i = symmetric ? j : 0; i < m; i++)
        left[high + j * m + i] = F[(own + j) * n + own + i];
    high += m * m;
    const upper = symmetric ? null : new Float64Array(own * m);
    if (upper)
      for (let j = 0; j < m; j++)
        for (let i = 0; i < own; i++) upper[j * own + i] = F[(own + j) * n + i];
    kept.push({
      lower: F.slice(0, own * n),
      upper,
      turns: symmetric ? null : turns.slice(0, own),
    });
  }

  const local = new Float64Array(widest);
  return {
    below,
    solve(x) {
      if (x.length !== size) throw new RangeError("as many numbers as unknowns");
      fronts.forEach(({ all, own }, k) => {
        const { lower, turns: swaps } = kept[k];
        const n = all.length;
        for (let i = 0; i < n; i++) local[i] = i < own ? x[all[i]] : 0;
        if (swaps)
          for (let i = 0; i < own; i++) {
            const held = local[i];
            local[i] = local[swaps[i]];
            local[swaps[i]] = held;
          }
        for (let j = 0; j < own; j++) {
          const value = local[j];
          if (value !== 0) for (let i = j + 1; i < n; i++) local[i] -= lower[j * n + i] * value;
        }
        for (let i = 0; i < own; i++) x[all[i]] = local[i];
        for (let i = own; i < n; i++) x[all[i]] += local[i];
      });
      for (let k = fronts.length - 1; k >= 0; k--) {
        const { all, own } = fronts[k];
        const { lower, upper } = kept[k];
        const n = all.length;
        for (let i = 0; i < n; i++) local[i] = x[all[i]];
        if (upper) {
          for (let j = own; j < n; j++) {
            const value = local[j];
            for (let i = 0; i < own; i++) local[i] -= upper[(j - own) * own + i] * value;
          }
          for (let j = own - 1; j >= 0; j--) {
            local[j] /= lower[j * n + j];
            for (let i = 0; i < j; i++) local[i] -= lower[j * n + i] * local[j];
          }
        } else {
          for (let j = own - 1; j >= 0; j--) {
            let value = local[j] / lower[j * n + j];
            for (let i = j + 1; i < n; i++) value -= lower[j * n + i] * local[i];
            local[j] = value;
          }
        }
        for (let i = 0; i < own; i++) x[all[i]] = local[i];
      }
    },
  };
}
