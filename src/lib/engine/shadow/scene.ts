/**
 * A solid on a turntable, a lamp, and a wall. The solid is drawn twice: as the lamp sees it, which
 * is its shadow, and as we do. Both are the triangles that would be printed, so the word on the
 * wall is cast and not drawn.
 */
import { createGL, createPass, createProgram } from "../gl";
import { paletteOf, type Palette } from "../stage";
import { toStl } from "../stl";
import { createSurface, type Surface } from "../surface";
import { WIDTH } from "./design";
import { createLamp } from "./lamp";
import { createNet, drawNets, table, type Net } from "./net";
import { FLOOR, lookAt, SPOT, TABLE, WALL } from "./setting";
import { ROOM, SOLID_FRAGMENT, SOLID_VERTEX } from "./shaders";
import { coarser, facesOf, type Skin } from "./skin";
import { createTurntable } from "./turntable";
import { ACROSS, createWorkshop, NOTHING, type Work } from "./workshop";

export { apart } from "./turntable";
export { ACROSS } from "./workshop";

export interface ShadowParams {
  /** One to three words, blank ones left out. */
  words: string[];
  /** Millimetres of flesh round the bone. */
  thick: number;
  /** Degrees that the turntable has turned. */
  turn: number;
}

export interface ShadowStatus extends Work {
  shown: string[];
  turning: boolean;
}

export interface ShadowScene {
  carve(): void;
  show(word: number): void;
  /** Shows the words one after another, until somebody takes the table in hand. Without motion,
   * only the next. */
  parade(): void;
  halt(): void;
  stl(): ArrayBuffer | null;
  wake(): void;
  destroy(): void;
}

/** Milliseconds for a frame that no GPU takes, even with nothing but the table in it. One that is
 * busy elsewhere may, so it is asked a few times. */
const SLOW = 60;
const LOOKS = 5;
/** On a slow one: this share of the points, cells to a triangle, and looks at the lamp for the edge of a shadow. */
const SHARE = 0.4;
const COARSE = 2.5;
const TAPS = { slow: 4, quick: 16 };

/** Tells from the first frames whether a GPU is at work here, or a processor that has to play one. */
function createWatch(gl: WebGL2RenderingContext) {
  let looks = 0;
  return {
    get done() {
      return looks >= LOOKS;
    },
    /** After a frame that began then. True if that settles it, and the machine is slow. */
    slow(began: number) {
      // The first frame also pays for the shaders.
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      if (++looks === 1) return false;
      if (performance.now() - began < SLOW) looks = LOOKS;
      else return looks === LOOKS;
      return false;
    },
  };
}

function createPicture(canvas: HTMLCanvasElement) {
  const ctx = createGL(canvas, { antialias: true, depth: true }, { requireHalfFloat: true });
  const { gl } = ctx;
  const room = createPass(ctx, ROOM);
  const program = createProgram(ctx, SOLID_VERTEX, SOLID_FRAGMENT);
  const lamp = createLamp(ctx);
  const disc = createNet(ctx, table());
  return {
    ctx,
    draw(net: Net | null, turn: number, palette: Palette, uTaps: number) {
      const angle = (turn * Math.PI) / 180;
      const uTurn = [Math.cos(angle), Math.sin(angle)];
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      lamp.shine(uTurn, net ? [disc, net] : [disc]);

      const view = lookAt(canvas.width / canvas.height, canvas.clientHeight || canvas.height);
      const shared = { ...lamp.sees, ...palette, ...view, uSpot: SPOT, uTaps };
      gl.disable(gl.DEPTH_TEST);
      room.run(null, {
        ...shared,
        uLamp: { texture: lamp.texture },
        uWall: WALL,
        uFloor: FLOOR,
        uTable: TABLE.radius,
      });
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, lamp.texture);
      drawNets(ctx, program, { ...shared, uTurn, uIsTable: 1 }, [disc]);
      if (net) drawNets(ctx, program, { ...shared, uTurn, uIsTable: 0 }, [net]);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}

export function createShadowScene(
  canvas: HTMLCanvasElement,
  params: ShadowParams,
  events: { onStatus(status: ShadowStatus): void; onStats(fps: number): void },
): ShadowScene {
  const picture = createPicture(canvas);
  const { ctx } = picture;
  const { gl } = ctx;
  const watch = createWatch(gl);
  let slow = false;
  let surface: Surface | null = null;
  let palette: Palette;
  let net: Net | null = null;
  let skin: Skin | null = null;
  const status: ShadowStatus = { ...NOTHING, shown: [], turning: false };
  const report = (change: Partial<ShadowStatus>) => {
    Object.assign(status, change);
    events.onStatus({ ...status });
  };

  const turntable = createTurntable(canvas, params, {
    words: () => status.shown.length,
    still: () => !!surface?.reduced,
    marching: (turning) => report({ turning }),
    wake: () => surface?.wake(),
  });
  const load = () => {
    net?.release();
    net = skin && createNet(ctx, slow ? coarser(skin, COARSE) : skin);
  };
  /** Nothing has been carved yet, so nobody has seen the table turn. */
  let fresh = true;
  const workshop = createWorkshop(canvas, (change, made) => {
    if (made === undefined) return report(change);
    skin = made;
    load();
    const shown = made ? (change.words ?? status.words) : [];
    // The stops are elsewhere now.
    if (shown.length !== status.shown.length) turntable.reset();
    if (!made) turntable.halt();
    report({ ...change, shown });
    if (change.phase === "ready") {
      if (fresh && !surface?.reduced) turntable.parade();
      fresh = false;
    }
    surface?.wake();
  });

  /** Signals once the last frame is done. */
  let drawn: WebGLSync | null = null;
  surface = createSurface(canvas, {
    maxDpr: 2,
    theme() {
      palette = paletteOf(canvas);
    },
    motion(reduced) {
      if (reduced) turntable.arrive();
    },
    stats: (fps) => events.onStats(fps),
    frame({ now }) {
      // A slow GPU gets no new frame while it is at the last one: they would only pile up.
      if (drawn && gl.clientWaitSync(drawn, 0, 0) === gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(drawn);
      const began = performance.now();
      const moving = !!net && turntable.advance(now);
      picture.draw(net, params.turn, palette, slow ? TAPS.slow : TAPS.quick);
      if (!watch.done) {
        if (watch.slow(began)) {
          slow = true;
          surface?.rescale(SHARE);
          load();
        }
        return true;
      }
      drawn = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      return moving;
    },
  });

  let destroyed = false;
  return {
    carve: () => void workshop.make(params.words, params.thick),
    show: turntable.show,
    parade: turntable.parade,
    halt: turntable.halt,
    stl: () => (skin && status.phase === "ready" ? toStl(facesOf(skin, WIDTH, ACROSS)) : null),
    wake: () => surface?.wake(),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      workshop.destroy();
      surface?.destroy();
      turntable.release();
      ctx.dispose();
    },
  };
}
