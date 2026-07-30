import { useState } from "react";
import { Link } from "react-router";
import { detectWebGL2, type WebGLSupport } from "../../platform/capability";
import { NoWebGLNotice } from "../../ui/fallback/NoWebGLNotice";

/**
 * PLACEHOLDER — bootstrap milestone.
 *
 * The capability gate and the non-WebGL path are real and final in shape. The
 * 3D experience itself is not built yet: this route is where the single
 * code-split boundary will go, as
 *
 *   const Experience = lazy(() => import("../../experience/core/Experience"));
 *
 * guarded by a Suspense boundary and an error boundary. Nothing imports three.js
 * yet, which is why /facility currently costs the same as any other route.
 */
export default function FacilityRoute() {
  // Probed once in a lazy initializer rather than an effect: the probe is a
  // pure DOM read, and doing it during render avoids a cascading re-render and
  // the capability-check flash. It must resolve BEFORE the 3D chunk is imported.
  const [support] = useState<WebGLSupport>(detectWebGL2);

  if (support === "unknown") {
    return <p role="status">Checking device capability…</p>;
  }

  if (support === "unsupported") {
    return <NoWebGLNotice />;
  }

  return (
    <section aria-labelledby="facility-heading">
      <h1 id="facility-heading">Facility</h1>
      <p>
        WebGL2 is supported on this device. The 3D facility is not built yet — this
        route is the placeholder for the lazy-loaded experience.
      </p>
      <p>
        <Link to="/projects">View projects normally</Link>
      </p>
    </section>
  );
}
