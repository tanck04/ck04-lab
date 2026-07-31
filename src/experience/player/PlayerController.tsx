import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { InputManagerLike } from "../../contracts/input";
import type { CollisionWorld, Vec3 } from "../facility/collision";
import { FACILITY_FORWARD_YAW } from "../facility/roomLayout";
import {
  createInitialPlayerState,
  stepPlayer,
  DEFAULT_PLAYER_TUNING,
  type PlayerState,
} from "./stepPlayer";
import { CK04 } from "./CK04";

export interface PlayerRuntime {
  position: THREE.Vector3;
  facing: number;
  speed: number;
}

interface PlayerControllerProps {
  input: InputManagerLike;
  world: CollisionWorld;
  spawn: Vec3;
  runtime: PlayerRuntime;
  quality: "low" | "medium" | "high";
}

/**
 * Owns the player's per-frame simulation state in a ref (never React state —
 * performance-budget.md §13). Writes the resolved position/facing into
 * `runtime`, a plain object shared with `CameraRig` so the two systems never
 * fight over the camera transform (docs/interaction-contracts.md §9).
 */
export function PlayerController({
  input,
  world,
  spawn,
  runtime,
  quality,
}: PlayerControllerProps) {
  const stateRef = useRef<PlayerState>(createInitialPlayerState(spawn));
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    const snapshot = input.sample();
    const suppressed = input.isSuppressed();

    // Fixed control basis — see FACILITY_FORWARD_YAW. Neither the player's own
    // facing nor the live camera yaw may be used here: both are downstream of
    // movement, and feeding either back in makes backward and strafe cancel
    // themselves out.
    const cameraYaw = FACILITY_FORWARD_YAW;

    const next = stepPlayer(
      stateRef.current,
      snapshot,
      DEFAULT_PLAYER_TUNING,
      world,
      Math.min(delta, 0.25),
      cameraYaw,
      suppressed,
    );
    stateRef.current = next;

    runtime.position.set(next.position.x, next.position.y, next.position.z);
    runtime.facing = next.facing;
    runtime.speed = Math.hypot(next.velocity.x, next.velocity.z);

    if (groupRef.current) {
      groupRef.current.position.copy(runtime.position);
      groupRef.current.rotation.y = next.facing;
    }
  });

  return (
    <group ref={groupRef}>
      <CK04 speed={runtime.speed} quality={quality} />
    </group>
  );
}
