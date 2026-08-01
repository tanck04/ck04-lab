# Verification report — `wsss vertical slice`

**Date:** 2026-07-31
**Commit:** `ce6dc9b`
**Branch/worktree:** `feat/facility-vertical-slice` (main is at `7e5b66e`, 5 commits behind)
**Overall status:** **PASS WITH WARNINGS**
*(first pass was FAIL; both blockers fixed and re-verified — see Remediation)*

## Executive result

Behaviour is sound: 176 unit tests and 144 Playwright tests pass with zero stderr, every performance budget is met with large headroom, and content integrity holds.

The first pass returned **FAIL** on two blockers, both now fixed and re-verified. `npm run format:check` exited 1 on 81 files — a defined gate that could not pass on a fresh Windows clone. And screenshot review found the facility had **no layout CSS at all**: the Canvas rendered as a small block in normal document flow with the HUD stacked beneath it rather than overlaid, buttons colliding on desktop, and no visible thumb controls on phone. Every role-based test passed straight through that, because roles resolve perfectly well in document flow — it was invisible to the suite and only visible on screen.

Neither required an architectural change. No behavioural regression was found at any point.

## Environment

- **OS:** Windows 11 (10.0.26200)
- **Runtime:** Node v24.14.0
- **Package manager:** npm 11.9.0 (`package-lock.json`)
- **Browsers:** chromium-desktop, webkit-desktop, chromium-phone (Playwright 1.62.1)
- **Quality mode:** auto → resolved per device
- **Reduced motion:** tested both off and on (OS emulation + in-app override)
- **Base URL:** `http://localhost:4173` (Playwright-managed), plus manual previews on 4399/4400/4401

## Commands

| Check | Command | Exit | Duration | Result |
| --- | --- | ---: | ---: | --- |
| Format | `npm run format:check` | 0 | 2s | pass (was FAIL on 81 files) |
| Typecheck | `npm run typecheck` | 0 | 8s | pass, 0 b stderr |
| Lint | `npm run lint` | 0 | 11s | pass, 0 b stderr |
| Unit tests | `npm run test` | 0 | 8s | **176 passed**, 18 files, 0 b stderr |
| Build | `npm run build` | 0 | 12s | pass (342 b Vite chunk notice) |
| E2E | `npm run test:e2e` | 0 | 148s | **144 passed, 3 skipped, 0 failed** |
| Bundle guard | `node scripts/check-production-bundle.mjs` | 0 | <1s | no forbidden symbols |
| Assets | *no script* | — | — | manual inventory (§ below) |
| Links | *no script* | — | — | manual, 4/4 reachable |

Scripts absent from `package.json`: `test:unit`, `test:visual`, `check:assets`, `check:links`, `analyze`. Asset and link checks were performed manually.

## Route and behavior checks

| Scenario | Viewport/input | Result | Evidence |
| --- | --- | --- | --- |
| Portfolio shell | all | PASS | 55 shell checks green |
| Facility entry | desktop | PASS | zero 3D requests before click; chunk after |
| Skip to projects | desktop | PASS | "View projects instead" → `/projects` |
| Direct case-study route | desktop | PASS | loads + survives hard refresh |
| Exhibit interaction | keyboard | PASS | reaches `interactive`, scanner + stage stepping |
| Exit and re-entry | desktop | PASS | `DEPART → resetting → idle`; re-entry clean |
| Rapid repeat input | keyboard | PASS | 20× `E` leaves a legal state |
| Cancellation | Escape | PASS | grab released → `owner=player`; panel closed |
| Reduced motion | emulate + in-app | PASS | `data-reduced-motion=true` both paths |
| Low quality | desktop | PASS | DPR/shadows change; no metric or reducer change |
| Phone viewport | 390×844 | PASS | two thumb controls, panel never occluded |
| Fallback — no WebGL2 | desktop | PASS | plain HTML + working case-study link |
| Fallback — failed asset | desktop | PASS | error + retry + link, no blank canvas |
| Browser console | all routes | PASS | **zero errors**; warnings in W3 |

**Out of scope for slice 1, not tested:** facility map, fast travel, resume link. All three are explicitly deferred — `teleport()` is a documented no-op and `PROFILE.resumeUrl` is intentionally undefined so no dead link renders.

## Screenshots

15 captured under `test-results/verification-artifacts/`.

| Screenshot | Review |
| --- | --- |
| `home-{desktop-wide,desktop-small,tablet,phone}.png` | clean; no overflow or clipping |
| `case-study-{4 viewports}.png` | clean; table scrolls in its own container |
| `facility-atrium-desktop-wide.png` | clean after fix — canvas fills the stage |
| `facility-exhibit-attract-desktop-wide.png` | clean after fix |
| `facility-exhibit-interactive-desktop-wide.png` | clean after fix — HUD overlays; no button collision |
| `facility-exhibit-detail-open-desktop-wide.png` | clean after fix — detail panel legible |
| `facility-phone-390x844.png` | clean after fix — stick + context button, panel unobstructed |
| `facility-reduced-motion-desktop-wide.png` | clean after fix |
| `facility-no-webgl-fallback-desktop-wide.png` | clean — correct plain-HTML fallback |

## Performance

| Metric | Budget | Observed | Result |
| --- | ---: | ---: | --- |
| Initial shell JS | ≤ 300 KB gz | **104.7 KB** (JS 101.97 + CSS 2.22 + HTML 0.55) | PASS, 65% headroom |
| 3D runtime chunk | ≤ 750 KB gz | **246.4 KB** | PASS, 67% headroom |
| Individual exhibit code | ≤ 120 KB gz | within the 3D chunk; not separately split | PASS (not independently measurable) |
| Atrium transfer | — | 0 binary assets | PASS |
| Active exhibit transfer | — | 0 — layers generated at runtime | PASS |
| Largest asset | — | `ExperienceRoot-*.js` 887.7 KB raw | see W2 |
| Texture dimensions | no 4K | 256² synthetic, generated | PASS |
| Draw calls | ≤160 high / ≤75 phone | **18** / **16** | PASS |
| Triangles | ≤700k high / ≤180k phone | **870** / **714** | PASS |
| Shadow-casting lights | 1 preferred | 1 | PASS |
| Debug tooling in production | 0 KB | **0** | PASS |
| Desktop FPS | — | not measured | see "not tested" |
| Mobile FPS | — | not measured | see "not tested" |

Bundle guard verified in both directions: exit 0 on the production artifact, exit 1 with `found forbidden "__CK04"` on the e2e artifact.

## Asset-size check

`public/` does not exist. **Zero binary runtime assets are tracked** — no images, fonts, GLB, audio or textures. Scanner layers are generated at runtime from a seeded PRNG. Consequently: no file exceeds any hosting limit, no 4K texture exists, no duplicate large files, no raw source assets under a runtime directory, and `ASSET_LICENSES.md` is not yet required.

## Links and content integrity

| Link | Status |
| --- | --- |
| `https://github.com/tanck04/wsss` | 200 |
| `https://github.com/tanck04/wsss/blob/main/wsss_dinov2.pdf` | 200 |
| `https://github.com/tanck04/wsss/blob/main/wsss_dinov2.ipynb` | 200 |
| `https://github.com/tanck04` | 200 |

- Internal routes all resolve (verified through Playwright navigation).
- **No placeholder copy** — no `lorem ipsum`, `coming soon`, or user-facing `TODO`. The only "placeholder" strings are the deliberate, required synthetic-data disclosure and code comments.
- **Metric literals in exhibit code: 0**, enforced by `noMetricLiterals.test.ts`. Every displayed number resolves from `src/content/projects.ts`.
- The unresolved seed-density ablation carries `needsVerification: true` and is excluded from published results.
- Synthetic-data disclosure present in both `WsssPanel` and `WsssFallback`, and visible in screenshots.
- No resume link is rendered — `PROFILE.resumeUrl` is undefined by design rather than pointing at a dead file.

## Issues

### Release blockers — both FIXED

1. **`format:check` exited 1 on 81 of 114 tracked source files.** — **RESOLVED**
   Cause: `core.autocrlf=true` with no `.gitattributes`, so git checked files out as CRLF while Prettier defaults to `endOfLine: "lf"`. The 80/34 CRLF/LF split fell exactly along "written by the merge" vs "untouched", which is why it surfaced only now.
   **Fix applied:** added `.gitattributes` (`* text=auto eol=lf`, plus binary types declared up front), then forced the working tree to re-check-out. All 138 tracked text files are now LF, 0 CRLF, and `format:check` exits 0. Deliberately *not* fixed by running `npm run format`, which would have masked it until the next checkout.

2. **V1 — the facility had no layout CSS.** — **RESOLVED**
   `global.css` contained no `.ck-facility-stage` or canvas rules, so the Canvas rendered at its intrinsic size in document flow and `FacilityOverlay` stacked beneath it.
   **Fix applied:** new `src/styles/facility.css`. The stage is a bounded, dark, bordered region; `.ck-experience-shell` fills it absolutely and forces the canvas to 100%; the overlay is an absolutely-positioned CSS grid with `pointer-events: none` and `auto` on its children, so gaps still pass drags through to the canvas. Header and footer stay on screen deliberately — the escape hatch to the conventional portfolio must never disappear.

### Warnings

1. **V2 — overlapping controls on desktop.** — **RESOLVED.** The stepper is now a nowrap flex row with a truncating label between fixed-width buttons; `.ck-actions` inside the panel has an explicit gap. Verified in the regenerated screenshot.
2. **V3 — no visible touch controls at 390×844.** — **RESOLVED.** `TouchControls` was always rendered but unstyled; its own comment said "visible only on coarse-pointer viewports via CSS", and that CSS did not exist. Now gated behind `@media (pointer: coarse)` with the stick bottom-left and the context button bottom-right — exactly two persistent controls, in their own grid row so they never occlude the panel.
3. **Panel/prompt collision on phone** — found while verifying the V1 fix and **RESOLVED**: the coarse-pointer overlay now has three explicit rows (prompt / panel / touch) instead of sharing one area.
4. **Low-contrast panel controls** — found while verifying the V1 fix and **RESOLVED**: forcing a dark panel background left descendants resolving `--ck-text` against the *light* theme, making secondary buttons dark-on-dark. The stage now re-points the semantic tokens for its whole subtree.
5. **Empty prompt chip** — found while verifying and **RESOLVED**: the `aria-live` container must stay mounted to announce later changes, so the chip styling moved to the inner `span`. The live region survives; the empty pill does not.
6. **W2 — three.js deprecation warnings** in the facility (no errors): `THREE.Clock` → `THREE.Timer`; `PCFSoftShadowMap` → falls back to `PCFShadowMap`. Still open, cosmetic.
7. **W3 — Vite chunk-size notice.** 908 KB *uncompressed* against Vite's 750 KB default; the project budget is on gzip (246 KB). Still open, cosmetic.
8. **Camera framing during interaction** is tight — CK-04 can occupy a large share of frame at some stages. Not a defect against any stated contract, but worth a tuning pass with the exhibit brief's framing targets.

### Pre-existing failures

1. The `format:check` / CRLF issue is a **latent pre-existing config gap** (missing `.gitattributes`, `autocrlf=true`) that only manifested when the merge re-wrote files. It is not caused by slice-1 code.
2. The 3 Playwright skips are pre-existing and documented: two WebKit tab-order cases (Safari excludes links from Tab order without Full Keyboard Access) and one deliberate duplicate-screenshot skip.

### Verification method error worth recording

My first production-preview probe reported `/projects`, `/projects/wsss` and `/facility` returning **404** from `vite preview`, which would have been a blocker. That was **wrong**: a real Chromium navigation against the *same* server returns the full SPA shell and the deep-link test passes. Cloudflare's assets router keys SPA fallback off navigation signals that `node fetch` — even with hand-set `Accept`/`Sec-Fetch-*` headers — does not reproduce. Recorded so the false signal is not rediscovered later. **The product is correct; the probe was not.**

## Not tested, and why

- **Sustained frame rate, long tasks, memory profiling.** Headless GPU timings are not representative; `docs/performance-budget.md` §12 expects manual measurement on real hardware.
- **Facility map, fast travel, resume link.** Deferred by design in slice 1.
- **Automated accessibility (axe).** `@axe-core/playwright` is not installed; adding a dependency is out of verification scope.
- **Firefox.** Outside the configured browser matrix.

## Cleanup

- [x] Preview servers stopped — ports 4399, 4400, 4401 all confirmed closed.
- [x] Temporary files accounted for — `test-results/` (gitignored), `dist/` (gitignored).
- [x] Visual baselines unchanged — no baseline mechanism exists; screenshots are artifacts, not baselines.
- [x] Git status reviewed — only `?? reports/` untracked; nothing staged.
- [x] `package-lock.json` unchanged.
- [x] No source asset changed — no binary assets exist.

## Recommendation

**Merge.** Both release blockers are fixed and re-verified: the full gate is green (format, typecheck, lint, 176 unit, build, bundle guard, 144 Playwright), and every screenshot was regenerated and re-reviewed rather than assumed.

Remaining open items are cosmetic and non-blocking: two three.js deprecations (W2), Vite's uncompressed chunk notice (W3), and a camera-framing tuning pass. The substantive follow-ups are unchanged and unrelated to this verification — real VOC layers once the image licence clears, self-hosted fonts with `ASSET_LICENSES.md`, and an automated axe pass.
