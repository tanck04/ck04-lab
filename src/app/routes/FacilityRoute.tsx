import { useState } from "react";
import { detectWebGL2, type WebGLSupport } from "../../platform/capability";
import { NoWebGLNotice } from "../../ui/fallback/NoWebGLNotice";
import { FacilityStage } from "../../ui/facility/FacilityStage";
import { useDocumentTitle } from "../useDocumentTitle";

/**
 * CAPABILITY-GATED ENTRY POINT.
 *
 * The gate and the non-WebGL path are unchanged from bootstrap. The
 * WebGL2-supported path now renders `FacilityStage`, which owns the entry
 * gate: `three` is only ever imported after a user gesture inside it, which
 * is what keeps `/facility` costing no more than any other route until the
 * visitor opts in — the property asserted by `e2e/shell.spec.ts`.
 */
export default function FacilityRoute() {
  // Probed once in a lazy initializer rather than an effect: the probe is a
  // pure DOM read, and doing it during render avoids a cascading re-render and
  // the capability-check flash. It must resolve BEFORE the 3D chunk is loaded.
  const [support] = useState<WebGLSupport>(detectWebGL2);

  useDocumentTitle("Facility");

  if (support === "unsupported" || support === "unknown") {
    return <NoWebGLNotice unknown={support === "unknown"} />;
  }

  return <FacilityStage />;
}
