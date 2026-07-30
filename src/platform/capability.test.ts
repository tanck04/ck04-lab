import { describe, it, expect, vi, afterEach } from "vitest";
import { detectWebGL2 } from "./capability";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("detectWebGL2", () => {
  it("reports unsupported when the context is unavailable", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(detectWebGL2()).toBe("unsupported");
  });

  it("reports unsupported when getContext throws", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(detectWebGL2()).toBe("unsupported");
  });

  it("reports supported when a webgl2 context is returned", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      {} as unknown as RenderingContext,
    );
    expect(detectWebGL2()).toBe("supported");
  });
});
