import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CameraArbiter } from "./cameraArbiter";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("CameraArbiter — priority", () => {
  it("defaults to player with no active claim", () => {
    const arbiter = new CameraArbiter();
    expect(arbiter.currentOwner()).toBe("player");
  });

  it("modal outranks exhibit, facility and player", () => {
    const arbiter = new CameraArbiter();
    arbiter.claim({ owner: "facility", reason: "spawn" });
    arbiter.claim({ owner: "exhibit", reason: "intro" });
    arbiter.claim({ owner: "modal", reason: "panel" });
    expect(arbiter.currentOwner()).toBe("modal");
  });

  it("a lower-priority claim does not preempt a higher one already held", () => {
    const arbiter = new CameraArbiter();
    arbiter.claim({ owner: "exhibit", reason: "intro" });
    arbiter.claim({ owner: "facility", reason: "spawn" });
    expect(arbiter.currentOwner()).toBe("exhibit");
  });
});

describe("CameraArbiter — release to next", () => {
  it("returns ownership to the next-highest active claim on release", () => {
    const arbiter = new CameraArbiter();
    const releaseFacility = arbiter.claim({ owner: "facility", reason: "spawn" });
    const releaseExhibit = arbiter.claim({ owner: "exhibit", reason: "intro" });
    expect(arbiter.currentOwner()).toBe("exhibit");
    releaseExhibit();
    expect(arbiter.currentOwner()).toBe("facility");
    releaseFacility();
    expect(arbiter.currentOwner()).toBe("player");
  });

  it("calling the same disposer twice is safe", () => {
    const arbiter = new CameraArbiter();
    const release = arbiter.claim({ owner: "exhibit", reason: "intro" });
    release();
    expect(() => release()).not.toThrow();
    expect(arbiter.currentOwner()).toBe("player");
  });
});

describe("CameraArbiter — clamping", () => {
  it("clamps a framing-scale request to 700ms and auto-releases", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const arbiter = new CameraArbiter();
    arbiter.claim({ owner: "facility", reason: "framing", maxDurationMs: 650 });
    expect(arbiter.currentOwner()).toBe("facility");
    vi.advanceTimersByTime(701);
    expect(arbiter.currentOwner()).toBe("player");
    warn.mockRestore();
  });

  it("clamps a cinematic-scale request to 1600ms and dev-warns when clamped", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const arbiter = new CameraArbiter();
    arbiter.claim({ owner: "exhibit", reason: "intro", maxDurationMs: 5000 });
    expect(warn).toHaveBeenCalled();
    vi.advanceTimersByTime(1601);
    expect(arbiter.currentOwner()).toBe("player");
    warn.mockRestore();
  });

  it("does not warn when the request is already within budget", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const arbiter = new CameraArbiter();
    arbiter.claim({ owner: "facility", reason: "framing", maxDurationMs: 400 });
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("notifies an owner-change listener", () => {
    const onChange = vi.fn();
    const arbiter = new CameraArbiter(onChange);
    arbiter.claim({ owner: "exhibit", reason: "intro" });
    expect(onChange).toHaveBeenLastCalledWith("exhibit");
  });
});
