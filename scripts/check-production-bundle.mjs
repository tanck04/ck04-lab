#!/usr/bin/env node
/**
 * Fails the build if the E2E test bridge or Rapier leak into the production
 * client bundle. Run against a `npm run build` (production mode) artifact,
 * never the `--mode e2e` one.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const CLIENT_DIR = join(process.cwd(), "dist", "client");
const FORBIDDEN = [/__ck04/i, /__E2E__/, /@dimforge/i];
const SCAN_EXTENSIONS = new Set([".js", ".mjs", ".html", ".css"]);

function collectFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function main() {
  if (!existsSync(CLIENT_DIR)) {
    console.error(
      `check-production-bundle: ${CLIENT_DIR} does not exist. Run "npm run build" first.`,
    );
    process.exit(1);
  }

  const files = collectFiles(CLIENT_DIR).filter((file) => {
    const ext = file.slice(file.lastIndexOf("."));
    return SCAN_EXTENSIONS.has(ext);
  });

  let failed = false;
  let scannedBytes = 0;

  for (const file of files) {
    const content = readFileSync(file, "utf8");
    scannedBytes += statSync(file).size;
    for (const pattern of FORBIDDEN) {
      const match = content.match(pattern);
      if (match) {
        failed = true;
        console.error(
          `check-production-bundle: found forbidden "${match[0]}" in ${file}`,
        );
      }
    }
  }

  if (failed) {
    console.error(
      `check-production-bundle: FAILED — production bundle contains a test-bridge or Rapier symbol.`,
    );
    process.exit(1);
  }

  console.log(
    `check-production-bundle: OK — scanned ${files.length} files (${(scannedBytes / 1024).toFixed(1)} KB) under dist/client, no forbidden symbols found.`,
  );
}

main();
