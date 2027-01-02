/**
 * The pane for a workshop: a grey picture with one pixel for every square, black where the glass is
 * as thick as it was, white where it is etched to the full depth. A `pHYs` chunk has the size of a
 * pixel.
 */
import { checksum } from "../works/pieces/png";
import { DEEP, PIXEL } from "./light";
import type { Pane } from "./sum";

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function chunk(name: string, data: Uint8Array) {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = name.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, checksum(out.subarray(4, 8 + data.length)));
  return out;
}
const numbers = (...values: number[]) => {
  const view = new DataView(new ArrayBuffer(4 * values.length));
  values.forEach((value, i) => view.setUint32(4 * i, value));
  return new Uint8Array(view.buffer);
};

/** A shade of grey for each square, from the top down, with the byte before every row that PNG asks for. */
export function shades({ many, depths }: Pane) {
  const rows = new Uint8Array(many * (many + 1));
  for (let y = 0; y < many; y++)
    for (let x = 0; x < many; x++)
      rows[y * (many + 1) + 1 + x] = Math.round((255 * depths[(many - 1 - y) * many + x]) / DEEP);
  return rows;
}

export async function toPng(pane: Pane): Promise<Blob> {
  const { many } = pane;
  const squeezed = new Blob([shades(pane)]).stream().pipeThrough(new CompressionStream("deflate"));
  const body = new Uint8Array(await new Response(squeezed).arrayBuffer());
  const dots = Math.round(1e6 / PIXEL);
  return new Blob(
    [
      Uint8Array.from(SIGNATURE),
      // Eight bits of grey, and no more colours.
      chunk("IHDR", Uint8Array.of(...numbers(many, many), 8, 0, 0, 0, 0)),
      chunk("pHYs", Uint8Array.of(...numbers(dots, dots), 1)),
      chunk("IDAT", body),
      chunk("IEND", new Uint8Array()),
    ],
    { type: "image/png" },
  );
}
