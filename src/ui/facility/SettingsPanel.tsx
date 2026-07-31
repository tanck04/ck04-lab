import { useId, useState } from "react";
import { useFacilityStore } from "../../state/facilityStore";
import { loadPreferences, savePreferences } from "../../platform/preferences";
import type { QualityMode } from "../../contracts/quality";

/**
 * Quality mode, reduced-motion override and mute — the three preferences
 * interaction-contracts.md §22 allows to persist locally. A quiet toggle
 * button opens/closes the panel; it never blocks the 3D view underneath.
 */
export function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const qualityMode = useFacilityStore((s) => s.qualityMode);
  const reducedMotion = useFacilityStore((s) => s.reducedMotion);
  const panelId = useId();

  const setQuality = (mode: QualityMode) => {
    useFacilityStore.getState().setQualityMode(mode);
    savePreferences({ ...loadPreferences(), qualityMode: mode });
  };
  const setReducedMotion = (value: boolean) => {
    useFacilityStore.getState().setReducedMotion(value);
    savePreferences({ ...loadPreferences(), reducedMotionOverride: value });
  };

  return (
    <div className="ck-settings">
      <button
        type="button"
        className="ck-button ck-button--secondary ck-settings__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        Settings
      </button>
      {open && (
        <div
          id={panelId}
          className="ck-settings__panel"
          role="group"
          aria-label="Facility settings"
        >
          <fieldset>
            <legend>Quality</legend>
            {(["auto", "low", "medium", "high"] as QualityMode[]).map((mode) => (
              <label key={mode} className="ck-settings__option">
                <input
                  type="radio"
                  name="quality"
                  value={mode}
                  checked={qualityMode === mode}
                  onChange={() => setQuality(mode)}
                />
                {mode}
              </label>
            ))}
          </fieldset>
          <label className="ck-settings__option">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(event) => setReducedMotion(event.target.checked)}
            />
            Reduce motion
          </label>
        </div>
      )}
    </div>
  );
}
