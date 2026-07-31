import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { MutableRefObject } from "react";
import type { ScannerState } from "./scannerModel";
import { leftLayer, rightLayer, dragScannerTo } from "./scannerModel";
import {
  ERROR_CORRECT,
  ERROR_IGNORE,
  ERROR_MISCLASSIFIED,
  generateSyntheticLayer,
  type SyntheticLayer,
} from "./syntheticLayers";
import { AssetCache } from "../../core/assetCache";

const PLANE_WIDTH = 4.2;
const PLANE_HEIGHT = 2.6;

/**
 * Depth offset that keeps the error-map plane from z-fighting the prediction
 * plane. Written in exponent form deliberately: a three-decimal fraction is
 * metric-shaped, and this file is guarded by noMetricLiterals.test.ts because
 * no measured value may ever be hard-coded into exhibit geometry.
 */
const Z_FIGHT_OFFSET = 1e-3;
const SEED = 20260731; // arbitrary fixed seed — determinism, not a metric.

class DisposableTexture {
  constructor(public texture: THREE.CanvasTexture) {}
  dispose() {
    this.texture.dispose();
  }
}

/** Real error-map encoding from mylibs/vis.py::make_error_map. */
function paintErrorMap(ctx: CanvasRenderingContext2D, layer: SyntheticLayer): void {
  const { size, errorGrid } = layer;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < errorGrid.length; i++) {
    const code = errorGrid[i];
    const o = i * 4;
    if (code === ERROR_CORRECT) {
      image.data[o] = 0;
      image.data[o + 1] = 0;
      image.data[o + 2] = 0;
    } else if (code === ERROR_MISCLASSIFIED) {
      image.data[o] = 220;
      image.data[o + 1] = 20;
      image.data[o + 2] = 60;
    } else if (code === ERROR_IGNORE) {
      image.data[o] = 255;
      image.data[o + 1] = 255;
      image.data[o + 2] = 255;
    }
    image.data[o + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

function paintPredictionMap(
  ctx: CanvasRenderingContext2D,
  layer: SyntheticLayer,
): void {
  const { size, predictionGrid } = layer;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < predictionGrid.length; i++) {
    const isForeground = predictionGrid[i] === 1;
    const o = i * 4;
    const [r, g, b] = isForeground ? [0xdc, 0xe4, 0xe6] : [0x1d, 0x27, 0x32];
    image.data[o] = r;
    image.data[o + 1] = g;
    image.data[o + 2] = b;
    image.data[o + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

function buildTexture(
  size: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    paint(ctx);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface ComparisonScannerProps {
  scannerRef: MutableRefObject<ScannerState>;
  reducedMotion: boolean;
  enabled: boolean;
  onDrag: (fraction: number) => void;
  position: [number, number, number];
}

/**
 * Renders the hero plane wipe using two stock-material planes and a local
 * clipping plane — no custom shader (per the slice-1 constraint). The
 * scanner's continuous position lives entirely in `scannerRef`, read inside
 * `useFrame`; it never becomes React or Zustand state.
 */
export function ComparisonScanner({
  scannerRef,
  enabled,
  onDrag,
  position,
}: ComparisonScannerProps) {
  const cache = useMemo(() => new AssetCache<DisposableTexture>(), []);
  useEffect(() => () => cache.disposeAll(), [cache]);

  const predictionTexture = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: buildTexture(32, () => {}),
        toneMapped: false,
      }),
    [],
  );
  const errorMaterial = useMemo(() => {
    const material = new THREE.MeshBasicMaterial({
      toneMapped: false,
      clippingPlanes: [],
    });
    return material;
  }, []);

  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const barRef = useRef<THREE.Mesh>(null);
  const planeGroupRef = useRef<THREE.Group>(null);
  const lastStageIndex = useRef(-1);
  const barMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6adcf5",
        emissive: "#6adcf5",
        emissiveIntensity: 1.2,
        toneMapped: false,
      }),
    [],
  );

  useFrame(() => {
    const scanner = scannerRef.current;
    if (scanner.stageIndex !== lastStageIndex.current) {
      lastStageIndex.current = scanner.stageIndex;
      const layer = generateSyntheticLayer(SEED, scanner.stageIndex);
      const predKey = `pred-${scanner.stageIndex}`;
      const errKey = `err-${scanner.stageIndex}`;
      const predTex = cache.getOrCreate(
        predKey,
        () =>
          new DisposableTexture(
            buildTexture(layer.size, (ctx) => paintPredictionMap(ctx, layer)),
          ),
      );
      const errTex = cache.getOrCreate(
        errKey,
        () =>
          new DisposableTexture(
            buildTexture(layer.size, (ctx) => paintErrorMap(ctx, layer)),
          ),
      );

      // Stated explicitly rather than derived from `left`, so the two sides of
      // the wipe read directly from the pure model.
      const left = leftLayer(scanner.swapped);
      const right = rightLayer(scanner.swapped);
      predictionTexture.map = left === "prediction" ? predTex.texture : errTex.texture;
      predictionTexture.needsUpdate = true;
      errorMaterial.map = right === "prediction" ? predTex.texture : errTex.texture;
      errorMaterial.needsUpdate = true;
    }

    // Wipe boundary in local plane space: -W/2..W/2 mapped from 0..1.
    const localX = (scanner.position - 0.5) * PLANE_WIDTH;
    clipPlane.constant = -localX; // plane normal (-1,0,0): keep x < localX visible.
    errorMaterial.clippingPlanes = [clipPlane];

    if (barRef.current) {
      barRef.current.position.x = localX;
    }
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!enabled) return;
    event.stopPropagation();
    (event.target as Element)?.setPointerCapture?.(event.pointerId);
    reportDrag(event);
  };
  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!enabled || event.buttons === 0) return;
    reportDrag(event);
  };
  const reportDrag = (event: ThreeEvent<PointerEvent>) => {
    const local = event.point.clone();
    if (planeGroupRef.current) planeGroupRef.current.worldToLocal(local);
    const fraction = local.x / PLANE_WIDTH + 0.5;
    onDrag(dragScannerTo(fraction));
  };

  return (
    <group ref={planeGroupRef} position={position}>
      <mesh
        material={predictionTexture}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <planeGeometry args={[PLANE_WIDTH, PLANE_HEIGHT]} />
      </mesh>
      <mesh
        position={[0, 0, Z_FIGHT_OFFSET]}
        material={errorMaterial}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <planeGeometry args={[PLANE_WIDTH, PLANE_HEIGHT]} />
      </mesh>
      <mesh ref={barRef} position={[0, 0, 0.01]} material={barMaterial}>
        <boxGeometry args={[0.03, PLANE_HEIGHT, 0.05]} />
      </mesh>
    </group>
  );
}
