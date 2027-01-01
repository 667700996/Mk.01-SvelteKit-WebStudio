/** The cells of Life: they live on, each generation out of the one before, until they are the picture. */
import { AROUND, step, type Field } from "../../life/rule";
import { CELL, type Past } from "../../relay/hands/life";
import { HIGH, WIDE } from "../../relay/picture";
import { byTone, lying, mix, pointOf, ramp, type Brush, type Play, type Stage } from "./stage";

/** How many of the eight cells around each are alive. */
function company({ width, height, cells }: Field) {
  return cells.map((_, i) => {
    const [x, y] = [i % width, Math.floor(i / width)];
    let near = 0;
    for (const [u, v] of AROUND.slice(0, 8)) {
      const [p, q] = [x + u, y + v];
      if (p >= 0 && q >= 0 && p < width && q < height) near += cells[q * width + p];
    }
    return near;
  });
}

export function cells({ before, back, left, top }: Past): Play {
  const ages = [before];
  while (ages.length <= back) ages.push(step(ages[ages.length - 1]));
  // And what would come of the picture, which nobody asked for, for as long again.
  while (ages.length <= 2 * back) ages.push(step(ages[ages.length - 1]));
  const near = ages.map(company);
  const { width: wide, height: high } = before;
  /** What is shown of each: how light it is, where it is, and how wide. */
  const values = new Float32Array(before.cells.length);
  const places = new Float64Array(3 * before.cells.length);
  let [x0, x1, y0, y1] = [wide, 0, high, 0];
  before.cells.forEach((on, i) => {
    if (!on) return;
    const [x, y] = [i % wide, Math.floor(i / wide)];
    [x0, x1] = [Math.min(x0, x), Math.max(x1, x + 1)];
    [y0, y1] = [Math.min(y0, y), Math.max(y1, y + 1)];
  });

  /** The generations before the picture come to stand above it, and those after it below. */
  function others(stage: Stage, middle: number[], cell: number, there: number) {
    if (!there) return;
    const { g, width, height, tone } = stage;
    g.beginPath();
    ages.forEach(({ cells }, age) => {
      if (age === back) return;
      const off = Math.min(0.24, 0.37 / back) * height * there * (age - back);
      cells.forEach((on, i) => {
        if (!on) return;
        const x = width / 2 + ((i % wide) + 0.5 - middle[0]) * cell;
        const y = height / 2 + (Math.floor(i / wide) + 0.5 - middle[1]) * cell + off;
        const round = cell * Math.min(0.42, 0.2 + 0.06 * near[age][i]);
        g.moveTo(x + round, y);
        g.arc(x, y, round, 0, 2 * Math.PI);
      });
    });
    g.fillStyle = tone(0.35, 0.34 * there);
    g.fill();
  }

  function draw(stage: Stage, at: number) {
    const { width, height, g, tone } = stage;
    const down = ramp(at, 0, 0.55);
    const flat = CELL * pointOf(stage);
    const standing = Math.min(
      (0.96 * width) / Math.max(1, y1 - y0),
      (0.98 * height) / Math.max(1, x1 - x0),
    );
    const size = { width: x1 - x0, height: y1 - y0 };
    const view = lying(stage, down, Math.min(standing, 3 * flat), flat, size);
    // First the cells are in the middle, and then the picture is.
    const middle = [
      mix((x0 + x1) / 2, (WIDE / 2 - left) / CELL, down),
      mix((y0 + y1) / 2, (HIGH / 2 - top) / CELL, down),
    ];
    const time = back * Math.min(1, Math.max(0, (at - 0.45) / 0.45));
    const age = Math.min(back - 1, Math.floor(time));
    const part = ramp(time - age, 0.1, 0.9);
    // In the end each fills its place, as in the picture.
    const square = ramp(at, 0.75, 1);
    const wideOf = (which: number, i: number) =>
      ages[which].cells[i] ? mix(Math.min(1, 0.48 + 0.14 * near[which][i]), 1, square) : 0;
    const speck = 0.07 * view.scale;
    // Dust where nothing lives, and what lives in front of it.
    g.beginPath();
    for (let i = 0; i < before.cells.length; i++) {
      const [u, v] = [(i % wide) + 0.5 - middle[0], middle[1] - (Math.floor(i / wide) + 0.5)];
      const [x, y] = [view.x(u, v), view.y(u, v)];
      const side = view.scale * mix(wideOf(age, i), wideOf(age + 1, i), part);
      const seen = x > -side && y > -side && x < width + side && y < height + side;
      const alive = seen && side > 0.02 * view.scale;
      const shade = mix(near[age][i], near[age + 1][i], part) / 6;
      values[i] = alive ? mix(shade, 1, 0.5 * square) : -1;
      places.set([x, y, side + 0.4 * square], 3 * i);
      if (!seen || alive || at >= 0.6) continue;
      g.moveTo(x + speck, y);
      g.arc(x, y, speck, 0, 2 * Math.PI);
    }
    g.fillStyle = tone(1, 0.16 * (1 - ramp(at, 0, 0.5)));
    g.fill();
    others(stage, middle, flat, ramp(at, 0.72, 1));
    const cell = (g: Brush, i: number) => {
      const side = places[3 * i + 2];
      const [x, y] = [places[3 * i] - side / 2, places[3 * i + 1] - side / 2];
      g.roundRect(x, y, side, side, (side / 2) * (1 - square));
    };
    byTone(stage, 1, values, cell, 9);
  }
  return { draw, can: () => true, ahead: [][Symbol.iterator]() };
}
