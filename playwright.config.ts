import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Capped deliberately. The default (half the cores — 8 here) oversubscribes both
  // the GPU once the facility specs run: each test creates a real WebGL2
  // context across three browser projects, and under that load pure-DOM specs
  // in shell.spec.ts start timing out at 20s+ despite passing in ~0.5s on
  // their own. This is a resource limit, not a speed preference.
  workers: process.env.CI ? 1 : 2,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit-desktop", use: { ...devices["Desktop Safari"] } },
    { name: "chromium-phone", use: { ...devices["Pixel 7"] } },
  ],
  // Only start a local server when testing locally; when PLAYWRIGHT_BASE_URL is
  // set we are testing a real deployment and must not shadow it.
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run build:e2e && npx vite preview --port " + PORT,
        port: PORT,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
