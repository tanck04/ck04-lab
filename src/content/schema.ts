/**
 * Content schema. Every claim the site publishes must resolve to an Evidence
 * entry — this is the mechanical enforcement of the truth rules in
 * docs/vision.md §5.5 and .claude/skills/exhibit-builder/SKILL.md.
 *
 * Anything the source material itself flags as unresolved is marked
 * `needsVerification: true` and must never be published as a finding.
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
  /** Pre-formatted for display, e.g. "0.817". Rendered with tabular numerals. */
  value: string;
  unit?: string;
  /** Optional second measure shown beside the primary one. */
  secondaryValue?: string;
  secondaryUnit?: string;
  /** Short qualifier, e.g. "upper bound" or "regression". Never colour alone. */
  note?: string;
  /** Draws the eye to the rows that carry the argument. */
  highlight?: boolean;
  /** Must match an Evidence.id on the same project. */
  evidenceId: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  /** Describes the artifact type so the link text is never bare. */
  kind: "repository" | "report" | "notebook" | "other";
}

export interface Project {
  slug: string;
  title: string;
  /** One line, plain language, no superlatives. */
  summary: string;
  year: string;
  /** Short course/context line, e.g. "CS484 Project 8". */
  context?: string;
  /** The question the work set out to answer. */
  researchQuestion: string;
  /** How the work was done — ordered, plain prose. */
  approach: string[];
  /** Distinguishes individual work from group work. Required — never implied. */
  contribution: string;
  /** Present when the project has collaborators. */
  collaborators?: string[];
  tags: string[];
  metrics: Metric[];
  /** What went wrong and why. Treated as evidence of maturity, not hidden. */
  failureAnalysis: string[];
  /** Limitations and caveats. Published alongside the metrics, never hidden. */
  caveats: string[];
  links: ProjectLink[];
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
 * Returns the labels of every metric whose evidence is missing. A non-empty
 * result is a content bug and is asserted against in the unit tests.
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

/** Evidence the source flags as unresolved. Shown as open questions, not results. */
export function unresolvedEvidence(project: Project): Evidence[] {
  return project.evidence.filter((e) => e.needsVerification === true);
}
