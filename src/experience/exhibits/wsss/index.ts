/**
 * WSSS Segmentation Reactor — ExhibitDefinition entry point.
 *
 * `Fallback` is a required field of the shared contract but is not rendered
 * from inside this module: the real non-WebGL-safe HTML equivalent is
 * `src/ui/exhibit/wsss/WsssFallback.tsx`, a plain DOM component with no
 * dependency on `three`. It is selected directly by
 * `src/ui/exhibit/ExhibitPanel.tsx` when `exhibitState` is `"fallback"`,
 * because the DOM layer is not allowed to import from `src/experience/**`
 * (the `no-restricted-imports` boundary in eslint.config.js) and because
 * fallback content is HTML that can never render inside `<Canvas>`. This
 * field exists to satisfy the shared `ExhibitDefinition` shape for a future
 * multi-exhibit registry.
 */

import type { ExhibitDefinition } from "../../../contracts/exhibit";
import { WsssExhibit } from "./WsssExhibit";
import { WSSS_ANCHOR } from "./anchor";

function NoopFallback() {
  return null;
}

export const WSSS_EXHIBIT: ExhibitDefinition = {
  id: "wsss",
  title: "WSSS Segmentation Reactor",
  wingAccent: "#6adcf5",
  position: WSSS_ANCHOR,
  triggerEnterRadius: 4.0,
  triggerExitRadius: 5.5,
  Component: WsssExhibit,
  Fallback: NoopFallback,
};
