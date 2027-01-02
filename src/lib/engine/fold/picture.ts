/**
 * The sheet, its lines and the knife on the graphics card. Only what is inside the outline is
 * printed in colour. In the picture paper lies on paper, so each frame is drawn several times: to
 * find out what is on top, for the shade, and then for the eye.
 */
import type { RGB } from "../color";
import { createInstances, createProgram, type GLContext, give, type Program } from "../gl";
import { columns, createShade, turned } from "../gl/shade";
import type { Palette } from "../stage";
import { lensOf } from "../view";
import { createFront, depthAt, SETTLED } from "./front";
import { knifeAt, solids } from "./knife";
import { type Batch, LINE_LOOKS, PAPER_LOOKS, WIDE } from "./mesh";
import {
  LINE,
  LINE_COLOUR,
  SETTLED_COLOUR,
  SHEET,
  SHEET_COLOUR,
  SHEET_ORDER,
  SHEET_PLACE,
  SOLID,
  SOLID_COLOUR,
} from "./shaders";
import { mix, type Shown, type Sight } from "./sight";

const SUN = turned(0.5, 0.95);
/** How much ink there is in the table, on light paper and on dark. */
const TABLE = [0.07, 0.02];

function createStore(ctx: GLContext, looks: number, each: number) {
  const { gl } = ctx;
  const array = gl.createVertexArray();
  const buffers = [gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(array);
  buffers.forEach((buffer, at) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(at);
    if (at) gl.vertexAttribPointer(at, looks, gl.FLOAT, false, 0, 0);
    else gl.vertexAttribIPointer(at, 3, gl.UNSIGNED_INT, 0, 0);
    gl.vertexAttribDivisor(at, each);
  });
  ctx.track(() => {
    gl.deleteVertexArray(array);
    for (const buffer of buffers) gl.deleteBuffer(buffer);
  });
  return {
    array,
    fill({ ids, looks }: Batch) {
      [ids, looks].forEach((data, at) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[at]);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      });
    },
  };
}

/** The colours of the sheet on both sides, and of what is printed and drawn on it. */
function inksOf({ uPaper, uInk, uAccent, uDark }: Palette, wrong: RGB) {
  return {
    uFront: uDark ? mix(uPaper, uInk, 0.86) : [1.02, 1.02, 1.02],
    uBack: mix(uPaper, uInk, uDark ? 0.6 : 0.24),
    uPrint: uAccent,
    uPrintBack: mix(uAccent, uDark ? uInk : uPaper, 0.42),
    uLines: uDark ? uPaper : uInk,
    uWrong: wrong,
  };
}

export function createPicture(ctx: GLContext, canvas: HTMLCanvasElement) {
  const { gl } = ctx;
  const paper = createProgram(ctx, SHEET, SHEET_COLOUR);
  const packet = createProgram(ctx, SHEET, SETTLED_COLOUR);
  const places = createProgram(ctx, SHEET, SHEET_PLACE);
  const order = createProgram(ctx, SHEET, SHEET_ORDER);
  const pencil = createProgram(ctx, LINE, LINE_COLOUR);
  const solid = createProgram(ctx, SOLID, SOLID_COLOUR);
  const shade = createShade(ctx);
  const front = createFront(ctx);
  const film = gl.createTexture();
  ctx.track(() => gl.deleteTexture(film));
  const [papers, lines] = [createStore(ctx, PAPER_LOOKS, 0), createStore(ctx, LINE_LOOKS, 1)];
  const { data, blade, grip, end } = solids();
  const { vao: solidArray, buffer: solidBuffer } = createInstances(ctx, [3, 3], 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  /** Tells all programs what is the same for a whole frame. */
  const prepare = ({ mesh, folded, count }: Shown, sight: Sight, palette: Palette, wrong: RGB) => {
    const { moment, left, wide } = sight;
    const shared = {
      ...lensOf(sight.camera),
      uSun: columns(SUN),
      uToSun: SUN[2],
      uReach: sight.reach,
      uDark: palette.uDark,
      uDepth: folded ? depthAt(moment.share) : 0,
      uPlaces: folded?.heights.length ?? 0,
      uSettled: !!folded && moment.share >= SETTLED,
    };
    // How long a piece of the cut hangs open behind the knife.
    const opens = 0.5 * wide;
    const sheet = {
      ...shared,
      ...inksOf(palette, wrong),
      uFrame: Math.min(sight.frame, count - 1),
      uLayer: sight.pile.layer,
      uShift: sight.shift,
      uCutTo: [left + moment.apart * (wide + opens), opens],
      // Once it has been cut, the folds are only marks in the paper.
      uDrawn: folded ? 1 - 0.55 * moment.open : 0.5,
      uParted: moment.apart,
      // So many pixels to either side of a line, and in the height of the picture.
      uSize: [Math.max(0.6, 0.32 * (canvas.width / canvas.clientWidth)), canvas.height],
    };
    for (const program of [paper, packet, places, order, pencil]) {
      program.use();
      give(gl, program, sheet);
      const { uniforms } = program;
      gl.uniform1i(uniforms.uPoints, mesh.points);
      gl.uniform1i(uniforms.uFilm, 1);
      gl.uniform1i(uniforms.uNearest, 2);
      gl.uniform1i(uniforms.uSwinging, 3);
      gl.uniform1i(uniforms.uChosen, 4);
      gl.uniform1i(uniforms.uShade, 0);
    }
    solid.use();
    give(gl, solid, shared);
    gl.uniform1i(solid.uniforms.uShade, 0);
    gl.uniform1i(solid.uniforms.uNearest, 2);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, film);
    gl.activeTexture(gl.TEXTURE0);
    return { settled: shared.uSettled, looks: !!shared.uDepth && !shared.uSettled };
  };

  const drawSheet = ({ mesh }: Shown, by: Program, values: Record<string, boolean> = {}) => {
    by.use();
    give(gl, by, values);
    gl.bindVertexArray(papers.array);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.paper.count);
  };
  const drawLines = ({ mesh }: Shown) => {
    pencil.use();
    gl.bindVertexArray(lines.array);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, mesh.lines.count);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
  const drawKnife = (
    { moment: { knife }, left, wide }: Sight,
    { uPaper, uInk, uDark }: Palette,
    uCast: boolean,
  ) => {
    if (!knife) return;
    solid.use();
    gl.bindVertexArray(solidArray);
    const uTint = mix(uPaper, uInk, uDark ? 0.8 : 0.3);
    give(gl, solid, { uCast, uGround: 0, uTint, ...knifeAt(knife, left, wide) });
    gl.drawArrays(gl.TRIANGLES, blade, grip - blade);
    give(gl, solid, { uTint: mix(uPaper, uInk, uDark ? 0.3 : 0.86) });
    gl.drawArrays(gl.TRIANGLES, grip, end - grip);
  };
  const tableOf = ({ uPaper, uInk, uDark }: Palette) => mix(uPaper, uInk, TABLE[uDark]);
  const drawTable = (reach: number, palette: Palette) => {
    solid.use();
    gl.bindVertexArray(solidArray);
    give(gl, solid, {
      uCast: false,
      uGround: 1,
      uTint: tableOf(palette),
      uSize: [40 * reach, 40 * reach, 1],
      uAt: [0, 0, -0.004 * reach],
    });
    gl.drawArrays(gl.TRIANGLES, 0, blade);
  };
  return {
    take({ mesh, film: { texels, rows } }: Shown) {
      papers.fill(mesh.paper);
      lines.fill(mesh.lines);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, film);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, WIDE, rows, 0, gl.RGBA, gl.FLOAT, texels);
      gl.activeTexture(gl.TEXTURE0);
    },
    /** The table with nothing on it. */
    clear(palette: Palette) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const [red, green, blue] = tableOf(palette);
      gl.clearColor(red, green, blue, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    /** The sheet that was taken last, on a clear table. What is `wrong` with an outline has its own colour. */
    draw(shown: Shown, sight: Sight, palette: Palette, wrong: RGB) {
      const { knife } = sight.moment;
      const { settled, looks } = prepare(shown, sight, palette, wrong);
      gl.enable(gl.DEPTH_TEST);
      if (looks || knife)
        front.near(canvas.width, canvas.height, () =>
          drawSheet(shown, places, { uCast: false, uSettled: false }),
        );
      if (looks) front.choose(() => drawSheet(shown, order));
      shade.cast(() => {
        drawSheet(shown, places, { uCast: true });
        drawKnife(sight, palette, true);
      });
      gl.viewport(0, 0, canvas.width, canvas.height);
      drawTable(sight.reach, palette);
      drawSheet(shown, settled ? packet : paper);
      drawLines(shown);
      if (knife) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        drawKnife(sight, palette, false);
      }
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
