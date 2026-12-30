import { describe, expect, it, vi } from "vitest";
import { createDesk } from "./desk";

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
const open = (hire: () => Worker) => {
  const news: number[] = [];
  const failed = vi.fn();
  const desk = createDesk<number, number>(hire, async () => counting, {
    news: (n) => news.push(n),
    failed,
  });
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
});
