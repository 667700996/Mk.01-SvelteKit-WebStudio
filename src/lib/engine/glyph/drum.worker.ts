/// <reference lib="webworker" />
/**
 * Solves the drum equation off the main thread, one letter at a time, so the
 * first can be struck while the last is still being worked out.
 */
import { serve } from "../desk";
import { solveSkins } from "./skins";

serve(solveSkins, (news) =>
  news.type === "bend"
    ? [news.alpha.buffer]
    : [news.cells.buffer, news.shapes.buffer, news.values.buffer],
);
