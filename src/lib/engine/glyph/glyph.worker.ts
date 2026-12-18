/// <reference lib="webworker" />
/**
 * Glyph Suite's render thread. The page hands over an OffscreenCanvas once;
 * from then on simulation and drawing happen here, and the main thread is
 * free to stay at 0 ms of scripting per frame. Messages in are commands;
 * messages out are telemetry, twice a second.
 */
import { GlyphField, type FieldColors, type FieldParams } from "./field";

export type WorkerCommand =
  | {
      type: "init";
      canvas: OffscreenCanvas;
      count: number;
      width: number;
      height: number;
      dpr: number;
    }
  | { type: "resize"; width: number; height: number; dpr: number }
  | { type: "targets"; points: Float32Array }
  | { type: "params"; params: FieldParams; reduced: boolean }
  | { type: "colors"; colors: FieldColors }
  | { type: "pointer"; x: number; y: number; active: boolean }
  | { type: "running"; running: boolean };

export type WorkerTelemetry = { type: "stats"; fps: number; simMs: number; settled: boolean };

const scope = self as unknown as DedicatedWorkerGlobalScope;

let field: GlyphField | null = null;
let canvas: OffscreenCanvas | null = null;
let ctx: OffscreenCanvasRenderingContext2D | null = null;
let dpr = 1;
let params: FieldParams = { tension: 30, turbulence: 0.4, damping: 0.08 };
let reduced = false;
let colors: FieldColors = { bg: "#f5f5f6", ink: "#0b0b0c", accent: "#2450e6" };
let running = true;
let handle = 0;
let last = 0;
let frames = 0;
let simTotal = 0;
let sampleStart = 0;
let settled = false;

const schedule =
  typeof scope.requestAnimationFrame === "function"
    ? (fn: (t: number) => void) => scope.requestAnimationFrame(fn)
    : (fn: (t: number) => void) => setTimeout(() => fn(performance.now()), 16) as unknown as number;

function frame(now: number) {
  handle = 0;
  if (!field || !ctx) return;
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;

  const t0 = performance.now();
  const energy = field.step(dt, params, reduced);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  field.draw(ctx, colors, 1.6);
  simTotal += performance.now() - t0;
  frames += 1;

  settled = reduced && energy < 0.5 && !field.pointer.active;
  if (!sampleStart) sampleStart = now;
  if (now - sampleStart >= 500) {
    scope.postMessage({
      type: "stats",
      fps: Math.round((frames * 1000) / (now - sampleStart)),
      simMs: simTotal / frames,
      settled,
    } satisfies WorkerTelemetry);
    frames = 0;
    simTotal = 0;
    sampleStart = now;
  }

  if (running && !settled) wake();
  else last = sampleStart = frames = 0;
}

function wake() {
  if (!handle && running) handle = schedule(frame);
}

function size(width: number, height: number) {
  if (!canvas || !field) return;
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  field.resize(width, height);
}

scope.onmessage = ({ data }: MessageEvent<WorkerCommand>) => {
  switch (data.type) {
    case "init":
      canvas = data.canvas;
      ctx = canvas.getContext("2d", { alpha: false });
      dpr = data.dpr;
      field = new GlyphField(data.count);
      field.width = data.width;
      field.height = data.height;
      field.scatter(Math.random);
      size(data.width, data.height);
      break;
    case "resize":
      dpr = data.dpr;
      size(data.width, data.height);
      break;
    case "targets":
      field?.setTargets(data.points);
      break;
    case "params":
      params = data.params;
      reduced = data.reduced;
      break;
    case "colors":
      colors = data.colors;
      break;
    case "pointer":
      if (field) field.pointer = { x: data.x, y: data.y, active: data.active };
      break;
    case "running":
      running = data.running;
      break;
  }
  settled = false;
  wake();
};
