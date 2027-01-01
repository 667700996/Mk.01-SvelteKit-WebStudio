import { describe, expect, it, vi } from "vitest";
import { createCrew, createDesk, serve } from "./desk";

type Message = { id: number; job: number };

/** A worker that answers only when told to. */
class Clerk {
  static all: Clerk[] = [];
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  terminated = false;
  posted: Message[] = [];
  constructor() {
    Clerk.all.push(this);
  }
  postMessage(message: Message) {
    this.posted.push(message);
  }
  terminate() {
    this.terminated = true;
  }
  say(data: object) {
    this.onmessage?.({ data } as MessageEvent);
  }
}
const counting = function* (job: number) {
  for (let i = 0; i < 3; i++) yield job * 10 + i;
};
const open = (hire: () => Worker, stays = false) => {
  const news: number[] = [];
  const failed = vi.fn();
  const on = { news: (n: number) => news.push(n), failed };
  const desk = createDesk<number, number>(hire, async () => counting, on, stays);
  return { desk, news, failed };
};

describe("the desk", () => {
  it("lets a busy worker go when a newer job arrives, and keeps an idle one", () => {
    Clerk.all = [];
    const { desk, news } = open(() => new Clerk() as unknown as Worker);
    desk.start(1);
    desk.start(2);
    const [first, second] = Clerk.all;
    expect(first.terminated).toBe(true);
    first.say({ id: 1, news: 10 });
    second.say({ id: 2, news: 20 });
    second.say({ id: 2, done: true });
    desk.start(3);
    expect(Clerk.all).toHaveLength(2);
    expect(second.posted).toEqual([
      { id: 2, job: 2 },
      { id: 3, job: 3 },
    ]);
    expect(news).toEqual([20]);
  });

  it("does the job itself when no worker can start, or one dies at the start", async () => {
    const none = open(() => {
      throw new Error("blocked");
    });
    none.desk.start(1);
    await vi.waitFor(() => expect(none.news).toEqual([10, 11, 12]));
    expect(none.desk.thread).toBe("main");

    Clerk.all = [];
    const dying = open(() => new Clerk() as unknown as Worker);
    dying.desk.start(4);
    Clerk.all[0].onerror?.();
    await vi.waitFor(() => expect(dying.news).toEqual([40, 41, 42]));
  });

  it("forgets a job that is stopped", async () => {
    const { desk, news } = open(() => {
      throw new Error("blocked");
    });
    desk.start(1);
    desk.stop();
    await new Promise((turn) => setTimeout(turn, 20));
    expect(news).toEqual([]);
  });

  it("keeps a busy worker that may stay, and hears only the newest job", () => {
    Clerk.all = [];
    const { desk, news } = open(() => new Clerk() as unknown as Worker, true);
    desk.start(1);
    desk.start(2);
    const [only, ...others] = Clerk.all;
    expect(others).toEqual([]);
    expect(only.terminated).toBe(false);
    only.say({ id: 1, news: 10 });
    only.say({ id: 2, news: 20 });
    expect(news).toEqual([20]);
    desk.stop();
    expect(only.terminated).toBe(true);
  });
});

describe("a crew", () => {
  const gather = (hire: () => Worker) => {
    const news: [number, number][] = [];
    const [done, failed] = [vi.fn(), vi.fn()];
    const on = { news: (part: number, n: number) => news.push([part, n]), done, failed };
    return { crew: createCrew<number, number>(hire, async () => counting, on), news, done, failed };
  };
  const cores = (hardwareConcurrency: number) =>
    vi.stubGlobal("navigator", { hardwareConcurrency });

  it("shares the parts out, one core short, and says when the last is done", () => {
    cores(3);
    Clerk.all = [];
    const { crew, news, done } = gather(() => new Clerk() as unknown as Worker);
    crew.start([7, 8, 9]);
    expect(Clerk.all.map(({ posted }) => posted[0].job)).toEqual([7, 8]);
    Clerk.all[1].say({ id: 1, news: 80 });
    Clerk.all[1].say({ id: 1, done: true });
    expect(Clerk.all[1].posted[1].job).toBe(9);
    Clerk.all[1].say({ id: 2, news: 90 });
    Clerk.all[1].say({ id: 2, done: true });
    // Nothing is left to do for this one.
    expect(Clerk.all[1].terminated).toBe(true);
    expect(done).not.toHaveBeenCalled();
    Clerk.all[0].say({ id: 1, news: 70 });
    Clerk.all[0].say({ id: 1, done: true });
    expect(done).toHaveBeenCalledOnce();
    expect(news).toEqual([
      [1, 80],
      [2, 90],
      [0, 70],
    ]);
    vi.unstubAllGlobals();
  });

  it("lets everybody go when it is stopped, given a new job, or let down by one", () => {
    cores(9);
    Clerk.all = [];
    const { crew, news, failed } = gather(() => new Clerk() as unknown as Worker);
    crew.start([1, 2]);
    crew.start([3, 4]);
    const [a, b, c, d] = Clerk.all;
    expect([a, b, c, d].map(({ terminated }) => terminated)).toEqual([true, true, false, false]);
    a.say({ id: 1, news: 10 });
    c.say({ id: 1, failed: "no" });
    expect([c, d].map(({ terminated }) => terminated)).toEqual([true, true]);
    d.say({ id: 1, news: 40 });
    expect(failed).toHaveBeenCalledOnce();
    expect(news).toEqual([]);
    vi.unstubAllGlobals();
  });

  it("goes on with the others where nothing may come of one", () => {
    cores(2);
    Clerk.all = [];
    const news: [number, number][] = [];
    const [done, failed, nothing] = [vi.fn(), vi.fn(), vi.fn()];
    const crew = createCrew<number, number>(
      () => new Clerk() as unknown as Worker,
      async () => counting,
      { news: (part, n) => news.push([part, n]), done, failed, nothing },
    );
    crew.start([1, 2, 3]);
    const [only] = Clerk.all;
    only.say({ id: 1, news: 10 });
    only.say({ id: 1, done: true });
    only.say({ id: 2, failed: "no" });
    expect(nothing.mock.calls).toEqual([[1]]);
    expect(done).not.toHaveBeenCalled();
    // The next part is taken up all the same, by this worker or by a new one.
    const last = Clerk.all.at(-1)!;
    const { id, job } = last.posted.at(-1)!;
    expect(job).toBe(3);
    last.say({ id, news: 30 });
    last.say({ id, done: true });
    expect(done).toHaveBeenCalledOnce();
    expect(failed).not.toHaveBeenCalled();
    expect(news).toEqual([
      [0, 10],
      [2, 30],
    ]);
    vi.unstubAllGlobals();
  });

  it("does all of it here when no worker can start", async () => {
    const { crew, news, done } = gather(() => {
      throw new Error("blocked");
    });
    crew.start([1, 2]);
    await vi.waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(news.map(([, n]) => n).sort((a, b) => a - b)).toEqual([10, 11, 12, 20, 21, 22]);
  });
});

describe("the worker's side", () => {
  it("drops a job as soon as a newer one waits, and says what went wrong", async () => {
    const said: object[] = [];
    const scope = {
      onmessage: null as unknown as (event: object) => void,
      postMessage: (reply: object) => said.push(reply),
    };
    vi.stubGlobal("self", scope);
    let steps = 0;
    serve(function* (job: number) {
      if (job < 0) throw new Error("no such job");
      for (let i = 0; i < 1000 / job; i++) {
        steps += 1;
        yield job * 10 + i;
      }
    });
    scope.onmessage({ data: { id: 1, job: 1 } });
    scope.onmessage({ data: { id: 2, job: 500 } });
    await vi.waitFor(() => expect(said).toContainEqual({ id: 2, done: true }));
    // Time enough for the old job to run to its end, if it were still running.
    await new Promise((turn) => setTimeout(turn, 60));
    expect(said).not.toContainEqual({ id: 1, done: true });
    expect(steps).toBeLessThan(10);
    scope.onmessage({ data: { id: 3, job: -1 } });
    await vi.waitFor(() => expect(said).toContainEqual({ id: 3, failed: "Error: no such job" }));
    vi.unstubAllGlobals();
  });
});
