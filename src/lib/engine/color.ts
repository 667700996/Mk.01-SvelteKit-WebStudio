/**
 * Colour for shaders. Design tokens arrive as CSS hex strings; GPUs want
 * floats. Interpolation happens in OKLab, where equal steps look equal, so a
 * ramp from --bg to --accent never muddies through grey the way sRGB lerp does.
 */

export type RGB = readonly [number, number, number];

/** `#rgb` / `#rrggbb` → sRGB floats in 0…1. Anything else → the fallback. */
export function parseHex(input: string, fallback: RGB = [0.5, 0.5, 0.5]): RGB {
  const hex = input.trim().replace(/^#/, '');
  const full =
    hex.length === 3
      ? [...hex].map((c) => c + c).join('')
      : hex.length === 6
        ? hex
        : '';
  if (!/^[0-9a-f]{6}$/i.test(full)) return fallback;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as unknown as RGB;
}

export const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const toGamma = (c: number) =>
  c <= 0.0031308 ? c * 12.92 : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;

/** sRGB → OKLab (Björn Ottosson, 2020). */
export function toOklab([r, g, b]: RGB): RGB {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → sRGB, clamped to gamut. */
export function fromOklab([L, a, b]: RGB): RGB {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return rgb.map((c) => Math.min(1, Math.max(0, toGamma(c)))) as unknown as RGB;
}

/** Perceptual mix: t = 0 → a, t = 1 → b. */
export function mixOklab(a: RGB, b: RGB, t: number): RGB {
  const [la, lb] = [toOklab(a), toOklab(b)];
  return fromOklab([0, 1, 2].map((i) => la[i] + (lb[i] - la[i]) * t) as unknown as RGB);
}

/** Rotates hue in OKLCh, keeping lightness and chroma: harmonious companions for the accent. */
export function rotateHue(color: RGB, degrees: number): RGB {
  const [L, a, b] = toOklab(color);
  const C = Math.hypot(a, b);
  const h = Math.atan2(b, a) + (degrees * Math.PI) / 180;
  return fromOklab([L, C * Math.cos(h), C * Math.sin(h)]);
}

/** Relative luminance (WCAG 2.x). */
export function luminance([r, g, b]: RGB) {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Reads design tokens off an element's computed style, as sRGB floats. */
export function readTokens<K extends string>(
  element: Element,
  tokens: Record<K, string>,
): Record<K, RGB> {
  const style = getComputedStyle(element);
  const out = {} as Record<K, RGB>;
  for (const key in tokens) out[key] = parseHex(style.getPropertyValue(tokens[key]));
  return out;
}
