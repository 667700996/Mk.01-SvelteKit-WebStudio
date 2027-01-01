/// <reference lib="webworker" />
import { serve } from "../desk";
import { folder } from "./work";

serve(folder, (news) => (news.type === "moved" ? [news.motion.frames.buffer] : []));
