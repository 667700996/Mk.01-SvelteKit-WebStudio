/**
 * A SAT solver: finds values for yes-or-no variables that satisfy every clause, or shows that
 * there are none. Conflict-driven clause learning (Marques-Silva and Sakallah, 1996) with two
 * watched literals and activities (Moskewicz et al., 2001), restarts by the quality of what is
 * learned (Audemard and Simon, 2009), and learned clauses made as short as they go.
 *
 * Variable v is the literal 2v, and "not v" is 2v + 1.
 */
export const not = (literal: number) => literal ^ 1;

export type Answer = "yes" | "no" | "open";
export interface Solver {
  /** Adds a clause, before or between searches. */
  add(clause: ArrayLike<number>): void;
  /** Searches on for so many conflicts at most. */
  search(conflicts: number): Answer;
  /** The values of the last yes: 1 or 0 for each variable. */
  readonly values: Uint8Array;
  readonly conflicts: number;
  readonly steps: number;
  /** Which value to try first for a variable, and how eagerly to decide it. */
  lean(variable: number, value: 0 | 1, eager?: number): void;
}

const NONE = -1;
/** What a clause has in front of its literals: how many, and its quality (0 if it was given). */
const HEAD = 2;

export function createSolver(variables: number, onLearn?: (clause: Int32Array) => void): Solver {
  /** 1 true, 0 false, 2 open, by literal. */
  const value = new Uint8Array(2 * variables).fill(2);
  const phase = new Uint8Array(variables);
  const level = new Int32Array(variables);
  const reason = new Int32Array(variables).fill(NONE);
  const trail = new Int32Array(variables);
  let laid = 0;
  let spread = 0;
  const marks: number[] = [];
  let dead = false;

  // Clauses, end to end in one block, and who watches what: pairs of clause and another literal.
  let store = new Int32Array(1 << 18);
  let used = 0;
  let learned: number[] = [];
  const watch: Int32Array[] = Array.from({ length: 2 * variables }, () => new Int32Array(16));
  const watching = new Int32Array(2 * variables);
  const look = (literal: number, clause: number, other: number) => {
    let list = watch[literal];
    const n = watching[literal];
    if (n + 2 > list.length) {
      const next = new Int32Array(2 * list.length);
      next.set(list);
      watch[literal] = list = next;
    }
    list[n] = clause;
    list[n + 1] = other;
    watching[literal] = n + 2;
  };
  const keep = (clause: ArrayLike<number>, quality: number) => {
    if (used + HEAD + clause.length > store.length) {
      const next = new Int32Array(2 * store.length);
      next.set(store);
      store = next;
    }
    const at = used;
    store[at] = clause.length;
    store[at + 1] = quality;
    store.set(clause, at + HEAD);
    used += HEAD + clause.length;
    look(clause[0], at, clause[1]);
    look(clause[1], at, clause[0]);
    return at;
  };

  // The order of decisions: a heap with the most active variable on top.
  const activity = new Float64Array(variables);
  let gain = 1;
  const heap = new Int32Array(variables);
  const place = new Int32Array(variables).fill(NONE);
  let size = 0;
  const up = (at: number) => {
    const v = heap[at];
    while (at > 0) {
      const above = (at - 1) >> 1;
      if (activity[heap[above]] >= activity[v]) break;
      heap[at] = heap[above];
      place[heap[at]] = at;
      at = above;
    }
    heap[at] = v;
    place[v] = at;
  };
  const down = (at: number) => {
    const v = heap[at];
    for (;;) {
      let below = 2 * at + 1;
      if (below >= size) break;
      if (below + 1 < size && activity[heap[below + 1]] > activity[heap[below]]) below += 1;
      if (activity[heap[below]] <= activity[v]) break;
      heap[at] = heap[below];
      place[heap[at]] = at;
      at = below;
    }
    heap[at] = v;
    place[v] = at;
  };
  const enter = (v: number) => {
    if (place[v] !== NONE) return;
    heap[size] = v;
    up(size++);
  };
  for (let v = 0; v < variables; v++) enter(v);
  const excite = (v: number) => {
    activity[v] += gain;
    if (activity[v] > 1e100) {
      for (let i = 0; i < variables; i++) activity[i] *= 1e-100;
      gain *= 1e-100;
    }
    if (place[v] !== NONE) up(place[v]);
  };

  const set = (literal: number, because: number) => {
    const v = literal >> 1;
    value[literal] = 1;
    value[literal ^ 1] = 0;
    level[v] = marks.length;
    reason[v] = because;
    trail[laid++] = literal;
  };
  const undo = (to: number) => {
    if (marks.length <= to) return;
    const end = marks[to];
    while (laid > end) {
      const literal = trail[--laid];
      phase[literal >> 1] = (literal & 1) ^ 1;
      value[literal] = value[literal ^ 1] = 2;
      enter(literal >> 1);
    }
    marks.length = to;
    spread = laid;
  };

  /** Draws every conclusion at hand. Gives the clause that all of them break, if there is one. */
  let steps = 0;
  const propagate = () => {
    while (spread < laid) {
      const lost = trail[spread++] ^ 1;
      steps += 1;
      const list = watch[lost];
      const n = watching[lost];
      let kept = 0;
      for (let i = 0; i < n; i += 2) {
        const clause = list[i];
        if (value[list[i + 1]] === 1) {
          list[kept] = clause;
          list[kept + 1] = list[i + 1];
          kept += 2;
          continue;
        }
        const from = clause + HEAD;
        if (store[from] === lost) {
          store[from] = store[from + 1];
          store[from + 1] = lost;
        }
        const first = store[from];
        list[kept] = clause;
        list[kept + 1] = first;
        kept += 2;
        if (value[first] === 1) continue;
        const end = from + store[clause];
        let k = from + 2;
        while (k < end && value[store[k]] === 0) k++;
        if (k < end) {
          const next = store[k];
          store[from + 1] = next;
          store[k] = lost;
          look(next, clause, first);
          kept -= 2;
          continue;
        }
        if (value[first] === 0) {
          for (i += 2; i < n; i++) list[kept++] = list[i];
          watching[lost] = kept;
          return clause;
        }
        set(first, clause);
      }
      watching[lost] = kept;
    }
    return NONE;
  };

  // Learning ----------------------------------------------------------------------

  const seen = new Uint8Array(variables);
  const touched: number[] = [];
  /** Whether a literal follows from others of the clause, and so can be left out. */
  const spare = (literal: number) => {
    const stack = [literal >> 1];
    const from = touched.length;
    while (stack.length) {
      const clause = reason[stack.pop()!];
      for (let k = clause + HEAD + 1; k < clause + HEAD + store[clause]; k++) {
        const v = store[k] >> 1;
        if (seen[v] || level[v] === 0) continue;
        if (reason[v] === NONE) {
          while (touched.length > from) seen[touched.pop()!] = 0;
          return false;
        }
        seen[v] = 1;
        touched.push(v);
        stack.push(v);
      }
    }
    return true;
  };
  const stamp = new Int32Array(variables + 1);
  let stamps = 0;
  const analyse = (conflict: number) => {
    const clause = [0];
    let open = 0;
    let at = laid;
    let literal = NONE;
    let because = conflict;
    do {
      // A clause that forced a literal has it in front.
      for (
        let k = because + HEAD + (literal === NONE ? 0 : 1);
        k < because + HEAD + store[because];
        k++
      ) {
        const other = store[k];
        const v = other >> 1;
        if (seen[v] || level[v] === 0) continue;
        seen[v] = 1;
        touched.push(v);
        excite(v);
        if (level[v] === marks.length) open += 1;
        else clause.push(other);
      }
      while (!seen[trail[--at] >> 1]);
      literal = trail[at];
      because = reason[literal >> 1];
      open -= 1;
    } while (open > 0);
    clause[0] = literal ^ 1;
    const short = clause.filter((l, i) => i === 0 || reason[l >> 1] === NONE || !spare(l));
    for (const v of touched) seen[v] = 0;
    touched.length = 0;
    stamps += 1;
    let quality = 0;
    let back = 0;
    for (let i = 1; i < short.length; i++) {
      const l = level[short[i] >> 1];
      if (stamp[l] !== stamps) {
        stamp[l] = stamps;
        quality += 1;
      }
      if (l > back) {
        back = l;
        [short[1], short[i]] = [short[i], short[1]];
      }
    }
    return { clause: Int32Array.from(short), quality, back };
  };

  /** Forgets the worse half of what was learned, and closes the gaps. */
  const reduce = () => {
    const locked = (at: number) => {
      const v = store[at + HEAD] >> 1;
      return value[store[at + HEAD]] === 1 && reason[v] === at;
    };
    const sorted = [...learned].sort((a, b) => store[a + 1] - store[b + 1] || store[a] - store[b]);
    const drop = new Set(
      sorted.slice(sorted.length >> 1).filter((at) => store[at + 1] > 2 && !locked(at)),
    );
    const moved = new Map<number, number>();
    let to = 0;
    for (let at = 0; at < used; ) {
      const length = HEAD + store[at];
      if (!drop.has(at)) {
        moved.set(at, to);
        store.copyWithin(to, at, at + length);
        to += length;
      }
      at += length;
    }
    used = to;
    learned = learned.filter((at) => !drop.has(at)).map((at) => moved.get(at)!);
    for (let i = 0; i < laid; i++) {
      const v = trail[i] >> 1;
      if (reason[v] !== NONE) reason[v] = moved.get(reason[v]) ?? NONE;
    }
    watching.fill(0);
    for (let at = 0; at < used; at += HEAD + store[at]) {
      look(store[at + HEAD], at, store[at + HEAD + 1]);
      look(store[at + HEAD + 1], at, store[at + HEAD]);
    }
  };

  let conflicts = 0;
  let limit = 4000;
  let quick = 0;
  let slow = 0;
  let since = 0;
  const values = new Uint8Array(variables);

  return {
    values,
    get conflicts() {
      return conflicts;
    },
    get steps() {
      return steps;
    },
    lean(variable, first, eager = 0) {
      phase[variable] = first;
      activity[variable] = eager;
      if (place[variable] !== NONE) {
        up(place[variable]);
        down(place[variable]);
      }
    },
    add(given) {
      undo(0);
      if (dead) return;
      const clause: number[] = [];
      for (let i = 0; i < given.length; i++) {
        const literal = given[i];
        if (value[literal] === 1 || clause.includes(literal ^ 1)) return;
        if (value[literal] === 2 && !clause.includes(literal)) clause.push(literal);
      }
      if (clause.length > 1) return void keep(clause, 0);
      if (clause.length === 0) dead = true;
      else {
        set(clause[0], NONE);
        if (propagate() !== NONE) dead = true;
      }
    },
    search(budget) {
      const stop = conflicts + budget;
      while (!dead) {
        const conflict = propagate();
        if (conflict !== NONE) {
          conflicts += 1;
          if (marks.length === 0) {
            dead = true;
            break;
          }
          const { clause, quality, back } = analyse(conflict);
          onLearn?.(clause);
          undo(back);
          if (clause.length === 1) set(clause[0], NONE);
          else {
            const at = keep(clause, Math.max(1, quality));
            learned.push(at);
            set(clause[0], at);
          }
          gain /= 0.95;
          quick += (quality - quick) / 32;
          slow += (quality - slow) / 8192;
          since += 1;
          continue;
        }
        if (conflicts >= stop) {
          undo(0);
          return "open";
        }
        if (since > 50 && quick > 1.2 * slow) {
          since = 0;
          quick = slow;
          undo(0);
          continue;
        }
        if (learned.length > limit) {
          limit += 300;
          reduce();
        }
        let v = NONE;
        while (size > 0) {
          v = heap[0];
          place[v] = NONE;
          size -= 1;
          if (size > 0) {
            heap[0] = heap[size];
            down(0);
          }
          if (value[2 * v] === 2) break;
          v = NONE;
        }
        if (v === NONE) {
          for (let i = 0; i < variables; i++) values[i] = value[2 * i];
          undo(0);
          return "yes";
        }
        marks.push(laid);
        set(2 * v + (phase[v] ? 0 : 1), NONE);
      }
      onLearn?.(new Int32Array(0));
      return "no";
    },
  };
}
