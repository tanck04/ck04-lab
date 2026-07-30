---
name: verify-experience
description: Run the CK-04 portfolio's release-quality verification workflow for a feature, exhibit, route, or whole build. Invoke explicitly before merging, deploying, or claiming a feature is complete.
disable-model-invocation: true
user-invocable: true
argument-hint: "<feature, exhibit, route, or full>"
---

# Verify experience

Verification scope:

`$ARGUMENTS`

Do not change product behavior merely to make a test pass unless the user asked
for fixes. First report the failure and identify whether the test or product is
wrong.

## Read first

Read:

1. `docs/interaction-contracts.md`
2. `docs/performance-budget.md`
3. the relevant exhibit brief
4. `package.json`
5. Playwright and Vitest configuration
6. `.claude/skills/verify-experience/verification-report-template.md`

## Step 1 — Discover the actual commands

Detect the package manager from the lock file:

- `pnpm-lock.yaml` → `pnpm`
- `yarn.lock` → `yarn`
- `bun.lock` or `bun.lockb` → `bun`
- `package-lock.json` → `npm`

Inspect `package.json` before running commands. Never invent a script name.

Record which of these scripts exist:

- `typecheck`
- `lint`
- `test`
- `test:unit`
- `build`
- `test:e2e`
- `test:visual`
- `check:assets`
- `check:links`
- `analyze`
- `preview`

If a required script is absent, report the gap and use a safe direct command only
when the installed dependencies and configuration clearly support it.

## Step 2 — Static verification

Run available checks in this order:

1. formatting check, if defined
2. TypeScript type check
3. lint
4. unit tests
5. production build

Capture command, exit code, duration, and concise failure output.

Do not suppress warnings without explaining them.

## Step 3 — Start the production-like site

Prefer the production build and preview server over the development server.

Confirm:

- root route loads
- normal projects route loads
- requested exhibit or case-study route loads directly
- unknown route produces the intended 404 or recovery view
- no required asset returns 404
- browser console contains no uncaught error

Use an isolated port and stop the server after verification.

## Step 4 — Playwright behavior

Run existing Playwright tests. For the requested scope, verify at minimum:

### Global

- enter interactive facility
- skip to normal portfolio
- open facility map
- fast travel
- resume and GitHub links
- keyboard navigation
- browser back and forward
- page refresh on direct project route

### Exhibit

- approach or activate trigger
- complete primary interaction
- open technical detail or case study
- exit and reset
- re-enter successfully
- repeat input rapidly without corrupting state
- simulate failed asset or unavailable feature where supported

### Preferences and fallbacks

- reduced motion
- low quality
- phone viewport
- touch or pointer interaction
- WebGL fallback route or static project access

Do not rely only on pixel-perfect selectors. Prefer roles, labels, test IDs for
3D interaction proxies, and stable application events.

## Step 5 — Screenshot review

Capture these viewports unless the repository defines a different standard:

```text
desktop-wide   1440 × 900
desktop-small  1280 × 720
tablet         768 × 1024
phone          390 × 844
```

Capture:

- initial portfolio shell
- facility atrium
- requested exhibit idle state
- requested exhibit active state
- case-study or detail panel
- loading state
- error or fallback state when practical
- reduced-motion state if visually different
- low-quality state if visually different

Review screenshots for:

- overflow and clipping
- unreadable contrast
- broken typography
- inconsistent materials or accents
- UI collision with scene content
- missing focus indicators
- mobile controls obscuring content
- asset seams or obvious scale errors
- blank canvas or loading dead ends

Do not update visual baselines automatically unless the user explicitly asked.

## Step 6 — Performance checks

Use existing project scripts first. Otherwise collect what is safely available:

- production bundle sizes
- initial route transfer
- 3D runtime chunk size
- active room asset transfer
- largest individual assets
- texture dimensions
- draw calls and triangles when instrumentation exists
- active shadow-casting lights
- sustained frame-rate sample
- long tasks or obvious input stalls
- memory before entry, during interaction, and after leaving where practical

Compare results with `docs/performance-budget.md`.

Flag a budget violation even when the experience still appears smooth on the
current machine.

## Step 7 — Asset-size check

If no project script exists, list files under runtime asset directories sorted by
size. Flag:

- any file above the individual-hosting limit documented by the project
- any room above its transfer allocation
- any 4K texture
- duplicate large files
- raw source assets under public runtime directories
- untracked licences for newly added assets

Do not delete or recompress files during verification.

## Step 8 — Broken links and content integrity

Check:

- internal routes
- GitHub repository links
- resume file
- case-study links
- media references
- source citations used by project claims
- alt text for meaningful images
- button and link labels
- no placeholder copy such as `TODO`, `lorem ipsum`, or `coming soon` unless
  intentionally displayed

For claims and metrics, verify against local project evidence when available.

## Step 9 — Cleanup

Confirm:

- preview server is stopped
- temporary files are removed or identified
- no baseline was updated unintentionally
- no lock file changed unexpectedly
- no source asset was modified
- git status is understood

## Result classification

Use exactly one overall status:

- **PASS** — all required checks pass and budgets are respected
- **PASS WITH WARNINGS** — no release blocker, but documented non-blocking issues
- **FAIL** — one or more release blockers
- **BLOCKED** — verification could not run because required configuration,
  dependency, asset, or environment is missing

A failed command does not become a warning merely because it appears unrelated.

## Output

Write the report using the bundled template. Include exact commands and concise
evidence. Separate pre-existing failures from regressions introduced by the
requested feature.
