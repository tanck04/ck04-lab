import { useFrame } from "@react-three/fiber";
import type { InputManagerLike } from "../../contracts/input";
import { selectInteractable } from "./interactionSelect";
import type { InteractionRegistry } from "./interactionRegistry";
import { useFacilityStore } from "../../state/facilityStore";

interface InteractionSystemProps {
  input: InputManagerLike;
  registry: InteractionRegistry;
}

/**
 * Polls the registry once per frame, applies the §5 priority selection, and
 * writes `store.prompt` ONLY when the selected interactable changes — never
 * per frame (performance-budget.md §13).
 */
export function InteractionSystem({ input, registry }: InteractionSystemProps) {
  useFrame(() => {
    const store = useFacilityStore.getState();
    const modalOpen = store.exhibitState === "detail-open";
    const candidates = registry.list();
    // Slice 1 has a single exhibit trigger, so "nearby" reduces to whatever
    // is currently registered; a future multi-exhibit facility would sort by
    // `Interactable.distance` before this call.
    const selected = selectInteractable({
      modalOpen,
      nearbyTrigger: candidates[0],
    });

    const nextPrompt = selected
      ? { id: selected.id, actionLabel: selected.actionLabel, label: selected.label }
      : null;
    const prevPrompt = store.prompt;
    const changed =
      (nextPrompt === null) !== (prevPrompt === null) ||
      (nextPrompt && prevPrompt && nextPrompt.id !== prevPrompt.id);
    if (changed) store.setPrompt(nextPrompt);

    if (selected && input.consumePressed("interact")) {
      void selected.activate();
    }
    if (selected?.cancel && input.consumePressed("cancel")) {
      selected.cancel();
    }
  });

  return null;
}
