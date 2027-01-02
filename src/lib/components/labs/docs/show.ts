/**
 * What the lab shows by itself: `pull` gets what the answer should be at each moment, `done` comes
 * last.
 */

/** ms before it starts, on the way down, at the goal, and on the way back. */
const [WAIT, DOWN, THERE, BACK] = [1100, 2400, 2000, 1500];
/** The goal, as a share of what the answer was. */
const GOAL = 0.7;
/** ms that one frame counts for at most, so that a page that was hidden goes on where it was. */
const FRAME = 50;

const ease = (t: number) => t * t * (3 - 2 * t);

/** How far down it is at a moment, from 0 to 1. Null once it is over. */
function depth(ms: number): number | null {
  const on = ms - WAIT;
  if (on < DOWN) return ease(Math.max(0, on) / DOWN);
  if (on < DOWN + THERE) return 1;
  const back = on - DOWN - THERE;
  return back < BACK ? 1 - ease(back / BACK) : null;
}

export function showPull(from: number, pull: (want: number) => void, done: () => void) {
  let ms = 0;
  let last = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    ms += Math.min(FRAME, now - last);
    last = now;
    const at = depth(ms);
    if (at === null) return done();
    if (at) pull(from * GOAL ** at);
    frame = requestAnimationFrame(tick);
  });
  return () => cancelAnimationFrame(frame);
}
