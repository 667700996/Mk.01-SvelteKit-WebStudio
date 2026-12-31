/**
 * The main-thread half of Glyph Suite. It owns what only the page can do —
 * read the loaded web fonts, rasterise the word, observe size, visibility,
 * theme and pointer — and forwards it to the render thread. Where
 * OffscreenCanvas isn't available, the very same field runs here instead.
 */
import { mulberry32 } from "../random";
import { createSurface } from "../surface";
import { GlyphField, sampleText, type FieldColors, type FieldParams } from "./field";
import type { WorkerCommand, WorkerTelemetry } from "./glyph.worker";
import { typeReady } from "../word";

export interface GlyphOptions {
  text: string;
  weight: number;
  params: FieldParams;
  onStats?: (stats: { fps: number; simMs: number; thread: "worker" | "main" }) => void;
}

export interface GlyphHost {
  readonly thread: "worker" | "main";
  setText(text: string, weight: number): void;
  setParams(params: FieldParams): void;
  destroy(): void;
}

const tokens = (el: Element): FieldColors => {
  const style = getComputedStyle(el);
  return {
    bg: style.getPropertyValue("--bg-raised").trim() || "#f5f5f6",
    ink: style.getPropertyValue("--fg").trim() || "#0b0b0c",
    accent: style.getPropertyValue("--accent").trim() || "#2450e6",
  };
};

export function createGlyphHost(canvas: HTMLCanvasElement, options: GlyphOptions): GlyphHost {
  const random = mulberry32(0x61797068);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const font = getComputedStyle(canvas).fontFamily;
  const count = matchMedia("(max-width: 48rem)").matches ? 5000 : 9000;
  let { text, weight, params } = options;
  let width = 0;
  let height = 0;

  const offscreen = typeof canvas.transferControlToOffscreen === "function";
  const thread: "worker" | "main" = offscreen ? "worker" : "main";

  // Worker path ---------------------------------------------------------------
  let worker: Worker | null = null;
  const send = (command: WorkerCommand, transfer: Transferable[] = []) =>
    worker?.postMessage(command, transfer);

  // Main-thread path ----------------------------------------------------------
  let field: GlyphField | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let colors = tokens(canvas);
  let alive = true;
  let surface: ReturnType<typeof createSurface> | null = null;

  const retarget = () => {
    void typeReady(canvas, text, weight, Infinity).then((late) => late && alive && retarget());
    if (!width || !height) return;
    const points = sampleText(text, width, height, { font, weight, budget: count * 0.9, random });
    if (worker) send({ type: "targets", points }, [points.buffer]);
    else field?.setTargets(points);
    surface?.wake();
  };

  const rect = () => canvas.getBoundingClientRect();
  const dpr = () => Math.min(devicePixelRatio || 1, 2);

  if (offscreen) {
    const box = rect();
    width = box.width;
    height = box.height;
    const transferred = canvas.transferControlToOffscreen();
    worker = new Worker(new URL("./glyph.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<WorkerTelemetry>) => {
      options.onStats?.({ fps: data.fps, simMs: data.simMs, thread });
    };
    send({ type: "init", canvas: transferred, count, width, height, dpr: dpr() }, [transferred]);
    send({ type: "colors", colors });
    send({ type: "params", params, reduced: motion.matches });
    retarget();
  } else {
    field = new GlyphField(count);
    ctx = canvas.getContext("2d", { alpha: false });
    let simMs = 0;
    surface = createSurface(canvas, {
      resize(size) {
        width = size.width;
        height = size.height;
        if (field!.width === 1) {
          field!.width = width;
          field!.height = height;
          field!.scatter(random);
        } else field!.resize(width, height);
        retarget();
      },
      theme() {
        colors = tokens(canvas);
      },
      stats(fps) {
        options.onStats?.({ fps, simMs, thread });
      },
      frame({ dt, reduced }) {
        const t0 = performance.now();
        const energy = field!.step(dt, params, reduced);
        ctx!.setTransform(surface!.size.dpr, 0, 0, surface!.size.dpr, 0, 0);
        field!.draw(ctx!, colors, 1.6);
        simMs = performance.now() - t0;
        return !(reduced && energy < 0.5 && !field!.pointer.active);
      },
    });
  }

  // Observers that the worker path needs from the page -------------------------
  const resizeObserver = new ResizeObserver(() => {
    if (!worker) return;
    const box = rect();
    if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
    width = box.width;
    height = box.height;
    send({ type: "resize", width, height, dpr: dpr() });
    retarget();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    send({ type: "running", running: entry.isIntersecting && !document.hidden });
  });
  const onHidden = () => send({ type: "running", running: !document.hidden });
  const onTheme = () => {
    colors = tokens(canvas);
    send({ type: "colors", colors });
    surface?.wake();
  };
  const onMotion = () => send({ type: "params", params, reduced: motion.matches });
  const themeObserver = new MutationObserver(onTheme);
  const scheme = matchMedia("(prefers-color-scheme: dark)");

  if (worker) {
    resizeObserver.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener("visibilitychange", onHidden);
    motion.addEventListener("change", onMotion);
  }
  themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  scheme.addEventListener("change", onTheme);

  const pointer = (event: PointerEvent, active: boolean) => {
    const box = rect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (worker) send({ type: "pointer", x, y, active });
    else if (field) field.pointer = { x, y, active };
    surface?.wake();
  };
  const onMove = (event: PointerEvent) =>
    pointer(event, event.pointerType !== "touch" || event.pressure > 0);
  const onLeave = (event: PointerEvent) => pointer(event, false);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerup", onLeave);

  return {
    thread,
    setText(nextText, nextWeight) {
      text = nextText;
      weight = nextWeight;
      retarget();
    },
    setParams(next) {
      params = next;
      send({ type: "params", params, reduced: motion.matches });
      surface?.wake();
    },
    destroy() {
      alive = false;
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onLeave);
      resizeObserver.disconnect();
      visibility.disconnect();
      themeObserver.disconnect();
      scheme.removeEventListener("change", onTheme);
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onHidden);
      worker?.terminate();
      surface?.destroy();
    },
  };
}
