/**
 * The search for all machines, round after round, on as many threads as there are. What is found is
 * here at once, and how much is still missing is always known.
 */
import { createCrew } from "../desk";
import { mulberry32 } from "../random";
import { all, Counting } from "./count";
import { Gathering, type Start } from "./find";
import { type Family, STAGES, within } from "./judge";
import type { Point } from "../ground/planar";
import { WIDE } from "./numbers";
import { givenBy } from "./points";
import { linker, type LinkJob, type LinkNews } from "./work";

/** A family of three machines, and the answer that it comes from. */
export interface Found extends Family {
  z: Float64Array;
}
export interface SearchStatus {
  phase: "counting" | "finding" | "ready" | "failed";
  /** How many answers have arrived at these points. */
  arrived: number;
  /** While they are counted from nothing: how many were known after each round. */
  known: number[];
  /** Whether the answers that are led here were counted on this device. */
  own: boolean;
  /** How many families get as far as each stage. */
  counts: number[];
  /** In how many of them an arm goes all the way round, wherever its pen goes. */
  cranks: number;
  /** Seconds, for the count and for the way to these points. */
  took: number;
}

/** Answers that one worker takes along at a time. */
const PORTION = 32;
const NOTHING = () => Array.from({ length: STAGES }, () => 0);

const portions = (names: ArrayLike<number>) =>
  Array.from({ length: Math.ceil(names.length / PORTION) }, (_, k) =>
    Uint16Array.from(
      { length: Math.min(PORTION, names.length - k * PORTION) },
      (_, i) => names[k * PORTION + i],
    ),
  );

/** A family that has just arrived, and what it came from. */
export interface Arrived {
  z: Float64Array;
  from: ArrayLike<number> | null;
}

export interface Search {
  /** Finds all machines for these points. */
  find(points: readonly Point[]): void;
  /** Counts them from nothing first, and goes on with what was counted. */
  count(points: readonly Point[]): void;
  stop(): void;
  /** All that were found so far, the most useful first. */
  readonly found: readonly Found[];
}

export function createSearch(
  hire: () => Worker,
  /** The answers that the page comes with. */
  known: () => Promise<Start>,
  on: {
    status(status: SearchStatus): void;
    /** There is something new in `found`. */
    found(): void;
    /** More families are known, whether they can exist or not. */
    arrived?(some: readonly Arrived[]): void;
  },
): Search {
  const status: SearchStatus = {
    phase: "finding",
    arrived: 0,
    known: [],
    own: false,
    counts: NOTHING(),
    cranks: 0,
    took: 0,
  };
  const report = (change: Partial<SearchStatus>) => {
    Object.assign(status, change);
    on.status({ ...status });
  };
  let found: Found[] = [];
  let points: readonly Point[] = [];
  let start: Start | null = null;
  let began = 0;
  /** What is done with the news, and when a round is over. It changes with what the crew is at. */
  let hear: (news: LinkNews, part: number) => void = () => {};
  let over: () => void = () => {};
  const failed = () => report({ phase: "failed" });
  const crew = createCrew<LinkJob, LinkNews>(hire, async () => linker, {
    news: (part, news) => hear(news, part),
    done: () => over(),
    failed,
  });
  const ended = () => (performance.now() - began) / 1000;

  // To these points -----------------------------------------------------------------

  const lead = (start: Start) => {
    const gathering = new Gathering(givenBy(within(points).unit), start.answers.length / WIDE);
    found = [];
    began = performance.now();
    report({ phase: "finding", arrived: 0, counts: NOTHING(), cranks: 0, took: 0 });
    hear = (news) => {
      if (news.type !== "arrived") return;
      const before = found.length;
      const fresh: Arrived[] = [];
      for (const { family, ...arrival } of news.arrivals) {
        const count = gathering.count;
        const z = gathering.take(arrival);
        if (z && family) found.push({ ...family, z });
        if (gathering.count === count) continue;
        const { from } = arrival;
        fresh.push({
          z: arrival.z!,
          from: from === null ? null : start.answers.subarray(from * WIDE, (from + 1) * WIDE),
        });
      }
      const counts = NOTHING().map((_, stage) => found.filter((f) => f.stage >= stage).length);
      const cranks = found.filter(({ forms }) => forms.some(({ kind }) => kind !== "rockers"));
      report({ arrived: gathering.count, counts, cranks: cranks.length });
      on.arrived?.(fresh);
      if (found.length > before) on.found();
    };
    over = () => {
      const errand = gathering.next();
      if (!errand) {
        found.sort((a, b) => b.stage - a.stage || shortest(a) - shortest(b));
        report({ phase: "ready", arrived: gathering.count, took: ended() });
        return on.found();
      }
      crew.start(
        portions(errand.names).map((names) => ({
          type: "find",
          start,
          errand: { ...errand, names },
          points,
        })),
      );
    };
    over();
  };

  // From nothing --------------------------------------------------------------------

  let seed = 0;
  const begin = () => {
    const counting = new Counting(mulberry32(++seed));
    const { answers, known } = counting;
    began = performance.now();
    found = [];
    report({
      phase: "counting",
      arrived: 0,
      known: [...known],
      counts: NOTHING(),
      cranks: 0,
      took: 0,
    });
    on.found();
    on.arrived?.(answers.list.map((z) => ({ z, from: null })));
    const next = () => {
      const sent = [...answers.list];
      const way = counting.way();
      hear = (news, part) => {
        if (news.type !== "back") return;
        on.arrived?.(
          news.back.flatMap(({ from, z }) =>
            answers.put(z).fresh ? [{ z, from: sent[PORTION * part + from] }] : [],
          ),
        );
      };
      crew.start(
        Array.from({ length: Math.ceil(sent.length / PORTION) }, (_, k) => ({
          type: "round",
          answers: all(sent.slice(k * PORTION, (k + 1) * PORTION)),
          way,
        })),
      );
    };
    over = () => {
      counting.close();
      report({ known: [...known], took: ended() });
      if (!counting.over) return next();
      start = counting.start;
      report({ own: true });
      lead(start);
    };
    next();
  };

  let asked = 0;
  return {
    get found() {
      return found;
    },
    stop() {
      asked += 1;
      crew.stop();
    },
    async find(next) {
      const mine = ++asked;
      points = next;
      crew.stop();
      try {
        start ??= await known();
      } catch {
        if (mine === asked) failed();
        return;
      }
      if (mine === asked) lead(start);
    },
    count(next) {
      asked += 1;
      points = next;
      crew.stop();
      begin();
    },
  };
}

/** The longest part of the best machine of a family: what one wants to be short. */
const shortest = ({ forms }: Family) => {
  const good = forms.filter(({ kind }) => kind !== "rockers");
  return Math.min(...(good.length ? good : forms).map(({ longest }) => longest));
};
/** The machine of a family that is shown first: one that can be built, or has a crank, or is short. */
export function bestOf({ forms }: Family): number {
  const worth = ({ built, kind, longest }: Family["forms"][number]) =>
    (built ? 2e9 : kind === "rockers" ? 0 : 1e9) - Math.min(longest, 9e8);
  return forms.reduce((best, form, i) => (worth(form) > worth(forms[best]) ? i : best), 0);
}
