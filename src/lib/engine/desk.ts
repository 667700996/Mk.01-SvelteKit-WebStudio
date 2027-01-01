/**
 * A desk for heavy sums: one job at a time, off the main thread.
 *
 * A job is a generator, so its answer arrives in instalments. Only the newest
 * job matters: a worker still busy with an old one is let go, not waited for.
 * One whose instalments are short may stay instead, with all that it remembers:
 * between two of them it looks for a newer job.
 *
 * Where no worker can start, the same generator runs here, and the page gets a
 * turn between two instalments.
 */
export interface DeskEvents<News> {
  news(news: News): void;
  /** The job has no more to say. */
  done?(): void;
  failed(reason: string): void;
}

export interface Desk<Job> {
  start(job: Job): void;
  /** Forgets the job in hand. */
  stop(): void;
  readonly thread: "worker" | "main";
  destroy(): void;
}

type Reply<News> = { id: number } & ({ news: News } | { done: true } | { failed: string });

export function createDesk<Job, News>(
  hire: () => Worker,
  here: () => Promise<(job: Job) => Iterable<News>>,
  on: DeskEvents<News>,
  /** Do not let a busy worker go: its instalments are short, or it knows something. */
  stays = false,
): Desk<Job> {
  let worker: Worker | null = null;
  let able = true;
  let busy = false;
  let id = 0;

  const fire = () => {
    worker?.terminate();
    worker = null;
    busy = false;
  };

  const onThisThread = async (mine: number, job: Job) => {
    try {
      const work = (await here())(job)[Symbol.iterator]();
      for (;;) {
        await new Promise((turn) => setTimeout(turn));
        if (mine !== id) return;
        const { value, done } = work.next();
        if (done) return on.done?.();
        on.news(value);
      }
    } catch (error) {
      if (mine === id) on.failed(String(error));
    }
  };

  const start = (job: Job) => {
    const mine = ++id;
    if (busy && !stays) fire();
    if (able && !worker) {
      try {
        worker = hire();
      } catch {
        able = false;
      }
    }
    if (!worker) return void onThisThread(mine, job);
    worker.onmessage = ({ data }: MessageEvent<Reply<News>>) => {
      if (data.id !== id) return;
      if ("news" in data) return on.news(data.news);
      busy = false;
      if ("failed" in data) on.failed(data.failed);
      else on.done?.();
    };
    // A worker that cannot start says nothing more. This thread takes over.
    worker.onerror = () => {
      fire();
      able = false;
      if (mine === id) start(job);
    };
    busy = true;
    worker.postMessage({ id: mine, job });
  };

  return {
    start,
    stop() {
      id += 1;
      if (busy) fire();
    },
    get thread() {
      return able ? "worker" : "main";
    },
    destroy() {
      id += 1;
      fire();
    },
  };
}

export interface CrewEvents<News> {
  news(part: number, news: News): void;
  /** One part came to nothing. Without this, the whole job has failed with it. */
  nothing?(part: number): void;
  /** Every part has said its last word. */
  done(): void;
  failed(reason: string): void;
}
export interface Crew<Part> {
  start(parts: Part[]): void;
  stop(): void;
}

/** Leaves one core to the page. */
const hands = () => Math.max(1, (navigator.hardwareConcurrency || 2) - 1);

/**
 * Several desks for a job in parts that do not wait for each other. Each desk takes the next part
 * when it is done with one. They are hired for the job, and go when there is no more to do.
 */
export function createCrew<Part, News>(
  hire: () => Worker,
  here: () => Promise<(part: Part) => Iterable<News>>,
  on: CrewEvents<News>,
): Crew<Part> {
  let desks: Desk<Part>[] = [];
  const stop = () => {
    for (const desk of desks) desk.destroy();
    desks = [];
  };
  return {
    stop,
    start(parts) {
      stop();
      let [next, left] = [0, parts.length];
      if (!left) return on.done();
      const crew: Desk<Part>[] = [];
      desks = crew;
      for (let n = Math.min(hands(), parts.length); n > 0; n--) {
        let part = 0;
        const take = () => {
          part = next++;
          if (part < parts.length) desk.start(parts[part]);
          else desk.destroy();
        };
        const done = () => {
          left -= 1;
          take();
          if (!left) on.done();
        };
        const desk = createDesk<Part, News>(hire, here, {
          news: (news) => on.news(part, news),
          done,
          failed(reason) {
            if (on.nothing) {
              on.nothing(part);
              return done();
            }
            stop();
            on.failed(reason);
          },
        });
        crew.push(desk);
        take();
      }
    },
  };
}

/** The other side of the desk: call it once, at the top of a worker. */
export function serve<Job, News>(
  work: (job: Job) => Iterable<News>,
  /** What to hand over instead of copying. */
  parts: (news: News) => Transferable[] = () => [],
) {
  const scope = self as unknown as {
    onmessage: (event: MessageEvent<{ id: number; job: Job }>) => void;
    postMessage(reply: Reply<News>, transfer?: Transferable[]): void;
  };
  let newest = 0;
  // A message to itself comes back after any that is waiting, and sooner than a timer.
  const { port1, port2 } = new MessageChannel();
  const waiting: (() => void)[] = [];
  port1.onmessage = () => waiting.shift()?.();
  const turn = () =>
    new Promise<void>((resolve) => {
      waiting.push(resolve);
      port2.postMessage(0);
    });
  scope.onmessage = async ({ data: { id, job } }) => {
    newest = id;
    try {
      for (const news of work(job)) {
        scope.postMessage({ id, news }, parts(news));
        await turn();
        if (id !== newest) return;
      }
      scope.postMessage({ id, done: true });
    } catch (error) {
      scope.postMessage({ id, failed: String(error) });
    }
  };
}
