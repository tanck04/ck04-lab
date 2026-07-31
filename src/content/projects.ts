import type { Project } from "./schema";

/**
 * SHARED FILE — main session only.
 *
 * Every value below is taken directly from https://github.com/tanck04/wsss.
 * Nothing here is inferred, rounded, softened or improved upon. Where the
 * source calls a result unresolved, it is carried through as unresolved.
 */

const WSSS_REPO = "https://github.com/tanck04/wsss";

export const WSSS: Project = {
  slug: "wsss",
  title: "Frozen DINOv2 features for weakly-supervised semantic segmentation",
  summary:
    "Pascal VOC segmentation trained from sparse seeds and image-level tags instead of dense masks, using a frozen DINOv2 backbone with lightweight trainable decoders.",
  year: "2025",
  context: "CS484 Project 8 · University of Waterloo",

  researchQuestion:
    "Dense segmentation labels are expensive; sparse seeds and image-level tags are cheap. How far can frozen foundation-model features go for semantic segmentation when only weak supervision is available, and do self-training and SAM refinement help?",

  approach: [
    "A frozen DINOv2 ViT-S/14 backbone turns each 448×448 image into a 32×32 grid of 384-dimensional patch features. The backbone never receives gradients.",
    "A lightweight decoder — either an 8K-parameter linear head or a 104K-parameter two-layer head — maps patch features to 21 class logits, which are bilinearly upsampled to image resolution.",
    "Weak supervision is simulated from the VOC masks: each class region is eroded, then roughly 5% of foreground and 0.5% of background pixels are sampled as seeds. Every other pixel is unlabeled and contributes nothing to the loss. The full mask is used only to generate seeds and to evaluate.",
    "Training signals are combined incrementally: cross-entropy over seed pixels, multi-label BCE on log-sum-exp-pooled logits against image-level tags, and a feature-aware smoothness penalty encouraging neighbouring patches with similar DINO features to agree.",
    "Two refinement stages were then tested: confidence-thresholded pseudo-labels for self-training, and SAM-based shape refinement of pseudo-label components.",
  ],

  contribution:
    "Experiments 3–5, results, ablation study, qualitative results, failure analysis, discussion and conclusion.",
  collaborators: [
    "Forrest Chen — environment setup, problem setup and supervision design, feature extraction, model architecture, Experiments 0–2.",
  ],

  tags: [
    "Computer vision",
    "Weak supervision",
    "DINOv2",
    "Segment Anything",
    "PyTorch",
  ],

  metrics: [
    {
      label: "Full mask, two-layer decoder (Exp 0b)",
      value: "0.822",
      unit: "mIoU",
      secondaryValue: "0.962",
      note: "upper bound",
      evidenceId: "results-table",
    },
    {
      label: "Seeds only, 8K-parameter linear head (Exp 1)",
      value: "0.783",
      unit: "mIoU",
      secondaryValue: "0.948",
      evidenceId: "results-table",
    },
    {
      label: "Seeds + tags, linear (Exp 2)",
      value: "0.784",
      unit: "mIoU",
      secondaryValue: "0.948",
      evidenceId: "results-table",
    },
    {
      label: "Seeds + tags, two-layer (Exp 2b)",
      value: "0.810",
      unit: "mIoU",
      secondaryValue: "0.957",
      evidenceId: "results-table",
    },
    {
      label: "+ feature-aware smoothness (Exp 3)",
      value: "0.817",
      unit: "mIoU",
      secondaryValue: "0.958",
      note: "best weakly-supervised result",
      highlight: true,
      evidenceId: "results-table",
    },
    {
      label: "+ self-training at τ = 0.80 (Exp 4)",
      value: "0.726",
      unit: "mIoU",
      secondaryValue: "0.920",
      note: "regression",
      highlight: true,
      evidenceId: "results-table",
    },
    {
      label: "+ SAM refinement (Exp 5)",
      value: "0.648",
      unit: "mIoU",
      secondaryValue: "0.880",
      note: "regression",
      highlight: true,
      evidenceId: "results-table",
    },
  ],

  failureAnalysis: [
    "Self-training reduced mIoU by 0.09. At a confidence threshold of 0.80 the pseudo-labels covered 27.8% of previously unlabeled pixels, but they propagated the teacher's own errors into the student. Confidence thresholding reduces, but does not eliminate, confidently-wrong pseudo-labels.",
    "SAM refinement reduced mIoU by a further 0.17. SAM is class-agnostic: it produces a cleaner mask boundary without correcting the semantic label underneath it, so a tidier mask over a misclassified region is still misclassified.",
    "Thin structures are consistently lost. Bicycle frames, chair legs and animal limbs are missing or over-smoothed — sparse seeds do not constrain fine boundaries, and the 32×32 patch grid caps the achievable detail.",
    "Similar adjacent regions merge, particularly in cluttered scenes where foreground texture resembles the background.",
  ],

  caveats: [
    "These numbers are not comparable to published WSSS benchmarks, which typically report 0.65–0.70 mIoU. Seeds here are sampled from the ground-truth masks of the same images, which is a substantially stronger and cleaner signal than real point or scribble annotation, or CAM-derived seeds.",
    "Evaluation is performed on masks resized to 448×448 rather than at native resolution.",
    "The image-level tag loss contributed almost nothing on its own — 0.001 mIoU over seeds alone with a linear decoder. Decoder capacity and the smoothness term account for most of the gain.",
    "Results are the best epoch out of 8, with model selection by validation mIoU. This is a small training budget.",
  ],

  links: [
    { label: "Source code on GitHub", url: WSSS_REPO, kind: "repository" },
    {
      label: "Full report (PDF, with all outputs)",
      url: `${WSSS_REPO}/blob/main/wsss_dinov2.pdf`,
      kind: "report",
    },
    {
      label: "Experiment notebook",
      url: `${WSSS_REPO}/blob/main/wsss_dinov2.ipynb`,
      kind: "notebook",
    },
  ],

  evidence: [
    {
      id: "results-table",
      source: "Results table — Pascal VOC 2012 val, 1449 images, best epoch of 8",
      url: `${WSSS_REPO}#results`,
      needsVerification: false,
    },
    {
      id: "seed-density-ablation",
      source:
        "Seed-density ablation — 1% foreground seeds scores 0.795 mIoU, 5% scores 0.783, 10% scores 0.765. More supervision monotonically hurting is a red flag; the source attributes it to a likely class-balance side effect and treats the ablation as unresolved rather than as a finding.",
      url: `${WSSS_REPO}#caveats-when-comparing-to-published-wsss-numbers`,
      needsVerification: true,
    },
  ],

  hasExhibit: false,
};

export const PROJECTS: Project[] = [WSSS];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
