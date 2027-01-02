/**
 * The search for a word's past, as the scene needs it: every letter goes to a worker of its own, and
 * what they find is laid together into one field for each generation. Or a garden is grown.
 */
import { createCrew, createDesk } from "../desk";
import { TALL } from "./eden";
import { sow } from "./letters";
import { plotsOf } from "./past";
import { step, type Field } from "./rule";
import { live, type LifeJob, type LifeNews } from "./work";

/** What is known of the search so far. */
export interface Found {
  phase: "blank" | "looking" | "ready" | "growing" | "proving" | "checking" | "proven" | "failed";
  word: string;
  /** Generations that were found, and that were asked for. */
  far: number;
  wish: number;
  /** Letters, or whatever else can be solved by itself, and those that are done. */
  plots: number;
  done: number;
  conflicts: number;
  /** A letter has no past within its room: all there could be were gone through. */
  none: boolean;
  /** How many patterns become the word, one generation before it: a power of ten. Null if not counted. */
  ways: number | null;
  /** Live cells in the oldest generation, and in the word. */
  first: number;
  cells: number;
  /** Cells that differ from the word once the oldest generation has run forwards. */
  wrong: number;
  /** Milliseconds of searching until the oldest was found. */
  took: number;
  /** Of a garden: in how many ways a past can end where it grows, its size, and its proof. */
  left: number | null;
  size: [width: number, height: number];
  learned: number;
  checked: number;
}

export interface Hearer {
  /** These generations are known now, the first of them so many before the word. */
  line(line: Field[], back: number, heights?: Uint8Array): void;
  status(change: Partial<Found>): void;
  /** The search is over, and the last line was run forwards by the rule. */
  settled(far: number): void;
}

/** Conflicts that a letter may cost for each time it is asked for one more generation. */
const EFFORT = 40_000;
/** Columns kept free for a garden: none of those that are known takes more. */
export const GARDEN = 34;

const alive = ({ cells }: Field) => cells.reduce((sum, on) => sum + on, 0);

/** With `around` cells of room on every side: no generation shown gets out of them. */
export function createSeeker(around: number, hearer: Hearer) {
  const hire = () => new Worker(new URL("./life.worker.ts", import.meta.url), { type: "module" });
  const here = async () => live;
  const failed = () => hearer.status({ phase: "failed" });

  let goal: Field | null = null;
  let plots: ReturnType<typeof plotsOf> = [];
  /** By plot: itself, what became it, what became that. And what it cost, and how many there were. */
  let lines: Field[][] = [];
  let spent: number[] = [];
  let ways: number[] = [];
  let known = { word: "", far: 0, took: 0 };
  /** Which plots are out for work, and since when. */
  let parts: number[] = [];
  let began = 0;
  /** How long this word was looked at, over all its searches, and how often. */
  let sought = 0;
  let turns = 0;
  let over = true;

  /** The whole field, so many generations back, from the plots that are known so far. */
  const back = (far: number): Field => {
    const cells = new Uint8Array(goal!.cells.length);
    plots.forEach(({ x, y, goal: own }, k) =>
      lines[k][far]?.cells.forEach((on, i) => {
        if (on) cells[(y + Math.floor(i / own.width)) * goal!.width + x + (i % own.width)] = 1;
      }),
    );
    return { ...goal!, cells };
  };

  const settle = () => {
    over = true;
    const far = Math.min(...lines.map((line) => line.length - 1));
    const oldest = back(far);
    // What counts is not what was found, but what the rule makes of it.
    const line = [oldest];
    while (line.length <= far) line.push(step(line[line.length - 1]));
    const wrong = line[far].cells.reduce((sum, on, i) => sum + (on === goal!.cells[i] ? 0 : 1), 0);
    hearer.line(line, far);
    sought += performance.now() - began;
    // A search that finds nothing new does not count.
    known = { ...known, far, took: far > known.far ? sought : known.took };
    hearer.status({ phase: "ready", far, wrong, first: alive(oldest), took: known.took });
    hearer.settled(far);
  };

  const crew = createCrew<LifeJob, LifeNews>(hire, here, {
    news(part, news) {
      const k = parts[part];
      if (news.type === "ways") {
        ways[k] = news.ways;
        const all = ways.reduce((sum, one) => sum + Math.log10(one), 0);
        if (ways.filter(Boolean).length === plots.length) hearer.status({ ways: all });
        return;
      }
      if (news.type !== "looking" && news.type !== "past") return;
      const { conflicts, line } = news.type === "past" ? news.past : news;
      spent[k] = conflicts;
      if (line && line.length > lines[k].length) {
        lines[k] = line;
        const far = Math.max(...lines.map(({ length }) => length - 1));
        hearer.line([...Array.from({ length: far }, (_, i) => back(far - i)), goal!], far);
      }
      hearer.status({ conflicts: spent.reduce((a, b) => a + b, 0) });
      if (news.type !== "past") return;
      if (news.past.none) hearer.status({ none: true });
      hearer.status({ done: plots.length - (waiting -= 1) });
      if (!waiting) settle();
    },
    // Everything was said before, but for a word without a letter to look for.
    done: () => void (over || settle()),
    failed,
  });
  /** Plots that have not come back yet. */
  let waiting = 0;

  const desk = createDesk<LifeJob, LifeNews>(hire, here, {
    news(news) {
      if (news.type === "growing") {
        const { width, height } = news.field;
        hearer.line([bed(news.field)], 0, bed(news.heights).cells);
        const phase = news.left ? "growing" : "proving";
        hearer.status({ phase, left: news.left, size: [width, height], cells: alive(news.field) });
      } else if (news.type === "proving") hearer.status({ learned: news.learned });
      else if (news.type === "checking")
        hearer.status({ phase: "checking", checked: news.checked, learned: news.learned });
      else if (news.type === "proven") {
        if (!news.holds) return failed();
        const took = performance.now() - began;
        hearer.status({ phase: "proven", learned: news.learned, checked: news.learned, took });
      }
    },
    failed,
  });
  /**
   * A garden in the middle of its field, which does not move while the garden grows. It grows from
   * the right, so that its slope lies towards the eye: turned round, a garden is as impossible.
   */
  const bed = ({ width, height, cells }: Field): Field => {
    const field = {
      width: GARDEN + 2 * around,
      height: TALL + 2 * around,
      cells: new Uint8Array((GARDEN + 2 * around) * (TALL + 2 * around)),
    };
    const right = around + GARDEN - Math.max(0, Math.round((GARDEN - width) / 2)) - 1;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        field.cells[(around + y) * field.width + right - x] = cells[y * width + x];
    return field;
  };

  const stop = () => {
    crew.stop();
    desk.stop();
  };
  return {
    stop,
    destroy() {
      crew.stop();
      desk.destroy();
    },
    /** Whether this word is the one that is looked at already. */
    knows: (word: string) => goal !== null && known.word === word,
    /** Takes another word, and gives its size without the room around it. */
    take(word: string, fontFamily: string): [width: number, height: number] {
      goal = sow(word, fontFamily, { x: around, y: around });
      plots = plotsOf(goal);
      lines = plots.map((plot) => [plot.goal]);
      spent = plots.map(() => 0);
      ways = plots.map(() => 0);
      known = { word, far: 0, took: 0 };
      turns = sought = 0;
      hearer.line([goal], 0);
      // prettier-ignore
      hearer.status({ word, far: 0, first: 0, cells: alive(goal), wrong: 0, conflicts: 0, took: 0, none: false, ways: null });
      return [goal.width - 2 * around, goal.height - 2 * around];
    },
    /** Looks for so many generations of it. */
    look(wish: number) {
      stop();
      if (!plots.length)
        return hearer.status({ phase: "blank", word: known.word, plots: 0, done: 0 });
      began = performance.now();
      over = false;
      parts = plots.flatMap((_, k) => (lines[k].length <= wish ? [k] : []));
      waiting = parts.length;
      turns += 1;
      // prettier-ignore
      hearer.status({ phase: "looking", wish, plots: plots.length, done: plots.length - waiting });
      crew.start(
        parts.map((k) => ({
          type: "past",
          goal: plots[k].goal,
          far: wish,
          effort: EFFORT * Math.max(1, wish - 3),
          // Another time looks elsewhere.
          seed: 1 + k + 64 * turns,
        })),
      );
    },
    grow(seed: number) {
      stop();
      goal = null;
      began = performance.now();
      hearer.line([bed({ width: 0, height: 0, cells: new Uint8Array(0) })], 0);
      // prettier-ignore
      hearer.status({ phase: "growing", word: "", far: 0, left: null, learned: 0, checked: 0, cells: 0, size: [0, 0] });
      desk.start({ type: "eden", seed });
    },
  };
}
