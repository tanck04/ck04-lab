import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/**
 * Unit tests run in jsdom, deliberately WITHOUT the Cloudflare plugin — these
 * cover pure modules, the store and DOM routes. Real WebGL behaviour is tested
 * in Playwright against a built artifact, not here.
 */
export default defineConfig({
  plugins: [react()],
  define: {
    __E2E__: JSON.stringify(false),
  },
  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}", "tests/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["e2e/**", "node_modules/**", "dist/**", "bootstrap/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      // Only directories that currently exist. Extend this as the pure-module
      // layers (contracts, input, experience maths) are actually written.
      include: [
        "src/platform/**",
        "src/content/**",
        "src/contracts/**",
        "src/input/**",
        "src/state/**",
        "src/experience/**",
      ],
    },
  },
});
