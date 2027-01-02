/**
 * How finely the light is drawn. A GPU that cannot keep up takes the next line of the table, a
 * processor in its place the last. When nothing moves it is drawn once as finely as can be.
 */

/** The net's mesh in cells, rays to a pixel, and how much coarser the picture is than the stage. */
const DETAIL = [
  { stride: 1, rays: 4, coarser: 1 },
  { stride: 2, rays: 1, coarser: 1 },
  { stride: 4, rays: 1, coarser: 3 },
];
const LAST = DETAIL.length - 1;
/** Frames in a second below which it is too much. */
const SMOOTH = 30;
/** Milliseconds for one frame that no GPU would need. */
const NO_GPU = 90;
/** Milliseconds of rest before the fine picture. */
const REST = 400;

/** `again` asks for another frame. */
export function createDetail(again: () => void) {
  let level = 0;
  /** The level to go back to after one finer frame, or 0. */
  let back = 0;
  let slow = false;
  let frames = 0;
  let resting = 0;
  return {
    get now() {
      return DETAIL[level];
    },
    renew() {
      if (!slow) level = 0;
    },
    /** So many frames in a second while something moves. */
    paced(fps: number) {
      if (fps < SMOOTH && level < LAST) level += 1;
    },
    /** The first frame also pays for the shaders. The second tells whether a GPU is at work here. */
    get measuring() {
      return frames < 2;
    },
    /** Such a frame, waited out to its last pixel, took so many milliseconds. */
    measured(took: number) {
      frames += 1;
      if (frames < 2 || took <= NO_GPU) return;
      level = LAST;
      slow = true;
    },
    rest(moving: boolean) {
      clearTimeout(resting);
      if (!moving && level > 0 && !slow)
        resting = window.setTimeout(() => {
          [back, level] = [level, 0];
          again();
        }, REST);
      else if (back) [level, back] = [back, 0];
    },
    stop: () => clearTimeout(resting),
  };
}
