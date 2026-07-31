import type { Vec3 } from "../../../contracts/camera";

/**
 * Shared world anchor for the hero plane / ring, referenced by both
 * `index.ts` (registry metadata) and `WsssExhibit.tsx` (camera framing and
 * ring placement) without a circular import between the two.
 */
export const WSSS_ANCHOR: Vec3 = { x: 0, y: 1.4, z: -7 };
