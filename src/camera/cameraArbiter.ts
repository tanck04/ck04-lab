/**
 * Camera arbiter — the single owner-selection authority for the camera.
 * `CameraRig` is the only module that reads `currentOwner()` and writes a
 * transform; this module only decides WHO may currently move the camera
 * (docs/interaction-contracts.md §9).
 */

import {
  CAMERA_PRIORITY,
  CAMERA_TAKEOVER_MS,
  type CameraArbiterLike,
  type CameraClaimDisposer,
  type CameraClaimRequest,
  type CameraOwner,
} from "../contracts/camera";

interface Claim {
  token: symbol;
  request: CameraClaimRequest;
  timer: ReturnType<typeof setTimeout> | null;
}

function clampDuration(request: CameraClaimRequest): number | undefined {
  if (request.maxDurationMs === undefined) return undefined;
  // "flagship introduction" scale (cinematic) clamps to the intro cap;
  // anything shorter clamps to the interaction-framing cap. Both caps are
  // enforced here regardless of what the caller asked for.
  const cap =
    request.maxDurationMs > CAMERA_TAKEOVER_MS.framing
      ? CAMERA_TAKEOVER_MS.intro
      : CAMERA_TAKEOVER_MS.framing;

  if (request.maxDurationMs > cap) {
    if (import.meta.env?.DEV) {
      console.warn(
        `[cameraArbiter] "${request.owner}" requested ${request.maxDurationMs}ms, clamped to ${cap}ms`,
      );
    }
    return cap;
  }
  return request.maxDurationMs;
}

export class CameraArbiter implements CameraArbiterLike {
  private stack: Claim[] = [];
  private onChange?: (owner: CameraOwner) => void;

  constructor(onChange?: (owner: CameraOwner) => void) {
    this.onChange = onChange;
  }

  claim(request: CameraClaimRequest): CameraClaimDisposer {
    const token = Symbol(request.owner);
    const duration = clampDuration(request);
    const claim: Claim = { token, request, timer: null };

    this.stack.push(claim);
    this.sortAndNotify();

    if (duration !== undefined) {
      claim.timer = setTimeout(() => release(), duration);
    }

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      if (claim.timer) clearTimeout(claim.timer);
      this.stack = this.stack.filter((c) => c.token !== token);
      this.sortAndNotify();
    };
    return release;
  }

  currentOwner(): CameraOwner {
    if (this.stack.length === 0) return "player";
    return this.topClaim().request.owner;
  }

  private topClaim(): Claim {
    return this.stack.reduce((top, c) =>
      CAMERA_PRIORITY[c.request.owner] > CAMERA_PRIORITY[top.request.owner] ? c : top,
    );
  }

  private sortAndNotify(): void {
    this.onChange?.(this.currentOwner());
  }
}
