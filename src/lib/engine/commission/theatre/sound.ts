/**
 * The sound: its samples line under line. Each line stands up at its own moment, and falls apart into
 * the pitches that are in it.
 */
import { sound as hand } from "../../relay/hands/sound";
import { HIGH, WIDE, type Picture } from "../../relay/picture";
import { mix, partsOf, plate, pointOf, ramp, topOf, type Play, type Stage } from "./stage";

const ROWS = 56;
/** The part of the play that one line needs. */
const SPAN = 0.42;

export function sound(samples: Float32Array): Play {
  const each = Math.ceil(samples.length / ROWS);
  const loudest = samples.reduce((most, v) => Math.max(most, Math.abs(v)), 1e-9);
  const lines = Array.from({ length: ROWS }, (_, row) => {
    const line = Float32Array.from(
      { length: each },
      (_, i) => (samples[row * each + i] ?? 0) / loudest,
    );
    return { line, loud: Math.sqrt(line.reduce((sum, v) => sum + v * v, 0) / each) };
  });
  let heard: Picture | null = null;
  const print = plate(WIDE, HIGH);
  let printed = "";

  function draw(stage: Stage, at: number) {
    const { g, width, height, tone, paper, still } = stage;
    const apart = (0.9 * height) / ROWS;
    const point = pointOf(stage);
    const [middle, tall] = [height / 2, (HIGH / 2) * point];
    const moment = (row: number) => {
      const begin = (row / ROWS) * (1 - SPAN);
      return (at - begin) / SPAN;
    };
    const column = (row: number) => Math.min(WIDE, ((row * each) / samples.length) * WIDE);
    if (at > 0) {
      heard ??= hand.happen(samples) as Picture;
      const colour = tone(1);
      if (printed !== colour) {
        const shades = Array.from({ length: 256 }, (_, i) =>
          partsOf(tone(0.25 + (0.75 * i) / 255)),
        );
        heard.ink.forEach((v, i) => {
          const level = Math.round(255 * Math.min(1, Math.max(0, v)));
          print.data.set([...shades[level], level], 4 * i);
        });
        print.put();
        printed = colour;
      }
      lines.forEach((_, row) => {
        const there = ramp(moment(row), 0.6, 1);
        if (!there) return;
        const [from, to] = [Math.floor(column(row)), Math.floor(column(row + 1))];
        if (to === from) return;
        g.globalAlpha = there;
        g.drawImage(
          print.canvas,
          ...([from, 0, to - from, HIGH] as const),
          ...([from * point, topOf(stage), (to - from) * point, HIGH * point] as const),
        );
      });
      g.globalAlpha = 1;
    }
    g.lineWidth = Math.max(1, width / 700);
    g.lineJoin = "round";
    const step = still ? 1 : 2;
    // Where they were they leave a trace, as chalk does.
    lines.forEach(({ line, loud }, row) => {
      const gone = ramp(moment(row), 0, 0.5);
      if (!gone) return;
      g.beginPath();
      for (let i = 0; i < each; i += step)
        g.lineTo((width * i) / (each - 1), 0.08 * height + apart * (row - 4.4 * line[i]));
      g.strokeStyle = tone(3.2 * loud, 0.16 * gone);
      g.stroke();
    });
    lines.forEach(({ line, loud }, row) => {
      const up = ramp(moment(row), 0, 0.75);
      const left = 1 - ramp(moment(row), 0.6, 1);
      if (!left) return;
      const ground = 0.08 * height + row * apart;
      const wide = 4.4 * apart * mix(1, 0.3, up);
      // From a line across the page to one that stands in its column, turning as it goes.
      const turn = (Math.PI / 2) * up;
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const long = mix(width, tall, up);
      const x = mix(width / 2, ((column(row) + column(row + 1)) / 2) * point, up);
      const y = mix(ground, middle, up);
      g.beginPath();
      for (let i = 0; i < each; i += step) {
        const [along, off] = [long * (i / (each - 1) - 0.5), -wide * line[i]];
        g.lineTo(x + along * c + off * s, y - along * s + off * c);
      }
      g.strokeStyle = tone(3.2 * loud, left);
      g.stroke();
      if (up) return;
      // What comes next stands in front.
      g.lineTo(width, ground + 4 * apart);
      g.lineTo(0, ground + 4 * apart);
      g.fillStyle = paper;
      g.globalAlpha = 0.55;
      g.fill();
      g.globalAlpha = 1;
    });
  }
  return {
    draw,
    can: (at) => at <= 0 || heard !== null,
    ahead: (function* () {
      heard ??= hand.happen(samples) as Picture;
      yield;
    })(),
  };
}
