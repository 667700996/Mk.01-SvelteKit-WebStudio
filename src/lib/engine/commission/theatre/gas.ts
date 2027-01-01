/** The gas: every marble with the way it is about to go, until they are where they were sent. */
import { BOX, copyOf, createMover, RADIUS, type Gas } from "../../gas/gas";
import { REACH } from "../../gas/work";
import { byTone, lying, ramp, type Brush, type Play, type Stage } from "./stage";

/** Steps between two moments that are remembered. Between them the marbles go straight on. */
const EACH = 40;
/** Steps of its way that a marble shows at first. */
const TRAIL = 420;
/** And those that stay on the paper in the end, faint. */
const WAY = 1500;

const headAt = (at: number) => TRAIL + (REACH - TRAIL) * ramp(at, 0, 1);

export function gas(cause: Gas): Play {
  const many = cause.now.length / 2;
  const running = copyOf(cause);
  const move = createMover(many);
  const moments = [cause.now.slice()];
  const goOn = () => {
    move(running, EACH);
    moments.push(running.now.slice());
  };
  const known = () => (moments.length - 1) * EACH;
  /** Where a marble is, from the middle of the box. */
  const place = (i: number, step: number, k: number) => {
    const at = Math.min(moments.length - 1, Math.floor(step / EACH));
    const from = moments[at][2 * i + k];
    const to = moments[Math.min(moments.length - 1, at + 1)][2 * i + k];
    return from + ((step - at * EACH) / EACH) * (to - from) - (k ? BOX.height : BOX.width) / 2;
  };
  while (known() < TRAIL) goOn();
  // Nine of ten are slower than this.
  const paces = Array.from({ length: many }, (_, i) =>
    Math.hypot(place(i, EACH, 0) - place(i, 0, 0), place(i, EACH, 1) - place(i, 0, 1)),
  ).sort((a, b) => a - b);
  const quick = paces[Math.floor(0.9 * many)] || 1;

  const heads = new Float64Array(2 * many);
  const paceOf = new Float32Array(many);
  /** The bends of one trail, as they are on the stage, and one more than there are. */
  const way = new Float64Array(2 * (Math.ceil(TRAIL / EACH) + 3));

  /** The ways that they came by, as thin lines. */
  function traces({ g, tone }: Stage, view: ReturnType<typeof lying>, head: number, alpha: number) {
    if (!alpha) return;
    g.beginPath();
    for (let i = 0; i < many; i++)
      for (let back = 0; back <= WAY; back += EACH) {
        const [u, v] = [place(i, head - back, 0), place(i, head - back, 1)];
        g[back ? "lineTo" : "moveTo"](view.x(u, v), view.y(u, v));
      }
    g.lineWidth = 0.22 * RADIUS * view.scale;
    g.strokeStyle = tone(0.35, alpha);
    g.stroke();
  }

  function draw(stage: Stage, at: number) {
    const head = headAt(at);
    while (known() < head) goOn();
    const { width, height } = stage;
    const down = ramp(at, 0, 0.6);
    const standing = Math.min((0.98 * width) / BOX.height, (0.98 * height) / BOX.width);
    const view = lying(stage, down, standing, width / BOX.width, BOX);
    const trail = TRAIL * (1 - ramp(at, 0.3, 1));
    const round = 0.97 * RADIUS * view.scale;
    for (let i = 0; i < many; i++) {
      const [u, v] = [place(i, head, 0), place(i, head, 1)];
      const pace = Math.hypot(u - place(i, head - EACH, 0), v - place(i, head - EACH, 1)) / quick;
      paceOf[i] = 0.72 * pace;
      [heads[2 * i], heads[2 * i + 1]] = [view.x(u, v), view.y(u, v)];
    }
    const bends = Math.ceil(trail / EACH);
    // One outline to a trail, down one side of it and up the other: a shape for every bend takes five
    // times as long to fill.
    const tail = (g: Brush, i: number) => {
      for (let k = 0; k <= bends + 1; k++) {
        const back = Math.min(trail, k * EACH);
        const p = place(i, head - back, 0);
        const q = place(i, head - back, 1);
        way[2 * k] = view.x(p, q);
        way[2 * k + 1] = view.y(p, q);
      }
      g.moveTo(way[0], way[1]);
      for (let k = 0; k <= bends; k++) side(g, k, round);
      for (let k = bends - 1; k >= 0; k--) side(g, k, -round);
      g.closePath();
    };
    const side = (g: Brush, k: number, wide: number) => {
      const from = 2 * Math.max(0, k - 1);
      const along = way[2 * k + 2] - way[from];
      const off = way[2 * k + 3] - way[from + 1];
      const far = (wide * (1 - Math.min(1, (k * EACH) / trail))) / (Math.hypot(along, off) || 1);
      g.lineTo(way[2 * k] - far * off, way[2 * k + 1] + far * along);
    };
    if (bends) byTone(stage, 0.42, paceOf, tail);
    traces(stage, view, head, 0.17 * ramp(at, 0.55, 1));
    byTone(stage, 1, paceOf, (g, i) => {
      g.moveTo(heads[2 * i] + round, heads[2 * i + 1]);
      g.arc(heads[2 * i], heads[2 * i + 1], round, 0, 2 * Math.PI);
    });
  }
  return {
    draw,
    can: (at) => headAt(at) <= known(),
    ahead: (function* () {
      while (known() < REACH) {
        goOn();
        yield;
      }
    })(),
  };
}
