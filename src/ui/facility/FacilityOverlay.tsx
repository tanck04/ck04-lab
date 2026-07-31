import { useEffect } from "react";
import type { InputManagerLike } from "../../contracts/input";
import { useFacilityStore } from "../../state/facilityStore";
import { prefersReducedMotion } from "../../platform/capability";
import { loadPreferences } from "../../platform/preferences";
import { InteractionPrompt } from "./InteractionPrompt";
import { TouchControls } from "./TouchControls";
import { SettingsPanel } from "./SettingsPanel";
import { ExhibitPanel } from "../exhibit/ExhibitPanel";

interface FacilityOverlayProps {
  input: InputManagerLike;
}

/**
 * The DOM sibling of the Canvas. Reduced motion is driven from ONE place:
 * the OS preference unless the visitor explicitly overrode it, resolved here
 * once on mount (interaction-contracts.md §18, §22).
 */
export function FacilityOverlay({ input }: FacilityOverlayProps) {
  useEffect(() => {
    const preferences = loadPreferences();
    const reducedMotion = preferences.reducedMotionOverride ?? prefersReducedMotion();
    useFacilityStore.getState().setReducedMotion(reducedMotion);
    useFacilityStore.getState().setQualityMode(preferences.qualityMode);
  }, []);

  return (
    <div className="ck-facility-overlay">
      <InteractionPrompt />
      <ExhibitPanel input={input} />
      <div className="ck-facility-overlay__corner">
        <SettingsPanel />
      </div>
      <TouchControls input={input} />
    </div>
  );
}
