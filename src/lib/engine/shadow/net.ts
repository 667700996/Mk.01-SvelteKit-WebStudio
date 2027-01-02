/** Nets of triangles on the GPU: the solid, and the table that it stands on. */
import { give, type GLContext, type Program } from "../gl";
import { TABLE } from "./setting";
import type { Skin } from "./skin";

export interface Net {
  vao: WebGLVertexArrayObject;
  count: number;
  release(): void;
}

/** Hands a surface over to the GPU: where its points are, which way they look, and how open they lie. */
export function createNet(ctx: GLContext, { points, normals, open, corners }: Skin): Net {
  const { gl } = ctx;
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  const buffers = [points, normals, open].map((data, i) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 2 ? 1 : 3, gl.FLOAT, false, 0, 0);
    return buffer;
  });
  const order = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const release = ctx.track(() => {
    gl.deleteVertexArray(vao);
    for (const buffer of [...buffers, order]) gl.deleteBuffer(buffer);
  });
  return { vao, count: corners.length, release };
}

export function drawNets(
  { gl }: GLContext,
  program: Program,
  uniforms: Record<string, number | readonly number[]>,
  nets: Net[],
) {
  program.use();
  give(gl, program, uniforms);
  for (const { vao, count } of nets) {
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
  }
  gl.bindVertexArray(null);
}

/** Corners of the table, and how much of its edge is taken off. */
const STEPS = 96;
const BEVEL = 0.8;

export function table(): Skin {
  const points: number[] = [];
  const normals: number[] = [];
  const corners: number[] = [];
  const { radius, thick } = TABLE;
  // Round and round: up the side, over a bevelled rim, and across the top.
  const rings = [
    [radius, -thick, 1, 0],
    [radius, -BEVEL, 1, 0],
    [radius, -BEVEL, 0.7, 0.7],
    [radius - BEVEL, 0, 0.7, 0.7],
    [radius - BEVEL, 0, 0, 1],
    [0, 0, 0, 1],
  ];
  rings.forEach(([r, z, out, up], ring) => {
    for (let i = 0; i < STEPS; i++) {
      const a = (2 * Math.PI * i) / STEPS;
      points.push(r * Math.cos(a), r * Math.sin(a), z);
      normals.push(out * Math.cos(a), out * Math.sin(a), up);
      if (!ring) continue;
      const [p, q] = [ring * STEPS + i, ring * STEPS + ((i + 1) % STEPS)];
      corners.push(p - STEPS, q - STEPS, q, p - STEPS, q, p);
    }
  });
  return {
    points: Float32Array.from(points),
    normals: Float32Array.from(normals),
    open: new Float32Array(points.length / 3).fill(1),
    corners: Uint32Array.from(corners),
  };
}
