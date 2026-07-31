import { Link } from "react-router";
import type { InputManagerLike } from "../../../contracts/input";
import { useFacilityStore } from "../../../state/facilityStore";
import { publishableMetrics } from "../../../content/schema";
import { WSSS } from "../../../content/projects";
import { WSSS_STAGES } from "../../../content/wsssStages";

interface WsssPanelProps {
  input?: InputManagerLike;
}

const VISIBLE_STATES = new Set([
  "loading",
  "idle",
  "attracting",
  "introducing",
  "interactive",
  "detail-open",
  "resetting",
  "unavailable",
  "error",
]);

/**
 * The in-experience DOM panel: instruction, live metric row (values resolved
 * from `publishableMetrics()` — the truth boundary), the mandatory synthetic-
 * data label, and the loss/failure detail view. `input` is only used for the
 * non-persistent touch stage stepper that appears while grabbed.
 */
export function WsssPanel({ input }: WsssPanelProps) {
  const exhibitState = useFacilityStore((s) => s.exhibitState);
  const snapshot = useFacilityStore((s) => s.exhibitSnapshot);
  const dispatch = useFacilityStore((s) => s.exhibitDispatch);
  const metrics = publishableMetrics(WSSS);

  if (!VISIBLE_STATES.has(exhibitState)) return null;

  if (exhibitState === "loading") {
    return (
      <div className="ck-wsss-panel" role="status" aria-live="polite">
        <p className="ck-label">Loading exhibit layers</p>
        <Link className="ck-button ck-button--secondary" to="/projects/wsss">
          View case study
        </Link>
      </div>
    );
  }

  if (exhibitState === "error") {
    return (
      <div className="ck-wsss-panel" role="alert">
        <p className="ck-label">Exhibit error</p>
        <p>The exhibit could not finish loading.</p>
        <div className="ck-actions">
          <button
            type="button"
            className="ck-button"
            onClick={() => dispatch?.({ type: "RETRY" })}
          >
            Retry
          </button>
          <Link className="ck-button ck-button--secondary" to="/projects/wsss">
            View case study
          </Link>
        </div>
      </div>
    );
  }

  if (exhibitState === "unavailable") {
    return (
      <div className="ck-wsss-panel">
        <p className="ck-label">Layers exceed this device's texture budget</p>
        <div className="ck-actions">
          <button
            type="button"
            className="ck-button"
            onClick={() => dispatch?.({ type: "TO_FALLBACK" })}
          >
            View HTML comparison instead
          </button>
          <Link className="ck-button ck-button--secondary" to="/projects/wsss">
            View case study
          </Link>
        </div>
      </div>
    );
  }

  const stageIndex = snapshot?.activeStageIndex ?? 2;
  const stage = WSSS_STAGES[stageIndex];
  const activeMetric = metrics.find((m) => m.label === stage.metricLabel);
  const detailOpen = exhibitState === "detail-open";

  return (
    <div className="ck-wsss-panel">
      <p className="ck-note ck-note--caution" role="note">
        Illustrative placeholder — generated pattern, not model output. Real qualitative
        figures pending image-licence review.
      </p>

      <p className="ck-lede">
        {snapshot?.instruction ?? "Drag the scanner to compare layers."}
      </p>

      <div className="ck-note">
        <p>
          Error-map encoding — <strong>black</strong>: correct, <strong>red</strong>:
          misclassified, <strong>white</strong>: ignore/void.
        </p>
      </div>

      <dl className="ck-wsss-panel__metric">
        <dt>
          {stage.stationLabel}
          {stage.isRegression && <span className="ck-badge">REGRESSION</span>}
        </dt>
        {activeMetric && (
          <dd className="ck-num">
            {activeMetric.value} {activeMetric.unit}
            {activeMetric.secondaryValue
              ? ` · ${activeMetric.secondaryValue} px acc`
              : ""}
          </dd>
        )}
      </dl>

      {exhibitState === "interactive" && input && (
        <div className="ck-wsss-panel__stepper" aria-hidden="true">
          <button
            type="button"
            className="ck-button ck-button--secondary"
            onPointerDown={() => input.simulate("scoped-step-prev", "press")}
          >
            ‹
          </button>
          <span>{stage.stationLabel}</span>
          <button
            type="button"
            className="ck-button ck-button--secondary"
            onPointerDown={() => input.simulate("scoped-step-next", "press")}
          >
            ›
          </button>
        </div>
      )}

      {exhibitState === "interactive" && (
        <button
          type="button"
          className="ck-button ck-button--secondary"
          onClick={() => dispatch?.({ type: "OPEN_DETAIL" })}
        >
          View details
        </button>
      )}

      {detailOpen && (
        <div
          role="dialog"
          aria-label="WSSS exhibit details"
          className="ck-wsss-panel__detail"
        >
          <h2>Loss composition and failure analysis</h2>
          <ul className="ck-prose-list">
            {WSSS.failureAnalysis.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <h3>Caveats</h3>
          <ul className="ck-prose-list">
            {WSSS.caveats.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <div className="ck-actions">
            <button
              type="button"
              className="ck-button"
              onClick={() => dispatch?.({ type: "CLOSE_DETAIL" })}
            >
              Close
            </button>
            <Link className="ck-button ck-button--secondary" to="/projects/wsss">
              Open full case study
            </Link>
          </div>
        </div>
      )}

      <Link className="ck-button ck-button--secondary" to="/projects/wsss">
        Case study
      </Link>
    </div>
  );
}
