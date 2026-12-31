/** What goes from hand to hand in the relay: a grey picture, and nothing else. */

export interface Picture {
  width: number;
  height: number;
  /** 0 for paper, 1 for ink. Row 0 is on top. */
  ink: Float32Array;
}
/** Every picture that is passed on has this size, with the word on its middle half. */
export const WIDE = 512;
export const HIGH = 256;

export const blank = (width = WIDE, height = HIGH): Picture => ({
  width,
  height,
  ink: new Float32Array(width * height),
});

/** Out of focus: each point becomes a bell this wide. */
export function soften({ width, height, ink }: Picture, wide: number): Picture {
  const reach = Math.ceil(3 * wide);
  const bell = Float32Array.from({ length: 2 * reach + 1 }, (_, i) =>
    Math.exp(-(((i - reach) / wide) ** 2) / 2),
  );
  const whole = bell.reduce((a, b) => a + b, 0);
  const pass = (from: Float32Array, step: number, count: number, lines: number, next: number) => {
    const to = new Float32Array(from.length);
    for (let line = 0; line < lines; line++)
      for (let i = 0; i < count; i++) {
        let sum = 0;
        for (let k = Math.max(-reach, -i); k <= Math.min(reach, count - 1 - i); k++)
          sum += bell[k + reach] * from[line * next + (i + k) * step];
        to[line * next + i * step] = sum / whole;
      }
    return to;
  };
  const across = pass(ink, 1, width, height, width);
  return { width, height, ink: pass(across, width, height, width, 1) };
}

/** Bytes for looking at levels of grey: enough to split a picture in two. */
const LEVELS = 128;
/**
 * How each hand looks at what it is given: a little out of focus, and then ink or no ink. Where to
 * cut is up to the picture itself: where the two halves are each as even as can be (Otsu, 1979).
 */
export function eye(picture: Picture, wide = 2): Uint8Array {
  const { ink } = soften(picture, wide);
  const counts = new Float64Array(LEVELS);
  for (const v of ink) counts[Math.min(LEVELS - 1, Math.max(0, Math.floor(v * LEVELS)))] += 1;
  const total = counts.reduce((sum, n, level) => sum + n * level, 0);
  let [below, sum, best, cut] = [0, 0, 0, LEVELS / 2];
  for (let level = 0; level < LEVELS - 1; level++) {
    below += counts[level];
    sum += level * counts[level];
    const above = ink.length - below;
    if (!below || !above) continue;
    const apart = below * above * (sum / below - (total - sum) / above) ** 2;
    if (apart > best) [best, cut] = [apart, level + 1];
  }
  return Uint8Array.from(ink, (v) => (best && v * LEVELS >= cut ? 1 : 0));
}

export const pictureOf = (mask: Uint8Array, width = WIDE, height = HIGH): Picture => ({
  width,
  height,
  ink: Float32Array.from(mask),
});

/** How alike two pictures of one size are, in the eye: 1 for the same, 0 for no more than chance. */
export function likeness(a: Uint8Array, b: Uint8Array): number {
  const n = a.length;
  let [sa, sb, both] = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    sa += a[i];
    sb += b[i];
    both += a[i] & b[i];
  }
  const spread = Math.sqrt(sa * (n - sa) * sb * (n - sb));
  return spread ? Math.max(0, (n * both - sa * sb) / spread) : 0;
}

/** The picture between its points. Beyond its edge there is paper. */
export function at({ width, height, ink }: Picture, x: number, y: number): number {
  const [i, j] = [Math.floor(x - 0.5), Math.floor(y - 0.5)];
  const [a, b] = [x - 0.5 - i, y - 0.5 - j];
  const on = (u: number, v: number) =>
    u < 0 || v < 0 || u >= width || v >= height ? 0 : ink[v * width + u];
  return (
    (on(i, j) * (1 - a) + on(i + 1, j) * a) * (1 - b) +
    (on(i, j + 1) * (1 - a) + on(i + 1, j + 1) * a) * b
  );
}

type Spot = [x: number, y: number];

/** Draws a line with a round pen. One spot alone is a dot. */
export function stroke({ width, height, ink }: Picture, line: Spot[], thick: number, dark = 1) {
  const reach = thick / 2 + 1;
  for (let k = 0; k < Math.max(1, line.length - 1); k++) {
    const [[ax, ay], [bx, by]] = [line[k], line[Math.min(k + 1, line.length - 1)]];
    const [dx, dy] = [bx - ax, by - ay];
    const square = dx * dx + dy * dy;
    const top = Math.max(0, Math.floor(Math.min(ay, by) - reach));
    const end = Math.min(height - 1, Math.ceil(Math.max(ay, by) + reach));
    const left = Math.max(0, Math.floor(Math.min(ax, bx) - reach));
    const right = Math.min(width - 1, Math.ceil(Math.max(ax, bx) + reach));
    for (let y = top; y <= end; y++)
      for (let x = left; x <= right; x++) {
        const [px, py] = [x + 0.5 - ax, y + 0.5 - ay];
        const part = square ? Math.min(1, Math.max(0, (px * dx + py * dy) / square)) : 0;
        const far = Math.hypot(px - part * dx, py - part * dy);
        const cover = dark * Math.min(1, Math.max(0, thick / 2 + 0.5 - far));
        if (cover > ink[y * width + x]) ink[y * width + x] = cover;
      }
  }
}
