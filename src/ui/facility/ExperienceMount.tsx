import { lazy, Suspense, useState } from "react";
import { InputManager } from "../../input/InputManager";
import { CameraArbiter } from "../../camera/cameraArbiter";
import { useFacilityStore } from "../../state/facilityStore";
import { ExperienceBoundary } from "./ExperienceBoundary";
import { FacilityLoading } from "./FacilityLoading";
import { FacilityOverlay } from "./FacilityOverlay";

// The ONE lazy() boundary in the app. Nothing under src/app/** or src/ui/**
// may import src/experience/** directly outside this line — enforced by the
// no-restricted-imports rule in eslint.config.js. This is the single
// documented exception.

const ExperienceRoot = lazy(() => import("../../experience/ExperienceRoot"));

/**
 * Mounts the 3D chunk after the entry gesture. Owns the InputManager and
 * CameraArbiter singletons for the lifetime of the mount, sharing them
 * between the Canvas (`ExperienceRoot`) and the DOM overlay
 * (`FacilityOverlay`) as siblings — never remounting the Canvas itself.
 */
export function ExperienceMount() {
  const [runtime] = useState(() => {
    const input = new InputManager();
    const cameraArbiter = new CameraArbiter((owner) => {
      useFacilityStore.getState().setCameraOwner(owner);
    });
    return { input, cameraArbiter };
  });

  return (
    <div className="ck-experience-shell">
      <ExperienceBoundary>
        <Suspense fallback={<FacilityLoading />}>
          <ExperienceRoot input={runtime.input} cameraArbiter={runtime.cameraArbiter} />
        </Suspense>
      </ExperienceBoundary>
      <FacilityOverlay input={runtime.input} />
    </div>
  );
}
