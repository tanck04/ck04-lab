/**
 * InputManager — owns physical device state and turns it into `InputAction`s.
 * No React, no `three`. Player, camera and exhibit code consume only
 * `InputSnapshot`/`isDown`/`consumePressed`, never raw events
 * (docs/interaction-contracts.md §2).
 */

import type {
  InputAction,
  InputAxes,
  InputManagerLike,
  InputScopeOptions,
  InputSnapshot,
  ScopeDisposer,
} from "../contracts/input";
import { resolveAction, PREVENT_DEFAULT_CODES } from "./bindings";
import { createPointerLook } from "./pointer";
import { createTouchAxes, type TouchAxesHandle } from "./touch";

const ALL_ACTIONS: InputAction[] = [
  "move-forward",
  "move-backward",
  "move-left",
  "move-right",
  "look",
  "run",
  "interact",
  "cancel",
  "open-map",
  "open-projects",
  "toggle-audio",
  "toggle-quality",
  "pause",
  "scoped-axis-decrease",
  "scoped-axis-increase",
  "scoped-step-prev",
  "scoped-step-next",
  "scoped-toggle",
];

interface ScopeEntry {
  token: symbol;
  id: string;
  options: InputScopeOptions;
}

function emptyDownMap(): Record<InputAction, boolean> {
  const map = {} as Record<InputAction, boolean>;
  for (const action of ALL_ACTIONS) map[action] = false;
  return map;
}

export class InputManager implements InputManagerLike {
  private downCodes = new Set<string>();
  private actionDown = emptyDownMap();
  private pressedThisFrame = new Map<InputAction, boolean>();
  private scopes: ScopeEntry[] = [];
  private detachFns: (() => void)[] = [];
  private touchAxes: TouchAxesHandle = createTouchAxes();
  private pointerLook = createPointerLook();

  private get scoped(): boolean {
    return this.scopes.length > 0;
  }

  attach(target: HTMLElement | Window): () => void {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      this.handleKey(event.code, true);
      if (PREVENT_DEFAULT_CODES.has(event.code)) event.preventDefault();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      this.handleKey(event.code, false);
    };
    const onBlur = () => {
      // Focus moving away (e.g. into a form) must not leave keys stuck down —
      // docs/interaction-contracts.md §10.
      this.downCodes.clear();
      for (const action of ALL_ACTIONS) this.actionDown[action] = false;
    };

    target.addEventListener("keydown", onKeyDown as EventListener);
    target.addEventListener("keyup", onKeyUp as EventListener);
    window.addEventListener("blur", onBlur);

    this.detachFns.push(() => {
      target.removeEventListener("keydown", onKeyDown as EventListener);
      target.removeEventListener("keyup", onKeyUp as EventListener);
      window.removeEventListener("blur", onBlur);
    });

    if (target instanceof HTMLElement) {
      const detachPointer = this.pointerLook.attach(target);
      this.detachFns.push(detachPointer);
    }

    return () => this.detach();
  }

  private detach(): void {
    for (const fn of this.detachFns) fn();
    this.detachFns = [];
    this.touchAxes.dispose();
  }

  /** Called by `TouchControls`, the DOM overlay owning the virtual stick. */
  setTouchStick(x: number, y: number): void {
    this.touchAxes.setStick(x, y);
  }

  private handleKey(code: string, isDown: boolean): void {
    if (isDown) {
      if (this.downCodes.has(code)) return;
      this.downCodes.add(code);
    } else {
      this.downCodes.delete(code);
    }

    const action = resolveAction(code, this.scoped);
    if (!action) return;

    if (isDown) {
      if (!this.actionDown[action]) this.pressedThisFrame.set(action, true);
      this.actionDown[action] = true;
    } else {
      // Only clear if no other bound key for this action is still held.
      const stillHeld = [...this.downCodes].some(
        (c) => resolveAction(c, this.scoped) === action,
      );
      if (!stillHeld) this.actionDown[action] = false;
    }
  }

  sample(): InputSnapshot {
    const frozen = this.scopes.some((s) => s.options.freezeMovement);
    const touch = this.touchAxes.sample();
    const look = this.pointerLook.consumeDelta();

    const rawX =
      (this.actionDown["move-right"] ? 1 : 0) - (this.actionDown["move-left"] ? 1 : 0);
    const rawY =
      (this.actionDown["move-forward"] ? 1 : 0) -
      (this.actionDown["move-backward"] ? 1 : 0);

    const combinedX = frozen ? 0 : clamp(rawX + touch.x, -1, 1);
    const combinedY = frozen ? 0 : clamp(rawY + touch.y, -1, 1);

    const axes: InputAxes = {
      moveX: combinedX,
      moveY: combinedY,
      lookX: look.x,
      lookY: look.y,
    };

    // Read-only view. `sample()` must NOT clear this map: it is the
    // edge-trigger buffer owned by consumePressed(), and sample() has exactly
    // one caller (PlayerController) while consumePressed() has many across
    // InteractionSystem and the exhibits. Clearing here consumed every press
    // before those systems ran, which silently disabled the whole context
    // action. Draining is endFrame()'s job.
    const pressed: Partial<Record<InputAction, boolean>> = {};
    for (const [action, wasPressed] of this.pressedThisFrame) {
      if (wasPressed) pressed[action] = true;
    }

    return {
      axes,
      isDown: { ...this.actionDown },
      pressed,
      run: this.actionDown.run,
    };
  }

  consumePressed(action: InputAction): boolean {
    const value = this.pressedThisFrame.get(action) ?? false;
    this.pressedThisFrame.delete(action);
    return value;
  }

  /**
   * Drops any press no system claimed this frame.
   *
   * Must run after every consumer. `<InputFrameReset>` is mounted as the last
   * child inside the Canvas so its useFrame callback is the last default
   * priority one to run.
   *
   * Failure mode if it is ever missed is deliberately benign: an unclaimed
   * press lingers into the next frame rather than being swallowed, so the
   * symptom would be a duplicated action, not a dead control.
   */
  endFrame(): void {
    this.pressedThisFrame.clear();
  }

  isDown(action: InputAction): boolean {
    return this.actionDown[action] ?? false;
  }

  pushScope(id: string, options: InputScopeOptions): ScopeDisposer {
    const token = Symbol(id);
    const entry: ScopeEntry = { token, id, options };
    this.scopes.push(entry);

    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.scopes = this.scopes.filter((s) => s.token !== token);
    };
  }

  isSuppressed(): boolean {
    return this.scoped;
  }

  /**
   * Synthesizes an action transition. Real production entry point for
   * `TouchControls`' context button; also reused by
   * `src/platform/testBridge.ts` so simulated E2E input exercises this exact
   * path rather than bypassing it.
   */
  simulate(action: InputAction, phase: "down" | "up" | "press"): void {
    if (phase === "press") {
      this.actionDown[action] = true;
      this.pressedThisFrame.set(action, true);
      return;
    }
    if (phase === "down") {
      if (!this.actionDown[action]) this.pressedThisFrame.set(action, true);
      this.actionDown[action] = true;
      return;
    }
    this.actionDown[action] = false;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
