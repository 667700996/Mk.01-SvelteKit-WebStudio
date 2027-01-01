/** The glass: its lines of equal height, and the light under it while it rises from the table. */
import { scattered } from "../../optics/design";
import { trace } from "../../optics/lens";
import { PANE, whiteOf, type Relief } from "../../relay/hands/glass";
import { contours } from "./contours";
import { lying, mix, partsOf, plate, ramp, type Play, type Stage } from "./stage";

/** Heights at which the light is worked out, on the way up. */
const STOPS = 30;
const LINES = 72;
const { width: WIDE, height: HIGH } = PANE;

export function glass({ relief, pane }: Relief): Play {
  let [low, top] = [Infinity, -Infinity];
  for (const z of relief) [low, top] = [Math.min(low, z), Math.max(top, z)];
  const map = Array.from({ length: LINES }, (_, k) => {
    const path = new Path2D();
    for (const { points, closed } of contours(
      relief,
      WIDE,
      HIGH,
      mix(low, top, (k + 0.5) / LINES),
    )) {
      points.forEach(([x, y], i) =>
        path[i ? "lineTo" : "moveTo"](x + 0.5 - WIDE / 2, y + 0.5 - HIGH / 2),
      );
      if (closed) path.closePath();
    }
    return path;
  });

  const lights: Float64Array[] = [];
  const light = (stop: number) =>
    (lights[stop] ??= trace(relief, PANE, pane, {
      rays: stop === STOPS ? 600_000 : 130_000,
      distance: (pane.focus * stop) / STOPS,
      random: scattered(),
    }));
  /** What is as bright as it gets, once and for all heights. */
  let white = 0;
  const table = plate(WIDE, HIGH);

  /** How far the pane has come, in stops. */
  const upAt = (at: number) =>
    STOPS * (1 - (1 - Math.min(1, Math.max(0, (at - 0.12) / 0.88))) ** 2);
  const stopsAt = (at: number) => [Math.floor(upAt(at)), Math.ceil(upAt(at))];

  function draw(stage: Stage, at: number) {
    const { g, width, height, tone, still } = stage;
    const down = ramp(at, 0, 0.55);
    const view = lying(
      stage,
      down,
      Math.min(width / (HIGH - 1), height / (WIDE - 1)),
      width / WIDE,
      PANE,
    );
    g.save();
    view.lay(g);
    if (at > 0) {
      const [a, b] = stopsAt(at).map(light);
      white ||= whiteOf(light(STOPS));
      const part = upAt(at) % 1;
      const colours = Array.from({ length: 256 }, (_, i) => partsOf(tone(0.3 + (0.7 * i) / 255)));
      for (let i = 0; i < a.length; i++) {
        // Light that nobody gathers lies on all of the table, and is not worth a mark.
        const shine = (mix(a[i], b[i], part) / white - 0.16) / 0.72;
        const level = Math.round(255 * Math.min(1, Math.max(0, shine)));
        const [red, green, blue] = colours[level];
        table.data[4 * i] = red;
        table.data[4 * i + 1] = green;
        table.data[4 * i + 2] = blue;
        table.data[4 * i + 3] = level;
      }
      table.put();
      g.imageSmoothingQuality = "high";
      g.globalAlpha = ramp(at, 0, 0.3);
      g.drawImage(table.canvas, -WIDE / 2, -HIGH / 2);
    }
    // The pane is above the table, and one looks through it.
    g.globalAlpha = mix(1, 0.2, ramp(at, 0.25, 0.9));
    g.lineJoin = "round";
    const thin = Math.max(0.8, width / 1100) / view.scale;
    const between = still || at > 0.5 ? 1 : 2;
    map.forEach((path, k) => {
      if (k % between) return;
      g.lineWidth = k % 6 ? thin : 2.1 * thin;
      g.strokeStyle = tone(1 - k / LINES, k % 6 ? 0.8 : 1);
      g.stroke(path);
    });
    g.restore();
  }
  return {
    draw,
    can: (at) => at <= 0 || (!!lights[STOPS] && stopsAt(at).every((stop) => !!lights[stop])),
    ahead: (function* () {
      // The last of them first: it says what is white.
      for (const stop of [STOPS, ...Array(STOPS).keys()]) {
        light(stop);
        yield;
      }
    })(),
  };
}
