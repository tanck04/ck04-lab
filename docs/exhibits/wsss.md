# Exhibit brief — `wsss`

**Status:** Draft — planning only, nothing implemented
**Owner:** main session (contracts) + three-engineer B (exhibit) + technical-artist (layers)
**Exhibit class:** Flagship room
**Wing:** Vision and Perception — accent signal cyan `#6ADCF5`
**Last updated:** 2026-07-31

---

## 1. Project truth

### Problem

Dense per-pixel segmentation labels are expensive to produce. Sparse seed points
and image-level tags are cheap. The project asks how much of the gap a frozen
foundation model can close on its own.

### Intended user

Researchers and practitioners deciding whether frozen self-supervised features
plus a light decoder are enough for a segmentation task, versus paying for dense
annotation or fine-tuning a backbone.

### My contribution

Verbatim from the repository: *Experiments 3–5, results, ablation study,
qualitative results, failure analysis, discussion and conclusion.*

Forrest Chen owned environment setup, problem setup and supervision design,
feature extraction, model architecture, and Experiments 0–2. **This is a
two-author course project and the exhibit must say so.**

### Core mechanism

A frozen DINOv2 ViT-S/14 turns a 448×448 image into a 32×32 grid of 384-dim
patch features, with no gradients reaching the backbone. A small decoder — 8K
parameters linear, or 104K two-layer — maps those patches to 21 class logits,
bilinearly upsampled to image resolution. Supervision is simulated from VOC
masks: class regions are eroded, then ~5% of foreground and ~0.5% of background
pixels are kept as seeds; everything else is unlabeled and contributes no loss.
Training signals are added incrementally: seed cross-entropy, image-level tag
BCE on log-sum-exp-pooled logits, and a feature-aware smoothness penalty. Two
further stages were tested: confidence-thresholded self-training, and SAM-based
shape refinement of pseudo-label components.

### Strongest supported evidence

An 8K-parameter linear head trained on ~5% seeds reaches **0.783 mIoU**, within
about four points of the **0.822** full-mask upper bound. Adding decoder capacity
and feature-aware smoothness reaches **0.817** — within half a point of full
supervision, using no dense masks for training.

### Important limitation or failure

Both refinement stages made results worse. Self-training at τ=0.80 dropped mIoU
to **0.726** (−0.09) while covering 27.8% of previously unlabeled pixels — it
propagated the teacher's errors into the student. SAM refinement dropped it
further to **0.648** (−0.17): SAM is class-agnostic, so it cleans up mask shape
without correcting the semantic label underneath.

Separately, the headline numbers are **not comparable to published WSSS
benchmarks** (typically 0.65–0.70) because seeds are sampled from the
ground-truth masks of the same images, and evaluation is at 448×448 rather than
native resolution.

### Publishable links and media

- Repository — `https://github.com/tanck04/wsss`
- Report PDF — `https://github.com/tanck04/wsss/blob/main/wsss_dinov2.pdf`
- Notebook — `https://github.com/tanck04/wsss/blob/main/wsss_dinov2.ipynb`
- `images/qualitative/compare_*.png` — five per-method comparison grids
- `images/qualitative/fullsup_upper_bound/*.png` — three full-supervision examples
- `images/weak_labels/train_0000_problem_setup.png` — supervision-design figure
- `images/plots/` — DINOv2 patch-feature-norm visualisations

### Runtime dependencies

**None at runtime.** Every figure is a precomputed image and every number is a
static value. No model executes in the browser, no inference endpoint is called,
and no paid API is involved — which satisfies CLAUDE.md's rule that all paid API
outputs are precomputed for the public demo. DINOv2 and SAM weights are never
shipped.

### Sensitive or non-publishable material

- **PASCAL VOC 2012 imagery.** Every qualitative figure is rendered over VOC
  photographs. VOC's terms cover research use; redistributing the images on a
  personal portfolio is a separate question and is **not yet cleared**. See
  Needs verification.
- Course submission material, grades and any instructor feedback are out of
  scope and must not appear.
- `checkpoints/*.pt` are not published and are not needed.

### Needs verification

| # | Item | Why it is not settled |
|---|---|---|
| V1 | **Licence to republish VOC-derived figures** | Blocks the entire scanner interaction. Must be resolved before the technical-artist re-encodes any layer. If it fails, fall back to the DINOv2 feature-norm plots and an abstract diagram, which contain no VOC photography. |
| V2 | Seed-density ablation (1% → 0.795, 5% → 0.783, 10% → 0.765) | The source itself calls this inverted and unresolved, and attributes it to a likely class-balance side effect. **Must not be presented as a finding.** Already flagged `needsVerification: true` in `src/content/projects.ts`. |
| V3 | Per-class IoU breakdowns | Present in checkpoint `val_stats` but not transcribed into the README. Not currently quotable. |
| V4 | Wall-clock training/inference timings | Not recorded in the source. Do not state performance claims. |
| V5 | **Which experiments have a qualitative panel** | `mylibs/vis.py::compare_models_on_single_sample` builds one row per model in the `models` dict passed by the notebook, so the panel set is whatever that call included. The README's qualitative table names **four**: seed-only, seed+tag, +smoothness, self-training — **no SAM row**. The ring is therefore specified as four stations. Confirm against `compare_0103.png` before layer prep; if a SAM panel exists, add a fifth station. |

Nothing in this brief asserts production deployment, real-world usage, or model
quality beyond the validation numbers above.

---

## 2. Exhibit thesis

> Visitors will understand **why a class-agnostic refinement stage can sharpen a
> mask while making it less correct** by **dragging a scanner across a validation
> image to swap between each experiment's prediction and its error map**, and
> will leave with evidence that **SAM refinement produced tidier boundaries and
> cost 0.17 mIoU**.

One technical idea: *shape quality and semantic correctness are different axes,
and an error map is what separates them.* The frozen-features headline is carried
by the metric column and Layer 1, not by the interaction.

---

## 3. Visitor takeaway

**A recruiter who spends 20 seconds should understand:** this is a computer-vision
segmentation project; a scanner reveals where the model is wrong; the person
built and analysed the parts that failed and reports them.

**A recruiter who spends 90 seconds should understand:** frozen DINOv2 features
plus a tiny trained head get within half a point of full supervision using ~5%
seed labels; two refinement stages that sound like improvements measurably hurt;
the exhibit names which experiments were Tan's and which were his collaborator's.

**A technical interviewer who opens the case study should understand:** the exact
supervision simulation, the loss composition, the full seven-row results table
with pixel accuracy, why self-training propagated teacher error at τ=0.80, why a
class-agnostic mask refiner cannot fix semantics, the benchmark-comparability
caveat, and the unresolved seed-density ablation.

---

## 4. Spatial concept

### Room silhouette

A tall cylindrical chamber — the "reactor" of `world-map.md` §5.2 — using greater
vertical scale than neighbouring rooms. A circular walkway rings a sunken floor.
The hero display is a large vertical image plane at the far arc, tilted slightly
toward the entry.

### Entry sightline

From the doorway the visitor sees, in one glance: the hero image with its mask
already visible, the vertical scanner line resting at the left edge, and the
metric column to its right. `world-map.md` §5.2 requires the hero image and mask
to be readable from entry — nothing may occlude that axis.

### Hero object

**The circular image scanner.** A cyan-edged vertical bar on a circular track
crossing the hero plane. Left of the bar shows one layer, right shows the other.
The bar is the only saturated cyan object in the room.

Supporting elements, all from `world-map.md` §5.2:

- **Sparse-seed emitter** — a low plinth projecting the seed-point pattern onto a
  small secondary plane, showing what the decoder actually trains on.
- **Patch-feature grid** — a 32×32 lattice etched into the floor beneath the hero
  plane, communicating the resolution ceiling.
- **Experiment selection ring** — **four** detented stations around the walkway,
  one per experiment that has a qualitative panel (seed-only, seed+tag,
  +smoothness, +self-training), each with an engraved label. The station count is
  set by the available figures, not by the results table, which has seven rows —
  see V5. The metric column still carries all seven.
- **Prediction and error-map displays** — the two layers the scanner swaps.
- **Metric column** — a tall mono-type panel beside the hero plane carrying mIoU
  and pixel accuracy for the selected stage, as real DOM.
- **Failure-analysis inspection points** — two floor markers at the self-training
  and SAM stations where the error map is pre-framed on a regressed region.

### Exit sightline

The doorway stays visible from every ring station; the atrium's light is visible
through it. No station turns the visitor away from the exit.

### Wayfinding and accent colour

Signal cyan marks exactly four things: the scanner bar, the active ring station,
the focused interactable prompt, and the selected metric row. Everything else is
graphite, mist ceramic and calibrated white — honouring the ≥80% neutral rule.
The two regression stations additionally carry an engraved "REGRESSION" label, so
the bad results are never signalled by colour alone.

---

## 5. Interaction

### One-sentence instruction

> Drag the scanner across the image to compare the prediction with its error map.

### Trigger

A trigger zone on the walkway, enter radius 4.0 m, exit radius 5.5 m (hysteresis
per `interaction-contracts.md` §6). Entering registers the interactable, begins
layer preload, and raises the attract cue. It never opens a panel by itself.

### Immediate feedback

Grabbing the scanner snaps the bar to the pointer/keyboard axis within one frame
and the metric column's active row highlights. Every scanner movement changes
visible pixels immediately — there is no "thinking" delay, because nothing is
computed.

### Primary interaction loop

1. Approach → attract cue → prompt `E  Inspect experiment`.
2. Activate → the scanner is grabbed, player movement is frozen (refcounted), the
   camera holds a fixed framing of the hero plane.
3. Drag left/right → the wipe reveals prediction on one side, error map on the
   other. The error map's encoding is fixed by `mylibs/vis.py::make_error_map`:
   **black = correct, red `rgb(220,20,60)` = misclassified, white = ignore/void.**
   A small HTML legend states this — the exhibit must not rely on the visitor
   inferring it.
4. Step the experiment stage → the pair of layers swaps to that experiment, the
   metric column updates, and the scanner position is preserved so the comparison
   stays honest across stages.
5. The arc the visitor walks: seed-only → +tags → +smoothness (best, 0.817) →
   +self-training (error visibly blooms, 0.726). That contrast **is** the
   exhibit. The SAM regression to 0.648 is carried by the metric column and the
   failure-analysis panel, since it has no qualitative panel (V5).
6. Open detail → HTML panel with the loss composition and the failure analysis.

### Completion state

Not a puzzle — there is no win. The exhibit marks itself *seen* once the visitor
has viewed at least one regression stage with the scanner past 25% travel. That
flag only drives the atrium's "visited" marker; it gates nothing.

### Replay/reset

Leaving the trigger radius sends `DEPART` → `resetting`: scanner returns to the
left edge, stage returns to Experiment 3, camera claim is released, movement
freeze is released, timers cleared. Re-entry starts clean. Reset takes ≤ 250 ms.

### Keyboard mapping

While the exhibit is `interactive` and grabbed, it scopes input. Movement is
frozen only during grab and is always restored on release, per
`interaction-contracts.md` §7.

| Key | Action | Notes |
|---|---|---|
| `E` / `Enter` | grab / release scanner | mapped to `interact` |
| `←` / `→` | move scanner | held = continuous; scoped, so it does not drive movement while grabbed |
| `Shift` + `←`/`→` | move scanner in 1% steps | fine positioning |
| `[` / `]` | previous / next experiment stage | new scoped actions |
| `1`–`4` | jump to experiment stage | direct access; one per ring station |
| `Space` | swap which layer is left vs right | reveals the same comparison inverted |
| `Escape` | release grab, then close panel, then leave | mapped to `cancel` |
| `Tab` | move focus into the HTML metric panel | never trapped outside `detail-open` |

New `InputAction` members required: `exhibit-axis-decrease`, `exhibit-axis-increase`,
`exhibit-step-prev`, `exhibit-step-next`, `exhibit-toggle-layer`. These are a
contract change and must be approved in `src/contracts/input.ts` by the main
session — the exhibit must not invent raw key handling.

### Touch mapping

Persistent controls stay at two, per §4:

- virtual thumb-stick — movement
- context button — grab / release

While grabbed, a horizontal drag anywhere on the canvas moves the scanner, and a
non-persistent stage stepper (`‹ Exp 3 ›`) appears above the safe area. It
disappears on release. The HTML metric panel is never covered by the thumb
controls; on phone the panel docks to the top.

### Reduced-motion behavior

- No authored introduction — a 120 ms cut replaces the camera move.
- Seed-emitter particle drift and any ambient rotation stop entirely.
- The scanner tracks input 1:1 with no easing, lag or overshoot.
- Stage changes swap layers instantly instead of crossfading.
- Metric values appear at their final value; no count-up.
- No autoplay wake-up when the visitor enters.
- All state feedback — active stage, scanner position, metric row — stays visible.

The scanner drag itself is preserved, since the motion *is* the evidence; only
its embellishment is removed.

### Non-WebGL equivalent

`WsssFallback` renders pure HTML: the two layer images side by side with a native
`<input type="range">` wipe control that requires no WebGL, the full results
table, the failure analysis, and the case-study link. It must convey the same
technical evidence as the 3D interaction. If even images are unavailable, the
results table and prose remain — the route never becomes a dead end.

---

## 6. Exhibit state table

| State | 3D content | HTML content | Inputs | Camera | Audio | Exit/cleanup |
|---|---|---|---|---|---|---|
| `unloaded` | Room shell + greybox plinth; no layer textures | Case-study link visible | movement only | player | room ambience | nothing allocated |
| `loading` | Plinth + determinate progress ring | "Loading exhibit layers", % , "View case study" link, cancel | movement only | player | unchanged | abort fetch on leave |
| `idle` | Hero plane at Experiment 3, scanner parked left | Exhibit title + one-line summary | movement only | player | ambience | none |
| `attracting` | Scanner edge pulses once per 4 s; ring station lights | Prompt `E Inspect experiment`, exposed to AT | movement, `interact` | player | subtle cue | cancel cue on depart |
| `introducing` | 900 ms push-in to hero framing | Instruction sentence | `cancel` skips | **exhibit** (≤1600 ms cap) | one short cue | auto-release on cap |
| `interactive` | Scanner live, layers swap, metric column lit | Live metric panel, stage label, instruction | scoped exhibit actions | exhibit (fixed framing) | short wipe tick | release grab + freeze |
| `detail-open` | Scene dimmed, scanner frozen in place | Panel: loss composition, failure analysis, caveats, links | panel focus; `Escape` closes | exhibit, static | ambience ducked | restore focus to prompt |
| `resetting` | Scanner returns left, stage → Exp 3 | "Resetting" status, ≤250 ms | none | released → player | ambience restored | timers, tweens cleared |
| `unavailable` | Plinth + engraved notice | "Layers exceed this device's texture budget", link to fallback | movement only | player | ambience | never allocates textures |
| `error` | Plinth + neutral error marker | Cause, **Retry**, case-study link | `interact` retries | player | ambience | free partial textures |
| `fallback` | No 3D layers | Full `WsssFallback` HTML comparison | DOM only | player | ambience | n/a |

**`unavailable` is used, not omitted:** a phone at low quality whose remaining
texture budget cannot hold two 1024² layers plus the room enters `unavailable`
and is routed to `fallback` rather than silently degrading the evidence.

Per-frame values — scanner position, wipe uniform, pointer delta, camera lag —
live in refs, the material uniform and the Rapier/Three layer. Only semantic
transitions and a ≤10 Hz throttled `ExhibitSnapshot` reach the store.

---

## 7. Technical depth

### Layer 1 — ambient understanding

Read while walking past: a segmentation image with a visible mask, a scanner
line, and a metric column. Takeaway — *this project measures how wrong a
segmentation is.*

### Layer 2 — interactive explanation

30–90 seconds: stepping the ring shows accuracy climbing to 0.817 then falling to
0.726 and 0.648, while the error map visibly grows. Takeaway — *adding refinement
stages made it worse, and here is where.*

### Layer 3 — case study

`/projects/wsss`, already implemented: research question, technical approach,
contribution split, seven-row results table, failure analysis, limitations,
unresolved ablation, sources. Reachable from the exhibit, the fallback, every
loading state, and the nav.

---

## 8. Evidence presentation

Every row resolves to `evidenceId: "results-table"` in `src/content/projects.ts`,
which cites the repository README results table.

| Claim | Evidence | Source file or URL | Display location |
|---|---|---|---|
| Full mask, two-layer: 0.822 mIoU / 0.962 px acc | Results table | `README.md#results` | Metric column (upper bound), case study |
| Seeds only, 8K linear: 0.783 / 0.948 | Results table | `README.md#results` | Ring station 1, metric column |
| Seeds + tags, linear: 0.784 / 0.948 | Results table | `README.md#results` | Ring station 2 |
| Seeds + tags, two-layer: 0.810 / 0.957 | Results table | `README.md#results` | Metric column only — not in the qualitative figure (V5) |
| + smoothness: 0.817 / 0.958 | Results table | `README.md#results` | Ring station 3, marked best |
| + self-training τ=0.80: 0.726 / 0.920 | Results table | `README.md#results` | Ring station 4, marked REGRESSION |
| + SAM refinement: 0.648 / 0.880 | Results table | `README.md#results` | Metric column + failure panel (no qualitative panel — V5) |
| Error map encoding: black correct / red wrong / white ignore | `mylibs/vis.py::make_error_map` | `mylibs/vis.py` | HTML legend beside the scanner |
| Pseudo-labels covered 27.8% of pixels | README takeaways | `README.md#results` | Failure-analysis point A |
| SAM is class-agnostic; shape ≠ semantics | README takeaways + known failure modes | `README.md` | Failure-analysis point B, panel |
| Sample 2007_003134: 0.171 → 0.223 → 0.602 → 0.369 | Qualitative comparison table | `README.md` qualitative section | Panel, when that sample is loaded |
| Tag loss alone contributes +0.001 | README takeaways | `README.md` | Panel, Layer 3 |
| Not comparable to published WSSS benchmarks | Caveats section | `README.md#caveats...` | Metric column footnote + case study |
| Thin structures lost; adjacent regions merge | Known failure modes | `README.md` | Failure-analysis points |
| Contribution: Experiments 3–5, results, ablation, qualitative, failure analysis, discussion, conclusion | Contributions section | `README.md#contributions` | Panel + case study |
| Seed-density ablation | **Unresolved in source** | `README.md#caveats...` | **Case study "Unresolved" only — never the metric column** |

---

## 9. Assets

All source figures are 1.5–5.7 MB PNG grids and **must not ship as-is**. The
technical-artist crops each grid into single-purpose layers and re-encodes.
**Blocked on V1 (licence).**

| Asset | Source | Licence | Raw size | Target size | LOD/fallback |
|---|---|---|---|---|---|
| Prediction layer ×4 stages | `compare_0103.png` crops | **V1 — unresolved** | 4.01 MB grid | ≤120 KB each, 1024², AVIF w/ WebP fallback | 512² on low/phone |
| Error-map layer ×4 stages | `compare_0103.png` crops | **V1 — unresolved** | (same grid) | ≤120 KB each, 1024² | 512² on low/phone |
| Seed-pattern figure | `train_0000_problem_setup.png` | **V1 — unresolved** | 1.49 MB | ≤80 KB, 1024×512 | omit on low |
| Full-supervision reference | `fullsup_upper_bound/*.png` | **V1 — unresolved** | 1.9–2.4 MB | ≤120 KB, 1024² | omit on low |
| Patch-feature-norm plot | `images/plots/` | Derived from model output, no VOC photo — **safest asset** | — | ≤60 KB | floor etch fallback |
| Room shell, walkway, ring | Authored primitives → Blender | Original work | — | ≤ 60k tris | greybox primitives in slice 1 |
| Scanner bar + track | Authored | Original work | — | ≤ 5k tris | primitive |
| Metric column | HTML overlay, not geometry | n/a | — | 0 | n/a |

Eight layer images at ≤120 KB is ~0.96 MB — the dominant cost, and the reason for
the transfer budget below. `ASSET_LICENSES.md` must record every entry before any
file lands (CLAUDE.md performance rules).

**Crop constraint.** `vis.py` burns matplotlib titles into every panel —
`pix acc=0.951, sample mIoU=0.602` and the model name are part of the pixels. The
crop must exclude those titles. Shipping them would bake metric text into a
texture, violating `interaction-contracts.md` §12 ("do not render essential
paragraphs as canvas text or textures") and putting numbers on screen that no
longer track `src/content/projects.ts`. Every value the visitor reads must come
from the DOM metric column.

---

## 10. Performance allocation

- **Maximum room transfer:** 2.0 MB total — ≤1.0 MB layers, ≤0.8 MB geometry and
  materials, ≤0.2 MB overhead. Proposed for this exhibit; `performance-budget.md`
  §4 sets JS budgets but no per-room transfer figure, so this is a new allocation
  requiring approval.
- **Maximum exhibit code:** **≤120 KB gzip** (§4, individual exhibit code).
- **Maximum active triangles:** ≤100,000 for the hero machine (§6 flagship hero);
  room total must keep the active scene within ≤700k high / ≤250k low / ≤180k phone.
- **Maximum draw calls:** ≤160 high, ≤120 medium, ≤90 low, ≤75 phone (§7),
  measured from the entry sightline and from the scanner framing.
- **Maximum texture memory estimate:** ≤90 MB for this room, inside the ≤300 MB
  high / ≤120 MB phone active totals (§5). Two 1024² RGBA layers ≈ 8 MB with
  mips; the 512² phone LOD ≈ 2 MB.
- **Shadow-casting lights:** **1**, keyed on the hero plane. All other light is
  baked or ambient (`visual-language.md` §8).
- **Active physics bodies:** static colliders only — walkway, ring, plinths.
  The scanner is kinematic and driven directly, not simulated.
- **Post-processing:** **none.** Controlled bloom on the scanner edge is deferred
  until after a budget measurement (`performance-budget.md` §9).
- **Unload policy:** layer textures are disposed when the visitor leaves the
  Vision wing, not merely the room, so pacing back and forth does not thrash.
  `ExhibitHandle.dispose()` frees textures, render targets, geometry, materials,
  timers and listeners. Three enter/exit cycles must return
  `renderer.info.memory` counts to baseline.

---

## 11. Module contract

### Owned files

```
src/experience/exhibits/wsss/index.ts              ExhibitDefinition
src/experience/exhibits/wsss/WsssExhibit.tsx       root, consumes ExhibitProps
src/experience/exhibits/wsss/ComparisonScanner.tsx scanner + wipe material
src/experience/exhibits/wsss/ExperimentRing.tsx    five stage stations
src/experience/exhibits/wsss/SeedEmitter.tsx       seed-pattern plinth
src/experience/exhibits/wsss/scannerModel.ts       pure maths, no three import
src/experience/exhibits/wsss/scannerModel.test.ts
src/experience/exhibits/wsss/layers.ts             layer manifest + preload
src/experience/exhibits/wsss/WsssFallback.tsx      non-WebGL HTML equivalent
public/data/wsss/**                                re-encoded layers
assets/manifests/wsss-layers.json                  provenance + licence
```

### Consumed interfaces

`ExhibitProps`, `ExhibitHandle`, `ExhibitDefinition`, `ExhibitSnapshot`,
`ExhibitState`/`ExhibitEvent` (via the reducer), `Interactable`, `InputManager`,
`CameraClaim`/`CameraArbiter`, `QualityMode`. All from `src/contracts/**`, which
is frozen for the slice.

### Emitted events

Only through `send(ExhibitEvent)` and the throttled `publish(ExhibitSnapshot)`.
Snapshot payload: headline, instruction, active stage label, mIoU, pixel
accuracy, `evidenceId`, and the comparability caveat. No analytics transport
exists yet; event names must validate against the allowlist in
`src/platform/analytics.ts` when it does.

### Routes

**None.** The exhibit adds no route. `/projects/wsss` already exists and is
owned by the main session. Deep-linking is `/facility?to=wsss`, parsed by
`FacilityRoute`.

### Shared files requiring approval

- `src/contracts/input.ts` — the five new scoped `InputAction` members
- `src/experience/exhibits/registry.ts` — registration entry
- `src/content/projects.ts` — flipping `hasExhibit` to `true` on completion
- `ASSET_LICENSES.md` — one row per shipped layer
- `package.json` — **no new dependency is proposed**

The exhibit proposes patches to these; it does not edit them.

### Explicitly out of scope

Live inference of any kind; DINOv2 or SAM weights in the browser; the shared
image/scanner/annotation system that Vantage will eventually co-own (extracting a
shared system from one consumer is a guess — `world-map.md` §5.3); audio design
beyond one short wipe tick; per-class IoU visualisations (V3); training-curve
charts; any second exhibit; fast travel; the facility map.

---

## 12. Acceptance criteria

- [ ] Project claims are verified — every metric resolves to `results-table`; the seed-density ablation appears only as unresolved; the contribution split names both authors.
- [ ] **V1 licence resolved** before any VOC-derived layer is committed.
- [ ] Greybox interaction is understandable from the one-sentence instruction alone, with no tutorial.
- [ ] Semantic HTML contains all essential evidence — exact mIoU and pixel accuracy are DOM text with tabular numerals, never canvas text.
- [ ] Keyboard path works end to end: approach, grab, scan, step stages, open panel, Escape, leave, re-enter.
- [ ] Touch path works on a 390×844 viewport with no more than two persistent thumb controls, and the metric panel is never occluded.
- [ ] Reduced-motion behavior works: no intro, no ambient drift, no easing, instant stage swaps, all feedback still visible.
- [ ] Low-quality behavior works: 512² layers, no bloom, reduced DPR — and **changes no metric value and no interaction logic** (§17).
- [ ] Asset failure produces a usable fallback: a failed layer fetch enters `error` with retry plus a working case-study link, never a blank plane.
- [ ] `unavailable` routes constrained phones to `fallback` rather than degrading evidence.
- [ ] Re-entry works after reset; 20 rapid `E` presses leave the machine in a legal state.
- [ ] Direct case-study route `/projects/wsss` works and survives a hard refresh.
- [ ] The scanner's continuous position never appears in a React state update — verified by a commit-count ceiling during 5 s of dragging.
- [ ] Exhibit code ≤120 KB gzip; room transfer ≤2.0 MB; draw calls within §7 per mode.
- [ ] Three enter/exit cycles return geometry and texture counts to baseline; no listener, timer, audio or asset leak remains.
- [ ] No file under `src/experience/exhibits/wsss/` imports another exhibit or the facility layer — enforced by the ESLint rule restored per ADR 0001.
- [ ] `/verify-experience wsss` passes and screenshots are recorded.

---

## 13. Open decisions

| Decision | Options | Owner | Deadline |
|---|---|---|---|
| **V1** — republish VOC-derived figures? | (a) confirm VOC terms permit it; (b) ship only the feature-norm plots + abstract diagram, no VOC photography; (c) request permission | User | **Before technical-artist starts — blocks §9 entirely** |
| Which sample drives the scanner | `compare_0103.png` (recommended — widest legible spread, 0.171→0.602→0.369) vs. offering a sample selector | User / three-engineer B | Before layer prep |
| **V5** — does a SAM qualitative panel exist? | (a) four ring stations as specified; (b) add a fifth if `compare_0103.png` has a SAM row | three-engineer B | Before ring layout |
| Extend `InputAction` vs. exhibit-local action set | (a) add five scoped members to the shared union (recommended, keeps one abstraction); (b) exhibit-local map | Main session | Before contracts freeze |
| Freeze movement during grab | (a) freeze on grab, restore on release (recommended); (b) never freeze, use dedicated non-movement keys | three-engineer A | Before input scoping is built |
| Show Experiment 0/0b upper bound on the ring | (a) metric column only (recommended — five stations already); (b) sixth station | three-engineer B | Before ring layout |
| Scanner edge bloom | (a) none in first pass (recommended); (b) add after budget measurement | technical-artist | After first perf run |
| Per-room transfer budget of 2.0 MB | approve as written, or record a §21 budget change | User | Before layer prep |

---

## 14. Implementation order

Per Step 7, and explicitly **not** starting with Blender:

1. ~~Semantic HTML case-study content~~ — **already shipped** at `/projects/wsss`.
2. Exhibit state machine + stub trigger, against the frozen contracts.
3. Greybox interaction: two flat-coloured planes, a box scanner, five ring markers.
4. Keyboard and touch behavior.
5. Real layer data (**gated on V1**).
6. Final assets and materials.
7. Camera framing, one wipe tick, authored intro.
8. Loading, error, low-quality, reduced-motion, `unavailable` and fallback variants.
9. Automated tests and screenshots.
10. Performance and visual review.

Steps 2–4 can proceed immediately and prove the whole interaction with no VOC
imagery at all, which is the cheapest way to de-risk V1.
