/**
 * Exhibit contract — TYPES ONLY. States are verbatim from
 * docs/interaction-contracts.md §7; transitions are verbatim from §8.
 *
 * DOCUMENTED EXCEPTION: §8's transition table names a target state
 * `unloading` from `idle` and `resetting`. §7's `ExhibitState` union does not
 * define a distinct `unloading` state — this is an inconsistency in the
 * source document, not a room-specific choice. We collapse `unloading` to the
 * nearest defined state, `unloaded`, and record that decision here rather
 * than inventing an eleventh state silently. Reported upstream in the slice-1
 * completion notes.
 */

import type { ComponentType, MutableRefObject } from "react";
import type { Vec3 } from "./camera";
import type { QualityMode } from "./quality";
import type { CameraArbiterLike } from "./camera";
import type { InputManagerLike } from "./input";
import type { Interactable } from "./interaction";

/** What CameraRig eases the camera toward while a non-`player` owner holds it. */
export interface ExhibitCameraTarget {
  position: Vec3;
  focus: Vec3;
}

export type ExhibitState =
  | "unloaded"
  | "loading"
  | "idle"
  | "attracting"
  | "introducing"
  | "interactive"
  | "detail-open"
  | "resetting"
  | "unavailable"
  | "error"
  | "fallback";

export type ExhibitEvent =
  | { type: "LOAD" }
  | { type: "READY" }
  | { type: "TO_UNAVAILABLE"; reason: string }
  | { type: "TO_ERROR"; message: string }
  | { type: "TO_FALLBACK" }
  | { type: "ATTRACT" }
  | { type: "INTRODUCE" }
  | { type: "ACTIVATE" }
  | { type: "UNLOAD" }
  | { type: "DEPART" }
  | { type: "OPEN_DETAIL" }
  | { type: "CLOSE_DETAIL" }
  | { type: "RESET_DONE" }
  | { type: "RETRY" };

/**
 * Low-frequency, throttled (<=10Hz) snapshot published to the facility store.
 * Carries LABELS and evidence ids only — never a numeric metric value. Every
 * number a visitor reads must be resolved from `src/content/projects.ts` via
 * `publishableMetrics()` at render time.
 */
export interface ExhibitSnapshot {
  headline: string;
  instruction: string;
  activeStageLabel: string;
  activeStageIndex: number;
  metricRowLabels: { label: string; evidenceId: string }[];
  caveatEvidenceId?: string;
  seen: boolean;
}

export interface ExhibitProps {
  state: ExhibitState;
  send: (event: ExhibitEvent) => void;
  publish: (snapshot: ExhibitSnapshot) => void;
  registerInteractable: (interactable: Interactable) => () => void;
  input: InputManagerLike;
  cameraArbiter: CameraArbiterLike;
  /** Written by the exhibit while it owns the camera; read every frame by CameraRig. */
  cameraTarget: MutableRefObject<ExhibitCameraTarget | null>;
  quality: QualityMode;
  reducedMotion: boolean;
}

export interface ExhibitHandle {
  dispose(): void;
}

export interface ExhibitDefinition {
  id: string;
  title: string;
  wingAccent: string;
  position: Vec3;
  triggerEnterRadius: number;
  triggerExitRadius: number;
  Component: ComponentType<ExhibitProps>;
  Fallback: ComponentType<{ reason?: string }>;
}
