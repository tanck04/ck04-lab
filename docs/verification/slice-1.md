# Verification report — Facility Vertical Slice 1

- **Date:** 2026-07-31
- **Branch:** `worktree-agent-aa78b8de78d92e402` (base `7e5b66e`)
- **Worktree:** `C:\dev\ck04-lab\.claude\worktrees\agent-aa78b8de78d92e402`

## Verdict: **PASS WITH WARNINGS**

*The first verification pass returned **FAIL**. It found a blocking defect (B1) which, once fixed, exposed a second one it had been masking (B2). Both are fixed and re-verified, along with a mirrored-strafe bug (W1).*

Final state: **176 unit tests and 144 Playwright tests pass, 0 failures, 0 bytes stderr**, with every budget met by a wide margin.

---

## B1 (FIXED) — edge-triggered input was destroyed before it was consumed

**Severity:** Blocker — resolved
**Files:** `src/input/InputManager.ts`, `src/experience/ExperienceRoot.tsx`

`InputManager.sample()` built its snapshot from `pressedThisFrame` and then **cleared the whole map**. `consumePressed()` reads that same map. Both run once per frame, in different systems:

```
ExperienceRoot.tsx   <PlayerController>    → input.sample()          (1 caller)
ExperienceRoot.tsx   <InteractionSystem>   → input.consumePressed()  (10 call sites)
```

R3F runs `useFrame` callbacks in mount order, so the player always sampled first and the interaction system never observed the press. Pressing `E`/`Enter` never activated the exhibit; the machine sat in `attracting` forever. Movement was unaffected because it reads level-triggered `axes`/`isDown`, which is exactly why the slice looked functional until you tried to interact.

**Fix.** `sample()` no longer clears a buffer it does not own. `endFrame()` drains it, driven by a new `<InputFrameReset>` mounted as the last child inside the Canvas so every consumer has already run. A positive `renderPriority` would express "run last" more directly, but non-zero priority in R3F disables automatic rendering. The failure mode if `endFrame()` is ever missed is now benign: an unclaimed press lingers one frame rather than being swallowed.

**Guard.** `src/input/InputManager.pressedBuffer.test.ts`, 5 cases. The pre-existing `InputManager.test.ts` case "reports pressed only on the transition frame" was updated to call `endFrame()` between samples — the frame boundary moved, the assertion did not weaken.

## B2 (FIXED) — Escape did nothing once interacting

**Severity:** Blocker — resolved. Masked by B1; only reachable after B1 was fixed.

Nothing consumed the `cancel` action while the exhibit was `interactive` or `detail-open`. `InteractionSystem` only calls `cancel()` on a *selected* interactable, and `WsssExhibit` registers one only while `idle`/`attracting` — so Escape was inert precisely when a visitor would reach for it. The reducer already supported `detail-open + CLOSE_DETAIL` and `interactive + DEPART`; nothing dispatched them.

**Fix.** `WsssExhibit` consumes `cancel` in its frame loop, resolved against the topmost owner per `interaction-contracts.md` §5: open panel first, then release the scanner grab, then leave. The grab-release path was extracted to a shared `releaseGrab()` so Escape and a second `interact` press cannot diverge.

**Evidence after fix:** `AFTER_ESCAPE state=interactive owner=player` (grab released, camera returned) and `STATE_AFTER_ESCAPE_ON_DIALOG=interactive` (panel closed).

---

## Results by area

| Area | Result | Evidence |
|---|---|---|
| Conventional portfolio (`/`, `/projects`, `/projects/wsss`, 404) | **PASS** | shell.spec.ts, 55 checks |
| Direct WSSS route + hard refresh | **PASS** | SPA fallback holds |
| Facility entry gate | **PASS** | zero 3D requests before the click; chunk requested after |
| Movement (WASD + arrows) | **PASS** | all four axes correct; W1 fixed |
| Camera (behind player, no roll, collision) | **PASS** | `data-camera-owner`; no clipping |
| Interaction (prompt + activate) | **PASS** | reaches `interactive`; B1 fixed |
| Cancellation (Escape) | **PASS** | grab released, panel closed; B2 fixed |
| Detail-panel focus restoration | **PASS** | verified post-fix |
| Scanner drag / stage stepping | **PASS** | reachable and exercised once B1 fixed |
| Reset / re-entry | **PASS** | `DEPART → resetting → idle`; re-entry clean |
| Low quality | **PASS** | DPR/shadows change; no metric or reducer change |
| Reduced motion | **PASS** | OS emulation **and** in-app override |
| Phone viewport 390×844 | **PASS** | two persistent controls; no overflow at 320/768/1440 |
| Fallback — no WebGL2 | **PASS** | plain HTML + working case-study link |
| Fallback — failed asset | **PASS** | error + retry + link, no blank canvas |
| Browser console | **PASS with warnings** | see W2 |
| Bundle size | **PASS** | see below |
| Draw calls / triangles | **PASS** | see below |
| Cleanup | **PASS** | 3× enter/exit returns counters to baseline |

## Measurements

| Artifact | Measured (gzip) | Budget | Headroom |
|---|---:|---:|---|
| Portfolio shell | **104.75 KB** | ≤ 300 KB | 65% |
| 3D runtime chunk | **246.42 KB** | ≤ 750 KB | 67% |
| Debug tooling in production | **0** | 0 KB | — |

| Metric | Desktop | Phone | Budget (high / phone) |
|---|---:|---:|---|
| Draw calls | **18** | **16** | ≤160 / ≤75 |
| Triangles | **870** | **714** | ≤700,000 / ≤180,000 |

The no-Rapier decision holds: `@dimforge/rapier3d-compat` measures **834,324 bytes gzip**, alone exceeding the entire 750 KB chunk budget.

**Bundle guard verified both ways** — exit 0 on the production artifact, exit 1 with `found forbidden "__CK04"` on the e2e artifact. A guard that only ever passes proves nothing.

## Commands and exit codes

| Command | Exit | Result |
|---|---:|---|
| `npm run typecheck` | 0 | 0 b stderr |
| `npm run lint` | 0 | 0 b stderr |
| `npm run test` | 0 | **176 passed**, 18 files, **0 b stderr** |
| `npm run build` | 0 | 342 b (Vite chunk-size notice, W3) |
| `node scripts/check-production-bundle.mjs` | 0 | 4 files, no forbidden symbols |
| `npx playwright test` (all suites) | 0 | **144 passed, 3 skipped, 0 failed** |

## Warnings

**W1 — mirrored strafe (FIXED).** `D` moved −x where the player's right is +x. The right vector was written as `(cos yaw, -sin yaw)` — the *negation* of `forward × up`. Corrected to `(-cos yaw, sin yaw)`, derived from the cross product rather than assumed. Four direction assertions added to `stepPlayer.test.ts`. Browser-verified at the facility yaw: W dz −4.95, S dz +4.60, A dx −5.02, D dx +4.87.

**W2 — console warnings in the facility (no errors).** Shell routes are completely clean (`[]` on all three browsers). The facility emits, all as `warning`:
- `THREE.Clock` is deprecated — use `THREE.Timer`
- `THREE.WebGLShadowMap: PCFSoftShadowMap` is deprecated — using `PCFShadowMap`
- Chromium GL driver "GPU stall due to ReadPixels" (headless noise, self-limiting)

The first two are our own API choices and are cheap to update. **Zero console errors anywhere.**

**W3 — Vite chunk-size notice.** The 3D chunk is 908 KB *uncompressed* against Vite's 750 KB default threshold. The project budget is on gzip (246 KB), so this is cosmetic; raise `chunkSizeWarningLimit` to silence it.

**W4 — synthetic layers.** Scanner content is deterministic generated data, not model output. The mandatory non-dismissible label *"Illustrative placeholder — generated pattern, not model output. Real qualitative figures pending image-licence review."* is present and visible. Verified.

**W5 — `WSSS.hasExhibit` is `false`.** Must flip on merge.

**W6 — 3 Playwright skips.** Two are the documented WebKit tab-order cases (Safari excludes links from Tab order without Full Keyboard Access); one is a deliberate duplicate-screenshot skip.

## Test-infrastructure correction

Playwright `workers` is capped at 3 locally. The default (half of 16 cores) oversubscribed the GPU once the facility specs ran: pure-DOM specs in `shell.spec.ts` timed out at 20s+ despite passing in ~0.5s in isolation. Each suite was run alone to confirm the failures were contention before anything was changed — `shell.spec.ts` 55/55 in 30s, the flagged facility test 1/1 in 27s. **No assertion was weakened.** The full suite went from 5.4m with 7 spurious failures to 4.0m with none.

## Not tested, and why

- **Real device performance / frame rate.** Headless GPU timings are not representative; `performance-budget.md` §12 expects manual measurement on hardware.
- **Scanner sub-pixel drag precision.** Coarse behaviour verified; fine positioning not measured numerically.
- **Firefox.** Outside the configured browser matrix.
- **Automated accessibility (axe).** `@axe-core/playwright` is not installed; out of scope.

## Files changed

Verification pass (tests and report only):
```
docs/verification/slice-1.md                   this report
e2e/verification-slice1.spec.ts                QA suite
src/input/InputManager.pressedBuffer.test.ts   B1 regression guard
test-results/verification-artifacts/*.png      12 screenshots
```

Remediation pass (production fixes, applied after the FAIL verdict was recorded):
```
src/input/InputManager.ts                      sample() no longer drains; endFrame() added
src/contracts/input.ts                         endFrame() on InputManagerLike
src/experience/core/InputFrameReset.tsx        NEW — drains the buffer last each frame
src/experience/ExperienceRoot.tsx              mounts InputFrameReset last
src/experience/exhibits/wsss/WsssExhibit.tsx   consumes cancel; shared releaseGrab()
src/experience/player/stepPlayer.ts            corrected right vector
src/experience/player/stepPlayer.test.ts       +4 direction assertions
src/input/InputManager.test.ts                 frame boundary is endFrame()
playwright.config.ts                           workers capped at 3 locally
```
