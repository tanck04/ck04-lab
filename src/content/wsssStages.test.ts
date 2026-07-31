import { describe, it, expect } from "vitest";
import { WSSS_STAGES } from "./wsssStages";
import { WSSS } from "./projects";
import { publishableMetrics } from "./schema";

/**
 * The exhibit renders each stage's metric by looking up `stage.metricLabel` in
 * `publishableMetrics(WSSS)`. A typo there does not fail the build — it simply
 * renders nothing, silently dropping the evidence from the exhibit. This test
 * is what makes that a hard error.
 */
describe("WSSS stage table", () => {
  const metrics = publishableMetrics(WSSS);

  it("every stage resolves to a publishable metric", () => {
    for (const stage of WSSS_STAGES) {
      const match = metrics.find((m) => m.label === stage.metricLabel);
      expect(
        match,
        `stage "${stage.id}" has no metric titled "${stage.metricLabel}"`,
      ).toBeDefined();
    }
  });

  it("gives every stage a unique id and a distinct engraved label", () => {
    const ids = WSSS_STAGES.map((s) => s.id);
    const labels = WSSS_STAGES.map((s) => s.stationLabel);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(labels).size).toBe(labels.length);
    expect(WSSS_STAGES.length).toBeGreaterThanOrEqual(4);
  });

  it("marks exactly the two regressions the source reports", () => {
    // Self-training and SAM refinement both lowered mIoU; nothing else did.
    const regressions = WSSS_STAGES.filter((s) => s.isRegression).map((s) => s.id);
    expect(regressions).toHaveLength(2);
  });

  it("never carries a metric value of its own", () => {
    // Values live in content only. A stage may name a metric, never restate it.
    for (const stage of WSSS_STAGES) {
      expect(JSON.stringify(stage)).not.toMatch(/\b0\.\d{3}\b/);
    }
  });
});
