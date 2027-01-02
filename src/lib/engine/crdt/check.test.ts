import { describe, expect, it } from "vitest";
import { check, DIFFER, type Question, type Ring, type Verdict, WRONG } from "./check";
import { RULES } from "./hlc";
import { play, schedule } from "./schedule";
import { States } from "./states";
import { edges, layers, place } from "./tree";
import { type Move, NAMES, origin, step, visible, type World } from "./world";

const ask = (question: Partial<Question>) => {
  const whole = { replicas: 2, writes: 2, times: 2, copies: 1, rules: RULES, ...question };
  const news = [...check(whole)].filter(({ type }) => type !== "working");
  const verdict = news.pop() as Verdict;
  return { question: whole, rings: news as Ring[], verdict };
};
const broken = {
  clocks: { ...RULES, learn: false },
  names: { ...RULES, names: false },
  marks: { ...RULES, marks: false },
};

const padded = ({ replicas, writes }: World) => ({
  writes,
  replicas: replicas.map(({ last, shows, seen }) => [
    last,
    shows,
    writes.map((_, w) => seen[w] ?? 0),
  ]),
});

/** The same question answered the slow way: every schedule, one by one, on live replicas, with no
 * state ever recognised. It shares nothing with check() but the replicas. */
function slowly({ replicas, writes, times, copies, rules }: Question) {
  let shortest = Infinity;
  let longest = 0;
  let schedules = 0;
  const follow = (moves: Move[]) => {
    longest = Math.max(longest, moves.length);
    if (moves.length) {
      schedules += 1;
      const { shows } = play(moves, replicas, rules);
      const seen = NAMES.slice(0, replicas).map(() => new Set<number>());
      const past: Set<number>[] = [];
      for (const { kind, at, write } of moves) {
        if (kind !== "arrive") past[write] = new Set(seen[at]);
        seen[at].add(write);
      }
      const deleted = (w: number) => moves.some((m) => m.write === w && m.kind === "delete");
      const fails = shows.some((show, r) => {
        if (!seen[r].size) return false;
        const last = [...seen[r]].filter((w) => ![...seen[r]].some((x) => past[x].has(w)));
        if (!last.some((w) => (deleted(w) ? show === null : show === w))) return true;
        const same = (q: number) => [...seen[r]].sort().join() === [...seen[q]].sort().join();
        return shows.some((other, q) => same(q) && other !== show);
      });
      if (fails) {
        shortest = Math.min(shortest, moves.length);
        return;
      }
    }
    if (moves.length >= shortest) return;
    const made = moves.filter(({ kind }) => kind !== "arrive");
    const now = play(moves, replicas, rules).shows;
    for (let at = 0; at < replicas; at++)
      for (let time = 0; time < times; time++) {
        if (made.length < writes) {
          follow([...moves, { kind: "write", at, time, write: made.length }]);
          if (now[at] !== null)
            follow([...moves, { kind: "delete", at, time, write: made.length }]);
        }
        for (const { write, at: by } of made)
          if (
            moves.filter((m) => m.at === at && m.write === write).length <
              copies + Number(by === at) &&
            (by !== at || moves.some((m) => m.at !== at && m.write === write))
          )
            follow([...moves, { kind: "arrive", at, time, write }]);
      }
  };
  follow([]);
  return { shortest, longest, schedules };
}

describe("every order", () => {
  it("finds nothing wrong with the three rules in place, and says that it saw everything", () => {
    const { rings, verdict } = ask({ writes: 3, times: 3 });
    expect(verdict).toMatchObject({
      complete: true,
      failure: null,
      states: 130_169,
      tried: 548_640,
      schedules: 165_399_432,
    });
    // Three writes, and each of them once at the other replica and once back at its own.
    expect(rings.length).toBe(9);
    expect(ask({ replicas: 3, times: 3 }).verdict).toMatchObject({
      complete: true,
      failure: null,
    });
  });

  for (const [rule, kind, moves] of [
    ["clocks", "undone", 3],
    ["names", "agree", 4],
    ["marks", "undone", 4],
  ] as const) {
    it(`needs its rule about ${rule}: ${moves} moves are enough to break it`, () => {
      const rules = broken[rule];
      for (const replicas of [2, 3]) {
        const { rings, verdict } = ask({ replicas, writes: 3, times: 3, copies: 2, rules });
        expect(verdict).toMatchObject({ complete: false, failure: { kind } });
        expect(rings.length).toBe(moves);
        const { place: at, among, who } = verdict.failure!;
        const wrongs = [...rings[moves - 1].shows].filter((show) => show & WRONG);
        expect(wrongs.length).toBe(among);

        const { shows } = play(schedule(rings, moves, at).moves, replicas, rules);
        if (kind === "agree") expect(shows[who[0]]).not.toBe(shows[who[1]]);
        else expect(shows[who[0]]).toBe(0);
      }
    });
  }

  it("agrees with a search that remembers nothing and tries every schedule in full", () => {
    for (const rules of [RULES, ...Object.values(broken)]) {
      const { question, rings, verdict } = ask({ rules });
      const { shortest, longest, schedules } = slowly(question);
      expect(verdict.failure ? rings.length : Infinity).toBe(shortest);
      if (verdict.failure) continue;
      expect(rings.length).toBe(longest);
      expect(verdict.schedules).toBe(schedules);
      expect(schedules).toBeGreaterThan(verdict.tried);
    }
  });

  it("knows each state when it comes back, by whichever way", () => {
    // The plain way: a state is its own text.
    for (const question of [{ copies: 2 }, { replicas: 3 }, { writes: 3, times: 1 }]) {
      const { question: whole, rings, verdict } = ask(question);
      const texts = new Set([JSON.stringify(padded(origin(whole.replicas)))]);
      rings.forEach(({ parents }, d) => {
        for (let i = 0; i < parents.length; i++) {
          const { moves } = schedule(rings, d + 1, i);
          const world = moves.reduce((w, move) => step(w, move, RULES), origin(whole.replicas));
          texts.add(JSON.stringify(padded(world)));
        }
      });
      expect(texts.size).toBe(verdict.states);
    }
  });

  it("ends every schedule where live replicas end it", () => {
    for (const rules of [RULES, broken.names]) {
      const { rings } = ask({ replicas: 3, rules });
      rings.forEach(({ shows }, d) => {
        for (let i = 0; i < shows.length; i += 1 + (shows.length >> 6)) {
          const { places, moves } = schedule(rings, d + 1, i);
          expect(places[d]).toBe(i);
          const [first, ...rest] = play(moves, 3, rules).shows;
          const same = rest.every((show) => show === first);
          expect(shows[i] & ~WRONG).toBe(!same ? DIFFER : first === null ? 0 : first + 1);
        }
      });
    }
  });

  it("puts the largest states away and takes them out whole", () => {
    // Four writes at three replicas, each twice at the other two: as long as it can get.
    let world = origin(3);
    const states = new States();
    const moves: Move[] = [];
    for (let write = 0; write < 4; write++) {
      moves.push({ kind: write === 2 ? "delete" : "write", at: write % 3, time: 2, write });
      for (const next of [1, 2, 0])
        for (let copy = 0; copy < 2; copy++)
          moves.push({ kind: "arrive", at: (write + next) % 3, time: 1, write });
    }
    expect(moves.length).toBe(28);
    for (const move of moves) {
      world = step(world, move, RULES);
      const number = states.add(world);
      expect(number).toBe(states.count - 1);
      expect(states.add(world)).toBe(number);
      expect(states.count).toBe(number + 1);
      const back = states.world(number, 3);
      expect(back.writes).toEqual(world.writes);
      back.replicas.forEach((local, r) => {
        const { last, shows, seen } = world.replicas[r];
        expect(local).toMatchObject({ last, shows });
        expect(local.seen.map((times, w) => times - (seen[w] ?? 0))).toEqual([0, 0, 0, 0]);
      });
    }
    expect(new Set(world.replicas.map((local) => visible(world, local)))).toEqual(new Set([3]));
  });

  it("says so when there is more than it can look at", () => {
    const { verdict } = ask({ replicas: 3, writes: 4, times: 3, copies: 2 });
    expect(verdict).toMatchObject({ complete: false, failure: null, states: 1_000_000 });
  });
});

describe("the tree", () => {
  it("gives every ring room, in order, and ends at the rim", () => {
    const out = edges([6, 54, 482, 29_578, 13_442]);
    expect(out[4]).toBeCloseTo(1);
    out.reduce((inner, outer) => (expect(outer).toBeGreaterThan(inner), outer), 0);
  });

  it("keeps every dot within its ring, and spreads a full one evenly", () => {
    const far = Array.from({ length: 5_000 }, (_, i) => Math.hypot(...place(i, 5_000, 3, 5)));
    expect(Math.min(...far)).toBeGreaterThan(2.999);
    expect(Math.max(...far)).toBeLessThan(5.001);
    // Half of the area lies within the root of (9 + 25) / 2.
    const inside = far.filter((r) => r < Math.sqrt(17)).length;
    expect(Math.abs(inside - 2_500)).toBeLessThan(120);
  });

  it("gives all that show one thing a layer of their own, as wide as they are many", () => {
    // Two that differ, one of them wrong, one that shows nothing, and five that show the first write.
    const shows = Uint8Array.from([DIFFER, 1, 1, DIFFER + WRONG, 0, 1, 1, 1]);
    const at = layers(shows);
    expect(at.slice(2 * DIFFER)).toEqual([0, 0.25]);
    expect(at.slice(0, 2)).toEqual([0.25, 0.125]);
    expect(at.slice(2, 4)).toEqual([0.375, 0.625]);
    for (let i = 0; i < 500; i++) {
      const far = (layer: number[]) => Math.hypot(...place(i, 500, 3, 5, [layer[0], layer[1]]));
      expect(far(at.slice(2 * DIFFER))).toBeLessThan(far(at.slice(2, 4)));
    }
  });
});
