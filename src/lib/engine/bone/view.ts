/** How the plate looks: its front, or its cut edge, or the wall behind in its shadow. */
export const VIEW = `#version 300 es
precision highp float;
uniform sampler2D uShape;
uniform sampler2D uForce;
uniform sampler2D uLetters;
uniform sampler2D uBend;
uniform vec2 uSheet;
uniform vec4 uFrame;   // where the picture begins, and its size, in mm
uniform vec2 uDeep;    // how far the back of the plate is shifted against its front
uniform float uPixel;
uniform float uFine;   // the level of the letters that has pixels as large
uniform float uForces;
uniform float uDark;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uPull;
uniform vec3 uPress;
in vec2 vUv;
out vec4 outColor;

vec3 linear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 gamma(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

float within(vec2 p) {
  vec2 rim = min(p, uSheet - p);
  return min(rim.x, rim.y);
}
/** More than a half inside the plate. */
float solid(vec2 p) {
  // No mip levels by themselves here: neighbouring pixels may be looking at far apart places.
  float s = max(textureLod(uShape, p / uSheet, 0.0).r, textureLod(uLetters, p / uSheet, uFine).r);
  return min(s, 0.5 + within(p));
}
/** The same with soft edges, for shadows. */
float cloud(vec2 p, float lod) {
  vec2 at = p / uSheet;
  float s = max(textureLod(uShape, at, lod).r, textureLod(uLetters, at, lod + 2.0).r);
  // Past the rim there is no plate, and the softer the look, the further it fades.
  return s * smoothstep(-2.5 * exp2(lod), 0.0, within(p));
}
vec2 slope(vec2 p) {
  const vec2 e = vec2(0.7, 0.0);
  return vec2(solid(p + e.xy) - solid(p - e.xy), solid(p + e.yx) - solid(p - e.yx));
}
/** Which way is out of the plate, near its edge. Smoother than the edge itself. */
vec2 outward(vec2 p) {
  const vec2 e = vec2(1.5, 0.0);
  vec2 g = vec2(cloud(p + e.xy, 1.0) - cloud(p - e.xy, 1.0), cloud(p + e.yx, 1.0) - cloud(p - e.yx, 1.0));
  return -normalize(g + 1e-6);
}

/** Colour of the material at a point of the plate. */
vec3 stuff(vec2 p) {
  float letter = smoothstep(0.35, 0.65, textureLod(uLetters, p / uSheet, uFine).r);
  float force = (textureLod(uForce, p / uSheet, 0.0).r * 255.0 - 128.0) / 127.0;
  vec3 plain = mix(linear(uPaper), linear(uInk), mix(0.32, 0.4, uDark));
  vec3 tint = linear(force > 0.0 ? uPull : uPress);
  float much = uForces * pow(min(abs(force), 1.0), 0.55);
  vec3 bone = mix(plain, tint, much);
  return mix(bone, mix(linear(uInk), tint, mix(0.02, 0.14, uDark) * much), letter);
}

void main() {
  vec2 p = uFrame.xy + vUv * uFrame.zw;
  // The picture is of the bent plate: look up where this point was before it bent.
  vec2 bend = texture(uBend, clamp(p, vec2(0.0), uSheet) / uSheet).xy;
  bend = texture(uBend, clamp(p - bend, vec2(0.0), uSheet) / uSheet).xy;
  p -= bend;

  vec3 paper = linear(uPaper);
  // The wall, a finger's breadth behind, in the shadow of the plate.
  vec2 behind = p - uDeep * 2.6;
  float shade = 0.4 * cloud(behind, 2.0) + 0.35 * cloud(behind - uDeep * 0.4, 3.0) + 0.25 * cloud(behind - uDeep * 0.8, 4.0);
  vec3 color = paper * (1.0 - mix(0.3, 0.7, uDark) * shade);

  // The cut edge: go from the front to the back until there is plate.
  const int STEPS = 20;
  float before = 0.0;
  for (int i = 1; i <= STEPS; i++) {
    float t = float(i) / float(STEPS);
    if (solid(p - uDeep * t) <= 0.5) { before = t; continue; }
    float after = t;
    for (int k = 0; k < 4; k++) {
      float mid = (before + after) / 2.0;
      if (solid(p - uDeep * mid) > 0.5) after = mid; else before = mid;
    }
    vec2 at = p - uDeep * after;
    vec2 away = outward(at);
    float light = 0.5 + 0.5 * dot(away, normalize(vec2(-0.5, 0.85)));
    vec3 side = stuff(at - away * 1.2);
    color = side * mix(mix(0.42, 0.25, uDark), mix(0.86, 0.75, uDark), light) * mix(1.0, 0.8, after);
    // A bright wall shines on the cut, or black letters on white would show no edge at all.
    color += paper * (1.0 - uDark) * mix(0.02, 0.12, light) * mix(1.0, 0.5, after);
    break;
  }

  // The front, with its edge as sharp as a pixel.
  float s = solid(p) - 0.5;
  float steep = max(length(slope(p)) / 1.4, 0.12);
  float cover = clamp(0.5 + s / steep / uPixel, 0.0, 1.0);
  vec3 front = stuff(p);
  // A thin bevel catches the light.
  vec2 turn = -slope(p);
  float rim = 1.0 - smoothstep(0.0, 0.9, s / steep);
  front *= 1.0 + mix(0.12, 0.3, uDark) * rim * dot(turn, vec2(-0.5, 0.85));
  color = mix(color, front, cover);
  outColor = vec4(gamma(clamp(color, 0.0, 1.0)), 1.0);
}`;
