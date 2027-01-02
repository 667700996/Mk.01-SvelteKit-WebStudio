/**
 * The classic way from a picture to a sound, for song-proof.mjs to hold the page's own against:
 * Griffin and Lim (1984), and the faster version by Perraudin, Balazs and Søndergaard (2013).
 * Written from the two papers. It shares no line with the page, not even the Fourier transform.
 *
 *   picture → sound    give each place the strength asked for, keep its phase, and add up
 *   sound → picture    look at that sound: its strengths are wrong again, its phases are better
 *
 * The faster version goes a little beyond each answer, the way it came.
 */

/** The turns of a whole circle in as many steps as there are numbers, kept once they are known. */
const circles = new Map();
function circle(size) {
  if (!circles.has(size))
    circles.set(
      size,
      Float64Array.from({ length: 2 * size }, (_, i) =>
        (i % 2 ? Math.sin : Math.cos)((2 * Math.PI * (i >> 1)) / size),
      ),
    );
  return circles.get(size);
}

/** In place, on a stretch of two arrays, in pairs. `sign` is -1 forwards and 1 back. */
function fourier(re, im, from, size, sign) {
  const turns = circle(size);
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i >= j) continue;
    for (const part of [re, im])
      [part[from + i], part[from + j]] = [part[from + j], part[from + i]];
  }
  for (let half = 1; half < size; half *= 2)
    for (let k = 0; k < half; k++) {
      const at = (k * size) / half;
      const c = turns[at];
      const s = sign * turns[at + 1];
      for (let i = from + k; i < from + size; i += 2 * half) {
        const j = i + half;
        const x = re[j] * c - im[j] * s;
        const y = re[j] * s + im[j] * c;
        re[j] = re[i] - x;
        im[j] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
}

/** Pictures of sounds of `length` samples that run in a ring, in `columns` columns of `size`
 * pitches, half of which mirror the rest, through a bell `wide` samples to half its width. */
export function createFrame({ length, columns, size, wide }) {
  const hop = length / columns;
  const bell = Float64Array.from({ length: size }, (_, i) =>
    Math.exp(-(((i - size / 2) / wide) ** 2) / 2),
  );
  const norm = Math.hypot(...bell);
  const window = bell.map((w) => w / norm);
  const at = (column, i) => ((column + 0.5) * hop + i - size / 2 + length) % length;
  // How much of every sample all columns together have seen.
  const seen = new Float64Array(length);
  for (let j = 0; j < columns; j++) for (let i = 0; i < size; i++) seen[at(j, i)] += window[i] ** 2;
  return {
    columns,
    size,
    look(sound) {
      const [re, im] = [new Float64Array(columns * size), new Float64Array(columns * size)];
      for (let j = 0; j < columns; j++) {
        for (let i = 0; i < size; i++) re[j * size + i] = window[i] * sound[at(j, i)];
        fourier(re, im, j * size, size, -1);
      }
      return { re, im };
    },
    /** The sound whose picture is nearest to this one, which need not be the picture of any. */
    back(picture) {
      const [re, im] = [picture.re.slice(), picture.im.slice()];
      const sound = new Float64Array(length);
      for (let j = 0; j < columns; j++) {
        fourier(re, im, j * size, size, 1);
        for (let i = 0; i < size; i++)
          sound[at(j, i)] += (window[i] * re[j * size + i]) / size / seen[at(j, i)];
      }
      return sound;
    },
  };
}

/** Sound after sound, each nearer. `loud` holds the root of the strength asked for, for every
 * column and pitch. `beyond` is 0 for Griffin and Lim, and 0.99 as Perraudin and the others advise.
 */
export function* griffinLim(frame, loud, sound, beyond) {
  let before = frame.look(sound);
  let from = before;
  for (;;) {
    const dressed = { re: from.re.slice(), im: from.im.slice() };
    for (let i = 0; i < loud.length; i++) {
      const by = loud[i] / (Math.hypot(from.re[i], from.im[i]) || 1);
      dressed.re[i] *= by;
      dressed.im[i] *= by;
    }
    const next = frame.back(dressed);
    const now = frame.look(next);
    const on = (part) => now[part].map((v, i) => v + beyond * (v - before[part][i]));
    from = { re: on("re"), im: on("im") };
    before = now;
    yield next;
  }
}
