/**
 * Everybody gets a partner, and all pairs together cost the least: a minimum weight perfect
 * matching (Edmonds, 1965).
 *
 * Everyone has a price, and a pair may be made when its two prices pay for it exactly. Trees of
 * such pairs grow from everybody who is still alone. When two trees meet, two more have a partner.
 * When a tree meets itself in a ring of odd length, a blossom, the whole ring is from then on
 * treated as one. When nothing can grow, the prices change, by just so much that something can. Its
 * cost is their number cubed (Galil, "Efficient algorithms for finding maximum matching in graphs",
 * 1986).
 */

/** In the trees: at an even distance from a root, at an odd one, or in none. */
const [OUTER, INNER, FREE] = [0, 1, -1];
const NOBODY = -1;

/** A pair of people, by their numbers, and what it is worth. */
interface Pair {
  u: number;
  v: number;
  worth: number;
}

/** The partner of everybody, for an even number of people and the cost of every pair. Costs must be
 * whole numbers, so that prices are exact. */
export function matched(cost: readonly (readonly number[])[]): number[] {
  const people = cost.length;
  if (people % 2) throw new RangeError("somebody would stay alone");
  // Blossoms get numbers after the people. There are never more than half as many at a time.
  const most = people + (people >> 1) + 1;
  // Dearest is worst, and even that is worth more than any saving by leaving somebody alone.
  const high = 1 + people * cost.reduce((a, row) => row.reduce((b, c) => Math.max(b, c), a), 0);
  const pairs: Pair[][] = Array.from({ length: most }, (_, u) =>
    Array.from({ length: most }, (_, v) => ({
      u,
      v,
      worth: u < people && v < people && u !== v ? high - cost[u][v] : 0,
    })),
  );
  const price = new Float64Array(most).fill(0);
  price.fill(high, 0, people);
  const partner = new Int32Array(most).fill(NOBODY);
  /** The outermost blossom that somebody is in, or a blossom itself. Nobody: it is not in use. */
  const top = Int32Array.from({ length: most }, (_, x) => (x < people ? x : NOBODY));
  const state = new Int8Array(most);
  /** Who in a tree leads to this one, and who in a tree comes cheapest to it. */
  const parent = new Int32Array(most).fill(NOBODY);
  const nearest = new Int32Array(most).fill(NOBODY);
  /** The ring of a blossom, beginning at its foot, and the member that holds each person. */
  const ring: number[][] = Array.from({ length: most }, () => []);
  const holder: Int32Array[] = Array.from({ length: most }, (_, x) =>
    new Int32Array(people).fill(NOBODY).map((_, p) => (p === x ? x : NOBODY)),
  );
  let queue: number[] = [];

  /** What is missing until the two prices pay for a pair. The larger number may be a blossom. */
  const gap = ({ u, v }: Pair) => price[u] + price[v] - 2 * pairs[u][v].worth;
  const gapOf = (u: number, x: number) => gap(pairs[u][x]);
  const inUse = () => [...top.keys()].filter((x) => top[x] === x);

  const consider = (u: number, x: number) => {
    if (nearest[x] === NOBODY || gapOf(u, x) < gapOf(nearest[x], x)) nearest[x] = u;
  };
  const lookAround = (x: number) => {
    nearest[x] = NOBODY;
    for (let u = 0; u < people; u++)
      if (pairs[u][x].worth > 0 && top[u] !== x && state[top[u]] === OUTER) consider(u, x);
  };
  const enqueue = (x: number): void => (x < people ? void queue.push(x) : ring[x].forEach(enqueue));
  const putIn = (x: number, blossom: number) => {
    top[x] = blossom;
    if (x >= people) for (const one of ring[x]) putIn(one, blossom);
  };
  /** How far a member is from the foot of its ring, going the way round on which that is even. */
  const evenly = (blossom: number, member: number) => {
    const at = ring[blossom].indexOf(member);
    if (at % 2 === 0) return at;
    ring[blossom] = [ring[blossom][0], ...ring[blossom].slice(1).reverse()];
    return ring[blossom].length - at;
  };

  const marry = (x: number, y: number) => {
    const { u, v } = pairs[x][y];
    partner[x] = v;
    if (x < people) return;
    // Within the ring everybody moves on by one, and the member that has the partner is the foot.
    const member = holder[x][u];
    const at = evenly(x, member);
    for (let i = 0; i < at; i++) marry(ring[x][i], ring[x][i ^ 1]);
    marry(member, y);
    ring[x] = [...ring[x].slice(at), ...ring[x].slice(0, at)];
  };
  /** Changes partners all the way up to the root of a tree. */
  const augment = (from: number, to: number) => {
    let [x, y] = [from, to];
    for (;;) {
      const left = partner[x] === NOBODY ? NOBODY : top[partner[x]];
      marry(x, y);
      if (left === NOBODY) return;
      const up = top[parent[left]];
      marry(left, up);
      [x, y] = [up, left];
    }
  };
  /** One step towards the root, over an inner one. */
  const upwards = (x: number) => {
    if (partner[x] === NOBODY) return NOBODY;
    return top[parent[top[partner[x]]]];
  };
  const common = (a: number, b: number) => {
    const above = new Set<number>();
    for (let x = a; x !== NOBODY; x = upwards(x)) above.add(x);
    for (let x = b; x !== NOBODY; x = upwards(x)) if (above.has(x)) return x;
    return NOBODY;
  };

  const shrink = (a: number, foot: number, b: number) => {
    const blossom = top.indexOf(NOBODY, people);
    const climb = (from: number) => {
      const way: number[] = [];
      for (let x = from; x !== foot; x = upwards(x)) {
        const inner = top[partner[x]];
        way.push(x, inner);
        enqueue(inner);
      }
      return way;
    };
    ring[blossom] = [foot, ...climb(a).reverse(), ...climb(b)];
    price[blossom] = 0;
    state[blossom] = OUTER;
    partner[blossom] = partner[foot];
    parent[blossom] = parent[foot];
    holder[blossom].fill(NOBODY);
    for (let x = 0; x < most; x++)
      pairs[blossom][x] = pairs[x][blossom] = { u: blossom, v: x, worth: 0 };
    for (const member of ring[blossom]) {
      // To everybody else, the ring is as near as its nearest member.
      for (let x = 0; x < most; x++) {
        if (!pairs[member][x].worth) continue;
        if (!pairs[blossom][x].worth || gapOf(member, x) < gapOf(blossom, x)) {
          pairs[blossom][x] = pairs[member][x];
          pairs[x][blossom] = pairs[x][member];
        }
      }
      holder[member].forEach((held, p) => held !== NOBODY && (holder[blossom][p] = member));
    }
    putIn(blossom, blossom);
    lookAround(blossom);
  };
  const open = (blossom: number) => {
    for (const member of ring[blossom]) putIn(member, member);
    const entry = holder[blossom][pairs[blossom][parent[blossom]].u];
    const at = evenly(blossom, entry);
    const members = ring[blossom];
    for (let i = 0; i < at; i += 2) {
      const [inner, outer] = [members[i], members[i + 1]];
      parent[inner] = pairs[outer][inner].u;
      state[inner] = INNER;
      state[outer] = OUTER;
      nearest[inner] = NOBODY;
      lookAround(outer);
      enqueue(outer);
    }
    state[entry] = INNER;
    parent[entry] = parent[blossom];
    for (const member of members.slice(at + 1)) {
      state[member] = FREE;
      lookAround(member);
    }
    top[blossom] = NOBODY;
  };

  /** A pair that is paid for: a tree grows, or a ring closes, or, true, two trees have met. */
  const use = ({ u, v }: Pair): boolean => {
    const [a, b] = [top[u], top[v]];
    if (state[b] === FREE) {
      const next = top[partner[b]];
      [parent[b], state[b], state[next]] = [u, INNER, OUTER];
      nearest[b] = nearest[next] = NOBODY;
      enqueue(next);
    } else if (state[b] === OUTER) {
      const foot = common(a, b);
      if (foot === NOBODY) {
        augment(a, b);
        augment(b, a);
        return true;
      }
      shrink(a, foot, b);
    }
    return false;
  };
  const grow = (): boolean => {
    while (queue.length) {
      const u = queue.shift()!;
      if (state[top[u]] === INNER) continue;
      for (let v = 0; v < people; v++) {
        if (u === v || top[u] === top[v]) continue;
        if (gapOf(u, v) > 0) consider(u, top[v]);
        else if (use(pairs[u][v])) return true;
      }
    }
    return false;
  };
  /** Changes all prices until something can grow again. */
  const reprice = () => {
    const now = inUse();
    let by = Infinity;
    for (const x of now) {
      if (x >= people && state[x] === INNER) by = Math.min(by, price[x] / 2);
      if (nearest[x] === NOBODY || state[x] === INNER) continue;
      by = Math.min(by, gapOf(nearest[x], x) / (state[x] === OUTER ? 2 : 1));
    }
    // People at an even distance pay less, those at an odd one more, and blossoms make up for it.
    const change = (x: number) => ({ [OUTER]: by, [INNER]: -by, [FREE]: 0 })[state[x]]!;
    for (let p = 0; p < people; p++) price[p] -= change(top[p]);
    for (const x of now) if (x >= people) price[x] += 2 * change(x);
  };

  /** Finds a partner for two more. */
  const round = () => {
    state.fill(FREE);
    nearest.fill(NOBODY);
    queue = [];
    for (const x of inUse())
      if (partner[x] === NOBODY) {
        [parent[x], state[x]] = [NOBODY, OUTER];
        enqueue(x);
      }
    for (;;) {
      if (grow()) return;
      reprice();
      for (const x of inUse()) {
        const u = nearest[x];
        if (top[x] !== x || u === NOBODY || top[u] === x || gapOf(u, x) > 0) continue;
        if (use(pairs[u][x])) return;
      }
      for (const x of inUse()) if (x >= people && state[x] === INNER && price[x] === 0) open(x);
    }
  };
  for (let pair = 0; pair < people / 2; pair++) round();
  return [...partner.subarray(0, people)];
}
