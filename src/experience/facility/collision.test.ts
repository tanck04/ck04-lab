import { describe, it, expect } from "vitest";
import { createBoxWorld, type AABB } from "./collision";

const ROOM_BOUNDS: AABB = {
  min: { x: -10, y: 0, z: -10 },
  max: { x: 10, y: 5, z: 10 },
};

describe("createBoxWorld — moveCapsule", () => {
  it("moves freely in open space", () => {
    const world = createBoxWorld({ bounds: ROOM_BOUNDS, obstacles: [], groundY: 0 });
    const { position, grounded } = world.moveCapsule(
      { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      0.4,
      1.8,
    );
    expect(position.x).toBeCloseTo(1);
    expect(grounded).toBe(true);
  });

  it("cannot escape the room bounds", () => {
    const world = createBoxWorld({ bounds: ROOM_BOUNDS, obstacles: [], groundY: 0 });
    const { position } = world.moveCapsule(
      { x: 9.9, y: 0, z: 0 },
      { x: 5, y: 0, z: 0 },
      0.4,
      1.8,
    );
    expect(position.x).toBeLessThanOrEqual(10);
    expect(position.x).toBeCloseTo(9.6, 5); // bounds.max.x - radius
  });

  it("slides along a wall instead of stopping on both axes", () => {
    const obstacle: AABB = { min: { x: 2, y: 0, z: -5 }, max: { x: 3, y: 3, z: 5 } };
    const world = createBoxWorld({
      bounds: ROOM_BOUNDS,
      obstacles: [obstacle],
      groundY: 0,
    });
    const { position } = world.moveCapsule(
      { x: 1, y: 0, z: 0 },
      { x: 2, y: 0, z: 3 },
      0.4,
      1.8,
    );
    // Blocked on X by the wall, but Z movement still happens.
    expect(position.x).toBeLessThan(2);
    expect(position.z).toBeCloseTo(3);
  });

  it("reports grounded at groundY and not otherwise", () => {
    const world = createBoxWorld({ bounds: ROOM_BOUNDS, obstacles: [], groundY: 0 });
    const airborne = world.moveCapsule(
      { x: 0, y: 2, z: 0 },
      { x: 0, y: 0, z: 0 },
      0.4,
      1.8,
    );
    expect(airborne.grounded).toBe(false);
    const grounded = world.moveCapsule(
      { x: 0, y: 0, z: 0 },
      { x: 0, y: -5, z: 0 },
      0.4,
      1.8,
    );
    expect(grounded.grounded).toBe(true);
    expect(grounded.position.y).toBe(0);
  });
});

describe("createBoxWorld — sweepSphere", () => {
  it("returns 1 when nothing obstructs the path", () => {
    const world = createBoxWorld({ bounds: ROOM_BOUNDS, obstacles: [], groundY: 0 });
    const t = world.sweepSphere({ x: 0, y: 1, z: 0 }, { x: 5, y: 1, z: 0 }, 0.2);
    expect(t).toBe(1);
  });

  it("stops short of an obstacle along the path", () => {
    const obstacle: AABB = { min: { x: 3, y: 0, z: -1 }, max: { x: 4, y: 3, z: 1 } };
    const world = createBoxWorld({
      bounds: ROOM_BOUNDS,
      obstacles: [obstacle],
      groundY: 0,
    });
    const t = world.sweepSphere({ x: 0, y: 1, z: 0 }, { x: 6, y: 1, z: 0 }, 0.2);
    expect(t).toBeGreaterThan(0);
    expect(t).toBeLessThan(1);
  });

  it("clamps to the boundary rather than reporting a fraction beyond the room", () => {
    const world = createBoxWorld({ bounds: ROOM_BOUNDS, obstacles: [], groundY: 0 });
    const t = world.sweepSphere({ x: 8, y: 1, z: 0 }, { x: 20, y: 1, z: 0 }, 0.3);
    expect(t).toBeLessThan(1);
  });
});
