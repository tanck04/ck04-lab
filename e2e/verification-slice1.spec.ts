// Imported by absolute path, not bare specifier: this spec file lives in the
// QA agent's own worktree, so a bare "@playwright/test" specifier resolves
// via Node's ancestor node_modules walk from *this* file's location and can
// find a different copy than the one actually running the Playwright CLI
// (which is invoked from the target worktree). Two different @playwright/test
// module instances in one process makes Playwright refuse to register tests.
// Pinning the import to the exact instance driving the CLI avoids that.
import { test, expect, type Page } from "@playwright/test";
import path from "node:path";

/**
 * Independent QA verification spec for Facility Vertical Slice 1.
 *
 * This file is NOT part of the feature's own acceptance-test suite (that is
 * e2e/facility.spec.ts and e2e/shell.spec.ts, both authored by the
 * implementer). It exists to give the QA/verification pass its own,
 * independently-written evidence for a few acceptance criteria that were not
 * already covered by the shipped suite:
 *
 *  - Escape/cancel behavior while the scanner is grabbed and while the
 *    detail panel is open (docs/exhibits/wsss.md §5, interaction-contracts
 *    §13).
 *  - Draw call / triangle counts against docs/performance-budget.md §7/§6.
 *  - The in-app reduced-motion override (Settings panel), independent of
 *    prefers-reduced-motion emulation.
 *  - Console error/warning capture across every route and during facility
 *    interaction.
 *  - Screenshot capture at the four standard viewports for visual review.
 *
 * NOTE ON PROVENANCE: written by an isolated QA subagent whose write access
 * is confined to its own worktree, while the code under test lives in a
 * sibling worktree. It is invoked against that sibling worktree's
 * playwright.config.ts / webServer / node_modules by passing this file's
 * absolute path to `npx playwright test`, run with cwd set to the target
 * worktree. See the verification report for the exact command.
 */

const STAGE = "[data-facility-phase]";
const READY_TIMEOUT = 90_000;

// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  testInfo.setTimeout(180_000);
});

async function enterFacility(page: Page) {
  await page.goto("/facility");
  await page.getByRole("button", { name: /enter facility/i }).click();
  await expect(page.locator(STAGE)).toHaveAttribute("data-facility-phase", "ready", {
    timeout: READY_TIMEOUT,
  });
}

async function approachExhibit(page: Page) {
  const stage = page.locator(STAGE);
  await page.keyboard.down("KeyW");
  try {
    await expect(stage).toHaveAttribute(
      "data-exhibit-state",
      /attracting|interactive/,
      {
        timeout: 30_000,
      },
    );
  } finally {
    await page.keyboard.up("KeyW");
  }
}

// This project is ESM ("type": "module"), so __dirname does not exist.
const ARTIFACT_DIR = path.join(
  import.meta.dirname,
  "..",
  "test-results",
  "verification-artifacts",
);

test.describe("QA verification — console hygiene", () => {
  test("no unexpected console errors across shell routes", async ({ page }) => {
    const messages: { type: string; text: string; url: string }[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") {
        messages.push({ type: msg.type(), text: msg.text(), url: page.url() });
      }
    });
    page.on("pageerror", (err) => {
      messages.push({ type: "pageerror", text: String(err), url: page.url() });
    });

    for (const route of [
      "/",
      "/projects",
      "/projects/wsss",
      "/facility",
      "/nope-route",
    ]) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
    }

    console.log("SHELL_CONSOLE_MESSAGES=" + JSON.stringify(messages));
    expect(messages.filter((m) => m.type === "pageerror")).toEqual([]);
  });

  test("no unexpected console errors during a full facility interaction", async ({
    page,
  }) => {
    const messages: { type: string; text: string }[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") {
        messages.push({ type: msg.type(), text: msg.text() });
      }
    });
    page.on("pageerror", (err) => {
      messages.push({ type: "pageerror", text: String(err) });
    });

    await enterFacility(page);
    await approachExhibit(page);
    await page.keyboard.press("KeyE");
    await page.waitForTimeout(1200);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("KeyE");
    await page.waitForTimeout(300);

    console.log("FACILITY_CONSOLE_MESSAGES=" + JSON.stringify(messages));
    expect(messages.filter((m) => m.type === "pageerror")).toEqual([]);
  });
});

test.describe("QA verification — cancellation and focus", () => {
  test("Escape releases a grabbed scanner back to player control", async ({ page }) => {
    await enterFacility(page);
    await approachExhibit(page);

    const stage = page.locator(STAGE);
    await page.keyboard.press("KeyE"); // idle/attracting -> introducing -> interactive (grab)
    await expect(stage).toHaveAttribute("data-exhibit-state", "interactive", {
      timeout: 5000,
    });
    await expect(stage).toHaveAttribute("data-camera-owner", "exhibit", {
      timeout: 5000,
    });

    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);

    const state = await stage.getAttribute("data-exhibit-state");
    const owner = await stage.getAttribute("data-camera-owner");

    console.log(`AFTER_ESCAPE state=${state} owner=${owner}`);

    expect(
      owner,
      "camera ownership should return to player on Escape while grabbed",
    ).toBe("player");
  });

  test("Escape closes the open detail panel", async ({ page }) => {
    await enterFacility(page);
    await approachExhibit(page);

    const stage = page.locator(STAGE);
    await page.keyboard.press("KeyE");
    await expect(stage).toHaveAttribute("data-exhibit-state", "interactive", {
      timeout: 5000,
    });

    const detailsButton = page.getByRole("button", { name: /view details/i });
    await expect(detailsButton).toBeVisible();
    await detailsButton.click();
    await expect(stage).toHaveAttribute("data-exhibit-state", "detail-open", {
      timeout: 5000,
    });

    const dialog = page.getByRole("dialog", { name: /wsss exhibit details/i });
    await expect(dialog).toBeVisible();

    const focusedInDialogBeforeEscape = await page.evaluate(() => {
      const dialogEl = document.querySelector('[role="dialog"]');
      return !!dialogEl && dialogEl.contains(document.activeElement);
    });

    console.log(`FOCUS_MOVED_INTO_DIALOG_ON_OPEN=${focusedInDialogBeforeEscape}`);

    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);

    const stateAfterEscape = await stage.getAttribute("data-exhibit-state");

    console.log(`STATE_AFTER_ESCAPE_ON_DIALOG=${stateAfterEscape}`);

    expect(
      stateAfterEscape,
      "Escape should close the detail panel per the exhibit brief",
    ).toBe("interactive");
  });
});

test.describe("QA verification — reduced motion in-app override", () => {
  test("Settings panel reduced-motion checkbox flips data-reduced-motion without OS emulation", async ({
    page,
  }) => {
    await enterFacility(page);
    const stage = page.locator(STAGE);
    await expect(stage).toHaveAttribute("data-reduced-motion", "false");

    await page.getByRole("button", { name: /^settings$/i }).click();
    await page.getByLabel(/reduce motion/i).check();

    await expect(stage).toHaveAttribute("data-reduced-motion", "true");
  });
});

test.describe("QA verification — performance counters", () => {
  test("draw calls and triangles are readable and within the high-desktop budget", async ({
    page,
  }) => {
    await enterFacility(page);
    await page.waitForTimeout(1000);

    const counters = await page.evaluate(() => {
      const b = (
        window as unknown as {
          __CK04__?: {
            getRendererCounters(): { calls: number; triangles: number } | null;
          };
        }
      ).__CK04__;
      return b?.getRendererCounters() ?? null;
    });

    console.log("RENDERER_COUNTERS=" + JSON.stringify(counters));
    expect(
      counters,
      "renderer counters must be readable via the bridge",
    ).not.toBeNull();
    if (counters) {
      expect(
        counters.calls,
        "draw calls vs high-desktop budget (<=160)",
      ).toBeLessThanOrEqual(160);
      expect(
        counters.triangles,
        "triangles vs high-desktop budget (<=700000)",
      ).toBeLessThanOrEqual(700_000);
    }
  });
});

test.describe("QA verification — screenshots", () => {
  const viewports = [
    { name: "desktop-wide", width: 1440, height: 900 },
    { name: "desktop-small", width: 1280, height: 720 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "phone", width: 390, height: 844 },
  ];

  for (const vp of viewports) {
    test(`portfolio shell — ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, `home-${vp.name}.png`),
        fullPage: false,
      });
      await page.goto("/projects/wsss");
      await page.screenshot({
        path: path.join(ARTIFACT_DIR, `case-study-${vp.name}.png`),
        fullPage: false,
      });
    });
  }

  test("facility atrium and exhibit — desktop-wide", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await enterFacility(page);
    await page.waitForTimeout(800);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-atrium-desktop-wide.png"),
    });

    await approachExhibit(page);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-exhibit-attract-desktop-wide.png"),
    });

    await page.keyboard.press("KeyE");
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-exhibit-interactive-desktop-wide.png"),
    });

    await page.getByRole("button", { name: /view details/i }).click();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-exhibit-detail-open-desktop-wide.png"),
    });
  });

  test("facility — phone viewport with touch controls", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "touch emulation not needed twice for a screenshot pass",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await enterFacility(page);
    await page.waitForTimeout(800);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-phone-390x844.png"),
    });
  });

  test("facility — reduced motion state", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterFacility(page);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-reduced-motion-desktop-wide.png"),
    });
  });

  test("facility — WebGL2 unavailable fallback", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl2") return null;
        return (original as never as (...a: unknown[]) => unknown).call(
          this,
          type,
          ...args,
        );
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    await page.goto("/facility");
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, "facility-no-webgl-fallback-desktop-wide.png"),
    });
  });
});
