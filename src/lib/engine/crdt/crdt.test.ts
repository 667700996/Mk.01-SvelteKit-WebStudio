import { describe, expect, it } from "vitest";
import { mulberry32, type Random } from "../random";
import { Clock, compare, encode, type Stamp } from "./hlc";
import { Copies } from "./copies";
import { Duet, PICTURE, round } from "./duet";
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

  it("encodes to strings that sort as the stamps do", () => {
    const random = mulberry32(3);
    const stamps: Stamp[] = Array.from({ length: 400 }, () => ({
      wall: Math.floor(random() * 2 ** 40),
      counter: Math.floor(random() * 2000),
      node: random() < 0.5 ? "a" : "b",
    }));
    const byStamp = [...stamps].sort(compare).map(encode);
    const byString = stamps.map(encode).sort();
    expect(byString).toEqual(byStamp);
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
      const reference = apply(updates).state();
      for (let trial = 0; trial < 8; trial++) {
        const replayed = shuffle(random, [...updates, ...updates.filter(() => random() < 0.3)]);
        expect(apply(replayed).state()).toEqual(reference);
      }
    });
  }

  it("merge is commutative, associative and idempotent", () => {
    const [x, y, z] = [deltas(11, 20), deltas(12, 20), deltas(13, 20)].map((d) => apply(d).state());
    const join = (...states: Delta<number>[]) => apply(states).state();

    expect(join(x, y)).toEqual(join(y, x));
    expect(join(join(x, y), z)).toEqual(join(x, join(y, z)));
    expect(join(x, x)).toEqual(x);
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
    expect(a.map.differing(b.map)).toBe(0);
    expect([a.map.size, b.map.size]).toEqual([0, 0]);
  });

  it("counts the keys that differ, also where the digests agree", () => {
    const showing = (values: Record<string, number | null>) => {
      const map = new LWWMap<number>();
      const clock = new Clock("a", () => 1);
      for (const [key, value] of Object.entries(values)) map.set(key, value, clock.tick());
      return map;
    };
    // Two numbers that happen to share all 32 bits.
    const [one, other] = [showing({ x: 229_599 }), showing({ x: 432_382 })];
    expect(one.digest()).toBe(other.digest());
    expect(one.differing(other)).toBe(1);

    const [here, there] = [showing({ a: 1, b: 2, c: null }), showing({ b: 3, d: 4, e: null })];
    expect(here.differing(there)).toBe(3);
    expect(there.differing(here)).toBe(3);
    // A deletion and a key that was never there look the same.
    expect(showing({ a: null }).differing(showing({}))).toBe(0);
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
    for (const { map } of replicas) expect(map.state()).toEqual(replicas[0].map.state());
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

  it("lets what was held go on from half-way, and not arrive all at once", () => {
    const network = new Network<number>({
      latency: 400,
      loss: 0,
      duplicate: 0,
      partitioned: true,
    });
    network.join("a", () => {});
    network.join("b", () => {});
    for (let i = 0; i < 20; i++) network.send("a", "b", i, 0);
    network.heal(5_000);
    expect(network.tick(5_000)).toBe(0);
    for (const { sent, deliverAt } of network.inFlight)
      expect(5_000 - sent).toBeCloseTo(deliverAt - 5_000, 6);
    expect(network.tick(5_200)).toBeGreaterThan(0);
    expect(network.tick(5_400)).toBeGreaterThan(0);
    expect(network.inFlight).toEqual([]);
  });

  it("sends a lost message on its way, and never delivers it", () => {
    const network = new Network<string>({ latency: 10, loss: 1, duplicate: 1, partitioned: false });
    const received: string[] = [];
    network.join("a", () => {});
    network.join("b", (m) => received.push(m));
    network.broadcast("a", "hello", 0);
    expect(network.inFlight.map(({ lost }) => lost)).toEqual([true]);
    expect(network.stats.dropped).toBe(0);
    network.tick(1_000);
    expect([received, network.inFlight]).toEqual([[], []]);
    expect(network.stats).toEqual({ sent: 1, delivered: 0, dropped: 1, duplicated: 0 });
  });
});

describe("two people at one picture", () => {
  const STEP = 1000 / 60;

  /** Plays rounds at 60 steps a second, as the lab does, and tells how far the copies were apart. */
  const watch = (rounds: number, seed: number) => {
    let now = 0;
    const copies = new Copies("test", () => now, { seed, clock: () => now });
    const duet = new Duet(copies);
    const apart: { cut: number; end: number }[] = [];
    for (let n = 0; n < rounds; n++) {
      const seen = { cut: 0, end: 0 };
      const { end } = round(n);
      for (let t = 0; t < end; t += STEP) {
        now += STEP;
        duet.play(STEP);
        copies.tick();
        if (copies.network.conditions.partitioned) seen.cut = copies.differing;
      }
      seen.end = copies.differing;
      apart.push(seen);
    }
    return { copies, apart };
  };

  it("opens on a picture that both have", () => {
    const copies = new Copies("test", () => 0);
    expect(copies.differing).toBe(0);
    for (const { map } of copies.replicas) {
      expect(map.size).toBe(PICTURE.size);
      for (const [key, ink] of PICTURE) expect(map.get(key)).toBe(ink);
    }
  });

  it("drifts apart whenever the line is cut, and agrees again each time", () => {
    for (let seed = 1; seed <= 8; seed++)
      for (const { cut, end } of watch(6, seed).apart) {
        expect(cut).toBeGreaterThan(20);
        expect(end).toBe(0);
      }
  });

  it("leaves the line whole when somebody takes over in the middle", () => {
    const copies = new Copies("test", () => 0);
    const duet = new Duet(copies);
    duet.play(round(0).cut);
    expect(copies.network.conditions.partitioned).toBe(true);
    duet.stop();
    expect(copies.network.conditions.partitioned).toBe(false);
  });

  it("keeps the picture whole: only its colours change", () => {
    const { copies } = watch(5, 3);
    expect(Object.keys(copies.replicas[0].map.state()).sort()).toEqual([...PICTURE.keys()].sort());
  });

  it("never lets a tab that opens late paint over what is there", () => {
    const first = new Copies("first", () => 0, { clock: () => 0 });
    const key = [...PICTURE.keys()][0];
    first.write(0, key, null);
    const second = new Copies("second", () => 9_000, { clock: () => 9_000 });
    first.hear(second.replicas[0].snapshot());
    expect(first.replicas[0].map.get(key)).toBeNull();
    second.hear(first.replicas[0].snapshot());
    expect(second.replicas[0].map.get(key)).toBeNull();
  });

  it("goes back to the picture by writing it, so that other tabs follow", () => {
    let now = 0;
    const told: SyncMessage<number>[] = [];
    const copies = new Copies("test", () => now, { clock: () => now });
    copies.tell = (message) => told.push(message);
    copies.write(0, "0,0", 3);
    copies.write(1, [...PICTURE.keys()][0], null);
    now = 50;
    copies.reset();
    expect(copies.differing).toBe(0);
    expect(copies.network.inFlight).toEqual([]);
    const elsewhere = new Copies("elsewhere", () => now, { clock: () => now });
    elsewhere.write(0, "0,0", 1);
    now = 60;
    copies.write(0, "0,0", 2);
    copies.reset();
    for (const message of told) elsewhere.hear(message);
    expect(elsewhere.replicas[0].map.differing(copies.replicas[0].map)).toBe(0);
    expect(elsewhere.replicas[0].map.get("0,0")).toBeNull();
  });
});
