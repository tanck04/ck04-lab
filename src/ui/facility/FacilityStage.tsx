import { useState } from "react";
import { useFacilityStore } from "../../state/facilityStore";
import { FacilityEntryCard } from "./FacilityEntryCard";
import { ExperienceMount } from "./ExperienceMount";

/**
 * Stage root rendered by `FacilityRoute` on the WebGL-supported path. Holds
 * the entry gate: `ExperienceMount` (and therefore the `three` import) is
 * only ever mounted after `entered` becomes true from a user gesture.
 *
 * Carries the Tier-1, production-safe test hooks on the stage root, per the
 * architecture brief: `data-facility-phase`, `data-camera-owner`,
 * `data-exhibit-state`, `data-exhibit-stage`, `data-quality`,
 * `data-reduced-motion`.
 */
export function FacilityStage() {
  const [entered, setEntered] = useState(false);
  const phase = useFacilityStore((s) => s.phase);
  const cameraOwner = useFacilityStore((s) => s.cameraOwner);
  const exhibitState = useFacilityStore((s) => s.exhibitState);
  const exhibitStage = useFacilityStore(
    (s) => s.exhibitSnapshot?.activeStageIndex ?? -1,
  );
  const resolvedQuality = useFacilityStore((s) => s.resolvedQuality);
  const reducedMotion = useFacilityStore((s) => s.reducedMotion);

  return (
    <div
      className="ck-facility-stage"
      data-facility-phase={phase}
      data-camera-owner={cameraOwner}
      data-exhibit-state={exhibitState}
      data-exhibit-stage={exhibitStage}
      data-quality={resolvedQuality?.mode ?? "unresolved"}
      data-reduced-motion={reducedMotion}
    >
      {entered ? (
        <ExperienceMount />
      ) : (
        <FacilityEntryCard onEnter={() => setEntered(true)} />
      )}
    </div>
  );
}
