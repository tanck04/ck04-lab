import { describe, it, expect, beforeEach } from "vitest";
import { InputManager } from "./InputManager";

function keydown(target: EventTarget, code: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
}
function keyup(target: EventTarget, code: string) {
  target.dispatchEvent(new KeyboardEvent("keyup", { code, bubbles: true }));
}

describe("InputManager bindings", () => {
  let manager: InputManager;
  let el: HTMLDivElement;
  let detach: () => void;

  beforeEach(() => {
    manager = new InputManager();
    el = document.createElement("div");
    document.body.appendChild(el);
    detach = manager.attach(el);
  });

  it("maps WASD to move actions and reports axes", () => {
    keydown(el, "KeyW");
    keydown(el, "KeyD");
    const snapshot = manager.sample();
    expect(snapshot.axes.moveY).toBe(1);
    expect(snapshot.axes.moveX).toBe(1);
    expect(snapshot.isDown["move-forward"]).toBe(true);
  });

  it("reports pressed only on the transition frame", () => {
    keydown(el, "KeyE");
    let snapshot = manager.sample();
    expect(snapshot.pressed["interact"]).toBe(true);

    // The frame boundary is endFrame(), not sample(). sample() deliberately no
    // longer drains the buffer — it has one caller (PlayerController) while
    // consumePressed() has many, and clearing here consumed every press before
    // the interaction system ran. See InputManager.pressedBuffer.test.ts.
    manager.endFrame();

    snapshot = manager.sample();
    expect(snapshot.pressed["interact"]).toBeUndefined();
    expect(manager.isDown("interact")).toBe(true);
  });

  it("consumePressed clears the flag once", () => {
    keydown(el, "KeyE");
    expect(manager.consumePressed("interact")).toBe(true);
    expect(manager.consumePressed("interact")).toBe(false);
  });

  it("ignores repeated keydown from key-repeat", () => {
    el.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyE", repeat: true }));
    expect(manager.isDown("interact")).toBe(false);
  });

  it("clears all action state on window blur", () => {
    keydown(el, "KeyW");
    window.dispatchEvent(new Event("blur"));
    expect(manager.sample().axes.moveY).toBe(0);
  });

  it("cleans up listeners on detach", () => {
    detach();
    keydown(el, "KeyW");
    expect(manager.isDown("move-forward")).toBe(false);
  });
});

describe("InputManager scoping", () => {
  let manager: InputManager;
  let el: HTMLDivElement;

  beforeEach(() => {
    manager = new InputManager();
    el = document.createElement("div");
    document.body.appendChild(el);
    manager.attach(el);
  });

  it("is not suppressed with no active scope", () => {
    expect(manager.isSuppressed()).toBe(false);
  });

  it("freezes movement axes while a freezing scope is active", () => {
    keydown(el, "KeyW");
    expect(manager.sample().axes.moveY).toBe(1);

    keydown(el, "KeyW"); // still held
    const release = manager.pushScope("scanner", {
      label: "scanner",
      freezeMovement: true,
    });
    expect(manager.isSuppressed()).toBe(true);
    expect(manager.sample().axes.moveY).toBe(0);

    release();
    expect(manager.isSuppressed()).toBe(false);
  });

  it("remaps arrow keys to scoped actions while scoped", () => {
    const release = manager.pushScope("scanner", {
      label: "scanner",
      freezeMovement: true,
    });
    keydown(el, "ArrowRight");
    expect(manager.isDown("scoped-axis-increase")).toBe(true);
    expect(manager.isDown("move-right")).toBe(false);
    release();
  });

  it("is refcounted: movement stays frozen until every scope releases", () => {
    const releaseA = manager.pushScope("a", { label: "a", freezeMovement: true });
    const releaseB = manager.pushScope("b", { label: "b", freezeMovement: true });

    keydown(el, "KeyW");
    expect(manager.sample().axes.moveY).toBe(0);

    releaseA();
    expect(manager.isSuppressed()).toBe(true);
    expect(manager.sample().axes.moveY).toBe(0);

    releaseB();
    expect(manager.isSuppressed()).toBe(false);
  });

  it("keeps interact and cancel live even while scoped", () => {
    manager.pushScope("scanner", { label: "scanner", freezeMovement: true });
    keydown(el, "KeyE");
    expect(manager.isDown("interact")).toBe(true);
    keyup(el, "KeyE");
    keydown(el, "Escape");
    expect(manager.isDown("cancel")).toBe(true);
  });

  it("a second call to the same disposer is a no-op", () => {
    const release = manager.pushScope("scanner", {
      label: "scanner",
      freezeMovement: true,
    });
    release();
    release();
    expect(manager.isSuppressed()).toBe(false);
  });
});

describe("InputManager touch axes", () => {
  it("reports the virtual stick value set from the DOM overlay", () => {
    const manager = new InputManager();
    manager.setTouchStick(0.5, -0.5);
    const snapshot = manager.sample();
    expect(snapshot.axes.moveX).toBeCloseTo(0.5);
    expect(snapshot.axes.moveY).toBeCloseTo(-0.5);
  });
});
