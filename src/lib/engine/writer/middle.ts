/**
 * The true middle of every stroke. What thinning leaves is bent: it leans towards every line that
 * joins, curls into corners, and stops short of the ends. But it knows which stroke is where. So
 * each of its points looks to the left and to the right until the ink ends, and steps to the
 * middle. Where strokes meet there is none: there the lines go straight on until they cross.
 */
import { between } from "../between";
import type { Point } from "../ground/planar";
import { far, lengthOf, smooth, spaced, towards, type Line } from "./lines";
import type { Web } from "./web";

/** How often every point looks to both sides and steps to the middle. Later steps hardly move it. */
const ROUNDS = 4;
/** A stroke is no wider than so many times what it usually is. Where it is, others have joined it. */
const JOINED = 1.1;
/** And they have done so a little earlier than one can tell: so many strokes' widths. */
const EARLIER = 0.2;
/** A line that is to say where it goes on does so from where nothing at all has joined it yet. */
const PURE = 1.03;
/** Close to its end a stroke that looks narrower than this is cut off at a slant. */
const CUT = 0.93;
/** The direction of a line is taken over so many strokes' widths, and close to its end over fewer. */
const AIM = 0.9;
const END_AIM = 0.5;
/** Lines that bend by less than this (the cosine) go through a wide place without a corner. */
const STRAIGHT = Math.cos(0.3);
/** No crossing moves by more than so many strokes' widths: where two lines hardly cross, it could. */
const ASTRAY = 1.3;
/** Two lines cross somewhere if they differ by more than this (the sine). */
const PARALLEL = 0.2;
/** A corner is no farther ahead than so many strokes' widths, and only a sharp one is so far. */
const AHEAD = 3.5;
const BLUNT = 2.5;
/** A dot wider than so many pens is gone round. A pen that only comes down would leave a rim bare. */
const LARGE = 1.15;
/** Steps of a look to the side, in pixels. */
const LOOK = 0.5;
/** A line this long, in strokes' widths, knows its own direction. A shorter one counts for less. */
const SURE = 2;
/** A shoot no longer than this, in strokes' widths, has no direction of its own. */
const SHOOT = 2;
/** It goes on from a line across the crossing that it continues, more or less (the cosine). */
const ONWARDS = 0.8;

/** Tells how far it is from a place to the end of the ink, in one direction. */
function looker(ink: Uint8Array, width: number, height: number, most: number) {
  const read = between(ink, width, height);
  // The first pixel reaches from 0 to 1, and its middle is at a half.
  const dark = (x: number, y: number) => read(x - 0.5, y - 0.5) - 127.5;
  return ([x, y]: Point, [dx, dy]: Point) => {
    let before = dark(x, y);
    if (before <= 0) return 0;
    for (let way = LOOK; way <= most; way += LOOK) {
      const here = dark(x + way * dx, y + way * dy);
      if (here <= 0) return way - LOOK + (LOOK * before) / (before - here);
      before = here;
    }
    return most;
  };
}
type Look = ReturnType<typeof looker>;

/** The direction of a line at each of its points, over a few on either side. */
const headings = (line: Line, over: number) =>
  line.map((_, i) =>
    towards(line[Math.max(0, i - over)], line[Math.min(line.length - 1, i + over)]),
  );

const median = (values: number[]) => values.toSorted((a, b) => a - b)[values.length >> 1];

/** Which points have a stroke of its usual width around them, and how far each is from its middle. */
function asideOf(line: Line, look: Look, stroke: number) {
  const ways = headings(line, Math.round(stroke / 3));
  const seen = line.map((point, i) => {
    const [dx, dy] = ways[i];
    return { left: look(point, [dy, -dx]), right: look(point, [-dy, dx]), across: [dy, -dx] };
  });
  const widths = seen.map(({ left, right }) => left + right);
  const usual = median(widths);
  const alone = seen.map(({ left, right }, i) => {
    const near = Math.min(i, line.length - 1 - i) < stroke;
    return (
      left > 0 && right > 0 && widths[i] < JOINED * usual && (!near || widths[i] > CUT * usual)
    );
  });
  const near = Math.round(EARLIER * stroke);
  return seen.map(({ left, right, across }, i) => ({
    wide: widths[i],
    pure: left > 0 && right > 0 && widths[i] < PURE * usual,
    clear: alone.slice(Math.max(0, i - near), i + near + 1).every(Boolean),
    by: [((left - right) / 2) * across[0], ((left - right) / 2) * across[1]] as Point,
  }));
}

/** Moves every point to the middle. One without a middle goes along with the nearest that have one. */
function centred(line: Line, look: Look, stroke: number) {
  const aside = asideOf(line, look, stroke);
  const clear = aside.map((one) => one.clear);
  const moved = line.map(([x, y], i): Point => {
    let [a, b] = [i, i];
    while (a >= 0 && !clear[a]) a--;
    while (b < line.length && !clear[b]) b++;
    if (a < 0 && b >= line.length) return [x, y];
    const [from, to] = [aside[a < 0 ? b : a].by, aside[b >= line.length ? a : b].by];
    const part = a < 0 || b >= line.length || a === b ? 0 : (i - a) / (b - a);
    return [x + from[0] + part * (to[0] - from[0]), y + from[1] + part * (to[1] - from[1])];
  });
  return { line: moved, clear, pure: aside.map((one) => one.pure) };
}

/** A line that goes on straight: a point on it, its direction, and how much that is to be trusted. */
interface Ray {
  from: Point;
  way: Point;
  sure: number;
}
const along = ({ from, way }: Pick<Ray, "from" | "way">, much: number): Point => [
  from[0] + much * way[0],
  from[1] + much * way[1],
];

/** How far one can go along a ray, up to so much, until a pen would reach over the edge ahead. */
function until(ray: Ray, most: number, ahead: Point, look: Look, stroke: number): number {
  let way = 0;
  while (way < most && look(along(ray, way + LOOK / 5), ahead) > stroke / 2 - LOOK / 5)
    way += LOOK / 5;
  return Math.min(way, most);
}

/** The corner that two rays make, if they cross ahead of both. Where that would be too near to the end
 * of the ink, as in the sharp feet of a W, the corner is cut off: each goes as far as it may. */
function meeting(a: Ray, b: Ray, look: Look, stroke: number): Line | null {
  const turn = a.way[0] * b.way[1] - a.way[1] * b.way[0];
  if (Math.abs(turn) < PARALLEL) return null;
  const [dx, dy] = [b.from[0] - a.from[0], b.from[1] - a.from[1]];
  const first = (dx * b.way[1] - dy * b.way[0]) / turn;
  const second = (dx * a.way[1] - dy * a.way[0]) / turn;
  if (Math.min(first, second) < -LOOK || Math.max(first, second) > AHEAD * stroke) return null;
  const ahead = towards([a.from[0] + dx / 2, a.from[1] + dy / 2], along(a, first));
  const [c, d] = [until(a, first, ahead, look, stroke), until(b, second, ahead, look, stroke)];
  return c === first && d === second ? [along(a, first)] : [along(a, c), along(b, d)];
}

/** How the line comes to its point `i`, if one follows it from `side` (1: from the start). */
function rayAt(line: Line, i: number, side: 1 | -1, over: number, stroke: number): Ray {
  const back = Math.round(over * stroke);
  return {
    from: line[i],
    way: towards(line[Math.min(line.length - 1, Math.max(0, i - side * back))], line[i]),
    sure: Math.min(1, (side > 0 ? i : line.length - 1 - i) / (SURE * stroke)),
  };
}

/** Wide places within a line: a corner where its two halves cross, or nothing to do. */
function cornered(line: Line, clear: boolean[], look: Look, stroke: number): Line {
  const out: Line = [];
  let i = 0;
  while (i < line.length) {
    if (clear[i] || !out.length) {
      out.push(line[i++]);
      continue;
    }
    let end = i;
    while (end < line.length && !clear[end]) end++;
    if (end < line.length) {
      const [a, b] = [rayAt(line, i - 1, 1, AIM, stroke), rayAt(line, end, -1, AIM, stroke)];
      const bend = -(a.way[0] * b.way[0] + a.way[1] * b.way[1]);
      // A long wide place where the line turns but little is a swelling, not a corner.
      const sharp = bend < (end - i < BLUNT * stroke ? STRAIGHT : 0);
      const corner = sharp && meeting(a, b, look, stroke);
      if (corner) {
        // Every corner is a point of the line, or the next step would round it.
        let from = line[i - 1];
        for (const point of [...corner, line[end]]) {
          out.push(...spaced([from, point], 1).slice(1));
          from = point;
        }
        out.pop();
        i = end;
        continue;
      }
    }
    out.push(...line.slice(i, end));
    i = end;
  }
  return out;
}

/** The place that is nearest to all rays, and, hardly, to where the crossing was. */
function crossing(was: Point, rays: Ray[]): Point {
  // Least squares: each ray asks that the place be not beside it.
  const weak = 0.02;
  let [a, b, c, u, v] = [weak, 0, weak, weak * was[0], weak * was[1]];
  for (const { from, way, sure } of rays) {
    const [nx, ny] = [-way[1], way[0]];
    const off = sure * (nx * from[0] + ny * from[1]);
    a += sure * nx * nx;
    b += sure * nx * ny;
    c += sure * ny * ny;
    u += nx * off;
    v += ny * off;
  }
  const det = a * c - b * b;
  return [(c * u - b * v) / det, (a * v - b * u) / det];
}

/** Directions all around. */
const AROUND = Array.from({ length: 24 }, (_, i): Point => {
  const angle = (2 * Math.PI * i) / 24;
  return [Math.cos(angle), Math.sin(angle)];
});

/** Steps back from an edge that is nearer than half a pen. */
function inside(place: Point, look: Look, stroke: number): Point {
  let now = place;
  for (let round = 0; round < 3; round++) {
    const sides = AROUND.map((way) => look(now, way));
    const near = Math.min(...sides);
    const way = AROUND[sides.indexOf(near)];
    if (near <= 0 || near >= stroke / 2) break;
    now = along({ from: now, way }, near - stroke / 2);
  }
  return now;
}

/** An end of a line goes on, or back, to where a round pen just touches the end of the stroke. */
function ended(line: Line, look: Look, back: number, stroke: number): Line {
  const near = Math.round(back * stroke);
  if (line.length < 3 * near) return line;
  const kept = line.slice(0, -near);
  const ray = rayAt(kept, kept.length - 1, 1, END_AIM, stroke);
  const more = look(ray.from, ray.way) - stroke / 2;
  return more > 0 ? [...kept, ...spaced([ray.from, along(ray, more)], 1).slice(1)] : line;
}

/** How wide most strokes are, seen from the middle of them: `about` need only say so roughly. */
function measured(web: Web, look: Look, about: number): number {
  const widths = web.edges.flatMap((edge) => {
    if (edge.length < about) return [];
    const { line, clear } = centred(smooth(edge.line, Math.round(about)), look, about);
    return asideOf(line, look, about).flatMap(({ wide }, i) => (clear[i] ? [wide] : []));
  });
  return widths.length ? median(widths) : about;
}

/** The same web with every line in the middle of its stroke, and how wide most strokes are, in
 * pixels: `about` need only say so roughly. `ink` is how opaque each pixel is. */
export function straightened(
  web: Web,
  ink: Uint8Array,
  width: number,
  height: number,
  about: number,
): { web: Web; stroke: number } {
  const look = looker(ink, width, height, 3 * about);
  const stroke = measured(web, look, about);
  const ends = web.nodes.map((_, n) =>
    web.edges.reduce((sum, { from, to }) => sum + Number(from === n) + Number(to === n), 0),
  );
  const edges = web.edges.map((edge) => {
    const none = edge.line.map(() => false);
    if (edge.length < stroke) return { ...edge, clear: none, pure: none };
    let line = spaced(smooth(edge.line, Math.round(stroke)), 1);
    let [clear, pure] = [none, none];
    const free = [edge.from, edge.to].map((node) => ends[node] === 1);
    // A short shoot is all crossing and end, and has no middle. See below.
    const rounds = line.length < SHOOT * stroke && free[0] !== free[1] ? 0 : ROUNDS;
    for (let round = 0; round < rounds; round++) {
      // What thinning left of an end is not to be trusted. What the first round made of it is.
      const back = round ? 0.25 : 0.5;
      if (free[1]) line = ended(line, look, back, stroke);
      if (free[0]) line = ended(line.reverse(), look, back, stroke).reverse();
      ({ line, clear, pure } = centred(line, look, stroke));
      line = smooth(line, 2);
    }
    if (!rounds) clear = pure = line.map(() => false);
    return { ...edge, line, clear, pure };
  });
  return { web: joined(web, edges, ends, look, stroke), stroke };
}

interface Traced {
  from: number;
  to: number;
  line: Line;
  /** Which of its points have a middle, and where nothing else is near. */
  clear: boolean[];
  pure: boolean[];
}

/** How many points at the start of a line are lost in a crossing. None, if it is all crossing. */
function lost({ clear, pure }: Pick<Traced, "clear" | "pure">, stroke: number): number {
  for (const all of [pure, clear]) {
    const first = all.findIndex((on, i) => on && all[i + 1] && all[i + 2]);
    if (first >= 0 && first < 2 * stroke) return first;
  }
  return 0;
}

/** A dot: gone round, if it is wider than the pen, and otherwise only touched. */
function dotted(line: Line, look: Look, stroke: number): Line {
  let middle = line[0];
  let radius = 0;
  for (let round = 0; round < 3; round++) {
    const seen = AROUND.map((way) => look(middle, way));
    radius = seen.reduce((sum, much) => sum + much / AROUND.length, 0);
    const mean = (k: 0 | 1) =>
      seen.reduce((sum, much, i) => sum + (2 * much * AROUND[i][k]) / AROUND.length, 0);
    middle = [middle[0] + mean(0), middle[1] + mean(1)];
  }
  if (2 * radius < LARGE * stroke) return [middle, [middle[0] + LOOK, middle[1]]];
  return [...AROUND, AROUND[0]].map((way) => along({ from: middle, way }, radius - stroke / 2));
}

/** Brings the lines together again, in crossings that they agree on. */
function joined({ nodes }: Web, edges: Traced[], ends: number[], look: Look, stroke: number): Web {
  const rays: Ray[][] = nodes.map(() => []);
  const short = (from: number, to: number) => to - from < stroke;
  const cut = edges.map(({ line, clear, pure, from, to }) => {
    const last = line.length - 1;
    const back = { clear: clear.toReversed(), pure: pure.toReversed() };
    const a = ends[from] > 1 ? lost({ clear, pure }, stroke) : 0;
    const b = ends[to] > 1 ? last - lost(back, stroke) : last;
    if (short(a, b)) return [0, last];
    rays[from].push(rayAt(line, a, -1, AIM, stroke));
    rays[to].push(rayAt(line, b, 1, AIM, stroke));
    return [a, b];
  });
  /** The line across the crossing that a short shoot continues. It gets its direction from both. */
  const through = edges.map(({ from, to, line }): Ray | null => {
    if (line.length > SHOOT * stroke || (ends[from] === 1) === (ends[to] === 1)) return null;
    const [n, tip] = ends[to] === 1 ? [from, line[line.length - 1]] : [to, line[0]];
    const way = towards(nodes[n], tip);
    const ray = rays[n].find((one) => one.way[0] * way[0] + one.way[1] * way[1] > ONWARDS);
    if (!ray) return null;
    const [left, right] = [
      look(tip, [ray.way[1], -ray.way[0]]),
      look(tip, [-ray.way[1], ray.way[0]]),
    ];
    if (left > 0 && right > 0 && left + right < JOINED * stroke) {
      const aside = (left - right) / 2;
      ray.way = towards(ray.from, [tip[0] + aside * ray.way[1], tip[1] - aside * ray.way[0]]);
      ray.sure = 1;
    }
    return ray;
  });
  const places = nodes.map((was, n): Point => {
    if (ends[n] < 2 || rays[n].length < 2) return was;
    const now = crossing(was, rays[n]);
    return inside(far(now, was) < ASTRAY * stroke ? now : was, look, stroke);
  });
  /** A short shoot: straight on until the pen touches the end of the stroke. */
  const shoot = (at: number, { way }: Ray): Line | null => {
    const much = look(places[at], way) - stroke / 2;
    return much > 0 ? spaced([places[at], along({ from: places[at], way }, much)], 1) : null;
  };
  const lines = edges.map(({ from, to, line, clear }, e): Line => {
    const [a, b] = cut[e];
    if (ends[from] === 1 && ends[to] === 1 && lengthOf(line) < stroke)
      return dotted(line, look, stroke);
    const ray = through[e];
    const grown = ray && shoot(ends[to] === 1 ? from : to, ray);
    if (grown) return ends[to] === 1 ? grown : grown.reverse();
    let middle = cornered(line.slice(a, b + 1), clear.slice(a, b + 1), look, stroke);
    if (ends[from] > 1) middle = [...spaced([places[from], middle[0]], 1).slice(0, -1), ...middle];
    const last = middle[middle.length - 1];
    if (ends[to] > 1) middle = [...middle, ...spaced([last, places[to]], 1).slice(1)];
    return middle;
  });
  return {
    nodes: places.map((place, n) => {
      const e = ends[n] === 1 ? edges.findIndex(({ from, to }) => from === n || to === n) : -1;
      return e < 0 ? place : edges[e].from === n ? lines[e][0] : lines[e][lines[e].length - 1];
    }),
    edges: edges.map(({ from, to }, e) => ({
      from,
      to,
      line: lines[e],
      length: lengthOf(lines[e]),
    })),
  };
}
