/**
 * Pure selection of which interactable currently owns the shared context
 * action, per docs/interaction-contracts.md §5's priority order:
 *
 *   1. open modal or panel
 *   2. active exhibit step
 *   3. focused nearby interactable
 *   4. nearby exhibit trigger
 *   5. facility navigation object
 *
 * `SelectionInput` models each tier as an optional candidate rather than a
 * free-form priority number, so a caller cannot accidentally invent a sixth
 * tier or bypass the ordering.
 */

import type { Interactable } from "../../contracts/interaction";

export interface SelectionInput {
  modalOpen: boolean;
  activeExhibitStep?: Interactable;
  focusedInteractable?: Interactable;
  nearbyTrigger?: Interactable;
  facilityNav?: Interactable;
}

/**
 * Returns the single interactable that should own the prompt, or `null` when
 * nothing is available. Never returns more than one — the contract forbids
 * competing prompts.
 */
export function selectInteractable(input: SelectionInput): Interactable | null {
  if (input.modalOpen) return null; // a panel is open; 3D input does not continue behind it.
  const candidates = [
    input.activeExhibitStep,
    input.focusedInteractable,
    input.nearbyTrigger,
    input.facilityNav,
  ];
  for (const candidate of candidates) {
    if (candidate && candidate.enabled) return candidate;
  }
  return null;
}

/** Picks the closest enabled interactable from a set of nearby candidates. */
export function nearestInteractable(
  candidates: Interactable[],
): Interactable | undefined {
  let best: Interactable | undefined;
  for (const candidate of candidates) {
    if (!candidate.enabled) continue;
    if (candidate.distance === undefined) continue;
    if (!best || (best.distance ?? Infinity) > candidate.distance) best = candidate;
  }
  return best;
}
