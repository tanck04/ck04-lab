---
name: exhibit-builder
description: Plan, implement, or review a project exhibit inside the CK-04 facility. Use when creating an exhibit, room, station, trigger zone, project interaction, technical explanation, metrics display, case-study transition, reset behavior, or exhibit-specific loading and error states.
user-invocable: true
argument-hint: "<project slug or exhibit task>"
---

# Exhibit builder

Build one memorable, truthful interaction around the project's strongest
technical idea. Do not create a room that is only a decorated project card.

The requested exhibit or task is:

`$ARGUMENTS`

## Read first

Read:

1. `docs/vision.md`
2. `docs/world-map.md`
3. `docs/visual-language.md`
4. `docs/interaction-contracts.md`
5. `docs/performance-budget.md`
6. `.claude/skills/exhibit-builder/exhibit-brief-template.md`
7. the relevant project content, README, screenshots, metrics, and source files

Do not infer achievements, metrics, ownership, production usage, or model quality
that are not supported by the project evidence.

## Required exhibit structure

Every exhibit must define these parts:

1. **Approach and trigger zone**
2. **Attract state**
3. **Introduction sequence**
4. **Primary interaction**
5. **Technical explanation**
6. **Evidence and metrics**
7. **Limitation or trade-off**
8. **Case-study and source links**
9. **Exit and reset behavior**
10. **Loading, unavailable, and error states**
11. **Keyboard, touch, reduced-motion, and non-WebGL alternatives**

The sequence may be compressed for archive exhibits, but no item may be omitted
without documenting why.

## Step 1 — Establish project truth

Before designing the exhibit, extract:

- problem being solved
- intended user
- user's role and contribution
- core technical mechanism
- strongest supported result
- most important limitation or failure
- links and media that can be published
- runtime dependencies and paid APIs
- data or content that must not be exposed

Write unsupported or ambiguous claims under `Needs verification`. Do not silently
turn them into portfolio copy.

## Step 2 — Write the exhibit thesis

Use this form:

> Visitors will understand **[technical idea]** by **[physical or visual
> interaction]**, and will leave with evidence that **[supported conclusion]**.

The thesis must contain one technical idea. If it contains "and" more than once,
the exhibit is probably trying to do too much.

## Step 3 — Choose the exhibit class

### Flagship room

Use only for Vantage, WSSS, OneClickOps, or Recall unless `docs/vision.md`
changes.

Requirements:

- one signature interaction
- one authored introduction
- two or more levels of technical depth
- metrics or concrete evidence
- a limitation or failure analysis
- dedicated asset and performance budget
- normal case-study route

### Medium station

Use for UDD and the HR AI agent.

Requirements:

- one focused interaction
- compact technical explanation
- one important result or system property
- case-study route

### Archive exhibit

Use for CrimeWatch and BTOMS.

Requirements:

- understandable in under 30 seconds
- one small interaction or animated system diagram
- clear ownership and role context
- case-study or repository link

Do not expand a lower-priority project merely because an asset or effect is
available.

## Step 4 — Design the primary interaction

The primary interaction must:

- be understandable without instructions longer than one sentence
- directly represent a real technical mechanism or product flow
- produce an immediate visual and audio response
- have a deterministic public-demo path
- reset reliably
- work with keyboard and touch
- expose the same evidence without 3D
- avoid paid API calls by default
- avoid fake randomness that changes the technical conclusion

Good examples:

- drag a scanner between WSSS experiment outputs
- choose a Vantage composition and see guidance update
- inspect an incident and advance a guarded OneClickOps runbook
- watch Recall accept or reject an exact source span
- compare UDD model disagreement across domains

Bad examples:

- press a button to make generic particles appear
- walk into a room and read a long wall of text
- use a chatbot that merely describes the project
- play an unrelated minigame
- display a fake "AI thinking" animation with no meaningful state

## Step 5 — Define the state machine

Use the global exhibit states from `docs/interaction-contracts.md`.

At minimum, document:

```text
unloaded
→ loading
→ idle
→ attracting
→ introducing
→ interactive
→ detail-open
→ resetting
→ idle
```

Also define transitions to:

```text
unavailable
error
fallback
```

For every state, specify:

- visible 3D content
- visible HTML content
- accepted inputs
- camera ownership
- audio behavior
- analytics event, if any
- cleanup behavior

Do not store high-frequency animation state in React state. Keep per-frame values
inside the 3D or animation layer and expose only meaningful state transitions to
the application store.

## Step 6 — Define module ownership

Before editing, state:

- files the feature owns
- shared interfaces it consumes
- events it emits
- assets it loads
- routes it adds
- files it must not modify
- dependencies it proposes to add

When working in parallel, avoid modifying shared roots such as the main
experience component, global stylesheet, project registry, package manifest, or
global store unless that change was assigned explicitly.

## Step 7 — Implement in vertical slices

Use this order:

1. semantic HTML case-study content
2. exhibit state machine and stub trigger
3. greybox interaction
4. keyboard and touch behavior
5. real project data
6. final assets and materials
7. camera, sound, and authored motion
8. loading, error, low-quality, and reduced-motion variants
9. automated tests and screenshots
10. performance and visual review

Do not start with final Blender assets.

## Step 8 — Verification

Before marking complete:

- run `/verify-experience <exhibit slug>`
- compare behavior with the exhibit brief
- test direct case-study URL
- test entering, interacting, leaving, and re-entering
- test rapid repeated input
- test asset failure
- test keyboard-only use
- test phone viewport and touch controls
- test reduced motion
- test low quality
- verify every metric and claim against project evidence
- check that leaving the room releases listeners, timers, audio, and large assets

## Deliverables

For a planning task, create a completed exhibit brief using the bundled template.

For an implementation task, return:

- files changed
- behavior implemented
- evidence used
- tests run
- screenshots created
- performance impact
- known limitations
- follow-up work that remains outside the requested scope
