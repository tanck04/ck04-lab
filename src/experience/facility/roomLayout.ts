/**
 * Greybox description of the slice-1 room: the atrium threshold plus the
 * WSSS Segmentation Reactor (docs/world-map.md §5.2). Pure data — no `three`
 * import — so both the collision world and the R3F renderer read the same
 * source of truth. Primitives only (box/cylinder/plane), per the exhibit
 * brief's slice-1 asset table.
 */

import type { AABB, Vec3 } from "./collision";
import { createBoxWorld, type CollisionWorld } from "./collision";

export const ROOM_BOUNDS: AABB = {
  min: { x: -9, y: 0, z: -9 },
  max: { x: 9, y: 6, z: 9 },
};

export const GROUND_Y = 0;

/** The hero-plane plinth: a static collider so the player cannot walk through it. */
export const HERO_PLINTH: AABB = {
  min: { x: -2.4, y: 0, z: -8.6 },
  max: { x: 2.4, y: 0.4, z: -7.6 },
};

export const ROOM_OBSTACLES: AABB[] = [HERO_PLINTH];

/** CK-04 spawns facing the hero plane, per world-map.md §4 spawn sightline. */
export const PLAYER_SPAWN: Vec3 = { x: 0, y: 0, z: 4 };

/** Anchor position for the single slice-1 exhibit (the hero plane's centre). */
export const EXHIBIT_POSITION: Vec3 = { x: 0, y: 1.4, z: -7 };

export const EXHIBIT_TRIGGER_ENTER_RADIUS = 4.0;
export const EXHIBIT_TRIGGER_EXIT_RADIUS = 5.5;

/**
 * The facility's canonical forward axis, and the basis for both movement input
 * and camera placement in slice 1.
 *
 * It is a CONSTANT, deliberately. Deriving the input basis from the player's
 * own facing closes a feedback loop — stepPlayer sets `facing` from the
 * movement direction, so backward and strafe input rotate the basis they were
 * measured in and cancel out, leaving forward as the only working direction.
 * Slice 1 has no free look (pointer lock is deferred), so a fixed basis is both
 * correct and the most predictable to control.
 *
 * Math.PI points forward along -z, i.e. from PLAYER_SPAWN toward
 * EXHIBIT_POSITION, matching the world-map.md §4 spawn sightline.
 */
export const FACILITY_FORWARD_YAW = Math.PI;

export function createFacilityWorld(): CollisionWorld {
  return createBoxWorld({
    bounds: ROOM_BOUNDS,
    obstacles: ROOM_OBSTACLES,
    groundY: GROUND_Y,
  });
}

export function distance2D(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
