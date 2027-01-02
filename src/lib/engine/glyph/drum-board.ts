/**
 * The word on the GPU: the modes of every skin in one atlas, a map of which cell is whose, and the
 * letters. A skin that comes, or a letter that bends, changes its own part only.
 */
import { createTarget, formats, uploadTexture, type GLContext } from "../gl";
import { inlay } from "../ground/outline";
import { FINER, type Lettering } from "./drum-lettering";
import { TILES, type Colors, type Passes } from "./drum-look";
import { swing, type PlacedSkin } from "./drum-skin";
import type { Bend } from "./skins";

/** Rows of the texture that says how every mode of every skin stands: one for each skin. */
const ROWS = 256;
/** No texture is wider than this, whatever the machine allows. */
const ATLAS = 4096;
/** So many cells around a skin count as its own. The tip of a sharp corner lies between the points
 * of the grid, and has to be drawn by the skin that is nearest. */
const AROUND = 8;
/** The height is drawn this much finer than the grid. */
const SMOOTH = 2;
/** How fast a mode goes up and down that is looked at alone, per second, and where it stands still. */
const PULSE = { pace: 5, held: 0.7 };

export interface Board {
  /** A skin that is new, or has come out of the bending. */
  put(skin: PlacedSkin, old?: PlacedSkin): void;
  /** A bent letter takes the place in the picture that it had before. */
  paint(bend: Bend): void;
  /** The number of the skin at a cell, or -1. */
  at(x: number, y: number): number;
  /** The letters as they stand, as opacities. */
  readonly ink: Uint8Array;
  /** Draws a frame, and says whether anything still moves. `alone` is the mode to look at, or -1. */
  draw(
    skins: (PlacedSkin | undefined)[],
    time: { dt: number; now: number; reduced: boolean; alone: number },
    colors: Colors,
  ): boolean;
  release(): void;
}

export function createBoard(ctx: GLContext, passes: Passes, lettering: Lettering): Board {
  const { gl } = ctx;
  const { width: W, height: H, alpha } = lettering.job;
  const { rgba16f, rgba8 } = formats(gl);
  const widest = Math.min(ATLAS, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
  const columns = Math.min(TILES, Math.max(1, Math.floor(widest / W)));
  const field = { ...rgba16f, filter: gl.LINEAR };
  const exact = { ...rgba16f, filter: gl.NEAREST };
  const modes = createTarget(ctx, columns * W, Math.ceil(TILES / columns) * H, field);
  const owner = createTarget(ctx, W, H, { ...rgba8, filter: gl.NEAREST });
  const standing = createTarget(ctx, TILES + 1, ROWS, exact);
  const height = createTarget(ctx, SMOOTH * W, SMOOTH * H, field);
  const letters = uploadTexture(ctx, lettering.picture);
  const drawn = uploadTexture(ctx, lettering.picture);

  const ink = alpha.slice();
  const layers = new Map<number, Uint8Array>();
  /** The skin of every cell, or -1, and the number that the cell has in it. */
  const skinOf = new Int16Array(W * H).fill(-1);
  const numberOf = new Int32Array(W * H);
  const shapesOf: PlacedSkin[] = [];
  const state = new Float32Array((TILES + 1) * 4 * ROWS);

  /** Every cell near a skin gets the number of the nearest, plus one: a wave from all of them. */
  const claim = () => {
    const names = new Uint8Array(W * H * 4);
    let front: number[] = [];
    skinOf.forEach((skin, cell) => {
      if (skin < 0) return;
      names[4 * cell] = skin + 1;
      front.push(cell);
    });
    for (let r = 0; r < AROUND; r++) {
      const next: number[] = [];
      for (const cell of front)
        for (const beside of [cell - 1, cell + 1, cell - W, cell + W]) {
          if (beside < 0 || beside >= W * H || names[4 * beside]) continue;
          names[4 * beside] = names[4 * cell];
          next.push(beside);
        }
      front = next;
    }
    gl.bindTexture(gl.TEXTURE_2D, owner.texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, names);
  };

  /** The box around a skin, and around what it was, with a cell to spare for the filter. */
  const around = (...all: (PlacedSkin | undefined)[]) => {
    let [x0, x1, y0, y1] = [W, 0, H, 0];
    for (const skin of all)
      for (const cell of skin?.cells ?? []) {
        const [x, y] = [cell % W, Math.floor(cell / W)];
        [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      }
    [x0, y0] = [Math.max(0, x0 - 1), Math.max(0, y0 - 1)];
    return { x0, y0, w: Math.min(W, x1 + 2) - x0, h: Math.min(H, y1 + 2) - y0 };
  };

  return {
    ink,
    put(skin, old) {
      for (const cell of old?.cells ?? []) skinOf[cell] = -1;
      skin.cells.forEach((cell, i) => ([skinOf[cell], numberOf[cell]] = [skin.index, i]));
      shapesOf[skin.index] = skin;
      claim();
      const { x0, y0, w, h } = around(skin, old);
      const box = new Float32Array(w * h * 4);
      gl.bindTexture(gl.TEXTURE_2D, modes.texture);
      for (let t = 0; t < TILES; t++) {
        const [left, top] = [(t % columns) * W, Math.floor(t / columns) * H];
        box.fill(0);
        // The box can hold some of the letter beside it too.
        for (let i = 0; i < w * h; i++) {
          const cell = (y0 + Math.floor(i / w)) * W + x0 + (i % w);
          const here = shapesOf[skinOf[cell]];
          if (!here) continue;
          const n = here.cells.length;
          for (let c = 0; c < 4; c++)
            box[4 * i + c] = here.shapes[(4 * t + c) * n + numberOf[cell]] ?? 0;
        }
        gl.texSubImage2D(gl.TEXTURE_2D, 0, left + x0, top + y0, w, h, gl.RGBA, gl.FLOAT, box);
      }
    },
    paint(bend) {
      const { left, top, width, height, alpha, index } = bend;
      const part = inlay(ink, W * FINER, bend, layers.get(index) ?? bend.was!, alpha);
      layers.set(index, alpha);
      const box = new Uint8Array(4 * width * height);
      part.forEach((a, i) => (box[4 * i + 3] = a));
      gl.bindTexture(gl.TEXTURE_2D, letters.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, left, top, width, height, gl.RGBA, gl.UNSIGNED_BYTE, box);
    },
    at: (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : skinOf[y * W + x]),
    draw(skins, { dt, now, reduced, alone }, colors) {
      let busy = alone >= 0 && !reduced;
      state.fill(0);
      skins.slice(0, ROWS).forEach((skin, row) => {
        if (skin && swing(skin, state, row * (TILES + 1) * 4, { dt, reduced, alone })) busy = true;
      });
      gl.bindTexture(gl.TEXTURE_2D, standing.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TILES + 1, ROWS, gl.RGBA, gl.FLOAT, state);
      passes.height.run(height, {
        uModes: modes,
        uOwner: owner,
        uState: standing,
        uGrid: [W, H],
        uColumns: columns,
      });
      passes.skin.run(null, {
        uHeight: height,
        uLetters: letters,
        uDrawn: drawn,
        uBent: Number(layers.size > 0),
        uSand: Number(alone >= 0),
        uPulse: reduced ? PULSE.held : Math.sin(now * PULSE.pace),
        uPixels: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        ...colors,
      });
      return busy;
    },
    release() {
      for (const held of [modes, owner, standing, height, letters, drawn]) held.release();
    },
  };
}
