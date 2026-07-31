import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { readdirSync } from "node:fs";
import path from "node:path";

/**
 * THE TRUTH BOUNDARY, mechanically enforced. Every number a visitor reads
 * must come from `publishableMetrics()` in `src/content/projects.ts`. No file
 * under this directory may contain a metric-shaped literal such as `0.817` —
 * every real metric in that content file is a three-decimal value in this
 * exact shape.
 */

const WSSS_DIR = path.resolve(__dirname);
const METRIC_LITERAL = /\b0\.\d{3}\b/;

function collectSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".test.ts")) {
      files.push(full);
    }
  }
  return files;
}

describe("wsss exhibit — no metric literal", () => {
  const files = collectSourceFiles(WSSS_DIR);

  it("found at least one source file to check", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("%s contains no 0.xxx metric-shaped literal", (file) => {
    const content = readFileSync(file, "utf8");
    const match = content.match(METRIC_LITERAL);
    expect(match, `found "${match?.[0]}" in ${file}`).toBeNull();
  });
});
