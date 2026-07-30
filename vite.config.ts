import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

/**
 * Two build modes (see docs/adr/0006-production-vs-e2e-artifacts.md):
 *
 *   vite build              → production. __E2E__ is the literal `false`, so the
 *                             Playwright state bridge is dead-code-eliminated and
 *                             no bridge symbol reaches the shipped bundle.
 *   vite build --mode e2e   → E2E artifact. __E2E__ is `true`, exposing the minimal
 *                             read-only state bridge. Never deployed to production.
 */
export default defineConfig(({ mode }) => ({
  plugins: [react(), cloudflare()],
  define: {
    __E2E__: JSON.stringify(mode === "e2e"),
  },
  build: {
    sourcemap: true,
    // Surface budget regressions early; the plan's hard gate is a separate
    // check-bundle-budget script, this is only a warning threshold.
    chunkSizeWarningLimit: 750,
  },
}));
