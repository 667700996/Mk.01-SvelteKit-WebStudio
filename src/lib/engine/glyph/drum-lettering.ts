/** The word before it has a sound: its picture, its grid, and which letter is where. */
import type { SkinJob } from "./skins";
import { twins } from "./twins";

/** Modes per skin. */
export const MODES = 40;
/** Pixels of the picture to a cell of the grid. */
export const FINER = 4;
/** Grid points that all the letters share. More are more exact, and slower. */
const BUDGET = 13_000;
/** The most cells across. A thin word would ask for more than a texture holds. */
const WIDEST = 520;
/** Space between two letters, as a share of their size. Their skins need room to swell. */
const TRACKING = 0.05;
/** How much of the stage the word may fill, and how far down its middle is. Under it are its pitches. */
const ROOM = { across: 0.86, down: 0.62, middle: 0.46 };
/** Pixels across of the rough drawing that the ink is measured on. */
const ROUGH = 320;
const RIGHT_TO_LEFT =
  /^[^\p{L}]*[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}]/u;

export interface Place {
  /** Which letter it is, as a reader counts them. */
  index: number;
  from: number;
  to: number;
}
export interface Lettering {
  picture: HTMLCanvasElement;
  job: SkinJob;
  names: string[];
  places: Place[];
}

type Context = CanvasRenderingContext2D;
type Span = [from: number, to: number];

/** Two polygons side by side. Returns the half of the picture that each has. */
function drawTwins(g: Context, width: number, height: number): Span[] {
  const scale = Math.min((width * ROOM.across) / 7, (height * ROOM.down) / 3);
  twins.forEach((points, i) => {
    const middle = (k: 0 | 1) => {
      const all = points.map((point) => point[k]);
      return (Math.min(...all) + Math.max(...all)) / 2;
    };
    const [x0, y0] = [middle(0), middle(1)];
    const left = width / 2 + (i ? 1.85 : -1.85) * scale;
    g.beginPath();
    for (const [x, y] of points)
      g.lineTo(left + (x - x0) * scale, height * ROOM.middle - (y - y0) * scale);
    g.fill();
  });
  return [
    [0, width / 2],
    [width / 2, width],
  ];
}

/** The word as large as it fits. Returns where each letter starts and ends. */
function drawWord(g: Context, names: string[], font: string, width: number, height: number) {
  const text = names.join("");
  const set = (px: number) => {
    g.font = `800 ${px}px ${font}`;
    if ("letterSpacing" in g) g.letterSpacing = `${px * TRACKING}px`;
  };
  const tall = height * ROOM.down;
  set(tall);
  set(tall * Math.min(1, (width * ROOM.across) / Math.max(1, g.measureText(text).width)));
  const box = g.measureText(text);
  const left = (width - box.width) / 2;
  const [up, down] = [box.actualBoundingBoxAscent, box.actualBoundingBoxDescent];
  g.fillText(text, left, height * ROOM.middle + (up - down) / 2);
  const wide = (from: number, to?: number) => g.measureText(names.slice(from, to).join("")).width;
  // By what stands before a letter's end, and by what comes after it. Neither is quite right where
  // letters are joined: at its end a word has letters of another shape, and wider ones.
  const ends = names.map((_, i) => Math.min(wide(0, i + 1), box.width - wide(i + 1)));
  const back = RIGHT_TO_LEFT.test(text);
  return ends.map((end, i): Span => {
    const start = ends[i - 1] ?? 0;
    return back ? [left + box.width - end, left + box.width - start] : [left + start, left + end];
  });
}

/** Null where there is nothing to string. */
export function letter(
  { word, twins: pair }: { word: string; twins: boolean },
  aspect: number,
  font: string,
): Lettering | null {
  const picture = document.createElement("canvas");
  const g = picture.getContext("2d", { willReadFrequently: true })!;
  // As a reader counts letters: an accent or half of an emoji is not one of its own.
  const names = pair
    ? ["A", "B"]
    : Array.from(new Intl.Segmenter().segment(word.replace(/\s+/g, "")), (s) => s.segment);
  if (names.length === 0) return null;

  const draw = (width: number, height: number) => {
    [picture.width, picture.height] = [width, height];
    return pair ? drawTwins(g, width, height) : drawWord(g, names, font, width, height);
  };
  const opacity = () => {
    const { data } = g.getImageData(0, 0, picture.width, picture.height);
    const alpha = new Uint8Array(data.length / 4);
    for (let i = 0; i < alpha.length; i++) alpha[i] = data[4 * i + 3];
    return alpha;
  };

  // A rough drawing says how much of the box is letter, and so how fine a grid to afford.
  draw(ROUGH, Math.round(ROUGH / aspect));
  const rough = opacity();
  const share = rough.reduce((sum, a) => sum + a, 0) / 255 / rough.length;
  if (share === 0) return null;
  const width = Math.min(WIDEST, Math.round(Math.sqrt((BUDGET / share) * aspect)));
  const height = Math.round(width / aspect);
  const spans = draw(width * FINER, height * FINER);
  return {
    picture,
    job: { alpha: opacity(), width, height, finer: FINER, wanted: MODES },
    names,
    places: spans.map(([from, to], index) => ({ index, from: from / FINER, to: to / FINER })),
  };
}
