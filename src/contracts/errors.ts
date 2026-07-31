/**
 * Error contract — TYPES ONLY. Verbatim from
 * docs/interaction-contracts.md §16.
 */

export type ExperienceErrorKind =
  "unsupported" | "network" | "asset" | "data" | "runtime" | "permission";

export interface ExperienceError {
  kind: ExperienceErrorKind;
  /** Plain-language description shown to the visitor. No stack trace. */
  message: string;
  /** True when a retry action should be offered. */
  retryable: boolean;
  /** Technical detail for the console only, never rendered. */
  detail?: unknown;
}
