/**
 * Other ways to hold a weight and a word, each made only as heavy as it must be for the same sag,
 * and judged like the lab's own bone: on the same letters, by the same solver, on the finest grid.
 *
 *   sheet    the whole sheet, as thin all over as it may be between the letters
 *   truss    two chords from the holds to the weight, with the best number of diagonals between
 *            them, and all struts as thick as each other or each as its work asks: what is lightest
 *   classic  the textbook's growth of bone (SIMP: cubed stiffness, a blurred slope, optimality
 *            criteria), cut off at a half
 */
import { load } from "./bundle.mjs";

const lab = await load(["bone/design", "bone/grow", "bone/prove", "bone/sheet", "bone/struts"]);
const { WIDE, HIGH, createBench, createBlur, cut, edged, fit, grams, paint, regrid, sagOf } = lab;
const { toStruts, unit } = lab;

/** Cells across: where bone grows, where struts are drawn, and where all are judged. */
const GRIDS = { coarse: 128, fine: 256, finest: 512 };
/** Diagonals that a truss is tried with. */
const PANELS = [0, 1, 2, 3, 4];
/** Half the thickness a truss is first drawn with, in millimetres. */
const DRAWN = 3;

/** How much of a sheet is bone, in square millimetres: all that is no letter, pads too. */
const boneOf = ({ letters, mm }, solid) =>
  solid.reduce((sum, v, i) => sum + v - letters[i], 0) / mm ** 2;

/** The smallest size (of whatever kind) at which the weight sags no more than it may. */
function smallest(sag, may, low, high) {
  if (sag(high) > may) return null;
  for (let k = 0; k < 9; k++) {
    const middle = Math.sqrt(low * high);
    if (sag(middle) > may) low = middle;
    else high = middle;
  }
  return high;
}

function sheet({ finest }, may) {
  const thin = (part) => finest.given.map((g) => Math.max(g, part));
  const u = finest.plate.field();
  const part = smallest((size) => sagOf(finest, thin(size), u), may, 0.005, 1);
  return part && { bone: boneOf(finest, thin(part)), how: `${Math.round(100 * part)}% thick` };
}

/** Two chords that meet at the weight, and a strut from one to the other and back at every panel. */
function trussLines({ feet, weight }, panels) {
  const along = ({ x, y }, t) => [x + (weight.x - x) * t, y + (weight.y - y) * t];
  const lines = feet.map((foot) => [along(foot, 0), along(foot, 1)]);
  for (let k = 0; k < panels; k++) {
    const [from, to] = [k / (panels + 1), (k + 1) / (panels + 1)];
    lines.push([along(feet[k % 2], from), along(feet[1 - (k % 2)], to)]);
  }
  return lines;
}
function trussOn(bench, site, panels) {
  const field = new Float64Array(bench.nx * bench.ny);
  for (const [[ax, ay], [bx, by]] of trussLines(site, panels)) {
    const [dx, dy] = [bx - ax, by - ay];
    for (let i = 0; i < field.length; i++) {
      const [x, y] = [(i % bench.nx) + 0.5 - ax, Math.floor(i / bench.nx) + 0.5 - ay];
      const t = Math.min(1, Math.max(0, (x * dx + y * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(x - t * dx, y - t * dy) < DRAWN) field[i] = 1;
    }
  }
  const struts = toStruts(bench, field);
  struts.r.fill(DRAWN);
  return struts;
}
/** Draws struts as thick as it takes. First on the fine grid, then by what the finest says of it. */
function asThick({ fine, finest }, struts, may) {
  const field = (times) => paint(fine, struts, times);
  const [u, uFinest] = [fine.plate.field(), finest.plate.field()];
  const solid = (times) => cut(field(times), fine.nx, fine);
  let aim = may;
  for (let look = 0; look < 3; look++) {
    const times = smallest((size) => sagOf(fine, solid(size), u), aim, 0.3, 12);
    if (!times) return null;
    const sag = sagOf(finest, cut(field(times), fine.nx, finest), uFinest);
    if (sag <= may) return { bone: boneOf(fine, solid(times)), times };
    aim *= (0.995 * may) / sag;
  }
  return null;
}
/** Makes every strut as thick as its work asks, as often as the lab does that with its own. */
function sized(fine, struts, may) {
  for (let k = 0; k < 7; k++) {
    const solid = cut(paint(fine, struts, 1), fine.nx, fine);
    const u = fine.plate.field();
    const sag = sagOf(fine, solid, u);
    const effort = new Float64Array(solid.length);
    fine.plate.energy(u, effort);
    struts = fit(fine, struts, solid, effort);
    const more = Math.min(1.4, Math.max(0.7, (sag / may) ** 0.6));
    struts.r = struts.r.map((r) => r * more);
  }
  return struts;
}
function truss(benches, site, may) {
  let best = null;
  const attempt = (struts, how) => {
    const made = asThick(benches, struts, may);
    if (made && !(best?.bone <= made.bone)) best = { bone: made.bone, how };
  };
  for (const panels of PANELS) {
    const struts = trussOn(benches.fine, site, panels);
    attempt(struts, `${panels} diagonals, all as thick`);
    attempt(sized(benches.fine, struts, may), `${panels} diagonals, sized`);
  }
  return best;
}

/** What an empty cell keeps of its stiffness, the power of the stiffness, and how far a cell may go. */
const [VOID, POWER, MOVE] = [1e-4, 3, 0.2];
/** Nothing thinner than about so many millimetres, as in the lab. */
const THIN = 4.2;
function grown(bench, share) {
  const { nx, ny, mm, plate, given, springs, weight } = bench;
  const { blur, back } = createBlur(nx, ny, THIN * mm);
  const free = given.map((g) => 1 - g);
  const mass = share * free.reduce((a, b) => a + b, 0);
  const [soft, gain, cost] = [0, 1, 2].map(() => new Float64Array(nx * ny));
  back(free, cost);
  const u = plate.field();
  let x = new Float64Array(nx * ny).fill(share);
  for (let round = 0; round < 60; round++) {
    blur(x, soft);
    const all = soft.map((s, i) => given[i] + free[i] * s);
    plate.make(
      all.map((v) => VOID + (1 - VOID) * v ** POWER),
      springs,
    );
    plate.solve(u, weight, 0.03, 60);
    const effort = new Float64Array(nx * ny);
    plate.energy(u, effort);
    back(
      effort.map((e, i) => e * POWER * all[i] ** (POWER - 1) * free[i]),
      gain,
    );
    let [low, high] = [-60, 60];
    const old = x;
    for (let k = 0; k < 50; k++) {
      const price = (low + high) / 2;
      x = old.map((v, i) => {
        const want = v * Math.sqrt((gain[i] / Math.max(cost[i], 1e-12)) * Math.exp(-price));
        return Math.min(1, v + MOVE, Math.max(0, v - MOVE, want));
      });
      if (x.reduce((sum, v, i) => sum + v * cost[i], 0) > mass) low = price;
      else high = price;
    }
  }
  blur(x, soft);
  return soft;
}
function classic({ coarse, fine, finest }, may) {
  let best = null;
  let [low, high] = [0.01, 0.9];
  for (let k = 0; k < 7; k++) {
    const share = Math.sqrt(low * high);
    const field = edged(regrid(grown(coarse, share), coarse.nx, fine.nx), 0.5);
    if (sagOf(finest, cut(field, fine.nx, finest)) > may) low = share;
    else {
      high = share;
      const bone = boneOf(fine, cut(field, fine.nx, fine));
      const loose = toStruts(fine, field).bridges;
      if (!(best?.bone <= bone)) best = { bone, how: loose ? `${loose} letters fall off` : "" };
    }
  }
  return best;
}

/** The lab's own bone, and the least that any shape needs. */
function ours(site, kilos, may) {
  let done = null;
  const job = { ...site, kilos, may, fresh: true };
  for (const news of lab.createGrower()(job)) if (news.type === "done") done = news;
  let least = 0;
  for (const { bone } of lab.proveShape({ ...site, field: done.field, kilos, may })) least = bone;
  return { bone: done.bone, sag: done.sag, asked: done.asked, least };
}

/** Grams of bone for one task, by every way there is. */
export function compare(site, kilos, may) {
  const benches = Object.fromEntries(
    Object.entries(GRIDS).map(([name, nx]) => [name, createBench(site, nx)]),
  );
  const own = ours(site, kilos, may);
  // All must do what the lab's bone has done, to the last hundredth of a millimetre.
  const sag = own.sag / unit(kilos);
  const ways = {
    sheet: sheet(benches, sag),
    truss: truss(benches, site, sag),
    classic: classic(benches, sag),
  };
  const row = { sag: own.sag.toFixed(2), least: grams(own.least).toFixed(1) };
  row.bone = grams(own.bone).toFixed(1);
  for (const [name, way] of Object.entries(ways))
    row[name] = way ? `${grams(way.bone).toFixed(1)}${way.how && ` (${way.how})`}` : "never";
  return {
    row,
    times: Object.fromEntries(
      Object.entries(ways).map(([name, way]) => [name, way ? way.bone / own.bone : Infinity]),
    ),
  };
}

/** How much of each square millimetre the letters cover, from a picture four times as fine. */
export function lettersOf(coverage, finer) {
  const letters = new Float32Array(WIDE * HIGH);
  coverage.forEach((v, i) => {
    const [x, y] = [i % (WIDE * finer), Math.floor(i / (WIDE * finer))];
    letters[Math.floor(y / finer) * WIDE + Math.floor(x / finer)] += v / finer ** 2;
  });
  return letters;
}
