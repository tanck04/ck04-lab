import { describe, it, expect } from "vitest";
import { buildDeviceProfile, resolveQuality } from "./deviceProfile";
import type { DeviceProfile } from "../contracts/quality";

describe("buildDeviceProfile", () => {
  it("never touches getContext and derives phone from touch + UA", () => {
    const profile = buildDeviceProfile(
      {
        hardwareConcurrency: 4,
        deviceMemory: 4,
        userAgent: "Mozilla/5.0 (Linux; Android 14) Mobile",
        maxTouchPoints: 5,
      },
      4096,
    );
    expect(profile.isPhone).toBe(true);
    expect(profile.maxTextureSize).toBe(4096);
    expect(profile.memoryGB).toBe(4);
  });

  it("falls back safely when navigator hints are absent", () => {
    const profile = buildDeviceProfile(undefined, 2048);
    expect(profile.isPhone).toBe(false);
    expect(profile.memoryGB).toBeNull();
    expect(profile.hardwareConcurrency).toBeNull();
  });
});

describe("resolveQuality", () => {
  const desktop: DeviceProfile = {
    webgl2: true,
    maxTextureSize: 8192,
    isPhone: false,
    memoryGB: 16,
    hardwareConcurrency: 12,
  };

  it("respects an explicit mode regardless of device", () => {
    expect(resolveQuality("low", desktop).mode).toBe("low");
    expect(resolveQuality("medium", desktop).mode).toBe("medium");
    expect(resolveQuality("high", desktop).mode).toBe("high");
  });

  it("resolves auto to high on a strong desktop", () => {
    expect(resolveQuality("auto", desktop).mode).toBe("high");
  });

  it("resolves auto to low on a phone regardless of other hints", () => {
    const phone: DeviceProfile = { ...desktop, isPhone: true };
    expect(resolveQuality("auto", phone).mode).toBe("low");
  });

  it("resolves auto to low on constrained memory", () => {
    const constrained: DeviceProfile = { ...desktop, memoryGB: 2 };
    expect(resolveQuality("auto", constrained).mode).toBe("low");
  });

  it("resolves auto to medium on modest concurrency", () => {
    const modest: DeviceProfile = { ...desktop, hardwareConcurrency: 4 };
    expect(resolveQuality("auto", modest).mode).toBe("medium");
  });

  it("is deterministic for the same input", () => {
    expect(resolveQuality("auto", desktop)).toEqual(resolveQuality("auto", desktop));
  });
});
