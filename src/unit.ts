/** What several of the unit tests need. */

/** Runs a generator to its end, and gives what it came to. */
export function finish<Step, Result>(work: Generator<Step, Result>): Result {
  let next = work.next();
  while (!next.done) next = work.next();
  return next.value;
}

/** A turn of the event loop, for whoever waits for a word from this thread. See unit.setup.ts. */
export const breath = () => new Promise<void>((next) => setTimeout(next));

/** The last of what a long work has to say, with a breath now and then on the way. */
export async function patiently<Step>(work: Iterable<Step>, steps = Infinity): Promise<Step> {
  let last: Step | undefined;
  let since = performance.now();
  for (const step of work) {
    last = step;
    if (--steps <= 0) break;
    if (performance.now() - since < 1000) continue;
    await breath();
    since = performance.now();
  }
  return last!;
}

/** A canvas without a picture, for what only asks how large it is and listens to a hand. */
export function canvasOf(width: number, height: number, dpr = 1) {
  return Object.assign(new EventTarget(), {
    width: width * dpr,
    height: height * dpr,
    clientWidth: width,
    clientHeight: height,
    style: {},
    setPointerCapture() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }),
  }) as unknown as HTMLCanvasElement;
}
/** A hand on it, in pixels of the page. */
export const point = (canvas: HTMLCanvasElement, type: string, at: number[], more = {}) =>
  canvas.dispatchEvent(
    Object.assign(new Event(type), {
      ...{ clientX: at[0], clientY: at[1], pointerId: 1, pointerType: "mouse", button: 0 },
      ...more,
    }),
  );
