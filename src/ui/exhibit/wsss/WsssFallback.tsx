import { useState } from "react";
import { Link } from "react-router";
import { publishableMetrics } from "../../../content/schema";
import { WSSS, findProject } from "../../../content/projects";
import { WSSS_STAGES } from "../../../content/wsssStages";
import { generatePreviewGrid, PREVIEW_SIZE } from "./syntheticPreview";

/**
 * The non-WebGL-safe HTML equivalent (docs/exhibits/wsss.md §5): two layer
 * previews with a native `<input type="range">` wipe, the full results
 * table, the failure analysis and the case-study link. No `three` import
 * anywhere in this module or its dependents — it must work when the 3D
 * chunk was never downloaded, and it is also reused inside an already-loaded
 * experience when a device's texture budget cannot hold the real layers
 * (the `unavailable` -> `fallback` route).
 */
export function WsssFallback() {
  const [stageIndex, setStageIndex] = useState(2);
  const [wipe, setWipe] = useState(50);
  const project = findProject("wsss") ?? WSSS;
  const metrics = publishableMetrics(project);
  const stage = WSSS_STAGES[stageIndex];
  const activeMetric = metrics.find((m) => m.label === stage.metricLabel);
  const grid = generatePreviewGrid(20260731, stageIndex);

  return (
    <div className="ck-wsss-fallback ck-stack">
      <p className="ck-note ck-note--caution" role="note">
        Illustrative placeholder — generated pattern, not model output. Real qualitative
        figures pending image-licence review.
      </p>

      <div
        className="ck-wsss-fallback__stage-picker"
        role="group"
        aria-label="Experiment stage"
      >
        {WSSS_STAGES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className="ck-button ck-button--secondary"
            aria-pressed={i === stageIndex}
            onClick={() => setStageIndex(i)}
          >
            {s.stationLabel}
            {s.isRegression ? " — REGRESSION" : ""}
          </button>
        ))}
      </div>

      <div className="ck-wsss-fallback__compare">
        <PreviewGrid values={grid.predictionGrid} kind="prediction" />
        <div
          className="ck-wsss-fallback__wipe-overlay"
          style={{ clipPath: `inset(0 ${100 - wipe}% 0 0)` }}
        >
          <PreviewGrid values={grid.errorGrid} kind="error" />
        </div>
      </div>

      <label className="ck-wsss-fallback__wipe-control">
        Prediction
        <input
          type="range"
          min={0}
          max={100}
          value={wipe}
          onChange={(event) => setWipe(Number(event.target.value))}
          aria-label="Compare prediction and error map"
        />
        Error map
      </label>

      <div className="ck-note">
        <p>
          Error-map encoding — <strong>black</strong>: correct, <strong>red</strong>:
          misclassified, <strong>white</strong>: ignore/void.
        </p>
      </div>

      {activeMetric && (
        <dl className="ck-wsss-fallback__metric">
          <dt>{activeMetric.label}</dt>
          <dd className="ck-num">
            {activeMetric.value} {activeMetric.unit}
            {activeMetric.note ? ` — ${activeMetric.note}` : ""}
          </dd>
        </dl>
      )}

      <table className="ck-table">
        <caption>Full results, Pascal VOC 2012 val</caption>
        <thead>
          <tr>
            <th scope="col">Experiment</th>
            <th scope="col">mIoU</th>
            <th scope="col">Pixel accuracy</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((m) => (
            <tr key={m.label} data-highlight={m.highlight ? "true" : undefined}>
              <th scope="row">
                {m.label}
                {m.note && <span className="ck-badge">{m.note}</span>}
              </th>
              <td className="ck-num">{m.value}</td>
              <td className="ck-num">{m.secondaryValue}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section aria-labelledby="wsss-fallback-failure">
        <h2 id="wsss-fallback-failure">Failure analysis</h2>
        <ul className="ck-prose-list">
          {project.failureAnalysis.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>

      <Link className="ck-button" to="/projects/wsss">
        Open the full case study
      </Link>
    </div>
  );
}

function PreviewGrid({
  values,
  kind,
}: {
  values: number[];
  kind: "prediction" | "error";
}) {
  return (
    <div
      className="ck-wsss-fallback__grid"
      style={{ gridTemplateColumns: `repeat(${PREVIEW_SIZE}, 1fr)` }}
      role="img"
      aria-label={kind === "prediction" ? "Prediction preview" : "Error map preview"}
    >
      {values.map((value, index) => (
        <span
          key={index}
          style={{ background: cellColor(kind, value) }}
          className="ck-wsss-fallback__cell"
        />
      ))}
    </div>
  );
}

function cellColor(kind: "prediction" | "error", value: number): string {
  if (kind === "prediction") return value === 1 ? "#dce4e6" : "#1d2732";
  return value === 1 ? "rgb(220,20,60)" : "#000000";
}
