import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import App from "../src/app/App";
import HomeRoute from "../src/app/routes/HomeRoute";
import ProjectIndexRoute from "../src/app/routes/ProjectIndexRoute";
import CaseStudyRoute from "../src/app/routes/CaseStudyRoute";
import FacilityRoute from "../src/app/routes/FacilityRoute";
import NotFoundRoute from "../src/app/routes/NotFoundRoute";
import { WSSS } from "../src/content/projects";
import { detectWebGL2, type WebGLSupport } from "../src/platform/capability";

/**
 * FacilityRoute probes WebGL2 during render. jsdom ships no canvas
 * implementation, so the real detector makes jsdom report
 * "Not implemented: HTMLCanvasElement.prototype.getContext" through its virtual
 * console. The detector's own try/catch cannot swallow that — jsdom logs it
 * rather than throwing — so the noise reaches stderr even though the tests pass.
 *
 * Mocking the capability module is the narrowest fix available: it needs no
 * canvas package, no global console suppression, and no test-only branch in
 * production code. `capability.ts` exposes no injection seam, and adding one
 * purely for tests would be an unnecessary production refactor.
 *
 * The focused tests for the real detector live in src/platform/capability.test.ts
 * and are untouched by this mock, which is scoped to this file.
 */
vi.mock("../src/platform/capability", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/platform/capability")>();
  return {
    ...actual,
    // vi.fn(impl) means mockReset() restores this default rather than clearing
    // it, so a test can never silently fall through to the "supported" branch.
    detectWebGL2: vi.fn((): WebGLSupport => "unsupported"),
  };
});

const mockDetectWebGL2 = vi.mocked(detectWebGL2);

beforeEach(() => {
  mockDetectWebGL2.mockReturnValue("unsupported");
});

afterEach(() => {
  mockDetectWebGL2.mockReset();
});

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <App />,
        children: [
          { index: true, element: <HomeRoute /> },
          { path: "projects", element: <ProjectIndexRoute /> },
          { path: "projects/:slug", element: <CaseStudyRoute /> },
          { path: "facility", element: <FacilityRoute /> },
          { path: "*", element: <NotFoundRoute /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

describe("shell", () => {
  it("exposes a skip link targeting the main landmark", () => {
    renderAt("/");
    const skip = screen.getByRole("link", { name: /skip to main content/i });
    expect(skip).toHaveAttribute("href", "#main");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
  });

  it("renders primary navigation with an accessible name", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: /primary/i });
    expect(within(nav).getByRole("link", { name: "Projects" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Facility" })).toBeInTheDocument();
  });

  it("marks the current page with aria-current, not colour alone", () => {
    renderAt("/projects");
    const nav = screen.getByRole("navigation", { name: /primary/i });
    expect(within(nav).getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("exposes contact links in the footer", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", {
      name: /contact and profiles/i,
    });
    expect(within(nav).getByRole("link", { name: /github/i })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: /email/i })).toBeInTheDocument();
  });
});

describe("home route", () => {
  it("leads with the owner's name as the only h1", () => {
    renderAt("/");
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toHaveTextContent(/tan chuen keat/i);
  });

  it("offers the immediate actions required by the product contract", () => {
    renderAt("/");
    // vision.md §5.4: enter facility, view projects, GitHub, contact.
    expect(screen.getByRole("link", { name: /enter facility/i })).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /view projects/i }).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /github/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /^contact$/i })).toBeInTheDocument();
  });

  it("does not render a resume link while no resume URL is configured", () => {
    renderAt("/");
    expect(screen.queryByRole("link", { name: /resume/i })).not.toBeInTheDocument();
  });
});

describe("project index", () => {
  it("lists every project with a link to its case study", () => {
    renderAt("/projects");
    expect(
      screen.getByRole("heading", { level: 1, name: /projects/i }),
    ).toBeInTheDocument();
    const link = screen.getByRole("link", { name: new RegExp(WSSS.title, "i") });
    expect(link).toHaveAttribute("href", "/projects/wsss");
  });
});

describe("WSSS case study", () => {
  const required = [
    /research question/i,
    /technical approach/i,
    /my contribution/i,
    /^results$/i,
    /failure analysis/i,
    /limitations/i,
    /sources/i,
  ];

  it.each(required)("includes the %s section", (pattern) => {
    renderAt("/projects/wsss");
    expect(screen.getByRole("heading", { name: pattern })).toBeInTheDocument();
  });

  it("states the individual contribution and names the collaborator", () => {
    renderAt("/projects/wsss");
    expect(screen.getByText(WSSS.contribution)).toBeInTheDocument();
    expect(screen.getByText(/forrest chen/i)).toBeInTheDocument();
  });

  it("renders every publishable metric in the results table", () => {
    renderAt("/projects/wsss");
    const table = within(screen.getByRole("table"));
    expect(table.getByText("0.817")).toBeInTheDocument();
    expect(table.getByText("0.822")).toBeInTheDocument();
  });

  it("reports both regressions rather than hiding them", () => {
    renderAt("/projects/wsss");
    const table = within(screen.getByRole("table"));
    // Self-training and SAM refinement both made results worse.
    expect(table.getByText("0.726")).toBeInTheDocument();
    expect(table.getByText("0.648")).toBeInTheDocument();
    expect(table.getAllByText(/regression/i)).toHaveLength(2);
  });

  it("keeps the unresolved seed-density ablation out of the results table", () => {
    renderAt("/projects/wsss");
    const table = screen.getByRole("table");
    expect(table.textContent ?? "").not.toMatch(/seed-density/i);
    // It is still disclosed, under its own explicitly-unresolved heading.
    expect(screen.getByRole("heading", { name: /unresolved/i })).toBeInTheDocument();
  });

  it("publishes the benchmark-comparability caveat", () => {
    renderAt("/projects/wsss");
    expect(
      screen.getByText(/not comparable to published wsss benchmarks/i),
    ).toBeInTheDocument();
  });

  it("links to the GitHub repository, the report and the notebook", () => {
    renderAt("/projects/wsss");
    const repo = screen.getAllByRole("link", {
      name: /source code on github/i,
    })[0];
    expect(repo).toHaveAttribute("href", "https://github.com/tanck04/wsss");

    const report = screen.getAllByRole("link", { name: /full report/i })[0];
    expect(report.getAttribute("href")).toMatch(/wsss_dinov2\.pdf$/);

    const notebook = screen.getAllByRole("link", {
      name: /experiment notebook/i,
    })[0];
    expect(notebook.getAttribute("href")).toMatch(/wsss_dinov2\.ipynb$/);
  });

  it("falls back to the not-found view for an unknown slug", () => {
    renderAt("/projects/does-not-exist");
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
  });
});

describe("facility route", () => {
  it("shows the non-WebGL fallback when the probe reports no support", () => {
    // Stated explicitly rather than relying on the default, so the branch under
    // test is visible in the test itself.
    mockDetectWebGL2.mockReturnValue("unsupported");

    renderAt("/facility");

    expect(mockDetectWebGL2).toHaveBeenCalled();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /facility cannot run here/i,
      }),
    ).toBeInTheDocument();
  });

  it("keeps every project reachable from the fallback", () => {
    mockDetectWebGL2.mockReturnValue("unsupported");

    renderAt("/facility");

    expect(
      screen.getByRole("link", { name: new RegExp(WSSS.title, "i") }),
    ).toHaveAttribute("href", "/projects/wsss");
  });

  it("renders the entry gate when the probe reports support, without starting the 3D chunk", () => {
    mockDetectWebGL2.mockReturnValue("supported");

    renderAt("/facility");

    expect(
      screen.getByRole("heading", { level: 1, name: /enter the facility/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /enter facility/i })).toBeInTheDocument();
    // The entry card is plain HTML; the 3D mount only appears after the click.
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps the normal projects route reachable from the entry gate", () => {
    mockDetectWebGL2.mockReturnValue("supported");

    renderAt("/facility");

    expect(screen.getAllByRole("link", { name: /view projects/i })[0]).toHaveAttribute(
      "href",
      "/projects",
    );
  });
});

describe("not found route", () => {
  it("renders for an unknown path and offers a way back", () => {
    renderAt("/nope");
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /return home/i })).toHaveAttribute(
      "href",
      "/",
    );
  });
});
