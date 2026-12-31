/// <reference lib="webworker" />
/** Tries every schedule off the main thread, and hands over each ring as it closes. */
import { serve } from "../desk";
import { check } from "./check";

serve(check, (news) =>
  news.type === "ring" ? [news.parents.buffer, news.moves.buffer, news.shows.buffer] : [],
);
