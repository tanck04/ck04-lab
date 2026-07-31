/**
 * WSSS ring-station manifest — content data, not exhibit runtime.
 *
 * Deliberately placed under `src/content/**` rather than
 * `src/experience/exhibits/wsss/**` so both the 3D exhibit (behind the lazy
 * boundary) and `src/ui/exhibit/wsss/**` (which must work without the 3D
 * chunk ever loading) can read the same station labels without violating the
 * `no-restricted-imports` rule that blocks `src/ui/**` from importing
 * `src/experience/**`.
 *
 * Labels only — no metric literal appears in this file. Every number a
 * visitor reads is resolved from `publishableMetrics()` in
 * `src/content/projects.ts` at render time, matched to a stage by
 * `metricLabel`, which must exactly equal a `Metric.label` there.
 *
 * Five stations ship because the layers are deterministic synthetic
 * illustrations with no licence constraint (see the mandatory truth label on
 * every panel) — this resolves the exhibit brief's four-vs-five station
 * question in favour of five, one per experiment row with qualitative
 * meaning.
 */

export interface WsssStage {
  id: string;
  /** Ring station label, engraved. */
  stationLabel: string;
  /** Must exactly match a Metric.label in src/content/projects.ts. */
  metricLabel: string;
  /** True for the two stages the brief calls regressions. */
  isRegression: boolean;
}

export const WSSS_STAGES: WsssStage[] = [
  {
    id: "seed-only",
    stationLabel: "Exp 1 — seeds only",
    metricLabel: "Seeds only, 8K-parameter linear head (Exp 1)",
    isRegression: false,
  },
  {
    id: "seed-tag",
    stationLabel: "Exp 2 — + image tags",
    metricLabel: "Seeds + tags, linear (Exp 2)",
    isRegression: false,
  },
  {
    id: "smoothness",
    stationLabel: "Exp 3 — + smoothness",
    metricLabel: "+ feature-aware smoothness (Exp 3)",
    isRegression: false,
  },
  {
    id: "self-training",
    stationLabel: "Exp 4 — + self-training",
    metricLabel: "+ self-training at τ = 0.80 (Exp 4)",
    isRegression: true,
  },
  {
    id: "sam-refine",
    stationLabel: "Exp 5 — + SAM refinement",
    metricLabel: "+ SAM refinement (Exp 5)",
    isRegression: true,
  },
];

export const WSSS_DEFAULT_STAGE_INDEX = 2; // Exp 3, the best weakly-supervised result.
