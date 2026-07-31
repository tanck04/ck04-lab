/**
 * Deterministic, locally-generated placeholder imagery — no network request,
 * no PASCAL VOC pixel, byte-identical every run (screenshot-stable). This
 * resolves the brief's V1 (unresolved image-republishing licence) by not
 * shipping any photograph at all.
 *
 * The error-map encoding matches the real project's
 * `mylibs/vis.py::make_error_map`: 0 = correct (rendered black), 1 =
 * misclassified (rendered rgb(220,20,60)), 2 = ignore/void (rendered white).
 * Every panel that shows this data carries the mandatory truth label — see
 * `src/ui/exhibit/wsss/WsssPanel.tsx` and `WsssFallback.tsx`.
 *
 * NO METRIC LITERAL: the relative red-density constants below are arbitrary
 * illustrative knobs that only need to preserve ORDER (worse stage -> more
 * red), never a value that resembles a measured mIoU. `scannerModel.test.ts`
 * greps this whole directory for the `0.xxx` (three-decimal) pattern used by
 * every real metric in src/content/projects.ts and fails the suite if one
 * appears here.
 */

export const ERROR_CORRECT = 0;
export const ERROR_MISCLASSIFIED = 1;
export const ERROR_IGNORE = 2;

export interface SyntheticLayer {
  size: number;
  /** Row-major grid, one ERROR_* code per cell. */
  errorGrid: Uint8Array;
  /** Row-major grid, an arbitrary small "pseudo-class id" per cell (0-3). */
  predictionGrid: Uint8Array;
}

/** Integer percent of cells marked misclassified, ordered worst-to-best is NOT
 * assumed — callers pass the stage index and this table encodes the shape of
 * the argument (smoothness lowest, self-training and SAM visibly higher). */
const RED_DENSITY_PERCENT = [9, 8, 5, 16, 24];

const GRID_SIZE = 32; // matches the patch-feature grid resolution (32x32 DINOv2 patches).

/** Small, dependency-free seeded PRNG (mulberry32). Deterministic per seed. */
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

function inFalloffBlob(
  x: number,
  y: number,
  size: number,
  rand: () => number,
): boolean {
  const cx = size * 0.5 + (rand() - 0.5) * 2;
  const cy = size * 0.5 + (rand() - 0.5) * 2;
  const r = size * 0.28;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy < r * r;
}

/**
 * Generates one stage's synthetic prediction + error-map grids. Pure and
 * deterministic: the same `seed` and `stageIndex` always produce identical
 * output, verified by `syntheticLayers.test.ts`.
 */
export function generateSyntheticLayer(
  seed: number,
  stageIndex: number,
  size: number = GRID_SIZE,
): SyntheticLayer {
  const redDensity =
    (RED_DENSITY_PERCENT[stageIndex % RED_DENSITY_PERCENT.length] ?? 10) / 100;
  const rand = mulberry32(seed + stageIndex * 1000003 + 1);

  const errorGrid = new Uint8Array(size * size);
  const predictionGrid = new Uint8Array(size * size);
  const isForeground = new Uint8Array(size * size);

  // A single blob "object" so the grid reads as a segmentation, not noise.
  const blobRand = mulberry32(seed + stageIndex * 7 + 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      isForeground[idx] = inFalloffBlob(x, y, size, blobRand) ? 1 : 0;
      predictionGrid[idx] = isForeground[idx] ? 1 : 0;

      const onVoidRing =
        x === 0 || y === 0 || x === size - 1 || y === size - 1 ? rand() < 0.15 : false;

      if (onVoidRing) {
        errorGrid[idx] = ERROR_IGNORE;
      } else {
        errorGrid[idx] = rand() < redDensity ? ERROR_MISCLASSIFIED : ERROR_CORRECT;
      }
    }
  }

  return { size, errorGrid, predictionGrid };
}

/** Count of misclassified cells — used to assert the visible-growth thesis. */
export function countMisclassified(layer: SyntheticLayer): number {
  let count = 0;
  for (const cell of layer.errorGrid) if (cell === ERROR_MISCLASSIFIED) count++;
  return count;
}

/** Simple deterministic hash (FNV-1a) over a grid, for the determinism test. */
export function hashLayer(layer: SyntheticLayer): string {
  let hash = 0x811c9dc5;
  for (const cell of layer.errorGrid) {
    hash ^= cell;
    hash = Math.imul(hash, 0x01000193);
  }
  for (const cell of layer.predictionGrid) {
    hash ^= cell;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16);
}
