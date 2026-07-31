import { describe, it, expect } from "vitest";
import { PROJECTS, WSSS } from "./projects";
import { findDanglingClaims, publishableMetrics, unresolvedEvidence } from "./schema";

describe("content integrity", () => {
  it("every published claim resolves to an evidence entry", () => {
    for (const project of PROJECTS) {
      expect(findDanglingClaims(project)).toEqual([]);
    }
  });

  it("excludes metrics resting on unverified evidence", () => {
    const unverified = unresolvedEvidence(WSSS);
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

  it("carries the full case-study evidence set", () => {
    for (const project of PROJECTS) {
      expect(project.researchQuestion.trim().length).toBeGreaterThan(0);
      expect(project.approach.length).toBeGreaterThan(0);
      expect(project.failureAnalysis.length).toBeGreaterThan(0);
    }
  });

  it("links to a repository and a report for every project", () => {
    for (const project of PROJECTS) {
      const kinds = project.links.map((l) => l.kind);
      expect(kinds).toContain("repository");
      expect(kinds).toContain("report");
    }
  });

  it("uses absolute https URLs for every outbound link", () => {
    for (const project of PROJECTS) {
      for (const link of project.links) {
        expect(link.url).toMatch(/^https:\/\//);
        expect(link.label.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("names collaborators whenever the work was not solo", () => {
    // WSSS is a two-author project; implying sole authorship would be a
    // misrepresentation, so the collaborator must be declared.
    expect(WSSS.collaborators?.length).toBeGreaterThan(0);
  });
});
