/// <reference lib="webworker" />
/**
 * Solves the drum equation off the main thread, one letter at a time, so the
 * first can be struck while the last is still being worked out.
 */
import { solveSkins, type Skin, type SkinJob } from "./skins";

export type DrumCommand = { id: number; job: SkinJob };
export type DrumReply =
  | { type: "skin"; id: number; skin: Skin }
  | { type: "done"; id: number }
  | { type: "failed"; id: number; reason: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;

scope.onmessage = ({ data: { id, job } }: MessageEvent<DrumCommand>) => {
  try {
    for (const skin of solveSkins(job))
      scope.postMessage({ type: "skin", id, skin } satisfies DrumReply, [
        skin.cells.buffer,
        skin.shapes.buffer,
        skin.values.buffer,
      ]);
    scope.postMessage({ type: "done", id } satisfies DrumReply);
  } catch (error) {
    scope.postMessage({ type: "failed", id, reason: String(error) } satisfies DrumReply);
  }
};
