import { useMemo } from "react";
import * as THREE from "three";
import { ROOM_BOUNDS, HERO_PLINTH, GROUND_Y } from "./roomLayout";

/**
 * Greybox room shell: floor, back wall and the hero plinth, from primitives
 * only (box/plane), sharing two materials. One shadow-casting light for the
 * whole active area (visual-language.md §8, performance-budget.md §8).
 */
export function SliceRoom({ shadows }: { shadows: boolean }) {
  const structureMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1d2732",
        roughness: 0.85,
        metalness: 0.15,
      }),
    [],
  );
  const floorMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#111820",
        roughness: 0.95,
        metalness: 0.05,
      }),
    [],
  );
  const plinthMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#42505e",
        roughness: 0.6,
        metalness: 0.3,
      }),
    [],
  );

  const width = ROOM_BOUNDS.max.x - ROOM_BOUNDS.min.x;
  const depth = ROOM_BOUNDS.max.z - ROOM_BOUNDS.min.z;
  const height = ROOM_BOUNDS.max.y - ROOM_BOUNDS.min.y;

  const plinthSize: [number, number, number] = [
    HERO_PLINTH.max.x - HERO_PLINTH.min.x,
    HERO_PLINTH.max.y - HERO_PLINTH.min.y,
    HERO_PLINTH.max.z - HERO_PLINTH.min.z,
  ];
  const plinthCenter: [number, number, number] = [
    (HERO_PLINTH.min.x + HERO_PLINTH.max.x) / 2,
    (HERO_PLINTH.min.y + HERO_PLINTH.max.y) / 2,
    (HERO_PLINTH.min.z + HERO_PLINTH.max.z) / 2,
  ];

  return (
    <group>
      <hemisphereLight args={["#dce4e6", "#090d12", 0.6]} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={1.1}
        color="#f2f0e9"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
      />

      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, GROUND_Y, 0]}
        material={floorMaterial}
        receiveShadow={shadows}
      >
        <planeGeometry args={[width, depth]} />
      </mesh>

      {/* Back wall behind the hero plane */}
      <mesh position={[0, height / 2, ROOM_BOUNDS.min.z]} material={structureMaterial}>
        <boxGeometry args={[width, height, 0.3]} />
      </mesh>

      {/* Hero plinth — also the collision obstacle in roomLayout.ts */}
      <mesh position={plinthCenter} material={plinthMaterial} castShadow={shadows}>
        <boxGeometry args={plinthSize} />
      </mesh>
    </group>
  );
}
