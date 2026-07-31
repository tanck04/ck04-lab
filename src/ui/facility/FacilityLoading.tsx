import { Link } from "react-router";

/**
 * Suspense fallback for the lazy 3D chunk. Import progress is not
 * individually measurable through `React.lazy`, so this is an indeterminate
 * but honest "starting" state — never a blank canvas, and the normal
 * projects route stays one click away the whole time
 * (interaction-contracts.md §15).
 */
export function FacilityLoading() {
  return (
    <div className="ck-facility-status" role="status" aria-live="polite">
      <div className="ck-facility-status__ring" aria-hidden="true" />
      <p className="ck-label">Starting the facility</p>
      <p className="ck-muted">Loading the interactive runtime…</p>
      <Link className="ck-button ck-button--secondary" to="/projects">
        View projects instead
      </Link>
    </div>
  );
}
