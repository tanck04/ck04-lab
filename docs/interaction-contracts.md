# CK-04 Research Facility — Interaction Contracts

**Status:** Engineering contract  
**Version:** 0.1  
**Last updated:** 2026-07-30

## 1. Purpose

This document defines the behavior shared by player movement, cameras, exhibits,
HTML overlays, fast travel, preferences, loading, errors, and fallbacks.

The goal is to prevent each room from inventing incompatible controls or state
management.

## 2. Interaction principles

- One context action works across the facility.
- Direct input receives immediate feedback.
- The player can leave an exhibit at any time.
- Camera control is borrowed briefly and returned predictably.
- Essential project evidence remains available in HTML.
- The application never traps the visitor in loading or animation.
- Inputs are named by intent, not device.
- High-frequency values remain outside React state.
- State transitions are deterministic and testable.
- Paid or unreliable services are not required for the public demonstration.

## 3. Input actions

Define an input abstraction such as:

```ts
export type InputAction =
  | "move-forward"
  | "move-backward"
  | "move-left"
  | "move-right"
  | "look"
  | "run"
  | "interact"
  | "cancel"
  | "open-map"
  | "open-projects"
  | "toggle-audio"
  | "toggle-quality"
  | "pause";
```

Device bindings map to these actions. Exhibit code consumes actions, not raw key
codes or pointer buttons.

## 4. Default bindings

### Keyboard and mouse

| Intent         | Default                               |
| -------------- | ------------------------------------- |
| Move           | W A S D or arrow keys                 |
| Look           | mouse movement while canvas is active |
| Run            | Shift                                 |
| Interact       | E or Enter                            |
| Cancel / close | Escape                                |
| Open map       | M                                     |
| Open projects  | P                                     |
| Pause or menu  | Escape                                |
| Toggle audio   | available in menu, optional shortcut  |
| Quality        | available in menu                     |

Do not require pointer lock for the portfolio shell or normal project pages.
If pointer lock is used in the facility, losing it must pause look input without
breaking navigation.

### Touch

Provide:

- one movement control
- drag area for camera look when free look is enabled
- one context action
- visible map/menu action
- visible skip or projects action

Avoid more than two persistent thumb controls.

### Gamepad

Gamepad support is optional after keyboard and touch quality is complete.

## 5. Context interaction

Only one interactable may own the primary context action at a time.

Selection priority:

1. open modal or panel
2. active exhibit step
3. focused nearby interactable
4. nearby exhibit trigger
5. facility navigation object

An interactable exposes:

```ts
export interface Interactable {
  id: string;
  label: string;
  actionLabel: string;
  priority: number;
  enabled: boolean;
  distance?: number;
  activate(): void | Promise<void>;
  cancel?(): void;
}
```

The UI displays a stable prompt such as:

```text
E  Inspect experiment
```

The prompt must also be exposed to assistive technology.

Do not show multiple competing interaction prompts.

## 6. Trigger zones

Trigger zones may:

- begin asset preloading
- reveal an attract state
- register an interactable
- update ambient audio
- announce a location

Trigger zones must not:

- open a blocking panel without user action
- start paid inference
- force a long camera takeover
- permanently change global navigation
- fire repeatedly every frame
- trigger while the player is clearly leaving

Use enter and exit hysteresis or separate radii to prevent flicker.

## 7. Exhibit state machine

Every exhibit conforms to these semantic states:

```ts
export type ExhibitState =
  | "unloaded"
  | "loading"
  | "idle"
  | "attracting"
  | "introducing"
  | "interactive"
  | "detail-open"
  | "resetting"
  | "unavailable"
  | "error"
  | "fallback";
```

### `unloaded`

- heavy assets are absent
- trigger may request preload
- normal case-study link remains available

### `loading`

- progress or clear activity is visible
- cancel and leave remain available
- timeout leads to `error` or `fallback`
- no blank canvas

### `idle`

- exhibit is ready
- ambient motion is minimal
- context prompt is available

### `attracting`

- subtle cue points toward the exhibit
- no camera takeover
- no essential content is hidden

### `introducing`

- short authored sequence may run
- cancel skips to `interactive`
- reduced motion uses a cut or short fade
- sequence has a fixed upper duration

### `interactive`

- primary interaction is active
- input is scoped
- current state is visible in HTML
- player movement may be limited only when necessary and must be restored

### `detail-open`

- semantic HTML panel or route contains deeper explanation
- focus is trapped within a modal only when appropriate
- Escape closes
- 3D input does not continue accidentally behind the panel

### `resetting`

- temporary state, timers, effects, and selections are cleared
- duration is short
- transition returns to `idle`

### `unavailable`

- capability is intentionally unavailable
- reason is clear
- precomputed or static evidence is offered
- case-study route remains available

### `error`

- failure is described without technical noise
- retry is offered when safe
- static fallback is offered
- leaving always works

### `fallback`

- simplified HTML, image, video, or low-cost visualization replaces the full
  interaction
- technical evidence remains equivalent

## 8. State-transition rules

Allowed default transitions:

```text
unloaded → loading
loading → idle | unavailable | error | fallback
idle → attracting | introducing | interactive | unloading
attracting → idle | introducing | interactive
introducing → interactive | resetting | fallback
interactive → detail-open | resetting | error | fallback
detail-open → interactive | resetting
resetting → idle | unloading
error → loading | fallback | resetting
unavailable → fallback | resetting
fallback → detail-open | resetting
```

Do not transition directly from an arbitrary state to another because it is
convenient. Add a documented exception in the exhibit brief.

## 9. Camera ownership

Camera ownership values:

```ts
export type CameraOwner = "player" | "facility" | "exhibit" | "modal";
```

Rules:

- default owner is `player`
- `facility` may frame fast travel and spawn
- `exhibit` may own a short authored introduction
- `modal` freezes or softens 3D input while a detail panel is active
- ownership changes are explicit events
- cancelling returns ownership to the previous valid owner
- no two systems animate the camera simultaneously

Maximum authored camera ownership:

- normal interaction framing: 700 ms
- flagship introduction: 1600 ms
- any longer sequence requires an explicit skip available from the first frame

Reduced motion replaces travel with a cut, dissolve, or static framing change.

## 10. Player controller contract

The controller must provide:

- stable movement at varying frame rates
- acceleration and deceleration that communicate mass
- reliable ground detection
- slope and step handling appropriate to the map
- camera collision
- recovery from invalid position
- spawn and fast-travel placement
- pause when focus is inside text input or modal UI
- cleanup when the experience unmounts

The controller must not:

- require precision platforming
- allow the camera to clip deeply through walls
- accelerate indefinitely
- continue moving after focus moves to a form
- depend on room-specific key bindings

## 11. Robot animation contract

Minimum states:

```text
idle
walk
run
turn
inspect
acknowledge
```

Rules:

- locomotion state follows controller velocity
- interaction animation never changes actual player position unexpectedly
- transitions avoid visible snapping
- feet do not slide noticeably at normal speed
- upper-body look or head tracking is additive where possible
- reduced motion does not remove functional feedback
- animation failure falls back to a stable pose without blocking movement

## 12. HTML and 3D relationship

Use 3D for:

- spatial context
- physical interaction
- transformation
- comparison
- memorable illustration
- environmental storytelling

Use HTML for:

- meaningful body text
- metrics and exact values
- buttons and links
- forms
- keyboard focus
- error messages
- loading status
- project ownership
- citations and repository links

Do not render essential paragraphs as canvas text or textures.

## 13. Panel behavior

Panels have:

- visible title
- close action
- logical focus order
- Escape behavior
- scroll containment
- readable width
- mobile full-screen variant where appropriate
- direct link to the case study when deeper content exists

When a modal opens:

1. remember previous focus
2. stop unintended player input
3. move focus into the panel
4. expose the title and state to assistive technology
5. restore focus and input on close

## 14. Project detail levels

Every flagship exhibit exposes:

### Ambient label

- project name
- one-line function
- wing or category

### Interaction panel

- instruction
- current state
- selected evidence or metric
- limitation or caveat
- case-study link

### Case-study route

- complete normal document
- direct URL
- shareable metadata
- no WebGL requirement

## 15. Loading contract

Loading UI must answer:

- what is loading
- whether the visitor can continue elsewhere
- whether progress is determinate
- what happens if loading fails

Rules:

- portfolio shell appears before 3D
- atrium loads before wings
- audio does not block readiness
- project case studies never wait for full 3D
- long loads expose a normal project link
- timeouts enter a recoverable state
- repeated load requests deduplicate

## 16. Error contract

Errors are classified:

```ts
export type ExperienceErrorKind =
  "unsupported" | "network" | "asset" | "data" | "runtime" | "permission";
```

User-facing errors contain:

- plain description
- retry when appropriate
- fallback or normal-project route
- report or details only when useful
- no raw stack trace

Runtime logs may contain technical detail.

## 17. Quality settings

Supported modes:

```ts
export type QualityMode = "low" | "medium" | "high" | "auto";
```

`auto` selects an initial mode based on capability and may reduce quality when
sustained performance drops. Automatic quality should not oscillate repeatedly.

Quality may control:

- pixel ratio
- shadow resolution
- post-processing
- reflection or transmission
- particle count
- grass or prop density
- texture LOD
- animation sampling
- distance at which districts remain loaded

Quality must not change project evidence or interaction logic.

## 18. Reduced motion

When reduced motion is active:

- remove forced travel and orbit
- replace cinematic camera paths with cuts or fades
- reduce parallax and camera lag
- stop non-essential ambient loops
- keep state feedback visible
- preserve physical interaction where motion is essential, at lower amplitude
- do not autoplay a wake-up sequence
- keep loading progress understandable

Preference is detected from the operating system and can be overridden in the
site settings.

## 19. Audio

- audio begins only after user gesture
- mute is persistent and accessible
- room ambience crossfades
- interaction sounds are short
- repeated impacts or actions vary subtly where appropriate
- no essential state depends on audio
- leaving an exhibit stops or fades its scoped audio
- hidden tabs and paused experience reduce or suspend non-essential audio

## 20. Fast-travel contract

Fast travel emits a single intent:

```ts
export interface FastTravelRequest {
  destinationId: string;
  source: "map" | "menu" | "project-page" | "debug";
}
```

Execution:

1. reject unknown destination
2. cancel active exhibit interaction
3. close or preserve panels according to destination intent
4. release camera ownership
5. load destination boundary
6. fade or cut
7. place robot at named arrival marker
8. orient camera
9. restore control
10. announce destination

## 21. Analytics events

Analytics is optional and privacy-conscious.

Allowed event examples:

```text
facility_entered
facility_skipped
wing_entered
exhibit_started
exhibit_completed
case_study_opened
quality_changed
fallback_used
```

Do not record:

- user-entered project demo text without explicit need and consent
- camera images
- precise personal location
- sensitive form content
- raw identifiers unnecessary for product learning

The site must work without analytics.

## 22. Persistence

May persist locally:

- mute
- quality mode
- reduced-motion override
- completed exhibit markers
- last selected normal-project filter

Do not require an account.

A corrupted local value falls back safely.

## 23. Test contract

Every flagship exhibit includes tests for:

- direct route
- trigger and activation
- primary interaction
- case-study opening
- cancel
- reset
- re-entry
- keyboard path
- touch-size viewport
- reduced motion
- error or fallback
- no obvious listener or state leak

Global tests cover:

- facility entry
- skip path
- fast travel
- navigation links
- browser history
- quality and audio preferences
- non-WebGL access

## 24. Change control

Update this document when changing:

- global input actions
- default bindings
- exhibit states
- camera ownership
- loading and error semantics
- quality modes
- fast-travel sequence
- persistence
- analytics schema
- modal focus behavior

Room-specific behavior belongs in its exhibit brief.
