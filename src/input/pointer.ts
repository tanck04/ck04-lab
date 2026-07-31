/**
 * Pointer-drag look. Pointer lock is deliberately not used
 * (docs/interaction-contracts.md §4: "Do not require pointer lock for the
 * portfolio shell or normal project pages" — the facility follows the same
 * spirit so a stray click never traps the cursor). Look input only
 * accumulates while a pointer button is held on the canvas.
 */

export interface PointerLookHandle {
  attach(target: HTMLElement): () => void;
  /** Returns the accumulated delta since the last call and resets it. */
  consumeDelta(): { x: number; y: number };
}

export function createPointerLook(): PointerLookHandle {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let accumX = 0;
  let accumY = 0;

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    (event.currentTarget as HTMLElement)?.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragging) return;
    accumX += event.clientX - lastX;
    accumY += event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
  }

  function onPointerUp(): void {
    dragging = false;
  }

  return {
    attach(target: HTMLElement) {
      target.addEventListener("pointerdown", onPointerDown);
      target.addEventListener("pointermove", onPointerMove);
      target.addEventListener("pointerup", onPointerUp);
      target.addEventListener("pointercancel", onPointerUp);
      target.addEventListener("pointerleave", onPointerUp);
      return () => {
        target.removeEventListener("pointerdown", onPointerDown);
        target.removeEventListener("pointermove", onPointerMove);
        target.removeEventListener("pointerup", onPointerUp);
        target.removeEventListener("pointercancel", onPointerUp);
        target.removeEventListener("pointerleave", onPointerUp);
        dragging = false;
      };
    },
    consumeDelta() {
      const delta = { x: accumX, y: accumY };
      accumX = 0;
      accumY = 0;
      return delta;
    },
  };
}
