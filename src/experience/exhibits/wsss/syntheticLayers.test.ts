import { describe, it, expect } from "vitest";
import {
  generateSyntheticLayer,
  hashLayer,
  countMisclassified,
} from "./syntheticLayers";
import { WSSS_STAGES } from "./stages";

describe("generateSyntheticLayer — determinism", () => {
  it("produces a byte-identical hash for the same seed and stage", () => {
    const a = generateSyntheticLayer(42, 2);
    const b = generateSyntheticLayer(42, 2);
    expect(hashLayer(a)).toBe(hashLayer(b));
    expect(a.errorGrid).toEqual(b.errorGrid);
    expect(a.predictionGrid).toEqual(b.predictionGrid);
  });

  it("produces different output for different stages of the same seed", () => {
    const seedOnly = generateSyntheticLayer(42, 0);
    const smoothness = generateSyntheticLayer(42, 2);
    expect(hashLayer(seedOnly)).not.toBe(hashLayer(smoothness));
  });

  it("produces different output for different seeds", () => {
    const a = generateSyntheticLayer(1, 0);
    const b = generateSyntheticLayer(2, 0);
    expect(hashLayer(a)).not.toBe(hashLayer(b));
  });
});

describe("generateSyntheticLayer — the thesis: refinement visibly worsens error", () => {
  it("shows more misclassified area at self-training than at smoothness", () => {
    const smoothnessIndex = WSSS_STAGES.findIndex((s) => s.id === "smoothness");
    const selfTrainingIndex = WSSS_STAGES.findIndex((s) => s.id === "self-training");
    const smoothness = generateSyntheticLayer(7, smoothnessIndex);
    const selfTraining = generateSyntheticLayer(7, selfTrainingIndex);
    expect(countMisclassified(selfTraining)).toBeGreaterThan(
      countMisclassified(smoothness),
    );
  });

  it("shows the SAM stage with the most misclassified area of all five", () => {
    const counts = WSSS_STAGES.map((_, i) =>
      countMisclassified(generateSyntheticLayer(7, i)),
    );
    const samIndex = WSSS_STAGES.findIndex((s) => s.id === "sam-refine");
    expect(counts[samIndex]).toBe(Math.max(...counts));
  });
});

describe("generateSyntheticLayer — encoding", () => {
  it("only ever emits the three documented error codes", () => {
    const layer = generateSyntheticLayer(9, 3);
    for (const cell of layer.errorGrid) {
      expect([0, 1, 2]).toContain(cell);
    }
  });
});
