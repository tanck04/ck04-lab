import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import * as THREE from "three";
import { WSSS_STAGES } from "./stages";
import type { ScannerState } from "./scannerModel";

const RING_RADIUS = 3.2;

interface ExperimentRingProps {
  center: [number, number, number];
  scannerRef: MutableRefObject<ScannerState>;
  onSelect: (index: number) => void;
}

/**
 * Five ring stations (per the synthetic-data deliverable's all-five-ship
 * decision). Cyan marks only the active station — the "REGRESSION" text
 * label itself is real DOM in the metric panel (interaction-contracts.md
 * §12: no essential text baked into a texture); the two regression stations
 * get a small secondary marker shape so meaning never rests on colour alone
 * (visual-language.md §3). The active highlight is driven imperatively from
 * `scannerRef` each frame, since the scanner's stage index is per-frame
 * state and must not become a React re-render.
 */
export function ExperimentRing({ center, scannerRef, onSelect }: ExperimentRingProps) {
  const idleMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#42505e",
        roughness: 0.6,
        metalness: 0.3,
      }),
    [],
  );
  const activeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6adcf5",
        emissive: "#6adcf5",
        emissiveIntensity: 1.0,
        toneMapped: false,
      }),
    [],
  );
  const regressionMarkerMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#dce4e6", roughness: 0.4 }),
    [],
  );

  const stationRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    const active = scannerRef.current.stageIndex;
    stationRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      mesh.material = index === active ? activeMaterial : idleMaterial;
    });
  });

  return (
    <group position={center}>
      {WSSS_STAGES.map((stage, index) => {
        const angle = (index / WSSS_STAGES.length) * Math.PI * 2;
        const x = Math.sin(angle) * RING_RADIUS;
        const z = Math.cos(angle) * RING_RADIUS;

        const handleClick = (event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          onSelect(index);
        };

        return (
          <group key={stage.id} position={[x, -1.2, z]} onPointerDown={handleClick}>
            <mesh
              ref={(el) => {
                stationRefs.current[index] = el;
              }}
              material={idleMaterial}
            >
              <cylinderGeometry args={[0.18, 0.22, 0.5, 12]} />
            </mesh>
            {stage.isRegression && (
              <mesh position={[0, 0.35, 0]} material={regressionMarkerMaterial}>
                <coneGeometry args={[0.08, 0.14, 4]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
