import { test, expect } from "@playwright/test";

test.describe("portfolio shell", () => {
  test("home renders the owner name and the immediate actions", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Tan Chuen Keat",
    );
    await expect(page.getByRole("link", { name: /enter facility/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /view projects/i }).first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /github/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^contact$/i })).toBeVisible();
  });

  test("sets a distinct document title per route", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/tan chuen keat/i);

    await page.goto("/projects");
    await expect(page).toHaveTitle(/^projects —/i);

    await page.goto("/projects/wsss");
    await expect(page).toHaveTitle(/dinov2/i);
  });

  test("navigates the whole site by clicking only", async ({ page }) => {
    await page.goto("/");
    await page
      .getByRole("link", { name: /view projects/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/projects$/);

    await page.getByRole("link", { name: /frozen dinov2/i }).click();
    await expect(page).toHaveURL(/\/projects\/wsss$/);

    await page.getByRole("link", { name: /back to projects/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("HTML routes never request the 3D runtime", async ({ page }) => {
    const threeRequests: string[] = [];
    page.on("request", (request) => {
      if (/three|rapier|drei|react-three/i.test(request.url())) {
        threeRequests.push(request.url());
      }
    });

    for (const path of ["/", "/projects", "/projects/wsss", "/facility"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
    }

    expect(threeRequests).toEqual([]);
  });

  test("skip link reaches the main landmark", async ({ page }) => {
    await page.goto("/");
    const skipLink = page.getByRole("link", { name: /skip to main content/i });

    // The behaviour that actually matters, on every engine: the link exists,
    // targets the main landmark, and that target is present.
    await expect(skipLink).toHaveAttribute("href", "#main");
    await expect(page.locator("#main")).toBeVisible();

    // It must also become visible once focused, rather than staying offscreen.
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
  });

  // Safari does not put links in the Tab sequence unless the user enables Full
  // Keyboard Access, so the tab-order assertion is only meaningful on engines
  // that make links tabbable by default. This is a platform behaviour, not an
  // app defect — the assertions above cover the requirement everywhere.
  test("skip link is the first tab stop", async ({ page, browserName }) => {
    test.skip(
      browserName === "webkit",
      "Safari excludes links from Tab order by default",
    );

    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: /skip to main content/i }),
    ).toBeFocused();
  });

  test("primary navigation is operable by keyboard alone", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "Safari excludes links from Tab order by default",
    );

    await page.goto("/");
    // Walk the tab sequence until the Projects nav link has focus, then
    // activate it with the keyboard rather than the mouse.
    const projects = page
      .getByRole("navigation", { name: /primary/i })
      .getByRole("link", { name: "Projects" });

    for (let i = 0; i < 12; i++) {
      if (await projects.evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press("Tab");
    }
    await expect(projects).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects$/);
  });

  test("marks the active nav item with aria-current", async ({ page }) => {
    await page.goto("/projects");
    await expect(
      page
        .getByRole("navigation", { name: /primary/i })
        .getByRole("link", { name: "Projects" }),
    ).toHaveAttribute("aria-current", "page");
  });

  test("unknown paths render a 404 view", async ({ page }) => {
    await page.goto("/definitely-not-a-page");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Page not found",
    );
    await expect(page.getByRole("link", { name: /return home/i })).toBeVisible();
  });
});

test.describe("WSSS case study", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/projects/wsss");
  });

  test("loads directly and survives a hard refresh", async ({ page }) => {
    await expect(page.getByRole("heading", { level: 1 })).toContainText("DINOv2");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("DINOv2");
  });

  test("presents every required evidence section", async ({ page }) => {
    for (const name of [
      /research question/i,
      /technical approach/i,
      /my contribution/i,
      /^results$/i,
      /failure analysis/i,
      /limitations/i,
      /sources/i,
    ]) {
      await expect(page.getByRole("heading", { name })).toBeVisible();
    }
  });

  test("reports the regressions and the comparability caveat", async ({ page }) => {
    const table = page.getByRole("table");
    await expect(table.getByText("0.817")).toBeVisible();
    await expect(table.getByText("0.726")).toBeVisible();
    await expect(table.getByText("0.648")).toBeVisible();
    await expect(
      page.getByText(/not comparable to published wsss benchmarks/i),
    ).toBeVisible();
  });

  test("links to the repository, report and notebook", async ({ page }) => {
    await expect(
      page.getByRole("link", { name: /source code on github/i }).first(),
    ).toHaveAttribute("href", "https://github.com/tanck04/wsss");
    await expect(
      page.getByRole("link", { name: /full report/i }).first(),
    ).toHaveAttribute("href", /wsss_dinov2\.pdf$/);
    await expect(
      page.getByRole("link", { name: /experiment notebook/i }).first(),
    ).toHaveAttribute("href", /wsss_dinov2\.ipynb$/);
  });

  test("keeps the results table readable without horizontal page scroll", async ({
    page,
  }) => {
    // The table may scroll inside its own container, but the page body must not.
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflows).toBe(false);
  });
});

test.describe("facility route", () => {
  test("is capability gated and offers the normal path", async ({ page }) => {
    await page.goto("/facility");
    // Real browsers support WebGL2, so the placeholder renders.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/facility/i);
    await expect(
      page.getByRole("link", { name: /view projects/i }).first(),
    ).toBeVisible();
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

test.describe("responsive layout", () => {
  const viewports = [
    { name: "narrow phone", width: 320, height: 640 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ];

  for (const viewport of viewports) {
    test(`no horizontal overflow at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });

      for (const path of ["/", "/projects", "/projects/wsss", "/facility"]) {
        await page.goto(path);
        const overflows = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(overflows, `${path} overflows at ${viewport.name}`).toBe(false);
      }
    });
  }
});
