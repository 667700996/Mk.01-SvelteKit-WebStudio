/// <reference lib="webworker" />
import { createDirector, type Order } from "./director";

const director = createDirector((report, hand = []) => postMessage(report, hand));
onmessage = ({ data }: MessageEvent<Order>) => {
  try {
    director.order(data);
  } catch {
    postMessage({ type: "failed" });
  }
};
