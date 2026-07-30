import type { Project } from "./schema";

/**
 * SHARED FILE — main session only.
 *
 * Every value below is taken directly from https://github.com/tanck04/wsss.
 * Nothing here is inferred, rounded, or improved upon.
 */

export const WSSS: Project = {
  slug: "wsss",
  title: "Frozen DINOv2 Features for Weakly-Supervised Semantic Segmentation",
  summary:
    "How far frozen foundation-model features go for Pascal VOC segmentation when only sparse seeds and image-level tags are available.",
  year: "2025",
  contribution:
    "Experiments 3–5, results, ablation study, qualitative results, failure analysis, discussion and conclusion.",
  collaborators: [
    "Forrest Chen — setup, supervision design, feature extraction, architecture, Experiments 0–2",
  ],
  tags: ["Computer vision", "Weak supervision", "DINOv2", "PyTorch"],
  repoUrl: "https://github.com/tanck04/wsss",
  metrics: [
    {
      label: "Full-mask upper bound (two-layer decoder)",
      value: "0.822",
      unit: "mIoU",
      evidenceId: "results-table",
    },
    {
      label: "Seeds + tags + smoothness (Exp 3)",
      value: "0.817",
      unit: "mIoU",
      evidenceId: "results-table",
    },
    {
      label: "Seeds only, 8K-parameter linear head (Exp 1)",
      value: "0.783",
      unit: "mIoU",
      evidenceId: "results-table",
    },
    {
      label: "Self-training at τ=0.80 (Exp 4)",
      value: "0.726",
      unit: "mIoU",
      evidenceId: "results-table",
    },
    {
      label: "SAM refinement (Exp 5)",
      value: "0.648",
      unit: "mIoU",
      evidenceId: "results-table",
    },
  ],
  caveats: [
    "These numbers are not comparable to published WSSS benchmarks (typically 0.65–0.70 mIoU): seeds are sampled from the ground-truth masks of the same images, a substantially cleaner signal than real point or scribble annotation.",
    "Evaluation is performed on masks resized to 448×448 rather than at native resolution.",
    "Self-training reduced mIoU by 0.09 — pseudo-labels covered 27.8% of pixels but propagated teacher errors into the student.",
    "SAM refinement reduced mIoU by a further 0.17. SAM is class-agnostic: it cleans up shapes without correcting semantic mistakes.",
    "The seed-density ablation is inverted (1% scores higher than 10%) and is treated as unresolved in the source, not as a finding.",
  ],
  evidence: [
    {
      id: "results-table",
      source: "Results table, wsss README — VOC 2012 val, 1449 images, best epoch of 8",
      url: "https://github.com/tanck04/wsss#results",
    },
    {
      id: "seed-density-ablation",
      source: "Seed-density ablation — flagged inverted and unresolved in the source",
      url: "https://github.com/tanck04/wsss#caveats-when-comparing-to-published-wsss-numbers",
      needsVerification: true,
    },
  ],
  hasExhibit: true,
};

export const PROJECTS: Project[] = [WSSS];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
