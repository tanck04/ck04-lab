/**
 * Pure `CollisionWorld` — an axis-aligned box/plane world with no `three` or
 * Rapier import (per the binding user decision: Rapier is measured at 815 KiB
 * gzip against a 750 KB budget for the ENTIRE shared 3D chunk, so slice 1
 * ships a hand-rolled swappable seam instead). Call sites depend only on the
 * `CollisionWorld` interface, so a Rapier-backed implementation could replace
 * this module later with no call-site changes.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface AABB {
  min: Vec3;
  max: Vec3;
}

export interface CollisionWorld {
  moveCapsule(
    from: Vec3,
    delta: Vec3,
    radius: number,
    height: number,
  ): { position: Vec3; grounded: boolean };
  /** Returns the fraction 0..1 of from->to traveled before first impact. */
  sweepSphere(from: Vec3, to: Vec3, radius: number): number;
}

function addV(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Distance from a point to the nearest surface of an AABB (0 if inside/overlapping). */
function pointBoxDistance(p: Vec3, box: AABB): number {
  const dx = Math.max(box.min.x - p.x, 0, p.x - box.max.x);
  const dy = Math.max(box.min.y - p.y, 0, p.y - box.max.y);
  const dz = Math.max(box.min.z - p.z, 0, p.z - box.max.z);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Builds a `CollisionWorld` for a set of solid boxes sitting on a ground
 * plane at `groundY`. Movement resolves per-axis so the capsule slides along
 * a wall instead of stopping dead — the standard "slide" collision response.
 */
export function createBoxWorld(options: {
  bounds: AABB;
  obstacles: AABB[];
  groundY: number;
}): CollisionWorld {
  const { bounds, obstacles, groundY } = options;

  /**
   * Resolves motion along one horizontal axis. `crossAxisOrigin` is always
   * the position BEFORE any resolution happened this frame (never an
   * already-clamped coordinate) — using the post-resolution value would make
   * a capsule pinned flush against a wall register as "still inside" the
   * obstacle's expanded footprint on the next axis pass, which would falsely
   * block sliding along that wall.
   */
  function resolveAxis(
    pos: Vec3,
    crossAxisOrigin: number,
    axis: "x" | "z",
    delta: number,
    radius: number,
  ): number {
    const candidateValue = pos[axis] + delta;
    for (const box of obstacles) {
      const expanded: AABB = {
        min: { x: box.min.x - radius, y: box.min.y, z: box.min.z - radius },
        max: { x: box.max.x + radius, y: box.max.y, z: box.max.z + radius },
      };
      const crossMin = axis === "x" ? expanded.min.z : expanded.min.x;
      const crossMax = axis === "x" ? expanded.max.z : expanded.max.x;
      const insideOtherAxis = crossAxisOrigin > crossMin && crossAxisOrigin < crossMax;
      if (!insideOtherAxis) continue;
      if (
        candidateValue >= expanded.min[axis] &&
        candidateValue <= expanded.max[axis]
      ) {
        // Blocked: clamp to the near edge of the obstacle on this axis.
        const fromBelow = pos[axis] <= expanded.min[axis];
        return fromBelow ? expanded.min[axis] : expanded.max[axis];
      }
    }
    return clamp(candidateValue, bounds.min[axis] + radius, bounds.max[axis] - radius);
  }

  return {
    moveCapsule(from, delta, radius, height) {
      const nextX = resolveAxis(from, from.z, "x", delta.x, radius);
      const afterX = { ...from, x: nextX };
      const nextZ = resolveAxis(afterX, from.x, "z", delta.z, radius);

      // `from.y` is the capsule base, so the head sits at y + height. Clamping
      // against the ceiling keeps the whole capsule inside the room rather than
      // only its feet.
      const ceilingY = Math.max(groundY, bounds.max.y - height);
      const position: Vec3 = {
        x: nextX,
        y: clamp(from.y + delta.y, groundY, ceilingY),
        z: nextZ,
      };
      const grounded = position.y <= groundY + 1e-4;
      if (grounded) position.y = groundY;
      return { position, grounded };
    },

    sweepSphere(from, to, radius) {
      const totalDelta = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
      const steps = 32;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const point = addV(from, {
          x: totalDelta.x * t,
          y: totalDelta.y * t,
          z: totalDelta.z * t,
        });
        for (const box of obstacles) {
          if (pointBoxDistance(point, box) < radius) {
            return (i - 1) / steps;
          }
        }
        // Cannot escape the room: the sweep never reports a fraction beyond
        // the boundary walls.
        if (
          point.x < bounds.min.x + radius ||
          point.x > bounds.max.x - radius ||
          point.z < bounds.min.z + radius ||
          point.z > bounds.max.z - radius
        ) {
          return (i - 1) / steps;
        }
      }
      return 1;
    },
  };
}
