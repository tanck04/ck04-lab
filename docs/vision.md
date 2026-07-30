# CK-04 Research Facility — Product Vision

**Status:** Working product contract  
**Version:** 0.1  
**Last updated:** 2026-07-30

## 1. Product statement

CK-04 Research Facility is an interactive portfolio in which visitors control a
small robot through a stylized near-future research environment. Each exhibit
turns a real project mechanism, experiment, workflow, or trade-off into a
physical and visual interaction.

The experience exists to demonstrate that Tan Chuen Keat can combine:

- frontend craft
- 3D interaction engineering
- full-stack product thinking
- machine-learning understanding
- data visualization
- technical communication
- production discipline

It is not a game with portfolio content attached afterward. The facility is an
information architecture in which movement, space, interaction, and evidence
help explain the work.

## 2. Primary audience

### Hiring manager or recruiter

Typical available attention: 20–60 seconds.

They must be able to understand immediately:

- who Tan is
- which internship roles he is targeting
- the strongest projects
- where to find the resume, GitHub, and contact details
- how to skip the interactive experience

### Frontend or full-stack interviewer

Typical available attention: 2–10 minutes.

They should notice:

- tasteful visual hierarchy
- responsive and accessible interaction
- stable controls and camera behavior
- thoughtful state management
- excellent loading and failure behavior
- performance-aware 3D engineering
- strong project-specific interface design

### ML, data, or research interviewer

Typical available attention: 2–10 minutes.

They should find:

- technically correct project explanations
- supported metrics and caveats
- experiment comparisons
- failure analysis
- model or system trade-offs
- links to source, reports, and reproducible evidence

## 3. Positioning

Recommended headline:

> I build intelligent systems and the interfaces that make them useful.

Recommended supporting line:

> AI/ML engineering · frontend and full-stack systems · data and experimentation

The portfolio should position Tan as strongest in AI/ML engineering, while
making frontend and software engineering quality impossible to ignore.

## 4. Experience promise

The visitor may choose either path at any time:

### Interactive path

Enter the facility, control CK-04, explore exhibits, inspect evidence, and use
fast travel.

### Direct path

Open a conventional project index and individual case studies with normal
scrolling, semantic HTML, direct URLs, and no dependency on WebGL.

Neither path is secondary. The interactive path proves creative frontend
ability; the direct path proves product judgment.

## 5. Core principles

### 5.1 Evidence before spectacle

Every major visual interaction must explain a real system behavior, project
flow, metric, result, limitation, or engineering decision.

A beautiful effect without informational purpose is optional and must be small.
A project claim without evidence is prohibited.

### 5.2 One memorable idea per exhibit

Each exhibit has one primary technical idea and one primary interaction.
Secondary details move into layered explanations or the case study.

### 5.3 Stylized realism

The world uses believable scale, materials, lighting, sound, physics, and
movement, but retains a clear authored visual style.

The target is not photorealism. The target is a cohesive, premium, credible
near-future facility that can run well in a browser.

### 5.4 Immediate usability

The first screen must provide:

- name and positioning
- enter facility
- view projects normally
- resume
- GitHub
- contact or LinkedIn
- loading and compatibility status

No visitor waits through a cinematic introduction before reaching these actions.

### 5.5 Technical honesty

The portfolio clearly separates:

- individual work from group work
- measured results from aspirations
- in-domain results from generalization
- production behavior from demo behavior
- live inference from precomputed demonstration data
- successful experiments from failed experiments
- project limitations from future work

Failure analysis is treated as evidence of engineering maturity.

### 5.6 Accessible by design

Essential information and actions remain available through semantic HTML.
Keyboard, touch, reduced motion, low quality, and non-WebGL paths are planned as
features, not cleanup work.

### 5.7 Performance is part of the design

The facility loads by district. The atrium appears before optional wings.
Effects, geometry, textures, audio, and physics operate within explicit budgets.

A visually ambitious feature that causes unstable interaction is unfinished.

### 5.8 Originality through subject matter

The portfolio may learn from creative-development references, but it must not
copy their vehicle, map, scene composition, visual identity, or signature
mechanics.

Its originality comes from translating Tan's own AI, software, data, and
research work into a coherent facility.

## 6. Project hierarchy

### Flagship rooms

These receive dedicated spaces, signature interactions, deeper technical
content, and custom hero assets.

#### Vantage — Optics Studio

Core idea: AI composition guidance becomes actionable camera direction.

Primary interaction: choose a composition and see framing, camera position, and
guidance update.

#### WSSS — Segmentation Reactor

Core idea: compare weak supervision, frozen DINOv2 features, smoothing,
self-training, and SAM refinement.

Primary interaction: scan or scrub between original images, weak labels,
features, predictions, and error maps.

#### OneClickOps — Incident Command Centre

Core idea: incident evidence flows through detection, runbooks, ownership, and
guarded action.

Primary interaction: inspect a deterministic incident and progress through a
dry-run response workflow.

#### Recall — Memory Integrity Vault

Core idea: an LLM may rank exact spans but cannot rewrite trusted source text.

Primary interaction: watch candidate spans pass or fail deterministic integrity
gates.

### Medium stations

#### UDD — Consensus Chamber

Core idea: model agreement and confidence do not eliminate domain shift.

Primary interaction: compare five model votes and then move the sample into an
unseen-domain evaluation.

#### HR AI Agent — Service Automation Hub

Core idea: requests are classified, routed, resolved with tools or retrieval,
and escalated when uncertain.

Primary interaction: route sample claims, FAQ, and IT requests through a visible
workflow and audit trail.

### Archive exhibits

#### CrimeWatch — Civic Response Kiosk

Core idea: location-aware reporting and access to the nearest police resources.

Presentation: respectful product-flow kiosk with no gamified emergency scene.

#### BTOMS — Housing Workflow Diorama

Core idea: role-based object-oriented workflow across applicant, officer, and
manager responsibilities.

Presentation: small physical state-machine model and role switcher.

## 7. Depth model

Every flagship project is communicated at three levels.

### Layer 1 — Ambient

Understood while walking past:

- project identity
- problem domain
- one striking visualization
- one-line takeaway

### Layer 2 — Interactive

Understood after 30–90 seconds:

- core mechanism
- input and output
- result or evidence
- trade-off or failure
- Tan's contribution

### Layer 3 — Case study

Understood through normal HTML:

- problem and constraints
- responsibilities
- architecture
- methodology
- experiment or product flow
- metrics
- limitations
- testing and deployment
- repository, report, and media links

## 8. Tone

The experience is:

- curious
- precise
- calm
- premium
- technically literate
- self-aware
- lightly playful

The experience is not:

- boastful
- childish
- ominous
- militaristic
- cyberpunk
- corporate stock imagery
- full of unsupported superlatives
- dependent on AI buzzwords

## 9. Non-goals

The first release will not:

- equal the scale of Bruno Simon's portfolio
- contain eight equally complex rooms
- require a GPU backend
- perform paid inference for every visitor
- include multiplayer
- include user accounts
- use photorealistic humans
- use a fully destructible environment
- simulate a complete operating system inside the facility
- replace detailed case-study pages
- optimize for search traffic over hiring communication

## 10. Release strategy

### Release 0 — Portfolio shell

- conventional homepage
- project index
- direct case-study routes
- resume and contact
- compatibility and quality selection

### Release 1 — Vertical slice

- facility atrium
- CK-04 controller
- facility map and fast travel
- WSSS flagship room
- low-quality and reduced-motion behavior
- production deployment

### Release 2 — Vision wing

- final WSSS art pass
- Vantage room
- shared image, scanner, and display systems

### Release 3 — Systems and trust wings

- OneClickOps
- Recall
- UDD
- HR AI agent

### Release 4 — Archive and polish

- CrimeWatch
- BTOMS
- secrets or achievements only if they do not distract
- final performance, accessibility, audio, and visual pass

## 11. Success criteria

The project is successful when:

- a recruiter can reach strong evidence within 20 seconds
- the interactive experience is enjoyable without being required
- each flagship exhibit communicates a real technical idea
- project claims remain accurate and attributable
- desktop controls feel polished
- phone visitors receive a deliberate experience
- the site supports reduced motion and non-WebGL access
- the atrium and active exhibit remain within the performance budget
- direct project URLs are shareable
- the repository demonstrates clean architecture, testing, and asset discipline
- the facility feels like one authored world rather than a collection of asset
  packs

## 12. Decision rule

When a design decision creates tension, use this priority:

```text
truth
→ usability
→ performance
→ accessibility
→ coherence
→ delight
→ novelty
```

Novelty never overrides the first five.
