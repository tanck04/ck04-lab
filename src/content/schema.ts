/**
 * Content schema. Every claim the site publishes must resolve to an Evidence
 * entry — this is the mechanical enforcement of the truth rules in
 * docs/vision.md and .claude/skills/exhibit-builder/SKILL.md.
 *
 * Anything the source material flags as unresolved is marked
 * `needsVerification: true` and must be excluded from production output.
 */

export interface Evidence {
  id: string;
  /** Where the claim comes from — repo, report, README table, etc. */
  source: string;
  /** Direct link to the source, when one exists. */
  url?: string;
  /** True when the underlying source itself flags the result as unresolved. */
  needsVerification?: boolean;
}

export interface Metric {
  label: string;
  /** Pre-formatted for display, e.g. "0.817". Tabular numerals. */
  value: string;
  unit?: string;
  /** Must match an Evidence.id on the same project. */
  evidenceId: string;
}

export interface Project {
  slug: string;
  title: string;
  /** One line, plain language, no superlatives. */
  summary: string;
  year: string;
  /** Distinguishes individual work from group work. Required — never implied. */
  contribution: string;
  /** Present when the project has collaborators. */
  collaborators?: string[];
  tags: string[];
  repoUrl?: string;
  metrics: Metric[];
  /** Limitations and caveats. Published alongside the metrics, never hidden. */
  caveats: string[];
  evidence: Evidence[];
  /** True once a 3D exhibit exists for this project. */
  hasExhibit: boolean;
}

/** Resolves an evidence entry, or undefined when the id is dangling. */
export function findEvidence(
  project: Project,
  evidenceId: string,
): Evidence | undefined {
  return project.evidence.find((e) => e.id === evidenceId);
}

/**
 * Returns the ids of every metric whose evidence is missing. A non-empty result
 * is a build failure — see scripts/check-content-claims.ts (added in slice 1).
 */
export function findDanglingClaims(project: Project): string[] {
  return project.metrics
    .filter((m) => !findEvidence(project, m.evidenceId))
    .map((m) => m.label);
}

/** Metrics safe to publish — excludes anything resting on unverified evidence. */
export function publishableMetrics(project: Project): Metric[] {
  return project.metrics.filter((m) => {
    const evidence = findEvidence(project, m.evidenceId);
    return evidence !== undefined && evidence.needsVerification !== true;
  });
}
