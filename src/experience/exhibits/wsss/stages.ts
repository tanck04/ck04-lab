/**
 * Re-exports the shared station manifest. Moved to `src/content/wsssStages.ts`
 * so `src/ui/exhibit/wsss/**` can read the same labels without importing
 * anything under `src/experience/**` — see that file for the full rationale.
 * Kept here too so every module inside this exhibit can import from its own
 * directory, per the module-ownership convention.
 */
export {
  WSSS_STAGES,
  WSSS_DEFAULT_STAGE_INDEX,
  type WsssStage,
} from "../../../content/wsssStages";
