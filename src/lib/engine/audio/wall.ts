/**
 * The wall of the ring: one ray for each pixel, from a little behind the middle to the inside of a
 * cylinder. The picture of the sound stands out from it as a relief. Of its two channels one is the
 * sound that was found, the other what has been heard of it. In a silent showing nothing has been
 * heard, and the found sound lights up by itself where the line passes.
 */
import { BRIGHTEST, FINE, HIGHEST, LOWEST, NOTE } from "./picture";

/** The part of the ring that the word stands on, in radians, and how high it is for a radius of 1. */
export const ARC = 2.2;
export const TALL = 0.8;

const float = (value: number) => value.toFixed(7);

export const WALL = `#version 300 es
precision highp float;
uniform sampler2D uPicture;  // found, heard
uniform vec4 uCamera;        // turn, tilt, height, distance behind the middle
uniform float uAspect;
uniform float uLens;
uniform float uPixel;
uniform float uHead;         // where the word is being sung, as a share of its length; or below -1
uniform float uRound;        // from one word to the next, in lengths of the word
uniform float uLive;         // 0 at rest, 1 while the line passes over it
uniform float uSilent;       // 1 while it is shown and not sung
uniform float uNote;
uniform float uDark;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uLow;
uniform vec3 uHigh;
in vec2 vUv;
out vec4 outColor;

const float ARC = ${float(ARC)};
const float TALL = ${float(TALL)};
const float FROM = ${float(FINE.from)};
const float ACROSS = ${float(FINE.step * FINE.pitches)};
const float NOTE = ${float(NOTE)};
// The picture sits this much above the middle of the stage: there is a button below.
const float LIFT = 0.16;
// How far a full strength stands out from the wall, in radii, and how near its top full ink comes.
const float DEEP = 0.035;
const float RISE = 0.72;
// Steps down through the relief, and halvings of the last of them.
const int SHELLS = 12;
const int HALVINGS = 4;
// The ends of the picture fade over this share of it, or the relief would show a cut edge.
const float SOFT = 0.012;
// What is left of the found word behind the heard one, on light paper and on dark, and in silence.
const vec2 BEHIND = vec2(0.3, 0.16);
const float BEHIND_SILENT = 0.42;
// What was just sung glows, and has this share of it left a word later: e to the minus.
const float COOLING = 9.0;
// From here to there the staff fades on its way round, in radians from the middle.
const vec2 AWAY = vec2(1.1, 2.9);

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

/** Strength at a place of the picture: found, heard. The bytes hold roots. */
vec2 at(vec2 p) {
  if (p.x <= 0.0 || p.x >= 1.0 || p.y <= 0.0 || p.y >= 1.0) return vec2(0.0);
  // Cubic between the samples: straight lines would show as facets.
  vec2 size = vec2(textureSize(uPicture, 0));
  vec2 q = p.yx * size - 0.5;
  vec2 f = fract(q);
  q = floor(q) + 0.5;
  vec2 g = f * f, h = g * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * g - h) / 6.0;
  vec2 w1 = (4.0 - 6.0 * g + 3.0 * h) / 6.0;
  vec2 w3 = h / 6.0;
  vec2 w2 = 1.0 - w0 - w1 - w3;
  vec2 a = w0 + w1, b = w2 + w3;
  vec2 lo = (q - 1.0 + w1 / a) / size, hi = (q + 1.0 + w3 / b) / size;
  vec2 r = a.y * (a.x * texture(uPicture, vec2(lo.x, lo.y)).rg + b.x * texture(uPicture, vec2(hi.x, lo.y)).rg)
         + b.y * (a.x * texture(uPicture, vec2(lo.x, hi.y)).rg + b.x * texture(uPicture, vec2(hi.x, hi.y)).rg);
  return r * r * ${float(BRIGHTEST)} * smoothstep(0.0, SOFT, p.x) * smoothstep(1.0, 1.0 - SOFT, p.x);
}

/** How long ago the line was here, in lengths of the word; large where it has not been. */
float ago(float u) {
  float d = uHead - u;
  return d >= 0.0 ? d : d + uRound;
}

/** Strength as it is shown. What was lit in this round goes out in its last quarter. */
float lit(vec2 p) {
  vec2 s = at(p);
  float seen = smoothstep(uRound, uRound * 0.75, ago(p.x));
  float behind = mix(mix(BEHIND.x, BEHIND.y, uDark), BEHIND_SILENT, uSilent);
  return mix(s.r, max(s.r * behind, mix(s.g, s.r, uSilent) * seen), uLive);
}

/** Where a ray meets the relief: how far along, the place in the picture, and the strength there. */
float meet(vec3 eye, vec3 ray, out vec2 spot, out float high) {
  float a = dot(ray.xz, ray.xz), b = dot(eye.xz, ray.xz), c = dot(eye.xz, eye.xz);
  float along = 0.0, above = 1.0, up = 1.0;
  for (int i = 0; i <= SHELLS + HALVINGS; i++) {
    float r = 1.0 - DEEP * up;
    along = (-b + sqrt(max(0.0, b * b - a * (c - r * r)))) / a;
    vec3 hit = eye + along * ray;
    spot = vec2(atan(hit.x, hit.z) / ARC + 0.5, hit.y / TALL + 0.5);
    high = lit(spot);
    bool under = high * RISE > up || up <= 0.0;
    // Down shell by shell, and once below the surface, closer and closer to it.
    if (i < SHELLS && !under) { above = up; up = 1.0 - float(i + 1) / float(SHELLS); }
    else if (i < SHELLS) { i = SHELLS - 1; up = (above + up) / 2.0; }
    else {
      float less = 0.25 / float(SHELLS) * exp2(-float(i - SHELLS));
      up = max(0.0, up + (under ? less : -less));
    }
  }
  return along;
}

/** A line for every overtone that the word stands on, all the way round. 'fine' is a pixel there. */
float staff(float v, float fine) {
  float place = (FROM + v * ACROSS) / NOTE;
  float off = abs(place - round(place)) * NOTE / ACROSS * TALL;
  bool inside = round(place) >= ${float(LOWEST)} && round(place) <= ${float(HIGHEST)};
  return inside ? clamp(1.0 - off / fine, 0.0, 1.0) : 0.0;
}

/** The stuff of the letters, lit from above and from the left; 'fresh' is what was just sung. */
vec3 stuff(vec2 spot, float high, vec3 tone, float fresh) {
  const vec2 e = vec2(${float(0.5 / FINE.columns)}, ${float(0.5 / FINE.pitches)});
  float dx = lit(spot + vec2(e.x, 0.0)) - lit(spot - vec2(e.x, 0.0));
  float dy = lit(spot + vec2(0.0, e.y)) - lit(spot - vec2(0.0, e.y));
  float shade = clamp(0.5 - 0.55 * dx + 0.75 * dy, 0.0, 1.0);
  vec3 onLight = tone * mix(0.35, 1.05, shade);
  // In the dark the tops of the relief are nearly white.
  vec3 onDark = mix(tone * mix(0.75, 1.0, shade), mix(tone, vec3(1.0), 0.45), smoothstep(0.7, 1.4, high) * 0.7);
  return mix(mix(onLight, onDark, uDark), mix(linear(uInk), vec3(1.0), uDark), fresh * mix(0.55, 0.8, uDark));
}

/** The line over the place that is being sung, one pixel wide, in a glow of its own. */
float beam(vec2 spot, float fine) {
  if (uHead <= -1.0) return 0.0;
  float d = abs(spot.x - uHead);
  d = min(d, uRound - d) * ARC;
  float ends = smoothstep(0.62, 0.5, abs(spot.y - 0.5));
  float line = clamp(1.5 - d / fine, 0.0, 1.0) * ends;
  return (line * 0.9 + exp(-d * 45.0) * ends * ends * 0.14) * uLive;
}

void main() {
  vec2 screen = (vUv * 2.0 - 1.0 - vec2(0.0, LIFT)) * vec2(uAspect, 1.0) / uLens;
  float ct = cos(uCamera.x), st = sin(uCamera.x), cp = cos(uCamera.y), sp = sin(uCamera.y);
  vec3 ray = normalize(vec3(screen, 1.0));
  ray.yz = mat2(cp, sp, -sp, cp) * ray.yz;
  ray.xz = mat2(ct, -st, st, ct) * ray.xz;
  vec3 eye = vec3(-st * uCamera.w, uCamera.z, -ct * uCamera.w);

  vec2 spot;
  float high;
  float along = meet(eye, ray, spot, high);
  vec3 hit = eye + along * ray;
  // A pixel, measured on the wall.
  float fine = uPixel * along / max(0.2, dot(normalize(vec3(hit.x, 0.0, hit.z)), ray));
  float near = smoothstep(AWAY.y, AWAY.x, abs(atan(hit.x, hit.z)));

  vec3 color = linear(uPaper);
  color = mix(color, linear(uInk), staff(spot.y, fine) * near * mix(0.2, 0.17, uDark) * mix(0.6, 1.0, uNote));
  vec3 tone = mix(linear(uLow), linear(uHigh), clamp(spot.y, 0.0, 1.0));
  float fresh = uLive * exp(-ago(spot.x) * COOLING) * step(ago(spot.x), uRound * 0.9);
  color = mix(color, stuff(spot, high, tone, fresh), smoothstep(0.06, 0.55, high));
  // In the dark it lights the wall around it.
  color += uDark * tone * 0.10 * smoothstep(0.0, 0.5, high) * (1.0 + 3.0 * fresh);
  color = mix(color, mix(linear(uInk), vec3(1.0), uDark), beam(spot, fine) * near);
  outColor = vec4(gamma(clamp(color, 0.0, 1.0)), 1.0);
}`;
