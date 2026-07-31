/**
 * Device profiling and quality resolution — pure functions only.
 *
 * IMPORTANT: this module must never call `canvas.getContext` or otherwise
 * probe WebGL. `maxTextureSize` is read exactly once, inside
 * `ExperienceRoot`'s `onCreated` callback (the only place allowed to touch
 * `gl.capabilities`), and passed in here. Probing WebGL from `src/platform/**`
 * would make jsdom log "Not implemented: HTMLCanvasElement.prototype.getContext"
 * to stderr, which `npm run test` must never emit.
 */

import type { DeviceProfile, QualityMode, QualitySettings } from "../contracts/quality";

export interface NavigatorLike {
  hardwareConcurrency?: number;
  /** Non-standard, Chromium-only; guarded with `in` checks by the caller. */
  deviceMemory?: number;
  userAgent?: string;
  maxTouchPoints?: number;
}

/**
 * Builds a device profile from information already available without a
 * WebGL probe: navigator hints and a `maxTextureSize` value the caller
 * obtained from `gl.capabilities` after the canvas already exists.
 */
export function buildDeviceProfile(
  nav: NavigatorLike | undefined,
  maxTextureSize: number,
): DeviceProfile {
  const hardwareConcurrency = nav?.hardwareConcurrency ?? null;
  const memoryGB = typeof nav?.deviceMemory === "number" ? nav.deviceMemory : null;
  const ua = nav?.userAgent ?? "";
  const isPhone = (nav?.maxTouchPoints ?? 0) > 0 && /Mobi|Android|iPhone/i.test(ua);

  return {
    webgl2: true,
    maxTextureSize,
    isPhone,
    memoryGB,
    hardwareConcurrency,
  };
}

const HIGH: QualitySettings = {
  mode: "high",
  dpr: [1, 2],
  shadows: true,
  shadowMapSize: 1024,
  layerTextureSize: 1024,
  ambientDetail: true,
};

const MEDIUM: QualitySettings = {
  mode: "medium",
  dpr: [1, 1.5],
  shadows: true,
  shadowMapSize: 512,
  layerTextureSize: 1024,
  ambientDetail: false,
};

const LOW: QualitySettings = {
  mode: "low",
  dpr: [1, 1],
  shadows: false,
  shadowMapSize: 256,
  layerTextureSize: 512,
  ambientDetail: false,
};

/**
 * Resolves a `QualityMode` to concrete settings. Pure — `auto` resolves once,
 * deterministically, from the device profile. No runtime step-down in slice 1
 * (docs/interaction-contracts.md §17/§18 permit this staged approach).
 */
export function resolveQuality(
  mode: QualityMode,
  device: DeviceProfile,
): QualitySettings {
  if (mode !== "auto") {
    return mode === "high" ? HIGH : mode === "medium" ? MEDIUM : LOW;
  }

  if (device.isPhone) return LOW;
  if (device.memoryGB !== null && device.memoryGB <= 4) return LOW;
  if (device.hardwareConcurrency !== null && device.hardwareConcurrency <= 4) {
    return MEDIUM;
  }
  if (device.maxTextureSize < 4096) return MEDIUM;
  return HIGH;
}
