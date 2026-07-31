import { describe, it, expect } from "vitest";
import {
  moveScannerContinuous,
  stepScannerFine,
  dragScannerTo,
  stepStage,
  toggleSwap,
  updateSeen,
  leftLayer,
  rightLayer,
  createInitialScannerState,
} from "./scannerModel";
import { WSSS_STAGES, WSSS_DEFAULT_STAGE_INDEX } from "./stages";

describe("scannerModel — continuous movement", () => {
  it("moves proportionally to axis input and dt, clamped to [0,1]", () => {
    expect(moveScannerContinuous(0, 1, 1, 0.5)).toBeCloseTo(0.5);
    expect(moveScannerContinuous(0.9, 1, 1, 0.5)).toBe(1);
    expect(moveScannerContinuous(0.1, -1, 1, 0.5)).toBe(0);
  });

  it("zero axis input leaves the position unchanged", () => {
    expect(moveScannerContinuous(0.42, 0, 1)).toBeCloseTo(0.42);
  });
});

describe("scannerModel — fine stepping", () => {
  it("steps by exactly 1% and clamps", () => {
    expect(stepScannerFine(0.5, 1)).toBeCloseTo(0.51);
    expect(stepScannerFine(0.5, -1)).toBeCloseTo(0.49);
    expect(stepScannerFine(1, 1)).toBe(1);
    expect(stepScannerFine(0, -1)).toBe(0);
  });
});

describe("scannerModel — drag", () => {
  it("clamps an out-of-range fraction", () => {
    expect(dragScannerTo(-0.2)).toBe(0);
    expect(dragScannerTo(1.4)).toBe(1);
    expect(dragScannerTo(0.33)).toBeCloseTo(0.33);
  });
});

describe("scannerModel — stage stepping", () => {
  it("does not go below 0 or above stageCount-1", () => {
    expect(stepStage(0, -1, 5)).toBe(0);
    expect(stepStage(4, 1, 5)).toBe(4);
    expect(stepStage(2, 1, 5)).toBe(3);
  });
});

describe("scannerModel — swap and layers", () => {
  it("toggles and inverts left/right layer assignment", () => {
    expect(toggleSwap(false)).toBe(true);
    expect(leftLayer(false)).toBe("prediction");
    expect(rightLayer(false)).toBe("error");
    expect(leftLayer(true)).toBe("error");
    expect(rightLayer(true)).toBe("prediction");
  });
});

describe("scannerModel — seen flag", () => {
  it("only becomes true on a regression stage past 25% travel", () => {
    expect(updateSeen(false, false, 0.9)).toBe(false);
    expect(updateSeen(false, true, 0.1)).toBe(false);
    expect(updateSeen(false, true, 0.26)).toBe(true);
  });

  it("is sticky once true", () => {
    expect(updateSeen(true, false, 0)).toBe(true);
  });
});

describe("scannerModel — initial state matches the default stage", () => {
  it("defaults to the smoothness stage (best weakly-supervised result)", () => {
    const state = createInitialScannerState(WSSS_DEFAULT_STAGE_INDEX);
    expect(WSSS_STAGES[state.stageIndex].id).toBe("smoothness");
    expect(state.position).toBe(0);
  });
});
