/**
 * A tiny keyed cache for disposable GPU resources (textures, geometries,
 * materials) generated at runtime — e.g. the WSSS synthetic layer canvases.
 * Ownership is explicit: a cache instance belongs to whichever system
 * created it, and only that system calls `disposeAll()`
 * (performance-budget.md §16-17: "dispose only resources owned by the
 * feature; never dispose shared assets").
 */

export interface Disposable {
  dispose(): void;
}

export class AssetCache<T extends Disposable> {
  private entries = new Map<string, T>();

  getOrCreate(key: string, create: () => T): T {
    const existing = this.entries.get(key);
    if (existing) return existing;
    const created = create();
    this.entries.set(key, created);
    return created;
  }

  has(key: string): boolean {
    return this.entries.has(key);
  }

  size(): number {
    return this.entries.size;
  }

  disposeAll(): void {
    for (const value of this.entries.values()) value.dispose();
    this.entries.clear();
  }
}
