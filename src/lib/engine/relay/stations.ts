/**
 * Six hands that pass on a word. Each is given a picture and nothing else, not even that it is a word.
 * It works out what would make that picture, lets it happen by the laws of its own trade, and passes
 * on what came of it. All of them do in earnest what the labs do.
 */
import { findSound, printOf, SOLD } from "../audio/find";
import { FINE, HIGHEST, LETTERS, LOWEST, NOTE, RATE, strength } from "../audio/picture";
import { BOX, copyOf, createMover, RADIUS, turnRound, type Gas } from "../gas/gas";
import { placesIn } from "../gas/places";
import { REACH, warmed } from "../gas/work";
import { distances } from "../glyph/distance";
import { EITHER, past, plotsOf, ROOM, type Plot } from "../life/past";
import { step, type Field } from "../life/rule";
import { scattered } from "../optics/design";
import { glassDefaults, type Glass } from "../optics/glass";
import { shapeLens, trace } from "../optics/lens";
import { normalise, transport } from "../optics/transport";
import { hashString } from "../random";
import { PLINTH } from "../shadow/arrange";
import { brace, carve, type Drawing } from "../shadow/carve";
import { cast, skin, type Skin } from "../shadow/skin";
import { build, run, TEETH, type Works } from "../writer/machine";
import { SHEET } from "../writer/parts";
import { thin, write } from "../writer/strokes";
import { at, blank, eye, HIGH, pictureOf, soften, stroke, WIDE, type Picture } from "./picture";

/** What a hand has done. */
export interface Work {
  /** The cause it found, as something to look at. */
  cause: Picture;
  /** What came of it, to be passed on. */
  out: Picture;
  /** A measure or two of the cause. */
  said: string;
}
/** Goes on in steps, so that others get a turn. */
type Steps<T> = Generator<void, T>;
/**
 * What a hand can do. The picture goes into `find` alone. What is passed on comes out of `happen`,
 * and that is given the cause and nothing else: there is no way round it.
 */
interface Hand<Cause> {
  /** Works out what would make a picture, seen as ink or no ink. */
  find(seen: Uint8Array): Steps<Cause>;
  /** Lets it happen. */
  happen(cause: Cause): Steps<Picture> | Picture;
  show(cause: Cause): { picture: Picture; said: string };
}

const count = (n: number, thing: string) =>
  `${n.toLocaleString("en")} ${thing}${n === 1 ? "" : "s"}`;

/** Stretches a field of numbers over the greys. */
function greys(field: ArrayLike<number>, width: number, height: number): Picture {
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < field.length; i++) {
    low = Math.min(low, field[i]);
    high = Math.max(high, field[i]);
  }
  const span = high - low || 1;
  return { width, height, ink: Float32Array.from(field, (v) => (v - low) / span) };
}

// Light ----------------------------------------------------------------------------

/** Light between the letters, against 1 on them: a pane cannot leave a place dark. */
const FLOOR = 0.1;
const RAYS = 600_000;
/** Points of a pane. */
const PANE = { width: WIDE / 2, height: HIGH / 2 };

/** The heights of a pane, and how it hangs over the table. */
interface Relief {
  relief: Float64Array;
  pane: Glass;
}
/** Glass that throws the picture on a table. */
const glass: Hand<Relief> = {
  *find(seen) {
    const { width, height } = PANE;
    // Row 0 of a pane is the one nearest to the reader.
    const wanted = new Float64Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = 2 * (height - 1 - y) * WIDE + 2 * x;
        const ink = (seen[i] + seen[i + 1] + seen[i + WIDE] + seen[i + WIDE + 1]) / 4;
        wanted[y * width + x] = FLOOR + (1 - FLOOR) * ink;
      }
    let psi: Float64Array | null = null;
    for (const one of transport(normalise(wanted), PANE)) {
      psi = one.psi;
      yield;
    }
    const relief = shapeLens(psi!, PANE, { ...glassDefaults, thick: 0 });
    return {
      relief,
      pane: { ...glassDefaults, thick: 2 + relief.reduce((a, b) => Math.max(a, b)) },
    };
  },
  *happen({ relief, pane }) {
    const { width, height } = PANE;
    const landed = trace(relief, PANE, pane, { rays: RAYS, random: scattered() });
    yield;
    // As for a camera: the brightest hundredth of the table is white.
    const order = Float64Array.from(landed).sort();
    const bright = order[Math.floor(0.99 * order.length)] || 1;
    const table = { width, height, ink: Float32Array.from(landed) };
    const out = blank();
    for (let y = 0; y < HIGH; y++)
      for (let x = 0; x < WIDE; x++)
        out.ink[y * WIDE + x] = Math.min(
          1,
          at(table, (x + 0.5) / 2, height - (y + 0.5) / 2) / bright,
        );
    return out;
  },
  /** The pane as it shines when it is held to a window: its slopes. */
  show({ relief }) {
    const { width, height } = PANE;
    const slopes = relief.map((z, i) => {
      const [x, y] = [i % width, Math.floor(i / width)];
      const right = relief[y * width + Math.min(width - 1, x + 1)];
      const above = relief[Math.min(height - 1, y + 1) * width + x];
      return right - z - (above - z);
    });
    const shine = greys(slopes, width, height);
    const picture = blank(width, height);
    for (let y = 0; y < height; y++)
      picture.ink.set(
        shine.ink.subarray((height - 1 - y) * width, (height - y) * width),
        y * width,
      );
    const deep = relief.reduce((a, b) => Math.max(a, b)) - relief.reduce((a, b) => Math.min(a, b));
    return {
      picture,
      said: `A pane of glass, ${deep.toFixed(1)} mm from its thinnest to its thickest`,
    };
  },
};

// Sound ----------------------------------------------------------------------------

/** A sound that looks like the picture: its samples, `SOLD` a second. */
const sound: Hand<Float32Array> = {
  *find(seen) {
    const { width, height } = LETTERS;
    const middle = pictureOf(seen);
    const letters = new Float32Array(width * height);
    const scale = WIDE / width;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        letters[(height - 1 - y) * width + x] = at(
          middle,
          (x + 0.5) * scale,
          HIGH / 4 + (y + 0.5) * scale,
        );
    for (const news of findSound({ letters, voice: "solid" })) {
      if (news.type === "done") return news.samples;
      yield;
    }
    throw new Error("no sound");
  },
  /** How it looks: when, and at which pitch, there is how much of it. */
  happen(samples) {
    const every = SOLD / RATE;
    const seen = printOf(
      Float32Array.from({ length: samples.length / every }, (_, i) => samples[i * every]),
    );
    const { columns, pitches, from, step: apart } = FINE;
    const print = blank(columns, pitches);
    for (let j = 0; j < columns; j++)
      for (let k = 0; k < pitches; k++)
        print.ink[k * columns + j] = Math.min(1, strength(seen[j * pitches + k]));
    const [bottom, top] = [(LOWEST - 0.5) * NOTE, (HIGHEST + 0.5) * NOTE];
    const out = blank();
    for (let y = HIGH / 4; y < (3 * HIGH) / 4; y++)
      for (let x = 0; x < WIDE; x++) {
        const pitch = top - ((y + 0.5 - HIGH / 4) / (HIGH / 2)) * (top - bottom);
        out.ink[y * WIDE + x] = at(
          print,
          ((x + 0.5) / WIDE) * columns,
          (pitch - from) / apart + 0.5,
        );
      }
    return out;
  },
  show(samples) {
    const picture = blank();
    const loudest = samples.reduce((a, b) => Math.max(a, Math.abs(b)), 1e-9);
    const each = samples.length / WIDE;
    for (let x = 0; x < WIDE; x++) {
      let most = 0;
      for (let i = Math.floor(x * each); i < (x + 1) * each; i++)
        most = Math.max(most, Math.abs(samples[i] ?? 0));
      const tall = 1 + 0.9 * (HIGH / 2) * (most / loudest);
      for (let y = Math.ceil(HIGH / 2 - tall); y < HIGH / 2 + tall; y++)
        picture.ink[y * WIDE + x] = 1;
    }
    return { picture, said: `${(samples.length / SOLD).toFixed(1)} seconds of sound` };
  },
};

// Cams -----------------------------------------------------------------------------

type Spot = [x: number, y: number];
/** Three cams, and how the paper lies under the pen. */
interface Writer {
  works: Works;
  /** How thick the pen writes, in points of the picture. */
  thick: number;
  /** Millimetres to a point, and the point in the middle of what is written. */
  scale: number;
  middle: Spot;
}
const middleOf = (spots: Spot[]) => {
  const [low, high] = [
    [Infinity, Infinity],
    [-Infinity, -Infinity],
  ];
  for (const spot of spots)
    for (const k of [0, 1]) {
      low[k] = Math.min(low[k], spot[k]);
      high[k] = Math.max(high[k], spot[k]);
    }
  return {
    middle: [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2] as Spot,
    wide: high[0] - low[0],
    tall: high[1] - low[1],
  };
};

/** A machine that writes along the middle of all lines, with a pen as thick as most of them are. */
const machine: Hand<Writer> = {
  *find(seen) {
    const inside = distances(
      seen.map((on) => 255 * on),
      WIDE,
      HIGH,
    );
    const thinned = thin(seen, WIDE, HIGH);
    const halves = inside.filter((_, i) => thinned[i]).sort();
    const thick = 2 * halves[Math.floor(halves.length / 2)];
    const { lines } = write(seen, WIDE, HIGH, thick);
    yield;
    const { middle, wide, tall } = middleOf(lines.flat());
    const scale = Math.min(SHEET.width / Math.max(1, wide), SHEET.height / Math.max(1, tall));
    const work = build(lines.map((line) => line.map(([u, v]) => [scale * u, scale * v])));
    let one = work.next();
    for (; !one.done; one = work.next()) yield;
    if (!one.value) throw new Error("no machine");
    return { works: one.value, thick, scale, middle };
  },
  *happen({ works, thick, scale, middle: [across, down] }) {
    const turning = run(works.machine, works.cams, 7200);
    let turned = turning.next();
    for (; !turned.done; turned = turning.next()) yield;
    const { pen, down: writes } = turned.value;
    // The paper lies so that the middle of what is written comes to the middle of the place for it.
    const { middle } = middleOf(pen.filter((_, i) => writes[i]));
    const out = blank();
    let line: Spot[] = [];
    const lift = () => {
      if (line.length) stroke(out, line, thick);
      line = [];
    };
    pen.forEach(([x, y], i) => {
      if (!writes[i]) return lift();
      line.push([across - (x - middle[0]) / scale, down + (y - middle[1]) / scale]);
    });
    lift();
    return out;
  },
  show({ works: { cams } }) {
    const picture = blank();
    const most = Math.max(...cams.map((cam) => cam.reduce((a, b) => Math.max(a, b))));
    const large = Math.min(WIDE / 6.6, HIGH / 2.2) / most;
    cams.forEach((cam, k) => {
      const [x, y] = [(WIDE * (2 * k + 1)) / 6, HIGH / 2];
      const rim = Array.from({ length: TEETH / 8 + 1 }, (_, i): Spot => {
        const angle = (2 * Math.PI * i * 8) / TEETH;
        const far = large * cam[(8 * i) % TEETH];
        return [x + far * Math.cos(angle), y - far * Math.sin(angle)];
      });
      stroke(picture, rim, 2.5);
      stroke(picture, [[x, y]], 9);
    });
    return { picture, said: `Three cams, ${Math.round(2 * most)} mm wide, turned once` };
  },
};

// Marbles --------------------------------------------------------------------------

/** Points of the picture to the radius of a marble. */
const MARBLE = (WIDE * RADIUS) / BOX.width;
/** Steps between two turns of the others. */
const STRIDE = 200;

function* go(gas: Gas, steps: number): Steps<void> {
  const move = createMover(gas.now.length / 2);
  for (let done = 0; done < steps; done += STRIDE) {
    move(gas, STRIDE);
    yield;
  }
}
const drawn = ({ now }: Gas, to: Picture) => {
  for (let i = 0; i < now.length; i += 2)
    stroke(
      to,
      [
        [
          (now[i] / RADIUS) * MARBLE,
          to.height / 2 - ((now[i + 1] - BOX.height / 2) / RADIUS) * MARBLE,
        ],
      ],
      2 * MARBLE,
    );
  return to;
};

/** A gas that comes together as the picture for a moment. */
const marbles: Hand<Gas> = {
  *find(seen) {
    const high = BOX.height / RADIUS;
    const places = placesIn((x, y) => {
      const [u, v] = [Math.floor(x * MARBLE), Math.floor(HIGH / 2 - (y - high / 2) * MARBLE)];
      return v >= 0 && v < HIGH && seen[v * WIDE + u] === 1;
    });
    if (!places.length) throw new Error("no marbles");
    // They move in the picture as in a gas. Run backwards, that is where they come from.
    const gas = warmed(places, hashString(String(places.length)));
    turnRound(gas);
    yield* go(gas, REACH);
    turnRound(gas);
    return gas;
  },
  *happen(gas) {
    const now = copyOf(gas);
    yield* go(now, REACH);
    return drawn(now, blank());
  },
  show: (gas) => ({
    picture: drawn(gas, blank(WIDE, Math.round((BOX.height / RADIUS) * MARBLE))),
    said: `A gas of ${count(gas.now.length / 2, "marble")}, 4,000 steps before`,
  }),
};

// Life -----------------------------------------------------------------------------

/** Points of the picture to a cell of Life. */
const CELL = 10;
/** How many ways to lay the cells are tried. */
const WAYS = 8;

/** A pattern, and how many generations later it is a picture. */
interface Past {
  before: Field;
  back: number;
  /** Where its cells lie on the sheet, and how many pieces of the picture are not in it. */
  left: number;
  top: number;
  without: number;
}
const onSheet = (from: Field, left: number, top: number) => {
  const to = blank();
  from.cells.forEach((on, i) => {
    if (!on) return;
    const x = (i % from.width) * CELL + left;
    const y = Math.floor(i / from.width) * CELL + top;
    for (let v = Math.max(0, y); v < Math.min(HIGH, y + CELL); v++)
      for (let u = Math.max(0, x); u < Math.min(WIDE, x + CELL); u++) to.ink[v * WIDE + u] = 1;
  });
  return to;
};

/** A pattern that becomes the picture, in cells, by the rule of the Game of Life. */
function* pastOf(seen: Uint8Array): Generator<void, Past> {
  // The cells can lie in many ways on the picture. The best has the fewest that are half ink.
  const [wide, high] = [Math.floor(WIDE / CELL) - 1, Math.floor(HIGH / CELL) - 1];
  const sums = new Uint32Array((WIDE + 1) * (HIGH + 1));
  for (let y = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++)
      sums[(y + 1) * (WIDE + 1) + x + 1] =
        seen[y * WIDE + x] +
        sums[y * (WIDE + 1) + x + 1] +
        sums[(y + 1) * (WIDE + 1) + x] -
        sums[y * (WIDE + 1) + x];
  const share = (x: number, y: number) =>
    (sums[(y + CELL) * (WIDE + 1) + x + CELL] -
      sums[y * (WIDE + 1) + x + CELL] -
      sums[(y + CELL) * (WIDE + 1) + x] +
      sums[y * (WIDE + 1) + x]) /
    CELL ** 2;
  const ways: { sharp: number; x: number; y: number }[] = [];
  for (let y = 0; y < CELL; y++)
    for (let x = 0; x < CELL; x++) {
      let sharp = 0;
      for (let row = 0; row < high; row++)
        for (let column = 0; column < wide; column++)
          sharp += (share(x + column * CELL, y + row * CELL) - 0.5) ** 2;
      ways.push({ sharp, x, y });
    }
  ways.sort((a, b) => b.sharp - a.sharp);
  yield;

  // Not every pattern has a past, or one that is found in time. Then the next best way is tried.
  type Tried = { x: number; y: number; plots: Plot[]; lines: Field[][]; without: number };
  let best: Tried | null = null;
  const seenGoals = new Set<string>();
  for (const { x, y } of ways) {
    if (seenGoals.size === WAYS || best?.without === 0) break;
    const goal: Field = {
      width: wide,
      height: high,
      // Where a cell is half ink, either will do.
      cells: Uint8Array.from({ length: wide * high }, (_, i) => {
        const ink = share(x + (i % wide) * CELL, y + Math.floor(i / wide) * CELL);
        return ink > 0.7 ? 1 : ink > 0.3 ? EITHER : 0;
      }),
    };
    const name = goal.cells.join("");
    if (seenGoals.has(name)) continue;
    seenGoals.add(name);
    const tried: Tried = { x, y, plots: plotsOf(goal), lines: [], without: 0 };
    for (const [i, { goal: part }] of tried.plots.entries()) {
      const work = past(part, { far: 2, effort: 6000, seed: i + 1 });
      let one = work.next();
      for (; !one.done; one = work.next()) yield;
      tried.lines.push(one.value.line);
      if (one.value.line.length < 2) tried.without += 1;
    }
    if (tried.plots.length > tried.without && (!best || tried.without < best.without)) best = tried;
  }
  if (!best) throw new Error("no past was found");
  const { plots, lines, without } = best;
  const back = lines.reduce(
    (least, { length }) => (length > 1 ? Math.min(least, length - 1) : least),
    2,
  );

  // One field for all plots, with room for what stands beside the word. Those without a past are not
  // in it: they will be missing.
  const room = { width: wide + 2 * ROOM.x + 4, height: high + 2 * ROOM.y + 4 };
  const before: Field = { ...room, cells: new Uint8Array(room.width * room.height) };
  plots.forEach((plot, k) => {
    if (lines[k].length < 2) return;
    lines[k][back].cells.forEach((on, i) => {
      const x = plot.x + (i % plot.goal.width) + ROOM.x + 2;
      const y = plot.y + Math.floor(i / plot.goal.width) + ROOM.y + 2;
      if (on === 1 && x >= 0 && y >= 0 && x < room.width && y < room.height)
        before.cells[y * room.width + x] = 1;
    });
  });
  return {
    before,
    back,
    left: best.x - (ROOM.x + 2) * CELL,
    top: best.y - (ROOM.y + 2) * CELL,
    without,
  };
}
const life: Hand<Past> = {
  find: pastOf,
  happen({ before, back, left, top }) {
    let now = before;
    for (let k = 0; k < back; k++) now = step(now);
    return onSheet(now, left, top);
  },
  show({ before, back, left, top, without }) {
    const cells = before.cells.reduce((a, b) => a + b, 0);
    const missing = without
      ? `. For ${count(without, "piece")} of the picture no past was found`
      : "";
    return {
      picture: onSheet(before, left, top),
      said: `What it was ${count(back, "generation")} ago, ${count(cells, "cell")}${missing}`,
    };
  },
};

// A solid --------------------------------------------------------------------------

/** Cells of a drawing for a solid. */
const FACE = { width: 160, height: 76 };

/** The surface of a solid on its plinth, and the row of the picture that the plinth stands under. */
interface Solid {
  surface: Skin;
  cells: number;
  ground: number;
}
/** A solid with the picture in its shadow from the front, and again from the side. */
const solid: Hand<Solid> = {
  *find(seen) {
    const scale = WIDE / FACE.width;
    let ground = HIGH;
    while (ground > 1 && !seen.subarray((ground - 1) * WIDE, ground * WIDE).includes(1))
      ground -= 1;
    const drawing: Drawing = {
      ...FACE,
      ink: Uint8Array.from({ length: FACE.width * FACE.height }, (_, i) => {
        const z = Math.floor(i / FACE.width) - PLINTH;
        if (z < 0) return 1;
        const y = Math.floor(ground - (z + 0.5) * scale);
        return y >= 0 ? seen[y * WIDE + Math.floor(((i % FACE.width) + 0.5) * scale)] : 0;
      }),
    };
    brace(drawing);
    yield;
    const made = carve({ drawings: [drawing, drawing], thick: 2.5, base: PLINTH });
    yield;
    return {
      surface: skin(made.solid, made.side, made.height),
      cells: made.solid.reduce((a, b) => a + b, 0),
      ground,
    };
  },
  happen({ surface, ground }) {
    const scale = WIDE / FACE.width;
    const { dark, width, height } = cast(surface, 0, FACE.width, FACE.height);
    const shadow: Picture = { width, height, ink: Float32Array.from(dark) };
    const finer = width / FACE.width;
    const out = blank();
    for (let y = 0; y < ground; y++) {
      // Not into the plinth, which is dark all across.
      const z = Math.max(PLINTH + 0.5, (ground - y - 0.5) / scale + PLINTH);
      for (let x = 0; x < WIDE; x++)
        out.ink[y * WIDE + x] = at(shadow, ((x + 0.5) / scale) * finer, z * finer);
    }
    return out;
  },
  show: ({ surface, cells }) => ({
    picture: seenFrom(surface, FACE.height),
    said: `A solid of ${count(cells, "cell")}`,
  }),
};

/** The solid as it stands in front of somebody, with light from the left. */
function seenFrom({ points, corners }: Skin, height: number): Picture {
  const to = blank();
  const near = new Float32Array(WIDE * HIGH).fill(-Infinity);
  const [turn, tilt] = [0.62, 0.42];
  const [c, s, ct, st] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
  const scale = 1.95;
  const seen = (i: number) => {
    const [x, y, z] = [points[3 * i], points[3 * i + 1], points[3 * i + 2] - 0.3 * height];
    const [a, b] = [x * c + y * s, y * c - x * s];
    return [WIDE / 2 + scale * a, 0.47 * HIGH - scale * (z * ct + b * st), z * st - b * ct];
  };
  const light = [-0.45, -0.75, 0.5];
  for (let i = 0; i < corners.length; i += 3) {
    const [p, q, r] = [0, 1, 2].map((k) => seen(corners[i + k]));
    const [u, v] = [q, r].map((o) => [o[0] - p[0], o[1] - p[1], o[2] - p[2]]);
    const area = u[0] * v[1] - u[1] * v[0];
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], area];
    // Rows run down, so what faces the eye runs the other way round.
    if (area >= 0) continue;
    const size = -Math.hypot(...normal);
    const lit = normal.reduce((sum, n, k) => sum + (n / size) * light[k], 0);
    const dark = 0.92 - 0.72 * Math.max(0, lit);
    const [left, right] = [Math.min(p[0], q[0], r[0]), Math.max(p[0], q[0], r[0])];
    const [top, end] = [Math.min(p[1], q[1], r[1]), Math.max(p[1], q[1], r[1])];
    for (let y = Math.max(0, Math.floor(top)); y <= Math.min(HIGH - 1, end); y++)
      for (let x = Math.max(0, Math.floor(left)); x <= Math.min(WIDE - 1, right); x++) {
        const [px, py] = [x + 0.5 - p[0], y + 0.5 - p[1]];
        const [a, b] = [(px * v[1] - py * v[0]) / area, (u[0] * py - u[1] * px) / area];
        if (a < 0 || b < 0 || a + b > 1) continue;
        const deep = p[2] + a * u[2] + b * v[2];
        if (deep <= near[y * WIDE + x]) continue;
        near[y * WIDE + x] = deep;
        to.ink[y * WIDE + x] = dark;
      }
  }
  return soften(to, 0.6);
}

export const hands = { machine, marbles, sound, glass, life, solid };
export type HandName = keyof typeof hands;

function* use<Cause>({ find, happen, show }: Hand<Cause>, seen: Uint8Array): Steps<Work> {
  const cause = yield* find(seen);
  const come = happen(cause);
  const out = "next" in come ? yield* come : come;
  const { picture, said } = show(cause);
  return { cause: picture, out, said };
}
/** One hand's turn, from the picture that it is given. */
export function* pass(name: HandName, given: Picture): Steps<Work> {
  const seen = eye(given);
  if (!seen.includes(1)) throw new Error("nothing to see");
  return yield* use(hands[name] as Hand<unknown>, seen);
}
