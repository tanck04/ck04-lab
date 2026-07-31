/**
 * Pure scanner maths — no `three` import. `ComparisonScanner` reads these
 * functions and writes the outcome into a ref/material uniform; the
 * continuous position itself never becomes React or Zustand state
 * (docs/exhibits/wsss.md §5-§6).
 */

export interface ScannerState {
  /** 0..1 along the hero plane, left to right. */
  position: number;
  /** When true, the left/right sides are inverted (Space toggles this). */
  swapped: boolean;
  /** Active experiment stage index into WSSS_STAGES. */
  stageIndex: number;
  /** True once the visitor has viewed a regression stage past 25% travel. */
  seen: boolean;
}

export function createInitialScannerState(defaultStageIndex: number): ScannerState {
  return { position: 0, swapped: false, stageIndex: defaultStageIndex, seen: false };
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Continuous keyboard hold: `axis` is -1..1 from scoped-axis-decrease/increase. */
export function moveScannerContinuous(
  position: number,
  axis: number,
  dt: number,
  speedPerSecond: number = 0.6,
): number {
  return clamp01(position + axis * speedPerSecond * dt);
}

/** Shift + arrow: a fine, discrete 1% step. */
export function stepScannerFine(position: number, direction: -1 | 1): number {
  return clamp01(position + direction * 0.01);
}

/** Pointer/touch drag: the caller already resolved a track-relative fraction. */
export function dragScannerTo(fraction: number): number {
  return clamp01(fraction);
}

/** `[` / `]` or the ring stations: clamped, no wraparound. */
export function stepStage(
  currentIndex: number,
  direction: -1 | 1,
  stageCount: number,
): number {
  return Math.min(stageCount - 1, Math.max(0, currentIndex + direction));
}

export function toggleSwap(swapped: boolean): boolean {
  return !swapped;
}

/**
 * The exhibit "seen" flag per docs/exhibits/wsss.md §5 completion state:
 * true once the visitor has viewed at least one regression stage with the
 * scanner past 25% travel. Sticky — never reverts once true.
 */
export function updateSeen(
  priorSeen: boolean,
  stageIsRegression: boolean,
  position: number,
): boolean {
  if (priorSeen) return true;
  return stageIsRegression && position > 0.25;
}

/** Which side (prediction vs error map) is currently on the left. */
export function leftLayer(swapped: boolean): "prediction" | "error" {
  return swapped ? "error" : "prediction";
}
export function rightLayer(swapped: boolean): "prediction" | "error" {
  return swapped ? "prediction" : "error";
}
