/**
 * A canvas for tests, where there is no browser: shapes are filled point by point, by the rules of
 * the canvas standard. It knows what the plays use, is slow, and rounds no corners.
 */
type Point = [x: number, y: number];
type Matrix = [number, number, number, number, number, number];
interface Line {
  points: Point[];
  closed: boolean;
}

export class SoftPath {
  lines: Line[] = [];
  moveTo(x: number, y: number) {
    this.lines.push({ points: [[x, y]], closed: false });
  }
  lineTo(x: number, y: number) {
    const last = this.lines.at(-1);
    if (!last || last.closed) this.moveTo(...((last?.points[0] ?? [x, y]) as Point));
    this.lines.at(-1)!.points.push([x, y]);
  }
  closePath() {
    const last = this.lines.at(-1);
    if (last) last.closed = true;
  }
  arc(x: number, y: number, radius: number, from: number, to: number) {
    for (let i = 0; i <= 24; i++) {
      const angle = from + ((to - from) * i) / 24;
      this.lineTo(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
    }
  }
  roundRect(x: number, y: number, width: number, height: number) {
    this.moveTo(x, y);
    this.lineTo(x + width, y);
    this.lineTo(x + width, y + height);
    this.lineTo(x, y + height);
    this.closePath();
  }
}

const partsOf = (colour: string) => colour.match(/[\d.]+/g)!.map(Number);

export class SoftBrush {
  /** Red, green and blue of every point. */
  readonly points: Float32Array;
  fillStyle = "rgb(0 0 0 / 1)";
  strokeStyle = "rgb(0 0 0 / 1)";
  globalAlpha = 1;
  lineWidth = 1;
  lineCap = "";
  lineJoin = "";
  imageSmoothingQuality = "";
  private matrix: Matrix = [1, 0, 0, 1, 0, 0];
  private kept: [Matrix, number][] = [];
  private path = new SoftPath();

  constructor(readonly canvas: { width: number; height: number }) {
    this.points = new Float32Array(4 * canvas.width * canvas.height);
  }
  save() {
    this.kept.push([this.matrix, this.globalAlpha]);
  }
  restore() {
    [this.matrix, this.globalAlpha] = this.kept.pop()!;
  }
  setTransform(...to: Matrix) {
    this.matrix = to;
  }
  transform(...[a, b, c, d, e, f]: Matrix) {
    const [p, q, r, s, t, u] = this.matrix;
    this.matrix = [
      ...([p * a + r * b, q * a + s * b, p * c + r * d, q * c + s * d] as const),
      ...([p * e + r * f + t, q * e + s * f + u] as const),
    ];
  }
  translate(x: number, y: number) {
    this.transform(1, 0, 0, 1, x, y);
  }
  scale(x: number, y: number) {
    this.transform(x, 0, 0, y, 0, 0);
  }
  rotate(angle: number) {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    this.transform(c, s, -s, c, 0, 0);
  }
  beginPath() {
    this.path = new SoftPath();
  }
  moveTo(x: number, y: number) {
    this.path.moveTo(x, y);
  }
  lineTo(x: number, y: number) {
    this.path.lineTo(x, y);
  }
  closePath() {
    this.path.closePath();
  }
  arc(...given: Parameters<SoftPath["arc"]>) {
    this.path.arc(...given);
  }
  roundRect(...given: Parameters<SoftPath["roundRect"]>) {
    this.path.roundRect(...given);
  }
  private put([x, y]: Point): Point {
    const [a, b, c, d, e, f] = this.matrix;
    return [a * x + c * y + e, b * x + d * y + f];
  }
  private dab(x: number, y: number, [red, green, blue]: number[], alpha: number) {
    if (x < 0 || y < 0 || x >= this.canvas.width || y >= this.canvas.height) return;
    const at = 4 * (y * this.canvas.width + x);
    [red, green, blue].forEach(
      (v, k) => (this.points[at + k] += alpha * (v - this.points[at + k])),
    );
    this.points[at + 3] += (1 - this.points[at + 3]) * alpha;
  }
  /** Points inside by the nonzero rule. */
  fill(path = this.path) {
    const [red, green, blue, alpha = 1] = partsOf(this.fillStyle);
    const { height } = this.canvas;
    const rows: [x: number, way: number][][] = Array.from({ length: height }, () => []);
    for (const { points } of path.lines) {
      const all = points.map((point) => this.put(point));
      all.forEach(([ax, ay], i) => {
        const [bx, by] = all[(i + 1) % all.length];
        const [low, high] = [Math.min(ay, by), Math.max(ay, by)];
        for (let y = Math.max(0, Math.ceil(low - 0.5)); y + 0.5 < high && y < height; y++)
          rows[y].push([ax + ((y + 0.5 - ay) / (by - ay)) * (bx - ax), by > ay ? 1 : -1]);
      });
    }
    rows.forEach((met, y) => {
      met.sort((a, b) => a[0] - b[0]);
      let way = 0;
      met.forEach(([x, turn], i) => {
        way += turn;
        if (!way) return;
        const end = met[i + 1][0];
        for (let u = Math.max(0, Math.ceil(x - 0.5)); u + 0.5 < end && u < this.canvas.width; u++)
          this.dab(u, y, [red, green, blue], alpha * this.globalAlpha);
      });
    });
  }
  /** Points nearer to the line than half its width, or partly there if it is thinner than a point. */
  stroke(path = this.path) {
    const [red, green, blue, alpha = 1] = partsOf(this.strokeStyle);
    const { width, height } = this.canvas;
    const half = (this.lineWidth * Math.hypot(this.matrix[0], this.matrix[1])) / 2;
    const cover = new Float32Array(width * height);
    for (const { points, closed } of path.lines) {
      const all = points.map((point) => this.put(point));
      if (closed) all.push(all[0]);
      for (let i = 0; i + 1 < all.length; i++) {
        const [[ax, ay], [bx, by]] = [all[i], all[i + 1]];
        const [dx, dy] = [bx - ax, by - ay];
        const square = dx * dx + dy * dy;
        const reach = half + 1;
        for (let y = Math.floor(Math.min(ay, by) - reach); y <= Math.max(ay, by) + reach; y++)
          for (let x = Math.floor(Math.min(ax, bx) - reach); x <= Math.max(ax, bx) + reach; x++) {
            if (x < 0 || y < 0 || x >= width || y >= height) continue;
            const [px, py] = [x + 0.5 - ax, y + 0.5 - ay];
            const part = square ? Math.min(1, Math.max(0, (px * dx + py * dy) / square)) : 0;
            const far = Math.hypot(px - part * dx, py - part * dy);
            const here = Math.min(1, 2 * half, Math.max(0, half + 0.5 - far));
            const at = y * width + x;
            if (here > cover[at]) cover[at] = here;
          }
      }
    }
    cover.forEach((here, at) => {
      if (here)
        this.dab(
          at % width,
          Math.floor(at / width),
          [red, green, blue],
          here * alpha * this.globalAlpha,
        );
    });
  }
  fillRect(x: number, y: number, width: number, height: number) {
    const path = new SoftPath();
    path.roundRect(x, y, width, height);
    this.fill(path);
  }
  createImageData(width: number, height: number) {
    return { width, height, data: new Uint8ClampedArray(4 * width * height) };
  }
  putImageData({ data }: { data: Uint8ClampedArray }) {
    this.points.forEach((_, i) => (this.points[i] = i % 4 === 3 ? data[i] / 255 : data[i]));
  }
  drawImage(from: SoftCanvas, ...box: number[]) {
    const { width, height, brush } = from;
    const [sx, sy, sw, sh, x, y, w, h] =
      box.length === 8
        ? box
        : [0, 0, width, height, box[0], box[1], box[2] ?? width, box[3] ?? height];
    const [a, b, c, d, e, f] = this.matrix;
    const size = a * d - b * c;
    for (let v = 0; v < this.canvas.height; v++)
      for (let u = 0; u < this.canvas.width; u++) {
        const [px, py] = [u + 0.5 - e, v + 0.5 - f];
        const [p, q] = [(d * px - c * py) / size, (a * py - b * px) / size];
        if (p < x || q < y || p >= x + w || q >= y + h) continue;
        const [i, j] = [sx + ((p - x) / w) * sw, sy + ((q - y) / h) * sh].map(Math.floor);
        const at = 4 * (j * width + i);
        const alpha = brush.points[at + 3] * this.globalAlpha;
        if (alpha > 0) this.dab(u, v, [...brush.points.subarray(at, at + 3)], alpha);
      }
  }
}

export class SoftCanvas {
  brush: SoftBrush;
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.brush = new SoftBrush(this);
  }
  getContext() {
    return this.brush;
  }
  transferToImageBitmap() {
    return this;
  }
}
