/**
 * Quality contract — TYPES ONLY. Verbatim modes from
 * docs/interaction-contracts.md §17. `auto` resolves once at entry in slice 1
 * (no runtime step-down yet, per the architecture brief).
 */

export type QualityMode = "low" | "medium" | "high" | "auto";

export interface QualitySettings {
  mode: Exclude<QualityMode, "auto">;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  layerTextureSize: 512 | 1024;
  ambientDetail: boolean;
}

export interface DeviceProfile {
  webgl2: boolean;
  maxTextureSize: number;
  isPhone: boolean;
  memoryGB: number | null;
  hardwareConcurrency: number | null;
}
