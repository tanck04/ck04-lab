import { test, expect, type Page } from "@playwright/test";

/**
 * Facility slice 1.
 *
 * These specs assert through production-safe `data-*` attributes wherever the
 * DOM can express the state, and fall back to the `__CK04__` bridge only for
 * things the DOM genuinely cannot show — player position and renderer memory
 * counters. The bridge exists only in the `--mode e2e` artifact; production is
 * verified separately by scripts/check-production-bundle.mjs.
 */

const STAGE = "[data-facility-phase]";

/** Creating a real WebGL2 context in headless is slow, and three browser
 *  projects run concurrently. These specs are GPU-bound rather than logic-bound,
 *  so they get a much larger budget than the DOM specs in shell.spec.ts. */
const READY_TIMEOUT = 90_000;

// Playwright requires the first argument to use the object-destructuring
// pattern even when no fixture is needed, which collides with no-empty-pattern.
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

/**
 * Walks CK-04 from spawn to the WSSS trigger zone.
 *
 * Deliberately NOT using the bridge's `teleport()` — that is a documented
 * no-op in slice 1 (fast travel is deferred), so relying on it would test
 * nothing. Walking exercises the real controller, collision and trigger
 * hysteresis path.
 */
async function approachExhibit(page: Page) {
  const stage = page.locator(STAGE);
  await page.keyboard.down("KeyW");
  try {
    await expect(stage).toHaveAttribute(
      "data-exhibit-state",
      /attracting|interactive/,
      { timeout: 30_000 },
    );
  } finally {
    await page.keyboard.up("KeyW");
  }
}

function bridge(page: Page) {
  return {
    state: () =>
      page.evaluate(() => {
        const b = (window as unknown as { __CK04__?: { getState(): unknown } })
          .__CK04__;
        if (!b) throw new Error("__CK04__ bridge missing — is this the e2e build?");
        return b.getState() as {
          facilityPhase: string;
          cameraOwner: string;
          exhibitState: string | null;
          exhibitStage: number | null;
          playerPosition: { x: number; y: number; z: number };
        };
      }),
    counters: () =>
      page.evaluate(() => {
        const b = (
          window as unknown as {
            __CK04__?: { getRendererCounters(): unknown };
          }
        ).__CK04__;
        return b?.getRendererCounters() as {
          geometries: number;
          textures: number;
        } | null;
      }),
  };
}

test.describe("facility entry gate", () => {
  test("loads no 3D runtime until the visitor opts in, then does", async ({ page }) => {
    const chunkRequests: string[] = [];
    page.on("request", (r) => {
      if (/ExperienceRoot|three|drei|react-three/i.test(r.url())) {
        chunkRequests.push(r.url());
      }
    });

    await page.goto("/facility");
    await page.waitForLoadState("networkidle");
    expect(
      chunkRequests,
      "the 3D chunk must not be requested before the entry gesture",
    ).toEqual([]);

    await page.getByRole("button", { name: /enter facility/i }).click();
    await expect(page.locator(STAGE)).toHaveAttribute("data-facility-phase", "ready", {
      timeout: READY_TIMEOUT,
    });
    expect(chunkRequests.length).toBeGreaterThan(0);
  });

  test("offers the conventional route without entering", async ({ page }) => {
    await page.goto("/facility");
    await page.getByRole("link", { name: /view projects instead/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });
});

test.describe("movement and camera", () => {
  test("keyboard movement changes the player position", async ({ page }) => {
    await enterFacility(page);
    const before = (await bridge(page).state()).playerPosition;

    await page.keyboard.down("KeyW");
    await page.waitForTimeout(600);
    await page.keyboard.up("KeyW");
    await page.waitForTimeout(200);

    const after = (await bridge(page).state()).playerPosition;
    const moved = Math.hypot(after.x - before.x, after.z - before.z);
    expect(moved, "holding W should move CK-04").toBeGreaterThan(0.2);
  });

  test("arrow keys move as well as WASD", async ({ page }) => {
    await enterFacility(page);
    const before = (await bridge(page).state()).playerPosition;

    await page.keyboard.down("ArrowUp");
    await page.waitForTimeout(600);
    await page.keyboard.up("ArrowUp");
    await page.waitForTimeout(200);

    const after = (await bridge(page).state()).playerPosition;
    expect(Math.hypot(after.x - before.x, after.z - before.z)).toBeGreaterThan(0.2);
  });

  test("the player cannot escape the room", async ({ page }) => {
    await enterFacility(page);
    // Drive hard into a wall for several seconds.
    await page.keyboard.down("KeyS");
    await page.waitForTimeout(3000);
    await page.keyboard.up("KeyS");
    await page.waitForTimeout(200);

    const { playerPosition } = await bridge(page).state();
    expect(Math.abs(playerPosition.x)).toBeLessThan(40);
    expect(Math.abs(playerPosition.z)).toBeLessThan(40);
    expect(Number.isFinite(playerPosition.y)).toBe(true);
  });

  test("the camera starts under player ownership", async ({ page }) => {
    await enterFacility(page);
    await expect(page.locator(STAGE)).toHaveAttribute("data-camera-owner", "player");
  });
});

test.describe("WSSS exhibit", () => {
  test("reaches an interactive state and exposes a stage", async ({ page }) => {
    await enterFacility(page);
    const stage = page.locator(STAGE);
    await expect(stage).toHaveAttribute(
      "data-exhibit-state",
      /idle|attracting|interactive/,
    );

    await approachExhibit(page);
    await expect(stage).toHaveAttribute("data-exhibit-state", /attracting|interactive/);
  });

  test("rapid repeated activation leaves a legal state", async ({ page }) => {
    await enterFacility(page);
    await approachExhibit(page);

    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("KeyE");
    }
    await page.waitForTimeout(400);

    const { exhibitState } = await bridge(page).state();
    expect([
      "unloaded",
      "loading",
      "idle",
      "attracting",
      "introducing",
      "interactive",
      "detail-open",
      "resetting",
      "unavailable",
      "error",
      "fallback",
    ]).toContain(exhibitState);
  });

  test("the panel states that the layers are illustrative, not model output", async ({
    page,
  }) => {
    await enterFacility(page);
    await approachExhibit(page);
    await expect(
      page.getByText(/illustrative placeholder|not model output/i).first(),
    ).toBeVisible();
  });

  test("shows the active stage's exact metric, sourced from content", async ({
    page,
  }) => {
    await enterFacility(page);
    await approachExhibit(page);
    // 0.817 is the +smoothness result, the default stage. It is rendered from
    // publishableMetrics(WSSS) — no exhibit file may hard-code it, which
    // noMetricLiterals.test.ts enforces.
    await expect(page.getByText("0.817").first()).toBeVisible();
  });

  test("shows the error-map encoding legend", async ({ page }) => {
    await enterFacility(page);
    await approachExhibit(page);
    // The encoding is not guessable, so it must be stated, per the brief.
    await expect(page.getByText(/misclassified/i).first()).toBeVisible();
    await expect(page.getByText(/ignore\/void/i).first()).toBeVisible();
  });
});

test.describe("preferences and degradation", () => {
  test("reduced motion is reflected on the stage root", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await enterFacility(page);
    await expect(page.locator(STAGE)).toHaveAttribute("data-reduced-motion", "true");
  });

  test("quality resolves and is reported", async ({ page }) => {
    await enterFacility(page);
    await expect(page.locator(STAGE)).toHaveAttribute(
      "data-quality",
      /low|medium|high/,
    );
  });

  test("falls back to plain HTML when WebGL2 is unavailable", async ({ page }) => {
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
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /cannot run here/i,
    );
    await expect(page.getByRole("link", { name: /frozen dinov2/i })).toBeVisible();
  });
});

test.describe("lifecycle and hygiene", () => {
  test("three enter/exit cycles return GPU resources to baseline", async ({ page }) => {
    await enterFacility(page);
    const baseline = await bridge(page).counters();
    expect(baseline, "renderer counters should be readable once ready").not.toBeNull();

    for (let i = 0; i < 3; i++) {
      await page.goto("/projects");
      await expect(page).toHaveURL(/\/projects$/);
      await enterFacility(page);
    }

    const after = await bridge(page).counters();
    expect(after!.geometries).toBeLessThanOrEqual(baseline!.geometries + 4);
    expect(after!.textures).toBeLessThanOrEqual(baseline!.textures + 4);
  });

  test("no horizontal overflow at phone, tablet and desktop widths", async ({
    page,
  }) => {
    for (const [w, h] of [
      [320, 640],
      [768, 1024],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      await enterFacility(page);
      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflows, `overflow at ${w}px`).toBe(false);
    }
  });
});
