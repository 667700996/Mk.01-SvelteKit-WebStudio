import { describe, expect, it, vi } from "vitest";
import { annotateShaderLog, mountScene } from "./index";

describe("shader diagnostics", () => {
  it("quotes the failing GLSL line with its neighbours", () => {
    const source = [
      "#version 300 es",
      "precision highp float;",
      "out vec4 c;",
      "void main() { c = foo; }",
    ].join("\n");
    const log =
      "ERROR: 0:4: 'foo' : undeclared identifier\nERROR: 0:4: '' : compilation terminated";
    const annotated = annotateShaderLog(source, log);
    expect(annotated).toContain("'foo' : undeclared identifier");
    expect(annotated).toContain(">    4 | void main() { c = foo; }");
    expect(annotated).toContain("     3 | out vec4 c;");
  });

  it("passes through logs it cannot parse", () => {
    expect(annotateShaderLog("", "link failed")).toBe("link failed");
  });
});

describe("mountScene", () => {
  const mount = (create = () => ({ destroy: vi.fn() })) => {
    const canvas = new EventTarget() as HTMLCanvasElement;
    const on = { start: vi.fn(), lost: vi.fn(), fail: vi.fn() };
    const factory = vi.fn(create);
    const unmount = mountScene(canvas, factory, on);
    const fire = (type: string) => {
      const event = new Event(type, { cancelable: true });
      canvas.dispatchEvent(event);
      return event;
    };
    return { on, factory, unmount, fire };
  };

  it("destroys the scene when the context is lost and builds a new one when it returns", () => {
    const { on, factory, fire } = mount();
    const first = factory.mock.results[0].value;
    expect(on.start).toHaveBeenLastCalledWith(first);

    // Browsers restore a context only if the page prevented the default.
    expect(fire("webglcontextlost").defaultPrevented).toBe(true);
    expect(first.destroy).toHaveBeenCalledOnce();
    expect(on.lost).toHaveBeenCalledOnce();

    fire("webglcontextrestored");
    expect(factory).toHaveBeenCalledTimes(2);
    expect(on.start).toHaveBeenLastCalledWith(factory.mock.results[1].value);
  });

  it("stops listening once unmounted", () => {
    const { on, factory, unmount, fire } = mount();
    unmount();
    expect(factory.mock.results[0].value.destroy).toHaveBeenCalledOnce();

    expect(fire("webglcontextlost").defaultPrevented).toBe(false);
    fire("webglcontextrestored");
    expect(factory).toHaveBeenCalledOnce();
    expect(on.lost).not.toHaveBeenCalled();
  });

  it("reports why a scene cannot start", () => {
    const { on } = mount(() => {
      throw new Error("no float targets");
    });
    expect(on.fail).toHaveBeenCalledWith("no float targets");
    expect(on.start).not.toHaveBeenCalled();
  });
});
