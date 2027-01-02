/**
 * The workers that have the letters. Whoever casts a letter keeps it, for only he knows how it was
 * made and how it moves. Each does one job after the other, and the newest word is the one that counts.
 */
import { createDesk, type Desk } from "../desk";
import type { Piece } from "./letters";
import { gelWork, type GelJob, type GelNews } from "./work";

interface Hand {
  desk: Desk<GelJob>;
  jobs: GelJob[];
  busy: boolean;
  pieces: number[];
}

/** How long its outline is, which tells how much work there is in a letter. */
const around = ({ outline }: Piece) =>
  outline.reduce(
    (sum, loop) =>
      loop.reduce((own, [x, y], i) => {
        const [u, v] = loop[(i + 1) % loop.length];
        return own + Math.hypot(u - x, v - y);
      }, sum),
    0,
  );

/** Which pieces each of so many workers gets: the largest first, and each to whoever has the least to do. */
export function shared(pieces: readonly Piece[], many: number): number[][] {
  const shares = Array.from({ length: many }, () => ({ work: 0, pieces: [] as number[] }));
  pieces
    .map((from, piece) => ({ piece, size: around(from) }))
    .toSorted((a, b) => b.size - a.size)
    .forEach(({ piece, size }) => {
      const least = shares.reduce((best, one) => (one.work < best.work ? one : best));
      least.work += size;
      least.pieces.push(piece);
    });
  return shares.map(({ pieces }) => pieces);
}

export function createWorkers(
  hire: () => Worker,
  on: {
    news(news: GelNews): void;
    done(): void;
    failed(reason: string): void;
  },
) {
  const most = Math.max(1, (navigator.hardwareConcurrency || 2) - 1);
  const workers: Hand[] = [];

  const send = (worker: Hand) => {
    if (worker.busy || !worker.jobs.length) return;
    worker.busy = true;
    worker.desk.start(worker.jobs.shift()!);
  };
  const hireOne = () => {
    const worker: Hand = {
      desk: createDesk<GelJob, GelNews>(
        hire,
        async () => gelWork,
        {
          news: on.news,
          done() {
            worker.busy = false;
            send(worker);
            on.done();
          },
          failed: on.failed,
        },
        true,
      ),
      jobs: [],
      busy: false,
      pieces: [],
    };
    workers.push(worker);
  };
  return {
    get busy() {
      return workers.some(({ busy }) => busy);
    },
    /** Shares these out to be cast, and forgets all others. */
    cast(pieces: readonly Piece[], kPa: number) {
      while (workers.length < Math.min(most, pieces.length)) hireOne();
      const shares = shared(pieces, workers.length);
      workers.forEach((worker, i) => {
        // Whatever it is at is for another word.
        if (worker.busy) worker.desk.stop();
        worker.pieces = shares[i];
        worker.jobs = shares[i].map((piece) => ({ type: "cast", piece, from: pieces[piece], kPa }));
        worker.busy = false;
        send(worker);
      });
    },
    /** The same job for all, at once: what a worker is at comes to nothing. */
    interrupt(job: GelJob) {
      for (const worker of workers) {
        [worker.jobs, worker.busy] = [[], true];
        worker.desk.start(job);
      }
    },
    /** A job for each that has any of these pieces, after all the others. Says how many there are. */
    give(able: (piece: number) => boolean, jobFor: (pieces: number[]) => GelJob) {
      const asked = workers.filter((worker) => worker.pieces.some(able));
      for (const worker of asked) {
        worker.jobs.push(jobFor(worker.pieces.filter(able)));
        send(worker);
      }
      return asked.length;
    },
    destroy() {
      for (const { desk } of workers) desk.destroy();
    },
  };
}
