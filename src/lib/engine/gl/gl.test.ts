import { describe, expect, it } from "vitest";
import { annotateShaderLog } from "./index";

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
