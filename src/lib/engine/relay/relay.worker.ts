/// <reference lib="webworker" />
import { serve } from "../desk";
import { relay } from "./work";

serve(relay, (news) =>
  news.type === "leg" && news.leg.work ? [news.leg.work.cause.ink.buffer] : [],
);
