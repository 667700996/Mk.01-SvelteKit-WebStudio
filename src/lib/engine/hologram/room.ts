/**
 * The room that the pane stands in: dark, with a little mist, so that the light can be seen on its
 * way. The card and each layer of the mist show the light that was worked out for them. Only close
 * behind the pane, where the waves have not parted yet, the beam is drawn by eye. Along the beam
 * everything is drawn nearer together than it is, or one would see a needle.
 */
import { createPass, createTarget, formats, type GLContext, type Target } from "../gl";
import { columns } from "../gl/shade";
import { type Camera, eyeOf } from "../view";
import { cardAt, DEEP, LAMPS, nearest, PIXEL, PLACES, shareOf } from "./light";
import type { Search } from "./search";

/** One millimetre along the beam is drawn as long as this many across. */
export const SQUEEZED = 1 / 9;
/** Where the card can stand, in micrometres. */
export const NEAR = 60_000;
export const FAR = 400_000;
/** The mist is known from here on to the last card, in layers that lie evenly in one over the distance.
 * Nearer than that the picture of the shortest wave would be smaller than the pane. */
const PARTED = 42_000;
const LAYERS = 112;
/** A layer shows so much of what the shortest wave can reach, across and up. */
const SEEN: readonly [number, number] = [0.96, 0.72];
const LAYER: readonly [number, number] = [256, 192];
/** How far the table is below the beam, in millimetres, as drawn. */
export const TABLE = 11;
/** How much of the pane lies between the middle and the rim of the magnifier. */
export const LENS = 0.74;

const LIGHTS = /* glsl */ `
// What three lasers look like: no screen can show colours so pure, so they are a little mixed.
const mat3 HUES = mat3(1.0, 0.055, 0.03, 0.07, 0.9, 0.13, 0.11, 0.2, 1.0);
uniform vec3 uShare;      // how much smaller the picture of the shortest wave is than that of each lamp
uniform vec3 uFull;       // how bright a letter is to be
`;

/** One layer of the mist: what a card there would show, in the coordinates of the shortest wave. */
const LAYING = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uLight;
uniform vec2 uSeen;
${LIGHTS}
in vec2 vUv;
out vec4 o;
void main() {
  vec2 at = (vUv - 0.5) * uSeen;
  float lod = log2(max(1.0, uSeen.x * float(textureSize(uLight, 0).x) / ${LAYER[0].toFixed(1)}));
  vec3 light;
  for (int k = 0; k < 3; k++) light[k] = textureLod(uLight, 0.5 + at * uShare[k], lod)[k];
  // Eight bits are enough for the eye if the dark gets more of them.
  o = vec4(sqrt(clamp(0.5 * light / uFull, 0.0, 1.0)), 1.0);
}`;

const ROOM = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler3D;
uniform mat3 uLook;
uniform vec3 uEye, uMiddle;
uniform vec4 uView;
uniform float uAspect;
uniform sampler2D uLight, uPane, uHoles;
uniform sampler3D uMist;
uniform vec3 uLamps;      // how much each of them is on
uniform vec2 uCard;       // half of it, in millimetres
uniform float uAway;      // where the card stands, as drawn
uniform float uReach;     // what the shortest wave reaches there, in millimetres
uniform float uHalf;      // half the pane
uniform vec2 uLayers;     // one over where the first and the last are, as drawn
uniform vec2 uSeen;
uniform float uSteps, uPixel;
uniform vec4 uLens;       // the magnifier: its middle, its radius, and the radius of a hand on it
uniform vec2 uHand;
${LIGHTS}
in vec2 vUv;
out vec4 o;

// The workshop, in millimetres as drawn: the rail and its height over the table, the posts, and how much
// wider than half the pane its mount is.
const float RAIL = 0.42, RISE = 1.6, POST = 0.26, MOUNT = 2.2, CORNER = 0.35;
// How bright a millimetre of mist is in the beam before the pane, and behind it, against the card; how
// much of the light a millimetre of it keeps; and how bright things are that only the room lights.
const float BEFORE = 0.022, BEHIND = 0.12, LOST = 0.004;
// A centimetre on the rail, and the three places that have words, as drawn.
const float CENTIMETRE = ${(10 * SQUEEZED).toFixed(4)};
const vec3 WORDS = vec3(${PLACES.map((place) => ((place / 1000) * SQUEEZED).toFixed(3)).join()});
const vec3 NIGHT = vec3(0.006, 0.0065, 0.008);
// The film: what is darker than its toe goes black, and what is brighter than one over its speed, white.
const float TOE = 0.045, SPEED = 1.6;

float ripple(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
vec3 dyed(vec3 light) { return HUES * (light * uLamps); }

/** The light on the card, so many millimetres from its middle. */
vec3 onCard(vec2 at, float lod) {
  vec3 light;
  for (int k = 0; k < 3; k++) light[k] = textureLod(uLight, 0.5 + at / uReach * uShare[k], lod)[k] / uFull[k];
  return light;
}

/** What the mist sends here from a line of sight, up to where it ends. */
vec3 misty(vec3 eye, vec3 way, float end) {
  vec3 sum = vec3(0.0);
  // The light that comes to the pane: a square beam, the same all along.
  vec2 a = (-uHalf - eye.xy) / way.xy, b = (uHalf - eye.xy) / way.xy;
  float in0 = max(max(min(a.x, b.x), min(a.y, b.y)), 0.0), out0 = min(min(max(a.x, b.x), max(a.y, b.y)), end);
  float pane = -eye.z / way.z;
  if (way.z > 0.0) out0 = min(out0, pane); else in0 = max(in0, pane);
  sum += dyed(vec3(1.0)) * BEFORE * max(0.0, out0 - in0);
  // And the light that leaves it. Between the planes of the pane and the card it can only be inside a wedge.
  float from = max(0.0, pane), to = min(end, (uAway - eye.z) / way.z);
  if (way.z <= 0.0) return sum;
  float wide = 0.5 * uReach / uAway;
  // Where the line comes near the axis: outside of that there is nothing to add up.
  for (int k = 0; k < 2; k++) {
    float w = wide * uSeen[k];
    // |eye + t way| < w * (eye.z + t way.z) + uHalf, two planes
    float p0 = way[k] - w * way.z, q0 = w * eye.z + uHalf - eye[k];
    float p1 = -way[k] - w * way.z, q1 = w * eye.z + uHalf + eye[k];
    if (p0 > 0.0) to = min(to, q0 / p0); else from = max(from, q0 / p0);
    if (p1 > 0.0) to = min(to, q1 / p1); else from = max(from, q1 / p1);
  }
  if (to <= from) return sum;
  float step = (to - from) / uSteps;
  float t = from + step * ripple(gl_FragCoord.xy);
  float first = 1.0 / uLayers.x;
  for (float i = 0.0; i < uSteps; i++, t += step) {
    vec3 p = eye + t * way;
    // Half of what there is of the beam: from the pane to the first layer, and from there on as it parts.
    vec2 half_ = mix(vec2(uHalf), wide * uSeen * first, min(1.0, p.z / first)) * max(1.0, p.z / first);
    vec2 at = 0.5 * p.xy / half_ + 0.5;
    if (any(greaterThan(abs(at - 0.5), vec2(0.5)))) continue;
    float layer = (uLayers.x - 1.0 / p.z) / (uLayers.x - uLayers.y);
    vec3 light = textureLod(uMist, vec3(at, clamp(layer, 0.0, 1.0)), 0.0).rgb;
    // Near the pane the light is denser, and the eye has got used to it.
    sum += dyed(light * light) * step * BEHIND * sqrt(uAway / (p.z + 4.0));
  }
  return sum;
}

/** Steel in a dark room: it shows what shines. */
vec3 steel(vec3 n, vec3 way, vec3 glow) {
  vec3 back = reflect(way, n);
  float sky = smoothstep(-0.2, 1.0, back.y);
  return vec3(0.012) + vec3(0.11, 0.115, 0.125) * pow(sky, 5.0) + 0.35 * glow * pow(max(0.0, back.z), 3.0);
}
/** How much of a pixel lies inside of an edge, by how many millimetres it is out. */
float covered(float beyond, float t) { return clamp(0.5 - beyond / (t * uPixel), 0.0, 1.0); }
/** A rod along z or y. Returns how far away it is, and how much of the pixel it covers. */
float rod(vec3 eye, vec3 way, vec2 middle, float radius, bool upright, out vec3 n, out float cover) {
  vec2 e = (upright ? eye.xz : eye.xy) - middle, w = upright ? way.xz : way.xy;
  float a = dot(w, w), b = dot(e, w), c = dot(e, e) - radius * radius;
  float t = (-b - sqrt(max(0.0, b * b - a * c))) / a;
  cover = covered(abs(e.x * w.y - e.y * w.x) / sqrt(a) - radius, t);
  vec2 at = (e + t * w) / radius;
  n = upright ? vec3(at.x, 0.0, at.y) : vec3(at, 0.0);
  return cover > 0.0 && t > 0.0 ? t : 1e9;
}

/** What stands nearer covers what is behind it, with as much of the pixel as it has. */
void cover(inout vec3 color, inout float end, vec3 with, float t, float much) {
  color = mix(color, with, much);
  if (much > 0.5) end = t;
}
/** What one sees along a line, and where it ends: from the lamps to the card, the nearer things last. */
vec3 look(vec3 eye, vec3 way, vec3 glow, out float end) {
  end = 1e4;
  vec3 color = vec3(0.0), n, p;
  float t, much;
  // The ring that holds the pane, and the pane.
  t = -eye.z / way.z;
  p = eye + t * way;
  float ring = length(p.xy), hole = max(abs(p.x), abs(p.y));
  much = covered(ring - MOUNT * uHalf, t);
  if (t > 0.0 && much > 0.0) {
    float rim = smoothstep(0.89, 0.98, ring / (MOUNT * uHalf)), bevel = smoothstep(1.0, 1.08, hole / uHalf);
    vec3 face = steel(normalize(vec3(p.xy / ring * (0.2 + 1.2 * rim), -1.0)), way, glow);
    vec2 uv = p.xy / (2.0 * uHalf) + 0.5;
    float there = hole < uHalf ? texture(uHoles, uv).r : 0.0;
    // It is clear. Only some squares throw a little of the light back.
    float grain = texture(uPane, uv).r / ${DEEP.toFixed(1)};
    vec3 glass = dyed(vec3(0.05 + 0.16 * pow(grain, 12.0))) * there;
    cover(color, end, mix(glass, face, bevel), t, much);
  }
  // The rail, and what stands on it.
  t = rod(eye, way, vec2(0.0, RISE - ${TABLE.toFixed(1)}), RAIL, false, n, much);
  p = eye + t * way;
  much *= covered(p.z - ${((FAR / 1000) * SQUEEZED + 4).toFixed(1)}, t);
  if (t < end && p.z > -6.0) {
    // A line for every centimetre, and a brighter, broader one where there are words.
    float mark = abs(fract(p.z / CENTIMETRE + 0.5) - 0.5) * CENTIMETRE;
    float word = min(min(abs(p.z - WORDS.x), abs(p.z - WORDS.y)), abs(p.z - WORDS.z));
    float lit = word < 0.12 ? 7.0 : mark < 0.04 && p.z > 0.5 ? 2.0 : 1.0;
    cover(color, end, steel(n, way, glow) * lit, t, much);
  }
  for (int k = 0; k < 2; k++) {
    float z = k == 0 ? 0.0 : uAway + 0.25, top = k == 0 ? -MOUNT * uHalf : -uCard.y;
    t = rod(eye, way, vec2(0.0, z), POST, true, n, much);
    p = eye + t * way;
    if (t < end && p.y < top && p.y > RISE - ${TABLE.toFixed(1)}) cover(color, end, steel(n, way, glow), t, much);
  }
  // The card.
  t = (uAway - eye.z) / way.z;
  p = eye + t * way;
  vec2 over = abs(p.xy) - uCard + CORNER;
  float edge = length(max(over, 0.0)) + min(max(over.x, over.y), 0.0) - CORNER;
  much = covered(edge, t);
  if (t > 0.0 && much > 0.0) {
    float lod = log2(max(1.0, 0.8 * t * uPixel / uReach * float(textureSize(uLight, 0).x)));
    cover(color, end, vec3(0.016) + dyed(1.15 * onCard(p.xy, lod)) + 0.05 * smoothstep(-0.12, 0.0, edge), t, much);
  }
  color *= exp(-LOST * end);
  return color + misty(eye, way, end);
}

/** The pane from near by: the deeper it is etched, the brighter. */
vec4 magnified(vec2 at) {
  vec2 from = (at - uLens.xy) / uLens.z;
  float r = length(from);
  if (r > 1.04) return vec4(0.0);
  vec2 uv = 0.5 + ${LENS} * from;
  vec2 inside = step(abs(uv - 0.5), vec2(0.5));
  float deep = texture(uPane, uv).r;
  vec2 texel = 1.0 / vec2(textureSize(uPane, 0));
  float side = texture(uPane, uv + texel).r - texture(uPane, uv - texel).r;
  vec3 glass = mix(vec3(0.07, 0.085, 0.11), vec3(0.62, 0.7, 0.78), deep / ${DEEP.toFixed(1)}) * (0.9 + 0.06 * side);
  float there = texture(uHoles, uv).r * inside.x * inside.y;
  vec3 color = mix(vec3(0.03), glass, there);
  float hand = abs(length(at - uHand) - uLens.w);
  color = mix(color, vec3(1.0), 0.8 * smoothstep(1.6, 0.6, hand / max(1.0, uLens.z * 0.012)));
  color = mix(color, vec3(0.34), smoothstep(0.965, 0.985, r));
  return vec4(color, smoothstep(1.02, 1.0, r));
}

void main() {
  vec2 at = vec2((2.0 * vUv.x - 1.0) * uView.x * uAspect + uView.z, (2.0 * vUv.y - 1.0) * uView.x + uView.w);
  vec3 way = normalize(uMiddle + transpose(uLook) * vec3(at, 0.0) - uEye);
  // All that falls on the card, as one light for the room.
  vec3 glow = vec3(0.0);
  for (int k = 0; k < 6; k++) glow += onCard(uCard * vec2(k < 3 ? -0.3 : 0.3, 0.6 * float(k % 3 - 1)), 6.0);
  glow = dyed(glow / 6.0);
  float end;
  vec3 color = look(uEye, way, glow, end);
  // The table is black and polished.
  float table = (-${TABLE.toFixed(1)} - uEye.y) / way.y;
  if (way.y < 0.0 && table < end) {
    vec3 p = uEye + table * way;
    float fresnel = 0.05 + 0.5 * pow(1.0 + way.y, 5.0), far;
    vec3 back = look(p, vec3(way.x, -way.y, way.z), glow, far);
    float lit = exp(-0.018 * dot(p.xz - vec2(0.0, uAway - 6.0), p.xz - vec2(0.0, uAway - 6.0)) / max(1.0, uCard.y * 0.5));
    color = color + fresnel * back + 0.03 * glow * lit + NIGHT;
  } else if (end > 9e3) color += 0.012 * glow * exp(-3.0 * distance(vUv, vec2(0.62, 0.55))) + NIGHT;
  // As on film: what is nearly dark is dark.
  color *= color / (color + TOE);
  color = 1.0 - exp(-SPEED * color);
  vec4 lens = magnified(gl_FragCoord.xy);
  color = mix(pow(color, vec3(1.0 / 2.2)), lens.rgb, lens.a);
  o = vec4(color + (ripple(gl_FragCoord.yx) - 0.5) / 255.0, 1.0);
}`;

interface Look {
  camera: Camera;
  /** Where the card is, in micrometres. */
  away: number;
  /** How much each lamp is on, from 0 to 1. */
  lamps: readonly number[];
  /** How bright the letters are in the light of each, where 1 is the mean. */
  full: readonly number[];
  light: Target;
  /** The magnifier: middle and radius, in pixels from the bottom left. */
  lens: readonly [number, number, number];
  /** How often a line of sight stops to look at the mist. */
  stops: number;
  /** A hand on it: where, and how wide. */
  hand: readonly [number, number, number] | null;
}

/** What a card shows from far away is the mean of what it shows from near by. */
function blurred({ gl }: GLContext, { texture }: Target) {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
}

export function createRoom(ctx: GLContext) {
  const { gl } = ctx;
  const laying = createPass(ctx, LAYING);
  const room = createPass(ctx, ROOM);
  const sheet = createTarget(ctx, ...LAYER, formats(gl).rgba8);
  const mist = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_3D, mist);
  gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, ...LAYER, LAYERS);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_3D, name, value);
  ctx.track(() => gl.deleteTexture(mist));

  const uShare = LAMPS.map(shareOf);
  /** Layers that are still to be laid, the ones at a word first. */
  let left: number[] = [];
  let empty = true;
  const placeOf = (layer: number) =>
    1 / (1 / PARTED - ((layer + 0.5) / LAYERS) * (1 / PARTED - 1 / FAR));
  const fromWord = (layer: number) => {
    const away = placeOf(layer);
    return Math.abs(1 / PLACES[nearest(away)] - 1 / away);
  };
  const order = Array.from({ length: LAYERS }, (_, layer) => layer).sort(
    (a, b) => fromWord(a) - fromWord(b),
  );
  return {
    /** The light has changed, and the mist has yet to hear of it. */
    stir() {
      left = [...order];
    },
    get stirring() {
      return left.length > 0;
    },
    get empty() {
      return empty;
    },
    /** Works out so many cards more. Where there is no time for each layer, one stands for `thick` of them. */
    lay(search: Search, etched: number, full: readonly number[], many: number, thick = 1) {
      for (let i = 0; i < many && left.length; i++) {
        const first = Math.floor(left[0] / thick) * thick;
        const alike = (layer: number) => layer >= first && layer < first + thick;
        const light = search.light(placeOf(first + (thick - 1) / 2), etched);
        blurred(ctx, light);
        laying.run(sheet, { uLight: light, uSeen: SEEN, uShare, uFull: full });
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_3D, mist);
        for (const layer of left.filter(alike))
          gl.copyTexSubImage3D(gl.TEXTURE_3D, 0, 0, 0, layer, 0, 0, ...LAYER);
        left = left.filter((layer) => !alike(layer));
        empty = false;
      }
    },
    draw(
      { camera, away, lamps, full, light, lens, stops, hand }: Look,
      { pane, holes, many }: Search,
    ) {
      blurred(ctx, light);
      const z = (away / 1000) * SQUEEZED;
      const drawnAt = (place: number) => 1000 / (place * SQUEEZED);
      // The pass knows flat textures only, so this one waits where none of them comes.
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_3D, mist);
      room.program.use();
      gl.uniform1i(room.program.uniforms.uMist, 7);
      room.run(null, {
        uLook: columns(camera.look),
        uEye: eyeOf(camera),
        uMiddle: camera.middle,
        uView: camera.view,
        uAspect: camera.aspect,
        uLight: light,
        uPane: pane,
        uHoles: holes,
        uLamps: lamps,
        uFull: full,
        uShare,
        uCard: cardAt(away).map((side) => (0.55 * side) / 1000),
        uAway: z,
        uReach: (LAMPS[2].wave * away) / PIXEL / 1000,
        uHalf: (many * PIXEL) / 2000,
        uLayers: [drawnAt(PARTED), drawnAt(FAR)],
        uSeen: SEEN,
        uSteps: stops,
        uPixel: (2 * camera.view[0]) / camera.view[1] / gl.drawingBufferHeight,
        uLens: [...lens, hand?.[2] ?? 0],
        uHand: hand ? [hand[0], hand[1]] : [-1e4, -1e4],
      });
    },
  };
}
