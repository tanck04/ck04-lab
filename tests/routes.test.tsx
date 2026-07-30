import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import App from "../src/app/App";
import HomeRoute from "../src/app/routes/HomeRoute";
import ProjectIndexRoute from "../src/app/routes/ProjectIndexRoute";
import CaseStudyRoute from "../src/app/routes/CaseStudyRoute";
import FacilityRoute from "../src/app/routes/FacilityRoute";
import NotFoundRoute from "../src/app/routes/NotFoundRoute";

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

describe("routes", () => {
  it("renders the home route with the owner's name as h1", () => {
    renderAt("/");
    expect(
      screen.getByRole("heading", { level: 1, name: /tan chuen keat/i }),
    ).toBeInTheDocument();
  });

  it("lists projects on the project index", () => {
    renderAt("/projects");
    expect(
      screen.getByRole("heading", { level: 1, name: /projects/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /frozen dinov2/i })).toBeInTheDocument();
  });

  it("renders the WSSS case study with contribution and caveats", () => {
    renderAt("/projects/wsss");
    expect(
      screen.getByRole("heading", { level: 1, name: /frozen dinov2/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /my contribution/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /limitations and caveats/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("does not publish the unresolved seed-density ablation as a result", () => {
    renderAt("/projects/wsss");
    const table = screen.getByRole("table");
    expect(table.textContent ?? "").not.toMatch(/seed-density/i);
  });

  it("renders a 404 view for an unknown project slug", () => {
    renderAt("/projects/does-not-exist");
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
  });

  it("renders a 404 view for an unknown path", () => {
    renderAt("/nope");
    expect(
      screen.getByRole("heading", { level: 1, name: /page not found/i }),
    ).toBeInTheDocument();
  });

  it("exposes a skip link on every page", () => {
    renderAt("/");
    expect(
      screen.getByRole("link", { name: /skip to main content/i }),
    ).toBeInTheDocument();
  });
});
