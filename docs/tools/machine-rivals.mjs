/**
 * Plainer ways to make the machine of Bone Script, each turned once and judged like the lab's own:
 *
 *   thinned    the lines are what thinning leaves of the letters, and are not put in the middle
 *   even       the pen goes as fast everywhere, on cams as large as the lab's
 *   even, large   the same on cams so large that none pushes at more than the lab allows
 *   textbook   every line has the motion that cams are mostly cut for (cycloidal), as quickly as the
 *              lab's own limits let it, and the smallest cams are looked for in the same way
 */
import { load } from "./bundle.mjs";

const lab = await load([
  "writer/judge",
  "writer/lines",
  "writer/linkage",
  "writer/machine",
  "writer/pace",
  "writer/route",
  "writer/turn",
  "writer/web",
  "writer/work",
]);
const { build, TURN, STEEP, SIDES } = lab;

const finish = (work) => {
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
};

/** The steepest that any arm is pushed in a turn, in degrees from the way its roller goes. */
function steepest({ machine, way }) {
  let most = 0;
  for (const hand of SIDES) {
    const turns = way.points.map((pen) => lab.armFor(machine, hand, pen));
    for (let i = 1; i < turns.length; i++) {
      const passed = way.angles[i] - way.angles[i - 1];
      const moved = machine.short * (turns[i] - turns[i - 1]);
      // At the end of a line the pen waits, and where nothing has passed nothing has moved.
      if (passed < 1e-9 || Math.abs(moved) < 1e-9) continue;
      const { along, across } = lab.leanOf(machine, hand, (turns[i] + turns[i - 1]) / 2);
      const tan = (Math.abs(moved) / passed - Math.sign(moved) * across) / along;
      most = Math.max(most, Math.atan(tan));
    }
  }
  return (180 / Math.PI) * most;
}

/** A pen that goes as fast everywhere: so many millimetres for a radian of the crank. */
const even =
  (speed) =>
  ({ count, step }) =>
    Float64Array.from({ length: count }, (_, i) => (i * step) / speed);
/** Such a machine with cams of just this size, its speed so that all is done in one turn. */
function evenOn(lines, radius) {
  let [low, high] = [1, 1e5];
  for (let k = 0; k < 40; k++) {
    const speed = Math.sqrt(low * high);
    const first = build(lines, even(speed), radius).next().value;
    if (first.turn > TURN) low = speed;
    else high = speed;
  }
  return finish(build(lines, even(high), radius));
}
/** The smallest cams for an even pen that are nowhere too steep. */
function evenLarge(lines, from) {
  let [low, high] = [from, from];
  const steep = (radius) => {
    const works = evenOn(lines, radius);
    return !works || steepest(works) > (180 / Math.PI) * STEEP;
  };
  do {
    low = high;
    high *= 1.5;
    if (high > 5000) return null;
  } while (steep(high));
  for (let k = 0; k < 7; k++) {
    const middle = (low + high) / 2;
    if (steep(middle)) low = middle;
    else high = middle;
  }
  return high;
}

/** How far along its way a cycloidal motion is when so much of its time is over. */
const cycloid = (t) => t - Math.sin(TURN * t) / TURN;
function textbook({ count, step, cams }) {
  const whole = (count - 1) * step;
  const times = Float64Array.from({ length: count }, (_, i) => {
    let [low, high] = [0, 1];
    for (let k = 0; k < 40; k++) {
      const middle = (low + high) / 2;
      if (cycloid(middle) < i / (count - 1)) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  });
  // The least time for the whole line in which no point of it asks too much of either cam.
  let least = 1e-6;
  for (const { slope, bend, steep, tip } of cams)
    for (let i = 1; i < count - 1; i++) {
      const fast = whole * (1 - Math.cos(TURN * times[i]));
      const faster = whole * TURN * Math.sin(TURN * times[i]);
      const thrown = bend[i] * fast ** 2 + slope[i] * faster;
      least = Math.max(
        least,
        (Math.abs(slope[i]) * fast) / steep[i],
        Math.sqrt(Math.max(-thrown / tip[i], thrown / (lab.HOLLOW * tip[i]))),
      );
    }
  return times.map((t) => least * t);
}

/** What a machine has written, held against the drawn word. */
function judge(works, task) {
  const turn = finish(lab.run(works.machine, works.cams, lab.STEPS));
  const lines = lab
    .writtenBy(turn)
    .map((line) => line.map((point) => lab.unplaced(works, point).map((v) => v / task.scale)));
  const { bare, over, off, usual } = lab.judged(lines, task.drawn);
  return { bare, over, off: off * task.scale, usual: usual * task.scale };
}

const share = (v) => `${(100 * v).toFixed(1)}%`;
const said = ({ bare, over, off }) => `${share(bare)} / ${share(over)} / ${off.toFixed(2)}`;

/** One word by every way. `drawing` is the word as the lab draws it. */
export function compare(drawing) {
  const news = [...lab.machinist({ type: "make", ...drawing, off: 0 })].filter(Boolean);
  const find = (type) => news.find((one) => one.type === type);
  if (find("refused")) return { refused: find("refused").turns };
  const { lines } = find("planned");
  const { works, task, facts } = find("made");
  const { result } = find("judged");

  const { ink, width, height, stroke } = task.drawn;
  const shape = ink.map((opaque) => (opaque > 127 ? 1 : 0));
  const web = lab.trace(lab.spine(shape, width, height), width, height, 1.15 * stroke);
  const thinned = lab.judged(
    lab.parts(web).map((part) => lab.route(part)[0].line),
    task.drawn,
  );
  const { radius } = works;
  const same = evenOn(lines, radius);
  const large = evenLarge(lines, radius);
  const book = finish(build(lines, textbook, 1000));
  return {
    facts: {
      cams: 2 * radius,
      steepest: steepest(works),
      pen: facts.pen,
      ink: facts.ink,
      twice: facts.twice,
      ...result,
    },
    row: {
      lab: said(result),
      thinned: said({ ...thinned, off: thinned.off * task.scale }),
      even: same ? said(judge(same, task)) : "never",
      "even, steepest": same ? `${steepest(same).toFixed(0)}°` : "",
      "lab, cams": (2 * radius).toFixed(0),
      "even, cams": large ? (2 * large).toFixed(0) : "over 10000",
      "textbook, cams": book ? (2 * book.radius).toFixed(0) : "over 2000",
    },
    times: {
      "even, cams": large ? large / radius : Infinity,
      "textbook, cams": book ? book.radius / radius : Infinity,
    },
  };
}
