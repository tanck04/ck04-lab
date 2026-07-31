import { useState } from "react";
import { Link } from "react-router";
import { detectWebGL2, type WebGLSupport } from "../../platform/capability";
import { NoWebGLNotice } from "../../ui/fallback/NoWebGLNotice";
import { useDocumentTitle } from "../useDocumentTitle";

/**
 * CAPABILITY-GATED PLACEHOLDER.
 *
 * The gate and the non-WebGL path are real and final in shape. The 3D
 * experience itself is deliberately not built: this route is where the single
 * code-split boundary will go, as
 *
 *   const Experience = lazy(() => import("../../experience/core/Experience"));
 *
 * wrapped in a Suspense boundary and an error boundary. Nothing imports
 * three.js yet, which is why /facility currently costs no more than any other
 * route — a property asserted by the Playwright bundle test.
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

  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="facility-heading">
        <p className="ck-label">Status — in development</p>
        <h1 id="facility-heading">Facility</h1>
        <p className="ck-lede">
          The facility is an interactive research environment in which each project
          becomes something you can walk up to and operate. It is not built yet.
        </p>
      </section>

      <section className="ck-section" aria-labelledby="capability-heading">
        <h2 id="capability-heading">Device check</h2>
        <div className="ck-note">
          <p>
            <strong>WebGL2 is available on this device.</strong> When the facility ships
            it will load here as a separate bundle, so this check runs before anything
            3D is downloaded.
          </p>
        </div>
      </section>

      <section className="ck-section" aria-labelledby="meanwhile-heading">
        <h2 id="meanwhile-heading">In the meantime</h2>
        <p>
          Every project is written up as a normal page, with the same evidence the
          exhibits will present.
        </p>
        <div className="ck-actions">
          <Link className="ck-button" to="/projects">
            View projects
          </Link>
        </div>
      </section>
    </div>
  );
}
