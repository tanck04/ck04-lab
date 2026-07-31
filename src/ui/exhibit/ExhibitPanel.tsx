import type { InputManagerLike } from "../../contracts/input";
import { useFacilityStore } from "../../state/facilityStore";
import { WsssPanel } from "./wsss/WsssPanel";
import { WsssFallback } from "./wsss/WsssFallback";

interface ExhibitPanelProps {
  input?: InputManagerLike;
}

/**
 * DOM host for the active exhibit's panel. Slice 1's registry has exactly
 * one entry, so this renders the WSSS panel directly rather than looking up
 * a component from `src/experience/exhibits/registry.ts` — that module lives
 * under `src/experience/**` and this file must not import it (the
 * `no-restricted-imports` boundary in eslint.config.js). A future
 * multi-exhibit facility would key this off a slug carried in the snapshot.
 */
export function ExhibitPanel({ input }: ExhibitPanelProps) {
  const exhibitState = useFacilityStore((s) => s.exhibitState);

  if (exhibitState === "unloaded") return null;
  if (exhibitState === "fallback") return <WsssFallback />;
  return <WsssPanel input={input} />;
}
