/** A solid as it stands in front of somebody, drawn point by point, with light from the left. */
import type { Skin } from "./skin";

export interface View {
  width: number;
  height: number;
  /** Points of the picture to a cell. */
  scale: number;
  /** Radians round the upright axis, and down from the horizon to straight above. */
  turn: number;
  tilt: number;
  /** The height, in cells, that comes to the middle of the picture. */
  middle: number;
}
const LIGHT = [-0.45, -0.75, 0.5];

/**
 * At every point of the picture: how dark it is, 0 where there is nothing, and how high above the ground.
 * It runs for every frame over a hundred thousand triangles, most of them smaller than two points, so
 * it makes no lists on the way.
 */
export function look({ points, corners }: Skin, view: View) {
  const { width, height, scale, middle } = view;
  const size = width * height;
  const [dark, level, near] = Array.from({ length: 3 }, () => new Float32Array(size));
  near.fill(-Infinity);
  const [c, s] = [scale * Math.cos(view.turn), scale * Math.sin(view.turn)];
  const [ct, st] = [Math.cos(view.tilt), Math.sin(view.tilt)];
  const seen = new Float32Array(points.length);
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i];
    const y = points[i + 1];
    const z = scale * (points[i + 2] - middle);
    const back = y * c - x * s;
    // Half a point aside, so that the middle of a point is a whole number.
    seen[i] = width / 2 + x * c + y * s - 0.5;
    seen[i + 1] = height / 2 - z * ct - back * st - 0.5;
    seen[i + 2] = z * st - back * ct;
  }
  const [lx, ly, lz] = LIGHT;
  for (let i = 0; i < corners.length; i += 3) {
    const p = 3 * corners[i];
    const q = 3 * corners[i + 1];
    const r = 3 * corners[i + 2];
    const px = seen[p];
    const py = seen[p + 1];
    const ux = seen[q] - px;
    const uy = seen[q + 1] - py;
    const vx = seen[r] - px;
    const vy = seen[r + 1] - py;
    const area = ux * vy - uy * vx;
    // Rows run down, so what faces the eye runs the other way round.
    if (area >= 0) continue;
    const left = Math.max(0, Math.ceil(px + Math.min(0, ux, vx)));
    const right = Math.min(width - 1, px + Math.max(0, ux, vx));
    const top = Math.max(0, Math.ceil(py + Math.min(0, uy, vy)));
    const end = Math.min(height - 1, py + Math.max(0, uy, vy));
    // Many lie between the points, and nobody sees them.
    if (left > right || top > end) continue;
    const pz = seen[p + 2];
    const uz = seen[q + 2] - pz;
    const vz = seen[r + 2] - pz;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const lit = -(nx * lx + ny * ly + area * lz) / Math.sqrt(nx * nx + ny * ny + area * area);
    const shade = 0.92 - 0.72 * Math.max(0, lit);
    const low = points[p + 2];
    const one = points[q + 2] - low;
    const two = points[r + 2] - low;
    for (let y = top; y <= end; y++)
      for (let x = left; x <= right; x++) {
        const dx = x - px;
        const dy = y - py;
        const a = (dx * vy - dy * vx) / area;
        const b = (ux * dy - uy * dx) / area;
        if (a < 0 || b < 0 || a + b > 1) continue;
        const at = y * width + x;
        const deep = pz + a * uz + b * vz;
        if (deep <= near[at]) continue;
        near[at] = deep;
        dark[at] = shade;
        level[at] = low + a * one + b * two;
      }
  }
  return { dark, level };
}
