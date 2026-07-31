import { describe, it, expect } from "vitest";
import { InputManager } from "./InputManager";

/**
 * REGRESSION GUARD — edge-triggered actions must survive `sample()`.
 *
 * FIXED. Kept as a permanent guard because the failure mode was silent: every
 * control still "worked" except the one shared context action, and no existing
 * test caught it.
 *
 * `sample()` drains `pressedThisFrame` for its own snapshot and then clears the
 * whole map. `consumePressed()` reads that same map. Both are called once per
 * frame, by different systems:
 *
 *   ExperienceRoot.tsx:132  <PlayerController>   → input.sample()
 *   ExperienceRoot.tsx:140  <InteractionSystem>  → input.consumePressed("interact")
 *
 * R3F runs useFrame callbacks in registration order, so the player always
 * samples first and the interaction system never sees the press. The observable
 * symptom is that E/Enter never activates the WSSS exhibit: the state machine
 * stays in `attracting` forever.
 *
 * Movement is unaffected because it reads level-triggered `axes`/`isDown`
 * rather than the one-shot `pressed` set.
 *
 * The fix: `sample()` no longer clears the buffer it does not own.
 * `endFrame()` drains it, driven by `<InputFrameReset>` mounted last inside
 * the Canvas so every consumer has already run.
 */
describe("InputManager — pressed-flag race between sample() and consumePressed()", () => {
  function pressInteract(manager: InputManager) {
    // Route through the public simulate() surface rather than raw DOM events,
    // so the test does not depend on an attached element.
    manager.simulate("interact", "press");
  }

  it("consumePressed still sees a press that happened before sample()", () => {
    const manager = new InputManager();
    pressInteract(manager);

    manager.sample(); // PlayerController runs first, every frame

    expect(
      manager.consumePressed("interact"),
      "the interaction system reads this after the player has sampled",
    ).toBe(true);
  });

  it("endFrame drops a press nobody consumed", () => {
    const manager = new InputManager();
    pressInteract(manager);

    manager.sample();
    manager.endFrame();

    expect(
      manager.consumePressed("interact"),
      "an unclaimed press must not leak into the next frame",
    ).toBe(false);
  });

  it("a press is consumable exactly once", () => {
    const manager = new InputManager();
    pressInteract(manager);

    expect(manager.consumePressed("interact")).toBe(true);
    expect(
      manager.consumePressed("interact"),
      "a second consumer must not receive the same press",
    ).toBe(false);
  });

  it("consumePressed sees the press when it reads first", () => {
    const manager = new InputManager();
    pressInteract(manager);

    expect(manager.consumePressed("interact")).toBe(true);
  });

  it("sample() reports the press in its own snapshot", () => {
    const manager = new InputManager();
    pressInteract(manager);

    // Proves the press was registered correctly — the binding and simulate()
    // path are fine; only the shared one-shot storage is at fault.
    expect(manager.sample().pressed.interact).toBe(true);
  });
});
