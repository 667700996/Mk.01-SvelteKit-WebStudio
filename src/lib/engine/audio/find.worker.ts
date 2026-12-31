/// <reference lib="webworker" />
import { serve } from "../desk";
import { findSound } from "./find";

serve(findSound, (news) => [
  news.print.buffer,
  ...(news.type === "done" ? [news.samples.buffer] : []),
]);
