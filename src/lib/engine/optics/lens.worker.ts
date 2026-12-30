/// <reference lib="webworker" />
import { serve } from "../desk";
import { designLens } from "./design";

serve(designLens, (news) => (news.type === "lens" ? [news.relief.buffer] : []));
