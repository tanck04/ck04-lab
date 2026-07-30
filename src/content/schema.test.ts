import { describe, it, expect } from "vitest";
import { PROJECTS, WSSS } from "./projects";
import { findDanglingClaims, publishableMetrics } from "./schema";

describe("content integrity", () => {
  it("every published claim resolves to an evidence entry", () => {
    for (const project of PROJECTS) {
      expect(findDanglingClaims(project)).toEqual([]);
    }
  });

  it("excludes metrics resting on unverified evidence", () => {
    const unverified = WSSS.evidence.filter((e) => e.needsVerification);
    expect(unverified.length).toBeGreaterThan(0);

    const publishedIds = publishableMetrics(WSSS).map((m) => m.evidenceId);
    for (const evidence of unverified) {
      expect(publishedIds).not.toContain(evidence.id);
    }
  });

  it("states an individual contribution for every project", () => {
    for (const project of PROJECTS) {
      expect(project.contribution.trim().length).toBeGreaterThan(0);
    }
  });

  it("publishes caveats alongside metrics", () => {
    for (const project of PROJECTS) {
      if (project.metrics.length > 0) {
        expect(project.caveats.length).toBeGreaterThan(0);
      }
    }
  });
});
