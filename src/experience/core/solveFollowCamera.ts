/**
 * Pure follow-camera solver. No `three` import — plain `Vec3` maths so it is
 * testable without a WebGL context. `CameraRig` is the only module allowed to
 * write the outcome into a real `PerspectiveCamera`
 * (docs/interaction-contracts.md §9, visual-language.md §9).
 */

import type {
  FollowCameraState,
  FollowCameraTuning,
  Vec3,
} from "../../contracts/camera";
import type { CollisionWorld } from "../facility/collision";

function lerpV(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

/** Frame-rate-independent smoothing factor for `1 - exp(-lambda*dt)`. */
export function smoothing(lambda: number, dt: number): number {
  return 1 - Math.exp(-lambda * dt);
}

/**
 * Solves the next camera position/focus for one frame.
 *
 * - `facing` is the player's yaw in radians (0 = +Z), used to place the rig
 *   behind the player.
 * - No roll is ever introduced: the desired position only varies in X/Z
 *   around the focus point, and Y is a fixed height offset.
 * - `world.sweepSphere` pulls the camera in front of any obstruction between
 *   the focus point and the desired position (a boom pull-in), so the camera
 *   never clips through geometry.
 * - When `reducedMotion` is true, smoothing is skipped entirely: the camera
 *   snaps to the target in one step, per docs/interaction-contracts.md §18.
 */
export function solveFollowCamera(
  current: FollowCameraState,
  focus: Vec3,
  facing: number,
  tuning: FollowCameraTuning,
  world: CollisionWorld,
  dt: number,
  reducedMotion: boolean,
): FollowCameraState {
  const behindX = -Math.sin(facing) * tuning.distance;
  const behindZ = -Math.cos(facing) * tuning.distance;
  const desired: Vec3 = {
    x: focus.x + behindX,
    y: focus.y + tuning.height,
    z: focus.z + behindZ,
  };

  // Boom pull-in: never let the camera end up past an obstruction.
  const eye: Vec3 = { x: focus.x, y: focus.y + tuning.height * 0.5, z: focus.z };
  const t = world.sweepSphere(eye, desired, 0.25);
  const collided = lerpV(eye, desired, t);

  if (reducedMotion) {
    return { position: collided, focus };
  }

  const alpha = smoothing(tuning.lambda, dt);
  return {
    position: lerpV(current.position, collided, alpha),
    focus: lerpV(current.focus, focus, alpha),
  };
}
