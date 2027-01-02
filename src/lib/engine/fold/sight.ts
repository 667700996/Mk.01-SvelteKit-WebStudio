/**
 * What lies on the table at a moment, and where the eye stands to see all of it: the sheet on its
 * way to the packet, the knife, and in the end the two parts beside each other.
 */
import { turned } from "../gl/shade";
import { type Camera, cameraAt } from "../view";
import { type Moment, momentOf } from "./act";
import type { Creased } from "./creases";
import { KNIFE_ROOM } from "./knife";
import { fallsOut, type Film, filmOf, type Mesh, meshOf, type Room } from "./mesh";
import type { Motion } from "./motion";
import type { Sheet } from "./work";

/** A sheet as it is drawn. Until its folds are known it is not `folded`, and has one moment only. */
export interface Shown {
  sheet: Creased;
  folded: Sheet | null;
  mesh: Mesh;
  film: Film;
  count: number;
}
export function shownOf(sheet: Creased, folded: Sheet | null, motion: Motion): Shown {
  const falls = fallsOut(sheet, folded?.pieces);
  const [mesh, film] = [meshOf(sheet, folded, falls), filmOf(sheet, motion, falls)];
  return { sheet, folded, mesh, film, count: motion.count };
}

export interface Sight {
  moment: Moment;
  /** Which picture of the film it is, and how far on the way to the next. */
  frame: number;
  /** How far what falls out is from its place in the film, once it has come away. */
  shift: number[];
  camera: Camera;
  /** How far around the middle there is something that the sun has to light. */
  reach: number;
  /** Where the line of the cut begins, and how long it is. */
  left: number;
  wide: number;
  /** How thick a layer is, and the whole stack. */
  pile: { layer: number; high: number };
}

export const mix = (a: readonly number[], b: readonly number[], part: number) =>
  a.map((v, i) => v + part * (b[i] - v));

/** The room that what falls out takes at this moment, and that of the rest. */
function roomsAt({ film, count }: Shown, frame: number) {
  const k = Math.min(count - 1, Math.floor(frame));
  const [now, next] = [film.rooms[k], film.rooms[Math.min(count - 1, k + 1)]];
  return [0, 1].map((side) => mix(now[side], next[side], frame % 1) as Room);
}

/** Layers have some thickness when they lie on each other, but the whole stack is never a tower. */
function pileOf({ folded, film, count }: Shown, share: number) {
  const most = folded ? folded.levels.reduce((a, b) => Math.max(a, b), 1) : 1;
  const [a, b] = film.rooms[count - 1];
  const packet = Math.max(
    ...[0, 1].map((i) => Math.max(a[i + 3], b[i + 3]) - Math.min(a[i], b[i])),
  );
  const settled = Math.max(0, (share - 0.6) / 0.4) ** 2;
  const layer = Math.min(0.03, (0.06 * packet) / most) * settled;
  return { layer, high: most * layer };
}

/** At a time of the three acts, with the table turned by so many degrees. */
export function sightOf(
  canvas: HTMLCanvasElement,
  shown: Shown,
  { time, turn }: { time: number; turn: number },
): Sight {
  const { sheet, count } = shown;
  const { width, height } = sheet.shape;
  // As long as there is no way to fold it, there is nothing to cut either.
  const moment = momentOf(count > 1 ? time : 0);
  const frame = moment.share * (count - 1);
  const [wanted, others] = roomsAt(shown, frame);
  const pile = pileOf(shown, moment.share);
  // The knife parts them by a little. When they are open, they lie one above the other, or side by side.
  const beside = width > 1.15 * height ? [0, 1.06 * height, 0] : [1.06 * width, 0, 0];
  const little = [0, 0.09 * Math.max(others[3] - others[0], 0.4 * width), 0];
  const shift = mix(little, beside, moment.open);
  const all = wanted.map((v, i) => {
    const place = v + shift[i % 3] * moment.apart;
    return i < 3 ? Math.min(place, others[i]) : Math.max(place, others[i]);
  });
  // The folded sheet is small. The eye comes nearer, but one should see that it is small.
  const least = 0.16 * Math.max(width, height);
  const room = all.map((v, i) => (i % 3 ? v : i ? Math.max(v, least) : Math.min(v, -least)));
  room[5] += pile.high;
  const middle = [0, 1, 2].map((i) => (room[i] + room[i + 3]) / 2);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => {
    const [x, y, z] = [0, 1, 2].map((i) => room[i + (n & (1 << i) ? 3 : 0)]);
    return [x, y, z] as const;
  });
  // From one end of the line to the other, and all the places that the knife comes to.
  const left = Math.min(others[0], wanted[0]);
  const wide = Math.max(others[3], wanted[3]) - left;
  const near = (from: number, to: number) => from + moment.back * (to - from);
  for (const [along, up] of KNIFE_ROOM)
    corners.push([
      near(middle[0], left + along * wide),
      near(middle[1], 0),
      near(middle[2], up * wide),
    ]);
  const look = turned((turn * Math.PI) / 180, 1.14 - 0.46 * moment.share);
  const camera = cameraAt(canvas, { look, middle }, corners, { label: 48, most: 0.12, far: 6 });
  camera.view[0] *= 1.08;
  const across = Math.hypot(...[0, 1, 2].map((i) => room[i + 3] - room[i]));
  const reach = (0.62 + 0.3 * moment.back) * across;
  return { moment, frame, shift, camera, reach, left, wide, pile };
}
