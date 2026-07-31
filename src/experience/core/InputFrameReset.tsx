import { useFrame } from "@react-three/fiber";
import type { InputManagerLike } from "../../contracts/input";

interface InputFrameResetProps {
  input: InputManagerLike;
}

/**
 * Drains the input edge-trigger buffer at the end of every frame.
 *
 * MUST stay the LAST child inside the Canvas. React Three Fiber runs
 * default-priority `useFrame` callbacks in mount order, so being last is what
 * guarantees every consumer — PlayerController, InteractionSystem, the active
 * exhibit — has already had its chance to claim a press.
 *
 * A positive `renderPriority` would express "run last" more directly, but in
 * R3F any non-zero priority disables automatic rendering and makes the scene
 * responsible for its own `gl.render` call. Mount order is the cheaper
 * guarantee here.
 *
 * Historical note: this component exists because `sample()` used to clear the
 * buffer itself. Since PlayerController samples first, that consumed every
 * press before the interaction system ran and the context action never fired.
 */
export function InputFrameReset({ input }: InputFrameResetProps) {
  useFrame(() => {
    input.endFrame();
  });

  return null;
}
