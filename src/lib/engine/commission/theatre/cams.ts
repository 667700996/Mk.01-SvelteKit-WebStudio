/** The cams: they turn once, and the pen that they lead writes a line across them. */
import { turned, type Writer } from "../../relay/hands/machine";
import { TEETH } from "../../writer/machine";
import { mix, pointOf, ramp, topOf, type Play, type Stage } from "./stage";

/** How often each cam is cut again, from the rim to the shaft. */
const CUTS = 34;
/** Colours along the line. */
const SHADES = 40;
/** Where the three stand on the poster, and where they make room for the line. */
const PLACES = [
  { from: [0.5, 0.33], to: [0.5, 0.2], size: 1 },
  { from: [0.36, 0.72], to: [0.27, 0.82], size: 0.72 },
  { from: [0.64, 0.72], to: [0.73, 0.82], size: 0.72 },
];

export function cams(cause: Writer): Play {
  const { cams } = cause.works;
  const most = Math.max(...cams.map((cam) => cam.reduce((a, b) => Math.max(a, b))));
  const rims = cams.map((cam, k) =>
    Array.from({ length: CUTS }, (_, i) => {
      const part = (i + 1) / CUTS;
      const turn = (1 - part) * 1.3 * (k % 2 ? -1 : 1);
      const path = new Path2D();
      for (let tooth = 0; tooth < TEETH; tooth += 4) {
        const angle = (2 * Math.PI * tooth) / TEETH + turn;
        // The inner cuts are rounder, as they would be on a lathe.
        const far = part * ((cam[tooth] / most) * part + (1 - part) * 0.8);
        path[tooth ? "lineTo" : "moveTo"](far * Math.cos(angle), -far * Math.sin(angle));
      }
      path.closePath();
      return path;
    }),
  );
  let way: ReturnType<typeof turned> | null = null;

  function draw(stage: Stage, at: number) {
    const { g, width, height, tone } = stage;
    const [aside, crank] = [ramp(at, 0, 0.4), Math.min(1, Math.max(0, (at - 0.08) / 0.92))];
    const faint = mix(1, 0.3, ramp(at, 0.05, 0.5));
    PLACES.forEach(({ from, to, size }, k) => {
      const large = 0.4 * width * size * mix(1, 0.8, aside);
      g.save();
      g.translate(width * mix(from[0], to[0], aside), height * mix(from[1], to[1], aside));
      g.rotate(-2 * Math.PI * crank);
      g.scale(large, large);
      g.lineWidth = Math.max(0.8, width / 900) / large;
      rims[k].forEach((path, i) => {
        const part = (i + 1) / CUTS;
        g.strokeStyle = tone(0.75 * (1 - part) + 0.08 * k, faint * (0.35 + 0.6 * part));
        g.stroke(path);
      });
      g.restore();
    });
    if (crank <= 0) return;
    way ??= turned(cause);
    const { pen, writes } = way;
    const point = pointOf(stage);
    g.save();
    g.translate(0, topOf(stage));
    g.scale(point, point);
    g.lineCap = g.lineJoin = "round";
    g.lineWidth = cause.thick;
    const steps = Math.round(crank * pen.length);
    const each = Math.ceil(pen.length / SHADES);
    for (let shade = 0; shade * each < steps; shade++) {
      g.beginPath();
      // One point more, so that the next colour goes on from there.
      const end = Math.min(steps, (shade + 1) * each + 1);
      let down = false;
      for (let i = shade * each; i < end; i++) {
        if (writes[i]) {
          if (!down) g.moveTo(...pen[i]);
          g.lineTo(...pen[i]);
        }
        down = !!writes[i];
      }
      g.strokeStyle = tone(0.15 + (0.75 * shade) / SHADES);
      g.stroke();
    }
    g.restore();
  }
  return {
    draw,
    can: (at) => at <= 0 || way !== null,
    ahead: (function* () {
      way ??= turned(cause);
      yield;
    })(),
  };
}
