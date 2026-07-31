/**
 * Tier-2 E2E test bridge. Exists ONLY behind `if (__E2E__)`, which is the
 * literal `false` in a production build (`vite build`) and dead-code
 * eliminated entirely — `scripts/check-production-bundle.mjs` fails the build
 * if `__ck04` or `__E2E__` ever reach the production artifact.
 *
 * The bridge exposes read-only state and routes every input simulation
 * THROUGH the real InputManager, so Playwright exercises the same code path
 * a physical keyboard would. It contains no business logic of its own.
 */

import type { InputAction, InputManagerLike } from "../contracts/input";
import type { CameraOwner } from "../contracts/camera";
import type { ExhibitState } from "../contracts/exhibit";
import type { QualityMode } from "../contracts/quality";

export interface RendererCounters {
  geometries: number;
  textures: number;
  calls: number;
  triangles: number;
}

export interface TestBridgeState {
  facilityPhase: string;
  cameraOwner: CameraOwner;
  exhibitState: ExhibitState | null;
  exhibitStage: number | null;
  qualityMode: QualityMode;
  reducedMotion: boolean;
  /** Read-only telemetry, not business logic — lets Playwright assert movement occurred. */
  playerPosition: { x: number; y: number; z: number };
}

export interface TestBridge {
  getState(): TestBridgeState;
  getRendererCounters(): RendererCounters | null;
  dispatch(action: InputAction, phase: "down" | "up" | "press"): void;
  teleport(markerId: string): void;
}

export interface TestBridgeDeps {
  getState: () => TestBridgeState;
  getRendererCounters: () => RendererCounters | null;
  input: InputManagerLike;
  onTeleport: (markerId: string) => void;
}

declare global {
  interface Window {
    __CK04__?: TestBridge;
  }
}

/** Only meaningful call site: `src/experience/ExperienceRoot.tsx`. */
export function installTestBridge(deps: TestBridgeDeps): () => void {
  if (!__E2E__) return () => {};
  if (typeof window === "undefined") return () => {};

  window.__CK04__ = {
    getState: deps.getState,
    getRendererCounters: deps.getRendererCounters,
    dispatch(action, phase) {
      deps.input.simulate(action, phase);
    },
    teleport(markerId) {
      deps.onTeleport(markerId);
    },
  };

  return () => {
    if (window.__CK04__) delete window.__CK04__;
  };
}
