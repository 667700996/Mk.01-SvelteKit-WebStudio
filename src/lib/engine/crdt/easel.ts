/**
 * The two copies as a picture, and every message on its way between them. What is in the air is
 * what one side knows and the other does not. While the line is cut, messages wait half-way, and
 * hang between the copies as a picture of their own.
 */
import { luminance, readTokens, rotateHue, type RGB } from "../color";
import { createSurface } from "../surface";
import type { Copies, Message } from "./copies";
import { SIDE } from "./duet";
import type { InFlight } from "./network";

export interface Place {
  who: 0 | 1;
  x: number;
  y: number;
}
export interface Ink {
  name: string;
  css: string;
}
export interface Box {
  left: number;
  top: number;
  side: number;
}

interface EaselEvents {
  /** Once a frame, before it is drawn. Says whether there is more to come. */
  frame(now: number, dt: number): boolean;
  onInks(inks: Ink[]): void;
  /** Where the copies lie on the canvas, in CSS px. */
  onPlaces(boxes: Box[]): void;
}

export interface Easel {
  wake(): void;
  /** The cell under a pointer, or none. */
  under(event: PointerEvent): Place | null;
  /** Shows where the keyboard is, or nowhere. */
  point(at: Place | null): void;
  destroy(): void;
}

/** Room for the readouts above, and for the names of the copies, in px. */
const TOP = 48;
const CAPTION = 26;
const MARGIN = 24;
/** Narrower than this, the copies stand one above the other. */
const STACKED = 560;
/** ms that a stroke takes to settle on its cell, and a glow to fade where a message landed. */
const SETTLE = 200;
const GLOW = 750;
/** How much of the gap the messages fill that are half-way across it. */
const NARROW = 0.85;
/** The length of a message's tail, as a share of the way. */
const TAIL = 0.16;
/** Where on its way a lost message is gone. */
const GONE = 0.62;

const ease = (t: number) => t * t * (3 - 2 * t);
const css = (ink: RGB) => `rgb(${ink.map((c) => Math.round(c * 255)).join(" ")})`;

export function createEasel(canvas: HTMLCanvasElement, copies: Copies, on: EaselEvents): Easel {
  const ctx = canvas.getContext("2d")!;
  let inks: string[] = [];
  let tones = { paper: "", edge: "", dot: "", quiet: "", accent: "", ground: "" };
  let dark = false;
  let cell = 10;
  let stacked = false;
  let boxes: Box[] = [];
  let cursor: Place | null = null;

  const measure = (width: number, height: number) => {
    stacked = width < STACKED;
    const gap = stacked ? CAPTION + 32 : Math.max(72, width * 0.11);
    const room = height - TOP - CAPTION - MARGIN;
    cell = Math.floor(
      stacked
        ? Math.min((width - 2 * MARGIN) / SIDE, (room - gap) / (2 * SIDE))
        : Math.min((width - 2 * MARGIN - gap) / (2 * SIDE), room / SIDE),
    );
    const side = cell * SIDE;
    const [across, down] = stacked ? [side, 2 * side + gap] : [2 * side + gap, side];
    const left = (width - across) / 2;
    const top = TOP + CAPTION + (room - down) / 2;
    boxes = [
      { left, top, side },
      stacked ? { left, top: top + side + gap, side } : { left: left + side + gap, top, side },
    ];
    on.onPlaces(boxes);
  };

  const tile = (x: number, y: number, size: number) => {
    ctx.beginPath();
    ctx.roundRect(x - size / 2, y - size / 2, size, size, size * 0.24);
  };
  const disc = (x: number, y: number, radius: number) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
  };
  const middle = (who: number, key: string) => {
    const [x, y] = key.split(",").map(Number);
    return [boxes[who].left + (x + 0.5) * cell, boxes[who].top + (y + 0.5) * cell] as const;
  };

  const drawCopy = (who: 0 | 1, now: number) => {
    const { left, top, side } = boxes[who];
    const { map } = copies.replicas[who];
    const other = copies.replicas[1 - who].map;
    const rim = cell * 0.45;
    ctx.save();
    ctx.shadowColor = dark ? "transparent" : "rgb(20 24 50 / 0.1)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.roundRect(left - rim, top - rim, side + 2 * rim, side + 2 * rim, rim * 1.8);
    ctx.fillStyle = tones.paper;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = tones.edge;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.font = '500 11px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = tones.quiet;
    ctx.fillText(`COPY ${"AB"[who]}  ·  ${map.digest()}`, left - rim + 2, top - rim - 9);

    for (let y = 0; y < SIDE; y++)
      for (let x = 0; x < SIDE; x++) {
        const key = `${x},${y}`;
        const ink = map.get(key);
        const [cx, cy] = middle(who, key);
        const change = copies.changes[who].get(key);
        const age = change ? now - change.at : Infinity;
        if (age > GLOW) copies.changes[who].delete(key);
        if (ink === null) {
          disc(cx, cy, Math.max(0.9, cell * 0.055));
          ctx.fillStyle = tones.dot;
          ctx.fill();
        } else {
          tile(cx, cy, (cell - 1.5) * (0.55 + 0.45 * ease(Math.min(1, age / SETTLE))));
          ctx.fillStyle = inks[ink - 1];
          ctx.fill();
        }
        if (change?.came && age < GLOW) {
          tile(cx, cy, cell * (1 + (1.1 * age) / GLOW));
          ctx.globalAlpha = (1 - age / GLOW) ** 2;
          ctx.strokeStyle = ink === null ? tones.quiet : inks[ink - 1];
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        // A hole, so that it does not take the colours to see where the copies differ.
        if (ink !== other.get(key)) {
          disc(cx, cy, cell * 0.15);
          ctx.fillStyle = ink === null ? tones.quiet : tones.paper;
          ctx.fill();
        }
      }
  };

  /** The way of a message from one copy to the other. A whole state only crosses the gap. */
  const wayOf = (who: 0 | 1, key: string | null) => {
    if (key !== null) return [middle(who, key), middle(1 - who, key)] as const;
    const [near, far] = boxes;
    const rim = cell * 0.9;
    const ends = stacked
      ? ([
          [near.left + near.side / 2, near.top + near.side + rim],
          [far.left + far.side / 2, far.top - rim],
        ] as const)
      : ([
          [near.left + near.side + rim, near.top + near.side / 2],
          [far.left - rim, far.top + far.side / 2],
        ] as const);
    return who ? ([ends[1], ends[0]] as const) : ends;
  };

  /** Where a message from this cell is half-way. All of them pass through the gap, where they keep
   * their places among each other: what waits there is a small picture of what has not arrived. */
  const waist = (who: 0 | 1, x: number, y: number) => {
    const [near, far] = boxes;
    const { left, top, side } = boxes[who];
    const gap = stacked ? far.top - near.top - side : far.left - near.left - side;
    const small = (NARROW * (gap - cell)) / side;
    const aside = (who ? 0.6 : -0.6) * small * side;
    const along = [(near.left + far.left + side) / 2, (near.top + far.top + side) / 2];
    return [
      along[0] + (stacked ? aside : 0) + (x - left - side / 2) * small,
      along[1] + (stacked ? 0 : aside) + (y - top - side / 2) * small,
    ];
  };

  const drawMessage = (flight: InFlight<Message>, now: number) => {
    const { from, sent, deliverAt, message, lost } = flight;
    const who = from === copies.replicas[0].id ? 0 : 1;
    const key = message.kind === "state" ? null : Object.keys(message.delta)[0];
    const [[x0, y0], [x1, y1]] = wayOf(who, key);
    const [mx, my] = key === null ? [(x0 + x1) / 2, (y0 + y1) / 2] : waist(who, x0, y0);
    // A curve from cell to cell that is in the gap, drawn together, when it is half done.
    const spot = (t: number) => {
      const e = ease(Math.min(1, Math.max(0, t)));
      const [a, b, c] = [(1 - e) ** 2, 2 * e * (1 - e), e * e];
      const bend = (from: number, over: number, to: number) =>
        a * from + b * (2 * over - (from + to) / 2) + c * to;
      return [bend(x0, mx, x1), bend(y0, my, y1)] as const;
    };
    const { partitioned } = copies.network.conditions;
    const t = Math.min((now - sent) / Math.max(1, deliverAt - sent), partitioned ? 0.5 : 1);
    if (lost && t > GONE) return;
    const fade = lost ? 1 - t / GONE : 1;
    const ink = key === null ? null : message.delta[key].value;
    const tone = ink === null ? tones.quiet : inks[ink - 1];
    const [x, y] = spot(t);
    // As small as its place, while it is in the gap.
    const radius = cell * (0.24 - 0.16 * 4 * ease(t) * (1 - ease(t)));
    ctx.globalAlpha = fade;
    ctx.strokeStyle = ctx.fillStyle = tone;
    ctx.lineWidth = 1.5;
    if (key === null) {
      tile(x, y, cell * 0.7);
      ctx.stroke();
    } else if (ink === null) {
      // Nothing but a ring travels for a cell that was wiped clean.
      disc(x, y, radius);
      ctx.stroke();
    } else {
      disc(x, y, radius);
      ctx.fill();
      if (!partitioned || t < 0.5) {
        const [tx, ty] = spot(t - TAIL);
        const trail = ctx.createLinearGradient(tx, ty, x, y);
        trail.addColorStop(0, "transparent");
        trail.addColorStop(1, tone);
        ctx.strokeStyle = trail;
        ctx.lineWidth = 1.7 * radius;
        ctx.globalAlpha = fade * 0.55;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(...spot(t - TAIL / 2), x, y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };

  const drawCursor = ({ who, x, y }: Place) => {
    const [cx, cy] = middle(who, `${x},${y}`);
    for (const [size, width, ink] of [
      [cell + 5, 6, tones.paper],
      [cell + 5, 2.5, tones.accent],
    ] as const) {
      tile(cx, cy, size);
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };

  const surface = createSurface(canvas, {
    resize: ({ width, height }) => measure(width, height),
    theme() {
      const t = readTokens(canvas, {
        ground: "--bg-raised",
        paper: "--bg",
        edge: "--line",
        dot: "--line-strong",
        quiet: "--fg-3",
        fg: "--fg",
        accent: "--accent",
      });
      dark = luminance(t.ground) < 0.2;
      tones = {
        ground: css(t.ground),
        paper: css(t.paper),
        edge: css(t.edge),
        dot: css(t.dot),
        quiet: css(t.quiet),
        accent: css(t.accent),
      };
      // The first ink is that of the text, which is white on a dark page.
      const named: [string, RGB][] = [
        [dark ? "White" : "Black", t.fg],
        ["Blue", t.accent],
        // The accent is paler on a dark page, and what lies opposite to it turns with it.
        [dark ? "Orange" : "Red", rotateHue(t.accent, 140)],
        ["Teal", rotateHue(t.accent, -70)],
      ];
      inks = named.map(([, ink]) => css(ink));
      on.onInks(named.map(([name], i) => ({ name, css: inks[i] })));
    },
    frame({ dt }) {
      // The network goes by this clock, and a frame's own time can lie behind it.
      const now = performance.now();
      const more = on.frame(now, dt);
      // A stage that is out of sight has no room for a cell.
      if (cell < 1) return more;
      const { width, height, dpr } = surface.size;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = tones.ground;
      ctx.fillRect(0, 0, width, height);
      drawCopy(0, now);
      drawCopy(1, now);
      for (const flight of copies.network.inFlight) drawMessage(flight, now);
      if (cursor) drawCursor(cursor);
      return more || copies.changes.some(({ size }) => size > 0);
    },
  });

  return {
    wake: surface.wake,
    under({ clientX, clientY }) {
      const frame = canvas.getBoundingClientRect();
      for (const who of [0, 1] as const) {
        const x = Math.floor((clientX - frame.left - boxes[who].left) / cell);
        const y = Math.floor((clientY - frame.top - boxes[who].top) / cell);
        if (x >= 0 && y >= 0 && x < SIDE && y < SIDE) return { who, x, y };
      }
      return null;
    },
    point(at) {
      cursor = at;
      surface.wake();
    },
    destroy: surface.destroy,
  };
}
