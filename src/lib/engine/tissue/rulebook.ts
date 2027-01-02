/**
 * The rule on the graphics card, in a buffer that the shaders read, whether it was sent or taught.
 * While it is taught it never leaves the card.
 */
import { createStack, download, formats, type GLContext, type Stack } from "../gl";
import { RULE_SIZE } from "./rule";
import { RULE_HEIGHT, RULE_WIDTH } from "./shaders";

export function createRulebook(ctx: GLContext) {
  const { gl } = ctx;
  const buffer = gl.createBuffer();
  ctx.track(() => gl.deleteBuffer(buffer));
  /** The rule as it was last given: every school begins from it. */
  const sent = new Float32Array(4 * RULE_WIDTH * RULE_HEIGHT);
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
  gl.bufferData(gl.UNIFORM_BUFFER, sent.byteLength, gl.DYNAMIC_COPY);
  gl.bindBuffer(gl.UNIFORM_BUFFER, null);
  /** The rule, its mean slope and its mean square, twice over: a shader cannot write what it reads. */
  let taught: Stack[] | null = null;
  let now = 0;

  const send = () => {
    gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, sent);
    gl.bindBuffer(gl.UNIFORM_BUFFER, null);
  };
  return {
    /** Whatever is drawn in here goes by it. */
    apply(draw: () => void) {
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, buffer);
      draw();
      gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, null);
    },
    set(rule: Float32Array) {
      sent.set(rule);
      send();
    },
    async read() {
      if (!taught) return sent.slice(0, RULE_SIZE);
      return (await download(ctx, taught[now].parts[0])).slice(0, RULE_SIZE);
    },
    /** Teaching begins, from the rule as it was given and with nothing learnt. */
    open() {
      taught ??= [0, 1].map(() =>
        createStack(ctx, RULE_WIDTH, RULE_HEIGHT, 3, formats(gl).rgba32f),
      );
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, taught[now].texture);
      [sent, new Float32Array(sent.length), new Float32Array(sent.length)].forEach((layer, i) =>
        // prettier-ignore
        gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, RULE_WIDTH, RULE_HEIGHT, 1, gl.RGBA, gl.FLOAT, layer),
      );
      send();
    },
    /** `change` draws the next rule from the one that stands, which it takes the place of. */
    learn(change: (from: Stack, to: Stack) => void) {
      if (!taught) return;
      change(taught[now], taught[1 - now]);
      now = 1 - now;
      gl.bindFramebuffer(gl.FRAMEBUFFER, taught[now].parts[0].framebuffer);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      // Straight from the texture into the buffer.
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
      gl.readPixels(0, 0, RULE_WIDTH, RULE_HEIGHT, gl.RGBA, gl.FLOAT, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    },
  };
}
export type Rulebook = ReturnType<typeof createRulebook>;
