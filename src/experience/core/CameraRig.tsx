import { useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CameraArbiterLike, Vec3 } from "../../contracts/camera";
import type { CollisionWorld } from "../facility/collision";
import { solveFollowCamera, smoothing } from "./solveFollowCamera";
import type { PlayerRuntime } from "../player/PlayerController";
import { FACILITY_FORWARD_YAW } from "../facility/roomLayout";

const FOLLOW_TUNING = { distance: 4.6, height: 2.1, lambda: 7, fov: 52 };

export interface ExhibitCameraTarget {
  position: Vec3;
  focus: Vec3;
}

interface CameraRigProps {
  arbiter: CameraArbiterLike;
  playerRuntime: PlayerRuntime;
  world: CollisionWorld;
  reducedMotion: boolean;
  /** Written by whichever system currently holds `exhibit`/`facility`/`modal` ownership. */
  exhibitTarget: MutableRefObject<ExhibitCameraTarget | null>;
}

/**
 * The SOLE writer of the camera transform. Reads `arbiter.currentOwner()`
 * every frame and either follows the player or eases toward whichever target
 * the current owner published. No roll: `lookAt` with a fixed world-up vector
 * never introduces one. Frame-rate-independent smoothing throughout.
 */
export function CameraRig({
  arbiter,
  playerRuntime,
  world,
  reducedMotion,
  exhibitTarget,
}: CameraRigProps) {
  const { camera } = useThree();
  const currentPosition = useRef(new THREE.Vector3(0, 2, 6));
  const currentFocus = useRef(new THREE.Vector3(0, 1, 0));

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.25);
    const owner = arbiter.currentOwner();
    const perspective = camera as THREE.PerspectiveCamera;

    if (owner === "player" || !exhibitTarget.current) {
      const focus: Vec3 = {
        x: playerRuntime.position.x,
        y: playerRuntime.position.y + 1.2,
        z: playerRuntime.position.z,
      };
      const solved = solveFollowCamera(
        {
          position: {
            x: currentPosition.current.x,
            y: currentPosition.current.y,
            z: currentPosition.current.z,
          },
          focus: {
            x: currentFocus.current.x,
            y: currentFocus.current.y,
            z: currentFocus.current.z,
          },
        },
        focus,
        FACILITY_FORWARD_YAW,
        FOLLOW_TUNING,
        world,
        dt,
        reducedMotion,
      );
      currentPosition.current.set(
        solved.position.x,
        solved.position.y,
        solved.position.z,
      );
      currentFocus.current.set(solved.focus.x, solved.focus.y, solved.focus.z);
    } else {
      const target = exhibitTarget.current;
      const alpha = reducedMotion ? 1 : smoothing(9, dt);
      currentPosition.current.lerp(
        new THREE.Vector3(target.position.x, target.position.y, target.position.z),
        alpha,
      );
      currentFocus.current.lerp(
        new THREE.Vector3(target.focus.x, target.focus.y, target.focus.z),
        alpha,
      );
    }

    perspective.position.copy(currentPosition.current);
    perspective.up.set(0, 1, 0);
    perspective.lookAt(currentFocus.current);
    if (perspective.fov !== FOLLOW_TUNING.fov) {
      perspective.fov = FOLLOW_TUNING.fov;
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
