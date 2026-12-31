/**
 * A Surface owns everything a live canvas needs that isn't drawing:
 *
 *   · sizing — CSS size × capped device-pixel-ratio, observed, never polled
 *   · scheduling — one requestAnimationFrame at a time, coalesced wake-ups
 *   · sleeping — off-screen, in a hidden tab, or when the scene says it settled
 *   · preference — prefers-reduced-motion, live; theme changes, live
 *   · measurement — a frame-rate sample every half second
 *   · teardown — every observer and listener is released by `destroy()`
 *
 * Scenes stay pure: they receive a FrameTime and draw. Returning `false` from
 * `frame` puts the loop to sleep until something calls `wake()`.
 */

export interface SurfaceSize {
  /** CSS pixels. */
  width: number;
  height: number;
  /** Device pixels per CSS pixel, after the cap. */
  dpr: number;
}

export interface FrameTime {
  /** rAF timestamp, ms. */
  now: number;
  /** Seconds since the previous frame, clamped so a stalled tab can't explode a simulation. */
  dt: number;
  /** Seconds of *animated* time. Frozen while reduced motion is requested. */
  elapsed: number;
  reduced: boolean;
}

export interface SurfaceOptions {
  /** Draw one frame. Return `false` to sleep until the next `wake()`. */
  frame(time: FrameTime): boolean | void;
  resize?(size: SurfaceSize): void;
  /** Colour tokens changed (theme switch, OS scheme change). */
  theme?(): void;
  /** Frames per second, sampled twice a second while running. */
  stats?(fps: number): void;
  /** Reduced-motion preference changed. */
  motion?(reduced: boolean): void;
  maxDpr?: number;
  /** Fraction of the device resolution to render at, for fill-rate-bound scenes. */
  scale?: number;
}

export interface Surface {
  wake(): void;
  /** Renders at another fraction of the device resolution from now on. */
  rescale(scale: number): void;
  destroy(): void;
  readonly size: SurfaceSize;
  readonly reduced: boolean;
}

const MAX_DT = 1 / 20;

export function createSurface(canvas: HTMLCanvasElement, options: SurfaceOptions): Surface {
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const schemeQuery = matchMedia("(prefers-color-scheme: dark)");

  const size: SurfaceSize = { width: 0, height: 0, dpr: 1 };
  let reduced = motionQuery.matches;
  let visible = false;
  let handle = 0;
  let last = 0;
  let elapsed = 0;
  let frames = 0;
  let sampleStart = 0;
  let alive = true;
  let { scale = 1 } = options;

  const running = () => alive && visible && !document.hidden;

  const loop = (now: number) => {
    handle = 0;
    const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 1 / 60;
    last = now;
    if (!reduced) elapsed += dt;

    const keepGoing = options.frame({ now, dt, elapsed, reduced }) !== false;

    frames += 1;
    if (!sampleStart) sampleStart = now;
    if (now - sampleStart >= 500) {
      options.stats?.(Math.round((frames * 1000) / (now - sampleStart)));
      frames = 0;
      sampleStart = now;
    }

    if (keepGoing && running()) wake();
    else last = sampleStart = frames = 0;
  };

  function wake() {
    if (!handle && running()) handle = requestAnimationFrame(loop);
  }

  const measure = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, options.maxDpr ?? 2) * scale;
    size.width = rect.width;
    size.height = rect.height;
    size.dpr = dpr;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    options.resize?.(size);
    wake();
  };

  const onTheme = () => {
    options.theme?.();
    wake();
  };

  const onMotion = () => {
    reduced = motionQuery.matches;
    options.motion?.(reduced);
    wake();
  };

  const resizeObserver = new ResizeObserver(measure);
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  const themeObserver = new MutationObserver(onTheme);

  resizeObserver.observe(canvas);
  viewObserver.observe(canvas);
  themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  schemeQuery.addEventListener("change", onTheme);
  motionQuery.addEventListener("change", onMotion);
  document.addEventListener("visibilitychange", wake);

  measure();
  options.theme?.();

  return {
    wake,
    rescale(next) {
      scale = next;
      measure();
    },
    size,
    get reduced() {
      return reduced;
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(handle);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onTheme);
      motionQuery.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", wake);
    },
  };
}
