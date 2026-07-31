import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Vec3 } from "../../contracts/camera";
import { distance2D } from "../facility/roomLayout";

export interface UseTriggerZoneOptions {
  getPlayerPosition: () => Vec3;
  center: Vec3;
  enterRadius: number;
  exitRadius: number;
  onEnter: () => void;
  onExit: () => void;
  /** While false, the zone never fires (e.g. exhibit already interactive). */
  enabled?: boolean;
}

/**
 * Enter/exit hysteresis trigger (docs/interaction-contracts.md §6). Fires
 * `onEnter`/`onExit` exactly once per crossing, never every frame, and never
 * while the player is clearly leaving (the exit radius is strictly larger
 * than the enter radius).
 */
export function useTriggerZone(options: UseTriggerZoneOptions): void {
  const {
    getPlayerPosition,
    center,
    enterRadius,
    exitRadius,
    onEnter,
    onExit,
    enabled = true,
  } = options;
  const inside = useRef(false);

  useFrame(() => {
    if (!enabled) return;
    const distance = distance2D(getPlayerPosition(), center);
    if (!inside.current && distance <= enterRadius) {
      inside.current = true;
      onEnter();
    } else if (inside.current && distance >= exitRadius) {
      inside.current = false;
      onExit();
    }
  });
}
