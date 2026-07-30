import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs with `globals: false`, so Testing Library's automatic afterEach
// cleanup is never registered. Without this, DOM from earlier renders leaks
// into later tests and role queries match multiple elements.
afterEach(() => {
  cleanup();
});
