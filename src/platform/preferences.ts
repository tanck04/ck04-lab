/**
 * Local persistence for facility preferences (docs/interaction-contracts.md §22).
 * Only what the contract allows: mute, quality mode, reduced-motion override,
 * completed exhibit markers. No account is required, and a corrupted value
 * always falls back to a safe default instead of throwing.
 */

import type { QualityMode } from "../contracts/quality";

const STORAGE_KEY = "ck04.facility.preferences.v1";

export interface FacilityPreferences {
  muted: boolean;
  qualityMode: QualityMode;
  /** `null` means "use the OS/system preference", not "off". */
  reducedMotionOverride: boolean | null;
  completedExhibits: string[];
}

export const DEFAULT_PREFERENCES: FacilityPreferences = {
  muted: false,
  qualityMode: "auto",
  reducedMotionOverride: null,
  completedExhibits: [],
};

function isQualityMode(value: unknown): value is QualityMode {
  return value === "low" || value === "medium" || value === "high" || value === "auto";
}

function sanitize(raw: unknown): FacilityPreferences {
  if (typeof raw !== "object" || raw === null) return { ...DEFAULT_PREFERENCES };
  const candidate = raw as Partial<Record<keyof FacilityPreferences, unknown>>;

  return {
    muted:
      typeof candidate.muted === "boolean"
        ? candidate.muted
        : DEFAULT_PREFERENCES.muted,
    qualityMode: isQualityMode(candidate.qualityMode)
      ? candidate.qualityMode
      : DEFAULT_PREFERENCES.qualityMode,
    reducedMotionOverride:
      typeof candidate.reducedMotionOverride === "boolean"
        ? candidate.reducedMotionOverride
        : null,
    completedExhibits: Array.isArray(candidate.completedExhibits)
      ? candidate.completedExhibits.filter((v): v is string => typeof v === "string")
      : [],
  };
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    // Storage access can throw in locked-down / private-mode contexts.
    return null;
  }
}

/** Reads persisted preferences, falling back safely on any corruption. */
export function loadPreferences(): FacilityPreferences {
  const storage = getStorage();
  if (!storage) return { ...DEFAULT_PREFERENCES };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    return sanitize(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences: FacilityPreferences): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Quota exceeded or storage unavailable — preferences simply do not
    // persist this session. Never throw for a non-essential feature.
  }
}

export function markExhibitCompleted(id: string): FacilityPreferences {
  const current = loadPreferences();
  if (current.completedExhibits.includes(id)) return current;
  const next: FacilityPreferences = {
    ...current,
    completedExhibits: [...current.completedExhibits, id],
  };
  savePreferences(next);
  return next;
}
