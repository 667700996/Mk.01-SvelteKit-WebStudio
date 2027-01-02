[← README](../../README.md#-deep-dives)

# GL toolkit

_Ten labs share one WebGL2 toolkit instead of a 3D library._

**Source.** [`gl/index.ts`](../../src/lib/engine/gl/index.ts) · [`shade.ts`](../../src/lib/engine/gl/shade.ts) · [`workshop.ts`](../../src/lib/engine/gl/workshop.ts)<br>
**Tests.** [`gl.test.ts`](../../src/lib/engine/gl/gl.test.ts) · [`labs.test.ts`](../../tests/labs.test.ts)

The class diagram shows the toolkit: programs, render targets, ping-pong pairs and full-screen passes:

```mermaid
%%{init: {"themeVariables": {"primaryColor": "#2450e6", "primaryTextColor": "#ffffff", "primaryBorderColor": "#7b96ff", "mainBkg": "#2450e6", "nodeBorder": "#7b96ff", "classText": "#ffffff", "lineColor": "#8b8c93"}, "class": {"hideEmptyMembersBox": true}}}%%
classDiagram
  accTitle: Classes of the GL toolkit
  accDescr: GLContext holds the WebGL2 context and float capability flags and tracks every resource for dispose. Program keeps uniform locations by name; Target pairs a texture with a framebuffer and its texel size; Stack does the same for several layers at once; Swap holds a read and a write Target for ping-pong passes. A Pass draws a Program into a Target, and a missing capability raises GLUnsupportedError.
  direction LR
  class GLContext {
    +gl: WebGL2RenderingContext
    +halfFloat: boolean
    +fullFloat: boolean
    +floatLinear: boolean
    +track(release) untrack
    +dispose()
  }
  class Program {
    +program: WebGLProgram
    +uniforms: name → location
    +use()
  }
  class Target {
    +texture
    +framebuffer
    +width, height
    +texel: [1/w, 1/h]
    +release()
  }
  class Stack {
    +texture: layers
    +parts: framebuffers
    +width, height, layers
    +release()
  }
  class Swap {
    +read: Target
    +write: Target
    +swap()
    +release()
  }
  class Pass {
    +program: Program
    +run(target or null, uniforms)
  }
  class GLUnsupportedError {
    <<Error>>
  }
  GLContext ..> GLUnsupportedError : raises
  GLContext --> Program : tracks
  GLContext --> Target : tracks
  GLContext --> Stack : tracks
  Program <-- Pass : uses
  Target <.. Pass : draws into
  Target --* Swap : holds two
```

## Why

Every lab but Quantum Docs draws on the GPU. They need only programs, render targets, ping-pong pairs, full-screen passes and a way back from a lost context. All of it fits in 460 lines, so nothing is hidden behind a library.

## Principle

`createGL` probes the context before any scene runs. It needs WebGL2, and with `requireHalfFloat`, which the fluid, reaction and drum scenes set, at least one of `EXT_color_buffer_float` or `EXT_color_buffer_half_float`. It also records whether float textures filter linearly. A missing capability raises `GLUnsupportedError`, which the lab turns into a sentence.

## Structure

Six details of the toolkit:

- **No vertex buffers for a pass.** One oversized triangle takes its corners from `gl_VertexID` (`FULLSCREEN_VERTEX`), so there is no diagonal seam and no buffer to bind.
- **Shader errors explain themselves.** `annotateShaderLog` quotes the failing GLSL line with its neighbours and line numbers, marked with `>`.
- **Up to eight layers at once.** A cell of [Flicker Field](flicker-field.md) holds more than four numbers, so `createStack` makes a target of several layers, and one pass writes them all.
- **Framebuffers are checked.** An incomplete target raises a typed error, so a broken target fails with a message instead of drawing black.
- **Lost contexts come back.** `mountScene` destroys the scene on `webglcontextlost` and creates a new one on `webglcontextrestored`. Parameters live outside the scene, so they survive.
- **One workshop for solid things.** [`workshop.ts`](../../src/lib/engine/gl/workshop.ts) cuts parts from outlines and draws them on a table, in the shade that [`shade.ts`](../../src/lib/engine/gl/shade.ts) works out as the lamp sees it.

## Cost

`createProgram` reflects every uniform location once, at link time, so a pass sets uniforms from a map and never queries the driver per frame. A pass binds one attribute-less vertex array and draws three vertices.

## Tests

[`gl.test.ts`](../../src/lib/engine/gl/gl.test.ts) checks that the log quotes the failing line, and that logs it cannot parse pass through unchanged. It also checks that `mountScene` rebuilds a scene after a loss, stops listening once unmounted and reports why a scene cannot start. Context creation needs a real WebGL2 context (in CI, SwiftShader's), so the live-frames test in [`labs.test.ts`](../../tests/labs.test.ts) covers it, in eight labs. A second test takes the context away from eight labs and gives it back, and [`drum.test.ts`](../../tests/drum.test.ts) does the same to a drum.

## Limits

The simulation's state lives on the GPU, so after a lost context the fluid and the pattern start over. If the browser never gives the context back, the lab stays paused until the visitor reloads it.

[← README](../../README.md#-deep-dives)
