/**
 * A small WebGL2 toolkit: what every GPU scene on this site shares, and nothing it doesn't.
 *
 *   createGL       context + capability probe, with a typed failure
 *   createProgram  compile, link, reflect uniforms; errors quote the GLSL line
 *   createTarget   a framebuffer-backed texture
 *   createSwap     two targets that ping-pong (simulation state)
 *   createStack    a pile of layers a pass writes several of at once
 *   createPass     a full-screen triangle pass: bind inputs, set uniforms, draw
 *   mountScene     run a scene for its canvas's lifetime, across context losses
 */

export class GLUnsupportedError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "GLUnsupportedError";
  }
}

export interface GLContext {
  gl: WebGL2RenderingContext;
  /** Float16 colour attachments: needed by every simulation here. */
  halfFloat: boolean;
  /** Float32 colour attachments (EXT_color_buffer_float proper). */
  fullFloat: boolean;
  /** Linear filtering of 32-bit float textures. */
  floatLinear: boolean;
  /** Registers a resource for disposal; returns a function that releases it early. */
  track(release: () => void): () => void;
  dispose(): void;
}

export function createGL(
  canvas: HTMLCanvasElement,
  attributes: WebGLContextAttributes = {},
  { requireHalfFloat = false } = {},
): GLContext {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
    ...attributes,
  });
  if (!gl) throw new GLUnsupportedError("WebGL2 is not available in this browser.");

  // In WebGL2, EXT_color_buffer_float makes 16- and 32-bit float formats renderable;
  // some mobile GPUs expose only the half-float variant.
  const fullFloat = !!gl.getExtension("EXT_color_buffer_float");
  const halfFloat = fullFloat || !!gl.getExtension("EXT_color_buffer_half_float");
  if (requireHalfFloat && !halfFloat) {
    throw new GLUnsupportedError("This GPU cannot render to floating-point textures.");
  }

  const floatLinear = !!gl.getExtension("OES_texture_float_linear");

  const releases = new Set<() => void>();
  return {
    gl,
    halfFloat,
    fullFloat,
    floatLinear,
    track(release) {
      releases.add(release);
      return () => {
        if (releases.delete(release)) release();
      };
    },
    dispose() {
      for (const release of releases) release();
      releases.clear();
      // Free the GPU memory now rather than whenever the page is collected.
      if (!gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

// Scenes ---------------------------------------------------------------------

interface SceneEvents<S> {
  /** A scene is running: at mount, and again whenever a lost context comes back. */
  start(scene: S): void;
  /** The context was lost and the scene destroyed. `start` follows if it comes back. */
  lost(): void;
  /** The scene can't run here: no WebGL2, no float targets, a broken shader. */
  fail(reason: string): void;
}

/** Runs a scene on `canvas` until the returned function is called.
 *
 * The browser may take a context away at any time (a driver reset, a laptop switching GPUs, too
 * many contexts), and every texture and program with it. So the scene is destroyed on loss and
 * created again on return. Parameters live outside it and survive; the simulation starts over. */
export function mountScene<S extends { destroy(): void }>(
  canvas: HTMLCanvasElement,
  create: () => S,
  on: SceneEvents<S>,
): () => void {
  let scene: S | null = null;

  const start = () => {
    try {
      scene = create();
    } catch (error) {
      on.fail(error instanceof Error ? error.message : String(error));
      return;
    }
    on.start(scene);
  };
  const onLost = (event: Event) => {
    event.preventDefault(); // without this the browser never restores the context
    if (!scene) return;
    scene.destroy();
    scene = null;
    on.lost();
  };

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", start);
  start();

  return () => {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", start);
    scene?.destroy();
    scene = null;
  };
}

// Programs -------------------------------------------------------------------

export interface Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
  use(): void;
}

/** Turns a driver log like `ERROR: 0:14: 'foo' : undeclared identifier` into the line of source. */
export function annotateShaderLog(source: string, log: string): string {
  const lines = source.split("\n");
  const notes = [...log.matchAll(/ERROR:\s*\d+:(\d+):\s*(.*)/g)].map(([, line, message]) => {
    const n = Number(line);
    const context = [n - 1, n, n + 1]
      .filter((i) => i >= 1 && i <= lines.length)
      .map((i) => `${i === n ? ">" : " "} ${String(i).padStart(4)} | ${lines[i - 1]}`)
      .join("\n");
    return `${message.trim()}\n${context}`;
  });
  return notes.length ? notes.join("\n\n") : log;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    const log = gl.getShaderInfoLog(shader) ?? "";
    gl.deleteShader(shader);
    const stage = type === gl.VERTEX_SHADER ? "vertex" : "fragment";
    throw new Error(`GLSL ${stage} shader failed to compile:\n${annotateShaderLog(source, log)}`);
  }
  return shader;
}

export function createProgram(ctx: GLContext, vertex: string, fragment: string): Program {
  const { gl } = ctx;
  const program = gl.createProgram()!;
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(`GLSL program failed to link:\n${gl.getProgramInfoLog(program)}`);
  }

  // Reflect every active uniform once; arrays are addressable by their base name.
  const uniforms: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, "");
    const location = gl.getUniformLocation(program, info.name);
    if (location) uniforms[name] = location;
  }

  ctx.track(() => gl.deleteProgram(program));
  return { program, uniforms, use: () => gl.useProgram(program) };
}

// Render targets -------------------------------------------------------------

export interface TargetFormat {
  internalFormat: number;
  format: number;
  type: number;
  filter?: number;
  wrap?: number;
}

export interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
  /** 1 / size, for shaders that sample neighbours. */
  texel: [number, number];
  /** Frees the GPU memory now instead of at context disposal. */
  release(): void;
}

export function formats(gl: WebGL2RenderingContext) {
  const half = gl.HALF_FLOAT;
  return {
    r16f: { internalFormat: gl.R16F, format: gl.RED, type: half },
    rg16f: { internalFormat: gl.RG16F, format: gl.RG, type: half },
    rgba16f: { internalFormat: gl.RGBA16F, format: gl.RGBA, type: half },
    rgba32f: { internalFormat: gl.RGBA32F, format: gl.RGBA, type: gl.FLOAT },
    rg32f: { internalFormat: gl.RG32F, format: gl.RG, type: gl.FLOAT },
    rgba8: { internalFormat: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE },
  } satisfies Record<string, TargetFormat>;
}

/** A new texture, bound, that is read no further than its edge. */
export function newTexture(
  gl: WebGL2RenderingContext,
  filter: number = gl.LINEAR,
  wrap: number = gl.CLAMP_TO_EDGE,
) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return texture;
}

export function createTarget(
  ctx: GLContext,
  width: number,
  height: number,
  format: TargetFormat,
): Target {
  const { gl } = ctx;
  const texture = newTexture(gl, format.filter, format.wrap);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    format.internalFormat,
    width,
    height,
    0,
    format.format,
    format.type,
    null,
  );

  const framebuffer = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(framebuffer);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    throw new GLUnsupportedError(
      `This GPU cannot render to this texture format (0x${status.toString(16)}).`,
    );
  }
  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const release = ctx.track(() => {
    gl.deleteTexture(texture);
    gl.deleteFramebuffer(framebuffer);
  });
  return { texture, framebuffer, width, height, texel: [1 / width, 1 / height], release };
}

/** Numbers of which every instance has its own, or with `each` 0 every corner: `sizes` says how many
 * each attribute takes, in order. */
export function createInstances(ctx: GLContext, sizes: readonly number[], each = 1) {
  const { gl } = ctx;
  const [vao, buffer] = [gl.createVertexArray()!, gl.createBuffer()!];
  const stride = 4 * sizes.reduce((sum, size) => sum + size, 0);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  let from = 0;
  for (const [at, size] of sizes.entries()) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, from);
    gl.vertexAttribDivisor(at, each);
    from += 4 * size;
  }
  gl.bindVertexArray(null);
  ctx.track(() => {
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
  });
  return { vao, buffer };
}

/** Uploads an image-like source as a sampler-only texture. Call `release()` once it is consumed. */
export function uploadTexture(ctx: GLContext, source: TexImageSource) {
  const { gl } = ctx;
  const texture = newTexture(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
  return { texture, release: () => gl.deleteTexture(texture) };
}

/** Read from `read`, write to `write`, then `swap()`. Simulation state lives here. */
export interface Swap {
  read: Target;
  write: Target;
  swap(): void;
  release(): void;
}

export function createSwap(
  ctx: GLContext,
  width: number,
  height: number,
  format: TargetFormat,
): Swap {
  const pair = {
    read: createTarget(ctx, width, height, format),
    write: createTarget(ctx, width, height, format),
    swap() {
      [pair.read, pair.write] = [pair.write, pair.read];
    },
    release() {
      pair.read.release();
      pair.write.release();
    },
  };
  return pair;
}

type Drawable = Pick<Target, "framebuffer" | "width" | "height">;

/** Layers of one size, for shaders that need more than four numbers per pixel. */
export interface Stack {
  /** Read as a `sampler2DArray`. */
  texture: WebGLTexture;
  layered: true;
  width: number;
  height: number;
  /** Written up to eight layers at a time: the first eight, the next eight… */
  parts: Drawable[];
  release(): void;
}

export const LAYERS_AT_ONCE = 8;

export function createStack(
  ctx: GLContext,
  width: number,
  height: number,
  layers: number,
  { internalFormat }: TargetFormat,
): Stack {
  const { gl } = ctx;
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, internalFormat, width, height, layers);

  const parts: Drawable[] = [];
  for (let first = 0; first < layers; first += LAYERS_AT_ONCE) {
    const count = Math.min(LAYERS_AT_ONCE, layers - first);
    const slots = Array.from({ length: count }, (_, i) => gl.COLOR_ATTACHMENT0 + i);
    const framebuffer = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    slots.forEach((slot, i) =>
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, slot, texture, 0, first + i),
    );
    gl.drawBuffers(slots);
    parts.push({ framebuffer, width, height });
  }
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const release = ctx.track(() => {
    gl.deleteTexture(texture);
    for (const { framebuffer } of parts) gl.deleteFramebuffer(framebuffer);
  });
  if (status !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) {
    release();
    throw new GLUnsupportedError(
      `This GPU cannot render to layers of this format (0x${status.toString(16)}).`,
    );
  }
  return { texture, layered: true, width, height, parts, release };
}

// Reading back ---------------------------------------------------------------

/** Resolves once the GPU has done everything asked of it so far. */
export function settled({ gl }: GLContext) {
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  return new Promise<void>((resolve) => {
    const poll = () => {
      const waiting =
        fence && !gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED;
      if (waiting) return void setTimeout(poll, 2);
      gl.deleteSync(fence);
      resolve();
    };
    poll();
  });
}

/** Copies a target into a buffer on the GPU, and hands it over when it is ready. */
export async function download(ctx: GLContext, from: Drawable) {
  const { gl } = ctx;
  const data = new Float32Array(from.width * from.height * 4);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
  gl.bufferData(gl.PIXEL_PACK_BUFFER, data.byteLength, gl.STREAM_READ);
  gl.bindFramebuffer(gl.FRAMEBUFFER, from.framebuffer);
  gl.readPixels(0, 0, from.width, from.height, gl.RGBA, gl.FLOAT, 0);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  await settled(ctx);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buffer);
  gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, data);
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  gl.deleteBuffer(buffer);
  return data;
}

// Passes ---------------------------------------------------------------------

const FULLSCREEN_VERTEX = /* glsl */ `#version 300 es
// One oversized triangle covers the viewport with no diagonal seam.
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

type UniformValue =
  | number
  | boolean
  | readonly number[]
  | { texture: WebGLTexture; layered?: boolean };

/** A rectangle of a target, in pixels: one tile of an atlas. */
export type Region = readonly [x: number, y: number, width: number, height: number];

export interface Pass {
  program: Program;
  /** Draws into `target` (or the canvas when null), or only into one region of
   * it, binding Target uniforms to texture units. */
  run(target: Drawable | null, uniforms?: Record<string, UniformValue>, region?: Region): void;
}

export function createPass(ctx: GLContext, fragment: string): Pass {
  const { gl } = ctx;
  const program = createProgram(ctx, FULLSCREEN_VERTEX, fragment);
  // A VAO with no attributes: the vertex shader synthesises positions from gl_VertexID.
  const vao = gl.createVertexArray()!;
  ctx.track(() => gl.deleteVertexArray(vao));

  return {
    program,
    run(target, uniforms = {}, region) {
      program.use();
      let unit = 0;
      for (const name in uniforms) {
        const location = program.uniforms[name];
        if (!location) continue;
        setUniform(gl, location, uniforms[name], () => unit++);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
      gl.viewport(
        region?.[0] ?? 0,
        region?.[1] ?? 0,
        region?.[2] ?? target?.width ?? gl.drawingBufferWidth,
        region?.[3] ?? target?.height ?? gl.drawingBufferHeight,
      );
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export function setUniform(
  gl: WebGL2RenderingContext,
  location: WebGLUniformLocation,
  value: UniformValue,
  nextUnit: () => number,
) {
  if (typeof value === "number") gl.uniform1f(location, value);
  else if (typeof value === "boolean") gl.uniform1i(location, value ? 1 : 0);
  else if ("texture" in value) {
    const unit = nextUnit();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(value.layered ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, value.texture);
    gl.uniform1i(location, unit);
  } else if (value.length === 2) gl.uniform2fv(location, value);
  else if (value.length === 3) gl.uniform3fv(location, value);
  else if (value.length === 4) gl.uniform4fv(location, value);
  else if (value.length === 9) gl.uniformMatrix3fv(location, false, value);
  else gl.uniform1fv(location, value);
}

/** Sets those of the values that the program knows, which has to be in use. None is a texture. */
export function give(
  gl: WebGL2RenderingContext,
  { uniforms }: Program,
  values: Record<string, number | readonly number[] | boolean>,
) {
  for (const [name, value] of Object.entries(values))
    if (uniforms[name]) setUniform(gl, uniforms[name], value, () => 0);
}
