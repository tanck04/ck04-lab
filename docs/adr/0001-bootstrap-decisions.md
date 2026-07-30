# ADR 0001 — Bootstrap decisions

- **Status:** accepted
- **Date:** 2026-07-31
- **Scope:** Bootstrap Milestone 0 (no 3D implementation)

## Context

Milestone 0 turns a documents-only repository into a running Cloudflare
Workers application with a conventional HTML portfolio shell, without starting
any 3D work. Several decisions taken during bootstrap deviate from the earlier
planning documents and need to be recorded.

## Decision 1 — the official template was fetched directly, not via C3

The instruction was to scaffold with
`npm create cloudflare@latest -- .bootstrap --framework=react`.

That could not be used as written:

1. `.bootstrap` is rejected outright — C3 requires project names to contain
   only lowercase characters, numbers and dashes.
2. C3 v2.70.15 **silently ignored** both `--framework=react` and
   `--template=github:cloudflare/templates/vite-react-template` in a
   non-interactive shell, producing the hello-world Worker template instead.
   This was reproduced three times against a verified-empty directory.
3. The only code path that honours the framework selection is C3's interactive
   "Select a variant" TTY prompt. It reads the terminal directly, so neither
   `--lang=ts`, `-y`, nor piped stdin can answer it, and the automation
   environment cannot drive it.
4. C3 additionally crashed on exit every run with a libuv assertion
   (`!(handle->flags & UV_HANDLE_CLOSING)`), orphaning node processes that held
   the output directory open.

The template was therefore fetched directly from
`github.com/cloudflare/templates/vite-react-template` — the same artifact C3
copies for this selection. The result is the official Cloudflare React/Vite
template, obtained deterministically.

**Consequence:** the project has no C3 provenance metadata. If that is ever
required, re-run C3 interactively; the file set should be identical.

## Decision 2 — `src/worker/index.ts` is retained

The earlier plan placed the Worker at `worker/index.ts` in the repository root.
The template places it at `src/worker/index.ts` and references that path from
`wrangler.json`, `tsconfig.worker.json` and the Cloudflare Vite plugin.

We keep the template's location. Moving it would mean diverging from the
validated configuration on day one for a purely cosmetic gain, and every future
Cloudflare template update would have to be re-applied by hand.

Hono is retained as the Worker router for the same reason. It executes only
inside the Worker and contributes nothing to the client bundle, so it does not
consume the client transfer budget.

## Decision 3 — React Router 8, and the Node baseline it implies

Bootstrap initially installed `react-router-dom`, which resolves to the legacy
7.18.2 package. The project now uses **`react-router` 8.3.0**:

- `react-router` for normal APIs — `createBrowserRouter`, `createMemoryRouter`,
  `Link`, `NavLink`, `Outlet`, `useParams`.
- `react-router/dom` for `RouterProvider` in the browser entry point
  (`src/main.tsx`). Tests using `createMemoryRouter` use the `react-router`
  provider, since the DOM provider is browser-specific.

`react-router-dom` has been uninstalled and no reference to it remains.

React and React DOM were raised to satisfy this and the R3F 9 peer range.

**Minimum baselines:**

| Item         | Minimum | Reason                                              |
| ------------ | ------- | --------------------------------------------------- |
| Node         | 22.22.0 | Required for React Router 8.                        |
| React        | 19.2.7  | Router baseline; must stay < 19.3 for R3F 9.        |
| React Router | 8.3.0   | Split `react-router` / `react-router/dom` entries.  |

Vite, TypeScript and Wrangler stay at the template's validated versions. See
the version-baseline table in `ARCHITECTURE.md`; those are compatibility
baselines, not exact pins, and they supersede the exact pins in the earlier
planning document.

## Decision 4 — audit status, and no `--force`

`npm audit fix --force` was **not** run, at any point.

**Production dependencies (`npm audit --omit=dev`):** one high-severity
advisory, in `hono@4.11.1` — the version the template pins exactly. None of the
listed advisories touch how this project uses Hono: there is a single
`GET /api/` route, and no JWT middleware, CORS middleware, `serve-static`,
`app.mount()`, JSX SSR, or AWS Lambda adapter. It is nonetheless a real
advisory on a production dependency and should be resolved by a deliberate
minor upgrade to `hono@^4.12.32`, not by `--force`.

**Development dependencies:** the remaining advisories all trace to a single
`brace-expansion` denial-of-service, reached only through `minimatch`/`glob`
via ESLint, typescript-eslint, `eslint-plugin-jsx-a11y` and
`@vitest/coverage-v8`. Confirmed with `npm ls brace-expansion minimatch glob
eslint`. None of these packages are shipped. npm's suggested remediation
installs ESLint 10, which is rejected: `eslint-plugin-jsx-a11y@6.10.2` declares
a peer ceiling of ESLint 9, and accessibility linting is a stated completion
requirement.

A plain `npm update` was run and retained. It applied patch-level updates only
(`@playwright/test` 1.62.0 → 1.62.1, `react`/`react-dom` 19.2.7 → 19.2.8), left
`package.json` unchanged, did not move ESLint off 9.39.2, and introduced no
peer conflicts.

## Decision 5 — directories are created with their first real file

Placeholder directories and `.gitkeep` files mirroring `REPOSTRUCTURE.md` were
removed. Empty scaffolding invites drift between the documented structure and
the real one, and makes ownership boundaries look settled before any code
exists. Each directory is created when its first real file is needed.

One consequence: the ESLint rule enforcing "project exhibits must not directly
depend on each other" was removed, because it matched no files. It must be
restored with the first exhibit; a `TODO(first exhibit)` marker in
`eslint.config.js` records this.
