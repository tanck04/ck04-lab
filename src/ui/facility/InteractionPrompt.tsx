import { useFacilityStore } from "../../state/facilityStore";

/**
 * Real DOM prompt (interaction-contracts.md §5): "E  Inspect experiment".
 * Only ever shows the single selected interactable — never competing
 * prompts — and is exposed to assistive technology via `aria-live`.
 */
export function InteractionPrompt() {
  const prompt = useFacilityStore((s) => s.prompt);

  return (
    <div className="ck-interaction-prompt" role="status" aria-live="polite">
      {prompt && (
        <span>
          <kbd>{keyLabelFor(prompt.actionLabel)}</kbd> {prompt.actionLabel}
        </span>
      )}
    </div>
  );
}

function keyLabelFor(_actionLabel: string): string {
  return "E";
}
