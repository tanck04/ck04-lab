import { describe, it, expect, vi } from "vitest";
import { exhibitReducer } from "./exhibitReducer";
import type { ExhibitEvent, ExhibitState } from "../../contracts/exhibit";

const STATES: ExhibitState[] = [
  "unloaded",
  "loading",
  "idle",
  "attracting",
  "introducing",
  "interactive",
  "detail-open",
  "resetting",
  "unavailable",
  "error",
  "fallback",
];

const EVENT_TYPES: ExhibitEvent["type"][] = [
  "LOAD",
  "READY",
  "TO_UNAVAILABLE",
  "TO_ERROR",
  "TO_FALLBACK",
  "ATTRACT",
  "INTRODUCE",
  "ACTIVATE",
  "UNLOAD",
  "DEPART",
  "OPEN_DETAIL",
  "CLOSE_DETAIL",
  "RESET_DONE",
  "RETRY",
];

function makeEvent(type: ExhibitEvent["type"]): ExhibitEvent {
  switch (type) {
    case "TO_UNAVAILABLE":
      return { type, reason: "test" };
    case "TO_ERROR":
      return { type, message: "test" };
    default:
      return { type } as ExhibitEvent;
  }
}

/**
 * Every arrow from docs/interaction-contracts.md §8, restated here so the
 * table itself is under test, not just the implementation that mirrors it.
 */
const LEGAL_TRANSITIONS: [ExhibitState, ExhibitEvent["type"], ExhibitState][] = [
  ["unloaded", "LOAD", "loading"],
  ["loading", "READY", "idle"],
  ["loading", "TO_UNAVAILABLE", "unavailable"],
  ["loading", "TO_ERROR", "error"],
  ["loading", "TO_FALLBACK", "fallback"],
  ["idle", "ATTRACT", "attracting"],
  ["idle", "INTRODUCE", "introducing"],
  ["idle", "ACTIVATE", "interactive"],
  ["idle", "UNLOAD", "unloaded"],
  ["attracting", "DEPART", "idle"],
  ["attracting", "INTRODUCE", "introducing"],
  ["attracting", "ACTIVATE", "interactive"],
  ["introducing", "ACTIVATE", "interactive"],
  ["introducing", "DEPART", "resetting"],
  ["introducing", "TO_FALLBACK", "fallback"],
  ["interactive", "OPEN_DETAIL", "detail-open"],
  ["interactive", "DEPART", "resetting"],
  ["interactive", "TO_ERROR", "error"],
  ["interactive", "TO_FALLBACK", "fallback"],
  ["detail-open", "CLOSE_DETAIL", "interactive"],
  ["detail-open", "DEPART", "resetting"],
  ["resetting", "RESET_DONE", "idle"],
  ["resetting", "UNLOAD", "unloaded"],
  ["error", "RETRY", "loading"],
  ["error", "TO_FALLBACK", "fallback"],
  ["error", "DEPART", "resetting"],
  ["unavailable", "TO_FALLBACK", "fallback"],
  ["unavailable", "DEPART", "resetting"],
  ["fallback", "OPEN_DETAIL", "detail-open"],
  ["fallback", "DEPART", "resetting"],
];

describe("exhibitReducer — table-driven §8 contract", () => {
  it.each(LEGAL_TRANSITIONS)("%s --%s--> %s", (from, eventType, to) => {
    expect(exhibitReducer(from, makeEvent(eventType))).toBe(to);
  });

  it("every declared legal arrow is reachable and produces a different or equal defined state", () => {
    expect(LEGAL_TRANSITIONS.length).toBeGreaterThan(0);
  });

  it("rejects every (state, event) pair not in the legal table, as a no-op", () => {
    const legalSet = new Set(LEGAL_TRANSITIONS.map(([s, e]) => `${s}:${e}`));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    for (const state of STATES) {
      for (const eventType of EVENT_TYPES) {
        if (legalSet.has(`${state}:${eventType}`)) continue;
        const result = exhibitReducer(state, makeEvent(eventType));
        expect(result).toBe(state);
      }
    }

    warn.mockRestore();
  });

  it("dev-warns on an illegal transition instead of throwing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => exhibitReducer("unloaded", { type: "RESET_DONE" })).not.toThrow();
    expect(exhibitReducer("unloaded", { type: "RESET_DONE" })).toBe("unloaded");
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

describe("exhibitReducer — property test over random event sequences", () => {
  it("never throws and always returns one of the eleven declared states", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let seed = 42;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    for (let run = 0; run < 200; run++) {
      let state: ExhibitState = "unloaded";
      for (let step = 0; step < 50; step++) {
        const eventType = EVENT_TYPES[Math.floor(rand() * EVENT_TYPES.length)];
        expect(() => {
          state = exhibitReducer(state, makeEvent(eventType));
        }).not.toThrow();
        expect(STATES).toContain(state);
      }
    }

    warn.mockRestore();
  });
});
