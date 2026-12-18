import { describe, expect, it } from "vitest";
import { mulberry32, type Random } from "../random";
import { Clock, compare, decode, encode, type Stamp } from "./hlc";
import { LWWMap, type Delta } from "./lww";
import { Network } from "./network";
import { Replica, type SyncMessage } from "./replica";

/** A clock that can be set, jumped backwards, or frozen: the adversary for HLC tests. */
const manual = (start = 1_000) => {
  let t = start;
  return { now: () => t, set: (v: number) => (t = v) };
};

const shuffle = <T>(random: Random, items: T[]) => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

describe("hybrid logical clock", () => {
  it("is strictly monotonic even when wall time stands still or runs backwards", () => {
    const time = manual();
    const clock = new Clock("a", time.now);
    let previous = clock.tick();
    for (const t of [1_000, 1_000, 999, 500, 1_001, 1_001, 0]) {
      time.set(t);
      const next = clock.tick();
      expect(compare(next, previous)).toBeGreaterThan(0);
      previous = next;
    }
  });

  it("orders a receive after the remote event, whatever the local wall clock says", () => {
    const fast = new Clock("fast", () => 50_000);
    const slow = new Clock("slow", () => 10);
    const remote = fast.tick();
    slow.receive(remote);
    expect(compare(slow.tick(), remote)).toBeGreaterThan(0);
  });

  it("tracks physical time when clocks agree", () => {
    const time = manual(5_000);
    const clock = new Clock("a", time.now);
    expect(clock.tick()).toMatchObject({ wall: 5_000, counter: 0 });
    time.set(6_000);
    expect(clock.tick()).toMatchObject({ wall: 6_000, counter: 0 });
  });

  it("encodes to strings whose lexicographic order is causal order", () => {
    const random = mulberry32(3);
    const stamps: Stamp[] = Array.from({ length: 400 }, () => ({
      wall: Math.floor(random() * 2 ** 40),
      counter: Math.floor(random() * 2000),
      node: random() < 0.5 ? "a" : "b",
    }));
    const byStamp = [...stamps].sort(compare).map(encode);
    const byString = stamps.map(encode).sort();
    expect(byString).toEqual(byStamp);
    for (const stamp of stamps) expect(decode(encode(stamp))).toEqual(stamp);
  });
});

describe("LWW map is a join-semilattice", () => {
  // Random deltas written by three nodes over a small key space, so conflicts are common.
  const deltas = (seed: number, n: number) => {
    const random = mulberry32(seed);
    const clocks = ["a", "b", "c"].map((id) => new Clock(id, () => Math.floor(random() * 50)));
    return Array.from({ length: n }, (): Delta<number> => {
      const clock = clocks[Math.floor(random() * clocks.length)];
      const key = `k${Math.floor(random() * 8)}`;
      const value = random() < 0.15 ? null : Math.floor(random() * 5);
      return { [key]: { value, stamp: clock.tick() } };
    });
  };

  const apply = (updates: Delta<number>[]) => {
    const map = new LWWMap<number>();
    for (const update of updates) map.merge(update);
    return map;
  };

  for (let seed = 1; seed <= 25; seed++) {
    it(`converges under any delivery order, with duplicates (seed ${seed})`, () => {
      const random = mulberry32(seed * 7919);
      const updates = deltas(seed, 60);
      const reference = apply(updates).digest();
      for (let trial = 0; trial < 8; trial++) {
        const replayed = shuffle(random, [...updates, ...updates.filter(() => random() < 0.3)]);
        expect(apply(replayed).digest()).toBe(reference);
      }
    });
  }

  it("merge is commutative, associative and idempotent", () => {
    const [x, y, z] = [deltas(11, 20), deltas(12, 20), deltas(13, 20)].map((d) => apply(d).state());
    const join = (...states: Delta<number>[]) => apply(states).state();
    const same = (a: Delta<number>, b: Delta<number>) =>
      expect(apply([a]).digest()).toBe(apply([b]).digest());

    same(join(x, y), join(y, x));
    same(join(join(x, y), z), join(x, join(y, z)));
    same(join(x, x), x);
  });

  it("reports only keys whose visible value changed", () => {
    const map = new LWWMap<number>();
    const clock = new Clock("a", () => 1);
    const first = map.set("x", 1, clock.tick());
    expect(map.merge(first)).toEqual([]); // idempotent: nothing changes the second time
    const stale = { x: { value: 9, stamp: { wall: 0, counter: 0, node: "z" } } };
    expect(map.merge(stale)).toEqual([]); // older writes lose
    expect(map.get("x")).toBe(1);
  });

  it("treats deletion as a write that also converges", () => {
    const a = new Replica<number>("a");
    const b = new Replica<number>("b");
    b.receive(a.write("cell", 3)!);
    b.receive(a.write("cell", null)!);
    expect(b.map.get("cell")).toBeNull();
    expect(a.map.digest()).toBe(b.map.digest());
  });
});

describe("replicas over an adversarial network", () => {
  it("converge after loss, duplication, reordering and a partition", () => {
    const random = mulberry32(42);
    let now = 0;
    const replicas = ["A", "B", "C"].map((id) => new Replica<number>(id, () => now));
    const network = new Network<SyncMessage<number>>(
      { latency: 300, loss: 0.35, duplicate: 0.2, partitioned: false },
      9,
    );
    replicas.forEach((replica) => network.join(replica.id, (m) => replica.receive(m)));

    const edit = () => {
      const replica = replicas[Math.floor(random() * replicas.length)];
      const message = replica.write(`c${Math.floor(random() * 30)}`, Math.floor(random() * 4));
      if (message) network.broadcast(replica.id, message, now);
    };

    for (let t = 0; t < 300; t++) {
      now += 16;
      if (t === 80) network.conditions.partitioned = true;
      if (t === 200) network.heal(now);
      edit();
      network.tick(now);
    }
    expect(network.stats.dropped).toBeGreaterThan(0);
    expect(network.stats.duplicated).toBeGreaterThan(0);

    // Anti-entropy: periodic full-state gossip repairs everything the network lost.
    for (let round = 0; round < 40; round++) {
      now += 500;
      for (const replica of replicas) network.broadcast(replica.id, replica.snapshot(), now);
      network.tick(now + 1_000);
    }
    const digests = new Set(replicas.map((r) => r.map.digest()));
    expect(digests.size).toBe(1);
  });

  it("holds every message during a partition and releases them on heal", () => {
    const network = new Network<string>({ latency: 10, loss: 0, duplicate: 0, partitioned: true });
    const received: string[] = [];
    network.join("a", () => {});
    network.join("b", (m) => received.push(m));
    network.broadcast("a", "hello", 0);
    expect(network.tick(1_000)).toBe(0);
    network.heal(1_000);
    expect(network.tick(1_100)).toBe(1);
    expect(received).toEqual(["hello"]);
  });
});
