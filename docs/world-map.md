# CK-04 Research Facility — World Map

**Status:** Spatial contract  
**Version:** 0.1  
**Last updated:** 2026-07-30

## 1. Spatial objective

The facility should feel explorable and memorable while remaining compact
enough that a recruiter can reach any flagship project quickly.

The map uses a hub-and-wings structure:

- central atrium for orientation
- four visually distinct but materially related wings
- no long empty corridors
- fast travel available from the beginning
- direct project access outside the 3D world
- district-level lazy loading

## 2. Top-level map

```text
                              NORTH

                 ┌───────────────────────────┐
                 │  VISION & PERCEPTION      │
                 │                           │
                 │  Vantage Optics Studio    │
                 │            ↓              │
                 │  WSSS Segmentation Reactor│
                 └─────────────┬─────────────┘
                               │
                               │
┌──────────────────────────────┼──────────────────────────────┐
│ MEMORY & TRUST               │              OPERATIONS      │
│                              │                              │
│ Recall Integrity Vault       │  CENTRAL     OneClickOps     │
│            ↓                 │  ATRIUM      Command Centre  │
│ UDD Consensus Chamber        │  CK-04       ↓               │
│                              │              HR Service Hub  │
└──────────────────────────────┼──────────────────────────────┘
                               │
                               │
                 ┌─────────────┴─────────────┐
                 │ CIVIC SYSTEMS ARCHIVE     │
                 │                           │
                 │ CrimeWatch Kiosk          │
                 │ BTOMS Workflow Diorama    │
                 │ Resume / Contact Exit     │
                 └───────────────────────────┘

                              SOUTH
```

## 3. Navigation time targets

At normal walking speed:

- spawn to any wing entrance: under 8 seconds
- wing entrance to first exhibit: under 8 seconds
- first exhibit to deeper flagship room: under 12 seconds
- atrium to any project using fast travel: under 3 seconds
- exit from any authored introduction: immediate

The world should feel larger through framing, vertical depth, windows, and
background architecture rather than long travel distance.

## 4. Central atrium

### Purpose

The atrium establishes identity, controls, facility structure, compatibility,
and project hierarchy.

### Required elements

- CK-04 activation or spawn point
- name and positioning statement
- facility map
- four wing entrances visible or clearly signposted
- enter-experience guidance
- view-projects-normally action
- resume, GitHub, and contact access
- fast-travel console
- quality selector
- sound control
- reduced-motion status
- loading and compatibility status

### Visual concept

A circular or softly octagonal hall with a restrained vertical volume. A central
holographic model shows the four wings as abstract diagrams, not a miniature
game map full of details.

The visitor should see at least two wing destinations from any point in the
atrium. Avoid a maze.

### Spawn

The robot begins facing the facility model, with the Vision wing in the forward
sightline and the normal-portfolio actions visible in the HTML overlay.

No automatic camera orbit is required. A brief wake-up animation may play only
when it does not delay control.

## 5. Vision and Perception wing

**Accent:** signal cyan  
**Material character:** clean ceramic, dark optical metal, glass, calibrated
lighting  
**Mood:** bright, precise, experimental

### 5.1 Vantage Optics Studio

Place Vantage first because its product flow is immediately understandable.

Spatial elements:

- central subject or still-life platform
- three composition camera positions
- movable framing guides
- large before/after display
- style and mood control console
- guided-shooting path markers

The room should feel like a premium camera laboratory, not a photography shop.

### 5.2 WSSS Segmentation Reactor

Place WSSS deeper in the wing as the scientific climax.

Spatial elements:

- circular image scanner
- sparse-seed emitter
- patch-feature grid
- experiment selection ring
- prediction and error-map displays
- metric column
- failure-analysis inspection points

The room may use greater vertical scale than other exhibits. The hero image and
mask should remain readable from the entry.

### Shared systems

Vantage and WSSS share:

- image plane renderer
- comparison scanner
- annotation overlay
- calibrated display material
- camera-safe HTML labels
- image preloading and fallback logic

## 6. Operations and Automation wing

**Accent:** amber  
**Material character:** graphite metal, durable rubber, warm signal lighting  
**Mood:** active, controlled, operational

### 6.1 OneClickOps Incident Command Centre

This is the wing's flagship and appears first.

Spatial elements:

- incident table
- miniature port or logistics digital twin
- streaming log wall
- detector signal stack
- runbook path
- owner-routing display
- escalation composer
- guarded dry-run control

The room communicates urgency through information motion, not alarms, flashing
red lights, or stressful audio.

### 6.2 HR Service Automation Hub

A smaller adjacent station reuses workflow components.

Spatial elements:

- intake queue
- request capsules or cards
- classification router
- claims, FAQ, and IT branches
- human escalation desk
- audit trail display

### Shared systems

- workflow graph
- structured log stream
- state-transition visualization
- human-approval gate
- timeline and audit records
- deterministic demo scenarios

## 7. Memory and Trust wing

**Accent:** violet  
**Material character:** dark glass, matte ceramic, quiet diffuse illumination  
**Mood:** protected, thoughtful, exact

### 7.1 Recall Memory Integrity Vault

This is the wing's flagship and appears first.

Spatial elements:

- source-text intake
- sentence and span segmentation channels
- LLM proposal node
- deterministic integrity gates
- accepted cloze archive
- rejection visualization
- local-inference privacy indicator

The room must not resemble a mystical brain or generic chatbot.

### 7.2 UDD Consensus Chamber

A medium station beyond Recall.

Spatial elements:

- five model instruments
- text sample insertion point
- individual verdict indicators
- consensus display
- domain-shift tunnel
- calibration and caveat panel

The display should make disagreement visible and avoid presenting classifier
confidence as certainty.

### Shared systems

- readable text surface
- token or span highlighting
- model-vote visualization
- confidence and uncertainty display
- exact source and evidence panel

## 8. Civic Systems Archive

**Accent:** restrained green  
**Material character:** public-service kiosk, neutral archive storage,
architectural model materials  
**Mood:** clear, respectful, grounded

This wing is deliberately smaller. It demonstrates range without diluting the
four flagship projects.

### 8.1 CrimeWatch Civic Response Kiosk

Spatial elements:

- city map
- nearest-station route
- incident-report form flow
- local information panel
- report-history timeline

No simulated victim, active emergency, pursuit, or sensational scene.

### 8.2 BTOMS Workflow Diorama

Spatial elements:

- miniature housing blocks
- applicant, officer, and manager role stations
- application state path
- enquiry exchange
- approval and booking states

The diorama communicates object-oriented roles and workflows in under 30
seconds.

### 8.3 Exit and professional links

The archive contains a clear final destination for:

- resume
- GitHub
- LinkedIn or contact
- conventional project index
- facility credits and asset licences

The visitor does not need to reach this location to access those links.

## 9. Loading boundaries

Load in this order:

### Initial shell

- HTML portfolio shell
- typography
- compatibility check
- static project links

### Interactive entry

- 3D runtime
- atrium shell
- CK-04 low or medium LOD
- shared facility materials
- map and nearby signage
- core audio only after user gesture

### Wing approach

- wing shell
- first exhibit greybox or low LOD
- required interaction data

### Exhibit activation

- hero assets
- high-detail textures
- authored animation
- audio
- optional effects

Unload or reduce inactive distant districts according to the performance
document. Do not load all flagship rooms at entry.

## 10. Fast travel

Fast travel is available from:

- atrium map
- persistent HTML navigation
- pause or facility menu
- project case-study pages

Fast travel:

1. closes active panels
2. exits the current exhibit cleanly
3. fades or cuts according to motion preference
4. loads the destination
5. places CK-04 at the destination arrival marker
6. restores player control
7. announces the destination to assistive technology

Fast travel never requires discovering an in-world object first.

## 11. Wayfinding

Use three simultaneous signals:

1. wing name and project signage
2. accent colour
3. distinctive hero silhouette or room lighting

Do not rely on colour alone.

Signs use short labels:

```text
VISION
OPERATIONS
MEMORY
CIVIC ARCHIVE
```

Project signs use the project name and one functional subtitle.

## 12. Doors and transitions

Doors are loading and framing devices, not interaction puzzles.

- Doors open automatically or with one clear interaction.
- A door never traps the visitor.
- Loading progress is visible when entry is delayed.
- A failed room load provides a normal case-study link.
- Doors do not use slow repeated animations.
- Door collision states match visual states.

## 13. Verticality

Use limited vertical variation to create depth:

- atrium has the tallest volume
- WSSS reactor may descend or rise around the scanner
- OneClickOps may overlook a digital twin below
- Recall may use layered archive depth
- civic archive remains grounded and compact

Do not introduce platforming. Stairs and ramps must be controller-friendly, with
an accessible fast-travel alternative.

## 14. Mobile interpretation

The phone experience may use:

- simplified over-the-shoulder or fixed-isometric camera
- virtual joystick and one context action
- reduced scene density
- simplified wing transitions
- project carousel or guided tour mode

The phone version does not need identical free exploration if that would reduce
quality. It must retain the same project evidence and visual identity.

## 15. World-map change control

A map change requires review when it:

- moves a wing entrance
- changes project hierarchy
- adds more than one new destination
- creates a new loading boundary
- introduces vertical traversal
- changes fast-travel behavior
- changes the default spawn sightline
- increases travel-time targets

Update this document before or with the implementation.
