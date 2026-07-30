import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Browser entry uses the DOM-specific RouterProvider from react-router/dom.
// Non-DOM APIs (createBrowserRouter, Link, Outlet, hooks) come from react-router.
import { RouterProvider } from "react-router/dom";
import { router } from "./app/router";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
