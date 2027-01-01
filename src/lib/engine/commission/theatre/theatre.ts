/** The page's side of a play. All of the drawing is done elsewhere, if the browser can. */
import type { Order, Report } from "./director";

export interface Theatre {
  order(order: Exclude<Order, { type: "stage" }>): void;
  close(): void;
}

/** Null where the browser lets nobody work beside the page. */
function hired(hire: () => Worker) {
  try {
    return hire();
  } catch {
    return null;
  }
}

export function openTheatre(
  canvas: HTMLCanvasElement,
  hire: () => Worker,
  hear: (report: Report) => void,
): Theatre {
  const worker = "transferControlToOffscreen" in canvas && hired(hire);
  if (worker) {
    worker.onmessage = ({ data }: MessageEvent<Report>) => hear(data);
    worker.onerror = () => hear({ type: "failed" });
    const stage = canvas.transferControlToOffscreen();
    worker.postMessage({ type: "stage", canvas: stage } satisfies Order, [stage]);
    return { order: (order) => worker.postMessage(order), close: () => worker.terminate() };
  }
  // Here nobody else can draw on it.
  let [open, waiting] = [true, [] as Order[]];
  let order = (one: Order): void => void waiting.push(one);
  let stop = () => {};
  import("./director").then(
    ({ createDirector }) => {
      if (!open) return;
      const director = createDirector(hear);
      [order, stop] = [director.order, director.stop];
      for (const one of [{ type: "stage", canvas } as Order, ...waiting]) order(one);
      waiting = [];
    },
    () => hear({ type: "failed" }),
  );
  return {
    order: (one) => order(one),
    close() {
      open = false;
      stop();
    },
  };
}
