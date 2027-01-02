/** A solid as a binary STL file: what a printer or a mill reads. */

export type Spot = readonly [number, number, number];
/** A triangle, seen from outside against the clock. */
export type Face = readonly [Spot, Spot, Spot];

/** What stands before the faces: a title, and how many of them there are. */
const HEAD = 84;
const EACH = 50;

/** Every face with the way that it looks. A title longer than 80 letters is cut. */
export function toStl(faces: readonly Face[], title = ""): ArrayBuffer {
  const file = new DataView(new ArrayBuffer(HEAD + EACH * faces.length));
  [...title.slice(0, HEAD - 4)].forEach((letter, i) => file.setUint8(i, letter.charCodeAt(0)));
  file.setUint32(HEAD - 4, faces.length, true);
  faces.forEach(([a, b, c], k) => {
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const long = Math.hypot(...normal) || 1;
    [...normal.map((n) => n / long), ...a, ...b, ...c].forEach((v, i) =>
      file.setFloat32(HEAD + EACH * k + 4 * i, v, true),
    );
  });
  return file.buffer;
}
