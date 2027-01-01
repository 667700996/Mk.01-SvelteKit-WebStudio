/** A piece as a file: its poster, large enough for a wall, with the cause inside. */
import { readTokens } from "$lib/engine/color";
import type { Piece } from "$lib/engine/commission/piece";
import { css } from "$lib/engine/commission/theatre/stage";
import { withCause } from "$lib/engine/works/pieces/png";
import { save } from "../save";
import { titles } from "./titles";

export const inkOf = (element: Element) =>
  readTokens(element, { paper: "--bg-raised", ink: "--fg", accent: "--accent" });

const WIDTH = 1600;
const HEIGHT = 2000;
const EDGE = 112;
/** What is drawn of the cause itself, above the lines of text. */
export const PRINT = { width: WIDTH, height: HEIGHT - 170 };

/** Puts the text under the picture, and the cause into the file. */
export async function saveEdition(piece: Piece, said: string, picture: ImageBitmap, like: Element) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [WIDTH, HEIGHT];
  const g = canvas.getContext("2d", { alpha: false })!;
  const { paper, ink } = inkOf(like);
  const style = getComputedStyle(like);
  g.fillStyle = css(paper);
  g.fillRect(0, 0, WIDTH, HEIGHT);
  g.drawImage(picture, 0, 0);
  picture.close();

  const [line, mono] = [HEIGHT - EDGE, style.getPropertyValue("--font-mono")];
  g.fillStyle = css(ink);
  g.font = `620 44px ${style.fontFamily}`;
  g.fillText(titles[piece.kind], EDGE, line - 48);
  g.font = `420 27px ${style.fontFamily}`;
  g.fillStyle = css(ink, 0.72);
  g.fillText(said, EDGE, line, WIDTH - 2 * EDGE - 260);
  g.font = `400 27px ${mono}`;
  g.textAlign = "right";
  g.fillText(piece.name, WIDTH - EDGE, line);

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!blob) throw new Error("no picture");
  const png = new Uint8Array(await blob.arrayBuffer());
  save(withCause(png, piece.bytes), "image/png", `${piece.kind}-${piece.name}.png`);
}
