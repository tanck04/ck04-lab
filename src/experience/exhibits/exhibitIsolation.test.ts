import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, dirname, relative, sep } from "node:path";

/**
 * Enforces CLAUDE.md's architecture rule: "Project exhibits must not directly
 * depend on each other."
 *
 * This lives in a test rather than eslint.config.js because
 * `no-restricted-imports` matches the import STRING, not the resolved path,
 * and ESLint's matcher lets a single-star segment consume a `..`. Measured
 * against this codebase: a sibling-traversal glob flags legitimate
 * `../../core/**` imports, while an `exhibits`-anchored glob never fires on a
 * relative specifier at all. Resolving the path ourselves is exact.
 *
 * An exhibit receives everything it needs through ExhibitProps.
 */

const EXHIBITS_DIR = resolve(__dirname);
const IMPORT_RE = /(?:from|import)\s+["']([^"']+)["']/g;

function listExhibitDirs(): string[] {
  return readdirSync(EXHIBITS_DIR).filter((entry) => {
    const full = join(EXHIBITS_DIR, entry);
    return statSync(full).isDirectory();
  });
}

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

/** Which exhibit directory does an absolute path belong to, if any? */
function owningExhibit(absolutePath: string, exhibitDirs: string[]): string | null {
  const rel = relative(EXHIBITS_DIR, absolutePath);
  if (rel.startsWith("..")) return null;
  const first = rel.split(sep)[0];
  return exhibitDirs.includes(first) ? first : null;
}

describe("exhibit isolation", () => {
  const exhibitDirs = listExhibitDirs();

  it("finds at least one exhibit to check", () => {
    expect(exhibitDirs.length).toBeGreaterThan(0);
  });

  it("no exhibit imports another exhibit", () => {
    const violations: string[] = [];

    for (const exhibit of exhibitDirs) {
      for (const file of listSourceFiles(join(EXHIBITS_DIR, exhibit))) {
        const source = readFileSync(file, "utf8");
        for (const match of source.matchAll(IMPORT_RE)) {
          const specifier = match[1];
          if (!specifier.startsWith(".")) continue; // package import

          const resolved = resolve(dirname(file), specifier);
          const target = owningExhibit(resolved, exhibitDirs);
          if (target !== null && target !== exhibit) {
            violations.push(
              `${relative(EXHIBITS_DIR, file)} imports "${specifier}" from exhibit "${target}"`,
            );
          }
        }
      }
    }

    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("detects a cross-exhibit import when one is introduced", () => {
    // Guards the guard: proves owningExhibit actually attributes a sibling
    // path to the other exhibit, so a green result above means something.
    const fakeSelf = join(EXHIBITS_DIR, "alpha", "Alpha.tsx");
    const fakeTarget = resolve(dirname(fakeSelf), "../beta/thing");
    expect(owningExhibit(fakeTarget, ["alpha", "beta"])).toBe("beta");
    expect(
      owningExhibit(resolve(dirname(fakeSelf), "../../core/x"), ["alpha", "beta"]),
    ).toBeNull();
  });
});
