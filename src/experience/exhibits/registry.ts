/**
 * Exhibit registry. Exactly ONE entry in slice 1 — the exhibit-isolation
 * ESLint rule (restored per docs/adr/0001) enforces that no file under
 * `src/experience/exhibits/wsss/**` imports another exhibit or the facility
 * layer, so a second entry can be added later without this file growing
 * cross-exhibit coupling.
 */

import type { ExhibitDefinition } from "../../contracts/exhibit";
import { WSSS_EXHIBIT } from "./wsss";

export const EXHIBIT_REGISTRY: ExhibitDefinition[] = [WSSS_EXHIBIT];
