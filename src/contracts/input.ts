/**
 * Input contract — TYPES ONLY. No runtime code, no `three` import.
 *
 * `InputAction` is named by intent (docs/interaction-contracts.md §2, §3), not
 * by device or key code. The thirteen facility-wide actions come verbatim from
 * §3. The five `scoped-*` actions are the contract extension requested by
 * docs/exhibits/wsss.md §5 — renamed from the brief's `exhibit-*` proposal to
 * `scoped-*` because the binding is global infrastructure owned by whichever
 * system currently holds the input scope (an exhibit today, a future modal or
 * puzzle later), not a WSSS-specific concept.
 */
export type InputAction =
  | "move-forward"
  | "move-backward"
  | "move-left"
  | "move-right"
  | "look"
  | "run"
  | "interact"
  | "cancel"
  | "open-map"
  | "open-projects"
  | "toggle-audio"
  | "toggle-quality"
  | "pause"
  | "scoped-axis-decrease"
  | "scoped-axis-increase"
  | "scoped-step-prev"
  | "scoped-step-next"
  | "scoped-toggle";

/** Continuous per-frame axis state, sampled once per frame by the controller. */
export interface InputAxes {
  /** -1..1, camera-relative strafe. Positive is right. */
  moveX: number;
  /** -1..1, camera-relative forward/back. Positive is forward. */
  moveY: number;
  /** Pointer look delta since the last sample, in device pixels. */
  lookX: number;
  lookY: number;
}

/** A single immutable snapshot handed to pure step functions each frame. */
export interface InputSnapshot {
  axes: InputAxes;
  /** True while the action's binding is physically held down. */
  isDown: Record<InputAction, boolean>;
  /** True only on the frame the action transitioned from up to down. */
  pressed: Partial<Record<InputAction, boolean>>;
  run: boolean;
}

/** Options for a scope pushed onto the InputManager's scope stack. */
export interface InputScopeOptions {
  /** Human-readable id for debugging and the E2E bridge. */
  label: string;
  /** When true, movement axes decay to zero and are ignored while active. */
  freezeMovement: boolean;
}

/** Disposer returned by `pushScope`. Calling it is the only way to release. */
export type ScopeDisposer = () => void;

export interface InputManagerLike {
  attach(target: HTMLElement | Window): () => void;
  sample(): InputSnapshot;
  consumePressed(action: InputAction): boolean;
  /**
   * Drops presses no system consumed this frame. Must be called once per
   * frame, after every consumer. See InputManager.endFrame().
   */
  endFrame(): void;
  isDown(action: InputAction): boolean;
  pushScope(id: string, options: InputScopeOptions): ScopeDisposer;
  isSuppressed(): boolean;
  /** Sets the virtual movement stick from the DOM touch overlay. */
  setTouchStick(x: number, y: number): void;
  /**
   * Synthesizes an action transition through the same code path a physical
   * device would use. A real production entry point (the touch context
   * button calls it directly), also reused by the E2E bridge so simulated
   * input exercises the real InputManager rather than bypassing it.
   */
  simulate(action: InputAction, phase: "down" | "up" | "press"): void;
}
