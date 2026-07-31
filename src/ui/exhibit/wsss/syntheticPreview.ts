/**
 * Standalone deterministic preview generator for `WsssFallback`.
 *
 * This intentionally duplicates the small seeded-PRNG approach in
 * `src/experience/exhibits/wsss/syntheticLayers.ts` rather than importing
 * it: `WsssFallback` must work when the 3D chunk was never downloaded, and
 * `eslint.config.js`'s `no-restricted-imports` rule blocks anything under
 * `src/ui/**` from importing `src/experience/**` at all, regardless of
 * whether the specific module is `three`-free. The duplication is a handful
 * of lines and keeps both sides genuinely independent.
 *
 * Same encoding as the real project's `mylibs/vis.py::make_error_map`:
 * 0 = correct, 1 = misclassified, 2 = ignore/void.
 */

export const PREVIEW_SIZE = 8;

const RED_DENSITY_PERCENT = [9, 8, 5, 16, 24];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PreviewGrid {
  size: number;
  errorGrid: number[];
  predictionGrid: number[];
}

export function generatePreviewGrid(
  seed: number,
  stageIndex: number,
  size: number = PREVIEW_SIZE,
): PreviewGrid {
  const redDensity =
    (RED_DENSITY_PERCENT[stageIndex % RED_DENSITY_PERCENT.length] ?? 10) / 100;
  const rand = mulberry32(seed + stageIndex * 1000003 + 1);
  const errorGrid: number[] = [];
  const predictionGrid: number[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = size / 2;
      const cy = size / 2;
      const isForeground =
        (x - cx) * (x - cx) + (y - cy) * (y - cy) < (size * 0.3) ** 2;
      predictionGrid.push(isForeground ? 1 : 0);
      errorGrid.push(rand() < redDensity ? 1 : 0);
    }
  }

  return { size, errorGrid, predictionGrid };
}
