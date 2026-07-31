/**
 * Device bindings map physical keys to `InputAction`s
 * (docs/interaction-contracts.md §3-§4). Exhibit and player code never reads
 * a raw `KeyboardEvent.code`.
 *
 * Each binding may declare a `scoped` action. While the InputManager has at
 * least one active scope on its stack, the scoped action is reported instead
 * of the default one — this is how the same physical arrow keys drive
 * movement normally but drive a grabbed exhibit's scanner
 * (`scoped-axis-decrease`/`scoped-axis-increase`) once a scope claims input,
 * without any exhibit inventing raw key handling.
 */

import type { InputAction } from "../contracts/input";

export interface KeyBinding {
  default?: InputAction;
  scoped?: InputAction;
}

export const KEY_BINDINGS: Record<string, KeyBinding> = {
  KeyW: { default: "move-forward" },
  ArrowUp: { default: "move-forward" },
  KeyS: { default: "move-backward" },
  ArrowDown: { default: "move-backward" },
  KeyA: { default: "move-left" },
  ArrowLeft: { default: "move-left", scoped: "scoped-axis-decrease" },
  KeyD: { default: "move-right" },
  ArrowRight: { default: "move-right", scoped: "scoped-axis-increase" },
  ShiftLeft: { default: "run" },
  ShiftRight: { default: "run" },
  KeyE: { default: "interact" },
  Enter: { default: "interact" },
  Escape: { default: "cancel" },
  KeyM: { default: "open-map" },
  KeyP: { default: "open-projects" },
  BracketLeft: { scoped: "scoped-step-prev" },
  BracketRight: { scoped: "scoped-step-next" },
  Space: { scoped: "scoped-toggle" },
};

/** Keys whose default browser behaviour (scroll, form focus) must be blocked. */
export const PREVENT_DEFAULT_CODES = new Set(
  Object.keys(KEY_BINDINGS).concat(["Space", "ArrowUp", "ArrowDown"]),
);

/**
 * These actions stay live even while a scope holds input — a scope borrows
 * movement and scoped axes, never the shared context action or the escape
 * hatch (docs/interaction-contracts.md §5, §10).
 */
const ALWAYS_ACTIVE: ReadonlySet<InputAction> = new Set<InputAction>([
  "interact",
  "cancel",
  "pause",
]);

export function resolveAction(code: string, scoped: boolean): InputAction | undefined {
  const binding = KEY_BINDINGS[code];
  if (!binding) return undefined;
  if (scoped && binding.scoped) return binding.scoped;
  if (binding.default && ALWAYS_ACTIVE.has(binding.default)) return binding.default;
  if (!scoped) return binding.default;
  // Scoped, no scoped mapping, and not an always-active action: inert while
  // scoped so a grabbed exhibit does not also drive player movement.
  return undefined;
}
