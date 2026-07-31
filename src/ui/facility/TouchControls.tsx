import { useRef } from "react";
import type { InputManagerLike } from "../../contracts/input";

interface TouchControlsProps {
  input: InputManagerLike;
}

const STICK_RADIUS = 44;

/**
 * At most two persistent thumb controls (interaction-contracts.md §4): a
 * virtual movement stick and one context/interact button. Visible only on
 * coarse-pointer viewports via CSS (`ck-touch-controls`), so desktop users
 * never see them. The stage stepper for a grabbed exhibit is a separate,
 * non-persistent control rendered by `ExhibitPanel` only while grabbed.
 */
export function TouchControls({ input }: TouchControlsProps) {
  const stickOrigin = useRef<{ x: number; y: number } | null>(null);
  const activePointerId = useRef<number | null>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  const handleStickDown = (event: React.PointerEvent<HTMLDivElement>) => {
    activePointerId.current = event.pointerId;
    stickOrigin.current = { x: event.clientX, y: event.clientY };
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  };

  const handleStickMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== event.pointerId || !stickOrigin.current) return;
    const dx = event.clientX - stickOrigin.current.x;
    const dy = event.clientY - stickOrigin.current.y;
    const clampedX = Math.max(-STICK_RADIUS, Math.min(STICK_RADIUS, dx));
    const clampedY = Math.max(-STICK_RADIUS, Math.min(STICK_RADIUS, dy));
    input.setTouchStick(clampedX / STICK_RADIUS, -clampedY / STICK_RADIUS);
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(${clampedX}px, ${clampedY}px)`;
    }
  };

  const releaseStick = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== event.pointerId) return;
    activePointerId.current = null;
    stickOrigin.current = null;
    input.setTouchStick(0, 0);
    if (knobRef.current) knobRef.current.style.transform = "translate(0, 0)";
  };

  return (
    <div className="ck-touch-controls">
      <div
        className="ck-touch-stick"
        aria-hidden="true"
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={releaseStick}
        onPointerCancel={releaseStick}
      >
        <div ref={knobRef} className="ck-touch-stick__knob" />
      </div>
      <button
        type="button"
        className="ck-touch-context"
        aria-label="Interact"
        onPointerDown={() => input.simulate("interact", "down")}
        onPointerUp={() => input.simulate("interact", "up")}
        onPointerCancel={() => input.simulate("interact", "up")}
      >
        E
      </button>
    </div>
  );
}
