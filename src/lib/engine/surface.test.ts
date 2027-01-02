import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createSurface } from "./surface";

/** A page that does nothing by itself: the tests say what it sees, and when a frame is due. */
let see: (...views: boolean[]) => void;
let due: FrameRequestCallback | null;

beforeEach(() => {
  due = null;
  const silent = class {
    observe() {}
    disconnect() {}
  };
  const query = { matches: false, addEventListener() {}, removeEventListener() {} };
  vi.stubGlobal("ResizeObserver", silent);
  vi.stubGlobal("MutationObserver", silent);
  vi.stubGlobal(
    "IntersectionObserver",
    class extends silent {
      constructor(hear: (entries: { isIntersecting: boolean }[]) => void) {
        super();
        see = (...views) => hear(views.map((isIntersecting) => ({ isIntersecting })));
      }
    },
  );
  vi.stubGlobal("matchMedia", () => query);
  vi.stubGlobal("devicePixelRatio", 3);
  vi.stubGlobal("document", { ...query, hidden: false, documentElement: {} });
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => ((due = frame), 1));
  vi.stubGlobal("cancelAnimationFrame", () => (due = null));
});
afterEach(() => void vi.unstubAllGlobals());

const canvasOf = (width: number, height: number) =>
  ({ getBoundingClientRect: () => ({ width, height }) }) as unknown as HTMLCanvasElement;
const pass = (now: number) => {
  const frame = due;
  due = null;
  frame?.(now);
};

it("draws only while it is seen, and believes the last of several changes", () => {
  const frame = vi.fn();
  createSurface(canvasOf(100, 50), { frame });
  expect(due).toBeNull();
  see(false, true);
  pass(16);
  expect(frame).toHaveBeenCalledTimes(1);
  expect(due).not.toBeNull();
  see(true, false);
  pass(32);
  expect(due).toBeNull();
});

it("sleeps when the scene has settled, and wakes up without a jump in time", () => {
  const steps: number[] = [];
  const surface = createSurface(canvasOf(100, 50), {
    frame({ dt }) {
      steps.push(dt);
      return steps.length !== 2;
    },
  });
  see(true);
  pass(1000);
  pass(1010);
  expect(due).toBeNull();
  surface.wake();
  pass(9000);
  // A tab that stood still for a while does not make up for it in one step.
  pass(9900);
  expect(steps).toEqual([1 / 60, 0.01, 1 / 60, 1 / 20]);
  surface.destroy();
  surface.wake();
  expect(due).toBeNull();
});

it("is as fine as the screen, up to a limit, and coarser where a scene asks for it", () => {
  const canvas = canvasOf(100, 50);
  const surface = createSurface(canvas, { frame: () => false, maxDpr: 2 });
  expect([canvas.width, canvas.height]).toEqual([200, 100]);
  surface.rescale(0.5);
  expect(canvas.width).toBe(100);
  expect(surface.size).toEqual({ width: 100, height: 50, dpr: 1 });
});
