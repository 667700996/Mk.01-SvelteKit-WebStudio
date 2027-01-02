/** How the sheet, its lines and the things beside it are drawn: where each corner is, and its light. */
import { SUNLIT } from "../gl/shade";
import { BY_PLACE, FRONT } from "./front";
import { WIDE } from "./mesh";

const PLACE = /* glsl */ `
uniform mat3 uLook, uSun;
uniform vec4 uView;             // tall, away, middle
uniform vec3 uMiddle;
uniform float uReach, uAspect;
uniform bool uCast;
out vec3 vNormal, vShade, vToEye;
vec3 toEye(vec3 p) { return vec3(0.0, 0.0, uView.y) * uLook - (p - uMiddle); }
/** How wide a pixel is there, in units of the paper. */
float pixelAt(vec3 p, float tall) {
  return 2.0 * uView.x * (uView.y - (uLook * (p - uMiddle)).z) / (uView.y * tall);
}
void place(vec3 p, vec3 normal) {
  vNormal = normal;
  vec3 q = uLook * (p - uMiddle);
  // The side that is seen is the one that must not lie in its own shadow.
  vToEye = toEye(p);
  vec3 off = dot(normal, vToEye) > 0.0 ? normal : -normal;
  vec3 sun = uSun * (p + (uCast ? 0.0 : 0.006 * uReach) * off - uMiddle) / uReach;
  vShade = sun * 0.5 + 0.5;
  float deep = uView.y - q.z;
  gl_Position = uCast
    ? vec4(sun.xy, -sun.z, 1.0)
    : vec4((q.x * uView.y - uView.z * deep) / (uView.x * uAspect), (q.y * uView.y - uView.w * deep) / uView.x, deep * 1.002 - 2.0, deep);
}`;

/** Where the points of the sheet are at this moment, with the thickness of the stack and the way of the cut. */
const FILM = /* glsl */ `
uniform highp sampler2D uFilm;
uniform float uFrame, uLayer;
uniform int uPoints;
uniform vec3 uShift;
uniform vec2 uCutTo; // how far along the cut has come, and how long it takes to come open
vec3 at(uint id, int frame) {
  int k = frame * uPoints + int(id);
  return texelFetch(uFilm, ivec2(k % ${WIDE}, k / ${WIDE}), 0).xyz;
}
vec3 now(uint id) {
  int frame = int(uFrame);
  float part = uFrame - float(frame);
  vec3 p = at(id, frame);
  return part > 0.0 ? mix(p, at(id, frame + 1), part) : p;
}
/** What a corner goes on top of its place in the film. */
vec3 more(vec3 p, float layers, float falls) {
  float open = smoothstep(0.0, 1.0, (uCutTo.x - p.x) / uCutTo.y);
  return vec3(0.0, 0.0, layers * uLayer) + falls * open * uShift;
}`;
export const SHEET = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in uvec3 aIds;
layout(location = 1) in vec4 aLooks; // layers below, falls out, its place, which one is the middle beside a fold
${FILM}
${PLACE}
${BY_PLACE}
flat out float vFalls, vPlace;
/** Whether a fold is seen from inside, which means that paper hides it, or should. */
bool isInside(vec3 p, vec3 end, vec3 beside) {
  vec3 along = normalize(end - p), middle = 0.5 * (p + end), outward = middle - beside;
  return dot(outward - dot(outward, along) * along, toEye(middle)) < 0.0;
}
void main() {
  vec3 p = now(aIds.x), q = now(aIds.y), r = now(aIds.z);
  vec3 normal = cross(q - p, r - p);
  vFalls = aLooks.y;
  vPlace = aLooks.z;
  place(p + more(p, aLooks.x, aLooks.y), normal / max(length(normal), 1e-9));
  if (!uCast && aLooks.w > 0.0 && (aLooks.w > 1.5 ? isInside(p, q, r) : isInside(p, r, q))) gl_Position = vec4(0.0);
  if (uSettled && !uCast) gl_Position.z = (2.0 * depthOf(abs(vPlace), 0.0) - 1.0) * gl_Position.w;
}`;
/** Half of a line, on the face to its left, and as wide on the screen wherever it is. */
export const LINE = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
layout(location = 0) in uvec3 aIds;
layout(location = 1) in vec4 aLooks; // layers below, falls out, its place, its look
uniform vec2 uSize;
${FILM}
${PLACE}
flat out float vPlace, vLine;
void main() {
  vec3 from = now(aIds.x), to = now(aIds.y);
  vec3 along = to - from;
  vec3 normal = cross(along, now(aIds.z) - from);
  normal /= max(length(normal), 1e-9);
  vec3 across = normalize(cross(normal, along) + 1e-12);
  vec3 p = gl_VertexID < 2 ? from : to;
  // A face that is seen from the edge shows less of its line.
  vec2 way = normalize((uLook * along).xy + 1e-9), side = (uLook * across).xy;
  float seen = max(abs(way.x * side.y - way.y * side.x), 0.2);
  vPlace = aLooks.z;
  vLine = aLooks.w;
  vec3 shift = more(p, aLooks.x, aLooks.y);
  if ((gl_VertexID & 1) == 1) p += across * (aLooks.w > 4.5 ? 1.6 : 1.0) * uSize.x * pixelAt(p, uSize.y) / seen;
  place(p + shift, normal);
}`;
export const SOLID = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
uniform vec3 uSize, uAt;
${PLACE}
void main() { place(aPoint * uSize + uAt, aNormal); }`;
const LIGHT = /* glsl */ `
in vec3 vNormal, vShade, vToEye;
uniform vec3 uToSun;
uniform float uDark;
out vec4 o;
${SUNLIT}
vec3 lit(vec3 tint, float ground, float inside) {
  vec3 n = normalize(vNormal);
  if (dot(n, vToEye) < 0.0) n = -n;
  float sun = sunlit(vShade, 0.004, 0.001 + inside);
  if (ground > 0.5) return tint * mix(uDark > 0.5 ? 0.42 : 0.8, 1.0, sun);
  return tint * (0.56 + 0.12 * n.z + 0.42 * max(0.0, dot(n, uToSun)) * sun);
}`;
const PRINT = /* glsl */ `
flat in float vFalls, vPlace;
uniform vec3 uFront, uBack, uPrint, uPrintBack;
uniform float uReach;
${LIGHT}
${FRONT}
/** What is not to be seen casts no shadow on what is. */
vec4 printed(bool close) {
  bool front = dot(vNormal, vToEye) > 0.0;
  vec3 tint = vFalls > 0.5 ? (front ? uPrint : uPrintBack) : (front ? uFront : uBack);
  return vec4(lit(tint, 0.0, close ? 0.5 * uDepth / uReach : 0.0), 1.0);
}`;
export const SHEET_COLOUR = /* glsl */ `#version 300 es
precision highp float;
${PRINT}
void main() {
  bool close = isClose(isTurned(vPlace, vNormal, vToEye));
  gl_FragDepth = shownAt(abs(vPlace), close, 0.0);
  // Most paper lies under other paper. It is not worth its light.
  if (isCovered(gl_FragDepth)) discard;
  o = printed(close);
}`;
/** The same without the light, to find out what is on top. */
export const SHEET_ORDER = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace;
${FRONT}
void main() { gl_FragDepth = shownAt(abs(vPlace), isClose(isTurned(vPlace, vNormal, vToEye)), 0.0); }`;
/** The same once the order alone counts. It leaves the depth as it is, so what is hidden is never begun. */
export const SETTLED_COLOUR = /* glsl */ `#version 300 es
precision highp float;
${PRINT}
void main() { o = printed(true); }`;
/** For the first look, and for the light: only where the paper is, and whether it shows its last side. */
export const SHEET_PLACE = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace;
out vec4 o;
${FRONT}
void main() { o = vec4(float(isTurned(vPlace, vNormal, vToEye))); }`;
export const LINE_COLOUR = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal, vToEye;
flat in float vPlace, vLine;
uniform vec3 uLines, uWrong;
uniform float uDrawn, uParted;
out vec4 o;
${FRONT}
void main() {
  gl_FragDepth = shownAt(abs(vPlace), isClose(isTurned(vPlace, vNormal, vToEye)), 1.0);
  // Mountains are darker than valleys.
  float dark = vLine < 1.5 ? 0.6 * uDrawn : vLine < 2.5 ? 0.28 * uDrawn : vLine < 3.5 ? 0.4 : vLine < 4.5 ? 0.4 * uParted : 1.0;
  o = vec4(vLine > 4.5 ? uWrong : uLines, dark);
}`;
export const SOLID_COLOUR = /* glsl */ `#version 300 es
precision highp float;
uniform bool uCast;
uniform vec3 uTint;
uniform float uGround;
${LIGHT}
${FRONT}
void main() {
  // Whatever stands on the table may stand behind paper. Paper has other depths, but its nearest is known.
  if (!uCast && uGround < 0.5 && isBehind()) discard;
  gl_FragDepth = uCast ? gl_FragCoord.z : 0.5 + 0.5 * gl_FragCoord.z;
  o = uCast ? vec4(1.0) : vec4(lit(uTint, uGround, 0.0), 1.0);
}`;
