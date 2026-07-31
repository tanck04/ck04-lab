/**
 * Pure player-movement integrator. No `three`, no React. Consumes a single
 * `InputSnapshot` and steps a fixed-size accumulator internally so the same
 * input produces the same motion regardless of the caller's frame rate
 * (docs/interaction-contracts.md §10).
 */

import type { InputSnapshot } from "../../contracts/input";
import type { CollisionWorld, Vec3 } from "../facility/collision";

export interface PlayerTuning {
  /** Units/s^2 while an input axis is held. */
  acceleration: number;
  /** Units/s^2 applied when no input axis is held, or while suppressed. */
  deceleration: number;
  walkSpeed: number;
  runSpeed: number;
  radius: number;
  height: number;
}

export const DEFAULT_PLAYER_TUNING: PlayerTuning = {
  acceleration: 24,
  deceleration: 30,
  walkSpeed: 3.2,
  runSpeed: 5.4,
  radius: 0.4,
  height: 1.8,
};

export interface PlayerState {
  position: Vec3;
  /** Camera-relative planar velocity, world-space X/Z. */
  velocity: { x: number; z: number };
  grounded: boolean;
  /** Facing angle in radians, 0 = +Z. */
  facing: number;
}

export function createInitialPlayerState(position: Vec3): PlayerState {
  return { position, velocity: { x: 0, z: 0 }, grounded: true, facing: 0 };
}

const FIXED_DT = 1 / 60;
const MAX_SUBSTEPS = 5;

/**
 * Advances the player by `dt` seconds using a fixed-step accumulator (max 5
 * substeps per call, so a long stall never produces a catch-up teleport).
 * `cameraYaw` rotates the camera-relative input axes into world space —
 * passed in rather than read from a live camera object, keeping this
 * function pure.
 */
export function stepPlayer(
  state: PlayerState,
  input: InputSnapshot,
  tuning: PlayerTuning,
  world: CollisionWorld,
  dt: number,
  cameraYaw: number,
  suppressed: boolean,
): PlayerState {
  let next = state;
  let remaining = Math.max(0, dt);
  let steps = 0;

  while (remaining > 1e-6 && steps < MAX_SUBSTEPS) {
    const stepDt = Math.min(FIXED_DT, remaining);
    next = substep(next, input, tuning, world, stepDt, cameraYaw, suppressed);
    remaining -= stepDt;
    steps++;
  }

  return next;
}

function substep(
  state: PlayerState,
  input: InputSnapshot,
  tuning: PlayerTuning,
  world: CollisionWorld,
  dt: number,
  cameraYaw: number,
  suppressed: boolean,
): PlayerState {
  const hasInput = !suppressed && (input.axes.moveX !== 0 || input.axes.moveY !== 0);

  // Normalize the raw axis pair so diagonals are not faster than a single
  // direction (docs/exhibits/wsss.md & world-map §3 movement expectations).
  let inputX = suppressed ? 0 : input.axes.moveX;
  let inputY = suppressed ? 0 : input.axes.moveY;
  const mag = Math.hypot(inputX, inputY);
  if (mag > 1) {
    inputX /= mag;
    inputY /= mag;
  }

  // Rotate camera-relative axes into world space.
  //
  //   forward = ( sin yaw, cos yaw )
  //   right   = forward x up, with up = (0,1,0)  =  ( -cos yaw, sin yaw )
  //
  // The right vector must be derived from the cross product, not assumed. An
  // earlier version used ( cos yaw, -sin yaw ), which is right's negation, so
  // A and D were swapped: at yaw = PI, D produced -x where the player's right
  // is +x.
  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  const worldX = inputY * sin - inputX * cos;
  const worldZ = inputY * cos + inputX * sin;

  const targetSpeed = input.run ? tuning.runSpeed : tuning.walkSpeed;
  const targetVX = worldX * targetSpeed;
  const targetVZ = worldZ * targetSpeed;

  const rate = hasInput ? tuning.acceleration : tuning.deceleration;
  const velocity = {
    x: approach(state.velocity.x, targetVX, rate * dt),
    z: approach(state.velocity.z, targetVZ, rate * dt),
  };

  const delta: Vec3 = { x: velocity.x * dt, y: -9.8 * dt, z: velocity.z * dt };
  const { position, grounded } = world.moveCapsule(
    state.position,
    delta,
    tuning.radius,
    tuning.height,
  );

  const speed = Math.hypot(velocity.x, velocity.z);
  const facing = speed > 0.05 ? Math.atan2(velocity.x, velocity.z) : state.facing;

  return { position, velocity, grounded, facing };
}

function approach(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}
