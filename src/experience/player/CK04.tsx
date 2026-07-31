import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Greybox CK-04: a capsule body, a facing wedge so front/back silhouette
 * reads at a glance, and one restrained emissive status element
 * (visual-language.md §11). No final Blender asset in slice 1.
 */
export function CK04({
  speed,
  quality,
}: {
  speed: number;
  quality: "low" | "medium" | "high";
}) {
  const shellMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#dce4e6",
        roughness: 0.55,
        metalness: 0.1,
      }),
    [],
  );
  const wedgeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#42505e",
        roughness: 0.5,
        metalness: 0.4,
      }),
    [],
  );
  const statusMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6adcf5",
        emissive: "#6adcf5",
        emissiveIntensity: 1.4,
        toneMapped: false,
      }),
    [],
  );

  const statusRef = useRef<THREE.Mesh>(null);

  useFrame((frame) => {
    if (!statusRef.current) return;
    // Ambient idle pulse only — well under the "subtle enough to ignore"
    // amplitude, and skipped entirely on low quality.
    if (quality === "low") return;
    const idle = speed < 0.05;
    const pulse = idle ? 0.9 + Math.sin(frame.clock.elapsedTime * 2) * 0.15 : 1.4;
    statusMaterial.emissiveIntensity = pulse;
  });

  return (
    <group position={[0, 0.9, 0]}>
      <mesh material={shellMaterial} castShadow>
        <capsuleGeometry args={[0.35, 0.7, 4, 8]} />
      </mesh>
      {/* Facing wedge on the front (+Z) so the silhouette reads front/back. */}
      <mesh
        position={[0, 0.15, 0.3]}
        rotation={[Math.PI / 2, 0, 0]}
        material={wedgeMaterial}
      >
        <coneGeometry args={[0.16, 0.3, 4]} />
      </mesh>
      {/* One restrained emissive status element. */}
      <mesh ref={statusRef} position={[0, 0.55, 0.32]} material={statusMaterial}>
        <sphereGeometry args={[0.06, 12, 12]} />
      </mesh>
    </group>
  );
}
