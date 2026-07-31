/**
 * Camera contract — TYPES ONLY. No runtime code, no `three` import (pure maths
 * modules use plain `Vec3`/`Quat` tuples so they stay testable without a WebGL
 * context — see docs/interaction-contracts.md §9).
 */

export type CameraOwner = "player" | "facility" | "exhibit" | "modal";

/** Minimal 3-vector so camera maths has no dependency on `three`. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const CAMERA_PRIORITY: Record<CameraOwner, number> = {
  modal: 30,
  exhibit: 20,
  facility: 10,
  player: 0,
};

/** Upper bounds enforced by the arbiter itself (docs/interaction-contracts.md §9). */
export const CAMERA_TAKEOVER_MS = {
  framing: 700,
  intro: 1600,
} as const;

export interface CameraClaimRequest {
  owner: CameraOwner;
  /** Optional hard cap in ms; the arbiter clamps to CAMERA_TAKEOVER_MS itself. */
  maxDurationMs?: number;
  reason: string;
}

/** Disposer returned by `claim()`. Calling it releases ownership. */
export type CameraClaimDisposer = () => void;

export interface CameraArbiterLike {
  claim(request: CameraClaimRequest): CameraClaimDisposer;
  currentOwner(): CameraOwner;
}

/** A camera-relative rig target, produced every frame by the owning system. */
export interface CameraTarget {
  /** World-space point the camera looks toward. */
  focus: Vec3;
  /** Desired camera position before collision resolution. */
  desiredPosition: Vec3;
  /** Vertical field of view in degrees. Pulsing this value is prohibited. */
  fov: number;
}

export interface FollowCameraTuning {
  /** Distance behind the focus point along its backward vector. */
  distance: number;
  /** Height offset above the focus point. */
  height: number;
  /** Smoothing rate for `1 - exp(-lambda * dt)`. Higher = snappier. */
  lambda: number;
  fov: number;
}

export interface FollowCameraState {
  position: Vec3;
  focus: Vec3;
}
