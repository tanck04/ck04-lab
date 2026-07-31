import { describe, it, expect, beforeEach } from "vitest";
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  savePreferences,
  markExhibitCompleted,
} from "./preferences";

beforeEach(() => {
  window.localStorage.clear();
});

describe("preferences persistence", () => {
  it("returns defaults when nothing is stored", () => {
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it("round-trips a saved value", () => {
    savePreferences({
      muted: true,
      qualityMode: "low",
      reducedMotionOverride: true,
      completedExhibits: ["wsss"],
    });
    expect(loadPreferences()).toEqual({
      muted: true,
      qualityMode: "low",
      reducedMotionOverride: true,
      completedExhibits: ["wsss"],
    });
  });

  it("falls back safely on corrupted JSON", () => {
    window.localStorage.setItem("ck04.facility.preferences.v1", "{not json");
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it("falls back safely on a wrong-shaped value", () => {
    window.localStorage.setItem(
      "ck04.facility.preferences.v1",
      JSON.stringify({ qualityMode: "ultra", muted: "yes" }),
    );
    const prefs = loadPreferences();
    expect(prefs.qualityMode).toBe("auto");
    expect(prefs.muted).toBe(false);
  });

  it("appends a completed exhibit marker without duplicating it", () => {
    markExhibitCompleted("wsss");
    markExhibitCompleted("wsss");
    expect(loadPreferences().completedExhibits).toEqual(["wsss"]);
  });
});
