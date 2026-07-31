import { describe, it, expect } from "vitest";
import {
  stepPlayer,
  createInitialPlayerState,
  DEFAULT_PLAYER_TUNING,
} from "./stepPlayer";
import { createBoxWorld } from "../facility/collision";
import type { InputSnapshot } from "../../contracts/input";

const world = createBoxWorld({
  bounds: { min: { x: -50, y: 0, z: -50 }, max: { x: 50, y: 5, z: 50 } },
  obstacles: [],
  groundY: 0,
});

function snapshot(
  overrides: Partial<InputSnapshot["axes"]> = {},
  run = false,
): InputSnapshot {
  return {
    axes: { moveX: 0, moveY: 0, lookX: 0, lookY: 0, ...overrides },
    isDown: {} as InputSnapshot["isDown"],
    pressed: {},
    run,
  };
}

function runFor(
  state = createInitialPlayerState({ x: 0, y: 0, z: 0 }),
  input: InputSnapshot,
  seconds: number,
  dt: number,
  suppressed = false,
  cameraYaw = 0,
) {
  let s = state;
  let elapsed = 0;
  while (elapsed < seconds - 1e-9) {
    s = stepPlayer(s, input, DEFAULT_PLAYER_TUNING, world, dt, cameraYaw, suppressed);
    elapsed += dt;
  }
  return s;
}

describe("stepPlayer — acceleration and deceleration", () => {
  it("accelerates from rest toward walk speed while forward is held", () => {
    const input = snapshot({ moveY: 1 });
    const after = runFor(undefined, input, 0.1, 1 / 60);
    expect(after.velocity.z).toBeGreaterThan(0);
    expect(after.velocity.z).toBeLessThan(DEFAULT_PLAYER_TUNING.walkSpeed);
  });

  it("reaches walk speed and holds it, not accelerating indefinitely", () => {
    const input = snapshot({ moveY: 1 });
    const after = runFor(undefined, input, 3, 1 / 60);
    expect(after.velocity.z).toBeCloseTo(DEFAULT_PLAYER_TUNING.walkSpeed, 2);
  });

  it("decelerates to zero once input is released", () => {
    const input = snapshot({ moveY: 1 });
    const moving = runFor(undefined, input, 2, 1 / 60);
    const stopped = runFor(moving, snapshot(), 2, 1 / 60);
    expect(Math.hypot(stopped.velocity.x, stopped.velocity.z)).toBeCloseTo(0, 3);
  });

  it("run reaches a higher terminal speed than walk", () => {
    const walk = runFor(undefined, snapshot({ moveY: 1 }, false), 3, 1 / 60);
    const run = runFor(undefined, snapshot({ moveY: 1 }, true), 3, 1 / 60);
    expect(run.velocity.z).toBeGreaterThan(walk.velocity.z);
  });
});

describe("stepPlayer — diagonal normalisation", () => {
  it("moving diagonally is not faster than a single axis", () => {
    const straight = runFor(undefined, snapshot({ moveY: 1 }), 3, 1 / 60);
    const diagonal = runFor(undefined, snapshot({ moveX: 1, moveY: 1 }), 3, 1 / 60);
    const straightSpeed = Math.hypot(straight.velocity.x, straight.velocity.z);
    const diagonalSpeed = Math.hypot(diagonal.velocity.x, diagonal.velocity.z);
    expect(diagonalSpeed).toBeCloseTo(straightSpeed, 2);
  });
});

describe("stepPlayer — frame-rate independence", () => {
  it("produces near-identical results at dt=1/30 and dt=1/120 over the same duration", () => {
    const input = snapshot({ moveY: 1 });
    const slow = runFor(undefined, input, 1, 1 / 30);
    const fast = runFor(undefined, input, 1, 1 / 120);
    expect(slow.position.z).toBeCloseTo(fast.position.z, 1);
    expect(slow.velocity.z).toBeCloseTo(fast.velocity.z, 1);
  });

  it("caps substeps so a large dt does not teleport the player", () => {
    const input = snapshot({ moveY: 1 });
    const state = createInitialPlayerState({ x: 0, y: 0, z: 0 });
    const after = stepPlayer(state, input, DEFAULT_PLAYER_TUNING, world, 5, 0, false);
    // 5 substeps * (1/60)s max, not a full 5-second integration.
    expect(after.position.z).toBeLessThan(DEFAULT_PLAYER_TUNING.runSpeed);
  });
});

describe("stepPlayer — suppression", () => {
  it("produces zero velocity output while suppressed even with input held", () => {
    const input = snapshot({ moveY: 1, moveX: 1 });
    const after = runFor(undefined, input, 1, 1 / 60, true);
    expect(after.velocity.x).toBeCloseTo(0, 5);
    expect(after.velocity.z).toBeCloseTo(0, 5);
  });

  it("decays velocity rather than snapping to zero when suppression begins mid-motion", () => {
    const input = snapshot({ moveY: 1 });
    const moving = runFor(undefined, input, 1, 1 / 60, false);
    const oneStep = stepPlayer(
      moving,
      input,
      DEFAULT_PLAYER_TUNING,
      world,
      1 / 60,
      0,
      true,
    );
    expect(oneStep.velocity.z).toBeGreaterThan(0);
    expect(oneStep.velocity.z).toBeLessThan(moving.velocity.z);
  });
});

describe("stepPlayer — camera-relative basis directions", () => {
  // FACILITY_FORWARD_YAW is Math.PI: forward points along -z, toward the
  // exhibit. These pin the basis so a sign slip cannot silently swap controls
  // again — the previous formula used right's negation and mirrored A/D.
  const YAW = Math.PI;

  it("forward drives -z at the facility yaw", () => {
    const after = runFor(undefined, snapshot({ moveY: 1 }), 10, 1 / 60, false, YAW);
    expect(after.velocity.z).toBeLessThan(-0.1);
    expect(Math.abs(after.velocity.x)).toBeLessThan(1e-6);
  });

  it("backward drives +z", () => {
    const after = runFor(undefined, snapshot({ moveY: -1 }), 10, 1 / 60, false, YAW);
    expect(after.velocity.z).toBeGreaterThan(0.1);
  });

  it("strafe right (D) drives +x, the player's right when facing -z", () => {
    const after = runFor(undefined, snapshot({ moveX: 1 }), 10, 1 / 60, false, YAW);
    expect(after.velocity.x).toBeGreaterThan(0.1);
    expect(Math.abs(after.velocity.z)).toBeLessThan(1e-6);
  });

  it("strafe left (A) drives -x", () => {
    const after = runFor(undefined, snapshot({ moveX: -1 }), 10, 1 / 60, false, YAW);
    expect(after.velocity.x).toBeLessThan(-0.1);
  });
});
