import { createBrowserRouter } from "react-router";
import App from "./App";
import HomeRoute from "./routes/HomeRoute";
import ProjectIndexRoute from "./routes/ProjectIndexRoute";
import CaseStudyRoute from "./routes/CaseStudyRoute";
import FacilityRoute from "./routes/FacilityRoute";
import NotFoundRoute from "./routes/NotFoundRoute";

/**
 * SHARED FILE — main session only.
 *
 * /facility is deliberately ONE route. Arrival markers and the active exhibit
 * are search params (?to=, ?exhibit=), never nested routes, because remounting
 * the Canvas on a panel change is forbidden by docs/performance-budget.md §13.
 */
export const router = createBrowserRouter([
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
]);
