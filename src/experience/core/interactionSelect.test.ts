import { describe, it, expect } from "vitest";
import { selectInteractable, nearestInteractable } from "./interactionSelect";
import type { Interactable } from "../../contracts/interaction";

function make(id: string, overrides: Partial<Interactable> = {}): Interactable {
  return {
    id,
    label: id,
    actionLabel: "Inspect",
    priority: 0,
    enabled: true,
    activate: () => {},
    ...overrides,
  };
}

describe("selectInteractable", () => {
  it("returns null while a modal is open, even with other candidates present", () => {
    const result = selectInteractable({
      modalOpen: true,
      focusedInteractable: make("a"),
    });
    expect(result).toBeNull();
  });

  it("prefers the active exhibit step over everything else", () => {
    const result = selectInteractable({
      modalOpen: false,
      activeExhibitStep: make("step"),
      focusedInteractable: make("focused"),
      nearbyTrigger: make("trigger"),
      facilityNav: make("nav"),
    });
    expect(result?.id).toBe("step");
  });

  it("falls through to focused, then trigger, then facility nav", () => {
    expect(
      selectInteractable({ modalOpen: false, focusedInteractable: make("focused") })
        ?.id,
    ).toBe("focused");
    expect(
      selectInteractable({ modalOpen: false, nearbyTrigger: make("trigger") })?.id,
    ).toBe("trigger");
    expect(selectInteractable({ modalOpen: false, facilityNav: make("nav") })?.id).toBe(
      "nav",
    );
  });

  it("skips a disabled higher-priority candidate", () => {
    const result = selectInteractable({
      modalOpen: false,
      activeExhibitStep: make("step", { enabled: false }),
      focusedInteractable: make("focused"),
    });
    expect(result?.id).toBe("focused");
  });

  it("returns null when nothing is available", () => {
    expect(selectInteractable({ modalOpen: false })).toBeNull();
  });
});

describe("nearestInteractable", () => {
  it("returns the closest enabled candidate", () => {
    const result = nearestInteractable([
      make("far", { distance: 5 }),
      make("near", { distance: 1.5 }),
      make("disabled", { distance: 0.1, enabled: false }),
    ]);
    expect(result?.id).toBe("near");
  });

  it("returns undefined for an empty or all-disabled list", () => {
    expect(nearestInteractable([])).toBeUndefined();
    expect(
      nearestInteractable([make("a", { enabled: false, distance: 1 })]),
    ).toBeUndefined();
  });
});
