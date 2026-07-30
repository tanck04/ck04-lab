---
name: visual-language
description: Apply and review the CK-04 research facility's visual language, including colour, materials, typography, lighting, camera behavior, UI composition, and motion. Use proactively whenever work changes the visible 3D world, project exhibits, robot, menus, overlays, loading states, or screenshots.
user-invocable: true
---

# CK-04 visual language

Use this skill as a standing art-direction contract. Do not invent a new visual
language for an individual feature.

## Read before making visible changes

Read:

1. `docs/vision.md`
2. `docs/visual-language.md`
3. `docs/world-map.md` when the task changes spatial layout
4. `docs/interaction-contracts.md` when the task changes camera or interaction
5. `docs/performance-budget.md` when the task adds lights, effects, geometry,
   textures, video, or animation

If these documents disagree, stop the visible implementation and report the
contradiction. Prefer an explicit decision over silently combining both rules.

## Core direction

The facility is a credible near-future research environment, not a neon arcade,
spaceship, cyberpunk alley, generic game level, or photorealistic laboratory.

Target this balance:

- 60% restrained industrial/product design
- 25% cinematic atmosphere
- 15% playful interactive character

The result must feel intentionally designed for a professional AI and software
engineer. The robot and world may be charming; the project evidence must remain
serious, readable, and technically honest.

## Non-negotiable rules

- Use the shared neutral palette for most surfaces.
- Use wing accent colours only for wayfinding, data, and interaction feedback.
- Do not tint every object with its room accent.
- Use emissive materials as signals, not as general illumination.
- Prefer a few strong silhouettes over dense decorative clutter.
- Prefer baked or environment lighting over many dynamic lights.
- Keep project evidence in semantic HTML when it contains meaningful text.
- Maintain readable contrast in every state.
- Never hide essential navigation inside the 3D scene.
- Every cinematic transition requires a reduced-motion alternative.
- Every visual effect must degrade gracefully on low quality.
- Do not imitate Bruno Simon's car, terrain, signage, colours, or world layout.
- Do not use stock assets without adapting material, scale, and silhouette to
  the facility's visual language.
- Do not add a new font, colour, shader style, icon family, or motion language
  for a single exhibit without updating `docs/visual-language.md`.

## Workflow

### 1. State the visual purpose

Before editing, write one sentence answering:

> What should the visitor understand or feel because of this change?

Reject changes whose only purpose is "make it cooler."

### 2. Inspect the surrounding system

Inspect the parent room, adjacent surfaces, active lighting, camera distance,
quality settings, and mobile fallback. Avoid reviewing an asset in isolation.

### 3. Choose the smallest sufficient treatment

Prefer, in order:

1. composition and spacing
2. typography and hierarchy
3. material and lighting
4. motion
5. particles or post-processing

Do not use an effect to solve a hierarchy problem.

### 4. Implement with shared tokens

Use existing colour, spacing, material, typography, and timing tokens. Add a
token only when it will be reused and the design document is updated.

### 5. Review in context

Review at minimum:

- standard desktop viewport
- phone viewport
- low quality
- reduced motion
- dark and bright scene backgrounds where relevant
- idle, hovered/focused, active, loading, and error states

## Camera rules

- Keep the visitor oriented toward their direction of travel.
- Use camera lag to communicate mass, never to create input delay.
- Do not take control for more than the duration allowed by
  `docs/interaction-contracts.md`.
- Never use camera roll during normal movement.
- Avoid field-of-view pulsing.
- Preserve a visible escape, skip, or close action during authored sequences.
- Ensure project text is not dependent on camera framing.

## Motion rules

- Direct manipulation responds immediately.
- Interface hover and focus motion is brief and restrained.
- Physical objects use spring or physics-based motion.
- Cinematic exhibit introductions use authored timelines.
- Ambient animation must be subtle enough to ignore.
- No decorative object should move continuously at high amplitude.
- Do not animate every word or UI element independently.
- Use opacity, clipping, transform, lighting, and material transitions before
  inventing custom shader distortion.
- Respect reduced motion by replacing travel and orbit animations with cuts,
  fades, or static state changes.

## Acceptance checklist

A visible change is ready only when:

- it matches the shared palette and material families
- the hierarchy remains clear without motion
- essential information is readable as HTML
- focus states are visible
- the scene works at low quality
- reduced motion has been checked
- the effect does not violate the active performance budget
- screenshots show a coherent result next to adjacent areas
- no borrowed asset still looks visually unrelated to the facility

When reporting completion, explain which visual-language decisions were applied
and note any intentional exception.
