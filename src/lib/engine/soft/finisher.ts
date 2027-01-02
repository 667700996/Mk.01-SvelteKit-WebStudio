/** Works out a mould that is to be saved once more, and finer. Only the newest wish counts. */
import { createDesk, type Desk } from "../desk";
import type { Piece } from "./letters";
import { mouldOf } from "./mould";
import { type GelJob, type GelNews, gelWork } from "./work";

/** A mould as an STL file, and for which gel it is. */
export interface Saved {
  file: ArrayBuffer;
  kPa: number;
}

export function createFinisher(hire: () => Worker) {
  let desk: Desk<GelJob> | null = null;
  /** Tells whoever waits for it that nothing will come. */
  let giveUp: (() => void) | null = null;
  const dismiss = () => {
    desk?.destroy();
    giveUp?.();
  };
  return {
    /** Nothing, if that fails or if somebody wants another one before it is done. */
    finish(from: Piece, kPa: number) {
      dismiss();
      return new Promise<Saved | null>((done) => {
        giveUp = () => done(null);
        // None of those who let the letters swing: they would have to stand still for so long.
        const own = (desk = createDesk<GelJob, GelNews>(hire, async () => gelWork, {
          news(news) {
            if (news.type !== "finished") return;
            const { mesh, made, floors, kPa } = news.mould;
            done({ file: mouldOf(mesh, made, floors), kPa });
          },
          done: () => own.destroy(),
          failed: () => done(null),
        }));
        own.start({ type: "finish", from, kPa });
      });
    },
    dismiss,
  };
}
