import { test, expect } from "@playwright/test";

test.describe("portfolio shell", () => {
  test("home renders the owner name and primary actions", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Tan Chuen Keat",
    );
    await expect(page.getByRole("link", { name: /enter facility/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /view projects/i })).toBeVisible();
  });

  test("case study is reachable and survives a hard refresh", async ({ page }) => {
    await page.goto("/projects/wsss");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("DINOv2");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("DINOv2");
  });

  test("HTML routes never request the 3D runtime", async ({ page }) => {
    const threeRequests: string[] = [];
    page.on("request", (request) => {
      if (/three|rapier|fiber/i.test(request.url())) threeRequests.push(request.url());
    });

    for (const path of ["/", "/projects", "/projects/wsss"]) {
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

  test("unknown paths render a 404 view", async ({ page }) => {
    await page.goto("/definitely-not-a-page");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Page not found",
    );
  });
});
