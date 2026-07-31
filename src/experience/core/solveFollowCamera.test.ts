import { describe, it, expect } from "vitest";
import { solveFollowCamera, smoothing } from "./solveFollowCamera";
import { createBoxWorld } from "../facility/collision";
import type { FollowCameraTuning } from "../../contracts/camera";

const openWorld = createBoxWorld({
  bounds: { min: { x: -50, y: 0, z: -50 }, max: { x: 50, y: 10, z: 50 } },
  obstacles: [],
  groundY: 0,
});

const tuning: FollowCameraTuning = { distance: 5, height: 2, lambda: 8, fov: 50 };

describe("solveFollowCamera — convergence", () => {
  it("converges toward the desired position over repeated frames", () => {
    let state = { position: { x: 0, y: 0, z: 0 }, focus: { x: 0, y: 0, z: 0 } };
    const focus = { x: 0, y: 0, z: 10 };
    let lastDistance = Infinity;
    for (let i = 0; i < 120; i++) {
      state = solveFollowCamera(state, focus, 0, tuning, openWorld, 1 / 60, false);
      const dx = state.position.x - focus.x;
      const dz = state.position.z - (focus.z - tuning.distance);
      const dist = Math.hypot(dx, dz);
      expect(dist).toBeLessThanOrEqual(lastDistance + 1e-6);
      lastDistance = dist;
    }
    expect(lastDistance).toBeLessThan(0.05);
  });

  it("does not overshoot the desired position", () => {
    let state = { position: { x: 0, y: 0, z: -100 }, focus: { x: 0, y: 0, z: 0 } };
    const focus = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 200; i++) {
      const prevZ = state.position.z;
      state = solveFollowCamera(state, focus, 0, tuning, openWorld, 1 / 60, false);
      // Monotonic approach toward -tuning.distance: never crosses past it.
      expect(state.position.z).toBeLessThanOrEqual(-tuning.distance + 0.001);
      expect(state.position.z).toBeGreaterThanOrEqual(prevZ - 1e-9);
    }
  });
});

describe("solveFollowCamera — no roll", () => {
  it("never introduces a Y offset beyond the fixed height", () => {
    let state = { position: { x: 0, y: 0, z: 0 }, focus: { x: 0, y: 0, z: 0 } };
    const focus = { x: 3, y: 0, z: 7 };
    for (let i = 0; i < 60; i++) {
      state = solveFollowCamera(state, focus, 1.2, tuning, openWorld, 1 / 60, false);
    }
    expect(state.position.y).toBeCloseTo(focus.y + tuning.height, 1);
  });
});

describe("solveFollowCamera — obstruction pull-in", () => {
  it("pulls the camera in front of an obstacle between focus and desired position", () => {
    const wall = createBoxWorld({
      bounds: { min: { x: -50, y: 0, z: -50 }, max: { x: 50, y: 10, z: 50 } },
      obstacles: [{ min: { x: -5, y: 0, z: -3 }, max: { x: 5, y: 5, z: -2 } }],
      groundY: 0,
    });
    let state = { position: { x: 0, y: 0, z: 0 }, focus: { x: 0, y: 0, z: 0 } };
    const focus = { x: 0, y: 0, z: 0 };
    for (let i = 0; i < 30; i++) {
      state = solveFollowCamera(state, focus, 0, tuning, wall, 1 / 60, false);
    }
    // Desired distance is 5; the wall at z=-3..-2 must pull the camera closer.
    const distance = Math.abs(state.position.z - focus.z);
    expect(distance).toBeLessThan(tuning.distance);
  });
});

describe("solveFollowCamera — reduced motion", () => {
  it("snaps to the target in a single step with no smoothing", () => {
    const state = { position: { x: 100, y: 100, z: 100 }, focus: { x: 0, y: 0, z: 0 } };
    const focus = { x: 0, y: 0, z: 0 };
    const next = solveFollowCamera(state, focus, 0, tuning, openWorld, 1 / 60, true);
    expect(next.position.z).toBeCloseTo(-tuning.distance, 3);
    expect(next.focus).toEqual(focus);
  });
});

describe("smoothing", () => {
  it("approaches 1 as dt grows and 0 as dt shrinks", () => {
    expect(smoothing(8, 0)).toBeCloseTo(0);
    expect(smoothing(8, 10)).toBeCloseTo(1, 3);
  });
});
