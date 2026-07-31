import { Link } from "react-router";
import { useFacilityStore } from "../../state/facilityStore";

interface FacilityEntryCardProps {
  onEnter: () => void;
}

/**
 * The required entry gate (architecture brief): plain HTML, no `three`
 * import anywhere in this module or its dependents. The 3D chunk begins
 * downloading only after this button's click handler runs — that user
 * gesture is what keeps `e2e/shell.spec.ts`'s "no /three|rapier|drei/
 * request on /facility" assertion true until the visitor opts in.
 */
export function FacilityEntryCard({ onEnter }: FacilityEntryCardProps) {
  const handleEnter = () => {
    useFacilityStore.getState().setPhase("loading");
    useFacilityStore.getState().setEntered(true);
    onEnter();
  };

  return (
    <div className="ck-stack ck-stack--wide">
      <section className="ck-section" aria-labelledby="facility-entry-heading">
        <p className="ck-label">Interactive research facility</p>
        <h1 id="facility-entry-heading">Enter the facility</h1>
        <p className="ck-lede">
          A 3D research facility you can walk through, with a project you can operate
          directly — the WSSS Segmentation Reactor. It loads as a separate bundle after
          you choose to enter, and works with keyboard or touch.
        </p>
        <div className="ck-actions">
          <button type="button" className="ck-button" onClick={handleEnter}>
            Enter facility
          </button>
          <Link className="ck-button ck-button--secondary" to="/projects">
            View projects instead
          </Link>
        </div>
      </section>

      <section className="ck-section" aria-labelledby="facility-entry-note">
        <h2 id="facility-entry-note">Before you enter</h2>
        <div className="ck-note">
          <p>
            WASD or arrow keys to move, E or Enter to interact, Escape to cancel. Touch
            controls appear automatically on phones and tablets. Reduced-motion and
            quality preferences are available once inside, and every project's evidence
            is also published as a normal page.
          </p>
        </div>
      </section>
    </div>
  );
}
