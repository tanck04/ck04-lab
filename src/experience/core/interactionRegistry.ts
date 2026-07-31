import type { Interactable } from "../../contracts/interaction";

export interface InteractionRegistry {
  register(interactable: Interactable): () => void;
  list(): Interactable[];
}

/**
 * Owned and created once by ExperienceRoot, threaded to ExhibitHost and
 * InteractionSystem.
 *
 * Lives in its own module rather than beside the component: a file that
 * exports both a component and a factory breaks React Fast Refresh, and this
 * factory is consumed by non-component code.
 */
export function createInteractionRegistry(): InteractionRegistry {
  const items = new Map<string, Interactable>();
  return {
    register(interactable) {
      items.set(interactable.id, interactable);
      return () => {
        items.delete(interactable.id);
      };
    },
    list() {
      return [...items.values()];
    },
  };
}
