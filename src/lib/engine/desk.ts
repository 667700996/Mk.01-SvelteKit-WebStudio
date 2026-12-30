/**
 * A desk for heavy sums: one job at a time, off the main thread.
 *
 * A job is a generator, so its answer arrives in instalments. Only the newest
 * job matters: a worker still busy with an old one is let go, not waited for.
 * Where no worker can start, the same generator runs here, and the page gets a
 * turn between two instalments.
 */
export interface DeskEvents<News> {
  news(news: News): void;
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
        if (done) return;
        on.news(value);
      }
    } catch (error) {
      if (mine === id) on.failed(String(error));
    }
  };

  const start = (job: Job) => {
    const mine = ++id;
    if (busy) fire();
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
  scope.onmessage = ({ data: { id, job } }) => {
    try {
      for (const news of work(job)) scope.postMessage({ id, news }, parts(news));
      scope.postMessage({ id, done: true });
    } catch (error) {
      scope.postMessage({ id, failed: String(error) });
    }
  };
}
