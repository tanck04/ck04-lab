/**
 * Personal details. Links marked TODO are pending user input (open question O1
 * in the approved plan) and are intentionally omitted from the shell until
 * supplied — a placeholder link is worse than no link.
 */
export const PROFILE = {
  name: "Tan Chuen Keat",
  positioning:
    "Engineer working on computer vision, systems and tooling — with an interest in what the results actually support.",
  email: "tan.chuen.keat@gmail.com",
  github: "https://github.com/tanck04",
  /** TODO(O1): resume URL and any additional contact links. */
  resumeUrl: undefined as string | undefined,
} as const;
