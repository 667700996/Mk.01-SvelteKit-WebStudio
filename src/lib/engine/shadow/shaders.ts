/** The wall, the floor and the plaster, in the light of the lamp. */

const LIGHT = /* glsl */ `
uniform sampler2D uLamp;
uniform vec2 uReach;
uniform float uMiddle;
uniform float uSpot;
uniform float uTaps;
/** The light that reaches a point: up to sixteen looks at the lamp's picture, over a disc. */
float light(vec3 p, float soft, float slack) {
  vec2 at = vec2(p.x, p.z - uMiddle);
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float sum = 0.0;
  for (int i = 0; i < int(uTaps); i++) {
    float r = soft * sqrt((float(i) + 0.5) / uTaps), a = turn + float(i) * 2.39996;
    vec2 uv = (at + r * vec2(cos(a), sin(a))) / uReach * 0.5 + 0.5;
    sum += textureLod(uLamp, uv, 0.0).r < p.y - slack ? 0.0 : 1.0;
  }
  return sum / uTaps * smoothstep(uSpot, uSpot - 9.0, length(at));
}
vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
uniform vec3 uPaper, uInk, uAccent;
uniform float uDark;
`;

export const ROOM = /* glsl */ `#version 300 es
precision highp float;
${LIGHT}
uniform vec3 uEye, uRight, uUp, uAhead;
uniform vec2 uField;
uniform vec2 uShift;
uniform float uWall, uFloor, uTable;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 at = (vUv * 2.0 - 1.0) * uField + uShift;
  vec3 ray = uAhead + uRight * at.x + uUp * at.y;
  float t = (uWall - uEye.y) / ray.y;
  vec3 p = uEye + ray * t, paper = linear(uPaper), color;
  vec3 lamp = mix(vec3(1.0), mix(linear(uInk), vec3(1.0, 0.93, 0.82), 0.35), uDark);
  if (p.z > uFloor) {
    float lit = light(p, 0.55, 0.0);
    float near = smoothstep(0.0, 60.0, p.z - uFloor);
    vec3 shade = mix(mix(paper, linear(uInk), 0.09), paper * 0.8, uDark) * mix(0.93, 1.0, near);
    vec3 bright = mix(vec3(1.0), lamp * 0.72, uDark);
    // Inside the lamp's circle, whatever is not lit is the word.
    float inside = smoothstep(uSpot, uSpot - 9.0, length(vec2(p.x, p.z - uMiddle)));
    vec3 dark = mix(mix(paper, linear(uInk), 0.96), paper * 0.55, uDark);
    color = mix(shade, mix(dark, bright, lit / max(inside, 1e-3)), inside);
  } else {
    p = uEye + ray * (uFloor - uEye.z) / ray.z;
    float from = length(p.xy), wall = uWall - p.y;
    vec3 ground = mix(mix(paper, linear(uInk), 0.05), paper, uDark);
    float hid = 0.5 * smoothstep(uTable * 1.5, uTable * 0.8, from);
    // The bright wall lights the floor in front of it.
    float glow = exp(-wall / 70.0) * exp(-p.x * p.x / 9000.0);
    color = ground * (1.0 - hid) + lamp * glow * mix(0.05, 0.16, uDark);
    color *= mix(0.93, 1.0, smoothstep(0.0, 40.0, wall));
  }
  o = vec4(gamma(color), 1.0);
}`;

const VIEW = /* glsl */ `
uniform vec3 uEye, uRight, uUp, uAhead;
uniform vec2 uField, uShift;
vec4 seen(vec3 p) {
  vec3 to = p - uEye;
  float deep = dot(to, uAhead);
  return vec4((vec2(dot(to, uRight), dot(to, uUp)) - uShift * deep) / uField, deep * 1.002 - 20.0, deep);
}
`;
export const SOLID_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPoint;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in float aOpen;
uniform vec2 uTurn;
${VIEW}
out vec3 vPoint, vNormal;
out float vOpen;
vec3 turned(vec3 p) { return vec3(p.x * uTurn.x + p.y * uTurn.y, p.y * uTurn.x - p.x * uTurn.y, p.z); }
void main() {
  vPoint = turned(aPoint);
  vNormal = turned(aNormal);
  vOpen = aOpen;
  gl_Position = seen(vPoint);
}`;
export const SOLID_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
${LIGHT}
uniform vec3 uEye;
uniform float uIsTable;
in vec3 vPoint, vNormal;
in float vOpen;
out vec4 o;
void main() {
  vec3 n = normalize(vNormal), to = normalize(uEye - vPoint);
  float facing = max(-n.y, 0.0);
  float lit = facing > 0.0 ? facing * light(vPoint, 0.7, 1.6) : 0.0;
  vec3 plaster = mix(mix(linear(uPaper), vec3(0.93, 0.91, 0.87), mix(0.75, 0.8, uDark)), linear(uInk), uIsTable * mix(0.86, 0.0, uDark));
  plaster = mix(plaster, linear(uPaper) * 1.6 + 0.01, uIsTable * uDark);
  float open = vOpen * vOpen;
  // Light from the lamp, from the bright wall behind, and from the room.
  float wall = max(n.y, 0.0) * 0.5 + 0.5 * pow(1.0 - max(dot(n, to), 0.0), 3.0);
  vec3 color = plaster * (lit * mix(0.92, 1.0, uDark)
    + open * (mix(0.42, 0.055, uDark) + mix(0.16, 0.05, uDark) * n.z)
    + open * wall * mix(0.1, 0.16, uDark));
  color += linear(uAccent) * plaster * open * max(n.x, 0.0) * mix(0.35, 0.5, uDark) * (1.0 - lit);
  o = vec4(gamma(color), 1.0);
}`;
