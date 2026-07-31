/**
 * Touch movement axes. Fed directly by `TouchControls` (a DOM sibling of the
 * canvas — docs/interaction-contracts.md §4 caps the facility at two
 * persistent thumb controls) rather than by attaching to the canvas itself,
 * so the virtual stick can live anywhere in the overlay layout.
 */

export interface TouchAxesHandle {
  setStick(x: number, y: number): void;
  sample(): { x: number; y: number };
  dispose(): void;
}

export function createTouchAxes(): TouchAxesHandle {
  let stickX = 0;
  let stickY = 0;

  return {
    setStick(x: number, y: number) {
      stickX = clamp(x, -1, 1);
      stickY = clamp(y, -1, 1);
    },
    sample() {
      return { x: stickX, y: stickY };
    },
    dispose() {
      stickX = 0;
      stickY = 0;
    },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
