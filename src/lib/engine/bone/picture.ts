/** The plate in front of its wall, on the graphics card: per pixel its front, its cut edge or its shadow. */
import { type RGB, rotateHue } from "../color";
import { createPass, type GLContext } from "../gl";
import type { Palette } from "../stage";
import { type Follow, ROWS } from "./follow";
import { FINER, type Letters } from "./letters";
import { BEND, HIGH, WIDE } from "./sheet";
import { VIEW } from "./view";

/** Room around the sheet, in millimetres: for the readouts above, and for the weight below. */
const ROOM = { side: 12, above: 15, below: 27 };
/** How far the back of the plate is shifted against its front, in millimetres. */
const DEEP = [3.4, -4.2];
/** From the colour of what is pressed to that of what is pulled, in degrees around the wheel of hues. */
const PULLED = 78;

/** Where the picture begins on the sheet and how large it is, in millimetres, with so many pixels to each. */
export function frameOf({ width, height }: { width: number; height: number }) {
  const across = WIDE + 2 * ROOM.side;
  const up = HIGH + ROOM.above + ROOM.below;
  const scale = Math.min(width / across, height / up);
  return {
    scale,
    width: width / scale,
    height: height / scale,
    x: -(width / scale - WIDE) / 2,
    y: -ROOM.below - (height / scale - up) / 2,
  };
}
type Frame = ReturnType<typeof frameOf>;

export function inksOf({ uAccent, ...plain }: Palette) {
  return { ...plain, uPull: rotateHue(uAccent, PULLED) as RGB, uPress: uAccent };
}

export function createPicture(ctx: GLContext, canvas: HTMLCanvasElement) {
  const { gl } = ctx;
  const view = createPass(ctx, VIEW);
  const texture = (format: number, width: number, height: number, levels: number) => {
    const made = gl.createTexture()!;
    ctx.track(() => gl.deleteTexture(made));
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
    const min = levels > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { texture: made, width, height, levels };
  };
  const uShape = texture(gl.R8, WIDE, HIGH, 6);
  const uForce = texture(gl.R8, WIDE, HIGH, 1);
  const uLetters = texture(gl.R8, WIDE * FINER, HIGH * FINER, 8);
  // Halves: every GPU can go smoothly from one to the next.
  const uBend = texture(gl.RG16F, BEND, ROWS, 1);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const upload = ({ texture, width, height, levels }: typeof uShape, data: Uint8Array) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RED, gl.UNSIGNED_BYTE, data);
    if (levels > 1) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const bytes = new Uint8Array(WIDE * HIGH);
  const rounded = (from: Float32Array) => {
    for (let i = 0; i < bytes.length; i++) bytes[i] = from[i] + 0.5;
    return bytes;
  };
  return {
    letters: ({ fine }: Letters) => upload(uLetters, fine),
    plate({ shape, force, bend }: Follow) {
      upload(uShape, rounded(shape));
      upload(uForce, rounded(force));
      gl.bindTexture(gl.TEXTURE_2D, uBend.texture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, BEND, ROWS, gl.RG, gl.FLOAT, bend);
    },
    /** With `forces`, what is pulled and what is pressed has its colour. */
    draw(frame: Frame, inks: ReturnType<typeof inksOf>, forces: boolean) {
      const uPixel = frame.width / canvas.width;
      view.run(null, {
        uShape,
        uForce,
        uLetters,
        uBend,
        uSheet: [WIDE, HIGH],
        uFrame: [frame.x, frame.y, frame.width, frame.height],
        uDeep: DEEP,
        uPixel,
        uFine: Math.max(0, Math.log2(uPixel * FINER)),
        uForces: forces ? 1 : 0,
        ...inks,
      });
    },
  };
}
