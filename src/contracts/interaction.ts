/**
 * Interaction contract — TYPES ONLY. Verbatim from
 * docs/interaction-contracts.md §5.
 */

export interface Interactable {
  id: string;
  label: string;
  actionLabel: string;
  priority: number;
  enabled: boolean;
  distance?: number;
  activate(): void | Promise<void>;
  cancel?(): void;
}

/** What the HTML prompt renders. Written to the store only on change. */
export interface InteractionPromptState {
  id: string;
  actionLabel: string;
  label: string;
}
