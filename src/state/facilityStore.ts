/**
 * SHARED FILE — the one global application store for the facility.
 *
 * Holds ONLY low-frequency semantic state (docs/interaction-contracts.md;
 * performance-budget.md §13). Per-frame values — player position/velocity,
 * camera transform, scanner position, pointer deltas, dt — must never be
 * written here. `exhibitSnapshot` is throttled to <=10 Hz by its publisher.
 */

import { create } from "zustand";
import type { CameraOwner } from "../contracts/camera";
import type { ExhibitEvent, ExhibitSnapshot, ExhibitState } from "../contracts/exhibit";
import type { InteractionPromptState } from "../contracts/interaction";
import type { QualityMode, QualitySettings } from "../contracts/quality";
import type { ExperienceError } from "../contracts/errors";

export type FacilityPhase = "entry" | "loading" | "ready" | "error";

export interface FacilityState {
  phase: FacilityPhase;
  entered: boolean;
  qualityMode: QualityMode;
  resolvedQuality: QualitySettings | null;
  reducedMotion: boolean;
  cameraOwner: CameraOwner;
  prompt: InteractionPromptState | null;
  exhibitState: ExhibitState;
  exhibitSnapshot: ExhibitSnapshot | null;
  error: ExperienceError | null;
  /** Set by the mounted ExhibitHost; the DOM panel dispatches through it. */
  exhibitDispatch: ((event: ExhibitEvent) => void) | null;

  setPhase: (phase: FacilityPhase) => void;
  setEntered: (entered: boolean) => void;
  setQualityMode: (mode: QualityMode) => void;
  setResolvedQuality: (settings: QualitySettings | null) => void;
  setReducedMotion: (value: boolean) => void;
  setCameraOwner: (owner: CameraOwner) => void;
  setPrompt: (prompt: InteractionPromptState | null) => void;
  setExhibitState: (state: ExhibitState) => void;
  setExhibitSnapshot: (snapshot: ExhibitSnapshot | null) => void;
  setError: (error: ExperienceError | null) => void;
  setExhibitDispatch: (dispatch: ((event: ExhibitEvent) => void) | null) => void;
  resetExhibit: () => void;
}

export const useFacilityStore = create<FacilityState>()((set) => ({
  phase: "entry",
  entered: false,
  qualityMode: "auto",
  resolvedQuality: null,
  reducedMotion: false,
  cameraOwner: "player",
  prompt: null,
  exhibitState: "unloaded",
  exhibitSnapshot: null,
  error: null,
  exhibitDispatch: null,

  setPhase: (phase) => set({ phase }),
  setEntered: (entered) => set({ entered }),
  setQualityMode: (qualityMode) => set({ qualityMode }),
  setResolvedQuality: (resolvedQuality) => set({ resolvedQuality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setCameraOwner: (cameraOwner) => set({ cameraOwner }),
  setPrompt: (prompt) => set({ prompt }),
  setExhibitState: (exhibitState) => set({ exhibitState }),
  setExhibitSnapshot: (exhibitSnapshot) => set({ exhibitSnapshot }),
  setError: (error) => set({ error }),
  setExhibitDispatch: (exhibitDispatch) => set({ exhibitDispatch }),
  resetExhibit: () =>
    set({ exhibitState: "unloaded", exhibitSnapshot: null, exhibitDispatch: null }),
}));
