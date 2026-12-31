import { serve } from "../desk";
import { keeper, type GasJob, type GasNews } from "./work";

serve<GasJob, GasNews>(keeper(), (news) =>
  "places" in news
    ? [news.places.buffer, ...("strayed" in news && news.strayed ? [news.strayed.buffer] : [])]
    : [],
);
