/**
 * Pure exhibit state machine — docs/interaction-contracts.md §7-§8.
 * Illegal transitions return the state unchanged and dev-warn; they never
 * throw, so a runaway sequence of events can never crash the exhibit.
 */

import type { ExhibitEvent, ExhibitState } from "../../contracts/exhibit";

type Transitions = Partial<Record<ExhibitEvent["type"], ExhibitState>>;

/**
 * One entry per state the state machine can be in. Every arrow in
 * interaction-contracts.md §8 appears exactly once. `unloading` targets in
 * the source table are collapsed to `unloaded` — see the documented
 * exception at the top of src/contracts/exhibit.ts.
 */
const TABLE: Record<ExhibitState, Transitions> = {
  unloaded: {
    LOAD: "loading",
  },
  loading: {
    READY: "idle",
    TO_UNAVAILABLE: "unavailable",
    TO_ERROR: "error",
    TO_FALLBACK: "fallback",
  },
  idle: {
    ATTRACT: "attracting",
    INTRODUCE: "introducing",
    ACTIVATE: "interactive",
    UNLOAD: "unloaded",
  },
  attracting: {
    DEPART: "idle",
    INTRODUCE: "introducing",
    ACTIVATE: "interactive",
  },
  introducing: {
    ACTIVATE: "interactive",
    DEPART: "resetting",
    TO_FALLBACK: "fallback",
  },
  interactive: {
    OPEN_DETAIL: "detail-open",
    DEPART: "resetting",
    TO_ERROR: "error",
    TO_FALLBACK: "fallback",
  },
  "detail-open": {
    CLOSE_DETAIL: "interactive",
    DEPART: "resetting",
  },
  resetting: {
    RESET_DONE: "idle",
    UNLOAD: "unloaded",
  },
  unavailable: {
    TO_FALLBACK: "fallback",
    DEPART: "resetting",
  },
  error: {
    RETRY: "loading",
    TO_FALLBACK: "fallback",
    DEPART: "resetting",
  },
  fallback: {
    OPEN_DETAIL: "detail-open",
    DEPART: "resetting",
  },
};

export function exhibitReducer(state: ExhibitState, event: ExhibitEvent): ExhibitState {
  const next = TABLE[state]?.[event.type];
  if (!next) {
    if (import.meta.env?.DEV) {
      console.warn(
        `[exhibitReducer] illegal transition: ${event.type} from "${state}" — ignored`,
      );
    }
    return state;
  }
  return next;
}

export function isTerminalRecoveryState(state: ExhibitState): boolean {
  return state === "error" || state === "unavailable" || state === "fallback";
}
